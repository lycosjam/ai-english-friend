/* =========================================================
   js/visuals-g1.js · 초등 1학년 전용 SVG 도판 (개수 세기·10칸 틀·묶음과 낱개·모으기/가르기·
   입체/평면 모양·길이/무게/넓이/들이 비교·수 배열표·순서 줄·규칙 그림)
   ※ 순수 SVG/HTML 문자열 · 인앱/A4 인쇄 공용 · MathBank.visuals.register 로 등록
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---------------------------------------------------------
     0. 색 보정 · 공통 유틸
     --------------------------------------------------------- */
  function hexToRgb(hex) {
    let h = String(hex || '#888888').replace('#', '');
    if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
    const n = parseInt(h, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }
  function shade(hex, amt) { // amt: -1(검정) ~ +1(흰색)
    const c = hexToRgb(hex);
    function ch(v) {
      const t = amt >= 0 ? 255 : 0;
      const p = Math.abs(amt);
      return Math.max(0, Math.min(255, Math.round(v + (t - v) * p)));
    }
    return 'rgb(' + ch(c.r) + ',' + ch(c.g) + ',' + ch(c.b) + ')';
  }
  function num(n) { return Math.round(n * 10) / 10; }

  /* ---------------------------------------------------------
     1. 아이콘 (viewBox 24×24)
     --------------------------------------------------------- */
  const ICON_KINDS = ['apple', 'strawberry', 'carrot', 'cookie', 'candy', 'star', 'heart', 'ball', 'block', 'balloon', 'crayon', 'pencil', 'cup', 'duck', 'bird', 'fish', 'bear', 'cat', 'dog', 'rabbit', 'butterfly', 'flower', 'car'];
  const ICON_KO = {
    apple: '사과', strawberry: '딸기', carrot: '당근', cookie: '쿠키', candy: '사탕', star: '별', heart: '하트', ball: '공',
    block: '블록', balloon: '풍선', crayon: '크레파스', pencil: '연필', cup: '컵', duck: '오리', bird: '새', fish: '물고기',
    bear: '곰', cat: '고양이', dog: '강아지', rabbit: '토끼', butterfly: '나비', flower: '꽃', car: '자동차'
  };

  function iconInner(kind, color) {
    const c = color || null;
    switch (kind) {
      case 'apple':
        return '<circle cx="12" cy="14" r="7.5" fill="' + (c || '#F87171') + '" stroke="#B91C1C" stroke-width="1.6"/><path d="M12 6.5 C12 4,14.5 2.5,16 3" fill="none" stroke="#15803D" stroke-width="2" stroke-linecap="round"/><ellipse cx="14.5" cy="5.5" rx="2.5" ry="1.3" fill="#4ADE80"/>';
      case 'strawberry':
        return '<path d="M12 21 C5 16,4 10,6 8 C8 6,16 6,18 8 C20 10,19 16,12 21Z" fill="#EF4444" stroke="#991B1B" stroke-width="1.5" stroke-linejoin="round"/><path d="M7.5 7 L12 4 L16.5 7 L12 8.2Z" fill="#22C55E" stroke="#15803D" stroke-width="1.2" stroke-linejoin="round"/><circle cx="9.5" cy="11.5" r=".8" fill="#FEF08A"/><circle cx="14.5" cy="11.5" r=".8" fill="#FEF08A"/><circle cx="12" cy="14.5" r=".8" fill="#FEF08A"/><circle cx="10" cy="16" r=".8" fill="#FEF08A"/><circle cx="14" cy="16" r=".8" fill="#FEF08A"/>';
      case 'carrot':
        return '<path d="M6 8 Q17 5 20 9 Q20 11 8 21 Q5 22 4 20 Q4 16 6 8Z" fill="#FB923C" stroke="#C2410C" stroke-width="1.5" stroke-linejoin="round"/><path d="M17 7 L19 3 M19 8 L23 6 M15 6 L15 2" stroke="#16A34A" stroke-width="2" stroke-linecap="round"/><path d="M10 11 L12 12 M8 15 L10 16" stroke="#C2410C" stroke-width="1.1" stroke-linecap="round"/>';
      case 'cookie':
        return '<circle cx="12" cy="12" r="9" fill="#FCD34D" stroke="#B45309" stroke-width="1.6"/><circle cx="9" cy="9" r="1.3" fill="#78350F"/><circle cx="14.5" cy="10.5" r="1.3" fill="#78350F"/><circle cx="10.5" cy="15" r="1.3" fill="#78350F"/><circle cx="15.5" cy="15.5" r="1.1" fill="#78350F"/>';
      case 'candy':
        return '<polygon points="3,9 7,12 3,15" fill="#F472B6" stroke="#BE185D" stroke-width="1.3"/><polygon points="21,9 17,12 21,15" fill="#F472B6" stroke="#BE185D" stroke-width="1.3"/><circle cx="12" cy="12" r="5.8" fill="#FBCFE8" stroke="#BE185D" stroke-width="1.6"/><path d="M9.5 10 Q12 8.5 14.5 10" fill="none" stroke="#DB2777" stroke-width="1.4"/>';
      case 'star':
        return '<polygon points="12,2.5 14.9,8.4 21.4,9.3 16.7,13.9 17.8,20.4 12,17.3 6.2,20.4 7.3,13.9 2.6,9.3 9.1,8.4" fill="' + (c || '#FACC15') + '" stroke="#B45309" stroke-width="1.6" stroke-linejoin="round"/>';
      case 'heart':
        return '<path d="M12 20.5 C4 14.5,3 9,6.5 6.5 C9 4.8,11.5 6.2,12 8 C12.5 6.2,15 4.8,17.5 6.5 C21 9,20 14.5,12 20.5Z" fill="' + (c || '#F43F5E') + '" stroke="#9F1239" stroke-width="1.6" stroke-linejoin="round"/>';
      case 'ball':
        return '<circle cx="12" cy="12" r="8.5" fill="' + (c || '#60A5FA') + '" stroke="#1D4ED8" stroke-width="1.6"/><path d="M5 9 Q12 14 19 9" fill="none" stroke="#FFFFFF" stroke-width="1.8"/><path d="M5 15 Q12 10 19 15" fill="none" stroke="#FFFFFF" stroke-width="1.8"/>';
      case 'block': {
        const bc = c || '#A78BFA';
        return '<polygon points="4,8 12,4 20,8 12,12" fill="' + shade(bc, 0.35) + '" stroke="' + shade(bc, -0.45) + '" stroke-width="1.3" stroke-linejoin="round"/><polygon points="4,8 12,12 12,21 4,17" fill="' + bc + '" stroke="' + shade(bc, -0.45) + '" stroke-width="1.3" stroke-linejoin="round"/><polygon points="20,8 12,12 12,21 20,17" fill="' + shade(bc, -0.2) + '" stroke="' + shade(bc, -0.45) + '" stroke-width="1.3" stroke-linejoin="round"/>';
      }
      case 'balloon': {
        const bc = c || '#EF4444';
        return '<ellipse cx="12" cy="9.5" rx="6.5" ry="7.5" fill="' + bc + '" stroke="' + shade(bc, -0.45) + '" stroke-width="1.5"/><polygon points="12,17 10.5,19 13.5,19" fill="' + bc + '" stroke="' + shade(bc, -0.45) + '" stroke-width="1"/><path d="M12 19 Q10 21 12 23" fill="none" stroke="#64748B" stroke-width="1.2"/><ellipse cx="9.5" cy="6.5" rx="1.6" ry="2.2" fill="#FFFFFF" fill-opacity=".55"/>';
      }
      case 'crayon': {
        const bc = c || '#3B82F6';
        return '<g transform="rotate(-35 12 12)"><rect x="3" y="8.5" width="14" height="7" rx="1" fill="' + bc + '" stroke="' + shade(bc, -0.45) + '" stroke-width="1.3"/><polygon points="17,8.5 22,12 17,15.5" fill="' + shade(bc, 0.3) + '" stroke="' + shade(bc, -0.45) + '" stroke-width="1.3" stroke-linejoin="round"/><rect x="6" y="8.5" width="2.5" height="7" fill="#FFFFFF" fill-opacity=".55"/></g>';
      }
      case 'pencil':
        return '<g transform="rotate(-40 12 12)"><rect x="2" y="9" width="3" height="6" rx="1" fill="#F9A8D4" stroke="#9D174D" stroke-width="1.2"/><rect x="5" y="9" width="12" height="6" fill="#FACC15" stroke="#B45309" stroke-width="1.2"/><polygon points="17,9 22,12 17,15" fill="#FDE68A" stroke="#B45309" stroke-width="1.2" stroke-linejoin="round"/><polygon points="20,11 22,12 20,13" fill="#334155"/></g>';
      case 'cup':
        return '<path d="M5 6 L19 6 L17 20 Q17 21 16 21 L8 21 Q7 21 7 20Z" fill="#BAE6FD" stroke="#0369A1" stroke-width="1.6" stroke-linejoin="round"/><path d="M6 10 L18 10" stroke="#38BDF8" stroke-width="2.5"/><path d="M18.5 9 Q23 9 22 13 Q21 16 17.5 16" fill="none" stroke="#0369A1" stroke-width="1.6"/>';
      case 'duck':
        return '<ellipse cx="11" cy="16" rx="8" ry="5.5" fill="#FDE047" stroke="#A16207" stroke-width="1.5"/><circle cx="15" cy="8.5" r="4.8" fill="#FDE047" stroke="#A16207" stroke-width="1.5"/><polygon points="19.2,8.5 23,9.8 19.2,11" fill="#FB923C" stroke="#C2410C" stroke-width="1"/><circle cx="16" cy="7.5" r="1" fill="#1E293B"/><path d="M6 15 Q9 19 13 15" fill="none" stroke="#CA8A04" stroke-width="1.2"/>';
      case 'bird':
        return '<ellipse cx="11.5" cy="14" rx="7.5" ry="5.5" fill="#60A5FA" stroke="#1D4ED8" stroke-width="1.5"/><circle cx="16.5" cy="9" r="4.2" fill="#60A5FA" stroke="#1D4ED8" stroke-width="1.5"/><polygon points="20.4,9 23.5,10 20.4,11.2" fill="#FBBF24" stroke="#B45309" stroke-width="1"/><circle cx="17.3" cy="8.2" r=".9" fill="#1E293B"/><path d="M4 14 L1 11 L5 12Z" fill="#1D4ED8"/><path d="M8 14 Q11 11 14 15" fill="#93C5FD" stroke="#1D4ED8" stroke-width="1.1"/>';
      case 'fish':
        return '<ellipse cx="11" cy="12" rx="8" ry="5.5" fill="#FB923C" stroke="#C2410C" stroke-width="1.5"/><polygon points="17.5,12 23,7 23,17" fill="#FDBA74" stroke="#C2410C" stroke-width="1.3" stroke-linejoin="round"/><circle cx="7" cy="10.5" r="1.2" fill="#1E293B"/><path d="M11 7.5 Q13 12 11 16.5" fill="none" stroke="#FFF7ED" stroke-width="1.4"/>';
      case 'bear':
        return '<circle cx="6" cy="6" r="3.2" fill="#B45309" stroke="#78350F" stroke-width="1.3"/><circle cx="18" cy="6" r="3.2" fill="#B45309" stroke="#78350F" stroke-width="1.3"/><circle cx="12" cy="13" r="8.5" fill="#D97706" stroke="#78350F" stroke-width="1.5"/><ellipse cx="12" cy="15.5" rx="3.6" ry="2.8" fill="#FDE68A" stroke="#78350F" stroke-width="1"/><circle cx="9" cy="11" r="1.1" fill="#1E293B"/><circle cx="15" cy="11" r="1.1" fill="#1E293B"/><ellipse cx="12" cy="14.6" rx="1.2" ry=".9" fill="#1E293B"/>';
      case 'cat':
        return '<polygon points="4,3 10,7 4,10" fill="#FBBF24" stroke="#92400E" stroke-width="1.3" stroke-linejoin="round"/><polygon points="20,3 14,7 20,10" fill="#FBBF24" stroke="#92400E" stroke-width="1.3" stroke-linejoin="round"/><circle cx="12" cy="13" r="8.5" fill="#FDE68A" stroke="#92400E" stroke-width="1.5"/><circle cx="9" cy="12" r="1.1" fill="#1E293B"/><circle cx="15" cy="12" r="1.1" fill="#1E293B"/><polygon points="11,14.5 13,14.5 12,15.8" fill="#F472B6"/><path d="M6 14 L2 13 M6 16 L2 17 M18 14 L22 13 M18 16 L22 17" stroke="#92400E" stroke-width="1"/>';
      case 'dog':
        return '<ellipse cx="4.8" cy="11" rx="3" ry="5.5" fill="#92400E" stroke="#451A03" stroke-width="1.2"/><ellipse cx="19.2" cy="11" rx="3" ry="5.5" fill="#92400E" stroke="#451A03" stroke-width="1.2"/><circle cx="12" cy="12.5" r="8" fill="#FDE68A" stroke="#92400E" stroke-width="1.5"/><circle cx="9" cy="11" r="1.1" fill="#1E293B"/><circle cx="15" cy="11" r="1.1" fill="#1E293B"/><ellipse cx="12" cy="15" rx="3" ry="2.2" fill="#FEF3C7" stroke="#92400E" stroke-width=".9"/><ellipse cx="12" cy="14.2" rx="1.3" ry=".9" fill="#1E293B"/>';
      case 'rabbit':
        return '<ellipse cx="8.5" cy="5.5" rx="2.4" ry="5.2" fill="#F3F4F6" stroke="#6B7280" stroke-width="1.3"/><ellipse cx="15.5" cy="5.5" rx="2.4" ry="5.2" fill="#F3F4F6" stroke="#6B7280" stroke-width="1.3"/><ellipse cx="8.5" cy="5.8" rx="1" ry="3.4" fill="#FBCFE8"/><ellipse cx="15.5" cy="5.8" rx="1" ry="3.4" fill="#FBCFE8"/><circle cx="12" cy="14.5" r="7.5" fill="#F9FAFB" stroke="#6B7280" stroke-width="1.5"/><circle cx="9.3" cy="13" r="1" fill="#1E293B"/><circle cx="14.7" cy="13" r="1" fill="#1E293B"/><ellipse cx="12" cy="16" rx="1.1" ry=".8" fill="#F472B6"/>';
      case 'butterfly':
        return '<path d="M12 12 C6 3,1 6,3 11 C4 14,9 14,12 12Z" fill="#A78BFA" stroke="#5B21B6" stroke-width="1.3"/><path d="M12 12 C18 3,23 6,21 11 C20 14,15 14,12 12Z" fill="#A78BFA" stroke="#5B21B6" stroke-width="1.3"/><path d="M12 12 C7 14,5 20,8 21 C11 22,12 16,12 12Z" fill="#F9A8D4" stroke="#9D174D" stroke-width="1.2"/><path d="M12 12 C17 14,19 20,16 21 C13 22,12 16,12 12Z" fill="#F9A8D4" stroke="#9D174D" stroke-width="1.2"/><rect x="11.2" y="7" width="1.6" height="12" rx=".8" fill="#334155"/>';
      case 'flower': {
        const bc = c || '#F472B6';
        let pet = '';
        for (let i = 0; i < 5; i++) {
          const a = (i * 72 - 90) * Math.PI / 180;
          pet += '<circle cx="' + num(12 + Math.cos(a) * 5.2) + '" cy="' + num(10 + Math.sin(a) * 5.2) + '" r="3.7" fill="' + bc + '" stroke="' + shade(bc, -0.45) + '" stroke-width="1.1"/>';
        }
        return pet + '<circle cx="12" cy="10" r="2.8" fill="#FDE047" stroke="#B45309" stroke-width="1.1"/><path d="M12 16 L12 23" stroke="#16A34A" stroke-width="2" stroke-linecap="round"/>';
      }
      case 'car': {
        const bc = c || '#EF4444';
        return '<path d="M2 15 L2 12 Q2 10.5 4 10.5 L7 10.5 L9 6.5 L16 6.5 L18.5 10.5 L21 10.5 Q23 10.5 23 12 L23 15Z" fill="' + bc + '" stroke="' + shade(bc, -0.45) + '" stroke-width="1.4" stroke-linejoin="round"/><path d="M9.8 8 L8.6 10.5 L12 10.5 L12 8Z M13 8 L13 10.5 L17.2 10.5 L15.6 8Z" fill="#BAE6FD"/><circle cx="7" cy="16" r="2.8" fill="#334155" stroke="#0F172A" stroke-width="1"/><circle cx="18" cy="16" r="2.8" fill="#334155" stroke="#0F172A" stroke-width="1"/><circle cx="7" cy="16" r="1" fill="#CBD5E1"/><circle cx="18" cy="16" r="1" fill="#CBD5E1"/>';
      }
      default:
        return '<rect x="4" y="4" width="16" height="16" rx="5" fill="#A78BFA" stroke="#5B21B6" stroke-width="1.6"/><circle cx="12" cy="12" r="3" fill="#EDE9FE"/>';
    }
  }

  function iconSVG(kind, color, cls) {
    return '<svg class="' + (cls || 'g1-ic-svg') + '" viewBox="0 0 24 24" aria-hidden="true">' + iconInner(kind, color) + '</svg>';
  }

  function normIcon(it) {
    if (it == null) return null;
    if (typeof it === 'string') return { kind: it, color: null };
    return { kind: it.kind || it.obj || 'star', color: it.color || null, obj: it.obj, label: it.label };
  }

  /* ---------------------------------------------------------
     2. count-objects · 사물 그림 세기
     --------------------------------------------------------- */
  function renderCountObjects(v) {
    const perRow = Math.max(1, v.perRow || 5);
    const rows = (v.rows && v.rows.length) ? v.rows : [{ kind: v.kind || 'apple', count: v.count || 0, color: v.color }];
    const size = v.size || 'md';
    const crossed = Math.max(0, v.crossed || 0);
    let totalCount = 0;
    rows.forEach(function (r) { totalCount += Math.max(0, r.count || 0); });
    let seen = 0;
    let html = '<div class="g1-count g1-sz-' + size + '">';
    rows.forEach(function (r, ri) {
      const cnt = Math.max(0, Math.min(40, r.count || 0));
      html += '<div class="g1-count-group' + (rows.length > 1 ? ' is-multi' : '') + '">';
      if (r.label) {
        html += '<div class="g1-count-label" style="display:flex;align-items:center;gap:5px;font-size:13px;font-weight:800;color:#334155;margin-bottom:2px;">' +
          (r.iconKind ? '<span class="g1-ic" style="width:20px;height:20px;display:inline-flex;align-items:center;justify-content:center;">' + iconSVG(r.iconKind) + '</span>' : '') +
          '<span>' + esc(r.label) + '</span></div>';
      }
      for (let i = 0; i < cnt; i += perRow) {
        html += '<div class="g1-count-row">';
        for (let k = i; k < Math.min(cnt, i + perRow); k++) {
          seen++;
          const isX = crossed > 0 && seen > totalCount - crossed;
          html += '<span class="g1-ic' + (isX ? ' is-crossed' : '') + '">' + iconSVG(r.kind, r.color) +
            (isX ? '<svg class="g1-xmark" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3 L21 21 M21 3 L3 21" stroke="#DC2626" stroke-width="2.6" stroke-linecap="round"/></svg>' : '') +
            '</span>';
        }
        html += '</div>';
      }
      if (cnt === 0) html += '<div class="g1-count-row"><span class="g1-zero">없음</span></div>';
      html += '</div>';
    });
    html += '</div>';
    return html;
  }

  /* ---------------------------------------------------------
     3. ten-frame · 10칸 틀
     --------------------------------------------------------- */
  function renderTenFrame(v) {
    const total = (v.total === 20) ? 20 : 10;
    const filled = Math.max(0, Math.min(total, v.filled || 0));
    const frames = total / 10;
    const cell = 30, gap = 14;
    const W = frames * (5 * cell) + (frames - 1) * gap + 8;
    const H = 2 * cell + 8;
    let svg = '<svg class="g1-svg g1-tenframe" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="10칸 틀">';
    let idx = 0;
    for (let f = 0; f < frames; f++) {
      const ox = 4 + f * (5 * cell + gap);
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 5; c++) {
          const x = ox + c * cell, y = 4 + r * cell;
          svg += '<rect x="' + x + '" y="' + y + '" width="' + cell + '" height="' + cell + '" fill="#FFFFFF" stroke="#475569" stroke-width="2"/>';
          if (idx < filled) {
            if (!v.kind || v.kind === 'dot') {
              svg += '<circle cx="' + (x + cell / 2) + '" cy="' + (y + cell / 2) + '" r="10" fill="' + (v.color || '#F97316') + '" stroke="#9A3412" stroke-width="1.5"/>';
            } else {
              svg += '<svg x="' + (x + 3) + '" y="' + (y + 3) + '" width="' + (cell - 6) + '" height="' + (cell - 6) + '" viewBox="0 0 24 24">' + iconInner(v.kind, v.color) + '</svg>';
            }
          }
          idx++;
        }
      }
    }
    svg += '</svg>';
    return '<div class="g1-box">' + svg + '</div>';
  }

  /* ---------------------------------------------------------
     4. tens-ones · 10개씩 묶음과 낱개
     --------------------------------------------------------- */
  function renderTensOnes(v) {
    const tens = Math.max(0, Math.min(10, v.tens || 0));
    const ones = Math.max(0, Math.min(19, v.ones || 0));
    const labels = v.labels !== false;
    const u = 13, rodGap = 5;
    const rodW = u + 2, rodH = u * 10;
    const tensW = tens ? tens * (rodW + rodGap) - rodGap : 0;
    const perOnesRow = 5;
    const onesCols = Math.min(perOnesRow, ones) || 0;
    const onesRows = ones ? Math.ceil(ones / perOnesRow) : 0;
    const onesW = onesCols ? onesCols * (u + 3) : 0;
    const gapMid = (tens && ones) ? 26 : 0;
    const padX = (labels && tens > 0 && tensW < 64) ? Math.ceil((68 - tensW) / 2) : 10;
    const W = padX * 2 + Math.max(60, tensW + gapMid + onesW);
    const labelH = labels ? 22 : 0;
    const H = rodH + 12 + labelH + 6;
    let svg = '<svg class="g1-svg g1-tensones" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="10개씩 묶음과 낱개">';
    for (let t = 0; t < tens; t++) {
      const x = padX + t * (rodW + rodGap);
      svg += '<rect x="' + x + '" y="6" width="' + rodW + '" height="' + rodH + '" rx="2" fill="#FDE68A" stroke="#B45309" stroke-width="1.6"/>';
      for (let k = 1; k < 10; k++) {
        svg += '<line x1="' + x + '" y1="' + (6 + k * u) + '" x2="' + (x + rodW) + '" y2="' + (6 + k * u) + '" stroke="#D97706" stroke-width="1"/>';
      }
    }
    const ox = padX + tensW + gapMid;
    for (let o = 0; o < ones; o++) {
      const cx = ox + (o % perOnesRow) * (u + 3);
      const cy = 6 + rodH - u - Math.floor(o / perOnesRow) * (u + 3);
      svg += '<rect x="' + cx + '" y="' + cy + '" width="' + u + '" height="' + u + '" rx="2" fill="#93C5FD" stroke="#1D4ED8" stroke-width="1.5"/>';
    }
    if (labels) {
      if (tens) svg += '<text x="' + (padX + tensW / 2) + '" y="' + (rodH + 24) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#92400E">10개씩 묶음</text>';
      if (ones) svg += '<text x="' + (ox + onesW / 2) + '" y="' + (rodH + 24) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#1D4ED8">낱개</text>';
    }
    svg += '</svg>';
    return '<div class="g1-box">' + svg + '</div>';
  }

  /* ---------------------------------------------------------
     5. part-whole · 모으기와 가르기
     --------------------------------------------------------- */
  function renderPartWhole(v) {
    function node(x, y, val, fill, stroke) {
      let s = '<circle cx="' + x + '" cy="' + y + '" r="30" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3"/>';
      if (val === null || val === undefined || val === '?') {
        s += '<rect x="' + (x - 14) + '" y="' + (y - 15) + '" width="28" height="30" rx="6" fill="#FFFFFF" stroke="' + stroke + '" stroke-width="2.4" stroke-dasharray="4 3"/>';
        s += '<text x="' + x + '" y="' + (y + 8) + '" text-anchor="middle" font-size="22" font-weight="900" fill="' + stroke + '">?</text>';
      } else {
        s += '<text x="' + x + '" y="' + (y + 10) + '" text-anchor="middle" font-size="30" font-weight="900" fill="#0F172A">' + esc(val) + '</text>';
      }
      return s;
    }
    let svg = '<svg class="g1-svg g1-partwhole" width="230" height="168" viewBox="0 0 230 168" role="img" aria-label="모으기와 가르기">';
    svg += '<line x1="115" y1="64" x2="62" y2="104" stroke="#64748B" stroke-width="3.5" stroke-linecap="round"/>';
    svg += '<line x1="115" y1="64" x2="168" y2="104" stroke="#64748B" stroke-width="3.5" stroke-linecap="round"/>';
    svg += node(115, 38, v.whole, '#FEF3C7', '#D97706');
    svg += node(60, 128, v.a, '#DBEAFE', '#2563EB');
    svg += node(170, 128, v.b, '#DCFCE7', '#16A34A');
    svg += '</svg>';
    return '<div class="g1-box">' + svg + '</div>';
  }

  /* ---------------------------------------------------------
     6. 입체 모양 (상자 · 둥근기둥 · 공)
     --------------------------------------------------------- */
  const SOLID_OF = {
    box: 'box', dice: 'box', giftbox: 'box', book: 'box', tissuebox: 'box', milkcarton: 'box', cube: 'box',
    cylinder: 'cylinder', can: 'cylinder', drum: 'cylinder', pipe: 'cylinder', battery: 'cylinder', log: 'cylinder', roll: 'cylinder',
    sphere: 'sphere', ball: 'sphere', globe: 'sphere', orange: 'sphere', marble: 'sphere', basketball: 'sphere'
  };
  const SOLID_KO = { box: '상자', cylinder: '둥근기둥', sphere: '공' };
  const OBJ_KO = {
    box: '상자', dice: '주사위', giftbox: '선물 상자', book: '책', tissuebox: '휴지 상자', milkcarton: '우유갑', cube: '쌓기 블록',
    cylinder: '둥근기둥', can: '통조림 캔', drum: '북', pipe: '파이프', battery: '건전지', log: '통나무', roll: '휴지심',
    sphere: '공', ball: '축구공', globe: '지구본', orange: '오렌지', marble: '구슬', basketball: '농구공'
  };

  /* 직육면체: (x,y)=앞면 왼쪽 위 기준이 아닌 전체 bbox 왼쪽 위, w·h 앞면, dx·dy 깊이 */
  function cuboid(x, y, w, h, dx, dy, color, stroke) {
    const front = '<rect x="' + x + '" y="' + (y + dy) + '" width="' + w + '" height="' + h + '" fill="' + color + '" stroke="' + stroke + '" stroke-width="2" stroke-linejoin="round"/>';
    const top = '<polygon points="' + x + ',' + (y + dy) + ' ' + (x + dx) + ',' + y + ' ' + (x + w + dx) + ',' + y + ' ' + (x + w) + ',' + (y + dy) + '" fill="' + shade(color, 0.4) + '" stroke="' + stroke + '" stroke-width="2" stroke-linejoin="round"/>';
    const side = '<polygon points="' + (x + w) + ',' + (y + dy) + ' ' + (x + w + dx) + ',' + y + ' ' + (x + w + dx) + ',' + (y + h) + ' ' + (x + w) + ',' + (y + dy + h) + '" fill="' + shade(color, -0.22) + '" stroke="' + stroke + '" stroke-width="2" stroke-linejoin="round"/>';
    return front + top + side;
  }
  /* 원기둥: 가운데 cx, 위쪽 타원 중심 cy, 가로반지름 rx, 세로반지름 ry, 높이 h */
  function cylinder(cx, cy, rx, ry, h, color, stroke, topColor) {
    const body = '<path d="M' + (cx - rx) + ' ' + cy + ' L' + (cx - rx) + ' ' + (cy + h) + ' A' + rx + ' ' + ry + ' 0 0 0 ' + (cx + rx) + ' ' + (cy + h) + ' L' + (cx + rx) + ' ' + cy + ' Z" fill="' + color + '" stroke="' + stroke + '" stroke-width="2" stroke-linejoin="round"/>';
    const top = '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + (topColor || shade(color, 0.4)) + '" stroke="' + stroke + '" stroke-width="2"/>';
    return body + top;
  }
  function sphere(cx, cy, r, color, stroke) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + color + '" stroke="' + stroke + '" stroke-width="2"/>' +
      '<ellipse cx="' + num(cx - r * 0.35) + '" cy="' + num(cy - r * 0.4) + '" rx="' + num(r * 0.22) + '" ry="' + num(r * 0.32) + '" fill="#FFFFFF" fill-opacity=".45" transform="rotate(-30 ' + num(cx - r * 0.35) + ' ' + num(cy - r * 0.4) + ')"/>';
  }

  function solidInner(obj) {
    switch (obj) {
      case 'box': return cuboid(14, 14, 44, 44, 20, 16, '#60A5FA', '#1E3A8A');
      case 'cube': return cuboid(14, 14, 44, 44, 20, 16, '#FBBF24', '#92400E') +
        '<line x1="14" y1="44" x2="58" y2="44" stroke="#92400E" stroke-width="1" opacity=".5"/>';
      case 'dice': {
        let d = cuboid(14, 14, 46, 46, 18, 15, '#FFFFFF', '#334155');
        function dot(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="3.4" fill="#DC2626"/>'; }
        // 앞면 5 (앞면: x14..60, y29..75)
        d += dot(24, 39) + dot(50, 39) + dot(37, 52) + dot(24, 65) + dot(50, 65);
        // 윗면 3 (평행사변형 위)
        d += '<circle cx="39" cy="22" r="2.6" fill="#1E293B"/><circle cx="46" cy="22" r="2.6" fill="#1E293B"/><circle cx="53" cy="22" r="2.6" fill="#1E293B"/>';
        return d;
      }
      case 'giftbox': {
        let g = cuboid(14, 18, 46, 40, 18, 14, '#F87171', '#7F1D1D');
        g += '<rect x="33" y="32" width="8" height="40" fill="#FEF08A" stroke="#A16207" stroke-width="1.4"/>';
        g += '<polygon points="33,32 51,18 59,18 41,32" fill="#FEF9C3" stroke="#A16207" stroke-width="1.4" stroke-linejoin="round"/>';
        g += '<path d="M44 20 C36 6,26 10,34 18 Z M48 20 C56 6,66 10,58 18 Z" fill="#FDE047" stroke="#A16207" stroke-width="1.4" stroke-linejoin="round"/>';
        return g;
      }
      case 'book': {
        let b = cuboid(10, 22, 44, 46, 20, 12, '#34D399', '#065F46');
        b += '<rect x="10" y="34" width="6" height="46" fill="#047857" stroke="#065F46" stroke-width="1.5" />';
        b += '<rect x="22" y="44" width="26" height="12" rx="3" fill="#FEF3C7" stroke="#065F46" stroke-width="1.2"/>';
        return b;
      }
      case 'tissuebox': {
        let t = cuboid(8, 28, 56, 30, 16, 14, '#C4B5FD', '#4C1D95');
        t += '<ellipse cx="42" cy="36" rx="14" ry="4" fill="#FFFFFF" stroke="#4C1D95" stroke-width="1.4" transform="skewX(-12) translate(8 0)"/>';
        t += '<path d="M34 34 Q42 22 50 33" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1.2"/>';
        return t;
      }
      case 'milkcarton': {
        let m = cuboid(18, 6, 34, 62, 16, 12, '#F8FAFC', '#1E3A8A');
        m += '<rect x="18" y="38" width="34" height="14" fill="#3B82F6" opacity=".9"/>';
        m += '<text x="35" y="49" text-anchor="middle" font-size="10" font-weight="900" fill="#FFFFFF">MILK</text>';
        return m;
      }
      case 'cylinder': return cylinder(38, 22, 22, 8, 46, '#F59E0B', '#7C2D12');
      case 'can': {
        let c = cylinder(38, 20, 21, 8, 50, '#CBD5E1', '#334155', '#F1F5F9');
        c += '<path d="M17 36 L17 56 A21 8 0 0 0 59 56 L59 36 A21 8 0 0 1 17 36Z" fill="#EF4444" stroke="#7F1D1D" stroke-width="1.6"/>';
        c += '<circle cx="38" cy="47" r="5" fill="#FEF08A" stroke="#7F1D1D" stroke-width="1"/>';
        return c;
      }
      case 'drum': {
        let d = cylinder(38, 22, 25, 9, 42, '#DC2626', '#7F1D1D', '#FEF3C7');
        d += '<path d="M13 40 L24 64 L34 40 L46 64 L56 40 L63 56" fill="none" stroke="#FDE68A" stroke-width="2" stroke-linejoin="round"/>';
        return d;
      }
      case 'pipe': {
        return cylinder(38, 22, 22, 9, 44, '#94A3B8', '#334155', '#E2E8F0') +
          '<ellipse cx="38" cy="22" rx="14" ry="5" fill="#475569" stroke="#334155" stroke-width="1.4"/>';
      }
      case 'roll': {
        return cylinder(38, 28, 20, 8, 34, '#FDE68A', '#92400E', '#FEF3C7') +
          '<ellipse cx="38" cy="28" rx="10" ry="4" fill="#92400E" stroke="#78350F" stroke-width="1.2"/>';
      }
      case 'battery': {
        let b = cylinder(38, 22, 14, 6, 52, '#FBBF24', '#78350F');
        b += '<rect x="24" y="44" width="28" height="22" fill="#1E293B" stroke="#0F172A" stroke-width="1.4" opacity=".92"/>';
        b += '<text x="38" y="60" text-anchor="middle" font-size="12" font-weight="900" fill="#FDE047">+</text>';
        b += '<rect x="32" y="12" width="12" height="7" rx="2" fill="#E2E8F0" stroke="#334155" stroke-width="1.4"/>';
        return b;
      }
      case 'log': {
        // 눕힌 통나무: 오른쪽에 나이테 단면
        let l = '<path d="M14 26 L56 26 L56 62 L14 62 A8 18 0 0 1 14 26Z" fill="#B45309" stroke="#451A03" stroke-width="2" stroke-linejoin="round"/>';
        l += '<ellipse cx="56" cy="44" rx="9" ry="18" fill="#FCD34D" stroke="#451A03" stroke-width="2"/>';
        l += '<ellipse cx="56" cy="44" rx="5" ry="10" fill="none" stroke="#B45309" stroke-width="1.4"/><ellipse cx="56" cy="44" rx="1.6" ry="3.4" fill="#B45309"/>';
        l += '<path d="M24 34 L44 34 M22 46 L46 46 M24 56 L42 56" stroke="#78350F" stroke-width="1.2" stroke-linecap="round"/>';
        return l;
      }
      case 'sphere': return sphere(38, 42, 28, '#34D399', '#065F46');
      case 'ball': {
        return sphere(38, 42, 28, '#FFFFFF', '#334155') +
          '<polygon points="38,32 47,38 44,49 32,49 29,38" fill="#334155"/>' +
          '<path d="M38 32 L38 16 M47 38 L62 33 M44 49 L54 62 M32 49 L22 62 M29 38 L14 33" stroke="#334155" stroke-width="1.8" fill="none"/>';
      }
      case 'globe': {
        return '<path d="M20 74 L56 74 L50 68 L26 68Z" fill="#475569" stroke="#1E293B" stroke-width="1.6" stroke-linejoin="round"/>' +
          sphere(38, 40, 26, '#38BDF8', '#075985') +
          '<path d="M24 30 Q30 24 38 30 Q36 40 28 42 Q22 38 24 30Z" fill="#4ADE80" stroke="#166534" stroke-width="1.2"/>' +
          '<path d="M44 40 Q54 38 56 48 Q52 56 46 52Z" fill="#4ADE80" stroke="#166534" stroke-width="1.2"/>';
      }
      case 'orange': {
        return sphere(38, 44, 27, '#FB923C', '#9A3412') +
          '<path d="M38 17 Q42 10 48 12 Q44 18 38 17Z" fill="#22C55E" stroke="#166534" stroke-width="1.3"/>';
      }
      case 'marble': {
        return sphere(38, 42, 22, '#818CF8', '#312E81') +
          '<path d="M24 46 Q38 36 52 46" fill="none" stroke="#C7D2FE" stroke-width="3" stroke-linecap="round" opacity=".8"/>';
      }
      case 'basketball': {
        return sphere(38, 42, 28, '#F97316', '#7C2D12') +
          '<path d="M10 42 L66 42 M38 14 L38 70 M17 22 Q30 42 17 62 M59 22 Q46 42 59 62" fill="none" stroke="#431407" stroke-width="1.8"/>';
      }
      default: return sphere(38, 42, 26, '#A78BFA', '#4C1D95');
    }
  }

  function renderSolidShapes(v) {
    const items = v.items || [];
    const size = v.size || 'md';
    return '<div class="g1-solids g1-sz-' + size + '">' + items.map(function (it) {
      const o = normIcon(it);
      const key = (it && (it.obj || it.kind)) || o.kind;
      return '<figure class="g1-solid"><svg class="g1-solid-svg" viewBox="0 0 80 84" aria-hidden="true">' + solidInner(key) + '</svg>' +
        (it && it.label ? '<figcaption>' + esc(it.label) + '</figcaption>' : '') + '</figure>';
    }).join('') + '</div>';
  }

  /* ---------------------------------------------------------
     7. 평면도형 (□ △ ○) 낱개 · 도형 그림 캔버스
     --------------------------------------------------------- */
  const FLAT_COLORS = ['#F97316', '#3B82F6', '#10B981', '#EC4899', '#8B5CF6', '#EAB308'];
  function flatInner(shape, color, x, y, w, h, rot) {
    const col = color || '#3B82F6';
    const fill = shade(col, 0.55);
    const st = 'fill="' + fill + '" stroke="' + col + '" stroke-width="2.6" stroke-linejoin="round"';
    const cx = x + w / 2, cy = y + h / 2;
    const tf = rot ? ' transform="rotate(' + rot + ' ' + num(cx) + ' ' + num(cy) + ')"' : '';
    if (shape === 'circle') return '<ellipse cx="' + num(cx) + '" cy="' + num(cy) + '" rx="' + num(w / 2) + '" ry="' + num(h / 2) + '" ' + st + tf + '/>';
    if (shape === 'triangle' || shape === 'tri') return '<polygon points="' + num(cx) + ',' + num(y) + ' ' + num(x + w) + ',' + num(y + h) + ' ' + num(x) + ',' + num(y + h) + '" ' + st + tf + '/>';
    return '<rect x="' + num(x) + '" y="' + num(y) + '" width="' + num(w) + '" height="' + num(h) + '" rx="2" ' + st + tf + '/>';
  }

  function renderFlatShapes(v) {
    const items = v.items || [];
    const size = v.size || 'md';
    return '<div class="g1-flats g1-sz-' + size + '">' + items.map(function (it, i) {
      const shape = it.shape || 'square';
      let w = 50, h = 50;
      if (shape === 'rect') { w = 62; h = 38; }
      if (shape === 'triangle') { w = 58; h = 50; }
      const x = (70 - w) / 2, y = (70 - h) / 2;
      return '<figure class="g1-flat"><svg viewBox="0 0 70 70" class="g1-flat-svg" aria-hidden="true">' +
        flatInner(shape === 'rect' ? 'square' : shape, it.color || FLAT_COLORS[i % FLAT_COLORS.length], x, y, w, h, it.rot) +
        '</svg>' + (it.label ? '<figcaption>' + esc(it.label) + '</figcaption>' : '') + '</figure>';
    }).join('') + '</div>';
  }

  function renderShapeCanvas(v) {
    const W = v.w || 200, H = v.h || 160;
    let svg = '<svg class="g1-svg g1-canvas" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="도형으로 만든 그림">';
    if (v.grid) {
      for (let gx = 0; gx <= W; gx += 20) svg += '<line x1="' + gx + '" y1="0" x2="' + gx + '" y2="' + H + '" stroke="#E2E8F0" stroke-width="1"/>';
      for (let gy = 0; gy <= H; gy += 20) svg += '<line x1="0" y1="' + gy + '" x2="' + W + '" y2="' + gy + '" stroke="#E2E8F0" stroke-width="1"/>';
    }
    (v.shapes || []).forEach(function (s, i) {
      const t = s.t === 'rect' || s.t === 'square' ? 'square' : (s.t === 'tri' ? 'triangle' : 'circle');
      svg += flatInner(t, s.color || FLAT_COLORS[i % FLAT_COLORS.length], s.x, s.y, s.w, s.h != null ? s.h : s.w, s.rot);
    });
    svg += '</svg>';
    return '<div class="g1-box g1-canvas-box">' + svg + '</div>';
  }

  /* 미리 만든 도형 그림 (counts 는 shapes 로부터 자동 계산 → 항상 일치) */
  function makeScene(w, h, shapes) {
    const counts = { square: 0, tri: 0, circle: 0 };
    shapes.forEach(function (s) {
      if (s.t === 'rect' || s.t === 'square') counts.square++;
      else if (s.t === 'tri') counts.tri++;
      else counts.circle++;
    });
    return { canvas: { w: w, h: h, shapes: shapes }, counts: counts, total: shapes.length };
  }
  const C = { o: '#F97316', b: '#3B82F6', g: '#10B981', p: '#EC4899', v: '#8B5CF6', y: '#EAB308', r: '#EF4444', c: '#06B6D4' };
  const SCENES = {
    house: makeScene(200, 180, [
      { t: 'rect', x: 40, y: 82, w: 120, h: 90, color: C.y },
      { t: 'tri', x: 28, y: 28, w: 144, h: 58, color: C.r },
      { t: 'rect', x: 88, y: 118, w: 30, h: 54, color: C.v },
      { t: 'square', x: 52, y: 98, w: 26, h: 26, color: C.c },
      { t: 'square', x: 126, y: 98, w: 26, h: 26, color: C.c },
      { t: 'rect', x: 134, y: 36, w: 14, h: 28, color: C.g },
      { t: 'circle', x: 160, y: 8, w: 30, h: 30, color: C.o }
    ]),
    robot: makeScene(180, 210, [
      { t: 'circle', x: 82, y: 4, w: 16, h: 16, color: C.r },
      { t: 'rect', x: 50, y: 22, w: 80, h: 56, color: C.b },
      { t: 'circle', x: 62, y: 38, w: 16, h: 16, color: C.y },
      { t: 'circle', x: 102, y: 38, w: 16, h: 16, color: C.y },
      { t: 'rect', x: 70, y: 62, w: 40, h: 10, color: C.p },
      { t: 'rect', x: 40, y: 84, w: 100, h: 70, color: C.g },
      { t: 'circle', x: 64, y: 98, w: 18, h: 18, color: C.o },
      { t: 'circle', x: 98, y: 98, w: 18, h: 18, color: C.o },
      { t: 'tri', x: 76, y: 124, w: 28, h: 24, color: C.v },
      { t: 'rect', x: 12, y: 88, w: 24, h: 52, color: C.c },
      { t: 'rect', x: 144, y: 88, w: 24, h: 52, color: C.c },
      { t: 'rect', x: 54, y: 158, w: 26, h: 44, color: C.y },
      { t: 'rect', x: 100, y: 158, w: 26, h: 44, color: C.y }
    ]),
    rocket: makeScene(160, 220, [
      { t: 'tri', x: 50, y: 6, w: 60, h: 56, color: C.r },
      { t: 'rect', x: 50, y: 62, w: 60, h: 92, color: C.c },
      { t: 'circle', x: 64, y: 80, w: 32, h: 32, color: C.y },
      { t: 'tri', x: 18, y: 112, w: 36, h: 52, color: C.p },
      { t: 'tri', x: 106, y: 112, w: 36, h: 52, color: C.p },
      { t: 'rect', x: 62, y: 154, w: 36, h: 14, color: C.v },
      { t: 'tri', x: 64, y: 168, w: 32, h: 40, color: C.o, rot: 180 }
    ]),
    train: makeScene(280, 130, [
      { t: 'rect', x: 8, y: 50, w: 100, h: 50, color: C.r },
      { t: 'rect', x: 76, y: 22, w: 44, h: 50, color: C.b },
      { t: 'square', x: 86, y: 32, w: 20, h: 20, color: C.y },
      { t: 'rect', x: 22, y: 26, w: 18, h: 26, color: C.v },
      { t: 'circle', x: 18, y: 88, w: 28, h: 28, color: C.g },
      { t: 'circle', x: 62, y: 88, w: 28, h: 28, color: C.g },
      { t: 'rect', x: 128, y: 50, w: 70, h: 50, color: C.o },
      { t: 'square', x: 142, y: 60, w: 20, h: 20, color: C.c },
      { t: 'circle', x: 136, y: 88, w: 28, h: 28, color: C.g },
      { t: 'circle', x: 170, y: 88, w: 28, h: 28, color: C.g },
      { t: 'rect', x: 206, y: 50, w: 66, h: 50, color: C.p },
      { t: 'circle', x: 214, y: 88, w: 28, h: 28, color: C.g }
    ]),
    tree: makeScene(160, 210, [
      { t: 'tri', x: 30, y: 4, w: 100, h: 62, color: C.g },
      { t: 'tri', x: 20, y: 48, w: 120, h: 70, color: C.g },
      { t: 'tri', x: 10, y: 96, w: 140, h: 80, color: C.g },
      { t: 'rect', x: 66, y: 172, w: 28, h: 34, color: C.o },
      { t: 'circle', x: 56, y: 70, w: 16, h: 16, color: C.r },
      { t: 'circle', x: 92, y: 120, w: 16, h: 16, color: C.y }
    ]),
    snowman: makeScene(160, 220, [
      { t: 'rect', x: 44, y: 6, w: 72, h: 12, color: C.v },
      { t: 'rect', x: 56, y: -14, w: 48, h: 26, color: C.v },
      { t: 'circle', x: 46, y: 18, w: 68, h: 68, color: C.c },
      { t: 'circle', x: 66, y: 40, w: 10, h: 10, color: C.b },
      { t: 'circle', x: 86, y: 40, w: 10, h: 10, color: C.b },
      { t: 'tri', x: 74, y: 52, w: 14, h: 18, color: C.o, rot: 90 },
      { t: 'circle', x: 30, y: 82, w: 100, h: 100, color: C.y },
      { t: 'circle', x: 74, y: 102, w: 12, h: 12, color: C.r },
      { t: 'circle', x: 74, y: 128, w: 12, h: 12, color: C.r }
    ]),
    ship: makeScene(240, 170, [
      { t: 'rect', x: 20, y: 110, w: 200, h: 40, color: C.b },
      { t: 'rect', x: 116, y: 24, w: 8, h: 88, color: C.o },
      { t: 'tri', x: 126, y: 30, w: 70, h: 76, color: C.r },
      { t: 'tri', x: 44, y: 50, w: 70, h: 58, color: C.y },
      { t: 'tri', x: 118, y: 6, w: 28, h: 22, color: C.v, rot: 90 },
      { t: 'circle', x: 44, y: 120, w: 20, h: 20, color: C.y },
      { t: 'circle', x: 110, y: 120, w: 20, h: 20, color: C.y },
      { t: 'circle', x: 176, y: 120, w: 20, h: 20, color: C.y }
    ]),
    fish: makeScene(220, 140, [
      { t: 'circle', x: 20, y: 30, w: 130, h: 84, color: C.o },
      { t: 'tri', x: 142, y: 42, w: 64, h: 60, color: C.p, rot: 90 },
      { t: 'tri', x: 70, y: 6, w: 44, h: 34, color: C.y },
      { t: 'circle', x: 44, y: 56, w: 18, h: 18, color: C.b },
      { t: 'square', x: 90, y: 62, w: 20, h: 20, color: C.g },
      { t: 'square', x: 116, y: 62, w: 20, h: 20, color: C.g }
    ])
  };

  /* ---------------------------------------------------------
     8. 비교하기: length-bars / balance-scale / area-grid / capacity-cups
     --------------------------------------------------------- */
  const BAR_COLORS = ['#F97316', '#3B82F6', '#10B981', '#EC4899', '#8B5CF6', '#EAB308'];

  function barShape(kind, x, y, len, thick, color) {
    const sc = shade(color, -0.45);
    if (kind === 'pencil') {
      const tip = Math.min(18, len * 0.25);
      return '<rect x="' + (x) + '" y="' + y + '" width="' + (len - tip) + '" height="' + thick + '" fill="' + color + '" stroke="' + sc + '" stroke-width="1.8"/>' +
        '<polygon points="' + (x + len - tip) + ',' + y + ' ' + (x + len) + ',' + (y + thick / 2) + ' ' + (x + len - tip) + ',' + (y + thick) + '" fill="#FDE68A" stroke="' + sc + '" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<rect x="' + x + '" y="' + y + '" width="10" height="' + thick + '" fill="#F9A8D4" stroke="' + sc + '" stroke-width="1.8"/>';
    }
    if (kind === 'crayon') {
      const tip = Math.min(14, len * 0.2);
      return '<rect x="' + x + '" y="' + y + '" width="' + (len - tip) + '" height="' + thick + '" fill="' + color + '" stroke="' + sc + '" stroke-width="1.8"/>' +
        '<polygon points="' + (x + len - tip) + ',' + y + ' ' + (x + len) + ',' + (y + thick / 2) + ' ' + (x + len - tip) + ',' + (y + thick) + '" fill="' + shade(color, 0.3) + '" stroke="' + sc + '" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<rect x="' + (x + 8) + '" y="' + y + '" width="6" height="' + thick + '" fill="#FFFFFF" opacity=".55"/>';
    }
    if (kind === 'ribbon') {
      return '<polygon points="' + x + ',' + y + ' ' + (x + len) + ',' + y + ' ' + (x + len - 8) + ',' + (y + thick / 2) + ' ' + (x + len) + ',' + (y + thick) + ' ' + x + ',' + (y + thick) + '" fill="' + color + '" stroke="' + sc + '" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<line x1="' + (x + 6) + '" y1="' + (y + thick / 2) + '" x2="' + (x + len - 14) + '" y2="' + (y + thick / 2) + '" stroke="#FFFFFF" stroke-width="1.6" stroke-dasharray="5 4" opacity=".75"/>';
    }
    if (kind === 'rope') {
      return '<path d="M' + x + ' ' + (y + thick / 2) + ' Q' + (x + len * 0.25) + ' ' + (y - 3) + ' ' + (x + len * 0.5) + ' ' + (y + thick / 2) + ' T' + (x + len) + ' ' + (y + thick / 2) + '" fill="none" stroke="' + color + '" stroke-width="' + Math.max(5, thick * 0.55) + '" stroke-linecap="round"/>' +
        '<circle cx="' + (x + 3) + '" cy="' + (y + thick / 2) + '" r="4" fill="' + sc + '"/><circle cx="' + (x + len - 3) + '" cy="' + (y + thick / 2) + '" r="4" fill="' + sc + '"/>';
    }
    return '<rect x="' + x + '" y="' + y + '" width="' + len + '" height="' + thick + '" rx="5" fill="' + color + '" stroke="' + sc + '" stroke-width="1.8"/>';
  }

  function renderLengthBars(v) {
    const items = v.items || [];
    const maxLen = Math.max.apply(null, items.map(function (i) { return i.len || 1; }).concat([1]));
    const hasLabel = items.some(function (i) { return i.label; });
    if (v.vertical) {
      const colW = 56, baseH = 150, padB = hasLabel ? 28 : 12, padT = 14;
      const W = Math.max(120, items.length * colW + 20);
      const H = padT + baseH + padB;
      let svg = '<svg class="g1-svg g1-lenv" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="높이 비교">';
      svg += '<line x1="6" y1="' + (padT + baseH) + '" x2="' + (W - 6) + '" y2="' + (padT + baseH) + '" stroke="#64748B" stroke-width="3" stroke-linecap="round"/>';
      items.forEach(function (it, i) {
        const color = it.color || BAR_COLORS[i % BAR_COLORS.length];
        const hgt = Math.max(10, (it.len / maxLen) * baseH);
        const x = 14 + i * colW;
        const y = padT + baseH - hgt;
        const kind = it.kind || 'bar';
        if (kind === 'tree') {
          const trunkH = Math.min(hgt * 0.3, 26);
          svg += '<rect x="' + (x + 16) + '" y="' + (padT + baseH - trunkH) + '" width="10" height="' + trunkH + '" fill="#B45309" stroke="#78350F" stroke-width="1.4"/>';
          svg += '<ellipse cx="' + (x + 21) + '" cy="' + (y + (hgt - trunkH) / 2) + '" rx="19" ry="' + Math.max(8, (hgt - trunkH) / 2) + '" fill="#4ADE80" stroke="#166534" stroke-width="1.8"/>';
        } else if (kind === 'pencil' || kind === 'crayon') {
          svg += '<rect x="' + (x + 8) + '" y="' + (y + 12) + '" width="26" height="' + Math.max(4, hgt - 12) + '" fill="' + color + '" stroke="' + shade(color, -0.45) + '" stroke-width="1.8"/>' +
            '<polygon points="' + (x + 8) + ',' + (y + 12) + ' ' + (x + 34) + ',' + (y + 12) + ' ' + (x + 21) + ',' + y + '" fill="#FDE68A" stroke="' + shade(color, -0.45) + '" stroke-width="1.8" stroke-linejoin="round"/>';
        } else {
          svg += '<rect x="' + (x + 6) + '" y="' + y + '" width="30" height="' + hgt + '" rx="5" fill="' + color + '" stroke="' + shade(color, -0.45) + '" stroke-width="1.8"/>';
        }
        if (it.label) svg += '<text x="' + (x + 21) + '" y="' + (padT + baseH + 20) + '" text-anchor="middle" font-size="15" font-weight="900" fill="#0F172A">' + esc(it.label) + '</text>';
      });
      svg += '</svg>';
      return '<div class="g1-box">' + svg + '</div>';
    }
    const rowH = (v.cells ? 34 : 38);
    const labW = hasLabel ? 38 : 8;
    const maxPx = 300;
    const cellPx = v.cells ? Math.min(26, Math.floor(maxPx / maxLen)) : 0;
    const scale = v.cells ? cellPx : maxPx / maxLen;
    const W = labW + Math.round(maxLen * scale) + 50;
    const H = items.length * rowH + 12;
    let svg = '<svg class="g1-svg g1-lenh" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="길이 비교">';
    if (v.align !== 'none') {
      svg += '<line x1="' + (labW - 2) + '" y1="2" x2="' + (labW - 2) + '" y2="' + (H - 2) + '" stroke="#94A3B8" stroke-width="2" stroke-dasharray="5 4"/>';
    }
    items.forEach(function (it, i) {
      const color = it.color || BAR_COLORS[i % BAR_COLORS.length];
      const y = 6 + i * rowH;
      const off = (v.align === 'none') ? ((i * 23) % 46) : 0;
      const x0 = labW + off;
      if (it.label) svg += '<text x="' + (labW - 10) + '" y="' + (y + rowH / 2 + 5) + '" text-anchor="end" font-size="16" font-weight="900" fill="#0F172A">' + esc(it.label) + '</text>';
      if (v.cells) {
        for (let k = 0; k < it.len; k++) {
          svg += '<rect x="' + (x0 + k * cellPx) + '" y="' + (y + 4) + '" width="' + cellPx + '" height="' + (rowH - 12) + '" fill="' + color + '" stroke="' + shade(color, -0.45) + '" stroke-width="1.6"/>';
        }
      } else {
        svg += barShape(it.kind || 'bar', x0, y + 5, Math.max(10, it.len * scale), rowH - 12, color);
      }
    });
    svg += '</svg>';
    return '<div class="g1-box">' + svg + '</div>';
  }

  function renderBalanceScale(v) {
    const W = 300, H = 190;
    const tilt = v.tilt === 'left' ? -10 : (v.tilt === 'right' ? 10 : 0); // 왼쪽이 무거우면 beam 이 반시계 → 왼쪽 아래
    const px = 150, py = 54, half = 100;
    const rad = tilt * Math.PI / 180;
    // tilt<0 → 왼쪽이 아래: sin(rad)<0 이므로 py - half*sin(rad) > py (왼쪽 아래)
    const lx = px - half * Math.cos(rad), ly = py - half * Math.sin(rad);
    const rx = px + half * Math.cos(rad), ry = py + half * Math.sin(rad);
    let svg = '<svg class="g1-svg g1-balance" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="양팔저울">';
    svg += '<polygon points="150,58 128,170 172,170" fill="#CBD5E1" stroke="#475569" stroke-width="2.4" stroke-linejoin="round"/>';
    svg += '<rect x="108" y="170" width="84" height="10" rx="4" fill="#94A3B8" stroke="#475569" stroke-width="2"/>';
    svg += '<line x1="' + num(lx) + '" y1="' + num(ly) + '" x2="' + num(rx) + '" y2="' + num(ry) + '" stroke="#334155" stroke-width="6" stroke-linecap="round"/>';
    svg += '<circle cx="150" cy="54" r="8" fill="#F59E0B" stroke="#92400E" stroke-width="2"/>';
    function pan(cx, cy, side) {
      let s = '<line x1="' + num(cx) + '" y1="' + num(cy) + '" x2="' + num(cx - 34) + '" y2="' + num(cy + 44) + '" stroke="#64748B" stroke-width="2"/>';
      s += '<line x1="' + num(cx) + '" y1="' + num(cy) + '" x2="' + num(cx + 34) + '" y2="' + num(cy + 44) + '" stroke="#64748B" stroke-width="2"/>';
      s += '<path d="M' + num(cx - 44) + ' ' + num(cy + 44) + ' L' + num(cx + 44) + ' ' + num(cy + 44) + ' Q' + num(cx + 40) + ' ' + num(cy + 58) + ' ' + num(cx) + ' ' + num(cy + 58) + ' Q' + num(cx - 40) + ' ' + num(cy + 58) + ' ' + num(cx - 44) + ' ' + num(cy + 44) + 'Z" fill="#E2E8F0" stroke="#475569" stroke-width="2.2" stroke-linejoin="round"/>';
      const cnt = Math.max(0, Math.min(8, (side && side.count) || 0));
      const perRow = 4, sz = 22;
      for (let k = 0; k < cnt; k++) {
        const r = Math.floor(k / perRow), c = k % perRow;
        const inRow = Math.min(perRow, cnt - r * perRow);
        const x = cx - (inRow * sz) / 2 + c * sz;
        const y = cy + 44 - sz - r * (sz - 2);
        svg += '';
        s += '<svg x="' + num(x) + '" y="' + num(y) + '" width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24">' + iconInner(side.kind || 'apple', side.color) + '</svg>';
      }
      return s;
    }
    svg += pan(lx, ly, v.left);
    svg += pan(rx, ry, v.right);
    svg += '</svg>';
    return '<div class="g1-box">' + svg + '</div>';
  }

  function renderAreaGrid(v) {
    const items = v.items || [];
    const cell = 20;
    const showGrid = v.showGrid !== false;
    const parts = items.map(function (it, i) {
      const color = it.color || BAR_COLORS[i % BAR_COLORS.length];
      let cells = it.cells;
      let cols, rows;
      if (!cells) {
        cols = it.w; rows = it.h;
        cells = [];
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push([r, c]);
      } else {
        cols = 0; rows = 0;
        cells.forEach(function (rc) { rows = Math.max(rows, rc[0] + 1); cols = Math.max(cols, rc[1] + 1); });
      }
      const W = cols * cell + 6, H = rows * cell + 6;
      let svg = '<svg class="g1-area-svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true">';
      cells.forEach(function (rc) {
        svg += '<rect x="' + (3 + rc[1] * cell) + '" y="' + (3 + rc[0] * cell) + '" width="' + cell + '" height="' + cell + '" fill="' + shade(color, 0.55) + '" stroke="' + (showGrid ? shade(color, -0.2) : shade(color, 0.55)) + '" stroke-width="1.4"/>';
      });
      if (!showGrid) {
        const set = {};
        cells.forEach(function (rc) { set[rc[0] + ',' + rc[1]] = true; });
        cells.forEach(function (rc) {
          const x = 3 + rc[1] * cell, y = 3 + rc[0] * cell;
          if (!set[(rc[0] - 1) + ',' + rc[1]]) svg += '<line x1="' + x + '" y1="' + y + '" x2="' + (x + cell) + '" y2="' + y + '" stroke="' + shade(color, -0.45) + '" stroke-width="2.4"/>';
          if (!set[(rc[0] + 1) + ',' + rc[1]]) svg += '<line x1="' + x + '" y1="' + (y + cell) + '" x2="' + (x + cell) + '" y2="' + (y + cell) + '" stroke="' + shade(color, -0.45) + '" stroke-width="2.4"/>';
          if (!set[rc[0] + ',' + (rc[1] - 1)]) svg += '<line x1="' + x + '" y1="' + y + '" x2="' + x + '" y2="' + (y + cell) + '" stroke="' + shade(color, -0.45) + '" stroke-width="2.4"/>';
          if (!set[rc[0] + ',' + (rc[1] + 1)]) svg += '<line x1="' + (x + cell) + '" y1="' + y + '" x2="' + (x + cell) + '" y2="' + (y + cell) + '" stroke="' + shade(color, -0.45) + '" stroke-width="2.4"/>';
        });
      }
      svg += '</svg>';
      return '<figure class="g1-area-item">' + svg + (it.label ? '<figcaption>' + esc(it.label) + '</figcaption>' : '') + '</figure>';
    });
    return '<div class="g1-area">' + parts.join('') + '</div>';
  }

  function renderCapacityCups(v) {
    const items = v.items || [];
    const base = 124;
    const parts = items.map(function (it, i) {
      const h = Math.max(1, Math.min(6, it.h || 3));
      const w = Math.max(1, Math.min(4, it.w || 2));
      const bodyH = 18 + h * 14;
      const bodyW = 20 + w * 10;
      const color = it.color || '#38BDF8';
      const kind = it.kind || 'cup';
      const fill = Math.max(0, Math.min(1, it.fill == null ? 0.6 : it.fill));
      const W = Math.max(70, bodyW + 24), H = base + 8;
      const cx = W / 2;
      const yb = base;           // 바닥
      const yt = base - bodyH;   // 윗면
      let svg = '<svg class="g1-cup-svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true">';
      const inset = (kind === 'cup') ? 4 : 0;
      const waterTop = yb - (bodyH - 4) * fill;
      const x1 = cx - bodyW / 2, x2 = cx + bodyW / 2;
      const clip = 'g1cup' + Math.floor(Math.random() * 1e6) + '_' + i;
      let outline;
      if (kind === 'bottle') {
        const neckW = Math.max(12, bodyW * 0.4);
        const neckH = 16;
        outline = 'M' + x1 + ' ' + yb + ' L' + x1 + ' ' + (yt + 10) + ' Q' + x1 + ' ' + yt + ' ' + (cx - neckW / 2) + ' ' + (yt - 2) + ' L' + (cx - neckW / 2) + ' ' + (yt - neckH) + ' L' + (cx + neckW / 2) + ' ' + (yt - neckH) + ' L' + (cx + neckW / 2) + ' ' + (yt - 2) + ' Q' + x2 + ' ' + yt + ' ' + x2 + ' ' + (yt + 10) + ' L' + x2 + ' ' + yb + ' Z';
      } else if (kind === 'jar') {
        outline = 'M' + x1 + ' ' + yb + ' L' + x1 + ' ' + yt + ' L' + x2 + ' ' + yt + ' L' + x2 + ' ' + yb + ' Z';
      } else {
        outline = 'M' + (x1 - inset) + ' ' + yt + ' L' + (x1 + inset) + ' ' + yb + ' L' + (x2 - inset) + ' ' + yb + ' L' + (x2 + inset) + ' ' + yt + ' Z';
      }
      svg += '<defs><clipPath id="' + clip + '"><path d="' + outline + '"/></clipPath></defs>';
      svg += '<path d="' + outline + '" fill="#F8FAFC"/>';
      if (fill > 0) {
        svg += '<g clip-path="url(#' + clip + ')"><rect x="' + (x1 - 6) + '" y="' + num(waterTop) + '" width="' + (bodyW + 12) + '" height="' + num(yb - waterTop + 2) + '" fill="' + color + '" fill-opacity=".72"/>' +
          '<path d="M' + (x1 - 6) + ' ' + num(waterTop) + ' q6 -4 12 0 t12 0 t12 0 t12 0 t12 0 t12 0" fill="none" stroke="#FFFFFF" stroke-width="1.6" opacity=".7"/></g>';
      }
      svg += '<path d="' + outline + '" fill="none" stroke="#334155" stroke-width="2.4" stroke-linejoin="round"/>';
      if (kind === 'jar') svg += '<rect x="' + (x1 - 3) + '" y="' + (yt - 8) + '" width="' + (bodyW + 6) + '" height="9" rx="3" fill="#FCD34D" stroke="#92400E" stroke-width="2"/>';
      svg += '</svg>';
      return '<figure class="g1-cup-item">' + svg + (it.label ? '<figcaption>' + esc(it.label) + '</figcaption>' : '') + '</figure>';
    });
    return '<div class="g1-cups">' + parts.join('') + '</div>';
  }

  /* ---------------------------------------------------------
     9. 수 배열 · 수 배열표 · 순서 · 규칙
     --------------------------------------------------------- */
  function renderNumberStrip(v) {
    const cells = v.cells || [];
    const hl = {};
    (v.highlight || []).forEach(function (i) { hl[i] = true; });
    return '<div class="g1-nstrip' + (v.shape === 'circle' ? ' is-circle' : '') + '">' + cells.map(function (c, i) {
      if (c === null || c === undefined) return '<span class="g1-nbox is-blank">?</span>';
      return '<span class="g1-nbox' + (hl[i] ? ' is-hl' : '') + '">' + esc(c) + '</span>';
    }).join('') + '</div>';
  }

  function renderHundredChart(v) {
    const from = v.from != null ? v.from : 1;
    const to = v.to != null ? v.to : 100;
    const cols = v.cols || 10;
    const blanks = {}, hl = {}, only = v.showOnly ? {} : null;
    (v.blanks || []).forEach(function (n) { blanks[n] = true; });
    (v.highlight || []).forEach(function (n) { hl[n] = true; });
    if (only) v.showOnly.forEach(function (n) { only[n] = true; });
    let html = '<div class="g1-hchart-wrap"><table class="g1-hchart"><tbody>';
    let n = from;
    // 첫 줄 정렬: from 이 cols 의 배수+1 이 아니면 앞쪽 빈 칸으로 정렬
    const lead = ((from - 1) % cols + cols) % cols;
    html += '<tr>';
    for (let i = 0; i < lead; i++) html += '<td class="is-off"></td>';
    let col = lead;
    while (n <= to) {
      if (col === cols) { html += '</tr><tr>'; col = 0; }
      let cls = '', txt = String(n);
      if (blanks[n]) { cls = 'is-blank'; txt = ''; }
      else if (only && !only[n]) { cls = 'is-hidden'; txt = ''; }
      if (hl[n]) cls += (cls ? ' ' : '') + 'is-hl';
      html += '<td class="' + cls + '">' + txt + '</td>';
      n++; col++;
    }
    html += '</tr></tbody></table></div>';
    return html;
  }

  function renderOrdinalLine(v) {
    const items = v.items || [];
    const dir = v.dir || 'right';
    const vertical = (dir === 'up' || dir === 'down');
    const labels = v.endLabels || (vertical ? ['위', '아래'] : ['앞', '뒤']);
    const showArrow = v.showArrow !== false;
    const cells = items.map(function (it, i) {
      const o = normIcon(it);
      const mark = (v.mark === i);
      let inner;
      if (SOLID_OF[o.kind] && !ICON_KO[o.kind]) {
        inner = '<svg class="g1-ord-svg" viewBox="0 0 80 84" aria-hidden="true">' + solidInner(o.kind) + '</svg>';
      } else {
        inner = iconSVG(o.kind, o.color, 'g1-ord-svg');
      }
      return '<span class="g1-ord-cell' + (mark ? ' is-mark' : '') + '">' + inner + '</span>';
    });
    // 앞(첫째)이 dir 쪽: right → 앞=오른쪽 끝, left → 앞=왼쪽 끝, up → 앞=위, down → 앞=아래
    const frontIsEnd = (dir === 'right' || dir === 'down');
    const frontLabel = labels[0], backLabel = labels[1];
    const arrowChar = dir === 'right' ? '➜' : dir === 'left' ? '⬅' : dir === 'up' ? '⬆' : '⬇';
    const startLab = frontIsEnd ? backLabel : frontLabel;
    const endLab = frontIsEnd ? frontLabel : backLabel;
    return '<div class="g1-ord g1-ord-' + (vertical ? 'v' : 'h') + '">' +
      '<span class="g1-ord-lab">' + esc(startLab) + '</span>' +
      '<div class="g1-ord-cells">' + cells.join('') + '</div>' +
      '<span class="g1-ord-lab">' + esc(endLab) + '</span>' +
      (showArrow ? '<span class="g1-ord-arrow">' + arrowChar + '</span>' : '') +
      '</div>';
  }

  function renderIconStrip(v) {
    const items = v.items || [];
    return '<div class="g1-istrip">' + items.map(function (it) {
      if (it === null || it === undefined || it.blank) return '<span class="g1-itile is-blank">' + esc((it && it.mark) || '?') + '</span>';
      const o = normIcon(it);
      return '<span class="g1-itile">' + iconSVG(o.kind, o.color) + '</span>';
    }).join('') + '</div>';
  }

  /* ---------------------------------------------------------
     등록
     --------------------------------------------------------- */
  const reg = MathBank.visuals && MathBank.visuals.register ? MathBank.visuals.register : function () {};
  reg('count-objects', renderCountObjects);
  reg('ten-frame', renderTenFrame);
  reg('tens-ones', renderTensOnes);
  reg('part-whole', renderPartWhole);
  reg('solid-shapes', renderSolidShapes);
  reg('flat-shapes', renderFlatShapes);
  reg('shape-canvas', renderShapeCanvas);
  reg('length-bars', renderLengthBars);
  reg('balance-scale', renderBalanceScale);
  reg('area-grid', renderAreaGrid);
  reg('capacity-cups', renderCapacityCups);
  reg('number-strip', renderNumberStrip);
  reg('hundred-chart', renderHundredChart);
  reg('ordinal-line', renderOrdinalLine);
  reg('icon-strip', renderIconStrip);

  MathBank.g1 = {
    ICON_KINDS: ICON_KINDS,
    ICON_KO: ICON_KO,
    SOLID_OF: SOLID_OF,
    SOLID_KO: SOLID_KO,
    OBJ_KO: OBJ_KO,
    SCENES: SCENES,
    iconSVG: iconSVG
  };
})(window);
