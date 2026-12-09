/**
 * merge-rpg/js/core/merge-roster.js
 * 소환(70/25/5 · 4회차 안심보정) · 물약/재료 육성(100% EXP 계승) · Lv.5 통일 합성 · 보호 규칙
 */
import {
  GRADES, GRADE_MAP, ROLES, RULES,
  getExpNeededForNextLevel, getTotalExpAtLevel, getNextGrade
} from '../data/merge-config.js?v=20261209n';
import { HERO_MAP, getHeroesByGrade } from '../data/merge-heroes.js?v=20261209n';
import { getEquipBonus } from '../data/merge-catalog.js?v=20261209n';
import { mergeStore, uid } from './merge-store.js?v=20261209n';

export function findHero(heroUid) {
  return mergeStore.getState().heroes.find((h) => h.uid === heroUid) || null;
}

export function isInParty(heroUid) {
  return mergeStore.getState().party.includes(heroUid);
}

function unequipAllFromHero(hero, state) {
  const returned = [];
  ['weapon', 'armor', 'helm'].forEach((slot) => {
    const eqUid = hero.equips && hero.equips[slot];
    if (!eqUid) return;
    const eq = state.equipments.find((e) => e.uid === eqUid);
    if (eq) {
      eq.equippedBy = null;
      returned.push(eq);
    }
    hero.equips[slot] = null;
  });
  return returned;
}

function rollSummonGrade(state) {
  let isPity = false;
  let gradeId = 'common';
  if (state.pityCommonStreak >= RULES.PITY_COMMON_LIMIT) {
    isPity = true;
    gradeId = Math.random() * 30 < 25 ? 'uncommon' : 'rare';
  } else {
    const r = Math.random() * 100;
    if (r < 70) gradeId = 'common';
    else if (r < 95) gradeId = 'uncommon';
    else gradeId = 'rare';
  }
  state.pityCommonStreak = gradeId === 'common' ? state.pityCommonStreak + 1 : 0;
  return { gradeId, isPity };
}

function createHeroInstance(heroMeta) {
  return {
    uid: uid('hero'),
    heroId: heroMeta.id,
    grade: heroMeta.grade,
    level: 1,
    exp: 0,
    locked: heroMeta.grade === 'mythic',
    equips: { weapon: null, armor: null, helm: null },
    createdAt: Date.now()
  };
}

export function createTutorialHelperHero(heroId, level = 5) {
  const s = mergeStore.getState();
  const meta = HERO_MAP[heroId] || HERO_MAP.weiyan;
  const inst = createHeroInstance(meta);
  inst.level = Math.min(GRADE_MAP[meta.grade].maxLevel, Math.max(1, level));
  s.codex[meta.id] = true;
  s.heroes.push(inst);
  mergeStore.save();
  mergeStore.notify('tutorial');
  return inst;
}

export function summonCount(count) {
  const s = mergeStore.getState();
  const n = Math.min(count, s.tickets);
  if (n <= 0) return { ok: false, reason: '소환권이 부족합니다.', results: [] };

  const results = [];
  for (let i = 0; i < n; i++) {
    s.tickets -= 1;
    s.stats.totalSummons += 1;
    const { gradeId, isPity } = rollSummonGrade(s);
    const pool = getHeroesByGrade(gradeId);
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    const inst = createHeroInstance(chosen);
    const isNew = !s.codex[chosen.id];
    s.codex[chosen.id] = true;
    s.heroes.push(inst);

    const emptySlot = s.party.indexOf(null);
    if (emptySlot !== -1) s.party[emptySlot] = inst.uid;
    results.push({ instance: inst, meta: chosen, isNew, isPity });
  }

  mergeStore.save();
  mergeStore.notify('summon');
  return { ok: true, results };
}

export function summonOne() { return summonCount(1); }
export function summonAll() { return summonCount(mergeStore.getState().tickets); }

