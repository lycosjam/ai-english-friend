/* =========================================================
 * eng-study/js/ui/eng-ui-mock.js · UI 뼈대 프리뷰용 목업 데이터
 * - 추후 words-852.json 및 eng-store.js 연동 시 교체되는 임시 데이터
 * ========================================================= */

export const MOCK_CHAPTERS = {
  topic: [
    { id: 't_food', label: '01 · 맛있는 음식' },
    { id: 't_animal', label: '02 · 동물 친구' },
    { id: 't_school', label: '03 · 학교와 자연' },
    { id: 't_verb', label: '04 · 기초 동사' }
  ],
  phonics: [
    { id: 'p_short_a', label: '단모음 a' },
    { id: 'p_short_i', label: '단모음 i' },
    { id: 'p_magic_e', label: '매직 e' },
    { id: 'p_digraph', label: '이중자음' }
  ]
};

export const MOCK_PACKS = [
  {
    id: 'pack_1',
    title: 'Pack 1',
    reward: 40,
    steps: { 1: 'done', 2: 'done', 3: 'current', 4: 'todo' },
    words: [
      { word: 'cake', phonetic: '/keɪk/', meaning: '케이크', choices: ['케이크', '우유', '사과'], sentEn: 'I like sweet cake.', sentKo: '나는 달콤한 케이크를 좋아해요.', tiles: ['c', 'a', 'k', 'e', 't', 'm'] },
      { word: 'milk', phonetic: '/mɪlk/', meaning: '우유', choices: ['빵', '우유', '물'], sentEn: 'Drink fresh milk every day.', sentKo: '매일 신선한 우유를 마셔요.', tiles: ['m', 'i', 'l', 'k', 's', 'a'] },
      { word: 'apple', phonetic: '/ˈæp.əl/', meaning: '사과', choices: ['사과', '바나나', '포도'], sentEn: 'This red apple is yummy.', sentKo: '이 빨간 사과는 맛있어요.', tiles: ['a', 'p', 'p', 'l', 'e', 'o'] },
      { word: 'bread', phonetic: '/bred/', meaning: '빵', choices: ['국수', '과자', '빵'], sentEn: 'I eat warm bread.', sentKo: '나는 따뜻한 빵을 먹어요.', tiles: ['b', 'r', 'e', 'a', 'd', 'n'] }
    ]
  },
  {
    id: 'pack_2',
    title: 'Pack 2',
    reward: 40,
    steps: { 1: 'current', 2: 'todo', 3: 'todo', 4: 'todo' },
    words: [
      { word: 'book', phonetic: '/bʊk/', meaning: '책', choices: ['책', '연필', '가방'], sentEn: 'Open your book now.', sentKo: '지금 책을 펴 보세요.', tiles: ['b', 'o', 'o', 'k', 'p', 'd'] },
      { word: 'tree', phonetic: '/triː/', meaning: '나무', choices: ['꽃', '나무', '풀'], sentEn: 'A tall tree is green.', sentKo: '키 큰 나무가 초록색이에요.', tiles: ['t', 'r', 'e', 'e', 's', 'a'] },
      { word: 'star', phonetic: '/stɑːr/', meaning: '별', choices: ['달', '해', '별'], sentEn: 'Look at the bright star.', sentKo: '밝은 별을 보세요.', tiles: ['s', 't', 'a', 'r', 'm', 'n'] },
      { word: 'rain', phonetic: '/reɪn/', meaning: '비', choices: ['비', '눈', '바람'], sentEn: 'I like the cool rain.', sentKo: '나는 시원한 비가 좋아요.', tiles: ['r', 'a', 'i', 'n', 'w', 'e'] }
    ]
  },
  {
    id: 'pack_3',
    title: 'Pack 3',
    reward: 40,
    steps: { 1: 'done', 2: 'done', 3: 'done', 4: 'done' },
    words: [
      { word: 'run', phonetic: '/rʌn/', meaning: '달리다', choices: ['달리다', '걷다', '자다'], sentEn: 'I can run very fast.', sentKo: '나는 아주 빨리 달릴 수 있어요.', tiles: ['r', 'u', 'n', 'a', 't'] },
      { word: 'jump', phonetic: '/dʒʌmp/', meaning: '점프하다', choices: ['수영하다', '점프하다', '읽다'], sentEn: 'Frogs jump very high.', sentKo: '개구리는 아주 높이 점프해요.', tiles: ['j', 'u', 'm', 'p', 'b', 'o'] },
      { word: 'swim', phonetic: '/swɪm/', meaning: '수영하다', choices: ['수영하다', '놀다', '먹다'], sentEn: 'Ducks swim in the pond.', sentKo: '오리는 연못에서 수영해요.', tiles: ['s', 'w', 'i', 'm', 'e', 'n'] },
      { word: 'play', phonetic: '/pleɪ/', meaning: '놀다', choices: ['공부하다', '놀다', '그리다'], sentEn: 'Let us play soccer now.', sentKo: '지금 축구를 하며 놀자.', tiles: ['p', 'l', 'a', 'y', 'r', 'o'] }
    ]
  }
];

export const MOCK_WRONG_CHIPS = [
  { word: 'these', meaning: '이것들' },
  { word: 'they', meaning: '그들' },
  { word: 'we', meaning: '우리' },
  { word: 'it', meaning: '그것' }
];

export const MOCK_FAV_CHIPS = [
  { word: 'apple', meaning: '사과' },
  { word: 'star', meaning: '별' }
];

export const ALPHABET_UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
export const ALPHABET_LOWER = 'abcdefghijklmnopqrstuvwxyz'.split('');
