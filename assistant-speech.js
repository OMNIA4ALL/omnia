/**
 * OMNIA 2.0 — Natural Speech Preparation & Read Aloud Engine
 * Maintains two representations:
 *   1. Original formatted Markdown (untouched for display & copying)
 *   2. Clean spoken chunks prepared for natural text-to-speech playback
 *
 * Handles headings, decorative separators (===, ---, ***), ordered lists (First, Second, Third...),
 * mathematical notation (V = IR, x², √25, 5/2), Markdown tables, code blocks (optional),
 * and full Play / Pause / Resume / Stop / Speed / Voice / Paragraph-Highlight controls.
 */
(function() {
  window.Omnia = window.Omnia || {};
  const storage = window.Omnia.storage || {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
    showToast(m) { console.log(m); }
  };

  const PREFS_KEY = 'omnia_ai_speech_prefs_v1';

  const ORDINALS = [
    '', 'First', 'Second', 'Third', 'Fourth', 'Fifth',
    'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth',
    'Eleventh', 'Twelfth', 'Thirteenth', 'Fourteenth', 'Fifteenth'
  ];

  function numberToOrdinal(n) {
    if (n >= 1 && n < ORDINALS.length) return ORDINALS[n];
    const mod100 = n % 100;
    if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
    const mod10 = n % 10;
    if (mod10 === 1) return `${n}st`;
    if (mod10 === 2) return `${n}nd`;
    if (mod10 === 3) return `${n}rd`;
    return `${n}th`;
  }

  function transformMathExpression(text) {
    let s = text;

    // Strip LaTeX delimiters $$...$$, $...$, \(...\), \[...\]
    s = s.replace(/\$\$([\s\S]*?)\$\$/g, ' $1 ');
    s = s.replace(/\$([^$\n]+)\$/g, ' $1 ');
    s = s.replace(/\\\(([^)]+)\\\)/g, ' $1 ');
    s = s.replace(/\\\[([^\]]+)\\\]/g, ' $1 ');

    // Common LaTeX commands
    s = s.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1 divided by $2');
    s = s.replace(/\\sqrt\{([^}]+)\}/g, 'square root of $1');
    s = s.replace(/\\times/g, ' times ');
    s = s.replace(/\\cdot/g, ' times ');
    s = s.replace(/\\div/g, ' divided by ');
    s = s.replace(/\\pm/g, ' plus or minus ');
    s = s.replace(/\\pi\b/g, ' pi ');
    s = s.replace(/\\theta\b/g, ' theta ');
    s = s.replace(/\\alpha\b/g, ' alpha ');
    s = s.replace(/\\beta\b/g, ' beta ');
    s = s.replace(/\\Delta\b/g, ' delta ');

    // Square roots: √25 or √(x+1)
    s = s.replace(/√\(([^)]+)\)/g, 'square root of $1');
    s = s.replace(/√(\d+(?:\.\d+)?|[a-zA-Z])/g, 'square root of $1');

    // Superscript powers: x², x³, x^2, x^3, x^n
    s = s.replace(/([a-zA-Z0-9)])²/g, '$1 squared');
    s = s.replace(/([a-zA-Z0-9)])³/g, '$1 cubed');
    s = s.replace(/([a-zA-Z0-9)])\^2\b/g, '$1 squared');
    s = s.replace(/([a-zA-Z0-9)])\^3\b/g, '$1 cubed');
    s = s.replace(/([a-zA-Z0-9)])\^(\d+|[a-zA-Z])\b/g, '$1 to the power of $2');

    // Formula implicit multiplication (e.g. V = IR -> V equals I times R, F = ma -> F equals m times a, E = mc²)
    s = s.replace(/\b([A-Z])\s*=\s*([A-Z])([A-Z])\b/g, '$1 equals $2 times $3');
    s = s.replace(/\b([A-Z])\s*=\s*([a-z])([a-z])\b/g, '$1 equals $2 times $3');
    s = s.replace(/\bE\s*=\s*mc\s*squared\b/g, 'E equals m times c squared');

    // Simple numeric fractions (5/2 -> 5 divided by 2), avoiding dates like 11/29/2026
    s = s.replace(/(^|[\s(])(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)(?=[\s).,;!?]|$)/g, '$1$2 divided by $3');

    // Operators & symbols
    s = s.replace(/≤/g, ' less than or equal to ');
    s = s.replace(/≥/g, ' greater than or equal to ');
    s = s.replace(/≠/g, ' not equal to ');
    s = s.replace(/≈/g, ' approximately equals ');
    s = s.replace(/±/g, ' plus or minus ');
    s = s.replace(/×/g, ' times ');
    s = s.replace(/÷/g, ' divided by ');
    s = s.replace(/°C\b/g, ' degrees Celsius');
    s = s.replace(/°F\b/g, ' degrees Fahrenheit');
    s = s.replace(/π/g, ' pi ');
    s = s.replace(/∞/g, ' infinity ');
    s = s.replace(/\s*=\s*/g, ' equals ');
    s = s.replace(/\s*\+\s*/g, ' plus ');

    return s;
  }

  function convertTableBlockToSpeech(lines) {
    const cleanRow = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
    const rows = lines.map(cleanRow).filter(r => r.length > 0);
    if (rows.length < 2) return '';

    const headers = rows[0];
    // Skip markdown alignment separator row (--- | :---:)
    const dataRows = rows.slice(1).filter(r => !r.every(cell => /^:?-{2,}:?$/.test(cell)));
    if (dataRows.length === 0) return '';

    const sentences = [];
    dataRows.forEach((row) => {
      const pairs = [];
      for (let i = 0; i < row.length; i++) {
        const val = row[i];
        if (!val) continue;
        const h = headers[i];
        if (i === 0 && h) {
          pairs.push(`${h}: ${val}`);
        } else if (h) {
          pairs.push(`${h} is ${val}`);
        } else {
          pairs.push(val);
        }
      }
      if (pairs.length > 0) {
        sentences.push(pairs.join(', ') + '.');
      }
    });
    return sentences.join(' ');
  }

  /**
   * Converts raw Markdown into clean, natural spoken paragraphs.
   * Never mutates the original text.
   * @param {string} rawMarkdown
   * @param {{ readCode?: boolean }} options
   * @returns {string[]} Array of clean spoken paragraphs/chunks
   */
  function prepareSpeechChunks(rawMarkdown, options = {}) {
    if (!rawMarkdown || typeof rawMarkdown !== 'string') return [];
    const readCode = !!options.readCode;
    let text = rawMarkdown.replace(/\r\n/g, '\n');

    // 1. Handle fenced code blocks first
    const codePlaceholders = [];
    text = text.replace(/```([a-zA-Z0-9_+-]*)\n?([\s\S]*?)```/g, (_, lang, code) => {
      const idx = codePlaceholders.length;
      const langLabel = lang ? `${lang} ` : '';
      if (readCode) {
        const cleanedCode = code.trim().replace(/\s+/g, ' ').slice(0, 600);
        codePlaceholders.push(`Here is a ${langLabel}code example. ${cleanedCode}.`);
      } else {
        codePlaceholders.push(`A ${langLabel}code example is included on screen.`);
      }
      return `\n\n__CODE_PLACEHOLDER_${idx}__\n\n`;
    });

    // 2. Remove HTML tags cleanly
    text = text.replace(/<[^>]+>/g, ' ');

    // 3. Replace Markdown links [Label](URL) -> Label; strip bare raw URLs
    text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '$1');
    text = text.replace(/https?:\/\/[^\s)]+/g, 'a web link');

    // 4. Remove decorative horizontal rules / ASCII underline lines (===, ---, ***, ___, ~~~)
    const rawLines = text.split('\n');
    const filteredLines = rawLines.filter(line => {
      const t = line.trim();
      if (!t) return true;
      if (/^[=\-*_~#]{3,}$/.test(t)) return false;
      return true;
    });

    // 5. Group into blocks (tables, lists, paragraphs)
    const chunks = [];
    let i = 0;
    while (i < filteredLines.length) {
      const line = filteredLines[i].trim();
      if (!line) { i++; continue; }

      // Table block
      if (line.includes('|') && i + 1 < filteredLines.length && /^\|?[\s:|-]+\|?$/.test(filteredLines[i + 1].trim()) && filteredLines[i + 1].includes('-')) {
        const tableLines = [];
        while (i < filteredLines.length && filteredLines[i].trim().includes('|')) {
          tableLines.push(filteredLines[i]);
          i++;
        }
        const spokenTable = convertTableBlockToSpeech(tableLines);
        if (spokenTable) chunks.push(spokenTable);
        continue;
      }

      // Code placeholder
      const codeMatch = line.match(/^__CODE_PLACEHOLDER_(\d+)__$/);
      if (codeMatch) {
        chunks.push(codePlaceholders[Number(codeMatch[1])]);
        i++;
        continue;
      }

      // Heading (# Heading)
      const headingMatch = line.match(/^#{1,6}\s+(.+)$/);
      if (headingMatch) {
        const cleaned = cleanInlineForSpeech(headingMatch[1]);
        if (cleaned) chunks.push(ensureSentenceEnd(cleaned));
        i++;
        continue;
      }

      // Ordered list item (1. Item)
      const olMatch = line.match(/^(\d+)[.)]\s+(.+)$/);
      if (olMatch) {
        const num = parseInt(olMatch[1], 10);
        const content = cleanInlineForSpeech(olMatch[2]);
        if (content) {
          chunks.push(ensureSentenceEnd(`${numberToOrdinal(num)}, ${content}`));
        }
        i++;
        continue;
      }

      // Unordered list item (- Item / * Item / • Item)
      const ulMatch = line.match(/^[-*•+]\s+(.+)$/);
      if (ulMatch) {
        const content = cleanInlineForSpeech(ulMatch[1]);
        if (content) chunks.push(ensureSentenceEnd(content));
        i++;
        continue;
      }

      // Blockquote (> Quote)
      const quoteMatch = line.match(/^>\s*(.+)$/);
      if (quoteMatch) {
        const content = cleanInlineForSpeech(quoteMatch[1]);
        if (content) chunks.push(ensureSentenceEnd(content));
        i++;
        continue;
      }

      // Normal paragraph lines
      const paraLines = [];
      while (i < filteredLines.length) {
        const cur = filteredLines[i].trim();
        if (!cur || /^[#>*•-]/.test(cur) || /^\d+[.)]\s+/.test(cur) || /^__CODE_PLACEHOLDER_\d+__$/.test(cur)) break;
        if (cur.includes('|') && i + 1 < filteredLines.length && filteredLines[i + 1].includes('-')) break;
        paraLines.push(cur);
        i++;
      }
      const paraText = cleanInlineForSpeech(paraLines.join(' '));
      if (paraText) chunks.push(ensureSentenceEnd(paraText));
    }

    return chunks.filter(Boolean);
  }

  function cleanInlineForSpeech(str) {
    let s = str;
    // Inline code `code` -> code
    s = s.replace(/`([^`]+)`/g, '$1');
    // Bold / italic / strikethrough markers
    s = s.replace(/\*\*\*([^*]+)\*\*\*/g, '$1');
    s = s.replace(/\*\*([^*]+)\*\*/g, '$1');
    s = s.replace(/\*([^*]+)\*/g, '$1');
    s = s.replace(/__([^_]+)__/g, '$1');
    s = s.replace(/~~([^~]+)~~/g, '$1');
    // Transform math notation contextually
    s = transformMathExpression(s);
    // Remove leftover decorative symbols and repeated punctuation
    s = s.replace(/[#*_~`|]/g, ' ');
    s = s.replace(/([.!?,:;]){2,}/g, '$1');
    s = s.replace(/\s+/g, ' ').trim();
    return s;
  }

  function ensureSentenceEnd(s) {
    const t = s.trim();
    if (!t) return '';
    return /[.!?]$/.test(t) ? t : `${t}.`;
  }

  function prepareSpeechText(rawMarkdown, options = {}) {
    return prepareSpeechChunks(rawMarkdown, options).join(' ');
  }

  const SpeechModule = {
    initialized: false,
    isPlaying: false,
    isPaused: false,
    chunks: [],
    currentIndex: 0,
    activeMsgEl: null,
    activeRawText: '',
    prefs: {
      rate: 1.0,
      voiceName: '',
      readCode: false,
      autoRead: false
    },

    init() {
      if (this.initialized) return;
      this.initialized = true;
      this.loadPrefs();
      this.bindControls();
      this.populateVoices();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = () => this.populateVoices();
      }
    },

    prepareSpeechChunks,
    prepareSpeechText,

    loadPrefs() {
      const saved = storage.get(PREFS_KEY, null);
      if (saved && typeof saved === 'object') {
        this.prefs.rate = Number(saved.rate) || 1.0;
        this.prefs.voiceName = saved.voiceName || '';
        this.prefs.readCode = !!saved.readCode;
        this.prefs.autoRead = !!saved.autoRead;
      }
    },

    savePrefs() {
      storage.set(PREFS_KEY, this.prefs);
    },

    populateVoices() {
      const select = document.getElementById('assistant-tts-voice-select');
      if (!select || !('speechSynthesis' in window)) return;
      const voices = window.speechSynthesis.getVoices() || [];
      if (voices.length === 0) return;

      const current = this.prefs.voiceName;
      select.innerHTML = '<option value="">Default System Voice</option>';
      voices.slice(0, 40).forEach(v => {
        const opt = document.createElement('option');
        opt.value = v.name;
        opt.textContent = `${v.name} (${v.lang})`;
        if (v.name === current) opt.selected = true;
        select.appendChild(opt);
      });
    },

    bindControls() {
      const barPlayPause = document.getElementById('assistant-speech-playpause-btn');
      const barStop = document.getElementById('assistant-speech-stop-btn');
      const speedSel = document.getElementById('assistant-tts-speed-select');
      const voiceSel = document.getElementById('assistant-tts-voice-select');
      const readCodeCb = document.getElementById('assistant-tts-readcode-cb');
      const autoReadBtn = document.getElementById('assistant-tts-toggle-btn');

      if (speedSel) {
        speedSel.value = String(this.prefs.rate);
        speedSel.addEventListener('change', () => {
          this.prefs.rate = parseFloat(speedSel.value) || 1.0;
          this.savePrefs();
          if (this.isPlaying && this.activeRawText) {
            this.speak(this.activeRawText, this.activeMsgEl, this.currentIndex);
          }
        });
      }

      if (voiceSel) {
        voiceSel.addEventListener('change', () => {
          this.prefs.voiceName = voiceSel.value;
          this.savePrefs();
        });
      }

      if (readCodeCb) {
        readCodeCb.checked = this.prefs.readCode;
        readCodeCb.addEventListener('change', () => {
          this.prefs.readCode = !!readCodeCb.checked;
          this.savePrefs();
        });
      }

      if (autoReadBtn) {
        this.syncAutoReadButton();
        autoReadBtn.addEventListener('click', () => {
          if (!('speechSynthesis' in window)) {
            storage.showToast('Read Aloud is not supported in this browser.', 'warning');
            return;
          }
          this.prefs.autoRead = !this.prefs.autoRead;
          this.savePrefs();
          this.syncAutoReadButton();
          if (!this.prefs.autoRead) this.stop();
          storage.showToast(this.prefs.autoRead ? 'Auto Read Aloud enabled.' : 'Auto Read Aloud off.', 'info');
        });
      }

      barPlayPause?.addEventListener('click', () => {
        if (!this.isPlaying) return;
        if (this.isPaused) this.resume();
        else this.pause();
      });

      barStop?.addEventListener('click', () => this.stop());
    },

    syncAutoReadButton() {
      const btn = document.getElementById('assistant-tts-toggle-btn');
      if (!btn) return;
      btn.setAttribute('aria-pressed', this.prefs.autoRead ? 'true' : 'false');
      btn.classList.toggle('omnia-tool-active', this.prefs.autoRead);
    },

    clearHighlight() {
      document.querySelectorAll('.omnia-speech-highlight').forEach(el => {
        el.classList.remove('omnia-speech-highlight');
      });
    },

    highlightChunk(index) {
      this.clearHighlight();
      if (!this.activeMsgEl) return;
      const blocks = this.activeMsgEl.querySelectorAll('.omnia-md-block');
      if (blocks[index]) {
        blocks[index].classList.add('omnia-speech-highlight');
      }
    },

    updateBarUI() {
      const bar = document.getElementById('assistant-speech-bar');
      const label = document.getElementById('assistant-speech-label');
      const btn = document.getElementById('assistant-speech-playpause-btn');
      if (!bar) return;

      bar.classList.toggle('hidden', !this.isPlaying);
      if (label && this.isPlaying) {
        const status = this.isPaused ? 'Paused' : 'Reading aloud';
        label.textContent = `${status} (${Math.min(this.currentIndex + 1, this.chunks.length)}/${this.chunks.length})`;
      }
      if (btn) {
        btn.textContent = this.isPaused ? '▶ Resume' : '⏸ Pause';
      }
    },

    speakIfAuto(rawMarkdown, msgEl) {
      if (this.prefs.autoRead) {
        this.speak(rawMarkdown, msgEl, 0);
      }
    },

    speak(rawMarkdown, msgEl = null, startIndex = 0) {
      if (!('speechSynthesis' in window)) {
        storage.showToast('Text-to-speech is not supported in this browser.', 'warning');
        return;
      }
      this.stop();

      const chunks = prepareSpeechChunks(rawMarkdown, { readCode: this.prefs.readCode });
      if (chunks.length === 0) return;

      this.chunks = chunks;
      this.currentIndex = Math.max(0, Math.min(startIndex, chunks.length - 1));
      this.activeMsgEl = msgEl;
      this.activeRawText = rawMarkdown;
      this.isPlaying = true;
      this.isPaused = false;
      this.updateBarUI();
      this.speakNextChunk();
    },

    speakNextChunk() {
      if (!this.isPlaying || this.currentIndex >= this.chunks.length) {
        this.stop();
        return;
      }

      const text = this.chunks[this.currentIndex];
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = this.prefs.rate || 1.0;

      if (this.prefs.voiceName) {
        const voices = window.speechSynthesis.getVoices() || [];
        const match = voices.find(v => v.name === this.prefs.voiceName);
        if (match) utter.voice = match;
      }

      utter.onstart = () => {
        this.highlightChunk(this.currentIndex);
        this.updateBarUI();
      };

      utter.onend = () => {
        if (!this.isPlaying) return;
        this.currentIndex++;
        if (this.currentIndex < this.chunks.length) {
          this.speakNextChunk();
        } else {
          this.stop();
        }
      };

      utter.onerror = () => {
        this.stop();
      };

      window.speechSynthesis.speak(utter);
    },

    pause() {
      if (!this.isPlaying || !('speechSynthesis' in window)) return;
      try { window.speechSynthesis.pause(); } catch {}
      this.isPaused = true;
      this.updateBarUI();
    },

    resume() {
      if (!this.isPlaying || !('speechSynthesis' in window)) return;
      try { window.speechSynthesis.resume(); } catch {}
      this.isPaused = false;
      this.updateBarUI();
    },

    stop() {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try { window.speechSynthesis.cancel(); } catch {}
      }
      this.isPlaying = false;
      this.isPaused = false;
      this.chunks = [];
      this.currentIndex = 0;
      this.clearHighlight();
      this.updateBarUI();
    }
  };

  window.Omnia.assistantSpeech = SpeechModule;
})();
