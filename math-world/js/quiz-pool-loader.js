/* =========================================================
   js/quiz-pool-loader.js · 상식·영단어 정적 JSON 지연 로더 & 메모리 캐시
   - 선택된 영역·등급 JSON만 지연 로딩(Lazy Load)
   - Map 기반 메모리 캐시로 동일 URL 중복 fetch 방지
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

  const MANIFEST_URL = './data/quiz-manifest.json';
  const ENGLISH_INDEX_URL = './data/english/words-index.json';
  const ENGLISH_WORDS_URL = './data/english/words-852.json';

  const cache = new Map();

  function fetchJson(url) {
    if (cache.has(url)) return cache.get(url);
    const req = fetch(url, { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status + ' (' + url + ')');
        return res.json();
      })
      .catch(function (err) {
        cache.delete(url);
        throw err;
      });
    cache.set(url, req);
    return req;
  }

  function normalizeTriviaItem(raw, idx, subjectId, subLevelId) {
    const type = raw && raw.type === 'ox' ? 'ox' : 'choice';
    const baseOpts = Array.isArray(raw && raw.options) && raw.options.length
      ? raw.options.slice()
      : (type === 'ox' ? ['O', 'X'] : []);
    return {
      id: String((raw && raw.id) || ('T_' + subjectId + '_' + (idx + 1))),
      level: Number(raw && raw.level) || 1,
      grade: String((raw && raw.grade) || '초등 1~2학년'),
      subLevel: String((raw && raw.subLevel) || subLevelId || '1-2학년'),
      subjectId: String(subjectId || ''),
      subject: String((raw && raw.subject) || '일반상식'),
      type: type,
      question: String((raw && raw.question) || ''),
      hint: String((raw && raw.hint) || ''),
      options: baseOpts,
      answer: String((raw && raw.answer) || ''),
      explanation: String((raw && raw.explanation) || '')
    };
  }

  function loadManifest() {
    return fetchJson(MANIFEST_URL);
  }

  function loadEnglishIndex() {
    return fetchJson(ENGLISH_INDEX_URL);
  }

  function loadEnglishWords() {
    return fetchJson(ENGLISH_WORDS_URL);
  }

  function loadTriviaPool(subjectId, levelIds) {
    const key = String(subjectId || '').trim();
    if (!key) return Promise.resolve([]);

    return loadManifest().then(function (manifest) {
      const subjects = Array.isArray(manifest && manifest.subjects) ? manifest.subjects : [];
      const subj = subjects.find(function (s) {
        return s.id === key || s.label === key;
      });
      if (!subj || !Array.isArray(subj.levels) || !subj.levels.length) {
        return [];
      }

      let wantedSet = null;
      if (typeof levelIds === 'string' && levelIds.trim()) {
        wantedSet = new Set([levelIds.trim()]);
      } else if (Array.isArray(levelIds) && levelIds.length > 0) {
        wantedSet = new Set(levelIds.map(function (lv) { return String(lv).trim(); }).filter(Boolean));
        if (wantedSet.size === 0) wantedSet = null;
      }

      const targetLevels = wantedSet
        ? subj.levels.filter(function (lv) { return wantedSet.has(lv.id); })
        : subj.levels.slice();

      if (!targetLevels.length) return [];

      return Promise.all(targetLevels.map(function (lv) {
        return fetchJson(lv.file).then(function (arr) {
          if (!Array.isArray(arr)) return [];
          return arr.map(function (item, idx) {
            return normalizeTriviaItem(item, idx, subj.id, lv.id);
          });
        });
      })).then(function (chunks) {
        const merged = [];
        for (let i = 0; i < chunks.length; i++) {
          for (let j = 0; j < chunks[i].length; j++) {
            merged.push(chunks[i][j]);
          }
        }
        return merged;
      });
    });
  }

  function clearCache() {
    cache.clear();
  }

  WorldApp.quizPoolLoader = {
    loadManifest: loadManifest,
    loadEnglishIndex: loadEnglishIndex,
    loadEnglishWords: loadEnglishWords,
    loadTriviaPool: loadTriviaPool,
    clearCache: clearCache
  };
})(typeof window !== 'undefined' ? window : globalThis);
