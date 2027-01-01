/* =========================================================
 * math-world/eng-challenge/js/eng-semantic.js
 * 유사 의미군 4지선다 오답 생성기 + 동의어 충돌 차단 (word.html 이식)
 * ========================================================= */
(function (global) {
  'use strict';
  const EngApp = (global.EngApp = global.EngApp || {});

  const CLUSTERS = [
    { id: 'family', words: ['man','woman','boy','girl','baby','kid','child','father','mother','brother','sister','uncle','aunt','son','daughter','husband','wife','parent','lady','friend','family'], extras: ['남자','여자','할머니','엄마','아빠','할아버지','소년','소녀','아기','이모','삼촌','친구','자매'] },
    { id: 'places', words: ['school','library','hospital','bank','church','shop','store','market','park','farm','office','restaurant','zoo','city','town','country'], extras: ['학교','도서관','소방서','경찰서','병원','은행','공원','식당','동물원','박물관','놀이터'] },
    { id: 'home', words: ['home','house','apartment','room','kitchen','restroom','garden','door','window','wall','floor','street','road'], extras: ['집','부엌','화장실','거실','방','정원','창문','문','벽','지붕'] },
    { id: 'animals', words: ['cat','dog','puppy','pig','cow','fox','bird','duck','fish','bear','lion','tiger','elephant','monkey','rabbit','frog','horse','mouse','chicken','bee','bug','animal','pet'], extras: ['고양이','강아지','토끼','곰','사자','호랑이','코끼리','원숭이','돼지','여우','오리','물고기','개구리','말'] },
    { id: 'body', words: ['head','face','hair','eye','ear','nose','mouth','lip','tooth','neck','arm','hand','finger','leg','foot','back','body','heart'], extras: ['머리','얼굴','눈','코','입','귀','손','손가락','발','팔','다리','목','어깨'] },
    { id: 'food', words: ['apple','banana','grape','orange','watermelon','fruit','carrot','potato','tomato','bread','cake','cookie','sandwich','pizza','cheese','egg','meat','soup','salad','chocolate','candy','sugar','food'], extras: ['사과','바나나','포도','딸기','수박','빵','케이크','쿠키','피자','치즈','계란','고기','수프'] },
    { id: 'drinks', words: ['water','milk','juice','coffee','tea','ice'], extras: ['물','우유','주스','커피','녹차','콜라','코코아','얼음'] },
    { id: 'colors', words: ['red','blue','yellow','green','black','white','pink','brown','gray','color'], extras: ['빨간색','파란색','노란색','초록색','검정색','하얀색','분홍색','보라색','주황색','갈색'] },
    { id: 'numbers', words: ['one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','hundred','number'], extras: ['하나','둘','셋','넷','다섯','여섯','일곱','여덟','아홉','열'] },
    { id: 'clothes', words: ['hat','cap','shirt','skirt','pants','dress','coat','jacket','sock','shoe','boot','bag','umbrella','clothes'], extras: ['모자','셔츠','치마','바지','코트','양말','신발','장갑','가방','우산'] },
    { id: 'school', words: ['pen','pencil','crayon','book','notebook','paper','scissors','tape','card','letter','picture','board','map','math','art','science','music','class','homework','word','story'], extras: ['연필','펜','지우개','크레용','공책','책','가위','필통','종이','칠판','수학','미술'] },
    { id: 'vehicles', words: ['car','bus','train','subway','taxi','truck','bike','airplane','boat','ship'], extras: ['자동차','버스','기차','지하철','택시','자전거','비행기','배','화물차','소방차'] },
    { id: 'weather', words: ['sun','moon','star','cloud','rain','snow','wind','sky','weather','spring','summer','autumn','winter','sea','river','mountain','forest','tree','flower','grass'], extras: ['태양','달','별','구름','비','눈','바람','하늘','봄','여름','가을','겨울','바다','산','나무','꽃'] },
    { id: 'time', words: ['morning','afternoon','evening','night','today','tomorrow','yesterday','day','week','month','year','hour','time','now'], extras: ['아침','점심','오후','저녁','밤','오늘','내일','어제','주말','시간'] },
    { id: 'verbs', words: ['go','come','walk','run','jump','hop','swim','fly','sit','stand','eat','drink','cook','wash','draw','write','read','sing','dance','play','sleep','look','see','like','love','help','open','close','make'], extras: ['가다','오다','걷다','달리다','뛰다','수영하다','날다','먹다','마시다','보다','읽다','쓰다','좋아하다','사랑하다','돕다'] },
    { id: 'adj', words: ['big','small','little','tall','short','long','fast','slow','new','old','clean','hot','warm','cool','cold','happy','sad','good','bad','nice','kind','pretty','brave'], extras: ['큰','작은','긴','짧은','빠른','느린','뜨거운','차가운','행복한','슬픈','친절한','예쁜','좋은','새로운'] },
    { id: 'pronouns', words: ['i','you','he','she','we','they'], extras: ['내가, 나는','당신','그가, 그는','그녀가, 그녀는','우리가, 우리는','그들은'] },
    { id: 'demo', words: ['it','this','that','these','those','a','an','the'], extras: ['그것','이것','저것','하나의','그~, 저~','이것들','저것들','어느 것'] },
    { id: 'prep', words: ['in','on','at','under','over','above','below','by','beside','between','behind','inside','around','across','into','from','to','with','for','of','about','after','before','up','down'], extras: ['~안에서','~위에','~아래에서','~옆에','~뒤에','~앞에','~사이에','~속으로','~와 함께','~후에'] },
    { id: 'aux', words: ['be','can','could','will','should','must','may','might','and','but','or','if','because','so','yes','no','not'], extras: ['~할 수 있다','~할 것이다','~해야 한다','~해도 좋다','그리고','그러나','또는','네','아니요'] }
  ];

  const SYNONYMS = [
    ['남자','(성인) 남자','아저씨'], ['여자','숙녀'], ['아버지','아빠'], ['어머니','엄마'],
    ['아이','어린이'], ['개','강아지'], ['큰','거대한','(키가) 큰'], ['작은','어린'],
    ['좋은','착한'], ['말하다','이야기하다'], ['보다','바라보다'], ['집','가정'],
    ['행복한','기쁜'], ['빨강','빨간색'], ['파랑','파란색'], ['노랑','노란색'],
    ['초록','초록색','녹색'], ['검정','검정색'], ['하양','하얀색'], ['분홍','분홍색'],
    ['그~','저~','그~, 저~'], ['~위에','위에'], ['~안에','~안에서','~속으로']
  ];

  const WORD_MAP = new Map();
  CLUSTERS.forEach(function (cl) {
    cl.words.forEach(function (w) { WORD_MAP.set(w.toLowerCase(), cl); });
  });

  function tokensOf(meaning) {
    const cleaned = String(meaning || '').replace(/\([^)]*\)/g, '').replace(/~/g, '').trim();
    const parts = cleaned.split(/[,;:/]+/).map(function (p) { return p.trim(); }).filter(Boolean);
    const set = new Set(parts);
    if (cleaned) set.add(cleaned);
    return set;
  }

  function isDupMeaning(m1, m2) {
    const t1 = tokensOf(m1), t2 = tokensOf(m2);
    for (const x of t1) { if (t2.has(x)) return true; }
    for (let i = 0; i < SYNONYMS.length; i++) {
      const grp = SYNONYMS[i];
      let h1 = false, h2 = false;
      for (let k = 0; k < grp.length; k++) {
        if (t1.has(grp[k])) h1 = true;
        if (t2.has(grp[k])) h2 = true;
        if (h1 && h2) return true;
      }
    }
    return false;
  }

  function detectPos(meaning) {
    const m = String(meaning || '').trim();
    if (m.startsWith('~')) return 'prep';
    const first = m.split(/[,;:/]/)[0].trim();
    if (first.endsWith('다')) return 'verb';
    if (/(한|은|운|인|른|쁜|픈|긴|큰|높은|낮은|작은|많은|적은|좋은|나쁜|의)$/.test(first)) return 'adj';
    return 'noun';
  }

  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = out[i]; out[i] = out[j]; out[j] = t;
    }
    return out;
  }

  // 정답 1개 + 유사 의미군 오답 3개 = 총 4지선다 반환
  function buildMeaningChoices(targetWord, pool) {
    const allWords = Array.isArray(pool) && pool.length ? pool : (EngApp.data ? EngApp.data.getAllWords() : []);
    const tLow = String(targetWord.word || '').toLowerCase().trim();
    const tClean = tLow.replace(/\([^)]*\)/g, '').trim();
    const tMean = String(targetWord.meaning || '').trim();
    const tTopic = String(targetWord.topic || targetWord.theme || '').trim();
    const tPos = detectPos(tMean);

    const distractors = [];
    const used = [tMean];

    function tryAdd(mStr) {
      const m = String(mStr || '').trim();
      if (!m || used.some(function (u) { return isDupMeaning(m, u); })) return false;
      used.push(m);
      distractors.push({ label: m, ok: false });
      return true;
    }

    // Tier 1: 유사 의미군 클러스터 (예: boy -> 여자/할머니/소녀, it -> 이것/저것/하나의)
    const cl = WORD_MAP.get(tLow) || WORD_MAP.get(tClean);
    if (cl) {
      const clSet = new Set(cl.words);
      const sibs = allWords
        .filter(function (w) {
          const wl = w.word.toLowerCase();
          return wl !== tLow && (clSet.has(wl) || clSet.has(wl.replace(/\([^)]*\)/g, '').trim()));
        })
        .map(function (w) { return w.meaning; });
      const combined = shuffle(sibs.concat(cl.extras || []));
      for (let i = 0; i < combined.length && distractors.length < 3; i++) tryAdd(combined[i]);
    }

    // Tier 2: 같은 주제 + 같은 품사
    if (distractors.length < 3 && tTopic) {
      const same = shuffle(allWords.filter(function (w) {
        return w.word.toLowerCase() !== tLow &&
          String(w.topic || w.theme || '').trim() === tTopic &&
          detectPos(w.meaning) === tPos;
      }));
      for (let i = 0; i < same.length && distractors.length < 3; i++) tryAdd(same[i].meaning);
    }

    // Tier 3: 같은 품사 -> 전체 단어 폴백
    if (distractors.length < 3) {
      const samePos = shuffle(allWords.filter(function (w) {
        return w.word.toLowerCase() !== tLow && detectPos(w.meaning) === tPos;
      }));
      for (let i = 0; i < samePos.length && distractors.length < 3; i++) tryAdd(samePos[i].meaning);
    }
    if (distractors.length < 3) {
      const any = shuffle(allWords.filter(function (w) { return w.word.toLowerCase() !== tLow; }));
      for (let i = 0; i < any.length && distractors.length < 3; i++) tryAdd(any[i].meaning);
    }

    return shuffle([{ label: tMean, ok: true }].concat(distractors.slice(0, 3)));
  }

  EngApp.semantic = {
    buildMeaningChoices: buildMeaningChoices
  };
})(window);
