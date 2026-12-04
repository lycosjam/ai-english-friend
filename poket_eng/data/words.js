// =====================================================================
// EMBEDDED STARTER WORDS, SEMANTIC CLUSTERS, CSV PARSER, STICKER LOADER & DISTRACTORS
// =====================================================================

export const STARTER_WORDS = [
  {"id":1,"word":"boy","meaning":"소년","phonics":"이중모음 oy (/ɔɪ/)","topic":"01 · 가족과 사람","day":"DAY 001","seq":1,"sentEn":"The {{boy}} is my friend.","sentKo":"그 소년은 내 친구예요.","img":"boy"},
  {"id":2,"word":"kid","meaning":"아이","phonics":"단모음 i (/ɪ/)","topic":"01 · 가족과 사람","day":"DAY 001","seq":2,"sentEn":"That {{kid}} can run fast.","sentKo":"저 아이는 빨리 달릴 수 있어요.","img":"kid"},
  {"id":3,"word":"man","meaning":"남자","phonics":"단모음 a (/æ/)","topic":"01 · 가족과 사람","day":"DAY 001","seq":3,"sentEn":"I see a tall {{man}}.","sentKo":"나는 키 큰 남자를 봐요.","img":"man"},
  {"id":4,"word":"baby","meaning":"아기","phonics":"단모음 a (/æ/)","topic":"01 · 가족과 사람","day":"DAY 002","seq":4,"sentEn":"Look at the cute {{baby}}.","sentKo":"귀여운 아기를 보세요.","img":"baby"},
  {"id":5,"word":"girl","meaning":"소녀","phonics":"R통제 ir (/ɜːr/)","topic":"01 · 가족과 사람","day":"DAY 002","seq":5,"sentEn":"The {{girl}} has a doll.","sentKo":"그 소녀는 인형을 가지고 있어요.","img":"girl"},
  {"id":6,"word":"lady","meaning":"숙녀","phonics":"단모음 a (/æ/)","topic":"01 · 가족과 사람","day":"DAY 002","seq":6,"sentEn":"This {{lady}} is very nice.","sentKo":"이 숙녀분은 매우 친절해요.","img":"lady"},
  {"id":7,"word":"wife","meaning":"아내","phonics":"매직 e (i_e)","topic":"01 · 가족과 사람","day":"DAY 003","seq":7,"sentEn":"She is a kind {{wife}}.","sentKo":"그녀는 친절한 아내예요.","img":"wife"},
  {"id":8,"word":"family","meaning":"가족","phonics":"단모음 a (/æ/)","topic":"01 · 가족과 사람","day":"DAY 003","seq":8,"sentEn":"I love my happy {{family}}.","sentKo":"나는 행복한 우리 가족을 사랑해요.","img":"family"},
  {"id":9,"word":"sister","meaning":"자매","phonics":"R통제 er (/ər/)","topic":"01 · 가족과 사람","day":"DAY 003","seq":9,"sentEn":"My {{sister}} likes to sing.","sentKo":"내 여동생은 노래하는 걸 좋아해요.","img":"sister"},
  {"id":10,"word":"arm","meaning":"팔","phonics":"R통제 ar (/ɑːr/)","topic":"02 · 우리 몸과 건강","day":"DAY 004","seq":10,"sentEn":"Raise your right {{arm}} up.","sentKo":"오른팔을 위로 들어 올려요.","img":"arm"},
  {"id":11,"word":"ear","meaning":"귀","phonics":"모음 결합 ear (/ɪər/)","topic":"02 · 우리 몸과 건강","day":"DAY 004","seq":11,"sentEn":"Touch your left {{ear}} now.","sentKo":"지금 왼쪽 귀를 만져 보세요.","img":"ear"},
  {"id":12,"word":"leg","meaning":"다리","phonics":"단모음 e (/e/)","topic":"02 · 우리 몸과 건강","day":"DAY 004","seq":12,"sentEn":"Hop on one {{leg}} now.","sentKo":"지금 한쪽 다리로 깡충 뛰어 봐요.","img":"leg"},
  {"id":13,"word":"I","meaning":"내가, 나는","phonics":"완전 통암기 (/aɪ/)","topic":"⭐ 사이트워드 ① · 완전 통암기","day":"DAY 005","seq":13,"sentEn":"{{I}} am a happy kid.","sentKo":"나는 행복한 아이예요.","img":"i"},
  {"id":14,"word":"a(an)","meaning":"하나의","phonics":"기초 관사 (/ə/)","topic":"⭐ 사이트워드 ① · 완전 통암기","day":"DAY 005","seq":14,"sentEn":"I see {{a}} cute cat.","sentKo":"나는 귀여운 고양이 한 마리를 봐요.","img":"a"},
  {"id":15,"word":"the","meaning":"그~, 저~","phonics":"기초 정관사 (/ðə/)","topic":"⭐ 사이트워드 ① · 완전 통암기","day":"DAY 005","seq":15,"sentEn":"Look at {{the}} big sun.","sentKo":"큰 태양을 보세요.","img":"the"},
  {"id":16,"word":"face","meaning":"얼굴","phonics":"매직 e (a_e)","topic":"02 · 우리 몸과 건강","day":"DAY 006","seq":16,"sentEn":"Wash your clean {{face}} well.","sentKo":"얼굴을 깨끗이 잘 씻으세요.","img":"face"},
  {"id":17,"word":"foot","meaning":"발","phonics":"이중모음 oo 단음 (/ʊ/)","topic":"02 · 우리 몸과 건강","day":"DAY 006","seq":17,"sentEn":"Put on your left {{foot}}.","sentKo":"왼쪽 발에 신어 보세요.","img":"foot"},
  {"id":18,"word":"hand","meaning":"손","phonics":"단모음 a (/æ/)","topic":"02 · 우리 몸과 건강","day":"DAY 006","seq":18,"sentEn":"Hold my warm {{hand}} now.","sentKo":"지금 내 따뜻한 손을 잡아요.","img":"hand"},
  {"id":19,"word":"cat","meaning":"고양이","phonics":"단모음 a (/æ/)","topic":"03 · 동물 친구들","day":"DAY 007","seq":19,"sentEn":"I see a cute {{cat}}.","sentKo":"나는 귀여운 고양이를 봐요.","img":"cat"},
  {"id":20,"word":"dog","meaning":"개","phonics":"단모음 o (/ɒ/)","topic":"03 · 동물 친구들","day":"DAY 007","seq":20,"sentEn":"I see a happy {{dog}}.","sentKo":"나는 행복한 강아지를 봐요.","img":"dog"},
  {"id":21,"word":"pig","meaning":"돼지","phonics":"단모음 i (/ɪ/)","topic":"03 · 동물 친구들","day":"DAY 007","seq":21,"sentEn":"I see a pink {{pig}}.","sentKo":"나는 분홍색 돼지를 봐요.","img":"pig"},
  {"id":22,"word":"bee","meaning":"벌","phonics":"이중모음 ee (/iː/)","topic":"03 · 동물 친구들","day":"DAY 008","seq":22,"sentEn":"Look at the busy {{bee}}.","sentKo":"바쁜 벌을 보세요.","img":"bee"},
  {"id":23,"word":"cow","meaning":"암소","phonics":"이중모음 ow (/aʊ/)","topic":"03 · 동물 친구들","day":"DAY 008","seq":23,"sentEn":"The {{cow}} gives us milk.","sentKo":"암소는 우리에게 우유를 줘요.","img":"cow"},
  {"id":24,"word":"fox","meaning":"여우","phonics":"단모음 o (/ɒ/)","topic":"03 · 동물 친구들","day":"DAY 008","seq":24,"sentEn":"The red {{fox}} can run.","sentKo":"빨간 여우는 달릴 수 있어요.","img":"fox"},
  {"id":25,"word":"bird","meaning":"새","phonics":"R통제 ir (/ɜːr/)","topic":"03 · 동물 친구들","day":"DAY 009","seq":25,"sentEn":"The blue {{bird}} can fly.","sentKo":"파란 새는 날 수 있어요.","img":"bird"},
  {"id":26,"word":"duck","meaning":"오리","phonics":"이중자음 ck (/k/)","topic":"03 · 동물 친구들","day":"DAY 009","seq":26,"sentEn":"The yellow {{duck}} can swim.","sentKo":"노란 오리는 수영할 수 있어요.","img":"duck"},
  {"id":27,"word":"fish","meaning":"물고기","phonics":"이중자음 sh (/ʃ/)","topic":"03 · 동물 친구들","day":"DAY 009","seq":27,"sentEn":"I see a little {{fish}}.","sentKo":"나는 작은 물고기를 봐요.","img":"fish"},
  {"id":28,"word":"it","meaning":"그것","phonics":"단모음 i (/ɪ/)","topic":"⭐ 사이트워드 ② · 필수 기능어·위치","day":"DAY 010","seq":28,"sentEn":"{{it}} is a red ball.","sentKo":"그것은 빨간 공이에요.","img":"it"},
  {"id":29,"word":"this","meaning":"이것","phonics":"이중자음 th (/ð/)","topic":"⭐ 사이트워드 ② · 필수 기능어·위치","day":"DAY 010","seq":29,"sentEn":"{{this}} is my blue book.","sentKo":"이것은 내 파란 책이에요.","img":"this"},
  {"id":30,"word":"that","meaning":"저것","phonics":"이중자음 th (/ð/)","topic":"⭐ 사이트워드 ② · 필수 기능어·위치","day":"DAY 010","seq":30,"sentEn":"{{that}} is a tall tree.","sentKo":"저것은 큰 나무예요.","img":"that"}
];

