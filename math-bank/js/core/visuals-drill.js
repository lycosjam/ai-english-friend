/* =========================================================
   js/core/visuals-drill.js · 원리·전략 연산 드릴 전용 SVG 도판 11종 (1·2·3학년 공용 · 직관 개편판)
   - 기존 visuals.js / visuals-g1.js / visuals-var.js 무수정 플러그인 등록
   - PDF 모드: solved: false -> 연필 필기용 큰 빈칸(□) + 3단계 스캐폴딩(guide / practice / challenge)
   - 시안 반영: 교차선 제거, 색깔 라벨 줄 정렬, 어림수 곡선 화살표, 십 빌려오기 변화 표기, 하단 최종식(식 = □)
   - 인앱·던전 실시간 빈칸 릴레이 모드: revealStep / activeStep / typedValue 100% 호환 유지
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

  function getScaffold(v) {
    if (!v || v.solved || isInteractive(v)) return 'guide';
    return v.scaffold === 'challenge' ? 'challenge' : (v.scaffold === 'practice' ? 'practice' : 'guide');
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
        '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>' +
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
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="#FFFFFF" stroke="' + (accent || '#64748B') + '" stroke-width="1.8" stroke-dasharray="3.5,2.2"/>';
  }

  function circleNodeSVG(cx, cy, r, text, fill, stroke, txtCol, dashed) {
    const dashAttr = dashed ? ' stroke-dasharray="3,2"' : '';
    return (
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.8"' + dashAttr + '/>' +
      (text !== '' ? '<text x="' + cx + '" y="' + (cy + 4.5) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="' + txtCol + '">' + esc(text) + '</text>' : '')
    );
  }

  function pillSVG(cx, cy, w, h, text, fill, stroke, txtCol, dashed) {
    const dashAttr = dashed ? ' stroke-dasharray="3,2"' : '';
    return (
      '<rect x="' + (cx - w / 2) + '" y="' + (cy - h / 2) + '" width="' + w + '" height="' + h + '" rx="' + (h / 2) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.6"' + dashAttr + '/>' +
      (text !== '' ? '<text x="' + cx + '" y="' + (cy + 4.5) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="' + txtCol + '">' + esc(text) + '</text>' : '')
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

  function operandBox(val, showValue, tone) {
    if (showValue) {
      return '<span class="vd-num-chip is-' + (tone || 'blue') + '">' + esc(val) + '</span>';
    }
    return '<span class="vd-blank is-op-' + (tone || 'blue') + '"></span>';
  }

  function finalEqLineHTML(a, opSym, b, ans, v) {
    if (isInteractive(v) || !a || b == null) return '';
    const stAns = v && v.solved ? { state: 'solved', typed: '' } : { state: 'empty', typed: '' };
    return (
      '<div class="vd-final-eq">' +
      '<span>' + esc(a) + ' ' + esc(opSym) + ' ' + esc(b) + ' =</span>' +
      blankSpan(ans, stAns, 'is-final-box') +
      '</div>'
    );
  }

  function inlineStepText(val, stObj) {
    if (stObj.state === 'solved') return String(val);
    if (stObj.state === 'active') return '[' + (stObj.typed || '?') + ']';
    return '□';
  }

  /* 1. double-ten-frame-move (1학년 받아올림/내림 10칸 판) */
  function renderDoubleTenFrameMove(v) {
    const op = v.op === '-' ? '-' : '+';
    const a = Number(v.a || 8);
    const b = Number(v.b || 5);
    const scaf = getScaffold(v);
    const cell = 22;
    const padX = 12;
    const padY = 14;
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
      const moveDisp = (scaf === 'guide' && !isInteractive(v)) ? String(move) : inlineStepText(move, st0);
      body += '<text x="' + (ox1 + fW / 2) + '" y="' + (padY + fH + 15) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="' + lbl1Col + '">' + a + '에 ' + moveDisp + ' 옮겨 10</text>';
      body += '<text x="' + (ox2 + fW / 2) + '" y="' + (padY + fH + 15) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="' + lbl2Col + '">남은 수 ' + inlineStepText(remain, st1) + '</text>';

      return (
        '<div class="vd-box">' +
        '<svg class="vd-svg vd-dtf-svg" viewBox="0 0 ' + svgW + ' ' + svgH + '" role="img" aria-label="더블 10프레임 덧셈">' + body + '</svg>' +
        '<div class="vd-pst-steps">' +
        '<div class="vd-step-row"><span class="vd-row-pill is-green">10과 합치기</span> 10 + ' + blankSpan(remain, st1, 'is-op-orange') + ' = ' + blankSpan(a + b, st2, 'is-ans') + '</div>' +
        '</div>' +
        finalEqLineHTML(a, '+', b, a + b, v) +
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
        body += '<text x="' + (ox2 + fW / 2) + '" y="' + (padY + fH + 15) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#C2410C">원래 낱개 ' + ones + '개</text>';
        return (
          '<div class="vd-box">' +
          '<svg class="vd-svg vd-dtf-svg" viewBox="0 0 ' + svgW + ' ' + svgH + '" role="img" aria-label="더블 10프레임 뺄셈">' + body + '</svg>' +
          '<div class="vd-pst-steps">' +
          '<div class="vd-step-row"><span class="vd-row-pill is-green">남은 수 합치기</span> ' + blankSpan(leftRem, st0, 'is-op-blue') + ' + ' + operandBox(ones, scaf !== 'challenge', 'orange') + ' = ' + blankSpan(a - b, st1, 'is-ans') + '</div>' +
          '</div>' +
          finalEqLineHTML(a, '−', b, a - b, v) +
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
          '<div class="vd-pst-steps">' +
          '<div class="vd-step-row"><span class="vd-row-pill is-green">10에서 더 빼기</span> 10 − ' + blankSpan(rest, st0, 'is-op-orange') + ' = ' + blankSpan(a - b, st1, 'is-ans') + '</div>' +
          '</div>' +
          finalEqLineHTML(a, '−', b, a - b, v) +
          '</div>'
        );
      }
    }
  }

  /* 2. ten-split-bridge (1학년 10 만들기 / 10에서 빼기 가르기) */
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
    const scaf = getScaffold(v);

    const st0 = stepState(v, 0);
    const st1 = stepState(v, 1);
    const st2 = stepState(v, 2);
    const stAns = mode === 'sub-ten' ? st1 : st2;

    // PDF guide 모드에서는 첫 짝꿍 힌트를 채워 아이가 따라하기 쉽게
    const stS1Guide = (!inter && !v.solved && scaf === 'guide') ? { state: 'solved', typed: '' } : st0;

    let svg = '';
    svg += '<text x="58" y="26" text-anchor="middle" font-size="19" font-weight="900" fill="#0F172A">' + a + '</text>';
    svg += '<text x="95" y="26" text-anchor="middle" font-size="17" font-weight="900" fill="#475569">' + op + '</text>';
    svg += '<text x="132" y="26" text-anchor="middle" font-size="19" font-weight="900" fill="#0F172A">' + b + '</text>';
    svg += '<text x="166" y="26" text-anchor="middle" font-size="17" font-weight="900" fill="#475569">=</text>';
    svg += blankBoxSVG(206, 20, 42, 26, ans, stAns, '#059669');

    if (mode === 'add-front' || mode === 'sub-bridge') {
      svg += '<line x1="132" y1="33" x2="110" y2="54" stroke="#2563EB" stroke-width="1.8"/>';
      svg += '<line x1="132" y1="33" x2="156" y2="54" stroke="#EA580C" stroke-width="1.8"/>';
      svg += blankBoxSVG(110, 68, 34, 24, s1, stS1Guide, '#2563EB');
      svg += blankBoxSVG(156, 68, 34, 24, s2, st1, '#EA580C');
      svg += '<path d="M 58 34 L 58 92 L 110 92 L 110 81" fill="none" stroke="#3B82F6" stroke-width="1.8"/>';
      svg += pillSVG(84, 104, 38, 22, '10', '#EFF6FF', '#3B82F6', '#1D4ED8');
    } else if (mode === 'add-back') {
      svg += '<line x1="58" y1="33" x2="34" y2="54" stroke="#EA580C" stroke-width="1.8"/>';
      svg += '<line x1="58" y1="33" x2="82" y2="54" stroke="#2563EB" stroke-width="1.8"/>';
      svg += blankBoxSVG(34, 68, 34, 24, s1, st1, '#EA580C');
      svg += blankBoxSVG(82, 68, 34, 24, s2, stS1Guide, '#2563EB');
      svg += '<path d="M 82 81 L 82 92 L 132 92 L 132 34" fill="none" stroke="#3B82F6" stroke-width="1.8"/>';
      svg += pillSVG(107, 104, 38, 22, '10', '#EFF6FF', '#3B82F6', '#1D4ED8');
    } else {
      const showOnes = inter || v.solved || scaf === 'guide';
      svg += '<line x1="58" y1="33" x2="34" y2="54" stroke="#2563EB" stroke-width="1.8"/>';
      svg += '<line x1="58" y1="33" x2="82" y2="54" stroke="#EA580C" stroke-width="1.8"/>';
      svg += pillSVG(34, 68, 34, 22, '10', '#EFF6FF', '#2563EB', '#1D4ED8');
      svg += showOnes
        ? pillSVG(82, 68, 34, 22, String(s2), '#FFF7ED', '#F97316', '#C2410C')
        : blankBoxSVG(82, 68, 34, 24, s2, { state: 'empty', typed: '' }, '#EA580C');
      svg += '<path d="M 34 80 L 34 94 L 132 94 L 132 34" fill="none" stroke="#3B82F6" stroke-width="1.8"/>';
      svg += blankBoxSVG(83, 104, 40, 22, mid, st0, '#1D4ED8');
    }

    let stepRowHTML = '';
    if (mode === 'add-front') {
      stepRowHTML = '<div class="vd-step-row"><span class="vd-row-pill is-green">10과 합치기</span> 10 + ' + blankSpan(s2, st1, 'is-op-orange') + ' = ' + blankSpan(ans, st2, 'is-ans') + '</div>';
    } else if (mode === 'add-back') {
      stepRowHTML = '<div class="vd-step-row"><span class="vd-row-pill is-green">10과 합치기</span> ' + blankSpan(s1, st1, 'is-op-orange') + ' + 10 = ' + blankSpan(ans, st2, 'is-ans') + '</div>';
    } else if (mode === 'sub-bridge') {
      stepRowHTML = '<div class="vd-step-row"><span class="vd-row-pill is-green">10에서 빼기</span> 10 − ' + blankSpan(s2, st1, 'is-op-orange') + ' = ' + blankSpan(ans, st2, 'is-ans') + '</div>';
    } else {
      const onesPiece = inter ? ('<b>' + s2 + '</b>') : operandBox(s2, v.solved || scaf === 'guide', 'orange');
      stepRowHTML = '<div class="vd-step-row"><span class="vd-row-pill is-green">남은 수 합치기</span> ' + blankSpan(mid, st0, 'is-op-blue') + ' + ' + onesPiece + ' = ' + blankSpan(ans, st1, 'is-ans') + '</div>';
    }

    return (
      '<div class="vd-box">' +
      '<svg class="vd-svg vd-tsb-svg" viewBox="0 0 244 120" role="img" aria-label="10 만들기 가르기 도식">' + svg + '</svg>' +
      '<div class="vd-pst-steps">' + stepRowHTML + '</div>' +
      '</div>'
    );
  }

  /* 3. place-split-tree (2자리·3자리 공용 · 교차선 없는 시안 레이아웃 + 3단계 스캐폴딩) */
  function renderPlaceSplitTree(v) {
    const isSub = v.op === '-';
    const op = isSub ? '−' : '+';
    const is3D = v.aH != null && v.bH != null;
    const scaf = getScaffold(v);
    const inter = isInteractive(v);

    // 스캐폴딩 제어: guide(가르기+항 채움), practice(가르기만 채움, 항은 빈칸), challenge(가르기·항 모두 빈칸)
    const showTreeNums = v.solved || inter || scaf !== 'challenge';
    const showRowOperands = v.solved || inter || scaf === 'guide';

    if (!is3D) {
      const st0 = stepState(v, 0);
      const st1 = stepState(v, 1);
      const st2 = stepState(v, 2);

      // 뺄셈 십 빌려오기 시각 도우미
      const borrowHintHTML = (isSub && v.origAT != null && v.origAO != null)
        ? '<div class="vd-borrow-pill">💡 ' + v.origAT + '에서 10 빌려오기 → <b>' + v.aT + '</b>과 <b>' + v.aO + '</b></div>'
        : '';

      const svg =
        '<text x="64" y="20" text-anchor="middle" font-size="16.5" font-weight="900" fill="#0F172A">' + v.a + '</text>' +
        '<text x="122" y="20" text-anchor="middle" font-size="15" font-weight="900" fill="#475569">' + op + '</text>' +
        '<text x="180" y="20" text-anchor="middle" font-size="16.5" font-weight="900" fill="#0F172A">' + v.b + '</text>' +
        '<line x1="60" y1="25" x2="40" y2="41" stroke="#3B82F6" stroke-width="1.6"/>' +
        '<line x1="68" y1="25" x2="88" y2="41" stroke="#F97316" stroke-width="1.6"/>' +
        circleNodeSVG(40, 52, 13, showTreeNums ? String(v.aT) : '', '#EFF6FF', '#3B82F6', '#1D4ED8', !showTreeNums) +
        circleNodeSVG(88, 52, 13, showTreeNums ? String(v.aO) : '', '#FFF7ED', '#F97316', '#C2410C', !showTreeNums) +
        '<line x1="176" y1="25" x2="156" y2="41" stroke="#3B82F6" stroke-width="1.6"/>' +
        '<line x1="184" y1="25" x2="204" y2="41" stroke="#F97316" stroke-width="1.6"/>' +
        circleNodeSVG(156, 52, 13, showTreeNums ? String(v.bT) : '', '#EFF6FF', '#3B82F6', '#1D4ED8', !showTreeNums) +
        circleNodeSVG(204, 52, 13, showTreeNums ? String(v.bO) : '', '#FFF7ED', '#F97316', '#C2410C', !showTreeNums);

      const mergeLabel = isSub ? '합치기' : '모아서';

      return (
        '<div class="vd-box">' +
        borrowHintHTML +
        '<svg class="vd-svg vd-pst-svg" viewBox="0 0 244 68" role="img" aria-label="자릿값 가르기 도식">' + svg + '</svg>' +
        '<div class="vd-pst-steps is-aligned">' +
        '<div class="vd-step-row">' +
          '<span class="vd-row-pill is-blue">십끼리</span>' +
          '<span class="vd-dot is-blue"></span>' +
          operandBox(v.aT, showRowOperands, 'blue') + ' ' + op + ' ' +
          '<span class="vd-dot is-blue"></span>' +
          operandBox(v.bT, showRowOperands, 'blue') + ' = ' +
          blankSpan(v.sumT, st0, 'is-op-blue') +
        '</div>' +
        '<div class="vd-step-row">' +
          '<span class="vd-row-pill is-orange">일끼리</span>' +
          '<span class="vd-dot is-orange"></span>' +
          operandBox(v.aO, showRowOperands, 'orange') + ' ' + op + ' ' +
          '<span class="vd-dot is-orange"></span>' +
          operandBox(v.bO, showRowOperands, 'orange') + ' = ' +
          blankSpan(v.sumO, st1, 'is-op-orange') +
        '</div>' +
        '<div class="vd-step-row">' +
          '<span class="vd-row-pill is-green">' + mergeLabel + '</span>' +
          '<span class="vd-dot is-green"></span>' +
          blankSpan(v.sumT, st0, 'is-op-green') + ' + ' +
          blankSpan(v.sumO, st1, 'is-op-green') + ' = ' +
          blankSpan(v.ans, st2, 'is-ans') +
        '</div>' +
        '</div>' +
        finalEqLineHTML(v.a, op, v.b, v.ans, v) +
        '</div>'
      );
    }

    // 3자리 (백·십·일)
    const st0 = stepState(v, 0);
    const st1 = stepState(v, 1);
    const st2 = stepState(v, 2);
    const st3 = stepState(v, 3);

    const borrowHint3D = (isSub && v.origAH != null)
      ? '<div class="vd-borrow-pill">💡 빌려오기 → <b>' + v.aH + '</b> · <b>' + v.aT + '</b> · <b>' + v.aO + '</b></div>'
      : '';

    const svg3 =
      '<text x="70" y="18" text-anchor="middle" font-size="15.5" font-weight="900" fill="#0F172A">' + v.a + '</text>' +
      '<text x="136" y="18" text-anchor="middle" font-size="14.5" font-weight="900" fill="#475569">' + op + '</text>' +
      '<text x="202" y="18" text-anchor="middle" font-size="15.5" font-weight="900" fill="#0F172A">' + v.b + '</text>' +
      '<line x1="66" y1="22" x2="28" y2="36" stroke="#8B5CF6" stroke-width="1.5"/>' +
      '<line x1="70" y1="22" x2="70" y2="36" stroke="#3B82F6" stroke-width="1.5"/>' +
      '<line x1="74" y1="22" x2="110" y2="36" stroke="#F97316" stroke-width="1.5"/>' +
      pillSVG(28, 46, 36, 18, showTreeNums ? String(v.aH) : '', '#F5F3FF', '#8B5CF6', '#6D28D9', !showTreeNums) +
      pillSVG(70, 46, 32, 18, showTreeNums ? String(v.aT) : '', '#EFF6FF', '#3B82F6', '#1D4ED8', !showTreeNums) +
      pillSVG(110, 46, 26, 18, showTreeNums ? String(v.aO) : '', '#FFF7ED', '#F97316', '#C2410C', !showTreeNums) +
      '<line x1="198" y1="22" x2="162" y2="36" stroke="#8B5CF6" stroke-width="1.5"/>' +
      '<line x1="202" y1="22" x2="202" y2="36" stroke="#3B82F6" stroke-width="1.5"/>' +
      '<line x1="206" y1="22" x2="242" y2="36" stroke="#F97316" stroke-width="1.5"/>' +
      pillSVG(162, 46, 36, 18, showTreeNums ? String(v.bH) : '', '#F5F3FF', '#8B5CF6', '#6D28D9', !showTreeNums) +
      pillSVG(202, 46, 32, 18, showTreeNums ? String(v.bT) : '', '#EFF6FF', '#3B82F6', '#1D4ED8', !showTreeNums) +
      pillSVG(242, 46, 26, 18, showTreeNums ? String(v.bO) : '', '#FFF7ED', '#F97316', '#C2410C', !showTreeNums);

    return (
      '<div class="vd-box">' +
      borrowHint3D +
      '<svg class="vd-svg vd-pst-svg is-3d" viewBox="0 0 272 58" role="img" aria-label="세 자리 자릿값 가르기">' + svg3 + '</svg>' +
      '<div class="vd-pst-steps is-aligned is-3d">' +
      '<div class="vd-step-row">' +
        '<span class="vd-row-pill is-purple">백끼리</span>' +
        operandBox(v.aH, showRowOperands, 'purple') + ' ' + op + ' ' +
        operandBox(v.bH, showRowOperands, 'purple') + ' = ' +
        blankSpan(v.sumH, st0, 'is-op-purple') +
      '</div>' +
      '<div class="vd-step-row">' +
        '<span class="vd-row-pill is-blue">십끼리</span>' +
        operandBox(v.aT, showRowOperands, 'blue') + ' ' + op + ' ' +
        operandBox(v.bT, showRowOperands, 'blue') + ' = ' +
        blankSpan(v.sumT, st1, 'is-op-blue') +
      '</div>' +
      '<div class="vd-step-row">' +
        '<span class="vd-row-pill is-orange">일끼리</span>' +
        operandBox(v.aO, showRowOperands, 'orange') + ' ' + op + ' ' +
        operandBox(v.bO, showRowOperands, 'orange') + ' = ' +
        blankSpan(v.sumO, st2, 'is-op-orange') +
      '</div>' +
      '<div class="vd-step-row">' +
        '<span class="vd-row-pill is-green">' + (isSub ? '합치기' : '모아서') + '</span>' +
        blankSpan(v.sumH, st0, 'is-op-green') + '+' +
        blankSpan(v.sumT, st1, 'is-op-green') + '+' +
        blankSpan(v.sumO, st2, 'is-op-green') + '=' +
        blankSpan(v.ans, st3, 'is-ans') +
      '</div>' +
      '</div>' +
      '</div>'
    );
  }

  /* 4. jump-number-line (1·2·3학년 수직선 점프) */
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
    svg += '<circle cx="' + xs[0] + '" cy="' + yLine + '" r="4.5" fill="#1D4ED8"/>';
    svg += '<text x="' + xs[0] + '" y="' + (yLine + 20) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#0F172A">' + esc(v.start) + '</text>';

    let stepCursor = 0;
    jumps.forEach(function (jp, idx) {
      const x1 = xs[idx];
      const x2 = xs[idx + 1];
      const mx = (x1 + x2) / 2;
      const arcTop = idx === 0 ? 16 : 20;
      const col = idx === 0 ? '#2563EB' : (idx === 1 ? '#EA580C' : '#7C3AED');
      svg += '<path d="M ' + x1 + ' ' + (yLine - 3) + ' Q ' + mx + ' ' + arcTop + ' ' + x2 + ' ' + (yLine - 4) + '" fill="none" stroke="' + col + '" stroke-width="2.2"/>';
      const dir = x2 > x1 ? 1 : -1;
      svg += '<polygon points="' + x2 + ',' + (yLine - 4) + ' ' + (x2 - dir * 6) + ',' + (yLine - 10) + ' ' + (x2 - dir * 2) + ',' + (yLine - 13) + '" fill="' + col + '"/>';

      if (jp.hideDelta) {
        const stD = stepState(v, stepCursor++);
        svg += blankBoxSVG(mx, arcTop + 2, 40, 22, jp.label, stD, col, isBack ? '−' : '+');
      } else {
        svg += pillSVG(mx, arcTop + 2, 42, 20, jp.label, idx === 0 ? '#EFF6FF' : (idx === 1 ? '#FFF7ED' : '#F5F3FF'), col, col);
      }

      const isLast = idx === n - 1;
      svg += '<circle cx="' + x2 + '" cy="' + yLine + '" r="4.5" fill="' + (isLast ? '#059669' : col) + '"/>';
      if (jp.hideLand) {
        const stL = stepState(v, stepCursor++);
        svg += blankBoxSVG(x2, yLine + 18, 42, 22, jp.land, stL, isLast ? '#059669' : col);
      } else {
        svg += '<text x="' + x2 + '" y="' + (yLine + 20) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#1D4ED8">' + esc(jp.land) + '</text>';
      }
    });

    const opSym = isBack ? '−' : '+';
    return (
      '<div class="vd-box">' +
      '<svg class="vd-svg vd-jnl-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="수직선 점프">' + svg + '</svg>' +
      finalEqLineHTML(v.a, opSym, v.b, v.ans, v) +
      '</div>'
    );
  }

  /* 5. round-adjust-flow (2·3학년 어림수 보정 · 시안 곡선 화살표 레이아웃 + 3단계 스캐폴딩) */
  function renderRoundAdjustFlow(v) {
    const isSub = v.op === '-';
    const st0 = stepState(v, 0);
    const st1 = stepState(v, 1);
    const scaf = getScaffold(v);
    const inter = isInteractive(v);

    const showTopRound = v.solved || inter || scaf !== 'challenge';
    const showRow1Round = v.solved || inter || scaf === 'guide';

    const origTarget = isSub ? v.b : v.a;
    const deltaNote = isSub ? ('(+' + v.adjust + ' 크게)') : ('(+' + v.adjust + ' 더함)');
    const row1Pill = isSub ? '먼저 빼기' : '먼저 더하기';
    const row2Pill = isSub ? (v.adjust + ' 돌려주기') : (v.adjust + ' 빼기');
    const step2Op = isSub ? '+' : '−';
    const step2Note = isSub
      ? (v.adjust + ' 더 뺐으니 ' + v.adjust + ' 더해요')
      : (v.adjust + ' 더했으니 ' + v.adjust + ' 빼요');

    const topBoxHTML = showTopRound
      ? '<span class="vd-raf-round-box">' + esc(v.roundNum) + '</span>'
      : '<span class="vd-blank is-op-blue"></span>';

    const row1RoundHTML = showRow1Round
      ? '<span class="vd-raf-round-box">' + esc(v.roundNum) + '</span>'
      : '<span class="vd-blank is-op-blue"></span>';

    const row1ExprHTML = isSub
      ? ('<b>' + v.a + '</b> − ' + row1RoundHTML + ' = ' + blankSpan(v.step1Val, st0, 'is-op-blue'))
      : (row1RoundHTML + ' + <b>' + v.b + '</b> = ' + blankSpan(v.step1Val, st0, 'is-op-blue'));

    const arrowSVG =
      '<svg class="vd-raf-arrow-svg" viewBox="0 0 24 28" aria-hidden="true">' +
      '<path d="M 18 2 C 4 5, 4 19, 15 24" fill="none" stroke="#3B82F6" stroke-width="2" stroke-linecap="round"/>' +
      '<polygon points="14,20 20,25 12,27" fill="#3B82F6"/>' +
      '</svg>';

    return (
      '<div class="vd-box vd-raf-wrap is-v2">' +
      '<div class="vd-raf-top">' +
        '<b>' + esc(origTarget) + '</b> <span class="vd-raf-to">→</span> ' + topBoxHTML +
        ' <span class="vd-raf-delta">' + esc(deltaNote) + '</span>' +
      '</div>' +
      '<div class="vd-raf-body">' +
        arrowSVG +
        '<div class="vd-raf-rows">' +
          '<div class="vd-step-row"><span class="vd-row-pill is-blue">' + esc(row1Pill) + '</span> ' + row1ExprHTML + '</div>' +
          '<div class="vd-step-row"><span class="vd-row-pill is-orange">' + esc(row2Pill) + '</span> ' +
            blankSpan(v.step1Val, st0, 'is-op-orange') + ' ' + step2Op + ' <b>' + v.adjust + '</b> = ' + blankSpan(v.ans, st1, 'is-ans') +
            '<span class="vd-raf-inline-tip">' + esc(step2Note) + '</span>' +
          '</div>' +
        '</div>' +
      '</div>' +
      finalEqLineHTML(v.a, isSub ? '−' : '+', v.b, v.ans, v) +
      '</div>'
    );
  }

  /* 6. partial-sum-vcalc (2/3자리 부분합 & 부분곱 겸용) */
  function renderPartialSumVCalc(v) {
    const op = v.op === '×' ? '×' : '+';
    const rows = v.rows || [
      { val: v.onesSum, note: '← 일끼리 합' },
      { val: v.tensSum, note: '← 십끼리 합' }
    ];
    const stFinal = stepState(v, rows.length);
    return (
      '<div class="vd-box">' +
      '<div class="vd-psv-wrap">' +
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
      '<div class="vd-psv-row"><span class="vd-psv-op"></span>' + blankSpan(v.ans, stFinal, 'vd-psv-box is-ans') + '<span class="vd-psv-note is-ans">← 전체 답</span></div>' +
      '</div>' +
      '</div>' +
      '</div>'
    );
  }

  /* 7. hundred-chart-window (2학년 100수표) */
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
      '<div class="vd-step-row"><span class="vd-row-pill is-green">도착한 수</span> ' + blankSpan(endVal, st1, 'is-ans') + '</div>' +
      '</div>'
    );
  }

  /* 8. array-split-grid (2학년 곱셈 5의 묶음 쪼개기) */
  function renderArraySplitGrid(v) {
    const a = Number(v.a || 7);
    const b = Number(v.b || 6);
    const s1 = Number(v.split1 || 5);
    const s2 = Number(v.split2 || (a - s1));
    const st0 = stepState(v, 0);
    const st1 = stepState(v, 1);
    const st2 = stepState(v, 2);
    const step = 13;
    const padX = 22;
    const padY = 8;
    const gapY = 7;
    const svgW = padX + b * step + 12;
    const svgH = padY * 2 + a * step + gapY;

    let svg = '';
    for (let r = 0; r < a; r++) {
      const isTop = r < s1;
      const cy = padY + r * step + step / 2 + (isTop ? 0 : gapY);
      const fill = isTop ? '#3B82F6' : '#F59E0B';
      for (let c = 0; c < b; c++) {
        const cx = padX + c * step + step / 2;
        svg += '<circle cx="' + cx + '" cy="' + cy + '" r="4.4" fill="' + fill + '"/>';
      }
    }
    const splitY = padY + s1 * step + gapY / 2;
    svg += '<line x1="6" y1="' + splitY + '" x2="' + (svgW - 4) + '" y2="' + splitY + '" stroke="#DC2626" stroke-width="1.6" stroke-dasharray="4,2"/>';
    svg += '<text x="8" y="' + (padY + (s1 * step) / 2 + 4) + '" font-size="11" font-weight="900" fill="#1D4ED8">' + s1 + '</text>';
    svg += '<text x="8" y="' + (splitY + (s2 * step) / 2 + 6) + '" font-size="11" font-weight="900" fill="#B45309">' + s2 + '</text>';

    return (
      '<div class="vd-box">' +
      '<svg class="vd-svg vd-asg-svg" viewBox="0 0 ' + svgW + ' ' + svgH + '" role="img" aria-label="곱셈 배열 쪼개기">' + svg + '</svg>' +
      '<div class="vd-pst-steps">' +
      '<div class="vd-step-row"><span class="vd-row-pill is-blue">5줄 곱</span> ' + s1 + ' × ' + b + ' = ' + blankSpan(s1 * b, st0, 'is-op-blue') + ' · <span class="vd-row-pill is-orange">' + s2 + '줄 곱</span> ' + s2 + ' × ' + b + ' = ' + blankSpan(s2 * b, st1, 'is-op-orange') + '</div>' +
      '<div class="vd-step-row"><span class="vd-row-pill is-green">모아서</span> ' + blankSpan(s1 * b, st0, 'is-op-green') + ' + ' + blankSpan(s2 * b, st1, 'is-op-green') + ' = ' + blankSpan(a * b, st2, 'is-ans') + '</div>' +
      '</div>' +
      '</div>'
    );
  }

  /* 9. area-mul-box (3학년 두 자리 × 한 자리 넓이 모델) */
  function renderAreaMulBox(v) {
    const aT = Number(v.aT);
    const aO = Number(v.aO);
    const b = Number(v.b);
    const a = v.a != null ? Number(v.a) : (aT + aO);
    const pT = aT * b;
    const pO = aO * b;
    const ans = pT + pO;
    const st0 = stepState(v, 0);
    const st1 = stepState(v, 1);
    const st2 = stepState(v, 2);
    const scaf = getScaffold(v);
    const showTopSplit = v.solved || isInteractive(v) || scaf !== 'challenge';

    const svg =
      (showTopSplit
        ? '<text x="108" y="18" text-anchor="middle" font-size="13" font-weight="900" fill="#1D4ED8">' + aT + '</text>'
        : blankBoxSVG(108, 13, 36, 18, aT, { state: 'empty', typed: '' }, '#3B82F6')) +
      '<text x="166" y="18" text-anchor="middle" font-size="13" font-weight="900" fill="#64748B">+</text>' +
      (showTopSplit
        ? '<text x="206" y="18" text-anchor="middle" font-size="13" font-weight="900" fill="#C2410C">' + aO + '</text>'
        : blankBoxSVG(206, 13, 28, 18, aO, { state: 'empty', typed: '' }, '#F97316')) +
      '<text x="26" y="57" text-anchor="middle" font-size="15" font-weight="900" fill="#0F172A">× ' + b + '</text>' +
      '<rect x="52" y="26" width="114" height="52" rx="6" fill="#EFF6FF" stroke="#3B82F6" stroke-width="1.8"/>' +
      '<text x="109" y="42" text-anchor="middle" font-size="11" font-weight="800" fill="#1E40AF">' + (showTopSplit ? (aT + ' × ' + b) : ('□ × ' + b)) + '</text>' +
      blankBoxSVG(109, 60, 50, 22, pT, st0, '#1D4ED8') +
      '<rect x="172" y="26" width="68" height="52" rx="6" fill="#FFF7ED" stroke="#F97316" stroke-width="1.8"/>' +
      '<text x="206" y="42" text-anchor="middle" font-size="11" font-weight="800" fill="#C2410C">' + (showTopSplit ? (aO + ' × ' + b) : ('□ × ' + b)) + '</text>' +
      blankBoxSVG(206, 60, 44, 22, pO, st1, '#C2410C');

    return (
      '<div class="vd-box">' +
      '<svg class="vd-svg vd-amb-svg" viewBox="0 0 252 86" role="img" aria-label="곱셈 넓이 분배 모델">' + svg + '</svg>' +
      '<div class="vd-pst-steps">' +
      '<div class="vd-step-row"><span class="vd-row-pill is-green">모아서</span> ' + blankSpan(pT, st0, 'is-op-blue') + ' + ' + blankSpan(pO, st1, 'is-op-orange') + ' = ' + blankSpan(ans, st2, 'is-ans') + '</div>' +
      '</div>' +
      finalEqLineHTML(a, '×', b, ans, v) +
      '</div>'
    );
  }

  /* 10. div-group-tray (3학년 똑같이 묶어 나누기) */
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
      '<div class="vd-pst-steps">' +
      '<div class="vd-step-row"><span class="vd-row-pill is-blue">곱셈 확인</span> ' + groups + ' × ' + blankSpan(perGroup, st0, 'is-op-blue') + ' = ' + total + '</div>' +
      '<div class="vd-step-row"><span class="vd-row-pill is-green">나눗셈 답</span> ' + total + ' ÷ ' + groups + ' = ' + blankSpan(perGroup, st0, 'is-ans') + '</div>' +
      '</div>' +
      '</div>'
    );
  }

  /* 11. fact-triangle (3학년 곱셈·나눗셈 관계 삼각형) */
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
        ? blankBoxSVG(160, 92, 36, 24, right, st0, '#059669')
        : '<text x="160" y="98" text-anchor="middle" font-size="16" font-weight="900" fill="#059669">' + right + '</text>');

    return (
      '<div class="vd-box">' +
      '<svg class="vd-svg vd-ftri-svg" viewBox="0 0 220 118" role="img" aria-label="곱셈과 나눗셈 관계 삼각형">' + svg + '</svg>' +
      '<div class="vd-pst-steps">' +
      '<div class="vd-step-row"><span class="vd-row-pill is-blue">곱셈구구</span> ' + left + ' × ' + blankSpan(right, st0, 'is-op-blue') + ' = ' + top + '</div>' +
      '<div class="vd-step-row"><span class="vd-row-pill is-green">나눗셈 답</span> ' + top + ' ÷ ' + left + ' = ' + blankSpan(right, st0, 'is-ans') + '</div>' +
      '</div>' +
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
