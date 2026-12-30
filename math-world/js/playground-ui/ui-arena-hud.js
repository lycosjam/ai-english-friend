/* =========================================================
 * js/playground-ui/ui-arena-hud.js · 챌린지 경기장(눈썰매 · 레이싱) 시트 · HUD · 미니맵 · 결과 모달
 * - ESM 하위 모듈 (playground-ui.js에서 상대 import)
 * - createArenaHudController(deps)로 단일 상태 소유
 * ========================================================= */
import {
  ARENA_ENTRY_FEE
} from '../world/arena/arena-config.js?v=20261220e';
import {
  getActivePlaygroundPetIds,
  getArenaState,
  payArenaEntryFee,
  recordArenaResult,
  resetArenaRecords
} from '../world/playground-store.js?v=20261230a';
import {
  esc,
  getCashNow,
  playSoundSafe
} from './ui-build-sheets.js?v=20261230a';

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

export function formatSec(sec) {
  if (sec == null || !Number.isFinite(Number(sec)) || Number(sec) <= 0) return '-';
  return Number(sec).toFixed(2) + '초';
}

export function setArenaJumpButtonVisual(mode, readyRatio = 1, boostActive = false) {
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

export function setShellArenaClass(on) {
  const shell = document.getElementById('game-shell');
  if (shell) shell.classList.toggle('is-playground-arena', !!on);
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

export function drawArenaMinimap(minimap) {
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

export function createArenaHudController(deps) {
  // 챌린지 경기장 상태
  let arenaSheetOpen = false;
  let arenaActive = false;
  let arenaMode = null;       // 'sled' | 'race'
  let arenaResult = null;     // { run, record } | null
  let arenaCountdown = '';
  let lastItemBannerSeq = 0;
  let itemBannerTimer = null;

  function clearBannerTimer() {
    if (itemBannerTimer) {
      clearTimeout(itemBannerTimer);
      itemBannerTimer = null;
    }
  }

  function resetState() {
    arenaSheetOpen = false;
    arenaActive = false;
    arenaMode = null;
    arenaResult = null;
    arenaCountdown = '';
    lastItemBannerSeq = 0;
    clearBannerTimer();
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

  function showArenaItemBanner(banner) {
    const el = document.getElementById('pg-arena-item-banner');
    if (!el || !banner) return;
    el.textContent = banner.text || '';
    el.className = 'pg-arena-item-banner is-' + (banner.kind || 'turbo');
    // 애니메이션 재시작
    void el.offsetWidth;
    el.classList.add('is-pop');
    clearBannerTimer();
    itemBannerTimer = setTimeout(() => {
      const cur = document.getElementById('pg-arena-item-banner');
      if (cur) cur.classList.add('is-hidden');
    }, 1700);
  }

  function startArenaModeWithFee(mode) {
    const engineRef = deps.getEngine();
    if (!engineRef || typeof engineRef.enterPlaygroundArena !== 'function') {
      deps.notifyToast('⚠️ 경기장을 준비 중이에요!');
      return;
    }
    const targetMode = mode === 'race' ? 'race' : 'sled';
    const pay = payArenaEntryFee();
    if (!pay || !pay.ok) {
      playSoundSafe('wrong');
      deps.notifyToast('💰 캐시가 부족해요! (' + ARENA_ENTRY_FEE + '캐시 필요)');
      deps.render();
      return;
    }

    playSoundSafe('correct');
    deps.notifyCash();
    const arena = getArenaState();
    const activePetIds = getActivePlaygroundPetIds();

    arenaSheetOpen = false;
    deps.closePetsSheet();
    arenaActive = true;
    arenaMode = targetMode;
    arenaResult = null;
    arenaCountdown = '';
    lastItemBannerSeq = 0;
    clearBannerTimer();

    setShellArenaClass(true);
    setArenaJumpButtonVisual(targetMode, 1, false);
    deps.render();

    engineRef.enterPlaygroundArena(targetMode, {
      activePetIds,
      bestScore: arena.sledBestScore || 0,
      bestTimeSec: arena.raceBestSec
    });
    deps.notifyToast((targetMode === 'race' ? '🏎️ 레이싱' : '🛷 눈썰매') + ' 출발! (-' + ARENA_ENTRY_FEE + '캐시)');
  }

  function exitArenaToPlayground() {
    const engineRef = deps.getEngine();
    resetState();
    setShellArenaClass(false);
    setArenaJumpButtonVisual(null);
    if (engineRef && typeof engineRef.exitPlaygroundArena === 'function') {
      engineRef.exitPlaygroundArena();
    }
    deps.notifyCash();
    deps.render();
  }

  function openArenaSheet() {
    const engineRef = deps.getEngine();
    if (!deps.isMounted() || arenaActive) return;
    if (deps.isBuildMode() && engineRef && typeof engineRef.setPlaygroundBuildMode === 'function') {
      engineRef.setPlaygroundBuildMode(false);
    }
    deps.closePetsSheet();
    arenaSheetOpen = true;
    playSoundSafe('pop');
    deps.render();
  }

  function closeArenaSheet() {
    arenaSheetOpen = false;
  }

  function handleResetRecords() {
    if (window.confirm('현재 프로필의 눈썰매와 레이싱 기록을 모두 초기화할까요?')) {
      resetArenaRecords();
      playSoundSafe('pop');
      deps.notifyToast('🗑️ 눈썰매·레이싱 기록을 초기화했어요!');
      deps.render();
    }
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
    deps.notifyCash();
    deps.render();
    if (record && record.isNewRecord) {
      celebrateNewRecord();
    }
  }

  function applyCountdownOverlay() {
    if (arenaCountdown) {
      const cdEl = document.getElementById('pg-arena-countdown');
      if (cdEl) {
        cdEl.textContent = arenaCountdown;
        cdEl.classList.remove('is-hidden');
      }
    }
  }

  return {
    resetState,
    isActive: () => arenaActive,
    isSheetOpen: () => arenaSheetOpen,
    renderArenaSheet,
    renderArenaHudSkeleton,
    renderArenaResultModal,
    applyCountdownOverlay,
    startArenaModeWithFee,
    exitArenaToPlayground,
    openArenaSheet,
    closeArenaSheet,
    handleResetRecords,
    onArenaCountdown,
    onArenaHud,
    onArenaFinish
  };
}
