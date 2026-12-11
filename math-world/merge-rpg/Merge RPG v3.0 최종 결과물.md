# Merge RPG v3.0 최종 결과물 (안티그래비티 검수용)

- **대상 경로:** `math-world/merge-rpg/`
- **진행 현황:** 1~3단계 완료 (`js/data/*`, `js/core/*`, `js/scene3d/*`) / 4단계 예정

---

## 1단계: 데이터 계층 (`js/data/`)

### 1) `math-world/merge-rpg/js/data/merge-config.js`

```javascript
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
```

### 2) `math-world/merge-rpg/js/data/merge-heroes.js`

```javascript
/**
 * merge-rpg/js/data/merge-heroes.js (v3.0)
 * 그리스 신화 전용 2갈래 9단계(총 18명) 영웅 명단
 */

export const HEROES = [
  // ===================== 근거리 트리 (앞줄 전사·탱커, 1~9단계) =====================
  {
    id: 'apollo_kid', name: '꼬마 아폴론', title: '견습 영웅',
    world: 'greek', branch: 'melee', tier: 1, role: 'melee',
    skill: null, skillTitle: '나무검 견습',
    colors: ['#f59e0b', '#fef3c7', '#fbbf24'],
    visualEquips: { weaponId: 'weapon_wood', outfitId: 'armor_trainee', helmetId: null }
  },
  {
    id: 'theseus', name: '테세우스', title: '미궁의 기사',
    world: 'greek', branch: 'melee', tier: 2, role: 'melee',
    skill: null, skillTitle: '미궁의 검격',
    colors: ['#ef4444', '#fee2e2', '#991b1b'],
    visualEquips: { weaponId: 'weapon_bronze_spear', outfitId: 'armor_bronze', helmetId: 'helm_trainee' }
  },
  {
    id: 'perseus', name: '페르세우스', title: '거울방패 영웅',
    world: 'greek', branch: 'melee', tier: 3, role: 'melee',
    skill: null, skillTitle: '거울방패 돌격',
    colors: ['#0ea5e9', '#e0f2fe', '#0369a1'],
    visualEquips: { weaponId: 'weapon_bronze_spear', outfitId: 'armor_bronze', helmetId: 'helm_bronze' }
  },
  {
    id: 'achilles', name: '아킬레우스', title: '무적의 전사',
    world: 'greek', branch: 'melee', tier: 4, role: 'melee',
    skill: null, skillTitle: '무적의 창술',
    colors: ['#ca8a04', '#fef08a', '#854d0e'],
    visualEquips: { weaponId: 'weapon_athena_spear', outfitId: 'armor_bronze', helmetId: 'helm_bronze' }
  },
  {
    id: 'hephaestus', name: '헤파이스토스', title: '대장장이 신',
    world: 'greek', branch: 'melee', tier: 5, role: 'melee',
    skill: 'aoe', skillTitle: '용암 충격파',
    colors: ['#ea580c', '#ffedd5', '#9a3412'],
    visualEquips: { weaponId: 'weapon_hephaestus_hammer', outfitId: 'armor_hephaestus', helmetId: 'helm_hephaestus' }
  },
  {
    id: 'athena', name: '아테나', title: '지혜의 여신',
    world: 'greek', branch: 'melee', tier: 6, role: 'melee',
    skill: 'atk_buff', skillTitle: '지혜의 축복',
    colors: ['#4f46e5', '#e0e7ff', '#312e81'],
    visualEquips: { weaponId: 'weapon_athena_spear', outfitId: 'armor_athena', helmetId: 'helm_athena' }
  },
  {
    id: 'ares', name: '아레스', title: '전쟁의 신',
    world: 'greek', branch: 'melee', tier: 7, role: 'melee',
    skill: null, skillTitle: '전쟁의 쌍날도끼',
    colors: ['#dc2626', '#fecaca', '#7f1d1d'],
    visualEquips: { weaponId: 'weapon_ares_axe', outfitId: 'armor_ares', helmetId: 'helm_ares' }
  },
  {
    id: 'heracles', name: '헤라클레스', title: '천하장사 영웅',
    world: 'greek', branch: 'melee', tier: 8, role: 'melee',
    skill: null, skillTitle: '거인의 몽둥이',
    colors: ['#b45309', '#fef3c7', '#78350f'],
    visualEquips: { weaponId: 'weapon_heracles_club', outfitId: 'armor_heracles', helmetId: 'helm_heracles' }
  },
  {
    id: 'poseidon', name: '포세이돈', title: '바다의 군주',
    world: 'greek', branch: 'melee', tier: 9, role: 'melee',
    skill: 'aoe', skillTitle: '거대 해일파',
    colors: ['#0369a1', '#bae6fd', '#0c4a6e'],
    visualEquips: { weaponId: 'weapon_poseidon_trident', outfitId: 'armor_poseidon', helmetId: 'helm_poseidon' }
  },

  // ===================== 원거리 트리 (뒷줄 딜러·지원, 1~9단계) =====================
  {
    id: 'icarus', name: '이카로스', title: '날개 소년',
    world: 'greek', branch: 'ranged', tier: 1, role: 'ranged',
    skill: null, skillTitle: '깃털 투척',
    colors: ['#38bdf8', '#e0f2fe', '#0284c7'],
    visualEquips: { weaponId: 'weapon_wood', outfitId: 'armor_trainee', helmetId: null }
  },
  {
    id: 'odysseus', name: '오디세우스', title: '지략의 명궁',
    world: 'greek', branch: 'ranged', tier: 2, role: 'ranged',
    skill: null, skillTitle: '지략 명궁',
    colors: ['#0f766e', '#ccfbf1', '#115e59'],
    visualEquips: { weaponId: 'weapon_artemis_bow', outfitId: 'armor_trainee', helmetId: 'helm_trainee' }
  },
  {
    id: 'eros', name: '에로스', title: '사랑의 큐피드',
    world: 'greek', branch: 'ranged', tier: 3, role: 'ranged',
    skill: null, skillTitle: '하트 화살',
    colors: ['#ec4899', '#fce7f3', '#be185d'],
    visualEquips: { weaponId: 'weapon_eros_bow', outfitId: 'armor_eros', helmetId: 'helm_eros' }
  },
  {
    id: 'aphrodite', name: '아프로디테', title: '사랑과 미의 여신',
    world: 'greek', branch: 'ranged', tier: 4, role: 'ranged',
    skill: 'slow', skillTitle: '장미빛 매혹',
    colors: ['#f43f5e', '#ffe4e6', '#be123c'],
    visualEquips: { weaponId: 'weapon_eros_bow', outfitId: 'armor_eros', helmetId: 'helm_artemis' }
  },
  {
    id: 'hermes', name: '헤르메스', title: '전령의 신',
    world: 'greek', branch: 'ranged', tier: 5, role: 'ranged',
    skill: null, skillTitle: '질풍 바람탄',
    colors: ['#059669', '#d1fae5', '#065f46'],
    visualEquips: { weaponId: 'weapon_hermes_staff', outfitId: 'armor_hermes', helmetId: 'helm_hermes' }
  },
  {
    id: 'artemis', name: '아르테미스', title: '달빛 사냥꾼',
    world: 'greek', branch: 'ranged', tier: 6, role: 'ranged',
    skill: null, skillTitle: '은빛 달의 활',
    colors: ['#6366f1', '#e0e7ff', '#3730a3'],
    visualEquips: { weaponId: 'weapon_artemis_bow', outfitId: 'armor_artemis', helmetId: 'helm_artemis' }
  },
  {
    id: 'hera', name: '헤라', title: '올림포스 여왕',
    world: 'greek', branch: 'ranged', tier: 7, role: 'ranged',
    skill: 'atk_buff', skillTitle: '황금 공작 축복',
    colors: ['#9333ea', '#f3e8ff', '#581c87'],
    visualEquips: { weaponId: 'weapon_hermes_staff', outfitId: 'armor_athena', helmetId: 'helm_poseidon' }
  },
  {
    id: 'hades', name: '하데스', title: '명계의 군주',
    world: 'greek', branch: 'ranged', tier: 8, role: 'ranged',
    skill: null, skillTitle: '명계 불꽃탄',
    colors: ['#581c87', '#e9d5ff', '#2e1065'],
    visualEquips: { weaponId: 'weapon_hades_bident', outfitId: 'armor_hades', helmetId: 'helm_hades' }
  },
  {
    id: 'zeus', name: '제우스', title: '올림포스 대왕',
    world: 'greek', branch: 'ranged', tier: 9, role: 'ranged',
    skill: 'aoe', skillTitle: '하늘 낙뢰',
    colors: ['#eab308', '#fef9c3', '#1d4ed8'],
    visualEquips: { weaponId: 'weapon_zeus_bolt', outfitId: 'armor_zeus', helmetId: 'helm_zeus' }
  }
];

export const HERO_MAP = Object.fromEntries(HEROES.map((h) => [h.id, h]));

export function getHeroMeta(heroId) {
  return HERO_MAP[heroId] || HEROES[0];
}

export function getHeroesByBranch(branch) {
  const b = branch === 'ranged' ? 'ranged' : 'melee';
  return HEROES.filter((h) => h.branch === b).sort((a, bHero) => a.tier - bHero.tier);
}

export function getHeroByBranchTier(branch, tier) {
  const b = branch === 'ranged' ? 'ranged' : 'melee';
  const t = Math.max(1, Math.min(9, Math.floor(Number(tier) || 1)));
  return HEROES.find((h) => h.branch === b && h.tier === t) || HEROES[0];
}
```

