/* js/app-lesson.js · 차시별 웹앱 풀이 공간 */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const A = MathBank._app;
  const S = A.state;

  function renderLesson() {
    const u = MathBank.curriculum.getUnit(S.activeUnitId);
    const l = MathBank.curriculum.getLesson(S.activeUnitId, S.activeLessonId);
    if (!l) { S.currentView = 'unit'; A.render(); return; }

    const initMs = MathBank.state.getLessonMissionStatus(l.id, u.id);
    if (!S.lessonBankState.missionDay || S.lessonBankState.missionDay < 1 || S.lessonBankState.missionDay > initMs.totalDays) {
      S.lessonBankState.missionDay = initMs.nextDay;
    }

    const STEP_LEVELS = [
      { id: 1, icon: '🌱', label: '개념', main: '#10B981', soft: '#ECFDF5', dark: '#047857' },
      { id: 2, icon: '📘', label: '유형', main: '#3B82F6', soft: '#EFF6FF', dark: '#1D4ED8' },
      { id: 3, icon: '🔥', label: '응용', main: '#F59E0B', soft: '#FEF3C7', dark: '#B45309' },
      { id: 4, icon: '🏆', label: '심화', main: '#EC4899', soft: '#FDF2F8', dark: '#BE185D' }
    ];

    function getScopedWrongNotes() {
      const all = MathBank.state.get().wrongNotes || [];
      const byLesson = all.filter(function (w) { return w.lessonId === l.id; });
      if (byLesson.length > 0) return { list: byLesson, scope: 'lesson' };
      const byUnit = all.filter(function (w) { return w.unitId === u.id; });
      return { list: byUnit, scope: 'unit' };
    }

    function getModeButtonsMeta() {
      const wn = getScopedWrongNotes();
      return [
        { id: 'mission', icon: '🎯', label: '오늘미션', shortLabel: '오늘미션', badge: '', main: '#10B981', soft: '#ECFDF5', dark: '#047857' },
        { id: 'challenge', icon: '🔥', label: '도전문제', shortLabel: '도전문제', badge: '', main: '#F59E0B', soft: '#FEF3C7', dark: '#B45309' },
        { id: 'levels', icon: '📚', label: '단계별 풀기', shortLabel: '단계별', badge: '', main: '#3B82F6', soft: '#EFF6FF', dark: '#1D4ED8' },
        { id: 'wrong', icon: '📝', label: '오답노트', shortLabel: '오답노트', badge: wn.list.length ? String(wn.list.length) : '', main: '#F43F5E', soft: '#FFF1F2', dark: '#BE123C' }
      ];
    }

    const modeButtonsHTML = getModeButtonsMeta().map(function (b) {
      const active = S.lessonBankState.mode === b.id;
      return (
        '<button class="lpb-mode-tab' + (active ? ' active' : '') + '" data-lpb-mode="' + b.id + '" style="--lb-main:' + b.main + ';--lb-soft:' + b.soft + ';--lb-dark:' + b.dark + ';">' +
          '<span class="lpb-mt-ico">' + b.icon + '</span>' +
          '<span class="lpb-mt-full">' + b.label + '</span>' +
          '<span class="lpb-mt-short">' + b.shortLabel + '</span>' +
          '<span class="lpb-mt-badge" data-mode-badge="' + b.id + '"' + (b.badge ? '' : ' style="display:none;"') + '>' + A.esc(b.badge) + '</span>' +
        '</button>'
      );
    }).join('');

    const stepSubBarHTML =
      '<div class="lpb-step-bar" id="lpb-step-bar">' +
        '<div class="lpb-step-pills">' +
          STEP_LEVELS.map(function (lv) {
            return '<button class="lpb-step-pill' + (S.lessonBankState.stepLevel === lv.id ? ' active' : '') + '" data-step-lvl="' + lv.id + '" style="--lb-main:' + lv.main + ';--lb-soft:' + lv.soft + ';--lb-dark:' + lv.dark + ';">' + lv.icon + ' ' + lv.label + '</button>';
          }).join('') +
        '</div>' +
        '<div class="lpb-count-seg" role="group" aria-label="문항 수">' +
          [5, 8, 10].map(function (c) {
            return '<button class="lpb-cnt-btn' + (S.lessonBankState.stepCount === c ? ' active' : '') + '" data-step-cnt="' + c + '">' + c + '문제</button>';
          }).join('') +
        '</div>' +
      '</div>';

    A.appRoot.innerHTML =
      '<div class="page-shell focus-mode" style="--u-main:' + u.theme.main + ';--u-dark:' + u.theme.dark + ';--u-soft:' + u.theme.soft + ';--u-border:' + u.theme.border + ';">' +
        '<header class="focus-bar">' +
          '<div class="focus-bar-inner">' +
            '<button class="fb-back" id="btn-back-unit" title="' + A.esc(u.shortTitle) + ' 차시 목록으로" aria-label="뒤로 가기">←</button>' +
            '<div class="fb-title-group">' +
              '<span class="fb-order">' + l.order + '차시</span>' +
              '<h1 class="fb-title">' + A.esc(l.title) + '</h1>' +
            '</div>' +
            '<div class="fb-tools">' +
              '<button class="fb-tool" id="btn-lesson-config" title="문제 수·일차 설정"><span>⚙️</span><span class="fb-tool-lbl">설정</span></button>' +
              '<button class="fb-tool is-blue" id="btn-lesson-random" title="새로운 랜덤 문제"><span>🎲</span><span class="fb-tool-lbl">새 문제</span></button>' +
              '<button class="fb-tool is-gold" id="btn-lesson-pdf" title="A4 PDF 학습지"><span>🖨️</span><span class="fb-tool-lbl">PDF</span></button>' +
            '</div>' +
          '</div>' +
        '</header>' +

        '<main class="simple-main lesson-bank-main">' +
          '<div class="lpb-mode-strip" role="tablist" aria-label="학습 모드 선택">' +
            modeButtonsHTML +
          '</div>' +

          '<div class="lpb-day-strip" id="lpb-day-strip" role="group" aria-label="오늘미션 일차 선택"></div>' +

          stepSubBarHTML +

          '<div id="lesson-quiz-mount" class="lpb-quiz-mount"></div>' +
        '</main>' +
      '</div>';

    function getLessonSessionKey(modeName, lvlOverride, dayOverride) {
      const m = modeName || S.lessonBankState.mode;
      if (m === 'mission') return 'lesson:' + l.id + ':mission:d' + (dayOverride || S.lessonBankState.missionDay || 1);
      if (m === 'challenge') return 'lesson:' + l.id + ':challenge';
      if (m === 'levels') return 'lesson:' + l.id + ':levels:' + (lvlOverride || S.lessonBankState.stepLevel || 1);
      return '';
    }

    function renderMissionDayStrip() {
      const bar = document.getElementById('lpb-day-strip');
      if (!bar) return;
      if (S.lessonBankState.mode !== 'mission') {
        bar.style.display = 'none';
        return;
      }
      bar.style.display = 'flex';
      const ms = MathBank.state.getLessonMissionStatus(l.id, u.id);
      if (S.lessonBankState.missionDay < 1 || S.lessonBankState.missionDay > ms.totalDays) {
        S.lessonBankState.missionDay = ms.nextDay;
      }
      const doneSet = {};
      ms.completedDays.forEach(function (d) { doneSet[d] = true; });
      const st = MathBank.state.get();
      const curPlan = MathBank.engine.getMissionDayPlan(S.lessonBankState.missionDay, ms.totalDays, st.missionCounts);

      const pills = [];
      for (let d = 1; d <= ms.totalDays; d++) {
        const isDone = !!doneSet[d];
        const isActive = d === S.lessonBankState.missionDay;
        const daySess = MathBank.state.getSession(getLessonSessionKey('mission', null, d));
        const hasMid = !!(daySess && (daySess.idx > 0 || daySess.firstTryWrong || daySess.hintLevel));
        const mark = isDone ? '✓' : isActive ? '●' : '○';
        pills.push(
          '<button class="lpb-day-pill' + (isDone ? ' done' : '') + (isActive ? ' active' : '') + (hasMid && !isDone ? ' has-mid' : '') + '" data-mission-day="' + d + '">' +
            '<span class="ldp-mark">' + mark + '</span>' +
            '<span>' + d + '일차</span>' +
          '</button>'
        );
      }

      const statusHTML = ms.completed
        ? '<span class="lpb-day-status is-clear">🏆 클리어</span>'
        : '<span class="lpb-day-status">' + A.esc(curPlan.shortStage) + ' · ' + ms.daysDone + '/' + ms.totalDays + '</span>';

      bar.innerHTML =
        '<div class="lpb-day-pills">' + pills.join('') + '</div>' +
        statusHTML;
    }

    function syncLessonChrome() {
      A.syncNavStats();
      const metas = getModeButtonsMeta();
      metas.forEach(function (m) {
        const bEl = A.appRoot.querySelector('[data-mode-badge="' + m.id + '"]');
        if (bEl) {
          bEl.textContent = m.badge;
          bEl.style.display = m.badge ? 'inline-flex' : 'none';
        }
      });
      A.appRoot.querySelectorAll('[data-lpb-mode]').forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-lpb-mode') === S.lessonBankState.mode);
      });
      renderMissionDayStrip();
      const stepBar = document.getElementById('lpb-step-bar');
      if (stepBar) stepBar.style.display = S.lessonBankState.mode === 'levels' ? 'flex' : 'none';
      const cfgBtn = document.getElementById('btn-lesson-config');
      if (cfgBtn) cfgBtn.style.display = (S.lessonBankState.mode === 'mission' || S.lessonBankState.mode === 'challenge') ? 'inline-flex' : 'none';
      A.appRoot.querySelectorAll('[data-step-lvl]').forEach(function (btn) {
        btn.classList.toggle('active', Number(btn.getAttribute('data-step-lvl')) === S.lessonBankState.stepLevel);
      });
      A.appRoot.querySelectorAll('[data-step-cnt]').forEach(function (btn) {
        btn.classList.toggle('active', Number(btn.getAttribute('data-step-cnt')) === S.lessonBankState.stepCount);
      });
    }

    function openLessonModeConfig() {
      const st = MathBank.state.get();
      if (S.lessonBankState.mode === 'mission') {
        A.openCountsConfigModal({
          title: '🎯 오늘미션 설정 (교과서·수학익힘)',
          subtitle: '차시별 유형 수에 맞춰 2~3일차(교과서→익힘책)로 자동 배정됩니다. 응용 문장제는 PDF 학습지로 풀어 보세요.',
          counts: st.missionCounts,
          missionDays: st.missionTotalDays,
          autoDaysResolved: MathBank.engine.getLessonRecommendedDays(u.id, l.id),
          daysOptions: ['auto', 2, 3, 4, 5],
          applyLabel: '✓ 저장하고 바로 풀기',
          presets: [
            { label: '🎯 기본 8문제 (교과서·익힘)', counts: { 1: 5, 2: 3, 3: 0, 4: 0 } },
            { label: '🐣 가볍게 6문제 (개념4·유형2)', counts: { 1: 4, 2: 2, 3: 0, 4: 0 } },
            { label: '📘 탄탄 10문제 (개념5·유형5)', counts: { 1: 5, 2: 5, 3: 0, 4: 0 } }
          ],
          onApply: function (nextCounts, nextDays) {
            MathBank.state.updateMissionCounts(nextCounts);
            if (nextDays) MathBank.state.updateMissionTotalDays(nextDays);
            for (let d = 1; d <= 5; d++) {
              MathBank.state.clearSession(getLessonSessionKey('mission', null, d));
            }
            const nextMs = MathBank.state.getLessonMissionStatus(l.id, u.id);
            if (S.lessonBankState.missionDay > nextMs.totalDays) {
              S.lessonBankState.missionDay = nextMs.nextDay;
            }
            S.lessonBankState.lastFps = {};
            loadLessonSet(false);
          }
        });
      } else if (S.lessonBankState.mode === 'challenge') {
        A.openCountsConfigModal({
          title: '🔥 도전문제 설정',
          subtitle: '도전문제의 문제 수와 난이도 구성을 자유롭게 바꿀 수 있어요.',
          counts: st.challengeCounts,
          applyLabel: '✓ 저장하고 바로 풀기',
          presets: [
            { label: '🔥 기본 5문제 (응용3·심화2)', counts: { 1: 0, 2: 0, 3: 3, 4: 2 } },
            { label: '🐣 가볍게 3문제 (응용2·심화1)', counts: { 1: 0, 2: 0, 3: 2, 4: 1 } },
            { label: '🏆 심화 6문제 (응용2·심화4)', counts: { 1: 0, 2: 0, 3: 2, 4: 4 } }
          ],
          onApply: function (nextCounts) {
            MathBank.state.updateChallengeCounts(nextCounts);
            MathBank.state.clearSession(getLessonSessionKey('challenge'));
            S.lessonBankState.lastFps = {};
            loadLessonSet(true);
          }
        });
      }
    }

    function loadLessonSet(forceFresh) {
      MathBank.speech.stop();
      const st = MathBank.state.get();
      const ms = MathBank.state.getLessonMissionStatus(l.id, u.id);
      if (S.lessonBankState.missionDay < 1 || S.lessonBankState.missionDay > ms.totalDays) {
        S.lessonBankState.missionDay = ms.nextDay;
      }
      syncLessonChrome();
      const mountEl = document.getElementById('lesson-quiz-mount');
      if (!mountEl) return;

      const curMode = S.lessonBankState.mode;
      const curDay = S.lessonBankState.missionDay;
      const curLvl = S.lessonBankState.stepLevel;
      const curStepCnt = S.lessonBankState.stepCount;
      const sessKey = getLessonSessionKey(curMode, curLvl, curDay);
      const savedSess = (!forceFresh && sessKey) ? MathBank.state.getSession(sessKey) : null;

      let set = null;
      let quizMode = 'lesson';
      let missionDayOpt = 0;
      let missionTotalDaysOpt = 0;
      let onNextDay = null;
      let onNextLevel = null;
      let nextLevelLabel = '';
      let pdfCounts = { 1: 5, 2: 3, 3: 0, 4: 0 };

      if (curMode === 'mission') {
        const dayPlan = MathBank.engine.getMissionDayPlan(curDay, ms.totalDays, st.missionCounts);
        pdfCounts = Object.assign({}, dayPlan.counts);
        missionDayOpt = curDay;
        missionTotalDaysOpt = ms.totalDays;
        set = savedSess ? savedSess.roundSet : MathBank.engine.buildMissionDaySet({
          unitId: u.id,
          lessonId: l.id,
          dayNo: curDay,
          totalDays: ms.totalDays,
          counts: st.missionCounts,
          fresh: !!forceFresh,
          avoidFps: forceFresh ? S.lessonBankState.lastFps : null
        });
        onNextDay = function (nextD) {
          S.lessonBankState.missionDay = nextD;
          S.lessonBankState.lastFps = {};
          loadLessonSet(false);
        };
        onNextLevel = function () {
          S.lessonBankState.mode = 'challenge';
          S.lessonBankState.lastFps = {};
          loadLessonSet(false);
        };
        nextLevelLabel = '🔥 도전문제 풀기 ➜';
      } else if (curMode === 'challenge') {
        pdfCounts = Object.assign({}, st.challengeCounts);
        set = savedSess ? savedSess.roundSet : MathBank.engine.buildMixedLessonSet({
          unitId: u.id,
          lessonId: l.id,
          counts: st.challengeCounts,
          title: l.title + ' · 도전문제',
          avoidFps: S.lessonBankState.lastFps
        });
        const wnCheck = getScopedWrongNotes();
        if (wnCheck.list.length > 0) {
          onNextLevel = function () {
            S.lessonBankState.mode = 'wrong';
            S.lessonBankState.lastFps = {};
            loadLessonSet(false);
          };
          nextLevelLabel = '📝 오답노트 복습 ➜';
        }
      } else if (curMode === 'levels') {
        pdfCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };
        pdfCounts[curLvl] = 12;
        set = savedSess ? savedSess.roundSet : MathBank.engine.buildLevelPracticeSet({
          unitId: u.id,
          lessonId: l.id,
          level: curLvl,
          count: curStepCnt,
          avoidFps: S.lessonBankState.lastFps
        });
        const nextLv = STEP_LEVELS.find(function (x) { return x.id === curLvl + 1; });
        if (nextLv) {
          onNextLevel = function () {
            S.lessonBankState.stepLevel = nextLv.id;
            S.lessonBankState.lastFps = {};
            loadLessonSet(false);
          };
          nextLevelLabel = nextLv.icon + ' ' + nextLv.label + ' 도전 ➜';
        }
      } else {
        // 📝 오답노트 (같은 유형, 다른 숫자로 즉시 변형 풀이!)
        quizMode = 'wrong';
        const wn = getScopedWrongNotes();
        if (!wn.list.length) {
          if (MathBank.quizUI && MathBank.quizUI.detach) MathBank.quizUI.detach();
          mountEl.innerHTML =
            '<div class="empty-card">' +
              '<div class="ec-ico">🎉</div>' +
              '<h3>틀린 문제가 없어요!</h3>' +
              '<p>문제를 풀다가 틀리면 이곳에 자동으로 모여 <b>같은 유형의 다른 숫자</b>로 다시 풀 수 있어요.</p>' +
              '<div style="margin-top:16px;"><button class="btn btn-primary" id="btn-empty-go-mission">🎯 오늘미션 풀기</button></div>' +
            '</div>';
          mountEl.querySelector('#btn-empty-go-mission').addEventListener('click', function () {
            MathBank.sound.playTap();
            S.lessonBankState.mode = 'mission';
            loadLessonSet(false);
          });
          return;
        }
        set = MathBank.engine.buildWrongNoteVariantQuiz(wn.list, {
          title: (wn.scope === 'lesson' ? l.title : u.shortTitle) + ' · 오답 다른 숫자 복습'
        });
      }

      const nextFps = {};
      (set.questions || []).forEach(function (q) { if (q.fp) nextFps[q.fp] = true; });
      S.lessonBankState.lastFps = nextFps;

      MathBank.quizUI.mount(mountEl, {
        roundSet: set,
        mode: quizMode,
        lessonId: l.id,
        missionDay: missionDayOpt,
        missionTotalDays: missionTotalDaysOpt,
        embedded: true,
        autoRead: S.lessonBankState.autoRead,
        initialProgress: savedSess || null,
        onAutoReadChange: function (val) { S.lessonBankState.autoRead = val; },
        onStateChange: syncLessonChrome,
        onProgress: function (p) {
          if (!sessKey) return;
          if (!p) {
            MathBank.state.clearSession(sessKey);
          } else {
            MathBank.state.saveSession(sessKey, {
              kind: 'lesson',
              unitId: u.id,
              lessonId: l.id,
              lessonMode: curMode,
              missionDay: curMode === 'mission' ? curDay : 0,
              stepLevel: curLvl,
              stepCount: curStepCnt,
              mode: quizMode,
              title: set.title || l.title,
              roundSet: set,
              idx: p.idx,
              firstTryCorrect: p.firstTryCorrect,
              wrongInSession: p.wrongInSession,
              firstTryWrong: p.firstTryWrong,
              hintLevel: p.hintLevel
            });
          }
          if (curMode === 'mission') renderMissionDayStrip();
        },
        onResetSession: sessKey ? function () {
          MathBank.state.clearSession(sessKey);
          loadLessonSet(true);
        } : null,
        onReroll: function () {
          if (sessKey) MathBank.state.clearSession(sessKey);
          loadLessonSet(true);
        },
        onNextDay: onNextDay,
        onNextLevel: onNextLevel,
        nextLevelLabel: nextLevelLabel,
        doneLabel: '차시 목록으로',
        onComplete: function () {
          if (sessKey) MathBank.state.clearSession(sessKey);
          S.currentView = 'unit';
          A.render();
        },
        onExit: function () {
          A.confirmLeaveQuiz(function () { S.currentView = 'unit'; A.render(); });
        },
        onOpenPDF: function () {
          A.openSheetWithParentGate(function () {
            if (S.lessonBankState.mode === 'wrong') {
              const wn = getScopedWrongNotes();
              S.sheetState.source = 'wrong';
              S.sheetState.wrongScope = wn.list.length
                ? (wn.scope === 'lesson' ? ('lesson:' + l.id) : u.id)
                : 'all';
              S.sheetState.roundsCount = 1;
              S.sheetState.seed = MathBank.prng.makeCode('REV');
              return;
            }
            S.sheetState.source = 'curriculum';
            S.sheetState.semester = u.semester || '2-2';
            S.sheetState.unitIds = [u.id];
            S.sheetState.lessonId = l.id;
            S.sheetState.counts = pdfCounts;
            S.sheetState.includeConcept = false;
            S.sheetState.roundsCount = 1;
            S.sheetState.seed = MathBank.prng.makeCode('LSN');
          });
        }
      });
    }

    S.activeBackExitHandler = function () {
      S.currentView = 'unit';
      A.render();
    };
    A.armQuizBackGuard();

    document.getElementById('btn-back-unit').addEventListener('click', function () {
      MathBank.sound.playTap();
      A.confirmLeaveQuiz(function () {
        S.currentView = 'unit';
        A.render();
      });
    });

    A.appRoot.querySelectorAll('[data-lpb-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextMode = btn.getAttribute('data-lpb-mode');
        if (nextMode === S.lessonBankState.mode) return;
        MathBank.sound.playTap();
        S.lessonBankState.mode = nextMode;
        if (nextMode === 'mission') {
          const curMs = MathBank.state.getLessonMissionStatus(l.id, u.id);
          if (S.lessonBankState.missionDay < 1 || S.lessonBankState.missionDay > curMs.totalDays) {
            S.lessonBankState.missionDay = curMs.nextDay;
          }
        }
        S.lessonBankState.lastFps = {};
        loadLessonSet(false);
      });
    });

    const dayStripEl = document.getElementById('lpb-day-strip');
    if (dayStripEl) {
      dayStripEl.addEventListener('click', function (e) {
        const pill = e.target && e.target.closest ? e.target.closest('[data-mission-day]') : null;
        if (!pill) return;
        const nextDay = Number(pill.getAttribute('data-mission-day')) || 1;
        if (nextDay === S.lessonBankState.missionDay) return;
        MathBank.sound.playTap();
        S.lessonBankState.missionDay = nextDay;
        S.lessonBankState.lastFps = {};
        loadLessonSet(false);
      });
    }

    A.appRoot.querySelectorAll('[data-step-lvl]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextLvl = Number(btn.getAttribute('data-step-lvl')) || 1;
        if (nextLvl === S.lessonBankState.stepLevel) return;
        MathBank.sound.playTap();
        S.lessonBankState.stepLevel = nextLvl;
        S.lessonBankState.lastFps = {};
        loadLessonSet(false);
      });
    });

    A.appRoot.querySelectorAll('[data-step-cnt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextCnt = Number(btn.getAttribute('data-step-cnt')) || 5;
        if (nextCnt === S.lessonBankState.stepCount) return;
        MathBank.sound.playTap();
        S.lessonBankState.stepCount = nextCnt;
        MathBank.state.clearSession(getLessonSessionKey('levels', S.lessonBankState.stepLevel));
        loadLessonSet(true);
      });
    });

    document.getElementById('btn-lesson-config').addEventListener('click', function () {
      MathBank.sound.playTap();
      openLessonModeConfig();
    });

    document.getElementById('btn-lesson-random').addEventListener('click', function () {
      MathBank.sound.playPop();
      A.confirmRerollQuiz(function () {
        const k = getLessonSessionKey();
        if (k) MathBank.state.clearSession(k);
        loadLessonSet(true);
      });
    });

    document.getElementById('btn-lesson-pdf').addEventListener('click', function () {
      MathBank.speech.stop();
      MathBank.sound.playTap();
      A.openSheetWithParentGate(function () {
        const st = MathBank.state.get();
        if (S.lessonBankState.mode === 'wrong') {
          const wn = getScopedWrongNotes();
          S.sheetState.source = 'wrong';
          S.sheetState.wrongScope = wn.list.length
            ? (wn.scope === 'lesson' ? ('lesson:' + l.id) : u.id)
            : 'all';
          S.sheetState.roundsCount = 1;
          S.sheetState.seed = MathBank.prng.makeCode('REV');
          return;
        }
        S.sheetState.source = 'curriculum';
        S.sheetState.semester = u.semester || '2-2';
        S.sheetState.unitIds = [u.id];
        S.sheetState.lessonId = l.id;
        if (S.lessonBankState.mode === 'mission') {
          const ms = MathBank.state.getLessonMissionStatus(l.id, u.id);
          const dayPlan = MathBank.engine.getMissionDayPlan(S.lessonBankState.missionDay, ms.totalDays, st.missionCounts);
          S.sheetState.counts = Object.assign({}, dayPlan.counts);
        } else if (S.lessonBankState.mode === 'challenge') {
          S.sheetState.counts = Object.assign({}, st.challengeCounts);
        } else if (S.lessonBankState.mode === 'levels') {
          const c = { 1: 0, 2: 0, 3: 0, 4: 0 };
          c[S.lessonBankState.stepLevel || 1] = Math.max(8, S.lessonBankState.stepCount || 8);
          S.sheetState.counts = c;
        } else {
          S.sheetState.counts = { 1: 5, 2: 3, 3: 2, 4: 0 };
        }
        S.sheetState.includeConcept = false;
        S.sheetState.roundsCount = 1;
        S.sheetState.seed = MathBank.prng.makeCode('LSN');
      });
    });

    loadLessonSet(false);
  }


  A.renderLesson = renderLesson;
})(window);
