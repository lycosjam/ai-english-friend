/* =========================================================
   js/core/visuals-shape.js · 초등 1~3학년 도형·칠교·쌓기나무 확장 도판 플러그인
   - visuals.js / visuals-var.js 무수정 확장 (파일 비대화 방지)
   - 중복 로드 가드 포함: index.html 및 grades/manifest.json 동시 안전
   - 신규 도판 4종:
     1) shape-draw-pad  : PDF 전용 점판·모눈 위 반완성 도형 그리기/완성 판
     2) shape-split-cut : 삼각형·사각형·원 점선 분할/접기 도판
     3) tangram-combo   : 칠교 2~3조각 합체 및 왕관·집·배 실루엣 추론 도판
     4) cube-labeled-pos: 개별 쌓기나무 기호(㉠~㉣)·빨간 기준·점선 목표 칸 도판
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
      // quad-tilt-diag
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
        // ③ + ⑤ → ④ 모양 사각형
        poly('88,24 172,24 88,108', '#FBCFE8', '#BE185D', '③', 114, 56, false);
        poly('172,24 172,108 88,108', '#DDD6FE', '#6D28D9', '⑤', 146, 86, false);
      } else if (target === 'med-tri') {
        // ③ + ⑤ → ⑥ 모양 중간 삼각형
        poly('130,22 206,104 130,104', '#FBCFE8', '#BE185D', '③', 154, 82, false);
        poly('130,22 130,104 54,104', '#DDD6FE', '#6D28D9', '⑤', 106, 82, false);
      } else if (target === 'para-from-2') {
        // ③ + ⑤ → ⑦ 모양 기울어진 사각형
        poly('96,34 174,34 135,104', '#FBCFE8', '#BE185D', '③', 135, 64, false);
        poly('174,34 213,104 135,104', '#DDD6FE', '#6D28D9', '⑤', 174, 86, false);
      } else {
        // ③ + ④ + ⑤ → 큰 삼각형(①)
        poly('130,18 176,64 84,64', '#FDE68A', '#B45309', '④', 130, 50, false);
        poly('84,64 130,110 38,110', '#FBCFE8', '#BE185D', '③', 84, 98, false);
        poly('176,64 222,110 130,110', '#DDD6FE', '#6D28D9', '⑤', 176, 98, false);
        poly('84,64 176,64 130,110', '#FDE68A', '#B45309', '', 130, 82, false);
      }
    } else {
      // mode === 'silhouette' (빈 조각 ? 추론)
      const fig = v.figure || 'crown';
      if (fig === 'crown') {
        // 왕관 (교과서 57쪽 4번): 아래 사각형 2 + 위 삼각형 3 중 1개 빈칸
        poly('46,72 130,72 130,122 46,122', '#BFDBFE', '#1D4ED8', '가', 88, 102, false);
        poly('130,72 214,72 214,122 130,122', '#A7F3D0', '#047857', '나', 172, 102, false);
        poly('46,72 78,24 110,72', '#FBCFE8', '#BE185D', '다', 78, 58, false);
        poly('110,72 130,22 150,72', '#FFF1F2', '#DC2626', '?', 130, 58, true);
        poly('150,72 182,24 214,72', '#FDE68A', '#B45309', '라', 182, 58, false);
      } else if (fig === 'house') {
        // 집 모양: 지붕(삼각형) + 벽(사각형) 중 1곳 빈칸
        const blankRoof = v.blankPart !== 'wall';
        poly('54,66 130,18 206,66', blankRoof ? '#FFF1F2' : '#FCA5A5', blankRoof ? '#DC2626' : '#B91C1C', blankRoof ? '?' : '지붕', 130, 52, blankRoof);
        poly('72,66 188,66 188,128 72,128', blankRoof ? '#BFDBFE' : '#FFF1F2', blankRoof ? '#1D4ED8' : '#DC2626', blankRoof ? '벽' : '?', 130, 102, !blankRoof);
      } else {
        // 배 모양: 돛(삼각형 2개) + 선체(사각형) 중 1곳 빈칸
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
              // 윗면이 막혀 있으면 앞-왼 측면에 표시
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

  MathBank.visuals.register('shape-draw-pad', renderShapeDrawPad);
  MathBank.visuals.register('shape-split-cut', renderShapeSplitCut);
  MathBank.visuals.register('tangram-combo', renderTangramCombo);
  MathBank.visuals.register('cube-labeled-pos', renderCubeLabeledPos);
})(window);