---

## 2단계: 코어 로직 (`js/core/`)

### 3) `math-world/merge-rpg/js/core/merge-store.js`

```javascript
/**
 * merge-rpg/js/core/merge-store.js (v3.0)
 * 15칸 보드 상태, 일일 무료 소환권(접속2·산2·사막1·영어1), 캐쉬·부스터·도감 저장소
 */
import { BOARD_SIZE, RULES } from '../data/merge-config.js?v=20261211a';
import { getHeroByBranchTier } from '../data/merge-heroes.js?v=20261211a';
import { mergeBridge } from '../merge-bridge.js?v=20261211a';

const STORAGE_KEY_PREFIX = 'math_world_merge_rpg_v3_';
const SCHEMA_VERSION = 3;

let _uidSeq = 1;
export function nextUnitUid() {
  _uidSeq += 1;
  return `u_${Date.now().toString(36)}_${_uidSeq.toString(36)}`;
}

export function getTodayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function makeInitialUnit(branch, tier = 1, transcend = 0) {
  const meta = getHeroByBranchTier(branch, tier);
  return {
    uid: nextUnitUid(),
    branch: meta.branch,
    tier: meta.tier,
    transcend: Math.max(0, Math.floor(Number(transcend) || 0)),
    heroId: meta.id
  };
}

export function createDefaultState() {
  const board = Array(BOARD_SIZE).fill(null);
  board[2] = makeInitialUnit('melee', 1, 0);
  board[12] = makeInitialUnit('ranged', 1, 0);

  return {
    version: SCHEMA_VERSION,
    board,
    overflowSlot: null,
    tickets: RULES.DAILY_LOGIN_TICKETS,
    cash: 0,
    daily: {
      simDay: 1,
      dateKey: getTodayKey(),
      loginClaimed: true,
      ticketsClaimed: { mountain: false, desert: false, english: false },
      dungeonClears: { mountain: 0, desert: 0, english: 0 },
      englishWordsToday: 0,
      cashEarnedToday: 0
    },
    consumables: {
      lightning_candy: 0,
      power_potion: 0,
      golden_shield: 0
    },
    selectedConsumable: null,
    codex: {
      apollo_kid: true,
      icarus: true
    },
    tutorialDone: false,
    arena: 1,
    stage: {
      current: 1,
      highestCleared: 0,
      bossRewardedStages: {}
    },
    playTimer: {
      limitMin: RULES.DEFAULT_PLAY_LIMIT_MIN,
      usedSecToday: 0
    },
    stats: {
      totalSummons: 0,
      totalMerges: 0,
      totalBattlesWon: 0,
      highestTierReached: 1
    }
  };
}

function normalizeState(raw) {
  if (!raw || typeof raw !== 'object' || Number(raw.version) !== SCHEMA_VERSION) {
    return createDefaultState();
  }
  const base = createDefaultState();
  const s = {
    ...base,
    ...raw,
    daily: {
      ...base.daily,
      ...(raw.daily || {}),
      ticketsClaimed: {
        ...base.daily.ticketsClaimed,
        ...((raw.daily && raw.daily.ticketsClaimed) || {})
      },
      dungeonClears: {
        ...base.daily.dungeonClears,
        ...((raw.daily && raw.daily.dungeonClears) || {})
      }
    },
    consumables: {
      ...base.consumables,
      ...(raw.consumables || {})
    },
    codex: {
      ...base.codex,
      ...(raw.codex || {})
    },
    stage: {
      ...base.stage,
      ...(raw.stage || {}),
      bossRewardedStages: {
        ...((raw.stage && raw.stage.bossRewardedStages) || {})
      }
    },
    playTimer: {
      ...base.playTimer,
      ...(raw.playTimer || {})
    },
    stats: {
      ...base.stats,
      ...(raw.stats || {})
    }
  };

  if (!Array.isArray(s.board) || s.board.length !== BOARD_SIZE) {
    const fixed = Array(BOARD_SIZE).fill(null);
    if (Array.isArray(s.board)) {
      for (let i = 0; i < Math.min(BOARD_SIZE, s.board.length); i++) {
        fixed[i] = s.board[i] || null;
      }
    }
    s.board = fixed;
  }

  if (!s.board.some(Boolean) && !s.overflowSlot) {
    s.board[2] = makeInitialUnit('melee', 1, 0);
    s.board[12] = makeInitialUnit('ranged', 1, 0);
  }

  return s;
}

class MergeStore {
  constructor() {
    this._profileId = 'standalone';
    this._state = createDefaultState();
    this._listeners = new Set();
    this._pendingLoginReward = 0;
  }

  get state() {
    return this._state;
  }

  subscribe(fn) {
    this._listeners.add(fn);
    return () => this._listeners.delete(fn);
  }

  notify(reason = 'update') {
    for (const fn of this._listeners) {
      try { fn(this._state, reason); } catch (e) { console.error('[mergeStore]', e); }
    }
  }

  _storageKey(profileId = this._profileId) {
    return `${STORAGE_KEY_PREFIX}${profileId || 'standalone'}`;
  }

  loadProfile(profileId = 'standalone') {
    this._profileId = profileId || 'standalone';
    let loaded = null;
    try {
      if (mergeBridge && typeof mergeBridge.loadMergeData === 'function') {
        loaded = mergeBridge.loadMergeData(this._profileId);
      }
    } catch (_) {}

    if (!loaded) {
      try {
        const str = localStorage.getItem(this._storageKey(this._profileId));
        if (str) loaded = JSON.parse(str);
      } catch (_) {}
    }

    this._state = normalizeState(loaded);
    this._pendingLoginReward = 0;

    const today = getTodayKey();
    if (this._state.daily.dateKey !== today) {
      this.resetDailyCounters(false, today);
    }

    this.save('load');
    return {
      state: this._state,
      justClaimedLoginTickets: this._pendingLoginReward
    };
  }

  consumePendingLoginReward() {
    const v = this._pendingLoginReward;
    this._pendingLoginReward = 0;
    return v;
  }

  save(reason = 'save') {
    try {
      localStorage.setItem(this._storageKey(this._profileId), JSON.stringify(this._state));
    } catch (_) {}
    try {
      if (mergeBridge && typeof mergeBridge.saveMergeData === 'function') {
        mergeBridge.saveMergeData(this._profileId, this._state);
      }
    } catch (_) {}
    this.notify(reason);
  }

  resetAll() {
    this._state = createDefaultState();
    this._pendingLoginReward = 0;
    this.save('reset');
  }

  resetDailyCounters(advanceSimDay = false, explicitDateKey = null) {
    const s = this._state;
    const nextSimDay = advanceSimDay ? (Number(s.daily.simDay) || 1) + 1 : (Number(s.daily.simDay) || 1);
    s.daily = {
      simDay: nextSimDay,
      dateKey: explicitDateKey || getTodayKey(),
      loginClaimed: true,
      ticketsClaimed: { mountain: false, desert: false, english: false },
      dungeonClears: { mountain: 0, desert: 0, english: 0 },
      englishWordsToday: 0,
      cashEarnedToday: 0
    };
    s.playTimer.usedSecToday = 0;
    s.tickets = (Number(s.tickets) || 0) + RULES.DAILY_LOGIN_TICKETS;
    this._pendingLoginReward = RULES.DAILY_LOGIN_TICKETS;
    this.save('daily_reset');
    return { simDay: nextSimDay, loginTickets: RULES.DAILY_LOGIN_TICKETS };
  }

  getCash() {
    if (mergeBridge && typeof mergeBridge.isIntegrated === 'function' && mergeBridge.isIntegrated()) {
      return Math.max(0, Math.floor(Number(mergeBridge.getCash()) || 0));
    }
    return Math.max(0, Math.floor(Number(this._state.cash) || 0));
  }

  addCash(amount, reason = 'cash') {
    const amt = Math.floor(Number(amount) || 0);
    if (amt <= 0) return this.getCash();
    if (mergeBridge && typeof mergeBridge.isIntegrated === 'function' && mergeBridge.isIntegrated()) {
      mergeBridge.addCash(amt);
    } else {
      this._state.cash = Math.max(0, (Number(this._state.cash) || 0) + amt);
    }
    this._state.daily.cashEarnedToday = (Number(this._state.daily.cashEarnedToday) || 0) + amt;
    this.save(reason);
    return this.getCash();
  }

  spendCash(amount, reason = 'spend_cash') {
    const amt = Math.floor(Number(amount) || 0);
    if (amt <= 0) return true;
    if (this.getCash() < amt) return false;
    if (mergeBridge && typeof mergeBridge.isIntegrated === 'function' && mergeBridge.isIntegrated()) {
      const ok = mergeBridge.spendCash(amt);
      if (!ok) return false;
    } else {
      this._state.cash = Math.max(0, (Number(this._state.cash) || 0) - amt);
    }
    this.save(reason);
    return true;
  }

  addTickets(count, reason = 'tickets') {
    const n = Math.floor(Number(count) || 0);
    if (n <= 0) return this._state.tickets;
    this._state.tickets = (Number(this._state.tickets) || 0) + n;
    this.save(reason);
    return this._state.tickets;
  }

  recordDungeonClear(dungeonId, opts = {}) {
    const s = this._state;
    const today = getTodayKey();
    if (s.daily.dateKey !== today) {
      this.resetDailyCounters(false, today);
    }

    let ticketGain = 0;
    const cashGain = Math.max(0, Math.floor(Number(opts.cashGain) || 0));

    if (dungeonId === 'mountain') {
      s.daily.dungeonClears.mountain += 1;
      if (!s.daily.ticketsClaimed.mountain) {
        s.daily.ticketsClaimed.mountain = true;
        ticketGain = RULES.DAILY_MOUNTAIN_TICKETS;
      }
    } else if (dungeonId === 'desert') {
      s.daily.dungeonClears.desert += 1;
      if (!s.daily.ticketsClaimed.desert) {
        s.daily.ticketsClaimed.desert = true;
        ticketGain = RULES.DAILY_DESERT_TICKETS;
      }
    } else if (dungeonId === 'english_word' || dungeonId === 'english') {
      const words = Math.max(1, Math.floor(Number(opts.wordsCount) || (dungeonId === 'english' ? RULES.ENGLISH_WORDS_PER_TICKET : 1)));
      s.daily.englishWordsToday += words;
      if (s.daily.englishWordsToday >= RULES.ENGLISH_WORDS_PER_TICKET) {
        s.daily.dungeonClears.english = Math.max(1, s.daily.dungeonClears.english);
        if (!s.daily.ticketsClaimed.english) {
          s.daily.ticketsClaimed.english = true;
          ticketGain = RULES.DAILY_ENGLISH_TICKETS;
        }
      }
    }

    if (ticketGain > 0) {
      s.tickets = (Number(s.tickets) || 0) + ticketGain;
    }
    if (cashGain > 0 && !(mergeBridge && mergeBridge.isIntegrated && mergeBridge.isIntegrated())) {
      s.cash = (Number(s.cash) || 0) + cashGain;
      s.daily.cashEarnedToday += cashGain;
    }

    this.save('dungeon_clear');
    return {
      dungeonId,
      ticketGain,
      potionGain: 0,
      cashGain,
      totalTickets: s.tickets
    };
  }

  getSummary() {
    const s = this._state;
    return {
      version: SCHEMA_VERSION,
      tickets: Number(s.tickets) || 0,
      potions: 0,
      cash: this.getCash(),
      arena: s.arena,
      stage: s.stage.current,
      highestCleared: s.stage.highestCleared,
      highestTierReached: s.stats.highestTierReached,
      codexCount: Object.keys(s.codex || {}).length
    };
  }
}

export const mergeStore = new MergeStore();
```

