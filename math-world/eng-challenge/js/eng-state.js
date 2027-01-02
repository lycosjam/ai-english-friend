/* =========================================================
 * math-world/eng-challenge/js/eng-state.js
 * 프로필별 로컬 상태 · 부모 학습단계/파닉스 설정 · 3모드 커리큘럼 진도
 * ========================================================= */
(function (global) {
  'use strict';
  const EngApp = (global.EngApp = global.EngApp || {});
  const STORE_KEY = 'mw_eng_challenge_v2';

  const DEFAULT_STUDY_STEPS = {
    listen: true,       // 1) 소리·그림·뜻 인지
    phonicsMatch: true, // 2) 핵심 음가 빈칸 터치 맞추기 (기본)
    trace: false,       // 3) 핵심 음가 따라쓰기 (부모 옵션)
    blockBuild: true,   // 4) 전체 단어 글자 블록 완성 (기본)
    qwertyBuild: false  // 5) 전체 단어 쿼티 키보드 완성 (부모 옵션)
  };

  const DEFAULT_STATE = {
    activeProfile: 'p1',
    profiles: {
      p1: {
        name: '아이 1',
        sheetRole: 'first',
        coins: 20,
        hearts: 5,
        currentPackId: '',
        currentPack: 1,
        curriculumMode: 'topic',
        curriculumGroupId: 't1',
        curriculumTopicStage: '',
        traceMode: 'letter',
        progress: {},
        wrongWords: [],
        favWords: []
      },
      p2: {
        name: '아이 2',
        sheetRole: 'second',
        coins: 20,
        hearts: 5,
        currentPackId: '',
        currentPack: 1,
        curriculumMode: 'topic',
        curriculumGroupId: 't1',
        curriculumTopicStage: '',
        traceMode: 'letter',
        progress: {},
        child2Done: [],
        wrongWords: [],
        favWords: []
      }
    },
    sheetConfig: {
      csvUrl: '',
      ttsRate: 0.85,
      ttsEngine: 'device',        // 'device' (기기 Google TTS 기본 · 즉시 재생) | 'live' (Google Live TTS)
      phonicsDifficulty: 'basic', // 'basic' | 'advanced'
      phonicsMaxBlanks: 2,        // 2 (1~2개 기본) | 1 (핵심 음가 1개만 노출)
      longWordChunkBuild: true,   // 긴 단어·복합어 덩어리 블록 조립
      quickReviewMode: false,     // 부모 빠른 문제 검수 모드 (무음 · 전 스테이지 해금)
      child2AllowAllModes: false, // 아이 2 기본은 음가 하나씩 전용 화면으로 고정
      studySteps: Object.assign({}, DEFAULT_STUDY_STEPS)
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

  function normalizeStudySteps(raw) {
    const out = Object.assign({}, DEFAULT_STUDY_STEPS, raw && typeof raw === 'object' ? raw : {});
    out.listen = !!out.listen;
    out.phonicsMatch = !!out.phonicsMatch;
    out.trace = !!out.trace;
    out.blockBuild = !!out.blockBuild;
    out.qwertyBuild = !!out.qwertyBuild;
    // 최소 1개 단계는 항상 켜져 있어야 함
    if (!out.listen && !out.phonicsMatch && !out.trace && !out.blockBuild && !out.qwertyBuild) {
      out.phonicsMatch = true;
    }
    return out;
  }

  function load() {
    try {
      const raw = JSON.parse(global.localStorage.getItem(STORE_KEY) || 'null');
      if (raw && typeof raw === 'object' && raw.profiles) {
        state = Object.assign(clone(DEFAULT_STATE), raw);
        state.sheetConfig = Object.assign(clone(DEFAULT_STATE.sheetConfig), raw.sheetConfig || {});
        state.sheetConfig.studySteps = normalizeStudySteps(state.sheetConfig.studySteps);
        state.sheetConfig.phonicsDifficulty = state.sheetConfig.phonicsDifficulty === 'advanced' ? 'advanced' : 'basic';
        state.sheetConfig.phonicsMaxBlanks = Number(state.sheetConfig.phonicsMaxBlanks) === 1 ? 1 : 2;
        state.sheetConfig.ttsEngine = state.sheetConfig.ttsEngine === 'live' ? 'live' : 'device';
        state.sheetConfig.longWordChunkBuild = state.sheetConfig.longWordChunkBuild !== false;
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

  function resolvePackObj(packOrNo) {
    if (packOrNo && typeof packOrNo === 'object') return packOrNo;
    if (typeof packOrNo === 'string' && packOrNo.indexOf('::') >= 0 && EngApp.data && EngApp.data.getPackById) {
      return EngApp.data.getPackById(packOrNo);
    }
    if (EngApp.data && EngApp.data.getPackByNo) {
      return EngApp.data.getPackByNo(packOrNo);
    }
    return null;
  }

  function resolvePackKey(packOrNo) {
    const obj = resolvePackObj(packOrNo);
    if (obj && obj.packId) return obj.packId;
    return String(packOrNo || '1');
  }

  function getPackProg(packOrNo) {
    const p = getProfile();
    const key = resolvePackKey(packOrNo);
    if (!p.progress[key]) {
      p.progress[key] = { doneStages: [], midClaimed: false, finalClaimed: false };
    }
    const pr = p.progress[key];
    if (Array.isArray(pr.doneStages)) {
      pr.doneStages = pr.doneStages.filter(function (x) { return x >= 0 && x < 4; });
    } else {
      pr.doneStages = [];
    }
    return pr;
  }

  // 모든 주제/파닉스/개별음가 그룹의 1번 PACK은 자유 진입, 그룹 내 다음 PACK은 순차 해금
  // (부모 빠른 검수 모드 ON일 때는 모든 PACK/스테이지 즉시 해금)
  function isPackUnlocked(packOrNo) {
    if (isQuickReviewMode()) return true;
    const pack = resolvePackObj(packOrNo);
    if (!pack) return Number(packOrNo) <= 1;
    if ((Number(pack.localNo) || 1) <= 1) return true;
    const prevId = pack.mode + '::' + pack.groupId + '::' + (pack.localNo - 1);
    const prev = getPackProg(prevId);
    return prev.doneStages.length >= 4 || prev.finalClaimed;
  }

  function isQuickReviewMode() {
    const s = getState();
    return !!(s.sheetConfig && s.sheetConfig.quickReviewMode);
  }

  function setQuickReviewMode(flag) {
    const s = getState();
    s.sheetConfig.quickReviewMode = !!flag;
    save();
    return s.sheetConfig.quickReviewMode;
  }

  function getNextStageIdx(packOrNo) {
    const prog = getPackProg(packOrNo);
    for (let i = 0; i < 4; i++) {
      if (prog.doneStages.indexOf(i) < 0) return i;
    }
    return 4;
  }

  function markStageDone(packOrNo, stageIdx) {
    const pack = resolvePackObj(packOrNo);
    const prog = getPackProg(pack || packOrNo);
    if (prog.doneStages.indexOf(stageIdx) < 0) {
      prog.doneStages.push(stageIdx);
      prog.doneStages.sort(function (a, b) { return a - b; });
    }
    const p = getProfile();
    if (pack) {
      p.currentPackId = pack.packId;
      p.currentPack = pack.packNo;
    }
    save();
  }

  function claimChest(packOrNo, chestKey, reward) {
    const pack = resolvePackObj(packOrNo);
    const prog = getPackProg(pack || packOrNo);
    const p = getProfile();
    if (chestKey === 'mid') {
      if (prog.doneStages.length < 3 || prog.midClaimed) return false;
      prog.midClaimed = true;
    } else {
      if (prog.doneStages.length < 4 || prog.finalClaimed) return false;
      prog.finalClaimed = true;
      if (pack && EngApp.data && EngApp.data.getPackById) {
        const nextId = pack.mode + '::' + pack.groupId + '::' + (pack.localNo + 1);
        const nextPack = EngApp.data.getPackById(nextId);
        if (nextPack) {
          p.currentPackId = nextPack.packId;
          p.currentPack = nextPack.packNo;
        }
      }
    }
    p.coins = (Number(p.coins) || 0) + (Number(reward) || 0);
    save();
    return true;
  }

  function setCurriculumSelection(mode, groupId, topicStage) {
    const p = getProfile();
    if (mode === 'topic' || mode === 'phonics' || mode === 'phoneme44') {
      p.curriculumMode = mode;
    }
    if (typeof groupId === 'string') {
      p.curriculumGroupId = groupId;
    }
    if (typeof topicStage === 'string') {
      p.curriculumTopicStage = topicStage;
    }
    save();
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

  function getStudySteps() {
    const sc = getState().sheetConfig || {};
    return normalizeStudySteps(sc.studySteps);
  }

  function getPhonicsOptions() {
    const sc = getState().sheetConfig || {};
    return {
      difficulty: sc.phonicsDifficulty === 'advanced' ? 'advanced' : 'basic',
      maxBlanks: Number(sc.phonicsMaxBlanks) === 1 ? 1 : 2
    };
  }

  function getTtsEngine() {
    const sc = getState().sheetConfig || {};
    return sc.ttsEngine === 'live' ? 'live' : 'device';
  }

  function isLongWordChunkBuildEnabled() {
    const sc = getState().sheetConfig || {};
    return sc.longWordChunkBuild !== false;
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
      if (patch.sheetConfig.studySteps) {
        s.sheetConfig.studySteps = normalizeStudySteps(patch.sheetConfig.studySteps);
      }
      s.sheetConfig.phonicsDifficulty = s.sheetConfig.phonicsDifficulty === 'advanced' ? 'advanced' : 'basic';
      s.sheetConfig.phonicsMaxBlanks = Number(s.sheetConfig.phonicsMaxBlanks) === 1 ? 1 : 2;
      if (typeof patch.sheetConfig.ttsEngine === 'string') {
        s.sheetConfig.ttsEngine = patch.sheetConfig.ttsEngine === 'live' ? 'live' : 'device';
      }
      if (typeof patch.sheetConfig.longWordChunkBuild === 'boolean') {
        s.sheetConfig.longWordChunkBuild = patch.sheetConfig.longWordChunkBuild;
      }
    }
    save();
  }

  function resetCurrentProgress() {
    const p = getProfile();
    p.coins = 20;
    p.hearts = 5;
    p.currentPackId = '';
    p.currentPack = 1;
    p.progress = {};
    p.wrongWords = [];
    save();
  }

  function speakEn(text) {
    if (!text) return;
    if (EngApp.audioSeq && EngApp.audioSeq.playWordOnce) {
      EngApp.audioSeq.playWordOnce(String(text));
      return;
    }
    if (!('speechSynthesis' in global)) return;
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
    toastTimer = setTimeout(function () { el.className = 'eng-toast'; }, 2400);
  }

  load();

  EngApp.state = {
    esc: esc,
    DEFAULT_STUDY_STEPS: DEFAULT_STUDY_STEPS,
    getState: getState,
    getProfile: getProfile,
    getPackProg: getPackProg,
    isPackUnlocked: isPackUnlocked,
    getNextStageIdx: getNextStageIdx,
    markStageDone: markStageDone,
    claimChest: claimChest,
    setCurriculumSelection: setCurriculumSelection,
    toggleFav: toggleFav,
    isFav: isFav,
    addWrongWord: addWrongWord,
    removeWrongWord: removeWrongWord,
    addCoins: addCoins,
    getTraceMode: getTraceMode,
    setTraceMode: setTraceMode,
    getStudySteps: getStudySteps,
    getPhonicsOptions: getPhonicsOptions,
    getTtsEngine: getTtsEngine,
    isLongWordChunkBuildEnabled: isLongWordChunkBuildEnabled,
    isQuickReviewMode: isQuickReviewMode,
    setQuickReviewMode: setQuickReviewMode,
    setProfileKey: setProfileKey,
    updateSettings: updateSettings,
    resetCurrentProgress: resetCurrentProgress,
    speakEn: speakEn,
    showToast: showToast,
    save: save
  };
})(window);
