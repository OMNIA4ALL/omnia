/**
 * OMNIA 2.0 - Division 18: OCR & Document Intelligence
 * In-browser document text recognition, image preprocessing, cleanup, and export.
 */
(function() {
  window.Omnia = window.Omnia || {};
  const storage = window.Omnia.storage || {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch(e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch(e) {} },
    showToast(m, t) { console.log(m, t); }
  };

  const DocumentIntelligenceModule = {
    currentImage: null,
    currentRotation: 0,
    brightness: 100,
    contrast: 100,
    binarize: false,
    batchQueue: [],
    extractedText: '',
    confidenceScore: 0,

    init() {
      this.bindEvents();
    },

    bindEvents() {
      const dropZone = document.getElementById('doc-drop-zone');
      const fileInput = document.getElementById('doc-file-input');

      dropZone?.addEventListener('click', () => fileInput?.click());
      dropZone?.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('border-indigo-500', 'bg-indigo-500/10');
      });
      dropZone?.addEventListener('dragleave', () => {
        dropZone.classList.remove('border-indigo-500', 'bg-indigo-500/10');
      });
      dropZone?.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('border-indigo-500', 'bg-indigo-500/10');
        if (e.dataTransfer?.files?.length) {
          this.handleFiles(Array.from(e.dataTransfer.files));
        }
      });

      fileInput?.addEventListener('change', (e) => {
        if (e.target.files?.length) {
          this.handleFiles(Array.from(e.target.files));
        }
      });

      // Preprocessing controls
      document.getElementById('doc-rotate-btn')?.addEventListener('click', () => {
        this.currentRotation = (this.currentRotation + 90) % 360;
        this.updateCanvasPreview();
      });

      document.getElementById('doc-contrast-slider')?.addEventListener('input', (e) => {
        this.contrast = parseInt(e.target.value, 10);
        document.getElementById('doc-contrast-val').textContent = `${this.contrast}%`;
        this.updateCanvasPreview();
      });

      document.getElementById('doc-brightness-slider')?.addEventListener('input', (e) => {
        this.brightness = parseInt(e.target.value, 10);
        document.getElementById('doc-brightness-val').textContent = `${this.brightness}%`;
        this.updateCanvasPreview();
      });

      document.getElementById('doc-binarize-cb')?.addEventListener('change', (e) => {
        this.binarize = e.target.checked;
        this.updateCanvasPreview();
      });

      // Action buttons
      document.getElementById('doc-start-ocr-btn')?.addEventListener('click', () => {
        this.processCurrentOCR();
      });

      document.getElementById('doc-copy-btn')?.addEventListener('click', () => {
        const area = document.getElementById('doc-extracted-textarea');
        if (area && area.value) {
          navigator.clipboard.writeText(area.value);
          storage.showToast('Text copied to clipboard', 'success');
        }
      });

      document.getElementById('doc-download-btn')?.addEventListener('click', () => {
        const area = document.getElementById('doc-extracted-textarea');
        if (area && area.value) {
          const blob = new Blob([area.value], { type: 'text/plain;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `extracted-text-${Date.now()}.txt`;
          a.click();
          URL.revokeObjectURL(url);
          storage.showToast('Downloaded text document', 'success');
        }
      });

      // Text cleanup tools
      document.getElementById('doc-clean-spaces-btn')?.addEventListener('click', () => {
        const area = document.getElementById('doc-extracted-textarea');
        if (area) {
          area.value = area.value.replace(/[ \t]+/g, ' ').replace(/\n\s*\n/g, '\n\n').trim();
          this.updateTextStats();
        }
      });

      document.getElementById('doc-clean-lines-btn')?.addEventListener('click', () => {
        const area = document.getElementById('doc-extracted-textarea');
        if (area) {
          // Merge soft hyphenation and single linebreaks
          area.value = area.value.replace(/-\n/g, '').replace(/([^\n])\n([^\n])/g, '$1 $2');
          this.updateTextStats();
        }
      });

      document.getElementById('doc-uppercase-btn')?.addEventListener('click', () => {
        const area = document.getElementById('doc-extracted-textarea');
        if (area) { area.value = area.value.toUpperCase(); this.updateTextStats(); }
      });

      document.getElementById('doc-lowercase-btn')?.addEventListener('click', () => {
        const area = document.getElementById('doc-extracted-textarea');
        if (area) { area.value = area.value.toLowerCase(); this.updateTextStats(); }
      });

      // Text search in document
      const docSearch = document.getElementById('doc-search-input');
      docSearch?.addEventListener('input', (e) => {
        const q = e.target.value.trim().toLowerCase();
        const countSpan = document.getElementById('doc-search-count');
        const area = document.getElementById('doc-extracted-textarea');
        if (!q || !area) {
          if (countSpan) countSpan.textContent = '0 matches';
          return;
        }
        const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
        const matches = (area.value.match(regex) || []).length;
        if (countSpan) countSpan.textContent = `${matches} match${matches === 1 ? '' : 'es'}`;
      });

      // Textarea input stat update
      document.getElementById('doc-extracted-textarea')?.addEventListener('input', () => {
        this.updateTextStats();
      });
    },

    handleFiles(files) {
      const valid = files.filter(f => f.type.startsWith('image/'));
      if (valid.length === 0) {
        storage.showToast('Please select valid image files (PNG, JPG, WebP)', 'warning');
        return;
      }

      this.batchQueue = valid;
      this.loadSingleImage(valid[0]);

      const queueCount = document.getElementById('doc-queue-count');
      if (queueCount) queueCount.textContent = `${valid.length} file(s) in queue`;
      storage.showToast(`Loaded ${valid.length} image(s)`, 'info');
    },

    loadSingleImage(file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          this.currentImage = img;
          this.currentRotation = 0;
          this.updateCanvasPreview();
          document.getElementById('doc-image-info')?.classList.remove('hidden');
          const dimEl = document.getElementById('doc-dim-text');
          if (dimEl) dimEl.textContent = `${img.naturalWidth} × ${img.naturalHeight}px (${(file.size / 1024).toFixed(1)} KB)`;
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    },

    updateCanvasPreview() {
      const canvas = document.getElementById('doc-preview-canvas');
      if (!canvas || !this.currentImage) return;

      const ctx = canvas.getContext('2d');
      const img = this.currentImage;

      // Handle orientation
      const isRotated = this.currentRotation === 90 || this.currentRotation === 270;
      canvas.width = isRotated ? img.naturalHeight : img.naturalWidth;
      canvas.height = isRotated ? img.naturalWidth : img.naturalHeight;

      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((this.currentRotation * Math.PI) / 180);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      ctx.restore();

      // Apply image filters (contrast & brightness)
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;

      const cFactor = (259 * (this.contrast + 255)) / (255 * (259 - this.contrast));
      const bOffset = (this.brightness - 100) * 2.55;

      for (let i = 0; i < data.length; i += 4) {
        // Contrast & brightness
        let r = cFactor * (data[i] - 128) + 128 + bOffset;
        let g = cFactor * (data[i + 1] - 128) + 128 + bOffset;
        let b = cFactor * (data[i + 2] - 128) + 128 + bOffset;

        // Grayscale / Binarize
        if (this.binarize) {
          const gray = 0.299 * r + 0.587 * g + 0.114 * b;
          const val = gray > 130 ? 255 : 0;
          r = val; g = val; b = val;
        }

        data[i] = Math.min(255, Math.max(0, r));
        data[i + 1] = Math.min(255, Math.max(0, g));
        data[i + 2] = Math.min(255, Math.max(0, b));
      }

      ctx.putImageData(imgData, 0, 0);
    },

    async loadTesseract() {
      if (window.Tesseract && typeof window.Tesseract.recognize === 'function') {
        return window.Tesseract;
      }
      const urls = [
        'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js',
        'https://unpkg.com/tesseract.js@5/dist/tesseract.min.js'
      ];
      for (const src of urls) {
        try {
          await new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = src;
            s.async = true;
            s.onload = resolve;
            s.onerror = reject;
            document.head.appendChild(s);
          });
          if (window.Tesseract && typeof window.Tesseract.recognize === 'function') {
            return window.Tesseract;
          }
        } catch {}
      }
      throw new Error('Could not load OCR engine. Please check your internet connection.');
    },

    buildPreprocessedOcrCanvas() {
      const srcCanvas = document.getElementById('doc-preview-canvas');
      const out = document.createElement('canvas');
      if (!srcCanvas || !srcCanvas.width || !srcCanvas.height) return null;

      // Upscale small images so Tesseract reads fine text accurately
      const scale = srcCanvas.width < 1200 ? Math.min(2.5, 1400 / srcCanvas.width) : 1;
      out.width = Math.round(srcCanvas.width * scale);
      out.height = Math.round(srcCanvas.height * scale);
      const ctx = out.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, out.width, out.height);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(srcCanvas, 0, 0, out.width, out.height);

      // Gentle grayscale + contrast boost for crisp OCR
      const imgData = ctx.getImageData(0, 0, out.width, out.height);
      const d = imgData.data;
      const contrastFactor = 1.25;
      for (let i = 0; i < d.length; i += 4) {
        let gray = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        gray = ((gray - 128) * contrastFactor) + 128;
        if (this.binarize) gray = gray > 140 ? 255 : 0;
        gray = Math.max(0, Math.min(255, gray));
        d[i] = d[i + 1] = d[i + 2] = gray;
      }
      ctx.putImageData(imgData, 0, 0);
      return out;
    },

    async processCurrentOCR() {
      if (!this.currentImage) {
        storage.showToast('Please upload or drop a document image first.', 'warning');
        return;
      }
      const progCont = document.getElementById('doc-progress-container');
      const progLabel = document.getElementById('doc-progress-label');
      const progBar = document.getElementById('doc-progress-bar');
      const confBadge = document.getElementById('doc-confidence-badge');
      const outEl = document.getElementById('doc-extracted-text') || document.querySelector('#sec-document-intelligence textarea');
      const lang = document.getElementById('doc-lang-select')?.value || 'eng';

      if (progCont) progCont.classList.remove('hidden');
      if (progLabel) progLabel.textContent = 'Loading Tesseract.js OCR engine...';
      if (progBar) progBar.style.width = '12%';

      try {
        const Tesseract = await this.loadTesseract();
        const ocrCanvas = this.buildPreprocessedOcrCanvas();
        if (!ocrCanvas) throw new Error('Image canvas not ready.');

        const result = await Tesseract.recognize(ocrCanvas, lang, {
          logger: (m) => {
            if (!m) return;
            const pct = typeof m.progress === 'number' ? Math.round(15 + m.progress * 82) : 25;
            if (progBar) progBar.style.width = `${Math.min(99, pct)}%`;
            if (progLabel) progLabel.textContent = `${m.status || 'Recognizing text'} (${Math.round((m.progress || 0) * 100)}%)...`;
          }
        });

        const text = (result?.data?.text || '').trim();
        const conf = Math.round(result?.data?.confidence || 0);
        this.extractedText = text;
        this.confidenceScore = conf;

        if (outEl) outEl.value = text || 'No readable text detected. Try increasing contrast or rotating the image.';
        if (confBadge) {
          confBadge.textContent = text ? `${conf}% confidence` : 'No text found';
          confBadge.className = `px-2 py-0.5 rounded-full text-[10px] font-mono ${conf >= 70 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`;
        }
        if (progBar) progBar.style.width = '100%';
        if (progLabel) progLabel.textContent = text ? `Extraction complete (${conf}% confidence)` : 'Completed — no text detected';
        this.updateTextStats();
        storage.showToast(text ? `Extracted text (${conf}% confidence)!` : 'No text detected in image.', text ? 'success' : 'warning');
      } catch (err) {
        if (progLabel) progLabel.textContent = err.message || 'OCR failed';
        storage.showToast(err.message || 'OCR extraction failed', 'error');
      }
    },

    updateTextStats() {
      const area = document.getElementById('doc-extracted-textarea');
      if (!area) return;
      const val = area.value;
      const charCount = val.length;
      const wordCount = val.trim() ? val.trim().split(/\s+/).length : 0;
      const lineCount = val.trim() ? val.split('\n').length : 0;

      const charEl = document.getElementById('doc-stat-chars');
      const wordEl = document.getElementById('doc-stat-words');
      const lineEl = document.getElementById('doc-stat-lines');

      if (charEl) charEl.textContent = charCount;
      if (wordEl) wordEl.textContent = wordCount;
      if (lineEl) lineEl.textContent = lineCount;
    }
  };

  window.Omnia.documentIntelligence = DocumentIntelligenceModule;
})();