function applyExpToHero(hero, expAmount) {
  const g = GRADE_MAP[hero.grade];
  let remain = expAmount;
  const beforeLevel = hero.level;

  while (remain > 0 && hero.level < g.maxLevel) {
    const need = getExpNeededForNextLevel(hero.grade, hero.level);
    const toNext = need - hero.exp;
    if (remain >= toNext) {
      remain -= toNext;
      hero.level += 1;
      hero.exp = 0;
    } else {
      hero.exp += remain;
      remain = 0;
    }
  }
  if (hero.level >= g.maxLevel) hero.exp = 0;
  return { beforeLevel, afterLevel: hero.level, leveledUp: hero.level > beforeLevel };
}

export function getRemainingExpToMax(hero) {
  const g = GRADE_MAP[hero.grade];
  if (!g || hero.level >= g.maxLevel) return 0;
  let total = getExpNeededForNextLevel(hero.grade, hero.level) - hero.exp;
  for (let lv = hero.level + 1; lv < g.maxLevel; lv++) {
    total += getExpNeededForNextLevel(hero.grade, lv);
  }
  return total;
}

export function usePotion(heroUid, requestedCount = 1) {
  const s = mergeStore.getState();
  const hero = findHero(heroUid);
  if (!hero) return { ok: false, reason: '영웅을 찾을 수 없습니다.' };

  const remainExp = getRemainingExpToMax(hero);
  if (remainExp <= 0) return { ok: false, reason: '이미 최대 레벨입니다.' };
  if (s.potions <= 0) return { ok: false, reason: '경험치 물약이 부족합니다.' };

  const maxUseful = Math.ceil(remainExp / RULES.POTION_EXP);
  const useCount = Math.min(requestedCount, s.potions, maxUseful);
  if (useCount <= 0) return { ok: false, reason: '사용할 물약이 없습니다.' };

  s.potions -= useCount;
  const res = applyExpToHero(hero, useCount * RULES.POTION_EXP);
  mergeStore.save();
  mergeStore.notify('levelup');
  return { ok: true, usedPotions: useCount, expGained: useCount * RULES.POTION_EXP, ...res };
}

export function getFeedExpValue(hero) {
  const g = GRADE_MAP[hero.grade];
  if (!g || hero.grade === 'mythic') return 0;
  return g.feedExp + getTotalExpAtLevel(hero.grade, hero.level, hero.exp);
}

export function canUseAsMaterial(hero, purpose, opts = {}) {
  if (!hero) return { ok: false, reason: '대상 없음' };
  if (!opts.allowParty && isInParty(hero.uid)) return { ok: false, reason: '출전 중' };
  if (hero.locked) return { ok: false, reason: '잠금 상태' };
  if (hero.grade === 'mythic') return { ok: false, reason: '신화 보호' };
  if (purpose === 'merge' && hero.level < 5) return { ok: false, reason: 'Lv.5 필요' };
  return { ok: true, reason: '' };
}

export function previewFeedResult(targetUid, materialUid) {
  const target = findHero(targetUid);
  const mat = findHero(materialUid);
  if (!target || !mat) return null;
  const g = GRADE_MAP[target.grade];
  const expGain = getFeedExpValue(mat);
  let lv = target.level;
  let exp = target.exp;
  let rem = expGain;
  while (rem > 0 && lv < g.maxLevel) {
    const need = getExpNeededForNextLevel(target.grade, lv);
    const toNext = need - exp;
    if (rem >= toNext) { rem -= toNext; lv += 1; exp = 0; }
    else { exp += rem; rem = 0; }
  }
  if (lv >= g.maxLevel) exp = 0;
  return {
    expGain,
    beforeLevel: target.level,
    afterLevel: lv,
    leveledUp: lv > target.level,
    reachesMax: lv >= g.maxLevel
  };
}

