/**
 * merge-rpg/js/merge-main.js (v3.3)
 * 올림포스 15칸 원스크린 순수 변신 머지 RPG 통합 진입·종료 컨트롤러 (ESM 퍼사드)
 * - window.WorldApp.mergeRpg 공개 인터페이스 100% 호환 (app.js & parent-settings.js 직결)
 * - UI 셸(app/merge-shell.js), 보드 액션(app/merge-board-actions.js), 전투 루프(app/merge-battle-loop.js) 조합
 */
import { resolveArenaTheme, getArenaThemeMeta } from './data/merge-config.js?v=20261228b';
import { mergeBridge } from './core/merge-bridge.js?v=20261211f';
import { mergeStore } from './core/merge-store.js?v=20261228b';
import { findMergeablePairs } from './core/merge-roster.js?v=20261228a';
import { buyTickets, buyConsumable } from './core/merge-shop.js?v=20261228a';
import { getStageInfo } from './core/merge-battle-sim.js?v=20261228b';
import { mergeSfx } from './scene3d/merge-3d-fx.js?v=20261214a';
import {
  renderParentModalHTML, makeParentGateQuiz, renderParentGateModalHTML
} from './ui/merge-ui-hud.js?v=20261228b';
import { renderCodexHeroPreviewHTML } from './ui/merge-ui-summon.js?v=20261228a';
import { runSimTestAction } from './ui/merge-ui-sim.js?v=20261228a';
import { createShellHTML, createShellController } from './app/merge-shell.js?v=20261230a';
import { createBoardActions, bindParentGearHold } from './app/merge-board-actions.js?v=20261230a';
import { createBattleLoop } from './app/merge-battle-loop.js?v=20261230a';

let active = null;

