/* =========================================================
   grades/g2/bank-2-2-u6-lv34.js · 2학년 2학기 6단원 [규칙 찾기] 정석 Lv.3~4 (19종)
   - 구조화 분리 모듈: Lv.3 응용 11종 + Lv.4 ★심화 8종 (Lv.4 동일 패밀리 최대 2종 상한 준수)
   - 원형 팔찌 이음새, 곱셈표 ↘ 대각선(+3,+5,+7), 찢어진 덧셈/곱셈표, N번째 모양, 동시 출발 버스 포함
   - 선행·표현 금지: 수열 공식·수열/등차/등비 용어, 문자식(n, x, y), ÷ 기호, UI 버튼 문구 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  function fmtClock(h, m) {
    return m === 0 ? (h + '시') : (h + '시 ' + m + '분');
  }

  const SHAPES = [
    { shape: 'circle', color: '#EF4444', name: '빨강 ●' },
    { shape: 'triangle', color: '#3B82F6', name: '파랑 ▲' },
    { shape: 'square', color: '#10B981', name: '초록 ■' },
    { shape: 'star', color: '#F59E0B', name: '노랑 ★' },
    { shape: 'diamond', color: '#8B5CF6', name: '보라 ◆' },
    { shape: 'heart', color: '#EC4899', name: '분홍 ♥' }
  ];

  function uniqueChoices(rng, correct, candidates) {
    const set = [String(correct)];
    (candidates || []).forEach(function (c) {
      const s = String(c == null ? '' : c).trim();
      if (s && set.indexOf(s) === -1 && set.length < 4) set.push(s);
    });
    return rng.shuffle(set);
  }

  function makeRowBlocks(cols, rows) {
    const arr = [];
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) arr.push([c, r]);
    }
    return arr;
  }

  const templates = [
    /* ======================== LV.3 응용 (11종) ======================== */
    {
      id: 'u22_6_lv3_pattern_aabc_4unit',
      lessonIds: ['2-2-u6-l1'],
      level: 3,
      family: 'f_pat_4unit',
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const picked = rng.shuffle(SHAPES).slice(0, 4);
        const A = picked[0], B = picked[1], C = picked[2];
        const unit = [A, A, B, C];
        const hidePos = rng.pick([8, 9, 10]);
        const items = [];
        for (let i = 0; i <= hidePos; i++) {
          items.push(i === hidePos ? { blank: true, mark: '?' } : unit[i % 4]);
        }
        const ansObj = unit[hidePos % 4];
        return {
          fp: 'u22_6_aabc_' + A.shape + '_' + B.shape + '_' + hidePos,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l1',
          sourceTag: '응용 · 4개 복합 마디(A-A-B-C)',
          prompt: '규칙에 따라 모양을 늘어놓았습니다. <b>?</b>에 알맞은 모양을 고르세요.',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: uniqueChoices(rng, ansObj.name, picked.map(function (p) { return p.name; })),
          answer: ansObj.name,
          answerDisplay: ansObj.name,
          hints: [
            '같은 모양이 연달아 두 번 나오는 곳을 찾아 4개씩 끊어 보세요!',
            '(' + A.name + ', ' + A.name + ', ' + B.name + ', ' + C.name + ') 4개가 한 묶음이에요.'
          ],
          explanation: '4개 묶음(' + A.name + ', ' + A.name + ', ' + B.name + ', ' + C.name + ')이 반복되므로 ?에는 ' + ansObj.name + ' 모양이 들어갑니다.',
          parentTip: '같은 모양이 2번 이어져 나오는 복합 무늬에서는 4개씩 선을 그어 나누어 보게 하세요.'
        };
      }
    },
    {
      id: 'u22_6_lv3_bracelet_seam_check',
      lessonIds: ['2-2-u6-l2', '2-2-u6-l7'],
      level: 3,
      family: 'f_bracelet',
      layoutWidth: 'half',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const picked = rng.shuffle(SHAPES).slice(0, 4);
        const unit = picked.slice(0, 3); // 3개 마디 × 3바퀴 = 9개 → 마지막(9번째)이 unit[2]이어야 맨 위(unit[0])와 자연스럽게 이어짐!
        const items = [];
        for (let i = 0; i < 9; i++) {
          items.push(i === 8 ? { blank: true, mark: '?' } : unit[i % 3]);
        }
        const ansObj = unit[2];
        return {
          fp: 'u22_6_bseam_' + unit[0].shape + '_' + unit[1].shape + '_' + unit[2].shape,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l2',
          sourceTag: '★개념 특화 · 원형 팔찌 이음새 연속성',
          prompt: '맨 위(12시)부터 시계 방향으로 3가지 구슬이 되풀이되는 9구슬 팔찌입니다. 처음 구슬과 규칙이 끊기지 않게 이어지려면 마지막 <b>?</b> 자리에 어떤 구슬을 넣어야 할까요?',
          visual: {
            type: 'pattern-bracelet-spiral',
            mode: 'bracelet',
            title: '팔찌 이음새 완성하기',
            items: items
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ansObj.name, picked.map(function (p) { return p.name; })),
          answer: ansObj.name,
          answerDisplay: ansObj.name,
          hints: [
            '한 마디는 (' + unit.map(function (u) { return u.name; }).join(' → ') + ') 3개예요.',
            '? 바로 다음이 맨 위 첫 구슬(' + unit[0].name + ')이므로 ?에는 한 마디의 마지막 구슬인 ' + ansObj.name + ' 모양이 와야 해요!'
          ],
          explanation: '원형 팔찌는 끝과 처음이 맞닿으므로 9번째 구슬(?)이 ' + ansObj.name + '이어야 1번째 구슬(' + unit[0].name + ')로 규칙이 자연스럽게 이어집니다.',
          parentTip: '원형 무늬에서는 끝 구슬과 처음 구슬이 끊기지 않고 이어지는지 확인하는 것이 핵심입니다.'
        };
      }
    },
    {
      id: 'u22_6_lv3_grid_diagonal_color_count',
      lessonIds: ['2-2-u6-l2', '2-2-u6-l7'],
      level: 3,
      family: 'f_grid_count',
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const unit = rng.shuffle(SHAPES).slice(0, 3);
        const grid = [];
        let targetCnt = 0;
        for (let r = 0; r < 3; r++) {
          const row = [];
          for (let c = 0; c < 4; c++) {
            const obj = unit[(r + c) % 3];
            if (obj === unit[0]) targetCnt++;
            row.push(r === 2 && c >= 2 ? { blank: true, mark: '?' } : obj);
          }
          grid.push(row);
        }
        return {
          fp: 'u22_6_gcnt2d_' + unit[0].shape,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l2',
          sourceTag: '응용 · 무늬판 완성 후 개수 세기',
          prompt: '규칙에 따라 <b>?</b> 두 칸을 모두 채워 무늬판을 완성했을 때, 전체 무늬판에 들어 있는 <b>' + unit[0].name + '</b> 모양은 모두 몇 개가 될까요?',
          visual: { type: 'pattern-grid', grid: grid },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(targetCnt),
          answerDisplay: targetCnt + '개',
          hints: [
            '대각선(↙) 방향이 모두 같은 모양이라는 규칙으로 ? 두 칸을 먼저 채워 보세요.',
            '전체 12칸 중 ' + unit[0].name + ' 모양은 모두 ' + targetCnt + '개예요.'
          ],
          explanation: '빈칸을 채운 뒤 세어 보면 ' + unit[0].name + ' 모양은 모두 ' + targetCnt + '개입니다.',
          parentTip: '빈칸을 채우는 것에서 한 단계 더 나아가 완성된 판의 특정 모양 개수를 세는 응용 문항입니다.'
        };
      }
    },
    {
      id: 'u22_6_lv3_blocks_6th',
      lessonIds: ['2-2-u6-l3', '2-2-u6-l7'],
      level: 3,
      family: 'f_blocks_grow',
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const start = rng.pick([1, 2, 3]);
        const diff = rng.pick([2, 3, 4]);
        const nth = rng.pick([5, 6]);
        const c1 = start, c2 = start + diff, c3 = start + diff * 2;
        const ans = start + diff * (nth - 1);
        return {
          fp: 'u22_6_b6_' + start + '_' + diff + '_' + nth,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l3',
          sourceTag: '응용 · 먼 단계 쌓기나무 추론',
          prompt: '쌓기나무를 첫째 <b>' + c1 + '개</b>, 둘째 <b>' + c2 + '개</b>, 셋째 <b>' + c3 + '개</b>와 같은 규칙으로 계속 쌓았습니다. <b>' + (nth === 5 ? '다섯째' : '여섯째') + '</b> 모양을 쌓으려면 쌓기나무가 몇 개 필요한가요?',
          visual: {
            type: 'skip-train',
            items: [
              { val: c1 + '개' }, { val: c2 + '개' }, { val: c3 + '개' },
              { val: '4째', blank: true, mark: '4째' },
              { val: nth === 5 ? '?' : '5째', blank: true, mark: nth === 5 ? '?' : '5째' }
            ].concat(nth === 6 ? [{ val: '?', blank: true, mark: '?' }] : [])
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: [
            '단계마다 ' + diff + '개씩 늘어나요: 넷째 ' + (c3 + diff) + '개' + (nth === 6 ? (', 다섯째 ' + (c3 + diff * 2) + '개') : '') + '!',
            (nth === 5 ? '다섯째' : '여섯째') + '는 ' + ans + '개예요.'
          ],
          explanation: diff + '개씩 늘어나므로 ' + c1 + ' → ' + c2 + ' → ' + c3 + ' → ' + (c3 + diff) + ' → ' + (c3 + diff * 2) + (nth === 6 ? (' → ' + ans) : '') + '로 ' + ans + '개입니다.',
          parentTip: '공식을 외우게 하지 말고 빈칸을 한 단계씩 차례로 써 내려가며 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_6_lv3_torn_add_table',
      lessonIds: ['2-2-u6-l4', '2-2-u6-l7'],
      level: 3,
      family: 'f_add_torn',
      layoutWidth: 'half',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const r0 = rng.int(2, 7);
        const c0 = rng.int(2, 7);
        const rows = [r0, r0 + 1, r0 + 2];
        const cols = [c0, c0 + 1, c0 + 2];
        const ans = (r0 + 2) + (c0 + 2);
        return {
          fp: 'u22_6_tadd_' + r0 + '_' + c0,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l4',
          sourceTag: '응용 · 찢어진 덧셈표',
          prompt: '머리수가 가려진 덧셈표의 일부분입니다. 덧셈표의 규칙을 찾아 <b>★</b>에 알맞은 수를 구해 보세요.',
          visual: {
            type: 'add-mul-table',
            op: '+',
            hideHeaders: true,
            rows: rows,
            cols: cols,
            hideList: [
              { r: 1, c: 2, mark: '□' },
              { r: 2, c: 1, mark: '□' },
              { r: 2, c: 2, mark: '★' }
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '덧셈표는 오른쪽으로 +1, 아래쪽으로 +1, 대각선 ↘으로 +2씩 커져요!',
            '가운데 칸(' + ((r0 + 1) + (c0 + 1)) + ')에서 ↘ 대각선으로 1칸 가면 ' + ans + '이에요.'
          ],
          explanation: '덧셈표의 ↘ 대각선은 2씩 커지므로 ' + ((r0 + 1) + (c0 + 1)) + ' + 2 = ' + ans + '입니다.',
          parentTip: '머리줄이 없는 찢어진 덧셈표에서도 +1, +2 규칙을 이용하면 바로 풀 수 있습니다.'
        };
      }
    },
    {
      id: 'u22_6_lv3_odd_add_table_rule_find',
      lessonIds: ['2-2-u6-l4'],
      level: 3,
      family: 'f_add_odd',
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const sc = rng.pick([
          { key: 'odd', label: '홀수(1, 3, 5, 7, 9)', nums: [1, 3, 5, 7, 9], diag: [2, 6, 10, 14], ans: 18 },
          { key: 'ev0', label: '짝수(0, 2, 4, 6, 8)', nums: [0, 2, 4, 6, 8], diag: [0, 4, 8, 12], ans: 16 },
          { key: 'ev2', label: '짝수(2, 4, 6, 8, 10)', nums: [2, 4, 6, 8, 10], diag: [4, 8, 12, 16], ans: 20 }
        ]);
        const ans = sc.ans;
        return {
          fp: 'u22_6_oddiag_' + sc.key,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l4',
          sourceTag: '익힘 91쪽 응용 · 홀·짝 ↘ 대각선(+4)',
          prompt: sc.label + '로 만든 덧셈표에서 <b>오른쪽 아래(↘) 대각선</b> 수가 <b>' + sc.diag.join(', ') + ', ★</b>로 이어집니다. ★에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'rule-table-custom',
            op: '+',
            rows: sc.nums,
            cols: sc.nums,
            highlightCells: [
              { r: 0, c: 0, color: '#FEF08A' },
              { r: 1, c: 1, color: '#FEF08A' },
              { r: 2, c: 2, color: '#FEF08A' },
              { r: 3, c: 3, color: '#FEF08A' }
            ],
            hideList: [{ r: 4, c: 4, mark: '★' }]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '오른쪽으로 +2, 아래로 +2 커지므로 대각선(↘)으로는 4씩 커져요!',
            sc.diag[3] + ' + 4 = ' + ans + '이에요.'
          ],
          explanation: '오른쪽·아래로 2씩 커지는 덧셈표의 ↘ 대각선은 4씩 커지므로 ' + sc.diag[3] + ' + 4 = ' + ans + '입니다.',
          parentTip: '일반 덧셈표 ↘는 +2, 홀수·짝수 덧셈표 ↘는 +4가 되는 이유를 비교해 이야기해 보세요.'
        };
      }
    },
    {
      id: 'u22_6_lv3_torn_mul_table',
      lessonIds: ['2-2-u6-l5', '2-2-u6-l7'],
      level: 3,
      family: 'f_mul_torn',
      layoutWidth: 'half',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const r0 = rng.int(2, 6);
        const c0 = rng.int(3, 6);
        const rows = [r0, r0 + 1, r0 + 2];
        const cols = [c0, c0 + 1, c0 + 2];
        const ans = (r0 + 2) * (c0 + 2);
        return {
          fp: 'u22_6_tmul_' + r0 + '_' + c0,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          sourceTag: '익힘 93쪽 응용 · 찢어진 곱셈표',
          prompt: '머리수가 가려진 곱셈표의 일부분입니다. 규칙을 찾아 <b>★</b>에 알맞은 수를 구해 보세요.',
          visual: {
            type: 'add-mul-table',
            op: '×',
            hideHeaders: true,
            rows: rows,
            cols: cols,
            hideList: [{ r: 2, c: 2, mark: '★' }]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '맨 아래 가로줄의 처음 두 수(' + ((r0 + 2) * c0) + ', ' + ((r0 + 2) * (c0 + 1)) + ')의 차이는 ' + (r0 + 2) + '예요.',
            ((r0 + 2) * (c0 + 1)) + ' + ' + (r0 + 2) + ' = ' + ans + '이에요.'
          ],
          explanation: '셋째 줄은 ' + (r0 + 2) + '씩 커지는 ' + (r0 + 2) + '단이므로 ' + ((r0 + 2) * (c0 + 1)) + ' + ' + (r0 + 2) + ' = ' + ans + '입니다.',
          parentTip: '익힘 93쪽 3번 원형입니다. 가로줄 차이와 세로줄 차이 두 방향으로 검산해 보게 하세요.'
        };
      }
    },
    {
      id: 'u22_6_lv3_mul_diag_square_diff',
      lessonIds: ['2-2-u6-l5', '2-2-u6-l7'],
      level: 3,
      family: 'f_mul_diag',
      layoutWidth: 'half',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const start = rng.pick([1, 2, 3, 4]);
        const rows = [start, start + 1, start + 2, start + 3];
        const cols = [start, start + 1, start + 2, start + 3];
        const d0 = rows[0] * cols[0];
        const d1 = rows[1] * cols[1];
        const d2 = rows[2] * cols[2];
        const ans = rows[3] * cols[3];
        const gap1 = d1 - d0;
        const gap2 = d2 - d1;
        const gap3 = ans - d2;
        return {
          fp: 'u22_6_mdsq_' + start,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          sourceTag: '★개념 특화 · 교과서 140쪽 곱셈표 ↘ 대각선',
          prompt: '곱셈표의 노란 <b>오른쪽 아래(↘) 대각선</b> 수는 <b>' + d0 + ', ' + d1 + ', ' + d2 + ', ★</b>로 커집니다. 커지는 폭의 규칙을 찾아 <b>★</b>에 알맞은 수를 구해 보세요.',
          visual: {
            type: 'rule-table-custom',
            op: '×',
            rows: rows,
            cols: cols,
            highlightCells: [
              { r: 0, c: 0, color: '#FEF08A' },
              { r: 1, c: 1, color: '#FEF08A' },
              { r: 2, c: 2, color: '#FEF08A' }
            ],
            hideList: [{ r: 3, c: 3, mark: '★' }]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + ' (+' + gap1 + ', +' + gap2 + ', +' + gap3 + ')',
          hints: [
            '대각선 수가 +' + gap1 + ', +' + gap2 + '처럼 커지는 폭이 2씩 늘어나고 있어요!',
            '다음에는 +' + gap3 + ' 커지므로 ' + d2 + ' + ' + gap3 + ' = ' + ans + ' (' + rows[3] + ' × ' + cols[3] + ')이에요.'
          ],
          explanation: '커지는 수가 +' + gap1 + ', +' + gap2 + ', +' + gap3 + '으로 2씩 늘어나므로 ★ = ' + d2 + ' + ' + gap3 + ' = ' + ans + '입니다.',
          parentTip: '교과서 140쪽 색칠된 대각선(1, 4, 9, 16, 25… → +3, +5, +7, +9 규칙) 발견 활동입니다.'
        };
      }
    },
    {
      id: 'u22_6_lv3_seat_row_rule',
      lessonIds: ['2-2-u6-l6'],
      level: 3,
      family: 'f_seat_rule',
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const perRow = rng.pick([4, 5]);
        const targetRow = rng.int(4, 6);
        const colPos = rng.int(1, perRow);
        const ans = (targetRow - 1) * perRow + colPos;
        const row1 = [], row2 = [];
        for (let k = 1; k <= perRow; k++) { row1.push(k); row2.push(perRow + k); }
        return {
          fp: 'u22_6_seat_' + perRow + '_' + targetRow + '_' + colPos,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          sourceTag: '익힘 95쪽 응용 · 의자 번호 구하기',
          prompt: '공연장 의자에 한 줄에 <b>' + perRow + '개씩</b> 1번부터 차례로 번호를 붙였습니다. <b>' + targetRow + '번째 줄의 왼쪽에서 ' + colPos + '번째</b> 의자 번호는 몇 번인가요?',
          visual: { type: 'skip-grid-2d', hintRow: '오른쪽 +1', hintCol: '아래줄 +' + perRow, grid: [row1, row2] },
          inputType: 'keypad',
          answerUnit: '번',
          answer: String(ans),
          answerDisplay: ans + '번',
          hints: [
            (targetRow - 1) + '번째 줄 끝 번호는 ' + perRow + ' × ' + (targetRow - 1) + ' = ' + ((targetRow - 1) * perRow) + '번이에요.',
            '거기서 ' + colPos + '번째이므로 ' + ((targetRow - 1) * perRow) + ' + ' + colPos + ' = ' + ans + '번이에요.'
          ],
          explanation: (targetRow - 1) + '줄까지 ' + ((targetRow - 1) * perRow) + '개이고 ' + colPos + '번째 자리이므로 ' + ans + '번입니다.',
          parentTip: '앞 줄의 마지막 번호(곱셈구구)를 먼저 찾은 뒤 왼쪽에서 세는 전략이 아주 명쾌합니다.'
        };
      }
    },
    {
      id: 'u22_6_lv3_bus_nth_depart',
      lessonIds: ['2-2-u6-l6'],
      level: 3,
      family: 'f_bus_time',
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const isWeekday = rng.bool();
        const gap = isWeekday ? 15 : 20;
        const label = isWeekday ? '평일(15분 간격)' : '주말(20분 간격)';
        const startH = rng.pick([8, 9]);
        const nth = isWeekday ? rng.pick([5, 6, 7]) : rng.pick([4, 5, 6]);
        const totalMin = (nth - 1) * gap;
        const h = startH + Math.floor(totalMin / 60);
        const m = totalMin % 60;
        const ans = fmtClock(h, m);
        const mkTime = function (deltaMin) {
          const tm = startH * 60 + Math.max(0, totalMin + deltaMin);
          return fmtClock(Math.floor(tm / 60), tm % 60);
        };
        const candTimes = [mkTime(gap), mkTime(-gap), mkTime(10), mkTime(-10), mkTime(30)]
          .filter(function (t) { return t !== ans; });
        return {
          fp: 'u22_6_busn_' + gap + '_' + startH + '_' + nth,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          sourceTag: '익힘 95쪽 응용 · 몇 번째 버스 시각',
          prompt: label + ' 버스가 첫차 <b>' + startH + '시 정각</b>부터 일정한 간격으로 출발합니다. <b>' + nth + '번째 버스</b>가 출발하는 시각은 언제인가요?',
          visual: {
            type: 'skip-train',
            items: [
              { val: startH + ':00' },
              { val: startH + ':' + gap },
              { val: startH + ':' + (gap * 2) },
              { val: nth + '째 □', blank: true }
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, candTimes),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '첫차가 ' + startH + '시 정각이므로 ' + nth + '번째 버스는 ' + gap + '분이 ' + (nth - 1) + '번 지난 시각(' + totalMin + '분 뒤)이에요!',
            '60분 = 1시간으로 바꾸어 더하면 ' + ans + '예요.'
          ],
          explanation: startH + '시에서 ' + gap + '분씩 ' + (nth - 1) + '번(=' + totalMin + '분) 지나면 ' + ans + '입니다.',
          parentTip: '첫차가 시작 시각이므로 간격이 (차례 − 1)번 지남에 주의하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_6_lv3_growing_diff_seq',
      lessonIds: ['2-2-u6-l7'],
      level: 3,
      family: 'f_diff_grow',
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const start = rng.int(1, 5);
        const n0 = start;
        const n1 = n0 + 1;
        const n2 = n1 + 2;
        const n3 = n2 + 3;
        const n4 = n3 + 4;
        const ans = n4 + 5;
        return {
          fp: 'u22_6_gdiff_' + start,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l7',
          sourceTag: '응용 · 커지는 폭이 변하는 규칙',
          prompt: '수의 배열에서 규칙을 찾아 <b>□</b> 안에 알맞은 수를 구해 보세요.',
          visual: {
            type: 'skip-train',
            items: [n0, n1, n2, n3, n4].map(function (v) { return { val: String(v) }; }).concat([{ val: '□', blank: true }])
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '이웃한 두 수의 차이를 차례로 적으면 +1, +2, +3, +4씩 커지고 있어요!',
            '다음에는 +5 커지므로 ' + n4 + ' + 5 = ' + ans + '이에요.'
          ],
          explanation: '커지는 수가 +1, +2, +3, +4, +5로 1씩 늘어나므로 ' + n4 + ' + 5 = ' + ans + '입니다.',
          parentTip: '같은 수씩 커지지 않을 때는 화살표 위에 +1, +2, +3, +4를 적어 보면 숨은 규칙이 드러납니다.'
        };
      }
    },

    /* ======================== LV.4 ★심화 (8종 · 패밀리 최대 2종) ======================== */
    {
      id: 'u22_6_lv4_nth_shape_bundle',
      lessonIds: ['2-2-u6-l1', '2-2-u6-l7'],
      level: 4,
      family: 'f_nth_shape',
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const unitLen = rng.pick([3, 4]);
        const picked = rng.shuffle(SHAPES).slice(0, 4);
        const unit = picked.slice(0, unitLen);
        const mult = rng.int(4, 6);
        const rem = rng.int(1, unitLen - 1);
        const nth = unitLen * mult + rem;
        const ansObj = unit[rem - 1];
        const items = [];
        for (let i = 0; i < unitLen * 2; i++) items.push(unit[i % unitLen]);
        return {
          fp: 'u22_6_nths_' + unitLen + '_' + nth + '_' + unit[0].shape,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l1',
          sourceTag: '★심화 · 먼 차례 모양 추론',
          prompt: '그림과 같은 규칙으로 모양을 계속 늘어놓을 때, 처음부터 <b>' + nth + '번째</b>에 놓일 모양은 무엇인가요?',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: uniqueChoices(rng, ansObj.name, picked.map(function (p) { return p.name; })),
          answer: ansObj.name,
          answerDisplay: ansObj.name,
          hints: [
            unitLen + '개씩 한 묶음이므로 ' + unitLen + ' × ' + mult + ' = ' + (unitLen * mult) + '번째에서 한 묶음이 딱 끝나요.',
            nth + '번째는 새 묶음의 ' + rem + '번째 모양인 ' + ansObj.name + '이에요.'
          ],
          explanation: unitLen + '개씩 반복되므로 ' + (unitLen * mult) + '번째까지 ' + mult + '묶음이 끝나고, ' + nth + '번째는 다음 묶음의 ' + rem + '번째 모양인 ' + ansObj.name + '입니다.',
          parentTip: '나눗셈 대신 곱셈구구로 가장 가까운 묶음 끝(' + (unitLen * mult) + '번째)을 찾고 몇 칸 더 가는지 세게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_6_lv4_grid_far_cell',
      lessonIds: ['2-2-u6-l2', '2-2-u6-l7'],
      level: 4,
      family: 'f_grid_far',
      layoutWidth: 'half',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const unit = rng.shuffle(SHAPES).slice(0, 3);
        const extra = SHAPES.find(function (s) { return unit.indexOf(s) === -1; });
        const targetR = rng.pick([4, 5]);
        const targetC = rng.pick([3, 4]);
        const ansObj = unit[((targetR - 1) + (targetC - 1)) % 3];
        const grid = [];
        for (let r = 0; r < 3; r++) {
          const row = [];
          for (let c = 0; c < 4; c++) row.push(unit[(r + c) % 3]);
          grid.push(row);
        }
        return {
          fp: 'u22_6_gfar_' + unit[0].shape + '_' + targetR + '_' + targetC,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l2',
          sourceTag: '★심화 · 2차원 무늬 아래 줄 추론',
          prompt: '무늬판을 같은 규칙으로 아래로 계속 이어 붙일 때, <b>' + targetR + '째 줄의 왼쪽에서 ' + targetC + '번째</b> 칸에 놓일 모양은 무엇인가요?',
          visual: { type: 'pattern-grid', grid: grid },
          inputType: 'choice',
          choices: uniqueChoices(rng, ansObj.name, unit.map(function (u) { return u.name; }).concat([extra.name])),
          answer: ansObj.name,
          answerDisplay: ansObj.name,
          hints: [
            '3줄마다 같은 줄이 되풀이되므로 ' + targetR + '째 줄은 ' + (targetR - 3) + '째 줄과 완전히 같아요!'
          ],
          explanation: '3줄마다 같은 줄이 되풀이되므로 ' + targetR + '째 줄 ' + targetC + '번째 칸은 ' + ansObj.name + '입니다.',
          parentTip: '3가지 모양이 한 칸씩 밀리면 4번째 줄이 1번째 줄과 똑같아진다는 주기성을 발견하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_6_lv4_blocks_total_sum',
      lessonIds: ['2-2-u6-l3', '2-2-u6-l7'],
      level: 4,
      family: 'f_blocks_sum',
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const step = rng.pick([2, 3]);
        const c1 = step, c2 = step * 2, c3 = step * 3, c4 = step * 4;
        const total = c1 + c2 + c3 + c4;
        const steps = [
          { label: '첫째 (' + c1 + '개)', blocks: makeRowBlocks(1, step) },
          { label: '둘째 (' + c2 + '개)', blocks: makeRowBlocks(2, step) },
          { label: '셋째 (' + c3 + '개)', blocks: makeRowBlocks(3, step) }
        ];
        return {
          fp: 'u22_6_btot_' + step,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l3',
          sourceTag: '★심화 · 누적 쌓기나무 합계',
          prompt: '규칙에 따라 첫째부터 <b>넷째 모양까지 모두</b> 만들려면 쌓기나무는 <b>모두 합쳐 몇 개</b>가 필요한가요?',
          visual: { type: 'block-steps', steps: steps },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(total),
          answerDisplay: total + '개',
          hints: [
            '넷째 모양 하나만 묻는 게 아니라 첫째~넷째를 모두 합친 개수예요!',
            c1 + ' + ' + c2 + ' + ' + c3 + ' + ' + c4 + ' = ' + total + '개예요.'
          ],
          explanation: '첫째(' + c1 + ') + 둘째(' + c2 + ') + 셋째(' + c3 + ') + 넷째(' + c4 + ') = ' + total + '개입니다.',
          parentTip: '‘넷째 모양의 개수’와 ‘첫째~넷째까지 모두 합친 개수’를 구분해서 읽는 독해력이 중요합니다.'
        };
      }
    },
    {
      id: 'u22_6_lv4_add_table_sum_two',
      lessonIds: ['2-2-u6-l4', '2-2-u6-l7'],
      level: 4,
      family: 'f_add_infer',
      layoutWidth: 'half',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const r0 = rng.int(2, 6);
        const c0 = rng.int(2, 6);
        const rows = [r0, r0 + 1, r0 + 2];
        const cols = [c0, c0 + 1, c0 + 2];
        const vA = r0 + (c0 + 2);
        const vB = (r0 + 2) + (c0 + 1);
        const ans = vA + vB;
        return {
          fp: 'u22_6_at2sum_' + r0 + '_' + c0,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l4',
          sourceTag: '★심화 · 찢어진 덧셈표 두 빈칸 합',
          prompt: '덧셈표의 일부분입니다. 규칙을 찾아 <b>㉠과 ㉡에 알맞은 수의 합</b>을 구해 보세요.',
          visual: {
            type: 'add-mul-table',
            op: '+',
            hideHeaders: true,
            rows: rows,
            cols: cols,
            hideList: [{ r: 0, c: 2, mark: '㉠' }, { r: 2, c: 1, mark: '㉡' }]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + ' (㉠=' + vA + ', ㉡=' + vB + ')',
          hints: [
            '오른쪽으로 +1 규칙을 쓰면 ㉠ = ' + vA + ', ㉡ = ' + vB + '예요.',
            '㉠ + ㉡ = ' + vA + ' + ' + vB + ' = ' + ans + '이에요.'
          ],
          explanation: '㉠ = ' + vA + ', ㉡ = ' + vB + '이므로 ㉠ + ㉡ = ' + ans + '입니다.',
          parentTip: '두 빈칸의 값을 각각 구한 뒤 마지막에 합을 구하는지 차를 구하는지 다시 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_6_lv4_mul_table_cross_find',
      lessonIds: ['2-2-u6-l5', '2-2-u6-l7'],
      level: 4,
      family: 'f_mul_infer',
      layoutWidth: 'half',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const r0 = rng.int(2, 6);
        const c0 = rng.int(2, 6);
        const rows = [r0, r0 + 1, r0 + 2];
        const cols = [c0, c0 + 1, c0 + 2];
        const vA = r0 * (c0 + 2);
        const vB = (r0 + 2) * (c0 + 2);
        const ans = vB - vA;
        return {
          fp: 'u22_6_mt2d_' + r0 + '_' + c0,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          sourceTag: '★심화 · 찢어진 곱셈표 두 빈칸 차',
          prompt: '곱셈표의 일부분입니다. 규칙을 찾아 <b>㉡ − ㉠</b>을 구해 보세요.',
          visual: {
            type: 'add-mul-table',
            op: '×',
            hideHeaders: true,
            rows: rows,
            cols: cols,
            hideList: [{ r: 0, c: 2, mark: '㉠' }, { r: 2, c: 2, mark: '㉡' }]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + ' (㉡=' + vB + ', ㉠=' + vA + ')',
          hints: [
            '첫째 가로줄은 ' + r0 + '씩 커지므로 ㉠ = ' + vA + ', 셋째 가로줄은 ' + (r0 + 2) + '씩 커지므로 ㉡ = ' + vB + '예요.',
            '㉡ − ㉠ = ' + vB + ' − ' + vA + ' = ' + ans + '이에요.'
          ],
          explanation: '㉠ = ' + vA + ', ㉡ = ' + vB + '이므로 ㉡ − ㉠ = ' + ans + '입니다.',
          parentTip: '같은 세로줄에서 2칸 내려가면 세로줄 단(' + (c0 + 2) + ')의 2배만큼 커진다는 것도 함께 발견해 보세요.'
        };
      }
    },
    {
      id: 'u22_6_lv4_hundred_chart_far',
      lessonIds: ['2-2-u6-l6', '2-2-u6-l7'],
      level: 4,
      family: 'f_life_far',
      layoutWidth: 'half',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const base = rng.int(12, 45);
        const downSteps = rng.int(2, 4);
        const rightSteps = rng.int(1, 3);
        const ans = base + downSteps * 10 + rightSteps;
        return {
          fp: 'u22_6_100f_' + base + '_' + downSteps + '_' + rightSteps,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          sourceTag: '★심화 · 수 배열표 복합 이동',
          prompt: '1부터 100까지의 수 배열표에서 <b>' + base + '</b>에서 <b>아래로 ' + downSteps + '칸</b>, 다시 <b>오른쪽으로 ' + rightSteps + '칸</b> 이동한 자리에 있는 수는 얼마인가요?',
          visual: {
            type: 'clue-box',
            title: '1~100 수 배열표 이동 규칙',
            clues: [
              '출발하는 수: <b>' + base + '</b>',
              '아래로 1칸 가면 <b>10씩 커집니다</b> → 아래로 ' + downSteps + '칸',
              '오른쪽으로 1칸 가면 <b>1씩 커집니다</b> → 오른쪽으로 ' + rightSteps + '칸'
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            base + ' + ' + (downSteps * 10) + ' = ' + (base + downSteps * 10) + ', 여기에 ' + ko.w(rightSteps, '을/를') + ' 더하면 ' + ans + '이에요.'
          ],
          explanation: base + ' + ' + (downSteps * 10) + ' + ' + rightSteps + ' = ' + ans + '입니다.',
          parentTip: '아래로 이동 = 십의 자리 증가, 오른쪽으로 이동 = 일의 자리 증가로 연결해 주세요.'
        };
      }
    },
    {
      id: 'u22_6_lv4_bus_same_depart_time',
      lessonIds: ['2-2-u6-l6', '2-2-u6-l7'],
      level: 4,
      family: 'f_bus_sync',
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const startH = rng.pick([8, 9, 10]);
        const ans = (startH + 1) + '시';
        return {
          fp: 'u22_6_bussame_' + startH,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          sourceTag: '익힘 95쪽 심화 · 두 버스 동시 출발',
          prompt: '가 버스는 <b>15분마다</b>, 나 버스는 <b>20분마다</b> 출발합니다. 두 버스가 <b>' + startH + '시 정각</b>에 동시에 출발했다면, 두 버스가 <b>다시 처음으로 동시에 출발하는 시각</b>은 언제인가요?',
          visual: {
            type: 'info-table',
            headers: ['버스', '1회', '2회', '3회'],
            rows: [
              ['가 (15분마다)', startH + ':00', startH + ':15', startH + ':30'],
              ['나 (20분마다)', startH + ':00', startH + ':20', startH + ':40']
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [startH + '시 45분', (startH + 1) + '시 15분', (startH + 1) + '시 20분']),
          answer: ans,
          answerDisplay: ans + ' (60분 뒤)',
          hints: [
            '가 버스(0, 15, 30, 45, 60분)와 나 버스(0, 20, 40, 60분)가 처음 만나는 시간은 60분(= 1시간) 뒤예요!'
          ],
          explanation: '가 버스(15, 30, 45, 60분)와 나 버스(20, 40, 60분)가 처음 만나는 시각은 60분 뒤인 ' + ans + '입니다.',
          parentTip: '출발 시각을 차례로 나열해 처음으로 겹치는 시각을 찾는 2학년 수준의 규칙 추론입니다.'
        };
      }
    },
    {
      id: 'u22_6_lv4_dual_pattern_seq',
      lessonIds: ['2-2-u6-l7'],
      level: 4,
      family: 'f_dual_seq',
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const start = rng.int(2, 10);
        const a = rng.pick([2, 3]);
        const b = rng.pick([5, 6, 7]);
        const seq = [start, start + a, start + a + b, start + 2 * a + b, start + 2 * a + 2 * b];
        const ans = seq[4] + a;
        return {
          fp: 'u22_6_alt_' + start + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l7',
          sourceTag: '★심화 · 번갈아 커지는 규칙',
          prompt: '수의 배열에서 숨은 규칙을 찾아 <b>□</b> 안에 알맞은 수를 구해 보세요.',
          visual: {
            type: 'skip-train',
            items: seq.map(function (v) { return { val: String(v) }; }).concat([{ val: '□', blank: true }])
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '이웃한 두 수의 차이가 +' + a + ', +' + b + ', +' + a + ', +' + b + '로 번갈아 나와요!',
            '다음에는 +' + a + ' 차례이므로 ' + seq[4] + ' + ' + a + ' = ' + ans + '이에요.'
          ],
          explanation: '+' + ko.w(a, '과/와') + ' +' + ko.w(b, '이/가') + ' 번갈아 나타나는 규칙이므로 ' + seq[4] + ' + ' + a + ' = ' + ans + '입니다.',
          parentTip: '화살표 위에 차이를 차례로 적으면 번갈아 커지는 규칙이 한눈에 보입니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-2-u6', templates);
})(window);
