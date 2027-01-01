/* =========================================================
 * math-world/eng-challenge/js/eng-trace-pad.js
 * 4선지 획순 시범 + 자유 필기 + 커버리지 자동 통과 + 깔끔한 글씨 스냅 엔진
 * - mode: 'letter' (한 글자씩 확대) | 'word' (전체 단어 가로 4선지)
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
      const mx = (pts[i].x + pts[i + 1].x) * 0.5;
      const my = (pts[i].y + pts[i + 1].y) * 0.5;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
    }
    ctx.lineTo(pts[len - 1].x, pts[len - 1].y);
    ctx.stroke();
  }

  function drawArrowHead(ctx, p0, p1, color) {
    const ang = Math.atan2(p1.y - p0.y, p1.x - p0.x);
    ctx.save();
    ctx.translate(p1.x, p1.y);
    ctx.rotate(ang);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(7, 0); ctx.lineTo(-5, -4.5); ctx.lineTo(-5, 4.5);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawStartBadge(ctx, x, y, num, isPrimary) {
    ctx.save();
    const r = isPrimary ? 10 : 7.5;
    ctx.fillStyle = isPrimary ? '#F59E0B' : '#94A3B8';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 ' + (isPrimary ? '11px' : '9px') + ' "Fredoka", sans-serif';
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
    const onProgress = typeof opts.onProgress === 'function' ? opts.onProgress : function () {};
    const onPass = typeof opts.onPass === 'function' ? opts.onPass : function () {};

    const dpr = Math.min(2, global.devicePixelRatio || 1);
    const cssW = Math.max(260, Math.round(canvas.clientWidth || 360));
    const cssH = Math.max(150, Math.round(canvas.clientHeight || (mode === 'letter' ? 186 : 156)));
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const layout = EngApp.tracePaths.layoutWordStrokes(targetText, cssW, cssH);
    const targetStrokes = layout.strokes;
    const guideW = Math.max(8, Math.min(18, layout.scale * 0.105));
    const inkW = Math.max(6.5, Math.min(14, layout.scale * 0.088));
    const hitR = mode === 'letter' ? Math.max(20, layout.scale * 0.18) : Math.max(16, layout.scale * 0.21);

    let covFlags = targetStrokes.map(function (st) { return new Array(st.pts.length).fill(false); });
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

    function drawFourLines() {
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.fillStyle = passed ? '#F0FDF4' : '#FFFFFF';
      ctx.fillRect(0, 0, cssW, cssH);
      const lines = [
        { y: cssH * 0.18, c: '#CBD5E1', w: 1.4, d: [] },
        { y: cssH * 0.44, c: '#94A3B8', w: 1.3, d: [6, 5] },
        { y: cssH * 0.72, c: '#F08C8C', w: 1.8, d: [] },
        { y: cssH * 0.90, c: '#CBD5E1', w: 1.4, d: [] }
      ];
      lines.forEach(function (ln) {
        ctx.save();
        ctx.strokeStyle = ln.c; ctx.lineWidth = ln.w; ctx.setLineDash(ln.d);
        ctx.beginPath(); ctx.moveTo(10, Math.round(ln.y)); ctx.lineTo(cssW - 10, Math.round(ln.y)); ctx.stroke();
        ctx.restore();
      });
    }

    function getStrokeCov(idx) {
      const arr = covFlags[idx];
      if (!arr || !arr.length) return 1;
      let hit = 0;
      for (let i = 0; i < arr.length; i++) if (arr[i]) hit++;
      return hit / arr.length;
    }

    function getOverallCov() {
      let total = 0, hit = 0;
      const byChar = {};
      targetStrokes.forEach(function (st, si) {
        const arr = covFlags[si];
        if (!byChar[st.charIdx]) byChar[st.charIdx] = { total: 0, hit: 0 };
        for (let i = 0; i < arr.length; i++) {
          total++; byChar[st.charIdx].total++;
          if (arr[i]) { hit++; byChar[st.charIdx].hit++; }
        }
      });
      const ratio = total ? hit / total : 0;
      const allTouched = Object.keys(byChar).every(function (ck) {
        return byChar[ck].total > 0 && (byChar[ck].hit / byChar[ck].total) >= 0.42;
      });
      return { ratio: ratio, allTouched: allTouched };
    }

    function drawSparkles(t) {
      const cx = cssW * 0.5, cy = cssH * 0.5;
      const cols = ['#FACC15', '#38BDF8', '#4ADE80', '#FB7185'];
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + t * 0.8;
        const rad = 28 + t * Math.min(cssW * 0.34, 92);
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
      drawFourLines();
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (passed) {
        ctx.strokeStyle = '#16A34A';
        ctx.lineWidth = guideW * 1.02;
        targetStrokes.forEach(function (st) { strokePolyline(ctx, st.pts); });
        ctx.restore();
        if (snapAnimT < 1) drawSparkles(snapAnimT);
        return;
      }

      ctx.strokeStyle = 'rgba(100, 116, 139, ' + (round >= 2 ? 0.16 : 0.34) + ')';
      ctx.lineWidth = guideW;
      targetStrokes.forEach(function (st) { strokePolyline(ctx, st.pts); });

      if (demoActive && typeof demoElapsed === 'number') {
        const sIdx = Math.floor(demoElapsed / demoDur);
        const localT = (demoElapsed % demoDur) / demoDur;
        for (let i = 0; i < Math.min(sIdx, targetStrokes.length); i++) {
          ctx.strokeStyle = 'rgba(29, 140, 248, 0.32)';
          ctx.lineWidth = inkW;
          strokePolyline(ctx, targetStrokes[i].pts);
        }
        if (sIdx < targetStrokes.length) {
          const st = targetStrokes[sIdx];
          const maxPt = Math.max(2, Math.ceil(st.pts.length * localT));
          ctx.strokeStyle = 'rgba(29, 140, 248, 0.72)';
          ctx.lineWidth = inkW;
          strokePolyline(ctx, st.pts, maxPt);
          const head = st.pts[Math.min(st.pts.length - 1, maxPt - 1)];
          ctx.fillStyle = '#F59E0B'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(head.x, head.y, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      }

      ctx.strokeStyle = '#1D4ED8';
      ctx.lineWidth = inkW;
      userStrokes.forEach(function (pts) { strokePolyline(ctx, pts); });

      if (!demoActive && round === 1) {
        let activeIdx = targetStrokes.findIndex(function (_, i) { return getStrokeCov(i) < 0.65; });
        if (activeIdx < 0) activeIdx = 0;
        if (mode === 'letter') {
          targetStrokes.forEach(function (st, i) {
            if (getStrokeCov(i) >= 0.7) return;
            const isPrim = i === activeIdx;
            if (isPrim && !st.isDot && st.pts.length > 5) {
              drawArrowHead(ctx, st.pts[2], st.pts[Math.min(7, st.pts.length - 1)], '#F59E0B');
            }
            drawStartBadge(ctx, st.pts[0].x, st.pts[0].y, i + 1, isPrim);
          });
        } else {
          const st = targetStrokes[activeIdx];
          if (st) {
            if (!st.isDot && st.pts.length > 5) {
              drawArrowHead(ctx, st.pts[2], st.pts[Math.min(7, st.pts.length - 1)], '#F59E0B');
            }
            drawStartBadge(ctx, st.pts[0].x, st.pts[0].y, st.strokeIdx + 1, true);
          }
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

    function triggerPass(ratio) {
      if (passed) return;
      passed = true;
      stopDemo();
      activePid = null;
      curUserStroke = null;
      EngApp.tracePaths.playChime(mode === 'word' ? 'word' : 'letter');
      const startAt = performance.now();
      function snapTick(now) {
        snapAnimT = Math.min(1, (now - startAt) / 520);
        render();
        if (snapAnimT < 1) requestAnimationFrame(snapTick);
      }
      requestAnimationFrame(snapTick);
      onProgress({ ratio: 1, passed: true });
      onPass({ ratio: ratio });
    }

    function markNear(px, py) {
      targetStrokes.forEach(function (st, si) {
        const flags = covFlags[si];
        const r = st.isDot ? hitR * 1.25 : hitR;
        for (let i = 0; i < st.pts.length; i++) {
          if (flags[i]) continue;
          if (Math.hypot(px - st.pts[i].x, py - st.pts[i].y) <= r) {
            flags[i] = true;
            if (st.isDot) { for (let k = 0; k < flags.length; k++) flags[k] = true; break; }
          }
        }
      });
    }

    function checkCov(allowPassNow) {
      const cov = getOverallCov();
      const th = mode === 'letter' ? 0.72 : 0.66;
      onProgress({ ratio: Math.min(1, cov.ratio / th), passed: false });
      if (allowPassNow && cov.ratio >= th && cov.allTouched) triggerPass(cov.ratio);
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
      checkCov(false);
    }

    function onMove(e) {
      if (passed || activePid !== e.pointerId || !curUserStroke) return;
      e.preventDefault();
      const pt = getPos(e);
      const prev = curUserStroke[curUserStroke.length - 1];
      if (Math.hypot(pt.x - prev.x, pt.y - prev.y) >= 2.2) {
        curUserStroke.push(pt);
        markNear(pt.x, pt.y);
        render();
        checkCov(false);
      }
    }

    function onUp(e) {
      if (activePid !== e.pointerId) return;
      activePid = null;
      curUserStroke = null;
      if (!passed) checkCov(true);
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
        userStrokes = []; curUserStroke = null;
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
