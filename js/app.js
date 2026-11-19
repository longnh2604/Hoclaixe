// ==========================================================================
// HE THONG ON THI SAT HACH GPLX HANG B1 - MAIN CONTROLLER (APP.JS)
// ==========================================================================

const App = {
  currentView: 'home',
  theme: 'light',
  
  // Storage Keys
  STORAGE_THEME: 'gplx_b1_theme',
  STORAGE_PROGRESS: 'gplx_b1_progress',
  STORAGE_MISTAKES: 'gplx_b1_mistakes',
  STORAGE_BOOKMARKS: 'gplx_b1_bookmarks',
  STORAGE_HISTORY: 'gplx_b1_history',

  init() {
    this.initTheme();
    this.bindNavigation();
    this.bindGlobalEvents();
    
    // Submodule Inits
    window.ExamEngine.init();
    window.PracticeEngine.init();

    this.renderDashboard();
    this.renderSignsCatalog('all');
    this.renderTips();
    this.renderStatsView();

    // Check if initial hash is set
    const hash = window.location.hash.replace('#', '');
    if (hash && ['home', 'exam', 'practice', 'sim', 'signs', 'tips', 'stats'].includes(hash)) {
      this.switchView(hash);
    } else {
      this.switchView('home');
    }
  },

  // --------------------------------------------------------------------------
  // THEME MANAGEMENT
  // --------------------------------------------------------------------------
  initTheme() {
    const savedTheme = localStorage.getItem(this.STORAGE_THEME) || 'light';
    this.setTheme(savedTheme);

    const toggleBtn = document.getElementById('theme-toggle-btn');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const nextTheme = this.theme === 'light' ? 'dark' : 'light';
        this.setTheme(nextTheme);
      });
    }
  },

  setTheme(theme) {
    this.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(this.STORAGE_THEME, theme);

    const toggleBtn = document.getElementById('theme-toggle-btn');
    if (toggleBtn) {
      toggleBtn.innerHTML = theme === 'dark' 
        ? '<i class="fa-solid fa-sun"></i>' 
        : '<i class="fa-solid fa-moon"></i>';
    }
  },

  // --------------------------------------------------------------------------
  // NAVIGATION & VIEW SWITCHING
  // --------------------------------------------------------------------------
  bindNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn, [data-view-target]');
    navButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const target = btn.getAttribute('data-view-target') || btn.getAttribute('data-view');
        if (target) {
          this.switchView(target);
        }
      });
    });

    // Logo click returns home
    const logoEl = document.querySelector('.logo-area');
    if (logoEl) {
      logoEl.addEventListener('click', () => this.switchView('home'));
    }
  },

  switchView(viewName) {
    this.currentView = viewName;
    window.location.hash = viewName;

    // Hide all view sections
    document.querySelectorAll('.view-section').forEach(sec => {
      sec.classList.remove('active');
    });

    // Show target section
    const targetSection = document.getElementById(`view-${viewName}`);
    if (targetSection) {
      targetSection.classList.add('active');
    }

    // Update nav button active states
    document.querySelectorAll('.nav-btn').forEach(btn => {
      const v = btn.getAttribute('data-view-target');
      if (v === viewName || (viewName.startsWith('exam') && v === 'exam')) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Mo phong sa hinh 3D: chi chay vong render khi dang mo tab
    if (viewName === 'sim') window.SimEngine.show();
    else if (window.SimEngine) window.SimEngine.hide();

    // View specific refresh
    if (viewName === 'home') {
      this.renderDashboard();
    } else if (viewName === 'exam') {
      window.ExamEngine.renderExamList();
    } else if (viewName === 'practice') {
      window.PracticeEngine.setFilter(window.PracticeEngine.currentFilter || 'all');
    } else if (viewName === 'stats') {
      this.renderStatsView();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  // --------------------------------------------------------------------------
  // LOCAL STORAGE & DATA TRACKING
  // --------------------------------------------------------------------------
  getProgress() {
    try {
      return JSON.parse(localStorage.getItem(this.STORAGE_PROGRESS)) || {};
    } catch {
      return {};
    }
  },

  getMistakes() {
    try {
      return JSON.parse(localStorage.getItem(this.STORAGE_MISTAKES)) || [];
    } catch {
      return [];
    }
  },

  getBookmarks() {
    try {
      return JSON.parse(localStorage.getItem(this.STORAGE_BOOKMARKS)) || [];
    } catch {
      return [];
    }
  },

  getHistory() {
    try {
      return JSON.parse(localStorage.getItem(this.STORAGE_HISTORY)) || [];
    } catch {
      return [];
    }
  },

  recordQuestionResult(questionId, isCorrect) {
    const progress = this.getProgress();
    progress[questionId] = {
      answeredAt: Date.now(),
      isCorrect: isCorrect
    };
    localStorage.setItem(this.STORAGE_PROGRESS, JSON.stringify(progress));

    // Handle mistakes list
    let mistakes = this.getMistakes();
    if (!isCorrect) {
      if (!mistakes.includes(questionId)) {
        mistakes.push(questionId);
      }
    } else {
      // Remove from mistakes if corrected
      mistakes = mistakes.filter(id => id !== questionId);
    }
    localStorage.setItem(this.STORAGE_MISTAKES, JSON.stringify(mistakes));
  },

  toggleBookmark(questionId) {
    let bookmarks = this.getBookmarks();
    if (bookmarks.includes(questionId)) {
      bookmarks = bookmarks.filter(id => id !== questionId);
    } else {
      bookmarks.push(questionId);
    }
    localStorage.setItem(this.STORAGE_BOOKMARKS, JSON.stringify(bookmarks));
  },

  isBookmarked(questionId) {
    return this.getBookmarks().includes(questionId);
  },

  saveExamHistory(result) {
    const history = this.getHistory();
    history.unshift({
      examId: result.examId,
      title: result.title,
      score: result.score,
      total: result.total,
      passed: result.passed,
      criticalFailed: result.criticalFailed,
      timeSpent: result.timeSpent,
      timestamp: result.timestamp
    });
    // Keep max 50 recent exams
    if (history.length > 50) history.pop();
    localStorage.setItem(this.STORAGE_HISTORY, JSON.stringify(history));
  },

  resetAllData() {
    if (confirm('Bạn có chắc chắn muốn ĐẶT LẠI toàn bộ tiến độ học tập, câu sai và lịch sử thi thử không? Dữ liệu không thể khôi phục.')) {
      localStorage.removeItem(this.STORAGE_PROGRESS);
      localStorage.removeItem(this.STORAGE_MISTAKES);
      localStorage.removeItem(this.STORAGE_BOOKMARKS);
      localStorage.removeItem(this.STORAGE_HISTORY);
      alert('Đã xóa dữ liệu thành công!');
      this.renderDashboard();
      this.renderStatsView();
      window.ExamEngine.renderExamList();
    }
  },

  // --------------------------------------------------------------------------
  // DASHBOARD RENDERING
  // --------------------------------------------------------------------------
  renderDashboard() {
    const progress = this.getProgress();
    const mistakes = this.getMistakes();
    const bookmarks = this.getBookmarks();
    const history = this.getHistory();
    const all = window.GPLX_QUESTIONS || [];

    const totalQuestions = all.length;
    const answeredCount = Object.keys(progress).length;
    const correctCount = Object.values(progress).filter(p => p.isCorrect).length;

    // Critical progress
    const criticals = all.filter(q => q.is_critical);
    const criticalAnswered = criticals.filter(q => progress[q.id] && progress[q.id].isCorrect).length;

    // Exam pass rate
    const examsTaken = history.length;
    const examsPassed = history.filter(h => h.passed).length;
    const passRate = examsTaken > 0 ? Math.round((examsPassed / examsTaken) * 100) : 0;

    // Update UI elements
    const statAnswered = document.getElementById('dash-stat-answered');
    if (statAnswered) statAnswered.innerText = `${answeredCount} / ${totalQuestions}`;

    const statCrit = document.getElementById('dash-stat-crit');
    if (statCrit) statCrit.innerText = `${criticalAnswered} / ${criticals.length}`;

    const statMistakes = document.getElementById('dash-stat-mistakes');
    if (statMistakes) statMistakes.innerText = `${mistakes.length} câu`;

    const statPassRate = document.getElementById('dash-stat-pass-rate');
    if (statPassRate) statPassRate.innerText = `${passRate}% (${examsPassed}/${examsTaken})`;
  },

  // --------------------------------------------------------------------------
  // TRAFFIC SIGNS CATALOG
  // --------------------------------------------------------------------------
  renderSignsCatalog(category = 'all', keyword = '') {
    const container = document.getElementById('signs-catalog-grid');
    if (!container) return;

    let signs = window.TRAFFIC_SIGNS || [];
    
    if (category !== 'all') {
      signs = signs.filter(s => s.category === category);
    }

    if (keyword) {
      const kw = keyword.toLowerCase().trim();
      signs = signs.filter(s => 
        s.code.toLowerCase().includes(kw) || 
        s.name.toLowerCase().includes(kw) || 
        s.description.toLowerCase().includes(kw)
      );
    }

    if (signs.length === 0) {
      container.innerHTML = `<div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-muted);">Không tìm thấy biển báo phù hợp</div>`;
      return;
    }

    container.innerHTML = signs.map(sign => `
      <div class="sign-card">
        <div class="sign-real-img-wrap" onclick="window.App.openLightbox('${sign.image}')" title="Nhấp vào để phóng to hình ảnh">
          <img src="${sign.image}" alt="${sign.name}" class="sign-real-img" loading="lazy" />
        </div>
        <span class="sign-code">${sign.code}</span>
        <h4>${sign.name}</h4>
        <p class="sign-desc">${sign.description}</p>
        <div class="sign-tip-badge">
          <strong>💡 Mẹo nhớ:</strong> ${sign.tips}
        </div>
      </div>
    `).join('');
  },

  filterSigns(category) {
    document.querySelectorAll('.sign-tab-btn').forEach(btn => {
      if (btn.getAttribute('data-cat') === category) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    const searchVal = document.getElementById('signs-search-input')?.value || '';
    this.renderSignsCatalog(category, searchVal);
  },

  // --------------------------------------------------------------------------
  // TIPS RENDERING
  // --------------------------------------------------------------------------
  renderTips() {
    const container = document.getElementById('tips-grid-container');
    if (!container) return;

    const tips = window.GPLX_TIPS || [];
    container.innerHTML = tips.map(tip => `
      <div class="tip-card">
        <div class="tip-card-header">
          <div class="tip-icon" style="background-color: ${tip.color};">
            <i class="fa-solid ${tip.icon}"></i>
          </div>
          <div>
            <span style="font-size: 0.75rem; text-transform: uppercase; font-weight: 700; color: ${tip.color};">${tip.category}</span>
            <h3>${tip.title}</h3>
          </div>
        </div>
        <div class="tip-card-content">
          ${tip.content}
        </div>
      </div>
    `).join('');
  },

  // --------------------------------------------------------------------------
  // STATS & HISTORY VIEW
  // --------------------------------------------------------------------------
  renderStatsView() {
    const tableBody = document.getElementById('stats-history-tbody');
    if (!tableBody) return;

    const history = this.getHistory();
    if (history.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 24px; color: var(--text-muted);">Chưa có lịch sử thi thử nào. Hãy làm thử một đề thi sát hạch!</td></tr>`;
      return;
    }

    tableBody.innerHTML = history.map((item, idx) => {
      const mins = Math.floor(item.timeSpent / 60);
      const secs = item.timeSpent % 60;
      const dateStr = new Date(item.timestamp).toLocaleString('vi-VN');

      let resultBadge = item.passed 
        ? `<span class="exam-badge passed"><i class="fa-solid fa-check"></i> ĐẠT</span>` 
        : `<span class="exam-badge failed"><i class="fa-solid fa-xmark"></i> KHÔNG ĐẠT</span>`;

      if (item.criticalFailed) {
        resultBadge += ` <span style="font-size: 0.7rem; color: var(--danger); font-weight: bold;">(Sai câu liệt)</span>`;
      }

      return `
        <tr style="border-bottom: 1px solid var(--border-color);">
          <td style="padding: 12px 14px; font-weight: 600;">${idx + 1}</td>
          <td style="padding: 12px 14px; font-weight: 600;">${item.title}</td>
          <td style="padding: 12px 14px; font-weight: 800; font-size: 1.05rem; color: ${item.passed ? 'var(--success)' : 'var(--danger)'};">${item.score} / ${item.total}</td>
          <td style="padding: 12px 14px;">${resultBadge}</td>
          <td style="padding: 12px 14px; color: var(--text-muted); font-size: 0.88rem;">${mins}m ${secs}s</td>
          <td style="padding: 12px 14px; color: var(--text-muted); font-size: 0.88rem;">${dateStr}</td>
        </tr>
      `;
    }).join('');
  },

  // --------------------------------------------------------------------------
  // LIGHTBOX MODAL (ZOOM IMAGE)
  // --------------------------------------------------------------------------
  openLightbox(src) {
    const modal = document.getElementById('app-lightbox-modal');
    const img = document.getElementById('app-lightbox-img');
    if (modal && img) {
      img.src = src;
      modal.classList.add('active');
    }
  },

  closeLightbox() {
    const modal = document.getElementById('app-lightbox-modal');
    if (modal) {
      modal.classList.remove('active');
    }
  },

  bindGlobalEvents() {
    // Close lightbox on click outside or Esc
    const modal = document.getElementById('app-lightbox-modal');
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.classList.contains('lightbox-close-btn')) {
          this.closeLightbox();
        }
      });
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closeLightbox();
      }
    });

    // Traffic signs search
    const signsSearch = document.getElementById('signs-search-input');
    if (signsSearch) {
      signsSearch.addEventListener('input', (e) => {
        const activeTab = document.querySelector('.sign-tab-btn.active')?.getAttribute('data-cat') || 'all';
        this.renderSignsCatalog(activeTab, e.target.value);
      });
    }
  }
};

window.App = App;

// Start application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.App.init();
});
