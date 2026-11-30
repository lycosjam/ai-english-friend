/* =========================================================
   js/state.js · 다중 프로필 로컬 저장소 · 매일 출석 · 펫 진화
   ========================================================= */
(function (global) {
  'use strict';
  const SemApp = (global.SemApp = global.SemApp || {});

  const STORAGE_KEY = 'sem_tamheom_2_1_v1';

  const AVATARS = ['🐶', '🐱', '🦊', '🐻', '🐰', '🤖', '🐼', '🦁'];

  const PET_SPECIES = {
    dragon: {
      id: 'dragon',
      name: '꼬마용',
      color: '#10B981',
      accent: '#F59E0B',
      stages: ['신비한 용 알', '아기 꼬마용', '불꽃 어린이용', '하늘 수호용', '전설의 별빛용']
    },
    bunny: {
      id: 'bunny',
      name: '별토끼',
      color: '#EC4899',
      accent: '#FDE047',
      stages: ['반짝 토끼 알', '아기 솜토끼', '깡총 달토끼', '은하수 토끼', '전설의 별빛토끼']
    },
    robocat: {
      id: 'robocat',
      name: '로봇냥이',
      color: '#3B82F6',
      accent: '#38BDF8',
      stages: ['캡슐 코어', '미니 냥봇', '터보 냥봇', '하이퍼 냥봇', '전설의 우주냥봇']
    }
  };

  const PET_ACCESSORIES = [
    { id: 'crown', name: '별 왕관', emoji: '👑', cost: 20 },
    { id: 'hat', name: '탐험 모자', emoji: '🤠', cost: 20 },
    { id: 'necklace', name: '별 목걸이', emoji: '⭐', cost: 25 },
    { id: 'goggles', name: '탐험 고글', emoji: '🥽', cost: 20 },
    { id: 'ribbon', name: '핑크 리본', emoji: '🎀', cost: 15 }
  ];

  const STAGE_XP = [0, 30, 80, 160, 280]; // 5단계 진화 경험치 기준

  function getTodayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function getPrevDateKey(dateKey) {
    const parts = dateKey.split('-').map(Number);
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    d.setDate(d.getDate() - 1);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function createProfile(name, avatar, petSpeciesId) {
    return {
      id: 'p_' + Date.now() + '_' + Math.floor(Math.random() * 10000),
      name: (name || '탐험가').trim().slice(0, 12),
      avatar: avatar || AVATARS[0],
      createdAt: getTodayKey(),
      stars: 20, // 시작 환영 별
      totalSolved: 0,
      totalCorrect: 0,
      currentUnitId: 'u3-1', // 기본 추천 단원: 3단원 받아올림 덧셈
      daily: {}, // { 'YYYY-MM-DD': { lab: bool, practice: bool, battle: bool, stamped: bool, solved: num } }
      streak: 0,
      bestStreak: 0,
      claimedMilestones: [], // [3, 7, 14]
      unitStats: {}, // { unitId: { solved: 0, correct: 0, labDone: false } }
      unitStages: {}, // { unitId: [bool, bool, bool, bool, bool] } 5단계 모험 진행
      preferredStrategy: {}, // { unitId: strategyLabel }
      wrongNotes: [], // [{ id, unitId, type, prompt, expr, answer, hint, date }]
      examHistory: [], // [{ id, examId, title, score, correct, total, date, details }]
      monstersDefeated: [], // monster IDs
      battleBestScore: 0,
      pet: {
        species: PET_SPECIES[petSpeciesId] ? petSpeciesId : 'dragon',
        nickname: (PET_SPECIES[petSpeciesId] || PET_SPECIES.dragon).name,
        xp: 0,
        happiness: 80,
        ownedItems: [],
        equippedItem: null
      }
    };
  }

  function getPetStage(xp) {
    let stage = 0;
    for (let i = 0; i < STAGE_XP.length; i++) {
      if (xp >= STAGE_XP[i]) stage = i;
    }
    return stage;
  }

  function defaultStore() {
    return {
      version: 2,
      activeProfileId: null,
      muted: false,
      ttsEnabled: true,
      autoAdvance: true,
      focusedProblemType: 'mixed',
      profiles: []
    };
  }

  let data = defaultStore();
  let listeners = [];

  function migrateProfile(p) {
    if (!p.unitStages) p.unitStages = {};
    if (!p.preferredStrategy) p.preferredStrategy = {};
    if (!p.unitStats) p.unitStats = {};
    if (!p.wrongNotes) p.wrongNotes = [];
    if (!p.examHistory) p.examHistory = [];
    if (!p.monstersDefeated) p.monstersDefeated = [];
    if (!p.claimedMilestones) p.claimedMilestones = [];
    return p;
  }

  function load() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.profiles)) {
          data = Object.assign(defaultStore(), parsed);
          data.profiles = data.profiles.map(migrateProfile);
        }
      }
    } catch (_) {
      data = defaultStore();
    }
    if (SemApp.sound) {
      SemApp.sound.setMuted(!!data.muted);
    }
    if (SemApp.speech) {
      SemApp.speech.setEnabled(data.ttsEnabled !== false);
    }
  }

  function save() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {
      // ignore quota errors
    }
    listeners.forEach(function (fn) {
      try { fn(data); } catch (_) {}
    });
  }

  function getActiveProfile() {
    if (!data.profiles.length) return null;
    const found = data.profiles.find(function (p) { return p.id === data.activeProfileId; });
    return found || data.profiles[0];
  }

  function ensureToday(profile) {
    const key = getTodayKey();
    if (!profile.daily[key]) {
      profile.daily[key] = { lab: false, practice: false, battle: false, stamped: false, solved: 0 };
    }
    return { key: key, rec: profile.daily[key] };
  }

  function recalcStreak(profile) {
    const today = getTodayKey();
    let streak = 0;
    let cursor = today;
    if (!profile.daily[cursor] || !profile.daily[cursor].stamped) {
      cursor = getPrevDateKey(today);
    }
    while (profile.daily[cursor] && profile.daily[cursor].stamped) {
      streak++;
      cursor = getPrevDateKey(cursor);
    }
    profile.streak = streak;
    if (streak > (profile.bestStreak || 0)) profile.bestStreak = streak;
  }

  load();

  SemApp.state = {
    STORAGE_KEY: STORAGE_KEY,
    AVATARS: AVATARS,
    PET_SPECIES: PET_SPECIES,
    PET_ACCESSORIES: PET_ACCESSORIES,
    STAGE_XP: STAGE_XP,
    getTodayKey: getTodayKey,
    getPetStage: getPetStage,

    subscribe: function (fn) {
      listeners.push(fn);
      return function () {
        listeners = listeners.filter(function (l) { return l !== fn; });
      };
    },

    getData: function () { return data; },
    getProfiles: function () { return data.profiles; },
    getActiveProfile: getActiveProfile,

    addProfile: function (name, avatar, petSpeciesId) {
      const p = createProfile(name, avatar, petSpeciesId);
      data.profiles.push(p);
      data.activeProfileId = p.id;
      save();
      return p;
    },

    switchProfile: function (id) {
      if (data.profiles.some(function (p) { return p.id === id; })) {
        data.activeProfileId = id;
        save();
        return true;
      }
      return false;
    },

    deleteProfile: function (id) {
      data.profiles = data.profiles.filter(function (p) { return p.id !== id; });
      if (data.activeProfileId === id) {
        data.activeProfileId = data.profiles.length ? data.profiles[0].id : null;
      }
      save();
    },

    setMuted: function (m) {
      data.muted = !!m;
      if (SemApp.sound) SemApp.sound.setMuted(data.muted);
      if (data.muted && SemApp.speech) SemApp.speech.stop();
      save();
    },

    isTtsEnabled: function () {
      return data.ttsEnabled !== false;
    },

    setTtsEnabled: function (v) {
      data.ttsEnabled = !!v;
      if (SemApp.speech) SemApp.speech.setEnabled(data.ttsEnabled);
      save();
    },

    isAutoAdvance: function () {
      return data.autoAdvance !== false;
    },

    setAutoAdvance: function (v) {
      data.autoAdvance = !!v;
      save();
    },

    getFocusedProblemType: function () {
      return data.focusedProblemType || 'mixed';
    },

    setFocusedProblemType: function (t) {
      data.focusedProblemType = t || 'mixed';
      save();
    },

    getUnitStages: function (unitId) {
      const p = getActiveProfile();
      if (!p) return [false, false, false, false, false];
      if (!p.unitStages) p.unitStages = {};
      if (!Array.isArray(p.unitStages[unitId])) {
        p.unitStages[unitId] = [false, false, false, false, false];
      }
      return p.unitStages[unitId];
    },

    completeStage: function (unitId, stageIndex, bonusStars) {
      const p = getActiveProfile();
      if (!p) return { newlyStamped: false, starsEarned: 0 };
      if (!p.unitStages) p.unitStages = {};
      if (!Array.isArray(p.unitStages[unitId])) {
        p.unitStages[unitId] = [false, false, false, false, false];
      }
      if (stageIndex >= 0 && stageIndex < 5) {
        p.unitStages[unitId][stageIndex] = true;
      }
      const dailyStep = stageIndex === 0 ? 'lab' : (stageIndex === 4 ? 'battle' : 'practice');
      return this.completeDailyStep(dailyStep, unitId, bonusStars || 10);
    },

    setPreferredStrategy: function (unitId, label) {
      const p = getActiveProfile();
      if (!p) return;
      if (!p.preferredStrategy) p.preferredStrategy = {};
      p.preferredStrategy[unitId] = label;
      save();
    },

    setCurrentUnit: function (unitId) {
      const p = getActiveProfile();
      if (!p) return;
      p.currentUnitId = unitId;
      save();
    },

    getTodayStatus: function () {
      const p = getActiveProfile();
      if (!p) return { lab: false, practice: false, battle: false, stamped: false, solved: 0 };
      const key = getTodayKey();
      return p.daily[key] || { lab: false, practice: false, battle: false, stamped: false, solved: 0 };
    },

    recordAnswer: function (unitId, isCorrect, problemSnapshot) {
      const p = getActiveProfile();
      if (!p) return;
      p.totalSolved = (p.totalSolved || 0) + 1;
      if (isCorrect) p.totalCorrect = (p.totalCorrect || 0) + 1;

      if (!p.unitStats[unitId]) {
        p.unitStats[unitId] = { solved: 0, correct: 0, labDone: false };
      }
      p.unitStats[unitId].solved += 1;
      if (isCorrect) p.unitStats[unitId].correct += 1;

      const today = ensureToday(p);
      today.rec.solved += 1;

      if (!isCorrect && problemSnapshot) {
        const exists = p.wrongNotes.some(function (w) { return w.signature === problemSnapshot.signature; });
        if (!exists) {
          p.wrongNotes.unshift(Object.assign({ date: today.key }, problemSnapshot));
          if (p.wrongNotes.length > 40) p.wrongNotes.pop();
        }
      } else if (isCorrect && problemSnapshot && problemSnapshot.fromWrongNoteId) {
        p.wrongNotes = p.wrongNotes.filter(function (w) { return w.id !== problemSnapshot.fromWrongNoteId; });
      }
      save();
    },

    completeDailyStep: function (stepName, unitId, bonusStars) {
      const p = getActiveProfile();
      if (!p) return { newlyStamped: false, starsEarned: 0 };
      const today = ensureToday(p);
      if (stepName === 'lab') {
        today.rec.lab = true;
        if (unitId) {
          if (!p.unitStats[unitId]) p.unitStats[unitId] = { solved: 0, correct: 0, labDone: false };
          p.unitStats[unitId].labDone = true;
        }
      } else if (stepName === 'practice') {
        today.rec.practice = true;
      } else if (stepName === 'battle') {
        today.rec.battle = true;
      }

      let earned = bonusStars || 0;
      let newlyStamped = false;
      // 3단계 중 2개 이상 완료하거나 모두 완료 시 출석 도장 (아이 동기부여!)
      const doneCount = (today.rec.lab ? 1 : 0) + (today.rec.practice ? 1 : 0) + (today.rec.battle ? 1 : 0);
      if (!today.rec.stamped && doneCount >= 2) {
        today.rec.stamped = true;
        newlyStamped = true;
        earned += 15;
        recalcStreak(p);
      }
      p.stars = (p.stars || 0) + earned;
      save();
      return { newlyStamped: newlyStamped, starsEarned: earned, doneCount: doneCount };
    },

    addStars: function (amount) {
      const p = getActiveProfile();
      if (!p) return;
      p.stars = Math.max(0, (p.stars || 0) + amount);
      save();
    },

    recordBattleWin: function (score, monsterIds) {
      const p = getActiveProfile();
      if (!p) return;
      if (score > (p.battleBestScore || 0)) p.battleBestScore = score;
      (monsterIds || []).forEach(function (mid) {
        if (p.monstersDefeated.indexOf(mid) === -1) p.monstersDefeated.push(mid);
      });
      save();
    },

    recordExamResult: function (record) {
      const p = getActiveProfile();
      if (!p || !record) return null;
      if (!p.examHistory) p.examHistory = [];
      const entry = {
        id: 'ex_' + Date.now() + '_' + Math.floor(Math.random() * 999),
        examId: record.examId,
        title: record.title,
        score: record.score,
        correct: record.correct,
        total: record.total,
        date: getTodayKey(),
        details: (record.details || []).slice(0, 20)
      };
      p.examHistory.unshift(entry);
      if (p.examHistory.length > 20) p.examHistory.pop();
      save();
      return entry;
    },

    getExamHistory: function () {
      const p = getActiveProfile();
      return (p && Array.isArray(p.examHistory)) ? p.examHistory : [];
    },

    interactPet: function (actionType) {
      const p = getActiveProfile();
      if (!p) return { ok: false, reason: 'no-profile' };
      const cost = actionType === 'feed' ? 8 : 5;
      const xpGain = actionType === 'feed' ? 18 : 12;
      if (p.stars < cost) return { ok: false, reason: 'no-stars', cost: cost };
      const prevStage = getPetStage(p.pet.xp);
      p.stars -= cost;
      p.pet.xp += xpGain;
      p.pet.happiness = Math.min(100, (p.pet.happiness || 70) + 15);
      const nextStage = getPetStage(p.pet.xp);
      save();
      return { ok: true, evolved: nextStage > prevStage, stage: nextStage, xpGain: xpGain };
    },

    buyOrEquipItem: function (itemId) {
      const p = getActiveProfile();
      if (!p) return { ok: false };
      const item = PET_ACCESSORIES.find(function (it) { return it.id === itemId; });
      if (!item) return { ok: false };
      if (p.pet.ownedItems.indexOf(itemId) === -1) {
        if (p.stars < item.cost) return { ok: false, reason: 'no-stars' };
        p.stars -= item.cost;
        p.pet.ownedItems.push(itemId);
        p.pet.equippedItem = itemId;
        save();
        return { ok: true, bought: true };
      } else {
        p.pet.equippedItem = (p.pet.equippedItem === itemId) ? null : itemId;
        save();
        return { ok: true, bought: false, equipped: p.pet.equippedItem === itemId };
      }
    },

    claimMilestone: function (days) {
      const p = getActiveProfile();
      if (!p) return { ok: false };
      if (p.bestStreak < days || p.claimedMilestones.indexOf(days) !== -1) return { ok: false };
      const reward = days === 3 ? 20 : days === 7 ? 45 : 80;
      p.claimedMilestones.push(days);
      p.stars += reward;
      save();
      return { ok: true, reward: reward };
    },

    exportJSON: function () {
      return JSON.stringify(data, null, 2);
    },

    importJSON: function (jsonStr) {
      try {
        const parsed = JSON.parse(jsonStr);
        if (!parsed || !Array.isArray(parsed.profiles)) return false;
        data = Object.assign(defaultStore(), parsed);
        save();
        return true;
      } catch (_) {
        return false;
      }
    },

    // For automated testing
    _resetForTest: function () {
      data = defaultStore();
      save();
    }
  };
})(window);
