/* =========================================================
   js/core/visuals-mul.js · 초등 1~3학년 곱셈·곱셈구구·묶어 세기 확장 도판 플러그인
   - visuals.js / visuals-var.js 무수정 확장 (파일 비대화 방지)
   - 중복 로드 가드 포함: index.html 및 grades/manifest.json 동시 안전
   - 도판 5종 (2-1 100% 하위 호환 + 2-2 곱셈구구 확장):
     1) mul-grid-array     : 행×열 배열(묶음 없음·가로/세로 묶음선·splitAtRow/splitAtCol 분할선) & 배수 칸 색칠 판
     2) mul-unequal-groups : 접시·바구니별 개수가 다른 묶음 그림 (곱셈 불가 판별 · 고르게 옮기기)
     3) mul-bar-ratio      : 색 막대 눈금 분할 배수 비교 도판 (교147③ · 익85⑤)
     4) mul-block-shape    : 연결 모형 2차원 격자(빈칸 차감·ㄱ자·계단형 두/세 묶음 분할 · 교57③·59⑤·익37④)
     5) mul-circle-pattern : 0~9 곱셈구구 원판 일의 자리 무늬 (교60~61쪽 · PDF 빈 원판 포함)
     6) mul-score-target   : 과녁·원판 돌리기 점수판 (교53③ · 익33④⑤)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  if (MathBank._visualsMulLoaded) return;
  if (!MathBank.visuals || typeof MathBank.visuals.register !== 'function') return;
  MathBank._visualsMulLoaded = true;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function num(v) {
    return Number(v || 0).toFixed(1);
  }

  function drawItemIcon(cx, cy, kind, r) {
    const rad = r || 10;
    if (kind === 'apple') {
      return (
        '<circle cx="' + num(cx) + '" cy="' + num(cy + 1) + '" r="' + num(rad) + '" fill="#FCA5A5" stroke="#DC2626" stroke-width="1.6"/>' +
        '<path d="M ' + num(cx) + ' ' + num(cy - rad + 2) + ' Q ' + num(cx + 3) + ' ' + num(cy - rad - 4) + ' ' + num(cx + 6) + ' ' + num(cy - rad - 2) + '" fill="none" stroke="#16A34A" stroke-width="1.8" stroke-linecap="round"/>'
      );
    }
    if (kind === 'cookie') {
      return (
        '<circle cx="' + num(cx) + '" cy="' + num(cy) + '" r="' + num(rad) + '" fill="#FDE68A" stroke="#B45309" stroke-width="1.6"/>' +
        '<circle cx="' + num(cx - 3.5) + '" cy="' + num(cy - 2.5) + '" r="1.4" fill="#92400E"/>' +
        '<circle cx="' + num(cx + 3.5) + '" cy="' + num(cy - 1.5) + '" r="1.4" fill="#92400E"/>' +
        '<circle cx="' + num(cx) + '" cy="' + num(cy + 3.5) + '" r="1.4" fill="#92400E"/>'
      );
    }
    if (kind === 'candy') {
      return (
        '<polygon points="' + num(cx - rad - 3) + ',' + num(cy - 4) + ' ' + num(cx - rad + 3) + ',' + num(cy) + ' ' + num(cx - rad - 3) + ',' + num(cy + 4) + '" fill="#F9A8D4" stroke="#DB2777" stroke-width="1.2"/>' +
        '<polygon points="' + num(cx + rad + 3) + ',' + num(cy - 4) + ' ' + num(cx + rad - 3) + ',' + num(cy) + ' ' + num(cx + rad + 3) + ',' + num(cy + 4) + '" fill="#F9A8D4" stroke="#DB2777" stroke-width="1.2"/>' +
        '<circle cx="' + num(cx) + '" cy="' + num(cy) + '" r="' + num(rad * 0.78) + '" fill="#FBCFE8" stroke="#DB2777" stroke-width="1.5"/>'
      );
    }
    if (kind === 'egg') {
      return '<ellipse cx="' + num(cx) + '" cy="' + num(cy) + '" rx="' + num(rad * 0.8) + '" ry="' + num(rad * 1.05) + '" fill="#FEF3C7" stroke="#D97706" stroke-width="1.6"/>';
    }
    if (kind === 'pencil') {
      return (
        '<rect x="' + num(cx - 3.5) + '" y="' + num(cy - rad) + '" width="7" height="' + num(rad * 1.65) + '" rx="1.5" fill="#93C5FD" stroke="#1D4ED8" stroke-width="1.4"/>' +
        '<polygon points="' + num(cx - 3.5) + ',' + num(cy + rad * 0.65) + ' ' + num(cx + 3.5) + ',' + num(cy + rad * 0.65) + ' ' + num(cx) + ',' + num(cy + rad * 1.15) + '" fill="#FDE68A" stroke="#92400E" stroke-width="1.2"/>'
      );
    }
    if (kind === 'star') {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const ang = (Math.PI / 5) * i - Math.PI / 2;
        const rr = i % 2 === 0 ? rad : rad * 0.45;
        pts.push(num(cx + Math.cos(ang) * rr) + ',' + num(cy + Math.sin(ang) * rr));
      }
      return '<polygon points="' + pts.join(' ') + '" fill="#FDE047" stroke="#CA8A04" stroke-width="1.4" stroke-linejoin="round"/>';
    }
    if (kind === 'block') {
      return '<rect x="' + num(cx - rad * 0.85) + '" y="' + num(cy - rad * 0.85) + '" width="' + num(rad * 1.7) + '" height="' + num(rad * 1.7) + '" rx="3.5" fill="#A7F3D0" stroke="#059669" stroke-width="1.6"/>';
    }
    if (kind === 'dot-blank') {
      return '<circle cx="' + num(cx) + '" cy="' + num(cy) + '" r="' + num(rad * 0.78) + '" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="3 2"/>';
    }
    return '<circle cx="' + num(cx) + '" cy="' + num(cy) + '" r="' + num(rad * 0.88) + '" fill="#93C5FD" stroke="#2563EB" stroke-width="1.6"/>';
  }

  /* ---------------------------------------------------------
     1. mul-grid-array · 행×열 배열 & 분배 분할선 & 배수 색칠 판
     --------------------------------------------------------- */
  function renderMulGridArray(v) {
    const mode = v.mode || 'grid';

    if (mode === 'color-grid') {
      const refCols = Math.max(2, Math.min(6, Number(v.refCols || 4)));
      const refRows = Math.max(1, Math.min(4, Number(v.refRows || 1)));
      const refFilled = Math.max(1, Number(v.refFilled || 4));
      const targetCols = Math.max(2, Math.min(8, Number(v.targetCols || 6)));
      const targetRows = Math.max(2, Math.min(5, Number(v.targetRows || 3)));
      const cell = 24;
      const refW = refCols * cell;
      const refH = refRows * cell;
      const tgtW = targetCols * cell;
      const tgtH = targetRows * cell;
      const padX = 16;
      const gap = 34;
      const topY = 30;
      const maxH = Math.max(refH, tgtH);
      const W = padX * 2 + refW + gap + tgtW;
      const H = topY + maxH + 18;

      let svg = '<svg class="vis-svg" style="max-width:' + Math.min(460, W) + 'px;" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="배수만큼 칸 색칠하기 판">';
      const rx0 = padX;
      const ry0 = topY + (maxH - refH) / 2;
      svg += '<text x="' + num(rx0 + refW / 2) + '" y="19" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1D4ED8">' + esc(v.refLabel || ('기준 (' + refFilled + '칸)')) + '</text>';
      let filledCnt = 0;
      for (let r = 0; r < refRows; r++) {
        for (let c = 0; c < refCols; c++) {
          const isFill = filledCnt < refFilled;
          filledCnt++;
          svg += '<rect x="' + num(rx0 + c * cell) + '" y="' + num(ry0 + r * cell) + '" width="' + cell + '" height="' + cell + '" fill="' + (isFill ? '#93C5FD' : '#FFFFFF') + '" stroke="#2563EB" stroke-width="1.5"/>';
        }
      }

      const ax = rx0 + refW + gap / 2;
      svg += '<text x="' + num(ax) + '" y="' + num(topY + maxH / 2 + 5) + '" text-anchor="middle" font-size="16" font-weight="900" fill="#D97706">➜</text>';

      const tx0 = rx0 + refW + gap;
      const ty0 = topY + (maxH - tgtH) / 2;
      svg += '<text x="' + num(tx0 + tgtW / 2) + '" y="19" text-anchor="middle" font-size="11.5" font-weight="900" fill="#BE185D">' + esc(v.targetLabel || '여기에 색칠하기') + '</text>';
      for (let r = 0; r < targetRows; r++) {
        for (let c = 0; c < targetCols; c++) {
          svg += '<rect x="' + num(tx0 + c * cell) + '" y="' + num(ty0 + r * cell) + '" width="' + cell + '" height="' + cell + '" fill="#FFFFFF" stroke="#64748B" stroke-width="1.4"/>';
        }
      }
      svg += '</svg>';
      return '<div class="vis-box vis-center">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
    }

    // mode === 'grid' (행×열 배열, optional groupBy: 'row' | 'col' | 'none', optional splitAtRow / splitAtCol)
    const rows = Math.max(1, Math.min(8, Number(v.rows || 3)));
    const cols = Math.max(1, Math.min(9, Number(v.cols || 4)));
    const kind = v.kind || 'cookie';
    const groupBy = v.groupBy || 'none';
    const splitAtRow = v.splitAtRow != null ? Math.max(1, Math.min(rows - 1, Number(v.splitAtRow))) : 0;
    const splitAtCol = v.splitAtCol != null ? Math.max(1, Math.min(cols - 1, Number(v.splitAtCol))) : 0;
    const hasSplitLabels = !!(v.splitLabelA || v.splitLabelB);
    const cellW = cols >= 8 ? 30 : (cols >= 7 ? 32 : 35);
    const cellH = rows >= 7 ? 24 : (rows >= 5 ? 28 : 32);
    const padX = (splitAtRow && hasSplitLabels) ? 46 : 20;
    const topY = v.title ? 24 : 10;
    const botPad = (splitAtCol && hasSplitLabels) ? 24 : 12;
    const gridW = cols * cellW;
    const gridH = rows * cellH;
    const W = Math.max(190, gridW + padX * 2);
    const H = topY + gridH + botPad;
    const startX = (W - gridW) / 2;
    const iconR = Math.min(10, Math.min(cellW, cellH) * 0.31);

    let svg = '<svg class="vis-svg" style="max-width:' + Math.min(430, W) + 'px;" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="배열 그림">';
    svg += '<rect x="3" y="3" width="' + (W - 6) + '" height="' + (H - 6) + '" rx="12" fill="#FAFCFF" stroke="#CBD5E1" stroke-width="1.4"/>';
    if (v.title) {
      svg += '<text x="' + num(W / 2) + '" y="17" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1E293B">' + esc(v.title) + '</text>';
    }

    if (splitAtRow > 0) {
      const hA = splitAtRow * cellH;
      const hB = (rows - splitAtRow) * cellH;
      svg += '<rect x="' + num(startX - 4) + '" y="' + num(topY - 2) + '" width="' + num(gridW + 8) + '" height="' + num(hA) + '" rx="8" fill="#DBEAFE" fill-opacity="0.58" stroke="#2563EB" stroke-width="1.6"/>';
      svg += '<rect x="' + num(startX - 4) + '" y="' + num(topY + hA + 2) + '" width="' + num(gridW + 8) + '" height="' + num(hB) + '" rx="8" fill="#FFEDD5" fill-opacity="0.65" stroke="#EA580C" stroke-width="1.6"/>';
      if (v.splitLabelA) {
        svg += '<text x="' + num(startX + gridW + 8) + '" y="' + num(topY + hA / 2 + 3.5) + '" text-anchor="start" font-size="10.5" font-weight="900" fill="#1D4ED8">' + esc(v.splitLabelA) + '</text>';
      }
      if (v.splitLabelB) {
        svg += '<text x="' + num(startX + gridW + 8) + '" y="' + num(topY + hA + hB / 2 + 5.5) + '" text-anchor="start" font-size="10.5" font-weight="900" fill="#C2410C">' + esc(v.splitLabelB) + '</text>';
      }
    } else if (splitAtCol > 0) {
      const wA = splitAtCol * cellW;
      const wB = (cols - splitAtCol) * cellW;
      svg += '<rect x="' + num(startX - 2) + '" y="' + num(topY - 3) + '" width="' + num(wA) + '" height="' + num(gridH + 6) + '" rx="8" fill="#DBEAFE" fill-opacity="0.58" stroke="#2563EB" stroke-width="1.6"/>';
      svg += '<rect x="' + num(startX + wA + 2) + '" y="' + num(topY - 3) + '" width="' + num(wB) + '" height="' + num(gridH + 6) + '" rx="8" fill="#FFEDD5" fill-opacity="0.65" stroke="#EA580C" stroke-width="1.6"/>';
      if (v.splitLabelA) {
        svg += '<text x="' + num(startX + wA / 2) + '" y="' + num(topY + gridH + 16) + '" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1D4ED8">' + esc(v.splitLabelA) + '</text>';
      }
      if (v.splitLabelB) {
        svg += '<text x="' + num(startX + wA + wB / 2) + '" y="' + num(topY + gridH + 16) + '" text-anchor="middle" font-size="10.5" font-weight="900" fill="#C2410C">' + esc(v.splitLabelB) + '</text>';
      }
    } else if (groupBy === 'row') {
      for (let r = 0; r < rows; r++) {
        svg += '<rect x="' + num(startX - 4) + '" y="' + num(topY + r * cellH + 2) + '" width="' + num(gridW + 8) + '" height="' + num(cellH - 4) + '" rx="9" fill="#EFF6FF" fill-opacity="0.7" stroke="#3B82F6" stroke-width="1.5" stroke-dasharray="4 3"/>';
      }
    } else if (groupBy === 'col') {
      for (let c = 0; c < cols; c++) {
        svg += '<rect x="' + num(startX + c * cellW + 2) + '" y="' + num(topY - 2) + '" width="' + num(cellW - 4) + '" height="' + num(gridH + 4) + '" rx="9" fill="#FDF2F8" fill-opacity="0.7" stroke="#EC4899" stroke-width="1.5" stroke-dasharray="4 3"/>';
      }
    }

    const emptyAfter = v.blankCells || {};
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = startX + c * cellW + cellW / 2;
        const cy = topY + r * cellH + cellH / 2;
        const key = r + ',' + c;
        const cellKind = emptyAfter[key] ? 'dot-blank' : kind;
        svg += drawItemIcon(cx, cy, cellKind, iconR);
      }
    }

    svg += '</svg>';
    return '<div class="vis-box vis-center">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
  }

  /* ---------------------------------------------------------
     2. mul-unequal-groups · 접시별 개수가 다른/같은 묶음 그림
     --------------------------------------------------------- */
  function renderMulUnequalGroups(v) {
    const rawGroups = Array.isArray(v.groups) ? v.groups : [3, 5, 4];
    const kind = v.kind || 'candy';
    const showCounts = !!v.showCounts;
    const groups = rawGroups.map(function (g) {
      if (typeof g === 'object' && g !== null) {
        return { label: g.label || '', count: Math.max(0, Math.min(8, Number(g.count || 0))) };
      }
      return { label: '', count: Math.max(0, Math.min(8, Number(g || 0))) };
    });
    const cnt = groups.length;
    const boxW = cnt <= 3 ? 132 : 106;
    const boxH = 88;
    const gap = 10;
    const padX = 12;
    const topY = v.title ? 26 : 8;
    const W = cnt * boxW + (cnt - 1) * gap + padX * 2;
    const H = topY + boxH + 10;

    let svg = '<svg class="vis-svg" style="max-width:' + Math.min(480, W) + 'px;" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="접시별 묶음 그림">';
    if (v.title) {
      svg += '<text x="' + num(W / 2) + '" y="18" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1E293B">' + esc(v.title) + '</text>';
    }

    groups.forEach(function (g, idx) {
      const bx = padX + idx * (boxW + gap);
      const by = topY;
      svg += '<rect x="' + num(bx) + '" y="' + num(by) + '" width="' + boxW + '" height="' + boxH + '" rx="14" fill="#FFFBEB" stroke="#F59E0B" stroke-width="1.8"/>';
      if (g.label) {
        svg += '<text x="' + num(bx + boxW / 2) + '" y="' + (by + 16) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#B45309">' + esc(g.label) + '</text>';
      }
      const n = g.count;
      const perRow = n <= 3 ? Math.max(1, n) : Math.ceil(n / 2);
      const rowCnt = n <= 3 ? 1 : 2;
      const areaTop = by + (g.label ? 22 : 12);
      const areaH = boxH - (g.label ? 22 : 12) - (showCounts ? 18 : 8);
      for (let k = 0; k < n; k++) {
        const r = Math.floor(k / perRow);
        const c = k % perRow;
        const rowItems = (r === rowCnt - 1) ? (n - r * perRow) : perRow;
        const stepX = Math.min(26, (boxW - 18) / Math.max(1, rowItems));
        const rowStartX = bx + boxW / 2 - ((rowItems - 1) * stepX) / 2;
        const cx = rowStartX + c * stepX;
        const cy = areaTop + (rowCnt === 1 ? areaH / 2 : (r === 0 ? areaH * 0.3 : areaH * 0.74));
        svg += drawItemIcon(cx, cy, kind, n >= 6 ? 8 : 9.5);
      }
      if (showCounts) {
        svg += '<text x="' + num(bx + boxW / 2) + '" y="' + (by + boxH - 6) + '" text-anchor="middle" font-size="10.5" font-weight="900" fill="#475569">' + n + '개</text>';
      }
    });

    svg += '</svg>';
    return '<div class="vis-box vis-center">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
  }

  /* ---------------------------------------------------------
     3. mul-bar-ratio · 색 막대 눈금 분할 배수 비교 도판
     --------------------------------------------------------- */
  function renderMulBarRatio(v) {
    const bars = Array.isArray(v.bars) ? v.bars : [];
    if (!bars.length) return '';
    const maxUnits = bars.reduce(function (m, b) { return Math.max(m, Number(b.units || 1)); }, 1);
    const baseUnits = Math.max(1, Number(v.baseUnits || (bars[0] && bars[0].units) || 1));
    const showUnitTicks = v.showUnitTicks !== false;
    const W = 480;
    const labelW = 86;
    const rightPad = 68;
    const trackW = W - labelW - rightPad - 12;
    const unitW = trackW / maxUnits;
    const topY = v.title ? 28 : 10;
    const rowH = 34;
    const H = topY + bars.length * rowH + 12;
    const palette = [
      { fill: '#FCA5A5', stroke: '#DC2626' },
      { fill: '#93C5FD', stroke: '#2563EB' },
      { fill: '#86EFAC', stroke: '#16A34A' },
      { fill: '#FDE047', stroke: '#CA8A04' }
    ];

    let svg = '<svg class="vis-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="색 막대 배수 비교">';
    if (v.title) {
      svg += '<text x="' + num(W / 2) + '" y="18" text-anchor="middle" font-size="12" font-weight="900" fill="#1E293B">' + esc(v.title) + '</text>';
    }

    if (showUnitTicks) {
      for (let u = baseUnits; u <= maxUnits; u += baseUnits) {
        const gx = labelW + u * unitW;
        svg += '<line x1="' + num(gx) + '" y1="' + (topY - 2) + '" x2="' + num(gx) + '" y2="' + (topY + bars.length * rowH - 4) + '" stroke="#CBD5E1" stroke-width="1.3" stroke-dasharray="3 3"/>';
      }
    }

    bars.forEach(function (b, idx) {
      const y = topY + idx * rowH;
      const pal = palette[idx % palette.length];
      const u = Math.max(1, Number(b.units || 1));
      const bw = u * unitW;
      svg += '<text x="' + (labelW - 8) + '" y="' + (y + 19) + '" text-anchor="end" font-size="11.5" font-weight="900" fill="#1E293B">' + esc(b.label || '') + '</text>';
      svg += '<rect x="' + labelW + '" y="' + (y + 4) + '" width="' + num(bw) + '" height="22" rx="5" fill="' + (b.fill || pal.fill) + '" stroke="' + (b.stroke || pal.stroke) + '" stroke-width="1.8"/>';
      if (b.showCells) {
        for (let k = 1; k < u; k++) {
          const cx = labelW + k * unitW;
          svg += '<line x1="' + num(cx) + '" y1="' + (y + 5) + '" x2="' + num(cx) + '" y2="' + (y + 25) + '" stroke="' + (b.stroke || pal.stroke) + '" stroke-width="1.2" opacity="0.65"/>';
        }
      }
      if (b.text) {
        svg += '<text x="' + num(labelW + bw + 8) + '" y="' + (y + 19) + '" text-anchor="start" font-size="11.5" font-weight="900" fill="#334155">' + esc(b.text) + '</text>';
      }
    });

    svg += '</svg>';
    return '<div class="vis-box">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
  }

  /* ---------------------------------------------------------
     4. mul-block-shape · 연결 모형 2차원 격자 (빈칸 차감·ㄱ자·계단형 묶음)
        grid 값은 0(빈칸 점선), 1(파랑 묶음), 2(주황 묶음), 3(초록 묶음), -1(아예 숨김)
     --------------------------------------------------------- */
  function renderMulBlockShape(v) {
    const grid = Array.isArray(v.grid) ? v.grid : [];
    if (!grid.length || !Array.isArray(grid[0])) return '';
    const rows = grid.length;
    const cols = grid[0].length;
    const cell = Math.min(30, Math.max(20, Math.floor(240 / Math.max(cols, rows))));
    const gap = 3;
    const gridW = cols * cell + (cols - 1) * gap;
    const gridH = rows * cell + (rows - 1) * gap;
    const legend = Array.isArray(v.legend) ? v.legend : [];
    const padX = 24;
    const topY = v.title ? 26 : 10;
    const legH = legend.length ? 26 : 0;
    const W = Math.max(220, gridW + padX * 2);
    const H = topY + gridH + legH + 14;
    const startX = (W - gridW) / 2;

    const palette = {
      1: { fill: '#93C5FD', stroke: '#1D4ED8', dot: '#2563EB' },
      2: { fill: '#FDBA74', stroke: '#C2410C', dot: '#EA580C' },
      3: { fill: '#86EFAC', stroke: '#15803D', dot: '#16A34A' }
    };

    let svg = '<svg class="vis-svg" style="max-width:' + Math.min(340, W) + 'px;" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="연결 모형 묶음 그림">';
    svg += '<rect x="3" y="3" width="' + (W - 6) + '" height="' + (H - 6) + '" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.4"/>';
    if (v.title) {
      svg += '<text x="' + num(W / 2) + '" y="18" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1E293B">' + esc(v.title) + '</text>';
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const val = Number(grid[r][c]);
        if (val < 0) continue;
        const x = startX + c * (cell + gap);
        const y = topY + r * (cell + gap);
        if (val === 0) {
          if (v.showEmptySlots) {
            svg += '<rect x="' + num(x) + '" y="' + num(y) + '" width="' + cell + '" height="' + cell + '" rx="5" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1.3" stroke-dasharray="3 2.5"/>';
          }
        } else {
          const pal = palette[val] || palette[1];
          svg += '<rect x="' + num(x) + '" y="' + num(y) + '" width="' + cell + '" height="' + cell + '" rx="5" fill="' + pal.fill + '" stroke="' + pal.stroke + '" stroke-width="1.6"/>';
          svg += '<circle cx="' + num(x + cell / 2) + '" cy="' + num(y + cell / 2) + '" r="' + num(cell * 0.17) + '" fill="#FFFFFF" fill-opacity="0.72" stroke="' + pal.dot + '" stroke-width="1"/>';
        }
      }
    }

    if (legend.length) {
      const ly = topY + gridH + 17;
      const step = (W - 24) / legend.length;
      legend.forEach(function (lg, idx) {
        const pal = palette[Number(lg.group) || (idx + 1)] || palette[1];
        const lx = 12 + idx * step + step / 2;
        svg += '<rect x="' + num(lx - 34) + '" y="' + (ly - 8) + '" width="12" height="12" rx="3" fill="' + pal.fill + '" stroke="' + pal.stroke + '" stroke-width="1.3"/>';
        svg += '<text x="' + num(lx - 18) + '" y="' + (ly + 2) + '" text-anchor="start" font-size="10.5" font-weight="800" fill="#334155">' + esc(lg.label || '') + '</text>';
      });
    }

    svg += '</svg>';
    return '<div class="vis-box vis-center">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
  }

  /* ---------------------------------------------------------
     5. mul-circle-pattern · 0~9 곱셈구구 원판 일의 자리 무늬 (교60~61쪽)
     --------------------------------------------------------- */
  function renderMulCirclePattern(v) {
    const dan = Math.max(1, Math.min(9, Number(v.dan || 2)));
    const isBlank = !!v.blank;
    const W = 250, H = 216;
    const cx = 125, cy = 122, R = 64;

    function posOf(d) {
      const ang = (Math.PI * 2 * d) / 10 - Math.PI / 2;
      return { x: cx + Math.cos(ang) * R, y: cy + Math.sin(ang) * R };
    }

    let svg = '<svg class="vis-svg" style="max-width:220px;" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="0부터 9 곱셈구구 무늬 원판">';
    svg += '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="12" fill="#FAFCFF" stroke="#CBD5E1" stroke-width="1.4"/>';
    svg += '<text x="' + cx + '" y="19" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1E293B">' + esc(v.title || (isBlank ? (dan + '단 무늬 그리기') : (dan + '단 무늬'))) + '</text>';
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.6" stroke-dasharray="4 3"/>';

    if (!isBlank) {
      const pts = [];
      let cur = 0;
      for (let step = 0; step <= 10; step++) {
        pts.push(posOf(cur));
        cur = (cur + dan) % 10;
        if (cur === 0 && step >= 1) {
          pts.push(posOf(0));
          break;
        }
      }
      const dPath = pts.map(function (p, i) { return (i === 0 ? 'M ' : 'L ') + num(p.x) + ' ' + num(p.y); }).join(' ');
      const strokeCol = v.strokeColor || '#2563EB';
      svg += '<path d="' + dPath + '" fill="' + strokeCol + '" fill-opacity="0.10" stroke="' + strokeCol + '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>';
    }

    for (let d = 0; d <= 9; d++) {
      const p = posOf(d);
      const isZero = d === 0;
      const lp = { x: cx + Math.cos((Math.PI * 2 * d) / 10 - Math.PI / 2) * (R + 16), y: cy + Math.sin((Math.PI * 2 * d) / 10 - Math.PI / 2) * (R + 16) };
      svg += '<circle cx="' + num(p.x) + '" cy="' + num(p.y) + '" r="' + (isZero ? '5.2' : '4.2') + '" fill="' + (isZero ? '#EF4444' : '#334155') + '" stroke="#FFFFFF" stroke-width="1.2"/>';
      svg += '<text x="' + num(lp.x) + '" y="' + num(lp.y + 4) + '" text-anchor="middle" font-size="12" font-weight="900" fill="' + (isZero ? '#B91C1C' : '#0F172A') + '">' + d + '</text>';
    }

    svg += '</svg>';
    return '<div class="vis-box vis-center">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
  }

  /* ---------------------------------------------------------
     6. mul-score-target · 과녁(동심원) & 원판 돌리기 점수판 (교53③ · 익33④)
     --------------------------------------------------------- */
  function renderMulScoreTarget(v) {
    const mode = v.mode === 'spinner' ? 'spinner' : 'target';
    const W = 250, H = 186;
    const cx = 125, cy = 100;

    if (mode === 'spinner') {
      const slices = Array.isArray(v.slices) ? v.slices : [
        { score: '0점', fill: '#E2E8F0', tx: '#334155' },
        { score: '3점', fill: '#DBEAFE', tx: '#1E3A8A' },
        { score: '6점', fill: '#FEF3C7', tx: '#92400E' },
        { score: '9점', fill: '#FCE7F3', tx: '#9D174D' }
      ];
      const R = 62;
      const n = Math.max(2, slices.length);
      let svg = '<svg class="vis-svg" style="max-width:210px;" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="점수 원판">';
      svg += '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="12" fill="#FAFCFF" stroke="#CBD5E1" stroke-width="1.4"/>';
      if (v.title) {
        svg += '<text x="' + cx + '" y="19" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1E293B">' + esc(v.title) + '</text>';
      }
      for (let i = 0; i < n; i++) {
        const a0 = (Math.PI * 2 * i) / n - Math.PI / 2;
        const a1 = (Math.PI * 2 * (i + 1)) / n - Math.PI / 2;
        const x0 = cx + Math.cos(a0) * R, y0 = cy + Math.sin(a0) * R;
        const x1 = cx + Math.cos(a1) * R, y1 = cy + Math.sin(a1) * R;
        const large = (a1 - a0) > Math.PI ? 1 : 0;
        const path = 'M ' + cx + ' ' + cy + ' L ' + num(x0) + ' ' + num(y0) + ' A ' + R + ' ' + R + ' 0 ' + large + ' 1 ' + num(x1) + ' ' + num(y1) + ' Z';
        svg += '<path d="' + path + '" fill="' + (slices[i].fill || '#DBEAFE') + '" stroke="#334155" stroke-width="1.7"/>';
        const am = (a0 + a1) / 2;
        const lx = cx + Math.cos(am) * (R * 0.58);
        const ly = cy + Math.sin(am) * (R * 0.58);
        svg += '<text x="' + num(lx) + '" y="' + num(ly + 4.5) + '" text-anchor="middle" font-size="13.5" font-weight="900" fill="' + (slices[i].tx || '#0F172A') + '">' + esc(slices[i].score || '') + '</text>';
      }
      svg += '<circle cx="' + cx + '" cy="' + cy + '" r="6" fill="#0F172A" stroke="#FFFFFF" stroke-width="1.6"/>';
      svg += '<polygon points="' + cx + ',' + (cy - R + 5) + ' ' + (cx - 7) + ',' + (cy - R - 10) + ' ' + (cx + 7) + ',' + (cy - R - 10) + '" fill="#DC2626"/>';
      svg += '</svg>';
      return '<div class="vis-box vis-center">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
    }

    // mode === 'target' (동심원 과녁: 바깥→안쪽 rings 배열)
    const rings = Array.isArray(v.rings) ? v.rings : [
      { label: '0점', hits: 2, fill: '#F1F5F9', tx: '#475569' },
      { label: '1점', hits: 3, fill: '#DBEAFE', tx: '#1E3A8A' },
      { label: '2점', hits: 4, fill: '#FEF08A', tx: '#854D0E' },
      { label: '3점', hits: 0, fill: '#FCA5A5', tx: '#7F1D1D' }
    ];
    const outerR = 70;
    const stepR = outerR / Math.max(1, rings.length);
    let svg = '<svg class="vis-svg" style="max-width:210px;" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="동심원 점수 과녁">';
    svg += '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="12" fill="#FAFCFF" stroke="#CBD5E1" stroke-width="1.4"/>';
    if (v.title) {
      svg += '<text x="' + cx + '" y="19" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1E293B">' + esc(v.title) + '</text>';
    }

    rings.forEach(function (rg, idx) {
      const r = outerR - idx * stepR;
      const isCenter = idx === rings.length - 1;
      svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + num(r) + '" fill="' + (rg.fill || '#E2E8F0') + '" stroke="#334155" stroke-width="1.5"/>';
      const labelY = isCenter ? (cy + 4) : (cy - r + stepR * 0.56);
      svg += '<text x="' + cx + '" y="' + num(labelY) + '" text-anchor="middle" font-size="10" font-weight="900" fill="' + (rg.tx || '#0F172A') + '">' + esc(rg.label || '') + '</text>';
      const hits = Math.max(0, Math.min(6, Number(rg.hits || 0)));
      const midR = isCenter ? (r * 0.55) : (r - stepR * 0.5);
      for (let h = 0; h < hits; h++) {
        // 점수 라벨과 겹치지 않도록 좌·하·우 호에 분산 배치
        const ang = isCenter
          ? (Math.PI * 0.65 + (h / Math.max(1, hits)) * Math.PI * 1.4)
          : (Math.PI * 0.15 + (h + 0.5) * (Math.PI * 0.7 / Math.max(1, hits)));
        const hx = cx + Math.cos(ang) * midR;
        const hy = cy + Math.sin(ang) * midR;
        svg += '<circle cx="' + num(hx) + '" cy="' + num(hy) + '" r="4.2" fill="#DC2626" stroke="#FFFFFF" stroke-width="1.3"/>';
      }
    });

    svg += '</svg>';
    return '<div class="vis-box vis-center">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
  }

  MathBank.visuals.register('mul-grid-array', renderMulGridArray);
  MathBank.visuals.register('mul-unequal-groups', renderMulUnequalGroups);
  MathBank.visuals.register('mul-bar-ratio', renderMulBarRatio);
  MathBank.visuals.register('mul-block-shape', renderMulBlockShape);
  MathBank.visuals.register('mul-circle-pattern', renderMulCirclePattern);
  MathBank.visuals.register('mul-score-target', renderMulScoreTarget);
})(window);
