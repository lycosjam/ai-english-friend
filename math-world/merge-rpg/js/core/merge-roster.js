/**
 * merge-rpg/js/core/merge-roster.js (v3.0)
 * 15칸 보드 소환 · 드래그 이동/교체/즉시 합체 변신 · 9단계 초월 · 전투력 계산
 */
import {
  BOARD_SIZE, MAX_TIER, ROLES, RULES, getTierInfo, getUnitUpgradeCost
} from '../data/merge-config.js?v=20261228b';
import { getHeroByBranchTier, getHeroMeta } from '../data/merge-heroes.js?v=20261211f';
import { mergeStore, makeInitialUnit } from './merge-store.js?v=20261228b';

export function canMergeUnits(uA, uB) {
  if (!uA || !uB) return false;
  if (uA.uid === uB.uid) return false;
  return (
    uA.tier === uB.tier &&
    (uA.transcend || 0) === (uB.transcend || 0)
  );
}

function resolveMergedBranch(uA, uB) {
  return uA.branch === uB.branch ? uA.branch : 'melee';
}

export function getUnitAt(state, key) {
  if (key === 'overflow') return state.overflowSlot || null;
  const idx = Number(key);
  if (!Number.isInteger(idx) || idx < 0 || idx >= BOARD_SIZE) return null;
  return state.board[idx] || null;
}

function setUnitAt(state, key, unit) {
  if (key === 'overflow') {
    state.overflowSlot = unit || null;
    return;
  }
  const idx = Number(key);
  if (Number.isInteger(idx) && idx >= 0 && idx < BOARD_SIZE) {
    state.board[idx] = unit || null;
  }
}

function findEmptySlotForBranch(board, branch) {
  if (branch === 'ranged') {
    for (let row = 2; row >= 0; row--) {
      for (let col = 0; col < 5; col++) {
        const idx = row * 5 + col;
        if (!board[idx]) return idx;
      }
    }
    return -1;
  }
  for (let i = 0; i < BOARD_SIZE; i++) {
    if (!board[i]) return i;
  }
  return -1;
}

function registerCodexAndStats(state, unit) {
  const isNew = !state.codex[unit.heroId];
  state.codex[unit.heroId] = true;
  if (unit.tier > (state.stats.highestTierReached || 1)) {
    state.stats.highestTierReached = unit.tier;
  }
  return isNew;
}

export function summonUnit(branch, opts = {}) {
  const b = branch === 'ranged' ? 'ranged' : 'melee';
  const s = mergeStore.state;

  const hasTicket = (Number(s.tickets) || 0) >= 1;
  let paidCash = false;

  if (!hasTicket) {
    if (opts.allowCashFallback && mergeStore.getCash() >= RULES.TICKET_CASH_PRICE) {
      paidCash = true;
    } else {
      return {
        ok: false,
        reason: 'no_tickets',
        message: '소환권이 부족해요! 상점에서 50캐쉬로 구매할 수 있어요.'
      };
    }
  }

  const emptyIdx = findEmptySlotForBranch(s.board, b);
  let autoMergeIdx = -1;
  if (emptyIdx < 0) {
    autoMergeIdx = s.board.findIndex(
      (u) => u && u.branch === b && u.tier === 1 && (u.transcend || 0) === 0
    );
    if (autoMergeIdx < 0) {
      autoMergeIdx = s.board.findIndex(
        (u) => u && u.tier === 1 && (u.transcend || 0) === 0
      );
    }
  }
  const canUseOverflow = emptyIdx < 0 && autoMergeIdx < 0 && !s.overflowSlot;

  if (emptyIdx < 0 && autoMergeIdx < 0 && !canUseOverflow) {
    return {
      ok: false,
      reason: 'board_full',
      message: '기지가 가득 찼어요! 같은 단계 영웅을 합체하거나 휴지통으로 정리해 주세요.'
    };
  }

  if (paidCash) {
    if (!mergeStore.spendCash(RULES.TICKET_CASH_PRICE, 'instant_summon_cash')) {
      return { ok: false, reason: 'no_cash', message: '캐쉬가 부족해요!' };
    }
  } else {
    s.tickets -= 1;
  }
  const summonCash = paidCash ? RULES.TICKET_CASH_PRICE : 0;
  s.stats.totalSummons = (s.stats.totalSummons || 0) + 1;

  if (emptyIdx >= 0) {
    const unit = makeInitialUnit(b, 1, 0, summonCash);
    s.board[emptyIdx] = unit;
    const isNew = registerCodexAndStats(s, unit);
    mergeStore.save('summon');
    return { ok: true, action: 'placed', slotKey: emptyIdx, unit, isNew, paidCash };
  }

  if (autoMergeIdx >= 0) {
    const existing = s.board[autoMergeIdx];
    const mergedBranch = existing && existing.branch === b ? b : 'melee';
    const mergedCash = (Number(existing && existing.investedCash) || 0) + summonCash;
    const merged = makeInitialUnit(mergedBranch, 2, 0, mergedCash);
    s.board[autoMergeIdx] = merged;
    s.stats.totalMerges = (s.stats.totalMerges || 0) + 1;
    const isNew = registerCodexAndStats(s, merged);
    mergeStore.save('summon_automerge');
    return {
      ok: true,
      action: 'auto_merged',
      slotKey: autoMergeIdx,
      unit: merged,
      isNew,
      paidCash,
      isCrossBranch: Boolean(existing && existing.branch !== b)
    };
  }

  const overflowUnit = makeInitialUnit(b, 1, 0, summonCash);
  s.overflowSlot = overflowUnit;
  const isNew = registerCodexAndStats(s, overflowUnit);
  mergeStore.save('summon_overflow');
  return { ok: true, action: 'overflow', slotKey: 'overflow', unit: overflowUnit, isNew, paidCash };
}

