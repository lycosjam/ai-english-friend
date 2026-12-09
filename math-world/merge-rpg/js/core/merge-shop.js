/**
 * merge-rpg/js/core/merge-shop.js
 * 장비 구매 · 무기/의상 Lv.5 캐쉬 강화 · 60% 환급 판매 · 자유 이동 · 1판용 소모품 2종
 */
import { GRADE_MAP } from '../data/merge-config.js?v=20261209j';
import {
  EQUIP_SLOTS, EQUIP_GRADE_MAP, EQUIP_CATALOG_MAP, CONSUMABLES,
  getEquipBonus, getEquipUpgradeCost, getSellRefund
} from '../data/merge-catalog.js?v=20261209j';
import { mergeStore, uid } from './merge-store.js?v=20261209j';

export function findEquip(eqUid) {
  return mergeStore.getState().equipments.find((e) => e.uid === eqUid) || null;
}

export function buyEquipment(catalogKey) {
  const s = mergeStore.getState();
  const cat = EQUIP_CATALOG_MAP[catalogKey];
  if (!cat) return { ok: false, reason: '존재하지 않는 장비입니다.' };
  const grade = EQUIP_GRADE_MAP[cat.grade];
  if (!mergeStore.spendCash(grade.price)) {
    return { ok: false, reason: `캐쉬가 부족합니다. (${grade.price}캐쉬 필요)` };
  }

  const eq = {
    uid: uid('eq'),
    catalogKey: cat.key,
    slot: cat.slot,
    grade: cat.grade,
    level: 1,
    totalSpent: grade.price,
    equippedBy: null
  };
  s.equipments.push(eq);
  mergeStore.save();
  mergeStore.notify('shop');
  return { ok: true, equip: eq, catalog: cat };
}

export function upgradeEquipment(eqUid) {
  const eq = findEquip(eqUid);
  if (!eq) return { ok: false, reason: '장비를 찾을 수 없습니다.' };
  const slotInfo = EQUIP_SLOTS[eq.slot];
  if (!slotInfo.upgradeable) return { ok: false, reason: '투구(공격속도)는 강화할 수 없습니다.' };

  const cost = getEquipUpgradeCost(eq);
  if (cost === null) return { ok: false, reason: '이미 최대 레벨(Lv.5)입니다.' };
  if (!mergeStore.spendCash(cost)) {
    return { ok: false, reason: `강화 캐쉬가 부족합니다. (${cost}캐쉬 필요)` };
  }

  eq.level += 1;
  eq.totalSpent += cost;
  mergeStore.save();
  mergeStore.notify('equip');
  return { ok: true, equip: eq, cost };
}

export function equipItem(heroUid, eqUid) {
  const s = mergeStore.getState();
  const hero = s.heroes.find((h) => h.uid === heroUid);
  const eq = findEquip(eqUid);
  if (!hero || !eq) return { ok: false, reason: '영웅 또는 장비를 찾을 수 없습니다.' };

  if (eq.equippedBy && eq.equippedBy !== heroUid) {
    const prev = s.heroes.find((h) => h.uid === eq.equippedBy);
    if (prev && prev.equips[eq.slot] === eq.uid) prev.equips[eq.slot] = null;
  }

  const oldUid = hero.equips[eq.slot];
  if (oldUid && oldUid !== eq.uid) {
    const oldEq = findEquip(oldUid);
    if (oldEq) oldEq.equippedBy = null;
  }

  hero.equips[eq.slot] = eq.uid;
  eq.equippedBy = hero.uid;
  mergeStore.save();
  mergeStore.notify('equip');
  return { ok: true };
}

export function unequipItem(heroUid, slot) {
  const s = mergeStore.getState();
  const hero = s.heroes.find((h) => h.uid === heroUid);
  if (!hero || !hero.equips[slot]) return { ok: false };
  const eq = findEquip(hero.equips[slot]);
  if (eq) eq.equippedBy = null;
  hero.equips[slot] = null;
  mergeStore.save();
  mergeStore.notify('equip');
  return { ok: true };
}

export function sellEquipment(eqUid) {
  const s = mergeStore.getState();
  const eq = findEquip(eqUid);
  if (!eq) return { ok: false, reason: '장비를 찾을 수 없습니다.' };
  if (eq.equippedBy) return { ok: false, reason: '장착 중인 장비는 해제 후 판매할 수 있습니다.' };

  const refund = getSellRefund(eq);
  s.equipments = s.equipments.filter((e) => e.uid !== eqUid);
  mergeStore.addCash(refund);
  mergeStore.save();
  mergeStore.notify('shop');
  return { ok: true, refund };
}

export function autoEquipParty() {
  const s = mergeStore.getState();
  const partyHeroes = s.party
    .map((hUid) => s.heroes.find((h) => h.uid === hUid))
    .filter(Boolean)
    .sort((a, b) => {
      const ga = GRADE_MAP[a.grade].order;
      const gb = GRADE_MAP[b.grade].order;
      return gb !== ga ? gb - ga : b.level - a.level;
    });
  if (partyHeroes.length === 0) return { ok: false };

  ['weapon', 'armor', 'helm'].forEach((slot) => {
    const sorted = s.equipments
      .filter((e) => e.slot === slot)
      .sort((a, b) => getEquipBonus(b) - getEquipBonus(a));

    sorted.forEach((e) => {
      if (e.equippedBy) {
        const owner = s.heroes.find((h) => h.uid === e.equippedBy);
        if (owner && owner.equips[slot] === e.uid) owner.equips[slot] = null;
        e.equippedBy = null;
      }
    });

    partyHeroes.forEach((h, idx) => {
      if (sorted[idx]) {
        h.equips[slot] = sorted[idx].uid;
        sorted[idx].equippedBy = h.uid;
      }
    });
  });

  mergeStore.save();
  mergeStore.notify('equip');
  return { ok: true };
}

export function buyConsumable(typeId) {
  const s = mergeStore.getState();
  const item = CONSUMABLES[typeId];
  if (!item) return { ok: false, reason: '알 수 없는 소모품입니다.' };
  if (!mergeStore.spendCash(item.price)) {
    return { ok: false, reason: `캐쉬가 부족합니다. (${item.price}캐쉬 필요)` };
  }
  s.consumables[typeId] = (s.consumables[typeId] || 0) + 1;
  mergeStore.save();
  mergeStore.notify('shop');
  return { ok: true, count: s.consumables[typeId], item };
}

export function selectBattleConsumable(typeId) {
  const s = mergeStore.getState();
  if (typeId === null || s.selectedConsumable === typeId) {
    s.selectedConsumable = null;
  } else {
    if ((s.consumables[typeId] || 0) <= 0) {
      return { ok: false, reason: '보유 수량이 없습니다. 상점에서 구매해 주세요.' };
    }
    s.selectedConsumable = typeId;
  }
  mergeStore.save();
  mergeStore.notify('consumable');
  return { ok: true, selected: s.selectedConsumable };
}
