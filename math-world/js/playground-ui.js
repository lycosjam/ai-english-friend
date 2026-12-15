/* =========================================================
 * js/playground-ui.js · 포켓몬 야외 놀이터 HUD · 기구 꾸미기 · 포켓몬 배치 UI
 * - 완전 독립 모듈 (모바일 세로모드 최우선 · Pointer Events 호환)
 * - 기구 탭 → 화면 최근접 임시 배치 → 바닥 드래그 이동 → 회전 / ✅ 완료 UX
 * - 보유 포켓몬 최대 3마리 선택 시트 (3D 14종 배지 표시)
 * ========================================================= */
import {
  PLAYGROUND_CATALOG,
  getPlaygroundItem
} from './world/playground-catalog.js?v=20261215a';
import {
  MAX_PLAYGROUND_PETS,
  getOwnedCount,
  getPlacedCount,
  getAvailableCount,
  buyPlaygroundItem,
  getOwnedPokemonIds,
  getActivePlaygroundPetIds,
  toggleActivePlaygroundPet
} from './world/playground-store.js?v=20261215e';
import { POKEMON_3D_IDS } from './world/pokemon-3d-catalog.js?v=20261214h';

const WorldApp = (window.WorldApp = window.WorldApp || {});

let rootEl = null;
let engineRef = null;
let callbacks = {};
let mounted = false;
let buildMode = false;
let currentDraft = null;
let petsSheetOpen = false;

