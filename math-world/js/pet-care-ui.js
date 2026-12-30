/* =========================================================
   js/pet-care-ui.js · 3D 라이브 클로즈업 파트너 포켓몬 돌봄 HUD 퍼사드
   - 하위 모듈: js/pet-care/pet-dialogues.js, pet-care-sheet.js, pet-care-sfx.js, pet-care-bath.js (직전 로드)
   - #world-modal-root > .pet-care-live-layer + .w-close-btn (back-nav.js 2단계 뒤로가기 호환)
   - closeActiveCare() 시 window Pointer Events 리스너 해제 및 스펀지 커서 숨김 보장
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

    const careSfx = WorldApp.petCareSfx || {};
    const shell = document.getElementById('game-shell');
    if (shell) shell.classList.add('is-pet-care-live');

    const layer = document.createElement('div');
    layer.className = 'pet-care-live-layer';
    layer.setAttribute('role', 'region');
    layer.setAttribute('aria-label', '파트너 포켓몬 라이브 돌봄');

    layer.innerHTML =
      '<div class="pcl-shower-layer" id="pcl-shower-layer" aria-hidden="true"></div>' +
      '<div class="pcl-fx-layer" aria-hidden="true"></div>' +
      '<div class="pcl-sponge-cursor" id="pcl-sponge-cursor" aria-hidden="true">🧼</div>' +
      '<div class="pcl-top-wrap">' +
        '<div class="pcl-top-bar pcl-mini-hud">' +
          '<div class="pcl-name" id="pcl-name"></div>' +
          '<div class="pcl-gauges-col">' +
            '<div class="pcl-mini-gauge">' +
              '<div class="pcl-mini-label"><span>포만감</span><strong id="pcl-hunger-txt"></strong></div>' +
              '<div class="pc-bar-track pcl-track"><div class="pc-bar-fill pc-bar-hunger" id="pcl-hunger-fill"></div></div>' +
            '</div>' +
            '<div class="pcl-mini-gauge">' +
              '<div class="pcl-mini-label"><span>청결도</span><strong id="pcl-clean-txt"></strong></div>' +
              '<div class="pc-bar-track pcl-track"><div class="pc-bar-fill pc-bar-clean" id="pcl-clean-fill"></div></div>' +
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
        '<div class="pcl-cake-confirm is-hidden" id="pcl-cake-confirm" role="dialog" aria-label="무지개 케이크 구매 확인">' +
          '<div class="pcl-cc-msg" id="pcl-cc-msg"></div>' +
          '<div class="pcl-cc-actions">' +
            '<button type="button" class="pcl-cc-btn is-cancel" id="pcl-cc-cancel">취소</button>' +
            '<button type="button" class="pcl-cc-btn is-buy" id="pcl-cc-buy">40💰 구매</button>' +
          '</div>' +
        '</div>' +
        '<div class="pcl-foam-wrap is-hidden" id="pcl-foam-wrap">' +
          '<span class="pcl-foam-lbl">🧼 거품</span>' +
          '<div class="pcl-foam-track"><div class="pcl-foam-fill" id="pcl-foam-fill"></div></div>' +
          '<span class="pcl-foam-pct" id="pcl-foam-pct">0%</span>' +
        '</div>' +
        '<button type="button" class="pcl-rinse-btn is-hidden" id="pcl-rinse-btn">🚿 헹구기!</button>' +
        '<div class="pcl-hint-row">' +
          '<div class="pcl-rub-hint" id="pcl-rub-hint">👆 포켓몬을 손가락으로 쓱쓱 문질러 쓰다듬어 봐요!</div>' +
          '<button type="button" class="pcl-fetch-pill" id="pcl-fetch-btn">🎾 공놀이 <span id="pcl-fetch-cnt">0/3</span></button>' +
        '</div>' +
        '<button type="button" class="pet-evo-btn pcl-evo-btn is-hidden" id="pc-evolve-btn"></button>' +
        '<div class="pcl-bottom-dock">' +
          '<div class="pcl-dock-grid">' +
            '<button type="button" class="pcl-dock-btn pc-btn-normal" data-act="feed-normal"><span class="pcl-dock-ico">🍎</span><span class="pcl-dock-title">열매</span><span class="pcl-dock-sub" id="pcl-berries-cnt">0개</span></button>' +
            '<button type="button" class="pcl-dock-btn pc-btn-golden" data-act="feed-golden"><span class="pcl-dock-ico">🌟</span><span class="pcl-dock-title">황금열매</span><span class="pcl-dock-sub" id="pcl-gberries-cnt">0개</span></button>' +
            '<button type="button" class="pcl-dock-btn pc-btn-cake" data-act="feed-cake"><span class="pcl-dock-ico">🎂</span><span class="pcl-dock-title">케이크</span><span class="pcl-dock-sub" id="pcl-cake-cnt">40💰</span></button>' +
            '<button type="button" class="pcl-dock-btn pc-btn-pet" data-act="pet"><span class="pcl-dock-ico">💕</span><span class="pcl-dock-title">쓰다듬기</span><span class="pcl-dock-sub" id="pcl-pet-cnt">0/10</span></button>' +
            '<button type="button" class="pcl-dock-btn pc-btn-bath" data-act="bath-toggle"><span class="pcl-dock-ico">🫧</span><span class="pcl-dock-title">목욕</span><span class="pcl-dock-sub" id="pcl-bath-cnt">0/2</span></button>' +
            '<button type="button" class="pcl-dock-btn pc-btn-follow" data-act="open-sheet"><span class="pcl-dock-ico">🎀</span><span class="pcl-dock-title">장식·친구</span><span class="pcl-dock-sub" id="pcl-owned-cnt">1마리</span></button>' +
          '</div>' +
        '</div>' +
      '</div>';

    root.appendChild(layer);

    const q = function (s) { return layer.querySelector(s); };
    const fxLayer = q('.pcl-fx-layer'), nameEl = q('#pcl-name');
    const showerLayerEl = q('#pcl-shower-layer'), spongeEl = q('#pcl-sponge-cursor');
    const foamWrapEl = q('#pcl-foam-wrap'), foamFillEl = q('#pcl-foam-fill'), foamPctEl = q('#pcl-foam-pct');
    const rinseBtnEl = q('#pcl-rinse-btn');
    const hungerTxtEl = q('#pcl-hunger-txt'), hungerFillEl = q('#pcl-hunger-fill');
    const cleanTxtEl = q('#pcl-clean-txt'), cleanFillEl = q('#pcl-clean-fill');
    const affTxtEl = q('#pcl-aff-txt'), affFillEl = q('#pcl-aff-fill');
    const speechEl = q('#pcl-speech'), speechTextEl = q('#pcl-speech-text'), speechSubEl = q('#pcl-speech-sub');
    const rubHintEl = q('#pcl-rub-hint'), evoBtnEl = q('#pc-evolve-btn'), fetchBtnEl = q('#pcl-fetch-btn'), fetchCntEl = q('#pcl-fetch-cnt');
    const cakeConfirmEl = q('#pcl-cake-confirm'), cakeMsgEl = q('#pcl-cc-msg');
    const cakeCancelBtn = q('#pcl-cc-cancel'), cakeBuyBtn = q('#pcl-cc-buy');
    const btnFeedNormal = q('[data-act="feed-normal"]'), btnFeedGolden = q('[data-act="feed-golden"]'), btnBathToggle = q('[data-act="bath-toggle"]');
    const berriesCntEl = q('#pcl-berries-cnt'), gBerriesCntEl = q('#pcl-gberries-cnt'), cakeCntEl = q('#pcl-cake-cnt');
    const petCntEl = q('#pcl-pet-cnt'), bathCntEl = q('#pcl-bath-cnt'), ownedCntEl = q('#pcl-owned-cnt');

    let closed = false, speechTimer = null, rubHintHidden = false;

    function hideRubHint() { if (!rubHintHidden) { rubHintHidden = true; if (rubHintEl) rubHintEl.classList.add('is-hidden'); } }
    function hideCakeConfirm() { if (cakeConfirmEl) cakeConfirmEl.classList.add('is-hidden'); }

    function showBubble(line, subText, tone, durationMs) {
      if (closed || !speechEl) return;
      if (speechTimer) { clearTimeout(speechTimer); speechTimer = null; }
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
        if (speechEl && !closed) speechEl.classList.add('is-fade');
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
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 760);
    }

    function spawnHeartBurst(clientX, clientY, count, mode) {
      const cx = Number.isFinite(Number(clientX)) ? Number(clientX) : Math.round(window.innerWidth * 0.5);
      const cy = Number.isFinite(Number(clientY)) ? Number(clientY) : Math.round(window.innerHeight * 0.44);
      const emojis = mode === 'bath' ? ['🫧', '💧', '✨', '🌟']
        : (mode === 'cake' ? ['🎂', '🌈', '✨', '💖']
          : (mode ? ['🌟', '✨', '💖', '💛'] : ['💕', '💖', '✨', '🎵']));
      const n = Math.max(2, Math.min(8, Number(count) || 5));
      for (let i = 0; i < n; i++) {
        (function (idx) {
          setTimeout(function () { spawnSpark(cx, cy, emojis[idx % emojis.length], idx % 2 === 0); }, idx * 45);
        })(i);
      }
    }

    function requestFetchPlay() {
      if (closed) return;
      closeModal(false);
      if (typeof opts.onFetchBall === 'function') opts.onFetchBall();
    }
    function getSheetCtx() {
      return { layer: layer, opts: opts, syncUI: syncUI, showBubble: showBubble, requestFetchPlay: requestFetchPlay, isClosed: function () { return closed; } };
    }
    function closeSheet() { if (WorldApp.petCareSheet && WorldApp.petCareSheet.closeSheet) WorldApp.petCareSheet.closeSheet(); }
    function openSheet() { hideCakeConfirm(); if (WorldApp.petCareSheet && WorldApp.petCareSheet.openSheet) WorldApp.petCareSheet.openSheet(getSheetCtx()); }
    function isSheetOpen() { return !!(WorldApp.petCareSheet && WorldApp.petCareSheet.isSheetOpen && WorldApp.petCareSheet.isSheetOpen()); }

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

      const cleanVal = Math.round(Number(st.pet.cleanliness != null ? st.pet.cleanliness : 100));
      const cleanMax = bal.CLEAN_MAX || 100;
      const cleanPct = Math.max(0, Math.min(100, Math.round((cleanVal / cleanMax) * 100)));
      const cleanLow = cleanVal <= (bal.CLEAN_DIRTY_THRESHOLD || 45);

      const affVal = Math.max(0, Math.floor(Number(st.pet.affection) || 0));
      const affGoal = Math.max(1, Math.floor(Number(st.affectionGoal) || 160));
      const affPct = Math.max(0, Math.min(100, Math.round((affVal / affGoal) * 100)));

      const berries = Math.max(0, Math.floor(Number(st.care.berries) || 0));
      const goldenBerries = Math.max(0, Math.floor(Number(st.care.goldenBerries) || 0));
      const rainbowCakes = Math.max(0, Math.floor(Number(st.care.rainbowCakes) || 0));
      const cakePrice = bal.CAKE_PRICE || 40;
      const dailyPetCount = Math.max(0, Math.floor(Number(st.care.dailyPetCount) || 0));
      const dailyPetLimit = bal.DAILY_PET_LIMIT || 10;
      const dailyBathCount = Math.max(0, Math.floor(Number(st.care.dailyBathCount) || 0));
      const dailyBathLimit = bal.DAILY_BATH_LIMIT || 2;
      const dailyFetchCount = Math.max(0, Math.floor(Number(st.care.dailyFetchCount) || 0));
      const dailyFetchLimit = bal.DAILY_FETCH_LIMIT != null ? bal.DAILY_FETCH_LIMIT : 3;
      const ownedCount = Array.isArray(st.ownedHubPetIds) ? st.ownedHubPetIds.length : 1;

      nameEl.textContent = pokeName;
      hungerTxtEl.textContent = hungerVal + '/' + hungerMax;
      hungerTxtEl.className = hungerLow ? 'is-low' : '';
      hungerFillEl.style.width = hungerPct + '%';
      hungerFillEl.className = 'pc-bar-fill pc-bar-hunger' + (hungerLow ? ' is-low' : '');

      cleanTxtEl.textContent = cleanVal + '/' + cleanMax;
      cleanTxtEl.className = cleanLow ? 'is-low' : '';
      cleanFillEl.style.width = cleanPct + '%';
      cleanFillEl.className = 'pc-bar-fill pc-bar-clean' + (cleanLow ? ' is-low' : '');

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
      cakeCntEl.textContent = rainbowCakes > 0 ? (rainbowCakes + '개') : (cakePrice + '💰');
      petCntEl.textContent = dailyPetCount + '/' + dailyPetLimit;
      bathCntEl.textContent = dailyBathCount + '/' + dailyBathLimit;
      if (fetchCntEl) fetchCntEl.textContent = dailyFetchCount + '/' + dailyFetchLimit;
      ownedCntEl.textContent = ownedCount + '마리';

      if (btnFeedNormal) btnFeedNormal.disabled = berries <= 0;
      if (btnFeedGolden) btnFeedGolden.disabled = goldenBerries <= 0;
      if (isSheetOpen() && WorldApp.petCareSheet && WorldApp.petCareSheet.renderSheetContents) {
        WorldApp.petCareSheet.renderSheetContents(getSheetCtx());
      }
    }

    const bathCtrl = WorldApp.petCareBath.createController({
      opts: opts,
      careSfx: careSfx,
      showerLayerEl: showerLayerEl,
      spongeEl: spongeEl,
      foamWrapEl: foamWrapEl,
      foamFillEl: foamFillEl,
      foamPctEl: foamPctEl,
      rinseBtnEl: rinseBtnEl,
      rubHintEl: rubHintEl,
      btnBathToggle: btnBathToggle,
      isClosed: function () { return closed; },
      isRubHintHidden: function () { return rubHintHidden; },
      setRubHintHidden: function (v) { rubHintHidden = !!v; },
      hideRubHint: hideRubHint,
      hideCakeConfirm: hideCakeConfirm,
      showBubble: showBubble,
      spawnHeartBurst: spawnHeartBurst,
      syncUI: syncUI,
      getPokemonName: getPokemonName
    });

    function spawnRubFx(clientX, clientY, progress) {
      hideRubHint();
      const glyphs = bathCtrl.isBathMode() ? ['🫧', '💧', '✨'] : (progress > 0.65 ? ['💖', '✨', '💕'] : ['💕', '✨']);
      spawnSpark(clientX, clientY, pickOne(glyphs), false);
    }

    function handleCakeClick() {
      if (closed) return;
      const st = WorldApp.state.getPetCareState();
      const bal = WorldApp.state.getPetCareBalance();
      const cakes = Math.max(0, Math.floor(Number(st.care.rainbowCakes) || 0));
      if (cakes > 0) { hideCakeConfirm(); performFeedAction('cake'); return; }
      const price = bal.CAKE_PRICE || 40;
      const cash = Math.max(0, Math.floor(Number((WorldApp.state.get && WorldApp.state.get().cash) || 0)));
      if (cash < price) {
        hideCakeConfirm();
        showBubble('무지개 케이크가 먹고 싶어…', '💰 캐쉬가 부족해요! (보유 ' + cash + ' / 필요 ' + price + ' 캐쉬)', 'warn', 3000);
        return;
      }
      if (cakeMsgEl) cakeMsgEl.textContent = '🎂 무지개 케이크 구매? (포만감 +' + (bal.CAKE_HUNGER || 40) + ' · 친밀도 +' + (bal.CAKE_AFFECTION || 20) + ' · 보유 ' + cash + '💰)';
      if (cakeBuyBtn) cakeBuyBtn.textContent = price + '💰 구매';
      if (cakeConfirmEl) cakeConfirmEl.classList.remove('is-hidden');
    }

    function performFeedAction(kind) {
      if (closed) return;
      hideRubHint(); hideCakeConfirm();
      const res = WorldApp.state.feedPartnerPet(kind);
      const st = WorldApp.state.getPetCareState();
      const partnerId = st.partnerId || 25, pokeName = getPokemonName(partnerId);
      const bal = WorldApp.state.getPetCareBalance(), dailyCap = bal.DAILY_FEED_AFFECTION_CAP || 45;
      const goldenLines = (WorldApp.petDialogues && WorldApp.petDialogues.GOLDEN_BERRY_LINES) || [];
      const cakeLines = (WorldApp.petDialogues && WorldApp.petDialogues.CAKE_LINES) || [];

      if (!res || !res.ok) {
        if (res && res.reason === 'no_berry') {
          showBubble(getPokemonDialogue(partnerId, 'hungry'),
            kind === 'golden' ? '🌟 황금 열매가 부족해요! 던전 완주·신기록으로 모아 보자!' : '🍎 일반 열매가 부족해요! 문제를 5개 풀면 1개 얻어요!', 'warn', 3200);
        } else if (res && res.reason === 'full_and_capped') {
          showBubble('배가 빵빵해서 더 못 먹겠어~!', '😋 포만감과 오늘 먹이 친밀도(' + dailyCap + ')가 모두 가득 찼어요!', 'warn', 3200);
        }
        syncUI(); return;
      }

      const isCake = kind === 'cake', isGolden = kind === 'golden';
      const line = isCake ? pickOne(cakeLines) : (isGolden ? pickOne(goldenLines) : getPokemonDialogue(partnerId, 'feed'));
      let subText = '', tone = 'good';
      const poopDrop = bal.POOP_HUNGER_DROP || 20;
      if (res.growthTierUp) {
        const hungerPart = res.pooped ? ('응가 생성 · 포만감 -' + poopDrop) : ('포만감 +' + Math.round(res.hungerGain));
        subText = '🎉 ' + pokeName + '이(가) 한 뼘 더 자랐어요! (' + hungerPart + ' · 친밀도 +' + res.affectionGain + ')';
        tone = 'celebrate';
      } else if (res.pooped) {
        subText = (res.dailyCapReached && res.affectionGain === 0)
          ? ('💩 배불러서 응가를 했어요! (포만감 -' + poopDrop + ' · 오늘 먹이 친밀도 상한)')
          : ('💩 배불러서 응가를 했어요! (포만감 -' + poopDrop + ' · 친밀도 +' + res.affectionGain + ')');
        tone = (res.dailyCapReached && res.affectionGain === 0) ? 'info' : ((isCake || isGolden) ? 'celebrate' : 'good');
      } else if (res.dailyCapReached && res.affectionGain === 0) {
        subText = '포만감 +' + Math.round(res.hungerGain) + ' (오늘 먹이 친밀도 상한 달성)';
        tone = 'info';
      } else {
        const ico = isCake ? '🎂 ' : (isGolden ? '🌟 ' : '🍎 ');
        subText = ico + '포만감 +' + Math.round(res.hungerGain) + ' · 친밀도 +' + res.affectionGain + (isCake ? ' (특별 보너스!)' : '');
        tone = (isCake || isGolden) ? 'celebrate' : 'good';
      }
      syncUI();
      showBubble(line, subText, tone, isCake ? 3600 : 3200);
      spawnHeartBurst(window.innerWidth * 0.5, window.innerHeight * 0.42, isCake ? 8 : (isGolden ? 6 : 4), isCake ? 'cake' : isGolden);
      if (typeof opts.onFeed === 'function') opts.onFeed(kind, res);
    }

    function performPetAction(clientX, clientY) {
      if (closed) return;
      hideRubHint(); hideCakeConfirm();
      if (bathCtrl.isBathMode()) bathCtrl.setBathPhase('off');
      const res = WorldApp.state.petPartner();
      const partnerId = (res && res.partnerId) || WorldApp.state.getPetCareState().partnerId || 25;
      const pokeName = getPokemonName(partnerId);
      const extraPetLines = (WorldApp.petDialogues && WorldApp.petDialogues.EXTRA_PET_LINES) || [];
      let line = '', subText = '', tone = 'good';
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
      if (careSfx.petSoft) careSfx.petSoft();
      showBubble(line, subText, tone, 3000);
      spawnHeartBurst(clientX, clientY, res && res.growthTierUp ? 7 : 5, !!(res && res.growthTierUp));
      if (typeof opts.onPet === 'function') opts.onPet(res);
    }

    function handleQuickTap(clientX, clientY) {
      if (closed) return;
      if (bathCtrl.handleQuickTapBath(clientX, clientY)) return;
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
      if (speechTimer) { clearTimeout(speechTimer); speechTimer = null; }
      bathCtrl.cleanup();
      closeSheet();
      if (layer.parentNode) layer.parentNode.removeChild(layer);
      if (shell) shell.classList.remove('is-pet-care-live');
      if (activeSession && activeSession._layer === layer) activeSession = null;
      if (!silent && typeof opts.onClosed === 'function') opts.onClosed();
    }

    const closeBtn = layer.querySelector('.pcl-close-btn');
    if (closeBtn) closeBtn.addEventListener('click', function () { closeModal(false); });
    if (fetchBtnEl) fetchBtnEl.addEventListener('click', requestFetchPlay);
    if (rinseBtnEl) rinseBtnEl.addEventListener('click', bathCtrl.startRinseFlow);
    if (evoBtnEl) {
      evoBtnEl.addEventListener('click', function () {
        if (closed) return;
        closeSheet(); hideCakeConfirm();
        if (typeof opts.onEvolveRequest === 'function') opts.onEvolveRequest();
      });
    }
    if (cakeCancelBtn) cakeCancelBtn.addEventListener('click', hideCakeConfirm);
    if (cakeBuyBtn) {
      cakeBuyBtn.addEventListener('click', function () {
        hideCakeConfirm();
        const res = WorldApp.state.buyRainbowCake();
        syncUI();
        if (res && res.ok) {
          showBubble('우와! 무지개 케이크가 생겼어!', '🎂 구매 완료! 케이크 버튼을 눌러 선물해 보세요!', 'celebrate', 3200);
          if (typeof opts.onCakeBuy === 'function') opts.onCakeBuy(res);
        } else {
          showBubble('캐쉬가 조금 모자라요…', '💰 문제를 풀고 캐쉬를 모아 보자!', 'warn', 2800);
        }
      });
    }

    layer.querySelectorAll('.pcl-dock-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const act = btn.getAttribute('data-act');
        if (act === 'feed-normal') performFeedAction('normal');
        else if (act === 'feed-golden') performFeedAction('golden');
        else if (act === 'feed-cake') handleCakeClick();
        else if (act === 'pet') performPetAction(window.innerWidth * 0.5, window.innerHeight * 0.44);
        else if (act === 'bath-toggle') bathCtrl.toggleBathMode();
        else if (act === 'open-sheet') {
          if (bathCtrl.isBathMode() && bathCtrl.getBathPhase() !== 'rinsing') bathCtrl.setBathPhase('off');
          openSheet();
        }
      });
    });

    syncUI();
    const initSt = WorldApp.state.getPetCareState();
    const initId = initSt.partnerId || 25;
    const initHunger = Math.round(Number(initSt.pet.hunger) || 0);
    const initClean = Math.round(Number(initSt.pet.cleanliness != null ? initSt.pet.cleanliness : 100));
    if (initHunger <= 35) {
      showBubble(getPokemonDialogue(initId, 'hungry'), '🍎 배가 고픈가 봐요! 열매를 줘 볼까요?', 'warn', 3400);
    } else if (initClean <= 45) {
      showBubble('몸이 꼬질꼬질해… 목욕하고 싶어!', '🫧 목욕 버튼을 눌러 비눗방울 목욕을 시켜 볼까요?', 'warn', 3400);
    } else {
      showBubble(getPokemonDialogue(initId, 'greet'), '', 'info', 3400);
    }

    const controller = {
      _layer: layer, close: closeModal, syncUI: syncUI, showBubble: showBubble,
      spawnRubFx: spawnRubFx, spawnHeartBurst: spawnHeartBurst,
      performPetAction: performPetAction, performBathAction: bathCtrl.performBathAction,
      performFeedAction: performFeedAction, handleQuickTap: handleQuickTap,
      isBathMode: bathCtrl.isBathMode,
      isBathFoamMode: bathCtrl.isBathFoamMode,
      getBathPhase: bathCtrl.getBathPhase,
      setBathMode: bathCtrl.setBathMode, setBathPhase: bathCtrl.setBathPhase,
      onBathRubMove: bathCtrl.onBathRubMove, startRinseFlow: bathCtrl.startRinseFlow,
      closeSheet: closeSheet, isSheetOpen: isSheetOpen
    };
    activeSession = controller;
    return controller;
  }

  WorldApp.petCareUI = {
    openCareModal: openCareModal, openLiveCare: openCareModal,
    closeActiveCare: closeActiveCare, isOpen: function () { return !!activeSession; },
    getPokemonDialogue: getPokemonDialogue
  };
})(window);
