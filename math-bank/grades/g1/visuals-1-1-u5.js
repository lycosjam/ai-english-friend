/* =========================================================
   grades/g1/visuals-1-1-u5.js · 1학년 1학기 5단원 [50까지의 수] 확장 SVG 도판 플러그인 (4종)
   - 기존 visuals-g1.js 및 선행 단원 확장 도판 무수정 유지
   - 등록 도판 4종:
     1) ten-strip-color    : 10칸 두 색칠 가르기(split10) · 50칸(10×5) 격자 색칠 세기(grid50)
     2) locker-grid-50     : 5칸 세로 보관함 번호표(익 78① 원형 · 모바일/PDF 공용)
     3) compare-fork-maze  : 2단 갈림길 수 비교 길 찾기(익 81③ 원형 · 정답 노출 0%)
     4) compare-flow-board : 4수 크기 비교 화살표 놀이판(교 135 원형 · 2단/3단 지원)
   - 인앱(340px)·산던전(304px)·A4 PDF(336px/688px) 겹침·잘림 0 기준
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  if (MathBank._visuals11U5Loaded) return;
  if (!MathBank.visuals || typeof MathBank.visuals.register !== 'function') return;
  MathBank._visuals11U5Loaded = true;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function num(n) {
    return Math.round(Number(n || 0) * 10) / 10;
  }

  function isBlankTok(s) {
    const t = String(s == null ? '' : s).trim();
    return t === '' || t === '?' || t === '□' || t === '★' || t === '㉠' || t === '㉡' || t === '㉢';
  }

  /* ---------------------------------------------------------
     1. ten-strip-color · 10칸 두 색칠 가르기 & 50칸 격자 세기
     props:
       - mode: 'split10' | 'grid50'
       - split10: { a: 0..10, b?: 0..10, blank?: boolean, colorA?, colorB?, caption? }
       - grid50:  { filled: 1..50, color?, caption? }
     --------------------------------------------------------- */
  function renderTenStripColor(v) {
    const mode = (v && v.mode) || 'split10';
    const hasCap = !!(v && v.caption);

    if (mode === 'grid50') {
      const filled = Math.max(0, Math.min(50, Number(v && v.filled) || 0));
      const fillCol = (v && v.color) || '#60A5FA';
      const strokeCol = (v && v.stroke) || '#1D4ED8';
      const W = 292;
      const cell = 24;
      const x0 = 26;
      const y0 = 10;
      const gridH = 5 * cell;
      const H = y0 + gridH + (hasCap ? 26 : 10);

      let svg = '<svg class="g1-svg g1-ten-strip-50" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="50칸 격자 그림">';
      svg += '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>';

      let idx = 0;
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 10; c++) {
          const x = x0 + c * cell;
          const y = y0 + r * cell;
          const isOn = idx < filled;
          svg += '<rect x="' + x + '" y="' + y + '" width="' + cell + '" height="' + cell + '" fill="' + (isOn ? fillCol : '#FFFFFF') + '" stroke="' + (isOn ? strokeCol : '#94A3B8') + '" stroke-width="1.4"/>';
          idx++;
        }
      }
      // 5칸 세로 기준선 강조
      svg += '<line x1="' + (x0 + 5 * cell) + '" y1="' + y0 + '" x2="' + (x0 + 5 * cell) + '" y2="' + (y0 + gridH) + '" stroke="#334155" stroke-width="2.2"/>';
      // 외곽선
      svg += '<rect x="' + x0 + '" y="' + y0 + '" width="' + (10 * cell) + '" height="' + gridH + '" fill="none" stroke="#334155" stroke-width="2.2"/>';

      if (hasCap) {
        svg += '<text x="' + num(W / 2) + '" y="' + (H - 9) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#475569">' + esc(v.caption) + '</text>';
      }
      svg += '</svg>';
      return '<div class="g1-box">' + svg + '</div>';
    }

    // mode === 'split10'
    const isBlank = !!(v && v.blank);
    const a = isBlank ? 0 : Math.max(0, Math.min(10, Number(v && v.a) || 0));
    const b = isBlank ? 0 : Math.max(0, Math.min(10 - a, v && v.b != null ? Number(v.b) : (10 - a)));
    const colA = (v && v.colorA) || '#60A5FA';
    const colB = (v && v.colorB) || '#FBBF24';
    const W = 292;
    const cell = 26;
    const x0 = 16;
    const y0 = 14;
    const H = hasCap ? 74 : 56;

    let svg = '<svg class="g1-svg g1-ten-strip" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="10칸 띠 그림">';
    svg += '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>';

    for (let i = 0; i < 10; i++) {
      const x = x0 + i * cell;
      let fill = '#FFFFFF';
      if (!isBlank) {
        if (i < a) fill = colA;
        else if (i < a + b) fill = colB;
      }
      svg += '<rect x="' + x + '" y="' + y0 + '" width="' + cell + '" height="28" fill="' + fill + '" stroke="#475569" stroke-width="1.6"/>';
    }
    svg += '<line x1="' + (x0 + 5 * cell) + '" y1="' + y0 + '" x2="' + (x0 + 5 * cell) + '" y2="' + (y0 + 28) + '" stroke="#0F172A" stroke-width="2.4"/>';
    svg += '<rect x="' + x0 + '" y="' + y0 + '" width="' + (10 * cell) + '" height="28" fill="none" stroke="#0F172A" stroke-width="2"/>';

    if (hasCap) {
      svg += '<text x="' + num(W / 2) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#475569">' + esc(v.caption) + '</text>';
    }
    svg += '</svg>';
    return '<div class="g1-box">' + svg + '</div>';
  }

  /* ---------------------------------------------------------
     2. locker-grid-50 · 5칸 세로 보관함 번호표 (익 78① 원형)
     props: {
       cols?: 5..8 (기본 6),
       startCol?: 0..5 (0이면 1~5부터, 4면 21~25부터),
       blanks?: number[],
       markMap?: { [num]: string } (빈칸에 '㉠', '★' 등 기호 표시),
       highlights?: number[],
       pdfBlank?: boolean,
       title?: string,
       caption?: string
     }
     --------------------------------------------------------- */
  function renderLockerGrid50(v) {
    const cols = Math.max(4, Math.min(8, Number(v && v.cols) || 6));
    const startCol = Math.max(0, Math.min(10 - cols, Number(v && v.startCol) || 0));
    const blankSet = {};
    ((v && v.blanks) || []).forEach(function (n) { blankSet[Number(n)] = true; });
    const hlSet = {};
    ((v && v.highlights) || []).forEach(function (n) { hlSet[Number(n)] = true; });
    const markMap = (v && v.markMap) || {};
    const pdfBlank = !!(v && v.pdfBlank);
    const hasTitle = !!(v && v.title);
    const hasCap = !!(v && v.caption);

    const W = 294;
    const cellW = Math.min(44, Math.floor((W - 24) / cols));
    const cellH = 26;
    const gridW = cols * cellW;
    const x0 = Math.floor((W - gridW) / 2);
    const y0 = hasTitle ? 30 : 12;
    const gridH = 5 * cellH;
    const H = y0 + gridH + (hasCap ? 26 : 12);

    let svg = '<svg class="g1-svg g1-locker-50" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="보관함 번호표">';
    svg += '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.6"/>';

    if (hasTitle) {
      svg += '<text x="' + num(W / 2) + '" y="21" text-anchor="middle" font-size="12" font-weight="900" fill="#1E3A8A">' + esc(v.title) + '</text>';
    }

    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < 5; r++) {
        const val = (startCol + c) * 5 + r + 1;
        const x = x0 + c * cellW;
        const y = y0 + r * cellH;
        const isBlank = !!blankSet[val];
        const isHl = !!hlSet[val];
        const mark = markMap[val] || markMap[String(val)] || '';

        let bg = '#FFFFFF';
        let bd = '#94A3B8';
        let dash = '';
        if (isBlank) {
          bg = '#EFF6FF';
          bd = '#2563EB';
          dash = ' stroke-dasharray="3.5 2.5"';
        } else if (isHl) {
          bg = '#FEF3C7';
          bd = '#D97706';
        }

        svg += '<rect x="' + (x + 1.5) + '" y="' + (y + 1.5) + '" width="' + (cellW - 3) + '" height="' + (cellH - 3) + '" rx="5" fill="' + bg + '" stroke="' + bd + '" stroke-width="' + (isBlank || isHl ? '1.9' : '1.3') + '"' + dash + '/>';

        let txt = String(val);
        let txCol = isHl ? '#92400E' : '#0F172A';
        if (isBlank) {
          txt = mark ? String(mark) : (pdfBlank ? '' : '?');
          txCol = '#1D4ED8';
        }
        if (txt) {
          svg += '<text x="' + num(x + cellW / 2) + '" y="' + num(y + cellH / 2 + 4.8) + '" text-anchor="middle" font-size="13" font-weight="900" fill="' + txCol + '">' + esc(txt) + '</text>';
        }
      }
    }

    if (hasCap) {
      svg += '<text x="' + num(W / 2) + '" y="' + (H - 9) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#475569">' + esc(v.caption) + '</text>';
    }
    svg += '</svg>';
    return '<div class="g1-box">' + svg + '</div>';
  }

  /* ---------------------------------------------------------
     3. compare-fork-maze · 더 큰/작은 수 따라 갈림길 찾기 (익 81③ 원형)
     props: {
       rule?: 'bigger' | 'smaller',
       s1: [n0, n1],
       s2: [n0, n1, n2, n3],
       goals?: ['가', '나', '다', '라'],
       caption?: string
     }
     --------------------------------------------------------- */
  function renderCompareForkMaze(v) {
    const rule = (v && v.rule === 'smaller') ? 'smaller' : 'bigger';
    const s1 = (v && Array.isArray(v.s1) && v.s1.length === 2) ? v.s1 : [31, 44];
    const s2 = (v && Array.isArray(v.s2) && v.s2.length === 4) ? v.s2 : [13, 14, 41, 29];
    const goals = (v && Array.isArray(v.goals) && v.goals.length === 4) ? v.goals : ['가', '나', '다', '라'];
    const hasCap = !!(v && v.caption);

    const W = 294;
    const H = hasCap ? 202 : 182;

    const sx = 147, sy = 38;
    const l1x = [82, 212], l1y = 78;
    const l2x = [42, 112, 182, 252], l2y = 124;
    const gy = 162;

    let svg = '<svg class="g1-svg g1-fork-maze" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="수 크기 비교 갈림길">';
    svg += '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.6"/>';

    // 상단 규칙 배지
    const ruleTxt = rule === 'bigger' ? '더 큰 수 따라가기' : '더 작은 수 따라가기';
    const badgeBg = rule === 'bigger' ? '#DBEAFE' : '#FCE7F3';
    const badgeBd = rule === 'bigger' ? '#2563EB' : '#DB2777';
    const badgeTx = rule === 'bigger' ? '#1E40AF' : '#9D174D';
    svg += '<rect x="77" y="10" width="140" height="20" rx="10" fill="' + badgeBg + '" stroke="' + badgeBd + '" stroke-width="1.4"/>';
    svg += '<text x="147" y="24" text-anchor="middle" font-size="11" font-weight="900" fill="' + badgeTx + '">' + esc(ruleTxt) + '</text>';

    // 경로선 (정답 노출 0%: 모든 분기 동일 스타일)
    svg += '<line x1="' + sx + '" y1="' + sy + '" x2="' + l1x[0] + '" y2="' + l1y + '" stroke="#94A3B8" stroke-width="2.4"/>';
    svg += '<line x1="' + sx + '" y1="' + sy + '" x2="' + l1x[1] + '" y2="' + l1y + '" stroke="#94A3B8" stroke-width="2.4"/>';
    svg += '<line x1="' + l1x[0] + '" y1="' + l1y + '" x2="' + l2x[0] + '" y2="' + l2y + '" stroke="#94A3B8" stroke-width="2.4"/>';
    svg += '<line x1="' + l1x[0] + '" y1="' + l1y + '" x2="' + l2x[1] + '" y2="' + l2y + '" stroke="#94A3B8" stroke-width="2.4"/>';
    svg += '<line x1="' + l1x[1] + '" y1="' + l1y + '" x2="' + l2x[2] + '" y2="' + l2y + '" stroke="#94A3B8" stroke-width="2.4"/>';
    svg += '<line x1="' + l1x[1] + '" y1="' + l1y + '" x2="' + l2x[3] + '" y2="' + l2y + '" stroke="#94A3B8" stroke-width="2.4"/>';
    for (let i = 0; i < 4; i++) {
      svg += '<line x1="' + l2x[i] + '" y1="' + l2y + '" x2="' + l2x[i] + '" y2="' + (gy - 13) + '" stroke="#94A3B8" stroke-width="2.2" stroke-dasharray="3 2.5"/>';
    }

    // 출발점
    svg += '<rect x="' + (sx - 24) + '" y="' + (sy - 9) + '" width="48" height="19" rx="9" fill="#FEF3C7" stroke="#D97706" stroke-width="1.6"/>';
    svg += '<text x="' + sx + '" y="' + (sy + 4.5) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#92400E">출발</text>';

    // 1단 노드
    for (let i = 0; i < 2; i++) {
      svg += '<circle cx="' + l1x[i] + '" cy="' + l1y + '" r="17" fill="#FFFFFF" stroke="#3B82F6" stroke-width="2.2"/>';
      svg += '<text x="' + l1x[i] + '" y="' + (l1y + 5) + '" text-anchor="middle" font-size="14" font-weight="900" fill="#0F172A">' + esc(s1[i]) + '</text>';
    }

    // 2단 노드
    for (let i = 0; i < 4; i++) {
      svg += '<circle cx="' + l2x[i] + '" cy="' + l2y + '" r="16" fill="#FFFFFF" stroke="#0EA5E9" stroke-width="2"/>';
      svg += '<text x="' + l2x[i] + '" y="' + (l2y + 5) + '" text-anchor="middle" font-size="13.5" font-weight="900" fill="#0F172A">' + esc(s2[i]) + '</text>';
    }

    // 도착지 4곳
    for (let i = 0; i < 4; i++) {
      svg += '<rect x="' + (l2x[i] - 18) + '" y="' + (gy - 12) + '" width="36" height="24" rx="7" fill="#ECFDF5" stroke="#059669" stroke-width="1.8"/>';
      svg += '<text x="' + l2x[i] + '" y="' + (gy + 4.5) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#065F46">' + esc(goals[i]) + '</text>';
    }

    if (hasCap) {
      svg += '<text x="' + num(W / 2) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#475569">' + esc(v.caption) + '</text>';
    }
    svg += '</svg>';
    return '<div class="g1-box">' + svg + '</div>';
  }

  /* ---------------------------------------------------------
     4. compare-flow-board · 4수 크기 비교 화살표 놀이판 (교 135 원형)
     props: {
       top: [a, b, c, d],        // 1행 4수 (또는 1단계 2수 모드: length === 2)
       mid?: [m0, m1, m2, m3],   // 2행 4수 (생략 시 1단계만 표시)
       bot?: [b0, b1, b2, b3],   // 3행 4수 (mid 있을 때)
       caption?: string
     }
     규칙:
       - 1행→2행: (0,1) 비교 → 왼쪽 더 큰 수, 오른쪽 더 작은 수 / (2,3) 비교 → 왼쪽 더 큰 수, 오른쪽 더 작은 수
       - 2행→3행: 0번 그대로, (1,2) 비교 → 왼쪽 더 큰 수, 오른쪽 더 작은 수, 3번 그대로
     --------------------------------------------------------- */
  function renderCompareFlowBoard(v) {
    const top = (v && Array.isArray(v.top)) ? v.top : [28, 35, 19, 42];
    const hasBot = !!(v && Array.isArray(v.bot) && v.bot.length === 4);
    const mid = (v && Array.isArray(v.mid) && v.mid.length === 4) ? v.mid : null;
    const hasCap = !!(v && v.caption);

    const W = 296;
    const xs = [40, 112, 184, 256];
    const bw = 48, bh = 28;

    function drawBox(cx, cy, val, tone) {
      const s = val == null ? '?' : String(val);
      const blank = isBlankTok(s);
      let bg = '#FFFFFF', bd = '#475569', tx = '#0F172A', dash = '';
      if (blank) {
        bg = '#FEF3C7'; bd = '#D97706'; tx = '#B45309'; dash = ' stroke-dasharray="4 2.5"';
      } else if (tone === 'top') {
        bg = '#EFF6FF'; bd = '#2563EB'; tx = '#1E3A8A';
      } else if (tone === 'bot') {
        bg = '#ECFDF5'; bd = '#059669'; tx = '#065F46';
      }
      return (
        '<rect x="' + num(cx - bw / 2) + '" y="' + num(cy - bh / 2) + '" width="' + bw + '" height="' + bh + '" rx="7" fill="' + bg + '" stroke="' + bd + '" stroke-width="1.9"' + dash + '/>' +
        '<text x="' + num(cx) + '" y="' + num(cy + 5.2) + '" text-anchor="middle" font-size="14" font-weight="900" fill="' + tx + '">' + esc(s) + '</text>'
      );
    }

    function drawCompareGate(cx1, cx2, yTop, yBot) {
      const mx = (cx1 + cx2) / 2;
      const my = (yTop + yBot) / 2;
      let g = '';
      g += '<line x1="' + num(cx1) + '" y1="' + num(yTop) + '" x2="' + num(mx) + '" y2="' + num(my - 4) + '" stroke="#64748B" stroke-width="1.8"/>';
      g += '<line x1="' + num(cx2) + '" y1="' + num(yTop) + '" x2="' + num(mx) + '" y2="' + num(my - 4) + '" stroke="#64748B" stroke-width="1.8"/>';
      g += '<line x1="' + num(mx) + '" y1="' + num(my + 4) + '" x2="' + num(cx1) + '" y2="' + num(yBot) + '" stroke="#2563EB" stroke-width="1.8"/>';
      g += '<line x1="' + num(mx) + '" y1="' + num(my + 4) + '" x2="' + num(cx2) + '" y2="' + num(yBot) + '" stroke="#DB2777" stroke-width="1.8"/>';
      // 작은 화살표 머리
      g += '<polygon points="' + num(cx1) + ',' + num(yBot + 1) + ' ' + num(cx1 - 4) + ',' + num(yBot - 6) + ' ' + num(cx1 + 4) + ',' + num(yBot - 6) + '" fill="#2563EB"/>';
      g += '<polygon points="' + num(cx2) + ',' + num(yBot + 1) + ' ' + num(cx2 - 4) + ',' + num(yBot - 6) + ' ' + num(cx2 + 4) + ',' + num(yBot - 6) + '" fill="#DB2777"/>';
      // 라벨: 왼쪽 큰 수, 오른쪽 작은 수
      g += '<rect x="' + num(mx - 31) + '" y="' + num(my - 9) + '" width="28" height="16" rx="5" fill="#DBEAFE" stroke="#2563EB" stroke-width="1.1"/>';
      g += '<text x="' + num(mx - 17) + '" y="' + num(my + 2.8) + '" text-anchor="middle" font-size="9.5" font-weight="900" fill="#1E40AF">큰 수</text>';
      g += '<rect x="' + num(mx + 3) + '" y="' + num(my - 9) + '" width="32" height="16" rx="5" fill="#FCE7F3" stroke="#DB2777" stroke-width="1.1"/>';
      g += '<text x="' + num(mx + 19) + '" y="' + num(my + 2.8) + '" text-anchor="middle" font-size="9.5" font-weight="900" fill="#9D174D">작은수</text>';
      return g;
    }

    function drawStraight(cx, yTop, yBot) {
      const my = (yTop + yBot) / 2;
      let g = '<line x1="' + num(cx) + '" y1="' + num(yTop) + '" x2="' + num(cx) + '" y2="' + num(yBot) + '" stroke="#059669" stroke-width="1.8"/>';
      g += '<polygon points="' + num(cx) + ',' + num(yBot + 1) + ' ' + num(cx - 4) + ',' + num(yBot - 6) + ' ' + num(cx + 4) + ',' + num(yBot - 6) + '" fill="#059669"/>';
      g += '<rect x="' + num(cx - 19) + '" y="' + num(my - 8) + '" width="38" height="16" rx="5" fill="#DCFCE7" stroke="#059669" stroke-width="1.1"/>';
      g += '<text x="' + num(cx) + '" y="' + num(my + 3) + '" text-anchor="middle" font-size="9.5" font-weight="900" fill="#065F46">그대로</text>';
      return g;
    }

    // 2단(1단계만) vs 3단(전체 놀이판)
    const isFull = hasBot && mid;
    const y1 = 26;
    const y2 = 98;
    const y3 = 170;
    const H = (isFull ? 196 : 126) + (hasCap ? 20 : 0);

    let svg = '<svg class="g1-svg g1-flow-board" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="수 크기 비교 화살표 놀이판">';
    svg += '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.6"/>';

    if (top.length === 2) {
      const x2s = [92, 204];
      svg += drawCompareGate(x2s[0], x2s[1], y1 + bh / 2 + 1, y2 - bh / 2 - 2);
      svg += drawBox(x2s[0], y1, top[0], 'top');
      svg += drawBox(x2s[1], y1, top[1], 'top');
      const m2 = (v && Array.isArray(v.mid) && v.mid.length === 2) ? v.mid : ['?', '?'];
      svg += drawBox(x2s[0], y2, m2[0], 'bot');
      svg += drawBox(x2s[1], y2, m2[1], 'bot');
    } else {
      // 1행→2행 게이트 2개
      svg += drawCompareGate(xs[0], xs[1], y1 + bh / 2 + 1, y2 - bh / 2 - 2);
      svg += drawCompareGate(xs[2], xs[3], y1 + bh / 2 + 1, y2 - bh / 2 - 2);
      if (isFull) {
        svg += drawStraight(xs[0], y2 + bh / 2 + 1, y3 - bh / 2 - 2);
        svg += drawCompareGate(xs[1], xs[2], y2 + bh / 2 + 1, y3 - bh / 2 - 2);
        svg += drawStraight(xs[3], y2 + bh / 2 + 1, y3 - bh / 2 - 2);
      }
      for (let i = 0; i < 4; i++) {
        svg += drawBox(xs[i], y1, top[i], 'top');
        svg += drawBox(xs[i], y2, mid ? mid[i] : '?', isFull ? 'mid' : 'bot');
        if (isFull) svg += drawBox(xs[i], y3, v.bot[i], 'bot');
      }
    }

    if (hasCap) {
      svg += '<text x="' + num(W / 2) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#475569">' + esc(v.caption) + '</text>';
    }
    svg += '</svg>';
    return '<div class="g1-box">' + svg + '</div>';
  }

  MathBank.visuals.register('ten-strip-color', renderTenStripColor);
  MathBank.visuals.register('locker-grid-50', renderLockerGrid50);
  MathBank.visuals.register('compare-fork-maze', renderCompareForkMaze);
  MathBank.visuals.register('compare-flow-board', renderCompareFlowBoard);
})(window);
