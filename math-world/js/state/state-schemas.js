/* =========================================================
 * js/state/state-schemas.js · 상태 스키마·기본값·정규화 순수 헬퍼
 * - pet-config.js 직후, state.js 직전 로드 (Classic Script IIFE)
 * - WorldApp._stateSchemas 공개 (순수 함수 · localStorage 무접근)
 * ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

  const DESERT_QUOTA_KEYS = ['english', 'science', 'society', 'history', 'general', 'nonsense'];
  const DESERT_LEVEL_SUBJECTS = ['science', 'society', 'history', 'general', 'nonsense'];
  const DESERT_WORD_TYPES = ['en_to_ko', 'ko_to_en', 'sentence_blank'];

  function clone(o) {
    return JSON.parse(JSON.stringify(o));
  }

  function uniq(arr) {
    const out = [];
    const seen = {};
    (arr || []).forEach(function (v) {
      if (v && !seen[v]) { seen[v] = true; out.push(v); }
    });
    return out;
  }

  function getTodayDateStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function makeDefaultStageProgress() {
    return { stars: 0, failStreak: 0, mastered: false, bestRecordSec: null };
  }

  function sanitizeStageProgress(raw) {
    const base = makeDefaultStageProgress();
    if (!raw || typeof raw !== 'object') return base;
    base.stars = Math.max(0, Math.min(5, Math.floor(Number(raw.stars) || 0)));
    base.failStreak = 0;
    base.mastered = base.stars >= 5;
    if (raw.bestRecordSec != null && Number.isFinite(Number(raw.bestRecordSec)) && Number(raw.bestRecordSec) > 0) {
      base.bestRecordSec = Math.round(Number(raw.bestRecordSec) * 100) / 100;
    } else {
      base.bestRecordSec = null;
    }
    return base;
  }

  function defaultGradeForProfileId(pid) {
    return String(pid) === 'p2' ? 1 : 2;
  }

  function makeDefaultDesertConfig() {
    return {
      quotas: { english: 6, science: 2, society: 2, history: 2, general: 2, nonsense: 2 },
      levelsBySubject: {
        science: ['1-2학년'],
        society: ['1-2학년'],
        history: ['1-2학년'],
        general: ['1-2학년'],
        nonsense: ['1-2학년']
      },
      englishFilter: {
        phonicsGroups: [],
        topics: [],
        wordTypes: ['en_to_ko', 'ko_to_en', 'sentence_blank'],
        prioritizeWrong: true,
        dailyWordLimit: 5
      },
      updatedAt: ''
    };
  }

  function sanitizeDesertConfig(raw) {
    const base = makeDefaultDesertConfig();
    if (!raw || typeof raw !== 'object') return base;
    if (raw.quotas && typeof raw.quotas === 'object') {
      const qKeys = uniq(DESERT_QUOTA_KEYS.concat(Object.keys(raw.quotas)));
      qKeys.forEach(function (k) {
        if (!k) return;
        if (raw.quotas[k] != null && Number.isFinite(Number(raw.quotas[k]))) {
          base.quotas[k] = Math.max(0, Math.min(16, Math.floor(Number(raw.quotas[k]))));
        }
      });
    }
    if (raw.levelsBySubject && typeof raw.levelsBySubject === 'object') {
      const lKeys = uniq(DESERT_LEVEL_SUBJECTS.concat(Object.keys(raw.levelsBySubject)));
      lKeys.forEach(function (subj) {
        if (!subj || subj === 'english') return;
        const arr = Array.isArray(raw.levelsBySubject[subj])
          ? uniq(raw.levelsBySubject[subj].map(function (v) { return String(v || '').trim(); }).filter(Boolean))
          : [];
        base.levelsBySubject[subj] = arr.length ? arr : ['1-2학년'];
      });
    }
    if (raw.englishFilter && typeof raw.englishFilter === 'object') {
      const ef = raw.englishFilter;
      base.englishFilter.phonicsGroups = Array.isArray(ef.phonicsGroups)
        ? uniq(ef.phonicsGroups.map(function (v) { return String(v || '').trim(); }).filter(Boolean))
        : [];
      base.englishFilter.topics = Array.isArray(ef.topics)
        ? uniq(ef.topics.map(function (v) { return String(v || '').trim(); }).filter(Boolean))
        : [];
      const wt = Array.isArray(ef.wordTypes)
        ? uniq(ef.wordTypes.filter(function (t) { return DESERT_WORD_TYPES.indexOf(t) >= 0; }))
        : [];
      base.englishFilter.wordTypes = wt.length ? wt : DESERT_WORD_TYPES.slice();
      base.englishFilter.prioritizeWrong = ef.prioritizeWrong !== false;
      if (ef.dailyWordLimit != null && Number.isFinite(Number(ef.dailyWordLimit))) {
        base.englishFilter.dailyWordLimit = Math.max(0, Math.min(20, Math.floor(Number(ef.dailyWordLimit))));
      }
    }
    base.updatedAt = raw.updatedAt ? String(raw.updatedAt) : '';
    return base;
  }

  function sanitizeWrongWords(raw) {
    const out = {};
    if (!raw || typeof raw !== 'object') return out;
    Object.keys(raw).forEach(function (k) {
      const it = raw[k];
      if (!it || typeof it !== 'object') return;
      const w = String(it.word || k || '').trim();
      if (!w) return;
      const key = w.toLowerCase();
      out[key] = {
        word: w,
        wrongCount: Math.max(1, Math.floor(Number(it.wrongCount) || 1)),
        streak: Math.max(0, Math.floor(Number(it.streak) || 0)),
        lastWrongAt: it.lastWrongAt ? String(it.lastWrongAt) : ''
      };
    });
    return out;
  }

  function sanitizeNonMathDeck(raw) {
    if (!raw || typeof raw !== 'object') return { configSig: '', items: [] };
    return {
      configSig: raw.configSig ? String(raw.configSig) : '',
      items: Array.isArray(raw.items) ? clone(raw.items) : []
    };
  }

  function makeDefaultPetCare() { return WorldApp.petState.makeDefaultPetCare(); }
  function sanitizePetCare(raw) { return WorldApp.petState.sanitizePetCare(raw); }

  function makeDefaultChristmasGift() {
    return {
      lastClaimDate: '',
      totalClaims: 0
    };
  }

  function sanitizeChristmasGift(raw) {
    const base = makeDefaultChristmasGift();
    if (!raw || typeof raw !== 'object') return base;
    base.lastClaimDate = raw.lastClaimDate ? String(raw.lastClaimDate).trim() : '';
    base.totalClaims = Math.max(0, Math.floor(Number(raw.totalClaims) || 0));
    return base;
  }

  function makeDefaultProfile(name, grade, bankGrade) {
    const bg = Math.max(1, Math.min(3, Number(bankGrade || grade || 1)));
    const g = bg >= 2 ? 2 : 1;
    return {
      version: 5,
      name: String(name || '아이 1'),
      grade: g,
      bankGrade: bg,
      cash: 0,
      stageIndex: 0,
      maxStageIndex: 0,
      stageIndexByGrade: { 1: 0, 2: 0 },
      mountainProgress: { 1: {}, 2: {} },
      dailyMountainClears: { date: getTodayDateStr(), count: 0 },
      g2ResetV4Done: true,
      dungeonClears: 0,
      totalSolved: 0,
      pendingBoxes: 0,
      cashMissStreak: 0,
      unlockedHeroes: ['apollo_kid'],
      unlockedItems: ['weapon_wood'],
      equipped: { heroId: 'apollo_kid', helmetId: null, outfitId: null, weaponId: 'weapon_wood' },
      unequipped: { helmet: false, outfit: false, weapon: false },
      activeDungeon: null,
      dungeonCycle: { mountain: 1, desert: 1 },
      desertSeenIds: [],
      desertConfig: makeDefaultDesertConfig(),
      wrongWords: {},
      nonMathDeck: { configSig: '', items: [] },
      arcadeBest: { smash: 0, parkour: 0, slime: 0, rain: 0, maze: 0 },
      pokemon: {
        partnerId: 25,
        cards: { '25': { count: 1, words: ['START'], obtainedAt: Date.now() } },
        wordCursorByGrade: { 1: 0, 2: 0 },
        masteredWords: [],
        activeCycle: null,
        care: makeDefaultPetCare()
      },
      christmasGift: makeDefaultChristmasGift(),
      settings: { muted: false, autoRead: true, camClose: false }
    };
  }

  WorldApp._stateSchemas = {
    DESERT_QUOTA_KEYS: DESERT_QUOTA_KEYS,
    DESERT_LEVEL_SUBJECTS: DESERT_LEVEL_SUBJECTS,
    DESERT_WORD_TYPES: DESERT_WORD_TYPES,
    clone: clone,
    uniq: uniq,
    getTodayDateStr: getTodayDateStr,
    defaultGradeForProfileId: defaultGradeForProfileId,
    makeDefaultStageProgress: makeDefaultStageProgress,
    sanitizeStageProgress: sanitizeStageProgress,
    makeDefaultDesertConfig: makeDefaultDesertConfig,
    sanitizeDesertConfig: sanitizeDesertConfig,
    sanitizeWrongWords: sanitizeWrongWords,
    sanitizeNonMathDeck: sanitizeNonMathDeck,
    makeDefaultPetCare: makeDefaultPetCare,
    sanitizePetCare: sanitizePetCare,
    makeDefaultChristmasGift: makeDefaultChristmasGift,
    sanitizeChristmasGift: sanitizeChristmasGift,
    makeDefaultProfile: makeDefaultProfile
  };
})(window);
