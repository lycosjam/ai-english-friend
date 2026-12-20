/* =========================================================
 * js/playground-ui.js · 포켓몬 야외 놀이터 HUD · 기구 꾸미기 · 포켓몬 배치 · 챌린지 경기장 UI
 * - 완전 독립 모듈 (모바일 세로모드 최우선 · Pointer Events 호환)
 * - 기구 탭 → 화면 최근접 임시 배치 → 바닥 드래그 이동 → 회전 / ✅ 완료 UX
 * - 보유 포켓몬 최대 3마리 선택 시트 (3D 14종 배지 표시)
 * - 챌린지 경기장(눈썰매 · 레이싱): 모드 선택 시트 / TOP 5 기록 / 주행 HUD / 완주 결과 모달
 * ========================================================= */
import {
  PLAYGROUND_CATALOG,
  getPlaygroundItem
} from './world/playground-catalog.js?v=20261218c';
import {
  ARENA_ENTRY_FEE
} from './world/arena/arena-config.js?v=20261220e';
import {
  MAX_PLAYGROUND_PETS,
  getOwnedCount,
  getPlacedCount,
  getAvailableCount,
  buyPlaygroundItem,
  getOwnedPokemonIds,
  getActivePlaygroundPetIds,
  toggleActivePlaygroundPet,
  getArenaState,
  payArenaEntryFee,
  recordArenaResult,
  resetArenaRecords
} from './world/playground-store.js?v=20261220e';
import { POKEMON_3D_IDS } from './world/pokemon-3d-catalog.js?v=20261215g';

const WorldApp = (window.WorldApp = window.WorldApp || {});

let rootEl = null;
let engineRef = null;
let callbacks = {};
let mounted = false;
let buildMode = false;
let currentDraft = null;
let petsSheetOpen = false;

// 챌린지 경기장 상태
let arenaSheetOpen = false;
let arenaActive = false;
let arenaMode = null;       // 'sled' | 'race'
let arenaResult = null;     // { run, record } | null
let arenaCountdown = '';
let lastItemBannerSeq = 0;
let itemBannerTimer = null;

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
      else if (kind === 'wrong') window.MathBank.sound.playWrong();
      else if (kind === 'victory') window.MathBank.sound.playVictory();
      else window.MathBank.sound.playPop();
    }
  } catch (_) {}
}

