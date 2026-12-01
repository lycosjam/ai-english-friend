/* =========================================================
   js/app.js · 초등 2학년 수학 — 초단순 3탭 구조
   1) 📘 단원 학습   (아이 중심: 차시별 개념 + 문제 풀기)
   2) ⚡ 연산 드릴   (순수 계산식 20문항만: 곱셈구구 + 2-1 덧셈·뺄셈)
   3) 🖨️ 학습지 만들기 (부모님 중심: 단원·난이도별 문항 수 자유 설정 → A4 컬러 PDF/인앱)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  const appRoot = document.getElementById('app-root');

  // Top-level navigation: 'learn' | 'drill' | 'sheet' | 'unit' | 'lesson' | 'quiz' | 'wrong'
  let currentView = 'learn';
  let activeSemester = '2-2';
  let activeUnitId = '2-2-u1';
  let activeLessonId = '';
  let activeQuizOpts = null;

  // 차시별 문제은행 웹앱 풀이 상태 (개념 / 유형 / 응용 / 심화 + 랜덤)
  let lessonBankState = {
    level: 1,
    count: 5,
    autoRead: false,
    lastFps: {}
  };

  // Tab 2: 순수 연산 드릴 상태
  let drillState = {
    topicIds: ['mul-all'],
    styleMode: 'mix', // 'mix' | 'horiz' | 'vert'
    roundsCount: 1,
    includeAnswers: true,
    seed: MathBank.prng.makeCode('DR')
  };

  // Tab 3: 학습지 만들기 상태 (시중 문제집형 전용)
  let sheetState = {
    unitIds: ['2-2-u1'],
    lessonId: 'all',
    counts: { 1: 6, 2: 8, 3: 4, 4: 2 },
    includeConcept: true,
    includeAnswers: true,
    roundsCount: 1,
    seed: MathBank.prng.makeCode('WB')
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function sumCounts(c) {
    return (Number(c[1]) || 0) + (Number(c[2]) || 0) + (Number(c[3]) || 0) + (Number(c[4]) || 0);
  }

  function activeTabKey() {
    if (currentView === 'drill') return 'drill';
    if (currentView === 'sheet') return 'sheet';
    if (currentView === 'wrong') return 'wrong';
    return 'learn';
  }

  /* ===================== 공용 3탭 상단 네비게이션 ===================== */
  function renderTopNav() {
    const st = MathBank.state.get();
    const tab = activeTabKey();
    const wrongCnt = st.wrongNotes.length;

    return (
      '<header class="app-nav">' +
        '<div class="nav-inner">' +
          '<button class="user-pill" id="btn-open-profile" title="이름·학교·음성 설정">' +
            '<span class="user-avatar">' + esc(st.profile.avatar) + '</span>' +
            '<span class="user-name">' + esc(st.profile.name) + '</span>' +
            '<span class="user-gear">⚙️</span>' +
          '</button>' +

          '<nav class="main-tabs" aria-label="주요 메뉴">' +
            '<button class="main-tab' + (tab === 'learn' ? ' active' : '') + '" id="tab-learn">📘 단원 학습</button>' +
            '<button class="main-tab' + (tab === 'drill' ? ' active' : '') + '" id="tab-drill">⚡ 연산 드릴</button>' +
            '<button class="main-tab' + (tab === 'sheet' ? ' active' : '') + '" id="tab-sheet">🖨️ 학습지 만들기</button>' +
          '</nav>' +

          '<div class="nav-right">' +
            '<span class="stat-pill" title="모은 별">⭐ ' + st.stars + '</span>' +
            '<button class="wrong-pill' + (tab === 'wrong' ? ' active' : '') + (wrongCnt > 0 ? ' has-items' : '') + '" id="tab-wrong">📝 오답 ' + wrongCnt + '</button>' +
          '</div>' +
        '</div>' +
      '</header>'
    );
  }

  function bindTopNav() {
    document.getElementById('btn-open-profile').addEventListener('click', function () {
      MathBank.sound.playTap();
      openSettingsModal();
    });
    document.getElementById('tab-learn').addEventListener('click', function () {
      MathBank.speech.stop();
      MathBank.sound.playTap();
      currentView = 'learn';
      render();
    });
    document.getElementById('tab-drill').addEventListener('click', function () {
      MathBank.speech.stop();
      MathBank.sound.playTap();
      currentView = 'drill';
      render();
    });
    document.getElementById('tab-sheet').addEventListener('click', function () {
      MathBank.speech.stop();
      MathBank.sound.playTap();
      currentView = 'sheet';
      render();
    });
    document.getElementById('tab-wrong').addEventListener('click', function () {
      MathBank.speech.stop();
      MathBank.sound.playTap();
      currentView = 'wrong';
      render();
    });
  }

  /* ===================== TAB 1. 📘 단원 학습 (초단순 홈) ===================== */
  function renderLearnHome() {
    const st = MathBank.state.get();
    const units = MathBank.curriculum.getUnitsBySemester(activeSemester);

    const cardsHTML = units.map(function (u) {
      const done = (u.lessons || []).filter(function (l) {
        return st.lessonProgress[l.id] && st.lessonProgress[l.id].completed;
      }).length;
      const total = (u.lessons || []).length;
      const pct = total ? Math.round((done / total) * 100) : 0;

      if (!u.ready) {
        return (
          '<div class="simple-unit-card locked">' +
            '<div class="suc-emoji">' + u.emoji + '</div>' +
            '<div class="suc-title">' + esc(u.shortTitle) + '</div>' +
            '<div class="suc-soon">준비 중</div>' +
          '</div>'
        );
      }

      return (
        '<button class="simple-unit-card ready" data-open-unit="' + u.id + '" style="--u-main:' + u.theme.main + ';--u-dark:' + u.theme.dark + ';--u-soft:' + u.theme.soft + ';--u-border:' + u.theme.border + ';">' +
          '<div class="suc-head">' +
            '<span class="suc-emoji">' + u.emoji + '</span>' +
            '<div class="suc-titles">' +
              '<div class="suc-title">' + esc(u.shortTitle) + '</div>' +
              '<div class="suc-sub">' + esc(u.summary) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="suc-foot">' +
            '<div class="suc-prog">' +
              '<div class="suc-bar"><span style="width:' + pct + '%"></span></div>' +
              '<span class="suc-pct">' + done + ' / ' + total + ' 차시</span>' +
            '</div>' +
            '<span class="suc-go">시작하기 ➜</span>' +
          '</div>' +
        '</button>'
      );
    }).join('');

    appRoot.innerHTML =
      '<div class="amber-world">' +
        renderTopNav() +
        '<main class="simple-main">' +
          '<div class="learn-bar">' +
            '<h1>어느 단원을 공부할까요?</h1>' +
            '<div class="sem-switch">' +
              '<button class="sem-btn' + (activeSemester === '2-2' ? ' active' : '') + '" data-sem="2-2">2학년 2학기</button>' +
              '<button class="sem-btn' + (activeSemester === '2-1' ? ' active' : '') + '" data-sem="2-1">2학년 1학기</button>' +
            '</div>' +
          '</div>' +
          '<div class="simple-unit-grid">' + cardsHTML + '</div>' +
        '</main>' +
      '</div>';

    bindTopNav();

    appRoot.querySelectorAll('[data-sem]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        activeSemester = btn.getAttribute('data-sem');
        renderLearnHome();
      });
    });

    appRoot.querySelectorAll('[data-open-unit]').forEach(function (card) {
      card.addEventListener('click', function () {
        MathBank.sound.playTap();
        activeUnitId = card.getAttribute('data-open-unit');
        currentView = 'unit';
        render();
      });
    });
  }

  /* ===================== 단원 내부: 차시 목록 ===================== */
  function renderUnit() {
    const u = MathBank.curriculum.getUnit(activeUnitId);
    const st = MathBank.state.get();

    const lessonItems = (u.lessons || []).map(function (l) {
      const done = st.lessonProgress[l.id] && st.lessonProgress[l.id].completed;
      return (
        '<button class="clean-lesson-row' + (done ? ' done' : '') + '" data-open-lesson="' + l.id + '">' +
          '<span class="clr-num">' + (done ? '✓' : l.order) + '</span>' +
          '<div class="clr-info">' +
            '<div class="clr-title">' + esc(l.title) + '</div>' +
            '<div class="clr-sub">' + esc(l.summary) + '</div>' +
          '</div>' +
        '</button>'
      );
    }).join('');

    appRoot.innerHTML =
      '<div class="page-shell" style="--u-main:' + u.theme.main + ';--u-dark:' + u.theme.dark + ';--u-soft:' + u.theme.soft + ';--u-border:' + u.theme.border + ';">' +
        renderTopNav() +
        '<main class="simple-main narrow">' +
          '<div class="back-row">' +
            '<button class="btn btn-outline btn-sm" id="btn-back-learn">← 단원 목록</button>' +
          '</div>' +

          '<div class="clean-unit-banner">' +
            '<div class="cub-left">' +
              '<span class="cub-emoji">' + u.emoji + '</span>' +
              '<div>' +
                '<div class="cub-sem">' + esc(u.semesterLabel) + '</div>' +
                '<h1>' + esc(u.shortTitle) + '</h1>' +
              '</div>' +
            '</div>' +
            '<div class="cub-actions">' +
              '<button class="btn btn-primary" id="btn-unit-quiz20">✏️ 단원 20문제 풀기</button>' +
              '<button class="btn btn-gold" id="btn-unit-pdf">🖨️ 학습지 PDF</button>' +
            '</div>' +
          '</div>' +

          '<section class="clean-panel">' +
            '<h2 class="clean-panel-title">교과서 순서대로 차시 목록</h2>' +
            '<div class="clean-lesson-list">' + lessonItems + '</div>' +
          '</section>' +
        '</main>' +
      '</div>';

    bindTopNav();

    document.getElementById('btn-back-learn').addEventListener('click', function () {
      MathBank.sound.playTap();
      currentView = 'learn';
      render();
    });

    function launchUnitQuiz20() {
      const set = MathBank.engine.buildCustomSet({
        seed: MathBank.prng.makeCode('U'),
        unitIds: [u.id],
        counts: { 1: 6, 2: 8, 3: 4, 4: 2 },
        layout: 'workbook',
        includeConcept: false
      });
      startQuiz({
        roundSet: set,
        mode: 'bank',
        doneLabel: '단원으로 돌아가기 ➜',
        onReroll: function () { launchUnitQuiz20(); },
        onComplete: function () { currentView = 'unit'; render(); },
        onExit: function () { currentView = 'unit'; render(); },
        onOpenPDF: function (rs) { openSheetWith(rs); }
      });
    }

    document.getElementById('btn-unit-quiz20').addEventListener('click', function () {
      MathBank.sound.playTap();
      launchUnitQuiz20();
    });

    document.getElementById('btn-unit-pdf').addEventListener('click', function () {
      MathBank.sound.playTap();
      sheetState.unitIds = [u.id];
      sheetState.lessonId = 'all';
      sheetState.counts = { 1: 6, 2: 8, 3: 4, 4: 2 };
      sheetState.includeConcept = true;
      sheetState.roundsCount = 1;
      sheetState.seed = MathBank.prng.makeCode('WB');
      currentView = 'sheet';
      render();
    });

    appRoot.querySelectorAll('[data-open-lesson]').forEach(function (row) {
      row.addEventListener('click', function () {
        MathBank.sound.playTap();
        activeLessonId = row.getAttribute('data-open-lesson');
        lessonBankState.level = 1;
        lessonBankState.lastFps = {};
        currentView = 'lesson';
        render();
      });
    });
  }

  /* ===================== 차시별 문제은행 웹앱 풀이 (개념 · 유형 · 응용 · ★심화 + 랜덤) ===================== */
  function renderLesson() {
    const u = MathBank.curriculum.getUnit(activeUnitId);
    const l = MathBank.curriculum.getLesson(activeUnitId, activeLessonId);
    if (!l) { currentView = 'unit'; render(); return; }

    const LEVEL_BTNS = [
      { id: 1, icon: '🌱', label: '개념문제', sub: '교과서 기본', main: '#10B981', soft: '#ECFDF5', dark: '#047857' },
      { id: 2, icon: '📘', label: '유형문제', sub: '익힘책 핵심', main: '#3B82F6', soft: '#EFF6FF', dark: '#1D4ED8' },
      { id: 3, icon: '🔥', label: '응용문제', sub: '2단계 문장제', main: '#F59E0B', soft: '#FEF3C7', dark: '#B45309' },
      { id: 4, icon: '🏆', label: '★심화문제', sub: '사고력 도전', main: '#EC4899', soft: '#FDF2F8', dark: '#BE185D' }
    ];

    const levelButtonsHTML = LEVEL_BTNS.map(function (b) {
      const active = lessonBankState.level === b.id;
      return (
        '<button class="lpb-lvl-btn' + (active ? ' active' : '') + '" data-lpb-lvl="' + b.id + '" style="--lb-main:' + b.main + ';--lb-soft:' + b.soft + ';--lb-dark:' + b.dark + ';">' +
          '<span class="lpb-lvl-ico">' + b.icon + '</span>' +
          '<span class="lpb-lvl-txt">' +
            '<span class="lpb-lvl-name">' + b.label + '</span>' +
            '<span class="lpb-lvl-sub">' + b.sub + '</span>' +
          '</span>' +
        '</button>'
      );
    }).join('');

    appRoot.innerHTML =
      '<div class="page-shell" style="--u-main:' + u.theme.main + ';--u-dark:' + u.theme.dark + ';--u-soft:' + u.theme.soft + ';--u-border:' + u.theme.border + ';">' +
        renderTopNav() +
        '<main class="simple-main lesson-bank-main">' +
          '<div class="lpb-header">' +
            '<div class="lpb-head-left">' +
              '<button class="btn btn-outline btn-sm" id="btn-back-unit">← ' + esc(u.shortTitle) + '</button>' +
              '<div class="lpb-title-wrap">' +
                '<span class="lpb-order-pill">' + l.order + '차시</span>' +
                '<h1 class="lpb-title">' + esc(l.title) + '</h1>' +
              '</div>' +
            '</div>' +
            '<div class="lpb-head-right">' +
              '<div class="lpb-count-seg" role="group" aria-label="문항 수">' +
                '<button class="lpb-cnt-btn' + (lessonBankState.count === 5 ? ' active' : '') + '" data-lpb-cnt="5">5문제</button>' +
                '<button class="lpb-cnt-btn' + (lessonBankState.count === 10 ? ' active' : '') + '" data-lpb-cnt="10">10문제</button>' +
              '</div>' +
              '<button class="btn btn-primary btn-sm" id="btn-lesson-random" title="같은 난이도의 새로운 랜덤 문제 뽑기">🎲 새 문제 랜덤</button>' +
              '<button class="btn btn-gold btn-sm" id="btn-lesson-pdf" title="이 차시 A4 PDF 학습지 만들기">🖨️ PDF</button>' +
            '</div>' +
          '</div>' +

          '<div class="lpb-level-grid" role="tablist" aria-label="문제 난이도 선택">' +
            levelButtonsHTML +
          '</div>' +

          '<div id="lesson-quiz-mount" class="lpb-quiz-mount"></div>' +
        '</main>' +
      '</div>';

    bindTopNav();

    function syncControlsUI() {
      appRoot.querySelectorAll('[data-lpb-lvl]').forEach(function (btn) {
        const id = Number(btn.getAttribute('data-lpb-lvl'));
        btn.classList.toggle('active', id === lessonBankState.level);
      });
      appRoot.querySelectorAll('[data-lpb-cnt]').forEach(function (btn) {
        const c = Number(btn.getAttribute('data-lpb-cnt'));
        btn.classList.toggle('active', c === lessonBankState.count);
      });
    }

    function loadLessonSet() {
      MathBank.speech.stop();
      syncControlsUI();
      const set = MathBank.engine.buildLevelPracticeSet({
        unitId: u.id,
        lessonId: l.id,
        level: lessonBankState.level,
        count: lessonBankState.count,
        avoidFps: lessonBankState.lastFps
      });
      const nextFps = {};
      (set.questions || []).forEach(function (q) { if (q.fp) nextFps[q.fp] = true; });
      lessonBankState.lastFps = nextFps;

      const nextLvlObj = LEVEL_BTNS.find(function (x) { return x.id === lessonBankState.level + 1; });
      const mountEl = document.getElementById('lesson-quiz-mount');
      if (!mountEl) return;

      MathBank.quizUI.mount(mountEl, {
        roundSet: set,
        mode: 'lesson',
        lessonId: l.id,
        embedded: true,
        autoRead: lessonBankState.autoRead,
        onAutoReadChange: function (val) { lessonBankState.autoRead = val; },
        onReroll: function () { loadLessonSet(); },
        onNextLevel: nextLvlObj ? function () {
          lessonBankState.level = nextLvlObj.id;
          lessonBankState.lastFps = {};
          loadLessonSet();
        } : null,
        nextLevelLabel: nextLvlObj ? (nextLvlObj.icon + ' ' + nextLvlObj.label + ' 도전 ➜') : '',
        doneLabel: '차시 목록으로',
        onComplete: function () { currentView = 'unit'; render(); },
        onExit: function () { currentView = 'unit'; render(); },
        onOpenPDF: function () {
          sheetState.unitIds = [u.id];
          sheetState.lessonId = l.id;
          const counts = { 1: 0, 2: 0, 3: 0, 4: 0 };
          counts[lessonBankState.level] = 20;
          sheetState.counts = counts;
          sheetState.includeConcept = false;
          sheetState.roundsCount = 1;
          sheetState.seed = MathBank.prng.makeCode('LSN');
          currentView = 'sheet';
          render();
        }
      });
    }

    document.getElementById('btn-back-unit').addEventListener('click', function () {
      MathBank.speech.stop();
      MathBank.sound.playTap();
      currentView = 'unit';
      render();
    });

    appRoot.querySelectorAll('[data-lpb-lvl]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const nextLvl = Number(btn.getAttribute('data-lpb-lvl'));
        if (nextLvl !== lessonBankState.level) {
          lessonBankState.level = nextLvl;
          lessonBankState.lastFps = {};
        }
        loadLessonSet();
      });
    });

    appRoot.querySelectorAll('[data-lpb-cnt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        lessonBankState.count = Number(btn.getAttribute('data-lpb-cnt')) || 5;
        loadLessonSet();
      });
    });

    document.getElementById('btn-lesson-random').addEventListener('click', function () {
      MathBank.sound.playPop();
      loadLessonSet();
    });

    document.getElementById('btn-lesson-pdf').addEventListener('click', function () {
      MathBank.speech.stop();
      MathBank.sound.playTap();
      sheetState.unitIds = [u.id];
      sheetState.lessonId = l.id;
      sheetState.counts = { 1: 6, 2: 8, 3: 4, 4: 2 };
      sheetState.includeConcept = false;
      sheetState.roundsCount = 1;
      sheetState.seed = MathBank.prng.makeCode('LSN');
      currentView = 'sheet';
      render();
    });

    loadLessonSet();
  }

  /* ===================== TAB 2. ⚡ 순수 연산 드릴 (100% 계산식만!) ===================== */
  function renderDrill() {
    const st = MathBank.state.get();
    const rounds = MathBank.drillBank.buildBatch({
      topicIds: drillState.topicIds,
      styleMode: drillState.styleMode,
      count: 20,
      roundsCount: drillState.roundsCount,
      seed: drillState.seed
    });

    const mulTopics = MathBank.drillBank.TOPICS.filter(function (t) { return t.group === '2-2 곱셈구구'; });
    const addSubTopics = MathBank.drillBank.TOPICS.filter(function (t) { return t.group === '2-1 덧셈·뺄셈'; });

    function topicButtons(list) {
      return list.map(function (t) {
        const on = drillState.topicIds.indexOf(t.id) !== -1;
        return '<button class="simple-chip' + (on ? ' active' : '') + '" data-drill-topic="' + t.id + '">' + esc(t.label) + '</button>';
      }).join('');
    }

    const anyVertSupported = drillState.topicIds.some(function (id) {
      return MathBank.drillBank.getTopic(id).supportsVert;
    });

    const previewHTML = MathBank.pdfSheet.renderBatchHTML(rounds, st.profile, {
      includeConcept: false,
      includeAnswers: drillState.includeAnswers,
      explainMode: 'hard',
      showLevelBadge: false
    });
    const totalSheets = (previewHTML.match(/class="a4-sheet /g) || []).length;

    appRoot.innerHTML =
      '<div class="page-shell">' +
        renderTopNav() +
        '<div class="clean-studio-grid">' +
          '<aside class="clean-sidebar">' +
            '<div class="cs-head">' +
              '<h1>⚡ 순수 연산 드릴</h1>' +
              '<p>문장제 없이 순수 계산식 20문항만 깔끔하게 뽑아요.</p>' +
            '</div>' +

            '<div class="cs-block">' +
              '<div class="cs-label">✖️ 2-2 곱셈구구</div>' +
              '<div class="simple-chip-wrap">' + topicButtons(mulTopics) + '</div>' +
            '</div>' +

            '<div class="cs-block">' +
              '<div class="cs-label">➕ 2-1 덧셈·뺄셈</div>' +
              '<div class="simple-chip-wrap">' + topicButtons(addSubTopics) + '</div>' +
            '</div>' +

            (anyVertSupported
              ? '<div class="cs-block">' +
                  '<div class="cs-label">문제 모양</div>' +
                  '<div class="seg3">' +
                    '<button class="seg-btn' + (drillState.styleMode === 'mix' ? ' active' : '') + '" data-dstyle="mix">가로+세로</button>' +
                    '<button class="seg-btn' + (drillState.styleMode === 'horiz' ? ' active' : '') + '" data-dstyle="horiz">가로셈만</button>' +
                    '<button class="seg-btn' + (drillState.styleMode === 'vert' ? ' active' : '') + '" data-dstyle="vert">세로셈만</button>' +
                  '</div>' +
                '</div>'
              : '') +

            '<div class="cs-block cs-inline-opts">' +
              '<label class="inline-sel"><span>회차</span>' +
                '<select id="dr-rounds">' +
                  [1, 2, 3, 4, 5, 6, 7].map(function (n) {
                    return '<option value="' + n + '"' + (drillState.roundsCount === n ? ' selected' : '') + '>' + n + '회 (' + n + '쪽)</option>';
                  }).join('') +
                '</select>' +
              '</label>' +
              '<label class="chk-inline"><input type="checkbox" id="dr-ans"' + (drillState.includeAnswers ? ' checked' : '') + '/> 정답지</label>' +
              '<button class="btn btn-soft btn-sm" id="dr-reroll">🎲 새 숫자</button>' +
            '</div>' +

            '<div class="cs-cta">' +
              '<button class="btn btn-primary btn-lg btn-block" id="dr-print">🖨️ A4 PDF 인쇄 (' + totalSheets + '쪽)</button>' +
              '<button class="btn btn-success btn-lg btn-block" id="dr-play">📱 인앱에서 바로 풀기</button>' +
            '</div>' +
          '</aside>' +

          '<section class="studio-preview-pane">' +
            '<div class="preview-toolbar">' +
              '<span><b>📄 1쪽 20문항 연산 드릴 미리보기</b> · 총 ' + totalSheets + '쪽</span>' +
              '<span class="ptb-tip">인쇄 시 [PDF로 저장] · [배경 그래픽 켜기]</span>' +
            '</div>' +
            '<div class="preview-paper-stream" id="preview-stream">' + previewHTML + '</div>' +
          '</section>' +
        '</div>' +
      '</div>';

    bindTopNav();

    appRoot.querySelectorAll('[data-drill-topic]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const tid = btn.getAttribute('data-drill-topic');
        const idx = drillState.topicIds.indexOf(tid);
        if (idx >= 0) {
          if (drillState.topicIds.length > 1) drillState.topicIds.splice(idx, 1);
        } else {
          // 같은 그룹 내 복수 선택 또는 단일 전환을 자연스럽게 지원 (최대 3개까지 혼합)
          drillState.topicIds.push(tid);
          if (drillState.topicIds.length > 3) drillState.topicIds.shift();
        }
        renderDrill();
      });
    });

    appRoot.querySelectorAll('[data-dstyle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        drillState.styleMode = btn.getAttribute('data-dstyle');
        renderDrill();
      });
    });

    document.getElementById('dr-rounds').addEventListener('change', function (e) {
      drillState.roundsCount = Number(e.target.value) || 1;
      renderDrill();
    });

    document.getElementById('dr-ans').addEventListener('change', function (e) {
      drillState.includeAnswers = e.target.checked;
      renderDrill();
    });

    document.getElementById('dr-reroll').addEventListener('click', function () {
      MathBank.sound.playPop();
      drillState.seed = MathBank.prng.makeCode('DR');
      renderDrill();
    });

    document.getElementById('dr-print').addEventListener('click', function () {
      MathBank.sound.playTap();
      MathBank.pdfSheet.triggerPrint(rounds, st.profile, {
        includeConcept: false,
        includeAnswers: drillState.includeAnswers,
        explainMode: 'hard',
        showLevelBadge: false
      });
    });

    document.getElementById('dr-play').addEventListener('click', function () {
      MathBank.sound.playTap();
      startQuiz({
        roundSet: rounds[0],
        mode: 'bank',
        doneLabel: '연산 드릴로 돌아가기 ➜',
        onComplete: function () { currentView = 'drill'; render(); },
        onExit: function () { currentView = 'drill'; render(); }
      });
    });
  }

  /* ===================== TAB 3. 🖨️ 학습지 만들기 (초단순 3단계) ===================== */
  function renderSheetBuilder() {
    const st = MathBank.state.get();
    const readyUnits = MathBank.curriculum.getReadyUnits();
    const totalQ = sumCounts(sheetState.counts);

    const singleUnit = sheetState.unitIds.length === 1
      ? MathBank.curriculum.getUnit(sheetState.unitIds[0])
      : null;

    const lessonIds = (singleUnit && sheetState.lessonId && sheetState.lessonId !== 'all')
      ? [sheetState.lessonId]
      : null;

    const rounds = totalQ > 0
      ? MathBank.engine.buildMultiRoundBatch({
          seed: sheetState.seed,
          unitIds: sheetState.unitIds,
          lessonIds: lessonIds,
          counts: Object.assign({}, sheetState.counts),
          layout: 'workbook',
          includeConcept: sheetState.includeConcept
        }, sheetState.roundsCount)
      : [];

    const previewHTML = rounds.length
      ? MathBank.pdfSheet.renderBatchHTML(rounds, st.profile, {
          includeConcept: sheetState.includeConcept,
          includeAnswers: sheetState.includeAnswers,
          explainMode: 'hard',
          showLevelBadge: true
        })
      : '<div class="empty-preview">난이도별 문항 수를 1개 이상 선택해 주세요.</div>';
    const totalSheets = (previewHTML.match(/class="a4-sheet /g) || []).length;

    const unitChips = readyUnits.map(function (u) {
      const on = sheetState.unitIds.indexOf(u.id) !== -1;
      return '<button class="simple-chip' + (on ? ' active' : '') + '" data-sh-unit="' + u.id + '">' + u.emoji + ' ' + esc(u.shortTitle) + '</button>';
    }).join('');

    const lessonSel = singleUnit && singleUnit.lessons && singleUnit.lessons.length
      ? '<select class="clean-select" id="sh-lesson">' +
          '<option value="all"' + (sheetState.lessonId === 'all' ? ' selected' : '') + '>단원 전체</option>' +
          singleUnit.lessons.map(function (l) {
            return '<option value="' + l.id + '"' + (sheetState.lessonId === l.id ? ' selected' : '') + '>' + l.order + '차시. ' + esc(l.title) + '</option>';
          }).join('') +
        '</select>'
      : '';

    const presetRow = MathBank.curriculum.PRESETS.map(function (p) {
      const active = p.counts[1] === sheetState.counts[1] &&
        p.counts[2] === sheetState.counts[2] &&
        p.counts[3] === sheetState.counts[3] &&
        p.counts[4] === sheetState.counts[4];
      return '<button class="simple-chip sm' + (active ? ' active' : '') + '" data-sh-preset="' + p.id + '">' + p.emoji + ' ' + esc(p.name) + '</button>';
    }).join('');

    const steppers = MathBank.curriculum.LEVELS.map(function (lvl) {
      const v = Number(sheetState.counts[lvl.id] || 0);
      return (
        '<div class="clean-stepper" style="--l-main:' + lvl.color + ';--l-soft:' + lvl.soft + ';--l-dark:' + lvl.dark + ';">' +
          '<span class="cs-lvl-name">' + (lvl.id === 4 ? '★심화' : lvl.name) + '</span>' +
          '<div class="cs-step-btns">' +
            '<button class="s-btn" data-s-lvl="' + lvl.id + '" data-s-d="-1">−</button>' +
            '<input type="number" min="0" max="30" class="s-inp" data-s-inp="' + lvl.id + '" value="' + v + '"/>' +
            '<button class="s-btn" data-s-lvl="' + lvl.id + '" data-s-d="1">+</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    appRoot.innerHTML =
      '<div class="page-shell">' +
        renderTopNav() +
        '<div class="clean-studio-grid">' +
          '<aside class="clean-sidebar">' +
            '<div class="cs-head">' +
              '<h1>🖨️ 학습지 만들기</h1>' +
              '<p>단원과 난이도별 문항 수만 고르면 문제집 PDF가 완성돼요.</p>' +
            '</div>' +

            '<div class="cs-block">' +
              '<div class="cs-label">1. 단원 고르기</div>' +
              '<div class="simple-chip-wrap">' + unitChips + '</div>' +
              lessonSel +
            '</div>' +

            '<div class="cs-block">' +
              '<div class="cs-label-row">' +
                '<span class="cs-label">2. 난이도별 문항 수</span>' +
                '<span class="total-badge' + (totalQ === 0 ? ' zero' : '') + '">총 ' + totalQ + '문항</span>' +
              '</div>' +
              '<div class="simple-chip-wrap">' + presetRow + '</div>' +
              '<div class="clean-stepper-grid">' + steppers + '</div>' +
            '</div>' +

            '<div class="cs-block cs-inline-opts">' +
              '<label class="inline-sel"><span>회차</span>' +
                '<select id="sh-rounds">' +
                  [1, 2, 3, 4, 5, 6, 7].map(function (n) {
                    return '<option value="' + n + '"' + (sheetState.roundsCount === n ? ' selected' : '') + '>' + n + '회</option>';
                  }).join('') +
                '</select>' +
              '</label>' +
              '<label class="chk-inline"><input type="checkbox" id="sh-concept"' + (sheetState.includeConcept ? ' checked' : '') + '/> 개념박스</label>' +
              '<label class="chk-inline"><input type="checkbox" id="sh-ans"' + (sheetState.includeAnswers ? ' checked' : '') + '/> 정답지</label>' +
              '<button class="btn btn-soft btn-sm" id="sh-reroll">🎲 새 숫자</button>' +
            '</div>' +

            '<div class="cs-cta">' +
              '<button class="btn btn-primary btn-lg btn-block" id="sh-print" ' + (totalQ === 0 ? 'disabled' : '') + '>🖨️ A4 컬러 PDF 저장 (' + totalSheets + '쪽)</button>' +
              '<button class="btn btn-success btn-lg btn-block" id="sh-play" ' + (totalQ === 0 ? 'disabled' : '') + '>📱 인앱에서 바로 풀기</button>' +
            '</div>' +
          '</aside>' +

          '<section class="studio-preview-pane">' +
            '<div class="preview-toolbar">' +
              '<span><b>📄 A4 컬러 학습지 미리보기</b> · 총 ' + totalSheets + '쪽</span>' +
              '<span class="ptb-tip">인쇄 시 [PDF로 저장] · [배경 그래픽 켜기]</span>' +
            '</div>' +
            '<div class="preview-paper-stream" id="preview-stream">' + previewHTML + '</div>' +
          '</section>' +
        '</div>' +
      '</div>';

    bindTopNav();

    appRoot.querySelectorAll('[data-sh-unit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const uid = btn.getAttribute('data-sh-unit');
        const idx = sheetState.unitIds.indexOf(uid);
        if (idx >= 0) {
          if (sheetState.unitIds.length > 1) sheetState.unitIds.splice(idx, 1);
        } else {
          sheetState.unitIds.push(uid);
        }
        sheetState.lessonId = 'all';
        renderSheetBuilder();
      });
    });

    const lEl = document.getElementById('sh-lesson');
    if (lEl) {
      lEl.addEventListener('change', function () {
        sheetState.lessonId = lEl.value;
        renderSheetBuilder();
      });
    }

    appRoot.querySelectorAll('[data-sh-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const p = MathBank.curriculum.PRESETS.find(function (x) { return x.id === btn.getAttribute('data-sh-preset'); });
        if (p) {
          sheetState.counts = Object.assign({}, p.counts);
          sheetState.includeConcept = p.includeConcept;
          renderSheetBuilder();
        }
      });
    });

    appRoot.querySelectorAll('[data-s-lvl]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playPop();
        const lvl = Number(btn.getAttribute('data-s-lvl'));
        const d = Number(btn.getAttribute('data-s-d'));
        sheetState.counts[lvl] = Math.max(0, Math.min(30, (Number(sheetState.counts[lvl]) || 0) + d));
        renderSheetBuilder();
      });
    });

    appRoot.querySelectorAll('[data-s-inp]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        const lvl = Number(inp.getAttribute('data-s-inp'));
        sheetState.counts[lvl] = Math.max(0, Math.min(30, Math.floor(Number(inp.value) || 0)));
        renderSheetBuilder();
      });
    });

    document.getElementById('sh-rounds').addEventListener('change', function (e) {
      sheetState.roundsCount = Number(e.target.value) || 1;
      renderSheetBuilder();
    });
    document.getElementById('sh-concept').addEventListener('change', function (e) {
      sheetState.includeConcept = e.target.checked;
      renderSheetBuilder();
    });
    document.getElementById('sh-ans').addEventListener('change', function (e) {
      sheetState.includeAnswers = e.target.checked;
      renderSheetBuilder();
    });
    document.getElementById('sh-reroll').addEventListener('click', function () {
      MathBank.sound.playPop();
      sheetState.seed = MathBank.prng.makeCode('WB');
      renderSheetBuilder();
    });

    document.getElementById('sh-print').addEventListener('click', function () {
      if (!rounds.length) return;
      MathBank.sound.playTap();
      MathBank.pdfSheet.triggerPrint(rounds, st.profile, {
        includeConcept: sheetState.includeConcept,
        includeAnswers: sheetState.includeAnswers,
        explainMode: 'hard',
        showLevelBadge: true
      });
    });

    document.getElementById('sh-play').addEventListener('click', function () {
      if (!rounds.length) return;
      MathBank.sound.playTap();
      startQuiz({
        roundSet: rounds[0],
        mode: 'bank',
        doneLabel: '학습지 만들기로 ➜',
        onComplete: function () { currentView = 'sheet'; render(); },
        onExit: function () { currentView = 'sheet'; render(); },
        onOpenPDF: function () { currentView = 'sheet'; render(); }
      });
    });
  }

  /* ===================== 인앱 풀이 화면 ===================== */
  function renderQuiz() {
    appRoot.innerHTML = '<div class="page-shell">' + renderTopNav() + '<main class="quiz-main" id="quiz-mount"></main></div>';
    bindTopNav();
    MathBank.quizUI.mount(document.getElementById('quiz-mount'), activeQuizOpts);
  }

  /* ===================== 오답 노트 ===================== */
  function renderWrong() {
    const st = MathBank.state.get();
    const list = st.wrongNotes || [];

    const cardsHTML = list.length
      ? list.map(function (w) {
          const u = MathBank.curriculum.getUnit(w.unitId);
          const lvl = MathBank.curriculum.getLevel(w.level);
          return (
            '<div class="wn-card">' +
              '<div class="wn-meta">' +
                '<span class="lvl-pill" style="background:' + lvl.soft + ';color:' + lvl.dark + ';border-color:' + lvl.color + ';">' + lvl.name + '</span>' +
                '<span class="q-unit-pill" style="background:' + u.theme.soft + ';color:' + u.theme.dark + ';">' + esc(u.shortTitle) + '</span>' +
                '<button class="wn-del" data-del-wn="' + esc(w.id) + '" title="삭제">✕</button>' +
              '</div>' +
              '<div class="wn-prompt">' + w.prompt + '</div>' +
              '<div class="wn-ans">정답: <b>' + esc(w.answer) + esc(w.answerUnit || '') + '</b> · ' + (w.explanation || '') + '</div>' +
            '</div>'
          );
        }).join('')
      : '<div class="empty-card"><div class="ec-ico">🎉</div><h3>틀린 문제가 아직 없어요!</h3><p>문제를 풀다 틀리면 이곳에 자동으로 모여요.</p></div>';

    appRoot.innerHTML =
      '<div class="page-shell">' +
        renderTopNav() +
        '<main class="simple-main narrow">' +
          '<div class="clean-unit-banner wrong-banner">' +
            '<div class="cub-left">' +
              '<span class="cub-emoji">📝</span>' +
              '<div>' +
                '<div class="cub-sem">틀린 문제 복습</div>' +
                '<h1>오답 노트 (' + list.length + '문제)</h1>' +
              '</div>' +
            '</div>' +
            '<div class="cub-actions">' +
              '<button class="btn btn-success" id="wn-play" ' + (!list.length ? 'disabled' : '') + '>📱 다시 풀기</button>' +
              '<button class="btn btn-gold" id="wn-pdf" ' + (!list.length ? 'disabled' : '') + '>🖨️ 변형 복습지 PDF</button>' +
            '</div>' +
          '</div>' +
          '<div class="wn-list">' + cardsHTML + '</div>' +
        '</main>' +
      '</div>';

    bindTopNav();

    appRoot.querySelectorAll('[data-del-wn]').forEach(function (b) {
      b.addEventListener('click', function () {
        MathBank.sound.playTap();
        MathBank.state.removeWrongNote(b.getAttribute('data-del-wn'));
        renderWrong();
      });
    });

    const pBtn = document.getElementById('wn-play');
    if (pBtn) {
      pBtn.addEventListener('click', function () {
        if (!list.length) return;
        MathBank.sound.playTap();
        const qs = list.map(function (w, i) {
          const q = Object.assign({}, w.question);
          q.num = i + 1;
          q.originWrongKey = w.id;
          return q;
        });
        startQuiz({
          roundSet: { seed: 'WRONG', roundNo: 1, title: '오답 노트 다시 풀기', subtitle: qs.length + '문항', unitIds: ['2-2-u1'], questions: qs },
          mode: 'wrong',
          doneLabel: '오답 노트로 ➜',
          onComplete: function () { currentView = 'wrong'; render(); },
          onExit: function () { currentView = 'wrong'; render(); }
        });
      });
    }

    const pdfBtn = document.getElementById('wn-pdf');
    if (pdfBtn) {
      pdfBtn.addEventListener('click', function () {
        if (!list.length) return;
        MathBank.sound.playTap();
        const rev = MathBank.engine.buildWrongNoteReviewSet(list, 20);
        MathBank.pdfSheet.triggerPrint([rev], st.profile, {
          includeConcept: false, includeAnswers: true, explainMode: 'all', showLevelBadge: true
        });
      });
    }
  }

  /* ===================== 설정 & TTS 모달 ===================== */
  function openSettingsModal() {
    const existing = document.getElementById('settings-modal');
    if (existing) existing.remove();
    const st = MathBank.state.get();
    const liveCfg = MathBank.speech.getLiveConfig();
    const avatars = ['🦁', '🐰', '🐼', '🦊', '🐧', '🦖', '🦄', '🐱'];

    const modal = document.createElement('div');
    modal.id = 'settings-modal';
    modal.className = 'modal-backdrop';
    modal.innerHTML =
      '<div class="modal-card">' +
        '<div class="modal-head"><h2>⚙️ 이름 · 음성(TTS) 설정</h2><button class="icon-btn" id="m-close">✕</button></div>' +
        '<div class="modal-body">' +
          '<div class="m-section">' +
            '<h3>👤 학습자 정보 (PDF 상단에 자동 인쇄)</h3>' +
            '<div class="m-grid2">' +
              '<label><span>이름</span><input type="text" id="m-name" value="' + esc(st.profile.name) + '"/></label>' +
              '<label><span>소속 / 학년</span><input type="text" id="m-school" value="' + esc(st.profile.school) + '"/></label>' +
            '</div>' +
            '<div class="avatar-row">' +
              avatars.map(function (av) {
                return '<button class="av-btn' + (st.profile.avatar === av ? ' active' : '') + '" data-av="' + av + '">' + av + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<div class="m-section">' +
            '<h3>🔊 문제 읽어주기 (TTS)</h3>' +
            '<p class="m-note">' + (liveCfg.sharedKey ? '✅ 기존 앱의 Gemini 음성 키가 자동 연동되었어요.' : '기본 한국어 음성으로 바로 동작하며, Gemini API 키를 넣으면 선생님 목소리로 읽어줘요.') + '</p>' +
            '<div class="m-grid2">' +
              '<label><span>음성 엔진</span><select id="m-tts-engine"><option value="auto"' + (liveCfg.engine === 'auto' ? ' selected' : '') + '>자동 (Gemini Live)</option><option value="device"' + (liveCfg.engine === 'device' ? ' selected' : '') + '>기기 기본 음성</option></select></label>' +
              '<label><span>목소리</span><select id="m-tts-voice"><option value="Aoede"' + (liveCfg.voice === 'Aoede' ? ' selected' : '') + '>👩 여자 선생님</option><option value="Puck"' + (liveCfg.voice === 'Puck' ? ' selected' : '') + '>👨 남자 선생님</option></select></label>' +
            '</div>' +
            '<label class="m-full"><span>Gemini API 키 (선택)</span><input type="password" id="m-apikey" placeholder="' + (liveCfg.sharedKey ? '공유 키 사용 중' : 'AIza...') + '" value="' + esc(liveCfg.apiKey) + '"/></label>' +
            '<button class="btn btn-soft btn-sm" id="m-test-tts">🔊 음성 테스트</button>' +
          '</div>' +
        '</div>' +
        '<div class="modal-foot"><button class="btn btn-primary btn-block" id="m-save">✓ 저장하기</button></div>' +
      '</div>';

    document.body.appendChild(modal);
    let chosenAvatar = st.profile.avatar;
    modal.querySelectorAll('[data-av]').forEach(function (b) {
      b.addEventListener('click', function () {
        chosenAvatar = b.getAttribute('data-av');
        modal.querySelectorAll('[data-av]').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
      });
    });
    modal.querySelector('#m-close').addEventListener('click', function () { modal.remove(); });
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.remove(); });
    modal.querySelector('#m-test-tts').addEventListener('click', function () {
      MathBank.speech.setLiveConfig({
        apiKey: modal.querySelector('#m-apikey').value.trim(),
        voice: modal.querySelector('#m-tts-voice').value,
        engine: modal.querySelector('#m-tts-engine').value
      });
      MathBank.speech.speak('안녕하세요! 초등학교 2학년 수학 문제은행이에요.', true);
    });
    modal.querySelector('#m-save').addEventListener('click', function () {
      MathBank.sound.playCorrect();
      MathBank.state.updateProfile({
        name: modal.querySelector('#m-name').value.trim() || '이시율',
        school: modal.querySelector('#m-school').value.trim() || '초등 2학년',
        avatar: chosenAvatar
      });
      MathBank.speech.setLiveConfig({
        apiKey: modal.querySelector('#m-apikey').value.trim(),
        voice: modal.querySelector('#m-tts-voice').value,
        engine: modal.querySelector('#m-tts-engine').value
      });
      modal.remove();
      render();
    });
  }

  function openSheetWith(rs) {
    sheetState.unitIds = (rs.unitIds && rs.unitIds.length) ? rs.unitIds.slice() : ['2-2-u1'];
    sheetState.lessonId = (rs.lessonIds && rs.lessonIds.length === 1) ? rs.lessonIds[0] : 'all';
    if (rs.counts) sheetState.counts = Object.assign({}, rs.counts);
    sheetState.seed = rs.seed || MathBank.prng.makeCode('WB');
    sheetState.roundsCount = 1;
    currentView = 'sheet';
    render();
  }

  function startQuiz(opts) {
    activeQuizOpts = opts;
    currentView = 'quiz';
    render();
  }

  function render() {
    if (MathBank.quizUI && MathBank.quizUI.detach) MathBank.quizUI.detach();
    global.scrollTo(0, 0);
    if (currentView === 'learn') renderLearnHome();
    else if (currentView === 'unit') renderUnit();
    else if (currentView === 'lesson') renderLesson();
    else if (currentView === 'drill') renderDrill();
    else if (currentView === 'sheet') renderSheetBuilder();
    else if (currentView === 'quiz') renderQuiz();
    else if (currentView === 'wrong') renderWrong();
  }

  MathBank.app = { init: render };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})(window);
