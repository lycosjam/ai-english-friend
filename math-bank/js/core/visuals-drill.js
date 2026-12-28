/* =========================================================
   js/core/visuals-drill.js · 원리·전략 연산 드릴 전용 SVG 도판 11종 (1·2·3학년 공용 · 직관 개편판 v2)
   - 기존 visuals.js / visuals-g1.js / visuals-var.js 무수정 플러그인 등록
   - [개선] 1학년 10칸 판 덧셈·뺄셈: 도판 위 숫자 배지 표기, 깨알 □ 문자 제거, 뺄셈 지워진 점 연하게 처리
   - [개선] 1·2·3학년 수직선 점프: 빈칸 왼쪽에 + / − 부호 고정 표기, 1학년 나누기 연결 힌트, 3단계 스캐폴딩 차별화
   - [개선] 2·3학년 자릿값 가르기·빌려오기: 스포일러 제거, 3단계(가이드→빈칸 가르기→도전) 차별화, 중복 하단식 제거
   - [개선] 어림수 보정·넓이 모델: 중복 하단식 제거로 빈칸 확대 및 3단계 차별화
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
        '<text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" font-size="13.5" font-weight="900" fill="' + txtCol + '">' + esc(val) + '</text>'
      );
    }
    if (st.state === 'active') {
      const disp = st.typed ? ((activePrefix || '') + st.typed) : '?';
      return (
        '<rect class="vd-svg-active-box" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="#EEF2FF" stroke="#4F46E5" stroke-width="2.6"/>' +
        '<text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" font-size="14" font-weight="900" fill="' + (st.typed ? '#312E81' : '#4F46E5') + '">' + esc(disp) + '</text>'
      );
    }
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="#FFFFFF" stroke="' + (accent || '#64748B') + '" stroke-width="1.8" stroke-dasharray="3.5,2.2"/>';
  }

  /* 부호(+ / −)가 왼쪽에 고정된 수직선 점프 빈칸 */
  function signedJumpBlankSVG(cx, cy, boxW, boxH, signChar, rawLabel, stObj, accent) {
    const st = typeof stObj === 'boolean' ? { state: stObj ? 'solved' : 'empty', typed: '' } : (stObj || { state: 'empty', typed: '' });
    if (st.state === 'solved') {
      return blankBoxSVG(cx, cy, boxW + 10, boxH, rawLabel, st, accent);
    }
    if (st.state === 'active') {
      return blankBoxSVG(cx, cy, boxW + 10, boxH, rawLabel, st, accent, signChar);
    }
    const signX = cx - boxW / 2 - 4;
    const boxCx = cx + 6;
    return (
      '<text x="' + signX + '" y="' + (cy + 5) + '" text-anchor="middle" font-size="14" font-weight="900" fill="' + accent + '">' + esc(signChar) + '</text>' +
      '<rect x="' + (boxCx - boxW / 2) + '" y="' + (cy - boxH / 2) + '" width="' + boxW + '" height="' + boxH + '" rx="6" fill="#FFFFFF" stroke="' + accent + '" stroke-width="1.8" stroke-dasharray="3.2,2"/>'
    );
  }

  function circleNodeSVG(cx, cy, r, text, fill, stroke, txtCol) {
    return (
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.8"/>' +
      (text !== '' ? '<text x="' + cx + '" y="' + (cy + 4.5) + '" text-anchor="middle" font-size="12" font-weight="900" fill="' + txtCol + '">' + esc(text) + '</text>' : '')
    );
  }

  function writableNodeSVG(cx, cy, w, h, stroke, fill) {
    return '<rect x="' + (cx - w / 2) + '" y="' + (cy - h / 2) + '" width="' + w + '" height="' + h + '" rx="6" fill="' + (fill || '#FFFFFF') + '" stroke="' + stroke + '" stroke-width="1.8" stroke-dasharray="3.2,2"/>';
  }

  function pillSVG(cx, cy, w, h, text, fill, stroke, txtCol, fontSize) {
    const fs = fontSize || 11.5;
    return (
      '<rect x="' + (cx - w / 2) + '" y="' + (cy - h / 2) + '" width="' + w + '" height="' + h + '" rx="' + (h / 2) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.6"/>' +
      (text !== '' ? '<text x="' + cx + '" y="' + (cy + Math.round(fs * 0.36)) + '" text-anchor="middle" font-size="' + fs + '" font-weight="900" fill="' + txtCol + '">' + esc(text) + '</text>' : '')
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
    if (isInteractive(v) || a == null || b == null) return '';
    const stAns = v && v.solved ? { state: 'solved', typed: '' } : { state: 'empty', typed: '' };
    return (
      '<div class="vd-final-eq">' +
      '<span>' + esc(a) + ' ' + esc(opSym) + ' ' + esc(b) + ' =</span>' +
      blankSpan(ans, stAns, 'is-final-box') +
      '</div>'
    );
  }

  /* 1. double-ten-frame-move (1학년 받아올림/내림 10칸 판 · 도판 위 숫자 배지 + 큰 필기 빈칸) */
  function renderDoubleTenFrameMove(v) {
    const op = v.op === '-' ? '-' : '+';
    const a = Number(v.a || 8);
    const b = Number(v.b || 5);
    const scaf = getScaffold(v);
    const inter = isInteractive(v);
    const cell = 22;
    const padX = 12;
    const padY = 30;
    const gap = 28;
    const fW = cell * 5;
    const fH = cell * 2;
    const svgW = padX * 2 + fW * 2 + gap;
    const svgH = padY + fH + 6;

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

      // 도판 위 숫자 배지 (화살표 영역과 겹치지 않게 좌·우 바깥쪽 정렬)
      body += pillSVG(ox1 + 42, 13, 36, 20, String(a), '#EFF6FF', '#3B82F6', '#1D4ED8', 13);
      body += pillSVG(ox2 + fW - 42, 13, 36, 20, String(b), '#FFF7ED', '#F97316', '#C2410C', 13);
      // 두 도판 사이 '+' 기호
      body += '<text x="' + (ox1 + fW + gap / 2) + '" y="' + (padY + fH / 2 + 6) + '" text-anchor="middle" font-size="16" font-weight="900" fill="#64748B">+</text>';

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
        } else if (scaf === 'challenge' && !inter && !v.solved) {
          body += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7" fill="#FB923C" stroke="#EA580C" stroke-width="1"/>';
        } else {
          body += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7" fill="' + (isMoved ? '#FED7AA' : '#FB923C') + '" stroke="#EA580C" stroke-width="' + (isMoved ? '1.8' : '1') + '"' + (isMoved ? ' stroke-dasharray="2.5,2"' : '') + '/>';
        }
      }

      // 오른쪽 판 첫 점 위 → 왼쪽 판 빈칸 위 곡선 화살표
      const fromX = ox2 + 11;
      const toX = ox1 + fW - 11;
      const midX = (fromX + toX) / 2;
      body += '<path d="M ' + fromX + ' ' + (padY - 2) + ' Q ' + midX + ' 8 ' + toX + ' ' + (padY - 2) + '" fill="none" stroke="' + (movedDone ? '#10B981' : '#EA580C') + '" stroke-width="1.9" stroke-dasharray="3,2"/>';
      body += '<polygon points="' + (toX - 4) + ',' + (padY - 5) + ' ' + (toX + 4) + ',' + (padY - 5) + ' ' + toX + ',' + (padY + 1) + '" fill="' + (movedDone ? '#10B981' : '#EA580C') + '"/>';

      const moveBoxHTML = (!inter && !v.solved && scaf === 'guide')
        ? operandBox(move, true, 'blue')
        : blankSpan(move, st0, 'is-op-blue');

      return (
        '<div class="vd-box">' +
        '<svg class="vd-svg vd-dtf-svg" viewBox="0 0 ' + svgW + ' ' + svgH + '" role="img" aria-label="더블 10프레임 덧셈">' + body + '</svg>' +
        '<div class="vd-pst-steps">' +
        '<div class="vd-step-row"><span class="vd-row-pill is-blue">10 채우기</span> <b>' + a + '</b> + ' + moveBoxHTML + ' = <b>10</b></div>' +
        '<div class="vd-step-row"><span class="vd-row-pill is-green">10과 합치기</span> <b>10</b> + ' + blankSpan(remain, st1, 'is-op-orange') + ' = ' + blankSpan(a + b, st2, 'is-ans') + '</div>' +
        '</div>' +
        '</div>'
      );
    } else {
      const ones = Math.max(0, a - 10);
      const mode = v.mode || 'ten-first';
      const st0 = stepState(v, 0);
      const st1 = stepState(v, 1);

      // 도판 위 숫자 배지: 왼쪽 '10', 오른쪽 '낱개(ones)'
      body += pillSVG(ox1 + fW / 2, 13, 40, 20, '10', '#EFF6FF', '#3B82F6', '#1D4ED8', 13);
      body += pillSVG(ox2 + fW / 2, 13, 36, 20, String(ones), '#FFF7ED', '#F97316', '#C2410C', 13);

      function drawFadedSub(p) {
        return (
          '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6.8" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.2"/>' +
          '<path d="M ' + (p[0] - 4.5) + ' ' + (p[1] - 4.5) + ' L ' + (p[0] + 4.5) + ' ' + (p[1] + 4.5) + ' M ' + (p[0] + 4.5) + ' ' + (p[1] - 4.5) + ' L ' + (p[0] - 4.5) + ' ' + (p[1] + 4.5) + '" stroke="#F87171" stroke-width="1.7" stroke-linecap="round"/>'
        );
      }

      if (mode === 'ten-first') {
        const leftRem = 10 - b;
        // 남은 점(0..leftRem-1)은 선명한 파랑, 뺀 점(leftRem..9)은 연한 회색+가벼운 X
        for (let i = 0; i < 10; i++) {
          const p = cellCenter(ox1, i);
          if (i < leftRem) {
            body += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7" fill="#2563EB"/>';
          } else {
            body += drawFadedSub(p);
          }
        }
        for (let j = 0; j < ones; j++) {
          const p = cellCenter(ox2, j);
          body += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7" fill="#FB923C"/>';
        }

        const subBHTML = (!inter && !v.solved && scaf === 'challenge')
          ? blankSpan(b, { state: 'empty', typed: '' }, 'is-op-blue')
          : '<b>' + b + '</b>';
        const onesHTML = (inter || v.solved || scaf === 'guide')
          ? operandBox(ones, true, 'orange')
          : blankSpan(ones, { state: 'empty', typed: '' }, 'is-op-orange');

        return (
          '<div class="vd-box">' +
          '<svg class="vd-svg vd-dtf-svg" viewBox="0 0 ' + svgW + ' ' + svgH + '" role="img" aria-label="더블 10프레임 뺄셈">' + body + '</svg>' +
          '<div class="vd-pst-steps">' +
          '<div class="vd-step-row"><span class="vd-row-pill is-blue">10에서 빼기</span> <b>10</b> − ' + subBHTML + ' = ' + blankSpan(leftRem, st0, 'is-op-blue') + '</div>' +
          '<div class="vd-step-row"><span class="vd-row-pill is-green">남은 수 합치기</span> ' + blankSpan(leftRem, st0, 'is-op-blue') + ' + ' + onesHTML + ' = ' + blankSpan(a - b, st1, 'is-ans') + '</div>' +
          '</div>' +
          '</div>'
        );
      } else {
        const rest = Math.max(0, b - ones);
        for (let i = 0; i < 10; i++) {
          const p = cellCenter(ox1, i);
          if (i < 10 - rest) body += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7" fill="#2563EB"/>';
          else body += drawFadedSub(p);
        }
        for (let j = 0; j < ones; j++) {
          body += drawFadedSub(cellCenter(ox2, j));
        }
        return (
          '<div class="vd-box">' +
          '<svg class="vd-svg vd-dtf-svg" viewBox="0 0 ' + svgW + ' ' + svgH + '" role="img" aria-label="더블 10프레임 뺄셈">' + body + '</svg>' +
          '<div class="vd-pst-steps">' +
          '<div class="vd-step-row"><span class="vd-row-pill is-green">10에서 더 빼기</span> <b>10</b> − ' + blankSpan(rest, st0, 'is-op-orange') + ' = ' + blankSpan(a - b, st1, 'is-ans') + '</div>' +
          '</div>' +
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
      stepRowHTML = '<div class="vd-step-row"><span class="vd-row-pill is-green">10과 합치기</span> <b>10</b> + ' + blankSpan(s2, st1, 'is-op-orange') + ' = ' + blankSpan(ans, st2, 'is-ans') + '</div>';
    } else if (mode === 'add-back') {
      stepRowHTML = '<div class="vd-step-row"><span class="vd-row-pill is-green">10과 합치기</span> ' + blankSpan(s1, st1, 'is-op-orange') + ' + <b>10</b> = ' + blankSpan(ans, st2, 'is-ans') + '</div>';
    } else if (mode === 'sub-bridge') {
      stepRowHTML = '<div class="vd-step-row"><span class="vd-row-pill is-green">10에서 빼기</span> <b>10</b> − ' + blankSpan(s2, st1, 'is-op-orange') + ' = ' + blankSpan(ans, st2, 'is-ans') + '</div>';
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

  /* 3. place-split-tree (2자리·3자리 공용 · 스포일러 제거 + 진정한 3단계 스캐폴딩 + 중복 하단식 제거) */
  function renderPlaceSplitTree(v) {
    const isSub = v.op === '-';
    const op = isSub ? '−' : '+';
    const is3D = v.aH != null && v.bH != null;
    const scaf = getScaffold(v);
    const inter = isInteractive(v);

    // 3단계 스캐폴딩:
    // - guide (01~02): 가르기 숫자 채움 + 식 항 채움 (뺄셈은 빌려온 숫자 힌트 표시)
    // - practice (03~04): 가르기 큰 필기 빈칸(스포일러 제거!) + 식 항 빈칸
    // - challenge (05~06): 가르기 그림 생략(암산 가르기), 큼직한 자리별 식만 배치
    const showTree = v.solved || inter || scaf !== 'challenge';
    const fillTreeNums = v.solved || inter || scaf === 'guide';
    const showRowOperands = v.solved || inter || scaf === 'guide';

    if (!is3D) {
      const st0 = stepState(v, 0);
      const st1 = stepState(v, 1);
      const st2 = stepState(v, 2);

      let borrowHintHTML = '';
      if (isSub && v.origAT != null && v.origAO != null) {
        if (v.solved || inter || scaf === 'guide') {
          borrowHintHTML = '<div class="vd-borrow-pill">💡 ' + v.origAT + '에서 10 빌려옴 → <b>' + v.aT + '</b>과 <b>' + v.aO + '</b></div>';
        } else if (scaf === 'practice') {
          borrowHintHTML = '<div class="vd-borrow-pill is-soft">💡 일의 자리에서 못 빼니 십에서 10 빌려와 가르기!</div>';
        }
      }

      const treeHTML = !showTree ? '' : (
        '<svg class="vd-svg vd-pst-svg" viewBox="0 0 244 70" role="img" aria-label="자릿값 가르기 도식">' +
        '<text x="64" y="19" text-anchor="middle" font-size="16.5" font-weight="900" fill="#0F172A">' + v.a + '</text>' +
        '<text x="122" y="19" text-anchor="middle" font-size="15" font-weight="900" fill="#475569">' + op + '</text>' +
        '<text x="180" y="19" text-anchor="middle" font-size="16.5" font-weight="900" fill="#0F172A">' + v.b + '</text>' +
        '<line x1="60" y1="24" x2="39" y2="40" stroke="#3B82F6" stroke-width="1.6"/>' +
        '<line x1="68" y1="24" x2="89" y2="40" stroke="#F97316" stroke-width="1.6"/>' +
        (fillTreeNums
          ? circleNodeSVG(39, 53, 13.5, String(v.aT), '#EFF6FF', '#3B82F6', '#1D4ED8') +
            circleNodeSVG(89, 53, 13.5, String(v.aO), '#FFF7ED', '#F97316', '#C2410C')
          : writableNodeSVG(39, 53, 34, 23, '#3B82F6', '#FAFDFE') +
            writableNodeSVG(89, 53, 34, 23, '#F97316', '#FFFCF9')) +
        '<line x1="176" y1="24" x2="155" y2="40" stroke="#3B82F6" stroke-width="1.6"/>' +
        '<line x1="184" y1="24" x2="205" y2="40" stroke="#F97316" stroke-width="1.6"/>' +
        (fillTreeNums
          ? circleNodeSVG(155, 53, 13.5, String(v.bT), '#EFF6FF', '#3B82F6', '#1D4ED8') +
            circleNodeSVG(205, 53, 13.5, String(v.bO), '#FFF7ED', '#F97316', '#C2410C')
          : writableNodeSVG(155, 53, 34, 23, '#3B82F6', '#FAFDFE') +
            writableNodeSVG(205, 53, 34, 23, '#F97316', '#FFFCF9')) +
        '</svg>'
      );

      const mergeLabel = isSub ? '합치기' : '모아서';
      const scafCls = scaf === 'challenge' ? ' is-challenge-rows' : '';

      return (
        '<div class="vd-box">' +
        borrowHintHTML +
        treeHTML +
        '<div class="vd-pst-steps is-aligned' + scafCls + '">' +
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
        '</div>'
      );
    }

    // 3자리 (백·십·일)
    const st0 = stepState(v, 0);
    const st1 = stepState(v, 1);
    const st2 = stepState(v, 2);
    const st3 = stepState(v, 3);

    let borrowHint3D = '';
    if (isSub && v.origAH != null) {
      if (v.solved || inter || scaf === 'guide') {
        borrowHint3D = '<div class="vd-borrow-pill">💡 빌려오기 → <b>' + v.aH + '</b> · <b>' + v.aT + '</b> · <b>' + v.aO + '</b></div>';
      } else if (scaf === 'practice') {
        borrowHint3D = '<div class="vd-borrow-pill is-soft">💡 모자라는 자리에 미리 빌려와 가르기!</div>';
      }
    }

    const tree3HTML = !showTree ? '' : (
      '<svg class="vd-svg vd-pst-svg is-3d" viewBox="0 0 272 60" role="img" aria-label="세 자리 자릿값 가르기">' +
      '<text x="70" y="17" text-anchor="middle" font-size="15.5" font-weight="900" fill="#0F172A">' + v.a + '</text>' +
      '<text x="136" y="17" text-anchor="middle" font-size="14.5" font-weight="900" fill="#475569">' + op + '</text>' +
      '<text x="202" y="17" text-anchor="middle" font-size="15.5" font-weight="900" fill="#0F172A">' + v.b + '</text>' +
      '<line x1="66" y1="21" x2="26" y2="35" stroke="#8B5CF6" stroke-width="1.5"/>' +
      '<line x1="70" y1="21" x2="70" y2="35" stroke="#3B82F6" stroke-width="1.5"/>' +
      '<line x1="74" y1="21" x2="112" y2="35" stroke="#F97316" stroke-width="1.5"/>' +
      (fillTreeNums
        ? pillSVG(26, 47, 38, 19, String(v.aH), '#F5F3FF', '#8B5CF6', '#6D28D9') +
          pillSVG(70, 47, 34, 19, String(v.aT), '#EFF6FF', '#3B82F6', '#1D4ED8') +
          pillSVG(112, 47, 28, 19, String(v.aO), '#FFF7ED', '#F97316', '#C2410C')
        : writableNodeSVG(26, 47, 36, 20, '#8B5CF6', '#FDFBFF') +
          writableNodeSVG(70, 47, 34, 20, '#3B82F6', '#FAFDFE') +
          writableNodeSVG(112, 47, 28, 20, '#F97316', '#FFFCF9')) +
      '<line x1="198" y1="21" x2="160" y2="35" stroke="#8B5CF6" stroke-width="1.5"/>' +
      '<line x1="202" y1="21" x2="202" y2="35" stroke="#3B82F6" stroke-width="1.5"/>' +
      '<line x1="206" y1="21" x2="244" y2="35" stroke="#F97316" stroke-width="1.5"/>' +
      (fillTreeNums
        ? pillSVG(160, 47, 38, 19, String(v.bH), '#F5F3FF', '#8B5CF6', '#6D28D9') +
          pillSVG(202, 47, 34, 19, String(v.bT), '#EFF6FF', '#3B82F6', '#1D4ED8') +
          pillSVG(244, 47, 28, 19, String(v.bO), '#FFF7ED', '#F97316', '#C2410C')
        : writableNodeSVG(160, 47, 36, 20, '#8B5CF6', '#FDFBFF') +
          writableNodeSVG(202, 47, 34, 20, '#3B82F6', '#FAFDFE') +
          writableNodeSVG(244, 47, 28, 20, '#F97316', '#FFFCF9')) +
      '</svg>'
    );

    return (
      '<div class="vd-box">' +
      borrowHint3D +
      tree3HTML +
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

  /* 4. jump-number-line (1·2·3학년 수직선 점프 · 부호(+/−) 고정 + 나누기 힌트 + 3단계 차별화) */
  function renderJumpNumberLine(v) {
    const jumps = v.jumps || [];
    const isBack = !!v.backward;
    const scaf = getScaffold(v);
    const inter = isInteractive(v);
    const signChar = isBack ? '−' : '+';
    const w = 264;
    const h = 94;
    const yLine = 60;
    const n = jumps.length;
    const xs = [];
    for (let i = 0; i <= n; i++) {
      const ratio = n > 0 ? (i / n) : 0;
      xs.push(isBack ? (w - 28 - ratio * (w - 56)) : (28 + ratio * (w - 56)));
    }

    const isG1TenJump = n === 2 && !!(jumps[0] && jumps[0].hideDelta);

    // 1학년 10점프 상단 '나누기' 연결 힌트 (guide: 첫 수 채움, practice: 둘 다 빈칸, challenge: 숨김)
    let splitHelperHTML = '';
    if (isG1TenJump && !inter && !v.solved && v.b != null) {
      const firstNum = String(jumps[0].label || '').replace(/^[+−-]/, '');
      if (scaf === 'guide') {
        splitHelperHTML =
          '<div class="vd-jnl-split-hint">' +
          '<b>' + esc(v.b) + '</b> 나누기 → <span class="vd-num-chip is-blue is-mini">' + esc(firstNum) + '</span> 와 <span class="vd-blank is-op-orange is-mini"></span>' +
          '</div>';
      } else if (scaf === 'practice') {
        splitHelperHTML =
          '<div class="vd-jnl-split-hint">' +
          '<b>' + esc(v.b) + '</b> 나누기 → <span class="vd-blank is-op-blue is-mini"></span> 와 <span class="vd-blank is-op-orange is-mini"></span>' +
          '</div>';
      }
    }

    let svg = '<line x1="12" y1="' + yLine + '" x2="' + (w - 12) + '" y2="' + yLine + '" stroke="#334155" stroke-width="2" stroke-linecap="round"/>';
    svg += '<circle cx="' + xs[0] + '" cy="' + yLine + '" r="4.5" fill="#1D4ED8"/>';
    svg += '<text x="' + xs[0] + '" y="' + (yLine + 20) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#0F172A">' + esc(v.start) + '</text>';

    let stepCursor = 0;
    const boxW = n >= 3 ? 28 : 34;

    jumps.forEach(function (jp, idx) {
      const x1 = xs[idx];
      const x2 = xs[idx + 1];
      const mx = (x1 + x2) / 2;
      const arcTop = idx === 0 ? 16 : 20;
      const col = idx === 0 ? '#2563EB' : (idx === 1 ? '#EA580C' : '#7C3AED');
      const pillBg = idx === 0 ? '#EFF6FF' : (idx === 1 ? '#FFF7ED' : '#F5F3FF');

      svg += '<path d="M ' + x1 + ' ' + (yLine - 3) + ' Q ' + mx + ' ' + arcTop + ' ' + x2 + ' ' + (yLine - 4) + '" fill="none" stroke="' + col + '" stroke-width="2.2"/>';
      const dir = x2 > x1 ? 1 : -1;
      svg += '<polygon points="' + x2 + ',' + (yLine - 4) + ' ' + (x2 - dir * 6) + ',' + (yLine - 10) + ' ' + (x2 - dir * 2) + ',' + (yLine - 13) + '" fill="' + col + '"/>';

      // 단계별 점프값 표시/빈칸 결정
      let showDeltaAsBlank = !!jp.hideDelta;
      if (!inter && !v.solved) {
        if (isG1TenJump) {
          if (scaf === 'guide' && idx === 0) showDeltaAsBlank = false;
          else showDeltaAsBlank = true;
        } else {
          if (scaf === 'practice' && idx > 0) showDeltaAsBlank = true;
          if (scaf === 'challenge') showDeltaAsBlank = true;
        }
      }

      if (jp.hideDelta) {
        const stD = stepState(v, stepCursor++);
        if (showDeltaAsBlank) {
          svg += signedJumpBlankSVG(mx, arcTop + 2, boxW, 21, signChar, jp.label, stD, col);
        } else {
          svg += pillSVG(mx, arcTop + 2, 42, 20, jp.label, pillBg, col, col);
        }
      } else if (showDeltaAsBlank) {
        svg += signedJumpBlankSVG(mx, arcTop + 2, boxW, 21, signChar, jp.label, { state: 'empty', typed: '' }, col);
      } else {
        svg += pillSVG(mx, arcTop + 2, 42, 20, jp.label, pillBg, col, col);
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

    return (
      '<div class="vd-box">' +
      splitHelperHTML +
      '<svg class="vd-svg vd-jnl-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="수직선 점프">' + svg + '</svg>' +
      finalEqLineHTML(v.a, signChar, v.b, v.ans, v) +
      '</div>'
    );
  }

  /* 5. round-adjust-flow (2·3학년 어림수 보정 · 중복 하단식 제거 + 3단계 차별화) */
  function renderRoundAdjustFlow(v) {
    const isSub = v.op === '-';
    const st0 = stepState(v, 0);
    const st1 = stepState(v, 1);
    const scaf = getScaffold(v);
    const inter = isInteractive(v);

    const showTopRound = v.solved || inter || scaf === 'guide';
    const showRow1Round = v.solved || inter || scaf === 'guide';
    const showAdjustNum = v.solved || inter || scaf !== 'challenge';

    const origTarget = isSub ? v.b : v.a;
    const row1Pill = isSub ? '먼저 빼기' : '먼저 더하기';
    const row2Pill = showAdjustNum
      ? (isSub ? (v.adjust + ' 돌려주기') : (v.adjust + ' 빼기'))
      : (isSub ? '돌려주기' : '보정 빼기');
    const step2Op = isSub ? '+' : '−';
    const step2Note = showAdjustNum
      ? (isSub ? (v.adjust + ' 더 뺐으니 ' + v.adjust + ' 더해요') : (v.adjust + ' 더했으니 ' + v.adjust + ' 빼요'))
      : (isSub ? '더 뺀 만큼 더해요' : '더 보탠 만큼 빼요');

    const topBoxHTML = showTopRound
      ? '<span class="vd-raf-round-box">' + esc(v.roundNum) + '</span>'
      : '<span class="vd-blank is-op-blue"></span>';

    const topDeltaHTML = showAdjustNum
      ? '<span class="vd-raf-delta">' + esc(isSub ? ('(+' + v.adjust + ' 크게)') : ('(+' + v.adjust + ' 더함)')) + '</span>'
      : '<span class="vd-raf-delta">(+ <span class="vd-blank is-op-blue is-mini"></span>)</span>';

    const row1RoundHTML = showRow1Round
      ? '<span class="vd-raf-round-box">' + esc(v.roundNum) + '</span>'
      : '<span class="vd-blank is-op-blue"></span>';

    const row1ExprHTML = isSub
      ? ('<b>' + v.a + '</b> − ' + row1RoundHTML + ' = ' + blankSpan(v.step1Val, st0, 'is-op-blue'))
      : (row1RoundHTML + ' + <b>' + v.b + '</b> = ' + blankSpan(v.step1Val, st0, 'is-op-blue'));

    const row2AdjHTML = showAdjustNum
      ? ('<b>' + v.adjust + '</b>')
      : '<span class="vd-blank is-op-orange is-mini"></span>';

    const arrowSVG =
      '<svg class="vd-raf-arrow-svg" viewBox="0 0 24 28" aria-hidden="true">' +
      '<path d="M 18 2 C 4 5, 4 19, 15 24" fill="none" stroke="#3B82F6" stroke-width="2" stroke-linecap="round"/>' +
      '<polygon points="14,20 20,25 12,27" fill="#3B82F6"/>' +
      '</svg>';

    return (
      '<div class="vd-box vd-raf-wrap is-v2">' +
      '<div class="vd-raf-top">' +
        '<b>' + esc(origTarget) + '</b> <span class="vd-raf-to">→</span> ' + topBoxHTML + ' ' + topDeltaHTML +
      '</div>' +
      '<div class="vd-raf-body">' +
        arrowSVG +
        '<div class="vd-raf-rows">' +
          '<div class="vd-step-row"><span class="vd-row-pill is-blue">' + esc(row1Pill) + '</span> ' + row1ExprHTML + '</div>' +
          '<div class="vd-step-row"><span class="vd-row-pill is-orange">' + esc(row2Pill) + '</span> ' +
            blankSpan(v.step1Val, st0, 'is-op-orange') + ' ' + step2Op + ' ' + row2AdjHTML + ' = ' + blankSpan(v.ans, st1, 'is-ans') +
          '</div>' +
          '<div class="vd-raf-inline-tip">' + esc(step2Note) + '</div>' +
        '</div>' +
      '</div>' +
      '</div>'
    );
  }

  /* 6. partial-sum-vcalc (부분곱 세로셈 · 자릿값 열 정렬 + 3단계 스캐폴딩) */
  function renderPartialSumVCalc(v) {
    const op = v.op === '×' ? '×' : '+';
    const scaf = getScaffold(v);
    const inter = isInteractive(v);
    const rows = v.rows || [
      { val: v.onesSum, note: '← 일끼리 합' },
      { val: v.tensSum, note: '← 십끼리 합' }
    ];
    const stFinal = stepState(v, rows.length);
    const maxLen = Math.max(
      String(v.a || '').length,
      String(v.b || '').length,
      String(v.ans || '').length,
      3
    );

    function digitCellsHTML(numStr) {
      const s = String(numStr == null ? '' : numStr);
      const pad = Math.max(0, maxLen - s.length);
      let out = '';
      for (let i = 0; i < pad; i++) out += '<span class="vd-psv-d is-empty"></span>';
      for (let i = 0; i < s.length; i++) out += '<span class="vd-psv-d">' + esc(s[i]) + '</span>';
      return '<span class="vd-psv-digits" style="--psv-cols:' + maxLen + ';">' + out + '</span>';
    }

    function rowNoteText(r, idx) {
      if (v.solved || inter || scaf === 'guide') return r.note || '';
      if (scaf === 'practice') return r.shortNote || (idx === 0 ? '← 일의 자리 곱' : '← 십의 자리 곱');
      return '';
    }

    return (
      '<div class="vd-box">' +
      '<div class="vd-psv-wrap is-aligned">' +
      '<div class="vd-psv-grid">' +
      '<div class="vd-psv-row"><span class="vd-psv-op"></span>' + digitCellsHTML(v.a) + '<span class="vd-psv-note"></span></div>' +
      '<div class="vd-psv-row is-line"><span class="vd-psv-op">' + op + '</span>' + digitCellsHTML(v.b) + '<span class="vd-psv-note"></span></div>' +
      rows.map(function (r, idx) {
        const isLast = idx === rows.length - 1;
        const stR = stepState(v, idx);
        const note = rowNoteText(r, idx);
        return '<div class="vd-psv-row' + (isLast ? ' is-line' : '') + '">' +
          '<span class="vd-psv-op">' + (isLast ? '+' : '') + '</span>' +
          blankSpan(r.val, stR, 'vd-psv-box is-right') +
          '<span class="vd-psv-note">' + esc(note) + '</span>' +
          '</div>';
      }).join('') +
      '<div class="vd-psv-row"><span class="vd-psv-op"></span>' + blankSpan(v.ans, stFinal, 'vd-psv-box is-right is-ans') + '<span class="vd-psv-note is-ans">' + (scaf === 'challenge' && !v.solved && !inter ? '' : '← 전체 답') + '</span></div>' +
      '</div>' +
      '</div>' +
      '</div>'
    );
  }

  /* 6-B. std-vcalc (표준 받아올림·받아내림 세로셈 · 덧셈/뺄셈/곱셈 공용 · 교과서 빗금/받아올림 표기 + 3단계 스캐폴딩) */
  function renderStdVCalc(v) {
    const op = v.op === '-' ? '−' : (v.op === '×' ? '×' : '+');
    const isSub = v.op === '-';
    const scaf = getScaffold(v);
    const inter = isInteractive(v);
    const cols = Math.max(2, Number(v.cols) || Math.max(String(v.a).length, String(v.b).length, String(v.ans).length));
    const aStr = String(v.a);
    const bStr = String(v.b);
    const aPad = cols - aStr.length;
    const bPad = cols - bStr.length;

    const carries = v.carries || [];
    const borrows = v.borrows || [];
    const ansSteps = v.ansSteps || [];

    const carryByCol = {};
    carries.forEach(function (c) { carryByCol[c.col] = c; });
    const borrowByCol = {};
    borrows.forEach(function (b) { borrowByCol[b.col] = b; });

    function isCarryVisible(c) {
      if (!c) return false;
      if (v.solved) return true;
      if (inter) {
        const st = stepState(v, c.revealStep != null ? c.revealStep : 0);
        return st.state === 'solved';
      }
      return false;
    }

    function isBorrowVisible(b) {
      if (!b) return false;
      if (v.solved) return true;
      if (inter) {
        const act = v.activeStep != null ? Number(v.activeStep) : -1;
        const rev = v.revealStep != null ? Number(v.revealStep) : -1;
        const needStep = b.revealStep != null ? Number(b.revealStep) : 0;
        return act >= needStep || rev > needStep;
      }
      return false;
    }

    const showPlaceHdr = (v.solved || inter || scaf === 'guide') && v.placeLabels !== false;
    const placeNames = cols === 4 ? ['천', '백', '십', '일'] : (cols === 3 ? ['백', '십', '일'] : ['십', '일']);
    const placeTones = cols === 4
      ? ['is-slate', 'is-purple', 'is-blue', 'is-orange']
      : (cols === 3 ? ['is-purple', 'is-blue', 'is-orange'] : ['is-blue', 'is-orange']);

    let html = '<div class="vd-box"><div class="vd-sv-wrap' + (cols >= 3 ? ' is-3d' : '') + '">';
    html += '<div class="vd-sv-grid" style="--sv-cols:' + cols + ';">';

    // 0) 자릿값 헤더 (따라하기/예시/인앱)
    if (showPlaceHdr) {
      html += '<span class="vd-sv-op"></span>';
      for (let c = 0; c < cols; c++) {
        html += '<span class="vd-sv-hdr ' + (placeTones[c] || '') + '">' + esc(placeNames[c] || '') + '</span>';
      }
    }

    // 1) 상단 받아올림 / 받아내림 보조줄
    const showAuxRow = v.solved || inter || scaf !== 'challenge' || isSub;
    if (showAuxRow) {
      html += '<span class="vd-sv-op"></span>';
      for (let c = 0; c < cols; c++) {
        if (!isSub) {
          const ci = carryByCol[c];
          if (ci && isCarryVisible(ci)) {
            html += '<span class="vd-sv-aux"><span class="vd-sv-carry">' + esc(ci.val) + '</span></span>';
          } else if (ci && !v.solved && !inter && scaf === 'guide') {
            html += '<span class="vd-sv-aux"><span class="vd-sv-carry-slot"></span></span>';
          } else {
            html += '<span class="vd-sv-aux"></span>';
          }
        } else {
          const bi = borrowByCol[c];
          if (bi && isBorrowVisible(bi)) {
            if (bi.subTop) {
              html += '<span class="vd-sv-aux is-zero-b"><span class="vd-sv-b-old">' + esc(bi.subTop) + '</span><span class="vd-sv-b-new">' + esc(bi.top) + '</span></span>';
            } else {
              html += '<span class="vd-sv-aux"><span class="vd-sv-b-new' + (bi.isTen ? ' is-ten' : '') + '">' + esc(bi.top) + '</span></span>';
            }
          } else if (bi && !v.solved && !inter && scaf === 'guide') {
            html += '<span class="vd-sv-aux"><span class="vd-sv-borrow-slot' + (bi.isTen ? ' is-ten' : '') + '"></span></span>';
          } else {
            html += '<span class="vd-sv-aux"></span>';
          }
        }
      }
    }

    // 2) 첫째 수 (피가수 / 피감수 / 피승수)
    html += '<span class="vd-sv-op"></span>';
    for (let c = 0; c < cols; c++) {
      const ch = c >= aPad ? aStr[c - aPad] : '';
      const bi = isSub ? borrowByCol[c] : null;
      const slashNow = !!(bi && bi.slashed && (isBorrowVisible(bi) || (!v.solved && !inter && scaf === 'guide')));
      html += '<span class="vd-sv-digit' + (slashNow ? ' is-slashed' : '') + '">' + esc(ch) + '</span>';
    }

    // 3) 연산자 + 둘째 수
    html += '<span class="vd-sv-op is-sym">' + esc(op) + '</span>';
    for (let c = 0; c < cols; c++) {
      const ch = c >= bPad ? bStr[c - bPad] : '';
      html += '<span class="vd-sv-digit">' + esc(ch) + '</span>';
    }

    // 4) 가로줄
    html += '<div class="vd-sv-bar"></div>';

    // 5) 정답 자리별 빈칸
    const stepByCol = {};
    const skipCols = {};
    ansSteps.forEach(function (s) {
      stepByCol[s.col] = s;
      if (s.span && s.span > 1) {
        for (let k = 1; k < s.span; k++) skipCols[s.col + k] = true;
      }
    });

    html += '<span class="vd-sv-op"></span>';
    for (let c = 0; c < cols; c++) {
      if (skipCols[c]) continue;
      const stSpec = stepByCol[c];
      if (stSpec) {
        const stObj = stepState(v, stSpec.stepIdx);
        const span = stSpec.span && stSpec.span > 1 ? stSpec.span : 1;
        const spanStyle = span > 1 ? (' style="grid-column: span ' + span + ';"') : '';
        const extraCls = 'vd-sv-ans-box' + (span > 1 ? ' is-wide' : '') + (stSpec.isFinal ? ' is-ans' : '');
        html += '<span class="vd-sv-ans-cell"' + spanStyle + '>' + blankSpan(stSpec.val, stObj, extraCls) + '</span>';
      } else {
        html += '<span class="vd-sv-ans-cell"></span>';
      }
    }

    html += '</div>';
    if (v.guideNote && (v.solved || inter || scaf === 'guide')) {
      html += '<div class="vd-sv-note">' + esc(v.guideNote) + '</div>';
    }
    html += '</div></div>';
    return html;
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

  /* 8. array-split-grid (2학년 곱셈 · 5의 묶음 쪼개기 + 10의 묶음에서 빼기 겸용) */
  function renderArraySplitGrid(v) {
    const a = Number(v.a || 7);
    const b = Number(v.b || 6);
    const isSubTen = v.mode === 'sub-from-ten';
    const st0 = stepState(v, 0);
    const st1 = stepState(v, 1);
    const st2 = stepState(v, 2);
    const scaf = getScaffold(v);
    const inter = isInteractive(v);

    if (isSubTen) {
      const rem = 10 - a;
      const p10 = 10 * b;
      const pRem = rem * b;
      const step = 11.5;
      const padX = 28;
      const padY = 7;
      const gapY = 7;
      const svgW = padX + b * step + 12;
      const svgH = padY * 2 + 10 * step + gapY;

      let svg = '';
      for (let r = 0; r < 10; r++) {
        const isKeep = r < a;
        const cy = padY + r * step + step / 2 + (isKeep ? 0 : gapY);
        for (let c = 0; c < b; c++) {
          const cx = padX + c * step + step / 2;
          if (isKeep) {
            svg += '<circle cx="' + cx + '" cy="' + cy + '" r="3.9" fill="#3B82F6"/>';
          } else {
            svg += '<circle cx="' + cx + '" cy="' + cy + '" r="3.9" fill="#FED7AA" stroke="#F97316" stroke-width="1"/>';
            svg += '<path d="M ' + (cx - 2.4) + ' ' + (cy - 2.4) + ' L ' + (cx + 2.4) + ' ' + (cy + 2.4) + ' M ' + (cx + 2.4) + ' ' + (cy - 2.4) + ' L ' + (cx - 2.4) + ' ' + (cy + 2.4) + '" stroke="#DC2626" stroke-width="1.2" stroke-linecap="round"/>';
          }
        }
      }
      const splitY = padY + a * step + gapY / 2;
      svg += '<line x1="6" y1="' + splitY + '" x2="' + (svgW - 4) + '" y2="' + splitY + '" stroke="#DC2626" stroke-width="1.6" stroke-dasharray="4,2"/>';
      svg += '<text x="14" y="' + (padY + (a * step) / 2 + 4) + '" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1D4ED8">' + a + '줄</text>';
      svg += '<text x="14" y="' + (splitY + (rem * step) / 2 + 5) + '" text-anchor="middle" font-size="10" font-weight="900" fill="#DC2626">−' + rem + '</text>';

      const showExprs = v.solved || inter || scaf !== 'challenge';
      const remLabel = showExprs ? (rem + ' × ' + b) : ('□ × ' + b);
      return (
        '<div class="vd-box">' +
        '<svg class="vd-svg vd-asg-svg is-ten" viewBox="0 0 ' + svgW + ' ' + svgH + '" role="img" aria-label="10의 묶음에서 빼기 배열">' + svg + '</svg>' +
        '<div class="vd-pst-steps">' +
        '<div class="vd-step-row"><span class="vd-row-pill is-blue">10줄 곱</span> 10 × ' + b + ' = ' + blankSpan(p10, st0, 'is-op-blue') + ' · <span class="vd-row-pill is-orange">뺄 ' + rem + '줄</span> ' + remLabel + ' = ' + blankSpan(pRem, st1, 'is-op-orange') + '</div>' +
        '<div class="vd-step-row"><span class="vd-row-pill is-green">빼기</span> ' + blankSpan(p10, st0, 'is-op-green') + ' − ' + blankSpan(pRem, st1, 'is-op-green') + ' = ' + blankSpan(a * b, st2, 'is-ans') + '</div>' +
        '</div>' +
        '</div>'
      );
    }

    const s1 = Number(v.split1 || 5);
    const s2 = Number(v.split2 || (a - s1));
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

  /* 9. area-mul-box (3학년 두 자리 × 한 자리 넓이 모델 · 중복 하단식 제거) */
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
    const scaf = getScaffold(v);
    const showTopSplit = v.solved || isInteractive(v) || scaf === 'guide';

    const svg =
      (showTopSplit
        ? '<text x="108" y="18" text-anchor="middle" font-size="13.5" font-weight="900" fill="#1D4ED8">' + aT + '</text>'
        : blankBoxSVG(108, 13, 38, 19, aT, { state: 'empty', typed: '' }, '#3B82F6')) +
      '<text x="166" y="18" text-anchor="middle" font-size="13" font-weight="900" fill="#64748B">+</text>' +
      (showTopSplit
        ? '<text x="206" y="18" text-anchor="middle" font-size="13.5" font-weight="900" fill="#C2410C">' + aO + '</text>'
        : blankBoxSVG(206, 13, 30, 19, aO, { state: 'empty', typed: '' }, '#F97316')) +
      '<text x="26" y="57" text-anchor="middle" font-size="15" font-weight="900" fill="#0F172A">× ' + b + '</text>' +
      '<rect x="52" y="26" width="114" height="54" rx="6" fill="#EFF6FF" stroke="#3B82F6" stroke-width="1.8"/>' +
      '<text x="109" y="42" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1E40AF">' + (showTopSplit ? (aT + ' × ' + b) : ('십의 자리 × ' + b)) + '</text>' +
      blankBoxSVG(109, 61, 52, 24, pT, st0, '#1D4ED8') +
      '<rect x="172" y="26" width="68" height="54" rx="6" fill="#FFF7ED" stroke="#F97316" stroke-width="1.8"/>' +
      '<text x="206" y="42" text-anchor="middle" font-size="11.5" font-weight="800" fill="#C2410C">' + (showTopSplit ? (aO + ' × ' + b) : ('일 × ' + b)) + '</text>' +
      blankBoxSVG(206, 61, 44, 24, pO, st1, '#C2410C');

    return (
      '<div class="vd-box">' +
      '<svg class="vd-svg vd-amb-svg" viewBox="0 0 252 88" role="img" aria-label="곱셈 넓이 분배 모델">' + svg + '</svg>' +
      '<div class="vd-pst-steps">' +
      '<div class="vd-step-row"><span class="vd-row-pill is-green">모아서</span> ' + blankSpan(pT, st0, 'is-op-blue') + ' + ' + blankSpan(pO, st1, 'is-op-orange') + ' = ' + blankSpan(ans, st2, 'is-ans') + '</div>' +
      '</div>' +
      '</div>'
    );
  }

  /* 10. div-group-tray (3학년 똑같이 묶어 나누기 · 도전 단계 점 숨김 스캐폴딩) */
  function renderDivGroupTray(v) {
    const total = Number(v.total);
    const groups = Number(v.groups);
    const perGroup = Number(v.perGroup);
    const st0 = stepState(v, 0);
    const scaf = getScaffold(v);
    const inter = isInteractive(v);
    const hideDots = !v.solved && !inter && scaf === 'challenge';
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
      if (hideDots) {
        svg += '<text x="' + (ox + trayW / 2) + '" y="' + (oy + trayH / 2 + 5) + '" text-anchor="middle" font-size="14" font-weight="900" fill="#059669">?개</text>';
      } else {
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

  /* 10-B. div-sub-line (3학년 똑같이 덜어내기 · 동수누감 수직선) */
  function renderDivSubLine(v) {
    const total = Number(v.total);
    const stepVal = Number(v.stepVal);
    const count = Number(v.count);
    const st0 = stepState(v, 0);
    const scaf = getScaffold(v);
    const inter = isInteractive(v);

    const w = 276;
    const h = 86;
    const yLine = 54;
    const padX = 20;
    const spanW = w - padX * 2;
    const showAllTicks = v.solved || inter || scaf === 'guide';
    const showAllDeltas = v.solved || inter || scaf !== 'challenge';

    let svg = '<line x1="10" y1="' + yLine + '" x2="' + (w - 10) + '" y2="' + yLine + '" stroke="#334155" stroke-width="2" stroke-linecap="round"/>';

    for (let i = 0; i <= count; i++) {
      const val = i * stepVal;
      const x = padX + (i / count) * spanW;
      const isEdge = i === 0 || i === count;
      svg += '<circle cx="' + x.toFixed(1) + '" cy="' + yLine + '" r="' + (isEdge ? '4.2' : '3.2') + '" fill="' + (i === 0 ? '#059669' : (i === count ? '#1D4ED8' : '#64748B')) + '"/>';
      if (isEdge || showAllTicks) {
        svg += '<text x="' + x.toFixed(1) + '" y="' + (yLine + 19) + '" text-anchor="middle" font-size="' + (isEdge ? '12.5' : '11') + '" font-weight="900" fill="' + (i === 0 ? '#047857' : '#0F172A') + '">' + val + '</text>';
      }
    }

    // 오른쪽(total)에서 왼쪽(0)으로 count번 점프
    for (let j = 0; j < count; j++) {
      const xFrom = padX + ((count - j) / count) * spanW;
      const xTo = padX + ((count - j - 1) / count) * spanW;
      const mx = (xFrom + xTo) / 2;
      const arcTop = 16;
      const col = j % 2 === 0 ? '#D97706' : '#EA580C';
      svg += '<path d="M ' + xFrom.toFixed(1) + ' ' + (yLine - 3) + ' Q ' + mx.toFixed(1) + ' ' + arcTop + ' ' + xTo.toFixed(1) + ' ' + (yLine - 4) + '" fill="none" stroke="' + col + '" stroke-width="2"/>';
      svg += '<polygon points="' + xTo.toFixed(1) + ',' + (yLine - 4) + ' ' + (xTo + 5).toFixed(1) + ',' + (yLine - 10) + ' ' + (xTo + 1.5).toFixed(1) + ',' + (yLine - 12.5) + '" fill="' + col + '"/>';
      if (showAllDeltas || j === 0) {
        svg += '<text x="' + mx.toFixed(1) + '" y="14" text-anchor="middle" font-size="10.5" font-weight="900" fill="' + col + '">−' + stepVal + '</text>';
      }
    }

    return (
      '<div class="vd-box">' +
      '<svg class="vd-svg vd-dsl-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="똑같이 덜어내기 수직선">' + svg + '</svg>' +
      '<div class="vd-pst-steps">' +
      '<div class="vd-step-row"><span class="vd-row-pill is-orange">덜어내기</span> <b>' + total + '</b>에서 <b>' + stepVal + '</b>씩 ' + blankSpan(count, st0, 'is-op-orange') + '번 빼면 <b>0</b></div>' +
      '<div class="vd-step-row"><span class="vd-row-pill is-green">나눗셈 답</span> ' + total + ' ÷ ' + stepVal + ' = ' + blankSpan(count, st0, 'is-ans') + '</div>' +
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
  reg('std-vcalc', renderStdVCalc);
  reg('hundred-chart-window', renderHundredChartWindow);
  reg('array-split-grid', renderArraySplitGrid);
  reg('area-mul-box', renderAreaMulBox);
  reg('div-group-tray', renderDivGroupTray);
  reg('div-sub-line', renderDivSubLine);
  reg('fact-triangle', renderFactTriangle);
})(window);
