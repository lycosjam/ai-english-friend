/* =========================================================
 * math-world/eng-challenge/js/eng-state.js
 * 프로필별 로컬 상태 · 멀티 가족 구글 시트 설정 · TTS · 공용 유틸
 * ========================================================= */
(function (global) {
  'use strict';
  const EngApp = (global.EngApp = global.EngApp || {});
  const STORE_KEY = 'mw_eng_challenge_v1';

  const DEFAULT_STATE = {
    activeProfile: 'p1',
    profiles: {
      p1: {
        name: '아이 1',
        sheetRole: 'first',
        coins: 20,
        hearts: 5,
        currentPack: 1,
        traceMode: 'letter',
        progress: { '1': { doneStages: [], midClaimed: false, finalClaimed: false } },
        wrongWords: ['the', 'this'],
        favWords: ['boy']
      },
      p2: {
        name: '아이 2',
        sheetRole: 'second',
        coins: 20,
        hearts: 5,
        currentPack: 1,
        traceMode: 'letter',
        progress: { '1': { doneStages: [], midClaimed: false, finalClaimed: false } },
        wrongWords: [],
        favWords: []
      }
    },
    sheetConfig: {
      csvUrl: '',
      webhookUrl: '',
      excludeGraduated: true,
      ttsRate: 0.85
    }
  };

  let state = null;
  let toastTimer = null;

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function load() {
    try {
      const raw = JSON.parse(global.localStorage.getItem(STORE_KEY) || 'null');
      if (raw && typeof raw === 'object' && raw.profiles) {
        state = Object.assign(clone(DEFAULT_STATE), raw);
        state.sheetConfig = Object.assign(clone(DEFAULT_STATE.sheetConfig), raw.sheetConfig || {});
        if (!state.profiles.p1) state.profiles.p1 = clone(DEFAULT_STATE.profiles.p1);
        if (!state.profiles.p2) state.profiles.p2 = clone(DEFAULT_STATE.profiles.p2);
        return state;
      }
    } catch (_) {}
    state = clone(DEFAULT_STATE);
    return state;
  }

  function save() {
    try {
      global.localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function getState() {
    if (!state) load();
    return state;
  }

  function getProfile() {
    const s = getState();
    return s.profiles[s.activeProfile] || s.profiles.p1;
  }

  function getPackProg(packNo) {
    const p = getProfile();
    const key = String(packNo);
    if (!p.progress[key]) {
      p.progress[key] = { doneStages: [], midClaimed: false, finalClaimed: false };
    }
    const pr = p.progress[key];
    if (Array.isArray(pr.doneStages)) {
      pr.doneStages = pr.doneStages.filter(function (x) { return x >= 0 && x < 4; });
    }
    return pr;
  }

  function isPackUnlocked(packNo) {
    const n = Number(packNo);
    if (n <= 1) return true;
    const prev = getPackProg(n - 1);
    return prev.doneStages.length >= 4 || prev.finalClaimed;
  }

  function getNextStageIdx(packNo) {
    const prog = getPackProg(packNo);
    for (let i = 0; i < 4; i++) {
      if (prog.doneStages.indexOf(i) < 0) return i;
    }
    return 4;
  }

  function markStageDone(packNo, stageIdx) {
    const prog = getPackProg(packNo);
    if (prog.doneStages.indexOf(stageIdx) < 0) {
      prog.doneStages.push(stageIdx);
      prog.doneStages.sort(function (a, b) { return a - b; });
    }
    const p = getProfile();
    p.currentPack = Number(packNo);
    save();
  }

  function claimChest(packNo, chestKey, reward) {
    const prog = getPackProg(packNo);
    const p = getProfile();
    if (chestKey === 'mid') {
      if (prog.doneStages.length < 3 || prog.midClaimed) return false;
      prog.midClaimed = true;
    } else {
      if (prog.doneStages.length < 4 || prog.finalClaimed) return false;
      prog.finalClaimed = true;
      const maxPack = (EngApp.data && EngApp.data.PACKS.length) || 1;
      if (Number(packNo) < maxPack) p.currentPack = Number(packNo) + 1;
    }
    p.coins = (Number(p.coins) || 0) + (Number(reward) || 0);
    save();
    return true;
  }

  function toggleFav(word) {
    const p = getProfile();
    const key = String(word || '').trim();
    const idx = p.favWords.indexOf(key);
    let added = false;
    if (idx >= 0) p.favWords.splice(idx, 1);
    else { p.favWords.push(key); added = true; }
    save();
    return added;
  }

  function isFav(word) {
    return getProfile().favWords.indexOf(String(word || '').trim()) >= 0;
  }

  function addWrongWord(word) {
    const p = getProfile();
    const key = String(word || '').trim();
    if (key && p.wrongWords.indexOf(key) < 0) {
      p.wrongWords.push(key);
      save();
    }
  }

  function removeWrongWord(word) {
    const p = getProfile();
    const idx = p.wrongWords.indexOf(String(word || '').trim());
    if (idx >= 0) {
      p.wrongWords.splice(idx, 1);
      save();
    }
  }

  function addCoins(delta) {
    const p = getProfile();
    p.coins = Math.max(0, (Number(p.coins) || 0) + Number(delta || 0));
    save();
  }


  function getTraceMode() {
    const p = getProfile();
    return p.traceMode === 'word' ? 'word' : 'letter';
  }

  function setTraceMode(mode) {
    const p = getProfile();
    p.traceMode = mode === 'word' ? 'word' : 'letter';
    save();
  }

  function setProfileKey(pid) {
    const s = getState();
    if (s.profiles[pid]) {
      s.activeProfile = pid;
      save();
    }
  }

  function updateSettings(patch) {
    const s = getState();
    if (patch.p1Name) s.profiles.p1.name = patch.p1Name;
    if (patch.p2Name) s.profiles.p2.name = patch.p2Name;
    if (patch.activeProfile && s.profiles[patch.activeProfile]) s.activeProfile = patch.activeProfile;
    if (patch.sheetConfig) {
      s.sheetConfig = Object.assign({}, s.sheetConfig, patch.sheetConfig);
    }
    save();
  }

  function resetCurrentProgress() {
    const p = getProfile();
    p.coins = 20;
    p.hearts = 5;
    p.currentPack = 1;
    p.progress = { '1': { doneStages: [], midClaimed: false, finalClaimed: false } };
    p.wrongWords = [];
    save();
  }

  function speakEn(text) {
    if (!('speechSynthesis' in global) || !text) return;
    try {
      const clean = String(text).replace(/\{\{|\}\}|\([^)]*\)/g, '').trim();
      if (!clean) return;
      global.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = 'en-US';
      u.rate = Number(getState().sheetConfig.ttsRate) || 0.85;
      global.speechSynthesis.speak(u);
    } catch (_) {}
  }

  function showToast(msg, kind) {
    const el = document.getElementById('eng-toast');
    if (!el) return;
    clearTimeout(toastTimer);
    el.textContent = msg;
    el.className = 'eng-toast show ' + (kind || '');
    toastTimer = setTimeout(function () { el.className = 'eng-toast'; }, 2200);
  }

  load();

  EngApp.state = {
    esc: esc,
    getState: getState,
    getProfile: getProfile,
    getPackProg: getPackProg,
    isPackUnlocked: isPackUnlocked,
    getNextStageIdx: getNextStageIdx,
    markStageDone: markStageDone,
    claimChest: claimChest,
    toggleFav: toggleFav,
    isFav: isFav,
    addWrongWord: addWrongWord,
    removeWrongWord: removeWrongWord,
    addCoins: addCoins,
    getTraceMode: getTraceMode,
    setTraceMode: setTraceMode,
    setProfileKey: setProfileKey,
    updateSettings: updateSettings,
    resetCurrentProgress: resetCurrentProgress,
    speakEn: speakEn,
    showToast: showToast
  };
})(window);
