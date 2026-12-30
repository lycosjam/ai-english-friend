/* =========================================================
   js/pet-care/pet-care-bath.js · 2단계 비눗방울 목욕 · 스펀지 커서 Pointer Events 추적
   - pet-care-ui.js 직전 로드 (Classic Script IIFE)
   - WorldApp.petCareBath = { createController }
   - cleanup() 시 window Pointer Events 리스너 4종 해제 및 스펀지 커서 숨김 보장
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

  function pickOne(arr) {
    if (!Array.isArray(arr) || !arr.length) return '';
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function populateShowerDrops(showerLayerEl) {
    if (!showerLayerEl) return;
    for (let i = 0; i < 18; i++) {
      const drop = document.createElement('span');
      drop.className = 'pcl-rain-drop';
      drop.style.left = (8 + (i * 84) / 17 + (Math.random() - 0.5) * 3).toFixed(1) + '%';
      drop.style.animationDelay = (Math.random() * 0.55).toFixed(2) + 's';
      drop.style.animationDuration = (0.44 + Math.random() * 0.24).toFixed(2) + 's';
      showerLayerEl.appendChild(drop);
    }
  }

  function createController(ctx) {
    const opts = ctx.opts || {};
    const careSfx = ctx.careSfx || WorldApp.petCareSfx || {};
    const showerLayerEl = ctx.showerLayerEl;
    const spongeEl = ctx.spongeEl;
    const foamWrapEl = ctx.foamWrapEl;
    const foamFillEl = ctx.foamFillEl;
    const foamPctEl = ctx.foamPctEl;
    const rinseBtnEl = ctx.rinseBtnEl;
    const rubHintEl = ctx.rubHintEl;
    const btnBathToggle = ctx.btnBathToggle;
    const isClosed = ctx.isClosed;
    const isRubHintHidden = ctx.isRubHintHidden;
    const setRubHintHidden = ctx.setRubHintHidden;
    const hideRubHint = ctx.hideRubHint;
    const hideCakeConfirm = ctx.hideCakeConfirm;
    const showBubble = ctx.showBubble;
    const spawnHeartBurst = ctx.spawnHeartBurst;
    const syncUI = ctx.syncUI;
    const getPokemonName = ctx.getPokemonName;

    // 샤워 빗줄기 노드 생성
    populateShowerDrops(showerLayerEl);

    let bathMode = false;
    let bathPhase = 'off';
    let foamProgress = 0;
    let rinseFallbackTimer = null;
    let scrubIdleTimer = null;
    const BATH_FOAM_TARGET_PX = 420;

    function hideSpongeCursor() {
      if (scrubIdleTimer) { clearTimeout(scrubIdleTimer); scrubIdleTimer = null; }
      if (spongeEl) {
        spongeEl.classList.remove('is-visible');
        spongeEl.classList.remove('is-scrubbing');
      }
    }

    function moveSpongeCursor(clientX, clientY, scrubbing) {
      if (!spongeEl || bathPhase !== 'foam' || isClosed()) return;
      spongeEl.style.left = Math.round(clientX) + 'px';
      spongeEl.style.top = Math.round(clientY) + 'px';
      spongeEl.classList.add('is-visible');
      if (scrubbing) {
        spongeEl.classList.add('is-scrubbing');
        if (scrubIdleTimer) clearTimeout(scrubIdleTimer);
        scrubIdleTimer = setTimeout(function () {
          scrubIdleTimer = null;
          if (spongeEl) spongeEl.classList.remove('is-scrubbing');
        }, 220);
      }
    }

    function onWindowPointerMove(e) {
      if (isClosed() || bathPhase !== 'foam') return;
      moveSpongeCursor(e.clientX, e.clientY, false);
    }
    function onWindowPointerDown(e) {
      if (isClosed() || bathPhase !== 'foam') return;
      moveSpongeCursor(e.clientX, e.clientY, false);
    }
    function onWindowPointerUp() {
      if (spongeEl) spongeEl.classList.remove('is-scrubbing');
      if (bathPhase !== 'foam') hideSpongeCursor();
    }
    global.addEventListener('pointermove', onWindowPointerMove, { passive: true });
    global.addEventListener('pointerdown', onWindowPointerDown, { passive: true });
    global.addEventListener('pointerup', onWindowPointerUp, { passive: true });
    global.addEventListener('pointercancel', onWindowPointerUp, { passive: true });

    function syncFoamUI() {
      const pct = Math.round(Math.max(0, Math.min(1, foamProgress)) * 100);
      if (foamFillEl) foamFillEl.style.width = pct + '%';
      if (foamPctEl) foamPctEl.textContent = pct + '%';
    }

    function setBathPhase(nextPhase) {
      const phase = (nextPhase === 'foam' || nextPhase === 'rinse' || nextPhase === 'rinsing') ? nextPhase : 'off';
      bathPhase = phase;
      bathMode = phase !== 'off';
      if (btnBathToggle) btnBathToggle.classList.toggle('is-active', bathMode);
      if (showerLayerEl) showerLayerEl.classList.toggle('is-active', phase === 'rinsing');

      if (phase === 'off') {
        if (rinseFallbackTimer) { clearTimeout(rinseFallbackTimer); rinseFallbackTimer = null; }
        foamProgress = 0;
        syncFoamUI();
        hideSpongeCursor();
        if (foamWrapEl) foamWrapEl.classList.add('is-hidden');
        if (rinseBtnEl) { rinseBtnEl.classList.add('is-hidden'); rinseBtnEl.disabled = false; rinseBtnEl.textContent = '🚿 헹구기!'; }
        if (rubHintEl && !isRubHintHidden()) rubHintEl.textContent = '👆 포켓몬을 손가락으로 쓱쓱 문질러 쓰다듬어 봐요!';
      } else if (phase === 'foam') {
        foamProgress = 0;
        syncFoamUI();
        if (foamWrapEl) foamWrapEl.classList.remove('is-hidden');
        if (rinseBtnEl) { rinseBtnEl.classList.add('is-hidden'); rinseBtnEl.disabled = false; rinseBtnEl.textContent = '🚿 헹구기!'; }
        if (rubHintEl) {
          rubHintEl.textContent = '🧼 스펀지로 2~3초 쓱쓱 문질러 거품을 가득 채워 봐요!';
          rubHintEl.classList.remove('is-hidden');
          setRubHintHidden(false);
        }
      } else if (phase === 'rinse') {
        foamProgress = 1;
        syncFoamUI();
        hideSpongeCursor();
        if (foamWrapEl) foamWrapEl.classList.add('is-hidden');
        if (rinseBtnEl) {
          rinseBtnEl.classList.remove('is-hidden');
          rinseBtnEl.disabled = false;
          rinseBtnEl.textContent = '🚿 헹구기!';
        }
        if (rubHintEl) {
          rubHintEl.textContent = '✨ 거품 완성! 아래 헹구기 버튼을 눌러 씻겨 줘요!';
          rubHintEl.classList.remove('is-hidden');
          setRubHintHidden(false);
        }
      } else if (phase === 'rinsing') {
        hideSpongeCursor();
        if (foamWrapEl) foamWrapEl.classList.add('is-hidden');
        if (rinseBtnEl) {
          rinseBtnEl.classList.remove('is-hidden');
          rinseBtnEl.disabled = true;
          rinseBtnEl.textContent = '💦 헹구는 중...';
        }
        if (rubHintEl) rubHintEl.classList.add('is-hidden');
      }

      if (typeof opts.onBathPhaseChange === 'function') opts.onBathPhaseChange(phase);
      if (typeof opts.onBathModeChange === 'function') opts.onBathModeChange(bathMode);
    }

    function setBathMode(next) {
      setBathPhase(next ? 'foam' : 'off');
    }

    function performBathAction(clientX, clientY) {
      if (isClosed()) return;
      hideRubHint(); hideCakeConfirm();
      const res = WorldApp.state.bathPartnerPet();
      const partnerId = (res && res.partnerId) || WorldApp.state.getPetCareState().partnerId || 25;
      const pokeName = getPokemonName(partnerId);
      const bathLines = (WorldApp.petDialogues && WorldApp.petDialogues.BATH_LINES) || [];
      const line = pickOne(bathLines) || '보글보글~ 반짝반짝 깨끗해졌어!';
      let subText = '', tone = 'good';
      if (res && res.growthTierUp) {
        subText = '🎉 ' + pokeName + '이(가) 반짝반짝 자랐어요! (청결도 100 · 친밀도 +' + res.gain + ')';
        tone = 'celebrate';
      } else if (res && res.gained) {
        subText = '🫧 청결도 100! · 친밀도 +' + res.gain + ' (' + res.count + '/' + res.limit + ')';
        tone = 'good';
      } else {
        subText = '🫧 청결도 100! 오늘 목욕 보너스 완료 (언제든 씻길 수 있어요!)';
        tone = 'info';
      }
      setBathPhase('off');
      syncUI();
      if (careSfx.shakeOff) careSfx.shakeOff();
      showBubble(line, subText, tone, 3200);
      spawnHeartBurst(clientX, clientY, 7, 'bath');
      if (typeof opts.onBath === 'function') opts.onBath(res);
    }

    function onBathRubMove(clientX, clientY, stepDist) {
      if (isClosed() || bathPhase !== 'foam') return false;
      moveSpongeCursor(clientX, clientY, true);
      const inc = Math.max(0, Number(stepDist) || 0) / BATH_FOAM_TARGET_PX;
      if (inc <= 0) return false;
      foamProgress = Math.min(1, foamProgress + inc);
      syncFoamUI();
      if (careSfx.bubblePop) careSfx.bubblePop(foamProgress);
      if (typeof opts.onBathFoamChange === 'function') opts.onBathFoamChange(foamProgress);
      if (foamProgress >= 1) {
        setBathPhase('rinse');
        if (careSfx.foamReady) careSfx.foamReady();
        showBubble('보글보글 거품이 가득 찼어!', '🚿 헹구기 버튼을 탭해 시원하게 씻겨 주세요!', 'good', 3400);
        spawnHeartBurst(global.innerWidth * 0.5, global.innerHeight * 0.42, 6, 'bath');
      }
      return true;
    }

    function startRinseFlow() {
      if (isClosed() || bathPhase !== 'rinse') return;
      hideCakeConfirm();
      setBathPhase('rinsing');
      if (careSfx.showerRinse) careSfx.showerRinse();
      showBubble('쏴아아~ 시원해! 거품이 싹 내려가!', '💧 샤워 중… 잠깐만 기다려 주세요!', 'info', 2000);
      let completed = false;
      const finish = function () {
        if (completed || isClosed()) return;
        completed = true;
        if (rinseFallbackTimer) { clearTimeout(rinseFallbackTimer); rinseFallbackTimer = null; }
        performBathAction(global.innerWidth * 0.5, global.innerHeight * 0.42);
      };
      if (typeof opts.onBathRinse === 'function') {
        opts.onBathRinse(finish);
        rinseFallbackTimer = setTimeout(finish, 1150);
      } else {
        rinseFallbackTimer = setTimeout(finish, 860);
      }
    }

    function toggleBathMode() {
      if (bathPhase === 'rinsing') return;
      hideCakeConfirm();
      const willOpen = !bathMode;
      setBathPhase(willOpen ? 'foam' : 'off');
      if (willOpen) {
        if (careSfx.bubblePop) careSfx.bubblePop(0.15);
        showBubble('비눗방울 목욕할래? 스펀지로 쓱쓱!', '🧼 2~3초 문질러 거품 100% → 🚿 헹구기!', 'info', 3200);
      }
    }

    function handleQuickTapBath(clientX, clientY) {
      if (bathPhase === 'rinsing') return true;
      if (bathPhase === 'rinse') {
        showBubble('거품이 가득 찼어! 얼른 씻겨 줘!', '🚿 아래 헹구기 버튼을 탭해 주세요!', 'info', 2400);
        spawnHeartBurst(clientX, clientY, 3, 'bath');
        return true;
      }
      if (bathPhase === 'foam') {
        if (careSfx.bubblePop) careSfx.bubblePop(foamProgress);
        showBubble('스펀지로 쓱쓱 문질러 줘!', '🧼 손가락을 좌우로 움직여 거품을 채워 보세요!', 'info', 2200);
        spawnHeartBurst(clientX, clientY, 3, 'bath');
        return true;
      }
      return false;
    }

    function cleanup() {
      if (rinseFallbackTimer) { clearTimeout(rinseFallbackTimer); rinseFallbackTimer = null; }
      hideSpongeCursor();
      global.removeEventListener('pointermove', onWindowPointerMove);
      global.removeEventListener('pointerdown', onWindowPointerDown);
      global.removeEventListener('pointerup', onWindowPointerUp);
      global.removeEventListener('pointercancel', onWindowPointerUp);
      if (bathMode && typeof opts.onBathPhaseChange === 'function') opts.onBathPhaseChange('off');
      if (bathMode && typeof opts.onBathModeChange === 'function') opts.onBathModeChange(false);
    }

    return {
      isBathMode: function () { return bathMode; },
      isBathFoamMode: function () { return bathPhase === 'foam'; },
      getBathPhase: function () { return bathPhase; },
      setBathMode: setBathMode,
      setBathPhase: setBathPhase,
      onBathRubMove: onBathRubMove,
      startRinseFlow: startRinseFlow,
      performBathAction: performBathAction,
      toggleBathMode: toggleBathMode,
      handleQuickTapBath: handleQuickTapBath,
      hideSpongeCursor: hideSpongeCursor,
      cleanup: cleanup
    };
  }

  WorldApp.petCareBath = { createController: createController };
})(window);
