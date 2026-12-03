/* =========================================================
   math-myth-1/js/myth-g1-state.js
   1학년용 기본 상태(1-1-u1, 헤라클레스 시작 영웅) 및 최종 보스(1-2-u6) 보정
   ========================================================= */
(function (global) {
  'use strict';
  const MythRPG = (global.MythRPG = global.MythRPG || {});
  const st = MythRPG.state;
  if (!st) return;

  st.STORE_KEY = 'math_bank_1_myth_rpg_v1';

  function hasSavedState() {
    try {
      return !!global.localStorage.getItem('math_bank_1_myth_rpg_v1');
    } catch (_) {
      return false;
    }
  }

  function normalizeG1State(forceFreshHero) {
    const s = st.get();
    if (!s) return s;
    let changed = false;

    // 1) 단원/차시 기본값 보정 (2학년 ID -> 1학년 1단원)
    if (!s.progress || typeof s.progress.unit !== 'string' || s.progress.unit.indexOf('1-') !== 0) {
      s.progress.semester = '1-1';
      s.progress.unit = '1-1-u1';
      s.progress.lesson = '1-1-u1-l1';
      s.progress.dailyStars = st.getLessonStars('1-1-u1-l1');
      changed = true;
    }

    // 2) 시작 영웅 = 헤라클레스 (heracles) 보장
    const heroes = s.collection.unlockedHeroes || [];
    if (forceFreshHero) {
      s.collection.unlockedHeroes = ['heracles'];
      s.equipped.heroId = 'heracles';
      changed = true;
    } else {
      const onlyApollo = heroes.length === 1 && heroes[0] === 'apollo_kid';
      if (onlyApollo) {
        s.collection.unlockedHeroes = ['heracles'];
        if (s.equipped.heroId === 'apollo_kid') {
          s.equipped.heroId = 'heracles';
        }
        changed = true;
      } else if (heroes.indexOf('heracles') < 0) {
        s.collection.unlockedHeroes = ['heracles'].concat(heroes);
        changed = true;
      }
      if (!s.equipped.heroId || (s.collection.unlockedHeroes.indexOf(s.equipped.heroId) < 0)) {
        s.equipped.heroId = 'heracles';
        changed = true;
      }
    }

    if (changed) st.save();
    return s;
  }

  // 최초 로드 시 저장된 1학년 상태가 없으면 fresh hero(heracles)로 초기화
  normalizeG1State(!hasSavedState());

  const origResetAll = st.resetAll;
  st.resetAll = function () {
    origResetAll();
    return normalizeG1State(true);
  };

  const origImportJSON = st.importJSON;
  st.importJSON = function (str) {
    origImportJSON(str);
    return normalizeG1State(false);
  };

  const origCompleteDailyMission = st.completeDailyMission;
  st.completeDailyMission = function (unitId, lessonId, missionInfo) {
    const res = origCompleteDailyMission(unitId, lessonId, missionInfo);
    if (res) {
      res.isFinalBoss = !!(res.isBoss && res.brokeThrough && unitId === '1-2-u6');
    }
    return res;
  };
})(window);
