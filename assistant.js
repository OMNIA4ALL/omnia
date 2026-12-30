/**
 * OMNIA 2.0 — Modernized OMNIA Intelligence Conversational Engine
 * - Clean ChatGPT-inspired conversation flow with OMNIA's yellow sparkle identity.
 * - Automatic model selection (assistant-router.js) with optional manual override.
 * - Full multi-format file upload (assistant-files.js) + voice/camera/screen (assistant-media.js).
 * - Natural Read Aloud with math, tables, lists & playback controls (assistant-speech.js).
 * - Multi-conversation history, search, rename, delete, regenerate & continue (assistant-conversations.js).
 * - Rich safe Markdown renderer (headings, lists, tables, math, code blocks with Copy, quotes, links).
 * - Preserves 100% of existing Cloudflare Worker auth, ACCESS_PASSCODE, KV quota & offline /commands.
 */
(function() {
  window.Omnia = window.Omnia || {};
  const storage = window.Omnia.storage || {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
    showToast(m) { console.log(m); }
  };

  const sanitizeError = (err) => {
    if (!err) return 'Unknown error';
    let msg = typeof err === 'string' ? err : (err.message || String(err));
    msg = msg.replace(/Bearer\s+[a-zA-Z0-9._\-]+/gi, 'Bearer [REDACTED]');
    msg = msg.replace(/[a-f0-9]{32,}/gi, '[REDACTED]');
    return msg;
  };

  const escapeHtml = (str) => {
    if (typeof str !== 'string') return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  const AssistantModule = {
    activeAbortController: null,
    lastUserPrompt: '',
    lastResponseText: '',

    systemInstruction: `You are OMNIA Intelligence, a clear, accurate, helpful AI assistant inside OMNIA 2.0.
Format responses cleanly with Markdown headings, concise paragraphs, lists, tables, math notation, or fenced code blocks where appropriate. Avoid decorative ASCII underline bars like === or --- under headings.`,

    init() {
      this.bindComposer();
      this.bindMenus();
      window.Omnia.assistantConversations?.init((conv) => this.renderConversation(conv));
      window.Omnia.assistantAuth?.onAuthChange(() => this.syncStatusAndModelUI());
      window.Omnia.assistantFiles?.onChange(() => this.syncStatusAndModelUI());

      const active = window.Omnia.assistantConversations?.getActive();
      if (active) this.renderConversation(active);
      this.syncStatusAndModelUI();
    },

    syncStatusAndModelUI() {
      const auth = window.Omnia.assistantAuth;
      const router = window.Omnia.assistantRouter;
      const state = auth ? auth.getState() : { authenticated: false, workerUrl: '', quota: null };

      // 1. Compact connection status pill (hidden on mobile & hidden once connected)
      const badge = document.getElementById('gemini-status-badge');
      if (badge) {
        if (state.authenticated && state.workerUrl) {
          let host = state.workerUrl;
          try { host = new URL(state.workerUrl).hostname; } catch {}
          badge.textContent = '● Connected';
          badge.title = `Connected to your Worker: ${host}`;
          badge.className = 'hidden';
        } else {
          badge.textContent = '● Setup needed';
          badge.title = 'Connect your personal Cloudflare Worker to chat with cloud AI';
          badge.className = 'hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30 whitespace-nowrap shrink-0';
        }
      }

      // 2. Onboarding gate banner (compact, shown only when not signed in)
      const isConnected = !!(state.authenticated && state.workerUrl);
      const gateEl = document.getElementById('assistant-auth-gate');
      if (gateEl) gateEl.classList.toggle('hidden', isConnected);

      // Hide Connect button completely once connected; show subtle account gear icon instead
      const connectBtn = document.getElementById('assistant-api-key-btn');
      const accountBtn = document.getElementById('assistant-account-btn');
      if (connectBtn) connectBtn.classList.toggle('hidden', isConnected);
      if (accountBtn) accountBtn.classList.toggle('hidden', !isConnected);

      // 3. Honest quota label
      const quotaEl = document.getElementById('assistant-quota-badge');
      if (quotaEl) {
        const q = state.quota;
        if (q && q.enforced && typeof q.used === 'number' && typeof q.limit === 'number') {
          quotaEl.textContent = q.exhausted
            ? `Quota finished (${q.used}/${q.limit})`
            : `${q.used}/${q.limit} today`;
          quotaEl.className = q.exhausted
            ? 'hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono bg-rose-500/20 text-rose-300 border border-rose-500/30 whitespace-nowrap shrink-0'
            : 'hidden lg:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono bg-slate-800/70 text-slate-300 border border-white/10 whitespace-nowrap shrink-0';
        } else {
          quotaEl.textContent = 'Your Cloudflare AI';
          quotaEl.className = 'hidden lg:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono bg-slate-800/70 text-slate-400 border border-white/10 whitespace-nowrap shrink-0';
        }
      }

      // 4. Compact Model Mode Pill
      const modelPill = document.getElementById('assistant-model-pill-label');
      if (modelPill && router) {
        const mode = router.getMode();
        if (mode === 'auto') {
          modelPill.textContent = 'Auto';
        } else {
          modelPill.textContent = router.getManualModel().replace('@cf/meta/', '').slice(0, 18);
        }
      }

      // 5. Sign-out button inside setup modal
      const signOutBtn = document.getElementById('cf-signout-btn');
      if (signOutBtn) signOutBtn.classList.toggle('hidden', !state.authenticated);
    },

    bindMenus() {
      const toolsBtn = document.getElementById('assistant-tools-btn');
      const toolsPop = document.getElementById('assistant-tools-popover');
      const modelBtn = document.getElementById('assistant-model-btn');
      const modelPop = document.getElementById('assistant-model-popover');
      const speechSettingsBtn = document.getElementById('assistant-speech-settings-btn');
      const speechPop = document.getElementById('assistant-speech-popover');

      const closeAllPopovers = () => {
        toolsPop?.classList.add('hidden');
        modelPop?.classList.add('hidden');
        speechPop?.classList.add('hidden');
        toolsBtn?.setAttribute('aria-expanded', 'false');
        modelBtn?.setAttribute('aria-expanded', 'false');
        speechSettingsBtn?.setAttribute('aria-expanded', 'false');
      };

      toolsBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = toolsPop?.classList.contains('hidden');
        closeAllPopovers();
        if (willOpen) {
          toolsPop?.classList.remove('hidden');
          toolsBtn.setAttribute('aria-expanded', 'true');
        }
      });

      modelBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = modelPop?.classList.contains('hidden');
        closeAllPopovers();
        if (willOpen) {
          this.syncModelMenuSelection();
          modelPop?.classList.remove('hidden');
          modelBtn.setAttribute('aria-expanded', 'true');
        }
      });

      speechSettingsBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = speechPop?.classList.contains('hidden');
        closeAllPopovers();
        if (willOpen) {
          speechPop?.classList.remove('hidden');
          speechSettingsBtn.setAttribute('aria-expanded', 'true');
        }
      });

      document.addEventListener('click', (e) => {
        if (!e.target.closest?.('#assistant-tools-popover, #assistant-tools-btn, #assistant-model-popover, #assistant-model-btn, #assistant-speech-popover, #assistant-speech-settings-btn')) {
          closeAllPopovers();
        }
      });

      // Upload actions inside + menu
      document.getElementById('assistant-menu-upload-file')?.addEventListener('click', () => {
        closeAllPopovers();
        document.getElementById('assistant-file-input')?.click();
      });
      document.getElementById('assistant-menu-upload-image')?.addEventListener('click', () => {
        closeAllPopovers();
        document.getElementById('assistant-image-input')?.click();
      });

      // Model menu choices (Auto vs Manual override)
      document.querySelectorAll('[data-omnia-model-choice]').forEach(btn => {
        btn.addEventListener('click', () => {
          const val = btn.getAttribute('data-omnia-model-choice');
          const router = window.Omnia.assistantRouter;
          if (!router) return;
          if (val === 'auto') {
            router.setMode('auto');
            storage.showToast('Automatic model selection enabled.', 'info');
          } else {
            router.setMode('manual');
            router.setManualModel(val);
            storage.showToast(`Manual model selected: ${val.replace('@cf/meta/', '')}`, 'info');
          }
          this.syncStatusAndModelUI();
          closeAllPopovers();
        });
      });

      document.getElementById('assistant-gate-setup-btn')?.addEventListener('click', () => {
        window.Omnia.assistantAuth?.openModal();
      });
    },

    syncModelMenuSelection() {
      const router = window.Omnia.assistantRouter;
      if (!router) return;
      const mode = router.getMode();
      const manual = router.getManualModel();
      document.querySelectorAll('[data-omnia-model-choice]').forEach(btn => {
        const val = btn.getAttribute('data-omnia-model-choice');
        const active = (mode === 'auto' && val === 'auto') || (mode === 'manual' && val === manual);
        btn.classList.toggle('bg-indigo-600/25', active);
        btn.classList.toggle('text-white', active);
      });
    },

    bindComposer() {
      const input = document.getElementById('assistant-command-input');
      const sendBtn = document.getElementById('assistant-send-btn');
      const stopBtn = document.getElementById('assistant-stop-btn');
      const clearChatBtn = document.getElementById('assistant-clear-chat-btn');

      const autoResize = () => {
        if (!input) return;
        input.style.height = 'auto';
        input.style.height = `${Math.min(input.scrollHeight, 160)}px`;
      };

      input?.addEventListener('input', autoResize);

      const handleSend = () => {
        const q = (input?.value || '').trim();
        const atts = window.Omnia.assistantFiles?.getAttachments() || [];
        if (!q && atts.length === 0) return;
        const prompt = q || (atts.some(a => a.kind === 'image') ? 'Analyze this image.' : 'Summarize and analyze the attached document.');
        this.processQuery(prompt);
        if (input) {
          input.value = '';
          autoResize();
        }
      };

      sendBtn?.addEventListener('click', handleSend);
      input?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          handleSend();
        }
      });

      stopBtn?.addEventListener('click', () => {
        if (this.activeAbortController) {
          this.activeAbortController.abort();
          this.activeAbortController = null;
          storage.showToast('Stopped generating.', 'info');
        }
      });

      clearChatBtn?.addEventListener('click', () => {
        window.Omnia.assistantSpeech?.stop();
        window.Omnia.assistantFiles?.clearAll();
        window.Omnia.assistantConversations?.createNew(true);
        storage.showToast('Started a new conversation.', 'info');
      });

      document.querySelectorAll('.assistant-suggestion-pill').forEach(pill => {
        pill.addEventListener('click', () => {
          const prompt = pill.getAttribute('data-prompt');
          if (prompt) this.processQuery(prompt);
        });
      });
    },

    setLoadingUI(isLoading) {
      const sendBtn = document.getElementById('assistant-send-btn');
      const stopBtn = document.getElementById('assistant-stop-btn');
      if (sendBtn) sendBtn.classList.toggle('hidden', isLoading);
      if (stopBtn) stopBtn.classList.toggle('hidden', !isLoading);
    },

    renderConversation(conv) {
      const container = document.getElementById('assistant-messages-container');
      const emptyHero = document.getElementById('assistant-empty-hero');
      if (!container) return;

      container.innerHTML = '';
      const msgs = conv?.messages || [];

      if (emptyHero) {
        emptyHero.classList.toggle('hidden', msgs.length > 0);
      }

      msgs.forEach((m, idx) => {
        const isLastAi = m.role === 'assistant' && idx === msgs.length - 1;
        this.appendMessageElement(m.role, m.text, {
          badge: m.badge || '',
          attachmentLabels: m.attachments || [],
          isLastAi
        });
      });

      const scrollEl = document.getElementById('assistant-scroll-area');
      if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight;
    },

    appendMessageElement(role, text, opts = {}) {
      const container = document.getElementById('assistant-messages-container');
      const emptyHero = document.getElementById('assistant-empty-hero');
      if (!container) return null;
      if (emptyHero) emptyHero.classList.add('hidden');

      const msgDiv = document.createElement('div');

      if (role === 'user') {
        msgDiv.className = 'flex justify-end';
        const bubble = document.createElement('div');
        bubble.className = 'omnia-user-bubble max-w-[85%] sm:max-w-[76%] px-4 py-2.5 rounded-3xl rounded-br-lg text-sm leading-relaxed break-words space-y-2';

        if (opts.attachedThumb) {
          const img = document.createElement('img');
          img.src = opts.attachedThumb;
          img.alt = 'Attached image';
          img.className = 'max-h-44 rounded-xl border border-white/20';
          bubble.appendChild(img);
        }
        if (Array.isArray(opts.attachmentLabels) && opts.attachmentLabels.length > 0) {
          const attRow = document.createElement('div');
          attRow.className = 'flex flex-wrap gap-1.5';
          opts.attachmentLabels.forEach(lbl => {
            const chip = document.createElement('span');
            chip.className = 'px-2 py-0.5 rounded-md bg-white/15 text-[11px] font-mono';
            chip.textContent = `📎 ${lbl}`;
            attRow.appendChild(chip);
          });
          bubble.appendChild(attRow);
        }

        const p = document.createElement('div');
        p.className = 'whitespace-pre-wrap';
        p.textContent = text;
        bubble.appendChild(p);
        msgDiv.appendChild(bubble);
      } else {
        msgDiv.className = 'flex items-start gap-3';

        // OMNIA Yellow Sparkle Avatar
        const avatar = document.createElement('div');
        avatar.className = 'w-7 h-7 rounded-full bg-amber-400/15 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0 text-xs mt-0.5';
        avatar.setAttribute('aria-hidden', 'true');
        avatar.textContent = '✦';

        const bodyWrap = document.createElement('div');
        bodyWrap.className = 'flex-1 min-w-0 space-y-1.5';

        if (opts.badge) {
          const badgeEl = document.createElement('div');
          badgeEl.className = 'text-[10.5px] font-medium text-slate-400 flex items-center gap-1.5';
          badgeEl.textContent = opts.badge;
          bodyWrap.appendChild(badgeEl);
        }

        const contentBox = document.createElement('div');
        contentBox.className = 'ai-content-box omnia-prose break-words';

        if (opts.isThinking) {
          const thinkWrap = document.createElement('div');
          thinkWrap.className = 'flex items-center gap-2.5 text-xs text-slate-400 py-1.5';
          const dots = document.createElement('span');
          dots.className = 'inline-flex items-center gap-1';
          dots.innerHTML = '<span class="omnia-dot"></span><span class="omnia-dot"></span><span class="omnia-dot"></span>';
          const lbl = document.createElement('span');
          lbl.textContent = opts.thinkingLabel || 'Thinking...';
          thinkWrap.appendChild(dots);
          thinkWrap.appendChild(lbl);
          contentBox.appendChild(thinkWrap);
        } else {
          this.renderRichMarkdown(contentBox, text);
          this.appendActionBar(bodyWrap, text, msgDiv, opts.isLastAi);
        }

        bodyWrap.insertBefore(contentBox, bodyWrap.querySelector('.omnia-msg-actions') || null);
        msgDiv.appendChild(avatar);
        msgDiv.appendChild(bodyWrap);
      }

      container.appendChild(msgDiv);
      const scrollEl = document.getElementById('assistant-scroll-area');
      if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight;
      return msgDiv;
    },

    appendActionBar(parentEl, rawText, msgEl, showRegenContinue = false) {
      if (!rawText) return;
      const bar = document.createElement('div');
      bar.className = 'omnia-msg-actions flex flex-wrap items-center gap-1 pt-1 text-[11px] text-slate-400';

      const makeBtn = (label, title, onClick) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'px-2 py-1 rounded-lg hover:bg-slate-800/80 hover:text-slate-100 transition';
        b.textContent = label;
        b.title = title;
        b.addEventListener('click', onClick);
        return b;
      };

      bar.appendChild(makeBtn('📋 Copy', 'Copy formatted response', async () => {
        try {
          await navigator.clipboard.writeText(rawText);
          storage.showToast('Response copied.', 'success');
        } catch {
          storage.showToast('Clipboard blocked by browser.', 'warning');
        }
      }));

      bar.appendChild(makeBtn('🔊 Listen', 'Read this response aloud naturally', () => {
        window.Omnia.assistantSpeech?.speak(rawText, msgEl, 0);
      }));

      if (showRegenContinue) {
        bar.appendChild(makeBtn('↻ Regenerate', 'Regenerate response', () => {
          const conv = window.Omnia.assistantConversations?.getActive();
          const lastUser = [...(conv?.messages || [])].reverse().find(m => m.role === 'user');
          if (lastUser) this.processQuery(lastUser.text, { isRegenerate: true });
        }));

        bar.appendChild(makeBtn('→ Continue', 'Continue generating', () => {
          this.processQuery('Please continue from where you stopped without repeating previous text.');
        }));
      }

      parentEl.appendChild(bar);
    },

    /**
     * Safe Rich Markdown Renderer:
     * Headings, paragraphs, bold, italic, inline code, fenced code blocks (with Copy),
     * ordered/unordered lists, scrollable tables, blockquotes, math blocks, and safe links.
     */
    renderRichMarkdown(container, rawText) {
      container.innerHTML = '';
      if (!rawText) return;

      const text = String(rawText).replace(/\r\n/g, '\n');
      const codeBlocks = [];
      const tokened = text.replace(/```([a-zA-Z0-9_+-]*)\n?([\s\S]*?)```/g, (_, lang, code) => {
        const idx = codeBlocks.length;
        codeBlocks.push({ lang: lang || 'code', code: code.replace(/\n$/, '') });
        return `\n\n@@CODEBLOCK_${idx}@@\n\n`;
      });

      const lines = tokened.split('\n');
      let i = 0;

      while (i < lines.length) {
        const line = lines[i];
        const trimmed = line.trim();
        if (!trimmed) { i++; continue; }

        // Skip raw decorative ASCII separators (===, ---, ***)
        if (/^[=\-*_]{3,}$/.test(trimmed)) {
          i++;
          continue;
        }

        // Code block token
        const cbMatch = trimmed.match(/^@@CODEBLOCK_(\d+)@@$/);
        if (cbMatch) {
          const cb = codeBlocks[Number(cbMatch[1])];
          const card = document.createElement('div');
          card.className = 'omnia-code-card omnia-md-block';

          const header = document.createElement('div');
          header.className = 'flex items-center justify-between px-3 py-1.5 bg-slate-900 border-b border-white/10 text-[11px] text-slate-400';
          const langSpan = document.createElement('span');
          langSpan.className = 'font-mono uppercase';
          langSpan.textContent = cb.lang;
          const copyBtn = document.createElement('button');
          copyBtn.type = 'button';
          copyBtn.className = 'text-slate-300 hover:text-amber-300 transition';
          copyBtn.textContent = 'Copy code';
          copyBtn.addEventListener('click', async () => {
            try {
              await navigator.clipboard.writeText(cb.code);
              copyBtn.textContent = 'Copied!';
              setTimeout(() => { copyBtn.textContent = 'Copy code'; }, 1500);
            } catch {}
          });
          header.appendChild(langSpan);
          header.appendChild(copyBtn);

          const pre = document.createElement('pre');
          const codeEl = document.createElement('code');
          codeEl.textContent = cb.code;
          pre.appendChild(codeEl);

          card.appendChild(header);
          card.appendChild(pre);
          container.appendChild(card);
          i++;
          continue;
        }

        // Display math block $$...$$
        if (trimmed.startsWith('$$')) {
          const mathLines = [trimmed.replace(/^\$\$/, '')];
          if (!trimmed.endsWith('$$') || trimmed === '$$') {
            i++;
            while (i < lines.length && !lines[i].trim().endsWith('$$')) {
              mathLines.push(lines[i]);
              i++;
            }
            if (i < lines.length) mathLines.push(lines[i].trim().replace(/\$\$$/, ''));
          } else {
            mathLines[0] = mathLines[0].replace(/\$\$$/, '');
          }
          const div = document.createElement('div');
          div.className = 'omnia-math-block omnia-md-block';
          div.textContent = mathLines.join('\n').trim();
          container.appendChild(div);
          i++;
          continue;
        }

        // Markdown Table
        if (trimmed.includes('|') && i + 1 < lines.length && /^\|?[\s:|-]+\|?$/.test(lines[i + 1].trim()) && lines[i + 1].includes('-')) {
          const tableLines = [];
          while (i < lines.length && lines[i].trim().includes('|')) {
            tableLines.push(lines[i]);
            i++;
          }
          const parseCells = (row) => row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
          const headers = parseCells(tableLines[0]);
          const bodyRows = tableLines.slice(2).map(parseCells);

          const wrap = document.createElement('div');
          wrap.className = 'omnia-table-wrap omnia-md-block';
          const table = document.createElement('table');
          const thead = document.createElement('thead');
          const trh = document.createElement('tr');
          headers.forEach(h => {
            const th = document.createElement('th');
            th.innerHTML = this.parseInline(h);
            trh.appendChild(th);
          });
          thead.appendChild(trh);
          table.appendChild(thead);

          const tbody = document.createElement('tbody');
          bodyRows.forEach(r => {
            const tr = document.createElement('tr');
            r.forEach(c => {
              const td = document.createElement('td');
              td.innerHTML = this.parseInline(c);
              tr.appendChild(td);
            });
            tbody.appendChild(tr);
          });
          table.appendChild(tbody);
          wrap.appendChild(table);
          container.appendChild(wrap);
          continue;
        }

        // Heading (# to ####)
        const hMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
        if (hMatch) {
          const level = hMatch[1].length;
          const el = document.createElement(`h${level}`);
          el.className = 'omnia-md-block';
          el.innerHTML = this.parseInline(hMatch[2]);
          container.appendChild(el);
          i++;
          continue;
        }

        // Blockquote
        if (trimmed.startsWith('>')) {
          const qLines = [];
          while (i < lines.length && lines[i].trim().startsWith('>')) {
            qLines.push(lines[i].trim().replace(/^>\s?/, ''));
            i++;
          }
          const bq = document.createElement('blockquote');
          bq.className = 'omnia-md-block';
          bq.innerHTML = qLines.map(l => this.parseInline(l)).join('<br>');
          container.appendChild(bq);
          continue;
        }

        // Ordered list
        if (/^\d+[.)]\s+/.test(trimmed)) {
          const ol = document.createElement('ol');
          while (i < lines.length && /^\d+[.)]\s+/.test(lines[i].trim())) {
            const li = document.createElement('li');
            li.className = 'omnia-md-block';
            li.innerHTML = this.parseInline(lines[i].trim().replace(/^\d+[.)]\s+/, ''));
            ol.appendChild(li);
            i++;
          }
          container.appendChild(ol);
          continue;
        }

        // Unordered list
        if (/^[-*•]\s+/.test(trimmed)) {
          const ul = document.createElement('ul');
          while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
            const li = document.createElement('li');
            li.className = 'omnia-md-block';
            li.innerHTML = this.parseInline(lines[i].trim().replace(/^[-*•]\s+/, ''));
            ul.appendChild(li);
            i++;
          }
          container.appendChild(ul);
          continue;
        }

        // Normal paragraph
        const pLines = [];
        while (i < lines.length) {
          const cur = lines[i].trim();
          if (!cur || /^[#>*•-]/.test(cur) || /^\d+[.)]\s+/.test(cur) || /^@@CODEBLOCK_\d+@@$/.test(cur) || cur.startsWith('$$') || /^[=\-*_]{3,}$/.test(cur)) break;
          if (cur.includes('|') && i + 1 < lines.length && lines[i + 1].includes('-')) break;
          pLines.push(cur);
          i++;
        }
        const p = document.createElement('p');
        p.className = 'omnia-md-block';
        p.innerHTML = pLines.map(l => this.parseInline(l)).join('<br>');
        container.appendChild(p);
      }
    },

    parseInline(str) {
      let safe = escapeHtml(str);
      // Markdown links [label](https://...)
      safe = safe.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-indigo-400 hover:underline">$1</a>');
      // Inline code
      safe = safe.replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-slate-800/90 text-amber-300 font-mono text-[0.82em]">$1</code>');
      // Inline math $...$
      safe = safe.replace(/\$([^$\n]+)\$/g, '<span class="px-1 py-0.5 rounded bg-indigo-500/10 text-indigo-300 font-mono text-[0.85em]">$1</span>');
      // Bold & Italic
      safe = safe.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
      safe = safe.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-semibold text-white dark:text-white">$1</strong>');
      safe = safe.replace(/\*([^*]+)\*/g, '<em>$1</em>');
      return safe;
    },

    async queryPersonalWorker(prompt, docsContext, model, imageBase64, signal) {
      const auth = window.Omnia.assistantAuth;
      if (!auth || !auth.isAuthenticated()) {
        throw new Error('Sign-in required. Tap "⚡ Connect" above to connect your own Cloudflare Worker.');
      }

      if (auth.isQuotaExhaustedLocally()) {
        const q = auth.getState().quota;
        throw new Error(`Daily quota finished (${q.used}/${q.limit} messages used for ${q.date} UTC). It resets at 00:00 UTC.`);
      }

      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        throw new Error('You are offline. Local slash commands (like /tools) still work, while cloud AI requires internet.');
      }

      const workerUrl = auth.getWorkerUrl();
      const token = auth.getSessionToken();

      const conv = window.Omnia.assistantConversations?.getActive();
      const recent = (conv?.messages || []).slice(-6).map(m => ({
        role: m.role === 'user' ? 'user' : 'assistant',
        content: m.text.slice(0, 1200)
      }));

      const fullUserContent = docsContext
        ? `${prompt}\n\n--- Attached Document Content ---\n${docsContext}`
        : prompt;

      const messages = [
        { role: 'system', content: this.systemInstruction },
        ...recent,
        { role: 'user', content: fullUserContent }
      ];

      const body = { model, messages };
      if (imageBase64) body.imageBase64 = imageBase64;

      const res = await fetch(`${workerUrl}/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        signal,
        body: JSON.stringify(body)
      });

      let data = {};
      try { data = await res.json(); } catch {}

      if (data.quota) auth.saveQuotaMirror(data.quota);

      if (res.status === 401) {
        auth.authenticated = false;
        auth.setSessionToken('');
        auth.notifyAuthChange();
        throw new Error(data.error || 'Your session expired. Please sign in to your Worker again.');
      }

      if (!res.ok) {
        throw new Error(data.error || `Your Cloudflare Worker returned HTTP ${res.status}.`);
      }

      const reply = (data.response || '').trim();
      if (!reply) throw new Error('Your Cloudflare Worker returned an empty response.');
      return reply;
    },

    async processQuery(prompt, opts = {}) {
      const filesMod = window.Omnia.assistantFiles;
      const router = window.Omnia.assistantRouter;
      const auth = window.Omnia.assistantAuth;
      const convMod = window.Omnia.assistantConversations;

      const attachments = opts.isRegenerate ? [] : (filesMod?.getAttachments() || []);
      const primaryImg = attachments.find(a => a.kind === 'image') || null;
      const docs = attachments.filter(a => a.kind === 'document');
      const docsContext = docs.map(d => `[File: ${d.name}]\n${d.extractedText}`).join('\n\n').slice(0, 12000);
      const attachmentLabels = attachments.map(a => a.name);

      if (!opts.isRegenerate) {
        this.appendMessageElement('user', prompt, {
          attachedThumb: primaryImg?.dataUrl || '',
          attachmentLabels
        });
        convMod?.appendMessage('user', prompt, { attachments: attachmentLabels });
      }

      // 1. Offline local slash-command router across all 24 OMNIA divisions
      const trimmed = prompt.trim();
      if (trimmed.startsWith('/') && attachments.length === 0) {
        const cmd = trimmed.slice(1).toLowerCase();
        const validSections = [
          'home', 'tools', 'earth', 'network', 'learn', 'device', 'studio', 'focus',
          'file-lab', 'code-playground', 'universe', 'simulation-lab', 'world',
          'workspace', 'privacy', 'assistant', 'news', 'document-intelligence',
          'api-explorer', 'knowledge-studio', 'audio-studio', 'mathematics-lab',
          'automation-studio', 'web-inspector'
        ];
        if (validSections.includes(cmd)) {
          window.Omnia.navigation?.navigateTo(cmd);
          const reply = `Navigated locally to **${cmd}**.`;
          this.appendMessageElement('assistant', reply, { badge: 'Local command (offline)' });
          convMod?.appendMessage('assistant', reply, { badge: 'Local command (offline)' });
          return;
        }
        if (cmd === 'help') {
          const reply = 'Local offline commands work without sign-in: `/tools`, `/earth`, `/universe`, `/learn`, `/mathematics-lab`, `/api-explorer`, `/news`, `/workspace`, and more.';
          this.appendMessageElement('assistant', reply, { badge: 'Local command (offline)' });
          convMod?.appendMessage('assistant', reply, { badge: 'Local command (offline)' });
          return;
        }
      }

      // 2. Intelligent Automatic Model Selection (or manual override)
      const route = router
        ? router.selectModel({
            prompt,
            hasImage: !!primaryImg,
            documentChars: docsContext.length,
            workerHealth: auth?.workerHealth
          })
        : { model: '@cf/meta/llama-3.1-8b-instruct-fast', badge: 'Auto • Fast model', isAuto: true };

      if (route.unsupportedError) {
        this.appendMessageElement('assistant', `⚠️ ${route.unsupportedError}`, { badge: route.badge });
        return;
      }

      if (this.activeAbortController) this.activeAbortController.abort();
      const controller = new AbortController();
      this.activeAbortController = controller;

      const thinkingEl = this.appendMessageElement('assistant', '', {
        isThinking: true,
        badge: route.badge,
        thinkingLabel: `Thinking (${route.badge})...`
      });
      this.setLoadingUI(true);
      window.Omnia.status?.report('OMNIA Intelligence', 'loading', route.badge);

      try {
        const aiText = await this.queryPersonalWorker(prompt, docsContext, route.model, primaryImg?.dataUrl || '', controller.signal);
        if (attachments.length > 0) filesMod?.clearAll();

        if (thinkingEl) {
          const box = thinkingEl.querySelector('.ai-content-box');
          const bodyWrap = box?.parentElement;
          if (box) this.renderRichMarkdown(box, aiText);
          if (bodyWrap) this.appendActionBar(bodyWrap, aiText, thinkingEl, true);
        }

        convMod?.appendMessage('assistant', aiText, { badge: route.badge });
        window.Omnia.assistantSpeech?.speakIfAuto(aiText, thinkingEl);
        window.Omnia.status?.report('OMNIA Intelligence', 'live', route.badge);
      } catch (err) {
        const isAbort = err && err.name === 'AbortError';
        const safeErr = isAbort
          ? 'Stopped generating.'
          : sanitizeError(err.message || 'Unable to reach your Cloudflare Worker.');

        window.Omnia.status?.report('OMNIA Intelligence', isAbort ? 'unavailable' : 'error', safeErr);

        if (thinkingEl) {
          const box = thinkingEl.querySelector('.ai-content-box');
          if (box) {
            box.innerHTML = '';
            const wrap = document.createElement('div');
            wrap.className = 'p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-200 space-y-1.5';
            wrap.setAttribute('role', 'alert');

            const title = document.createElement('div');
            title.className = 'font-semibold text-rose-300';
            title.textContent = isAbort ? '⏹ Generation Stopped' : '⚠️ OMNIA Intelligence Notice';

            const desc = document.createElement('p');
            desc.textContent = safeErr;

            const help = document.createElement('div');
            help.className = 'text-[11px] text-slate-400 pt-1 border-t border-rose-500/20';
            help.innerHTML = 'Open <strong>"⚡ Connect"</strong> to check your setup, or <button type="button" data-omnia-support="OMNIA Intelligence" class="text-indigo-300 hover:underline font-medium">Contact Support</button>.';

            wrap.appendChild(title);
            wrap.appendChild(desc);
            wrap.appendChild(help);
            box.appendChild(wrap);
          }
        }
      } finally {
        if (this.activeAbortController === controller) this.activeAbortController = null;
        this.setLoadingUI(false);
      }
    }
  };

  window.Omnia.assistant = AssistantModule;
  window.AssistantModule = AssistantModule;
})();
