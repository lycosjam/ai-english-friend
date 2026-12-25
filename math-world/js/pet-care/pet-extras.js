/* =========================================================
   js/pet-care/pet-extras.js · 포켓몬 머리 장식 구매·착용 · 공놀이 · 보물 상태 모듈
   - pet-state.js 직후 로드 (Classic Script IIFE)
   - WorldApp.petState에 확장 메서드 병합 & WorldApp.petExtras 공개
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const cfg = WorldApp.petConfig || {};
  const PET_CARE_BALANCE = cfg.PET_CARE_BALANCE || {};
  const PET_ACCESSORY_CATALOG = Array.isArray(cfg.PET_ACCESSORY_CATALOG) ? cfg.PET_ACCESSORY_CATALOG : [];
  const san = WorldApp.petSanitize || {};

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function getProfile() { return WorldApp.state.get(); }
  function save() { WorldApp.state.save(); }
  function addCash(amount) { return WorldApp.state.addCash(amount); }

  function findAccessory(accId) {
    const id = String(accId || '').trim();
    for (let i = 0; i < PET_ACCESSORY_CATALOG.length; i++) {
      if (PET_ACCESSORY_CATALOG[i] && PET_ACCESSORY_CATALOG[i].id === id) return PET_ACCESSORY_CATALOG[i];
    }
    return null;
  }

  function getPetAccessoryCatalog() {
    return clone(PET_ACCESSORY_CATALOG);
  }

  function buyPetAccessory(accId) {
    const ps = WorldApp.petState;
    const item = findAccessory(accId);
    if (!item || !ps) return { ok: false, reason: 'invalid_accessory' };

    const synced = ps.syncPetCareClock();
    const care = synced.care;
    const partnerId = synced.partnerId;
    if (!Array.isArray(care.unlockedAccessories)) care.unlockedAccessories = [];
    if (!care.equippedAccessoryByPet || typeof care.equippedAccessoryByPet !== 'object') {
      care.equippedAccessoryByPet = {};
    }

    if (care.unlockedAccessories.indexOf(item.id) >= 0) {
      return { ok: false, reason: 'already_unlocked', accId: item.id, item: clone(item) };
    }
    const price = Math.max(0, Math.floor(Number(item.price) || 0));
    if (price <= 0) {
      return { ok: false, reason: 'unlock_only', accId: item.id, item: clone(item), unlockHint: item.unlockHint || '' };
    }
    if (!WorldApp.state.spendCash(price)) {
      return {
        ok: false, reason: 'no_cash', accId: item.id, item: clone(item),
        price: price, cash: Math.max(0, Math.floor(Number(getProfile().cash) || 0))
      };
    }

    care.unlockedAccessories.push(item.id);
    care.equippedAccessoryByPet[String(partnerId)] = item.id;
    save();
    return {
      ok: true, accId: item.id, item: clone(item), price: price,
      partnerId: partnerId, equipped: true,
      cash: Math.max(0, Math.floor(Number(getProfile().cash) || 0)),
      careState: ps.getPetCareState()
    };
  }

  function equipPetAccessory(accId, partnerId) {
    const ps = WorldApp.petState;
    if (!ps) return { ok: false, reason: 'unavailable' };

    const synced = ps.syncPetCareClock();
    const care = synced.care;
    const targetId = Math.max(1, Math.floor(Number(partnerId || synced.partnerId) || 25));
    const key = String(targetId);
    if (!Array.isArray(care.unlockedAccessories)) care.unlockedAccessories = [];
    if (!care.equippedAccessoryByPet || typeof care.equippedAccessoryByPet !== 'object') {
      care.equippedAccessoryByPet = {};
    }

    const reqId = String(accId || '').trim();
    if (!reqId || reqId === 'none') {
      delete care.equippedAccessoryByPet[key];
      save();
      return {
        ok: true, partnerId: targetId, accId: null, unequipped: true,
        careState: ps.getPetCareState()
      };
    }

    const item = findAccessory(reqId);
    if (!item) return { ok: false, reason: 'invalid_accessory', accId: reqId };
    if (care.unlockedAccessories.indexOf(reqId) < 0) {
      return { ok: false, reason: 'locked', accId: reqId, item: clone(item) };
    }

    care.equippedAccessoryByPet[key] = reqId;
    save();
    return {
      ok: true, partnerId: targetId, accId: reqId, item: clone(item), unequipped: false,
      careState: ps.getPetCareState()
    };
  }

  function recordPetFetch() {
    const ps = WorldApp.petState;
    if (!ps) return { ok: false };
    const synced = ps.syncPetCareClock();
    const care = synced.care, partnerId = synced.partnerId, pet = synced.pet;
    const gMeta = san.getPartnerGrowthMeta(partnerId);
    const prevTier = san.calcGrowthTierAndScale(pet.affection, gMeta.affectionGoal);
    const limit = PET_CARE_BALANCE.DAILY_FETCH_LIMIT != null ? PET_CARE_BALANCE.DAILY_FETCH_LIMIT : 3;
    const gainVal = PET_CARE_BALANCE.FETCH_AFFECTION != null ? PET_CARE_BALANCE.FETCH_AFFECTION : 2;

    pet.totalFetched = Math.max(0, Math.floor(Number(pet.totalFetched) || 0)) + 1;
    let gained = false, gain = 0;
    if ((care.dailyFetchCount || 0) < limit) {
      gained = true;
      gain = gainVal;
      pet.affection += gain;
      care.dailyFetchCount = (care.dailyFetchCount || 0) + 1;
    }
    save();
    const tier = san.calcGrowthTierAndScale(pet.affection, gMeta.affectionGoal);
    return {
      ok: true, gained: gained, gain: gain, partnerId: partnerId,
      affection: pet.affection, affectionGoal: gMeta.affectionGoal,
      totalFetched: pet.totalFetched, count: care.dailyFetchCount || 0, limit: limit,
      growthTier: tier.growthTier, stageScale: tier.stageScale,
      growthTierUp: gained && tier.growthTier > prevTier.growthTier,
      careState: ps.getPetCareState()
    };
  }

  function claimHubTreasure() {
    const ps = WorldApp.petState;
    if (!ps) return { ok: false };
    const synced = ps.syncPetCareClock();
    const care = synced.care, partnerId = synced.partnerId, pet = synced.pet;
    const limit = PET_CARE_BALANCE.TREASURE_DAILY_LIMIT;
    if ((care.dailyTreasureCount || 0) >= limit) return { ok: false, reason: 'daily_limit' };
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
    const gMeta = san.getPartnerGrowthMeta(partnerId);
    const prevTier = san.calcGrowthTierAndScale(pet.affection, gMeta.affectionGoal);
    const affectionGain = PET_CARE_BALANCE.TREASURE_AFFECTION;
    pet.affection += affectionGain;
    const nextTier = san.calcGrowthTierAndScale(pet.affection, gMeta.affectionGoal);
    save();
    return {
      ok: true, rewardType: rewardType, amount: amount, affectionGain: affectionGain,
      dailyTreasureCount: care.dailyTreasureCount, dailyLimit: limit,
      growthTierUp: nextTier.growthTier > prevTier.growthTier
    };
  }

  const extras = {
    getPetAccessoryCatalog: getPetAccessoryCatalog,
    buyPetAccessory: buyPetAccessory,
    equipPetAccessory: equipPetAccessory,
    recordPetFetch: recordPetFetch,
    claimHubTreasure: claimHubTreasure
  };

  WorldApp.petExtras = extras;
  WorldApp.petState = Object.assign(WorldApp.petState || {}, extras);
})(window);
