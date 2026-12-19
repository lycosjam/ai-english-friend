/* =========================================================
   math-world/js/quiz-unified.js · 산 던전 & 단원 퀴즈 통합 반응형 어댑터 (2번 방식)
   - 기존 quiz.js(사막 던전·단계 선택·타임어택) 및 bank-bridge.js(클라우드 동기화) 무수정 유지
   - MathBank.problemCard 공용 렌더러·자동 크기 맞춤·정답 판정 사용
   - 객관식(choice) / 크기비교(compare) / 숫자키패드(keypad·number) + 단위(answerUnit) 완전 지원
   - 가로모드 2단(좌: 문제·도판 / 우: 입력) & 세로모드 상하 분할 자동 대응
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const CIRCLED = ['①', '②', '③', '④', '⑤'];

  function getModalRoot() {
    return document.getElementById('world-modal-root');
  }

  function escHtml(s) {
    if (global.MathBank && global.MathBank.problemCard && global.MathBank.problemCard.escHtml) {
      return global.MathBank.problemCard.escHtml(s);
    }
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function stripHtml(s) {
    if (global.MathBank && global.MathBank.problemCard && global.MathBank.problemCard.stripHtml) {
      return global.MathBank.problemCard.stripHtml(s);
    }
    return String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function normalizeAns(v) {
    if (global.MathBank && global.MathBank.problemCard && global.MathBank.problemCard.normalizeAns) {
      return global.MathBank.problemCard.normalizeAns(v);
    }
    return String(v == null ? '' : v).replace(/\s+/g, '').trim();
  }

  function checkAnswer(userAns, q) {
    if (global.MathBank && global.MathBank.problemCard && global.MathBank.problemCard.isCorrectAnswer) {
      return global.MathBank.problemCard.isCorrectAnswer(userAns, q);
    }
    const u = normalizeAns(userAns);
    if (!u) return false;
    const a1 = normalizeAns(q.answer);
    const a2 = normalizeAns(q.answerDisplay);
    return u === a1 || (!!a2 && u === a2);
  }

  function renderUnifiedVisual(q, typedStr, showTypedSlot, stepState) {
    const pc = global.MathBank && global.MathBank.problemCard;
    if (pc && typeof pc.renderVisualHTML === 'function') {
      return pc.renderVisualHTML(q, {
        typed: typedStr || '',
        showTypedSlot: !!showTypedSlot,
        slotId: 'mwq-typed-slot',
        stepState: stepState || null
      });
    }
    if (q.visualHTML) return q.visualHTML;
    if (q.visual && global.MathBank && global.MathBank.visuals && global.MathBank.visuals.render) {
      try { return global.MathBank.visuals.render(q.visual) || ''; } catch (_) {}
    }
    return '';
  }

  function fitModalVisuals(root) {
    const pc = global.MathBank && global.MathBank.problemCard;
    if (pc && typeof pc.scheduleFit === 'function') {
      pc.scheduleFit(root);
    }
  }

  function isMuted() {
    const s = WorldApp.state && WorldApp.state.get && WorldApp.state.get().settings;
    return !!(s && s.muted);
  }

  function stopAllTts() {
    if (WorldApp.pokemonDex && typeof WorldApp.pokemonDex.stopSpeech === 'function') {
      try { WorldApp.pokemonDex.stopSpeech(); } catch (_) {}
    }
    if (global.MathBank && global.MathBank.speech && typeof global.MathBank.speech.stop === 'function') {
      try { global.MathBank.speech.stop(); } catch (_) {}
    }
    if (typeof global.speechSynthesis !== 'undefined' && global.speechSynthesis) {
      try { global.speechSynthesis.cancel(); } catch (_) {}
    }
  }

  function speakMixedText(rawText) {
    stopAllTts();
    if (!rawText || isMuted()) return;
    const text = String(rawText).trim();
    if (!text) return;
    if (global.MathBank && global.MathBank.speech && typeof global.MathBank.speech.speak === 'function') {
      global.MathBank.speech.speak(text, true);
      return;
    }
    if (typeof global.speechSynthesis !== 'undefined' && global.speechSynthesis) {
      try {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'ko-KR';
        u.rate = 0.96;
        global.speechSynthesis.speak(u);
      } catch (_) {}
    }
  }

  function formatChoiceSpeechText(val, mode) {
    const raw = String(val == null ? '' : val).trim();
    if (mode === 'compare') {
      if (raw === '>') return '크다';
      if (raw === '=') return '같다';
      if (raw === '<') return '작다';
    }
    return raw;
  }

  function bindTouchableSpeech(el, getTextFn) {
    if (!el) return;
    el.addEventListener('click', function () {
      const txt = getTextFn();
      if (txt) speakMixedText(txt);
    });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const txt = getTextFn();
        if (txt) speakMixedText(txt);
      }
    });
  }

  function detectInputMode(q) {
    const opts = Array.isArray(q.options) && q.options.length ? q.options : (Array.isArray(q.choices) ? q.choices : []);
    if (q.inputType === 'choice' && opts.length >= 2) {
      return { mode: 'choice', choices: opts };
    }
    if (q.inputType === 'compare') {
      return { mode: 'compare', choices: opts.length >= 2 ? opts : ['>', '=', '<'] };
    }
    if (q.inputType === 'calc-steps' && Array.isArray(q.calcSteps) && q.calcSteps.length > 0) {
      return { mode: 'calc-steps', choices: [] };
    }
    if (q.inputType === 'div-rem') {
      return { mode: 'div-rem', choices: [] };
    }
    const normA = normalizeAns(q.answer);
    const unit = normalizeAns(q.answerUnit || q.unit || '');
    const stripped = (unit && normA.endsWith(unit)) ? normA.slice(0, -unit.length) : normA;
    if (q.kind === 'calc' || /^\d+$/.test(normA) || /^\d+$/.test(stripped)) {
      return { mode: 'keypad', choices: [] };
    }
    return { mode: 'text', choices: [] };
  }

  function buildInputAreaHTML(modeInfo, q, isCalcInlineTyped) {
    const mode = modeInfo.mode;
    const choices = modeInfo.choices;

    if (mode === 'choice') {
      const isShortGrid = choices.length >= 2 && choices.length <= 4 && choices.every(function (c) {
        return String(c == null ? '' : c).trim().length <= 13;
      });
      return (
        '<div class="mwq-choices' + (isShortGrid ? ' is-grid2' : '') + '" id="mwq-choices">' +
        choices.map(function (opt, idx) {
          return (
            '<button type="button" class="mwq-choice-btn" data-mwq-ans="' + escHtml(opt) + '">' +
              '<span class="mwq-choice-num">' + (CIRCLED[idx] || (idx + 1)) + '</span>' +
              '<span class="mwq-choice-txt">' + escHtml(opt) + '</span>' +
            '</button>'
          );
        }).join('') +
        '</div>' +
        '<button type="button" class="w-primary-btn is-blue mwq-submit-btn" id="mwq-submit" disabled>✅ 정답 확인</button>'
      );
    }

    if (mode === 'compare') {
      return (
        '<div class="mwq-compare-grid" id="mwq-choices" style="grid-template-columns:repeat(' + choices.length + ',minmax(0,1fr));">' +
        choices.map(function (sym) {
          return '<button type="button" class="mwq-compare-btn" data-mwq-ans="' + escHtml(sym) + '">' + escHtml(sym) + '</button>';
        }).join('') +
        '</div>' +
        '<button type="button" class="w-primary-btn is-blue mwq-submit-btn" id="mwq-submit" disabled>✅ 정답 확인</button>'
      );
    }

    if (mode === 'calc-steps') {
      const firstStep = q.calcSteps[0] || {};
      const okLbl = q.calcSteps.length > 1 ? '다음 칸 ↵' : '정답!';
      return (
        '<div class="mwq-step-status" id="mwq-step-status">과정 1 / ' + q.calcSteps.length + ' · ' + escHtml(firstStep.label || '빈칸 입력') + '</div>' +
        '<div class="mwq-num-display is-empty" id="mwq-num-disp">' +
          '<span id="mwq-num-val">빈칸 입력</span>' +
        '</div>' +
        '<div class="mwq-keypad" id="mwq-keypad">' +
        ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(function (n) {
          return '<button type="button" class="mwq-kp-btn" data-key="' + n + '">' + n + '</button>';
        }).join('') +
        '<button type="button" class="mwq-kp-btn is-del" data-key="del">⌫ 지움</button>' +
        '<button type="button" class="mwq-kp-btn" data-key="0">0</button>' +
        '<button type="button" class="mwq-kp-btn is-ok" id="mwq-kp-ok" data-key="ok">' + okLbl + '</button>' +
        '</div>'
      );
    }

    if (mode === 'div-rem') {
      return (
        '<div class="mwq-qr-bar" id="mwq-qr-bar">' +
          '<button type="button" class="mwq-qr-slot is-active" data-qr-slot="q">' +
            '<span class="mwq-qr-lbl">몫</span>' +
            '<span class="mwq-qr-val" id="mwq-qr-q">?</span>' +
          '</button>' +
          '<span class="mwq-qr-dots">…</span>' +
          '<button type="button" class="mwq-qr-slot" data-qr-slot="r">' +
            '<span class="mwq-qr-lbl">나머지</span>' +
            '<span class="mwq-qr-val" id="mwq-qr-r">?</span>' +
          '</button>' +
        '</div>' +
        '<div class="mwq-keypad" id="mwq-keypad">' +
        ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(function (n) {
          return '<button type="button" class="mwq-kp-btn" data-key="' + n + '">' + n + '</button>';
        }).join('') +
        '<button type="button" class="mwq-kp-btn is-del" data-key="del">⌫ 지움</button>' +
        '<button type="button" class="mwq-kp-btn" data-key="0">0</button>' +
        '<button type="button" class="mwq-kp-btn is-ok" id="mwq-kp-ok" data-key="ok">다음 칸 ↵</button>' +
        '</div>'
      );
    }

    if (mode === 'keypad') {
      const unitTxt = q.answerUnit || q.unit || '';
      const dispHTML = isCalcInlineTyped
        ? ''
        : ('<div class="mwq-num-display is-empty" id="mwq-num-disp">' +
             '<span id="mwq-num-val">정답 입력</span>' +
             (unitTxt ? '<span class="mwq-num-unit">' + escHtml(unitTxt) + '</span>' : '') +
           '</div>');
      return (
        dispHTML +
        '<div class="mwq-keypad" id="mwq-keypad">' +
        ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(function (n) {
          return '<button type="button" class="mwq-kp-btn" data-key="' + n + '">' + n + '</button>';
        }).join('') +
        '<button type="button" class="mwq-kp-btn is-del" data-key="del">⌫ 지움</button>' +
        '<button type="button" class="mwq-kp-btn" data-key="0">0</button>' +
        '<button type="button" class="mwq-kp-btn is-ok" data-key="ok">정답!</button>' +
        '</div>'
      );
    }

    const unitPlaceholder = (q.answerUnit || q.unit) ? (' (' + escHtml(q.answerUnit || q.unit) + ')') : '';
    return (
      '<input type="text" class="mwq-text-input" id="mwq-text-input" placeholder="답을 입력하세요' + unitPlaceholder + '" autocomplete="off" />' +
      '<button type="button" class="w-primary-btn is-blue mwq-submit-btn" id="mwq-submit">✅ 정답 확인</button>'
    );
  }

  /* =========================================================
     1. 산 던전 통합 문제 모달 (연산 + 단원풀이 공용)
     ========================================================= */
  function openUnifiedQuestionModal(opts) {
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
    const useDirectMode = hasCalcSteps && !!opts._useDirectMode;
    const modeInfo = useDirectMode
      ? { mode: q.hasRemainderInput ? 'div-rem' : 'keypad', choices: [] }
      : rawModeInfo;
    const isCalcSteps = modeInfo.mode === 'calc-steps';
    const isDivRem = modeInfo.mode === 'div-rem';
    const isCalcInlineTyped = q.kind === 'calc' && modeInfo.mode === 'keypad' && !useDirectMode;
    const hasChoices = modeInfo.mode === 'choice' || modeInfo.mode === 'compare';
    const hints = (q.kind === 'unit' && Array.isArray(q.hints)) ? q.hints.filter(Boolean).slice(0, 2) : [];

    let typed = '';
    let stepIdx = 0;
    const stepFilled = {};
    let stepWrongIdx = -1;
    let stepBusy = false;
    let stepAdvanceTimer = null;
    let activeScratch = null;
    let qrActive = 'q';
    let qTyped = '';
    let rTyped = '';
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
    const modeToggleHTML = hasCalcSteps
      ? '<div class="sp-mode-toggle-row"><button type="button" class="sp-mode-toggle-btn" id="mwq-step-mode-toggle">' +
          (useDirectMode ? '🧩 과정 빈칸' : '📝 바로 답 입력') +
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
                  '<div class="mw-q-prompt">' + (q.prompt || '문제를 풀어 보세요.') + '</div>' +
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
        cleanup();
        openUnifiedQuestionModal(Object.assign({}, opts, {
          alreadyWrong: !firstTry,
          _useDirectMode: !useDirectMode,
          _silent: true
        }));
      });
    }

    function getPromptSpeechText() {
      if (global.MathBank && global.MathBank.speech && typeof global.MathBank.speech.getPromptSpeechText === 'function') {
        return global.MathBank.speech.getPromptSpeechText(q);
      }
      return stripHtml(q.prompt) || q.speechText || '';
    }

    function speakPromptNow() {
      if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
      const txt = getPromptSpeechText();
      if (txt) speakMixedText(txt);
    }

    function cleanup() {
      if (activeScratch) {
        try { activeScratch.destroy(); } catch (_) {}
        activeScratch = null;
      }
      if (stepAdvanceTimer) {
        clearTimeout(stepAdvanceTimer);
        stepAdvanceTimer = null;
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
    });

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
        speakMixedText(curHint);
      });
      bindTouchableSpeech(hintBox, function () {
        if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
        return currentHintText;
      });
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
        if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
        const speechTxt = formatChoiceSpeechText(selectedChoice, modeInfo.mode);
        if (speechTxt) speakMixedText(speechTxt);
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
      const steps = q.calcSteps;
      const statusEl = document.getElementById('mwq-step-status');
      const disp = document.getElementById('mwq-num-disp');
      const valEl = document.getElementById('mwq-num-val');
      const okBtn = document.getElementById('mwq-kp-ok');
      const kpEl = document.getElementById('mwq-keypad');

      function refreshStepUI(doFit) {
        const cur = steps[Math.min(stepIdx, steps.length - 1)];
        if (statusEl && cur) {
          statusEl.textContent = '과정 ' + (Math.min(stepIdx, steps.length - 1) + 1) + ' / ' + steps.length + ' · ' + (cur.label || '빈칸 입력');
        }
        if (okBtn) {
          okBtn.textContent = stepIdx < steps.length - 1 ? '다음 칸 ↵' : '정답!';
        }
        if (disp && valEl) {
          disp.classList.toggle('is-empty', !typed);
          valEl.textContent = typed || '빈칸 입력';
        }
        if (visWrap) {
          const target = visWrap.querySelector('.pc-fit-inner') || visWrap;
          target.innerHTML = renderUnifiedVisual(q, '', false, {
            activeStep: stepIdx,
            filled: stepFilled,
            typed: typed,
            wrongStep: stepWrongIdx,
            solved: locked
          });
          if (doFit) fitModalVisuals(root);
        }
      }

      function isStepCorrectNow(val, cur) {
        const pc = global.MathBank && global.MathBank.problemCard;
        return pc && pc.isStepAnswerCorrect
          ? pc.isStepAnswerCorrect(val, cur)
          : (normalizeAns(val) === normalizeAns(cur.expected));
      }

      function confirmCurrentStep(cur) {
        if (stepBusy || locked || !cur) return;
        if (isStepCorrectNow(typed, cur)) {
          stepBusy = true;
          stepFilled[stepIdx] = cur.display != null ? String(cur.display) : String(cur.expected);
          stepWrongIdx = -1;
          if (fbEl) { fbEl.className = 'quiz-feedback'; fbEl.textContent = ''; }
          if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
          refreshStepUI(false);
          if (stepAdvanceTimer) clearTimeout(stepAdvanceTimer);
          stepAdvanceTimer = setTimeout(function () {
            stepAdvanceTimer = null;
            stepBusy = false;
            typed = '';
            stepIdx++;
            if (locked) return;
            if (stepIdx >= steps.length) {
              stopAllTts();
              locked = true;
              refreshStepUI(false);
              locked = false;
              markSolved();
            } else {
              refreshStepUI(true);
            }
          }, 180);
        } else {
          stepBusy = true;
          stepWrongIdx = stepIdx;
          firstTry = false;
          onWrong();
          if (global.MythRPG && global.MythRPG.audio) global.MythRPG.audio.playGentleWrong();
          else if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playWrong();
          if (fbEl) {
            fbEl.className = 'quiz-feedback is-bad';
            fbEl.textContent = cur.hint || '앗, 이 빈칸을 다시 계산해 보자!';
          }
          if (cardEl) {
            cardEl.classList.remove('shake');
            void cardEl.offsetWidth;
            cardEl.classList.add('shake');
          }
          refreshStepUI(false);
          if (stepAdvanceTimer) clearTimeout(stepAdvanceTimer);
          stepAdvanceTimer = setTimeout(function () {
            stepAdvanceTimer = null;
            stepBusy = false;
            typed = '';
            if (locked) return;
            refreshStepUI(false);
          }, 300);
        }
      }

      function handleStepKey(k) {
        if (locked || stepBusy) return;
        const cur = steps[stepIdx];
        if (!cur) return;
        const expLen = Math.max(1, Number(cur.len) || String(cur.expected || '').length);
        const maxLen = Math.max(1, Math.min(6, expLen + 1));
        if (k === 'del') {
          if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
          typed = typed.slice(0, -1);
          stepWrongIdx = -1;
          refreshStepUI(false);
        } else if (k === 'ok') {
          if (!typed) return;
          confirmCurrentStep(cur);
        } else if (/^\d$/.test(k) && typed.length < maxLen) {
          typed += k;
          stepWrongIdx = -1;
          refreshStepUI(false);
          if (isStepCorrectNow(typed, cur) || typed.length >= expLen) {
            confirmCurrentStep(cur);
          } else if (global.MathBank && global.MathBank.sound) {
            global.MathBank.sound.playTap();
          }
        }
      }

      if (kpEl) {
        kpEl.addEventListener('click', function (e) {
          const btn = e.target.closest('[data-key]');
          if (!btn || locked) return;
          handleStepKey(btn.getAttribute('data-key'));
        });
      }
      var keypadHandler = handleStepKey;
    } else if (isDivRem) {
      const qrBar = document.getElementById('mwq-qr-bar');
      const qValEl = document.getElementById('mwq-qr-q');
      const rValEl = document.getElementById('mwq-qr-r');
      const okBtn = document.getElementById('mwq-kp-ok');
      const kpEl = document.getElementById('mwq-keypad');

      function refreshQR() {
        if (qValEl) qValEl.textContent = qTyped || '?';
        if (rValEl) rValEl.textContent = rTyped || '?';
        if (qrBar) {
          qrBar.querySelectorAll('[data-qr-slot]').forEach(function (b) {
            const s = b.getAttribute('data-qr-slot');
            b.classList.toggle('is-active', s === qrActive);
            b.classList.toggle('is-filled', s === 'q' ? !!qTyped : !!rTyped);
          });
        }
        if (okBtn) {
          okBtn.textContent = (qTyped && rTyped) ? '정답!' : (qrActive === 'q' ? '다음 칸 ↵' : '정답!');
        }
      }

      if (qrBar) {
        qrBar.addEventListener('click', function (e) {
          if (locked) return;
          const slotBtn = e.target.closest('[data-qr-slot]');
          if (!slotBtn) return;
          qrActive = slotBtn.getAttribute('data-qr-slot') === 'r' ? 'r' : 'q';
          refreshQR();
          if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
        });
      }

      function handleQRKey(k) {
        if (locked) return;
        if (k === 'del') {
          if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
          if (qrActive === 'r') {
            if (rTyped) rTyped = rTyped.slice(0, -1);
            else qrActive = 'q';
          } else {
            qTyped = qTyped.slice(0, -1);
          }
          refreshQR();
        } else if (k === 'ok') {
          if (qTyped && !rTyped) {
            qrActive = 'r';
            refreshQR();
            if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
          } else if (!qTyped && rTyped) {
            qrActive = 'q';
            refreshQR();
          } else if (qTyped && rTyped) {
            stopAllTts();
            if (checkAnswer(qTyped + '…' + rTyped, q)) {
              markSolved();
            } else {
              qTyped = '';
              rTyped = '';
              qrActive = 'q';
              refreshQR();
              markWrong();
            }
          }
        } else if (/^\d$/.test(k)) {
          if (qrActive === 'q' && qTyped.length < 4) {
            if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
            qTyped += k;
            refreshQR();
          } else if (qrActive === 'r' && rTyped.length < 2) {
            if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
            rTyped += k;
            refreshQR();
          }
        }
      }

      if (kpEl) {
        kpEl.addEventListener('click', function (e) {
          const btn = e.target.closest('[data-key]');
          if (!btn || locked) return;
          handleQRKey(btn.getAttribute('data-key'));
        });
      }
      var keypadHandler = handleQRKey;
      var switchQRSlot = function () {
        qrActive = qrActive === 'q' ? 'r' : 'q';
        refreshQR();
      };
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
      var keypadHandler = handleKey;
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
      if ((modeInfo.mode === 'keypad' || modeInfo.mode === 'calc-steps' || modeInfo.mode === 'div-rem') && typeof keypadHandler === 'function') {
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

  /* =========================================================
     2. 단원 퀴즈 모달(openUnitQuizModal)도 동일 규격으로 확장
     ========================================================= */
  function openUnifiedUnitQuizModal(opts) {
    opts = opts || {};
    const root = getModalRoot();
    const MB = global.MathBank;
    const onRewardCash = typeof opts.onRewardCash === 'function' ? opts.onRewardCash : function () {};
    const onClosed = typeof opts.onClosed === 'function' ? opts.onClosed : function () {};

    if (!root || !MB || !MB.interop || typeof MB.interop.requestUnitQuestions !== 'function') {
      if (root) root.innerHTML = '';
      onClosed();
      return;
    }

    const childId = opts.childId || (WorldApp.state && WorldApp.state.getActiveProfileId ? String(WorldApp.state.getActiveProfileId() || 'p1') : 'p1');
    const grade = Number(opts.grade || (WorldApp.state && WorldApp.state.getBankGrade ? WorldApp.state.getBankGrade() : (WorldApp.state && WorldApp.state.getGrade ? WorldApp.state.getGrade() : 1)));
    const count = Math.max(3, Math.min(10, Number(opts.count || 5)));

    root.innerHTML =
      '<div class="w-backdrop">' +
        '<div class="w-modal" role="dialog" aria-modal="true" aria-label="단원 퀴즈 불러오는 중">' +
          '<div class="w-modal-head"><h2 class="w-modal-title">📘 ' + grade + '학년 단원 퀴즈</h2></div>' +
          '<div class="w-modal-body" style="text-align:center;padding:28px 16px;font-weight:800;color:#1D4ED8;">' +
            '문제은행에서 ' + grade + '학년 단원 문제를 불러오는 중이에요...' +
          '</div>' +
        '</div>' +
      '</div>';

    MB.interop.requestUnitQuestions({
      childId: childId,
      grade: grade,
      levels: Array.isArray(opts.levels) && opts.levels.length ? opts.levels : [1, 2, 3],
      inputTypes: ['choice', 'keypad', 'compare', 'number'],
      count: count,
      prioritizeWrongRate: 0.3,
      applyParentOverrides: true
    }).then(function (pack) {
      const qs = (pack && Array.isArray(pack.questions)) ? pack.questions : [];
      if (!qs.length) {
        root.innerHTML =
          '<div class="w-backdrop">' +
            '<div class="w-modal" role="dialog" aria-modal="true" aria-label="단원 퀴즈 안내">' +
              '<div class="w-modal-head">' +
                '<h2 class="w-modal-title">📘 ' + grade + '학년 단원 퀴즈</h2>' +
                '<button type="button" class="w-close-btn" id="uq-empty-close" aria-label="닫기">✕</button>' +
              '</div>' +
              '<div class="w-modal-body" style="text-align:center;padding:22px 14px;line-height:1.6;">' +
                '<div style="font-size:30px;margin-bottom:8px;">🗂️</div>' +
                '<b>출제할 단원 문제가 아직 없어요.</b><br/>' +
                '문제은행 앱의 <b>[DB·연동]</b> 탭에서 ' + grade + '학년 단원 연동을 켜 주세요.' +
                '<button type="button" class="w-primary-btn is-blue" id="uq-empty-ok" style="width:100%;margin-top:14px;">돌아가기</button>' +
              '</div>' +
            '</div>' +
          '</div>';
        const closeEmpty = function () { root.innerHTML = ''; onClosed(); };
        document.getElementById('uq-empty-close').addEventListener('click', closeEmpty);
        document.getElementById('uq-empty-ok').addEventListener('click', closeEmpty);
        return;
      }

      const records = [];
      let qIdx = 0;
      let totalCash = 0;
      let firstTryCorrectCount = 0;
      let activeCleanup = function () { stopAllTts(); };

      function finishSession(completedAll) {
        if (typeof activeCleanup === 'function') activeCleanup();
        if (records.length > 0 && MB.interop && MB.interop.reportExternalResult) {
          Promise.resolve(MB.interop.reportExternalResult({
            childId: childId,
            source: 'math_world_unit',
            sessionId: 'MW-UNIT-' + (pack.seed || Date.now()),
            title: '수학월드 ' + grade + '학년 단원 퀴즈',
            playedAt: new Date().toISOString(),
            grade: grade,
            items: records
          })).catch(function () {});
        }
        if (!completedAll) {
          root.innerHTML = '';
          onClosed();
          return;
        }
        if (MB.sound) {
          MB.sound.playVictory();
          if (MB.sound.burstConfetti) MB.sound.burstConfetti(28);
        }
        root.innerHTML =
          '<div class="w-backdrop">' +
            '<div class="w-modal" role="dialog" aria-modal="true" aria-label="단원 퀴즈 완료">' +
              '<div class="w-modal-head"><h2 class="w-modal-title">📘 ' + grade + '학년 단원 퀴즈 완료!</h2></div>' +
              '<div class="w-modal-body">' +
                '<div class="result-box">' +
                  '<div class="result-big-ico">🎓</div>' +
                  '<h3 class="result-headline">' + firstTryCorrectCount + ' / ' + qs.length + ' 문제 첫 시도 정답!</h3>' +
                  '<div class="result-stat-grid">' +
                    '<div class="result-stat-card"><div class="result-stat-label">정답 수</div><div class="result-stat-val">⭕ ' + firstTryCorrectCount + '개</div></div>' +
                    '<div class="result-stat-card"><div class="result-stat-label">획득 캐쉬</div><div class="result-stat-val">💰 +' + totalCash + '</div></div>' +
                  '</div>' +
                  '<button type="button" class="w-primary-btn is-green" id="uq-retry" style="width:100%;">📘 새 단원 문제 한 번 더!</button>' +
                  '<button type="button" class="w-primary-btn is-blue" id="uq-exit" style="width:100%;margin-top:6px;">🏝️ 메인 섬으로 돌아가기</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>';
        document.getElementById('uq-retry').addEventListener('click', function () {
          openUnifiedUnitQuizModal(opts);
        });
        document.getElementById('uq-exit').addEventListener('click', function () {
          root.innerHTML = '';
          onClosed();
        });
      }

      function renderCurrent() {
        const q = Object.assign({ kind: 'unit' }, qs[qIdx]);
        const modeInfo = detectInputMode(q);
        const hasChoices = modeInfo.mode === 'choice' || modeInfo.mode === 'compare';
        const hints = Array.isArray(q.hints) ? q.hints.filter(Boolean).slice(0, 2) : [];
        let answered = false;
        let selectedVal = null;
        let typed = '';
        let hintIdx = 0;
        let currentHintText = '';
        let expSpeechText = '';
        let choicesLocked = hasChoices;
        let choiceUnlockTimer = null;
        let autoReadTimer = null;

        function cleanupCurrent() {
          if (autoReadTimer) {
            clearTimeout(autoReadTimer);
            autoReadTimer = null;
          }
          if (choiceUnlockTimer) {
            clearTimeout(choiceUnlockTimer);
            choiceUnlockTimer = null;
          }
          stopAllTts();
        }

        if (typeof activeCleanup === 'function') activeCleanup();
        activeCleanup = cleanupCurrent;

        const visualHTML = renderUnifiedVisual(q, '', false);
        const inputAreaHtml = buildInputAreaHTML(modeInfo, q, false);

        root.innerHTML =
          '<div class="w-backdrop">' +
            '<div class="w-modal quiz-modal mwq-modal" role="dialog" aria-modal="true" aria-label="단원 퀴즈">' +
              '<div class="w-modal-head quiz-head">' +
                '<h2 class="w-modal-title">📘 단원 퀴즈 (' + (qIdx + 1) + ' / ' + qs.length + ')</h2>' +
                '<button type="button" class="w-close-btn" id="q-close" aria-label="닫기">✕</button>' +
              '</div>' +
              '<div class="mwq-body">' +
                '<section class="mwq-question-pane">' +
                  '<div class="mwq-meta-row">' +
                    '<div class="mwq-meta-left">' +
                      '<span class="quiz-stage-tag">Lv.' + (q.effectiveLevel || q.level || 1) + ' · ' + escHtml(q.unitId || '') + '</span>' +
                    '</div>' +
                    '<div class="mwq-meta-tools">' +
                      (hints.length ? '<button type="button" class="mwq-tool-btn" id="uq-hint-btn">💡 힌트 0/' + hints.length + '</button>' : '') +
                    '</div>' +
                  '</div>' +
                  '<div class="mw-q-card" id="uq-card" role="button" tabindex="0" aria-label="문제 다시 듣기" style="cursor:pointer;touch-action:manipulation;">' +
                    '<div class="mw-q-prompt">' + (q.prompt || '') + '</div>' +
                    (visualHTML ? '<div class="mw-q-visual">' + visualHTML + '</div>' : '') +
                  '</div>' +
                  (hints.length ? '<div class="mwq-hint-box is-hidden" id="uq-hint-box" role="button" tabindex="0" aria-label="힌트 다시 듣기" style="cursor:pointer;touch-action:manipulation;"></div>' : '') +
                '</section>' +
                '<section class="mwq-answer-pane">' +
                  '<div id="uq-input-wrap">' + inputAreaHtml + '</div>' +
                  '<div class="quiz-feedback" id="uq-fb"></div>' +
                  '<div class="mwq-exp-box is-hidden" id="uq-exp" role="button" tabindex="0" aria-label="해설 다시 듣기" style="cursor:pointer;touch-action:manipulation;"></div>' +
                  '<button type="button" class="w-primary-btn is-green is-hidden" id="uq-next" style="width:100%;">' + (qIdx + 1 < qs.length ? '➡️ 다음 문제' : '🎓 결과 보기') + '</button>' +
                '</section>' +
              '</div>' +
            '</div>' +
          '</div>';

        fitModalVisuals(root);

        function getPromptSpeechText() {
          if (global.MathBank && global.MathBank.speech && typeof global.MathBank.speech.getPromptSpeechText === 'function') {
        return global.MathBank.speech.getPromptSpeechText(q);
      }
      return stripHtml(q.prompt) || q.speechText || '';
        }

        const st = (WorldApp.state && WorldApp.state.get) ? WorldApp.state.get().settings : {};
        if (st && st.autoRead && !st.muted) {
          autoReadTimer = setTimeout(function () {
            autoReadTimer = null;
            const txt = getPromptSpeechText();
            if (txt) speakMixedText(txt);
          }, 120);
        }

        document.getElementById('q-close').addEventListener('click', function () {
          cleanupCurrent();
          finishSession(false);
        });

        bindTouchableSpeech(document.getElementById('uq-card'), function () {
          if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
          return getPromptSpeechText();
        });

        const hintBtn = document.getElementById('uq-hint-btn');
        const hintBox = document.getElementById('uq-hint-box');
        if (hintBtn && hintBox && hints.length) {
          hintBtn.addEventListener('click', function () {
            if (answered) return;
            const cur = hints[Math.min(hintIdx, hints.length - 1)];
            if (hintIdx < hints.length) hintIdx++;
            currentHintText = cur;
            hintBtn.textContent = '💡 힌트 ' + hintIdx + '/' + hints.length;
            hintBtn.classList.add('is-hint-active');
            hintBox.textContent = '💡 ' + cur;
            hintBox.classList.remove('is-hidden');
            if (MB.sound && MB.sound.playHint) MB.sound.playHint();
            if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
            const cleanHint = String(cur || '').replace(/^\s*(?:💡\s*)?(?:힌트(?:예요)?\s*[.:：\-]?\s*)/, '').trim() || String(cur || '').trim();
            currentHintText = cleanHint;
            speakMixedText(cleanHint);
          });
          bindTouchableSpeech(hintBox, function () {
            if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
            return currentHintText;
          });
        }

        const fbEl = document.getElementById('uq-fb');
        const expEl = document.getElementById('uq-exp');
        const nextBtn = document.getElementById('uq-next');

        bindTouchableSpeech(expEl, function () {
          if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
          return expSpeechText;
        });

        function submitVal(val) {
          if (answered || !normalizeAns(val)) return;
          answered = true;
          if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
          if (choiceUnlockTimer) { clearTimeout(choiceUnlockTimer); choiceUnlockTimer = null; }
          stopAllTts();

          const ok = checkAnswer(val, q);
          const usedHints = hintIdx > 0;
          const outcome = ok ? (usedHints ? 'unsure' : 'correct') : 'wrong';

          if (hasChoices) {
            root.querySelectorAll('[data-mwq-ans]').forEach(function (b) {
              b.disabled = true;
              const v = b.getAttribute('data-mwq-ans');
              if (checkAnswer(v, q)) b.classList.add('is-correct');
              else if (v === selectedVal && !ok) b.classList.add('is-wrong');
            });
            const sb = document.getElementById('mwq-submit');
            if (sb) sb.classList.add('is-hidden');
          } else {
            const iw = document.getElementById('uq-input-wrap');
            if (iw) iw.style.display = 'none';
          }

          if (ok) {
            if (!usedHints) firstTryCorrectCount++;
            const gain = Number(onRewardCash(5) || 5);
            totalCash += gain;
            if (MB.sound) MB.sound.playCorrect();
            fbEl.className = 'quiz-feedback is-ok';
            fbEl.textContent = usedHints ? ('👏 힌트로 해결했어요! +' + gain + ' 캐쉬') : ('🎉 정답이에요! +' + gain + ' 캐쉬!');
          } else {
            if (global.MythRPG && global.MythRPG.audio) global.MythRPG.audio.playGentleWrong();
            else if (MB.sound) MB.sound.playWrong();
            fbEl.className = 'quiz-feedback is-bad';
            fbEl.textContent = '아쉬워요! 정답은 「' + (q.answerDisplay || q.answer) + '」 이에요.';
          }

          records.push({
            kind: 'unit',
            grade: grade,
            drillTopicId: null,
            drillStyle: null,
            unitId: q.unitId || null,
            lessonId: q.lessonId || null,
            templateId: q.templateId || null,
            level: Number(q.effectiveLevel || q.level || 1),
            misconception: !!q.misconception,
            fp: q.fp || ('mw_u_' + qIdx),
            result: outcome,
            firstTry: ok && !usedHints,
            prompt: q.prompt || '',
            answer: String(q.answerDisplay || q.answer || ''),
            visual: q.visual || null
          });

          const rawExp = q.explanation || ('정답은 ' + escHtml(q.answerDisplay || q.answer) + '입니다.');
          expEl.innerHTML = '<b>해설:</b> ' + rawExp;
          expSpeechText = stripHtml(expEl.textContent);
          expEl.classList.remove('is-hidden');
          nextBtn.classList.remove('is-hidden');
        }

        if (hasChoices) {
          const wrap = document.getElementById('mwq-choices');
          const sb = document.getElementById('mwq-submit');
          if (wrap) {
            wrap.classList.add('is-tap-locked');
            wrap.querySelectorAll('[data-mwq-ans]').forEach(function (b) {
              b.disabled = true;
            });
            choiceUnlockTimer = setTimeout(function () {
              choiceUnlockTimer = null;
              choicesLocked = false;
              wrap.classList.remove('is-tap-locked');
              if (!answered) {
                wrap.querySelectorAll('[data-mwq-ans]').forEach(function (b) {
                  b.disabled = false;
                });
              }
            }, 850);
          }
          wrap.addEventListener('click', function (e) {
            if (answered || choicesLocked) return;
            const b = e.target.closest('[data-mwq-ans]');
            if (!b) return;
            selectedVal = b.getAttribute('data-mwq-ans');
            wrap.querySelectorAll('[data-mwq-ans]').forEach(function (it) {
              it.classList.toggle('is-selected', it === b);
            });
            sb.disabled = false;
            if (MB.sound) MB.sound.playTap();
            if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
            const speechTxt = formatChoiceSpeechText(selectedVal, modeInfo.mode);
            if (speechTxt) speakMixedText(speechTxt);
          });
          sb.addEventListener('click', function () {
            if (answered || choicesLocked || !selectedVal) return;
            submitVal(selectedVal);
          });
        } else if (modeInfo.mode === 'keypad') {
          const disp = document.getElementById('mwq-num-disp');
          const valEl = document.getElementById('mwq-num-val');
          const kp = document.getElementById('mwq-keypad');
          kp.addEventListener('click', function (e) {
            const btn = e.target.closest('[data-key]');
            if (!btn || answered) return;
            const k = btn.getAttribute('data-key');
            if (MB.sound) MB.sound.playTap();
            if (k === 'del') {
              typed = typed.slice(0, -1);
            } else if (k === 'ok') {
              submitVal(typed);
              return;
            } else if (/^\d$/.test(k) && typed.length < 6) {
              typed += k;
            }
            if (disp && valEl) {
              disp.classList.toggle('is-empty', !typed);
              valEl.textContent = typed || '정답 입력';
            }
          });
        } else {
          const ti = document.getElementById('mwq-text-input');
          const sb = document.getElementById('mwq-submit');
          sb.addEventListener('click', function () { submitVal(ti ? ti.value : ''); });
        }

        nextBtn.addEventListener('click', function () {
          cleanupCurrent();
          qIdx++;
          if (qIdx >= qs.length) finishSession(true);
          else renderCurrent();
        });
      }

      renderCurrent();
    }).catch(function () {
      root.innerHTML = '';
      onClosed();
    });
  }

  // 기존 WorldApp.quiz / WorldApp.bankBridge 인터페이스에 안전하게 연결
  WorldApp.quiz = WorldApp.quiz || {};
  WorldApp.quiz.openQuestionModal = openUnifiedQuestionModal;
  WorldApp.quiz.openUnitQuizModal = openUnifiedUnitQuizModal;
  if (WorldApp.bankBridge) {
    WorldApp.bankBridge.openUnitQuizModal = openUnifiedUnitQuizModal;
  }
})(window);
