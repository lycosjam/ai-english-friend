/* =========================================================
   js/state.js · 학습 프로필 · 별 · 차시 진도 · 오답노트 · 인쇄 설정 저장
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  const STORE_KEY = 'mathbank2_state_v1';

  const DEFAULT_STATE = {
    profile: {
      name: '이시율',
      school: '초등 2학년',
      avatar: '🦁'
    },
    stars: 0,
    totalSolved: 0,
    totalCorrect: 0,
    lessonProgress: {}, // lessonId -> { completed: true, bestPct: 100, attempts: 1 }
    wrongNotes: [],     // [{ id, key, fp, unitId, lessonId, level, templateId, drillTopicId, drillStyle, prompt, answer, answerUnit, explanation, addedAt, question }]
    recentRounds: [],   // [{ id, title, seed, unitIds, counts, createdAt }]
    activeSessions: {}, // sessionKey -> { key, kind, title, mode, unitId, lessonId, lessonMode, stepLevel, stepCount, roundSet, idx, total, firstTryCorrect, wrongInSession, firstTryWrong, hintLevel, updatedAt }
    missionCounts: { 1: 5, 2: 3, 3: 0, 4: 0 },   // 오늘미션 기본: 8문제 (개념 5 / 유형 3)
    challengeCounts: { 1: 0, 2: 0, 3: 3, 4: 2 }, // 도전문제 기본: 5문제 (응용 3 / 심화 2)
    unitQuizCounts: { 1: 6, 2: 8, 3: 4, 4: 2 },  // 단원 문제 풀기 기본: 20문제
    printPrefs: {
      includeConcept: true,
      includeAnswers: true,
      explainMode: 'hard', // 'hard' (응용·심화 상세해설) | 'all' (전체 해설)
      showLevelBadge: true,
      roundsCount: 1
    }
  };

  let state = null;

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function sanitizeCounts(raw, fallback) {
    const base = Object.assign({ 1: 0, 2: 0, 3: 0, 4: 0 }, fallback || {});
    if (!raw || typeof raw !== 'object') return base;
    const out = {
      1: Math.max(0, Math.min(30, Math.floor(Number(raw[1]) || 0))),
      2: Math.max(0, Math.min(30, Math.floor(Number(raw[2]) || 0))),
      3: Math.max(0, Math.min(30, Math.floor(Number(raw[3]) || 0))),
      4: Math.max(0, Math.min(30, Math.floor(Number(raw[4]) || 0)))
    };
    return (out[1] + out[2] + out[3] + out[4] > 0) ? out : base;
  }

  function load() {
    try {
      const raw = global.localStorage.getItem(STORE_KEY);
      if (!raw) {
        state = deepClone(DEFAULT_STATE);
        return state;
      }
      const parsed = JSON.parse(raw);
      state = Object.assign(deepClone(DEFAULT_STATE), parsed || {});
      state.profile = Object.assign(deepClone(DEFAULT_STATE.profile), state.profile || {});
      state.printPrefs = Object.assign(deepClone(DEFAULT_STATE.printPrefs), state.printPrefs || {});
      state.missionCounts = sanitizeCounts(state.missionCounts, DEFAULT_STATE.missionCounts);
      state.challengeCounts = sanitizeCounts(state.challengeCounts, DEFAULT_STATE.challengeCounts);
      state.unitQuizCounts = sanitizeCounts(state.unitQuizCounts, DEFAULT_STATE.unitQuizCounts);
      if (!Array.isArray(state.wrongNotes)) state.wrongNotes = [];
      if (!Array.isArray(state.recentRounds)) state.recentRounds = [];
      if (!state.lessonProgress || typeof state.lessonProgress !== 'object') state.lessonProgress = {};
      if (!state.activeSessions || typeof state.activeSessions !== 'object') state.activeSessions = {};
      return state;
    } catch (_) {
      state = deepClone(DEFAULT_STATE);
      return state;
    }
  }

  function save() {
    try {
      global.localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function get() {
    if (!state) load();
    return state;
  }

  function updateProfile(patch) {
    const s = get();
    Object.assign(s.profile, patch || {});
    save();
  }

  function updatePrintPrefs(patch) {
    const s = get();
    Object.assign(s.printPrefs, patch || {});
    save();
  }

  function updateMissionCounts(counts) {
    const s = get();
    s.missionCounts = sanitizeCounts(counts, DEFAULT_STATE.missionCounts);
    save();
    return s.missionCounts;
  }

  function updateChallengeCounts(counts) {
    const s = get();
    s.challengeCounts = sanitizeCounts(counts, DEFAULT_STATE.challengeCounts);
    save();
    return s.challengeCounts;
  }

  function updateUnitQuizCounts(counts) {
    const s = get();
    s.unitQuizCounts = sanitizeCounts(counts, DEFAULT_STATE.unitQuizCounts);
    save();
    return s.unitQuizCounts;
  }

  function recordAnswer(isCorrect, wrongItem) {
    const s = get();
    s.totalSolved += 1;
    if (isCorrect) {
      s.totalCorrect += 1;
      s.stars += 1;
    } else if (wrongItem) {
      const key = wrongItem.fp || (wrongItem.templateId + ':' + wrongItem.prompt);
      const exists = s.wrongNotes.findIndex(function (w) { return w.key === key; });
      const entry = {
        id: 'wn_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        key: key,
        fp: wrongItem.fp || key,
        unitId: wrongItem.unitId || '',
        lessonId: wrongItem.lessonId || '',
        level: wrongItem.level || 1,
        templateId: wrongItem.templateId || '',
        drillTopicId: wrongItem.drillTopicId || '',
        drillStyle: wrongItem.drillStyle || 'horiz',
        prompt: wrongItem.prompt || '',
        answer: wrongItem.answer,
        answerUnit: wrongItem.answerUnit || '',
        explanation: wrongItem.explanation || '',
        question: wrongItem,
        addedAt: new Date().toISOString()
      };
      if (exists >= 0) {
        s.wrongNotes[exists] = entry;
      } else {
        s.wrongNotes.unshift(entry);
        if (s.wrongNotes.length > 80) s.wrongNotes = s.wrongNotes.slice(0, 80);
      }
    }
    save();
  }

  function removeWrongNote(idOrKey) {
    const s = get();
    s.wrongNotes = s.wrongNotes.filter(function (w) {
      return w.id !== idOrKey && w.key !== idOrKey && w.fp !== idOrKey;
    });
    save();
  }

  function clearWrongNotes() {
    const s = get();
    s.wrongNotes = [];
    save();
  }

  function markLessonComplete(lessonId, pct) {
    const s = get();
    const prev = s.lessonProgress[lessonId];
    const isNew = !prev || !prev.completed;
    s.lessonProgress[lessonId] = {
      completed: true,
      bestPct: Math.max(pct || 0, prev ? (prev.bestPct || 0) : 0),
      attempts: (prev ? (prev.attempts || 0) : 0) + 1,
      updatedAt: new Date().toISOString()
    };
    if (isNew) s.stars += 5;
    save();
    return isNew;
  }

  function addRecentRound(meta) {
    const s = get();
    s.recentRounds.unshift(Object.assign({ createdAt: new Date().toISOString() }, meta));
    if (s.recentRounds.length > 12) s.recentRounds = s.recentRounds.slice(0, 12);
    save();
  }

  /* ===================== 풀이 중 자동 임시저장 · 이어풀기 세션 관리 ===================== */
  function saveSession(key, data) {
    if (!key) return;
    const s = get();
    if (!s.activeSessions || typeof s.activeSessions !== 'object') s.activeSessions = {};
    const qs = data && data.roundSet && data.roundSet.questions;
    const total = Array.isArray(qs) ? qs.length : 0;
    const idx = Math.max(0, Number(data && data.idx) || 0);
    if (!data || !total || idx >= total) {
      delete s.activeSessions[key];
      save();
      return;
    }
    s.activeSessions[key] = Object.assign({}, data, {
      key: key,
      idx: idx,
      total: total,
      updatedAt: new Date().toISOString()
    });
    const keys = Object.keys(s.activeSessions);
    if (keys.length > 10) {
      keys.sort(function (a, b) {
        return String(s.activeSessions[b].updatedAt || '').localeCompare(String(s.activeSessions[a].updatedAt || ''));
      });
      keys.slice(10).forEach(function (oldK) { delete s.activeSessions[oldK]; });
    }
    save();
  }

  function getSession(key) {
    if (!key) return null;
    const s = get();
    const item = s.activeSessions && s.activeSessions[key];
    if (!item || !item.roundSet || !Array.isArray(item.roundSet.questions) || !item.roundSet.questions.length) {
      return null;
    }
    if (item.idx >= item.roundSet.questions.length) return null;
    return item;
  }

  function clearSession(key) {
    if (!key) return;
    const s = get();
    if (s.activeSessions && s.activeSessions[key]) {
      delete s.activeSessions[key];
      save();
    }
  }

  function getLatestSession(filterFn) {
    const s = get();
    const map = s.activeSessions || {};
    const list = Object.keys(map).map(function (k) { return map[k]; }).filter(function (item) {
      if (!item || !item.roundSet || !Array.isArray(item.roundSet.questions) || !item.roundSet.questions.length) return false;
      if (item.idx >= item.roundSet.questions.length) return false;
      if (item.idx <= 0 && !item.firstTryWrong && !item.hintLevel) return false;
      return filterFn ? !!filterFn(item) : true;
    });
    if (!list.length) return null;
    list.sort(function (a, b) {
      return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
    });
    return list[0];
  }

  function getLessonSession(lessonId) {
    return getLatestSession(function (item) {
      return item.kind === 'lesson' && item.lessonId === lessonId;
    });
  }

  function exportJSON() {
    return JSON.stringify(get(), null, 2);
  }

  function importJSON(str) {
    const parsed = JSON.parse(str);
    if (!parsed || typeof parsed !== 'object') throw new Error('올바른 백업 파일이 아닙니다.');
    state = Object.assign(deepClone(DEFAULT_STATE), parsed);
    save();
    return state;
  }

  load();

  MathBank.state = {
    get: get,
    save: save,
    updateProfile: updateProfile,
    updatePrintPrefs: updatePrintPrefs,
    updateMissionCounts: updateMissionCounts,
    updateChallengeCounts: updateChallengeCounts,
    updateUnitQuizCounts: updateUnitQuizCounts,
    recordAnswer: recordAnswer,
    removeWrongNote: removeWrongNote,
    clearWrongNotes: clearWrongNotes,
    markLessonComplete: markLessonComplete,
    addRecentRound: addRecentRound,
    saveSession: saveSession,
    getSession: getSession,
    clearSession: clearSession,
    getLatestSession: getLatestSession,
    getLessonSession: getLessonSession,
    exportJSON: exportJSON,
    importJSON: importJSON
  };
})(window);
