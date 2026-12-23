/* =========================================================
   js/core/visuals-measure.js · 초등 1~3학년 길이·측정 확장 도판 플러그인
   - visuals.js / visuals-var.js 무수정 확장 (파일 비대화 방지)
   - 중복 로드 가드 포함: index.html 및 grades/manifest.json 동시 안전
   - 확장 도판:
     1) clip-measure    : cm-tiles / single-estimate / gap / overlap / dual-unit
     2) ruler-measure   : pins[] / objects[] 복수 물건 / zoom-meter(절단 확대 줄자)
     3) ruler-error     : sparse(눈금 일부만 남은 낡은 자) / draw-guide(PDF 선 긋기·색칠 가이드)
     4) string-compare  : curved-vs-straight / folded-ruler / staggered-bars
     5) tape-split-calc : m·cm 분리 묶기(add/sub) · 세로셈 오류 진단(vcalc-error)
     6) estimate-ref-bar: 기준 길이 반복 어림 도판(양팔·두 걸음·1 m 테이프·5 m 구간)
     7) clock-minute-ring: 시계 분 눈금판(5분/1분)
     8) time-strip-bar  : 10분/24시간 시간 띠(읽기/PDF 색칠)
     9) analog-clock    : draw-blank(PDF 바늘 그리기용 빈 시계)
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
    const sleeveX = x + innerW * 0.56;
    const sleeveW = innerW * 0.44;
    return (
      '<rect x="' + num(x) + '" y="' + num(y) + '" width="' + num(innerW) + '" height="' + num(h) + '" rx="4" fill="#FEF08A"' + opAttr + ' stroke="#CA8A04" stroke-width="1.7"/>' +
      '<rect x="' + num(sleeveX) + '" y="' + num(y) + '" width="' + num(sleeveW) + '" height="' + num(h) + '" rx="3" fill="#93C5FD"' + opAttr + ' stroke="#2563EB" stroke-width="1.4"/>'
    );
  }

  /* ---------------------------------------------------------
     1. clip-measure 확장 (cm-tiles / single-estimate / gap / overlap / dual-unit)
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
      svg += '<line x1="' + num(x1) + '" y1="10" x2="' + num(x1) + '" y2="122" stroke="#94A3B8" stroke-width="1.4" stroke-dasharray="3 2"/>';
      svg += '<line x1="' + num(x2) + '" y1="10" x2="' + num(x2) + '" y2="122" stroke="#94A3B8" stroke-width="1.4" stroke-dasharray="3 2"/>';

      svg += '<text x="' + num(labW / 2 + 4) + '" y="30" text-anchor="middle" font-size="11.5" font-weight="900" fill="#0369A1">' + esc(topName) + '</text>';
      const topStep = totalW / topCnt;
      for (let i = 0; i < topCnt; i++) {
        svg += drawUnitPiece(x1 + i * topStep + 1.5, 16, topStep - 3, 19, topName);
      }

      svg += '<rect x="' + num(x1) + '" y="50" width="' + num(totalW) + '" height="26" rx="5" fill="#FB923C" stroke="#C2410C" stroke-width="2"/>';
      svg += '<text x="' + num((x1 + x2) / 2) + '" y="67.5" text-anchor="middle" font-size="12.5" font-weight="900" fill="#FFFFFF">' + esc(objLabel) + '</text>';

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

      svg += drawUnitPiece(padX + 1, 48, unitW - 2, 21, unitName);
      svg += '<line x1="' + num(padX + unitW + 4) + '" y1="58.5" x2="' + num(padX + totalW) + '" y2="58.5" stroke="#CBD5E1" stroke-width="2" stroke-dasharray="5 4"/>';
      svg += '<line x1="' + num(padX + totalW) + '" y1="42" x2="' + num(padX + totalW) + '" y2="66" stroke="#94A3B8" stroke-width="1.4" stroke-dasharray="3 2"/>';
      svg += '<text x="' + num(W / 2) + '" y="89" text-anchor="middle" font-size="11.5" font-weight="900" fill="#475569">' + esc(v.caption || ('단위 1개: ' + unitName)) + '</text>';
      svg += '</svg>';
      return '<div class="vis-box">' + svg + '</div>';
    }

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
     2-3. ruler-measure 절단 확대 줄자 확장 (mode: 'zoom-meter')
     - 좌측 시작 구간(0~4 cm) + 물결 절단선 + 우측 끝 구간(endVal-3 ~ endVal+1)
     - errorStartVal 지정 시 눈금 0이 아닌 시작 오류를 빨간 점선으로 강조
     --------------------------------------------------------- */
  function renderZoomMeterRuler(v) {
    const W = 500, H = 122;
    const endVal = Math.max(105, Math.round(Number(v.endVal || 140)));
    const hasErr = v.errorStartVal != null && Number(v.errorStartVal) > 0;
    const startVal = hasErr ? Math.min(3, Math.max(1, Math.round(Number(v.errorStartVal)))) : Math.max(0, Math.min(3, Math.round(Number(v.startVal || 0))));
    const leftTicks = [0, 1, 2, 3, 4];
    const rightTicks = [endVal - 3, endVal - 2, endVal - 1, endVal, endVal + 1];

    const lPad = 28;
    const lStep = 34;
    const lEndX = lPad + (leftTicks.length - 1) * lStep; // 164
    const rStartX = 278;
    const rStep = 46;
    const rEndX = rStartX + (rightTicks.length - 1) * rStep; // 462
    const rulerY = 58, rulerH = 46;

    function xLeft(val) {
      return lPad + val * lStep;
    }
    function xRight(val) {
      return rStartX + (val - rightTicks[0]) * rStep;
    }

    const objX1 = xLeft(startVal);
    const objX2 = xRight(endVal);
    const objColor = v.objColor || '#60A5FA';
    const objStroke = v.objStroke || '#1D4ED8';
    const objLabel = v.objLabel || '책상';
    const lineCol = hasErr ? '#DC2626' : '#0F766E';

    let svg = '<svg class="vis-svg vis-ruler" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="절단 확대 줄자">';

    // 상단 물건 막대 (중간 절단 표시 포함)
    const gapMidX = (lEndX + rStartX) / 2;
    const leftSegEnd = gapMidX - 18;
    const rightSegStart = gapMidX + 18;
    svg += '<rect x="' + num(objX1) + '" y="16" width="' + num(objX2 - objX1) + '" height="26" rx="5" fill="' + objColor + '" stroke="' + objStroke + '" stroke-width="2"/>';
    svg += '<rect x="' + num(leftSegEnd) + '" y="13" width="36" height="32" fill="#FFFFFF"/>';
    svg += '<path d="M ' + num(gapMidX - 10) + ' 14 Q ' + num(gapMidX - 16) + ' 22 ' + num(gapMidX - 10) + ' 29 T ' + num(gapMidX - 10) + ' 44" fill="none" stroke="#64748B" stroke-width="1.8"/>';
    svg += '<path d="M ' + num(gapMidX + 10) + ' 14 Q ' + num(gapMidX + 4) + ' 22 ' + num(gapMidX + 10) + ' 29 T ' + num(gapMidX + 10) + ' 44" fill="none" stroke="#64748B" stroke-width="1.8"/>';

    const leftAvail = leftSegEnd - objX1;
    const leftFontSize = (objLabel.length > 6 || leftAvail < 85) ? '10' : '11.5';
    svg += '<text x="' + num((objX1 + leftSegEnd) / 2) + '" y="33" text-anchor="middle" font-size="' + leftFontSize + '" font-weight="900" fill="#FFFFFF">' + esc(objLabel) + '</text>';
    svg += '<text x="' + num((rightSegStart + objX2) / 2) + '" y="33" text-anchor="middle" font-size="11" font-weight="900" fill="#FFFFFF">' + esc(v.objRightLabel || '끝 부분') + '</text>';

    // 시작·끝 보조선
    svg += '<line x1="' + num(objX1) + '" y1="42" x2="' + num(objX1) + '" y2="' + rulerY + '" stroke="' + lineCol + '" stroke-width="2" stroke-dasharray="3 2"/>';
    svg += '<line x1="' + num(objX2) + '" y1="42" x2="' + num(objX2) + '" y2="' + rulerY + '" stroke="#0F766E" stroke-width="2" stroke-dasharray="3 2"/>';
    if (hasErr) {
      svg += '<circle cx="' + num(objX1) + '" cy="' + (rulerY - 4) + '" r="3.5" fill="#DC2626"/>';
    }

    // 왼쪽 줄자 조각
    svg += '<rect x="' + (lPad - 12) + '" y="' + rulerY + '" width="' + (lEndX - lPad + 30) + '" height="' + rulerH + '" rx="5" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/>';
    leftTicks.forEach(function (val) {
      const tx = xLeft(val);
      const isErrMark = hasErr && val === startVal;
      svg += '<line x1="' + num(tx) + '" y1="' + rulerY + '" x2="' + num(tx) + '" y2="' + (rulerY + 16) + '" stroke="' + (isErrMark ? '#DC2626' : '#78350F') + '" stroke-width="' + (isErrMark ? '2.4' : '1.8') + '"/>';
      svg += '<text x="' + num(tx) + '" y="' + (rulerY + 35) + '" text-anchor="middle" font-size="12" font-weight="900" fill="' + (isErrMark ? '#DC2626' : '#451A03') + '">' + val + '</text>';
    });

    // 줄자 중간 절단 물결 표시
    svg += '<text x="' + num(gapMidX) + '" y="' + (rulerY + 28) + '" text-anchor="middle" font-size="14" font-weight="900" fill="#92400E">···</text>';

    // 오른쪽 줄자 조각
    svg += '<rect x="' + (rStartX - 18) + '" y="' + rulerY + '" width="' + (rEndX - rStartX + 34) + '" height="' + rulerH + '" rx="5" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/>';
    rightTicks.forEach(function (val) {
      const tx = xRight(val);
      const isHit = val === endVal;
      svg += '<line x1="' + num(tx) + '" y1="' + rulerY + '" x2="' + num(tx) + '" y2="' + (rulerY + (isHit ? 19 : 15)) + '" stroke="' + (isHit ? '#0F766E' : '#78350F') + '" stroke-width="' + (isHit ? '2.4' : '1.7') + '"/>';
      svg += '<text x="' + num(tx) + '" y="' + (rulerY + 35) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="' + (isHit ? '#0F766E' : '#451A03') + '">' + val + '</text>';
    });

    svg += '<text x="' + (rEndX + 12) + '" y="' + (rulerY - 6) + '" text-anchor="end" font-size="10.5" font-weight="900" fill="#92400E">(cm)</text>';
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
          svg += '<line x1="' + num(x) + '" y1="' + rulerY + '" x2="' + num(x) + '" y2="' + (rulerY + 6) + '" stroke="#E2D3A8" stroke-width="1.2" stroke-dasharray="2 2"/>';
        }
      }
      svg += '<text x="' + (padX + rulerW + 6) + '" y="' + (rulerY - 6) + '" text-anchor="end" font-size="10.5" font-weight="900" fill="#92400E">(' + esc(v.unitLabel || 'cm') + ')</text>';
      svg += '</svg>';
      return '<div class="vis-box">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
    }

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
     5. tape-split-calc · m·cm 분리 묶기(add/sub) & 세로셈 오류 진단(vcalc-error)
     --------------------------------------------------------- */
  function renderTapeSplitCalc(v) {
    const mode = v.mode || 'add';

    if (mode === 'vcalc-error') {
      const W = 320, H = 152;
      const op = v.op || '+';
      const m1 = Number(v.m1 || 2);
      const cm1 = Number(v.cm1 || 24);
      const m2 = Number(v.m2 || 3);
      const cm2 = Number(v.cm2 || 5);
      const wrongM = String(v.wrongM != null ? v.wrongM : (m1 + m2));
      const wrongCm = String(v.wrongCm != null ? v.wrongCm : (cm1 + cm2));
      const errKind = v.errKind || 'omitCarry';
      const title = v.title || '친구의 풀이';

      const cm2Str = errKind === 'align1Digit' ? (String(cm2) + ' ') : String(cm2);
      const cm2X = errKind === 'align1Digit' ? 198 : 210;

      let svg = '<svg class="vis-svg" viewBox="0 0 ' + W + ' ' + H + '" style="max-width:300px;" role="img" aria-label="길이 세로셈 오류 풀이">';
      svg += '<rect x="14" y="8" width="292" height="136" rx="12" fill="#FFF7ED" stroke="#FDBA74" stroke-width="2"/>';
      svg += '<rect x="92" y="16" width="136" height="22" rx="11" fill="#FEF2F2" stroke="#FCA5A5" stroke-width="1.3"/>';
      svg += '<text x="160" y="31" text-anchor="middle" font-size="11.5" font-weight="900" fill="#B91C1C">' + esc(title) + '</text>';

      // 첫째 줄
      svg += '<text x="116" y="64" text-anchor="end" font-size="17" font-weight="900" fill="#0F172A">' + m1 + '</text>';
      svg += '<text x="134" y="64" text-anchor="middle" font-size="13" font-weight="800" fill="#475569">m</text>';
      svg += '<text x="210" y="64" text-anchor="end" font-size="17" font-weight="900" fill="#0F172A">' + cm1 + '</text>';
      svg += '<text x="234" y="64" text-anchor="middle" font-size="13" font-weight="800" fill="#475569">cm</text>';

      // 둘째 줄
      svg += '<text x="64" y="92" text-anchor="middle" font-size="18" font-weight="900" fill="#EA580C">' + esc(op) + '</text>';
      svg += '<text x="116" y="92" text-anchor="end" font-size="17" font-weight="900" fill="#0F172A">' + m2 + '</text>';
      svg += '<text x="134" y="92" text-anchor="middle" font-size="13" font-weight="800" fill="#475569">m</text>';
      if (errKind === 'align1Digit') {
        svg += '<rect x="180" y="74" width="24" height="22" rx="4" fill="#FEE2E2" stroke="#EF4444" stroke-width="1.4" stroke-dasharray="2 2"/>';
      }
      svg += '<text x="' + cm2X + '" y="92" text-anchor="end" font-size="17" font-weight="900" fill="' + (errKind === 'align1Digit' ? '#DC2626' : '#0F172A') + '">' + esc(cm2Str.trim()) + '</text>';
      svg += '<text x="234" y="92" text-anchor="middle" font-size="13" font-weight="800" fill="#475569">cm</text>';

      // 구분선
      svg += '<line x1="50" y1="102" x2="262" y2="102" stroke="#334155" stroke-width="2.2"/>';

      // 잘못된 답 줄
      svg += '<text x="116" y="128" text-anchor="end" font-size="18" font-weight="900" fill="#DC2626">' + esc(wrongM) + '</text>';
      svg += '<text x="134" y="128" text-anchor="middle" font-size="13" font-weight="800" fill="#991B1B">m</text>';
      svg += '<text x="210" y="128" text-anchor="end" font-size="18" font-weight="900" fill="#DC2626">' + esc(wrongCm) + '</text>';
      svg += '<text x="234" y="128" text-anchor="middle" font-size="13" font-weight="800" fill="#991B1B">cm</text>';
      svg += '</svg>';
      return '<div class="vis-box">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
    }

    const W = 480, H = 136;
    const m1 = Number(v.m1 || 2);
    const cm1 = Number(v.cm1 || 30);
    const m2 = Number(v.m2 || 1);
    const cm2 = Number(v.cm2 || 40);

    let svg = '<svg class="vis-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="m와 cm 분리 계산 띠 그림">';
    if (mode === 'add') {
      // 위쪽 두 색테이프
      svg += '<rect x="18" y="16" width="122" height="28" rx="5" fill="#93C5FD" stroke="#2563EB" stroke-width="1.8"/>';
      svg += '<text x="79" y="34.5" text-anchor="middle" font-size="12.5" font-weight="900" fill="#1E3A8A">' + m1 + ' m</text>';
      svg += '<rect x="142" y="16" width="82" height="28" rx="5" fill="#BFDBFE" stroke="#2563EB" stroke-width="1.8" stroke-dasharray="3 2"/>';
      svg += '<text x="183" y="34.5" text-anchor="middle" font-size="12" font-weight="900" fill="#1E40AF">' + cm1 + ' cm</text>';

      svg += '<text x="240" y="35" text-anchor="middle" font-size="16" font-weight="900" fill="#EA580C">+</text>';

      svg += '<rect x="256" y="16" width="122" height="28" rx="5" fill="#FDBA74" stroke="#EA580C" stroke-width="1.8"/>';
      svg += '<text x="317" y="34.5" text-anchor="middle" font-size="12.5" font-weight="900" fill="#7C2D12">' + m2 + ' m</text>';
      svg += '<rect x="380" y="16" width="82" height="28" rx="5" fill="#FED7AA" stroke="#EA580C" stroke-width="1.8" stroke-dasharray="3 2"/>';
      svg += '<text x="421" y="34.5" text-anchor="middle" font-size="12" font-weight="900" fill="#9A3412">' + cm2 + ' cm</text>';

      // 아래 묶음 영역 (m끼리 / cm끼리)
      svg += '<line x1="79" y1="46" x2="128" y2="74" stroke="#2563EB" stroke-width="1.6" stroke-dasharray="3 2"/>';
      svg += '<line x1="317" y1="46" x2="184" y2="74" stroke="#EA580C" stroke-width="1.6" stroke-dasharray="3 2"/>';
      svg += '<line x1="183" y1="46" x2="334" y2="74" stroke="#2563EB" stroke-width="1.6" stroke-dasharray="3 2"/>';
      svg += '<line x1="421" y1="46" x2="388" y2="74" stroke="#EA580C" stroke-width="1.6" stroke-dasharray="3 2"/>';

      svg += '<rect x="44" y="76" width="212" height="44" rx="9" fill="#EFF6FF" stroke="#3B82F6" stroke-width="1.8"/>';
      svg += '<text x="150" y="95" text-anchor="middle" font-size="11" font-weight="800" fill="#1D4ED8">m끼리 더하기</text>';
      svg += '<text x="150" y="112" text-anchor="middle" font-size="13" font-weight="900" fill="#0F172A">' + m1 + ' m + ' + m2 + ' m = □ m</text>';

      svg += '<rect x="272" y="76" width="188" height="44" rx="9" fill="#FFF7ED" stroke="#F97316" stroke-width="1.8"/>';
      svg += '<text x="366" y="95" text-anchor="middle" font-size="11" font-weight="800" fill="#C2410C">cm끼리 더하기</text>';
      svg += '<text x="366" y="112" text-anchor="middle" font-size="13" font-weight="900" fill="#0F172A">' + cm1 + ' cm + ' + cm2 + ' cm = □ cm</text>';
    } else {
      // mode === 'sub': 전체 띠에서 m, cm 각각 덜어 내기
      svg += '<rect x="24" y="16" width="262" height="30" rx="5" fill="#93C5FD" stroke="#2563EB" stroke-width="1.8"/>';
      svg += '<text x="155" y="35.5" text-anchor="middle" font-size="13" font-weight="900" fill="#1E3A8A">전체 m: ' + m1 + ' m</text>';
      svg += '<rect x="290" y="16" width="166" height="30" rx="5" fill="#FDE68A" stroke="#D97706" stroke-width="1.8"/>';
      svg += '<text x="373" y="35.5" text-anchor="middle" font-size="13" font-weight="900" fill="#78350F">전체 cm: ' + cm1 + ' cm</text>';

      // 덜어내는 표시
      svg += '<rect x="24" y="54" width="150" height="24" rx="5" fill="#FEE2E2" stroke="#EF4444" stroke-width="1.6" stroke-dasharray="4 2"/>';
      svg += '<text x="99" y="70" text-anchor="middle" font-size="11.5" font-weight="900" fill="#B91C1C">덜어냄: ' + m2 + ' m</text>';
      svg += '<rect x="178" y="54" width="108" height="24" rx="5" fill="#DCFCE7" stroke="#16A34A" stroke-width="1.6"/>';
      svg += '<text x="232" y="70" text-anchor="middle" font-size="11.5" font-weight="900" fill="#166534">남음: □ m</text>';

      svg += '<rect x="290" y="54" width="84" height="24" rx="5" fill="#FEE2E2" stroke="#EF4444" stroke-width="1.6" stroke-dasharray="4 2"/>';
      svg += '<text x="332" y="70" text-anchor="middle" font-size="11" font-weight="900" fill="#B91C1C">-' + cm2 + ' cm</text>';
      svg += '<rect x="378" y="54" width="78" height="24" rx="5" fill="#DCFCE7" stroke="#16A34A" stroke-width="1.6"/>';
      svg += '<text x="417" y="70" text-anchor="middle" font-size="11" font-weight="900" fill="#166534">□ cm</text>';

      svg += '<rect x="36" y="90" width="408" height="34" rx="9" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.6"/>';
      svg += '<text x="240" y="111.5" text-anchor="middle" font-size="12.5" font-weight="900" fill="#0F172A">(' + m1 + ' − ' + m2 + ') m 와 (' + cm1 + ' − ' + cm2 + ') cm → □ m □ cm</text>';
    }
    svg += '</svg>';
    return '<div class="vis-box">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
  }

  /* ---------------------------------------------------------
     6. estimate-ref-bar · 기준 길이 반복 어림 도판 (익힘 48·50·51쪽)
     --------------------------------------------------------- */
  function renderEstimateRefBar(v) {
    const W = 480, H = 124;
    const padX = 28;
    const totalW = W - padX * 2;
    const ratio = Math.max(2, Math.min(8, Math.round(Number(v.ratio || 4))));
    const segW = totalW / ratio;
    const objLabel = v.objLabel || '소파의 길이';
    const refLabel = v.refLabel || '약 1 m';
    const shortTag = v.shortRefLabel || '1 m';
    const objColor = v.objColor || '#FB923C';
    const objStroke = v.objStroke || '#C2410C';

    let svg = '<svg class="vis-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="기준 길이로 어림하기">';
    svg += '<line x1="' + padX + '" y1="12" x2="' + padX + '" y2="86" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="3 2"/>';
    svg += '<line x1="' + (padX + totalW) + '" y1="12" x2="' + (padX + totalW) + '" y2="86" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="3 2"/>';

    svg += '<rect x="' + padX + '" y="14" width="' + totalW + '" height="28" rx="6" fill="' + objColor + '" stroke="' + objStroke + '" stroke-width="2"/>';
    svg += '<text x="' + num(W / 2) + '" y="32.5" text-anchor="middle" font-size="13" font-weight="900" fill="#FFFFFF">' + esc(objLabel) + '</text>';

    const boxW = Math.max(24, segW - 3);
    const insideText = boxW >= 98 ? refLabel : shortTag;
    svg += '<rect x="' + padX + '" y="56" width="' + num(boxW) + '" height="24" rx="5" fill="#DBEAFE" stroke="#2563EB" stroke-width="2"/>';
    svg += '<text x="' + num(padX + boxW / 2) + '" y="72" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1E3A8A">' + esc(insideText) + '</text>';

    for (let i = 1; i < ratio; i++) {
      const sx = padX + i * segW;
      const ex = sx + segW - 2;
      const mx = (sx + ex) / 2;
      svg += '<path d="M ' + num(sx + 1) + ' 78 Q ' + num(mx) + ' 52 ' + num(ex - 1) + ' 78" fill="none" stroke="#60A5FA" stroke-width="2" stroke-dasharray="4 3"/>';
      svg += '<line x1="' + num(ex) + '" y1="72" x2="' + num(ex) + '" y2="82" stroke="#94A3B8" stroke-width="1.4"/>';
    }

    svg += '<rect x="60" y="94" width="360" height="22" rx="11" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.2"/>';
    svg += '<text x="' + num(W / 2) + '" y="109" text-anchor="middle" font-size="11" font-weight="900" fill="#334155">' + esc(v.caption || ('기준: ' + refLabel + ' (점선 호로 어림해 보세요)')) + '</text>';
    svg += '</svg>';
    return '<div class="vis-box">' + svg + '</div>';
  }


  /* ---------------------------------------------------------
     7. clock-minute-ring · 시계 분 눈금판 (5분 단위 / 1분 단위)
     - 교과서 86·88쪽, 익힘 54-1·56-1 원형
     --------------------------------------------------------- */
  function renderClockMinuteRing(v) {
    const mode = v.mode || '5min';
    const W = 280, H = 280;
    const cx = 140, cy = 140;
    const rFace = 84;
    const rNum = 66;
    const rOuter = 114;

    function pt(deg, rad) {
      const a = (deg - 90) * Math.PI / 180;
      return { x: cx + rad * Math.cos(a), y: cy + rad * Math.sin(a) };
    }

    let svg = '<svg class="vis-svg" viewBox="0 0 ' + W + ' ' + H + '" style="max-width:250px;" role="img" aria-label="시계 분 눈금판">';
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + rFace + '" fill="#FFFFFF" stroke="#0EA5E9" stroke-width="3.2"/>';
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (rFace - 3.5) + '" fill="none" stroke="#E0F2FE" stroke-width="1.5"/>';

    // 60분 눈금
    for (let m = 0; m < 60; m++) {
      const isMaj = (m % 5 === 0);
      const p1 = pt(m * 6, rFace - (isMaj ? 10 : 5.5));
      const p2 = pt(m * 6, rFace - 1.5);
      svg += '<line x1="' + num(p1.x) + '" y1="' + num(p1.y) + '" x2="' + num(p2.x) + '" y2="' + num(p2.y) + '" stroke="' + (isMaj ? '#0369A1' : '#94A3B8') + '" stroke-width="' + (isMaj ? '2.1' : '1.1') + '"/>';
    }

    // 1~12 시계 숫자
    for (let n = 1; n <= 12; n++) {
      const p = pt(n * 30, rNum);
      svg += '<text x="' + num(p.x) + '" y="' + num(p.y + 4.5) + '" text-anchor="middle" font-size="13.5" font-weight="900" fill="#0F172A">' + n + '</text>';
    }

    // 선택적 바늘 표시
    if (v.h != null && v.m != null) {
      const hv = Number(v.h), mv = Number(v.m);
      const hAng = ((hv % 12) + mv / 60) * 30;
      const mAng = mv * 6;
      const hp = pt(hAng, 40);
      const mp = pt(mAng, 60);
      svg += '<line x1="' + cx + '" y1="' + cy + '" x2="' + num(hp.x) + '" y2="' + num(hp.y) + '" stroke="#059669" stroke-width="4.4" stroke-linecap="round"/>';
      svg += '<line x1="' + cx + '" y1="' + cy + '" x2="' + num(mp.x) + '" y2="' + num(mp.y) + '" stroke="#DC2626" stroke-width="3" stroke-linecap="round"/>';
    }
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="4.2" fill="#0F172A"/>';

    if (mode === '5min') {
      const blankMap = {};
      (v.blanks || []).forEach(function (b) {
        if (b && b.min != null) blankMap[Number(b.min)] = b.mark || '?';
      });
      const showMins = Array.isArray(v.showMins) ? v.showMins : [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
      showMins.forEach(function (mVal) {
        const ang = (mVal % 60) * 6;
        const p = pt(ang, rOuter);
        const isBlank = blankMap[mVal] != null;
        if (isBlank) {
          svg += '<rect x="' + num(p.x - 15) + '" y="' + num(p.y - 11) + '" width="30" height="22" rx="6" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/>';
          svg += '<text x="' + num(p.x) + '" y="' + num(p.y + 4.5) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="#B45309">' + esc(blankMap[mVal]) + '</text>';
        } else {
          svg += '<text x="' + num(p.x) + '" y="' + num(p.y + 4) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="#0369A1">' + mVal + '</text>';
        }
      });
    } else {
      // mode === '1min': 0/15/30/45 기준점 + 화살표 포인터
      const pointers = Array.isArray(v.pointers) ? v.pointers : [{ min: 13, mark: '?' }];
      const pSet = {};
      pointers.forEach(function (p) { pSet[Number(p.min)] = true; });
      [0, 15, 30, 45].forEach(function (anc) {
        if (pSet[anc]) return;
        const closeToPtr = pointers.some(function (p) {
          const d = Math.abs(Number(p.min) - anc);
          return Math.min(d, 60 - d) <= 4;
        });
        if (closeToPtr) return;
        const p = pt(anc * 6, rOuter - 4);
        svg += '<text x="' + num(p.x) + '" y="' + num(p.y + 4) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#64748B">' + anc + '</text>';
      });
      pointers.forEach(function (ptr) {
        const mv = Number(ptr.min || 0);
        const ang = mv * 6;
        const pTip = pt(ang, rFace + 3);
        const pBox = pt(ang, rOuter);
        svg += '<line x1="' + num(pBox.x) + '" y1="' + num(pBox.y) + '" x2="' + num(pTip.x) + '" y2="' + num(pTip.y) + '" stroke="#DC2626" stroke-width="2.2"/>';
        svg += '<circle cx="' + num(pTip.x) + '" cy="' + num(pTip.y) + '" r="3.2" fill="#DC2626"/>';
        svg += '<rect x="' + num(pBox.x - 16) + '" y="' + num(pBox.y - 11.5) + '" width="32" height="23" rx="6" fill="#FEF2F2" stroke="#DC2626" stroke-width="2"/>';
        svg += '<text x="' + num(pBox.x) + '" y="' + num(pBox.y + 4.5) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="#B91C1C">' + esc(ptr.mark || '?') + '</text>';
      });
    }

    svg += '</svg>';
    return '<div class="vis-box">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
  }

  /* ---------------------------------------------------------
     8. time-strip-bar · 시간 띠 도판 (hour-10min / day-24h)
     - 교과서 92~97쪽, 익힘 60-2·62-2·64-3·65-5 원형
     --------------------------------------------------------- */
  function renderTimeStripBar(v) {
    const mode = v.mode || 'hour-10min';

    if (mode === 'day-24h') {
      const W = 480, H = 108;
      const padX = 24;
      const barW = W - padX * 2;
      const barY = 36, barH = 28;
      const cellW = barW / 24;

      let svg = '<svg class="vis-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="하루 24시간 띠">';
      // 오전 / 오후 상단 라벨
      svg += '<rect x="' + padX + '" y="10" width="' + num(barW / 2 - 2) + '" height="19" rx="5" fill="#EFF6FF" stroke="#93C5FD" stroke-width="1.2"/>';
      svg += '<text x="' + num(padX + barW / 4) + '" y="23.5" text-anchor="middle" font-size="11" font-weight="900" fill="#1D4ED8">오전 (12시간)</text>';
      svg += '<rect x="' + num(padX + barW / 2 + 2) + '" y="10" width="' + num(barW / 2 - 2) + '" height="19" rx="5" fill="#FFF7ED" stroke="#FDBA74" stroke-width="1.2"/>';
      svg += '<text x="' + num(padX + barW * 3 / 4) + '" y="23.5" text-anchor="middle" font-size="11" font-weight="900" fill="#C2410C">오후 (12시간)</text>';

      // 기본 빈 띠
      svg += '<rect x="' + padX + '" y="' + barY + '" width="' + barW + '" height="' + barH + '" rx="4" fill="#FFFFFF" stroke="#334155" stroke-width="1.8"/>';

      // 색칠 구간 (blank=true면 비워둠)
      if (!v.blank && v.range && v.range.startHour24 != null && v.range.endHour24 != null) {
        const s = Math.max(0, Math.min(24, Number(v.range.startHour24)));
        const e = Math.max(s, Math.min(24, Number(v.range.endHour24)));
        const rx = padX + s * cellW;
        const rw = (e - s) * cellW;
        svg += '<rect x="' + num(rx) + '" y="' + (barY + 1) + '" width="' + num(rw) + '" height="' + (barH - 2) + '" fill="' + (v.range.color || '#FDE68A') + '" stroke="#D97706" stroke-width="1.4"/>';
      }

      // 24칸 눈금선 + 2시간 간격 숫자 (겹침 방지)
      for (let hr = 0; hr <= 24; hr++) {
        const x = padX + hr * cellW;
        const isHalf = (hr === 0 || hr === 12 || hr === 24);
        svg += '<line x1="' + num(x) + '" y1="' + barY + '" x2="' + num(x) + '" y2="' + (barY + barH) + '" stroke="' + (isHalf ? '#0F172A' : '#94A3B8') + '" stroke-width="' + (isHalf ? '2' : '1') + '"/>';
        if (hr % 2 === 0) {
          const disp = (hr === 0 || hr === 12 || hr === 24) ? '12' : String(hr % 12);
          svg += '<text x="' + num(x) + '" y="' + (barY + barH + 15) + '" text-anchor="middle" font-size="10.5" font-weight="' + (isHalf ? '900' : '800') + '" fill="' + (isHalf ? '#0F172A' : '#475569') + '">' + disp + '</text>';
        }
      }

      const cap = v.caption || (v.blank ? '※ 알맞은 시간만큼 띠에 색칠해 보세요. (1칸 = 1시간)' : '1칸 = 1시간 (오전 12시간 + 오후 12시간 = 24시간)');
      svg += '<text x="' + num(W / 2) + '" y="99" text-anchor="middle" font-size="11" font-weight="900" fill="#475569">' + esc(cap) + '</text>';
      svg += '</svg>';
      return '<div class="vis-box">' + svg + '</div>';
    }

    // mode === 'hour-10min'
    const startHour = Number(v.startHour != null ? v.startHour : 8);
    const hours = Math.max(1, Math.min(3, Math.round(Number(v.hours || 2))));
    const totalCols = hours * 6;
    const markers = Array.isArray(v.markers) ? v.markers : [];
    const hasMarkers = markers.length > 0;
    const W = 480;
    const barY = hasMarkers ? 52 : 34;
    const barH = 28;
    const H = barY + barH + 42;
    const padX = 28;
    const barW = W - padX * 2;
    const colW = barW / totalCols;

    function xOfMin(minOffset) {
      return padX + (minOffset / (hours * 60)) * barW;
    }

    let svg = '<svg class="vis-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="10분 눈금 시간 띠">';

    // 정시 라벨
    for (let hIdx = 0; hIdx <= hours; hIdx++) {
      const hrVal = ((startHour + hIdx - 1) % 12) + 1;
      const hx = padX + hIdx * 6 * colW;
      svg += '<text x="' + num(hx) + '" y="' + (barY - 9) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#0F172A">' + hrVal + '시</text>';
    }

    // 선택적 구간 마커 (예: 출발/도착)
    markers.forEach(function (mk) {
      const mx = xOfMin(Number(mk.min || 0));
      svg += '<line x1="' + num(mx) + '" y1="22" x2="' + num(mx) + '" y2="' + (barY - 2) + '" stroke="#DC2626" stroke-width="1.8" stroke-dasharray="2 2"/>';
      svg += '<text x="' + num(mx) + '" y="16" text-anchor="middle" font-size="10.5" font-weight="900" fill="#B91C1C">' + esc(mk.label || '') + '</text>';
    });

    // 빈 띠 배경
    svg += '<rect x="' + padX + '" y="' + barY + '" width="' + barW + '" height="' + barH + '" rx="4" fill="#FFFFFF" stroke="#334155" stroke-width="1.8"/>';

    // 색칠 구간
    if (!v.blank && v.range && v.range.startMin != null && v.range.endMin != null) {
      const s = Math.max(0, Math.min(hours * 60, Number(v.range.startMin)));
      const e = Math.max(s, Math.min(hours * 60, Number(v.range.endMin)));
      const rx = xOfMin(s);
      const rw = xOfMin(e) - rx;
      svg += '<rect x="' + num(rx) + '" y="' + (barY + 1) + '" width="' + num(rw) + '" height="' + (barH - 2) + '" fill="' + (v.range.color || '#BFDBFE') + '" stroke="#2563EB" stroke-width="1.5"/>';
    }

    // 10분 눈금선 + 하단 분 라벨
    for (let c = 0; c <= totalCols; c++) {
      const x = padX + c * colW;
      const isHour = (c % 6 === 0);
      const minInHr = (c % 6) * 10;
      svg += '<line x1="' + num(x) + '" y1="' + barY + '" x2="' + num(x) + '" y2="' + (barY + barH) + '" stroke="' + (isHour ? '#0F172A' : '#94A3B8') + '" stroke-width="' + (isHour ? '2.2' : '1.1') + '"/>';
      if (!isHour) {
        const showLbl = hours <= 2 ? true : (minInHr === 30);
        if (showLbl) {
          svg += '<text x="' + num(x) + '" y="' + (barY + barH + 15) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#475569">' + minInHr + '</text>';
        }
      }
    }

    const cap = v.caption || (v.blank ? '※ 걸린 시간만큼 띠에 색칠해 보세요. (1칸 = 10분)' : '작은 눈금 1칸 = 10분 (6칸 = 60분 = 1시간)');
    svg += '<text x="' + num(W / 2) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#475569">' + esc(cap) + '</text>';
    svg += '</svg>';
    return '<div class="vis-box">' + svg + '</div>';
  }

  /* ---------------------------------------------------------
     9. analog-clock 확장 (mode: 'draw-blank') · PDF 바늘 그리기용 빈 시계
     - 단일 빈 시계 또는 [시작 시계(바늘 있음) → 끝낸 시계(빈 시계)] 2개 쌍 지원
     --------------------------------------------------------- */
  function drawClockFaceUnit(cx, cy, r, spec) {
    function pt(deg, rad) {
      const a = (deg - 90) * Math.PI / 180;
      return { x: cx + rad * Math.cos(a), y: cy + rad * Math.sin(a) };
    }
    let out = '';
    out += '<circle cx="' + num(cx) + '" cy="' + num(cy) + '" r="' + r + '" fill="#FFFFFF" stroke="#0EA5E9" stroke-width="2.8"/>';
    for (let m = 0; m < 60; m++) {
      const isMaj = (m % 5 === 0);
      const p1 = pt(m * 6, r - (isMaj ? 8.5 : 4.5));
      const p2 = pt(m * 6, r - 1.5);
      out += '<line x1="' + num(p1.x) + '" y1="' + num(p1.y) + '" x2="' + num(p2.x) + '" y2="' + num(p2.y) + '" stroke="' + (isMaj ? '#0369A1' : '#94A3B8') + '" stroke-width="' + (isMaj ? '1.8' : '1') + '"/>';
    }
    for (let n = 1; n <= 12; n++) {
      const p = pt(n * 30, r - 18);
      out += '<text x="' + num(p.x) + '" y="' + num(p.y + 4) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#0F172A">' + n + '</text>';
    }
    if (!spec.blank && spec.h != null && spec.m != null) {
      const hv = Number(spec.h), mv = Number(spec.m);
      const hp = pt(((hv % 12) + mv / 60) * 30, r * 0.48);
      const mp = pt(mv * 6, r * 0.72);
      out += '<line x1="' + num(cx) + '" y1="' + num(cy) + '" x2="' + num(hp.x) + '" y2="' + num(hp.y) + '" stroke="#059669" stroke-width="4" stroke-linecap="round"/>';
      out += '<line x1="' + num(cx) + '" y1="' + num(cy) + '" x2="' + num(mp.x) + '" y2="' + num(mp.y) + '" stroke="#DC2626" stroke-width="2.8" stroke-linecap="round"/>';
    }
    out += '<circle cx="' + num(cx) + '" cy="' + num(cy) + '" r="3.8" fill="#0F172A"/>';
    if (spec.label) {
      out += '<text x="' + num(cx) + '" y="' + num(cy + r + 18) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="#334155">' + esc(spec.label) + '</text>';
    }
    return out;
  }

  function renderAnalogClockBlank(v) {
    if (Array.isArray(v.clocks) && v.clocks.length >= 2) {
      const W = 400, H = 196;
      let svg = '<svg class="vis-svg" viewBox="0 0 ' + W + ' ' + H + '" style="max-width:380px;" role="img" aria-label="시계 바늘 그리기">';
      svg += drawClockFaceUnit(98, 86, 74, v.clocks[0]);
      svg += '<line x1="184" y1="86" x2="216" y2="86" stroke="#0EA5E9" stroke-width="2.4"/>';
      svg += '<polygon points="222,86 213,80 213,92" fill="#0EA5E9"/>';
      if (v.arrowLabel) {
        svg += '<text x="202" y="74" text-anchor="middle" font-size="11" font-weight="900" fill="#0369A1">' + esc(v.arrowLabel) + '</text>';
      }
      svg += drawClockFaceUnit(302, 86, 74, v.clocks[1]);
      svg += '</svg>';
      return '<div class="vis-box">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
    }
    const W = 210, H = v.label ? 204 : 186;
    let svg = '<svg class="vis-svg" viewBox="0 0 ' + W + ' ' + H + '" style="max-width:190px;" role="img" aria-label="빈 시계 바늘 그리기">';
    svg += drawClockFaceUnit(105, 90, 78, { blank: true, label: v.label || '' });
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
      if (visual.type === 'ruler-measure' && visual.mode === 'zoom-meter') {
        return renderZoomMeterRuler(visual);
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
      if (visual.type === 'analog-clock' && visual.mode === 'draw-blank') {
        return renderAnalogClockBlank(visual);
      }
    }
    return origRender.call(MathBank.visuals, visual);
  };

  if (typeof MathBank.visuals.register === 'function') {
    MathBank.visuals.register('string-compare', renderStringCompare);
    MathBank.visuals.register('tape-split-calc', renderTapeSplitCalc);
    MathBank.visuals.register('estimate-ref-bar', renderEstimateRefBar);
    MathBank.visuals.register('clock-minute-ring', renderClockMinuteRing);
    MathBank.visuals.register('time-strip-bar', renderTimeStripBar);
  }
})(window);
