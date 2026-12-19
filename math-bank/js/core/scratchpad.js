/* =========================================================
   math-bank/js/core/scratchpad.js · 공용 반투명 수학 연습장 오버레이
   - perfect-freehand v1.2.3 (로컬 내장, 오프라인 PWA 지원)
   - 손가락(touch) · S펜/애플펜슬(pen) · 마우스 모두 부드러운 필기
   - 120Hz getCoalescedEvents + 선택형 펜 전용(손날 무시) 모드
   - 투명 / 모눈종이 전환, 펜 3색, 획 지우개, 되돌리기, 전체 지움
   - 인앱풀기(tab-inapp.js) · 산 던전(quiz-unified.js) 공용
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  const LS_ON = 'mb_scratchpad_on';
  const LS_GRID = 'mb_scratchpad_grid';
  const LS_PEN = 'mb_scratchpad_pen';

  const COLORS = [
    { id: 'ink', hex: '#1E293B', label: '검정 펜' },
    { id: 'blue', hex: '#2563EB', label: '파랑 펜' },
    { id: 'red', hex: '#DC2626', label: '빨강 펜' }
  ];

  function readFlag(key) {
    try { return global.localStorage && global.localStorage.getItem(key) === '1'; }
    catch (_) { return false; }
  }

  function writeFlag(key, on) {
    try {
      if (global.localStorage) global.localStorage.setItem(key, on ? '1' : '0');
    } catch (_) {}
  }

  function isEnabled() { return readFlag(LS_ON); }
  function setEnabled(on) { writeFlag(LS_ON, !!on); }
  function isGridMode() { return readFlag(LS_GRID); }
  function setGridMode(on) { writeFlag(LS_GRID, !!on); }
  function isPenOnly() { return readFlag(LS_PEN); }
  function setPenOnly(on) { writeFlag(LS_PEN, !!on); }

  function strokeOptionsFor(pointerType) {
    if (pointerType === 'pen') {
      return {
        size: 3.4,
        thinning: 0.55,
        smoothing: 0.5,
        streamline: 0.45,
        simulatePressure: false,
        last: true
      };
    }
    if (pointerType === 'mouse') {
      return {
        size: 3.8,
        thinning: 0.45,
        smoothing: 0.5,
        streamline: 0.5,
        simulatePressure: true,
        last: true
      };
    }
    return {
      size: 4.2,
      thinning: 0.42,
      smoothing: 0.55,
      streamline: 0.55,
      simulatePressure: true,
      last: true
    };
  }

  function distPointToSegSq(px, py, ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    if (dx === 0 && dy === 0) {
      const ex = px - ax, ey = py - ay;
      return ex * ex + ey * ey;
    }
    let t = ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy);
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    const cx = ax + t * dx;
    const cy = ay + t * dy;
    const ex = px - cx, ey = py - cy;
    return ex * ex + ey * ey;
  }

  function hitTestStroke(stroke, x, y, radius) {
    const pts = stroke && stroke.points;
    if (!pts || !pts.length) return false;
    const rSq = radius * radius;
    if (pts.length === 1) {
      const dx = x - pts[0][0], dy = y - pts[0][1];
      return dx * dx + dy * dy <= rSq;
    }
    for (let i = 1; i < pts.length; i++) {
      if (distPointToSegSq(x, y, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]) <= rSq) {
        return true;
      }
    }
    return false;
  }

  function drawPolygonPath(ctx, outline) {
    const len = outline.length;
    if (!len) return;
    ctx.beginPath();
    if (len < 3) {
      ctx.arc(outline[0][0], outline[0][1], 1.8, 0, Math.PI * 2);
      ctx.closePath();
      return;
    }
    const last = outline[len - 1];
    ctx.moveTo((last[0] + outline[0][0]) / 2, (last[1] + outline[0][1]) / 2);
    for (let i = 0; i < len; i++) {
      const p0 = outline[i];
      const p1 = outline[(i + 1) % len];
      ctx.quadraticCurveTo(p0[0], p0[1], (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2);
    }
    ctx.closePath();
  }

  function drawSingleStroke(ctx, stroke) {
    const pts = stroke && stroke.points;
    if (!pts || !pts.length) return;
    const pf = global.PerfectFreehand;
    if (pf && typeof pf.getStroke === 'function') {
      const outline = pf.getStroke(pts, strokeOptionsFor(stroke.pointerType));
      if (outline && outline.length) {
        ctx.fillStyle = stroke.color || '#1E293B';
        drawPolygonPath(ctx, outline);
        ctx.fill();
        return;
      }
    }
    // 폴백: 기본 부드러운 선 렌더링
    ctx.strokeStyle = stroke.color || '#1E293B';
    ctx.lineWidth = stroke.pointerType === 'pen' ? 2.4 : 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i][0], pts[i][1]);
    }
    if (pts.length === 1) ctx.lineTo(pts[0][0] + 0.1, pts[0][1] + 0.1);
    ctx.stroke();
  }

  function mount(opts) {
    opts = opts || {};
    const hostEl = opts.hostEl;
    if (!hostEl || typeof document === 'undefined') {
      return {
        open: function () {},
        close: function () {},
        toggle: function () { return false; },
        clear: function () {},
        undo: function () {},
        isOpen: function () { return false; },
        resize: function () {},
        destroy: function () {}
      };
    }

    const onOpenChange = typeof opts.onOpenChange === 'function' ? opts.onOpenChange : function () {};
    const onSpeak = typeof opts.onSpeak === 'function' ? opts.onSpeak : null;
    const toolbarHostEl = opts.toolbarHostEl || null;
    const containerEl = opts.containerEl || null;
    const progressPct = (typeof opts.progressPct === 'number' && isFinite(opts.progressPct))
      ? Math.max(0, Math.min(100, opts.progressPct))
      : null;
    const closeLabel = (typeof opts.closeLabel === 'string' && opts.closeLabel.trim()) ? opts.closeLabel.trim() : '닫기';

    let openState = !!opts.initialOpen;
    let gridState = isGridMode();
    let penOnlyState = isPenOnly();
    let eraserMode = false;
    let color = COLORS[0].hex;
    let strokes = [];
    let activeStroke = null;
    let activePointerId = null;
    let isErasing = false;
    let destroyed = false;
    let canvasW = 0;
    let canvasH = 0;

    hostEl.classList.add('sp-host');

    const overlay = document.createElement('div');
    overlay.className = 'sp-overlay';
    overlay.setAttribute('aria-label', '수학 연습장');

    const canvas = document.createElement('canvas');
    canvas.className = 'sp-canvas';
    overlay.appendChild(canvas);

    const toolbar = document.createElement('div');
    toolbar.className = 'sp-toolbar';
    toolbar.innerHTML =
      '<div class="sp-tool-group">' +
        COLORS.map(function (c, i) {
          return '<button type="button" class="sp-color-dot' + (i === 0 ? ' is-active' : '') + '" data-sp-color="' + c.hex + '" aria-label="' + c.label + '" style="background:' + c.hex + ';"></button>';
        }).join('') +
        '<button type="button" class="sp-btn" data-sp-act="eraser" aria-label="획 지우개">지우개</button>' +
      '</div>' +
      '<div class="sp-tool-group">' +
        '<button type="button" class="sp-btn" data-sp-act="grid" aria-label="모눈종이 전환">모눈</button>' +
        '<button type="button" class="sp-btn" data-sp-act="penonly" aria-label="펜 전용 모드">펜만</button>' +
        '<button type="button" class="sp-btn is-icon" data-sp-act="undo" aria-label="되돌리기">↶</button>' +
        '<button type="button" class="sp-btn is-icon is-danger" data-sp-act="clear" aria-label="모두 지우기">🗑️</button>' +
        (onSpeak
          ? '<button type="button" class="sp-btn is-icon is-speak" data-sp-act="speak" aria-label="문제 다시 듣기" title="문제 다시 듣기">🔊</button>'
          : '') +
        (toolbarHostEl
          ? '<button type="button" class="sp-btn is-close" data-sp-act="close" aria-label="연습장 닫기">' + closeLabel + '</button>'
          : '') +
      '</div>';

    let dockEl = null;
    if (toolbarHostEl) {
      dockEl = document.createElement('div');
      dockEl.className = 'sp-top-dock';
      if (progressPct !== null) {
        const prog = document.createElement('div');
        prog.className = 'sp-dock-prog';
        const fill = document.createElement('div');
        fill.className = 'sp-dock-prog-fill';
        fill.style.width = progressPct + '%';
        prog.appendChild(fill);
        dockEl.appendChild(prog);
      }
      dockEl.appendChild(toolbar);
      toolbarHostEl.appendChild(dockEl);
    } else {
      overlay.appendChild(toolbar);
    }
    hostEl.appendChild(overlay);

    const ctx = canvas.getContext ? canvas.getContext('2d') : null;

    function syncClasses() {
      overlay.classList.toggle('is-open', openState);
      overlay.classList.toggle('is-grid', gridState);
      overlay.classList.toggle('is-transparent', !gridState);
      overlay.classList.toggle('is-eraser', eraserMode);
      hostEl.classList.toggle('is-sp-open', openState);
      if (dockEl) dockEl.classList.toggle('is-open', openState);
      if (containerEl) containerEl.classList.toggle('is-sp-mode', openState);

      const eraserBtn = toolbar.querySelector('[data-sp-act="eraser"]');
      if (eraserBtn) eraserBtn.classList.toggle('is-active', eraserMode);
      const gridBtn = toolbar.querySelector('[data-sp-act="grid"]');
      if (gridBtn) gridBtn.classList.toggle('is-active', gridState);
      const penBtn = toolbar.querySelector('[data-sp-act="penonly"]');
      if (penBtn) penBtn.classList.toggle('is-active', penOnlyState);
      toolbar.querySelectorAll('[data-sp-color]').forEach(function (dot) {
        dot.classList.toggle('is-active', !eraserMode && dot.getAttribute('data-sp-color') === color);
      });
    }

    function redraw() {
      if (!ctx || destroyed) return;
      ctx.clearRect(0, 0, canvasW, canvasH);
      for (let i = 0; i < strokes.length; i++) {
        drawSingleStroke(ctx, strokes[i]);
      }
      if (activeStroke) {
        drawSingleStroke(ctx, activeStroke);
      }
    }

    function resize() {
      if (destroyed || !openState) return;
      const rect = overlay.getBoundingClientRect ? overlay.getBoundingClientRect() : { width: 320, height: 220 };
      const w = Math.max(10, Math.round(rect.width || 0));
      const h = Math.max(10, Math.round(rect.height || 0));
      if (!w || !h) return;
      const dpr = Math.min(2.5, Math.max(1, global.devicePixelRatio || 1));
      if (w === canvasW && h === canvasH && canvas.width === Math.round(w * dpr) && canvas.height === Math.round(h * dpr)) {
        return;
      }
      canvasW = w;
      canvasH = h;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      if (ctx && ctx.setTransform) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      redraw();
    }

    function getLocalPoint(ev) {
      const rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : { left: 0, top: 0 };
      const pressure = (ev.pointerType === 'pen' && typeof ev.pressure === 'number' && ev.pressure > 0)
        ? ev.pressure
        : 0.5;
      return [ev.clientX - rect.left, ev.clientY - rect.top, pressure];
    }

    function eraseAt(x, y) {
      let removed = false;
      for (let i = strokes.length - 1; i >= 0; i--) {
        if (hitTestStroke(strokes[i], x, y, 16)) {
          strokes.splice(i, 1);
          removed = true;
        }
      }
      if (removed) redraw();
    }

    function stopBubble(e) {
      e.stopPropagation();
    }

    function onOverlayClick(e) { e.stopPropagation(); }
    function onOverlayKeyDown(e) { e.stopPropagation(); }

    function onPointerDown(e) {
      e.stopPropagation();
      if (!openState || destroyed) return;
      if (e.button != null && e.button !== 0 && e.pointerType === 'mouse') return;
      if (penOnlyState && e.pointerType !== 'pen') return;
      if (activePointerId !== null) return;

      e.preventDefault();
      activePointerId = e.pointerId;
      try { if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId); } catch (_) {}

      const pt = getLocalPoint(e);
      if (eraserMode) {
        isErasing = true;
        eraseAt(pt[0], pt[1]);
        return;
      }
      activeStroke = {
        color: color,
        pointerType: e.pointerType || 'touch',
        points: [pt]
      };
      redraw();
    }

    function onPointerMove(e) {
      if (!openState || destroyed || activePointerId !== e.pointerId) return;
      e.stopPropagation();
      e.preventDefault();

      const events = (typeof e.getCoalescedEvents === 'function') ? e.getCoalescedEvents() : null;
      const list = (events && events.length) ? events : [e];

      if (isErasing) {
        for (let i = 0; i < list.length; i++) {
          const pt = getLocalPoint(list[i]);
          eraseAt(pt[0], pt[1]);
        }
        return;
      }
      if (!activeStroke) return;
      for (let i = 0; i < list.length; i++) {
        activeStroke.points.push(getLocalPoint(list[i]));
      }
      redraw();
    }

    function finishPointer(e) {
      if (activePointerId !== e.pointerId) return;
      e.stopPropagation();
      try { if (canvas.releasePointerCapture) canvas.releasePointerCapture(e.pointerId); } catch (_) {}
      if (activeStroke && activeStroke.points.length) {
        strokes.push(activeStroke);
      }
      activeStroke = null;
      isErasing = false;
      activePointerId = null;
      redraw();
    }

    function onToolbarClick(e) {
      e.stopPropagation();
      const colorBtn = e.target.closest ? e.target.closest('[data-sp-color]') : null;
      if (colorBtn) {
        color = colorBtn.getAttribute('data-sp-color');
        eraserMode = false;
        syncClasses();
        return;
      }
      const actBtn = e.target.closest ? e.target.closest('[data-sp-act]') : null;
      if (!actBtn) return;
      const act = actBtn.getAttribute('data-sp-act');
      if (act === 'eraser') {
        eraserMode = !eraserMode;
        syncClasses();
      } else if (act === 'grid') {
        gridState = !gridState;
        setGridMode(gridState);
        syncClasses();
      } else if (act === 'penonly') {
        penOnlyState = !penOnlyState;
        setPenOnly(penOnlyState);
        syncClasses();
      } else if (act === 'undo') {
        if (strokes.length) {
          strokes.pop();
          redraw();
        }
      } else if (act === 'clear') {
        strokes = [];
        activeStroke = null;
        redraw();
      } else if (act === 'speak') {
        if (onSpeak) onSpeak();
      } else if (act === 'close') {
        close();
      }
    }

    overlay.addEventListener('click', onOverlayClick);
    overlay.addEventListener('keydown', onOverlayKeyDown);
    overlay.addEventListener('pointerdown', stopBubble);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', finishPointer);
    canvas.addEventListener('pointercancel', finishPointer);
    toolbar.addEventListener('click', onToolbarClick);
    toolbar.addEventListener('pointerdown', stopBubble);
    if (dockEl) {
      dockEl.addEventListener('click', stopBubble);
      dockEl.addEventListener('pointerdown', stopBubble);
    }

    let ro = null;
    const onWinResize = function () { resize(); };
    if (typeof global.ResizeObserver === 'function') {
      ro = new global.ResizeObserver(function () { resize(); });
      ro.observe(overlay);
    } else if (global.addEventListener) {
      global.addEventListener('resize', onWinResize, { passive: true });
    }

    function scheduleResizeAfterLayout() {
      if (typeof global.requestAnimationFrame === 'function') {
        global.requestAnimationFrame(function () {
          if (destroyed || !openState) return;
          resize();
          global.requestAnimationFrame(function () {
            if (!destroyed && openState) resize();
          });
        });
      } else {
        resize();
      }
    }

    function open() {
      if (destroyed) return;
      openState = true;
      setEnabled(true);
      syncClasses();
      scheduleResizeAfterLayout();
      onOpenChange(true);
    }

    function close() {
      if (destroyed) return;
      openState = false;
      activeStroke = null;
      isErasing = false;
      activePointerId = null;
      setEnabled(false);
      syncClasses();
      onOpenChange(false);
    }

    function toggle() {
      if (openState) close();
      else open();
      return openState;
    }

    function clear() {
      strokes = [];
      activeStroke = null;
      redraw();
    }

    function undo() {
      if (strokes.length) {
        strokes.pop();
        redraw();
      }
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      if (ro) { try { ro.disconnect(); } catch (_) {} ro = null; }
      else if (global.removeEventListener) { global.removeEventListener('resize', onWinResize); }
      overlay.removeEventListener('click', onOverlayClick);
      overlay.removeEventListener('keydown', onOverlayKeyDown);
      overlay.removeEventListener('pointerdown', stopBubble);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', finishPointer);
      canvas.removeEventListener('pointercancel', finishPointer);
      toolbar.removeEventListener('click', onToolbarClick);
      toolbar.removeEventListener('pointerdown', stopBubble);
      if (dockEl) {
        dockEl.removeEventListener('click', stopBubble);
        dockEl.removeEventListener('pointerdown', stopBubble);
        if (dockEl.parentNode) dockEl.parentNode.removeChild(dockEl);
      }
      if (containerEl) containerEl.classList.remove('is-sp-mode');
      hostEl.classList.remove('sp-host', 'is-sp-open');
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
    }

    syncClasses();
    if (openState) {
      scheduleResizeAfterLayout();
    }

    return {
      open: open,
      close: close,
      toggle: toggle,
      clear: clear,
      undo: undo,
      isOpen: function () { return openState; },
      resize: resize,
      destroy: destroy
    };
  }

  MathBank.scratchpad = {
    isEnabled: isEnabled,
    setEnabled: setEnabled,
    isGridMode: isGridMode,
    setGridMode: setGridMode,
    isPenOnly: isPenOnly,
    setPenOnly: setPenOnly,
    mount: mount
  };
})(window);
