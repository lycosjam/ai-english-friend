/* =========================================================
   math-world/js/parent/quiz-config-meta.js
   - parent-settings-quiz.js 전용 메타/스타일/정규화 유틸 (패턴 A)
   - WorldApp._parentQuizMeta 등록
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

  const TOTAL_TARGET = 16;

  const DEFAULT_SUBJECT_ROWS = [
    { key: 'english', icon: '🔤', label: '영어', hasLevels: false },
    { key: 'science', icon: '🔬', label: '과학', hasLevels: true },
    { key: 'society', icon: '🏘️', label: '사회', hasLevels: true },
    { key: 'history', icon: '🏛️', label: '한국역사', hasLevels: true },
    { key: 'general', icon: '💡', label: '일반상식', hasLevels: true },
    { key: 'nonsense', icon: '😆', label: '넌센스', hasLevels: true }
  ];

  const WORD_TYPE_ITEMS = [
    { id: 'en_to_ko', label: '영→한 뜻' },
    { id: 'ko_to_en', label: '한→영 단어' },
    { id: 'sentence_blank', label: '예문 빈칸' }
  ];

  const DEFAULT_LEVELS = [{ id: '1-2학년', label: '1-2학년', count: 0 }];

  let cachedMeta = null;
  let metaPromise = null;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function clone(o) {
    return JSON.parse(JSON.stringify(o));
  }

  function injectStyles() {
    if (typeof document === 'undefined' || document.getElementById('mw-parent-quiz-ui-style')) return;
    const st = document.createElement('style');
    st.id = 'mw-parent-quiz-ui-style';
    st.textContent = [
      '.pq-wrap { display:flex; flex-direction:column; gap:10px; }',
      '.pq-sum-bar { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:9px 12px; border-radius:12px; font-size:13px; font-weight:800; }',
      '.pq-sum-bar.is-ok { background:#DCFCE7; color:#166534; border:1px solid #86EFAC; }',
      '.pq-sum-bar.is-err { background:#FEF2F2; color:#B91C1C; border:1px solid #FCA5A5; }',
      '.pq-rows { display:flex; flex-direction:column; gap:5px; }',
      '.pq-row { padding:6px 8px; border-radius:11px; background:#F8FAFC; border:1px solid #E2E8F0; display:flex; align-items:center; justify-content:space-between; gap:6px; }',
      '.pq-subj-name { font-size:13px; font-weight:800; color:#0F172A; display:inline-flex; align-items:center; gap:3px; white-space:nowrap; min-width:68px; flex-shrink:0; }',
      '.pq-lv-nav { display:inline-flex; align-items:center; gap:2px; background:#EFF6FF; border:1px solid #BFDBFE; border-radius:9px; padding:2px; flex-shrink:0; }',
      '.pq-lv-arrow { width:26px; height:28px; border:none; border-radius:7px; background:#FFFFFF; color:#1D4ED8; font-size:14px; font-weight:900; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; padding:0; }',
      '.pq-lv-arrow:active { background:#DBEAFE; }',
      '.pq-lv-label { min-width:52px; text-align:center; font-size:11.5px; font-weight:800; color:#1D4ED8; padding:0 3px; white-space:nowrap; }',
      '.pq-lv-static { font-size:11px; font-weight:700; color:#1D4ED8; background:#EFF6FF; border:1px solid #BFDBFE; border-radius:8px; padding:4px 7px; white-space:nowrap; }',
      '.pq-stepper { display:inline-flex; align-items:center; gap:3px; flex-shrink:0; }',
      '.pq-step-btn { width:32px; height:32px; border-radius:8px; border:1.5px solid #CBD5E1; background:#FFFFFF; color:#0F172A; font-size:16px; font-weight:900; cursor:pointer; line-height:1; padding:0; }',
      '.pq-step-btn:disabled { opacity:0.35; cursor:not-allowed; }',
      '.pq-step-val { min-width:22px; text-align:center; font-size:14.5px; font-weight:900; color:#1D4ED8; }',
      '.pq-eng-card { border:1px solid #CBD5E1; border-radius:12px; background:#FFFFFF; padding:10px; display:flex; flex-direction:column; gap:8px; }',
      '.pq-eng-title { font-size:13px; font-weight:800; color:#1E293B; display:flex; align-items:center; justify-content:space-between; }',
      '.pq-daily-row { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:6px 9px; border-radius:10px; background:#F0F9FF; border:1px solid #BAE6FD; font-size:12.5px; font-weight:800; color:#0369A1; }',
      '.pq-daily-val { min-width:48px; text-align:center; font-size:13px; font-weight:900; color:#0284C7; }',
      '.pq-seg-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:5px; }',
      '.pq-seg-btn { min-height:36px; padding:5px 4px; border-radius:9px; border:1.5px solid #CBD5E1; background:#F8FAFC; color:#475569; font-size:11.5px; font-weight:800; cursor:pointer; text-align:center; }',
      '.pq-seg-btn.is-on { background:#DBEAFE; border-color:#2563EB; color:#1D4ED8; }',
      '.pq-toggle-row { min-height:38px; display:flex; align-items:center; justify-content:space-between; gap:8px; padding:6px 9px; border-radius:10px; background:#FFFBEB; border:1px solid #FDE68A; font-size:12.5px; font-weight:800; color:#92400E; cursor:pointer; }',
      '.pq-sub-details { border:1px solid #E2E8F0; border-radius:10px; background:#F8FAFC; padding:5px 9px; }',
      '.pq-sub-summary { min-height:32px; display:flex; align-items:center; justify-content:space-between; gap:6px; font-size:12.5px; font-weight:800; color:#334155; cursor:pointer; list-style:none; }',
      '.pq-sub-summary::-webkit-details-marker { display:none; }',
      '.pq-sub-right { display:inline-flex; align-items:center; gap:6px; font-size:11.5px; color:#2563EB; }',
      '.pq-chip-scroll { margin-top:7px; padding-top:7px; border-top:1px dashed #CBD5E1; max-height:160px; overflow-y:auto; display:flex; flex-wrap:wrap; gap:5px; }',
      '.pq-chip { min-height:30px; padding:4px 9px; border-radius:999px; border:1.5px solid #CBD5E1; background:#FFFFFF; color:#334155; font-size:11.5px; font-weight:800; cursor:pointer; display:inline-flex; align-items:center; gap:3px; }',
      '.pq-chip small { font-size:10px; font-weight:700; opacity:0.72; }',
      '.pq-chip.is-on { background:#DBEAFE; border-color:#2563EB; color:#1D4ED8; }',
      '.pq-clear-btn { margin-top:6px; border:none; background:none; color:#64748B; font-size:11.5px; font-weight:800; text-decoration:underline; cursor:pointer; padding:2px 0; align-self:flex-end; }',
      '.pq-warn { font-size:12px; font-weight:800; color:#DC2626; text-align:center; }',
      '.pq-save-btn { width:100%; min-height:46px; font-size:14.5px; }',
      '.pq-save-btn:disabled { opacity:0.45; cursor:not-allowed; }',
      '@media (max-width: 480px) {',
      '  .pq-sum-bar { padding:7px 9px; font-size:12px; gap:6px; }',
      '  .pq-row { padding:5px 6px; gap:4px; }',
      '  .pq-subj-name { font-size:12px; min-width:56px; gap:2px; }',
      '  .pq-lv-nav { padding:1px; gap:1px; border-radius:8px; }',
      '  .pq-lv-arrow { width:21px; height:26px; font-size:12.5px; border-radius:6px; }',
      '  .pq-lv-label { min-width:44px; font-size:10.5px; padding:0 2px; }',
      '  .pq-stepper { gap:2px; }',
      '  .pq-step-btn { width:26px; height:28px; font-size:14px; border-radius:7px; }',
      '  .pq-step-val { min-width:17px; font-size:13px; }',
      '  .pq-daily-row { padding:5px 7px; gap:6px; font-size:12px; }',
      '  .pq-daily-val { min-width:36px; font-size:12.5px; }',
      '  .pq-seg-btn { font-size:11px; padding:4px 2px; min-height:34px; }',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function normalizeLevelList(rawLevels) {
    if (!Array.isArray(rawLevels) || !rawLevels.length) return DEFAULT_LEVELS.slice();
    const out = [];
    const seen = {};
    rawLevels.forEach(function (v) {
      if (typeof v === 'string') {
        const id = v.trim();
        if (id && !seen[id]) {
          seen[id] = true;
          out.push({ id: id, label: id, count: 0 });
        }
      } else if (v && typeof v === 'object') {
        const id = String(v.id || v.level || v.label || '').trim();
        if (id && !seen[id]) {
          seen[id] = true;
          out.push({
            id: id,
            label: String(v.label || v.id || id).trim(),
            count: Math.max(0, Math.floor(Number(v.count) || 0))
          });
        }
      }
    });
    return out.length ? out : DEFAULT_LEVELS.slice();
  }

  function extractSubjectsAndLevels(manifest) {
    const rows = [DEFAULT_SUBJECT_ROWS[0]];
    const levelsBySubject = {};
    const seenSubj = { english: true };

    if (manifest && Array.isArray(manifest.subjects) && manifest.subjects.length) {
      manifest.subjects.forEach(function (s) {
        if (!s || typeof s !== 'object') return;
        const key = String(s.id || '').trim();
        if (!key || seenSubj[key]) return;
        seenSubj[key] = true;
        rows.push({
          key: key,
          icon: String(s.icon || '📚'),
          label: String(s.label || key),
          hasLevels: true
        });
        levelsBySubject[key] = normalizeLevelList(s.levels);
      });
    } else if (manifest && typeof manifest === 'object') {
      const subjMap = (manifest.subjects && !Array.isArray(manifest.subjects))
        ? manifest.subjects
        : (manifest.levelsBySubject || manifest.pools || manifest);
      DEFAULT_SUBJECT_ROWS.slice(1).forEach(function (r) {
        seenSubj[r.key] = true;
        rows.push(r);
        const entry = subjMap[r.key];
        if (Array.isArray(entry)) {
          levelsBySubject[r.key] = normalizeLevelList(entry);
        } else if (entry && typeof entry === 'object' && Array.isArray(entry.levels)) {
          levelsBySubject[r.key] = normalizeLevelList(entry.levels);
        } else if (entry && typeof entry === 'object' && entry.files && typeof entry.files === 'object') {
          levelsBySubject[r.key] = normalizeLevelList(Object.keys(entry.files));
        } else {
          levelsBySubject[r.key] = DEFAULT_LEVELS.slice();
        }
      });
    }

    if (rows.length <= 1) {
      DEFAULT_SUBJECT_ROWS.slice(1).forEach(function (r) {
        if (!seenSubj[r.key]) {
          seenSubj[r.key] = true;
          rows.push(r);
          levelsBySubject[r.key] = DEFAULT_LEVELS.slice();
        }
      });
    }

    return { subjectRows: rows, levelsBySubject: levelsBySubject };
  }

  function extractWordsIndex(raw) {
    const phonics = [];
    const topics = [];
    const seenP = {};
    const seenT = {};

    function addItem(arr, seen, val, label, count) {
      const id = String(val || '').trim();
      if (!id || seen[id]) return;
      seen[id] = true;
      arr.push({
        id: id,
        label: String(label || id).trim(),
        count: Math.max(0, Math.floor(Number(count) || 0))
      });
    }

    if (!raw || typeof raw !== 'object') return { phonics: phonics, topics: topics, totalCount: 0 };

    const pList = raw.phonicsGroups || raw.phonics || [];
    if (Array.isArray(pList)) {
      pList.forEach(function (it) {
        if (typeof it === 'string') addItem(phonics, seenP, it, it, 0);
        else if (it && typeof it === 'object') {
          addItem(phonics, seenP, it.id || it.code || it.name || it.label, it.label || it.name || it.id, it.count);
        }
      });
    } else if (pList && typeof pList === 'object') {
      Object.keys(pList).forEach(function (k) {
        const v = pList[k];
        addItem(phonics, seenP, k, (v && v.label) || k, v && v.count);
      });
    }

    const tList = raw.topics || raw.themes || [];
    if (Array.isArray(tList)) {
      tList.forEach(function (it) {
        if (typeof it === 'string') addItem(topics, seenT, it, it, 0);
        else if (it && typeof it === 'object') {
          addItem(topics, seenT, it.id || it.code || it.name || it.label, it.label || it.name || it.id, it.count);
        }
      });
    } else if (tList && typeof tList === 'object') {
      Object.keys(tList).forEach(function (k) {
        const v = tList[k];
        addItem(topics, seenT, k, (v && v.label) || k, v && v.count);
      });
    }

    return {
      phonics: phonics,
      topics: topics,
      totalCount: Math.max(0, Math.floor(Number(raw.totalCount) || 0))
    };
  }

  function loadMeta() {
    if (cachedMeta) return Promise.resolve(cachedMeta);
    if (metaPromise) return metaPromise;

    const loader = WorldApp.quizPoolLoader || null;
    const manifestP = (loader && typeof loader.loadManifest === 'function')
      ? Promise.resolve(loader.loadManifest()).catch(function () { return null; })
      : (typeof fetch === 'function'
        ? fetch('./data/quiz-manifest.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
        : Promise.resolve(null));

    const wordsP = (loader && typeof loader.loadEnglishIndex === 'function')
      ? Promise.resolve(loader.loadEnglishIndex()).catch(function () { return null; })
      : ((loader && typeof loader.loadWordsIndex === 'function')
        ? Promise.resolve(loader.loadWordsIndex()).catch(function () { return null; })
        : (typeof fetch === 'function'
          ? fetch('./data/english/words-index.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
          : Promise.resolve(null)));

    metaPromise = Promise.all([manifestP, wordsP]).then(function (pair) {
      const parsed = extractSubjectsAndLevels(pair[0]);
      cachedMeta = {
        subjectRows: parsed.subjectRows,
        levelsBySubject: parsed.levelsBySubject,
        wordsIndex: extractWordsIndex(pair[1])
      };
      return cachedMeta;
    }).catch(function () {
      metaPromise = null;
      const fallback = extractSubjectsAndLevels(null);
      return {
        subjectRows: fallback.subjectRows,
        levelsBySubject: fallback.levelsBySubject,
        wordsIndex: { phonics: [], topics: [], totalCount: 0 }
      };
    });
    return metaPromise;
  }

  function getCachedMeta() {
    return cachedMeta;
  }

  function calcTotal(quotas, subjectRows) {
    return (subjectRows || DEFAULT_SUBJECT_ROWS).reduce(function (sum, r) {
      return sum + Math.max(0, Math.floor(Number(quotas[r.key]) || 0));
    }, 0);
  }

  function buildLevelChoices(avail) {
    const list = (avail || DEFAULT_LEVELS).map(function (lv) {
      return { key: lv.id, label: lv.label, ids: [lv.id] };
    });
    if (list.length >= 2) {
      list.push({
        key: '__all__',
        label: '전체',
        ids: avail.map(function (lv) { return lv.id; })
      });
    }
    return list;
  }

  function findLevelChoiceIndex(selectedIds, choices) {
    const sel = Array.isArray(selectedIds) ? selectedIds : [];
    if (choices.length > 1 && sel.length >= choices.length - 1 && choices[choices.length - 1].key === '__all__') {
      return choices.length - 1;
    }
    const first = sel[0];
    const idx = choices.findIndex(function (c) { return c.key === first; });
    return idx >= 0 ? idx : 0;
  }

  function reconcileDraftWithMeta(draft, meta) {
    if (!draft || !meta) return;
    draft.quotas = draft.quotas || {};
    draft.levelsBySubject = draft.levelsBySubject || {};
    draft.englishFilter = draft.englishFilter || {
      phonicsGroups: [],
      topics: [],
      wordTypes: ['en_to_ko', 'ko_to_en', 'sentence_blank'],
      prioritizeWrong: true,
      dailyWordLimit: 5
    };
    if (draft.englishFilter.dailyWordLimit == null || !Number.isFinite(Number(draft.englishFilter.dailyWordLimit))) {
      draft.englishFilter.dailyWordLimit = 5;
    }
    (meta.subjectRows || DEFAULT_SUBJECT_ROWS).forEach(function (r) {
      if (draft.quotas[r.key] == null || !Number.isFinite(Number(draft.quotas[r.key]))) {
        draft.quotas[r.key] = 0;
      }
      if (!r.hasLevels) return;
      const avail = meta.levelsBySubject[r.key] || DEFAULT_LEVELS;
      const availIds = avail.map(function (lv) { return lv.id; });
      const cur = Array.isArray(draft.levelsBySubject[r.key]) ? draft.levelsBySubject[r.key] : [];
      const valid = cur.filter(function (id) { return availIds.indexOf(id) >= 0; });
      draft.levelsBySubject[r.key] = valid.length ? valid : [availIds[availIds.length - 1] || '1-2학년'];
    });
  }

  function showLocalToast(msg) {
    try {
      const layer = document.getElementById('fx-toast-layer');
      if (!layer) return;
      const el = document.createElement('div');
      el.className = 'fx-toast';
      el.textContent = msg;
      layer.appendChild(el);
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2400);
    } catch (_) {}
  }

  WorldApp._parentQuizMeta = {
    TOTAL_TARGET: TOTAL_TARGET,
    DEFAULT_SUBJECT_ROWS: DEFAULT_SUBJECT_ROWS,
    WORD_TYPE_ITEMS: WORD_TYPE_ITEMS,
    DEFAULT_LEVELS: DEFAULT_LEVELS,
    esc: esc,
    clone: clone,
    injectStyles: injectStyles,
    normalizeLevelList: normalizeLevelList,
    extractSubjectsAndLevels: extractSubjectsAndLevels,
    extractWordsIndex: extractWordsIndex,
    loadMeta: loadMeta,
    getCachedMeta: getCachedMeta,
    calcTotal: calcTotal,
    buildLevelChoices: buildLevelChoices,
    findLevelChoiceIndex: findLevelChoiceIndex,
    reconcileDraftWithMeta: reconcileDraftWithMeta,
    showLocalToast: showLocalToast
  };
})(window);
