/* =========================================================
   js/app.js · 초등 1학년 수학 — 초단순 3탭 구조
   1) 📘 단원 학습   (아이 중심: 차시별 개념 + 문제 풀기)
   2) ⚡ 연산 드릴   (순수 계산식 20문항만: 1학년 가르기·모으기·덧셈·뺄셈)
   3) 🖨️ 학습지 만들기 (부모님 중심: 단원·난이도별 문항 수 자유 설정 → A4 컬러 PDF/인앱)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  const appRoot = document.getElementById('app-root');

  // Top-level navigation: 'learn' | 'drill' | 'sheet' | 'unit' | 'lesson' | 'quiz' | 'wrong'
  let currentView = 'learn';
  let activeSemester = '1-1';
  let activeUnitId = '1-1-u1';
  let activeLessonId = '';
  let activeQuizOpts = null;

  // 차시별 웹앱 풀이 상태: 'mission'(오늘미션) | 'challenge'(도전문제) | 'levels'(단계별 풀기) | 'wrong'(오답노트)
  let lessonBankState = {
    mode: 'mission',
    missionDay: 1,
    stepLevel: 1,
    stepCount: 5,
    autoRead: false,
    lastFps: {}
  };

  // Tab 2: 1·2·3학년 세분화 순수 연산 드릴 상태
  let drillState = {
    activeGrade: 1,
    topicIds: ['g1-add-1d-nc', 'g1-sub-1d'],
    count: 10,
    styleMode: 'mix', // 'mix' | 'horiz' | 'vert'
    roundsCount: 1,
    includeAnswers: true,
    seed: MathBank.prng.makeCode('DR')
  };

  // Tab 3: 학습지 만들기 상태 (단원별 문제집형 + 오답노트 유형 맞춤 복습지)
  let sheetState = {
    source: 'curriculum', // 'curriculum' | 'wrong'
    semester: '1-1',
    unitIds: ['1-1-u1'],
    lessonId: 'all',
    counts: { 1: 6, 2: 8, 3: 4, 4: 2 },
    wrongScope: 'all',    // 'all' | 'drill' | unitId | 'lesson:<lessonId>'
    wrongCountMode: 8,    // 'exact' | 8 | 10 | 12 | 16 | 20
    wrongExplainAll: true,
    includeConcept: true,
    includeAnswers: true,
    roundsCount: 1,
    seed: MathBank.prng.makeCode('WB')
  };

  // A4 미리보기 표시 모드: 'fit'(한 화면에 A4 전체 맞춤) | 'actual'(100% 크게 보기)
  let previewZoomMode = 'fit';

  function renderPreviewZoomToggle() {
    return (
      '<div class="ptb-zoom-seg" role="group" aria-label="미리보기 크기">' +
        '<button class="ptb-zoom-btn' + (previewZoomMode === 'fit' ? ' active' : '') + '" data-pv-zoom="fit">📄 한눈에</button>' +
        '<button class="ptb-zoom-btn' + (previewZoomMode === 'actual' ? ' active' : '') + '" data-pv-zoom="actual">🔍 크게</button>' +
      '</div>'
    );
  }

  function applyPreviewScale() {
    const stream = document.getElementById('preview-stream');
    if (!stream) return;
    const sheets = Array.from(stream.querySelectorAll('.a4-sheet'));
    if (!sheets.length) return;

    // 각 .a4-sheet를 축소 슬롯으로 감싸 인쇄 DOM(#print-root)은 전혀 건드리지 않고 화면만 비율 축소
    sheets.forEach(function (sheet) {
      if (!sheet.parentElement || !sheet.parentElement.classList.contains('a4-preview-slot')) {
        const slot = document.createElement('div');
        slot.className = 'a4-preview-slot';
        sheet.parentNode.insertBefore(slot, sheet);
        slot.appendChild(sheet);
      }
    });

    const isFit = previewZoomMode === 'fit';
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
    appRoot.querySelectorAll('[data-pv-zoom]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const next = btn.getAttribute('data-pv-zoom');
        if (!next || next === previewZoomMode) return;
        MathBank.sound.playTap();
        previewZoomMode = next;
        appRoot.querySelectorAll('[data-pv-zoom]').forEach(function (b) {
          b.classList.toggle('active', b.getAttribute('data-pv-zoom') === previewZoomMode);
        });
        applyPreviewScale();
      });
    });
    applyPreviewScale();
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(applyPreviewScale);
    }
  }

  let previewResizeTimer = null;
  window.addEventListener('resize', function () {
    if (previewResizeTimer) clearTimeout(previewResizeTimer);
    previewResizeTimer = setTimeout(applyPreviewScale, 80);
  });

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

  /* ===================== 🔒 부모님 확인 게이트 모달 (학습지 PDF 진입 시) ===================== */
  const PARENT_GATE_POOL = [
    { a: 12, b: 4 }, { a: 13, b: 4 }, { a: 14, b: 3 }, { a: 15, b: 3 },
    { a: 16, b: 3 }, { a: 17, b: 3 }, { a: 18, b: 3 }, { a: 19, b: 3 },
    { a: 14, b: 4 }, { a: 15, b: 4 }, { a: 16, b: 4 }, { a: 12, b: 6 },
    { a: 13, b: 5 }, { a: 14, b: 5 }, { a: 12, b: 7 }, { a: 13, b: 6 },
    { a: 17, b: 4 }, { a: 18, b: 4 }
  ];

  function makeParentGateQuiz() {
    const pick = PARENT_GATE_POOL[Math.floor(Math.random() * PARENT_GATE_POOL.length)];
    const ans = pick.a * pick.b;
    const set = {};
    set[ans] = true;
    const deltas = [-12, -10, -8, -6, -4, -3, 3, 4, 6, 8, 10, 12];
    const choices = [ans];
    while (choices.length < 4) {
      const d = deltas[Math.floor(Math.random() * deltas.length)];
      const cand = ans + d;
      if (cand > 15 && !set[cand]) {
        set[cand] = true;
        choices.push(cand);
      }
    }
    for (let i = choices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = choices[i]; choices[i] = choices[j]; choices[j] = tmp;
    }
    return { expr: pick.a + ' × ' + pick.b + ' = ?', ans: ans, choices: choices };
  }

  function openParentGate(opts) {
    opts = opts || {};
    const existing = document.getElementById('parent-gate-modal');
    if (existing) existing.remove();

    let quiz = makeParentGateQuiz();
    let errorMsg = '';

    const modal = document.createElement('div');
    modal.id = 'parent-gate-modal';
    modal.className = 'modal-backdrop';

    function renderGate() {
      modal.innerHTML =
        '<div class="modal-card parent-gate-card">' +
          '<div class="modal-head pg-head">' +
            '<h2>🔒 ' + esc(opts.title || '부모님 확인') + '</h2>' +
            '<button class="icon-btn" id="pg-close" aria-label="닫기">✕</button>' +
          '</div>' +
          '<div class="modal-body pg-body">' +
            '<p class="pg-desc">' + (opts.desc || '학습지 PDF(정답지 포함)는 부모님 전용 기능이에요.<br/><b>아래 계산의 정답 버튼</b>을 눌러 부모님 확인을 완료해 주세요.') + '</p>' +
            '<div class="pg-quiz-box">' +
              '<span class="pg-quiz-tag">어른 확인 문제</span>' +
              '<div class="pg-expr">' + esc(quiz.expr) + '</div>' +
            '</div>' +
            '<div class="pg-choices">' +
              quiz.choices.map(function (c) {
                return '<button class="pg-choice-btn" data-pg-val="' + c + '">' + c + '</button>';
              }).join('') +
            '</div>' +
            (errorMsg ? '<div class="pg-msg" id="pg-msg">' + esc(errorMsg) + '</div>' : '<div class="pg-msg empty" id="pg-msg"></div>') +
          '</div>' +
          '<div class="modal-foot">' +
            '<button class="btn btn-soft btn-block" id="pg-cancel">← 아이 화면으로 돌아가기</button>' +
          '</div>' +
        '</div>';

      modal.querySelector('#pg-close').addEventListener('click', function () {
        MathBank.sound.playTap();
        modal.remove();
      });
      modal.querySelector('#pg-cancel').addEventListener('click', function () {
        MathBank.sound.playTap();
        modal.remove();
      });
      modal.querySelectorAll('[data-pg-val]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const picked = Number(btn.getAttribute('data-pg-val'));
          if (picked === quiz.ans) {
            MathBank.sound.playCorrect();
            modal.remove();
            if (opts.onConfirm) opts.onConfirm();
          } else {
            MathBank.sound.playWrong();
            errorMsg = '부모님만 열 수 있어요! 새 문제로 다시 확인해 주세요.';
            quiz = makeParentGateQuiz();
            renderGate();
          }
        });
      });
    }

    modal.addEventListener('click', function (e) { if (e.target === modal) modal.remove(); });
    document.body.appendChild(modal);
    renderGate();
  }

  function openSheetWithParentGate(setupFn, gateOpts) {
    if (currentView === 'sheet') {
      if (setupFn) setupFn();
      render();
      return;
    }
    openParentGate(Object.assign({
      title: '부모님 확인 · 학습지 PDF',
      desc: '학습지 PDF에는 <b>정답과 해설</b>이 포함되어 있어요.<br/>부모님이 맞으시면 아래 계산의 정답 버튼을 눌러 주세요.',
      onConfirm: function () {
        if (setupFn) setupFn();
        currentView = 'sheet';
        render();
      }
    }, gateOpts || {}));
  }

  /* ===================== 👩‍👧 부모 확인용 빠른 채점 정답표 모달 ===================== */
  function openParentAnswerModal(rounds, prefs) {
    const list = Array.isArray(rounds) ? rounds : [rounds];
    if (!list.length) return;
    const existing = document.getElementById('parent-ans-modal');
    if (existing) existing.remove();

    const first = list[0];
    const isMulti = list.length > 1;
    let bodyHTML = '';

    if (isMulti) {
      const maxQ = Math.max.apply(null, list.map(function (r) { return (r.questions || []).length; }));
      let rows = '';
      for (let i = 0; i < maxQ; i++) {
        rows += '<tr><td class="pam-num">' + (i + 1) + '</td>' +
          list.map(function (r) {
            const q = r.questions && r.questions[i];
            return '<td>' + (q ? esc(q.answerDisplay || q.answer) : '-') + '</td>';
          }).join('') +
        '</tr>';
      }
      bodyHTML =
        '<div class="pam-table-wrap">' +
          '<table class="pam-matrix">' +
            '<thead><tr><th>번호</th>' + list.map(function (r) { return '<th>' + r.roundNo + '회</th>'; }).join('') + '</tr></thead>' +
            '<tbody>' + rows + '</tbody>' +
          '</table>' +
        '</div>';
    } else {
      const qs = first.questions || [];
      bodyHTML =
        '<div class="pam-quick-grid">' +
          qs.map(function (q) {
            return '<div class="pam-cell"><span class="pam-badge">' + q.num + '</span><b class="pam-ans">' + esc(q.answerDisplay || q.answer) + '</b></div>';
          }).join('') +
        '</div>' +
        (!first.isPureDrill
          ? '<div class="pam-explain-list">' +
              qs.map(function (q) {
                return '<div class="pam-exp-item">' +
                  '<div class="pam-exp-head"><b>' + q.num + '번</b> · 정답 <span>' + esc(q.answerDisplay || q.answer) + '</span></div>' +
                  '<div class="pam-exp-txt">' + (q.explanation || '') + '</div>' +
                  (q.parentTip ? '<div class="pam-exp-tip">💬 ' + esc(q.parentTip) + '</div>' : '') +
                '</div>';
              }).join('') +
            '</div>'
          : '');
    }

    const modal = document.createElement('div');
    modal.id = 'parent-ans-modal';
    modal.className = 'modal-backdrop';
    modal.innerHTML =
      '<div class="modal-card parent-ans-card">' +
        '<div class="modal-head">' +
          '<h2>👩‍👧 부모 확인용 정답표</h2>' +
          '<button class="icon-btn" id="pam-close" aria-label="닫기">✕</button>' +
        '</div>' +
        '<div class="modal-body">' +
          '<p class="m-note"><b>' + esc(first.title || '학습지') + '</b> · 코드 ' + esc(first.seed || '') + (isMulti ? (' (1~' + list.length + '회차)') : '') + '</p>' +
          bodyHTML +
        '</div>' +
        '<div class="modal-foot cm-foot">' +
          '<button class="btn btn-gold" id="pam-print-ans">🖨️ 정답지만 인쇄</button>' +
          '<button class="btn btn-primary cm-apply" id="pam-done">닫기</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(modal);
    modal.querySelector('#pam-close').addEventListener('click', function () { modal.remove(); });
    modal.querySelector('#pam-done').addEventListener('click', function () { modal.remove(); });
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.remove(); });
    modal.querySelector('#pam-print-ans').addEventListener('click', function () {
      MathBank.sound.playTap();
      modal.remove();
      MathBank.pdfSheet.triggerPrintAnswersOnly(list, prefs || { includeAnswers: true, explainMode: 'all' });
    });
  }

  /* ===================== ⏸️ 풀이 중 실수 이탈 방지 & 이어풀기 복원 ===================== */
  let activeBackExitHandler = null;

  function armQuizBackGuard() {
    try {
      if (!global.history || !global.history.pushState) return;
      if (!(global.history.state && global.history.state.mathBankQuizGuard)) {
        global.history.pushState({ mathBankQuizGuard: true }, '');
      }
    } catch (_) {}
  }

  function openQuizGuardModal(opts) {
    const existing = document.getElementById('leave-quiz-modal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'leave-quiz-modal';
    modal.className = 'modal-backdrop';
    modal.innerHTML =
      '<div class="modal-card leave-guard-card">' +
        '<div class="modal-head lg-head">' +
          '<h2>' + esc(opts.title || '⏸️ 잠깐! 풀이 중이에요') + '</h2>' +
          '<button class="icon-btn" id="lq-close" aria-label="닫기">✕</button>' +
        '</div>' +
        '<div class="modal-body lg-body">' +
          '<p class="lg-desc">' + (opts.desc || '') + '</p>' +
        '</div>' +
        '<div class="modal-foot lg-foot">' +
          '<button class="btn btn-primary btn-lg btn-block" id="lq-stay">' + esc(opts.stayLabel || '▶ 계속 풀기') + '</button>' +
          '<button class="btn btn-soft btn-block" id="lq-leave">' + esc(opts.leaveLabel || '💾 저장하고 나가기') + '</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(modal);
    function stay() {
      MathBank.sound.playTap();
      modal.remove();
    }
    modal.querySelector('#lq-close').addEventListener('click', stay);
    modal.querySelector('#lq-stay').addEventListener('click', stay);
    modal.addEventListener('click', function (e) { if (e.target === modal) stay(); });
    modal.querySelector('#lq-leave').addEventListener('click', function () {
      MathBank.speech.stop();
      MathBank.sound.playTap();
      modal.remove();
      if (opts.onLeave) opts.onLeave();
    });
  }

  function confirmLeaveQuiz(onLeave) {
    const prog = MathBank.quizUI && MathBank.quizUI.getActiveProgress ? MathBank.quizUI.getActiveProgress() : null;
    if (!prog || !prog.active || !prog.hasProgress || prog.completedCount >= prog.total) {
      MathBank.speech.stop();
      if (onLeave) onLeave();
      return;
    }
    const statusLine = prog.completedCount > 0
      ? ('지금까지 <b>' + prog.completedCount + ' / ' + prog.total + '문제</b> 풀었어요.')
      : '1번 문제를 풀고 있는 중이에요.';
    openQuizGuardModal({
      title: '⏸️ 잠깐! 풀이 중이에요',
      desc: statusLine + '<br/>지금 나가더라도 여기까지 <b>자동 저장</b>되니<br/>잠시 쉬었다가 언제든 이어서 풀 수 있어요!',
      stayLabel: '▶ 계속 풀기',
      leaveLabel: '💾 저장하고 나가기',
      onLeave: onLeave
    });
  }

  function confirmRerollQuiz(onConfirm) {
    const prog = MathBank.quizUI && MathBank.quizUI.getActiveProgress ? MathBank.quizUI.getActiveProgress() : null;
    if (!prog || !prog.active || !prog.hasProgress || prog.completedCount >= prog.total) {
      if (onConfirm) onConfirm();
      return;
    }
    const statusLine = prog.completedCount > 0
      ? ('지금까지 <b>' + prog.completedCount + ' / ' + prog.total + '문제</b> 풀고 있어요.')
      : '1번 문제를 풀고 있는 중이에요.';
    openQuizGuardModal({
      title: '🎲 새 문제로 바꿀까요?',
      desc: statusLine + '<br/>새 문제를 뽑으면 지금 풀던 문제는 초기화되고<br/>처음(1번)부터 다시 시작해요.',
      stayLabel: '▶ 풀던 문제 계속하기',
      leaveLabel: '🎲 새 문제로 바꾸기',
      onLeave: onConfirm
    });
  }

  function launchTrackedStandaloneQuiz(cfg) {
    const sessKey = cfg.sessionKey || '';
    const roundSet = cfg.roundSet;
    const returnView = cfg.returnView || 'learn';
    const doneLabel = cfg.doneLabel || '목록으로 돌아가기 ➜';
    const leaveNow = function () {
      if (cfg.unitId) activeUnitId = cfg.unitId;
      currentView = returnView;
      render();
    };

    startQuiz({
      roundSet: roundSet,
      mode: cfg.mode || 'bank',
      initialProgress: cfg.initialProgress || null,
      doneLabel: doneLabel,
      onStateChange: syncNavStats,
      onProgress: function (p) {
        if (!sessKey) return;
        if (!p) {
          MathBank.state.clearSession(sessKey);
        } else {
          MathBank.state.saveSession(sessKey, {
            kind: 'standalone',
            returnView: returnView,
            unitId: cfg.unitId || '',
            mode: cfg.mode || 'bank',
            title: roundSet.title || '',
            doneLabel: doneLabel,
            roundSet: roundSet,
            idx: p.idx,
            firstTryCorrect: p.firstTryCorrect,
            wrongInSession: p.wrongInSession,
            firstTryWrong: p.firstTryWrong,
            hintLevel: p.hintLevel
          });
        }
      },
      onResetSession: sessKey && cfg.onFreshStart ? function () {
        MathBank.state.clearSession(sessKey);
        cfg.onFreshStart();
      } : null,
      onReroll: cfg.onFreshStart ? function () {
        confirmRerollQuiz(function () {
          if (sessKey) MathBank.state.clearSession(sessKey);
          cfg.onFreshStart();
        });
      } : null,
      onComplete: function () {
        if (sessKey) MathBank.state.clearSession(sessKey);
        leaveNow();
      },
      onExit: function () {
        confirmLeaveQuiz(leaveNow);
      },
      onOpenPDF: cfg.onOpenPDF || null,
      _rawExit: leaveNow
    });
  }

  function resumeSavedSession(sess) {
    if (!sess || !sess.roundSet) return;
    if (sess.kind === 'lesson' && sess.unitId && sess.lessonId) {
      activeUnitId = sess.unitId;
      activeLessonId = sess.lessonId;
      lessonBankState.mode = sess.lessonMode || 'mission';
      if (sess.missionDay) {
        lessonBankState.missionDay = sess.missionDay;
      } else {
        lessonBankState.missionDay = MathBank.state.getLessonMissionStatus(sess.lessonId, sess.unitId).nextDay;
      }
      if (sess.stepLevel) lessonBankState.stepLevel = sess.stepLevel;
      if (sess.stepCount) lessonBankState.stepCount = sess.stepCount;
      lessonBankState.lastFps = {};
      currentView = 'lesson';
      render();
      return;
    }
    const rv = sess.returnView || 'learn';
    if (sess.unitId) activeUnitId = sess.unitId;
    launchTrackedStandaloneQuiz({
      sessionKey: sess.key,
      roundSet: sess.roundSet,
      mode: sess.mode || 'bank',
      returnView: rv,
      unitId: sess.unitId || '',
      doneLabel: sess.doneLabel || (rv === 'unit' ? '단원으로 돌아가기 ➜' : rv === 'drill' ? '연산 드릴로 돌아가기 ➜' : '홈으로 돌아가기 ➜'),
      initialProgress: sess,
      onFreshStart: function () {
        if (rv === 'unit' && sess.unitId) {
          const fresh = MathBank.engine.buildCustomSet({
            seed: MathBank.prng.makeCode('U'),
            unitIds: [sess.unitId],
            counts: Object.assign({}, MathBank.state.get().unitQuizCounts),
            layout: 'workbook',
            includeConcept: false
          });
          launchTrackedStandaloneQuiz({
            sessionKey: sess.key,
            roundSet: fresh,
            mode: 'bank',
            returnView: 'unit',
            unitId: sess.unitId,
            doneLabel: '단원으로 돌아가기 ➜',
            onOpenPDF: function (rs) { openSheetWith(rs); },
            onFreshStart: function () { resumeFreshStandalone(sess.key, 'unit', sess.unitId); }
          });
        } else if (rv === 'drill') {
          resumeFreshStandalone(sess.key, 'drill', '');
        } else {
          currentView = rv;
          render();
        }
      },
      onOpenPDF: rv === 'drill' ? null : function (rs) { openSheetWith(rs); }
    });
  }

  function resumeFreshStandalone(sessKey, kindView, uid) {
    if (kindView === 'unit' && uid) {
      const fresh = MathBank.engine.buildCustomSet({
        seed: MathBank.prng.makeCode('U'),
        unitIds: [uid],
        counts: Object.assign({}, MathBank.state.get().unitQuizCounts),
        layout: 'workbook',
        includeConcept: false
      });
      launchTrackedStandaloneQuiz({
        sessionKey: sessKey,
        roundSet: fresh,
        mode: 'bank',
        returnView: 'unit',
        unitId: uid,
        doneLabel: '단원으로 돌아가기 ➜',
        onOpenPDF: function (rs) { openSheetWith(rs); },
        onFreshStart: function () { resumeFreshStandalone(sessKey, 'unit', uid); }
      });
    } else if (kindView === 'drill') {
      const fresh = MathBank.drillBank.buildRound({
        topicIds: drillState.topicIds,
        styleMode: drillState.styleMode,
        count: drillState.count,
        seed: MathBank.prng.makeCode('DR')
      });
      launchTrackedStandaloneQuiz({
        sessionKey: sessKey,
        roundSet: fresh,
        mode: 'bank',
        returnView: 'drill',
        doneLabel: '연산 드릴로 돌아가기 ➜',
        onFreshStart: function () { resumeFreshStandalone(sessKey, 'drill', ''); }
      });
    }
  }

  global.addEventListener('popstate', function () {
    if (currentView !== 'lesson' && currentView !== 'quiz') return;
    // 모달이 열려 있으면 뒤로가기 시 모달만 먼저 닫기
    const modals = document.querySelectorAll('.modal-backdrop');
    if (modals.length > 0) {
      modals[modals.length - 1].remove();
      armQuizBackGuard();
      return;
    }
    const exitFn = activeBackExitHandler || function () { currentView = 'learn'; render(); };
    const prog = MathBank.quizUI && MathBank.quizUI.getActiveProgress ? MathBank.quizUI.getActiveProgress() : null;
    if (prog && prog.active && prog.hasProgress && prog.completedCount < prog.total) {
      armQuizBackGuard();
      confirmLeaveQuiz(exitFn);
    } else {
      exitFn();
    }
  });

  /* 공용 맞춤 출제 설정 모달 (단원 문제 풀기 · 오늘미션 · 도전문제) */
  function openCountsConfigModal(opts) {
    const existing = document.getElementById('counts-config-modal');
    if (existing) existing.remove();

    const draft = Object.assign({ 1: 0, 2: 0, 3: 0, 4: 0 }, opts.counts || {});
    const remembered = { 1: draft[1] || 3, 2: draft[2] || 3, 3: draft[3] || 2, 4: draft[4] || 2 };
    const presets = opts.presets || [];
    const daysOptions = Array.isArray(opts.daysOptions) ? opts.daysOptions : null;
    const autoDaysResolved = Number(opts.autoDaysResolved) || 3;
    let draftDays = daysOptions ? (opts.missionDays === 'auto' ? 'auto' : (Number(opts.missionDays) || 'auto')) : 0;
    const LEVEL_INFO = [
      { id: 1, icon: '🌱', name: '개념문제', desc: '교과서 기본', color: '#10B981', soft: '#ECFDF5', dark: '#047857' },
      { id: 2, icon: '📘', name: '유형문제', desc: '익힘책 핵심', color: '#3B82F6', soft: '#EFF6FF', dark: '#1D4ED8' },
      { id: 3, icon: '🔥', name: '응용문제', desc: '2단계 문장제', color: '#F59E0B', soft: '#FEF3C7', dark: '#B45309' },
      { id: 4, icon: '🏆', name: '★심화문제', desc: '사고력 도전', color: '#EC4899', soft: '#FDF2F8', dark: '#BE185D' }
    ];

    const modal = document.createElement('div');
    modal.id = 'counts-config-modal';
    modal.className = 'modal-backdrop';

    function renderModalBody() {
      const total = sumCounts(draft);
      const effectiveDays = draftDays === 'auto' ? autoDaysResolved : (Number(draftDays) || 3);
      const daysSummaryText = draftDays === 'auto'
        ? ('이 차시 ' + effectiveDays + '일 × ' + total + '문제 = ' + (effectiveDays * total) + '문제')
        : ('총 ' + effectiveDays + '일 × ' + total + '문제 = ' + (effectiveDays * total) + '문제');
      const daysHTML = daysOptions
        ? '<div class="cm-days-box">' +
            '<div class="cm-days-head">' +
              '<b>📅 차시 클리어 필수 일수</b>' +
              '<span class="cm-days-total">' + daysSummaryText + '</span>' +
            '</div>' +
            '<div class="cm-days-pills">' +
              daysOptions.map(function (d) {
                const isAct = String(draftDays) === String(d);
                const lbl = d === 'auto' ? '✨ 자동 (2~3일차)' : (d + '일차');
                return '<button class="simple-chip sm' + (isAct ? ' active' : '') + '" data-cm-days="' + d + '">' + lbl + '</button>';
              }).join('') +
            '</div>' +
          '</div>'
        : '';

      const presetsHTML = presets.length
        ? '<div class="cm-presets">' +
            presets.map(function (p, i) {
              const active = p.counts[1] === draft[1] && p.counts[2] === draft[2] && p.counts[3] === draft[3] && p.counts[4] === draft[4];
              return '<button class="simple-chip sm' + (active ? ' active' : '') + '" data-cm-preset="' + i + '">' + esc(p.label) + '</button>';
            }).join('') +
          '</div>'
        : '';

      const rowsHTML = LEVEL_INFO.map(function (lv) {
        const val = Number(draft[lv.id] || 0);
        const on = val > 0;
        return (
          '<div class="cm-lvl-row' + (on ? ' on' : '') + '" style="--l-main:' + lv.color + ';--l-soft:' + lv.soft + ';--l-dark:' + lv.dark + ';">' +
            '<label class="cm-lvl-check">' +
              '<input type="checkbox" data-cm-chk="' + lv.id + '"' + (on ? ' checked' : '') + '/>' +
              '<span class="cm-lvl-ico">' + lv.icon + '</span>' +
              '<span><b>' + lv.name + '</b><small>' + lv.desc + '</small></span>' +
            '</label>' +
            '<div class="cs-step-btns">' +
              '<button class="s-btn" data-cm-step="' + lv.id + '" data-cm-d="-1">−</button>' +
              '<input type="number" min="0" max="30" class="s-inp" data-cm-inp="' + lv.id + '" value="' + val + '"/>' +
              '<button class="s-btn" data-cm-step="' + lv.id + '" data-cm-d="1">+</button>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      modal.innerHTML =
        '<div class="modal-card">' +
          '<div class="modal-head">' +
            '<h2>' + esc(opts.title || '문제 설정') + '</h2>' +
            '<span class="total-badge' + (total === 0 ? ' zero' : '') + '">' + (daysOptions ? ('하루 ' + total + '문제') : ('총 ' + total + '문제')) + '</span>' +
            '<button class="icon-btn" id="cm-close">✕</button>' +
          '</div>' +
          '<div class="modal-body">' +
            (opts.subtitle ? '<p class="m-note">' + esc(opts.subtitle) + '</p>' : '') +
            daysHTML +
            presetsHTML +
            '<div class="cm-lvl-list">' + rowsHTML + '</div>' +
          '</div>' +
          '<div class="modal-foot cm-foot">' +
            (opts.onPDF ? '<button class="btn btn-gold" id="cm-pdf" ' + (total === 0 ? 'disabled' : '') + '>🖨️ PDF</button>' : '') +
            '<button class="btn btn-primary cm-apply" id="cm-apply" ' + (total === 0 ? 'disabled' : '') + '>' + esc(opts.applyLabel || '✓ 저장하고 풀기') + '</button>' +
          '</div>' +
        '</div>';

      modal.querySelector('#cm-close').addEventListener('click', function () { modal.remove(); });
      modal.querySelectorAll('[data-cm-days]').forEach(function (b) {
        b.addEventListener('click', function () {
          MathBank.sound.playTap();
          const rawD = b.getAttribute('data-cm-days');
          draftDays = rawD === 'auto' ? 'auto' : (Number(rawD) || 3);
          renderModalBody();
        });
      });
      modal.querySelectorAll('[data-cm-preset]').forEach(function (b) {
        b.addEventListener('click', function () {
          MathBank.sound.playTap();
          const p = presets[Number(b.getAttribute('data-cm-preset'))];
          if (p) {
            [1, 2, 3, 4].forEach(function (k) {
              draft[k] = p.counts[k] || 0;
              if (draft[k] > 0) remembered[k] = draft[k];
            });
            renderModalBody();
          }
        });
      });
      modal.querySelectorAll('[data-cm-chk]').forEach(function (chk) {
        chk.addEventListener('change', function () {
          MathBank.sound.playPop();
          const k = Number(chk.getAttribute('data-cm-chk'));
          if (chk.checked) {
            draft[k] = Math.max(1, remembered[k] || 2);
          } else {
            if (draft[k] > 0) remembered[k] = draft[k];
            draft[k] = 0;
          }
          renderModalBody();
        });
      });
      modal.querySelectorAll('[data-cm-step]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          MathBank.sound.playPop();
          const k = Number(btn.getAttribute('data-cm-step'));
          const d = Number(btn.getAttribute('data-cm-d'));
          draft[k] = Math.max(0, Math.min(30, (Number(draft[k]) || 0) + d));
          if (draft[k] > 0) remembered[k] = draft[k];
          renderModalBody();
        });
      });
      modal.querySelectorAll('[data-cm-inp]').forEach(function (inp) {
        inp.addEventListener('change', function () {
          const k = Number(inp.getAttribute('data-cm-inp'));
          draft[k] = Math.max(0, Math.min(30, Math.floor(Number(inp.value) || 0)));
          if (draft[k] > 0) remembered[k] = draft[k];
          renderModalBody();
        });
      });
      const pdfBtn = modal.querySelector('#cm-pdf');
      if (pdfBtn && opts.onPDF) {
        pdfBtn.addEventListener('click', function () {
          if (sumCounts(draft) <= 0) return;
          MathBank.sound.playTap();
          modal.remove();
          opts.onPDF(Object.assign({}, draft), draftDays);
        });
      }
      modal.querySelector('#cm-apply').addEventListener('click', function () {
        if (sumCounts(draft) <= 0) return;
        MathBank.sound.playCorrect();
        modal.remove();
        if (opts.onApply) opts.onApply(Object.assign({}, draft), draftDays);
      });
    }

    modal.addEventListener('click', function (e) { if (e.target === modal) modal.remove(); });
    document.body.appendChild(modal);
    renderModalBody();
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
      openSheetWithParentGate();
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
    const units = MathBank.curriculum.getUnitsBySemester(activeSemester);

    const cardsHTML = units.map(function (u) {
      const uSum = MathBank.state.getUnitMissionSummary(u);
      const done = uSum.clearedLessons;
      const total = uSum.totalLessons;
      const pct = uSum.pct;

      if (!u.ready) {
        return (
          '<div class="simple-unit-card locked">' +
            '<div class="suc-emoji">' + u.emoji + '</div>' +
            '<div class="suc-title">' + esc(u.shortTitle) + '</div>' +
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
                '<div class="suc-title">' + esc(u.shortTitle) + '</div>' +
                (uSum.unitCleared ? '<span class="suc-clear-pill">🏆 완료</span>' : '') +
              '</div>' +
              '<div class="suc-sub">' + esc(u.summary) + '</div>' +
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
              '<b>' + esc(latestSess.title || '풀던 문제') + '</b>' +
              '<span>' + latestSess.idx + ' / ' + latestSess.total + '문제 완료 · ' + (latestSess.idx + 1) + '번부터 이어서 풀 수 있어요</span>' +
            '</div>' +
          '</div>' +
          '<div class="rb-actions">' +
            '<button class="btn btn-primary btn-sm" id="home-resume-go">▶ 이어 풀기</button>' +
            '<button class="icon-btn rb-close" id="home-resume-dismiss" title="저장 기록 지우기" aria-label="닫기">✕</button>' +
          '</div>' +
        '</div>'
      : '';

    appRoot.innerHTML =
      '<div class="amber-world">' +
        renderTopNav() +
        '<main class="simple-main">' +
          resumeBannerHTML +
          '<div class="learn-bar">' +
            '<h1>어느 단원을 공부할까요?</h1>' +
            '<div class="sem-switch">' +
              '<button class="sem-btn' + (activeSemester === '1-2' ? ' active' : '') + '" data-sem="1-2">1학년 2학기</button>' +
              '<button class="sem-btn' + (activeSemester === '1-1' ? ' active' : '') + '" data-sem="1-1">1학년 1학기</button>' +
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
        resumeSavedSession(latestSess);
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
              '<span class="clr-title">' + esc(l.title) + '</span>' +
              dayStatusPill +
              sessPill +
            '</div>' +
            '<div class="clr-sub-row">' +
              '<span class="clr-sub">' + esc(l.summary) + '</span>' +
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
              '<b>' + esc(savedUnitQuiz.title || (u.shortTitle + ' 단원 문제')) + '</b>' +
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

    appRoot.innerHTML =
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
                '<div class="cub-sem">' + esc(u.semesterLabel) + '</div>' +
                '<h1>' + esc(u.shortTitle) + '</h1>' +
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
        resumeSavedSession(savedUnitQuiz);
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
      currentView = 'learn';
      render();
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
      launchTrackedStandaloneQuiz({
        sessionKey: unitQuizKey,
        roundSet: set,
        mode: 'bank',
        returnView: 'unit',
        unitId: u.id,
        doneLabel: '단원으로 돌아가기 ➜',
        onFreshStart: function () { launchUnitQuiz(counts); },
        onOpenPDF: function (rs) { openSheetWith(rs); }
      });
    }

    document.getElementById('btn-unit-quiz20').addEventListener('click', function () {
      MathBank.sound.playTap();
      const curCounts = MathBank.state.get().unitQuizCounts;
      openCountsConfigModal({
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
          openSheetWithParentGate(function () {
            sheetState.source = 'curriculum';
            sheetState.semester = u.semester || '1-1';
            sheetState.unitIds = [u.id];
            sheetState.lessonId = 'all';
            sheetState.counts = nextCounts;
            sheetState.includeConcept = false;
            sheetState.roundsCount = 1;
            sheetState.seed = MathBank.prng.makeCode('WB');
          });
        }
      });
    });

    document.getElementById('btn-unit-pdf').addEventListener('click', function () {
      MathBank.sound.playTap();
      openSheetWithParentGate(function () {
        sheetState.source = 'curriculum';
        sheetState.semester = u.semester || '1-1';
        sheetState.unitIds = [u.id];
        sheetState.lessonId = 'all';
        sheetState.counts = Object.assign({}, MathBank.state.get().unitQuizCounts);
        sheetState.includeConcept = true;
        sheetState.roundsCount = 1;
        sheetState.seed = MathBank.prng.makeCode('WB');
      });
    });

    appRoot.querySelectorAll('[data-open-lesson]').forEach(function (row) {
      row.addEventListener('click', function () {
        MathBank.sound.playTap();
        activeLessonId = row.getAttribute('data-open-lesson');
        const savedL = MathBank.state.getLessonSession(activeLessonId);
        const ms = MathBank.state.getLessonMissionStatus(activeLessonId, u.id);
        if (savedL) {
          lessonBankState.mode = savedL.lessonMode || 'mission';
          lessonBankState.missionDay = savedL.missionDay || ms.nextDay;
          if (savedL.stepLevel) lessonBankState.stepLevel = savedL.stepLevel;
          if (savedL.stepCount) lessonBankState.stepCount = savedL.stepCount;
        } else {
          lessonBankState.mode = 'mission';
          lessonBankState.missionDay = ms.nextDay;
        }
        lessonBankState.lastFps = {};
        currentView = 'lesson';
        render();
      });
    });
  }

  /* ===================== 차시별 문제은행 웹앱 풀이 (오늘미션 · 도전문제 · 단계별 풀기 · 오답노트) ===================== */
  function renderLesson() {
    const u = MathBank.curriculum.getUnit(activeUnitId);
    const l = MathBank.curriculum.getLesson(activeUnitId, activeLessonId);
    if (!l) { currentView = 'unit'; render(); return; }

    const initMs = MathBank.state.getLessonMissionStatus(l.id, u.id);
    if (!lessonBankState.missionDay || lessonBankState.missionDay < 1 || lessonBankState.missionDay > initMs.totalDays) {
      lessonBankState.missionDay = initMs.nextDay;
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
      const active = lessonBankState.mode === b.id;
      return (
        '<button class="lpb-mode-tab' + (active ? ' active' : '') + '" data-lpb-mode="' + b.id + '" style="--lb-main:' + b.main + ';--lb-soft:' + b.soft + ';--lb-dark:' + b.dark + ';">' +
          '<span class="lpb-mt-ico">' + b.icon + '</span>' +
          '<span class="lpb-mt-full">' + b.label + '</span>' +
          '<span class="lpb-mt-short">' + b.shortLabel + '</span>' +
          '<span class="lpb-mt-badge" data-mode-badge="' + b.id + '"' + (b.badge ? '' : ' style="display:none;"') + '>' + esc(b.badge) + '</span>' +
        '</button>'
      );
    }).join('');

    const stepSubBarHTML =
      '<div class="lpb-step-bar" id="lpb-step-bar">' +
        '<div class="lpb-step-pills">' +
          STEP_LEVELS.map(function (lv) {
            return '<button class="lpb-step-pill' + (lessonBankState.stepLevel === lv.id ? ' active' : '') + '" data-step-lvl="' + lv.id + '" style="--lb-main:' + lv.main + ';--lb-soft:' + lv.soft + ';--lb-dark:' + lv.dark + ';">' + lv.icon + ' ' + lv.label + '</button>';
          }).join('') +
        '</div>' +
        '<div class="lpb-count-seg" role="group" aria-label="문항 수">' +
          [5, 8, 10].map(function (c) {
            return '<button class="lpb-cnt-btn' + (lessonBankState.stepCount === c ? ' active' : '') + '" data-step-cnt="' + c + '">' + c + '문제</button>';
          }).join('') +
        '</div>' +
      '</div>';

    appRoot.innerHTML =
      '<div class="page-shell focus-mode" style="--u-main:' + u.theme.main + ';--u-dark:' + u.theme.dark + ';--u-soft:' + u.theme.soft + ';--u-border:' + u.theme.border + ';">' +
        '<header class="focus-bar">' +
          '<div class="focus-bar-inner">' +
            '<button class="fb-back" id="btn-back-unit" title="' + esc(u.shortTitle) + ' 차시 목록으로" aria-label="뒤로 가기">←</button>' +
            '<div class="fb-title-group">' +
              '<span class="fb-order">' + l.order + '차시</span>' +
              '<h1 class="fb-title">' + esc(l.title) + '</h1>' +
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
      const m = modeName || lessonBankState.mode;
      if (m === 'mission') return 'lesson:' + l.id + ':mission:d' + (dayOverride || lessonBankState.missionDay || 1);
      if (m === 'challenge') return 'lesson:' + l.id + ':challenge';
      if (m === 'levels') return 'lesson:' + l.id + ':levels:' + (lvlOverride || lessonBankState.stepLevel || 1);
      return '';
    }

    function renderMissionDayStrip() {
      const bar = document.getElementById('lpb-day-strip');
      if (!bar) return;
      if (lessonBankState.mode !== 'mission') {
        bar.style.display = 'none';
        return;
      }
      bar.style.display = 'flex';
      const ms = MathBank.state.getLessonMissionStatus(l.id, u.id);
      if (lessonBankState.missionDay < 1 || lessonBankState.missionDay > ms.totalDays) {
        lessonBankState.missionDay = ms.nextDay;
      }
      const doneSet = {};
      ms.completedDays.forEach(function (d) { doneSet[d] = true; });
      const st = MathBank.state.get();
      const curPlan = MathBank.engine.getMissionDayPlan(lessonBankState.missionDay, ms.totalDays, st.missionCounts);

      const pills = [];
      for (let d = 1; d <= ms.totalDays; d++) {
        const isDone = !!doneSet[d];
        const isActive = d === lessonBankState.missionDay;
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
        : '<span class="lpb-day-status">' + esc(curPlan.shortStage) + ' · ' + ms.daysDone + '/' + ms.totalDays + '</span>';

      bar.innerHTML =
        '<div class="lpb-day-pills">' + pills.join('') + '</div>' +
        statusHTML;
    }

    function syncLessonChrome() {
      syncNavStats();
      const metas = getModeButtonsMeta();
      metas.forEach(function (m) {
        const bEl = appRoot.querySelector('[data-mode-badge="' + m.id + '"]');
        if (bEl) {
          bEl.textContent = m.badge;
          bEl.style.display = m.badge ? 'inline-flex' : 'none';
        }
      });
      appRoot.querySelectorAll('[data-lpb-mode]').forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-lpb-mode') === lessonBankState.mode);
      });
      renderMissionDayStrip();
      const stepBar = document.getElementById('lpb-step-bar');
      if (stepBar) stepBar.style.display = lessonBankState.mode === 'levels' ? 'flex' : 'none';
      const cfgBtn = document.getElementById('btn-lesson-config');
      if (cfgBtn) cfgBtn.style.display = (lessonBankState.mode === 'mission' || lessonBankState.mode === 'challenge') ? 'inline-flex' : 'none';
      appRoot.querySelectorAll('[data-step-lvl]').forEach(function (btn) {
        btn.classList.toggle('active', Number(btn.getAttribute('data-step-lvl')) === lessonBankState.stepLevel);
      });
      appRoot.querySelectorAll('[data-step-cnt]').forEach(function (btn) {
        btn.classList.toggle('active', Number(btn.getAttribute('data-step-cnt')) === lessonBankState.stepCount);
      });
    }

    function openLessonModeConfig() {
      const st = MathBank.state.get();
      if (lessonBankState.mode === 'mission') {
        openCountsConfigModal({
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
            if (lessonBankState.missionDay > nextMs.totalDays) {
              lessonBankState.missionDay = nextMs.nextDay;
            }
            lessonBankState.lastFps = {};
            loadLessonSet(false);
          }
        });
      } else if (lessonBankState.mode === 'challenge') {
        openCountsConfigModal({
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
            lessonBankState.lastFps = {};
            loadLessonSet(true);
          }
        });
      }
    }

    function loadLessonSet(forceFresh) {
      MathBank.speech.stop();
      const st = MathBank.state.get();
      const ms = MathBank.state.getLessonMissionStatus(l.id, u.id);
      if (lessonBankState.missionDay < 1 || lessonBankState.missionDay > ms.totalDays) {
        lessonBankState.missionDay = ms.nextDay;
      }
      syncLessonChrome();
      const mountEl = document.getElementById('lesson-quiz-mount');
      if (!mountEl) return;

      const curMode = lessonBankState.mode;
      const curDay = lessonBankState.missionDay;
      const curLvl = lessonBankState.stepLevel;
      const curStepCnt = lessonBankState.stepCount;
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
          avoidFps: forceFresh ? lessonBankState.lastFps : null
        });
        onNextDay = function (nextD) {
          lessonBankState.missionDay = nextD;
          lessonBankState.lastFps = {};
          loadLessonSet(false);
        };
        onNextLevel = function () {
          lessonBankState.mode = 'challenge';
          lessonBankState.lastFps = {};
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
          avoidFps: lessonBankState.lastFps
        });
        const wnCheck = getScopedWrongNotes();
        if (wnCheck.list.length > 0) {
          onNextLevel = function () {
            lessonBankState.mode = 'wrong';
            lessonBankState.lastFps = {};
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
          avoidFps: lessonBankState.lastFps
        });
        const nextLv = STEP_LEVELS.find(function (x) { return x.id === curLvl + 1; });
        if (nextLv) {
          onNextLevel = function () {
            lessonBankState.stepLevel = nextLv.id;
            lessonBankState.lastFps = {};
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
            lessonBankState.mode = 'mission';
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
      lessonBankState.lastFps = nextFps;

      MathBank.quizUI.mount(mountEl, {
        roundSet: set,
        mode: quizMode,
        lessonId: l.id,
        missionDay: missionDayOpt,
        missionTotalDays: missionTotalDaysOpt,
        embedded: true,
        autoRead: lessonBankState.autoRead,
        initialProgress: savedSess || null,
        onAutoReadChange: function (val) { lessonBankState.autoRead = val; },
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
          currentView = 'unit';
          render();
        },
        onExit: function () {
          confirmLeaveQuiz(function () { currentView = 'unit'; render(); });
        },
        onOpenPDF: function () {
          openSheetWithParentGate(function () {
            if (lessonBankState.mode === 'wrong') {
              const wn = getScopedWrongNotes();
              sheetState.source = 'wrong';
              sheetState.wrongScope = wn.list.length
                ? (wn.scope === 'lesson' ? ('lesson:' + l.id) : u.id)
                : 'all';
              sheetState.roundsCount = 1;
              sheetState.seed = MathBank.prng.makeCode('REV');
              return;
            }
            sheetState.source = 'curriculum';
            sheetState.semester = u.semester || '1-1';
            sheetState.unitIds = [u.id];
            sheetState.lessonId = l.id;
            sheetState.counts = pdfCounts;
            sheetState.includeConcept = false;
            sheetState.roundsCount = 1;
            sheetState.seed = MathBank.prng.makeCode('LSN');
          });
        }
      });
    }

    activeBackExitHandler = function () {
      currentView = 'unit';
      render();
    };
    armQuizBackGuard();

    document.getElementById('btn-back-unit').addEventListener('click', function () {
      MathBank.sound.playTap();
      confirmLeaveQuiz(function () {
        currentView = 'unit';
        render();
      });
    });

    appRoot.querySelectorAll('[data-lpb-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextMode = btn.getAttribute('data-lpb-mode');
        if (nextMode === lessonBankState.mode) return;
        MathBank.sound.playTap();
        lessonBankState.mode = nextMode;
        if (nextMode === 'mission') {
          const curMs = MathBank.state.getLessonMissionStatus(l.id, u.id);
          if (lessonBankState.missionDay < 1 || lessonBankState.missionDay > curMs.totalDays) {
            lessonBankState.missionDay = curMs.nextDay;
          }
        }
        lessonBankState.lastFps = {};
        loadLessonSet(false);
      });
    });

    const dayStripEl = document.getElementById('lpb-day-strip');
    if (dayStripEl) {
      dayStripEl.addEventListener('click', function (e) {
        const pill = e.target && e.target.closest ? e.target.closest('[data-mission-day]') : null;
        if (!pill) return;
        const nextDay = Number(pill.getAttribute('data-mission-day')) || 1;
        if (nextDay === lessonBankState.missionDay) return;
        MathBank.sound.playTap();
        lessonBankState.missionDay = nextDay;
        lessonBankState.lastFps = {};
        loadLessonSet(false);
      });
    }

    appRoot.querySelectorAll('[data-step-lvl]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextLvl = Number(btn.getAttribute('data-step-lvl')) || 1;
        if (nextLvl === lessonBankState.stepLevel) return;
        MathBank.sound.playTap();
        lessonBankState.stepLevel = nextLvl;
        lessonBankState.lastFps = {};
        loadLessonSet(false);
      });
    });

    appRoot.querySelectorAll('[data-step-cnt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextCnt = Number(btn.getAttribute('data-step-cnt')) || 5;
        if (nextCnt === lessonBankState.stepCount) return;
        MathBank.sound.playTap();
        lessonBankState.stepCount = nextCnt;
        MathBank.state.clearSession(getLessonSessionKey('levels', lessonBankState.stepLevel));
        loadLessonSet(true);
      });
    });

    document.getElementById('btn-lesson-config').addEventListener('click', function () {
      MathBank.sound.playTap();
      openLessonModeConfig();
    });

    document.getElementById('btn-lesson-random').addEventListener('click', function () {
      MathBank.sound.playPop();
      confirmRerollQuiz(function () {
        const k = getLessonSessionKey();
        if (k) MathBank.state.clearSession(k);
        loadLessonSet(true);
      });
    });

    document.getElementById('btn-lesson-pdf').addEventListener('click', function () {
      MathBank.speech.stop();
      MathBank.sound.playTap();
      openSheetWithParentGate(function () {
        const st = MathBank.state.get();
        if (lessonBankState.mode === 'wrong') {
          const wn = getScopedWrongNotes();
          sheetState.source = 'wrong';
          sheetState.wrongScope = wn.list.length
            ? (wn.scope === 'lesson' ? ('lesson:' + l.id) : u.id)
            : 'all';
          sheetState.roundsCount = 1;
          sheetState.seed = MathBank.prng.makeCode('REV');
          return;
        }
        sheetState.source = 'curriculum';
        sheetState.semester = u.semester || '1-1';
        sheetState.unitIds = [u.id];
        sheetState.lessonId = l.id;
        if (lessonBankState.mode === 'mission') {
          const ms = MathBank.state.getLessonMissionStatus(l.id, u.id);
          const dayPlan = MathBank.engine.getMissionDayPlan(lessonBankState.missionDay, ms.totalDays, st.missionCounts);
          sheetState.counts = Object.assign({}, dayPlan.counts);
        } else if (lessonBankState.mode === 'challenge') {
          sheetState.counts = Object.assign({}, st.challengeCounts);
        } else if (lessonBankState.mode === 'levels') {
          const c = { 1: 0, 2: 0, 3: 0, 4: 0 };
          c[lessonBankState.stepLevel || 1] = Math.max(8, lessonBankState.stepCount || 8);
          sheetState.counts = c;
        } else {
          sheetState.counts = { 1: 5, 2: 3, 3: 2, 4: 0 };
        }
        sheetState.includeConcept = false;
        sheetState.roundsCount = 1;
        sheetState.seed = MathBank.prng.makeCode('LSN');
      });
    });

    loadLessonSet(false);
  }

  /* ===================== TAB 2. ⚡ 순수 연산 드릴 (1·2·3학년 세분화 + 혼합 출제) ===================== */
  function renderDrill() {
    const st = MathBank.state.get();
    if (!drillState.topicIds.length) drillState.topicIds = ['g2-mul-2'];

    const rounds = MathBank.drillBank.buildBatch({
      topicIds: drillState.topicIds,
      styleMode: drillState.styleMode,
      count: drillState.count,
      roundsCount: drillState.roundsCount,
      seed: drillState.seed
    });

    const activeTopics = MathBank.drillBank.getTopicsByGrade(drillState.activeGrade);
    // 카테고리별 그룹핑
    const categories = [];
    const catMap = {};
    activeTopics.forEach(function (t) {
      if (!catMap[t.category]) {
        catMap[t.category] = [];
        categories.push(t.category);
      }
      catMap[t.category].push(t);
    });

    const selectedObjs = drillState.topicIds.map(MathBank.drillBank.getTopic);
    const selectedStripHTML =
      '<div class="dr-selected-box">' +
        '<div class="dr-sel-head">' +
          '<span>선택됨 <b>' + selectedObjs.length + '개</b>' + (selectedObjs.length > 1 ? ' · 혼합 출제' : ' · 집중 출제') + '</span>' +
          (selectedObjs.length > 1 ? '<button class="dr-clear-btn" id="dr-keep-first">1개만 남기기</button>' : '') +
        '</div>' +
        '<div class="dr-sel-pills">' +
          selectedObjs.map(function (t) {
            return '<button class="dr-sel-pill" data-remove-topic="' + t.id + '" title="클릭하여 제거">' +
              '<span class="dr-g-dot g' + t.grade + '">' + t.grade + '</span>' + esc(t.shortLabel) +
              (selectedObjs.length > 1 ? ' <span class="dr-x">✕</span>' : '') +
            '</button>';
          }).join('') +
        '</div>' +
      '</div>';

    const categoriesHTML = categories.map(function (cat) {
      const items = catMap[cat];
      const isDanGrid = drillState.activeGrade === 2 && cat === '곱셈구구';
      const quickHelpers = isDanGrid
        ? '<div class="dr-quick-row">' +
            '<button class="dr-q-btn" data-dan-pack="2345">2~5단</button>' +
            '<button class="dr-q-btn" data-dan-pack="6789">6~9단</button>' +
            '<button class="dr-q-btn" data-dan-pack="all">2~9단 전체</button>' +
          '</div>'
        : '';

      return (
        '<div class="dr-cat-block">' +
          '<div class="dr-cat-head">' +
            '<span class="cs-label">' + esc(cat) + '</span>' +
            quickHelpers +
          '</div>' +
          '<div class="' + (isDanGrid ? 'dr-dan-grid' : 'simple-chip-wrap') + '">' +
            items.map(function (t) {
              const on = drillState.topicIds.indexOf(t.id) !== -1;
              return '<button class="simple-chip' + (isDanGrid ? ' dan' : ' sm') + (on ? ' active' : '') + '" data-drill-topic="' + t.id + '">' + esc(t.label) + '</button>';
            }).join('') +
          '</div>' +
        '</div>'
      );
    }).join('');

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
              '<p>원하는 연산을 1개만 집중하거나, 여러 개 골라 섞어 출제해요.</p>' +
            '</div>' +

            '<div class="seg3 dr-grade-tabs">' +
              [1, 2, 3].map(function (g) {
                const cntInG = selectedObjs.filter(function (t) { return t.grade === g; }).length;
                return '<button class="seg-btn' + (drillState.activeGrade === g ? ' active' : '') + '" data-dr-grade="' + g + '">' +
                  g + '학년' + (cntInG > 0 ? ' (' + cntInG + ')' : '') +
                '</button>';
              }).join('') +
            '</div>' +

            selectedStripHTML +

            '<div class="dr-topics-scroll">' + categoriesHTML + '</div>' +

            '<div class="cs-block">' +
              '<div class="cs-label">문항 수 (1쪽 기준)</div>' +
              '<div class="seg5">' +
                [8, 10, 12, 16, 20].map(function (n) {
                  return '<button class="seg-btn' + (drillState.count === n ? ' active' : '') + '" data-dr-cnt="' + n + '">' + n + '</button>';
                }).join('') +
              '</div>' +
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
              (MathBank.state.getSession('standalone:drill')
                ? '<button class="btn btn-gold btn-lg btn-block" id="dr-resume">▶ 풀던 연산 이어 풀기 (' + MathBank.state.getSession('standalone:drill').idx + '/' + MathBank.state.getSession('standalone:drill').total + ')</button>'
                : '') +
              '<button class="btn btn-success btn-lg btn-block" id="dr-play">📱 인앱에서 바로 풀기</button>' +
            '</div>' +
          '</aside>' +

          '<section class="studio-preview-pane">' +
            '<div class="preview-toolbar">' +
              '<span><b>📄 1쪽 ' + drillState.count + '문항 연산 드릴 미리보기</b> · 총 ' + totalSheets + '쪽</span>' +
              '<div class="ptb-right">' +
                renderPreviewZoomToggle() +
                '<button class="btn btn-gold btn-sm" id="dr-parent-ans">👩‍👧 부모 확인용 정답표</button>' +
                '<span class="ptb-tip">인쇄 시 [PDF로 저장] · [배경 그래픽 켜기]</span>' +
              '</div>' +
            '</div>' +
            '<div class="preview-paper-stream" id="preview-stream">' + previewHTML + '</div>' +
          '</section>' +
        '</div>' +
      '</div>';

    bindTopNav();
    bindPreviewZoom();

    appRoot.querySelectorAll('[data-dr-grade]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        drillState.activeGrade = Number(btn.getAttribute('data-dr-grade')) || 1;
        renderDrill();
      });
    });

    appRoot.querySelectorAll('[data-drill-topic]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const tid = btn.getAttribute('data-drill-topic');
        const idx = drillState.topicIds.indexOf(tid);
        if (idx >= 0) {
          if (drillState.topicIds.length > 1) drillState.topicIds.splice(idx, 1);
        } else {
          drillState.topicIds.push(tid);
        }
        renderDrill();
      });
    });

    appRoot.querySelectorAll('[data-remove-topic]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (drillState.topicIds.length <= 1) return;
        MathBank.sound.playTap();
        const tid = btn.getAttribute('data-remove-topic');
        drillState.topicIds = drillState.topicIds.filter(function (x) { return x !== tid; });
        renderDrill();
      });
    });

    const keepBtn = document.getElementById('dr-keep-first');
    if (keepBtn) {
      keepBtn.addEventListener('click', function () {
        MathBank.sound.playTap();
        drillState.topicIds = [drillState.topicIds[0]];
        renderDrill();
      });
    }

    appRoot.querySelectorAll('[data-dan-pack]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const pack = btn.getAttribute('data-dan-pack');
        const list = pack === '2345'
          ? ['g2-mul-2', 'g2-mul-3', 'g2-mul-4', 'g2-mul-5']
          : pack === '6789'
            ? ['g2-mul-6', 'g2-mul-7', 'g2-mul-8', 'g2-mul-9']
            : ['g2-mul-2', 'g2-mul-3', 'g2-mul-4', 'g2-mul-5', 'g2-mul-6', 'g2-mul-7', 'g2-mul-8', 'g2-mul-9'];
        drillState.topicIds = list.slice();
        renderDrill();
      });
    });

    appRoot.querySelectorAll('[data-dr-cnt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        drillState.count = Number(btn.getAttribute('data-dr-cnt')) || 10;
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
      openParentGate({
        title: '부모님 확인 · 연산 드릴 PDF',
        desc: 'A4 PDF 인쇄(정답지 포함)는 부모님 전용 기능이에요.<br/><b>아래 계산의 정답 버튼</b>을 누르면 인쇄 화면이 열려요.',
        onConfirm: function () {
          MathBank.pdfSheet.triggerPrint(rounds, st.profile, {
            includeConcept: false,
            includeAnswers: drillState.includeAnswers,
            explainMode: 'hard',
            showLevelBadge: false
          });
        }
      });
    });

    document.getElementById('dr-parent-ans').addEventListener('click', function () {
      MathBank.sound.playTap();
      openParentGate({
        title: '부모님 확인 · 정답표 보기',
        desc: '정답표는 부모님 확인 후 열 수 있어요.<br/><b>아래 계산의 정답 버튼</b>을 눌러 주세요.',
        onConfirm: function () {
          openParentAnswerModal(rounds, { includeAnswers: true, explainMode: 'hard' });
        }
      });
    });

    function launchDrillQuiz() {
      MathBank.state.clearSession('standalone:drill');
      const fresh = MathBank.drillBank.buildRound({
        topicIds: drillState.topicIds,
        styleMode: drillState.styleMode,
        count: drillState.count,
        seed: MathBank.prng.makeCode('DR')
      });
      launchTrackedStandaloneQuiz({
        sessionKey: 'standalone:drill',
        roundSet: fresh,
        mode: 'bank',
        returnView: 'drill',
        doneLabel: '연산 드릴로 돌아가기 ➜',
        onFreshStart: function () { launchDrillQuiz(); }
      });
    }

    const drResumeBtn = document.getElementById('dr-resume');
    if (drResumeBtn) {
      drResumeBtn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const savedDr = MathBank.state.getSession('standalone:drill');
        if (savedDr) resumeSavedSession(savedDr);
      });
    }

    document.getElementById('dr-play').addEventListener('click', function () {
      MathBank.sound.playTap();
      launchDrillQuiz();
    });
  }

  /* ===================== TAB 3. 🖨️ 학습지 만들기 (단원별 + 오답노트 유형 PDF) ===================== */
  function renderSheetBuilder() {
    const st = MathBank.state.get();
    const allWrong = st.wrongNotes || [];
    const isWrongSrc = sheetState.source === 'wrong';

    let rounds = [];
    let pdfPrefs = {
      includeConcept: sheetState.includeConcept,
      includeAnswers: sheetState.includeAnswers,
      explainMode: 'hard',
      showLevelBadge: true
    };
    let sidebarBlocksHTML = '';
    let emptyPreviewHTML = '<div class="empty-preview">난이도별 문항 수를 1개 이상 선택해 주세요.</div>';
    let toolbarTitle = '📄 A4 컬러 학습지 미리보기';

    if (isWrongSrc) {
      toolbarTitle = '📝 오답노트 유형 맞춤 학습지 미리보기';

      // 저장된 오답에서 범위 칩 생성 (전체 / 차시(활성 시) / 단원별 / 연산 드릴)
      const allReadyUnits = MathBank.curriculum.getReadyUnits();
      const scopeChips = [{ id: 'all', label: '전체 오답 (' + allWrong.length + ')' }];

      let lessonLabel = '';
      if (sheetState.wrongScope && sheetState.wrongScope.indexOf('lesson:') === 0) {
        const lid = sheetState.wrongScope.slice(7);
        const lMatches = allWrong.filter(function (w) { return w.lessonId === lid; });
        if (lMatches.length > 0) {
          let foundLesson = null;
          allReadyUnits.forEach(function (u) {
            (u.lessons || []).forEach(function (l) {
              if (l.id === lid) foundLesson = l;
            });
          });
          lessonLabel = foundLesson ? foundLesson.title : '선택 차시';
          scopeChips.push({ id: sheetState.wrongScope, label: '📌 ' + lessonLabel + ' (' + lMatches.length + ')' });
        } else {
          sheetState.wrongScope = 'all';
        }
      }

      function isDrillWrong(w) {
        return !!(w && (w.drillTopicId || !w.unitId));
      }

      allReadyUnits.forEach(function (u) {
        const cnt = allWrong.filter(function (w) { return !isDrillWrong(w) && w.unitId === u.id; }).length;
        if (cnt > 0) {
          scopeChips.push({ id: u.id, label: u.emoji + ' ' + u.shortTitle + ' (' + cnt + ')' });
        }
      });

      const drillWrongCnt = allWrong.filter(isDrillWrong).length;
      if (drillWrongCnt > 0) {
        scopeChips.push({ id: 'drill', label: '⚡ 연산 드릴 (' + drillWrongCnt + ')' });
      }

      function filterByScope(scope) {
        if (scope === 'all') return allWrong.slice();
        if (scope === 'drill') return allWrong.filter(isDrillWrong);
        if (scope && scope.indexOf('lesson:') === 0) {
          const lid = scope.slice(7);
          return allWrong.filter(function (w) { return w.lessonId === lid; });
        }
        return allWrong.filter(function (w) { return !isDrillWrong(w) && w.unitId === scope; });
      }

      let filteredWrong = filterByScope(sheetState.wrongScope);
      if (!filteredWrong.length && allWrong.length > 0) {
        sheetState.wrongScope = 'all';
        filteredWrong = allWrong.slice();
      }

      let wrongTitle = '오답노트 유형 맞춤 학습지';
      if (sheetState.wrongScope === 'drill') {
        wrongTitle = '연산 드릴 · 오답 유형 복습지';
      } else if (sheetState.wrongScope.indexOf('lesson:') === 0 && lessonLabel) {
        wrongTitle = lessonLabel + ' · 오답 유형 복습지';
      } else if (sheetState.wrongScope !== 'all') {
        const su = MathBank.curriculum.getUnit(sheetState.wrongScope);
        if (su) wrongTitle = su.shortTitle + ' · 오답 유형 복습지';
      }

      pdfPrefs = {
        includeConcept: false,
        includeAnswers: sheetState.includeAnswers,
        explainMode: sheetState.wrongExplainAll ? 'all' : 'hard',
        showLevelBadge: true
      };

      if (filteredWrong.length > 0) {
        rounds = MathBank.engine.buildWrongNoteMultiRoundBatch(
          filteredWrong,
          sheetState.wrongCountMode,
          sheetState.roundsCount,
          { seed: sheetState.seed, title: wrongTitle }
        );
      }

      const countChoices = ['exact', 8, 10, 12, 16, 20];
      emptyPreviewHTML =
        '<div class="empty-preview empty-wrong-preview">' +
          '<div class="ec-ico">📝</div>' +
          '<h3>아직 저장된 오답이 없어요!</h3>' +
          '<p>인앱에서 문제를 풀다 틀리거나 <b>[🤷 몰라요]</b>를 누르면<br/>여기에 자동으로 모여 <b>같은 유형 · 다른 숫자 PDF</b>로 만들 수 있어요.</p>' +
          '<div style="margin-top:14px;"><button class="btn btn-primary" id="sh-go-learn">📘 단원 학습하러 가기</button></div>' +
        '</div>';

      sidebarBlocksHTML = allWrong.length > 0
        ? '<div class="cs-block">' +
            '<div class="cs-label-row">' +
              '<span class="cs-label">1. 오답 범위 고르기</span>' +
              '<span class="total-badge rose">' + filteredWrong.length + '개 유형</span>' +
            '</div>' +
            '<p class="cs-mini-note">틀렸던 문제와 <b>같은 유형 · 다른 숫자</b>로 자동 변형 출제돼요.</p>' +
            '<div class="simple-chip-wrap">' +
              scopeChips.map(function (sc) {
                return '<button class="simple-chip sm' + (sheetState.wrongScope === sc.id ? ' active' : '') + '" data-sh-wscope="' + esc(sc.id) + '">' + esc(sc.label) + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +

          '<div class="cs-block">' +
            '<div class="cs-label">2. 문항 수 (1회 기준)</div>' +
            '<div class="seg3">' +
              countChoices.map(function (c) {
                const active = sheetState.wrongCountMode === c;
                const lbl = c === 'exact' ? ('오답수(' + filteredWrong.length + ')') : (c + '문항');
                return '<button class="seg-btn' + (active ? ' active' : '') + '" data-sh-wcnt="' + c + '">' + lbl + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +

          '<div class="cs-block cs-inline-opts">' +
            '<label class="inline-sel"><span>회차</span>' +
              '<select id="sh-rounds">' +
                [1, 2, 3, 4, 5, 6, 7].map(function (n) {
                  return '<option value="' + n + '"' + (sheetState.roundsCount === n ? ' selected' : '') + '>' + n + '회</option>';
                }).join('') +
              '</select>' +
            '</label>' +
            '<label class="chk-inline"><input type="checkbox" id="sh-wexp"' + (sheetState.wrongExplainAll ? ' checked' : '') + '/> 전체해설</label>' +
            '<label class="chk-inline"><input type="checkbox" id="sh-ans"' + (sheetState.includeAnswers ? ' checked' : '') + '/> 정답지</label>' +
            '<button class="btn btn-soft btn-sm" id="sh-reroll">🎲 새 숫자</button>' +
          '</div>'
        : '<div class="cs-block">' +
            '<div class="cs-empty-hint">아직 저장된 오답이 없어요.<br/>단원 학습에서 틀리거나 <b>[🤷 몰라요]</b>를 누른 문제가 여기에 모여요.</div>' +
          '</div>';
    } else {
      const firstUnitObj = sheetState.unitIds.length ? MathBank.curriculum.getUnit(sheetState.unitIds[0]) : null;
      const hasInCurrentSem = sheetState.unitIds.some(function (uid) {
        const u = MathBank.curriculum.getUnit(uid);
        return u && u.semester === sheetState.semester;
      });
      if (firstUnitObj && !hasInCurrentSem) {
        sheetState.semester = firstUnitObj.semester;
      }
      const readyUnits = MathBank.curriculum.getReadyUnits(sheetState.semester);
      const totalQ = sumCounts(sheetState.counts);

      const singleUnit = sheetState.unitIds.length === 1
        ? MathBank.curriculum.getUnit(sheetState.unitIds[0])
        : null;

      const lessonIds = (singleUnit && sheetState.lessonId && sheetState.lessonId !== 'all')
        ? [sheetState.lessonId]
        : null;

      rounds = totalQ > 0
        ? MathBank.engine.buildMultiRoundBatch({
            seed: sheetState.seed,
            unitIds: sheetState.unitIds,
            lessonIds: lessonIds,
            counts: Object.assign({}, sheetState.counts),
            layout: 'workbook',
            includeConcept: sheetState.includeConcept
          }, sheetState.roundsCount)
        : [];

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

      sidebarBlocksHTML =
        '<div class="cs-block">' +
          '<div class="cs-label">1. 학기 · 단원 고르기</div>' +
          '<div class="seg2">' +
            '<button class="seg-btn' + (sheetState.semester === '1-1' ? ' active' : '') + '" data-sh-sem="1-1">1학년 1학기</button>' +
            '<button class="seg-btn' + (sheetState.semester === '1-2' ? ' active' : '') + '" data-sh-sem="1-2">1학년 2학기</button>' +
          '</div>' +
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
        '</div>';
    }

    const previewHTML = rounds.length
      ? MathBank.pdfSheet.renderBatchHTML(rounds, st.profile, pdfPrefs)
      : emptyPreviewHTML;
    const totalSheets = (previewHTML.match(/class="a4-sheet /g) || []).length;

    appRoot.innerHTML =
      '<div class="page-shell">' +
        renderTopNav() +
        '<div class="clean-studio-grid">' +
          '<aside class="clean-sidebar">' +
            '<div class="cs-head">' +
              '<h1>🖨️ 학습지 만들기</h1>' +
              '<p>단원별 학습지와 오답노트 유형 복습지를 A4 PDF로 제작해요.</p>' +
            '</div>' +

            '<div class="seg2 sh-src-tabs">' +
              '<button class="seg-btn' + (!isWrongSrc ? ' active' : '') + '" data-sh-src="curriculum">📘 단원별 학습지</button>' +
              '<button class="seg-btn' + (isWrongSrc ? ' active is-rose' : '') + '" data-sh-src="wrong">📝 오답노트 유형' + (allWrong.length ? ' (' + allWrong.length + ')' : '') + '</button>' +
            '</div>' +

            sidebarBlocksHTML +

            '<div class="cs-cta">' +
              '<button class="btn btn-primary btn-lg btn-block" id="sh-print" ' + (!rounds.length ? 'disabled' : '') + '>🖨️ A4 컬러 PDF 저장 (' + totalSheets + '쪽)</button>' +
              '<button class="btn btn-success btn-lg btn-block" id="sh-play" ' + (!rounds.length ? 'disabled' : '') + '>📱 인앱에서 바로 풀기</button>' +
            '</div>' +
          '</aside>' +

          '<section class="studio-preview-pane">' +
            '<div class="preview-toolbar">' +
              '<span><b>' + toolbarTitle + '</b> · 총 ' + totalSheets + '쪽</span>' +
              '<div class="ptb-right">' +
                (rounds.length ? renderPreviewZoomToggle() : '') +
                (rounds.length ? '<button class="btn btn-gold btn-sm" id="sh-parent-ans">👩‍👧 부모 확인용 정답표</button>' : '') +
                '<span class="ptb-tip">인쇄 시 [PDF로 저장] · [배경 그래픽 켜기]</span>' +
              '</div>' +
            '</div>' +
            '<div class="preview-paper-stream" id="preview-stream">' + previewHTML + '</div>' +
          '</section>' +
        '</div>' +
      '</div>';

    bindTopNav();
    bindPreviewZoom();

    appRoot.querySelectorAll('[data-sh-src]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextSrc = btn.getAttribute('data-sh-src');
        if (nextSrc === sheetState.source) return;
        MathBank.sound.playTap();
        sheetState.source = nextSrc;
        sheetState.seed = MathBank.prng.makeCode(nextSrc === 'wrong' ? 'REV' : 'WB');
        renderSheetBuilder();
      });
    });

    const goLearnBtn = document.getElementById('sh-go-learn');
    if (goLearnBtn) {
      goLearnBtn.addEventListener('click', function () {
        MathBank.sound.playTap();
        currentView = 'learn';
        render();
      });
    }

    appRoot.querySelectorAll('[data-sh-wscope]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        sheetState.wrongScope = btn.getAttribute('data-sh-wscope') || 'all';
        sheetState.seed = MathBank.prng.makeCode('REV');
        renderSheetBuilder();
      });
    });

    appRoot.querySelectorAll('[data-sh-wcnt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const raw = btn.getAttribute('data-sh-wcnt');
        sheetState.wrongCountMode = raw === 'exact' ? 'exact' : (Number(raw) || 8);
        renderSheetBuilder();
      });
    });

    const wExpChk = document.getElementById('sh-wexp');
    if (wExpChk) {
      wExpChk.addEventListener('change', function (e) {
        sheetState.wrongExplainAll = e.target.checked;
        renderSheetBuilder();
      });
    }

    appRoot.querySelectorAll('[data-sh-sem]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const sem = btn.getAttribute('data-sh-sem');
        if (sem === sheetState.semester) return;
        MathBank.sound.playTap();
        sheetState.semester = sem;
        const list = MathBank.curriculum.getReadyUnits(sem);
        sheetState.unitIds = list.length ? [list[0].id] : ['1-1-u1'];
        sheetState.lessonId = 'all';
        renderSheetBuilder();
      });
    });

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

    const roundsSel = document.getElementById('sh-rounds');
    if (roundsSel) {
      roundsSel.addEventListener('change', function (e) {
        sheetState.roundsCount = Number(e.target.value) || 1;
        renderSheetBuilder();
      });
    }
    const conceptChk = document.getElementById('sh-concept');
    if (conceptChk) {
      conceptChk.addEventListener('change', function (e) {
        sheetState.includeConcept = e.target.checked;
        renderSheetBuilder();
      });
    }
    const ansChk = document.getElementById('sh-ans');
    if (ansChk) {
      ansChk.addEventListener('change', function (e) {
        sheetState.includeAnswers = e.target.checked;
        renderSheetBuilder();
      });
    }
    const rerollBtn = document.getElementById('sh-reroll');
    if (rerollBtn) {
      rerollBtn.addEventListener('click', function () {
        MathBank.sound.playPop();
        sheetState.seed = MathBank.prng.makeCode(isWrongSrc ? 'REV' : 'WB');
        renderSheetBuilder();
      });
    }

    const parentAnsBtn = document.getElementById('sh-parent-ans');
    if (parentAnsBtn) {
      parentAnsBtn.addEventListener('click', function () {
        if (!rounds.length) return;
        MathBank.sound.playTap();
        openParentAnswerModal(rounds, pdfPrefs);
      });
    }

    document.getElementById('sh-print').addEventListener('click', function () {
      if (!rounds.length) return;
      MathBank.sound.playTap();
      MathBank.pdfSheet.triggerPrint(rounds, st.profile, pdfPrefs);
    });

    document.getElementById('sh-play').addEventListener('click', function () {
      if (!rounds.length) return;
      MathBank.sound.playTap();
      MathBank.state.clearSession('standalone:sheet');
      launchTrackedStandaloneQuiz({
        sessionKey: 'standalone:sheet',
        roundSet: rounds[0],
        mode: isWrongSrc ? 'wrong' : 'bank',
        returnView: isWrongSrc ? 'wrong' : 'learn',
        doneLabel: isWrongSrc ? '오답 노트로 ➜' : '단원 학습으로 ➜',
        onOpenPDF: function () { openSheetWithParentGate(); }
      });
    });
  }

  /* ===================== 인앱 풀이 화면 (집중 모드) ===================== */
  function renderQuiz() {
    appRoot.innerHTML = '<div class="page-shell focus-mode"><main class="quiz-main focus-quiz-main" id="quiz-mount"></main></div>';
    activeBackExitHandler = (activeQuizOpts && (activeQuizOpts._rawExit || activeQuizOpts.onExit)) || function () { currentView = 'learn'; render(); };
    armQuizBackGuard();
    MathBank.quizUI.mount(document.getElementById('quiz-mount'), activeQuizOpts);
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
                '<span class="q-unit-pill" style="background:' + u.theme.soft + ';color:' + u.theme.dark + ';">' + esc(u.shortTitle) + '</span>' +
                '<button class="wn-del" data-del-wn="' + esc(w.id) + '" title="삭제">✕</button>' +
              '</div>' +
              '<div class="wn-prompt">' + w.prompt + '</div>' +
              '<div class="wn-ans">원래 정답: <b>' + esc(w.answer) + esc(w.answerUnit || '') + '</b> · ' + (w.explanation || '') + '</div>' +
            '</div>'
          );
        }).join('')
      : '<div class="empty-card"><div class="ec-ico">🎉</div><h3>틀린 문제가 아직 없어요!</h3><p>문제를 풀다 틀리거나 <b>[🤷 몰라요]</b>를 누르면 이곳에 자동으로 모여 <b>같은 유형의 다른 숫자</b>로 다시 풀 수 있어요.</p></div>';

    appRoot.innerHTML =
      '<div class="page-shell">' +
        renderTopNav() +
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

    bindTopNav();

    appRoot.querySelectorAll('[data-del-wn]').forEach(function (b) {
      b.addEventListener('click', function () {
        MathBank.sound.playTap();
        MathBank.state.removeWrongNote(b.getAttribute('data-del-wn'));
        renderWrong();
      });
    });

    function openWrongSheetPDF() {
      openSheetWithParentGate(function () {
        sheetState.source = 'wrong';
        sheetState.wrongScope = 'all';
        sheetState.roundsCount = 1;
        sheetState.seed = MathBank.prng.makeCode('REV');
      }, {
        title: '부모님 확인 · 오답 유형 PDF',
        desc: '오답노트 유형 학습지 PDF(정답지 포함)는 부모님 전용 기능이에요.<br/><b>아래 계산의 정답 버튼</b>을 눌러 열어 주세요.'
      });
    }

    function launchWrongVariantQuiz() {
      const latestList = MathBank.state.get().wrongNotes || [];
      if (!latestList.length) { currentView = 'wrong'; render(); return; }
      const variantSet = MathBank.engine.buildWrongNoteVariantQuiz(latestList, {
        title: '오답노트 · 다른 숫자 변형 복습'
      });
      const leaveWrong = function () { currentView = 'wrong'; render(); };
      startQuiz({
        roundSet: variantSet,
        mode: 'wrong',
        doneLabel: '오답 노트로 ➜',
        onStateChange: syncNavStats,
        onReroll: function () { confirmRerollQuiz(launchWrongVariantQuiz); },
        onComplete: leaveWrong,
        onExit: function () { confirmLeaveQuiz(leaveWrong); },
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
      MathBank.speech.speak('안녕하세요! 초등학교 1학년 수학 문제은행이에요.', true);
    });
    modal.querySelector('#m-save').addEventListener('click', function () {
      MathBank.sound.playCorrect();
      MathBank.state.updateProfile({
        name: modal.querySelector('#m-name').value.trim() || '이시율',
        school: modal.querySelector('#m-school').value.trim() || '초등 1학년',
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
    openSheetWithParentGate(function () {
      if (rs && rs.isWrongReview) {
        sheetState.source = 'wrong';
        sheetState.wrongScope = 'all';
        sheetState.seed = rs.seed || MathBank.prng.makeCode('REV');
        sheetState.roundsCount = 1;
        return;
      }
      sheetState.source = 'curriculum';
      sheetState.unitIds = (rs.unitIds && rs.unitIds.length) ? rs.unitIds.slice() : ['1-1-u1'];
      sheetState.lessonId = (rs.lessonIds && rs.lessonIds.length === 1) ? rs.lessonIds[0] : 'all';
      if (rs.counts) sheetState.counts = Object.assign({}, rs.counts);
      sheetState.seed = rs.seed || MathBank.prng.makeCode('WB');
      sheetState.roundsCount = 1;
    });
  }

  function startQuiz(opts) {
    activeQuizOpts = opts;
    currentView = 'quiz';
    render();
  }

  function render() {
    if (MathBank.quizUI && MathBank.quizUI.detach) MathBank.quizUI.detach();
    activeBackExitHandler = null;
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
