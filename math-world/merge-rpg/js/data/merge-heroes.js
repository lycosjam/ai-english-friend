/**
 * merge-rpg/js/data/merge-heroes.js
 * 확정 36명 영웅 명단 (그리스 18 + 삼국지 18 · 전설 아폴론 제외 · 꼬마 아폴론 포함)
 * 기존 math-world myth-data.js 영웅 ID와 1:1 일치
 */

export const HEROES = [
  // 일반 (1단계)
  { id: 'apollo_kid', name: '꼬마 아폴론', world: 'greek', grade: 'common',    role: 'melee',   skill: null,       skillTitle: '나무검 견습',    colors: ['#f59e0b', '#fef3c7', '#fbbf24'] },
  { id: 'weiyan',     name: '위연',       world: 'tk',    grade: 'common',    role: 'melee',   skill: null,       skillTitle: '촉한 맹장',      colors: ['#16a34a', '#bbf7d0', '#166534'] },
  { id: 'icarus',     name: '이카로스',   world: 'greek', grade: 'common',    role: 'ranged',  skill: null,       skillTitle: '깃털 투척',      colors: ['#38bdf8', '#e0f2fe', '#0284c7'] },
  { id: 'dingfeng',   name: '정봉',       world: 'tk',    grade: 'common',    role: 'ranged',  skill: null,       skillTitle: '단검 투척',      colors: ['#dc2626', '#fecaca', '#991b1b'] },
  { id: 'midas',      name: '미다스',     world: 'greek', grade: 'common',    role: 'special', skill: 'atk_buff', skillTitle: '황금손 축복',    colors: ['#eab308', '#fef9c3', '#a16207'] },
  { id: 'zhoucang',   name: '주창',       world: 'tk',    grade: 'common',    role: 'special', skill: 'slow',     skillTitle: '괴력 발구르기',  colors: ['#475569', '#e2e8f0', '#1e293b'] },

  // 고급 (2단계)
  { id: 'perseus',    name: '페르세우스', world: 'greek', grade: 'uncommon',  role: 'melee',   skill: null,       skillTitle: '거울방패',       colors: ['#0ea5e9', '#e0f2fe', '#0369a1'] },
  { id: 'xiahoudun',  name: '하후돈',     world: 'tk',    grade: 'uncommon',  role: 'melee',   skill: null,       skillTitle: '척안의 맹장',    colors: ['#1d4ed8', '#dbeafe', '#1e3a8a'] },
  { id: 'odysseus',   name: '오디세우스', world: 'greek', grade: 'uncommon',  role: 'ranged',  skill: null,       skillTitle: '지략 명궁',      colors: ['#0f766e', '#ccfbf1', '#115e59'] },
  { id: 'ganning',    name: '감녕',       world: 'tk',    grade: 'uncommon',  role: 'ranged',  skill: null,       skillTitle: '방울 투척',      colors: ['#e11d48', '#ffe4e6', '#9f1239'] },
  { id: 'hephaestus', name: '헤파이스토스',world: 'greek', grade: 'uncommon', role: 'special', skill: 'aoe',      skillTitle: '용암 충격파',    colors: ['#ea580c', '#ffedd5', '#9a3412'] },
  { id: 'lumeng',     name: '여몽',       world: 'tk',    grade: 'uncommon',  role: 'special', skill: 'atk_buff', skillTitle: '괄목상대 지휘',  colors: ['#b91c1c', '#fee2e2', '#7f1d1d'] },

  // 희귀 (3단계)
  { id: 'achilles',   name: '아킬레우스', world: 'greek', grade: 'rare',      role: 'melee',   skill: null,       skillTitle: '무적의 전사',    colors: ['#ca8a04', '#fef08a', '#854d0e'] },
  { id: 'machao',     name: '마초',       world: 'tk',    grade: 'rare',      role: 'melee',   skill: null,       skillTitle: '서량의 금마초',  colors: ['#0284c7', '#e0f2fe', '#075985'] },
  { id: 'eros',       name: '에로스',     world: 'greek', grade: 'rare',      role: 'ranged',  skill: null,       skillTitle: '하트 화살',      colors: ['#ec4899', '#fce7f3', '#be185d'] },
  { id: 'jiangwei',   name: '강유',       world: 'tk',    grade: 'rare',      role: 'ranged',  skill: null,       skillTitle: '병법 바람탄',    colors: ['#15803d', '#dcfce7', '#14532d'] },
  { id: 'aphrodite',  name: '아프로디테', world: 'greek', grade: 'rare',      role: 'special', skill: 'slow',     skillTitle: '장미빛 매혹',    colors: ['#f43f5e', '#ffe4e6', '#be123c'] },
  { id: 'xuchu',      name: '허저',       world: 'tk',    grade: 'rare',      role: 'special', skill: 'aoe',      skillTitle: '호치 대지분쇄',  colors: ['#334155', '#cbd5e1', '#0f172a'] },

  // 영웅 (4단계)
  { id: 'ares',       name: '아레스',     world: 'greek', grade: 'epic',      role: 'melee',   skill: null,       skillTitle: '전쟁의 도끼',    colors: ['#dc2626', '#fecaca', '#7f1d1d'] },
  { id: 'zhaoyun',    name: '조운',       world: 'tk',    grade: 'epic',      role: 'melee',   skill: null,       skillTitle: '백룡 용담창',    colors: ['#0284c7', '#f0f9ff', '#0369a1'] },
  { id: 'hermes',     name: '헤르메스',   world: 'greek', grade: 'epic',      role: 'ranged',  skill: null,       skillTitle: '질풍 바람탄',    colors: ['#059669', '#d1fae5', '#065f46'] },
  { id: 'huangzhong', name: '황충',       world: 'tk',    grade: 'epic',      role: 'ranged',  skill: null,       skillTitle: '백발 황금궁',    colors: ['#d97706', '#fef3c7', '#92400e'] },
  { id: 'athena',     name: '아테나',     world: 'greek', grade: 'epic',      role: 'special', skill: 'atk_buff', skillTitle: '지혜의 축복',    colors: ['#4f46e5', '#e0e7ff', '#312e81'] },
  { id: 'zhangfei',   name: '장비',       world: 'tk',    grade: 'epic',      role: 'special', skill: 'slow',     skillTitle: '장판파 대호통',  colors: ['#1e293b', '#e2e8f0', '#09090b'] },

  // 전설 (5단계)
  { id: 'heracles',   name: '헤라클레스', world: 'greek', grade: 'legendary', role: 'melee',   skill: null,       skillTitle: '거인의 몽둥이',  colors: ['#b45309', '#fef3c7', '#78350f'] },
  { id: 'liubei',     name: '유비',       world: 'tk',    grade: 'legendary', role: 'melee',   skill: null,       skillTitle: '자웅일대검',     colors: ['#16a34a', '#dcfce7', '#14532d'] },
  { id: 'artemis',    name: '아르테미스', world: 'greek', grade: 'legendary', role: 'ranged',  skill: null,       skillTitle: '은빛 달의 활',   colors: ['#6366f1', '#e0e7ff', '#3730a3'] },
  { id: 'caocao',     name: '조조',       world: 'tk',    grade: 'legendary', role: 'ranged',  skill: null,       skillTitle: '흑룡 검기파',    colors: ['#1d4ed8', '#dbeafe', '#172554'] },
  { id: 'hera',       name: '헤라',       world: 'greek', grade: 'legendary', role: 'special', skill: 'atk_buff', skillTitle: '황금 공작 축복', colors: ['#9333ea', '#f3e8ff', '#581c87'] },
  { id: 'zhouyu',     name: '주유',       world: 'tk',    grade: 'legendary', role: 'special', skill: 'aoe',      skillTitle: '적벽 대화공',    colors: ['#e11d48', '#ffe4e6', '#881337'] },

  // 신화 (6단계)
  { id: 'lubu',       name: '여포',       world: 'tk',    grade: 'mythic',    role: 'melee',   skill: null,       skillTitle: '무쌍 방천화극',  colors: ['#991b1b', '#fecaca', '#450a0a'] },
  { id: 'guanyu',     name: '관우',       world: 'tk',    grade: 'mythic',    role: 'melee',   skill: null,       skillTitle: '청룡언월도',     colors: ['#15803d', '#bbf7d0', '#052e16'] },
  { id: 'poseidon',   name: '포세이돈',   world: 'greek', grade: 'mythic',    role: 'ranged',  skill: null,       skillTitle: '거대 파도탄',    colors: ['#0369a1', '#bae6fd', '#0c4a6e'] },
  { id: 'hades',      name: '하데스',     world: 'greek', grade: 'mythic',    role: 'ranged',  skill: null,       skillTitle: '명계 불꽃탄',    colors: ['#581c87', '#e9d5ff', '#2e1065'] },
  { id: 'zeus',       name: '제우스',     world: 'greek', grade: 'mythic',    role: 'special', skill: 'aoe',      skillTitle: '하늘 낙뢰',      colors: ['#eab308', '#fef9c3', '#1d4ed8'] },
  { id: 'zhugeliang', name: '제갈량',     world: 'tk',    grade: 'mythic',    role: 'special', skill: 'slow',     skillTitle: '팔괘진 강풍',    colors: ['#0f766e', '#ccfbf1', '#134e4a'] }
];

export const HERO_MAP = Object.fromEntries(HEROES.map((h) => [h.id, h]));

export function getHeroesByGrade(gradeId) {
  return HEROES.filter((h) => h.grade === gradeId);
}

export function getHeroMeta(heroId) {
  return HERO_MAP[heroId] || HEROES[0];
}
