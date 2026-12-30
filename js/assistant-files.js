/**
 * OMNIA 2.0 — Multi-Format File Upload & Client-Side Document Processor
 * Supports: Images (PNG/JPEG/WebP), TXT, MD, CSV, JSON, XML, Source Code,
 *           DOCX, XLSX, PPTX (via browser-native DecompressionStream ZIP/XML extraction),
 *           and PDF (standard text stream extraction with honest notice for scanned PDFs).
 *
 * Security & Privacy:
 * - Strict type & size validation; never executes uploaded files.
 * - Extracts text locally in the browser; never transmits until user explicitly clicks Send.
 * - Sends attachments ONLY to the user's own configured Cloudflare Worker.
 */
(function() {
  window.Omnia = window.Omnia || {};
  const storage = window.Omnia.storage || {
    showToast(m) { console.log(m); }
  };

  const MAX_IMAGE_BYTES = 3 * 1024 * 1024; // 3 MB
  const MAX_DOC_BYTES = 10 * 1024 * 1024;  // 10 MB
  const MAX_EXTRACTED_CHARS = 12000;
  const MAX_ATTACHMENTS = 5;

  const IMAGE_EXTS = new Set(['png', 'jpg', 'jpeg', 'webp']);
  const TEXT_EXTS = new Set([
    'txt', 'md', 'markdown', 'csv', 'json', 'xml', 'yaml', 'yml', 'toml', 'ini', 'log',
    'js', 'ts', 'jsx', 'tsx', 'py', 'html', 'htm', 'css', 'scss', 'java', 'c', 'cpp', 'h',
    'cs', 'go', 'rs', 'rb', 'php', 'sql', 'sh', 'bash'
  ]);
  const OFFICE_EXTS = new Set(['docx', 'xlsx', 'pptx']);
  const PDF_EXTS = new Set(['pdf']);

  function getExt(filename) {
    const parts = String(filename || '').toLowerCase().split('.');
    return parts.length > 1 ? parts.pop() : '';
  }

  function formatBytes(bytes) {
    if (!bytes || bytes < 1024) return `${bytes || 0} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  /**
   * Minimal pure-JS ZIP reader using browser-native DecompressionStream('deflate-raw').
   * Used to extract text from DOCX, XLSX, and PPTX files client-side with zero external CDN dependencies.
   */
  async function extractZipEntries(arrayBuffer, pathFilter) {
    const view = new DataView(arrayBuffer);
    const bytes = new Uint8Array(arrayBuffer);
    const decoder = new TextDecoder('utf-8', { fatal: false });

    // Locate End of Central Directory (EOCD) signature 0x06054b50
    let eocdOffset = -1;
    for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocdOffset = i;
        break;
      }
    }
    if (eocdOffset === -1) throw new Error('Invalid or encrypted Office file archive.');

    const cdCount = view.getUint16(eocdOffset + 10, true);
    let cdOffset = view.getUint32(eocdOffset + 16, true);
    const results = new Map();

    for (let i = 0; i < cdCount; i++) {
      if (cdOffset + 46 > bytes.length || view.getUint32(cdOffset, true) !== 0x02014b50) break;
      const compression = view.getUint16(cdOffset + 10, true);
      const compSize = view.getUint32(cdOffset + 20, true);
      const nameLen = view.getUint16(cdOffset + 28, true);
      const extraLen = view.getUint16(cdOffset + 30, true);
      const commentLen = view.getUint16(cdOffset + 32, true);
      const localHeaderOffset = view.getUint32(cdOffset + 42, true);

      const entryName = decoder.decode(bytes.subarray(cdOffset + 46, cdOffset + 46 + nameLen));
      cdOffset += 46 + nameLen + extraLen + commentLen;

      if (!pathFilter(entryName)) continue;

      const localNameLen = view.getUint16(localHeaderOffset + 26, true);
      const localExtraLen = view.getUint16(localHeaderOffset + 28, true);
      const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
      const compData = bytes.subarray(dataStart, dataStart + compSize);

      if (compression === 0) {
        results.set(entryName, decoder.decode(compData));
      } else if (compression === 8 && typeof DecompressionStream !== 'undefined') {
        const ds = new DecompressionStream('deflate-raw');
        const writer = ds.writable.getWriter();
        writer.write(compData);
        writer.close();
        const outBuf = await new Response(ds.readable).arrayBuffer();
        results.set(entryName, decoder.decode(new Uint8Array(outBuf)));
      }
    }
    return results;
  }

  function decodeXmlEntities(str) {
    return str
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'");
  }

  async function extractDocxText(arrayBuffer) {
    const entries = await extractZipEntries(arrayBuffer, p => p === 'word/document.xml');
    const xml = entries.get('word/document.xml');
    if (!xml) throw new Error('Could not find document text inside this DOCX file.');
    const paragraphs = xml.split(/<\/w:p>/).map(p => {
      const texts = [];
      const re = /<w:t[^>]*>([\s\S]*?)<\/w:t>/g;
      let m;
      while ((m = re.exec(p)) !== null) texts.push(decodeXmlEntities(m[1]));
      return texts.join('');
    }).filter(Boolean);
    return paragraphs.join('\n');
  }

  async function extractXlsxText(arrayBuffer) {
    const entries = await extractZipEntries(
      arrayBuffer,
      p => p === 'xl/sharedStrings.xml' || /^xl\/worksheets\/sheet\d+\.xml$/.test(p)
    );
    const shared = [];
    const ssXml = entries.get('xl/sharedStrings.xml') || '';
    if (ssXml) {
      const siRe = /<si>([\s\S]*?)<\/si>/g;
      let m;
      while ((m = siRe.exec(ssXml)) !== null) {
        const tParts = [];
        const tRe = /<t[^>]*>([\s\S]*?)<\/t>/g;
        let tm;
        while ((tm = tRe.exec(m[1])) !== null) tParts.push(decodeXmlEntities(tm[1]));
        shared.push(tParts.join(''));
      }
    }

    const sheets = Array.from(entries.keys()).filter(k => k.startsWith('xl/worksheets/')).sort();
    const out = [];
    for (const sPath of sheets.slice(0, 5)) {
      const xml = entries.get(sPath) || '';
      const sheetName = sPath.split('/').pop().replace('.xml', '');
      out.push(`--- ${sheetName} ---`);
      const rowRe = /<row[^>]*>([\s\S]*?)<\/row>/g;
      let rm;
      let rowCount = 0;
      while ((rm = rowRe.exec(xml)) !== null && rowCount < 150) {
        const cells = [];
        const cellRe = /<c\b([^>]*)>([\s\S]*?)<\/c>/g;
        let cm;
        while ((cm = cellRe.exec(rm[1])) !== null) {
          const attrs = cm[1];
          const body = cm[2];
          const isShared = /t="s"/.test(attrs);
          const vMatch = body.match(/<v>([\s\S]*?)<\/v>/) || body.match(/<t[^>]*>([\s\S]*?)<\/t>/);
          if (vMatch) {
            const val = isShared ? (shared[parseInt(vMatch[1], 10)] ?? vMatch[1]) : decodeXmlEntities(vMatch[1]);
            cells.push(val);
          }
        }
        if (cells.length > 0) {
          out.push(cells.join(' | '));
          rowCount++;
        }
      }
    }
    const result = out.join('\n').trim();
    if (!result) throw new Error('No readable spreadsheet rows found in this XLSX file.');
    return result;
  }

  async function extractPptxText(arrayBuffer) {
    const entries = await extractZipEntries(arrayBuffer, p => /^ppt\/slides\/slide\d+\.xml$/.test(p));
    const slides = Array.from(entries.keys()).sort((a, b) => {
      const na = parseInt(a.match(/slide(\d+)/)?.[1] || '0', 10);
      const nb = parseInt(b.match(/slide(\d+)/)?.[1] || '0', 10);
      return na - nb;
    });
    const out = [];
    for (const sPath of slides) {
      const num = sPath.match(/slide(\d+)/)?.[1] || '?';
      const xml = entries.get(sPath) || '';
      const texts = [];
      const re = /<a:t>([\s\S]*?)<\/a:t>/g;
      let m;
      while ((m = re.exec(xml)) !== null) texts.push(decodeXmlEntities(m[1]));
      if (texts.length > 0) out.push(`Slide ${num}: ${texts.join(' ')}`);
    }
    const result = out.join('\n').trim();
    if (!result) throw new Error('No slide text found in this PPTX file.');
    return result;
  }

  /**
   * Lightweight client-side PDF text extractor (supports uncompressed & FlateDecode text streams).
   * Honestly reports if a PDF is scanned/image-only or encrypted.
   */
  async function extractPdfText(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    const latin1 = new TextDecoder('latin1').decode(bytes);
    if (latin1.includes('/Encrypt')) {
      throw new Error('This PDF is password-protected or encrypted and cannot be read automatically.');
    }

    const extractOps = (streamStr) => {
      const parts = [];
      // Match (text) Tj and [(text) ...] TJ
      const tjRe = /\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*Tj/g;
      let m;
      while ((m = tjRe.exec(streamStr)) !== null) {
        parts.push(m[1].replace(/\\([()\\])/g, '$1').replace(/\\n/g, '\n'));
      }
      const arrRe = /\[([^\]]+)\]\s*TJ/g;
      while ((m = arrRe.exec(streamStr)) !== null) {
        const inner = [];
        const strRe = /\(([^()\\]*(?:\\.[^()\\]*)*)\)/g;
        let sm;
        while ((sm = strRe.exec(m[1])) !== null) {
          inner.push(sm[1].replace(/\\([()\\])/g, '$1'));
        }
        if (inner.length) parts.push(inner.join(''));
      }
      return parts.join(' ');
    };

    const collected = [];
    // 1. Direct text operators
    const direct = extractOps(latin1);
    if (direct.trim().length > 20) collected.push(direct);

    // 2. Decompress FlateDecode streams if DecompressionStream('deflate') is available
    if (typeof DecompressionStream !== 'undefined') {
      const streamRe = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
      let sm;
      let count = 0;
      while ((sm = streamRe.exec(latin1)) !== null && count < 40) {
        count++;
        const rawStr = sm[1];
        const rawBytes = new Uint8Array(rawStr.length);
        for (let i = 0; i < rawStr.length; i++) rawBytes[i] = rawStr.charCodeAt(i) & 0xff;
        try {
          const ds = new DecompressionStream('deflate');
          const writer = ds.writable.getWriter();
          writer.write(rawBytes);
          writer.close();
          const outBuf = await new Response(ds.readable).arrayBuffer();
          const decoded = new TextDecoder('latin1').decode(new Uint8Array(outBuf));
          const txt = extractOps(decoded);
          if (txt.trim().length > 2) collected.push(txt);
        } catch {
          // Non-deflate or image stream — skip cleanly
        }
      }
    }

    const finalText = collected.join('\n').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    if (finalText.length < 10) {
      throw new Error('No selectable text found in this PDF (it may be scanned images). Use OMNIA Document Intelligence OCR or upload a screenshot image instead.');
    }
    return finalText;
  }

  async function processSingleFile(file) {
    const ext = getExt(file.name);
    const isImage = IMAGE_EXTS.has(ext) || (file.type && file.type.startsWith('image/'));

    if (isImage) {
      if (!IMAGE_EXTS.has(ext) && !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
        throw new Error(`Unsupported image format (${file.name}). Use PNG, JPEG, or WebP.`);
      }
      if (file.size > MAX_IMAGE_BYTES) {
        throw new Error(`${file.name} exceeds the 3 MB image limit.`);
      }
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error(`Failed to read ${file.name}.`));
        reader.readAsDataURL(file);
      });
      return {
        id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        kind: 'image',
        name: file.name,
        ext: ext || 'img',
        size: file.size,
        dataUrl,
        extractedText: '',
        status: 'ready'
      };
    }

    if (file.size > MAX_DOC_BYTES) {
      throw new Error(`${file.name} exceeds the 10 MB document limit.`);
    }

    let extracted = '';
    if (TEXT_EXTS.has(ext) || (file.type && (file.type.startsWith('text/') || file.type === 'application/json' || file.type === 'application/xml'))) {
      extracted = await file.text();
      if (ext === 'json') {
        try { extracted = JSON.stringify(JSON.parse(extracted), null, 2); } catch {}
      }
    } else if (OFFICE_EXTS.has(ext)) {
      const buf = await file.arrayBuffer();
      if (ext === 'docx') extracted = await extractDocxText(buf);
      else if (ext === 'xlsx') extracted = await extractXlsxText(buf);
      else if (ext === 'pptx') extracted = await extractPptxText(buf);
    } else if (PDF_EXTS.has(ext) || file.type === 'application/pdf') {
      const buf = await file.arrayBuffer();
      extracted = await extractPdfText(buf);
    } else {
      throw new Error(`Unsupported file type ".${ext || 'unknown'}". Supported: PDF, TXT, CSV, DOCX, XLSX, PPTX, JSON, XML, Markdown, source code, and PNG/JPEG/WebP images.`);
    }

    const truncated = extracted.length > MAX_EXTRACTED_CHARS;
    const cleanText = truncated
      ? `${extracted.slice(0, MAX_EXTRACTED_CHARS)}\n\n[Truncated to ${MAX_EXTRACTED_CHARS.toLocaleString()} characters for context safety]`
      : extracted;

    return {
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      kind: 'document',
      name: file.name,
      ext: ext || 'txt',
      size: file.size,
      dataUrl: '',
      extractedText: cleanText,
      truncated,
      status: 'ready'
    };
  }

  const FileManagerModule = {
    initialized: false,
    attachments: [],
    onChangeCallbacks: [],

    init() {
      if (this.initialized) return;
      this.initialized = true;
      this.bindFileInputs();
      this.bindDragAndDrop();
    },

    processSingleFile,
    extractZipEntries,
    extractDocxText,
    extractXlsxText,
    extractPptxText,
    extractPdfText,

    onChange(cb) {
      if (typeof cb === 'function') this.onChangeCallbacks.push(cb);
    },

    notify() {
      this.renderChips();
      this.onChangeCallbacks.forEach(cb => {
        try { cb(this.attachments); } catch {}
      });
    },

    getAttachments() {
      return [...this.attachments];
    },

    hasImage() {
      return this.attachments.some(a => a.kind === 'image');
    },

    getPrimaryImage() {
      return this.attachments.find(a => a.kind === 'image') || null;
    },

    getDocuments() {
      return this.attachments.filter(a => a.kind === 'document');
    },

    addCapturedImage(dataUrl, name, sizeBytes) {
      if (this.attachments.length >= MAX_ATTACHMENTS) {
        storage.showToast(`Maximum ${MAX_ATTACHMENTS} attachments per message.`, 'warning');
        return;
      }
      this.attachments.push({
        id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        kind: 'image',
        name: name || 'snapshot.jpg',
        ext: 'jpg',
        size: sizeBytes || Math.round(dataUrl.length * 0.75),
        dataUrl,
        extractedText: '',
        status: 'ready'
      });
      this.notify();
    },

    removeById(id) {
      this.attachments = this.attachments.filter(a => a.id !== id);
      this.notify();
    },

    clearAll() {
      this.attachments = [];
      const fileInput = document.getElementById('assistant-file-input');
      const imgInput = document.getElementById('assistant-image-input');
      if (fileInput) fileInput.value = '';
      if (imgInput) imgInput.value = '';
      this.notify();
    },

    async handleFileList(fileList) {
      if (!fileList || fileList.length === 0) return;
      const files = Array.from(fileList);
      for (const file of files) {
        if (this.attachments.length >= MAX_ATTACHMENTS) {
          storage.showToast(`Maximum ${MAX_ATTACHMENTS} attachments per message.`, 'warning');
          break;
        }
        try {
          const item = await processSingleFile(file);
          this.attachments.push(item);
          this.notify();
        } catch (err) {
          storage.showToast(err.message || `Could not attach ${file.name}.`, 'warning');
        }
      }
    },

    renderChips() {
      const container = document.getElementById('assistant-attachment-preview');
      if (!container) return;
      if (this.attachments.length === 0) {
        container.classList.add('hidden');
        container.innerHTML = '';
        return;
      }

      container.classList.remove('hidden');
      container.innerHTML = '';

      const row = document.createElement('div');
      row.className = 'flex flex-wrap items-center gap-2';

      this.attachments.forEach(att => {
        const chip = document.createElement('div');
        chip.className = 'omnia-att-chip flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-white/10 bg-slate-900/80 max-w-[240px]';

        if (att.kind === 'image' && att.dataUrl) {
          const img = document.createElement('img');
          img.src = att.dataUrl;
          img.alt = att.name;
          img.className = 'w-8 h-8 rounded-lg object-cover border border-white/10 shrink-0';
          chip.appendChild(img);
        } else {
          const badge = document.createElement('span');
          badge.className = 'px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono text-[10px] uppercase shrink-0';
          badge.textContent = att.ext;
          chip.appendChild(badge);
        }

        const meta = document.createElement('div');
        meta.className = 'min-w-0 flex-1';
        const nameEl = document.createElement('div');
        nameEl.className = 'text-[11px] font-medium text-slate-200 truncate';
        nameEl.textContent = att.name;
        const sizeEl = document.createElement('div');
        sizeEl.className = 'text-[10px] text-slate-400';
        sizeEl.textContent = `${formatBytes(att.size)}${att.truncated ? ' • trimmed' : ' • ready'}`;
        meta.appendChild(nameEl);
        meta.appendChild(sizeEl);
        chip.appendChild(meta);

        const rmBtn = document.createElement('button');
        rmBtn.type = 'button';
        rmBtn.className = 'p-1 rounded-lg text-slate-400 hover:text-rose-300 text-xs shrink-0';
        rmBtn.textContent = '✕';
        rmBtn.setAttribute('aria-label', `Remove ${att.name}`);
        rmBtn.addEventListener('click', () => this.removeById(att.id));
        chip.appendChild(rmBtn);

        row.appendChild(chip);
      });

      container.appendChild(row);
    },

    bindFileInputs() {
      const fileInput = document.getElementById('assistant-file-input');
      const imgInput = document.getElementById('assistant-image-input');

      fileInput?.addEventListener('change', async () => {
        await this.handleFileList(fileInput.files);
        fileInput.value = '';
      });

      imgInput?.addEventListener('change', async () => {
        await this.handleFileList(imgInput.files);
        imgInput.value = '';
      });
    },

    bindDragAndDrop() {
      const dropZone = document.getElementById('assistant-chat-shell');
      if (!dropZone) return;

      ['dragenter', 'dragover'].forEach(evName => {
        dropZone.addEventListener(evName, (e) => {
          e.preventDefault();
          dropZone.classList.add('omnia-drop-active');
        });
      });

      ['dragleave', 'drop'].forEach(evName => {
        dropZone.addEventListener(evName, (e) => {
          e.preventDefault();
          dropZone.classList.remove('omnia-drop-active');
        });
      });

      dropZone.addEventListener('drop', async (e) => {
        const files = e.dataTransfer?.files;
        if (files && files.length > 0) {
          await this.handleFileList(files);
        }
      });
    }
  };

  window.Omnia.assistantFiles = FileManagerModule;
})();
