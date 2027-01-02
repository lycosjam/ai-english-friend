/* =========================================================
 * math-world/eng-challenge/js/eng-qa-review.js
 * 부모용 850단어 문제 한눈에 검수 뷰 (검색 · 필터 · 난이도 즉시 전환)
 * - 각 단어의 파닉스 분절, 빈칸 출제 미리보기, 유사 음가 4지선다, mp3, 예문 표시
 * - [문제 열기] 클릭 시 소리 대기 없이 해당 단어 문제 화면 즉시 실행
 * ========================================================= */
(function (global) {
  'use strict';
  const EngApp = (global.EngApp = global.EngApp || {});

  const PAGE_SIZE = 40;

  function formatBlankPreview(q) {
    if (!q || !q.slots) return '';
    return q.slots.map(function (s) {
      if (!s.isAlpha) return s.ch;
      return s.isBlank ? '_' : s.ch;
    }).join('');
  }

  function matchesFilter(w, parsed, filterKey) {
    if (filterKey === 'all') return true;
    if (filterKey === 'sight') return !!(parsed && parsed.isSight);
    if (filterKey === 'phonics') return !(parsed && parsed.isSight);
    if (filterKey === 'compound_word') return String(w.displayKind || '').trim() === '복합어';
    if (filterKey === 'syllable_word') return String(w.displayKind || '').trim() === '음절';
    if (filterKey === 'chunk_build') return Array.isArray(w.buildChunks) && w.buildChunks.length >= 2;
    if (!parsed || parsed.isSight) return false;
    if (filterKey === 'magic_e') return parsed.tokens.some(function (t) { return t.isMagicE; });
    if (filterKey === 'exception') return parsed.tokens.some(function (t) { return t.isException; });
    if (filterKey === 'compound') return parsed.tokens.some(function (t) { return t.mp3s && t.mp3s.length > 1; });
    if (filterKey === 'silent') return parsed.tokens.some(function (t) { return t.isSilent; });
    return true;
  }

  function openQaModal() {
    const root = document.getElementById('eng-modal-root');
    if (!root || !EngApp.data || !EngApp.phonics) return;

    const esc = EngApp.state.esc;
    const allWords = EngApp.data.getAllWords ? EngApp.data.getAllWords() : [];
    const phOpts = EngApp.state.getPhonicsOptions ? EngApp.state.getPhonicsOptions() : { difficulty: 'basic', maxBlanks: 2 };

    let searchText = '';
    let filterKey = 'all';
    let difficulty = phOpts.difficulty;
    let maxBlanks = phOpts.maxBlanks;
    let visibleCount = PAGE_SIZE;

    function getFiltered() {
      const q = searchText.trim().toLowerCase();
      const out = [];
      for (let i = 0; i < allWords.length; i++) {
        const w = allWords[i];
        const parsed = EngApp.phonics.parseWord(w);
        if (!matchesFilter(w, parsed, filterKey)) continue;
        if (q) {
          const hay = (
            String(w.no) + ' ' + w.word + ' ' + w.meaning + ' ' + w.topic + ' ' +
            w.seg + ' ' + (w.displayKind || '') + ' ' + (w.displaySeg || '') + ' ' +
            (Array.isArray(w.buildChunks) ? w.buildChunks.join(' ') : '')
          ).toLowerCase();
          if (hay.indexOf(q) < 0) continue;
        }
        out.push({ w: w, parsed: parsed });
      }
      return out;
    }

    function renderCardHtml(entry) {
      const w = entry.w;
      const parsed = entry.parsed;
      const qs = EngApp.phonics.selectBlankQuestions(w, { difficulty: difficulty, maxBlanks: maxBlanks });
      const disp = EngApp.phonics.getDisplayMeta
        ? EngApp.phonics.getDisplayMeta(w)
        : { kindKey: w.isSight ? 'sight' : 'phonics', kindLabel: w.isSight ? '통암기' : '파닉스', badgeText: w.displaySeg || w.seg || '' };
      const chunkText = Array.isArray(w.buildChunks) && w.buildChunks.length >= 2
        ? w.buildChunks.join(' / ')
        : '낱글자';

      const badgeHtml = parsed && parsed.isSight
        ? '<span class="qa-badge is-sight">통암기</span>'
        : (parsed && parsed.tokens.some(function (t) { return t.isException; })
            ? '<span class="qa-badge is-exc">예외 포함</span>'
            : '<span class="qa-badge is-ph">파닉스</span>');

      const qRowsHtml = qs.map(function (q, qi) {
        if (q.type === 'sight_full') {
          return (
            '<div class="qa-q-row">' +
            '<span class="qa-blank-txt">' + esc(formatBlankPreview(q)) + '</span>' +
            '<span class="qa-mp3-txt">단어 전체 빈칸 (' + esc(chunkText) + ')</span>' +
            '</div>'
          );
        }
        const choicesHtml = q.choices.map(function (c) {
          return '<span class="qa-ch' + (c.isCorrect ? ' is-ok' : '') + '">' + esc(c.label) + '</span>';
        }).join('');
        const mp3Btns = (q.mp3s || []).map(function (m) {
          return '<button type="button" class="qa-mp3-btn" data-qa-mp3="' + esc(m) + '">' + esc(m.replace(/\.mp3$/i, '')) + '</button>';
        }).join('');
        return (
          '<div class="qa-q-row">' +
          '<div class="qa-q-top">' +
            '<span class="qa-q-num">빈칸 ' + (qi + 1) + '</span>' +
            '<span class="qa-blank-txt">' + esc(formatBlankPreview(q)) + '</span>' +
            (q.isMagicE ? '<span class="qa-mini-tag">매직e</span>' : '') +
            (q.isException ? '<span class="qa-mini-tag is-warn">예외</span>' : '') +
            '<span class="qa-mp3-wrap">' + mp3Btns + '</span>' +
          '</div>' +
          '<div class="qa-ch-row">' + choicesHtml + '</div>' +
          '</div>'
        );
      }).join('');

      const sentPreview = String(w.sentEn || '').replace(/\{\{(.*?)\}\}/g, '<strong style="color:#3182F6;">[$1]</strong>');

      return (
        '<article class="qa-card">' +
          '<div class="qa-card-head">' +
            '<div class="qa-card-title">' +
              '<span class="qa-no">#' + esc(w.no) + '</span>' +
              '<strong class="qa-word">' + esc(w.word) + '</strong>' +
              '<span class="qa-ko">' + esc(w.meaning) + '</span>' +
              badgeHtml +
            '</div>' +
            '<button type="button" class="qa-open-btn" data-qa-open="' + esc(w.no) + '">문제 열기</button>' +
          '</div>' +
          '<div class="qa-meta">' +
            '<span>표시: <b>[' + esc(disp.kindLabel) + '] ' + esc(disp.badgeText || '-') + '</b></span>' +
            '<span>엔진: <b>' + esc(w.seg || '-') + '</b></span>' +
            '<span>조립: <b>' + esc(chunkText) + '</b></span>' +
          '</div>' +
          '<div class="qa-meta">' +
            '<span>' + esc(w.ipa || '') + '</span>' +
            '<span>' + esc(w.topic || '') + '</span>' +
          '</div>' +
          '<div class="qa-q-list">' + qRowsHtml + '</div>' +
          (sentPreview ? '<div class="qa-sent">' + sentPreview + ' <small>(' + esc(w.sentKo || '') + ')</small></div>' : '') +
        '</article>'
      );
    }

    function paintList() {
      const listEl = document.getElementById('qa-list');
      const countEl = document.getElementById('qa-count');
      if (!listEl || !countEl) return;
      const filtered = getFiltered();
      const slice = filtered.slice(0, visibleCount);
      countEl.textContent = filtered.length + '개 표시 (전체 ' + allWords.length + '단어)';

      if (!slice.length) {
        listEl.innerHTML = '<div class="qa-empty">조건에 맞는 단어가 없습니다.</div>';
        return;
      }

      const moreHtml = filtered.length > visibleCount
        ? '<button type="button" class="eng-btn eng-btn-soft" id="qa-more-btn" style="width:100%;margin-top:6px;">더 보기 (' + (filtered.length - visibleCount) + '개 남음)</button>'
        : '';
      listEl.innerHTML = slice.map(renderCardHtml).join('') + moreHtml;

      const moreBtn = document.getElementById('qa-more-btn');
      if (moreBtn) {
        moreBtn.addEventListener('click', function () {
          visibleCount += PAGE_SIZE;
          paintList();
        });
      }

      listEl.querySelectorAll('[data-qa-mp3]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const f = btn.getAttribute('data-qa-mp3');
          if (f && EngApp.audioSeq) EngApp.audioSeq.playPhonemeOnce([f]);
        });
      });

      listEl.querySelectorAll('[data-qa-open]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const no = Number(btn.getAttribute('data-qa-open'));
          const wObj = allWords.find(function (x) { return Number(x.no) === no; });
          if (!wObj || !EngApp.stageWordFocus) return;
          // 검수 화면의 난이도/빈칸 수를 일시 반영해 바로 무음 테스트 실행
          EngApp.state.setQuickReviewMode(true);
          EngApp.state.updateSettings({
            sheetConfig: {
              phonicsDifficulty: difficulty,
              phonicsMaxBlanks: maxBlanks,
              quickReviewMode: true
            }
          });
          EngApp.stageWordFocus.runWordFocusSession('검수 #' + wObj.no, wObj, function () {
            openQaModal();
          });
        });
      });
    }

    const filterBtns = [
      { id: 'all', label: '전체' },
      { id: 'phonics', label: '파닉스' },
      { id: 'sight', label: '통암기' },
      { id: 'magic_e', label: '매직e' },
      { id: 'compound_word', label: '복합어' },
      { id: 'syllable_word', label: '음절' },
      { id: 'chunk_build', label: '청크조립' },
      { id: 'exception', label: '예외' },
      { id: 'compound', label: '복합음가' },
      { id: 'silent', label: '묵음' }
    ].map(function (f) {
      return '<button type="button" class="qa-filter-btn' + (filterKey === f.id ? ' is-on' : '') + '" data-qa-filter="' + f.id + '">' + f.label + '</button>';
    }).join('');

    root.innerHTML =
      '<div class="eng-backdrop" id="qa-backdrop">' +
        '<div class="eng-modal is-toss-study is-qa-modal" role="dialog" aria-modal="true" aria-label="850단어 문제 빠른 검수">' +
          '<div class="eng-modal-head">' +
            '<h2 class="eng-modal-title">850단어 문제 검수</h2>' +
            '<button type="button" class="eng-modal-close" id="qa-close" aria-label="닫기">✕</button>' +
          '</div>' +
          '<div class="eng-modal-body">' +
            '<div class="qa-toolbar">' +
              '<input type="search" id="qa-search" class="cfg-inp" placeholder="단어, 뜻, 번호, 주제 검색 (예: school, 629, 동물)" />' +
              '<div class="qa-filter-row">' + filterBtns + '</div>' +
              '<div class="qa-opts-row">' +
                '<select id="qa-diff" class="self-select">' +
                  '<option value="basic"' + (difficulty === 'basic' ? ' selected' : '') + '>초급 (규칙만)</option>' +
                  '<option value="advanced"' + (difficulty === 'advanced' ? ' selected' : '') + '>심화 (예외 포함)</option>' +
                '</select>' +
                '<select id="qa-blanks" class="self-select">' +
                  '<option value="2"' + (maxBlanks === 2 ? ' selected' : '') + '>빈칸 1~2개</option>' +
                  '<option value="1"' + (maxBlanks === 1 ? ' selected' : '') + '>빈칸 1개만</option>' +
                '</select>' +
              '</div>' +
              '<div class="qa-count" id="qa-count"></div>' +
            '</div>' +
            '<div class="qa-list" id="qa-list"></div>' +
          '</div>' +
          '<div class="eng-modal-foot">' +
            '<button type="button" class="eng-btn eng-btn-soft" id="qa-close-foot" style="width:100%;">닫기</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    const close = function () {
      if (EngApp.audioSeq) EngApp.audioSeq.cancel();
      root.innerHTML = '';
    };
    document.getElementById('qa-close').addEventListener('click', close);
    document.getElementById('qa-close-foot').addEventListener('click', close);
    document.getElementById('qa-backdrop').addEventListener('click', function (e) {
      if (e.target === e.currentTarget) close();
    });

    const searchInp = document.getElementById('qa-search');
    searchInp.addEventListener('input', function () {
      searchText = searchInp.value || '';
      visibleCount = PAGE_SIZE;
      paintList();
    });

    root.querySelectorAll('[data-qa-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterKey = btn.getAttribute('data-qa-filter');
        visibleCount = PAGE_SIZE;
        root.querySelectorAll('[data-qa-filter]').forEach(function (b) {
          b.classList.toggle('is-on', b.getAttribute('data-qa-filter') === filterKey);
        });
        paintList();
      });
    });

    document.getElementById('qa-diff').addEventListener('change', function (e) {
      difficulty = e.target.value === 'advanced' ? 'advanced' : 'basic';
      paintList();
    });
    document.getElementById('qa-blanks').addEventListener('change', function (e) {
      maxBlanks = Number(e.target.value) === 1 ? 1 : 2;
      paintList();
    });

    paintList();
  }

  /* ---------- 부모 테스트용 44개 음가(.mp3) 단독 테스트 모달 ---------- */
  function openPhonemeTestModal() {
    const root = document.getElementById('eng-modal-root');
    if (!root || !EngApp.phonics || !EngApp.audioSeq) return;
    const esc = EngApp.state.esc;
    const catalog = EngApp.phonics.PHONEME_CATALOG || [];

    // 그룹별 묶기
    const groups = [];
    const seen = {};
    catalog.forEach(function (p) {
      const gk = p.groupLabel || p.group || '기타';
      if (!seen[gk]) {
        seen[gk] = { label: gk, items: [] };
        groups.push(seen[gk]);
      }
      seen[gk].items.push(p);
    });

    let repeatTwice = false;

    function renderBody() {
      const sectionsHtml = groups.map(function (g) {
        const cards = g.items.map(function (p) {
          const exWord = String(p.examples || '').split(',')[0].trim();
          return (
            '<div class="ph-test-card">' +
              '<button type="button" class="ph-test-play" data-pt-mp3="' + esc(p.file) + '">' +
                '<strong class="ph-test-pat">' + esc(p.pattern) + '</strong>' +
                '<span class="ph-test-ipa">' + esc(p.ipa) + '</span>' +
                '<span class="ph-test-file">' + esc(p.file) + '</span>' +
              '</button>' +
              (exWord
                ? '<button type="button" class="ph-test-word" data-pt-word="' + esc(exWord) + '">' + esc(exWord) + '</button>'
                : '') +
            '</div>'
          );
        }).join('');
        return (
          '<section class="ph-test-sec">' +
            '<h3 class="ph-test-sec-title">' + esc(g.label) + ' (' + g.items.length + ')</h3>' +
            '<div class="ph-test-grid">' + cards + '</div>' +
          '</section>'
        );
      }).join('');

      root.innerHTML =
        '<div class="eng-backdrop" id="pt-backdrop">' +
          '<div class="eng-modal is-toss-study is-qa-modal" role="dialog" aria-modal="true" aria-label="44개 음가 단독 테스트">' +
            '<div class="eng-modal-head">' +
              '<h2 class="eng-modal-title">44개 음가 테스트</h2>' +
              '<button type="button" class="eng-modal-close" id="pt-close" aria-label="닫기">✕</button>' +
            '</div>' +
            '<div class="eng-modal-body">' +
              '<div class="ph-test-bar">' +
                '<span class="ph-test-hint">음가 카드를 누르면 mp3 재생 · 하단 버튼은 예시 단어 TTS</span>' +
                '<button type="button" class="qa-filter-btn' + (repeatTwice ? ' is-on' : '') + '" id="pt-repeat-btn">' +
                  (repeatTwice ? '2회 재생' : '1회 재생') +
                '</button>' +
              '</div>' +
              sectionsHtml +
            '</div>' +
            '<div class="eng-modal-foot">' +
              '<button type="button" class="eng-btn eng-btn-soft" id="pt-close-foot" style="width:100%;">닫기</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      const close = function () {
        if (EngApp.audioSeq) EngApp.audioSeq.cancel();
        root.innerHTML = '';
      };
      document.getElementById('pt-close').addEventListener('click', close);
      document.getElementById('pt-close-foot').addEventListener('click', close);
      document.getElementById('pt-backdrop').addEventListener('click', function (e) {
        if (e.target === e.currentTarget) close();
      });
      document.getElementById('pt-repeat-btn').addEventListener('click', function () {
        repeatTwice = !repeatTwice;
        renderBody();
      });
      root.querySelectorAll('[data-pt-mp3]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const f = btn.getAttribute('data-pt-mp3');
          if (!f) return;
          if (repeatTwice) EngApp.audioSeq.playPhonemeTwice([f]);
          else EngApp.audioSeq.playPhonemeOnce([f]);
        });
      });
      root.querySelectorAll('[data-pt-word]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const w = btn.getAttribute('data-pt-word');
          if (w) EngApp.audioSeq.playWordOnce(w);
        });
      });
    }

    renderBody();
  }

  EngApp.qa = {
    openQaModal: openQaModal,
    openPhonemeTestModal: openPhonemeTestModal
  };
})(window);
