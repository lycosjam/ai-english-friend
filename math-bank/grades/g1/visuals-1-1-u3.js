/* =========================================================
   grades/g1/visuals-1-1-u3.js · 초등 1-1 3단원 [덧셈과 뺄셈] 전용 SVG 도판 플러그인 (4종)
   - 기존 visuals-g1.js / visuals-g1-ext.js / visuals-1-1-u2.js 무수정 유지
   - 등록 도판 4종:
     1) split-color-bar : 두 색 칸 막대 / 점 가르기 도판 (익 33⑤⑥, 34①②)
     2) calc-machine    : 구슬 연산 기계(+/−) 도판 (익 49⑧, l5 확장)
     3) expr-color-grid : 합·차 식 격자판 (익 52①, 53② · 퀴즈/PDF 색칠 겸용)
     4) ladybug-math    : 무당벌레 날개 점 덧셈 · 날아가기(/) 뺄셈 도판 (교 86~87)
   - 인앱(340px)·산던전(304px)·A4 PDF(336px/688px) 겹침·잘림 0 기준
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  if (MathBank._visuals11u3Loaded) return;
  if (!MathBank.visuals || typeof MathBank.visuals.register !== 'function') return;
  MathBank._visuals11u3Loaded = true;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function num(n) {
    return Math.round(Number(n || 0) * 10) / 10;
  }

  /* ---------------------------------------------------------
     1. split-color-bar · 두 색 칸 막대 / 점 가르기 (익 33⑤⑥)
     props: {
       mode?: 'filled' | 'blank',
       style?: 'bar' | 'dots',
       total: 2..9,
       a?: 0..9,
       b?: 0..9,
       showParts?: boolean,
       colorA?: string,
       colorB?: string,
       caption?: string
     }
     --------------------------------------------------------- */
  function renderSplitColorBar(v) {
    const mode = v && v.mode === 'blank' ? 'blank' : 'filled';
    const style = v && v.style === 'dots' ? 'dots' : 'bar';
    const total = Math.max(2, Math.min(9, Number((v && v.total) || ((Number(v && v.a) || 0) + (Number(v && v.b) || 0)) || 6)));
    const a = mode === 'blank' ? 0 : Math.max(0, Math.min(total, Number(v && v.a) || 0));
    const b = mode === 'blank' ? 0 : Math.max(0, Math.min(total - a, (v && v.b != null) ? Number(v.b) : (total - a)));
    const showParts = !!(v && v.showParts);
    const hasCap = !!(v && v.caption);
    const colA = (v && v.colorA) || '#60A5FA';
    const strokeA = '#1D4ED8';
    const colB = (v && v.colorB) || '#FDBA74';
    const strokeB = '#C2410C';

    const W = 280;
    const topPad = 14;
    const bodyH = style === 'dots' ? 44 : 38;
    const partsH = showParts ? 22 : 0;
    const capH = hasCap ? 20 : 0;
    const H = topPad + bodyH + partsH + capH + 14;

    let svg = '<svg class="g1-svg g1-split-bar" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="두 색 가르기 그림">';
    svg += '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>';

    if (style === 'dots') {
      const gap = Math.min(28, Math.floor((W - 44) / Math.max(total, 1)));
      const r = Math.min(10.5, Math.floor(gap * 0.38));
      const rowW = (total - 1) * gap;
      const sx = (W - rowW) / 2;
      const cy = topPad + 22;

      // 구분선 (filled & a>0 & b>0)
      if (mode === 'filled' && a > 0 && b > 0) {
        const divX = sx + (a - 0.5) * gap;
        svg += '<line x1="' + num(divX) + '" y1="' + (cy - r - 6) + '" x2="' + num(divX) + '" y2="' + (cy + r + 6) + '" stroke="#475569" stroke-width="2" stroke-dasharray="4 3"/>';
      }

      for (let i = 0; i < total; i++) {
        const cx = sx + i * gap;
        if (mode === 'blank') {
          svg += '<circle cx="' + num(cx) + '" cy="' + cy + '" r="' + r + '" fill="#FFFFFF" stroke="#64748B" stroke-width="2"/>';
        } else if (i < a) {
          svg += '<circle cx="' + num(cx) + '" cy="' + cy + '" r="' + r + '" fill="' + colA + '" stroke="' + strokeA + '" stroke-width="2"/>';
        } else {
          svg += '<circle cx="' + num(cx) + '" cy="' + cy + '" r="' + r + '" fill="' + colB + '" stroke="' + strokeB + '" stroke-width="2"/>';
        }
      }

      if (showParts && mode === 'filled' && a > 0 && b > 0) {
        const ax = sx + ((a - 1) * gap) / 2;
        const bx = sx + (a + (b - 1) / 2) * gap;
        const py = topPad + bodyH + 14;
        svg += '<text x="' + num(ax) + '" y="' + py + '" text-anchor="middle" font-size="13" font-weight="900" fill="' + strokeA + '">' + a + '</text>';
        svg += '<text x="' + num(bx) + '" y="' + py + '" text-anchor="middle" font-size="13" font-weight="900" fill="' + strokeB + '">' + b + '</text>';
      }
    } else {
      const cellW = Math.min(28, Math.floor((W - 36) / total));
      const cellH = 30;
      const totalW = cellW * total;
      const sx = (W - totalW) / 2;
      const sy = topPad + 4;

      for (let i = 0; i < total; i++) {
        const x = sx + i * cellW;
        let fill = '#FFFFFF';
        let stroke = '#64748B';
        if (mode === 'filled') {
          if (i < a) { fill = colA; stroke = strokeA; }
          else { fill = colB; stroke = strokeB; }
        }
        svg += '<rect x="' + num(x) + '" y="' + sy + '" width="' + cellW + '" height="' + cellH + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.8"/>';
      }
      // 외곽선 강조
      svg += '<rect x="' + num(sx) + '" y="' + sy + '" width="' + totalW + '" height="' + cellH + '" rx="4" fill="none" stroke="#334155" stroke-width="2.2"/>';

      if (showParts && mode === 'filled' && a > 0 && b > 0) {
        const ax = sx + (a * cellW) / 2;
        const bx = sx + a * cellW + (b * cellW) / 2;
        const py = sy + cellH + 18;
        svg += '<text x="' + num(ax) + '" y="' + py + '" text-anchor="middle" font-size="13" font-weight="900" fill="' + strokeA + '">' + a + '</text>';
        svg += '<text x="' + num(bx) + '" y="' + py + '" text-anchor="middle" font-size="13" font-weight="900" fill="' + strokeB + '">' + b + '</text>';
      }
    }

    if (hasCap) {
      svg += '<text x="' + (W / 2) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#475569">' + esc(v.caption) + '</text>';
    }
    svg += '</svg>';
    return '<div class="g1-box">' + svg + '</div>';
  }

  /* ---------------------------------------------------------
     2. calc-machine · 구슬 연산 기계 (익 49⑧, l5/l7 공용)
     props: {
       op: '+' | '−',
       step: number | '?',
       inputs: Array<number|string>,   // 3~4개
       outputs: Array<number|string>,  // 같은 길이, 빈칸은 '?' 또는 '㉠','㉡'
       caption?: string
     }
     --------------------------------------------------------- */
  function renderCalcMachine(v) {
    const op = (v && v.op === '+') ? '+' : '−';
    const step = (v && v.step != null) ? String(v.step) : '2';
    const inputs = Array.isArray(v && v.inputs) && v.inputs.length ? v.inputs.slice(0, 4) : [3, 6, 8];
    const outputs = Array.isArray(v && v.outputs) && v.outputs.length ? v.outputs.slice(0, inputs.length) : [1, '?', '?'];
    const hasCap = !!(v && v.caption);

    const W = 284;
    const H = hasCap ? 156 : 138;
    const n = inputs.length;
    const stepX = n <= 3 ? 76 : 62;
    const startX = (W - (n - 1) * stepX) / 2;

    const topY = 26;
    const boxY = 56;
    const boxH = 34;
    const botY = 116;
    const isAdd = op === '+';
    const boxFill = isAdd ? '#DBEAFE' : '#FCE7F3';
    const boxStroke = isAdd ? '#2563EB' : '#DB2777';
    const boxTxt = isAdd ? '#1E3A8A' : '#9D174D';

    let svg = '<svg class="g1-svg g1-calc-machine" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="구슬 연산 기계">';
    svg += '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>';

    // 기계 본체
    svg += '<rect x="26" y="' + boxY + '" width="' + (W - 52) + '" height="' + boxH + '" rx="10" fill="' + boxFill + '" stroke="' + boxStroke + '" stroke-width="2.2"/>';
    const ruleTxt = step === '?' ? (op + ' ?') : (op + ' ' + step);
    svg += '<text x="' + (W / 2) + '" y="' + (boxY + 23) + '" text-anchor="middle" font-size="16" font-weight="900" fill="' + boxTxt + '">규칙: ' + esc(ruleTxt) + '</text>';

    function isBlank(tok) {
      const s = String(tok == null ? '' : tok).trim();
      return s === '?' || s === '□' || s === '㉠' || s === '㉡' || s === '★' || s === '';
    }

    for (let i = 0; i < n; i++) {
      const cx = startX + i * stepX;
      const inTok = String(inputs[i]);
      const outTok = String(outputs[i] != null ? outputs[i] : '?');
      const inB = isBlank(inTok);
      const outB = isBlank(outTok);

      // 위 화살표
      svg += '<line x1="' + num(cx) + '" y1="' + (topY + 15) + '" x2="' + num(cx) + '" y2="' + (boxY - 3) + '" stroke="#64748B" stroke-width="2"/>';
      svg += '<polygon points="' + num(cx) + ',' + (boxY - 1) + ' ' + num(cx - 4) + ',' + (boxY - 8) + ' ' + num(cx + 4) + ',' + (boxY - 8) + '" fill="#64748B"/>';

      // 아래 화살표
      svg += '<line x1="' + num(cx) + '" y1="' + (boxY + boxH + 1) + '" x2="' + num(cx) + '" y2="' + (botY - 17) + '" stroke="#64748B" stroke-width="2"/>';
      svg += '<polygon points="' + num(cx) + ',' + (botY - 15) + ' ' + num(cx - 4) + ',' + (botY - 22) + ' ' + num(cx + 4) + ',' + (botY - 22) + '" fill="#64748B"/>';

      // 입력 구슬
      svg += '<circle cx="' + num(cx) + '" cy="' + topY + '" r="15" fill="' + (inB ? '#FEF3C7' : '#FFFFFF') + '" stroke="' + (inB ? '#D97706' : '#334155') + '" stroke-width="2"' + (inB ? ' stroke-dasharray="3 2"' : '') + '/>';
      svg += '<text x="' + num(cx) + '" y="' + (topY + 5.5) + '" text-anchor="middle" font-size="14" font-weight="900" fill="' + (inB ? '#B45309' : '#0F172A') + '">' + esc(inTok) + '</text>';

      // 출력 구슬
      svg += '<circle cx="' + num(cx) + '" cy="' + botY + '" r="15" fill="' + (outB ? '#FEF3C7' : '#ECFDF5') + '" stroke="' + (outB ? '#D97706' : '#059669') + '" stroke-width="2"' + (outB ? ' stroke-dasharray="3 2"' : '') + '/>';
      svg += '<text x="' + num(cx) + '" y="' + (botY + 5.5) + '" text-anchor="middle" font-size="14" font-weight="900" fill="' + (outB ? '#B45309' : '#065F46') + '">' + esc(outTok) + '</text>';
    }

    if (hasCap) {
      svg += '<text x="' + (W / 2) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#475569">' + esc(v.caption) + '</text>';
    }
    svg += '</svg>';
    return '<div class="g1-box">' + svg + '</div>';
  }

  /* ---------------------------------------------------------
     3. expr-color-grid · 합·차 식 격자판 (익 52①, 53②)
     props: {
       title?: string,
       cols?: 3 | 4,
       cells: Array<string | { expr: string, tag?: string, hi?: boolean }>,
       mode?: 'quiz' | 'color-blank',
       caption?: string
     }
     --------------------------------------------------------- */
  function renderExprColorGrid(v) {
    const cells = Array.isArray(v && v.cells) && v.cells.length ? v.cells : ['5 − 2', '9 − 7', '6 − 3', '3 − 0', '8 − 6', '7 − 4'];
    const cols = Math.max(2, Math.min(4, Number(v && v.cols) || (cells.length <= 6 ? 3 : 4)));
    const rows = Math.ceil(cells.length / cols);
    const title = v && v.title ? String(v.title) : '';
    const hasCap = !!(v && v.caption);
    const isBlank = v && v.mode === 'color-blank';

    const W = 288;
    const padX = 12;
    const gap = 6;
    const cellW = Math.floor((W - padX * 2 - (cols - 1) * gap) / cols);
    const cellH = 36;
    const topY = title ? 30 : 12;
    const gridH = rows * cellH + (rows - 1) * gap;
    const H = topY + gridH + (hasCap ? 26 : 12);

    let svg = '<svg class="g1-svg g1-expr-grid" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="덧셈과 뺄셈 식 격자판">';
    svg += '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>';

    if (title) {
      svg += '<text x="' + (W / 2) + '" y="22" text-anchor="middle" font-size="12" font-weight="900" fill="#1E3A8A">' + esc(title) + '</text>';
    }

    const totalGridW = cols * cellW + (cols - 1) * gap;
    const startX = (W - totalGridW) / 2;

    cells.forEach(function (c, idx) {
      const obj = typeof c === 'string' ? { expr: c } : (c || { expr: '' });
      const r = Math.floor(idx / cols);
      const col = idx % cols;
      const x = startX + col * (cellW + gap);
      const y = topY + r * (cellH + gap);
      const fill = obj.hi ? '#FEF3C7' : '#FFFFFF';
      const stroke = obj.hi ? '#D97706' : (isBlank ? '#64748B' : '#94A3B8');
      svg += '<rect x="' + num(x) + '" y="' + num(y) + '" width="' + cellW + '" height="' + cellH + '" rx="8" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.8"/>';
      if (obj.tag) {
        svg += '<text x="' + num(x + 9) + '" y="' + num(y + 13) + '" text-anchor="middle" font-size="10" font-weight="900" fill="#2563EB">' + esc(obj.tag) + '</text>';
        svg += '<text x="' + num(x + cellW / 2 + 5) + '" y="' + num(y + 24) + '" text-anchor="middle" font-size="13.5" font-weight="900" fill="#0F172A">' + esc(obj.expr) + '</text>';
      } else {
        svg += '<text x="' + num(x + cellW / 2) + '" y="' + num(y + 23) + '" text-anchor="middle" font-size="14" font-weight="900" fill="#0F172A">' + esc(obj.expr) + '</text>';
      }
    });

    if (hasCap) {
      svg += '<text x="' + (W / 2) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#475569">' + esc(v.caption) + '</text>';
    }
    svg += '</svg>';
    return '<div class="g1-box">' + svg + '</div>';
  }

  /* ---------------------------------------------------------
     4. ladybug-math · 무당벌레 날개 점 덧셈 · 날아가기(/) 뺄셈 (교 86~87)
     props: {
       mode: 'wings' | 'fly',
       left?: 0..9, right?: 0..9, blank?: boolean,
       total?: 1..9, crossed?: 0..9,
       caption?: string
     }
     --------------------------------------------------------- */
  function renderLadybugMath(v) {
    const mode = (v && v.mode === 'fly') ? 'fly' : 'wings';
    const hasCap = !!(v && v.caption);

    if (mode === 'fly') {
      const total = Math.max(1, Math.min(9, Number(v && v.total) || 7));
      const crossed = Math.max(0, Math.min(total, Number(v && v.crossed) || 0));
      const W = 268;
      const rows = total > 5 ? 2 : 1;
      const H = (rows === 2 ? 114 : 74) + (hasCap ? 20 : 0);

      let svg = '<svg class="g1-svg g1-ladybug" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="무당벌레 ' + total + '마리">';
      svg += '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="12" fill="#F0FDF4" stroke="#86EFAC" stroke-width="1.6"/>';

      const perRow = Math.min(5, total);
      const cellW = 46;
      const cellH = 44;

      for (let i = 0; i < total; i++) {
        const r = Math.floor(i / 5);
        const c = i % 5;
        const inRow = r === 0 ? Math.min(5, total) : (total - 5);
        const rowW = inRow * cellW;
        const cx = (W - rowW) / 2 + c * cellW + cellW / 2;
        const cy = 34 + r * cellH;
        const isX = i >= (total - crossed);

        // 작은 무당벌레
        svg += '<circle cx="' + num(cx) + '" cy="' + num(cy - 11) + '" r="5.5" fill="#1E293B"/>';
        svg += '<ellipse cx="' + num(cx) + '" cy="' + num(cy + 2) + '" rx="13" ry="11.5" fill="' + (isX ? '#FCA5A5' : '#EF4444') + '" stroke="#991B1B" stroke-width="1.6"/>';
        svg += '<line x1="' + num(cx) + '" y1="' + num(cy - 9) + '" x2="' + num(cx) + '" y2="' + num(cy + 13) + '" stroke="#1E293B" stroke-width="1.4"/>';
        svg += '<circle cx="' + num(cx - 5.5) + '" cy="' + num(cy) + '" r="2" fill="#1E293B"/>';
        svg += '<circle cx="' + num(cx + 5.5) + '" cy="' + num(cy) + '" r="2" fill="#1E293B"/>';
        svg += '<circle cx="' + num(cx - 4.5) + '" cy="' + num(cy + 6) + '" r="1.8" fill="#1E293B"/>';
        svg += '<circle cx="' + num(cx + 4.5) + '" cy="' + num(cy + 6) + '" r="1.8" fill="#1E293B"/>';

        if (isX) {
          svg += '<line x1="' + num(cx - 14) + '" y1="' + num(cy + 14) + '" x2="' + num(cx + 14) + '" y2="' + num(cy - 14) + '" stroke="#DC2626" stroke-width="2.8" stroke-linecap="round"/>';
        }
      }

      if (hasCap) {
        svg += '<text x="' + (W / 2) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#166534">' + esc(v.caption) + '</text>';
      }
      svg += '</svg>';
      return '<div class="g1-box">' + svg + '</div>';
    }

    // mode === 'wings' (큰 무당벌레 왼쪽/오른쪽 날개 점)
    const left = Math.max(0, Math.min(9, Number(v && v.left) || 0));
    const right = Math.max(0, Math.min(9, Number(v && v.right) || 0));
    const isBlank = !!(v && v.blank);
    const W = 236;
    const H = hasCap ? 132 : 114;
    const cx = W / 2;
    const cy = 62;

    // 한쪽 날개 점 최대 9개 비겹침 상대 좌표 (왼쪽 날개 기준, 오른쪽은 x 대칭)
    const WING_PTS = [
      [-18, -16], [-32, -6], [-18, 4], [-34, 14], [-18, 22],
      [-26, -24], [-40, 4], [-28, 24], [-12, -26]
    ];

    let svg = '<svg class="g1-svg g1-ladybug" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="무당벌레 날개 무늬">';
    svg += '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="12" fill="#FFFBEB" stroke="#FDE68A" stroke-width="1.6"/>';

    // 더듬이 & 머리
    svg += '<path d="M ' + (cx - 10) + ' 20 Q ' + (cx - 22) + ' 8 ' + (cx - 30) + ' 13" fill="none" stroke="#1E293B" stroke-width="2" stroke-linecap="round"/>';
    svg += '<path d="M ' + (cx + 10) + ' 20 Q ' + (cx + 22) + ' 8 ' + (cx + 30) + ' 13" fill="none" stroke="#1E293B" stroke-width="2" stroke-linecap="round"/>';
    svg += '<ellipse cx="' + cx + '" cy="28" rx="22" ry="13" fill="#1E293B"/>';
    svg += '<circle cx="' + (cx - 8) + '" cy="25" r="2.5" fill="#FFFFFF"/>';
    svg += '<circle cx="' + (cx + 8) + '" cy="25" r="2.5" fill="#FFFFFF"/>';

    // 등껍질(날개)
    svg += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="52" ry="38" fill="' + (isBlank ? '#FEE2E2' : '#EF4444') + '" stroke="#991B1B" stroke-width="2.4"/>';
    svg += '<line x1="' + cx + '" y1="' + (cy - 38) + '" x2="' + cx + '" y2="' + (cy + 38) + '" stroke="#1E293B" stroke-width="2.4"/>';

    if (!isBlank) {
      for (let i = 0; i < left; i++) {
        const pt = WING_PTS[i];
        svg += '<circle cx="' + num(cx + pt[0]) + '" cy="' + num(cy + pt[1]) + '" r="4.6" fill="#1E293B"/>';
      }
      for (let j = 0; j < right; j++) {
        const pt = WING_PTS[j];
        svg += '<circle cx="' + num(cx - pt[0]) + '" cy="' + num(cy + pt[1]) + '" r="4.6" fill="#1E293B"/>';
      }
    }

    if (hasCap) {
      svg += '<text x="' + (W / 2) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#92400E">' + esc(v.caption) + '</text>';
    }
    svg += '</svg>';
    return '<div class="g1-box">' + svg + '</div>';
  }

  MathBank.visuals.register('split-color-bar', renderSplitColorBar);
  MathBank.visuals.register('calc-machine', renderCalcMachine);
  MathBank.visuals.register('expr-color-grid', renderExprColorGrid);
  MathBank.visuals.register('ladybug-math', renderLadybugMath);
})(window);
