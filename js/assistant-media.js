/**
 * OMNIA 2.0 — OMNIA Intelligence Voice, Camera & Screen Capture Controls
 * Works seamlessly with assistant-files.js (captured frames go into unified attachments)
 * and assistant-speech.js (natural Read Aloud).
 */
(function() {
  window.Omnia = window.Omnia || {};
  const storage = window.Omnia.storage || {
    showToast(m) { console.log(m); }
  };

  const AssistantMediaModule = {
    initialized: false,
    activeStream: null,
    activeMode: null, // 'camera-still' | 'camera-live' | 'screen-live' | null
    isPaused: false,
    recognition: null,
    isRecording: false,

    init() {
      if (this.initialized) return;
      this.initialized = true;
      this.bindControls();
      this.bindSafetyCleanup();
    },

    bindControls() {
      const micBtn = document.getElementById('assistant-mic-btn');
      const micCancelBtn = document.getElementById('assistant-mic-cancel-btn');
      micBtn?.addEventListener('click', () => {
        if (this.isRecording) this.stopVoiceInput(false);
        else this.startVoiceInput();
      });
      micCancelBtn?.addEventListener('click', () => this.stopVoiceInput(true));

      document.getElementById('assistant-camera-btn')?.addEventListener('click', () => {
        this.closeToolsMenu();
        this.startMediaSession('camera-still');
      });

      document.getElementById('assistant-live-cam-btn')?.addEventListener('click', () => {
        this.closeToolsMenu();
        this.startMediaSession('camera-live');
      });

      document.getElementById('assistant-screen-btn')?.addEventListener('click', () => {
        this.closeToolsMenu();
        this.startMediaSession('screen-live');
      });

      document.getElementById('assistant-media-pause-btn')?.addEventListener('click', () => this.togglePause());
      document.getElementById('assistant-media-capture-btn')?.addEventListener('click', () => this.captureFrameToAttachment());
      document.getElementById('assistant-media-stop-btn')?.addEventListener('click', () => this.stopMediaSession());
    },

    closeToolsMenu() {
      document.getElementById('assistant-tools-popover')?.classList.add('hidden');
      document.getElementById('assistant-tools-btn')?.setAttribute('aria-expanded', 'false');
    },

    startVoiceInput() {
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      const statusBar = document.getElementById('assistant-voice-status');
      if (!SpeechRec) {
        storage.showToast('Voice input is not supported in this browser. Please type your message instead.', 'warning');
        return;
      }

      try {
        const rec = new SpeechRec();
        rec.lang = navigator.language || 'en-US';
        rec.interimResults = true;
        rec.continuous = false;
        this.recognition = rec;
        this.isRecording = true;

        const inputEl = document.getElementById('assistant-command-input');
        const baseText = (inputEl?.value || '').trim();
        const micBtn = document.getElementById('assistant-mic-btn');
        if (micBtn) {
          micBtn.classList.add('bg-rose-600', 'text-white');
          micBtn.setAttribute('aria-pressed', 'true');
        }
        statusBar?.classList.remove('hidden');

        rec.onresult = (event) => {
          let transcript = '';
          for (let i = 0; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript;
          }
          if (inputEl) {
            inputEl.value = baseText ? `${baseText} ${transcript.trim()}` : transcript.trim();
            inputEl.dispatchEvent(new Event('input', { bubbles: true }));
          }
        };

        rec.onerror = (ev) => {
          const msg = ev.error === 'not-allowed'
            ? 'Microphone permission denied. Allow microphone access or type your message.'
            : `Voice input error (${ev.error}). You can type your message instead.`;
          storage.showToast(msg, 'warning');
          this.stopVoiceInput(false);
        };

        rec.onend = () => {
          this.isRecording = false;
          if (micBtn) {
            micBtn.classList.remove('bg-rose-600', 'text-white');
            micBtn.setAttribute('aria-pressed', 'false');
          }
          statusBar?.classList.add('hidden');
          inputEl?.focus();
        };

        rec.start();
      } catch {
        storage.showToast('Unable to start microphone input in this browser.', 'warning');
        this.stopVoiceInput(false);
      }
    },

    stopVoiceInput(clearInput = false) {
      if (this.recognition) {
        try { this.recognition.stop(); } catch {}
        this.recognition = null;
      }
      this.isRecording = false;
      const micBtn = document.getElementById('assistant-mic-btn');
      if (micBtn) {
        micBtn.classList.remove('bg-rose-600', 'text-white');
        micBtn.setAttribute('aria-pressed', 'false');
      }
      document.getElementById('assistant-voice-status')?.classList.add('hidden');
      if (clearInput) {
        const inputEl = document.getElementById('assistant-command-input');
        if (inputEl) {
          inputEl.value = '';
          inputEl.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }
    },

    async startMediaSession(mode) {
      this.stopMediaSession();

      if (mode === 'screen-live') {
        if (!navigator.mediaDevices || typeof navigator.mediaDevices.getDisplayMedia !== 'function') {
          storage.showToast('Live screen sharing is not supported on this browser/device.', 'warning');
          return;
        }
      } else {
        if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
          storage.showToast('Camera access is not supported in this browser.', 'warning');
          return;
        }
      }

      try {
        const stream = mode === 'screen-live'
          ? await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false })
          : await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });

        this.activeStream = stream;
        this.activeMode = mode;
        this.isPaused = false;

        const videoEl = document.getElementById('assistant-media-video');
        const panelEl = document.getElementById('assistant-media-panel');
        const badgeEl = document.getElementById('assistant-media-badge');
        const noteEl = document.getElementById('assistant-media-note');
        const captureBtn = document.getElementById('assistant-media-capture-btn');

        if (videoEl) {
          videoEl.srcObject = stream;
          videoEl.play().catch(() => {});
        }
        panelEl?.classList.remove('hidden');

        if (badgeEl) {
          badgeEl.textContent = mode === 'screen-live'
            ? '● SHARING SCREEN'
            : mode === 'camera-live'
            ? '● LIVE CAMERA (SNAPSHOT MODE)'
            : '● CAMERA PREVIEW';
        }
        if (noteEl) {
          noteEl.textContent = mode === 'camera-still'
            ? 'Capture a still photo to attach it before sending to your Cloudflare Worker.'
            : 'Frames are sampled only when you tap Capture Frame—never streamed continuously in the background.';
        }
        if (captureBtn) {
          captureBtn.textContent = mode === 'camera-still' ? '📸 Capture Photo' : '📸 Capture Frame';
        }

        stream.getVideoTracks().forEach(track => {
          track.addEventListener('ended', () => this.stopMediaSession());
        });
      } catch (err) {
        const msg = err?.name === 'NotAllowedError'
          ? 'Permission declined. Camera/screen access only starts when you allow it.'
          : 'Unable to start camera or screen capture.';
        storage.showToast(msg, 'warning');
        this.stopMediaSession();
      }
    },

    togglePause() {
      const videoEl = document.getElementById('assistant-media-video');
      const pauseBtn = document.getElementById('assistant-media-pause-btn');
      if (!videoEl || !this.activeStream) return;
      this.isPaused = !this.isPaused;
      if (this.isPaused) {
        videoEl.pause();
        if (pauseBtn) pauseBtn.textContent = '▶ Resume';
      } else {
        videoEl.play().catch(() => {});
        if (pauseBtn) pauseBtn.textContent = '⏸ Pause';
      }
    },

    captureFrameToAttachment() {
      const videoEl = document.getElementById('assistant-media-video');
      if (!videoEl || !this.activeStream || videoEl.videoWidth === 0) {
        storage.showToast('Video preview is not ready yet.', 'warning');
        return;
      }

      const maxDim = 1024;
      let w = videoEl.videoWidth;
      let h = videoEl.videoHeight;
      if (w > maxDim || h > maxDim) {
        const scale = Math.min(maxDim / w, maxDim / h);
        w = Math.round(w * scale);
        h = Math.round(h * scale);
      }

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      canvas.getContext('2d').drawImage(videoEl, 0, 0, w, h);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.82);

      const label = this.activeMode === 'screen-live'
        ? `screen-frame-${Date.now()}.jpg`
        : `camera-frame-${Date.now()}.jpg`;

      window.Omnia.assistantFiles?.addCapturedImage(dataUrl, label, Math.round(dataUrl.length * 0.75));
      storage.showToast('Snapshot attached! Add your question and press Send.', 'success');

      if (this.activeMode === 'camera-still') {
        this.stopMediaSession();
      }
    },

    stopMediaSession() {
      if (this.activeStream) {
        this.activeStream.getTracks().forEach(t => {
          try { t.stop(); } catch {}
        });
        this.activeStream = null;
      }
      this.activeMode = null;
      this.isPaused = false;
      const videoEl = document.getElementById('assistant-media-video');
      if (videoEl) videoEl.srcObject = null;
      document.getElementById('assistant-media-panel')?.classList.add('hidden');
      const pauseBtn = document.getElementById('assistant-media-pause-btn');
      if (pauseBtn) pauseBtn.textContent = '⏸ Pause';
    },

    bindSafetyCleanup() {
      window.addEventListener('hashchange', () => {
        const sec = (window.location.hash || '').replace(/^#/, '');
        if (sec !== 'assistant') {
          this.stopMediaSession();
          this.stopVoiceInput(false);
          window.Omnia.assistantSpeech?.stop();
        }
      });
      window.addEventListener('pagehide', () => {
        this.stopMediaSession();
        this.stopVoiceInput(false);
        window.Omnia.assistantSpeech?.stop();
      });
    }
  };

  window.Omnia.assistantMedia = AssistantMediaModule;
})();