### 4) `math-world/merge-rpg/js/core/merge-roster.js`

```javascript
/**
 * merge-rpg/js/core/merge-roster.js (v3.0)
 * 15칸 보드 소환, 드래그 이동/교체/즉시 합체 변신, 9단계 초월, 전투력 계산
 */
import {
  BOARD_SIZE, MAX_TIER, ROLES, RULES, getTierInfo
} from '../data/merge-config.js?v=20261211a';
import { getHeroByBranchTier, getHeroMeta } from '../data/merge-heroes.js?v=20261211a';
import { mergeStore, makeInitialUnit } from './merge-store.js?v=20261211a';

export function canMergeUnits(uA, uB) {
  if (!uA || !uB) return false;
  if (uA.uid === uB.uid) return false;
  return uA.branch === uB.branch && uA.tier === uB.tier && (uA.transcend || 0) === (uB.transcend || 0);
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
      return { ok: false, reason: 'no_tickets', message: '소환권이 부족해요! 상점에서 50캐쉬로 구매할 수 있어요.' };
    }
  }

  const emptyIdx = findEmptySlotForBranch(s.board, b);
  let autoMergeIdx = -1;
  if (emptyIdx < 0) {
    autoMergeIdx = s.board.findIndex((u) => u && u.branch === b && u.tier === 1 && (u.transcend || 0) === 0);
  }
  const canUseOverflow = emptyIdx < 0 && autoMergeIdx < 0 && !s.overflowSlot;

  if (emptyIdx < 0 && autoMergeIdx < 0 && !canUseOverflow) {
    return { ok: false, reason: 'board_full', message: '기지가 가득 찼어요! 같은 영웅을 합체해 빈칸을 만들어 주세요.' };
  }

  if (paidCash) {
    if (!mergeStore.spendCash(RULES.TICKET_CASH_PRICE, 'instant_summon_cash')) {
      return { ok: false, reason: 'no_cash', message: '캐쉬가 부족해요!' };
    }
  } else {
    s.tickets -= 1;
  }
  s.stats.totalSummons = (s.stats.totalSummons || 0) + 1;

  if (emptyIdx >= 0) {
    const unit = makeInitialUnit(b, 1, 0);
    s.board[emptyIdx] = unit;
    const isNew = registerCodexAndStats(s, unit);
    mergeStore.save('summon');
    return { ok: true, action: 'placed', slotKey: emptyIdx, unit, isNew, paidCash };
  }

  if (autoMergeIdx >= 0) {
    const merged = makeInitialUnit(b, 2, 0);
    s.board[autoMergeIdx] = merged;
    s.stats.totalMerges = (s.stats.totalMerges || 0) + 1;
    const isNew = registerCodexAndStats(s, merged);
    mergeStore.save('summon_automerge');
    return { ok: true, action: 'auto_merged', slotKey: autoMergeIdx, unit: merged, isNew, paidCash };
  }

  const overflowUnit = makeInitialUnit(b, 1, 0);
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

    const merged = makeInitialUnit(uTo.branch, nextTier, nextTranscend);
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
      isTranscend: nextTranscend > 0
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
```

