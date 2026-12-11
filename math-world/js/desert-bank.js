/* =========================================================
   js/desert-bank.js · 사막 던전 (상식 7 + 오늘의 영단어 3 = 총 10문항 랜덤 혼합)
   - 영단어 3개: 하루 고정 단어 3개(날짜 변경 시 자동 전환)를 반복 출제
   - 형식: 영단어(발음 자동재생) → 한글 뜻 4지선다, 매 판 오답 보기 3개와 보기 순서 랜덤
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

  const DATA_URL = './data/desert-questions.json?v=20261206e';
  const DAILY_WORD_KEY_PREFIX = 'mw_desert_daily_words_v1_';

  const WORD_BANK = [
    { word: 'apple', meaning: '사과', hint: '빨갛고 아삭한 과일이에요.' },
    { word: 'book', meaning: '책', hint: '이야기와 그림이 들어 있어요.' },
    { word: 'cat', meaning: '고양이', hint: '야옹 하고 우는 귀여운 동물이에요.' },
    { word: 'dog', meaning: '강아지', hint: '멍멍 하고 꼬리를 흔드는 친구예요.' },
    { word: 'sun', meaning: '태양', hint: '낮에 하늘에서 환하게 빛나요.' },
    { word: 'moon', meaning: '달', hint: '밤하늘에 동그랗게 떠요.' },
    { word: 'star', meaning: '별', hint: '밤하늘에서 반짝반짝 빛나요.' },
    { word: 'tree', meaning: '나무', hint: '초록 잎사귀와 튼튼한 줄기가 있어요.' },
    { word: 'milk', meaning: '우유', hint: '하얗고 고소한 음료예요.' },
    { word: 'cake', meaning: '케이크', hint: '생일날 촛불을 켜는 달콤한 빵이에요.' },
    { word: 'bird', meaning: '새', hint: '날개로 하늘을 날아요.' },
    { word: 'fish', meaning: '물고기', hint: '물속에서 헤엄쳐요.' },
    { word: 'ball', meaning: '공', hint: '둥글고 통통 튀는 놀이 도구예요.' },
    { word: 'rain', meaning: '비', hint: '구름에서 내려오는 물방울이에요.' },
    { word: 'ship', meaning: '배', hint: '바다나 강 위를 떠다녀요.' },
    { word: 'bike', meaning: '자전거', hint: '바퀴 두 개를 굴려 타요.' },
    { word: 'frog', meaning: '개구리', hint: '개굴개굴 울며 깡충 뛰어요.' },
    { word: 'lion', meaning: '사자', hint: '멋진 갈기를 가진 밀림의 왕이에요.' },
    { word: 'bear', meaning: '곰', hint: '크고 튼튼한 동물이에요.' },
    { word: 'duck', meaning: '오리', hint: '꽥꽥 울고 물에서 잘 떠요.' },
    { word: 'home', meaning: '집', hint: '가족이 함께 쉬는 따뜻한 곳이에요.' },
    { word: 'king', meaning: '왕', hint: '왕관을 쓴 나라의 임금님이에요.' },
    { word: 'snow', meaning: '눈', hint: '겨울에 하늘에서 하얗게 내려요.' },
    { word: 'wind', meaning: '바람', hint: '나무 잎을 살랑살랑 흔들어요.' }
  ];

  let cachedList = null;
  let loadingPromise = null;

  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function getTodayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function hashDateIndex(dateKey, mod) {
    let h = 0;
    for (let i = 0; i < dateKey.length; i++) {
      h = (h * 31 + dateKey.charCodeAt(i)) >>> 0;
    }
    return mod > 0 ? (h % mod) : 0;
  }

  function getTodayFixedWords(profileId) {
    const today = getTodayKey();
    const pid = String(profileId || 'p1');
    const storageKey = DAILY_WORD_KEY_PREFIX + pid;

    try {
      const raw = global.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.date === today && Array.isArray(parsed.words) && parsed.words.length === 3) {
          const valid = parsed.words.map(function (wStr) {
            return WORD_BANK.find(function (item) { return item.word === wStr; });
          }).filter(Boolean);
          if (valid.length === 3) return valid;
        }
      }
    } catch (_) {}

    const startIdx = hashDateIndex(today, WORD_BANK.length);
    const chosen = [
      WORD_BANK[startIdx % WORD_BANK.length],
      WORD_BANK[(startIdx + 5) % WORD_BANK.length],
      WORD_BANK[(startIdx + 11) % WORD_BANK.length]
    ];

    try {
      global.localStorage.setItem(storageKey, JSON.stringify({
        date: today,
        words: chosen.map(function (c) { return c.word; })
      }));
    } catch (_) {}

    return chosen;
  }

  function buildWordQuizQuestion(entry, idx) {
    const distractors = shuffle(
      WORD_BANK.filter(function (w) { return w.word !== entry.word && w.meaning !== entry.meaning; })
    ).slice(0, 3).map(function (w) { return w.meaning; });

    const options = shuffle([entry.meaning].concat(distractors));
    return {
      num: idx + 1,
      id: 'DW_' + entry.word + '_' + idx + '_' + Math.random().toString(36).slice(2, 5),
      kind: 'english',
      cashReward: 10,
      subject: '오늘의 영단어',
      type: 'english_choice',
      word: entry.word,
      meaning: entry.meaning,
      question: entry.word,
      hint: entry.hint || '소리를 잘 듣고 알맞은 뜻을 골라 보자!',
      options: options,
      answer: entry.meaning,
      explanation: entry.word + ' 의 뜻은 「' + entry.meaning + '」 이에요.',
      speakLang: 'en-US',
      speechText: entry.word
    };
  }

  function normalizeItem(raw, idx) {
    const type = raw.type === 'ox' ? 'ox' : 'choice';
    const baseOpts = Array.isArray(raw.options) && raw.options.length
      ? raw.options.slice()
      : (type === 'ox' ? ['O', 'X'] : []);
    return {
      id: String(raw.id || ('D_' + (idx + 1))),
      level: Number(raw.level) || 1,
      grade: String(raw.grade || '초등 1~2학년'),
      subject: String(raw.subject || '일반상식'),
      type: type,
      question: String(raw.question || ''),
      hint: String(raw.hint || ''),
      options: baseOpts,
      answer: String(raw.answer || ''),
      explanation: String(raw.explanation || '')
    };
  }

  function load() {
    if (cachedList) return Promise.resolve(cachedList);
    if (loadingPromise) return loadingPromise;

    loadingPromise = fetch(DATA_URL, { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (arr) {
        if (!Array.isArray(arr) || !arr.length) throw new Error('Empty desert question bank');
        cachedList = arr.map(normalizeItem);
        return cachedList;
      })
      .catch(function (err) {
        loadingPromise = null;
        console.warn('Desert bank load failed:', err);
        throw err;
      });

    return loadingPromise;
  }

  function pickQuestions(count, seenIds, opts) {
    opts = opts || {};
    const totalNeed = Math.max(1, Number(count) || 10);
    const wordCount = Math.min(3, Math.max(0, Number(opts.wordCount != null ? opts.wordCount : 3)));
    const triviaNeed = Math.max(0, totalNeed - wordCount);

    return load().then(function (all) {
      const seenSet = {};
      (seenIds || []).forEach(function (id) { seenSet[id] = true; });

      const unseen = all.filter(function (q) { return !seenSet[q.id]; });
      let pickedTrivia = [];
      let resetSeen = false;

      if (unseen.length >= triviaNeed) {
        pickedTrivia = shuffle(unseen).slice(0, triviaNeed);
      } else {
        resetSeen = true;
        const firstPart = shuffle(unseen);
        const usedIds = {};
        firstPart.forEach(function (q) { usedIds[q.id] = true; });
        const rest = shuffle(all.filter(function (q) { return !usedIds[q.id]; }));
        pickedTrivia = firstPart.concat(rest).slice(0, Math.min(triviaNeed, all.length));
      }

      const triviaQs = pickedTrivia.map(function (q) {
        const optsList = q.type === 'ox' ? ['O', 'X'] : shuffle(q.options);
        return {
          id: q.id,
          kind: 'trivia',
          cashReward: 5,
          subject: q.subject,
          type: q.type,
          question: q.question,
          hint: q.hint,
          options: optsList,
          answer: q.answer,
          explanation: q.explanation,
          speakLang: 'ko-KR'
        };
      });

      const dailyWords = getTodayFixedWords(opts.profileId).slice(0, wordCount);
      const wordQs = dailyWords.map(function (entry, i) {
        return buildWordQuizQuestion(entry, i);
      });

      const mixed = shuffle(triviaQs.concat(wordQs)).map(function (item, idx) {
        return Object.assign({}, item, { num: idx + 1 });
      });

      return {
        totalBankSize: all.length,
        resetSeen: resetSeen,
        dailyWords: dailyWords.map(function (w) { return w.word; }),
        questions: mixed
      };
    });
  }

  WorldApp.desertBank = {
    load: load,
    pickQuestions: pickQuestions,
    getTodayFixedWords: getTodayFixedWords,
    getTotalCount: function () { return cachedList ? cachedList.length : 0; }
  };
})(window);
