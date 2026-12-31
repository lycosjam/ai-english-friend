/* =========================================================
 * js/state/state-profiles.js · 프로필 목록·저장·MathBank 동기화·스냅샷·스왑 모듈
 * - state.js 직후 로드 (Classic Script IIFE)
 * - WorldApp._stateInternal 인터널 액세서로 단일 소유 클로저와 연동, WorldApp._stateProfiles 공개
 * ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const internal = WorldApp._stateInternal;
  const schemas = WorldApp._stateSchemas;
  const KEYS = internal.KEYS;
  const CONSTANTS = internal.CONSTANTS;

  const clone = schemas.clone;
  const uniq = schemas.uniq;
  const getTodayDateStr = schemas.getTodayDateStr;
  const defaultGradeForProfileId = schemas.defaultGradeForProfileId;
  const sanitizeStageProgress = schemas.sanitizeStageProgress;
  const sanitizeDesertConfig = schemas.sanitizeDesertConfig;
  const sanitizeWrongWords = schemas.sanitizeWrongWords;
  const sanitizeNonMathDeck = schemas.sanitizeNonMathDeck;
  const sanitizePetCare = schemas.sanitizePetCare;
  const sanitizeChristmasGift = schemas.sanitizeChristmasGift;
  const makeDefaultProfile = schemas.makeDefaultProfile;

  const DUNGEON_WAVE_CYCLE_LEN = CONSTANTS.DUNGEON_WAVE_CYCLE_LEN;

  function loadProfilesList() {
    try {
      const raw = global.localStorage.getItem(KEYS.PROFILES_LIST_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.length > 0) {
          return arr.map(function (it, idx) {
            return {
              id: String(it.id || ('p' + (idx + 1))),
              name: String(it.name || ('아이 ' + (idx + 1))).trim() || ('아이 ' + (idx + 1))
            };
          });
        }
      }
    } catch (_) {}
    return [{ id: 'p1', name: '아이 1' }, { id: 'p2', name: '아이 2' }];
  }

  function saveProfilesList() {
    try { global.localStorage.setItem(KEYS.PROFILES_LIST_KEY, JSON.stringify(internal.getProfilesList())); } catch (_) {}
  }

  function loadActiveProfileId() {
    const profilesList = internal.getProfilesList();
    try {
      const saved = global.localStorage.getItem(KEYS.ACTIVE_PROFILE_KEY);
      if (saved && profilesList.some(function (p) { return p.id === saved; })) return saved;
      const legG = global.localStorage.getItem(KEYS.LEGACY_GRADE_KEY);
      if (legG === '2' && profilesList.some(function (p) { return p.id === 'p1'; })) return 'p1';
    } catch (_) {}
    return profilesList[0] ? profilesList[0].id : 'p1';
  }

  function saveProfileById(pid, profObj) {
    try {
      global.localStorage.setItem(internal.getProfileStoreKey(pid), JSON.stringify(profObj));
      global.localStorage.setItem('mathworld_v2_local_mtime_p_' + String(pid || 'p1'), String(Date.now()));
    } catch (_) {}
  }

  function loadProfileById(pid) {
    const profilesList = internal.getProfilesList();
    const meta = profilesList.find(function (m) { return m.id === pid; }) || { id: pid, name: pid === 'p2' ? '아이 2' : '아이 1' };
    const defaultGrade = defaultGradeForProfileId(pid);
    const base = makeDefaultProfile(meta.name, defaultGrade, defaultGrade);
    try {
      let raw = global.localStorage.getItem(internal.getProfileStoreKey(pid));
      if (!raw && (pid === 'p1' || pid === 'p2')) {
        raw = global.localStorage.getItem(KEYS.LEGACY_STORE_PREFIX + (pid === 'p2' ? '1' : '2'));
      }
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === 'object') {
          base.name = meta.name;
          const storedBankGrade = p.bankGrade != null ? Math.max(1, Math.min(3, Number(p.bankGrade) || defaultGrade)) : null;
          base.grade = Number(p.grade) === 2 ? 2 : (Number(p.grade) === 1 ? 1 : defaultGrade);
          base.bankGrade = storedBankGrade || base.grade;
          base.cash = Math.max(0, Math.floor(Number(p.cash) || 0));
          base.stageIndex = Math.max(0, Math.floor(Number(p.stageIndex) || 0));
          base.maxStageIndex = Math.max(base.stageIndex, Math.floor(Number(p.maxStageIndex) || 0));
          base.stageIndexByGrade = {
            1: Math.max(0, Math.floor(Number((p.stageIndexByGrade && p.stageIndexByGrade[1]) != null ? p.stageIndexByGrade[1] : (base.grade === 1 ? base.stageIndex : 0)) || 0)),
            2: Math.max(0, Math.floor(Number((p.stageIndexByGrade && p.stageIndexByGrade[2]) != null ? p.stageIndexByGrade[2] : (base.grade === 2 ? base.stageIndex : 0)) || 0))
          };
          base.stageIndex = base.stageIndexByGrade[base.grade];
          base.dungeonClears = Math.max(0, Math.floor(Number(p.dungeonClears) || 0));
          base.totalSolved = Math.max(0, Math.floor(Number(p.totalSolved) || 0));
          base.pendingBoxes = Math.max(0, Math.floor(Number(p.pendingBoxes) || 0));
          base.cashMissStreak = Math.max(0, Math.min(4, Math.floor(Number(p.cashMissStreak) || 0)));
          base.unlockedHeroes = uniq(['apollo_kid'].concat(p.unlockedHeroes || []));
          base.unlockedItems = uniq(['weapon_wood'].concat(p.unlockedItems || []));
          base.equipped = Object.assign(base.equipped, p.equipped || {});
          base.unequipped = Object.assign(base.unequipped, p.unequipped || {});
          base.settings = Object.assign(base.settings, p.settings || {});
          if (p.activeDungeon && Array.isArray(p.activeDungeon.questions) && p.activeDungeon.questions.length > 0) {
            base.activeDungeon = p.activeDungeon;
          }
          if (p.dungeonCycle && typeof p.dungeonCycle === 'object') {
            base.dungeonCycle = {
              mountain: ((Math.floor(Number(p.dungeonCycle.mountain) || 0) % DUNGEON_WAVE_CYCLE_LEN) + DUNGEON_WAVE_CYCLE_LEN) % DUNGEON_WAVE_CYCLE_LEN,
              desert: ((Math.floor(Number(p.dungeonCycle.desert) || 0) % DUNGEON_WAVE_CYCLE_LEN) + DUNGEON_WAVE_CYCLE_LEN) % DUNGEON_WAVE_CYCLE_LEN
            };
          }
          if (Array.isArray(p.desertSeenIds)) base.desertSeenIds = uniq(p.desertSeenIds);
          if (p.desertConfig && typeof p.desertConfig === 'object') base.desertConfig = sanitizeDesertConfig(p.desertConfig);
          if (p.wrongWords && typeof p.wrongWords === 'object') base.wrongWords = sanitizeWrongWords(p.wrongWords);
          if (p.nonMathDeck && typeof p.nonMathDeck === 'object') base.nonMathDeck = sanitizeNonMathDeck(p.nonMathDeck);
          if (p.arcadeBest && typeof p.arcadeBest === 'object') base.arcadeBest = Object.assign(base.arcadeBest, p.arcadeBest);
          if (p.pokemon && typeof p.pokemon === 'object') {
            const pk = p.pokemon;
            base.pokemon.partnerId = Math.max(1, Math.floor(Number(pk.partnerId) || 25));
            if (pk.cards && typeof pk.cards === 'object') base.pokemon.cards = clone(pk.cards);
            if (!base.pokemon.cards['25']) base.pokemon.cards['25'] = { count: 1, words: ['START'], obtainedAt: Date.now() };
            if (pk.wordCursorByGrade && typeof pk.wordCursorByGrade === 'object') {
              base.pokemon.wordCursorByGrade = {
                1: Math.max(0, Math.floor(Number(pk.wordCursorByGrade[1]) || 0)),
                2: Math.max(0, Math.floor(Number(pk.wordCursorByGrade[2]) || 0))
              };
            }
            if (Array.isArray(pk.masteredWords)) base.pokemon.masteredWords = uniq(pk.masteredWords);
            if (pk.activeCycle && typeof pk.activeCycle === 'object' && pk.activeCycle.word) base.pokemon.activeCycle = clone(pk.activeCycle);
            base.pokemon.care = sanitizePetCare(pk.care);
          }
          if (p.mountainProgress && typeof p.mountainProgress === 'object') {
            [1, 2].forEach(function (gr) {
              const srcMap = p.mountainProgress[gr];
              if (srcMap && typeof srcMap === 'object') {
                Object.keys(srcMap).forEach(function (k) {
                  base.mountainProgress[gr][String(k)] = sanitizeStageProgress(srcMap[k]);
                });
              }
            });
          }
          if (p.dailyMountainClears && typeof p.dailyMountainClears === 'object') {
            const today = getTodayDateStr();
            base.dailyMountainClears = p.dailyMountainClears.date === today
              ? { date: today, count: Math.max(0, Math.floor(Number(p.dailyMountainClears.count) || 0)) }
              : { date: today, count: 0 };
          }
          if (p.christmasGift && typeof p.christmasGift === 'object') {
            base.christmasGift = sanitizeChristmasGift(p.christmasGift);
          }
          base.g2ResetV4Done = !!p.g2ResetV4Done;
        }
      }
    } catch (_) {}

    const g1Max = WorldApp.stages ? WorldApp.stages.getStages(1).length : 1;
    const g2Max = WorldApp.stages ? WorldApp.stages.getStages(2).length : 1;
    base.stageIndexByGrade[1] = Math.max(0, Math.min(g1Max - 1, base.stageIndexByGrade[1]));
    base.stageIndexByGrade[2] = Math.max(0, Math.min(g2Max - 1, base.stageIndexByGrade[2]));
    base.stageIndex = base.stageIndexByGrade[base.grade];
    const curMax = base.grade === 2 ? g2Max : g1Max;
    base.maxStageIndex = Math.max(base.stageIndex, Math.min(curMax - 1, base.maxStageIndex));

    if (!base.g2ResetV4Done) {
      if (base.grade === 2) {
        base.stageIndexByGrade[2] = 0;
        base.stageIndex = 0;
        base.maxStageIndex = 0;
        base.mountainProgress[2] = {};
        if (base.activeDungeon && base.activeDungeon.grade === 2) base.activeDungeon = null;
      }
      base.g2ResetV4Done = true;
      saveProfileById(pid, base);
    }

    if (!base.unlockedHeroes.includes(base.equipped.heroId)) base.equipped.heroId = 'apollo_kid';
    if (base.equipped.weaponId && !base.unlockedItems.includes(base.equipped.weaponId)) base.equipped.weaponId = 'weapon_wood';
    if (base.equipped.helmetId && !base.unlockedItems.includes(base.equipped.helmetId)) base.equipped.helmetId = null;
    if (base.equipped.outfitId && !base.unlockedItems.includes(base.equipped.outfitId)) base.equipped.outfitId = null;
    return base;
  }

  function syncFromMathBank(explicitChildren, opts) {
    opts = opts || {};
    const syncGrades = opts.syncGrades !== false;
    if (!internal.getProfilesList().length) internal.setProfilesList(loadProfilesList());
    let children = Array.isArray(explicitChildren) ? explicitChildren : null;
    if (!children && global.MathBank && global.MathBank.state && typeof global.MathBank.state.getChildren === 'function') {
      children = global.MathBank.state.getChildren();
    }
    if (!Array.isArray(children) || !children.length) return false;

    const nextList = [];
    const seen = {};
    const curActiveId = internal.getActiveProfileIdRaw();
    const curProfile = internal.getProfileRaw();
    children.forEach(function (c, idx) {
      if (!c || c.archived) return;
      const cid = String(c.id || ('p' + (idx + 1)));
      if (seen[cid]) return;
      seen[cid] = true;
      const cname = String(c.name || ('아이 ' + (idx + 1))).trim() || ('아이 ' + (idx + 1));
      const bGrade = Math.max(1, Math.min(3, Number(c.grade || defaultGradeForProfileId(cid))));
      const wGrade = bGrade >= 2 ? 2 : 1;

      nextList.push({ id: cid, name: cname });

      const target = (cid === curActiveId && curProfile) ? curProfile : loadProfileById(cid);
      let dirty = false;
      if (target.name !== cname) {
        target.name = cname;
        dirty = true;
      }
      if (syncGrades) {
        if (target.bankGrade !== bGrade) {
          target.bankGrade = bGrade;
          dirty = true;
        }
        if (target.grade !== wGrade) {
          target.stageIndexByGrade = target.stageIndexByGrade || { 1: 0, 2: 0 };
          target.stageIndexByGrade[target.grade] = target.stageIndex;
          target.grade = wGrade;
          const maxLen = WorldApp.stages ? WorldApp.stages.getStages(wGrade).length : 1;
          target.stageIndex = Math.max(0, Math.min(maxLen - 1, Number(target.stageIndexByGrade[wGrade]) || 0));
          dirty = true;
        }
      }
      if (dirty) {
        saveProfileById(cid, target);
      }
    });

    if (!nextList.length) return false;
    internal.setProfilesList(nextList);
    saveProfilesList();

    if (!nextList.some(function (m) { return m.id === internal.getActiveProfileIdRaw(); })) {
      internal.setActiveProfileIdRaw(nextList[0].id);
      internal.setProfileRaw(loadProfileById(nextList[0].id));
      internal.save();
      internal.sync3DUnequipRuntime();
    } else if (internal.getProfileRaw()) {
      internal.save();
    }
    return true;
  }

  function nextAvailableProfileId() {
    if (!internal.getProfilesList().length) internal.setProfilesList(loadProfilesList());
    const used = {};
    internal.getProfilesList().forEach(function (m) { used[m.id] = true; });
    let n = 1;
    while (used['p' + n]) n++;
    return 'p' + n;
  }

  function addTestProfile(opts) {
    opts = opts || {};
    if (!internal.getProfilesList().length) internal.setProfilesList(loadProfilesList());
    const profilesList = internal.getProfilesList();
    const pid = opts.id || nextAvailableProfileId();
    const idxNum = Number(String(pid).replace(/^\D+/, '')) || (profilesList.length + 1);
    const name = String(opts.name || ('아이 ' + idxNum + ' (테스트)')).trim().slice(0, 12);
    const bg = Math.max(1, Math.min(3, Number(opts.grade || 2)));
    const wGrade = bg >= 2 ? 2 : 1;

    const prof = makeDefaultProfile(name, wGrade, bg);
    prof.cash = Math.max(0, Number(opts.cash != null ? opts.cash : 1000) || 1000);
    saveProfileById(pid, prof);

    if (!profilesList.some(function (m) { return m.id === pid; })) {
      profilesList.push({ id: pid, name: name });
      saveProfilesList();
    }

    try {
      const MB = global.MathBank;
      if (MB && MB.state && typeof MB.state.addChild === 'function') {
        const existing = (MB.state.getChildren ? MB.state.getChildren(true) : []).find(function (c) { return c.id === pid; });
        if (!existing) {
          MB.state.addChild({ id: pid, name: name, grade: bg, avatar: '🧪' });
        }
      }
    } catch (_) {}

    return { id: pid, name: name, grade: wGrade, bankGrade: bg };
  }

  function removeTestProfile(pid) {
    const targetId = String(pid || '');
    if (!targetId || targetId === 'p1' || targetId === 'p2') return false;
    if (!internal.getProfilesList().length) internal.setProfilesList(loadProfilesList());
    const profilesList = internal.getProfilesList();
    const filtered = profilesList.filter(function (m) { return m.id !== targetId; });
    if (filtered.length === profilesList.length) return false;
    internal.setProfilesList(filtered);
    saveProfilesList();
    try { global.localStorage.removeItem(internal.getProfileStoreKey(targetId)); } catch (_) {}
    try { global.localStorage.removeItem('math_world_playground_v1_' + targetId); } catch (_) {}
    try {
      const MB = global.MathBank;
      if (MB && MB.state && typeof MB.state.updateChild === 'function') {
        MB.state.updateChild(targetId, { archived: true });
      }
    } catch (_) {}
    if (internal.getActiveProfileIdRaw() === targetId) {
      const nextId = filtered[0] ? filtered[0].id : 'p1';
      internal.setActiveProfileIdRaw(nextId);
      internal.setProfileRaw(loadProfileById(nextId));
      internal.save();
      internal.sync3DUnequipRuntime();
    }
    return true;
  }

  function pushProfilePatchToMathBank(pid, patch) {
    try {
      const MB = global.MathBank;
      if (!MB || !MB.state || typeof MB.state.updateChild !== 'function') return;
      const existing = (MB.state.getChildren ? MB.state.getChildren(true) : []).find(function (c) { return c.id === pid; });
      if (existing) {
        MB.state.updateChild(pid, patch);
      }
    } catch (_) {}
  }

  function getProfiles() {
    if (!internal.getProfilesList().length) internal.init();
    const profilesList = internal.getProfilesList();
    const activeProfileId = internal.getActiveProfileIdRaw();
    const profile = internal.getProfileRaw();
    return profilesList.map(function (m) {
      const p = m.id === activeProfileId && profile ? profile : loadProfileById(m.id);
      return { id: m.id, name: m.name, grade: p.grade, bankGrade: p.bankGrade || p.grade };
    });
  }

  function switchProfile(pid) {
    const profilesList = internal.getProfilesList();
    if (!profilesList.some(function (m) { return m.id === pid; })) return internal.get();
    if (pid !== internal.getActiveProfileIdRaw()) {
      internal.save();
      internal.setActiveProfileIdRaw(pid);
      internal.setProfileRaw(loadProfileById(pid));
      internal.save();
      internal.sync3DUnequipRuntime();
    }
    return internal.getProfileRaw();
  }

  function reloadActiveProfile() {
    internal.setProfilesList(loadProfilesList());
    const nextProf = loadProfileById(internal.getActiveProfileIdRaw());
    internal.setProfileRaw(nextProf);
    internal.save();
    internal.sync3DUnequipRuntime();
    return nextProf;
  }

  function renameProfile(pid, newName) {
    const cleaned = String(newName || '').trim().slice(0, 12);
    if (!cleaned) return false;
    const profilesList = internal.getProfilesList();
    const meta = profilesList.find(function (m) { return m.id === pid; });
    if (!meta) return false;
    meta.name = cleaned;
    saveProfilesList();
    const profile = internal.getProfileRaw();
    if (pid === internal.getActiveProfileIdRaw() && profile) {
      profile.name = cleaned;
      internal.save();
    } else {
      const other = loadProfileById(pid);
      other.name = cleaned;
      saveProfileById(pid, other);
    }
    pushProfilePatchToMathBank(pid, { name: cleaned });
    return cleaned;
  }

  function getGrade() {
    return internal.get().grade === 2 ? 2 : 1;
  }

  function getBankGrade() {
    const s = internal.get();
    return Math.max(1, Math.min(3, Number(s.bankGrade || s.grade || 1)));
  }

  function setGrade(nextGrade) {
    const s = internal.get();
    const bg = Math.max(1, Math.min(3, Number(nextGrade) || 1));
    const g = bg >= 2 ? 2 : 1;
    s.bankGrade = bg;
    if (g !== s.grade) {
      s.stageIndexByGrade = s.stageIndexByGrade || { 1: 0, 2: 0 };
      s.stageIndexByGrade[s.grade] = s.stageIndex;
      s.grade = g;
      const maxLen = WorldApp.stages ? WorldApp.stages.getStages(g).length : 1;
      s.stageIndex = Math.max(0, Math.min(maxLen - 1, Number(s.stageIndexByGrade[g]) || 0));
      s.activeDungeon = null;
    }
    internal.save();
    pushProfilePatchToMathBank(internal.getActiveProfileIdRaw(), { grade: bg });
    return s;
  }

  function saveSnapshot() {
    internal.save();
    const profilesList = internal.getProfilesList();
    const activeProfileId = internal.getActiveProfileIdRaw();
    const profilesData = {};
    profilesList.forEach(function (m) {
      profilesData[m.id] = m.id === activeProfileId ? clone(internal.get()) : loadProfileById(m.id);
    });
    const snap = { version: 3, savedAt: Date.now(), activeProfileId: activeProfileId, profilesList: clone(profilesList), profilesData: profilesData };
    try { global.localStorage.setItem(KEYS.SNAPSHOT_KEY, JSON.stringify(snap)); } catch (_) {}
    return snap;
  }

  function getSnapshotMeta() {
    try {
      const raw = global.localStorage.getItem(KEYS.SNAPSHOT_KEY);
      if (!raw) return null;
      const snap = JSON.parse(raw);
      return snap && snap.savedAt ? snap : null;
    } catch (_) { return null; }
  }

  function restoreSnapshot() {
    const snap = getSnapshotMeta();
    if (!snap) return false;
    if (snap.version === 3 && Array.isArray(snap.profilesList) && snap.profilesData) {
      const nextList = clone(snap.profilesList);
      internal.setProfilesList(nextList);
      saveProfilesList();
      nextList.forEach(function (m) {
        if (snap.profilesData[m.id]) saveProfileById(m.id, snap.profilesData[m.id]);
      });
      const nextActiveId = snap.activeProfileId || (nextList[0] && nextList[0].id) || 'p1';
      internal.setActiveProfileIdRaw(nextActiveId);
      internal.setProfileRaw(loadProfileById(nextActiveId));
      internal.save();
      internal.sync3DUnequipRuntime();
      return true;
    }
    if (snap.g1 && snap.g2) {
      saveProfileById('p2', snap.g1);
      saveProfileById('p1', snap.g2);
      const nextActiveId = snap.activeGrade === 2 ? 'p1' : 'p2';
      internal.setActiveProfileIdRaw(nextActiveId);
      internal.setProfileRaw(loadProfileById(nextActiveId));
      internal.save();
      internal.sync3DUnequipRuntime();
      return true;
    }
    return false;
  }

  function swapRawLocalStorageKeys(keyA, keyB) {
    try {
      const valA = global.localStorage.getItem(keyA);
      const valB = global.localStorage.getItem(keyB);
      if (valB !== null) global.localStorage.setItem(keyA, valB);
      else global.localStorage.removeItem(keyA);
      if (valA !== null) global.localStorage.setItem(keyB, valA);
      else global.localStorage.removeItem(keyB);
    } catch (_) {}
  }

  function swapProfilesData() {
    internal.save();
    saveSnapshot();

    const p1Before = loadProfileById('p1');
    const p2Before = loadProfileById('p2');

    const nextP1 = clone(p2Before);
    nextP1.name = p1Before.name;
    nextP1.grade = p1Before.grade;
    nextP1.bankGrade = p1Before.bankGrade;

    const nextP2 = clone(p1Before);
    nextP2.name = p2Before.name;
    nextP2.grade = p2Before.grade;
    nextP2.bankGrade = p2Before.bankGrade;

    saveProfileById('p1', nextP1);
    saveProfileById('p2', nextP2);

    swapRawLocalStorageKeys('math_world_playground_v1_p1', 'math_world_playground_v1_p2');
    swapRawLocalStorageKeys('math_world_merge_v1_p1', 'math_world_merge_v1_p2');
    swapRawLocalStorageKeys(KEYS.PLAY_TIME_USED_PREFIX + 'p1', KEYS.PLAY_TIME_USED_PREFIX + 'p2');
    swapRawLocalStorageKeys('mw2_arcade_store_p_p1', 'mw2_arcade_store_p_p2');
    swapRawLocalStorageKeys('mw_desert_daily_words_v1_p1', 'mw_desert_daily_words_v1_p2');

    let activeProfileId = internal.getActiveProfileIdRaw();
    if (activeProfileId === 'p1') activeProfileId = 'p2';
    else if (activeProfileId === 'p2') activeProfileId = 'p1';
    internal.setActiveProfileIdRaw(activeProfileId);

    const nextProf = loadProfileById(activeProfileId);
    internal.setProfileRaw(nextProf);
    internal.save();
    internal.sync3DUnequipRuntime();
    return { activeProfileId: activeProfileId, activeName: nextProf.name, grade: nextProf.grade };
  }

  WorldApp._stateProfiles = {
    loadProfilesList: loadProfilesList,
    saveProfilesList: saveProfilesList,
    loadActiveProfileId: loadActiveProfileId,
    loadProfileById: loadProfileById,
    saveProfileById: saveProfileById,
    syncFromMathBank: syncFromMathBank,
    addTestProfile: addTestProfile,
    removeTestProfile: removeTestProfile,
    pushProfilePatchToMathBank: pushProfilePatchToMathBank,
    getProfiles: getProfiles,
    switchProfile: switchProfile,
    reloadActiveProfile: reloadActiveProfile,
    renameProfile: renameProfile,
    getGrade: getGrade,
    getBankGrade: getBankGrade,
    setGrade: setGrade,
    saveSnapshot: saveSnapshot,
    getSnapshotMeta: getSnapshotMeta,
    restoreSnapshot: restoreSnapshot,
    swapProfilesData: swapProfilesData
  };
})(window);
