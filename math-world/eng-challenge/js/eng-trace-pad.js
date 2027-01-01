/* =========================================================
 * math-world/eng-challenge/js/eng-trace-pad.js
 * 방식 1: 가로 4선지 단어 통째로 따라쓰기 캔버스 위젯
 * - 부드러운 자유 필기(손 떼거나 이탈해도 초기화 없음)
 * - 4선지(하늘선 · 중간 점선 · 빨간 기준선 · 바닥선) + 1회차 가이드 / 2회차 연한(혼자) 쓰기
 * ========================================================= */
(function (global) {
  'use strict';
  const EngApp = (global.EngApp = global.EngApp || {});

  function mount(canvas, opts) {
    if (!canvas) return null;
    opts = opts || {};
    const word = String(opts.word || '').trim();
    const round = Number(opts.round) || 1; // 1: 따라쓰기, 2: 연한 가이드(또는 혼자쓰기)
    const blankGuide = !!opts.blankGuide;
    const onInkChange = typeof opts.onInkChange === 'function' ? opts.onInkChange : function () {};

    const dpr = Math.min(2, global.devicePixelRatio || 1);
    const cssW = Math.max(260, Math.round(canvas.clientWidth || 360));
    const cssH = Math.max(130, Math.round(canvas.clientHeight || 150));
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let strokes = [];
    let currentStroke = null;
    let activePid = null;
    let totalLen = 0;

    function drawGuideLayer() {
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, cssW, cssH);

      const yTop = Math.round(cssH * 0.18);
      const yMid = Math.round(cssH * 0.44);
      const yBase = Math.round(cssH * 0.72);
      const yBot = Math.round(cssH * 0.90);

      // 1. 하늘선
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(10, yTop); ctx.lineTo(cssW - 10, yTop); ctx.stroke();

      // 2. 중간 점선
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1.3;
      ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.moveTo(10, yMid); ctx.lineTo(cssW - 10, yMid); ctx.stroke();
      ctx.setLineDash([]);

      // 3. 빨간 기준선
      ctx.strokeStyle = '#F08C8C';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(10, yBase); ctx.lineTo(cssW - 10, yBase); ctx.stroke();

      // 4. 바닥선
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(10, yBot); ctx.lineTo(cssW - 10, yBot); ctx.stroke();

      // 단어 가이드 텍스트
      if (word && !blankGuide) {
        const len = word.length;
        const fontSize = len <= 3 ? 72 : (len <= 5 ? 64 : (len <= 7 ? 52 : (len <= 9 ? 42 : 34)));
        ctx.save();
        ctx.font = '700 ' + fontSize + 'px "Quicksand", "Fredoka", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = round >= 2 ? 'rgba(148, 163, 184, 0.22)' : 'rgba(148, 163, 184, 0.42)';
        ctx.fillText(word, cssW / 2, yBase - 1);
        ctx.restore();
      }
    }

    function drawAllStrokes() {
      drawGuideLayer();
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#1D4ED8';
      ctx.lineWidth = 6.5;
      strokes.forEach(function (pts) {
        if (!pts.length) return;
        if (pts.length === 1) {
          ctx.fillStyle = '#1D4ED8';
          ctx.beginPath();
          ctx.arc(pts[0].x, pts[0].y, 3.2, 0, Math.PI * 2);
          ctx.fill();
          return;
        }
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) {
          const mx = (pts[i].x + pts[i + 1].x) * 0.5;
          const my = (pts[i].y + pts[i + 1].y) * 0.5;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
        }
        const last = pts[pts.length - 1];
        ctx.lineTo(last.x, last.y);
        ctx.stroke();
      });
      ctx.restore();
    }

    function getPos(e) {
      const r = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / (r.width || 1)) * cssW,
        y: ((e.clientY - r.top) / (r.height || 1)) * cssH
      };
    }

    const minTargetLen = Math.max(45, word.length * 26);

    function emitProgress() {
      const ratio = Math.min(1, totalLen / minTargetLen);
      onInkChange({ totalLen: totalLen, strokeCount: strokes.length, ratio: ratio, ready: totalLen >= minTargetLen });
    }

    function onDown(e) {
      e.preventDefault();
      activePid = e.pointerId;
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      }
      const pt = getPos(e);
      currentStroke = [pt];
      strokes.push(currentStroke);
      totalLen += 4;
      drawAllStrokes();
      emitProgress();
    }

    function onMove(e) {
      if (activePid !== e.pointerId || !currentStroke) return;
      e.preventDefault();
      const pt = getPos(e);
      const prev = currentStroke[currentStroke.length - 1];
      const dist = Math.hypot(pt.x - prev.x, pt.y - prev.y);
      if (dist >= 2.2) {
        currentStroke.push(pt);
        totalLen += dist;
        drawAllStrokes();
        emitProgress();
      }
    }

    function onUp(e) {
      if (activePid !== e.pointerId) return;
      activePid = null;
      currentStroke = null;
    }

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);

    drawAllStrokes();
    emitProgress();

    return {
      clear: function () {
        strokes = [];
        currentStroke = null;
        totalLen = 0;
        drawAllStrokes();
        emitProgress();
      },
      destroy: function () {
        canvas.removeEventListener('pointerdown', onDown);
        canvas.removeEventListener('pointermove', onMove);
        canvas.removeEventListener('pointerup', onUp);
        canvas.removeEventListener('pointercancel', onUp);
      }
    };
  }

  EngApp.tracePad = { mount: mount };
})(window);
