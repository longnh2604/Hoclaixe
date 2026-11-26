// ==========================================================================
// MODULE TRO LY GIONG NOI DA NGON NGU (VI / EN / JA) - VOICE.JS
// Uu tien su dung mo hinh Whisper Large-v3-Turbo cuc bo qua /api/stt,
// tu dong fallback sang Web Speech API da ngon ngu neu khong co server.
// ==========================================================================

const VoiceController = {
  // Engine state: 'whisper' (local /api/stt backend) | 'webspeech' | 'none'
  engineMode: 'none',
  serverEngine: '', // 'macos-speech' | 'whisper.cpp'
  whisperAvailable: false,
  whisperModelName: '',
  whisperModels: [],
  language: 'auto', // 'auto' | 'vi' | 'en' | 'ja'

  // Shared controller state
  isSupported: false,
  isEnabled: false,
  isListening: false,
  isProcessing: false,
  audioFeedback: true,
  lastCommandTime: 0,
  chimeGuardUntil: 0,
  restartTimer: null,
  audioCtx: null,

  // Web Speech fallback
  recognition: null,

  // Whisper Web Audio VAD capture
  micStream: null,
  captureCtx: null,
  sourceNode: null,
  processorNode: null,
  preRollBuffer: [],
  preRollMaxSamples: 6400, // 400ms @ 16kHz
  speechChunks: [],
  speechSamplesCount: 0,
  isSpeaking: false,
  silenceStartMs: 0,
  speechStartMs: 0,
  noiseFloor: 0.008,
  calibrationFrames: 0,

  // Guide modal active tab
  guideLangTab: 'vi',

  async init() {
    this.language = localStorage.getItem('gplx_voice_lang') || 'auto';
    if (!['auto', 'vi', 'en', 'ja'].includes(this.language)) {
      this.language = 'auto';
    }

    await this.detectEngines();
    this.createUI();
    this.bindEvents();
    this.updateEngineUI();

    if (this.engineMode === 'webspeech') {
      this.initWebSpeech();
    }

    const saved = localStorage.getItem('gplx_voice_enabled');
    if (saved === 'true' && this.isSupported) {
      this.enable();
    }
  },

  async detectEngines() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const hasWebSpeech = !!SpeechRecognition;
    const hasMicApi = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

    if (window.location.protocol !== 'file:' && hasMicApi) {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 1800);
        const res = await fetch('/api/stt/health', { signal: ctrl.signal, cache: 'no-store' });
        clearTimeout(timer);
        if (res.ok) {
          const data = await res.json();
          if (data.available) {
            this.whisperAvailable = true;
            this.serverEngine = data.engine || 'macos-speech';
            this.whisperModelName = data.model || 'apple-speech-sdk';
            this.whisperModels = Array.isArray(data.models) ? data.models : [];
            this.engineMode = 'whisper';
            this.isSupported = true;
            return;
          }
        }
      } catch (e) {
        // Fallback silently to Web Speech API
      }
    }

    if (hasWebSpeech) {
      this.engineMode = 'webspeech';
      this.isSupported = true;
    } else {
      this.engineMode = 'none';
      this.isSupported = false;
    }
  },

  // --------------------------------------------------------------------------
  // LANGUAGE MANAGEMENT
  // --------------------------------------------------------------------------
  setLanguage(lang) {
    if (!['auto', 'vi', 'en', 'ja'].includes(lang)) return;
    this.language = lang;
    localStorage.setItem('gplx_voice_lang', lang);

    const selectEl = document.getElementById('voice-lang-select');
    if (selectEl && selectEl.value !== lang) {
      selectEl.value = lang;
    }

    if (this.engineMode === 'webspeech' && this.recognition) {
      this.recognition.lang = this.getWebSpeechLang(lang);
      if (this.isEnabled) {
        try {
          this.recognition.stop();
        } catch (e) {}
      }
    }

    if (this.isEnabled) {
      this.updateStatus('listening', this.getListeningPrompt());
    }
  },

  getWebSpeechLang(lang) {
    if (lang === 'en') return 'en-US';
    if (lang === 'ja') return 'ja-JP';
    return 'vi-VN';
  },

  getListeningPrompt() {
    if (this.language === 'en') {
      return '🎙️ Listening (EN)... Say "One", "Next", "Back"';
    }
    if (this.language === 'ja') {
      return '🎙️ 聞き取り中 (JA)... 「一番」「次」「戻る」';
    }
    if (this.language === 'vi') {
      return '🎙️ Đang nghe (VI)... Nói "Đáp án 1", "Tiếp", "Lùi"';
    }
    return '🎙️ Đang nghe (Việt / Anh / Nhật)...';
  },

  // --------------------------------------------------------------------------
  // ENABLE / DISABLE / TOGGLE
  // --------------------------------------------------------------------------
  async enable() {
    if (!this.isSupported) {
      alert('Trình duyệt của bạn chưa hỗ trợ Micro hoặc Web Speech API. Vui lòng chạy qua server.py hoặc dùng Chrome/Edge!');
      return;
    }

    if (this.engineMode === 'whisper') {
      const ok = await this.startWhisperCapture();
      if (!ok) {
        // Fallback to Web Speech if mic capture fails and Web Speech exists
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
          this.engineMode = 'webspeech';
          this.updateEngineUI();
          this.initWebSpeech();
        } else {
          this.isEnabled = false;
          this.updateButtonState();
          return;
        }
      }
    }

    this.isEnabled = true;
    localStorage.setItem('gplx_voice_enabled', 'true');
    this.updateButtonState();

    if (this.engineMode === 'webspeech') {
      try {
        this.recognition.lang = this.getWebSpeechLang(this.language);
        this.recognition.start();
      } catch (e) {}
    } else {
      this.updateStatus('listening', this.getListeningPrompt());
    }
    this.playChime('on');
  },

  disable() {
    this.isEnabled = false;
    localStorage.setItem('gplx_voice_enabled', 'false');
    this.updateButtonState();

    if (this.engineMode === 'whisper') {
      this.stopWhisperCapture();
    }
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {}
    }
    this.setVuLevel(0, false);
    this.playChime('off');
    this.updateStatus('idle', '💤 Trợ lý giọng nói đã tắt');
  },

  toggle() {
    if (this.isEnabled) {
      this.disable();
    } else {
      this.enable();
    }
  },

  // --------------------------------------------------------------------------
  // WHISPER AI ENGINE (Web Audio API 16kHz PCM + Pre-Roll VAD)
  // --------------------------------------------------------------------------
  async startWhisperCapture() {
    if (this.micStream) return true;
    try {
      this.micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1
        }
      });

      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      this.captureCtx = new AudioContextClass();
      if (this.captureCtx.state === 'suspended') {
        await this.captureCtx.resume();
      }

      this.sourceNode = this.captureCtx.createMediaStreamSource(this.micStream);
      this.processorNode = this.captureCtx.createScriptProcessor(2048, 1, 1);

      // Keep graph alive without outputting mic audio to speakers
      const muteGain = this.captureCtx.createGain();
      muteGain.gain.value = 0;

      this.preRollBuffer = [];
      this.speechChunks = [];
      this.speechSamplesCount = 0;
      this.isSpeaking = false;
      this.noiseFloor = 0.008;
      this.calibrationFrames = 0;
      this.isListening = true;

      const inputSampleRate = this.captureCtx.sampleRate;

      this.processorNode.onaudioprocess = (event) => {
        if (!this.isEnabled || this.engineMode !== 'whisper') return;

        const inputData = event.inputBuffer.getChannelData(0);
        const samples16k = this.resampleTo16k(inputData, inputSampleRate);
        const rms = this.computeRms(samples16k);

        // Update live volume bar
        const visualLevel = Math.min(100, Math.round(rms * 550));
        this.setVuLevel(visualLevel, this.isSpeaking);

        if (this.isProcessing) {
          return;
        }

        const now = performance.now();
        if (now < this.chimeGuardUntil) {
          return;
        }

        // Initial ambient noise calibration (~400ms)
        if (this.calibrationFrames < 10) {
          this.noiseFloor = (this.noiseFloor * 0.7) + (rms * 0.3);
          this.calibrationFrames++;
        }

        const speechThreshold = Math.max(0.011, this.noiseFloor * 2.4);
        const silenceThreshold = Math.max(0.008, this.noiseFloor * 1.6);

        if (!this.isSpeaking) {
          // Maintain rolling pre-roll buffer (~400ms) so first syllable is never clipped
          this.preRollBuffer.push(samples16k);
          let totalPre = this.preRollBuffer.reduce((acc, arr) => acc + arr.length, 0);
          while (totalPre > this.preRollMaxSamples && this.preRollBuffer.length > 1) {
            const removed = this.preRollBuffer.shift();
            totalPre -= removed.length;
          }

          if (rms >= speechThreshold) {
            this.isSpeaking = true;
            this.speechStartMs = now;
            this.silenceStartMs = 0;
            this.speechChunks = [...this.preRollBuffer];
            this.speechSamplesCount = totalPre;
            this.updateStatus('hearing', '🗣️ Đang thu âm khẩu lệnh...');
          } else {
            // Gently track idle ambient noise floor
            this.noiseFloor = (this.noiseFloor * 0.96) + (rms * 0.04);
          }
        } else {
          this.speechChunks.push(samples16k);
          this.speechSamplesCount += samples16k.length;

          if (rms >= silenceThreshold) {
            this.silenceStartMs = 0;
          } else if (this.silenceStartMs === 0) {
            this.silenceStartMs = now;
          }

          const elapsedSpeech = now - this.speechStartMs;
          const elapsedSilence = this.silenceStartMs ? (now - this.silenceStartMs) : 0;

          // Finalize when silent for 450ms or utterance exceeds 5.5s
          if (elapsedSilence >= 450 || elapsedSpeech >= 5500) {
            this.isSpeaking = false;
            const chunks = this.speechChunks;
            const sampleCount = this.speechSamplesCount;
            this.speechChunks = [];
            this.speechSamplesCount = 0;
            this.preRollBuffer = [];

            // Allow short 1-word commands ("Một", "Hai", "Tiếp", "Next", "次")
            if (elapsedSpeech >= 90 && sampleCount > 2400) {
              this.transcribeWithWhisper(chunks, sampleCount);
            } else if (this.isEnabled) {
              this.updateStatus('listening', this.getListeningPrompt());
            }
          }
        }
      };

      this.sourceNode.connect(this.processorNode);
      this.processorNode.connect(muteGain);
      muteGain.connect(this.captureCtx.destination);
      return true;
    } catch (err) {
      console.warn('[VoiceController] Mic error:', err);
      this.updateStatus('error', '⚠️ Không thể truy cập Micro. Hãy cấp quyền Micro trên trình duyệt!');
      return false;
    }
  },

  stopWhisperCapture() {
    this.isListening = false;
    this.isSpeaking = false;
    this.speechChunks = [];
    this.preRollBuffer = [];

    if (this.processorNode) {
      try { this.processorNode.disconnect(); } catch (e) {}
      this.processorNode = null;
    }
    if (this.sourceNode) {
      try { this.sourceNode.disconnect(); } catch (e) {}
      this.sourceNode = null;
    }
    if (this.captureCtx) {
      try { this.captureCtx.close(); } catch (e) {}
      this.captureCtx = null;
    }
    if (this.micStream) {
      this.micStream.getTracks().forEach(track => track.stop());
      this.micStream = null;
    }
  },

  resampleTo16k(float32Audio, srcRate) {
    if (srcRate === 16000) return new Float32Array(float32Audio);
    const ratio = srcRate / 16000;
    const newLength = Math.round(float32Audio.length / ratio);
    const result = new Float32Array(newLength);
    for (let i = 0; i < newLength; i++) {
      const pos = i * ratio;
      const idx = Math.floor(pos);
      const frac = pos - idx;
      const s0 = float32Audio[idx] || 0;
      const s1 = float32Audio[idx + 1] !== undefined ? float32Audio[idx + 1] : s0;
      result[i] = s0 + (s1 - s0) * frac;
    }
    return result;
  },

  computeRms(samples) {
    let sum = 0;
    for (let i = 0; i < samples.length; i++) {
      sum += samples[i] * samples[i];
    }
    return Math.sqrt(sum / Math.max(1, samples.length));
  },

  encodeWav16k(chunks, totalSamples) {
    const buffer = new ArrayBuffer(44 + totalSamples * 2);
    const view = new DataView(buffer);

    const writeStr = (offset, str) => {
      for (let i = 0; i < str.length; i++) {
        view.setUint8(offset + i, str.charCodeAt(i));
      }
    };

    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + totalSamples * 2, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true); // PCM header size
    view.setUint16(20, 1, true);  // PCM format
    view.setUint16(22, 1, true);  // Mono
    view.setUint32(24, 16000, true); // 16kHz
    view.setUint32(28, 32000, true); // ByteRate = 16000 * 1 * 2
    view.setUint16(32, 2, true);  // BlockAlign
    view.setUint16(34, 16, true); // 16-bit
    writeStr(36, 'data');
    view.setUint32(40, totalSamples * 2, true);

    let offset = 44;
    for (let c = 0; c < chunks.length; c++) {
      const chunk = chunks[c];
      for (let i = 0; i < chunk.length; i++) {
        const s = Math.max(-1, Math.min(1, chunk[i]));
        view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
        offset += 2;
      }
    }
    return new Blob([buffer], { type: 'audio/wav' });
  },

  async transcribeWithWhisper(chunks, sampleCount) {
    this.isProcessing = true;
    const engineLabel = this.serverEngine === 'macos-speech' ? 'macOS Speech' : 'Whisper';
    this.updateStatus('hearing', `⏳ ${engineLabel} đang phân tích...`);

    try {
      const wavBlob = this.encodeWav16k(chunks, sampleCount);
      const res = await fetch(`/api/stt?lang=${encodeURIComponent(this.language)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'audio/wav' },
        body: wavBlob
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();
      const rawAlts = Array.isArray(data.alternatives) && data.alternatives.length > 0
        ? data.alternatives
        : (data.text ? [data.text] : []);
      const candidates = rawAlts
        .map(s => (s || '').trim())
        .filter(s => s && !this.isWhisperHallucination(s));
      const detectedLang = (data.language || '').toUpperCase();

      if (candidates.length === 0) {
        if (this.isEnabled) {
          this.updateStatus('listening', this.getListeningPrompt());
        }
        return;
      }

      this.processTranscript(candidates, detectedLang);
    } catch (err) {
      console.warn('[VoiceController] Local STT error:', err);
      if (this.isEnabled) {
        this.updateStatus('error', '⚠️ Lỗi kết nối máy chủ giọng nói');
      }
    } finally {
      this.isProcessing = false;
    }
  },

  isWhisperHallucination(text) {
    const cleaned = text.trim();
    if (!cleaned) return true;
    // Pure bracketed/musical non-speech tokens e.g. [BLANK_AUDIO], (music), ♪
    if (/^[\[\(\*♪♫\s\.\,\!\?\-\—…]+[\]\)\*♪♫\s\.\,\!\?\-\—…]*$/.test(cleaned)) {
      return true;
    }
    const lower = cleaned.toLowerCase().replace(/[.,!?。、！？]/g, '').trim();
    const hallucinations = new Set([
      'thank you',
      'thanks for watching',
      'thank you for watching',
      'subscribe',
      'you',
      'bye',
      'cảm ơn',
      'cảm ơn các bạn',
      'cảm ơn bạn đã xem',
      'hãy đăng ký kênh',
      'ご視聴ありがとうございました',
      'ありがとうございました',
      'お疲れ様でした'
    ]);
    return hallucinations.has(lower);
  },

  // --------------------------------------------------------------------------
  // WEB SPEECH API FALLBACK ENGINE
  // --------------------------------------------------------------------------
  initWebSpeech() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition || this.recognition) return;

    this.recognition = new SpeechRecognition();
    this.recognition.lang = this.getWebSpeechLang(this.language);
    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.maxAlternatives = 5;

    this.recognition.onstart = () => {
      this.isListening = true;
      this.updateStatus('listening', this.getListeningPrompt());
    };

    this.recognition.onresult = (event) => {
      let interim = '';
      const finalAlternatives = [];

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const item = event.results[i];
        if (item.isFinal) {
          for (let a = 0; a < item.length; a++) {
            const altText = (item[a].transcript || '').trim();
            if (altText && !finalAlternatives.includes(altText)) {
              finalAlternatives.push(altText);
            }
          }
        } else {
          interim += item[0].transcript;
        }
      }

      if (interim) {
        this.updateStatus('hearing', `🗣️ "${interim.trim()}"`);
      }

      if (finalAlternatives.length > 0) {
        this.processTranscript(finalAlternatives, this.language === 'auto' ? 'VI' : this.language.toUpperCase());
      }
    };

    this.recognition.onerror = (event) => {
      console.warn('[VoiceController] WebSpeech Error:', event.error);
      if (event.error === 'not-allowed') {
        this.updateStatus('error', '⚠️ Vui lòng cấp quyền Micro trên trình duyệt');
        this.isEnabled = false;
        this.updateButtonState();
      } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
        this.updateStatus('error', `⚠️ Lỗi micro: ${event.error}`);
      }
    };

    this.recognition.onend = () => {
      this.isListening = false;
      if (this.isEnabled && this.engineMode === 'webspeech') {
        clearTimeout(this.restartTimer);
        this.restartTimer = setTimeout(() => {
          if (this.isEnabled && !this.isListening && this.engineMode === 'webspeech') {
            try {
              this.recognition.lang = this.getWebSpeechLang(this.language);
              this.recognition.start();
            } catch (e) {}
          }
        }, 250);
      } else if (!this.isEnabled) {
        this.updateStatus('idle', '💤 Trợ lý giọng nói đang tắt');
      }
    };
  },

  // --------------------------------------------------------------------------
  // AUDIO FEEDBACK (Chime/Beep bằng Web Audio API)
  // --------------------------------------------------------------------------
  playChime(type = 'success') {
    this.chimeGuardUntil = performance.now() + 320;
    if (!this.audioFeedback) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!this.audioCtx) this.audioCtx = new AudioContext();
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }

      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      const now = this.audioCtx.currentTime;

      if (type === 'success') {
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.setValueAtTime(880, now + 0.08);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now);
        osc.stop(now + 0.22);
      } else if (type === 'on') {
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.setValueAtTime(659.25, now + 0.09);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
      } else if (type === 'off') {
        osc.frequency.setValueAtTime(659.25, now);
        osc.frequency.setValueAtTime(440, now + 0.09);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now);
        osc.stop(now + 0.22);
      }
    } catch (e) {}
  },

  // --------------------------------------------------------------------------
  // MULTILINGUAL COMMAND PARSER (VI + EN + JA)
  // --------------------------------------------------------------------------
  normalizeText(rawText) {
    return (rawText || '')
      .normalize('NFKC') // Converts full-width JP digits/letters to ASCII
      .toLowerCase()
      .replace(/[.,?!:;'"`~@#$%^&*()\[\]{}<>\\/|_+=、。！？「」『』・…ー－]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  },

  parseSpokenNumber(token) {
    if (!token) return null;
    const t = token.trim();
    if (/^\d+$/.test(t)) return parseInt(t, 10);

    const basicMap = {
      // Vietnamese
      'một': 1, 'mốt': 1, 'hai': 2, 'ba': 3, 'bốn': 4, 'tư': 4,
      'năm': 5, 'lăm': 5, 'sáu': 6, 'bảy': 7, 'bẩy': 7, 'tám': 8, 'chín': 9, 'mười': 10,
      // English
      'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
      'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
      'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14, 'fifteen': 15,
      'sixteen': 16, 'seventeen': 17, 'eighteen': 18, 'nineteen': 19, 'twenty': 20,
      // Japanese
      '一': 1, 'いち': 1, '二': 2, 'に': 2, '三': 3, 'さん': 3,
      '四': 4, 'よん': 4, 'し': 4, '五': 5, 'ご': 5,
      '六': 6, 'ろく': 6, '七': 7, 'なな': 7, 'しち': 7,
      '八': 8, 'はち': 8, '九': 9, 'きゅう': 9, 'く': 9, '十': 10, 'じゅう': 10
    };
    if (basicMap[t] !== undefined) return basicMap[t];
    return null;
  },

  matchCommand(rawText) {
    const text = this.normalizeText(rawText);
    const compact = text.replace(/\s+/g, '');
    if (!text) return null;

    // 1. JUMP TO QUESTION BY NUMBER (VI / EN / JA)
    // VI: "câu 12", "chuyển câu 5", "sang câu số 20", "câu mười"
    // EN: "question 12", "go to question 5", "jump to question ten"
    // JA: "問題12", "もんだい12", "12問", "12問目", "第12問"
    let qNum = null;
    const viEnJump = text.match(/(?:chuyển|sang|nhảy|về|đến|tới|mở|go to|jump to|skip to|open)?\s*(?:câu số|câu|question number|question)\s*(\d{1,3}|một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|twenty)/i);
    if (viEnJump) {
      qNum = this.parseSpokenNumber(viEnJump[1]);
    }
    if (qNum === null) {
      const jaJump1 = compact.match(/(?:問題|もんだい|第)(?:番号)?(\d{1,3}|[一二三四五六七八九十]+)(?:問|問目)?/);
      const jaJump2 = compact.match(/(\d{1,3}|[一二三四五六七八九十]+)(?:問目|問|もんめ|もん)/);
      const jaToken = jaJump1 ? jaJump1[1] : (jaJump2 ? jaJump2[1] : null);
      if (jaToken) {
        qNum = this.parseSpokenNumber(jaToken);
      }
    }

    if (qNum !== null) {
      if (window.App.currentView === 'exam-active' && window.ExamEngine.activeExam) {
        if (qNum >= 1 && qNum <= window.ExamEngine.activeExam.questions.length) {
          return {
            type: 'jump',
            message: `Chuyển tới Câu ${qNum}`,
            run: () => window.ExamEngine.jumpToQuestion(qNum - 1)
          };
        }
      } else if (window.App.currentView === 'practice' && window.PracticeEngine.activeQuestions.length) {
        if (qNum >= 1 && qNum <= window.PracticeEngine.activeQuestions.length) {
          return {
            type: 'jump',
            message: `Chuyển tới Câu ${qNum}`,
            run: () => window.PracticeEngine.jumpToIndex(qNum - 1)
          };
        }
      }
    }

    // 2. SUBMIT EXAM (VI / EN / JA)
    const submitKeywords = [
      'nộp bài', 'chấm điểm', 'hoàn thành bài', 'kết thúc bài',
      'submit exam', 'submit test', 'finish exam', 'grade exam',
      '提出', 'ていしゅつ', '採点', 'さいてん', '試験終了', 'しけんしゅうりょう'
    ];
    if (
      submitKeywords.some(k => text.includes(k) || compact.includes(k)) ||
      text === 'submit' || text === 'finish' || compact === '完了'
    ) {
      if (window.App.currentView === 'exam-active' && window.ExamEngine.activeExam) {
        return {
          type: 'submit',
          message: 'Yêu cầu Nộp bài',
          run: () => window.ExamEngine.confirmSubmit()
        };
      }
    }

    // 3. FLAG / BOOKMARK (VI / EN / JA)
    const flagKeywords = [
      'cắm cờ', 'đặt cờ', 'gắn cờ', 'bỏ cờ', 'đánh dấu', 'lưu câu',
      'flag question', 'bookmark', 'mark question',
      'フラグ', 'ブックマーク', 'お気に入り', 'マーク'
    ];
    if (
      flagKeywords.some(k => text.includes(k) || compact.includes(k)) ||
      text === 'flag' || text === 'star' || text === 'mark' || compact === 'チェック'
    ) {
      if (window.App.currentView === 'exam-active' && window.ExamEngine.activeExam) {
        return {
          type: 'flag',
          message: 'Đặt cờ câu hỏi',
          run: () => window.ExamEngine.toggleFlag(window.ExamEngine.activeExam.currentIdx)
        };
      } else if (window.App.currentView === 'practice') {
        return {
          type: 'flag',
          message: 'Đánh dấu sao câu hỏi',
          run: () => window.PracticeEngine.toggleCurrentBookmark()
        };
      }
    }

    // 4 & 6. OPTION SELECTION (1..4) AND/OR NEXT QUESTION (VI / EN / JA)
    const nextPhrases = [
      'tiếp theo', 'tiếp tục', 'câu tiếp', 'kế tiếp', 'qua câu', 'câu sau', 'sang câu sau',
      'next question', 'go next', 'move next',
      '次の問題', 'つぎのもんだい', '次へ', 'つぎへ', '進んで', '進みます', '進む', 'すすむ', 'つぎ', '次'
    ];
    const wantsNext = (
      nextPhrases.some(k => text.includes(k) || compact.includes(k)) ||
      text === 'tiếp' || text.startsWith('tiếp ') || text.endsWith(' tiếp') ||
      text === 'next' || text === 'skip' || text === 'forward' || text === 'tsugi'
    );
    const optNum = this.extractOptionNumber(text, compact);

    if (optNum !== null && wantsNext) {
      if (window.App.currentView === 'exam-active' && window.ExamEngine.activeExam) {
        const curQ = window.ExamEngine.activeExam.questions[window.ExamEngine.activeExam.currentIdx];
        if (curQ && optNum <= curQ.options.length) {
          return {
            type: 'option-next',
            message: `Chọn đáp án [ ${optNum} ] & Sang câu tiếp`,
            run: () => {
              window.ExamEngine.selectOption(optNum);
              setTimeout(() => window.ExamEngine.nextQuestion(), 180);
            }
          };
        }
      } else if (window.App.currentView === 'practice' && window.PracticeEngine.activeQuestions.length) {
        const curQ = window.PracticeEngine.activeQuestions[window.PracticeEngine.currentIndex];
        if (curQ && optNum <= curQ.options.length) {
          return {
            type: 'option-next',
            message: `Chọn đáp án [ ${optNum} ] & Sang câu tiếp`,
            run: () => {
              window.PracticeEngine.selectOption(optNum);
              setTimeout(() => window.PracticeEngine.next(), 180);
            }
          };
        }
      }
    }

    if (wantsNext) {
      if (window.App.currentView === 'exam-active') {
        return {
          type: 'next',
          message: 'Sang câu tiếp theo',
          run: () => window.ExamEngine.nextQuestion()
        };
      } else if (window.App.currentView === 'practice') {
        return {
          type: 'next',
          message: 'Sang câu tiếp theo',
          run: () => window.PracticeEngine.next()
        };
      }
    }

    // 5. PREVIOUS QUESTION (VI / EN / JA)
    const prevPhrases = [
      'quay lại', 'lùi lại', 'câu trước', 'trước đó', 'lùi câu', 'về câu trước',
      'previous question', 'go back', 'last question',
      '前の問題', 'まえのもんだい', '前へ', 'まえへ', '戻って', '戻ります', '戻る', 'もどって', 'もどります', 'もどる'
    ];
    if (
      prevPhrases.some(k => text.includes(k) || compact.includes(k)) ||
      text === 'lùi' || text === 'trước' ||
      text === 'back' || text === 'previous' || text === 'prev' ||
      text === 'modoru' || text === 'mae' || compact === 'まえ' || compact === '前'
    ) {
      if (window.App.currentView === 'exam-active') {
        return {
          type: 'prev',
          message: 'Quay về câu trước',
          run: () => window.ExamEngine.prevQuestion()
        };
      } else if (window.App.currentView === 'practice') {
        return {
          type: 'prev',
          message: 'Quay về câu trước',
          run: () => window.PracticeEngine.prev()
        };
      }
    }

    // 6. SELECT OPTION 1, 2, 3, 4 (VI / EN / JA)
    if (optNum !== null) {
      if (window.App.currentView === 'exam-active' && window.ExamEngine.activeExam) {
        const curQ = window.ExamEngine.activeExam.questions[window.ExamEngine.activeExam.currentIdx];
        if (curQ && optNum <= curQ.options.length) {
          return {
            type: 'option',
            message: `Đã chọn đáp án [ ${optNum} ]`,
            run: () => window.ExamEngine.selectOption(optNum)
          };
        }
      } else if (window.App.currentView === 'practice' && window.PracticeEngine.activeQuestions.length) {
        const curQ = window.PracticeEngine.activeQuestions[window.PracticeEngine.currentIndex];
        if (curQ && optNum <= curQ.options.length) {
          return {
            type: 'option',
            message: `Đã chọn đáp án [ ${optNum} ]`,
            run: () => window.PracticeEngine.selectOption(optNum)
          };
        }
      }
    }

    // 7. START RANDOM EXAM (VI / EN / JA)
    if (
      text.includes('thi thử') || text.includes('đề ngẫu nhiên') || text.includes('bắt đầu thi') ||
      text.includes('start exam') || text.includes('random exam') || text.includes('take exam') ||
      compact.includes('試験開始') || compact.includes('テスト開始') || compact.includes('ランダム試験')
    ) {
      return {
        type: 'start-exam',
        message: 'Bắt đầu Đề thi ngẫu nhiên',
        run: () => window.ExamEngine.startRandomExam()
      };
    }

    // 8. HELP / GUIDE (VI / EN / JA)
    if (
      text.includes('trợ giúp') || text.includes('hướng dẫn') || text.includes('lệnh giọng nói') || text.includes('khẩu lệnh') ||
      text === 'help' || text.includes('voice guide') || text === 'commands' ||
      compact.includes('ヘルプ') || compact.includes('使い方') || compact.includes('ガイド') || compact.includes('コマンド')
    ) {
      return {
        type: 'help',
        message: 'Mở bảng hướng dẫn khẩu lệnh',
        run: () => this.openGuide()
      };
    }

    return null;
  },

  extractOptionNumber(text, compact) {
    // Strip polite Japanese suffixes like "です", "お願いします", "を選択", "を選んで"
    const jaClean = compact.replace(/(です|お願いします|おねがいします|を選ぶ|を選んで|を選択|にする)$/g, '');

    // Direct Japanese patterns: "1番", "一番", "いちばん", "答え2", "選択肢3", "いち", "に", "さん", "よん", "し"
    const jaExplicit = jaClean.match(/^(?:答え|こたえ|選択肢|せんたくし|回答|かいとう)?(?:は|の)?(1|2|3|4|一|二|三|四|いち|に|さん|よん|し|いっ)(?:番|ばん)?$/);
    if (jaExplicit) {
      const k = jaExplicit[1];
      if (k === '1' || k === '一' || k === 'いち' || k === 'いっ') return 1;
      if (k === '2' || k === '二' || k === 'に') return 2;
      if (k === '3' || k === '三' || k === 'さん') return 3;
      if (k === '4' || k === '四' || k === 'よん' || k === 'し') return 4;
    }

    // Unified prefix + number matching for VI / EN (handles "đáp án số 2", "answer number two", "answer to", etc.)
    const numMap = {
      '1': 1, 'một': 1, 'mốt': 1, 'one': 1, 'won': 1, 'first': 1, 'ichi': 1, 'ichiban': 1, 'いち': 1, '一': 1,
      '2': 2, 'hai': 2, 'two': 2, 'to': 2, 'too': 2, 'second': 2, 'ni': 2, 'niban': 2, 'に': 2, '二': 2,
      '3': 3, 'ba': 3, 'three': 3, 'tree': 3, 'third': 3, 'san': 3, 'sanban': 3, 'さん': 3, '三': 3,
      '4': 4, 'bốn': 4, 'tư': 4, 'four': 4, 'for': 4, 'fourth': 4, 'yon': 4, 'yonban': 4, 'shi': 4, 'よん': 4, 'し': 4, '四': 4
    };

    const prefixMatch = text.match(/(?:đáp án|đác ản|đác ảnh|áp án|chọn|phương án|ý|số|câu trả lời|option|answer|choice|select|choose|pick|number)\s*(?:số|number)?\s*(1|2|3|4|một|mốt|hai|ba|bốn|tư|one|won|two|to|too|three|tree|four|for|first|second|third|fourth)(?:\s|$)/);
    if (prefixMatch && numMap[prefixMatch[1]]) {
      return numMap[prefixMatch[1]];
    }

    // Standalone exact match (avoid triggering on casual "to"/"for"/"won"/"tree" alone)
    const exactSafe = {
      '1': 1, 'một': 1, 'mốt': 1, 'one': 1, 'first': 1, 'ichi': 1, 'ichiban': 1, 'いち': 1, '一': 1,
      '2': 2, 'hai': 2, 'two': 2, 'second': 2, 'ni': 2, 'niban': 2, 'に': 2, '二': 2,
      '3': 3, 'ba': 3, 'three': 3, 'third': 3, 'san': 3, 'sanban': 3, 'さん': 3, '三': 3,
      '4': 4, 'bốn': 4, 'tư': 4, 'four': 4, 'fourth': 4, 'yon': 4, 'yonban': 4, 'shi': 4, 'よん': 4, 'し': 4, '四': 4
    };
    if (exactSafe[text]) return exactSafe[text];
    if (exactSafe[compact]) return exactSafe[compact];

    // Substring match for multi-word Japanese option phrases inside longer sentences
    const jaEmbedded = jaClean.match(/(1|2|3|4|一|二|三|四|いち|に|さん|よん)番|答え(1|2|3|4|一|二|三|四)/);
    if (jaEmbedded) {
      const token = jaEmbedded[1] || jaEmbedded[2];
      return numMap[token] || null;
    }

    return null;
  },

  processTranscript(alternatives, detectedLang = '') {
    const candidates = Array.isArray(alternatives) ? alternatives : [alternatives];
    if (candidates.length === 0) return;

    const primaryRaw = candidates[0];
    console.log('[VoiceController] Heard:', candidates, detectedLang ? `(${detectedLang})` : '');

    const now = Date.now();
    if (now - this.lastCommandTime < 350) return;

    let cmd = null;
    let matchedRaw = primaryRaw;

    for (const alt of candidates) {
      const found = this.matchCommand(alt);
      if (found) {
        cmd = found;
        matchedRaw = alt;
        break;
      }
    }

    const langTag = detectedLang && detectedLang !== 'AUTO' ? `[${detectedLang}] ` : '';

    if (cmd) {
      this.lastCommandTime = now;
      cmd.run();
      this.playChime('success');
      this.updateStatus('success', `✅ ${langTag}${cmd.message} ("${matchedRaw}")`);
    } else {
      this.updateStatus('unknown', `❓ ${langTag}Đã nghe: "${primaryRaw}"`);
    }
  },

  // --------------------------------------------------------------------------
  // UI CREATION & MANAGEMENT
  // --------------------------------------------------------------------------
  createUI() {
    const headerActions = document.querySelector('.header-actions');
    if (headerActions) {
      const voiceBtn = document.createElement('button');
      voiceBtn.className = 'voice-header-btn';
      voiceBtn.id = 'voice-header-btn';
      voiceBtn.title = 'Bật/Tắt Trợ lý Giọng nói (Voice Assistant)';
      voiceBtn.innerHTML = '<i class="fa-solid fa-microphone-slash"></i>';
      voiceBtn.onclick = () => this.toggle();
      headerActions.insertBefore(voiceBtn, headerActions.firstChild);
    }

    const widget = document.createElement('div');
    widget.id = 'voice-floating-widget';
    widget.className = 'voice-widget';
    widget.innerHTML = `
      <div class="voice-widget-card">
        <button class="voice-mic-circle" id="voice-mic-main-btn" title="Bật/Tắt Giọng nói">
          <i class="fa-solid fa-microphone"></i>
          <span class="voice-pulse-ring"></span>
        </button>
        <div class="voice-widget-content">
          <div class="voice-widget-label">
            <span class="voice-status-dot"></span>
            <strong>Trợ lý</strong>
            <span class="voice-engine-badge" id="voice-engine-badge">Đang kiểm tra...</span>
            <select class="voice-lang-select" id="voice-lang-select" title="Chọn ngôn ngữ nhận diện">
              <option value="auto">🌐 Auto (VI/EN/JA)</option>
              <option value="vi">🇻🇳 Tiếng Việt</option>
              <option value="en">🇺🇸 English</option>
              <option value="ja">🇯🇵 日本語</option>
            </select>
            <span class="voice-guide-link" id="voice-guide-open-btn" title="Xem danh sách khẩu lệnh">
              <i class="fa-regular fa-circle-question"></i>
            </span>
          </div>
          <div class="voice-widget-text" id="voice-status-text">
            ${this.isSupported ? 'Nhấn Micro để ra lệnh (Việt / Anh / Nhật)' : 'Trình duyệt không hỗ trợ Micro / Giọng nói'}
          </div>
          <div class="voice-vu-bar" id="voice-vu-bar">
            <div class="voice-vu-fill" id="voice-vu-fill"></div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(widget);

    const langSelect = document.getElementById('voice-lang-select');
    if (langSelect) {
      langSelect.value = this.language;
    }

    const modal = document.createElement('div');
    modal.id = 'voice-guide-modal';
    modal.className = 'voice-modal-overlay';
    modal.innerHTML = `
      <div class="voice-modal-dialog">
        <div class="voice-modal-header">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div class="voice-modal-icon"><i class="fa-solid fa-microphone-lines"></i></div>
            <h3 style="margin: 0; font-size: 1.15rem;">Khẩu Lệnh Giọng Nói Đa Ngôn Ngữ</h3>
          </div>
          <button class="voice-modal-close" onclick="VoiceController.closeGuide()">&times;</button>
        </div>
        <div class="voice-modal-body">
          <p style="font-size: 0.88rem; color: var(--text-muted); margin-bottom: 12px;">
            Hệ thống hỗ trợ tự động nhận diện cả <strong>Tiếng Việt, English và 日本語</strong> khi ở màn hình <strong>Thi thử</strong> hoặc <strong>Ôn tập 600 câu</strong>:
          </p>

          <div id="voice-model-row" style="display: none; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 12px; margin-bottom: 12px; border-radius: var(--radius-md); background: var(--bg-subtle); border: 1px solid var(--border-color);">
            <span style="font-size: 0.84rem; font-weight: 600;">
              <i class="fa-solid fa-microchip" style="color: var(--primary);"></i> Mô hình AI cục bộ:
            </span>
            <select id="voice-model-select" class="voice-lang-select" style="font-size: 0.82rem; padding: 4px 8px;"></select>
          </div>

          <div class="voice-lang-tabs" id="voice-guide-tabs">
            <button class="voice-lang-tab active" data-lang="vi">🇻🇳 Tiếng Việt</button>
            <button class="voice-lang-tab" data-lang="en">🇺🇸 English</button>
            <button class="voice-lang-tab" data-lang="ja">🇯🇵 日本語</button>
          </div>

          <div class="voice-command-table" id="voice-guide-table"></div>
        </div>
        <div class="voice-modal-footer">
          <button class="btn btn-primary" onclick="VoiceController.closeGuide()">Đã hiểu, sẵn sàng thi!</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    this.renderGuideTable('vi');
  },

  renderGuideTable(lang) {
    this.guideLangTab = lang;
    const table = document.getElementById('voice-guide-table');
    if (!table) return;

    const guides = {
      vi: [
        { pills: ['"Một"', '"Đáp án 1"', '"Chọn một"'], action: 'Chọn Đáp án 1' },
        { pills: ['"Hai"', '"Đáp án 2"', '"Chọn hai"'], action: 'Chọn Đáp án 2' },
        { pills: ['"Ba"', '"Đáp án 3"', '"Chọn ba"'], action: 'Chọn Đáp án 3' },
        { pills: ['"Bốn"', '"Đáp án 4"', '"Tư"'], action: 'Chọn Đáp án 4' },
        { pills: ['"Tiếp theo"', '"Câu tiếp"', '"Tiếp"'], action: 'Sang câu sau' },
        { pills: ['"Quay lại"', '"Lùi lại"', '"Câu trước"'], action: 'Về câu trước' },
        { pills: ['"Câu 15"', '"Chuyển câu 8"'], action: 'Nhảy đến câu chỉ định' },
        { pills: ['"Cắm cờ"', '"Đánh dấu"'], action: 'Cắm cờ / Lưu sao' },
        { pills: ['"Nộp bài"', '"Chấm điểm"'], action: 'Xác nhận nộp bài thi' }
      ],
      en: [
        { pills: ['"One"', '"Option 1"', '"Answer one"'], action: 'Select Option 1' },
        { pills: ['"Two"', '"Option 2"', '"Answer two"'], action: 'Select Option 2' },
        { pills: ['"Three"', '"Option 3"', '"Answer three"'], action: 'Select Option 3' },
        { pills: ['"Four"', '"Option 4"', '"Answer four"'], action: 'Select Option 4' },
        { pills: ['"Next"', '"Next question"'], action: 'Next question' },
        { pills: ['"Back"', '"Previous"'], action: 'Previous question' },
        { pills: ['"Question 15"', '"Go to question 8"'], action: 'Jump to question' },
        { pills: ['"Flag"', '"Bookmark"'], action: 'Flag / Bookmark' },
        { pills: ['"Submit"', '"Finish exam"'], action: 'Submit exam' }
      ],
      ja: [
        { pills: ['"いち"', '"一番"', '"答え1"'], action: '選択肢 1 を選ぶ' },
        { pills: ['"に"', '"二番"', '"答え2"'], action: '選択肢 2 を選ぶ' },
        { pills: ['"さん"', '"三番"', '"答え3"'], action: '選択肢 3 を選ぶ' },
        { pills: ['"よん"', '"四番"', '"答え4"'], action: '選択肢 4 を選ぶ' },
        { pills: ['"次"', '"つぎ"', '"次の問題"'], action: '次の問題へ' },
        { pills: ['"戻る"', '"もどる"', '"前の問題"'], action: '前の問題へ' },
        { pills: ['"問題15"', '"15問目"'], action: '指定の問題へ移動' },
        { pills: ['"フラグ"', '"マーク"'], action: 'フラグ / お気に入り' },
        { pills: ['"提出"', '"採点"'], action: '試験を提出' }
      ]
    };

    const rows = guides[lang] || guides.vi;
    table.innerHTML = rows.map(r => `
      <div class="voice-command-row">
        <div class="voice-col-speech">
          ${r.pills.map(p => `<span class="voice-pill">${p}</span>`).join('')}
        </div>
        <div class="voice-col-action">
          <i class="fa-solid fa-arrow-right"></i> <strong>${r.action}</strong>
        </div>
      </div>
    `).join('');

    const tabs = document.querySelectorAll('#voice-guide-tabs .voice-lang-tab');
    tabs.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });
  },

  bindEvents() {
    const mainBtn = document.getElementById('voice-mic-main-btn');
    if (mainBtn) {
      mainBtn.addEventListener('click', () => this.toggle());
    }

    const guideOpen = document.getElementById('voice-guide-open-btn');
    if (guideOpen) {
      guideOpen.addEventListener('click', () => this.openGuide());
    }

    const langSelect = document.getElementById('voice-lang-select');
    if (langSelect) {
      langSelect.addEventListener('change', (e) => this.setLanguage(e.target.value));
    }

    const tabsContainer = document.getElementById('voice-guide-tabs');
    if (tabsContainer) {
      tabsContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('.voice-lang-tab');
        if (btn && btn.dataset.lang) {
          this.renderGuideTable(btn.dataset.lang);
        }
      });
    }

    const modelSelect = document.getElementById('voice-model-select');
    if (modelSelect) {
      modelSelect.addEventListener('change', (e) => this.switchWhisperModel(e.target.value));
    }
  },

  async switchWhisperModel(modelName) {
    if (!modelName || modelName === this.whisperModelName) return;
    const prevModel = this.whisperModelName;
    this.updateStatus('hearing', `⏳ Đang nạp mô hình ${modelName}...`);
    try {
      const res = await fetch('/api/stt/model', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: modelName })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      this.serverEngine = data.engine || this.serverEngine;
      this.whisperModelName = data.model || modelName;
      this.updateEngineUI();
      this.updateStatus('success', `✅ Đã chuyển sang ${this.whisperModelName}`);
    } catch (err) {
      console.warn('[VoiceController] Switch model failed:', err);
      const sel = document.getElementById('voice-model-select');
      if (sel) sel.value = prevModel;
      this.updateStatus('error', '⚠️ Không thể đổi mô hình');
    }
  },

  updateEngineUI() {
    const badge = document.getElementById('voice-engine-badge');
    if (badge) {
      if (this.engineMode === 'whisper') {
        let shortLabel = 'Whisper Small';
        if (this.serverEngine === 'macos-speech' || this.whisperModelName === 'apple-speech-sdk') {
          shortLabel = 'macOS Speech';
        } else if (this.whisperModelName.includes('large')) {
          shortLabel = 'Whisper Turbo';
        }
        badge.textContent = shortLabel;
        badge.className = 'voice-engine-badge whisper';
        badge.title = `Mô hình: ${this.whisperModelName}`;
      } else if (this.engineMode === 'webspeech') {
        badge.textContent = 'Web Speech';
        badge.className = 'voice-engine-badge';
        badge.title = 'Trình duyệt Web Speech API (Fallback)';
      } else {
        badge.textContent = 'Không hỗ trợ';
        badge.className = 'voice-engine-badge';
      }
    }

    const modelRow = document.getElementById('voice-model-row');
    const modelSelect = document.getElementById('voice-model-select');
    if (modelRow && modelSelect && this.engineMode === 'whisper' && this.whisperModels.length > 0) {
      modelRow.style.display = 'flex';
      modelSelect.innerHTML = this.whisperModels
        .map(m => {
          const id = typeof m === 'string' ? m : m.id;
          const label = typeof m === 'string' ? m : (m.label || m.id);
          return `<option value="${id}">${label}</option>`;
        })
        .join('');
      modelSelect.value = this.whisperModelName;
    }
  },

  setVuLevel(percent, isSpeaking) {
    const fill = document.getElementById('voice-vu-fill');
    if (!fill) return;
    fill.style.width = `${Math.max(0, Math.min(100, percent))}%`;
    fill.classList.toggle('speaking', !!isSpeaking);
  },

  openGuide() {
    const modal = document.getElementById('voice-guide-modal');
    if (modal) modal.classList.add('show');
  },

  closeGuide() {
    const modal = document.getElementById('voice-guide-modal');
    if (modal) modal.classList.remove('show');
  },

  updateButtonState() {
    const headerBtn = document.getElementById('voice-header-btn');
    const mainBtn = document.getElementById('voice-mic-main-btn');
    const widget = document.getElementById('voice-floating-widget');
    const examVoiceBtn = document.getElementById('exam-voice-toggle-btn');

    if (this.isEnabled) {
      if (headerBtn) {
        headerBtn.classList.add('active');
        headerBtn.innerHTML = '<i class="fa-solid fa-microphone"></i>';
      }
      if (mainBtn) mainBtn.classList.add('active');
      if (widget) widget.classList.add('active');
      if (examVoiceBtn) {
        examVoiceBtn.classList.add('btn-danger');
        examVoiceBtn.classList.remove('btn-outline');
        examVoiceBtn.innerHTML = '<i class="fa-solid fa-microphone"></i> <span>Giọng nói: BẬT</span>';
      }
    } else {
      if (headerBtn) {
        headerBtn.classList.remove('active');
        headerBtn.innerHTML = '<i class="fa-solid fa-microphone-slash"></i>';
      }
      if (mainBtn) mainBtn.classList.remove('active');
      if (widget) widget.classList.remove('active');
      if (examVoiceBtn) {
        examVoiceBtn.classList.remove('btn-danger');
        examVoiceBtn.classList.add('btn-outline');
        examVoiceBtn.innerHTML = '<i class="fa-solid fa-microphone-slash"></i> <span>Giọng nói: TẮT</span>';
      }
    }
  },

  updateStatus(type, message) {
    const textEl = document.getElementById('voice-status-text');
    const widget = document.getElementById('voice-floating-widget');
    if (!textEl) return;

    textEl.innerText = message;
    textEl.className = 'voice-widget-text ' + type;

    if (widget && type === 'success') {
      widget.classList.add('highlight-success');
      setTimeout(() => widget.classList.remove('highlight-success'), 1200);
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  VoiceController.init();
});
