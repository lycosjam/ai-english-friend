/* =========================================================
 * js/app/app-submodes.js · 상점·가챠·영웅 합체 RPG·아케이드·놀이터·부모 설정 (패턴 A)
 * - WorldApp._app.submodes 등록 (WorldApp._appCtx 런타임 컨텍스트 공유)
 * ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const appMod = (WorldApp._app = WorldApp._app || {});

  function ctx() {
    return WorldApp._appCtx || {};
  }

  function unmountPlaygroundUIIfOpen() {
    if (WorldApp.playgroundUI && typeof WorldApp.playgroundUI.unmount === 'function') {
      WorldApp.playgroundUI.unmount();
    }
    const shell = document.getElementById('game-shell');
    if (shell) {
      shell.classList.remove('is-playground');
      shell.classList.remove('is-playground-build');
      shell.classList.remove('is-playground-arena');
    }
    const jumpBtn = document.getElementById('btn-jump');
    if (jumpBtn) {
      jumpBtn.classList.remove('is-arena-boost', 'is-cooldown');
      jumpBtn.setAttribute('aria-label', '점프');
      const ico = jumpBtn.querySelector('.jump-ico');
      const lbl = jumpBtn.querySelector('.jump-lbl');
      if (ico) ico.textContent = '⬆️';
      if (lbl) lbl.textContent = '점프';
    }
  }

  function unmountTownUIIfOpen() {
    if (WorldApp.townClinic && typeof WorldApp.townClinic.forceClose === 'function') {
      WorldApp.townClinic.forceClose();
    }
    if (WorldApp.townUI && typeof WorldApp.townUI.unmount === 'function') {
      WorldApp.townUI.unmount();
    }
    const shell = document.getElementById('game-shell');
    if (shell) {
      shell.classList.remove('is-town');
      shell.classList.remove('is-town-build');
      shell.classList.remove('is-town-clinic');
    }
  }

  function enterTown(opts) {
    const c = ctx();
    const forceTest = !!(opts && opts.forceTest);
    if (!forceTest && WorldApp.townStore && typeof WorldApp.townStore.isUnlocked === 'function' && !WorldApp.townStore.isUnlocked()) {
      c.showToast('🚧 공사 중이에요!');
      return;
    }
    if (!c.engine || typeof c.engine.enterTown !== 'function') {
      c.showToast('🏘️ 3D 직업 마을을 불러오는 중이에요!');
      return;
    }
    c.closeLivePetCareIfOpen();
    unmountPlaygroundUIIfOpen();
    c.closeWeaponDrawer();
    c.resetJoystick();
    if (c.dungeonSession) {
      if (c.dungeonSession.dungeonType !== 'desert') c.persistDungeonSession();
      c.dungeonSession = null;
    }

    c.engine.setSuspended(false);
    c.engine.setPaused(false);
    c.engine.enterTown();

    if (WorldApp.townUI && typeof WorldApp.townUI.mount === 'function') {
      WorldApp.townUI.mount({
        engine: c.engine,
        onExit: exitTown,
        onToast: c.showToast,
        onCashChanged: c.syncHUD
      });
    }
    c.syncHUD();
    c.showToast(forceTest ? '🧪 테스트 모드로 3D 직업 마을에 입장했어요!' : '🏘️ 3D 직업 마을에 입장했어요!');
  }

  function exitTown() {
    ctx().returnToHub();
  }

  function getTownEngineCallbacks() {
    const c = ctx();
    return {
      onEnterTown: function () { enterTown({ forceTest: false }); },
      onExitTown: exitTown,
      onTownDraftChange: function (draft) {
        if (WorldApp.townUI && typeof WorldApp.townUI.onDraftChange === 'function') {
          WorldApp.townUI.onDraftChange(draft);
        }
      },
      onTownBuildModeChange: function (isBuild) {
        const shell = document.getElementById('game-shell');
        if (shell) shell.classList.toggle('is-town-build', !!isBuild);
        if (WorldApp.townUI && typeof WorldApp.townUI.onBuildModeChange === 'function') {
          WorldApp.townUI.onBuildModeChange(!!isBuild);
        }
      },
      onTownChanged: function () {
        if (WorldApp.townUI && typeof WorldApp.townUI.refresh === 'function') {
          WorldApp.townUI.refresh();
        }
        c.syncHUD();
      }
    };
  }

  function enterPlayground() {
    const c = ctx();
    if (!c.engine || typeof c.engine.enterPlayground !== 'function') {
      c.showToast('🎡 포켓몬 놀이터를 준비 중이에요! 잠시 후 다시 눌러 주세요.');
      return;
    }
    c.closeLivePetCareIfOpen();
    unmountTownUIIfOpen();
    c.closeWeaponDrawer();
    c.resetJoystick();
    if (c.dungeonSession) {
      if (c.dungeonSession.dungeonType !== 'desert') c.persistDungeonSession();
      c.dungeonSession = null;
    }

    c.engine.setSuspended(false);
    c.engine.setPaused(false);
    c.engine.enterPlayground();

    if (WorldApp.playgroundUI && typeof WorldApp.playgroundUI.mount === 'function') {
      WorldApp.playgroundUI.mount({
        engine: c.engine,
        onExit: exitPlayground,
        onToast: c.showToast,
        onCashChanged: c.syncHUD
      });
    }
    c.syncHUD();
    c.showToast('🎡 포켓몬 야외 놀이터에 입장했어요!');
  }

  function exitPlayground() {
    ctx().returnToHub();
  }

  function openShop() {
    const c = ctx();
    c.closeLivePetCareIfOpen();
    c.closeWeaponDrawer();
    c.pauseEngine();
    WorldApp.shop.openShopModal({
      onChanged: function (slot) {
        c.engine.refreshHero(WorldApp.state.get().equipped, slot);
        if (slot === 'weapon') c.engine.updateWeaponMiningPower(WorldApp.state.getWeaponMiningHits());
        c.syncHUD();
      },
      onClosed: function () { c.engine.setPaused(false); c.syncHUD(); }
    });
  }

  function openGacha() {
    const c = ctx();
    c.closeLivePetCareIfOpen();
    c.closeWeaponDrawer();
    c.pauseEngine();
    WorldApp.shop.openGachaModal({
      onChanged: function (slot) {
        c.engine.refreshHero(WorldApp.state.get().equipped, slot);
        if (slot === 'weapon') c.engine.updateWeaponMiningPower(WorldApp.state.getWeaponMiningHits());
        c.syncHUD();
      },
      onClosed: function () { c.engine.setPaused(false); c.syncHUD(); }
    });
  }

  function openMergeRpg() {
    const c = ctx();
    if (!WorldApp.mergeRpg || typeof WorldApp.mergeRpg.mount !== 'function') {
      c.showToast('⚔️ 영웅 합체 경기장을 불러오는 중이에요! 잠시 후 다시 눌러 주세요.');
      return;
    }
    c.closeLivePetCareIfOpen();
    unmountPlaygroundUIIfOpen();
    unmountTownUIIfOpen();
    if (WorldApp.townPolice) WorldApp.townPolice.syncZone('merge_rpg');
    c.closeWeaponDrawer();
    c.resetJoystick();
    if (c.engine && c.engine.setSuspended) c.engine.setSuspended(true);
    else c.pauseEngine();

    const s = WorldApp.state.get();
    WorldApp.mergeRpg.mount({
      profileId: WorldApp.state.getActiveProfileId(),
      parentEl: document.body,
      cashAdapter: {
        getCash: function () { return WorldApp.state.get().cash; },
        addCash: function (amt) { return WorldApp.state.addCash(amt); },
        spendCash: function (amt) { return WorldApp.state.spendCash(amt); }
      },
      muted: !!(s.settings && s.settings.muted),
      onExit: function () {
        WorldApp.state.sync3DUnequipRuntime();
        if (c.engine) {
          if (c.engine.setSuspended) c.engine.setSuspended(false);
          c.engine.setPaused(false);
          c.engine.refreshHero(WorldApp.state.get().equipped, null);
          if (WorldApp.townPolice) WorldApp.townPolice.syncZone(c.engine.getMode(), c.engine);
        }
        c.syncHUD();
      }
    });
  }

  function startArcadeGame(gameId) {
    const c = ctx();
    c.closeLivePetCareIfOpen();
    unmountPlaygroundUIIfOpen();
    unmountTownUIIfOpen();
    c.closeWeaponDrawer();
    c.resetJoystick();
    c.dungeonSession = null;
    if (c.engine && c.engine.enterArcadeGame) c.engine.enterArcadeGame(gameId);
    c.syncHUD();
  }

  function openArcadeLobby() {
    const c = ctx();
    if (!WorldApp.arcadeUI) {
      c.showToast('🎮 신전 게임장을 불러오는 중이에요!');
      return;
    }
    c.closeLivePetCareIfOpen();
    c.closeWeaponDrawer();
    c.pauseEngine();
    WorldApp.arcadeUI.openLobbyModal({
      onSelectGame: function (gid) { startArcadeGame(gid); },
      onClosed: function () { c.engine.setPaused(false); c.syncHUD(); }
    });
  }

  function handleArcadeHud(info) {
    if (!info) return;
    const nm = document.getElementById('hud-arcade-name');
    const tm = document.getElementById('hud-arcade-time');
    const sc = document.getElementById('hud-arcade-score');
    if (nm) nm.textContent = (info.icon || '🎮') + ' ' + (info.name || '게임장');
    if (tm) tm.textContent = String(info.timeLeft);
    if (sc) sc.textContent = String(info.score);
  }

  function handleArcadeFinish(result) {
    const c = ctx();
    c.closeWeaponDrawer();
    c.pauseEngine();
    if (!WorldApp.arcadeUI) { c.returnToHub(); c.engine.setPaused(false); return; }
    WorldApp.arcadeUI.openResultModal(result, {
      onReplay: function (gid) { startArcadeGame(gid); },
      onLobby: function () { c.engine.returnToHub(); c.syncHUD(); openArcadeLobby(); },
      onHub: function () { c.engine.returnToHub(); c.engine.setPaused(false); c.syncHUD(); }
    });
    c.syncHUD();
  }

  function openParentSettingsFlow() {
    const c = ctx();
    c.closeLivePetCareIfOpen();
    c.closeWeaponDrawer();
    c.pauseEngine();
    WorldApp.shop.openParentGateModal({
      onPassed: function () {
        WorldApp.shop.openSettingsModal({
          onBeforeProfileSwitch: function () {
            unmountPlaygroundUIIfOpen();
            unmountTownUIIfOpen();
            if (c.engine && c.engine.dismissSantaGiftBox) c.engine.dismissSantaGiftBox(false);
            if (c.dungeonSession) { c.persistDungeonSession(); c.dungeonSession = null; c.engine.returnToHub(); }
            else if (c.engine && ((c.engine.isInArcade && c.engine.isInArcade()) || (c.engine.isInPokemonStadium && c.engine.isInPokemonStadium()) || (c.engine.isInPlayground && c.engine.isInPlayground()) || (c.engine.isInTown && c.engine.isInTown()))) {
              c.engine.returnToHub();
            }
          },
          onProfileSwitch: function () {
            c.syncAudioAndCameraFromState();
            c.engine.refreshHero(WorldApp.state.get().equipped, null);
            c.engine.updateWeaponMiningPower(WorldApp.state.getWeaponMiningHits());
            if (c.engine && c.engine.refreshHubPets) c.engine.refreshHubPets();
            if (c.engine && c.engine.refreshPlaygroundFromStore) c.engine.refreshPlaygroundFromStore();
            if (c.engine && c.engine.refreshTownLockState) c.engine.refreshTownLockState();
            if (c.engine && c.engine.refreshTownFromStore) c.engine.refreshTownFromStore();
            if (c.engine && c.engine.refreshChristmasTheme) c.engine.refreshChristmasTheme({ clearBox: true });
            if (WorldApp.townPolice) WorldApp.townPolice.onProfileChanged();
            c.syncHUD();
            c.showToast('👦 ' + WorldApp.state.getProfileName() + ' 프로필 적용!');
          },
          onProfileRenamed: c.syncHUD,
          onStageChanged: function () { if (c.dungeonSession && c.dungeonSession.dungeonType === 'mountain') { c.dungeonSession = null; c.engine.returnToHub(); } c.syncHUD(); },
          onSnapshotRestored: function () {
            unmountPlaygroundUIIfOpen();
            unmountTownUIIfOpen();
            if (c.dungeonSession) { c.dungeonSession = null; c.engine.returnToHub(); }
            else if (c.engine && ((c.engine.isInPlayground && c.engine.isInPlayground()) || (c.engine.isInTown && c.engine.isInTown()))) c.engine.returnToHub();
            c.syncAudioAndCameraFromState();
            c.engine.refreshHero(WorldApp.state.get().equipped, null);
            if (c.engine && c.engine.refreshHubPets) c.engine.refreshHubPets();
            if (c.engine && c.engine.refreshTownLockState) c.engine.refreshTownLockState();
            if (c.engine && c.engine.refreshChristmasTheme) c.engine.refreshChristmasTheme({ clearBox: true });
            if (WorldApp.townPolice) WorldApp.townPolice.onProfileChanged();
            c.syncHUD();
            c.showToast('📂 저장된 백업을 복원했어요!');
          },
          onEquipmentReset: function () { c.engine.refreshHero(WorldApp.state.get().equipped, null); c.engine.updateWeaponMiningPower(WorldApp.state.getWeaponMiningHits()); c.syncHUD(); },
          onSettingsChanged: function () { c.syncAudioAndCameraFromState(); c.engine.refreshHero(WorldApp.state.get().equipped, null); c.syncHUD(); },
          onPlaygroundLockChanged: function (unlocked) {
            if (c.engine && c.engine.refreshPlaygroundLockState) c.engine.refreshPlaygroundLockState();
            c.syncHUD();
            c.showToast(unlocked ? '🔓 포켓몬 놀이터 잠금이 해제되었어요!' : '🔒 포켓몬 놀이터를 다시 잠갔어요.');
          },
          onPlaygroundDataChanged: function () {
            if (c.engine && c.engine.refreshPlaygroundFromStore) c.engine.refreshPlaygroundFromStore();
            if (WorldApp.playgroundUI && typeof WorldApp.playgroundUI.refresh === 'function') {
              WorldApp.playgroundUI.refresh();
            }
            c.syncHUD();
          },
          onTestPlayground: function () {
            if (c.engine) c.engine.setPaused(false);
            enterPlayground();
          },
          onTownLockChanged: function (unlocked) {
            if (c.engine && c.engine.refreshTownLockState) c.engine.refreshTownLockState();
            c.syncHUD();
            c.showToast(unlocked ? '🔓 직업 마을이 아이에게 개방되었어요!' : '🔒 직업 마을을 잠금(공사 중) 상태로 전환했어요.');
          },
          onTestTown: function () {
            if (c.engine) c.engine.setPaused(false);
            enterTown({ forceTest: true });
          },
          onChristmasModeChanged: function (mode, active) {
            if (c.engine && c.engine.refreshChristmasTheme) {
              c.engine.refreshChristmasTheme({ clearBox: !active });
            }
            c.syncHUD();
          },
          onChristmasResetToday: function () {
            if (c.engine && c.engine.refreshChristmasTheme) {
              c.engine.refreshChristmasTheme({ clearBox: true });
            }
            c.syncHUD();
          },
          onChristmasSummonTest: function () {
            if (appMod.christmas && appMod.christmas.handleParentChristmasSummon) {
              appMod.christmas.handleParentChristmasSummon();
            }
          },
          onArcadeLockChanged: function (unlocked) { if (c.engine && c.engine.refreshArcadeLockState) c.engine.refreshArcadeLockState(); c.syncHUD(); c.showToast(unlocked ? '🔓 신전 게임장 잠금이 해제되었어요!' : '🔒 신전 게임장을 다시 잠갔어요.'); },
          onTestArcade: openArcadeLobby,
          onPokemonLockChanged: function (unlocked) { if (c.engine && c.engine.refreshPokemonLockState) c.engine.refreshPokemonLockState(); c.syncHUD(); c.showToast(unlocked ? '🔓 포켓몬 던전 잠금이 해제되었어요!' : '🔒 포켓몬 던전을 다시 잠갔어요.'); },
          onTestPokemon: function () {
            if (c.engine) c.engine.setPaused(false);
            if (appMod.pokemon && appMod.pokemon.enterPokemonStadium) {
              appMod.pokemon.enterPokemonStadium();
            }
          },
          onClosed: function () { c.engine.setPaused(false); c.syncHUD(); }
        });
      },
      onCancel: function () { c.engine.setPaused(false); }
    });
  }

  appMod.submodes = {
    unmountPlaygroundUIIfOpen: unmountPlaygroundUIIfOpen,
    unmountTownUIIfOpen: unmountTownUIIfOpen,
    enterTown: enterTown,
    exitTown: exitTown,
    getTownEngineCallbacks: getTownEngineCallbacks,
    enterPlayground: enterPlayground,
    exitPlayground: exitPlayground,
    openShop: openShop,
    openGacha: openGacha,
    openMergeRpg: openMergeRpg,
    startArcadeGame: startArcadeGame,
    openArcadeLobby: openArcadeLobby,
    handleArcadeHud: handleArcadeHud,
    handleArcadeFinish: handleArcadeFinish,
    openParentSettingsFlow: openParentSettingsFlow
  };
})(window);
