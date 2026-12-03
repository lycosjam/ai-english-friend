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
    },
    {
      id: 'lubu',
      name: '여포',
      title: '무쌍의 패왕',
      rarity: 'legendary',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '천하무쌍 여포가 왔다! 어떤 문제든 단숨에 뚫어주마!',
      cheer: '패왕은 절대 물러서지 않는다! 힌트를 보고 다시 돌격하자!',
      victory: '하하하! 역시 천하제일의 수학 실력이로구나!',
      skin: '#F9D2AC',
      hair: '#991B1B',
      hairShade: '#450A0A',
      hairStyle: 'tk_lubu_topknot',
      eyeColor: '#DC2626',
      accent: '#FACC15',
      aura: '#FEE2E2'
    },
    {
      id: 'guanyu',
      name: '관우',
      title: '청룡의 무신',
      rarity: 'legendary',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '청룡언월도와 함께 의리와 지혜의 길을 열어보겠다!',
      cheer: '마음을 차분히 가다듬고 힌트를 살피면 반드시 답이 보인다.',
      victory: '훌륭하구나! 진정한 무신의 지혜를 보여주었어!',
      skin: '#F6C89F',
      hair: '#1E293B',
      hairShade: '#0F172A',
      hairStyle: 'tk_guanyu_flow',
      eyeColor: '#0F766E',
      accent: '#10B981',
      aura: '#D1FAE5'
    },
    {
      id: 'liubei',
      name: '유비',
      title: '인덕의 군주',
      rarity: 'legendary',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '모두가 힘을 합치면 못 풀 문제가 없지! 함께 나아가자!',
      cheer: '천천히 한 걸음씩 나아가면 돼. 내가 곁에서 도와줄게!',
      victory: '백성과 함께 기뻐할 만한 눈부신 승리다!',
      skin: '#FDE4C8',
      hair: '#334155',
      hairShade: '#0F172A',
      hairStyle: 'tk_liubei_noble',
      eyeColor: '#B45309',
      accent: '#FACC15',
      aura: '#FEF3C7'
    },
    {
      id: 'zhangfei',
      name: '장비',
      title: '장판파의 맹장',
      rarity: 'epic',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '으하하! 장팔사모 한 방이면 어려운 계산도 한방에 날아간다!',
      cheer: '기죽지 마라! 호통 한 번 치고 다시 도전해보자!',
      victory: '통쾌하다! 장판파를 호령하는 최강의 승리야!',
      skin: '#EAB688',
      hair: '#1E293B',
      hairShade: '#090D16',
      hairStyle: 'tk_zhangfei_lion',
      eyeColor: '#1E293B',
      accent: '#F97316',
      aura: '#FFEDD5'
    },
    {
      id: 'zhaoyun',
      name: '조운',
      title: '상산의 용장',
      rarity: 'epic',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '백룡처럼 날렵하고 정확하게 정답을 꿰뚫어 보이겠습니다!',
      cheer: '침착하게 힌트를 살피면 적진도 단숨에 돌파할 수 있습니다!',
      victory: '완벽한 승리입니다! 상산 조자룡의 이름을 걸고 축하합니다!',
      skin: '#FFF0DF',
      hair: '#E2E8F0',
      hairShade: '#94A3B8',
      hairStyle: 'tk_zhaoyun_tail',
      eyeColor: '#0284C7',
      accent: '#38BDF8',
      aura: '#E0F2FE'
    },
    {
      id: 'huangzhong',
      name: '황충',
      title: '백발의 명궁',
      rarity: 'rare',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '나이는 숫자일 뿐! 백발백중 활솜씨로 정답을 맞혀보마!',
      cheer: '조준을 다시 가다듬으면 돼! 힌트 과녁을 잘 보거라!',
      victory: '허허허! 젊은이들 못지않은 통쾌한 명중이로구나!',
      skin: '#F7D3B0',
      hair: '#F8FAFC',
      hairShade: '#CBD5E1',
      hairStyle: 'tk_huangzhong_elder',
      eyeColor: '#92400E',
      accent: '#F59E0B',
      aura: '#FEF9C3'
    },
    {
      id: 'zhugeliang',
      name: '제갈량',
      title: '와룡의 책사',
      rarity: 'legendary',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '백우선을 한 번 흔들면 모든 규칙과 해답이 손바닥 안에 있지.',
      cheer: '급할수록 돌아가라 했네. 힌트 팔괘진을 펼쳐 함께 살펴보세.',
      victory: '모든 것이 계산대로 흘러갔군. 실로 감탄스러운 지혜일세!',
      skin: '#FFF2E2',
      hair: '#1E293B',
      hairShade: '#0F172A',
      hairStyle: 'tk_zhugeliang_sage',
      eyeColor: '#0369A1',
      accent: '#38BDF8',
      aura: '#E0F2FE'
    },
    {
      id: 'caocao',
      name: '조조',
      title: '난세의 패웅',
      rarity: 'legendary',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '천하의 모든 수학 규칙을 내 손안에 쥐어 보이겠다!',
      cheer: '패자는 실패를 두려워하지 않는다. 원인을 분석해 다시 일어서라!',
      victory: '훌륭하군! 천하를 호령할 만한 뛰어난 두뇌다!',
      skin: '#F8D5B4',
      hair: '#312E81',
      hairShade: '#1E1B4B',
      hairStyle: 'tk_caocao_slick',
      eyeColor: '#6D28D9',
      accent: '#A855F7',
      aura: '#F3E8FF'
    },
    {
      id: 'xiahoudun',
      name: '하후돈',
      title: '척안의 맹장',
      rarity: 'epic',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '한쪽 눈만으로도 정답의 급소를 정확히 베어버린다!',
      cheer: '상처쯤은 아무것도 아니다! 힌트를 보고 다시 베어버리자!',
      victory: '깔끔한 일격이다! 어떤 난관도 우리를 막을 수 없다!',
      skin: '#F3C69D',
      hair: '#1E293B',
      hairShade: '#090D16',
      hairStyle: 'tk_xiahoudun_wild',
      eyeColor: '#B91C1C',
      accent: '#EF4444',
      aura: '#FEE2E2'
    },
    {
      id: 'machao',
      name: '마초',
      title: '서량의 금마초',
      rarity: 'epic',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '서량의 질풍처럼 거침없이 문제를 돌파하자!',
      cheer: '사자는 사냥감을 놓치지 않아! 힌트를 보고 다시 달려가자!',
      victory: '눈부신 돌파력이다! 서량의 전사다운 완벽한 승리야!',
      skin: '#FDE2C4',
      hair: '#D97706',
      hairShade: '#92400E',
      hairStyle: 'tk_machao_mane',
      eyeColor: '#0284C7',
      accent: '#38BDF8',
      aura: '#E0F2FE'
    },
    {
      id: 'xuzhu',
      name: '허저',
      title: '호치 대장군',
      rarity: 'rare',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '으랏차! 호랑이 힘으로 바위 같은 문제도 부숴버릴게!',
      cheer: '괜찮아! 밥 한 그릇 뚝딱 먹고 다시 힘내서 풀어보자!',
      victory: '우와아! 호랑이처럼 듬직하고 멋진 승리야!',
      skin: '#F2C195',
      hair: '#475569',
      hairShade: '#1E293B',
      hairStyle: 'tk_xuzhu_mohawk',
      eyeColor: '#B45309',
      accent: '#F59E0B',
      aura: '#FEF3C7'
    },
    {
      id: 'zhouyu',
      name: '주유',
      title: '적벽의 지략가',
      rarity: 'epic',
      unlockUnitId: null,
      unlockLabel: '보상 상자 · 별 조각 소환',
      quote: '동남풍과 함께 화려한 불꽃 지략으로 문제를 해결해보자!',
      cheer: '아름다운 선율에도 쉼표가 있는 법. 힌트를 보고 다시 연주하자!',
      victory: '적벽의 불꽃처럼 화려하고 완벽한 승리였어!',
      skin: '#FFF0DF',
      hair: '#7F1D1D',
      hairShade: '#450A0A',
      hairStyle: 'tk_zhouyu_ribbon',
      eyeColor: '#DC2626',
      accent: '#F97316',
      aura: '#FFEDD5'
    },
    { id: 'icarus', name: '이카로스', title: '날개 소년', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '하늘 높이 날아올라 정답을 찾아보자!', cheer: '날개를 가다듬고 힌트를 보면 다시 날 수 있어!', victory: '구름 위까지 닿은 멋진 승리야!', skin: '#FFE2C6', hair: '#F59E0B', hairShade: '#B45309', hairStyle: 'gr_icarus_feather', eyeColor: '#0284C7', accent: '#38BDF8', aura: '#E0F2FE' },
    { id: 'daedalus', name: '다이달로스', title: '천재 발명가', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '어떤 미궁도 내 발명품과 지혜면 빠져나갈 수 있지!', cheer: '설계도를 다시 보듯 힌트를 차근차근 살펴보자!', victory: '역시 완벽한 계산과 발명이었어!', skin: '#F5CCA3', hair: '#94A3B8', hairShade: '#475569', hairStyle: 'gr_daedalus_craft', eyeColor: '#B45309', accent: '#F59E0B', aura: '#FEF3C7' },
    { id: 'orpheus', name: '오르페우스', title: '황금 리라 악사', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '아름다운 리라 선율처럼 리듬감 있게 풀어볼까?', cheer: '잠시 숨을 고르고 힌트 노래에 귀를 기울여 봐!', victory: '온 세상이 감동할 완벽한 화음이야!', skin: '#FFF0DD', hair: '#D97706', hairShade: '#92400E', hairStyle: 'gr_orpheus_bard', eyeColor: '#0D9488', accent: '#FACC15', aura: '#FEF9C3' },
    { id: 'paris', name: '파리스', title: '트로이 왕자', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '황금 사과처럼 반짝이는 정답을 골라내자!', cheer: '망설이지 말고 힌트를 열어 보면 길이 보여!', victory: '트로이 왕자다운 눈부신 선택이었어!', skin: '#FFE4C4', hair: '#FACC15', hairShade: '#CA8A04', hairStyle: 'gr_paris_prince', eyeColor: '#2563EB', accent: '#F59E0B', aura: '#FEF3C7' },
    { id: 'andromeda', name: '안드로메다', title: '별빛 공주', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '밤하늘 별자리를 잇듯 규칙을 연결해 보자!', cheer: '어둠 속에서도 별빛 힌트가 길을 비춰 줄 거야!', victory: '밤하늘의 별처럼 빛나는 정답이야!', skin: '#FFF2E6', hair: '#312E81', hairShade: '#1E1B4B', hairStyle: 'gr_andromeda_star', eyeColor: '#6366F1', accent: '#38BDF8', aura: '#E0E7FF' },
    { id: 'ariadne', name: '아리아드네', title: '실타래 공주', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '붉은 실타래를 따라가면 정답이 바로 나와!', cheer: '길을 잃어도 괜찮아! 힌트 실타래를 따라가자!', victory: '단 한 번도 헤매지 않은 완벽한 탈출이야!', skin: '#FFF0DF', hair: '#9A3412', hairShade: '#7C2D12', hairStyle: 'gr_ariadne_braid', eyeColor: '#DC2626', accent: '#EF4444', aura: '#FEE2E2' },
    { id: 'midas', name: '미다스', title: '황금손 임금', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '내가 손대는 문제마다 황금 정답으로 변할 거야!', cheer: '황금보다 귀한 건 포기하지 않는 마음! 힌트를 보자!', victory: '번쩍번쩍! 황금빛 대성공이로구나!', skin: '#FDE2C4', hair: '#78350F', hairShade: '#451A03', hairStyle: 'gr_midas_king', eyeColor: '#D97706', accent: '#FACC15', aura: '#FEF08A' },
    { id: 'patroclus', name: '파트로클로스', title: '전우 기사', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '든든한 방패처럼 곁에서 함께 싸워 줄게!', cheer: '혼자가 아니야! 힌트를 보고 함께 돌파하자!', victory: '최고의 호흡으로 거둔 값진 승리야!', skin: '#FBD7B2', hair: '#B45309', hairShade: '#78350F', hairStyle: 'gr_patroclus_squire', eyeColor: '#0369A1', accent: '#38BDF8', aura: '#E0F2FE' },
    { id: 'diomedes', name: '디오메데스', title: '용감한 창병', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '거침없는 용기로 어떤 문제든 정면 돌파한다!', cheer: '한 번 빗나갔을 뿐이야! 힌트로 다시 겨누자!', victory: '통쾌한 일격! 용감한 전사의 승리다!', skin: '#F6CCA6', hair: '#475569', hairShade: '#1E293B', hairStyle: 'gr_diomedes_crest', eyeColor: '#EA580C', accent: '#F97316', aura: '#FFEDD5' },
    { id: 'cassandra', name: '카산드라', title: '예언자 소녀', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '수정구 속에 숨은 정답의 미래가 보이기 시작했어!', cheer: '힌트의 속삭임에 집중하면 정답이 떠오를 거야!', victory: '내 예언대로 완벽하게 맞혔어!', skin: '#FFF1E0', hair: '#7C3AED', hairShade: '#4C1D95', hairStyle: 'gr_cassandra_seer', eyeColor: '#9333EA', accent: '#C084FC', aura: '#F3E8FF' },
    { id: 'penelope', name: '페넬로페', title: '지혜로운 왕비', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '한 올 한 올 베를 짜듯 차분하게 풀어 보자.', cheer: '서두르지 않아도 돼. 힌트를 보며 다시 엮어 보자!', victory: '지혜와 끈기가 만들어 낸 아름다운 승리야!', skin: '#FFF0DC', hair: '#0F766E', hairShade: '#115E59', hairStyle: 'gr_penelope_queen', eyeColor: '#0D9488', accent: '#2DD4BF', aura: '#CCFBF1' },
    { id: 'narcissus', name: '나르키소스', title: '수선화 소년', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '거울처럼 맑은 눈으로 숫자를 비춰 볼까?', cheer: '잠깐 숨 고르고 힌트를 보면 답이 선명해질 거야!', victory: '수선화처럼 화사하고 완벽한 실력이야!', skin: '#FFF2E6', hair: '#EAB308', hairShade: '#A16207', hairStyle: 'gr_narcissus_bloom', eyeColor: '#0284C7', accent: '#FEF08A', aura: '#FEF9C3' },
    { id: 'phaethon', name: '파에톤', title: '태양마차 소년', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '불타는 태양마차를 몰고 정답을 향해 질주하자!', cheer: '방향을 조금만 고치면 돼! 힌트 고삐를 잡아 봐!', victory: '태양처럼 뜨겁고 눈부신 질주였어!', skin: '#FFE4C4', hair: '#F97316', hairShade: '#C2410C', hairStyle: 'gr_phaethon_flare', eyeColor: '#EA580C', accent: '#FACC15', aura: '#FFEDD5' },
    { id: 'atalanta', name: '아탈란테', title: '숲의 주자', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '숲속 바람보다 빠르게 정답에 도착해 보이겠어!', cheer: '발걸음을 가다듬고 힌트를 보면 금방 따라잡아!', victory: '누구보다 빠르고 정확한 일등 도착이야!', skin: '#FDE2C4', hair: '#15803D', hairShade: '#14532D', hairStyle: 'gr_atalanta_runner', eyeColor: '#16A34A', accent: '#4ADE80', aura: '#DCFCE7' },
    { id: 'hippolyta', name: '히폴리테', title: '아마존 전사', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '아마존 전사의 기백으로 모든 관문을 돌파한다!', cheer: '전사는 실패에 흔들리지 않아! 힌트를 보고 다시 공격!', victory: '당당하고 멋지게 승리했어!', skin: '#F7D3B0', hair: '#DC2626', hairShade: '#991B1B', hairStyle: 'gr_hippolyta_amazon', eyeColor: '#B91C1C', accent: '#FACC15', aura: '#FEE2E2' },
    { id: 'jason', name: '이아손', title: '아르고호 선장', rarity: 'rare', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '황금 양털을 찾아 떠나는 아르고호의 모험을 시작하자!', cheer: '거친 파도도 이겨낼 수 있어! 힌트 나침반을 보자!', victory: '전설의 항해를 완성한 위대한 승리다!', skin: '#FDE2C4', hair: '#0284C7', hairShade: '#0369A1', hairStyle: 'gr_jason_captain', eyeColor: '#0369A1', accent: '#38BDF8', aura: '#E0F2FE' },
    { id: 'hector', name: '헥토르', title: '트로이 수호장군', rarity: 'rare', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '철벽같은 수호의 힘으로 모든 문제를 막아내겠다!', cheer: '방패를 단단히 고쳐 잡고 힌트를 살펴보자!', victory: '트로이를 지키는 최고의 장군다운 승리야!', skin: '#F4C79B', hair: '#78350F', hairShade: '#451A03', hairStyle: 'gr_hector_guardian', eyeColor: '#B45309', accent: '#EF4444', aura: '#FEE2E2' },
    { id: 'bellerophon', name: '벨레로폰', title: '페가수스 기사', rarity: 'rare', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '하늘을 나는 페가수스와 함께 단숨에 돌파하자!', cheer: '높이 날아오르면 전체가 보여! 힌트를 펼쳐 봐!', victory: '하늘을 가르는 눈부신 기사단의 승리야!', skin: '#FFF0DF', hair: '#E2E8F0', hairShade: '#94A3B8', hairStyle: 'gr_bellerophon_sky', eyeColor: '#0284C7', accent: '#38BDF8', aura: '#E0F2FE' },
    { id: 'ajax', name: '아이아스', title: '거대 방패 장군', rarity: 'rare', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '일곱 겹 방패처럼 묵직한 실력으로 밀어붙인다!', cheer: '끄떡없어! 힌트를 보고 다시 힘차게 돌파하자!', victory: '거대한 바위도 무너뜨리는 압도적인 승리야!', skin: '#EAB688', hair: '#1E293B', hairShade: '#0F172A', hairStyle: 'gr_ajax_titan', eyeColor: '#1E293B', accent: '#F59E0B', aura: '#FEF3C7' },
    { id: 'aeneas', name: '아이네이아스', title: '로마 건국 영웅', rarity: 'rare', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '새로운 시대를 여는 영웅의 길로 함께 나아가자!', cheer: '위대한 여정엔 시련이 따르는 법! 힌트를 보자!', victory: '역사에 남을 찬란한 승리를 거두었구나!', skin: '#F9D2AC', hair: '#991B1B', hairShade: '#450A0A', hairStyle: 'gr_aeneas_destiny', eyeColor: '#B91C1C', accent: '#FACC15', aura: '#FEF3C7' },
    { id: 'guanping', name: '관평', title: '청룡 소년장수', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '아버지 관우 장군님처럼 정정당당하게 승부하겠습니다!', cheer: '포기하지 않고 끝까지 도전하는 게 진짜 용기야!', victory: '해냈습니다! 청룡의 기운으로 승리했어요!', skin: '#F9D4B0', hair: '#1E293B', hairShade: '#0F172A', hairStyle: 'tk2_guanping_knot', eyeColor: '#0F766E', accent: '#10B981', aura: '#D1FAE5' },
    { id: 'zhoucang', name: '주창', title: '괴력 호위무사', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '천하장사 주창이 앞길을 뻥 뚫어 주겠다!', cheer: '으랏차차! 힘 한 번 더 내서 힌트를 열어 보자!', victory: '크하하! 역시 우리 대장님이 최고야!', skin: '#EAB688', hair: '#1E293B', hairShade: '#090D16', hairStyle: 'tk2_zhoucang_wild', eyeColor: '#B45309', accent: '#F59E0B', aura: '#FEF3C7' },
    { id: 'liaohua', name: '요화', title: '열혈 선봉장', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '앞장서서 길을 뚫을게! 나만 믿고 따라와!', cheer: '잠깐 멈춰서 힌트를 보면 돌파구가 보일 거야!', victory: '좋았어! 선봉대장 임무 완벽 성공!', skin: '#F4C79B', hair: '#78350F', hairShade: '#451A03', hairStyle: 'tk2_liaohua_band', eyeColor: '#B45309', accent: '#FACC15', aura: '#FEF3C7' },
    { id: 'masu', name: '마속', title: '책략가 참모', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '병법서에서 읽은 대로 계산하면 식은 죽 먹기지!', cheer: '기본 원칙부터 다시 확인해 보자! 힌트를 펼쳐 봐!', victory: '완벽한 이론과 실전의 조화였어!', skin: '#FFF0DF', hair: '#334155', hairShade: '#0F172A', hairStyle: 'tk2_masu_scholar', eyeColor: '#0284C7', accent: '#38BDF8', aura: '#E0F2FE' },
    { id: 'yanyan', name: '엄안', title: '노익장 명궁', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '백발이 성성해도 내 활시위는 녹슬지 않았네!', cheer: '허허, 급할 것 없네. 힌트를 보며 천천히 겨누어 보게!', victory: '훌륭하군! 젊은이 실력이 날로 느는구먼!', skin: '#F7D3B0', hair: '#F1F5F9', hairShade: '#CBD5E1', hairStyle: 'tk2_yanyan_white', eyeColor: '#92400E', accent: '#F59E0B', aura: '#FEF9C3' },
    { id: 'yuejin', name: '악진', title: '돌격 선봉장', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '누구보다 먼저 성벽에 깃발을 꽂아 보이겠다!', cheer: '다시 한 번 힘차게 돌격하자! 힌트가 길을 열어 줄 거야!', victory: '번개같은 돌파로 가장 먼저 승리했다!', skin: '#FBD7B2', hair: '#991B1B', hairShade: '#450A0A', hairStyle: 'tk2_yuejin_spike', eyeColor: '#DC2626', accent: '#EF4444', aura: '#FEE2E2' },
    { id: 'lidian', name: '이전', title: '학자 무장', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '무예와 학문을 함께 닦으면 못 풀 문제가 없소!', cheer: '차분하게 숫자의 뜻을 읽어 보면 답이 보일 거요.', victory: '지혜와 용기가 함께 빛난 멋진 승리였소!', skin: '#FFE4C4', hair: '#1E3A8A', hairShade: '#172554', hairStyle: 'tk2_lidian_neat', eyeColor: '#1D4ED8', accent: '#60A5FA', aura: '#DBEAFE' },
    { id: 'yujin', name: '우금', title: '군율의 장수', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '규칙과 순서를 정확히 지키면 반드시 승리한다!', cheer: '기본 규칙을 다시 점검하라! 힌트를 확인해 보자.', victory: '빈틈없는 계산과 규율로 거둔 승리다!', skin: '#F5CCA3', hair: '#475569', hairShade: '#1E293B', hairStyle: 'tk2_yujin_strict', eyeColor: '#334155', accent: '#94A3B8', aura: '#F1F5F9' },
    { id: 'lingtong', name: '능통', title: '쌍절곤 무장', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '바람을 가르는 쌍절곤처럼 경쾌하게 풀어 볼까?', cheer: '리듬을 타면 금방 풀려! 힌트를 보고 다시 휘둘러 보자!', victory: '짜릿한 연속 콤보! 완벽하게 해냈어!', skin: '#FFE2C6', hair: '#0F766E', hairShade: '#115E59', hairStyle: 'tk2_lingtong_tail', eyeColor: '#0D9488', accent: '#2DD4BF', aura: '#CCFBF1' },
    { id: 'chengpu', name: '정보', title: '오나라 원로장', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '수많은 전투를 겪은 경험으로 길을 안내해 주지!', cheer: '작은 실수는 병가지상사라네. 힌트를 보고 다시 해 보세!', victory: '역시 믿음직스러운 실력이군! 참 잘했네!', skin: '#F6C89F', hair: '#CBD5E1', hairShade: '#64748B', hairStyle: 'tk2_chengpu_elder', eyeColor: '#B45309', accent: '#F59E0B', aura: '#FEF3C7' },
    { id: 'xusheng', name: '서성', title: '강동 수비장', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '강동의 철벽 방어처럼 흔들림 없이 문제를 풀겠다!', cheer: '방어선을 굳건히 하고 힌트를 살피면 뚫리지 않아!', victory: '완벽한 수비와 반격으로 승리를 지켜냈어!', skin: '#FDE2C4', hair: '#B45309', hairShade: '#78350F', hairStyle: 'tk2_xusheng_guard', eyeColor: '#EA580C', accent: '#F97316', aura: '#FFEDD5' },
    { id: 'dingfeng', name: '정봉', title: '단검 명장', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '눈보라 속에서도 단검처럼 날카롭게 정답을 찌른다!', cheer: '결정적인 한 수를 노려 보자! 힌트를 확인해 봐!', victory: '군더더기 없는 깔끔한 한 방이었어!', skin: '#FFF0DD', hair: '#1E293B', hairShade: '#0F172A', hairStyle: 'tk2_dingfeng_short', eyeColor: '#0369A1', accent: '#38BDF8', aura: '#E0F2FE' },
    { id: 'gaoshun', name: '고순', title: '함진영 대장', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '함진영이 나서는 곳에 돌파하지 못할 성벽은 없다!', cheer: '대열을 정비하고 힌트를 보면 반드시 돌파할 수 있다!', victory: '함진영의 이름에 걸맞은 완벽한 돌파다!', skin: '#F3C69D', hair: '#312E81', hairShade: '#1E1B4B', hairStyle: 'tk2_gaoshun_iron', eyeColor: '#4F46E5', accent: '#818CF8', aura: '#E0E7FF' },
    { id: 'huaxiong', name: '화웅', title: '거한 무장', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '이 화웅의 묵직한 한 방을 견딜 몬스터는 없다!', cheer: '끄떡없다! 힌트를 보고 다시 힘껏 내리치자!', victory: '호쾌한 대승리다! 누구도 막을 수 없어!', skin: '#E5B084', hair: '#451A03', hairShade: '#270E02', hairStyle: 'tk2_huaxiong_mane', eyeColor: '#B91C1C', accent: '#EF4444', aura: '#FEE2E2' },
    { id: 'wenchou', name: '문추', title: '원소군 맹장', rarity: 'common', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '하북 최고의 맹장 문추가 정답을 쟁취하러 왔다!', cheer: '기세에서 밀리면 안 돼! 힌트를 보고 다시 밀어붙이자!', victory: '하북의 이름을 떨치는 통쾌한 승리다!', skin: '#F4C79B', hair: '#7F1D1D', hairShade: '#450A0A', hairStyle: 'tk2_wenchou_horn', eyeColor: '#DC2626', accent: '#F97316', aura: '#FFEDD5' },
    { id: 'weiyan', name: '위연', title: '촉한 맹장', rarity: 'rare', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '기습 작전으로 어떤 문제든 단숨에 제압해 주지!', cheer: '다른 각도에서 공격해 보자! 힌트를 열어 봐!', victory: '예상을 뛰어넘는 통쾌한 승리로군!', skin: '#F1C59B', hair: '#1E293B', hairShade: '#090D16', hairStyle: 'tk2_weiyan_wolf', eyeColor: '#DC2626', accent: '#EF4444', aura: '#FEE2E2' },
    { id: 'jiangwei', name: '강유', title: '제갈량 후계자', rarity: 'rare', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '승상님의 병법을 이어받아 완벽한 해답을 찾아내겠습니다!', cheer: '침착하게 수식을 분석하면 반드시 길이 열립니다!', victory: '지략과 무예가 어우러진 눈부신 승리입니다!', skin: '#FFF0DF', hair: '#0F766E', hairShade: '#115E59', hairStyle: 'tk2_jiangwei_sage', eyeColor: '#0284C7', accent: '#38BDF8', aura: '#E0F2FE' },
    { id: 'pangde', name: '방덕', title: '백마 결사대', rarity: 'rare', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '백마를 타고 끝까지 물러서지 않는 불굴의 각오로 나선다!', cheer: '결사대의 정신으로 다시 한 번 도전하자! 힌트를 보자!', victory: '끝까지 싸워 쟁취한 값진 승리다!', skin: '#F7D3B0', hair: '#E2E8F0', hairShade: '#94A3B8', hairStyle: 'tk2_pangde_white', eyeColor: '#1E293B', accent: '#FACC15', aura: '#FEF9C3' },
    { id: 'ganning', name: '감녕', title: '방울 쾌남장수', rarity: 'rare', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '딸랑딸랑! 내 방울 소리가 들리면 정답도 꼼짝 못 하지!', cheer: '하하, 걱정 마! 힌트 보고 화끈하게 다시 들이받자!', victory: '시원시원하게 한 방에 해결했어! 최고야!', skin: '#FBD7B2', hair: '#DC2626', hairShade: '#991B1B', hairStyle: 'tk2_ganning_bell', eyeColor: '#EA580C', accent: '#FACC15', aura: '#FEF08A' },
    { id: 'lumeng', name: '여몽', title: '지략가 무장', rarity: 'rare', unlockUnitId: null, unlockLabel: '보상 상자 · 별 조각 소환', quote: '날마다 성장하는 실력으로 모두를 깜짝 놀라게 해 주지!', cheer: '배움에는 끝이 없는 법! 힌트를 읽고 다시 도전하자!', victory: '괄목상대! 어제보다 훨씬 강해진 승리야!', skin: '#FFE4C4', hair: '#1E3A8A', hairShade: '#172554', hairStyle: 'tk2_lumeng_crest', eyeColor: '#2563EB', accent: '#38BDF8', aura: '#DBEAFE' }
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
    },
    {
      id: 'set_lubu',
      name: '여포 무쌍 패왕 세트',
      rarity: 'legendary',
      reward: { type: 'box', boxType: 'gold', amount: 1, label: '올림포스 황금상자 1개' },
      helmet: { id: 'helm_lubu', name: '황금 자금관' },
      outfit: { id: 'armor_lubu', name: '진홍 백화전포' },
      weapon: { id: 'weapon_lubu', name: '무쌍 방천화극', effect: 'halberd_wave', effectLabel: '무쌍 화극파' }
    },
    {
      id: 'set_guanyu',
      name: '관우 청룡 무신 세트',
      rarity: 'legendary',
      reward: { type: 'box', boxType: 'gold', amount: 1, label: '올림포스 황금상자 1개' },
      helmet: { id: 'helm_guanyu', name: '청룡 장수관' },
      outfit: { id: 'armor_guanyu', name: '녹금 비늘전포' },
      weapon: { id: 'weapon_guanyu', name: '청룡언월도', effect: 'dragon_slash', effectLabel: '청룡 승천참' }
    },
    {
      id: 'set_liubei',
      name: '유비 인덕 제왕 세트',
      rarity: 'legendary',
      reward: { type: 'box', boxType: 'gold', amount: 1, label: '올림포스 황금상자 1개' },
      helmet: { id: 'helm_liubei', name: '황금 제왕관' },
      outfit: { id: 'armor_liubei', name: '자금 황룡포' },
      weapon: { id: 'weapon_liubei', name: '자웅일대검', effect: 'royal_dragon', effectLabel: '황룡 성광검' }
    },
    {
      id: 'set_zhangfei',
      name: '장비 연인 맹장 세트',
      rarity: 'epic',
      reward: { type: 'shards', amount: 10, label: '별 조각 10개' },
      helmet: { id: 'helm_zhangfei', name: '흑철 사자투구' },
      outfit: { id: 'armor_zhangfei', name: '흑호 맹장갑' },
      weapon: { id: 'weapon_zhangfei', name: '장팔사모', effect: 'roar_quake', effectLabel: '장판파 포효파' }
    },
    {
      id: 'set_zhaoyun',
      name: '조운 상산 용장 세트',
      rarity: 'epic',
      reward: { type: 'shards', amount: 10, label: '별 조각 10개' },
      helmet: { id: 'helm_zhaoyun', name: '백은 날개투구' },
      outfit: { id: 'armor_zhaoyun', name: '백룡 은빛갑' },
      weapon: { id: 'weapon_zhaoyun', name: '용담창', effect: 'dragon_pierce', effectLabel: '백룡 연환찌르기' }
    },
    {
      id: 'set_huangzhong',
      name: '황충 백발 명궁 세트',
      rarity: 'rare',
      reward: { type: 'box', boxType: 'wood', amount: 1, label: '모험 나무상자 1개' },
      helmet: { id: 'helm_huangzhong', name: '황금 장수건' },
      outfit: { id: 'armor_huangzhong', name: '호피 명궁전포' },
      weapon: { id: 'weapon_huangzhong', name: '보조 황금궁', effect: 'meteor_arrow', effectLabel: '백보천양 유성시' }
    },
    {
      id: 'set_zhugeliang',
      name: '제갈량 와룡 책사 세트',
      rarity: 'legendary',
      reward: { type: 'box', boxType: 'gold', amount: 1, label: '올림포스 황금상자 1개' },
      helmet: { id: 'helm_zhugeliang', name: '와룡 윤건' },
      outfit: { id: 'armor_zhugeliang', name: '팔괘 학창의' },
      weapon: { id: 'weapon_zhugeliang', name: '백우선', effect: 'wind_gale', effectLabel: '동남풍 팔괘진' }
    },
    {
      id: 'set_caocao',
      name: '조조 난세 패웅 세트',
      rarity: 'legendary',
      reward: { type: 'box', boxType: 'gold', amount: 1, label: '올림포스 황금상자 1개' },
      helmet: { id: 'helm_caocao', name: '위왕 흑금관' },
      outfit: { id: 'armor_caocao', name: '패왕 자금포' },
      weapon: { id: 'weapon_caocao', name: '의천명검', effect: 'dark_sovereign', effectLabel: '패왕 흑룡검파' }
    },
    {
      id: 'set_xiahoudun',
      name: '하후돈 척안 맹장 세트',
      rarity: 'epic',
      reward: { type: 'shards', amount: 10, label: '별 조각 10개' },
      helmet: { id: 'helm_xiahoudun', name: '적랑 뿔투구' },
      outfit: { id: 'armor_xiahoudun', name: '흑철 늑대갑' },
      weapon: { id: 'weapon_xiahoudun', name: '기린아 대도', effect: 'wolf_cleave', effectLabel: '적랑 일섬참' }
    },
    {
      id: 'set_machao',
      name: '마초 서량 사자 세트',
      rarity: 'epic',
      reward: { type: 'shards', amount: 10, label: '별 조각 10개' },
      helmet: { id: 'helm_machao', name: '백사자 투구' },
      outfit: { id: 'armor_machao', name: '서량 은빛갑' },
      weapon: { id: 'weapon_machao', name: '황금 사자창', effect: 'lion_charge', effectLabel: '서량 은랑 돌격' }
    },
    {
      id: 'set_xuzhu',
      name: '허저 호치 대장군 세트',
      rarity: 'rare',
      reward: { type: 'box', boxType: 'wood', amount: 1, label: '모험 나무상자 1개' },
      helmet: { id: 'helm_xuzhu', name: '강철 호랑이띠' },
      outfit: { id: 'armor_xuzhu', name: '맹호 가죽갑' },
      weapon: { id: 'weapon_xuzhu', name: '파쇄 거대철퇴', effect: 'tiger_smash', effectLabel: '호치 대지분쇄' }
    },
    {
      id: 'set_zhouyu',
      name: '주유 적벽 화공 세트',
      rarity: 'epic',
      reward: { type: 'shards', amount: 10, label: '별 조각 10개' },
      helmet: { id: 'helm_zhouyu', name: '미주랑 금관' },
      outfit: { id: 'armor_zhouyu', name: '적벽 비단전포' },
      weapon: { id: 'weapon_zhouyu', name: '적벽 화염검', effect: 'crimson_fire', effectLabel: '적벽 대화공' }
    }
  ];

  // 빠른 조회용 플랫 아이템 맵 생성 (45종)
  const ITEMS = [];
  const ITEM_MAP = {};
  const SET_MAP = {};
  const HERO_MAP = {};

  /* 기존 그리스 신 4종 & 삼국지 주연 2종 영웅(epic) 등급으로 상향 */
  const HERO_RARITY_UPGRADE = {
    hermes: 'epic', hephaestus: 'epic', nike: 'epic', eros: 'epic',
    huangzhong: 'epic', xuzhu: 'epic'
  };
  HEROES.forEach(function (h) {
    if (HERO_RARITY_UPGRADE[h.id]) h.rarity = HERO_RARITY_UPGRADE[h.id];
  });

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

  /* 단독 푸드 무기 20종 (세트 없음) */
  const STANDALONE_WEAPONS = [
    { id: 'weapon_food_baguette',   name: '바삭한 바게트 대검',     rarity: 'common',    effect: 'food_crumb',    effectLabel: '바삭 부스러기 타격' },
    { id: 'weapon_food_lollipop',   name: '무지개 롤리팝 해머',     rarity: 'common',    effect: 'food_sweet',    effectLabel: '달콤 소용돌이' },
    { id: 'weapon_food_carrot',     name: '왕당근 찌르기 창',       rarity: 'common',    effect: 'food_pierce',   effectLabel: '당근 돌격' },
    { id: 'weapon_food_corn',       name: '알알이 옥수수 방망이',   rarity: 'common',    effect: 'food_pop',      effectLabel: '팝콘 폭발' },
    { id: 'weapon_food_greenonion', name: '싱싱 대파 검',           rarity: 'common',    effect: 'food_slash',    effectLabel: '알싸한 대파 베기' },
    { id: 'weapon_food_icecream',   name: '트리플 아이스크림 지팡이', rarity: 'rare',    effect: 'food_freeze',   effectLabel: '아이스 스쿱 발사' },
    { id: 'weapon_food_skewers',    name: '왕꼬치 삼지창',          rarity: 'rare',      effect: 'food_skewer',   effectLabel: '꼬치 연환찌르기' },
    { id: 'weapon_food_donut',      name: '딸기 도넛 완드',         rarity: 'rare',      effect: 'food_donut',    effectLabel: '도넛 링 날리기' },
    { id: 'weapon_food_banana',     name: '황금 바나나 부메랑검',   rarity: 'rare',      effect: 'food_banana',   effectLabel: '바나나 커브 베기' },
    { id: 'weapon_food_drumstick',  name: '왕닭다리 철퇴',          rarity: 'rare',      effect: 'food_meat',     effectLabel: '고기 파워 강타' },
    { id: 'weapon_food_pizza',      name: '페퍼로니 피자 도끼',     rarity: 'epic',      effect: 'food_pizza',    effectLabel: '치즈 피자 회전참' },
    { id: 'weapon_food_watermelon', name: '시원한 수박 반달도끼',   rarity: 'epic',      effect: 'food_melon',    effectLabel: '수박씨 연사' },
    { id: 'weapon_food_hotdog',     name: '메가 핫도그 창',         rarity: 'epic',      effect: 'food_sauce',    effectLabel: '케첩·머스타드 빔' },
    { id: 'weapon_food_tteokbokki', name: '불꽃 떡볶이 화염검',     rarity: 'epic',      effect: 'food_spicy',    effectLabel: '매운 불꽃 폭발' },
    { id: 'weapon_food_pineapple',  name: '파인애플 스파이크 철퇴', rarity: 'epic',      effect: 'food_tropic',   effectLabel: '파인애플 충격파' },
    { id: 'weapon_food_tanghulu',   name: '왕딸기 탕후루 창',       rarity: 'legendary', effect: 'food_tanghulu', effectLabel: '유리알 설탕 섬광' },
    { id: 'weapon_food_choco',      name: '황금 초콜릿 대검',       rarity: 'legendary', effect: 'food_choco',    effectLabel: '카카오 번개' },
    { id: 'weapon_food_cake',       name: '생크림 딸기케이크 봉',   rarity: 'legendary', effect: 'food_cream',    effectLabel: '생크림 무지개 폭풍' },
    { id: 'weapon_food_ramen',      name: '황금 라면 회오리 봉',     rarity: 'legendary', effect: 'food_noodle',   effectLabel: '면발 회오리 폭풍' },
    { id: 'weapon_food_burger',     name: '슈퍼 더블버거 해머',     rarity: 'legendary', effect: 'food_burger',   effectLabel: '메가 버거 대지분쇄' }
  ];

  STANDALONE_WEAPONS.forEach(function (src) {
    const item = {
      id: src.id,
      name: src.name,
      slot: 'weapon',
      slotLabel: '무기',
      setId: null,
      setName: '스페셜 푸드 무기',
      rarity: src.rarity,
      effect: src.effect,
      effectLabel: src.effectLabel
    };
    ITEMS.push(item);
    ITEM_MAP[item.id] = item;
  });

  /* 단독 공룡·동물 후드 투구 20종 */
  const STANDALONE_HELMETS = [
    { id: 'helm_dino_tyranno',      name: '티라노 공룡 탈',         rarity: 'legendary' },
    { id: 'helm_dino_spino',        name: '스피노 돛단배 탈',       rarity: 'legendary' },
    { id: 'helm_dino_triceratops',  name: '트리케라 3뿔 탈',        rarity: 'epic' },
    { id: 'helm_dino_stegosaurus',  name: '스테고 골판 탈',         rarity: 'rare' },
    { id: 'helm_dino_pteranodon',   name: '프테라 익룡 탈',         rarity: 'rare' },
    { id: 'helm_dino_ankylosaurus', name: '안킬로 철갑 탈',         rarity: 'rare' },
    { id: 'helm_dino_parasauro',    name: '파라사우롤 나팔 탈',     rarity: 'common' },
    { id: 'helm_dino_brachio',      name: '브라키오 목긴 탈',       rarity: 'common' },
    { id: 'helm_animal_whitetiger', name: '백호 왕관 후드',         rarity: 'legendary' },
    { id: 'helm_animal_stag',       name: '황금 수사슴 후드',       rarity: 'legendary' },
    { id: 'helm_animal_shark',      name: '아기 상어 후드',         rarity: 'epic' },
    { id: 'helm_animal_octopus',    name: '빨간 문어 빨판 후드',    rarity: 'epic' },
    { id: 'helm_animal_fox',        name: '불여우 구미호 후드',     rarity: 'epic' },
    { id: 'helm_animal_panda',      name: '대왕 판다 후드',         rarity: 'rare' },
    { id: 'helm_animal_elephant',   name: '코끼리 왕귀 후드',       rarity: 'rare' },
    { id: 'helm_animal_parrot',     name: '열대 왕부리 앵무 후드',  rarity: 'rare' },
    { id: 'helm_animal_frog',       name: '왕눈이 개구리 후드',     rarity: 'common' },
    { id: 'helm_animal_rabbit',     name: '하얀 토끼 접힌귀 후드',  rarity: 'common' },
    { id: 'helm_animal_bee',        name: '꿀벌 더듬이 후드',       rarity: 'common' },
    { id: 'helm_animal_penguin',    name: '황제 펭귄 후드',         rarity: 'common' }
  ];

  STANDALONE_HELMETS.forEach(function (src) {
    const item = {
      id: src.id,
      name: src.name,
      slot: 'helmet',
      slotLabel: '투구',
      setId: null,
      setName: '공룡·동물 후드 컬렉션',
      rarity: src.rarity,
      effect: null,
      effectLabel: null
    };
    ITEMS.push(item);
    ITEM_MAP[item.id] = item;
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
