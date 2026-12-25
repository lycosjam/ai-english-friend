/* =========================================================
   js/pet-care/pet-dialogues.js · 14종 3D 포켓몬 + 폴백 성격별 말풍선 대사
   - pet-care-ui.js 직전 로드 (Classic Script IIFE)
   - WorldApp.petDialogues = { POKEMON_3D_IDS, POKEMON_DIALOGUES, GOLDEN_BERRY_LINES, EXTRA_PET_LINES, getPokemonDialogue }
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

  const POKEMON_3D_IDS = new Set([25, 26, 656, 657, 658, 4, 5, 6, 447, 448, 813, 814, 815, 132]);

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
    getPokemonDialogue: getPokemonDialogue
  };
})(window);
