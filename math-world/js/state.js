/* =========================================================
 * js/state.js · 올림포스 3D 수학 월드 전용 상태 관리 (기존 올림푸스 게임과 100% 독립)
 * - math-bank 아이 프로필(p1=2학년, p2=1학년 · 이름/학년/목록) 자동 동기화 연동
 * - 산·사막 던전 6주기 몬스터 순환(바위 + 아이큐 군단 + 그리스 신화 2군단 + 기존 2군단) 지원
 * - 포켓몬 야외 놀이터 전용 잠금 키(mathworld_v2_playground_unlocked, 기본 잠금) 관리
 * ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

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

  const PET_CARE_BALANCE = {
    EGG_GOAL_POINTS: 60,
    EGG_MIN_DAYS: 2,
    EGG_DAILY_WARM_CAP: 36,
    EVO_GOAL_STAGE_0: 160,
    EVO_MIN_DAYS_STAGE_0: 3,
    EVO_GOAL_STAGE_1: 320,
    EVO_MIN_DAYS_STAGE_1: 5,
    BOND_LEVEL_GOAL: 250,
    BERRY_HUNGER: 15,
    BERRY_AFFECTION: 6,
    GOLD_BERRY_HUNGER: 30,
    GOLD_BERRY_AFFECTION: 15,
    DAILY_FEED_AFFECTION_CAP: 45,
    PET_AFFECTION: 5,
    DAILY_PET_LIMIT: 3,
    POOP_AFFECTION: 5,
    FEED_POOP_AFFECTION: 1,
    POOP_CASH_REWARD: 5,
    DAILY_POOP_COUNT: 2,
    MAX_HUB_POOPS: 8,
    POOP_HUNGER_DROP: 20,
    HUNGER_DECAY_PER_HOUR: 3.5,
    HUNGER_MIN: 20,
    HUNGER_MAX: 100,
    STARTER_BERRIES: 3,
    QUESTIONS_PER_BERRY: 5,
    EVO_FINAL_CASH_BONUS: 30,
    MAX_ROAMING_PETS: 3,
    TREASURE_DAILY_LIMIT: 2,
    TREASURE_MIN_AFFECTION_RATIO: 0.7,
    TREASURE_CASH_REWARD: 10,
    TREASURE_AFFECTION: 3,
    CURATED_EGG_POOL: [656, 4, 447, 813, 132],
    CURATED_EGG_CHAINS: {
      656: { baseId: 656, chainIds: [656, 657, 658], finalId: 658, isStandalone: false },
      4: { baseId: 4, chainIds: [4, 5, 6], finalId: 6, isStandalone: false },
      447: { baseId: 447, chainIds: [447, 448], finalId: 448, isStandalone: false },
      813: { baseId: 813, chainIds: [813, 814, 815], finalId: 815, isStandalone: false },
      132: { baseId: 132, chainIds: [132], finalId: 132, isStandalone: true }
    }
  };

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

  const DESERT_QUOTA_KEYS = ['english', 'science', 'society', 'history', 'general', 'nonsense'];
  const DESERT_LEVEL_SUBJECTS = ['science', 'society', 'history', 'general', 'nonsense'];
  const DESERT_WORD_TYPES = ['en_to_ko', 'ko_to_en', 'sentence_blank'];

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

  const HUB_POOP_SPOTS = [
    { x: -3.2, z: 5.4 },
    { x: -9.4, z: 4.6 },
    { x: -3.4, z: -6.8 },
    { x: -9.4, z: -4.2 },
    { x: 2.8, z: -7.8 },
    { x: 6.2, z: -3.2 },
    { x: 8.8, z: 4.6 },
    { x: 2.8, z: 7.4 }
  ];

  function makeDefaultPetRecord() {
    return {
      hunger: 80,
      affection: 0,
      bondLevel: 1,
      daysTogether: 1,
      lastDayStr: getTodayDateStr(),
      hatchedAt: 0,
      totalFed: 0,
      lastFedAt: 0
    };
  }

  function sanitizePetRecord(raw) {
    const base = makeDefaultPetRecord();
    if (!raw || typeof raw !== 'object') return base;
    const h = Number(raw.hunger);
    base.hunger = Number.isFinite(h)
      ? Math.max(PET_CARE_BALANCE.HUNGER_MIN, Math.min(PET_CARE_BALANCE.HUNGER_MAX, Math.round(h * 100) / 100))
      : 80;
    base.affection = Math.max(0, Math.floor(Number(raw.affection) || 0));
    base.bondLevel = Math.max(1, Math.floor(Number(raw.bondLevel) || 1));
    base.daysTogether = Math.max(1, Math.floor(Number(raw.daysTogether) || 1));
    base.lastDayStr = raw.lastDayStr ? String(raw.lastDayStr) : getTodayDateStr();
    base.hatchedAt = Math.max(0, Math.floor(Number(raw.hatchedAt) || 0));
    base.totalFed = Math.max(0, Math.floor(Number(raw.totalFed) || 0));
    base.lastFedAt = Math.max(0, Math.floor(Number(raw.lastFedAt) || 0));
    return base;
  }

  function sanitizeHubPoops(raw) {
    if (!Array.isArray(raw)) return [];
    const out = [];
    const seen = {};
    for (let i = 0; i < raw.length; i++) {
      const it = raw[i];
      if (!it || typeof it !== 'object') continue;
      const id = String(it.id || '').trim();
      const x = Number(it.x);
      const z = Number(it.z);
      if (!id || seen[id] || !Number.isFinite(x) || !Number.isFinite(z)) continue;
      seen[id] = true;
      out.push({
        id: id,
        x: Math.round(x * 100) / 100,
        z: Math.round(z * 100) / 100,
        source: it.source === 'feed' ? 'feed' : 'daily'
      });
      if (out.length >= PET_CARE_BALANCE.MAX_HUB_POOPS) break;
    }
    return out;
  }

  function makeDefaultPetCare() {
    return {
      berries: PET_CARE_BALANCE.STARTER_BERRIES,
      goldenBerries: 0,
      berryProgressCount: 0,
      followMode: true,
      lastTickAt: Date.now(),
      lastDailyDate: getTodayDateStr(),
      dailyPoopSpawnedDate: '',
      dailyPetCount: 0,
      dailyFeedAffection: 0,
      dailyTreasureCount: 0,
      roamingIds: [],
      poops: [],
      egg: {
        active: true,
        warmth: 0,
        dailyWarmth: 0,
        daysTended: 0,
        lastDayStr: '',
        hatchedAt: 0,
        hatchedPokemonId: 0,
        hatchedBaseIds: [],
        pendingFinalBaseId: 0
      },
      pets: {}
    };
  }

  function sanitizeHatchedBaseIds(rawList) {
    if (!Array.isArray(rawList)) return [];
    const pool = PET_CARE_BALANCE.CURATED_EGG_POOL;
    const seen = new Set();
    const out = [];
    for (let i = 0; i < rawList.length; i++) {
      const id = Math.floor(Number(rawList[i]));
      if (pool.indexOf(id) < 0 || seen.has(id)) continue;
      seen.add(id);
      out.push(id);
    }
    return out;
  }

  function sanitizePetCare(raw) {
    const base = makeDefaultPetCare();
    if (!raw || typeof raw !== 'object') return base;
    if (raw.berries != null && Number.isFinite(Number(raw.berries))) {
      base.berries = Math.max(0, Math.floor(Number(raw.berries)));
    }
    if (raw.goldenBerries != null && Number.isFinite(Number(raw.goldenBerries))) {
      base.goldenBerries = Math.max(0, Math.floor(Number(raw.goldenBerries)));
    }
    base.berryProgressCount = Math.max(0, Math.floor(Number(raw.berryProgressCount) || 0));
    base.followMode = raw.followMode !== false;
    const lt = Number(raw.lastTickAt);
    base.lastTickAt = (Number.isFinite(lt) && lt > 0) ? Math.floor(lt) : Date.now();
    base.lastDailyDate = raw.lastDailyDate ? String(raw.lastDailyDate) : getTodayDateStr();
    base.dailyPoopSpawnedDate = raw.dailyPoopSpawnedDate ? String(raw.dailyPoopSpawnedDate) : '';
    base.dailyPetCount = Math.max(0, Math.floor(Number(raw.dailyPetCount) || 0));
    base.dailyFeedAffection = Math.max(0, Math.floor(Number(raw.dailyFeedAffection) || 0));
    base.dailyTreasureCount = Math.max(0, Math.floor(Number(raw.dailyTreasureCount) || 0));
    base.roamingIds = [];
    base.poops = sanitizeHubPoops(raw.poops);
    if (raw.egg && typeof raw.egg === 'object') {
      const rawPending = Math.max(0, Math.floor(Number(raw.egg.pendingFinalBaseId) || 0));
      const validPending = PET_CARE_BALANCE.CURATED_EGG_CHAINS[rawPending] ? rawPending : 0;
      base.egg = {
        active: raw.egg.active !== false,
        warmth: Math.max(0, Math.min(PET_CARE_BALANCE.EGG_GOAL_POINTS, Math.floor(Number(raw.egg.warmth) || 0))),
        dailyWarmth: Math.max(0, Math.min(PET_CARE_BALANCE.EGG_DAILY_WARM_CAP, Math.floor(Number(raw.egg.dailyWarmth) || 0))),
        daysTended: Math.max(0, Math.floor(Number(raw.egg.daysTended) || 0)),
        lastDayStr: raw.egg.lastDayStr ? String(raw.egg.lastDayStr) : '',
        hatchedAt: Math.max(0, Math.floor(Number(raw.egg.hatchedAt) || 0)),
        hatchedPokemonId: Math.max(0, Math.floor(Number(raw.egg.hatchedPokemonId) || 0)),
        hatchedBaseIds: sanitizeHatchedBaseIds(raw.egg.hatchedBaseIds),
        pendingFinalBaseId: validPending
      };

      if (!base.egg.active &&
          PET_CARE_BALANCE.CURATED_EGG_POOL.indexOf(base.egg.hatchedPokemonId) >= 0 &&
          base.egg.hatchedBaseIds.indexOf(base.egg.hatchedPokemonId) < 0) {
        base.egg.hatchedBaseIds.push(base.egg.hatchedPokemonId);
        base.egg.pendingFinalBaseId = base.egg.hatchedPokemonId;
      } else if (!base.egg.active && base.egg.hatchedBaseIds.length === 0) {
        base.egg.active = true;
        base.egg.warmth = 0;
        base.egg.dailyWarmth = 0;
        base.egg.daysTended = 0;
        base.egg.lastDayStr = '';
        base.egg.hatchedAt = 0;
        base.egg.hatchedPokemonId = 0;
        base.egg.pendingFinalBaseId = 0;
      }
    }
    if (raw.pets && typeof raw.pets === 'object') {
      Object.keys(raw.pets).forEach(function (k) {
        const idNum = Math.floor(Number(k));
        if (!Number.isFinite(idNum) || idNum < 1) return;
        base.pets[String(idNum)] = sanitizePetRecord(raw.pets[k]);
      });
    }
    return base;
  }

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

  let profilesList = [];
  let activeProfileId = 'p1';
  let profile = null;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function uniq(arr) {
    const out = [];
    const seen = {};
    (arr || []).forEach(function (v) {
      if (v && !seen[v]) { seen[v] = true; out.push(v); }
    });
    return out;
  }

  function getProfileStoreKey(pid) {
    return PROFILE_PREFIX + String(pid || 'p1');
  }

  function loadProfilesList() {
    try {
      const raw = global.localStorage.getItem(PROFILES_LIST_KEY);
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
    try { global.localStorage.setItem(PROFILES_LIST_KEY, JSON.stringify(profilesList)); } catch (_) {}
  }

  function loadActiveProfileId() {
    try {
      const saved = global.localStorage.getItem(ACTIVE_PROFILE_KEY);
      if (saved && profilesList.some(function (p) { return p.id === saved; })) return saved;
      const legG = global.localStorage.getItem(LEGACY_GRADE_KEY);
      if (legG === '2' && profilesList.some(function (p) { return p.id === 'p1'; })) return 'p1';
    } catch (_) {}
    return profilesList[0] ? profilesList[0].id : 'p1';
  }

  function loadProfileById(pid) {
    const meta = profilesList.find(function (m) { return m.id === pid; }) || { id: pid, name: pid === 'p2' ? '아이 2' : '아이 1' };
    const defaultGrade = defaultGradeForProfileId(pid);
    const base = makeDefaultProfile(meta.name, defaultGrade, defaultGrade);
    try {
      let raw = global.localStorage.getItem(getProfileStoreKey(pid));
      if (!raw && (pid === 'p1' || pid === 'p2')) {
        raw = global.localStorage.getItem(LEGACY_STORE_PREFIX + (pid === 'p2' ? '1' : '2'));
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

  function saveProfileById(pid, profObj) {
    try {
      global.localStorage.setItem(getProfileStoreKey(pid), JSON.stringify(profObj));
      global.localStorage.setItem('mathworld_v2_local_mtime_p_' + String(pid || 'p1'), String(Date.now()));
    } catch (_) {}
  }

  function sync3DUnequipRuntime(overrideEq, overrideUneq) {
    const s = get();
    const eq = overrideEq || s.equipped;
    const un = overrideUneq || s.unequipped;
    const runtimeState = { helmet: !!un.helmet || !eq.helmetId, outfit: !!un.outfit || !eq.outfitId, weapon: !!un.weapon || !eq.weaponId };
    if (global.MythRPG && global.MythRPG.viewer3d && global.MythRPG.viewer3d.setUnequipState) {
      global.MythRPG.viewer3d.setUnequipState(runtimeState);
    } else {
      try { global.localStorage.setItem('olympus_3d_unequip_v1', JSON.stringify(runtimeState)); } catch (_) {}
    }
    return runtimeState;
  }

  function syncFromMathBank(explicitChildren, opts) {
    opts = opts || {};
    const syncGrades = opts.syncGrades !== false;
    if (!profilesList.length) profilesList = loadProfilesList();
    let children = Array.isArray(explicitChildren) ? explicitChildren : null;
    if (!children && global.MathBank && global.MathBank.state && typeof global.MathBank.state.getChildren === 'function') {
      children = global.MathBank.state.getChildren();
    }
    if (!Array.isArray(children) || !children.length) return false;

    const nextList = [];
    const seen = {};
    children.forEach(function (c, idx) {
      if (!c || c.archived) return;
      const cid = String(c.id || ('p' + (idx + 1)));
      if (seen[cid]) return;
      seen[cid] = true;
      const cname = String(c.name || ('아이 ' + (idx + 1))).trim() || ('아이 ' + (idx + 1));
      const bGrade = Math.max(1, Math.min(3, Number(c.grade || defaultGradeForProfileId(cid))));
      const wGrade = bGrade >= 2 ? 2 : 1;

      nextList.push({ id: cid, name: cname });

      const target = (cid === activeProfileId && profile) ? profile : loadProfileById(cid);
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
    profilesList = nextList;
    saveProfilesList();

    if (!profilesList.some(function (m) { return m.id === activeProfileId; })) {
      activeProfileId = profilesList[0].id;
      profile = loadProfileById(activeProfileId);
      save();
      sync3DUnequipRuntime();
    } else if (profile) {
      save();
    }
    return true;
  }

  function nextAvailableProfileId() {
    if (!profilesList.length) profilesList = loadProfilesList();
    const used = {};
    profilesList.forEach(function (m) { used[m.id] = true; });
    let n = 1;
    while (used['p' + n]) n++;
    return 'p' + n;
  }

  function addTestProfile(opts) {
    opts = opts || {};
    if (!profilesList.length) profilesList = loadProfilesList();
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
    if (!profilesList.length) profilesList = loadProfilesList();
    const filtered = profilesList.filter(function (m) { return m.id !== targetId; });
    if (filtered.length === profilesList.length) return false;
    profilesList = filtered;
    saveProfilesList();
    try { global.localStorage.removeItem(getProfileStoreKey(targetId)); } catch (_) {}
    try { global.localStorage.removeItem('math_world_playground_v1_' + targetId); } catch (_) {}
    try {
      const MB = global.MathBank;
      if (MB && MB.state && typeof MB.state.updateChild === 'function') {
        MB.state.updateChild(targetId, { archived: true });
      }
    } catch (_) {}
    if (activeProfileId === targetId) {
      activeProfileId = profilesList[0] ? profilesList[0].id : 'p1';
      profile = loadProfileById(activeProfileId);
      save();
      sync3DUnequipRuntime();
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

  function init() {
    profilesList = loadProfilesList();
    activeProfileId = loadActiveProfileId();
    profile = loadProfileById(activeProfileId);
    syncFromMathBank();
    saveProfilesList();
    save();
    sync3DUnequipRuntime();
    return profile;
  }

  function save() {
    if (!profile) return;
    try {
      global.localStorage.setItem(ACTIVE_PROFILE_KEY, String(activeProfileId));
      saveProfileById(activeProfileId, profile);
    } catch (_) {}
  }

  function getProfiles() {
    if (!profilesList.length) init();
    return profilesList.map(function (m) {
      const p = m.id === activeProfileId && profile ? profile : loadProfileById(m.id);
      return { id: m.id, name: m.name, grade: p.grade, bankGrade: p.bankGrade || p.grade };
    });
  }

  function getActiveProfileId() {
    if (!profile) init();
    return activeProfileId;
  }

  function getProfileName() {
    return get().name || '아이 1';
  }

  function switchProfile(pid) {
    if (!profilesList.some(function (m) { return m.id === pid; })) return get();
    if (pid !== activeProfileId) {
      save();
      activeProfileId = pid;
      profile = loadProfileById(activeProfileId);
      save();
      sync3DUnequipRuntime();
    }
    return profile;
  }

  function reloadActiveProfile() {
    profilesList = loadProfilesList();
    profile = loadProfileById(activeProfileId);
    save();
    sync3DUnequipRuntime();
    return profile;
  }

  function renameProfile(pid, newName) {
    const cleaned = String(newName || '').trim().slice(0, 12);
    if (!cleaned) return false;
    const meta = profilesList.find(function (m) { return m.id === pid; });
    if (!meta) return false;
    meta.name = cleaned;
    saveProfilesList();
    if (pid === activeProfileId && profile) {
      profile.name = cleaned;
      save();
    } else {
      const other = loadProfileById(pid);
      other.name = cleaned;
      saveProfileById(pid, other);
    }
    pushProfilePatchToMathBank(pid, { name: cleaned });
    return cleaned;
  }

  function getGrade() {
    return get().grade === 2 ? 2 : 1;
  }

  function getBankGrade() {
    const s = get();
    return Math.max(1, Math.min(3, Number(s.bankGrade || s.grade || 1)));
  }

  function setGrade(nextGrade) {
    const s = get();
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
    save();
    pushProfilePatchToMathBank(activeProfileId, { grade: bg });
    return s;
  }

  function get() {
    if (!profile) init();
    return profile;
  }

  function getRarityInfo(rarity) {
    return RARITY_ECONOMY[rarity] || RARITY_ECONOMY.common;
  }

  function getItemPrice(rarity) {
    return getRarityInfo(rarity).price;
  }

  function getWeaponHitsByRarity(rarity) {
    return getRarityInfo(rarity).hits;
  }

  function getWeaponMiningHits() {
    const s = get();
    if (s.unequipped.weapon || !s.equipped.weaponId) return 6;
    const data = global.MythRPG && global.MythRPG.data;
    const w = data && data.getItem(s.equipped.weaponId);
    return getWeaponHitsByRarity((w && w.rarity) || 'common');
  }

  function getWeaponAttackByRarity(rarity) {
    return getRarityInfo(rarity).attack || 1;
  }

  function getWeaponAttackPower() {
    const s = get();
    if (s.unequipped.weapon || !s.equipped.weaponId) return 1;
    const data = global.MythRPG && global.MythRPG.data;
    const w = data && data.getItem(s.equipped.weaponId);
    return getWeaponAttackByRarity((w && w.rarity) || 'common');
  }

  function getDungeonWaveType(theme) {
    const s = get();
    const key = theme === 'desert' ? 'desert' : 'mountain';
    s.dungeonCycle = s.dungeonCycle || { mountain: 1, desert: 1 };
    const cycle = ((Math.floor(Number(s.dungeonCycle[key]) || 0) % DUNGEON_WAVE_CYCLE_LEN) + DUNGEON_WAVE_CYCLE_LEN) % DUNGEON_WAVE_CYCLE_LEN;
    if (key === 'desert') {
      const order = ['static', 'iqA', 'greekB', 'monsterA', 'greekD', 'monsterB'];
      return order[cycle] || 'static';
    }
    const order = ['static', 'iqA', 'greekA', 'monsterA', 'greekC', 'monsterB'];
    return order[cycle] || 'static';
  }

  function calcQuestionCash(customAmount) {
    var amt = (customAmount != null && Number.isFinite(Number(customAmount)) && Number(customAmount) > 0)
      ? Math.floor(Number(customAmount))
      : CASH_PER_QUESTION;
    return { earned: amt, total: amt };
  }

  function addCash(amount) {
    const s = get();
    s.cash += Math.max(0, Math.floor(Number(amount) || 0));
    save();
    return s.cash;
  }

  function spendCash(amount) {
    const s = get();
    const cost = Math.max(0, Math.floor(Number(amount) || 0));
    if (cost <= 0) return true;
    if (s.cash < cost) return false;
    s.cash -= cost;
    save();
    return true;
  }

  function isPlaygroundUnlocked() { return true; }
  function setPlaygroundUnlocked() { return true; }
  function isArcadeUnlocked() { return true; }
  function setArcadeUnlocked() { return true; }
  function isPokemonUnlocked() { return true; }
  function setPokemonUnlocked() { return true; }

  function getEnglishTtsRate() {
    try {
      const raw = Number(global.localStorage.getItem(EN_TTS_RATE_KEY));
      if (Number.isFinite(raw) && raw >= 0.5 && raw <= 1.0) return Math.round(raw * 10) / 10;
    } catch (_) {}
    return 1.0;
  }

  function setEnglishTtsRate(rate) {
    const num = Number(rate);
    const clamped = Number.isFinite(num) ? Math.round(Math.max(0.5, Math.min(1.0, num)) * 10) / 10 : 1.0;
    try { global.localStorage.setItem(EN_TTS_RATE_KEY, String(clamped)); } catch (_) {}
    return clamped;
  }

  function getTodayDateKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function getPlayLimitMinutes() {
    try {
      const raw = global.localStorage.getItem(PLAY_LIMIT_MIN_KEY);
      if (raw !== null && raw !== '') {
        const n = Math.floor(Number(raw));
        if (Number.isFinite(n) && n >= 0 && n <= 180) return n;
      }
    } catch (_) {}
    return 30;
  }

  function setPlayLimitMinutes(mins) {
    const n = Math.floor(Number(mins));
    const clamped = Number.isFinite(n) ? Math.max(0, Math.min(180, n)) : 30;
    try { global.localStorage.setItem(PLAY_LIMIT_MIN_KEY, String(clamped)); } catch (_) {}
    return clamped;
  }

  function readPlayTimeUsed() {
    const today = getTodayDateKey();
    const key = PLAY_TIME_USED_PREFIX + getActiveProfileId();
    try {
      const raw = global.localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.date === today && Number.isFinite(Number(parsed.usedSec))) {
          return Math.max(0, Math.floor(Number(parsed.usedSec)));
        }
      }
    } catch (_) {}
    return 0;
  }

  function writePlayTimeUsed(usedSec) {
    const today = getTodayDateKey();
    const key = PLAY_TIME_USED_PREFIX + getActiveProfileId();
    try {
      global.localStorage.setItem(key, JSON.stringify({ date: today, usedSec: Math.max(0, Math.floor(Number(usedSec) || 0)) }));
    } catch (_) {}
  }

  function getPlayTimeStatus() {
    const limitMin = getPlayLimitMinutes();
    const usedSec = readPlayTimeUsed();
    if (limitMin <= 0) {
      return { limitMin: 0, limitSec: 0, usedSec: usedSec, remainSec: Infinity, ratio: 1, isUnlimited: true, isExpired: false };
    }
    const limitSec = limitMin * 60;
    const remainSec = Math.max(0, limitSec - usedSec);
    return {
      limitMin: limitMin,
      limitSec: limitSec,
      usedSec: usedSec,
      remainSec: remainSec,
      ratio: limitSec > 0 ? Math.max(0, Math.min(1, remainSec / limitSec)) : 0,
      isUnlimited: false,
      isExpired: remainSec <= 0
    };
  }

  function tickPlayTime(deltaSec) {
    const st = getPlayTimeStatus();
    if (st.isUnlimited) return st;
    const add = Math.max(0, Math.floor(Number(deltaSec) || 0));
    if (add > 0 && !st.isExpired) writePlayTimeUsed(Math.min(st.limitSec, st.usedSec + add));
    return getPlayTimeStatus();
  }

  function resetPlayTime() {
    writePlayTimeUsed(0);
    return getPlayTimeStatus();
  }

  function recordArcadeResult(gameId, score) {
    const s = get();
    s.arcadeBest = s.arcadeBest || { smash: 0, parkour: 0, slime: 0, rain: 0, maze: 0 };
    const prevBest = Number(s.arcadeBest[gameId] || 0);
    const sc = Math.max(0, Math.floor(Number(score) || 0));
    const isNewBest = sc > prevBest;
    if (isNewBest) s.arcadeBest[gameId] = sc;
    save();
    return { isNewBest: isNewBest, best: s.arcadeBest[gameId], bonus: 0 };
  }

  function ensurePokemonState(s) {
    if (!s.pokemon || typeof s.pokemon !== 'object') {
      s.pokemon = {
        partnerId: 25,
        cards: { '25': { count: 1, words: ['START'], obtainedAt: Date.now() } },
        wordCursorByGrade: { 1: 0, 2: 0 },
        masteredWords: [],
        activeCycle: null,
        care: makeDefaultPetCare()
      };
    }
    if (!s.pokemon.cards || typeof s.pokemon.cards !== 'object') s.pokemon.cards = { '25': { count: 1, words: ['START'], obtainedAt: Date.now() } };
    if (!s.pokemon.cards['25']) s.pokemon.cards['25'] = { count: 1, words: ['START'], obtainedAt: Date.now() };
    if (!s.pokemon.wordCursorByGrade) s.pokemon.wordCursorByGrade = { 1: 0, 2: 0 };
    if (!Array.isArray(s.pokemon.masteredWords)) s.pokemon.masteredWords = [];
    if (!s.pokemon.care || typeof s.pokemon.care !== 'object') {
      s.pokemon.care = makeDefaultPetCare();
    } else {
      s.pokemon.care = sanitizePetCare(s.pokemon.care);
    }
    return s.pokemon;
  }

  function getPokemonState() { return ensurePokemonState(get()); }
  function savePokemonCycle(cycleObj) {
    const pk = getPokemonState();
    pk.activeCycle = cycleObj ? clone(cycleObj) : null;
    save();
    return pk.activeCycle;
  }
  function clearPokemonCycle() { return savePokemonCycle(null); }
  function setPokemonPartner(pokeId) {
    const pk = getPokemonState();
    const id = Math.max(1, Math.floor(Number(pokeId) || 25));
    if (!pk.cards[String(id)]) return false;
    pk.partnerId = id;
    save();
    return true;
  }
  function grantPokemonCard(pokeId, wordText) {
    const pk = getPokemonState();
    const key = String(Math.max(1, Math.floor(Number(pokeId) || 25)));
    const isNew = !pk.cards[key];
    const cleanW = String(wordText || '').trim();
    if (!pk.cards[key]) pk.cards[key] = { count: 1, words: cleanW ? [cleanW] : [], obtainedAt: Date.now() };
    else {
      pk.cards[key].count = (Number(pk.cards[key].count) || 1) + 1;
      if (cleanW && !pk.cards[key].words.includes(cleanW)) pk.cards[key].words.push(cleanW);
      pk.cards[key].obtainedAt = Date.now();
    }
    if (cleanW && !pk.masteredWords.includes(cleanW)) pk.masteredWords.push(cleanW);
    save();
    return { isNew: isNew, card: clone(pk.cards[key]), totalOwned: Object.keys(pk.cards).length };
  }
  function advancePokemonWordCursor(grade, nextIdx) {
    const pk = getPokemonState();
    const g = Number(grade) === 2 ? 2 : 1;
    pk.wordCursorByGrade[g] = Math.max(0, Math.floor(Number(nextIdx) || 0));
    save();
    return pk.wordCursorByGrade[g];
  }

  function ensurePetRecord(care, partnerId) {
    const key = String(Math.max(1, Math.floor(Number(partnerId) || 25)));
    if (!care.pets || typeof care.pets !== 'object') care.pets = {};
    if (!care.pets[key]) {
      care.pets[key] = makeDefaultPetRecord();
    } else {
      care.pets[key] = sanitizePetRecord(care.pets[key]);
    }
    return care.pets[key];
  }

  function syncPetCareClock() {
    const pk = getPokemonState();
    const care = pk.care;
    const partnerId = Math.max(1, Math.floor(Number(pk.partnerId) || 25));
    const pet = ensurePetRecord(care, partnerId);
    const now = Date.now();
    const today = getTodayDateStr();
    let dirty = false;

    const prevTick = Number(care.lastTickAt) || now;
    const elapsedMs = Math.max(0, now - prevTick);
    if (elapsedMs >= 60000) {
      const hours = elapsedMs / 3600000;
      const decay = hours * PET_CARE_BALANCE.HUNGER_DECAY_PER_HOUR;
      const nextHunger = Math.max(
        PET_CARE_BALANCE.HUNGER_MIN,
        Math.min(PET_CARE_BALANCE.HUNGER_MAX, Math.round((pet.hunger - decay) * 100) / 100)
      );
      if (nextHunger !== pet.hunger) {
        pet.hunger = nextHunger;
        dirty = true;
      }
      care.lastTickAt = now;
      dirty = true;
    }

    if (care.lastDailyDate !== today) {
      care.dailyPetCount = 0;
      care.dailyFeedAffection = 0;
      care.dailyTreasureCount = 0;
      care.egg.dailyWarmth = 0;
      care.lastDailyDate = today;
      dirty = true;
    }

    if (!Array.isArray(care.roamingIds) || care.roamingIds.length > 0) {
      care.roamingIds = [];
      dirty = true;
    }

    if (!Array.isArray(care.poops)) {
      care.poops = [];
      dirty = true;
    }

    if (care.dailyPoopSpawnedDate !== today) {
      const maxPoops = PET_CARE_BALANCE.DAILY_POOP_COUNT;
      const needed = Math.max(0, maxPoops - care.poops.length);
      if (needed > 0) {
        const available = HUB_POOP_SPOTS.filter(function (spot) {
          return !care.poops.some(function (p) {
            return Math.hypot(p.x - spot.x, p.z - spot.z) < 1.2;
          });
        });
        for (let i = 0; i < needed && available.length > 0; i++) {
          const pickIdx = Math.floor(Math.random() * available.length);
          const spot = available.splice(pickIdx, 1)[0];
          care.poops.push({
            id: 'poop_' + today + '_' + Date.now() + '_' + i + '_' + Math.floor(Math.random() * 1000),
            x: spot.x,
            z: spot.z,
            source: 'daily'
          });
        }
      }
      care.dailyPoopSpawnedDate = today;
      dirty = true;
    }

    if (pet.lastDayStr !== today) {
      if (pet.lastDayStr) {
        pet.daysTogether = Math.max(1, Math.floor(Number(pet.daysTogether) || 1)) + 1;
      }
      pet.lastDayStr = today;
      dirty = true;
    }

    if (dirty) save();
    return { pk: pk, care: care, partnerId: partnerId, pet: pet };
  }

  function getPartnerGrowthMeta(partnerId) {
    const dex = WorldApp.pokemonDex;
    const info = (dex && typeof dex.getPokemonById === 'function') ? dex.getPokemonById(partnerId) : null;
    if (!info) {
      return {
        affectionGoal: PET_CARE_BALANCE.EVO_GOAL_STAGE_0,
        minDaysRequired: PET_CARE_BALANCE.EVO_MIN_DAYS_STAGE_0,
        evoTo: null,
        stage: 0
      };
    }
    const stage = Math.max(0, Math.floor(Number(info.stage) || 0));
    const evoTo = info.evoTo || null;
    if (stage === 0 && evoTo) {
      return {
        affectionGoal: PET_CARE_BALANCE.EVO_GOAL_STAGE_0,
        minDaysRequired: PET_CARE_BALANCE.EVO_MIN_DAYS_STAGE_0,
        evoTo: evoTo,
        stage: stage
      };
    }
    if (stage >= 1 && evoTo) {
      return {
        affectionGoal: PET_CARE_BALANCE.EVO_GOAL_STAGE_1,
        minDaysRequired: PET_CARE_BALANCE.EVO_MIN_DAYS_STAGE_1,
        evoTo: evoTo,
        stage: stage
      };
    }
    return {
      affectionGoal: PET_CARE_BALANCE.BOND_LEVEL_GOAL,
      minDaysRequired: 0,
      evoTo: null,
      stage: stage
    };
  }

  function calcGrowthTierAndScale(affection, affectionGoal) {
    const ratio = affectionGoal > 0 ? (affection / affectionGoal) : 0;
    if (ratio < 0.33) return { growthTier: 0, stageScale: 0.82 };
    if (ratio < 0.66) return { growthTier: 1, stageScale: 0.94 };
    return { growthTier: 2, stageScale: 1.06 };
  }

  function calcEggMeta(egg) {
    const eggGoal = PET_CARE_BALANCE.EGG_GOAL_POINTS;
    const eggMinDays = PET_CARE_BALANCE.EGG_MIN_DAYS;
    const ratio = eggGoal > 0 ? ((Number(egg.warmth) || 0) / eggGoal) : 0;
    const crackStage = ratio >= 0.8 ? 2 : (ratio >= 0.4 ? 1 : 0);
    const canHatch = !!(egg.active && egg.warmth >= eggGoal && egg.daysTended >= eggMinDays);
    return { eggGoal: eggGoal, eggMinDays: eggMinDays, crackStage: crackStage, canHatch: canHatch };
  }

  function getPetCareBalance() {
    return Object.assign({}, PET_CARE_BALANCE);
  }

  function getPetCareState() {
    const synced = syncPetCareClock();
    const pk = synced.pk;
    const care = synced.care;
    const cards = (pk && pk.cards) || {};
    const hatchedBaseIds = Array.isArray(care.egg.hatchedBaseIds) ? care.egg.hatchedBaseIds : [];

    const ownedHubPetIds = [];
    if (cards['26']) ownedHubPetIds.push(26);
    else ownedHubPetIds.push(25);

    hatchedBaseIds.forEach(function (baseId) {
      const chain = PET_CARE_BALANCE.CURATED_EGG_CHAINS[baseId];
      if (!chain || !Array.isArray(chain.chainIds)) return;
      let highestId = 0;
      for (let i = chain.chainIds.length - 1; i >= 0; i--) {
        const cid = Number(chain.chainIds[i]);
        if (cards[String(cid)]) {
          highestId = cid;
          break;
        }
      }
      if (highestId > 0 && ownedHubPetIds.indexOf(highestId) < 0) {
        ownedHubPetIds.push(highestId);
      }
    });

    let partnerId = synced.partnerId;
    let pet = synced.pet;
    if (ownedHubPetIds.indexOf(partnerId) < 0) {
      partnerId = ownedHubPetIds[0] || 25;
      pk.partnerId = partnerId;
      pet = ensurePetRecord(care, partnerId);
      save();
    }

    const gMeta = getPartnerGrowthMeta(partnerId);
    const tierInfo = calcGrowthTierAndScale(pet.affection, gMeta.affectionGoal);
    const evoToId = gMeta.evoTo ? Number(gMeta.evoTo) : null;
    const canEvolve = evoToId
      ? !!(pet.affection >= gMeta.affectionGoal && pet.daysTogether >= gMeta.minDaysRequired)
      : !!(pet.affection >= gMeta.affectionGoal);
    const eggMeta = calcEggMeta(care.egg);
    const remainingEggPool = PET_CARE_BALANCE.CURATED_EGG_POOL.filter(function (id) {
      return hatchedBaseIds.indexOf(id) < 0;
    });
    const pendingFinalBaseId = Number(care.egg.pendingFinalBaseId) || 0;
    const pendingFinalChain = PET_CARE_BALANCE.CURATED_EGG_CHAINS[pendingFinalBaseId]
      ? clone(PET_CARE_BALANCE.CURATED_EGG_CHAINS[pendingFinalBaseId])
      : null;
    const allCuratedEggsHatched = remainingEggPool.length === 0 && !care.egg.active && !pendingFinalBaseId;
    const roamingIds = [];
    const allHubPetIds = [partnerId];
    const affectionRatio = gMeta.affectionGoal > 0 ? (pet.affection / gMeta.affectionGoal) : 0;
    const canFindTreasure = (care.dailyTreasureCount || 0) < PET_CARE_BALANCE.TREASURE_DAILY_LIMIT &&
      (affectionRatio >= PET_CARE_BALANCE.TREASURE_MIN_AFFECTION_RATIO || (pet.bondLevel || 1) >= 2);
    return {
      care: clone(care),
      partnerId: partnerId,
      pet: clone(pet),
      affectionGoal: gMeta.affectionGoal,
      minDaysRequired: gMeta.minDaysRequired,
      stageScale: tierInfo.stageScale,
      growthTier: tierInfo.growthTier,
      canEvolve: canEvolve,
      evoToId: evoToId,
      ownedHubPetIds: ownedHubPetIds,
      roamingIds: roamingIds,
      allHubPetIds: allHubPetIds,
      canFindTreasure: canFindTreasure,
      egg: clone(care.egg),
      eggGoal: eggMeta.eggGoal,
      eggMinDays: eggMeta.eggMinDays,
      crackStage: eggMeta.crackStage,
      canHatch: eggMeta.canHatch,
      remainingEggPool: remainingEggPool,
      hatchedEggCount: hatchedBaseIds.length,
      totalEggPoolCount: PET_CARE_BALANCE.CURATED_EGG_POOL.length,
      pendingFinalBaseId: pendingFinalBaseId,
      pendingFinalChain: pendingFinalChain,
      allCuratedEggsHatched: allCuratedEggsHatched
    };
  }

  function petPartner() {
    const synced = syncPetCareClock();
    const care = synced.care;
    const partnerId = synced.partnerId;
    const pet = synced.pet;
    const gMeta = getPartnerGrowthMeta(partnerId);
    const prevTier = calcGrowthTierAndScale(pet.affection, gMeta.affectionGoal);
    const limit = PET_CARE_BALANCE.DAILY_PET_LIMIT;

    if (care.dailyPetCount < limit) {
      const gain = PET_CARE_BALANCE.PET_AFFECTION;
      pet.affection += gain;
      care.dailyPetCount += 1;
      save();
      const nextTier = calcGrowthTierAndScale(pet.affection, gMeta.affectionGoal);
      return {
        gained: true,
        gain: gain,
        partnerId: partnerId,
        affection: pet.affection,
        affectionGoal: gMeta.affectionGoal,
        daysTogether: pet.daysTogether,
        count: care.dailyPetCount,
        limit: limit,
        growthTier: nextTier.growthTier,
        stageScale: nextTier.stageScale,
        growthTierUp: nextTier.growthTier > prevTier.growthTier
      };
    }

    return {
      gained: false,
      gain: 0,
      partnerId: partnerId,
      affection: pet.affection,
      affectionGoal: gMeta.affectionGoal,
      daysTogether: pet.daysTogether,
      count: care.dailyPetCount,
      limit: limit,
      growthTier: prevTier.growthTier,
      stageScale: prevTier.stageScale,
      growthTierUp: false
    };
  }

  function togglePetFollowMode() {
    const synced = syncPetCareClock();
    synced.care.followMode = !synced.care.followMode;
    save();
    return synced.care.followMode;
  }

  function warmHubEgg(points) {
    const synced = syncPetCareClock();
    const egg = synced.care.egg;
    const addReq = Math.max(1, Math.floor(Number(points) || 0));
    const cap = PET_CARE_BALANCE.EGG_DAILY_WARM_CAP;
    const goal = PET_CARE_BALANCE.EGG_GOAL_POINTS;

    if (!egg.active) {
      const metaOff = calcEggMeta(egg);
      return {
        warmed: false,
        gained: 0,
        dailyCapped: false,
        warmth: egg.warmth,
        eggGoal: metaOff.eggGoal,
        daysTended: egg.daysTended,
        eggMinDays: metaOff.eggMinDays,
        crackStage: metaOff.crackStage,
        canHatch: false
      };
    }

    const remainCap = Math.max(0, cap - egg.dailyWarmth);
    if (remainCap <= 0) {
      const metaCap = calcEggMeta(egg);
      return {
        warmed: false,
        gained: 0,
        dailyCapped: true,
        warmth: egg.warmth,
        eggGoal: metaCap.eggGoal,
        daysTended: egg.daysTended,
        eggMinDays: metaCap.eggMinDays,
        crackStage: metaCap.crackStage,
        canHatch: metaCap.canHatch
      };
    }

    const applied = Math.min(addReq, remainCap);
    egg.warmth = Math.min(goal, egg.warmth + applied);
    egg.dailyWarmth = Math.min(cap, egg.dailyWarmth + applied);
    const today = getTodayDateStr();
    if (egg.lastDayStr !== today) {
      egg.daysTended += 1;
      egg.lastDayStr = today;
    }
    save();

    const metaAfter = calcEggMeta(egg);
    return {
      warmed: true,
      gained: applied,
      dailyCapped: egg.dailyWarmth >= cap,
      warmth: egg.warmth,
      eggGoal: metaAfter.eggGoal,
      daysTended: egg.daysTended,
      eggMinDays: metaAfter.eggMinDays,
      crackStage: metaAfter.crackStage,
      canHatch: metaAfter.canHatch
    };
  }

  function pickNextCuratedEggPokemonId() {
    const st = getPetCareState();
    const pool = Array.isArray(st.remainingEggPool) ? st.remainingEggPool : [];
    if (!pool.length) return null;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function hatchHubEgg(pokemonId) {
    const synced = syncPetCareClock();
    const pk = synced.pk;
    const care = synced.care;
    const egg = care.egg;
    const eggMeta = calcEggMeta(egg);
    if (!eggMeta.canHatch) {
      return { ok: false, hatched: false };
    }

    const id = Math.max(1, Math.floor(Number(pokemonId) || 25));
    const key = String(id);
    const now = Date.now();
    const today = getTodayDateStr();

    egg.active = false;
    egg.hatchedAt = now;
    egg.hatchedPokemonId = id;
    if (!Array.isArray(egg.hatchedBaseIds)) egg.hatchedBaseIds = [];
    if (PET_CARE_BALANCE.CURATED_EGG_POOL.indexOf(id) >= 0 && egg.hatchedBaseIds.indexOf(id) < 0) {
      egg.hatchedBaseIds.push(id);
    }
    egg.pendingFinalBaseId = PET_CARE_BALANCE.CURATED_EGG_CHAINS[id] ? id : 0;

    const isNew = !pk.cards[key];
    if (!pk.cards[key]) {
      pk.cards[key] = { count: 1, words: ['EGG'], obtainedAt: now };
    } else {
      pk.cards[key].count = (Number(pk.cards[key].count) || 1) + 1;
      pk.cards[key].obtainedAt = now;
    }

    care.pets[key] = {
      hunger: 80,
      affection: 0,
      bondLevel: 1,
      daysTogether: 1,
      lastDayStr: today,
      hatchedAt: now,
      totalFed: 0
    };

    save();
    const remainingEggCount = PET_CARE_BALANCE.CURATED_EGG_POOL.filter(function (pid) {
      return egg.hatchedBaseIds.indexOf(pid) < 0;
    }).length;
    const pendingFinalChain = PET_CARE_BALANCE.CURATED_EGG_CHAINS[egg.pendingFinalBaseId]
      ? clone(PET_CARE_BALANCE.CURATED_EGG_CHAINS[egg.pendingFinalBaseId])
      : null;

    return {
      ok: true,
      hatched: true,
      pokemonId: id,
      isNew: isNew,
      card: clone(pk.cards[key]),
      totalOwned: Object.keys(pk.cards).length,
      remainingEggCount: remainingEggCount,
      hatchedEggCount: egg.hatchedBaseIds.length,
      totalEggPoolCount: PET_CARE_BALANCE.CURATED_EGG_POOL.length,
      pendingFinalChain: pendingFinalChain
    };
  }

  function recordQuizAnswerForBerries(count) {
    const synced = syncPetCareClock();
    const care = synced.care;
    const add = Math.max(0, Math.floor(Number(count != null ? count : 1) || 0));
    const target = PET_CARE_BALANCE.QUESTIONS_PER_BERRY;
    let earnedBerries = 0;
    if (add > 0) {
      care.berryProgressCount = (Math.floor(Number(care.berryProgressCount) || 0)) + add;
      if (care.berryProgressCount >= target) {
        earnedBerries = Math.floor(care.berryProgressCount / target);
        care.berryProgressCount = care.berryProgressCount % target;
        care.berries = Math.max(0, Math.floor(Number(care.berries) || 0)) + earnedBerries;
      }
      save();
    }
    return {
      earnedBerries: earnedBerries,
      progress: care.berryProgressCount,
      target: target,
      totalBerries: care.berries
    };
  }

  function grantBerries(normalDelta, goldenDelta) {
    const synced = syncPetCareClock();
    const care = synced.care;
    const nAdd = Math.max(0, Math.floor(Number(normalDelta) || 0));
    const gAdd = Math.max(0, Math.floor(Number(goldenDelta) || 0));
    if (nAdd > 0) care.berries = Math.max(0, Math.floor(Number(care.berries) || 0)) + nAdd;
    if (gAdd > 0) care.goldenBerries = Math.max(0, Math.floor(Number(care.goldenBerries) || 0)) + gAdd;
    if (nAdd > 0 || gAdd > 0) save();
    return {
      normalDelta: nAdd,
      goldenDelta: gAdd,
      berries: care.berries,
      goldenBerries: care.goldenBerries
    };
  }

  function spawnOneHubPoop(care, source) {
    if (!Array.isArray(care.poops)) care.poops = [];
    if (care.poops.length >= PET_CARE_BALANCE.MAX_HUB_POOPS) return null;

    const available = HUB_POOP_SPOTS.filter(function (spot) {
      return !care.poops.some(function (p) {
        return Math.hypot(p.x - spot.x, p.z - spot.z) < 1.2;
      });
    });
    if (!available.length) return null;

    const spot = available[Math.floor(Math.random() * available.length)];
    const poop = {
      id: 'poop_' + getTodayDateStr() + '_' + Date.now() + '_' + Math.floor(Math.random() * 10000),
      x: spot.x,
      z: spot.z,
      source: source === 'feed' ? 'feed' : 'daily'
    };
    care.poops.push(poop);
    return poop;
  }

  function feedPartnerPet(kind) {
    const synced = syncPetCareClock();
    const care = synced.care;
    const partnerId = synced.partnerId;
    const pet = synced.pet;
    const berryKind = kind === 'golden' ? 'golden' : 'normal';
    const isGolden = berryKind === 'golden';
    const owned = isGolden ? (Number(care.goldenBerries) || 0) : (Number(care.berries) || 0);
    if (owned <= 0) {
      return { ok: false, reason: 'no_berry', kind: berryKind, careState: getPetCareState() };
    }

    const cap = PET_CARE_BALANCE.DAILY_FEED_AFFECTION_CAP;
    const remainingCap = Math.max(0, cap - (Number(care.dailyFeedAffection) || 0));
    const wasFull = pet.hunger >= PET_CARE_BALANCE.HUNGER_MAX;

    const gMeta = getPartnerGrowthMeta(partnerId);
    const prevTier = calcGrowthTierAndScale(pet.affection, gMeta.affectionGoal);

    if (isGolden) care.goldenBerries = Math.max(0, owned - 1);
    else care.berries = Math.max(0, owned - 1);

    const baseHunger = isGolden ? PET_CARE_BALANCE.GOLD_BERRY_HUNGER : PET_CARE_BALANCE.BERRY_HUNGER;
    const baseAffection = isGolden ? PET_CARE_BALANCE.GOLD_BERRY_AFFECTION : PET_CARE_BALANCE.BERRY_AFFECTION;
    const prevHunger = pet.hunger;

    let hungerGain = 0;
    let spawnedPoop = null;

    if (wasFull) {
      spawnedPoop = spawnOneHubPoop(care, 'feed');
      if (spawnedPoop) {
        pet.hunger = Math.max(
          PET_CARE_BALANCE.HUNGER_MIN,
          Math.round((pet.hunger - PET_CARE_BALANCE.POOP_HUNGER_DROP) * 100) / 100
        );
      }
    } else {
      pet.hunger = Math.min(PET_CARE_BALANCE.HUNGER_MAX, Math.round((pet.hunger + baseHunger) * 100) / 100);
      hungerGain = Math.max(0, Math.round((pet.hunger - prevHunger) * 100) / 100);
    }

    const affectionGain = Math.min(baseAffection, remainingCap);
    pet.affection += affectionGain;
    care.dailyFeedAffection = Math.min(cap, (Number(care.dailyFeedAffection) || 0) + affectionGain);
    pet.totalFed = Math.max(0, Math.floor(Number(pet.totalFed) || 0)) + 1;
    pet.lastFedAt = Date.now();
    care.lastTickAt = Date.now();
    save();

    const nextTier = calcGrowthTierAndScale(pet.affection, gMeta.affectionGoal);
    return {
      ok: true,
      kind: berryKind,
      hungerGain: hungerGain,
      affectionGain: affectionGain,
      pooped: !!spawnedPoop,
      spawnedPoop: spawnedPoop,
      dailyCapReached: care.dailyFeedAffection >= cap,
      growthTierUp: nextTier.growthTier > prevTier.growthTier,
      careState: getPetCareState()
    };
  }

  function cleanHubPoop(poopId) {
    const synced = syncPetCareClock();
    const care = synced.care;
    const partnerId = synced.partnerId;
    const pet = synced.pet;
    const targetId = String(poopId || '');
    if (!targetId || !Array.isArray(care.poops)) return { ok: false };
    const idx = care.poops.findIndex(function (p) { return p && p.id === targetId; });
    if (idx < 0) return { ok: false };

    const poop = care.poops[idx];
    care.poops.splice(idx, 1);
    const gMeta = getPartnerGrowthMeta(partnerId);
    const prevTier = calcGrowthTierAndScale(pet.affection, gMeta.affectionGoal);

    const cashGain = PET_CARE_BALANCE.POOP_CASH_REWARD;
    const isFeedPoop = poop && poop.source === 'feed';
    const affectionGain = isFeedPoop ? PET_CARE_BALANCE.FEED_POOP_AFFECTION : PET_CARE_BALANCE.POOP_AFFECTION;
    pet.affection += affectionGain;
    addCash(cashGain);

    const nextTier = calcGrowthTierAndScale(pet.affection, gMeta.affectionGoal);
    return {
      ok: true,
      poopId: targetId,
      source: isFeedPoop ? 'feed' : 'daily',
      cashGain: cashGain,
      affectionGain: affectionGain,
      remainingPoops: care.poops.length,
      growthTierUp: nextTier.growthTier > prevTier.growthTier
    };
  }

  function evolvePartnerPet() {
    const st = getPetCareState();
    if (!st.canEvolve) return { ok: false, reason: 'not_ready' };

    const synced = syncPetCareClock();
    const pk = synced.pk;
    const care = synced.care;
    const partnerId = synced.partnerId;
    const prevPet = synced.pet;
    const dex = WorldApp.pokemonDex;
    const curPoke = (dex && typeof dex.getPokemonById === 'function') ? dex.getPokemonById(partnerId) : null;

    function tryUnlockNextEggAfterGraduation(graduatedId, isBondLevelUp) {
      const egg = care.egg;
      const pendingBase = Number(egg && egg.pendingFinalBaseId) || 0;
      const chain = pendingBase ? PET_CARE_BALANCE.CURATED_EGG_CHAINS[pendingBase] : null;
      if (!chain) {
        return { nextEggUnlocked: false, allCuratedEggsCompleted: false };
      }
      const gId = Number(graduatedId);
      const graduated = (!chain.isStandalone && !isBondLevelUp && gId === chain.finalId) ||
        (chain.isStandalone && isBondLevelUp && gId === chain.baseId);
      if (!graduated) {
        return { nextEggUnlocked: false, allCuratedEggsCompleted: false };
      }

      egg.pendingFinalBaseId = 0;
      const hatched = Array.isArray(egg.hatchedBaseIds) ? egg.hatchedBaseIds : [];
      const remaining = PET_CARE_BALANCE.CURATED_EGG_POOL.filter(function (id) {
        return hatched.indexOf(id) < 0;
      });
      if (remaining.length > 0) {
        egg.active = true;
        egg.warmth = 0;
        egg.dailyWarmth = 0;
        egg.daysTended = 0;
        egg.lastDayStr = '';
        egg.hatchedAt = 0;
        egg.hatchedPokemonId = 0;
        return { nextEggUnlocked: true, allCuratedEggsCompleted: false };
      }
      return { nextEggUnlocked: false, allCuratedEggsCompleted: true };
    }

    if (curPoke && curPoke.evoTo) {
      const nextId = Number(curPoke.evoTo);
      const nextPoke = (dex && typeof dex.getPokemonById === 'function') ? dex.getPokemonById(nextId) : null;
      const key = String(nextId);
      if (!pk.cards) pk.cards = {};
      if (!pk.cards[key]) {
        pk.cards[key] = { count: 1, words: ['EVO'], obtainedAt: Date.now() };
      } else {
        pk.cards[key].count = (Number(pk.cards[key].count) || 0) + 1;
      }

      pk.partnerId = nextId;
      if (Array.isArray(care.roamingIds)) {
        care.roamingIds = care.roamingIds.filter(function (id) { return Number(id) !== nextId; });
      }

      const today = getTodayDateStr();
      care.pets[key] = {
        hunger: Math.max(80, Number(prevPet.hunger) || 80),
        affection: 0,
        bondLevel: 1,
        daysTogether: 1,
        lastDayStr: today,
        totalFed: Math.max(0, Math.floor(Number(prevPet.totalFed) || 0)),
        hatchedAt: Math.max(0, Math.floor(Number(prevPet.hatchedAt) || 0))
      };

      const isFinalStage = !(nextPoke && nextPoke.evoTo);
      let cashBonus = 0;
      if (isFinalStage) {
        cashBonus = PET_CARE_BALANCE.EVO_FINAL_CASH_BONUS;
        addCash(cashBonus);
      }
      const eggRes = tryUnlockNextEggAfterGraduation(nextId, false);
      save();
      return {
        ok: true,
        mode: 'evolve',
        prevId: partnerId,
        nextId: nextId,
        isFinalStage: isFinalStage,
        cashBonus: cashBonus,
        nextEggUnlocked: eggRes.nextEggUnlocked,
        allCuratedEggsCompleted: eggRes.allCuratedEggsCompleted
      };
    }

    prevPet.affection = Math.max(0, (Number(prevPet.affection) || 0) - PET_CARE_BALANCE.BOND_LEVEL_GOAL);
    prevPet.bondLevel = Math.max(1, Math.floor(Number(prevPet.bondLevel) || 1)) + 1;
    const curProf = get();
    curProf.pendingBoxes = (Number(curProf.pendingBoxes) || 0) + 1;
    const eggRes = tryUnlockNextEggAfterGraduation(partnerId, true);
    save();
    return {
      ok: true,
      mode: 'bond_level_up',
      partnerId: partnerId,
      bondLevel: prevPet.bondLevel,
      boxGain: 1,
      nextEggUnlocked: eggRes.nextEggUnlocked,
      allCuratedEggsCompleted: eggRes.allCuratedEggsCompleted
    };
  }

  function setRoamingPets() {
    const synced = syncPetCareClock();
    const care = synced.care;
    const partnerId = synced.partnerId;
    care.roamingIds = [];
    save();
    return {
      ok: true,
      roamingIds: [],
      allHubPetIds: [partnerId]
    };
  }

  function claimHubTreasure() {
    const synced = syncPetCareClock();
    const care = synced.care;
    const partnerId = synced.partnerId;
    const pet = synced.pet;
    const limit = PET_CARE_BALANCE.TREASURE_DAILY_LIMIT;
    if ((care.dailyTreasureCount || 0) >= limit) {
      return { ok: false, reason: 'daily_limit' };
    }

    care.dailyTreasureCount = (care.dailyTreasureCount || 0) + 1;
    const rewardType = (care.dailyTreasureCount % 2 === 1) ? 'berry' : 'cash';
    let amount = 0;
    if (rewardType === 'berry') {
      amount = 1;
      care.berries = Math.max(0, Math.floor(Number(care.berries) || 0)) + amount;
    } else {
      amount = PET_CARE_BALANCE.TREASURE_CASH_REWARD;
      addCash(amount);
    }

    const gMeta = getPartnerGrowthMeta(partnerId);
    const prevTier = calcGrowthTierAndScale(pet.affection, gMeta.affectionGoal);
    const affectionGain = PET_CARE_BALANCE.TREASURE_AFFECTION;
    pet.affection += affectionGain;
    const nextTier = calcGrowthTierAndScale(pet.affection, gMeta.affectionGoal);
    save();

    return {
      ok: true,
      rewardType: rewardType,
      amount: amount,
      affectionGain: affectionGain,
      dailyTreasureCount: care.dailyTreasureCount,
      dailyLimit: limit,
      growthTierUp: nextTier.growthTier > prevTier.growthTier
    };
  }

  function getActiveDungeon() { return get().activeDungeon || null; }
  function saveActiveDungeonForProfile(pid, sessionObj) {
    const id = String(pid || activeProfileId);
    const payload = sessionObj ? clone(sessionObj) : null;
    if (id === activeProfileId) {
      const s = get();
      s.activeDungeon = payload;
      save();
    } else {
      const other = loadProfileById(id);
      other.activeDungeon = payload;
      saveProfileById(id, other);
    }
  }
  function saveActiveDungeon(sessionObj) {
    if (sessionObj && sessionObj.profileId) {
      saveActiveDungeonForProfile(sessionObj.profileId, sessionObj);
      return;
    }
    const s = get();
    s.activeDungeon = sessionObj ? clone(sessionObj) : null;
    save();
  }
  function clearActiveDungeon() {
    const s = get();
    s.activeDungeon = null;
    save();
  }

  function ensureMountainProgressSlot(s, grade, stageIndex) {
    const g = Number(grade) === 2 ? 2 : 1;
    const key = String(Math.max(0, Math.floor(Number(stageIndex) || 0)));
    s.mountainProgress = s.mountainProgress || { 1: {}, 2: {} };
    s.mountainProgress[g] = s.mountainProgress[g] || {};
    if (!s.mountainProgress[g][key]) s.mountainProgress[g][key] = makeDefaultStageProgress();
    else s.mountainProgress[g][key] = sanitizeStageProgress(s.mountainProgress[g][key]);
    return s.mountainProgress[g][key];
  }

  function getMountainProgress(grade, stageIndex) {
    const s = get();
    const g = Number(grade) === 2 ? 2 : (s.grade === 2 ? 2 : 1);
    const key = String(Math.max(0, Math.floor(Number(stageIndex) || 0)));
    const map = (s.mountainProgress && s.mountainProgress[g]) || {};
    return sanitizeStageProgress(map[key]);
  }

  function getDailyMountainClears() {
    const s = get();
    const today = getTodayDateStr();
    if (!s.dailyMountainClears || s.dailyMountainClears.date !== today) {
      s.dailyMountainClears = { date: today, count: 0 };
    }
    return { date: today, count: Math.max(0, Math.floor(Number(s.dailyMountainClears.count) || 0)) };
  }

  function getUnlockedMountainStageCount(grade) {
    const s = get();
    const g = Number(grade) === 2 ? 2 : (s.grade === 2 ? 2 : 1);
    return WorldApp.stages ? WorldApp.stages.getStages(g).length : 1;
  }

  function isMountainStageUnlocked() {
    return true;
  }

  function applyDungeonClear(firstTryCorrect, totalQuestions, stageIndexOverride) {
    const s = get();
    const g = s.grade === 2 ? 2 : 1;
    const total = Math.max(1, Number(totalQuestions) || DUNGEON_QUESTION_COUNT);
    const correct = Math.max(0, Math.min(total, Math.floor(Number(firstTryCorrect) || 0)));
    const stagesList = WorldApp.stages.getStages(g);
    const targetIdx = Math.max(0, Math.min(stagesList.length - 1, stageIndexOverride != null ? Math.floor(Number(stageIndexOverride) || 0) : s.stageIndex));
    const prog = ensureMountainProgressSlot(s, g, targetIdx);
    const ratio = correct / total;

    let stars = 1;
    let tier = 'star1';
    let tierLabel = '끝까지 해냈어!';
    let tierBonusCash = 10;
    let baseBoxes = 1;

    if (correct >= total) {
      stars = 5; tier = 'star5'; tierLabel = '퍼펙트 영웅!'; tierBonusCash = 50; baseBoxes = 2;
    } else if (ratio >= 0.8) {
      stars = 4; tier = 'star4'; tierLabel = '최고의 실력!'; tierBonusCash = 35; baseBoxes = 1;
    } else if (ratio >= 0.6) {
      stars = 3; tier = 'star3'; tierLabel = '멋진 모험가!'; tierBonusCash = 25; baseBoxes = 1;
    } else if (ratio >= 0.4) {
      stars = 2; tier = 'star2'; tierLabel = '씩씩한 도전자!'; tierBonusCash = 15; baseBoxes = 1;
    }

    const daily = getDailyMountainClears();
    const isDailyPeak = daily.count < 3;
    const earnedBoxes = isDailyPeak ? baseBoxes : 0;
    s.dailyMountainClears = { date: daily.date, count: daily.count + 1 };

    const prevBestStars = Math.max(0, Math.min(5, Math.floor(Number(prog.stars) || 0)));
    prog.stars = Math.max(prevBestStars, stars);
    prog.failStreak = 0;
    prog.mastered = prog.stars >= 5;

    s.cash += tierBonusCash;
    s.pendingBoxes += earnedBoxes;
    s.dungeonClears += 1;
    s.totalSolved += total;
    s.dungeonCycle = s.dungeonCycle || { mountain: 1, desert: 1 };
    s.dungeonCycle.mountain = (((Math.floor(Number(s.dungeonCycle.mountain) || 0) + 1) % DUNGEON_WAVE_CYCLE_LEN) + DUNGEON_WAVE_CYCLE_LEN) % DUNGEON_WAVE_CYCLE_LEN;
    s.activeDungeon = null;
    save();

    return {
      outcome: 'clear',
      tier: tier,
      tierLabel: tierLabel,
      stars: stars,
      maxStars: 5,
      bestStars: prog.stars,
      isDailyPeak: isDailyPeak,
      dailyClearCount: s.dailyMountainClears.count,
      unlockedNext: false,
      newlyMastered: false,
      tierBonusCash: tierBonusCash,
      masterBonusCash: 0,
      levelUpBonus: tierBonusCash,
      earnedBoxes: earnedBoxes,
      masterBonusBoxes: 0,
      totalBoxes: earnedBoxes,
      prevStage: WorldApp.stages.getStage(g, targetIdx),
      nextStage: WorldApp.stages.getStage(g, s.stageIndex),
      pendingBoxes: s.pendingBoxes
    };
  }

  function applyTimeAttackResult(grade, stageIndex, elapsedSec, isAllCorrect) {
    const s = get();
    const g = Number(grade) === 2 ? 2 : (s.grade === 2 ? 2 : 1);
    const stagesList = WorldApp.stages.getStages(g);
    const idx = Math.max(0, Math.min(stagesList.length - 1, Math.floor(Number(stageIndex) || 0)));
    const prog = ensureMountainProgressSlot(s, g, idx);
    const prevBest = prog.bestRecordSec;

    if (!isAllCorrect) {
      return { resultType: 'fail', elapsedSec: Math.max(0, Math.round((Number(elapsedSec) || 0) * 100) / 100), prevBest, bestRecordSec: prevBest, diffSec: null, cashGain: 0, boxGain: 0, stage: WorldApp.stages.getStage(g, idx), pendingBoxes: s.pendingBoxes };
    }

    const sec = Math.max(0.01, Math.round((Number(elapsedSec) || 0.01) * 100) / 100);
    let resultType = 'normal', cashGain = 0, boxGain = 0, diffSec = null;
    if (prevBest === null) { resultType = 'first'; prog.bestRecordSec = sec; cashGain = 30; }
    else if (sec < prevBest) { resultType = 'record'; diffSec = Math.round((prevBest - sec) * 100) / 100; prog.bestRecordSec = sec; cashGain = 100; boxGain = 1; }
    else if (sec - prevBest <= 1.0) { resultType = 'close'; diffSec = Math.round((sec - prevBest) * 100) / 100; cashGain = 15; }
    else { diffSec = Math.round((sec - prevBest) * 100) / 100; }

    if (cashGain > 0) s.cash += cashGain;
    if (boxGain > 0) s.pendingBoxes += boxGain;
    s.totalSolved += 3;
    save();
    return { resultType, elapsedSec: sec, prevBest, bestRecordSec: prog.bestRecordSec, diffSec, cashGain, boxGain, stage: WorldApp.stages.getStage(g, idx), pendingBoxes: s.pendingBoxes };
  }

  function getDesertSeenIds() {
    const s = get();
    return Array.isArray(s.desertSeenIds) ? s.desertSeenIds.slice() : [];
  }

  function recordDesertSeenIds(ids, resetBeforeAdd) {
    const s = get();
    const base = resetBeforeAdd ? [] : (Array.isArray(s.desertSeenIds) ? s.desertSeenIds : []);
    s.desertSeenIds = uniq(base.concat(ids || []));
    save();
  }

  function applyDesertClear(correctCount, totalQuestions) {
    const s = get();
    const total = Math.max(1, Number(totalQuestions) || DUNGEON_QUESTION_COUNT);
    s.totalSolved += total;
    s.dungeonCycle = s.dungeonCycle || { mountain: 1, desert: 1 };
    s.dungeonCycle.desert = (((Math.floor(Number(s.dungeonCycle.desert) || 0) + 1) % DUNGEON_WAVE_CYCLE_LEN) + DUNGEON_WAVE_CYCLE_LEN) % DUNGEON_WAVE_CYCLE_LEN;
    save();
    return { correctCount: Math.max(0, Number(correctCount) || 0), totalQuestions: total };
  }

  function getProfileTarget(pid) {
    const id = String(pid || getActiveProfileId());
    const isActive = id === activeProfileId;
    return {
      id: id,
      isActive: isActive,
      prof: isActive ? get() : loadProfileById(id)
    };
  }

  function commitProfileTarget(target) {
    if (target.isActive) save();
    else saveProfileById(target.id, target.prof);
  }

  function getDesertConfig(pid) {
    const target = getProfileTarget(pid);
    const localCfg = sanitizeDesertConfig(target.prof.desertConfig);
    let cloudCfg = null;
    try {
      if (global.MathBank && global.MathBank.state && typeof global.MathBank.state.getDesertConfig === 'function') {
        cloudCfg = global.MathBank.state.getDesertConfig(target.id);
      } else if (WorldApp.bankBridge && typeof WorldApp.bankBridge.getDesertConfig === 'function') {
        cloudCfg = WorldApp.bankBridge.getDesertConfig(target.id);
      }
    } catch (_) {}
    if (cloudCfg && typeof cloudCfg === 'object') {
      const cleanCloud = sanitizeDesertConfig(cloudCfg);
      const localTs = String(localCfg.updatedAt || '');
      const cloudTs = String(cleanCloud.updatedAt || '');
      if (cloudTs && cloudTs > localTs) {
        target.prof.desertConfig = cleanCloud;
        target.prof.nonMathDeck = { configSig: '', items: [] };
        commitProfileTarget(target);
        try {
          if (WorldApp.desertBank && typeof WorldApp.desertBank.resetSharedDeck === 'function') {
            WorldApp.desertBank.resetSharedDeck(target.id);
          }
        } catch (_) {}
        return clone(cleanCloud);
      }
    }
    return clone(localCfg);
  }

  function setDesertConfig(pid, cfg) {
    let targetPid = pid;
    let rawCfg = cfg;
    if (pid && typeof pid === 'object' && cfg === undefined) {
      targetPid = getActiveProfileId();
      rawCfg = pid;
    }
    const target = getProfileTarget(targetPid);
    const next = sanitizeDesertConfig(rawCfg);
    next.updatedAt = new Date().toISOString();
    target.prof.desertConfig = next;
    target.prof.nonMathDeck = { configSig: '', items: [] };
    commitProfileTarget(target);
    try {
      if (WorldApp.desertBank && typeof WorldApp.desertBank.resetSharedDeck === 'function') {
        WorldApp.desertBank.resetSharedDeck(target.id);
      }
    } catch (_) {}
    try {
      if (WorldApp.bankBridge && typeof WorldApp.bankBridge.saveDesertConfig === 'function') {
        WorldApp.bankBridge.saveDesertConfig(target.id, next);
      } else if (global.MathBank && global.MathBank.state && typeof global.MathBank.state.setDesertConfig === 'function') {
        global.MathBank.state.setDesertConfig(next, target.id);
      }
    } catch (_) {}
    return clone(next);
  }

  function recordWordResult(word, isCorrect, pid) {
    const clean = String(word || '').trim();
    if (!clean) return null;
    const key = clean.toLowerCase();
    const target = getProfileTarget(pid);
    target.prof.wrongWords = sanitizeWrongWords(target.prof.wrongWords);
    const hadEntry = !!target.prof.wrongWords[key];
    let graduated = false;
    if (isCorrect) {
      if (hadEntry) {
        target.prof.wrongWords[key].streak = (Number(target.prof.wrongWords[key].streak) || 0) + 1;
        delete target.prof.wrongWords[key];
        graduated = true;
      }
    } else {
      const prev = target.prof.wrongWords[key] || { word: clean, wrongCount: 0, streak: 0, lastWrongAt: '' };
      target.prof.wrongWords[key] = {
        word: clean,
        wrongCount: (Number(prev.wrongCount) || 0) + 1,
        streak: 0,
        lastWrongAt: new Date().toISOString()
      };
    }
    commitProfileTarget(target);
    return {
      word: clean,
      isCorrect: !!isCorrect,
      graduated: graduated,
      remainingCount: Object.keys(target.prof.wrongWords).length
    };
  }

  function getWrongWords(pid) {
    const target = getProfileTarget(pid);
    const map = sanitizeWrongWords(target.prof.wrongWords);
    return Object.keys(map).map(function (k) { return map[k].word; });
  }

  function getNonMathDeck(pid) {
    const target = getProfileTarget(pid);
    return sanitizeNonMathDeck(target.prof.nonMathDeck);
  }

  function saveNonMathDeck(deckObj, pid) {
    const target = getProfileTarget(pid);
    target.prof.nonMathDeck = sanitizeNonMathDeck(deckObj);
    commitProfileTarget(target);
    return clone(target.prof.nonMathDeck);
  }

  function clearNonMathDeck(pid) {
    const target = getProfileTarget(pid);
    target.prof.nonMathDeck = { configSig: '', items: [] };
    commitProfileTarget(target);
    try {
      if (WorldApp.desertBank && typeof WorldApp.desertBank.resetSharedDeck === 'function') {
        WorldApp.desertBank.resetSharedDeck(target.id);
      }
    } catch (_) {}
    return { configSig: '', items: [] };
  }

  function getOwnedWeapons() {
    const s = get();
    const data = global.MythRPG && global.MythRPG.data;
    if (!data) return [];
    return s.unlockedItems.map(function (id) { return data.getItem(id); }).filter(function (it) { return it && it.slot === 'weapon'; });
  }

  function buyEntry(kind, id) {
    const s = get();
    const data = global.MythRPG && global.MythRPG.data;
    if (!data) return { ok: false, reason: '데이터 없음' };
    if (kind === 'hero') {
      const hero = data.getHero(id);
      if (!hero) return { ok: false, reason: '존재하지 않는 영웅' };
      if (s.unlockedHeroes.includes(id)) return { ok: false, reason: '이미 보유 중' };
      const price = getItemPrice(hero.rarity);
      if (s.cash < price) return { ok: false, reason: '캐쉬가 부족해요!' };
      s.cash -= price; s.unlockedHeroes.push(id); s.equipped.heroId = id;
      save(); sync3DUnequipRuntime();
      return { ok: true, entry: hero, price };
    }
    const item = data.getItem(id);
    if (!item) return { ok: false, reason: '존재하지 않는 아이템' };
    if (s.unlockedItems.includes(id)) return { ok: false, reason: '이미 보유 중' };
    const price = getItemPrice(item.rarity);
    if (s.cash < price) return { ok: false, reason: '캐쉬가 부족해요!' };
    s.cash -= price; s.unlockedItems.push(id);
    if (item.slot === 'weapon') { s.equipped.weaponId = id; s.unequipped.weapon = false; }
    else if (item.slot === 'helmet') { s.equipped.helmetId = id; s.unequipped.helmet = false; }
    else if (item.slot === 'outfit') { s.equipped.outfitId = id; s.unequipped.outfit = false; }
    save(); sync3DUnequipRuntime();
    return { ok: true, entry: item, price };
  }

  function equip(slot, id) {
    const s = get();
    if (slot === 'hero') { if (!s.unlockedHeroes.includes(id)) return false; s.equipped.heroId = id; }
    else if (slot === 'weapon') { if (id === null) s.unequipped.weapon = true; else { if (!s.unlockedItems.includes(id)) return false; s.equipped.weaponId = id; s.unequipped.weapon = false; } }
    else if (slot === 'helmet') { if (id === null) s.unequipped.helmet = true; else { if (!s.unlockedItems.includes(id)) return false; s.equipped.helmetId = id; s.unequipped.helmet = false; } }
    else if (slot === 'outfit') { if (id === null) s.unequipped.outfit = true; else { if (!s.unlockedItems.includes(id)) return false; s.equipped.outfitId = id; s.unequipped.outfit = false; } }
    save(); sync3DUnequipRuntime();
    return true;
  }

  function toggleUnequip(slot) {
    const s = get();
    if (slot !== 'helmet' && slot !== 'outfit' && slot !== 'weapon') return false;
    s.unequipped[slot] = !s.unequipped[slot];
    save(); sync3DUnequipRuntime();
    return s.unequipped[slot];
  }

  function openRewardBox() {
    const s = get();
    const data = global.MythRPG && global.MythRPG.data;
    if (!data || s.pendingBoxes <= 0) return null;
    s.pendingBoxes -= 1;
    const forceItem = s.cashMissStreak >= 4;
    const masterRoll = Math.random() * 100;
    const isItemDrop = forceItem || masterRoll >= 65;

    if (!isItemDrop) {
      s.cashMissStreak += 1;
      let cashGain = 30, cashTierLabel = '소박한 캐쉬 주머니', cashColor = '#0EA5E9';
      if (masterRoll < 40) { cashGain = 30; cashTierLabel = '반짝 캐쉬 주머니'; cashColor = '#0EA5E9'; }
      else if (masterRoll < 58) { cashGain = 60; cashTierLabel = '두둑한 보물 주머니'; cashColor = '#8B5CF6'; }
      else { cashGain = 120; cashTierLabel = '대박 황금 주머니!'; cashColor = '#F59E0B'; }
      s.cash += cashGain;
      save();
      return { rewardType: 'cash', cashAmount: cashGain, title: cashTierLabel, color: cashColor, cashMissStreak: s.cashMissStreak, remainingBoxes: s.pendingBoxes };
    }

    s.cashMissStreak = 0;
    const rRoll = Math.random() * 35;
    let rarity = 'common';
    if (rRoll < 1) rarity = 'legendary';
    else if (rRoll < 5) rarity = 'epic';
    else if (rRoll < 15) rarity = 'rare';

    const heroes = (data.HEROES || []).filter(function (h) { return h.id !== 'apollo_kid' && h.rarity === rarity; }).map(function (h) { return { kind: 'hero', slot: 'hero', slotLabel: '영웅', id: h.id, name: h.name, rarity: h.rarity }; });
    const items = (data.ITEMS || []).filter(function (it) { return it.id !== 'weapon_wood' && it.rarity === rarity; }).map(function (it) { return { kind: 'item', slot: it.slot, slotLabel: it.slotLabel, id: it.id, name: it.name, rarity: it.rarity }; });
    let pool = heroes.concat(items);
    if (!pool.length) pool = (data.ITEMS || []).map(function (it) { return { kind: 'item', slot: it.slot, slotLabel: it.slotLabel, id: it.id, name: it.name, rarity: it.rarity }; });
    const picked = pool[Math.floor(Math.random() * pool.length)];
    const price = getItemPrice(picked.rarity);
    let isDuplicate = false;

    if (picked.kind === 'hero') {
      if (s.unlockedHeroes.includes(picked.id)) { isDuplicate = true; s.cash += price; }
      else s.unlockedHeroes.push(picked.id);
    } else {
      if (s.unlockedItems.includes(picked.id)) { isDuplicate = true; s.cash += price; }
      else s.unlockedItems.push(picked.id);
    }

    save();
    return {
      rewardType: 'item', pityTriggered: forceItem, kind: picked.kind, slot: picked.slot, slotLabel: picked.slotLabel,
      id: picked.id, name: picked.name, rarity: picked.rarity, rarityInfo: getRarityInfo(picked.rarity),
      isDuplicate, refundCash: isDuplicate ? price : 0, remainingBoxes: s.pendingBoxes
    };
  }

  function getGradeStageIndex(grade) {
    const g = Number(grade) === 2 ? 2 : 1;
    const s = get();
    if (s.grade === g) return s.stageIndex;
    return Math.max(0, Number((s.stageIndexByGrade && s.stageIndexByGrade[g]) || 0));
  }

  function setGradeStageIndex(grade, idx) {
    const g = Number(grade) === 2 ? 2 : 1;
    const list = WorldApp.stages.getStages(g);
    const clamped = Math.max(0, Math.min(list.length - 1, Math.floor(Number(idx) || 0)));
    const s = get();
    s.stageIndexByGrade = s.stageIndexByGrade || { 1: 0, 2: 0 };
    s.stageIndexByGrade[g] = clamped;
    if (s.grade === g && s.stageIndex !== clamped) {
      s.stageIndex = clamped;
      s.maxStageIndex = Math.max(s.maxStageIndex, clamped);
      s.activeDungeon = null;
    }
    save();
    return clamped;
  }

  function unlockAllEquipment() {
    const s = get();
    const data = global.MythRPG && global.MythRPG.data;
    if (!data) return false;
    s.unlockedHeroes = uniq((data.HEROES || []).map(function (h) { return h.id; }));
    s.unlockedItems = uniq((data.ITEMS || []).map(function (it) { return it.id; }));
    save();
    return true;
  }

  function resetEquipmentOnly() {
    const s = get();
    s.cash = 0; s.pendingBoxes = 0; s.cashMissStreak = 0;
    s.unlockedHeroes = ['apollo_kid']; s.unlockedItems = ['weapon_wood'];
    s.equipped = { heroId: 'apollo_kid', helmetId: null, outfitId: null, weaponId: 'weapon_wood' };
    s.unequipped = { helmet: false, outfit: false, weapon: false };
    save(); sync3DUnequipRuntime();
    return s;
  }

  function saveSnapshot() {
    save();
    const profilesData = {};
    profilesList.forEach(function (m) {
      profilesData[m.id] = m.id === activeProfileId ? clone(get()) : loadProfileById(m.id);
    });
    const snap = { version: 3, savedAt: Date.now(), activeProfileId, profilesList: clone(profilesList), profilesData };
    try { global.localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snap)); } catch (_) {}
    return snap;
  }

  function getSnapshotMeta() {
    try {
      const raw = global.localStorage.getItem(SNAPSHOT_KEY);
      if (!raw) return null;
      const snap = JSON.parse(raw);
      return snap && snap.savedAt ? snap : null;
    } catch (_) { return null; }
  }

  function restoreSnapshot() {
    const snap = getSnapshotMeta();
    if (!snap) return false;
    if (snap.version === 3 && Array.isArray(snap.profilesList) && snap.profilesData) {
      profilesList = clone(snap.profilesList);
      saveProfilesList();
      profilesList.forEach(function (m) {
        if (snap.profilesData[m.id]) saveProfileById(m.id, snap.profilesData[m.id]);
      });
      activeProfileId = snap.activeProfileId || (profilesList[0] && profilesList[0].id) || 'p1';
      profile = loadProfileById(activeProfileId);
      save(); sync3DUnequipRuntime();
      return true;
    }
    if (snap.g1 && snap.g2) {
      saveProfileById('p2', snap.g1); saveProfileById('p1', snap.g2);
      activeProfileId = snap.activeGrade === 2 ? 'p1' : 'p2';
      profile = loadProfileById(activeProfileId);
      save(); sync3DUnequipRuntime();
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
    save();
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
    swapRawLocalStorageKeys(PLAY_TIME_USED_PREFIX + 'p1', PLAY_TIME_USED_PREFIX + 'p2');
    swapRawLocalStorageKeys('mw2_arcade_store_p_p1', 'mw2_arcade_store_p_p2');
    swapRawLocalStorageKeys('mw_desert_daily_words_v1_p1', 'mw_desert_daily_words_v1_p2');

    if (activeProfileId === 'p1') activeProfileId = 'p2';
    else if (activeProfileId === 'p2') activeProfileId = 'p1';

    profile = loadProfileById(activeProfileId);
    save();
    sync3DUnequipRuntime();
    return { activeProfileId: activeProfileId, activeName: profile.name, grade: profile.grade };
  }

  function updateSettings(patch) {
    const s = get();
    Object.assign(s.settings, patch || {});
    save();
    return s.settings;
  }

  /* ===================== 크리스마스 이벤트 & 산타 확정 3종 선물 ===================== */
  function getChristmasMode() {
    try {
      const raw = String(global.localStorage.getItem(CHRISTMAS_MODE_KEY) || '').trim().toLowerCase();
      if (raw === 'on' || raw === 'off' || raw === 'auto') return raw;
    } catch (_) {}
    return 'auto';
  }

  function setChristmasMode(mode) {
    const clean = String(mode || '').trim().toLowerCase();
    const next = (clean === 'on' || clean === 'off') ? clean : 'auto';
    try { global.localStorage.setItem(CHRISTMAS_MODE_KEY, next); } catch (_) {}
    return next;
  }

  function isChristmasEventActive(dateOverrideStr) {
    const mode = getChristmasMode();
    if (mode === 'on') return true;
    if (mode === 'off') return false;
    const today = (typeof dateOverrideStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateOverrideStr))
      ? dateOverrideStr
      : getTodayDateStr();
    return today <= CHRISTMAS_END_DATE;
  }

  function getChristmasGiftStatus(pid, dateOverrideStr) {
    const target = getProfileTarget(pid);
    const gift = sanitizeChristmasGift(target.prof.christmasGift);
    target.prof.christmasGift = gift;
    const today = (typeof dateOverrideStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateOverrideStr))
      ? dateOverrideStr
      : getTodayDateStr();
    const claimedToday = gift.lastClaimDate === today;
    return {
      profileId: target.id,
      mode: getChristmasMode(),
      eventActive: isChristmasEventActive(today),
      today: today,
      endDate: CHRISTMAS_END_DATE,
      isFinalDay: today === CHRISTMAS_END_DATE,
      claimedToday: claimedToday,
      lastClaimDate: gift.lastClaimDate,
      totalClaims: gift.totalClaims
    };
  }

  function hasClaimedChristmasGiftToday(pid, dateOverrideStr) {
    return getChristmasGiftStatus(pid, dateOverrideStr).claimedToday;
  }

  function resetChristmasGiftToday(pid) {
    const target = getProfileTarget(pid);
    const gift = sanitizeChristmasGift(target.prof.christmasGift);
    gift.lastClaimDate = '';
    target.prof.christmasGift = gift;
    commitProfileTarget(target);
    return getChristmasGiftStatus(target.id);
  }

  function claimChristmasGiftPack(dateOverrideStr) {
    const s = get();
    const data = global.MythRPG && global.MythRPG.data;
    if (!data) return { ok: false, reason: 'no_data' };

    const today = (typeof dateOverrideStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateOverrideStr))
      ? dateOverrideStr
      : getTodayDateStr();
    s.christmasGift = sanitizeChristmasGift(s.christmasGift);
    if (s.christmasGift.lastClaimDate === today) {
      return { ok: false, reason: 'already_claimed', today: today };
    }

    const heroes = (data.HEROES || [])
      .filter(function (h) { return h && h.id && h.id !== 'apollo_kid'; })
      .map(function (h) {
        return { kind: 'hero', slot: 'hero', slotLabel: '영웅', id: h.id, name: h.name, rarity: h.rarity || 'common' };
      });
    const items = (data.ITEMS || [])
      .filter(function (it) { return it && it.id && it.id !== 'weapon_wood'; })
      .map(function (it) {
        return { kind: 'item', slot: it.slot, slotLabel: it.slotLabel || '장비', id: it.id, name: it.name, rarity: it.rarity || 'common' };
      });
    const allPool = heroes.concat(items);
    if (!allPool.length) return { ok: false, reason: 'empty_pool' };

    const isOwned = function (entry) {
      return entry.kind === 'hero'
        ? s.unlockedHeroes.includes(entry.id)
        : s.unlockedItems.includes(entry.id);
    };
    const entryKey = function (entry) { return entry.kind + ':' + entry.id; };
    const pickRandom = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };

    const pickedKeys = {};
    const pickedEntries = [];

    // 슬롯 1: 전설 또는 영웅 등급 최소 1개 보장 (미보유 우선)
    const highTierPool = allPool.filter(function (e) {
      return e.rarity === 'legendary' || e.rarity === 'epic';
    });
    const highTierUnowned = highTierPool.filter(function (e) { return !isOwned(e); });
    const slot1Pool = highTierUnowned.length
      ? highTierUnowned
      : (highTierPool.length ? highTierPool : allPool);
    const firstPick = pickRandom(slot1Pool);
    if (firstPick) {
      pickedKeys[entryKey(firstPick)] = true;
      pickedEntries.push(firstPick);
    }

    // 슬롯 2, 3: 이미 뽑은 항목 제외 · 미보유 우선, 부족하면 전체 풀에서 추첨
    while (pickedEntries.length < 3) {
      const remaining = allPool.filter(function (e) { return !pickedKeys[entryKey(e)]; });
      if (!remaining.length) break;
      const remUnowned = remaining.filter(function (e) { return !isOwned(e); });
      const pool = remUnowned.length ? remUnowned : remaining;
      const picked = pickRandom(pool);
      if (!picked) break;
      pickedKeys[entryKey(picked)] = true;
      pickedEntries.push(picked);
    }

    // 원자적 지급 & 저장 (개봉 중 닫기/새로고침에도 중복 수령/유실 방지)
    let totalRefundCash = 0;
    const rewards = pickedEntries.map(function (picked, idx) {
      const price = getItemPrice(picked.rarity);
      let isDuplicate = false;
      if (picked.kind === 'hero') {
        if (s.unlockedHeroes.includes(picked.id)) {
          isDuplicate = true;
          s.cash += price;
        } else {
          s.unlockedHeroes.push(picked.id);
        }
      } else {
        if (s.unlockedItems.includes(picked.id)) {
          isDuplicate = true;
          s.cash += price;
        } else {
          s.unlockedItems.push(picked.id);
        }
      }
      const refundCash = isDuplicate ? price : 0;
      totalRefundCash += refundCash;
      return {
        rewardType: 'item',
        kind: picked.kind,
        slot: picked.slot,
        slotLabel: picked.slotLabel,
        id: picked.id,
        name: picked.name,
        rarity: picked.rarity,
        rarityInfo: getRarityInfo(picked.rarity),
        isDuplicate: isDuplicate,
        refundCash: refundCash,
        guaranteedHighTier: idx === 0
      };
    });

    s.christmasGift.lastClaimDate = today;
    s.christmasGift.totalClaims = Math.max(0, Math.floor(Number(s.christmasGift.totalClaims) || 0)) + 1;
    save();

    return {
      ok: true,
      claimedDate: today,
      totalClaims: s.christmasGift.totalClaims,
      totalRefundCash: totalRefundCash,
      rewards: rewards
    };
  }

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
    recordQuizAnswerForBerries, grantBerries, feedPartnerPet, cleanHubPoop,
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
