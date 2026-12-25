/* =========================================================
   js/pet-care-ui.js · 3D 라이브 클로즈업 파트너 포켓몬 돌봄 HUD
   - 배경 3D 엔진 실시간 유지 · 좌측 상단 미니 상태 HUD · 하단 교감 독 · 손가락 하트 트레일 FX
   - 대사 데이터는 js/pet-care/pet-dialogues.js, 슬라이드 시트는 js/pet-care/pet-care-sheet.js로 분리
   - #world-modal-root > .pet-care-live-layer + .w-close-btn (back-nav.js 2단계 뒤로가기 호환)
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

  let activeSession = null;

  function pickOne(arr) {
    if (!Array.isArray(arr) || !arr.length) return '';
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function getPokemonDialogue(partnerId, key) {
    if (WorldApp.petDialogues && typeof WorldApp.petDialogues.getPokemonDialogue === 'function') {
      return WorldApp.petDialogues.getPokemonDialogue(partnerId, key);
    }
    return '';
  }

  function getPokemonName(partnerId) {
    const dex = WorldApp.pokemonDex;
    const info = dex && typeof dex.getPokemonById === 'function' ? dex.getPokemonById(partnerId) : null;
    return (info && (info.ko || info.name)) || '파트너';
  }

  function closeActiveCare() {
    if (activeSession && typeof activeSession.close === 'function') {
      activeSession.close();
    }
  }

  function openCareModal(opts) {
    opts = opts || {};
    const root = document.getElementById('world-modal-root');
    if (!root || !WorldApp.state || typeof WorldApp.state.getPetCareState !== 'function') return null;

    if (activeSession && typeof activeSession.close === 'function') {
      activeSession.close(true);
    }
    const existing = root.querySelector('.pet-care-live-layer, .pet-care-backdrop');
    if (existing) existing.remove();

    const shell = document.getElementById('game-shell');
    if (shell) shell.classList.add('is-pet-care-live');

    const layer = document.createElement('div');
    layer.className = 'pet-care-live-layer';
    layer.setAttribute('role', 'region');
    layer.setAttribute('aria-label', '파트너 포켓몬 라이브 돌봄');

    layer.innerHTML =
      '<div class="pcl-fx-layer" aria-hidden="true"></div>' +

      '<div class="pcl-top-wrap">' +
        '<div class="pcl-top-bar pcl-mini-hud">' +
          '<div class="pcl-name" id="pcl-name"></div>' +
          '<div class="pcl-gauges-col">' +
            '<div class="pcl-mini-gauge">' +
              '<div class="pcl-mini-label"><span>포만감</span><strong id="pcl-hunger-txt"></strong></div>' +
              '<div class="pc-bar-track pcl-track"><div class="pc-bar-fill pc-bar-hunger" id="pcl-hunger-fill"></div></div>' +
            '</div>' +
            '<div class="pcl-mini-gauge">' +
              '<div class="pcl-mini-label"><span>친밀도</span><strong id="pcl-aff-txt"></strong></div>' +
              '<div class="pc-bar-track pcl-track"><div class="pc-bar-fill pc-bar-affection" id="pcl-aff-fill"></div></div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<button type="button" class="w-close-btn pcl-close-btn" aria-label="닫기">✕</button>' +

        '<div class="pcl-speech-wrap">' +
          '<div class="pcl-speech-bubble is-hidden" id="pcl-speech">' +
            '<div class="pcl-speech-text" id="pcl-speech-text"></div>' +
            '<div class="pcl-speech-sub is-empty" id="pcl-speech-sub"></div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="pcl-bottom-wrap">' +
        '<div class="pcl-rub-hint" id="pcl-rub-hint">👆 포켓몬을 손가락으로 쓱쓱 문질러 쓰다듬어 봐요!</div>' +
        '<button type="button" class="pet-evo-btn pcl-evo-btn is-hidden" id="pc-evolve-btn"></button>' +
        '<div class="pcl-bottom-dock">' +
          '<div class="pcl-dock-grid">' +
            '<button type="button" class="pcl-dock-btn pc-btn-normal" data-act="feed-normal">' +
              '<span class="pcl-dock-ico">🍎</span>' +
              '<span class="pcl-dock-title">열매</span>' +
              '<span class="pcl-dock-sub" id="pcl-berries-cnt">0개</span>' +
            '</button>' +
            '<button type="button" class="pcl-dock-btn pc-btn-golden" data-act="feed-golden">' +
              '<span class="pcl-dock-ico">🌟</span>' +
              '<span class="pcl-dock-title">황금열매</span>' +
              '<span class="pcl-dock-sub" id="pcl-gberries-cnt">0개</span>' +
            '</button>' +
            '<button type="button" class="pcl-dock-btn pc-btn-pet" data-act="pet">' +
              '<span class="pcl-dock-ico">💕</span>' +
              '<span class="pcl-dock-title">쓰다듬기</span>' +
              '<span class="pcl-dock-sub" id="pcl-pet-cnt">0/3</span>' +
            '</button>' +
            '<button type="button" class="pcl-dock-btn pc-btn-follow" data-act="open-sheet">' +
              '<span class="pcl-dock-ico">🐾</span>' +
              '<span class="pcl-dock-title">친구·알</span>' +
              '<span class="pcl-dock-sub" id="pcl-owned-cnt">1마리</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    root.appendChild(layer);

    const fxLayer = layer.querySelector('.pcl-fx-layer');
    const nameEl = layer.querySelector('#pcl-name');
    const hungerTxtEl = layer.querySelector('#pcl-hunger-txt');
    const hungerFillEl = layer.querySelector('#pcl-hunger-fill');
    const affTxtEl = layer.querySelector('#pcl-aff-txt');
    const affFillEl = layer.querySelector('#pcl-aff-fill');
    const speechEl = layer.querySelector('#pcl-speech');
    const speechTextEl = layer.querySelector('#pcl-speech-text');
    const speechSubEl = layer.querySelector('#pcl-speech-sub');
    const rubHintEl = layer.querySelector('#pcl-rub-hint');
    const evoBtnEl = layer.querySelector('#pc-evolve-btn');
    const btnFeedNormal = layer.querySelector('[data-act="feed-normal"]');
    const btnFeedGolden = layer.querySelector('[data-act="feed-golden"]');
    const berriesCntEl = layer.querySelector('#pcl-berries-cnt');
    const gBerriesCntEl = layer.querySelector('#pcl-gberries-cnt');
    const petCntEl = layer.querySelector('#pcl-pet-cnt');
    const ownedCntEl = layer.querySelector('#pcl-owned-cnt');

    let closed = false;
    let speechTimer = null;
    let rubHintHidden = false;

    function hideRubHint() {
      if (rubHintHidden) return;
      rubHintHidden = true;
      if (rubHintEl) rubHintEl.classList.add('is-hidden');
    }

    function showBubble(line, subText, tone, durationMs) {
      if (closed || !speechEl) return;
      if (speechTimer) {
        clearTimeout(speechTimer);
        speechTimer = null;
      }
      speechTextEl.textContent = line || '';
      if (subText) {
        speechSubEl.textContent = subText;
        speechSubEl.className = 'pcl-speech-sub is-' + (tone || 'good');
      } else {
        speechSubEl.textContent = '';
        speechSubEl.className = 'pcl-speech-sub is-empty';
      }
      speechEl.className = 'pcl-speech-bubble is-' + (tone || 'info');
      void speechEl.offsetWidth;
      speechEl.classList.add('is-pop');

      const ms = Number(durationMs) > 0 ? Number(durationMs) : 3200;
      speechTimer = setTimeout(function () {
        speechTimer = null;
        if (speechEl && !closed) {
          speechEl.classList.add('is-fade');
        }
      }, ms);
    }

    function spawnSpark(x, y, emoji, big) {
      if (closed || !fxLayer) return;
      const el = document.createElement('span');
      el.className = 'pcl-rub-spark' + (big ? ' is-big' : '');
      el.textContent = emoji || '💕';
      const jitterX = (Math.random() - 0.5) * (big ? 46 : 20);
      const jitterY = (Math.random() - 0.5) * (big ? 24 : 14);
      el.style.left = Math.round(x + jitterX) + 'px';
      el.style.top = Math.round(y + jitterY) + 'px';
      fxLayer.appendChild(el);
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 760);
    }

    function spawnRubFx(clientX, clientY, progress) {
      hideRubHint();
      const glyphs = progress > 0.65 ? ['💖', '✨', '💕'] : ['💕', '✨'];
      spawnSpark(clientX, clientY, pickOne(glyphs), false);
    }

    function spawnHeartBurst(clientX, clientY, count, isGold) {
      const cx = Number.isFinite(Number(clientX)) ? Number(clientX) : Math.round(window.innerWidth * 0.5);
      const cy = Number.isFinite(Number(clientY)) ? Number(clientY) : Math.round(window.innerHeight * 0.44);
      const emojis = isGold ? ['🌟', '✨', '💖', '💛'] : ['💕', '💖', '✨', '🎵'];
      const n = Math.max(2, Math.min(8, Number(count) || 5));
      for (let i = 0; i < n; i++) {
        (function (idx) {
          setTimeout(function () {
            spawnSpark(cx, cy, emojis[idx % emojis.length], idx % 2 === 0);
          }, idx * 45);
        })(i);
      }
    }

    function getSheetCtx() {
      return {
        layer: layer,
        opts: opts,
        syncUI: syncUI,
        showBubble: showBubble,
        isClosed: function () { return closed; }
      };
    }

    function closeSheet() {
      if (WorldApp.petCareSheet && typeof WorldApp.petCareSheet.closeSheet === 'function') {
        WorldApp.petCareSheet.closeSheet();
      }
    }

    function openSheet() {
      if (WorldApp.petCareSheet && typeof WorldApp.petCareSheet.openSheet === 'function') {
        WorldApp.petCareSheet.openSheet(getSheetCtx());
      }
    }

    function isSheetOpen() {
      return !!(WorldApp.petCareSheet && typeof WorldApp.petCareSheet.isSheetOpen === 'function' && WorldApp.petCareSheet.isSheetOpen());
    }

    function syncUI() {
      if (closed) return;
      const st = WorldApp.state.getPetCareState();
      const bal = WorldApp.state.getPetCareBalance();
      const partnerId = st.partnerId || 25;
      const pokeName = getPokemonName(partnerId);

      const hungerVal = Math.round(Number(st.pet.hunger) || 0);
      const hungerMax = bal.HUNGER_MAX || 100;
      const hungerPct = Math.max(0, Math.min(100, Math.round((hungerVal / hungerMax) * 100)));
      const hungerLow = hungerVal <= 35;

      const affVal = Math.max(0, Math.floor(Number(st.pet.affection) || 0));
      const affGoal = Math.max(1, Math.floor(Number(st.affectionGoal) || 160));
      const affPct = Math.max(0, Math.min(100, Math.round((affVal / affGoal) * 100)));

      const berries = Math.max(0, Math.floor(Number(st.care.berries) || 0));
      const goldenBerries = Math.max(0, Math.floor(Number(st.care.goldenBerries) || 0));
      const dailyPetCount = Math.max(0, Math.floor(Number(st.care.dailyPetCount) || 0));
      const dailyPetLimit = bal.DAILY_PET_LIMIT || 3;
      const ownedCount = Array.isArray(st.ownedHubPetIds) ? st.ownedHubPetIds.length : 1;

      nameEl.textContent = pokeName;

      hungerTxtEl.textContent = hungerVal + '/' + hungerMax;
      hungerTxtEl.className = hungerLow ? 'is-low' : '';
      hungerFillEl.style.width = hungerPct + '%';
      hungerFillEl.className = 'pc-bar-fill pc-bar-hunger' + (hungerLow ? ' is-low' : '');

      affTxtEl.textContent = affVal + '/' + affGoal;
      affFillEl.style.width = affPct + '%';
      affFillEl.className = 'pc-bar-fill pc-bar-affection' + (st.canEvolve ? ' is-ready' : '');

      const evoToId = st.evoToId ? Number(st.evoToId) : null;
      if (st.canEvolve) {
        evoBtnEl.classList.remove('is-hidden');
        if (evoToId) {
          evoBtnEl.className = 'pet-evo-btn pcl-evo-btn';
          evoBtnEl.textContent = '✨ 지금 진화하기! (→ ' + getPokemonName(evoToId) + ')';
        } else {
          evoBtnEl.className = 'pet-evo-btn pcl-evo-btn is-bond';
          evoBtnEl.textContent = '👑 단짝 레벨업! (🎁 보상 상자 +1개)';
        }
      } else {
        evoBtnEl.classList.add('is-hidden');
      }

      berriesCntEl.textContent = berries + '개';
      gBerriesCntEl.textContent = goldenBerries + '개';
      petCntEl.textContent = dailyPetCount + '/' + dailyPetLimit;
      ownedCntEl.textContent = ownedCount + '마리';

      if (btnFeedNormal) btnFeedNormal.disabled = berries <= 0;
      if (btnFeedGolden) btnFeedGolden.disabled = goldenBerries <= 0;

      if (isSheetOpen() && WorldApp.petCareSheet && typeof WorldApp.petCareSheet.renderSheetContents === 'function') {
        WorldApp.petCareSheet.renderSheetContents(getSheetCtx());
      }
    }

    function performFeedAction(kind) {
      if (closed) return;
      hideRubHint();
      const res = WorldApp.state.feedPartnerPet(kind);
      const st = WorldApp.state.getPetCareState();
      const partnerId = st.partnerId || 25;
      const pokeName = getPokemonName(partnerId);
      const bal = WorldApp.state.getPetCareBalance();
      const dailyCap = bal.DAILY_FEED_AFFECTION_CAP || 45;
      const goldenLines = (WorldApp.petDialogues && WorldApp.petDialogues.GOLDEN_BERRY_LINES) || [];

      if (!res || !res.ok) {
        if (res && res.reason === 'no_berry') {
          showBubble(
            getPokemonDialogue(partnerId, 'hungry'),
            kind === 'golden'
              ? '🌟 황금 열매가 부족해요! 던전 완주·신기록으로 모아 보자!'
              : '🍎 일반 열매가 부족해요! 문제를 5개 풀면 1개 얻어요!',
            'warn',
            3200
          );
        } else if (res && res.reason === 'full_and_capped') {
          showBubble(
            '배가 빵빵해서 더 못 먹겠어~!',
            '😋 포만감과 오늘 먹이 친밀도(' + dailyCap + ')가 모두 가득 찼어요!',
            'warn',
            3200
          );
        }
        syncUI();
        return;
      }

      const line = kind === 'golden'
        ? pickOne(goldenLines)
        : getPokemonDialogue(partnerId, 'feed');

      let subText = '';
      let tone = 'good';
      const poopDrop = bal.POOP_HUNGER_DROP || 20;
      if (res.growthTierUp) {
        const hungerPart = res.pooped ? ('응가 생성 · 포만감 -' + poopDrop) : ('포만감 +' + Math.round(res.hungerGain));
        subText = '🎉 ' + pokeName + '이(가) 한 뼘 더 자랐어요! (' + hungerPart + ' · 친밀도 +' + res.affectionGain + ')';
        tone = 'celebrate';
      } else if (res.pooped) {
        if (res.dailyCapReached && res.affectionGain === 0) {
          subText = '💩 배불러서 응가를 했어요! (포만감 -' + poopDrop + ' · 오늘 먹이 친밀도 상한)';
          tone = 'info';
        } else {
          subText = '💩 배불러서 응가를 했어요! (포만감 -' + poopDrop + ' · 친밀도 +' + res.affectionGain + ')';
          tone = kind === 'golden' ? 'celebrate' : 'good';
        }
      } else if (res.dailyCapReached && res.affectionGain === 0) {
        subText = '포만감 +' + Math.round(res.hungerGain) + ' (오늘 먹이 친밀도 상한 달성)';
        tone = 'info';
      } else {
        subText = (kind === 'golden' ? '🌟 ' : '🍎 ') + '포만감 +' + Math.round(res.hungerGain) + ' · 친밀도 +' + res.affectionGain;
        tone = kind === 'golden' ? 'celebrate' : 'good';
      }

      syncUI();
      showBubble(line, subText, tone, 3200);
      spawnHeartBurst(window.innerWidth * 0.5, window.innerHeight * 0.42, kind === 'golden' ? 6 : 4, kind === 'golden');
      if (typeof opts.onFeed === 'function') opts.onFeed(kind, res);
    }

    function performPetAction(clientX, clientY) {
      if (closed) return;
      hideRubHint();
      const res = WorldApp.state.petPartner();
      const partnerId = (res && res.partnerId) || WorldApp.state.getPetCareState().partnerId || 25;
      const pokeName = getPokemonName(partnerId);
      const extraPetLines = (WorldApp.petDialogues && WorldApp.petDialogues.EXTRA_PET_LINES) || [];

      let line = '';
      let subText = '';
      let tone = 'good';
      if (res && res.growthTierUp) {
        line = getPokemonDialogue(partnerId, 'pet');
        subText = '🎉 우와! ' + pokeName + '이(가) 한 뼘 더 자랐어요! (친밀도 +' + res.gain + ')';
        tone = 'celebrate';
      } else if (res && res.gained) {
        line = getPokemonDialogue(partnerId, 'pet');
        subText = '💕 친밀도 +' + res.gain + ' (' + res.count + '/' + res.limit + ')';
        tone = 'good';
      } else {
        line = pickOne(extraPetLines);
        subText = '💕 오늘 쓰다듬기 보너스 완료 (언제든 계속 놀 수 있어요!)';
        tone = 'info';
      }

      syncUI();
      showBubble(line, subText, tone, 3000);
      spawnHeartBurst(clientX, clientY, res && res.growthTierUp ? 7 : 5, !!(res && res.growthTierUp));
      if (typeof opts.onPet === 'function') opts.onPet(res);
    }

    function handleQuickTap(clientX, clientY) {
      if (closed) return;
      hideRubHint();
      const st = WorldApp.state.getPetCareState();
      const partnerId = st.partnerId || 25;
      const hungerVal = Math.round(Number(st.pet.hunger) || 0);
      const line = getPokemonDialogue(partnerId, hungerVal <= 35 ? 'hungry' : 'greet');
      showBubble(line, '', 'info', 2500);
      spawnHeartBurst(clientX, clientY, 3, false);
    }

    function closeModal(silent) {
      if (closed) return;
      closed = true;
      if (speechTimer) {
        clearTimeout(speechTimer);
        speechTimer = null;
      }
      closeSheet();
      if (layer.parentNode) layer.parentNode.removeChild(layer);
      if (shell) shell.classList.remove('is-pet-care-live');
      if (activeSession && activeSession._layer === layer) {
        activeSession = null;
      }
      if (!silent && typeof opts.onClosed === 'function') opts.onClosed();
    }

    const closeBtn = layer.querySelector('.pcl-close-btn');
    if (closeBtn) closeBtn.addEventListener('click', function () { closeModal(false); });

    if (evoBtnEl) {
      evoBtnEl.addEventListener('click', function () {
        if (closed) return;
        closeSheet();
        if (typeof opts.onEvolveRequest === 'function') opts.onEvolveRequest();
      });
    }

    layer.querySelectorAll('.pcl-dock-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const act = btn.getAttribute('data-act');
        if (act === 'feed-normal') performFeedAction('normal');
        else if (act === 'feed-golden') performFeedAction('golden');
        else if (act === 'pet') performPetAction(window.innerWidth * 0.5, window.innerHeight * 0.44);
        else if (act === 'open-sheet') openSheet();
      });
    });

    syncUI();

    const initSt = WorldApp.state.getPetCareState();
    const initId = initSt.partnerId || 25;
    const initHunger = Math.round(Number(initSt.pet.hunger) || 0);
    showBubble(
      getPokemonDialogue(initId, initHunger <= 35 ? 'hungry' : 'greet'),
      initHunger <= 35 ? '🍎 배가 고픈가 봐요! 열매를 줘 볼까요?' : '',
      initHunger <= 35 ? 'warn' : 'info',
      3400
    );

    const controller = {
      _layer: layer,
      close: closeModal,
      syncUI: syncUI,
      showBubble: showBubble,
      spawnRubFx: spawnRubFx,
      spawnHeartBurst: spawnHeartBurst,
      performPetAction: performPetAction,
      performFeedAction: performFeedAction,
      handleQuickTap: handleQuickTap,
      closeSheet: closeSheet,
      isSheetOpen: isSheetOpen
    };
    activeSession = controller;
    return controller;
  }

  WorldApp.petCareUI = {
    openCareModal: openCareModal,
    openLiveCare: openCareModal,
    closeActiveCare: closeActiveCare,
    isOpen: function () { return !!activeSession; },
    getPokemonDialogue: getPokemonDialogue
  };
})(window);