export const SEMANTIC_CLUSTERS = [
  { id: "family_people", words: ["man","woman","boy","girl","baby","kid","child","father","mother","grandfather","brother","sister","uncle","aunt","cousin","son","daughter","husband","wife","parent","lady","gentleman","guy","adult","friend","partner","human","people","family"], extras: ["남자","여자","할머니","엄마","아빠","소년","소녀","아기","친구","자매"] },
  { id: "animals", words: ["cat","dog","puppy","pig","cow","ox","fox","bird","duck","fish","bear","lion","tiger","elephant","monkey","rabbit","frog","horse","mouse","rat","chicken","hen","bee","bug","snail","animal","pet"], extras: ["고양이","강아지","토끼","곰","사자","돼지","여우","오리","물고기","새"] },
  { id: "body_parts", words: ["head","face","hair","eye","ear","nose","mouth","lip","chin","tooth","neck","arm","hand","finger","leg","foot","back","body","heart","bone","skin","blood","tail","wing"], extras: ["머리","얼굴","눈","코","입","귀","손","발","팔","다리"] },
  { id: "pronouns_demo", words: ["I","you","he","she","we","they","it","this","that","a(an)","the"], extras: ["내가, 나는","그것","이것","저것","하나의","그~, 저~","당신","우리"] },
  { id: "colors", words: ["red","blue","yellow","green","black","white","pink","brown","gray","color"], extras: ["빨간색","파란색","노란색","초록색","검정색","하얀색"] },
  { id: "food", words: ["apple","banana","grape","orange","bread","cake","cookie","pizza","milk","water","juice","egg","meat"], extras: ["사과","바나나","빵","케이크","우유","물","주스"] }
];

