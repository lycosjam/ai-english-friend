/* =========================================================
 * js/app/app-pokemon-flow.js · 포켓몬 축구장 사이클·배틀·도감·턴 완료 (패턴 A)
 * - WorldApp._app.pokemon 등록 (WorldApp._appCtx 런타임 컨텍스트 공유)
 * ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const appMod = (WorldApp._app = WorldApp._app || {});

  function ctx() {
    return WorldApp._appCtx || {};
  }

  function buildSharedDeckCtx(pid, seenIds) {
    if (appMod.dungeons && typeof appMod.dungeons.buildSharedDeckCtx === 'function') {
      return appMod.dungeons.buildSharedDeckCtx(pid, seenIds);
    }
    return {
      profileId: pid,
      seenIds: Array.isArray(seenIds) ? seenIds : [],
      wrongWords: []
    };
  }

  function pickPokemonSoccerQuestions(count) {
    if (!WorldApp.desertBank) return Promise.resolve([]);
    const pid = WorldApp.state.getActiveProfileId();
    const seenIds = WorldApp.state.getDesertSeenIds ? WorldApp.state.getDesertSeenIds() : [];
    const req = typeof WorldApp.desertBank.pickFromSharedDeck === 'function'
      ? WorldApp.desertBank.pickFromSharedDeck(count, buildSharedDeckCtx(pid, seenIds))
      : (typeof WorldApp.desertBank.pickQuestions === 'function'
        ? WorldApp.desertBank.pickQuestions(count, seenIds, { profileId: pid, wordCount: 2 })
        : Promise.resolve({ questions: [] }));
    return Promise.resolve(req).then(function (picked) {
      const qs = Array.isArray(picked) ? picked : ((picked && picked.questions) || []);
      if (qs.length && WorldApp.state.recordDesertSeenIds) {
        WorldApp.state.recordDesertSeenIds(qs.map(function (q) { return q.id; }), !!(picked && picked.resetSeen));
      }
      return qs.slice(0, count);
    }).catch(function () {
      return [];
    });
  }

  function isPokemonTurnComplete(cyc) {
    if (!cyc) return false;
    const doneKeys = Array.isArray(cyc.keysCollected) ? cyc.keysCollected.filter(Boolean).length : 0;
    const doneSoccer = Array.isArray(cyc.soccerSolved) ? cyc.soccerSolved.filter(Boolean).length : 0;
    return doneKeys >= 3 && !!cyc.battleCleared && doneSoccer >= 6;
  }

  function openPokemonTurnCompleteModal(cyc) {
    const root = document.getElementById('world-modal-root');
    if (!root) return;
    const c = ctx();
    c.closeWeaponDrawer();
    c.pauseEngine();
    const wordText = (cyc && cyc.word) ? String(cyc.word) : '';
    const soccerCorrect = (cyc && typeof cyc.soccerCorrectCount === 'number') ? cyc.soccerCorrectCount : 6;
    root.innerHTML =
      '<div class="w-backdrop">' +
      '<div class="w-modal" role="dialog" aria-modal="true" aria-label="포켓몬 축구장 10문제 턴 완료">' +
      '<div class="w-modal-head desert-head" style="background:linear-gradient(135deg,#059669,#10B981);">' +
      '<h2 class="w-modal-title">⚽ 포켓몬 축구장 10문제 턴 완료!</h2>' +
      '</div>' +
      '<div class="w-modal-body">' +
      '<div class="result-box">' +
      '<div class="result-big-ico">🏆</div>' +
      '<h3 class="result-headline">10 / 10 문제 모두 완료!</h3>' +
      (wordText ? '<p style="margin:0 0 10px;font-weight:800;color:#065F46;">오늘의 영단어: ' + wordText + '</p>' : '') +
      '<div class="result-stat-grid">' +
      '<div class="result-stat-card"><div class="result-stat-label">포켓몬 배틀</div><div class="result-stat-val">🔑 3/3 · 🔴 완료</div></div>' +
      '<div class="result-stat-card"><div class="result-stat-label">축구공 퀴즈</div><div class="result-stat-val">⚽ 6/6 (정답 ' + soccerCorrect + ')</div></div>' +
      '<div class="result-stat-card" style="grid-column:1 / -1;"><div class="result-stat-label">턴 완료 보너스</div><div class="result-stat-val">💰 +30C</div></div>' +
      '</div>' +
      '<button type="button" class="w-primary-btn" id="pk-turn-next" style="width:100%;">✨ 다음 라운드(새 10문제)</button>' +
      '<button type="button" class="w-primary-btn is-blue" id="pk-turn-hub" style="width:100%;">🏝️ 메인 섬으로</button>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '</div>';

    document.getElementById('pk-turn-next').addEventListener('click', function () {
      root.innerHTML = '';
      if (c.engine) c.engine.setPaused(false);
      startNextPokemonWordCycle();
    });
    document.getElementById('pk-turn-hub').addEventListener('click', function () {
      root.innerHTML = '';
      if (c.engine) c.engine.setPaused(false);
      c.returnToHub();
    });
  }

  function checkPokemonTurnComplete(cyc) {
    if (!isPokemonTurnComplete(cyc)) return false;
    const c = ctx();
    if (!cyc.turnRewarded) {
      cyc.turnRewarded = true;
      WorldApp.state.savePokemonCycle(cyc);
      WorldApp.state.addCash(30);
      if (global.MathBank && global.MathBank.sound) {
        global.MathBank.sound.playVictory();
        global.MathBank.sound.burstConfetti(36);
      }
      c.syncHUD();
    }
    setTimeout(function () {
      openPokemonTurnCompleteModal(cyc);
    }, 360);
    return true;
  }

  function ensureActivePokemonCycle(forceNext) {
    const dex = WorldApp.pokemonDex;
    if (!dex) return Promise.resolve(null);
    const grade = WorldApp.state.getGrade();
    const pk = WorldApp.state.getPokemonState();
    let cyc = pk.activeCycle;
    const needNew = forceNext || !cyc || cyc.grade !== grade || !cyc.wordObj || !cyc.word;

    if (needNew) {
      let curIdx = (pk.wordCursorByGrade && typeof pk.wordCursorByGrade[grade] === 'number') ? pk.wordCursorByGrade[grade] : 0;
      if (forceNext) { curIdx += 1; WorldApp.state.advancePokemonWordCursor(grade, curIdx); }
      const picked = dex.getWordForCursor(grade, curIdx);
      const wild = dex.pickWildPokemon(pk.cards);
      return pickPokemonSoccerQuestions(6).then(function (soccerQs) {
        cyc = {
          grade: grade,
          cursorIdx: picked.cursorIdx,
          word: picked.word.word,
          wordObj: picked.word,
          keysCollected: [false, false, false],
          soccerQuestions: soccerQs,
          soccerSolved: [false, false, false, false, false, false],
          soccerCorrectCount: 0,
          wildPokemonId: wild.id,
          battleProgress: { step4Done: false, step6Done: false },
          battleCleared: false,
          turnRewarded: false
        };
        WorldApp.state.savePokemonCycle(cyc);
        return cyc;
      });
    }

    const needMigrateQs = !Array.isArray(cyc.soccerQuestions) || cyc.soccerQuestions.length < 6;
    if (needMigrateQs) {
      return pickPokemonSoccerQuestions(6).then(function (soccerQs) {
        cyc.soccerQuestions = soccerQs;
        if (!Array.isArray(cyc.soccerSolved) || cyc.soccerSolved.length !== 6) {
          cyc.soccerSolved = [false, false, false, false, false, false];
        }
        if (typeof cyc.soccerCorrectCount !== 'number') cyc.soccerCorrectCount = 0;
        if (cyc.outerKeysCollected) delete cyc.outerKeysCollected;
        WorldApp.state.savePokemonCycle(cyc);
        return cyc;
      });
    }

    if (!Array.isArray(cyc.soccerSolved) || cyc.soccerSolved.length !== 6 || cyc.outerKeysCollected) {
      if (!Array.isArray(cyc.soccerSolved) || cyc.soccerSolved.length !== 6) {
        cyc.soccerSolved = [false, false, false, false, false, false];
      }
      if (cyc.outerKeysCollected) delete cyc.outerKeysCollected;
      WorldApp.state.savePokemonCycle(cyc);
    }
    return Promise.resolve(cyc);
  }

  function enterPokemonStadium() {
    const c = ctx();
    if (!WorldApp.pokemonDex || !WorldApp.pokemonBattle) {
      c.showToast('⚽ 포켓몬 배틀 모듈을 불러오는 중이에요! 잠시 후 다시 눌러 주세요.');
      return;
    }
    c.closeLivePetCareIfOpen();
    c.unmountPlaygroundUIIfOpen();
    c.weaponDrawerOpen = false;
    c.resetJoystick();
    WorldApp.pokemonDex.ensureWordBankReady()
      .then(function () { return ensureActivePokemonCycle(false); })
      .then(function (cyc) {
        if (!cyc) return;
        c.engine.enterPokemonStadium(cyc);
        c.syncHUD();
        const g = WorldApp.state.getGrade();
        const trackLbl = g === 1 ? '1학년 파닉스' : '2학년 주제별';
        const doneCnt = (cyc.keysCollected || []).filter(Boolean).length;
        c.showToast(doneCnt >= 3
          ? ('⚽ 축구장 입장! 포켓몬볼 배틀과 축구공 퀴즈로 10문제를 완성하자! (' + trackLbl + ')')
          : ('⚽ ' + trackLbl + ' 축구장 입장! 황금 열쇠 3개 + 축구공 6개를 모아 보자!'));
      });
  }

  function startNextPokemonWordCycle() {
    if (!WorldApp.pokemonDex) return;
    const c = ctx();
    ensureActivePokemonCycle(true).then(function (cyc) {
      if (!cyc) return;
      if (c.engine && c.engine.isInPokemonStadium && c.engine.isInPokemonStadium()) {
        c.engine.syncPokemonStadium(cyc);
        c.engine.resetPlayerPos(0, 0, 8.6);
      }
      c.syncHUD();
      c.showToast('✨ 새 10문제 라운드 시작! 황금 열쇠 3개와 축구공 6개를 풀어 보자!');
    });
  }

  function openPokemonDex() {
    const c = ctx();
    if (!WorldApp.pokemonDex) { c.showToast('📖 포켓몬 도감을 불러오는 중이에요!'); return; }
    c.closeLivePetCareIfOpen();
    c.closeWeaponDrawer();
    c.pauseEngine();
    WorldApp.pokemonDex.openDexModal({
      onPartnerChanged: function (p) {
        if (c.engine && c.engine.refreshHubPets) c.engine.refreshHubPets();
        c.syncHUD();
        if (p) c.showToast('⭐ ' + p.name + '을(를) 내 파트너 포켓몬으로 정했어!');
      },
      onClosed: function () { c.engine.setPaused(false); c.syncHUD(); }
    });
  }

  function handlePokemonInteract(target) {
    if (!target || !WorldApp.pokemonBattle || !WorldApp.pokemonDex) return;
    const c = ctx();
    ensureActivePokemonCycle(false).then(function (cyc) {
      if (!cyc) return;
      const doneMain = (cyc.keysCollected || []).filter(Boolean).length;

      if (target.kind === 'mainKey') {
        if (doneMain >= 3 || cyc.keysCollected[target.idx]) return;
        c.closeWeaponDrawer(); c.pauseEngine();
        const completeMainKey = function () {
          cyc.keysCollected[target.idx] = true;
          WorldApp.state.savePokemonCycle(cyc);
          WorldApp.state.addCash(5);
          const nowDone = cyc.keysCollected.filter(Boolean).length;
          if (c.engine) { c.engine.syncPokemonStadium(cyc); c.engine.spawnBurst(target.x || 0, 1.1, target.z || 0, 0xFACC15, 22); c.engine.setPaused(false); }
          c.syncHUD();
          c.showToast(nowDone >= 3 ? '🔑 열쇠 3개 완성! 중앙 포켓몬볼에 도전할 자격이 생겼어! (+5 캐쉬)' : ('🔑 열쇠 획득! (' + nowDone + '/3) +5 캐쉬!'));
        };
        const onCancel = function () { if (c.engine) c.engine.setPaused(false); };
        if (doneMain === 0) WorldApp.pokemonBattle.openKeyStep1Modal(cyc.wordObj, { onDone: completeMainKey, onCancel: onCancel });
        else if (doneMain === 1) WorldApp.pokemonBattle.openKeyStep5Modal(cyc.wordObj, { title: '🔑 두 번째 열쇠 · 5스텝 한글 뜻 고르기', onDone: completeMainKey, onCancel: onCancel });
        else WorldApp.pokemonBattle.openKeyStep3TraceModal(cyc.wordObj, { onDone: completeMainKey, onCancel: onCancel });
        return;
      }

      if (target.kind === 'soccerBall') {
        if (!Array.isArray(cyc.soccerSolved)) cyc.soccerSolved = [false, false, false, false, false, false];
        if (cyc.soccerSolved[target.idx]) return;
        const q = cyc.soccerQuestions && cyc.soccerQuestions[target.idx];
        if (!q) {
          c.showToast('⚽ 축구공 문제를 준비하는 중이에요! 잠시 후 다시 눌러 주세요.');
          return;
        }
        const doneBattle = cyc.battleCleared ? 1 : 0;
        const doneSoccer = cyc.soccerSolved.filter(Boolean).length;
        const rockNo = Math.min(10, doneMain + doneBattle + doneSoccer + 1);
        c.closeWeaponDrawer(); c.pauseEngine();
        WorldApp.quiz.openDesertQuestionModal({
          question: q,
          rockNo: rockNo,
          totalRocks: 10,
          modalTitle: '⚽ 축구공 퀴즈',
          onFinished: function (res) {
            if (c.engine) c.engine.setPaused(false);
            cyc.soccerSolved[target.idx] = true;
            const isCorrect = !!(res && res.correct);
            if (isCorrect) cyc.soccerCorrectCount = (cyc.soccerCorrectCount || 0) + 1;
            WorldApp.state.savePokemonCycle(cyc);

            const isEng = q.kind === 'english' || q.type === 'english_choice';
            if (isEng && q.word && WorldApp.state.recordWordResult) {
              WorldApp.state.recordWordResult(q.word, isCorrect);
            }

            if (isCorrect) {
              const unitCash = Number(q.cashReward) || (isEng ? 10 : 5);
              const reward = WorldApp.state.calcQuestionCash(unitCash);
              WorldApp.state.addCash(reward.total);
              if (isEng && WorldApp.mergeRpg && WorldApp.mergeRpg.recordDungeonClear) {
                const mr = WorldApp.mergeRpg.recordDungeonClear('english_word', { wordsCount: 1 });
                if (mr && mr.ticketGain) {
                  c.showToast('⚽ 정답! 💰 +' + reward.total + 'C · 🎟️ 오늘 영단어 소환권 +' + mr.ticketGain + '장!');
                } else {
                  c.showToast('⚽ 정답! 💰 +' + reward.total + ' 캐쉬 획득!');
                }
              } else {
                c.showToast('⚽ 정답! 💰 +' + reward.total + ' 캐쉬 획득!');
              }
              if (c.engine) c.engine.spawnBurst(target.x || 0, 1.0, target.z || 0, 0x10B981, 22);
            } else if (c.engine) {
              c.engine.spawnBurst(target.x || 0, 1.0, target.z || 0, 0x94A3B8, 12);
            }

            if (c.engine) c.engine.syncPokemonStadium(cyc);
            c.syncHUD();
            checkPokemonTurnComplete(cyc);
          },
          onCancel: function () { if (c.engine) c.engine.setPaused(false); }
        });
        return;
      }

      if (target.kind === 'pokeball') {
        if (doneMain < 3) { c.showToast('🔒 황금 열쇠 3개를 모두 모아야 포켓몬볼에 도전할 수 있어! (' + doneMain + '/3)'); return; }
        c.closeWeaponDrawer(); c.resetJoystick();
        const pk = WorldApp.state.getPokemonState();
        const startProgress = cyc.battleCleared ? { step4Done: false, step6Done: false } : Object.assign({ step4Done: false, step6Done: false }, cyc.battleProgress || {});
        WorldApp.pokemonBattle.openPokeballBattleModal({
          engine: c.engine, wordObj: cyc.wordObj, partnerId: pk.partnerId || 25, wildId: cyc.wildPokemonId || 1,
          battleProgress: startProgress,
          onProgressSave: function (bp) { if (!cyc.battleCleared) { cyc.battleProgress = Object.assign({ step4Done: false, step6Done: false }, bp); WorldApp.state.savePokemonCycle(cyc); } },
          onBattleCleared: function (res) {
            cyc.battleProgress = { step4Done: true, step6Done: true }; cyc.battleCleared = true;
            WorldApp.state.savePokemonCycle(cyc);
            const grantRes = WorldApp.state.grantPokemonCard(res.wildId, cyc.wordObj.word);
            if (WorldApp.mergeRpg && WorldApp.mergeRpg.recordDungeonClear) {
              const mr = WorldApp.mergeRpg.recordDungeonClear('english_word');
              const eInfo = mr.dailyStatus && mr.dailyStatus.dungeons && mr.dailyStatus.dungeons.english;
              if (mr.ticketGain) c.showToast('🎟️ 영단어 3개 완료! 소환권 +1 (오늘 영어 소환권 완료!)');
              else if (eInfo && eInfo.ticketRemain > 0) c.showToast('📖 영단어 ' + eInfo.wordsDone + '/' + eInfo.wordsNeeded + ' 완료! ' + eInfo.wordsRemain + '개 더 풀면 🎟️ 소환권 +1!');
              else c.showToast('⚽ 영어 던전 오늘 소환권 보상 완료!');
              c.syncHUD();
            }
            const bonusCash = res.critical ? 20 : 15;
            WorldApp.state.addCash(bonusCash);
            if (WorldApp.state && WorldApp.state.grantBerries) {
              WorldApp.state.grantBerries(2, 1);
              c.showToast('🍎 포켓몬 배틀 보상! 열매 +2 · 황금 열매 +1!');
            }
            c.showToast('🎉 포켓몬 카드 획득! +' + bonusCash + ' 캐쉬!');
            return Object.assign({ bonusCash: bonusCash }, grantRes || {});
          },
          onPartnerChanged: function (p) { if (c.engine && c.engine.refreshHubPets) c.engine.refreshHubPets(); c.syncHUD(); if (p && (p.ko || p.name)) c.showToast('⭐ ' + (p.ko || p.name) + '을(를) 내 파트너 포켓몬으로 지정했어!'); },
          onNextWord: function () {
            if (c.engine) {
              if (c.engine.exitPokemonBattleArena) c.engine.exitPokemonBattleArena();
              c.engine.setPaused(false);
              c.engine.syncPokemonStadium(cyc);
            }
            c.syncHUD();
            if (isPokemonTurnComplete(cyc)) {
              if (!cyc.turnRewarded) checkPokemonTurnComplete(cyc);
              else startNextPokemonWordCycle();
            } else {
              const remSoccer = 6 - (cyc.soccerSolved || []).filter(Boolean).length;
              c.showToast('⚽ 구장의 남은 축구공 ' + remSoccer + '개를 모두 풀면 다음 라운드로 넘어갈 수 있어!');
            }
          },
          onExit: function () {
            if (c.engine) {
              if (c.engine.exitPokemonBattleArena) c.engine.exitPokemonBattleArena();
              c.engine.setPaused(false);
              c.engine.syncPokemonStadium(cyc);
            }
            c.syncHUD();
            if (isPokemonTurnComplete(cyc) && !cyc.turnRewarded) {
              checkPokemonTurnComplete(cyc);
            }
          }
        });
      }
    });
  }

  appMod.pokemon = {
    pickPokemonSoccerQuestions: pickPokemonSoccerQuestions,
    isPokemonTurnComplete: isPokemonTurnComplete,
    openPokemonTurnCompleteModal: openPokemonTurnCompleteModal,
    checkPokemonTurnComplete: checkPokemonTurnComplete,
    ensureActivePokemonCycle: ensureActivePokemonCycle,
    enterPokemonStadium: enterPokemonStadium,
    startNextPokemonWordCycle: startNextPokemonWordCycle,
    openPokemonDex: openPokemonDex,
    handlePokemonInteract: handlePokemonInteract
  };
})(window);
