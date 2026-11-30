/* =========================================================
   js/unit2-labs.js · 2단원「여러 가지 도형」시각 자료 렌더러 + 인터랙티브 교구 6종
   점판 삼각형/사각형 · 원 탐험기 · 칠교판 퍼즐 · 3D 쌓기나무 위치/자유 빌더
   ========================================================= */
(function (global) {
  'use strict';
  const MathApp = (global.MathApp = global.MathApp || {});

  /* =========================================================
     1. 교과서 도형 SVG 조각 렌더러
     ========================================================= */
  function renderShapeSVG(kind, opts) {
    opts = opts || {};
    const size = opts.size || 96;
    const fill = opts.fill || '#DBEAFE';
    const stroke = opts.stroke || '#1D4ED8';
    const showParts = !!opts.showParts;

    if (kind === 'triangle' || kind === 'triangle-parts') {
      const pts = [[50, 14], [86, 82], [14, 82]];
      const poly = pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' ');
      if (showParts || kind === 'triangle-parts') {
        return (
          '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" class="u2-svg">' +
            '<polygon points="' + poly + '" fill="#ECFDF5" stroke="none"/>' +
            '<g data-cue="tri-sides">' +
              '<line x1="50" y1="14" x2="86" y2="82" stroke="#10B981" stroke-width="5" stroke-linecap="round"/>' +
              '<line x1="86" y1="82" x2="14" y2="82" stroke="#10B981" stroke-width="5" stroke-linecap="round"/>' +
              '<line x1="14" y1="82" x2="50" y2="14" stroke="#10B981" stroke-width="5" stroke-linecap="round"/>' +
              '<text x="77" y="47" font-size="11" font-weight="900" fill="#047857">변</text>' +
              '<text x="50" y="96" text-anchor="middle" font-size="11" font-weight="900" fill="#047857">변</text>' +
              '<text x="23" y="47" text-anchor="end" font-size="11" font-weight="900" fill="#047857">변</text>' +
            '</g>' +
            '<g data-cue="tri-verts">' +
              '<circle cx="50" cy="14" r="6" fill="#EF4444" stroke="#1E293B" stroke-width="2"/>' +
              '<circle cx="86" cy="82" r="6" fill="#EF4444" stroke="#1E293B" stroke-width="2"/>' +
              '<circle cx="14" cy="82" r="6" fill="#EF4444" stroke="#1E293B" stroke-width="2"/>' +
              '<text x="50" y="9" text-anchor="middle" font-size="10" font-weight="900" fill="#B91C1C">꼭짓점</text>' +
            '</g>' +
          '</svg>'
        );
      }
      return (
        '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" class="u2-svg">' +
          '<polygon points="' + poly + '" fill="' + (opts.fill || '#DCFCE7') + '" stroke="' + (opts.stroke || '#059669') + '" stroke-width="4" stroke-linejoin="round"/>' +
        '</svg>'
      );
    }

    if (kind === 'triangle-right') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" class="u2-svg"><polygon points="20,18 20,84 84,84" fill="#DCFCE7" stroke="#059669" stroke-width="4" stroke-linejoin="round"/></svg>';
    }
    if (kind === 'triangle-tilted') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" class="u2-svg"><polygon points="18,30 86,18 62,86" fill="#DCFCE7" stroke="#059669" stroke-width="4" stroke-linejoin="round"/></svg>';
    }
    if (kind === 'curved-tri') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" class="u2-svg"><path d="M 50 14 L 84 78 Q 50 96 16 78 Z" fill="#FEE2E2" stroke="#DC2626" stroke-width="4" stroke-linejoin="round"/></svg>';
    }
    if (kind === 'open-tri') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" class="u2-svg"><path d="M 50 16 L 16 82 L 84 82 L 66 44" fill="none" stroke="#DC2626" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="16" r="3.5" fill="#DC2626"/><circle cx="66" cy="44" r="3.5" fill="#DC2626"/></svg>';
    }

    if (kind === 'quad-parts') {
      return (
        '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" class="u2-svg">' +
          '<polygon points="18,22 82,22 82,80 18,80" fill="#EFF6FF" stroke="none"/>' +
          '<g data-cue="quad-sides">' +
            '<rect x="18" y="22" width="64" height="58" fill="none" stroke="#2563EB" stroke-width="5" stroke-linejoin="round"/>' +
            '<text x="50" y="16" text-anchor="middle" font-size="11" font-weight="900" fill="#1D4ED8">변</text>' +
            '<text x="91" y="54" text-anchor="middle" font-size="11" font-weight="900" fill="#1D4ED8">변</text>' +
            '<text x="50" y="95" text-anchor="middle" font-size="11" font-weight="900" fill="#1D4ED8">변</text>' +
            '<text x="9" y="54" text-anchor="middle" font-size="11" font-weight="900" fill="#1D4ED8">변</text>' +
          '</g>' +
          '<g data-cue="quad-verts">' +
            '<circle cx="18" cy="22" r="6" fill="#EF4444" stroke="#1E293B" stroke-width="2"/>' +
            '<circle cx="82" cy="22" r="6" fill="#EF4444" stroke="#1E293B" stroke-width="2"/>' +
            '<circle cx="82" cy="80" r="6" fill="#EF4444" stroke="#1E293B" stroke-width="2"/>' +
            '<circle cx="18" cy="80" r="6" fill="#EF4444" stroke="#1E293B" stroke-width="2"/>' +
          '</g>' +
        '</svg>'
      );
    }

    if (kind === 'quad-square') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" class="u2-svg"><rect x="18" y="18" width="64" height="64" fill="' + fill + '" stroke="' + stroke + '" stroke-width="4" stroke-linejoin="round"/></svg>';
    }
    if (kind === 'quad-rect') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" class="u2-svg"><rect x="12" y="26" width="76" height="48" fill="' + fill + '" stroke="' + stroke + '" stroke-width="4" stroke-linejoin="round"/></svg>';
    }
    if (kind === 'quad-tilted') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" class="u2-svg"><polygon points="50,12 86,50 50,88 14,50" fill="' + fill + '" stroke="' + stroke + '" stroke-width="4" stroke-linejoin="round"/></svg>';
    }
    if (kind === 'quad-trapezoid') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" class="u2-svg"><polygon points="28,22 72,22 88,78 12,78" fill="' + fill + '" stroke="' + stroke + '" stroke-width="4" stroke-linejoin="round"/></svg>';
    }
    if (kind === 'quad-para') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" class="u2-svg"><polygon points="28,24 88,24 72,76 12,76" fill="' + fill + '" stroke="' + stroke + '" stroke-width="4" stroke-linejoin="round"/></svg>';
    }
    if (kind === 'curved-quad') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" class="u2-svg"><path d="M 18 22 L 76 22 Q 94 50 76 78 L 18 78 Z" fill="#FEE2E2" stroke="#DC2626" stroke-width="4" stroke-linejoin="round"/></svg>';
    }
    if (kind === 'open-quad') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" class="u2-svg"><path d="M 20 22 L 80 22 L 80 78 L 20 78 L 20 44" fill="none" stroke="#DC2626" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="20" cy="22" r="3.5" fill="#DC2626"/><circle cx="20" cy="44" r="3.5" fill="#DC2626"/></svg>';
    }
    if (kind === 'pentagon') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" class="u2-svg"><polygon points="50,12 86,38 72,82 28,82 14,38" fill="#FEF3C7" stroke="#D97706" stroke-width="4" stroke-linejoin="round"/></svg>';
    }

    if (kind === 'circle') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" class="u2-svg"><circle cx="50" cy="50" r="34" fill="#FCE7F3" stroke="#DB2777" stroke-width="4"/></svg>';
    }
    if (kind === 'circle-sm') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" class="u2-svg"><circle cx="50" cy="50" r="20" fill="#FCE7F3" stroke="#DB2777" stroke-width="4"/></svg>';
    }
    if (kind === 'oval') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" class="u2-svg"><ellipse cx="50" cy="50" rx="40" ry="22" fill="#FEE2E2" stroke="#DC2626" stroke-width="4"/></svg>';
    }
    if (kind === 'open-circle') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" class="u2-svg"><path d="M 74 26 A 34 34 0 1 0 74 74" fill="none" stroke="#DC2626" stroke-width="4.5" stroke-linecap="round"/></svg>';
    }
    if (kind === 'semicircle') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 100 100" class="u2-svg"><path d="M 16 66 A 34 34 0 0 1 84 66 Z" fill="#FEE2E2" stroke="#DC2626" stroke-width="4" stroke-linejoin="round"/></svg>';
    }
    if (kind === 'house-composite') {
      // 삼각형 3개 + 사각형 2개로 이루어진 집 그림 (익힘 23쪽 5번 스타일)
      return (
        '<svg width="' + size + '" height="' + size + '" viewBox="0 0 140 110" class="u2-svg">' +
          '<polygon points="70,10 24,48 116,48" fill="#DCFCE7" stroke="#059669" stroke-width="3" stroke-linejoin="round"/>' +
          '<rect x="32" y="48" width="76" height="52" fill="#DBEAFE" stroke="#2563EB" stroke-width="3"/>' +
          '<rect x="58" y="68" width="24" height="32" fill="#FEF3C7" stroke="#D97706" stroke-width="2.5"/>' +
          '<polygon points="10,74 26,48 32,74" fill="#DCFCE7" stroke="#059669" stroke-width="2.5"/>' +
          '<polygon points="108,74 114,48 130,74" fill="#DCFCE7" stroke="#059669" stroke-width="2.5"/>' +
        '</svg>'
      );
    }
    return '';
  }

  /* =========================================================
     2. 공식 7조각 칠교판 (200x200 정사각형 무결점 분할)
     ========================================================= */
  const TANGRAM_PIECES = [
    { id: 1, num: '①', type: 'triangle', name: '큰 삼각형', color: '#34D399', pts: '0,0 200,0 100,100', cx: 100, cy: 36 },
    { id: 2, num: '②', type: 'triangle', name: '큰 삼각형', color: '#60A5FA', pts: '0,0 100,100 0,200', cx: 36, cy: 100 },
    { id: 3, num: '③', type: 'triangle', name: '작은 삼각형', color: '#F472B6', pts: '200,0 200,100 150,50', cx: 182, cy: 50 },
    { id: 4, num: '④', type: 'quad',     name: '사각형',     color: '#FBBF24', pts: '100,100 150,50 200,100 150,150', cx: 150, cy: 100 },
    { id: 5, num: '⑤', type: 'triangle', name: '작은 삼각형', color: '#A78BFA', pts: '100,100 150,150 50,150', cx: 100, cy: 134 },
    { id: 6, num: '⑥', type: 'triangle', name: '중간 삼각형', color: '#FB923C', pts: '200,100 200,200 100,200', cx: 168, cy: 168 },
    { id: 7, num: '⑦', type: 'quad',     name: '사각형',     color: '#2DD4BF', pts: '0,200 50,150 150,150 100,200', cx: 76, cy: 176 }
  ];

  function renderTangramVisual(spec) {
    const mode = spec.mode || 'full'; // 'full' | 'highlight-type' | 'combo'
    const hiIds = spec.highlightIds || [];
    const showIds = spec.showIds || [1, 2, 3, 4, 5, 6, 7];
    const size = spec.size || 184;

    const piecesSVG = TANGRAM_PIECES.map(function (p) {
      if (showIds.indexOf(p.id) === -1) return '';
      const isHi = hiIds.length ? hiIds.indexOf(p.id) !== -1 : true;
      const cueAttr = spec.cueByType
        ? ' data-cue="tg-' + p.type + '"'
        : ' data-cue="tg-' + p.id + '"';
      return (
        '<g class="tg-piece' + (!isHi ? ' dim' : '') + '"' + cueAttr + '>' +
          '<polygon points="' + p.pts + '" fill="' + p.color + '" stroke="#1E293B" stroke-width="3.2" stroke-linejoin="round"/>' +
          '<text x="' + p.cx + '" y="' + (p.cy + 6) + '" text-anchor="middle" font-size="18" font-weight="900" fill="#1E293B">' + p.num + '</text>' +
        '</g>'
      );
    }).join('');

    return (
      '<div class="vis-tangram">' +
        '<svg width="' + size + '" height="' + size + '" viewBox="-6 -6 212 212" class="u2-svg">' +
          piecesSVG +
        '</svg>' +
      '</div>'
    );
  }

  /* =========================================================
     3. 3D 등각 투영(Isometric) 쌓기나무 SVG 렌더러
     좌표계: x = 오른쪽(+), y = 앞(+), z = 위(+)
     ========================================================= */
  function renderCubeStackSVG(cubes, opts) {
    opts = opts || {};
    const list = (cubes || []).slice().sort(function (a, b) {
      const da = (a.x || 0) + (a.y || 0);
      const db = (b.x || 0) + (b.y || 0);
      if (da !== db) return da - db;
      return (a.z || 0) - (b.z || 0);
    });

    const dx = 28;
    const dy = 15;
    const dz = 28;

    // Project (x, y, z) where x goes down-right (오른쪽), y goes down-left (앞)
    function proj(x, y, z) {
      return {
        sx: (x - y) * dx,
        sy: (x + y) * dy - z * dz
      };
    }

    const PALETTES = {
      wood:   { top: '#FDE68A', left: '#F59E0B', right: '#D97706' },
      red:    { top: '#FCA5A5', left: '#EF4444', right: '#B91C1C' },
      blue:   { top: '#93C5FD', left: '#3B82F6', right: '#1D4ED8' },
      green:  { top: '#6EE7B7', left: '#10B981', right: '#047857' },
      purple: { top: '#DDD6FE', left: '#8B5CF6', right: '#6D28D9' }
    };

    // Compute bounds
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    const ptsAll = list.length ? list : [{ x: 0, y: 0, z: 0 }];
    ptsAll.forEach(function (c) {
      const p = proj(c.x || 0, c.y || 0, c.z || 0);
      minX = Math.min(minX, p.sx - dx - 8);
      maxX = Math.max(maxX, p.sx + dx + 8);
      minY = Math.min(minY, p.sy - dz - dy - 10);
      maxY = Math.max(maxY, p.sy + dy * 2 + 26);
    });

    const showDir = opts.showDirections !== false;
    const padX = showDir ? 34 : 14;
    const vbX = Math.floor(minX - padX);
    const vbY = Math.floor(minY - 8);
    const vbW = Math.max(150, Math.ceil((maxX - minX) + padX * 2));
    const vbH = Math.max(118, Math.ceil((maxY - minY) + 16));

    const cubesSVG = list.map(function (c) {
      const p = proj(c.x || 0, c.y || 0, c.z || 0);
      const cx = p.sx;
      const cy = p.sy;
      const pal = PALETTES[c.color || 'wood'] || PALETTES.wood;

      // Top face diamond centered at (cx, cy - dz)
      const topPts =
        cx + ',' + (cy - dz - dy) + ' ' +
        (cx + dx) + ',' + (cy - dz) + ' ' +
        cx + ',' + (cy - dz + dy) + ' ' +
        (cx - dx) + ',' + (cy - dz);
      // Left (front-left) face
      const leftPts =
        (cx - dx) + ',' + (cy - dz) + ' ' +
        cx + ',' + (cy - dz + dy) + ' ' +
        cx + ',' + (cy + dy) + ' ' +
        (cx - dx) + ',' + cy;
      // Right (front-right) face
      const rightPts =
        cx + ',' + (cy - dz + dy) + ' ' +
        (cx + dx) + ',' + (cy - dz) + ' ' +
        (cx + dx) + ',' + cy + ' ' +
        cx + ',' + (cy + dy);

      const cueAttr = c.cue ? ' data-cue="' + c.cue + '"' : '';
      const lblSVG = c.label
        ? '<text x="' + cx + '" y="' + (cy - dz + 4) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#1E293B">' + c.label + '</text>'
        : '';

      return (
        '<g class="iso-cube"' + cueAttr + '>' +
          '<polygon points="' + topPts + '" fill="' + pal.top + '" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round"/>' +
          '<polygon points="' + leftPts + '" fill="' + pal.left + '" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round"/>' +
          '<polygon points="' + rightPts + '" fill="' + pal.right + '" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round"/>' +
          lblSVG +
        '</g>'
      );
    }).join('');

    let dirSVG = '';
    if (showDir) {
      const fX = vbX + 34;
      const fY = vbY + vbH - 12;
      const rX = vbX + vbW - 38;
      const rY = vbY + vbH - 12;
      dirSVG =
        '<g class="iso-dir">' +
          '<text x="' + fX + '" y="' + fY + '" text-anchor="middle" font-size="12" font-weight="900" fill="#2563EB">↙ 앞</text>' +
          '<text x="' + rX + '" y="' + rY + '" text-anchor="middle" font-size="12" font-weight="900" fill="#059669">오른쪽 ↘</text>' +
        '</g>';
    }

    const maxW = opts.compact ? 150 : 250;
    return (
      '<svg class="iso-svg" style="max-width:' + maxW + 'px;" viewBox="' + vbX + ' ' + vbY + ' ' + vbW + ' ' + vbH + '" role="img" aria-label="쌓기나무 모양">' +
        cubesSVG +
        dirSVG +
      '</svg>'
    );
  }

  /* =========================================================
     4. MathApp.labs 시각 자료 렌더러 등록 (5종)
     ========================================================= */
  MathApp.labs.registerVisual('shape-diagram', function (spec) {
    const items = spec.items || [{ kind: spec.kind, label: spec.label, showParts: spec.showParts }];
    return (
      '<div class="vis-shape-row">' +
        items.map(function (it) {
          return (
            '<div class="vis-shape-card' + (it.cue ? ' th-cue-box' : '') + '"' + (it.cue ? ' data-cue="' + it.cue + '"' : '') + '>' +
              renderShapeSVG(it.kind, { size: spec.size || 96, showParts: it.showParts }) +
              (it.label ? '<div class="vis-shape-lbl">' + it.label + '</div>' : '') +
            '</div>'
          );
        }).join('') +
      '</div>'
    );
  });

  MathApp.labs.registerVisual('shape-gallery', function (spec) {
    const items = spec.items || [];
    const cols = items.length <= 4 ? 2 : 3;
    return (
      '<div class="vis-shape-gallery cols-' + cols + '">' +
        items.map(function (it) {
          return (
            '<div class="sg-card">' +
              '<span class="sg-tag">' + it.tag + '</span>' +
              renderShapeSVG(it.kind, { size: 76 }) +
            '</div>'
          );
        }).join('') +
      '</div>'
    );
  });

  MathApp.labs.registerVisual('tangram-view', renderTangramVisual);

  MathApp.labs.registerVisual('cube-stack', function (spec) {
    return '<div class="vis-cube-stage">' + renderCubeStackSVG(spec.cubes || [], spec) + '</div>';
  });

  MathApp.labs.registerVisual('cube-compare', function (spec) {
    const items = spec.items || [];
    return (
      '<div class="vis-cube-compare cols-' + (items.length <= 2 ? 2 : 3) + '">' +
        items.map(function (it) {
          return (
            '<div class="cc-cube-card' + (it.cue ? ' th-cue-box' : '') + '"' + (it.cue ? ' data-cue="' + it.cue + '"' : '') + '>' +
              (it.tag ? '<div class="sg-tag">' + it.tag + '</div>' : '') +
              renderCubeStackSVG(it.cubes, { compact: true, showDirections: spec.showDirections !== false }) +
              (it.caption ? '<div class="vis-shape-lbl">' + it.caption + '</div>' : '') +
            '</div>'
          );
        }).join('') +
      '</div>'
    );
  });

  /* =========================================================
     5. 2단원 인터랙티브 디지털 교구 6종 등록
     ========================================================= */

  /* --- 공용 점판 도형 그리기 빌더 (1차시 삼각형 / 2차시 사각형) --- */
  function mountGeoboard(container, targetSides, hit) {
    const N = 5;
    let picked = targetSides === 3 ? [[2, 0], [4, 4], [0, 4]] : [[1, 1], [3, 1], [3, 3], [1, 3]];
    let showParts = false;
    let msg = targetSides === 3
      ? '점 3개를 톡톡 눌러 나만의 삼각형을 그려 봐요!'
      : '점 4개를 톡톡 눌러 나만의 사각형을 그려 봐요!';

    function isCollinear3(a, b, c) {
      return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) === 0;
    }

    function orderPolygon(pts) {
      if (pts.length < 3) return pts;
      const cx = pts.reduce(function (s, p) { return s + p[0]; }, 0) / pts.length;
      const cy = pts.reduce(function (s, p) { return s + p[1]; }, 0) / pts.length;
      return pts.slice().sort(function (a, b) {
        return Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx);
      });
    }

    function isValidPolygon(pts) {
      if (pts.length !== targetSides) return false;
      const ord = orderPolygon(pts);
      for (let i = 0; i < ord.length; i++) {
        const a = ord[i];
        const b = ord[(i + 1) % ord.length];
        const c = ord[(i + 2) % ord.length];
        if (isCollinear3(a, b, c)) return false;
      }
      return true;
    }

    function render() {
      const complete = picked.length === targetSides && isValidPolygon(picked);
      const ord = complete ? orderPolygon(picked) : picked;
      const gap = 48;
      const pad = 26;
      const W = pad * 2 + gap * (N - 1);

      const toXY = function (pt) { return [pad + pt[0] * gap, pad + pt[1] * gap]; };

      let shapeSVG = '';
      if (complete) {
        const coords = ord.map(toXY);
        const polyStr = coords.map(function (c) { return c[0] + ',' + c[1]; }).join(' ');
        const fillCol = targetSides === 3 ? 'rgba(16,185,129,0.22)' : 'rgba(59,130,246,0.22)';
        const strokeCol = targetSides === 3 ? '#059669' : '#2563EB';
        shapeSVG += '<polygon points="' + polyStr + '" fill="' + fillCol + '" stroke="' + strokeCol + '" stroke-width="' + (showParts ? 6 : 4.5) + '" stroke-linejoin="round"/>';
        if (showParts) {
          coords.forEach(function (c, i) {
            const nxt = coords[(i + 1) % coords.length];
            const mx = (c[0] + nxt[0]) / 2;
            const my = (c[1] + nxt[1]) / 2;
            shapeSVG += '<rect x="' + (mx - 12) + '" y="' + (my - 10) + '" width="24" height="18" rx="9" fill="#FFFFFF" stroke="' + strokeCol + '" stroke-width="1.8"/>';
            shapeSVG += '<text x="' + mx + '" y="' + (my + 3) + '" text-anchor="middle" font-size="10" font-weight="900" fill="' + strokeCol + '">변' + (i + 1) + '</text>';
          });
        }
      } else if (picked.length >= 2) {
        const coords = picked.map(toXY);
        const lineStr = coords.map(function (c) { return c[0] + ',' + c[1]; }).join(' ');
        shapeSVG += '<polyline points="' + lineStr + '" fill="none" stroke="#94A3B8" stroke-width="3.5" stroke-dasharray="6 4"/>';
      }

      let dotsSVG = '';
      for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
          const cx = pad + x * gap;
          const cy = pad + y * gap;
          const isPicked = picked.some(function (p) { return p[0] === x && p[1] === y; });
          dotsSVG +=
            '<g class="geo-dot-hit" data-gx="' + x + '" data-gy="' + y + '" style="cursor:pointer;">' +
              '<circle cx="' + cx + '" cy="' + cy + '" r="16" fill="transparent"/>' +
              '<circle cx="' + cx + '" cy="' + cy + '" r="' + (isPicked ? 8 : 5) + '" fill="' + (isPicked ? '#EF4444' : '#94A3B8') + '" stroke="' + (isPicked ? '#1E293B' : '#FFFFFF') + '" stroke-width="2.5"/>' +
            '</g>';
        }
      }

      const presetsHTML = targetSides === 3
        ? '<button class="chip-btn" data-pre="0,4|2,0|4,4">뾰족 삼각형</button>' +
          '<button class="chip-btn" data-pre="0,1|0,4|4,4">세운 삼각형</button>' +
          '<button class="chip-btn" data-pre="1,0|4,1|2,4">기울어진 삼각형</button>'
        : '<button class="chip-btn" data-pre="1,1|3,1|3,3|1,3">반듯한 사각형</button>' +
          '<button class="chip-btn" data-pre="0,1|4,1|4,3|0,3">길쭉한 사각형</button>' +
          '<button class="chip-btn" data-pre="2,0|4,2|2,4|0,2">기울어진 사각형</button>';

      container.innerHTML =
        '<div class="lab-presets"><span class="preset-lbl">예시 모양:</span>' + presetsHTML + '</div>' +
        '<div class="geo-wrap">' +
          '<svg class="geo-svg" viewBox="0 0 ' + W + ' ' + W + '">' +
            shapeSVG +
            dotsSVG +
          '</svg>' +
        '</div>' +
        '<div class="lab-hint-bar ' + (complete ? 'highlight' : '') + '">' +
          (complete
            ? '✅ 완성! <b>변 ' + targetSides + '개</b>, <b>꼭짓점 ' + targetSides + '개</b>인 ' + (targetSides === 3 ? '삼각형' : '사각형') + '이에요!'
            : msg + ' (현재 점 ' + picked.length + '/' + targetSides + '개)') +
        '</div>' +
        '<div class="lab-controls">' +
          '<button class="btn btn-gold btn-sm" id="geo-parts" ' + (!complete ? 'disabled' : '') + '>✨ 변·꼭짓점 반짝 확인</button>' +
          '<button class="btn btn-soft btn-sm" id="geo-clear">🧹 점 지우고 새로 그리기</button>' +
        '</div>';

      container.querySelectorAll('.geo-dot-hit').forEach(function (g) {
        g.addEventListener('click', function () {
          const gx = Number(g.getAttribute('data-gx'));
          const gy = Number(g.getAttribute('data-gy'));
          const existIdx = picked.findIndex(function (p) { return p[0] === gx && p[1] === gy; });
          showParts = false;
          if (existIdx !== -1) {
            picked.splice(existIdx, 1);
            MathApp.sound.playTap();
            render();
            return;
          }
          if (picked.length >= targetSides) {
            picked = [[gx, gy]];
            MathApp.sound.playTap();
            render();
            return;
          }
          const next = picked.concat([[gx, gy]]);
          if (next.length === targetSides && !isValidPolygon(next)) {
            MathApp.sound.playWrong();
            msg = '⚠️ 점이 한 줄에 나란히 있으면 ' + (targetSides === 3 ? '삼각형' : '사각형') + '이 안 돼요! 다른 점을 골라 봐요.';
            MathApp.speech.speak(msg);
            render();
            return;
          }
          picked = next;
          if (picked.length === targetSides) {
            MathApp.sound.playCorrect();
            hit('m1');
            MathApp.speech.speak((targetSides === 3 ? '멋진 삼각형이 완성되었어요! 변 세 개, 꼭짓점 세 개!' : '멋진 사각형이 완성되었어요! 변 네 개, 꼭짓점 네 개!'));
          } else {
            MathApp.sound.playDigitPop(picked.length);
          }
          render();
        });
      });

      container.querySelectorAll('[data-pre]').forEach(function (b) {
        b.addEventListener('click', function () {
          const pts = b.getAttribute('data-pre').split('|').map(function (s) { return s.split(',').map(Number); });
          picked = pts;
          showParts = true;
          MathApp.sound.playPop();
          if (targetSides === 4 && b.textContent.indexOf('기울어진') !== -1) {
            hit('m2');
            MathApp.speech.speak('기울어져 있어도 곧은 선 네 개로 둘러싸여 있으니 사각형이에요!');
          }
          render();
        });
      });

      const pBtn = container.querySelector('#geo-parts');
      if (pBtn) pBtn.addEventListener('click', function () {
        showParts = !showParts;
        MathApp.sound.playCorrect();
        if (targetSides === 3) hit('m2');
        MathApp.speech.speak((targetSides === 3 ? '삼각형은 변이 세 개, 꼭짓점이 세 개예요!' : '사각형은 변이 네 개, 꼭짓점이 네 개예요!'));
        render();
      });

      container.querySelector('#geo-clear').addEventListener('click', function () {
        picked = [];
        showParts = false;
        MathApp.sound.playTap();
        render();
      });
    }
    render();
  }

  MathApp.labs.registerLab('geoboard-tri', function (container, config, hit) {
    mountGeoboard(container, 3, hit);
  });

  MathApp.labs.registerLab('geoboard-quad', function (container, config, hit) {
    mountGeoboard(container, 4, hit);
  });

  /* --- LAB 3: 원 탐험기 & 굴리기 실험실 (3차시) --- */
  MathApp.labs.registerLab('circle-explorer', function (container, config, hit) {
    let mode = 'test'; // 'test' | 'size'
    let pickedId = 'c1';
    let radius = 34;
    let foundCircles = {};

    const ITEMS = [
      { id: 'c1', name: '동전 모양', kind: 'circle', isCircle: true, msg: '⭕ 어느 쪽에서 보아도 똑같이 둥글어요! 바퀴처럼 매끄럽게 굴러가는 원이에요!' },
      { id: 'ov', name: '달걀 모양', kind: 'oval', isCircle: false, msg: '❌ 양옆으로 길쭉하게 찌그러져서 덜컹거려요! 원이 아니에요.' },
      { id: 'oc', name: '끊어진 곡선', kind: 'open-circle', isCircle: false, msg: '❌ 끝이 이어지지 않고 열려 있어서 원이 아니에요!' },
      { id: 'sc', name: '반달 모양', kind: 'semicircle', isCircle: false, msg: '❌ 아래쪽이 곧은 선이고 뾰족한 곳이 있어서 원이 아니에요!' },
      { id: 'c2', name: '작은 단추', kind: 'circle-sm', isCircle: true, msg: '⭕ 크기가 작아도 똑같이 둥글면 진짜 원이에요!' }
    ];

    function render() {
      const cur = ITEMS.find(function (x) { return x.id === pickedId; }) || ITEMS[0];
      let bodyHTML = '';
      if (mode === 'test') {
        bodyHTML =
          '<div class="circ-picker">' +
            ITEMS.map(function (it) {
              return (
                '<button class="circ-pick-btn' + (it.id === pickedId ? ' active' : '') + (foundCircles[it.id] ? ' found' : '') + '" data-cid="' + it.id + '">' +
                  renderShapeSVG(it.kind, { size: 52 }) +
                  '<span>' + it.name + '</span>' +
                '</button>'
              );
            }).join('') +
          '</div>' +
          '<div class="circ-track">' +
            '<div class="circ-roller ' + (cur.isCircle ? 'smooth' : 'wobble') + '">' +
              renderShapeSVG(cur.kind, { size: 68 }) +
            '</div>' +
            '<div class="circ-ground"></div>' +
          '</div>' +
          '<div class="lab-hint-bar ' + (cur.isCircle ? 'highlight' : '') + '">' + cur.msg + '</div>';
      } else {
        bodyHTML =
          '<div class="circ-size-stage">' +
            '<svg width="160" height="160" viewBox="0 0 120 120" class="u2-svg">' +
              '<circle cx="60" cy="60" r="' + radius + '" fill="#FCE7F3" stroke="#DB2777" stroke-width="4"/>' +
            '</svg>' +
          '</div>' +
          '<div class="lab-hint-bar highlight">크기가 ' + (radius <= 24 ? '작아져도' : radius >= 44 ? '커져도' : '바뀌어도') + ' <b>변 0개 · 꼭짓점 0개</b>인 똑같은 <b>원</b>이에요!</div>' +
          '<div class="lab-controls">' +
            '<button class="btn btn-soft btn-sm" id="c-smaller">− 작게</button>' +
            '<button class="btn btn-primary btn-sm" id="c-bigger">+ 크게</button>' +
          '</div>';
      }

      container.innerHTML =
        '<div class="lab-tabs">' +
          '<button class="lab-tab ' + (mode === 'test' ? 'active' : '') + '" data-cm="test">🛞 굴리기 원 판별기</button>' +
          '<button class="lab-tab ' + (mode === 'size' ? 'active' : '') + '" data-cm="size">🔍 크기 바꿔 보기</button>' +
        '</div>' + bodyHTML;

      container.querySelectorAll('[data-cm]').forEach(function (b) {
        b.addEventListener('click', function () {
          mode = b.getAttribute('data-cm');
          MathApp.sound.playTap();
          render();
        });
      });
      container.querySelectorAll('[data-cid]').forEach(function (b) {
        b.addEventListener('click', function () {
          pickedId = b.getAttribute('data-cid');
          const it = ITEMS.find(function (x) { return x.id === pickedId; });
          if (it && it.isCircle) {
            foundCircles[it.id] = true;
            MathApp.sound.playCorrect();
            if (Object.keys(foundCircles).length >= 2) hit('m1');
          } else {
            MathApp.sound.playWrong();
          }
          if (it) MathApp.speech.speak(it.msg);
          render();
        });
      });
      const sm = container.querySelector('#c-smaller');
      const bg = container.querySelector('#c-bigger');
      if (sm) sm.addEventListener('click', function () {
        radius = Math.max(16, radius - 8);
        MathApp.sound.playPop();
        hit('m2');
        render();
      });
      if (bg) bg.addEventListener('click', function () {
        radius = Math.min(50, radius + 8);
        MathApp.sound.playPop();
        hit('m2');
        render();
      });
    }
    render();
  });

  /* --- LAB 4: 인터랙티브 칠교판 7조각 탐색 & 맞추기 퍼즐 (4차시) --- */
  MathApp.labs.registerLab('tangram-puzzle', function (container, config, hit) {
    let tab = 'explore'; // 'explore' | 'puzzle'
    let selectedPiece = null;
    let seenTri = false;
    let seenQuad = false;

    const PUZZLES = [
      {
        id: 'p1',
        title: '2조각(③+⑤)으로 삼각형 만들기',
        slots: [
          { id: 's1', pieceId: 3, pts: '100,25 100,125 50,125', color: '#F472B6', num: '③' },
          { id: 's2', pieceId: 5, pts: '100,25 150,125 100,125', color: '#A78BFA', num: '⑤' }
        ],
        outline: '100,25 150,125 50,125',
        winMsg: '🎉 작은 삼각형 ③과 ⑤를 합쳐 큰 삼각형을 만들었어요!'
      },
      {
        id: 'p2',
        title: '2조각(③+⑤)으로 사각형 만들기',
        slots: [
          { id: 's1', pieceId: 3, pts: '60,40 140,40 60,120', color: '#F472B6', num: '③' },
          { id: 's2', pieceId: 5, pts: '140,40 140,120 60,120', color: '#A78BFA', num: '⑤' }
        ],
        outline: '60,40 140,40 140,120 60,120',
        winMsg: '🎉 작은 삼각형 ③과 ⑤를 합쳐 사각형을 만들었어요!'
      },
      {
        id: 'p3',
        title: '3조각(③+④+⑤)으로 큰 사각형 만들기',
        slots: [
          { id: 's1', pieceId: 3, pts: '30,120 75,45 75,120', color: '#F472B6', num: '③' },
          { id: 's2', pieceId: 4, pts: '75,45 125,45 125,120 75,120', color: '#FBBF24', num: '④' },
          { id: 's3', pieceId: 5, pts: '125,45 170,120 125,120', color: '#A78BFA', num: '⑤' }
        ],
        outline: '75,45 125,45 170,120 30,120',
        winMsg: '🎉 ③, ④, ⑤ 세 조각으로 멋진 사각형을 완성했어요!'
      }
    ];
    let puzIdx = 0;
    let placed = {};

    function render() {
      let bodyHTML = '';
      if (tab === 'explore') {
        const piecesSVG = TANGRAM_PIECES.map(function (p) {
          const isSel = selectedPiece === p.id;
          return (
            '<g class="tg-click-piece' + (isSel ? ' selected' : '') + '" data-pid="' + p.id + '" style="cursor:pointer;">' +
              '<polygon points="' + p.pts + '" fill="' + p.color + '" stroke="#1E293B" stroke-width="' + (isSel ? 5 : 3) + '" stroke-linejoin="round"/>' +
              '<text x="' + p.cx + '" y="' + (p.cy + 6) + '" text-anchor="middle" font-size="18" font-weight="900" fill="#1E293B">' + p.num + '</text>' +
            '</g>'
          );
        }).join('');
        const selObj = TANGRAM_PIECES.find(function (x) { return x.id === selectedPiece; });
        bodyHTML =
          '<div class="vis-tangram">' +
            '<svg width="210" height="210" viewBox="-8 -8 216 216" class="u2-svg">' + piecesSVG + '</svg>' +
          '</div>' +
          '<div class="lab-hint-bar ' + (selObj ? 'highlight' : '') + '">' +
            (selObj
              ? '<b>' + selObj.num + '번 조각</b>은 <b>' + selObj.name + '</b> (' + (selObj.type === 'triangle' ? '삼각형 · 변 3개' : '사각형 · 변 4개') + ')이에요!'
              : '칠교 조각 ①~⑦을 톡 눌러 어떤 도형인지 알아보세요! (삼각형 5개 · 사각형 2개)') +
          '</div>';
      } else {
        const pz = PUZZLES[puzIdx];
        const allDone = pz.slots.every(function (s) { return !!placed[s.id]; });
        const slotsSVG = pz.slots.map(function (s) {
          const isOn = !!placed[s.id];
          return (
            '<g data-slot="' + s.id + '" style="cursor:pointer;">' +
              '<polygon points="' + s.pts + '" fill="' + (isOn ? s.color : '#E2E8F0') + '" stroke="' + (isOn ? '#1E293B' : '#64748B') + '" stroke-width="' + (isOn ? 3.5 : 2.5) + '" stroke-dasharray="' + (isOn ? 'none' : '6 4') + '" stroke-linejoin="round"/>' +
              '<text x="' + (s.pts.split(' ').reduce(function (a, pt) { return a + Number(pt.split(',')[0]); }, 0) / s.pts.split(' ').length) + '" y="' + (s.pts.split(' ').reduce(function (a, pt) { return a + Number(pt.split(',')[1]); }, 0) / s.pts.split(' ').length + 5) + '" text-anchor="middle" font-size="16" font-weight="900" fill="' + (isOn ? '#1E293B' : '#475569') + '">' + (isOn ? s.num : '?') + '</text>' +
            '</g>'
          );
        }).join('');

        bodyHTML =
          '<div class="lab-presets">' +
            PUZZLES.map(function (p, i) {
              return '<button class="chip-btn ' + (i === puzIdx ? 'active' : '') + '" data-pzi="' + i + '">퍼즐 ' + (i + 1) + '</button>';
            }).join('') +
          '</div>' +
          '<div style="text-align:center;font-size:14px;font-weight:900;margin-bottom:8px;">' + pz.title + '</div>' +
          '<div class="vis-tangram">' +
            '<svg width="210" height="160" viewBox="0 0 200 155" class="u2-svg">' +
              '<polygon points="' + pz.outline + '" fill="none" stroke="#1E293B" stroke-width="5" stroke-linejoin="round"/>' +
              slotsSVG +
            '</svg>' +
          '</div>' +
          '<div class="lab-hint-bar ' + (allDone ? 'highlight' : '') + '">' +
            (allDone ? pz.winMsg : '빈칸(?)을 톡톡 눌러 칠교 조각을 채워 넣어 보세요!') +
          '</div>' +
          '<div class="lab-controls">' +
            '<button class="btn btn-soft btn-sm" id="tg-reset">↺ 조각 다시 맞추기</button>' +
          '</div>';
      }

      container.innerHTML =
        '<div class="lab-tabs">' +
          '<button class="lab-tab ' + (tab === 'explore' ? 'active' : '') + '" data-tbt="explore">🔍 7조각 탐색</button>' +
          '<button class="lab-tab ' + (tab === 'puzzle' ? 'active' : '') + '" data-tbt="puzzle">🧩 모양 맞추기 퍼즐</button>' +
        '</div>' + bodyHTML;

      container.querySelectorAll('[data-tbt]').forEach(function (b) {
        b.addEventListener('click', function () {
          tab = b.getAttribute('data-tbt');
          MathApp.sound.playTap();
          render();
        });
      });

      container.querySelectorAll('[data-pid]').forEach(function (g) {
        g.addEventListener('click', function () {
          selectedPiece = Number(g.getAttribute('data-pid'));
          const p = TANGRAM_PIECES.find(function (x) { return x.id === selectedPiece; });
          MathApp.sound.playPop();
          if (p) {
            if (p.type === 'triangle') seenTri = true;
            if (p.type === 'quad') seenQuad = true;
            if (seenTri && seenQuad) hit('m1');
            MathApp.speech.speak(p.id + '번 조각은 ' + p.name + '이에요!');
          }
          render();
        });
      });

      container.querySelectorAll('[data-pzi]').forEach(function (b) {
        b.addEventListener('click', function () {
          puzIdx = Number(b.getAttribute('data-pzi'));
          placed = {};
          MathApp.sound.playTap();
          render();
        });
      });

      container.querySelectorAll('[data-slot]').forEach(function (g) {
        g.addEventListener('click', function () {
          const sid = g.getAttribute('data-slot');
          placed[sid] = !placed[sid];
          const pz = PUZZLES[puzIdx];
          if (pz.slots.every(function (s) { return !!placed[s.id]; })) {
            MathApp.sound.playCorrect();
            MathApp.sound.burstConfetti(18);
            hit('m2');
            MathApp.speech.speak(pz.winMsg);
          } else {
            MathApp.sound.playPop();
          }
          render();
        });
      });

      const rst = container.querySelector('#tg-reset');
      if (rst) rst.addEventListener('click', function () { placed = {}; MathApp.sound.playTap(); render(); });
    }
    render();
  });

  /* --- LAB 5: 쌓기나무 위치 탐험기 (5차시 · 교과서 53쪽) --- */
  MathApp.labs.registerLab('cube-position-lab', function (container, config, hit) {
    // Center red cube at (1, 1, 0)
    const slots = { top: false, right: false, left: false, front: false, back: false };
    let lastMsg = '빨간색 쌓기나무를 기준으로 위·오른쪽·왼쪽·앞·뒤 버튼을 눌러 놓아 봐요!';

    const DIR_META = {
      top:   { x: 1, y: 1, z: 1, label: '위',     color: 'blue',   text: '빨간색 쌓기나무의 위에 1개 놓았어요!' },
      right: { x: 2, y: 1, z: 0, label: '오른쪽', color: 'green',  text: '빨간색 쌓기나무의 오른쪽에 1개 놓았어요!' },
      left:  { x: 0, y: 1, z: 0, label: '왼쪽',   color: 'wood',   text: '빨간색 쌓기나무의 왼쪽에 1개 놓았어요!' },
      front: { x: 1, y: 2, z: 0, label: '앞',     color: 'purple', text: '빨간색 쌓기나무의 앞에 1개 놓았어요!' },
      back:  { x: 1, y: 0, z: 0, label: '뒤',     color: 'wood',   text: '빨간색 쌓기나무의 뒤에 1개 놓았어요!' }
    };

    function render() {
      const cubes = [{ x: 1, y: 1, z: 0, color: 'red', label: '기준' }];
      Object.keys(slots).forEach(function (k) {
        if (slots[k]) {
          const m = DIR_META[k];
          cubes.push({ x: m.x, y: m.y, z: m.z, color: m.color, label: m.label });
        }
      });

      container.innerHTML =
        '<div class="lab-readout">' +
          '<span class="lab-ko">모두 <b>' + cubes.length + '개</b> 쌓았어요!</span>' +
        '</div>' +
        '<div class="vis-cube-stage">' +
          renderCubeStackSVG(cubes, { showDirections: true }) +
        '</div>' +
        '<div class="lab-hint-bar highlight">' + lastMsg + '</div>' +
        '<div class="lab-controls wrap">' +
          '<button class="btn btn-sm ' + (slots.top ? 'btn-primary' : 'btn-soft') + '" data-dir="top">⬆️ 위</button>' +
          '<button class="btn btn-sm ' + (slots.left ? 'btn-gold' : 'btn-soft') + '" data-dir="left">⬅️ 왼쪽</button>' +
          '<button class="btn btn-sm ' + (slots.right ? 'btn-success' : 'btn-soft') + '" data-dir="right">➡️ 오른쪽</button>' +
          '<button class="btn btn-sm ' + (slots.front ? 'btn-primary' : 'btn-soft') + '" data-dir="front">⬇️ 앞</button>' +
          '<button class="btn btn-sm ' + (slots.back ? 'btn-gold' : 'btn-soft') + '" data-dir="back">↗️ 뒤</button>' +
          '<button class="btn btn-outline btn-sm" id="cp-clear">↺ 비우기</button>' +
        '</div>';

      container.querySelectorAll('[data-dir]').forEach(function (b) {
        b.addEventListener('click', function () {
          const d = b.getAttribute('data-dir');
          slots[d] = !slots[d];
          const m = DIR_META[d];
          if (slots[d]) {
            MathApp.sound.playPop();
            lastMsg = '✅ ' + m.text;
            MathApp.speech.speak(m.text);
          } else {
            MathApp.sound.playTap();
            lastMsg = m.label + ' 쌓기나무를 치웠어요.';
          }
          if (slots.top && slots.right) hit('m1');
          if (slots.front && slots.left) hit('m2');
          render();
        });
      });

      container.querySelector('#cp-clear').addEventListener('click', function () {
        Object.keys(slots).forEach(function (k) { slots[k] = false; });
        lastMsg = '빨간색 쌓기나무만 남겼어요! 다시 쌓아 볼까요?';
        MathApp.sound.playTap();
        render();
      });
    }
    render();
  });

  /* --- LAB 6: 3D 쌓기나무 자유 빌더 (6차시 · 교과서 54~55쪽) --- */
  MathApp.labs.registerLab('cube-builder-3d', function (container, config, hit) {
    // 3x3 height grid: grid[y][x] in 0..3
    let grid = [
      [0, 0, 0],
      [1, 1, 1],
      [1, 0, 0]
    ];

    function totalCubes() {
      let s = 0;
      for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) s += grid[y][x];
      return s;
    }

    function maxHeight() {
      let m = 0;
      for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) m = Math.max(m, grid[y][x]);
      return m;
    }

    function buildCubes() {
      const out = [];
      const layerColors = ['wood', 'blue', 'green'];
      for (let y = 0; y < 3; y++) {
        for (let x = 0; x < 3; x++) {
          for (let z = 0; z < grid[y][x]; z++) {
            out.push({ x: x, y: y, z: z, color: layerColors[z] || 'wood' });
          }
        }
      }
      return out;
    }

    function checkMissions() {
      const cnt = totalCubes();
      const mh = maxHeight();
      if (cnt === 4) hit('m1');
      if (cnt === 5 && mh >= 2) hit('m2');
    }

    function render() {
      const cubes = buildCubes();
      const cnt = totalCubes();
      const mh = maxHeight();

      let padHTML = '';
      for (let y = 0; y < 3; y++) {
        for (let x = 0; x < 3; x++) {
          const h = grid[y][x];
          padHTML +=
            '<button class="cb3-cell h' + h + '" data-cx="' + x + '" data-cy="' + y + '">' +
              (h > 0 ? '<b>' + h + '층</b>' : '<span>+</span>') +
            '</button>';
        }
      }

      container.innerHTML =
        '<div class="lab-presets">' +
          '<span class="preset-lbl">예시 모양:</span>' +
          '<button class="chip-btn" data-cpre="lshape">ㄴ 모양 (4개)</button>' +
          '<button class="chip-btn" data-cpre="stairs">2층 계단 (4개)</button>' +
          '<button class="chip-btn" data-cpre="tower5">2층 탑 (5개)</button>' +
          '<button class="chip-btn" data-cpre="empty">비우기</button>' +
        '</div>' +
        '<div class="cb3-layout">' +
          '<div class="vis-cube-stage">' +
            (cubes.length
              ? renderCubeStackSVG(cubes, { showDirections: true })
              : '<div style="padding:32px 10px;color:#64748B;font-weight:800;font-size:14px;">오른쪽 바닥 칸을 눌러 쌓아 보세요!</div>') +
          '</div>' +
          '<div class="cb3-pad-wrap">' +
            '<div class="cb3-pad-lbl">👆 칸을 누를 때마다 1층씩 쌓여요</div>' +
            '<div class="cb3-grid">' + padHTML + '</div>' +
            '<div class="cb3-pad-dirs"><span>↙ 앞쪽</span><span>오른쪽 ↘</span></div>' +
          '</div>' +
        '</div>' +
        '<div class="lab-hint-bar highlight">현재 쌓기나무: <b>' + cnt + '개</b> · 최고 높이: <b>' + mh + '층</b></div>';

      container.querySelectorAll('.cb3-cell').forEach(function (b) {
        b.addEventListener('click', function () {
          const x = Number(b.getAttribute('data-cx'));
          const y = Number(b.getAttribute('data-cy'));
          grid[y][x] = (grid[y][x] + 1) % 4;
          MathApp.sound.playDigitPop(grid[y][x]);
          checkMissions();
          render();
        });
      });

      container.querySelectorAll('[data-cpre]').forEach(function (b) {
        b.addEventListener('click', function () {
          const k = b.getAttribute('data-cpre');
          if (k === 'lshape') grid = [[0,0,0],[1,1,1],[1,0,0]];
          else if (k === 'stairs') grid = [[0,0,0],[2,1,1],[0,0,0]];
          else if (k === 'tower5') grid = [[0,0,0],[1,2,1],[0,1,0]];
          else grid = [[0,0,0],[0,0,0],[0,0,0]];
          MathApp.sound.playPop();
          checkMissions();
          render();
        });
      });
    }
    render();
  });

  // Expose helper for Unit 2 Concept Theater
  MathApp.unit2Visuals = {
    renderShapeSVG: renderShapeSVG,
    renderCubeStackSVG: renderCubeStackSVG,
    TANGRAM_PIECES: TANGRAM_PIECES
  };
})(window);