export const SYNONYM_GROUPS = [
  ["남자","(성인) 남자","아저씨"],["여자","숙녀"],["아버지","아빠"],["어머니","엄마"],
  ["아이","어린이"],["개","강아지"],["쥐","생쥐"],["큰","거대한"],["작은"],["빠른"],
  ["말하다","이야기하다"],["보다","바라보다"],["가게","상점","시장"],["집","가정"],
  ["그~","저~","그~, 저~"]
];

export const WORD_CLUSTER_MAP = (() => {
  const m = new Map();
  SEMANTIC_CLUSTERS.forEach(cl => cl.words.forEach(w => m.set(w.toLowerCase(), cl)));
  return m;
})();

export let allWords = STARTER_WORDS.slice();
export let dayGroups = [];
const localStickerBlobs = {};
let stickerBase = '../stickers/';

export function energyBadgeSvg(wordText) {
  const ch = (wordText || '?').slice(0, 2).toUpperCase();
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffd54f"/><stop offset="100%" stop-color="#32a8f7"/></linearGradient></defs><rect width="80" height="80" rx="20" fill="url(#g)"/><circle cx="40" cy="40" r="26" fill="rgba(255,255,255,0.88)"/><text x="40" y="49" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="24" fill="#1252ad">${ch}</text></svg>`
  );
}

export function shuffle(arr) {
  return arr.slice().sort(() => Math.random() - 0.5);
}

