/* =========================================================
 * js/app/app-hub-pets.js · 허브 파트너 돌봄·배회·보물·청소·알 부화 연동 (패턴 A)
 * - WorldApp._app.hubPets 등록 (WorldApp._appCtx 런타임 컨텍스트 공유)
 * ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const appMod = (WorldApp._app = WorldApp._app || {});

  let hubEggHatching = false;

  function ctx() {
    return WorldApp._appCtx || {};
  }

  function closeLivePetCareIfOpen() {
    const c = ctx();
    const ctrl = c.activePetCareCtrl;
    if (ctrl && typeof ctrl.close === 'function') {
      ctrl.close(false);
    } else if (WorldApp.petCareUI && typeof WorldApp.petCareUI.closeActiveCare === 'function') {
      WorldApp.petCareUI.closeActiveCare();
    } else if (c.engine && c.engine.exitPetCareMode) {
      c.engine.exitPetCareMode();
    }
    c.activePetCareCtrl = null;
  }

  function getPartnerDisplayName(partnerId) {
    const dex = WorldApp.pokemonDex;
    if (dex && typeof dex.getPokemonById === 'function') {
      const info = dex.getPokemonById(partnerId);
      if (info && (info.ko || info.name)) return info.ko || info.name;
    }
    return '파트너';
  }

  function pickEggHatchPokemon() {
    const dex = WorldApp.pokemonDex;
    const list = (dex && Array.isArray(dex.POKEDEX)) ? dex.POKEDEX : [];
    const basePool = list.filter(function (p) { return p && (!p.stage || Number(p.stage) === 0); });
    if (!basePool.length) return { id: 133, ko: '이브이', name: '이브이' };
    const pk = WorldApp.state.getPokemonState();
    const cards = (pk && pk.cards) || {};
    const unowned = basePool.filter(function (p) { return !cards[String(p.id)]; });
    const pool = unowned.length ? unowned : basePool;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function handleHubPetTap() {
    const c = ctx();
    if (!WorldApp.petCareUI || typeof WorldApp.petCareUI.openCareModal !== 'function') {
      if (!WorldApp.state || typeof WorldApp.state.petPartner !== 'function') return;
      const res = WorldApp.state.petPartner();
      if (c.engine && c.engine.playHubPetReaction) c.engine.playHubPetReaction(!!res.growthTierUp);
      return;
    }

    c.closeWeaponDrawer();
    c.resetJoystick();

    const careCtrl = WorldApp.petCareUI.openCareModal({
      onFeed: function (kind, res) {
        if (global.MathBank && global.MathBank.sound) {
          if (res && res.growthTierUp) global.MathBank.sound.playVictory();
          else global.MathBank.sound.playCorrect();
        }
        if (c.engine && c.engine.playHubPetFeed) {
          c.engine.playHubPetFeed(kind, !!(res && res.growthTierUp));
        }
        c.syncHUD();
      },
      onPet: function (res) {
        if (global.MathBank && global.MathBank.sound && res && res.growthTierUp) {
          global.MathBank.sound.playVictory();
        }
        if (c.engine && c.engine.playHubPetReaction) {
          c.engine.playHubPetReaction(!!(res && res.growthTierUp));
        } else if (res && WorldApp.pokemonDex && typeof WorldApp.pokemonDex.playPokeCrySafe === 'function') {
          WorldApp.pokemonDex.playPokeCrySafe(res.partnerId);
        }
        c.syncHUD();
      },
      onBath: function (res) {
        if (global.MathBank && global.MathBank.sound && res && res.growthTierUp) {
          global.MathBank.sound.playVictory();
        }
        if (c.engine && c.engine.playHubPetBath) {
          c.engine.playHubPetBath(!!(res && res.growthTierUp));
        }
        c.syncHUD();
      },
      onBathModeChange: function (flag) {
        if (c.engine && c.engine.setHubPetBathMode) c.engine.setHubPetBathMode(!!flag);
      },
      onBathPhaseChange: function (phase) {
        if (c.engine && c.engine.setHubPetBathPhase) c.engine.setHubPetBathPhase(phase);
      },
      onBathFoamChange: function (progress) {
        if (c.engine && c.engine.setHubPetBathFoam) c.engine.setHubPetBathFoam(progress);
      },
      onBathRinse: function (onDone) {
        if (c.engine && c.engine.playHubPetRinse) c.engine.playHubPetRinse(onDone);
        else if (typeof onDone === 'function') setTimeout(onDone, 860);
      },
      onCakeBuy: function () {
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playCorrect();
        c.syncHUD();
      },
      onAccessoryChange: function (res) {
        if (global.MathBank && global.MathBank.sound) {
          if (res && res.unequipped) global.MathBank.sound.playPop();
          else global.MathBank.sound.playCorrect();
        }
        if (c.engine && c.engine.refreshHubPets) c.engine.refreshHubPets();
        c.syncHUD();
      },
      onFetchBall: function () {
        if (!c.engine || typeof c.engine.throwHubFetchBall !== 'function') return;
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playPop();
        c.engine.throwHubFetchBall(function () {
          if (!WorldApp.state || typeof WorldApp.state.recordPetFetch !== 'function') return;
          const res = WorldApp.state.recordPetFetch();
          const pokeName = getPartnerDisplayName(res && res.partnerId);
          if (global.MathBank && global.MathBank.sound) {
            if (res && res.growthTierUp) global.MathBank.sound.playVictory();
            else if (res && res.gained) global.MathBank.sound.playCorrect();
            else global.MathBank.sound.playPop();
          }
          if (c.engine && c.engine.refreshHubPets) c.engine.refreshHubPets();
          c.syncHUD();
          if (res && res.growthTierUp) {
            c.showToast('🎉 공놀이 대성공! ' + pokeName + '이(가) 한 뼘 더 자랐어요! (친밀도 +' + res.gain + ')');
          } else if (res && res.gained) {
            c.showToast('🎾 ' + pokeName + '이(가) 공을 물어왔어요! 💖 친밀도 +' + res.gain + ' (' + res.count + '/' + res.limit + ')');
          } else {
            c.showToast('🎾 ' + pokeName + '이(가) 신나게 공을 물어왔어요! (무한 놀이)');
          }
        });
      },
      onToggleFollow: function () {
        if (c.engine && c.engine.refreshHubPets) c.engine.refreshHubPets();
      },
      onSwitchPartner: function (targetId) {
        if (!WorldApp.state || typeof WorldApp.state.setPokemonPartner !== 'function') return;
        if (WorldApp.state.setPokemonPartner(targetId)) {
          if (WorldApp.pokemonDex && typeof WorldApp.pokemonDex.playPokeCrySafe === 'function') {
            WorldApp.pokemonDex.playPokeCrySafe(targetId);
          }
          if (c.engine && c.engine.refreshHubPets) c.engine.refreshHubPets();
          c.syncHUD();
        }
      },
      onEvolveRequest: function () {
        if (!WorldApp.state || typeof WorldApp.state.evolvePartnerPet !== 'function') return;
        const res = WorldApp.state.evolvePartnerPet();
        if (!res || !res.ok) return;
        const notifyEggOutcome = function () {
          const unlockedAccs = Array.isArray(res.newlyUnlockedAccessories)
            ? res.newlyUnlockedAccessories
            : (res.newlyUnlockedAccessory ? [res.newlyUnlockedAccessory] : []);
          if (unlockedAccs.length) {
            const accNames = unlockedAccs.map(function (id) { return id === 'crown' ? '👑 황금 왕관' : (id === 'starband' ? '⭐ 별 머리띠' : id); }).join(' · ');
            setTimeout(function () {
              c.showToast('🎀 축하해요! ' + accNames + ' 머리 장식이 무료 해금되었어요!');
            }, 900);
          }
          if (res.nextEggUnlocked) {
            setTimeout(function () {
              c.showToast('🥚 축하해요! 허브 둥지에 새로운 신비한 알이 도착했어요!');
              if (c.engine && c.engine.refreshHubPets) c.engine.refreshHubPets();
              const ctrl = c.activePetCareCtrl;
              if (ctrl && ctrl.syncUI) ctrl.syncUI();
            }, 1600);
          } else if (res.allCuratedEggsCompleted) {
            setTimeout(function () {
              c.showToast('🏆 대단해요! 5종 특별 3D 포켓몬 육성을 모두 완료했어요!');
              if (c.engine && c.engine.refreshHubPets) c.engine.refreshHubPets();
              const ctrl = c.activePetCareCtrl;
              if (ctrl && ctrl.syncUI) ctrl.syncUI();
            }, 1600);
          }
        };
        if (res.mode === 'evolve') {
          const prevName = getPartnerDisplayName(res.prevId);
          const nextName = getPartnerDisplayName(res.nextId);
          const curCtrl = c.activePetCareCtrl;
          if (curCtrl && curCtrl.showBubble) {
            curCtrl.showBubble('어라…? 몸에서 눈부신 빛이 나고 있어!', '✨ 진화 의식 진행 중!', 'celebrate', 1600);
          }
          const finishEvo = function () {
            if (WorldApp.pokemonDex && typeof WorldApp.pokemonDex.playPokeCrySafe === 'function') {
              WorldApp.pokemonDex.playPokeCrySafe(res.nextId);
            }
            if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playVictory();
            c.syncHUD();
            if (c.engine && c.engine.refreshHubPets) c.engine.refreshHubPets();
            const ctrl = c.activePetCareCtrl;
            if (ctrl) {
              if (ctrl.syncUI) ctrl.syncUI();
              const evoLine = WorldApp.petCareUI.getPokemonDialogue
                ? WorldApp.petCareUI.getPokemonDialogue(res.nextId, 'greet')
                : (nextName + '(으)로 진화했어!');
              const bonusText = res.cashBonus > 0 ? (' (+' + res.cashBonus + ' 캐쉬!)') : '';
              ctrl.showBubble(evoLine, '✨ 「' + prevName + '」 → 「' + nextName + '」 진화 완료!' + bonusText, 'celebrate', 4000);
            }
            const bonusText = res.cashBonus > 0 ? (' (+' + res.cashBonus + ' 캐쉬!)') : '';
            c.showToast('✨ 와아! 「' + prevName + '」이(가) 「' + nextName + '」으로 진화했어요!' + bonusText);
            notifyEggOutcome();
          };
          if (c.engine && c.engine.playHubEvolution) c.engine.playHubEvolution(res.prevId, res.nextId, finishEvo);
          else finishEvo();
        } else if (res.mode === 'bond_level_up') {
          if (c.engine && c.engine.playHubBondLevelUp) c.engine.playHubBondLevelUp();
          if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playVictory();
          c.syncHUD();
          if (c.engine && c.engine.refreshHubPets) c.engine.refreshHubPets();
          const ctrl = c.activePetCareCtrl;
          if (ctrl) {
            if (ctrl.syncUI) ctrl.syncUI();
            ctrl.showBubble('우리 우정은 영원해! 최고야!', '👑 단짝 Lv.' + res.bondLevel + ' 달성 · 🎁 보상 상자 +1개!', 'celebrate', 3800);
          }
          c.showToast('👑 단짝 레벨 Lv.' + res.bondLevel + ' 달성! 🎁 올림포스 보상 상자 +1개 획득!');
          notifyEggOutcome();
        }
      },
      onClosed: function () {
        c.activePetCareCtrl = null;
        if (c.engine && c.engine.exitPetCareMode) c.engine.exitPetCareMode();
        if (c.engine && c.engine.refreshHubPets) c.engine.refreshHubPets();
        c.syncHUD();
      }
    });

    c.activePetCareCtrl = careCtrl;

    if (c.engine && typeof c.engine.enterPetCareMode === 'function') {
      c.engine.enterPetCareMode({
        isBathMode: function () {
          const ctrl = c.activePetCareCtrl;
          return !!(ctrl && ctrl.isBathMode && ctrl.isBathMode());
        },
        onRubStep: function (clientX, clientY, stepDist) {
          const ctrl = c.activePetCareCtrl;
          if (ctrl && ctrl.isBathFoamMode && ctrl.isBathFoamMode()) {
            if (ctrl.onBathRubMove) ctrl.onBathRubMove(clientX, clientY, stepDist);
          }
        },
        onRubMove: function (clientX, clientY, progress) {
          const ctrl = c.activePetCareCtrl;
          if (ctrl && ctrl.spawnRubFx) {
            ctrl.spawnRubFx(clientX, clientY, progress);
          }
        },
        onRubComplete: function (clientX, clientY) {
          const ctrl = c.activePetCareCtrl;
          if (!ctrl) return;
          if (ctrl.isBathMode && ctrl.isBathMode()) return;
          if (ctrl.performPetAction) {
            ctrl.performPetAction(clientX, clientY);
          }
        },
        onQuickTap: function (clientX, clientY) {
          const ctrl = c.activePetCareCtrl;
          if (ctrl && ctrl.handleQuickTap) {
            ctrl.handleQuickTap(clientX, clientY);
          }
        }
      });
    }
  }

  function handleHubRoamingTap(pokemonId) {
    const c = ctx();
    if (c.engine && c.engine.playHubRoamingReaction) c.engine.playHubRoamingReaction(pokemonId);
    if (WorldApp.pokemonDex && typeof WorldApp.pokemonDex.playPokeCrySafe === 'function') {
      WorldApp.pokemonDex.playPokeCrySafe(pokemonId);
    }
    const name = getPartnerDisplayName(pokemonId);
    c.showToast('🐾 ' + name + '이(가) 허브 섬에서 신나게 놀고 있어요!');
  }

  function handlePlaygroundPetTap(pokemonId) {
    const c = ctx();
    if (WorldApp.pokemonDex && typeof WorldApp.pokemonDex.playPokeCrySafe === 'function') {
      WorldApp.pokemonDex.playPokeCrySafe(pokemonId);
    }
    const name = getPartnerDisplayName(pokemonId);
    c.showToast('🎡 ' + name + '이(가) 놀이터에서 신나게 놀고 있어요!');
  }

  function handleHubTreasureTap(pos) {
    const c = ctx();
    if (!WorldApp.state || typeof WorldApp.state.claimHubTreasure !== 'function') return;
    const res = WorldApp.state.claimHubTreasure();
    if (!res || !res.ok) return;
    const tx = pos && Number.isFinite(Number(pos.x)) ? Number(pos.x) : 0;
    const tz = pos && Number.isFinite(Number(pos.z)) ? Number(pos.z) : 0;
    if (c.engine && c.engine.playHubTreasureDig) c.engine.playHubTreasureDig(tx, tz);
    if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playCorrect();
    c.syncHUD();
    const rewardLabel = res.rewardType === 'berry' ? '일반 열매 +1' : '+10 캐쉬';
    c.showToast('💎 포켓몬이 숨은 보물을 찾았어요! ' + rewardLabel + ' · 친밀도 +3!');
    if (res.growthTierUp) {
      const pk = WorldApp.state.getPokemonState();
      const name = getPartnerDisplayName(pk && pk.partnerId);
      c.showToast('🌱 우와! ' + name + '이(가) 한 뼘 더 쑥쑥 자랐어요!');
    }
  }

  function handleHubPoopTap(poopId, pos) {
    const c = ctx();
    if (!WorldApp.state || typeof WorldApp.state.cleanHubPoop !== 'function') return;
    const res = WorldApp.state.cleanHubPoop(poopId);
    if (!res || !res.ok) return;
    const px = pos && Number.isFinite(Number(pos.x)) ? Number(pos.x) : 0;
    const pz = pos && Number.isFinite(Number(pos.z)) ? Number(pos.z) : 0;
    if (c.engine && c.engine.playHubPoopClean) c.engine.playHubPoopClean(px, pz);
    if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playCorrect();
    c.syncHUD();
    const cashGain = Number(res.cashGain) || 0;
    const affectionGain = Number(res.affectionGain) || 0;
    c.showToast('🧹 반짝반짝 섬 청소 완료! +' + cashGain + ' 캐쉬 · 친밀도 +' + affectionGain + '!');
    if (res.growthTierUp) {
      const pk = WorldApp.state.getPokemonState();
      const name = getPartnerDisplayName(pk && pk.partnerId);
      c.showToast('🌱 우와! ' + name + '이(가) 한 뼘 더 쑥쑥 자랐어요!');
    }
  }

  function handleHubEggTap() {
    if (hubEggHatching) return;
    if (!WorldApp.state || typeof WorldApp.state.getPetCareState !== 'function') return;
    const st = WorldApp.state.getPetCareState();
    if (!st || !st.egg || !st.egg.active) return;
    const c = ctx();

    if (st.canHatch) {
      const curatedId = (typeof WorldApp.state.pickNextCuratedEggPokemonId === 'function')
        ? WorldApp.state.pickNextCuratedEggPokemonId()
        : null;
      const pickedId = curatedId != null ? curatedId : pickEggHatchPokemon().id;
      hubEggHatching = true;
      const finishHatch = function () {
        hubEggHatching = false;
        const hRes = WorldApp.state.hatchHubEgg(pickedId);
        if (hRes && hRes.hatched) {
          if (WorldApp.pokemonDex && typeof WorldApp.pokemonDex.playPokeCrySafe === 'function') {
            WorldApp.pokemonDex.playPokeCrySafe(pickedId);
          }
          if (global.MathBank && global.MathBank.sound) {
            global.MathBank.sound.playVictory();
          }
          const hatchedName = getPartnerDisplayName(pickedId);
          const countText = '(' + hRes.hatchedEggCount + '/' + hRes.totalEggPoolCount + ')';
          if (Number(pickedId) === 132) {
            c.showToast('🎉 3D 특별 알에서 「메타몽」이 태어났어요! 단짝 Lv.2를 달성하면 다음 알이 와요! ' + countText);
          } else if (hRes.pendingFinalChain && hRes.pendingFinalChain.finalId) {
            const finalName = getPartnerDisplayName(hRes.pendingFinalChain.finalId);
            c.showToast('🎉 3D 특별 알에서 「' + hatchedName + '」이(가) 태어났어요! 「' + finalName + '」까지 진화시키면 다음 알이 와요! ' + countText);
          } else {
            c.showToast('🎉 알에서 「' + hatchedName + '」이(가) 태어났어요! 도감에 등록됐어요!');
          }
          if (c.engine && c.engine.refreshHubPets) c.engine.refreshHubPets();
          c.syncHUD();
        }
      };
      if (c.engine && c.engine.playHubEggHatch) c.engine.playHubEggHatch(finishHatch);
      else finishHatch();
      return;
    }

    const res = WorldApp.state.warmHubEgg(12);
    if (c.engine && c.engine.playHubEggReaction) c.engine.playHubEggReaction(res.crackStage);
    if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playPop();

    if (res.canHatch) {
      c.showToast('✨ 알이 크게 흔들려요! 한 번 더 터치해서 부화시켜 보자!');
    } else if (res.dailyCapped && !res.warmed) {
      c.showToast('🥚 오늘은 충분히 따뜻해요! 내일 또 안아주면 곧 깨어나요! (' + res.daysTended + '/' + res.eggMinDays + '일)');
    } else {
      c.showToast('🥚 알을 따뜻하게 안아줬어요! 온기 ' + res.warmth + '/' + res.eggGoal + ' · ' + res.daysTended + '/' + res.eggMinDays + '일');
    }
  }

  appMod.hubPets = {
    closeLivePetCareIfOpen: closeLivePetCareIfOpen,
    getPartnerDisplayName: getPartnerDisplayName,
    pickEggHatchPokemon: pickEggHatchPokemon,
    handleHubPetTap: handleHubPetTap,
    handleHubRoamingTap: handleHubRoamingTap,
    handlePlaygroundPetTap: handlePlaygroundPetTap,
    handleHubTreasureTap: handleHubTreasureTap,
    handleHubPoopTap: handleHubPoopTap,
    handleHubEggTap: handleHubEggTap
  };
})(window);
