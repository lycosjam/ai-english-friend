/* js/app-modals.js · 부모님 게이트 · 이어풀기 가드 · 설정 모달 */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const A = MathBank._app;
  const S = A.state;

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
            '<h2>🔒 ' + A.esc(opts.title || '부모님 확인') + '</h2>' +
            '<button class="icon-btn" id="pg-close" aria-label="닫기">✕</button>' +
          '</div>' +
          '<div class="modal-body pg-body">' +
            '<p class="pg-desc">' + (opts.desc || '학습지 PDF(정답지 포함)는 부모님 전용 기능이에요.<br/><b>아래 계산의 정답 버튼</b>을 눌러 부모님 확인을 완료해 주세요.') + '</p>' +
            '<div class="pg-quiz-box">' +
              '<span class="pg-quiz-tag">어른 확인 문제</span>' +
              '<div class="pg-expr">' + A.esc(quiz.expr) + '</div>' +
            '</div>' +
            '<div class="pg-choices">' +
              quiz.choices.map(function (c) {
                return '<button class="pg-choice-btn" data-pg-val="' + c + '">' + c + '</button>';
              }).join('') +
            '</div>' +
            (errorMsg ? '<div class="pg-msg" id="pg-msg">' + A.esc(errorMsg) + '</div>' : '<div class="pg-msg empty" id="pg-msg"></div>') +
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
    if (S.currentView === 'sheet') {
      if (setupFn) setupFn();
      A.render();
      return;
    }
    openParentGate(Object.assign({
      title: '부모님 확인 · 학습지 PDF',
      desc: '학습지 PDF에는 <b>정답과 해설</b>이 포함되어 있어요.<br/>부모님이 맞으시면 아래 계산의 정답 버튼을 눌러 주세요.',
      onConfirm: function () {
        if (setupFn) setupFn();
        S.currentView = 'sheet';
        A.render();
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
    const missedMap = {};

    function cellKey(rIdx, qIdx) {
      return rIdx + ':' + qIdx;
    }

    function getMissedQuestions() {
      const out = [];
      Object.keys(missedMap).forEach(function (k) {
        if (missedMap[k]) out.push(missedMap[k]);
      });
      return out;
    }

    let bodyHTML = '';
    if (isMulti) {
      const maxQ = Math.max.apply(null, list.map(function (r) { return (r.questions || []).length; }));
      let rows = '';
      for (let i = 0; i < maxQ; i++) {
        rows += '<tr><td class="pam-num">' + (i + 1) + '</td>' +
          list.map(function (r, rIdx) {
            const q = r.questions && r.questions[i];
            if (!q) return '<td>-</td>';
            return '<td class="pam-mcell" data-pam-r="' + rIdx + '" data-pam-q="' + i + '" title="클릭해서 틀린 문제 체크">' +
              A.esc(q.answerDisplay || q.answer) +
            '</td>';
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
          qs.map(function (q, qIdx) {
            return '<div class="pam-cell is-gradeable" data-pam-r="0" data-pam-q="' + qIdx + '" title="틀린 문항이면 눌러 체크하세요">' +
              '<span class="pam-badge">' + q.num + '</span>' +
              '<b class="pam-ans">' + A.esc(q.answerDisplay || q.answer) + '</b>' +
              '<span class="pam-miss-pill">✓</span>' +
            '</div>';
          }).join('') +
        '</div>' +
        (!first.isPureDrill
          ? '<div class="pam-explain-list">' +
              qs.map(function (q) {
                const patTxt = q.patternGroupLabel ? (' · [' + A.esc(q.patternGroupLabel) + ']') : (q.stratLabel ? (' · [' + A.esc(q.stratLabel) + ']') : '');
                return '<div class="pam-exp-item">' +
                  '<div class="pam-exp-head"><b>' + q.num + '번</b> · 정답 <span>' + A.esc(q.answerDisplay || q.answer) + '</span>' + patTxt + '</div>' +
                  '<div class="pam-exp-txt">' + (q.explanation || '') + '</div>' +
                  (q.parentTip ? '<div class="pam-exp-tip">💬 ' + A.esc(q.parentTip) + '</div>' : '') +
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
          '<h2>👩‍👧 부모 확인용 정답표 & 채점</h2>' +
          '<button class="icon-btn" id="pam-close" aria-label="닫기">✕</button>' +
        '</div>' +
        '<div class="modal-body">' +
          '<p class="m-note"><b>' + A.esc(first.title || '학습지') + '</b> · 코드 ' + A.esc(first.seed || '') + (isMulti ? (' (1~' + list.length + '회차)') : '') + '</p>' +
          '<div class="pam-grade-bar">' +
            '<span>📝 종이 학습지에서 <b>틀린 번호</b>를 톡톡 눌러 체크하세요</span>' +
            '<span id="pam-miss-count">선택 0문항</span>' +
          '</div>' +
          bodyHTML +
          '<div class="pam-grade-actions">' +
            '<button class="btn btn-soft btn-sm" id="pam-save-wrong" disabled>📥 틀린 유형 오답노트 저장</button>' +
            '<button class="btn btn-primary btn-sm" id="pam-reissue-wrong" disabled>🔁 틀린 유형만 바로 재출제</button>' +
          '</div>' +
          '<div class="pam-grade-toast" id="pam-toast" style="display:none;"></div>' +
        '</div>' +
        '<div class="modal-foot cm-foot">' +
          '<button class="btn btn-gold" id="pam-print-ans">🖨️ 정답지만 인쇄</button>' +
          '<button class="btn btn-primary cm-apply" id="pam-done">닫기</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(modal);

    function refreshGradeControls() {
      const cnt = getMissedQuestions().length;
      const cntEl = modal.querySelector('#pam-miss-count');
      if (cntEl) cntEl.textContent = '선택 ' + cnt + '문항';
      const saveBtn = modal.querySelector('#pam-save-wrong');
      const reBtn = modal.querySelector('#pam-reissue-wrong');
      if (saveBtn) saveBtn.disabled = cnt === 0;
      if (reBtn) reBtn.disabled = cnt === 0;
    }

    modal.querySelectorAll('[data-pam-r][data-pam-q]').forEach(function (el) {
      el.addEventListener('click', function () {
        const rIdx = Number(el.getAttribute('data-pam-r'));
        const qIdx = Number(el.getAttribute('data-pam-q'));
        const q = list[rIdx] && list[rIdx].questions && list[rIdx].questions[qIdx];
        if (!q) return;
        MathBank.sound.playTap();
        const k = cellKey(rIdx, qIdx);
        if (missedMap[k]) {
          delete missedMap[k];
          el.classList.remove('is-missed');
          const pill = el.querySelector('.pam-miss-pill');
          if (pill) pill.textContent = '✓';
        } else {
          missedMap[k] = q;
          el.classList.add('is-missed');
          const pill = el.querySelector('.pam-miss-pill');
          if (pill) pill.textContent = '✕ 틀림';
        }
        refreshGradeControls();
      });
    });

    modal.querySelector('#pam-save-wrong').addEventListener('click', function () {
      const missed = getMissedQuestions();
      if (!missed.length) return;
      MathBank.sound.playPop();
      MathBank.state.recordWrongBatch(missed);
      if (A.syncNavStats) A.syncNavStats();
      const toast = modal.querySelector('#pam-toast');
      if (toast) {
        toast.style.display = 'block';
        toast.textContent = '✅ 틀린 문항 ' + missed.length + '개를 오답노트에 저장했습니다. [학습지 만들기 > 오답 분석]에서 언제든 재출제할 수 있어요.';
      }
    });

    modal.querySelector('#pam-reissue-wrong').addEventListener('click', function () {
      const missed = getMissedQuestions();
      if (!missed.length) return;
      MathBank.sound.playPop();
      const saved = MathBank.state.recordWrongBatch(missed);
      if (A.syncNavStats) A.syncNavStats();
      const keys = [];
      saved.forEach(function (w) {
        const gk = MathBank.engine.getWrongGroupKey ? MathBank.engine.getWrongGroupKey(w) : w.key;
        if (gk && keys.indexOf(gk) === -1) keys.push(gk);
      });
      S.sheetState.source = 'wrong';
      S.sheetState.activeTab = 'wrong';
      S.sheetState.wrongScope = 'all';
      S.sheetState.wrongFilter = 'all';
      S.sheetState.selectedWrongKeys = keys;
      S.sheetState.wrongRepeatMult = Math.min(3, Math.max(2, Math.ceil(8 / Math.max(1, keys.length))));
      S.sheetState.roundsCount = 1;
      S.sheetState.seed = MathBank.prng.makeCode('REV');
      modal.remove();
      S.currentView = 'sheet';
      A.render();
    });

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
          '<h2>' + A.esc(opts.title || '⏸️ 잠깐! 풀이 중이에요') + '</h2>' +
          '<button class="icon-btn" id="lq-close" aria-label="닫기">✕</button>' +
        '</div>' +
        '<div class="modal-body lg-body">' +
          '<p class="lg-desc">' + (opts.desc || '') + '</p>' +
        '</div>' +
        '<div class="modal-foot lg-foot">' +
          '<button class="btn btn-primary btn-lg btn-block" id="lq-stay">' + A.esc(opts.stayLabel || '▶ 계속 풀기') + '</button>' +
          '<button class="btn btn-soft btn-block" id="lq-leave">' + A.esc(opts.leaveLabel || '💾 저장하고 나가기') + '</button>' +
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
      if (cfg.unitId) S.activeUnitId = cfg.unitId;
      S.currentView = returnView;
      A.render();
    };

    A.startQuiz({
      roundSet: roundSet,
      mode: cfg.mode || 'bank',
      initialProgress: cfg.initialProgress || null,
      doneLabel: doneLabel,
      onStateChange: A.syncNavStats,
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
      S.activeUnitId = sess.unitId;
      S.activeLessonId = sess.lessonId;
      S.lessonBankState.mode = sess.lessonMode || 'mission';
      if (sess.missionDay) {
        S.lessonBankState.missionDay = sess.missionDay;
      } else {
        S.lessonBankState.missionDay = MathBank.state.getLessonMissionStatus(sess.lessonId, sess.unitId).nextDay;
      }
      if (sess.stepLevel) S.lessonBankState.stepLevel = sess.stepLevel;
      if (sess.stepCount) S.lessonBankState.stepCount = sess.stepCount;
      S.lessonBankState.lastFps = {};
      S.currentView = 'lesson';
      A.render();
      return;
    }
    const rv = sess.returnView || 'learn';
    if (sess.unitId) S.activeUnitId = sess.unitId;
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
            onOpenPDF: function (rs) { A.openSheetWith(rs); },
            onFreshStart: function () { resumeFreshStandalone(sess.key, 'unit', sess.unitId); }
          });
        } else if (rv === 'drill') {
          resumeFreshStandalone(sess.key, 'drill', '');
        } else {
          S.currentView = rv;
          A.render();
        }
      },
      onOpenPDF: rv === 'drill' ? null : function (rs) { A.openSheetWith(rs); }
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
        onOpenPDF: function (rs) { A.openSheetWith(rs); },
        onFreshStart: function () { resumeFreshStandalone(sessKey, 'unit', uid); }
      });
    } else if (kindView === 'drill') {
      const fresh = MathBank.drillBank.buildRound({
        topicIds: S.drillState.topicIds,
        styleMode: S.drillState.styleMode,
        count: S.drillState.count,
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
    if (S.currentView !== 'lesson' && S.currentView !== 'quiz') return;
    // 모달이 열려 있으면 뒤로가기 시 모달만 먼저 닫기
    const modals = document.querySelectorAll('.modal-backdrop');
    if (modals.length > 0) {
      modals[modals.length - 1].remove();
      armQuizBackGuard();
      return;
    }
    const exitFn = S.activeBackExitHandler || function () { S.currentView = 'learn'; A.render(); };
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
      const total = A.sumCounts(draft);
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
              return '<button class="simple-chip sm' + (active ? ' active' : '') + '" data-cm-preset="' + i + '">' + A.esc(p.label) + '</button>';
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
            '<h2>' + A.esc(opts.title || '문제 설정') + '</h2>' +
            '<span class="total-badge' + (total === 0 ? ' zero' : '') + '">' + (daysOptions ? ('하루 ' + total + '문제') : ('총 ' + total + '문제')) + '</span>' +
            '<button class="icon-btn" id="cm-close">✕</button>' +
          '</div>' +
          '<div class="modal-body">' +
            (opts.subtitle ? '<p class="m-note">' + A.esc(opts.subtitle) + '</p>' : '') +
            daysHTML +
            presetsHTML +
            '<div class="cm-lvl-list">' + rowsHTML + '</div>' +
          '</div>' +
          '<div class="modal-foot cm-foot">' +
            (opts.onPDF ? '<button class="btn btn-gold" id="cm-pdf" ' + (total === 0 ? 'disabled' : '') + '>🖨️ PDF</button>' : '') +
            '<button class="btn btn-primary cm-apply" id="cm-apply" ' + (total === 0 ? 'disabled' : '') + '>' + A.esc(opts.applyLabel || '✓ 저장하고 풀기') + '</button>' +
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
          if (A.sumCounts(draft) <= 0) return;
          MathBank.sound.playTap();
          modal.remove();
          opts.onPDF(Object.assign({}, draft), draftDays);
        });
      }
      modal.querySelector('#cm-apply').addEventListener('click', function () {
        if (A.sumCounts(draft) <= 0) return;
        MathBank.sound.playCorrect();
        modal.remove();
        if (opts.onApply) opts.onApply(Object.assign({}, draft), draftDays);
      });
    }

    modal.addEventListener('click', function (e) { if (e.target === modal) modal.remove(); });
    document.body.appendChild(modal);
    renderModalBody();
  }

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
              '<label><span>이름</span><input type="text" id="m-name" value="' + A.esc(st.profile.name) + '"/></label>' +
              '<label><span>소속 / 학년</span><input type="text" id="m-school" value="' + A.esc(st.profile.school) + '"/></label>' +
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
            '<label class="m-full"><span>Gemini API 키 (선택)</span><input type="password" id="m-apikey" placeholder="' + (liveCfg.sharedKey ? '공유 키 사용 중' : 'AIza...') + '" value="' + A.esc(liveCfg.apiKey) + '"/></label>' +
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
      A.render();
    });
  }

  A.makeParentGateQuiz = makeParentGateQuiz;
  A.openParentGate = openParentGate;
  A.openSheetWithParentGate = openSheetWithParentGate;
  A.openParentAnswerModal = openParentAnswerModal;
  A.armQuizBackGuard = armQuizBackGuard;
  A.openQuizGuardModal = openQuizGuardModal;
  A.confirmLeaveQuiz = confirmLeaveQuiz;
  A.confirmRerollQuiz = confirmRerollQuiz;
  A.launchTrackedStandaloneQuiz = launchTrackedStandaloneQuiz;
  A.resumeSavedSession = resumeSavedSession;
  A.resumeFreshStandalone = resumeFreshStandalone;
  A.openCountsConfigModal = openCountsConfigModal;
  A.openSettingsModal = openSettingsModal;
})(window);
