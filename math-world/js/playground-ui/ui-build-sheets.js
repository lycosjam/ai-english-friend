/* =========================================================
 * js/playground-ui/ui-build-sheets.js · 놀이터 상단 액션 바 · 임시 배치 바 · 기구 9종 서랍 · 포켓몬 선택 시트
 * - ESM 하위 모듈 (playground-ui.js에서 상대 import)
 * - 공용 UI 헬퍼(esc, getCashNow, playSoundSafe) 및 구매/배치 핸들러 제공
 * ========================================================= */
import {
  PLAYGROUND_CATALOG,
  getPlaygroundItem
} from '../world/playground-catalog.js?v=20261230a';
import {
  MAX_PLAYGROUND_PETS,
  getOwnedCount,
  getPlacedCount,
  getAvailableCount,
  buyPlaygroundItem,
  getOwnedPokemonIds,
  getActivePlaygroundPetIds,
  toggleActivePlaygroundPet
} from '../world/playground-store.js?v=20261230a';
import { POKEMON_3D_IDS } from '../world/pokemon-3d-catalog.js?v=20261230a';

export function esc(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function getCashNow() {
  try {
    const WorldApp = window.WorldApp;
    if (WorldApp && WorldApp.state && typeof WorldApp.state.get === 'function') {
      return Math.max(0, Math.floor(Number(WorldApp.state.get().cash) || 0));
    }
  } catch (_) {}
  return 0;
}

export function playSoundSafe(kind) {
  try {
    if (window.MathBank && window.MathBank.sound) {
      if (kind === 'correct') window.MathBank.sound.playCorrect();
      else if (kind === 'wrong') window.MathBank.sound.playWrong();
      else if (kind === 'victory') window.MathBank.sound.playVictory();
      else window.MathBank.sound.playPop();
    }
  } catch (_) {}
}

function getPokemonMeta(pokeId) {
  const WorldApp = window.WorldApp || {};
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

function getDraftReasonText(reason) {
  if (reason === 'portal_zone') return '포털 앞 금지';
  if (reason === 'house_zone') return '포켓몬 집 자리';
  if (reason === 'overlap') return '다른 기구와 겹침';
  if (reason === 'out_of_bounds') return '배치 영역 밖';
  return '배치 불가';
}

export function renderTopToolbar({ arenaActive, buildMode }) {
  if (arenaActive) return '';
  const activePets = getActivePlaygroundPetIds();
  const petCount = activePets.length;
  const buildBtnHtml = buildMode
    ? '<button type="button" class="pg-pill-btn is-done" data-pg-act="toggle-build"><span>🎉</span><span>꾸미기 끝</span></button>'
    : '<button type="button" class="pg-pill-btn is-build" data-pg-act="toggle-build"><span>🛠️</span><span>꾸미기</span></button>';

  return (
    '<div class="pg-top-bar">' +
    '<div class="pg-top-badge">🎡 포켓몬 놀이터</div>' +
    '<div class="pg-top-actions">' +
    '<button type="button" class="pg-pill-btn is-arena" data-pg-act="open-arena"><span>🏆</span><span>경기장</span></button>' +
    '<button type="button" class="pg-pill-btn is-pets" data-pg-act="open-pets"><span>🐾</span><span>' + petCount + '/' + MAX_PLAYGROUND_PETS + '</span></button>' +
    buildBtnHtml +
    '</div>' +
    '</div>'
  );
}

export function renderDraftBar({ arenaActive, buildMode, currentDraft, draftMoveActive }) {
  if (arenaActive || !buildMode || !currentDraft) return '';
  const def = getPlaygroundItem(currentDraft.itemId);
  const name = def ? def.name : '기구';
  const ico = def ? def.icon : '🎡';
  const valid = !!currentDraft.valid;
  const isMove = currentDraft.mode === 'move';
  const moveOn = draftMoveActive !== false;
  const statusCls = valid ? 'is-ok' : 'is-bad';
  const statusTxt = valid
    ? (moveOn ? '드래그 이동' : '화면 팬 중')
    : getDraftReasonText(currentDraft.reason);

  return (
    '<div class="mw-slim-edit-bar pg-draft-dock" role="region" aria-label="기구 편집 바">' +
    '<div class="mw-slim-meta">' +
    '<span class="mw-slim-title">' + ico + ' ' + esc(name) + ' (' + currentDraft.fw + '×' + currentDraft.fd + ')</span>' +
    '<span class="mw-slim-status ' + statusCls + '">' + esc(statusTxt) + '</span>' +
    '<button type="button" class="mw-slim-cancel" data-pg-act="draft-cancel" aria-label="취소">✕</button>' +
    '</div>' +
    '<div class="mw-slim-btns">' +
    '<button type="button" class="mw-slim-btn is-move' + (moveOn ? ' is-active' : '') + '" data-pg-act="draft-move-toggle">↔ 이동</button>' +
    '<button type="button" class="mw-slim-btn is-rot" data-pg-act="draft-rotate">↻ 회전</button>' +
    (isMove
      ? '<button type="button" class="mw-slim-btn is-store" data-pg-act="draft-store">📦 보관</button>'
      : '<button type="button" class="mw-slim-btn is-cancel-btn" data-pg-act="draft-cancel">✕ 취소</button>') +
    '<button type="button" class="mw-slim-btn is-confirm" data-pg-act="draft-confirm"' + (valid ? '' : ' disabled') + '>✓ 완료</button>' +
    '</div>' +
    '</div>'
  );
}

export function renderBuildDrawer({ arenaActive, buildMode, currentDraft, drawerCollapsed }) {
  if (arenaActive || !buildMode || currentDraft) return '';
  const cash = getCashNow();

  if (drawerCollapsed) {
    return (
      '<div class="pg-build-drawer mw-drawer-collapsed" role="region" aria-label="놀이터 기구 서랍 접힘">' +
      '<div class="mw-collapsed-bar">' +
      '<button type="button" class="mw-drawer-handle is-collapsed" data-pg-act="toggle-drawer">▲ 아이템 열기</button>' +
      '<span class="pg-drawer-cash">💰 ' + cash.toLocaleString() + 'C</span>' +
      '</div>' +
      '</div>'
    );
  }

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
    '<div class="mw-drawer-handle-row">' +
    '<button type="button" class="mw-drawer-handle" data-pg-act="toggle-drawer">▼ 접기</button>' +
    '<span class="pg-drawer-cash">💰 ' + cash.toLocaleString() + 'C</span>' +
    '</div>' +
    '<div class="pg-drawer-head">' +
    '<span class="pg-drawer-tip">🛠️ 바닥 위아래 드래그로 시점 이동 · 기구 탭해 편집!</span>' +
    '</div>' +
    '<div class="pg-item-grid">' + cardsHtml + '</div>' +
    '</div>'
  );
}

export function renderPetsSheet({ arenaActive, petsSheetOpen }) {
  if (arenaActive || !petsSheetOpen) return '';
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

export function handleItemCardAction(itemId, ctx) {
  const item = getPlaygroundItem(itemId);
  const engineRef = ctx.getEngine();
  if (!item || !engineRef) return;

  const avail = getAvailableCount(item.id);
  if (avail > 0) {
    playSoundSafe('pop');
    const draft = engineRef.beginPlaygroundPlaceDraft(item.id);
    if (!draft) {
      ctx.notifyToast('⚠️ 배치할 공간이 부족해요!');
    }
    return;
  }

  const res = buyPlaygroundItem(item.id);
  if (!res || !res.ok) {
    if (res && res.reason === 'not_enough_cash') {
      ctx.notifyToast('💰 캐쉬가 부족해요! (' + item.price + 'C 필요)');
    } else {
      ctx.notifyToast('⚠️ 기구를 구매할 수 없어요.');
    }
    return;
  }

  playSoundSafe('correct');
  ctx.notifyCash();
  ctx.notifyToast('🎉 ' + item.icon + ' ' + item.name + ' 구매 완료! 원하는 곳에 놓아 보세요.');
  engineRef.beginPlaygroundPlaceDraft(item.id);
  ctx.render();
}

export function handleExtraBuy(itemId, ctx) {
  const item = getPlaygroundItem(itemId);
  if (!item) return;
  const res = buyPlaygroundItem(item.id);
  if (!res || !res.ok) {
    if (res && res.reason === 'not_enough_cash') {
      ctx.notifyToast('💰 캐쉬가 부족해요! (' + item.price + 'C 필요)');
    }
    return;
  }
  playSoundSafe('correct');
  ctx.notifyCash();
  ctx.notifyToast('🛍️ ' + item.name + ' 1개 추가 구매! (보유 ' + res.ownedCount + '개)');
  ctx.render();
}

export function handlePetToggle(pid, ctx) {
  const WorldApp = window.WorldApp || {};
  const engineRef = ctx.getEngine();
  const res = toggleActivePlaygroundPet(pid);
  if (res && res.ok) {
    playSoundSafe('pop');
    if (WorldApp.pokemonDex && typeof WorldApp.pokemonDex.playPokeCrySafe === 'function' && res.active) {
      WorldApp.pokemonDex.playPokeCrySafe(pid);
    }
    if (engineRef && engineRef.refreshPlaygroundFromStore) {
      engineRef.refreshPlaygroundFromStore();
    }
    ctx.render();
  } else if (res && res.reason === 'max_reached') {
    ctx.notifyToast('🐾 최대 ' + MAX_PLAYGROUND_PETS + '마리까지 함께 놀 수 있어요! 한 친구를 먼저 빼 주세요.');
  } else if (res && res.reason === 'min_one_required') {
    ctx.notifyToast('🐾 최소 1마리는 놀이터에 남겨 두어야 해요!');
  }
}
