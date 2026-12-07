/* js/app-learn.js · 상단 네비게이션 · 단원 학습 홈 · 단원 상세 */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const A = MathBank._app;
  const S = A.state;

  function activeTabKey() {
    if (S.currentView === 'drill') return 'drill';
    if (S.currentView === 'sheet') return 'sheet';
    if (S.currentView === 'wrong') return 'wrong';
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
            '<span class="user-avatar">' + A.esc(st.profile.avatar) + '</span>' +
            '<span class="user-name">' + A.esc(st.profile.name) + '</span>' +
            '<span class="user-gear">⚙️</span>' +
          '</button>' +

          '<nav class="main-tabs" aria-label="주요 메뉴">' +
            '<button class="main-tab' + (tab === 'learn' ? ' active' : '') + '" id="tab-learn">📘 단원 학습</button>' +
            '<button class="main-tab' + (tab === 'drill' ? ' active' : '') + '" id="tab-drill">⚡ 연산 드릴</button>' +
            '<button class="main-tab' + (tab === 'sheet' ? ' active' : '') + '" id="tab-sheet">🖨️ 학습지 만들기</button>' +
          '</nav>' +

          '<div class="nav-right">' +
            '<span class="stat-pill" id="nav-star-pill" title="모은 별">⭐ ' + st.stars + '</span>' +
            '<button class="wrong-pill' + (tab === 'wrong' ? ' active' : '') + (wrongCnt > 0 ? ' has-items' : '') + '" id="tab-wrong">📝 오답 ' + wrongCnt + '</button>' +
          '</div>' +
        '</div>' +
      '</header>'
    );
  }

  function bindTopNav() {
    document.getElementById('btn-open-profile').addEventListener('click', function () {
      MathBank.sound.playTap();
      A.openSettingsModal();
    });
    document.getElementById('tab-learn').addEventListener('click', function () {
      MathBank.speech.stop();
      MathBank.sound.playTap();
      S.currentView = 'learn';
      A.render();
    });
    document.getElementById('tab-drill').addEventListener('click', function () {
      MathBank.speech.stop();
      MathBank.sound.playTap();
      S.currentView = 'drill';
      A.render();
    });
    document.getElementById('tab-sheet').addEventListener('click', function () {
      MathBank.speech.stop();
      MathBank.sound.playTap();
      A.openSheetWithParentGate();
    });
    document.getElementById('tab-wrong').addEventListener('click', function () {
      MathBank.speech.stop();
      MathBank.sound.playTap();
      S.currentView = 'wrong';
      A.render();
    });
  }

  /* ===================== TAB 1. 📘 단원 학습 (초단순 홈) ===================== */
  function renderLearnHome() {
    const units = MathBank.curriculum.getUnitsBySemester(S.activeSemester);

    const cardsHTML = units.map(function (u) {
      const uSum = MathBank.state.getUnitMissionSummary(u);
      const done = uSum.clearedLessons;
      const total = uSum.totalLessons;
      const pct = uSum.pct;

      if (!u.ready) {
        return (
          '<div class="simple-unit-card locked">' +
            '<div class="suc-emoji">' + u.emoji + '</div>' +
            '<div class="suc-title">' + A.esc(u.shortTitle) + '</div>' +
            '<div class="suc-soon">준비 중</div>' +
          '</div>'
        );
      }

      const progText = uSum.unitCleared
        ? ('🏆 단원 클리어 (' + done + '/' + total + ')')
        : (done === 0 && uSum.totalDaysDone > 0)
          ? (done + ' / ' + total + ' 차시 · ' + uSum.totalDaysDone + '일차')
          : (done + ' / ' + total + ' 차시');

      return (
        '<button class="simple-unit-card ready' + (uSum.unitCleared ? ' unit-cleared' : '') + '" data-open-unit="' + u.id + '" style="--u-main:' + u.theme.main + ';--u-dark:' + u.theme.dark + ';--u-soft:' + u.theme.soft + ';--u-border:' + u.theme.border + ';">' +
          '<div class="suc-head">' +
            '<span class="suc-emoji">' + u.emoji + '</span>' +
            '<div class="suc-titles">' +
              '<div class="suc-title-row">' +
                '<div class="suc-title">' + A.esc(u.shortTitle) + '</div>' +
                (uSum.unitCleared ? '<span class="suc-clear-pill">🏆 완료</span>' : '') +
              '</div>' +
              '<div class="suc-sub">' + A.esc(u.summary) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="suc-foot">' +
            '<div class="suc-prog">' +
              '<div class="suc-bar"><span style="width:' + pct + '%"></span></div>' +
              '<span class="suc-pct">' + progText + '</span>' +
            '</div>' +
            '<span class="suc-go">' + (uSum.unitCleared ? '복습하기 ➜' : '시작하기 ➜') + '</span>' +
          '</div>' +
        '</button>'
      );
    }).join('');

    const latestSess = MathBank.state.getLatestSession();
    const resumeBannerHTML = latestSess
      ? '<div class="resume-banner" id="home-resume-banner">' +
          '<div class="rb-info">' +
            '<span class="rb-tag">📌 이어풀기</span>' +
            '<div class="rb-txt">' +
              '<b>' + A.esc(latestSess.title || '풀던 문제') + '</b>' +
              '<span>' + latestSess.idx + ' / ' + latestSess.total + '문제 완료 · ' + (latestSess.idx + 1) + '번부터 이어서 풀 수 있어요</span>' +
            '</div>' +
          '</div>' +
          '<div class="rb-actions">' +
            '<button class="btn btn-primary btn-sm" id="home-resume-go">▶ 이어 풀기</button>' +
            '<button class="icon-btn rb-close" id="home-resume-dismiss" title="저장 기록 지우기" aria-label="닫기">✕</button>' +
          '</div>' +
        '</div>'
      : '';

    A.appRoot.innerHTML =
      '<div class="amber-world">' +
        renderTopNav() +
        '<main class="simple-main">' +
          resumeBannerHTML +
          '<div class="learn-bar">' +
            '<h1>어느 단원을 공부할까요?</h1>' +
            '<div class="sem-switch">' +
              '<button class="sem-btn' + (S.activeSemester === '1-2' ? ' active' : '') + '" data-sem="1-2">1학년 2학기</button>' +
              '<button class="sem-btn' + (S.activeSemester === '1-1' ? ' active' : '') + '" data-sem="1-1">1학년 1학기</button>' +
            '</div>' +
          '</div>' +
          '<div class="simple-unit-grid">' + cardsHTML + '</div>' +
        '</main>' +
      '</div>';

    bindTopNav();

    const homeResumeBtn = document.getElementById('home-resume-go');
    if (homeResumeBtn && latestSess) {
      homeResumeBtn.addEventListener('click', function () {
        MathBank.sound.playTap();
        A.resumeSavedSession(latestSess);
      });
    }
    const homeDismissBtn = document.getElementById('home-resume-dismiss');
    if (homeDismissBtn && latestSess) {
      homeDismissBtn.addEventListener('click', function () {
        MathBank.sound.playTap();
        MathBank.state.clearSession(latestSess.key);
        renderLearnHome();
      });
    }

    A.appRoot.querySelectorAll('[data-sem]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        S.activeSemester = btn.getAttribute('data-sem');
        renderLearnHome();
      });
    });

    A.appRoot.querySelectorAll('[data-open-unit]').forEach(function (card) {
      card.addEventListener('click', function () {
        MathBank.sound.playTap();
        S.activeUnitId = card.getAttribute('data-open-unit');
        S.currentView = 'unit';
        A.render();
      });
    });
  }

  /* ===================== 단원 내부: 차시 목록 ===================== */
  function renderUnit() {
    const u = MathBank.curriculum.getUnit(S.activeUnitId);
    const st = MathBank.state.get();
    const uSum = MathBank.state.getUnitMissionSummary(u);
    const unitQuizKey = 'standalone:unit:' + u.id;
    const savedUnitQuiz = MathBank.state.getSession(unitQuizKey);

    const lessonItems = (u.lessons || []).map(function (l) {
      const ms = MathBank.state.getLessonMissionStatus(l.id, u.id);
      const done = ms.completed;
      const lSess = MathBank.state.getLessonSession(l.id);

      const doneSet = {};
      ms.completedDays.forEach(function (d) { doneSet[d] = true; });
      const dayDots = [];
      for (let d = 1; d <= ms.totalDays; d++) {
        const isD = !!doneSet[d];
        const isMid = !!(lSess && lSess.lessonMode === 'mission' && lSess.missionDay === d);
        dayDots.push(
          '<span class="clr-day-dot' + (isD ? ' done' : isMid ? ' mid' : '') + '" title="' + d + '일차">' +
            (isD ? '✓' : d) +
          '</span>'
        );
      }

      const dayStatusPill = done
        ? '<span class="clr-day-pill done">✓ 클리어</span>'
        : ms.daysDone > 0
          ? '<span class="clr-day-pill partial">📅 ' + ms.daysDone + '/' + ms.totalDays + '일차</span>'
          : '<span class="clr-day-pill todo">0/' + ms.totalDays + '일차</span>';

      const sessPill = lSess
        ? '<span class="clr-prog-pill">▶ ' + (lSess.lessonMode === 'mission' && lSess.missionDay ? (lSess.missionDay + '일차 ') : '') + '진행 중 ' + lSess.idx + '/' + lSess.total + '</span>'
        : '';

      return (
        '<button class="clean-lesson-row' + (done ? ' done' : '') + (lSess ? ' in-progress' : '') + '" data-open-lesson="' + l.id + '">' +
          '<span class="clr-num">' + (done ? '✓' : l.order) + '</span>' +
          '<div class="clr-info">' +
            '<div class="clr-title-row">' +
              '<span class="clr-title">' + A.esc(l.title) + '</span>' +
              dayStatusPill +
              sessPill +
            '</div>' +
            '<div class="clr-sub-row">' +
              '<span class="clr-sub">' + A.esc(l.summary) + '</span>' +
              '<span class="clr-day-dots" aria-label="일차 완료 표시">' + dayDots.join('') + '</span>' +
            '</div>' +
          '</div>' +
        '</button>'
      );
    }).join('');

    const unitResumeHTML = savedUnitQuiz
      ? '<div class="resume-banner unit-resume" id="unit-resume-banner">' +
          '<div class="rb-info">' +
            '<span class="rb-tag">📌 풀던 단원 문제</span>' +
            '<div class="rb-txt">' +
              '<b>' + A.esc(savedUnitQuiz.title || (u.shortTitle + ' 단원 문제')) + '</b>' +
              '<span>' + savedUnitQuiz.idx + ' / ' + savedUnitQuiz.total + '문제 완료 · ' + (savedUnitQuiz.idx + 1) + '번부터 이어 풀기</span>' +
            '</div>' +
          '</div>' +
          '<div class="rb-actions">' +
            '<button class="btn btn-primary btn-sm" id="unit-resume-go">▶ 이어 풀기</button>' +
            '<button class="icon-btn rb-close" id="unit-resume-dismiss" title="저장 기록 지우기" aria-label="닫기">✕</button>' +
          '</div>' +
        '</div>'
      : '';

    const unitStatusBadge = uSum.unitCleared
      ? '<span class="cub-status-pill is-clear">🏆 단원 클리어! (' + uSum.clearedLessons + '/' + uSum.totalLessons + ' 차시)</span>'
      : '<span class="cub-status-pill">📘 교과서·익힘 ' + uSum.clearedLessons + ' / ' + uSum.totalLessons + ' 차시 클리어' +
          (uSum.totalDaysDone > 0 ? ' · 누적 ' + uSum.totalDaysDone + '/' + uSum.totalDaysAll + '일차' : '') +
        '</span>';

    const panelHintText = st.missionTotalDays === 'auto'
      ? '🎯 오늘미션 2~3일차 완주 시 클리어'
      : ('🎯 오늘미션 ' + st.missionTotalDays + '일차 완주 시 클리어');

    A.appRoot.innerHTML =
      '<div class="page-shell" style="--u-main:' + u.theme.main + ';--u-dark:' + u.theme.dark + ';--u-soft:' + u.theme.soft + ';--u-border:' + u.theme.border + ';">' +
        renderTopNav() +
        '<main class="simple-main narrow">' +
          '<div class="back-row">' +
            '<button class="btn btn-outline btn-sm" id="btn-back-learn">← 단원 목록</button>' +
          '</div>' +

          '<div class="clean-unit-banner' + (uSum.unitCleared ? ' is-clear' : '') + '">' +
            '<div class="cub-left">' +
              '<span class="cub-emoji">' + u.emoji + '</span>' +
              '<div>' +
                '<div class="cub-sem">' + A.esc(u.semesterLabel) + '</div>' +
                '<h1>' + A.esc(u.shortTitle) + '</h1>' +
                '<div class="cub-meta">' + unitStatusBadge + '</div>' +
              '</div>' +
            '</div>' +
            '<div class="cub-actions">' +
              '<button class="btn btn-primary" id="btn-unit-quiz20">✏️ 단원 문제 풀기</button>' +
              '<button class="btn btn-gold" id="btn-unit-pdf">🖨️ 학습지 PDF</button>' +
            '</div>' +
          '</div>' +

          unitResumeHTML +

          '<section class="clean-panel">' +
            '<div class="clean-panel-head">' +
              '<h2 class="clean-panel-title">교과서·수학익힘 차시 목록</h2>' +
              '<span class="clean-panel-hint">' + panelHintText + '</span>' +
            '</div>' +
            '<div class="clean-lesson-list">' + lessonItems + '</div>' +
          '</section>' +
        '</main>' +
      '</div>';

    bindTopNav();

    const unitResumeBtn = document.getElementById('unit-resume-go');
    if (unitResumeBtn && savedUnitQuiz) {
      unitResumeBtn.addEventListener('click', function () {
        MathBank.sound.playTap();
        A.resumeSavedSession(savedUnitQuiz);
      });
    }
    const unitDismissBtn = document.getElementById('unit-resume-dismiss');
    if (unitDismissBtn && savedUnitQuiz) {
      unitDismissBtn.addEventListener('click', function () {
        MathBank.sound.playTap();
        MathBank.state.clearSession(unitQuizKey);
        renderUnit();
      });
    }

    document.getElementById('btn-back-learn').addEventListener('click', function () {
      MathBank.sound.playTap();
      S.currentView = 'learn';
      A.render();
    });

    function launchUnitQuiz(countsObj) {
      const counts = Object.assign({ 1: 6, 2: 8, 3: 4, 4: 2 }, countsObj || {});
      MathBank.state.clearSession(unitQuizKey);
      const set = MathBank.engine.buildCustomSet({
        seed: MathBank.prng.makeCode('U'),
        unitIds: [u.id],
        counts: counts,
        layout: 'workbook',
        includeConcept: false
      });
      A.launchTrackedStandaloneQuiz({
        sessionKey: unitQuizKey,
        roundSet: set,
        mode: 'bank',
        returnView: 'unit',
        unitId: u.id,
        doneLabel: '단원으로 돌아가기 ➜',
        onFreshStart: function () { launchUnitQuiz(counts); },
        onOpenPDF: function (rs) { A.openSheetWith(rs); }
      });
    }

    document.getElementById('btn-unit-quiz20').addEventListener('click', function () {
      MathBank.sound.playTap();
      const curCounts = MathBank.state.get().unitQuizCounts;
      A.openCountsConfigModal({
        title: '✏️ ' + u.shortTitle + ' · 단원 문제 설정',
        subtitle: '원하는 문제 종류(개념·유형·응용·심화)와 문항 수를 자유롭게 조절하세요.',
        counts: curCounts,
        applyLabel: '🚀 바로 풀기',
        presets: [
          { label: '🐣 8문제 (예비초1)', counts: { 1: 4, 2: 3, 3: 1, 4: 0 } },
          { label: '📅 12문제 (데일리)', counts: { 1: 4, 2: 5, 3: 2, 4: 1 } },
          { label: '📘 20문제 (단원평가)', counts: { 1: 6, 2: 8, 3: 4, 4: 2 } }
        ],
        onApply: function (nextCounts) {
          MathBank.state.updateUnitQuizCounts(nextCounts);
          launchUnitQuiz(nextCounts);
        },
        onPDF: function (nextCounts) {
          MathBank.state.updateUnitQuizCounts(nextCounts);
          A.openSheetWithParentGate(function () {
            S.sheetState.source = 'curriculum';
            S.sheetState.semester = u.semester || '1-1';
            S.sheetState.unitIds = [u.id];
            S.sheetState.lessonId = 'all';
            S.sheetState.counts = nextCounts;
            S.sheetState.includeConcept = false;
            S.sheetState.roundsCount = 1;
            S.sheetState.seed = MathBank.prng.makeCode('WB');
          });
        }
      });
    });

    document.getElementById('btn-unit-pdf').addEventListener('click', function () {
      MathBank.sound.playTap();
      A.openSheetWithParentGate(function () {
        S.sheetState.source = 'curriculum';
        S.sheetState.semester = u.semester || '1-1';
        S.sheetState.unitIds = [u.id];
        S.sheetState.lessonId = 'all';
        S.sheetState.counts = Object.assign({}, MathBank.state.get().unitQuizCounts);
        S.sheetState.includeConcept = true;
        S.sheetState.roundsCount = 1;
        S.sheetState.seed = MathBank.prng.makeCode('WB');
      });
    });

    A.appRoot.querySelectorAll('[data-open-lesson]').forEach(function (row) {
      row.addEventListener('click', function () {
        MathBank.sound.playTap();
        S.activeLessonId = row.getAttribute('data-open-lesson');
        const savedL = MathBank.state.getLessonSession(S.activeLessonId);
        const ms = MathBank.state.getLessonMissionStatus(S.activeLessonId, u.id);
        if (savedL) {
          S.lessonBankState.mode = savedL.lessonMode || 'mission';
          S.lessonBankState.missionDay = savedL.missionDay || ms.nextDay;
          if (savedL.stepLevel) S.lessonBankState.stepLevel = savedL.stepLevel;
          if (savedL.stepCount) S.lessonBankState.stepCount = savedL.stepCount;
        } else {
          S.lessonBankState.mode = 'mission';
          S.lessonBankState.missionDay = ms.nextDay;
        }
        S.lessonBankState.lastFps = {};
        S.currentView = 'lesson';
        A.render();
      });
    });
  }


  A.activeTabKey = activeTabKey;
  A.renderTopNav = renderTopNav;
  A.bindTopNav = bindTopNav;
  A.renderLearnHome = renderLearnHome;
  A.renderUnit = renderUnit;
})(window);