export function mountMergeRpg(optionsOrEl = {}, maybeOpts = {}) {
  if (active) unmountMergeRpg({ invokeOnExit: false });

  let options = optionsOrEl || {};
  if (optionsOrEl instanceof HTMLElement) {
    options = Object.assign({}, maybeOpts, { parentEl: optionsOrEl });
  }

  mergeBridge.configure(options);
  const integrated = mergeBridge.isIntegrated() && !options.standalone;
  const parentEl = options.parentEl || document.body;

  const rootEl = document.createElement('div');
  rootEl.id = 'merge-rpg-root';
  rootEl.className = 'mrg-root';
  rootEl.setAttribute('data-theme', getArenaThemeMeta(mergeStore.getTheme()).cssTheme);
  rootEl.innerHTML = createShellHTML(integrated);
  parentEl.appendChild(rootEl);

  const refs = {
    hud: rootEl.querySelector('[data-role="hud"]'),
    tuto: rootEl.querySelector('[data-role="tuto"]'),
    simDrawer: rootEl.querySelector('[data-role="sim-drawer"]'),
    content: rootEl.querySelector('[data-role="content"]'),
    modalOv: rootEl.querySelector('[data-role="modal-ov"]'),
    modalBody: rootEl.querySelector('[data-role="modal-body"]'),
    lockOv: rootEl.querySelector('[data-role="lock-ov"]'),
    toast: rootEl.querySelector('[data-role="toast"]')
  };

  const ui = {
    tab: 'battle',
    battleSpeed: 1,
    selectedStage: null,
    selectedSlot: null,
    inBattle: false,
    simOpen: false,
    theme: mergeStore.getTheme()
  };

  let activeParentGateQuiz = null;
  let battleLoop = null;
  let boardActions = null;

  const shell = createShellController({
    rootEl,
    refs,
    ui,
    integrated,
    getStage3d: () => (battleLoop ? battleLoop.getStage3d() : null),
    getSim: () => (battleLoop ? battleLoop.getSim() : null),
    disposeStage: () => { if (battleLoop) battleLoop.disposeStage(); },
    mountArenaStage: () => { if (battleLoop) battleLoop.mountArenaStage(); },
    clearParentGateQuiz: () => { activeParentGateQuiz = null; }
  });

  boardActions = createBoardActions({
    refs,
    ui,
    getStage3d: () => (battleLoop ? battleLoop.getStage3d() : null),
    isBattleRunning: () => (battleLoop ? battleLoop.isRunning() : false),
    showToast: shell.showToast,
    openModal: shell.openModal,
    closeModal: shell.closeModal
  });

  battleLoop = createBattleLoop({
    rootEl,
    refs,
    ui,
    getBoardActions: () => boardActions,
    showToast: shell.showToast,
    openModal: shell.openModal,
    closeModal: shell.closeModal,
    renderHeader: shell.renderHeader,
    renderAll: shell.renderAll
  });

  const openParentGateFlow = () => {
    mergeSfx.pop();
    activeParentGateQuiz = makeParentGateQuiz();
    shell.openModal(renderParentGateModalHTML(activeParentGateQuiz));
  };

  const doExitWorld = () => {
    if (battleLoop.isRunning()) battleLoop.sim.stop();
    mergeSfx.pop();
    if (integrated) {
      unmountMergeRpg({ invokeOnExit: true });
    } else {
      window.location.href = '../index.html';
    }
  };

  const handleBackAction = () => {
    if (refs.modalOv.classList.contains('is-open')) {
      shell.closeModal();
      return true;
    }
    if (ui.selectedSlot !== null) {
      boardActions.clearUnitPopover();
      return true;
    }
    if (!integrated && ui.simOpen) {
      ui.simOpen = false;
      shell.renderHeader(mergeStore.state);
      return true;
    }
    if (ui.tab !== 'battle') {
      mergeSfx.pop();
      ui.tab = 'battle';
      shell.renderAll(true);
      return true;
    }
    if (battleLoop.isRunning()) {
      battleLoop.stopBattle();
      return true;
    }
    doExitWorld();
    return true;
  };

  const onClick = (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn || btn.disabled) return;
    const act = btn.dataset.action;
    const s = mergeStore.state;

    const allowedWhenLocked = [
      'exit-world', 'open-parent', 'parent-gate-choice', 'unlock-timer', 'save-parent',
      'close-modal', 'set-theme', 'toggle-mute', 'toggle-sim', 'sim-act', 'stop-battle'
    ];
    if (s.playTimer.locked && !allowedWhenLocked.includes(act)) {
      shell.showToast('오늘 게임 시간이 끝났어요!', 'warn');
      return;
    }

    switch (act) {
      case 'exit-world':
        doExitWorld();
        return;

      case 'toggle-sim':
        if (integrated) return;
        ui.simOpen = !ui.simOpen;
        shell.renderHeader(s);
        return;

      case 'sim-act': {
        const kind = btn.dataset.kind;
        if (battleLoop.isRunning() && ['nextday', 'jump5', 'profile', 'reset'].includes(kind)) {
          battleLoop.sim.stop();
        }
        const msg = runSimTestAction(kind);
        if (['jump5', 'profile', 'reset'].includes(kind)) {
          ui.selectedStage = mergeStore.state.stage.current;
        }
        mergeSfx.coin();
        shell.showToast(msg, 'ok');
        shell.renderAll(kind === 'profile' || kind === 'reset');
        return;
      }

      case 'nav-tab':
        if (battleLoop.isRunning() && btn.dataset.tab !== 'battle') {
          shell.showToast('전투가 끝난 뒤 탭을 이동해요!', 'warn');
          return;
        }
        mergeSfx.pop();
        ui.tab = btn.dataset.tab;
        shell.renderAll(ui.tab === 'battle');
        return;

      case 'close-tuto':
        s.tutorialDone = true;
        mergeStore.save('tutorial_done');
        mergeSfx.pop();
        return;

      case 'stage-prev':
        if (battleLoop.isRunning()) return;
        mergeSfx.pop();
        ui.selectedStage = Math.max(1, (ui.selectedStage || 1) - 1);
        shell.renderAll(false);
        return;

      case 'stage-next':
        if (battleLoop.isRunning()) return;
        mergeSfx.pop();
        ui.selectedStage = Math.min(s.stage.current, (ui.selectedStage || 1) + 1);
        shell.renderAll(false);
        return;

      case 'toggle-speed':
        battleLoop.toggleSpeed(btn);
        return;

      case 'toggle-cons':
        boardActions.handleToggleConsumable(btn.dataset.id);
        return;

      case 'summon-branch':
        boardActions.handleSummonBranch(btn.dataset.branch);
        return;

      case 'place-overflow':
        boardActions.handlePlaceOverflow();
        return;

      case 'start-battle':
        battleLoop.startBattle(btn);
        return;

      case 'close-unit-popover':
        boardActions.clearUnitPopover();
        return;

      case 'trash-hint':
        if (battleLoop.isRunning()) return;
        shell.showToast('영웅을 휴지통으로 끌어다 놓거나, 영웅을 터치해 버릴 수 있어요!', 'info');
        return;

      case 'prompt-unit-upgrade':
        boardActions.handlePromptUnitUpgrade(Number(btn.dataset.slot));
        return;

      case 'confirm-unit-upgrade':
        boardActions.handleConfirmUnitUpgrade(Number(btn.dataset.slot));
        return;

      case 'prompt-unit-trash':
        if (battleLoop.isRunning()) return;
        boardActions.openTrashConfirm(Number(btn.dataset.slot));
        return;

      case 'confirm-unit-trash':
        boardActions.handleConfirmUnitTrash(Number(btn.dataset.slot));
        return;

      case 'stop-battle':
        battleLoop.stopBattle();
        return;

      case 'battle-next': {
        shell.closeModal();
        const curStage = mergeStore.state.stage.current;
        if (ui.selectedStage !== curStage) {
          ui.selectedStage = curStage;
          shell.renderAll(false);
        }
        return;
      }

      case 'retry-battle':
        battleLoop.retryBattle();
        return;

      case 'open-codex-hero':
        mergeSfx.pop();
        shell.openModal(renderCodexHeroPreviewHTML(btn.dataset.id, Boolean(s.codex[btn.dataset.id])));
        return;

      case 'buy-ticket': {
        const res = buyTickets(Number(btn.dataset.count) || 1);
        if (res.ok) mergeSfx.coin();
        shell.showToast(res.ok ? `소환권 +${res.count}장 구매 완료!` : res.message, res.ok ? 'ok' : 'warn');
        return;
      }

      case 'buy-cons': {
        const res = buyConsumable(btn.dataset.id);
        if (res.ok) mergeSfx.coin();
        shell.showToast(res.ok ? `${res.item.name} 구매 완료! (보유 ${res.count}개)` : res.message, res.ok ? 'ok' : 'warn');
        return;
      }

      case 'open-parent':
        openParentGateFlow();
        return;

      case 'parent-gate-choice': {
        if (!activeParentGateQuiz) return;
        const picked = Number(btn.dataset.ans);
        if (picked === activeParentGateQuiz.ans) {
          activeParentGateQuiz = null;
          mergeSfx.pop();
          shell.openModal(renderParentModalHTML(mergeStore.state, ui));
        } else {
          activeParentGateQuiz = makeParentGateQuiz();
          shell.openModal(renderParentGateModalHTML(activeParentGateQuiz, '아쉽지만 틀렸어요! 다시 풀어보세요.'));
        }
        return;
      }

      case 'set-theme': {
        ui.theme = mergeStore.setTheme(btn.dataset.themeId);
        const cur = mergeStore.state;
        const stNum = ui.selectedStage || cur.stage.current || 1;
        const stInfo = getStageInfo(stNum, cur.arena || 1);
        const activeArena = resolveArenaTheme(ui.theme, stInfo.arenaTheme);
        rootEl.setAttribute('data-theme', getArenaThemeMeta(activeArena).cssTheme);
        const stage3d = battleLoop.getStage3d();
        if (stage3d) stage3d.setTheme(activeArena);
        shell.renderAll(false);
        shell.openModal(renderParentModalHTML(mergeStore.state, ui));
        const chosenMeta = getArenaThemeMeta(ui.theme);
        shell.showToast(`경기장 테마: ${chosenMeta.name}!`, 'info');
        return;
      }

      case 'toggle-mute':
        mergeBridge.setMuted(!mergeBridge.isMuted());
        shell.openModal(renderParentModalHTML(mergeStore.state, ui));
        return;

      case 'save-parent': {
        const limitInp = refs.modalBody.querySelector('#mrgLimitMinInput');
        const arenaInp = refs.modalBody.querySelector('#mrgParentArenaInput');
        const stageInp = refs.modalBody.querySelector('#mrgParentStageInput');
        const cashInp = refs.modalBody.querySelector('#mrgParentCashInput');
        const ticketsInp = refs.modalBody.querySelector('#mrgParentTicketsInput');

        if (limitInp) mergeStore.setPlayLimitMinutes(Number(limitInp.value));
        mergeStore.applyParentSettings({
          arena: arenaInp ? Number(arenaInp.value) : undefined,
          stage: stageInp ? Number(stageInp.value) : undefined,
          cash: cashInp ? Number(cashInp.value) : undefined,
          tickets: ticketsInp ? Number(ticketsInp.value) : undefined
        });
        ui.selectedStage = mergeStore.state.stage.current;
        shell.closeModal();
        shell.renderAll(false);
        shell.showToast('부모님 설정을 저장했어요!', 'ok');
        return;
      }

      case 'unlock-timer':
        mergeStore.resetPlayTimer();
        shell.closeModal();
        shell.showToast('이용시간을 초기화했어요!', 'ok');
        return;

      case 'close-modal':
        shell.closeModal();
        return;
    }
  };

  const onKeyDown = (e) => {
    if (e.key !== 'Escape') return;
    e.stopImmediatePropagation();
    handleBackAction();
  };

  let onStandalonePopState = null;
  let onStandaloneTouchInit = null;
  if (!integrated) {
    const pushStandaloneGuard = () => {
      try {
        if (!window.history.state || window.history.state.mrgGuard !== 'active') {
          window.history.pushState({ mrgGuard: 'active' }, '');
        }
      } catch (_) {}
    };
    try {
      window.history.replaceState({ mrgGuard: 'base' }, '');
      window.history.pushState({ mrgGuard: 'active' }, '');
    } catch (_) {}

    onStandaloneTouchInit = () => { pushStandaloneGuard(); };
    window.addEventListener('pointerdown', onStandaloneTouchInit, { passive: true });

    onStandalonePopState = () => {
      if (!active) return;
      const atTopLevel = (
        !refs.modalOv.classList.contains('is-open') &&
        !ui.simOpen &&
        ui.tab === 'battle' &&
        !battleLoop.isRunning()
      );
      if (atTopLevel) {
        doExitWorld();
        return;
      }
      handleBackAction();
      pushStandaloneGuard();
    };
    window.addEventListener('popstate', onStandalonePopState);
  }

  const gearHold = bindParentGearHold(refs.hud, {
    onTrigger: openParentGateFlow,
    showToast: shell.showToast
  });

  rootEl.addEventListener('click', onClick);
  window.addEventListener('keydown', onKeyDown);

  const unsub = mergeStore.subscribe((snap, reason) => {
    if (reason === 'timer') { shell.renderHeader(snap); return; }
    if (ui.inBattle) { shell.renderHeader(snap); return; }
    shell.renderAll(false);
  });

  const stopPlayTimer = battleLoop.startPlayTimerTick(gearHold.isHolding);

  const { justClaimedLoginTickets } = mergeStore.loadProfile(options.profileId || mergeBridge.getProfileId());
  shell.renderAll(true);

  const loginBonus = justClaimedLoginTickets || mergeStore.consumePendingLoginReward();
  if (loginBonus > 0) {
    shell.showToast(`오늘의 접속 보상! 소환권 +${loginBonus}장`, 'ok');
  }

  const onPageHideSave = () => {
    if (mergeStore._loaded) mergeStore.save('bg_save');
  };
  const onVisibilitySave = () => {
    if (document.visibilityState === 'hidden' && mergeStore._loaded) {
      mergeStore.save('bg_save');
    }
  };
  window.addEventListener('pagehide', onPageHideSave);
  document.addEventListener('visibilitychange', onVisibilitySave);

  active = {
    rootEl,
    handleBack: handleBackAction,
    dispose: () => {
      stopPlayTimer();
      shell.clearToastTimer();
      gearHold.dispose();
      unsub();
      battleLoop.disposeStage();
      rootEl.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pagehide', onPageHideSave);
      document.removeEventListener('visibilitychange', onVisibilitySave);
      if (onStandalonePopState) window.removeEventListener('popstate', onStandalonePopState);
      if (onStandaloneTouchInit) window.removeEventListener('pointerdown', onStandaloneTouchInit);
      if (rootEl.parentNode) rootEl.parentNode.removeChild(rootEl);
    }
  };
  return active;
}