### 5) `math-world/merge-rpg/js/core/merge-shop.js`

```javascript
/**
 * merge-rpg/js/core/merge-shop.js (v3.0)
 * 캐쉬 상점: 추가 소환권(50C 고정가·무제한) + 1판용 부스터 3종(30C)
 */
import { CONSUMABLES, RULES } from '../data/merge-config.js?v=20261211a';
import { mergeStore } from './merge-store.js?v=20261211a';

export function buyTickets(count = 1) {
  const n = Math.max(1, Math.floor(Number(count) || 1));
  const cost = n * RULES.TICKET_CASH_PRICE;
  if (mergeStore.getCash() < cost) {
    return { ok: false, reason: 'no_cash', cost, message: `캐쉬가 부족해요! (${cost}C 필요)` };
  }
  const ok = mergeStore.spendCash(cost, 'buy_tickets');
  if (!ok) {
    return { ok: false, reason: 'no_cash', cost, message: '캐쉬 차감에 실패했어요.' };
  }
  mergeStore.addTickets(n, 'buy_tickets');
  return { ok: true, count: n, cost, totalTickets: mergeStore.state.tickets };
}

export function buyConsumable(typeId) {
  const item = CONSUMABLES[typeId];
  if (!item) return { ok: false, reason: 'invalid_item' };
  if (mergeStore.getCash() < item.price) {
    return { ok: false, reason: 'no_cash', cost: item.price, message: `캐쉬가 부족해요! (${item.price}C 필요)` };
  }
  const ok = mergeStore.spendCash(item.price, 'buy_consumable');
  if (!ok) return { ok: false, reason: 'no_cash' };

  const s = mergeStore.state;
  s.consumables[typeId] = (Number(s.consumables[typeId]) || 0) + 1;
  mergeStore.save('buy_consumable');
  return { ok: true, item, count: s.consumables[typeId] };
}

export function selectBattleConsumable(typeId) {
  const s = mergeStore.state;
  if (!typeId || s.selectedConsumable === typeId) {
    s.selectedConsumable = null;
    mergeStore.save('select_booster');
    return null;
  }
  if (!CONSUMABLES[typeId] || (Number(s.consumables[typeId]) || 0) <= 0) {
    return s.selectedConsumable;
  }
  s.selectedConsumable = typeId;
  mergeStore.save('select_booster');
  return s.selectedConsumable;
}

export function consumeSelectedBooster() {
  const s = mergeStore.state;
  const id = s.selectedConsumable;
  if (!id || !CONSUMABLES[id]) return null;
  if ((Number(s.consumables[id]) || 0) <= 0) {
    s.selectedConsumable = null;
    mergeStore.save('clear_booster');
    return null;
  }
  s.consumables[id] -= 1;
  s.selectedConsumable = null;
  mergeStore.save('consume_booster');
  return CONSUMABLES[id];
}
```

### 6) `math-world/merge-rpg/js/core/merge-battle-sim.js`

