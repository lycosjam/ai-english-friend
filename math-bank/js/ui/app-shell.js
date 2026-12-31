/* =========================================================
   js/ui/app-shell.js · 모바일 5탭 앱 셸 · 뒤로가기(History API) · 상태 영속화 · 토스트
   - [개선] 5번 탭 명칭 'DB·연동' -> '수학월드' 변경 (하단 5탭 유지)
   - [개선] 상단 동기화 배지 클릭 시 클라우드 연결 상태면 설정(가족 탭), 게스트면 온보딩 연결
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
    { id: 'inapp', ico: '✏️', label: '인앱풀기' },
    { id: 'grading', ico: '✅', label: '채점·오답' },
    { id: 'stats', ico: '📊', label: '통계' },
    { id: 'admin', ico: '🏔️', label: '수학월드' }
  ];

  let activeTab = 'builder';
  const loadingGrades = {};
  const settledGrades = {};
  const gradeErrors = {};
  let toastTimer = null;

  /* ---------- 스마트폰 뒤로가기 스와이프 / 뒤로가기 버튼 히스토리 관리 ---------- */
  let activeModal = null;
  let ignoreNextPop = false;

  function canUseHistory() {
    try {
      return typeof global.history !== 'undefined' && typeof global.history.pushState === 'function';
    } catch (_) {
      return false;
    }
  }

  function buildHistoryState(extra) {
    return Object.assign({
      mbNav: true,
      mbTab: activeTab,
      mbSheetId: (UI.tabGrading && UI.tabGrading.getActiveSheetId) ? UI.tabGrading.getActiveSheetId() : null
    }, extra || {});
  }

  function pushViewState(extra) {
    if (!canUseHistory()) return;
    try {
      global.history.pushState(buildHistoryState(extra), '');
    } catch (_) {}
  }

  function replaceViewState(extra) {
    if (!canUseHistory()) return;
    try {
      global.history.replaceState(buildHistoryState(extra), '');
    } catch (_) {}
  }

  function registerModal(name, closeFn) {
    activeModal = { name: String(name || 'modal'), closeFn: closeFn };
    if (canUseHistory()) {
      try {
        global.history.pushState(buildHistoryState({ mbModal: activeModal.name }), '');
      } catch (_) {}
    }
  }

  function unregisterModal(name, fromPopState) {
    if (!activeModal) return;
    if (name && activeModal.name !== name) return;
    const modalName = activeModal.name;
    activeModal = null;
    if (!fromPopState && canUseHistory()) {
      try {
        const cur = global.history.state;
        if (cur && cur.mbNav && cur.mbModal === modalName) {
          ignoreNextPop = true;
          global.history.back();
        }
      } catch (_) {}
    }
  }

  if (typeof global.addEventListener === 'function') {
    global.addEventListener('popstate', function (e) {
      if (ignoreNextPop) {
        ignoreNextPop = false;
        return;
      }
      if (activeModal) {
        const fn = activeModal.closeFn;
        activeModal = null;
        if (typeof fn === 'function') fn(true);
        return;
      }
      const st = e.state;
      if (st && st.mbNav) {
        if (st.mbTab && TABS.some(function (t) { return t.id === st.mbTab; })) {
          activeTab = st.mbTab;
          saveActiveTab();
        }
        if (UI.tabGrading && typeof UI.tabGrading.syncFromHistory === 'function') {
          UI.tabGrading.syncFromHistory(st.mbSheetId || null);
        }
        renderApp();
      }
    });
  }

  UI.history = {
    pushView: pushViewState,
    replaceView: replaceViewState,
    registerModal: registerModal,
    unregisterModal: unregisterModal
  };

  function saveActiveTab() {
    if (MathBank.state && MathBank.state.saveUIState) {
      MathBank.state.saveUIState('activeTab', activeTab);
    }
  }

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
    const nextTab = tabId || 'builder';
    const changedTab = nextTab !== activeTab;
    activeTab = nextTab;
    saveActiveTab();
    if (opts && opts.openSheetId && UI.tabGrading && UI.tabGrading.openSheetForGrading) {
      UI.tabGrading.openSheetForGrading(opts.openSheetId, { skipHistory: true });
      pushViewState({ mbTab: activeTab, mbSheetId: opts.openSheetId });
    } else if (changedTab && !(opts && opts.skipHistory)) {
      pushViewState({ mbTab: activeTab, mbSheetId: null });
    }
    renderApp();
  }

  UI.navigateTo = navigateTo;

  function ensureGradeLoaded(targetGrade, forceRetry) {
    const g = Number(targetGrade || 1);
    if (!MathBank.gradeLoader) {
      settledGrades[g] = true;
      return Promise.resolve();
    }
    if (MathBank.gradeLoader.isLoaded(g)) {
      settledGrades[g] = true;
      delete gradeErrors[g];
      delete loadingGrades[g];
      return Promise.resolve();
    }
    if (settledGrades[g] && !forceRetry) {
      return Promise.resolve();
    }
    if (loadingGrades[g]) {
      return loadingGrades[g];
    }
    delete gradeErrors[g];
    const p = MathBank.gradeLoader.ensureGrade(g)
      .then(function () {
        settledGrades[g] = true;
        delete gradeErrors[g];
      })
      .catch(function (err) {
        console.warn('학년 데이터 로드 오류:', err);
        gradeErrors[g] = (err && err.message) || '네트워크 지연으로 문제은행을 불러오지 못했습니다.';
      })
      .finally(function () {
        delete loadingGrades[g];
        renderApp();
      });
    loadingGrades[g] = p;
    renderApp();
    return p;
  }

  function ensureActiveGradeLoaded(forceRetry) {
    if (!MathBank.state) return Promise.resolve();
    const child = MathBank.state.getActiveChild();
    const g = Number((child && child.grade) || 1);
    return ensureGradeLoaded(g, forceRetry);
  }

  function renderApp() {
    const root = document.getElementById('app-root');
    if (!root || !MathBank.state) return;

    const children = MathBank.state.getChildren();
    const child = MathBank.state.getActiveChild();
    const curGrade = Number((child && child.grade) || 1);
    const pendingSheets = MathBank.state.getSheetsForChild(child.id).filter(function (s) { return !s.gradedAt; }).length;
    const fctx = (MathBank.cloud && MathBank.cloud.getFamilyContext) ? MathBank.cloud.getFamilyContext() : { signedIn: false, familyId: 'local_guest' };
    const isCloud = !!(fctx.signedIn && fctx.familyId && fctx.familyId !== 'local_guest');

    const isGradeReady = !MathBank.gradeLoader || MathBank.gradeLoader.isLoaded(curGrade) || !!settledGrades[curGrade];
    if (!isGradeReady && !loadingGrades[curGrade] && !gradeErrors[curGrade]) {
      ensureGradeLoaded(curGrade, false);
      return;
    }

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
      if (isCloud && UI.settingsModal && UI.settingsModal.open) {
        UI.settingsModal.open({ initialTab: 'family', onDone: renderApp });
      } else if (UI.onboardingModal) {
        UI.onboardingModal.open({ onDone: renderApp });
      }
    });

    document.getElementById('btn-open-settings').addEventListener('click', function () {
      if (UI.settingsModal && UI.settingsModal.open) UI.settingsModal.open({ onDone: renderApp });
    });

    root.querySelectorAll('[data-switch-child]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.state.setActiveChild(btn.getAttribute('data-switch-child'));
        ensureActiveGradeLoaded(false);
      });
    });

    root.querySelectorAll('[data-nav-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextTab = btn.getAttribute('data-nav-tab');
        if (nextTab === 'inapp' && UI.tabInApp && typeof UI.tabInApp.launchFromBuilder === 'function') {
          UI.tabInApp.launchFromBuilder(child, {
            navigateTo: navigateTo,
            rerender: renderApp,
            tryFullscreen: true
          });
          return;
        }
        if (nextTab !== activeTab) {
          activeTab = nextTab;
          saveActiveTab();
          pushViewState({ mbTab: activeTab, mbSheetId: null });
          renderApp();
        }
      });
    });

    const mount = document.getElementById('mb-tab-mount');
    const tabNeedsGradeBank = (activeTab === 'builder' || activeTab === 'inapp' || activeTab === 'admin');
    if (tabNeedsGradeBank && loadingGrades[curGrade]) {
      mount.innerHTML = '<div class="mb-card mb-empty-box"><div class="eb-ico">⏳</div>초등 ' + curGrade + '학년 문제은행을 불러오는 중입니다...</div>';
      return;
    }
    if (tabNeedsGradeBank && gradeErrors[curGrade] && !isGradeReady) {
      mount.innerHTML =
        '<div class="mb-card mb-empty-box" style="display:flex;flex-direction:column;align-items:center;gap:10px;">' +
          '<div class="eb-ico">⚠️</div>' +
          '<div>초등 ' + curGrade + '학년 문제은행 로드에 실패했습니다.</div>' +
          '<div style="font-size:12px;color:var(--ink-500);font-weight:500;">' + esc(gradeErrors[curGrade]) + '</div>' +
          '<button type="button" class="mb-btn-primary" id="btn-retry-grade-load" style="margin-top:4px;">🔄 다시 불러오기</button>' +
        '</div>';
      const retryBtn = document.getElementById('btn-retry-grade-load');
      if (retryBtn) {
        retryBtn.addEventListener('click', function () {
          ensureGradeLoaded(curGrade, true);
        });
      }
      return;
    }

    const ctx = {
      child: child,
      rerender: renderApp,
      navigateTo: navigateTo
    };

    if (activeTab === 'builder' && UI.tabBuilder) UI.tabBuilder.render(mount, ctx);
    else if (activeTab === 'inapp' && UI.tabInApp) UI.tabInApp.render(mount, ctx);
    else if (activeTab === 'grading' && UI.tabGrading) UI.tabGrading.render(mount, ctx);
    else if (activeTab === 'stats' && UI.tabStats) UI.tabStats.render(mount, ctx);
    else if (activeTab === 'admin' && UI.tabBankAdmin) UI.tabBankAdmin.render(mount, ctx);
  }

  function boot() {
    if (MathBank.state) {
      const savedTab = MathBank.state.loadUIState ? MathBank.state.loadUIState('activeTab', null) : null;
      const dev = MathBank.state.getDevice();
      if (savedTab && TABS.some(function (t) { return t.id === savedTab; })) {
        activeTab = savedTab;
      } else if (dev && dev.defaultTab && TABS.some(function (t) { return t.id === dev.defaultTab; })) {
        activeTab = dev.defaultTab;
      }
      if (UI.previewModal && UI.previewModal.applyPrintMarginOffset && dev) {
        UI.previewModal.applyPrintMarginOffset(dev.printMarginMm || 0);
      }
      MathBank.state.onChange(function () {
        renderApp();
      });
    }
    replaceViewState({ mbTab: activeTab });
    if (MathBank.cloud && MathBank.cloud.onAuthChange) {
      MathBank.cloud.onAuthChange(function (fctx) {
        if (fctx && fctx.needsOnboarding && UI.onboardingModal) {
          UI.onboardingModal.open({ onDone: renderApp });
        }
        renderApp();
      });
    }
    ensureActiveGradeLoaded(false).then(renderApp);
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
  }

  UI.shell = { render: renderApp, navigateTo: navigateTo, boot: boot };
})(window);
