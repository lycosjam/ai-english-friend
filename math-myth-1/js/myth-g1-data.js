/* =========================================================
   math-myth-1/js/myth-g1-data.js
   1학년 11단원 월드맵 지역 매핑 + 시작 영웅(헤라클레스) 설정
   ========================================================= */
(function (global) {
  'use strict';
  const MythRPG = (global.MythRPG = global.MythRPG || {});
  const data = MythRPG.data;
  if (!data) return;

  // 1) 시작 영웅을 헤라클레스(heracles)로 설정
  const HEROES = data.HEROES;
  const heraclesIdx = HEROES.findIndex(function (h) { return h.id === 'heracles'; });
  if (heraclesIdx > 0) {
    const heracles = HEROES.splice(heraclesIdx, 1)[0];
    heracles.unlockLabel = '기본 지급 영웅';
    heracles.quote = '으랏차차! 천하장사 헤라클레스와 1학년 수학 정복하자!';
    HEROES.unshift(heracles);
  }
  const apolloKid = data.HERO_MAP && data.HERO_MAP.apollo_kid;
  if (apolloKid) {
    apolloKid.unlockLabel = '보상 상자 · 별 조각 소환';
  }

  data.getHero = function (id) {
    return data.HERO_MAP[id] || data.HERO_MAP.heracles || HEROES[0];
  };
  data.getHeroesByRarity = function (rarity) {
    return HEROES.filter(function (h) { return h.id !== 'heracles' && h.rarity === rarity; });
  };
  data.getCollectibleHeroes = function () {
    return HEROES.filter(function (h) { return h.id !== 'heracles'; });
  };

  // 2) 1학년 11단원 신화 월드맵 지역 & 몬스터 (math-myth-2 에셋 공유)
  const REGIONS_G1 = {
    '1-1-u1': {
      unitId: '1-1-u1',
      semester: '1-1',
      code: '1-1',
      regionName: '올림포스 입구 구름다리',
      heroId: 'hermes',
      mapBg: './assets/bg-map-olympus.webp',
      typeBadge: '🌬️ 비행 · 바람',
      typeColor: '#0284C7',
      monster: { id: 'harpy', name: '구름 하피', bossName: '황금빛 대장 하피', color: '#38BDF8', accent: '#FDE047' },
      palette: { skyTop: '#7DD3FC', skyBot: '#E0F2FE', ground: '#F8FAFC', path: '#FEF08A', pathStroke: '#D97706', pill: '#0284C7' },
      scenery: 'clouds'
    },
    '1-1-u2': {
      unitId: '1-1-u2',
      semester: '1-1',
      code: '1-2',
      regionName: '크레타 미궁',
      heroId: 'theseus',
      mapBg: './assets/bg-map-forge.webp',
      typeBadge: '🪨 바위 · 격투',
      typeColor: '#B45309',
      monster: { id: 'minotaur', name: '꼬마 미노타우로스', bossName: '미궁 수호자 미노스', color: '#B45309', accent: '#FCA5A5' },
      palette: { skyTop: '#FED7AA', skyBot: '#FFF7ED', ground: '#FDE68A', path: '#FEF3C7', pathStroke: '#B45309', pill: '#C2410C' },
      scenery: 'labyrinth'
    },
    '1-1-u3': {
      unitId: '1-1-u3',
      semester: '1-1',
      code: '1-3',
      regionName: '헤파이스토스의 불꽃 대장간',
      heroId: 'hephaestus',
      mapBg: './assets/bg-map-forge.webp',
      typeBadge: '🔥 불꽃 · 용암',
      typeColor: '#EA580C',
      monster: { id: 'cyclops', name: '용암 키클롭스', bossName: '불꽃 거인 키클롭스', color: '#F97316', accent: '#FEF08A' },
      palette: { skyTop: '#FDBA74', skyBot: '#FFF1F2', ground: '#FED7AA', path: '#FDE68A', pathStroke: '#DC2626', pill: '#EA580C' },
      scenery: 'forge'
    },
    '1-1-u4': {
      unitId: '1-1-u4',
      semester: '1-1',
      code: '1-4',
      regionName: '포세이돈의 심해 신전',
      heroId: 'poseidon',
      mapBg: './assets/bg-map-moon-ocean.webp',
      typeBadge: '💧 물 · 심해',
      typeColor: '#0891B2',
      monster: { id: 'kraken', name: '꼬마 크라켄', bossName: '심해 왕관 크라켄', color: '#06B6D4', accent: '#F472B6' },
      palette: { skyTop: '#67E8F9', skyBot: '#ECFEFF', ground: '#A5F3FC', path: '#FEF3C7', pathStroke: '#0891B2', pill: '#0E7490' },
      scenery: 'ocean'
    },
    '1-1-u5': {
      unitId: '1-1-u5',
      semester: '1-1',
      code: '1-5',
      regionName: '네메아의 황금 초원',
      heroId: 'heracles',
      mapBg: './assets/bg-map-olympus.webp',
      typeBadge: '🌿 풀 · 황금',
      typeColor: '#15803D',
      monster: { id: 'nemean', name: '네메아 아기 사자', bossName: '황금 갈기 사자왕', color: '#F59E0B', accent: '#EF4444' },
      palette: { skyTop: '#BAE6FD', skyBot: '#F0FDF4', ground: '#BBF7D0', path: '#FEF08A', pathStroke: '#15803D', pill: '#15803D' },
      scenery: 'meadow'
    },
    '1-2-u1': {
      unitId: '1-2-u1',
      semester: '1-2',
      code: '2-1',
      regionName: '델포이의 신탁 신전',
      heroId: 'apollon',
      mapBg: './assets/bg-map-olympus.webp',
      typeBadge: '🐉 드래곤 · 태양',
      typeColor: '#059669',
      monster: { id: 'python', name: '델포이 꼬마 용', bossName: '태양 신탁 드래곤', color: '#10B981', accent: '#FACC15' },
      palette: { skyTop: '#FDE68A', skyBot: '#FFFBEB', ground: '#D1FAE5', path: '#FEF08A', pathStroke: '#059669', pill: '#047857' },
      scenery: 'temple'
    },
    '1-2-u2': {
      unitId: '1-2-u2',
      semester: '1-2',
      code: '2-2',
      regionName: '트로이 성벽 요새',
      heroId: 'achilles',
      mapBg: './assets/bg-map-forge.webp',
      typeBadge: '🛡️ 강철 · 요새',
      typeColor: '#D97706',
      monster: { id: 'trojan', name: '목마 골렘', bossName: '거대 트로이 목마왕', color: '#D97706', accent: '#60A5FA' },
      palette: { skyTop: '#FDE68A', skyBot: '#FFF7ED', ground: '#FED7AA', path: '#FEF3C7', pathStroke: '#B45309', pill: '#B45309' },
      scenery: 'fortress'
    },
    '1-2-u3': {
      unitId: '1-2-u3',
      semester: '1-2',
      code: '2-3',
      regionName: '크로노스의 시간의 탑',
      heroId: 'perseus',
      mapBg: './assets/bg-map-stadium.webp',
      typeBadge: '⏳ 에스퍼 · 시간',
      typeColor: '#0284C7',
      monster: { id: 'chronos', name: '모래시계 슬라임', bossName: '황금 시계 수호자', color: '#0EA5E9', accent: '#FACC15' },
      palette: { skyTop: '#BAE6FD', skyBot: '#F0F9FF', ground: '#E0F2FE', path: '#FEF3C7', pathStroke: '#0284C7', pill: '#0369A1' },
      scenery: 'clocktower'
    },
    '1-2-u4': {
      unitId: '1-2-u4',
      semester: '1-2',
      code: '2-4',
      regionName: '은빛 달의 숲',
      heroId: 'artemis',
      mapBg: './assets/bg-map-moon-ocean.webp',
      typeBadge: '🌙 페어리 · 달빛',
      typeColor: '#6366F1',
      monster: { id: 'cerberus', name: '달빛 케르베로스', bossName: '은빛 삼두 수호견', color: '#6366F1', accent: '#93C5FD' },
      palette: { skyTop: '#C7D2FE', skyBot: '#EEF2FF', ground: '#CCFBF1', path: '#E0E7FF', pathStroke: '#4F46E5', pill: '#4338CA' },
      scenery: 'moonforest'
    },
    '1-2-u5': {
      unitId: '1-2-u5',
      semester: '1-2',
      code: '2-5',
      regionName: '아테나의 지혜 아카데미',
      heroId: 'athena',
      mapBg: './assets/bg-map-stadium.webp',
      typeBadge: '✨ 에스퍼 · 지혜',
      typeColor: '#2563EB',
      monster: { id: 'sphinx', name: '수수께끼 스핑크스', bossName: '황금 지혜 스핑크스', color: '#EAB308', accent: '#3B82F6' },
      palette: { skyTop: '#BFDBFE', skyBot: '#EFF6FF', ground: '#FEF9C3', path: '#FEF08A', pathStroke: '#2563EB', pill: '#1D4ED8' },
      scenery: 'academy'
    },
    '1-2-u6': {
      unitId: '1-2-u6',
      semester: '1-2',
      code: '2-6',
      regionName: '올림포스 최후의 정상',
      heroId: 'zeus',
      mapBg: './assets/bg-map-stadium.webp',
      typeBadge: '🌪️ 드래곤 · 폭풍',
      typeColor: '#7C3AED',
      monster: { id: 'typhon', name: '폭풍의 거신 티폰', bossName: '최종 보스 티폰', color: '#7C3AED', accent: '#F97316' },
      palette: { skyTop: '#7C3AED', skyBot: '#FEF3C7', ground: '#EDE9FE', path: '#FDE047', pathStroke: '#7C3AED', pill: '#6D28D9' },
      scenery: 'stadium'
    }
  };

  const UNIT_ORDER_G1 = [
    '1-1-u1', '1-1-u2', '1-1-u3', '1-1-u4', '1-1-u5',
    '1-2-u1', '1-2-u2', '1-2-u3', '1-2-u4', '1-2-u5', '1-2-u6'
  ];

  // 기존 REGIONS / UNIT_ORDER 객체를 제자리 교체 + 속성 갱신
  Object.keys(data.REGIONS).forEach(function (k) { delete data.REGIONS[k]; });
  Object.assign(data.REGIONS, REGIONS_G1);
  data.UNIT_ORDER.length = 0;
  Array.prototype.push.apply(data.UNIT_ORDER, UNIT_ORDER_G1);

  data.getRegion = function (unitId) {
    return data.REGIONS[unitId] || data.REGIONS['1-1-u1'];
  };
})(window);
