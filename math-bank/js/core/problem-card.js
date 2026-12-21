/* =========================================================
   math-bank/js/core/problem-card.js · PDF · 인앱풀기 · 산 던전 공용 문제 카드 & 자동 크기 맞춤
   - 지문·도판(SVG/HTML)·세로셈·빈칸 렌더링 단일화
   - 원리·전략 연산 실시간 빈칸 릴레이 상태(principleState: revealStep/activeStep/typedValue/solved) 지원
   - 기기 가로/세로 크기에 맞춰 넘치는 도판·표를 자동으로 비율 축소(fitVisuals)
   - 정답 정규화 및 판정 공용 유틸 제공
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function stripHtml(s) {
    return String(s || '')
      .replace(/<br\s*\/?>|<\/(?:p|div|li)>/gi, ' ')
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normalizeAns(v) {
    return String(v == null ? '' : v)
      .replace(/\s+/g, '')
      .trim();
  }

  function parseDivRem(raw) {
    const s = String(raw == null ? '' : raw).replace(/\s+/g, '').trim();
    if (!s) return null;
    let m = /^몫?(\d+)(?:,나머지|나머지|,|…|\.\.\.)(\d+)$/.exec(s);
    if (m) return { q: Number(m[1]), r: Number(m[2]) };
    m = /^(\d+)\s+(\d+)$/.exec(String(raw == null ? '' : raw).trim());
    if (m) return { q: Number(m[1]), r: Number(m[2]) };
    if (/^\d+$/.test(s)) return { q: Number(s), r: null };
    return null;
  }

  function isStepAnswerCorrect(typed, step) {
    if (!step) return false;
    const t = String(typed == null ? '' : typed).replace(/\s+/g, '').trim();
    if (!t) return false;
    const cands = [];
    if (step.expected != null) cands.push(String(step.expected).replace(/\s+/g, '').trim());
    if (Array.isArray(step.accept)) {
      step.accept.forEach(function (a) {
        if (a != null) cands.push(String(a).replace(/\s+/g, '').trim());
      });
    }
    for (let i = 0; i < cands.length; i++) {
      const c = cands[i];
      if (!c) continue;
      if (t === c) return true;
      if (Number(step.len) !== 1 && /^\d+$/.test(t) && /^\d+$/.test(c) && Number(t) === Number(c)) {
        return true;
      }
    }
    return false;
  }

  function parseDecimalStrict(raw, unit) {
    let s = String(raw == null ? '' : raw).replace(/\s+/g, '').trim();
    if (!s) return NaN;
    if (unit) {
      const nu = normalizeAns(unit);
      if (nu && s.endsWith(nu)) s = s.slice(0, -nu.length);
    }
    if (!/^-?(?:\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
    const n = Number(s);
    return Number.isFinite(n) ? n : NaN;
  }

  function parseMultiSlot(raw) {
    if (Array.isArray(raw)) return raw.map(normalizeAns);
    const s = String(raw == null ? '' : raw).trim();
    if (!s) return [];
    return s.split(/[,;|]/).map(normalizeAns);
  }

  function parseFraction(raw) {
    const s = String(raw == null ? '' : raw).trim().replace(/\s+/g, ' ');
    if (!s) return null;
    let m = /^(\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(s);
    if (m) {
      const w = Number(m[1]);
      const n = Number(m[2]);
      const d = Number(m[3]);
      if (!(d > 0) || !Number.isFinite(w) || !Number.isFinite(n) || !Number.isFinite(d)) return null;
      return { hasWhole: true, w: w, n: n, d: d };
    }
    m = /^(\d+)\s*\/\s*(\d+)$/.exec(s);
    if (m) {
      const n = Number(m[1]);
      const d = Number(m[2]);
      if (!(d > 0) || !Number.isFinite(n) || !Number.isFinite(d)) return null;
      return { hasWhole: false, w: 0, n: n, d: d };
    }
    return null;
  }

  function normalizeEquation(raw) {
    return String(raw == null ? '' : raw)
      .replace(/\s+/g, '')
      .replace(/[-–—−]/g, '−')
      .replace(/[*×xX]/g, '×')
      .replace(/[/÷]/g, '÷')
      .trim();
  }

  function matchSlotArray(uArr, eArr) {
    if (!eArr.length || uArr.length !== eArr.length) return false;
    for (let i = 0; i < eArr.length; i++) {
      if (!uArr[i]) return false;
      if (uArr[i] === eArr[i]) continue;
      if (/^-?\d+(?:\.\d+)?$/.test(uArr[i]) && /^-?\d+(?:\.\d+)?$/.test(eArr[i]) && Number(uArr[i]) === Number(eArr[i])) {
        continue;
      }
      return false;
    }
    return true;
  }

  function matchFractionPair(uf, af, allowEquivalent) {
    if (!uf || !af) return false;
    if (allowEquivalent) {
      const uTot = uf.w * uf.d + uf.n;
      const aTot = af.w * af.d + af.n;
      return uTot * af.d === aTot * uf.d;
    }
    return uf.hasWhole === af.hasWhole && uf.w === af.w && uf.n === af.n && uf.d === af.d;
  }

  function isCorrectAnswer(userAns, q) {
    if (!q) return false;

    if (q.inputType === 'multi-slot') {
      const uArr = parseMultiSlot(userAns);
      if (!uArr.length || uArr.some(function (s) { return !s; })) return false;
      const cands = [q.answer].concat(Array.isArray(q.acceptAnswers) ? q.acceptAnswers : []);
      for (let i = 0; i < cands.length; i++) {
        if (matchSlotArray(uArr, parseMultiSlot(cands[i]))) return true;
      }
      return false;
    }

    const u = normalizeAns(userAns);
    if (!u) return false;

    if (q.inputType === 'decimal') {
      const unitTxt = q.answerUnit || q.unit || '';
      const uNum = parseDecimalStrict(userAns, unitTxt);
      const aNum = parseDecimalStrict(q.answer, unitTxt);
      return !Number.isNaN(uNum) && !Number.isNaN(aNum) && uNum === aNum;
    }

    if (q.inputType === 'fraction') {
      const uf = parseFraction(userAns);
      if (!uf) return false;
      const allowEq = q.allowEquivalent === true;
      const cands = [q.answer].concat(Array.isArray(q.acceptAnswers) ? q.acceptAnswers : []);
      for (let i = 0; i < cands.length; i++) {
        if (matchFractionPair(uf, parseFraction(cands[i]), allowEq)) return true;
      }
      return false;
    }

    if (q.inputType === 'chip-pad') {
      const cands = [q.answer].concat(Array.isArray(q.acceptAnswers) ? q.acceptAnswers : []);
      for (let i = 0; i < cands.length; i++) {
        const cNorm = normalizeAns(cands[i]);
        if (cNorm && u === cNorm) return true;
      }
      return false;
    }

    if (q.inputType === 'equation') {
      const uEq = normalizeEquation(userAns);
      if (!uEq) return false;
      const cands = [q.answer].concat(Array.isArray(q.acceptAnswers) ? q.acceptAnswers : []);
      for (let i = 0; i < cands.length; i++) {
        const cEq = normalizeEquation(cands[i]);
        if (cEq && uEq === cEq) return true;
      }
      return false;
    }

    if (q.inputType === 'div-rem' || (q.expectedQuotient != null && q.expectedRemainder != null)) {
      const parsed = parseDivRem(userAns);
      if (!parsed) return false;
      const eq = Number(q.expectedQuotient);
      const er = Number(q.expectedRemainder);
      if (parsed.r == null) {
        return er === 0 && parsed.q === eq;
      }
      return parsed.q === eq && parsed.r === er;
    }

    const a1 = normalizeAns(q.answer);
    const a2 = normalizeAns(q.answerDisplay);
    if (u === a1 || (a2 && u === a2)) return true;

    const unit = normalizeAns(q.answerUnit || q.unit || '');
    if (unit) {
      if (u + unit === a1 || u + unit === a2) return true;
      if (u.endsWith(unit) && u.slice(0, -unit.length) === a1) return true;
    }

    if (/^-?\d+$/.test(u) && /^-?\d+$/.test(a1) && Number(u) === Number(a1)) {
      return true;
    }
    return false;
  }

  function isCalcVerticalVisual(v) {
    return !!(v && typeof v === 'object' && v.type === 'vertical-calc' && v.a != null && v.b != null);
  }

  function isInlineFormulaVisual(v) {
    return !!(v && typeof v === 'object' && typeof v.html === 'string' && v.html.indexOf('inline-blank') !== -1);
  }

  function mergePrincipleVisual(baseVis, pState) {
    if (!baseVis || typeof baseVis !== 'object') return baseVis;
    if (!pState || typeof pState !== 'object') return baseVis;
    return Object.assign({}, baseVis, {
      solved: pState.solved != null ? !!pState.solved : !!baseVis.solved,
      revealStep: pState.revealStep != null ? Number(pState.revealStep) : baseVis.revealStep,
      activeStep: pState.activeStep != null ? Number(pState.activeStep) : baseVis.activeStep,
      typedValue: pState.typedValue != null ? String(pState.typedValue) : ''
    });
  }

  function renderVisualHTML(q, opts) {
    opts = opts || {};
    if (!q) return '';
    const typedStr = opts.typed != null ? String(opts.typed) : '';
    const showTypedSlot = !!opts.showTypedSlot;
    const v = q.visual || null;
    const pState = opts.principleState || null;

    if (showTypedSlot && isCalcVerticalVisual(v)) {
      const filledCls = typedStr ? ' is-filled' : '';
      return (
        '<div class="pc-vcalc-box">' +
          '<div class="pc-vcalc-op"></div><div class="pc-vcalc-num">' + escHtml(v.a) + '</div>' +
          '<div class="pc-vcalc-op">' + escHtml(v.op || '+') + '</div><div class="pc-vcalc-num">' + escHtml(v.b) + '</div>' +
          '<div class="pc-vcalc-bar"></div>' +
          '<div class="pc-vcalc-ans' + filledCls + '" id="' + escHtml(opts.slotId || 'pc-typed-slot') + '">' + escHtml(typedStr || '?') + '</div>' +
        '</div>'
      );
    }

    if (showTypedSlot && isInlineFormulaVisual(v)) {
      const filledCls = typedStr ? ' is-filled' : '';
      const slotHtml =
        '<span class="inline-blank' + filledCls + '" id="' + escHtml(opts.slotId || 'pc-typed-slot') + '">' +
          escHtml(typedStr || '?') +
        '</span>';
      let replacedOnce = false;
      const filled = String(v.html).replace(/<span[^>]*class="[^"]*inline-blank[^"]*"[^>]*>[\s\S]*?<\/span>/gi, function () {
        if (!replacedOnce) {
          replacedOnce = true;
          return slotHtml;
        }
        return '<span class="inline-blank"></span>';
      });
      return '<div class="pc-formula-box">' + filled + '</div>';
    }

    if (q.isPrincipleDrill && MathBank.visuals && MathBank.visuals.render) {
      if (q.compareMode && q.primaryView && q.secondaryView) {
        try {
          const v1 = mergePrincipleVisual(q.primaryView.visual, pState);
          const v2 = mergePrincipleVisual(
            q.secondaryView.visual,
            pState && pState.solved ? { solved: true } : null
          );
          return (
            '<div class="pdrill-compare-pair ia-compare-pair">' +
              '<div class="pdrill-compare-col">' +
                '<span class="pdrill-compare-lbl">방법 1 · ' + escHtml(q.primaryView.stratLabel) + '</span>' +
                MathBank.visuals.render(v1) +
              '</div>' +
              '<div class="pdrill-compare-col">' +
                '<span class="pdrill-compare-lbl">방법 2 · ' + escHtml(q.secondaryView.stratLabel) + '</span>' +
                MathBank.visuals.render(v2) +
              '</div>' +
            '</div>'
          );
        } catch (_) {}
      }
      if (q.primaryView && q.primaryView.visual) {
        try {
          const merged = mergePrincipleVisual(q.primaryView.visual, pState);
          const rendered = MathBank.visuals.render(merged);
          if (rendered) return rendered;
        } catch (_) {}
      }
      if (v) {
        try {
          const mergedV = mergePrincipleVisual(v, pState);
          const renderedV = MathBank.visuals.render(mergedV);
          if (renderedV) return renderedV;
        } catch (_) {}
      }
    }

    if (v && (v.type === 'vertical-steps' || v.type === 'long-division') && MathBank.visuals && typeof MathBank.visuals.render === 'function') {
      try {
        const mergedStep = Object.assign({}, v, { stepState: opts.stepState || v.stepState || null });
        const renderedStep = MathBank.visuals.render(mergedStep);
        if (renderedStep && String(renderedStep).trim()) return renderedStep;
      } catch (_) {}
    }

    if (v && MathBank.visuals && typeof MathBank.visuals.render === 'function') {
      try {
        const rendered = MathBank.visuals.render(v);
        if (rendered && String(rendered).trim()) return rendered;
      } catch (_) {}
    }

    if (q.visualHTML && String(q.visualHTML).trim()) return String(q.visualHTML);
    if (q.drillHTML && String(q.drillHTML).trim()) return String(q.drillHTML);

    if (showTypedSlot && q.kind === 'calc') {
      return '<div class="pc-formula-box"><b>' + (q.prompt || '계산해 보세요') + '</b></div>';
    }
    return '';
  }

  function renderBodyHTML(q, opts) {
    opts = opts || {};
    const promptCls = opts.promptClass || 'pc-prompt';
    const visualCls = opts.visualClass || 'pc-visual-stage';
    const visIdAttr = opts.visualId ? (' id="' + escHtml(opts.visualId) + '"') : '';
    const promptHTML = (q && q.prompt) ? String(q.prompt) : (opts.fallbackPrompt || '문제를 풀어 보세요.');
    const visHTML = renderVisualHTML(q, opts);

    return (
      '<div class="' + escHtml(promptCls) + '">' + promptHTML + '</div>' +
      (visHTML ? ('<div class="' + escHtml(visualCls) + '" data-pc-fit="1"' + visIdAttr + '>' + visHTML + '</div>') : '')
    );
  }

  function computeMaxHeightBudget(box) {
    const vw = global.innerWidth || 360;
    const vh = global.innerHeight || 640;
    const isLandscape = vw > vh && vw >= 600;
    const explicit = box.getAttribute('data-pc-max-h');
    if (explicit && Number(explicit) > 80) return Number(explicit);
    if (isLandscape) {
      return Math.max(170, Math.round(vh * (vh <= 500 ? 0.44 : 0.54)));
    }
    return Math.max(165, Math.round(vh * 0.38));
  }

  function fitSingleVisualBox(box) {
    if (!box || !box.isConnected) return;
    if (box.closest && box.closest('#print-root, .a4-sheet')) return;

    let inner = box.firstElementChild;
    if (!inner) return;

    if (!inner.classList || !inner.classList.contains('pc-fit-inner')) {
      const wrap = document.createElement('div');
      wrap.className = 'pc-fit-inner';
      while (box.firstChild) {
        wrap.appendChild(box.firstChild);
      }
      box.appendChild(wrap);
      inner = wrap;
    }

    box.classList.add('pc-fit-ready');

    inner.style.transform = 'none';
    inner.style.width = '100%';
    box.style.height = '';

    const cs = global.getComputedStyle ? global.getComputedStyle(box) : null;
    const padX = cs ? ((parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0)) : 16;
    const padY = cs ? ((parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0)) : 16;
    const availW = Math.max(160, (box.clientWidth || 0) - padX);
    if (availW <= 0) return;

    const maxH = computeMaxHeightBudget(box);

    const naturalW = Math.max(inner.scrollWidth || 0, inner.getBoundingClientRect().width || 0);
    const naturalH = Math.max(inner.scrollHeight || 0, inner.getBoundingClientRect().height || 0);
    if (naturalW <= 0 || naturalH <= 0) return;

    let scale = 1;
    const overflowX = naturalW > availW + 2;
    if (overflowX) {
      scale = Math.min(scale, availW / naturalW);
    }
    if (naturalH > maxH + 4) {
      scale = Math.min(scale, maxH / naturalH);
    }
    scale = Math.max(0.56, Math.min(1, scale));

    if (scale < 0.992) {
      if (overflowX) {
        inner.style.width = Math.ceil(naturalW) + 'px';
      }
      inner.style.transform = 'scale(' + scale.toFixed(4) + ')';
      box.style.height = Math.ceil(naturalH * scale + padY + 2) + 'px';
    } else {
      inner.style.width = '100%';
      inner.style.transform = 'none';
      box.style.height = '';
    }
  }

  function fitVisuals(rootEl) {
    if (typeof document === 'undefined') return;
    const scope = rootEl || document;
    const boxes = scope.querySelectorAll('.ia-q-visual, .mw-q-visual, .mw-unit-visual, .pc-visual-stage');
    if (!boxes || !boxes.length) return;
    for (let i = 0; i < boxes.length; i++) {
      fitSingleVisualBox(boxes[i]);
    }
  }

  let fitRaf = 0;
  function scheduleFit(rootEl) {
    if (typeof global.requestAnimationFrame !== 'function') {
      fitVisuals(rootEl);
      return;
    }
    if (fitRaf) global.cancelAnimationFrame(fitRaf);
    fitRaf = global.requestAnimationFrame(function () {
      fitRaf = 0;
      fitVisuals(rootEl || document);
    });
  }

  let autoObserveAttached = false;
  function attachAutoFitObservers() {
    if (autoObserveAttached || typeof document === 'undefined') return;
    autoObserveAttached = true;

    const onResize = function () { scheduleFit(document); };
    global.addEventListener('resize', onResize, { passive: true });
    global.addEventListener('orientationchange', function () {
      setTimeout(function () { scheduleFit(document); }, 120);
    }, { passive: true });

    if (typeof MutationObserver === 'function') {
      const obs = new MutationObserver(function (mutations) {
        let relevant = false;
        for (let i = 0; i < mutations.length; i++) {
          const m = mutations[i];
          if (m.addedNodes && m.addedNodes.length) {
            for (let j = 0; j < m.addedNodes.length; j++) {
              const n = m.addedNodes[j];
              if (n && n.nodeType === 1) {
                if (n.matches && n.matches('.ia-q-visual, .mw-q-visual, .mw-unit-visual, .pc-visual-stage')) {
                  relevant = true;
                  break;
                }
                if (n.querySelector && n.querySelector('.ia-q-visual, .mw-q-visual, .mw-unit-visual, .pc-visual-stage')) {
                  relevant = true;
                  break;
                }
              }
            }
          }
          if (relevant) break;
        }
        if (relevant) scheduleFit(document);
      });

      const bindRoots = function () {
        const ids = ['modal-root', 'world-modal-root', 'qa-grid'];
        let bound = false;
        ids.forEach(function (id) {
          const el = document.getElementById(id);
          if (el) {
            obs.observe(el, { childList: true, subtree: true });
            bound = true;
          }
        });
        if (!bound && document.body) {
          obs.observe(document.body, { childList: true, subtree: true });
        }
      };

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bindRoots, { once: true });
      } else {
        bindRoots();
      }
    }
  }

  attachAutoFitObservers();

  MathBank.problemCard = {
    escHtml: escHtml,
    stripHtml: stripHtml,
    normalizeAns: normalizeAns,
    parseDivRem: parseDivRem,
    parseDecimalStrict: parseDecimalStrict,
    parseMultiSlot: parseMultiSlot,
    parseFraction: parseFraction,
    normalizeEquation: normalizeEquation,
    isStepAnswerCorrect: isStepAnswerCorrect,
    isCorrectAnswer: isCorrectAnswer,
    renderVisualHTML: renderVisualHTML,
    renderBodyHTML: renderBodyHTML,
    fitVisuals: fitVisuals,
    scheduleFit: scheduleFit
  };
})(window);
