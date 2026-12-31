/* =========================================================
 * js/state.js · 올림포스 3D 수학 월드 전용 상태 관리 퍼사드 (기존 올림푸스 게임과 100% 독립)
 * - 내부 클로저(_profiles, _activeProfileId, _state) 단일 소유권 유지
 * - 하위 모듈(js/state/*, js/pet-care/*)과 WorldApp._stateInternal / WorldApp.state 연동
 * - math-bank 아이 프로필(p1=2학년, p2=1학년 · 이름/학년/목록) 자동 동기화 연동
 * - 산·사막 던전 6주기 몬스터 순환(바위 + 아이큐 군단 + 그리스 신화 2군단 + 기존 2군단) 지원
 * - 포켓몬 야외 놀이터 전용 잠금 키(mathworld_v2_playground_unlocked, 기본 잠금) 관리
 * ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const schemas = WorldApp._stateSchemas || {};

  const LEGACY_GRADE_KEY = 'mathworld_v2_active_grade';
  const LEGACY_STORE_PREFIX = 'mathworld_v2_profile_g';
  const PROFILES_LIST_KEY = 'mathworld_v2_profiles_list';
  const ACTIVE_PROFILE_KEY = 'mathworld_v2_active_profile';
  const PROFILE_PREFIX = 'mathworld_v2_profile_p_';
  const SNAPSHOT_KEY = 'mathworld_v2_saved_snapshot';
  const PLAYGROUND_UNLOCK_KEY = 'mathworld_v2_playground_unlocked';
  const EN_TTS_RATE_KEY = 'mathworld_v2_en_tts_rate';
  const PLAY_LIMIT_MIN_KEY = 'mathworld_v2_play_limit_min';
  const PLAY_TIME_USED_PREFIX = 'mathworld_v2_play_used_p_';
  const CHRISTMAS_MODE_KEY = 'mathworld_v2_christmas_mode';
  const CHRISTMAS_END_DATE = '2026-12-25';

  const DUNGEON_QUESTION_COUNT = 10;
  const CASH_PER_QUESTION = 5;
  const LEVEL_UP_BONUS_CASH = 25;
  const DUNGEON_WAVE_CYCLE_LEN = 6;

  const RARITY_ECONOMY = {
    common: { id: 'common', label: '일반', price: 100, hits: 6, attack: 1, itemWeight: 20, color: '#22C55E', bg: '#DCFCE7' },
    rare: { id: 'rare', label: '희귀', price: 300, hits: 4, attack: 2, itemWeight: 10, color: '#3B82F6', bg: '#DBEAFE' },
    epic: { id: 'epic', label: '영웅', price: 700, hits: 2, attack: 3, itemWeight: 4, color: '#9333EA', bg: '#F3E8FF' },
    legendary: { id: 'legendary', label: '전설', price: 1500, hits: 1, attack: 5, itemWeight: 1, color: '#F59E0B', bg: '#FEF3C7' }
  };

  const PET_CARE_BALANCE = (WorldApp.petConfig && WorldApp.petConfig.PET_CARE_BALANCE) || {};

  // 단일 소유 내부 클로저 상태
  let _profiles = [];
  let _activeProfileId = 'p1';
  let _state = null;

  function getTodayDateStr() {
    return schemas.getTodayDateStr();
  }

  function getProfileStoreKey(pid) {
    return PROFILE_PREFIX + String(pid || 'p1');
  }

  function init() {
    _profiles = WorldApp._stateProfiles.loadProfilesList();
    _activeProfileId = WorldApp._stateProfiles.loadActiveProfileId();
    _state = WorldApp._stateProfiles.loadProfileById(_activeProfileId);
    WorldApp._stateProfiles.syncFromMathBank();
    WorldApp._stateProfiles.saveProfilesList();
    save();
    WorldApp._stateEconomy.sync3DUnequipRuntime();
    return _state;
  }

  function save() {
    if (!_state) return;
    try {
      global.localStorage.setItem(ACTIVE_PROFILE_KEY, String(_activeProfileId));
      WorldApp._stateProfiles.saveProfileById(_activeProfileId, _state);
    } catch (_) {}
  }

  function get() {
    if (!_state) init();
    return _state;
  }

  function getActiveProfileId() {
    if (!_state) init();
    return _activeProfileId;
  }

  function getProfileName() {
    return get().name || '아이 1';
  }

  function getProfileTarget(pid) {
    const id = String(pid || getActiveProfileId());
    const isActive = id === _activeProfileId;
    return {
      id: id,
      isActive: isActive,
      prof: isActive ? get() : WorldApp._stateProfiles.loadProfileById(id)
    };
  }

  function commitProfileTarget(target) {
    if (target.isActive) save();
    else WorldApp._stateProfiles.saveProfileById(target.id, target.prof);
  }

  function updateSettings(patch) {
    const s = get();
    Object.assign(s.settings, patch || {});
    save();
    return s.settings;
  }

  // 하위 모듈(state-profiles, state-economy-equip, state-dungeons, state-modes-events) 전용 인터널 액세서
  WorldApp._stateInternal = {
    KEYS: {
      LEGACY_GRADE_KEY: LEGACY_GRADE_KEY,
      LEGACY_STORE_PREFIX: LEGACY_STORE_PREFIX,
      PROFILES_LIST_KEY: PROFILES_LIST_KEY,
      ACTIVE_PROFILE_KEY: ACTIVE_PROFILE_KEY,
      PROFILE_PREFIX: PROFILE_PREFIX,
      SNAPSHOT_KEY: SNAPSHOT_KEY,
      PLAYGROUND_UNLOCK_KEY: PLAYGROUND_UNLOCK_KEY,
      EN_TTS_RATE_KEY: EN_TTS_RATE_KEY,
      PLAY_LIMIT_MIN_KEY: PLAY_LIMIT_MIN_KEY,
      PLAY_TIME_USED_PREFIX: PLAY_TIME_USED_PREFIX,
      CHRISTMAS_MODE_KEY: CHRISTMAS_MODE_KEY
    },
    CONSTANTS: {
      DUNGEON_QUESTION_COUNT: DUNGEON_QUESTION_COUNT,
      CASH_PER_QUESTION: CASH_PER_QUESTION,
      LEVEL_UP_BONUS_CASH: LEVEL_UP_BONUS_CASH,
      DUNGEON_WAVE_CYCLE_LEN: DUNGEON_WAVE_CYCLE_LEN,
      RARITY_ECONOMY: RARITY_ECONOMY,
      CHRISTMAS_END_DATE: CHRISTMAS_END_DATE
    },
    getProfilesList: function () { return _profiles; },
    setProfilesList: function (next) { _profiles = next; },
    getActiveProfileIdRaw: function () { return _activeProfileId; },
    setActiveProfileIdRaw: function (next) { _activeProfileId = next; },
    getProfileRaw: function () { return _state; },
    setProfileRaw: function (next) { _state = next; },
    getProfileStoreKey: getProfileStoreKey,
    getProfileTarget: getProfileTarget,
    commitProfileTarget: commitProfileTarget,
    loadProfileById: function (pid) { return WorldApp._stateProfiles.loadProfileById(pid); },
    saveProfileById: function (pid, profObj) { return WorldApp._stateProfiles.saveProfileById(pid, profObj); },
    sync3DUnequipRuntime: function (overrideEq, overrideUneq) { return WorldApp._stateEconomy.sync3DUnequipRuntime(overrideEq, overrideUneq); },
    init: init,
    get: get,
    save: save
  };

  // --- 프로필 · 동기화 · 스냅샷 위임 ---
  function syncFromMathBank(explicitChildren, opts) { return WorldApp._stateProfiles.syncFromMathBank(explicitChildren, opts); }
  function getProfiles() { return WorldApp._stateProfiles.getProfiles(); }
  function switchProfile(pid) { return WorldApp._stateProfiles.switchProfile(pid); }
  function reloadActiveProfile() { return WorldApp._stateProfiles.reloadActiveProfile(); }
  function renameProfile(pid, newName) { return WorldApp._stateProfiles.renameProfile(pid, newName); }
  function addTestProfile(opts) { return WorldApp._stateProfiles.addTestProfile(opts); }
  function removeTestProfile(pid) { return WorldApp._stateProfiles.removeTestProfile(pid); }
  function getGrade() { return WorldApp._stateProfiles.getGrade(); }
  function getBankGrade() { return WorldApp._stateProfiles.getBankGrade(); }
  function setGrade(nextGrade) { return WorldApp._stateProfiles.setGrade(nextGrade); }
  function saveSnapshot() { return WorldApp._stateProfiles.saveSnapshot(); }
  function getSnapshotMeta() { return WorldApp._stateProfiles.getSnapshotMeta(); }
  function restoreSnapshot() { return WorldApp._stateProfiles.restoreSnapshot(); }
  function swapProfilesData() { return WorldApp._stateProfiles.swapProfilesData(); }

  // --- 경제 · 장비 · 보상 상자 위임 ---
  function getRarityInfo(rarity) { return WorldApp._stateEconomy.getRarityInfo(rarity); }
  function getItemPrice(rarity) { return WorldApp._stateEconomy.getItemPrice(rarity); }
  function getWeaponHitsByRarity(rarity) { return WorldApp._stateEconomy.getWeaponHitsByRarity(rarity); }
  function getWeaponMiningHits() { return WorldApp._stateEconomy.getWeaponMiningHits(); }
  function getWeaponAttackByRarity(rarity) { return WorldApp._stateEconomy.getWeaponAttackByRarity(rarity); }
  function getWeaponAttackPower() { return WorldApp._stateEconomy.getWeaponAttackPower(); }
  function calcQuestionCash(customAmount) { return WorldApp._stateEconomy.calcQuestionCash(customAmount); }
  function addCash(amount) { return WorldApp._stateEconomy.addCash(amount); }
  function spendCash(amount) { return WorldApp._stateEconomy.spendCash(amount); }
  function getOwnedWeapons() { return WorldApp._stateEconomy.getOwnedWeapons(); }
  function buyEntry(kind, id) { return WorldApp._stateEconomy.buyEntry(kind, id); }
  function equip(slot, id) { return WorldApp._stateEconomy.equip(slot, id); }
  function toggleUnequip(slot) { return WorldApp._stateEconomy.toggleUnequip(slot); }
  function sync3DUnequipRuntime(overrideEq, overrideUneq) { return WorldApp._stateEconomy.sync3DUnequipRuntime(overrideEq, overrideUneq); }
  function openRewardBox() { return WorldApp._stateEconomy.openRewardBox(); }
  function unlockAllEquipment() { return WorldApp._stateEconomy.unlockAllEquipment(); }
  function resetEquipmentOnly() { return WorldApp._stateEconomy.resetEquipmentOnly(); }

  // --- 던전 · 스테이지 · 사막 출제/오답/덱 위임 ---
  function getDungeonWaveType(theme) { return WorldApp._stateDungeons.getDungeonWaveType(theme); }
  function getActiveDungeon() { return WorldApp._stateDungeons.getActiveDungeon(); }
  function saveActiveDungeon(sessionObj) { return WorldApp._stateDungeons.saveActiveDungeon(sessionObj); }
  function saveActiveDungeonForProfile(pid, sessionObj) { return WorldApp._stateDungeons.saveActiveDungeonForProfile(pid, sessionObj); }
  function clearActiveDungeon() { return WorldApp._stateDungeons.clearActiveDungeon(); }
  function getMountainProgress(grade, stageIndex) { return WorldApp._stateDungeons.getMountainProgress(grade, stageIndex); }
  function getDailyMountainClears() { return WorldApp._stateDungeons.getDailyMountainClears(); }
  function getUnlockedMountainStageCount(grade) { return WorldApp._stateDungeons.getUnlockedMountainStageCount(grade); }
  function isMountainStageUnlocked() { return WorldApp._stateDungeons.isMountainStageUnlocked(); }
  function applyDungeonClear(firstTryCorrect, totalQuestions, stageIndexOverride) { return WorldApp._stateDungeons.applyDungeonClear(firstTryCorrect, totalQuestions, stageIndexOverride); }
  function applyTimeAttackResult(grade, stageIndex, elapsedSec, isAllCorrect) { return WorldApp._stateDungeons.applyTimeAttackResult(grade, stageIndex, elapsedSec, isAllCorrect); }
  function getDesertSeenIds() { return WorldApp._stateDungeons.getDesertSeenIds(); }
  function recordDesertSeenIds(ids, resetBeforeAdd) { return WorldApp._stateDungeons.recordDesertSeenIds(ids, resetBeforeAdd); }
  function applyDesertClear(correctCount, totalQuestions) { return WorldApp._stateDungeons.applyDesertClear(correctCount, totalQuestions); }
  function getDesertConfig(pid) { return WorldApp._stateDungeons.getDesertConfig(pid); }
  function setDesertConfig(pid, cfg) { return WorldApp._stateDungeons.setDesertConfig(pid, cfg); }
  function recordWordResult(word, isCorrect, pid) { return WorldApp._stateDungeons.recordWordResult(word, isCorrect, pid); }
  function getWrongWords(pid) { return WorldApp._stateDungeons.getWrongWords(pid); }
  function getNonMathDeck(pid) { return WorldApp._stateDungeons.getNonMathDeck(pid); }
  function saveNonMathDeck(deckObj, pid) { return WorldApp._stateDungeons.saveNonMathDeck(deckObj, pid); }
  function clearNonMathDeck(pid) { return WorldApp._stateDungeons.clearNonMathDeck(pid); }
  function getGradeStageIndex(grade) { return WorldApp._stateDungeons.getGradeStageIndex(grade); }
  function setGradeStageIndex(grade, idx) { return WorldApp._stateDungeons.setGradeStageIndex(grade, idx); }

  // --- 이용시간 · TTS · 아케이드 · 포켓몬 · 크리스마스 위임 ---
  function isPlaygroundUnlocked() { return WorldApp._stateModes.isPlaygroundUnlocked(); }
  function setPlaygroundUnlocked() { return WorldApp._stateModes.setPlaygroundUnlocked(); }
  function isArcadeUnlocked() { return WorldApp._stateModes.isArcadeUnlocked(); }
  function setArcadeUnlocked() { return WorldApp._stateModes.setArcadeUnlocked(); }
  function isPokemonUnlocked() { return WorldApp._stateModes.isPokemonUnlocked(); }
  function setPokemonUnlocked() { return WorldApp._stateModes.setPokemonUnlocked(); }
  function getChristmasMode() { return WorldApp._stateModes.getChristmasMode(); }
  function setChristmasMode(mode) { return WorldApp._stateModes.setChristmasMode(mode); }
  function isChristmasEventActive(dateOverrideStr) { return WorldApp._stateModes.isChristmasEventActive(dateOverrideStr); }
  function getChristmasGiftStatus(pid, dateOverrideStr) { return WorldApp._stateModes.getChristmasGiftStatus(pid, dateOverrideStr); }
  function hasClaimedChristmasGiftToday(pid, dateOverrideStr) { return WorldApp._stateModes.hasClaimedChristmasGiftToday(pid, dateOverrideStr); }
  function resetChristmasGiftToday(pid) { return WorldApp._stateModes.resetChristmasGiftToday(pid); }
  function claimChristmasGiftPack(dateOverrideStr) { return WorldApp._stateModes.claimChristmasGiftPack(dateOverrideStr); }
  function getEnglishTtsRate() { return WorldApp._stateModes.getEnglishTtsRate(); }
  function setEnglishTtsRate(rate) { return WorldApp._stateModes.setEnglishTtsRate(rate); }
  function getPlayLimitMinutes() { return WorldApp._stateModes.getPlayLimitMinutes(); }
  function setPlayLimitMinutes(mins) { return WorldApp._stateModes.setPlayLimitMinutes(mins); }
  function getPlayTimeStatus() { return WorldApp._stateModes.getPlayTimeStatus(); }
  function tickPlayTime(deltaSec) { return WorldApp._stateModes.tickPlayTime(deltaSec); }
  function resetPlayTime() { return WorldApp._stateModes.resetPlayTime(); }
  function recordArcadeResult(gameId, score) { return WorldApp._stateModes.recordArcadeResult(gameId, score); }
  function getPokemonState() { return WorldApp._stateModes.getPokemonState(); }
  function savePokemonCycle(cycleObj) { return WorldApp._stateModes.savePokemonCycle(cycleObj); }
  function clearPokemonCycle() { return WorldApp._stateModes.clearPokemonCycle(); }
  function setPokemonPartner(pokeId) { return WorldApp._stateModes.setPokemonPartner(pokeId); }
  function grantPokemonCard(pokeId, wordText) { return WorldApp._stateModes.grantPokemonCard(pokeId, wordText); }
  function advancePokemonWordCursor(grade, nextIdx) { return WorldApp._stateModes.advancePokemonWordCursor(grade, nextIdx); }

  // --- 포켓몬 돌봄(WorldApp.petState) 위임 ---
  function getPetCareBalance() { return WorldApp.petState.getPetCareBalance(); }
  function getPetCareState() { return WorldApp.petState.getPetCareState(); }
  function petPartner() { return WorldApp.petState.petPartner(); }
  function togglePetFollowMode() { return WorldApp.petState.togglePetFollowMode(); }
  function warmHubEgg(points) { return WorldApp.petState.warmHubEgg(points); }
  function pickNextCuratedEggPokemonId() { return WorldApp.petState.pickNextCuratedEggPokemonId(); }
  function hatchHubEgg(pokemonId) { return WorldApp.petState.hatchHubEgg(pokemonId); }
  function recordQuizAnswerForBerries(count) { return WorldApp.petState.recordQuizAnswerForBerries(count); }
  function grantBerries(normalDelta, goldenDelta) { return WorldApp.petState.grantBerries(normalDelta, goldenDelta); }
  function feedPartnerPet(kind) { return WorldApp.petState.feedPartnerPet(kind); }
  function bathPartnerPet() { return WorldApp.petState.bathPartnerPet(); }
  function buyRainbowCake() { return WorldApp.petState.buyRainbowCake(); }
  function getPetAccessoryCatalog() { return WorldApp.petState.getPetAccessoryCatalog(); }
  function buyPetAccessory(accId) { return WorldApp.petState.buyPetAccessory(accId); }
  function equipPetAccessory(accId, partnerId) { return WorldApp.petState.equipPetAccessory(accId, partnerId); }
  function recordPetFetch() { return WorldApp.petState.recordPetFetch(); }
  function cleanHubPoop(poopId) { return WorldApp.petState.cleanHubPoop(poopId); }
  function evolvePartnerPet() { return WorldApp.petState.evolvePartnerPet(); }
  function setRoamingPets() { return WorldApp.petState.setRoamingPets(); }
  function claimHubTreasure() { return WorldApp.petState.claimHubTreasure(); }

  WorldApp.state = {
    DUNGEON_QUESTION_COUNT, CASH_PER_QUESTION, LEVEL_UP_BONUS_CASH, RARITY_ECONOMY, PET_CARE_BALANCE,
    CHRISTMAS_END_DATE,
    init, get, save, getTodayDateStr, syncFromMathBank, getProfiles, getActiveProfileId, getProfileName, switchProfile, reloadActiveProfile, renameProfile, addTestProfile, removeTestProfile,
    getGrade, getBankGrade, setGrade, getRarityInfo, getItemPrice, getWeaponHitsByRarity, getWeaponMiningHits,
    getWeaponAttackByRarity, getWeaponAttackPower, getDungeonWaveType, calcQuestionCash, addCash, spendCash,
    isPlaygroundUnlocked, setPlaygroundUnlocked, isArcadeUnlocked, setArcadeUnlocked, isPokemonUnlocked, setPokemonUnlocked,
    getChristmasMode, setChristmasMode, isChristmasEventActive, getChristmasGiftStatus, hasClaimedChristmasGiftToday, resetChristmasGiftToday, claimChristmasGiftPack,
    getEnglishTtsRate, setEnglishTtsRate, getPlayLimitMinutes, setPlayLimitMinutes, getPlayTimeStatus,
    tickPlayTime, resetPlayTime, recordArcadeResult, getPokemonState, savePokemonCycle, clearPokemonCycle,
    setPokemonPartner, grantPokemonCard, advancePokemonWordCursor,
    getPetCareBalance, getPetCareState, petPartner, togglePetFollowMode, warmHubEgg, pickNextCuratedEggPokemonId, hatchHubEgg,
    recordQuizAnswerForBerries, grantBerries, feedPartnerPet, bathPartnerPet, buyRainbowCake, cleanHubPoop,
    getPetAccessoryCatalog, buyPetAccessory, equipPetAccessory, recordPetFetch,
    evolvePartnerPet, setRoamingPets, claimHubTreasure,
    getActiveDungeon, saveActiveDungeon,
    saveActiveDungeonForProfile, clearActiveDungeon, getMountainProgress, getDailyMountainClears,
    getUnlockedMountainStageCount, isMountainStageUnlocked, applyDungeonClear, applyTimeAttackResult,
    getDesertSeenIds, recordDesertSeenIds, applyDesertClear,
    getDesertConfig, setDesertConfig, recordWordResult, getWrongWords, getNonMathDeck, saveNonMathDeck, clearNonMathDeck,
    getOwnedWeapons, buyEntry, equip, toggleUnequip,
    sync3DUnequipRuntime, openRewardBox, getGradeStageIndex, setGradeStageIndex, unlockAllEquipment,
    resetEquipmentOnly, saveSnapshot, getSnapshotMeta, restoreSnapshot, swapProfilesData, updateSettings
  };
})(window);
