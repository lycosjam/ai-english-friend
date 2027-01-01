/* =========================================================
 * math-world/eng-challenge/js/eng-trace-pad.js
 * 획순 시범 + 슬림 교본체 + 획별 엄격 판정 + 스냅
 * (opts.plain === true 시 4선지 공책 줄 없는 심플 패드 렌더링)
 * ========================================================= */
(function (global) {
  'use strict';
  const EngApp = (global.EngApp = global.EngApp || {});

  function strokePolyline(ctx, pts, maxCount) {
    const len = typeof maxCount === 'number' ? Math.min(pts.length, maxCount) : pts.length;
    if (len < 1) return;
    if (len === 1) {
      ctx.beginPath();
      ctx.arc(pts[0].x, pts[0].y, ctx.lineWidth * 0.48, 0, Math.PI * 2);
      ctx.fillStyle = ctx.strokeStyle;
      ctx.fill();
      return;
    }
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < len - 1; i++) {
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) * 0.5, (pts[i].y + pts[i + 1].y) * 0.5);
    }
    ctx.lineTo(pts[len - 1].x, pts[len - 1].y);
    ctx.stroke();
  }

  function drawArrowHead(ctx, p0, p1, color) {
    ctx.save();
    ctx.translate(p1.x, p1.y);
    ctx.rotate(Math.atan2(p1.y - p0.y, p1.x - p0.x));
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(6.5, 0); ctx.lineTo(-4.5, -4); ctx.lineTo(-4.5, 4);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawStartBadge(ctx, x, y, num, isPrimary) {
    ctx.save();
    const r = isPrimary ? 9.5 : 7;
    ctx.fillStyle = isPrimary ? '#F59E0B' : '#94A3B8';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 ' + (isPrimary ? '10.5px' : '8.5px') + ' "Fredoka", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(num), x, y + 0.5);
    ctx.restore();
  }

  function mount(canvas, opts) {
    if (!canvas || !EngApp.tracePaths) return null;
    opts = opts || {};
    const targetText = String(opts.text || 'a').trim();
    const mode = opts.mode === 'letter' ? 'letter' : 'word';
    const round = Number(opts.round) || 1;
    const plain = !!opts.plain;
    const onProgress = typeof opts.onProgress === 'function' ? opts.onProgress : function () {};
    const onPass = typeof opts.onPass === 'function' ? opts.onPass : function () {};

    const dpr = Math.min(2, global.devicePixelRatio || 1);
    const cssW = Math.max(240, Math.round(canvas.clientWidth || 340));
    const cssH = Math.max(114, Math.round(canvas.clientHeight || (mode === 'letter' ? 140 : 134)));
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const layout = EngApp.tracePaths.layoutWordStrokes(targetText, cssW, cssH);
    const targetStrokes = layout.strokes;
    const L = EngApp.tracePaths.LINES || { top: 0.14, mid: 0.38, base: 0.74, bot: 0.92 };

    const guideW = Math.max(7.5, Math.min(12.2, layout.scale * 0.068));
    const inkW = Math.max(6, Math.min(10, layout.scale * 0.056));
    const hitR = mode === 'letter'
      ? Math.max(13, Math.min(17.5, layout.scale * 0.095))
      : Math.max(11, Math.min(15, layout.scale * 0.108));
    const strokePassTh = mode === 'letter' ? 0.72 : 0.68;

    let covFlags = targetStrokes.map(function (st) { return new Array(st.pts.length).fill(false); });
    let strokeDone = new Array(targetStrokes.length).fill(false);
    let curSeqIdx = 0;
    let userStrokes = [];
    let curUserStroke = null;
    let activePid = null;
    let passed = false;
    let snapAnimT = 0;

    let demoRaf = null;
    let demoActive = false;
    let demoStartAt = 0;
    const demoDur = mode === 'letter' ? 680 : Math.max(280, Math.min(460, Math.round(1450 / Math.max(1, targetStrokes.length))));

    function stopDemo() {
      demoActive = false;
      if (demoRaf) { cancelAnimationFrame(demoRaf); demoRaf = null; }
    }

    function drawPadBg() {
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.fillStyle = passed ? '#F0FDF4' : (plain ? '#FAFBFD' : '#FFFFFF');
      ctx.fillRect(0, 0, cssW, cssH);
      if (plain) return;
      [
        { y: cssH * L.top, c: '#CBD5E1', w: 1.4, d: [] },
        { y: cssH * L.mid, c: '#94A3B8', w: 1.3, d: [6, 5] },
        { y: cssH * L.base, c: '#F08C8C', w: 1.8, d: [] },
        { y: cssH * L.bot, c: '#CBD5E1', w: 1.4, d: [] }
      ].forEach(function (ln) {
        ctx.save();
        ctx.strokeStyle = ln.c; ctx.lineWidth = ln.w; ctx.setLineDash(ln.d);
        ctx.beginPath(); ctx.moveTo(10, Math.round(ln.y)); ctx.lineTo(cssW - 10, Math.round(ln.y)); ctx.stroke();
        ctx.restore();
      });
    }

    function getStrokeCov(idx) {
      if (strokeDone[idx]) return 1;
      const arr = covFlags[idx];
      if (!arr || !arr.length) return 1;
      let hit = 0;
      for (let i = 0; i < arr.length; i++) if (arr[i]) hit++;
      return hit / arr.length;
    }

    function calcProgressRatio() {
      if (!targetStrokes.length) return 1;
      let sum = 0;
      for (let i = 0; i < targetStrokes.length; i++) sum += Math.min(1, getStrokeCov(i) / strokePassTh);
      return Math.min(1, sum / targetStrokes.length);
    }

    function drawSparkles(t) {
      const cx = cssW * 0.5, cy = cssH * 0.5;
      const cols = ['#FACC15', '#38BDF8', '#4ADE80', '#FB7185'];
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + t * 0.8;
        const rad = 24 + t * Math.min(cssW * 0.34, 84);
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - t);
        ctx.fillStyle = cols[i % cols.length];
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad * 0.55, 4.5 * (1 - t * 0.3), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    function render(demoElapsed) {
      drawPadBg();
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (passed) {
        ctx.strokeStyle = '#16A34A';
        ctx.lineWidth = guideW * 1.08;
        targetStrokes.forEach(function (st) { strokePolyline(ctx, st.pts); });
        ctx.restore();
        if (snapAnimT < 1) drawSparkles(snapAnimT);
        return;
      }

      const baseAlpha = round >= 2 ? 0.16 : 0.30;
      targetStrokes.forEach(function (st, i) {
        ctx.strokeStyle = strokeDone[i] ? '#2563EB' : ('rgba(100, 116, 139, ' + baseAlpha + ')');
        ctx.lineWidth = strokeDone[i] ? guideW * 0.98 : guideW;
        strokePolyline(ctx, st.pts);
      });

      if (demoActive && typeof demoElapsed === 'number') {
        const sIdx = Math.floor(demoElapsed / demoDur);
        const localT = (demoElapsed % demoDur) / demoDur;
        for (let i = 0; i < Math.min(sIdx, targetStrokes.length); i++) {
          ctx.strokeStyle = 'rgba(29, 140, 248, 0.34)'; ctx.lineWidth = inkW;
          strokePolyline(ctx, targetStrokes[i].pts);
        }
        if (sIdx < targetStrokes.length) {
          const st = targetStrokes[sIdx];
          const maxPt = Math.max(2, Math.ceil(st.pts.length * localT));
          ctx.strokeStyle = 'rgba(29, 140, 248, 0.78)'; ctx.lineWidth = inkW;
          strokePolyline(ctx, st.pts, maxPt);
          const head = st.pts[Math.min(st.pts.length - 1, maxPt - 1)];
          ctx.fillStyle = '#F59E0B'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(head.x, head.y, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      }

      ctx.strokeStyle = '#1D4ED8';
      ctx.lineWidth = inkW;
      userStrokes.forEach(function (pts) { strokePolyline(ctx, pts); });

      if (!demoActive && (round === 1 || mode === 'letter')) {
        let activeIdx = mode === 'letter' ? curSeqIdx : strokeDone.findIndex(function (d) { return !d; });
        if (activeIdx < 0) activeIdx = 0;
        if (mode === 'letter') {
          targetStrokes.forEach(function (st, i) {
            if (strokeDone[i]) return;
            const isPrim = i === activeIdx;
            if (isPrim && !st.isDot && st.pts.length > 5) drawArrowHead(ctx, st.pts[2], st.pts[Math.min(7, st.pts.length - 1)], '#F59E0B');
            drawStartBadge(ctx, st.pts[0].x, st.pts[0].y, i + 1, isPrim);
          });
        } else if (round === 1 && targetStrokes[activeIdx] && !strokeDone[activeIdx]) {
          const st = targetStrokes[activeIdx];
          if (!st.isDot && st.pts.length > 5) drawArrowHead(ctx, st.pts[2], st.pts[Math.min(7, st.pts.length - 1)], '#F59E0B');
          drawStartBadge(ctx, st.pts[0].x, st.pts[0].y, st.strokeIdx + 1, true);
        }
      }
      ctx.restore();
    }

    function playDemo() {
      if (passed) return;
      stopDemo();
      demoActive = true;
      demoStartAt = performance.now();
      const totalMs = targetStrokes.length * demoDur + 180;
      function tick(now) {
        if (!demoActive || passed) return;
        const elapsed = now - demoStartAt;
        if (elapsed >= totalMs) { demoActive = false; demoRaf = null; render(); return; }
        render(elapsed);
        demoRaf = requestAnimationFrame(tick);
      }
      demoRaf = requestAnimationFrame(tick);
    }

    function triggerPass() {
      if (passed) return;
      passed = true; stopDemo(); activePid = null; curUserStroke = null; userStrokes = [];
      EngApp.tracePaths.playChime(mode === 'word' ? 'word' : 'letter');
      const startAt = performance.now();
      function snapTick(now) {
        snapAnimT = Math.min(1, (now - startAt) / 520);
        render();
        if (snapAnimT < 1) requestAnimationFrame(snapTick);
      }
      requestAnimationFrame(snapTick);
      onProgress({ ratio: 1, passed: true });
      onPass({ ratio: 1 });
    }

    function markStrokePts(si, px, py, radius) {
      const st = targetStrokes[si];
      const flags = covFlags[si];
      for (let i = 0; i < st.pts.length; i++) {
        if (!flags[i] && Math.hypot(px - st.pts[i].x, py - st.pts[i].y) <= radius) {
          flags[i] = true;
          if (st.isDot) { for (let k = 0; k < flags.length; k++) flags[k] = true; break; }
        }
      }
    }

    function markNear(px, py) {
      if (mode === 'letter') {
        if (curSeqIdx >= targetStrokes.length) return;
        const st = targetStrokes[curSeqIdx];
        markStrokePts(curSeqIdx, px, py, st.isDot ? hitR * 1.15 : hitR);
        return;
      }
      let bestSi = -1, bestDist = Infinity;
      for (let si = 0; si < targetStrokes.length; si++) {
        if (strokeDone[si]) continue;
        const pts = targetStrokes[si].pts;
        for (let i = 0; i < pts.length; i++) {
          const d = Math.hypot(px - pts[i].x, py - pts[i].y);
          if (d < bestDist) { bestDist = d; bestSi = si; }
        }
      }
      if (bestSi < 0) return;
      const r = targetStrokes[bestSi].isDot ? hitR * 1.2 : hitR;
      if (bestDist <= r) markStrokePts(bestSi, px, py, r);
    }

    function evaluateProgress(onLift) {
      if (mode === 'letter') {
        if (curSeqIdx < targetStrokes.length && getStrokeCov(curSeqIdx) >= strokePassTh) {
          if (onLift || targetStrokes[curSeqIdx].isDot || getStrokeCov(curSeqIdx) >= 0.86) {
            strokeDone[curSeqIdx] = true;
            curSeqIdx += 1;
            userStrokes = []; curUserStroke = null; activePid = null;
            if (curSeqIdx >= targetStrokes.length) { triggerPass(); return; }
            EngApp.tracePaths.playChime('stroke');
            render();
          }
        }
        onProgress({ ratio: calcProgressRatio(), passed: false });
        return;
      }
      let allDone = true;
      for (let i = 0; i < targetStrokes.length; i++) {
        if (!strokeDone[i] && getStrokeCov(i) >= strokePassTh) strokeDone[i] = true;
        if (!strokeDone[i]) allDone = false;
      }
      onProgress({ ratio: calcProgressRatio(), passed: false });
      if (onLift && allDone) triggerPass();
    }

    function getPos(e) {
      const r = canvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / (r.width || 1)) * cssW, y: ((e.clientY - r.top) / (r.height || 1)) * cssH };
    }

    function onDown(e) {
      if (passed) return;
      e.preventDefault();
      if (demoActive) stopDemo();
      activePid = e.pointerId;
      if (canvas.setPointerCapture) { try { canvas.setPointerCapture(e.pointerId); } catch (_) {} }
      const pt = getPos(e);
      curUserStroke = [pt];
      userStrokes.push(curUserStroke);
      markNear(pt.x, pt.y);
      render();
      evaluateProgress(false);
    }

    function onMove(e) {
      if (passed || activePid !== e.pointerId || !curUserStroke) return;
      e.preventDefault();
      const pt = getPos(e);
      const prev = curUserStroke[curUserStroke.length - 1];
      if (Math.hypot(pt.x - prev.x, pt.y - prev.y) >= 2.0) {
        curUserStroke.push(pt);
        markNear(pt.x, pt.y);
        render();
        evaluateProgress(false);
      }
    }

    function onUp(e) {
      if (activePid !== e.pointerId) return;
      activePid = null;
      curUserStroke = null;
      if (!passed) evaluateProgress(true);
    }

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);

    render();
    if (round === 1) setTimeout(function () { if (!passed && !userStrokes.length) playDemo(); }, 180);

    return {
      replayDemo: playDemo,
      clear: function () {
        if (passed) return;
        stopDemo();
        userStrokes = []; curUserStroke = null; curSeqIdx = 0;
        strokeDone = new Array(targetStrokes.length).fill(false);
        covFlags = targetStrokes.map(function (st) { return new Array(st.pts.length).fill(false); });
        render();
        onProgress({ ratio: 0, passed: false });
      },
      destroy: function () {
        stopDemo();
        canvas.removeEventListener('pointerdown', onDown);
        canvas.removeEventListener('pointermove', onMove);
        canvas.removeEventListener('pointerup', onUp);
        canvas.removeEventListener('pointercancel', onUp);
      }
    };
  }

  EngApp.tracePad = { mount: mount };
})(window);
