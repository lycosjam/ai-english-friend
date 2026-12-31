/* =========================================================
 * js/town/town-ui.js · 3D 직업 마을 HUD · 2탭 서랍 · 초슬림 편집 바 컨트롤러 (ESM)
 * ========================================================= */
import { getTownItem } from './town-data.js?v=20261231c';
import { getAvailableCount, buyTownItem } from './town-store.js?v=20261231c';
import {
  renderTownTopBar,
  renderTownDraftBar,
  renderTownBuildDrawer
} from './town-ui-views.js?v=20261231c';

const WorldApp = (window.WorldApp = window.WorldApp || {});

let rootEl = null;
let engineRef = null;
let callbacks = {};
let mounted = false;
let buildMode = false;
let currentDraft = null;
let activeTab = 'buildings';
let drawerCollapsed = false;
let draftMoveActive = true;

function getCashNow() {
  try {
    if (WorldApp.state && typeof WorldApp.state.get === 'function') {
      return Math.max(0, Math.floor(Number(WorldApp.state.get().cash) || 0));
    }
  } catch (_) {}
  return 0;
}

function playSoundSafe(kind) {
  try {
    if (window.MathBank && window.MathBank.sound) {
      if (kind === 'correct') window.MathBank.sound.playCorrect();
      else window.MathBank.sound.playPop();
    }
  } catch (_) {}
}

function notifyToast(msg) {
  if (callbacks && typeof callbacks.onToast === 'function') callbacks.onToast(msg);
}

function notifyCash() {
  if (callbacks && typeof callbacks.onCashChanged === 'function') callbacks.onCashChanged();
}

function ensureRoot() {
  if (rootEl && rootEl.parentNode) return rootEl;
  const shell = document.getElementById('game-shell') || document.body;
  let el = document.getElementById('town-ui-layer');
  if (!el) {
    el = document.createElement('div');
    el.id = 'town-ui-layer';
    el.className = 'town-ui-layer';
    shell.appendChild(el);
  }
  rootEl = el;
  return el;
}

function render() {
  if (!mounted || !rootEl) return;
  const cash = getCashNow();
  rootEl.innerHTML =
    renderTownTopBar({ buildMode }) +
    renderTownDraftBar({ buildMode, currentDraft, draftMoveActive }) +
    renderTownBuildDrawer({ buildMode, currentDraft, drawerCollapsed, activeTab, cash });
}

function handleItemClick(itemId) {
  const item = getTownItem(itemId);
  if (!item || !engineRef) return;

  const avail = getAvailableCount(item.id);
  if (avail > 0) {
    playSoundSafe('pop');
    const draft = engineRef.beginTownPlaceDraft(item.id);
    if (!draft) notifyToast('⚠️ 배치할 공간이 부족해요!');
    return;
  }

  const res = buyTownItem(item.id);
  if (!res || !res.ok) {
    if (res && res.reason === 'max_owned') {
      notifyToast(item.icon + ' ' + item.name + '은(는) 이미 보유 중이에요! 탭해서 옮길 수 있어요.');
    } else if (res && res.reason === 'not_enough_cash') {
      notifyToast('💰 캐쉬가 부족해요! (' + item.price + 'C 필요)');
    } else {
      notifyToast('⚠️ 아이템을 구매할 수 없어요.');
    }
    return;
  }

  playSoundSafe('correct');
  notifyCash();
  notifyToast('🎉 ' + item.icon + ' ' + item.name + ' 구매 완료! 원하는 곳에 놓아 보세요.');
  engineRef.beginTownPlaceDraft(item.id);
  render();
}

function handleExtraBuy(itemId) {
  const item = getTownItem(itemId);
  if (!item) return;
  const res = buyTownItem(item.id);
  if (!res || !res.ok) {
    if (res && res.reason === 'not_enough_cash') {
      notifyToast('💰 캐쉬가 부족해요! (' + item.price + 'C 필요)');
    }
    return;
  }
  playSoundSafe('correct');
  notifyCash();
  notifyToast('🛍️ ' + item.name + ' 1개 추가 구매! (보유 ' + res.ownedCount + '개)');
  render();
}

