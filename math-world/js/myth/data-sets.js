/* =========================================================
   js/myth/data-sets.js · 영웅 세트 + 단독 무기 + 단독 투구 데이터 정의
   ========================================================= */
(function (global) {
  'use strict';
  const MythRPG = (global.MythRPG = global.MythRPG || {});
  MythRPG._dataParts = MythRPG._dataParts || {};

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

  MythRPG._dataParts.sets = {
    SETS: SETS,
    STANDALONE_WEAPONS: STANDALONE_WEAPONS,
    STANDALONE_HELMETS: STANDALONE_HELMETS
  };
})(window);