// Auto-correct relative sticker paths (e.g. "stickers/") to "../stickers/" since poket_eng.html is one folder below repo root
export function resolveStickerBase(rawBase) {
  let base = String(rawBase || 'stickers/').trim() || 'stickers/';
  if (!base.endsWith('/')) base += '/';
  if (!/^(https?:\/\/|\/|\.\.\/)/i.test(base)) {
    base = '../' + base.replace(/^\.\//, '');
  }
  return base;
}

export function setStickerBase(rawBase) {
  stickerBase = resolveStickerBase(rawBase);
}

// Optional IndexedDB sticker reader (shares word_stickers_local_v1)
export async function loadLocalStickers() {
  try {
    if (!('indexedDB' in window)) return;
    const db = await new Promise((res, rej) => {
      const req = indexedDB.open('word_stickers_local_v1', 1);
      req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains('stickers')) req.result.createObjectStore('stickers'); };
      req.onsuccess = () => res(req.result);
      req.onerror = () => rej(req.error);
    });
    await new Promise(res => {
      const tx = db.transaction('stickers', 'readonly');
      const cur = tx.objectStore('stickers').openCursor();
      cur.onsuccess = e => {
        const c = e.target.result;
        if (c) { localStickerBlobs[String(c.key).toLowerCase()] = URL.createObjectURL(c.value); c.continue(); }
        else res();
      };
      cur.onerror = () => res();
    });
  } catch (e) {}
}

export function getStickerCandidates(w, baseOverride) {
  const stem = String(w.img || w.word || '').replace(/\([^)]*\)/g, '').replace(/\.(png|webp)$/i, '').trim().toLowerCase();
  if (!stem) return [];
  const arr = [];
  if (localStickerBlobs[stem]) arr.push(localStickerBlobs[stem]);
  const base = baseOverride !== undefined ? resolveStickerBase(baseOverride) : stickerBase;
  arr.push(`${base}${encodeURIComponent(stem)}.webp`);
  arr.push(`${base}${encodeURIComponent(stem)}.png`);
  return arr;
}

export function setStickerImg(imgEl, wordObj, baseOverride) {
  const cands = getStickerCandidates(wordObj, baseOverride);
  let i = 0;
  const fallback = energyBadgeSvg(wordObj.word);
  imgEl.onerror = () => {
    if (i < cands.length) imgEl.src = cands[i++];
    else { imgEl.onerror = null; imgEl.src = fallback; }
  };
  if (cands.length) imgEl.src = cands[i++];
  else imgEl.src = fallback;
}

// CSV parser (same as word.html)
export function parseCsv(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

export function buildDayGroups() {
  const map = new Map();
  allWords.forEach(w => {
    const d = w.day || 'DAY 001';
    if (!map.has(d)) map.set(d, { dayCode: d, topic: w.topic, words: [] });
    map.get(d).words.push(w);
  });
  dayGroups = [...map.values()];
}

export async function tryLoadCsvWords(csvUrl) {
  if (!csvUrl || !/^https:\/\//i.test(csvUrl)) {
    allWords = STARTER_WORDS.slice();
    buildDayGroups();
    return;
  }
  try {
    const res = await fetch(csvUrl);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const rows = parseCsv(await res.text());
    if (rows.length < 2) throw new Error('empty');
    const hdr = rows[0].map(h => String(h || '').replace(/^\uFEFF/, '').trim());
    const col = (name, fb) => { const idx = hdr.findIndex(h => h === name); return idx >= 0 ? idx : fb; };
    const iWord = col('단어', 1), iMean = col('한글 뜻', 2), iPh = col('파닉스 핵심 음가', 9);
    const iInc = col('학습포함', 24), iSeq = col('커리큘럼_순번', 25), iDay = col('DAY', 26);
    const iTop = col('학습지_주제', 27), iSEn = col('학습지_문장_영어', 28), iSKo = col('학습지_문장_뜻', 29), iImg = col('이미지파일', 31);
    const parsed = [];
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      if (!r || r.length < 3) continue;
      if (String(r[iInc] || '').trim() === '제외') continue;
      const word = String(r[iWord] || '').trim(), meaning = String(r[iMean] || '').trim();
      if (!word || !meaning) continue;
      parsed.push({
        id: Number(r[0]) || i, word, meaning,
        phonics: String(r[iPh] || '').trim(),
        topic: String(r[iTop] || '기타').trim(),
        day: String(r[iDay] || '').trim(),
        seq: Number(r[iSeq]) || i,
        sentEn: String(r[iSEn] || '').trim() || `I see {{${word}}}.`,
        sentKo: String(r[iSKo] || '').trim() || meaning,
        img: String(r[iImg] || '').trim() || word.toLowerCase()
      });
    }
    if (parsed.length) allWords = parsed;
  } catch (e) {
    allWords = STARTER_WORDS.slice();
  }
  buildDayGroups();
}

