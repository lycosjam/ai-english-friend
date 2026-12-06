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

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function subjectIcon(subj) {
    if (subj === '과학') return '🔬';
    if (subj === '사회') return '🏛️';
    if (subj === '한국역사') return '📜';
    if (subj === '넌센스') return '😄';
    return '🌍';
  }

  function openDesertQuestionModal(opts) {
    const q = opts.question;
    const rockNo = opts.rockNo;
    const totalRocks = opts.totalRocks;
    const onFinished = opts.onFinished || function () {};
    const onCancel = opts.onCancel || function () {};

    let answered = false;
    let wasCorrect = false;
    let hintShown = false;
    let autoReadTimer = null;

    const root = getModalRoot();
    const isOX = q.type === 'ox';

    const choicesHtml = isOX
      ? (
        '<div class="desert-ox-grid" id="dq-choices">' +
          '<button type="button" class="desert-ox-btn is-o" data-ans="O">' +
            '<span class="ox-mark">⭕</span><span class="ox-txt">O (맞아요)</span>' +
          '</button>' +
          '<button type="button" class="desert-ox-btn is-x" data-ans="X">' +
            '<span class="ox-mark">❌</span><span class="ox-txt">X (틀려요)</span>' +
          '</button>' +
        '</div>'
      )
      : (
        '<div class="desert-choices" id="dq-choices">' +
          (q.options || []).map(function (opt, idx) {
            return (
              '<div class="desert-choice-row">' +
                '<button type="button" class="desert-choice-btn" data-ans="' + escHtml(opt) + '">' +
                  '<span class="dc-num">' + (idx + 1) + '</span>' +
                  '<span class="dc-text">' + escHtml(opt) + '</span>' +
                '</button>' +
                '<button type="button" class="desert-opt-tts" data-opt-tts="' + idx + '" aria-label="보기 ' + (idx + 1) + ' 듣기" title="보기 읽어주기">🔊</button>' +
              '</div>'
            );
          }).join('') +
        '</div>'
      );

    root.innerHTML =
      '<div class="w-backdrop" id="desert-quiz-backdrop">' +
        '<div class="w-modal desert-modal" role="dialog" aria-modal="true" aria-label="사막 던전 퀴즈">' +
          '<div class="w-modal-head desert-head">' +
            '<h2 class="w-modal-title">🏜️ 사막 퀴즈 (' + rockNo + ' / ' + totalRocks + ')</h2>' +
            '<button type="button" class="w-close-btn" id="dq-close" aria-label="닫기">✕</button>' +
          '</div>' +
          '<div class="w-modal-body">' +
            '<div class="quiz-top-meta">' +
              '<span class="desert-subject-tag">' + subjectIcon(q.subject) + ' ' + escHtml(q.subject) + ' · ' + (isOX ? 'O/X 퀴즈' : '4지선다') + '</span>' +
              '<button type="button" class="quiz-tts-btn" id="dq-tts">🔊 문제 듣기</button>' +
            '</div>' +
            '<div class="quiz-card desert-q-card" id="dq-card">' +
              '<div class="desert-q-text">' + escHtml(q.question) + '</div>' +
            '</div>' +
            '<div class="desert-hint-area">' +
              '<button type="button" class="desert-hint-btn" id="dq-hint-btn">💡 힌트 보기 (음성 읽기)</button>' +
              '<div class="desert-hint-box is-hidden" id="dq-hint-box" role="button" tabindex="0" title="눌러서 힌트 다시 듣기">' +
                '<div class="dh-head"><span>💡 힌트</span><span class="dh-tts-tag">🔊 다시 듣기</span></div>' +
                '<div class="dh-body">' + escHtml(q.hint || '천천히 생각해서 골라 보자!') + '</div>' +
              '</div>' +
            '</div>' +
            choicesHtml +
            '<div class="quiz-feedback" id="dq-feedback"></div>' +
            '<div class="desert-explain-box is-hidden" id="dq-explain-box">' +
              '<div class="de-head">' +
                '<span>📖 해설</span>' +
                '<button type="button" class="de-tts-btn" id="dq-exp-tts">🔊 해설 듣기</button>' +
              '</div>' +
              '<div class="de-body" id="dq-exp-body"></div>' +
            '</div>' +
            '<button type="button" class="w-primary-btn is-green is-hidden" id="dq-next-btn" style="width:100%;margin-top:8px;">➡️ 다음으로</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    function speakText(text, force) {
      if (global.MathBank && global.MathBank.speech && text) {
        global.MathBank.speech.speak(text, !!force);
      }
    }

    function buildQuestionSpeech() {
      if (isOX) {
        return q.question + ' 맞으면 O, 틀리면 X를 눌러 보세요.';
      }
      const optsRead = (q.options || []).map(function (o, i) {
        return (i + 1) + '번 ' + o;
      }).join(', ');
      return q.question + ' 보기: ' + optsRead;
    }

    function cleanup() {
      if (autoReadTimer) {
        clearTimeout(autoReadTimer);
        autoReadTimer = null;
      }
      if (global.MathBank && global.MathBank.speech) global.MathBank.speech.stop();
    }

    const st = WorldApp.state.get().settings;
    if (st.autoRead && !st.muted) {
      autoReadTimer = setTimeout(function () {
        autoReadTimer = null;
        speakText(buildQuestionSpeech(), false);
      }, 120);
    }

    document.getElementById('dq-tts').addEventListener('click', function () {
      speakText(buildQuestionSpeech(), true);
    });

    const hintBtn = document.getElementById('dq-hint-btn');
    const hintBox = document.getElementById('dq-hint-box');
    function readHint() {
      const hTxt = q.hint || '천천히 생각해서 골라 보자!';
      speakText('힌트예요. ' + hTxt, true);
    }
    hintBtn.addEventListener('click', function () {
      if (!hintShown) {
        hintShown = true;
        hintBtn.classList.add('is-hidden');
        hintBox.classList.remove('is-hidden');
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playHint();
      }
      readHint();
    });
    hintBox.addEventListener('click', readHint);

    document.getElementById('dq-close').addEventListener('click', function () {
      cleanup();
      root.innerHTML = '';
      if (answered) {
        onFinished({ correct: wasCorrect });
      } else {
        onCancel();
      }
    });

    const choicesWrap = document.getElementById('dq-choices');
    const fbEl = document.getElementById('dq-feedback');
    const expBox = document.getElementById('dq-explain-box');
    const expBody = document.getElementById('dq-exp-body');
    const nextBtn = document.getElementById('dq-next-btn');
    const cardEl = document.getElementById('dq-card');

    let expSpeechText = '';

    document.getElementById('dq-exp-tts').addEventListener('click', function () {
      if (expSpeechText) speakText(expSpeechText, true);
    });

    nextBtn.addEventListener('click', function () {
      cleanup();
      root.innerHTML = '';
      onFinished({ correct: wasCorrect });
    });

    choicesWrap.addEventListener('click', function (e) {
      // 개별 보기 읽어주기 버튼
      const optTtsBtn = e.target.closest('[data-opt-tts]');
      if (optTtsBtn) {
        e.stopPropagation();
        const idx = Number(optTtsBtn.getAttribute('data-opt-tts'));
        const txt = (q.options || [])[idx];
        if (txt) speakText((idx + 1) + '번, ' + txt, true);
        return;
      }

      if (answered) return;
      const btn = e.target.closest('[data-ans]');
      if (!btn) return;

      answered = true;
      if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }

      const picked = btn.getAttribute('data-ans');
      wasCorrect = picked === q.answer;

      // 모든 선택지 잠금 + 정답/오답 강조
      choicesWrap.querySelectorAll('[data-ans]').forEach(function (b) {
        b.disabled = true;
        const val = b.getAttribute('data-ans');
        if (val === q.answer) b.classList.add('is-correct');
        else if (b === btn && !wasCorrect) b.classList.add('is-wrong');
      });

      const ansLabel = q.answer === 'O' ? 'O, 맞아요' : q.answer === 'X' ? 'X, 틀려요' : q.answer;
      const expTxt = q.explanation || '';

      if (wasCorrect) {
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playCorrect();
        fbEl.className = 'quiz-feedback is-ok';
        fbEl.textContent = '🎉 정답이야! +5 캐쉬!';
        expSpeechText = '정답이에요! ' + expTxt;
      } else {
        if (global.MythRPG && global.MythRPG.audio) global.MythRPG.audio.playGentleWrong();
        fbEl.className = 'quiz-feedback is-bad';
        fbEl.textContent = '아쉬워요! 정답은 「' + q.answer + '」 이에요.';
        cardEl.classList.remove('shake');
        void cardEl.offsetWidth;
        cardEl.classList.add('shake');
        expSpeechText = '아쉬워요. 정답은 ' + ansLabel + ' 입니다. ' + expTxt;
      }

      expBody.textContent = expTxt || ('정답은 ' + q.answer + '입니다.');
      expBox.classList.remove('is-hidden');
      nextBtn.classList.remove('is-hidden');

      // 해설 자동 음성 읽기 (음소거가 아니면 자동 재생, 수동 버튼은 언제든 강제 재생)
      if (!WorldApp.state.get().settings.muted) {
        setTimeout(function () {
          if (document.getElementById('dq-explain-box')) {
            speakText(expSpeechText, false);
          }
        }, 260);
      }
    });
  }

  function openDesertClearModal(summary, onRetry, onReturnHub) {
    const root = getModalRoot();
    root.innerHTML =
      '<div class="w-backdrop">' +
        '<div class="w-modal" role="dialog" aria-modal="true" aria-label="사막 던전 완료">' +
          '<div class="w-modal-head desert-head">' +
            '<h2 class="w-modal-title">🏜️ 사막 던전 15문제 완료!</h2>' +
          '</div>' +
          '<div class="w-modal-body">' +
            '<div class="result-box">' +
              '<div class="result-big-ico">🐪</div>' +
              '<h3 class="result-headline">' + summary.correctCount + ' / ' + summary.totalQuestions + ' 문제 정답!</h3>' +
              '<div class="result-stat-grid">' +
                '<div class="result-stat-card"><div class="result-stat-label">정답 수</div><div class="result-stat-val">⭕ ' + summary.correctCount + '개</div></div>' +
                '<div class="result-stat-card"><div class="result-stat-label">획득 캐쉬</div><div class="result-stat-val">💰 +' + summary.earnedCash + '</div></div>' +
              '</div>' +
              '<button type="button" class="w-primary-btn" id="dres-retry" style="width:100%;">🏜️ 새 문제로 다시 도전!</button>' +
              '<button type="button" class="w-primary-btn is-blue" id="dres-go-hub" style="width:100%;">🏝️ 메인 섬으로 돌아가기</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.getElementById('dres-retry').addEventListener('click', function () {
      root.innerHTML = '';
      onRetry();
    });
    document.getElementById('dres-go-hub').addEventListener('click', function () {
      root.innerHTML = '';
      onReturnHub();
    });
  }

  WorldApp.quiz = {
    openQuestionModal: openQuestionModal,
    openClearSummaryModal: openClearSummaryModal,
    openDesertQuestionModal: openDesertQuestionModal,
    openDesertClearModal: openDesertClearModal
  };
})(window);
