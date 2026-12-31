/* =========================================================
 * js/app.js · 올림포스 3D 수학 월드 메인 컨트롤러 퍼사드 (패턴 A)
 * - 공용 런타임 컨텍스트(WorldApp._appCtx) 소유 및 하위 도메인(WorldApp._app) 조합
 * - 하위 모듈: js/app/(app-hud, app-dungeons, app-pokemon-flow, app-submodes, app-hub-pets, app-christmas).js
 * - 조이스틱 Pointer Events(setPointerCapture) · bindUI · boot · waitAndBoot 보존
 * - 백그라운드 진입 시 3D 엔진 완전 중지 및 1초 타이머 스킵 최적화
 * ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const appMod = (WorldApp._app = WorldApp._app || {});

  let engine = null;
  let dungeonSession = null;
  let weaponDrawerOpen = false;
  let resetJoystickFn = function () {};
  let activePetCareCtrl = null;

  function hud() { return appMod.hud || {}; }
  function dungeons() { return appMod.dungeons || {}; }
  function pokemon() { return appMod.pokemon || {}; }
  function submodes() { return appMod.submodes || {}; }
  function hubPets() { return appMod.hubPets || {}; }
  function christmas() { return appMod.christmas || {}; }

  function showToast(msg) {
    if (hud().showToast) hud().showToast(msg);
  }

  function closeLivePetCareIfOpen() {
    if (hubPets().closeLivePetCareIfOpen) hubPets().closeLivePetCareIfOpen();
  }

  function unmountPlaygroundUIIfOpen() {
    if (submodes().unmountPlaygroundUIIfOpen) submodes().unmountPlaygroundUIIfOpen();
  }

  function persistDungeonSession() {
    if (dungeons().persistDungeonSession) dungeons().persistDungeonSession();
  }

  function syncAudioAndCameraFromState() {
    if (hud().syncAudioAndCameraFromState) hud().syncAudioAndCameraFromState();
  }

  function pauseEngine() {
    resetJoystickFn();
    if (engine) engine.setPaused(true);
  }

  function closeWeaponDrawer() {
    if (hud().closeWeaponDrawer) hud().closeWeaponDrawer();
  }

  function renderWeaponSlot() {
    if (hud().renderWeaponSlot) hud().renderWeaponSlot();
  }

  function renderWeaponDrawer() {
    if (hud().renderWeaponDrawer) hud().renderWeaponDrawer();
  }

  function syncHUD() {
    if (hud().syncHUD) hud().syncHUD();
  }

  function syncPlayTimerHUD() {
    if (hud().syncPlayTimerHUD) hud().syncPlayTimerHUD();
  }

  function openTimeUpModal() {
    if (hud().openTimeUpModal) hud().openTimeUpModal();
  }

  function returnToHub() {
    closeLivePetCareIfOpen();
    unmountPlaygroundUIIfOpen();
    if (submodes().unmountTownUIIfOpen) submodes().unmountTownUIIfOpen();
    weaponDrawerOpen = false;
    resetJoystickFn();
    const wasArcade = !!(engine && engine.isInArcade && engine.isInArcade());
    const wasPlayground = !!(engine && engine.isInPlayground && engine.isInPlayground());
    const wasTown = !!(engine && engine.isInTown && engine.isInTown());
    const wasDesert = !!(dungeonSession && dungeonSession.dungeonType === 'desert');
    if (dungeonSession && !wasDesert) persistDungeonSession();
    dungeonSession = null;
    engine.returnToHub();
    syncHUD();
    showToast((wasDesert || wasArcade || wasPlayground || wasTown) ? '🏝️ 메인 섬으로 돌아왔어요!' : '🏝️ 진행을 저장하고 메인 섬으로 돌아왔어요!');
  }

  const appCtx = {
    showToast: showToast,
    pauseEngine: pauseEngine,
    syncHUD: syncHUD,
    returnToHub: returnToHub,
    resetJoystick: function () { resetJoystickFn(); },
    closeWeaponDrawer: closeWeaponDrawer,
    renderWeaponSlot: renderWeaponSlot,
    renderWeaponDrawer: renderWeaponDrawer,
    syncAudioAndCameraFromState: syncAudioAndCameraFromState,
    syncPlayTimerHUD: syncPlayTimerHUD,
    openTimeUpModal: openTimeUpModal,
    closeLivePetCareIfOpen: closeLivePetCareIfOpen,
    unmountPlaygroundUIIfOpen: unmountPlaygroundUIIfOpen,
    persistDungeonSession: persistDungeonSession
  };

  Object.defineProperties(appCtx, {
    engine: {
      enumerable: true,
      get: function () { return engine; },
      set: function (v) { engine = v; }
    },
    dungeonSession: {
      enumerable: true,
      get: function () { return dungeonSession; },
      set: function (v) { dungeonSession = v; }
    },
    weaponDrawerOpen: {
      enumerable: true,
      get: function () { return weaponDrawerOpen; },
      set: function (v) { weaponDrawerOpen = !!v; }
    },
    activePetCareCtrl: {
      enumerable: true,
      get: function () { return activePetCareCtrl; },
      set: function (v) { activePetCareCtrl = v; }
    }
  });

  WorldApp._appCtx = appCtx;

  function bindJoystick() {
    const base = document.getElementById('joystick-base');
    const knob = document.getElementById('joystick-knob');
    if (!base || !knob) return;
    let activeId = null, cx = 0, cy = 0, maxR = 38;

    function updateStick(clientX, clientY) {
      if (engine && engine.isPaused && engine.isPaused()) { resetStick(); return; }
      const dx = clientX - cx, dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      const clamped = Math.min(dist, maxR);
      const ang = Math.atan2(dy, dx);
      const ox = Math.cos(ang) * clamped, oy = Math.sin(ang) * clamped;
      knob.style.transform = 'translate(' + ox.toFixed(1) + 'px, ' + oy.toFixed(1) + 'px)';
      if (engine) engine.setMoveVector(ox / maxR, oy / maxR);
    }

    function resetStick() {
      if (activeId !== null && base.releasePointerCapture) { try { base.releasePointerCapture(activeId); } catch (_) {} }
      activeId = null; knob.style.transform = 'translate(0px, 0px)';
      if (engine) engine.setMoveVector(0, 0);
    }

    resetJoystickFn = resetStick;
    base.addEventListener('pointerdown', function (e) {
      e.preventDefault(); closeWeaponDrawer();
      if (engine && engine.isPaused && engine.isPaused()) return;
      if (activeId !== null) return;
      activeId = e.pointerId;
      const rect = base.getBoundingClientRect();
      cx = rect.left + rect.width / 2; cy = rect.top + rect.height / 2; maxR = rect.width * 0.34;
      if (base.setPointerCapture) { try { base.setPointerCapture(e.pointerId); } catch (_) {} }
      updateStick(e.clientX, e.clientY);
    });
    base.addEventListener('pointermove', function (e) { if (e.pointerId === activeId) { e.preventDefault(); updateStick(e.clientX, e.clientY); } });
    base.addEventListener('pointerup', function (e) { if (e.pointerId === activeId) resetStick(); });
    base.addEventListener('pointercancel', function (e) { if (e.pointerId === activeId) resetStick(); });
  }

  function bindUI() {
    bindJoystick();
    const jumpBtn = document.getElementById('btn-jump');
    jumpBtn.addEventListener('pointerdown', function (e) {
      e.preventDefault(); e.stopPropagation(); closeWeaponDrawer();
      jumpBtn.classList.add('is-pressed');
      if (engine) engine.jump();
    });
    const clearJumpPress = function () { jumpBtn.classList.remove('is-pressed'); };
    jumpBtn.addEventListener('pointerup', clearJumpPress);
    jumpBtn.addEventListener('pointercancel', clearJumpPress);
    jumpBtn.addEventListener('pointerleave', clearJumpPress);

    document.getElementById('btn-context-action').addEventListener('click', function () {
      closeWeaponDrawer();
      if (engine) engine.interactNearest();
    });

    function bindLongPress(el, holdMs, onTrigger, onShortTap) {
      if (!el) return;
      let timer = null, triggered = false, activePid = null;
      const cancel = function (notifyShort) {
        if (timer) { clearTimeout(timer); timer = null; }
        el.classList.remove('is-holding');
        if (activePid !== null && el.releasePointerCapture) { try { el.releasePointerCapture(activePid); } catch (_) {} }
        activePid = null;
        if (notifyShort && !triggered && typeof onShortTap === 'function') onShortTap();
      };
      el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      el.addEventListener('pointerdown', function (e) {
        if (e.button && e.button !== 0) return;
        e.preventDefault(); closeWeaponDrawer();
        triggered = false; activePid = e.pointerId;
        el.classList.add('is-holding');
        if (el.setPointerCapture) { try { el.setPointerCapture(e.pointerId); } catch (_) {} }
        timer = setTimeout(function () {
          timer = null; triggered = true; el.classList.remove('is-holding');
          if (activePid !== null && el.releasePointerCapture) { try { el.releasePointerCapture(activePid); } catch (_) {} }
          activePid = null; onTrigger();
        }, holdMs);
      });
      el.addEventListener('pointerup', function (e) { if (e.pointerId === activePid) cancel(true); });
      el.addEventListener('pointercancel', function (e) { if (e.pointerId === activePid) cancel(false); });
      el.addEventListener('pointerleave', function (e) { if (e.pointerId === activePid) cancel(false); });
    }

    const openParentSettingsFlow = function () {
      if (submodes().openParentSettingsFlow) submodes().openParentSettingsFlow();
    };
    bindLongPress(document.getElementById('btn-grade-badge'), 1000, openParentSettingsFlow);
    bindLongPress(document.getElementById('btn-settings'), 1000, openParentSettingsFlow);
    document.getElementById('btn-open-pending-box').addEventListener('click', function () {
      if (submodes().openGacha) submodes().openGacha();
    });
    document.getElementById('btn-return-hub').addEventListener('click', returnToHub);
    const pkDexBtn = document.getElementById('btn-pokemon-dex');
    if (pkDexBtn) pkDexBtn.addEventListener('click', function () {
      if (pokemon().openPokemonDex) pokemon().openPokemonDex();
    });
    const pkNextBtn = document.getElementById('btn-pokemon-next');
    if (pkNextBtn) pkNextBtn.addEventListener('click', function () {
      if (pokemon().startNextPokemonWordCycle) pokemon().startNextPokemonWordCycle();
    });
    const mergeBtn = document.getElementById('btn-open-merge-rpg');
    if (mergeBtn) mergeBtn.addEventListener('click', function () {
      if (submodes().openMergeRpg) submodes().openMergeRpg();
    });
    const townBtn = document.getElementById('btn-open-town');
    if (townBtn) townBtn.addEventListener('click', function () {
      if (submodes().enterTown) submodes().enterTown({ forceTest: false });
    });

    document.getElementById('btn-mute').addEventListener('click', function () {
      closeWeaponDrawer();
      const s = WorldApp.state.get();
      WorldApp.state.updateSettings({ muted: !s.settings.muted });
      syncAudioAndCameraFromState();
      syncHUD();
    });

    document.getElementById('btn-cam-zoom').addEventListener('click', function () {
      closeWeaponDrawer();
      const s = WorldApp.state.get();
      WorldApp.state.updateSettings({ camClose: !s.settings.camClose });
      syncAudioAndCameraFromState();
      syncHUD();
    });

    document.getElementById('btn-weapon-slot').addEventListener('click', function () {
      weaponDrawerOpen = !weaponDrawerOpen;
      renderWeaponDrawer();
    });

    document.getElementById('weapon-drawer-list').addEventListener('click', function (e) {
      const item = e.target.closest('[data-wid]');
      if (!item) return;
      const wid = item.getAttribute('data-wid');
      if (wid === '__bare__') {
        WorldApp.state.equip('weapon', null);
        showToast('✋ 맨손 상태 (6타 채굴)');
      } else {
        WorldApp.state.equip('weapon', wid);
        const w = global.MythRPG && global.MythRPG.data && global.MythRPG.data.getItem(wid);
        const hits = WorldApp.state.getWeaponMiningHits();
        if (w) showToast('⚔️ ' + w.name + ' 장착! (' + hits + '타 채굴)');
      }
      if (global.MythRPG && global.MythRPG.audio) global.MythRPG.audio.playEquip();
      if (engine) {
        engine.refreshHero(WorldApp.state.get().equipped, 'weapon');
        engine.updateWeaponMiningPower(WorldApp.state.getWeaponMiningHits());
      }
      weaponDrawerOpen = false;
      syncHUD();
    });

    let wasPausedBeforeHide = false;
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') {
        persistDungeonSession();
        WorldApp.state.save();
        if (engine && engine.setSuspended) {
          wasPausedBeforeHide = !!(engine.isPaused && engine.isPaused());
          engine.setSuspended(true);
        }
      } else if (document.visibilityState === 'visible') {
        if (engine && engine.setSuspended) {
          const isOverlayMounted =
            !!(WorldApp.mergeRpg && WorldApp.mergeRpg.isMounted && WorldApp.mergeRpg.isMounted());
          if (!isOverlayMounted) {
            engine.setSuspended(false);
            if (!wasPausedBeforeHide) engine.setPaused(false);
          }
        }
        if (WorldApp.bankBridge && typeof WorldApp.bankBridge.syncFromCloud === 'function') {
          WorldApp.bankBridge.syncFromCloud(false);
        }
      }
    });
    global.addEventListener('pagehide', function () {
      persistDungeonSession(); WorldApp.state.save();
    });
  }

  function boot() {
    WorldApp.state.init();
    const canvasWrap = document.getElementById('world-canvas-wrap');
    const ctxBtn = document.getElementById('btn-context-action');
    const ctxIco = document.getElementById('ctx-act-ico');
    const ctxLbl = document.getElementById('ctx-act-label');
    const guideEl = document.getElementById('guide-banner');
    let lastGuide = '', lastCtxKey = '';

    engine = WorldApp.world3d.create(canvasWrap, Object.assign({
      onOpenShop: function () { if (submodes().openShop) submodes().openShop(); },
      onSantaTap: function () { if (christmas().handleSantaTap) christmas().handleSantaTap(); },
      onOpenSantaGiftBox: function () { if (christmas().handleOpenSantaGiftBox) christmas().handleOpenSantaGiftBox(); },
      onOpenBoard: function () { if (dungeons().openRecordBoard) dungeons().openRecordBoard(); },
      onEnterMountain: function () { if (dungeons().startOrResumeMountainDungeon) dungeons().startOrResumeMountainDungeon(); },
      onEnterDesert: function () { if (dungeons().startDesertDungeon) dungeons().startDesertDungeon(); },
      onEnterPokemon: function () { if (pokemon().enterPokemonStadium) pokemon().enterPokemonStadium(); },
      onPokemonInteract: function (target) { if (pokemon().handlePokemonInteract) pokemon().handlePokemonInteract(target); },
      onHubPetTap: function () { if (hubPets().handleHubPetTap) hubPets().handleHubPetTap(); },
      onHubPoopTap: function (poopId, pos) { if (hubPets().handleHubPoopTap) hubPets().handleHubPoopTap(poopId, pos); },
      onHubEggTap: function () { if (hubPets().handleHubEggTap) hubPets().handleHubEggTap(); },
      onHubRoamingTap: function (pokemonId) { if (hubPets().handleHubRoamingTap) hubPets().handleHubRoamingTap(pokemonId); },
      onHubTreasureTap: function (pos) { if (hubPets().handleHubTreasureTap) hubPets().handleHubTreasureTap(pos); },
      onEnterPlayground: function () { if (submodes().enterPlayground) submodes().enterPlayground(); },
      onExitPlayground: function () { if (submodes().exitPlayground) submodes().exitPlayground(); },
      onPlaygroundPetTap: function (pokemonId) { if (hubPets().handlePlaygroundPetTap) hubPets().handlePlaygroundPetTap(pokemonId); },
      onPlaygroundDraftChange: function (draft) {
        if (WorldApp.playgroundUI && typeof WorldApp.playgroundUI.onDraftChange === 'function') {
          WorldApp.playgroundUI.onDraftChange(draft);
        }
      },
      onPlaygroundBuildModeChange: function (isBuild) {
        const shell = document.getElementById('game-shell');
        if (shell) shell.classList.toggle('is-playground-build', !!isBuild);
        if (WorldApp.playgroundUI && typeof WorldApp.playgroundUI.onBuildModeChange === 'function') {
          WorldApp.playgroundUI.onBuildModeChange(!!isBuild);
        }
      },
      onPlaygroundChanged: function () {
        if (WorldApp.playgroundUI && typeof WorldApp.playgroundUI.refresh === 'function') {
          WorldApp.playgroundUI.refresh();
        }
        syncHUD();
      },
      onOpenPlaygroundArena: function () {
        if (WorldApp.playgroundUI && typeof WorldApp.playgroundUI.openArenaSheet === 'function') {
          WorldApp.playgroundUI.openArenaSheet();
        }
      },
      onPlaygroundArenaHud: function (info) {
        if (WorldApp.playgroundUI && typeof WorldApp.playgroundUI.onArenaHud === 'function') {
          WorldApp.playgroundUI.onArenaHud(info);
        }
      },
      onPlaygroundArenaCountdown: function (text) {
        if (WorldApp.playgroundUI && typeof WorldApp.playgroundUI.onArenaCountdown === 'function') {
          WorldApp.playgroundUI.onArenaCountdown(text);
        }
      },
      onPlaygroundArenaFinish: function (result) {
        if (WorldApp.playgroundUI && typeof WorldApp.playgroundUI.onArenaFinish === 'function') {
          WorldApp.playgroundUI.onArenaFinish(result);
        }
        syncHUD();
      },
      onEnterMergeRpg: function () { if (submodes().openMergeRpg) submodes().openMergeRpg(); },
      onOpenArcade: function () { if (submodes().openArcadeLobby) submodes().openArcadeLobby(); },
      onArcadeHud: function (info) { if (submodes().handleArcadeHud) submodes().handleArcadeHud(info); },
      onArcadeFinish: function (result) { if (submodes().handleArcadeFinish) submodes().handleArcadeFinish(result); },
      onOpenQuiz: function (nodeIndex) { if (dungeons().openDungeonQuiz) dungeons().openDungeonQuiz(nodeIndex); },
      onOpenSummitChest: function () { if (dungeons().openSummitChest) dungeons().openSummitChest(); },
      onNodesChanged: function () { persistDungeonSession(); },
      onCanvasPointerDown: closeWeaponDrawer,
      onToast: showToast,
      onContextChange: function (info) {
        if (info.guide && info.guide !== lastGuide) { lastGuide = info.guide; guideEl.textContent = info.guide; }
        const key = info.visible ? (info.ico + '|' + info.label) : 'off';
        if (key !== lastCtxKey) {
          lastCtxKey = key;
          ctxBtn.classList.toggle('is-hidden', !info.visible);
          if (info.visible) { ctxIco.textContent = info.ico || '⚡'; ctxLbl.textContent = info.label || '선택'; }
        }
      }
    }, submodes().getTownEngineCallbacks ? submodes().getTownEngineCallbacks() : {}));
    syncAudioAndCameraFromState();
    if (engine && engine.refreshChristmasTheme) engine.refreshChristmasTheme();

    bindUI(); syncHUD(); syncPlayTimerHUD();
    global.addEventListener('mergerpg:ready', syncHUD);
    global.addEventListener('mathworld:bank-synced', syncHUD);
    global.addEventListener('pokemondex:ready', function () {
      if (engine && engine.refreshHubPets) engine.refreshHubPets();
      if (activePetCareCtrl && activePetCareCtrl.syncUI) activePetCareCtrl.syncUI();
    });

    if (WorldApp.bankBridge) {
      if (typeof WorldApp.bankBridge.syncFromCloudWithTimeout === 'function') {
        WorldApp.bankBridge.syncFromCloudWithTimeout(true, 2200);
      } else if (typeof WorldApp.bankBridge.syncFromCloud === 'function') {
        WorldApp.bankBridge.syncFromCloud(false);
      }
    }

    setInterval(function () {
      if (document.visibilityState === 'hidden') return;
      if (!WorldApp.state || !WorldApp.state.getPlayTimeStatus) return;
      const root = document.getElementById('world-modal-root');
      const isParentOpen = !!(root && root.querySelector('.settings-modal, .gate-modal'));
      const isMergeOpen = !!(WorldApp.mergeRpg && WorldApp.mergeRpg.isMounted && WorldApp.mergeRpg.isMounted());
      if (isParentOpen || isMergeOpen) { syncPlayTimerHUD(); return; }
      const st = WorldApp.state.tickPlayTime(1);
      syncPlayTimerHUD();
      if (st.isExpired) openTimeUpModal();
      else if (hud().isTimeUpModalShown && hud().isTimeUpModalShown()) {
        if (hud().closeTimeUpModal) hud().closeTimeUpModal();
        if (root) root.innerHTML = '';
        if (engine) engine.setPaused(false);
      }
    }, 1000);
  }

  function waitAndBoot() {
    if (WorldApp.world3d && global.MythRPG && global.MythRPG.viewer3d) { boot(); return; }
    let booted = false;
    let pollId = null;
    function tryBoot() {
      if (!booted && WorldApp.world3d && global.MythRPG && global.MythRPG.viewer3d) {
        booted = true;
        if (pollId) { clearInterval(pollId); pollId = null; }
        boot();
      }
    }
    global.addEventListener('world3d:ready', tryBoot);
    global.addEventListener('myth3d:ready', tryBoot);
    global.addEventListener('load', tryBoot);
    pollId = setInterval(tryBoot, 60);
    setTimeout(function () {
      if (pollId) { clearInterval(pollId); pollId = null; }
      tryBoot();
    }, 5000);
  }

  waitAndBoot();
})(window);