export function feedHeroes(targetUid, materialUids) {
  const s = mergeStore.getState();
  const target = findHero(targetUid);
  if (!target) return { ok: false, reason: '대상 영웅을 찾을 수 없습니다.' };
  if (getRemainingExpToMax(target) <= 0) return { ok: false, reason: '이미 최대 레벨입니다.' };

  const uniqueIds = [...new Set(materialUids)].filter((id) => id !== targetUid);
  if (uniqueIds.length === 0) return { ok: false, reason: '재료 영웅을 선택해 주세요.' };

  const mats = [];
  for (const mid of uniqueIds) {
    const m = findHero(mid);
    const chk = canUseAsMaterial(m, 'feed');
    if (!chk.ok) return { ok: false, reason: `재료 사용 불가 (${chk.reason})` };
    mats.push(m);
  }

  let totalExp = 0;
  const returnedEquips = [];
  mats.forEach((m) => {
    totalExp += getFeedExpValue(m);
    returnedEquips.push(...unequipAllFromHero(m, s));
  });

  const matSet = new Set(uniqueIds);
  s.heroes = s.heroes.filter((h) => !matSet.has(h.uid));
  const res = applyExpToHero(target, totalExp);
  mergeStore.save();
  mergeStore.notify('feed');
  return { ok: true, consumedCount: mats.length, expGained: totalExp, returnedEquips, ...res };
}

export function mergeHeroes(uidA, uidB, opts = {}) {
  const s = mergeStore.getState();
  if (uidA === uidB) return { ok: false, reason: '서로 다른 영웅 2명을 선택해 주세요.' };
  const hA = findHero(uidA);
  const hB = findHero(uidB);
  if (!hA || !hB) return { ok: false, reason: '영웅을 찾을 수 없습니다.' };
  if (hA.grade !== hB.grade) return { ok: false, reason: '같은 등급 2명만 합성할 수 있습니다.' };

  const allowParty = Boolean(opts.allowPartyReplace);
  const cA = canUseAsMaterial(hA, 'merge', { allowParty });
  if (!cA.ok) return { ok: false, reason: `재료 1 합성 불가 (${cA.reason})` };
  const cB = canUseAsMaterial(hB, 'merge', { allowParty });
  if (!cB.ok) return { ok: false, reason: `재료 2 합성 불가 (${cB.reason})` };

  const nextGrade = getNextGrade(hA.grade);
  if (!nextGrade) return { ok: false, reason: '최고 등급은 합성할 수 없습니다.' };

  const partySlotA = s.party.indexOf(uidA);
  const partySlotB = s.party.indexOf(uidB);

  const returnedEquips = [...unequipAllFromHero(hA, s), ...unequipAllFromHero(hB, s)];
  s.heroes = s.heroes.filter((h) => h.uid !== uidA && h.uid !== uidB);

  const pool = getHeroesByGrade(nextGrade.id);
  const chosen = (opts.forceHeroId && HERO_MAP[opts.forceHeroId] && HERO_MAP[opts.forceHeroId].grade === nextGrade.id)
    ? HERO_MAP[opts.forceHeroId]
    : pool[Math.floor(Math.random() * pool.length)];
  const created = createHeroInstance(chosen);
  const isNew = !s.codex[chosen.id];
  s.codex[chosen.id] = true;
  s.heroes.push(created);
  s.stats.totalMerges += 1;

  // 출전 중 영웅을 합성했다면 새로 태어난 상위 영웅을 그 자리에 자동 배치
  if (partySlotA !== -1) s.party[partySlotA] = null;
  if (partySlotB !== -1) s.party[partySlotB] = null;
  const inheritSlot = partySlotB !== -1 ? partySlotB : partySlotA;
  if (inheritSlot !== -1) {
    s.party[inheritSlot] = created.uid;
  }

  mergeStore.save();
  mergeStore.notify('merge');
  return { ok: true, instance: created, meta: chosen, isNew, returnedEquips, inheritedParty: inheritSlot !== -1 };
}

