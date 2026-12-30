/**
 * OMNIA 2.0 — Intelligent Automatic Model Router (with Optional Manual Override)
 * Selects the most appropriate available Cloudflare Workers AI model based on:
 * - Input type (image/camera/screen vs. document vs. text)
 * - Task complexity (math, physics, coding/debugging, multi-step reasoning, long context)
 * - Actual models advertised by the user's own Cloudflare Worker (/health)
 */
(function() {
  window.Omnia = window.Omnia || {};

  const MODE_KEY = 'omnia_cf_model_mode_v1'; // 'auto' | 'manual'
  const MODEL_KEY = 'omnia_cf_model';

  const DEFAULT_TEXT_MODELS = [
    '@cf/meta/llama-3.1-8b-instruct-fast',
    '@cf/meta/llama-3.1-8b-instruct-fp8-fast',
    '@cf/meta/llama-3.2-3b-instruct',
    '@cf/meta/llama-3.3-70b-instruct-fp8-fast'
  ];

  const DEFAULT_VISION_MODELS = [
    '@cf/meta/llama-3.2-11b-vision-instruct',
    '@cf/meta/llama-4-scout-17b-16e-instruct'
  ];

  const REASONING_PATTERNS = [
    /\b(prove|proof|theorem|derive|derivation|integral|derivative|differential equation|eigenvalue|matrix|calculus|trigonometry|quadratic|logarithm|probability|combinatorics|physics|kinematics|thermodynamics|electromagnetism|quantum|relativity|circuit|kirchhoff|ohm'?s law)\b/i,
    /\b(debug|refactor|algorithm|time complexity|big[- ]?o|typescript|javascript|python|c\+\+|rust|sql|regex|api|architecture|function|class|stack trace|syntax error|compile|async|promise|database|docker|kubernetes)\b/i,
    /\b(analyze|compare|contrast|step[- ]?by[- ]?step|in[- ]?depth|comprehensive|design a|evaluate|trade[- ]?offs|strategy|summarize this document|review this code)\b/i,
    /[∫∑√π∞≤≥≠≈]|```|\b[a-z]\^[0-9]/i
  ];

  function getAvailableModels(workerHealth) {
    const textModels = Array.isArray(workerHealth?.textModels) && workerHealth.textModels.length > 0
      ? workerHealth.textModels
      : DEFAULT_TEXT_MODELS;
    const visionModels = Array.isArray(workerHealth?.visionModels) && workerHealth.visionModels.length > 0
      ? workerHealth.visionModels
      : DEFAULT_VISION_MODELS;
    return { textModels, visionModels, all: [...textModels, ...visionModels] };
  }

  function pickFirstAvailable(preferredList, availableList) {
    for (const id of preferredList) {
      if (availableList.includes(id)) return id;
    }
    return availableList[0] || '';
  }

  const ModelRouter = {
    getMode() {
      try {
        const m = localStorage.getItem(MODE_KEY);
        return m === 'manual' ? 'manual' : 'auto';
      } catch {
        return 'auto';
      }
    },

    setMode(mode) {
      try { localStorage.setItem(MODE_KEY, mode === 'manual' ? 'manual' : 'auto'); } catch {}
    },

    getManualModel() {
      try {
        return (localStorage.getItem(MODEL_KEY) || DEFAULT_TEXT_MODELS[0]).trim();
      } catch {
        return DEFAULT_TEXT_MODELS[0];
      }
    },

    setManualModel(modelId) {
      try { localStorage.setItem(MODEL_KEY, modelId); } catch {}
    },

    /**
     * Routes a request to the best compatible model available on the user's Worker.
     * @param {{ prompt: string, hasImage: boolean, documentChars: number, workerHealth?: object, modeOverride?: string, manualModelOverride?: string }} ctx
     * @returns {{ model: string, badge: string, reason: string, isAuto: boolean, unsupportedError?: string }}
     */
    selectModel(ctx) {
      const { textModels, visionModels, all } = getAvailableModels(ctx.workerHealth);
      const mode = ctx.modeOverride || this.getMode();
      const hasImage = !!ctx.hasImage;
      const docChars = Number(ctx.documentChars) || 0;
      const prompt = String(ctx.prompt || '');

      // 1. Manual override mode
      if (mode === 'manual') {
        const chosen = ctx.manualModelOverride || this.getManualModel();
        if (hasImage && !visionModels.includes(chosen)) {
          return {
            model: chosen,
            badge: 'Manual model',
            reason: 'Selected manual model does not support images',
            isAuto: false,
            unsupportedError: `Your manually selected model (${chosen.replace('@cf/meta/', '')}) cannot analyze images. Switch to Auto or choose a vision model (${visionModels[0] || '@cf/meta/llama-3.2-11b-vision-instruct'}).`
          };
        }
        const safeModel = all.includes(chosen) ? chosen : (hasImage ? visionModels[0] : textModels[0]);
        return {
          model: safeModel,
          badge: `Manual • ${safeModel.replace('@cf/meta/', '')}`,
          reason: 'Manually selected by user',
          isAuto: false
        };
      }

      // 2. Automatic mode — Vision task
      if (hasImage) {
        if (visionModels.length === 0) {
          return {
            model: '',
            badge: 'Unavailable',
            reason: 'No vision model configured on Worker',
            isAuto: true,
            unsupportedError: 'Your connected Cloudflare Worker does not advertise a vision-capable model for image analysis.'
          };
        }
        const visionModel = pickFirstAvailable(
          ['@cf/meta/llama-3.2-11b-vision-instruct', '@cf/meta/llama-4-scout-17b-16e-instruct'],
          visionModels
        );
        return {
          model: visionModel,
          badge: 'Auto • Vision model',
          reason: 'Image or visual frame attached',
          isAuto: true
        };
      }

      // 3. Automatic mode — Complex reasoning, math, coding, or long document
      const isComplex =
        docChars >= 1200 ||
        prompt.length >= 280 ||
        REASONING_PATTERNS.some(re => re.test(prompt));

      if (isComplex) {
        const strongModel = pickFirstAvailable(
          ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/meta/llama-3.1-8b-instruct-fast', '@cf/meta/llama-3.1-8b-instruct-fp8-fast'],
          textModels
        );
        const isActuallyStrong = strongModel.includes('70b');
        return {
          model: strongModel,
          badge: isActuallyStrong ? 'Auto • Advanced reasoning' : 'Auto • Fast model',
          reason: docChars >= 1200 ? 'Document analysis' : 'Reasoning, math, or coding task',
          isAuto: true
        };
      }

      // 4. Automatic mode — Fast everyday question
      const fastModel = pickFirstAvailable(
        ['@cf/meta/llama-3.1-8b-instruct-fast', '@cf/meta/llama-3.1-8b-instruct-fp8-fast', '@cf/meta/llama-3.2-3b-instruct'],
        textModels
      );
      return {
        model: fastModel,
        badge: 'Auto • Fast model',
        reason: 'Everyday question or conversation',
        isAuto: true
      };
    }
  };

  window.Omnia.assistantRouter = ModelRouter;
})();
