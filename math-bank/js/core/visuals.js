/* =========================================================
   js/core/visuals.js · 인앱 & A4 컬러 인쇄 공용 벡터 SVG 도판 렌더러
   확대·인쇄 시 깨짐 0% · 2022 개정 초등 수학교과서 스타일 컬러 도판
   - v20261216c: tape-overlap 3장 겹침 모드(overlap3) 추가, base10-3digit 상한(t,o<=20) 확대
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

    function cubeSVG() {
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

  /* ---------- 2. 화폐 조합 (1000원 지폐 · 100원 · 10원 · 1원 동전) ---------- */
  function renderCoinBillSet(v) {
    const b1000 = v.b1000 || 0;
    const c100 = v.c100 || 0;
    const c10 = v.c10 || 0;
    const c1 = v.c1 || 0;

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
    if (c1 > 0) {
      html += '<div class="money-group">';
      for (let i = 0; i < c1; i++) html += coin('1', '#ECFDF5', '#059669', '#065F46');
      html += '</div>';
    }
    html += '</div>';
    return html;
  }

  /* ---------- 3. 수직선 (네 자리 수 / 곱셈 뛰어 세기 겸용) ---------- */
  function renderNumberLine(v) {
    const ticks = v.ticks || [];
    const jumps = v.jumps || [];
    const n = Math.max(2, ticks.length);
    const maxLabelLen = ticks.reduce(function (m, tk) {
      const s = String(typeof tk === 'object' && tk ? (tk.label != null ? tk.label : (tk.value != null ? tk.value : '')) : (tk != null ? tk : ''));
      return Math.max(m, s.length);
    }, 0);
    const maxJumpLabelLen = jumps.reduce(function (m, j) {
      const s = (j && j.label != null) ? String(j.label) : '';
      return Math.max(m, s.length);
    }, 0);
    const isCompact = ticks.length <= 6 && maxLabelLen <= 4 && jumps.length <= 2 && maxJumpLabelLen <= 4;
    const W = isCompact ? 320 : 520;
    const H = isCompact ? (jumps.length ? 96 : 72) : (jumps.length ? 116 : 84);
    const padX = isCompact ? 26 : 42;
    const axisY = isCompact ? (jumps.length ? 54 : 34) : (jumps.length ? 68 : 42);
    const fontSize = isCompact ? 13 : 13.5;
    const span = W - padX * 2;
    const stepX = span / (n - 1);

    let svg = '<svg class="vis-svg vis-nl' + (isCompact ? ' is-compact' : '') + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="수직선">';
    const arrowMargin = isCompact ? 10 : 16;
    svg += '<line x1="' + arrowMargin + '" y1="' + axisY + '" x2="' + (W - arrowMargin) + '" y2="' + axisY + '" stroke="#334155" stroke-width="2.4" stroke-linecap="round"/>';
    svg += '<polyline points="' + (arrowMargin + 6) + ',' + (axisY - 5) + ' ' + (arrowMargin - 1) + ',' + axisY + ' ' + (arrowMargin + 6) + ',' + (axisY + 5) + '" fill="none" stroke="#334155" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
    svg += '<polyline points="' + (W - arrowMargin - 6) + ',' + (axisY - 5) + ' ' + (W - arrowMargin + 1) + ',' + axisY + ' ' + (W - arrowMargin - 6) + ',' + (axisY + 5) + '" fill="none" stroke="#334155" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';

    if (v.subTicks && v.subTicks > 1) {
      for (let i = 0; i < n - 1; i++) {
        const x0 = padX + i * stepX;
        for (let s = 1; s < v.subTicks; s++) {
          const sx = x0 + (stepX * s) / v.subTicks;
          svg += '<line x1="' + sx.toFixed(1) + '" y1="' + (axisY - 4) + '" x2="' + sx.toFixed(1) + '" y2="' + (axisY + 4) + '" stroke="#94A3B8" stroke-width="1.2"/>';
        }
      }
    }

    jumps.forEach(function (j) {
      const x1 = padX + j.fromIdx * stepX;
      const x2 = padX + j.toIdx * stepX;
      const midX = (x1 + x2) / 2;
      const peakY = axisY - (isCompact ? 31 : 38);
      const col = j.color || '#2563EB';
      svg += '<path d="M ' + x1.toFixed(1) + ' ' + (axisY - 7) + ' Q ' + midX.toFixed(1) + ' ' + peakY + ' ' + x2.toFixed(1) + ' ' + (axisY - 7) + '" fill="none" stroke="' + col + '" stroke-width="2.1" stroke-dasharray="4,2"/>';
      const dir = x2 >= x1 ? 1 : -1;
      svg += '<polygon points="' + x2.toFixed(1) + ',' + (axisY - 7) + ' ' + (x2 - dir * 6.5).toFixed(1) + ',' + (axisY - 13) + ' ' + (x2 - dir * 1.5).toFixed(1) + ',' + (axisY - 15) + '" fill="' + col + '"/>';
      if (j.label) {
        const pw = Math.max(isCompact ? 42 : 48, String(j.label).length * 11 + 16);
        svg += '<rect x="' + (midX - pw / 2).toFixed(1) + '" y="' + (peakY - 8) + '" width="' + pw + '" height="18" rx="9" fill="#EFF6FF" stroke="' + col + '" stroke-width="1.4"/>';
        svg += '<text x="' + midX.toFixed(1) + '" y="' + (peakY + 4.5) + '" text-anchor="middle" font-size="11" font-weight="900" fill="' + col + '">' + esc(j.label) + '</text>';
      }
    });

    ticks.forEach(function (tk, i) {
      const x = padX + i * stepX;
      const hi = !!tk.highlight;
      svg += '<line x1="' + x.toFixed(1) + '" y1="' + (axisY - 8) + '" x2="' + x.toFixed(1) + '" y2="' + (axisY + 8) + '" stroke="' + (hi ? '#EF4444' : '#1E293B') + '" stroke-width="' + (hi ? '2.8' : '2.1') + '"/>';
      if (tk.arrowLabel) {
        svg += '<text x="' + x.toFixed(1) + '" y="' + (axisY - 20) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="#EF4444">' + esc(tk.arrowLabel) + '</text>';
        svg += '<path d="M ' + x.toFixed(1) + ' ' + (axisY - 16) + ' L ' + x.toFixed(1) + ' ' + (axisY - 10) + '" stroke="#EF4444" stroke-width="2"/>';
      }
      if (tk.blank) {
        const bw = isCompact ? 38 : 46;
        const bh = isCompact ? 22 : 24;
        svg += '<rect x="' + (x - bw / 2).toFixed(1) + '" y="' + (axisY + 12) + '" width="' + bw + '" height="' + bh + '" rx="5" fill="#EFF6FF" stroke="#3B82F6" stroke-width="1.9"/>';
        svg += '<text x="' + x.toFixed(1) + '" y="' + (axisY + 12 + bh * 0.68).toFixed(1) + '" text-anchor="middle" font-size="' + fontSize + '" font-weight="900" fill="#2563EB">' + esc(tk.placeholder || '?') + '</text>';
      } else if (tk.label !== '' && tk.label != null) {
        svg += '<text x="' + x.toFixed(1) + '" y="' + (axisY + (isCompact ? 27 : 30)) + '" text-anchor="middle" font-size="' + fontSize + '" font-weight="800" fill="' + (hi ? '#DC2626' : '#1E293B') + '">' + esc(tk.label) + '</text>';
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
    const rows = v.rows || [];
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
              r.digits.map(function (d) {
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
    const items = v.items || [];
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
    const grid = v.grid || [];
    return (
      '<div class="vis-skip2d-wrap">' +
        (v.hintRow ? '<div class="skip2d-legend"><span>→ ' + esc(v.hintRow) + '</span><span>↓ ' + esc(v.hintCol) + '</span></div>' : '') +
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

  /* ---------- 7. 곱셈 묶음 그림 (stickers 우선 연동 + SVG 폴백) ---------- */
  function itemIconSVG(kind) {
    let svg;
    switch (kind) {
      case 'apple':
        svg = '<svg class="mul-ic" viewBox="0 0 24 24"><circle cx="12" cy="14" r="7.5" fill="#F87171" stroke="#B91C1C" stroke-width="1.6"/><path d="M12 6.5 C12 4, 14.5 2.5, 16 3" fill="none" stroke="#15803D" stroke-width="2" stroke-linecap="round"/><ellipse cx="14.5" cy="5.5" rx="2.5" ry="1.3" fill="#4ADE80"/></svg>';
        break;
      case 'star':
        svg = '<svg class="mul-ic" viewBox="0 0 24 24"><polygon points="12,2.5 14.9,8.4 21.4,9.3 16.7,13.9 17.8,20.4 12,17.3 6.2,20.4 7.3,13.9 2.6,9.3 9.1,8.4" fill="#FACC15" stroke="#B45309" stroke-width="1.6" stroke-linejoin="round"/></svg>';
        break;
      case 'candy':
        svg = '<svg class="mul-ic" viewBox="0 0 24 24"><polygon points="3,9 7,12 3,15" fill="#F472B6" stroke="#BE185D" stroke-width="1.3"/><polygon points="21,9 17,12 21,15" fill="#F472B6" stroke="#BE185D" stroke-width="1.3"/><circle cx="12" cy="12" r="5.8" fill="#FBCFE8" stroke="#BE185D" stroke-width="1.6"/><path d="M9.5 10 Q12 8.5 14.5 10" fill="none" stroke="#DB2777" stroke-width="1.4"/></svg>';
        break;
      case 'ball':
        svg = '<svg class="mul-ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="#60A5FA" stroke="#1D4ED8" stroke-width="1.6"/><path d="M6 9 Q12 13 18 9" fill="none" stroke="#FFFFFF" stroke-width="1.8"/></svg>';
        break;
      default:
        svg = '<svg class="mul-ic" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="5" fill="#A78BFA" stroke="#5B21B6" stroke-width="1.6"/><circle cx="12" cy="12" r="3" fill="#EDE9FE"/></svg>';
        break;
    }
    if (MathBank.visualObjects && typeof MathBank.visualObjects.has === 'function' && MathBank.visualObjects.has(kind)) {
      return MathBank.visualObjects.renderHTML(kind, { size: 20, fallbackHTML: svg });
    }
    return svg;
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

  /* ---------- 8. 세로셈 연산 (+, −, × 공용 · 받아올림/내림 계산 & 격자/보조행/예시) ---------- */
  function normalizeCalcOp(raw) {
    const s = String(raw == null ? '+' : raw).trim();
    if (s === '-' || s === '−' || s === '–') return '−';
    if (s === '*' || s === 'x' || s === 'X' || s === '×') return '×';
    return '+';
  }

  function computeVerticalMarks(op, a, b) {
    const normOp = normalizeCalcOp(op);
    const aNum = Math.max(0, Math.floor(Number(a) || 0));
    const bNum = Math.max(0, Math.floor(Number(b) || 0));
    const ansNum = normOp === '+' ? (aNum + bNum)
      : (normOp === '−' ? Math.max(0, aNum - bNum) : (aNum * bNum));

    const aStr = String(aNum);
    const bStr = String(bNum);
    const ansStr = String(ansNum);
    const cols = Math.max(aStr.length, bStr.length, ansStr.length);

    function padDigits(str) {
      const arr = [];
      const pad = cols - str.length;
      for (let i = 0; i < cols; i++) {
        arr.push(i < pad ? '' : str[i - pad]);
      }
      return arr;
    }

    const aDigits = padDigits(aStr);
    const bDigits = padDigits(bStr);
    const ansDigits = padDigits(ansStr);
    const carries = new Array(cols).fill('');
    const borrows = new Array(cols).fill(null);

    if (normOp === '+') {
      let carry = 0;
      for (let c = cols - 1; c >= 0; c--) {
        const da = aDigits[c] === '' ? 0 : Number(aDigits[c]);
        const db = bDigits[c] === '' ? 0 : Number(bDigits[c]);
        const sum = da + db + carry;
        if (sum >= 10) {
          carry = Math.floor(sum / 10);
          if (c - 1 >= 0) carries[c - 1] = String(carry);
        } else {
          carry = 0;
        }
      }
    } else if (normOp === '−' && aNum >= bNum) {
      const work = aDigits.map(function (d) { return d === '' ? 0 : Number(d); });
      const struck = new Array(cols).fill(false);
      const received = new Array(cols).fill(false);
      const lent = new Array(cols).fill(false);

      for (let c = cols - 1; c >= 0; c--) {
        const db = bDigits[c] === '' ? 0 : Number(bDigits[c]);
        if (work[c] < db) {
          let k = c - 1;
          while (k >= 0 && work[k] === 0) k--;
          if (k >= 0) {
            work[k] -= 1;
            struck[k] = true;
            lent[k] = true;
            for (let m = k + 1; m < c; m++) {
              work[m] = 9;
              struck[m] = true;
              received[m] = true;
              lent[m] = true;
            }
            work[c] += 10;
            received[c] = true;
          }
        }
      }

      for (let c = 0; c < cols; c++) {
        if (struck[c] || received[c]) {
          borrows[c] = {
            struck: struck[c],
            top: struck[c] ? String(work[c]) : '10',
            lent: lent[c],
            received: received[c]
          };
        }
      }
    } else if (normOp === '×' && aNum >= 10 && bNum >= 1 && bNum <= 9) {
      let carry = 0;
      for (let c = cols - 1; c >= 0; c--) {
        if (aDigits[c] === '') break;
        const da = Number(aDigits[c]);
        const prod = da * bNum + carry;
        carry = Math.floor(prod / 10);
        if (carry > 0 && c - 1 >= 0 && aDigits[c - 1] !== '') {
          carries[c - 1] = String(carry);
        }
      }
    }

    const hasMarks = carries.some(Boolean) || borrows.some(Boolean);
    return {
      op: normOp,
      a: aNum,
      b: bNum,
      answer: ansNum,
      cols: cols,
      aDigits: aDigits,
      bDigits: bDigits,
      ansDigits: ansDigits,
      carries: carries,
      borrows: borrows,
      hasMarks: hasMarks
    };
  }

  function renderVerticalCalc(v) {
    const op = v.op || '×';
    const compact = !!v.compact;
    const extraCls = v.extraSpace ? ' is-mul2-space' : '';
    const gridGuide = !!v.gridGuide;
    const carryRow = !!v.carryRow;
    const solved = !!v.solved;

    // 기존 기본 호출(gridGuide, carryRow, solved 모두 꺼짐): DOM/시각 결과 100% 유지
    if (!gridGuide && !carryRow && !solved) {
      return (
        '<div class="vis-vmul' + (compact ? ' is-compact' : '') + extraCls + '">' +
          '<div class="vmul-row"><span class="vmul-op"></span><span class="vmul-num">' + esc(v.a) + '</span></div>' +
          '<div class="vmul-row vmul-line"><span class="vmul-op">' + esc(op) + '</span><span class="vmul-num">' + esc(v.b) + '</span></div>' +
          (compact ? '' : '<div class="vmul-ans"><span class="inline-blank wide"></span></div>') +
        '</div>'
      );
    }

    const marks = computeVerticalMarks(op, v.a, v.b);
    const displayCols = Math.max(2, marks.cols);
    const pad = displayCols - marks.cols;

    function padLeft(arr, fillVal) {
      if (pad <= 0) return arr;
      const out = [];
      for (let i = 0; i < pad; i++) out.push(fillVal);
      return out.concat(arr);
    }

    const aDigits = padLeft(marks.aDigits, '');
    const bDigits = padLeft(marks.bDigits, '');
    const ansDigits = padLeft(marks.ansDigits, '');
    const carries = padLeft(marks.carries, '');
    const borrows = padLeft(marks.borrows, null);

    function markCellHTML(c) {
      if (!solved) return '';
      if (carries[c]) {
        return '<span class="vmul-mark is-carry">' + esc(carries[c]) + '</span>';
      }
      if (borrows[c] && borrows[c].top !== '') {
        const isTwo = borrows[c].top.length >= 2;
        return '<span class="vmul-mark is-borrow' + (isTwo ? ' is-two' : '') + '">' + esc(borrows[c].top) + '</span>';
      }
      return '';
    }

    function topDigitHTML(c) {
      const ch = aDigits[c];
      if (ch === '') return '';
      if (solved && borrows[c] && borrows[c].struck) {
        return '<span class="vmul-strike">' + esc(ch) + '</span>';
      }
      return esc(ch);
    }

    if (gridGuide) {
      const showCarryTr = (solved && marks.hasMarks) || carryRow;
      let html = '<table class="vis-vgrid' + (compact ? ' is-compact' : '') + (solved ? ' is-solved' : '') + extraCls + '" role="img" aria-label="세로셈 점선 격자"><tbody>';
      if (showCarryTr) {
        html += '<tr class="vg-carry-row"><td class="vg-op"></td>';
        for (let c = 0; c < displayCols; c++) {
          html += '<td class="vg-carry-cell">' + markCellHTML(c) + '</td>';
        }
        html += '</tr>';
      }
      html += '<tr class="vg-row-a"><td class="vg-op"></td>';
      for (let c = 0; c < displayCols; c++) {
        html += '<td class="vg-digit">' + topDigitHTML(c) + '</td>';
      }
      html += '</tr>';
      html += '<tr class="vg-row-b"><td class="vg-op">' + esc(marks.op) + '</td>';
      for (let c = 0; c < displayCols; c++) {
        html += '<td class="vg-digit">' + esc(bDigits[c]) + '</td>';
      }
      html += '</tr>';
      html += '<tr class="vg-row-ans"><td class="vg-op"></td>';
      for (let c = 0; c < displayCols; c++) {
        html += '<td class="vg-ans-cell">' + (solved && ansDigits[c] !== '' ? '<span class="vmul-ans-digit">' + esc(ansDigits[c]) + '</span>' : '') + '</td>';
      }
      html += '</tr>';
      html += '</tbody></table>';
      return html;
    }

    const showCarryDiv = carryRow || (solved && marks.hasMarks);
    let html = '<div class="vis-vmul is-aligned' +
      (compact ? ' is-compact' : '') +
      (carryRow ? ' has-carry-row' : '') +
      (solved ? ' is-solved' : '') +
      extraCls +
      '" style="--vm-cols:' + displayCols + ';">';
    if (showCarryDiv) {
      html += '<div class="vmul-carry-row"><span class="vmul-cell vmul-op"></span>';
      for (let c = 0; c < displayCols; c++) {
        html += '<span class="vmul-cell vmul-carry-cell">' + markCellHTML(c) + '</span>';
      }
      html += '</div>';
    }
    html += '<div class="vmul-row vmul-digit-row"><span class="vmul-cell vmul-op"></span>';
    for (let c = 0; c < displayCols; c++) {
      html += '<span class="vmul-cell vmul-digit">' + topDigitHTML(c) + '</span>';
    }
    html += '</div>';
    html += '<div class="vmul-row vmul-digit-row vmul-line"><span class="vmul-cell vmul-op">' + esc(marks.op) + '</span>';
    for (let c = 0; c < displayCols; c++) {
      html += '<span class="vmul-cell vmul-digit">' + esc(bDigits[c]) + '</span>';
    }
    html += '</div>';
    if (solved) {
      html += '<div class="vmul-row vmul-ans-row"><span class="vmul-cell vmul-op"></span>';
      for (let c = 0; c < displayCols; c++) {
        html += '<span class="vmul-cell vmul-ans-cell">' + (ansDigits[c] !== '' ? '<span class="vmul-ans-digit">' + esc(ansDigits[c]) + '</span>' : '') + '</span>';
      }
      html += '</div>';
    } else if (!compact) {
      html += '<div class="vmul-ans"><span class="inline-blank wide"></span></div>';
    }
    html += '</div>';
    return html;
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
    const clues = Array.isArray(v.clues)
      ? v.clues
      : Array.isArray(v.lines)
        ? v.lines
        : (typeof v.html === 'string' && v.html.trim()
          ? v.html.split(/<br\s*\/?>/i).filter(function (s) { return s.trim().length > 0; })
          : []);
    const lensSVG = '<svg class="vo-title-ico" viewBox="0 0 16 16" fill="none" stroke="#B45309" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7" cy="7" r="4.5" fill="#FEF3C7"/><line x1="10.4" y1="10.4" x2="14" y2="14"/></svg>';
    return (
      '<div class="vis-clue-box">' +
        (v.title ? '<div class="clue-title">' + lensSVG + esc(v.title) + '</div>' : '') +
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

  /* ---------- 15. 3단원: 눈금자 (cm / m·cm 읽기 · 0 또는 0이 아닌 눈금) ---------- */
  function renderRulerMeasure(v) {
    const minVal = v.minVal != null ? v.minVal : 0;
    const maxVal = v.maxVal != null ? v.maxVal : 12;
    const step = v.step || 1;
    const span = Math.max(1, maxVal - minVal);
    const W = 500;
    const hasObj = v.startVal != null && v.endVal != null;
    const hasArrow = v.arrowVal != null;
    const H = hasObj ? 106 : 92;
    const padX = 28;
    const rulerW = W - padX * 2;
    const rulerY = hasObj ? 50 : 38;
    const rulerH = 44;

    function xOf(val) {
      return padX + ((val - minVal) / span) * rulerW;
    }

    let svg = '<svg class="vis-svg vis-ruler" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="눈금자">';

    if (hasObj) {
      const x1 = xOf(v.startVal);
      const x2 = xOf(v.endVal);
      const objW = Math.max(16, x2 - x1);
      const objColor = v.objColor || '#FB7185';
      const objStroke = v.objStroke || '#BE123C';
      svg += '<line x1="' + x1.toFixed(1) + '" y1="14" x2="' + x1.toFixed(1) + '" y2="' + rulerY + '" stroke="#EF4444" stroke-width="1.6" stroke-dasharray="3,2"/>';
      svg += '<line x1="' + x2.toFixed(1) + '" y1="14" x2="' + x2.toFixed(1) + '" y2="' + rulerY + '" stroke="#EF4444" stroke-width="1.6" stroke-dasharray="3,2"/>';
      if (v.objShape === 'pencil') {
        const bodyW = Math.max(10, objW - 16);
        svg += '<rect x="' + x1.toFixed(1) + '" y="16" width="' + bodyW.toFixed(1) + '" height="20" rx="3" fill="' + objColor + '" stroke="' + objStroke + '" stroke-width="1.8"/>';
        svg += '<polygon points="' + (x1 + bodyW).toFixed(1) + ',16 ' + x2.toFixed(1) + ',26 ' + (x1 + bodyW).toFixed(1) + ',36" fill="#FDE68A" stroke="' + objStroke + '" stroke-width="1.8"/>';
        svg += '<polygon points="' + (x2 - 5).toFixed(1) + ',23 ' + x2.toFixed(1) + ',26 ' + (x2 - 5).toFixed(1) + ',29" fill="#1E293B"/>';
      } else {
        svg += '<rect x="' + x1.toFixed(1) + '" y="16" width="' + objW.toFixed(1) + '" height="20" rx="5" fill="' + objColor + '" stroke="' + objStroke + '" stroke-width="1.8"/>';
      }
      if (v.objLabel) {
        svg += '<text x="' + ((x1 + x2) / 2).toFixed(1) + '" y="30" text-anchor="middle" font-size="11.5" font-weight="900" fill="#FFFFFF">' + esc(v.objLabel) + '</text>';
      }
    }

    if (hasArrow) {
      const ax = xOf(v.arrowVal);
      svg += '<text x="' + ax.toFixed(1) + '" y="14" text-anchor="middle" font-size="12" font-weight="900" fill="#DC2626">' + esc(v.arrowLabel || '▼') + '</text>';
      svg += '<line x1="' + ax.toFixed(1) + '" y1="17" x2="' + ax.toFixed(1) + '" y2="' + (rulerY - 2) + '" stroke="#DC2626" stroke-width="2.4"/>';
      svg += '<polygon points="' + ax.toFixed(1) + ',' + (rulerY - 1) + ' ' + (ax - 5).toFixed(1) + ',' + (rulerY - 9) + ' ' + (ax + 5).toFixed(1) + ',' + (rulerY - 9) + '" fill="#DC2626"/>';
    }

    svg += '<rect x="' + (padX - 10) + '" y="' + rulerY + '" width="' + (rulerW + 20) + '" height="' + rulerH + '" rx="5" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/>';

    const subCount = v.subTicks || (step === 1 ? 2 : 5);
    const totalMajor = Math.round(span / step);
    for (let i = 0; i <= totalMajor; i++) {
      const val = minVal + i * step;
      const x = xOf(val);
      const isMeter = val > 0 && val % 100 === 0;
      svg += '<line x1="' + x.toFixed(1) + '" y1="' + rulerY + '" x2="' + x.toFixed(1) + '" y2="' + (rulerY + (isMeter ? 20 : 16)) + '" stroke="' + (isMeter ? '#DC2626' : '#78350F') + '" stroke-width="' + (isMeter ? '2.4' : '1.8') + '"/>';
      let lbl = String(val);
      if (v.formatMeter && val === 100) lbl = '1 m';
      else if (v.formatMeter && val === 200) lbl = '2 m';
      svg += '<text x="' + x.toFixed(1) + '" y="' + (rulerY + 34) + '" text-anchor="middle" font-size="' + (isMeter ? '12' : '11.5') + '" font-weight="900" fill="' + (isMeter ? '#DC2626' : '#451A03') + '">' + esc(lbl) + '</text>';
      if (i < totalMajor && subCount > 1) {
        for (let s = 1; s < subCount; s++) {
          const sx = xOf(val + (step * s) / subCount);
          const sh = (subCount % 2 === 0 && s === subCount / 2) ? 11 : 7;
          svg += '<line x1="' + sx.toFixed(1) + '" y1="' + rulerY + '" x2="' + sx.toFixed(1) + '" y2="' + (rulerY + sh) + '" stroke="#B45309" stroke-width="1.1"/>';
        }
      }
    }

    svg += '<text x="' + (padX + rulerW + 8) + '" y="' + (rulerY - 6) + '" text-anchor="end" font-size="10.5" font-weight="900" fill="#92400E">(' + esc(v.unitLabel || 'cm') + ')</text>';
    svg += '</svg>';
    return '<div class="vis-box">' + svg + '</div>';
  }

  /* ---------- 16. 3단원: 색테이프 합·차·겹쳐 붙이기 (2장 & 3장) ---------- */
  function renderTapeOverlap(v) {
    const mode = v.mode || 'overlap'; // 'overlap' | 'overlap3' | 'concat' | 'diff'
    const W = mode === 'overlap3' ? 520 : 480;
    const H = mode === 'diff' ? 104 : (mode === 'overlap3' ? 122 : 112);
    let svg = '<svg class="vis-svg vis-tape" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="색테이프 길이 그림">';

    function braceTop(x1, x2, y, label, col) {
      const mid = (x1 + x2) / 2;
      svg += '<path d="M ' + x1 + ' ' + (y + 8) + ' Q ' + x1 + ' ' + y + ' ' + (x1 + 10) + ' ' + y + ' L ' + (mid - 6) + ' ' + y + ' L ' + mid + ' ' + (y - 6) + ' L ' + (mid + 6) + ' ' + y + ' L ' + (x2 - 10) + ' ' + y + ' Q ' + x2 + ' ' + y + ' ' + x2 + ' ' + (y + 8) + '" fill="none" stroke="' + col + '" stroke-width="1.8"/>';
      svg += '<text x="' + mid + '" y="' + (y - 10) + '" text-anchor="middle" font-size="12" font-weight="900" fill="' + col + '">' + esc(label) + '</text>';
    }
    function braceBot(x1, x2, y, label, col) {
      const mid = (x1 + x2) / 2;
      svg += '<path d="M ' + x1 + ' ' + (y - 8) + ' Q ' + x1 + ' ' + y + ' ' + (x1 + 10) + ' ' + y + ' L ' + (mid - 6) + ' ' + y + ' L ' + mid + ' ' + (y + 6) + ' L ' + (mid + 6) + ' ' + y + ' L ' + (x2 - 10) + ' ' + y + ' Q ' + x2 + ' ' + y + ' ' + x2 + ' ' + (y - 8) + '" fill="none" stroke="' + col + '" stroke-width="1.8"/>';
      svg += '<text x="' + mid + '" y="' + (y + 21) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="' + col + '">' + esc(label) + '</text>';
    }

    if (mode === 'overlap3') {
      const xA1 = 22, xA2 = 200;
      const xB1 = 160, xB2 = 352;
      const xC1 = 312, xC2 = 498;
      const lbA = v.labelA || v.labelEach || 'A';
      const lbB = v.labelB || v.labelEach || 'B';
      const lbC = v.labelC || v.labelEach || 'C';
      const lbOv = v.labelOverlap || '겹침';
      braceTop(xA1, xA2, 26, lbA, '#BE123C');
      braceTop(xB1, xB2, 26, lbB, '#1D4ED8');
      braceTop(xC1, xC2, 26, lbC, '#047857');
      // Tape A, B, C
      svg += '<rect x="' + xA1 + '" y="40" width="' + (xA2 - xA1) + '" height="24" rx="4" fill="#FDA4AF" stroke="#BE123C" stroke-width="1.8"/>';
      svg += '<rect x="' + xB1 + '" y="46" width="' + (xB2 - xB1) + '" height="24" rx="4" fill="#93C5FD" stroke="#1D4ED8" stroke-width="1.8" fill-opacity="0.88"/>';
      svg += '<rect x="' + xC1 + '" y="40" width="' + (xC2 - xC1) + '" height="24" rx="4" fill="#6EE7B7" stroke="#047857" stroke-width="1.8" fill-opacity="0.88"/>';
      // 2 Overlap highlights
      svg += '<rect x="' + xB1 + '" y="40" width="' + (xA2 - xB1) + '" height="30" fill="#C4B5FD" stroke="#6D28D9" stroke-width="2" stroke-dasharray="4,2"/>';
      svg += '<text x="' + ((xB1 + xA2) / 2) + '" y="59" text-anchor="middle" font-size="10.5" font-weight="900" fill="#4C1D95">' + esc(lbOv) + '</text>';
      svg += '<rect x="' + xC1 + '" y="40" width="' + (xB2 - xC1) + '" height="30" fill="#C4B5FD" stroke="#6D28D9" stroke-width="2" stroke-dasharray="4,2"/>';
      svg += '<text x="' + ((xC1 + xB2) / 2) + '" y="59" text-anchor="middle" font-size="10.5" font-weight="900" fill="#4C1D95">' + esc(lbOv) + '</text>';
      braceBot(xA1, xC2, 90, v.totalLabel || '전체 길이 = ?', '#0F172A');
    } else if (mode === 'overlap') {
      const xA1 = 36, xA2 = 264;
      const xB1 = 212, xB2 = 444;
      braceTop(xA1, xA2, 26, v.labelA || 'A', '#BE123C');
      braceTop(xB1, xB2, 26, v.labelB || 'B', '#1D4ED8');
      svg += '<rect x="' + xA1 + '" y="40" width="' + (xA2 - xA1) + '" height="24" rx="4" fill="#FDA4AF" stroke="#BE123C" stroke-width="1.8"/>';
      svg += '<rect x="' + xB1 + '" y="44" width="' + (xB2 - xB1) + '" height="24" rx="4" fill="#93C5FD" stroke="#1D4ED8" stroke-width="1.8" fill-opacity="0.88"/>';
      svg += '<rect x="' + xB1 + '" y="40" width="' + (xA2 - xB1) + '" height="28" fill="#C4B5FD" stroke="#6D28D9" stroke-width="2" stroke-dasharray="4,2"/>';
      svg += '<text x="' + ((xB1 + xA2) / 2) + '" y="58" text-anchor="middle" font-size="11" font-weight="900" fill="#4C1D95">' + esc(v.labelOverlap || '겹침') + '</text>';
      braceBot(xA1, xB2, 82, v.totalLabel || '전체 길이 = ?', '#0F172A');
    } else if (mode === 'concat') {
      const x1 = 36, xMid = 250, x2 = 444;
      braceTop(x1, xMid, 28, v.labelA || 'A', '#C2410C');
      braceTop(xMid, x2, 28, v.labelB || 'B', '#047857');
      svg += '<rect x="' + x1 + '" y="42" width="' + (xMid - x1) + '" height="26" rx="4" fill="#FDBA74" stroke="#C2410C" stroke-width="1.8"/>';
      svg += '<rect x="' + xMid + '" y="42" width="' + (x2 - xMid) + '" height="26" rx="4" fill="#6EE7B7" stroke="#047857" stroke-width="1.8"/>';
      braceBot(x1, x2, 82, v.totalLabel || '전체 길이 = ?', '#0F172A');
    } else {
      const x1 = 44, xA2 = 434, xB2 = 286;
      svg += '<rect x="' + x1 + '" y="18" width="' + (xA2 - x1) + '" height="24" rx="4" fill="#FDBA74" stroke="#C2410C" stroke-width="1.8"/>';
      svg += '<text x="' + ((x1 + xA2) / 2) + '" y="34" text-anchor="middle" font-size="12" font-weight="900" fill="#7C2D12">' + esc(v.labelA || '') + '</text>';
      svg += '<rect x="' + x1 + '" y="52" width="' + (xB2 - x1) + '" height="24" rx="4" fill="#93C5FD" stroke="#1D4ED8" stroke-width="1.8"/>';
      svg += '<text x="' + ((x1 + xB2) / 2) + '" y="68" text-anchor="middle" font-size="12" font-weight="900" fill="#1E3A8A">' + esc(v.labelB || '') + '</text>';
      svg += '<line x1="' + xB2 + '" y1="42" x2="' + xB2 + '" y2="82" stroke="#DC2626" stroke-width="1.6" stroke-dasharray="3,2"/>';
      svg += '<line x1="' + xA2 + '" y1="42" x2="' + xA2 + '" y2="82" stroke="#DC2626" stroke-width="1.6" stroke-dasharray="3,2"/>';
      braceBot(xB2, xA2, 80, v.diffLabel || '차 = ?', '#DC2626');
    }

    svg += '</svg>';
    return '<div class="vis-box">' + svg + '</div>';
  }

  /* ---------- 17. 3단원: m·cm 단위 세로셈 ---------- */
  function renderUnitVCalc(v) {
    const op = v.op || '+';
    return (
      '<div class="vis-unit-vcalc">' +
        '<div class="uvc-row"><span class="uvc-op"></span><span class="uvc-m">' + esc(v.m1) + ' m</span><span class="uvc-cm">' + esc(v.cm1) + ' cm</span></div>' +
        '<div class="uvc-row uvc-line"><span class="uvc-op">' + esc(op) + '</span><span class="uvc-m">' + esc(v.m2) + ' m</span><span class="uvc-cm">' + esc(v.cm2) + ' cm</span></div>' +
        '<div class="uvc-ans"><span class="inline-blank sm"></span> m <span class="inline-blank sm"></span> cm</div>' +
      '</div>'
    );
  }

  /* ---------- 18. 4단원: 아날로그 시계 (단일 / 2개 나란히) ---------- */
  function singleClockSVG(h, m, label) {
    const cx = 74, cy = 74, r = 62;
    const hAngle = (((h % 12) * 30) + (m * 0.5) - 90) * Math.PI / 180;
    const mAngle = ((m * 6) - 90) * Math.PI / 180;
    const hx = cx + Math.cos(hAngle) * 31;
    const hy = cy + Math.sin(hAngle) * 31;
    const mx = cx + Math.cos(mAngle) * 48;
    const my = cy + Math.sin(mAngle) * 48;

    let svg = '<svg class="vis-clock-svg" viewBox="0 0 148 ' + (label ? 172 : 148) + '" role="img" aria-label="아날로그 시계">';
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r + 4) + '" fill="#E0F2FE" stroke="#0369A1" stroke-width="3"/>';
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#FFFFFF" stroke="#7DD3FC" stroke-width="1.5"/>';

    for (let i = 0; i < 60; i++) {
      const ang = (i * 6 - 90) * Math.PI / 180;
      const isMajor = i % 5 === 0;
      const r1 = r - (isMajor ? 8 : 4.5);
      const r2 = r - 1.5;
      svg += '<line x1="' + (cx + Math.cos(ang) * r1).toFixed(1) + '" y1="' + (cy + Math.sin(ang) * r1).toFixed(1) + '" x2="' + (cx + Math.cos(ang) * r2).toFixed(1) + '" y2="' + (cy + Math.sin(ang) * r2).toFixed(1) + '" stroke="' + (isMajor ? '#0F172A' : '#94A3B8') + '" stroke-width="' + (isMajor ? '2.2' : '1.1') + '"/>';
    }

    for (let n = 1; n <= 12; n++) {
      const ang = (n * 30 - 90) * Math.PI / 180;
      const nr = r - 17.5;
      svg += '<text x="' + (cx + Math.cos(ang) * nr).toFixed(1) + '" y="' + (cy + Math.sin(ang) * nr + 4.5).toFixed(1) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="#0F172A">' + n + '</text>';
    }

    svg += '<line x1="' + cx + '" y1="' + cy + '" x2="' + mx.toFixed(1) + '" y2="' + my.toFixed(1) + '" stroke="#E11D48" stroke-width="3" stroke-linecap="round"/>';
    svg += '<line x1="' + cx + '" y1="' + cy + '" x2="' + hx.toFixed(1) + '" y2="' + hy.toFixed(1) + '" stroke="#059669" stroke-width="5.2" stroke-linecap="round"/>';
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="4.5" fill="#0F172A" stroke="#FFFFFF" stroke-width="1.5"/>';

    if (label) {
      svg += '<rect x="16" y="146" width="116" height="22" rx="8" fill="#F0F9FF" stroke="#38BDF8" stroke-width="1.4"/>';
      svg += '<text x="74" y="161" text-anchor="middle" font-size="11.5" font-weight="900" fill="#0369A1">' + esc(label) + '</text>';
    }
    svg += '</svg>';
    return svg;
  }

  function renderAnalogClock(v) {
    if (v.clocks && v.clocks.length) {
      return (
        '<div class="vis-clocks-row">' +
          v.clocks.map(function (c, idx) {
            return (idx > 0 ? '<div class="clock-arrow-box"><span class="clock-arrow">➜</span>' + (v.arrowLabel ? '<span class="clock-arrow-lbl">' + esc(v.arrowLabel) + '</span>' : '') + '</div>' : '') +
              singleClockSVG(c.h, c.m, c.label);
          }).join('') +
        '</div>'
      );
    }
    return '<div class="vis-clocks-row">' + singleClockSVG(v.h || 12, v.m || 0, v.label || '') + '</div>';
  }

  /* ---------- 19. 4단원: 디지털 시계 ---------- */
  function renderDigitalClock(v) {
    const mm = String(v.m || 0).padStart(2, '0');
    return (
      '<div class="vis-dclock">' +
        (v.period ? '<span class="dc-period">' + esc(v.period) + '</span>' : '') +
        '<span class="dc-time">' + esc(v.h) + ':' + mm + '</span>' +
        (v.label ? '<span class="dc-lbl">' + esc(v.label) + '</span>' : '') +
      '</div>'
    );
  }

  /* ---------- 20. 4단원: 시간 흐름 수직선 ---------- */
  function renderTimeLine(v) {
    const nodes = v.nodes || [];
    const hops = v.hops || [];
    const n = Math.max(2, nodes.length);
    const W = 480, H = 98, padX = 56, axisY = 62;
    const step = (W - padX * 2) / (n - 1);
    let svg = '<svg class="vis-svg vis-tline" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="시간 수직선">';
    svg += '<line x1="22" y1="' + axisY + '" x2="' + (W - 22) + '" y2="' + axisY + '" stroke="#0369A1" stroke-width="2.6"/>';
    hops.forEach(function (hLbl, i) {
      const x1 = padX + i * step;
      const x2 = padX + (i + 1) * step;
      const mid = (x1 + x2) / 2;
      svg += '<path d="M ' + x1.toFixed(1) + ' ' + (axisY - 6) + ' Q ' + mid.toFixed(1) + ' 18 ' + x2.toFixed(1) + ' ' + (axisY - 6) + '" fill="none" stroke="#F97316" stroke-width="2.2" stroke-dasharray="4,2"/>';
      svg += '<rect x="' + (mid - 32).toFixed(1) + '" y="14" width="64" height="20" rx="9" fill="#FFF7ED" stroke="#F97316" stroke-width="1.5"/>';
      svg += '<text x="' + mid.toFixed(1) + '" y="28" text-anchor="middle" font-size="11.5" font-weight="900" fill="#C2410C">' + esc(hLbl) + '</text>';
    });
    nodes.forEach(function (nd, i) {
      const x = padX + i * step;
      svg += '<circle cx="' + x.toFixed(1) + '" cy="' + axisY + '" r="6" fill="' + (nd.blank ? '#FEF08A' : '#0EA5E9') + '" stroke="#0369A1" stroke-width="2"/>';
      if (nd.blank) {
        svg += '<rect x="' + (x - 34).toFixed(1) + '" y="' + (axisY + 12) + '" width="68" height="22" rx="6" fill="#EFF6FF" stroke="#3B82F6" stroke-width="1.8"/>';
        svg += '<text x="' + x.toFixed(1) + '" y="' + (axisY + 27) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#2563EB">' + esc(nd.label || '?') + '</text>';
      } else {
        svg += '<text x="' + x.toFixed(1) + '" y="' + (axisY + 27) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="#0F172A">' + esc(nd.label) + '</text>';
      }
    });
    svg += '</svg>';
    return '<div class="vis-box">' + svg + '</div>';
  }

  /* ---------- 21. 4단원: 미니 달력 ---------- */
  function renderMiniCalendar(v) {
    const month = v.month || 5;
    const startDow = v.startDow != null ? v.startDow : 1;
    const days = v.daysInMonth || 31;
    const hlMap = {};
    (v.highlights || []).forEach(function (h) { hlMap[h.day] = h; });
    const dows = ['일', '월', '화', '수', '목', '금', '토'];

    const cells = [];
    for (let i = 0; i < startDow; i++) cells.push('');
    for (let d = 1; d <= days; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push('');

    let html = '<div class="vis-cal-wrap"><div class="vis-cal-head">' + esc(month) + '월 달력</div><table class="vis-cal-table"><thead><tr>';
    dows.forEach(function (dw, i) {
      const cls = i === 0 ? 'sun' : (i === 6 ? 'sat' : '');
      html += '<th class="' + cls + '">' + dw + '</th>';
    });
    html += '</tr></thead><tbody>';
    for (let r = 0; r < cells.length; r += 7) {
      html += '<tr>';
      for (let c = 0; c < 7; c++) {
        const val = cells[r + c];
        const hl = val ? hlMap[val] : null;
        const cls = (c === 0 ? 'sun' : (c === 6 ? 'sat' : '')) + (hl ? ' hl' : '');
        html += '<td class="' + cls + '">' + (val ? ('<span class="cal-d">' + val + '</span>' + (hl && hl.tag ? '<span class="cal-tag">' + esc(hl.tag) + '</span>' : '')) : '') + '</td>';
      }
      html += '</tr>';
    }
    html += '</tbody></table></div>';
    return html;
  }

  /* ---------- 22. 5단원: 원자료 조사 카드 ---------- */
  function renderSurveyCards(v) {
    const items = v.items || [];
    const colorMap = v.colorMap || {};
    const palette = [
      { bg: '#FEE2E2', bd: '#EF4444', tx: '#991B1B' },
      { bg: '#DBEAFE', bd: '#3B82F6', tx: '#1E3A8A' },
      { bg: '#FEF3C7', bd: '#F59E0B', tx: '#92400E' },
      { bg: '#DCFCE7', bd: '#10B981', tx: '#065F46' },
      { bg: '#F3E8FF', bd: '#A855F7', tx: '#6B21A8' }
    ];
    const seen = [];
    function getPal(name) {
      if (colorMap[name]) return colorMap[name];
      let idx = seen.indexOf(name);
      if (idx === -1) { idx = seen.length; seen.push(name); }
      return palette[idx % palette.length];
    }
    const clipSVG = '<svg class="vo-title-ico" viewBox="0 0 16 16" fill="none" stroke="#92400E" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="10" height="11" rx="1.8" fill="#FEF3C7"/><rect x="5.5" y="1.5" width="5" height="3" rx="1" fill="#FDE68A"/><line x1="5.5" y1="7.5" x2="10.5" y2="7.5"/><line x1="5.5" y1="10.5" x2="9" y2="10.5"/></svg>';
    return (
      '<div class="vis-survey-box">' +
        (v.title ? '<div class="vis-survey-title">' + clipSVG + esc(v.title) + '</div>' : '') +
        '<div class="vis-survey-chips">' +
          items.map(function (it) {
            const p = getPal(it);
            return '<span class="survey-chip" style="background:' + p.bg + ';border-color:' + p.bd + ';color:' + p.tx + ';">' + esc(it) + '</span>';
          }).join('') +
        '</div>' +
      '</div>'
    );
  }

  /* ---------- 23. 5단원: 표 (가로형 · 빈칸 지원) ---------- */
  function renderDataTable(v) {
    const cols = v.cols || [];
    return (
      '<div class="vis-dt-wrap">' +
        (v.title ? '<div class="vis-dt-title">&lt;' + esc(v.title) + '&gt;</div>' : '') +
        '<table class="vis-dt-table"><thead><tr>' +
          '<th class="dt-corner">' + esc(v.rowHead || '종류') + '</th>' +
          cols.map(function (c) { return '<th>' + esc(c.label) + '</th>'; }).join('') +
          (v.showTotal !== false ? '<th class="dt-tot-h">합계</th>' : '') +
        '</tr></thead><tbody><tr>' +
          '<td class="dt-corner">' + esc(v.valHead || '학생 수(명)') + '</td>' +
          cols.map(function (c) {
            const isB = c.val === '?' || c.val === '□' || c.val === '★' || c.val === '㉠';
            return '<td class="' + (isB ? 'dt-blank' : '') + '">' + (isB ? esc(c.val === '?' ? '□' : c.val) : esc(c.val)) + '</td>';
          }).join('') +
          (v.showTotal !== false ? (function () {
            const tv = v.totalVal;
            const isB = tv === '?' || tv === '□' || tv === '★';
            return '<td class="dt-tot-v' + (isB ? ' dt-blank' : '') + '">' + (isB ? esc(tv === '?' ? '□' : tv) : esc(tv)) + '</td>';
          })() : '') +
        '</tr></tbody></table>' +
      '</div>'
    );
  }

  /* ---------- 24. 5단원: 초2 공식 ○ 그래프 ---------- */
  function renderDotGraph(v) {
    const cats = v.categories || [];
    const maxY = Math.max(5, v.maxY || Math.max.apply(null, cats.map(function (c) { return c.count || 0; }).concat([5])) + 1);
    const cols = cats.length || 4;
    const cellW = 76;
    const cellH = 22;
    const leftPad = 48;
    const topPad = 26;
    const botPad = 32;
    const W = leftPad + cols * cellW + 16;
    const H = topPad + maxY * cellH + botPad;
    const dotColors = ['#F59E0B', '#3B82F6', '#10B981', '#EC4899', '#8B5CF6'];

    let svg = '<svg class="vis-svg vis-dotgraph" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="그래프">';
    if (v.title) {
      svg += '<text x="' + (W / 2) + '" y="16" text-anchor="middle" font-size="12.5" font-weight="900" fill="#0F172A">&lt;' + esc(v.title) + '&gt;</text>';
    }
    svg += '<rect x="' + leftPad + '" y="' + topPad + '" width="' + (cols * cellW) + '" height="' + (maxY * cellH) + '" fill="#FFFFFF" stroke="#64748B" stroke-width="1.6"/>';
    for (let y = 0; y <= maxY; y++) {
      const py = topPad + (maxY - y) * cellH;
      svg += '<line x1="' + leftPad + '" y1="' + py + '" x2="' + (leftPad + cols * cellW) + '" y2="' + py + '" stroke="#CBD5E1" stroke-width="' + (y === 0 ? '1.8' : '1') + '"/>';
      if (y > 0) {
        svg += '<text x="' + (leftPad - 8) + '" y="' + (py + cellH / 2 + 4) + '" text-anchor="end" font-size="11" font-weight="800" fill="#475569">' + y + '</text>';
      }
    }
    svg += '<text x="' + (leftPad - 6) + '" y="' + (topPad - 4) + '" text-anchor="end" font-size="10" font-weight="800" fill="#64748B">(' + esc(v.unit || '명') + ')</text>';

    cats.forEach(function (cat, ci) {
      const x0 = leftPad + ci * cellW;
      const cx = x0 + cellW / 2;
      if (ci > 0) {
        svg += '<line x1="' + x0 + '" y1="' + topPad + '" x2="' + x0 + '" y2="' + (topPad + maxY * cellH) + '" stroke="#CBD5E1" stroke-width="1.1"/>';
      }
      const col = cat.color || dotColors[ci % dotColors.length];
      for (let k = 1; k <= (cat.count || 0); k++) {
        const cy = topPad + (maxY - k) * cellH + cellH / 2;
        svg += '<circle cx="' + cx + '" cy="' + cy + '" r="7.5" fill="' + col + '" fill-opacity="0.24" stroke="' + col + '" stroke-width="2.2"/>';
      }
      svg += '<text x="' + cx + '" y="' + (topPad + maxY * cellH + 19) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#0F172A">' + esc(cat.label) + '</text>';
    });
    svg += '</svg>';
    return '<div class="vis-box">' + svg + '</div>';
  }

  /* ---------- 25. 6단원: 무늬 모양 아이콘 & 1D/2D 무늬판 ---------- */
  function patternShapeSVG(shape, color) {
    const col = color || '#EC4899';
    let inner = '';
    switch (shape) {
      case 'circle':
        inner = '<circle cx="18" cy="18" r="12" fill="' + col + '" fill-opacity="0.28" stroke="' + col + '" stroke-width="2.6"/>';
        break;
      case 'triangle':
        inner = '<polygon points="18,5 31,29 5,29" fill="' + col + '" fill-opacity="0.28" stroke="' + col + '" stroke-width="2.6" stroke-linejoin="round"/>';
        break;
      case 'square':
        inner = '<rect x="6" y="6" width="24" height="24" rx="3" fill="' + col + '" fill-opacity="0.28" stroke="' + col + '" stroke-width="2.6"/>';
        break;
      case 'star':
        inner = '<polygon points="18,4 21.8,12.5 31,13.6 24.2,19.8 26,29 18,24.4 10,29 11.8,19.8 5,13.6 14.2,12.5" fill="' + col + '" fill-opacity="0.32" stroke="' + col + '" stroke-width="2.2" stroke-linejoin="round"/>';
        break;
      case 'diamond':
        inner = '<polygon points="18,4 31,18 18,32 5,18" fill="' + col + '" fill-opacity="0.28" stroke="' + col + '" stroke-width="2.6" stroke-linejoin="round"/>';
        break;
      default:
        inner = '<path d="M18 30 C8 22, 5 14, 11 9 C14.5 6.5, 18 10.5, 18 12.5 C18 10.5, 21.5 6.5, 25 9 C31 14, 28 22, 18 30 Z" fill="' + col + '" fill-opacity="0.32" stroke="' + col + '" stroke-width="2.2" stroke-linejoin="round"/>';
    }
    return '<svg class="pat-svg" viewBox="0 0 36 36" aria-hidden="true">' + inner + '</svg>';
  }

  function renderPatternStrip(v) {
    const items = v.items || [];
    return (
      '<div class="vis-pat-strip">' +
        items.map(function (it) {
          if (it.blank) {
            return '<span class="pat-tile is-blank">' + esc(it.mark || '?') + '</span>';
          }
          return '<span class="pat-tile">' + patternShapeSVG(it.shape, it.color) + '</span>';
        }).join('') +
      '</div>'
    );
  }

  function renderPatternGrid(v) {
    const grid = v.grid || [];
    return (
      '<table class="vis-pat-grid">' +
        grid.map(function (row) {
          return '<tr>' + row.map(function (cell) {
            if (cell && cell.blank) {
              return '<td class="is-blank">' + esc(cell.mark || '★') + '</td>';
            }
            return '<td>' + patternShapeSVG(cell.shape, cell.color) + '</td>';
          }).join('') + '</tr>';
        }).join('') +
      '</table>'
    );
  }

  /* ---------- 26. 6단원: 쌓기나무 단계별 증가 규칙 ---------- */
  function renderBlockSteps(v) {
    const steps = v.steps || [];
    const colors = [
      { top: '#FDE68A', side: '#F59E0B', front: '#FBBF24', stroke: '#B45309' },
      { top: '#A7F3D0', side: '#10B981', front: '#34D399', stroke: '#047857' },
      { top: '#BFDBFE', side: '#3B82F6', front: '#60A5FA', stroke: '#1D4ED8' },
      { top: '#FBCFE8', side: '#EC4899', front: '#F472B6', stroke: '#BE185D' }
    ];
    return (
      '<div class="vis-block-steps">' +
        steps.map(function (st, si) {
          const pal = colors[si % colors.length];
          const blocks = st.blocks || [];
          const maxC = Math.max(1, Math.max.apply(null, blocks.map(function (b) { return b[0] + 1; })));
          const maxR = Math.max(1, Math.max.apply(null, blocks.map(function (b) { return b[1] + 1; })));
          const sz = maxR >= 6 ? 13 : (maxR >= 5 ? 15 : 18);
          const dx = maxR >= 6 ? 4 : 6, dy = maxR >= 6 ? 4 : 5;
          const W = maxC * sz + dx + 12;
          const H = maxR * sz + dy + 12;
          let svg = '<svg class="blk-step-svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">';
          const sorted = blocks.slice().sort(function (a, b) {
            return a[1] !== b[1] ? a[1] - b[1] : a[0] - b[0];
          });
          sorted.forEach(function (b) {
            const x = 6 + b[0] * sz;
            const y = H - 6 - (b[1] + 1) * sz;
            svg += '<polygon points="' + x + ',' + y + ' ' + (x + dx) + ',' + (y - dy) + ' ' + (x + sz + dx) + ',' + (y - dy) + ' ' + (x + sz) + ',' + y + '" fill="' + pal.top + '" stroke="' + pal.stroke + '" stroke-width="1.2"/>';
            svg += '<polygon points="' + (x + sz) + ',' + y + ' ' + (x + sz + dx) + ',' + (y - dy) + ' ' + (x + sz + dx) + ',' + (y + sz - dy) + ' ' + (x + sz) + ',' + (y + sz) + '" fill="' + pal.side + '" stroke="' + pal.stroke + '" stroke-width="1.2"/>';
            svg += '<rect x="' + x + '" y="' + y + '" width="' + sz + '" height="' + sz + '" fill="' + pal.front + '" stroke="' + pal.stroke + '" stroke-width="1.2"/>';
          });
          svg += '</svg>';
          return '<div class="blk-step-card">' + svg + '<div class="blk-step-lbl">' + esc(st.label || '') + '</div></div>';
        }).join('') +
      '</div>'
    );
  }

  /* ---------- 27. 6단원: 덧셈표 / 곱셈표 (찢어진 표 포함) ---------- */
  function renderAddMulTable(v) {
    const op = v.op || '+';
    const cols = v.cols || [1, 2, 3, 4];
    const rows = v.rows || [1, 2, 3, 4];
    const hideList = v.hideList || [];
    const hideHeaders = !!v.hideHeaders;

    function findHide(ri, ci) {
      return hideList.find(function (h) { return h.r === ri && h.c === ci; });
    }

    let html = '<table class="vis-mul-table ' + (op === '+' ? 'is-add' : 'is-mul') + '">';
    if (!hideHeaders) {
      html += '<thead><tr><th class="mt-corner">' + esc(op) + '</th>';
      cols.forEach(function (c) { html += '<th>' + c + '</th>'; });
      html += '</tr></thead>';
    }
    html += '<tbody>';
    rows.forEach(function (r, ri) {
      html += '<tr>';
      if (!hideHeaders) html += '<th>' + r + '</th>';
      cols.forEach(function (c, ci) {
        const h = findHide(ri, ci);
        const val = op === '+' ? (r + c) : (r * c);
        if (h) {
          html += '<td class="mt-blank">' + esc(h.mark || '★') + '</td>';
        } else {
          html += '<td>' + val + '</td>';
        }
      });
      html += '</tr>';
    });
    html += '</tbody></table>';
    return html;
  }

  /* ---------- 28. 2-1 1단원: 세 자리 수 수 모형 (백·십·일) ---------- */
  function renderBase10_3D(v) {
    const h = Math.max(0, Math.min(12, v.h || 0));
    const t = Math.max(0, Math.min(20, v.t || 0));
    const o = Math.max(0, Math.min(20, v.o || 0));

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
      for (let i = 0; i < count; i++) items += fn();
      return (
        '<div class="b10-col ' + cls + '">' +
          '<div class="b10-col-head">' + label + '</div>' +
          '<div class="b10-col-items">' + (items || '<span class="b10-zero">없음</span>') + '</div>' +
        '</div>'
      );
    }
    return (
      '<div class="vis-b10-grid">' +
        col('h', '100 모형', h, flatSVG) +
        col('t', '10 모형', t, rodSVG) +
        col('o', '1 모형', o, oneSVG) +
      '</div>'
    );
  }

  /* ---------- 29. 2-1 1단원: 세 자리 수 자릿값 표 ---------- */
  function renderPlaceTable3D(v) {
    const rows = v.rows || [];
    return (
      '<table class="vis-place-table">' +
        '<thead><tr>' +
          '<th class="pt-h">백의 자리</th>' +
          '<th class="pt-t">십의 자리</th>' +
          '<th class="pt-o">일의 자리</th>' +
        '</tr></thead>' +
        '<tbody>' +
          rows.map(function (r) {
            return '<tr>' + r.digits.map(function (d) {
              const isBlank = d === '?' || d === '□';
              return '<td class="' + (isBlank ? 'pt-blank' : '') + '">' + (isBlank ? '<span class="inline-blank"></span>' : esc(d)) + '</td>';
            }).join('') + '</tr>';
          }).join('') +
        '</tbody>' +
      '</table>'
    );
  }

  /* ---------- 30. 2-1 2단원: 도형 판별 갤러리 ---------- */
  function shapeKindSVG(kind, color, showParts) {
    const c = color || '#6366F1';
    let body = '';
    if (kind === 'circle') {
      body = '<circle cx="40" cy="40" r="26" fill="' + c + '" fill-opacity="0.22" stroke="' + c + '" stroke-width="3"/>';
    } else if (kind === 'oval') {
      body = '<ellipse cx="40" cy="40" rx="31" ry="17" fill="' + c + '" fill-opacity="0.22" stroke="' + c + '" stroke-width="3"/>';
    } else if (kind === 'semicircle') {
      body = '<path d="M 14 50 A 26 26 0 0 1 66 50 Z" fill="' + c + '" fill-opacity="0.22" stroke="' + c + '" stroke-width="3" stroke-linejoin="round"/>';
    } else if (kind === 'open-circle') {
      body = '<path d="M 60 24 A 25 25 0 1 0 60 56" fill="none" stroke="' + c + '" stroke-width="3.2" stroke-linecap="round"/>';
    } else if (kind === 'triangle' || kind === 'triangle-tilt') {
      const pts = kind === 'triangle' ? [[40, 14], [66, 62], [14, 62]] : [[24, 16], [68, 34], [18, 64]];
      body = '<polygon points="' + pts.map(function (p) { return p.join(','); }).join(' ') + '" fill="' + c + '" fill-opacity="0.22" stroke="' + c + '" stroke-width="3" stroke-linejoin="round"/>';
      if (showParts) {
        pts.forEach(function (p) { body += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.5" fill="#EF4444" stroke="#FFFFFF" stroke-width="1.5"/>'; });
      }
    } else if (kind === 'open-tri') {
      body = '<polyline points="40,14 66,62 14,62 31,30" fill="none" stroke="' + c + '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>';
    } else if (kind === 'curved-tri') {
      body = '<path d="M 40 14 L 66 60 Q 40 72 14 60 Z" fill="' + c + '" fill-opacity="0.22" stroke="' + c + '" stroke-width="3" stroke-linejoin="round"/>';
    } else if (kind === 'quad' || kind === 'quad-tilt') {
      const pts = kind === 'quad' ? [[16, 20], [64, 18], [60, 62], [18, 58]] : [[24, 16], [64, 24], [54, 64], [14, 52]];
      body = '<polygon points="' + pts.map(function (p) { return p.join(','); }).join(' ') + '" fill="' + c + '" fill-opacity="0.22" stroke="' + c + '" stroke-width="3" stroke-linejoin="round"/>';
      if (showParts) {
        pts.forEach(function (p) { body += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.5" fill="#EF4444" stroke="#FFFFFF" stroke-width="1.5"/>'; });
      }
    } else if (kind === 'open-quad') {
      body = '<polyline points="18,22 62,22 62,60 18,60 18,36" fill="none" stroke="' + c + '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>';
    } else if (kind === 'curved-quad') {
      body = '<path d="M 18 22 L 62 22 L 62 56 Q 40 70 18 56 Z" fill="' + c + '" fill-opacity="0.22" stroke="' + c + '" stroke-width="3" stroke-linejoin="round"/>';
    } else if (kind === 'five-sides') {
      body = '<polygon points="40,12 66,32 56,64 24,64 14,32" fill="' + c + '" fill-opacity="0.22" stroke="' + c + '" stroke-width="2.8" stroke-linejoin="round"/>';
    } else if (kind === 'six-sides') {
      body = '<polygon points="40,12 64,26 64,54 40,68 16,54 16,26" fill="' + c + '" fill-opacity="0.22" stroke="' + c + '" stroke-width="2.8" stroke-linejoin="round"/>';
    } else if (kind === 'star-jagged') {
      body = '<polygon points="40,10 47,26 65,20 56,36 70,46 53,51 56,68 40,58 24,68 27,51 10,46 24,36 15,20 33,26" fill="' + c + '" fill-opacity="0.22" stroke="' + c + '" stroke-width="2.4" stroke-linejoin="round"/>';
    }
    return '<svg class="sg-svg" viewBox="0 0 80 80" aria-hidden="true">' + body + '</svg>';
  }

  function renderShapeGallery(v) {
    const items = v.items || [];
    return (
      '<div class="vis-shape-gallery">' +
        items.map(function (it) {
          return (
            '<div class="sg-card">' +
              (it.label ? '<span class="sg-lbl">' + esc(it.label) + '</span>' : '') +
              shapeKindSVG(it.kind, it.color, !!it.showParts) +
            '</div>'
          );
        }).join('') +
      '</div>'
    );
  }

  /* ---------- 31. 2-1 2단원: 칠교판 7조각 SVG ---------- */
  function renderTangram7(v) {
    const pieces = [
      { n: '①', pts: '8,8 168,8 88,88', col: '#34D399', tx: 88, ty: 38 },
      { n: '②', pts: '8,8 88,88 8,168', col: '#60A5FA', tx: 36, ty: 92 },
      { n: '③', pts: '168,8 168,88 128,48', col: '#F472B6', tx: 152, ty: 52 },
      { n: '④', pts: '88,88 128,48 168,88 128,128', col: '#FBBF24', tx: 128, ty: 92 },
      { n: '⑤', pts: '88,88 128,128 48,128', col: '#A78BFA', tx: 88, ty: 118 },
      { n: '⑥', pts: '168,88 168,168 88,168', col: '#FB923C', tx: 142, ty: 148 },
      { n: '⑦', pts: '8,168 48,128 128,128 88,168', col: '#2DD4BF', tx: 68, ty: 154 }
    ];
    const hl = v.highlight || [];
    let svg = '<svg class="vis-tangram-svg" viewBox="0 0 176 176" role="img" aria-label="칠교판 7조각">';
    pieces.forEach(function (p) {
      const isHl = hl.indexOf(p.n) !== -1;
      svg += '<polygon points="' + p.pts + '" fill="' + p.col + '" fill-opacity="' + (hl.length && !isHl ? '0.28' : '0.72') + '" stroke="' + (isHl ? '#0F172A' : '#334155') + '" stroke-width="' + (isHl ? '3' : '1.8') + '" stroke-linejoin="round"/>';
      svg += '<text x="' + p.tx + '" y="' + p.ty + '" text-anchor="middle" font-size="14" font-weight="900" fill="#0F172A">' + p.n + '</text>';
    });
    svg += '</svg>';
    return '<div class="vis-box vis-center">' + svg + '</div>';
  }

  /* ---------- 32. 2-1 2단원: 숨은 삼각형·사각형 복합 도형 ---------- */
  function renderHiddenShapes(v) {
    const pattern = v.pattern || 'tri-split-2';
    let svg = '<svg class="vis-hidden-svg" viewBox="0 0 220 130" role="img" aria-label="복합 도형">';
    if (pattern === 'tri-split-2') {
      svg += '<polygon points="110,12 196,114 24,114" fill="#EEF2FF" stroke="#4338CA" stroke-width="3" stroke-linejoin="round"/>';
      svg += '<line x1="110" y1="12" x2="110" y2="114" stroke="#4338CA" stroke-width="2.6"/>';
    } else if (pattern === 'tri-split-3') {
      svg += '<polygon points="110,12 200,114 20,114" fill="#EEF2FF" stroke="#4338CA" stroke-width="3" stroke-linejoin="round"/>';
      svg += '<line x1="110" y1="12" x2="80" y2="114" stroke="#4338CA" stroke-width="2.6"/>';
      svg += '<line x1="110" y1="12" x2="140" y2="114" stroke="#4338CA" stroke-width="2.6"/>';
    } else if (pattern === 'quad-row-2') {
      svg += '<rect x="30" y="24" width="160" height="82" fill="#ECFDF5" stroke="#047857" stroke-width="3"/>';
      svg += '<line x1="110" y1="24" x2="110" y2="106" stroke="#047857" stroke-width="2.6"/>';
    } else if (pattern === 'quad-row-3') {
      svg += '<rect x="20" y="28" width="180" height="74" fill="#ECFDF5" stroke="#047857" stroke-width="3"/>';
      svg += '<line x1="80" y1="28" x2="80" y2="102" stroke="#047857" stroke-width="2.6"/>';
      svg += '<line x1="140" y1="28" x2="140" y2="102" stroke="#047857" stroke-width="2.6"/>';
    } else if (pattern === 'quad-grid-2x2') {
      svg += '<rect x="50" y="14" width="120" height="102" fill="#FEF3C7" stroke="#B45309" stroke-width="3"/>';
      svg += '<line x1="110" y1="14" x2="110" y2="116" stroke="#B45309" stroke-width="2.6"/>';
      svg += '<line x1="50" y1="65" x2="170" y2="65" stroke="#B45309" stroke-width="2.6"/>';
    } else if (pattern === 'quad-diag') {
      svg += '<rect x="44" y="18" width="132" height="94" fill="#FCE7F3" stroke="#BE185D" stroke-width="3"/>';
      svg += '<line x1="44" y1="18" x2="176" y2="112" stroke="#BE185D" stroke-width="2.6"/>';
      svg += '<line x1="176" y1="18" x2="44" y2="112" stroke="#BE185D" stroke-width="2.6"/>';
    } else if (pattern === 'house-split') {
      svg += '<polygon points="90,14 146,56 34,56" fill="#FEE2E2" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>';
      svg += '<polygon points="34,56 146,56 146,114 34,114" fill="#DBEAFE" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>';
      svg += '<polygon points="146,68 186,68 186,114 146,114" fill="#DCFCE7" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>';
      svg += '<polygon points="146,36 186,68 146,68" fill="#FEF3C7" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>';
    } else if (pattern === 'boat-split') {
      svg += '<polygon points="104,14 104,70 50,70" fill="#DBEAFE" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>';
      svg += '<polygon points="114,26 154,70 114,70" fill="#FEF3C7" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>';
      svg += '<polygon points="36,78 164,78 148,112 52,112" fill="#DCFCE7" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>';
      svg += '<polygon points="164,78 192,78 164,104" fill="#FCE7F3" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>';
    } else if (pattern === 'rocket-split') {
      svg += '<polygon points="110,12 138,44 82,44" fill="#FEE2E2" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>';
      svg += '<polygon points="82,44 138,44 138,76 82,76" fill="#DBEAFE" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>';
      svg += '<polygon points="82,76 138,76 138,112 82,112" fill="#DCFCE7" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>';
      svg += '<polygon points="82,76 82,112 50,112" fill="#FEF3C7" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>';
      svg += '<polygon points="138,76 170,112 138,112" fill="#FEF3C7" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>';
    }
    svg += '</svg>';
    return '<div class="vis-box vis-center">' + svg + '</div>';
  }

  /* ---------- 33. 2-1 2단원: 3D 쌓기나무 (동적 viewBox · redAt 지원) ---------- */
  function renderCubeStackPos(v) {
    const grid = v.grid || [[2, 1], [1, 1]];
    const rows = grid.length;
    const cols = (grid[0] && grid[0].length) || 1;
    const colors = v.colorGrid || null;
    const redPal = { top: '#FECACA', right: '#EF4444', left: '#F87171', stroke: '#991B1B' };
    const redList = [];
    if (Array.isArray(v.redAt) && v.redAt.length) {
      if (Array.isArray(v.redAt[0])) {
        v.redAt.forEach(function (it) { redList.push([it[0], it[1], it[2] != null ? it[2] : 0]); });
      } else {
        redList.push([v.redAt[0], v.redAt[1], v.redAt[2] != null ? v.redAt[2] : 0]);
      }
    }
    function isRedCube(r, c, z) {
      for (let i = 0; i < redList.length; i++) {
        if (redList[i][0] === r && redList[i][1] === c && redList[i][2] === z) return true;
      }
      return false;
    }

    const ux = 26, uy = 13, vx = -22, vy = 13, hz = 22;
    function rawPt(c, r, z) {
      return [c * ux + r * vx, c * uy + r * vy - z * hz];
    }

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const h = (grid[r] && grid[r][c]) || 0;
        const maxZ = Math.max(0, h);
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
    }
    if (!Number.isFinite(minX)) { minX = 0; maxX = 80; minY = -20; maxY = 40; }

    const padL = 24;
    const padR = v.showDir ? 74 : 24;
    const padT = 20;
    const padB = v.showDir ? 34 : 20;
    const contentW = maxX - minX;
    const contentH = maxY - minY;
    const W = Math.max(220, Math.round(contentW + padL + padR));
    const H = Math.max(136, Math.round(contentH + padT + padB));
    const offX = padL + (W - padL - padR - contentW) / 2 - minX;
    const offY = padT + (H - padT - padB - contentH) / 2 - minY;

    function pt(c, r, z) {
      return [offX + c * ux + r * vx, offY + c * uy + r * vy - z * hz];
    }

    let svg = '<svg class="vis-cube3d-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="쌓기나무 모양">';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const h = (grid[r] && grid[r][c]) || 0;
        const customCol = colors && colors[r] && colors[r][c];
        const basePal = customCol || { top: '#BFDBFE', right: '#3B82F6', left: '#60A5FA', stroke: '#1E3A8A' };
        for (let z = 0; z < h; z++) {
          const pal = isRedCube(r, c, z) ? redPal : basePal;
          const p000 = pt(c, r, z), p100 = pt(c + 1, r, z), p110 = pt(c + 1, r + 1, z), p010 = pt(c, r + 1, z);
          const p001 = pt(c, r, z + 1), p101 = pt(c + 1, r, z + 1), p111 = pt(c + 1, r + 1, z + 1), p011 = pt(c, r + 1, z + 1);
          const fmt = function (arr) { return arr.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); };
          svg += '<polygon points="' + fmt([p001, p101, p111, p011]) + '" fill="' + pal.top + '" stroke="' + pal.stroke + '" stroke-width="1.5" stroke-linejoin="round"/>';
          svg += '<polygon points="' + fmt([p011, p111, p110, p010]) + '" fill="' + pal.left + '" stroke="' + pal.stroke + '" stroke-width="1.5" stroke-linejoin="round"/>';
          svg += '<polygon points="' + fmt([p101, p111, p110, p100]) + '" fill="' + pal.right + '" stroke="' + pal.stroke + '" stroke-width="1.5" stroke-linejoin="round"/>';
        }
      }
    }
    if (v.showDir) {
      const frontX = Math.max(36, Math.min(W - 44, offX + (minX + maxX) / 2 - 12));
      const frontY = Math.min(H - 8, offY + maxY + 20);
      const rightX = Math.min(W - 34, offX + maxX + 36);
      const rightY = Math.max(24, Math.min(H - 20, offY + maxY - 4));
      svg += '<text x="' + frontX.toFixed(1) + '" y="' + frontY.toFixed(1) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="#DC2626">▲ 앞</text>';
      svg += '<text x="' + rightX.toFixed(1) + '" y="' + rightY.toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#475569">오른쪽 ▶</text>';
    }
    svg += '</svg>';
    return '<div class="vis-box vis-center">' + svg + '</div>';
  }

  /* ---------- 34. 2-1 3단원: 띠 그림 (전체-부분 관계 · □ 구하기) ---------- */
  function renderTapePartWhole(v) {
    const W = 440, H = 92;
    const x1 = 26, xMid = 228, x2 = 414;
    let svg = '<svg class="vis-svg vis-tape" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="띠 그림">';
    const midAll = (x1 + x2) / 2;
    svg += '<path d="M ' + x1 + ' 32 Q ' + x1 + ' 24 ' + (x1 + 10) + ' 24 L ' + (midAll - 6) + ' 24 L ' + midAll + ' 18 L ' + (midAll + 6) + ' 24 L ' + (x2 - 10) + ' 24 Q ' + x2 + ' 24 ' + x2 + ' 32" fill="none" stroke="#1E293B" stroke-width="1.8"/>';
    svg += '<text x="' + midAll + '" y="14" text-anchor="middle" font-size="13" font-weight="900" fill="#0F172A">' + esc(v.wholeLabel || '전체') + '</text>';
    svg += '<rect x="' + x1 + '" y="40" width="' + (xMid - x1) + '" height="34" rx="5" fill="#FBCFE8" stroke="#BE185D" stroke-width="2"/>';
    svg += '<text x="' + ((x1 + xMid) / 2) + '" y="62" text-anchor="middle" font-size="14" font-weight="900" fill="#831843">' + esc(v.partA || '') + '</text>';
    svg += '<rect x="' + xMid + '" y="40" width="' + (x2 - xMid) + '" height="34" rx="5" fill="#BFDBFE" stroke="#1D4ED8" stroke-width="2"/>';
    svg += '<text x="' + ((xMid + x2) / 2) + '" y="62" text-anchor="middle" font-size="14" font-weight="900" fill="#1E3A8A">' + esc(v.partB || '') + '</text>';
    svg += '</svg>';
    return '<div class="vis-box">' + svg + '</div>';
  }

  /* ---------- 35. 2-1 4단원: 여러 단위(클립·지우개)로 길이 재기 ---------- */
  function renderClipMeasure(v) {
    const count = Math.max(2, Math.min(10, v.count || 5));
    const unitName = v.unitName || '클립';
    const objLabel = v.objLabel || '연필';
    const W = 460, H = 92;
    const padX = 28;
    const totalW = W - padX * 2;
    const stepW = totalW / count;
    let svg = '<svg class="vis-svg vis-clipm" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="여러 단위로 길이 재기">';
    svg += '<rect x="' + padX + '" y="12" width="' + totalW + '" height="24" rx="5" fill="#FB923C" stroke="#C2410C" stroke-width="2"/>';
    svg += '<text x="' + (W / 2) + '" y="28.5" text-anchor="middle" font-size="12.5" font-weight="900" fill="#FFFFFF">' + esc(objLabel) + '</text>';
    for (let i = 0; i < count; i++) {
      const x = padX + i * stepW;
      if (unitName === '클립') {
        svg += '<rect x="' + (x + 2).toFixed(1) + '" y="48" width="' + (stepW - 4).toFixed(1) + '" height="20" rx="10" fill="#E0F2FE" stroke="#0284C7" stroke-width="2"/>';
        svg += '<rect x="' + (x + 9).toFixed(1) + '" y="53" width="' + Math.max(8, stepW - 18).toFixed(1) + '" height="10" rx="5" fill="none" stroke="#0284C7" stroke-width="1.4"/>';
      } else {
        svg += '<rect x="' + (x + 2).toFixed(1) + '" y="48" width="' + (stepW - 4).toFixed(1) + '" height="22" rx="4" fill="#FEF08A" stroke="#CA8A04" stroke-width="1.8"/>';
        svg += '<text x="' + (x + stepW / 2).toFixed(1) + '" y="62.5" text-anchor="middle" font-size="10" font-weight="900" fill="#854D0E">' + esc(unitName) + '</text>';
      }
    }
    svg += '<text x="' + (W / 2) + '" y="86" text-anchor="middle" font-size="11.5" font-weight="900" fill="#475569">단위: ' + esc(unitName) + (v.unitCm ? ' (1개 = ' + v.unitCm + ' cm)' : '') + '</text>';
    svg += '</svg>';
    return '<div class="vis-box">' + svg + '</div>';
  }

  /* ---------- 36. 2-1 5단원: 분류하기 도형·카드 모음판 ---------- */
  function renderClassifyBoard(v) {
    const items = v.items || [];
    const boxSVG = '<svg class="vo-title-ico" viewBox="0 0 16 16" fill="none" stroke="#1E293B" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 5.5 L2 13 Q2 14 3 14 L13 14 Q14 14 14 13 L14 5.5 Z" fill="#DBEAFE"/><path d="M3 5.5 L4 3 L7.5 3 L8.5 5.5" fill="#FEF3C7"/><path d="M8.5 5.5 L9.5 3.5 L12.5 3.5 L13.2 5.5" fill="#DCFCE7"/></svg>';
    return (
      '<div class="vis-classify-box">' +
        (v.title ? '<div class="vis-survey-title">' + boxSVG + esc(v.title) + '</div>' : '') +
        '<div class="vis-classify-grid">' +
          items.map(function (it) {
            const szCls = it.size === 'sm' ? ' is-sm' : '';
            return '<span class="cls-card' + szCls + '">' + patternShapeSVG(it.shape, it.color) + '</span>';
          }).join('') +
        '</div>' +
      '</div>'
    );
  }

  /* ---------- 37. 3학년 세로셈 과정 빈칸 (덧·뺄·곱 1자리씩 / 2행 부분곱) ---------- */
  function renderStepBoxHTML(stepIdx, step, compact, st, extraCls) {
    const cls = ['vs-box'];
    if (extraCls) cls.push(extraCls);
    if (compact) {
      cls.push('is-print');
      if (st && st.solved) {
        cls.push('is-solved');
        const val = step.display != null ? step.display : step.expected;
        return '<span class="' + cls.join(' ') + '">' + esc(val) + '</span>';
      }
      return '<span class="' + cls.join(' ') + '"></span>';
    }
    const filled = (st && st.filled) ? st.filled : {};
    const solved = !!(st && st.solved);
    const activeStep = (st && st.activeStep != null) ? Number(st.activeStep) : 0;
    const wrongStep = (st && st.wrongStep != null) ? Number(st.wrongStep) : -1;
    const typed = (st && st.typed != null) ? String(st.typed) : '';

    if (solved || filled[stepIdx] != null) {
      cls.push('is-done');
      const val = filled[stepIdx] != null ? filled[stepIdx] : (step.display != null ? step.display : step.expected);
      return '<span class="' + cls.join(' ') + '">' + esc(val) + '</span>';
    }
    if (stepIdx === activeStep) {
      cls.push('is-active');
      if (typed) cls.push('is-filled');
      if (wrongStep === stepIdx) cls.push('is-wrong');
      return '<span class="' + cls.join(' ') + '">' + esc(typed || '?') + '</span>';
    }
    cls.push('is-pending');
    return '<span class="' + cls.join(' ') + '"></span>';
  }

  function renderVerticalSteps(v) {
    const spec = v && v.spec;
    if (!spec) return '';
    const compact = !!v.compact;
    const st = v.stepState || null;
    const cols = Math.max(2, Number(spec.cols) || 3);
    const aStr = String(spec.a);
    const bStr = String(spec.b);
    const aPad = cols - aStr.length;
    const bPad = cols - bStr.length;

    let html = '<div class="vis-vsteps' + (compact ? ' is-compact' : '') + (spec.mode === 'mul-2row' ? ' is-mul2' : '') + '" style="--vs-cols:' + cols + ';">';
    let curRow = 1;

    if (spec.mode === 'digit') {
      const filled = (st && st.filled) ? st.filled : {};
      const solved = !!(st && st.solved);
      // 받아올림 / 받아내림 보조 표시 (해당 자리 완료 시 다음 자리에만 노출)
      if (!compact) {
        const carryAt = {};
        const borrowAt = {};
        (spec.steps || []).forEach(function (step, i) {
          if (solved || filled[i] != null) {
            const targetCol = step.col - 1;
            if (targetCol >= 0) {
              if (step.carryOut > 0) carryAt[targetCol] = step.carryOut;
              if (step.borrowOut > 0) borrowAt[targetCol] = true;
            }
          }
        });
        const hasMark = Object.keys(carryAt).length > 0 || Object.keys(borrowAt).length > 0;
        if (hasMark) {
          for (let c = 0; c < cols; c++) {
            const gc = c + 2;
            if (carryAt[c]) {
              html += '<span class="vs-cell vs-carry-row" style="grid-row:' + curRow + ';grid-column:' + gc + ';"><span class="vs-carry-tag is-carry">+' + carryAt[c] + '</span></span>';
            } else if (borrowAt[c]) {
              html += '<span class="vs-cell vs-carry-row" style="grid-row:' + curRow + ';grid-column:' + gc + ';"><span class="vs-carry-tag is-borrow">−1</span></span>';
            }
          }
          curRow++;
        }
      }

      // 첫째 수
      for (let c = 0; c < cols; c++) {
        const ch = c >= aPad ? aStr[c - aPad] : '';
        if (ch !== '') {
          html += '<span class="vs-cell vs-digit" style="grid-row:' + curRow + ';grid-column:' + (c + 2) + ';">' + esc(ch) + '</span>';
        }
      }
      curRow++;

      // 연산자 + 둘째 수
      html += '<span class="vs-cell vs-op is-sym" style="grid-row:' + curRow + ';grid-column:1;">' + esc(spec.op || '+') + '</span>';
      for (let c = 0; c < cols; c++) {
        const ch = c >= bPad ? bStr[c - bPad] : '';
        if (ch !== '') {
          html += '<span class="vs-cell vs-digit" style="grid-row:' + curRow + ';grid-column:' + (c + 2) + ';">' + esc(ch) + '</span>';
        }
      }
      curRow++;

      // 가로줄
      html += '<div class="vs-bar" style="grid-row:' + curRow + ';grid-column:1 / -1;"></div>';
      curRow++;

      // 정답 자리별 빈칸
      (spec.steps || []).forEach(function (step, i) {
        html += '<span class="vs-cell vs-ans-cell" style="grid-row:' + curRow + ';grid-column:' + (step.col + 2) + ';">' +
          renderStepBoxHTML(i, step, compact, st, 'is-digit') + '</span>';
      });
    } else {
      // mul-2row (두 자리 × 두 자리 부분곱)
      const p1 = spec.steps[0];
      const p2 = spec.steps[1];
      const sum = spec.steps[2];

      for (let c = 0; c < cols; c++) {
        const ch = c >= aPad ? aStr[c - aPad] : '';
        if (ch !== '') {
          html += '<span class="vs-cell vs-digit" style="grid-row:1;grid-column:' + (c + 2) + ';">' + esc(ch) + '</span>';
        }
      }
      html += '<span class="vs-cell vs-op is-sym" style="grid-row:2;grid-column:1;">×</span>';
      for (let c = 0; c < cols; c++) {
        const ch = c >= bPad ? bStr[c - bPad] : '';
        if (ch !== '') {
          html += '<span class="vs-cell vs-digit" style="grid-row:2;grid-column:' + (c + 2) + ';">' + esc(ch) + '</span>';
        }
      }
      html += '<div class="vs-bar" style="grid-row:3;grid-column:1 / -1;"></div>';

      // 부분곱 1 (일의 자리 곱)
      const p1Span = Math.min(cols, Math.max(2, Number(p1.len) || 2));
      const p1Start = cols + 2 - p1Span;
      html += '<div class="vs-span-row" style="grid-row:4;grid-column:' + p1Start + ' / span ' + p1Span + ';">' +
        renderStepBoxHTML(0, p1, compact, st, 'is-wide') + '</div>';

      // 부분곱 2 (십의 자리 곱, 오른쪽 한 칸 밀림)
      const p2Span = Math.min(cols - 1, Math.max(2, Number(p2.len) || 2));
      const p2Start = cols + 1 - p2Span;
      html += '<div class="vs-span-row" style="grid-row:5;grid-column:' + p2Start + ' / span ' + p2Span + ';">' +
        renderStepBoxHTML(1, p2, compact, st, 'is-wide') + '</div>';
      html += '<span class="vs-cell vs-ghost-zero" style="grid-row:5;grid-column:' + (cols + 1) + ';">' + (compact ? '' : '0') + '</span>';

      html += '<div class="vs-bar" style="grid-row:6;grid-column:1 / -1;"></div>';

      // 합계
      const sSpan = Math.min(cols, Math.max(2, Number(sum.len) || 3));
      const sStart = cols + 2 - sSpan;
      html += '<div class="vs-span-row" style="grid-row:7;grid-column:' + sStart + ' / span ' + sSpan + ';">' +
        renderStepBoxHTML(2, sum, compact, st, 'is-wide is-total') + '</div>';
    }

    html += '</div>';
    return html;
  }

  /* ---------- 38. 3학년 세로 나눗셈 과정 빈칸 ---------- */
  function renderLongDivision(v) {
    const spec = v && v.spec;
    if (!spec) return '';
    const compact = !!v.compact;
    const showBoxes = v.showBoxes !== false;
    const st = v.stepState || null;
    const digits = spec.digits || [];
    const n = Math.max(2, digits.length);
    const qCols = spec.quotientCols || [];
    const steps = spec.steps || [];
    const rows = spec.rows || [];

    if (compact && !showBoxes) {
      let cleanHtml = '<div class="vis-ldiv is-compact is-no-boxes" style="--ld-cols:' + n + ';">';
      cleanHtml += '<span class="ld-cell ld-q-space" style="grid-row:1;grid-column:1 / -1;"></span>';
      cleanHtml += '<span class="ld-cell ld-divisor-cell" style="grid-row:2;grid-column:1;"><span class="ld-div-num">' + esc(spec.divisor) + '</span><span class="ld-curve">)</span></span>';
      for (let c = 0; c < n; c++) {
        cleanHtml += '<span class="ld-cell ld-dividend-cell" style="grid-row:2;grid-column:' + (c + 2) + ';">' + esc(digits[c]) + '</span>';
      }
      cleanHtml += '</div>';
      return cleanHtml;
    }

    let html = '<div class="vis-ldiv' + (compact ? ' is-compact' : '') + '" style="--ld-cols:' + n + ';">';

    // 1행: 몫 (명시적 grid-row/grid-column 배치)
    html += '<span class="ld-cell ld-div-spacer" style="grid-row:1;grid-column:1;"></span>';
    for (let c = 0; c < n; c++) {
      const sIdx = qCols[c];
      if (sIdx != null && steps[sIdx]) {
        html += '<span class="ld-cell ld-q-cell" style="grid-row:1;grid-column:' + (c + 2) + ';">' +
          renderStepBoxHTML(sIdx, steps[sIdx], compact, st, 'is-ld-q') + '</span>';
      }
    }

    // 2행: 나누는 수 ) 피제수
    html += '<span class="ld-cell ld-divisor-cell" style="grid-row:2;grid-column:1;"><span class="ld-div-num">' + esc(spec.divisor) + '</span><span class="ld-curve">)</span></span>';
    for (let c = 0; c < n; c++) {
      html += '<span class="ld-cell ld-dividend-cell" style="grid-row:2;grid-column:' + (c + 2) + ';">' + esc(digits[c]) + '</span>';
    }

    // 과정 행 (곱한 수 / 가로줄 / 빼고 내린 수 / 나머지) — 명시적 grid-row + 보정된 열 좌표
    let curRow = 3;
    rows.forEach(function (row) {
      if (row.kind === 'bar') {
        const start = Number(row.startCol) + 2;
        const end = Number(row.endCol) + 3;
        html += '<div class="ld-bar" style="grid-row:' + curRow + ';grid-column:' + start + ' / ' + end + ';"></div>';
        curRow++;
      } else if (row.stepIdx != null && steps[row.stepIdx]) {
        const span = Math.max(1, Number(row.span) || 1);
        const start = Number(row.endCol) - span + 3;
        const kindCls = row.kind === 'rem' ? 'is-ld-rem' : (row.kind === 'bring' ? 'is-ld-bring' : 'is-ld-prod');
        html += '<div class="ld-span-row ' + kindCls + '" style="grid-row:' + curRow + ';grid-column:' + start + ' / span ' + span + ';">' +
          renderStepBoxHTML(row.stepIdx, steps[row.stepIdx], compact, st, span > 1 ? 'is-ld-wide' : 'is-ld-single') +
        '</div>';
        curRow++;
      }
    });

    html += '</div>';
    return html;
  }

  /* ---------- 39. 일일수학 스타일 2행 분할 사각형 표 (수 가르기 공용) ---------- */
  function renderNumberBondBox(v) {
    const compact = !!v.compact;
    const solved = !!v.solved;
    const whole = v.whole != null ? v.whole : '';
    const isLeftBlank = v.blankSide === 'left' || v.left == null || v.left === '?' || v.left === '□' || v.left === '';
    const isRightBlank = !isLeftBlank && (v.blankSide === 'right' || v.right == null || v.right === '?' || v.right === '□' || v.right === '');

    function cellHTML(val, isBlank) {
      if (isBlank) {
        if (solved && v.answer != null) {
          return '<td class="nb-part is-blank is-solved">' + esc(v.answer) + '</td>';
        }
        return '<td class="nb-part is-blank">' + (compact ? '' : '?') + '</td>';
      }
      return '<td class="nb-part">' + esc(val) + '</td>';
    }

    return (
      '<table class="vis-nb-box' + (compact ? ' is-compact' : '') + '" role="img" aria-label="수 가르기 표">' +
        '<tbody>' +
          '<tr class="nb-top-row"><td colspan="2" class="nb-whole">' + esc(whole) + '</td></tr>' +
          '<tr class="nb-bot-row">' +
            cellHTML(v.left, isLeftBlank) +
            cellHTML(v.right, isRightBlank) +
          '</tr>' +
        '</tbody>' +
      '</table>'
    );
  }

  /* ---------- 40. 덧셈↔뺄셈 관계 변환 카드 (1식 → 2식 공용) ---------- */
  function renderRelPair(v) {
    const compact = !!v.compact;
    const solved = !!v.solved;
    const baseText = v.baseText != null
      ? String(v.baseText)
      : (v.base ? (v.base.a + ' ' + v.base.op + ' ' + v.base.b + ' = ' + v.base.res) : '');
    const targets = Array.isArray(v.targets) ? v.targets : [];

    const rowsHTML = targets.map(function (t, idx) {
      const tag = t.tag || (idx === 0 ? '①' : '②');
      const lhs = t.lhs != null ? String(t.lhs) : (t.a + ' ' + t.op + ' ' + t.b + ' =');
      const blankHTML = (solved && t.answer != null)
        ? '<span class="rp-blank is-solved">' + esc(t.answer) + '</span>'
        : '<span class="rp-blank">' + (compact ? '' : '?') + '</span>';
      return (
        '<div class="rp-target-row">' +
          '<span class="rp-tag">' + esc(tag) + '</span>' +
          '<span class="rp-eq">' + esc(lhs) + '</span>' +
          blankHTML +
        '</div>'
      );
    }).join('');

    return (
      '<div class="vis-rel-pair' + (compact ? ' is-compact' : '') + '" role="img" aria-label="덧셈과 뺄셈의 관계">' +
        '<div class="rp-base">' + esc(baseText) + '</div>' +
        '<span class="rp-arrow" aria-hidden="true">→</span>' +
        '<div class="rp-targets">' + rowsHTML + '</div>' +
      '</div>'
    );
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
  registry['vertical-steps'] = renderVerticalSteps;
  registry['long-division'] = renderLongDivision;
  registry['mul-table-grid'] = renderMulTableGrid;
  registry['compare-box'] = renderCompareBox;
  registry['interval-line'] = renderIntervalLine;
  registry['info-table'] = renderInfoTable;
  registry['clue-box'] = renderClueBox;
  registry['formula-card'] = renderFormulaCard;
  registry['ruler-measure'] = renderRulerMeasure;
  registry['tape-overlap'] = renderTapeOverlap;
  registry['unit-vcalc'] = renderUnitVCalc;
  registry['analog-clock'] = renderAnalogClock;
  registry['digital-clock'] = renderDigitalClock;
  registry['time-line'] = renderTimeLine;
  registry['mini-calendar'] = renderMiniCalendar;
  registry['survey-cards'] = renderSurveyCards;
  registry['data-table'] = renderDataTable;
  registry['dot-graph'] = renderDotGraph;
  registry['pattern-strip'] = renderPatternStrip;
  registry['pattern-grid'] = renderPatternGrid;
  registry['block-steps'] = renderBlockSteps;
  registry['add-mul-table'] = renderAddMulTable;
  registry['base10-3digit'] = renderBase10_3D;
  registry['place-table-3d'] = renderPlaceTable3D;
  registry['shape-gallery'] = renderShapeGallery;
  registry['tangram-7'] = renderTangram7;
  registry['hidden-shapes'] = renderHiddenShapes;
  registry['cube-stack-pos'] = renderCubeStackPos;
  registry['tape-part-whole'] = renderTapePartWhole;
  registry['clip-measure'] = renderClipMeasure;
  registry['classify-board'] = renderClassifyBoard;
  registry['number-bond-box'] = renderNumberBondBox;
  registry['rel-pair'] = renderRelPair;

  MathBank.visuals = {
    register: function (type, fn) {
      registry[type] = fn;
    },
    render: function (visual) {
      if (!visual || !visual.type) return '';
      const fn = registry[visual.type];
      if (!fn) return '';
      return fn(visual);
    },
    computeVerticalMarks: computeVerticalMarks
  };
})(window);
