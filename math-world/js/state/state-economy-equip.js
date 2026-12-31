/* =========================================================
 * js/state/state-economy-equip.js · 등급·캐쉬·장비 구매·장착·벗기기·보상 상자 모듈
 * - state.js 직후 로드 (Classic Script IIFE)
 * - WorldApp._stateInternal 인터널 액세서로 단일 소유 클로저와 연동, WorldApp._stateEconomy 공개
 * ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const internal = WorldApp._stateInternal;
  const schemas = WorldApp._stateSchemas;
  const CONSTANTS = internal.CONSTANTS;

  const uniq = schemas.uniq;
  const RARITY_ECONOMY = CONSTANTS.RARITY_ECONOMY;
  const CASH_PER_QUESTION = CONSTANTS.CASH_PER_QUESTION;

  function sync3DUnequipRuntime(overrideEq, overrideUneq) {
    const s = internal.get();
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
    const s = internal.get();
    if (s.unequipped.weapon || !s.equipped.weaponId) return 6;
    const data = global.MythRPG && global.MythRPG.data;
    const w = data && data.getItem(s.equipped.weaponId);
    return getWeaponHitsByRarity((w && w.rarity) || 'common');
  }

  function getWeaponAttackByRarity(rarity) {
    return getRarityInfo(rarity).attack || 1;
  }

  function getWeaponAttackPower() {
    const s = internal.get();
    if (s.unequipped.weapon || !s.equipped.weaponId) return 1;
    const data = global.MythRPG && global.MythRPG.data;
    const w = data && data.getItem(s.equipped.weaponId);
    return getWeaponAttackByRarity((w && w.rarity) || 'common');
  }

  function calcQuestionCash(customAmount) {
    var amt = (customAmount != null && Number.isFinite(Number(customAmount)) && Number(customAmount) > 0)
      ? Math.floor(Number(customAmount))
      : CASH_PER_QUESTION;
    return { earned: amt, total: amt };
  }

  function addCash(amount) {
    const s = internal.get();
    s.cash += Math.max(0, Math.floor(Number(amount) || 0));
    internal.save();
    return s.cash;
  }

  function spendCash(amount) {
    const s = internal.get();
    const cost = Math.max(0, Math.floor(Number(amount) || 0));
    if (cost <= 0) return true;
    if (s.cash < cost) return false;
    s.cash -= cost;
    internal.save();
    return true;
  }

  function getOwnedWeapons() {
    const s = internal.get();
    const data = global.MythRPG && global.MythRPG.data;
    if (!data) return [];
    return s.unlockedItems.map(function (id) { return data.getItem(id); }).filter(function (it) { return it && it.slot === 'weapon'; });
  }

  function buyEntry(kind, id) {
    const s = internal.get();
    const data = global.MythRPG && global.MythRPG.data;
    if (!data) return { ok: false, reason: '데이터 없음' };
    if (kind === 'hero') {
      const hero = data.getHero(id);
      if (!hero) return { ok: false, reason: '존재하지 않는 영웅' };
      if (s.unlockedHeroes.includes(id)) return { ok: false, reason: '이미 보유 중' };
      const price = getItemPrice(hero.rarity);
      if (s.cash < price) return { ok: false, reason: '캐쉬가 부족해요!' };
      s.cash -= price; s.unlockedHeroes.push(id); s.equipped.heroId = id;
      internal.save(); sync3DUnequipRuntime();
      return { ok: true, entry: hero, price: price };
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
    internal.save(); sync3DUnequipRuntime();
    return { ok: true, entry: item, price: price };
  }

  function equip(slot, id) {
    const s = internal.get();
    if (slot === 'hero') { if (!s.unlockedHeroes.includes(id)) return false; s.equipped.heroId = id; }
    else if (slot === 'weapon') { if (id === null) s.unequipped.weapon = true; else { if (!s.unlockedItems.includes(id)) return false; s.equipped.weaponId = id; s.unequipped.weapon = false; } }
    else if (slot === 'helmet') { if (id === null) s.unequipped.helmet = true; else { if (!s.unlockedItems.includes(id)) return false; s.equipped.helmetId = id; s.unequipped.helmet = false; } }
    else if (slot === 'outfit') { if (id === null) s.unequipped.outfit = true; else { if (!s.unlockedItems.includes(id)) return false; s.equipped.outfitId = id; s.unequipped.outfit = false; } }
    internal.save(); sync3DUnequipRuntime();
    return true;
  }

  function toggleUnequip(slot) {
    const s = internal.get();
    if (slot !== 'helmet' && slot !== 'outfit' && slot !== 'weapon') return false;
    s.unequipped[slot] = !s.unequipped[slot];
    internal.save(); sync3DUnequipRuntime();
    return s.unequipped[slot];
  }

  function openRewardBox() {
    const s = internal.get();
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
      internal.save();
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

    internal.save();
    return {
      rewardType: 'item', pityTriggered: forceItem, kind: picked.kind, slot: picked.slot, slotLabel: picked.slotLabel,
      id: picked.id, name: picked.name, rarity: picked.rarity, rarityInfo: getRarityInfo(picked.rarity),
      isDuplicate: isDuplicate, refundCash: isDuplicate ? price : 0, remainingBoxes: s.pendingBoxes
    };
  }

  function unlockAllEquipment() {
    const s = internal.get();
    const data = global.MythRPG && global.MythRPG.data;
    if (!data) return false;
    s.unlockedHeroes = uniq((data.HEROES || []).map(function (h) { return h.id; }));
    s.unlockedItems = uniq((data.ITEMS || []).map(function (it) { return it.id; }));
    internal.save();
    return true;
  }

  function resetEquipmentOnly() {
    const s = internal.get();
    s.cash = 0; s.pendingBoxes = 0; s.cashMissStreak = 0;
    s.unlockedHeroes = ['apollo_kid']; s.unlockedItems = ['weapon_wood'];
    s.equipped = { heroId: 'apollo_kid', helmetId: null, outfitId: null, weaponId: 'weapon_wood' };
    s.unequipped = { helmet: false, outfit: false, weapon: false };
    internal.save(); sync3DUnequipRuntime();
    return s;
  }

  WorldApp._stateEconomy = {
    sync3DUnequipRuntime: sync3DUnequipRuntime,
    getRarityInfo: getRarityInfo,
    getItemPrice: getItemPrice,
    getWeaponHitsByRarity: getWeaponHitsByRarity,
    getWeaponMiningHits: getWeaponMiningHits,
    getWeaponAttackByRarity: getWeaponAttackByRarity,
    getWeaponAttackPower: getWeaponAttackPower,
    calcQuestionCash: calcQuestionCash,
    addCash: addCash,
    spendCash: spendCash,
    getOwnedWeapons: getOwnedWeapons,
    buyEntry: buyEntry,
    equip: equip,
    toggleUnequip: toggleUnequip,
    openRewardBox: openRewardBox,
    unlockAllEquipment: unlockAllEquipment,
    resetEquipmentOnly: resetEquipmentOnly
  };
})(window);
