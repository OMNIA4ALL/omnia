/**
 * OMNIA 2.0 — OMNIA Intelligence Conversation History Manager
 * Namespace: omnia_ai_conversations_v1
 * Supports: New chat, conversation history drawer, search, rename, delete with confirmation,
 *           and full per-conversation message context persistence.
 */
(function() {
  window.Omnia = window.Omnia || {};
  const storage = window.Omnia.storage || {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
    showToast(m) { console.log(m); }
  };

  const STORE_KEY = 'omnia_ai_conversations_v1';
  const MAX_CONVERSATIONS = 40;

  const ConversationsModule = {
    conversations: [],
    activeId: null,
    searchQuery: '',
    pendingDeleteId: null,
    onSelectCb: null,

    init(onSelect) {
      this.onSelectCb = typeof onSelect === 'function' ? onSelect : null;
      this.load();
      if (this.conversations.length === 0) {
        this.createNew(false);
      } else if (!this.activeId || !this.getById(this.activeId)) {
        this.activeId = this.conversations[0].id;
      }
      this.bindDrawerEvents();
      this.renderList();
    },

    load() {
      const data = storage.get(STORE_KEY, null);
      if (data && Array.isArray(data.conversations)) {
        this.conversations = data.conversations;
        this.activeId = data.activeId || (data.conversations[0]?.id || null);
      } else {
        this.conversations = [];
        this.activeId = null;
      }
    },

    save() {
      storage.set(STORE_KEY, {
        activeId: this.activeId,
        conversations: this.conversations.slice(0, MAX_CONVERSATIONS)
      });
    },

    getById(id) {
      return this.conversations.find(c => c.id === id) || null;
    },

    getActive() {
      let c = this.getById(this.activeId);
      if (!c) {
        c = this.createNew(false);
      }
      return c;
    },

    createNew(triggerRender = true) {
      const conv = {
        id: `conv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: 'New conversation',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        messages: [] // { role: 'user'|'assistant', text: string, badge?: string, attachments?: string[], ts: number }
      };
      this.conversations.unshift(conv);
      if (this.conversations.length > MAX_CONVERSATIONS) {
        this.conversations = this.conversations.slice(0, MAX_CONVERSATIONS);
      }
      this.activeId = conv.id;
      this.save();
      if (triggerRender) {
        this.renderList();
        if (this.onSelectCb) this.onSelectCb(conv);
      }
      return conv;
    },

    select(id) {
      const conv = this.getById(id);
      if (!conv) return;
      this.activeId = conv.id;
      this.pendingDeleteId = null;
      this.save();
      this.renderList();
      if (this.onSelectCb) this.onSelectCb(conv);
      this.closeDrawer();
    },

    appendMessage(role, text, meta = {}) {
      const conv = this.getActive();
      conv.messages.push({
        role,
        text: String(text || ''),
        badge: meta.badge || '',
        attachments: Array.isArray(meta.attachments) ? meta.attachments : [],
        ts: Date.now()
      });
      if (role === 'user' && conv.title === 'New conversation' && text) {
        conv.title = text.replace(/\s+/g, ' ').trim().slice(0, 46);
      }
      conv.updatedAt = Date.now();
      // Move active conversation to top
      this.conversations = [conv, ...this.conversations.filter(c => c.id !== conv.id)];
      this.save();
      this.renderList();
      return conv;
    },

    rename(id, newTitle) {
      const conv = this.getById(id);
      const clean = String(newTitle || '').trim().slice(0, 60);
      if (!conv || !clean) return;
      conv.title = clean;
      conv.updatedAt = Date.now();
      this.save();
      this.renderList();
    },

    delete(id) {
      this.conversations = this.conversations.filter(c => c.id !== id);
      this.pendingDeleteId = null;
      if (this.activeId === id) {
        if (this.conversations.length === 0) {
          this.createNew(false);
        } else {
          this.activeId = this.conversations[0].id;
        }
        if (this.onSelectCb) this.onSelectCb(this.getActive());
      }
      this.save();
      this.renderList();
    },

    isDesktop() {
      return typeof window !== 'undefined' && window.innerWidth >= 1024;
    },

    toggleDrawer() {
      const sidebar = document.getElementById('assistant-history-drawer');
      const backdrop = document.getElementById('assistant-history-backdrop');
      if (!sidebar) return;
      const isClosed = sidebar.classList.contains('omnia-sidebar-collapsed');
      sidebar.classList.toggle('omnia-sidebar-collapsed', !isClosed);
      if (backdrop) backdrop.classList.toggle('hidden', !isClosed || this.isDesktop());
      if (isClosed) {
        this.renderList();
        if (!this.isDesktop()) document.getElementById('assistant-history-search')?.focus();
      }
    },

    openDrawer() {
      const sidebar = document.getElementById('assistant-history-drawer');
      const backdrop = document.getElementById('assistant-history-backdrop');
      if (sidebar) {
        sidebar.classList.remove('omnia-sidebar-collapsed');
        if (backdrop) backdrop.classList.toggle('hidden', this.isDesktop());
        this.renderList();
      }
    },

    closeDrawer() {
      if (this.isDesktop()) return; // Keep desktop sidebar open unless user toggles it
      const sidebar = document.getElementById('assistant-history-drawer');
      const backdrop = document.getElementById('assistant-history-backdrop');
      if (sidebar) sidebar.classList.add('omnia-sidebar-collapsed');
      if (backdrop) backdrop.classList.add('hidden');
      this.pendingDeleteId = null;
    },

    bindDrawerEvents() {
      // Collapse sidebar by default on mobile/tablet; open by default on desktop
      const sidebar = document.getElementById('assistant-history-drawer');
      const backdrop = document.getElementById('assistant-history-backdrop');
      if (sidebar && !this.isDesktop()) {
        sidebar.classList.add('omnia-sidebar-collapsed');
      }

      document.getElementById('assistant-history-btn')?.addEventListener('click', () => this.toggleDrawer());
      document.getElementById('assistant-history-close')?.addEventListener('click', () => {
        if (sidebar) sidebar.classList.add('omnia-sidebar-collapsed');
        if (backdrop) backdrop.classList.add('hidden');
      });
      backdrop?.addEventListener('click', () => this.closeDrawer());

      document.getElementById('assistant-new-chat-btn')?.addEventListener('click', () => {
        this.createNew(true);
        this.closeDrawer();
      });
      document.getElementById('assistant-drawer-new-btn')?.addEventListener('click', () => {
        this.createNew(true);
        this.closeDrawer();
      });

      const searchInput = document.getElementById('assistant-history-search');
      searchInput?.addEventListener('input', () => {
        this.searchQuery = (searchInput.value || '').trim().toLowerCase();
        this.renderList();
      });
    },

    renderList() {
      const list = document.getElementById('assistant-history-list');
      if (!list) return;
      list.innerHTML = '';

      const filtered = this.conversations.filter(c => {
        if (!this.searchQuery) return true;
        if (c.title.toLowerCase().includes(this.searchQuery)) return true;
        return c.messages.some(m => m.text.toLowerCase().includes(this.searchQuery));
      });

      if (filtered.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'text-xs text-slate-400 text-center py-6';
        empty.textContent = 'No matching conversations.';
        list.appendChild(empty);
        return;
      }

      filtered.forEach(conv => {
        const isActive = conv.id === this.activeId;
        const row = document.createElement('div');
        row.className = `p-2.5 rounded-xl border transition space-y-2 ${isActive ? 'bg-indigo-500/15 border-indigo-500/40' : 'bg-slate-900/50 border-white/5 hover:border-white/15'}`;

        const top = document.createElement('div');
        top.className = 'flex items-center justify-between gap-2';

        const titleBtn = document.createElement('button');
        titleBtn.type = 'button';
        titleBtn.className = 'text-left flex-1 min-w-0';
        const t = document.createElement('div');
        t.className = 'text-xs font-medium text-slate-100 truncate';
        t.textContent = conv.title;
        const sub = document.createElement('div');
        sub.className = 'text-[10px] text-slate-400';
        sub.textContent = `${conv.messages.length} message${conv.messages.length === 1 ? '' : 's'}`;
        titleBtn.appendChild(t);
        titleBtn.appendChild(sub);
        titleBtn.addEventListener('click', () => this.select(conv.id));

        const actions = document.createElement('div');
        actions.className = 'flex items-center gap-1 shrink-0';

        const renBtn = document.createElement('button');
        renBtn.type = 'button';
        renBtn.className = 'p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200 text-xs';
        renBtn.textContent = '✎';
        renBtn.title = 'Rename conversation';
        renBtn.setAttribute('aria-label', `Rename ${conv.title}`);
        renBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const inputWrap = row.querySelector('.omnia-rename-wrap');
          if (inputWrap) inputWrap.classList.toggle('hidden');
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'p-1 rounded hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 text-xs';
        delBtn.textContent = '🗑';
        delBtn.title = 'Delete conversation';
        delBtn.setAttribute('aria-label', `Delete ${conv.title}`);
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.pendingDeleteId = (this.pendingDeleteId === conv.id) ? null : conv.id;
          this.renderList();
        });

        actions.appendChild(renBtn);
        actions.appendChild(delBtn);
        top.appendChild(titleBtn);
        top.appendChild(actions);
        row.appendChild(top);

        // Inline rename input (no browser prompt())
        const renWrap = document.createElement('div');
        renWrap.className = 'omnia-rename-wrap hidden flex items-center gap-1.5';
        const renInput = document.createElement('input');
        renInput.type = 'text';
        renInput.value = conv.title;
        renInput.className = 'flex-1 px-2 py-1 rounded-lg bg-slate-950 border border-white/15 text-xs text-white';
        const renSave = document.createElement('button');
        renSave.type = 'button';
        renSave.className = 'px-2 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-medium';
        renSave.textContent = 'Save';
        renSave.addEventListener('click', () => this.rename(conv.id, renInput.value));
        renInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') this.rename(conv.id, renInput.value); });
        renWrap.appendChild(renInput);
        renWrap.appendChild(renSave);
        row.appendChild(renWrap);

        // Inline delete confirmation (no browser confirm())
        if (this.pendingDeleteId === conv.id) {
          const conf = document.createElement('div');
          conf.className = 'flex items-center justify-between gap-2 pt-1 border-t border-rose-500/20 text-[11px]';
          const lbl = document.createElement('span');
          lbl.className = 'text-rose-300';
          lbl.textContent = 'Delete this chat?';
          const btns = document.createElement('div');
          btns.className = 'flex items-center gap-1.5';
          const yes = document.createElement('button');
          yes.type = 'button';
          yes.className = 'px-2 py-0.5 rounded bg-rose-600 text-white font-semibold';
          yes.textContent = 'Delete';
          yes.addEventListener('click', () => this.delete(conv.id));
          const no = document.createElement('button');
          no.type = 'button';
          no.className = 'px-2 py-0.5 rounded bg-slate-800 text-slate-300';
          no.textContent = 'Cancel';
          no.addEventListener('click', () => { this.pendingDeleteId = null; this.renderList(); });
          btns.appendChild(yes);
          btns.appendChild(no);
          conf.appendChild(lbl);
          conf.appendChild(btns);
          row.appendChild(conf);
        }

        list.appendChild(row);
      });
    }
  };

  window.Omnia.assistantConversations = ConversationsModule;
})();
