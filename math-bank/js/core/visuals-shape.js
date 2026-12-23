/* =========================================================
   js/core/visuals-shape.js · 초등 1~3학년 도형·칠교·쌓기나무·규칙 확장 도판 플러그인
   - visuals.js / visuals-var.js 무수정 확장 (파일 비대화 방지)
   - 중복 로드 가드 포함: index.html 및 grades/manifest.json 동시 안전
   - 확장 도판 7종:
     1) shape-draw-pad          : PDF 전용 점판·모눈 위 반완성 도형 그리기/완성 판
     2) shape-split-cut         : 삼각형·사각형·원 점선 분할/접기 도판
     3) tangram-combo           : 칠교 2~3조각 합체 및 왕관·집·배 실루엣 추론 도판
     4) cube-labeled-pos        : 개별 쌓기나무 기호(㉠~㉣)·빨간 기준·점선 목표 칸 도판
     5) pattern-bracelet-spiral : 원형 팔찌(bracelet) · 회오리 모빌(spiral) 규칙 도판 (2-2-u6)
     6) pattern-draw-strip      : PDF 무늬 띠(strip) · 격자(grid) · 동작/소리 리듬 카드(rhythm) (2-2-u6)
     7) rule-table-custom       : 덧셈표·곱셈표 대각선/대칭 강조·머리수 숨김·PDF 빈칸 표 (2-2-u6)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  if (MathBank._visualsShapeLoaded) return;
  if (!MathBank.visuals || typeof MathBank.visuals.register !== 'function') return;
  MathBank._visualsShapeLoaded = true;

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

  /* ---------------------------------------------------------
     1. shape-draw-pad · 점판 / 모눈 반완성 도형 그리기 판 (PDF 전용)
     --------------------------------------------------------- */
  function renderShapeDrawPad(v) {
    const mode = v.mode === 'grid' ? 'grid' : 'dots';
    const panels = Array.isArray(v.panels) && v.panels.length
      ? v.panels
      : [{
          title: v.title || '',
          cols: v.cols || 6,
          rows: v.rows || 5,
          segments: v.segments || [],
          points: v.points || []
        }];

    function renderOnePanel(p) {
      const cols = Math.max(4, Math.min(8, Number(p.cols || 6)));
      const rows = Math.max(4, Math.min(6, Number(p.rows || 5)));
      const gap = 26;
      const padX = 20;
      const padTop = p.title ? 28 : 16;
      const padBot = 16;
      const W = (cols - 1) * gap + padX * 2;
      const H = (rows - 1) * gap + padTop + padBot;

      function pt(rc) {
        return [padX + Number(rc[0]) * gap, padTop + Number(rc[1]) * gap];
      }

      let svg = '<svg class="vis-svg" style="max-width:' + W + 'px;" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="도형 그리기 판">';
      svg += '<rect x="3" y="3" width="' + (W - 6) + '" height="' + (H - 6) + '" rx="10" fill="#FAFCFF" stroke="#93C5FD" stroke-width="1.8"/>';
      if (p.title) {
        svg += '<text x="' + num(W / 2) + '" y="19" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1E3A8A">' + esc(p.title) + '</text>';
      }

      if (mode === 'grid') {
        for (let c = 0; c < cols; c++) {
          const x = padX + c * gap;
          svg += '<line x1="' + num(x) + '" y1="' + padTop + '" x2="' + num(x) + '" y2="' + num(padTop + (rows - 1) * gap) + '" stroke="#CBD5E1" stroke-width="1"/>';
        }
        for (let r = 0; r < rows; r++) {
          const y = padTop + r * gap;
          svg += '<line x1="' + padX + '" y1="' + num(y) + '" x2="' + num(padX + (cols - 1) * gap) + '" y2="' + num(y) + '" stroke="#CBD5E1" stroke-width="1"/>';
        }
      } else {
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const xy = pt([c, r]);
            svg += '<circle cx="' + num(xy[0]) + '" cy="' + num(xy[1]) + '" r="2.4" fill="#94A3B8"/>';
          }
        }
      }

      (p.segments || []).forEach(function (seg) {
        const a = pt(seg.from || [0, 0]);
        const b = pt(seg.to || [1, 1]);
        const col = seg.color || '#2563EB';
        const dash = seg.dashed ? ' stroke-dasharray="5 3"' : '';
        svg += '<line x1="' + num(a[0]) + '" y1="' + num(a[1]) + '" x2="' + num(b[0]) + '" y2="' + num(b[1]) + '" stroke="' + col + '" stroke-width="3" stroke-linecap="round"' + dash + '/>';
        svg += '<circle cx="' + num(a[0]) + '" cy="' + num(a[1]) + '" r="3.8" fill="' + col + '"/>';
        svg += '<circle cx="' + num(b[0]) + '" cy="' + num(b[1]) + '" r="3.8" fill="' + col + '"/>';
      });

      (p.points || []).forEach(function (ptItem) {
        const xy = pt(ptItem.pos || [0, 0]);
        const col = ptItem.color || '#DC2626';
        svg += '<circle cx="' + num(xy[0]) + '" cy="' + num(xy[1]) + '" r="4.5" fill="' + col + '" stroke="#FFFFFF" stroke-width="1.4"/>';
        if (ptItem.label) {
          svg += '<text x="' + num(xy[0]) + '" y="' + num(xy[1] - 8) + '" text-anchor="middle" font-size="10.5" font-weight="900" fill="' + col + '">' + esc(ptItem.label) + '</text>';
        }
      });

      svg += '</svg>';
      return svg;
    }

    const inner = panels.length > 1
      ? '<div style="display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;">' + panels.map(renderOnePanel).join('') + '</div>'
      : renderOnePanel(panels[0]);
    return '<div class="vis-box vis-center">' + inner + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
  }

  /* ---------------------------------------------------------
     2. shape-split-cut · 도형 1번 자르기 / 반으로 접기 도판
     --------------------------------------------------------- */
  function renderShapeSplitCut(v) {
    const pattern = v.pattern || 'quad-diag';
    const W = 250, H = 132;
    let svg = '<svg class="vis-svg" style="max-width:250px;" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="도형 자르기 그림">';

    function drawCut(x1, y1, x2, y2) {
      svg += '<line x1="' + num(x1) + '" y1="' + num(y1) + '" x2="' + num(x2) + '" y2="' + num(y2) + '" stroke="#DC2626" stroke-width="2.6" stroke-dasharray="6 4" stroke-linecap="round"/>';
      svg += '<circle cx="' + num(x1) + '" cy="' + num(y1) + '" r="3.2" fill="#DC2626"/>';
      svg += '<circle cx="' + num(x2) + '" cy="' + num(y2) + '" r="3.2" fill="#DC2626"/>';
    }

    if (pattern === 'quad-diag') {
      svg += '<polygon points="46,20 204,20 204,112 46,112" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="2.8" stroke-linejoin="round"/>';
      drawCut(46, 20, 204, 112);
    } else if (pattern === 'quad-mid') {
      svg += '<polygon points="46,20 204,20 204,112 46,112" fill="#DCFCE7" stroke="#047857" stroke-width="2.8" stroke-linejoin="round"/>';
      drawCut(125, 14, 125, 118);
    } else if (pattern === 'quad-tri-quad') {
      svg += '<polygon points="46,20 204,20 204,112 46,112" fill="#FEF3C7" stroke="#B45309" stroke-width="2.8" stroke-linejoin="round"/>';
      drawCut(46, 20, 148, 112);
    } else if (pattern === 'tri-vertex') {
      svg += '<polygon points="125,14 214,112 36,112" fill="#EDE9FE" stroke="#6D28D9" stroke-width="2.8" stroke-linejoin="round"/>';
      drawCut(125, 14, 125, 112);
    } else if (pattern === 'tri-mid') {
      svg += '<polygon points="125,14 214,112 36,112" fill="#FCE7F3" stroke="#BE185D" stroke-width="2.8" stroke-linejoin="round"/>';
      drawCut(80, 63, 170, 63);
    } else if (pattern === 'circle-half') {
      svg += '<circle cx="125" cy="66" r="50" fill="#E0F2FE" stroke="#0284C7" stroke-width="2.8"/>';
      drawCut(75, 66, 175, 66);
      svg += '<circle cx="125" cy="66" r="3.5" fill="#0369A1"/>';
    } else {
      svg += '<polygon points="62,22 204,22 186,112 44,112" fill="#E0E7FF" stroke="#4338CA" stroke-width="2.8" stroke-linejoin="round"/>';
      drawCut(62, 22, 186, 112);
    }

    svg += '</svg>';
    return '<div class="vis-box vis-center">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
  }

  /* ---------------------------------------------------------
     3. tangram-combo · 칠교 조합 결과 / 실루엣 빈 조각 추론
     --------------------------------------------------------- */
  function renderTangramCombo(v) {
    const mode = v.mode || 'silhouette';
    const W = 260, H = 148;
    let svg = '<svg class="vis-svg" style="max-width:260px;" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="칠교 모양 만들기">';

    function poly(pts, fill, stroke, label, tx, ty, dashed) {
      const dashAttr = dashed ? ' stroke-dasharray="5 3"' : '';
      svg += '<polygon points="' + pts + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2" stroke-linejoin="round"' + dashAttr + '/>';
      if (label) {
        svg += '<text x="' + num(tx) + '" y="' + num(ty) + '" text-anchor="middle" font-size="13" font-weight="900" fill="' + (dashed ? '#DC2626' : '#0F172A') + '">' + esc(label) + '</text>';
      }
    }

    if (mode === 'compose') {
      const target = v.target || 'med-tri';
      if (target === 'square-from-2') {
        poly('88,24 172,24 88,108', '#FBCFE8', '#BE185D', '③', 114, 56, false);
        poly('172,24 172,108 88,108', '#DDD6FE', '#6D28D9', '⑤', 146, 86, false);
      } else if (target === 'med-tri') {
        poly('130,22 206,104 130,104', '#FBCFE8', '#BE185D', '③', 154, 82, false);
        poly('130,22 130,104 54,104', '#DDD6FE', '#6D28D9', '⑤', 106, 82, false);
      } else if (target === 'para-from-2') {
        poly('96,34 174,34 135,104', '#FBCFE8', '#BE185D', '③', 135, 64, false);
        poly('174,34 213,104 135,104', '#DDD6FE', '#6D28D9', '⑤', 174, 86, false);
      } else {
        poly('130,18 176,64 84,64', '#FDE68A', '#B45309', '④', 130, 50, false);
        poly('84,64 130,110 38,110', '#FBCFE8', '#BE185D', '③', 84, 98, false);
        poly('176,64 222,110 130,110', '#DDD6FE', '#6D28D9', '⑤', 176, 98, false);
        poly('84,64 176,64 130,110', '#FDE68A', '#B45309', '', 130, 82, false);
      }
    } else {
      const fig = v.figure || 'crown';
      if (fig === 'crown') {
        poly('46,72 130,72 130,122 46,122', '#BFDBFE', '#1D4ED8', '가', 88, 102, false);
        poly('130,72 214,72 214,122 130,122', '#A7F3D0', '#047857', '나', 172, 102, false);
        poly('46,72 78,24 110,72', '#FBCFE8', '#BE185D', '다', 78, 58, false);
        poly('110,72 130,22 150,72', '#FFF1F2', '#DC2626', '?', 130, 58, true);
        poly('150,72 182,24 214,72', '#FDE68A', '#B45309', '라', 182, 58, false);
      } else if (fig === 'house') {
        const blankRoof = v.blankPart !== 'wall';
        poly('54,66 130,18 206,66', blankRoof ? '#FFF1F2' : '#FCA5A5', blankRoof ? '#DC2626' : '#B91C1C', blankRoof ? '?' : '지붕', 130, 52, blankRoof);
        poly('72,66 188,66 188,128 72,128', blankRoof ? '#BFDBFE' : '#FFF1F2', blankRoof ? '#1D4ED8' : '#DC2626', blankRoof ? '벽' : '?', 130, 102, !blankRoof);
      } else {
        const blankSail = v.blankPart !== 'hull';
        poly('128,16 128,78 66,78', '#A7F3D0', '#047857', '가', 106, 62, false);
        poly('134,26 186,78 134,78', blankSail ? '#FFF1F2' : '#FDE68A', blankSail ? '#DC2626' : '#B45309', blankSail ? '?' : '나', 152, 66, blankSail);
        poly('46,84 214,84 188,126 72,126', blankSail ? '#93C5FD' : '#FFF1F2', blankSail ? '#1D4ED8' : '#DC2626', blankSail ? '배' : '?', 130, 110, !blankSail);
      }
    }

    svg += '</svg>';
    return '<div class="vis-box vis-center">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
  }

  /* ---------------------------------------------------------
     4. cube-labeled-pos · 기호(㉠~㉣)·빨간 기준·점선 목표 쌓기나무
     --------------------------------------------------------- */
  function renderCubeLabeledPos(v) {
    const grid = v.grid || [[1, 1], [1, 0]];
    const rows = grid.length;
    const cols = (grid[0] && grid[0].length) || 1;
    const labels = Array.isArray(v.labels) ? v.labels : [];
    const ghosts = Array.isArray(v.ghostAt) ? v.ghostAt : [];
    const redList = [];
    if (Array.isArray(v.redAt) && v.redAt.length) {
      if (Array.isArray(v.redAt[0])) {
        v.redAt.forEach(function (it) { redList.push([it[0], it[1], it[2] != null ? it[2] : 0]); });
      } else {
        redList.push([v.redAt[0], v.redAt[1], v.redAt[2] != null ? v.redAt[2] : 0]);
      }
    }

    const redPal = { top: '#FECACA', right: '#EF4444', left: '#F87171', stroke: '#991B1B' };
    const basePal = { top: '#BFDBFE', right: '#3B82F6', left: '#60A5FA', stroke: '#1E3A8A' };
    const hlPal = { top: '#FEF08A', right: '#F59E0B', left: '#FBBF24', stroke: '#92400E' };

    function isRedCube(r, c, z) {
      for (let i = 0; i < redList.length; i++) {
        if (redList[i][0] === r && redList[i][1] === c && redList[i][2] === z) return true;
      }
      return false;
    }

    function findLabel(r, c, z) {
      for (let i = 0; i < labels.length; i++) {
        const lb = labels[i];
        if (lb.r === r && lb.c === c && (lb.z != null ? lb.z : 0) === z) return lb;
      }
      return null;
    }

    const ux = 28, uy = 14, vx = -24, vy = 14, hz = 24;
    function rawPt(c, r, z) {
      return [c * ux + r * vx, c * uy + r * vy - z * hz];
    }

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    function includeBox(r, c, maxZ) {
      const corners = [
        rawPt(c, r, 0), rawPt(c + 1, r, 0), rawPt(c + 1, r + 1, 0), rawPt(c, r + 1, 0),
        rawPt(c, r, maxZ), rawPt(c + 1, r, maxZ), rawPt(c + 1, r + 1, maxZ), rawPt(c, r + 1, maxZ)
      ];
      corners.forEach(function (p) {
        if (p[0] < minX) minX = p[0];
        if (p[0] > maxX) maxX = p[0];
        if (p[1] < minY) minY = p[1];
        if (p[1] > maxY) maxY = p[1];
      });
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        includeBox(r, c, Math.max(0, (grid[r] && grid[r][c]) || 0));
      }
    }
    ghosts.forEach(function (g) {
      includeBox(g.r, g.c, (g.z != null ? g.z : 0) + 1);
    });
    if (!Number.isFinite(minX)) { minX = 0; maxX = 80; minY = -20; maxY = 40; }

    const showDir = v.showDir !== false;
    const padL = 26;
    const padR = showDir ? 78 : 26;
    const padT = 22;
    const padB = showDir ? 34 : 22;
    const contentW = maxX - minX;
    const contentH = maxY - minY;
    const W = Math.max(230, Math.round(contentW + padL + padR));
    const H = Math.max(142, Math.round(contentH + padT + padB));
    const offX = padL + (W - padL - padR - contentW) / 2 - minX;
    const offY = padT + (H - padT - padB - contentH) / 2 - minY;

    function pt(c, r, z) {
      return [offX + c * ux + r * vx, offY + c * uy + r * vy - z * hz];
    }
    function fmt(arr) {
      return arr.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
    }

    let svg = '<svg class="vis-cube3d-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="기호가 표시된 쌓기나무">';

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const h = (grid[r] && grid[r][c]) || 0;
        for (let z = 0; z < h; z++) {
          const lb = findLabel(r, c, z);
          const pal = isRedCube(r, c, z) ? redPal : (lb && lb.highlight ? hlPal : basePal);
          const p000 = pt(c, r, z), p100 = pt(c + 1, r, z), p110 = pt(c + 1, r + 1, z), p010 = pt(c, r + 1, z);
          const p001 = pt(c, r, z + 1), p101 = pt(c + 1, r, z + 1), p111 = pt(c + 1, r + 1, z + 1), p011 = pt(c, r + 1, z + 1);
          svg += '<polygon points="' + fmt([p001, p101, p111, p011]) + '" fill="' + pal.top + '" stroke="' + pal.stroke + '" stroke-width="1.5" stroke-linejoin="round"/>';
          svg += '<polygon points="' + fmt([p011, p111, p110, p010]) + '" fill="' + pal.left + '" stroke="' + pal.stroke + '" stroke-width="1.5" stroke-linejoin="round"/>';
          svg += '<polygon points="' + fmt([p101, p111, p110, p100]) + '" fill="' + pal.right + '" stroke="' + pal.stroke + '" stroke-width="1.5" stroke-linejoin="round"/>';

          if (lb && lb.text) {
            const topClear = (z === h - 1);
            let lx, ly;
            if (topClear) {
              lx = (p001[0] + p111[0]) / 2;
              ly = (p001[1] + p111[1]) / 2 + 4.2;
            } else {
              lx = (p011[0] + p110[0]) / 2;
              ly = (p011[1] + p110[1]) / 2 + 4;
            }
            svg += '<circle cx="' + num(lx) + '" cy="' + num(ly - 3.8) + '" r="8.8" fill="#FFFFFF" fill-opacity="0.92" stroke="' + (lb.color || '#0F172A') + '" stroke-width="1.3"/>';
            svg += '<text x="' + num(lx) + '" y="' + num(ly) + '" text-anchor="middle" font-size="11" font-weight="900" fill="' + (lb.color || '#0F172A') + '">' + esc(lb.text) + '</text>';
          }
        }
      }
    }

    ghosts.forEach(function (g) {
      const r = g.r, c = g.c, z = g.z != null ? g.z : 0;
      const p000 = pt(c, r, z), p100 = pt(c + 1, r, z), p110 = pt(c + 1, r + 1, z), p010 = pt(c, r + 1, z);
      const p001 = pt(c, r, z + 1), p101 = pt(c + 1, r, z + 1), p111 = pt(c + 1, r + 1, z + 1), p011 = pt(c, r + 1, z + 1);
      svg += '<polygon points="' + fmt([p001, p101, p111, p011]) + '" fill="#FEF3C7" fill-opacity="0.55" stroke="#D97706" stroke-width="1.5" stroke-dasharray="4 3"/>';
      svg += '<polygon points="' + fmt([p011, p111, p110, p010]) + '" fill="#FDE68A" fill-opacity="0.38" stroke="#D97706" stroke-width="1.4" stroke-dasharray="4 3"/>';
      svg += '<polygon points="' + fmt([p101, p111, p110, p100]) + '" fill="#FCD34D" fill-opacity="0.32" stroke="#D97706" stroke-width="1.4" stroke-dasharray="4 3"/>';
      if (g.text) {
        const lx = (p001[0] + p111[0]) / 2;
        const ly = (p001[1] + p111[1]) / 2 + 4;
        svg += '<text x="' + num(lx) + '" y="' + num(ly) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="#B45309">' + esc(g.text) + '</text>';
      }
    });

    if (showDir) {
      const frontX = Math.max(38, Math.min(W - 46, offX + (minX + maxX) / 2 - 12));
      const frontY = Math.min(H - 8, offY + maxY + 21);
      const rightX = Math.min(W - 36, offX + maxX + 38);
      const rightY = Math.max(24, Math.min(H - 20, offY + maxY - 4));
      svg += '<text x="' + num(frontX) + '" y="' + num(frontY) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="#DC2626">▲ 앞</text>';
      svg += '<text x="' + num(rightX) + '" y="' + num(rightY) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#475569">오른쪽 ▶</text>';
    }

    svg += '</svg>';
    return '<div class="vis-box vis-center">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
  }

  /* ---------------------------------------------------------
     공용 모양 아이콘 헬퍼 (규칙 찾기 도판 5·6번 공용)
     --------------------------------------------------------- */
  function drawPatternShape(cx, cy, item, r) {
    const rad = r || 10.5;
    if (!item || item.blank) {
      const mk = (item && item.mark) ? item.mark : '?';
      return (
        '<circle cx="' + num(cx) + '" cy="' + num(cy) + '" r="' + num(rad + 2) + '" fill="#FFFBEB" stroke="#D97706" stroke-width="1.8" stroke-dasharray="3 2"/>' +
        '<text x="' + num(cx) + '" y="' + num(cy + 4.2) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#B45309">' + esc(mk) + '</text>'
      );
    }
    const col = item.color || '#3B82F6';
    const sh = item.shape || 'circle';
    if (sh === 'triangle') {
      const pts = num(cx) + ',' + num(cy - rad) + ' ' + num(cx + rad) + ',' + num(cy + rad * 0.85) + ' ' + num(cx - rad) + ',' + num(cy + rad * 0.85);
      return '<polygon points="' + pts + '" fill="' + col + '" stroke="#1E293B" stroke-width="1.4" stroke-linejoin="round"/>';
    }
    if (sh === 'square') {
      return '<rect x="' + num(cx - rad * 0.86) + '" y="' + num(cy - rad * 0.86) + '" width="' + num(rad * 1.72) + '" height="' + num(rad * 1.72) + '" rx="3" fill="' + col + '" stroke="#1E293B" stroke-width="1.4"/>';
    }
    if (sh === 'diamond') {
      const pts = num(cx) + ',' + num(cy - rad) + ' ' + num(cx + rad) + ',' + num(cy) + ' ' + num(cx) + ',' + num(cy + rad) + ' ' + num(cx - rad) + ',' + num(cy);
      return '<polygon points="' + pts + '" fill="' + col + '" stroke="#1E293B" stroke-width="1.4" stroke-linejoin="round"/>';
    }
    if (sh === 'star') {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const a = (Math.PI / 5) * i - Math.PI / 2;
        const rr = i % 2 === 0 ? rad * 1.05 : rad * 0.48;
        pts.push(num(cx + Math.cos(a) * rr) + ',' + num(cy + Math.sin(a) * rr));
      }
      return '<polygon points="' + pts.join(' ') + '" fill="' + col + '" stroke="#1E293B" stroke-width="1.3" stroke-linejoin="round"/>';
    }
    if (sh === 'heart') {
      const d = 'M ' + num(cx) + ' ' + num(cy + rad * 0.85) +
        ' C ' + num(cx - rad * 1.2) + ' ' + num(cy + rad * 0.1) + ' ' + num(cx - rad * 1.1) + ' ' + num(cy - rad * 0.9) + ' ' + num(cx) + ' ' + num(cy - rad * 0.25) +
        ' C ' + num(cx + rad * 1.1) + ' ' + num(cy - rad * 0.9) + ' ' + num(cx + rad * 1.2) + ' ' + num(cy + rad * 0.1) + ' ' + num(cx) + ' ' + num(cy + rad * 0.85) + ' Z';
      return '<path d="' + d + '" fill="' + col + '" stroke="#1E293B" stroke-width="1.3" stroke-linejoin="round"/>';
    }
    return '<circle cx="' + num(cx) + '" cy="' + num(cy) + '" r="' + num(rad) + '" fill="' + col + '" stroke="#1E293B" stroke-width="1.4"/>';
  }

  /* ---------------------------------------------------------
     5. pattern-bracelet-spiral · 원형 팔찌 / 회오리 모빌 규칙 도판 (교과서 134~135쪽)
     --------------------------------------------------------- */
  function renderPatternBraceletSpiral(v) {
    const mode = v.mode === 'spiral' ? 'spiral' : 'bracelet';
    const items = Array.isArray(v && v.items) ? v.items : [];
    if (!items.length) return '';

    if (mode === 'spiral') {
      const W = 280, H = 220;
      const cx = 140, cy = 114;
      const count = items.length;
      const pts = [];
      for (let i = 0; i < count; i++) {
        const t = i / Math.max(1, count - 1);
        const ang = -Math.PI * 0.75 + t * Math.PI * 2.35;
        const rad = 84 - t * 56;
        pts.push({ x: cx + rad * Math.cos(ang), y: cy + rad * Math.sin(ang) });
      }
      let pathD = 'M ' + num(pts[0].x) + ' ' + num(pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        pathD += ' L ' + num(pts[i].x) + ' ' + num(pts[i].y);
      }
      let svg = '<svg class="vis-svg" style="max-width:260px;" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="회오리 모빌 무늬">';
      svg += '<rect x="3" y="3" width="' + (W - 6) + '" height="' + (H - 6) + '" rx="12" fill="#FAFCFF" stroke="#CBD5E1" stroke-width="1.5"/>';
      if (v.title) {
        svg += '<text x="' + num(W / 2) + '" y="20" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1E293B">' + esc(v.title) + '</text>';
      }
      svg += '<path d="' + pathD + '" fill="none" stroke="#94A3B8" stroke-width="3" stroke-dasharray="5 3" stroke-linecap="round"/>';
      pts.forEach(function (p, idx) {
        svg += '<circle cx="' + num(p.x) + '" cy="' + num(p.y) + '" r="14.5" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.2"/>';
        svg += drawPatternShape(p.x, p.y, items[idx], 9.5);
      });
      svg += '<rect x="' + num(pts[0].x - 20) + '" y="' + num(pts[0].y - 31) + '" width="40" height="16" rx="8" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.2"/>';
      svg += '<text x="' + num(pts[0].x) + '" y="' + num(pts[0].y - 19.5) + '" text-anchor="middle" font-size="9.5" font-weight="900" fill="#1D4ED8">시작 ▶</text>';
      svg += '</svg>';
      return '<div class="vis-box vis-center">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
    }

    // bracelet mode (circular ring)
    const W = 260, H = 228;
    const cx = 130, cy = 120;
    const ringR = 76;
    const n = items.length;
    let svg = '<svg class="vis-svg" style="max-width:250px;" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="원형 팔찌 무늬">';
    svg += '<rect x="3" y="3" width="' + (W - 6) + '" height="' + (H - 6) + '" rx="12" fill="#FFFDF7" stroke="#E2E8F0" stroke-width="1.5"/>';
    if (v.title) {
      svg += '<text x="' + num(W / 2) + '" y="20" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1E293B">' + esc(v.title) + '</text>';
    }
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + ringR + '" fill="none" stroke="#CBD5E1" stroke-width="3"/>';

    for (let i = 0; i < n; i++) {
      const ang = -Math.PI / 2 + (2 * Math.PI * i) / n;
      const px = cx + ringR * Math.cos(ang);
      const py = cy + ringR * Math.sin(ang);
      svg += '<circle cx="' + num(px) + '" cy="' + num(py) + '" r="15" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2"/>';
      svg += drawPatternShape(px, py, items[i], 9.8);
    }
    svg += '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" font-size="10.5" font-weight="900" fill="#2563EB">시계 방향 ↻</text>';
    svg += '<text x="' + cx + '" y="' + (cy + 12) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#64748B">맨 위(12시) 시작</text>';
    svg += '</svg>';
    return '<div class="vis-box vis-center">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
  }

  /* ---------------------------------------------------------
     6. pattern-draw-strip · PDF 무늬 띠 / 격자 색칠 / 동작·소리 리듬 카드
     --------------------------------------------------------- */
  function renderPatternDrawStrip(v) {
    const mode = v.mode || 'rhythm';

    if (mode === 'rhythm') {
      const beats = Array.isArray(v.beats) ? v.beats : [];
      if (!beats.length) return '';
      const W = 468, H = 96;
      const padX = 14, gap = 6;
      const cellW = (W - padX * 2 - gap * (beats.length - 1)) / beats.length;
      const topY = v.title ? 28 : 14;
      let svg = '<svg class="vis-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="동작과 소리 규칙">';
      svg += '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="10" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.4"/>';
      if (v.title) {
        svg += '<text x="' + num(W / 2) + '" y="19" text-anchor="middle" font-size="12" font-weight="900" fill="#1E293B">' + esc(v.title) + '</text>';
      }
      beats.forEach(function (b, idx) {
        const x = padX + idx * (cellW + gap);
        const isBlank = !!(b && b.blank);
        const txt = typeof b === 'string' ? b : (b && b.text ? b.text : '?');
        const sub = (b && b.sub != null) ? String(b.sub) : '';
        svg += '<rect x="' + num(x) + '" y="' + topY + '" width="' + num(cellW) + '" height="48" rx="8" fill="' + (isBlank ? '#FEF3C7' : '#EFF6FF') + '" stroke="' + (isBlank ? '#D97706' : '#3B82F6') + '" stroke-width="1.6"' + (isBlank ? ' stroke-dasharray="4 3"' : '') + '/>';
        svg += '<text x="' + num(x + cellW / 2) + '" y="' + num(topY + (sub ? 22 : 30)) + '" text-anchor="middle" font-size="13.5" font-weight="900" fill="' + (isBlank ? '#B45309' : '#1E3A8A') + '">' + esc(txt) + '</text>';
        if (sub) {
          svg += '<text x="' + num(x + cellW / 2) + '" y="' + num(topY + 40) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#475569">' + esc(sub) + '</text>';
        }
      });
      svg += '</svg>';
      return '<div class="vis-box vis-center">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
    }

    if (mode === 'grid') {
      const grid = Array.isArray(v.grid) ? v.grid : [];
      if (!grid.length || !Array.isArray(grid[0])) return '';
      const rCnt = grid.length, cCnt = grid[0].length;
      const cell = 38;
      const padX = 16, topY = v.title ? 28 : 12;
      const W = Math.max(220, cCnt * cell + padX * 2);
      const startX = (W - cCnt * cell) / 2;
      const H = topY + rCnt * cell + 14;
      let svg = '<svg class="vis-svg" style="max-width:' + Math.min(280, W) + 'px;" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="무늬판 색칠하기">';
      svg += '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="10" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.4"/>';
      if (v.title) {
        svg += '<text x="' + num(W / 2) + '" y="19" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1E293B">' + esc(v.title) + '</text>';
      }
      grid.forEach(function (row, r) {
        row.forEach(function (item, c) {
          const x = startX + c * cell;
          const y = topY + r * cell;
          svg += '<rect x="' + num(x) + '" y="' + num(y) + '" width="' + cell + '" height="' + cell + '" fill="#FFFFFF" stroke="#64748B" stroke-width="1.3"/>';
          svg += drawPatternShape(x + cell / 2, y + cell / 2, item, 11);
        });
      });
      svg += '</svg>';
      return '<div class="vis-box vis-center">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
    }

    // strip mode (PDF drawing strip)
    const items = Array.isArray(v.items) ? v.items : [];
    if (!items.length) return '';
    const W = 468, H = 74;
    const padX = 12, gap = 6;
    const cellW = (W - padX * 2 - gap * (items.length - 1)) / items.length;
    let svg = '<svg class="vis-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="무늬 띠 그리기">';
    svg += '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="10" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.4"/>';
    items.forEach(function (it, idx) {
      const x = padX + idx * (cellW + gap);
      const isBlank = !!(it && it.blank);
      svg += '<rect x="' + num(x) + '" y="13" width="' + num(cellW) + '" height="48" rx="7" fill="' + (isBlank ? '#FFFBEB' : '#F8FAFC') + '" stroke="' + (isBlank ? '#D97706' : '#CBD5E1') + '" stroke-width="1.5"' + (isBlank ? ' stroke-dasharray="4 3"' : '') + '/>';
      svg += drawPatternShape(x + cellW / 2, 37, it, Math.min(12, cellW * 0.32));
    });
    svg += '</svg>';
    return '<div class="vis-box vis-center">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
  }

  /* ---------------------------------------------------------
     7. rule-table-custom · 덧셈표·곱셈표 대각선/대칭 강조·머리수 숨김·PDF 빈칸 표
     --------------------------------------------------------- */
  function renderRuleTableCustom(v) {
    const op = v.op === '×' ? '×' : '+';
    const rows = Array.isArray(v.rows) ? v.rows : [1, 2, 3, 4];
    const cols = Array.isArray(v.cols) ? v.cols : [1, 2, 3, 4];
    const hideHeaders = !!v.hideHeaders;
    const hideMap = {};
    (v.hideList || []).forEach(function (h) {
      if (h && h.r != null && h.c != null) hideMap[h.r + ',' + h.c] = h.mark != null ? String(h.mark) : '';
    });
    const hlMap = {};
    (v.highlightCells || []).forEach(function (h) {
      if (h && h.r != null && h.c != null) hlMap[h.r + ',' + h.c] = h.color || '#FEF08A';
    });

    const totalCols = cols.length + 1;
    const totalRows = rows.length + 1;
    const cellW = Math.min(54, Math.floor(420 / totalCols));
    const cellH = 30;
    const padX = 14, topY = v.title ? 28 : 10;
    const tableW = totalCols * cellW;
    const tableH = totalRows * cellH;
    const W = Math.max(240, tableW + padX * 2);
    const startX = (W - tableW) / 2;
    const H = topY + tableH + 12;

    let svg = '<svg class="vis-svg" style="max-width:' + Math.min(340, W) + 'px;" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + (op === '+' ? '덧셈표' : '곱셈표') + '">';
    svg += '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="10" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.4"/>';
    if (v.title) {
      svg += '<text x="' + num(W / 2) + '" y="19" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1E293B">' + esc(v.title) + '</text>';
    }

    // 코너 연산 기호 칸
    svg += '<rect x="' + num(startX) + '" y="' + topY + '" width="' + cellW + '" height="' + cellH + '" fill="#DBEAFE" stroke="#64748B" stroke-width="1.2"/>';
    svg += '<text x="' + num(startX + cellW / 2) + '" y="' + num(topY + 20) + '" text-anchor="middle" font-size="15" font-weight="900" fill="#1D4ED8">' + esc(op) + '</text>';

    // 열 머리수
    cols.forEach(function (cv, cIdx) {
      const x = startX + (cIdx + 1) * cellW;
      const isHidden = hideHeaders || (v.hideColHeaders && v.hideColHeaders.indexOf(cIdx) !== -1);
      svg += '<rect x="' + num(x) + '" y="' + topY + '" width="' + cellW + '" height="' + cellH + '" fill="' + (isHidden ? '#FEF3C7' : '#EFF6FF') + '" stroke="#64748B" stroke-width="1.2"/>';
      const lbl = isHidden ? (v.colHeaderMarks && v.colHeaderMarks[cIdx] ? v.colHeaderMarks[cIdx] : '?') : String(cv);
      svg += '<text x="' + num(x + cellW / 2) + '" y="' + num(topY + 19.5) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="' + (isHidden ? '#B45309' : '#1E3A8A') + '">' + esc(lbl) + '</text>';
    });

    // 행 머리수 + 내부 셀
    rows.forEach(function (rv, rIdx) {
      const y = topY + (rIdx + 1) * cellH;
      const isRHidden = hideHeaders || (v.hideRowHeaders && v.hideRowHeaders.indexOf(rIdx) !== -1);
      svg += '<rect x="' + num(startX) + '" y="' + num(y) + '" width="' + cellW + '" height="' + cellH + '" fill="' + (isRHidden ? '#FEF3C7' : '#EFF6FF') + '" stroke="#64748B" stroke-width="1.2"/>';
      const rLbl = isRHidden ? (v.rowHeaderMarks && v.rowHeaderMarks[rIdx] ? v.rowHeaderMarks[rIdx] : '?') : String(rv);
      svg += '<text x="' + num(startX + cellW / 2) + '" y="' + num(y + 19.5) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="' + (isRHidden ? '#B45309' : '#1E3A8A') + '">' + esc(rLbl) + '</text>';

      cols.forEach(function (cv, cIdx) {
        const x = startX + (cIdx + 1) * cellW;
        const key = rIdx + ',' + cIdx;
        const isBlank = hideMap[key] != null;
        const bg = isBlank ? '#FFFBEB' : (hlMap[key] || '#FFFFFF');
        svg += '<rect x="' + num(x) + '" y="' + num(y) + '" width="' + cellW + '" height="' + cellH + '" fill="' + bg + '" stroke="#94A3B8" stroke-width="1.1"/>';
        if (isBlank) {
          const mk = hideMap[key];
          if (mk) {
            svg += '<text x="' + num(x + cellW / 2) + '" y="' + num(y + 19.5) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="#DC2626">' + esc(mk) + '</text>';
          } else {
            svg += '<rect x="' + num(x + 6) + '" y="' + num(y + 5) + '" width="' + (cellW - 12) + '" height="' + (cellH - 10) + '" rx="4" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1.2" stroke-dasharray="3 2"/>';
          }
        } else {
          const val = op === '+' ? (rv + cv) : (rv * cv);
          svg += '<text x="' + num(x + cellW / 2) + '" y="' + num(y + 19.5) + '" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0F172A">' + val + '</text>';
        }
      });
    });

    svg += '<rect x="' + num(startX) + '" y="' + topY + '" width="' + num(tableW) + '" height="' + num(tableH) + '" fill="none" stroke="#334155" stroke-width="1.8"/>';
    svg += '</svg>';
    return '<div class="vis-box vis-center">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
  }

  MathBank.visuals.register('shape-draw-pad', renderShapeDrawPad);
  MathBank.visuals.register('shape-split-cut', renderShapeSplitCut);
  MathBank.visuals.register('tangram-combo', renderTangramCombo);
  MathBank.visuals.register('cube-labeled-pos', renderCubeLabeledPos);
  MathBank.visuals.register('pattern-bracelet-spiral', renderPatternBraceletSpiral);
  MathBank.visuals.register('pattern-draw-strip', renderPatternDrawStrip);
  MathBank.visuals.register('rule-table-custom', renderRuleTableCustom);
})(window);
