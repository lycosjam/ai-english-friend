/* =========================================================
   js/quiz-ui.js · 인앱 풀이 엔진 (2D 플랫 UI · 3단계 힌트 사다리 · TTS 읽어주기)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  function buddySVG(mood) {
    const eye = mood === 'happy'
      ? '<path d="M24 30 Q27 26 30 30 M42 30 Q45 26 48 30" fill="none" stroke="#1E293B" stroke-width="2.6" stroke-linecap="round"/>'
      : '<circle cx="27" cy="29" r="2.6" fill="#1E293B"/><circle cx="45" cy="29" r="2.6" fill="#1E293B"/>';
    const mouth = mood === 'happy'
      ? '<path d="M29 39 Q36 46 43 39" fill="none" stroke="#1E293B" stroke-width="2.6" stroke-linecap="round"/>'
      : '<path d="M32 41 Q36 38 40 41" fill="none" stroke="#1E293B" stroke-width="2.4" stroke-linecap="round"/>';
    const bg = mood === 'happy' ? '#FEF08A' : '#E0F2FE';
    return (
      '<svg class="buddy-svg" viewBox="0 0 72 72" aria-hidden="true">' +
        '<circle cx="36" cy="36" r="32" fill="' + bg + '" stroke="#1E293B" stroke-width="3"/>' +
        '<circle cx="17" cy="18" r="9" fill="#FDBA74" stroke="#1E293B" stroke-width="3"/>' +
        '<circle cx="55" cy="18" r="9" fill="#FDBA74" stroke="#1E293B" stroke-width="3"/>' +
        '<circle cx="36" cy="37" r="21" fill="#FED7AA" stroke="#1E293B" stroke-width="2.8"/>' +
        eye + mouth +
        '<circle cx="23" cy="36" r="3" fill="#FDA4AF" opacity="0.65"/>' +
        '<circle cx="49" cy="36" r="3" fill="#FDA4AF" opacity="0.65"/>' +
      '</svg>'
    );
  }

  let activeKeyHandler = null;
  let activeAutoTimer = null;
  let activeQuizGetter = null;

  const AUTO_NEXT_MS = 800;

  function clearAutoTimer() {
    if (activeAutoTimer) {
      global.clearTimeout(activeAutoTimer);
      activeAutoTimer = null;
    }
  }

  function detachKeyHandler() {
    clearAutoTimer();
    activeQuizGetter = null;
    if (activeKeyHandler) {
      global.removeEventListener('keydown', activeKeyHandler);
      activeKeyHandler = null;
    }
  }

  function getActiveProgress() {
    return activeQuizGetter ? activeQuizGetter() : null;
  }

  function mount(container, opts) {
    detachKeyHandler();
    const roundSet = opts.roundSet;
    const questions = (roundSet && roundSet.questions) || [];
    const mode = opts.mode || 'bank'; // 'lesson' | 'bank' | 'wrong'
    const lessonId = opts.lessonId || '';
    const missionDay = Number(opts.missionDay || 0) || 0;
    const missionTotalDays = Number(opts.missionTotalDays || 0) || 0;
    const embedded = !!opts.embedded;
    const onComplete = opts.onComplete || function () {};
    const onOpenPDF = opts.onOpenPDF || null;
    const onExit = opts.onExit || function () {};
    const onReroll = opts.onReroll || null;
    const onNextDay = opts.onNextDay || null;
    const onNextLevel = opts.onNextLevel || null;
    const nextLevelLabel = opts.nextLevelLabel || '';
    const onAutoReadChange = opts.onAutoReadChange || function () {};
    const onStateChange = opts.onStateChange || function () {};
    const onProgress = opts.onProgress || function () {};
    const onResetSession = opts.onResetSession || null;
    const initProg = opts.initialProgress || null;

    if (!questions.length) {
      container.innerHTML = '<div class="empty-card">풀 문제가 아직 없어요! 단원과 난이도를 선택해 주세요.</div>';
      return;
    }

    let idx = initProg && Number.isFinite(Number(initProg.idx))
      ? Math.max(0, Math.min(questions.length - 1, Math.floor(Number(initProg.idx))))
      : 0;
    let firstTryCorrect = initProg ? Math.max(0, Math.floor(Number(initProg.firstTryCorrect) || 0)) : 0;
    let wrongInSession = initProg ? Math.max(0, Math.floor(Number(initProg.wrongInSession) || 0)) : 0;
    let firstTryWrong = !!(initProg && initProg.firstTryWrong);
    let hintLevel = initProg ? Math.max(0, Math.floor(Number(initProg.hintLevel) || 0)) : 0;
    let solved = false;
    let revealed = false;
    let lastWrongNotice = false;
    let typed = '';
    let stepDone = false;
    let autoRead = !!opts.autoRead;
    let showResumeNotice = !!(initProg && (idx > 0 || firstTryWrong || hintLevel > 0));

    function computeProgress() {
      const total = questions.length;
      if (idx >= total) {
        return {
          active: false,
          hasProgress: false,
          idx: total,
          completedCount: total,
          total: total,
          firstTryCorrect: firstTryCorrect,
          wrongInSession: wrongInSession,
          firstTryWrong: false,
          hintLevel: 0,
          title: (roundSet && roundSet.title) || ''
        };
      }
      const advanced = (solved || revealed);
      const savedIdx = advanced ? (idx + 1) : idx;
      const hasProgress = idx > 0 || advanced || firstTryWrong || hintLevel > 0;
      return {
        active: true,
        hasProgress: hasProgress,
        idx: savedIdx,
        completedCount: savedIdx,
        total: total,
        firstTryCorrect: firstTryCorrect,
        wrongInSession: wrongInSession,
        firstTryWrong: advanced ? false : firstTryWrong,
        hintLevel: advanced ? 0 : hintLevel,
        title: (roundSet && roundSet.title) || ''
      };
    }

    function emitProgress() {
      const p = computeProgress();
      if (!p.active || p.idx >= p.total) {
        onProgress(null);
      } else if (p.hasProgress) {
        onProgress(p);
      }
    }

    activeQuizGetter = function () {
      if (!document.body.contains(container)) return null;
      return computeProgress();
    };

    function resetQ() {
      clearAutoTimer();
      firstTryWrong = false;
      hintLevel = 0;
      solved = false;
      revealed = false;
      lastWrongNotice = false;
      typed = '';
      stepDone = false;
    }

    function speakCurrent(q) {
      if (!MathBank.speech) return;
      const text = q.speechText || String(q.prompt || '').replace(/<[^>]+>/g, ' ');
      MathBank.speech.speak(text, true);
    }

    function submitAnswer(val, q) {
      if (solved || revealed) return;
      const expected = String(q.answer).trim();
      const actual = String(val).trim();
      if (!actual) return;

      showResumeNotice = false;

      if (q.guideStep && !stepDone) {
        if (actual === String(q.guideStep.answer).trim()) {
          stepDone = true;
          typed = '';
          lastWrongNotice = false;
          MathBank.sound.playPop();
          render();
        } else {
          if (!firstTryWrong) {
            wrongInSession++;
            if (mode !== 'wrong') MathBank.state.recordAnswer(false, q);
            else MathBank.state.recordAnswer(false);
          } else {
            MathBank.state.recordAnswer(false);
          }
          firstTryWrong = true;
          lastWrongNotice = true;
          if (hintLevel === 0 && q.hints && q.hints.length > 0) hintLevel = 1;
          MathBank.sound.playWrong();
          typed = '';
          onStateChange();
          render();
        }
        return;
      }

      if (actual === expected) {
        clearAutoTimer();
        solved = true;
        lastWrongNotice = false;
        if (!firstTryWrong) firstTryCorrect++;
        MathBank.sound.playCorrect();
        MathBank.sound.burstConfetti(18);
        MathBank.state.recordAnswer(true);
        if (mode === 'wrong' && q.originWrongKey) {
          MathBank.state.removeWrongNote(q.originWrongKey);
        }
        emitProgress();
        onStateChange();
        MathBank.speech.stop();
        render();

        activeAutoTimer = global.setTimeout(function () {
          activeAutoTimer = null;
          if (!document.body.contains(container)) return;
          if (solved && idx < questions.length) {
            goNextQuestion(true);
          }
        }, AUTO_NEXT_MS);
      } else {
        if (!firstTryWrong) {
          wrongInSession++;
          // 오답 변형 복습 중 다시 틀려도 원본 오답이 중복 늘어나지 않게 mode !== 'wrong'일 때만 새 오답 기록
          if (mode !== 'wrong') {
            MathBank.state.recordAnswer(false, q);
          } else {
            MathBank.state.recordAnswer(false);
          }
        } else {
          MathBank.state.recordAnswer(false);
        }
        firstTryWrong = true;
        lastWrongNotice = true;
        MathBank.sound.playWrong();
        // 틀리면 1단계 힌트를 자동으로 열어 아이가 스스로 다시 도전하게 유도
        if (hintLevel === 0 && q.hints && q.hints.length > 0) {
          hintLevel = 1;
        }
        emitProgress();
        onStateChange();

        typed = '';
        render();
        MathBank.speech.speak('아쉬워요. 힌트를 보고 다시 한 번 풀어 볼까요?');
      }
    }

    function giveUp(q) {
      if (solved || revealed) return;
      clearAutoTimer();
      showResumeNotice = false;
      revealed = true;
      lastWrongNotice = false;
      if (!firstTryWrong) {
        wrongInSession++;
        if (mode !== 'wrong') {
          MathBank.state.recordAnswer(false, q);
        } else {
          MathBank.state.recordAnswer(false);
        }
      }
      firstTryWrong = true;
      typed = '';
      MathBank.speech.stop();
      MathBank.sound.playHint();
      emitProgress();
      onStateChange();
      render();
    }

    function goNextQuestion(isAuto) {
      clearAutoTimer();
      MathBank.speech.stop();
      if (!isAuto) MathBank.sound.playTap();
      showResumeNotice = false;
      idx++;
      resetQ();
      emitProgress();
      render();
      if (autoRead && idx < questions.length) {
        speakCurrent(questions[idx]);
      }
    }

    function renderSummary() {
      onProgress(null);
      detachKeyHandler();
      const pct = Math.round((firstTryCorrect / questions.length) * 100);
      MathBank.sound.playVictory();
      MathBank.sound.burstConfetti(34);

      let missionRes = null;
      if (mode === 'lesson' && lessonId && missionDay > 0) {
        missionRes = MathBank.state.markMissionDayComplete(lessonId, missionDay, missionTotalDays, pct);
        onStateChange();
      }

      let trophy = pct === 100 ? '🏆' : pct >= 80 ? '🎉' : '🌟';
      let heading = opts.summaryTitle || (mode === 'lesson'
        ? ((roundSet.title || '차시 문제') + ' 완료!')
        : mode === 'wrong'
          ? '오답 정복 완료!'
          : '문제은행 도전 완료!');
      let extraSub = '';
      let dayTrackHTML = '';
      let bonusStars = 0;

      if (missionRes) {
        bonusStars = missionRes.bonusStars || 0;
        const doneSet = {};
        missionRes.completedDays.forEach(function (d) { doneSet[d] = true; });
        const pills = [];
        for (let d = 1; d <= missionRes.totalDays; d++) {
          const isDone = !!doneSet[d];
          const isJustNow = d === missionRes.dayNo;
          pills.push(
            '<span class="sum-day-pill' + (isDone ? ' done' : '') + (isJustNow ? ' just-now' : '') + '">' +
              (isDone ? '✓ ' : '○ ') + d + '일차' +
            '</span>'
          );
        }
        dayTrackHTML = '<div class="sum-day-track" aria-label="일차 진행 현황">' + pills.join('') + '</div>';

        if (missionRes.completed) {
          trophy = '🏆';
          heading = missionRes.isLessonNewlyCleared
            ? '차시 클리어! 교과서·수학익힘 완료!'
            : (missionRes.dayNo + '일차 완료! (차시 클리어 ✓)');
          extraSub = '<div class="sum-mission-note is-clear">교과서·수학익힘책 <b>' + missionRes.totalDays + '일치 미션</b>을 모두 완주했어요!</div>';
        } else {
          trophy = pct === 100 ? '🎉' : '🎯';
          heading = missionRes.dayNo + '일차 미션 완료! (' + missionRes.daysDone + '/' + missionRes.totalDays + '일차)';
          const remain = missionRes.totalDays - missionRes.daysDone;
          extraSub = '<div class="sum-mission-note">교과서·수학익힘책 차시 클리어까지 <b>' + remain + '일차</b> 남았어요!</div>';
        }
      }

      const showNextDayBtn = !!(missionRes && !missionRes.completed && onNextDay);
      const showNextLvlBtn = !!(onNextLevel && (!missionRes || missionRes.completed));
      const doneBtnLabel = (missionRes && !missionRes.completed)
        ? '오늘은 여기까지 · 목록으로'
        : (opts.doneLabel || '목록으로 돌아가기');

      container.innerHTML =
        '<div class="summary-card">' +
          '<div class="summary-trophy">' + trophy + '</div>' +
          '<h2>' + heading + '</h2>' +
          dayTrackHTML +
          '<p class="summary-sub">총 <b>' + questions.length + '문항</b> 중 <b>' + firstTryCorrect + '문항</b>을 한 번에 맞혔어요! (<b>' + pct + '점</b>)</p>' +
          extraSub +
          '<div class="summary-badges">' +
            '<span class="sum-pill gold">⭐ 별 +' + (firstTryCorrect + bonusStars) + (missionRes && missionRes.isLessonNewlyCleared ? ' (클리어 +5)' : missionRes && missionRes.isNewDay ? ' (미션 +2)' : '') + '</span>' +
            (missionRes && missionRes.completed
              ? '<span class="sum-pill green">🏆 교과서·익힘 클리어</span>'
              : missionRes
                ? '<span class="sum-pill blue">📅 ' + missionRes.daysDone + ' / ' + missionRes.totalDays + '일차 완료</span>'
                : '') +
            (wrongInSession > 0
              ? '<span class="sum-pill rose">' + (mode === 'wrong' ? ('📝 다시 확인할 문제 ' + wrongInSession + '개') : ('📝 오답노트 ' + wrongInSession + '개 저장됨')) + '</span>'
              : '<span class="sum-pill green">💯 실수 없이 완벽!</span>') +
          '</div>' +
          '<div class="summary-actions">' +
            (showNextDayBtn
              ? '<button class="btn btn-success" id="sum-next-day">▶ ' + missionRes.nextDay + '일차 계속 풀기 ➜</button>'
              : '') +
            (showNextLvlBtn
              ? '<button class="btn btn-success" id="sum-next-lvl">' + (nextLevelLabel || '다음 난이도 도전 ➜') + '</button>'
              : '') +
            (onReroll
              ? '<button class="btn ' + (showNextDayBtn ? 'btn-soft' : 'btn-primary') + '" id="sum-reroll">🎲 새 랜덤 문제 풀기</button>'
              : '<button class="btn btn-soft" id="sum-retry">↺ 같은 세트 다시 풀기</button>') +
            (onOpenPDF ? '<button class="btn btn-gold" id="sum-pdf">🖨️ A4 PDF로 뽑기</button>' : '') +
            '<button class="btn btn-soft" id="sum-done">' + doneBtnLabel + '</button>' +
          '</div>' +
        '</div>';

      const nextDayBtn = container.querySelector('#sum-next-day');
      if (nextDayBtn && showNextDayBtn) {
        nextDayBtn.addEventListener('click', function () {
          MathBank.sound.playTap();
          onNextDay(missionRes.nextDay);
        });
      }
      const rerollBtn = container.querySelector('#sum-reroll');
      if (rerollBtn && onReroll) {
        rerollBtn.addEventListener('click', function () {
          MathBank.sound.playPop();
          onReroll();
        });
      }
      const retryBtn = container.querySelector('#sum-retry');
      if (retryBtn) {
        retryBtn.addEventListener('click', function () {
          MathBank.sound.playTap();
          idx = 0; firstTryCorrect = 0; wrongInSession = 0; resetQ(); render();
        });
      }
      const nextLvlBtn = container.querySelector('#sum-next-lvl');
      if (nextLvlBtn && showNextLvlBtn) {
        nextLvlBtn.addEventListener('click', function () {
          MathBank.sound.playTap();
          onNextLevel();
        });
      }
      const pdfBtn = container.querySelector('#sum-pdf');
      if (pdfBtn && onOpenPDF) {
        pdfBtn.addEventListener('click', function () {
          MathBank.sound.playTap();
          onOpenPDF(roundSet);
        });
      }
      container.querySelector('#sum-done').addEventListener('click', function () {
        MathBank.sound.playTap();
        onComplete({ pct: pct, firstTryCorrect: firstTryCorrect, total: questions.length, missionRes: missionRes });
      });
    }

    function render() {
      if (idx >= questions.length) {
        renderSummary();
        return;
      }

      const q = questions[idx];
      const lvl = MathBank.curriculum.getLevel(q.level || 1);
      const unit = (q.unitId && MathBank.curriculum.getUnit(q.unitId)) || {
        shortTitle: q.gradeLabel || '연산 드릴',
        theme: { soft: '#EFF6FF', dark: '#1D4ED8' }
      };

      const locked = solved || revealed;
      const ansText = q.answerDisplay || (String(q.answer) + (q.answerUnit ? ' ' + q.answerUnit : ''));

      let inputHTML = '';
      if (q.inputType === 'choice') {
        const cols = (q.choices || []).length <= 3 ? 'cols-3' : 'cols-2';
        inputHTML =
          '<div class="choice-grid ' + cols + '">' +
            (q.choices || []).map(function (c, i) {
              const isAns = String(c) === String(q.answer);
              const stateCls = solved && isAns ? ' correct' : revealed && isAns ? ' revealed-ans' : '';
              return '<button class="choice-btn' + stateCls + '" data-choice="' + i + '" ' + (locked ? 'disabled' : '') + '>' + c + '</button>';
            }).join('') +
          '</div>';
      } else if (q.inputType === 'compare') {
        inputHTML =
          '<div class="choice-grid cols-' + (q.choices || []).length + ' compare-grid">' +
            (q.choices || ['>', '<']).map(function (c, i) {
              const isAns = String(c) === String(q.answer);
              const stateCls = solved && isAns ? ' correct' : revealed && isAns ? ' revealed-ans' : '';
              return '<button class="choice-btn cmp-btn' + stateCls + '" data-choice="' + i + '" ' + (locked ? 'disabled' : '') + '>' + c + '</button>';
            }).join('') +
          '</div>';
      } else {
        inputHTML =
          '<div class="kp-wrap">' +
            '<div class="kp-display-box' + (revealed ? ' is-revealed' : solved ? ' is-solved' : '') + '">' +
              '<span class="kp-lbl">' + ((q.guideStep && !stepDone && !locked) ? '1단계' : '정답') + '</span>' +
              '<span class="kp-val" id="kp-display">' + (locked ? q.answer : (typed || '___')) + '</span>' +
              (q.answerUnit ? '<span class="kp-unit">' + q.answerUnit + '</span>' : '') +
            '</div>' +
            '<div class="kp-grid">' +
              ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '확인'].map(function (k) {
                const cls = k === '확인' ? 'kp-key ok' : k === '⌫' ? 'kp-key del' : 'kp-key';
                return '<button class="' + cls + '" data-kp="' + k + '" ' + (locked ? 'disabled' : '') + '>' + k + '</button>';
              }).join('') +
            '</div>' +
          '</div>';
      }

      const hints = q.hints || [];
      const hasHintsShown = !locked && hintLevel > 0 && hints.length > 0;
      const canShowHintBtn = !locked && hintLevel < hints.length;
      const canGiveUp = !locked && (firstTryWrong || hintLevel > 0);

      const assistHTML = (!locked && (hasHintsShown || canShowHintBtn || canGiveUp))
        ? '<div class="hint-ladder">' +
            (hasHintsShown
              ? '<div class="hint-bubbles">' +
                  hints.slice(0, hintLevel).map(function (h, hi) {
                    return '<div class="hint-item">' +
                      '<div class="hint-item-head"><b>💡 ' + (hi + 1) + '단계 힌트</b>' +
                      '<button class="hint-speak-btn" data-hidx="' + hi + '" title="힌트 읽어주기">🔊</button></div>' +
                      '<div class="hint-item-txt">' + h + '</div>' +
                    '</div>';
                  }).join('') +
                '</div>'
              : '') +
            ((canShowHintBtn || canGiveUp)
              ? '<div class="hint-actions">' +
                  (canShowHintBtn
                    ? '<button class="btn btn-gold btn-sm" id="btn-hint">💡 ' +
                        (hintLevel === 0 ? '힌트 보기' : (hintLevel + 1) + '단계 힌트 더 보기') +
                      '</button>'
                    : '') +
                  (canGiveUp
                    ? '<button class="btn btn-soft btn-sm btn-giveup" id="btn-give-up">🤷 몰라요</button>'
                    : '') +
                '</div>'
              : '') +
          '</div>'
        : '';

      let feedbackHTML = '<div id="q-feedback"></div>';
      if (solved) {
        feedbackHTML =
          '<div class="q-feedback correct auto-adv" id="q-feedback">' +
            '<div class="fb-row fb-auto-row">' +
              buddySVG('happy') +
              '<div class="fb-text">' +
                '<div class="fb-title">🎉 정답이에요! <span class="fb-ans-chip">' + ansText + '</span></div>' +
                '<div class="fb-desc">' + (idx < questions.length - 1 ? '잠시 후 다음 문제로 넘어가요...' : '잠시 후 결과를 확인해요...') + '</div>' +
              '</div>' +
              '<button class="btn btn-success btn-sm fb-skip-wait" id="btn-next-q">' +
                (idx < questions.length - 1 ? '바로 이동 ➜' : '결과 보기 🏆') +
              '</button>' +
            '</div>' +
            '<div class="fb-auto-bar" aria-hidden="true"><span class="fb-auto-fill"></span></div>' +
          '</div>';
      } else if (revealed) {
        feedbackHTML =
          '<div class="q-feedback revealed" id="q-feedback">' +
            '<div class="fb-row">' +
              buddySVG('think') +
              '<div class="fb-text">' +
                '<div class="fb-title">괜찮아요! 정답은 <span class="fb-ans-chip is-reveal">' + ansText + '</span>이에요</div>' +
                '<div class="fb-desc">' + (q.explanation || '다음에 비슷한 문제로 한 번 더 연습해 봐요!') +
                  (mode !== 'wrong' ? ' <span class="fb-saved-tag">📝 오답노트 저장됨</span>' : '') +
                '</div>' +
              '</div>' +
            '</div>' +
            '<button class="btn btn-primary btn-block btn-lg" id="btn-next-q">' +
              (idx < questions.length - 1 ? '확인했어요 · 다음 문제로 ➜' : '확인했어요 · 결과 보기 🏆') +
            '</button>' +
          '</div>';
      } else if (lastWrongNotice) {
        feedbackHTML =
          '<div class="q-feedback wrong" id="q-feedback">' +
            '<div class="fb-row">' +
              buddySVG('think') +
              '<div class="fb-text">' +
                '<div class="fb-title">아쉬워요! 힌트를 보고 다시 풀어 볼까요?</div>' +
                '<div class="fb-desc">' + (mode === 'wrong'
                  ? '힌트를 보고 다시 도전하거나, 정말 모르면 [🤷 몰라요]를 눌러 보세요.'
                  : '오답 노트에 자동 저장했어요. 다시 도전하거나, 정말 모르면 [🤷 몰라요]를 눌러 보세요.') +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>';
      }

      const visualHTML = q.visual ? '<div class="q-visual">' + MathBank.visuals.render(q.visual) + '</div>' : '';

      const pctBar = Math.round(((idx + 1) / Math.max(1, questions.length)) * 100);
      const topBarHTML = embedded
        ? ''
        : '<header class="focus-bar">' +
            '<div class="focus-bar-inner">' +
              '<button class="fb-back" id="qz-exit" title="나가기" aria-label="나가기">←</button>' +
              '<div class="fb-title-group"><h1 class="fb-title">' + (roundSet.title || '') + '</h1></div>' +
              '<div class="fb-tools">' +
                (onReroll ? '<button class="fb-tool is-blue" id="qz-reroll" title="새 문제 뽑기"><span>🎲</span><span class="fb-tool-lbl">새 문제</span></button>' : '') +
                '<button class="fb-tool' + (autoRead ? ' is-on' : '') + '" id="qz-autoread" title="새 문제 자동 읽어주기"><span>🔊</span><span class="fb-tool-lbl">' + (autoRead ? '자동 ON' : '자동') + '</span></button>' +
                (onOpenPDF ? '<button class="fb-tool is-gold" id="qz-pdf" title="A4 PDF 만들기"><span>🖨️</span><span class="fb-tool-lbl">PDF</span></button>' : '') +
              '</div>' +
            '</div>' +
          '</header>';

      const embeddedAutoReadBtn = embedded
        ? '<button class="mini-auto-btn' + (autoRead ? ' active' : '') + '" id="qz-autoread" title="새 문제 자동 읽어주기">🔊 ' + (autoRead ? '자동 ON' : '자동') + '</button>'
        : '';

      const resumeStripHTML = (showResumeNotice && !solved && !revealed)
        ? '<div class="q-resume-strip" id="q-resume-strip">' +
            '<span>📌 풀던 <b>' + (idx + 1) + '번 문제</b>부터 이어서 풀어요!</span>' +
            (onResetSession ? '<button class="q-resume-reset" id="q-restart-session">↺ 처음부터</button>' : '') +
          '</div>'
        : '';

      container.innerHTML =
        '<div class="quiz-shell' + (embedded ? ' embedded' : '') + '">' +
          topBarHTML +
          '<div class="quiz-card">' +
            '<div class="q-prog-track" aria-hidden="true"><span class="q-prog-fill" style="width:' + pctBar + '%"></span></div>' +
            resumeStripHTML +
            '<div class="quiz-top">' +
              '<div class="q-meta-left">' +
                '<span class="q-count">' + (idx + 1) + ' / ' + questions.length + '</span>' +
                '<span class="lvl-pill" style="background:' + lvl.soft + ';color:' + lvl.dark + ';border-color:' + lvl.color + ';">' + lvl.badge + '</span>' +
                (q.isReviewVariant ? '<span class="variant-pill">🔄 다른 숫자</span>' : '') +
                (!embedded ? '<span class="q-unit-pill" style="background:' + unit.theme.soft + ';color:' + unit.theme.dark + ';">' + unit.shortTitle + '</span>' : '') +
              '</div>' +
              '<div class="q-meta-right">' +
                embeddedAutoReadBtn +
              '</div>' +
            '</div>' +

            '<div class="q-body' + (q.inputType === 'keypad' ? ' has-keypad' : '') + '">' +
              '<div class="q-stem">' +
                '<div class="q-prompt-row">' +
                  '<div class="q-prompt"><span class="q-num-circle">' + (idx + 1) + '</span><span class="q-prompt-text">' + q.prompt + '</span></div>' +
                  '<button class="mini-speak-btn" id="q-speak" title="문제 읽어주기" aria-label="문제 읽어주기">🔊</button>' +
                '</div>' +
                visualHTML +
                assistHTML +
              '</div>' +
              '<div class="q-interact">' +
                ((q.guideStep && !locked)
                  ? '<div class="qz-step-box">' +
                      '<div class="qz-step-head">' +
                        '<div class="qz-step-pills">' +
                          '<span class="qz-step-pill ' + (!stepDone ? 'is-now' : 'is-done') + '">1단계 과정</span>' +
                          '<span class="qz-step-pill ' + (stepDone ? 'is-now' : '') + '">2단계 최종 답</span>' +
                        '</div>' +
                        (!stepDone ? '<button class="qz-step-skip" id="qz-skip-step">바로 최종 답 쓰기 ↷</button>' : '') +
                      '</div>' +
                      '<div class="qz-step-msg">' + (!stepDone ? ('✏️ ' + q.guideStep.prompt) : ('✅ 1단계 완료(' + q.guideStep.answer + ')! 이제 최종 답을 입력하세요.')) + '</div>' +
                    '</div>'
                  : '') +
                inputHTML +
              '</div>' +
            '</div>' +

            feedbackHTML +
          '</div>' +
        '</div>';

      // Events
      const skipStepBtn = container.querySelector('#qz-skip-step');
      if (skipStepBtn) {
        skipStepBtn.addEventListener('click', function () {
          MathBank.sound.playTap();
          stepDone = true;
          typed = '';
          render();
        });
      }
      const restartBtn = container.querySelector('#q-restart-session');
      if (restartBtn && onResetSession) {
        restartBtn.addEventListener('click', function () {
          clearAutoTimer();
          MathBank.speech.stop();
          MathBank.sound.playTap();
          onResetSession();
        });
      }

      const exitBtn = container.querySelector('#qz-exit');
      if (exitBtn) {
        exitBtn.addEventListener('click', function () {
          MathBank.speech.stop();
          MathBank.sound.playTap();
          onExit();
        });
      }

      const rerollBtn = container.querySelector('#qz-reroll');
      if (rerollBtn && onReroll) {
        rerollBtn.addEventListener('click', function () {
          MathBank.speech.stop();
          MathBank.sound.playPop();
          onReroll();
        });
      }

      const autoBtn = container.querySelector('#qz-autoread');
      if (autoBtn) {
        autoBtn.addEventListener('click', function () {
          MathBank.sound.playTap();
          autoRead = !autoRead;
          onAutoReadChange(autoRead);
          render();
          if (autoRead && !solved && !revealed) speakCurrent(q);
        });
      }

      const pdfBtn = container.querySelector('#qz-pdf');
      if (pdfBtn && onOpenPDF) {
        pdfBtn.addEventListener('click', function () {
          clearAutoTimer();
          MathBank.speech.stop();
          MathBank.sound.playTap();
          onOpenPDF(roundSet);
        });
      }

      container.querySelector('#q-speak').addEventListener('click', function () {
        MathBank.sound.playTap();
        speakCurrent(q);
      });

      container.querySelectorAll('.hint-speak-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const hi = Number(btn.getAttribute('data-hidx'));
          if (hints[hi]) MathBank.speech.speak((hi + 1) + '단계 힌트. ' + hints[hi], true);
        });
      });

      const hintBtn = container.querySelector('#btn-hint');
      if (hintBtn) {
        hintBtn.addEventListener('click', function () {
          MathBank.sound.playHint();
          showResumeNotice = false;
          hintLevel = Math.min(hints.length, hintLevel + 1);
          const newHint = hints[hintLevel - 1];
          emitProgress();
          render();
          if (newHint) MathBank.speech.speak(hintLevel + '단계 힌트. ' + newHint, true);
        });
      }

      const giveUpBtn = container.querySelector('#btn-give-up');
      if (giveUpBtn) {
        giveUpBtn.addEventListener('click', function () {
          giveUp(q);
        });
      }

      container.querySelectorAll('[data-choice]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const ci = Number(btn.getAttribute('data-choice'));
          submitAnswer(q.choices[ci], q);
        });
      });

      container.querySelectorAll('[data-kp]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (locked) return;
          const k = btn.getAttribute('data-kp');
          if (k === '확인') {
            submitAnswer(typed, q);
          } else if (k === '⌫') {
            MathBank.sound.playTap();
            typed = typed.slice(0, -1);
            const disp = container.querySelector('#kp-display');
            if (disp) disp.textContent = typed || '___';
          } else {
            MathBank.sound.playPop();
            if (typed.length < 5) {
              typed += k;
              const disp = container.querySelector('#kp-display');
              if (disp) disp.textContent = typed;
            }
          }
        });
      });

      const nextBtn = container.querySelector('#btn-next-q');
      if (nextBtn) {
        nextBtn.addEventListener('click', function () {
          goNextQuestion(false);
        });
      }
    }

    activeKeyHandler = function (e) {
      if (!document.body.contains(container)) {
        detachKeyHandler();
        return;
      }
      // 부모 확인 모달 등 오버레이가 열려 있을 때는 퀴즈 키 입력 차단
      if (document.querySelector('.modal-backdrop')) return;
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (idx >= questions.length) return;
      const q = questions[idx];
      if (solved || revealed) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          goNextQuestion(false);
        }
        return;
      }
      if (q.inputType !== 'keypad') return;
      if (e.key >= '0' && e.key <= '9') {
        if (typed.length < 5) {
          MathBank.sound.playPop();
          typed += e.key;
          const disp = container.querySelector('#kp-display');
          if (disp) disp.textContent = typed;
        }
      } else if (e.key === 'Backspace') {
        if (typed.length > 0) {
          MathBank.sound.playTap();
          typed = typed.slice(0, -1);
          const disp = container.querySelector('#kp-display');
          if (disp) disp.textContent = typed || '___';
        }
      } else if (e.key === 'Enter') {
        if (typed.length > 0) {
          e.preventDefault();
          submitAnswer(typed, q);
        }
      }
    };
    global.addEventListener('keydown', activeKeyHandler);

    render();
    if (autoRead && questions[idx]) speakCurrent(questions[idx]);
  }

  MathBank.quizUI = {
    mount: mount,
    detach: detachKeyHandler,
    getActiveProgress: getActiveProgress,
    pauseAutoTimer: clearAutoTimer,
    buddySVG: buddySVG
  };
})(window);
