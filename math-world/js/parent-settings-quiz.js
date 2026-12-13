/* =========================================================
   math-world/js/parent-settings-quiz.js · 사막(10) · 축구공(6) 통합 출제 설정 UI
   - WorldApp.parentQuizUI.mount(container, opts)
   - 모바일 세로모드 44px+ 터치 타겟 준수
   - 로컬 + Firebase 멀티 가족 클라우드(setDesertConfig) 동시 저장 및 덱 초기화
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

  const TOTAL_TARGET = 16;

  const PRESETS = [
    {
      id: 'balanced',
      label: '균형 종합',
      sub: '영6·과2·사2·역2·상2·넌2',
      quotas: { english: 6, science: 2, society: 2, history: 2, general: 2, nonsense: 2 }
    },
    {
      id: 'english',
      label: '영어 집중',
      sub: '영10·과2·사1·역1·상1·넌1',
      quotas: { english: 10, science: 2, society: 1, history: 1, general: 1, nonsense: 1 }
    },
    {
      id: 'knowledge',
      label: '상식 집중',
      sub: '영2·과3·사3·역3·상3·넌2',
      quotas: { english: 2, science: 3, society: 3, history: 3, general: 3, nonsense: 2 }
    }
  ];

  const SUBJECT_ROWS = [
    { key: 'english', icon: '🔤', label: '영어', hasLevels: false },
    { key: 'science', icon: '🔬', label: '과학', hasLevels: true },
    { key: 'society', icon: '🏛️', label: '사회', hasLevels: true },
    { key: 'history', icon: '📜', label: '한국역사', hasLevels: true },
    { key: 'general', icon: '🌍', label: '일반상식', hasLevels: true },
    { key: 'nonsense', icon: '😄', label: '넌센스', hasLevels: true }
  ];

  const WORD_TYPE_ITEMS = [
    { id: 'en_to_ko', label: '뜻 고르기(영→한)' },
    { id: 'ko_to_en', label: '영단어 고르기(한→영)' },
    { id: 'sentence_blank', label: '예문 빈칸' }
  ];

  const DEFAULT_LEVELS = ['1-2학년', '3-4학년', '5-6학년'];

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
      '.pq-preset-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:6px; margin-bottom:10px; }',
      '.pq-preset-btn { min-height:48px; padding:6px 4px; border-radius:12px; border:1.5px solid #CBD5E1; background:#F8FAFC; color:#0F172A; font-weight:800; font-size:12px; line-height:1.25; cursor:pointer; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; }',
      '.pq-preset-btn small { font-size:10px; font-weight:700; color:#475569; }',
      '.pq-preset-btn.is-active { background:#EFF6FF; border-color:#2563EB; color:#1D4ED8; }',
      '.pq-sum-bar { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:10px 12px; border-radius:12px; font-size:13px; font-weight:800; margin-bottom:10px; }',
      '.pq-sum-bar.is-ok { background:#DCFCE7; color:#166534; border:1px solid #86EFAC; }',
      '.pq-sum-bar.is-err { background:#FEF2F2; color:#B91C1C; border:1px solid #FCA5A5; }',
      '.pq-rows { display:flex; flex-direction:column; gap:8px; margin-bottom:10px; }',
      '.pq-row { padding:8px 10px; border-radius:12px; background:#F8FAFC; border:1px solid #E2E8F0; display:flex; flex-direction:column; gap:6px; }',
      '.pq-row-top { display:flex; align-items:center; justify-content:space-between; gap:8px; }',
      '.pq-subj-name { font-size:14px; font-weight:800; color:#0F172A; display:flex; align-items:center; gap:5px; }',
      '.pq-stepper { display:inline-flex; align-items:center; gap:6px; }',
      '.pq-step-btn { min-width:44px; min-height:44px; border-radius:10px; border:1.5px solid #CBD5E1; background:#FFFFFF; color:#0F172A; font-size:18px; font-weight:900; cursor:pointer; }',
      '.pq-step-btn:disabled { opacity:0.35; cursor:not-allowed; }',
      '.pq-step-val { min-width:26px; text-align:center; font-size:16px; font-weight:900; color:#1D4ED8; }',
      '.pq-chips { display:flex; flex-wrap:wrap; gap:6px; }',
      '.pq-chip { min-height:44px; padding:6px 10px; border-radius:999px; border:1.5px solid #CBD5E1; background:#FFFFFF; color:#334155; font-size:12px; font-weight:800; cursor:pointer; display:inline-flex; align-items:center; gap:4px; }',
      '.pq-chip.is-on { background:#DBEAFE; border-color:#2563EB; color:#1D4ED8; }',
      '.pq-eng-details { border:1px solid #CBD5E1; border-radius:12px; background:#FFFFFF; padding:8px 10px; margin-bottom:10px; }',
      '.pq-eng-summary { min-height:44px; display:flex; align-items:center; justify-content:space-between; font-size:13.5px; font-weight:800; color:#1E293B; cursor:pointer; list-style:none; }',
      '.pq-eng-body { padding-top:8px; border-top:1px dashed #E2E8F0; display:flex; flex-direction:column; gap:10px; }',
      '.pq-sub-lbl { font-size:12px; font-weight:800; color:#475569; margin-bottom:4px; display:flex; align-items:center; justify-content:space-between; }',
      '.pq-check-list { display:flex; flex-wrap:wrap; gap:6px; }',
      '.pq-check-lbl { min-height:44px; padding:6px 10px; border-radius:10px; border:1.5px solid #CBD5E1; background:#F8FAFC; font-size:12.5px; font-weight:800; color:#0F172A; display:inline-flex; align-items:center; gap:6px; cursor:pointer; }',
      '.pq-check-lbl.is-on { background:#EFF6FF; border-color:#2563EB; color:#1D4ED8; }',
      '.pq-toggle-row { min-height:44px; display:flex; align-items:center; justify-content:space-between; gap:8px; padding:6px 10px; border-radius:10px; background:#FFFBEB; border:1px solid #FDE68A; font-size:12.5px; font-weight:800; color:#92400E; }',
      '.pq-save-btn { width:100%; min-height:48px; font-size:15px; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  function extractLevelsBySubject(manifest) {
    const out = {};
    SUBJECT_ROWS.forEach(function (r) {
      if (r.hasLevels) out[r.key] = DEFAULT_LEVELS.slice();
    });
    if (!manifest || typeof manifest !== 'object') return out;
    const subjMap = manifest.subjects || manifest.levelsBySubject || manifest.pools || manifest;
    SUBJECT_ROWS.forEach(function (r) {
      if (!r.hasLevels) return;
      const entry = subjMap[r.key];
      if (Array.isArray(entry) && entry.length) {
        out[r.key] = entry.map(function (v) { return typeof v === 'string' ? v : String(v.level || v.id || v.label || ''); }).filter(Boolean);
      } else if (entry && typeof entry === 'object') {
        if (Array.isArray(entry.levels) && entry.levels.length) {
          out[r.key] = entry.levels.map(function (v) { return typeof v === 'string' ? v : String(v.level || v.id || v.label || ''); }).filter(Boolean);
        } else if (entry.files && typeof entry.files === 'object') {
          const ks = Object.keys(entry.files).filter(Boolean);
          if (ks.length) out[r.key] = ks;
        }
      }
      if (!out[r.key] || !out[r.key].length) out[r.key] = DEFAULT_LEVELS.slice();
    });
    return out;
  }

  function extractWordsIndex(raw) {
    const phonics = [];
    const topics = [];
    const seenP = {};
    const seenT = {};

    function addItem(arr, seen, val, label) {
      const id = String(val || '').trim();
      if (!id || seen[id]) return;
      seen[id] = true;
      arr.push({ id: id, label: String(label || id).trim() });
    }

    if (!raw || typeof raw !== 'object') return { phonics: phonics, topics: topics };

    const pList = raw.phonicsGroups || raw.phonics || [];
    if (Array.isArray(pList)) {
      pList.forEach(function (it) {
        if (typeof it === 'string') addItem(phonics, seenP, it, it);
        else if (it && typeof it === 'object') addItem(phonics, seenP, it.id || it.code || it.name || it.label, it.label || it.name || it.id);
      });
    } else if (pList && typeof pList === 'object') {
      Object.keys(pList).forEach(function (k) {
        const v = pList[k];
        addItem(phonics, seenP, k, (v && v.label) || k);
      });
    }

    const tList = raw.topics || raw.themes || [];
    if (Array.isArray(tList)) {
      tList.forEach(function (it) {
        if (typeof it === 'string') addItem(topics, seenT, it, it);
        else if (it && typeof it === 'object') addItem(topics, seenT, it.id || it.code || it.name || it.label, it.label || it.name || it.id);
      });
    } else if (tList && typeof tList === 'object') {
      Object.keys(tList).forEach(function (k) {
        const v = tList[k];
        addItem(topics, seenT, k, (v && v.label) || k);
      });
    }

    if (Array.isArray(raw.words) || Array.isArray(raw)) {
      const wordsArr = Array.isArray(raw) ? raw : raw.words;
      wordsArr.forEach(function (w) {
        if (!w || typeof w !== 'object') return;
        if (w.phonicsGroup || w.phonics) addItem(phonics, seenP, w.phonicsGroup || w.phonics, w.phonicsGroup || w.phonics);
        if (w.topic || w.theme) addItem(topics, seenT, w.topic || w.theme, w.topic || w.theme);
      });
    }
    return { phonics: phonics, topics: topics };
  }

  function loadMeta() {
    if (cachedMeta) return Promise.resolve(cachedMeta);
    if (metaPromise) return metaPromise;

    const loader = WorldApp.quizPoolLoader || null;
    const manifestP = (loader && typeof loader.loadManifest === 'function')
      ? Promise.resolve(loader.loadManifest()).catch(function () { return null; })
      : (typeof fetch === 'function'
        ? fetch('./data/manifest.json').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
        : Promise.resolve(null));

    const wordsP = (loader && typeof loader.loadWordsIndex === 'function')
      ? Promise.resolve(loader.loadWordsIndex()).catch(function () { return null; })
      : (typeof fetch === 'function'
        ? fetch('./data/words-index.json').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
        : Promise.resolve(null));

    metaPromise = Promise.all([manifestP, wordsP]).then(function (pair) {
      cachedMeta = {
        levelsBySubject: extractLevelsBySubject(pair[0]),
        wordsIndex: extractWordsIndex(pair[1])
      };
      return cachedMeta;
    });
    return metaPromise;
  }

  function calcTotal(quotas) {
    return SUBJECT_ROWS.reduce(function (sum, r) {
      return sum + Math.max(0, Math.floor(Number(quotas[r.key]) || 0));
    }, 0);
  }

  function matchesPreset(quotas, preset) {
    return SUBJECT_ROWS.every(function (r) {
      return Number(quotas[r.key] || 0) === Number(preset.quotas[r.key] || 0);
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
        englishFilter: { phonicsGroups: [], topics: [], wordTypes: ['en_to_ko', 'ko_to_en', 'sentence_blank'], prioritizeWrong: true },
        updatedAt: ''
      };

    let draft = clone(initial);
    let engDetailsOpen = false;
    let inlineWarn = '';
    let meta = cachedMeta || {
      levelsBySubject: extractLevelsBySubject(null),
      wordsIndex: { phonics: [], topics: [] }
    };

    function renderSection() {
      const total = calcTotal(draft.quotas);
      const diff = total - TOTAL_TARGET;
      const isOk = diff === 0;
      const sumNote = isOk
        ? '✅ 저장 가능'
        : (diff < 0 ? ('⚠️ ' + Math.abs(diff) + '문항 부족') : ('⚠️ ' + diff + '문항 초과'));
      const wrongWords = (WorldApp.state && typeof WorldApp.state.getWrongWords === 'function')
        ? WorldApp.state.getWrongWords(profileId)
        : [];

      const presetsHtml = PRESETS.map(function (p) {
        const active = matchesPreset(draft.quotas, p) ? ' is-active' : '';
        return (
          '<button type="button" class="pq-preset-btn' + active + '" data-pq-preset="' + p.id + '">' +
            '<span>' + esc(p.label) + '</span>' +
            '<small>' + esc(p.sub) + '</small>' +
          '</button>'
        );
      }).join('');

      const rowsHtml = SUBJECT_ROWS.map(function (r) {
        const val = Math.max(0, Math.floor(Number(draft.quotas[r.key]) || 0));
        let chipsHtml = '';
        if (r.hasLevels) {
          const avail = meta.levelsBySubject[r.key] || DEFAULT_LEVELS;
          const selected = Array.isArray(draft.levelsBySubject[r.key]) ? draft.levelsBySubject[r.key] : ['1-2학년'];
          chipsHtml =
            '<div class="pq-chips">' +
              avail.map(function (lv) {
                const on = selected.indexOf(lv) >= 0;
                return '<button type="button" class="pq-chip' + (on ? ' is-on' : '') + '" data-pq-level="' + esc(lv) + '" data-pq-subj="' + r.key + '">' + esc(lv) + '</button>';
              }).join('') +
            '</div>';
        }
        return (
          '<div class="pq-row">' +
            '<div class="pq-row-top">' +
              '<span class="pq-subj-name">' + r.icon + ' ' + esc(r.label) + '</span>' +
              '<div class="pq-stepper">' +
                '<button type="button" class="pq-step-btn" data-pq-step="-1" data-pq-subj="' + r.key + '"' + (val <= 0 ? ' disabled' : '') + ' aria-label="' + esc(r.label) + ' 줄이기">−</button>' +
                '<span class="pq-step-val">' + val + '</span>' +
                '<button type="button" class="pq-step-btn" data-pq-step="1" data-pq-subj="' + r.key + '"' + (val >= TOTAL_TARGET ? ' disabled' : '') + ' aria-label="' + esc(r.label) + ' 늘리기">+</button>' +
              '</div>' +
            '</div>' +
            chipsHtml +
          '</div>'
        );
      }).join('');

      const ef = draft.englishFilter || { phonicsGroups: [], topics: [], wordTypes: ['en_to_ko', 'ko_to_en', 'sentence_blank'], prioritizeWrong: true };
      const wordTypesHtml = WORD_TYPE_ITEMS.map(function (wt) {
        const checked = ef.wordTypes.indexOf(wt.id) >= 0;
        return (
          '<label class="pq-check-lbl' + (checked ? ' is-on' : '') + '">' +
            '<input type="checkbox" data-pq-wtype="' + wt.id + '"' + (checked ? ' checked' : '') + ' style="width:18px;height:18px;" />' +
            '<span>' + esc(wt.label) + '</span>' +
          '</label>'
        );
      }).join('');

      const phonicsList = meta.wordsIndex.phonics || [];
      const phonicsHtml = phonicsList.length
        ? phonicsList.map(function (it) {
          const on = ef.phonicsGroups.indexOf(it.id) >= 0;
          return '<button type="button" class="pq-chip' + (on ? ' is-on' : '') + '" data-pq-phonics="' + esc(it.id) + '">' + esc(it.label) + '</button>';
        }).join('')
        : '<span style="font-size:12px;color:#64748B;">전체 파닉스 음가 자동 출제</span>';

      const topicsList = meta.wordsIndex.topics || [];
      const topicsHtml = topicsList.length
        ? topicsList.map(function (it) {
          const on = ef.topics.indexOf(it.id) >= 0;
          return '<button type="button" class="pq-chip' + (on ? ' is-on' : '') + '" data-pq-topic="' + esc(it.id) + '">' + esc(it.label) + '</button>';
        }).join('')
        : '<span style="font-size:12px;color:#64748B;">전체 테마 자동 출제</span>';

      container.innerHTML =
        '<div class="setting-section" id="pq-root-section">' +
          '<div class="setting-label">' +
            '<span>🏜️ 사막(10) · ⚽ 축구공(6) 통합 출제 설정 (' + esc(profileName) + ')</span>' +
          '</div>' +
          '<div class="pq-preset-grid">' + presetsHtml + '</div>' +
          '<div class="pq-sum-bar ' + (isOk ? 'is-ok' : 'is-err') + '">' +
            '<span>현재 합계: ' + total + ' / ' + TOTAL_TARGET + '문항</span>' +
            '<span>' + sumNote + '</span>' +
          '</div>' +
          '<div class="pq-rows">' + rowsHtml + '</div>' +
          '<details class="pq-eng-details" id="pq-eng-details"' + (engDetailsOpen ? ' open' : '') + '>' +
            '<summary class="pq-eng-summary"><span>🔤 영어 세부 필터 (유형 · 파닉스 · 테마 · 오답)</span><span>' + (engDetailsOpen ? '▲' : '▼') + '</span></summary>' +
            '<div class="pq-eng-body">' +
              '<div>' +
                '<div class="pq-sub-lbl"><span>출제 유형 (최소 1개 유지)</span></div>' +
                '<div class="pq-check-list">' + wordTypesHtml + '</div>' +
              '</div>' +
              '<div>' +
                '<div class="pq-sub-lbl"><span>파닉스 음가 선택</span><small>' + (ef.phonicsGroups.length ? (ef.phonicsGroups.length + '개 선택') : '미선택 시 전체') + '</small></div>' +
                '<div class="pq-chips">' + phonicsHtml + '</div>' +
              '</div>' +
              '<div>' +
                '<div class="pq-sub-lbl"><span>테마 선택</span><small>' + (ef.topics.length ? (ef.topics.length + '개 선택') : '미선택 시 전체') + '</small></div>' +
                '<div class="pq-chips">' + topicsHtml + '</div>' +
              '</div>' +
              '<label class="pq-toggle-row">' +
                '<span>🔁 오답단어 우선복습 (미복습 ' + wrongWords.length + '개)</span>' +
                '<input type="checkbox" id="pq-prioritize-wrong"' + (ef.prioritizeWrong !== false ? ' checked' : '') + ' style="width:22px;height:22px;" />' +
              '</label>' +
            '</div>' +
          '</details>' +
          (inlineWarn ? '<div style="font-size:12px;font-weight:800;color:#DC2626;margin-bottom:8px;text-align:center;">' + esc(inlineWarn) + '</div>' : '') +
          '<button type="button" class="w-primary-btn is-green pq-save-btn" id="pq-save-btn"' + (isOk ? '' : ' disabled') + '>💾 출제 설정 저장</button>' +
          '<div class="mini-hint">• 저장하면 이 기기와 클라우드에 동기화되고, 기존 사막·축구공 공유 덱이 새 설정으로 초기화됩니다.</div>' +
        '</div>';

      bindEvents();
    }

    function bindEvents() {
      const detailsEl = container.querySelector('#pq-eng-details');
      if (detailsEl) {
        detailsEl.addEventListener('toggle', function () {
          engDetailsOpen = !!detailsEl.open;
        });
      }

      container.querySelectorAll('[data-pq-preset]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const pid = btn.getAttribute('data-pq-preset');
          const found = PRESETS.find(function (p) { return p.id === pid; });
          if (!found) return;
          draft.quotas = clone(found.quotas);
          inlineWarn = '';
          renderSection();
        });
      });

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

      container.querySelectorAll('[data-pq-level]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const subj = btn.getAttribute('data-pq-subj');
          const lv = btn.getAttribute('data-pq-level');
          const arr = Array.isArray(draft.levelsBySubject[subj]) ? draft.levelsBySubject[subj].slice() : ['1-2학년'];
          const idx = arr.indexOf(lv);
          if (idx >= 0) {
            if (arr.length <= 1) {
              inlineWarn = '⚠️ 각 영역은 최소 1개 등급을 선택해야 해요.';
              renderSection();
              return;
            }
            arr.splice(idx, 1);
          } else {
            arr.push(lv);
          }
          draft.levelsBySubject[subj] = arr;
          inlineWarn = '';
          renderSection();
        });
      });

      container.querySelectorAll('[data-pq-wtype]').forEach(function (inp) {
        inp.addEventListener('change', function () {
          const wt = inp.getAttribute('data-pq-wtype');
          const arr = draft.englishFilter.wordTypes.slice();
          if (inp.checked) {
            if (arr.indexOf(wt) < 0) arr.push(wt);
          } else {
            if (arr.length <= 1) {
              inp.checked = true;
              inlineWarn = '⚠️ 영어 출제 유형은 최소 1개 이상 선택해야 해요.';
              renderSection();
              return;
            }
            const idx = arr.indexOf(wt);
            if (idx >= 0) arr.splice(idx, 1);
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

      const prioInp = container.querySelector('#pq-prioritize-wrong');
      if (prioInp) {
        prioInp.addEventListener('change', function () {
          draft.englishFilter.prioritizeWrong = !!prioInp.checked;
        });
      }

      const saveBtn = container.querySelector('#pq-save-btn');
      if (saveBtn) {
        saveBtn.addEventListener('click', function () {
          if (calcTotal(draft.quotas) !== TOTAL_TARGET) return;
          if (WorldApp.state && typeof WorldApp.state.setDesertConfig === 'function') {
            WorldApp.state.setDesertConfig(profileId, draft);
          }
          if (WorldApp.state && typeof WorldApp.state.clearNonMathDeck === 'function') {
            WorldApp.state.clearNonMathDeck(profileId);
          }
          if (global.MathBank && global.MathBank.sound && global.MathBank.sound.playPop) {
            global.MathBank.sound.playPop();
          }
          const msg = '💾 ' + profileName + ' 사막·축구공 출제 설정을 저장하고 동기화했어요!';
          showLocalToast(msg);
          onSaved(msg);
        });
      }
    }

    renderSection();
    loadMeta().then(function (loaded) {
      meta = loaded;
      if (container.isConnected) renderSection();
    });
  }

  WorldApp.parentQuizUI = {
    mount: mount,
    PRESETS: PRESETS,
    TOTAL_TARGET: TOTAL_TARGET
  };
})(window);
