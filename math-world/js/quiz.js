/* =========================================================
   js/quiz.js · 산 던전 순수 연산 퀴즈 팝업 (힌트 없음 · TTS · 대형 키패드)
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

  function getModalRoot() {
    return document.getElementById('world-modal-root');
  }

  function renderVisualHTML(q, typedStr) {
    const v = q.visual || {};
    const shown = typedStr || '';
    if (v.type === 'vertical-calc') {
      return (
        '<div class="vcalc-box">' +
          '<div class="vcalc-op"></div><div class="vcalc-num">' + v.a + '</div>' +
          '<div class="vcalc-op">' + v.op + '</div><div class="vcalc-num">' + v.b + '</div>' +
          '<div class="vcalc-bar"></div>' +
          '<div class="vcalc-ans" id="q-typed-slot">' + (shown || '?') + '</div>' +
        '</div>'
      );
    }
    const rawHtml = v.html || ('<b>' + (q.prompt || '계산해 보세요') + '</b>');
    const filled = rawHtml.replace(
      /<span class="inline-blank[^"]*"><\/span>/g,
      '<span class="inline-blank" id="q-typed-slot">' + (shown || '?') + '</span>'
    );
    return '<div class="quiz-formula">' + filled + '</div>';
  }

  function openQuestionModal(opts) {
    const q = opts.question;
    const stage = opts.stage;
    const rockNo = opts.rockNo;
    const totalRocks = opts.totalRocks;
    const onSolved = opts.onSolved || function () {};
    const onWrong = opts.onWrong || function () {};
    const onCancel = opts.onCancel || function () {};

    let typed = '';
    let firstTry = !opts.alreadyWrong;
    let locked = false;
    let autoReadTimer = null;

    const root = getModalRoot();
    root.innerHTML =
      '<div class="w-backdrop" id="quiz-backdrop">' +
        '<div class="w-modal quiz-modal" role="dialog" aria-modal="true" aria-label="연산 문제">' +
          '<div class="w-modal-head quiz-head">' +
            '<h2 class="w-modal-title">📜 비석 연산 (' + rockNo + ' / ' + totalRocks + ')</h2>' +
            '<button type="button" class="w-close-btn" id="q-close" aria-label="닫기">✕</button>' +
          '</div>' +
          '<div class="w-modal-body">' +
            '<div class="quiz-top-meta">' +
              '<span class="quiz-stage-tag">' + stage.grade + '학년 ' + stage.fullLabel + '</span>' +
              '<button type="button" class="quiz-tts-btn" id="q-tts">🔊 읽어주기</button>' +
            '</div>' +
            '<div class="quiz-card" id="q-card">' +
              '<div class="quiz-prompt">' + (q.prompt || '계산해 보세요.') + '</div>' +
              '<div id="q-visual-wrap">' + renderVisualHTML(q, '') + '</div>' +
            '</div>' +
            '<div class="quiz-feedback" id="q-feedback"></div>' +
            '<div class="keypad-grid" id="q-keypad">' +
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

    const cardEl = document.getElementById('q-card');
    const visWrap = document.getElementById('q-visual-wrap');
    const fbEl = document.getElementById('q-feedback');

    function speakNow(force) {
      if (global.MathBank && global.MathBank.speech && q.speechText) {
        global.MathBank.speech.speak(q.speechText, !!force);
      }
    }

    function cleanup() {
      if (autoReadTimer) {
        clearTimeout(autoReadTimer);
        autoReadTimer = null;
      }
      global.removeEventListener('keydown', onKeyDown);
      if (global.MathBank && global.MathBank.speech) global.MathBank.speech.stop();
    }

    const st = WorldApp.state.get().settings;
    if (st.autoRead && !st.muted) {
      autoReadTimer = setTimeout(function () {
        autoReadTimer = null;
        speakNow(false);
      }, 120);
    }

    document.getElementById('q-tts').addEventListener('click', function () {
      speakNow(true);
    });

    function closeModal() {
      if (locked) return;
      cleanup();
      root.innerHTML = '';
      onCancel();
    }

    document.getElementById('q-close').addEventListener('click', closeModal);

    function refreshTyped() {
      visWrap.innerHTML = renderVisualHTML(q, typed);
    }

    function submitAnswer() {
      if (locked || !typed) return;
      if (String(typed).trim() === String(q.answer).trim()) {
        locked = true;
        if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playCorrect();
        fbEl.className = 'quiz-feedback is-ok';
        fbEl.textContent = '🎉 정답이야! +5 캐쉬!';
        setTimeout(function () {
          cleanup();
          root.innerHTML = '';
          onSolved({ firstTry: firstTry });
        }, 480);
      } else {
        firstTry = false;
        onWrong();
        typed = '';
        refreshTyped();
        if (global.MythRPG && global.MythRPG.audio) global.MythRPG.audio.playGentleWrong();
        fbEl.className = 'quiz-feedback is-bad';
        fbEl.textContent = '앗, 다시 한 번 계산해 보자!';
        cardEl.classList.remove('shake');
        void cardEl.offsetWidth;
        cardEl.classList.add('shake');
      }
    }

    function handleKey(k) {
      if (locked) return;
      if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
      if (k === 'del') {
        typed = typed.slice(0, -1);
        refreshTyped();
      } else if (k === 'ok') {
        submitAnswer();
      } else if (typed.length < 4) {
        typed += k;
        refreshTyped();
      }
    }

    function onKeyDown(e) {
      if (locked) return;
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
        closeModal();
      }
    }

    global.addEventListener('keydown', onKeyDown);

    document.getElementById('q-keypad').addEventListener('click', function (e) {
      const btn = e.target.closest('[data-key]');
      if (!btn || locked) return;
      handleKey(btn.getAttribute('data-key'));
    });
  }

  function openClearSummaryModal(summary, onOpenBox, onReturnHub) {
    const root = getModalRoot();
    let badgeHtml = '';
    if (summary.outcome === 'up') {
      badgeHtml = '<div class="refund-pill">🔥 다음 단계 승급! (' + summary.nextStage.fullLabel + ')<br/>승급 보너스 +' + summary.levelUpBonus + ' 캐쉬!</div>';
    } else if (summary.outcome === 'master') {
      badgeHtml = '<div class="refund-pill">👑 최고 단계 완벽 정복! 보너스 +' + summary.levelUpBonus + ' 캐쉬!</div>';
    } else if (summary.outcome === 'down') {
      badgeHtml = '<div class="refund-pill" style="background:#EFF6FF;border-color:#60A5FA;color:#1D4ED8;">🌱 기초를 탄탄히! 다음엔 ' + summary.nextStage.fullLabel + ' 도전!</div>';
    } else {
      badgeHtml = '<div class="refund-pill" style="background:#ECFDF5;border-color:#34D399;color:#047857;">💪 현재 단계 유지! (13문제 이상 첫 시도 정답 시 승급!)</div>';
    }

    root.innerHTML =
      '<div class="w-backdrop">' +
        '<div class="w-modal" role="dialog" aria-modal="true" aria-label="산 던전 클리어">' +
          '<div class="w-modal-head">' +
            '<h2 class="w-modal-title">⛰️ 산 던전 15문제 올클리어!</h2>' +
          '</div>' +
          '<div class="w-modal-body">' +
            '<div class="result-box">' +
              '<div class="result-big-ico">🏆</div>' +
              '<h3 class="result-headline">' + summary.firstTryCorrect + ' / ' + summary.totalQuestions + ' 문제 첫 시도 정답!</h3>' +
              badgeHtml +
              '<div class="result-stat-grid">' +
                '<div class="result-stat-card"><div class="result-stat-label">총 획득 캐쉬</div><div class="result-stat-val">💰 +' + (summary.earnedCash + (summary.levelUpBonus || 0)) + '</div></div>' +
                '<div class="result-stat-card"><div class="result-stat-label">보상 상자</div><div class="result-stat-val">🎁 +1개</div></div>' +
              '</div>' +
              '<button type="button" class="w-primary-btn" id="res-open-box" style="width:100%;">🎁 보상 상자 바로 열기!</button>' +
              '<button type="button" class="w-primary-btn is-blue" id="res-go-hub" style="width:100%;">🏝️ 메인 섬으로 돌아가기</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.getElementById('res-open-box').addEventListener('click', function () {
      root.innerHTML = '';
      onOpenBox();
    });
    document.getElementById('res-go-hub').addEventListener('click', function () {
      root.innerHTML = '';
      onReturnHub();
    });
  }

  WorldApp.quiz = {
    openQuestionModal: openQuestionModal,
    openClearSummaryModal: openClearSummaryModal
  };
})(window);