// =====================================================================
// DISTRACTOR ALGORITHMS (PRD §2.4 & STAGE 3)
// =====================================================================
export function extractTokens(m) {
  const c = String(m || '').replace(/\([^)]*\)/g, '').replace(/~/g, '').trim();
  const s = new Set(c.split(/[,;:/]+/).map(x => x.trim()).filter(Boolean));
  if (c) s.add(c);
  return s;
}

export function isSynonym(m1, m2) {
  const t1 = extractTokens(m1), t2 = extractTokens(m2);
  for (const x of t1) if (t2.has(x)) return true;
  for (const grp of SYNONYM_GROUPS) {
    let h1 = false, h2 = false;
    for (const g of grp) { if (t1.has(g)) h1 = true; if (t2.has(g)) h2 = true; if (h1 && h2) return true; }
  }
  return false;
}

// PRD §2.4: STAGE 2 — Picture-backed words only, SYNONYM block, max 1 today-word distractor
export function buildStage2Choices(target, todayWords) {
  const tLow = target.word.toLowerCase();
  const todaySet = new Set(todayWords.map(w => w.word.toLowerCase()));
  const picked = [];
  const usedMeanings = [target.meaning];
  let todayUsed = 0;

  const tryAdd = (cand) => {
    if (picked.length >= 3) return false;
    const cl = cand.word.toLowerCase();
    if (cl === tLow || picked.some(p => p.word.toLowerCase() === cl)) return false;
    if (isSynonym(cand.meaning, target.meaning)) return false;
    if (usedMeanings.some(u => isSynonym(cand.meaning, u))) return false;
    const isToday = todaySet.has(cl);
    if (isToday && todayUsed >= 1) return false;
    usedMeanings.push(cand.meaning);
    if (isToday) todayUsed++;
    picked.push(cand);
    return true;
  };

  const cluster = WORD_CLUSTER_MAP.get(tLow);
  if (cluster) {
    const clSet = new Set(cluster.words.map(x => x.toLowerCase()));
    shuffle(allWords.filter(w => clSet.has(w.word.toLowerCase()))).forEach(tryAdd);
  }
  shuffle(allWords.filter(w => w.topic === target.topic)).forEach(tryAdd);
  shuffle(allWords).forEach(tryAdd);
  return shuffle([target, ...picked]);
}

// STAGE 3: Semantic cluster meanings (can include extras)
export function buildStage3Choices(target) {
  const tLow = target.word.toLowerCase();
  const picked = [];
  const usedMeanings = [target.meaning];

  const tryAdd = (wordStr, meanStr) => {
    if (picked.length >= 3) return;
    if (!meanStr || usedMeanings.some(u => isSynonym(meanStr, u))) return;
    usedMeanings.push(meanStr);
    picked.push({ word: wordStr, meaning: meanStr });
  };

  const cluster = WORD_CLUSTER_MAP.get(tLow);
  if (cluster) {
    const clSet = new Set(cluster.words.map(x => x.toLowerCase()));
    const pool = [
      ...allWords.filter(w => w.word.toLowerCase() !== tLow && clSet.has(w.word.toLowerCase())).map(w => ({ word: w.word, meaning: w.meaning })),
      ...(cluster.extras || []).map((ex, i) => ({ word: `__ex_${i}`, meaning: ex }))
    ];
    shuffle(pool).forEach(c => tryAdd(c.word, c.meaning));
  }
  shuffle(allWords.filter(w => w.word.toLowerCase() !== tLow)).forEach(c => tryAdd(c.word, c.meaning));
  return shuffle([{ word: target.word, meaning: target.meaning }, ...picked]);
}
