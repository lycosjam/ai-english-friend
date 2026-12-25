/* =========================================================
   grades/g1/visuals-g1-ext.js · 초등 1학년 확장 SVG 도판 플러그인
   - 기존 visuals-g1.js(15종) 무수정 유지, 신규 도판만 독립 등록
   - 1-1-u1(9까지의 수): finger-count, card-flip-69, pivot-compare-ring, color-dots-blank
   - 인앱(340px)·산던전(304px)·A4 PDF(336px/688px) 겹침·잘림 0 기준
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---------------------------------------------------------
     1. finger-count · 펼친 손가락 세기 (0~5, 익힘 16쪽 원형)
     props: { count: 0..5, caption?: string }
     --------------------------------------------------------- */
  function renderFingerCount(v) {
    const cnt = Math.max(0, Math.min(5, Number(v && v.count) || 0));
    const hasCap = !!(v && v.caption);
    const W = 160;
    const H = hasCap ? 116 : 96;
    const skin = '#FDE68A';
    const skinDark = '#FCD34D';
    const stroke = '#B45309';

    let svg = '<svg class="g1-svg g1-finger-count" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="펼친 손가락 ' + cnt + '개">';
    svg += '<rect x="6" y="4" width="' + (W - 12) + '" height="88" rx="14" fill="#FFFBEB" stroke="#FDE68A" stroke-width="1.6"/>';

    if (cnt === 0) {
      // 주먹 쥔 손 (펼친 손가락 0개)
      svg += '<rect x="52" y="34" width="56" height="44" rx="18" fill="' + skin + '" stroke="' + stroke + '" stroke-width="2.2"/>';
      // 접힌 네 손가락 마디
      svg += '<rect x="55" y="36" width="12" height="19" rx="5" fill="' + skinDark + '" stroke="' + stroke + '" stroke-width="1.6"/>';
      svg += '<rect x="68" y="34" width="12" height="21" rx="5" fill="' + skinDark + '" stroke="' + stroke + '" stroke-width="1.6"/>';
      svg += '<rect x="81" y="35" width="12" height="20" rx="5" fill="' + skinDark + '" stroke="' + stroke + '" stroke-width="1.6"/>';
      svg += '<rect x="94" y="38" width="11" height="17" rx="5" fill="' + skinDark + '" stroke="' + stroke + '" stroke-width="1.6"/>';
      // 가로질러 접은 엄지
      svg += '<rect x="52" y="51" width="32" height="12" rx="6" fill="' + skin + '" stroke="' + stroke + '" stroke-width="1.8"/>';
      // 손목
      svg += '<rect x="64" y="75" width="32" height="12" rx="4" fill="' + skin + '" stroke="' + stroke + '" stroke-width="1.8"/>';
    } else {
      // 손바닥
      svg += '<rect x="54" y="44" width="52" height="36" rx="14" fill="' + skin + '" stroke="' + stroke + '" stroke-width="2.2"/>';
      svg += '<rect x="65" y="76" width="30" height="11" rx="4" fill="' + skin + '" stroke="' + stroke + '" stroke-width="1.8"/>';

      // 펼친 손가락 배치: [검지, 중지, 약지, 새끼, 엄지] 순서로 자연스럽게 표현
      // 1: 검지 / 2: 검지+중지 / 3: 검지+중지+약지 / 4: 4손가락 / 5: 엄지+4손가락
      const upIdx = cnt >= 1;
      const upMid = cnt >= 2;
      const upRing = cnt >= 3;
      const upPinky = cnt >= 4;
      const upThumb = cnt >= 5;

      // 검지 (x=56)
      if (upIdx) {
        svg += '<rect x="56" y="14" width="11" height="34" rx="5.5" fill="' + skin + '" stroke="' + stroke + '" stroke-width="1.8"/>';
      } else {
        svg += '<rect x="56" y="42" width="11" height="14" rx="5" fill="' + skinDark + '" stroke="' + stroke + '" stroke-width="1.5"/>';
      }
      // 중지 (x=69)
      if (upMid) {
        svg += '<rect x="69" y="10" width="11" height="38" rx="5.5" fill="' + skin + '" stroke="' + stroke + '" stroke-width="1.8"/>';
      } else {
        svg += '<rect x="69" y="42" width="11" height="14" rx="5" fill="' + skinDark + '" stroke="' + stroke + '" stroke-width="1.5"/>';
      }
      // 약지 (x=82)
      if (upRing) {
        svg += '<rect x="82" y="14" width="11" height="34" rx="5.5" fill="' + skin + '" stroke="' + stroke + '" stroke-width="1.8"/>';
      } else {
        svg += '<rect x="82" y="42" width="11" height="14" rx="5" fill="' + skinDark + '" stroke="' + stroke + '" stroke-width="1.5"/>';
      }
      // 새끼 (x=95)
      if (upPinky) {
        svg += '<rect x="95" y="21" width="10" height="27" rx="5" fill="' + skin + '" stroke="' + stroke + '" stroke-width="1.8"/>';
      } else {
        svg += '<rect x="95" y="44" width="10" height="13" rx="4.5" fill="' + skinDark + '" stroke="' + stroke + '" stroke-width="1.5"/>';
      }
      // 엄지 (왼쪽)
      if (upThumb) {
        svg += '<path d="M55 58 L39 44 Q35 40 39 36 Q43 33 47 37 L57 48 Z" fill="' + skin + '" stroke="' + stroke + '" stroke-width="1.8" stroke-linejoin="round"/>';
      } else {
        svg += '<rect x="53" y="55" width="24" height="11" rx="5.5" fill="' + skinDark + '" stroke="' + stroke + '" stroke-width="1.6"/>';
      }
    }

    if (hasCap) {
      svg += '<text x="' + (W / 2) + '" y="109" text-anchor="middle" font-size="12" font-weight="800" fill="#475569">' + esc(v.caption) + '</text>';
    }
    svg += '</svg>';
    return '<div class="g1-box">' + svg + '</div>';
  }

  /* ---------------------------------------------------------
     2. card-flip-69 · 6(육)↔9(구) 카드 뒤집기 비교 (교과서 23쪽 원형)
     props: { shown: 6|9, flipped?: true, leftLabel?: string, rightLabel?: string }
     --------------------------------------------------------- */
  function renderCardFlip69(v) {
    const shown = (Number(v && v.shown) === 9) ? 9 : 6;
    const leftLabel = (v && v.leftLabel) || '바르게 놓은 카드';
    const rightLabel = (v && v.rightLabel) || '거꾸로 든 카드';
    const W = 248;
    const H = 108;

    let svg = '<svg class="g1-svg g1-card-flip" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="6과 9 카드 방향 비교">';

    // 왼쪽 카드 (바른 방향: 아래쪽 기준선)
    svg += '<rect x="18" y="24" width="84" height="72" rx="12" fill="#ECFDF5" stroke="#10B981" stroke-width="2.4"/>';
    svg += '<text x="60" y="16" text-anchor="middle" font-size="11.5" font-weight="800" fill="#047857">' + esc(leftLabel) + '</text>';
    svg += '<text x="60" y="72" text-anchor="middle" font-size="38" font-weight="900" fill="#0F172A">' + shown + '</text>';
    svg += '<line x1="42" y1="84" x2="78" y2="84" stroke="#059669" stroke-width="3.5" stroke-linecap="round"/>';

    // 가운데 회전 화살표
    svg += '<text x="124" y="64" text-anchor="middle" font-size="18" font-weight="900" fill="#64748B">↻</text>';

    // 오른쪽 카드 (180도 뒤집은 방향: 기준선이 위쪽으로 올라감)
    svg += '<rect x="146" y="24" width="84" height="72" rx="12" fill="#FEF2F2" stroke="#EF4444" stroke-width="2.4" stroke-dasharray="5 3"/>';
    svg += '<text x="188" y="16" text-anchor="middle" font-size="11.5" font-weight="800" fill="#B91C1C">' + esc(rightLabel) + '</text>';
    svg += '<g transform="rotate(180 188 60)">';
    svg += '<text x="188" y="72" text-anchor="middle" font-size="38" font-weight="900" fill="#0F172A">' + shown + '</text>';
    svg += '<line x1="170" y1="84" x2="206" y2="84" stroke="#DC2626" stroke-width="3.5" stroke-linecap="round"/>';
    svg += '</g>';

    svg += '</svg>';
    return '<div class="g1-box">' + svg + '</div>';
  }

  /* ---------------------------------------------------------
     3. pivot-compare-ring · 가운데 수 기준 크기 비교 (익힘 19쪽 4번 원형)
     props: { pivot: number, nums: [a,b,c,d], paperColoring?: boolean, caption?: string }
     --------------------------------------------------------- */
  function renderPivotCompareRing(v) {
    const pivot = (v && v.pivot != null) ? v.pivot : 5;
    const nums = (v && Array.isArray(v.nums) && v.nums.length) ? v.nums.slice(0, 4) : [2, 4, 7, 8];
    const paper = !!(v && v.paperColoring);
    const hasCap = !!(v && v.caption);
    const W = 240;
    const H = hasCap ? 156 : 136;
    const cx = 120, cy = 68;
    const spots = [
      { x: 46, y: 34 },
      { x: 194, y: 34 },
      { x: 46, y: 102 },
      { x: 194, y: 102 }
    ];

    let svg = '<svg class="g1-svg g1-pivot-ring" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="가운데 수 ' + esc(pivot) + ' 기준 비교">';

    // 연결선
    spots.forEach(function (pt, i) {
      if (i >= nums.length) return;
      svg += '<line x1="' + cx + '" y1="' + cy + '" x2="' + pt.x + '" y2="' + pt.y + '" stroke="#CBD5E1" stroke-width="2.4"/>';
    });

    // 바깥 4개 수
    spots.forEach(function (pt, i) {
      if (i >= nums.length) return;
      const fill = paper ? '#FFFFFF' : '#F8FAFC';
      const stroke = paper ? '#334155' : '#64748B';
      svg += '<circle cx="' + pt.x + '" cy="' + pt.y + '" r="21" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2.2"/>';
      svg += '<text x="' + pt.x + '" y="' + (pt.y + 7) + '" text-anchor="middle" font-size="20" font-weight="900" fill="#0F172A">' + esc(nums[i]) + '</text>';
    });

    // 가운데 기준 수
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="25" fill="#FEF3C7" stroke="#D97706" stroke-width="3"/>';
    svg += '<text x="' + cx + '" y="' + (cy + 8) + '" text-anchor="middle" font-size="23" font-weight="900" fill="#92400E">' + esc(pivot) + '</text>';

    if (hasCap) {
      svg += '<text x="' + (W / 2) + '" y="148" text-anchor="middle" font-size="11.5" font-weight="800" fill="#475569">' + esc(v.caption) + '</text>';
    }
    svg += '</svg>';
    return '<div class="g1-box">' + svg + '</div>';
  }

  /* ---------------------------------------------------------
     4. color-dots-blank · 지필(PDF) 색칠 · 기수/서수 비교 · 순서 잇기
     props:
       - mode: 'single' | 'pair-ord' | 'seq-path'
       - count: 5 | 9 | 10
       - labels?: [string, string] (pair-ord 행 라벨)
       - endLabels?: [string, string] (pair-ord 앞/뒤 라벨)
       - givenNums?: Array<number|null> (seq-path 9칸 숫자, null이면 빈칸)
     --------------------------------------------------------- */
  function renderColorDotsBlank(v) {
    const mode = (v && v.mode) || 'single';

    if (mode === 'pair-ord') {
      const cnt = Math.max(5, Math.min(9, Number(v && v.count) || 7));
      const labels = (v && Array.isArray(v.labels) && v.labels.length >= 2) ? v.labels : ['다섯', '다섯째'];
      const endLabels = (v && Array.isArray(v.endLabels) && v.endLabels.length >= 2) ? v.endLabels : ['앞', '뒤'];
      const labW = 58;
      const gap = 25;
      const r = 10;
      const startX = labW + 16;
      const W = startX + (cnt - 1) * gap + 22;
      const H = 104;

      let svg = '<svg class="g1-svg g1-color-dots" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="개수와 순서 색칠 비교">';
      svg += '<text x="' + startX + '" y="16" text-anchor="middle" font-size="11.5" font-weight="900" fill="#2563EB">' + esc(endLabels[0]) + '</text>';
      svg += '<text x="' + (startX + (cnt - 1) * gap) + '" y="16" text-anchor="middle" font-size="11.5" font-weight="900" fill="#64748B">' + esc(endLabels[1]) + '</text>';

      [42, 80].forEach(function (ry, rowIdx) {
        svg += '<text x="' + (labW - 4) + '" y="' + (ry + 5) + '" text-anchor="end" font-size="13" font-weight="900" fill="#0F172A">' + esc(labels[rowIdx]) + '</text>';
        for (let i = 0; i < cnt; i++) {
          const cx = startX + i * gap;
          svg += '<circle cx="' + cx + '" cy="' + ry + '" r="' + r + '" fill="#FFFFFF" stroke="#475569" stroke-width="2"/>';
        }
      });
      svg += '</svg>';
      return '<div class="g1-box">' + svg + '</div>';
    }

    if (mode === 'seq-path') {
      const cells = (v && Array.isArray(v.givenNums) && v.givenNums.length)
        ? v.givenNums.slice(0, 9)
        : [1, null, 3, null, 5, 6, null, 8, 9];
      const W = 280;
      const H = 104;
      // 1~5 윗줄(왼->오), 6~9 아랫줄(오->왼 S자 연결)
      const coords = [
        [34, 28], [88, 28], [142, 28], [196, 28], [250, 28],
        [250, 76], [196, 76], [142, 76], [88, 76]
      ];
      let svg = '<svg class="g1-svg g1-seq-path" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="1부터 9까지 순서 잇기">';
      for (let i = 0; i < cells.length - 1; i++) {
        svg += '<line x1="' + coords[i][0] + '" y1="' + coords[i][1] + '" x2="' + coords[i + 1][0] + '" y2="' + coords[i + 1][1] + '" stroke="#94A3B8" stroke-width="2.4" stroke-dasharray="5 4"/>';
      }
      for (let i = 0; i < cells.length; i++) {
        const pt = coords[i];
        const val = cells[i];
        const isBlank = (val === null || val === undefined || val === '');
        svg += '<circle cx="' + pt[0] + '" cy="' + pt[1] + '" r="17" fill="' + (isBlank ? '#FFFFFF' : '#EFF6FF') + '" stroke="' + (isBlank ? '#334155' : '#2563EB') + '" stroke-width="2.2"/>';
        if (!isBlank) {
          svg += '<text x="' + pt[0] + '" y="' + (pt[1] + 6) + '" text-anchor="middle" font-size="16" font-weight="900" fill="#1E3A8A">' + esc(val) + '</text>';
        }
      }
      svg += '</svg>';
      return '<div class="g1-box">' + svg + '</div>';
    }

    // mode === 'single': 5칸 또는 10칸(2행×5열) 색칠 도판
    const cnt = (Number(v && v.count) === 10) ? 10 : 5;
    const rows = cnt === 10 ? 2 : 1;
    const cols = 5;
    const stepX = 44;
    const stepY = 40;
    const W = cols * stepX + 16;
    const H = rows * stepY + 18;
    let svg = '<svg class="g1-svg g1-color-dots" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="수만큼 색칠하기 ' + cnt + '칸">';
    svg += '<rect x="6" y="6" width="' + (W - 12) + '" height="' + (H - 12) + '" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.8"/>';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = 30 + c * stepX;
        const cy = 29 + r * stepY;
        svg += '<circle cx="' + cx + '" cy="' + cy + '" r="14" fill="#FFFFFF" stroke="#475569" stroke-width="2.2"/>';
      }
    }
    svg += '</svg>';
    return '<div class="g1-box">' + svg + '</div>';
  }

  /* ---------------------------------------------------------
     등록
     --------------------------------------------------------- */
  const reg = MathBank.visuals && MathBank.visuals.register ? MathBank.visuals.register : function () {};
  reg('finger-count', renderFingerCount);
  reg('card-flip-69', renderCardFlip69);
  reg('pivot-compare-ring', renderPivotCompareRing);
  reg('color-dots-blank', renderColorDotsBlank);
})(window);
