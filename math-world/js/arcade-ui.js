/* =========================================================
   js/arcade-ui.js · 신전 게임장 5종 선택 로비 & 결과 모달
   - 티켓 제한 없이 자유롭게 플레이 가능
   - 아이 프로필별 최고 기록 독립 저장 (WorldApp.state 연동 + 폴백 내장)
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

  const FALLBACK_KEY_PREFIX = 'mw2_arcade_store_p_';

  function getModalRoot() {
    let el = document.getElementById('world-modal-root');
    if (!el) {
      el = document.createElement('div');
      el.id = 'world-modal-root';
      document.body.appendChild(el);
    }
    return el;
  }

  function getActiveProfileKey() {
    if (WorldApp.state && typeof WorldApp.state.getActiveProfileId === 'function') {
      return String(WorldApp.state.getActiveProfileId() || 'p1');
    }
    return 'p1';
  }

  function loadFallbackStore() {
    const def = { best: { smash: 0, parkour: 0, slime: 0, rain: 0, maze: 0 } };
    try {
      const raw = global.localStorage.getItem(FALLBACK_KEY_PREFIX + getActiveProfileKey());
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === 'object') {
          def.best = Object.assign(def.best, p.best || {});
        }
      }
    } catch (_) {}
    return def;
  }

  function saveFallbackStore(st) {
    try {
      global.localStorage.setItem(FALLBACK_KEY_PREFIX + getActiveProfileKey(), JSON.stringify(st));
    } catch (_) {}
  }

  /* state.js 연동 어댑터 (티켓 제한 없음) */
  const storeAdapter = {
    isFreeMode: function () {
      return true;
    },
    getBest: function (gameId) {
      const s = WorldApp.state && WorldApp.state.get ? WorldApp.state.get() : null;
      if (s && s.arcadeBest && typeof s.arcadeBest[gameId] === 'number') return s.arcadeBest[gameId];
      return Number(loadFallbackStore().best[gameId] || 0);
    },
    canEnter: function () {
      return true;
    },
    consumeTicket: function () {
      return true;
    },
    grantTicket: function () {
      return 0;
    },
    recordResult: function (gameId, score, cashReward) {
      if (WorldApp.state && typeof WorldApp.state.recordArcadeResult === 'function') {
        return WorldApp.state.recordArcadeResult(gameId, score, cashReward);
      }
      const fb = loadFallbackStore();
      const prevBest = Number(fb.best[gameId] || 0);
      const isNewBest = score > prevBest;
      if (isNewBest) fb.best[gameId] = score;
      saveFallbackStore(fb);
      const bonus = Math.max(0, Math.floor(Number(cashReward) || 0));
      if (WorldApp.state && typeof WorldApp.state.addCash === 'function') {
        WorldApp.state.addCash(bonus);
      }
      return { isNewBest: isNewBest, best: fb.best[gameId], bonus: bonus };
    }
  };

  const ARCADE_PLAY_COST = 5;

  function getCurrentCash() {
    const s = WorldApp.state && WorldApp.state.get ? WorldApp.state.get() : null;
    return s ? Math.max(0, Math.floor(Number(s.cash) || 0)) : 0;
  }

  function trySpendArcadeCash() {
    if (WorldApp.state && typeof WorldApp.state.spendCash === 'function') {
      return WorldApp.state.spendCash(ARCADE_PLAY_COST);
    }
    return false;
  }

  function openLobbyModal(opts) {
    opts = opts || {};
    const onSelectGame = opts.onSelectGame || function () {};
    const onClosed = opts.onClosed || function () {};

    const catalog = WorldApp.arcadeCatalog || [];
    const curCash = getCurrentCash();
    const canAfford = curCash >= ARCADE_PLAY_COST;

    const ticketPill =
      '<span class="arcade-ticket-badge' + (canAfford ? ' is-free' : '') + '">' +
        '💰 입장료: 캐쉬 ' + ARCADE_PLAY_COST + ' · 보유 캐쉬 ' + curCash +
      '</span>';
    const hintBanner = canAfford
      ? '<div class="arcade-tip-notice">🎮 1판당 캐쉬 ' + ARCADE_PLAY_COST + '를 사용해 플레이 · 보너스 캐쉬 +15~35 획득!</div>'
      : '<div class="arcade-tip-notice" style="color:#B91C1C;border-color:#FCA5A5;background:#FEF2F2;">💰 캐쉬가 부족해요! 산·사막 던전에서 캐쉬 ' + ARCADE_PLAY_COST + ' 이상을 모아 오세요.</div>';

    const cardsHtml = catalog.map(function (g) {
      const best = storeAdapter.getBest(g.id);
      return (
        '<div class="arcade-card" style="border-left:5px solid ' + g.accent + ';">' +
          '<div class="arcade-card-ico">' + g.icon + '</div>' +
          '<div class="arcade-card-info">' +
            '<div class="arcade-card-title">' + g.name + ' <span class="arcade-dur">' + g.duration + '초</span></div>' +
            '<div class="arcade-card-sub">' + g.sub + '</div>' +
            '<div class="arcade-card-best">🏆 최고 기록: <b>' + best + '점</b></div>' +
          '</div>' +
          '<button type="button" class="arcade-play-btn" data-gid="' + g.id + '"' + (canAfford ? '' : ' disabled style="opacity:0.5;cursor:not-allowed;"') + '>💰 ' + ARCADE_PLAY_COST + ' 시작!</button>' +
        '</div>'
      );
    }).join('');

    const root = getModalRoot();
    root.innerHTML =
      '<div class="w-backdrop">' +
        '<div class="w-modal arcade-modal" role="dialog" aria-modal="true" aria-label="신전 게임장">' +
          '<div class="w-modal-head arcade-modal-head">' +
            '<h2 class="w-modal-title">🎮 올림포스 신전 게임장</h2>' +
            '<button type="button" class="w-close-btn" id="arc-close" aria-label="닫기">✕</button>' +
          '</div>' +
          '<div class="w-modal-body">' +
            '<div class="arcade-top-row">' + ticketPill + '</div>' +
            hintBanner +
            '<div class="arcade-list">' + cardsHtml + '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.getElementById('arc-close').addEventListener('click', function () {
      root.innerHTML = '';
      onClosed();
    });

    root.querySelectorAll('[data-gid]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!trySpendArcadeCash()) {
          if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playWrong();
          openLobbyModal(opts);
          return;
        }
        const gid = btn.getAttribute('data-gid');
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playPop();
        root.innerHTML = '';
        onSelectGame(gid);
      });
    });
  }

  function openResultModal(result, callbacks) {
    callbacks = callbacks || {};
    const onReplay = callbacks.onReplay || function () {};
    const onLobby = callbacks.onLobby || function () {};
    const onHub = callbacks.onHub || function () {};

    const rec = storeAdapter.recordResult(result.gameId, result.score, result.cashReward);
    const curCash = getCurrentCash();
    const canReplay = curCash >= ARCADE_PLAY_COST;

    const root = getModalRoot();
    root.innerHTML =
      '<div class="w-backdrop">' +
        '<div class="w-modal arcade-result-modal" role="dialog" aria-modal="true" aria-label="미니게임 결과">' +
          '<div class="w-modal-head arcade-modal-head">' +
            '<h2 class="w-modal-title">' + result.icon + ' ' + result.name + ' 종료!</h2>' +
          '</div>' +
          '<div class="w-modal-body">' +
            '<div class="result-box">' +
              '<div class="result-big-ico">' + (rec.isNewBest ? '🎉' : '🎮') + '</div>' +
              '<h3 class="result-headline">' + result.score + ' 점 달성!</h3>' +
              (rec.isNewBest ? '<div class="refund-pill">🏆 NEW 최고 기록 경신!</div>' : '') +
              '<div class="result-stat-grid">' +
                '<div class="result-stat-card"><div class="result-stat-label">최고 기록</div><div class="result-stat-val">🏆 ' + rec.best + '점</div></div>' +
                '<div class="result-stat-card"><div class="result-stat-label">보너스 캐쉬</div><div class="result-stat-val">💰 +' + rec.bonus + '</div></div>' +
              '</div>' +
              '<button type="button" class="w-primary-btn" id="ar-replay" style="width:100%;"' + (canReplay ? '' : ' disabled') + '>🔄 한 번 더 하기 (💰 ' + ARCADE_PLAY_COST + ')</button>' +
              '<button type="button" class="w-primary-btn is-green" id="ar-lobby" style="width:100%;">🎮 다른 게임 고르기</button>' +
              '<button type="button" class="w-primary-btn is-blue" id="ar-hub" style="width:100%;">🏝️ 메인 섬으로 돌아가기</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.getElementById('ar-replay').addEventListener('click', function () {
      if (!trySpendArcadeCash()) {
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playWrong();
        return;
      }
      root.innerHTML = '';
      onReplay(result.gameId);
    });
    document.getElementById('ar-lobby').addEventListener('click', function () {
      root.innerHTML = '';
      onLobby();
    });
    document.getElementById('ar-hub').addEventListener('click', function () {
      root.innerHTML = '';
      onHub();
    });
  }

  WorldApp.arcadeUI = {
    store: storeAdapter,
    openLobbyModal: openLobbyModal,
    openResultModal: openResultModal
  };
})(window);