export function getMergeReadyGrades() {
  const s = mergeStore.getState();
  const groups = {};
  s.heroes.forEach((h) => {
    if (canUseAsMaterial(h, 'merge', { allowParty: true }).ok) {
      groups[h.grade] = groups[h.grade] || [];
      groups[h.grade].push(h);
    }
  });
  return GRADES.filter((g) => groups[g.id] && groups[g.id].length >= 2)
    .map((g) => ({ grade: g, heroes: groups[g.id] }));
}

export function toggleLock(heroUid) {
  const h = findHero(heroUid);
  if (!h) return { ok: false };
  h.locked = !h.locked;
  mergeStore.save();
  mergeStore.notify('lock');
  return { ok: true, locked: h.locked };
}

export function setPartySlot(slotIndex, heroUid) {
  const s = mergeStore.getState();
  if (slotIndex < 0 || slotIndex > 2) return { ok: false };
  if (heroUid === null) {
    if (s.party.filter(Boolean).length <= 1 && s.party[slotIndex]) {
      return { ok: false, reason: '최소 1명은 출전해야 합니다.' };
    }
    s.party[slotIndex] = null;
  } else {
    const prevIdx = s.party.indexOf(heroUid);
    if (prevIdx !== -1) {
      const tmp = s.party[slotIndex];
      s.party[slotIndex] = heroUid;
      s.party[prevIdx] = tmp;
    } else {
      s.party[slotIndex] = heroUid;
    }
  }
  mergeStore.save();
  mergeStore.notify('party');
  return { ok: true };
}

export function swapPartySlots(idxA, idxB) {
  const s = mergeStore.getState();
  if (idxA < 0 || idxA > 2 || idxB < 0 || idxB > 2) return;
  const tmp = s.party[idxA];
  s.party[idxA] = s.party[idxB];
  s.party[idxB] = tmp;
  mergeStore.save();
  mergeStore.notify('party');
}

export function computeHeroStats(hero, stateObj, battleBuffs) {
  const s = stateObj || mergeStore.getState();
  const meta = HERO_MAP[hero.heroId];
  const grade = GRADE_MAP[hero.grade];
  const role = ROLES[meta.role];
  const buffs = battleBuffs || {};

  const levelMult = 1 + (hero.level - 1) * 0.10;
  const rawPower = grade.basePower * levelMult;

  let atkPct = 0, hpPct = 0, spdPct = 0;
  ['weapon', 'armor', 'helm'].forEach((slot) => {
    const eqUid = hero.equips && hero.equips[slot];
    if (!eqUid) return;
    const eq = s.equipments.find((e) => e.uid === eqUid);
    if (!eq) return;
    const bonus = getEquipBonus(eq);
    if (slot === 'weapon') atkPct += bonus;
    else if (slot === 'armor') hpPct += bonus;
    else if (slot === 'helm') spdPct += bonus;
  });

  const totalAtkPct = atkPct + (buffs.atkBonus || 0);
  const totalSpdPct = Math.min(RULES.MAX_SPD_BONUS, spdPct + (buffs.spdBonus || 0));

  return {
    maxHp: Math.round(rawPower * 4.0 * role.hpMult * (1 + hpPct)),
    atk: Math.round(rawPower * 0.35 * role.atkMult * (1 + totalAtkPct)),
    spd: Number((role.baseSpd * (1 + totalSpdPct)).toFixed(2)),
    range: role.range,
    power: Math.round(rawPower * (1 + atkPct * 0.45 + hpPct * 0.35 + Math.min(RULES.MAX_SPD_BONUS, spdPct) * 0.40)),
    atkPct,
    hpPct,
    spdPct: Math.min(RULES.MAX_SPD_BONUS, spdPct)
  };
}

export function getPartyTotalPower(stateObj) {
  const s = stateObj || mergeStore.getState();
  return s.party.reduce((sum, hUid) => {
    if (!hUid) return sum;
    const h = s.heroes.find((x) => x.uid === hUid);
    return h ? sum + computeHeroStats(h, s).power : sum;
  }, 0);
}

