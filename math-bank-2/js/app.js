/* js/app.js · 앱 진입점 · 퀴즈/오답노트 뷰 · 라우터 */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const A = MathBank._app;
  const S = A.state;

  function renderQuiz() {
    A.appRoot.innerHTML = '<div class="page-shell focus-mode"><main class="quiz-main focus-quiz-main" id="quiz-mount"></main></div>';
    S.activeBackExitHandler = (S.activeQuizOpts && (S.activeQuizOpts._rawExit || S.activeQuizOpts.onExit)) || function () { S.currentView = 'learn'; render(); };
    A.armQuizBackGuard();
    MathBank.quizUI.mount(document.getElementById('quiz-mount'), S.activeQuizOpts);
  }

  /* ===================== 오답 노트 (같은 유형 · 다른 숫자 변형 복습) ===================== */
  function renderWrong() {
    const st = MathBank.state.get();
    const list = st.wrongNotes || [];

    const cardsHTML = list.length
      ? list.map(function (w) {
          const u = (w.unitId && MathBank.curriculum.getUnit(w.unitId)) || {
            shortTitle: (w.question && w.question.gradeLabel) || '순수 연산 드릴',
            theme: { soft: '#EFF6FF', dark: '#1D4ED8' }
          };
          const lvl = MathBank.curriculum.getLevel(w.level || 1);
          return (
            '<div class="wn-card">' +
              '<div class="wn-meta">' +
                '<span class="lvl-pill" style="background:' + lvl.soft + ';color:' + lvl.dark + ';border-color:' + lvl.color + ';">' + lvl.name + '</span>' +
                '<span class="q-unit-pill" style="background:' + u.theme.soft + ';color:' + u.theme.dark + ';">' + A.esc(u.shortTitle) + '</span>' +
                '<button class="wn-del" data-del-wn="' + A.esc(w.id) + '" title="삭제">✕</button>' +
              '</div>' +
              '<div class="wn-prompt">' + w.prompt + '</div>' +
              '<div class="wn-ans">원래 정답: <b>' + A.esc(w.answer) + A.esc(w.answerUnit || '') + '</b> · ' + (w.explanation || '') + '</div>' +
            '</div>'
          );
        }).join('')
      : '<div class="empty-card"><div class="ec-ico">🎉</div><h3>틀린 문제가 아직 없어요!</h3><p>문제를 풀다 틀리거나 <b>[🤷 몰라요]</b>를 누르면 이곳에 자동으로 모여 <b>같은 유형의 다른 숫자</b>로 다시 풀 수 있어요.</p></div>';

    A.appRoot.innerHTML =
      '<div class="page-shell">' +
        A.renderTopNav() +
        '<main class="simple-main narrow">' +
          '<div class="clean-unit-banner wrong-banner">' +
            '<div class="cub-left">' +
              '<span class="cub-emoji">📝</span>' +
              '<div>' +
                '<div class="cub-sem">같은 유형 · 다른 숫자로 완전 정복</div>' +
                '<h1>오답 노트 (' + list.length + '문제)</h1>' +
              '</div>' +
            '</div>' +
            '<div class="cub-actions">' +
              '<button class="btn btn-success" id="wn-play" ' + (!list.length ? 'disabled' : '') + '>🔄 다른 숫자로 다시 풀기</button>' +
              '<button class="btn btn-gold" id="wn-pdf" ' + (!list.length ? 'disabled' : '') + '>🖨️ 오답 유형 PDF</button>' +
            '</div>' +
          '</div>' +
          '<div class="wn-list">' + cardsHTML + '</div>' +
        '</main>' +
      '</div>';

    A.bindTopNav();

    A.appRoot.querySelectorAll('[data-del-wn]').forEach(function (b) {
      b.addEventListener('click', function () {
        MathBank.sound.playTap();
        MathBank.state.removeWrongNote(b.getAttribute('data-del-wn'));
        renderWrong();
      });
    });

    function openWrongSheetPDF() {
      A.openSheetWithParentGate(function () {
        S.sheetState.source = 'wrong';
        S.sheetState.wrongScope = 'all';
        S.sheetState.roundsCount = 1;
        S.sheetState.seed = MathBank.prng.makeCode('REV');
      }, {
        title: '부모님 확인 · 오답 유형 PDF',
        desc: '오답노트 유형 학습지 PDF(정답지 포함)는 부모님 전용 기능이에요.<br/><b>아래 계산의 정답 버튼</b>을 눌러 열어 주세요.'
      });
    }

    function launchWrongVariantQuiz() {
      const latestList = MathBank.state.get().wrongNotes || [];
      if (!latestList.length) { S.currentView = 'wrong'; render(); return; }
      const variantSet = MathBank.engine.buildWrongNoteVariantQuiz(latestList, {
        title: '오답노트 · 다른 숫자 변형 복습'
      });
      const leaveWrong = function () { S.currentView = 'wrong'; render(); };
      startQuiz({
        roundSet: variantSet,
        mode: 'wrong',
        doneLabel: '오답 노트로 ➜',
        onStateChange: A.syncNavStats,
        onReroll: function () { A.confirmRerollQuiz(launchWrongVariantQuiz); },
        onComplete: leaveWrong,
        onExit: function () { A.confirmLeaveQuiz(leaveWrong); },
        _rawExit: leaveWrong,
        onOpenPDF: function () { openWrongSheetPDF(); }
      });
    }

    const pBtn = document.getElementById('wn-play');
    if (pBtn) {
      pBtn.addEventListener('click', function () {
        if (!list.length) return;
        MathBank.sound.playTap();
        launchWrongVariantQuiz();
      });
    }

    const pdfBtn = document.getElementById('wn-pdf');
    if (pdfBtn) {
      pdfBtn.addEventListener('click', function () {
        if (!list.length) return;
        MathBank.sound.playTap();
        openWrongSheetPDF();
      });
    }
  }

  function openSheetWith(rs) {
    A.openSheetWithParentGate(function () {
      if (rs && rs.isWrongReview) {
        S.sheetState.source = 'wrong';
        S.sheetState.wrongScope = 'all';
        S.sheetState.seed = rs.seed || MathBank.prng.makeCode('REV');
        S.sheetState.roundsCount = 1;
        return;
      }
      S.sheetState.source = 'curriculum';
      S.sheetState.unitIds = (rs.unitIds && rs.unitIds.length) ? rs.unitIds.slice() : ['2-2-u1'];
      S.sheetState.lessonId = (rs.lessonIds && rs.lessonIds.length === 1) ? rs.lessonIds[0] : 'all';
      if (rs.counts) S.sheetState.counts = Object.assign({}, rs.counts);
      S.sheetState.seed = rs.seed || MathBank.prng.makeCode('WB');
      S.sheetState.roundsCount = 1;
    });
  }

  function startQuiz(opts) {
    S.activeQuizOpts = opts;
    S.currentView = 'quiz';
    render();
  }

  function render() {
    if (MathBank.quizUI && MathBank.quizUI.detach) MathBank.quizUI.detach();
    S.activeBackExitHandler = null;
    global.scrollTo(0, 0);
    if (S.currentView === 'learn') A.renderLearnHome();
    else if (S.currentView === 'unit') A.renderUnit();
    else if (S.currentView === 'lesson') A.renderLesson();
    else if (S.currentView === 'drill') A.renderDrill();
    else if (S.currentView === 'sheet') A.renderSheetBuilder();
    else if (S.currentView === 'quiz') renderQuiz();
    else if (S.currentView === 'wrong') renderWrong();
  }

  MathBank.app = { init: render };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }

  A.renderQuiz = renderQuiz;
  A.renderWrong = renderWrong;
  A.openSheetWith = openSheetWith;
  A.startQuiz = startQuiz;
  A.render = render;
})(window);
