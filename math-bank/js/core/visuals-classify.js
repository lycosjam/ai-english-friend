/* =========================================================
   js/core/visuals-classify.js · 초등 1~3학년 분류하기·세기 표·조각보 확장 도판 플러그인
   - visuals.js / visuals-var.js 무수정 확장 (파일 비대화 방지)
   - 중복 로드 가드 포함: index.html 및 grades/manifest.json 동시 안전
   - 신규 도판 4종:
     1) classify-boxes        : 상자별 분류 결과(mode:'boxes') 및 겹침 비교 벤다이어그램(mode:'overlap')
     2) classify-tagged-cards : 기호(㉠~㉥) 표기 분류 카드 (양말·단추·깃발, 색/모양/무늬/구멍 수)
     3) tally-table           : 5개 묶음 세면서 표시하기 표 (정상·빈칸 쓰기·찢어진 칸 지원 · A4 컴팩트 높이)
     4) jogakbo-patch         : 전통 조각보 색깔 격자 도판 및 범례 (흑백 인쇄 대비 색 글자 병기 · A4 컴팩트 높이)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  if (MathBank._visualsClassifyLoaded) return;
  if (!MathBank.visuals || typeof MathBank.visuals.register !== 'function') return;
  MathBank._visualsClassifyLoaded = true;

  let uidSeq = 0;
  function nextUid(prefix) {
    uidSeq += 1;
    return 'vc_' + prefix + '_' + uidSeq;
  }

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

  const COLOR_MAP = {
    red:    { fill: '#FCA5A5', solid: '#EF4444', stroke: '#B91C1C', light: '#FEF2F2', text: '#7F1D1D', label: '빨강', short: '빨' },
    blue:   { fill: '#93C5FD', solid: '#3B82F6', stroke: '#1D4ED8', light: '#EFF6FF', text: '#1E3A8A', label: '파랑', short: '파' },
    yellow: { fill: '#FDE047', solid: '#F59E0B', stroke: '#B45309', light: '#FEFCE8', text: '#78350F', label: '노랑', short: '노' },
    green:  { fill: '#86EFAC', solid: '#22C55E', stroke: '#15803D', light: '#F0FDF4', text: '#14532D', label: '초록', short: '초' }
  };

  function getColorInfo(c) {
    const key = String(c || '').toLowerCase();
    if (COLOR_MAP[key]) return COLOR_MAP[key];
    const hex = String(c || '#94A3B8');
    return { fill: hex, solid: hex, stroke: '#334155', light: '#F8FAFC', text: '#1E293B', label: hex, short: '' };
  }

  const BOX_PALETTES = [
    { bg: '#EFF6FF', head: '#DBEAFE', border: '#3B82F6', title: '#1E3A8A', pillBg: '#FFFFFF', pillBd: '#93C5FD' },
    { bg: '#FEF3C7', head: '#FDE68A', border: '#D97706', title: '#78350F', pillBg: '#FFFFFF', pillBd: '#FCD34D' },
    { bg: '#ECFDF5', head: '#D1FAE5', border: '#059669', title: '#065F46', pillBg: '#FFFFFF', pillBd: '#6EE7B7' },
    { bg: '#FDF2F8', head: '#FCE7F3', border: '#DB2777', title: '#831843', pillBg: '#FFFFFF', pillBd: '#F9A8D4' }
  ];

  function wrapSvg(svg, caption) {
    return '<div class="vis-box vis-center">' + svg + (caption ? '<div class="vv-caption">' + esc(caption) + '</div>' : '') + '</div>';
  }

  /* ---------------------------------------------------------
     1. classify-boxes · 상자별 분류 결과 / 겹침 비교 벤다이어그램
     --------------------------------------------------------- */
  function renderClassifyBoxes(v) {
    if (v && v.mode === 'overlap') {
      const W = 460;
      const topY = v.title ? 28 : 10;
      const labelY = topY + 18;
      const cy = labelY + 76;
      const r = 64;
      const leftCx = 186;
      const rightCx = 274;
      const hasBottom = !!v.bottomText;
      const H = cy + r + (hasBottom ? 38 : 16);

      let svg = '<svg class="vis-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="분류 기준 겹침 비교">';
      svg += '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>';
      if (v.title) {
        svg += '<text x="' + num(W / 2) + '" y="22" text-anchor="middle" font-size="12.5" font-weight="900" fill="#1E293B">' + esc(v.title) + '</text>';
      }

      // 좌·우 상자 라벨
      svg += '<text x="' + num(leftCx - 30) + '" y="' + num(labelY) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#1D4ED8">' + esc(v.leftLabel || '') + '</text>';
      svg += '<text x="' + num(rightCx + 30) + '" y="' + num(labelY) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#B45309">' + esc(v.rightLabel || '') + '</text>';

      // 겹치는 두 원
      svg += '<circle cx="' + num(leftCx) + '" cy="' + num(cy) + '" r="' + r + '" fill="#DBEAFE" fill-opacity="0.72" stroke="#2563EB" stroke-width="2.2"/>';
      svg += '<circle cx="' + num(rightCx) + '" cy="' + num(cy) + '" r="' + r + '" fill="#FEF3C7" fill-opacity="0.68" stroke="#D97706" stroke-width="2.2"/>';
      // 왼쪽 원 테두리 일부가 겹침 영역 위에서 선명하게 보이도록 재드로잉
      svg += '<circle cx="' + num(leftCx) + '" cy="' + num(cy) + '" r="' + r + '" fill="none" stroke="#2563EB" stroke-width="1.6" stroke-dasharray="4 3" opacity="0.55"/>';

      if (v.leftText) {
        svg += '<text x="' + num(leftCx - 34) + '" y="' + num(cy + 5) + '" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1E3A8A">' + esc(v.leftText) + '</text>';
      }
      if (v.rightText) {
        svg += '<text x="' + num(rightCx + 34) + '" y="' + num(cy + 5) + '" text-anchor="middle" font-size="12.5" font-weight="800" fill="#78350F">' + esc(v.rightText) + '</text>';
      }
      if (v.midText) {
        const midStr = String(v.midText);
        const midFont = midStr.length >= 6 ? 11.5 : 13.5;
        const pillW = Math.max(52, Math.min(82, midStr.length * (midFont * 0.85) + 12));
        svg += '<rect x="' + num(W / 2 - pillW / 2) + '" y="' + num(cy - 14) + '" width="' + num(pillW) + '" height="28" rx="14" fill="#FFFFFF" stroke="#DC2626" stroke-width="2"/>';
        svg += '<text x="' + num(W / 2) + '" y="' + num(cy + 5) + '" text-anchor="middle" font-size="' + midFont + '" font-weight="900" fill="#B91C1C">' + esc(midStr) + '</text>';
      }

      if (hasBottom) {
        const bStr = String(v.bottomText);
        const bW = Math.min(W - 36, Math.max(150, bStr.length * 10.5 + 36));
        const by = cy + r + 8;
        svg += '<rect x="' + num(W / 2 - bW / 2) + '" y="' + num(by) + '" width="' + num(bW) + '" height="24" rx="12" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1.4"/>';
        svg += '<text x="' + num(W / 2) + '" y="' + num(by + 16) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#334155">' + esc(bStr) + '</text>';
      }

      svg += '</svg>';
      return wrapSvg(svg, v.caption);
    }

    const boxes = Array.isArray(v && v.boxes) ? v.boxes : [];
    if (!boxes.length) return '';

    const W = 480;
    const padX = 14;
    const gap = 12;
    const boxW = (W - padX * 2 - gap * (boxes.length - 1)) / boxes.length;
    const topY = v.title ? 32 : 12;
    const headerH = 28;
    const pillH = 24;
    const pillGap = 6;
    const maxItems = boxes.reduce(function (m, b) {
      return Math.max(m, Array.isArray(b.items) ? b.items.length : 0);
    }, 1);
    const bodyH = maxItems * pillH + Math.max(0, maxItems - 1) * pillGap + 16;
    const boxH = headerH + bodyH;
    const H = topY + boxH + 12;

    let svg = '<svg class="vis-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="분류 상자 결과">';
    svg += '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="12" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.4"/>';
    if (v.title) {
      svg += '<text x="' + num(W / 2) + '" y="21" text-anchor="middle" font-size="12.5" font-weight="900" fill="#1E293B">' + esc(v.title) + '</text>';
    }

    boxes.forEach(function (box, idx) {
      const pal = BOX_PALETTES[idx % BOX_PALETTES.length];
      const bx = padX + idx * (boxW + gap);
      const by = topY;

      svg += '<rect x="' + num(bx) + '" y="' + num(by) + '" width="' + num(boxW) + '" height="' + num(boxH) + '" rx="10" fill="' + pal.bg + '" stroke="' + pal.border + '" stroke-width="1.8"/>';
      svg += '<path d="M ' + num(bx + 1) + ' ' + num(by + headerH) + ' L ' + num(bx + 1) + ' ' + num(by + 9) + ' Q ' + num(bx + 1) + ' ' + num(by + 1) + ' ' + num(bx + 9) + ' ' + num(by + 1) + ' L ' + num(bx + boxW - 9) + ' ' + num(by + 1) + ' Q ' + num(bx + boxW - 1) + ' ' + num(by + 1) + ' ' + num(bx + boxW - 1) + ' ' + num(by + 9) + ' L ' + num(bx + boxW - 1) + ' ' + num(by + headerH) + ' Z" fill="' + pal.head + '"/>';
      svg += '<line x1="' + num(bx) + '" y1="' + num(by + headerH) + '" x2="' + num(bx + boxW) + '" y2="' + num(by + headerH) + '" stroke="' + pal.border + '" stroke-width="1.4"/>';

      const tStr = String(box.title || '');
      const tFont = tStr.length >= 9 ? 10.5 : 12;
      svg += '<text x="' + num(bx + boxW / 2) + '" y="' + num(by + headerH / 2 + 4.5) + '" text-anchor="middle" font-size="' + tFont + '" font-weight="900" fill="' + pal.title + '">' + esc(tStr) + '</text>';

      const items = Array.isArray(box.items) ? box.items : [];
      items.forEach(function (it, i) {
        const label = String(it == null ? '' : it);
        const py = by + headerH + 8 + i * (pillH + pillGap);
        const pw = boxW - 16;
        const px = bx + 8;
        const fontSize = label.length >= 10 ? 9.5 : (label.length >= 8 ? 10.5 : (boxes.length >= 3 && label.length >= 6 ? 10.5 : 11.5));
        svg += '<rect x="' + num(px) + '" y="' + num(py) + '" width="' + num(pw) + '" height="' + pillH + '" rx="6" fill="' + pal.pillBg + '" stroke="' + pal.pillBd + '" stroke-width="1.4"/>';
        svg += '<text x="' + num(bx + boxW / 2) + '" y="' + num(py + pillH / 2 + 4) + '" text-anchor="middle" font-size="' + fontSize + '" font-weight="800" fill="#1E293B">' + esc(label) + '</text>';
      });
    });

    svg += '</svg>';
    return wrapSvg(svg, v.caption);
  }

  /* ---------------------------------------------------------
     2. classify-tagged-cards · 기호(㉠~㉥) 분류 카드 모음
     --------------------------------------------------------- */
  function renderPatternOverlay(pattern, clipId, x, y, w, h, strokeColor) {
    if (pattern === 'stripe') {
      let s = '<g clip-path="url(#' + clipId + ')">';
      for (let sy = y + 6; sy < y + h; sy += 10) {
        s += '<line x1="' + num(x - 4) + '" y1="' + num(sy) + '" x2="' + num(x + w + 4) + '" y2="' + num(sy) + '" stroke="#FFFFFF" stroke-width="4" opacity="0.92"/>';
        s += '<line x1="' + num(x - 4) + '" y1="' + num(sy) + '" x2="' + num(x + w + 4) + '" y2="' + num(sy) + '" stroke="' + strokeColor + '" stroke-width="0.9" opacity="0.45"/>';
      }
      s += '</g>';
      return s;
    }
    if (pattern === 'dot') {
      let s = '<g clip-path="url(#' + clipId + ')">';
      let row = 0;
      for (let dy = y + 9; dy < y + h; dy += 12) {
        const offset = (row % 2 === 1) ? 6 : 0;
        for (let dx = x + 6 + offset; dx < x + w + 4; dx += 13) {
          s += '<circle cx="' + num(dx) + '" cy="' + num(dy) + '" r="3.4" fill="#FFFFFF" stroke="' + strokeColor + '" stroke-width="1"/>';
        }
        row += 1;
      }
      s += '</g>';
      return s;
    }
    return '';
  }

  function renderSockIcon(cx, cy, item) {
    const col = getColorInfo(item.color);
    const clipId = nextUid('sock');
    const ox = cx - 22;
    const oy = cy - 26;
    const d = (
      'M ' + num(ox + 10) + ' ' + num(oy + 4) +
      ' L ' + num(ox + 28) + ' ' + num(oy + 4) +
      ' L ' + num(ox + 28) + ' ' + num(oy + 30) +
      ' Q ' + num(ox + 28) + ' ' + num(oy + 35) + ' ' + num(ox + 34) + ' ' + num(oy + 37) +
      ' Q ' + num(ox + 44) + ' ' + num(oy + 40) + ' ' + num(ox + 42) + ' ' + num(oy + 48) +
      ' Q ' + num(ox + 40) + ' ' + num(oy + 54) + ' ' + num(ox + 30) + ' ' + num(oy + 53) +
      ' L ' + num(ox + 14) + ' ' + num(oy + 48) +
      ' Q ' + num(ox + 9) + ' ' + num(oy + 46) + ' ' + num(ox + 10) + ' ' + num(oy + 38) +
      ' Z'
    );
    let s = '<defs><clipPath id="' + clipId + '"><path d="' + d + '"/></clipPath></defs>';
    s += '<path d="' + d + '" fill="' + col.fill + '" stroke="' + col.stroke + '" stroke-width="2" stroke-linejoin="round"/>';
    s += renderPatternOverlay(item.pattern, clipId, ox + 6, oy + 12, 40, 44, col.stroke);
    // 발목 고무밴드(커프)
    s += '<g clip-path="url(#' + clipId + ')">';
    s += '<rect x="' + num(ox + 8) + '" y="' + num(oy + 3) + '" width="24" height="9" fill="' + col.solid + '" opacity="0.5"/>';
    s += '<line x1="' + num(ox + 8) + '" y1="' + num(oy + 12) + '" x2="' + num(ox + 30) + '" y2="' + num(oy + 12) + '" stroke="' + col.stroke + '" stroke-width="1.3"/>';
    s += '<line x1="' + num(ox + 15) + '" y1="' + num(oy + 4) + '" x2="' + num(ox + 15) + '" y2="' + num(oy + 12) + '" stroke="' + col.stroke + '" stroke-width="0.9" opacity="0.65"/>';
    s += '<line x1="' + num(ox + 22) + '" y1="' + num(oy + 4) + '" x2="' + num(ox + 22) + '" y2="' + num(oy + 12) + '" stroke="' + col.stroke + '" stroke-width="0.9" opacity="0.65"/>';
    s += '</g>';
    // 외곽선 마감
    s += '<path d="' + d + '" fill="none" stroke="' + col.stroke + '" stroke-width="2" stroke-linejoin="round"/>';
    return s;
  }

  function renderButtonIcon(cx, cy, item) {
    const col = getColorInfo(item.color);
    const shape = item.shape || 'circle';
    const holes = Number(item.holes) === 4 ? 4 : 2;
    let s = '';

    if (shape === 'square') {
      s += '<rect x="' + num(cx - 21) + '" y="' + num(cy - 21) + '" width="42" height="42" rx="9" fill="' + col.fill + '" stroke="' + col.stroke + '" stroke-width="2.2"/>';
      s += '<rect x="' + num(cx - 16) + '" y="' + num(cy - 16) + '" width="32" height="32" rx="6" fill="none" stroke="' + col.stroke + '" stroke-width="1.2" opacity="0.65"/>';
    } else if (shape === 'triangle') {
      s += '<path d="M ' + num(cx) + ' ' + num(cy - 24) + ' L ' + num(cx + 24) + ' ' + num(cy + 19) + ' L ' + num(cx - 24) + ' ' + num(cy + 19) + ' Z" fill="' + col.fill + '" stroke="' + col.stroke + '" stroke-width="2.2" stroke-linejoin="round"/>';
      s += '<path d="M ' + num(cx) + ' ' + num(cy - 16) + ' L ' + num(cx + 17) + ' ' + num(cy + 14) + ' L ' + num(cx - 17) + ' ' + num(cy + 14) + ' Z" fill="none" stroke="' + col.stroke + '" stroke-width="1.1" stroke-linejoin="round" opacity="0.6"/>';
    } else {
      s += '<circle cx="' + num(cx) + '" cy="' + num(cy) + '" r="22" fill="' + col.fill + '" stroke="' + col.stroke + '" stroke-width="2.2"/>';
      s += '<circle cx="' + num(cx) + '" cy="' + num(cy) + '" r="17" fill="none" stroke="' + col.stroke + '" stroke-width="1.2" opacity="0.65"/>';
    }

    const hyOff = shape === 'triangle' ? 4 : 0;
    if (holes === 4) {
      const dx = shape === 'triangle' ? 5.2 : 6;
      const dy = shape === 'triangle' ? 5 : 6;
      [
        [cx - dx, cy + hyOff - dy],
        [cx + dx, cy + hyOff - dy],
        [cx - dx, cy + hyOff + dy],
        [cx + dx, cy + hyOff + dy]
      ].forEach(function (pt) {
        s += '<circle cx="' + num(pt[0]) + '" cy="' + num(pt[1]) + '" r="2.8" fill="#FFFFFF" stroke="#1E293B" stroke-width="1.6"/>';
      });
    } else {
      const dx = 6.2;
      s += '<circle cx="' + num(cx - dx) + '" cy="' + num(cy + hyOff) + '" r="3.1" fill="#FFFFFF" stroke="#1E293B" stroke-width="1.6"/>';
      s += '<circle cx="' + num(cx + dx) + '" cy="' + num(cy + hyOff) + '" r="3.1" fill="#FFFFFF" stroke="#1E293B" stroke-width="1.6"/>';
    }
    return s;
  }

  function renderFlagIcon(cx, cy, item) {
    const col = getColorInfo(item.color);
    const clipId = nextUid('flag');
    const poleX = cx - 22;
    const topY = cy - 22;
    const flagW = 46;
    const flagH = 30;
    const shape = item.shape === 'triangle' ? 'triangle' : 'rect';
    const d = shape === 'triangle'
      ? ('M ' + num(poleX) + ' ' + num(topY) + ' L ' + num(poleX + flagW) + ' ' + num(topY + flagH / 2) + ' L ' + num(poleX) + ' ' + num(topY + flagH) + ' Z')
      : ('M ' + num(poleX) + ' ' + num(topY) + ' L ' + num(poleX + flagW) + ' ' + num(topY) + ' L ' + num(poleX + flagW) + ' ' + num(topY + flagH) + ' L ' + num(poleX) + ' ' + num(topY + flagH) + ' Z');

    let s = '<defs><clipPath id="' + clipId + '"><path d="' + d + '"/></clipPath></defs>';
    s += '<path d="' + d + '" fill="' + col.fill + '" stroke="' + col.stroke + '" stroke-width="2" stroke-linejoin="round"/>';
    s += renderPatternOverlay(item.pattern, clipId, poleX, topY, flagW, flagH, col.stroke);
    s += '<path d="' + d + '" fill="none" stroke="' + col.stroke + '" stroke-width="2" stroke-linejoin="round"/>';
    // 깃대
    s += '<line x1="' + num(poleX) + '" y1="' + num(topY - 3) + '" x2="' + num(poleX) + '" y2="' + num(cy + 26) + '" stroke="#334155" stroke-width="3" stroke-linecap="round"/>';
    s += '<circle cx="' + num(poleX) + '" cy="' + num(topY - 4) + '" r="3" fill="#F59E0B" stroke="#78350F" stroke-width="1.2"/>';
    return s;
  }

  function renderClassifyTaggedCards(v) {
    const items = Array.isArray(v && v.items) ? v.items : [];
    if (!items.length) return '';
    const kind = v.kind || 'button';
    const cols = Math.max(1, Math.min(6, Number(v.cols || 3)));
    const rows = Math.ceil(items.length / cols);
    const W = 460;
    const padX = 14;
    const gapX = 10;
    const gapY = 10;
    const cardW = (W - padX * 2 - gapX * (cols - 1)) / cols;
    const cardH = 84;
    const topY = v.title ? 30 : 12;
    const H = topY + rows * cardH + Math.max(0, rows - 1) * gapY + 12;

    let svg = '<svg class="vis-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="기호 분류 카드">';
    svg += '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="12" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.4"/>';
    if (v.title) {
      svg += '<text x="' + num(W / 2) + '" y="20" text-anchor="middle" font-size="12.5" font-weight="900" fill="#1E293B">' + esc(v.title) + '</text>';
    }

    items.forEach(function (it, idx) {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const x = padX + c * (cardW + gapX);
      const y = topY + r * (cardH + gapY);

      svg += '<rect x="' + num(x) + '" y="' + num(y) + '" width="' + num(cardW) + '" height="' + cardH + '" rx="10" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.6"/>';
      if (it.label != null && String(it.label) !== '') {
        svg += '<circle cx="' + num(x + 17) + '" cy="' + num(y + 16) + '" r="11.5" fill="#1E293B"/>';
        svg += '<text x="' + num(x + 17) + '" y="' + num(y + 20.5) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#FFFFFF">' + esc(it.label) + '</text>';
      }

      const cx = x + cardW / 2 + 6;
      const cy = y + cardH / 2 + 4;
      if (kind === 'sock') svg += renderSockIcon(cx, cy, it);
      else if (kind === 'flag') svg += renderFlagIcon(cx, cy, it);
      else svg += renderButtonIcon(cx, cy, it);
    });

    svg += '</svg>';
    return wrapSvg(svg, v.caption);
  }

  /* ---------------------------------------------------------
     3. tally-table · 5개 묶음 세면서 표시하기 표 (A4 컴팩트 높이)
     --------------------------------------------------------- */
  function drawTallyMarks(count, startX, centerY, maxW) {
    const n = Math.max(0, Math.floor(Number(count) || 0));
    if (n === 0) {
      return '<text x="' + num(startX + 12) + '" y="' + num(centerY + 4) + '" font-size="11" font-weight="700" fill="#94A3B8">(없음)</text>';
    }
    const bundles = Math.floor(n / 5);
    const rem = n % 5;
    const barGap = 6.5;
    const bundleW = barGap * 3 + 6;
    const bundleGap = 16;
    const neededW = bundles * (bundleW + bundleGap) + (rem > 0 ? rem * barGap : 0);
    const scale = neededW > maxW ? (maxW / neededW) : 1;

    let s = '';
    const bg = barGap * scale;
    const bStep = (bundleW + bundleGap) * scale;
    const halfH = 9.0;
    let curX = startX;

    for (let b = 0; b < bundles; b++) {
      const x0 = curX;
      const x3 = x0 + 3 * bg;
      for (let i = 0; i < 4; i++) {
        const lx = x0 + i * bg;
        s += '<line x1="' + num(lx) + '" y1="' + num(centerY - halfH) + '" x2="' + num(lx) + '" y2="' + num(centerY + halfH) + '" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round"/>';
      }
      // 대각선(5번째 묶음 표시)
      s += '<line x1="' + num(x0 - 4 * scale) + '" y1="' + num(centerY + halfH - 1.5) + '" x2="' + num(x3 + 4 * scale) + '" y2="' + num(centerY - halfH + 1.5) + '" stroke="#DC2626" stroke-width="2.3" stroke-linecap="round"/>';
      curX += bStep;
    }

    for (let r = 0; r < rem; r++) {
      const lx = curX + r * bg;
      s += '<line x1="' + num(lx) + '" y1="' + num(centerY - halfH) + '" x2="' + num(lx) + '" y2="' + num(centerY + halfH) + '" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round"/>';
    }
    return s;
  }

  function renderTallyTable(v) {
    const rows = Array.isArray(v && v.rows) ? v.rows : [];
    if (!rows.length) return '';

    const showCountCol = !!v.showCountCol;
    const hasTotal = v.totalVal != null && String(v.totalVal) !== '';
    const W = 468;
    const padX = 10;
    const tableW = W - padX * 2;
    const col1W = 94;
    const col3W = showCountCol ? 82 : 0;
    const col2W = tableW - col1W - col3W;
    const topY = v.title ? 26 : 8;
    const headH = 24;
    const rowH = 30;
    const footH = hasTotal ? 24 : 0;
    const tableH = headH + rows.length * rowH + footH;
    const H = topY + tableH + 8;

    const headLabel = v.headLabel || '항목';
    const tallyHead = v.tallyHead || '세면서 표시하기 (한 묶음 = 5개)';
    const countHead = v.countHead || '수';

    let svg = '<svg class="vis-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="세면서 표시하기 표">';
    svg += '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="10" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.4"/>';
    if (v.title) {
      svg += '<text x="' + num(W / 2) + '" y="18" text-anchor="middle" font-size="12" font-weight="900" fill="#1E293B">' + esc(v.title) + '</text>';
    }

    // 헤더 배경
    svg += '<rect x="' + padX + '" y="' + topY + '" width="' + tableW + '" height="' + headH + '" fill="#DBEAFE"/>';
    svg += '<text x="' + num(padX + col1W / 2) + '" y="' + num(topY + headH / 2 + 4) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#1E3A8A">' + esc(headLabel) + '</text>';
    svg += '<text x="' + num(padX + col1W + col2W / 2) + '" y="' + num(topY + headH / 2 + 4) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#1E3A8A">' + esc(tallyHead) + '</text>';
    if (showCountCol) {
      svg += '<text x="' + num(padX + col1W + col2W + col3W / 2) + '" y="' + num(topY + headH / 2 + 4) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#1E3A8A">' + esc(countHead) + '</text>';
    }

    rows.forEach(function (row, idx) {
      const ry = topY + headH + idx * rowH;
      const bg = idx % 2 === 1 ? '#F8FAFC' : '#FFFFFF';
      svg += '<rect x="' + padX + '" y="' + ry + '" width="' + tableW + '" height="' + rowH + '" fill="' + bg + '"/>';
      svg += '<line x1="' + padX + '" y1="' + ry + '" x2="' + (padX + tableW) + '" y2="' + ry + '" stroke="#94A3B8" stroke-width="1.2"/>';

      // Col 1: 항목 라벨
      svg += '<text x="' + num(padX + col1W / 2) + '" y="' + num(ry + rowH / 2 + 4) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#1E293B">' + esc(row.label || '') + '</text>';

      // Col 2: 탈리 / 찢어진 칸 / 빈칸
      const c2x = padX + col1W;
      if (row.torn) {
        const tx = c2x + 8;
        const ty = ry + 4;
        const tw = col2W - 16;
        const th = rowH - 8;
        const jagged = (
          'M ' + num(tx) + ' ' + num(ty) +
          ' L ' + num(tx + tw * 0.25) + ' ' + num(ty + 2.5) +
          ' L ' + num(tx + tw * 0.5) + ' ' + num(ty - 1) +
          ' L ' + num(tx + tw * 0.78) + ' ' + num(ty + 2.5) +
          ' L ' + num(tx + tw) + ' ' + num(ty) +
          ' L ' + num(tx + tw - 2) + ' ' + num(ty + th * 0.5) +
          ' L ' + num(tx + tw) + ' ' + num(ty + th) +
          ' L ' + num(tx + tw * 0.72) + ' ' + num(ty + th - 2.5) +
          ' L ' + num(tx + tw * 0.45) + ' ' + num(ty + th + 1) +
          ' L ' + num(tx + tw * 0.2) + ' ' + num(ty + th - 2.5) +
          ' L ' + num(tx) + ' ' + num(ty + th) +
          ' L ' + num(tx + 3) + ' ' + num(ty + th * 0.5) +
          ' Z'
        );
        svg += '<path d="' + jagged + '" fill="#FEF3C7" stroke="#D97706" stroke-width="1.5" stroke-dasharray="4 2"/>';
        svg += '<text x="' + num(c2x + col2W / 2) + '" y="' + num(ry + rowH / 2 + 4) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#B45309">' + esc(row.tornText || '찢어진 칸') + '</text>';
      } else if (row.blankTally) {
        svg += '<rect x="' + num(c2x + 8) + '" y="' + num(ry + 4) + '" width="' + num(col2W - 16) + '" height="' + (rowH - 8) + '" rx="4" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1.3" stroke-dasharray="4 3"/>';
      } else {
        svg += drawTallyMarks(row.count, c2x + 20, ry + rowH / 2, col2W - 34);
      }

      // Col 3: 수량 열
      if (showCountCol) {
        const c3x = padX + col1W + col2W;
        if (row.shownCount === 'blank') {
          svg += '<rect x="' + num(c3x + 12) + '" y="' + num(ry + 5) + '" width="' + num(col3W - 24) + '" height="' + (rowH - 10) + '" rx="4" fill="#FFFFFF" stroke="#64748B" stroke-width="1.4" stroke-dasharray="3 2"/>';
        } else {
          const val = row.shownCount != null ? String(row.shownCount) : (row.count != null ? (row.count + '개') : '');
          svg += '<text x="' + num(c3x + col3W / 2) + '" y="' + num(ry + rowH / 2 + 4) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#0F172A">' + esc(val) + '</text>';
        }
      }
    });

    if (hasTotal) {
      const fy = topY + headH + rows.length * rowH;
      svg += '<rect x="' + padX + '" y="' + fy + '" width="' + tableW + '" height="' + footH + '" fill="#F1F5F9"/>';
      svg += '<line x1="' + padX + '" y1="' + fy + '" x2="' + (padX + tableW) + '" y2="' + fy + '" stroke="#475569" stroke-width="1.5"/>';
      svg += '<text x="' + num(padX + col1W / 2) + '" y="' + num(fy + footH / 2 + 4) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="#0F172A">합계</text>';
      if (showCountCol) {
        svg += '<text x="' + num(padX + col1W + col2W + col3W / 2) + '" y="' + num(fy + footH / 2 + 4) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#1D4ED8">' + esc(v.totalVal) + '</text>';
      } else {
        svg += '<text x="' + num(padX + col1W + col2W / 2) + '" y="' + num(fy + footH / 2 + 4) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#1D4ED8">전체 ' + esc(v.totalVal) + '</text>';
      }
    }

    // 세로 구분선 & 외곽선
    svg += '<line x1="' + (padX + col1W) + '" y1="' + topY + '" x2="' + (padX + col1W) + '" y2="' + (topY + tableH) + '" stroke="#64748B" stroke-width="1.3"/>';
    if (showCountCol) {
      svg += '<line x1="' + (padX + col1W + col2W) + '" y1="' + topY + '" x2="' + (padX + col1W + col2W) + '" y2="' + (topY + tableH) + '" stroke="#64748B" stroke-width="1.3"/>';
    }
    svg += '<rect x="' + padX + '" y="' + topY + '" width="' + tableW + '" height="' + tableH + '" fill="none" stroke="#334155" stroke-width="1.8"/>';
    svg += '</svg>';
    return wrapSvg(svg, v.caption);
  }

  /* ---------------------------------------------------------
     4. jogakbo-patch · 전통 조각보 격자 도판 + 범례 (A4 컴팩트 높이)
     --------------------------------------------------------- */
  function renderJogakboPatch(v) {
    const grid = Array.isArray(v && v.grid) ? v.grid : [];
    if (!grid.length || !Array.isArray(grid[0]) || !grid[0].length) return '';

    const rCnt = grid.length;
    const cCnt = grid[0].length;
    const legend = Array.isArray(v.legend) ? v.legend : [];
    const cellW = 46;
    const cellH = 28;
    const gridW = cCnt * cellW;
    const gridH = rCnt * cellH;
    const padX = 20;
    const W = Math.max(280, gridW + padX * 2);
    const startX = (W - gridW) / 2;
    const topY = v.title ? 26 : 10;
    const legendH = legend.length ? 26 : 0;
    const H = topY + gridH + legendH + 10;
    const maxW = Math.min(260, W);

    let svg = '<svg class="vis-svg" style="max-width:' + maxW + 'px;" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="전통 조각보 색깔 격자">';
    svg += '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="10" fill="#FFFBEB" stroke="#E2E8F0" stroke-width="1.4"/>';
    if (v.title) {
      svg += '<text x="' + num(W / 2) + '" y="18" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1E293B">' + esc(v.title) + '</text>';
    }

    // 조각보 외곽 천 테두리
    svg += '<rect x="' + num(startX - 3.5) + '" y="' + num(topY - 3.5) + '" width="' + num(gridW + 7) + '" height="' + num(gridH + 7) + '" rx="5" fill="#FEF3C7" stroke="#92400E" stroke-width="1.8"/>';

    grid.forEach(function (row, r) {
      (Array.isArray(row) ? row : []).forEach(function (cell, c) {
        const col = getColorInfo(cell);
        const x = startX + c * cellW;
        const y = topY + r * cellH;
        svg += '<rect x="' + num(x) + '" y="' + num(y) + '" width="' + cellW + '" height="' + cellH + '" fill="' + col.fill + '" stroke="#78350F" stroke-width="1.4"/>';
        // 조각보 바느질 땀선 장식
        svg += '<rect x="' + num(x + 2.5) + '" y="' + num(y + 2.5) + '" width="' + (cellW - 5) + '" height="' + (cellH - 5) + '" fill="none" stroke="' + col.stroke + '" stroke-width="0.9" stroke-dasharray="3 2.5" opacity="0.6"/>';
        if (col.short) {
          svg += '<circle cx="' + num(x + cellW / 2) + '" cy="' + num(y + cellH / 2) + '" r="8.8" fill="#FFFFFF" fill-opacity="0.84" stroke="' + col.stroke + '" stroke-width="1.1"/>';
          svg += '<text x="' + num(x + cellW / 2) + '" y="' + num(y + cellH / 2 + 3.6) + '" text-anchor="middle" font-size="10.5" font-weight="900" fill="' + col.text + '">' + esc(col.short) + '</text>';
        }
      });
    });

    if (legend.length) {
      const ly = topY + gridH + 17;
      const itemW = 74;
      const totalLW = legend.length * itemW;
      const lx0 = (W - totalLW) / 2;
      legend.forEach(function (ck, idx) {
        const col = getColorInfo(ck);
        const ix = lx0 + idx * itemW;
        svg += '<rect x="' + num(ix + 5) + '" y="' + num(ly - 6.5) + '" width="13" height="13" rx="3" fill="' + col.fill + '" stroke="' + col.stroke + '" stroke-width="1.4"/>';
        const txt = col.short ? (col.label + '(' + col.short + ')') : col.label;
        svg += '<text x="' + num(ix + 22) + '" y="' + num(ly + 3.5) + '" text-anchor="start" font-size="10.8" font-weight="800" fill="#1E293B">' + esc(txt) + '</text>';
      });
    }

    svg += '</svg>';
    return wrapSvg(svg, v.caption);
  }

  MathBank.visuals.register('classify-boxes', renderClassifyBoxes);
  MathBank.visuals.register('classify-tagged-cards', renderClassifyTaggedCards);
  MathBank.visuals.register('tally-table', renderTallyTable);
  MathBank.visuals.register('jogakbo-patch', renderJogakboPatch);
})(window);