function celebrateNewRecord() {
  playSoundSafe('victory');
  try {
    if (window.MathBank && window.MathBank.sound && typeof window.MathBank.sound.burstConfetti === 'function') {
      window.MathBank.sound.burstConfetti(42);
    }
    if (typeof window.confetti === 'function') {
      window.confetti({ particleCount: 70, spread: 75, origin: { y: 0.55 } });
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

function formatSec(sec) {
  if (sec == null || !Number.isFinite(Number(sec)) || Number(sec) <= 0) return '-';
  return Number(sec).toFixed(2) + '초';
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

function setArenaJumpButtonVisual(mode, readyRatio = 1, boostActive = false) {
  const btn = document.getElementById('btn-jump');
  if (!btn) return;
  const ico = btn.querySelector('.jump-ico');
  const lbl = btn.querySelector('.jump-lbl');

  if (!mode) {
    btn.classList.remove('is-arena-boost', 'is-cooldown');
    btn.setAttribute('aria-label', '점프');
    if (ico) ico.textContent = '⬆️';
    if (lbl) lbl.textContent = '점프';
    return;
  }

  if (mode === 'race') {
    btn.classList.add('is-arena-boost');
    btn.classList.toggle('is-cooldown', readyRatio < 1 && !boostActive);
    btn.setAttribute('aria-label', '부스터');
    if (ico) ico.textContent = '🔥';
    if (lbl) lbl.textContent = boostActive ? '질주!' : (readyRatio >= 1 ? '부스터' : Math.round(readyRatio * 100) + '%');
  } else {
    btn.classList.remove('is-arena-boost');
    btn.classList.toggle('is-cooldown', readyRatio < 1);
    btn.setAttribute('aria-label', '점프');
    if (ico) ico.textContent = '⬆️';
    if (lbl) lbl.textContent = readyRatio >= 1 ? '점프' : '준비';
  }
}

function setShellArenaClass(on) {
  const shell = document.getElementById('game-shell');
  if (shell) shell.classList.toggle('is-playground-arena', !!on);
}

function renderTopToolbar() {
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

function renderDraftBar() {
  if (arenaActive || !buildMode || !currentDraft) return '';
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
  if (arenaActive || !buildMode || currentDraft) return '';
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

function renderArenaHistoryRows(list, kind) {
  if (!Array.isArray(list) || list.length === 0) {
    return '<div class="pg-arena-empty">아직 기록이 없어요! 첫 기록을 남겨 보세요.</div>';
  }
  return list.map((it, idx) => {
    const val = kind === 'sled' ? (it.score + '점') : formatSec(it.timeSec);
    return (
      '<div class="pg-arena-hist-row">' +
      '<span class="pg-hist-no">#' + (idx + 1) + '</span>' +
      '<span class="pg-hist-val">' + esc(val) + '</span>' +
      '<span class="pg-hist-rank">' + it.rank + '위</span>' +
      '<span class="pg-hist-date">' + esc(String(it.date || '').slice(5)) + '</span>' +
      '</div>'
    );
  }).join('');
}

function renderArenaSheet() {
  if (!arenaSheetOpen || arenaActive) return '';
  const cash = getCashNow();
  const canAfford = cash >= ARENA_ENTRY_FEE;
  const arena = getArenaState();

  return (
    '<div class="pg-sheet-backdrop" data-pg-act="close-arena">' +
    '<div class="pg-sheet-panel pg-arena-sheet" role="dialog" aria-modal="true" aria-label="포켓몬 챌린지 경기장" data-pg-stop="1">' +
    '<div class="pg-sheet-head">' +
    '<h3>🏆 포켓몬 챌린지 경기장</h3>' +
    '<button type="button" class="pg-sheet-close" data-pg-act="close-arena">✕</button>' +
    '</div>' +
    '<div class="pg-arena-fee-bar">' +
    '<span>🎟️ 이용요금: <b>' + ARENA_ENTRY_FEE + '캐시</b> / 1회</span>' +
    '<span class="pg-arena-cash' + (canAfford ? '' : ' is-low') + '">💰 ' + cash.toLocaleString() + 'C</span>' +
    '</div>' +
    '<div class="pg-arena-cards">' +
    // 눈썰매 카드
    '<div class="pg-arena-card is-sled">' +
    '<div class="pg-arena-card-head">' +
    '<span class="pg-arena-card-title">🛷 눈썰매 롱 코스</span>' +
    '<span class="pg-arena-card-pb">최고 <b>' + (arena.sledBestScore || 0) + '점</b></span>' +
    '</div>' +
    '<p class="pg-arena-card-desc">540m S자 슬라롬 · 갈림길 · 바나나 · 무지개 ? 아이템!</p>' +
    '<div class="pg-arena-history">' +
    '<div class="pg-arena-hist-title">🏅 내 TOP 5 기록</div>' +
    renderArenaHistoryRows(arena.sledHistory, 'sled') +
    '</div>' +
    '<button type="button" class="pg-arena-start-btn is-sled" data-pg-arena-start="sled"' + (canAfford ? '' : ' disabled') + '>' +
    (canAfford ? ('🛷 ' + ARENA_ENTRY_FEE + '캐시로 출발!') : ('💰 ' + ARENA_ENTRY_FEE + '캐시가 필요해요')) +
    '</button>' +
    '</div>' +
    // 레이싱 카드
    '<div class="pg-arena-card is-race">' +
    '<div class="pg-arena-card-head">' +
    '<span class="pg-arena-card-title">🏎️ 레이싱 롱 코스</span>' +
    '<span class="pg-arena-card-pb">최고 <b>' + formatSec(arena.raceBestSec) + '</b> · 우승 ' + (arena.raceWins || 0) + '회</span>' +
    '</div>' +
    '<p class="pg-arena-card-desc">540m 3단 S자 · 고가다리 · 헤어핀 · 바나나 & ? 아이템!</p>' +
    '<div class="pg-arena-history">' +
    '<div class="pg-arena-hist-title">🏅 내 TOP 5 기록</div>' +
    renderArenaHistoryRows(arena.raceHistory, 'race') +
    '</div>' +
    '<button type="button" class="pg-arena-start-btn is-race" data-pg-arena-start="race"' + (canAfford ? '' : ' disabled') + '>' +
    (canAfford ? ('🏎️ ' + ARENA_ENTRY_FEE + '캐시로 출발!') : ('💰 ' + ARENA_ENTRY_FEE + '캐시가 필요해요')) +
    '</button>' +
    '</div>' +
    '</div>' +
    '<button type="button" class="pg-arena-reset-btn" data-pg-act="reset-arena-records"' +
    ((!(arena.sledHistory && arena.sledHistory.length) && !(arena.sledBestScore > 0) && !(arena.raceHistory && arena.raceHistory.length) && arena.raceBestSec == null && !(arena.raceWins > 0)) ? ' disabled' : '') +
    '>🗑️ 눈썰매·레이싱 기록 초기화</button>' +
    '</div>' +
    '</div>'
  );
}

function renderArenaHudSkeleton() {
  const arena = getArenaState();
  const isRace = arenaMode === 'race';
  const pbLabel = isRace
    ? (arena.raceBestSec != null ? ('최고 ' + formatSec(arena.raceBestSec)) : '첫 기록 도전!')
    : (arena.sledBestScore > 0 ? ('최고 ' + arena.sledBestScore + '점') : '첫 기록 도전!');

  const minimapHtml = '<canvas id="pg-arena-minimap" class="pg-arena-minimap" width="116" height="116" aria-label="트랙 미니맵"></canvas>';

  return (
    '<div class="pg-arena-hud" id="pg-arena-hud">' +
    '<div class="pg-arena-hud-main">' +
    '<span class="pg-ah-chip is-val" id="pg-ah-val">' + (isRace ? '⏱️ 0.00초' : '⭐ 0점') + '</span>' +
    '<span class="pg-ah-chip is-pb" id="pg-ah-pb">🎯 ' + esc(pbLabel) + '</span>' +
    '<span class="pg-ah-chip is-prog" id="pg-ah-prog">' + (isRace ? '🏁 0% · S1/5' : '📏 540m · 1/5') + '</span>' +
    '<span class="pg-ah-chip is-rank" id="pg-ah-rank">1위/4</span>' +
    '<button type="button" class="pg-ah-exit" data-pg-act="exit-arena">🚪 나가기</button>' +
    '</div>' +
    '</div>' +
    '<div class="pg-arena-item-banner is-hidden" id="pg-arena-item-banner"></div>' +
    '<div class="pg-arena-warn-pill is-hidden" id="pg-arena-warn-pill">⚠️ 몬스터볼 접근! 좌우로 피하세요!</div>' +
    minimapHtml +
    '<div class="pg-arena-countdown is-hidden" id="pg-arena-countdown"></div>'
  );
}

function renderArenaResultModal() {
  if (!arenaResult) return '';
  const { run, record } = arenaResult;
  const isRace = run.mode === 'race';
  const cash = getCashNow();
  const canRetry = cash >= ARENA_ENTRY_FEE;

  let recordHtml = '';
  if (record && record.isNewRecord) {
    let deltaTxt = '첫 기록 달성!';
    if (isRace && record.delta != null && record.delta < 0) {
      deltaTxt = record.delta.toFixed(2) + '초 단축!';
    } else if (!isRace && record.delta > 0) {
      deltaTxt = '+' + record.delta + '점 갱신!';
    }
    recordHtml =
      '<div class="pg-new-record-box">' +
      '<div class="pg-new-record-badge">🎉 NEW RECORD!</div>' +
      '<div class="pg-record-delta">' + esc(deltaTxt) + '</div>' +
      '</div>';
  } else if (record) {
    const prevTxt = isRace ? formatSec(record.newBest) : ((record.newBest || 0) + '점');
    recordHtml = '<div class="pg-record-sub">내 최고 기록: <b>' + esc(prevTxt) + '</b></div>';
  }

  const standingsHtml = (Array.isArray(run.standings) ? run.standings : []).map((st) => {
    const medal = st.rank === 1 ? '🥇' : (st.rank === 2 ? '🥈' : (st.rank === 3 ? '🥉' : '4위'));
    return (
      '<div class="pg-standing-row' + (st.isHero ? ' is-hero' : '') + '">' +
      '<span class="pg-st-rank">' + medal + '</span>' +
      '<span class="pg-st-name">' + esc(st.name) + '</span>' +
      '</div>'
    );
  }).join('');

  const detailHtml = isRace
    ? ('<div class="pg-res-score">' + formatSec(run.timeSec) + '</div>')
    : (
      '<div class="pg-res-score">' + run.score + '점</div>' +
      '<div class="pg-res-breakdown">' +
      '<span>❄️ 별 ' + run.starsCollected + '개 (+' + run.starScore + ')</span>' +
      (run.gatesPassed > 0 ? ('<span>🚩 게이트 ' + run.gatesPassed + '회 (+' + run.gateScore + ')</span>') : '') +
      '<span>🌈 점프 ' + run.rampsHit + '회 (+' + run.jumpScore + ')</span>' +
      '<span>🏅 순위 (+' + run.rankBonus + ')</span>' +
      '</div>'
    );

  return (
    '<div class="pg-sheet-backdrop pg-result-backdrop">' +
    '<div class="pg-sheet-panel pg-arena-result-modal" role="dialog" aria-modal="true" aria-label="경기 결과" data-pg-stop="1">' +
    '<div class="pg-res-head">' +
    '<div class="pg-res-rank">' + (run.rank === 1 ? '🏆 1위 우승!' : ('🎉 ' + run.rank + '위 완주!')) + '</div>' +
    '<div class="pg-res-mode">' + (isRace ? '🏎️ 그랑프리 1바퀴 대장정' : '🛷 540m 눈썰매 대장정') + '</div>' +
    '</div>' +
    detailHtml +
    recordHtml +
    '<div class="pg-standings-list">' + standingsHtml + '</div>' +
    '<div class="pg-res-cash-info">남은 캐시: 💰 <b>' + cash.toLocaleString() + 'C</b></div>' +
    '<div class="pg-res-btns">' +
    '<button type="button" class="pg-arena-start-btn is-retry" data-pg-arena-retry="' + esc(run.mode) + '"' + (canRetry ? '' : ' disabled') + '>' +
    (canRetry ? ('🔄 다시 하기 (' + ARENA_ENTRY_FEE + '캐시)') : ('💰 캐시 부족 (' + ARENA_ENTRY_FEE + '캐시 필요)')) +
    '</button>' +
    '<button type="button" class="pg-res-exit-btn" data-pg-act="exit-arena">🎡 놀이터로 돌아가기</button>' +
    '</div>' +
    '</div>' +
    '</div>'
  );
}

function render() {
  if (!mounted || !rootEl) return;
  if (arenaActive) {
    rootEl.innerHTML = renderArenaHudSkeleton() + renderArenaResultModal();
    if (arenaCountdown) {
      const cdEl = document.getElementById('pg-arena-countdown');
      if (cdEl) {
        cdEl.textContent = arenaCountdown;
        cdEl.classList.remove('is-hidden');
      }
    }
    return;
  }
  rootEl.innerHTML =
    renderTopToolbar() +
    renderDraftBar() +
    renderBuildDrawer() +
    renderPetsSheet() +
    renderArenaSheet();
}

function startArenaModeWithFee(mode) {
  if (!engineRef || typeof engineRef.enterPlaygroundArena !== 'function') {
    notifyToast('⚠️ 경기장을 준비 중이에요!');
    return;
  }
  const targetMode = mode === 'race' ? 'race' : 'sled';
  const pay = payArenaEntryFee();
  if (!pay || !pay.ok) {
    playSoundSafe('wrong');
    notifyToast('💰 캐시가 부족해요! (' + ARENA_ENTRY_FEE + '캐시 필요)');
    render();
    return;
  }

  playSoundSafe('correct');
  notifyCash();
  const arena = getArenaState();
  const activePetIds = getActivePlaygroundPetIds();

  arenaSheetOpen = false;
  petsSheetOpen = false;
  arenaActive = true;
  arenaMode = targetMode;
  arenaResult = null;
  arenaCountdown = '';
  lastItemBannerSeq = 0;
  if (itemBannerTimer) { clearTimeout(itemBannerTimer); itemBannerTimer = null; }

  setShellArenaClass(true);
  setArenaJumpButtonVisual(targetMode, 1, false);
  render();

  engineRef.enterPlaygroundArena(targetMode, {
    activePetIds,
    bestScore: arena.sledBestScore || 0,
    bestTimeSec: arena.raceBestSec
  });
  notifyToast((targetMode === 'race' ? '🏎️ 레이싱' : '🛷 눈썰매') + ' 출발! (-' + ARENA_ENTRY_FEE + '캐시)');
}

function exitArenaToPlayground() {
  arenaActive = false;
  arenaMode = null;
  arenaResult = null;
  arenaCountdown = '';
  arenaSheetOpen = false;
  lastItemBannerSeq = 0;
  if (itemBannerTimer) { clearTimeout(itemBannerTimer); itemBannerTimer = null; }
  setShellArenaClass(false);
  setArenaJumpButtonVisual(null);
  if (engineRef && typeof engineRef.exitPlaygroundArena === 'function') {
    engineRef.exitPlaygroundArena();
  }
  notifyCash();
  render();
}

function openArenaSheet() {
  if (!mounted || arenaActive) return;
  if (buildMode && engineRef && typeof engineRef.setPlaygroundBuildMode === 'function') {
    engineRef.setPlaygroundBuildMode(false);
  }
  petsSheetOpen = false;
  arenaSheetOpen = true;
  playSoundSafe('pop');
  render();
}

function onArenaCountdown(text) {
  arenaCountdown = String(text || '');
  const cdEl = document.getElementById('pg-arena-countdown');
  if (!cdEl) return;
  if (!arenaCountdown) {
    cdEl.classList.add('is-hidden');
    cdEl.textContent = '';
  } else {
    cdEl.textContent = arenaCountdown;
    cdEl.classList.remove('is-hidden');
    cdEl.classList.toggle('is-go', arenaCountdown === 'GO!');
  }
}

function drawArenaMinimap(minimap) {
  if (!minimap || !Array.isArray(minimap.outline) || minimap.outline.length < 3) return;
  const cvs = document.getElementById('pg-arena-minimap');
  if (!cvs || !cvs.getContext) return;
  const ctx = cvs.getContext('2d');
  const W = cvs.width;
  const H = cvs.height;
  const isClosed = minimap.closed !== false;

  ctx.clearRect(0, 0, W, H);

  // 안쪽 지름길 (레이싱 전용 점선 시안)
  if (isClosed && Array.isArray(minimap.shortcutOutline) && minimap.shortcutOutline.length >= 2) {
    ctx.save();
    ctx.beginPath();
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = '#38BDF8';
    ctx.lineCap = 'round';
    minimap.shortcutOutline.forEach((pt, idx) => {
      const px = pt.nx * W;
      const py = pt.ny * H;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.restore();
  }

  // 메인 트랙 윤곽선 (레이싱은 폐곡선, 눈썰매는 S자 열린 코스)
  ctx.save();
  ctx.beginPath();
  minimap.outline.forEach((pt, idx) => {
    const px = pt.nx * W;
    const py = pt.ny * H;
    if (idx === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  if (isClosed) ctx.closePath();
  ctx.lineWidth = isClosed ? 7.5 : 8.5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.stroke();
  ctx.lineWidth = isClosed ? 4.2 : 5.0;
  ctx.strokeStyle = isClosed ? 'rgba(241, 245, 249, 0.92)' : 'rgba(186, 230, 253, 0.96)';
  ctx.stroke();
  ctx.restore();

  // 스타트 / 피니시 점
  if (minimap.startPt) {
    ctx.beginPath();
    ctx.fillStyle = isClosed ? '#FFFFFF' : '#4ADE80';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.5;
    ctx.arc(minimap.startPt.nx * W, minimap.startPt.ny * H, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  if (!isClosed && minimap.finishPt) {
    ctx.beginPath();
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.6;
    ctx.arc(minimap.finishPt.nx * W, minimap.finishPt.ny * H, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 레이서 위치 (포켓몬 AI 파란 점 → 영웅 노란 점 최상단)
  const racers = Array.isArray(minimap.racers) ? minimap.racers : [];
  racers.forEach((r) => {
    if (r.isHero) return;
    ctx.beginPath();
    ctx.fillStyle = '#38BDF8';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.6;
    ctx.arc(r.nx * W, r.ny * H, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
  const heroDot = racers.find((r) => r.isHero);
  if (heroDot) {
    ctx.beginPath();
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.2;
    ctx.arc(heroDot.nx * W, heroDot.ny * H, 5.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function showArenaItemBanner(banner) {
  const el = document.getElementById('pg-arena-item-banner');
  if (!el || !banner) return;
  el.textContent = banner.text || '';
  el.className = 'pg-arena-item-banner is-' + (banner.kind || 'turbo');
  // 애니메이션 재시작
  void el.offsetWidth;
  el.classList.add('is-pop');
  if (itemBannerTimer) clearTimeout(itemBannerTimer);
  itemBannerTimer = setTimeout(() => {
    const cur = document.getElementById('pg-arena-item-banner');
    if (cur) cur.classList.add('is-hidden');
  }, 1700);
}

function onArenaHud(hud) {
  if (!arenaActive || !hud) return;
  const valEl = document.getElementById('pg-ah-val');
  const pbEl = document.getElementById('pg-ah-pb');
  const progEl = document.getElementById('pg-ah-prog');
  const rankEl = document.getElementById('pg-ah-rank');
  const warnEl = document.getElementById('pg-arena-warn-pill');

  const isRace = hud.mode === 'race';
  if (valEl) {
    valEl.textContent = isRace ? ('⏱️ ' + formatSec(hud.timeSec)) : ('⭐ ' + (hud.score || 0) + '점');
  }
  if (pbEl) {
    if (isRace) {
      pbEl.textContent = hud.bestTimeSec != null ? ('🎯 최고 ' + formatSec(hud.bestTimeSec)) : '🎯 첫 기록 도전!';
      pbEl.classList.remove('is-beaten');
    } else if (hud.bestScore > 0 && hud.score > hud.bestScore) {
      pbEl.textContent = '🎉 신기록! (+' + (hud.score - hud.bestScore) + ')';
      pbEl.classList.add('is-beaten');
    } else {
      pbEl.textContent = hud.bestScore > 0 ? ('🎯 최고 ' + hud.bestScore + '점') : '🎯 첫 기록 도전!';
      pbEl.classList.remove('is-beaten');
    }
  }
  if (progEl) {
    const sec = hud.sector || 1;
    const tot = hud.totalSectors || 5;
    if (isRace) {
      progEl.textContent = '🏁 ' + (hud.progressPct || 0) + '% · S' + sec + '/' + tot;
    } else {
      progEl.textContent = '📏 ' + (hud.remainMeters || 0) + 'm · ' + sec + '/' + tot;
    }
  }
  if (rankEl) {
    rankEl.textContent = (hud.rank || 1) + '위/' + (hud.totalRacers || 4);
    rankEl.classList.toggle('is-first', (hud.rank || 1) === 1);
  }
  if (warnEl) {
    warnEl.classList.toggle('is-hidden', !hud.incomingWarning);
  }
  if (hud.itemBanner && hud.itemBanner.seq && hud.itemBanner.seq !== lastItemBannerSeq) {
    lastItemBannerSeq = hud.itemBanner.seq;
    showArenaItemBanner(hud.itemBanner);
  }
  if (hud.minimap) {
    drawArenaMinimap(hud.minimap);
  }

  setArenaJumpButtonVisual(hud.mode, hud.boostReadyRatio != null ? hud.boostReadyRatio : 1, !!hud.boostActive);
}

function onArenaFinish(result) {
  if (!arenaActive || !result) return;
  const record = recordArenaResult(result.mode, result);
  arenaResult = { run: result, record };
  arenaCountdown = '';
  notifyCash();
  render();
  if (record && record.isNewRecord) {
    celebrateNewRecord();
  }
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

  const startBtn = e.target.closest('[data-pg-arena-start]');
  if (startBtn) {
    e.stopPropagation();
    if (!startBtn.disabled) startArenaModeWithFee(startBtn.getAttribute('data-pg-arena-start'));
    return;
  }

  const retryBtn = e.target.closest('[data-pg-arena-retry]');
  if (retryBtn) {
    e.stopPropagation();
    if (!retryBtn.disabled) startArenaModeWithFee(retryBtn.getAttribute('data-pg-arena-retry'));
    return;
  }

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
    if ((act === 'close-pets' || act === 'close-arena') && actEl.classList.contains('pg-sheet-backdrop') && e.target !== actEl) {
      return;
    }
    e.stopPropagation();

    if (act === 'toggle-build') {
      playSoundSafe('pop');
      if (engineRef) engineRef.setPlaygroundBuildMode(!buildMode);
    } else if (act === 'open-pets') {
      playSoundSafe('pop');
      petsSheetOpen = true;
      arenaSheetOpen = false;
      render();
    } else if (act === 'close-pets') {
      petsSheetOpen = false;
      render();
    } else if (act === 'open-arena') {
      openArenaSheet();
    } else if (act === 'close-arena') {
      arenaSheetOpen = false;
      render();
    } else if (act === 'reset-arena-records') {
      if (actEl.disabled) return;
      if (window.confirm('현재 프로필의 눈썰매와 레이싱 기록을 모두 초기화할까요?')) {
        resetArenaRecords();
        playSoundSafe('pop');
        notifyToast('🗑️ 눈썰매·레이싱 기록을 초기화했어요!');
        render();
      }
    } else if (act === 'exit-arena') {
      playSoundSafe('pop');
      exitArenaToPlayground();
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
  if (e.target.closest('.pg-pill-btn, .pg-draft-dock, .pg-build-drawer, .pg-sheet-backdrop, .pg-arena-hud')) {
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
  arenaSheetOpen = false;
  arenaActive = false;
  arenaMode = null;
  arenaResult = null;
  arenaCountdown = '';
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
  petsSheetOpen = false;
  arenaSheetOpen = false;
  arenaActive = false;
  arenaMode = null;
  arenaResult = null;
  arenaCountdown = '';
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
  return arenaActive;
}

function refresh() {
  if (!mounted) return;
  if (engineRef && typeof engineRef.isPlaygroundBuildMode === 'function') {
    buildMode = !!engineRef.isPlaygroundBuildMode();
  }
  if (engineRef && typeof engineRef.getPlaygroundDraftState === 'function') {
    currentDraft = engineRef.getPlaygroundDraftState();
  }
  if (!arenaActive) render();
}

function onDraftChange(draft) {
  currentDraft = draft || null;
  if (!arenaActive) render();
}

function onBuildModeChange(isBuild) {
  buildMode = !!isBuild;
  if (!buildMode) currentDraft = null;
  if (!arenaActive) render();
}

function handleBack() {
  if (!mounted) return false;
  if (arenaActive) {
    exitArenaToPlayground();
    return true;
  }
  if (arenaSheetOpen) {
    arenaSheetOpen = false;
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
  openArenaSheet,
  onArenaHud,
  onArenaCountdown,
  onArenaFinish,
  handleBack
};
