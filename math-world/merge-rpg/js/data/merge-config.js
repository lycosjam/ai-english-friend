/**
 * merge-rpg/js/data/merge-config.js (v3.0)
 * 올림포스 15칸(5x3) 순수 변신 머지 RPG — 2갈래 9단계, 규칙, 1판 부스터 3종, 몬스터 12종
 */

export const MAX_TIER = 9;
export const BOARD_COLS = 5;
export const BOARD_ROWS = 3;
export const BOARD_SIZE = BOARD_COLS * BOARD_ROWS; // 15

export const TIERS = [
  { tier: 1, id: 't1', name: '1단계', shortName: 'T1', color: '#64748b', bg: '#f1f5f9', border: '#cbd5e1', hex: 0x94a3b8, basePower: 100,   scale3d: 0.70 },
  { tier: 2, id: 't2', name: '2단계', shortName: 'T2', color: '#16a34a', bg: '#dcfce7', border: '#86efac', hex: 0x22c55e, basePower: 225,   scale3d: 0.76 },
  { tier: 3, id: 't3', name: '3단계', shortName: 'T3', color: '#0284c7', bg: '#e0f2fe', border: '#7dd3fc', hex: 0x0ea5e9, basePower: 505,   scale3d: 0.82 },
  { tier: 4, id: 't4', name: '4단계', shortName: 'T4', color: '#2563eb', bg: '#dbeafe', border: '#93c5fd', hex: 0x3b82f6, basePower: 1140,  scale3d: 0.88 },
  { tier: 5, id: 't5', name: '5단계', shortName: 'T5', color: '#7c3aed', bg: '#ede9fe', border: '#c4b5fd', hex: 0x9333ea, basePower: 2560,  scale3d: 0.94 },
  { tier: 6, id: 't6', name: '6단계', shortName: 'T6', color: '#db2777', bg: '#fce7f3', border: '#f9a8d4', hex: 0xec4899, basePower: 5760,  scale3d: 1.00 },
  { tier: 7, id: 't7', name: '7단계', shortName: 'T7', color: '#ea580c', bg: '#ffedd5', border: '#fdba74', hex: 0xf97316, basePower: 12960, scale3d: 1.06 },
  { tier: 8, id: 't8', name: '8단계', shortName: 'T8', color: '#d97706', bg: '#fef3c7', border: '#fcd34d', hex: 0xf59e0b, basePower: 29200, scale3d: 1.12 },
  { tier: 9, id: 't9', name: '9단계', shortName: 'T9', color: '#dc2626', bg: '#fee2e2', border: '#fca5a5', hex: 0xef4444, basePower: 65600, scale3d: 1.20 }
];

export const TIER_MAP = Object.fromEntries(TIERS.map((t) => [t.tier, t]));

export const MERGE_TREES = {
  melee: [
    'apollo_kid', 'theseus', 'perseus', 'achilles', 'hephaestus',
    'athena', 'ares', 'heracles', 'poseidon'
  ],
  ranged: [
    'icarus', 'odysseus', 'eros', 'aphrodite', 'hermes',
    'artemis', 'hera', 'hades', 'zeus'
  ]
};

export const BRANCHES = {
  melee:  { id: 'melee',  name: '근거리 전사', short: '근거리', desc: '앞줄 탱커·전사', color: '#ea580c', hex: 0xea580c },
  ranged: { id: 'ranged', name: '원거리 신궁', short: '원거리', desc: '뒷줄 딜러·지원', color: '#0284c7', hex: 0x0284c7 }
};

export const ROLES = {
  melee:  { id: 'melee',  name: '근거리', desc: '앞줄 탱커·전사', hpMult: 1.35, atkMult: 0.90, baseSpd: 1.00, range: 1.15, color: '#ea580c' },
  ranged: { id: 'ranged', name: '원거리', desc: '뒷줄 딜러·지원', hpMult: 0.78, atkMult: 1.22, baseSpd: 1.00, range: 5.10, color: '#0284c7' }
};

export const SKILLS = {
  atk_buff: { id: 'atk_buff', name: '공격력 증가', short: '공증', color: '#f59e0b', hex: 0xf59e0b, desc: '4초간 아군 전체 공격력 +25%', duration: 4.0, atkBonus: 0.25 },
  slow:     { id: 'slow',     name: '적 느리게',   short: '감속', color: '#06b6d4', hex: 0x38bdf8, desc: '4초간 주변 적 이동·공속 -30%', duration: 4.0, slowRate: 0.30, radius: 2.35 },
  aoe:      { id: 'aoe',      name: '광역 공격',   short: '광역', color: '#ef4444', hex: 0xef4444, desc: '주변 모든 적에게 ATK 140% 피해', multiplier: 1.40, radius: 2.45 }
};

const ROW_LABELS = ['앞줄', '중간', '뒷줄'];
export const BOARD_SLOTS = Array.from({ length: BOARD_SIZE }, (_, idx) => {
  const row = Math.floor(idx / BOARD_COLS);
  const col = idx % BOARD_COLS;
  return {
    idx,
    row,
    col,
    label: `${ROW_LABELS[row]} ${col + 1}`,
    x: Number(((col - 2) * 1.08).toFixed(2)),
    z: Number((1.05 + row * 1.08).toFixed(2))
  };
});

