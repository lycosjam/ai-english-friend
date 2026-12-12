/* =========================================================
   js/marvel-data.js · 마블 히어로 12인 테마 확장 데이터 (영화 기준 · 울버린 포함)
   - 기존 js/myth-data.js 를 수정하지 않고 MythRPG.data 에 안전하게 병합
   - 12 영웅 + 12 세트 (전설 4 · 영웅 5 · 희귀 3) + 36 장비 (투구 12 · 의상 12 · 무기 12)
   - 꾸미기 가게 '영웅세트 → 마블' 탭과 자동 연동 (theme: 'marvel', heroId 매핑)
   ========================================================= */
(function (global) {
  'use strict';
  const MythRPG = (global.MythRPG = global.MythRPG || {});
  const data = MythRPG.data;
  if (!data || !Array.isArray(data.HEROES) || !Array.isArray(data.SETS)) return;

  const MARVEL_HEROES = [
    {
      id: 'mv_ironman',
      name: '아이언맨',
      title: '천재 아머 히어로',
      theme: 'marvel',
      rarity: 'legendary',
      unlockUnitId: null,
      unlockLabel: '꾸미기 가게 · 보상 상자',
      quote: '자비스, 오늘 수학 미션 분석 완료! 바로 출격하자!',
      cheer: '천재도 실험하면서 배우는 거야! 다시 계산해 보자!',
      victory: '완벽한 계산! 역시 아이언맨급 두뇌야!',
      skin: '#F8D4B4',
      hair: '#1E293B',
      hairShade: '#0F172A',
      hairStyle: 'mv_ironman_hair',
      eyeColor: '#38BDF8',
      accent: '#38BDF8',
      aura: '#FEE2E2'
    },
    {
      id: 'mv_spiderman',
      name: '스파이더맨',
      title: '친절한 이웃 히어로',
      theme: 'marvel',
      rarity: 'legendary',
      unlockUnitId: null,
      unlockLabel: '꾸미기 가게 · 보상 상자',
      quote: '스파이더 센스 발동! 정답이 어디 있는지 느껴져!',
      cheer: '거미줄처럼 차근차근 연결하면 금방 풀려!',
      victory: '야호! 도시를 지키는 최고의 수학 히어로야!',
      skin: '#FFE0BD',
      hair: '#78350F',
      hairShade: '#451A03',
      hairStyle: 'mv_spiderman_hair',
      eyeColor: '#92400E',
      accent: '#EF4444',
      aura: '#DBEAFE'
    },
    {
      id: 'mv_thor',
      name: '토르',
      title: '아스가르드 천둥신',
      theme: 'marvel',
      rarity: 'legendary',
      unlockUnitId: null,
      unlockLabel: '꾸미기 가게 · 보상 상자',
      quote: '묠니르의 천둥과 함께 어떤 문제도 단숨에 깨뜨리겠다!',
      cheer: '아스가르드 전사는 절대 포기하지 않는다! 다시 도전!',
      victory: '하하하! 천둥처럼 짜릿하고 위대한 승리다!',
      skin: '#FDE2C4',
      hair: '#FACC15',
      hairShade: '#CA8A04',
      hairStyle: 'mv_thor_hair',
      eyeColor: '#0284C7',
      accent: '#38BDF8',
      aura: '#E0F2FE'
    },
    {
      id: 'mv_thanos',
      name: '타노스',
      title: '우주의 타이탄',
      theme: 'marvel',
      rarity: 'legendary',
      unlockUnitId: null,
      unlockLabel: '꾸미기 가게 · 보상 상자',
      quote: '여섯 보석의 힘으로 모든 숫자의 균형을 맞춰 보이겠다.',
      cheer: '우주의 법칙은 정확해야 하는 법. 다시 생각해 보거라.',
      victory: '완벽한 균형이다! 손가락 한 번에 모두 해결했군!',
      skin: '#A855F7',
      hair: '#7E22CE',
      hairShade: '#581C87',
      hairStyle: 'mv_thanos_hair',
      eyeColor: '#FACC15',
      accent: '#FACC15',
      aura: '#F3E8FF'
    },
    {
      id: 'mv_captain_america',
      name: '캡틴 아메리카',
      title: '어벤져스 리더',
      theme: 'marvel',
      rarity: 'epic',
      unlockUnitId: null,
      unlockLabel: '꾸미기 가게 · 보상 상자',
      quote: '어벤져스, 어셈블! 끝까지 집중해서 정면 돌파하자!',
      cheer: '난 하루 종일이라도 할 수 있어! 다시 한 번 해 보자!',
      victory: '훌륭한 팀워크야! 진정한 리더다운 승리였어!',
      skin: '#FFE2C6',
      hair: '#EAB308',
      hairShade: '#A16207',
      hairStyle: 'mv_captain_hair',
      eyeColor: '#2563EB',
      accent: '#3B82F6',
      aura: '#DBEAFE'
    },
    {
      id: 'mv_hulk',
      name: '헐크',
      title: '감마 파워 거인',
      theme: 'marvel',
      rarity: 'epic',
      unlockUnitId: null,
      unlockLabel: '꾸미기 가게 · 보상 상자',
      quote: '헐크 스매시! 어려운 바위 문제도 한 방에 부순다!',
      cheer: '헐크 화 안 났어! 숨 크게 쉬고 다시 쿵!',
      victory: '으아아! 헐크가 제일 세다! 최고야!',
      skin: '#4ADE80',
      hair: '#14532D',
      hairShade: '#052E16',
      hairStyle: 'mv_hulk_hair',
      eyeColor: '#15803D',
      accent: '#22C55E',
      aura: '#DCFCE7'
    },
    {
      id: 'mv_dr_strange',
      name: '닥터 스트레인지',
      title: '시공간의 마법사',
      theme: 'marvel',
      rarity: 'epic',
      unlockUnitId: null,
      unlockLabel: '꾸미기 가게 · 보상 상자',
      quote: '1,400만 가지 경우의 수 중 단 하나의 정답을 찾아내지.',
      cheer: '시간을 되돌려 다시 살펴보자. 답은 이미 눈앞에 있어.',
      victory: '훌륭해! 마법진처럼 완벽하게 맞아떨어졌군!',
      skin: '#FDE2C4',
      hair: '#1E293B',
      hairShade: '#94A3B8',
      hairStyle: 'mv_strange_hair',
      eyeColor: '#0284C7',
      accent: '#F97316',
      aura: '#FFEDD5'
    },
    {
      id: 'mv_wolverine',
      name: '울버린',
      title: '아다만티움 전사',
      theme: 'marvel',
      rarity: 'epic',
      unlockUnitId: null,
      unlockLabel: '꾸미기 가게 · 보상 상자',
      quote: '짜칵! 아다만티움 클로로 어려운 문제도 단숨에 베어 주지!',
      cheer: '이 정도 상처쯤이야 금방 회복돼! 다시 덤벼!',
      victory: '깔끔하게 끝냈군! 역시 최고야!',
      skin: '#F4C79B',
      hair: '#0F172A',
      hairShade: '#1E293B',
      hairStyle: 'mv_wolverine_hair',
      eyeColor: '#B45309',
      accent: '#FACC15',
      aura: '#FEF9C3'
    },
    {
      id: 'mv_scarlet_witch',
      name: '스칼렛 위치',
      title: '카오스 마법 히어로',
      theme: 'marvel',
      rarity: 'epic',
      unlockUnitId: null,
      unlockLabel: '꾸미기 가게 · 보상 상자',
      quote: '붉은 카오스 매직으로 숫자의 비밀을 환하게 열어 볼까?',
      cheer: '괜찮아, 마법은 집중하면 더 강해져. 다시 해 보자!',
      victory: '눈부시게 완벽한 마법이야! 정말 잘했어!',
      skin: '#FFF0E2',
      hair: '#9A3412',
      hairShade: '#7C2D12',
      hairStyle: 'mv_scarlet_hair',
      eyeColor: '#DC2626',
      accent: '#EF4444',
      aura: '#FEE2E2'
    },
    {
      id: 'mv_black_panther',
      name: '블랙 팬서',
      title: '와칸다의 수호왕',
      theme: 'marvel',
      rarity: 'rare',
      unlockUnitId: null,
      unlockLabel: '꾸미기 가게 · 보상 상자',
      quote: '와칸다 포에버! 날렵하고 정확하게 정답을 꿰뚫자!',
      cheer: '흔들리지 않는 집중력이 진짜 힘이야. 다시 시도해 보자.',
      victory: '와칸다의 지혜와 용기가 빛난 멋진 승리다!',
      skin: '#8D5524',
      hair: '#0F172A',
      hairShade: '#1E293B',
      hairStyle: 'mv_panther_hair',
      eyeColor: '#7C3AED',
      accent: '#A855F7',
      aura: '#F3E8FF'
    },
    {
      id: 'mv_hawkeye',
      name: '호크아이',
      title: '백발백중 명사수',
      theme: 'marvel',
      rarity: 'rare',
      unlockUnitId: null,
      unlockLabel: '꾸미기 가게 · 보상 상자',
      quote: '한 발도 빗나가지 않아! 정답 과녁을 정확히 조준하자!',
      cheer: '바람 방향만 다시 잡으면 돼! 한 번 더 쏴 보자!',
      victory: '정중앙 명중! 역시 최고의 명사수야!',
      skin: '#FBD7B2',
      hair: '#78350F',
      hairShade: '#451A03',
      hairStyle: 'mv_hawkeye_hair',
      eyeColor: '#475569',
      accent: '#A855F7',
      aura: '#EDE9FE'
    },
    {
      id: 'mv_venom',
      name: '베놈',
      title: '심비오트 다크 히어로',
      theme: 'marvel',
      rarity: 'rare',
      unlockUnitId: null,
      unlockLabel: '꾸미기 가게 · 보상 상자',
      quote: '우리는 베놈이다! 어떤 몬스터도 한입에 꿀꺽해 주지!',
      cheer: '크르르... 포기하지 마라! 우리 함께 다시 간다!',
      victory: '크하하! 우리가 해냈다! 최고의 콤비야!',
      skin: '#F5CCA3',
      hair: '#334155',
      hairShade: '#0F172A',
      hairStyle: 'mv_venom_hair',
      eyeColor: '#1E293B',
      accent: '#F8FAFC',
      aura: '#E2E8F0'
    }
  ];

  const MARVEL_SETS = [
    {
      id: 'set_mv_ironman',
      name: '아이언맨 마크 아머 세트',
      theme: 'marvel',
      heroId: 'mv_ironman',
      rarity: 'legendary',
      reward: { type: 'box', boxType: 'gold', amount: 1, label: '올림포스 황금상자 1개' },
      helmet: { id: 'helm_mv_ironman', name: '마크 아머 헬멧' },
      outfit: { id: 'armor_mv_ironman', name: '아크 리액터 아머' },
      weapon: { id: 'weapon_mv_ironman', name: '리펄서 건틀릿', effect: 'mv_repulsor', effectLabel: '아크 리펄서 빔' }
    },
    {
      id: 'set_mv_spiderman',
      name: '스파이더맨 웹 히어로 세트',
      theme: 'marvel',
      heroId: 'mv_spiderman',
      rarity: 'legendary',
      reward: { type: 'box', boxType: 'gold', amount: 1, label: '올림포스 황금상자 1개' },
      helmet: { id: 'helm_mv_spiderman', name: '스파이더 풀마스크' },
      outfit: { id: 'armor_mv_spiderman', name: '스파이더 클래식 슈트' },
      weapon: { id: 'weapon_mv_spiderman', name: '듀얼 웹 슈터', effect: 'mv_web', effectLabel: '거미줄 웹 스윙' }
    },
    {
      id: 'set_mv_thor',
      name: '토르 천둥군주 세트',
      theme: 'marvel',
      heroId: 'mv_thor',
      rarity: 'legendary',
      reward: { type: 'box', boxType: 'gold', amount: 1, label: '올림포스 황금상자 1개' },
      helmet: { id: 'helm_mv_thor', name: '아스가르드 날개 투구' },
      outfit: { id: 'armor_mv_thor', name: '천둥신 붉은 망토갑' },
      weapon: { id: 'weapon_mv_thor', name: '천둥 망치 묠니르', effect: 'mv_mjolnir', effectLabel: '묠니르 낙뢰강타' }
    },
    {
      id: 'set_mv_thanos',
      name: '타노스 인피니티 세트',
      theme: 'marvel',
      heroId: 'mv_thanos',
      rarity: 'legendary',
      reward: { type: 'box', boxType: 'gold', amount: 1, label: '올림포스 황금상자 1개' },
      helmet: { id: 'helm_mv_thanos', name: '타이탄 황금 투구' },
      outfit: { id: 'armor_mv_thanos', name: '우주 패왕 황금갑' },
      weapon: { id: 'weapon_mv_thanos', name: '인피니티 건틀릿', effect: 'mv_infinity', effectLabel: '6보석 스냅파동' }
    },
    {
      id: 'set_mv_captain_america',
      name: '캡틴 아메리카 수호 세트',
      theme: 'marvel',
      heroId: 'mv_captain_america',
      rarity: 'epic',
      reward: { type: 'shards', amount: 10, label: '별 조각 10개' },
      helmet: { id: 'helm_mv_captain_america', name: '캡틴 A 전술 헬멧' },
      outfit: { id: 'armor_mv_captain_america', name: '성조기 전술 슈트' },
      weapon: { id: 'weapon_mv_captain_america', name: '비브라늄 원형 방패', effect: 'mv_shield', effectLabel: '비브라늄 방패투척' }
    },
    {
      id: 'set_mv_hulk',
      name: '헐크 감마 스매시 세트',
      theme: 'marvel',
      heroId: 'mv_hulk',
      rarity: 'epic',
      reward: { type: 'shards', amount: 10, label: '별 조각 10개' },
      helmet: { id: 'helm_mv_hulk', name: '글래디에이터 감마 투구' },
      outfit: { id: 'armor_mv_hulk', name: '감마 파워 아머슈트' },
      weapon: { id: 'weapon_mv_hulk', name: '거대 감마 주먹', effect: 'mv_gamma', effectLabel: '감마 대지분쇄' }
    },
    {
      id: 'set_mv_dr_strange',
      name: '닥터 스트레인지 마법 세트',
      theme: 'marvel',
      heroId: 'mv_dr_strange',
      rarity: 'epic',
      reward: { type: 'shards', amount: 10, label: '별 조각 10개' },
      helmet: { id: 'helm_mv_dr_strange', name: '미스틱 룬 서클릿' },
      outfit: { id: 'armor_mv_dr_strange', name: '공중부양 붉은 망토' },
      weapon: { id: 'weapon_mv_dr_strange', name: '엘드리치 마법진', effect: 'mv_eldritch', effectLabel: '시공간 마법진' }
    },
    {
      id: 'set_mv_wolverine',
      name: '울버린 아다만티움 세트',
      theme: 'marvel',
      heroId: 'mv_wolverine',
      rarity: 'epic',
      reward: { type: 'shards', amount: 10, label: '별 조각 10개' },
      helmet: { id: 'helm_mv_wolverine', name: '울버린 날개 마스크' },
      outfit: { id: 'armor_mv_wolverine', name: '옐로 타이거 X슈트' },
      weapon: { id: 'weapon_mv_wolverine', name: '아다만티움 삼중 클로', effect: 'mv_claw', effectLabel: '아다만티움 X참격' }
    },
    {
      id: 'set_mv_scarlet_witch',
      name: '스칼렛 위치 카오스 세트',
      theme: 'marvel',
      heroId: 'mv_scarlet_witch',
      rarity: 'epic',
      reward: { type: 'shards', amount: 10, label: '별 조각 10개' },
      helmet: { id: 'helm_mv_scarlet_witch', name: '스칼렛 붉은 티아라' },
      outfit: { id: 'armor_mv_scarlet_witch', name: '진홍 카오스 코트' },
      weapon: { id: 'weapon_mv_scarlet_witch', name: '카오스 매직 오브', effect: 'mv_chaos', effectLabel: '카오스 마법폭발' }
    },
    {
      id: 'set_mv_black_panther',
      name: '블랙 팬서 와칸다 세트',
      theme: 'marvel',
      heroId: 'mv_black_panther',
      rarity: 'rare',
      reward: { type: 'box', boxType: 'wood', amount: 1, label: '모험 나무상자 1개' },
      helmet: { id: 'helm_mv_black_panther', name: '흑표범 비브라늄 마스크' },
      outfit: { id: 'armor_mv_black_panther', name: '와칸다 키네틱 슈트' },
      weapon: { id: 'weapon_mv_black_panther', name: '비브라늄 클로', effect: 'mv_kinetic', effectLabel: '보라 키네틱 충격' }
    },
    {
      id: 'set_mv_hawkeye',
      name: '호크아이 명사수 세트',
      theme: 'marvel',
      heroId: 'mv_hawkeye',
      rarity: 'rare',
      reward: { type: 'box', boxType: 'wood', amount: 1, label: '모험 나무상자 1개' },
      helmet: { id: 'helm_mv_hawkeye', name: '호크 전술 고글바이저' },
      outfit: { id: 'armor_mv_hawkeye', name: '퍼플 택티컬 슈트' },
      weapon: { id: 'weapon_mv_hawkeye', name: '컴파운드 테크 활', effect: 'mv_trick_arrow', effectLabel: '트릭 애로우 사격' }
    },
    {
      id: 'set_mv_venom',
      name: '베놈 심비오트 세트',
      theme: 'marvel',
      heroId: 'mv_venom',
      rarity: 'rare',
      reward: { type: 'box', boxType: 'wood', amount: 1, label: '모험 나무상자 1개' },
      helmet: { id: 'helm_mv_venom', name: '심비오트 베놈 마스크' },
      outfit: { id: 'armor_mv_venom', name: '블랙 심비오트 슈트' },
      weapon: { id: 'weapon_mv_venom', name: '심비오트 촉수 클로', effect: 'mv_symbiote', effectLabel: '심비오트 촉수강타' }
    }
  ];

  MARVEL_HEROES.forEach(function (h) {
    if (!data.HERO_MAP[h.id]) {
      data.HEROES.push(h);
      data.HERO_MAP[h.id] = h;
    }
  });

  MARVEL_SETS.forEach(function (set) {
    if (data.SET_MAP[set.id]) return;
    data.SETS.push(set);
    data.SET_MAP[set.id] = set;
    ['helmet', 'outfit', 'weapon'].forEach(function (slot) {
      const src = set[slot];
      if (!src || data.ITEM_MAP[src.id]) return;
      const item = {
        id: src.id,
        name: src.name,
        slot: slot,
        slotLabel: slot === 'helmet' ? '투구' : slot === 'outfit' ? '의상' : '무기',
        setId: set.id,
        setName: set.name,
        theme: 'marvel',
        rarity: set.rarity,
        effect: src.effect || null,
        effectLabel: src.effectLabel || null
      };
      data.ITEMS.push(item);
      data.ITEM_MAP[item.id] = item;
    });
  });

  data.MARVEL_HERO_IDS = MARVEL_HEROES.map(function (h) { return h.id; });
  data.MARVEL_SET_IDS = MARVEL_SETS.map(function (s) { return s.id; });
})(window);
