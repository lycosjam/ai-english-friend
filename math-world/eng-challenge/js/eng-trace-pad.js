/* =========================================================
 * math-world/eng-challenge/js/eng-trace-pad.js
 * 레일 채우기형 따라쓰기 패드
 * - plain: true 시 4선지 제거 + 글자 패드 중앙 자동 확대 + 부드러운 레일 채우기
 * - 현재 그릴 획 1개의 시작점·방향 점선만 깔끔하게 표시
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
    ctx.moveTo(7, 0); ctx.lineTo(-4.5, -4.5); ctx.lineTo(-4.5, 4.5);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawStartDot(ctx, x, y, num) {
    ctx.save();
    ctx.fillStyle = '#3182F6';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(x, y, 10.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 11px "Fredoka", sans-serif';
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
    const cssH = Math.max(136, Math.round(canvas.clientHeight || 168));
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const layout = EngApp.tracePaths.layoutWordStrokes(targetText, cssW, cssH, { fillBox: plain });
    const targetStrokes = layout.strokes;
    const L = EngApp.tracePaths.LINES || { top: 0.14, mid: 0.38, base: 0.74, bot: 0.92 };

    const railW = plain
      ? Math.max(14, Math.min(22, layout.scale * 0.088))
      : Math.max(8, Math.min(13, layout.scale * 0.07));
    const inkW = plain ? railW * 0.86 : railW * 0.84;
    const hitR = plain
      ? Math.max(20, Math.min(30, railW * 1.45))
      : Math.max(14, Math.min(20, layout.scale * 0.10));

    let strokeDone = new Array(targetStrokes.length).fill(false);
    let strokeProg = new Array(targetStrokes.length).fill(0);
    let curSeqIdx = 0;
    let activePid = null;
    let passed = false;
    let snapAnimT = 0;

    let demoRaf = null;
    let demoActive = false;
    let demoStartAt = 0;
    const demoDur = mode === 'letter' ? 660 : Math.max(300, Math.min(480, Math.round(1400 / Math.max(1, targetStrokes.length))));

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

    function calcProgressRatio() {
      if (!targetStrokes.length) return 1;
      let sum = 0;
      for (let i = 0; i < targetStrokes.length; i++) {
        if (strokeDone[i]) sum += 1;
        else {
          const total = Math.max(1, targetStrokes[i].pts.length - 1);
          sum += Math.min(1, strokeProg[i] / total);
        }
      }
      return Math.min(1, sum / targetStrokes.length);
    }

    function drawSparkles(t) {
      const cx = cssW * 0.5, cy = cssH * 0.5;
      const cols = ['#FACC15', '#38BDF8', '#4ADE80', '#FB7185'];
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + t * 0.8;
        const rad = 28 + t * Math.min(cssW * 0.34, 88);
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - t);
        ctx.fillStyle = cols[i % cols.length];
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad * 0.58, 4.8 * (1 - t * 0.3), 0, Math.PI * 2);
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
        ctx.lineWidth = railW * 0.96;
        targetStrokes.forEach(function (st) { strokePolyline(ctx, st.pts); });
        ctx.restore();
        if (snapAnimT < 1) drawSparkles(snapAnimT);
        return;
      }

      // 1. 전체 글자 연회색 레일(길)
      ctx.strokeStyle = '#E5E8EB';
      ctx.lineWidth = railW;
      targetStrokes.forEach(function (st) { strokePolyline(ctx, st.pts); });

      // 2. 완료된 획 + 현재 채워지고 있는 획 (부드러운 레일 채우기)
      targetStrokes.forEach(function (st, i) {
        if (strokeDone[i]) {
          ctx.strokeStyle = '#3182F6';
          ctx.lineWidth = inkW;
          strokePolyline(ctx, st.pts);
        } else if (strokeProg[i] > 0) {
          ctx.strokeStyle = '#3182F6';
          ctx.lineWidth = inkW;
          strokePolyline(ctx, st.pts, strokeProg[i] + 1);
        }
      });

      // 3. 시범 애니메이션
      if (demoActive && typeof demoElapsed === 'number') {
        const sIdx = Math.floor(demoElapsed / demoDur);
        const localT = (demoElapsed % demoDur) / demoDur;
        for (let i = 0; i < Math.min(sIdx, targetStrokes.length); i++) {
          ctx.strokeStyle = 'rgba(49, 130, 246, 0.32)'; ctx.lineWidth = inkW;
          strokePolyline(ctx, targetStrokes[i].pts);
        }
        if (sIdx < targetStrokes.length) {
          const st = targetStrokes[sIdx];
          const maxPt = Math.max(2, Math.ceil(st.pts.length * localT));
          ctx.strokeStyle = 'rgba(49, 130, 246, 0.72)'; ctx.lineWidth = inkW;
          strokePolyline(ctx, st.pts, maxPt);
          const head = st.pts[Math.min(st.pts.length - 1, maxPt - 1)];
          ctx.fillStyle = '#3182F6'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(head.x, head.y, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
        return;
      }

      // 4. 현재 그릴 획 1개의 방향 점선 + 시작점만 깔끔하게 표시
      if (curSeqIdx < targetStrokes.length && !strokeDone[curSeqIdx]) {
        const st = targetStrokes[curSeqIdx];
        if (!st.isDot) {
          ctx.save();
          ctx.strokeStyle = 'rgba(49, 130, 246, 0.38)';
          ctx.lineWidth = 2.4;
          ctx.setLineDash([5, 6]);
          strokePolyline(ctx, st.pts);
          ctx.restore();
          if (st.pts.length > 6 && strokeProg[curSeqIdx] < 3) {
            drawArrowHead(ctx, st.pts[2], st.pts[Math.min(8, st.pts.length - 1)], '#3182F6');
          }
        }
        const tipIdx = Math.min(st.pts.length - 1, strokeProg[curSeqIdx]);
        drawStartDot(ctx, st.pts[tipIdx].x, st.pts[tipIdx].y, curSeqIdx + 1);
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
      passed = true; stopDemo(); activePid = null;
      EngApp.tracePaths.playChime(mode === 'word' ? 'word' : 'letter');
      const startAt = performance.now();
      function snapTick(now) {
        snapAnimT = Math.min(1, (now - startAt) / 500);
        render();
        if (snapAnimT < 1) requestAnimationFrame(snapTick);
      }
      requestAnimationFrame(snapTick);
      onProgress({ ratio: 1, passed: true });
      onPass({ ratio: 1 });
    }

    function advanceRailAt(px, py) {
      if (passed || curSeqIdx >= targetStrokes.length) return;
      const st = targetStrokes[curSeqIdx];
      const pts = st.pts;
      if (st.isDot) {
        if (Math.hypot(px - pts[0].x, py - pts[0].y) <= hitR * 1.25) {
          strokeProg[curSeqIdx] = pts.length - 1;
          completeCurrentStroke();
        }
        return;
      }
      const cur = strokeProg[curSeqIdx];
      const lookAhead = Math.min(pts.length - 1, cur + 10);
      let bestIdx = cur;
      let bestDist = Infinity;
      for (let i = cur; i <= lookAhead; i++) {
        const d = Math.hypot(px - pts[i].x, py - pts[i].y);
        if (d <= hitR && d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      if (bestIdx > cur) {
        strokeProg[curSeqIdx] = bestIdx;
        onProgress({ ratio: calcProgressRatio(), passed: false });
        if (bestIdx >= pts.length - 3) {
          strokeProg[curSeqIdx] = pts.length - 1;
          completeCurrentStroke();
        }
      }
    }

    function completeCurrentStroke() {
      strokeDone[curSeqIdx] = true;
      curSeqIdx += 1;
      activePid = null;
      if (curSeqIdx >= targetStrokes.length) {
        triggerPass();
        return;
      }
      EngApp.tracePaths.playChime('stroke');
      onProgress({ ratio: calcProgressRatio(), passed: false });
      render();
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
      advanceRailAt(pt.x, pt.y);
      render();
    }

    function onMove(e) {
      if (passed || activePid !== e.pointerId) return;
      e.preventDefault();
      const pt = getPos(e);
      advanceRailAt(pt.x, pt.y);
      render();
    }

    function onUp(e) {
      if (activePid !== e.pointerId) return;
      activePid = null;
    }

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);

    render();
    if (round === 1) setTimeout(function () { if (!passed && strokeProg[0] === 0) playDemo(); }, 180);

    return {
      replayDemo: playDemo,
      clear: function () {
        if (passed) return;
        stopDemo();
        curSeqIdx = 0;
        strokeDone = new Array(targetStrokes.length).fill(false);
        strokeProg = new Array(targetStrokes.length).fill(0);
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