function esc(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getCashNow() {
  try {
    if (WorldApp.state && typeof WorldApp.state.get === 'function') {
      return Math.max(0, Math.floor(Number(WorldApp.state.get().cash) || 0));
    }
  } catch (_) {}
  return 0;
}

function getPokemonMeta(pokeId) {
  const dex = WorldApp.pokemonDex;
  const info = (dex && typeof dex.getPokemonById === 'function') ? dex.getPokemonById(pokeId) : null;
  const name = (info && (info.ko || info.name)) || ('포켓몬 #' + pokeId);
  const imgPrimary = (dex && typeof dex.pokeHomeArtUrl === 'function') ? dex.pokeHomeArtUrl(pokeId) : '';
  const imgFallback = (dex && typeof dex.pokeArtUrl === 'function') ? dex.pokeArtUrl(pokeId) : '';
  const svgFallback = (dex && dex.POKEBALL_SVG) || '';
  return {
    id: pokeId,
    name,
    is3D: POKEMON_3D_IDS.has(Number(pokeId)),
    img: imgPrimary || imgFallback || svgFallback,
    fallback: imgFallback || svgFallback
  };
}

function playSoundSafe(kind) {
  try {
    if (window.MathBank && window.MathBank.sound) {
      if (kind === 'correct') window.MathBank.sound.playCorrect();
      else if (kind === 'victory') window.MathBank.sound.playVictory();
      else window.MathBank.sound.playPop();
    }
  } catch (_) {}
}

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

function getDraftReasonText(reason) {
  if (reason === 'portal_zone') return '포털 앞 금지';
  if (reason === 'house_zone') return '포켓몬 집 자리';
  if (reason === 'overlap') return '다른 기구와 겹침';
  if (reason === 'out_of_bounds') return '배치 영역 밖';
  return '배치 불가';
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

function renderTopToolbar() {
  const activePets = getActivePlaygroundPetIds();
  const petCount = activePets.length;
  const buildBtnHtml = buildMode
    ? '<button type="button" class="pg-pill-btn is-done" data-pg-act="toggle-build"><span>🎉</span><span>꾸미기 끝</span></button>'
    : '<button type="button" class="pg-pill-btn is-build" data-pg-act="toggle-build"><span>🛠️</span><span>꾸미기</span></button>';

  return (
    '<div class="pg-top-bar">' +
    '<div class="pg-top-badge">🎡 포켓몬 놀이터</div>' +
    '<div class="pg-top-actions">' +
    '<button type="button" class="pg-pill-btn is-pets" data-pg-act="open-pets"><span>🐾</span><span>친구 ' + petCount + '/' + MAX_PLAYGROUND_PETS + '</span></button>' +
    buildBtnHtml +
    '</div>' +
    '</div>'
  );
}

function renderDraftBar() {
  if (!buildMode || !currentDraft) return '';
  const def = getPlaygroundItem(currentDraft.itemId);
  const name = def ? def.name : '기구';
  const ico = def ? def.icon : '🎡';
  const valid = !!currentDraft.valid;
  const isMove = currentDraft.mode === 'move';
  const statusCls = valid ? 'is-ok' : 'is-bad';
  const statusTxt = valid ? '배치 가능 · 바닥 드래그로 이동' : ('🚫 ' + getDraftReasonText(currentDraft.reason));

  return (
    '<div class="pg-draft-dock" role="region" aria-label="기구 배치 조절">' +
    '<div class="pg-draft-head">' +
    '<span class="pg-draft-title">' + ico + ' ' + esc(name) + ' (' + currentDraft.fw + '×' + currentDraft.fd + ')</span>' +
    '<span class="pg-draft-status ' + statusCls + '">' + esc(statusTxt) + '</span>' +
    '</div>' +
    '<div class="pg-draft-btns">' +
    '<button type="button" class="pg-act-btn is-rot" data-pg-act="draft-rotate">🔄 회전</button>' +
    (isMove ? '<button type="button" class="pg-act-btn is-store" data-pg-act="draft-store">📦 넣기</button>' : '') +
    '<button type="button" class="pg-act-btn is-cancel" data-pg-act="draft-cancel">✕ 취소</button>' +
    '<button type="button" class="pg-act-btn is-confirm" data-pg-act="draft-confirm"' + (valid ? '' : ' disabled') + '>✅ 완료</button>' +
    '</div>' +
    '</div>'
  );
}

function renderBuildDrawer() {
  if (!buildMode || currentDraft) return '';
  const cash = getCashNow();

  const cardsHtml = PLAYGROUND_CATALOG.map((item) => {
    const owned = getOwnedCount(item.id);
    const placed = getPlacedCount(item.id);
    const avail = getAvailableCount(item.id);
    const canAfford = cash >= item.price;

    let badgeHtml = '';
    let ctaHtml = '';
    if (avail > 0) {
      badgeHtml = '<span class="pg-card-badge is-avail">배치 가능 ' + avail + '</span>';
      ctaHtml = '<span class="pg-card-cta is-place">터치해 배치</span>';
    } else if (item.price <= 0) {
      badgeHtml = '<span class="pg-card-badge is-placed">설치됨 ' + placed + '/' + owned + '</span>';
      ctaHtml = '<span class="pg-card-cta is-buy">무료 추가</span>';
    } else {
      badgeHtml = owned > 0
        ? '<span class="pg-card-badge is-placed">설치됨 ' + placed + '</span>'
        : '<span class="pg-card-badge is-lock">미보유</span>';
      ctaHtml = '<span class="pg-card-cta ' + (canAfford ? 'is-buy' : 'is-poor') + '">💰 ' + item.price + 'C</span>';
    }

    const extraBuyBtn = (avail > 0 && item.price > 0)
      ? '<button type="button" class="pg-card-plus" data-pg-buy-extra="' + esc(item.id) + '" title="하나 더 구매">+' + item.price + 'C</button>'
      : '';

    return (
      '<div class="pg-item-card' + (avail > 0 ? ' is-ready' : '') + '" data-pg-item="' + esc(item.id) + '">' +
      extraBuyBtn +
      '<div class="pg-card-ico">' + item.icon + '</div>' +
      '<div class="pg-card-name">' + esc(item.name) + '</div>' +
      '<div class="pg-card-size">' + item.footprint.w + '×' + item.footprint.d + 'm</div>' +
      badgeHtml +
      ctaHtml +
      '</div>'
    );
  }).join('');

  return (
    '<div class="pg-build-drawer" role="region" aria-label="놀이터 기구 서랍">' +
    '<div class="pg-drawer-head">' +
    '<span class="pg-drawer-tip">🛠️ 기구를 탭해 바로 배치 · 설치된 기구를 탭해 이동!</span>' +
    '<span class="pg-drawer-cash">💰 ' + cash.toLocaleString() + 'C</span>' +
    '</div>' +
    '<div class="pg-item-grid">' + cardsHtml + '</div>' +
    '</div>'
  );
}

function renderPetsSheet() {
  if (!petsSheetOpen) return '';
  const ownedIds = getOwnedPokemonIds();
  const activeIds = getActivePlaygroundPetIds();
  const activeSet = new Set(activeIds);

  const cards = ownedIds.map((id) => {
    const meta = getPokemonMeta(id);
    const isOn = activeSet.has(id);
    return (
      '<button type="button" class="pg-pet-card' + (isOn ? ' is-active' : '') + '" data-pg-pet-toggle="' + id + '">' +
      (meta.is3D ? '<span class="pg-pet-3d">3D</span>' : '<span class="pg-pet-2d">2D</span>') +
      (isOn ? '<span class="pg-pet-check">✓</span>' : '') +
      '<img class="pg-pet-img" src="' + esc(meta.img) + '" alt="' + esc(meta.name) + '" loading="lazy" onerror="this.onerror=null;this.src=\'' + esc(meta.fallback) + '\';" />' +
      '<span class="pg-pet-name">' + esc(meta.name) + '</span>' +
      '</button>'
    );
  }).join('');

  return (
    '<div class="pg-sheet-backdrop" data-pg-act="close-pets">' +
    '<div class="pg-sheet-panel" role="dialog" aria-modal="true" aria-label="놀이터 포켓몬 선택" data-pg-stop="1">' +
    '<div class="pg-sheet-head">' +
    '<h3>🐾 놀이터 친구 고르기 (' + activeIds.length + '/' + MAX_PLAYGROUND_PETS + ')</h3>' +
    '<button type="button" class="pg-sheet-close" data-pg-act="close-pets">✕</button>' +
    '</div>' +
    '<p class="pg-sheet-sub">보유한 포켓몬 중 최대 ' + MAX_PLAYGROUND_PETS + '마리를 놀이터에 부를 수 있어요!</p>' +
    '<div class="pg-pet-grid">' + cards + '</div>' +
    '<button type="button" class="pg-sheet-done" data-pg-act="close-pets">완료</button>' +
    '</div>' +
    '</div>'
  );
}

function render() {
  if (!mounted || !rootEl) return;
  rootEl.innerHTML =
    renderTopToolbar() +
    renderDraftBar() +
    renderBuildDrawer() +
    renderPetsSheet();
}

function handleItemCardAction(itemId) {
  const item = getPlaygroundItem(itemId);
  if (!item || !engineRef) return;

  const avail = getAvailableCount(item.id);
  if (avail > 0) {
    playSoundSafe('pop');
    const draft = engineRef.beginPlaygroundPlaceDraft(item.id);
    if (!draft) {
      notifyToast('⚠️ 배치할 공간이 부족해요!');
    }
    return;
  }

  // 미보유 또는 모두 설치됨 → 즉시 구매 후 바로 임시 배치 시작
  const res = buyPlaygroundItem(item.id);
  if (!res || !res.ok) {
    if (res && res.reason === 'not_enough_cash') {
      notifyToast('💰 캐쉬가 부족해요! (' + item.price + 'C 필요)');
    } else {
      notifyToast('⚠️ 기구를 구매할 수 없어요.');
    }
    return;
  }

  playSoundSafe('correct');
  notifyCash();
  notifyToast('🎉 ' + item.icon + ' ' + item.name + ' 구매 완료! 원하는 곳에 놓아 보세요.');
  engineRef.beginPlaygroundPlaceDraft(item.id);
  render();
}

function handleExtraBuy(itemId) {
  const item = getPlaygroundItem(itemId);
  if (!item) return;
  const res = buyPlaygroundItem(item.id);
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

  const extraBuyBtn = e.target.closest('[data-pg-buy-extra]');
  if (extraBuyBtn) {
    e.stopPropagation();
    handleExtraBuy(extraBuyBtn.getAttribute('data-pg-buy-extra'));
    return;
  }

  const petBtn = e.target.closest('[data-pg-pet-toggle]');
  if (petBtn) {
    e.stopPropagation();
    const pid = Number(petBtn.getAttribute('data-pg-pet-toggle'));
    const res = toggleActivePlaygroundPet(pid);
    if (res && res.ok) {
      playSoundSafe('pop');
      if (WorldApp.pokemonDex && typeof WorldApp.pokemonDex.playPokeCrySafe === 'function' && res.active) {
        WorldApp.pokemonDex.playPokeCrySafe(pid);
      }
      if (engineRef && engineRef.refreshPlaygroundFromStore) {
        engineRef.refreshPlaygroundFromStore();
      }
      render();
    } else if (res && res.reason === 'max_reached') {
      notifyToast('🐾 최대 ' + MAX_PLAYGROUND_PETS + '마리까지 함께 놀 수 있어요! 한 친구를 먼저 빼 주세요.');
    } else if (res && res.reason === 'min_one_required') {
      notifyToast('🐾 최소 1마리는 놀이터에 남겨 두어야 해요!');
    }
    return;
  }

  const actEl = e.target.closest('[data-pg-act]');
  if (actEl) {
    const act = actEl.getAttribute('data-pg-act');
    // backdrop 클릭 시 패널 내부 클릭은 무시
    if (act === 'close-pets' && actEl.classList.contains('pg-sheet-backdrop') && e.target !== actEl) {
      return;
    }
    e.stopPropagation();

    if (act === 'toggle-build') {
      playSoundSafe('pop');
      if (engineRef) engineRef.setPlaygroundBuildMode(!buildMode);
    } else if (act === 'open-pets') {
      playSoundSafe('pop');
      petsSheetOpen = true;
      render();
    } else if (act === 'close-pets') {
      petsSheetOpen = false;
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
    handleItemCardAction(cardEl.getAttribute('data-pg-item'));
  }
}

function stopCanvasPointerLeak(e) {
  if (e.target.closest('.pg-pill-btn, .pg-draft-dock, .pg-build-drawer, .pg-sheet-backdrop')) {
    e.stopPropagation();
  }
}

function mount(opts = {}) {
  engineRef = opts.engine || null;
  callbacks = opts || {};
  mounted = true;
  buildMode = !!(engineRef && engineRef.isPlaygroundBuildMode && engineRef.isPlaygroundBuildMode());
  currentDraft = (engineRef && engineRef.getPlaygroundDraftState) ? engineRef.getPlaygroundDraftState() : null;
  petsSheetOpen = false;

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
  petsSheetOpen = false;
  engineRef = null;
  callbacks = {};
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

function refresh() {
  if (!mounted) return;
  if (engineRef && typeof engineRef.isPlaygroundBuildMode === 'function') {
    buildMode = !!engineRef.isPlaygroundBuildMode();
  }
  if (engineRef && typeof engineRef.getPlaygroundDraftState === 'function') {
    currentDraft = engineRef.getPlaygroundDraftState();
  }
  render();
}

function onDraftChange(draft) {
  currentDraft = draft || null;
  render();
}

function onBuildModeChange(isBuild) {
  buildMode = !!isBuild;
  if (!buildMode) currentDraft = null;
  render();
}

function handleBack() {
  if (!mounted) return false;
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
  refresh,
  onDraftChange,
  onBuildModeChange,
  handleBack
};
