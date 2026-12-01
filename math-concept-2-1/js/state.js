/* =========================================================
   js/state.js · 프로필 · 차시별 4단계 진도(개념/체험/확인/응용) · 오답노트 · 백업
   ========================================================= */
(function (global) {
  'use strict';
  const MathApp = (global.MathApp = global.MathApp || {});

  const STORAGE_KEY = 'gaenyeom_tamheom_2_1_v1';
  const AVATARS = ['🐣', '🦊', '🐰', '🐼', '🦁', '🐸', '🦖', '🚀'];

  function todayKey() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function makeProfile(name, avatar) {
    return {
      id: 'p_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      name: name || '탐험가',
      avatar: avatar || AVATARS[0],
      stars: 0,
      totalSolved: 0,
      totalCorrect: 0,
      currentLessonId: 'u1-l1',
      lessonProgress: {}, // { [lessonId]: { concept: bool, check: bool, apply: bool, checkBest: 0, applyBest: 0 } }
      wrongNotes: [],
      lastVisit: todayKey(),
      streak: 1
    };
  }

  function defaultData() {
    const first = makeProfile('우리 아이', '🐣');
    return {
      activeProfileId: first.id,
      profiles: [first],
      settings: {
        ttsEnabled: true,
        muted: false
      }
    };
  }

  let data = null;

  function load() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
          data = parsed;
          if (!data.settings) data.settings = { ttsEnabled: true, muted: false };
          return;
        }
      }
    } catch (_) {}
    data = defaultData();
    save();
  }

  function save() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {}
  }

  function getActiveProfile() {
    if (!data) load();
    let p = data.profiles.find(function (x) { return x.id === data.activeProfileId; });
    if (!p) {
      p = data.profiles[0];
      data.activeProfileId = p.id;
    }
    return p;
  }

  function getLessonProgress(lessonId) {
    const p = getActiveProfile();
    if (!p.lessonProgress) p.lessonProgress = {};
    if (!p.lessonProgress[lessonId]) {
      p.lessonProgress[lessonId] = { concept: false, lab: false, check: false, apply: false, checkBest: 0, applyBest: 0 };
    } else if (typeof p.lessonProgress[lessonId].lab === 'undefined') {
      p.lessonProgress[lessonId].lab = false;
    }
    return p.lessonProgress[lessonId];
  }

  function markStepComplete(lessonId, stepKey, scorePct) {
    const p = getActiveProfile();
    const prog = getLessonProgress(lessonId);
    const wasDone = !!prog[stepKey];
    prog[stepKey] = true;
    if (stepKey === 'check' && typeof scorePct === 'number') {
      prog.checkBest = Math.max(prog.checkBest || 0, scorePct);
    }
    if (stepKey === 'apply' && typeof scorePct === 'number') {
      prog.applyBest = Math.max(prog.applyBest || 0, scorePct);
    }
    if (!wasDone) {
      p.stars = (p.stars || 0) + (stepKey === 'apply' ? 3 : stepKey === 'check' ? 2 : 1);
    }
    save();
    return !wasDone;
  }

  function recordAnswer(isCorrect, wrongItem) {
    const p = getActiveProfile();
    p.totalSolved = (p.totalSolved || 0) + 1;
    if (isCorrect) {
      p.totalCorrect = (p.totalCorrect || 0) + 1;
    } else if (wrongItem) {
      if (!p.wrongNotes) p.wrongNotes = [];
      const exists = p.wrongNotes.find(function (w) { return w.qid === wrongItem.qid; });
      if (!exists) {
        p.wrongNotes.unshift(Object.assign({ date: todayKey() }, wrongItem));
        if (p.wrongNotes.length > 40) p.wrongNotes.length = 40;
      }
    }
    save();
  }

  function removeWrongNote(qid) {
    const p = getActiveProfile();
    if (!p.wrongNotes) return;
    p.wrongNotes = p.wrongNotes.filter(function (w) { return w.qid !== qid; });
    save();
  }

  load();

  MathApp.state = {
    AVATARS: AVATARS,
    getTodayKey: todayKey,
    getProfiles: function () { return data.profiles; },
    getActiveProfile: getActiveProfile,
    addProfile: function (name, avatar) {
      const p = makeProfile(name, avatar);
      data.profiles.push(p);
      data.activeProfileId = p.id;
      save();
      return p;
    },
    switchProfile: function (id) {
      if (data.profiles.some(function (x) { return x.id === id; })) {
        data.activeProfileId = id;
        save();
      }
    },
    deleteProfile: function (id) {
      if (data.profiles.length <= 1) return;
      data.profiles = data.profiles.filter(function (x) { return x.id !== id; });
      if (data.activeProfileId === id) data.activeProfileId = data.profiles[0].id;
      save();
    },
    setCurrentLesson: function (lessonId) {
      getActiveProfile().currentLessonId = lessonId;
      save();
    },
    getLessonProgress: getLessonProgress,
    markStepComplete: markStepComplete,
    recordAnswer: recordAnswer,
    removeWrongNote: removeWrongNote,
    isTtsEnabled: function () { return data.settings.ttsEnabled !== false; },
    setTtsEnabled: function (v) {
      data.settings.ttsEnabled = !!v;
      if (MathApp.speech) MathApp.speech.setEnabled(!!v);
      save();
    },
    isMuted: function () { return !!data.settings.muted; },
    setMuted: function (v) {
      data.settings.muted = !!v;
      if (MathApp.sound) MathApp.sound.setMuted(!!v);
      save();
    },
    exportJSON: function () { return JSON.stringify(data, null, 2); },
    importJSON: function (text) {
      try {
        const parsed = JSON.parse(text);
        if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
          data = parsed;
          save();
          return true;
        }
      } catch (_) {}
      return false;
    }
  };
})(window);
