/* =========================================================
   js/core/visuals-measure.js · 초등 1~3학년 길이·측정 확장 도판 플러그인
   - visuals.js / visuals-var.js 무수정 확장 (파일 비대화 방지)
   - 중복 로드 가드 포함: index.html 및 grades/manifest.json 동시 안전
   - 확장 도판:
     1) clip-measure  : single-estimate(단위 1개 어림) / gap(빈틈) / overlap(겹침) / dual-unit(2단위 동시)
     2) ruler-measure : objects[] 복수 물건(inline 이어놓기 / stacked 1자 위 2물건)
     3) ruler-error   : sparse(눈금 일부만 남은 낡은 자) / draw-guide(PDF 선 긋기·색칠 가이드)
     4) string-compare: curved-vs-straight(굽은 끈 vs 곧은 끈) / folded-ruler(반으로 접은 끈) / staggered-bars(끝 어긋난 막대)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  if (MathBank._visualsMeasureLoaded) return;
  if (!MathBank.visuals || typeof MathBank.visuals.render !== 'function') return;
  MathBank._visualsMeasureLoaded = true;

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

  function drawUnitPiece(x, y, w, h, unitName, opacity) {
    const opAttr = opacity != null ? (' fill-opacity="' + opacity + '"') : '';
    const innerW = Math.max(8, w);
    if (unitName === '클립' || unitName === '종이집게') {
      const rx = Math.min(h / 2, innerW / 2);
      const inset = Math.min(7, innerW * 0.22);
      return (
        '<rect x="' + num(x) + '" y="' + num(y) + '" width="' + num(innerW) + '" height="' + num(h) + '" rx="' + num(rx) + '" fill="#E0F2FE"' + opAttr + ' stroke="#0284C7" stroke-width="1.9"/>' +
        '<rect x="' + num(x + inset) + '" y="' + num(y + 4.5) + '" width="' + num(Math.max(4, innerW - inset * 2)) + '" height="' + num(Math.max(4, h - 9)) + '" rx="' + num(Math.max(2, (h - 9) / 2)) + '" fill="none" stroke="#0369A1" stroke-width="1.3"/>'
      );
    }
    if (unitName === '바둑돌') {
      const cx = x + innerW / 2;
      const cy = y + h / 2;
      const r = Math.min(innerW, h) * 0.45;
      return '<circle cx="' + num(cx) + '" cy="' + num(cy) + '" r="' + num(r) + '" fill="#E2E8F0"' + opAttr + ' stroke="#334155" stroke-width="1.8"/>';
    }
    // 지우개·딱풀·막대 기본 블록 (슬리브 장식 포함)
    const sleeveX = x + innerW * 0.56;
    const sleeveW = innerW * 0.44;
    return (
      '<rect x="' + num(x) + '" y="' + num(y) + '" width="' + num(innerW) + '" height="' + num(h) + '" rx="4" fill="#FEF08A"' + opAttr + ' stroke="#CA8A04" stroke-width="1.7"/>' +
      '<rect x="' + num(sleeveX) + '" y="' + num(y) + '" width="' + num(sleeveW) + '" height="' + num(h) + '" rx="3" fill="#93C5FD"' + opAttr + ' stroke="#2563EB" stroke-width="1.4"/>'
    );
  }

  /* ---------------------------------------------------------
     1. clip-measure 확장 (single-estimate / gap / overlap / dual-unit)
     --------------------------------------------------------- */
  function renderClipMeasureExt(v) {
    const mode = v.mode || 'single-estimate';

    if (mode === 'dual-unit') {
      const W = 470, H = 134;
      const labW = 76;
      const x1 = labW + 10;
      const x2 = W - 22;
      const totalW = x2 - x1;
      const topName = v.topUnitName || '클립';
      const topCnt = Math.max(2, Math.min(10, Number(v.topCount || 6)));
      const botName = v.bottomUnitName || '지우개';
      const botCnt = Math.max(2, Math.min(10, Number(v.bottomCount || 3)));
      const objLabel = v.objLabel || '색연필';

      let svg = '<svg class="vis-svg vis-clipm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="두 가지 단위로 길이 재기">';
      // 좌우 정렬 보조선
      svg += '<line x1="' + num(x1) + '" y1="10" x2="' + num(x1) + '" y2="122" stroke="#94A3B8" stroke-width="1.4" stroke-dasharray="3 2"/>';
      svg += '<line x1="' + num(x2) + '" y1="10" x2="' + num(x2) + '" y2="122" stroke="#94A3B8" stroke-width="1.4" stroke-dasharray="3 2"/>';

      // 위쪽 단위
      svg += '<text x="' + num(labW / 2 + 4) + '" y="30" text-anchor="middle" font-size="11.5" font-weight="900" fill="#0369A1">' + esc(topName) + '</text>';
      const topStep = totalW / topCnt;
      for (let i = 0; i < topCnt; i++) {
        svg += drawUnitPiece(x1 + i * topStep + 1.5, 16, topStep - 3, 19, topName);
      }

      // 가운데 물건 막대
      svg += '<rect x="' + num(x1) + '" y="50" width="' + num(totalW) + '" height="26" rx="5" fill="#FB923C" stroke="#C2410C" stroke-width="2"/>';
      svg += '<text x="' + num((x1 + x2) / 2) + '" y="67.5" text-anchor="middle" font-size="12.5" font-weight="900" fill="#FFFFFF">' + esc(objLabel) + '</text>';

      // 아래쪽 단위
      svg += '<text x="' + num(labW / 2 + 4) + '" y="106" text-anchor="middle" font-size="11.5" font-weight="900" fill="#854D0E">' + esc(botName) + '</text>';
      const botStep = totalW / botCnt;
      for (let j = 0; j < botCnt; j++) {
        svg += drawUnitPiece(x1 + j * botStep + 1.5, 92, botStep - 3, 21, botName);
      }

      svg += '</svg>';
      return '<div class="vis-box">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
    }

    if (mode === 'cm-tiles') {
      const W = 460, H = 96;
      const padX = 28;
      const count = Math.max(2, Math.min(10, Number(v.count || 6)));
      const totalW = W - padX * 2;
      const stepW = totalW / count;
      const objLabel = v.objLabel || '색연필';
      let svg = '<svg class="vis-svg vis-clipm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="1 cm 막대로 길이 재기">';
      svg += '<rect x="' + padX + '" y="12" width="' + totalW + '" height="24" rx="5" fill="#F472B6" stroke="#BE185D" stroke-width="2"/>';
      svg += '<text x="' + num(W / 2) + '" y="28.5" text-anchor="middle" font-size="12.5" font-weight="900" fill="#FFFFFF">' + esc(objLabel) + '</text>';
      for (let i = 0; i < count; i++) {
        const tx = padX + i * stepW;
        const fill = (i % 2 === 0) ? '#DBEAFE' : '#BFDBFE';
        svg += '<rect x="' + num(tx + 0.8) + '" y="46" width="' + num(stepW - 1.6) + '" height="22" rx="3" fill="' + fill + '" stroke="#2563EB" stroke-width="1.6"/>';
        if (stepW >= 34) {
          svg += '<text x="' + num(tx + stepW / 2) + '" y="60.5" text-anchor="middle" font-size="9.5" font-weight="900" fill="#1E3A8A">1 cm</text>';
        }
      }
      svg += '<text x="' + num(W / 2) + '" y="86" text-anchor="middle" font-size="11" font-weight="900" fill="#475569">' + esc(v.caption || '파란 막대 1개의 길이 = 1 cm') + '</text>';
      svg += '</svg>';
      return '<div class="vis-box">' + svg + '</div>';
    }

    if (mode === 'single-estimate') {
      const W = 460, H = 98;
      const padX = 28;
      const totalW = W - padX * 2;
      const ratio = Math.max(2, Math.min(7, Number(v.ratio || 4)));
      const unitW = totalW / ratio;
      const unitName = v.unitName || '종이집게';
      const objLabel = v.objLabel || '붓';

      let svg = '<svg class="vis-svg vis-clipm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="단위 1개로 길이 어림하기">';
      svg += '<line x1="' + padX + '" y1="10" x2="' + padX + '" y2="74" stroke="#64748B" stroke-width="1.5" stroke-dasharray="3 2"/>';
      svg += '<rect x="' + padX + '" y="14" width="' + totalW + '" height="24" rx="5" fill="#FB923C" stroke="#C2410C" stroke-width="2"/>';
      svg += '<text x="' + num(W / 2) + '" y="30.5" text-anchor="middle" font-size="12.5" font-weight="900" fill="#FFFFFF">' + esc(objLabel) + '</text>';

      // 기준 단위 딱 1개만 좌측 정렬
      svg += drawUnitPiece(padX + 1, 48, unitW - 2, 21, unitName);
      // 나머지 공간 안내 점선 (눈금 분할 없음)
      svg += '<line x1="' + num(padX + unitW + 4) + '" y1="58.5" x2="' + num(padX + totalW) + '" y2="58.5" stroke="#CBD5E1" stroke-width="2" stroke-dasharray="5 4"/>';
      svg += '<line x1="' + num(padX + totalW) + '" y1="42" x2="' + num(padX + totalW) + '" y2="66" stroke="#94A3B8" stroke-width="1.4" stroke-dasharray="3 2"/>';
      svg += '<text x="' + num(W / 2) + '" y="89" text-anchor="middle" font-size="11.5" font-weight="900" fill="#475569">' + esc(v.caption || ('단위 1개: ' + unitName)) + '</text>';
      svg += '</svg>';
      return '<div class="vis-box">' + svg + '</div>';
    }

    // mode === 'gap' | 'overlap'
    const W = 460, H = 100;
    const padX = 28;
    const totalW = W - padX * 2;
    const count = Math.max(3, Math.min(7, Number(v.count || 5)));
    const unitName = v.unitName || '클립';
    const objLabel = v.objLabel || '색연필';

    let svg = '<svg class="vis-svg vis-clipm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="임의 단위 잘못 놓기 그림">';
    svg += '<rect x="' + padX + '" y="12" width="' + totalW + '" height="24" rx="5" fill="#FB923C" stroke="#C2410C" stroke-width="2"/>';
    svg += '<text x="' + num(W / 2) + '" y="28.5" text-anchor="middle" font-size="12.5" font-weight="900" fill="#FFFFFF">' + esc(objLabel) + '</text>';

    if (mode === 'gap') {
      const gapW = 16;
      const pieceW = (totalW - gapW * (count - 1)) / count;
      for (let i = 0; i < count; i++) {
        const x = padX + i * (pieceW + gapW);
        svg += drawUnitPiece(x, 48, pieceW, 21, unitName);
        if (i < count - 1) {
          const gx = x + pieceW + 2;
          svg += '<rect x="' + num(gx) + '" y="51" width="' + num(gapW - 4) + '" height="15" rx="3" fill="#FEE2E2" stroke="#EF4444" stroke-width="1.1" stroke-dasharray="2 2"/>';
        }
      }
    } else {
      // overlap: 인접 단위가 약 24% 겹치도록 배치
      const overlapRatio = 0.24;
      const denom = count - (count - 1) * overlapRatio;
      const pieceW = totalW / denom;
      const stepW = pieceW * (1 - overlapRatio);
      for (let i = 0; i < count; i++) {
        const x = padX + i * stepW;
        const yOff = (i % 2 === 0) ? 46 : 51;
        svg += drawUnitPiece(x, yOff, pieceW, 20, unitName, '0.84');
      }
    }

    const cap = v.caption || ('놓은 ' + unitName + ': ' + count + '개');
    svg += '<text x="' + num(W / 2) + '" y="91" text-anchor="middle" font-size="11.5" font-weight="900" fill="#475569">' + esc(cap) + '</text>';
    svg += '</svg>';
    return '<div class="vis-box">' + svg + '</div>';
  }

  /* ---------------------------------------------------------
     2. ruler-measure 복수 물건 확장 (objects[])
     --------------------------------------------------------- */
  function renderRulerMultiObjects(v) {
    const minVal = v.minVal != null ? Number(v.minVal) : 0;
    const maxVal = v.maxVal != null ? Number(v.maxVal) : 12;
    const step = Number(v.step) || 1;
    const span = Math.max(1, maxVal - minVal);
    const objects = Array.isArray(v.objects) ? v.objects : [];
    const layout = v.layout === 'stacked' ? 'stacked' : 'inline';

    const W = 500;
    const padX = 28;
    const rulerW = W - padX * 2;
    const rulerH = 44;
    const rowStep = 28;
    const rulerY = layout === 'stacked' ? (16 + objects.length * rowStep) : 52;
    const H = rulerY + rulerH + 14;

    function xOf(val) {
      return padX + ((val - minVal) / span) * rulerW;
    }

    const palette = [
      { bg: '#F472B6', st: '#BE185D' },
      { bg: '#38BDF8', st: '#0369A1' },
      { bg: '#34D399', st: '#047857' }
    ];

    let svg = '<svg class="vis-svg vis-ruler" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="눈금자와 여러 물건">';

    objects.forEach(function (obj, idx) {
      const sVal = Number(obj.startVal != null ? obj.startVal : 0);
      const eVal = Number(obj.endVal != null ? obj.endVal : sVal + 4);
      const x1 = xOf(sVal);
      const x2 = xOf(eVal);
      const ow = Math.max(16, x2 - x1);
      const pal = palette[idx % palette.length];
      const col = obj.color || obj.objColor || pal.bg;
      const st = obj.stroke || obj.objStroke || pal.st;
      const oy = layout === 'stacked' ? (10 + idx * rowStep) : 16;

      svg += '<line x1="' + num(x1) + '" y1="' + (oy + 10) + '" x2="' + num(x1) + '" y2="' + rulerY + '" stroke="' + st + '" stroke-width="1.5" stroke-dasharray="3 2"/>';
      svg += '<line x1="' + num(x2) + '" y1="' + (oy + 10) + '" x2="' + num(x2) + '" y2="' + rulerY + '" stroke="' + st + '" stroke-width="1.5" stroke-dasharray="3 2"/>';

      if (obj.shape === 'pencil') {
        const bw = Math.max(10, ow - 14);
        svg += '<rect x="' + num(x1) + '" y="' + oy + '" width="' + num(bw) + '" height="20" rx="3" fill="' + col + '" stroke="' + st + '" stroke-width="1.8"/>';
        svg += '<polygon points="' + num(x1 + bw) + ',' + oy + ' ' + num(x2) + ',' + (oy + 10) + ' ' + num(x1 + bw) + ',' + (oy + 20) + '" fill="#FDE68A" stroke="' + st + '" stroke-width="1.8"/>';
        svg += '<polygon points="' + num(x2 - 5) + ',' + (oy + 7) + ' ' + num(x2) + ',' + (oy + 10) + ' ' + num(x2 - 5) + ',' + (oy + 13) + '" fill="#1E293B"/>';
      } else {
        svg += '<rect x="' + num(x1) + '" y="' + oy + '" width="' + num(ow) + '" height="20" rx="5" fill="' + col + '" stroke="' + st + '" stroke-width="1.8"/>';
      }

      if (obj.label) {
        const cx = (x1 + x2) / 2;
        svg += '<text x="' + num(cx) + '" y="' + (oy + 14) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="#FFFFFF">' + esc(obj.label) + '</text>';
      }
    });

    svg += '<rect x="' + (padX - 10) + '" y="' + rulerY + '" width="' + (rulerW + 20) + '" height="' + rulerH + '" rx="5" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/>';

    const subCount = v.subTicks || (step === 1 ? 2 : 5);
    const totalMajor = Math.round(span / step);
    for (let i = 0; i <= totalMajor; i++) {
      const val = minVal + i * step;
      const x = xOf(val);
      svg += '<line x1="' + num(x) + '" y1="' + rulerY + '" x2="' + num(x) + '" y2="' + (rulerY + 16) + '" stroke="#78350F" stroke-width="1.8"/>';
      svg += '<text x="' + num(x) + '" y="' + (rulerY + 34) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="#451A03">' + val + '</text>';
      if (i < totalMajor && subCount > 1) {
        for (let s = 1; s < subCount; s++) {
          const sx = xOf(val + (step * s) / subCount);
          const sh = (subCount % 2 === 0 && s === subCount / 2) ? 10 : 6;
          svg += '<line x1="' + num(sx) + '" y1="' + rulerY + '" x2="' + num(sx) + '" y2="' + (rulerY + sh) + '" stroke="#B45309" stroke-width="1.1"/>';
        }
      }
    }

    svg += '<text x="' + (padX + rulerW + 8) + '" y="' + (rulerY - 6) + '" text-anchor="end" font-size="10.5" font-weight="900" fill="#92400E">(' + esc(v.unitLabel || 'cm') + ')</text>';
    svg += '</svg>';
    return '<div class="vis-box">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
  }

  /* ---------------------------------------------------------
     3. ruler-error 확장 (sparse 낡은 자 / draw-guide 작도 자)
     --------------------------------------------------------- */
  function renderRulerErrorExt(v) {
    const mode = v.mode || 'sparse';
    const minVal = v.minVal != null ? Number(v.minVal) : 0;
    const maxVal = v.maxVal != null ? Number(v.maxVal) : 12;
    const span = Math.max(1, maxVal - minVal);
    const W = 500;
    const padX = 28;
    const rulerW = W - padX * 2;

    function xOf(val) {
      return padX + ((val - minVal) / span) * rulerW;
    }

    if (mode === 'sparse') {
      const H = 84;
      const rulerY = 22, rulerH = 46;
      const marks = Array.isArray(v.marks) ? v.marks.map(Number) : [2, 5, 9];
      const markSet = {};
      marks.forEach(function (m) { markSet[m] = true; });

      let svg = '<svg class="vis-svg vv-rerr-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="눈금이 일부만 남은 낡은 자">';
      svg += '<rect x="' + (padX - 10) + '" y="' + rulerY + '" width="' + (rulerW + 20) + '" height="' + rulerH + '" rx="6" fill="#FEF3C7" stroke="#B45309" stroke-width="2"/>';

      for (let val = minVal; val <= maxVal; val++) {
        const x = xOf(val);
        if (markSet[val]) {
          svg += '<line x1="' + num(x) + '" y1="' + rulerY + '" x2="' + num(x) + '" y2="' + (rulerY + 18) + '" stroke="#9A3412" stroke-width="2.4"/>';
          svg += '<text x="' + num(x) + '" y="' + (rulerY + 36) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#7C2D12">' + val + '</text>';
        } else {
          // 지워진 흔적 (아주 연한 짧은 선)
          svg += '<line x1="' + num(x) + '" y1="' + rulerY + '" x2="' + num(x) + '" y2="' + (rulerY + 6) + '" stroke="#E2D3A8" stroke-width="1.2" stroke-dasharray="2 2"/>';
        }
      }
      svg += '<text x="' + (padX + rulerW + 6) + '" y="' + (rulerY - 6) + '" text-anchor="end" font-size="10.5" font-weight="900" fill="#92400E">(' + esc(v.unitLabel || 'cm') + ')</text>';
      svg += '</svg>';
      return '<div class="vis-box">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
    }

    // mode === 'draw-guide' (PDF 전용: 점선 선 긋기 / 빈 막대 색칠하기)
    const H = 108;
    const rulerY = 50, rulerH = 44;
    const startVal = Number(v.startVal != null ? v.startVal : 0);
    const guideStyle = v.guideStyle === 'color-bar' ? 'color-bar' : 'line-dot';
    const xStart = xOf(startVal);
    const xEnd = xOf(maxVal);

    let svg = '<svg class="vis-svg vv-rerr-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="길이 선 긋기 자">';

    if (guideStyle === 'color-bar') {
      const barW = Math.max(30, xEnd - xStart);
      svg += '<rect x="' + num(xStart) + '" y="16" width="' + num(barW) + '" height="22" rx="4" fill="#FFFFFF" stroke="#64748B" stroke-width="1.8" stroke-dasharray="4 3"/>';
      svg += '<line x1="' + num(xStart) + '" y1="16" x2="' + num(xStart) + '" y2="' + rulerY + '" stroke="#DC2626" stroke-width="1.8" stroke-dasharray="3 2"/>';
      svg += '<circle cx="' + num(xStart) + '" cy="27" r="3.5" fill="#DC2626"/>';
    } else {
      svg += '<line x1="' + num(xStart) + '" y1="28" x2="' + num(xEnd) + '" y2="28" stroke="#94A3B8" stroke-width="2" stroke-dasharray="4 4"/>';
      svg += '<line x1="' + num(xStart) + '" y1="28" x2="' + num(xStart) + '" y2="' + rulerY + '" stroke="#DC2626" stroke-width="1.6" stroke-dasharray="3 2"/>';
      svg += '<circle cx="' + num(xStart) + '" cy="28" r="4.5" fill="#DC2626"/>';
      svg += '<text x="' + num(xStart) + '" y="16" text-anchor="middle" font-size="10.5" font-weight="900" fill="#DC2626">시작</text>';
    }

    svg += '<rect x="' + (padX - 10) + '" y="' + rulerY + '" width="' + (rulerW + 20) + '" height="' + rulerH + '" rx="5" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/>';
    for (let val = minVal; val <= maxVal; val++) {
      const x = xOf(val);
      svg += '<line x1="' + num(x) + '" y1="' + rulerY + '" x2="' + num(x) + '" y2="' + (rulerY + 16) + '" stroke="#78350F" stroke-width="1.8"/>';
      svg += '<text x="' + num(x) + '" y="' + (rulerY + 34) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="#451A03">' + val + '</text>';
      if (val < maxVal) {
        const xm = xOf(val + 0.5);
        svg += '<line x1="' + num(xm) + '" y1="' + rulerY + '" x2="' + num(xm) + '" y2="' + (rulerY + 10) + '" stroke="#B45309" stroke-width="1.1"/>';
      }
    }
    svg += '<text x="' + (padX + rulerW + 6) + '" y="' + (rulerY - 6) + '" text-anchor="end" font-size="10.5" font-weight="900" fill="#92400E">(' + esc(v.unitLabel || 'cm') + ')</text>';
    svg += '</svg>';
    return '<div class="vis-box">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
  }

  /* ---------------------------------------------------------
     4. string-compare 신규 도판 (굽은 끈 / 접은 끈 / 어긋난 막대)
     --------------------------------------------------------- */
  function renderStringCompare(v) {
    const mode = v.mode || 'curved-vs-straight';

    if (mode === 'folded-ruler') {
      const minVal = v.minVal != null ? Number(v.minVal) : 0;
      const maxVal = v.maxVal != null ? Number(v.maxVal) : 12;
      const startVal = Number(v.startVal != null ? v.startVal : 2);
      const endVal = Number(v.endVal != null ? v.endVal : 8);
      const span = Math.max(1, maxVal - minVal);
      const W = 500, H = 122;
      const padX = 28;
      const rulerW = W - padX * 2;
      const rulerY = 66, rulerH = 44;

      function xOf(val) {
        return padX + ((val - minVal) / span) * rulerW;
      }

      const x1 = xOf(startVal);
      const x2 = xOf(endVal);
      const col = v.color || '#2563EB';
      const foldPath = 'M ' + num(x2) + ' 24 L ' + num(x1 + 8) + ' 24 C ' + num(x1 - 5) + ' 24 ' + num(x1 - 5) + ' 44 ' + num(x1 + 8) + ' 44 L ' + num(x2) + ' 44';

      let svg = '<svg class="vis-svg vis-ruler" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="반으로 접어 잰 끈 그림">';
      svg += '<line x1="' + num(x1) + '" y1="20" x2="' + num(x1) + '" y2="' + rulerY + '" stroke="#EF4444" stroke-width="1.6" stroke-dasharray="3 2"/>';
      svg += '<line x1="' + num(x2) + '" y1="20" x2="' + num(x2) + '" y2="' + rulerY + '" stroke="#EF4444" stroke-width="1.6" stroke-dasharray="3 2"/>';
      svg += '<path d="' + foldPath + '" fill="none" stroke="' + col + '" stroke-width="4.5" stroke-linecap="round"/>';
      svg += '<circle cx="' + num(x2) + '" cy="24" r="3.2" fill="' + col + '"/>';
      svg += '<circle cx="' + num(x2) + '" cy="44" r="3.2" fill="' + col + '"/>';
      svg += '<text x="' + num((x1 + x2) / 2) + '" y="14" text-anchor="middle" font-size="11" font-weight="900" fill="#1E3A8A">' + esc(v.objLabel || '반으로 접은 끈') + '</text>';

      svg += '<rect x="' + (padX - 10) + '" y="' + rulerY + '" width="' + (rulerW + 20) + '" height="' + rulerH + '" rx="5" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/>';
      for (let val = minVal; val <= maxVal; val++) {
        const x = xOf(val);
        svg += '<line x1="' + num(x) + '" y1="' + rulerY + '" x2="' + num(x) + '" y2="' + (rulerY + 16) + '" stroke="#78350F" stroke-width="1.8"/>';
        svg += '<text x="' + num(x) + '" y="' + (rulerY + 34) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="#451A03">' + val + '</text>';
        if (val < maxVal) {
          const xm = xOf(val + 0.5);
          svg += '<line x1="' + num(xm) + '" y1="' + rulerY + '" x2="' + num(xm) + '" y2="' + (rulerY + 10) + '" stroke="#B45309" stroke-width="1.1"/>';
        }
      }
      svg += '<text x="' + (padX + rulerW + 6) + '" y="' + (rulerY - 6) + '" text-anchor="end" font-size="10.5" font-weight="900" fill="#92400E">(' + esc(v.unitLabel || 'cm') + ')</text>';
      svg += '</svg>';
      return '<div class="vis-box">' + svg + '</div>';
    }

    if (mode === 'staggered-bars') {
      const bars = Array.isArray(v.bars) ? v.bars : [];
      const maxGrid = Math.max(6, Number(v.maxGrid || 10));
      const W = 470;
      const labW = 54;
      const padR = 22;
      const trackW = W - labW - padR;
      const rowH = 34;
      const H = bars.length * rowH + 22;
      const palette = [
        { bg: '#FDE68A', st: '#D97706' },
        { bg: '#BFDBFE', st: '#2563EB' },
        { bg: '#FBCFE8', st: '#DB2777' }
      ];

      let svg = '<svg class="vis-svg vv-cbar-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="위치가 어긋난 막대 비교">';
      if (v.showGrid !== false) {
        for (let g = 0; g <= maxGrid; g++) {
          const gx = labW + (g / maxGrid) * trackW;
          svg += '<line x1="' + num(gx) + '" y1="8" x2="' + num(gx) + '" y2="' + (H - 10) + '" stroke="#E2E8F0" stroke-width="1.2" stroke-dasharray="3 2"/>';
        }
      }
      bars.forEach(function (b, idx) {
        const pal = palette[idx % palette.length];
        const bx = labW + (Number(b.start || 0) / maxGrid) * trackW;
        const bw = Math.max(16, (Number(b.length || 3) / maxGrid) * trackW);
        const by = 12 + idx * rowH;
        svg += '<text x="' + num(labW / 2) + '" y="' + (by + 16) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="#0F172A">' + esc(b.label || '') + '</text>';
        svg += '<rect x="' + num(bx) + '" y="' + by + '" width="' + num(bw) + '" height="22" rx="5" fill="' + (b.fill || pal.bg) + '" stroke="' + (b.color || pal.st) + '" stroke-width="2"/>';
      });
      svg += '</svg>';
      return '<div class="vis-box">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
    }

    // Default mode: 'curved-vs-straight'
    const W = 460, H = 116;
    const x1 = 74, x2 = 426;
    const spanW = x2 - x1;
    const curvedIdx = Number(v.curvedIdx) === 0 ? 0 : 1;
    const labels = Array.isArray(v.labels) && v.labels.length >= 2 ? v.labels : ['가 끈', '나 끈'];
    const yRows = [32, 82];
    const colors = ['#EF4444', '#2563EB'];

    function buildWavePath(yCenter) {
      const waves = 3;
      const seg = spanW / waves;
      const amp = 17;
      let d = 'M ' + num(x1) + ' ' + num(yCenter);
      for (let i = 0; i < waves; i++) {
        const sx = x1 + i * seg;
        const ex = sx + seg;
        const c1x = sx + seg * 0.25;
        const c2x = sx + seg * 0.75;
        d += ' C ' + num(c1x) + ' ' + num(yCenter - amp) + ' ' + num(c2x) + ' ' + num(yCenter + amp) + ' ' + num(ex) + ' ' + num(yCenter);
      }
      return d;
    }

    let svg = '<svg class="vis-svg vv-cbar-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="곧은 끈과 굽은 끈 길이 비교">';
    // 양끝 정렬 기준 점선
    svg += '<line x1="' + x1 + '" y1="10" x2="' + x1 + '" y2="106" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="4 3"/>';
    svg += '<line x1="' + x2 + '" y1="10" x2="' + x2 + '" y2="106" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="4 3"/>';

    for (let idx = 0; idx < 2; idx++) {
      const yc = yRows[idx];
      const col = colors[idx];
      svg += '<text x="36" y="' + (yc + 4) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="' + col + '">' + esc(labels[idx]) + '</text>';
      if (idx === curvedIdx) {
        svg += '<path d="' + buildWavePath(yc) + '" fill="none" stroke="' + col + '" stroke-width="4.2" stroke-linecap="round"/>';
      } else {
        svg += '<line x1="' + x1 + '" y1="' + yc + '" x2="' + x2 + '" y2="' + yc + '" stroke="' + col + '" stroke-width="4.2" stroke-linecap="round"/>';
      }
      svg += '<circle cx="' + x1 + '" cy="' + yc + '" r="3.5" fill="' + col + '"/>';
      svg += '<circle cx="' + x2 + '" cy="' + yc + '" r="3.5" fill="' + col + '"/>';
    }
    svg += '</svg>';
    return '<div class="vis-box">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
  }

  /* ---------------------------------------------------------
     2-2. ruler-measure 핀 위치 표시 확장 (pins[])
     --------------------------------------------------------- */
  function renderRulerPins(v) {
    const minVal = v.minVal != null ? Number(v.minVal) : 4;
    const maxVal = v.maxVal != null ? Number(v.maxVal) : 8;
    const step = Number(v.step) || 1;
    const span = Math.max(1, maxVal - minVal);
    const pins = Array.isArray(v.pins) ? v.pins : [];
    const W = 500, H = 112;
    const padX = 30;
    const rulerW = W - padX * 2;
    const rulerY = 54, rulerH = 44;

    function xOf(val) {
      return padX + ((val - minVal) / span) * rulerW;
    }

    const pinColors = ['#2563EB', '#DC2626', '#059669', '#9333EA'];
    let svg = '<svg class="vis-svg vis-ruler" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="눈금자 위 점 위치">';

    pins.forEach(function (p, idx) {
      const px = xOf(Number(p.val));
      const col = p.color || pinColors[idx % pinColors.length];
      svg += '<line x1="' + num(px) + '" y1="30" x2="' + num(px) + '" y2="' + (rulerY - 2) + '" stroke="' + col + '" stroke-width="2"/>';
      svg += '<polygon points="' + num(px) + ',' + (rulerY - 1) + ' ' + num(px - 4.5) + ',' + (rulerY - 9) + ' ' + num(px + 4.5) + ',' + (rulerY - 9) + '" fill="' + col + '"/>';
      svg += '<circle cx="' + num(px) + '" cy="20" r="11.5" fill="#FFFFFF" stroke="' + col + '" stroke-width="2"/>';
      svg += '<text x="' + num(px) + '" y="24.2" text-anchor="middle" font-size="11.5" font-weight="900" fill="' + col + '">' + esc(p.label || '') + '</text>';
    });

    svg += '<rect x="' + (padX - 10) + '" y="' + rulerY + '" width="' + (rulerW + 20) + '" height="' + rulerH + '" rx="5" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/>';
    const totalMajor = Math.round(span / step);
    for (let i = 0; i <= totalMajor; i++) {
      const val = minVal + i * step;
      const x = xOf(val);
      svg += '<line x1="' + num(x) + '" y1="' + rulerY + '" x2="' + num(x) + '" y2="' + (rulerY + 17) + '" stroke="#78350F" stroke-width="2"/>';
      svg += '<text x="' + num(x) + '" y="' + (rulerY + 35) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#451A03">' + val + '</text>';
      if (i < totalMajor) {
        const xm = xOf(val + step / 2);
        svg += '<line x1="' + num(xm) + '" y1="' + rulerY + '" x2="' + num(xm) + '" y2="' + (rulerY + 12) + '" stroke="#D97706" stroke-width="1.5"/>';
      }
    }
    svg += '<text x="' + (padX + rulerW + 6) + '" y="' + (rulerY - 6) + '" text-anchor="end" font-size="10.5" font-weight="900" fill="#92400E">(' + esc(v.unitLabel || 'cm') + ')</text>';
    svg += '</svg>';
    return '<div class="vis-box">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
  }

  /* ---------------------------------------------------------
     기존 visuals.render 안전 래핑 + 신규 도판 등록
     --------------------------------------------------------- */
  const origRender = MathBank.visuals.render;
  MathBank.visuals.render = function (visual) {
    if (visual && visual.type) {
      if (visual.type === 'clip-measure' && (
        visual.mode === 'cm-tiles' ||
        visual.mode === 'single-estimate' ||
        visual.mode === 'gap' ||
        visual.mode === 'overlap' ||
        visual.mode === 'dual-unit'
      )) {
        return renderClipMeasureExt(visual);
      }
      if (visual.type === 'ruler-measure' && Array.isArray(visual.pins) && visual.pins.length > 0) {
        return renderRulerPins(visual);
      }
      if (visual.type === 'ruler-measure' && Array.isArray(visual.objects) && visual.objects.length > 0) {
        return renderRulerMultiObjects(visual);
      }
      if (visual.type === 'ruler-error' && (visual.mode === 'sparse' || visual.mode === 'draw-guide')) {
        return renderRulerErrorExt(visual);
      }
    }
    return origRender.call(MathBank.visuals, visual);
  };

  if (typeof MathBank.visuals.register === 'function') {
    MathBank.visuals.register('string-compare', renderStringCompare);
  }
})(window);
