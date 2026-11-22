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
    this.renderSaHinh();
    this.renderStatsView();

    // Check if initial hash is set
    const hash = window.location.hash.replace('#', '');
    if (hash && ['home', 'exam', 'practice', 'sim', 'sahinh', 'signs', 'tips', 'stats'].includes(hash)) {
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
    } else if (viewName === 'sahinh') {
      const firstId = window.SA_HINH_DATA?.videos?.[0]?.id;
      const vid = this.activeSaHinhVideoId || firstId;
      if (vid) this.selectSaHinhVideo(vid, false);
    } else if (viewName === 'stats') {
      this.renderStatsView();
    }

    // Stop YouTube playback when leaving Sa hinh view
    if (viewName !== 'sahinh') {
      const iframe = document.getElementById('sahinh-video-iframe');
      if (iframe && iframe.src) {
        iframe.src = '';
      }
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
  // SA HINH B1 (SO TU DONG) VIEW
  // --------------------------------------------------------------------------
  activeSaHinhVideoId: null,
  activeSaHinhStepFilter: 'all',

  renderSaHinh() {
    const data = window.SA_HINH_DATA;
    if (!data) return;

    // 1. Overview & Quy dinh hien hanh
    const overviewEl = document.getElementById('sahinh-overview-container');
    if (overviewEl) {
      overviewEl.innerHTML = `
        <div class="sahinh-stats-row">
          <div class="sahinh-stat-pill">
            <i class="fa-solid fa-flag-checkered"></i>
            <div>
              <span>Số bài thi</span>
              <strong>${data.overview.totalSteps} bài liên hoàn</strong>
            </div>
          </div>
          <div class="sahinh-stat-pill">
            <i class="fa-regular fa-clock"></i>
            <div>
              <span>Thời gian tối đa</span>
              <strong>${data.overview.timeLimit}</strong>
            </div>
          </div>
          <div class="sahinh-stat-pill">
            <i class="fa-solid fa-award"></i>
            <div>
              <span>Điểm đạt tối thiểu</span>
              <strong>${data.overview.passingScore}</strong>
            </div>
          </div>
          <div class="sahinh-stat-pill">
            <i class="fa-solid fa-gauge-high"></i>
            <div>
              <span>Tốc độ tối đa</span>
              <strong>${data.overview.maxSpeed}</strong>
            </div>
          </div>
        </div>
        <div class="sahinh-note-banner">
          <i class="fa-solid fa-circle-info"></i>
          <div>${data.overview.note2025}</div>
        </div>
      `;
    }

    // 2. Video Playlist
    const playlistEl = document.getElementById('sahinh-video-playlist');
    if (playlistEl) {
      if (!this.activeSaHinhVideoId && data.videos.length > 0) {
        this.activeSaHinhVideoId = data.videos[0].id;
      }
      playlistEl.innerHTML = data.videos.map(v => `
        <div class="sahinh-playlist-item ${v.id === this.activeSaHinhVideoId ? 'active' : ''}"
             data-video-id="${v.id}"
             onclick="App.selectSaHinhVideo('${v.id}', false)">
          <div class="sahinh-thumb-wrap">
            <img src="https://i.ytimg.com/vi/${v.id}/mqdefault.jpg" alt="${v.title}" loading="lazy" />
            <span class="sahinh-duration">${v.duration}</span>
          </div>
          <div class="sahinh-playlist-info">
            <span class="sahinh-video-tag">${v.tag}</span>
            <h5>${v.title}</h5>
            <div class="sahinh-video-stats">
              <span><i class="fa-solid fa-eye"></i> ${v.views}</span>
            </div>
          </div>
        </div>
      `).join('');
    }

    // 3. Interactive 11-Step Stepper
    const stepperEl = document.getElementById('sahinh-stepper-grid');
    if (stepperEl) {
      stepperEl.innerHTML = data.steps.map(s => `
        <button class="sahinh-step-btn risk-${s.riskLevel} ${this.activeSaHinhStepFilter === s.step ? 'active' : ''}"
                data-step-btn="${s.step}"
                onclick="App.filterSaHinhStep(${s.step})">
          <span class="step-num">${s.step}</span>
          <span class="step-name">${s.title}</span>
        </button>
      `).join('');
    }

    // 4. Emergency Alert Box
    const emergencyEl = document.getElementById('sahinh-emergency-container');
    if (emergencyEl && data.emergency) {
      const em = data.emergency;
      emergencyEl.innerHTML = `
        <div class="sahinh-emergency-card">
          <div class="sahinh-emergency-header">
            <div class="sahinh-emergency-title">
              <i class="fa-solid fa-triangle-exclamation"></i>
              <div>
                <h4>${em.title}</h4>
                <p>${em.description}</p>
              </div>
            </div>
            <span class="badge danger" style="font-size: 0.85rem; padding: 6px 12px;">${em.penalty}</span>
          </div>
          <ul class="sahinh-emergency-steps">
            ${em.steps.map(st => `<li>${st}</li>`).join('')}
          </ul>
          <div class="sahinh-emergency-warn">
            <i class="fa-solid fa-circle-exclamation"></i> ${em.warning}
          </div>
        </div>
      `;
    }

    // 5. Render 11 Step Cards
    this.renderSaHinhSteps();
  },

  renderSaHinhSteps() {
    const container = document.getElementById('sahinh-steps-container');
    const data = window.SA_HINH_DATA;
    if (!container || !data) return;

    const filter = this.activeSaHinhStepFilter;
    const stepsToShow = filter === 'all'
      ? data.steps
      : data.steps.filter(s => s.step === filter);

    const showAllBtn = document.getElementById('sahinh-show-all-btn');
    if (showAllBtn) {
      showAllBtn.classList.toggle('btn-primary', filter === 'all');
      showAllBtn.classList.toggle('btn-outline', filter !== 'all');
    }

    container.innerHTML = stepsToShow.map(s => {
      const clip = data.videos.find(v => v.id === s.videoId);
      const clipLabel = clip ? `${clip.tag} (${clip.views})` : 'Xem clip hướng dẫn';
      return `
        <article class="sahinh-step-card risk-${s.riskLevel}" id="sahinh-step-${s.step}">
          <div class="sahinh-step-card-header">
            <div class="sahinh-step-title-group">
              <div class="sahinh-step-badge">Bài ${s.step}</div>
              <div>
                <h4>${s.title}</h4>
                <p class="sahinh-step-summary">${s.summary}</p>
              </div>
            </div>
            <div class="sahinh-step-meta">
              <span class="sahinh-time-chip"><i class="fa-regular fa-clock"></i> ${s.timeLimit}</span>
              <span class="sahinh-risk-chip risk-${s.riskLevel}">${s.riskLabel}</span>
            </div>
          </div>

          <div class="sahinh-step-grid">
            <div class="sahinh-step-col">
              <h5><i class="fa-solid fa-shoe-prints" style="color: var(--primary);"></i> Các bước thực hiện (Xe số tự động B1)</h5>
              <ol class="sahinh-ol">
                ${s.steps.map(item => `<li>${item}</li>`).join('')}
              </ol>

              <div class="sahinh-tips-box">
                <h6><i class="fa-solid fa-lightbulb"></i> Mẹo căn chuẩn & Kinh nghiệm thực tế</h6>
                <ul>
                  ${s.tips.map(t => `<li>${t}</li>`).join('')}
                </ul>
              </div>
            </div>

            <div class="sahinh-step-col">
              <h5><i class="fa-solid fa-triangle-exclamation" style="color: var(--danger);"></i> Lỗi trừ điểm & Truất quyền thi</h5>
              <ul class="sahinh-penalty-list">
                ${s.penalties.map(p => `
                  <li class="penalty-${p.type}">
                    <span class="penalty-dot"></span>
                    <span>${p.text}</span>
                  </li>
                `).join('')}
              </ul>

              <div class="sahinh-clip-cta">
                <div>
                  <small>Video minh họa đoạn này:</small>
                  <strong>${clipLabel}</strong>
                </div>
                <button class="btn btn-primary" onclick="App.selectSaHinhVideo('${s.videoId}', true)">
                  <i class="fa-solid fa-play"></i> Xem Clip
                </button>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');
  },

  selectSaHinhVideo(videoId, scrollToPlayer = false) {
    const data = window.SA_HINH_DATA;
    if (!data) return;
    const video = data.videos.find(v => v.id === videoId) || data.videos[0];
    if (!video) return;

    this.activeSaHinhVideoId = video.id;

    const iframe = document.getElementById('sahinh-video-iframe');
    if (iframe) {
      const targetSrc = `https://www.youtube.com/embed/${video.id}?rel=0`;
      if (iframe.src !== targetSrc) {
        iframe.src = targetSrc;
      }
    }

    const extLink = document.getElementById('sahinh-yt-external-link');
    if (extLink) {
      extLink.href = `https://www.youtube.com/watch?v=${video.id}`;
    }

    const metaEl = document.getElementById('sahinh-active-video-meta');
    if (metaEl) {
      metaEl.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap;">
          <div>
            <span class="sahinh-video-tag">${video.tag}</span>
            <h4 style="margin-top: 6px; font-size: 1.05rem;">${video.title}</h4>
            <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 4px;">${video.description}</p>
          </div>
          <div class="sahinh-meta-badges">
            <span><i class="fa-solid fa-user-tie"></i> ${video.channel}</span>
            <span><i class="fa-solid fa-eye"></i> ${video.views}</span>
            <span><i class="fa-regular fa-clock"></i> ${video.duration}</span>
          </div>
        </div>
      `;
    }

    document.querySelectorAll('.sahinh-playlist-item').forEach(el => {
      el.classList.toggle('active', el.getAttribute('data-video-id') === video.id);
    });

    if (scrollToPlayer) {
      const stage = document.getElementById('sahinh-video-stage');
      if (stage) {
        stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  },

  filterSaHinhStep(stepFilter) {
    this.activeSaHinhStepFilter = stepFilter;

    document.querySelectorAll('.sahinh-step-btn').forEach(btn => {
      const val = parseInt(btn.getAttribute('data-step-btn'), 10);
      btn.classList.toggle('active', val === stepFilter);
    });

    this.renderSaHinhSteps();

    if (stepFilter !== 'all') {
      const card = document.getElementById(`sahinh-step-${stepFilter}`);
      if (card) {
        card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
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
