/**
 * merge-rpg/js/data/merge-heroes.js (v3.0)
 * 그리스 신화 전용 2갈래 9단계(총 18명) 영웅 명단
 * - 모든 영웅 ID 및 visualEquips ID는 math-world/js/myth-data.js & myth-3d.js와 1:1 일치
 */

export const HEROES = [
  // 근거리 트리 (앞줄 전사·탱커, 1~9단계)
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

  // 원거리 트리 (뒷줄 딜러·지원, 1~9단계)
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
