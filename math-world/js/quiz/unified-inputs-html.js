/* =========================================================
   math-world/js/quiz/unified-inputs-html.js · 통합 퀴즈 입력 모드 감지 & 입력 영역 HTML 빌더
   - WorldApp._quizUnified.inputsHtml 등록 (unified-core.js 직후 로드)
   - choice / compare / calc-steps / div-rem / decimal / multi-slot / fraction / chip-pad / equation / keypad / text
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const ns = (WorldApp._quizUnified = WorldApp._quizUnified || {});
  const core = ns.core || {};
  const CIRCLED = core.CIRCLED || ['①', '②', '③', '④', '⑤'];
  const escHtml = core.escHtml;
  const normalizeAns = core.normalizeAns;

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

  ns.inputsHtml = {
    detectInputMode: detectInputMode,
    isExtendedMode: isExtendedMode,
    formatAnswerDisplay: formatAnswerDisplay,
    buildInputAreaHTML: buildInputAreaHTML
  };
})(window);
