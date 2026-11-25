// ==========================================================================
// MODULE ON LUYEN THEO CHU DE & DIEM LIET - PRACTICE ENGINE
// ==========================================================================

const PracticeEngine = {
  activeQuestions: [],
  currentIndex: 0,
  currentFilter: 'all',
  instantFeedback: true,
  userSelectedOption: null,

  init() {
    this.bindEvents();
  },

  bindEvents() {
    // Keyboard navigation in practice mode
    window.addEventListener('keydown', (e) => {
      if (window.App.currentView !== 'practice') return;
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

      if (['1', '2', '3', '4'].includes(e.key)) {
        const num = parseInt(e.key);
        const curQ = this.activeQuestions[this.currentIndex];
        if (curQ && num <= curQ.options.length) {
          this.selectOption(num);
        }
      } else if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        this.prev();
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        this.next();
      } else if (e.key.toLowerCase() === 's') {
        this.toggleCurrentBookmark();
      }
    });

    const filterSelect = document.getElementById('practice-filter-select');
    if (filterSelect) {
      filterSelect.addEventListener('change', (e) => {
        this.setFilter(e.target.value);
      });
    }

    const searchInput = document.getElementById('practice-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.search(e.target.value);
      });
    }

    const instantToggle = document.getElementById('instant-feedback-toggle');
    if (instantToggle) {
      instantToggle.addEventListener('change', (e) => {
        this.instantFeedback = e.target.checked;
        this.renderCurrentQuestion();
      });
    }
  },

  setFilter(filterType) {
    this.currentFilter = filterType;
    const all = window.GPLX_QUESTIONS || [];
    let list = [];

    if (filterType === 'all') {
      list = [...all];
    } else if (filterType === 'critical') {
      list = all.filter(q => q.is_critical);
    } else if (filterType.startsWith('ch')) {
      const chNum = parseInt(filterType.replace('ch', ''));
      list = all.filter(q => q.chapter === chNum);
    } else if (filterType === 'mistakes') {
      const mistakes = window.App.getMistakes();
      list = all.filter(q => mistakes.includes(q.id));
    } else if (filterType === 'bookmarks') {
      const bookmarks = window.App.getBookmarks();
      list = all.filter(q => bookmarks.includes(q.id));
    }

    this.activeQuestions = list;
    this.currentIndex = 0;
    this.userSelectedOption = null;

    // Update filter select element if changed programmatically
    const filterSelect = document.getElementById('practice-filter-select');
    if (filterSelect && filterSelect.value !== filterType) {
      filterSelect.value = filterType;
    }

    this.renderCurrentQuestion();
    this.renderQuestionJumpSelect();
  },

  search(keyword) {
    const term = (keyword || '').trim().toLowerCase();
    const all = window.GPLX_QUESTIONS || [];

    if (!term) {
      this.setFilter(this.currentFilter);
      return;
    }

    this.activeQuestions = all.filter(q => 
      q.id.toString() === term ||
      q.question.toLowerCase().includes(term) ||
      q.explanation.toLowerCase().includes(term)
    );

    this.currentIndex = 0;
    this.userSelectedOption = null;
    this.renderCurrentQuestion();
    this.renderQuestionJumpSelect();
  },

  renderQuestionJumpSelect() {
    const jumpSelect = document.getElementById('practice-jump-select');
    if (!jumpSelect) return;

    if (this.activeQuestions.length === 0) {
      jumpSelect.innerHTML = `<option>Không có câu hỏi</option>`;
      return;
    }

    jumpSelect.innerHTML = this.activeQuestions.map((q, idx) => {
      const crit = q.is_critical ? ' [ĐIỂM LIỆT]' : '';
      return `<option value="${idx}">Câu ${idx + 1} (Số ${q.id})${crit}</option>`;
    }).join('');

    jumpSelect.value = this.currentIndex;
  },

  renderCurrentQuestion() {
    const container = document.getElementById('practice-question-panel');
    const emptyState = document.getElementById('practice-empty-state');
    
    if (this.activeQuestions.length === 0) {
      if (container) container.style.display = 'none';
      if (emptyState) emptyState.style.display = 'block';
      return;
    }

    if (container) container.style.display = 'flex';
    if (emptyState) emptyState.style.display = 'none';

    const q = this.activeQuestions[this.currentIndex];
    const total = this.activeQuestions.length;

    // Header counter & Chapter title
    document.getElementById('practice-q-counter').innerText = `Câu ${this.currentIndex + 1} / ${total} (Mã số: ${q.id})`;
    document.getElementById('practice-q-chapter').innerText = `Chương ${q.chapter}: ${q.chapter_name}`;

    // Critical badge
    const critBadge = document.getElementById('practice-q-crit-badge');
    if (q.is_critical) {
      critBadge.style.display = 'inline-flex';
    } else {
      critBadge.style.display = 'none';
    }

    // Bookmark star state
    const isBookmarked = window.App.isBookmarked(q.id);
    const starBtn = document.getElementById('practice-star-btn');
    if (isBookmarked) {
      starBtn.classList.add('btn-warning');
      starBtn.classList.remove('btn-outline');
      starBtn.innerHTML = `<i class="fa-solid fa-star"></i> Đã lưu`;
    } else {
      starBtn.classList.remove('btn-warning');
      starBtn.classList.add('btn-outline');
      starBtn.innerHTML = `<i class="fa-regular fa-star"></i> Lưu câu (S)`;
    }

    // Question text
    document.getElementById('practice-q-text').innerText = `${q.id}. ${q.question}`;

    // Image
    const imgBox = document.getElementById('practice-q-image-box');
    const imgEl = document.getElementById('practice-q-img');
    if (q.image) {
      imgEl.src = q.image;
      imgBox.style.display = 'block';
      imgBox.onclick = () => window.App.openLightbox(q.image);
    } else {
      imgBox.style.display = 'none';
    }

    // Options
    const optContainer = document.getElementById('practice-options-list');
    const userAns = this.userSelectedOption;
    const showFeedback = this.instantFeedback && userAns !== null;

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
        <div class="option-item ${optClass}" onclick="PracticeEngine.selectOption(${optNum})">
          <div class="option-key">${optNum}</div>
          <div class="option-text">${optText}</div>
        </div>
      `;
    }).join('');

    // Explanation Box
    const expBox = document.getElementById('practice-explanation-box');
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

    // Navigation buttons
    document.getElementById('practice-prev-btn').disabled = this.currentIndex === 0;
    document.getElementById('practice-next-btn').disabled = this.currentIndex === total - 1;

    // Sync jump select
    const jumpSelect = document.getElementById('practice-jump-select');
    if (jumpSelect) jumpSelect.value = this.currentIndex;
  },

  selectOption(optNumber) {
    this.userSelectedOption = optNumber;
    const q = this.activeQuestions[this.currentIndex];
    const isCorrect = optNumber === q.correct_option;

    // Record question in app progress
    window.App.recordQuestionResult(q.id, isCorrect);

    this.renderCurrentQuestion();
  },

  next() {
    if (this.currentIndex < this.activeQuestions.length - 1) {
      this.currentIndex++;
      this.userSelectedOption = null;
      this.renderCurrentQuestion();
    }
  },

  prev() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      this.userSelectedOption = null;
      this.renderCurrentQuestion();
    }
  },

  jumpToIndex(idx) {
    if (idx >= 0 && idx < this.activeQuestions.length) {
      this.currentIndex = idx;
      this.userSelectedOption = null;
      this.renderCurrentQuestion();
    }
  },

  toggleCurrentBookmark() {
    const q = this.activeQuestions[this.currentIndex];
    if (!q) return;

    window.App.toggleBookmark(q.id);
    this.renderCurrentQuestion();
  }
};

window.PracticeEngine = PracticeEngine;
