/* =========================================================
 * js/town/town-parent-section.js · 부모 설정 내 3D 직업 마을 테스트 & 개방 스위치 헬퍼
 * - parent-settings.js / tab-admin-cloud.js 비대화 방지용 독립 경량 모듈 (패턴 A)
 * - 1) [🧪 직업 마을 테스트 입장]: 잠금 상태 유지한 채 부모 설정 닫고 즉시 3D 마을 입장
 * - 2) 직업 마을 잠금 해제(아이 개방) 토글 스위치: 기본 OFF(잠금), ON 시 허브 잠금 즉시 해제
 * ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

  function readUnlocked(pid) {
    if (WorldApp.townStore && typeof WorldApp.townStore.isUnlocked === 'function') {
      return !!WorldApp.townStore.isUnlocked(pid);
    }
    try {
      const raw = global.localStorage.getItem('math_world_town_v1_' + String(pid || 'p1'));
      if (raw) return !!(JSON.parse(raw).townUnlocked);
    } catch (_) {}
    return false;
  }

  function writeUnlocked(flag, pid) {
    if (WorldApp.townStore && typeof WorldApp.townStore.setUnlocked === 'function') {
      return !!WorldApp.townStore.setUnlocked(!!flag, pid);
    }
    return !!flag;
  }

  function render(ctx) {
    const openAcc = (ctx && ctx.openAcc) || {};
    const activeId = (ctx && ctx.activeId) || 'p1';
    const profileName = (ctx && ctx.profileName) || '아이';
    const escAttr = (ctx && ctx.escAttr) || function (s) { return String(s || ''); };
    const unlocked = readUnlocked(activeId);
    const badgeColor = unlocked ? '#059669' : '#64748B';
    const badgeText = unlocked ? '🔓 아이 개방 ON' : '🔒 잠금(공사 중)';

    return (
      '<details class="ps-acc" data-acc="town"' + (openAcc.town !== false ? ' open' : '') + '>' +
      '<summary><span>🏘️ 3D 직업 마을 (프로토타입)</span><small style="color:' + badgeColor + ';">' + badgeText + '</small></summary>' +
      '<div class="ps-acc-body">' +
      '<div class="mw-town-toggle-row">' +
      '<div class="mw-town-toggle-info">' +
      '<div class="mw-town-toggle-title">직업 마을 잠금 해제(아이 개방)</div>' +
      '<div class="mw-town-toggle-sub">' + escAttr(profileName) + ' · ' + (unlocked ? 'ON: 메인 허브에서 바로 입장 가능' : 'OFF: 허브에 🔒 공사 중 표시') + '</div>' +
      '</div>' +
      '<label class="mw-switch" aria-label="직업 마을 잠금 해제">' +
      '<input type="checkbox" id="chk-town-unlock"' + (unlocked ? ' checked' : '') + ' />' +
      '<span class="mw-switch-slider"></span>' +
      '</label>' +
      '</div>' +
      '<button type="button" class="w-primary-btn ps-btn-fix mw-town-test-btn" id="btn-town-test-enter" style="width:100%;">🧪 직업 마을 테스트 입장</button>' +
      '<div class="mini-hint">테스트 입장은 잠금 상태(OFF)를 유지한 채 부모님만 미리 체험할 수 있어요.</div>' +
      '</div>' +
      '</details>'
    );
  }

  function bind(ctx) {
    if (!ctx) return;
    const activeId = ctx.activeId;
    const toggle = document.getElementById('chk-town-unlock');
    if (toggle) {
      toggle.addEventListener('change', function () {
        const next = !!toggle.checked;
        writeUnlocked(next, activeId);
        if (typeof ctx.setStatusNotice === 'function') {
          ctx.setStatusNotice(next
            ? '🔓 직업 마을 잠금을 해제했어요! 아이도 허브에서 입장할 수 있어요.'
            : '🔒 직업 마을을 다시 잠갔어요. (허브에 🚧 공사 중 표시)');
        }
        if (typeof ctx.onTownLockChanged === 'function') {
          ctx.onTownLockChanged(next);
        }
        if (typeof ctx.render === 'function') ctx.render();
      });
    }

    const testBtn = document.getElementById('btn-town-test-enter');
    if (testBtn) {
      testBtn.addEventListener('click', function () {
        if (typeof ctx.closeForTownTest === 'function') {
          ctx.closeForTownTest();
        }
      });
    }
  }

  WorldApp.townParentSection = {
    render: render,
    bind: bind
  };
})(window);
