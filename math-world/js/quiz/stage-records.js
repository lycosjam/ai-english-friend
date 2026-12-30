/* =========================================================
   js/quiz/stage-records.js · 산 던전 단계 선택 · 신기록 게시판 · 타임어택 모달
   - WorldApp._quizParts.stageRecords 등록 (quiz.js 직전 로드)
   - 호출 시점 WorldApp._quizShared 공용 헬퍼 참조
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const parts = (WorldApp._quizParts = WorldApp._quizParts || {});

  function openMountainStageSelectModal(opts) {
    const shared = WorldApp._quizShared || {};
    const getModalRoot = shared.getModalRoot;
    const escHtml = shared.escHtml;
    const renderStarIcons = shared.renderStarIcons;

    const root = getModalRoot();
    const grade = opts.grade === 2 ? 2 : 1;
    const stages = WorldApp.stages.getStages(grade);
    const curIdx = WorldApp.state.get().stageIndex || 0;
    const daily = WorldApp.state.getDailyMountainClears();
    const savedDungeon = opts.savedDungeon || null;
    const onSelectStage = opts.onSelectStage || function () {};
    const onResumeDungeon = opts.onResumeDungeon || function () {};
    const onClose = opts.onClose || function () {};

    const cardsHtml = [];
    for (let i = 0; i < stages.length; i++) {
      const st = stages[i];
      const prog = WorldApp.state.getMountainProgress(grade, i);
      const isCurrent = i === curIdx;
      const recHtml = prog.bestRecordSec != null
        ? '<span class="m-stage-rec">⏱️ ' + prog.bestRecordSec.toFixed(2) + '초</span>'
        : '';
      const bestStarHtml = prog.stars > 0
        ? (renderStarIcons(prog.stars, 5) + ' <span class="m-stage-star-txt">최고 ' + prog.stars + '/5</span>')
        : '<span class="m-stage-star-txt" style="opacity:0.65;">자유 선택 가능</span>';

      cardsHtml.push(
        '<button type="button" class="m-stage-card' + (isCurrent ? ' is-current' : '') + (prog.stars >= 5 ? ' is-mastered' : '') + '" data-stage-idx="' + i + '">' +
          '<div class="m-stage-card-left">' +
            '<div class="m-stage-no">' + st.stageNo + '단계' + (isCurrent ? ' · 현재' : '') + '</div>' +
            '<div class="m-stage-name">' + escHtml(st.name) + ' <span class="m-stage-style">' + escHtml(st.styleLabel) + '</span></div>' +
            '<div class="m-stage-meta">' + bestStarHtml + recHtml + '</div>' +
          '</div>' +
          '<div class="m-stage-go">등반 ▶</div>' +
        '</button>'
      );
    }

    const resumeHtml = (savedDungeon && savedDungeon.grade === grade && Array.isArray(savedDungeon.questions) && savedDungeon.questions.length > 0)
      ? '<button type="button" class="w-primary-btn is-green" id="m-resume-btn" style="width:100%;margin-bottom:10px;">▶ 진행 중인 산 던전 이어하기 (' + Object.keys(savedDungeon.solvedMap || {}).length + '/' + savedDungeon.questions.length + ')</button>'
      : '';

    const peakText = daily.count < 3
      ? '🎁 오늘 보상 상자 ' + daily.count + ' / 3회 (완주 시 상자 지급 · 만점 2개!)'
      : '⚡ 오늘 상자 보상 3회 완료 (' + daily.count + '회차 진행 · 별과 캐쉬는 계속 지급!)';

    root.innerHTML =
      '<div class="w-backdrop">' +
        '<div class="w-modal m-select-modal" role="dialog" aria-modal="true" aria-label="산 던전 단계 선택">' +
          '<div class="w-modal-head">' +
            '<h2 class="w-modal-title">⛰️ 산 던전 · ' + grade + '학년 연산 단계 (' + stages.length + '단계)</h2>' +
            '<button type="button" class="w-modal-close" id="m-sel-close">✕</button>' +
          '</div>' +
          '<div class="w-modal-body m-select-body">' +
            '<div class="m-peak-banner ' + (daily.count < 3 ? 'is-ok' : 'is-warn') + '">' + peakText + '</div>' +
            resumeHtml +
            '<div class="m-stage-list" id="m-stage-list">' + cardsHtml.join('') + '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.getElementById('m-sel-close').addEventListener('click', function () {
      root.innerHTML = '';
      onClose();
    });

    const resumeBtn = document.getElementById('m-resume-btn');
    if (resumeBtn) {
      resumeBtn.addEventListener('click', function () {
        root.innerHTML = '';
        onResumeDungeon();
      });
    }

    const listEl = document.getElementById('m-stage-list');
    listEl.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-stage-idx]');
      if (!btn) return;
      const idx = Number(btn.getAttribute('data-stage-idx'));
      root.innerHTML = '';
      onSelectStage(idx);
    });

    const curBtn = listEl.querySelector('.m-stage-card.is-current');
    if (curBtn && curBtn.scrollIntoView) {
      setTimeout(function () { curBtn.scrollIntoView({ block: 'center', behavior: 'instant' }); }, 20);
    }
  }

  function openRecordBoardModal(opts) {
    const shared = WorldApp._quizShared || {};
    const getModalRoot = shared.getModalRoot;
    const escHtml = shared.escHtml;

    const root = getModalRoot();
    let boardGrade = opts.grade === 2 ? 2 : 1;
    const onChallenge = opts.onChallenge || function () {};
    const onClose = opts.onClose || function () {};

    function drawBoard() {
      const stages = WorldApp.stages.getStages(boardGrade);
      const rowsHtml = stages.map(function (st, i) {
        const prog = WorldApp.state.getMountainProgress(boardGrade, i);
        const recBadge = prog.bestRecordSec != null
          ? '<span class="ta-rec-badge has-rec">⏱️ ' + prog.bestRecordSec.toFixed(2) + '초</span>'
          : '<span class="ta-rec-badge no-rec">기록 없음</span>';

        return (
          '<button type="button" class="m-stage-card ta-board-row" data-ta-idx="' + i + '">' +
            '<div class="m-stage-card-left">' +
              '<div class="m-stage-no">' + st.stageNo + '단계' + (prog.stars >= 5 ? ' 👑' : '') + '</div>' +
              '<div class="m-stage-name">' + escHtml(st.name) + ' <span class="m-stage-style">' + escHtml(st.styleLabel) + '</span></div>' +
              '<div class="m-stage-meta">' + recBadge + '</div>' +
            '</div>' +
            '<div class="m-stage-go is-gold">⚡ 도전</div>' +
          '</button>'
        );
      });

      root.innerHTML =
        '<div class="w-backdrop">' +
          '<div class="w-modal m-select-modal" role="dialog" aria-modal="true" aria-label="신기록 도전 게시판">' +
            '<div class="w-modal-head ta-board-head">' +
              '<h2 class="w-modal-title">🏆 신기록 도전 게시판 · ' + boardGrade + '학년 (' + stages.length + '단계)</h2>' +
              '<button type="button" class="w-modal-close" id="ta-board-close">✕</button>' +
            '</div>' +
            '<div class="w-modal-body m-select-body">' +
              '<div class="grade-switch-row" style="margin-bottom:8px;">' +
                '<button type="button" class="grade-choice-btn' + (boardGrade === 1 ? ' active' : '') + '" data-ta-grade="1">1학년 전체 (33단계)</button>' +
                '<button type="button" class="grade-choice-btn' + (boardGrade === 2 ? ' active' : '') + '" data-ta-grade="2">2학년 전체 (54단계)</button>' +
              '</div>' +
              '<div class="ta-rules-box">' +
                '<b>⚡ 3문제 타임어택 규칙 (3/3 전부 정답 시 인정!)</b><br/>' +
                '🥉 최초 기록 +30캐쉬 · 👑 신기록 경신 +100캐쉬 &amp; 상자 1개 · 🔥 1초 이내 아까운 실패 +15캐쉬' +
              '</div>' +
              '<div class="m-stage-list" id="ta-board-list">' + rowsHtml.join('') + '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      document.getElementById('ta-board-close').addEventListener('click', function () {
        root.innerHTML = '';
        onClose();
      });

      root.querySelectorAll('[data-ta-grade]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const nextG = Number(btn.getAttribute('data-ta-grade'));
          if (nextG !== boardGrade) {
            boardGrade = nextG;
            drawBoard();
          }
        });
      });

      document.getElementById('ta-board-list').addEventListener('click', function (e) {
        const btn = e.target.closest('[data-ta-idx]');
        if (!btn) return;
        const idx = Number(btn.getAttribute('data-ta-idx'));
        root.innerHTML = '';
        onChallenge(idx, boardGrade);
      });
    }

    drawBoard();
  }

  function openTimeAttackModal(opts) {
    const shared = WorldApp._quizShared || {};
    const getModalRoot = shared.getModalRoot;
    const escHtml = shared.escHtml;
    const renderVisualHTML = shared.renderVisualHTML;

    const root = getModalRoot();
    const grade = opts.grade === 2 ? 2 : 1;
    const stageIndex = opts.stageIndex || 0;
    const onFinished = opts.onFinished || function () {};
    const onBackToBoard = opts.onBackToBoard || function () {};
    const onClose = opts.onClose || function () {};

    const gen = WorldApp.stages.generateDungeonQuestions(grade, stageIndex, 3);
    const stage = gen.stage;
    const questions = gen.questions;
    const prog = WorldApp.state.getMountainProgress(grade, stageIndex);

    let qIdx = 0;
    let typed = '';
    let locked = false;
    let finished = false;
    let startTime = performance.now();
    let rafId = null;
    const taRecords = [];

    function stopTimer() {
      if (rafId != null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function getElapsedSec() {
      return Math.max(0.01, (performance.now() - startTime) / 1000);
    }

    function tickTimer() {
      if (finished) return;
      const el = document.getElementById('ta-timer-val');
      if (el) el.textContent = getElapsedSec().toFixed(2) + '초';
      rafId = requestAnimationFrame(tickTimer);
    }

    function cleanup() {
      finished = true;
      stopTimer();
      global.removeEventListener('keydown', onKeyDown);
    }

    function showResult(res) {
      cleanup();
      let ico = '⏱️';
      let headline = '완주 완료! (' + res.elapsedSec.toFixed(2) + '초)';
      let subHtml = '';

      if (res.resultType === 'fail') {
        ico = '❌';
        headline = '아쉽다! 오답으로 기록 무효!';
        subHtml = '<div class="refund-pill" style="background:#FEF2F2;border-color:#F87171;color:#B91C1C;">3문제를 모두 한 번에 맞혀야 기록이 인정돼! 다시 도전해 보자!</div>';
      } else if (res.resultType === 'first') {
        ico = '🥉';
        headline = '최초 기록 수립! ' + res.elapsedSec.toFixed(2) + '초';
        subHtml = '<div class="refund-pill">🥉 첫 타임어택 기록 등록! 보너스 +30 캐쉬!</div>';
        if (global.MathBank && global.MathBank.sound) {
          global.MathBank.sound.playVictory();
          global.MathBank.sound.burstConfetti(26);
        }
      } else if (res.resultType === 'record') {
        ico = '👑';
        headline = '신기록 경신! ' + res.elapsedSec.toFixed(2) + '초';
        subHtml = '<div class="refund-pill is-master">👑 이전 기록(' + res.prevBest.toFixed(2) + '초)보다 ' + res.diffSec.toFixed(2) + '초 단축!<br/>+100 캐쉬 · 보물상자 +1개!</div>';
        if (global.MathBank && global.MathBank.sound) {
          global.MathBank.sound.playVictory();
          global.MathBank.sound.burstConfetti(42);
        }
      } else if (res.resultType === 'close') {
        ico = '🔥';
        headline = '아까운 실패! ' + res.elapsedSec.toFixed(2) + '초';
        subHtml = '<div class="refund-pill" style="background:#FFF7ED;border-color:#FB923C;color:#C2410C;">🔥 최고 기록(' + res.prevBest.toFixed(2) + '초)과 단 ' + res.diffSec.toFixed(2) + '초 차이!<br/>격려 보너스 +15 캐쉬!</div>';
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playCorrect();
      } else {
        ico = '⏱️';
        headline = '완주! ' + res.elapsedSec.toFixed(2) + '초';
        subHtml = '<div class="refund-pill" style="background:#F1F5F9;border-color:#94A3B8;color:#334155;">현재 최고 기록: ' + res.bestRecordSec.toFixed(2) + '초 (조금 더 빠르게 도전해 보자!)</div>';
      }

      if (WorldApp.bankBridge && WorldApp.bankBridge.reportTimeAttack) {
        WorldApp.bankBridge.reportTimeAttack(grade, stage, taRecords);
      }
      onFinished(res);

      root.innerHTML =
        '<div class="w-backdrop">' +
          '<div class="w-modal" role="dialog" aria-modal="true" aria-label="타임어택 결과">' +
            '<div class="w-modal-head ta-board-head">' +
              '<h2 class="w-modal-title">🏆 타임어택 결과 · ' + escHtml(stage.shortLabel) + '</h2>' +
            '</div>' +
            '<div class="w-modal-body">' +
              '<div class="result-box">' +
                '<div class="result-big-ico">' + ico + '</div>' +
                '<h3 class="result-headline">' + headline + '</h3>' +
                subHtml +
                '<div class="result-stat-grid">' +
                  '<div class="result-stat-card"><div class="result-stat-label">최고 기록</div><div class="result-stat-val">⏱️ ' + (res.bestRecordSec != null ? res.bestRecordSec.toFixed(2) + '초' : '-') + '</div></div>' +
                  '<div class="result-stat-card"><div class="result-stat-label">획득 보상</div><div class="result-stat-val">💰 +' + res.cashGain + (res.boxGain > 0 ? ' · 🎁 +' + res.boxGain : '') + '</div></div>' +
                '</div>' +
                '<button type="button" class="w-primary-btn" id="ta-res-retry" style="width:100%;">🔁 같은 단계 다시 도전!</button>' +
                '<button type="button" class="w-primary-btn is-green" id="ta-res-board" style="width:100%;">📋 신기록 게시판으로</button>' +
                '<button type="button" class="w-primary-btn is-blue" id="ta-res-close" style="width:100%;">🏝️ 메인 섬으로 돌아가기</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      document.getElementById('ta-res-retry').addEventListener('click', function () {
        root.innerHTML = '';
        openTimeAttackModal(opts);
      });
      document.getElementById('ta-res-board').addEventListener('click', function () {
        root.innerHTML = '';
        onBackToBoard();
      });
      document.getElementById('ta-res-close').addEventListener('click', function () {
        root.innerHTML = '';
        onClose();
      });
    }

    function renderQuestion() {
      const q = questions[qIdx];
      typed = '';
      const bestTxt = prog.bestRecordSec != null ? ('최고 ' + prog.bestRecordSec.toFixed(2) + '초') : '첫 기록 도전';

      root.innerHTML =
        '<div class="w-backdrop">' +
          '<div class="w-modal quiz-modal" role="dialog" aria-modal="true" aria-label="신기록 타임어택">' +
            '<div class="w-modal-head quiz-head ta-board-head">' +
              '<h2 class="w-modal-title">⚡ 타임어택 (' + (qIdx + 1) + ' / ' + questions.length + ')</h2>' +
              '<button type="button" class="w-close-btn" id="ta-close-btn" aria-label="닫기">✕</button>' +
            '</div>' +
            '<div class="w-modal-body">' +
              '<div class="ta-timer-bar">' +
                '<span class="ta-timer-live">⏱️ <b id="ta-timer-val">' + getElapsedSec().toFixed(2) + '초</b></span>' +
                '<span class="ta-timer-best">' + escHtml(bestTxt) + '</span>' +
              '</div>' +
              '<div class="quiz-top-meta">' +
                '<span class="quiz-stage-tag">' + grade + '학년 ' + escHtml(stage.shortLabel) + '</span>' +
              '</div>' +
              '<div class="quiz-card" id="ta-card">' +
                '<div class="quiz-prompt">' + (q.prompt || '계산해 보세요.') + '</div>' +
                '<div id="ta-visual-wrap">' + renderVisualHTML(q, typed) + '</div>' +
              '</div>' +
              '<div class="quiz-feedback" id="ta-feedback"></div>' +
              '<div class="keypad-grid" id="ta-keypad">' +
                ['1','2','3','4','5','6','7','8','9'].map(function (n) {
                  return '<button type="button" class="kp-btn" data-key="' + n + '">' + n + '</button>';
                }).join('') +
                '<button type="button" class="kp-btn kp-del" data-key="del">⌫ 지움</button>' +
                '<button type="button" class="kp-btn" data-key="0">0</button>' +
                '<button type="button" class="kp-btn kp-submit" data-key="ok">정답!</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      document.getElementById('ta-close-btn').addEventListener('click', function () {
        cleanup();
        root.innerHTML = '';
        onBackToBoard();
      });

      document.getElementById('ta-keypad').addEventListener('click', function (e) {
        const btn = e.target.closest('[data-key]');
        if (!btn || locked || finished) return;
        handleKey(btn.getAttribute('data-key'));
      });
    }

    function updateDisplay() {
      const visWrap = document.getElementById('ta-visual-wrap');
      const q = questions[qIdx];
      if (!visWrap || !q) return;
      visWrap.innerHTML = renderVisualHTML(q, typed);
    }

    function handleKey(k) {
      if (locked || finished) return;
      if (k === 'del') {
        typed = typed.slice(0, -1);
        updateDisplay();
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
        return;
      }
      if (k === 'ok') {
        if (typed === '') return;
        locked = true;
        const q = questions[qIdx];
        const ok = String(Number(typed)) === String(Number(q.answer)) || typed === String(q.answer).trim();
        if (ok) {
          taRecords.push({ q: q, correct: true });
          if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playCorrect();
          qIdx += 1;
          if (qIdx >= questions.length) {
            const elapsed = getElapsedSec();
            const res = WorldApp.state.applyTimeAttackResult(grade, stageIndex, elapsed, true);
            showResult(res);
          } else {
            locked = false;
            renderQuestion();
          }
        } else {
          taRecords.push({ q: q, correct: false });
          if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playWrong();
          const elapsed = getElapsedSec();
          const res = WorldApp.state.applyTimeAttackResult(grade, stageIndex, elapsed, false);
          showResult(res);
        }
        return;
      }
      if (/^\d$/.test(k) && typed.length < 5) {
        typed += k;
        updateDisplay();
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
      }
    }

    function onKeyDown(e) {
      if (locked || finished) return;
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleKey(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleKey('del');
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleKey('ok');
      } else if (e.key === 'Escape') {
        e.preventDefault();
        cleanup();
        root.innerHTML = '';
        onBackToBoard();
      }
    }

    global.addEventListener('keydown', onKeyDown);
    startTime = performance.now();
    renderQuestion();
    tickTimer();
  }

  parts.stageRecords = {
    openMountainStageSelectModal: openMountainStageSelectModal,
    openRecordBoardModal: openRecordBoardModal,
    openTimeAttackModal: openTimeAttackModal
  };
})(window);
