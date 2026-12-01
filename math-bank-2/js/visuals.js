/* =========================================================
   js/visuals.js · 인앱 & A4 컬러 인쇄 공용 벡터 SVG 도판 렌더러
   확대·인쇄 시 깨짐 0% · 2022 개정 초등 수학교과서 스타일 컬러 도판
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  const registry = {};

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ---------- 1. 네 자리 수 수 모형 (천·백·십·일) ---------- */
  function renderBase10_4D(v) {
    const th = Math.max(0, Math.min(9, v.th || 0));
    const h = Math.max(0, Math.min(20, v.h || 0));
    const t = Math.max(0, Math.min(20, v.t || 0));
    const o = Math.max(0, Math.min(20, v.o || 0));

    function cubeSVG(idx) {
      return (
        '<svg class="b10-svg b10-th" viewBox="0 0 46 46" aria-hidden="true">' +
          '<polygon points="6,14 16,6 42,6 32,14" fill="#A7F3D0" stroke="#047857" stroke-width="1.8"/>' +
          '<polygon points="32,14 42,6 42,32 32,40" fill="#10B981" stroke="#047857" stroke-width="1.8"/>' +
          '<rect x="6" y="14" width="26" height="26" rx="2" fill="#34D399" stroke="#047857" stroke-width="1.8"/>' +
          '<text x="19" y="31" text-anchor="middle" font-size="9.5" font-weight="900" fill="#064E3B">1000</text>' +
        '</svg>'
      );
    }

    function flatSVG() {
      return (
        '<svg class="b10-svg b10-h" viewBox="0 0 36 36" aria-hidden="true">' +
          '<rect x="2" y="2" width="32" height="32" rx="4" fill="#FEF08A" stroke="#CA8A04" stroke-width="1.8"/>' +
          '<path d="M10 2V34M18 2V34M26 2V34M2 10H34M2 18H34M2 26H34" stroke="#EAB308" stroke-width="0.7" opacity="0.55"/>' +
          '<rect x="6" y="10" width="24" height="16" rx="3" fill="#FFFBEB" opacity="0.9"/>' +
          '<text x="18" y="22" text-anchor="middle" font-size="10.5" font-weight="900" fill="#854D0E">100</text>' +
        '</svg>'
      );
    }

    function rodSVG() {
      return (
        '<svg class="b10-svg b10-t" viewBox="0 0 18 36" aria-hidden="true">' +
          '<rect x="2" y="2" width="14" height="32" rx="3.5" fill="#93C5FD" stroke="#1D4ED8" stroke-width="1.6"/>' +
          '<text x="9" y="22" text-anchor="middle" font-size="9.5" font-weight="900" fill="#1E3A8A">10</text>' +
        '</svg>'
      );
    }

    function oneSVG() {
      return (
        '<svg class="b10-svg b10-o" viewBox="0 0 20 20" aria-hidden="true">' +
          '<rect x="2" y="2" width="16" height="16" rx="4" fill="#FBCFE8" stroke="#BE185D" stroke-width="1.6"/>' +
          '<text x="10" y="13.5" text-anchor="middle" font-size="10" font-weight="900" fill="#831843">1</text>' +
        '</svg>'
      );
    }

    function col(cls, label, count, fn) {
      if (count === 0 && v.hideEmpty) return '';
      let items = '';
      for (let i = 0; i < count; i++) items += fn(i);
      return (
        '<div class="b10-col ' + cls + '">' +
          '<div class="b10-col-head">' + label + '</div>' +
          '<div class="b10-col-items">' + (items || '<span class="b10-zero">없음</span>') + '</div>' +
        '</div>'
      );
    }

    return (
      '<div class="vis-b10-grid">' +
        col('th', '1000 모형', th, cubeSVG) +
        col('h', '100 모형', h, flatSVG) +
        col('t', '10 모형', t, rodSVG) +
        col('o', '1 모형', o, oneSVG) +
      '</div>'
    );
  }

  /* ---------- 2. 화폐 조합 (1000원 지폐 · 100원 · 10원 동전) ---------- */
  function renderCoinBillSet(v) {
    const b1000 = v.b1000 || 0;
    const c100 = v.c100 || 0;
    const c10 = v.c10 || 0;

    function bill1000() {
      return (
        '<svg class="money-bill" viewBox="0 0 74 34" aria-hidden="true">' +
          '<rect x="1.5" y="1.5" width="71" height="31" rx="4" fill="#DBEAFE" stroke="#2563EB" stroke-width="1.8"/>' +
          '<rect x="5" y="5" width="64" height="24" rx="2" fill="none" stroke="#93C5FD" stroke-width="1" stroke-dasharray="2,1.5"/>' +
          '<circle cx="18" cy="17" r="7.5" fill="#BFDBFE" stroke="#3B82F6" stroke-width="1.2"/>' +
          '<text x="45" y="21.5" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1E40AF">1000원</text>' +
        '</svg>'
      );
    }
    function coin(val, fill, stroke, textCol) {
      return (
        '<svg class="money-coin" viewBox="0 0 34 34" aria-hidden="true">' +
          '<circle cx="17" cy="17" r="15" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>' +
          '<circle cx="17" cy="17" r="11.5" fill="none" stroke="' + stroke + '" stroke-width="0.9" stroke-dasharray="2,1.5"/>' +
          '<text x="17" y="21" text-anchor="middle" font-size="10.5" font-weight="900" fill="' + textCol + '">' + val + '</text>' +
        '</svg>'
      );
    }

    let html = '<div class="vis-money-wrap">';
    if (b1000 > 0) {
      html += '<div class="money-group">';
      for (let i = 0; i < b1000; i++) html += bill1000();
      html += '</div>';
    }
    if (c100 > 0) {
      html += '<div class="money-group">';
      for (let i = 0; i < c100; i++) html += coin('100', '#F1F5F9', '#475569', '#1E293B');
      html += '</div>';
    }
    if (c10 > 0) {
      html += '<div class="money-group">';
      for (let i = 0; i < c10; i++) html += coin('10', '#FEF3C7', '#D97706', '#92400E');
      html += '</div>';
    }
    html += '</div>';
    return html;
  }

  /* ---------- 3. 수직선 (네 자리 수 / 곱셈 뛰어 세기 겸용) ---------- */
  function renderNumberLine(v) {
    // ticks: [{ label: '2400', blank?: true, highlight?: true, arrowLabel?: '㉠' }]
    // jumps: [{ fromIdx: 0, toIdx: 1, label: '+100' }]
    const ticks = v.ticks || [];
    const jumps = v.jumps || [];
    const n = Math.max(2, ticks.length);
    const W = 520;
    const H = jumps.length ? 116 : 84;
    const padX = 42;
    const axisY = jumps.length ? 68 : 42;
    const span = W - padX * 2;
    const stepX = span / (n - 1);

    let svg = '<svg class="vis-svg vis-nl" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="수직선">';
    // Axis line with arrows
    svg += '<line x1="16" y1="' + axisY + '" x2="' + (W - 16) + '" y2="' + axisY + '" stroke="#334155" stroke-width="2.6" stroke-linecap="round"/>';
    svg += '<polyline points="23,' + (axisY - 5) + ' 15,' + axisY + ' 23,' + (axisY + 5) + '" fill="none" stroke="#334155" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
    svg += '<polyline points="' + (W - 23) + ',' + (axisY - 5) + ' ' + (W - 15) + ',' + axisY + ' ' + (W - 23) + ',' + (axisY + 5) + '" fill="none" stroke="#334155" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';

    // Optional minor sub-ticks
    if (v.subTicks && v.subTicks > 1) {
      for (let i = 0; i < n - 1; i++) {
        const x0 = padX + i * stepX;
        for (let s = 1; s < v.subTicks; s++) {
          const sx = x0 + (stepX * s) / v.subTicks;
          svg += '<line x1="' + sx.toFixed(1) + '" y1="' + (axisY - 4) + '" x2="' + sx.toFixed(1) + '" y2="' + (axisY + 4) + '" stroke="#94A3B8" stroke-width="1.2"/>';
        }
      }
    }

    // Jump arcs
    jumps.forEach(function (j) {
      const x1 = padX + j.fromIdx * stepX;
      const x2 = padX + j.toIdx * stepX;
      const midX = (x1 + x2) / 2;
      const peakY = axisY - 38;
      const col = j.color || '#2563EB';
      svg += '<path d="M ' + x1.toFixed(1) + ' ' + (axisY - 7) + ' Q ' + midX.toFixed(1) + ' ' + peakY + ' ' + x2.toFixed(1) + ' ' + (axisY - 7) + '" fill="none" stroke="' + col + '" stroke-width="2.2" stroke-dasharray="4,2"/>';
      // Arrowhead near x2
      const dir = x2 >= x1 ? 1 : -1;
      svg += '<polygon points="' + x2.toFixed(1) + ',' + (axisY - 7) + ' ' + (x2 - dir * 7).toFixed(1) + ',' + (axisY - 14) + ' ' + (x2 - dir * 1.5).toFixed(1) + ',' + (axisY - 16) + '" fill="' + col + '"/>';
      if (j.label) {
        svg += '<rect x="' + (midX - 24).toFixed(1) + '" y="' + (peakY - 8) + '" width="48" height="19" rx="9" fill="#EFF6FF" stroke="' + col + '" stroke-width="1.4"/>';
        svg += '<text x="' + midX.toFixed(1) + '" y="' + (peakY + 5) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="' + col + '">' + esc(j.label) + '</text>';
      }
    });

    // Major ticks & labels
    ticks.forEach(function (tk, i) {
      const x = padX + i * stepX;
      const hi = !!tk.highlight;
      svg += '<line x1="' + x.toFixed(1) + '" y1="' + (axisY - 9) + '" x2="' + x.toFixed(1) + '" y2="' + (axisY + 9) + '" stroke="' + (hi ? '#EF4444' : '#1E293B') + '" stroke-width="' + (hi ? '3' : '2.2') + '"/>';
      if (tk.arrowLabel) {
        svg += '<text x="' + x.toFixed(1) + '" y="' + (axisY - 22) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#EF4444">' + esc(tk.arrowLabel) + '</text>';
        svg += '<path d="M ' + x.toFixed(1) + ' ' + (axisY - 18) + ' L ' + x.toFixed(1) + ' ' + (axisY - 11) + '" stroke="#EF4444" stroke-width="2"/>';
      }
      if (tk.blank) {
        const bw = 46;
        svg += '<rect x="' + (x - bw / 2).toFixed(1) + '" y="' + (axisY + 14) + '" width="' + bw + '" height="24" rx="5" fill="#EFF6FF" stroke="#3B82F6" stroke-width="2"/>';
        svg += '<text x="' + x.toFixed(1) + '" y="' + (axisY + 30.5) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#2563EB">' + esc(tk.placeholder || '?') + '</text>';
      } else if (tk.label !== '' && tk.label != null) {
        svg += '<text x="' + x.toFixed(1) + '" y="' + (axisY + 30) + '" text-anchor="middle" font-size="13.5" font-weight="800" fill="' + (hi ? '#DC2626' : '#1E293B') + '">' + esc(tk.label) + '</text>';
      }
    });

    svg += '</svg>';
    return '<div class="vis-box">' + svg + '</div>';
  }

  /* ---------- 4. 수 카드 배열 ---------- */
  function renderDigitCards(v) {
    const cards = v.cards || [];
    const palette = ['#DBEAFE', '#DCFCE7', '#FEF3C7', '#FCE7F3', '#EDE9FE'];
    const borders = ['#3B82F6', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6'];
    return (
      '<div class="vis-cards-row">' +
        cards.map(function (c, i) {
          const bg = palette[i % palette.length];
          const bd = borders[i % borders.length];
          return '<span class="vis-digit-card" style="background:' + bg + ';border-color:' + bd + ';">' + esc(c) + '</span>';
        }).join('') +
      '</div>'
    );
  }

  /* ---------- 5. 자릿값 표 (천/백/십/일) ---------- */
  function renderPlaceTable(v) {
    const rows = v.rows || []; // [{ label?: '3487', digits: ['3','4','8','7'] }]
    return (
      '<table class="vis-place-table">' +
        '<thead><tr>' +
          (v.showRowLabel ? '<th class="pt-lbl">수</th>' : '') +
          '<th class="pt-th">천의 자리</th>' +
          '<th class="pt-h">백의 자리</th>' +
          '<th class="pt-t">십의 자리</th>' +
          '<th class="pt-o">일의 자리</th>' +
        '</tr></thead>' +
        '<tbody>' +
          rows.map(function (r) {
            return '<tr>' +
              (v.showRowLabel ? '<td class="pt-lbl-val">' + esc(r.label || '') + '</td>' : '') +
              r.digits.map(function (d, idx) {
                const isBlank = d === '?' || d === '□';
                return '<td class="' + (isBlank ? 'pt-blank' : '') + '">' + (isBlank ? '<span class="inline-blank"></span>' : esc(d)) + '</td>';
              }).join('') +
            '</tr>';
          }).join('') +
        '</tbody>' +
      '</table>'
    );
  }

  /* ---------- 6. 뛰어 세기 수 카드 기차 / 2D 격자 ---------- */
  function renderSkipTrain(v) {
    const items = v.items || []; // [{ val: '6370' | '?', hi?: true }]
    return (
      '<div class="vis-skip-train">' +
        items.map(function (it, i) {
          const isBlank = it.val === '?' || it.blank;
          return (i > 0 ? '<span class="skip-arrow">➜</span>' : '') +
            '<span class="skip-node' + (isBlank ? ' blank' : '') + (it.hi ? ' hi' : '') + '">' +
              (isBlank ? (it.mark || '□') : esc(it.val)) +
            '</span>';
        }).join('') +
      '</div>'
    );
  }

  function renderSkipGrid2D(v) {
    // 2D stepping grid: rows of cells, arrows indicating +100 / +1000
    const grid = v.grid || [];
    return (
      '<div class="vis-skip2d-wrap">' +
        (v.hintRow ? '<div class="skip2d-legend"><span>➡️ ' + esc(v.hintRow) + '</span><span>⬇️ ' + esc(v.hintCol) + '</span></div>' : '') +
        '<table class="vis-skip2d-table">' +
          grid.map(function (row) {
            return '<tr>' + row.map(function (cell) {
              if (cell === null) return '<td class="empty"></td>';
              const isBlank = cell === '?' || cell === '★' || cell === '㉠';
              return '<td class="' + (isBlank ? 'blank' : 'filled') + '">' + esc(cell === '?' ? '□' : cell) + '</td>';
            }).join('') + '</tr>';
          }).join('') +
        '</table>' +
      '</div>'
    );
  }

  /* ---------- 7. 곱셈 묶음 그림 (벡터 아이콘) ---------- */
  function itemIconSVG(kind) {
    switch (kind) {
      case 'apple':
        return '<svg class="mul-ic" viewBox="0 0 24 24"><circle cx="12" cy="14" r="7.5" fill="#F87171" stroke="#B91C1C" stroke-width="1.6"/><path d="M12 6.5 C12 4, 14.5 2.5, 16 3" fill="none" stroke="#15803D" stroke-width="2" stroke-linecap="round"/><ellipse cx="14.5" cy="5.5" rx="2.5" ry="1.3" fill="#4ADE80"/></svg>';
      case 'star':
        return '<svg class="mul-ic" viewBox="0 0 24 24"><polygon points="12,2.5 14.9,8.4 21.4,9.3 16.7,13.9 17.8,20.4 12,17.3 6.2,20.4 7.3,13.9 2.6,9.3 9.1,8.4" fill="#FACC15" stroke="#B45309" stroke-width="1.6" stroke-linejoin="round"/></svg>';
      case 'candy':
        return '<svg class="mul-ic" viewBox="0 0 24 24"><polygon points="3,9 7,12 3,15" fill="#F472B6" stroke="#BE185D" stroke-width="1.3"/><polygon points="21,9 17,12 21,15" fill="#F472B6" stroke="#BE185D" stroke-width="1.3"/><circle cx="12" cy="12" r="5.8" fill="#FBCFE8" stroke="#BE185D" stroke-width="1.6"/><path d="M9.5 10 Q12 8.5 14.5 10" fill="none" stroke="#DB2777" stroke-width="1.4"/></svg>';
      case 'ball':
        return '<svg class="mul-ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="#60A5FA" stroke="#1D4ED8" stroke-width="1.6"/><path d="M6 9 Q12 13 18 9" fill="none" stroke="#FFFFFF" stroke-width="1.8"/></svg>';
      default:
        return '<svg class="mul-ic" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="5" fill="#A78BFA" stroke="#5B21B6" stroke-width="1.6"/><circle cx="12" cy="12" r="3" fill="#EDE9FE"/></svg>';
    }
  }

  function renderMulArray(v) {
    const groups = Math.max(0, Math.min(9, v.groups || 0));
    const perGroup = Math.max(0, Math.min(9, v.perGroup || 0));
    const extra = Math.max(0, v.extra || 0);
    const kind = v.kind || 'apple';

    let html = '<div class="vis-mul-groups">';
    for (let g = 0; g < groups; g++) {
      html += '<div class="mul-group-tray">';
      if (perGroup === 0) {
        html += '<span class="mul-empty-plate">0개</span>';
      } else {
        for (let k = 0; k < perGroup; k++) html += itemIconSVG(kind);
      }
      html += '</div>';
    }
    if (extra > 0) {
      html += '<div class="mul-extra-tray"><span class="mul-extra-lbl">낱개</span>';
      for (let e = 0; e < extra; e++) html += itemIconSVG(kind);
      html += '</div>';
    }
    html += '</div>';
    return html;
  }

  /* ---------- 8. 세로셈 연산 (+, −, × 공용) ---------- */
  function renderVerticalCalc(v) {
    const op = v.op || '×';
    const compact = !!v.compact;
    return (
      '<div class="vis-vmul' + (compact ? ' is-compact' : '') + '">' +
        '<div class="vmul-row"><span class="vmul-op"></span><span class="vmul-num">' + esc(v.a) + '</span></div>' +
        '<div class="vmul-row vmul-line"><span class="vmul-op">' + esc(op) + '</span><span class="vmul-num">' + esc(v.b) + '</span></div>' +
        (compact ? '' : '<div class="vmul-ans"><span class="inline-blank wide"></span></div>') +
      '</div>'
    );
  }

  function renderVerticalMul(v) {
    return renderVerticalCalc({ op: '×', a: v.a, b: v.b, compact: false });
  }

  /* ---------- 9. 곱셈표 조각 ---------- */
  function renderMulTableGrid(v) {
    const cols = v.cols || [2, 3, 4, 5];
    const rows = v.rows || [3, 4, 5];
    const blankCell = v.blankCell || { r: 1, c: 2, mark: '★' };
    const hideList = v.hideList || [blankCell];

    function findHide(ri, ci) {
      return hideList.find(function (h) { return h.r === ri && h.c === ci; });
    }

    let html = '<table class="vis-mul-table"><thead><tr><th class="mt-corner">×</th>';
    cols.forEach(function (c) { html += '<th>' + c + '</th>'; });
    html += '</tr></thead><tbody>';
    rows.forEach(function (r, ri) {
      html += '<tr><th>' + r + '</th>';
      cols.forEach(function (c, ci) {
        const h = findHide(ri, ci);
        if (h) {
          html += '<td class="mt-blank">' + esc(h.mark || '□') + '</td>';
        } else {
          html += '<td>' + (r * c) + '</td>';
        }
      });
      html += '</tr>';
    });
    html += '</tbody></table>';
    return html;
  }

  /* ---------- 10. 크기 비교 박스 (A ○ B) ---------- */
  function renderCompareBox(v) {
    return (
      '<div class="vis-compare-row">' +
        '<span class="cmp-side">' + esc(v.left) + '</span>' +
        '<span class="cmp-circle">○</span>' +
        '<span class="cmp-side">' + esc(v.right) + '</span>' +
      '</div>'
    );
  }

  /* ---------- 11. 간격(나무/깃발) 도식 ---------- */
  function renderIntervalLine(v) {
    const count = Math.max(2, Math.min(8, v.count || 5));
    const gapLabel = v.gapLabel || '4 m';
    const W = 440;
    const H = 82;
    const padX = 36;
    const step = (W - padX * 2) / (count - 1);
    const baseY = 58;

    let svg = '<svg class="vis-svg vis-interval" viewBox="0 0 ' + W + ' ' + H + '">';
    svg += '<line x1="' + (padX - 16) + '" y1="' + baseY + '" x2="' + (W - padX + 16) + '" y2="' + baseY + '" stroke="#94A3B8" stroke-width="2.5" stroke-linecap="round"/>';
    for (let i = 0; i < count; i++) {
      const x = padX + i * step;
      // Cute flat tree SVG
      svg += '<rect x="' + (x - 3) + '" y="' + (baseY - 14) + '" width="6" height="14" rx="1.5" fill="#92400E"/>';
      svg += '<circle cx="' + x + '" cy="' + (baseY - 24) + '" r="12" fill="#34D399" stroke="#047857" stroke-width="1.6"/>';
      if (i < count - 1) {
        const nx = padX + (i + 1) * step;
        const mid = (x + nx) / 2;
        svg += '<path d="M ' + (x + 4) + ' ' + (baseY + 5) + ' Q ' + mid + ' ' + (baseY + 18) + ' ' + (nx - 4) + ' ' + (baseY + 5) + '" fill="none" stroke="#F97316" stroke-width="1.8" stroke-dasharray="3,2"/>';
        if (i === 0) {
          svg += '<text x="' + mid + '" y="' + (baseY + 22) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="#C2410C">' + esc(gapLabel) + '</text>';
        }
      }
    }
    svg += '</svg>';
    return '<div class="vis-box">' + svg + '</div>';
  }

  /* ---------- 12. 점수표 / 조건표 ---------- */
  function renderInfoTable(v) {
    const headers = v.headers || [];
    const rows = v.rows || [];
    return (
      '<table class="vis-info-table">' +
        '<thead><tr>' + headers.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead>' +
        '<tbody>' +
          rows.map(function (r) {
            return '<tr>' + r.map(function (c, i) {
              return '<td class="' + (i === 0 ? 'it-head' : '') + '">' + esc(c) + '</td>';
            }).join('') + '</tr>';
          }).join('') +
        '</tbody>' +
      '</table>'
    );
  }

  /* ---------- 13. 조건 말풍선 카드 (비밀 수 추론) ---------- */
  function renderClueBox(v) {
    const clues = v.clues || [];
    return (
      '<div class="vis-clue-box">' +
        (v.title ? '<div class="clue-title">🔎 ' + esc(v.title) + '</div>' : '') +
        '<ul class="clue-list">' +
          clues.map(function (c) { return '<li>' + c + '</li>'; }).join('') +
        '</ul>' +
      '</div>'
    );
  }

  /* ---------- 14. 수식 빈칸 강조 박스 ---------- */
  function renderFormulaCard(v) {
    return '<div class="vis-formula-card">' + v.html + '</div>';
  }

  /* ---------- 레지스트리 등록 ---------- */
  registry['base10-4digit'] = renderBase10_4D;
  registry['coin-bill-set'] = renderCoinBillSet;
  registry['number-line'] = renderNumberLine;
  registry['digit-cards'] = renderDigitCards;
  registry['place-table'] = renderPlaceTable;
  registry['skip-train'] = renderSkipTrain;
  registry['skip-grid-2d'] = renderSkipGrid2D;
  registry['mul-array'] = renderMulArray;
  registry['vertical-mul'] = renderVerticalMul;
  registry['vertical-calc'] = renderVerticalCalc;
  registry['mul-table-grid'] = renderMulTableGrid;
  registry['compare-box'] = renderCompareBox;
  registry['interval-line'] = renderIntervalLine;
  registry['info-table'] = renderInfoTable;
  registry['clue-box'] = renderClueBox;
  registry['formula-card'] = renderFormulaCard;

  MathBank.visuals = {
    register: function (type, fn) {
      registry[type] = fn;
    },
    render: function (visual) {
      if (!visual || !visual.type) return '';
      const fn = registry[visual.type];
      if (!fn) return '';
      return fn(visual);
    }
  };
})(window);
