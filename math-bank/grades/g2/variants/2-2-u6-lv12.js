/* =========================================================
   js/variants/2-2-u6-lv12.js · 2학년 2학기 6단원 [규칙 찾기] 변형·오개념 Lv.1~2 (8종)
   - 선행 금지: 등차·등비수열 공식, 문자식(n, x, y), 나눗셈 나머지 식(÷) 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  const TILES = [
    { shape: 'circle', color: '#EF4444', name: '빨간 동그라미' },
    { shape: 'square', color: '#3B82F6', name: '파란 네모' },
    { shape: 'triangle', color: '#10B981', name: '초록 세모' },
    { shape: 'star', color: '#F59E0B', name: '노란 별' }
  ];

  function stairBlocks(step) {
    const out = [];
    for (let c = 0; c < step; c++) {
      for (let r = 0; r <= c; r++) out.push([c, r]);
    }
    return out;
  }

  MathBank.helpers.registerVariants('2-2-u6', [
    /* ==================== Lv.1 기본변형 (4종) ==================== */
    {
      id: 'u22_6_v1_repr_add_table_cell',
      lessonIds: ['2-2-u6-l4', '2-2-u6-l7'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const r0 = rng.int(2, 5), c0 = rng.int(3, 6);
        const rows = [r0, r0 + 1, r0 + 2];
        const cols = [c0, c0 + 1, c0 + 2, c0 + 3];
        const ri = rng.int(0, 2), ci = rng.int(0, 3);
        const ans = rows[ri] + cols[ci];
        const choices = H.buildNumChoices(rng, ans, [rows[ri] * cols[ci], ans + 1, ans - 1], { min: 1, max: 50 });
        return {
          fp: 'u22_6_v1_atc_' + rows[ri] + '_' + cols[ci],
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l4',
          prompt: '덧셈표의 일부입니다. <b>★</b> 자리에 알맞은 수는 얼마인가요?',
          visual: { type: 'add-mul-table', op: '+', rows: rows, cols: cols, hideList: [{ r: ri, c: ci, mark: '★' }] },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '덧셈표에서는 가로·세로 한 칸 이동할 때마다 1씩 커져요.',
            '가로줄 ' + ko.w(rows[ri], '과/와') + ' 세로줄 ' + ko.w(cols[ci], '을/를') + ' 더하면 돼요.',
            rows[ri] + ' + ' + cols[ci] + ' = ' + ko.w(ans, '이에요/예요') + '.'
          ],
          explanation: '덧셈표이므로 ' + rows[ri] + ' + ' + cols[ci] + ' = ' + ans + '입니다.',
          parentTip: '덧셈표의 대각선(↗) 방향은 합이 모두 같고, (↘) 방향은 2씩 커진다는 규칙도 함께 살펴보세요.'
        };
      }
    },
    {
      id: 'u22_6_v1_repr_mul_table_rule',
      lessonIds: ['2-2-u6-l5', '2-2-u6-l7'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const r0 = rng.int(3, 6), c0 = rng.int(3, 6);
        const rows = [r0, r0 + 1, r0 + 2];
        const cols = [c0, c0 + 1, c0 + 2];
        const ans = (r0 + 2) * (c0 + 2);
        const choices = H.buildNumChoices(rng, ans, [(r0 + 2) + (c0 + 2), ans - (r0 + 2), ans + (r0 + 2)], { min: 1, max: 81 });
        return {
          fp: 'u22_6_v1_mtr_' + r0 + '_' + c0,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          prompt: '곱셈표의 일부입니다. <b>★</b> 자리에 알맞은 수는 얼마인가요?',
          visual: { type: 'add-mul-table', op: '×', rows: rows, cols: cols, hideList: [{ r: 2, c: 2, mark: '★' }] },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '★가 있는 가로줄은 ' + (r0 + 2) + '단이에요.',
            '오른쪽으로 한 칸 갈 때마다 ' + (r0 + 2) + '씩 커져요.',
            (r0 + 2) + ' × ' + (c0 + 2) + ' = ' + ko.w(ans, '이에요/예요') + '.'
          ],
          explanation: (r0 + 2) + ' × ' + (c0 + 2) + ' = ' + ans + '입니다.',
          parentTip: '곱셈표에서 가로줄은 해당 단만큼, 세로줄은 열 번호만큼 커진다는 규칙을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_6_v1_misc_add_mul_confuse',
      lessonIds: ['2-2-u6-l5', '2-2-u6-l7'],
      level: 1,
      misconception: true,
      misconceptionCode: 'ADD_MUL_TABLE_CONFUSE',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const r = rng.int(4, 7), c = rng.int(4, 7);
        const isAdd = rng.bool();
        const ans = isAdd ? (r + c) : (r * c);
        const wrongOp = isAdd ? (r * c) : (r + c);
        const choices = H.buildNumChoices(rng, ans, [wrongOp, ans + 1, Math.max(1, ans - 1)], { min: 1, max: 81 });
        return {
          fp: 'u22_6_v1_amc_' + (isAdd ? 'A' : 'M') + '_' + r + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          prompt: '표의 왼쪽 위 기호를 잘 보세요! ' + H.withJosa(name, '이/가') + ' 기호를 잘못 보고 <b>' + wrongOp + '</b>' + ko.j(wrongOp, '이라고/라고') + ' 틀렸습니다. <b>★</b>에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'add-mul-table',
            op: isAdd ? '+' : '×',
            rows: [r - 1, r, r + 1],
            cols: [c - 1, c, c + 1],
            hideList: [{ r: 1, c: 1, mark: '★' }]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '표의 왼쪽 위 모서리 기호가 "' + (isAdd ? '+' : '×') + '"예요!',
            '따라서 이 표는 ' + (isAdd ? '덧셈표' : '곱셈표') + '예요.',
            r + (isAdd ? ' + ' : ' × ') + c + ' = ' + ko.w(ans, '이에요/예요') + '.'
          ],
          explanation: (isAdd ? '덧셈표' : '곱셈표') + '이므로 ' + r + (isAdd ? ' + ' : ' × ') + c + ' = ' + ans + '입니다.',
          parentTip: '덧셈표와 곱셈표가 섞여 나올 때 왼쪽 위 기호(+ / ×)를 먼저 확인하는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u22_6_v1_misc_mid_pattern',
      lessonIds: ['2-2-u6-l1', '2-2-u6-l2'],
      level: 1,
      misconception: true,
      misconceptionCode: 'MID_PATTERN_COPY_PREV',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const picked = rng.shuffle(TILES).slice(0, 3);
        const A = picked[0], B = picked[1], C = picked[2];
        const fourth = TILES.find(function (t) { return picked.indexOf(t) === -1; });
        // A B C A ? C A B C -> blank at index 4 (middle of 2nd period), prev is A
        const items = [A, B, C, A, { blank: true, mark: '?' }, C, A, B, C];
        const choices = H.buildConceptChoices(rng, B.name, [A.name, C.name, fourth.name]);
        return {
          fp: 'u22_6_v1_mp_' + A.shape + '_' + B.shape + '_' + C.shape,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l1',
          prompt: H.withJosa(name, '이/가') + ' 빈칸 앞의 모양만 보고 <b>?</b>에 ' + ko.w(A.name, '을/를') + ' 넣어 틀렸습니다. <b>?</b>에 알맞은 모양은 무엇인가요?',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: choices,
          answer: B.name,
          answerDisplay: B.name,
          hints: [
            '반복되는 마디는 (' + A.name + ', ' + B.name + ', ' + C.name + ') 3개예요.',
            '?의 앞에는 ' + A.name + ', 뒤에는 ' + ko.w(C.name, '이/가') + ' 있어요.',
            '따라서 ?에는 ' + ko.w(B.name, '이/가') + ' 들어가야 해요!'
          ],
          explanation: '3개 마디(' + A.name + ', ' + B.name + ', ' + C.name + ')가 반복되므로 ? 자리는 ' + B.name + '입니다.',
          parentTip: '중간 빈칸이 나올 때는 앞 칸만 보지 말고 뒤 칸까지 함께 보아 마디를 확인하게 해 주세요.'
        };
      }
    },

    /* ==================== Lv.2 유형변형 (4종) ==================== */
    {
      id: 'u22_6_v2_misc_block_stair',
      lessonIds: ['2-2-u6-l3', '2-2-u6-l7'],
      level: 2,
      misconception: true,
      misconceptionCode: 'BLOCK_STEP_CONST_DIFF',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const askStep = rng.pick([4, 5, 6]);
        const ansMap = { 4: 10, 5: 15, 6: 21 };
        const wrongMap = { 4: 8, 5: 10, 6: 12 };
        const labelMap = { 4: '넷째', 5: '다섯째', 6: '여섯째' };
        const ans = ansMap[askStep];
        const wrongConst2 = wrongMap[askStep];
        const stepLabel = labelMap[askStep];
        const choices = H.buildNumChoices(rng, ans, [wrongConst2, ans - 1, ans + 1], { min: 6, max: 25, unit: '개' });
        return {
          fp: 'u22_6_v2_bs_' + askStep,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l3',
          prompt: '규칙에 따라 쌓기나무를 계단 모양으로 쌓았습니다. ' + H.withJosa(name, '은/는') + ' 매번 2개씩 늘어난다고 생각해 <b>' + wrongConst2 + '개</b>라고 틀렸습니다. <b>' + stepLabel + '</b> 모양에 필요한 쌓기나무는 몇 개인가요?',
          visual: {
            type: 'block-steps',
            steps: [
              { label: '첫째(1개)', blocks: stairBlocks(1) },
              { label: '둘째(3개)', blocks: stairBlocks(2) },
              { label: '셋째(6개)', blocks: stairBlocks(3) }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans + '개',
          answerDisplay: ans + '개',
          hints: [
            '늘어나는 개수가 일정하지 않아요! 1 → 3(+2) → 6(+3)처럼 늘어나는 수가 1씩 커져요!',
            '넷째 10개(+4), 다섯째 15개(+5), 여섯째 21개(+6)예요.',
            '따라서 ' + stepLabel + ' 모양은 ' + ans + '개예요.'
          ],
          explanation: '늘어나는 개수가 +2, +3, +4, +5, +6으로 1씩 커지므로 ' + stepLabel + ' 모양은 ' + ans + '개입니다.',
          parentTip: '1, 3, 6, 10, 15처럼 늘어나는 폭 자체가 +2, +3, +4로 커지는 계단형 규칙을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_6_v2_misc_grid_shift',
      lessonIds: ['2-2-u6-l2', '2-2-u6-l7'],
      level: 2,
      misconception: true,
      misconceptionCode: 'GRID_SHIFT_MISS',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const ord = rng.shuffle(TILES).slice(0, 3);
        const blankC = rng.int(0, 2);
        // Shift left by 1 each row: row0=[0,1,2], row1=[1,2,0], row2=[2,0,1]
        const row2 = [ord[2], ord[0], ord[1]];
        const ans = row2[blankC].name;
        const wrongSameAsRow0 = ord[blankC].name;
        const grid = [
          [ord[0], ord[1], ord[2]],
          [ord[1], ord[2], ord[0]],
          row2.map(function (c, i) { return i === blankC ? { blank: true, mark: '★' } : c; })
        ];
        const choices = H.buildConceptChoices(rng, ans, [wrongSameAsRow0].concat(ord.filter(function (x) { return x.name !== ans && x.name !== wrongSameAsRow0; }).map(function (x) { return x.name; })), [TILES.find(function (t) { return ord.indexOf(t) === -1; }).name]);
        return {
          fp: 'u22_6_v2_gs_' + ord[0].shape + '_' + blankC,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l2',
          prompt: '아래 줄로 내려갈 때마다 모양이 왼쪽으로 한 칸씩 밀리는 무늬판입니다. ' + H.withJosa(name, '은/는') + ' 첫째 줄을 그대로 베껴 틀렸습니다. <b>★</b>에 알맞은 모양은 무엇인가요?',
          visual: { type: 'pattern-grid', grid: grid },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '둘째 줄은 첫째 줄에서 왼쪽으로 1칸씩 밀려 있어요.',
            '셋째 줄도 둘째 줄에서 왼쪽으로 1칸씩 밀어야 해요!',
            '★ 자리에는 ' + ko.w(ans, '이/가') + ' 들어가요.'
          ],
          explanation: '줄마다 왼쪽으로 한 칸씩 밀리므로 ★ 자리는 ' + ans + '입니다.',
          parentTip: '2차원 무늬판에서는 가로 규칙뿐 아니라 아래 줄로 갈 때 어떻게 밀리는지 함께 살펴보게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_6_v2_broken_pat_tile',
      lessonIds: ['2-2-u6-l1', '2-2-u6-l2'],
      level: 2,
      patternType: 'odd-one-out',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const picked = rng.shuffle(TILES).slice(0, 3);
        const A = picked[0], B = picked[1], C = picked[2];
        const breakIdx = rng.pick([4, 5, 7]);
        const items = [];
        for (let i = 0; i < 9; i++) {
          let t = [A, B, C][i % 3];
          if (i === breakIdx) t = [A, B, C][(i + 1) % 3];
          items.push(t);
        }
        const pos = breakIdx + 1;
        const choices = H.buildNumChoices(rng, pos, [pos - 1, pos + 1, 3], { min: 1, max: 9, unit: '번째' });
        return {
          fp: 'u22_6_v2_bpt_' + A.shape + '_' + breakIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l1',
          prompt: '규칙에 어긋난 무늬가 <b>딱 1칸</b> 숨어 있습니다. 왼쪽에서 <b>몇 번째</b> 칸이 규칙에 어긋났나요?',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: choices,
          answer: pos + '번째',
          answerDisplay: pos + '번째',
          hints: [
            '처음 3개(' + A.name + ', ' + B.name + ', ' + C.name + ')가 한 마디로 반복돼요.',
            '3개씩 끊어서 각 마디를 차례대로 확인해 보세요.',
            '왼쪽에서 ' + pos + '번째 칸이 규칙과 달라요!'
          ],
          explanation: '3개씩 반복되는 규칙에서 왼쪽에서 ' + pos + '번째 칸이 어긋났습니다.',
          parentTip: '반복 마디 길이(3개)마다 세로선을 그어 비교하면 어긋난 칸이 바로 보입니다.'
        };
      }
    },
    {
      id: 'u22_6_v2_misc_cal_jump_10',
      lessonIds: ['2-2-u6-l6'],
      level: 2,
      misconception: true,
      misconceptionCode: 'CAL_DOWN_10_NOT_7',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const base = rng.int(4, 15);
        const ansVal = base + 7;
        const wrongVal = base + 10;
        const grid = [
          [base, base + 1],
          ['★', base + 8]
        ];
        const choices = H.buildNumChoices(rng, ansVal, [wrongVal, base + 8, base + 6], { min: 1, max: 31, unit: '일' });
        return {
          fp: 'u22_6_v2_cj10_' + base,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          prompt: '달력의 일부분입니다. ' + H.withJosa(name, '은/는') + ' 아래 칸이 10씩 커진다고 생각해 <b>★</b>을 <b>' + wrongVal + '일</b>이라고 틀렸습니다. 바른 날짜는 며칠인가요?',
          visual: { type: 'skip-grid-2d', hintRow: '오른쪽 +1일', hintCol: '아래쪽 +7일', grid: grid },
          inputType: 'choice',
          choices: choices,
          answer: ansVal + '일',
          answerDisplay: ansVal + '일',
          hints: [
            '1~100 수 배열표는 아래로 +10이지만, 달력은 1주일이 7일이므로 아래로 +7이에요!',
            base + ' + 7 = ' + ansVal + '일이에요.'
          ],
          explanation: '달력은 아래쪽 한 칸이 7일 커지므로 ' + base + ' + 7 = ' + ansVal + '일입니다.',
          parentTip: '수 배열표(+10)와 달력(+7)의 아래쪽 이동 규칙을 비교해 오개념을 바로잡아 주세요.'
        };
      }
    }
  ]);
})(window);
