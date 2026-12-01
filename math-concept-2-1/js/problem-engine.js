/* =========================================================
   js/problem-engine.js · 2단계(개념 확인) · 3단계(응용 문제 + 3단계 힌트) 엔진
   ========================================================= */
(function (global) {
  'use strict';
  const MathApp = (global.MathApp = global.MathApp || {});

  // [TEMP_REVIEW_NAV] 문제 검수용 임시 이전/다음 버튼 (검수 완료 후 false로 변경하거나 관련 블록 제거)
  const ENABLE_TEMP_NEXT_BTN = true;

  function mountQuiz(container, opts) {
    const questions = opts.questions || [];
    const mode = opts.mode || 'check'; // 'check' | 'apply' | 'wrong'
    const lessonId = opts.lessonId || '';
    const lessonTitle = opts.lessonTitle || '';
    const onComplete = opts.onComplete || function () {};

    if (!questions.length) {
      container.innerHTML = '<div class="empty-card">풀 문제가 아직 없어요!</div>';
      return;
    }

    let idx = 0;
    let correctCount = 0;
    let firstTryWrong = false;
    let hintLevel = 0;
    let solved = false;
    let typed = '';
    let multiPicked = [];
    let cardPicked = [];

    function resetQuestionState() {
      firstTryWrong = false;
      hintLevel = 0;
      solved = false;
      typed = '';
      multiPicked = [];
      cardPicked = [];
    }

    function submitAnswer(userVal, q) {
      if (solved) return;
      let isOk = false;
      if (q.type === 'multi') {
        const expected = q.answer.slice().sort().join(',');
        const actual = (userVal || []).slice().sort().join(',');
        isOk = expected === actual;
      } else {
        isOk = String(userVal).trim() === String(q.answer).trim();
      }

      if (isOk) {
        solved = true;
        if (!firstTryWrong) correctCount++;
        MathApp.sound.playCorrect();
        MathApp.sound.burstConfetti(16);
        MathApp.state.recordAnswer(true);
        if (mode === 'wrong' && q.qid) {
          MathApp.state.removeWrongNote(q.qid);
        }
        MathApp.speech.speak('정답이에요! ' + (q.explanation || ''));
        render();
      } else {
        firstTryWrong = true;
        MathApp.sound.playWrong();
        MathApp.state.recordAnswer(false, {
          qid: q.qid,
          lessonId: lessonId,
          lessonTitle: lessonTitle,
          stage: mode,
          question: q
        });
        const fb = container.querySelector('#q-feedback');
        if (fb) {
          fb.className = 'q-feedback wrong';
          fb.innerHTML =
            '<div class="fb-row">' +
              MathApp.mascots.teacherBuddySVG('think') +
              '<div>' +
                '<div class="fb-title">아쉬워요! 다시 한 번 생각해 볼까요?</div>' +
                '<div class="fb-desc">' +
                  (q.hints && q.hints[0] ? '💡 힌트: ' + q.hints[0] : (q.explanation || '그림을 차근차근 다시 살펴보세요!')) +
                '</div>' +
              '</div>' +
            '</div>' +
            (q.feedbackVisual ? '<div class="fb-vis">' + MathApp.labs.renderVisual(q.feedbackVisual) + '</div>' : '');
        }
        MathApp.speech.speak('아쉬워요. 다시 한 번 생각해 볼까요?');
        if (q.type === 'keypad') {
          typed = '';
          const disp = container.querySelector('#kp-display');
          if (disp) disp.textContent = '___';
        }
      }
    }

    function renderSummary() {
      const pct = Math.round((correctCount / questions.length) * 100);
      MathApp.sound.playVictory();
      MathApp.sound.burstConfetti(32);
      const isNew = (mode === 'check' || mode === 'apply') && lessonId
        ? MathApp.state.markStepComplete(lessonId, mode, pct)
        : false;

      const starsText = mode === 'apply' ? '⭐ +3 별 획득!' : mode === 'check' ? '⭐ +2 별 획득!' : '✨ 오답 정복 완료!';
      container.innerHTML =
        '<div class="summary-card">' +
          '<div class="summary-trophy">' + (pct === 100 ? '🏆' : '🎉') + '</div>' +
          '<h2>' + (mode === 'check' ? '개념 확인 완료!' : mode === 'apply' ? '응용 문제 정복!' : '오답 복습 완료!') + '</h2>' +
          '<p class="summary-sub">총 <b>' + questions.length + '문제</b> 중 <b>' + correctCount + '문제</b>를 첫 번에 맞혔어요! (' + pct + '%)</p>' +
          (isNew ? '<div class="summary-star-pill">' + starsText + '</div>' : '<div class="summary-star-pill soft">👏 복습까지 완벽해요!</div>') +
          '<div class="summary-actions">' +
            '<button class="btn btn-soft" id="sum-retry">↺ 다시 풀기</button>' +
            '<button class="btn btn-primary" id="sum-next">' + (opts.nextLabel || '다음 단계로 가기 ➜') + '</button>' +
          '</div>' +
        '</div>';

      container.querySelector('#sum-retry').addEventListener('click', function () {
        MathApp.sound.playTap();
        idx = 0; correctCount = 0; resetQuestionState(); render();
      });
      container.querySelector('#sum-next').addEventListener('click', function () {
        MathApp.sound.playTap();
        onComplete({ pct: pct, correctCount: correctCount, total: questions.length });
      });
    }

    function render() {
      if (idx >= questions.length) {
        renderSummary();
        return;
      }
      const q = questions[idx];
      const dots = questions.map(function (_, i) {
        return '<span class="q-dot' + (i < idx ? ' done' : i === idx ? ' cur' : '') + '"></span>';
      }).join('');

      let inputHTML = '';
      if (q.type === 'choice') {
        inputHTML =
          '<div class="choice-grid ' + ((q.choices || []).length <= 3 ? 'cols-3' : 'cols-2') + '">' +
            (q.choices || []).map(function (c, i) {
              const isRight = solved && String(c) === String(q.answer);
              return '<button class="choice-btn' + (isRight ? ' correct' : '') + '" data-choice="' + i + '" ' + (solved ? 'disabled' : '') + '>' + c + '</button>';
            }).join('') +
          '</div>';
      } else if (q.type === 'ox') {
        inputHTML =
          '<div class="choice-grid cols-2">' +
            '<button class="choice-btn ox-o' + (solved && q.answer === 'O' ? ' correct' : '') + '" data-ox="O" ' + (solved ? 'disabled' : '') + '>⭕ 맞아요 (O)</button>' +
            '<button class="choice-btn ox-x' + (solved && q.answer === 'X' ? ' correct' : '') + '" data-ox="X" ' + (solved ? 'disabled' : '') + '>❌ 아니에요 (X)</button>' +
          '</div>';
      } else if (q.type === 'keypad') {
        inputHTML =
          '<div class="kp-wrap">' +
            '<div class="kp-display-box">정답: <span id="kp-display">' + (solved ? q.answer : (typed || '___')) + '</span></div>' +
            '<div class="kp-grid">' +
              ['1','2','3','4','5','6','7','8','9','⌫','0','확인'].map(function (k) {
                const cls = k === '확인' ? 'kp-key ok' : k === '⌫' ? 'kp-key del' : 'kp-key';
                return '<button class="' + cls + '" data-kp="' + k + '" ' + (solved ? 'disabled' : '') + '>' + k + '</button>';
              }).join('') +
            '</div>' +
          '</div>';
      } else if (q.type === 'multi') {
        inputHTML =
          '<div class="multi-wrap">' +
            '<div class="multi-grid">' +
              (q.options || []).map(function (opt) {
                const on = solved ? q.answer.indexOf(opt) !== -1 : multiPicked.indexOf(opt) !== -1;
                return '<button class="multi-btn' + (on ? ' active' : '') + (solved && on ? ' correct' : '') + '" data-mopt="' + opt + '" ' + (solved ? 'disabled' : '') + '>' + opt + '</button>';
              }).join('') +
            '</div>' +
            '<button class="btn btn-primary btn-block" id="multi-submit" ' + (solved || !multiPicked.length ? 'disabled' : '') + '>✓ 고른 숫자 확인하기 (' + multiPicked.length + '개 선택)</button>' +
          '</div>';
      } else if (q.type === 'card-build') {
        const slots = [0, 1, 2].map(function (sIdx) {
          const val = solved ? String(q.answer)[sIdx] : (cardPicked[sIdx] !== undefined ? q.cards[cardPicked[sIdx]] : '');
          const labels = ['백의 자리', '십의 자리', '일의 자리'];
          const clss = ['h', 't', 'o'];
          return '<div class="cb-slot ' + clss[sIdx] + (val ? ' filled' : '') + '" data-slot="' + sIdx + '"><small>' + labels[sIdx] + '</small><b>' + (val || '?') + '</b></div>';
        }).join('');
        const cards = (q.cards || []).map(function (c, cIdx) {
          const used = solved || cardPicked.indexOf(cIdx) !== -1;
          return '<button class="cb-card' + (used ? ' used' : '') + '" data-cidx="' + cIdx + '" ' + (used ? 'disabled' : '') + '>' + c + '</button>';
        }).join('');
        inputHTML =
          '<div class="cb-wrap">' +
            '<div class="cb-slots">' + slots + '</div>' +
            '<div class="cb-deck">' + cards + '</div>' +
            '<div class="lab-controls">' +
              '<button class="btn btn-soft" id="cb-clear" ' + (solved || !cardPicked.length ? 'disabled' : '') + '>↺ 카드 다시 놓기</button>' +
              '<button class="btn btn-primary" id="cb-submit" ' + (solved || cardPicked.length < 3 ? 'disabled' : '') + '>✓ 만든 수 확인!</button>' +
            '</div>' +
          '</div>';
      }

      const hints = q.hints || [];
      const hintAreaHTML = (hints.length > 0 && !solved)
        ? '<div class="hint-ladder">' +
            (hintLevel > 0
              ? '<div class="hint-bubbles">' +
                  hints.slice(0, hintLevel).map(function (h, i) {
                    return '<div class="hint-item"><b>💡 힌트 ' + (i + 1) + ':</b> ' + h + '</div>';
                  }).join('') +
                '</div>'
              : '') +
            (hintLevel < hints.length
              ? '<button class="btn btn-gold btn-sm" id="btn-hint">💡 ' + (hintLevel === 0 ? '힌트 1 보기 (막힐 때 눌러요!)' : '힌트 ' + (hintLevel + 1) + ' 더 보기') + '</button>'
              : '') +
          '</div>'
        : '';

      const solvedFeedbackHTML = solved
        ? '<div class="q-feedback correct">' +
            '<div class="fb-row">' +
              MathApp.mascots.teacherBuddySVG('happy') +
              '<div>' +
                '<div class="fb-title">🎉 정답이에요!</div>' +
                '<div class="fb-desc">' + (q.explanation || '') + '</div>' +
              '</div>' +
            '</div>' +
            '<button class="btn btn-success btn-block" id="btn-next-q">' + (idx < questions.length - 1 ? '다음 문제 ➜' : '결과 보기 🏆') + '</button>' +
          '</div>'
        : '<div id="q-feedback"></div>';

      // [TEMP_REVIEW_NAV] 검수용 임시 이전/다음 버튼 바
      const tempNavHTML = ENABLE_TEMP_NEXT_BTN
        ? '<div class="temp-review-nav">' +
            '<button class="temp-nav-btn" id="temp-prev-q" ' + (idx === 0 ? 'disabled' : '') + '>◀ 이전</button>' +
            '<span class="temp-nav-tag">임시 검수</span>' +
            '<button class="temp-nav-btn primary" id="temp-next-q">' + (idx < questions.length - 1 ? '다음 ▶' : '다음 단계 ▶') + '</button>' +
          '</div>'
        : '';

      const isSplitType = q.type === 'keypad';
      container.innerHTML =
        '<div class="quiz-card">' +
          '<div class="quiz-top">' +
            '<div class="q-dots">' + dots + '</div>' +
            '<div class="q-meta">' +
              (q.source ? '<span class="q-source">' + q.source + '</span>' : '') +
              '<span class="q-count">' + (idx + 1) + ' / ' + questions.length + '</span>' +
            '</div>' +
          '</div>' +
          tempNavHTML +
          '<div class="q-body' + (isSplitType ? ' has-keypad' : '') + '">' +
            '<div class="q-stem">' +
              '<div class="q-prompt-row">' +
                '<div class="q-prompt">' + q.prompt + '</div>' +
                '<button class="mini-speak-btn" id="q-speak" title="문제 읽어주기">🔊</button>' +
              '</div>' +
              (q.visual ? '<div class="q-visual" id="q-visual"><div class="q-vis-inner" id="q-vis-inner">' + MathApp.labs.renderVisual(q.visual) + '</div></div>' : '') +
              hintAreaHTML +
            '</div>' +
            '<div class="q-answer-col">' +
              '<div class="q-input-area">' + inputHTML + '</div>' +
            '</div>' +
          '</div>' +
          solvedFeedbackHTML +
        '</div>';

      // Auto-scale problem visual to fill available .q-visual area cleanly
      const fitQuizVisual = function () {
        const box = container.querySelector('#q-visual');
        const inner = container.querySelector('#q-vis-inner');
        if (!box || !inner) return;
        inner.style.transform = 'none';
        const availW = Math.max(120, box.clientWidth - 20);
        const availH = Math.max(100, box.clientHeight - 18);
        const natW = Math.max(1, inner.scrollWidth);
        const natH = Math.max(1, inner.scrollHeight);
        const scale = Math.max(0.74, Math.min(1.5, Math.min(availW / natW, availH / natH)));
        inner.style.transform = 'scale(' + scale.toFixed(3) + ')';
      };
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(fitQuizVisual);
      } else {
        fitQuizVisual();
      }

      if (ENABLE_TEMP_NEXT_BTN) {
        const tempPrev = container.querySelector('#temp-prev-q');
        if (tempPrev) {
          tempPrev.addEventListener('click', function () {
            if (idx <= 0) return;
            MathApp.sound.playTap();
            idx--;
            resetQuestionState();
            render();
          });
        }
        const tempNext = container.querySelector('#temp-next-q');
        if (tempNext) {
          tempNext.addEventListener('click', function () {
            MathApp.sound.playTap();
            if (idx < questions.length - 1) {
              idx++;
              resetQuestionState();
              render();
            } else {
              onComplete({ pct: 0, correctCount: correctCount, total: questions.length, skipped: true });
            }
          });
        }
      }

      container.querySelector('#q-speak').addEventListener('click', function () {
        MathApp.speech.speak(q.prompt, true);
      });

      const hintBtn = container.querySelector('#btn-hint');
      if (hintBtn) {
        hintBtn.addEventListener('click', function () {
          hintLevel = Math.min(hints.length, hintLevel + 1);
          MathApp.sound.playHint();
          MathApp.speech.speak(hints[hintLevel - 1]);
          render();
        });
      }

      if (q.type === 'choice') {
        container.querySelectorAll('[data-choice]').forEach(function (b) {
          b.addEventListener('click', function () {
            const c = q.choices[Number(b.getAttribute('data-choice'))];
            submitAnswer(c, q);
          });
        });
      } else if (q.type === 'ox') {
        container.querySelectorAll('[data-ox]').forEach(function (b) {
          b.addEventListener('click', function () { submitAnswer(b.getAttribute('data-ox'), q); });
        });
      } else if (q.type === 'keypad') {
        container.querySelectorAll('[data-kp]').forEach(function (b) {
          b.addEventListener('click', function () {
            const k = b.getAttribute('data-kp');
            if (k === '⌫') {
              MathApp.sound.playTap();
              typed = typed.slice(0, -1);
            } else if (k === '확인') {
              if (!typed) return;
              submitAnswer(typed, q);
              return;
            } else if (typed.length < 4) {
              MathApp.sound.playDigitPop(k);
              typed += k;
            }
            const disp = container.querySelector('#kp-display');
            if (disp) disp.textContent = typed || '___';
          });
        });
      } else if (q.type === 'multi') {
        container.querySelectorAll('[data-mopt]').forEach(function (b) {
          b.addEventListener('click', function () {
            const val = b.getAttribute('data-mopt');
            MathApp.sound.playDigitPop(val);
            const i = multiPicked.indexOf(val);
            if (i === -1) multiPicked.push(val);
            else multiPicked.splice(i, 1);
            render();
          });
        });
        const mSub = container.querySelector('#multi-submit');
        if (mSub) mSub.addEventListener('click', function () { submitAnswer(multiPicked, q); });
      } else if (q.type === 'card-build') {
        container.querySelectorAll('[data-cidx]').forEach(function (b) {
          b.addEventListener('click', function () {
            if (cardPicked.length >= 3) return;
            const ci = Number(b.getAttribute('data-cidx'));
            MathApp.sound.playDigitPop(q.cards[ci]);
            cardPicked.push(ci);
            render();
          });
        });
        const cClr = container.querySelector('#cb-clear');
        if (cClr) cClr.addEventListener('click', function () { MathApp.sound.playTap(); cardPicked = []; render(); });
        const cSub = container.querySelector('#cb-submit');
        if (cSub) cSub.addEventListener('click', function () {
          const built = cardPicked.map(function (ci) { return q.cards[ci]; }).join('');
          submitAnswer(built, q);
        });
      }

      const nextQ = container.querySelector('#btn-next-q');
      if (nextQ) {
        nextQ.addEventListener('click', function () {
          MathApp.sound.playTap();
          idx++;
          resetQuestionState();
          render();
        });
      }
    }

    render();
  }

  MathApp.quiz = {
    mountQuiz: mountQuiz
  };
})(window);
