/* =========================================================
   grades/g1/visuals-1-1-u2.js · 1학년 1학기 2단원 [여러 가지 모양] 전용 SVG 도판 플러그인
   - 기존 visuals-g1.js(15종) 및 visuals-g1-ext.js(4종) 무수정 유지
   - 신규 도판 4종 독립 등록:
     1) solid-action-scene : 쌓기·굴리기·세우기/눕히기·비밀 상자 촉감 장면
     2) solid-build        : 조립 작품(로봇·성·자동차·시소·기차·로켓) 단일/비교/PDF 색칠판
     3) shape-maze-path    : 모양 순서 길 따라가기(도착지 찾기 · 갈림길 오류 진단)
     4) shape-card-grid    : 3×3 물건 격자판 · 같은 모양 뒤집기 카드 · 모둠 분류 검증판
   - 인앱(340px)·산던전(304px)·A4 PDF(336px/688px) 겹침·잘림 0 기준
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  if (MathBank._visuals11U2Loaded) return;
  MathBank._visuals11U2Loaded = true;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function num(n) {
    return Math.round(Number(n || 0) * 10) / 10;
  }

  /* ---------- 공용 입체 벡터 프리미티브 ---------- */
  function drawBox(x, y, w, h, dx, dy, fill, stroke, blank) {
    const f = blank ? '#FFFFFF' : fill;
    const t = blank ? '#F8FAFC' : fill;
    const s = blank ? '#E2E8F0' : fill;
    const st = blank ? '#334155' : stroke;
    const sw = blank ? '1.8' : '1.7';
    let out = '';
    out += '<polygon points="' + num(x) + ',' + num(y + dy) + ' ' + num(x + dx) + ',' + num(y) + ' ' + num(x + w + dx) + ',' + num(y) + ' ' + num(x + w) + ',' + num(y + dy) + '" fill="' + t + '" fill-opacity="' + (blank ? '1' : '0.72') + '" stroke="' + st + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
    out += '<polygon points="' + num(x + w) + ',' + num(y + dy) + ' ' + num(x + w + dx) + ',' + num(y) + ' ' + num(x + w + dx) + ',' + num(y + h) + ' ' + num(x + w) + ',' + num(y + dy + h) + '" fill="' + s + '" fill-opacity="' + (blank ? '1' : '0.88') + '" stroke="' + st + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
    out += '<rect x="' + num(x) + '" y="' + num(y + dy) + '" width="' + num(w) + '" height="' + num(h) + '" fill="' + f + '" stroke="' + st + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
    return out;
  }

  function drawCylV(cx, cy, rx, ry, h, fill, stroke, blank) {
    const f = blank ? '#FFFFFF' : fill;
    const t = blank ? '#F8FAFC' : fill;
    const st = blank ? '#334155' : stroke;
    const sw = blank ? '1.8' : '1.7';
    let out = '';
    out += '<path d="M' + num(cx - rx) + ' ' + num(cy) + ' L' + num(cx - rx) + ' ' + num(cy + h) + ' A' + num(rx) + ' ' + num(ry) + ' 0 0 0 ' + num(cx + rx) + ' ' + num(cy + h) + ' L' + num(cx + rx) + ' ' + num(cy) + ' Z" fill="' + f + '" stroke="' + st + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
    out += '<ellipse cx="' + num(cx) + '" cy="' + num(cy) + '" rx="' + num(rx) + '" ry="' + num(ry) + '" fill="' + t + '" fill-opacity="' + (blank ? '1' : '0.72') + '" stroke="' + st + '" stroke-width="' + sw + '"/>';
    return out;
  }

  function drawCylH(x, cy, w, ry, rx, fill, stroke, blank) {
    const f = blank ? '#FFFFFF' : fill;
    const endF = blank ? '#F1F5F9' : fill;
    const st = blank ? '#334155' : stroke;
    const sw = blank ? '1.8' : '1.7';
    let out = '';
    out += '<path d="M' + num(x) + ' ' + num(cy - ry) + ' L' + num(x + w) + ' ' + num(cy - ry) + ' L' + num(x + w) + ' ' + num(cy + ry) + ' L' + num(x) + ' ' + num(cy + ry) + ' A' + num(rx) + ' ' + num(ry) + ' 0 0 1 ' + num(x) + ' ' + num(cy - ry) + ' Z" fill="' + f + '" stroke="' + st + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
    out += '<ellipse cx="' + num(x + w) + '" cy="' + num(cy) + '" rx="' + num(rx) + '" ry="' + num(ry) + '" fill="' + endF + '" fill-opacity="' + (blank ? '1' : '0.78') + '" stroke="' + st + '" stroke-width="' + sw + '"/>';
    return out;
  }

  function drawSphere(cx, cy, r, fill, stroke, blank) {
    const f = blank ? '#FFFFFF' : fill;
    const st = blank ? '#334155' : stroke;
    const sw = blank ? '1.8' : '1.7';
    let out = '<circle cx="' + num(cx) + '" cy="' + num(cy) + '" r="' + num(r) + '" fill="' + f + '" stroke="' + st + '" stroke-width="' + sw + '"/>';
    if (!blank) {
      out += '<ellipse cx="' + num(cx - r * 0.32) + '" cy="' + num(cy - r * 0.34) + '" rx="' + num(r * 0.2) + '" ry="' + num(r * 0.28) + '" fill="#FFFFFF" fill-opacity="0.45"/>';
    }
    return out;
  }

  /* 미니 입체 아이콘 (32x32 기준, 중심 cx, cy, 크기 sc) */
  function drawMiniSolid(kind, cx, cy, sc, blank) {
    const s = sc || 1;
    let inner = '';
    if (kind === 'box' || kind === 'dice' || kind === 'giftbox' || kind === 'book' || kind === 'tissuebox' || kind === 'milkcarton' || kind === 'cube') {
      const col = kind === 'giftbox' ? '#FCA5A5' : (kind === 'book' ? '#6EE7B7' : (kind === 'tissuebox' ? '#DDD6FE' : (kind === 'dice' ? '#FFFFFF' : '#93C5FD')));
      const st = kind === 'giftbox' ? '#B91C1C' : (kind === 'book' ? '#047857' : (kind === 'tissuebox' ? '#5B21B6' : (kind === 'dice' ? '#334155' : '#1D4ED8')));
      inner += drawBox(-12, -11, 18, 17, 7, 5, col, st, blank);
      if (kind === 'dice' && !blank) {
        inner += '<circle cx="-7" cy="0" r="1.4" fill="#DC2626"/><circle cx="1" cy="0" r="1.4" fill="#DC2626"/><circle cx="-3" cy="4.5" r="1.4" fill="#DC2626"/>';
      } else if (kind === 'giftbox' && !blank) {
        inner += '<rect x="-5" y="-6" width="4" height="17" fill="#FEF08A" stroke="#A16207" stroke-width="0.8"/>';
      }
    } else if (kind === 'cylinder' || kind === 'can' || kind === 'drum' || kind === 'battery' || kind === 'log' || kind === 'roll' || kind === 'pipe') {
      if (kind === 'log') {
        inner += drawCylH(-11, 1, 19, 8, 4, '#D97706', '#78350F', blank);
      } else {
        const col = kind === 'can' ? '#FCA5A5' : (kind === 'drum' ? '#F87171' : (kind === 'battery' ? '#FDE047' : (kind === 'roll' ? '#FDE68A' : '#FBBF24')));
        const st = kind === 'can' ? '#991B1B' : (kind === 'drum' ? '#7F1D1D' : (kind === 'battery' ? '#854D0E' : '#92400E'));
        inner += drawCylV(0, -8, 10, 4, 18, col, st, blank);
        if (kind === 'roll' && !blank) {
          inner += '<ellipse cx="0" cy="-8" rx="4.5" ry="1.8" fill="#92400E"/>';
        }
      }
    } else {
      const col = kind === 'orange' ? '#FB923C' : (kind === 'basketball' ? '#F97316' : (kind === 'marble' ? '#A5B4FC' : (kind === 'globe' ? '#38BDF8' : (kind === 'ball' ? '#FFFFFF' : '#6EE7B7'))));
      const st = kind === 'orange' || kind === 'basketball' ? '#9A3412' : (kind === 'marble' ? '#3730A3' : (kind === 'globe' ? '#075985' : (kind === 'ball' ? '#334155' : '#047857')));
      inner += drawSphere(0, 1, 11.5, col, st, blank);
      if (kind === 'ball' && !blank) {
        inner += '<polygon points="0,-3 3.5,0 2.2,4 -2.2,4 -3.5,0" fill="#334155"/>';
      } else if (kind === 'basketball' && !blank) {
        inner += '<path d="M-11 1 L11 1 M0 -10.5 L0 12.5" stroke="#7C2D12" stroke-width="1"/>';
      }
    }
    return '<g transform="translate(' + num(cx) + ',' + num(cy) + ') scale(' + num(s) + ')">' + inner + '</g>';
  }

  /* ---------------------------------------------------------
     1. solid-action-scene · 쌓기·굴리기·세움/눕힘·비밀 상자 장면
     props:
       mode: 'stack-tower' | 'cyl-pose' | 'mystery-box'
       - stack-tower: { layers: ['box'|'cyl-v'|'cyl-h'|'sphere', ...], unstable?: boolean, caption?: string }
       - cyl-pose: { leftLabel?: string, rightLabel?: string, caption?: string }
       - mystery-box: { clueText?: string, caption?: string }
     --------------------------------------------------------- */
  function renderSolidActionScene(v) {
    const mode = (v && v.mode) || 'stack-tower';
    const W = 320;
    const hasCap = !!(v && v.caption);
    const H = hasCap ? 142 : 122;

    let svg = '<svg class="g1-svg g1-solid-action" style="max-width:' + W + 'px;width:100%;height:auto;" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="입체 모양 활동 그림">';
    svg += '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="12" fill="#FFFBEB" stroke="#FCD34D" stroke-width="1.6"/>';

    if (mode === 'cyl-pose') {
      // 왼쪽: 세운 둥근기둥 (쌓기 가능) / 오른쪽: 눕힌 둥근기둥 (굴리기 가능)
      svg += '<rect x="16" y="14" width="136" height="96" rx="10" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.4"/>';
      svg += '<line x1="28" y1="88" x2="140" y2="88" stroke="#94A3B8" stroke-width="2"/>';
      svg += drawCylV(84, 48, 20, 7, 34, '#FBBF24', '#92400E', false);
      svg += drawBox(65, 22, 32, 18, 10, 6, '#93C5FD', '#1D4ED8', false);
      svg += '<text x="84" y="104" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1E3A8A">' + esc(v.leftLabel || '세워 놓기') + '</text>';

      svg += '<rect x="168" y="14" width="136" height="96" rx="10" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.4"/>';
      svg += '<line x1="180" y1="88" x2="292" y2="88" stroke="#94A3B8" stroke-width="2"/>';
      svg += drawCylH(206, 68, 46, 17, 7, '#FBBF24', '#92400E', false);
      // 굴러가는 화살표
      svg += '<path d="M268 68 L286 68" stroke="#EA580C" stroke-width="2.4" stroke-linecap="round"/>';
      svg += '<polygon points="289,68 281,63 281,73" fill="#EA580C"/>';
      svg += '<text x="236" y="104" text-anchor="middle" font-size="11.5" font-weight="900" fill="#C2410C">' + esc(v.rightLabel || '눕혀 놓기') + '</text>';
    } else if (mode === 'mystery-box') {
      // 비밀 상자 + 촉감 말풍선
      svg += drawBox(24, 34, 72, 56, 22, 16, '#FDE68A', '#B45309', false);
      svg += '<circle cx="60" cy="76" r="14" fill="#78350F" opacity="0.82"/>';
      svg += '<text x="60" y="81" text-anchor="middle" font-size="16" font-weight="900" fill="#FEF3C7">?</text>';
      svg += '<text x="68" y="25" text-anchor="middle" font-size="11" font-weight="900" fill="#92400E">비밀 상자</text>';

      // 말풍선 카드
      svg += '<rect x="128" y="22" width="176" height="78" rx="12" fill="#FFFFFF" stroke="#F59E0B" stroke-width="1.8"/>';
      svg += '<polygon points="128,56 116,62 128,68" fill="#FFFFFF" stroke="#F59E0B" stroke-width="1.5"/>';
      const lines = Array.isArray(v.clues) && v.clues.length ? v.clues.slice(0, 3) : [v.clueText || '손으로 만져 보았어요.'];
      const startY = lines.length === 1 ? 65 : (lines.length === 2 ? 52 : 43);
      lines.forEach(function (ln, idx) {
        svg += '<text x="216" y="' + num(startY + idx * 19) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1E293B">' + esc(ln) + '</text>';
      });
    } else {
      // stack-tower: 아래에서 위로 최대 3층 쌓기
      const layers = Array.isArray(v.layers) && v.layers.length ? v.layers.slice(0, 3) : ['box', 'cyl-v', 'sphere'];
      const unstable = !!v.unstable;
      svg += '<line x1="48" y1="106" x2="272" y2="106" stroke="#64748B" stroke-width="2.4" stroke-linecap="round"/>';
      let curY = 104;
      const cx = 160;
      layers.forEach(function (ly, idx) {
        const tilt = (unstable && idx >= 1) ? (' transform="rotate(' + (idx === 1 ? 14 : 22) + ' ' + cx + ' ' + num(curY) + ')"') : '';
        svg += '<g' + tilt + '>';
        if (ly === 'box') {
          svg += drawBox(cx - 26, curY - 29, 44, 21, 12, 8, '#60A5FA', '#1E3A8A', false);
          curY -= 27;
        } else if (ly === 'cyl-v') {
          svg += drawCylV(cx, curY - 26, 20, 6, 22, '#FBBF24', '#92400E', false);
          curY -= 26;
        } else if (ly === 'cyl-h') {
          svg += drawCylH(cx - 24, curY - 13, 42, 12, 5, '#F59E0B', '#92400E', false);
          curY -= 25;
        } else {
          svg += drawSphere(cx, curY - 14, 14, '#34D399', '#065F46', false);
          curY -= 27;
        }
        svg += '</g>';
      });
      if (unstable) {
        svg += '<path d="M214 48 Q232 54 236 74" fill="none" stroke="#DC2626" stroke-width="2.4" stroke-dasharray="4 2" stroke-linecap="round"/>';
        svg += '<polygon points="237,78 231,70 241,69" fill="#DC2626"/>';
        svg += '<text x="256" y="54" text-anchor="middle" font-size="11.5" font-weight="900" fill="#DC2626">데굴!</text>';
      } else {
        svg += '<text x="252" y="64" text-anchor="middle" font-size="11.5" font-weight="900" fill="#047857">튼튼!</text>';
      }
    }

    if (hasCap) {
      svg += '<text x="' + num(W / 2) + '" y="' + num(H - 10) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#475569">' + esc(v.caption) + '</text>';
    }
    svg += '</svg>';
    return '<div class="g1-box">' + svg + '</div>';
  }

  /* ---------------------------------------------------------
     2. solid-build · 입체 조립 작품 6종 (단일 · 비교 · PDF 색칠판)
     - 부품 배열로부터 box/cylinder/sphere 개수를 자동 산출 → 그림-정답 100% 일치
     --------------------------------------------------------- */
  const BUILD_PRESETS = {
    robot: {
      name: '로봇',
      parts: [
        { type: 'sphere', role: '머리', draw: function (b) { return drawSphere(120, 28, 15, '#34D399', '#065F46', b); } },
        { type: 'box', role: '몸통', draw: function (b) { return drawBox(94, 46, 44, 44, 12, 8, '#60A5FA', '#1E3A8A', b); } },
        { type: 'cylinder', role: '왼팔', draw: function (b) { return drawCylH(56, 68, 32, 8, 4, '#FBBF24', '#92400E', b); } },
        { type: 'cylinder', role: '오른팔', draw: function (b) { return drawCylH(154, 68, 32, 8, 4, '#FBBF24', '#92400E', b); } },
        { type: 'box', role: '왼다리', draw: function (b) { return drawBox(96, 100, 16, 26, 6, 4, '#A78BFA', '#4C1D95', b); } },
        { type: 'box', role: '오른다리', draw: function (b) { return drawBox(122, 100, 16, 26, 6, 4, '#A78BFA', '#4C1D95', b); } }
      ],
      diffPartIdx: 0,
      diffAlt: { type: 'box', role: '머리', desc: '공 모양 머리가 상자 모양으로 바뀜', draw: function (b) { return drawBox(105, 16, 26, 22, 8, 6, '#F87171', '#991B1B', b); } }
    },
    castle: {
      name: '성',
      parts: [
        { type: 'box', role: '가운데 성벽', draw: function (b) { return drawBox(88, 68, 56, 54, 14, 10, '#93C5FD', '#1E3A8A', b); } },
        { type: 'cylinder', role: '왼쪽 기둥', draw: function (b) { return drawCylV(66, 52, 16, 6, 76, '#FBBF24', '#92400E', b); } },
        { type: 'cylinder', role: '오른쪽 기둥', draw: function (b) { return drawCylV(176, 52, 16, 6, 76, '#FBBF24', '#92400E', b); } },
        { type: 'sphere', role: '왼쪽 꼭대기', draw: function (b) { return drawSphere(66, 36, 12, '#F472B6', '#9D174D', b); } },
        { type: 'sphere', role: '오른쪽 꼭대기', draw: function (b) { return drawSphere(176, 36, 12, '#F472B6', '#9D174D', b); } },
        { type: 'box', role: '위쪽 망루', draw: function (b) { return drawBox(102, 42, 30, 22, 10, 6, '#60A5FA', '#1E3A8A', b); } }
      ],
      diffPartIdx: 3,
      diffAlt: { type: 'box', role: '왼쪽 꼭대기', desc: '왼쪽 꼭대기 공 모양이 상자 모양으로 바뀜', draw: function (b) { return drawBox(54, 24, 20, 18, 7, 5, '#34D399', '#065F46', b); } }
    },
    car: {
      name: '자동차',
      parts: [
        { type: 'box', role: '아래 차체', draw: function (b) { return drawBox(50, 66, 126, 34, 16, 10, '#60A5FA', '#1E3A8A', b); } },
        { type: 'box', role: '위 지붕', draw: function (b) { return drawBox(78, 36, 68, 28, 14, 8, '#93C5FD', '#1D4ED8', b); } },
        { type: 'cylinder', role: '앞바퀴', draw: function (b) { return drawCylH(70, 112, 18, 14, 5, '#F59E0B', '#78350F', b); } },
        { type: 'cylinder', role: '뒷바퀴', draw: function (b) { return drawCylH(142, 112, 18, 14, 5, '#F59E0B', '#78350F', b); } },
        { type: 'sphere', role: '앞 전조등', draw: function (b) { return drawSphere(198, 92, 9, '#FDE047', '#A16207', b); } }
      ],
      diffPartIdx: 1,
      diffAlt: { type: 'cylinder', role: '위 지붕', desc: '위 지붕 상자 모양이 둥근기둥 모양으로 바뀜', draw: function (b) { return drawCylV(118, 38, 24, 7, 30, '#FCA5A5', '#991B1B', b); } }
    },
    seesaw: {
      name: '시소',
      parts: [
        { type: 'cylinder', role: '가운데 받침', draw: function (b) { return drawCylH(104, 112, 30, 14, 6, '#FBBF24', '#92400E', b); } },
        { type: 'box', role: '긴 판', draw: function (b) { return drawBox(40, 82, 152, 14, 14, 6, '#60A5FA', '#1E3A8A', b); } },
        { type: 'sphere', role: '왼쪽 공', draw: function (b) { return drawSphere(62, 72, 14, '#34D399', '#065F46', b); } },
        { type: 'box', role: '오른쪽 상자', draw: function (b) { return drawBox(156, 56, 26, 24, 9, 6, '#F87171', '#991B1B', b); } }
      ],
      diffPartIdx: 2,
      diffAlt: { type: 'cylinder', role: '왼쪽 위', desc: '왼쪽 공 모양이 둥근기둥 모양으로 바뀜', draw: function (b) { return drawCylV(62, 58, 13, 5, 26, '#F472B6', '#9D174D', b); } }
    },
    train: {
      name: '기차',
      parts: [
        { type: 'box', role: '앞 칸', draw: function (b) { return drawBox(42, 64, 66, 36, 12, 8, '#F87171', '#991B1B', b); } },
        { type: 'box', role: '뒤 칸', draw: function (b) { return drawBox(126, 64, 66, 36, 12, 8, '#60A5FA', '#1E3A8A', b); } },
        { type: 'cylinder', role: '굴뚝', draw: function (b) { return drawCylV(68, 36, 11, 4, 30, '#FBBF24', '#92400E', b); } },
        { type: 'cylinder', role: '바퀴 1', draw: function (b) { return drawCylH(56, 114, 16, 11, 4, '#CBD5E1', '#334155', b); } },
        { type: 'cylinder', role: '바퀴 2', draw: function (b) { return drawCylH(90, 114, 16, 11, 4, '#CBD5E1', '#334155', b); } },
        { type: 'cylinder', role: '바퀴 3', draw: function (b) { return drawCylH(144, 114, 16, 11, 4, '#CBD5E1', '#334155', b); } },
        { type: 'sphere', role: '연기 구름', draw: function (b) { return drawSphere(74, 20, 10, '#E0F2FE', '#0284C7', b); } }
      ],
      diffPartIdx: 6,
      diffAlt: { type: 'box', role: '굴뚝 위', desc: '연기 공 모양이 상자 모양으로 바뀜', draw: function (b) { return drawBox(60, 12, 18, 16, 6, 4, '#A78BFA', '#5B21B6', b); } }
    },
    rocket: {
      name: '우주선',
      parts: [
        { type: 'sphere', role: '맨 위 둥근 머리', draw: function (b) { return drawSphere(120, 26, 16, '#F87171', '#991B1B', b); } },
        { type: 'cylinder', role: '몸통 기둥', draw: function (b) { return drawCylV(120, 44, 24, 7, 56, '#60A5FA', '#1E3A8A', b); } },
        { type: 'box', role: '왼쪽 날개', draw: function (b) { return drawBox(68, 76, 22, 32, 7, 5, '#FBBF24', '#92400E', b); } },
        { type: 'box', role: '오른쪽 날개', draw: function (b) { return drawBox(146, 76, 22, 32, 7, 5, '#FBBF24', '#92400E', b); } },
        { type: 'cylinder', role: '아래 받침', draw: function (b) { return drawCylV(120, 104, 16, 5, 22, '#34D399', '#065F46', b); } }
      ],
      diffPartIdx: 4,
      diffAlt: { type: 'sphere', role: '아래 받침', desc: '아래 받침 둥근기둥이 공 모양으로 바뀜', draw: function (b) { return drawSphere(120, 114, 13, '#F472B6', '#9D174D', b); } }
    }
  };

  function getBuildCounts(presetKey, useDiff) {
    const p = BUILD_PRESETS[presetKey] || BUILD_PRESETS.robot;
    const c = { box: 0, cylinder: 0, sphere: 0, total: p.parts.length };
    p.parts.forEach(function (part, idx) {
      const t = (useDiff && idx === p.diffPartIdx) ? p.diffAlt.type : part.type;
      c[t] = (c[t] || 0) + 1;
    });
    return c;
  }

  function renderBuildParts(presetKey, blank, useDiff) {
    const p = BUILD_PRESETS[presetKey] || BUILD_PRESETS.robot;
    return p.parts.map(function (part, idx) {
      if (useDiff && idx === p.diffPartIdx) return p.diffAlt.draw(blank);
      return part.draw(blank);
    }).join('');
  }

  function renderSolidBuild(v) {
    const mode = (v && v.mode) || 'single';
    const preset = (v && v.preset) || 'robot';
    const blank = mode === 'color-blank';

    if (mode === 'diff-pair') {
      const W = 336, H = 156;
      const swapRight = !!(v && v.swapDiffToLeft);
      let svg = '<svg class="g1-svg g1-solid-build" style="max-width:' + W + 'px;width:100%;height:auto;" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="두 작품 비교">';
      svg += '<rect x="4" y="4" width="158" height="148" rx="11" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>';
      svg += '<rect x="174" y="4" width="158" height="148" rx="11" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>';
      svg += '<text x="83" y="21" text-anchor="middle" font-size="12" font-weight="900" fill="#1E3A8A">' + esc((v && v.leftLabel) || '가 작품') + '</text>';
      svg += '<text x="253" y="21" text-anchor="middle" font-size="12" font-weight="900" fill="#B45309">' + esc((v && v.rightLabel) || '나 작품') + '</text>';
      svg += '<g transform="translate(8, 22) scale(0.625)">' + renderBuildParts(preset, false, swapRight) + '</g>';
      svg += '<g transform="translate(178, 22) scale(0.625)">' + renderBuildParts(preset, false, !swapRight) + '</g>';
      svg += '</svg>';
      return '<div class="g1-box">' + svg + '</div>';
    }

    const W = 240;
    const hasCap = !!(v && v.caption);
    const H = hasCap ? 160 : 142;
    let svg = '<svg class="g1-svg g1-solid-build" style="max-width:' + W + 'px;width:100%;height:auto;" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc((BUILD_PRESETS[preset] || BUILD_PRESETS.robot).name) + ' 모양 작품">';
    svg += '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="12" fill="' + (blank ? '#FFFFFF' : '#F8FAFC') + '" stroke="#CBD5E1" stroke-width="1.6"/>';
    svg += '<g transform="translate(0, 4)">' + renderBuildParts(preset, blank, !!(v && v.useDiff)) + '</g>';
    if (hasCap) {
      svg += '<text x="' + num(W / 2) + '" y="' + num(H - 9) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#475569">' + esc(v.caption) + '</text>';
    }
    svg += '</svg>';
    return '<div class="g1-box">' + svg + '</div>';
  }

  /* ---------------------------------------------------------
     3. shape-maze-path · 모양 순서 길 따라가기 (익힘 28~29쪽 원형)
     props:
       rule: ['box'|'cylinder'|'sphere', 'box'|'cylinder'|'sphere'] (2단계 갈림길 규칙)
       step1: [topKind, botKind]
       step2: [d0Kind, d1Kind, d2Kind, d3Kind]
       destinations: ['보건실', '도서관', '체육관', '교실'] (4개)
       mode?: 'trace' | 'error-diag'
       wrongPath?: { s1Idx: 0|1, s2Idx: 0|1|2|3 }
     --------------------------------------------------------- */
  function renderShapeMazePath(v) {
    const W = 336, H = 176;
    const rule = (v && v.rule) || ['box', 'cylinder'];
    const step1 = (v && v.step1) || ['box', 'sphere'];
    const step2 = (v && v.step2) || ['cylinder', 'sphere', 'box', 'cylinder'];
    const dests = (v && v.destinations) || ['보건실', '도서관', '체육관', '교실'];
    const mode = (v && v.mode) || 'trace';
    const wp = (v && v.wrongPath) || null;

    const RULE_KO = { box: '상자', cylinder: '둥근기둥', sphere: '공' };
    const startPt = [34, 108];
    const s1Pts = [[112, 74], [112, 142]];
    const s2Pts = [[200, 56], [200, 92], [200, 124], [200, 158]];
    const dPts = [[288, 56], [288, 92], [288, 124], [288, 158]];

    let svg = '<svg class="g1-svg g1-shape-maze" style="max-width:' + W + 'px;width:100%;height:auto;" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="모양 순서 길 따라가기">';
    svg += '<rect x="3" y="3" width="' + (W - 6) + '" height="' + (H - 6) + '" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>';

    // 상단 순서 규칙 바
    svg += '<rect x="12" y="9" width="312" height="24" rx="7" fill="#EFF6FF" stroke="#93C5FD" stroke-width="1.3"/>';
    svg += '<text x="168" y="25" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1E3A8A">길 순서: ' + esc(RULE_KO[rule[0]] || rule[0]) + ' 모양 → ' + esc(RULE_KO[rule[1]] || rule[1]) + ' 모양</text>';

    // 경로 선
    function edge(p1, p2, hi) {
      return '<line x1="' + p1[0] + '" y1="' + p1[1] + '" x2="' + p2[0] + '" y2="' + p2[1] + '" stroke="' + (hi ? '#DC2626' : '#94A3B8') + '" stroke-width="' + (hi ? '3' : '2.2') + '"' + (hi ? ' stroke-dasharray="5 3"' : '') + ' stroke-linecap="round"/>';
    }
    svg += edge(startPt, s1Pts[0], mode === 'error-diag' && wp && wp.s1Idx === 0);
    svg += edge(startPt, s1Pts[1], mode === 'error-diag' && wp && wp.s1Idx === 1);
    svg += edge(s1Pts[0], s2Pts[0], mode === 'error-diag' && wp && wp.s1Idx === 0 && wp.s2Idx === 0);
    svg += edge(s1Pts[0], s2Pts[1], mode === 'error-diag' && wp && wp.s1Idx === 0 && wp.s2Idx === 1);
    svg += edge(s1Pts[1], s2Pts[2], mode === 'error-diag' && wp && wp.s1Idx === 1 && wp.s2Idx === 2);
    svg += edge(s1Pts[1], s2Pts[3], mode === 'error-diag' && wp && wp.s1Idx === 1 && wp.s2Idx === 3);
    for (let i = 0; i < 4; i++) {
      svg += edge(s2Pts[i], [dPts[i][0] - 32, dPts[i][1]], mode === 'error-diag' && wp && wp.s2Idx === i);
    }

    // 출발 배지
    svg += '<rect x="10" y="94" width="46" height="28" rx="9" fill="#FEF3C7" stroke="#D97706" stroke-width="1.8"/>';
    svg += '<text x="33" y="112" text-anchor="middle" font-size="11.5" font-weight="900" fill="#92400E">출발</text>';

    // 1단계 갈림길 노드 (㉠, ㉡ 표기 옵션)
    const s1Marks = mode === 'error-diag' ? ['㉠', '㉡'] : ['', ''];
    s1Pts.forEach(function (pt, i) {
      svg += '<circle cx="' + pt[0] + '" cy="' + pt[1] + '" r="17" fill="#FFFFFF" stroke="#64748B" stroke-width="1.6"/>';
      svg += drawMiniSolid(step1[i], pt[0], pt[1], 0.85, false);
      if (s1Marks[i]) {
        svg += '<text x="' + (pt[0] - 22) + '" y="' + (pt[1] - 10) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#B91C1C">' + s1Marks[i] + '</text>';
      }
    });

    // 2단계 갈림길 노드
    const s2Marks = mode === 'error-diag' ? ['㉢', '㉣', '㉤', '㉥'] : ['', '', '', ''];
    s2Pts.forEach(function (pt, i) {
      svg += '<circle cx="' + pt[0] + '" cy="' + pt[1] + '" r="14.5" fill="#FFFFFF" stroke="#64748B" stroke-width="1.5"/>';
      svg += drawMiniSolid(step2[i], pt[0], pt[1], 0.72, false);
      if (s2Marks[i]) {
        svg += '<text x="' + (pt[0] - 20) + '" y="' + (pt[1] - 7) + '" text-anchor="middle" font-size="10.5" font-weight="900" fill="#B91C1C">' + s2Marks[i] + '</text>';
      }
    });

    // 도착지 4곳
    dPts.forEach(function (pt, i) {
      const isWrongDest = mode === 'error-diag' && wp && wp.s2Idx === i;
      svg += '<rect x="' + (pt[0] - 32) + '" y="' + (pt[1] - 12) + '" width="68" height="24" rx="7" fill="' + (isWrongDest ? '#FEE2E2' : '#FFFFFF') + '" stroke="' + (isWrongDest ? '#DC2626' : '#3B82F6') + '" stroke-width="1.6"/>';
      svg += '<text x="' + (pt[0] + 2) + '" y="' + (pt[1] + 4) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="' + (isWrongDest ? '#991B1B' : '#1E3A8A') + '">' + esc(dests[i]) + '</text>';
    });

    svg += '</svg>';
    return '<div class="g1-box">' + svg + '</div>';
  }

  /* ---------------------------------------------------------
     4. shape-card-grid · 3×3 물건 격자판 / 뒤집기 카드 / 모둠 분류 검증판
     props:
       mode: 'grid-color' | 'flip-pair' | 'group-check'
       - grid-color: { cells: [objKey x 9], labels?: string[], blank?: boolean, caption?: string }
       - flip-pair:  { cards: [{ obj, label? }, ...], caption?: string } (2~6장)
       - group-check:{ groups: [{ label, items: [objKey x 3] }, ...], caption?: string } (2~3모둠)
     --------------------------------------------------------- */
  function renderShapeCardGrid(v) {
    const mode = (v && v.mode) || 'grid-color';
    const hasCap = !!(v && v.caption);

    if (mode === 'flip-pair') {
      const cards = (v && v.cards) || [{ obj: 'dice', label: '①' }, { obj: 'giftbox', label: '②' }];
      const n = Math.max(2, Math.min(6, cards.length));
      const cols = n <= 3 ? n : 3;
      const rows = Math.ceil(n / cols);
      const cw = 84, ch = 74, gap = 12, padX = 16, padY = 12;
      const W = cols * cw + (cols - 1) * gap + padX * 2;
      const H = rows * ch + (rows - 1) * gap + padY * 2 + (hasCap ? 20 : 0);

      let svg = '<svg class="g1-svg g1-shape-cards" style="max-width:' + W + 'px;width:100%;height:auto;" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="모양 뒤집기 카드">';
      svg += '<rect x="3" y="3" width="' + (W - 6) + '" height="' + (H - 6) + '" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>';
      cards.slice(0, 6).forEach(function (c, i) {
        const r = Math.floor(i / cols), col = i % cols;
        const x = padX + col * (cw + gap);
        const y = padY + r * (ch + gap);
        svg += '<rect x="' + x + '" y="' + y + '" width="' + cw + '" height="' + ch + '" rx="10" fill="#FFFFFF" stroke="#3B82F6" stroke-width="1.8"/>';
        if (c.label) {
          svg += '<text x="' + (x + 12) + '" y="' + (y + 15) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#1D4ED8">' + esc(c.label) + '</text>';
        }
        svg += drawMiniSolid(c.obj, x + cw / 2, y + ch / 2 + 3, 1.35, false);
      });
      if (hasCap) {
        svg += '<text x="' + num(W / 2) + '" y="' + num(H - 8) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#475569">' + esc(v.caption) + '</text>';
      }
      svg += '</svg>';
      return '<div class="g1-box">' + svg + '</div>';
    }

    if (mode === 'group-check') {
      const groups = (v && v.groups) || [
        { label: '① 모둠', items: ['dice', 'giftbox', 'book'] },
        { label: '② 모둠', items: ['can', 'ball', 'drum'] },
        { label: '③ 모둠', items: ['orange', 'dice', 'marble'] }
      ];
      const W = 336;
      const gCount = groups.length;
      const gw = Math.floor((W - 24 - (gCount - 1) * 10) / gCount);
      const H = hasCap ? 150 : 132;
      let svg = '<svg class="g1-svg g1-shape-groups" style="max-width:' + W + 'px;width:100%;height:auto;" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="모양 모둠 분류">';
      svg += '<rect x="3" y="3" width="' + (W - 6) + '" height="' + (H - 6) + '" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>';
      groups.forEach(function (g, gi) {
        const x = 12 + gi * (gw + 10);
        svg += '<rect x="' + x + '" y="12" width="' + gw + '" height="108" rx="10" fill="#FFFFFF" stroke="#64748B" stroke-width="1.6" stroke-dasharray="5 3"/>';
        svg += '<rect x="' + (x + 14) + '" y="17" width="' + (gw - 28) + '" height="19" rx="6" fill="#EFF6FF" stroke="#93C5FD" stroke-width="1.2"/>';
        svg += '<text x="' + num(x + gw / 2) + '" y="30.5" text-anchor="middle" font-size="11" font-weight="900" fill="#1E3A8A">' + esc(g.label || ('모둠 ' + (gi + 1))) + '</text>';
        const its = (g.items || []).slice(0, 3);
        const pts = [[x + gw * 0.3, 62], [x + gw * 0.7, 62], [x + gw * 0.5, 97]];
        its.forEach(function (objKey, ii) {
          svg += drawMiniSolid(objKey, pts[ii][0], pts[ii][1], 0.92, false);
        });
      });
      if (hasCap) {
        svg += '<text x="' + num(W / 2) + '" y="' + num(H - 8) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#475569">' + esc(v.caption) + '</text>';
      }
      svg += '</svg>';
      return '<div class="g1-box">' + svg + '</div>';
    }

    // grid-color: 3×3 격자 물건판
    const cells = (v && v.cells) || ['ball', 'dice', 'can', 'orange', 'book', 'marble', 'drum', 'globe', 'giftbox'];
    const labels = (v && v.labels) || null;
    const blank = !!(v && v.blank);
    const cellW = 72, cellH = 44, padX = 16, padY = 10;
    const W = cellW * 3 + padX * 2;
    const H = cellH * 3 + padY * 2 + (hasCap ? 20 : 0);
    let svg = '<svg class="g1-svg g1-shape-grid" style="max-width:' + W + 'px;width:100%;height:auto;" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="3×3 모양 칸 판">';
    svg += '<rect x="3" y="3" width="' + (W - 6) + '" height="' + (H - 6) + '" rx="12" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1.6"/>';
    for (let i = 0; i < 9; i++) {
      const r = Math.floor(i / 3), c = i % 3;
      const x = padX + c * cellW, y = padY + r * cellH;
      svg += '<rect x="' + x + '" y="' + y + '" width="' + cellW + '" height="' + cellH + '" fill="' + (blank ? '#FFFFFF' : '#F8FAFC') + '" stroke="#64748B" stroke-width="1.4"/>';
      if (labels && labels[i]) {
        svg += '<text x="' + (x + 11) + '" y="' + (y + 14) + '" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1D4ED8">' + esc(labels[i]) + '</text>';
      }
      svg += drawMiniSolid(cells[i] || 'box', x + cellW / 2 + (labels ? 5 : 0), y + cellH / 2 + 1, 0.92, blank);
    }
    if (hasCap) {
      svg += '<text x="' + num(W / 2) + '" y="' + num(H - 7) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#475569">' + esc(v.caption) + '</text>';
    }
    svg += '</svg>';
    return '<div class="g1-box">' + svg + '</div>';
  }

  /* ---------- 등록 및 메타데이터 노출 ---------- */
  if (MathBank.visuals && typeof MathBank.visuals.register === 'function') {
    MathBank.visuals.register('solid-action-scene', renderSolidActionScene);
    MathBank.visuals.register('solid-build', renderSolidBuild);
    MathBank.visuals.register('shape-maze-path', renderShapeMazePath);
    MathBank.visuals.register('shape-card-grid', renderShapeCardGrid);
  }

  MathBank.g1 = MathBank.g1 || {};
  const U2_BUILDS = {};
  Object.keys(BUILD_PRESETS).forEach(function (k) {
    const p = BUILD_PRESETS[k];
    U2_BUILDS[k] = {
      key: k,
      name: p.name,
      counts: getBuildCounts(k, false),
      diffCounts: getBuildCounts(k, true),
      diffRole: p.diffAlt.role,
      diffDesc: p.diffAlt.desc,
      origType: p.parts[p.diffPartIdx].type,
      diffType: p.diffAlt.type
    };
  });
  MathBank.g1.U2_BUILDS = U2_BUILDS;
})(window);
