/* js/app-state.js · 앱 공유 상태 & 유틸리티 (초등 2학년) */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  MathBank._app = {
    appRoot: document.getElementById('app-root'),
    state: {
      currentView: 'learn',
      activeSemester: '2-2',
      activeUnitId: '2-2-u1',
      activeLessonId: '',
      activeQuizOpts: null,

      // 차시별 웹앱 풀이 상태: 'mission'(오늘미션) | 'challenge'(도전문제) | 'levels'(단계별 풀기) | 'wrong'(오답노트)
      lessonBankState: {
        mode: 'mission',
        missionDay: 1,
        stepLevel: 1,
        stepCount: 5,
        autoRead: false,
        lastFps: {}
      },

      // Tab 2: 1·2·3학년 세분화 순수 연산 드릴 상태
      drillState: {
        activeGrade: 2,
        topicIds: ['g2-mul-2', 'g2-mul-3', 'g2-mul-4', 'g2-mul-5'],
        count: 10,
        styleMode: 'mix', // 'mix' | 'horiz' | 'vert'
        roundsCount: 1,
        includeAnswers: true,
        seed: MathBank.prng.makeCode('DR'),
        drillMode: 'pure', // 'pure' | 'principle'
        principle: {
          grade: 2,
          topicId: 'p2-add-2d',
          strategyIds: ['place-split', 'round-adjust'],
          compareMode: false,
          showExample: true,
          count: 6
        }
      },

      // Tab 3: 학습지 만들기 상태 (전 학기·다중 단원/차시·난이도·변형/오개념 자유 혼합 인쇄)
      sheetState: {
        source: 'curriculum',     // 'curriculum' | 'wrong'
        semester: '2-2', // '2-1' | '2-2' | 'all'
        unitIds: [],
        lessonId: 'all',          // 하위 호환용 ('all' | 단일차시id | 'custom')
        lessonMap: {},            // { [unitId]: [lessonId, ...] } 비어있으면 단원 전체
        sourceMode: 'all',        // 'all' | 'base' | 'variant' | 'misconception' | 'split'
        counts: { 1: 6, 2: 8, 3: 4, 4: 2 },
        variantCounts: { 1: 2, 2: 2, 3: 1, 4: 1 },
        orderMode: 'mixed',       // 'level'(난이도순) | 'mixed'(완전섞기) | 'unit'(단원순)
        balanceUnits: true,       // 다중 단원 선택 시 단원별 균등 배분
        showUnitBadge: true,      // 혼합 학습지 문항별 단원 출처 표시
        expandedLessonPanel: false,
        wrongScope: 'all',        // 'all' | 'drill' | unitId | 'lesson:<lessonId>'
        wrongCountMode: 8,        // 'exact' | 8 | 10 | 12 | 16 | 20
        wrongExplainAll: true,
        includeConcept: true,
        includeAnswers: true,
        roundsCount: 1,
        seed: MathBank.prng.makeCode('WB'),
        // v4 4탭 직관 학습지 · 발행·채점 · 복습 끼워넣기 상태
        activeTab: 'quick', // 'quick' | 'custom' | 'wrong' | 'history'
        quickRecipe: 'review', // 'preview' | 'review' | 'unitTest' | 'miscTrap'
        quickCount: 12,
        patternCounts: { concept: 3, basic: 4, repr: 2, misc: 2, word: 1, adv: 2 },
        arrangeMode: 'warmup', // 'warmup' | 'zigzag' | 'unitBlock' | 'mixed'
        customSlots: null, // { sig, questions, lockedMap }
        wrongFilter: 'all', // 'all' | 'wrong' | 'unsure' | 'repeat' | 'misc' | 'recent'
        wrongReissueMode: 'variant', // 'variant' | 'exact'
        selectedWrongKeys: [],
        wrongRepeatMult: 2,
        wrongMixReview: false,
        reviewInjectCount: 0, // 0 | 2 | 4
        reviewInjectFilter: 'all', // 'all' | 'wrong' | 'unsure'
        gradingSheetId: null,
        gradingShowAnswers: true,
        gradingReviewFilter: 'all', // 'all' | 'wrong' | 'unsure'
        gradingReviewMode: 'variant', // 'variant' | 'exact'
        historyReviewRounds: null
      },

      // A4 미리보기 표시 모드: 'fit'(한 화면에 A4 전체 맞춤) | 'actual'(100% 크게 보기)
      previewZoomMode: 'fit',
      previewResizeTimer: null,
      activeBackExitHandler: null
    }
  };
  const A = MathBank._app;
  const S = A.state;

  function renderPreviewZoomToggle() {
    return (
      '<div class="ptb-zoom-seg" role="group" aria-label="미리보기 크기">' +
        '<button class="ptb-zoom-btn' + (S.previewZoomMode === 'fit' ? ' active' : '') + '" data-pv-zoom="fit">📄 한눈에</button>' +
        '<button class="ptb-zoom-btn' + (S.previewZoomMode === 'actual' ? ' active' : '') + '" data-pv-zoom="actual">🔍 크게</button>' +
      '</div>'
    );
  }

  function applyPreviewScale() {
    const stream = document.getElementById('preview-stream');
    if (!stream) return;
    const sheets = Array.from(stream.querySelectorAll('.a4-sheet'));
    if (!sheets.length) return;

    sheets.forEach(function (sheet) {
      if (!sheet.parentElement || !sheet.parentElement.classList.contains('a4-preview-slot')) {
        const slot = document.createElement('div');
        slot.className = 'a4-preview-slot';
        sheet.parentNode.insertBefore(slot, sheet);
        slot.appendChild(sheet);
      }
    });

    const isFit = S.previewZoomMode === 'fit';
    stream.classList.toggle('is-fit', isFit);
    stream.classList.toggle('is-actual', !isFit);

    const availW = Math.max(240, stream.clientWidth - 2);
    const availH = Math.max(460, window.innerHeight - 140);

    sheets.forEach(function (sheet) {
      const slot = sheet.parentElement;
      const rawW = sheet.offsetWidth || 794;
      const rawH = sheet.offsetHeight || 1123;
      if (isFit) {
        const scale = Math.min(1, availW / rawW, availH / rawH);
        slot.style.width = Math.floor(rawW * scale) + 'px';
        slot.style.height = Math.floor(rawH * scale) + 'px';
        sheet.style.transform = 'scale(' + scale.toFixed(4) + ')';
      } else {
        slot.style.width = Math.ceil(rawW) + 'px';
        slot.style.height = Math.ceil(rawH) + 'px';
        sheet.style.transform = 'none';
      }
    });
  }

  function bindPreviewZoom() {
    A.appRoot.querySelectorAll('[data-pv-zoom]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const next = btn.getAttribute('data-pv-zoom');
        if (!next || next === S.previewZoomMode) return;
        MathBank.sound.playTap();
        S.previewZoomMode = next;
        A.appRoot.querySelectorAll('[data-pv-zoom]').forEach(function (b) {
          b.classList.toggle('active', b.getAttribute('data-pv-zoom') === S.previewZoomMode);
        });
        applyPreviewScale();
      });
    });
    applyPreviewScale();
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(applyPreviewScale);
    }
  }

  global.addEventListener('resize', function () {
    if (S.previewResizeTimer) global.clearTimeout(S.previewResizeTimer);
    S.previewResizeTimer = global.setTimeout(applyPreviewScale, 90);
  });

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function sumCounts(c) {
    if (!c) return 0;
    return (Number(c[1]) || 0) + (Number(c[2]) || 0) + (Number(c[3]) || 0) + (Number(c[4]) || 0);
  }

  function formatCountsBrief(c) {
    const parts = [];
    if (c[1]) parts.push('개념' + c[1]);
    if (c[2]) parts.push('유형' + c[2]);
    if (c[3]) parts.push('응용' + c[3]);
    if (c[4]) parts.push('심화' + c[4]);
    return sumCounts(c) + '문제' + (parts.length ? ' · ' + parts.join('/') : '');
  }

  function syncNavStats() {
    const st = MathBank.state.get();
    const starEl = document.getElementById('nav-star-pill');
    if (starEl) starEl.textContent = '⭐ ' + st.stars;
    const wrongEl = document.getElementById('tab-wrong');
    if (wrongEl) {
      const cnt = st.wrongNotes.length;
      wrongEl.textContent = '📝 오답 ' + cnt;
      wrongEl.classList.toggle('has-items', cnt > 0);
    }
  }

  A.renderPreviewZoomToggle = renderPreviewZoomToggle;
  A.applyPreviewScale = applyPreviewScale;
  A.bindPreviewZoom = bindPreviewZoom;
  A.esc = esc;
  A.sumCounts = sumCounts;
  A.formatCountsBrief = formatCountsBrief;
  A.syncNavStats = syncNavStats;
})(window);
