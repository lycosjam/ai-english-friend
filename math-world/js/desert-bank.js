/* =========================================================
   js/desert-bank.js · 사막 던전(초등 1~2학년 일반 상식) 문제 은행 로더
   - ./data/desert-questions.json 을 비동기 로드·캐시 (추후 문제 수가 수백~수천 개로 늘어나도 그대로 대응)
   - 매 입장 시 아직 안 푼 문제를 우선 랜덤 출제하고, 모두 풀면 자연스럽게 새 사이클로 셔플
   - 객관식(choice) 보기는 매번 랜덤 순서로 섞어 출제 (O/X는 O, X 고정)
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

  const DATA_URL = './data/desert-questions.json?v=20261206e';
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

  function pickQuestions(count, seenIds) {
    const need = Math.max(1, Number(count) || 15);
    return load().then(function (all) {
      const seenSet = {};
      (seenIds || []).forEach(function (id) { seenSet[id] = true; });

      const unseen = all.filter(function (q) { return !seenSet[q.id]; });
      let picked = [];
      let resetSeen = false;

      if (unseen.length >= need) {
        picked = shuffle(unseen).slice(0, need);
      } else {
        // 남은 미출제 문제를 먼저 모두 넣고, 부족한 만큼 이미 본 문제에서 중복 없이 채움
        resetSeen = true;
        const firstPart = shuffle(unseen);
        const usedIds = {};
        firstPart.forEach(function (q) { usedIds[q.id] = true; });
        const rest = shuffle(all.filter(function (q) { return !usedIds[q.id]; }));
        picked = firstPart.concat(rest).slice(0, Math.min(need, all.length));
      }

      const questions = picked.map(function (q, idx) {
        const opts = q.type === 'ox' ? ['O', 'X'] : shuffle(q.options);
        return {
          num: idx + 1,
          id: q.id,
          subject: q.subject,
          type: q.type,
          question: q.question,
          hint: q.hint,
          options: opts,
          answer: q.answer,
          explanation: q.explanation
        };
      });

      return {
        totalBankSize: all.length,
        resetSeen: resetSeen,
        questions: questions
      };
    });
  }

  WorldApp.desertBank = {
    load: load,
    pickQuestions: pickQuestions,
    getTotalCount: function () { return cachedList ? cachedList.length : 0; }
  };
})(window);