export function moveOrMergeSlot(fromKey, toKey) {
  if (fromKey === toKey) return { ok: false, reason: 'same_slot' };
  if (toKey === 'overflow') return { ok: false, reason: 'cannot_drop_overflow' };

  const s = mergeStore.state;
  const uFrom = getUnitAt(s, fromKey);
  if (!uFrom) return { ok: false, reason: 'empty_source' };

  const uTo = getUnitAt(s, toKey);

  if (!uTo) {
    setUnitAt(s, toKey, uFrom);
    setUnitAt(s, fromKey, null);
    mergeStore.save('move');
    return { ok: true, action: 'moved', fromKey, toKey, unit: uFrom };
  }

  if (canMergeUnits(uFrom, uTo)) {
    let nextTier = uTo.tier;
    let nextTranscend = uTo.transcend || 0;
    if (uTo.tier < MAX_TIER) {
      nextTier = uTo.tier + 1;
      nextTranscend = 0;
    } else {
      nextTier = MAX_TIER;
      nextTranscend = (uTo.transcend || 0) + 1;
    }

    const nextBranch = resolveMergedBranch(uFrom, uTo);
    const mergedCash = (Number(uFrom.investedCash) || 0) + (Number(uTo.investedCash) || 0);
    const merged = makeInitialUnit(nextBranch, nextTier, nextTranscend, mergedCash);
    setUnitAt(s, toKey, merged);
    setUnitAt(s, fromKey, null);

    s.stats.totalMerges = (s.stats.totalMerges || 0) + 1;
    const isNew = registerCodexAndStats(s, merged);
    mergeStore.save('merge');
    return {
      ok: true,
      action: 'merged',
      fromKey,
      toKey,
      unit: merged,
      isNew,
      isTranscend: nextTranscend > 0,
      isCrossBranch: uFrom.branch !== uTo.branch
    };
  }

  if (fromKey === 'overflow') {
    return { ok: false, reason: 'overflow_swap_blocked' };
  }

  setUnitAt(s, toKey, uFrom);
  setUnitAt(s, fromKey, uTo);
  mergeStore.save('swap');
  return { ok: true, action: 'swapped', fromKey, toKey, unit: uFrom, swappedWith: uTo };
}

export function placeOverflowToBoard() {
  const s = mergeStore.state;
  if (!s.overflowSlot) return { ok: false, reason: 'no_overflow' };

  let mergeTargetIdx = s.board.findIndex(
    (u) => u && u.branch === s.overflowSlot.branch && canMergeUnits(s.overflowSlot, u)
  );
  if (mergeTargetIdx < 0) {
    mergeTargetIdx = s.board.findIndex((u) => canMergeUnits(s.overflowSlot, u));
  }
  if (mergeTargetIdx >= 0) {
    return moveOrMergeSlot('overflow', mergeTargetIdx);
  }

  const emptyIdx = findEmptySlotForBranch(s.board, s.overflowSlot.branch);
  if (emptyIdx >= 0) {
    return moveOrMergeSlot('overflow', emptyIdx);
  }

  return {
    ok: false,
    reason: 'board_full',
    message: '기지에 빈칸이 없어요! 먼저 같은 단계 영웅을 합체하거나 정리해 주세요.'
  };
}

export function getUnitUpgradePreview(unit) {
  if (!unit) return null;
  const curTier = Math.max(1, Math.min(MAX_TIER, Math.floor(Number(unit.tier) || 1)));
  const curTranscend = curTier === MAX_TIER ? Math.max(0, Math.floor(Number(unit.transcend) || 0)) : 0;
  const nextTier = curTier < MAX_TIER ? curTier + 1 : MAX_TIER;
  const nextTranscend = curTier < MAX_TIER ? 0 : curTranscend + 1;
  const cost = getUnitUpgradeCost(curTier, curTranscend);
  const nextMeta = getHeroByBranchTier(unit.branch, nextTier);
  const nextMockUnit = {
    branch: unit.branch,
    tier: nextTier,
    transcend: nextTranscend,
    heroId: nextMeta.id
  };
  return {
    cost,
    curTier,
    curTranscend,
    nextTier,
    nextTranscend,
    isTranscend: nextTranscend > 0,
    curMeta: getHeroMeta(unit.heroId),
    nextMeta,
    curStats: computeUnitStats(unit),
    nextStats: computeUnitStats(nextMockUnit)
  };
}

