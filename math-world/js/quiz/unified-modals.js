/* =========================================================
   math-world/js/quiz/unified-modals.js · 산 던전 통합 문제 모달 (연산 + 단원풀이 공용)
   - WorldApp._quizUnified.openUnifiedQuestionModal 등록
   - MathBank.scratchpad / visuals / problemCard / speech 연동 및 cleanup 누수 방지
   - [개선] 세로 나눗셈·두×두 기본 입력은 '바로 답 입력 + 연습장', 필요 시에만 '🧩 단계 빈칸' 토글(세션 내 유지)
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const ns = (WorldApp._quizUnified = WorldApp._quizUnified || {});

  let preferStepBlanks = false;

  function openUnifiedQuestionModal(opts) {
    const core = ns.core || {};
    const inputsHtml = ns.inputsHtml || {};
    const inputsBind = ns.inputsBind || {};

    const getModalRoot = core.getModalRoot;
    const escHtml = core.escHtml;
    const stripHtml = core.stripHtml;
    const normalizeAns = core.normalizeAns;
    const checkAnswer = core.checkAnswer;
    const renderUnifiedVisual = core.renderUnifiedVisual;
    const fitModalVisuals = core.fitModalVisuals;
    const stopAllTts = core.stopAllTts;
    const speakMixedText = core.speakMixedText;
    const speakChoiceIfAllowed = core.speakChoiceIfAllowed;
    const bindTouchableSpeech = core.bindTouchableSpeech;

    const detectInputMode = inputsHtml.detectInputMode;
    const isExtendedMode = inputsHtml.isExtendedMode;
    const buildInputAreaHTML = inputsHtml.buildInputAreaHTML;

    const bindExtendedInputMode = inputsBind.bindExtendedInputMode;
    const bindCalcStepsInput = inputsBind.bindCalcStepsInput;
    const bindDivRemInput = inputsBind.bindDivRemInput;

    const q = opts.question || {};
    const stage = opts.stage || { grade: 1, index: 0, shortLabel: '산 던전' };
    const rockNo = opts.rockNo;
    const totalRocks = opts.totalRocks;
    const qCash = Number(q.cashReward) || (q.kind === 'unit' ? 10 : 5);
    const onSolved = opts.onSolved || function () {};
    const onWrong = opts.onWrong || function () {};
    const onCancel = opts.onCancel || function () {};
    const onOpenStageSelect = typeof opts.onOpenStageSelect === 'function' ? opts.onOpenStageSelect : null;

    const topTagLabel = q.kind === 'unit'
      ? ('📘 ' + (q.grade ? (q.grade + '학년 ') : '') + '단원풀이')
      : (q.gradeLabel ? escHtml(q.gradeLabel) : escHtml(stage.shortLabel));
    const stageTagHtml = (onOpenStageSelect && q.kind !== 'unit')
      ? '<button type="button" class="quiz-stage-tag is-clickable" id="q-stage-tag-btn" title="단계 선택">' + topTagLabel + '</button>'
      : '<span class="quiz-stage-tag">' + topTagLabel + '</span>';

    const rawModeInfo = detectInputMode(q);
    const hasCalcSteps = rawModeInfo.mode === 'calc-steps';
    const useStepBlanks = hasCalcSteps && (opts._useStepBlanks != null ? !!opts._useStepBlanks : preferStepBlanks);
    const useDirectMode = hasCalcSteps && !useStepBlanks;
    const modeInfo = useDirectMode
      ? { mode: q.hasRemainderInput ? 'div-rem' : 'keypad', choices: [] }
      : rawModeInfo;
    const isCalcSteps = modeInfo.mode === 'calc-steps';
    const isDivRem = modeInfo.mode === 'div-rem';
    const isCalcInlineTyped = q.kind === 'calc' && modeInfo.mode === 'keypad' && !useDirectMode;
    const hasChoices = modeInfo.mode === 'choice' || modeInfo.mode === 'compare';
    const hints = (q.kind === 'unit' && Array.isArray(q.hints)) ? q.hints.filter(Boolean).slice(0, 2) : [];

    let typed = '';
    const stepFilled = {};
    let stepCtrl = null;
    let activeScratch = null;
    let selectedChoice = null;
    let hintIdx = 0;
    let currentHintText = '';
    let firstTry = !opts.alreadyWrong;
    let locked = false;
    let choicesLocked = hasChoices;
    let choiceUnlockTimer = null;
    let autoReadTimer = null;

    const root = getModalRoot();
    if (!root) return;

    stopAllTts();

    const spAvail = !!(global.MathBank && global.MathBank.scratchpad && typeof global.MathBank.scratchpad.mount === 'function');
    const spInitiallyOn = spAvail && global.MathBank.scratchpad.isEnabled();

    const kindBadge = q.kind === 'unit' ? '📘 단원풀이' : '📜 비석 연산';
    let visualHTML = '';
    if (isCalcSteps) {
      visualHTML = renderUnifiedVisual(q, '', false, { activeStep: 0, filled: stepFilled, typed: '', wrongStep: -1, solved: false });
    } else if (useDirectMode && q.visual && global.MathBank && global.MathBank.visuals && global.MathBank.visuals.render) {
      if (q.visual.type === 'long-division' && q.visual.spec) {
        visualHTML = global.MathBank.visuals.render({
          type: 'long-division',
          spec: q.visual.spec,
          compact: true,
          showBoxes: false
        });
      } else if (q.visual.type === 'vertical-steps' && q.visual.spec) {
        visualHTML = global.MathBank.visuals.render({
          type: 'vertical-calc',
          op: q.visual.spec.op,
          a: q.visual.spec.a,
          b: q.visual.spec.b,
          compact: false
        });
      } else {
        visualHTML = renderUnifiedVisual(q, '', false);
      }
    } else {
      visualHTML = renderUnifiedVisual(q, '', isCalcInlineTyped);
    }

    const displayPrompt = (useDirectMode && q.visual)
      ? (q.visual.type === 'long-division'
          ? (q.hasRemainderInput ? '나눗셈의 몫과 나머지를 구해 보세요.' : '나눗셈을 계산해 보세요.')
          : (q.visual.type === 'vertical-steps' ? '계산해 보세요.' : (q.prompt || '문제를 풀어 보세요.')))
      : (q.prompt || '문제를 풀어 보세요.');

    const modeToggleHTML = hasCalcSteps
      ? '<div class="sp-mode-toggle-row"><button type="button" class="sp-mode-toggle-btn" id="mwq-step-mode-toggle">' +
          (useStepBlanks ? '📝 바로 답 입력' : '🧩 단계 빈칸') +
        '</button></div>'
      : '';
    const inputAreaHtml = modeToggleHTML + buildInputAreaHTML(modeInfo, q, isCalcInlineTyped);

    const progressPct = (totalRocks && Number(totalRocks) > 0)
      ? Math.round((Math.max(0, Number(rockNo || 1) - 1) / Number(totalRocks)) * 100)
      : 0;

    root.innerHTML =
      '<div class="w-backdrop" id="quiz-backdrop">' +
        '<div class="w-modal quiz-modal mwq-modal" id="mwq-modal" role="dialog" aria-modal="true" aria-label="산 던전 문제">' +
          '<div class="w-modal-head quiz-head">' +
            '<h2 class="w-modal-title">' + kindBadge + ' (' + rockNo + ' / ' + totalRocks + ')</h2>' +
            '<button type="button" class="w-close-btn" id="q-close" aria-label="닫기">✕</button>' +
          '</div>' +
          '<div class="mwq-body">' +
            '<section class="mwq-question-pane" id="mwq-question-pane">' +
              '<div class="mwq-q-scroll">' +
                '<div class="mwq-meta-row">' +
                  '<div class="mwq-meta-left">' + stageTagHtml + '</div>' +
                  '<div class="mwq-meta-tools">' +
                    (spAvail ? '<button type="button" class="mwq-tool-btn' + (spInitiallyOn ? ' is-hint-active' : '') + '" id="mwq-scratch-btn" aria-pressed="' + (spInitiallyOn ? 'true' : 'false') + '">✏️ 연습장</button>' : '') +
                    (hints.length ? '<button type="button" class="mwq-tool-btn" id="mwq-hint-btn">💡 힌트 0/' + hints.length + '</button>' : '') +
                  '</div>' +
                '</div>' +
                '<div class="mw-q-card" id="q-card" role="button" tabindex="0" aria-label="문제 다시 듣기" style="cursor:pointer;touch-action:manipulation;">' +
                  '<div class="mw-q-prompt">' + displayPrompt + '</div>' +
                  (visualHTML ? '<div class="mw-q-visual" id="mwq-visual-wrap">' + visualHTML + '</div>' : '') +
                '</div>' +
                (hints.length ? '<div class="mwq-hint-box is-hidden" id="mwq-hint-box" role="button" tabindex="0" aria-label="힌트 다시 듣기" style="cursor:pointer;touch-action:manipulation;"></div>' : '') +
              '</div>' +
            '</section>' +
            '<section class="mwq-answer-pane">' +
              '<div class="quiz-feedback" id="q-feedback"></div>' +
              inputAreaHtml +
            '</section>' +
          '</div>' +
        '</div>' +
      '</div>';

    fitModalVisuals(root);

    const modalEl = document.getElementById('mwq-modal');
    const qPaneEl = document.getElementById('mwq-question-pane');
    const cardEl = document.getElementById('q-card');
    const visWrap = document.getElementById('mwq-visual-wrap');
    const fbEl = document.getElementById('q-feedback');
    const scratchBtn = document.getElementById('mwq-scratch-btn');
    if (spAvail && qPaneEl) {
      activeScratch = global.MathBank.scratchpad.mount({
        hostEl: qPaneEl,
        toolbarHostEl: modalEl,
        containerEl: modalEl,
        initialOpen: spInitiallyOn,
        progressPct: progressPct,
        onSpeak: speakPromptNow,
        onOpenChange: function (isOn) {
          if (scratchBtn) {
            scratchBtn.classList.toggle('is-hint-active', isOn);
            scratchBtn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
          }
          fitModalVisuals(root);
        }
      });
      if (scratchBtn) {
        scratchBtn.addEventListener('click', function () {
          if (activeScratch) activeScratch.toggle();
        });
      }
    }

    const stepModeToggleBtn = document.getElementById('mwq-step-mode-toggle');
    if (stepModeToggleBtn) {
      stepModeToggleBtn.addEventListener('click', function () {
        if (locked) return;
        preferStepBlanks = !useStepBlanks;
        cleanup();
        openUnifiedQuestionModal(Object.assign({}, opts, {
          alreadyWrong: !firstTry,
          _useStepBlanks: preferStepBlanks,
          _silent: true
        }));
      });
    }

    function getPromptSpeechText() {
      if (global.MathBank && global.MathBank.speech && typeof global.MathBank.speech.getPromptSpeechText === 'function') {
        return global.MathBank.speech.getPromptSpeechText(q);
      }
      return stripHtml(displayPrompt) || q.speechText || '';
    }

    function speakPromptNow() {
      if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
      const txt = getPromptSpeechText();
      if (txt) speakMixedText(txt, 'prompt');
    }

    function cleanup() {
      if (activeScratch) {
        try { activeScratch.destroy(); } catch (_) {}
        activeScratch = null;
      }
      if (stepCtrl && typeof stepCtrl.cleanup === 'function') {
        stepCtrl.cleanup();
      }
      if (autoReadTimer) {
        clearTimeout(autoReadTimer);
        autoReadTimer = null;
      }
      if (choiceUnlockTimer) {
        clearTimeout(choiceUnlockTimer);
        choiceUnlockTimer = null;
      }
      global.removeEventListener('keydown', onKeyDown);
      stopAllTts();
    }

    const st = (WorldApp.state && WorldApp.state.get) ? WorldApp.state.get().settings : {};
    if (st && st.autoRead && !st.muted && !opts._silent) {
      autoReadTimer = setTimeout(function () {
        autoReadTimer = null;
        speakPromptNow();
      }, 120);
    }

    bindTouchableSpeech(cardEl, function () {
      if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
      return getPromptSpeechText();
    }, { ignoreWhileSpeaking: true, role: 'prompt' });

    const hintBtn = document.getElementById('mwq-hint-btn');
    const hintBox = document.getElementById('mwq-hint-box');
    if (hintBtn && hintBox && hints.length) {
      hintBtn.addEventListener('click', function () {
        if (locked) return;
        const curHint = hints[Math.min(hintIdx, hints.length - 1)];
        if (hintIdx < hints.length) hintIdx++;
        currentHintText = curHint;
        hintBtn.textContent = '💡 힌트 ' + hintIdx + '/' + hints.length;
        hintBtn.classList.add('is-hint-active');
        hintBox.textContent = '💡 ' + curHint;
        hintBox.classList.remove('is-hidden');
        if (global.MathBank && global.MathBank.sound && global.MathBank.sound.playHint) {
          global.MathBank.sound.playHint();
        }
        if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
        speakMixedText(curHint, 'hint');
      });
      bindTouchableSpeech(hintBox, function () {
        if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
        return currentHintText;
      }, { ignoreWhileSpeaking: true, role: 'hint' });
    }

    function closeModal() {
      if (locked) return;
      cleanup();
      root.innerHTML = '';
      onCancel();
    }

    const stageTagBtn = document.getElementById('q-stage-tag-btn');
    if (stageTagBtn && onOpenStageSelect) {
      stageTagBtn.addEventListener('click', function () {
        closeModal();
        onOpenStageSelect();
      });
    }

    document.getElementById('q-close').addEventListener('click', closeModal);

    function refreshTyped() {
      if (isCalcInlineTyped) {
        const slotEl = document.getElementById('mwq-typed-slot');
        if (slotEl) {
          slotEl.textContent = typed || '?';
          slotEl.classList.toggle('is-filled', !!typed);
        } else if (visWrap) {
          visWrap.innerHTML = renderUnifiedVisual(q, typed, true);
          fitModalVisuals(root);
        }
      } else {
        const disp = document.getElementById('mwq-num-disp');
        const valEl = document.getElementById('mwq-num-val');
        if (disp && valEl) {
          disp.classList.toggle('is-empty', !typed);
          valEl.textContent = typed || '정답 입력';
        }
      }
    }

    function markSolved() {
      locked = true;
      if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
      if (choiceUnlockTimer) { clearTimeout(choiceUnlockTimer); choiceUnlockTimer = null; }
      stopAllTts();
      if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playCorrect();
      fbEl.className = 'quiz-feedback is-ok';
      fbEl.textContent = '🎉 정답이야! +' + qCash + ' 캐쉬!';
      setTimeout(function () {
        cleanup();
        root.innerHTML = '';
        onSolved({ firstTry: firstTry });
      }, 480);
    }

    function markWrong() {
      firstTry = false;
      onWrong();
      if (global.MythRPG && global.MythRPG.audio) global.MythRPG.audio.playGentleWrong();
      else if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playWrong();
      fbEl.className = 'quiz-feedback is-bad';
      fbEl.textContent = hints.length ? '앗, 힌트를 보거나 다시 생각해 보자!' : '앗, 다시 한 번 생각해 보자!';
      if (cardEl) {
        cardEl.classList.remove('shake');
        void cardEl.offsetWidth;
        cardEl.classList.add('shake');
      }
    }

    let keypadHandler = null;
    let switchQRSlot = null;
    let extendedCtrl = null;

    if (hasChoices) {
      const choicesEl = document.getElementById('mwq-choices');
      const submitBtn = document.getElementById('mwq-submit');
      if (choicesEl) {
        choicesEl.classList.add('is-tap-locked');
        choicesEl.querySelectorAll('[data-mwq-ans]').forEach(function (b) {
          b.disabled = true;
        });
        choiceUnlockTimer = setTimeout(function () {
          choiceUnlockTimer = null;
          choicesLocked = false;
          choicesEl.classList.remove('is-tap-locked');
          if (!locked) {
            choicesEl.querySelectorAll('[data-mwq-ans]').forEach(function (b) {
              b.disabled = false;
            });
          }
        }, 850);
      }
      choicesEl.addEventListener('click', function (e) {
        if (locked || choicesLocked) return;
        const btn = e.target.closest('[data-mwq-ans]');
        if (!btn) return;
        selectedChoice = btn.getAttribute('data-mwq-ans');
        choicesEl.querySelectorAll('[data-mwq-ans]').forEach(function (it) {
          it.classList.toggle('is-selected', it === btn);
        });
        submitBtn.disabled = false;
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
        speakChoiceIfAllowed(selectedChoice, modeInfo.mode, autoReadTimer);
      });
      submitBtn.addEventListener('click', function () {
        if (locked || choicesLocked || !selectedChoice) return;
        stopAllTts();
        if (checkAnswer(selectedChoice, q)) {
          markSolved();
        } else {
          markWrong();
        }
      });
    } else if (isCalcSteps) {
      stepCtrl = bindCalcStepsInput(q, {
        root: root,
        visWrap: visWrap,
        fbEl: fbEl,
        cardEl: cardEl,
        stepFilled: stepFilled,
        isLocked: function () { return locked; },
        onStepWrong: function () {
          firstTry = false;
          onWrong();
        },
        onSolvedAll: markSolved
      });
      keypadHandler = stepCtrl.handleKey;
    } else if (isDivRem) {
      const qrCtrl = bindDivRemInput(q, {
        isLocked: function () { return locked; },
        onSolved: markSolved,
        onWrong: markWrong
      });
      keypadHandler = qrCtrl.handleKey;
      switchQRSlot = qrCtrl.switchSlot;
    } else if (isExtendedMode(modeInfo.mode)) {
      extendedCtrl = bindExtendedInputMode(modeInfo.mode, q, {
        isLocked: function () { return locked; },
        onSubmit: function (val) {
          if (locked) return;
          stopAllTts();
          if (checkAnswer(val, q)) {
            markSolved();
          } else {
            if (extendedCtrl && extendedCtrl.reset) extendedCtrl.reset();
            markWrong();
          }
        }
      });
    } else if (modeInfo.mode === 'keypad') {
      const kpEl = document.getElementById('mwq-keypad');
      function handleKey(k) {
        if (locked) return;
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
        if (k === 'del') {
          typed = typed.slice(0, -1);
          refreshTyped();
        } else if (k === 'ok') {
          if (!typed) return;
          stopAllTts();
          if (checkAnswer(typed, q)) {
            markSolved();
          } else {
            typed = '';
            refreshTyped();
            markWrong();
          }
        } else if (/^\d$/.test(k) && typed.length < 6) {
          typed += k;
          refreshTyped();
        }
      }
      if (kpEl) {
        kpEl.addEventListener('click', function (e) {
          const btn = e.target.closest('[data-key]');
          if (!btn || locked) return;
          handleKey(btn.getAttribute('data-key'));
        });
      }
      keypadHandler = handleKey;
    } else {
      const textEl = document.getElementById('mwq-text-input');
      const submitBtn = document.getElementById('mwq-submit');
      function submitText() {
        if (locked || !textEl) return;
        const val = textEl.value;
        if (!normalizeAns(val)) return;
        stopAllTts();
        if (checkAnswer(val, q)) {
          markSolved();
        } else {
          textEl.value = '';
          textEl.focus();
          markWrong();
        }
      }
      submitBtn.addEventListener('click', submitText);
      if (textEl) {
        textEl.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            submitText();
          }
        });
      }
    }

    function onKeyDown(e) {
      if (locked) return;
      if (isExtendedMode(modeInfo.mode) && extendedCtrl && typeof extendedCtrl.onKeyDown === 'function') {
        extendedCtrl.onKeyDown(e);
      } else if ((modeInfo.mode === 'keypad' || modeInfo.mode === 'calc-steps' || modeInfo.mode === 'div-rem') && typeof keypadHandler === 'function') {
        if (e.key >= '0' && e.key <= '9') {
          e.preventDefault();
          keypadHandler(e.key);
        } else if (e.key === 'Backspace') {
          e.preventDefault();
          keypadHandler('del');
        } else if (e.key === 'Enter') {
          e.preventDefault();
          keypadHandler('ok');
        } else if (modeInfo.mode === 'div-rem' && typeof switchQRSlot === 'function' && (e.key === 'Tab' || e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
          e.preventDefault();
          switchQRSlot();
        }
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal();
      }
    }

    global.addEventListener('keydown', onKeyDown);
  }

  ns.openUnifiedQuestionModal = openUnifiedQuestionModal;
})(window);
