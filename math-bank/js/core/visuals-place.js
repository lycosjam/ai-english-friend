/* =========================================================
   js/core/visuals-place.js · 초등 1~3학년 수와 자릿값 확장 도판 플러그인
   - visuals.js / visuals-var.js 무수정 확장 (파일 비대화 방지)
   - 중복 로드 가드 포함: index.html 및 grades/manifest.json 동시 안전
   - 신규 도판 5종:
     1) base10-color-sheet : 빈 수 모형 색칠하기(100/10/1) 및 모형 직접 그리기 박스
     2) number-grid-chart  : 10열 수 배열표 (조건 색칠·교차 찾기·빈칸·비밀 글자)
     3) place-cards-overlap: 자릿값 카드 겹치기 (300 + 20 + 3 → 323 / 0 자리 오개념)
     4) near-hundred-bar   : 수직선 위 색칠 막대·지점으로 가까운 몇백 찾기
     5) ineq-card-slots    : 여러 부등식과 수 카드 1:1 배치 추론 도판
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  if (MathBank._visualsPlaceLoaded) return;
  if (!MathBank.visuals || typeof MathBank.visuals.register !== 'function') return;
  MathBank._visualsPlaceLoaded = true;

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
     1. base10-color-sheet · 빈 수 모형 색칠하기 / 모형 그리기 칸
     --------------------------------------------------------- */
  function renderBase10ColorSheet(v) {
    const mode = v.mode || 'color';

    if (mode === 'draw-box') {
      const W = 480, H = 112;
      const itemLabel = v.itemLabel || '물건';
      const priceLabel = v.priceLabel || '';
      let svg = '<svg class="vis-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="수 모형 직접 그리기 칸">';
      // 상단 범례 (100, 10, 1 기호 안내)
      svg += '<rect x="10" y="6" width="460" height="24" rx="6" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.3"/>';
      svg += '<rect x="24" y="11" width="14" height="14" rx="2" fill="#FEF08A" stroke="#CA8A04" stroke-width="1.3"/>';
      svg += '<text x="44" y="22" font-size="11" font-weight="800" fill="#334155">100</text>';
      svg += '<rect x="86" y="13" width="22" height="10" rx="2" fill="#BAE6FD" stroke="#0284C7" stroke-width="1.3"/>';
      svg += '<text x="114" y="22" font-size="11" font-weight="800" fill="#334155">10</text>';
      svg += '<circle cx="152" cy="18" r="5.5" fill="#FBCFE8" stroke="#DB2777" stroke-width="1.3"/>';
      svg += '<text x="163" y="22" font-size="11" font-weight="800" fill="#334155">1</text>';
      if (priceLabel) {
        svg += '<text x="458" y="22" text-anchor="end" font-size="11.5" font-weight="900" fill="#1D4ED8">' + esc(itemLabel + ': ' + priceLabel) + '</text>';
      }
      // 3칸 그리기 영역 (백 / 십 / 일)
      const cols = [
        { x: 10, w: 150, lbl: '100 모형', bg: '#FFFDF5', bd: '#F59E0B', tx: '#B45309' },
        { x: 166, w: 148, lbl: '10 모형', bg: '#F5FAFF', bd: '#3B82F6', tx: '#1D4ED8' },
        { x: 320, w: 150, lbl: '1 모형', bg: '#FFF5FA', bd: '#EC4899', tx: '#BE185D' }
      ];
      cols.forEach(function (c) {
        svg += '<rect x="' + c.x + '" y="36" width="' + c.w + '" height="70" rx="8" fill="' + c.bg + '" stroke="' + c.bd + '" stroke-width="1.5" stroke-dasharray="4 3"/>';
        svg += '<text x="' + num(c.x + c.w / 2) + '" y="51" text-anchor="middle" font-size="10.5" font-weight="800" fill="' + c.tx + '">' + c.lbl + '</text>';
      });
      svg += '</svg>';
      return '<div class="vis-box">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
    }

    // mode === 'color' (빈 수 모형 색칠하기 · 일부 미리 색칠 지원)
    const maxH = Math.max(0, Math.min(9, v.maxH != null ? Number(v.maxH) : 9));
    const maxT = Math.max(0, Math.min(10, v.maxT != null ? Number(v.maxT) : 9));
    const maxO = Math.max(0, Math.min(10, v.maxO != null ? Number(v.maxO) : 9));
    const filledH = Math.max(0, Math.min(maxH, Number(v.filledH || 0)));
    const filledT = Math.max(0, Math.min(maxT, Number(v.filledT || 0)));
    const filledO = Math.max(0, Math.min(maxO, Number(v.filledO || 0)));

    const sections = [];
    if (maxH > 0) sections.push('H');
    if (maxT > 0) sections.push('T');
    if (maxO > 0) sections.push('O');
    if (!sections.length) sections.push('T');

    const W = 490;
    const H = 128;
    const pad = 8;
    const gap = 8;
    const secW = (W - pad * 2 - gap * (sections.length - 1)) / sections.length;

    let svg = '<svg class="vis-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="수 모형 색칠하기 판">';

    sections.forEach(function (sec, sIdx) {
      const sx = pad + sIdx * (secW + gap);
      const headerTxt = sec === 'H' ? '100 모형' : (sec === 'T' ? '10 모형' : '1 모형');
      const bdCol = sec === 'H' ? '#D97706' : (sec === 'T' ? '#2563EB' : '#DB2777');
      const bgCol = sec === 'H' ? '#FFFBEB' : (sec === 'T' ? '#EFF6FF' : '#FDF2F8');
      svg += '<rect x="' + num(sx) + '" y="6" width="' + num(secW) + '" height="116" rx="8" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.4"/>';
      svg += '<rect x="' + num(sx) + '" y="6" width="' + num(secW) + '" height="22" rx="8" fill="' + bgCol + '"/>';
      svg += '<line x1="' + num(sx) + '" y1="28" x2="' + num(sx + secW) + '" y2="28" stroke="#E2E8F0" stroke-width="1.2"/>';
      svg += '<text x="' + num(sx + secW / 2) + '" y="21" text-anchor="middle" font-size="11" font-weight="900" fill="' + bdCol + '">' + headerTxt + '</text>';

      if (sec === 'H') {
        const cols = 3;
        const rows = Math.ceil(maxH / cols);
        const cellW = (secW - 16) / cols;
        const cellH = 84 / Math.max(1, rows);
        const sz = Math.min(25, cellW - 5, cellH - 4);
        for (let i = 0; i < maxH; i++) {
          const r = Math.floor(i / cols);
          const c = i % cols;
          const cx = sx + 8 + c * cellW + (cellW - sz) / 2;
          const cy = 33 + r * cellH + (cellH - sz) / 2;
          const isFill = i < filledH;
          svg += '<rect x="' + num(cx) + '" y="' + num(cy) + '" width="' + num(sz) + '" height="' + num(sz) + '" rx="3.5" fill="' + (isFill ? '#FEF08A' : '#FFFFFF') + '" stroke="' + (isFill ? '#CA8A04' : '#94A3B8') + '" stroke-width="1.6"/>';
          svg += '<text x="' + num(cx + sz / 2) + '" y="' + num(cy + sz / 2 + 3.5) + '" text-anchor="middle" font-size="8.8" font-weight="800" fill="' + (isFill ? '#854D0E' : '#64748B') + '">100</text>';
        }
      } else if (sec === 'T') {
        const stepX = (secW - 14) / maxT;
        const rodW = Math.min(11, Math.max(7, stepX - 3));
        const rodH = 74;
        for (let i = 0; i < maxT; i++) {
          const rx = sx + 7 + i * stepX + (stepX - rodW) / 2;
          const ry = 37;
          const isFill = i < filledT;
          svg += '<rect x="' + num(rx) + '" y="' + ry + '" width="' + num(rodW) + '" height="' + rodH + '" rx="2.5" fill="' + (isFill ? '#BAE6FD' : '#FFFFFF') + '" stroke="' + (isFill ? '#0284C7' : '#94A3B8') + '" stroke-width="1.5"/>';
          if (rodW >= 8.5) {
            svg += '<text x="' + num(rx + rodW / 2) + '" y="78" text-anchor="middle" font-size="8" font-weight="800" fill="' + (isFill ? '#0369A1' : '#64748B') + '">10</text>';
          }
        }
      } else {
        const cols = 5;
        const rows = Math.ceil(maxO / cols);
        const cellW = (secW - 16) / cols;
        const cellH = 82 / Math.max(2, rows);
        const sz = Math.min(19, cellW - 4, cellH - 6);
        for (let i = 0; i < maxO; i++) {
          const r = Math.floor(i / cols);
          const c = i % cols;
          const cx = sx + 8 + c * cellW + (cellW - sz) / 2;
          const cy = 36 + r * cellH + (cellH - sz) / 2;
          const isFill = i < filledO;
          svg += '<rect x="' + num(cx) + '" y="' + num(cy) + '" width="' + num(sz) + '" height="' + num(sz) + '" rx="3" fill="' + (isFill ? '#FBCFE8' : '#FFFFFF') + '" stroke="' + (isFill ? '#DB2777' : '#94A3B8') + '" stroke-width="1.5"/>';
          svg += '<text x="' + num(cx + sz / 2) + '" y="' + num(cy + sz / 2 + 3.5) + '" text-anchor="middle" font-size="9" font-weight="800" fill="' + (isFill ? '#9D174D' : '#64748B') + '">1</text>';
        }
      }
    });

    svg += '</svg>';
    return '<div class="vis-box">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
  }

  /* ---------------------------------------------------------
     2. number-grid-chart · 10열 수 배열표 (색칠·조건 교차·빈칸)
     --------------------------------------------------------- */
  function renderNumberGridChart(v) {
    const rows = Array.isArray(v.rows) ? v.rows : [];
    if (!rows.length) return '';
    const colCnt = Math.max(1, Math.min(10, Number(v.cols || (rows[0] && rows[0].length) || 10)));
    const W = 500;
    const padX = 8;
    const topY = v.title ? 26 : 8;
    const cellW = (W - padX * 2) / colCnt;
    const cellH = 29;
    const H = topY + rows.length * cellH + 10;

    let svg = '<svg class="vis-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="수 배열표">';
    if (v.title) {
      svg += '<text x="' + num(W / 2) + '" y="18" text-anchor="middle" font-size="12" font-weight="900" fill="#1E293B">' + esc(v.title) + '</text>';
    }

    rows.forEach(function (row, rIdx) {
      (row || []).forEach(function (cell, cIdx) {
        const x = padX + cIdx * cellW;
        const y = topY + rIdx * cellH;
        let txt = '';
        let fill = '#FFFFFF';
        let stroke = '#CBD5E1';
        let txtCol = '#0F172A';
        let fw = '700';

        if (cell && typeof cell === 'object') {
          if (cell.blank) {
            txt = cell.mark || '□';
            fill = '#FEF3C7';
            stroke = '#F59E0B';
            txtCol = '#B45309';
            fw = '900';
          } else {
            txt = cell.val != null ? String(cell.val) : '';
            if (cell.hl === 'yellow') { fill = '#FEF08A'; txtCol = '#854D0E'; fw = '900'; }
            else if (cell.hl === 'blue') { fill = '#DBEAFE'; txtCol = '#1D4ED8'; fw = '900'; }
            else if (cell.hl === 'green') { fill = '#DCFCE7'; txtCol = '#166534'; fw = '900'; }
            else if (cell.hl === 'pink') { fill = '#FCE7F3'; txtCol = '#BE185D'; fw = '900'; }
            if (cell.fill) fill = cell.fill;
          }
        } else {
          txt = cell != null ? String(cell) : '';
          if (txt === '?' || txt === '□' || txt === '★') {
            fill = '#FEF3C7';
            stroke = '#F59E0B';
            txtCol = '#B45309';
            fw = '900';
          }
        }

        svg += '<rect x="' + num(x) + '" y="' + num(y) + '" width="' + num(cellW) + '" height="' + num(cellH) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.2"/>';
        const fSize = txt.length >= 4 ? 10.5 : 12;
        svg += '<text x="' + num(x + cellW / 2) + '" y="' + num(y + cellH / 2 + 4.2) + '" text-anchor="middle" font-size="' + fSize + '" font-weight="' + fw + '" fill="' + txtCol + '">' + esc(txt) + '</text>';
      });
    });

    svg += '</svg>';
    return '<div class="vis-box">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
  }

  /* ---------------------------------------------------------
     3. place-cards-overlap · 자릿값 카드 겹치기 (300 + 20 + 3)
     --------------------------------------------------------- */
  function renderPlaceCardsOverlap(v) {
    const cards = Array.isArray(v.cards) ? v.cards : [
      { label: '300', place: 'h' },
      { label: '20', place: 't' },
      { label: '3', place: 'o' }
    ];
    const resultLabel = v.resultLabel || '□';
    const W = 470, H = 96;
    const styleMap = {
      h: { bg: '#FEF3C7', bd: '#D97706', tx: '#92400E', w: 96 },
      t: { bg: '#DBEAFE', bd: '#2563EB', tx: '#1E40AF', w: 74 },
      o: { bg: '#FCE7F3', bd: '#DB2777', tx: '#9D174D', w: 54 }
    };

    let svg = '<svg class="vis-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="자릿값 카드 겹치기">';
    let curX = 18;
    cards.forEach(function (c, idx) {
      if (idx > 0) {
        svg += '<text x="' + num(curX + 9) + '" y="54" text-anchor="middle" font-size="16" font-weight="900" fill="#64748B">+</text>';
        curX += 18;
      }
      const st = styleMap[c.place] || styleMap.h;
      const cw = c.blank ? Math.max(66, st.w - 8) : st.w;
      const isBlank = !!c.blank || c.label === '?' || c.label === '□';
      svg += '<rect x="' + num(curX) + '" y="26" width="' + cw + '" height="44" rx="8" fill="' + (isBlank ? '#FFFFFF' : st.bg) + '" stroke="' + st.bd + '" stroke-width="2"' + (isBlank ? ' stroke-dasharray="4 3"' : '') + '/>';
      svg += '<text x="' + num(curX + cw / 2) + '" y="54" text-anchor="middle" font-size="17" font-weight="900" fill="' + st.tx + '">' + esc(isBlank ? '□' : c.label) + '</text>';
      if (c.sub) {
        svg += '<text x="' + num(curX + cw / 2) + '" y="86" text-anchor="middle" font-size="10" font-weight="800" fill="#64748B">' + esc(c.sub) + '</text>';
      }
      curX += cw + 4;
    });

    const arrowX = Math.max(curX + 6, 314);
    svg += '<text x="' + num(arrowX + 12) + '" y="54" text-anchor="middle" font-size="17" font-weight="900" fill="#475569">➜</text>';
    const rx = arrowX + 28;
    const rw = Math.max(84, W - rx - 16);
    const resBlank = resultLabel === '?' || resultLabel === '□';
    svg += '<rect x="' + num(rx) + '" y="22" width="' + num(rw) + '" height="52" rx="10" fill="' + (resBlank ? '#F8FAFC' : '#ECFDF5') + '" stroke="' + (resBlank ? '#3B82F6' : '#059669') + '" stroke-width="2.2"' + (resBlank ? ' stroke-dasharray="4 3"' : '') + '/>';
    svg += '<text x="' + num(rx + rw / 2) + '" y="54" text-anchor="middle" font-size="19" font-weight="900" fill="' + (resBlank ? '#1D4ED8' : '#047857') + '">' + esc(resultLabel) + '</text>';
    svg += '<text x="' + num(rx + rw / 2) + '" y="86" text-anchor="middle" font-size="10" font-weight="800" fill="#64748B">겹쳐 만든 수</text>';
    svg += '</svg>';
    return '<div class="vis-box">' + svg + '</div>';
  }

  /* ---------------------------------------------------------
     4. near-hundred-bar · 수직선 위 색칠 막대로 가까운 몇백 찾기
     --------------------------------------------------------- */
  function renderNearHundredBar(v) {
    const minVal = v.minVal != null ? Number(v.minVal) : 0;
    const maxVal = v.maxVal != null ? Number(v.maxVal) : 1000;
    const step = Number(v.step || 100);
    const targetVal = Number(v.targetVal != null ? v.targetVal : 380);
    const span = Math.max(1, maxVal - minVal);
    const W = 500, H = 98;
    const padX = 28;
    const lineW = W - padX * 2;
    const yBar = 24, barH = 22, yAxis = 58;

    function xOf(val) {
      return padX + ((val - minVal) / span) * lineW;
    }

    const xEnd = xOf(targetVal);
    const barW = Math.max(10, xEnd - padX);

    let svg = '<svg class="vis-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="가까운 몇백 찾기 수직선">';
    // 전체 트랙 + 색칠 막대
    svg += '<rect x="' + padX + '" y="' + yBar + '" width="' + lineW + '" height="' + barH + '" rx="5" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1.4"/>';
    svg += '<rect x="' + padX + '" y="' + yBar + '" width="' + num(barW) + '" height="' + barH + '" rx="5" fill="#93C5FD" stroke="#2563EB" stroke-width="1.8"/>';
    // 끝 지점 빨간 점선
    svg += '<line x1="' + num(xEnd) + '" y1="' + (yBar - 4) + '" x2="' + num(xEnd) + '" y2="' + (yAxis + 6) + '" stroke="#DC2626" stroke-width="2" stroke-dasharray="3 2"/>';
    svg += '<circle cx="' + num(xEnd) + '" cy="' + yAxis + '" r="4.5" fill="#DC2626"/>';
    if (v.pinLabel) {
      svg += '<text x="' + num(xEnd) + '" y="16" text-anchor="middle" font-size="11" font-weight="900" fill="#DC2626">' + esc(v.pinLabel) + '</text>';
    }

    // 수직선 본체
    svg += '<line x1="' + (padX - 6) + '" y1="' + yAxis + '" x2="' + (padX + lineW + 6) + '" y2="' + yAxis + '" stroke="#334155" stroke-width="2"/>';

    const totalMajor = Math.round(span / step);
    const showAllLabels = totalMajor <= 6;
    const labelSet = {};
    if (Array.isArray(v.labels)) {
      v.labels.forEach(function (lb) { labelSet[Number(lb)] = true; });
    }

    for (let i = 0; i <= totalMajor; i++) {
      const val = minVal + i * step;
      const x = xOf(val);
      const isMajorLbl = showAllLabels || (Array.isArray(v.labels) ? !!labelSet[val] : (i % 2 === 0 || i === totalMajor));
      svg += '<line x1="' + num(x) + '" y1="' + (yAxis - (isMajorLbl ? 8 : 5)) + '" x2="' + num(x) + '" y2="' + (yAxis + (isMajorLbl ? 8 : 5)) + '" stroke="#334155" stroke-width="' + (isMajorLbl ? '2' : '1.3') + '"/>';
      if (isMajorLbl) {
        svg += '<text x="' + num(x) + '" y="' + (yAxis + 25) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="#0F172A">' + val + '</text>';
      }
      if (i < totalMajor) {
        const xm = xOf(val + step / 2);
        svg += '<line x1="' + num(xm) + '" y1="' + (yAxis - 3) + '" x2="' + num(xm) + '" y2="' + (yAxis + 3) + '" stroke="#94A3B8" stroke-width="1"/>';
      }
    }

    svg += '</svg>';
    return '<div class="vis-box">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
  }

  /* ---------------------------------------------------------
     5. ineq-card-slots · 여러 부등식에 수 카드 1:1 배치 도판
     --------------------------------------------------------- */
  function renderIneqCardSlots(v) {
    const cards = Array.isArray(v.cards) ? v.cards : [];
    const rows = Array.isArray(v.rows) ? v.rows : [];
    const palette = ['#DBEAFE', '#DCFCE7', '#FEF3C7', '#FCE7F3'];
    const borders = ['#3B82F6', '#10B981', '#F59E0B', '#EC4899'];
    const W = 480;
    const hasCards = cards.length > 0;
    const rowY = hasCards ? 54 : 12;
    const H = rowY + 46;

    let svg = '<svg class="vis-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="부등식 수 카드 배치">';
    if (hasCards) {
      const cardW = 64;
      const cardGap = 14;
      const totalW = cards.length * cardW + (cards.length - 1) * cardGap;
      const startX = (W - totalW) / 2;
      cards.forEach(function (c, i) {
        const cx = startX + i * (cardW + cardGap);
        svg += '<rect x="' + num(cx) + '" y="8" width="' + cardW + '" height="34" rx="8" fill="' + palette[i % palette.length] + '" stroke="' + borders[i % borders.length] + '" stroke-width="2"/>';
        svg += '<text x="' + num(cx + cardW / 2) + '" y="30" text-anchor="middle" font-size="15.5" font-weight="900" fill="#0F172A">' + esc(c) + '</text>';
      });
    }

    const rCnt = Math.max(1, rows.length);
    const padX = 10;
    const rGap = 8;
    const boxW = (W - padX * 2 - rGap * (rCnt - 1)) / rCnt;
    rows.forEach(function (r, idx) {
      const rx = padX + idx * (boxW + rGap);
      const sym = r.op || '<';
      svg += '<rect x="' + num(rx) + '" y="' + rowY + '" width="' + num(boxW) + '" height="38" rx="8" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>';
      let leftX = rx + 14;
      if (r.label) {
        svg += '<circle cx="' + num(rx + 18) + '" cy="' + (rowY + 19) + '" r="10" fill="#EFF6FF" stroke="#3B82F6" stroke-width="1.4"/>';
        svg += '<text x="' + num(rx + 18) + '" y="' + (rowY + 23) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#1D4ED8">' + esc(r.label) + '</text>';
        leftX = rx + 34;
      }
      const midX = leftX + (rx + boxW - leftX - 48) * 0.42;
      svg += '<text x="' + num(midX) + '" y="' + (rowY + 24) + '" text-anchor="middle" font-size="14.5" font-weight="900" fill="#0F172A">' + esc(r.left) + '</text>';
      const opX = rx + boxW - 56;
      svg += '<text x="' + num(opX) + '" y="' + (rowY + 24) + '" text-anchor="middle" font-size="15" font-weight="900" fill="#2563EB">' + esc(sym) + '</text>';
      const slotX = rx + boxW - 44;
      svg += '<rect x="' + num(slotX) + '" y="' + (rowY + 7) + '" width="36" height="24" rx="5" fill="#F8FAFC" stroke="#3B82F6" stroke-width="1.6" stroke-dasharray="3 2"/>';
      svg += '<text x="' + num(slotX + 18) + '" y="' + (rowY + 23.5) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="#1D4ED8">' + esc(r.mark || '□') + '</text>';
    });
    svg += '</svg>';
    return '<div class="vis-box">' + svg + '</div>';
  }

  MathBank.visuals.register('base10-color-sheet', renderBase10ColorSheet);
  MathBank.visuals.register('number-grid-chart', renderNumberGridChart);
  MathBank.visuals.register('place-cards-overlap', renderPlaceCardsOverlap);
  MathBank.visuals.register('near-hundred-bar', renderNearHundredBar);
  MathBank.visuals.register('ineq-card-slots', renderIneqCardSlots);
})(window);
