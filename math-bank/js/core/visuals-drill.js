/* =========================================================
   js/visuals-drill.js · 원리·전략 연산 드릴 전용 SVG 도판 11종 (1·2·3학년 공용)
   - 기존 visuals.js / visuals-g1.js / visuals-var.js 무수정 플러그인 등록
   - PDF 모드: solved: false -> 연필 필기용 빈칸(□) / solved: true -> 모범 예시 컬러 채움
   - 인앱·던전 실시간 빈칸 릴레이 모드: revealStep / activeStep / typedValue 지원
     · 현재 풀어야 할 빈칸 1개 강조(? 또는 입력 중인 숫자 실시간 표시)
     · 단계 완료 시 도판 빈칸이 차례대로 채워지고 최종 완료 시 전체 도판 완성
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isInteractive(v) {
    return !!(v && (v.activeStep != null || v.revealStep != null));
  }

  function stepState(v, idx) {
    if (v && v.solved) return { state: 'solved', typed: '' };
    const rev = (v && v.revealStep != null) ? Number(v.revealStep) : -1;
    if (rev >= 0 && idx < rev) return { state: 'solved', typed: '' };
    const act = (v && v.activeStep != null) ? Number(v.activeStep) : -1;
    if (act >= 0 && idx === act) {
      return { state: 'active', typed: v.typedValue != null ? String(v.typedValue) : '' };
    }
    return { state: 'empty', typed: '' };
  }

  function blankBoxSVG(cx, cy, w, h, val, stObj, accent, activePrefix) {
    const st = typeof stObj === 'boolean' ? { state: stObj ? 'solved' : 'empty', typed: '' } : (stObj || { state: 'empty', typed: '' });
    const x = cx - w / 2;
    const y = cy - h / 2;
    if (st.state === 'solved') {
      const stroke = accent || '#2563EB';
      const fill = '#EFF6FF';
      const txtCol = accent || '#1D4ED8';
      return (
        '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>' +
        '<text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" font-size="14" font-weight="900" fill="' + txtCol + '">' + esc(val) + '</text>'
      );
    }
    if (st.state === 'active') {
      const disp = st.typed ? ((activePrefix || '') + st.typed) : '?';
      return (
        '<rect class="vd-svg-active-box" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="#EEF2FF" stroke="#4F46E5" stroke-width="2.6"/>' +
        '<text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" font-size="14.5" font-weight="900" fill="' + (st.typed ? '#312E81' : '#4F46E5') + '">' + esc(disp) + '</text>'
      );
    }
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5" fill="#FFFFFF" stroke="#64748B" stroke-width="1.8" stroke-dasharray="3,2"/>';
  }

  function pillSVG(cx, cy, w, h, text, fill, stroke, txtCol) {
    return (
      '<rect x="' + (cx - w / 2) + '" y="' + (cy - h / 2) + '" width="' + w + '" height="' + h + '" rx="' + (h / 2) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.6"/>' +
      '<text x="' + cx + '" y="' + (cy + 4.5) + '" text-anchor="middle" font-size="12" font-weight="900" fill="' + txtCol + '">' + esc(text) + '</text>'
    );
  }

  function blankSpan(val, stObj, cls) {
    const st = typeof stObj === 'boolean' ? { state: stObj ? 'solved' : 'empty', typed: '' } : (stObj || { state: 'empty', typed: '' });
    const extra = cls ? (' ' + cls) : '';
    if (st.state === 'solved') {
      return '<span class="vd-blank is-solved' + extra + '">' + esc(val) + '</span>';
    }
    if (st.state === 'active') {
      const hasTyped = st.typed !== '';
      return '<span class="vd-blank is-active' + (hasTyped ? ' is-typed' : '') + extra + '">' + esc(hasTyped ? st.typed : '?') + '</span>';
    }
    return '<span class="vd-blank' + extra + '"></span>';
  }

  function inlineStepText(val, stObj) {
    if (stObj.state === 'solved') return String(val);
    if (stObj.state === 'active') return '[' + (stObj.typed || '?') + ']';
    return '□';
  }

  /* 1. double-ten-frame-move */
  function renderDoubleTenFrameMove(v) {
    const op = v.op === '-' ? '-' : '+';
    const a = Number(v.a || 8);
    const b = Number(v.b || 5);
    const cell = 22;
    const padX = 12;
    const padY = 12;
    const gap = 26;
    const fW = cell * 5;
    const fH = cell * 2;
    const svgW = padX * 2 + fW * 2 + gap;
    const svgH = padY + fH + 22;

    let body = '';
    function drawGrid(ox, oy, borderCol) {
      let g = '<rect x="' + ox + '" y="' + oy + '" width="' + fW + '" height="' + fH + '" rx="5" fill="#FFFFFF" stroke="' + borderCol + '" stroke-width="1.8"/>';
      for (let c = 1; c < 5; c++) {
        g += '<line x1="' + (ox + c * cell) + '" y1="' + oy + '" x2="' + (ox + c * cell) + '" y2="' + (oy + fH) + '" stroke="#CBD5E1" stroke-width="1.1"/>';
      }
      g += '<line x1="' + ox + '" y1="' + (oy + cell) + '" x2="' + (ox + fW) + '" y2="' + (oy + cell) + '" stroke="#CBD5E1" stroke-width="1.1"/>';
      return g;
    }

    const ox1 = padX;
    const ox2 = padX + fW + gap;
    body += drawGrid(ox1, padY, '#3B82F6');
    body += drawGrid(ox2, padY, '#F97316');

    function cellCenter(ox, idx) {
      const r = Math.floor(idx / 5);
      const c = idx % 5;
      return [ox + c * cell + cell / 2, padY + r * cell + cell / 2];
    }

    if (op === '+') {
      const move = Math.max(0, 10 - a);
      const remain = Math.max(0, b - move);
      const st0 = stepState(v, 0);
      const st1 = stepState(v, 1);
      const st2 = stepState(v, 2);
      const movedDone = st0.state === 'solved';

      for (let i = 0; i < Math.min(10, a); i++) {
        const p = cellCenter(ox1, i);
        body += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7" fill="#3B82F6"/>';
      }
      for (let i = a; i < 10; i++) {
        const p = cellCenter(ox1, i);
        if (movedDone) {
          body += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7" fill="#FB923C" stroke="#EA580C" stroke-width="1.4"/>';
        } else {
          const strokeCol = st0.state === 'active' ? '#4F46E5' : '#F97316';
          body += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6.5" fill="' + (st0.state === 'active' ? '#EEF2FF' : 'none') + '" stroke="' + strokeCol + '" stroke-width="' + (st0.state === 'active' ? '2' : '1.6') + '" stroke-dasharray="2.5,2"/>';
        }
      }
      for (let j = 0; j < Math.min(10, b); j++) {
        const p = cellCenter(ox2, j);
        const isMoved = j < move;
        if (isMoved && movedDone) {
          body += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6.5" fill="none" stroke="#CBD5E1" stroke-width="1.3" stroke-dasharray="2.5,2" opacity="0.75"/>';
        } else {
          body += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7" fill="' + (isMoved ? '#FED7AA' : '#FB923C') + '" stroke="#EA580C" stroke-width="' + (isMoved ? '1.8' : '1') + '"' + (isMoved ? ' stroke-dasharray="2.5,2"' : '') + '/>';
        }
      }
      const fromP = cellCenter(ox2, 0);
      const toP = cellCenter(ox1, Math.min(9, a));
      body += '<path d="M ' + fromP[0] + ' ' + (padY - 2) + ' Q ' + ((fromP[0] + toP[0]) / 2) + ' ' + (padY - 14) + ' ' + toP[0] + ' ' + (padY - 2) + '" fill="none" stroke="' + (movedDone ? '#10B981' : '#EA580C') + '" stroke-width="1.8" stroke-dasharray="3,2"/>';
      body += '<polygon points="' + (toP[0] - 4) + ',' + (padY - 4) + ' ' + (toP[0] + 4) + ',' + (padY - 4) + ' ' + toP[0] + ',' + (padY + 2) + '" fill="' + (movedDone ? '#10B981' : '#EA580C') + '"/>';

      const lbl1Col = st0.state === 'active' ? '#4F46E5' : (movedDone ? '#059669' : '#1D4ED8');
      const lbl2Col = st1.state === 'active' ? '#4F46E5' : (st1.state === 'solved' ? '#059669' : '#C2410C');
      body += '<text x="' + (ox1 + fW / 2) + '" y="' + (padY + fH + 15) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="' + lbl1Col + '">' + a + '에 ' + inlineStepText(move, st0) + ' 옮겨 10</text>';
      body += '<text x="' + (ox2 + fW / 2) + '" y="' + (padY + fH + 15) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="' + lbl2Col + '">남은 수 ' + inlineStepText(remain, st1) + '</text>';

      return (
        '<div class="vd-box">' +
          '<svg class="vd-svg vd-dtf-svg" viewBox="0 0 ' + svgW + ' ' + svgH + '" role="img" aria-label="더블 10프레임 덧셈">' + body + '</svg>' +
          '<div class="vd-eq-line">10 + ' + blankSpan(remain, st1) + ' = ' + blankSpan(a + b, st2, 'is-ans') + '</div>' +
        '</div>'
      );
    } else {
      const ones = Math.max(0, a - 10);
      const mode = v.mode || 'ten-first';
      const st0 = stepState(v, 0);
      const st1 = stepState(v, 1);

      for (let i = 0; i < 10; i++) {
        const p = cellCenter(ox1, i);
        body += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7" fill="#3B82F6"/>';
      }
      for (let j = 0; j < ones; j++) {
        const p = cellCenter(ox2, j);
        body += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7" fill="#FB923C"/>';
      }
      function drawX(p) {
        return '<path d="M ' + (p[0] - 6) + ' ' + (p[1] - 6) + ' L ' + (p[0] + 6) + ' ' + (p[1] + 6) + ' M ' + (p[0] + 6) + ' ' + (p[1] - 6) + ' L ' + (p[0] - 6) + ' ' + (p[1] + 6) + '" stroke="#DC2626" stroke-width="2.2" stroke-linecap="round"/>';
      }
      if (mode === 'ten-first') {
        for (let k = 0; k < Math.min(10, b); k++) body += drawX(cellCenter(ox1, 9 - k));
        const leftRem = 10 - b;
        const lbl1Col = st0.state === 'active' ? '#4F46E5' : (st0.state === 'solved' ? '#059669' : '#1D4ED8');
        body += '<text x="' + (ox1 + fW / 2) + '" y="' + (padY + fH + 15) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="' + lbl1Col + '">10 − ' + b + ' = ' + inlineStepText(leftRem, st0) + '</text>';
        body += '<text x="' + (ox2 + fW / 2) + '" y="' + (padY + fH + 15) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#C2410C">원래 ' + ones + '개</text>';
        return (
          '<div class="vd-box">' +
            '<svg class="vd-svg vd-dtf-svg" viewBox="0 0 ' + svgW + ' ' + svgH + '" role="img" aria-label="더블 10프레임 뺄셈">' + body + '</svg>' +
            '<div class="vd-eq-line">' + blankSpan(leftRem, st0) + ' + ' + ones + ' = ' + blankSpan(a - b, st1, 'is-ans') + '</div>' +
          '</div>'
        );
      } else {
        for (let j = 0; j < ones; j++) body += drawX(cellCenter(ox2, j));
        const rest = Math.max(0, b - ones);
        for (let k = 0; k < rest; k++) body += drawX(cellCenter(ox1, 9 - k));
        const lbl1Col = st0.state === 'active' ? '#4F46E5' : (st0.state === 'solved' ? '#059669' : '#1D4ED8');
        body += '<text x="' + (ox1 + fW / 2) + '" y="' + (padY + fH + 15) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="' + lbl1Col + '">10에서 ' + inlineStepText(rest, st0) + ' 더 빼기</text>';
        body += '<text x="' + (ox2 + fW / 2) + '" y="' + (padY + fH + 15) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#C2410C">먼저 ' + ones + ' 빼기</text>';
        return (
          '<div class="vd-box">' +
            '<svg class="vd-svg vd-dtf-svg" viewBox="0 0 ' + svgW + ' ' + svgH + '" role="img" aria-label="더블 10프레임 뺄셈">' + body + '</svg>' +
            '<div class="vd-eq-line">10 − ' + blankSpan(rest, st0) + ' = ' + blankSpan(a - b, st1, 'is-ans') + '</div>' +
          '</div>'
        );
      }
    }
  }

  /* 2. ten-split-bridge */
  function renderTenSplitBridge(v) {
    const mode = v.mode || 'add-front';
    const a = Number(v.a);
    const b = Number(v.b);
    const s1 = Number(v.splitA);
    const s2 = Number(v.splitB);
    const mid = Number(v.midVal);
    const ans = Number(v.ans);
    const isSub = mode === 'sub-ten' || mode === 'sub-bridge';
    const op = isSub ? '−' : '+';
    const inter = isInteractive(v);

    const st0 = stepState(v, 0);
    const st1 = stepState(v, 1);
    const st2 = stepState(v, 2);
    const stAns = mode === 'sub-ten' ? st1 : st2;

    let svg = '';
    svg += '<text x="58" y="28" text-anchor="middle" font-size="19" font-weight="900" fill="#0F172A">' + a + '</text>';
    svg += '<text x="95" y="28" text-anchor="middle" font-size="17" font-weight="900" fill="#475569">' + op + '</text>';
    svg += '<text x="132" y="28" text-anchor="middle" font-size="19" font-weight="900" fill="#0F172A">' + b + '</text>';
    svg += '<text x="166" y="28" text-anchor="middle" font-size="17" font-weight="900" fill="#475569">=</text>';
    svg += blankBoxSVG(206, 22, 42, 26, ans, stAns, '#059669');

    if (mode === 'add-front' || mode === 'sub-bridge') {
      svg += '<line x1="132" y1="35" x2="112" y2="56" stroke="#2563EB" stroke-width="1.8"/>';
      svg += '<line x1="132" y1="35" x2="154" y2="56" stroke="#2563EB" stroke-width="1.8"/>';
      svg += blankBoxSVG(110, 70, 32, 24, s1, st0, '#2563EB');
      svg += blankBoxSVG(156, 70, 32, 24, s2, st1, '#2563EB');
      svg += '<path d="M 58 36 L 58 96 L 110 96 L 110 83" fill="none" stroke="#F97316" stroke-width="1.8"/>';
      svg += pillSVG(84, 108, 36, 22, '10', '#FFF7ED', '#F97316', '#C2410C');
    } else if (mode === 'add-back') {
      svg += '<line x1="58" y1="35" x2="36" y2="56" stroke="#2563EB" stroke-width="1.8"/>';
      svg += '<line x1="58" y1="35" x2="80" y2="56" stroke="#2563EB" stroke-width="1.8"/>';
      svg += blankBoxSVG(34, 70, 32, 24, s1, st1, '#2563EB');
      svg += blankBoxSVG(82, 70, 32, 24, s2, st0, '#2563EB');
      svg += '<path d="M 82 83 L 82 96 L 132 96 L 132 36" fill="none" stroke="#F97316" stroke-width="1.8"/>';
      svg += pillSVG(107, 108, 36, 22, '10', '#FFF7ED', '#F97316', '#C2410C');
    } else {
      const stS2 = inter ? { state: 'solved', typed: '' } : (v.solved ? { state: 'solved', typed: '' } : { state: 'empty', typed: '' });
      svg += '<line x1="58" y1="35" x2="36" y2="56" stroke="#2563EB" stroke-width="1.8"/>';
      svg += '<line x1="58" y1="35" x2="80" y2="56" stroke="#2563EB" stroke-width="1.8"/>';
      svg += pillSVG(34, 70, 32, 22, '10', '#EFF6FF', '#2563EB', '#1D4ED8');
      svg += inter
        ? pillSVG(82, 70, 32, 22, String(s2), '#EFF6FF', '#3B82F6', '#1D4ED8')
        : blankBoxSVG(82, 70, 30, 24, s2, stS2, '#2563EB');
      svg += '<path d="M 34 82 L 34 98 L 132 98 L 132 36" fill="none" stroke="#F97316" stroke-width="1.8"/>';
      svg += blankBoxSVG(83, 108, 38, 22, mid, st0, '#C2410C');
    }

    const eqLine = mode === 'add-front'
      ? '10 + ' + blankSpan(s2, st1) + ' = ' + blankSpan(ans, st2, 'is-ans')
      : mode === 'add-back'
      ? blankSpan(s1, st1) + ' + 10 = ' + blankSpan(ans, st2, 'is-ans')
      : mode === 'sub-bridge'
      ? '10 − ' + blankSpan(s2, st1) + ' = ' + blankSpan(ans, st2, 'is-ans')
      : blankSpan(mid, st0) + ' + ' + (inter ? ('<b>' + s2 + '</b>') : blankSpan(s2, v.solved)) + ' = ' + blankSpan(ans, st1, 'is-ans');

    return (
      '<div class="vd-box">' +
        '<svg class="vd-svg vd-tsb-svg" viewBox="0 0 244 124" role="img" aria-label="10 만들기 가르기 도식">' + svg + '</svg>' +
        '<div class="vd-eq-line">' + eqLine + '</div>' +
      '</div>'
    );
  }

  /* 3. place-split-tree (2자리·3자리 공용) */
  function renderPlaceSplitTree(v) {
    const op = v.op === '-' ? '−' : '+';
    const is3D = v.aH != null && v.bH != null;

    if (!is3D) {
      const st0 = stepState(v, 0);
      const st1 = stepState(v, 1);
      const st2 = stepState(v, 2);
      const svg =
        '<text x="68" y="24" text-anchor="middle" font-size="18" font-weight="900" fill="#0F172A">' + v.a + '</text>' +
        '<text x="122" y="24" text-anchor="middle" font-size="16" font-weight="900" fill="#475569">' + op + '</text>' +
        '<text x="176" y="24" text-anchor="middle" font-size="18" font-weight="900" fill="#0F172A">' + v.b + '</text>' +
        '<line x1="68" y1="30" x2="40" y2="48" stroke="#2563EB" stroke-width="1.8"/>' +
        '<line x1="68" y1="30" x2="96" y2="48" stroke="#EA580C" stroke-width="1.8"/>' +
        pillSVG(40, 60, 38, 22, v.aT, '#EFF6FF', '#3B82F6', '#1D4ED8') +
        pillSVG(96, 60, 34, 22, v.aO, '#FFF7ED', '#F97316', '#C2410C') +
        '<line x1="176" y1="30" x2="148" y2="48" stroke="#2563EB" stroke-width="1.8"/>' +
        '<line x1="176" y1="30" x2="204" y2="48" stroke="#EA580C" stroke-width="1.8"/>' +
        pillSVG(148, 60, 38, 22, v.bT, '#EFF6FF', '#3B82F6', '#1D4ED8') +
        pillSVG(204, 60, 34, 22, v.bO, '#FFF7ED', '#F97316', '#C2410C') +
        '<path d="M 40 72 L 40 84 L 148 84 L 148 72" fill="none" stroke="#3B82F6" stroke-width="1.6"/>' +
        '<path d="M 96 72 L 96 96 L 204 96 L 204 72" fill="none" stroke="#F97316" stroke-width="1.6"/>';
      return (
        '<div class="vd-box">' +
          '<svg class="vd-svg vd-pst-svg" viewBox="0 0 244 104" role="img" aria-label="자릿값 가르기 도식">' + svg + '</svg>' +
          '<div class="vd-pst-steps">' +
            '<div class="vd-step-row"><span class="vd-tag is-blue">십</span> ' + v.aT + ' ' + op + ' ' + v.bT + ' = ' + blankSpan(v.sumT, st0) + '</div>' +
            '<div class="vd-step-row"><span class="vd-tag is-orange">일</span> ' + v.aO + ' ' + op + ' ' + v.bO + ' = ' + blankSpan(v.sumO, st1) + '</div>' +
            '<div class="vd-eq-line">' + blankSpan(v.sumT, st0) + ' + ' + blankSpan(v.sumO, st1) + ' = ' + blankSpan(v.ans, st2, 'is-ans') + '</div>' +
          '</div>' +
        '</div>'
      );
    }

    const st0 = stepState(v, 0);
    const st1 = stepState(v, 1);
    const st2 = stepState(v, 2);
    const st3 = stepState(v, 3);
    const svg3 =
      '<text x="72" y="22" text-anchor="middle" font-size="16" font-weight="900" fill="#0F172A">' + v.a + '</text>' +
      '<text x="136" y="22" text-anchor="middle" font-size="15" font-weight="900" fill="#475569">' + op + '</text>' +
      '<text x="200" y="22" text-anchor="middle" font-size="16" font-weight="900" fill="#0F172A">' + v.b + '</text>' +
      '<line x1="72" y1="27" x2="30" y2="44" stroke="#7C3AED" stroke-width="1.6"/>' +
      '<line x1="72" y1="27" x2="72" y2="44" stroke="#2563EB" stroke-width="1.6"/>' +
      '<line x1="72" y1="27" x2="112" y2="44" stroke="#EA580C" stroke-width="1.6"/>' +
      pillSVG(30, 56, 38, 20, v.aH, '#F5F3FF', '#8B5CF6', '#6D28D9') +
      pillSVG(72, 56, 34, 20, v.aT, '#EFF6FF', '#3B82F6', '#1D4ED8') +
      pillSVG(112, 56, 28, 20, v.aO, '#FFF7ED', '#F97316', '#C2410C') +
      '<line x1="200" y1="27" x2="160" y2="44" stroke="#7C3AED" stroke-width="1.6"/>' +
      '<line x1="200" y1="27" x2="200" y2="44" stroke="#2563EB" stroke-width="1.6"/>' +
      '<line x1="200" y1="27" x2="240" y2="44" stroke="#EA580C" stroke-width="1.6"/>' +
      pillSVG(160, 56, 38, 20, v.bH, '#F5F3FF', '#8B5CF6', '#6D28D9') +
      pillSVG(200, 56, 34, 20, v.bT, '#EFF6FF', '#3B82F6', '#1D4ED8') +
      pillSVG(240, 56, 28, 20, v.bO, '#FFF7ED', '#F97316', '#C2410C');

    return (
      '<div class="vd-box">' +
        '<svg class="vd-svg vd-pst-svg" viewBox="0 0 272 72" role="img" aria-label="세 자리 자릿값 가르기">' + svg3 + '</svg>' +
        '<div class="vd-pst-steps">' +
          '<div class="vd-step-row"><span class="vd-tag is-purple">백</span> ' + v.aH + ' ' + op + ' ' + v.bH + ' = ' + blankSpan(v.sumH, st0) + '</div>' +
          '<div class="vd-step-row"><span class="vd-tag is-blue">십</span> ' + v.aT + ' ' + op + ' ' + v.bT + ' = ' + blankSpan(v.sumT, st1) + '</div>' +
          '<div class="vd-step-row"><span class="vd-tag is-orange">일</span> ' + v.aO + ' ' + op + ' ' + v.bO + ' = ' + blankSpan(v.sumO, st2) + '</div>' +
          '<div class="vd-eq-line">' + blankSpan(v.sumH, st0) + ' + ' + blankSpan(v.sumT, st1) + ' + ' + blankSpan(v.sumO, st2) + ' = ' + blankSpan(v.ans, st3, 'is-ans') + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  /* 4. jump-number-line */
  function renderJumpNumberLine(v) {
    const jumps = v.jumps || [];
    const isBack = !!v.backward;
    const w = 264;
    const h = 92;
    const yLine = 60;
    const n = jumps.length;
    const xs = [];
    for (let i = 0; i <= n; i++) {
      const ratio = n > 0 ? (i / n) : 0;
      xs.push(isBack ? (w - 28 - ratio * (w - 56)) : (28 + ratio * (w - 56)));
    }

    let svg = '<line x1="12" y1="' + yLine + '" x2="' + (w - 12) + '" y2="' + yLine + '" stroke="#334155" stroke-width="2" stroke-linecap="round"/>';
    svg += '<circle cx="' + xs[0] + '" cy="' + yLine + '" r="4" fill="#1D4ED8"/>';
    svg += '<text x="' + xs[0] + '" y="' + (yLine + 20) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#0F172A">' + esc(v.start) + '</text>';

    let stepCursor = 0;
    jumps.forEach(function (jp, idx) {
      const x1 = xs[idx];
      const x2 = xs[idx + 1];
      const mx = (x1 + x2) / 2;
      const arcTop = idx === 0 ? 18 : 22;
      const col = idx === 0 ? '#2563EB' : (idx === 1 ? '#EA580C' : '#7C3AED');
      svg += '<path d="M ' + x1 + ' ' + (yLine - 3) + ' Q ' + mx + ' ' + arcTop + ' ' + x2 + ' ' + (yLine - 4) + '" fill="none" stroke="' + col + '" stroke-width="2"/>';
      const dir = x2 > x1 ? 1 : -1;
      svg += '<polygon points="' + x2 + ',' + (yLine - 4) + ' ' + (x2 - dir * 6) + ',' + (yLine - 10) + ' ' + (x2 - dir * 2) + ',' + (yLine - 13) + '" fill="' + col + '"/>';

      if (jp.hideDelta) {
        const stD = stepState(v, stepCursor++);
        svg += blankBoxSVG(mx, arcTop + 2, 38, 22, jp.label, stD, col, isBack ? '−' : '+');
      } else {
        svg += pillSVG(mx, arcTop + 2, 38, 19, jp.label, idx === 0 ? '#EFF6FF' : '#FFF7ED', col, col);
      }

      const isLast = idx === n - 1;
      svg += '<circle cx="' + x2 + '" cy="' + yLine + '" r="4" fill="' + (isLast ? '#059669' : col) + '"/>';
      if (jp.hideLand) {
        const stL = stepState(v, stepCursor++);
        svg += blankBoxSVG(x2, yLine + 17, 38, 22, jp.land, stL, isLast ? '#059669' : col);
      } else {
        svg += '<text x="' + x2 + '" y="' + (yLine + 20) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#1D4ED8">' + esc(jp.land) + '</text>';
      }
    });

    return (
      '<div class="vd-box">' +
        '<svg class="vd-svg vd-jnl-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="수직선 점프">' + svg + '</svg>' +
      '</div>'
    );
  }

  /* 5. round-adjust-flow */
  function renderRoundAdjustFlow(v) {
    const isSub = v.op === '-';
    const st0 = stepState(v, 0);
    const st1 = stepState(v, 1);
    const changeLbl = isSub
      ? (v.b + ' → ' + v.roundNum + ' (+' + v.adjust + ')')
      : (v.a + ' → ' + v.roundNum + ' (+' + v.adjust + ')');
    const step1Expr = isSub
      ? (v.a + ' − ' + v.roundNum + ' = ')
      : (v.roundNum + ' + ' + v.b + ' = ');
    const step2Op = isSub ? '+' : '−';
    const step2Note = isSub ? (v.adjust + ' 더 뺐으니 돌려주기') : (v.adjust + ' 더 더했으니 빼기');

    return (
      '<div class="vd-box vd-raf-wrap">' +
        '<div class="vd-raf-pill">' + esc(changeLbl) + '</div>' +
        '<div class="vd-step-row"><span class="vd-tag is-blue">①</span> ' + step1Expr + blankSpan(v.step1Val, st0) + '</div>' +
        '<div class="vd-step-row"><span class="vd-tag is-orange">②</span> ' + blankSpan(v.step1Val, st0) + ' ' + step2Op + ' ' + v.adjust + ' = ' + blankSpan(v.ans, st1, 'is-ans') + '</div>' +
        '<div class="vd-mini-tip">' + esc(step2Note) + '</div>' +
      '</div>'
    );
  }

  /* 6. partial-sum-vcalc (2/3자리 부분합 & 부분곱 겸용) */
  function renderPartialSumVCalc(v) {
    const op = v.op === '×' ? '×' : '+';
    const rows = v.rows || [
      { val: v.onesSum, note: '← 일의 자리 합' },
      { val: v.tensSum, note: '← 십의 자리 합' }
    ];
    const stFinal = stepState(v, rows.length);
    return (
      '<div class="vd-box vd-psv-wrap">' +
        '<div class="vd-psv-grid">' +
          '<div class="vd-psv-row"><span class="vd-psv-op"></span><span class="vd-psv-num">' + v.a + '</span><span class="vd-psv-note"></span></div>' +
          '<div class="vd-psv-row is-line"><span class="vd-psv-op">' + op + '</span><span class="vd-psv-num">' + v.b + '</span><span class="vd-psv-note"></span></div>' +
          rows.map(function (r, idx) {
            const isLast = idx === rows.length - 1;
            const stR = stepState(v, idx);
            return '<div class="vd-psv-row' + (isLast ? ' is-line' : '') + '">' +
              '<span class="vd-psv-op">' + (isLast ? '+' : '') + '</span>' +
              blankSpan(r.val, stR, 'vd-psv-box') +
              '<span class="vd-psv-note">' + esc(r.note) + '</span>' +
            '</div>';
          }).join('') +
          '<div class="vd-psv-row"><span class="vd-psv-op"></span>' + blankSpan(v.ans, stFinal, 'vd-psv-box is-ans') + '<span class="vd-psv-note">← 전체 답</span></div>' +
        '</div>' +
      '</div>'
    );
  }

  /* 7. hundred-chart-window */
  function renderHundredChartWindow(v) {
    const startRow = Number(v.startRow || 1);
    const rowCount = Number(v.rows || 4);
    const startVal = Number(v.start);
    const endVal = Number(v.end);
    const midVal = Number(v.midVal);
    const isSub = v.op === '-';
    const inter = isInteractive(v);
    const st0 = stepState(v, 0);
    const st1 = stepState(v, 1);

    let rowsHTML = '';
    for (let r = 0; r < rowCount; r++) {
      const base = (startRow + r - 1) * 10;
      rowsHTML += '<tr>';
      for (let c = 1; c <= 10; c++) {
        const val = base + c;
        let cls = '';
        let disp = String(val);
        if (val === startVal) {
          cls = 'is-start';
        } else if (val === midVal) {
          if (inter) {
            if (st0.state === 'solved') {
              cls = 'is-mid';
              disp = String(val);
            } else if (st0.state === 'active') {
              cls = 'is-mid is-active-cell';
              disp = st0.typed || '?';
            } else {
              cls = 'is-mid';
              disp = '?';
            }
          } else {
            cls = 'is-mid';
          }
        } else if (val === endVal) {
          if (st1.state === 'solved') {
            cls = 'is-end-solved';
            disp = String(val);
          } else if (st1.state === 'active') {
            cls = 'is-end-blank is-active-cell';
            disp = st1.typed || '?';
          } else {
            cls = 'is-end-blank';
            disp = '?';
          }
        }
        rowsHTML += '<td class="' + cls + '">' + esc(disp) + '</td>';
      }
      rowsHTML += '</tr>';
    }

    const rowArrow = isSub ? '위로 ' + v.stepRows + '칸' : '아래로 ' + v.stepRows + '칸';
    const colArrow = v.stepCols === 0
      ? ''
      : (v.stepCols > 0 ? ' → 오른쪽 ' + v.stepCols + '칸' : ' → 왼쪽 ' + Math.abs(v.stepCols) + '칸');

    return (
      '<div class="vd-box vd-hcw-wrap">' +
        '<div class="vd-hcw-guide">' + startVal + '에서 ' + rowArrow + colArrow + '</div>' +
        '<table class="vd-hcw-table"><tbody>' + rowsHTML + '</tbody></table>' +
        '<div class="vd-eq-line">도착한 수 = ' + blankSpan(endVal, st1, 'is-ans') + '</div>' +
      '</div>'
    );
  }

  /* 8. array-split-grid */
  function renderArraySplitGrid(v) {
    const a = Number(v.a || 7);
    const b = Number(v.b || 6);
    const s1 = Number(v.split1 || 5);
    const s2 = Number(v.split2 || (a - s1));
    const st0 = stepState(v, 0);
    const st1 = stepState(v, 1);
    const st2 = stepState(v, 2);
    const step = 14;
    const padX = 24;
    const padY = 10;
    const gapY = 8;
    const svgW = padX + b * step + 14;
    const svgH = padY * 2 + a * step + gapY;

    let svg = '';
    for (let r = 0; r < a; r++) {
      const isTop = r < s1;
      const cy = padY + r * step + step / 2 + (isTop ? 0 : gapY);
      const fill = isTop ? '#3B82F6' : '#F59E0B';
      for (let c = 0; c < b; c++) {
        const cx = padX + c * step + step / 2;
        svg += '<circle cx="' + cx + '" cy="' + cy + '" r="4.6" fill="' + fill + '"/>';
      }
    }
    const splitY = padY + s1 * step + gapY / 2;
    svg += '<line x1="8" y1="' + splitY + '" x2="' + (svgW - 6) + '" y2="' + splitY + '" stroke="#DC2626" stroke-width="1.6" stroke-dasharray="4,2"/>';
    svg += '<text x="10" y="' + (padY + (s1 * step) / 2 + 4) + '" font-size="11" font-weight="900" fill="#1D4ED8">' + s1 + '</text>';
    svg += '<text x="10" y="' + (splitY + (s2 * step) / 2 + 6) + '" font-size="11" font-weight="900" fill="#B45309">' + s2 + '</text>';

    return (
      '<div class="vd-box">' +
        '<svg class="vd-svg vd-asg-svg" viewBox="0 0 ' + svgW + ' ' + svgH + '" role="img" aria-label="곱셈 배열 쪼개기">' + svg + '</svg>' +
        '<div class="vd-eq-line">(' + s1 + '×' + b + ') + (' + s2 + '×' + b + ') = ' + blankSpan(s1 * b, st0) + ' + ' + blankSpan(s2 * b, st1) + ' = ' + blankSpan(a * b, st2, 'is-ans') + '</div>' +
      '</div>'
    );
  }

  /* 9. area-mul-box */
  function renderAreaMulBox(v) {
    const aT = Number(v.aT);
    const aO = Number(v.aO);
    const b = Number(v.b);
    const pT = aT * b;
    const pO = aO * b;
    const ans = pT + pO;
    const st0 = stepState(v, 0);
    const st1 = stepState(v, 1);
    const st2 = stepState(v, 2);

    const svg =
      '<text x="108" y="18" text-anchor="middle" font-size="13" font-weight="900" fill="#1D4ED8">' + aT + '</text>' +
      '<text x="166" y="18" text-anchor="middle" font-size="13" font-weight="900" fill="#64748B">+</text>' +
      '<text x="206" y="18" text-anchor="middle" font-size="13" font-weight="900" fill="#C2410C">' + aO + '</text>' +
      '<text x="26" y="57" text-anchor="middle" font-size="15" font-weight="900" fill="#0F172A">× ' + b + '</text>' +
      '<rect x="52" y="26" width="114" height="52" rx="6" fill="#EFF6FF" stroke="#3B82F6" stroke-width="1.8"/>' +
      '<text x="109" y="42" text-anchor="middle" font-size="11" font-weight="800" fill="#1E40AF">' + aT + ' × ' + b + '</text>' +
      blankBoxSVG(109, 60, 48, 22, pT, st0, '#1D4ED8') +
      '<rect x="172" y="26" width="68" height="52" rx="6" fill="#FFF7ED" stroke="#F97316" stroke-width="1.8"/>' +
      '<text x="206" y="42" text-anchor="middle" font-size="11" font-weight="800" fill="#C2410C">' + aO + ' × ' + b + '</text>' +
      blankBoxSVG(206, 60, 42, 22, pO, st1, '#C2410C');

    return (
      '<div class="vd-box">' +
        '<svg class="vd-svg vd-amb-svg" viewBox="0 0 252 86" role="img" aria-label="곱셈 넓이 분배 모델">' + svg + '</svg>' +
        '<div class="vd-eq-line">' + blankSpan(pT, st0) + ' + ' + blankSpan(pO, st1) + ' = ' + blankSpan(ans, st2, 'is-ans') + '</div>' +
      '</div>'
    );
  }

  /* 10. div-group-tray */
  function renderDivGroupTray(v) {
    const total = Number(v.total);
    const groups = Number(v.groups);
    const perGroup = Number(v.perGroup);
    const st0 = stepState(v, 0);
    const cols = groups <= 4 ? groups : Math.ceil(groups / 2);
    const rows = Math.ceil(groups / cols);
    const trayW = 54;
    const trayH = 38;
    const gapX = 8;
    const gapY = 8;
    const svgW = cols * trayW + (cols - 1) * gapX + 12;
    const svgH = rows * trayH + (rows - 1) * gapY + 12;

    let svg = '';
    for (let g = 0; g < groups; g++) {
      const r = Math.floor(g / cols);
      const c = g % cols;
      const ox = 6 + c * (trayW + gapX);
      const oy = 6 + r * (trayH + gapY);
      svg += '<rect x="' + ox + '" y="' + oy + '" width="' + trayW + '" height="' + trayH + '" rx="8" fill="#F0FDF4" stroke="#10B981" stroke-width="1.6"/>';
      const dotCols = perGroup <= 4 ? perGroup : Math.ceil(perGroup / 2);
      const dotRows = Math.ceil(perGroup / dotCols);
      for (let d = 0; d < perGroup; d++) {
        const dr = Math.floor(d / dotCols);
        const dc = d % dotCols;
        const dx = ox + (trayW / (dotCols + 1)) * (dc + 1);
        const dy = oy + (trayH / (dotRows + 1)) * (dr + 1);
        svg += '<circle cx="' + dx.toFixed(1) + '" cy="' + dy.toFixed(1) + '" r="3.8" fill="#059669"/>';
      }
    }

    return (
      '<div class="vd-box">' +
        '<svg class="vd-svg vd-dgt-svg" viewBox="0 0 ' + svgW + ' ' + svgH + '" role="img" aria-label="똑같이 묶어 나누기">' + svg + '</svg>' +
        '<div class="vd-step-row">' + groups + '묶음씩 → ' + groups + ' × ' + blankSpan(perGroup, st0) + ' = ' + total + '</div>' +
        '<div class="vd-eq-line">' + total + ' ÷ ' + groups + ' = ' + blankSpan(perGroup, st0, 'is-ans') + '</div>' +
      '</div>'
    );
  }

  /* 11. fact-triangle */
  function renderFactTriangle(v) {
    const top = Number(v.top);
    const left = Number(v.left);
    const right = Number(v.right);
    const hide = v.hide || 'right';
    const st0 = stepState(v, 0);

    const svg =
      '<polygon points="110,12 22,108 198,108" fill="#FEFCE8" stroke="#D97706" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<text x="110" y="64" text-anchor="middle" font-size="13" font-weight="900" fill="#B45309">× · ÷</text>' +
      (hide === 'top'
        ? blankBoxSVG(110, 36, 40, 24, top, st0, '#B45309')
        : '<text x="110" y="42" text-anchor="middle" font-size="17" font-weight="900" fill="#0F172A">' + top + '</text>') +
      (hide === 'left'
        ? blankBoxSVG(60, 92, 34, 24, left, st0, '#1D4ED8')
        : '<text x="60" y="98" text-anchor="middle" font-size="16" font-weight="900" fill="#1D4ED8">' + left + '</text>') +
      (hide === 'right'
        ? blankBoxSVG(160, 92, 34, 24, right, st0, '#059669')
        : '<text x="160" y="98" text-anchor="middle" font-size="16" font-weight="900" fill="#059669">' + right + '</text>');

    return (
      '<div class="vd-box">' +
        '<svg class="vd-svg vd-ftri-svg" viewBox="0 0 220 118" role="img" aria-label="곱셈과 나눗셈 관계 삼각형">' + svg + '</svg>' +
        '<div class="vd-step-row">' + left + ' × ' + blankSpan(right, st0) + ' = ' + top + '</div>' +
        '<div class="vd-eq-line">' + top + ' ÷ ' + left + ' = ' + blankSpan(right, st0, 'is-ans') + '</div>' +
      '</div>'
    );
  }

  const reg = (MathBank.visuals && typeof MathBank.visuals.register === 'function')
    ? MathBank.visuals.register
    : function () {};

  reg('double-ten-frame-move', renderDoubleTenFrameMove);
  reg('ten-split-bridge', renderTenSplitBridge);
  reg('place-split-tree', renderPlaceSplitTree);
  reg('jump-number-line', renderJumpNumberLine);
  reg('round-adjust-flow', renderRoundAdjustFlow);
  reg('partial-sum-vcalc', renderPartialSumVCalc);
  reg('hundred-chart-window', renderHundredChartWindow);
  reg('array-split-grid', renderArraySplitGrid);
  reg('area-mul-box', renderAreaMulBox);
  reg('div-group-tray', renderDivGroupTray);
  reg('fact-triangle', renderFactTriangle);
})(window);