function onRootClick(e) {
  if (!mounted) return;

  const tabBtn = e.target.closest('[data-tn-tab]');
  if (tabBtn) {
    e.stopPropagation();
    const nextTab = tabBtn.getAttribute('data-tn-tab');
    if (nextTab && nextTab !== activeTab) {
      playSoundSafe('pop');
      activeTab = nextTab;
      render();
    }
    return;
  }

  const extraBtn = e.target.closest('[data-tn-buy-extra]');
  if (extraBtn) {
    e.stopPropagation();
    handleExtraBuy(extraBtn.getAttribute('data-tn-buy-extra'));
    return;
  }

  const actEl = e.target.closest('[data-tn-act]');
  if (actEl) {
    e.stopPropagation();
    const act = actEl.getAttribute('data-tn-act');
    if (act === 'toggle-build') {
      playSoundSafe('pop');
      if (engineRef) engineRef.setTownBuildMode(!buildMode);
    } else if (act === 'toggle-drawer') {
      playSoundSafe('pop');
      drawerCollapsed = !drawerCollapsed;
      render();
    } else if (act === 'draft-move-toggle') {
      playSoundSafe('pop');
      draftMoveActive = !draftMoveActive;
      if (engineRef && typeof engineRef.setTownDraftMoveActive === 'function') {
        engineRef.setTownDraftMoveActive(draftMoveActive);
      }
      render();
    } else if (act === 'draft-rotate') {
      if (engineRef) engineRef.rotateTownDraft();
    } else if (act === 'draft-store') {
      if (engineRef) {
        const r = engineRef.storeTownDraftToBag();
        if (r && r.ok) {
          playSoundSafe('pop');
          notifyToast('📦 보관함에 넣었어요! 서랍에서 다시 꺼낼 수 있어요.');
        }
      }
    } else if (act === 'draft-cancel') {
      playSoundSafe('pop');
      if (engineRef) engineRef.cancelTownDraft();
    } else if (act === 'draft-confirm') {
      if (engineRef) engineRef.confirmTownDraft();
    }
    return;
  }

  const cardEl = e.target.closest('[data-tn-item]');
  if (cardEl) {
    e.stopPropagation();
    handleItemClick(cardEl.getAttribute('data-tn-item'));
  }
}

function stopCanvasPointerLeak(e) {
  if (e.target.closest('.town-pill-btn, .town-build-drawer, .mw-slim-edit-bar, .mw-drawer-handle')) {
    e.stopPropagation();
  }
}

function mount(opts = {}) {
  engineRef = opts.engine || null;
  callbacks = opts || {};
  mounted = true;
  buildMode = !!(engineRef && engineRef.isTownBuildMode && engineRef.isTownBuildMode());
  currentDraft = (engineRef && engineRef.getTownDraftState) ? engineRef.getTownDraftState() : null;
  drawerCollapsed = false;
  draftMoveActive = true;

  const el = ensureRoot();
  el.classList.remove('is-hidden');
  el.removeEventListener('click', onRootClick);
  el.removeEventListener('pointerdown', stopCanvasPointerLeak);
  el.addEventListener('click', onRootClick);
  el.addEventListener('pointerdown', stopCanvasPointerLeak);
  render();
}

function unmount() {
  if (WorldApp.townClinic && typeof WorldApp.townClinic.forceClose === 'function') {
    WorldApp.townClinic.forceClose();
  }
  mounted = false;
  buildMode = false;
  currentDraft = null;
  drawerCollapsed = false;
  draftMoveActive = true;
  engineRef = null;
  callbacks = {};
  if (rootEl) {
    rootEl.removeEventListener('click', onRootClick);
    rootEl.removeEventListener('pointerdown', stopCanvasPointerLeak);
    rootEl.innerHTML = '';
    rootEl.classList.add('is-hidden');
  }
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
  render();
}

function onBuildModeChange(isBuild) {
  buildMode = !!isBuild;
  if (!buildMode) {
    currentDraft = null;
    drawerCollapsed = false;
    draftMoveActive = true;
  }
  render();
}

function refresh() {
  if (!mounted) return;
  if (engineRef && typeof engineRef.isTownBuildMode === 'function') {
    buildMode = !!engineRef.isTownBuildMode();
  }
  if (engineRef && typeof engineRef.getTownDraftState === 'function') {
    currentDraft = engineRef.getTownDraftState();
  }
  render();
}

function handleBack() {
  if (!mounted) return false;
  if (WorldApp.townClinic && typeof WorldApp.townClinic.isOpen === 'function' && WorldApp.townClinic.isOpen()) {
    const modalRoot = document.getElementById('world-modal-root');
    if (modalRoot && modalRoot.children.length > 0) return false;
    WorldApp.townClinic.exit();
    return true;
  }
  if (currentDraft && engineRef && typeof engineRef.cancelTownDraft === 'function') {
    engineRef.cancelTownDraft();
    return true;
  }
  if (buildMode && engineRef && typeof engineRef.setTownBuildMode === 'function') {
    engineRef.setTownBuildMode(false);
    return true;
  }
  return false;
}

WorldApp.townUI = {
  mount,
  unmount,
  isMounted: () => mounted,
  refresh,
  onDraftChange,
  onBuildModeChange,
  handleBack
};
