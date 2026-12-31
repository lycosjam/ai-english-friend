/* =========================================================
 * js/playground-ui.js · 포켓몬 야외 놀이터 HUD · 기구 꾸미기 · 포켓몬 배치 · 챌린지 경기장 UI 퍼사드
 * - 하위 모듈: js/playground-ui/ui-build-sheets.js, js/playground-ui/ui-arena-hud.js (Pattern B ESM)
 * - WorldApp.playgroundUI 공개 API 및 stopCanvasPointerLeak 버블링 차단 100% 보존
 * ========================================================= */
import {
  playSoundSafe,
  renderTopToolbar,
  renderDraftBar,
  renderBuildDrawer,
  renderPetsSheet,
  handleItemCardAction,
  handleExtraBuy,
  handlePetToggle
} from './playground-ui/ui-build-sheets.js?v=20261231a';
import {
  setArenaJumpButtonVisual,
  setShellArenaClass,
  createArenaHudController
} from './playground-ui/ui-arena-hud.js?v=20261230a';

const WorldApp = (window.WorldApp = window.WorldApp || {});

let rootEl = null;
let engineRef = null;
let callbacks = {};
let mounted = false;
let buildMode = false;
let currentDraft = null;
let drawerCollapsed = false;
let draftMoveActive = true;
let petsSheetOpen = false;

function notifyToast(msg) {
  if (callbacks && typeof callbacks.onToast === 'function') {
    callbacks.onToast(msg);
  }
}

function notifyCash() {
  if (callbacks && typeof callbacks.onCashChanged === 'function') {
    callbacks.onCashChanged();
  }
}

function ensureRoot() {
  if (rootEl && rootEl.parentNode) return rootEl;
  const shell = document.getElementById('game-shell') || document.body;
  let el = document.getElementById('playground-ui-layer');
  if (!el) {
    el = document.createElement('div');
    el.id = 'playground-ui-layer';
    el.className = 'pg-ui-layer';
    shell.appendChild(el);
  }
  rootEl = el;
  return el;
}

const arenaCtrl = createArenaHudController({
  getEngine: () => engineRef,
  isMounted: () => mounted,
  isBuildMode: () => buildMode,
  closePetsSheet: () => { petsSheetOpen = false; },
  notifyToast,
  notifyCash,
  render
});

const actionCtx = {
  getEngine: () => engineRef,
  notifyToast,
  notifyCash,
  render
};

function render() {
  if (!mounted || !rootEl) return;
  const arenaActive = arenaCtrl.isActive();
  if (arenaActive) {
    rootEl.innerHTML = arenaCtrl.renderArenaHudSkeleton() + arenaCtrl.renderArenaResultModal();
    arenaCtrl.applyCountdownOverlay();
    return;
  }
  rootEl.innerHTML =
    renderTopToolbar({ arenaActive, buildMode }) +
    renderDraftBar({ arenaActive, buildMode, currentDraft, draftMoveActive }) +
    renderBuildDrawer({ arenaActive, buildMode, currentDraft, drawerCollapsed }) +
    renderPetsSheet({ arenaActive, petsSheetOpen }) +
    arenaCtrl.renderArenaSheet();
}

function onRootClick(e) {
  if (!mounted) return;

  const startBtn = e.target.closest('[data-pg-arena-start]');
  if (startBtn) {
    e.stopPropagation();
    if (!startBtn.disabled) arenaCtrl.startArenaModeWithFee(startBtn.getAttribute('data-pg-arena-start'));
    return;
  }

  const retryBtn = e.target.closest('[data-pg-arena-retry]');
  if (retryBtn) {
    e.stopPropagation();
    if (!retryBtn.disabled) arenaCtrl.startArenaModeWithFee(retryBtn.getAttribute('data-pg-arena-retry'));
    return;
  }

  const extraBuyBtn = e.target.closest('[data-pg-buy-extra]');
  if (extraBuyBtn) {
    e.stopPropagation();
    handleExtraBuy(extraBuyBtn.getAttribute('data-pg-buy-extra'), actionCtx);
    return;
  }

  const petBtn = e.target.closest('[data-pg-pet-toggle]');
  if (petBtn) {
    e.stopPropagation();
    handlePetToggle(Number(petBtn.getAttribute('data-pg-pet-toggle')), actionCtx);
    return;
  }

  const actEl = e.target.closest('[data-pg-act]');
  if (actEl) {
    const act = actEl.getAttribute('data-pg-act');
    if ((act === 'close-pets' || act === 'close-arena') && actEl.classList.contains('pg-sheet-backdrop') && e.target !== actEl) {
      return;
    }
    e.stopPropagation();

    if (act === 'toggle-build') {
      playSoundSafe('pop');
      if (engineRef) engineRef.setPlaygroundBuildMode(!buildMode);
    } else if (act === 'toggle-drawer') {
      playSoundSafe('pop');
      drawerCollapsed = !drawerCollapsed;
      render();
    } else if (act === 'open-pets') {
      playSoundSafe('pop');
      petsSheetOpen = true;
      arenaCtrl.closeArenaSheet();
      render();
    } else if (act === 'close-pets') {
      petsSheetOpen = false;
      render();
    } else if (act === 'open-arena') {
      arenaCtrl.openArenaSheet();
    } else if (act === 'close-arena') {
      arenaCtrl.closeArenaSheet();
      render();
    } else if (act === 'reset-arena-records') {
      if (actEl.disabled) return;
      arenaCtrl.handleResetRecords();
    } else if (act === 'exit-arena') {
      playSoundSafe('pop');
      arenaCtrl.exitArenaToPlayground();
    } else if (act === 'draft-move-toggle') {
      playSoundSafe('pop');
      draftMoveActive = !draftMoveActive;
      if (engineRef && typeof engineRef.setPlaygroundDraftMoveActive === 'function') {
        engineRef.setPlaygroundDraftMoveActive(draftMoveActive);
      }
      render();
    } else if (act === 'draft-rotate') {
      if (engineRef) engineRef.rotatePlaygroundDraft();
    } else if (act === 'draft-store') {
      if (engineRef) {
        const r = engineRef.storePlaygroundDraftToBag();
        if (r && r.ok) {
          playSoundSafe('pop');
          notifyToast('📦 기구를 보관함에 넣었어요!');
        }
      }
    } else if (act === 'draft-cancel') {
      playSoundSafe('pop');
      if (engineRef) engineRef.cancelPlaygroundDraft();
    } else if (act === 'draft-confirm') {
      if (engineRef) engineRef.confirmPlaygroundDraft();
    }
    return;
  }

  const cardEl = e.target.closest('[data-pg-item]');
  if (cardEl) {
    e.stopPropagation();
    handleItemCardAction(cardEl.getAttribute('data-pg-item'), actionCtx);
  }
}