```javascript
/**
 * merge-rpg/js/core/merge-battle-sim.js (v3.0)
 * 15칸 보드 전원 출격 자동 전투 시뮬레이터 (3D 전장 + headless balance-sim 공용)
 */
import {
  BOARD_SLOTS, MONSTERS, RULES, SKILLS, getStageMultiplier
} from '../data/merge-config.js?v=20261211a';
import { computeUnitStats, getBoardUnits } from './merge-roster.js?v=20261211a';
import { consumeSelectedBooster } from './merge-shop.js?v=20261211a';
import { mergeStore } from './merge-store.js?v=20261211a';

const ARENA_MONSTER_POOLS = {
  1: ['slime', 'goblin', 'golem', 'bat', 'wolf', 'yeti'],
  2: ['scorp', 'lizard', 'giant', 'scarab', 'mummy', 'sphinx']
};

export class MergeBattleSim {
  constructor(hooks = {}) {
    this.hooks = hooks;
    this.running = false;
    this.finished = false;
    this.speed = 1;
    this.elapsed = 0;
    this.stage = 1;
    this.arena = 1;
    this.isBossStage = false;
    this.waveIndex = 0;
    this.waves = [];
    this.allies = [];
    this.enemies = [];
    this.activeBooster = null;
    this.teamAtkBuffTimer = 0;
    this._enemySeq = 1;
  }

  setSpeed(spd) {
    this.speed = spd === 2 ? 2 : 1;
  }

  buildPreviewEnemies(stage, arena = 1) {
    const waves = this._createStageWaves(stage, arena);
    return waves[0] || [];
  }

  start(opts = {}) {
    const state = opts.state || mergeStore.state;
    this.stage = Math.max(1, Math.floor(Number(opts.stage || state.stage.current) || 1));
    this.arena = Math.max(1, Math.floor(Number(opts.arena || state.arena) || 1));
    this.isBossStage = (this.stage % 5 === 0);
    this.elapsed = 0;
    this.finished = false;
    this.teamAtkBuffTimer = 0;
    this._enemySeq = 1;

    this.activeBooster = opts.headless
      ? (opts.booster || null)
      : consumeSelectedBooster();

    this.allies = this._buildAllies(state, this.activeBooster);
    if (this.allies.length === 0) {
      return { ok: false, reason: 'no_allies' };
    }

    this.waves = this._createStageWaves(this.stage, this.arena);
    this.waveIndex = 0;
    this.enemies = this.waves[0] || [];
    this.running = true;

    if (this.hooks.onStart) this.hooks.onStart(this);
    return { ok: true, allies: this.allies, enemies: this.enemies };
  }

  stop() {
    if (!this.running) return;
    this.running = false;
    this.finished = true;
    if (this.hooks.onStop) this.hooks.onStop(this);
  }

  _buildAllies(state, booster) {
    const buffs = {
      hpBonus: booster ? (booster.hpBonus || 0) : 0,
      atkBonus: booster ? (booster.atkBonus || 0) : 0,
      spdBonus: booster ? (booster.spdBonus || 0) : 0
    };
    const placed = getBoardUnits(state);
    return placed.map(({ slotIdx, unit }) => {
      const slot = BOARD_SLOTS[slotIdx];
      const st = computeUnitStats(unit, buffs);
      return {
        id: unit.uid,
        slotIdx,
        unit,
        heroId: unit.heroId,
        name: st.meta.name,
        branch: unit.branch,
        tier: unit.tier,
        transcend: unit.transcend || 0,
        role: st.role,
        skill: st.skill,
        maxHp: st.maxHp,
        hp: st.maxHp,
        atk: st.atk,
        spd: st.spd,
        range: st.range,
        x: slot.x,
        z: slot.z,
        homeX: slot.x,
        homeZ: slot.z,
        alive: true,
        atkTimer: 0.25 + (slotIdx % 5) * 0.05,
        hitCount: 0,
        moveSpeed: st.role === 'melee' ? 2.15 : 1.75
      };
    });
  }

  _createStageWaves(stage, arena) {
    const mult = getStageMultiplier(stage, arena);
    const isBoss = (stage % 5 === 0);
    const pool = ARENA_MONSTER_POOLS[arena] || ARENA_MONSTER_POOLS[1];
    const baseHp = 480 * mult;
    const baseAtk = 32 * mult;

    if (isBoss) {
      const bossId = pool[(Math.floor(stage / 5) - 1) % pool.length];
      const escortId = pool[stage % pool.length];
      const escortCount = Math.min(4, 2 + Math.floor(stage / 25));
      const wave = [];

      wave.push(this._makeEnemy(bossId, {
        isBoss: true,
        hp: Math.round(baseHp * 4.4),
        atk: Math.round(baseAtk * 1.55),
        spd: 0.78,
        range: 1.55,
        x: 0,
        z: -2.45,
        scale: 1.55
      }));

      for (let i = 0; i < escortCount; i++) {
        const offset = (i - (escortCount - 1) / 2) * 1.25;
        wave.push(this._makeEnemy(escortId, {
          isBoss: false,
          hp: Math.round(baseHp * 0.85),
          atk: Math.round(baseAtk * 0.72),
          spd: 0.92,
          range: 1.15,
          x: offset,
          z: -1.35,
          scale: 0.92
        }));
      }
      return [wave];
    }

    const waveCount = stage >= 6 ? 2 : 1;
    const perWave = Math.min(6, 3 + Math.floor(stage / 15));
    const waves = [];

    for (let w = 0; w < waveCount; w++) {
      const wave = [];
      for (let i = 0; i < perWave; i++) {
        const mId = pool[(stage + w + i) % pool.length];
        const col = i % 3;
        const row = Math.floor(i / 3);
        const x = (col - 1) * 1.35 + (row * 0.25);
        const z = -1.65 - row * 1.05;
        wave.push(this._makeEnemy(mId, {
          isBoss: false,
          hp: Math.round(baseHp * (w === 1 ? 1.08 : 0.95)),
          atk: Math.round(baseAtk * 0.85),
          spd: 0.90,
          range: 1.15,
          x,
          z,
          scale: 0.96
        }));
      }
      waves.push(wave);
    }
    return waves;
  }

  _makeEnemy(monsterId, spec) {
    const meta = MONSTERS.find((m) => m.id === monsterId) || MONSTERS[0];
    return {
      id: `e_${this._enemySeq++}`,
      monsterId: meta.id,
      name: spec.isBoss ? `보스 ${meta.name}` : meta.name,
      isBoss: !!spec.isBoss,
      maxHp: Math.max(20, spec.hp),
      hp: Math.max(20, spec.hp),
      atk: Math.max(2, spec.atk),
      spd: spec.spd || 0.9,
      range: spec.range || 1.15,
      x: spec.x,
      z: spec.z,
      scale: spec.scale || 1.0,
      alive: true,
      atkTimer: 0.45 + Math.random() * 0.35,
      hitCount: 0,
      slowTimer: 0,
      moveSpeed: spec.isBoss ? 1.15 : 1.55
    };
  }

  step(rawDt) {
    if (!this.running || this.finished) return;
    const dt = Math.min(0.06, rawDt) * this.speed;
    this.elapsed += dt;

    if (this.teamAtkBuffTimer > 0) {
      this.teamAtkBuffTimer = Math.max(0, this.teamAtkBuffTimer - dt);
    }

    const aliveAllies = this.allies.filter((a) => a.alive);
    const aliveEnemies = this.enemies.filter((e) => e.alive);

    if (aliveAllies.length === 0) {
      this._finish(false);
      return;
    }

    if (aliveEnemies.length === 0) {
      if (this.waveIndex + 1 < this.waves.length) {
        this.waveIndex += 1;
        this.enemies = this.waves[this.waveIndex];
        if (this.hooks.onWaveChange) this.hooks.onWaveChange(this.waveIndex, this.enemies);
        return;
      }
      this._finish(true);
      return;
    }

    for (const a of aliveAllies) {
      const target = this._findNearest(a, aliveEnemies);
      if (!target) continue;
      const dist = this._dist(a, target);
      if (dist > a.range) {
        this._moveToward(a, target, a.moveSpeed * dt);
      } else {
        a.atkTimer -= dt;
        if (a.atkTimer <= 0) {
          a.atkTimer = 1 / Math.max(0.35, a.spd);
          this._allyAttack(a, target, aliveEnemies);
        }
      }
    }

    for (const e of aliveEnemies) {
      if (!e.alive) continue;
      if (e.slowTimer > 0) e.slowTimer = Math.max(0, e.slowTimer - dt);
      const slowMult = e.slowTimer > 0 ? (1 - SKILLS.slow.slowRate) : 1;

      const target = this._findNearest(e, aliveAllies.filter((a) => a.alive));
      if (!target) continue;
      const dist = this._dist(e, target);
      if (dist > e.range) {
        this._moveToward(e, target, e.moveSpeed * slowMult * dt);
      } else {
        e.atkTimer -= dt * slowMult;
        if (e.atkTimer <= 0) {
          e.atkTimer = 1 / Math.max(0.3, e.spd);
          this._enemyAttack(e, target);
        }
      }
    }

    if (this.elapsed >= 45) {
      this._finish(false);
    }
  }

  _allyAttack(ally, target, aliveEnemies) {
    const buffMult = this.teamAtkBuffTimer > 0 ? (1 + SKILLS.atk_buff.atkBonus) : 1;
    const variance = 1 + (Math.random() * 2 - 1) * RULES.DAMAGE_VARIANCE;
    const isLucky = Math.random() < RULES.LUCKY_HIT_CHANCE;
    const critMult = isLucky ? RULES.LUCKY_HIT_MULT : 1;

    ally.hitCount += 1;
    const triggerSkill = !!ally.skill && ally.hitCount > RULES.SKILL_TRIGGER_HITS;

    if (triggerSkill) {
      ally.hitCount = 0;
      if (ally.skill === 'atk_buff') {
        this.teamAtkBuffTimer = SKILLS.atk_buff.duration;
        if (this.hooks.onSkill) this.hooks.onSkill(ally, 'atk_buff', target);
      } else if (ally.skill === 'slow') {
        for (const e of aliveEnemies) {
          if (e.alive && this._dist(target, e) <= SKILLS.slow.radius) {
            e.slowTimer = SKILLS.slow.duration;
          }
        }
        if (this.hooks.onSkill) this.hooks.onSkill(ally, 'slow', target);
      } else if (ally.skill === 'aoe') {
        const aoeDmg = Math.max(1, Math.round(ally.atk * buffMult * SKILLS.aoe.multiplier * variance));
        for (const e of aliveEnemies) {
          if (e.alive && this._dist(target, e) <= SKILLS.aoe.radius) {
            this._damageEnemy(ally, e, aoeDmg, true);
          }
        }
        if (this.hooks.onSkill) this.hooks.onSkill(ally, 'aoe', target);
        return;
      }
    }

    const dmg = Math.max(1, Math.round(ally.atk * buffMult * variance * critMult));
    this._damageEnemy(ally, target, dmg, isLucky);
  }

  _damageEnemy(ally, enemy, dmg, isCrit = false) {
    if (!enemy.alive) return;
    enemy.hp = Math.max(0, enemy.hp - dmg);
    if (this.hooks.onHit) this.hooks.onHit(ally, enemy, dmg, isCrit, 'ally');
    if (enemy.hp <= 0) {
      enemy.alive = false;
      if (this.hooks.onDeath) this.hooks.onDeath(enemy, 'enemy');
    }
  }

  _enemyAttack(enemy, target) {
    if (!target.alive) return;
    enemy.hitCount += 1;
    const isSlam = enemy.isBoss && enemy.hitCount > RULES.BOSS_TRIGGER_HITS;
    if (isSlam) enemy.hitCount = 0;

    const variance = 1 + (Math.random() * 2 - 1) * RULES.DAMAGE_VARIANCE;
    const mult = isSlam ? RULES.BOSS_SLAM_MULT : 1;
    const dmg = Math.max(1, Math.round(enemy.atk * mult * variance));

    target.hp = Math.max(0, target.hp - dmg);
    if (this.hooks.onHit) this.hooks.onHit(enemy, target, dmg, isSlam, 'enemy');
    if (target.hp <= 0) {
      target.alive = false;
      if (this.hooks.onDeath) this.hooks.onDeath(target, 'ally');
    }
  }

  _finish(victory) {
    this.running = false;
    this.finished = true;

    let bossCashReward = 0;
    let advancedStage = false;

    if (victory && !this.hooks.headless) {
      const s = mergeStore.state;
      s.stats.totalBattlesWon = (s.stats.totalBattlesWon || 0) + 1;

      const stageKey = `${this.arena}_${this.stage}`;
      if (this.isBossStage && !s.stage.bossRewardedStages[stageKey]) {
        s.stage.bossRewardedStages[stageKey] = true;
        bossCashReward = RULES.BOSS_CLEAR_CASH;
        mergeStore.addCash(bossCashReward, 'boss_clear');
      }

      if (this.stage > (s.stage.highestCleared || 0)) {
        s.stage.highestCleared = this.stage;
      }
      if (this.stage < RULES.MAX_STAGE_PER_ARENA) {
        s.stage.current = this.stage + 1;
        advancedStage = true;
      } else if (this.arena === 1) {
        s.arena = 2;
        s.stage.current = 1;
        s.stage.highestCleared = 0;
        advancedStage = true;
      }
      mergeStore.save('battle_win');
    }

    const result = {
      victory,
      stage: this.stage,
      arena: this.arena,
      elapsed: Number(this.elapsed.toFixed(2)),
      bossCashReward,
      bossPotionReward: 0,
      advancedStage
    };
    if (this.hooks.onFinish) this.hooks.onFinish(result);
    return result;
  }

  _dist(a, b) {
    return Math.hypot(a.x - b.x, a.z - b.z);
  }

  _findNearest(src, list) {
    let best = null;
    let bestD = Infinity;
    for (const item of list) {
      if (!item.alive) continue;
      const d = this._dist(src, item);
      if (d < bestD) {
        bestD = d;
        best = item;
      }
    }
    return best;
  }

  _moveToward(unit, target, stepDist) {
    const dx = target.x - unit.x;
    const dz = target.z - unit.z;
    const d = Math.hypot(dx, dz);
    if (d <= 0.001) return;
    const move = Math.min(stepDist, d);
    unit.x += (dx / d) * move;
    unit.z += (dz / d) * move;
  }
}

export function runHeadlessBattle(state, stage, arena = 1, booster = null) {
  let finalResult = { victory: false, elapsed: 45, bossCashReward: 0, bossPotionReward: 0 };
  const sim = new MergeBattleSim({
    headless: true,
    onFinish: (res) => { finalResult = res; }
  });
  const started = sim.start({ state, stage, arena, booster, headless: true });
  if (!started.ok) return finalResult;

  sim.setSpeed(1);
  let guard = 0;
  while (sim.running && guard < 1200) {
    sim.step(0.05);
    guard += 1;
  }
  return finalResult;
}
```

