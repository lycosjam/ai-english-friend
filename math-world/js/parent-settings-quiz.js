/* =========================================================
   math-world/js/parent-settings-quiz.js · 사막(10) · 축구공(6) 통합 출제 설정 UI
   - WorldApp.parentQuizUI.mount(container, opts)
   - 1줄 영역 행: [과목명] [< 단계 >] [- 숫자 +]
   - 하루 영단어 노출 개수 지정(dailyWordLimit) + 영어 세부 필터
   - 로컬 + Firebase 멀티 가족 클라우드(byChild[childId].desert) 동시 저장 및 공유 덱 초기화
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

  function mount(container, opts) {
    if (!container) return;
    injectStyles();
    opts = opts || {};
    const profileId = String(opts.profileId || (WorldApp.state && WorldApp.state.getActiveProfileId ? WorldApp.state.getActiveProfileId() : 'p1'));
    const profileName = String(opts.profileName || (WorldApp.state && WorldApp.state.getProfileName ? WorldApp.state.getProfileName() : '아이 1'));
    const onSaved = typeof opts.onSaved === 'function' ? opts.onSaved : function () {};

    const initial = (WorldApp.state && typeof WorldApp.state.getDesertConfig === 'function')
      ? WorldApp.state.getDesertConfig(profileId)
      : {
        quotas: { english: 6, science: 2, society: 2, history: 2, general: 2, nonsense: 2 },
        levelsBySubject: { science: ['1-2학년'], society: ['1-2학년'], history: ['1-2학년'], general: ['1-2학년'], nonsense: ['1-2학년'] },
        englishFilter: { phonicsGroups: [], topics: [], wordTypes: ['en_to_ko', 'ko_to_en', 'sentence_blank'], prioritizeWrong: true, dailyWordLimit: 5 },
        updatedAt: ''
      };

    let draft = clone(initial);
    let phonicsOpen = false;
    let topicsOpen = false;
    let inlineWarn = '';
    const defaultParsed = extractSubjectsAndLevels(null);
    let meta = cachedMeta || {
      subjectRows: defaultParsed.subjectRows,
      levelsBySubject: defaultParsed.levelsBySubject,
      wordsIndex: { phonics: [], topics: [], totalCount: 0 }
    };
    reconcileDraftWithMeta(draft, meta);

    function renderSection() {
      const subjectRows = meta.subjectRows || DEFAULT_SUBJECT_ROWS;
      const total = calcTotal(draft.quotas, subjectRows);
      const diff = total - TOTAL_TARGET;
      const isOk = diff === 0;
      const sumNote = isOk
        ? '✅ 저장 가능'
        : (diff < 0 ? ('⚠️ ' + Math.abs(diff) + '문항 부족') : ('⚠️ ' + diff + '문항 초과'));
      const wrongWords = (WorldApp.state && typeof WorldApp.state.getWrongWords === 'function')
        ? WorldApp.state.getWrongWords(profileId)
        : [];

      const rowsHtml = subjectRows.map(function (r) {
        const val = Math.max(0, Math.floor(Number(draft.quotas[r.key]) || 0));
        let lvHtml = '';
        if (r.hasLevels) {
          const avail = meta.levelsBySubject[r.key] || DEFAULT_LEVELS;
          const choices = buildLevelChoices(avail);
          if (choices.length <= 1) {
            lvHtml = '<span class="pq-lv-static">' + esc(choices[0].label) + '</span>';
          } else {
            const curIdx = findLevelChoiceIndex(draft.levelsBySubject[r.key], choices);
            lvHtml =
              '<div class="pq-lv-nav">' +
                '<button type="button" class="pq-lv-arrow" data-pq-lv-dir="-1" data-pq-subj="' + esc(r.key) + '" aria-label="이전 단계">‹</button>' +
                '<span class="pq-lv-label">' + esc(choices[curIdx].label) + '</span>' +
                '<button type="button" class="pq-lv-arrow" data-pq-lv-dir="1" data-pq-subj="' + esc(r.key) + '" aria-label="다음 단계">›</button>' +
              '</div>';
          }
        }
        return (
          '<div class="pq-row">' +
            '<span class="pq-subj-name">' + r.icon + ' ' + esc(r.label) + '</span>' +
            lvHtml +
            '<div class="pq-stepper">' +
              '<button type="button" class="pq-step-btn" data-pq-step="-1" data-pq-subj="' + esc(r.key) + '"' + (val <= 0 ? ' disabled' : '') + ' aria-label="' + esc(r.label) + ' 줄이기">−</button>' +
              '<span class="pq-step-val">' + val + '</span>' +
              '<button type="button" class="pq-step-btn" data-pq-step="1" data-pq-subj="' + esc(r.key) + '"' + (val >= TOTAL_TARGET ? ' disabled' : '') + ' aria-label="' + esc(r.label) + ' 늘리기">+</button>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      const ef = draft.englishFilter;
      const dailyLimit = Math.max(0, Math.min(20, Math.floor(Number(ef.dailyWordLimit != null ? ef.dailyWordLimit : 5))));
      const dailyLabel = dailyLimit === 0 ? '제한없음' : (dailyLimit + '개');

      const wordTypesHtml = WORD_TYPE_ITEMS.map(function (wt) {
        const on = ef.wordTypes.indexOf(wt.id) >= 0;
        return '<button type="button" class="pq-seg-btn' + (on ? ' is-on' : '') + '" data-pq-wtype="' + wt.id + '">' + (on ? '✓ ' : '') + esc(wt.label) + '</button>';
      }).join('');

      const phonicsList = meta.wordsIndex.phonics || [];
      const phonicsHtml = phonicsList.length
        ? phonicsList.map(function (it) {
          const on = ef.phonicsGroups.indexOf(it.id) >= 0;
          const cntTxt = it.count > 0 ? (' <small>(' + it.count + ')</small>') : '';
          return '<button type="button" class="pq-chip' + (on ? ' is-on' : '') + '" data-pq-phonics="' + esc(it.id) + '">' + esc(it.label) + cntTxt + '</button>';
        }).join('')
        : '<span style="font-size:11.5px;color:#64748B;">불러오는 중...</span>';

      const topicsList = meta.wordsIndex.topics || [];
      const topicsHtml = topicsList.length
        ? topicsList.map(function (it) {
          const on = ef.topics.indexOf(it.id) >= 0;
          const cntTxt = it.count > 0 ? (' <small>(' + it.count + ')</small>') : '';
          return '<button type="button" class="pq-chip' + (on ? ' is-on' : '') + '" data-pq-topic="' + esc(it.id) + '">' + esc(it.label) + cntTxt + '</button>';
        }).join('')
        : '<span style="font-size:11.5px;color:#64748B;">불러오는 중...</span>';

      container.innerHTML =
        '<div class="pq-wrap" id="pq-root-section">' +
          '<div class="pq-sum-bar ' + (isOk ? 'is-ok' : 'is-err') + '">' +
            '<span>🏜️ 사막(10) · ⚽ 축구공(6) &nbsp;<b>' + total + ' / ' + TOTAL_TARGET + '</b></span>' +
            '<span>' + sumNote + '</span>' +
          '</div>' +

          '<div class="pq-rows">' + rowsHtml + '</div>' +

          '<div class="pq-eng-card">' +
            '<div class="pq-eng-title"><span>🔤 영어 세부 설정</span><small style="color:#64748B;font-size:11px;">유형 최소 1개</small></div>' +
            '<div class="pq-daily-row">' +
              '<span>📅 하루 노출 영단어</span>' +
              '<div class="pq-stepper">' +
                '<button type="button" class="pq-step-btn" data-pq-daily="-1"' + (dailyLimit <= 0 ? ' disabled' : '') + ' aria-label="하루 영단어 수 줄이기">−</button>' +
                '<span class="pq-daily-val">' + dailyLabel + '</span>' +
                '<button type="button" class="pq-step-btn" data-pq-daily="1"' + (dailyLimit >= 20 ? ' disabled' : '') + ' aria-label="하루 영단어 수 늘리기">+</button>' +
              '</div>' +
            '</div>' +
            '<div class="pq-seg-grid">' + wordTypesHtml + '</div>' +
            '<label class="pq-toggle-row">' +
              '<span>🔁 오답단어 우선복습 (미복습 ' + wrongWords.length + '개)</span>' +
              '<input type="checkbox" id="pq-prioritize-wrong"' + (ef.prioritizeWrong !== false ? ' checked' : '') + ' style="width:20px;height:20px;" />' +
            '</label>' +
            '<details class="pq-sub-details" id="pq-phonics-details"' + (phonicsOpen ? ' open' : '') + '>' +
              '<summary class="pq-sub-summary">' +
                '<span>파닉스 음가</span>' +
                '<span class="pq-sub-right">' + (ef.phonicsGroups.length ? (ef.phonicsGroups.length + '개 선택') : '전체') + ' <b id="pq-ph-arrow">' + (phonicsOpen ? '▲' : '▼') + '</b></span>' +
              '</summary>' +
              '<div class="pq-chip-scroll">' + phonicsHtml + '</div>' +
              (ef.phonicsGroups.length ? '<button type="button" class="pq-clear-btn" id="pq-clear-phonics">선택 초기화 (전체)</button>' : '') +
            '</details>' +
            '<details class="pq-sub-details" id="pq-topics-details"' + (topicsOpen ? ' open' : '') + '>' +
              '<summary class="pq-sub-summary">' +
                '<span>영어 테마</span>' +
                '<span class="pq-sub-right">' + (ef.topics.length ? (ef.topics.length + '개 선택') : '전체') + ' <b id="pq-tp-arrow">' + (topicsOpen ? '▲' : '▼') + '</b></span>' +
              '</summary>' +
              '<div class="pq-chip-scroll">' + topicsHtml + '</div>' +
              (ef.topics.length ? '<button type="button" class="pq-clear-btn" id="pq-clear-topics">선택 초기화 (전체)</button>' : '') +
            '</details>' +
          '</div>' +

          (inlineWarn ? '<div class="pq-warn">' + esc(inlineWarn) + '</div>' : '') +
          '<button type="button" class="w-primary-btn is-green pq-save-btn" id="pq-save-btn"' + (isOk ? '' : ' disabled') + '>💾 출제 설정 저장</button>' +
        '</div>';

      bindEvents();
    }

    function bindEvents() {
      const subjectRows = meta.subjectRows || DEFAULT_SUBJECT_ROWS;

      const phDetails = container.querySelector('#pq-phonics-details');
      if (phDetails) {
        phDetails.addEventListener('toggle', function () {
          phonicsOpen = !!phDetails.open;
          const ar = container.querySelector('#pq-ph-arrow');
          if (ar) ar.textContent = phonicsOpen ? '▲' : '▼';
        });
      }

      const tpDetails = container.querySelector('#pq-topics-details');
      if (tpDetails) {
        tpDetails.addEventListener('toggle', function () {
          topicsOpen = !!tpDetails.open;
          const ar = container.querySelector('#pq-tp-arrow');
          if (ar) ar.textContent = topicsOpen ? '▲' : '▼';
        });
      }

      container.querySelectorAll('[data-pq-step]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const subj = btn.getAttribute('data-pq-subj');
          const delta = Number(btn.getAttribute('data-pq-step')) || 0;
          const cur = Math.max(0, Math.floor(Number(draft.quotas[subj]) || 0));
          draft.quotas[subj] = Math.max(0, Math.min(TOTAL_TARGET, cur + delta));
          inlineWarn = '';
          renderSection();
        });
      });

      container.querySelectorAll('[data-pq-lv-dir]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const subj = btn.getAttribute('data-pq-subj');
          const dir = Number(btn.getAttribute('data-pq-lv-dir')) || 1;
          const avail = meta.levelsBySubject[subj] || DEFAULT_LEVELS;
          const choices = buildLevelChoices(avail);
          if (choices.length <= 1) return;
          const curIdx = findLevelChoiceIndex(draft.levelsBySubject[subj], choices);
          const nextIdx = (curIdx + dir + choices.length) % choices.length;
          draft.levelsBySubject[subj] = choices[nextIdx].ids.slice();
          inlineWarn = '';
          renderSection();
        });
      });

      container.querySelectorAll('[data-pq-daily]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const delta = Number(btn.getAttribute('data-pq-daily')) || 0;
          const cur = Math.max(0, Math.min(20, Math.floor(Number(draft.englishFilter.dailyWordLimit != null ? draft.englishFilter.dailyWordLimit : 5))));
          draft.englishFilter.dailyWordLimit = Math.max(0, Math.min(20, cur + delta));
          renderSection();
        });
      });

      container.querySelectorAll('[data-pq-wtype]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const wt = btn.getAttribute('data-pq-wtype');
          const arr = draft.englishFilter.wordTypes.slice();
          const idx = arr.indexOf(wt);
          if (idx >= 0) {
            if (arr.length <= 1) {
              inlineWarn = '⚠️ 영어 출제 유형은 최소 1개 이상 선택해야 해요.';
              renderSection();
              return;
            }
            arr.splice(idx, 1);
          } else {
            arr.push(wt);
          }
          draft.englishFilter.wordTypes = arr;
          inlineWarn = '';
          renderSection();
        });
      });

      container.querySelectorAll('[data-pq-phonics]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const id = btn.getAttribute('data-pq-phonics');
          const arr = draft.englishFilter.phonicsGroups.slice();
          const idx = arr.indexOf(id);
          if (idx >= 0) arr.splice(idx, 1);
          else arr.push(id);
          draft.englishFilter.phonicsGroups = arr;
          renderSection();
        });
      });

      const clearPh = container.querySelector('#pq-clear-phonics');
      if (clearPh) {
        clearPh.addEventListener('click', function () {
          draft.englishFilter.phonicsGroups = [];
          renderSection();
        });
      }

      container.querySelectorAll('[data-pq-topic]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const id = btn.getAttribute('data-pq-topic');
          const arr = draft.englishFilter.topics.slice();
          const idx = arr.indexOf(id);
          if (idx >= 0) arr.splice(idx, 1);
          else arr.push(id);
          draft.englishFilter.topics = arr;
          renderSection();
        });
      });

      const clearTp = container.querySelector('#pq-clear-topics');
      if (clearTp) {
        clearTp.addEventListener('click', function () {
          draft.englishFilter.topics = [];
          renderSection();
        });
      }

      const prioInp = container.querySelector('#pq-prioritize-wrong');
      if (prioInp) {
        prioInp.addEventListener('change', function () {
          draft.englishFilter.prioritizeWrong = !!prioInp.checked;
        });
      }

      const saveBtn = container.querySelector('#pq-save-btn');
      if (saveBtn) {
        saveBtn.addEventListener('click', function () {
          if (calcTotal(draft.quotas, subjectRows) !== TOTAL_TARGET) return;
          if (WorldApp.state && typeof WorldApp.state.setDesertConfig === 'function') {
            WorldApp.state.setDesertConfig(profileId, draft);
          }
          if (WorldApp.state && typeof WorldApp.state.clearNonMathDeck === 'function') {
            WorldApp.state.clearNonMathDeck(profileId);
          }
          if (WorldApp.desertBank && typeof WorldApp.desertBank.resetSharedDeck === 'function') {
            WorldApp.desertBank.resetSharedDeck(profileId);
          }
          if (global.MathBank && global.MathBank.sound && global.MathBank.sound.playPop) {
            global.MathBank.sound.playPop();
          }
          const msg = '💾 ' + profileName + ' 출제 설정을 저장하고 동기화했어요!';
          showLocalToast(msg);
          onSaved(msg);
        });
      }
    }

    renderSection();
    loadMeta().then(function (loaded) {
      meta = loaded;
      reconcileDraftWithMeta(draft, meta);
      if (container.isConnected) renderSection();
    });
  }

  WorldApp.parentQuizUI = {
    mount: mount,
    TOTAL_TARGET: TOTAL_TARGET
  };
})(window);
