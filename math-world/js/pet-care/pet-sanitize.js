/* =========================================================
   js/pet-care/pet-sanitize.js · 포켓몬 돌봄 기본 스키마·정규화·성장/알 계산 헬퍼
   - pet-config.js / state.js 이후, pet-state.js 직전 로드 (Classic Script IIFE)
   - WorldApp.petSanitize 공개 (WorldApp.petState에서도 재노출)
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const cfg = WorldApp.petConfig || {};
  const PET_CARE_BALANCE = cfg.PET_CARE_BALANCE || {};

  function getTodayDateStr() {
    if (WorldApp.state && typeof WorldApp.state.getTodayDateStr === 'function') {
      return WorldApp.state.getTodayDateStr();
    }
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function makeDefaultPetRecord() {
    return {
      hunger: 80,
      cleanliness: 100,
      affection: 0,
      bondLevel: 1,
      daysTogether: 1,
      lastDayStr: getTodayDateStr(),
      hatchedAt: 0,
      totalFed: 0,
      totalBathed: 0,
      totalFetched: 0,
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
    const c = raw.cleanliness != null ? Number(raw.cleanliness) : NaN;
    const cMin = PET_CARE_BALANCE.CLEAN_MIN != null ? PET_CARE_BALANCE.CLEAN_MIN : 20;
    const cMax = PET_CARE_BALANCE.CLEAN_MAX != null ? PET_CARE_BALANCE.CLEAN_MAX : 100;
    base.cleanliness = Number.isFinite(c) ? Math.max(cMin, Math.min(cMax, Math.round(c * 100) / 100)) : 100;
    base.affection = Math.max(0, Math.floor(Number(raw.affection) || 0));
    base.bondLevel = Math.max(1, Math.floor(Number(raw.bondLevel) || 1));
    base.daysTogether = Math.max(1, Math.floor(Number(raw.daysTogether) || 1));
    base.lastDayStr = raw.lastDayStr ? String(raw.lastDayStr) : getTodayDateStr();
    base.hatchedAt = Math.max(0, Math.floor(Number(raw.hatchedAt) || 0));
    base.totalFed = Math.max(0, Math.floor(Number(raw.totalFed) || 0));
    base.totalBathed = Math.max(0, Math.floor(Number(raw.totalBathed) || 0));
    base.totalFetched = Math.max(0, Math.floor(Number(raw.totalFetched) || 0));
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

  function getValidAccessoryIds() {
    const list = (WorldApp.petConfig && Array.isArray(WorldApp.petConfig.PET_ACCESSORY_CATALOG))
      ? WorldApp.petConfig.PET_ACCESSORY_CATALOG : [];
    const set = new Set();
    for (let i = 0; i < list.length; i++) {
      if (list[i] && list[i].id) set.add(String(list[i].id));
    }
    return set;
  }

  function sanitizeUnlockedAccessories(rawList) {
    if (!Array.isArray(rawList)) return [];
    const valid = getValidAccessoryIds();
    const seen = new Set();
    const out = [];
    for (let i = 0; i < rawList.length; i++) {
      const id = String(rawList[i] || '').trim();
      if (!id || !valid.has(id) || seen.has(id)) continue;
      seen.add(id);
      out.push(id);
    }
    return out;
  }

  function sanitizeEquippedAccessoryByPet(rawMap, unlockedList) {
    if (!rawMap || typeof rawMap !== 'object') return {};
    const unlockedSet = new Set(Array.isArray(unlockedList) ? unlockedList : []);
    const out = {};
    Object.keys(rawMap).forEach(function (k) {
      const idNum = Math.floor(Number(k));
      const accId = String(rawMap[k] || '').trim();
      if (!Number.isFinite(idNum) || idNum < 1 || !accId || !unlockedSet.has(accId)) return;
      out[String(idNum)] = accId;
    });
    return out;
  }

  function makeDefaultPetCare() {
    return {
      berries: PET_CARE_BALANCE.STARTER_BERRIES,
      goldenBerries: 0,
      rainbowCakes: 0,
      berryProgressCount: 0,
      followMode: true,
      lastTickAt: Date.now(),
      lastDailyDate: getTodayDateStr(),
      dailyPoopSpawnedDate: '',
      dailyPetCount: 0,
      dailyBathCount: 0,
      dailyFetchCount: 0,
      dailyFeedAffection: 0,
      dailyTreasureCount: 0,
      unlockedAccessories: [],
      equippedAccessoryByPet: {},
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
        pendingFinalBaseId: 0,
        targetBaseId: 0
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
    if (raw.rainbowCakes != null && Number.isFinite(Number(raw.rainbowCakes))) {
      base.rainbowCakes = Math.max(0, Math.floor(Number(raw.rainbowCakes)));
    }
    base.berryProgressCount = Math.max(0, Math.floor(Number(raw.berryProgressCount) || 0));
    base.followMode = raw.followMode !== false;
    const lt = Number(raw.lastTickAt);
    base.lastTickAt = (Number.isFinite(lt) && lt > 0) ? Math.floor(lt) : Date.now();
    base.lastDailyDate = raw.lastDailyDate ? String(raw.lastDailyDate) : getTodayDateStr();
    base.dailyPoopSpawnedDate = raw.dailyPoopSpawnedDate ? String(raw.dailyPoopSpawnedDate) : '';
    base.dailyPetCount = Math.max(0, Math.floor(Number(raw.dailyPetCount) || 0));
    base.dailyBathCount = Math.max(0, Math.floor(Number(raw.dailyBathCount) || 0));
    base.dailyFetchCount = Math.max(0, Math.floor(Number(raw.dailyFetchCount) || 0));
    base.dailyFeedAffection = Math.max(0, Math.floor(Number(raw.dailyFeedAffection) || 0));
    base.dailyTreasureCount = Math.max(0, Math.floor(Number(raw.dailyTreasureCount) || 0));
    base.unlockedAccessories = sanitizeUnlockedAccessories(raw.unlockedAccessories);
    base.equippedAccessoryByPet = sanitizeEquippedAccessoryByPet(raw.equippedAccessoryByPet, base.unlockedAccessories);
    base.roamingIds = [];
    base.poops = sanitizeHubPoops(raw.poops);
    if (raw.egg && typeof raw.egg === 'object') {
      const rawPending = Math.max(0, Math.floor(Number(raw.egg.pendingFinalBaseId) || 0));
      const validPending = PET_CARE_BALANCE.CURATED_EGG_CHAINS[rawPending] ? rawPending : 0;
      const hatchedIds = sanitizeHatchedBaseIds(raw.egg.hatchedBaseIds);
      const rawTarget = Math.max(0, Math.floor(Number(raw.egg.targetBaseId) || 0));
      const isEggActive = raw.egg.active !== false;
      const validTarget = (isEggActive && PET_CARE_BALANCE.CURATED_EGG_POOL.indexOf(rawTarget) >= 0 && hatchedIds.indexOf(rawTarget) < 0)
        ? rawTarget : 0;
      base.egg = {
        active: isEggActive,
        warmth: Math.max(0, Math.min(PET_CARE_BALANCE.EGG_GOAL_POINTS, Math.floor(Number(raw.egg.warmth) || 0))),
        dailyWarmth: Math.max(0, Math.min(PET_CARE_BALANCE.EGG_DAILY_WARM_CAP, Math.floor(Number(raw.egg.dailyWarmth) || 0))),
        daysTended: Math.max(0, Math.floor(Number(raw.egg.daysTended) || 0)),
        lastDayStr: raw.egg.lastDayStr ? String(raw.egg.lastDayStr) : '',
        hatchedAt: Math.max(0, Math.floor(Number(raw.egg.hatchedAt) || 0)),
        hatchedPokemonId: Math.max(0, Math.floor(Number(raw.egg.hatchedPokemonId) || 0)),
        hatchedBaseIds: hatchedIds,
        pendingFinalBaseId: validPending,
        targetBaseId: validTarget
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
        base.egg.targetBaseId = 0;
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

  function ensurePetRecord(care, partnerId) {
    const key = String(Math.max(1, Math.floor(Number(partnerId) || 25)));
    if (!care.pets || typeof care.pets !== 'object') care.pets = {};
    care.pets[key] = care.pets[key] ? sanitizePetRecord(care.pets[key]) : makeDefaultPetRecord();
    return care.pets[key];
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

  function spawnOneHubPoop(care, source) {
    const spots = (WorldApp.petConfig && WorldApp.petConfig.HUB_POOP_SPOTS) || [];
    if (!Array.isArray(care.poops)) care.poops = [];
    if (care.poops.length >= PET_CARE_BALANCE.MAX_HUB_POOPS) return null;
    const available = spots.filter(function (spot) {
      return !care.poops.some(function (p) { return Math.hypot(p.x - spot.x, p.z - spot.z) < 1.2; });
    });
    if (!available.length) return null;
    const spot = available[Math.floor(Math.random() * available.length)];
    const poop = {
      id: 'poop_' + getTodayDateStr() + '_' + Date.now() + '_' + Math.floor(Math.random() * 10000),
      x: spot.x, z: spot.z, source: source === 'feed' ? 'feed' : 'daily'
    };
    care.poops.push(poop);
    return poop;
  }

  WorldApp.petSanitize = {
    makeDefaultPetRecord: makeDefaultPetRecord,
    sanitizePetRecord: sanitizePetRecord,
    sanitizeHubPoops: sanitizeHubPoops,
    makeDefaultPetCare: makeDefaultPetCare,
    sanitizeHatchedBaseIds: sanitizeHatchedBaseIds,
    sanitizePetCare: sanitizePetCare,
    ensurePetRecord: ensurePetRecord,
    getPartnerGrowthMeta: getPartnerGrowthMeta,
    calcGrowthTierAndScale: calcGrowthTierAndScale,
    calcEggMeta: calcEggMeta,
    spawnOneHubPoop: spawnOneHubPoop
  };
})(window);