export const RULES = {
  MAX_STAGE_PER_ARENA: 100,
  CASH_PER_ANSWER: 5,
  TICKET_CASH_PRICE: 50,
  BOSS_CLEAR_CASH: 50,
  TRANSCEND_POWER_MULT: 2.25,
  DAILY_LOGIN_TICKETS: 2,
  DAILY_MOUNTAIN_TICKETS: 2,
  DAILY_DESERT_TICKETS: 1,
  DAILY_ENGLISH_TICKETS: 1,
  DAILY_TICKET_LIMIT: 6,
  ENGLISH_WORDS_PER_TICKET: 3,
  MAX_SPD_BONUS: 0.60,
  DAMAGE_VARIANCE: 0.10,
  LUCKY_HIT_CHANCE: 0.10,
  LUCKY_HIT_MULT: 1.50,
  SKILL_TRIGGER_HITS: 4,
  BOSS_TRIGGER_HITS: 4,
  BOSS_SLAM_MULT: 1.50,
  DEFAULT_PLAY_LIMIT_MIN: 20
};

export const CONSUMABLES = {
  lightning_candy: {
    id: 'lightning_candy',
    name: '번개 사탕',
    shortName: '사탕',
    price: 30,
    desc: '이번 전투 아군 전체 공속 +20%',
    spdBonus: 0.20,
    atkBonus: 0,
    hpBonus: 0,
    color: '#0ea5e9'
  },
  power_potion: {
    id: 'power_potion',
    name: '힘의 물약',
    shortName: '힘물약',
    price: 30,
    desc: '이번 전투 아군 전체 공격력 +15%',
    spdBonus: 0,
    atkBonus: 0.15,
    hpBonus: 0,
    color: '#ef4444'
  },
  golden_shield: {
    id: 'golden_shield',
    name: '황금 방패',
    shortName: '방패',
    price: 30,
    desc: '이번 전투 아군 전체 최대 체력 +20%',
    spdBonus: 0,
    atkBonus: 0,
    hpBonus: 0.20,
    color: '#eab308'
  }
};

export const MONSTERS = [
  { id: 'slime',  name: '숲 슬라임',     color: '#22c55e', accent: '#4ade80', hover: 0 },
  { id: 'goblin', name: '통나무 도깨비', color: '#78350f', accent: '#a16207', hover: 0 },
  { id: 'golem',  name: '바위 골렘',     color: '#64748b', accent: '#38bdf8', hover: 0 },
  { id: 'bat',    name: '꼬마 박쥐',     color: '#581c87', accent: '#a855f7', hover: 0.38 },
  { id: 'wolf',   name: '얼음 늑대',     color: '#60a5fa', accent: '#bae6fd', hover: 0 },
  { id: 'yeti',   name: '눈보라 예티',   color: '#e2e8f0', accent: '#38bdf8', hover: 0 },
  { id: 'scorp',  name: '아기 전갈',     color: '#ea580c', accent: '#fb923c', hover: 0 },
  { id: 'lizard', name: '사막 도마뱀',   color: '#65a30d', accent: '#84cc16', hover: 0 },
  { id: 'giant',  name: '모래 거인',     color: '#d97706', accent: '#f59e0b', hover: 0 },
  { id: 'scarab', name: '황금 풍뎅이',   color: '#facc15', accent: '#06b6d4', hover: 0.08 },
  { id: 'mummy',  name: '미라 병사',     color: '#fde68a', accent: '#34d399', hover: 0 },
  { id: 'sphinx', name: '황금 스핑크스', color: '#eab308', accent: '#38bdf8', hover: 0 }
];

export const MONSTER_MAP = Object.fromEntries(MONSTERS.map((m) => [m.id, m]));

export function getTierInfo(tier) {
  const t = Math.max(1, Math.min(MAX_TIER, Math.floor(Number(tier) || 1)));
  return TIER_MAP[t] || TIERS[0];
}

export function getTierBadgeText(tier, transcend = 0) {
  const t = Math.max(1, Math.min(MAX_TIER, Math.floor(Number(tier) || 1)));
  const tr = Math.max(0, Math.floor(Number(transcend) || 0));
  return tr > 0 ? `${t}+${tr}` : String(t);
}

export function getStageMultiplier(stage, arena = 1) {
  const a = Math.max(1, Math.floor(Number(arena) || 1));
  const st = Math.max(1, Math.floor(Number(stage) || 1));
  const totalStage = (a - 1) * RULES.MAX_STAGE_PER_ARENA + st;
  let m = 1.0;
  for (let s = 2; s <= totalStage; s++) {
    if (s <= 10) {
      m *= (s % 5 === 0) ? 1.30 : 1.26;
    } else if (s <= 25) {
      m *= (s % 5 === 0) ? 1.135 : 1.115;
    } else if (s <= 60) {
      m *= (s % 5 === 0) ? 1.062 : 1.052;
    } else if (s <= RULES.MAX_STAGE_PER_ARENA) {
      m *= (s % 5 === 0) ? 1.036 : 1.028;
    } else {
      m *= (s % 5 === 0) ? 1.028 : 1.022;
    }
  }
  return m;
}
