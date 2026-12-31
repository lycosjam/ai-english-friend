/* =========================================================
 * js/back-nav.js · 안드로이드 뒤로 스와이프 / 뒤로가기 버튼 통합 핸들러
 * - 기존 app.js 수정 없이 DOM 및 WorldApp 공개 API만으로 안전 연동
 * - 우선순위:
 *   1) 머지 RPG (모달 -> 탭 -> 전투 중단 -> 메인 섬 복귀)
 *   2) 포켓몬 놀이터 UI (포켓몬 시트 -> 임시 배치 취소 -> 꾸미기 종료)
 *   3) 열린 모달 팝업 (퀴즈·꾸미기 가게·상자·포켓몬 배틀/도감·게임장·부모 설정)
 *   4) 무기 교체 서랍 닫기
 *   5) 산/사막 던전 · 신전 게임장 · 포켓몬 축구장 · 포켓몬 놀이터 -> 메인 섬 복귀 (산 던전 자동 저장)
 *   6) 메인 섬 최상위: 2초 내 2연타 종료 보호 토스트
 * ========================================================= */
(function (global) {
  'use strict';

  var GUARD_KEY = 'mwBackGuard';
  var lastExitPromptAt = 0;
  var allowNativeExit = false;

  function isVisibleEl(el) {
    if (!el) return false;
    if (el.classList && el.classList.contains('is-hidden')) return false;
    var st = global.getComputedStyle ? global.getComputedStyle(el) : null;
    if (st && (st.display === 'none' || st.visibility === 'hidden')) return false;
    return true;
  }

  function showBackToast(msg) {
    var layer = document.getElementById('fx-toast-layer');
    if (!layer || !msg) return;
    var el = document.createElement('div');
    el.className = 'fx-toast';
    el.textContent = msg;
    layer.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 2100);
  }

  function ensureGuardState() {
    if (allowNativeExit) return;
    try {
      var st = global.history.state;
      if (!st || st[GUARD_KEY] !== 'active') {
        global.history.pushState({ mwBackGuard: 'active' }, '');
      }
    } catch (_) {}
  }

  function initHistoryGuard() {
    try {
      var cur = global.history.state;
      if (!cur || !cur[GUARD_KEY]) {
        global.history.replaceState({ mwBackGuard: 'base' }, '');
      }
      if (!global.history.state || global.history.state[GUARD_KEY] !== 'active') {
        global.history.pushState({ mwBackGuard: 'active' }, '');
      }
    } catch (_) {}
  }

  function tryCloseWorldModal() {
    var root = document.getElementById('world-modal-root');
    if (!root || !root.children.length) return false;

    // 플레이 제한 시간 종료 잠금 모달은 뒤로가기로 우회 금지
    if (root.querySelector('#btn-timeup-parent')) {
      showBackToast('⏰ 플레이 시간이 종료되어 부모님 설정이 필요해요!');
      return true;
    }

    // 가장 안전한 닫기/취소/나가기 버튼 탐색 (우선순위 순)
    var selectors = [
      '.w-close-btn',
      '#q-close',
      '#pg-close',
      '#set-close',
      '#shop-close',
      '#arc-close',
      '[aria-label="닫기"]',
      '[aria-label="나가기"]',
      '[data-action="close"]',
      '[data-act="close"]',
      '.pk-close-btn',
      '.pk-exit-btn',
      '.pk-back-btn',
      '[id$="-close"]',
      '[id$="-exit"]',
      '#set-done'
    ];

    for (var i = 0; i < selectors.length; i++) {
      var btns = root.querySelectorAll(selectors[i]);
      for (var j = btns.length - 1; j >= 0; j--) {
        var btn = btns[j];
        if (btn && !btn.disabled && isVisibleEl(btn)) {
          btn.click();
          return true;
        }
      }
    }

    // 결과 모달 등에서 닫기 X 버튼 대신 '섬으로' / '돌아가기' 버튼만 있는 경우 탐색
    var allBtns = root.querySelectorAll('button');
    for (var k = allBtns.length - 1; k >= 0; k--) {
      var b = allBtns[k];
      if (!b || b.disabled || !isVisibleEl(b)) continue;
      var txt = (b.textContent || '').trim();
      if (/닫기|섬으로|나가기|돌아가기|취소|허브/.test(txt)) {
        b.click();
        return true;
      }
    }

    return true;
  }

  function handleBackNavigation() {
    var WorldApp = global.WorldApp || {};

    // 1) 머지 RPG 실행 중
    if (WorldApp.mergeRpg && typeof WorldApp.mergeRpg.isMounted === 'function' && WorldApp.mergeRpg.isMounted()) {
      if (typeof WorldApp.mergeRpg.handleBack === 'function') {
        WorldApp.mergeRpg.handleBack();
      } else if (typeof WorldApp.mergeRpg.unmount === 'function') {
        WorldApp.mergeRpg.unmount({ invokeOnExit: true });
      }
      return true;
    }

    // 2) 포켓몬 놀이터 / 3D 직업 마을 내부 UI (시트 -> 배치 취소 -> 꾸미기 종료)
    if (WorldApp.playgroundUI && typeof WorldApp.playgroundUI.isMounted === 'function' && WorldApp.playgroundUI.isMounted()) {
      if (typeof WorldApp.playgroundUI.handleBack === 'function' && WorldApp.playgroundUI.handleBack()) {
        return true;
      }
    }
    if (WorldApp.townPolice && typeof WorldApp.townPolice.handleBack === 'function' && WorldApp.townPolice.handleBack()) {
      return true;
    }
    if (WorldApp.townUI && typeof WorldApp.townUI.isMounted === 'function' && WorldApp.townUI.isMounted()) {
      if (typeof WorldApp.townUI.handleBack === 'function' && WorldApp.townUI.handleBack()) {
        return true;
      }
    }

    // 3) 열린 모달 팝업 (퀴즈, 꾸미기 가게, 상자, 포켓몬 배틀/도감, 신전 게임장 로비, 부모 설정 등)
    if (tryCloseWorldModal()) {
      return true;
    }

    // 4) 무기 교체 서랍 열림
    var drawer = document.getElementById('weapon-drawer');
    if (drawer && isVisibleEl(drawer)) {
      var slotBtn = document.getElementById('btn-weapon-slot');
      if (slotBtn) slotBtn.click();
      return true;
    }

    // 5) 산/사막 던전 · 신전 게임장 · 포켓몬 축구장 · 포켓몬 놀이터 입장 중 -> 메인 섬으로 복귀
    var returnHubBtn = document.getElementById('btn-return-hub');
    if (returnHubBtn && isVisibleEl(returnHubBtn)) {
      returnHubBtn.click();
      return true;
    }

    // 6) 메인 섬(허브) 최상위 상태
    return false;
  }

  function onPopState() {
    if (allowNativeExit) return;

    if (handleBackNavigation()) {
      ensureGuardState();
      return;
    }

    // 메인 섬 최상위에서 뒤로가기: 2초 내 한 번 더 누르면 실제 종료 허용
    var now = Date.now();
    if (now - lastExitPromptAt < 2200) {
      allowNativeExit = true;
      global.history.back();
      return;
    }

    lastExitPromptAt = now;
    showBackToast('🏝️ 한 번 더 뒤로가기하면 월드를 나가요!');
    ensureGuardState();
  }

  function onKeyDown(e) {
    if (e.key !== 'Escape') return;
    var tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    // 머지 RPG는 자체 Escape 키 핸들러를 사용하므로 중복 방지
    var WorldApp = global.WorldApp || {};
    if (WorldApp.mergeRpg && WorldApp.mergeRpg.isMounted && WorldApp.mergeRpg.isMounted()) return;

    handleBackNavigation();
  }

  function bootBackNav() {
    initHistoryGuard();

    // 안드로이드 크롬/삼성 인터넷에서 사용자 제스처 이후 히스토리 가드 보장
    global.addEventListener('pointerdown', ensureGuardState, { passive: true });
    global.addEventListener('popstate', onPopState);
    global.addEventListener('keydown', onKeyDown);

    var WorldApp = (global.WorldApp = global.WorldApp || {});
    WorldApp.backNav = {
      handleBack: handleBackNavigation,
      ensureGuard: ensureGuardState
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootBackNav);
  } else {
    bootBackNav();
  }
})(window);
