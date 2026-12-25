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

  let activeSpeechRole = '';

  function isSpeechActive() {
    if (global.MathBank && global.MathBank.speech && typeof global.MathBank.speech.isSpeaking === 'function') {
      if (global.MathBank.speech.isSpeaking()) return true;
    }
    try {
      if (typeof global.speechSynthesis !== 'undefined' && global.speechSynthesis && (global.speechSynthesis.speaking || global.speechSynthesis.pending)) {
        return true;
      }
    } catch (_) {}
    return false;
  }

  function isPromptSpeaking(pendingAutoTimer) {
    return (activeSpeechRole === 'prompt' && isSpeechActive()) || !!pendingAutoTimer;
  }

  function stopAllTts() {
    activeSpeechRole = '';
    if (WorldApp.pokemonDex && typeof WorldApp.pokemonDex.stopSpeech === 'function') {
      try { WorldApp.pokemonDex.stopSpeech(); } catch (_) {}
    }
    if (global.MathBank && global.MathBank.speech && typeof global.MathBank.speech.stop === 'function') {
      try { global.MathBank.speech.stop(); } catch (_) {}
    }
    if (typeof global.speechSynthesis !== 'undefined' && global.speechSynthesis) {
      try {
        if (global.speechSynthesis.speaking || global.speechSynthesis.pending) {
          global.speechSynthesis.cancel();
        }
      } catch (_) {}
    }
  }

  function speakMixedText(rawText, role) {
    stopAllTts();
    if (!rawText || isMuted()) return;
    const text = String(rawText).trim();
    if (!text) return;
    activeSpeechRole = role || 'prompt';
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

  function speakChoiceIfAllowed(val, mode, pendingAutoTimer) {
    if (isMuted() || isPromptSpeaking(pendingAutoTimer)) return;
    const speechTxt = formatChoiceSpeechText(val, mode);
    if (!speechTxt) return;
    const shouldSpeak = (global.MathBank && global.MathBank.speech && typeof global.MathBank.speech.shouldSpeakChoice === 'function')
      ? global.MathBank.speech.shouldSpeakChoice(speechTxt)
      : /[가-힣ㄱ-ㅎㅏ-ㅣ㉠-㉭A-Za-z]/.test(speechTxt);
    if (!shouldSpeak) return;
    speakMixedText(speechTxt, 'choice');
  }

  function bindTouchableSpeech(el, getTextFn, opts) {
    if (!el) return;
    const ignoreWhileSpeaking = !!(opts && opts.ignoreWhileSpeaking);
    const role = (opts && opts.role) || 'prompt';
    const trigger = function () {
      if (ignoreWhileSpeaking && isSpeechActive()) return;
      const txt = getTextFn();
      if (txt) speakMixedText(txt, role);
    };
    el.addEventListener('click', trigger);
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        trigger();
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
    if (q.inputType === 'decimal') {
      return { mode: 'decimal', choices: [] };
    }
    if (q.inputType === 'multi-slot' && Array.isArray(q.slots) && q.slots.length >= 2) {
      return { mode: 'multi-slot', choices: [] };
    }
    if (q.inputType === 'fraction') {
      return { mode: 'fraction', choices: [] };
    }
    if (q.inputType === 'chip-pad' && Array.isArray(q.chips) && q.chips.length > 0) {
      return { mode: 'chip-pad', choices: [] };
    }
    if (q.inputType === 'equation') {
      return { mode: 'equation', choices: [] };
    }
    const normA = normalizeAns(q.answer);
    const unit = normalizeAns(q.answerUnit || q.unit || '');
    const stripped = (unit && normA.endsWith(unit)) ? normA.slice(0, -unit.length) : normA;
    if (q.kind === 'calc' || /^\d+$/.test(normA) || /^\d+$/.test(stripped)) {
      return { mode: 'keypad', choices: [] };
    }
    return { mode: 'text', choices: [] };
  }

  function isExtendedMode(mode) {
    return mode === 'decimal' || mode === 'multi-slot' || mode === 'fraction' || mode === 'chip-pad' || mode === 'equation';
  }

  function formatAnswerDisplay(q) {
    if (q.answerDisplay != null && q.answerDisplay !== '') return String(q.answerDisplay);
    if (Array.isArray(q.answer)) {
      if (Array.isArray(q.slots) && q.slots.length) {
        return q.slots.map(function (s, i) {
          return String(q.answer[i] != null ? q.answer[i] : '') + (s.label ? (' ' + s.label) : '');
        }).join(' ');
      }
      return q.answer.join(', ');
    }
    return String(q.answer != null ? q.answer : '');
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

    if (mode === 'decimal') {
      const unitTxt = q.answerUnit || q.unit || '';
      return (
        '<div class="mwq-ext-wrap">' +
          '<div class="mwq-num-display is-empty" id="mwq-num-disp">' +
            '<span id="mwq-num-val">소수 입력</span>' +
            (unitTxt ? '<span class="mwq-num-unit">' + escHtml(unitTxt) + '</span>' : '') +
          '</div>' +
          '<div class="mwq-keypad" id="mwq-keypad">' +
          ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(function (n) {
            return '<button type="button" class="mwq-kp-btn" data-key="' + n + '">' + n + '</button>';
          }).join('') +
          '<button type="button" class="mwq-kp-btn is-dot" data-key=".">.</button>' +
          '<button type="button" class="mwq-kp-btn" data-key="0">0</button>' +
          '<button type="button" class="mwq-kp-btn is-del" data-key="del">⌫ 지움</button>' +
          '</div>' +
          '<button type="button" class="w-primary-btn is-blue mwq-submit-btn" id="mwq-submit" disabled>✅ 정답 확인</button>' +
        '</div>'
      );
    }

    if (mode === 'multi-slot') {
      return (
        '<div class="mwq-ext-wrap">' +
          '<div class="mwq-mslot-bar" id="mwq-mslot-bar">' +
            q.slots.map(function (s, idx) {
              return (
                '<button type="button" class="mwq-mslot-item' + (idx === 0 ? ' is-active' : '') + '" data-mslot-idx="' + idx + '">' +
                  '<span class="mwq-mslot-val" id="mwq-mslot-val-' + idx + '">?</span>' +
                  (s.label ? '<span class="mwq-mslot-unit">' + escHtml(s.label) + '</span>' : '') +
                '</button>'
              );
            }).join('') +
          '</div>' +
          '<div class="mwq-keypad" id="mwq-keypad">' +
          ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(function (n) {
            return '<button type="button" class="mwq-kp-btn" data-key="' + n + '">' + n + '</button>';
          }).join('') +
          '<button type="button" class="mwq-kp-btn is-del" data-key="del">⌫ 지움</button>' +
          '<button type="button" class="mwq-kp-btn" data-key="0">0</button>' +
          '<button type="button" class="mwq-kp-btn is-ok" id="mwq-kp-ok" data-key="ok">다음 칸 ↵</button>' +
          '</div>' +
        '</div>'
      );
    }

    if (mode === 'fraction') {
      const hasWhole = String(q.answer || '').trim().indexOf(' ') !== -1;
      const initFocus = (q.fractionFocus === 'num' || (hasWhole && q.fractionFocus === 'whole')) ? q.fractionFocus : 'den';
      return (
        '<div class="mwq-ext-wrap">' +
          '<div class="mwq-frac-wrap" id="mwq-frac-bar">' +
            (hasWhole
              ? '<button type="button" class="mwq-frac-slot is-whole' + (initFocus === 'whole' ? ' is-active' : '') + '" data-frac-slot="whole">' +
                  '<span class="mwq-frac-lbl">자연수</span>' +
                  '<span class="mwq-frac-val" id="mwq-frac-whole">?</span>' +
                '</button>'
              : '') +
            '<div class="mwq-frac-stack">' +
              '<button type="button" class="mwq-frac-slot' + (initFocus === 'num' ? ' is-active' : '') + '" data-frac-slot="num">' +
                '<span class="mwq-frac-lbl">분자</span>' +
                '<span class="mwq-frac-val" id="mwq-frac-num">?</span>' +
              '</button>' +
              '<span class="mwq-frac-line"></span>' +
              '<button type="button" class="mwq-frac-slot' + (initFocus === 'den' ? ' is-active' : '') + '" data-frac-slot="den">' +
                '<span class="mwq-frac-lbl">분모</span>' +
                '<span class="mwq-frac-val" id="mwq-frac-den">?</span>' +
              '</button>' +
            '</div>' +
            '<button type="button" class="mwq-frac-toggle" id="mwq-frac-toggle">분자 ↔ 분모</button>' +
          '</div>' +
          '<div class="mwq-keypad" id="mwq-keypad">' +
          ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(function (n) {
            return '<button type="button" class="mwq-kp-btn" data-key="' + n + '">' + n + '</button>';
          }).join('') +
          '<button type="button" class="mwq-kp-btn is-del" data-key="del">⌫ 지움</button>' +
          '<button type="button" class="mwq-kp-btn" data-key="0">0</button>' +
          '<button type="button" class="mwq-kp-btn is-ok" id="mwq-kp-ok" data-key="ok">다음 칸 ↵</button>' +
          '</div>' +
        '</div>'
      );
    }

    if (mode === 'chip-pad') {
      return (
        '<div class="mwq-ext-wrap">' +
          '<div class="mwq-chip-display">' +
            '<div class="mwq-chip-picked is-empty" id="mwq-chip-picked">아래 칩을 눌러 답을 완성하세요</div>' +
            '<div class="mwq-chip-actions">' +
              '<button type="button" class="mwq-mini-act-btn" id="mwq-chip-back">⌫</button>' +
              '<button type="button" class="mwq-mini-act-btn" id="mwq-chip-clear">전체 지움</button>' +
            '</div>' +
          '</div>' +
          '<div class="mwq-chip-grid" id="mwq-chip-grid">' +
            q.chips.map(function (c) {
              return '<button type="button" class="mwq-chip-btn" data-mwq-chip="' + escHtml(c) + '">' + escHtml(c) + '</button>';
            }).join('') +
          '</div>' +
          '<button type="button" class="w-primary-btn is-blue mwq-submit-btn" id="mwq-submit" disabled>✅ 정답 확인</button>' +
        '</div>'
      );
    }

    if (mode === 'equation') {
      const ops = (Array.isArray(q.ops) && q.ops.length) ? q.ops : ['+', '−', '='];
      return (
        '<div class="mwq-ext-wrap">' +
          '<div class="mwq-eq-display">' +
            '<div class="mwq-eq-text is-empty" id="mwq-eq-text">식 입력<span class="mwq-eq-cursor"></span></div>' +
            '<div class="mwq-chip-actions">' +
              '<button type="button" class="mwq-mini-act-btn" id="mwq-eq-back">⌫</button>' +
              '<button type="button" class="mwq-mini-act-btn" id="mwq-eq-clear">전체 지움</button>' +
            '</div>' +
          '</div>' +
          '<div class="mwq-eq-ops" id="mwq-eq-ops">' +
            ops.map(function (op) {
              return '<button type="button" class="mwq-eq-op-btn" data-mwq-op="' + escHtml(op) + '">' + escHtml(op) + '</button>';
            }).join('') +
          '</div>' +
          '<div class="mwq-keypad" id="mwq-keypad">' +
          ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(function (n) {
            return '<button type="button" class="mwq-kp-btn" data-key="' + n + '">' + n + '</button>';
          }).join('') +
          '<button type="button" class="mwq-kp-btn is-del" data-key="del">⌫ 지움</button>' +
          '<button type="button" class="mwq-kp-btn" data-key="0">0</button>' +
          '<button type="button" class="mwq-kp-btn is-ok" data-key="ok">정답 확인</button>' +
          '</div>' +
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

  function bindExtendedInputMode(mode, q, hooks) {
    const isLocked = hooks.isLocked || function () { return false; };
    const onSubmit = hooks.onSubmit || function () {};
    const onTap = hooks.onTap || function () {
      if (global.MathBank && global.MathBank.sound && global.MathBank.sound.playTap) {
        global.MathBank.sound.playTap();
      }
    };

    if (mode === 'decimal') {
      const disp = document.getElementById('mwq-num-disp');
      const valEl = document.getElementById('mwq-num-val');
      const kp = document.getElementById('mwq-keypad');
      const sb = document.getElementById('mwq-submit');
      let typed = '';
      function refresh() {
        if (disp && valEl) {
          disp.classList.toggle('is-empty', !typed);
          valEl.textContent = typed || '소수 입력';
        }
        if (sb) sb.disabled = (!typed || typed === '.');
      }
      function handleKey(k) {
        if (isLocked()) return;
        if (k === 'del') {
          typed = typed.slice(0, -1);
          refresh();
          onTap();
        } else if (k === 'ok') {
          if (typed && typed !== '.') onSubmit(typed);
        } else if (k === '.') {
          if (typed.indexOf('.') === -1 && typed.length < 7) {
            typed = typed ? (typed + '.') : '0.';
            refresh();
            onTap();
          }
        } else if (/^\d$/.test(k) && typed.length < 8) {
          typed += k;
          refresh();
          onTap();
        }
      }
      if (kp) {
        kp.addEventListener('click', function (e) {
          const btn = e.target.closest('[data-key]');
          if (!btn || isLocked()) return;
          handleKey(btn.getAttribute('data-key'));
        });
      }
      if (sb) {
        sb.addEventListener('click', function () {
          if (!isLocked() && typed && typed !== '.') onSubmit(typed);
        });
      }
      return {
        reset: function () { typed = ''; refresh(); },
        onKeyDown: function (e) {
          if (e.key >= '0' && e.key <= '9') { e.preventDefault(); handleKey(e.key); }
          else if (e.key === '.') { e.preventDefault(); handleKey('.'); }
          else if (e.key === 'Backspace') { e.preventDefault(); handleKey('del'); }
          else if (e.key === 'Enter') { e.preventDefault(); handleKey('ok'); }
        }
      };
    }

    if (mode === 'multi-slot') {
      const bar = document.getElementById('mwq-mslot-bar');
      const okBtn = document.getElementById('mwq-kp-ok');
      const kp = document.getElementById('mwq-keypad');
      const slots = q.slots;
      const vals = slots.map(function () { return ''; });
      let activeIdx = 0;
      function refresh() {
        slots.forEach(function (s, idx) {
          const el = document.getElementById('mwq-mslot-val-' + idx);
          if (el) el.textContent = vals[idx] || '?';
        });
        if (bar) {
          bar.querySelectorAll('[data-mslot-idx]').forEach(function (b) {
            const i = Number(b.getAttribute('data-mslot-idx'));
            b.classList.toggle('is-active', i === activeIdx);
            b.classList.toggle('is-filled', !!vals[i]);
          });
        }
        if (okBtn) okBtn.textContent = vals.every(Boolean) ? '정답 확인' : '다음 칸 ↵';
      }
      if (bar) {
        bar.addEventListener('click', function (e) {
          if (isLocked()) return;
          const b = e.target.closest('[data-mslot-idx]');
          if (!b) return;
          activeIdx = Math.max(0, Math.min(slots.length - 1, Number(b.getAttribute('data-mslot-idx'))));
          refresh();
          onTap();
        });
      }
      function handleKey(k) {
        if (isLocked()) return;
        if (k === 'del') {
          if (vals[activeIdx]) vals[activeIdx] = vals[activeIdx].slice(0, -1);
          else if (activeIdx > 0) activeIdx--;
          refresh();
          onTap();
        } else if (k === 'ok') {
          const emptyIdx = vals.findIndex(function (v) { return !v; });
          if (emptyIdx !== -1) {
            activeIdx = emptyIdx;
            refresh();
            onTap();
          } else {
            onSubmit(vals.slice());
          }
        } else if (/^\d$/.test(k)) {
          const maxLen = Math.max(1, Number(slots[activeIdx].maxLen) || 3);
          if (vals[activeIdx].length < maxLen) {
            vals[activeIdx] += k;
            refresh();
            onTap();
          }
        }
      }
      if (kp) {
        kp.addEventListener('click', function (e) {
          const btn = e.target.closest('[data-key]');
          if (!btn || isLocked()) return;
          handleKey(btn.getAttribute('data-key'));
        });
      }
      return {
        reset: function () {
          for (let i = 0; i < vals.length; i++) vals[i] = '';
          activeIdx = 0;
          refresh();
        },
        onKeyDown: function (e) {
          if (e.key >= '0' && e.key <= '9') { e.preventDefault(); handleKey(e.key); }
          else if (e.key === 'Backspace') { e.preventDefault(); handleKey('del'); }
          else if (e.key === 'Enter') { e.preventDefault(); handleKey('ok'); }
          else if (e.key === 'Tab' || e.key === 'ArrowRight') {
            e.preventDefault(); activeIdx = (activeIdx + 1) % slots.length; refresh();
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault(); activeIdx = (activeIdx - 1 + slots.length) % slots.length; refresh();
          }
        }
      };
    }

    if (mode === 'fraction') {
      const bar = document.getElementById('mwq-frac-bar');
      const toggleBtn = document.getElementById('mwq-frac-toggle');
      const okBtn = document.getElementById('mwq-kp-ok');
      const kp = document.getElementById('mwq-keypad');
      const hasWhole = String(q.answer || '').trim().indexOf(' ') !== -1;
      const slotOrder = hasWhole ? ['whole', 'den', 'num'] : ['den', 'num'];
      const initFocus = (q.fractionFocus === 'num' || (hasWhole && q.fractionFocus === 'whole')) ? q.fractionFocus : 'den';
      let active = initFocus;
      const vals = { whole: '', num: '', den: '' };
      function refresh() {
        ['whole', 'num', 'den'].forEach(function (k) {
          const el = document.getElementById('mwq-frac-' + k);
          if (el) el.textContent = vals[k] || '?';
        });
        if (bar) {
          bar.querySelectorAll('[data-frac-slot]').forEach(function (b) {
            const s = b.getAttribute('data-frac-slot');
            b.classList.toggle('is-active', s === active);
            b.classList.toggle('is-filled', !!vals[s]);
          });
        }
        const ready = vals.num && vals.den && (!hasWhole || vals.whole);
        if (okBtn) okBtn.textContent = ready ? '정답 확인' : '다음 칸 ↵';
      }
      if (bar) {
        bar.addEventListener('click', function (e) {
          if (isLocked()) return;
          const b = e.target.closest('[data-frac-slot]');
          if (!b) return;
          active = b.getAttribute('data-frac-slot');
          refresh();
          onTap();
        });
      }
      if (toggleBtn) {
        toggleBtn.addEventListener('click', function () {
          if (isLocked()) return;
          active = active === 'den' ? 'num' : 'den';
          refresh();
          onTap();
        });
      }
      function handleKey(k) {
        if (isLocked()) return;
        if (k === 'del') {
          if (vals[active]) vals[active] = vals[active].slice(0, -1);
          else active = active === 'num' ? 'den' : (hasWhole && active === 'den' ? 'whole' : active);
          refresh();
          onTap();
        } else if (k === 'ok') {
          if (!vals.den) { active = 'den'; refresh(); }
          else if (!vals.num) { active = 'num'; refresh(); }
          else if (hasWhole && !vals.whole) { active = 'whole'; refresh(); }
          else {
            onSubmit(hasWhole ? (vals.whole + ' ' + vals.num + '/' + vals.den) : (vals.num + '/' + vals.den));
          }
        } else if (/^\d$/.test(k) && vals[active].length < 3) {
          vals[active] += k;
          refresh();
          onTap();
        }
      }
      if (kp) {
        kp.addEventListener('click', function (e) {
          const btn = e.target.closest('[data-key]');
          if (!btn || isLocked()) return;
          handleKey(btn.getAttribute('data-key'));
        });
      }
      return {
        reset: function () { vals.whole = ''; vals.num = ''; vals.den = ''; active = initFocus; refresh(); },
        onKeyDown: function (e) {
          if (e.key >= '0' && e.key <= '9') { e.preventDefault(); handleKey(e.key); }
          else if (e.key === 'Backspace') { e.preventDefault(); handleKey('del'); }
          else if (e.key === 'Enter') { e.preventDefault(); handleKey('ok'); }
          else if (e.key === 'Tab' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            active = slotOrder[(slotOrder.indexOf(active) + 1) % slotOrder.length];
            refresh();
          }
        }
      };
    }

    if (mode === 'chip-pad') {
      const pickedEl = document.getElementById('mwq-chip-picked');
      const gridEl = document.getElementById('mwq-chip-grid');
      const backBtn = document.getElementById('mwq-chip-back');
      const clearBtn = document.getElementById('mwq-chip-clear');
      const sb = document.getElementById('mwq-submit');
      const sep = q.chipSeparator != null ? q.chipSeparator : ' ';
      let picked = [];
      function refresh() {
        if (pickedEl) {
          if (!picked.length) {
            pickedEl.classList.add('is-empty');
            pickedEl.textContent = '아래 칩을 눌러 답을 완성하세요';
          } else {
            pickedEl.classList.remove('is-empty');
            pickedEl.innerHTML = picked.map(function (c) {
              return '<span class="mwq-chip-pill">' + escHtml(c) + '</span>';
            }).join('');
          }
        }
        if (sb) sb.disabled = picked.length === 0;
      }
      if (gridEl) {
        gridEl.addEventListener('click', function (e) {
          if (isLocked()) return;
          const b = e.target.closest('[data-mwq-chip]');
          if (!b) return;
          picked.push(b.getAttribute('data-mwq-chip'));
          refresh();
          onTap();
        });
      }
      if (backBtn) backBtn.addEventListener('click', function () {
        if (isLocked() || !picked.length) return;
        picked.pop(); refresh(); onTap();
      });
      if (clearBtn) clearBtn.addEventListener('click', function () {
        if (isLocked()) return;
        picked = []; refresh(); onTap();
      });
      if (sb) sb.addEventListener('click', function () {
        if (!isLocked() && picked.length) onSubmit(picked.join(sep));
      });
      return {
        reset: function () { picked = []; refresh(); },
        onKeyDown: function (e) {
          if (e.key === 'Backspace' && picked.length) { e.preventDefault(); picked.pop(); refresh(); }
          else if (e.key === 'Enter' && picked.length) { e.preventDefault(); onSubmit(picked.join(sep)); }
        }
      };
    }

    if (mode === 'equation') {
      const textEl = document.getElementById('mwq-eq-text');
      const opsEl = document.getElementById('mwq-eq-ops');
      const kp = document.getElementById('mwq-keypad');
      const backBtn = document.getElementById('mwq-eq-back');
      const clearBtn = document.getElementById('mwq-eq-clear');
      const ops = (Array.isArray(q.ops) && q.ops.length) ? q.ops : ['+', '−', '='];
      const maxLen = Math.max(4, Number(q.maxLen) || 20);
      const keyMap = { '+': '+', '-': '−', '−': '−', '*': '×', 'x': '×', 'X': '×', '×': '×', '/': '÷', '÷': '÷', '=': '=', '?': '□' };
      let typed = '';
      function refresh() {
        if (textEl) {
          if (!typed) {
            textEl.classList.add('is-empty');
            textEl.innerHTML = '식 입력<span class="mwq-eq-cursor"></span>';
          } else {
            textEl.classList.remove('is-empty');
            textEl.innerHTML = escHtml(typed) + '<span class="mwq-eq-cursor"></span>';
          }
        }
      }
      function appendEq(ch) {
        if (isLocked() || typed.length >= maxLen) return;
        typed += ch; refresh(); onTap();
      }
      function handleKey(k) {
        if (isLocked()) return;
        if (k === 'del') { typed = typed.slice(0, -1); refresh(); onTap(); }
        else if (k === 'ok') { if (typed) onSubmit(typed); }
        else if (/^\d$/.test(k)) appendEq(k);
      }
      if (opsEl) opsEl.addEventListener('click', function (e) {
        const b = e.target.closest('[data-mwq-op]');
        if (!b || isLocked()) return;
        appendEq(b.getAttribute('data-mwq-op'));
      });
      if (backBtn) backBtn.addEventListener('click', function () { handleKey('del'); });
      if (clearBtn) clearBtn.addEventListener('click', function () {
        if (isLocked()) return; typed = ''; refresh(); onTap();
      });
      if (kp) kp.addEventListener('click', function (e) {
        const b = e.target.closest('[data-key]');
        if (!b || isLocked()) return;
        handleKey(b.getAttribute('data-key'));
      });
      return {
        reset: function () { typed = ''; refresh(); },
        onKeyDown: function (e) {
          if (e.key >= '0' && e.key <= '9') { e.preventDefault(); handleKey(e.key); }
          else if (e.key === 'Backspace') { e.preventDefault(); handleKey('del'); }
          else if (e.key === 'Enter') { e.preventDefault(); handleKey('ok'); }
          else if (keyMap[e.key] && ops.indexOf(keyMap[e.key]) !== -1) {
            e.preventDefault(); appendEq(keyMap[e.key]);
          }
        }
      };
    }

    return null;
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
      if (txt) speakMixedText(txt, 'prompt');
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
    } else if (isExtendedMode(modeInfo.mode)) {
      var extendedCtrl = bindExtendedInputMode(modeInfo.mode, q, {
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
      inputTypes: ['choice', 'keypad', 'compare', 'number', 'decimal', 'multi-slot', 'fraction', 'chip-pad', 'equation'],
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

        let unitKeyHandler = null;
        function cleanupCurrent() {
          if (autoReadTimer) {
            clearTimeout(autoReadTimer);
            autoReadTimer = null;
          }
          if (choiceUnlockTimer) {
            clearTimeout(choiceUnlockTimer);
            choiceUnlockTimer = null;
          }
          if (unitKeyHandler) {
            global.removeEventListener('keydown', unitKeyHandler);
            unitKeyHandler = null;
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
            if (txt) speakMixedText(txt, 'prompt');
          }, 120);
        }

        document.getElementById('q-close').addEventListener('click', function () {
          cleanupCurrent();
          finishSession(false);
        });

        bindTouchableSpeech(document.getElementById('uq-card'), function () {
          if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
          return getPromptSpeechText();
        }, { ignoreWhileSpeaking: true, role: 'prompt' });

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
            speakMixedText(cleanHint, 'hint');
          });
          bindTouchableSpeech(hintBox, function () {
            if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
            return currentHintText;
          }, { ignoreWhileSpeaking: true, role: 'hint' });
        }

        const fbEl = document.getElementById('uq-fb');
        const expEl = document.getElementById('uq-exp');
        const nextBtn = document.getElementById('uq-next');

        bindTouchableSpeech(expEl, function () {
          if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
          return expSpeechText;
        }, { ignoreWhileSpeaking: true, role: 'explanation' });

        function submitVal(val) {
          const isEmptyVal = Array.isArray(val)
            ? val.every(function (v) { return !normalizeAns(v); })
            : !normalizeAns(val);
          if (answered || isEmptyVal) return;
          answered = true;
          if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
          if (choiceUnlockTimer) { clearTimeout(choiceUnlockTimer); choiceUnlockTimer = null; }
          stopAllTts();

          const ok = checkAnswer(val, q);
          const usedHints = hintIdx > 0;
          const outcome = ok ? (usedHints ? 'unsure' : 'correct') : 'wrong';
          const ansDispText = formatAnswerDisplay(q);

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
            fbEl.textContent = '아쉬워요! 정답은 「' + ansDispText + '」 이에요.';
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
            answer: ansDispText,
            visual: q.visual || null
          });

          const rawExp = q.explanation || ('정답은 ' + escHtml(ansDispText) + '입니다.');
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
            speakChoiceIfAllowed(selectedVal, modeInfo.mode, autoReadTimer);
          });
          sb.addEventListener('click', function () {
            if (answered || choicesLocked || !selectedVal) return;
            submitVal(selectedVal);
          });
        } else if (isExtendedMode(modeInfo.mode)) {
          const extCtrl = bindExtendedInputMode(modeInfo.mode, q, {
            isLocked: function () { return answered; },
            onSubmit: function (val) { submitVal(val); }
          });
          if (extCtrl && typeof extCtrl.onKeyDown === 'function') {
            unitKeyHandler = function (e) {
              if (answered) return;
              extCtrl.onKeyDown(e);
            };
            global.addEventListener('keydown', unitKeyHandler);
          }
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