---

## 3단계: 3D 전장 및 액터 (`js/scene3d/`)

### 7) `math-world/merge-rpg/js/scene3d/merge-3d-actors.js`

```javascript
/**
 * merge-rpg/js/scene3d/merge-3d-actors.js (v3.0)
 * 15칸 보드용 3D 그리스 영웅(단계 스케일·대표 장비·발밑 숫자 배지·등급 링) 및 몬스터 액터 생성기
 */
import {
  MONSTER_MAP, getTierBadgeText, getTierInfo
} from '../data/merge-config.js?v=20261211a';
import { getHeroMeta } from '../data/merge-heroes.js?v=20261211a';

const _badgeTextureCache = new Map();

export function disposeObject3D(root) {
  if (!root) return;
  root.traverse((obj) => {
    if (obj.geometry) {
      try { obj.geometry.dispose(); } catch (_) {}
    }
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!m) continue;
        if (m.map && !m.userData?.sharedTexture) {
          try { m.map.dispose(); } catch (_) {}
        }
        try { m.dispose(); } catch (_) {}
      }
    }
  });
}

function getTierBadgeTexture(badgeText, bgColor, borderColor) {
  const key = `${badgeText}_${bgColor}_${borderColor}`;
  if (_badgeTextureCache.has(key)) return _badgeTextureCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, 128, 128);
  ctx.beginPath();
  ctx.arc(64, 64, 52, 0, Math.PI * 2);
  ctx.fillStyle = bgColor || '#1e293b';
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = borderColor || '#ffffff';
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = badgeText.length >= 3 ? '900 46px system-ui, sans-serif' : '900 58px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, 64, 67);

  const tex = new window.THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  _badgeTextureCache.set(key, tex);
  return tex;
}

function createHpBarSprite(isAlly = true) {
  const THREE = window.THREE;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 24;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.92, 0.17, 1);
  sprite.userData = { canvas, ctx, tex, isAlly, lastRatio: -1 };
  updateHpBarSprite(sprite, 1);
  return sprite;
}

export function updateHpBarSprite(sprite, ratio) {
  if (!sprite || !sprite.userData) return;
  const r = Math.max(0, Math.min(1, Number(ratio) || 0));
  if (Math.abs(r - sprite.userData.lastRatio) < 0.02) return;
  sprite.userData.lastRatio = r;

  const { canvas, ctx, tex, isAlly } = sprite.userData;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.fillRect(2, 3, canvas.width - 4, canvas.height - 6);

  const fillW = Math.round((canvas.width - 10) * r);
  ctx.fillStyle = isAlly
    ? (r > 0.35 ? '#22c55e' : '#f59e0b')
    : (r > 0.35 ? '#ef4444' : '#f97316');
  if (fillW > 0) ctx.fillRect(5, 6, fillW, canvas.height - 12);

  tex.needsUpdate = true;
}

function buildFallbackHeroMesh(meta) {
  const THREE = window.THREE;
  const group = new THREE.Group();
  const [cMain, cSub] = meta.colors || ['#3b82f6', '#dbeafe'];

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.30, 0.72, 10),
    new THREE.MeshStandardMaterial({ color: cMain, roughness: 0.55 })
  );
  body.position.y = 0.42;
  group.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 12, 10),
    new THREE.MeshStandardMaterial({ color: '#fde68a', roughness: 0.6 })
  );
  head.position.y = 0.96;
  group.add(head);

  const crest = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.16, 0.30),
    new THREE.MeshStandardMaterial({ color: cSub, roughness: 0.4 })
  );
  crest.position.set(0, 1.18, 0);
  group.add(crest);

  return group;
}

export function createHeroActor(unit) {
  const THREE = window.THREE;
  const meta = getHeroMeta(unit.heroId);
  const tierInfo = getTierInfo(unit.tier);
  const root = new THREE.Group();

  // 1) 3D 본체 (기존 myth-3d.js 우선 사용)
  let model = null;
  try {
    if (window.Myth3D && typeof window.Myth3D.createHeroMesh === 'function') {
      model = window.Myth3D.createHeroMesh({
        heroId: meta.id,
        weaponId: meta.visualEquips?.weaponId || null,
        outfitId: meta.visualEquips?.outfitId || null,
        helmetId: meta.visualEquips?.helmetId || null
      });
    }
  } catch (_) {
    model = null;
  }
  if (!model) model = buildFallbackHeroMesh(meta);

  const s = tierInfo.scale3d || 0.85;
  model.scale.setScalar(s);
  model.rotation.y = Math.PI; // 상단(-Z) 적을 바라보도록
  root.add(model);

  // 2) 발밑 등급 색상 링
  const ringGeo = new THREE.RingGeometry(0.32, 0.43, 24);
  const ringMat = new THREE.MeshBasicMaterial({
    color: tierInfo.hex,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.88
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.03;
  root.add(ring);

  // 3) 발밑 앞쪽 단계 숫자 배지 ('1'~'9', 초월 시 '9+1')
  const badgeText = getTierBadgeText(unit.tier, unit.transcend || 0);
  const badgeTex = getTierBadgeTexture(badgeText, tierInfo.color, '#ffffff');
  const badgeMat = new THREE.SpriteMaterial({ map: badgeTex, transparent: true, depthTest: false });
  badgeMat.userData = { sharedTexture: true };
  const badge = new THREE.Sprite(badgeMat);
  badge.scale.set(0.38, 0.38, 1);
  badge.position.set(0.32, 0.24, 0.34);
  root.add(badge);

  // 4) 전투용 HP 바 (대기 중 숨김)
  const hpBar = createHpBarSprite(true);
  hpBar.position.set(0, 1.35 * s + 0.35, 0);
  hpBar.visible = false;
  root.add(hpBar);

  root.userData = {
    type: 'ally',
    uid: unit.uid,
    unit,
    model,
    ring,
    badge,
    hpBar,
    baseScale: s
  };
  return root;
}

export function createMonsterActor(enemy) {
  const THREE = window.THREE;
  const meta = MONSTER_MAP[enemy.monsterId] || { color: '#ef4444', accent: '#fca5a5', hover: 0 };
  const root = new THREE.Group();
  const s = enemy.scale || 1.0;

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.62 * s, 0.58 * s, 0.62 * s),
    new THREE.MeshStandardMaterial({ color: meta.color, roughness: 0.62 })
  );
  body.position.y = (0.34 + (meta.hover || 0)) * s;
  root.add(body);

  // 눈
  const eyeGeo = new THREE.BoxGeometry(0.11 * s, 0.11 * s, 0.06 * s);
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(-0.14 * s, body.position.y + 0.08 * s, 0.31 * s);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.14 * s;
  root.add(eyeL, eyeR);

  // 보스 왕관
  if (enemy.isBoss) {
    const crown = new THREE.Mesh(
      new THREE.ConeGeometry(0.26 * s, 0.32 * s, 5),
      new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.35 })
    );
    crown.position.y = body.position.y + 0.44 * s;
    root.add(crown);
  }

  const hpBar = createHpBarSprite(false);
  hpBar.position.set(0, body.position.y + 0.68 * s, 0);
  hpBar.visible = false;
  root.add(hpBar);

  root.userData = {
    type: 'enemy',
    enemyId: enemy.id,
    body,
    hpBar,
    hoverY: body.position.y
  };
  return root;
}
```

