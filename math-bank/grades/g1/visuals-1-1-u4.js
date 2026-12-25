/* =========================================================
   grades/g1/visuals-1-1-u4.js · 1학년 1학기 4단원 [비교하기] 전용 SVG 도판 플러그인
   - 기존 visuals-g1.js 및 타 단원 확장 파일 무수정 유지 (독립 등록)
   - 신규 도판 4종: compare-align-scene, weight-dual-scale, area-overlap-card, pour-transfer-scene
   - 인앱(340px)·산던전(304px)·A4 PDF(336px/688px) 겹침·잘림 0 기준
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function num(n) {
    return Math.round(n * 10) / 10;
  }

  const PALETTE = ['#F97316', '#3B82F6', '#10B981', '#EC4899', '#8B5CF6', '#EAB308'];

  function miniIcon(kind, cx, cy, sz) {
    const x = num(cx - sz / 2);
    const y = num(cy - sz / 2);
    const s = sz / 24;
    let body = '';
    switch (kind) {
      case 'apple':
        body = '<circle cx="12" cy="14" r="7.5" fill="#F87171" stroke="#B91C1C" stroke-width="1.6"/>' +
               '<path d="M12 6.5 C12 4,14.5 2.5,16 3" fill="none" stroke="#15803D" stroke-width="2" stroke-linecap="round"/>' +
               '<ellipse cx="14.5" cy="5.5" rx="2.4" ry="1.2" fill="#4ADE80"/>';
        break;
      case 'strawberry':
        body = '<path d="M12 21 C5 16,4 10,6 8 C8 6,16 6,18 8 C20 10,19 16,12 21Z" fill="#EF4444" stroke="#991B1B" stroke-width="1.5"/>' +
               '<path d="M7.5 7 L12 4 L16.5 7 L12 8.2Z" fill="#22C55E" stroke="#15803D" stroke-width="1.2"/>';
        break;
      case 'carrot':
        body = '<path d="M6 8 Q17 5 20 9 Q20 11 8 21 Q5 22 4 20 Q4 16 6 8Z" fill="#FB923C" stroke="#C2410C" stroke-width="1.5"/>' +
               '<path d="M17 7 L19 3 M19 8 L23 6" stroke="#16A34A" stroke-width="2" stroke-linecap="round"/>';
        break;
      case 'cookie':
        body = '<circle cx="12" cy="12" r="8.5" fill="#FCD34D" stroke="#B45309" stroke-width="1.6"/>' +
               '<circle cx="9" cy="9.5" r="1.3" fill="#78350F"/><circle cx="14.5" cy="11" r="1.3" fill="#78350F"/><circle cx="11" cy="15.5" r="1.3" fill="#78350F"/>';
        break;
      case 'candy':
        body = '<polygon points="3,9 7,12 3,15" fill="#F472B6" stroke="#BE185D" stroke-width="1.3"/>' +
               '<polygon points="21,9 17,12 21,15" fill="#F472B6" stroke="#BE185D" stroke-width="1.3"/>' +
               '<circle cx="12" cy="12" r="5.6" fill="#FBCFE8" stroke="#BE185D" stroke-width="1.6"/>';
        break;
      case 'ball':
        body = '<circle cx="12" cy="12" r="8.2" fill="#60A5FA" stroke="#1D4ED8" stroke-width="1.6"/>' +
               '<path d="M5 9 Q12 14 19 9 M5 15 Q12 10 19 15" fill="none" stroke="#FFFFFF" stroke-width="1.6"/>';
        break;
      case 'block':
        body = '<rect x="4" y="5" width="16" height="15" rx="3" fill="#A78BFA" stroke="#5B21B6" stroke-width="1.6"/>' +
               '<line x1="4" y1="11" x2="20" y2="11" stroke="#EDE9FE" stroke-width="1.4"/>';
        break;
      case 'bear':
        body = '<circle cx="6.5" cy="6.5" r="3" fill="#B45309" stroke="#78350F" stroke-width="1.2"/>' +
               '<circle cx="17.5" cy="6.5" r="3" fill="#B45309" stroke="#78350F" stroke-width="1.2"/>' +
               '<circle cx="12" cy="13.5" r="7.8" fill="#D97706" stroke="#78350F" stroke-width="1.5"/>' +
               '<circle cx="9.2" cy="12" r="1.1" fill="#1E293B"/><circle cx="14.8" cy="12" r="1.1" fill="#1E293B"/>';
        break;
      case 'duck':
        body = '<ellipse cx="11" cy="16" rx="7.5" ry="5" fill="#FDE047" stroke="#A16207" stroke-width="1.4"/>' +
               '<circle cx="15" cy="8.5" r="4.4" fill="#FDE047" stroke="#A16207" stroke-width="1.4"/>' +
               '<polygon points="19,8.5 23,9.8 19,11" fill="#FB923C"/>';
        break;
      case 'car':
        body = '<path d="M3 15 L3 12 Q3 10.5 5 10.5 L7.5 10.5 L9.5 6.8 L15.5 6.8 L17.8 10.5 L20 10.5 Q22 10.5 22 12 L22 15Z" fill="#EF4444" stroke="#991B1B" stroke-width="1.4"/>' +
               '<circle cx="7.5" cy="16.2" r="2.5" fill="#334155"/><circle cx="17.5" cy="16.2" r="2.5" fill="#334155"/>';
        break;
      default:
        body = '<circle cx="12" cy="12" r="7.5" fill="#34D399" stroke="#065F46" stroke-width="1.6"/>';
    }
    return '<g transform="translate(' + x + ',' + y + ') scale(' + num(s) + ')">' + body + '</g>';
  }

  /* ---------------------------------------------------------
     1. compare-align-scene · 길이 끝 맞추기·구부러진 끈·PDF 작도 안내
     mode: 'stagger' | 'curve-vs-straight' | 'draw-guide'
     --------------------------------------------------------- */
  function renderCompareAlignScene(v) {
    const mode = (v && v.mode) || 'stagger';
    const caption = (v && v.caption) || '';

    if (mode === 'curve-vs-straight') {
      const W = 276;
      const H = caption ? 124 : 104;
      const labelA = (v && v.labelA) || '가';
      const labelB = (v && v.labelB) || '나';
      const x1 = 44, x2 = 248;
      let svg = '<svg class="g1-svg g1-u4-align" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="곧은 막대와 구부러진 끈 길이 비교">';
      svg += '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>';
      svg += '<line x1="' + x1 + '" y1="14" x2="' + x1 + '" y2="92" stroke="#94A3B8" stroke-width="1.8" stroke-dasharray="4 3"/>';
      svg += '<line x1="' + x2 + '" y1="14" x2="' + x2 + '" y2="92" stroke="#94A3B8" stroke-width="1.8" stroke-dasharray="4 3"/>';
      svg += '<text x="24" y="39" text-anchor="middle" font-size="14" font-weight="900" fill="#0F172A">' + esc(labelA) + '</text>';
      svg += '<rect x="' + x1 + '" y="26" width="' + (x2 - x1) + '" height="16" rx="5" fill="#60A5FA" stroke="#1D4ED8" stroke-width="2"/>';
      svg += '<text x="24" y="77" text-anchor="middle" font-size="14" font-weight="900" fill="#0F172A">' + esc(labelB) + '</text>';
      svg += '<path d="M' + x1 + ' 72 Q70 50 95 72 T146 72 T197 72 T' + x2 + ' 72" fill="none" stroke="#F97316" stroke-width="6.5" stroke-linecap="round"/>';
      svg += '<circle cx="' + x1 + '" cy="72" r="3.8" fill="#C2410C"/><circle cx="' + x2 + '" cy="72" r="3.8" fill="#C2410C"/>';
      if (caption) {
        svg += '<text x="' + (W / 2) + '" y="112" text-anchor="middle" font-size="11.5" font-weight="800" fill="#475569">' + esc(caption) + '</text>';
      }
      svg += '</svg>';
      return '<div class="g1-box">' + svg + '</div>';
    }

    if (mode === 'draw-guide') {
      const W = 280;
      const H = 112;
      const refLen = Math.max(3, Math.min(7, Number(v && v.refLen) || 5));
      const px = refLen * 24;
      const x0 = 26;
      const refLabel = (v && v.refLabel) || '기준 연필';
      const drawLabel = (v && v.drawLabel) || '내가 그릴 선';
      let svg = '<svg class="g1-svg g1-u4-draw" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="기준 물건보다 길게 또는 짧게 선 긋기">';
      svg += '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>';
      svg += '<line x1="' + x0 + '" y1="16" x2="' + x0 + '" y2="96" stroke="#64748B" stroke-width="2" stroke-dasharray="4 3"/>';
      svg += '<text x="' + (x0 + 4) + '" y="24" font-size="11.5" font-weight="800" fill="#475569">' + esc(refLabel) + '</text>';
      svg += '<rect x="' + x0 + '" y="32" width="' + (px - 16) + '" height="18" fill="#FACC15" stroke="#B45309" stroke-width="1.8"/>';
      svg += '<rect x="' + x0 + '" y="32" width="10" height="18" fill="#F9A8D4" stroke="#9D174D" stroke-width="1.6"/>';
      svg += '<polygon points="' + (x0 + px - 16) + ',32 ' + (x0 + px) + ',41 ' + (x0 + px - 16) + ',50" fill="#FDE68A" stroke="#B45309" stroke-width="1.8" stroke-linejoin="round"/>';
      svg += '<text x="' + (x0 + 4) + '" y="72" font-size="11.5" font-weight="800" fill="#1D4ED8">' + esc(drawLabel) + '</text>';
      svg += '<circle cx="' + x0 + '" cy="86" r="3.5" fill="#2563EB"/>';
      svg += '<line x1="' + x0 + '" y1="86" x2="' + (W - 20) + '" y2="86" stroke="#CBD5E1" stroke-width="1.6" stroke-dasharray="5 5"/>';
      svg += '</svg>';
      return '<div class="g1-box">' + svg + '</div>';
    }

    // mode === 'stagger'
    const items = (v && Array.isArray(v.items) && v.items.length) ? v.items : [
      { label: '가', len: 7, offset: 0, color: '#3B82F6' },
      { label: '나', len: 5, offset: 4, color: '#F97316' }
    ];
    const showCells = v && v.showCells !== false;
    const maxSpan = items.reduce(function (mx, it) {
      return Math.max(mx, (Number(it.offset) || 0) + (Number(it.len) || 1));
    }, 8);
    const labW = 34;
    const padR = 16;
    const usableW = 226;
    const cellW = Math.max(16, Math.min(24, Math.floor(usableW / Math.max(8, maxSpan))));
    const W = Math.min(280, labW + maxSpan * cellW + padR);
    const rowH = 34;
    const H = items.length * rowH + (caption ? 34 : 16);
    let svg = '<svg class="g1-svg g1-u4-stagger" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="시작 위치가 어긋난 막대 길이 비교">';
    svg += '<rect x="3" y="3" width="' + (W - 6) + '" height="' + (H - 6) + '" rx="11" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.4"/>';
    if (v && v.showStartLine) {
      svg += '<line x1="' + labW + '" y1="10" x2="' + labW + '" y2="' + (items.length * rowH + 6) + '" stroke="#94A3B8" stroke-width="1.6" stroke-dasharray="4 3"/>';
    }
    items.forEach(function (it, idx) {
      const col = it.color || PALETTE[idx % PALETTE.length];
      const y = 12 + idx * rowH;
      const off = Number(it.offset) || 0;
      const len = Math.max(1, Number(it.len) || 1);
      const x0 = labW + off * cellW;
      svg += '<text x="19" y="' + (y + 16) + '" text-anchor="middle" font-size="14" font-weight="900" fill="#0F172A">' + esc(it.label || '') + '</text>';
      if (showCells) {
        for (let k = 0; k < len; k++) {
          svg += '<rect x="' + (x0 + k * cellW) + '" y="' + y + '" width="' + cellW + '" height="22" fill="' + col + '" fill-opacity="0.82" stroke="#1E293B" stroke-width="1.3"/>';
        }
      } else {
        svg += '<rect x="' + x0 + '" y="' + y + '" width="' + (len * cellW) + '" height="22" rx="5" fill="' + col + '" stroke="#1E293B" stroke-width="1.5"/>';
      }
    });
    if (caption) {
      svg += '<text x="' + (W / 2) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#475569">' + esc(caption) + '</text>';
    }
    svg += '</svg>';
    return '<div class="g1-box">' + svg + '</div>';
  }

  /* ---------------------------------------------------------
     2. weight-dual-scale · 2개 양팔저울 컴팩트 보드 (304px 안전)
     props: { scales: [{ label, tilt, left:{kind,count}, right:{kind,count} }, ...] }
     --------------------------------------------------------- */
  function renderWeightDualScale(v) {
    const scales = (v && Array.isArray(v.scales) && v.scales.length) ? v.scales.slice(0, 2) : [];
    const cardW = 132;
    const gap = 10;
    const W = scales.length === 1 ? 148 : (cardW * 2 + gap + 8);
    const H = 130;
    let svg = '<svg class="g1-svg g1-u4-dualscale" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="두 양팔저울 무게 비교">';
    scales.forEach(function (sc, idx) {
      const ox = scales.length === 1 ? 8 : (4 + idx * (cardW + gap));
      const cx = ox + cardW / 2;
      svg += '<rect x="' + ox + '" y="4" width="' + cardW + '" height="122" rx="11" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.4"/>';
      svg += '<text x="' + cx + '" y="20" text-anchor="middle" font-size="11.5" font-weight="900" fill="#334155">' + esc(sc.label || ('저울 ' + (idx + 1))) + '</text>';
      const tilt = sc.tilt === 'left' ? -10 : (sc.tilt === 'right' ? 10 : 0);
      const py = 46, half = 42;
      const rad = tilt * Math.PI / 180;
      const lx = cx - half * Math.cos(rad);
      const ly = py + half * Math.sin(rad);
      const rx = cx + half * Math.cos(rad);
      const ry = py - half * Math.sin(rad);
      svg += '<polygon points="' + cx + ',48 ' + (cx - 11) + ',112 ' + (cx + 11) + ',112" fill="#CBD5E1" stroke="#475569" stroke-width="1.6" stroke-linejoin="round"/>';
      svg += '<rect x="' + (cx - 22) + '" y="112" width="44" height="6" rx="3" fill="#94A3B8" stroke="#475569" stroke-width="1.4"/>';
      svg += '<line x1="' + num(lx) + '" y1="' + num(ly) + '" x2="' + num(rx) + '" y2="' + num(ry) + '" stroke="#334155" stroke-width="4" stroke-linecap="round"/>';
      svg += '<circle cx="' + cx + '" cy="' + py + '" r="4.5" fill="#F59E0B" stroke="#92400E" stroke-width="1.4"/>';
      function drawPan(px, ppy, side) {
        let s = '<line x1="' + num(px) + '" y1="' + num(ppy) + '" x2="' + num(px - 15) + '" y2="' + num(ppy + 24) + '" stroke="#64748B" stroke-width="1.3"/>';
        s += '<line x1="' + num(px) + '" y1="' + num(ppy) + '" x2="' + num(px + 15) + '" y2="' + num(ppy + 24) + '" stroke="#64748B" stroke-width="1.3"/>';
        s += '<path d="M' + num(px - 20) + ' ' + num(ppy + 24) + ' L' + num(px + 20) + ' ' + num(ppy + 24) + ' Q' + num(px + 17) + ' ' + num(ppy + 31) + ' ' + num(px) + ' ' + num(ppy + 31) + ' Q' + num(px - 17) + ' ' + num(ppy + 31) + ' ' + num(px - 20) + ' ' + num(ppy + 24) + 'Z" fill="#E2E8F0" stroke="#475569" stroke-width="1.5"/>';
        const cnt = Math.max(0, Math.min(6, (side && side.count) || 0));
        const sz = cnt <= 1 ? 19 : (cnt <= 3 ? 13 : 11);
        const per = cnt <= 3 ? cnt : 3;
        for (let k = 0; k < cnt; k++) {
          const r = Math.floor(k / per);
          const c = k % per;
          const inR = Math.min(per, cnt - r * per);
          const ix = px - ((inR - 1) * (sz - 1)) / 2 + c * (sz - 1);
          const iy = ppy + 24 - sz / 2 - r * (sz - 2);
          s += miniIcon((side && side.kind) || 'ball', ix, iy, sz);
        }
        return s;
      }
      svg += drawPan(lx, ly, sc.left);
      svg += drawPan(rx, ry, sc.right);
    });
    svg += '</svg>';
    return '<div class="g1-box">' + svg + '</div>';
  }

  /* ---------------------------------------------------------
     3. area-overlap-card · 포개어 넓이 비교 · 종이 반 접기 · PDF 방석 모눈 그리기
     mode: 'overlap' | 'fold-steps' | 'draw-grid'
     --------------------------------------------------------- */
  function renderAreaOverlapCard(v) {
    const mode = (v && v.mode) || 'overlap';
    const caption = (v && v.caption) || '';

    if (mode === 'fold-steps') {
      const items = (v && Array.isArray(v.items) && v.items.length) ? v.items : [
        { label: '가', folds: 0, color: '#60A5FA' },
        { label: '나', folds: 1, color: '#34D399' },
        { label: '다', folds: 2, color: '#F472B6' }
      ];
      const W = 276;
      const H = caption ? 116 : 96;
      const slotW = 84;
      let svg = '<svg class="g1-svg g1-u4-fold" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="종이 접기 넓이 비교">';
      svg += '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.4"/>';
      items.forEach(function (it, idx) {
        const cx = 12 + idx * (slotW + 4) + slotW / 2;
        const bx = cx - 28, by = 14, bw = 56, bh = 56;
        const col = it.color || PALETTE[idx % PALETTE.length];
        svg += '<rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.4" stroke-dasharray="3 3"/>';
        const f = Number(it.folds) || 0;
        if (f === 0) {
          svg += '<rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" fill="' + col + '" fill-opacity="0.45" stroke="' + col + '" stroke-width="2"/>';
        } else if (f === 1) {
          svg += '<rect x="' + bx + '" y="' + by + '" width="' + (bw / 2) + '" height="' + bh + '" fill="' + col + '" fill-opacity="0.55" stroke="' + col + '" stroke-width="2"/>';
          svg += '<line x1="' + (bx + bw / 2) + '" y1="' + (by - 2) + '" x2="' + (bx + bw / 2) + '" y2="' + (by + bh + 2) + '" stroke="#334155" stroke-width="1.6" stroke-dasharray="4 2"/>';
        } else {
          svg += '<rect x="' + bx + '" y="' + by + '" width="' + (bw / 2) + '" height="' + (bh / 2) + '" fill="' + col + '" fill-opacity="0.65" stroke="' + col + '" stroke-width="2"/>';
          svg += '<line x1="' + (bx + bw / 2) + '" y1="' + by + '" x2="' + (bx + bw / 2) + '" y2="' + (by + bh) + '" stroke="#334155" stroke-width="1.4" stroke-dasharray="3 2"/>';
          svg += '<line x1="' + bx + '" y1="' + (by + bh / 2) + '" x2="' + (bx + bw) + '" y2="' + (by + bh / 2) + '" stroke="#334155" stroke-width="1.4" stroke-dasharray="3 2"/>';
        }
        svg += '<text x="' + cx + '" y="86" text-anchor="middle" font-size="13" font-weight="900" fill="#0F172A">' + esc(it.label || '') + '</text>';
      });
      if (caption) {
        svg += '<text x="' + (W / 2) + '" y="106" text-anchor="middle" font-size="11" font-weight="800" fill="#475569">' + esc(caption) + '</text>';
      }
      svg += '</svg>';
      return '<div class="g1-box">' + svg + '</div>';
    }

    if (mode === 'draw-grid') {
      const refW = Math.max(2, Math.min(3, Number(v && v.refW) || 2));
      const refH = Math.max(2, Math.min(3, Number(v && v.refH) || 2));
      const cell = 20;
      const W = 276, H = 114;
      let svg = '<svg class="g1-svg g1-u4-drawgrid" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="더 넓은 방석 모눈에 그리기">';
      svg += '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.4"/>';
      svg += '<text x="64" y="21" text-anchor="middle" font-size="11.5" font-weight="800" fill="#475569">주어진 방석</text>';
      for (let r = 0; r < refH; r++) {
        for (let c = 0; c < refW; c++) {
          svg += '<rect x="' + (34 + c * cell) + '" y="' + (32 + r * cell) + '" width="' + cell + '" height="' + cell + '" fill="#FDE68A" stroke="#B45309" stroke-width="1.5"/>';
        }
      }
      svg += '<text x="198" y="21" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1D4ED8">내가 그릴 방석</text>';
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          svg += '<rect x="' + (158 + c * cell) + '" y="' + (28 + r * cell) + '" width="' + cell + '" height="' + cell + '" fill="#F8FAFC" stroke="#94A3B8" stroke-width="1.2"/>';
        }
      }
      svg += '</svg>';
      return '<div class="g1-box">' + svg + '</div>';
    }

    // mode === 'overlap'
    const big = (v && v.big) || { label: '가', w: 144, h: 82, color: '#60A5FA' };
    const small = (v && v.small) || { label: '나', w: 94, h: 52, color: '#F59E0B' };
    const W = 256;
    const H = caption ? 124 : 104;
    const ox = 28, oy = 12;
    let svg = '<svg class="g1-svg g1-u4-overlap" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="두 물건을 포개어 넓이 비교">';
    svg += '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.4"/>';
    svg += '<rect x="' + ox + '" y="' + oy + '" width="' + big.w + '" height="' + big.h + '" rx="4" fill="' + (big.color || '#60A5FA') + '" fill-opacity="0.38" stroke="' + (big.color || '#2563EB') + '" stroke-width="2.2"/>';
    svg += '<rect x="' + ox + '" y="' + oy + '" width="' + small.w + '" height="' + small.h + '" rx="4" fill="' + (small.color || '#F59E0B') + '" fill-opacity="0.72" stroke="#92400E" stroke-width="2.2"/>';
    svg += '<text x="' + (ox + small.w / 2) + '" y="' + (oy + small.h / 2 + 5) + '" text-anchor="middle" font-size="14" font-weight="900" fill="#0F172A">' + esc(small.label) + '</text>';
    svg += '<text x="' + (ox + small.w + (big.w - small.w) / 2) + '" y="' + (oy + big.h - 12) + '" text-anchor="middle" font-size="14" font-weight="900" fill="#0F172A">' + esc(big.label) + '</text>';
    if (caption) {
      svg += '<text x="' + (W / 2) + '" y="112" text-anchor="middle" font-size="11" font-weight="800" fill="#475569">' + esc(caption) + '</text>';
    }
    svg += '</svg>';
    return '<div class="g1-box">' + svg + '</div>';
  }

  /* ---------------------------------------------------------
     4. pour-transfer-scene · 옮겨 붓기(넘침 / 여유 남음 / 딱 맞음)
     props: { fromLabel, toLabel, result: 'overflow'|'room'|'exact', caption? }
     --------------------------------------------------------- */
  function renderPourTransferScene(v) {
    const fromLabel = (v && v.fromLabel) || '가';
    const toLabel = (v && v.toLabel) || '나';
    const result = (v && v.result) || 'overflow';
    const caption = (v && v.caption) || '';
    const W = 276;
    const H = caption ? 132 : 112;

    const fromW = result === 'overflow' ? 54 : (result === 'room' ? 38 : 46);
    const fromH = result === 'overflow' ? 60 : (result === 'room' ? 48 : 54);
    const toW = result === 'overflow' ? 38 : (result === 'room' ? 56 : 46);
    const toH = result === 'overflow' ? 48 : (result === 'room' ? 60 : 54);
    const base = 84;

    let svg = '<svg class="g1-svg g1-u4-pour" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="물 옮겨 붓기 비교">';
    svg += '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.4"/>';

    const lx = 66;
    svg += '<rect x="' + (lx - fromW / 2) + '" y="' + (base - fromH) + '" width="' + fromW + '" height="' + fromH + '" rx="4" fill="#BAE6FD" stroke="#0369A1" stroke-width="2.2"/>';
    svg += '<line x1="' + (lx - fromW / 2 + 2) + '" y1="' + (base - fromH + 4) + '" x2="' + (lx + fromW / 2 - 2) + '" y2="' + (base - fromH + 4) + '" stroke="#0284C7" stroke-width="2.2"/>';
    svg += '<text x="' + lx + '" y="102" text-anchor="middle" font-size="13" font-weight="900" fill="#0F172A">' + esc(fromLabel) + ' (가득)</text>';

    svg += '<line x1="112" y1="54" x2="152" y2="54" stroke="#2563EB" stroke-width="3" stroke-linecap="round"/>';
    svg += '<polygon points="150,47 162,54 150,61" fill="#2563EB"/>';
    svg += '<text x="135" y="42" text-anchor="middle" font-size="11" font-weight="800" fill="#1D4ED8">옮겨 붓기</text>';

    const rx = 208;
    const waterH = result === 'room' ? Math.round(toH * 0.56) : toH;
    svg += '<rect x="' + (rx - toW / 2) + '" y="' + (base - toH) + '" width="' + toW + '" height="' + toH + '" rx="4" fill="#FFFFFF" stroke="#0369A1" stroke-width="2.2"/>';
    svg += '<rect x="' + (rx - toW / 2 + 1.5) + '" y="' + (base - waterH + 1.5) + '" width="' + (toW - 3) + '" height="' + (waterH - 3) + '" rx="2" fill="#38BDF8" fill-opacity="0.78"/>';
    if (result === 'overflow') {
      svg += '<path d="M' + (rx - toW / 2) + ' ' + (base - toH) + ' Q' + (rx - toW / 2 - 12) + ' ' + (base - toH + 10) + ' ' + (rx - toW / 2 - 10) + ' ' + (base - 6) + '" fill="none" stroke="#0284C7" stroke-width="2.6" stroke-linecap="round"/>';
      svg += '<path d="M' + (rx + toW / 2) + ' ' + (base - toH) + ' Q' + (rx + toW / 2 + 12) + ' ' + (base - toH + 10) + ' ' + (rx + toW / 2 + 10) + ' ' + (base - 6) + '" fill="none" stroke="#0284C7" stroke-width="2.6" stroke-linecap="round"/>';
      svg += '<ellipse cx="' + rx + '" cy="' + (base + 2) + '" rx="' + (toW / 2 + 15) + '" ry="3.5" fill="#7DD3FC" fill-opacity="0.8"/>';
      svg += '<text x="' + rx + '" y="22" text-anchor="middle" font-size="11" font-weight="900" fill="#DC2626">물이 넘침!</text>';
    } else if (result === 'room') {
      svg += '<text x="' + rx + '" y="19" text-anchor="middle" font-size="11" font-weight="900" fill="#047857">빈 공간 남음</text>';
    } else {
      svg += '<text x="' + rx + '" y="22" text-anchor="middle" font-size="11" font-weight="900" fill="#1D4ED8">딱 가득 참</text>';
    }
    svg += '<text x="' + rx + '" y="102" text-anchor="middle" font-size="13" font-weight="900" fill="#0F172A">' + esc(toLabel) + '</text>';

    if (caption) {
      svg += '<text x="' + (W / 2) + '" y="122" text-anchor="middle" font-size="11" font-weight="800" fill="#475569">' + esc(caption) + '</text>';
    }
    svg += '</svg>';
    return '<div class="g1-box">' + svg + '</div>';
  }

  const reg = MathBank.visuals && MathBank.visuals.register ? MathBank.visuals.register : function () {};
  reg('compare-align-scene', renderCompareAlignScene);
  reg('weight-dual-scale', renderWeightDualScale);
  reg('area-overlap-card', renderAreaOverlapCard);
  reg('pour-transfer-scene', renderPourTransferScene);
})(window);
