/* =========================================================
   js/pet-care/pet-state.js · 파트너 포켓몬 돌봄 상태·알·먹이·응가·진화·보물 모듈
   - state.js & pet-sanitize.js 직후 로드 (Classic Script IIFE)
   - WorldApp.petConfig / WorldApp.petSanitize / WorldApp.state 연동, WorldApp.petState 공개
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const cfg = WorldApp.petConfig || {};
  const PET_CARE_BALANCE = cfg.PET_CARE_BALANCE || {};
  const HUB_POOP_SPOTS = cfg.HUB_POOP_SPOTS || [];
  const san = WorldApp.petSanitize || {};

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function getTodayDateStr() {
    if (WorldApp.state && typeof WorldApp.state.getTodayDateStr === 'function') {
      return WorldApp.state.getTodayDateStr();
    }
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function getPokemonState() { return WorldApp.state.getPokemonState(); }
  function getProfile() { return WorldApp.state.get(); }
  function save() { WorldApp.state.save(); }
  function addCash(amount) { return WorldApp.state.addCash(amount); }

  function ensureEggTargetBaseId(egg) {
    if (!egg || !egg.active) return false;
    const pool = PET_CARE_BALANCE.CURATED_EGG_POOL || [];
    const hatched = Array.isArray(egg.hatchedBaseIds) ? egg.hatchedBaseIds : [];
    const cur = Math.floor(Number(egg.targetBaseId) || 0);
    if (cur > 0 && pool.indexOf(cur) >= 0 && hatched.indexOf(cur) < 0) return false;
    const remaining = pool.filter(function (id) { return hatched.indexOf(id) < 0; });
    const next = remaining.length ? remaining[Math.floor(Math.random() * remaining.length)] : 0;
    if (egg.targetBaseId === next) return false;
    egg.targetBaseId = next;
    return true;
  }

  function syncPetCareClock() {
    const pk = getPokemonState();
    const care = pk.care;
    const partnerId = Math.max(1, Math.floor(Number(pk.partnerId) || 25));
    const pet = san.ensurePetRecord(care, partnerId);
    const now = Date.now(), today = getTodayDateStr();
    let dirty = false;

    const elapsedMs = Math.max(0, now - (Number(care.lastTickAt) || now));
    if (elapsedMs >= 60000) {
      const hrs = elapsedMs / 3600000;
      const decay = hrs * PET_CARE_BALANCE.HUNGER_DECAY_PER_HOUR;
      const nextHunger = Math.max(PET_CARE_BALANCE.HUNGER_MIN, Math.min(PET_CARE_BALANCE.HUNGER_MAX, Math.round((pet.hunger - decay) * 100) / 100));
      if (nextHunger !== pet.hunger) { pet.hunger = nextHunger; dirty = true; }
      const cMin = PET_CARE_BALANCE.CLEAN_MIN != null ? PET_CARE_BALANCE.CLEAN_MIN : 20;
      const cMax = PET_CARE_BALANCE.CLEAN_MAX != null ? PET_CARE_BALANCE.CLEAN_MAX : 100;
      const cDecay = hrs * (PET_CARE_BALANCE.CLEAN_DECAY_PER_HOUR != null ? PET_CARE_BALANCE.CLEAN_DECAY_PER_HOUR : 2.5);
      const curClean = pet.cleanliness != null ? Number(pet.cleanliness) : 100;
      const nextClean = Math.max(cMin, Math.min(cMax, Math.round((curClean - cDecay) * 100) / 100));
      if (nextClean !== pet.cleanliness) { pet.cleanliness = nextClean; dirty = true; }
      care.lastTickAt = now; dirty = true;
    }

    if (care.lastDailyDate !== today) {
      care.dailyPetCount = 0; care.dailyBathCount = 0; care.dailyFetchCount = 0;
      care.dailyFeedAffection = 0; care.dailyTreasureCount = 0;
      care.egg.dailyWarmth = 0; care.lastDailyDate = today; dirty = true;
    }
    if (!Array.isArray(care.roamingIds) || care.roamingIds.length > 0) { care.roamingIds = []; dirty = true; }
    if (!Array.isArray(care.poops)) { care.poops = []; dirty = true; }

    if (care.dailyPoopSpawnedDate !== today) {
      const needed = Math.max(0, PET_CARE_BALANCE.DAILY_POOP_COUNT - care.poops.length);
      if (needed > 0) {
        const available = HUB_POOP_SPOTS.filter(function (spot) {
          return !care.poops.some(function (p) { return Math.hypot(p.x - spot.x, p.z - spot.z) < 1.2; });
        });
        for (let i = 0; i < needed && available.length > 0; i++) {
          const spot = available.splice(Math.floor(Math.random() * available.length), 1)[0];
          care.poops.push({ id: 'poop_' + today + '_' + Date.now() + '_' + i + '_' + Math.floor(Math.random() * 1000), x: spot.x, z: spot.z, source: 'daily' });
        }
      }
      care.dailyPoopSpawnedDate = today; dirty = true;
    }

    if (pet.lastDayStr !== today) {
      if (pet.lastDayStr) pet.daysTogether = Math.max(1, Math.floor(Number(pet.daysTogether) || 1)) + 1;
      pet.lastDayStr = today; dirty = true;
    }
    if (ensureEggTargetBaseId(care.egg)) dirty = true;
    if (dirty) save();
    return { pk: pk, care: care, partnerId: partnerId, pet: pet };
  }

  function getPetCareBalance() { return Object.assign({}, PET_CARE_BALANCE); }

  function getPetCareState() {
    const synced = syncPetCareClock();
    const pk = synced.pk, care = synced.care, cards = (pk && pk.cards) || {};
    const hatchedBaseIds = Array.isArray(care.egg.hatchedBaseIds) ? care.egg.hatchedBaseIds : [];
    const ownedHubPetIds = [cards['26'] ? 26 : 25];
    hatchedBaseIds.forEach(function (baseId) {
      const chain = PET_CARE_BALANCE.CURATED_EGG_CHAINS[baseId];
      if (!chain || !Array.isArray(chain.chainIds)) return;
      let highestId = 0;
      for (let i = chain.chainIds.length - 1; i >= 0; i--) {
        const cid = Number(chain.chainIds[i]);
        if (cards[String(cid)]) { highestId = cid; break; }
      }
      if (highestId > 0 && ownedHubPetIds.indexOf(highestId) < 0) ownedHubPetIds.push(highestId);
    });

    let partnerId = synced.partnerId, pet = synced.pet;
    if (ownedHubPetIds.indexOf(partnerId) < 0) {
      partnerId = ownedHubPetIds[0] || 25;
      pk.partnerId = partnerId;
      pet = san.ensurePetRecord(care, partnerId);
      save();
    }

    const gMeta = san.getPartnerGrowthMeta(partnerId);
    const tierInfo = san.calcGrowthTierAndScale(pet.affection, gMeta.affectionGoal);
    const evoToId = gMeta.evoTo ? Number(gMeta.evoTo) : null;
    const canEvolve = evoToId
      ? !!(pet.affection >= gMeta.affectionGoal && pet.daysTogether >= gMeta.minDaysRequired)
      : !!(pet.affection >= gMeta.affectionGoal);
    const eggMeta = san.calcEggMeta(care.egg);
    const remainingEggPool = PET_CARE_BALANCE.CURATED_EGG_POOL.filter(function (id) { return hatchedBaseIds.indexOf(id) < 0; });
    const pendingFinalBaseId = Number(care.egg.pendingFinalBaseId) || 0;
    const pendingFinalChain = PET_CARE_BALANCE.CURATED_EGG_CHAINS[pendingFinalBaseId]
      ? clone(PET_CARE_BALANCE.CURATED_EGG_CHAINS[pendingFinalBaseId]) : null;
    const targetChain = PET_CARE_BALANCE.CURATED_EGG_CHAINS[Number(care.egg.targetBaseId) || 0];
    const eggTheme = (targetChain && targetChain.eggTheme) ? targetChain.eggTheme : 'normal';
    const allCuratedEggsHatched = remainingEggPool.length === 0 && !care.egg.active && !pendingFinalBaseId;
    const affectionRatio = gMeta.affectionGoal > 0 ? (pet.affection / gMeta.affectionGoal) : 0;
    const canFindTreasure = (care.dailyTreasureCount || 0) < PET_CARE_BALANCE.TREASURE_DAILY_LIMIT &&
      (affectionRatio >= PET_CARE_BALANCE.TREASURE_MIN_AFFECTION_RATIO || (pet.bondLevel || 1) >= 2);
    return {
      care: clone(care), partnerId: partnerId, pet: clone(pet),
      affectionGoal: gMeta.affectionGoal, minDaysRequired: gMeta.minDaysRequired,
      stageScale: tierInfo.stageScale, growthTier: tierInfo.growthTier,
      canEvolve: canEvolve, evoToId: evoToId,
      ownedHubPetIds: ownedHubPetIds, roamingIds: [], allHubPetIds: [partnerId],
      canFindTreasure: canFindTreasure, egg: clone(care.egg), eggTheme: eggTheme,
      eggGoal: eggMeta.eggGoal, eggMinDays: eggMeta.eggMinDays,
      crackStage: eggMeta.crackStage, canHatch: eggMeta.canHatch,
      remainingEggPool: remainingEggPool, hatchedEggCount: hatchedBaseIds.length,
      totalEggPoolCount: PET_CARE_BALANCE.CURATED_EGG_POOL.length,
      pendingFinalBaseId: pendingFinalBaseId, pendingFinalChain: pendingFinalChain,
      allCuratedEggsHatched: allCuratedEggsHatched
    };
  }

  function petPartner() {
    const synced = syncPetCareClock(), care = synced.care, partnerId = synced.partnerId, pet = synced.pet;
    const gMeta = san.getPartnerGrowthMeta(partnerId);
    const prevTier = san.calcGrowthTierAndScale(pet.affection, gMeta.affectionGoal);
    const limit = PET_CARE_BALANCE.DAILY_PET_LIMIT;
    let gained = false, gain = 0, tier = prevTier;
    if (care.dailyPetCount < limit) {
      gained = true; gain = PET_CARE_BALANCE.PET_AFFECTION;
      pet.affection += gain; care.dailyPetCount += 1; save();
      tier = san.calcGrowthTierAndScale(pet.affection, gMeta.affectionGoal);
    }
    return {
      gained: gained, gain: gain, partnerId: partnerId, affection: pet.affection,
      affectionGoal: gMeta.affectionGoal, daysTogether: pet.daysTogether,
      count: care.dailyPetCount, limit: limit,
      growthTier: tier.growthTier, stageScale: tier.stageScale,
      growthTierUp: gained && tier.growthTier > prevTier.growthTier
    };
  }

  function bathPartnerPet() {
    const synced = syncPetCareClock(), care = synced.care, partnerId = synced.partnerId, pet = synced.pet;
    const gMeta = san.getPartnerGrowthMeta(partnerId);
    const prevTier = san.calcGrowthTierAndScale(pet.affection, gMeta.affectionGoal);
    const limit = PET_CARE_BALANCE.DAILY_BATH_LIMIT || 2;
    const cMax = PET_CARE_BALANCE.CLEAN_MAX || 100;
    pet.cleanliness = cMax;
    pet.totalBathed = Math.max(0, Math.floor(Number(pet.totalBathed) || 0)) + 1;
    let gained = false, gain = 0;
    if ((care.dailyBathCount || 0) < limit) {
      gained = true; gain = PET_CARE_BALANCE.BATH_AFFECTION || 5;
      pet.affection += gain;
      care.dailyBathCount = (care.dailyBathCount || 0) + 1;
    }
    care.lastTickAt = Date.now();
    save();
    const tier = san.calcGrowthTierAndScale(pet.affection, gMeta.affectionGoal);
    return {
      ok: true, gained: gained, gain: gain, partnerId: partnerId,
      cleanliness: pet.cleanliness, totalBathed: pet.totalBathed,
      affection: pet.affection, affectionGoal: gMeta.affectionGoal,
      count: care.dailyBathCount, limit: limit,
      growthTier: tier.growthTier, stageScale: tier.stageScale,
      growthTierUp: gained && tier.growthTier > prevTier.growthTier,
      careState: getPetCareState()
    };
  }

  function buyRainbowCake() {
    const synced = syncPetCareClock(), care = synced.care;
    const price = PET_CARE_BALANCE.CAKE_PRICE || 40;
    if (!WorldApp.state.spendCash(price)) {
      return { ok: false, reason: 'no_cash', price: price, cash: Math.max(0, Math.floor(Number(getProfile().cash) || 0)) };
    }
    care.rainbowCakes = Math.max(0, Math.floor(Number(care.rainbowCakes) || 0)) + 1;
    save();
    return { ok: true, price: price, rainbowCakes: care.rainbowCakes, cash: getProfile().cash, careState: getPetCareState() };
  }

  function togglePetFollowMode() {
    const synced = syncPetCareClock();
    synced.care.followMode = !synced.care.followMode;
    save();
    return synced.care.followMode;
  }

  function warmHubEgg(points) {
    const synced = syncPetCareClock(), egg = synced.care.egg;
    const addReq = Math.max(1, Math.floor(Number(points) || 0));
    const cap = PET_CARE_BALANCE.EGG_DAILY_WARM_CAP, goal = PET_CARE_BALANCE.EGG_GOAL_POINTS;
    function buildRes(warmed, gained, dailyCapped, canHatchOverride) {
      const m = san.calcEggMeta(egg);
      return {
        warmed: warmed, gained: gained, dailyCapped: dailyCapped, warmth: egg.warmth,
        eggGoal: m.eggGoal, daysTended: egg.daysTended, eggMinDays: m.eggMinDays,
        crackStage: m.crackStage, canHatch: canHatchOverride != null ? canHatchOverride : m.canHatch
      };
    }
    if (!egg.active) return buildRes(false, 0, false, false);
    const remainCap = Math.max(0, cap - egg.dailyWarmth);
    if (remainCap <= 0) return buildRes(false, 0, true, null);
    const applied = Math.min(addReq, remainCap);
    egg.warmth = Math.min(goal, egg.warmth + applied);
    egg.dailyWarmth = Math.min(cap, egg.dailyWarmth + applied);
    const today = getTodayDateStr();
    if (egg.lastDayStr !== today) { egg.daysTended += 1; egg.lastDayStr = today; }
    save();
    return buildRes(true, applied, egg.dailyWarmth >= cap, null);
  }

  function pickNextCuratedEggPokemonId() {
    const st = getPetCareState();
    const pool = Array.isArray(st.remainingEggPool) ? st.remainingEggPool : [];
    const targetId = Math.floor(Number(st.egg && st.egg.targetBaseId) || 0);
    if (targetId > 0 && pool.indexOf(targetId) >= 0) return targetId;
    return pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
  }

  function hatchHubEgg(pokemonId) {
    const synced = syncPetCareClock(), pk = synced.pk, care = synced.care, egg = care.egg;
    if (!san.calcEggMeta(egg).canHatch) return { ok: false, hatched: false };
    const id = Math.max(1, Math.floor(Number(pokemonId) || 25)), key = String(id), now = Date.now();
    egg.active = false; egg.targetBaseId = 0; egg.hatchedAt = now; egg.hatchedPokemonId = id;
    if (!Array.isArray(egg.hatchedBaseIds)) egg.hatchedBaseIds = [];
    if (PET_CARE_BALANCE.CURATED_EGG_POOL.indexOf(id) >= 0 && egg.hatchedBaseIds.indexOf(id) < 0) egg.hatchedBaseIds.push(id);
    egg.pendingFinalBaseId = PET_CARE_BALANCE.CURATED_EGG_CHAINS[id] ? id : 0;

    const isNew = !pk.cards[key];
    if (!pk.cards[key]) pk.cards[key] = { count: 1, words: ['EGG'], obtainedAt: now };
    else { pk.cards[key].count = (Number(pk.cards[key].count) || 1) + 1; pk.cards[key].obtainedAt = now; }
    care.pets[key] = {
      hunger: 80, cleanliness: 100, affection: 0, bondLevel: 1, daysTogether: 1,
      lastDayStr: getTodayDateStr(), hatchedAt: now, totalFed: 0, totalBathed: 0, totalFetched: 0
    };
    save();
    const remainingEggCount = PET_CARE_BALANCE.CURATED_EGG_POOL.filter(function (pid) { return egg.hatchedBaseIds.indexOf(pid) < 0; }).length;
    const pendingFinalChain = PET_CARE_BALANCE.CURATED_EGG_CHAINS[egg.pendingFinalBaseId]
      ? clone(PET_CARE_BALANCE.CURATED_EGG_CHAINS[egg.pendingFinalBaseId]) : null;
    return {
      ok: true, hatched: true, pokemonId: id, isNew: isNew, card: clone(pk.cards[key]),
      totalOwned: Object.keys(pk.cards).length, remainingEggCount: remainingEggCount,
      hatchedEggCount: egg.hatchedBaseIds.length, totalEggPoolCount: PET_CARE_BALANCE.CURATED_EGG_POOL.length,
      pendingFinalChain: pendingFinalChain
    };
  }

  function recordQuizAnswerForBerries(count) {
    const care = syncPetCareClock().care;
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
    return { earnedBerries: earnedBerries, progress: care.berryProgressCount, target: target, totalBerries: care.berries };
  }

  function grantBerries(normalDelta, goldenDelta) {
    const care = syncPetCareClock().care;
    const nAdd = Math.max(0, Math.floor(Number(normalDelta) || 0));
    const gAdd = Math.max(0, Math.floor(Number(goldenDelta) || 0));
    if (nAdd > 0) care.berries = Math.max(0, Math.floor(Number(care.berries) || 0)) + nAdd;
    if (gAdd > 0) care.goldenBerries = Math.max(0, Math.floor(Number(care.goldenBerries) || 0)) + gAdd;
    if (nAdd > 0 || gAdd > 0) save();
    return { normalDelta: nAdd, goldenDelta: gAdd, berries: care.berries, goldenBerries: care.goldenBerries };
  }

  function feedPartnerPet(kind) {
    const synced = syncPetCareClock(), care = synced.care, partnerId = synced.partnerId, pet = synced.pet;
    const berryKind = kind === 'cake' ? 'cake' : (kind === 'golden' ? 'golden' : 'normal');
    const isCake = berryKind === 'cake', isGolden = berryKind === 'golden';
    const owned = isCake ? (Number(care.rainbowCakes) || 0) : (isGolden ? (Number(care.goldenBerries) || 0) : (Number(care.berries) || 0));
    if (owned <= 0) return { ok: false, reason: isCake ? 'no_cake' : 'no_berry', kind: berryKind, careState: getPetCareState() };

    const cap = PET_CARE_BALANCE.DAILY_FEED_AFFECTION_CAP;
    const remainingCap = Math.max(0, cap - (Number(care.dailyFeedAffection) || 0));
    const wasFull = pet.hunger >= PET_CARE_BALANCE.HUNGER_MAX;
    const gMeta = san.getPartnerGrowthMeta(partnerId);
    const prevTier = san.calcGrowthTierAndScale(pet.affection, gMeta.affectionGoal);

    if (isCake) care.rainbowCakes = Math.max(0, owned - 1);
    else if (isGolden) care.goldenBerries = Math.max(0, owned - 1);
    else care.berries = Math.max(0, owned - 1);

    const baseHunger = isCake ? (PET_CARE_BALANCE.CAKE_HUNGER || 40) : (isGolden ? PET_CARE_BALANCE.GOLD_BERRY_HUNGER : PET_CARE_BALANCE.BERRY_HUNGER);
    const baseAffection = isCake ? (PET_CARE_BALANCE.CAKE_AFFECTION || 20) : (isGolden ? PET_CARE_BALANCE.GOLD_BERRY_AFFECTION : PET_CARE_BALANCE.BERRY_AFFECTION);
    const prevHunger = pet.hunger;
    let hungerGain = 0, spawnedPoop = null;

    if (wasFull) {
      spawnedPoop = san.spawnOneHubPoop(care, 'feed');
      if (spawnedPoop) pet.hunger = Math.max(PET_CARE_BALANCE.HUNGER_MIN, Math.round((pet.hunger - PET_CARE_BALANCE.POOP_HUNGER_DROP) * 100) / 100);
    } else {
      pet.hunger = Math.min(PET_CARE_BALANCE.HUNGER_MAX, Math.round((pet.hunger + baseHunger) * 100) / 100);
      hungerGain = Math.max(0, Math.round((pet.hunger - prevHunger) * 100) / 100);
    }

    const affectionGain = isCake ? baseAffection : Math.min(baseAffection, remainingCap);
    pet.affection += affectionGain;
    if (!isCake) care.dailyFeedAffection = Math.min(cap, (Number(care.dailyFeedAffection) || 0) + affectionGain);
    pet.totalFed = Math.max(0, Math.floor(Number(pet.totalFed) || 0)) + 1;
    pet.lastFedAt = Date.now();
    care.lastTickAt = Date.now();
    save();

    const nextTier = san.calcGrowthTierAndScale(pet.affection, gMeta.affectionGoal);
    return {
      ok: true, kind: berryKind, hungerGain: hungerGain, affectionGain: affectionGain,
      pooped: !!spawnedPoop, spawnedPoop: spawnedPoop,
      dailyCapReached: !isCake && care.dailyFeedAffection >= cap,
      growthTierUp: nextTier.growthTier > prevTier.growthTier,
      careState: getPetCareState()
    };
  }

  function cleanHubPoop(poopId) {
    const synced = syncPetCareClock(), care = synced.care, partnerId = synced.partnerId, pet = synced.pet;
    const targetId = String(poopId || '');
    if (!targetId || !Array.isArray(care.poops)) return { ok: false };
    const idx = care.poops.findIndex(function (p) { return p && p.id === targetId; });
    if (idx < 0) return { ok: false };

    const poop = care.poops[idx];
    care.poops.splice(idx, 1);
    const gMeta = san.getPartnerGrowthMeta(partnerId);
    const prevTier = san.calcGrowthTierAndScale(pet.affection, gMeta.affectionGoal);
    const cashGain = PET_CARE_BALANCE.POOP_CASH_REWARD;
    const isFeedPoop = poop && poop.source === 'feed';
    const affectionGain = isFeedPoop ? PET_CARE_BALANCE.FEED_POOP_AFFECTION : PET_CARE_BALANCE.POOP_AFFECTION;
    pet.affection += affectionGain;
    addCash(cashGain);
    const nextTier = san.calcGrowthTierAndScale(pet.affection, gMeta.affectionGoal);
    return {
      ok: true, poopId: targetId, source: isFeedPoop ? 'feed' : 'daily',
      cashGain: cashGain, affectionGain: affectionGain,
      remainingPoops: care.poops.length, growthTierUp: nextTier.growthTier > prevTier.growthTier
    };
  }

  function evolvePartnerPet() {
    if (!getPetCareState().canEvolve) return { ok: false, reason: 'not_ready' };
    const synced = syncPetCareClock(), pk = synced.pk, care = synced.care, partnerId = synced.partnerId, prevPet = synced.pet;
    const dex = WorldApp.pokemonDex;
    const curPoke = (dex && typeof dex.getPokemonById === 'function') ? dex.getPokemonById(partnerId) : null;

    function tryUnlockNextEggAfterGraduation(graduatedId, isBondLevelUp) {
      const egg = care.egg, pendingBase = Number(egg && egg.pendingFinalBaseId) || 0;
      const chain = pendingBase ? PET_CARE_BALANCE.CURATED_EGG_CHAINS[pendingBase] : null;
      if (!chain) return { nextEggUnlocked: false, allCuratedEggsCompleted: false };
      const gId = Number(graduatedId);
      const graduated = (!chain.isStandalone && !isBondLevelUp && gId === chain.finalId) ||
        (chain.isStandalone && isBondLevelUp && gId === chain.baseId);
      if (!graduated) return { nextEggUnlocked: false, allCuratedEggsCompleted: false };

      egg.pendingFinalBaseId = 0;
      const hatched = Array.isArray(egg.hatchedBaseIds) ? egg.hatchedBaseIds : [];
      const remaining = PET_CARE_BALANCE.CURATED_EGG_POOL.filter(function (id) { return hatched.indexOf(id) < 0; });
      if (remaining.length > 0) {
        egg.active = true; egg.warmth = 0; egg.dailyWarmth = 0; egg.daysTended = 0;
        egg.lastDayStr = ''; egg.hatchedAt = 0; egg.hatchedPokemonId = 0;
        egg.targetBaseId = remaining[Math.floor(Math.random() * remaining.length)];
        return { nextEggUnlocked: true, allCuratedEggsCompleted: false };
      }
      return { nextEggUnlocked: false, allCuratedEggsCompleted: true };
    }

    function tryUnlockAccessory(accId) {
      if (!Array.isArray(care.unlockedAccessories)) care.unlockedAccessories = [];
      if (care.unlockedAccessories.indexOf(accId) >= 0) return false;
      care.unlockedAccessories.push(accId);
      return true;
    }

    if (curPoke && curPoke.evoTo) {
      const nextId = Number(curPoke.evoTo);
      const nextPoke = (dex && typeof dex.getPokemonById === 'function') ? dex.getPokemonById(nextId) : null;
      const key = String(nextId);
      if (!pk.cards) pk.cards = {};
      if (!pk.cards[key]) pk.cards[key] = { count: 1, words: ['EVO'], obtainedAt: Date.now() };
      else pk.cards[key].count = (Number(pk.cards[key].count) || 0) + 1;

      pk.partnerId = nextId;
      if (Array.isArray(care.roamingIds)) care.roamingIds = care.roamingIds.filter(function (id) { return Number(id) !== nextId; });
      if (care.equippedAccessoryByPet && care.equippedAccessoryByPet[String(partnerId)] && !care.equippedAccessoryByPet[key]) {
        care.equippedAccessoryByPet[key] = care.equippedAccessoryByPet[String(partnerId)];
      }
      care.pets[key] = {
        hunger: Math.max(80, Number(prevPet.hunger) || 80),
        cleanliness: Math.max(80, Number(prevPet.cleanliness != null ? prevPet.cleanliness : 100)),
        affection: 0, bondLevel: 1, daysTogether: 1,
        lastDayStr: getTodayDateStr(), totalFed: Math.max(0, Math.floor(Number(prevPet.totalFed) || 0)),
        totalBathed: Math.max(0, Math.floor(Number(prevPet.totalBathed) || 0)),
        totalFetched: Math.max(0, Math.floor(Number(prevPet.totalFetched) || 0)),
        hatchedAt: Math.max(0, Math.floor(Number(prevPet.hatchedAt) || 0))
      };

      const isFinalStage = !(nextPoke && nextPoke.evoTo);
      const cashBonus = isFinalStage ? PET_CARE_BALANCE.EVO_FINAL_CASH_BONUS : 0;
      if (isFinalStage) addCash(cashBonus);
      const unlockedList = [];
      if (tryUnlockAccessory('starband')) unlockedList.push('starband');
      if (isFinalStage && tryUnlockAccessory('crown')) unlockedList.push('crown');
      const newlyUnlockedAccessory = unlockedList.length ? unlockedList[unlockedList.length - 1] : null;
      const eggRes = tryUnlockNextEggAfterGraduation(nextId, false);
      save();
      return {
        ok: true, mode: 'evolve', prevId: partnerId, nextId: nextId,
        isFinalStage: isFinalStage, cashBonus: cashBonus,
        newlyUnlockedAccessory: newlyUnlockedAccessory, newlyUnlockedAccessories: unlockedList,
        nextEggUnlocked: eggRes.nextEggUnlocked, allCuratedEggsCompleted: eggRes.allCuratedEggsCompleted
      };
    }

    prevPet.affection = Math.max(0, (Number(prevPet.affection) || 0) - PET_CARE_BALANCE.BOND_LEVEL_GOAL);
    prevPet.bondLevel = Math.max(1, Math.floor(Number(prevPet.bondLevel) || 1)) + 1;
    const curProf = getProfile();
    curProf.pendingBoxes = (Number(curProf.pendingBoxes) || 0) + 1;
    const unlockedList = [];
    if (prevPet.bondLevel >= 2 && tryUnlockAccessory('crown')) unlockedList.push('crown');
    const newlyUnlockedAccessory = unlockedList.length ? unlockedList[0] : null;
    const eggRes = tryUnlockNextEggAfterGraduation(partnerId, true);
    save();
    return {
      ok: true, mode: 'bond_level_up', partnerId: partnerId, bondLevel: prevPet.bondLevel, boxGain: 1,
      newlyUnlockedAccessory: newlyUnlockedAccessory, newlyUnlockedAccessories: unlockedList,
      nextEggUnlocked: eggRes.nextEggUnlocked, allCuratedEggsCompleted: eggRes.allCuratedEggsCompleted
    };
  }

  function setRoamingPets() {
    const synced = syncPetCareClock();
    synced.care.roamingIds = [];
    save();
    return { ok: true, roamingIds: [], allHubPetIds: [synced.partnerId] };
  }

  WorldApp.petState = Object.assign({}, san, WorldApp.petState || {}, {
    syncPetCareClock: syncPetCareClock, getPetCareBalance: getPetCareBalance,
    getPetCareState: getPetCareState, petPartner: petPartner, bathPartnerPet: bathPartnerPet,
    buyRainbowCake: buyRainbowCake, togglePetFollowMode: togglePetFollowMode, warmHubEgg: warmHubEgg,
    pickNextCuratedEggPokemonId: pickNextCuratedEggPokemonId, hatchHubEgg: hatchHubEgg,
    recordQuizAnswerForBerries: recordQuizAnswerForBerries, grantBerries: grantBerries,
    feedPartnerPet: feedPartnerPet, cleanHubPoop: cleanHubPoop,
    evolvePartnerPet: evolvePartnerPet, setRoamingPets: setRoamingPets
  });
})(window);