### 8) `math-world/merge-rpg/js/scene3d/merge-3d-stage.js`

```javascript
/**
 * merge-rpg/js/scene3d/merge-3d-stage.js (v3.0)
 * 5x3(15칸) 3D 기지 격자 + 포인터 드래그 이동/교체/즉시 합체 + 실시간 자동 전투 렌더러
 */
import { BOARD_SIZE, BOARD_SLOTS } from '../data/merge-config.js?v=20261211a';
import { canMergeUnits } from '../core/merge-roster.js?v=20261211a';
import {
  createHeroActor, createMonsterActor, disposeObject3D, updateHpBarSprite
} from './merge-3d-actors.js?v=20261211a';
import { Merge3DEnv } from './merge-3d-env.js?v=20261211a';
import { Merge3DFx } from './merge-3d-fx.js?v=20261211a';

export class Merge3DStage {
  constructor(containerEl, callbacks = {}) {
    this.container = containerEl;
    this.callbacks = callbacks; // { onDropSlot(fromIdx, toIdx), onSelectSlot(slotIdx) }
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.env = null;
    this.fx = null;

    this.gridGroup = null;
    this.tileMeshes = [];
    this.allyActors = new Map();  // key: uid -> Object3D
    this.enemyActors = new Map(); // key: enemyId -> Object3D

    this._stateRef = null;
    this._inBattle = false;
    this._dragging = null; // { fromIdx, unit, actor, hoverIdx }
    this._raycaster = null;
    this._groundPlane = null;
    this._pointerNdc = null;
    this._rafId = 0;
    this._lastTs = 0;
    this._elapsed = 0;
    this._onResizeBound = () => this.resize();

    this._init();
  }

  _init() {
    const THREE = window.THREE;
    if (!THREE || !this.container) return;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#dbeafe');

    const w = Math.max(300, this.container.clientWidth || 360);
    const h = Math.max(300, this.container.clientHeight || 520);

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 80);
    this.camera.position.set(0, 9.6, 8.6);
    this.camera.lookAt(0, 0, 0.35);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.touchAction = 'none';
    this.container.innerHTML = '';
    this.container.appendChild(this.renderer.domElement);

    // 기본 조명
    const hemi = new THREE.HemisphereLight(0xffffff, 0x94a3b8, 1.05);
    this.scene.add(hemi);
    const dir = new THREE.DirectionalLight(0xffffff, 0.85);
    dir.position.set(4, 10, 6);
    this.scene.add(dir);

    // 기존 환경·이펙트 모듈 재사용
    try { this.env = new Merge3DEnv(this.scene); } catch (_) { this.env = null; }
    try { this.fx = new Merge3DFx(this.scene); } catch (_) { this.fx = null; }

    this._buildBoardGrid();

    this._raycaster = new THREE.Raycaster();
    this._groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this._pointerNdc = new THREE.Vector2();

    this._bindPointerEvents();
    window.addEventListener('resize', this._onResizeBound);

    this._lastTs = performance.now();
    this._loop(this._lastTs);
  }

  _buildBoardGrid() {
    const THREE = window.THREE;
    this.gridGroup = new THREE.Group();
    this.tileMeshes = [];

    const tileGeo = new THREE.PlaneGeometry(0.96, 0.96);
    const borderGeo = new THREE.EdgesGeometry(new THREE.PlaneGeometry(0.96, 0.96));

    for (let i = 0; i < BOARD_SIZE; i++) {
      const slot = BOARD_SLOTS[i];
      const fillMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide
      });
      const tile = new THREE.Mesh(tileGeo, fillMat);
      tile.rotation.x = -Math.PI / 2;
      tile.position.set(slot.x, 0.01, slot.z);

      const borderMat = new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.72
      });
      const border = new THREE.LineSegments(borderGeo, borderMat);
      tile.add(border);

      tile.userData = { slotIdx: i, fillMat, borderMat };
      this.gridGroup.add(tile);
      this.tileMeshes.push(tile);
    }

    this.scene.add(this.gridGroup);
  }

  setArenaTheme(arena = 1) {
    if (this.env && typeof this.env.setArena === 'function') {
      try { this.env.setArena(arena); } catch (_) {}
    }
  }

  resize() {
    if (!this.renderer || !this.camera || !this.container) return;
    const w = Math.max(280, this.container.clientWidth);
    const h = Math.max(280, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  setBattleMode(isBattle) {
    this._inBattle = !!isBattle;
    if (this.gridGroup) this.gridGroup.visible = !this._inBattle;
    if (this._inBattle) this._cancelDrag();

    for (const actor of this.allyActors.values()) {
      if (actor.userData?.hpBar) actor.userData.hpBar.visible = this._inBattle;
    }
    for (const actor of this.enemyActors.values()) {
      if (actor.userData?.hpBar) actor.userData.hpBar.visible = this._inBattle;
    }
  }

  syncBoard(state) {
    this._stateRef = state;
    if (!this.scene || this._inBattle) return;

    const activeUids = new Set();
    for (let i = 0; i < BOARD_SIZE; i++) {
      const unit = state.board[i];
      if (!unit) continue;
      activeUids.add(unit.uid);

      let actor = this.allyActors.get(unit.uid);
      if (!actor) {
        actor = createHeroActor(unit);
        this.scene.add(actor);
        this.allyActors.set(unit.uid, actor);
      }
      const slot = BOARD_SLOTS[i];
      actor.visible = true;
      actor.position.set(slot.x, 0, slot.z);
      actor.userData.slotIdx = i;
      actor.userData.unit = unit;
      if (actor.userData.hpBar) {
        actor.userData.hpBar.visible = false;
        updateHpBarSprite(actor.userData.hpBar, 1);
      }
    }

    for (const [uid, actor] of this.allyActors.entries()) {
      if (!activeUids.has(uid)) {
        this.scene.remove(actor);
        disposeObject3D(actor);
        this.allyActors.delete(uid);
      }
    }
  }

  syncPreviewEnemies(enemies = []) {
    if (!this.scene) return;
    for (const actor of this.enemyActors.values()) {
      this.scene.remove(actor);
      disposeObject3D(actor);
    }
    this.enemyActors.clear();

    for (const e of enemies) {
      const actor = createMonsterActor(e);
      actor.position.set(e.x, 0, e.z);
      this.scene.add(actor);
      this.enemyActors.set(e.id, actor);
    }
  }

  syncBattleFrame(sim) {
    if (!sim || !this.scene) return;

    for (const a of sim.allies) {
      const actor = this.allyActors.get(a.id);
      if (!actor) continue;
      actor.visible = a.alive;
      if (!a.alive) continue;
      actor.position.set(a.x, 0, a.z);
      if (actor.userData.hpBar) {
        actor.userData.hpBar.visible = true;
        updateHpBarSprite(actor.userData.hpBar, a.hp / Math.max(1, a.maxHp));
      }
    }

    const activeEnemyIds = new Set();
    for (const e of sim.enemies) {
      activeEnemyIds.add(e.id);
      let actor = this.enemyActors.get(e.id);
      if (!actor) {
        actor = createMonsterActor(e);
        this.scene.add(actor);
        this.enemyActors.set(e.id, actor);
      }
      actor.visible = e.alive;
      if (!e.alive) continue;
      actor.position.set(e.x, 0, e.z);
      if (actor.userData.hpBar) {
        actor.userData.hpBar.visible = true;
        updateHpBarSprite(actor.userData.hpBar, e.hp / Math.max(1, e.maxHp));
      }
    }

    for (const [id, actor] of this.enemyActors.entries()) {
      if (!activeEnemyIds.has(id)) {
        this.scene.remove(actor);
        disposeObject3D(actor);
        this.enemyActors.delete(id);
      }
    }
  }

  playMergeFx(slotIdx) {
    const slot = BOARD_SLOTS[slotIdx];
    if (!slot || !this.fx) return;
    try {
      if (typeof this.fx.spawnBurst === 'function') {
        this.fx.spawnBurst(slot.x, 0.6, slot.z, 0xf59e0b, 18);
      }
    } catch (_) {}
  }

  playHitFx(target, isCrit = false) {
    if (!target || !this.fx) return;
    try {
      if (typeof this.fx.spawnBurst === 'function') {
        this.fx.spawnBurst(target.x, 0.5, target.z, isCrit ? 0xfacc15 : 0xef4444, isCrit ? 12 : 6);
      }
    } catch (_) {}
  }

  _bindPointerEvents() {
    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', (ev) => this._onPointerDown(ev));
    dom.addEventListener('pointermove', (ev) => this._onPointerMove(ev));
    dom.addEventListener('pointerup', (ev) => this._onPointerUp(ev));
    dom.addEventListener('pointercancel', () => this._cancelDrag());
  }

  _raycastGround(ev) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this._pointerNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    this._pointerNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    this._raycaster.setFromCamera(this._pointerNdc, this.camera);
    const hit = new window.THREE.Vector3();
    return this._raycaster.ray.intersectPlane(this._groundPlane, hit) ? hit : null;
  }

  _findClosestSlot(pt, maxDist = 0.72) {
    if (!pt) return -1;
    let best = -1;
    let bestD = maxDist;
    for (let i = 0; i < BOARD_SIZE; i++) {
      const s = BOARD_SLOTS[i];
      const d = Math.hypot(pt.x - s.x, pt.z - s.z);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    return best;
  }

  _onPointerDown(ev) {
    if (this._inBattle || !this._stateRef) return;
    const pt = this._raycastGround(ev);
    const slotIdx = this._findClosestSlot(pt, 0.68);
    if (slotIdx < 0) return;

    const unit = this._stateRef.board[slotIdx];
    if (!unit) return;
    const actor = this.allyActors.get(unit.uid);
    if (!actor) return;

    this._dragging = { fromIdx: slotIdx, unit, actor, hoverIdx: slotIdx };
    try { this.renderer.domElement.setPointerCapture(ev.pointerId); } catch (_) {}
    this._updateTileHighlights();
  }

  _onPointerMove(ev) {
    if (!this._dragging) return;
    const pt = this._raycastGround(ev);
    if (!pt) return;

    this._dragging.actor.position.set(pt.x, 0.35, pt.z);
    this._dragging.hoverIdx = this._findClosestSlot(pt, 0.72);
    this._updateTileHighlights();
  }

  _onPointerUp(ev) {
    if (!this._dragging) return;
    const { fromIdx, hoverIdx, actor } = this._dragging;
    try { this.renderer.domElement.releasePointerCapture(ev.pointerId); } catch (_) {}
    this._dragging = null;
    this._resetTileHighlights();

    if (hoverIdx >= 0 && hoverIdx !== fromIdx) {
      if (this.callbacks.onDropSlot) {
        this.callbacks.onDropSlot(fromIdx, hoverIdx);
      }
    } else {
      const home = BOARD_SLOTS[fromIdx];
      if (home && actor) actor.position.set(home.x, 0, home.z);
      if (this.callbacks.onSelectSlot) this.callbacks.onSelectSlot(fromIdx);
    }
  }

  _cancelDrag() {
    if (!this._dragging) return;
    const { fromIdx, actor } = this._dragging;
    const home = BOARD_SLOTS[fromIdx];
    if (home && actor) actor.position.set(home.x, 0, home.z);
    this._dragging = null;
    this._resetTileHighlights();
  }

  _updateTileHighlights() {
    if (!this._dragging || !this._stateRef) return;
    const { fromIdx, unit, hoverIdx } = this._dragging;

    for (let i = 0; i < this.tileMeshes.length; i++) {
      const { fillMat, borderMat } = this.tileMeshes[i].userData;
      const targetUnit = this._stateRef.board[i];
      const mergeable = i !== fromIdx && canMergeUnits(unit, targetUnit);

      if (i === hoverIdx && mergeable) {
        fillMat.color.setHex(0xf59e0b);
        fillMat.opacity = 0.62;
        borderMat.color.setHex(0xfef08a);
      } else if (mergeable) {
        fillMat.color.setHex(0xfbbf24);
        fillMat.opacity = 0.42;
        borderMat.color.setHex(0xfde047);
      } else if (i === hoverIdx) {
        fillMat.color.setHex(0x38bdf8);
        fillMat.opacity = 0.45;
        borderMat.color.setHex(0xbae6fd);
      } else {
        fillMat.color.setHex(0xffffff);
        fillMat.opacity = 0.20;
        borderMat.color.setHex(0xffffff);
      }
    }
  }

  _resetTileHighlights() {
    for (const tile of this.tileMeshes) {
      const { fillMat, borderMat } = tile.userData;
      fillMat.color.setHex(0xffffff);
      fillMat.opacity = 0.24;
      borderMat.color.setHex(0xffffff);
    }
  }

  _loop(ts) {
    this._rafId = requestAnimationFrame((t) => this._loop(t));
    const dt = Math.min(0.05, Math.max(0.001, (ts - this._lastTs) / 1000));
    this._lastTs = ts;
    this._elapsed += dt;

    if (this.callbacks.onTick) this.callbacks.onTick(dt);
    if (this.fx && typeof this.fx.update === 'function') {
      try { this.fx.update(dt); } catch (_) {}
    }

    // 대기 중 부드러운 호흡 애니메이션
    if (!this._inBattle) {
      let idx = 0;
      for (const actor of this.allyActors.values()) {
        if (this._dragging && this._dragging.actor === actor) continue;
        actor.position.y = Math.sin(this._elapsed * 3.0 + idx * 0.7) * 0.03;
        idx += 1;
      }
    }

    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  destroy() {
    if (this._rafId) cancelAnimationFrame(this._rafId);
    window.removeEventListener('resize', this._onResizeBound);
    for (const actor of this.allyActors.values()) disposeObject3D(actor);
    for (const actor of this.enemyActors.values()) disposeObject3D(actor);
    this.allyActors.clear();
    this.enemyActors.clear();
    if (this.renderer) {
      try { this.renderer.dispose(); } catch (_) {}
    }
  }
}
```