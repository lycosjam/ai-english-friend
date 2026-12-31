/* =========================================================
 * js/app/app-dungeons.js · 산/사막 던전 진입·이어하기·퀴즈·보상·기록보드 (패턴 A)
 * - WorldApp._app.dungeons 등록 (WorldApp._appCtx 런타임 컨텍스트 공유)
 * ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const appMod = (WorldApp._app = WorldApp._app || {});

  let launchingMountain = false;

  function ctx() {
    return WorldApp._appCtx || {};
  }

  function formatMountainCompositionLabel(calcCount, unitCount, calcSource) {
    if (appMod.hud && typeof appMod.hud.formatMountainCompositionLabel === 'function') {
      return appMod.hud.formatMountainCompositionLabel(calcCount, unitCount, calcSource);
    }
    if (calcCount > 0 && unitCount > 0) {
      return (calcSource === 'bank_custom' ? '맞춤연산' : '연산') + calcCount + '+단원' + unitCount;
    }
    if (calcCount > 0) {
      return (calcSource === 'bank_custom' ? '맞춤연산 ' : '연산 ') + calcCount + '문항';
    }
    return '단원풀이 ' + unitCount + '문항';
  }

  function makeMountainConfigSig(mCfg, scopeSig) {
    if (scopeSig && typeof scopeSig === 'string') return scopeSig;
    if (!mCfg || typeof mCfg !== 'object') return 'default';
    return [
      Number(mCfg.calcCount != null ? mCfg.calcCount : 7),
      Number(mCfg.unitCount != null ? mCfg.unitCount : 3),
      String(mCfg.calcSource || 'world_stage'),
      String(mCfg.calcStyle || 'mix'),
      (Array.isArray(mCfg.calcTopicIds) ? mCfg.calcTopicIds.slice().sort().join(',') : '')
    ].join('|');
  }

  function getWaveBannerLabel(theme, waveType) {
    if (waveType === 'iqA') return '🧠 아이큐 몬스터 군단';
    if (theme === 'desert') {
      if (waveType === 'greekB') return '⚙️ 올림포스 청동군';
      if (waveType === 'greekD') return '🔥 하데스 명계군';
      if (waveType === 'monsterA') return '🦎 모래 파충류·벌레군';
      if (waveType === 'monsterB') return '🏛️ 고대 유적 수호자군';
      return '';
    }
    if (waveType === 'greekA') return '🏛️ 크레타 미궁군';
    if (waveType === 'greekC') return '🦁 헤라클레스 12과업군';
    if (waveType === 'monsterA') return '🌿 숲속 정령군';
    if (waveType === 'monsterB') return '❄️ 설산 야수군';
    return '';
  }

  function persistDungeonSession() {
    const c = ctx();
    const ds = c.dungeonSession;
    if (!ds || ds.dungeonType === 'desert') return;
    if (c.engine) ds.nodesState = c.engine.exportNodesState();
    WorldApp.state.saveActiveDungeonForProfile(
      ds.profileId || WorldApp.state.getActiveProfileId(),
      ds
    );
  }

  function launchMountainStage(stageIndex, resumeSaved) {
    if (launchingMountain) return;
    const c = ctx();
    c.closeLivePetCareIfOpen();
    c.unmountPlaygroundUIIfOpen();
    launchingMountain = true;
    c.weaponDrawerOpen = false;
    c.resetJoystick();

    const syncP = (WorldApp.bankBridge && typeof WorldApp.bankBridge.syncFromCloudWithTimeout === 'function')
      ? WorldApp.bankBridge.syncFromCloudWithTimeout(true, 1800)
      : Promise.resolve();

    syncP.then(function () {
      const pid = WorldApp.state.getActiveProfileId();
      const g = WorldApp.state.getGrade();
      const bankGrade = WorldApp.state.getBankGrade ? WorldApp.state.getBankGrade() : g;
      const hits = WorldApp.state.getWeaponMiningHits();
      const saved = WorldApp.state.getActiveDungeon();

      const cfgPromise = (WorldApp.bankBridge && typeof WorldApp.bankBridge.getMountainConfig === 'function')
        ? WorldApp.bankBridge.getMountainConfig(pid)
        : Promise.resolve({ calcCount: 7, unitCount: 3, calcSource: 'world_stage', calcTopicIds: [], calcStyle: 'mix' });

      const sigPromise = (WorldApp.bankBridge && typeof WorldApp.bankBridge.getScopeSignature === 'function')
        ? WorldApp.bankBridge.getScopeSignature(pid, bankGrade)
        : Promise.resolve('');

      return Promise.all([cfgPromise, sigPromise]).then(function (pair) {
        const mCfg = pair[0];
        const scopeSig = pair[1];
        const cfgSig = makeMountainConfigSig(mCfg, scopeSig);
        const savedBankGrade = Number((saved && (saved.bankGrade || saved.grade)) || 0);
        const scopeChanged = !!(saved && saved.configSig && saved.configSig !== cfgSig);

        const canResume = resumeSaved &&
          saved &&
          saved.grade === g &&
          savedBankGrade === bankGrade &&
          Array.isArray(saved.questions) &&
          saved.questions.length > 0 &&
          saved.configSig === cfgSig;

        if (canResume) {
          const savedWaveType = saved.waveType || 'static';
          c.dungeonSession = saved;
          c.dungeonSession.profileId = pid;
          c.dungeonSession.dungeonType = 'mountain';
          c.dungeonSession.waveType = savedWaveType;
          c.dungeonSession.solvedMap = c.dungeonSession.solvedMap || {};
          c.dungeonSession.wrongMap = c.dungeonSession.wrongMap || {};
          c.engine.enterMountainDungeon(saved.questions.length, hits, saved.nodesState || null, savedWaveType);
          c.engine.setPaused(false);
          c.syncHUD();
          const solvedCnt = Object.keys(c.dungeonSession.solvedMap).length;
          const waveLabel = getWaveBannerLabel('mountain', savedWaveType);
          c.showToast((waveLabel ? (waveLabel + ' 이어하기! ') : '⛰️ 산 던전 이어하기! ') + '(' + solvedCnt + ' / ' + saved.questions.length + ')');
          return;
        }

        const targetIdx = Math.max(0, Math.floor(Number(stageIndex) || 0));
        if (WorldApp.state.setGradeStageIndex) WorldApp.state.setGradeStageIndex(g, targetIdx);
        const waveType = WorldApp.state.getDungeonWaveType ? WorldApp.state.getDungeonWaveType('mountain') : 'static';

        const mixFn = (WorldApp.stages && WorldApp.stages.generateMixedMountainDungeon)
          ? WorldApp.stages.generateMixedMountainDungeon({
              grade: g,
              bankGrade: bankGrade,
              stageIndex: targetIdx,
              childId: pid,
              mountainConfig: mCfg
            })
          : Promise.resolve(WorldApp.stages.generateDungeonQuestions(g, targetIdx, 10));

        return mixFn.then(function (gen) {
          if (!gen || !Array.isArray(gen.questions) || gen.questions.length === 0) {
            WorldApp.state.clearActiveDungeon();
            if (c.engine) c.engine.setPaused(false);
            c.syncHUD();
            c.showToast('⚠️ 문제은행 [DB·연동]에서 ' + bankGrade + '학년 출제 단원을 1개 이상 켜 주세요!');
            return;
          }

          const newSession = {
            profileId: pid,
            dungeonType: 'mountain',
            waveType: waveType,
            grade: g,
            bankGrade: bankGrade,
            stageIndex: targetIdx,
            stage: gen.stage,
            calcCount: gen.calcCount != null ? gen.calcCount : mCfg.calcCount,
            unitCount: gen.unitCount != null ? gen.unitCount : mCfg.unitCount,
            calcSource: gen.calcSource || mCfg.calcSource || 'world_stage',
            calcTopicIds: gen.calcTopicIds || mCfg.calcTopicIds || [],
            configSig: cfgSig,
            questions: gen.questions,
            nodesState: null,
            solvedMap: {},
            wrongMap: {},
            firstTryCount: 0,
            earnedCash: 0,
            createdAt: Date.now()
          };
          c.dungeonSession = newSession;

          c.engine.enterMountainDungeon(gen.questions.length, hits, null, waveType);
          c.engine.setPaused(false);
          persistDungeonSession();
          c.syncHUD();
          const waveLabel = getWaveBannerLabel('mountain', waveType);
          const compLabel = formatMountainCompositionLabel(newSession.calcCount, newSession.unitCount, newSession.calcSource);
          const topicCnt = Array.isArray(newSession.calcTopicIds) ? newSession.calcTopicIds.length : 0;
          const topicNote = (newSession.calcSource === 'bank_custom' && newSession.calcCount > 0 && topicCnt > 0)
            ? (' · 연산 ' + topicCnt + '유형')
            : '';
          if (gen.unitFallbackToCalc) {
            c.showToast('⚠️ 활성 단원이 없어 연산 문제로 출제했어요! (문제은행 DB·연동 확인)');
          } else if (newSession.calcSource === 'bank_custom' && newSession.calcCount > 0 && topicCnt === 0) {
            const pName = (WorldApp.state && WorldApp.state.getProfileName) ? WorldApp.state.getProfileName() : '현재 아이';
            c.showToast('⚠️ ' + pName + '의 선택 연산이 없어 기본 1단계로 출제했어요! (DB·연동 확인)');
          } else if (scopeChanged) {
            c.showToast('🔄 문제은행 새 설정 반영! ' + compLabel + topicNote + ' 시작!');
          } else {
            c.showToast(waveLabel
              ? (waveLabel + ' 등장! ' + compLabel + topicNote + ' (' + gen.questions.length + '마리)')
              : ('⛰️ 산 던전 (' + compLabel + topicNote + ') 시작!'));
          }
        });
      });
    }).catch(function () {
      if (c.engine) c.engine.setPaused(false);
      c.showToast('⚠️ 산 던전을 준비하는 중 오류가 발생했어요. 다시 시도해 주세요.');
    }).finally(function () {
      launchingMountain = false;
    });
  }

  function openHiddenMountainStageSelect() {
    const c = ctx();
    c.closeWeaponDrawer();
    c.pauseEngine();
    const g = WorldApp.state.getGrade();
    const saved = WorldApp.state.getActiveDungeon();
    WorldApp.quiz.openMountainStageSelectModal({
      grade: g,
      savedDungeon: saved,
      onResumeDungeon: function () { launchMountainStage(saved ? saved.stageIndex : 0, true); },
      onSelectStage: function (idx) { launchMountainStage(idx, false); },
      onClose: function () { c.engine.setPaused(false); c.syncHUD(); }
    });
  }

  function startOrResumeMountainDungeon() {
    const g = WorldApp.state.getGrade();
    const s = WorldApp.state.get();
    const saved = WorldApp.state.getActiveDungeon();
    if (saved && saved.grade === g && Array.isArray(saved.questions) && saved.questions.length > 0) {
      launchMountainStage(saved.stageIndex, true);
    } else {
      launchMountainStage(s.stageIndex || 0, false);
    }
  }

  function openRecordBoard() {
    const c = ctx();
    c.closeLivePetCareIfOpen();
    c.closeWeaponDrawer();
    c.pauseEngine();
    let curBoardGrade = WorldApp.state.getGrade();
    function showBoard() {
      WorldApp.quiz.openRecordBoardModal({
        grade: curBoardGrade,
        onChallenge: function (stageIdx, selectedGrade) {
          const runGrade = selectedGrade === 2 ? 2 : (selectedGrade === 1 ? 1 : curBoardGrade);
          curBoardGrade = runGrade;
          WorldApp.quiz.openTimeAttackModal({
            grade: runGrade,
            stageIndex: stageIdx,
            onFinished: function (res) {
              if (res && (res.resultType === 'first' || res.resultType === 'record') && WorldApp.state && WorldApp.state.grantBerries) {
                WorldApp.state.grantBerries(0, 1);
                c.showToast('🌟 신기록 보너스! 황금 열매 +1!');
              }
              c.syncHUD();
            },
            onBackToBoard: function () { c.syncHUD(); showBoard(); },
            onClose: function () { c.engine.setPaused(false); c.syncHUD(); }
          });
        },
        onClose: function () { c.engine.setPaused(false); c.syncHUD(); }
      });
    }
    showBoard();
  }

  function buildSharedDeckCtx(pid, seenIds) {
    const desertCfg = (WorldApp.state && typeof WorldApp.state.getDesertConfig === 'function')
      ? WorldApp.state.getDesertConfig(pid)
      : null;
    const wrongWords = (WorldApp.state && typeof WorldApp.state.getWrongWords === 'function')
      ? WorldApp.state.getWrongWords(pid)
      : [];
    const deckCtx = {
      profileId: pid,
      seenIds: Array.isArray(seenIds) ? seenIds : [],
      wrongWords: Array.isArray(wrongWords) ? wrongWords : []
    };
    if (desertCfg && typeof desertCfg === 'object') {
      if (desertCfg.quotas) deckCtx.quotas = desertCfg.quotas;
      if (desertCfg.levelsBySubject) deckCtx.levels = desertCfg.levelsBySubject;
      if (desertCfg.englishFilter) deckCtx.english = desertCfg.englishFilter;
    }
    return deckCtx;
  }

  function startDesertDungeon() {
    const c = ctx();
    if (!WorldApp.desertBank) {
      c.showToast('🏜️ 사막 문제 은행을 불러오는 중이에요!');
      return;
    }
    c.closeLivePetCareIfOpen();
    c.unmountPlaygroundUIIfOpen();
    c.weaponDrawerOpen = false;
    c.resetJoystick();
    const pid = WorldApp.state.getActiveProfileId();
    const g = WorldApp.state.getGrade();
    const hits = WorldApp.state.getWeaponMiningHits();
    const seenIds = WorldApp.state.getDesertSeenIds();
    const waveType = WorldApp.state.getDungeonWaveType ? WorldApp.state.getDungeonWaveType('desert') : 'static';

    const syncP = (WorldApp.bankBridge && typeof WorldApp.bankBridge.syncFromCloudWithTimeout === 'function')
      ? WorldApp.bankBridge.syncFromCloudWithTimeout(true, 1800).catch(function () {})
      : Promise.resolve();

    syncP.then(function () {
      if (typeof WorldApp.desertBank.pickFromSharedDeck === 'function') {
        return WorldApp.desertBank.pickFromSharedDeck(
          WorldApp.state.DUNGEON_QUESTION_COUNT,
          buildSharedDeckCtx(pid, seenIds)
        );
      }
      return WorldApp.desertBank.pickQuestions(WorldApp.state.DUNGEON_QUESTION_COUNT, seenIds, { profileId: pid, wordCount: 3 });
    })
      .then(function (picked) {
        const qs = picked.questions || [];
        if (!qs.length) {
          c.showToast('🏜️ 출제할 사막 문제가 없어요.');
          return;
        }
        WorldApp.state.recordDesertSeenIds(qs.map(function (q) { return q.id; }), picked.resetSeen);
        c.dungeonSession = {
          profileId: pid,
          dungeonType: 'desert',
          waveType: waveType,
          grade: g,
          questions: qs,
          nodesState: null,
          solvedMap: {},
          wrongMap: {},
          firstTryCount: 0,
          earnedCash: 0,
          createdAt: Date.now()
        };
        c.engine.enterDesertDungeon(qs.length, hits, waveType);
        c.syncHUD();
        const waveLabel = getWaveBannerLabel('desert', waveType);
        c.showToast(waveLabel
          ? (waveLabel + ' 등장! 사막 던전 ' + qs.length + '마리')
          : ('🏜️ 사막 던전 ' + qs.length + '문제 시작!'));
      })
      .catch(function () {
        c.showToast('⚠️ 사막 문제 파일을 불러오지 못했어요. 다시 시도해 주세요.');
      });
  }

  function finishDesertDungeon() {
    const c = ctx();
    const ds = c.dungeonSession;
    if (!ds || ds.dungeonType !== 'desert') return;
    c.closeWeaponDrawer();
    c.pauseEngine();
    const total = ds.questions.length;
    const correctCount = ds.firstTryCount;
    const earned = ds.earnedCash;

    WorldApp.state.applyDesertClear(correctCount, total);
    if (WorldApp.state && WorldApp.state.grantBerries) {
      WorldApp.state.grantBerries(0, 1);
      c.showToast('🌟 사막 완주 보너스! 황금 열매 +1!');
    }
    if (WorldApp.mergeRpg && WorldApp.mergeRpg.recordDungeonClear) {
      const mr = WorldApp.mergeRpg.recordDungeonClear('desert', { correctCount: correctCount });
      if (mr && mr.ticketGain) c.showToast('🎟️ 사막 첫 클리어 보상! 소환권 +' + mr.ticketGain + '장');
    }
    if (global.MathBank && global.MathBank.sound) {
      global.MathBank.sound.playVictory();
      global.MathBank.sound.burstConfetti(32);
    }

    c.dungeonSession = null;
    c.syncHUD();

    WorldApp.quiz.openDesertClearModal(
      { correctCount: correctCount, totalQuestions: total, earnedCash: earned },
      function onRetry() { c.engine.setPaused(false); startDesertDungeon(); },
      function onGoHub() { c.engine.returnToHub(); c.engine.setPaused(false); c.syncHUD(); }
    );
  }

  function openDungeonQuiz(nodeIndex) {
    const c = ctx();
    const ds = c.dungeonSession;
    if (!ds || ds.solvedMap[nodeIndex]) return;
    c.closeWeaponDrawer();
    c.pauseEngine();

    const q = ds.questions[nodeIndex];
    const rockNo = Object.keys(ds.solvedMap).length + 1;
    const totalRocks = ds.questions.length;

    if (ds.dungeonType === 'desert') {
      WorldApp.quiz.openDesertQuestionModal({
        question: q,
        rockNo: rockNo,
        totalRocks: totalRocks,
        onFinished: function (res) {
          c.engine.setPaused(false);
          const cur = c.dungeonSession;
          if (!cur) return;
          cur.solvedMap[nodeIndex] = true;
          const isEngQ = q.kind === 'english' || q.type === 'english_choice' || q.type === 'en_to_ko' || q.type === 'ko_to_en' || q.type === 'sentence_blank';
          const targetWord = q.word || (q.wordType === 'en_to_ko' ? q.question : '');
          if (isEngQ && targetWord && WorldApp.state && typeof WorldApp.state.recordWordResult === 'function') {
            WorldApp.state.recordWordResult(targetWord, !!(res && res.correct));
          }
          if (res && res.correct) {
            cur.firstTryCount += 1;
            const unitCash = Number(q.cashReward) || (q.kind === 'english' ? 10 : 5);
            const reward = WorldApp.state.calcQuestionCash(unitCash);
            WorldApp.state.addCash(reward.total);
            cur.earnedCash += reward.total;
            if (isEngQ && WorldApp.mergeRpg && WorldApp.mergeRpg.recordDungeonClear) {
              const mr = WorldApp.mergeRpg.recordDungeonClear('english_word', { wordsCount: 1 });
              if (mr && mr.ticketGain) {
                c.showToast('💰 +' + reward.total + 'C · 🎟️ 오늘 영단어 소환권 +' + mr.ticketGain + '장!');
              } else {
                c.showToast('💰 +' + reward.total + ' 캐쉬 획득!');
              }
            } else {
              c.showToast('💰 +' + reward.total + ' 캐쉬 획득!');
            }
            if (WorldApp.state && WorldApp.state.recordQuizAnswerForBerries) {
              const br = WorldApp.state.recordQuizAnswerForBerries(1);
              if (br && br.earnedBerries > 0) c.showToast('🍎 5문제 돌파! 열매 +' + br.earnedBerries + ' 획득!');
            }
          }
          c.engine.completeMineNode(nodeIndex);
          c.syncHUD();
          if (Object.keys(cur.solvedMap).length >= cur.questions.length) {
            setTimeout(finishDesertDungeon, 420);
          }
        },
        onCancel: function () { c.engine.setPaused(false); }
      });
      return;
    }

    ds.wrongMap = ds.wrongMap || {};
    WorldApp.quiz.openQuestionModal({
      question: q,
      stage: ds.stage,
      rockNo: rockNo,
      totalRocks: totalRocks,
      alreadyWrong: !!ds.wrongMap[nodeIndex],
      onOpenStageSelect: openHiddenMountainStageSelect,
      onWrong: function () {
        const cur = c.dungeonSession;
        if (!cur) return;
        cur.wrongMap = cur.wrongMap || {};
        cur.wrongMap[nodeIndex] = true;
        persistDungeonSession();
      },
      onSolved: function (res) {
        c.engine.setPaused(false);
        const cur = c.dungeonSession;
        cur.solvedMap[nodeIndex] = true;
        if (res.firstTry && !cur.wrongMap[nodeIndex]) cur.firstTryCount += 1;
        const mtnCash = Number(q.cashReward) || (q.kind === 'unit' ? 10 : 5);
        const reward = WorldApp.state.calcQuestionCash(mtnCash);
        WorldApp.state.addCash(reward.total);
        cur.earnedCash += reward.total;
        c.engine.completeMineNode(nodeIndex);
        persistDungeonSession();
        c.syncHUD();
        c.showToast('💰 +' + reward.total + ' 캐쉬 획득!');
        if (WorldApp.state && WorldApp.state.recordQuizAnswerForBerries) {
          const br = WorldApp.state.recordQuizAnswerForBerries(1);
          if (br && br.earnedBerries > 0) c.showToast('🍎 5문제 돌파! 열매 +' + br.earnedBerries + ' 획득!');
        }
      },
      onCancel: function () { c.engine.setPaused(false); }
    });
  }

  function openSummitChest() {
    const c = ctx();
    const ds = c.dungeonSession;
    if (!ds) return;
    c.closeWeaponDrawer();
    c.pauseEngine();
    const total = ds.questions.length;
    const firstTry = ds.firstTryCount;
    const earned = ds.earnedCash;
    const compLabel = formatMountainCompositionLabel(
      ds.calcCount != null ? ds.calcCount : 7,
      ds.unitCount != null ? ds.unitCount : 3,
      ds.calcSource || 'world_stage'
    );
    const customTitle = (ds.calcSource === 'bank_custom' || ds.calcCount === 0)
      ? ('산 던전 · ' + compLabel)
      : '';

    if (WorldApp.bankBridge && WorldApp.bankBridge.reportMountainClear) {
      WorldApp.bankBridge.reportMountainClear(ds);
    }
    const clearInfo = WorldApp.state.applyDungeonClear(firstTry, total, ds.stageIndex);
    if (WorldApp.state && WorldApp.state.grantBerries) {
      const bonusNormal = clearInfo.stars >= 5 ? 1 : 0;
      WorldApp.state.grantBerries(bonusNormal, 1);
      c.showToast(bonusNormal > 0 ? '🌟 산 던전 만점 완주! 황금 열매 +1 · 일반 열매 +1!' : '🌟 산 던전 완주 보너스! 황금 열매 +1!');
    }
    if (WorldApp.mergeRpg && WorldApp.mergeRpg.recordDungeonClear) {
      const mr = WorldApp.mergeRpg.recordDungeonClear('mountain', { correctCount: firstTry, promoted: false });
      if (mr && mr.ticketGain) c.showToast('🎟️ 산 첫 클리어 보상! 소환권 +' + mr.ticketGain + '장');
    }
    if (global.MathBank && global.MathBank.sound) {
      global.MathBank.sound.playVictory();
      global.MathBank.sound.burstConfetti(clearInfo.stars >= 4 ? 42 : 24);
    }

    c.dungeonSession = null;
    c.syncHUD();

    WorldApp.quiz.openClearSummaryModal(
      Object.assign({}, clearInfo, {
        firstTryCorrect: firstTry,
        totalQuestions: total,
        earnedCash: earned,
        compositionLabel: compLabel,
        customTitle: customTitle
      }),
      function onOpenBox() {
        c.engine.returnToHub();
        c.syncHUD();
        if (appMod.submodes && appMod.submodes.openGacha) appMod.submodes.openGacha();
      },
      function onGoHub() { c.engine.returnToHub(); c.engine.setPaused(false); c.syncHUD(); },
      function onNextStage(nextIdx) { launchMountainStage(nextIdx, false); },
      function onRetrySame(sameIdx) { launchMountainStage(sameIdx, false); }
    );
  }

  appMod.dungeons = {
    makeMountainConfigSig: makeMountainConfigSig,
    getWaveBannerLabel: getWaveBannerLabel,
    persistDungeonSession: persistDungeonSession,
    launchMountainStage: launchMountainStage,
    openHiddenMountainStageSelect: openHiddenMountainStageSelect,
    startOrResumeMountainDungeon: startOrResumeMountainDungeon,
    openRecordBoard: openRecordBoard,
    buildSharedDeckCtx: buildSharedDeckCtx,
    startDesertDungeon: startDesertDungeon,
    finishDesertDungeon: finishDesertDungeon,
    openDungeonQuiz: openDungeonQuiz,
    openSummitChest: openSummitChest
  };
})(window);
