/* =========================================================
   js/myth-data.js · 그리스 로마 신화 월드맵 · 19신(영웅) · 15세트(45장비) · 12몬스터(최종보스 티폰) · 통합 상자 규칙
   ========================================================= */
(function (global) {
  'use strict';
  const MythRPG = (global.MythRPG = global.MythRPG || {});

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
      craftCost: 3,
      heroCraftCost: 5,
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
      craftCost: 8,
      heroCraftCost: 10,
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
      craftCost: 15,
      heroCraftCost: 18,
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
      craftCost: 30,
      heroCraftCost: 32,
      order: 4
    }
  };

  const BOX_TYPES = {
    wood: {
      id: 'wood',
      name: '모험 나무상자',
      shortName: '나무상자',
      desc: '일일 미션 & 오답도전 보상 상자 (그리스 신 + 장비 등장!)',
      heroChance: 0.30,
      rates: { common: 60, rare: 28, epic: 10, legendary: 2 },
      heroRates: { common: 0, rare: 68, epic: 26, legendary: 6 }
    },
    gold: {
      id: 'gold',
      name: '올림포스 황금상자',
      shortName: '황금상자',
      desc: '단원 보스 정복 & 전설 세트 완성 특별 상자 (그리스 신 대확률!)',
      heroChance: 0.55,
      rates: { common: 0, rare: 55, epic: 33, legendary: 12 },
      heroRates: { common: 0, rare: 42, epic: 40, legendary: 18 }
    }
  };

  /* 19종 그리스 신·영웅 (기본 1 + 보상 상자 & 별 조각 확정 소환 18종!) */
  const HEROES = [
    {
      id: 'apollo_kid',
      name: '꼬마 아폴론',
      title: '견습 영웅',
      rarity: 'common',
      unlockUnitId: null,
      unlockLabel: '기본 지급 영웅',
      quote: '안녕! 오늘도 나랑 올림포스 모험 떠나자!',
      cheer: '괜찮아! 아테나의 힌트 방패를 써 보자!',
      victory: '우와! 오늘 미션 대성공이야!',
      skin: '#FFE0BD',
      hair: '#F59E0B',
      hairShade: '#D97706',
      hairStyle: 'sunny',
      eyeColor: '#1E293B',
      accent: '#FBBF24',
      aura: '#FEF3C7'
    },
    {
      id: 'hermes',
      name: '헤르메스',
      title: '전령의 신',
      rarity: 'rare',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '바람처럼 빠르게 숫자를 맞춰 볼까?',
      cheer: '잠깐 숨 고르고 힌트를 보면 금방 풀려!',
      victory: '번개보다 빠른 정답 행진이야!',
      skin: '#FDE2C4',
      hair: '#D97706',
      hairShade: '#92400E',
      hairStyle: 'windy',
      eyeColor: '#0369A1',
      accent: '#38BDF8',
      aura: '#E0F2FE'
    },
    {
      id: 'theseus',
      name: '테세우스',
      title: '미궁의 기사',
      rarity: 'rare',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '도형 미궁도 우리에겐 식은 죽 먹기지!',
      cheer: '미궁엔 꼭 출구가 있어! 힌트 실타래를 보자!',
      victory: '크레타 미궁 완전 정복!',
      skin: '#F7D3B0',
      hair: '#78350F',
      hairShade: '#451A03',
      hairStyle: 'knight',
      eyeColor: '#1E293B',
      accent: '#EF4444',
      aura: '#FEE2E2'
    },
    {
      id: 'hephaestus',
      name: '헤파이스토스',
      title: '대장장이 신',
      rarity: 'rare',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '뚝딱뚝딱! 덧셈 뺄셈으로 최강 장비를 만들자!',
      cheer: '천천히 두드리면 더 단단해져! 다시 도전!',
      victory: '불꽃처럼 뜨거운 실력이야!',
      skin: '#F1C59B',
      hair: '#9A3412',
      hairShade: '#7C2D12',
      hairStyle: 'forge',
      eyeColor: '#B45309',
      accent: '#F97316',
      aura: '#FFEDD5'
    },
    {
      id: 'perseus',
      name: '페르세우스',
      title: '거울방패 영웅',
      rarity: 'rare',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '시계 바늘을 읽고 시간의 탑을 정복하자!',
      cheer: '짧은 바늘, 긴 바늘을 힌트로 함께 보자!',
      victory: '시간의 수호자가 된 걸 축하해!',
      skin: '#FDE2C4',
      hair: '#334155',
      hairShade: '#0F172A',
      hairStyle: 'sleek',
      eyeColor: '#0284C7',
      accent: '#0EA5E9',
      aura: '#E0F2FE'
    },
    {
      id: 'odysseus',
      name: '오디세우스',
      title: '지략의 모험가',
      rarity: 'rare',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '표와 그래프 속에 숨은 보물을 찾아내자!',
      cheer: '숫자를 하나씩 세어 보면 지혜가 번쩍!',
      victory: '역시 최고의 지략가답군!',
      skin: '#F5CCA3',
      hair: '#475569',
      hairShade: '#1E293B',
      hairStyle: 'explorer',
      eyeColor: '#0F766E',
      accent: '#14B8A6',
      aura: '#CCFBF1'
    },
    {
      id: 'nike',
      name: '니케',
      title: '승리의 여신',
      rarity: 'rare',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '황금 날개를 펼치고 승리를 향해 달려가자!',
      cheer: '포기하지 않는 마음이 진짜 승리야!',
      victory: '짜릿한 승리! 우리가 해냈어!',
      skin: '#FFF0DD',
      hair: '#0D9488',
      hairShade: '#0F766E',
      hairStyle: 'victory_bob',
      eyeColor: '#0284C7',
      accent: '#FACC15',
      aura: '#CCFBF1'
    },
    {
      id: 'eros',
      name: '에로스',
      title: '사랑의 큐피드',
      rarity: 'rare',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '하트 화살처럼 정확하게 정답을 콕 맞혀 볼까?',
      cheer: '사랑 가득한 힌트로 다시 한 번 도전해 봐!',
      victory: '두근두근! 완벽한 정답이야!',
      skin: '#FFE8D2',
      hair: '#FBBF24',
      hairShade: '#D97706',
      hairStyle: 'cupid_curl',
      eyeColor: '#EC4899',
      accent: '#F472B6',
      aura: '#FCE7F3'
    },
    {
      id: 'athena',
      name: '아테나',
      title: '지혜와 방패의 여신',
      rarity: 'epic',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '차근차근 기준을 세우면 정답이 보여!',
      cheer: '내 지혜의 방패가 도와줄게! 힌트를 보자!',
      victory: '역시 올림포스 최고의 지혜야!',
      skin: '#FFF0DC',
      hair: '#64748B',
      hairShade: '#334155',
      hairStyle: 'long_wise',
      eyeColor: '#2563EB',
      accent: '#F59E0B',
      aura: '#FEF9C3'
    },
    {
      id: 'heracles',
      name: '헤라클레스',
      title: '천하장사 영웅',
      rarity: 'epic',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '으랏차차! 묶어 세기 힘으로 돌파하자!',
      cheer: '힘을 모아 한 번 더! 할 수 있어!',
      victory: '천하장사 수학 영웅 탄생!',
      skin: '#F4C79B',
      hair: '#92400E',
      hairShade: '#78350F',
      hairStyle: 'spiky',
      eyeColor: '#1E293B',
      accent: '#EAB308',
      aura: '#FEF08A'
    },
    {
      id: 'apollon',
      name: '아폴론',
      title: '태양의 신',
      rarity: 'epic',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '네 자리 수도 태양처럼 환하게 비춰 줄게!',
      cheer: '자릿값을 천천히 살피면 금방 빛날 거야!',
      victory: '태양보다 눈부신 수학 실력!',
      skin: '#FFE4C4',
      hair: '#FACC15',
      hairShade: '#CA8A04',
      hairStyle: 'radiant',
      eyeColor: '#B45309',
      accent: '#F59E0B',
      aura: '#FEF3C7'
    },
    {
      id: 'artemis',
      name: '아르테미스',
      title: '달빛 사냥꾼',
      rarity: 'epic',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '곱셈구구 화살로 과녁을 정확히 맞히자!',
      cheer: '조준을 다시 하면 돼! 힌트 달빛을 비춰 볼까?',
      victory: '백발백중! 달빛처럼 완벽해!',
      skin: '#FFF1E0',
      hair: '#6366F1',
      hairShade: '#4338CA',
      hairStyle: 'ponytail',
      eyeColor: '#4F46E5',
      accent: '#818CF8',
      aura: '#E0E7FF'
    },
    {
      id: 'achilles',
      name: '아킬레우스',
      title: '무적의 전사',
      rarity: 'epic',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: 'cm와 m도 단숨에 돌파하는 무적 전사!',
      cheer: '끝까지 도전하는 자가 진짜 무적이지!',
      victory: '트로이 성벽도 너에겐 거뜬해!',
      skin: '#FBD7B2',
      hair: '#EA580C',
      hairShade: '#C2410C',
      hairStyle: 'warrior',
      eyeColor: '#1E293B',
      accent: '#F97316',
      aura: '#FFEDD5'
    },
    {
      id: 'aphrodite',
      name: '아프로디테',
      title: '사랑과 미의 여신',
      rarity: 'epic',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '반짝이는 장미빛 지혜로 문제를 우아하게 풀어 볼까?',
      cheer: '괜찮아! 천천히 생각하면 더 빛나는 답이 나와!',
      victory: '어머, 정말 눈부시게 완벽한 승리야!',
      skin: '#FFF2E6',
      hair: '#F472B6',
      hairShade: '#DB2777',
      hairStyle: 'rose_wave',
      eyeColor: '#EC4899',
      accent: '#F43F5E',
      aura: '#FCE7F3'
    },
    {
      id: 'ares',
      name: '아레스',
      title: '전쟁의 신',
      rarity: 'epic',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '어떤 몬스터든 뜨거운 용기로 한 방에 격파한다!',
      cheer: '전사는 절대 물러서지 않아! 다시 공격하자!',
      victory: '최강의 전투력! 수학 전장의 지배자다!',
      skin: '#F6CCA6',
      hair: '#DC2626',
      hairShade: '#991B1B',
      hairStyle: 'crimson_wild',
      eyeColor: '#B91C1C',
      accent: '#EF4444',
      aura: '#FEE2E2'
    },
    {
      id: 'poseidon',
      name: '포세이돈',
      title: '바다의 군주',
      rarity: 'legendary',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '파도처럼 시원하게 길이를 재어 보자!',
      cheer: '큰 파도도 한 걸음부터! 힌트를 펼쳐 봐!',
      victory: '바다의 왕다운 멋진 승리야!',
      skin: '#FDE2C4',
      hair: '#0284C7',
      hairShade: '#0369A1',
      hairStyle: 'wave',
      eyeColor: '#0E7490',
      accent: '#06B6D4',
      aura: '#CFFAFE'
    },
    {
      id: 'hera',
      name: '헤라',
      title: '올림포스 여왕',
      rarity: 'legendary',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '황금 공작의 축복과 함께 모든 단원을 정복하자!',
      cheer: '품격 있게 한 번 더 살펴보면 답이 보일 거야!',
      victory: '올림포스 여왕도 감탄한 완벽한 실력이구나!',
      skin: '#FFF0DF',
      hair: '#6D28D9',
      hairShade: '#4C1D95',
      hairStyle: 'royal_bun',
      eyeColor: '#7C3AED',
      accent: '#FACC15',
      aura: '#F3E8FF'
    },
    {
      id: 'hades',
      name: '하데스',
      title: '명계의 군주',
      rarity: 'legendary',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '푸른 명계의 불꽃처럼 차분하고 날카롭게 풀어 보자.',
      cheer: '어둠 속에서도 힌트 불꽃을 켜면 길이 보이지.',
      victory: '흥, 명계의 군주도 인정할 만한 승리군!',
      skin: '#E8E3F3',
      hair: '#312E81',
      hairShade: '#1E1B4B',
      hairStyle: 'underworld',
      eyeColor: '#7C3AED',
      accent: '#38BDF8',
      aura: '#EDE9FE'
    },
    {
      id: 'zeus',
      name: '제우스',
      title: '올림포스 대왕',
      rarity: 'legendary',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '규칙을 깨우친 너야말로 올림포스의 챔피언!',
      cheer: '번개처럼 반짝이는 힌트를 열어 보거라!',
      victory: '하늘이 울리는 위대한 승리다!',
      skin: '#FDE4C8',
      hair: '#E2E8F0',
      hairShade: '#94A3B8',
      hairStyle: 'zeus_crown',
      eyeColor: '#2563EB',
      accent: '#FACC15',
      aura: '#FEF9C3'
    }
  ];

  /* 12단원 신화 월드맵 지역 & 몬스터 메타데이터 (최종 단원 2-2-u6 보스 = 괴물의 왕 티폰!) */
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

  /* 15세트 / 45종 장비 도감 (기존 12세트 + 에로스/아레스/하데스 신규 3세트!) */
  const SETS = [
    {
      id: 'set_trainee',
      name: '견습 전사 세트',
      rarity: 'common',
      reward: { type: 'shards', amount: 3, label: '별 조각 3개' },
      helmet: { id: 'helm_trainee', name: '가죽 훈련 투구' },
      outfit: { id: 'armor_trainee', name: '베이지 튜닉 복장' },
      weapon: { id: 'weapon_wood', name: '나무 검', effect: 'slash', effectLabel: '일반 베기' }
    },
    {
      id: 'set_youth_soccer',
      name: '올림포스 유소년 축구단',
      rarity: 'common',
      reward: { type: 'shards', amount: 3, label: '별 조각 3개' },
      helmet: { id: 'helm_youth_soccer', name: '하얀 헤어밴드' },
      outfit: { id: 'armor_youth_soccer', name: '하늘색 신전 축구 유니폼' },
      weapon: { id: 'weapon_soccer_basic', name: '기본 축구공 트로피', effect: 'shoot', effectLabel: '슛 타격' }
    },
    {
      id: 'set_bronze',
      name: '청동 병사 세트',
      rarity: 'common',
      reward: { type: 'shards', amount: 3, label: '별 조각 3개' },
      helmet: { id: 'helm_bronze', name: '붉은 깃털 청동 투구' },
      outfit: { id: 'armor_bronze', name: '청동 가슴갑옷' },
      weapon: { id: 'weapon_bronze_spear', name: '청동 창', effect: 'pierce', effectLabel: '찌르기 섬광' }
    },
    {
      id: 'set_hermes',
      name: '헤르메스 질풍 세트',
      rarity: 'rare',
      reward: { type: 'box', boxType: 'wood', amount: 1, label: '모험 나무상자 1개' },
      helmet: { id: 'helm_hermes', name: '날개 달린 황금 모자' },
      outfit: { id: 'armor_hermes', name: '바람의 망토 복장' },
      weapon: { id: 'weapon_hermes_staff', name: '전령의 날개 지팡이', effect: 'whirlwind', effectLabel: '회오리 바람' }
    },
    {
      id: 'set_fire_soccer',
      name: '불꽃 스트라이커 세트',
      rarity: 'rare',
      reward: { type: 'box', boxType: 'wood', amount: 1, label: '모험 나무상자 1개' },
      helmet: { id: 'helm_fire_soccer', name: '불꽃 무늬 헤드기어' },
      outfit: { id: 'armor_fire_soccer', name: '붉은 에이스 축구 유니폼' },
      weapon: { id: 'weapon_fire_soccer', name: '불꽃 축구공 지팡이', effect: 'fire_shoot', effectLabel: '불꽃 슛 폭발' }
    },
    {
      id: 'set_artemis',
      name: '아르테미스 달빛 세트',
      rarity: 'rare',
      reward: { type: 'box', boxType: 'wood', amount: 1, label: '모험 나무상자 1개' },
      helmet: { id: 'helm_artemis', name: '은빛 초승달 머리띠' },
      outfit: { id: 'armor_artemis', name: '숲의 사냥꾼 망토' },
      weapon: { id: 'weapon_artemis_bow', name: '은빛 달의 활', effect: 'moon_arrow', effectLabel: '달빛 화살' }
    },
    {
      id: 'set_hephaestus',
      name: '헤파이스토스 용암 세트',
      rarity: 'rare',
      reward: { type: 'box', boxType: 'wood', amount: 1, label: '모험 나무상자 1개' },
      helmet: { id: 'helm_hephaestus', name: '대장장이 고글 투구' },
      outfit: { id: 'armor_hephaestus', name: '강철 앞치마 갑옷' },
      weapon: { id: 'weapon_hephaestus_hammer', name: '용암 대장장이 망치', effect: 'lava_spark', effectLabel: '불꽃 스파크' }
    },
    {
      id: 'set_eros',
      name: '큐피드 황금 날개 세트',
      rarity: 'rare',
      reward: { type: 'box', boxType: 'wood', amount: 1, label: '모험 나무상자 1개' },
      helmet: { id: 'helm_eros', name: '황금 하트 월계관' },
      outfit: { id: 'armor_eros', name: '사랑의 날개 튜닉' },
      weapon: { id: 'weapon_eros_bow', name: '황금 사랑의 활', effect: 'heart_arrow', effectLabel: '하트 화살' }
    },
    {
      id: 'set_poseidon',
      name: '포세이돈 심해 세트',
      rarity: 'epic',
      reward: { type: 'shards', amount: 10, label: '별 조각 10개' },
      helmet: { id: 'helm_poseidon', name: '산호 황금 왕관' },
      outfit: { id: 'armor_poseidon', name: '파도 비늘 갑옷' },
      weapon: { id: 'weapon_poseidon_trident', name: '바다의 삼지창', effect: 'giant_wave', effectLabel: '거대한 물결' }
    },
    {
      id: 'set_athena',
      name: '아테나 지혜 세트',
      rarity: 'epic',
      reward: { type: 'shards', amount: 10, label: '별 조각 10개' },
      helmet: { id: 'helm_athena', name: '올빼미 황금 투구' },
      outfit: { id: 'armor_athena', name: '순백의 여신 전신갑옷' },
      weapon: { id: 'weapon_athena_spear', name: '메두사 문양 창', effect: 'golden_shield', effectLabel: '황금 방패 빛' }
    },
    {
      id: 'set_heracles',
      name: '헤라클레스 사자 세트',
      rarity: 'epic',
      reward: { type: 'shards', amount: 10, label: '별 조각 10개' },
      helmet: { id: 'helm_heracles', name: '네메아 사자 머리 투구' },
      outfit: { id: 'armor_heracles', name: '황금 근육 전사 갑옷' },
      weapon: { id: 'weapon_heracles_club', name: '거인의 황금 몽둥이', effect: 'earth_quake', effectLabel: '대지 충격파' }
    },
    {
      id: 'set_ares',
      name: '아레스 전신 세트',
      rarity: 'epic',
      reward: { type: 'shards', amount: 10, label: '별 조각 10개' },
      helmet: { id: 'helm_ares', name: '붉은 뿔 전쟁 투구' },
      outfit: { id: 'armor_ares', name: '진홍빛 전쟁 갑옷' },
      weapon: { id: 'weapon_ares_axe', name: '전쟁의 쌍날 도끼', effect: 'war_smash', effectLabel: '전쟁 강타' }
    },
    {
      id: 'set_champ_soccer',
      name: '챔피언스 골든 축구왕',
      rarity: 'legendary',
      reward: { type: 'box', boxType: 'gold', amount: 1, label: '올림포스 황금상자 1개' },
      helmet: { id: 'helm_champ_soccer', name: '황금 월계관 왕관' },
      outfit: { id: 'armor_champ_soccer', name: '별빛 챔피언 축구 유니폼' },
      weapon: { id: 'weapon_champ_trophy', name: '올림포스 황금 트로피', effect: 'rainbow_shoot', effectLabel: '무지개 슛' }
    },
    {
      id: 'set_zeus',
      name: '제우스 천둥 군주 세트',
      rarity: 'legendary',
      reward: { type: 'box', boxType: 'gold', amount: 1, label: '올림포스 황금상자 1개' },
      helmet: { id: 'helm_zeus', name: '번개 면류관 투구' },
      outfit: { id: 'armor_zeus', name: '구름과 번개의 제왕 망토' },
      weapon: { id: 'weapon_zeus_bolt', name: '제우스의 번개 창', effect: 'sky_thunder', effectLabel: '하늘 낙뢰' }
    },
    {
      id: 'set_hades',
      name: '하데스 명계 군주 세트',
      rarity: 'legendary',
      reward: { type: 'box', boxType: 'gold', amount: 1, label: '올림포스 황금상자 1개' },
      helmet: { id: 'helm_hades', name: '명계의 어둠 왕관' },
      outfit: { id: 'armor_hades', name: '명계 불꽃 제왕 망토' },
      weapon: { id: 'weapon_hades_bident', name: '명계의 이지창', effect: 'underworld_flame', effectLabel: '명계 불꽃' }
    }
  ];

  // 빠른 조회용 플랫 아이템 맵 생성 (45종)
  const ITEMS = [];
  const ITEM_MAP = {};
  const SET_MAP = {};
  const HERO_MAP = {};

  HEROES.forEach(function (h) { HERO_MAP[h.id] = h; });

  SETS.forEach(function (set) {
    SET_MAP[set.id] = set;
    ['helmet', 'outfit', 'weapon'].forEach(function (slot) {
      const src = set[slot];
      const item = {
        id: src.id,
        name: src.name,
        slot: slot,
        slotLabel: slot === 'helmet' ? '투구' : slot === 'outfit' ? '의상' : '무기',
        setId: set.id,
        setName: set.name,
        rarity: set.rarity,
        effect: src.effect || null,
        effectLabel: src.effectLabel || null
      };
      ITEMS.push(item);
      ITEM_MAP[item.id] = item;
    });
  });

  const UNIT_ORDER = [
    '2-1-u1', '2-1-u2', '2-1-u3', '2-1-u4', '2-1-u5', '2-1-u6',
    '2-2-u1', '2-2-u2', '2-2-u3', '2-2-u4', '2-2-u5', '2-2-u6'
  ];

  function getHero(id) {
    return HERO_MAP[id] || HEROES[0];
  }

  function getItem(id) {
    return ITEM_MAP[id] || null;
  }

  function getSet(id) {
    return SET_MAP[id] || null;
  }

  function getRegion(unitId) {
    return REGIONS[unitId] || REGIONS['2-1-u1'];
  }

  function getItemsByRarity(rarity) {
    return ITEMS.filter(function (it) { return it.rarity === rarity; });
  }

  function getHeroesByRarity(rarity) {
    return HEROES.filter(function (h) { return h.id !== 'apollo_kid' && h.rarity === rarity; });
  }

  function getCollectibleHeroes() {
    return HEROES.filter(function (h) { return h.id !== 'apollo_kid'; });
  }

  function getEquippedSetMatch(equipped) {
    if (!equipped) return null;
    const h = ITEM_MAP[equipped.helmetId];
    const o = ITEM_MAP[equipped.outfitId];
    const w = ITEM_MAP[equipped.weaponId];
    if (h && o && w && h.setId === o.setId && o.setId === w.setId) {
      return SET_MAP[h.setId];
    }
    return null;
  }

  MythRPG.data = {
    RARITIES: RARITIES,
    BOX_TYPES: BOX_TYPES,
    HEROES: HEROES,
    HERO_MAP: HERO_MAP,
    REGIONS: REGIONS,
    SETS: SETS,
    SET_MAP: SET_MAP,
    ITEMS: ITEMS,
    ITEM_MAP: ITEM_MAP,
    UNIT_ORDER: UNIT_ORDER,
    getHero: getHero,
    getItem: getItem,
    getSet: getSet,
    getRegion: getRegion,
    getItemsByRarity: getItemsByRarity,
    getHeroesByRarity: getHeroesByRarity,
    getCollectibleHeroes: getCollectibleHeroes,
    getEquippedSetMatch: getEquippedSetMatch
  };
})(window);
