/**
 * merge-rpg/js/data/merge-config.js
 * 확정 밸런스 상수·등급·역할·스킬·스테이지 배율·세로형(하단 아군 vs 상단 몬스터) 진형 좌표
 */

export const GRADES = [
  { id: 'common',    name: '일반', order: 0, color: '#64748b', bg: '#f1f5f9', border: '#cbd5e1', hex: 0x94a3b8, basePower: 100,  maxLevel: 5,  expPerLv: 5,  totalToLv5: 20,  feedExp: 9,   summonWeight: 70 },
  { id: 'uncommon',  name: '고급', order: 1, color: '#16a34a', bg: '#dcfce7', border: '#86efac', hex: 0x22c55e, basePower: 220,  maxLevel: 5,  expPerLv: 10, totalToLv5: 40,  feedExp: 18,  summonWeight: 25 },
  { id: 'rare',      name: '희귀', order: 2, color: '#2563eb', bg: '#dbeafe', border: '#93c5fd', hex: 0x3b82f6, basePower: 480,  maxLevel: 5,  expPerLv: 20, totalToLv5: 80,  feedExp: 36,  summonWeight: 5  },
  { id: 'epic',      name: '영웅', order: 3, color: '#7c3aed', bg: '#ede9fe', border: '#c4b5fd', hex: 0x9333ea, basePower: 1050, maxLevel: 5,  expPerLv: 35, totalToLv5: 140, feedExp: 63,  summonWeight: 0  },
  { id: 'legendary', name: '전설', order: 4, color: '#d97706', bg: '#fef3c7', border: '#fcd34d', hex: 0xf59e0b, basePower: 2300, maxLevel: 5,  expPerLv: 60, totalToLv5: 240, feedExp: 108, summonWeight: 0  },
  { id: 'mythic',    name: '신화', order: 5, color: '#dc2626', bg: '#fee2e2', border: '#fca5a5', hex: 0xef4444, basePower: 5000, maxLevel: 20, expPerLv: 80, totalToLv5: 320, feedExp: 0,   summonWeight: 0, expAfterLv5: 100 }
];

export const GRADE_MAP = Object.fromEntries(GRADES.map((g) => [g.id, g]));

export const ROLES = {
  melee:   { id: 'melee',   name: '근거리', desc: '앞줄 탱커',  hpMult: 1.30, atkMult: 0.90, baseSpd: 1.00, range: 1.15, color: '#ea580c' },
  ranged:  { id: 'ranged',  name: '원거리', desc: '뒷줄 딜러',  hpMult: 0.80, atkMult: 1.20, baseSpd: 1.00, range: 4.85, color: '#0284c7' },
  special: { id: 'special', name: '특수형', desc: '중거리 스킬', hpMult: 1.00, atkMult: 0.95, baseSpd: 0.95, range: 3.25, color: '#9333ea' }
};

export const SKILLS = {
  atk_buff: { id: 'atk_buff', name: '공격력 증가', short: '공증', color: '#f59e0b', hex: 0xf59e0b, desc: '4초간 아군 전체 공격력 +25%',      duration: 4.0, atkBonus: 0.25 },
  slow:     { id: 'slow',     name: '적 느리게',   short: '감속', color: '#06b6d4', hex: 0x38bdf8, desc: '4초간 주변 적 이동·공속 -30%',    duration: 4.0, slowRate: 0.30, radius: 2.35 },
  aoe:      { id: 'aoe',      name: '광역 공격',   short: '광역', color: '#ef4444', hex: 0xef4444, desc: '주변 모든 적에게 ATK 140% 피해', multiplier: 1.40, radius: 2.45 }
};

export const WORLDS = {
  greek: { id: 'greek', name: '그리스 신화', short: '그리스', color: '#2563eb' },
  tk:    { id: 'tk',    name: '삼국지',     short: '삼국지', color: '#dc2626' }
};

export const RULES = {
  POTION_EXP: 12,
  MAX_STAGE_PER_ARENA: 100,
  CASH_PER_ANSWER: 5,
  MAX_SPD_BONUS: 0.60,
  SELL_REFUND_RATE: 0.60,
  PITY_COMMON_LIMIT: 3,
  DAILY_TICKET_LIMIT: 3,
  DAILY_MOUNTAIN_POTION_LIMIT: 3,
  DAILY_DESERT_POTION_LIMIT: 2,
  ENGLISH_WORDS_PER_TICKET: 3,
  DAMAGE_VARIANCE: 0.10,
  LUCKY_HIT_CHANCE: 0.10,
  LUCKY_HIT_MULT: 1.50,
  SKILL_TRIGGER_HITS: 4, // 일반 공격 4회 후 5타째 자동 발동
  BOSS_TRIGGER_HITS: 4,  // 보스 4회 공격 후 5타째 예고 강타
  BOSS_SLAM_MULT: 1.50,
  DEFAULT_PLAY_LIMIT_MIN: 20
};

// 세로 구도 3D 전장 기준 — 아래쪽(+Z) 아군 진형 앞(0)·중(1)·뒤(2)
export const FORMATION_SLOTS = [
  { idx: 0, label: '앞줄', roleHint: '탱커', x: 0.0,   z: 1.45 },
  { idx: 1, label: '중간', roleHint: '지원', x: -1.35, z: 2.55 },
  { idx: 2, label: '뒷줄', roleHint: '딜러', x: 1.35,  z: 3.35 }
];

export function getExpNeededForNextLevel(gradeId, currentLevel) {
  const g = GRADE_MAP[gradeId];
  if (!g || currentLevel >= g.maxLevel) return 0;
  if (gradeId === 'mythic' && currentLevel >= 5) return g.expAfterLv5;
  return g.expPerLv;
}

export function getTotalExpAtLevel(gradeId, level, currentExp) {
  let sum = currentExp || 0;
  for (let lv = 1; lv < level; lv++) {
    sum += getExpNeededForNextLevel(gradeId, lv);
  }
  return sum;
}

export function getStageMultiplier(stage, arena = 1) {
  const a = Math.max(1, Math.floor(Number(arena) || 1));
  const st = Math.max(1, Math.floor(Number(stage) || 1));
  const totalStage = (a - 1) * RULES.MAX_STAGE_PER_ARENA + st;
  let m = 1.0;
  for (let s = 2; s <= totalStage; s++) {
    if (s <= 25) {
      m *= (s % 5 === 0) ? 1.080 : 1.052;
    } else if (s <= RULES.MAX_STAGE_PER_ARENA) {
      m *= (s % 5 === 0) ? 1.036 : 1.022;
    } else {
      m *= (s % 5 === 0) ? 1.028 : 1.016;
    }
  }
  return m;
}

export function getNextGrade(gradeId) {
  const g = GRADE_MAP[gradeId];
  if (!g || g.order >= GRADES.length - 1) return null;
  return GRADES[g.order + 1];
}
