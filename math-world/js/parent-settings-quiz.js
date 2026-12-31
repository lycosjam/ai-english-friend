/* =========================================================
   math-world/js/parent-settings-quiz.js · 사막(10) · 축구공(6) 통합 출제 설정 UI (퍼사드)
   - 하위 모듈: js/parent/quiz-config-meta.js (WorldApp._parentQuizMeta)
   - WorldApp.parentQuizUI.mount(container, opts)
   - 1줄 영역 행: [과목명] [< 단계 >] [- 숫자 +]
   - 하루 영단어 노출 개수 지정(dailyWordLimit) + 영어 세부 필터
   - 로컬 + Firebase 멀티 가족 클라우드(byChild[childId].desert) 동시 저장 및 공유 덱 초기화
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const M = WorldApp._parentQuizMeta;

  const TOTAL_TARGET = M ? M.TOTAL_TARGET : 16;
  const DEFAULT_SUBJECT_ROWS = M ? M.DEFAULT_SUBJECT_ROWS : [];
  const WORD_TYPE_ITEMS = M ? M.WORD_TYPE_ITEMS : [];
  const DEFAULT_LEVELS = M ? M.DEFAULT_LEVELS : [{ id: '1-2학년', label: '1-2학년', count: 0 }];

  const esc = M.esc;
  const clone = M.clone;
  const injectStyles = M.injectStyles;
  const extractSubjectsAndLevels = M.extractSubjectsAndLevels;
  const loadMeta = M.loadMeta;
  const calcTotal = M.calcTotal;
  const buildLevelChoices = M.buildLevelChoices;
  const findLevelChoiceIndex = M.findLevelChoiceIndex;
  const reconcileDraftWithMeta = M.reconcileDraftWithMeta;
  const showLocalToast = M.showLocalToast;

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
    let meta = M.getCachedMeta() || {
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
