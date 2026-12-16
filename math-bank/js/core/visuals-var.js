/* =========================================================
   js/core/visuals-var.js · 변형·오개념·응용심화 확장 SVG 도판 14종 (초등 1·2학년 공용)
   - 기존 visuals.js 무수정, MathBank.visuals.register()로 플러그인 등록
   - 등록 도판 14종:
     1) vertical-calc-work : 친구 풀이 첨삭 · 자리 맞춤 오류 · 복면산 세로셈
     2) composite-pair     : 기존/신규 도판 2~3개 나란히/상하 복합 비교
     3) ten-make-bridge    : 10 만들기 · 10에서 빼기 가르기 다리 도식
     4) expr-balance       : 수식 양팔 저울 (등호 균형 · 식 크기 비교)
     5) geoboard-dots      : 점판 도형 · 보조선 분할 · 열린 도형 반례
     6) ruler-error        : 부러진 자 · 0 미정렬 · 비스듬한 측정 오개념 자
     7) compare-bar        : 2~3단 비교 띠 그림 (역문장제 · 차이 시각화)
     8) chart-puzzle       : 찢어진 100 수 배열표 조각 (+, ㄱ, ㄴ, 2×3 등)
     9) shop-menu          : 문구점·과일·간식 가게 가격표 카드
     10) clock-diag        : 오개념 진단 시계 (경과 부채꼴 · 시침/분침 오류 · 2개 비교)
     11) number-pyramid    : 3층 덧셈 수 피라미드 (신규 v20261216c)
     12) cross-sum-puzzle  : 가운데 수 공유 십자(+) 세 수의 합 퍼즐 (신규 v20261216c)
     13) path-distance     : 갈래길·일렬 거리·비례 어림 도식 (신규 v20261216c)
     14) lineup-diagram    : 한 줄 서기(앞·뒤 순서 / 사이 인원) 도식 (신규 v20261216c)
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

  function num(n) {
    return Math.round(n * 10) / 10;
  }

  function isBlankToken(ch) {
    return ch === '□' || ch === '?' || ch === '㉠' || ch === '㉡' || ch === '㉢' || ch === '★' || ch === '△';
  }

  /* ---------------------------------------------------------
     1. vertical-calc-work · 첨삭 세로셈 · 자리 맞춤 오류 · 복면산
     --------------------------------------------------------- */
  function toDigitCells(val) {
    if (Array.isArray(val)) return val.map(function (x) { return x == null ? '' : String(x); });
    if (val == null || val === '') return [];
    return String(val).split('');
  }

  function renderVerticalCalcWork(v) {
    const op = v.op || '+';
    const aArr = toDigitCells(v.a);
    const bArr = toDigitCells(v.b);
    const rArr = v.result != null ? toDigitCells(v.result) : null;
    const carriesLen = Array.isArray(v.carries) ? v.carries.length : 0;
    const cols = Math.max(aArr.length, bArr.length, rArr ? rArr.length : 0, carriesLen, 2);

    function padRight(arr) {
      const out = arr.slice();
      while (out.length < cols) out.unshift('');
      return out;
    }

    function padLeftMisalign(arr) {
      const out = arr.slice();
      while (out.length < cols) out.push('');
      return out;
    }

    const rowA = padRight(aArr);
    const rowB = v.alignError === 'left' ? padLeftMisalign(bArr) : padRight(bArr);
    const rowR = rArr ? padRight(rArr) : null;

    let carries = null;
    if (Array.isArray(v.carries)) {
      carries = padRight(v.carries);
    } else if (v.carries && typeof v.carries === 'object') {
      carries = [];
      for (let i = 0; i < cols; i++) carries.push('');
      if (v.carries.ones != null && cols >= 1) carries[cols - 1] = String(v.carries.ones);
      if (v.carries.tens != null && cols >= 2) carries[cols - 2] = String(v.carries.tens);
      if (v.carries.hundreds != null && cols >= 3) carries[cols - 3] = String(v.carries.hundreds);
    }

    const strikeSet = {};
    (v.strikeCols || []).forEach(function (idx) { strikeSet[idx] = true; });

    function renderDigitCell(ch, extraCls) {
      if (ch === '') return '<span class="vcw-cell is-empty"></span>';
      if (isBlankToken(ch)) {
        const mark = ch === '□' || ch === '?' ? '' : esc(ch);
        return '<span class="vcw-cell is-blank">' + mark + '</span>';
      }
      return '<span class="vcw-cell' + (extraCls ? ' ' + extraCls : '') + '">' + esc(ch) + '</span>';
    }

    let html = '<div class="vv-vcw-wrap' + (v.wrong ? ' is-wrong' : '') + '">';
    if (v.label) {
      html += '<div class="vv-vcw-label">' + esc(v.label) + '</div>';
    }
    html += '<div class="vv-vcw-grid" style="--vcw-cols:' + cols + ';">';

    if (carries && carries.some(function (c) { return c !== ''; })) {
      html += '<div class="vcw-row is-carry"><span class="vcw-op"></span>' +
        carries.map(function (c) {
          return '<span class="vcw-carry">' + esc(c) + '</span>';
        }).join('') +
      '</div>';
    }

    html += '<div class="vcw-row"><span class="vcw-op"></span>' +
      rowA.map(function (ch, idx) {
        return renderDigitCell(ch, strikeSet[idx] ? 'is-strike' : '');
      }).join('') +
    '</div>';

    html += '<div class="vcw-row is-line"><span class="vcw-op">' + esc(op) + '</span>' +
      rowB.map(function (ch) {
        return renderDigitCell(ch, v.alignError === 'left' && ch !== '' ? 'is-err-hl' : '');
      }).join('') +
    '</div>';

    if (rowR) {
      html += '<div class="vcw-row is-res"><span class="vcw-op"></span>' +
        rowR.map(function (ch) {
          return renderDigitCell(ch, v.wrong ? 'is-wrong-num' : '');
        }).join('') +
      '</div>';
    } else {
      html += '<div class="vcw-row is-res"><span class="vcw-op"></span>' +
        '<span class="vcw-ans-blank" style="grid-column:2 / -1;"></span>' +
      '</div>';
    }

    html += '</div>';
    if (v.note) html += '<div class="vv-vcw-note">' + esc(v.note) + '</div>';
    html += '</div>';
    return html;
  }

  /* ---------------------------------------------------------
     2. composite-pair · 도판 2~3개 나란히/상하 복합 비교
     --------------------------------------------------------- */
  function renderCompositePair(v) {
    const items = Array.isArray(v.items) ? v.items : [];
    const layout = v.layout === 'col' ? 'col' : 'row';
    const conn = v.connector || '';
    const renderFn = (MathBank.visuals && MathBank.visuals.render) ? MathBank.visuals.render : function () { return ''; };

    let html = '<div class="vv-comp is-' + layout + '">';
    items.forEach(function (it, idx) {
      if (idx > 0 && conn) {
        html += '<div class="vv-comp-conn">' + esc(conn) + '</div>';
      }
      const inner = it.visual ? renderFn(it.visual) : (it.html || '');
      html +=
        '<div class="vv-comp-card">' +
          (it.label ? '<div class="vv-comp-lbl">' + esc(it.label) + '</div>' : '') +
          '<div class="vv-comp-body">' + inner + '</div>' +
        '</div>';
    });
    html += '</div>';
    return html;
  }

  /* ---------------------------------------------------------
     3. ten-make-bridge · 10 만들기 · 10에서 빼기 가르기 다리
     --------------------------------------------------------- */
  function renderTenMakeBridge(v) {
    const mode = v.mode || 'add-front';
    const a = v.a != null ? String(v.a) : '8';
    const b = v.b != null ? String(v.b) : '5';
    const op = (mode === 'sub-ten' || mode === 'sub-bridge') ? '−' : '+';
    const s1 = v.splitA != null ? String(v.splitA) : '?';
    const s2 = v.splitB != null ? String(v.splitB) : '?';
    const tenVal = v.tenBox != null ? String(v.tenBox) : '10';
    const ansVal = v.answer != null ? String(v.answer) : '?';
    const isErr = !!v.highlightError;

    const W = 420, H = 148;
    const xA = 95, xOp = 150, xB = 205, xEq = 262, xAns = 326;
    const yTop = 34;

    function boxNode(cx, cy, val, w, h, fill, stroke, txtCol) {
      const blank = isBlankToken(val);
      const bf = blank ? '#EFF6FF' : fill;
      const bs = blank ? '#2563EB' : stroke;
      const dash = blank ? ' stroke-dasharray="4 3"' : '';
      const tc = blank ? '#1D4ED8' : (txtCol || '#0F172A');
      const disp = val === '□' ? '?' : val;
      return (
        '<rect x="' + num(cx - w / 2) + '" y="' + num(cy - h / 2) + '" width="' + w + '" height="' + h + '" rx="8" fill="' + bf + '" stroke="' + bs + '" stroke-width="2.2"' + dash + '/>' +
        '<text x="' + cx + '" y="' + num(cy + 6) + '" text-anchor="middle" font-size="18" font-weight="900" fill="' + tc + '">' + esc(disp) + '</text>'
      );
    }

    let svg = '<svg class="vis-svg vv-tmb-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="10 만들기 가르기 그림">';
    svg += boxNode(xA, yTop, a, 52, 34, '#F8FAFC', '#475569');
    svg += '<text x="' + xOp + '" y="' + (yTop + 7) + '" text-anchor="middle" font-size="22" font-weight="900" fill="#334155">' + op + '</text>';
    svg += boxNode(xB, yTop, b, 52, 34, '#F8FAFC', '#475569');
    svg += '<text x="' + xEq + '" y="' + (yTop + 7) + '" text-anchor="middle" font-size="22" font-weight="900" fill="#334155">=</text>';
    svg += boxNode(xAns, yTop, ansVal, 58, 34, isErr ? '#FEE2E2' : '#ECFDF5', isErr ? '#DC2626' : '#059669', isErr ? '#B91C1C' : '#065F46');

    const ySplit = 88;
    const yTen = 128;
    const bridgeCol = isErr ? '#DC2626' : '#F97316';
    const bridgeFill = isErr ? '#FEF2F2' : '#FFF7ED';

    if (mode === 'add-front' || mode === 'sub-bridge') {
      const sx1 = xB - 32, sx2 = xB + 32;
      svg += '<line x1="' + xB + '" y1="' + (yTop + 17) + '" x2="' + sx1 + '" y2="' + (ySplit - 15) + '" stroke="#64748B" stroke-width="2.2"/>';
      svg += '<line x1="' + xB + '" y1="' + (yTop + 17) + '" x2="' + sx2 + '" y2="' + (ySplit - 15) + '" stroke="#64748B" stroke-width="2.2"/>';
      svg += boxNode(sx1, ySplit, s1, 42, 30, '#FEF3C7', '#D97706');
      svg += boxNode(sx2, ySplit, s2, 42, 30, '#DCFCE7', '#16A34A');
      const midT = (xA + sx1) / 2;
      svg += '<path d="M ' + xA + ' ' + (yTop + 17) + ' L ' + xA + ' ' + (yTen - 4) + ' L ' + (midT - 26) + ' ' + (yTen - 4) + '" fill="none" stroke="' + bridgeCol + '" stroke-width="2.4" stroke-linejoin="round"/>';
      svg += '<path d="M ' + sx1 + ' ' + (ySplit + 15) + ' L ' + sx1 + ' ' + (yTen - 4) + ' L ' + (midT + 26) + ' ' + (yTen - 4) + '" fill="none" stroke="' + bridgeCol + '" stroke-width="2.4" stroke-linejoin="round"/>';
      svg += boxNode(midT, yTen - 4, tenVal, 50, 28, bridgeFill, bridgeCol, isErr ? '#B91C1C' : '#C2410C');
    } else if (mode === 'add-back') {
      const sx1 = xA - 32, sx2 = xA + 32;
      svg += '<line x1="' + xA + '" y1="' + (yTop + 17) + '" x2="' + sx1 + '" y2="' + (ySplit - 15) + '" stroke="#64748B" stroke-width="2.2"/>';
      svg += '<line x1="' + xA + '" y1="' + (yTop + 17) + '" x2="' + sx2 + '" y2="' + (ySplit - 15) + '" stroke="#64748B" stroke-width="2.2"/>';
      svg += boxNode(sx1, ySplit, s1, 42, 30, '#DCFCE7', '#16A34A');
      svg += boxNode(sx2, ySplit, s2, 42, 30, '#FEF3C7', '#D97706');
      const midT = (sx2 + xB) / 2;
      svg += '<path d="M ' + sx2 + ' ' + (ySplit + 15) + ' L ' + sx2 + ' ' + (yTen - 4) + ' L ' + (midT - 26) + ' ' + (yTen - 4) + '" fill="none" stroke="' + bridgeCol + '" stroke-width="2.4" stroke-linejoin="round"/>';
      svg += '<path d="M ' + xB + ' ' + (yTop + 17) + ' L ' + xB + ' ' + (yTen - 4) + ' L ' + (midT + 26) + ' ' + (yTen - 4) + '" fill="none" stroke="' + bridgeCol + '" stroke-width="2.4" stroke-linejoin="round"/>';
      svg += boxNode(midT, yTen - 4, tenVal, 50, 28, bridgeFill, bridgeCol, isErr ? '#B91C1C' : '#C2410C');
    } else {
      const sx1 = xA - 32, sx2 = xA + 32;
      svg += '<line x1="' + xA + '" y1="' + (yTop + 17) + '" x2="' + sx1 + '" y2="' + (ySplit - 15) + '" stroke="#64748B" stroke-width="2.2"/>';
      svg += '<line x1="' + xA + '" y1="' + (yTop + 17) + '" x2="' + sx2 + '" y2="' + (ySplit - 15) + '" stroke="#64748B" stroke-width="2.2"/>';
      svg += boxNode(sx1, ySplit, s1, 42, 30, '#DCFCE7', '#16A34A');
      svg += boxNode(sx2, ySplit, s2, 42, 30, '#FEF3C7', '#D97706');
      const midT = (sx2 + xB) / 2;
      svg += '<path d="M ' + sx2 + ' ' + (ySplit + 15) + ' L ' + sx2 + ' ' + (yTen - 4) + ' L ' + (midT - 26) + ' ' + (yTen - 4) + '" fill="none" stroke="' + bridgeCol + '" stroke-width="2.4" stroke-linejoin="round"/>';
      svg += '<path d="M ' + xB + ' ' + (yTop + 17) + ' L ' + xB + ' ' + (yTen - 4) + ' L ' + (midT + 26) + ' ' + (yTen - 4) + '" fill="none" stroke="' + bridgeCol + '" stroke-width="2.4" stroke-linejoin="round"/>';
      svg += boxNode(midT, yTen - 4, tenVal, 50, 28, bridgeFill, bridgeCol, isErr ? '#B91C1C' : '#C2410C');
    }

    if (v.caption) {
      svg += '<text x="' + (W - 14) + '" y="' + (H - 8) + '" text-anchor="end" font-size="11.5" font-weight="800" fill="#64748B">' + esc(v.caption) + '</text>';
    }
    svg += '</svg>';
    return '<div class="vis-box">' + svg + '</div>';
  }

  /* ---------------------------------------------------------
     4. expr-balance · 수식 양팔 저울
     --------------------------------------------------------- */
  function renderExprBalance(v) {
    const W = 320, H = 166;
    const tilt = v.tilt === 'left' ? -8 : (v.tilt === 'right' ? 8 : 0);
    const px = 160, py = 64, half = 104;
    const rad = tilt * Math.PI / 180;
    const lx = px - half * Math.cos(rad), ly = py + half * Math.sin(rad) * -1;
    const rx = px + half * Math.cos(rad), ry = py - half * Math.sin(rad) * -1;
    const centerMark = v.centerMark != null ? v.centerMark : (tilt === 0 ? '=' : (tilt < 0 ? '>' : '<'));

    let svg = '<svg class="vis-svg vv-ebal-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="수식 양팔저울">';
    svg += '<polygon points="160,68 136,148 184,148" fill="#CBD5E1" stroke="#475569" stroke-width="2.2" stroke-linejoin="round"/>';
    svg += '<rect x="112" y="148" width="96" height="10" rx="5" fill="#94A3B8" stroke="#475569" stroke-width="2"/>';
    svg += '<line x1="' + num(lx) + '" y1="' + num(ly) + '" x2="' + num(rx) + '" y2="' + num(ry) + '" stroke="#334155" stroke-width="5.5" stroke-linecap="round"/>';
    svg += '<circle cx="160" cy="64" r="15" fill="#FEF3C7" stroke="#D97706" stroke-width="2.4"/>';
    if (centerMark) {
      svg += '<text x="160" y="70" text-anchor="middle" font-size="17" font-weight="900" fill="#B45309">' + esc(centerMark) + '</text>';
    }

    function drawPan(cx, cy, text, bg, bd, txCol) {
      const pyPan = cy + 36;
      let s = '<line x1="' + num(cx) + '" y1="' + num(cy) + '" x2="' + num(cx - 42) + '" y2="' + num(pyPan) + '" stroke="#64748B" stroke-width="1.8"/>';
      s += '<line x1="' + num(cx) + '" y1="' + num(cy) + '" x2="' + num(cx + 42) + '" y2="' + num(pyPan) + '" stroke="#64748B" stroke-width="1.8"/>';
      s += '<path d="M' + num(cx - 48) + ' ' + num(pyPan) + ' L' + num(cx + 48) + ' ' + num(pyPan) + ' Q' + num(cx + 42) + ' ' + num(pyPan + 12) + ' ' + num(cx) + ' ' + num(pyPan + 12) + ' Q' + num(cx - 42) + ' ' + num(pyPan + 12) + ' ' + num(cx - 48) + ' ' + num(pyPan) + ' Z" fill="#E2E8F0" stroke="#475569" stroke-width="2"/>';
      s += '<rect x="' + num(cx - 48) + '" y="' + num(pyPan - 30) + '" width="96" height="28" rx="8" fill="' + bg + '" stroke="' + bd + '" stroke-width="2.2"/>';
      const fontSize = String(text).length >= 9 ? 13 : 15.5;
      s += '<text x="' + num(cx) + '" y="' + num(pyPan - 11) + '" text-anchor="middle" font-size="' + fontSize + '" font-weight="900" fill="' + txCol + '">' + esc(text) + '</text>';
      return s;
    }

    svg += drawPan(lx, ly, v.left || '?', '#EFF6FF', '#2563EB', '#1E3A8A');
    svg += drawPan(rx, ry, v.right || '?', '#FDF2F8', '#DB2777', '#9D174D');
    svg += '</svg>';
    return '<div class="vis-box">' + svg + (v.note ? '<div class="vv-caption">' + esc(v.note) + '</div>' : '') + '</div>';
  }

  /* ---------------------------------------------------------
     5. geoboard-dots · 점판 도형 · 보조선 분할 · 점 선택
     --------------------------------------------------------- */
  function renderGeoboardDots(v) {
    const cols = Math.max(3, Math.min(7, v.cols || 5));
    const rows = Math.max(3, Math.min(7, v.rows || 5));
    const gap = 32;
    const pad = 22;
    const W = (cols - 1) * gap + pad * 2;
    const H = (rows - 1) * gap + pad * 2;

    function pt(rc) {
      return [pad + rc[0] * gap, pad + rc[1] * gap];
    }

    let svg = '<svg class="vis-svg vv-geo-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="점판 도형">';
    svg += '<rect x="3" y="3" width="' + (W - 6) + '" height="' + (H - 6) + '" rx="12" fill="#FFFBEB" stroke="#F59E0B" stroke-width="2"/>';

    (v.polygons || []).forEach(function (poly) {
      const pts = (poly.points || []).map(function (p) { return pt(p).join(','); }).join(' ');
      const col = poly.stroke || '#3B82F6';
      const fill = poly.fill || col;
      svg += '<polygon points="' + pts + '" fill="' + fill + '" fill-opacity="0.22" stroke="' + col + '" stroke-width="2.8" stroke-linejoin="round"/>';
    });

    (v.openPaths || []).forEach(function (op) {
      const pts = (op.points || []).map(function (p) { return pt(p).join(','); }).join(' ');
      svg += '<polyline points="' + pts + '" fill="none" stroke="' + (op.color || '#2563EB') + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
    });

    (v.lines || []).forEach(function (ln) {
      const p1 = pt(ln.from), p2 = pt(ln.to);
      const col = ln.color || '#EF4444';
      const dash = ln.dashed !== false ? ' stroke-dasharray="5 3"' : '';
      svg += '<line x1="' + p1[0] + '" y1="' + p1[1] + '" x2="' + p2[0] + '" y2="' + p2[1] + '" stroke="' + col + '" stroke-width="2.6" stroke-linecap="round"' + dash + '/>';
      if (ln.label) {
        svg += '<text x="' + num((p1[0] + p2[0]) / 2) + '" y="' + num((p1[1] + p2[1]) / 2 - 6) + '" text-anchor="middle" font-size="12" font-weight="900" fill="' + col + '">' + esc(ln.label) + '</text>';
      }
    });

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const p = pt([c, r]);
        svg += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3" fill="#94A3B8"/>';
      }
    }

    (v.points || []).forEach(function (item) {
      const p = pt(item.pos);
      const col = item.color || '#DC2626';
      svg += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6" fill="' + col + '" stroke="#FFFFFF" stroke-width="1.8"/>';
      if (item.label) {
        const dy = item.pos[1] === 0 ? 18 : -10;
        svg += '<text x="' + p[0] + '" y="' + (p[1] + dy) + '" text-anchor="middle" font-size="13.5" font-weight="900" fill="' + col + '">' + esc(item.label) + '</text>';
      }
    });

    svg += '</svg>';
    return '<div class="vis-box vis-center">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
  }

  /* ---------------------------------------------------------
     6. ruler-error · 부러진 자 · 0 미정렬 · 비스듬한 측정 오개념
     --------------------------------------------------------- */
  function renderRulerError(v) {
    const mode = v.mode || 'broken';
    const minVal = v.minVal != null ? v.minVal : (mode === 'broken' ? 2 : 0);
    const maxVal = v.maxVal != null ? v.maxVal : (minVal + 10);
    const startVal = v.startVal != null ? v.startVal : (mode === 'broken' ? minVal + 1 : 0);
    const endVal = v.endVal != null ? v.endVal : Math.min(maxVal, startVal + 6);
    const span = Math.max(1, maxVal - minVal);

    const W = 500, H = 114;
    const leftMargin = mode === 'edge-zero' ? 46 : 30;
    const rightMargin = 26;
    const rulerW = W - leftMargin - rightMargin;
    const rulerY = 56, rulerH = 44;

    function xOf(val) {
      return leftMargin + ((val - minVal) / span) * rulerW;
    }

    let svg = '<svg class="vis-svg vv-rerr-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="눈금자 측정 그림">';

    const rxStart = mode === 'edge-zero' ? 14 : (leftMargin - 12);
    const rxEnd = leftMargin + rulerW + 12;
    if (mode === 'broken') {
      const bx = leftMargin - 10;
      const d = 'M ' + bx + ' ' + rulerY +
        ' L ' + rxEnd + ' ' + rulerY +
        ' L ' + rxEnd + ' ' + (rulerY + rulerH) +
        ' L ' + bx + ' ' + (rulerY + rulerH) +
        ' L ' + (bx + 6) + ' ' + (rulerY + 34) +
        ' L ' + (bx - 2) + ' ' + (rulerY + 23) +
        ' L ' + (bx + 7) + ' ' + (rulerY + 11) + ' Z';
      svg += '<path d="' + d + '" fill="#FEF3C7" stroke="#D97706" stroke-width="2" stroke-linejoin="round"/>';
    } else {
      svg += '<rect x="' + rxStart + '" y="' + rulerY + '" width="' + (rxEnd - rxStart) + '" height="' + rulerH + '" rx="5" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/>';
    }

    for (let val = minVal; val <= maxVal; val++) {
      const x = xOf(val);
      svg += '<line x1="' + num(x) + '" y1="' + rulerY + '" x2="' + num(x) + '" y2="' + (rulerY + 16) + '" stroke="#78350F" stroke-width="1.8"/>';
      svg += '<text x="' + num(x) + '" y="' + (rulerY + 34) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="#451A03">' + val + '</text>';
      if (val < maxVal) {
        const xm = xOf(val + 0.5);
        svg += '<line x1="' + num(xm) + '" y1="' + rulerY + '" x2="' + num(xm) + '" y2="' + (rulerY + 10) + '" stroke="#B45309" stroke-width="1.1"/>';
      }
    }

    const objColor = v.objColor || '#3B82F6';
    const objStroke = v.objStroke || '#1D4ED8';
    const x1 = mode === 'edge-zero' ? rxStart : xOf(startVal);
    const x2 = xOf(endVal);
    const objW = Math.max(20, x2 - x1);

    function drawObj(ox1, oy, ow, rotDeg) {
      const tf = rotDeg ? ' transform="rotate(' + rotDeg + ' ' + num(ox1) + ' ' + num(oy + 10) + ')"' : '';
      let g = '<g' + tf + '>';
      if (v.objShape === 'pencil' || !v.objShape) {
        const bw = Math.max(12, ow - 16);
        g += '<rect x="' + num(ox1) + '" y="' + oy + '" width="' + num(bw) + '" height="20" rx="3" fill="' + objColor + '" stroke="' + objStroke + '" stroke-width="1.8"/>';
        g += '<polygon points="' + num(ox1 + bw) + ',' + oy + ' ' + num(ox1 + ow) + ',' + (oy + 10) + ' ' + num(ox1 + bw) + ',' + (oy + 20) + '" fill="#FDE68A" stroke="' + objStroke + '" stroke-width="1.8"/>';
        g += '<polygon points="' + num(ox1 + ow - 5) + ',' + (oy + 7) + ' ' + num(ox1 + ow) + ',' + (oy + 10) + ' ' + num(ox1 + ow - 5) + ',' + (oy + 13) + '" fill="#1E293B"/>';
      } else {
        g += '<rect x="' + num(ox1) + '" y="' + oy + '" width="' + num(ow) + '" height="20" rx="5" fill="' + objColor + '" stroke="' + objStroke + '" stroke-width="1.8"/>';
      }
      if (v.objLabel) {
        g += '<text x="' + num(ox1 + ow / 2) + '" y="' + (oy + 14) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="#FFFFFF">' + esc(v.objLabel) + '</text>';
      }
      g += '</g>';
      return g;
    }

    if (mode === 'tilted') {
      svg += drawObj(x1, 24, objW, -8);
    } else {
      svg += '<line x1="' + num(x1) + '" y1="18" x2="' + num(x1) + '" y2="' + rulerY + '" stroke="#EF4444" stroke-width="1.6" stroke-dasharray="3 2"/>';
      svg += '<line x1="' + num(x2) + '" y1="18" x2="' + num(x2) + '" y2="' + rulerY + '" stroke="#EF4444" stroke-width="1.6" stroke-dasharray="3 2"/>';
      svg += drawObj(x1, 20, objW, 0);
    }

    svg += '<text x="' + (rxEnd - 2) + '" y="' + (rulerY - 6) + '" text-anchor="end" font-size="10.5" font-weight="900" fill="#92400E">(' + esc(v.unitLabel || 'cm') + ')</text>';
    svg += '</svg>';
    return '<div class="vis-box">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
  }

  /* ---------------------------------------------------------
     7. compare-bar · 2~3단 비교 띠 그림
     --------------------------------------------------------- */
  function renderCompareBar(v) {
    const bars = Array.isArray(v.bars) ? v.bars : [];
    if (!bars.length) return '';
    const maxVal = Math.max.apply(null, bars.map(function (b) { return Number(b.value) || 1; }).concat([1]));
    const palette = [
      { bg: '#BFDBFE', bd: '#2563EB', tx: '#1E3A8A' },
      { bg: '#FBCFE8', bd: '#DB2777', tx: '#831843' },
      { bg: '#A7F3D0', bd: '#059669', tx: '#064E3B' }
    ];

    const W = 470;
    const labW = 72;
    const barMaxW = 340;
    const rowH = 38;
    const hasDiff = !!(v.diff && v.diff.label);
    const H = bars.length * rowH + (hasDiff ? 36 : 16);

    let svg = '<svg class="vis-svg vv-cbar-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="비교 띠 그림">';
    svg += '<line x1="' + labW + '" y1="6" x2="' + labW + '" y2="' + (bars.length * rowH + 4) + '" stroke="#64748B" stroke-width="2"/>';

    const ends = [];
    bars.forEach(function (b, i) {
      const y = 10 + i * rowH;
      const bw = Math.max(46, Math.round(((Number(b.value) || 1) / maxVal) * barMaxW));
      const pal = palette[i % palette.length];
      const bg = b.blank ? '#EFF6FF' : (b.fill || pal.bg);
      const bd = b.color || pal.bd;
      const tx = b.textColor || pal.tx;
      const dash = b.blank ? ' stroke-dasharray="5 3"' : '';
      ends.push(labW + bw);

      svg += '<text x="' + (labW - 8) + '" y="' + (y + 19) + '" text-anchor="end" font-size="13" font-weight="900" fill="#0F172A">' + esc(b.label || '') + '</text>';
      svg += '<rect x="' + labW + '" y="' + y + '" width="' + bw + '" height="26" rx="5" fill="' + bg + '" stroke="' + bd + '" stroke-width="2"' + dash + '/>';
      svg += '<text x="' + num(labW + bw / 2) + '" y="' + (y + 18) + '" text-anchor="middle" font-size="13" font-weight="900" fill="' + tx + '">' + esc(b.text != null ? b.text : (b.blank ? '?' : b.value)) + '</text>';
    });

    if (hasDiff) {
      const i1 = v.diff.fromIdx != null ? v.diff.fromIdx : 0;
      const i2 = v.diff.toIdx != null ? v.diff.toIdx : Math.min(1, bars.length - 1);
      const xMin = Math.min(ends[i1], ends[i2]);
      const xMax = Math.max(ends[i1], ends[i2]);
      const yBase = bars.length * rowH + 6;
      svg += '<line x1="' + xMin + '" y1="10" x2="' + xMin + '" y2="' + yBase + '" stroke="#DC2626" stroke-width="1.6" stroke-dasharray="3 2"/>';
      svg += '<line x1="' + xMax + '" y1="10" x2="' + xMax + '" y2="' + yBase + '" stroke="#DC2626" stroke-width="1.6" stroke-dasharray="3 2"/>';
      const mid = (xMin + xMax) / 2;
      svg += '<path d="M ' + xMin + ' ' + (yBase - 2) + ' Q ' + xMin + ' ' + (yBase + 6) + ' ' + (xMin + 8) + ' ' + (yBase + 6) + ' L ' + (mid - 5) + ' ' + (yBase + 6) + ' L ' + mid + ' ' + (yBase + 11) + ' L ' + (mid + 5) + ' ' + (yBase + 6) + ' L ' + (xMax - 8) + ' ' + (yBase + 6) + ' Q ' + xMax + ' ' + (yBase + 6) + ' ' + xMax + ' ' + (yBase - 2) + '" fill="none" stroke="#DC2626" stroke-width="1.8"/>';
      svg += '<text x="' + num(mid) + '" y="' + (yBase + 26) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#DC2626">' + esc(v.diff.label) + '</text>';
    }

    svg += '</svg>';
    return '<div class="vis-box">' + svg + '</div>';
  }

  /* ---------------------------------------------------------
     8. chart-puzzle · 찢어진 100 수 배열표 조각
     --------------------------------------------------------- */
  function renderChartPuzzle(v) {
    const cells = Array.isArray(v.cells) ? v.cells : [];
    let html = '<div class="vv-cpuz-wrap">';
    if (v.title) html += '<div class="vv-cpuz-title">' + esc(v.title) + '</div>';
    html += '<table class="vv-cpuz-table"><tbody>';
    cells.forEach(function (row) {
      html += '<tr>';
      (row || []).forEach(function (cell) {
        if (cell === null || cell === undefined) {
          html += '<td class="is-void"></td>';
          return;
        }
        let val = cell, blank = false, hl = false;
        if (typeof cell === 'object') {
          val = cell.mark != null ? cell.mark : (cell.val != null ? cell.val : '?');
          blank = !!cell.blank || isBlankToken(String(val));
          hl = !!cell.highlight;
        } else {
          val = String(cell);
          blank = isBlankToken(val);
        }
        const cls = (blank ? 'is-blank' : 'is-num') + (hl ? ' is-hl' : '');
        html += '<td class="' + cls + '">' + esc(val === '?' ? '□' : val) + '</td>';
      });
      html += '</tr>';
    });
    html += '</tbody></table></div>';
    return html;
  }

  /* ---------------------------------------------------------
     9. shop-menu · 가게 가격표 카드
     --------------------------------------------------------- */
  function shopMiniIcon(kind, color) {
    const c = color || '#3B82F6';
    switch (kind) {
      case 'pencil':
        return '<svg class="vv-shop-ic" viewBox="0 0 28 28"><g transform="rotate(-35 14 14)"><rect x="3" y="10" width="4" height="8" rx="1.5" fill="#F9A8D4" stroke="#9D174D" stroke-width="1.4"/><rect x="7" y="10" width="13" height="8" fill="#FACC15" stroke="#B45309" stroke-width="1.4"/><polygon points="20,10 26,14 20,18" fill="#FDE68A" stroke="#B45309" stroke-width="1.4"/></g></svg>';
      case 'book':
        return '<svg class="vv-shop-ic" viewBox="0 0 28 28"><rect x="5" y="4" width="18" height="20" rx="3" fill="' + c + '" fill-opacity="0.28" stroke="' + c + '" stroke-width="1.8"/><line x1="9" y1="4" x2="9" y2="24" stroke="' + c + '" stroke-width="1.8"/><rect x="12" y="9" width="8" height="4" rx="1" fill="#FFFFFF" stroke="' + c + '" stroke-width="1.2"/></svg>';
      case 'eraser':
        return '<svg class="vv-shop-ic" viewBox="0 0 28 28"><rect x="4" y="8" width="20" height="12" rx="3" fill="#FFFFFF" stroke="#475569" stroke-width="1.8"/><rect x="13" y="8" width="11" height="12" rx="2" fill="#38BDF8" stroke="#0369A1" stroke-width="1.8"/></svg>';
      case 'crayon':
        return '<svg class="vv-shop-ic" viewBox="0 0 28 28"><rect x="4" y="10" width="15" height="8" rx="1.5" fill="#FB7185" stroke="#BE123C" stroke-width="1.5"/><polygon points="19,10 25,14 19,18" fill="#FDA4AF" stroke="#BE123C" stroke-width="1.5"/><rect x="8" y="10" width="3" height="8" fill="#FFFFFF" opacity="0.6"/></svg>';
      case 'apple':
        return '<svg class="vv-shop-ic" viewBox="0 0 28 28"><circle cx="14" cy="16" r="8" fill="#F87171" stroke="#B91C1C" stroke-width="1.6"/><path d="M14 8 C14 5,17 4,19 4" fill="none" stroke="#15803D" stroke-width="2" stroke-linecap="round"/><ellipse cx="17.5" cy="6.5" rx="3" ry="1.5" fill="#4ADE80"/></svg>';
      case 'candy':
        return '<svg class="vv-shop-ic" viewBox="0 0 28 28"><polygon points="3,10 8,14 3,18" fill="#F472B6" stroke="#BE185D" stroke-width="1.4"/><polygon points="25,10 20,14 25,18" fill="#F472B6" stroke="#BE185D" stroke-width="1.4"/><circle cx="14" cy="14" r="6.5" fill="#FBCFE8" stroke="#BE185D" stroke-width="1.6"/></svg>';
      case 'milk':
        return '<svg class="vv-shop-ic" viewBox="0 0 28 28"><path d="M8 9 L14 4 L20 9 L20 24 L8 24 Z" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="1.8" stroke-linejoin="round"/><rect x="8" y="14" width="12" height="6" fill="#60A5FA"/></svg>';
      case 'cookie':
        return '<svg class="vv-shop-ic" viewBox="0 0 28 28"><circle cx="14" cy="14" r="9.5" fill="#FCD34D" stroke="#B45309" stroke-width="1.6"/><circle cx="11" cy="11" r="1.4" fill="#78350F"/><circle cx="17" cy="12" r="1.4" fill="#78350F"/><circle cx="13" cy="17" r="1.4" fill="#78350F"/></svg>';
      case 'ball':
        return '<svg class="vv-shop-ic" viewBox="0 0 28 28"><circle cx="14" cy="14" r="9" fill="#60A5FA" stroke="#1D4ED8" stroke-width="1.6"/><path d="M7 11 Q14 16 21 11" fill="none" stroke="#FFFFFF" stroke-width="1.8"/></svg>';
      default:
        return '<svg class="vv-shop-ic" viewBox="0 0 28 28"><rect x="5" y="6" width="18" height="16" rx="4" fill="' + c + '" fill-opacity="0.25" stroke="' + c + '" stroke-width="1.8"/><circle cx="14" cy="14" r="3.5" fill="' + c + '"/></svg>';
    }
  }

  function renderShopMenu(v) {
    const items = Array.isArray(v.items) ? v.items : [];
    const cols = Math.min(4, Math.max(2, v.cols || items.length || 3));
    return (
      '<div class="vv-shop-wrap">' +
        (v.title ? '<div class="vv-shop-head">' + esc(v.title) + '</div>' : '') +
        '<div class="vv-shop-grid" style="--shop-cols:' + cols + ';">' +
          items.map(function (it, idx) {
            const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6'];
            const col = it.color || colors[idx % colors.length];
            return (
              '<div class="vv-shop-card">' +
                (it.badge ? '<span class="vv-shop-badge">' + esc(it.badge) + '</span>' : '') +
                shopMiniIcon(it.icon || 'tag', col) +
                '<div class="vv-shop-name">' + esc(it.name || '') + '</div>' +
                '<div class="vv-shop-price">' + esc(it.price != null ? it.price : '') + '</div>' +
              '</div>'
            );
          }).join('') +
        '</div>' +
      '</div>'
    );
  }

  /* ---------------------------------------------------------
     10. clock-diag · 오개념 진단용 아날로그 시계
     --------------------------------------------------------- */
  function singleDiagClockSVG(c) {
    const h = c.h != null ? c.h : 3;
    const m = c.m != null ? c.m : 50;
    const mode = c.mode || 'normal';
    const cx = 76, cy = 76, r = 62;

    let hDeg = ((h % 12) * 30) + (m * 0.5);
    let mDeg = m * 6;
    if (mode === 'stuck-hour') {
      hDeg = (h % 12) * 30;
    }
    if (c.hourDegOverride != null) hDeg = c.hourDegOverride;
    if (c.minDegOverride != null) mDeg = c.minDegOverride;

    const hRad = (hDeg - 90) * Math.PI / 180;
    const mRad = (mDeg - 90) * Math.PI / 180;

    const hLen = mode === 'swapped' ? 48 : 31;
    const mLen = mode === 'swapped' ? 31 : 48;
    const hW = mode === 'swapped' ? 3 : 5.2;
    const mW = mode === 'swapped' ? 5.2 : 3;

    let svg = '<svg class="vis-clock-svg vv-cdiag-svg" viewBox="0 0 152 ' + (c.label ? 176 : 152) + '" role="img" aria-label="진단용 시계">';
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r + 4) + '" fill="#E0F2FE" stroke="#0369A1" stroke-width="3"/>';
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#FFFFFF" stroke="#7DD3FC" stroke-width="1.5"/>';

    if (c.sector && c.sector.fromMin != null && c.sector.toMin != null) {
      const fMin = Number(c.sector.fromMin) % 60;
      const tMin = Number(c.sector.toMin) % 60;
      let delta = tMin - fMin;
      if (delta <= 0) delta += 60;
      const a1 = (fMin * 6 - 90) * Math.PI / 180;
      const a2 = ((fMin + delta) * 6 - 90) * Math.PI / 180;
      const sr = r - 9;
      const x1 = cx + Math.cos(a1) * sr, y1 = cy + Math.sin(a1) * sr;
      const x2 = cx + Math.cos(a2) * sr, y2 = cy + Math.sin(a2) * sr;
      const largeArc = delta > 30 ? 1 : 0;
      const sCol = c.sector.color || '#FDE68A';
      svg += '<path d="M ' + cx + ' ' + cy + ' L ' + num(x1) + ' ' + num(y1) + ' A ' + sr + ' ' + sr + ' 0 ' + largeArc + ' 1 ' + num(x2) + ' ' + num(y2) + ' Z" fill="' + sCol + '" fill-opacity="0.62" stroke="#F59E0B" stroke-width="1.2"/>';
    }

    for (let i = 0; i < 60; i++) {
      const ang = (i * 6 - 90) * Math.PI / 180;
      const isMajor = i % 5 === 0;
      const r1 = r - (isMajor ? 8 : 4.5);
      const r2 = r - 1.5;
      svg += '<line x1="' + num(cx + Math.cos(ang) * r1) + '" y1="' + num(cy + Math.sin(ang) * r1) + '" x2="' + num(cx + Math.cos(ang) * r2) + '" y2="' + num(cy + Math.sin(ang) * r2) + '" stroke="' + (isMajor ? '#0F172A' : '#94A3B8') + '" stroke-width="' + (isMajor ? '2.2' : '1.1') + '"/>';
    }

    for (let n = 1; n <= 12; n++) {
      const ang = (n * 30 - 90) * Math.PI / 180;
      const nr = r - 17.5;
      svg += '<text x="' + num(cx + Math.cos(ang) * nr) + '" y="' + num(cy + Math.sin(ang) * nr + 4.5) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="#0F172A">' + n + '</text>';
    }

    svg += '<line x1="' + cx + '" y1="' + cy + '" x2="' + num(cx + Math.cos(mRad) * mLen) + '" y2="' + num(cy + Math.sin(mRad) * mLen) + '" stroke="#E11D48" stroke-width="' + mW + '" stroke-linecap="round"/>';
    svg += '<line x1="' + cx + '" y1="' + cy + '" x2="' + num(cx + Math.cos(hRad) * hLen) + '" y2="' + num(cy + Math.sin(hRad) * hLen) + '" stroke="#059669" stroke-width="' + hW + '" stroke-linecap="round"/>';
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="4.5" fill="#0F172A" stroke="#FFFFFF" stroke-width="1.5"/>';

    if (c.label) {
      svg += '<rect x="14" y="148" width="124" height="23" rx="8" fill="#F0F9FF" stroke="#38BDF8" stroke-width="1.4"/>';
      svg += '<text x="76" y="164" text-anchor="middle" font-size="11.5" font-weight="900" fill="#0369A1">' + esc(c.label) + '</text>';
    }
    svg += '</svg>';
    return svg;
  }

  function renderClockDiag(v) {
    if (Array.isArray(v.clocks) && v.clocks.length) {
      return (
        '<div class="vis-clocks-row">' +
          v.clocks.map(function (c, idx) {
            return (idx > 0 && v.arrowLabel !== false
              ? '<div class="clock-arrow-box"><span class="clock-arrow">➜</span>' + (typeof v.arrowLabel === 'string' ? '<span class="clock-arrow-lbl">' + esc(v.arrowLabel) + '</span>' : '') + '</div>'
              : '') + singleDiagClockSVG(c);
          }).join('') +
        '</div>'
      );
    }
    return '<div class="vis-clocks-row">' + singleDiagClockSVG(v) + '</div>';
  }

  /* ---------------------------------------------------------
     11. number-pyramid · 3층 덧셈 수 피라미드
     - rows: [['★'], ['□', '□'], [15, 18, 12]] (위 → 아래)
     --------------------------------------------------------- */
  function renderNumberPyramid(v) {
    const rows = Array.isArray(v.rows) && v.rows.length
      ? v.rows
      : [
          [v.top != null ? v.top : '★'],
          Array.isArray(v.mid) ? v.mid : ['□', '□'],
          Array.isArray(v.bottom) ? v.bottom : [12, 15, 10]
        ];
    const maxCols = Math.max.apply(null, rows.map(function (r) { return r.length; }).concat([3]));
    const cellW = 66, cellH = 34, gapX = 10, gapY = 12;
    const W = Math.max(240, maxCols * cellW + (maxCols - 1) * gapX + 32);
    const H = rows.length * cellH + (rows.length - 1) * gapY + 34;
    const rowThemes = [
      { bg: '#FEF3C7', bd: '#D97706', tx: '#92400E' },
      { bg: '#DBEAFE', bd: '#2563EB', tx: '#1E3A8A' },
      { bg: '#DCFCE7', bd: '#059669', tx: '#065F46' }
    ];

    let svg = '<svg class="vis-svg vv-pyr-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="덧셈 수 피라미드">';

    // Connector lines between adjacent levels
    for (let r = 0; r < rows.length - 1; r++) {
      const curLen = rows[r].length;
      const nxtLen = rows[r + 1].length;
      const curRowW = curLen * cellW + (curLen - 1) * gapX;
      const nxtRowW = nxtLen * cellW + (nxtLen - 1) * gapX;
      const curX0 = (W - curRowW) / 2;
      const nxtX0 = (W - nxtRowW) / 2;
      const yTop = 10 + r * (cellH + gapY) + cellH;
      const yBot = 10 + (r + 1) * (cellH + gapY);
      for (let c = 0; c < curLen; c++) {
        const cx = curX0 + c * (cellW + gapX) + cellW / 2;
        if (c < nxtLen) {
          const lx = nxtX0 + c * (cellW + gapX) + cellW / 2;
          svg += '<line x1="' + num(cx - 10) + '" y1="' + yTop + '" x2="' + num(lx) + '" y2="' + yBot + '" stroke="#94A3B8" stroke-width="2"/>';
        }
        if (c + 1 < nxtLen) {
          const rx = nxtX0 + (c + 1) * (cellW + gapX) + cellW / 2;
          svg += '<line x1="' + num(cx + 10) + '" y1="' + yTop + '" x2="' + num(rx) + '" y2="' + yBot + '" stroke="#94A3B8" stroke-width="2"/>';
        }
      }
    }

    rows.forEach(function (row, r) {
      const rowW = row.length * cellW + (row.length - 1) * gapX;
      const x0 = (W - rowW) / 2;
      const y = 10 + r * (cellH + gapY);
      const pal = rowThemes[Math.min(r, rowThemes.length - 1)];
      row.forEach(function (cell, c) {
        const val = cell == null ? '□' : String(cell);
        const blank = isBlankToken(val);
        const x = x0 + c * (cellW + gapX);
        const fill = blank ? '#EFF6FF' : pal.bg;
        const stroke = blank ? '#2563EB' : pal.bd;
        const dash = blank ? ' stroke-dasharray="4 3"' : '';
        const txCol = blank ? '#1D4ED8' : pal.tx;
        svg += '<rect x="' + num(x) + '" y="' + y + '" width="' + cellW + '" height="' + cellH + '" rx="9" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2.2"' + dash + '/>';
        svg += '<text x="' + num(x + cellW / 2) + '" y="' + (y + 23) + '" text-anchor="middle" font-size="16" font-weight="900" fill="' + txCol + '">' + esc(val === '?' ? '□' : val) + '</text>';
      });
    });

    const cap = v.caption != null ? v.caption : '아래 두 칸의 합 = 바로 위 칸';
    if (cap) {
      svg += '<text x="' + (W / 2) + '" y="' + (H - 5) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#64748B">' + esc(cap) + '</text>';
    }
    svg += '</svg>';
    return '<div class="vis-box vis-center">' + svg + '</div>';
  }

  /* ---------------------------------------------------------
     12. cross-sum-puzzle · 십자(+) 세 수의 합 퍼즐
     - top, bottom, left, right, center, sumLabel
     --------------------------------------------------------- */
  function renderCrossSumPuzzle(v) {
    const W = 230, H = 204;
    const sz = 46, gap = 10;
    const cx = W / 2;
    const topPad = v.sumLabel ? 30 : 12;
    const cy = topPad + sz + gap + sz / 2;

    function drawBox(bx, by, rawVal, isCenter) {
      const val = rawVal == null ? '□' : String(rawVal);
      const blank = isBlankToken(val);
      const fill = blank ? '#EFF6FF' : (isCenter ? '#FEF3C7' : '#FFFFFF');
      const stroke = blank ? '#2563EB' : (isCenter ? '#D97706' : '#475569');
      const dash = blank ? ' stroke-dasharray="4 3"' : '';
      const txCol = blank ? '#1D4ED8' : (isCenter ? '#92400E' : '#0F172A');
      return (
        '<rect x="' + num(bx - sz / 2) + '" y="' + num(by - sz / 2) + '" width="' + sz + '" height="' + sz + '" rx="10" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2.4"' + dash + '/>' +
        '<text x="' + num(bx) + '" y="' + num(by + 6) + '" text-anchor="middle" font-size="17" font-weight="900" fill="' + txCol + '">' + esc(val === '?' ? '□' : val) + '</text>'
      );
    }

    let svg = '<svg class="vis-svg vv-cross-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="세 수의 합 퍼즐">';
    if (v.sumLabel) {
      svg += '<rect x="26" y="4" width="178" height="22" rx="11" fill="#F0FDF4" stroke="#10B981" stroke-width="1.5"/>';
      svg += '<text x="' + cx + '" y="19" text-anchor="middle" font-size="11.5" font-weight="900" fill="#065F46">' + esc(v.sumLabel) + '</text>';
    }
    // Cross bar guide lines
    svg += '<line x1="' + cx + '" y1="' + num(cy - sz - gap) + '" x2="' + cx + '" y2="' + num(cy + sz + gap) + '" stroke="#CBD5E1" stroke-width="6" stroke-linecap="round"/>';
    svg += '<line x1="' + num(cx - sz - gap) + '" y1="' + cy + '" x2="' + num(cx + sz + gap) + '" y2="' + cy + '" stroke="#CBD5E1" stroke-width="6" stroke-linecap="round"/>';

    svg += drawBox(cx, cy - sz - gap, v.top, false);
    svg += drawBox(cx, cy + sz + gap, v.bottom, false);
    svg += drawBox(cx - sz - gap, cy, v.left, false);
    svg += drawBox(cx + sz + gap, cy, v.right, false);
    svg += drawBox(cx, cy, v.center, true);
    svg += '</svg>';
    return '<div class="vis-box vis-center">' + svg + '</div>';
  }

  /* ---------------------------------------------------------
     13. path-distance · 갈래길(fork) · 일렬 거리(linear) · 비례 어림(scale)
     --------------------------------------------------------- */
  function renderPathDistance(v) {
    const mode = v.mode || 'fork';
    const W = 480;

    if (mode === 'scale') {
      const H = 112;
      const ratio = Math.max(2, Math.min(6, Number(v.ratio || 3)));
      const x1 = 36, x2 = 444, barW = x2 - x1;
      const segW = barW / ratio;
      let svg = '<svg class="vis-svg vv-path-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="길이 비례 어림 그림">';
      // Top whole brace
      const midAll = (x1 + x2) / 2;
      svg += '<path d="M ' + x1 + ' 30 Q ' + x1 + ' 22 ' + (x1 + 10) + ' 22 L ' + (midAll - 6) + ' 22 L ' + midAll + ' 16 L ' + (midAll + 6) + ' 22 L ' + (x2 - 10) + ' 22 Q ' + x2 + ' 22 ' + x2 + ' 30" fill="none" stroke="#0F172A" stroke-width="1.8"/>';
      svg += '<text x="' + midAll + '" y="13" text-anchor="middle" font-size="12" font-weight="900" fill="#0F172A">' + esc(v.totalLabel || ('전체의 ' + ratio + '배')) + '</text>';
      // Part 1 (known)
      svg += '<rect x="' + x1 + '" y="38" width="' + num(segW) + '" height="28" rx="4" fill="#FDBA74" stroke="#C2410C" stroke-width="2"/>';
      svg += '<text x="' + num(x1 + segW / 2) + '" y="56" text-anchor="middle" font-size="12" font-weight="900" fill="#7C2D12">' + esc(v.partLabel || '') + '</text>';
      // Rest (ratio - 1 parts)
      svg += '<rect x="' + num(x1 + segW) + '" y="38" width="' + num(barW - segW) + '" height="28" rx="4" fill="#EFF6FF" stroke="#2563EB" stroke-width="2" stroke-dasharray="5 3"/>';
      for (let k = 2; k < ratio; k++) {
        const dx = x1 + segW * k;
        svg += '<line x1="' + num(dx) + '" y1="38" x2="' + num(dx) + '" y2="66" stroke="#93C5FD" stroke-width="1.4" stroke-dasharray="3 2"/>';
      }
      svg += '<text x="' + num(x1 + segW + (barW - segW) / 2) + '" y="56" text-anchor="middle" font-size="12.5" font-weight="900" fill="#1D4ED8">' + esc(v.restLabel || '약 ? m') + '</text>';
      // Landmark ticks below
      const pts = [
        { x: x1, lb: v.leftLabel || '왼쪽 끝' },
        { x: x1 + segW, lb: v.midLabel || '기준점' },
        { x: x2, lb: v.rightLabel || '오른쪽 끝' }
      ];
      pts.forEach(function (p) {
        svg += '<circle cx="' + num(p.x) + '" cy="72" r="4" fill="#334155"/>';
        svg += '<text x="' + num(p.x) + '" y="94" text-anchor="middle" font-size="11.5" font-weight="900" fill="#334155">' + esc(p.lb) + '</text>';
      });
      svg += '</svg>';
      return '<div class="vis-box">' + svg + '</div>';
    }

    if (mode === 'linear') {
      const nodes = Array.isArray(v.nodes) && v.nodes.length >= 2 ? v.nodes : ['출발', '중간', '도착'];
      const segs = Array.isArray(v.segments) ? v.segments : [];
      const H = v.totalLabel ? 114 : 90;
      const padX = 48;
      const step = (W - padX * 2) / (nodes.length - 1);
      const yLine = 54;
      const nodeColors = ['#10B981', '#F59E0B', '#3B82F6', '#EC4899', '#8B5CF6'];
      let svg = '<svg class="vis-svg vv-path-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="일렬 거리 그림">';
      svg += '<line x1="' + padX + '" y1="' + yLine + '" x2="' + (W - padX) + '" y2="' + yLine + '" stroke="#475569" stroke-width="3.2" stroke-linecap="round"/>';
      segs.forEach(function (lbl, i) {
        if (i >= nodes.length - 1) return;
        const x1 = padX + i * step, x2 = padX + (i + 1) * step;
        const mid = (x1 + x2) / 2;
        svg += '<path d="M ' + num(x1 + 6) + ' ' + (yLine - 6) + ' Q ' + num(mid) + ' 18 ' + num(x2 - 6) + ' ' + (yLine - 6) + '" fill="none" stroke="#F97316" stroke-width="2" stroke-dasharray="4 2"/>';
        svg += '<rect x="' + num(mid - 30) + '" y="10" width="60" height="20" rx="10" fill="#FFF7ED" stroke="#F97316" stroke-width="1.5"/>';
        svg += '<text x="' + num(mid) + '" y="24" text-anchor="middle" font-size="11.5" font-weight="900" fill="#C2410C">' + esc(lbl) + '</text>';
      });
      nodes.forEach(function (lb, i) {
        const x = padX + i * step;
        const col = nodeColors[i % nodeColors.length];
        svg += '<circle cx="' + num(x) + '" cy="' + yLine + '" r="8" fill="' + col + '" stroke="#FFFFFF" stroke-width="2"/>';
        svg += '<text x="' + num(x) + '" y="' + (yLine + 22) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="#0F172A">' + esc(lb) + '</text>';
      });
      if (v.totalLabel) {
        const midAll = W / 2;
        svg += '<path d="M ' + padX + ' 84 Q ' + padX + ' 92 ' + (padX + 10) + ' 92 L ' + (midAll - 6) + ' 92 L ' + midAll + ' 97 L ' + (midAll + 6) + ' 92 L ' + (W - padX - 10) + ' 92 Q ' + (W - padX) + ' 92 ' + (W - padX) + ' 84" fill="none" stroke="#2563EB" stroke-width="1.8"/>';
        svg += '<text x="' + midAll + '" y="110" text-anchor="middle" font-size="12" font-weight="900" fill="#1D4ED8">' + esc(v.totalLabel) + '</text>';
      }
      svg += '</svg>';
      return '<div class="vis-box">' + svg + '</div>';
    }

    // Default mode: 'fork' (두 갈래 길 거리 비교)
    const H = 136;
    const xL = 50, xM = 240, xR = 430;
    const yMid = 68, yTop = 26, yBot = 110;
    const topP = v.topPath || { midLabel: '공원', seg1: '', seg2: '' };
    const botP = v.botPath || { midLabel: '도서관', seg1: '', seg2: '' };

    function pill(cx, cy, txt, bg, bd, tx) {
      const pw = Math.max(54, String(txt).length * 9 + 18);
      return (
        '<rect x="' + num(cx - pw / 2) + '" y="' + num(cy - 11) + '" width="' + pw + '" height="22" rx="11" fill="' + bg + '" stroke="' + bd + '" stroke-width="1.8"/>' +
        '<text x="' + num(cx) + '" y="' + num(cy + 4) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="' + tx + '">' + esc(txt) + '</text>'
      );
    }

    let svg = '<svg class="vis-svg vv-path-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="두 갈래 길 거리 그림">';
    // Top route
    svg += '<polyline points="' + xL + ',' + yMid + ' ' + xM + ',' + yTop + ' ' + xR + ',' + yMid + '" fill="none" stroke="#F97316" stroke-width="3.2" stroke-linejoin="round"/>';
    // Bottom route
    svg += '<polyline points="' + xL + ',' + yMid + ' ' + xM + ',' + yBot + ' ' + xR + ',' + yMid + '" fill="none" stroke="#3B82F6" stroke-width="3.2" stroke-linejoin="round"/>';

    if (topP.seg1) svg += pill((xL + xM) / 2 - 8, (yMid + yTop) / 2 - 4, topP.seg1, '#FFF7ED', '#F97316', '#C2410C');
    if (topP.seg2) svg += pill((xM + xR) / 2 + 8, (yMid + yTop) / 2 - 4, topP.seg2, '#FFF7ED', '#F97316', '#C2410C');
    if (botP.seg1) svg += pill((xL + xM) / 2 - 8, (yMid + yBot) / 2 + 4, botP.seg1, '#EFF6FF', '#3B82F6', '#1D4ED8');
    if (botP.seg2) svg += pill((xM + xR) / 2 + 8, (yMid + yBot) / 2 + 4, botP.seg2, '#EFF6FF', '#3B82F6', '#1D4ED8');

    // Landmark pills
    svg += pill(xL, yMid, v.startLabel || '집', '#DCFCE7', '#059669', '#065F46');
    svg += pill(xR, yMid, v.endLabel || '학교', '#FCE7F3', '#DB2777', '#9D174D');
    svg += pill(xM, yTop, topP.midLabel || '윗길', '#FEF3C7', '#D97706', '#92400E');
    svg += pill(xM, yBot, botP.midLabel || '아랫길', '#E0F2FE', '#0284C7', '#0369A1');

    svg += '</svg>';
    return '<div class="vis-box">' + svg + '</div>';
  }

  /* ---------------------------------------------------------
     14. lineup-diagram · 한 줄 서기 (앞·뒤 순서 / 사이 인원)
     --------------------------------------------------------- */
  function renderLineupDiagram(v) {
    const mode = v.mode || 'both'; // 'both' | 'between'
    const W = 480, H = 126;

    function personIcon(cx, cy, fill, stroke, tag) {
      let s = '<circle cx="' + cx + '" cy="' + (cy - 12) + '" r="7" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.8"/>';
      s += '<path d="M ' + (cx - 9) + ' ' + (cy + 9) + ' Q ' + (cx - 9) + ' ' + (cy - 2) + ' ' + cx + ' ' + (cy - 2) + ' Q ' + (cx + 9) + ' ' + (cy - 2) + ' ' + (cx + 9) + ' ' + (cy + 9) + ' Z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.8"/>';
      if (tag) {
        s += '<text x="' + cx + '" y="' + (cy + 23) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="' + stroke + '">' + esc(tag) + '</text>';
      }
      return s;
    }

    let svg = '<svg class="vis-svg vv-lineup-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="줄 서기 순서 그림">';
    const yP = 68;

    if (mode === 'between') {
      svg += '<rect x="12" y="' + (yP - 14) + '" width="32" height="22" rx="6" fill="#F1F5F9" stroke="#64748B" stroke-width="1.4"/>';
      svg += '<text x="28" y="' + (yP + 1) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#334155">앞</text>';
      svg += personIcon(70, yP, '#E2E8F0', '#64748B');
      svg += '<text x="104" y="' + (yP + 4) + '" text-anchor="middle" font-size="16" font-weight="900" fill="#94A3B8">···</text>';
      // Person A
      svg += personIcon(142, yP, '#BFDBFE', '#1D4ED8', (v.nameA || 'A') + (v.posALabel ? '(' + v.posALabel + ')' : ''));
      // Between highlight zone
      svg += '<rect x="172" y="34" width="136" height="50" rx="10" fill="#FFF7ED" stroke="#F97316" stroke-width="2" stroke-dasharray="5 3"/>';
      svg += personIcon(198, yP, '#FED7AA', '#C2410C');
      svg += '<text x="240" y="' + (yP + 4) + '" text-anchor="middle" font-size="16" font-weight="900" fill="#EA580C">···</text>';
      svg += personIcon(282, yP, '#FED7AA', '#C2410C');
      svg += '<rect x="195" y="10" width="90" height="20" rx="10" fill="#FFEDD5" stroke="#EA580C" stroke-width="1.5"/>';
      svg += '<text x="240" y="24" text-anchor="middle" font-size="11.5" font-weight="900" fill="#C2410C">' + esc(v.betweenLabel || '사이 ?명') + '</text>';
      // Person B
      svg += personIcon(338, yP, '#FBCFE8', '#BE185D', (v.nameB || 'B') + (v.posBLabel ? '(' + v.posBLabel + ')' : ''));
      svg += '<text x="378" y="' + (yP + 4) + '" text-anchor="middle" font-size="16" font-weight="900" fill="#94A3B8">···</text>';
      svg += personIcon(414, yP, '#E2E8F0', '#64748B');
      svg += '<rect x="438" y="' + (yP - 14) + '" width="32" height="22" rx="6" fill="#F1F5F9" stroke="#64748B" stroke-width="1.4"/>';
      svg += '<text x="454" y="' + (yP + 1) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#334155">뒤</text>';
    } else {
      // mode === 'both': single protagonist overlapped by front & back brackets
      svg += '<rect x="12" y="' + (yP - 14) + '" width="32" height="22" rx="6" fill="#F1F5F9" stroke="#64748B" stroke-width="1.4"/>';
      svg += '<text x="28" y="' + (yP + 1) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#334155">앞</text>';
      svg += personIcon(70, yP, '#E2E8F0', '#64748B');
      svg += personIcon(106, yP, '#E2E8F0', '#64748B');
      svg += '<text x="156" y="' + (yP + 4) + '" text-anchor="middle" font-size="16" font-weight="900" fill="#94A3B8">···</text>';
      // Center protagonist
      svg += '<circle cx="240" cy="' + (yP - 2) + '" r="24" fill="#FEF3C7" stroke="#F59E0B" stroke-width="2" stroke-dasharray="4 2"/>';
      svg += personIcon(240, yP, '#FDE047', '#B45309', v.name || '나');
      svg += '<text x="324" y="' + (yP + 4) + '" text-anchor="middle" font-size="16" font-weight="900" fill="#94A3B8">···</text>';
      svg += personIcon(374, yP, '#E2E8F0', '#64748B');
      svg += personIcon(410, yP, '#E2E8F0', '#64748B');
      svg += '<rect x="438" y="' + (yP - 14) + '" width="32" height="22" rx="6" fill="#F1F5F9" stroke="#64748B" stroke-width="1.4"/>';
      svg += '<text x="454" y="' + (yP + 1) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#334155">뒤</text>';

      // Front bracket (x=56 to x=254)
      svg += '<path d="M 56 36 L 56 26 L 254 26 L 254 36" fill="none" stroke="#2563EB" stroke-width="2.2"/>';
      svg += '<text x="155" y="19" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1D4ED8">' + esc(v.frontLabel || '앞에서 ○번째') + '</text>';
      // Back bracket (x=226 to x=424)
      svg += '<path d="M 226 36 L 226 26 L 424 26 L 424 36" fill="none" stroke="#DB2777" stroke-width="2.2" transform="translate(0,12)"/>';
      svg += '<text x="334" y="31" text-anchor="middle" font-size="11.5" font-weight="900" fill="#BE185D">' + esc(v.backLabel || '뒤에서 △번째') + '</text>';
      // Bottom total brace
      svg += '<path d="M 56 98 Q 56 105 66 105 L 234 105 L 240 110 L 246 105 L 414 105 Q 424 105 424 98" fill="none" stroke="#0F172A" stroke-width="1.8"/>';
      svg += '<text x="240" y="122" text-anchor="middle" font-size="12" font-weight="900" fill="#0F172A">' + esc(v.totalLabel || '모두 ?명') + '</text>';
    }

    svg += '</svg>';
    return '<div class="vis-box">' + svg + '</div>';
  }

  /* ---------------------------------------------------------
     MathBank.visuals 레지스트리 등록
     --------------------------------------------------------- */
  const reg = (MathBank.visuals && typeof MathBank.visuals.register === 'function')
    ? MathBank.visuals.register
    : function () {};

  reg('vertical-calc-work', renderVerticalCalcWork);
  reg('composite-pair', renderCompositePair);
  reg('ten-make-bridge', renderTenMakeBridge);
  reg('expr-balance', renderExprBalance);
  reg('geoboard-dots', renderGeoboardDots);
  reg('ruler-error', renderRulerError);
  reg('compare-bar', renderCompareBar);
  reg('chart-puzzle', renderChartPuzzle);
  reg('shop-menu', renderShopMenu);
  reg('clock-diag', renderClockDiag);
  reg('number-pyramid', renderNumberPyramid);
  reg('cross-sum-puzzle', renderCrossSumPuzzle);
  reg('path-distance', renderPathDistance);
  reg('lineup-diagram', renderLineupDiagram);
})(window);
