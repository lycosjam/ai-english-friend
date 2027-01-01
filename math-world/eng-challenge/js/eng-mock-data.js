/* =========================================================
 * math-world/eng-challenge/js/eng-mock-data.js
 * 테마별 PACK 샘플 데이터 · 6노드 정의 · 보상상자 2종 메타
 * (추후 ../data/english/words-852.json 및 구글 시트 로더로 확장)
 * ========================================================= */
(function (global) {
  'use strict';
  const EngApp = (global.EngApp = global.EngApp || {});

  const STAGE_DEFS = [
    { idx: 0, key: 'write',    num: '①', short: '따라쓰기',   title: '① Word Study & Write', desc: '가로 4선지에 단어를 듣고 따라 써요', icon: 'pen' },
    { idx: 1, key: 'match',    num: '②', short: '선 잇기',    title: '② Listen & Match',     desc: '영단어와 알맞은 한글 뜻을 연결해요', icon: 'link' },
    { idx: 2, key: 'pick',     num: '③', short: '철자 고르기', title: '③ Pick the Spelling',  desc: '뜻을 보고 알맞은 철자를 골라요',     icon: 'check' },
    { idx: 3, key: 'spell',    num: '④', short: '빈칸 쓰기',  title: '④ Spell it',           desc: '핵심 음가·사이트워드 빈칸을 채워요', icon: 'grid' },
    { idx: 4, key: 'sentence', num: '⑤', short: '문장 완성',  title: '⑤ Sentence Time',      desc: '보기에서 단어를 골라 문장을 완성해요', icon: 'book' },
    { idx: 5, key: 'play',     num: '⑥', short: '단어 놀이',  title: '⑥ Play Challenge',     desc: '미로 · 워드서치 · 애너그램 놀이!',    icon: 'play' }
  ];

  const CHEST_DEFS = [
    { key: 'mid',   afterIdx: 2, title: '중간 보상상자 (Learn 완료)', sub: '①~③ 완료 시 코인 +10C', reward: 10 },
    { key: 'final', afterIdx: 5, title: '최종 보상상자 (PACK 클리어)', sub: '④~⑥ 완료 시 코인 +20C', reward: 20 }
  ];

  const PLAY_ROTATION = ['단어 길찾기 미로', '미니 워드서치', '글자 조각 퍼즐'];

  // 20개 테마별 대표 PACK (각 3단어 · 실제 words-852.json 스키마와 1:1 호환)
  const PACKS = [
    {
      packNo: 1, theme: '사이트워드 ① · 완전 통암기', subTitle: '기초다지기',
      words: [
        { word: 'I', meaning: '내가, 나는', syllables: '', phonics: '완전 통암기 (/aɪ/)', isSight: true, img: '', sentEn: '{{I}} am a happy kid.', sentKo: '나는 행복한 아이예요.', sentSw: 'I, am, a' },
        { word: 'a(an)', meaning: '하나의', syllables: '', phonics: '기초 관사 (/ə/)', isSight: true, img: '', sentEn: 'I see {{a}} cute cat.', sentKo: '나는 귀여운 고양이 한 마리를 봐요.', sentSw: 'I, see, a' },
        { word: 'the', meaning: '그~, 저~', syllables: '', phonics: '기초 정관사 (/ðə/)', isSight: true, img: '', sentEn: 'Look at {{the}} big sun.', sentKo: '큰 태양을 보세요.', sentSw: 'look, at, the' }
      ]
    },
    {
      packNo: 2, theme: '사이트워드 ② · 필수 기능어', subTitle: '기초다지기',
      words: [
        { word: 'it', meaning: '그것', syllables: '', phonics: '단모음 i (/ɪ/)', isSight: true, img: '', sentEn: '{{it}} is a red ball.', sentKo: '그것은 빨간 공이에요.', sentSw: 'it, is, a' },
        { word: 'this', meaning: '이것', syllables: '', phonics: '이중자음 th (/ð/)', isSight: true, img: '', sentEn: '{{this}} is my blue book.', sentKo: '이것은 내 파란 책이에요.', sentSw: 'this, is, my' },
        { word: 'that', meaning: '저것', syllables: '', phonics: '이중자음 th (/ð/)', isSight: true, img: '', sentEn: '{{that}} is a tall tree.', sentKo: '저것은 큰 나무예요.', sentSw: 'that, is, a' }
      ]
    },
    {
      packNo: 3, theme: '01 · 가족과 사람', subTitle: '주제별 단어',
      words: [
        { word: 'boy', meaning: '소년', syllables: '', phonics: '이중모음 oy (/ɔɪ/)', isSight: false, img: 'boy', sentEn: 'The {{boy}} is my friend.', sentKo: '그 소년은 내 친구예요.', sentSw: 'the, is, my' },
        { word: 'kid', meaning: '아이', syllables: '', phonics: '단모음 i (/ɪ/)', isSight: false, img: 'kid', sentEn: 'That {{kid}} can run fast.', sentKo: '저 아이는 빨리 달릴 수 있어요.', sentSw: 'that, can' },
        { word: 'man', meaning: '남자', syllables: '', phonics: '단모음 a (/æ/)', isSight: false, img: 'man', sentEn: 'I see a tall {{man}}.', sentKo: '나는 키 큰 남자를 봐요.', sentSw: 'I, see, a' }
      ]
    },
    {
      packNo: 4, theme: '01 · 가족과 사람', subTitle: '주제별 단어',
      words: [
        { word: 'baby', meaning: '아기', syllables: 'ba · by', phonics: '장모음 a (/eɪ/)', isSight: false, img: 'baby', sentEn: 'Look at the cute {{baby}}.', sentKo: '귀여운 아기를 보세요.', sentSw: 'look, at, the' },
        { word: 'girl', meaning: '소녀', syllables: '', phonics: 'R통제 ir (/ɜːr/)', isSight: false, img: 'girl', sentEn: 'The {{girl}} has a doll.', sentKo: '그 소녀는 인형을 가지고 있어요.', sentSw: 'the, has, a' },
        { word: 'family', meaning: '가족', syllables: 'fam · i · ly', phonics: '단모음 a (/æ/)', isSight: false, img: 'family', sentEn: 'I love my happy {{family}}.', sentKo: '나는 행복한 우리 가족을 사랑해요.', sentSw: 'I, love, my' }
      ]
    },
    {
      packNo: 5, theme: '02 · 우리 몸과 건강', subTitle: '주제별 단어',
      words: [
        { word: 'arm', meaning: '팔', syllables: '', phonics: 'R통제 ar (/ɑːr/)', isSight: false, img: 'arm', sentEn: 'Raise your right {{arm}} up.', sentKo: '오른팔을 위로 들어 올려요.', sentSw: 'your, up' },
        { word: 'ear', meaning: '귀', syllables: '', phonics: '모음 결합 ear (/ɪər/)', isSight: false, img: 'ear', sentEn: 'Touch your left {{ear}} now.', sentKo: '지금 왼쪽 귀를 만져 보세요.', sentSw: 'your, now' },
        { word: 'hand', meaning: '손', syllables: '', phonics: '단모음 a (/æ/)', isSight: false, img: 'hand', sentEn: 'Hold my warm {{hand}} now.', sentKo: '지금 내 따뜻한 손을 잡아요.', sentSw: 'my, now' }
      ]
    },
    {
      packNo: 6, theme: '03 · 동물 친구들', subTitle: '주제별 단어',
      words: [
        { word: 'cat', meaning: '고양이', syllables: '', phonics: '단모음 a (/æ/)', isSight: false, img: 'cat', sentEn: 'I see a cute {{cat}}.', sentKo: '나는 귀여운 고양이를 봐요.', sentSw: 'I, see, a' },
        { word: 'dog', meaning: '개', syllables: '', phonics: '단모음 o (/ɒ/)', isSight: false, img: 'dog', sentEn: 'I see a happy {{dog}}.', sentKo: '나는 행복한 강아지를 봐요.', sentSw: 'I, see, a' },
        { word: 'pig', meaning: '돼지', syllables: '', phonics: '단모음 i (/ɪ/)', isSight: false, img: 'pig', sentEn: 'I see a pink {{pig}}.', sentKo: '나는 분홍색 돼지를 봐요.', sentSw: 'I, see, a' }
      ]
    },
    {
      packNo: 7, theme: '03 · 동물 친구들', subTitle: '주제별 단어',
      words: [
        { word: 'bird', meaning: '새', syllables: '', phonics: 'R통제 ir (/ɜːr/)', isSight: false, img: 'bird', sentEn: 'The blue {{bird}} can fly.', sentKo: '파란 새는 날 수 있어요.', sentSw: 'the, can' },
        { word: 'duck', meaning: '오리', syllables: '', phonics: '이중자음 ck (/k/)', isSight: false, img: 'duck', sentEn: 'The yellow {{duck}} can swim.', sentKo: '노란 오리는 수영할 수 있어요.', sentSw: 'the, can' },
        { word: 'fish', meaning: '물고기', syllables: '', phonics: '이중자음 sh (/ʃ/)', isSight: false, img: 'fish', sentEn: 'I see a little {{fish}}.', sentKo: '나는 작은 물고기를 봐요.', sentSw: 'I, see, a' }
      ]
    },
    {
      packNo: 8, theme: '04 · 음식과 과일', subTitle: '주제별 단어',
      words: [
        { word: 'apple', meaning: '사과', syllables: 'ap · ple', phonics: '단모음 a (/æ/)', isSight: false, img: 'apple', sentEn: 'I eat a sweet {{apple}}.', sentKo: '나는 달콤한 사과를 먹어요.', sentSw: 'I, a' },
        { word: 'bread', meaning: '빵', syllables: '', phonics: '이중모음 ea (/e/)', isSight: false, img: 'bread', sentEn: 'This warm {{bread}} is good.', sentKo: '이 따뜻한 빵은 맛있어요.', sentSw: 'this, is' },
        { word: 'milk', meaning: '우유', syllables: '', phonics: '단모음 i (/ɪ/)', isSight: false, img: 'milk', sentEn: 'I drink cold {{milk}} daily.', sentKo: '나는 매일 시원한 우유를 마셔요.', sentSw: 'I' }
      ]
    },
    {
      packNo: 9, theme: '05 · 색깔과 숫자', subTitle: '주제별 단어',
      words: [
        { word: 'red', meaning: '빨간색', syllables: '', phonics: '단모음 e (/e/)', isSight: false, img: 'red', sentEn: 'I like the {{red}} hat.', sentKo: '나는 빨간 모자를 좋아해요.', sentSw: 'I, like, the' },
        { word: 'blue', meaning: '파란색', syllables: '', phonics: '이중모음 ue (/uː/)', isSight: false, img: 'blue', sentEn: 'Look at the {{blue}} sky.', sentKo: '파란 하늘을 보세요.', sentSw: 'look, at, the' },
        { word: 'green', meaning: '초록색', syllables: '', phonics: '이중모음 ee (/iː/)', isSight: false, img: 'green', sentEn: 'The frog is {{green}} now.', sentKo: '개구리는 지금 초록색이에요.', sentSw: 'the, is, now' }
      ]
    },
    {
      packNo: 10, theme: '08 · 학교와 공부', subTitle: '주제별 단어',
      words: [
        { word: 'book', meaning: '책', syllables: '', phonics: '이중모음 oo (/ʊ/)', isSight: false, img: 'book', sentEn: 'Open your new {{book}} now.', sentKo: '지금 새 책을 펼쳐 보세요.', sentSw: 'your, now' },
        { word: 'pencil', meaning: '연필', syllables: 'pen · cil', phonics: '단모음 e (/e/)', isSight: false, img: 'pencil', sentEn: 'I write with my {{pencil}}.', sentKo: '나는 내 연필로 글씨를 써요.', sentSw: 'I, with, my' },
        { word: 'school', meaning: '학교', syllables: '', phonics: '이중모음 oo (/uː/)', isSight: false, img: 'school', sentEn: 'We walk to {{school}} together.', sentKo: '우리는 함께 학교에 걸어가요.', sentSw: 'we, to' }
      ]
    }
  ];

  function cleanWord(raw) {
    return String(raw || '').replace(/\([^)]*\)/g, '').trim();
  }

  function getAllWords() {
    const out = [];
    PACKS.forEach(function (p) {
      p.words.forEach(function (w) {
        out.push(Object.assign({}, w, { packNo: p.packNo, theme: p.theme }));
      });
    });
    return out;
  }

  function getPackByNo(packNo) {
    return PACKS.find(function (p) { return p.packNo === Number(packNo); }) || PACKS[0];
  }

  function findWordObj(wordKey) {
    const low = String(wordKey || '').trim().toLowerCase();
    for (let i = 0; i < PACKS.length; i++) {
      const hit = PACKS[i].words.find(function (w) {
        return w.word.toLowerCase() === low || cleanWord(w.word).toLowerCase() === low;
      });
      if (hit) return Object.assign({}, hit, { packNo: PACKS[i].packNo, theme: PACKS[i].theme });
    }
    return null;
  }

  function getStickerUrl(wordObj) {
    const stem = String((wordObj && wordObj.img) || '').trim().replace(/\.(webp|png)$/i, '').toLowerCase();
    if (!stem) return '';
    return '../../stickers/' + encodeURIComponent(stem) + '.webp';
  }

  function getPlayNameForPack(packNo) {
    return PLAY_ROTATION[(Math.max(1, Number(packNo) || 1) - 1) % PLAY_ROTATION.length];
  }

  EngApp.data = {
    STAGE_DEFS: STAGE_DEFS,
    CHEST_DEFS: CHEST_DEFS,
    PACKS: PACKS,
    cleanWord: cleanWord,
    getAllWords: getAllWords,
    getPackByNo: getPackByNo,
    findWordObj: findWordObj,
    getStickerUrl: getStickerUrl,
    getPlayNameForPack: getPlayNameForPack
  };
})(window);
