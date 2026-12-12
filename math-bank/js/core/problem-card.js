/* =========================================================
   math-bank/js/core/problem-card.js · PDF · 인앱풀기 · 산 던전 공용 문제 카드 & 자동 크기 맞춤
   - 지문·도판(SVG/HTML)·세로셈·빈칸 렌더링 단일화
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

  function isCorrectAnswer(userAns, q) {
    if (!q) return false;
    const u = normalizeAns(userAns);
    if (!u) return false;
    const a1 = normalizeAns(q.answer);
    const a2 = normalizeAns(q.answerDisplay);
    if (u === a1 || (a2 && u === a2)) return true;

    // 단위 제거 후 순수 숫자 비교 (예: "12" vs "12개" 또는 "12 cm")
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

  function renderVisualHTML(q, opts) {
    opts = opts || {};
    if (!q) return '';
    const typedStr = opts.typed != null ? String(opts.typed) : '';
    const showTypedSlot = !!opts.showTypedSlot;
    const v = q.visual || null;

    // 1) 순수 연산 세로셈 (입력값 실시간 반영)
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

    // 2) 인라인 빈칸(□) 수식 카드 (입력값 실시간 반영)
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

    // 3) 원리·전략 연산 드릴 도판
    if (q.isPrincipleDrill && q.primaryView && q.primaryView.visual && MathBank.visuals && MathBank.visuals.render) {
      try {
        const rendered = MathBank.visuals.render(q.primaryView.visual);
        if (rendered) return rendered;
      } catch (_) {}
    }

    // 4) 일반 단원 도판 (MathBank.visuals 공용 렌더러 우선)
    if (v && MathBank.visuals && typeof MathBank.visuals.render === 'function') {
      try {
        const rendered = MathBank.visuals.render(v);
        if (rendered && String(rendered).trim()) return rendered;
      } catch (_) {}
    }

    // 5) 사전 렌더링된 visualHTML / drillHTML 폴백
    if (q.visualHTML && String(q.visualHTML).trim()) return String(q.visualHTML);
    if (q.drillHTML && String(q.drillHTML).trim()) return String(q.drillHTML);

    // 6) 순수 연산 식에 visual이 없는 경우 안전 폴백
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
    // 인쇄 전용 영역(#print-root) 내부는 절대 건드리지 않음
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

    // 측정 전 초기화 (width:100% 유지로 반응형 SVG 0px 축소 방지)
    inner.style.transform = 'none';
    inner.style.width = '100%';
    box.style.height = '';

    const cs = global.getComputedStyle ? global.getComputedStyle(box) : null;
    const padX = cs ? ((parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0)) : 16;
    const padY = cs ? ((parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0)) : 16;
    const availW = Math.max(160, (box.clientWidth || 0) - padX);
    if (availW <= 0) return;

    const maxH = computeMaxHeightBudget(box);

    // 실제 자연 폭/높이 측정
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
    // 가독성 보호를 위한 최소 축소 하한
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
    isCorrectAnswer: isCorrectAnswer,
    renderVisualHTML: renderVisualHTML,
    renderBodyHTML: renderBodyHTML,
    fitVisuals: fitVisuals,
    scheduleFit: scheduleFit
  };
})(window);