export function sortHeroes(heroes, stateObj) {
  const s = stateObj || mergeStore.getState();
  return [...heroes].sort((a, b) => {
    const pA = s.party.includes(a.uid) ? 1 : 0;
    const pB = s.party.includes(b.uid) ? 1 : 0;
    if (pA !== pB) return pB - pA;
    const gA = GRADE_MAP[a.grade].order;
    const gB = GRADE_MAP[b.grade].order;
    if (gA !== gB) return gB - gA;
    if (a.level !== b.level) return b.level - a.level;
    return b.exp - a.exp;
  });
}
/**
 * 3D 대기실 전용 정렬:
 * 1) 합성 가능한 같은 등급 ★5 짝꿍(2명 단위)을 최우선으로 나란히 배치 (1페이지 인접 보장)
 * 2) 나머지 영웅은 출전 중 -> 높은 등급 -> 높은 레벨 -> 높은 EXP 순
 */
export function sortHeroesForLounge(heroes, stateObj) {
  const s = stateObj || mergeStore.getState();
  const baseSorted = sortHeroes(heroes, s);
  const byGradeMergeable = {};

  baseSorted.forEach((h) => {
    if (canUseAsMaterial(h, 'merge', { allowParty: true }).ok) {
      byGradeMergeable[h.grade] = byGradeMergeable[h.grade] || [];
      byGradeMergeable[h.grade].push(h);
    }
  });

  const pairedIds = new Set();
  const frontPairs = [];

  // 높은 등급부터 짝수 쌍(2, 4, 6...) 우선 인접 배치
  [...GRADES].reverse().forEach((g) => {
    const grp = byGradeMergeable[g.id];
    if (!grp || grp.length < 2) return;
    const pairCount = Math.floor(grp.length / 2) * 2;
    for (let i = 0; i < pairCount; i++) {
      frontPairs.push(grp[i]);
      pairedIds.add(grp[i].uid);
    }
  });

  const rest = baseSorted.filter((h) => !pairedIds.has(h.uid));
  return [...frontPairs, ...rest];
}

/**
 * 최강 영웅 3명 자동 배치 (앞줄: 근거리 탱커 우선 · 중간: 특수형 우선 · 뒷줄: 원거리 우선)
 */
export function autoSelectBestParty() {
  const s = mergeStore.getState();
  if (!s.heroes || s.heroes.length === 0) return { ok: false, party: [] };

  const scored = s.heroes
    .map((h) => ({
      hero: h,
      role: (HERO_MAP[h.heroId] && HERO_MAP[h.heroId].role) || 'melee',
      power: computeHeroStats(h, s).power
    }))
    .sort((a, b) => b.power - a.power);

  const top3 = scored.slice(0, 3);
  const slots = [null, null, null];
  const remaining = [...top3];

  // 0번(앞줄): 근거리 우선
  const meleeIdx = remaining.findIndex((x) => x.role === 'melee');
  if (meleeIdx !== -1) slots[0] = remaining.splice(meleeIdx, 1)[0];
  // 2번(뒷줄): 원거리 우선
  const rangedIdx = remaining.findIndex((x) => x.role === 'ranged');
  if (rangedIdx !== -1) slots[2] = remaining.splice(rangedIdx, 1)[0];
  // 1번(중간): 특수형 우선
  const specIdx = remaining.findIndex((x) => x.role === 'special');
  if (specIdx !== -1) slots[1] = remaining.splice(specIdx, 1)[0];

  // 남은 영웅을 빈 슬롯(앞->중->뒤)에 채우기
  for (let i = 0; i < 3; i++) {
    if (!slots[i] && remaining.length > 0) {
      slots[i] = remaining.shift();
    }
  }

  s.party = slots.map((x) => (x ? x.hero.uid : null));
  mergeStore.save();
  mergeStore.notify('party');
  return { ok: true, party: s.party.slice() };
}
