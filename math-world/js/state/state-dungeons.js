/* =========================================================
 * js/state/state-dungeons.js · 산·사막 던전 세션·진행·타임어택·출제설정·오답·비수학 덱 모듈
 * - state.js 직후 로드 (Classic Script IIFE)
 * - WorldApp._stateInternal 인터널 액세서로 단일 소유 클로저와 연동, WorldApp._stateDungeons 공개
 * ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const internal = WorldApp._stateInternal;
  const schemas = WorldApp._stateSchemas;
  const CONSTANTS = internal.CONSTANTS;

  const clone = schemas.clone;
  const uniq = schemas.uniq;
  const getTodayDateStr = schemas.getTodayDateStr;
  const makeDefaultStageProgress = schemas.makeDefaultStageProgress;
  const sanitizeStageProgress = schemas.sanitizeStageProgress;
  const sanitizeDesertConfig = schemas.sanitizeDesertConfig;
  const sanitizeWrongWords = schemas.sanitizeWrongWords;
  const sanitizeNonMathDeck = schemas.sanitizeNonMathDeck;

  const DUNGEON_QUESTION_COUNT = CONSTANTS.DUNGEON_QUESTION_COUNT;
  const DUNGEON_WAVE_CYCLE_LEN = CONSTANTS.DUNGEON_WAVE_CYCLE_LEN;

  function getDungeonWaveType(theme) {
    const s = internal.get();
    const key = theme === 'desert' ? 'desert' : 'mountain';
    s.dungeonCycle = s.dungeonCycle || { mountain: 1, desert: 1 };
    const cycle = ((Math.floor(Number(s.dungeonCycle[key]) || 0) % DUNGEON_WAVE_CYCLE_LEN) + DUNGEON_WAVE_CYCLE_LEN) % DUNGEON_WAVE_CYCLE_LEN;
    if (key === 'desert') {
      const order = ['static', 'iqA', 'greekB', 'monsterA', 'greekD', 'monsterB'];
      return order[cycle] || 'static';
    }
    const order = ['static', 'iqA', 'greekA', 'monsterA', 'greekC', 'monsterB'];
    return order[cycle] || 'static';
  }

  function getActiveDungeon() {
    return internal.get().activeDungeon || null;
  }

  function saveActiveDungeonForProfile(pid, sessionObj) {
    const activeProfileId = internal.getActiveProfileIdRaw();
    const id = String(pid || activeProfileId);
    const payload = sessionObj ? clone(sessionObj) : null;
    if (id === activeProfileId) {
      const s = internal.get();
      s.activeDungeon = payload;
      internal.save();
    } else {
      const other = internal.loadProfileById(id);
      other.activeDungeon = payload;
      internal.saveProfileById(id, other);
    }
  }

  function saveActiveDungeon(sessionObj) {
    if (sessionObj && sessionObj.profileId) {
      saveActiveDungeonForProfile(sessionObj.profileId, sessionObj);
      return;
    }
    const s = internal.get();
    s.activeDungeon = sessionObj ? clone(sessionObj) : null;
    internal.save();
  }

  function clearActiveDungeon() {
    const s = internal.get();
    s.activeDungeon = null;
    internal.save();
  }

  function ensureMountainProgressSlot(s, grade, stageIndex) {
    const g = Number(grade) === 2 ? 2 : 1;
    const key = String(Math.max(0, Math.floor(Number(stageIndex) || 0)));
    s.mountainProgress = s.mountainProgress || { 1: {}, 2: {} };
    s.mountainProgress[g] = s.mountainProgress[g] || {};
    if (!s.mountainProgress[g][key]) s.mountainProgress[g][key] = makeDefaultStageProgress();
    else s.mountainProgress[g][key] = sanitizeStageProgress(s.mountainProgress[g][key]);
    return s.mountainProgress[g][key];
  }

  function getMountainProgress(grade, stageIndex) {
    const s = internal.get();
    const g = Number(grade) === 2 ? 2 : (s.grade === 2 ? 2 : 1);
    const key = String(Math.max(0, Math.floor(Number(stageIndex) || 0)));
    const map = (s.mountainProgress && s.mountainProgress[g]) || {};
    return sanitizeStageProgress(map[key]);
  }

  function getDailyMountainClears() {
    const s = internal.get();
    const today = getTodayDateStr();
    if (!s.dailyMountainClears || s.dailyMountainClears.date !== today) {
      s.dailyMountainClears = { date: today, count: 0 };
    }
    return { date: today, count: Math.max(0, Math.floor(Number(s.dailyMountainClears.count) || 0)) };
  }

  function getUnlockedMountainStageCount(grade) {
    const s = internal.get();
    const g = Number(grade) === 2 ? 2 : (s.grade === 2 ? 2 : 1);
    return WorldApp.stages ? WorldApp.stages.getStages(g).length : 1;
  }

  function isMountainStageUnlocked() {
    return true;
  }

  function applyDungeonClear(firstTryCorrect, totalQuestions, stageIndexOverride) {
    const s = internal.get();
    const g = s.grade === 2 ? 2 : 1;
    const total = Math.max(1, Number(totalQuestions) || DUNGEON_QUESTION_COUNT);
    const correct = Math.max(0, Math.min(total, Math.floor(Number(firstTryCorrect) || 0)));
    const stagesList = WorldApp.stages.getStages(g);
    const targetIdx = Math.max(0, Math.min(stagesList.length - 1, stageIndexOverride != null ? Math.floor(Number(stageIndexOverride) || 0) : s.stageIndex));
    const prog = ensureMountainProgressSlot(s, g, targetIdx);
    const ratio = correct / total;

    let stars = 1;
    let tier = 'star1';
    let tierLabel = '끝까지 해냈어!';
    let tierBonusCash = 10;
    let baseBoxes = 1;

    if (correct >= total) {
      stars = 5; tier = 'star5'; tierLabel = '퍼펙트 영웅!'; tierBonusCash = 50; baseBoxes = 2;
    } else if (ratio >= 0.8) {
      stars = 4; tier = 'star4'; tierLabel = '최고의 실력!'; tierBonusCash = 35; baseBoxes = 1;
    } else if (ratio >= 0.6) {
      stars = 3; tier = 'star3'; tierLabel = '멋진 모험가!'; tierBonusCash = 25; baseBoxes = 1;
    } else if (ratio >= 0.4) {
      stars = 2; tier = 'star2'; tierLabel = '씩씩한 도전자!'; tierBonusCash = 15; baseBoxes = 1;
    }

    const daily = getDailyMountainClears();
    const isDailyPeak = daily.count < 3;
    const earnedBoxes = isDailyPeak ? baseBoxes : 0;
    s.dailyMountainClears = { date: daily.date, count: daily.count + 1 };

    const prevBestStars = Math.max(0, Math.min(5, Math.floor(Number(prog.stars) || 0)));
    prog.stars = Math.max(prevBestStars, stars);
    prog.failStreak = 0;
    prog.mastered = prog.stars >= 5;

    s.cash += tierBonusCash;
    s.pendingBoxes += earnedBoxes;
    s.dungeonClears += 1;
    s.totalSolved += total;
    s.dungeonCycle = s.dungeonCycle || { mountain: 1, desert: 1 };
    s.dungeonCycle.mountain = (((Math.floor(Number(s.dungeonCycle.mountain) || 0) + 1) % DUNGEON_WAVE_CYCLE_LEN) + DUNGEON_WAVE_CYCLE_LEN) % DUNGEON_WAVE_CYCLE_LEN;
    s.activeDungeon = null;
    internal.save();

    return {
      outcome: 'clear',
      tier: tier,
      tierLabel: tierLabel,
      stars: stars,
      maxStars: 5,
      bestStars: prog.stars,
      isDailyPeak: isDailyPeak,
      dailyClearCount: s.dailyMountainClears.count,
      unlockedNext: false,
      newlyMastered: false,
      tierBonusCash: tierBonusCash,
      masterBonusCash: 0,
      levelUpBonus: tierBonusCash,
      earnedBoxes: earnedBoxes,
      masterBonusBoxes: 0,
      totalBoxes: earnedBoxes,
      prevStage: WorldApp.stages.getStage(g, targetIdx),
      nextStage: WorldApp.stages.getStage(g, s.stageIndex),
      pendingBoxes: s.pendingBoxes
    };
  }

  function applyTimeAttackResult(grade, stageIndex, elapsedSec, isAllCorrect) {
    const s = internal.get();
    const g = Number(grade) === 2 ? 2 : (s.grade === 2 ? 2 : 1);
    const stagesList = WorldApp.stages.getStages(g);
    const idx = Math.max(0, Math.min(stagesList.length - 1, Math.floor(Number(stageIndex) || 0)));
    const prog = ensureMountainProgressSlot(s, g, idx);
    const prevBest = prog.bestRecordSec;

    if (!isAllCorrect) {
      return { resultType: 'fail', elapsedSec: Math.max(0, Math.round((Number(elapsedSec) || 0) * 100) / 100), prevBest: prevBest, bestRecordSec: prevBest, diffSec: null, cashGain: 0, boxGain: 0, stage: WorldApp.stages.getStage(g, idx), pendingBoxes: s.pendingBoxes };
    }

    const sec = Math.max(0.01, Math.round((Number(elapsedSec) || 0.01) * 100) / 100);
    let resultType = 'normal', cashGain = 0, boxGain = 0, diffSec = null;
    if (prevBest === null) { resultType = 'first'; prog.bestRecordSec = sec; cashGain = 30; }
    else if (sec < prevBest) { resultType = 'record'; diffSec = Math.round((prevBest - sec) * 100) / 100; prog.bestRecordSec = sec; cashGain = 100; boxGain = 1; }
    else if (sec - prevBest <= 1.0) { resultType = 'close'; diffSec = Math.round((sec - prevBest) * 100) / 100; cashGain = 15; }
    else { diffSec = Math.round((sec - prevBest) * 100) / 100; }

    if (cashGain > 0) s.cash += cashGain;
    if (boxGain > 0) s.pendingBoxes += boxGain;
    s.totalSolved += 3;
    internal.save();
    return { resultType: resultType, elapsedSec: sec, prevBest: prevBest, bestRecordSec: prog.bestRecordSec, diffSec: diffSec, cashGain: cashGain, boxGain: boxGain, stage: WorldApp.stages.getStage(g, idx), pendingBoxes: s.pendingBoxes };
  }

  function getDesertSeenIds() {
    const s = internal.get();
    return Array.isArray(s.desertSeenIds) ? s.desertSeenIds.slice() : [];
  }

  function recordDesertSeenIds(ids, resetBeforeAdd) {
    const s = internal.get();
    const base = resetBeforeAdd ? [] : (Array.isArray(s.desertSeenIds) ? s.desertSeenIds : []);
    s.desertSeenIds = uniq(base.concat(ids || []));
    internal.save();
  }

  function applyDesertClear(correctCount, totalQuestions) {
    const s = internal.get();
    const total = Math.max(1, Number(totalQuestions) || DUNGEON_QUESTION_COUNT);
    s.totalSolved += total;
    s.dungeonCycle = s.dungeonCycle || { mountain: 1, desert: 1 };
    s.dungeonCycle.desert = (((Math.floor(Number(s.dungeonCycle.desert) || 0) + 1) % DUNGEON_WAVE_CYCLE_LEN) + DUNGEON_WAVE_CYCLE_LEN) % DUNGEON_WAVE_CYCLE_LEN;
    internal.save();
    return { correctCount: Math.max(0, Number(correctCount) || 0), totalQuestions: total };
  }

  function getDesertConfig(pid) {
    const target = internal.getProfileTarget(pid);
    const localCfg = sanitizeDesertConfig(target.prof.desertConfig);
    let cloudCfg = null;
    try {
      if (global.MathBank && global.MathBank.state && typeof global.MathBank.state.getDesertConfig === 'function') {
        cloudCfg = global.MathBank.state.getDesertConfig(target.id);
      } else if (WorldApp.bankBridge && typeof WorldApp.bankBridge.getDesertConfig === 'function') {
        cloudCfg = WorldApp.bankBridge.getDesertConfig(target.id);
      }
    } catch (_) {}
    if (cloudCfg && typeof cloudCfg === 'object') {
      const cleanCloud = sanitizeDesertConfig(cloudCfg);
      const localTs = String(localCfg.updatedAt || '');
      const cloudTs = String(cleanCloud.updatedAt || '');
      if (cloudTs && cloudTs > localTs) {
        target.prof.desertConfig = cleanCloud;
        target.prof.nonMathDeck = { configSig: '', items: [] };
        internal.commitProfileTarget(target);
        try {
          if (WorldApp.desertBank && typeof WorldApp.desertBank.resetSharedDeck === 'function') {
            WorldApp.desertBank.resetSharedDeck(target.id);
          }
        } catch (_) {}
        return clone(cleanCloud);
      }
    }
    return clone(localCfg);
  }

  function setDesertConfig(pid, cfg) {
    let targetPid = pid;
    let rawCfg = cfg;
    if (pid && typeof pid === 'object' && cfg === undefined) {
      targetPid = WorldApp.state.getActiveProfileId();
      rawCfg = pid;
    }
    const target = internal.getProfileTarget(targetPid);
    const next = sanitizeDesertConfig(rawCfg);
    next.updatedAt = new Date().toISOString();
    target.prof.desertConfig = next;
    target.prof.nonMathDeck = { configSig: '', items: [] };
    internal.commitProfileTarget(target);
    try {
      if (WorldApp.desertBank && typeof WorldApp.desertBank.resetSharedDeck === 'function') {
        WorldApp.desertBank.resetSharedDeck(target.id);
      }
    } catch (_) {}
    try {
      if (WorldApp.bankBridge && typeof WorldApp.bankBridge.saveDesertConfig === 'function') {
        WorldApp.bankBridge.saveDesertConfig(target.id, next);
      } else if (global.MathBank && global.MathBank.state && typeof global.MathBank.state.setDesertConfig === 'function') {
        global.MathBank.state.setDesertConfig(next, target.id);
      }
    } catch (_) {}
    return clone(next);
  }

  function recordWordResult(word, isCorrect, pid) {
    const clean = String(word || '').trim();
    if (!clean) return null;
    const key = clean.toLowerCase();
    const target = internal.getProfileTarget(pid);
    target.prof.wrongWords = sanitizeWrongWords(target.prof.wrongWords);
    const hadEntry = !!target.prof.wrongWords[key];
    let graduated = false;
    if (isCorrect) {
      if (hadEntry) {
        target.prof.wrongWords[key].streak = (Number(target.prof.wrongWords[key].streak) || 0) + 1;
        delete target.prof.wrongWords[key];
        graduated = true;
      }
    } else {
      const prev = target.prof.wrongWords[key] || { word: clean, wrongCount: 0, streak: 0, lastWrongAt: '' };
      target.prof.wrongWords[key] = {
        word: clean,
        wrongCount: (Number(prev.wrongCount) || 0) + 1,
        streak: 0,
        lastWrongAt: new Date().toISOString()
      };
    }
    internal.commitProfileTarget(target);
    return {
      word: clean,
      isCorrect: !!isCorrect,
      graduated: graduated,
      remainingCount: Object.keys(target.prof.wrongWords).length
    };
  }

  function getWrongWords(pid) {
    const target = internal.getProfileTarget(pid);
    const map = sanitizeWrongWords(target.prof.wrongWords);
    return Object.keys(map).map(function (k) { return map[k].word; });
  }

  function getNonMathDeck(pid) {
    const target = internal.getProfileTarget(pid);
    return sanitizeNonMathDeck(target.prof.nonMathDeck);
  }

  function saveNonMathDeck(deckObj, pid) {
    const target = internal.getProfileTarget(pid);
    target.prof.nonMathDeck = sanitizeNonMathDeck(deckObj);
    internal.commitProfileTarget(target);
    return clone(target.prof.nonMathDeck);
  }

  function clearNonMathDeck(pid) {
    const target = internal.getProfileTarget(pid);
    target.prof.nonMathDeck = { configSig: '', items: [] };
    internal.commitProfileTarget(target);
    try {
      if (WorldApp.desertBank && typeof WorldApp.desertBank.resetSharedDeck === 'function') {
        WorldApp.desertBank.resetSharedDeck(target.id);
      }
    } catch (_) {}
    return { configSig: '', items: [] };
  }

  function getGradeStageIndex(grade) {
    const g = Number(grade) === 2 ? 2 : 1;
    const s = internal.get();
    if (s.grade === g) return s.stageIndex;
    return Math.max(0, Number((s.stageIndexByGrade && s.stageIndexByGrade[g]) || 0));
  }

  function setGradeStageIndex(grade, idx) {
    const g = Number(grade) === 2 ? 2 : 1;
    const list = WorldApp.stages.getStages(g);
    const clamped = Math.max(0, Math.min(list.length - 1, Math.floor(Number(idx) || 0)));
    const s = internal.get();
    s.stageIndexByGrade = s.stageIndexByGrade || { 1: 0, 2: 0 };
    s.stageIndexByGrade[g] = clamped;
    if (s.grade === g && s.stageIndex !== clamped) {
      s.stageIndex = clamped;
      s.maxStageIndex = Math.max(s.maxStageIndex, clamped);
      s.activeDungeon = null;
    }
    internal.save();
    return clamped;
  }

  WorldApp._stateDungeons = {
    getDungeonWaveType: getDungeonWaveType,
    getActiveDungeon: getActiveDungeon,
    saveActiveDungeonForProfile: saveActiveDungeonForProfile,
    saveActiveDungeon: saveActiveDungeon,
    clearActiveDungeon: clearActiveDungeon,
    getMountainProgress: getMountainProgress,
    getDailyMountainClears: getDailyMountainClears,
    getUnlockedMountainStageCount: getUnlockedMountainStageCount,
    isMountainStageUnlocked: isMountainStageUnlocked,
    applyDungeonClear: applyDungeonClear,
    applyTimeAttackResult: applyTimeAttackResult,
    getDesertSeenIds: getDesertSeenIds,
    recordDesertSeenIds: recordDesertSeenIds,
    applyDesertClear: applyDesertClear,
    getDesertConfig: getDesertConfig,
    setDesertConfig: setDesertConfig,
    recordWordResult: recordWordResult,
    getWrongWords: getWrongWords,
    getNonMathDeck: getNonMathDeck,
    saveNonMathDeck: saveNonMathDeck,
    clearNonMathDeck: clearNonMathDeck,
    getGradeStageIndex: getGradeStageIndex,
    setGradeStageIndex: setGradeStageIndex
  };
})(window);
