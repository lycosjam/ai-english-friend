/* =========================================================
   js/pet-care/pet-dialogues.js · 27종 3D 포켓몬 + 폴백 성격별 말풍선 대사
   - pet-care-ui.js 직전 로드 (Classic Script IIFE)
   - WorldApp.petDialogues = { POKEMON_3D_IDS, POKEMON_DIALOGUES, GOLDEN_BERRY_LINES, EXTRA_PET_LINES, getPokemonDialogue }
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

  const POKEMON_3D_IDS = new Set([
    25, 26, 656, 657, 658, 4, 5, 6, 447, 448, 813, 814, 815, 132,
    1, 2, 3, 7, 8, 9, 92, 93, 94, 133, 134, 446, 143
  ]);

  const POKEMON_DIALOGUES = {
    25: {
      greet: '피카! 놀러 왔어?',
      pet: '피카피카~ 간지러워!',
      feed: '피카! 달콤해!',
      hungry: '피카… 배고파요'
    },
    26: {
      greet: '라이! 오늘도 파이팅!',
      pet: '찌릿! 기분 최고야!',
      feed: '와작! 힘이 솟아!',
      hungry: '배에서 꼬르륵 소리 나'
    },
    656: {
      greet: '케로! 거품 만져볼래?',
      pet: '케로~ 몽글몽글 좋아!',
      feed: '꿀꺽! 진짜 맛있어!',
      hungry: '케로… 열매 먹고파'
    },
    657: {
      greet: '수련할 준비됐어!',
      pet: '헤헤, 칭찬 고마워!',
      feed: '든든해! 더 빨라질래!',
      hungry: '힘이 빠져… 간식 줘!'
    },
    658: {
      greet: '물수리검 준비 완료!',
      pet: '너랑 있으면 든든해.',
      feed: '최고의 맛이야. 고마워!',
      hungry: '잠시 보급이 필요해…'
    },
    4: {
      greet: '파이! 꼬리 불꽃 봐!',
      pet: '따뜻하지? 더 만져줘!',
      feed: '냠냠! 불꽃이 커졌어!',
      hungry: '불꽃이 작아져… 배고파'
    },
    5: {
      greet: '오늘 던전 가자!',
      pet: '으쓱! 기분 좋은데?',
      feed: '꿀맛! 열정이 타올라!',
      hungry: '배고파서 힘이 안 나!'
    },
    6: {
      greet: '내 날개에 맡겨!',
      pet: '하하, 역시 네 손길이 좋아!',
      feed: '크앙! 완벽한 한 끼야!',
      hungry: '날기 전에 열매 좀 줘!'
    },
    447: {
      greet: '파동이 느껴져!',
      pet: '와! 마음이 따뜻해져!',
      feed: '우적우적! 힘이 난다!',
      hungry: '배고파… 파동이 약해'
    },
    448: {
      greet: '네 마음이 다 전해져.',
      pet: '고마워, 최고의 파트너야.',
      feed: '정말 맛있군. 힘내자!',
      hungry: '조금 쉬면서 먹고 싶어.'
    },
    813: {
      greet: '깡총! 같이 뛰자!',
      pet: '히히! 발바닥 간지러워!',
      feed: '아삭아삭! 신난다!',
      hungry: '뛸 힘이 없어… 배고파!'
    },
    814: {
      greet: '멋지게 한 골 넣을까?',
      pet: '흥, 싫지는 않아!',
      feed: '음, 꽤 맛있는데?',
      hungry: '슬슬 배고픈데…'
    },
    815: {
      greet: '불꽃 슛 갈 준비 끝!',
      pet: '최고의 응원 고마워!',
      feed: '완벽해! 경기 가자!',
      hungry: '하프타임 간식 타임이야!'
    },
    132: {
      greet: '몽~ 말랑말랑해?',
      pet: '몰랑몰랑~ 기분 좋아!',
      feed: '꿀꺽! 달콤한 맛이야!',
      hungry: '납작해졌어… 열매 줘…'
    },
    1: {
      greet: '씨앗! 햇볕 쬐기 딱 좋아!',
      pet: '헤헤~ 덩굴이 간지러워!',
      feed: '아삭! 씨앗이 쑥쑥 자라!',
      hungry: '시들시들… 열매 먹고파!'
    },
    2: {
      greet: '꽃봉오리가 근질거려!',
      pet: '좋아! 향기가 퍼지는 걸?',
      feed: '와작! 꽃 필 힘이 솟아!',
      hungry: '영양이 부족해… 간식 줘!'
    },
    3: {
      greet: '거대한 꽃처럼 든든하게!',
      pet: '허허, 기분 좋은 손길이군!',
      feed: '꿀맛이야! 숲의 기운이 가득!',
      hungry: '햇볕만으론 부족해… 열매 줘!'
    },
    7: {
      greet: '꼬북! 물놀이 갈래?',
      pet: '꼬부~ 등껍질 반짝반짝!',
      feed: '냠냠! 물대포 힘 충전!',
      hungry: '꼬북… 배가 고파요!'
    },
    8: {
      greet: '어니! 꼬리 털 멋지지?',
      pet: '흐흥~ 귀 만져주면 좋아!',
      feed: '꿀꺽! 헤엄칠 힘 100%!',
      hungry: '물속은 배가 금방 고파…'
    },
    9: {
      greet: '트윈 물대포 준비 완료!',
      pet: '하하! 역시 최고의 파트너야!',
      feed: '크으! 완벽한 보급이야!',
      hungry: '포탄 채우려면 열매가 필요해!'
    },
    92: {
      greet: '히히히~ 깜짝 놀랐지?',
      pet: '보글보글~ 손이 통과할걸?',
      feed: '호록! 달콤한 기운이야!',
      hungry: '가스가 옅어져… 열매 줘~'
    },
    93: {
      greet: '크크크! 장난칠 시간!',
      pet: '우와~ 안 무서워하다니 대단해!',
      feed: '꿀꺽! 더 신나게 떠다닐래!',
      hungry: '손에 힘이 없어… 간식 줘!'
    },
    94: {
      greet: '팬텀 등장! 같이 놀자~',
      pet: '키득키득! 기분 최고인데?',
      feed: '와구와구! 그림자가 춤춰!',
      hungry: '배고프면 장난도 못 쳐…'
    },
    133: {
      greet: '브이! 오늘 뭐 하고 놀까?',
      pet: '브이~ 목털이 보들보들하지?',
      feed: '냠냠! 꼬리가 살랑살랑!',
      hungry: '브이… 배에서 소리 나요'
    },
    134: {
      greet: '샤아~ 맑은 물처럼 상쾌해!',
      pet: '시원하고 포근한 손길이야~',
      feed: '촉촉하고 달콤해! 고마워!',
      hungry: '목도 마르고 배도 고파…'
    },
    446: {
      greet: '먹고! 맛있는 거 있어?',
      pet: '히히~ 배 문질러 주면 좋아!',
      feed: '우적우적! 하나 더 먹을래!',
      hungry: '꼬르륵! 열매 얼른 줘요!'
    },
    143: {
      greet: '으음… 안녕… 잘 잤어?',
      pet: '흐아암~ 포근해서 잠이 와…',
      feed: '우물우물! 세상에서 제일 행복해!',
      hungry: '배고파서 눈이 번쩍 뜨였어…'
    },
    default: {
      greet: '안녕! 같이 모험하자!',
      pet: '히히, 정말 기분 좋아!',
      feed: '냠냠! 힘이 불끈 나!',
      hungry: '꼬르륵… 열매 먹고파!'
    }
  };

  const GOLDEN_BERRY_LINES = [
    '우와! 반짝반짝 황금 열매야!',
    '최고의 별미야! 친밀도 쑥쑥!'
  ];

  const EXTRA_PET_LINES = [
    '기분 최고야! 계속 놀자!',
    '헤헤, 너랑 노는 게 제일 좋아!'
  ];

  const BATH_LINES = [
    '보글보글~ 거품이 간지러워! 반짝반짝해졌어!',
    '와아~ 상쾌해! 이제 향기 폴폴 나지?',
    '비눗방울 목욕 최고야! 기분이 날아갈 것 같아!',
    '깨끗해져서 힘이 불끈 나! 고마워!'
  ];

  const CAKE_LINES = [
    '우와아! 무지개 케이크다! 세상에서 제일 달콤해!',
    '한 입 먹으니 무지개빛 행복이 팡팡 터져!',
    '특별한 케이크 고마워! 너랑 영원히 단짝 할래!',
    '생일 파티 같아! 너무 맛있어서 춤이 절로 나와!'
  ];

  function getPokemonDialogue(partnerId, key) {
    const id = Number(partnerId);
    const entry = POKEMON_DIALOGUES[id] || POKEMON_DIALOGUES.default;
    return entry[key] || POKEMON_DIALOGUES.default[key] || '';
  }

  WorldApp.petDialogues = {
    POKEMON_3D_IDS: POKEMON_3D_IDS,
    POKEMON_DIALOGUES: POKEMON_DIALOGUES,
    GOLDEN_BERRY_LINES: GOLDEN_BERRY_LINES,
    EXTRA_PET_LINES: EXTRA_PET_LINES,
    BATH_LINES: BATH_LINES,
    CAKE_LINES: CAKE_LINES,
    getPokemonDialogue: getPokemonDialogue
  };
})(window);
