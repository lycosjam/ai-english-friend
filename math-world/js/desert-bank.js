/* =========================================================
   js/desert-bank.js · 통합 상식·영단어 출제 엔진 (16문항 공유 덱)
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const TRIVIA_SUBJECTS = ['science', 'society', 'history', 'general', 'nonsense'];
  const DEFAULT_QUOTAS = { english: 6, science: 2, society: 2, history: 2, general: 2, nonsense: 2 };
  const EN_TYPES = ['en_to_ko', 'ko_to_en', 'sentence_blank'];
  const DAILY_KEY_PREFIX = 'mw_desert_daily_words_v2_';

  const sharedDecks = new Map();
  let cachedTriviaCount = 0;
  let cachedWordsRef = null;

  const shuffle = (arr) => {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  const cleanWord = (t) => String(t || '').replace(/\{\{|\}\}|\([^)]*\)/g, '').trim();
  const wordKey = (t) => cleanWord(t).toLowerCase();
  const stemKo = (tok) => (tok.length >= 4 && tok.endsWith('하다') ? tok.slice(0, -2) : tok);
  const meaningTokens = (m) => String(m || '').replace(/\([^)]*\)/g, '').split(/[,;/·]/)
    .map((s) => s.replace(/^~\s*/, '').trim().toLowerCase()).filter(Boolean);

  function isSimilarMeaning(a, b) {
    const sa = String(a || '').trim().toLowerCase();
    const sb = String(b || '').trim().toLowerCase();
    if (!sa || !sb) return false;
    if (sa === sb) return true;
    const ta = meaningTokens(sa);
    const tb = meaningTokens(sb);
    for (const x of ta) {
      const kx = stemKo(x);
      for (const y of tb) {
        if (x === y || (kx.length >= 2 && kx === stemKo(y))) return true;
      }
    }
    return false;
  }

  function getLoader() {
    if (WorldApp.quizPoolLoader) return WorldApp.quizPoolLoader;
    const fJson = (u) => fetch(u, { cache: 'no-cache' }).then((r) => r.json());
    return {
      loadManifest: () => fJson('./data/quiz-manifest.json'),
      loadEnglishWords: () => fJson('./data/english/words-852.json'),
      loadTriviaPool: () => fJson('./data/desert-questions.json')
    };
  }

  function getTodayFixedWords(profileId, wordPool) {
    const pool = Array.isArray(wordPool) && wordPool.length ? wordPool : (cachedWordsRef || []);
    if (!pool.length) return [];
    const d = new Date();
    const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const pid = String(profileId || 'p1');
    const sKey = DAILY_KEY_PREFIX + pid;
    try {
      const p = JSON.parse((global.localStorage && global.localStorage.getItem(sKey)) || 'null');
      if (p && p.date === today && Array.isArray(p.words) && p.words.length === 3) {
        const valid = p.words.map((w) => pool.find((it) => wordKey(it.word) === wordKey(w))).filter(Boolean);
        if (valid.length === 3) return valid;
      }
    } catch (_) {}
    let h = 0;
    const seed = today + ':' + pid;
    for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
    const idx = h % pool.length;
    const chosen = [pool[idx], pool[(idx + 17) % pool.length], pool[(idx + 41) % pool.length]];
    try {
      if (global.localStorage) global.localStorage.setItem(sKey, JSON.stringify({ date: today, words: chosen.map((c) => c.word) }));
    } catch (_) {}
    return chosen;
  }

  function filterEnglishWords(allWords, phonicsGroups, topics) {
    const pg = Array.isArray(phonicsGroups) ? phonicsGroups.filter(Boolean) : [];
    const tp = Array.isArray(topics) ? topics.filter(Boolean) : [];
    if (!pg.length && !tp.length) return allWords;
    const pgSet = pg.length ? new Set(pg) : null;
    const tpSet = tp.length ? new Set(tp) : null;
    if (pgSet && tpSet) {
      const inter = allWords.filter((w) => pgSet.has(w.phonicsGroup) && tpSet.has(w.topic));
      if (inter.length) return inter;
      const union = allWords.filter((w) => pgSet.has(w.phonicsGroup) || tpSet.has(w.topic));
      return union.length ? union : allWords;
    }
    const matched = allWords.filter((w) => (pgSet ? pgSet.has(w.phonicsGroup) : tpSet.has(w.topic)));
    return matched.length ? matched : allWords;
  }

  function extractWrongKeys(wrongWords) {
    const seen = new Set();
    const add = (v) => { const k = wordKey(v); if (k) seen.add(k); };
    if (Array.isArray(wrongWords)) wrongWords.forEach((it) => add(typeof it === 'string' ? it : (it && it.word)));
    else if (wrongWords && typeof wrongWords === 'object') Object.keys(wrongWords).forEach((k) => { if (wrongWords[k]) add(k); });
    return Array.from(seen);
  }

  function pickDistractors(entry, preferredPool, fullPool, need) {
    const chosen = [];
    const usedKeys = new Set([wordKey(entry.word)]);
    const usedMeanings = [entry.meaning];
    const tryPool = (pool) => {
      if (chosen.length >= need || !Array.isArray(pool)) return;
      for (const c of shuffle(pool)) {
        if (chosen.length >= need) break;
        const ck = c && c.word && c.meaning ? wordKey(c.word) : '';
        if (!ck || usedKeys.has(ck) || usedMeanings.some((m) => isSimilarMeaning(m, c.meaning))) continue;
        usedKeys.add(ck);
        usedMeanings.push(c.meaning);
        chosen.push(c);
      }
    };
    tryPool(preferredPool);
    if (chosen.length < need) tryPool(fullPool);
    return chosen;
  }

  function getKoInitialHint(meaning) {
    const first = String(meaning || '').replace(/\([^)]*\)/g, '').split(/[,;/·(（]/)[0].replace(/^~\s*/, '').trim();
    if (!first) return '';
    const CHO = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
    let initials = '';
    for (let i = 0; i < first.length; i++) {
      const code = first.charCodeAt(i);
      if (code >= 0xAC00 && code <= 0xD7A3) {
        initials += CHO[Math.floor((code - 0xAC00) / 588)];
      }
    }
    return initials ? `한글 뜻 초성은 「${initials}」예요!` : '';
  }

  function buildHelpfulEnglishHint(entry, qType, cleanW) {
    const cleanTopic = String((entry && entry.topic) || '')
      .replace(/^[^·]*·\s*/, '')
      .replace(/^\d+\s*[.\-·]?\s*/, '')
      .trim();
    const w = String(cleanW || '').trim();
    const firstChar = w ? w.charAt(0) : '';
    const lastChar = w ? w.charAt(w.length - 1) : '';

    if (qType === 'ko_to_en') {
      if (w.length >= 3) {
        return `「${firstChar}」로 시작하고 「${lastChar}」로 끝나는 영단어예요!`;
      }
      if (firstChar) {
        return `「${firstChar}」로 시작하는 영단어예요!`;
      }
      return '소리와 뜻을 잘 떠올려 보세요!';
    }

    if (qType === 'sentence_blank') {
      if (firstChar) {
        return `빈칸에는 「${entry.meaning}」라는 뜻의 「${firstChar}」로 시작하는 단어가 들어가요!`;
      }
      return `빈칸에는 「${entry.meaning}」라는 뜻의 단어가 들어가요!`;
    }

    const koHint = getKoInitialHint(entry && entry.meaning);
    if (cleanTopic && koHint) {
      return `「${cleanTopic}」과 관련된 말이에요. ${koHint}`;
    }
    if (cleanTopic) {
      return `「${cleanTopic}」과 관련된 말이에요.`;
    }
    if (koHint) {
      return koHint;
    }
    return '소리와 예문의 상황을 잘 떠올려 보세요!';
  }

  function buildEnglishQuestion(entry, requestedType, preferredPool, fullPool, idx) {
    let qType = EN_TYPES.includes(requestedType) ? requestedType : 'en_to_ko';
    if (qType === 'sentence_blank' && !entry.hasGoodSentence) qType = idx % 2 === 0 ? 'en_to_ko' : 'ko_to_en';
    const dist = pickDistractors(entry, preferredPool, fullPool, 3);
    const cleanW = cleanWord(entry.word);
    const base = {
      num: idx + 1,
      id: `EN_${qType}_${entry.id || idx}_${Math.random().toString(36).slice(2, 6)}`,
      kind: 'english', cashReward: 10, subject: '영어', subjectId: 'english',
      type: 'english_choice', wordType: qType, quizType: qType, wordId: entry.id,
      word: entry.word, cleanWord: cleanW, meaning: entry.meaning,
      phonicsGroup: entry.phonicsGroup || '', topic: entry.topic || '',
      isReviewWrong: !!entry._isReviewWrong,
      hint: buildHelpfulEnglishHint(entry, qType, cleanW),
      explanation: `${cleanW} 의 뜻은 「${entry.meaning}」 이에요.`
    };
    if (qType === 'ko_to_en') {
      return Object.assign(base, {
        question: entry.meaning, answer: cleanW,
        options: shuffle([cleanW].concat(dist.map((d) => cleanWord(d.word)))),
        promptLang: 'ko-KR', optionLang: 'en-US', speakLang: 'ko-KR',
        speechText: entry.meaning, subGuide: '알맞은 영단어를 골라 보세요!'
      });
    }
    if (qType === 'sentence_blank') {
      const blankSent = String(entry.sentEn || '').replace(/\{\{[^}]+\}\}/g, '_____');
      return Object.assign(base, {
        question: blankSent, subPrompt: entry.sentKo || '',
        fullSentenceEn: String(entry.sentEn || '').replace(/\{\{|\}\}/g, ''),
        options: shuffle([cleanW].concat(dist.map((d) => cleanWord(d.word)))),
        answer: cleanW, promptLang: 'en-US', optionLang: 'en-US', speakLang: 'en-US',
        speechText: blankSent.replace(/_____/g, '...'),
        subGuide: '빈칸에 알맞은 영단어를 골라 보세요!'
      });
    }
    return Object.assign(base, {
      question: entry.word, answer: entry.meaning,
      options: shuffle([entry.meaning].concat(dist.map((d) => d.meaning))),
      promptLang: 'en-US', optionLang: 'ko-KR', speakLang: 'en-US',
      speechText: cleanW, subGuide: '알맞은 한글 뜻을 골라 보세요!'
    });
  }

  function getTodayDateKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getDailyWordPool(limit, filtered, allWords, opts) {
    const n = Math.max(1, Math.min(20, Math.floor(Number(limit) || 0)));
    const today = getTodayDateKey();
    const pid = String(opts.profileId || 'p1');
    const filterSig = JSON.stringify({
      n,
      pg: (opts.phonicsGroups || []).slice().sort(),
      tp: (opts.topics || []).slice().sort(),
      sbOnly: opts.englishTypes && opts.englishTypes.length === 1 && opts.englishTypes[0] === 'sentence_blank'
    });
    const sKey = 'mw_desert_daily_pool_v3_' + pid;

    try {
      const saved = JSON.parse((global.localStorage && global.localStorage.getItem(sKey)) || 'null');
      if (saved && saved.date === today && saved.filterSig === filterSig && Array.isArray(saved.words) && saved.words.length === n) {
        const wrongSet = new Set(opts.prioritizeWrong ? extractWrongKeys(opts.wrongWords) : []);
        const resolved = saved.words
          .map((wk) => allWords.find((w) => wordKey(w.word) === wordKey(wk)))
          .filter(Boolean)
          .map((w) => (wrongSet.has(wordKey(w.word)) ? Object.assign({}, w, { _isReviewWrong: true }) : w));
        if (resolved.length === n) return resolved;
      }
    } catch (_) {}

    const picked = [];
    const used = new Set();
    if (opts.prioritizeWrong) {
      const wSet = new Set(extractWrongKeys(opts.wrongWords));
      if (wSet.size) {
        let cands = filtered.filter((w) => wSet.has(wordKey(w.word)) && !used.has(wordKey(w.word)));
        if (!cands.length) cands = allWords.filter((w) => wSet.has(wordKey(w.word)) && !used.has(wordKey(w.word)));
        shuffle(cands).slice(0, Math.min(n, Math.ceil(n * 0.5))).forEach((w) => {
          used.add(wordKey(w.word));
          picked.push(Object.assign({}, w, { _isReviewWrong: true }));
        });
      }
    }
    const fill = (pool) => {
      for (const w of shuffle(pool)) {
        if (picked.length >= n) break;
        const k = wordKey(w.word);
        if (!used.has(k)) { used.add(k); picked.push(w); }
      }
    };
    if (opts.englishTypes && opts.englishTypes.length === 1 && opts.englishTypes[0] === 'sentence_blank' && picked.length < n) {
      fill(filtered.filter((w) => w.hasGoodSentence));
    }
    if (picked.length < n) fill(filtered);
    if (picked.length < n) fill(allWords);

    const finalPool = picked.slice(0, n);
    try {
      if (global.localStorage && finalPool.length) {
        global.localStorage.setItem(sKey, JSON.stringify({
          date: today,
          filterSig,
          words: finalPool.map((w) => w.word)
        }));
      }
    } catch (_) {}
    return finalPool;
  }

  function selectEnglishEntries(quota, filtered, allWords, opts, excludeKeys) {
    if (quota <= 0 || !allWords.length) return [];

    // 하루 지정 영단어 수 제한이 켜져 있으면(>0) 오늘 고정된 N개 단어만 반복 출제
    const dailyLimit = Math.max(0, Math.floor(Number(opts.dailyWordLimit) || 0));
    if (dailyLimit > 0) {
      const dailyPool = getDailyWordPool(dailyLimit, filtered, allWords, opts);
      if (dailyPool.length) {
        const picked = [];
        while (picked.length < quota) {
          const batch = shuffle(dailyPool);
          for (const w of batch) {
            if (picked.length >= quota) break;
            picked.push(w);
          }
        }
        return picked.slice(0, quota);
      }
    }

    const picked = [];
    const used = new Set(excludeKeys || []);
    if (opts.prioritizeWrong) {
      const wSet = new Set(extractWrongKeys(opts.wrongWords));
      if (wSet.size) {
        let cands = filtered.filter((w) => wSet.has(wordKey(w.word)) && !used.has(wordKey(w.word)));
        if (!cands.length) cands = allWords.filter((w) => wSet.has(wordKey(w.word)) && !used.has(wordKey(w.word)));
        shuffle(cands).slice(0, Math.ceil(quota * 0.5)).forEach((w) => {
          used.add(wordKey(w.word));
          picked.push(Object.assign({}, w, { _isReviewWrong: true }));
        });
      }
    }
    const fill = (pool) => {
      for (const w of shuffle(pool)) {
        if (picked.length >= quota) break;
        const k = wordKey(w.word);
        if (!used.has(k)) { used.add(k); picked.push(w); }
      }
    };
    if (opts.englishTypes.length === 1 && opts.englishTypes[0] === 'sentence_blank' && picked.length < quota) {
      fill(filtered.filter((w) => w.hasGoodSentence));
    }
    if (picked.length < quota) fill(filtered);
    if (picked.length < quota) fill(allWords);
    while (picked.length < quota && filtered.length) picked.push(filtered[picked.length % filtered.length]);
    return picked.slice(0, quota);
  }

  function buildTriviaQuestions(pool, need, seenSet, usedBatch) {
    if (need <= 0 || !pool.length) return { items: [], resetSeen: false };
    const avail = pool.filter((q) => !usedBatch.has(q.id));
    const src = avail.length >= need ? avail : pool;
    const unseen = src.filter((q) => !seenSet[q.id]);
    let picked = [];
    let resetSeen = false;
    if (unseen.length >= need) {
      picked = shuffle(unseen).slice(0, need);
    } else {
      resetSeen = true;
      const head = shuffle(unseen);
      const local = new Set(head.map((q) => q.id));
      picked = head.concat(shuffle(src.filter((q) => !local.has(q.id)))).slice(0, Math.min(need, src.length));
    }
    return {
      resetSeen,
      items: picked.map((q) => {
        usedBatch.add(q.id);
        return {
          id: q.id, kind: 'trivia', cashReward: 5, subjectId: q.subjectId || '',
          subject: q.subject, subLevel: q.subLevel || '1-2학년', type: q.type,
          question: q.question, hint: q.hint,
          options: q.type === 'ox' ? ['O', 'X'] : shuffle(q.options),
          answer: q.answer, explanation: q.explanation,
          speakLang: 'ko-KR', promptLang: 'ko-KR', optionLang: 'ko-KR'
        };
      })
    };
  }

  function normalizeCtx(ctx) {
    ctx = ctx || {};
    const rawQ = ctx.quotas || {};
    const extraKeys = Object.keys(rawQ).filter((k) => k && k !== 'english' && !TRIVIA_SUBJECTS.includes(k));
    const triviaKeys = TRIVIA_SUBJECTS.concat(extraKeys);
    const hasCustom = Object.keys(rawQ).length > 0;
    const quotas = {};
    let sum = 0;
    ['english'].concat(triviaKeys).forEach((k) => {
      quotas[k] = hasCustom ? Math.max(0, Number(rawQ[k]) || 0) : (DEFAULT_QUOTAS[k] || 0);
      sum += quotas[k];
    });
    if (sum === 0) Object.assign(quotas, DEFAULT_QUOTAS);

    const en = ctx.english || ctx.englishFilter || {};
    const phonicsGroups = Array.isArray(en.phonicsGroups) ? en.phonicsGroups : (ctx.phonicsGroups || []);
    const topics = Array.isArray(en.topics) ? en.topics : (ctx.topics || []);
    const rawT = en.wordTypes || en.types || en.quizTypes || ctx.wordTypes || ctx.englishTypes;
    const englishTypes = typeof rawT === 'string' && EN_TYPES.includes(rawT)
      ? [rawT]
      : (Array.isArray(rawT) && rawT.some((t) => EN_TYPES.includes(t)) ? rawT.filter((t) => EN_TYPES.includes(t)) : EN_TYPES.slice());
    const prioritizeWrong = Boolean(en.prioritizeWrong != null ? en.prioritizeWrong : (ctx.prioritizeWrong != null ? ctx.prioritizeWrong : true));
    const rawDaily = en.dailyWordLimit != null ? en.dailyWordLimit : ctx.dailyWordLimit;
    const dailyWordLimit = rawDaily != null && Number.isFinite(Number(rawDaily))
      ? Math.max(0, Math.min(20, Math.floor(Number(rawDaily))))
      : 5;
    const levelsMap = ctx.levels || ctx.levelsBySubject || {};
    const defaultLevels = ctx.levelIds || null;
    const configSig = ctx.configSig ? String(ctx.configSig) : JSON.stringify({
      q: quotas, lv: levelsMap, dlv: defaultLevels,
      pg: phonicsGroups.slice().sort(), tp: topics.slice().sort(),
      et: englishTypes.slice().sort(), pw: prioritizeWrong, dl: dailyWordLimit,
      day: dailyWordLimit > 0 ? getTodayDateKey() : ''
    });
    return {
      profileId: String(ctx.profileId || 'default'),
      configSig, quotas, triviaKeys, levelsMap, defaultLevels, phonicsGroups, topics, englishTypes,
      prioritizeWrong, dailyWordLimit, wrongWords: ctx.wrongWords || en.wrongWords || [],
      seenIds: Array.isArray(ctx.seenIds) ? ctx.seenIds : []
    };
  }

  function buildFullDeck(cfg, excludeTrivia, excludeWords) {
    const loader = getLoader();
    const seenSet = Object.fromEntries(cfg.seenIds.map((id) => [id, true]));
    const usedTrivia = new Set(excludeTrivia || []);
    const triviaList = Array.isArray(cfg.triviaKeys) && cfg.triviaKeys.length ? cfg.triviaKeys : TRIVIA_SUBJECTS;
    const tasks = triviaList.filter((sid) => cfg.quotas[sid] > 0).map((sid) =>
      loader.loadTriviaPool(sid, cfg.levelsMap[sid] != null ? cfg.levelsMap[sid] : cfg.defaultLevels)
        .then((pool) => ({ kind: 'trivia', sid, pool }))
    );
    if (cfg.quotas.english > 0) {
      tasks.push(loader.loadEnglishWords().then((w) => ({ kind: 'english', words: (cachedWordsRef = Array.isArray(w) ? w : []) })));
    }
    return Promise.all(tasks).then((results) => {
      const items = [];
      let resetSeen = false;
      let totalBankSize = 0;
      results.forEach((res) => {
        if (res.kind === 'trivia') {
          totalBankSize += res.pool.length;
          const b = buildTriviaQuestions(res.pool, cfg.quotas[res.sid], seenSet, usedTrivia);
          if (b.resetSeen) resetSeen = true;
          items.push(...b.items);
        } else {
          const allW = res.words;
          totalBankSize += allW.length;
          const filtered = filterEnglishWords(allW, cfg.phonicsGroups, cfg.topics);
          const entries = selectEnglishEntries(cfg.quotas.english, filtered, allW, cfg, excludeWords);
          const cycle = shuffle(cfg.englishTypes);
          const reqTypes = entries.map((_, i) => cycle[i % cycle.length]);
          const ordE = entries.filter((e) => e.hasGoodSentence).concat(entries.filter((e) => !e.hasGoodSentence));
          const ordT = reqTypes.filter((t) => t === 'sentence_blank').concat(reqTypes.filter((t) => t !== 'sentence_blank'));
          ordE.forEach((e, i) => items.push(buildEnglishQuestion(e, ordT[i], filtered, allW, i)));
        }
      });
      return { items: shuffle(items), resetSeen, totalBankSize };
    });
  }

  function pickFromSharedDeck(count, ctx) {
    const need = Math.max(1, Number(count) || 10);
    const cfg = normalizeCtx(ctx);
    let state = sharedDecks.get(cfg.profileId);
    if (!state || state.configSig !== cfg.configSig) {
      let restoredQueue = [];
      try {
        if (WorldApp.state && typeof WorldApp.state.getNonMathDeck === 'function') {
          const saved = WorldApp.state.getNonMathDeck(cfg.profileId);
          if (saved && saved.configSig === cfg.configSig && Array.isArray(saved.items) && saved.items.length) {
            restoredQueue = saved.items.slice();
          }
        }
      } catch (_) {}
      state = { configSig: cfg.configSig, queue: restoredQueue, resetSeen: false, totalBankSize: 0 };
      sharedDecks.set(cfg.profileId, state);
    }
    const ensure = () => {
      if (state.queue.length >= need) return Promise.resolve();
      const qTrivia = state.queue.filter((q) => q.kind === 'trivia').map((q) => q.id);
      const qWords = state.queue.filter((q) => q.kind === 'english').map((q) => wordKey(q.word));
      return buildFullDeck(cfg, qTrivia, qWords).then((b) => {
        if (!b.items.length) return;
        state.queue = state.queue.concat(b.items);
        state.resetSeen = state.resetSeen || b.resetSeen;
        state.totalBankSize = b.totalBankSize;
        if (state.queue.length < need) return ensure();
      });
    };
    return ensure().then(() => {
      const taken = state.queue.splice(0, need).map((it, i) => Object.assign({}, it, { num: i + 1 }));
      const resetSeen = state.resetSeen;
      state.resetSeen = false;
      try {
        if (WorldApp.state && typeof WorldApp.state.saveNonMathDeck === 'function') {
          WorldApp.state.saveNonMathDeck({ configSig: state.configSig, items: state.queue }, cfg.profileId);
        }
      } catch (_) {}
      return {
        questions: taken, remainingInDeck: state.queue.length,
        configSig: state.configSig, resetSeen, totalBankSize: state.totalBankSize,
        usedTriviaIds: taken.filter((q) => q.kind === 'trivia').map((q) => q.id)
      };
    });
  }

  function load() {
    const loader = getLoader();
    return loader.loadManifest()
      .then((m) => Promise.all(((m && m.subjects) || []).map((s) => loader.loadTriviaPool(s.id))))
      .then((chunks) => {
        const all = chunks.flat();
        cachedTriviaCount = all.length;
        return all;
      });
  }

  function pickQuestions(count, seenIds, opts) {
    opts = opts || {};
    const totalNeed = Math.max(1, Number(count) || 10);
    const wordCount = Math.min(totalNeed, Math.max(0, Number(opts.wordCount != null ? opts.wordCount : 3)));
    return Promise.all([load(), getLoader().loadEnglishWords()]).then(([allTrivia, words]) => {
      const allWords = (cachedWordsRef = Array.isArray(words) ? words : []);
      const seenSet = Object.fromEntries((seenIds || []).map((id) => [id, true]));
      const tBuilt = buildTriviaQuestions(allTrivia, Math.max(0, totalNeed - wordCount), seenSet, new Set());
      const daily = wordCount > 0 ? getTodayFixedWords(opts.profileId, allWords).slice(0, wordCount) : [];
      const wQs = daily.map((e, i) => buildEnglishQuestion(e, 'en_to_ko', allWords, allWords, i));
      const questions = shuffle(tBuilt.items.concat(wQs)).map((it, i) => Object.assign({}, it, { num: i + 1 }));
      return { totalBankSize: allTrivia.length, resetSeen: tBuilt.resetSeen, dailyWords: daily.map((w) => w.word), questions };
    });
  }

  WorldApp.desertBank = {
    load, pickQuestions, pickFromSharedDeck,
    resetSharedDeck: (pid) => (pid ? sharedDecks.delete(String(pid)) : sharedDecks.clear()),
    getTodayFixedWords,
    getTotalCount: () => cachedTriviaCount
  };
})(typeof window !== 'undefined' ? window : globalThis);
