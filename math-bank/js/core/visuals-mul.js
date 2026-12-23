/* =========================================================
   js/core/visuals-mul.js · 초등 1~3학년 곱셈·묶어 세기·배수 확장 도판 플러그인
   - visuals.js / visuals-var.js 무수정 확장 (파일 비대화 방지)
   - 중복 로드 가드 포함: index.html 및 grades/manifest.json 동시 안전
   - 신규 도판 3종:
     1) mul-grid-array     : 행×열 배열(묶음 없음·가로/세로 묶음선) 및 배수 칸 색칠 판(교153④)
     2) mul-unequal-groups : 접시·바구니별 개수가 다른 묶음 그림 (곱셈 불가 판별 · 1개 옮겨 같게)
     3) mul-bar-ratio      : 색 막대 눈금 분할 배수 비교 도판 (교147③ · 익85⑤)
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
    return '<circle cx="' + num(cx) + '" cy="' + num(cy) + '" r="' + num(rad * 0.88) + '" fill="#93C5FD" stroke="#2563EB" stroke-width="1.6"/>';
  }

  /* ---------------------------------------------------------
     1. mul-grid-array · 행×열 배열 & 배수 색칠 판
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
      // 왼쪽 기준 판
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

      // 화살표
      const ax = rx0 + refW + gap / 2;
      svg += '<text x="' + num(ax) + '" y="' + num(topY + maxH / 2 + 5) + '" text-anchor="middle" font-size="16" font-weight="900" fill="#D97706">➜</text>';

      // 오른쪽 색칠 판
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

    // mode === 'grid' (행×열 배열, optional groupBy: 'row' | 'col' | 'none')
    const rows = Math.max(1, Math.min(6, Number(v.rows || 3)));
    const cols = Math.max(1, Math.min(8, Number(v.cols || 4)));
    const kind = v.kind || 'cookie';
    const groupBy = v.groupBy || 'none';
    const cellW = 36;
    const cellH = 34;
    const padX = 22;
    const topY = v.title ? 26 : 12;
    const botPad = 14;
    const W = Math.max(180, cols * cellW + padX * 2);
    const H = topY + rows * cellH + botPad;
    const gridW = cols * cellW;
    const startX = (W - gridW) / 2;

    let svg = '<svg class="vis-svg" style="max-width:' + Math.min(420, W) + 'px;" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="배열 그림">';
    svg += '<rect x="3" y="3" width="' + (W - 6) + '" height="' + (H - 6) + '" rx="12" fill="#FAFCFF" stroke="#CBD5E1" stroke-width="1.4"/>';
    if (v.title) {
      svg += '<text x="' + num(W / 2) + '" y="18" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1E293B">' + esc(v.title) + '</text>';
    }

    if (groupBy === 'row') {
      for (let r = 0; r < rows; r++) {
        svg += '<rect x="' + num(startX - 4) + '" y="' + num(topY + r * cellH + 2) + '" width="' + num(gridW + 8) + '" height="' + num(cellH - 4) + '" rx="9" fill="#EFF6FF" fill-opacity="0.7" stroke="#3B82F6" stroke-width="1.5" stroke-dasharray="4 3"/>';
      }
    } else if (groupBy === 'col') {
      for (let c = 0; c < cols; c++) {
        svg += '<rect x="' + num(startX + c * cellW + 2) + '" y="' + num(topY - 2) + '" width="' + num(cellW - 4) + '" height="' + num(rows * cellH + 4) + '" rx="9" fill="#FDF2F8" fill-opacity="0.7" stroke="#EC4899" stroke-width="1.5" stroke-dasharray="4 3"/>';
      }
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = startX + c * cellW + cellW / 2;
        const cy = topY + r * cellH + cellH / 2;
        svg += drawItemIcon(cx, cy, kind, 10.5);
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
    const groups = rawGroups.map(function (g, i) {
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
      const perRow = n <= 3 ? n : Math.ceil(n / 2);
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
      { fill: '#FCA5A5', stroke: '#DC2626', tx: '#991B1B' },
      { fill: '#93C5FD', stroke: '#2563EB', tx: '#1E3A8A' },
      { fill: '#86EFAC', stroke: '#16A34A', tx: '#166534' },
      { fill: '#FDE047', stroke: '#CA8A04', tx: '#854D0E' }
    ];

    let svg = '<svg class="vis-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="색 막대 배수 비교">';
    if (v.title) {
      svg += '<text x="' + num(W / 2) + '" y="18" text-anchor="middle" font-size="12" font-weight="900" fill="#1E293B">' + esc(v.title) + '</text>';
    }

    // 수직 점선 가이드 (기준 막대 배수 눈금)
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

  MathBank.visuals.register('mul-grid-array', renderMulGridArray);
  MathBank.visuals.register('mul-unequal-groups', renderMulUnequalGroups);
  MathBank.visuals.register('mul-bar-ratio', renderMulBarRatio);
})(window);
