// ==========================================================================
// MODULE TRO LY GIONG NOI (VOICE ASSISTANT & CONTROL) - VOICE.JS
// Su dung Web Speech API (nhan dien tieng Viet chuan xac tren Chrome / Edge)
// ==========================================================================

const VoiceController = {
  recognition: null,
  isSupported: false,
  isEnabled: false,
  isListening: false,
  audioFeedback: true,
  lastCommandTime: 0,
  restartTimer: null,
  audioCtx: null,

  init() {
    this.checkSupport();
    this.createUI();
    this.bindEvents();

    if (this.isSupported) {
      this.initRecognition();
      // Auto-start if previously enabled by user
      const saved = localStorage.getItem('gplx_voice_enabled');
      if (saved === 'true') {
        this.enable();
      }
    }
  },

  checkSupport() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    this.isSupported = !!SpeechRecognition;
  },

  initRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    this.recognition = new SpeechRecognition();
    this.recognition.lang = 'vi-VN';
    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.maxAlternatives = 3;

    this.recognition.onstart = () => {
      this.isListening = true;
      this.updateStatus('listening', '🎙️ Đang lắng nghe... Nói "Đáp án 1", "Tiếp", "Lùi"...');
    };

    this.recognition.onresult = (event) => {
      let interim = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const item = event.results[i];
        if (item.isFinal) {
          finalTranscript += item[0].transcript;
        } else {
          interim += item[0].transcript;
        }
      }

      if (interim) {
        this.updateStatus('hearing', `🗣️ "${interim.trim()}"`);
      }

      if (finalTranscript) {
        this.processTranscript(finalTranscript.trim());
      }
    };

    this.recognition.onerror = (event) => {
      console.warn('[VoiceController] Error:', event.error);
      if (event.error === 'not-allowed') {
        this.updateStatus('error', '⚠️ Vui lòng cấp quyền Micro trên trình duyệt để sử dụng giọng nói');
        this.isEnabled = false;
        this.updateButtonState();
      } else if (event.error === 'no-speech') {
        // Normal silence timeout, no need to alert
      } else {
        this.updateStatus('error', `⚠️ Lỗi micro: ${event.error}`);
      }
    };

    this.recognition.onend = () => {
      this.isListening = false;
      // Auto-restart if still enabled
      if (this.isEnabled) {
        clearTimeout(this.restartTimer);
        this.restartTimer = setTimeout(() => {
          if (this.isEnabled && !this.isListening) {
            try {
              this.recognition.start();
            } catch (e) {
              // Ignore if already active
            }
          }
        }, 300);
      } else {
        this.updateStatus('idle', '💤 Trợ lý giọng nói đang tắt');
      }
    };
  },

  enable() {
    if (!this.isSupported) {
      alert('Trình duyệt của bạn chưa hỗ trợ Web Speech API. Vui lòng mở trang web trên Google Chrome hoặc Microsoft Edge!');
      return;
    }
    this.isEnabled = true;
    localStorage.setItem('gplx_voice_enabled', 'true');
    this.updateButtonState();

    try {
      this.recognition.start();
      this.playChime('on');
    } catch (e) {
      // Ignore if already started
    }
  },

  disable() {
    this.isEnabled = false;
    localStorage.setItem('gplx_voice_enabled', 'false');
    this.updateButtonState();

    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {}
    }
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
  // AUDIO FEEDBACK (Chime/Beep bằng Web Audio API)
  // --------------------------------------------------------------------------
  playChime(type = 'success') {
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
        // Melodic two-tone ping
        osc.frequency.setValueAtTime(587.33, now); // D5
        osc.frequency.setValueAtTime(880, now + 0.08); // A5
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
    } catch (e) {
      // AudioContext could be blocked by autoplay policies until gesture
    }
  },

  // --------------------------------------------------------------------------
  // COMMAND PROCESSOR
  // --------------------------------------------------------------------------
  processTranscript(rawText) {
    if (!rawText) return;
    const text = rawText.toLowerCase().replace(/[.,?!:;]/g, ' ').trim();
    console.log('[VoiceController] Heard:', text);

    // Debounce rapid duplicate triggers
    const now = Date.now();
    if (now - this.lastCommandTime < 350) return;

    let matched = false;
    let message = '';

    // 1. CHUYEN CAU THEO SO (VD: "Câu 12", "Chuyển câu 5", "Sang câu 20")
    const jumpMatch = text.match(/(?:chuyển|sang|nhảy|về|đến)?\s*(?:câu|câu số)\s*(\d{1,3})/i);
    if (jumpMatch) {
      const qNum = parseInt(jumpMatch[1], 10);
      if (window.App.currentView === 'exam-active' && window.ExamEngine.activeExam) {
        if (qNum >= 1 && qNum <= window.ExamEngine.activeExam.questions.length) {
          window.ExamEngine.jumpToQuestion(qNum - 1);
          matched = true;
          message = `Chuyển tới Câu ${qNum}`;
        }
      } else if (window.App.currentView === 'practice' && window.PracticeEngine.activeQuestions.length) {
        if (qNum >= 1 && qNum <= window.PracticeEngine.activeQuestions.length) {
          window.PracticeEngine.jumpToIndex(qNum - 1);
          matched = true;
          message = `Chuyển tới Câu ${qNum}`;
        }
      }
    }

    // 2. NOP BAI
    if (!matched && (text.includes('nộp bài') || text.includes('chấm điểm') || text.includes('hoàn thành bài'))) {
      if (window.App.currentView === 'exam-active' && window.ExamEngine.activeExam) {
        window.ExamEngine.confirmSubmit();
        matched = true;
        message = 'Yêu cầu Nộp bài';
      }
    }

    // 3. CAM CO / DANH DAU
    if (!matched && (text.includes('cắm cờ') || text.includes('đặt cờ') || text.includes('gắn cờ') || text.includes('đánh dấu'))) {
      if (window.App.currentView === 'exam-active' && window.ExamEngine.activeExam) {
        window.ExamEngine.toggleFlag(window.ExamEngine.activeExam.currentIdx);
        matched = true;
        message = 'Đặt cờ câu hỏi';
      } else if (window.App.currentView === 'practice') {
        window.PracticeEngine.toggleCurrentBookmark();
        matched = true;
        message = 'Đánh dấu sao câu hỏi';
      }
    }

    // 4. CAU TIEP THEO / NEXT
    if (!matched && (
      text.includes('tiếp theo') || 
      text.includes('tiếp tục') || 
      text.includes('câu tiếp') || 
      text.includes('kế tiếp') || 
      text.includes('qua câu') || 
      text === 'tiếp' ||
      text.startsWith('tiếp ') ||
      text.endsWith(' tiếp') ||
      text === 'next'
    )) {
      if (window.App.currentView === 'exam-active') {
        window.ExamEngine.nextQuestion();
        matched = true;
        message = 'Sang câu tiếp theo';
      } else if (window.App.currentView === 'practice') {
        window.PracticeEngine.next();
        matched = true;
        message = 'Sang câu tiếp theo';
      }
    }

    // 5. CAU TRUOC / LUI
    if (!matched && (
      text.includes('quay lại') || 
      text.includes('lùi lại') || 
      text.includes('câu trước') || 
      text.includes('trước đó') || 
      text.includes('lùi câu') || 
      text === 'lùi' || 
      text === 'trước' ||
      text === 'back'
    )) {
      if (window.App.currentView === 'exam-active') {
        window.ExamEngine.prevQuestion();
        matched = true;
        message = 'Quay về câu trước';
      } else if (window.App.currentView === 'practice') {
        window.PracticeEngine.prev();
        matched = true;
        message = 'Quay về câu trước';
      }
    }

    // 6. CHON DAP AN 1, 2, 3, 4
    if (!matched) {
      let optNum = null;

      // Check Option 4
      if (
        text.includes('đáp án 4') || text.includes('đáp án bốn') || text.includes('đáp án tư') ||
        text.includes('chọn 4') || text.includes('chọn bốn') || text.includes('chọn tư') ||
        text.includes('phương án 4') || text.includes('phương án bốn') ||
        text.includes('ý 4') || text.includes('ý bốn') ||
        text.includes('số 4') || text.includes('số bốn') ||
        text === 'bốn' || text === '4' || text === 'tư'
      ) {
        optNum = 4;
      }
      // Check Option 3
      else if (
        text.includes('đáp án 3') || text.includes('đáp án ba') ||
        text.includes('chọn 3') || text.includes('chọn ba') ||
        text.includes('phương án 3') || text.includes('phương án ba') ||
        text.includes('ý 3') || text.includes('ý ba') ||
        text.includes('số 3') || text.includes('số ba') ||
        text === 'ba' || text === '3'
      ) {
        optNum = 3;
      }
      // Check Option 2
      else if (
        text.includes('đáp án 2') || text.includes('đáp án hai') ||
        text.includes('chọn 2') || text.includes('chọn hai') ||
        text.includes('phương án 2') || text.includes('phương án hai') ||
        text.includes('ý 2') || text.includes('ý hai') ||
        text.includes('số 2') || text.includes('số hai') ||
        text === 'hai' || text === '2'
      ) {
        optNum = 2;
      }
      // Check Option 1
      else if (
        text.includes('đáp án 1') || text.includes('đáp án một') || text.includes('đáp án mốt') ||
        text.includes('chọn 1') || text.includes('chọn một') || text.includes('chọn mốt') ||
        text.includes('phương án 1') || text.includes('phương án một') ||
        text.includes('ý 1') || text.includes('ý một') ||
        text.includes('số 1') || text.includes('số một') ||
        text === 'một' || text === '1' || text === 'mốt'
      ) {
        optNum = 1;
      }

      if (optNum !== null) {
        if (window.App.currentView === 'exam-active' && window.ExamEngine.activeExam) {
          const curQ = window.ExamEngine.activeExam.questions[window.ExamEngine.activeExam.currentIdx];
          if (curQ && optNum <= curQ.options.length) {
            window.ExamEngine.selectOption(optNum);
            matched = true;
            message = `Đã chọn đáp án [ ${optNum} ]`;
          }
        } else if (window.App.currentView === 'practice' && window.PracticeEngine.activeQuestions.length) {
          const curQ = window.PracticeEngine.activeQuestions[window.PracticeEngine.currentIndex];
          if (curQ && optNum <= curQ.options.length) {
            window.PracticeEngine.selectOption(optNum);
            matched = true;
            message = `Đã chọn đáp án [ ${optNum} ]`;
          }
        }
      }
    }

    // 7. THI THU NGAU NHIEN
    if (!matched && (text.includes('thi thử') || text.includes('đề ngẫu nhiên') || text.includes('bắt đầu thi'))) {
      window.ExamEngine.startRandomExam();
      matched = true;
      message = 'Bắt đầu Đề thi ngẫu nhiên';
    }

    // 8. TRO GIUP GIONG NOI
    if (!matched && (text.includes('trợ giúp') || text.includes('hướng dẫn') || text.includes('lệnh giọng nói'))) {
      this.openGuide();
      matched = true;
      message = 'Mở bảng hướng dẫn khẩu lệnh';
    }

    // Xử lý phản hồi UI & âm thanh
    if (matched) {
      this.lastCommandTime = now;
      this.playChime('success');
      this.updateStatus('success', `✅ ${message} ("${rawText}")`);
    } else {
      this.updateStatus('unknown', `❓ Đã nghe: "${rawText}" (Nói "Trợ giúp" để xem khẩu lệnh)`);
    }
  },

  // --------------------------------------------------------------------------
  // UI CREATION & MANAGEMENT
  // --------------------------------------------------------------------------
  createUI() {
    // 1. Header Voice Toggle Button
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

    // 2. Floating Voice Control Widget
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
            <strong>Trợ lý Giọng nói</strong>
            <span class="voice-guide-link" id="voice-guide-open-btn" title="Xem danh sách khẩu lệnh">
              <i class="fa-regular fa-circle-question"></i> Khẩu lệnh
            </span>
          </div>
          <div class="voice-widget-text" id="voice-status-text">
            ${this.isSupported ? 'Nhấn Micro hoặc bật để ra lệnh bằng giọng nói' : 'Trình duyệt không hỗ trợ Web Speech API'}
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(widget);

    // 3. Voice Guide Modal
    const modal = document.createElement('div');
    modal.id = 'voice-guide-modal';
    modal.className = 'voice-modal-overlay';
    modal.innerHTML = `
      <div class="voice-modal-dialog">
        <div class="voice-modal-header">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div class="voice-modal-icon"><i class="fa-solid fa-microphone-lines"></i></div>
            <h3 style="margin: 0; font-size: 1.2rem;">Bảng Khẩu Lệnh Giọng Nói Tiếng Việt</h3>
          </div>
          <button class="voice-modal-close" onclick="VoiceController.closeGuide()">&times;</button>
        </div>
        <div class="voice-modal-body">
          <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 14px;">
            Bạn chỉ cần nói tự nhiên bằng tiếng Việt khi vào màn hình <strong>Thi thử</strong> hoặc <strong>Ôn tập 600 câu</strong>, hệ thống sẽ tự động thực hiện ngay lập tức:
          </p>

          <div class="voice-command-table">
            <div class="voice-command-row">
              <div class="voice-col-speech">
                <span class="voice-pill">"Một"</span>
                <span class="voice-pill">"Đáp án 1"</span>
                <span class="voice-pill">"Chọn một"</span>
              </div>
              <div class="voice-col-action">
                <i class="fa-solid fa-arrow-right"></i> <strong>Tích chọn Đáp án 1</strong>
              </div>
            </div>

            <div class="voice-command-row">
              <div class="voice-col-speech">
                <span class="voice-pill">"Hai"</span>
                <span class="voice-pill">"Đáp án 2"</span>
                <span class="voice-pill">"Chọn hai"</span>
              </div>
              <div class="voice-col-action">
                <i class="fa-solid fa-arrow-right"></i> <strong>Tích chọn Đáp án 2</strong>
              </div>
            </div>

            <div class="voice-command-row">
              <div class="voice-col-speech">
                <span class="voice-pill">"Ba"</span>
                <span class="voice-pill">"Đáp án 3"</span>
                <span class="voice-pill">"Chọn ba"</span>
              </div>
              <div class="voice-col-action">
                <i class="fa-solid fa-arrow-right"></i> <strong>Tích chọn Đáp án 3</strong>
              </div>
            </div>

            <div class="voice-command-row">
              <div class="voice-col-speech">
                <span class="voice-pill">"Bốn"</span>
                <span class="voice-pill">"Đáp án 4"</span>
                <span class="voice-pill">"Tư"</span>
              </div>
              <div class="voice-col-action">
                <i class="fa-solid fa-arrow-right"></i> <strong>Tích chọn Đáp án 4</strong>
              </div>
            </div>

            <div class="voice-command-row">
              <div class="voice-col-speech">
                <span class="voice-pill">"Tiếp theo"</span>
                <span class="voice-pill">"Câu tiếp"</span>
                <span class="voice-pill">"Tiếp"</span>
              </div>
              <div class="voice-col-action">
                <i class="fa-solid fa-arrow-right"></i> <strong>Chuyển sang câu sau</strong>
              </div>
            </div>

            <div class="voice-command-row">
              <div class="voice-col-speech">
                <span class="voice-pill">"Quay lại"</span>
                <span class="voice-pill">"Lùi lại"</span>
                <span class="voice-pill">"Câu trước"</span>
              </div>
              <div class="voice-col-action">
                <i class="fa-solid fa-arrow-right"></i> <strong>Quay về câu trước</strong>
              </div>
            </div>

            <div class="voice-command-row">
              <div class="voice-col-speech">
                <span class="voice-pill">"Câu 15"</span>
                <span class="voice-pill">"Chuyển câu 8"</span>
              </div>
              <div class="voice-col-action">
                <i class="fa-solid fa-arrow-right"></i> <strong>Nhảy nhanh đến câu chỉ định</strong>
              </div>
            </div>

            <div class="voice-command-row">
              <div class="voice-col-speech">
                <span class="voice-pill">"Cắm cờ"</span>
                <span class="voice-pill">"Đánh dấu"</span>
              </div>
              <div class="voice-col-action">
                <i class="fa-solid fa-arrow-right"></i> <strong>Cắm cờ câu hỏi khó (F)</strong>
              </div>
            </div>

            <div class="voice-command-row">
              <div class="voice-col-speech">
                <span class="voice-pill">"Nộp bài"</span>
                <span class="voice-pill">"Chấm điểm"</span>
              </div>
              <div class="voice-col-action">
                <i class="fa-solid fa-arrow-right"></i> <strong>Mở xác nhận nộp bài thi</strong>
              </div>
            </div>
          </div>
        </div>
        <div class="voice-modal-footer">
          <button class="btn btn-primary" onclick="VoiceController.closeGuide()">Đã hiểu, sẵn sàng thi!</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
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

    if (widget) {
      if (type === 'success') {
        widget.classList.add('highlight-success');
        setTimeout(() => widget.classList.remove('highlight-success'), 1200);
      }
    }
  }
};

// Auto initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  VoiceController.init();
});
