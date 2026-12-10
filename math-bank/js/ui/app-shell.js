/* =========================================================
   js/ui/app-shell.js · 모바일 4탭 앱 셸 · 학년 지연 로더 연동 · 토스트 알림
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const UI = (MathBank.ui = MathBank.ui || {});

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  const TABS = [
    { id: 'builder', ico: '🖨️', label: '출제' },
    { id: 'grading', ico: '✅', label: '채점·오답' },
    { id: 'stats', ico: '📊', label: '통계' },
    { id: 'admin', ico: '🗂️', label: 'DB·연동' }
  ];

  let activeTab = 'builder';
  let loadingGrade = false;
  let toastTimer = null;

  function showToast(msg) {
    let el = document.getElementById('mb-toast-el');
    if (!el) {
      el = document.createElement('div');
      el.id = 'mb-toast-el';
      el.className = 'mb-toast';
      document.body.appendChild(el);
    }
    el.textContent = String(msg || '');
    el.style.display = 'block';
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.style.display = 'none';
    }, 2600);
  }

  UI.showToast = showToast;

  function navigateTo(tabId, opts) {
    activeTab = tabId || 'builder';
    if (opts && opts.openSheetId && UI.tabGrading && UI.tabGrading.openSheetForGrading) {
      UI.tabGrading.openSheetForGrading(opts.openSheetId);
    }
    renderApp();
  }

  UI.navigateTo = navigateTo;

  function ensureActiveGradeLoaded() {
    const child = MathBank.state.getActiveChild();
    const g = Number((child && child.grade) || 1);
    if (!MathBank.gradeLoader || MathBank.gradeLoader.isLoaded(g)) {
      return Promise.resolve();
    }
    loadingGrade = true;
    renderApp();
    return MathBank.gradeLoader.ensureGrade(g)
      .catch(function (err) {
        console.warn('학년 데이터 로드 오류:', err);
      })
      .finally(function () {
        loadingGrade = false;
        renderApp();
      });
  }

  function renderApp() {
    const root = document.getElementById('app-root');
    if (!root || !MathBank.state) return;

    const children = MathBank.state.getChildren();
    const child = MathBank.state.getActiveChild();
    const pendingSheets = MathBank.state.getSheetsForChild(child.id).filter(function (s) { return !s.gradedAt; }).length;
    const fctx = (MathBank.cloud && MathBank.cloud.getFamilyContext) ? MathBank.cloud.getFamilyContext() : { signedIn: false, familyId: 'local_guest' };
    const isCloud = !!(fctx.signedIn && fctx.familyId && fctx.familyId !== 'local_guest');

    const childPillsHTML = children.map(function (c) {
      const on = c.id === child.id;
      return (
        '<button type="button" class="mb-child-pill' + (on ? ' is-active' : '') + '" data-switch-child="' + c.id + '">' +
          '<span>' + esc(c.avatar || '🙂') + '</span>' +
          '<span>' + esc(c.name) + '</span>' +
          '<span class="cp-grade tnum">' + c.grade + '학년</span>' +
        '</button>'
      );
    }).join('');

    const navHTML = TABS.map(function (t) {
      const on = activeTab === t.id;
      const badge = (t.id === 'grading' && pendingSheets > 0)
        ? '<span class="mb-nav-badge tnum">' + pendingSheets + '</span>'
        : '';
      return (
        '<button type="button" class="mb-nav-tab' + (on ? ' is-active' : '') + '" data-nav-tab="' + t.id + '">' +
          badge +
          '<span class="nt-ico">' + t.ico + '</span>' +
          '<span>' + t.label + '</span>' +
        '</button>'
      );
    }).join('');

    root.innerHTML =
      '<div class="mb-app-shell">' +
        '<header class="mb-topbar">' +
          '<div class="mb-topbar-row">' +
            '<div class="mb-brand-title">' +
              '<span>📘 수학 학습지</span>' +
              '<span class="mb-brand-badge">1~3학년</span>' +
            '</div>' +
            '<div class="mb-top-actions">' +
              '<button type="button" class="mb-sync-pill' + (isCloud ? ' is-cloud' : '') + '" id="btn-open-family">' +
                (isCloud ? ('☁️ ' + esc(fctx.familyName || '동기화 중')) : '📱 로컬 모드') +
              '</button>' +
              '<button type="button" class="mb-icon-btn" id="btn-open-settings" aria-label="설정">⚙️</button>' +
            '</div>' +
          '</div>' +
          '<div class="mb-child-strip">' + childPillsHTML + '</div>' +
        '</header>' +
        '<main class="mb-main" id="mb-tab-mount"></main>' +
        '<nav class="mb-bottom-nav" aria-label="하단 메뉴">' + navHTML + '</nav>' +
      '</div>';

    document.getElementById('btn-open-family').addEventListener('click', function () {
      if (UI.onboardingModal) UI.onboardingModal.open({ onDone: renderApp });
    });

    document.getElementById('btn-open-settings').addEventListener('click', function () {
      if (UI.settingsModal && UI.settingsModal.open) UI.settingsModal.open({ onDone: renderApp });
      else showToast('설정 화면은 Step 4B에서 연결됩니다.');
    });

    root.querySelectorAll('[data-switch-child]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.state.setActiveChild(btn.getAttribute('data-switch-child'));
        ensureActiveGradeLoaded();
      });
    });

    root.querySelectorAll('[data-nav-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeTab = btn.getAttribute('data-nav-tab');
        renderApp();
      });
    });

    const mount = document.getElementById('mb-tab-mount');
    if (loadingGrade) {
      mount.innerHTML = '<div class="mb-card mb-empty-box"><div class="eb-ico">⏳</div>초등 ' + child.grade + '학년 문제은행을 불러오는 중입니다...</div>';
      return;
    }

    const ctx = {
      child: child,
      rerender: renderApp,
      navigateTo: navigateTo
    };

    if (activeTab === 'builder' && UI.tabBuilder) UI.tabBuilder.render(mount, ctx);
    else if (activeTab === 'grading' && UI.tabGrading) UI.tabGrading.render(mount, ctx);
    else if (activeTab === 'stats' && UI.tabStats) UI.tabStats.render(mount, ctx);
    else if (activeTab === 'admin' && UI.tabBankAdmin) UI.tabBankAdmin.render(mount, ctx);
  }

  function boot() {
    if (MathBank.state) {
      const dev = MathBank.state.getDevice();
      if (dev && dev.defaultTab && TABS.some(function (t) { return t.id === dev.defaultTab; })) {
        activeTab = dev.defaultTab;
      }
      MathBank.state.onChange(function () {
        renderApp();
      });
    }
    if (MathBank.cloud && MathBank.cloud.onAuthChange) {
      MathBank.cloud.onAuthChange(function (fctx) {
        if (fctx && fctx.needsOnboarding && UI.onboardingModal) {
          UI.onboardingModal.open({ onDone: renderApp });
        }
        renderApp();
      });
    }
    ensureActiveGradeLoaded().then(renderApp);
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
  }

  UI.shell = { render: renderApp, navigateTo: navigateTo, boot: boot };
})(window);
