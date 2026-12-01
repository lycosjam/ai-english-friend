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
    wrongNotes: [],     // [{ id, unitId, lessonId, level, templateId, prompt, answer, unitLabel, explanation, addedAt, question }]
    recentRounds: [],   // [{ id, title, seed, unitIds, counts, createdAt }]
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
      if (!Array.isArray(state.wrongNotes)) state.wrongNotes = [];
      if (!Array.isArray(state.recentRounds)) state.recentRounds = [];
      if (!state.lessonProgress || typeof state.lessonProgress !== 'object') state.lessonProgress = {};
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
        unitId: wrongItem.unitId,
        lessonId: wrongItem.lessonId || '',
        level: wrongItem.level || 1,
        templateId: wrongItem.templateId || '',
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
    recordAnswer: recordAnswer,
    removeWrongNote: removeWrongNote,
    clearWrongNotes: clearWrongNotes,
    markLessonComplete: markLessonComplete,
    addRecentRound: addRecentRound,
    exportJSON: exportJSON,
    importJSON: importJSON
  };
})(window);