export function upgradeUnitWithCash(slotKey) {
  const s = mergeStore.state;
  const unit = getUnitAt(s, slotKey);
  if (!unit) return { ok: false, reason: 'empty_slot', message: '선택한 칸에 영웅이 없어요.' };

  const preview = getUnitUpgradePreview(unit);
  if (!preview) return { ok: false, reason: 'invalid_unit', message: '성장할 수 없는 영웅이에요.' };

  if (mergeStore.getCash() < preview.cost) {
    return {
      ok: false,
      reason: 'no_cash',
      cost: preview.cost,
      message: `캐쉬가 부족해요! (${preview.cost.toLocaleString()}C 필요)`
    };
  }

  if (!mergeStore.spendCash(preview.cost, 'direct_upgrade_cash')) {
    return { ok: false, reason: 'no_cash', cost: preview.cost, message: '캐쉬가 부족해요!' };
  }

  const nextInvested = (Number(unit.investedCash) || 0) + preview.cost;
  const upgraded = makeInitialUnit(unit.branch, preview.nextTier, preview.nextTranscend, nextInvested);
  setUnitAt(s, slotKey, upgraded);
  s.stats.totalUpgrades = (s.stats.totalUpgrades || 0) + 1;
  const isNew = registerCodexAndStats(s, upgraded);
  mergeStore.save('upgrade_cash');

  return {
    ok: true,
    action: 'upgraded',
    slotKey,
    prevUnit: unit,
    unit: upgraded,
    cost: preview.cost,
    isNew,
    isTranscend: preview.isTranscend
  };
}

export function trashUnitAt(slotKey) {
  const s = mergeStore.state;
  const unit = getUnitAt(s, slotKey);
  if (!unit) return { ok: false, reason: 'empty_slot', message: '버릴 영웅이 없어요.' };

  if (slotKey !== 'overflow') {
    const boardCount = getBoardUnits(s).length;
    if (boardCount <= 1) {
      return {
        ok: false,
        reason: 'last_unit',
        message: '최소 1명의 영웅은 기지에 남아 있어야 해요!'
      };
    }
  }

  const refund = Math.max(0, Math.floor(Number(unit.investedCash) || 0));
  setUnitAt(s, slotKey, null);

  if (refund > 0) {
    mergeStore.addCash(refund, 'trash_refund');
  } else {
    mergeStore.save('trash_unit');
  }

  return {
    ok: true,
    action: 'trashed',
    slotKey,
    unit,
    refund
  };
}

export function findMergeablePairs(state = mergeStore.state) {
  const pairs = [];
  const entries = [];
  for (let i = 0; i < BOARD_SIZE; i++) {
    if (state.board[i]) entries.push({ key: i, unit: state.board[i] });
  }
  if (state.overflowSlot) {
    entries.push({ key: 'overflow', unit: state.overflowSlot });
  }
  for (let i = 0; i < entries.length; i++) {
    for (let j = i + 1; j < entries.length; j++) {
      if (canMergeUnits(entries[i].unit, entries[j].unit)) {
        pairs.push([entries[i].key, entries[j].key]);
      }
    }
  }
  return pairs;
}

export function computeUnitStats(unit, battleBuffs = {}) {
  const tierInfo = getTierInfo(unit.tier);
  const meta = getHeroMeta(unit.heroId || getHeroByBranchTier(unit.branch, unit.tier).id);
  const roleInfo = ROLES[meta.role] || ROLES.melee;

  const transcendMult = (unit.transcend || 0) > 0
    ? Math.pow(RULES.TRANSCEND_POWER_MULT, unit.transcend)
    : 1;
  const power = tierInfo.basePower * transcendMult;

  const hpBonus = Number(battleBuffs.hpBonus) || 0;
  const atkBonus = Number(battleBuffs.atkBonus) || 0;
  const spdBonus = Math.min(RULES.MAX_SPD_BONUS, Number(battleBuffs.spdBonus) || 0);

  const maxHp = Math.round(power * 3.8 * roleInfo.hpMult * (1 + hpBonus));
  const atk = Math.round(power * 0.42 * roleInfo.atkMult * (1 + atkBonus));
  const spd = Number((roleInfo.baseSpd * (1 + spdBonus)).toFixed(3));

  return {
    power: Math.round(power),
    maxHp: Math.max(10, maxHp),
    atk: Math.max(1, atk),
    spd,
    range: roleInfo.range,
    role: meta.role,
    skill: meta.skill || null,
    meta,
    tierInfo
  };
}

export function getBoardUnits(state = mergeStore.state) {
  const list = [];
  for (let i = 0; i < BOARD_SIZE; i++) {
    if (state.board[i]) {
      list.push({ slotIdx: i, unit: state.board[i] });
    }
  }
  return list;
}

export function getBoardTotalPower(state = mergeStore.state) {
  let total = 0;
  for (let i = 0; i < BOARD_SIZE; i++) {
    const u = state.board[i];
    if (u) total += computeUnitStats(u).power;
  }
  return total;
}