export function unmountMergeRpg({ invokeOnExit = false } = {}) {
  if (!active) return;
  const inst = active;
  active = null;
  inst.dispose();
  if (invokeOnExit) mergeBridge.requestExit();
  mergeBridge.clearMount();
}

export function isMergeRpgMounted() { return Boolean(active); }
export function recordDungeonClear(dungeonId, opts = {}) { return mergeStore.recordDungeonClear(dungeonId, opts); }
export function getDailyRewardStatus() { return mergeStore.getDailyRewardStatus(); }
export function getPlayTimeStatus() { return mergeStore.getPlayTimeStatus(); }
export function setPlayLimitMinutes(minutes) { return mergeStore.setPlayLimitMinutes(minutes); }
export function resetPlayTimer() { return mergeStore.resetPlayTimer(); }
export function reloadProfile(profileId) { return mergeStore.loadProfile(profileId || mergeBridge.getProfileId()); }
export function getMergeSummary() {
  const base = mergeStore.getSummary();
  return Object.assign(base, {
    potions: 0,
    mergeReadyCount: findMergeablePairs(mergeStore.state).length
  });
}

export function handleMergeRpgBack() {
  if (!active || typeof active.handleBack !== 'function') return false;
  return Boolean(active.handleBack());
}

export const mergeRpgMain = {
  mount: mountMergeRpg,
  unmount: unmountMergeRpg,
  isMounted: isMergeRpgMounted,
  handleBack: handleMergeRpgBack,
  recordDungeonClear,
  getDailyRewardStatus,
  getPlayTimeStatus,
  setPlayLimitMinutes,
  resetPlayTimer,
  reloadProfile,
  getSummary: getMergeSummary
};

const WorldApp = (window.WorldApp = window.WorldApp || {});
WorldApp.mergeRpg = mergeRpgMain;
window.dispatchEvent(new Event('mergerpg:ready'));

function bootStandaloneIfHost() {
  const host = document.getElementById('merge-standalone-host') || document.getElementById('merge-rpg-standalone');
  if (!host || active) return;
  try {
    host.innerHTML = '';
    mountMergeRpg({ parentEl: host, standalone: true });
  } catch (err) {
    console.error('[MergeRPG] standalone boot error:', err);
    host.innerHTML = `<div style="padding:20px;font-family:sans-serif;color:#b91c1c;background:#fff;min-height:100vh;">
      <h3>머지 RPG 실행 오류</h3>
      <pre style="white-space:pre-wrap;font-size:12px;">${String(err && err.stack ? err.stack : err)}</pre>
    </div>`;
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootStandaloneIfHost);
} else {
  bootStandaloneIfHost();
}

export default mergeRpgMain;