function stopCanvasPointerLeak(e) {
  if (e.target.closest('.pg-pill-btn, .pg-draft-dock, .pg-build-drawer, .mw-slim-edit-bar, .mw-drawer-handle, .pg-sheet-backdrop, .pg-arena-hud')) {
    e.stopPropagation();
  }
}

function mount(opts = {}) {
  engineRef = opts.engine || null;
  callbacks = opts || {};
  mounted = true;
  buildMode = !!(engineRef && engineRef.isPlaygroundBuildMode && engineRef.isPlaygroundBuildMode());
  currentDraft = (engineRef && engineRef.getPlaygroundDraftState) ? engineRef.getPlaygroundDraftState() : null;
  drawerCollapsed = false;
  draftMoveActive = true;
  petsSheetOpen = false;
  arenaCtrl.resetState();
  setShellArenaClass(false);
  setArenaJumpButtonVisual(null);

  const el = ensureRoot();
  el.classList.remove('is-hidden');
  el.removeEventListener('click', onRootClick);
  el.removeEventListener('pointerdown', stopCanvasPointerLeak);
  el.addEventListener('click', onRootClick);
  el.addEventListener('pointerdown', stopCanvasPointerLeak);
  render();
}

function unmount() {
  mounted = false;
  buildMode = false;
  currentDraft = null;
  drawerCollapsed = false;
  draftMoveActive = true;
  petsSheetOpen = false;
  arenaCtrl.resetState();
  engineRef = null;
  callbacks = {};
  setShellArenaClass(false);
  setArenaJumpButtonVisual(null);
  if (rootEl) {
    rootEl.removeEventListener('click', onRootClick);
    rootEl.removeEventListener('pointerdown', stopCanvasPointerLeak);
    rootEl.innerHTML = '';
    rootEl.classList.add('is-hidden');
  }
}

function isMounted() {
  return mounted;
}

function isArenaActive() {
  return arenaCtrl.isActive();
}

function refresh() {
  if (!mounted) return;
  if (engineRef && typeof engineRef.isPlaygroundBuildMode === 'function') {
    buildMode = !!engineRef.isPlaygroundBuildMode();
  }
  if (engineRef && typeof engineRef.getPlaygroundDraftState === 'function') {
    currentDraft = engineRef.getPlaygroundDraftState();
  }
  if (!arenaCtrl.isActive()) render();
}

function onDraftChange(draft) {
  const prevUid = currentDraft && currentDraft.uid;
  currentDraft = draft || null;
  if (currentDraft && currentDraft.mode === 'move' && currentDraft.uid !== prevUid) {
    drawerCollapsed = true;
    draftMoveActive = true;
  } else if (!currentDraft) {
    draftMoveActive = true;
  }
  if (!arenaCtrl.isActive()) render();
}

function onBuildModeChange(isBuild) {
  buildMode = !!isBuild;
  if (!buildMode) {
    currentDraft = null;
    drawerCollapsed = false;
    draftMoveActive = true;
  }
  if (!arenaCtrl.isActive()) render();
}

function handleBack() {
  if (!mounted) return false;
  if (arenaCtrl.isActive()) {
    arenaCtrl.exitArenaToPlayground();
    return true;
  }
  if (arenaCtrl.isSheetOpen()) {
    arenaCtrl.closeArenaSheet();
    render();
    return true;
  }
  if (petsSheetOpen) {
    petsSheetOpen = false;
    render();
    return true;
  }
  if (currentDraft && engineRef && typeof engineRef.cancelPlaygroundDraft === 'function') {
    engineRef.cancelPlaygroundDraft();
    return true;
  }
  if (buildMode && engineRef && typeof engineRef.setPlaygroundBuildMode === 'function') {
    engineRef.setPlaygroundBuildMode(false);
    return true;
  }
  return false;
}

WorldApp.playgroundUI = {
  mount,
  unmount,
  isMounted,
  isArenaActive,
  refresh,
  onDraftChange,
  onBuildModeChange,
  openArenaSheet: arenaCtrl.openArenaSheet,
  onArenaHud: arenaCtrl.onArenaHud,
  onArenaCountdown: arenaCtrl.onArenaCountdown,
  onArenaFinish: arenaCtrl.onArenaFinish,
  handleBack
};
