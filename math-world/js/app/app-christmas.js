/* =========================================================
 * js/app/app-christmas.js · 크리스마스 산타 탭·선물상자 개봉·부모 수동 소환 (패턴 A)
 * - WorldApp._app.christmas 등록 (WorldApp._appCtx 런타임 컨텍스트 공유)
 * ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const appMod = (WorldApp._app = WorldApp._app || {});

  function ctx() {
    return WorldApp._appCtx || {};
  }

  function playChristmasSfx(kind) {
    try {
      const s = WorldApp.state && WorldApp.state.get ? WorldApp.state.get() : null;
      if (s && s.settings && s.settings.muted) return;
      if (kind === 'summon') {
        if (global.MythRPG && global.MythRPG.audio && typeof global.MythRPG.audio.playShardGain === 'function') {
          global.MythRPG.audio.playShardGain();
        } else if (global.MathBank && global.MathBank.sound && typeof global.MathBank.sound.playPop === 'function') {
          global.MathBank.sound.playPop();
        }
      } else {
        if (global.MathBank && global.MathBank.sound && typeof global.MathBank.sound.playPop === 'function') {
          global.MathBank.sound.playPop();
        } else if (global.MythRPG && global.MythRPG.audio && typeof global.MythRPG.audio.playPop === 'function') {
          global.MythRPG.audio.playPop();
        }
      }
    } catch (_) {}
  }

  function handleSantaTap() {
    const c = ctx();
    const engine = c.engine;
    if (!engine || !WorldApp.state || !WorldApp.state.isChristmasEventActive || !WorldApp.state.isChristmasEventActive()) return;
    c.closeWeaponDrawer();
    const st = WorldApp.state.getChristmasGiftStatus ? WorldApp.state.getChristmasGiftStatus() : null;
    if (st && st.claimedToday) {
      if (engine.playSantaGreetReaction) engine.playSantaGreetReaction();
      playChristmasSfx('pop');
      c.showToast(st.isFinalDay
        ? '🎅 메리 크리스마스! 크리스마스 마지막 날까지 함께해 줘서 고마워!'
        : '🎅 메리 크리스마스! 내일 또 선물 받으러 오렴!');
      return;
    }

    if (engine.hasSummonedSantaGiftBox && engine.hasSummonedSantaGiftBox()) {
      if (engine.bounceSantaGiftBox) engine.bounceSantaGiftBox();
      playChristmasSfx('pop');
      c.showToast('🎁 옆에 소환된 선물상자를 눌러 열어 봐!');
      return;
    }

    const res = engine.summonSantaGiftBox ? engine.summonSantaGiftBox() : 'inactive';
    if (res === 'summoned') {
      playChristmasSfx('summon');
      c.showToast('🎅 호호호! 산타가 선물상자를 소환했어! 옆 상자를 눌러 열어 봐!');
    }
  }

  function handleOpenSantaGiftBox() {
    const c = ctx();
    const engine = c.engine;
    if (!engine || !WorldApp.state || !WorldApp.state.isChristmasEventActive || !WorldApp.state.isChristmasEventActive()) return;
    if (WorldApp.state.hasClaimedChristmasGiftToday && WorldApp.state.hasClaimedChristmasGiftToday()) {
      if (engine.dismissSantaGiftBox) engine.dismissSantaGiftBox(false);
      if (engine.refreshChristmasTheme) engine.refreshChristmasTheme();
      c.showToast('🎅 오늘은 이미 산타 선물을 받았어요! 내일 또 만나요!');
      return;
    }
    if (!WorldApp.christmas || typeof WorldApp.christmas.openGiftBoxModal !== 'function') {
      c.showToast('🎁 산타 선물상자를 준비하는 중이에요!');
      return;
    }

    c.closeLivePetCareIfOpen();
    c.closeWeaponDrawer();
    c.pauseEngine();

    let didClaim = false;
    WorldApp.christmas.openGiftBoxModal({
      onClaimed: function () {
        didClaim = true;
        c.syncHUD();
      },
      onChanged: function (slot) {
        if (c.engine) {
          c.engine.refreshHero(WorldApp.state.get().equipped, slot || null);
          if (slot === 'weapon') c.engine.updateWeaponMiningPower(WorldApp.state.getWeaponMiningHits());
        }
        c.syncHUD();
      },
      onClosed: function () {
        if (c.engine) {
          c.engine.setPaused(false);
          if (didClaim) {
            if (c.engine.dismissSantaGiftBox) c.engine.dismissSantaGiftBox(true);
            if (c.engine.refreshChristmasTheme) c.engine.refreshChristmasTheme();
          }
        }
        c.syncHUD();
      }
    });
  }

  function handleParentChristmasSummon() {
    const c = ctx();
    const engine = c.engine;
    if (!engine) return;
    c.closeLivePetCareIfOpen();
    c.unmountPlaygroundUIIfOpen();
    c.closeWeaponDrawer();
    c.resetJoystick();

    const curMode = engine.getMode ? engine.getMode() : 'hub';
    if (c.dungeonSession) {
      if (c.dungeonSession.dungeonType !== 'desert') c.persistDungeonSession();
      c.dungeonSession = null;
      engine.returnToHub();
    } else if (curMode !== 'hub') {
      engine.returnToHub();
    }

    if (engine.setSuspended) engine.setSuspended(false);
    engine.setPaused(false);

    if (WorldApp.state && WorldApp.state.hasClaimedChristmasGiftToday && WorldApp.state.hasClaimedChristmasGiftToday()) {
      if (engine.refreshChristmasTheme) engine.refreshChristmasTheme();
      c.syncHUD();
      c.showToast('🎅 오늘 수령 완료 · [오늘 선물 초기화] 후 소환 가능해요!');
      return;
    }

    let forcedOn = false;
    if (WorldApp.state && WorldApp.state.isChristmasEventActive && !WorldApp.state.isChristmasEventActive()) {
      if (WorldApp.state.setChristmasMode) WorldApp.state.setChristmasMode('on');
      forcedOn = true;
    }

    if (engine.refreshChristmasTheme) engine.refreshChristmasTheme();
    c.syncHUD();

    if (engine.hasSummonedSantaGiftBox && engine.hasSummonedSantaGiftBox()) {
      if (engine.bounceSantaGiftBox) engine.bounceSantaGiftBox();
      playChristmasSfx('pop');
      c.showToast('🎁 이미 소환된 선물상자가 있어요! 상자를 눌러 열어 봐!');
      return;
    }

    const res = engine.summonSantaGiftBox ? engine.summonSantaGiftBox() : 'inactive';
    if (res === 'summoned') {
      playChristmasSfx('summon');
      c.showToast(forcedOn
        ? '🎄 크리스마스를 켜고 산타 선물상자를 바로 소환했어요!'
        : '🎅 산타 선물상자를 바로 소환했어요! 상자를 눌러 열어 봐!');
    }
  }

  appMod.christmas = {
    playChristmasSfx: playChristmasSfx,
    handleSantaTap: handleSantaTap,
    handleOpenSantaGiftBox: handleOpenSantaGiftBox,
    handleParentChristmasSummon: handleParentChristmasSummon
  };
})(window);
