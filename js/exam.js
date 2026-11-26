// ==========================================================================
// MODULE THI THU SAT HACH GPLX HANG B1 - EXAM ENGINE
// ==========================================================================

const ExamEngine = {
  activeExam: null,
  timerInterval: null,
  examResults: null,
  instantFeedback: false,
  STORAGE_INSTANT_KEY: 'gplx_b1_exam_instant_feedback',

  init() {
    this.instantFeedback = localStorage.getItem(this.STORAGE_INSTANT_KEY) === 'true';
    this.renderExamList();
    this.bindEvents();
    this.syncInstantToggleUI();
  },

  setInstantFeedback(enabled) {
    this.instantFeedback = !!enabled;
    localStorage.setItem(this.STORAGE_INSTANT_KEY, this.instantFeedback ? 'true' : 'false');
    this.syncInstantToggleUI();
    if (this.activeExam && window.App.currentView === 'exam-active') {
      this.renderActiveQuestion();
    }
  },

  syncInstantToggleUI() {
    const listToggle = document.getElementById('exam-list-instant-toggle');
    const activeToggle = document.getElementById('exam-active-instant-toggle');
    if (listToggle) listToggle.checked = this.instantFeedback;
    if (activeToggle) activeToggle.checked = this.instantFeedback;
  },

  bindEvents() {
    const listToggle = document.getElementById('exam-list-instant-toggle');
    if (listToggle) {
      listToggle.addEventListener('change', (e) => {
        this.setInstantFeedback(e.target.checked);
      });
    }

    const activeToggle = document.getElementById('exam-active-instant-toggle');
    if (activeToggle) {
      activeToggle.addEventListener('change', (e) => {
        this.setInstantFeedback(e.target.checked);
      });
    }

    // Keyboard navigation during exam
    window.addEventListener('keydown', (e) => {
      if (!this.activeExam || window.App.currentView !== 'exam-active') return;

      // Number keys 1, 2, 3, 4
      if (['1', '2', '3', '4'].includes(e.key)) {
        const optNum = parseInt(e.key);
        const curQ = this.activeExam.questions[this.activeExam.currentIdx];
        if (curQ && optNum <= curQ.options.length) {
          this.selectOption(optNum);
        }
      }
      // Left / A: Previous
      else if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        this.prevQuestion();
      }
      // Right / D: Next
      else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        this.nextQuestion();
      }
      // F / Space: Flag question
      else if (e.key.toLowerCase() === 'f') {
        this.toggleFlag(this.activeExam.currentIdx);
      }
      // Enter: Submit with confirmation
      else if (e.key === 'Enter' && e.ctrlKey) {
        this.confirmSubmit();
      }
    });
  },

  renderExamList() {
    const listEl = document.getElementById('exam-list-grid');
    if (!listEl) return;

    const history = window.App.getHistory();
    const exams = window.PREBUILT_EXAMS || [];

    const latestCritical = history.filter(h => h.examId === 'critical-all').sort((a, b) => b.timestamp - a.timestamp)[0];
    const totalCrits = (window.GPLX_QUESTIONS || []).filter(q => q.is_critical).length || 60;
    let critStatusBadge = `<span class="exam-badge" style="background: #ef4444; color: #fff;">Bắt buộc 100%</span>`;
    let critFooterInfo = `<i class="fa-regular fa-clock"></i> 40 phút (${totalCrits} câu)`;
    if (latestCritical) {
      critStatusBadge = latestCritical.passed
        ? `<span class="exam-badge passed"><i class="fa-solid fa-check"></i> ĐẠT (${latestCritical.score}/${latestCritical.total})</span>`
        : `<span class="exam-badge failed"><i class="fa-solid fa-xmark"></i> CHƯA ĐẠT (${latestCritical.score}/${latestCritical.total})</span>`;
      critFooterInfo = `<span style="font-size: 0.78rem;">Thi ngày: ${new Date(latestCritical.timestamp).toLocaleDateString('vi-VN')}</span>`;
    }

    let html = `
      <!-- Nút tạo đề thi ngẫu nhiên -->
      <div class="exam-card" style="border: 2px dashed var(--primary); background: var(--primary-light); cursor: pointer;" onclick="ExamEngine.startRandomExam()">
        <div class="exam-card-header">
          <h4 style="color: var(--primary);"><i class="fa-solid fa-shuffle"></i> Đề Thi Ngẫu Nhiên</h4>
          <span class="exam-badge" style="background: var(--primary); color: #fff;">B1 Vô hạn</span>
        </div>
        <div class="exam-card-body">
          <p>Sinh đề ngẫu nhiên theo ma trận chuẩn sát hạch 30 câu của Bộ GTVT. Thử thách kiến thức toàn diện!</p>
        </div>
        <div class="exam-card-footer">
          <span><i class="fa-regular fa-clock"></i> 20 phút</span>
          <span class="btn btn-primary" style="padding: 6px 14px; font-size: 0.85rem;"><i class="fa-solid fa-play"></i> Bắt đầu</span>
        </div>
      </div>

      <!-- Phần thi tổng hợp tất cả 60 câu điểm liệt -->
      <div class="exam-card" style="border: 2px dashed #ef4444; background: var(--danger-light); cursor: pointer;" onclick="ExamEngine.startCriticalExam()">
        <div class="exam-card-header">
          <h4 style="color: #dc2626;"><i class="fa-solid fa-triangle-exclamation"></i> Tổng Hợp ${totalCrits} Câu Điểm Liệt</h4>
          ${critStatusBadge}
        </div>
        <div class="exam-card-body">
          <p>Thi thử trọn bộ <strong>${totalCrits} câu hỏi điểm liệt</strong> kèm mẹo ghi nhớ chi tiết cho từng câu. Yêu cầu đúng ${totalCrits}/${totalCrits}!</p>
        </div>
        <div class="exam-card-footer">
          <span>${critFooterInfo}</span>
          <span class="btn btn-danger" style="padding: 6px 14px; font-size: 0.85rem;"><i class="fa-solid fa-play"></i> Thi ngay</span>
        </div>
      </div>
    `;

    exams.forEach(exam => {
      // Find latest result for this exam
      const latest = history.filter(h => h.examId === exam.id).sort((a, b) => b.timestamp - a.timestamp)[0];
      let statusBadge = `<span class="exam-badge unattempted">Chưa thi</span>`;
      let scoreInfo = `<i class="fa-regular fa-clock"></i> 20 phút (30 câu)`;

      if (latest) {
        if (latest.passed) {
          statusBadge = `<span class="exam-badge passed"><i class="fa-solid fa-check"></i> ĐẠT (${latest.score}/30)</span>`;
        } else {
          statusBadge = `<span class="exam-badge failed"><i class="fa-solid fa-xmark"></i> KHÔNG ĐẠT (${latest.score}/30)</span>`;
        }
        scoreInfo = `<span style="font-size: 0.78rem;">Thi ngày: ${new Date(latest.timestamp).toLocaleDateString('vi-VN')}</span>`;
      }

      html += `
        <div class="exam-card" onclick="ExamEngine.startExam(${exam.id})">
          <div class="exam-card-header">
            <h4>${exam.title}</h4>
            ${statusBadge}
          </div>
          <div class="exam-card-body">
            <p>${exam.description}</p>
          </div>
          <div class="exam-card-footer">
            <span>${scoreInfo}</span>
            <span style="font-weight: 700; color: var(--primary);"><i class="fa-solid fa-angle-right"></i></span>
          </div>
        </div>
      `;
    });

    listEl.innerHTML = html;
  },

  startExam(examId) {
    const examDef = window.PREBUILT_EXAMS.find(e => e.id === examId);
    if (!examDef) return;

    // Get question objects from IDs
    const questions = examDef.questionIds.map(id => window.GPLX_QUESTIONS.find(q => q.id === id)).filter(Boolean);

    this.initExamSession({
      id: examDef.id,
      title: examDef.title,
      description: examDef.description,
      questions: questions,
      isRandom: false
    });
  },

  startRandomExam() {
    const questions = this.generateRandomExamQuestions();
    this.initExamSession({
      id: 'random-' + Date.now(),
      title: 'Đề Sát Hạch Ngẫu Nhiên',
      description: 'Đề thi tạo ngẫu nhiên theo ma trận B1 (30 câu, 20 phút, 27/30 đạt)',
      questions: questions,
      isRandom: true
    });
  },

  startCriticalExam() {
    const questions = (window.GPLX_QUESTIONS || [])
      .filter(q => q.is_critical)
      .sort((a, b) => a.id - b.id);
    if (!questions.length) return;

    this.initExamSession({
      id: 'critical-all',
      title: `Đề Tổng Hợp ${questions.length} Câu Điểm Liệt`,
      description: `Tổng hợp toàn bộ ${questions.length} câu hỏi điểm liệt kèm mẹo ghi nhớ (Đạt ${questions.length}/${questions.length})`,
      questions: questions,
      isRandom: false,
      totalSeconds: 40 * 60,
      passScore: questions.length
    });
  },

  generateRandomExamQuestions() {
    const all = window.GPLX_QUESTIONS;
    
    // Exact official B1 Matrix:
    // 1 câu điểm liệt
    // 8 câu Khái niệm & Quy tắc (Ch1, không tính câu liệt)
    // 1 câu Văn hóa đạo đức (Ch2)
    // 2 câu Kỹ thuật lái xe (Ch3, không tính câu liệt)
    // 2 câu Cấu tạo sửa chữa (Ch4)
    // 9 câu Biển báo (Ch5)
    // 7 câu Sa hình (Ch6)
    // Total = 1 + 8 + 1 + 2 + 2 + 9 + 7 = 30 câu!

    const criticalPool = all.filter(q => q.is_critical);
    const ch1Pool = all.filter(q => q.chapter === 1 && !q.is_critical);
    const ch2Pool = all.filter(q => q.chapter === 2 && !q.is_critical);
    const ch3Pool = all.filter(q => q.chapter === 3 && !q.is_critical);
    const ch4Pool = all.filter(q => q.chapter === 4);
    const ch5Pool = all.filter(q => q.chapter === 5);
    const ch6Pool = all.filter(q => q.chapter === 6);

    const pickRandom = (arr, count) => {
      const shuffled = [...arr].sort(() => 0.5 - Math.random());
      return shuffled.slice(0, count);
    };

    const selected = [
      ...pickRandom(criticalPool, 1),
      ...pickRandom(ch1Pool, 8),
      ...pickRandom(ch2Pool, 1),
      ...pickRandom(ch3Pool, 2),
      ...pickRandom(ch4Pool, 2),
      ...pickRandom(ch5Pool, 9),
      ...pickRandom(ch6Pool, 7)
    ];

    // Sort by id for clean natural order
    return selected.sort((a, b) => a.id - b.id);
  },

  initExamSession({ id, title, description, questions, isRandom, totalSeconds = 20 * 60, passScore = 27 }) {
    this.activeExam = {
      id,
      title,
      description,
      questions,
      isRandom,
      passScore,
      currentIdx: 0,
      answers: {},    // { [qIdx]: optionNumber (1..4) }
      flagged: {},    // { [qIdx]: boolean }
      totalSeconds,
      remainingSeconds: totalSeconds,
      startTime: Date.now()
    };

    const matrixTitleEl = document.getElementById('exam-matrix-title');
    if (matrixTitleEl) {
      matrixTitleEl.innerText = `Bảng câu hỏi (${questions.length} câu)`;
    }

    // Switch view
    window.App.switchView('exam-active');
    
    // Start countdown
    this.startTimer();
    
    // Render question & matrix
    this.syncInstantToggleUI();
    this.renderActiveQuestion();
    this.renderQuestionMatrix();
    if (window.VoiceController) window.VoiceController.updateButtonState();
  },

  startTimer() {
    if (this.timerInterval) clearInterval(this.timerInterval);

    const timerEl = document.getElementById('exam-timer');
    const renderTimer = () => {
      if (!this.activeExam || !timerEl) return;
      const mins = Math.floor(this.activeExam.remainingSeconds / 60);
      const secs = this.activeExam.remainingSeconds % 60;
      const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      timerEl.innerHTML = `<i class="fa-regular fa-clock"></i> ${formatted}`;
      if (this.activeExam.remainingSeconds <= 180) {
        timerEl.classList.add('warning');
      } else {
        timerEl.classList.remove('warning');
      }
    };

    renderTimer();

    this.timerInterval = setInterval(() => {
      if (!this.activeExam) {
        clearInterval(this.timerInterval);
        return;
      }

      this.activeExam.remainingSeconds--;
      renderTimer();

      if (this.activeExam.remainingSeconds <= 0) {
        clearInterval(this.timerInterval);
        alert('Hết giờ làm bài thi! Hệ thống sẽ tự động nộp bài.');
        this.submitExam();
      }
    }, 1000);
  },

  renderActiveQuestion() {
    const exam = this.activeExam;
    if (!exam) return;

    const q = exam.questions[exam.currentIdx];
    const total = exam.questions.length;

    // Header info
    document.getElementById('exam-active-title').innerText = exam.title;
    document.getElementById('exam-q-counter').innerText = `Câu ${exam.currentIdx + 1} / ${total}`;
    
    const critBadge = document.getElementById('exam-q-crit-badge');
    if (q.is_critical) {
      critBadge.style.display = 'inline-flex';
    } else {
      critBadge.style.display = 'none';
    }

    // Flag button state
    const flagBtn = document.getElementById('exam-flag-btn');
    if (exam.flagged[exam.currentIdx]) {
      flagBtn.classList.add('btn-danger');
      flagBtn.classList.remove('btn-outline');
      flagBtn.innerHTML = `<i class="fa-solid fa-flag"></i> Đã cắm cờ`;
    } else {
      flagBtn.classList.remove('btn-danger');
      flagBtn.classList.add('btn-outline');
      flagBtn.innerHTML = `<i class="fa-regular fa-flag"></i> Đặt cờ (F)`;
    }

    // Question text
    document.getElementById('exam-q-text').innerText = `${q.id}. ${q.question}`;

    // Question image
    const imgBox = document.getElementById('exam-q-image-box');
    const imgEl = document.getElementById('exam-q-img');
    if (q.image) {
      imgEl.src = q.image;
      imgBox.style.display = 'block';
      imgBox.onclick = () => window.App.openLightbox(q.image);
    } else {
      imgBox.style.display = 'none';
    }

    // Options
    const optContainer = document.getElementById('exam-options-list');
    const userAns = exam.answers[exam.currentIdx];
    const showFeedback = this.instantFeedback && userAns !== undefined;

    optContainer.innerHTML = q.options.map((optText, i) => {
      const optNum = i + 1;
      let optClass = '';

      if (showFeedback) {
        if (optNum === q.correct_option) {
          optClass = 'correct';
        } else if (optNum === userAns) {
          optClass = 'incorrect';
        }
      } else if (userAns === optNum) {
        optClass = 'selected';
      }

      return `
        <div class="option-item ${optClass}" onclick="ExamEngine.selectOption(${optNum})">
          <div class="option-key">${optNum}</div>
          <div class="option-text">${optText}</div>
        </div>
      `;
    }).join('');

    // Instant Explanation Box
    const expBox = document.getElementById('exam-explanation-box');
    if (expBox) {
      if (showFeedback) {
        const isCorrect = userAns === q.correct_option;
        const tipHtml = window.renderQuestionTipHtml ? window.renderQuestionTipHtml(q) : '';
        expBox.className = `explanation-box ${isCorrect ? 'correct' : 'incorrect'}`;
        expBox.style.display = 'block';
        expBox.innerHTML = `
          <h4>
            ${isCorrect
              ? '<i class="fa-solid fa-circle-check" style="color: var(--success);"></i> CHÍNH XÁC!'
              : '<i class="fa-solid fa-circle-xmark" style="color: var(--danger);"></i> CHƯA CHÍNH XÁC!'}
            (Đáp án đúng: Ý ${q.correct_option})
          </h4>
          <p>${q.explanation}</p>
          ${tipHtml}
        `;
      } else {
        expBox.style.display = 'none';
      }
    }

    // Previous / Next Buttons
    const prevBtn = document.getElementById('exam-prev-btn');
    const nextBtn = document.getElementById('exam-next-btn');
    prevBtn.disabled = exam.currentIdx === 0;
    nextBtn.disabled = exam.currentIdx === total - 1;

    this.updateMatrixHighlight();
  },

  renderQuestionMatrix() {
    const matrixEl = document.getElementById('exam-question-grid');
    if (!matrixEl || !this.activeExam) return;

    const exam = this.activeExam;
    matrixEl.innerHTML = exam.questions.map((q, idx) => {
      const isAnswered = exam.answers[idx] !== undefined;
      const isFlagged = !!exam.flagged[idx];
      const isActive = idx === exam.currentIdx;
      const isCrit = q.is_critical;

      let classes = ['q-grid-btn'];
      if (isActive) classes.push('active');
      if (isAnswered) {
        if (this.instantFeedback) {
          classes.push(exam.answers[idx] === q.correct_option ? 'correct' : 'wrong');
        } else {
          classes.push('answered');
        }
      }
      if (isFlagged) classes.push('flagged');
      if (isCrit) classes.push('is-crit');

      return `
        <button class="${classes.join(' ')}" onclick="ExamEngine.jumpToQuestion(${idx})">
          ${idx + 1}
        </button>
      `;
    }).join('');
  },

  updateMatrixHighlight() {
    this.renderQuestionMatrix();
  },

  selectOption(optNumber) {
    if (!this.activeExam) return;
    this.activeExam.answers[this.activeExam.currentIdx] = optNumber;
    this.renderActiveQuestion();
  },

  toggleFlag(idx) {
    if (!this.activeExam) return;
    this.activeExam.flagged[idx] = !this.activeExam.flagged[idx];
    this.renderActiveQuestion();
  },

  nextQuestion() {
    if (!this.activeExam) return;
    if (this.activeExam.currentIdx < this.activeExam.questions.length - 1) {
      this.activeExam.currentIdx++;
      this.renderActiveQuestion();
    }
  },

  prevQuestion() {
    if (!this.activeExam) return;
    if (this.activeExam.currentIdx > 0) {
      this.activeExam.currentIdx--;
      this.renderActiveQuestion();
    }
  },

  jumpToQuestion(idx) {
    if (!this.activeExam) return;
    this.activeExam.currentIdx = idx;
    this.renderActiveQuestion();
  },

  confirmSubmit() {
    const exam = this.activeExam;
    if (!exam) return;

    const answeredCount = Object.keys(exam.answers).length;
    const totalCount = exam.questions.length;
    const unAnswered = totalCount - answeredCount;

    let msg = `Bạn có chắc chắn muốn nộp bài thi?`;
    if (unAnswered > 0) {
      msg = `Bạn còn ${unAnswered} câu CHƯA TRẢ LỜI!\nBạn có chắc chắn muốn nộp bài thi ngay bây giờ?`;
    }

    if (confirm(msg)) {
      this.submitExam();
    }
  },

  submitExam() {
    if (this.timerInterval) clearInterval(this.timerInterval);

    const exam = this.activeExam;
    const timeSpent = exam.totalSeconds - exam.remainingSeconds;

    let correctCount = 0;
    let criticalFailed = false;
    let criticalFailedQuestions = [];

    const detailedQuestions = exam.questions.map((q, idx) => {
      const userAns = exam.answers[idx];
      const isCorrect = userAns === q.correct_option;
      
      if (isCorrect) {
        correctCount++;
        // Track overall progress in App
        window.App.recordQuestionResult(q.id, true);
      } else {
        // Track mistake in App
        window.App.recordQuestionResult(q.id, false);
        if (q.is_critical) {
          criticalFailed = true;
          criticalFailedQuestions.push(q.id);
        }
      }

      return {
        question: q,
        userAns,
        isCorrect
      };
    });

    // Pass rule for B1:
    // Normal exam: Score >= 27 / 30 AND NO CRITICAL QUESTIONS FAILED!
    // Critical exam: Score === total (60/60)
    const requiredScore = typeof exam.passScore === 'number' ? exam.passScore : 27;
    const passed = (correctCount >= requiredScore) && !criticalFailed;

    const result = {
      examId: exam.id,
      title: exam.title,
      timestamp: Date.now(),
      score: correctCount,
      total: exam.questions.length,
      passed,
      criticalFailed,
      criticalFailedQuestions,
      timeSpent,
      details: detailedQuestions
    };

    this.examResults = result;
    window.App.saveExamHistory(result);

    this.showResultScreen(result);
  },

  showResultScreen(result) {
    window.App.switchView('exam-result');

    const cardEl = document.getElementById('exam-result-card');
    const badgeEl = document.getElementById('exam-result-badge');
    const titleEl = document.getElementById('exam-result-title');
    const alertEl = document.getElementById('exam-result-alert');

    if (result.passed) {
      cardEl.className = 'result-card pass';
      badgeEl.className = 'result-badge-icon pass';
      badgeEl.innerHTML = `<i class="fa-solid fa-check"></i>`;
      titleEl.innerText = 'CHÚC MỪNG: BẠN ĐÃ THI ĐẠT!';
      alertEl.style.display = 'none';
    } else {
      cardEl.className = 'result-card fail';
      badgeEl.className = 'result-badge-icon fail';
      badgeEl.innerHTML = `<i class="fa-solid fa-xmark"></i>`;
      titleEl.innerText = 'KẾT QUẢ: BẠN CHƯA ĐẠT!';

      if (result.criticalFailed) {
        alertEl.style.display = 'flex';
        alertEl.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> BẠN ĐÃ LÀM SAI CÂU ĐIỂM LIỆT (Câu số ${result.criticalFailedQuestions.join(', ')})! Dù đủ điểm nhưng vẫn bị đánh trượt theo quy chế sát hạch.`;
      } else {
        alertEl.style.display = 'none';
      }
    }

    document.getElementById('res-score').innerText = `${result.score} / ${result.total}`;
    
    const mins = Math.floor(result.timeSpent / 60);
    const secs = result.timeSpent % 60;
    document.getElementById('res-time').innerText = `${mins}m ${secs}s`;
    document.getElementById('res-correct').innerText = result.score;
    document.getElementById('res-wrong').innerText = result.total - result.score;

    // Render detailed review list
    this.renderReviewList(result.details);
  },

  renderReviewList(details) {
    const container = document.getElementById('exam-review-questions-list');
    if (!container) return;

    container.innerHTML = details.map((item, idx) => {
      const q = item.question;
      const isCorrect = item.isCorrect;
      const userAns = item.userAns;

      const borderClass = isCorrect ? 'correct' : 'incorrect';
      const statusIcon = isCorrect 
        ? `<span style="color: var(--success); font-weight: 700;"><i class="fa-solid fa-check"></i> Đúng</span>` 
        : `<span style="color: var(--danger); font-weight: 700;"><i class="fa-solid fa-xmark"></i> Sai</span>`;

      const critBadge = q.is_critical 
        ? `<span class="badge-crit" style="background: var(--danger-light); color: var(--danger); font-weight: bold; padding: 2px 8px; border-radius: 99px; font-size: 0.75rem;">⚠️ CÂU ĐIỂM LIỆT</span>` 
        : '';

      const imgHtml = q.image ? `
        <div class="q-image-container" style="max-width: 450px; margin: 12px 0;" onclick="window.App.openLightbox('${q.image}')">
          <img src="${q.image}" alt="Hình minh họa" />
        </div>
      ` : '';

      const optionsHtml = q.options.map((opt, optIdx) => {
        const optNum = optIdx + 1;
        let optClass = '';
        if (optNum === q.correct_option) {
          optClass = 'correct';
        } else if (optNum === userAns) {
          optClass = 'incorrect';
        }

        return `
          <div class="option-item ${optClass}" style="cursor: default;">
            <div class="option-key">${optNum}</div>
            <div class="option-text">${opt}</div>
          </div>
        `;
      }).join('');

      return `
        <div class="feature-box" style="margin-bottom: 20px; border-left: 5px solid ${isCorrect ? 'var(--success)' : 'var(--danger)'};">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
            <h4 style="font-size: 1.05rem;">Câu ${idx + 1}: ${critBadge}</h4>
            <div>${statusIcon} (Bạn chọn: ${userAns ? 'Ý ' + userAns : 'Chưa chọn'} | Đáp án đúng: Ý ${q.correct_option})</div>
          </div>
          <p style="font-weight: 600; font-size: 1rem; margin-bottom: 12px;">${q.id}. ${q.question}</p>
          ${imgHtml}
          <div class="options-list" style="margin-bottom: 14px;">
            ${optionsHtml}
          </div>
          <div class="explanation-box ${borderClass}">
            <h4><i class="fa-solid fa-lightbulb"></i> Giải thích chi tiết:</h4>
            <p>${q.explanation}</p>
            ${window.renderQuestionTipHtml ? window.renderQuestionTipHtml(q) : ''}
          </div>
        </div>
      `;
    }).join('');
  }
};

window.ExamEngine = ExamEngine;
