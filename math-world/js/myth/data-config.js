/* =========================================================
   js/myth/data-config.js · 신화 등급/상자/지역/단원순서/등급상향 설정
   ========================================================= */
(function (global) {
  'use strict';
  const MythRPG = (global.MythRPG = global.MythRPG || {});
  MythRPG._dataParts = MythRPG._dataParts || {};

  const RARITIES = {
    common: {
      id: 'common',
      label: '일반',
      color: '#22C55E',
      soft: '#DCFCE7',
      border: '#16A34A',
      dark: '#15803D',
      glow: 'rgba(34, 197, 94, 0.45)',
      refund: 1,
      craftCost: 9,
      heroCraftCost: 9,
      order: 1
    },
    rare: {
      id: 'rare',
      label: '희귀',
      color: '#3B82F6',
      soft: '#DBEAFE',
      border: '#2563EB',
      dark: '#1D4ED8',
      glow: 'rgba(59, 130, 246, 0.5)',
      refund: 3,
      craftCost: 24,
      heroCraftCost: 24,
      order: 2
    },
    epic: {
      id: 'epic',
      label: '영웅',
      color: '#9333EA',
      soft: '#F3E8FF',
      border: '#7E22CE',
      dark: '#6B21A8',
      glow: 'rgba(147, 51, 234, 0.55)',
      refund: 7,
      craftCost: 45,
      heroCraftCost: 45,
      order: 3
    },
    legendary: {
      id: 'legendary',
      label: '전설',
      color: '#F59E0B',
      soft: '#FEF3C7',
      border: '#D97706',
      dark: '#B45309',
      glow: 'rgba(245, 158, 11, 0.65)',
      refund: 15,
      craftCost: 90,
      heroCraftCost: 90,
      order: 4
    }
  };

  const BOX_TYPES = {
    wood: {
      id: 'wood',
      name: '모험 나무상자',
      shortName: '나무상자',
      desc: '일일 미션(75%+ 합격) & 오답도전 보상 상자',
      heroChance: 0.20,
      rates: { common: 68, rare: 24, epic: 7, legendary: 1 },
      heroRates: { common: 55, rare: 30, epic: 12, legendary: 3 }
    },
    gold: {
      id: 'gold',
      name: '올림포스 황금상자',
      shortName: '황금상자',
      desc: '단원 보스 정복 & 전설 세트 완성 특별 상자',
      heroChance: 0.45,
      rates: { common: 0, rare: 60, epic: 30, legendary: 10 },
      heroRates: { common: 0, rare: 40, epic: 42, legendary: 18 }
    }
  };


  const REGIONS = {
    '2-1-u1': {
      unitId: '2-1-u1',
      semester: '2-1',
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
    '2-1-u2': {
      unitId: '2-1-u2',
      semester: '2-1',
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
    '2-1-u3': {
      unitId: '2-1-u3',
      semester: '2-1',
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
    '2-1-u4': {
      unitId: '2-1-u4',
      semester: '2-1',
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
    '2-1-u5': {
      unitId: '2-1-u5',
      semester: '2-1',
      code: '1-5',
      regionName: '아테나의 지혜 아카데미',
      heroId: 'athena',
      mapBg: './assets/bg-map-stadium.webp',
      typeBadge: '✨ 에스퍼 · 지혜',
      typeColor: '#2563EB',
      monster: { id: 'sphinx', name: '수수께끼 스핑크스', bossName: '황금 지혜 스핑크스', color: '#EAB308', accent: '#3B82F6' },
      palette: { skyTop: '#BFDBFE', skyBot: '#EFF6FF', ground: '#FEF9C3', path: '#FEF08A', pathStroke: '#2563EB', pill: '#1D4ED8' },
      scenery: 'academy'
    },
    '2-1-u6': {
      unitId: '2-1-u6',
      semester: '2-1',
      code: '1-6',
      regionName: '네메아의 황금 초원',
      heroId: 'heracles',
      mapBg: './assets/bg-map-olympus.webp',
      typeBadge: '🌿 풀 · 황금',
      typeColor: '#15803D',
      monster: { id: 'nemean', name: '네메아 아기 사자', bossName: '황금 갈기 사자왕', color: '#F59E0B', accent: '#EF4444' },
      palette: { skyTop: '#BAE6FD', skyBot: '#F0FDF4', ground: '#BBF7D0', path: '#FEF08A', pathStroke: '#15803D', pill: '#15803D' },
      scenery: 'meadow'
    },
    '2-2-u1': {
      unitId: '2-2-u1',
      semester: '2-2',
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
    '2-2-u2': {
      unitId: '2-2-u2',
      semester: '2-2',
      code: '2-2',
      regionName: '은빛 달의 숲',
      heroId: 'artemis',
      mapBg: './assets/bg-map-moon-ocean.webp',
      typeBadge: '🌙 페어리 · 달빛',
      typeColor: '#6366F1',
      monster: { id: 'cerberus', name: '달빛 케르베로스', bossName: '은빛 삼두 수호견', color: '#6366F1', accent: '#93C5FD' },
      palette: { skyTop: '#C7D2FE', skyBot: '#EEF2FF', ground: '#CCFBF1', path: '#E0E7FF', pathStroke: '#4F46E5', pill: '#4338CA' },
      scenery: 'moonforest'
    },
    '2-2-u3': {
      unitId: '2-2-u3',
      semester: '2-2',
      code: '2-3',
      regionName: '트로이 성벽 요새',
      heroId: 'achilles',
      mapBg: './assets/bg-map-forge.webp',
      typeBadge: '🛡️ 강철 · 요새',
      typeColor: '#D97706',
      monster: { id: 'trojan', name: '목마 골렘', bossName: '거대 트로이 목마왕', color: '#D97706', accent: '#60A5FA' },
      palette: { skyTop: '#FDE68A', skyBot: '#FFF7ED', ground: '#FED7AA', path: '#FEF3C7', pathStroke: '#B45309', pill: '#B45309' },
      scenery: 'fortress'
    },
    '2-2-u4': {
      unitId: '2-2-u4',
      semester: '2-2',
      code: '2-4',
      regionName: '크로노스의 시간의 탑',
      heroId: 'perseus',
      mapBg: './assets/bg-map-stadium.webp',
      typeBadge: '⏳ 에스퍼 · 시간',
      typeColor: '#0284C7',
      monster: { id: 'chronos', name: '모래시계 슬라임', bossName: '황금 시계 수호자', color: '#0EA5E9', accent: '#FACC15' },
      palette: { skyTop: '#BAE6FD', skyBot: '#F0F9FF', ground: '#E0F2FE', path: '#FEF3C7', pathStroke: '#0284C7', pill: '#0369A1' },
      scenery: 'clocktower'
    },
    '2-2-u5': {
      unitId: '2-2-u5',
      semester: '2-2',
      code: '2-5',
      regionName: '디오니소스의 축제 광장',
      heroId: 'odysseus',
      mapBg: './assets/bg-map-stadium.webp',
      typeBadge: '🍇 페어리 · 축제',
      typeColor: '#9333EA',
      monster: { id: 'satyr', name: '포도 사티로스', bossName: '축제 악사 사티로스', color: '#A855F7', accent: '#4ADE80' },
      palette: { skyTop: '#FBCFE8', skyBot: '#FFFBEB', ground: '#FEF3C7', path: '#FEF08A', pathStroke: '#9333EA', pill: '#7E22CE' },
      scenery: 'festival'
    },
    '2-2-u6': {
      unitId: '2-2-u6',
      semester: '2-2',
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


  /* 기존 그리스 신 4종 & 삼국지 주연 2종 영웅(epic) 등급으로 상향 */
  const HERO_RARITY_UPGRADE = {
    hermes: 'epic', hephaestus: 'epic', nike: 'epic', eros: 'epic',
    huangzhong: 'epic', xuzhu: 'epic'
  };

  const UNIT_ORDER = [
    '2-1-u1', '2-1-u2', '2-1-u3', '2-1-u4', '2-1-u5', '2-1-u6',
    '2-2-u1', '2-2-u2', '2-2-u3', '2-2-u4', '2-2-u5', '2-2-u6'
  ];

  MythRPG._dataParts.config = {
    RARITIES: RARITIES,
    BOX_TYPES: BOX_TYPES,
    REGIONS: REGIONS,
    UNIT_ORDER: UNIT_ORDER,
    HERO_RARITY_UPGRADE: HERO_RARITY_UPGRADE
  };
})(window);
