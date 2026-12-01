/* =========================================================
   js/bank-2-2-u6.js · 2학년 2학기 6단원 [규칙 찾기] 문제은행
   - 2022 개정 2-2 교과서(128~145쪽) & 수학익힘(81~94쪽) 100% 준수
   - 6개 전 차시 × 4단계(개념·유형·응용·심화) 완전 커버 · 24종 파라미터 템플릿
   - 선행 금지: 등차/등비수열 공식, 문자식(n, x, y), 나눗셈 나머지 식 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  const SHAPES = [
    { shape: 'circle', color: '#EF4444', name: '빨강 ●' },
    { shape: 'triangle', color: '#3B82F6', name: '파랑 ▲' },
    { shape: 'square', color: '#10B981', name: '초록 ■' },
    { shape: 'star', color: '#F59E0B', name: '노랑 ★' },
    { shape: 'diamond', color: '#8B5CF6', name: '보라 ◆' },
    { shape: 'heart', color: '#EC4899', name: '분홍 ♥' }
  ];

  function uniqueChoices(rng, correct, candidates) {
    const set = [correct];
    candidates.forEach(function (c) {
      if (c && set.indexOf(c) === -1 && set.length < 4) set.push(c);
    });
    return rng.shuffle(set);
  }

  function makeStairBlocks(n) {
    const arr = [];
    for (let c = 0; c < n; c++) {
      for (let r = 0; r <= c; r++) arr.push([c, r]);
    }
    return arr;
  }

  function makeRowBlocks(cols, rows) {
    const arr = [];
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) arr.push([c, r]);
    }
    return arr;
  }

  function makeLBlocks(n) {
    const arr = [[0, 0]];
    for (let k = 1; k < n; k++) {
      arr.push([k, 0]);
      arr.push([0, k]);
    }
    return arr;
  }

  const templates = [
    /* ======================== LV.1 개념문제 (6종) ======================== */
    {
      id: 'u6_lv1_pattern_next',
      lessonIds: ['2-2-u6-l1', '2-2-u6-l6'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const picked = rng.shuffle(SHAPES).slice(0, 4);
        const unitLen = rng.pick([2, 3]);
        const unit = picked.slice(0, unitLen);
        const totalShow = unitLen === 2 ? 7 : 8; // blank at last index
        const items = [];
        for (let i = 0; i < totalShow; i++) {
          items.push(unit[i % unitLen]);
        }
        const ansObj = unit[totalShow % unitLen];
        items.push({ blank: true, mark: '?' });
        return {
          fp: 'u6_p1_' + unit.map(function (u) { return u.shape; }).join('-') + '_' + totalShow,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l1',
          sourceTag: '교과서 개념',
          prompt: '무늬의 규칙을 찾아 <b>?</b>에 알맞은 모양을 고르세요.',
          speechText: '무늬의 규칙을 보고 물음표에 알맞은 모양을 골라 보세요.',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: uniqueChoices(rng, ansObj.name, picked.map(function (p) { return p.name; })),
          answer: ansObj.name,
          answerDisplay: ansObj.name,
          hints: [
            '처음부터 모양이 ' + unitLen + '개씩 되풀이되고 있어요!',
            '되풀이되는 한 묶음은 (' + unit.map(function (u) { return u.name; }).join(' → ') + ')이에요.',
            '마지막 모양 다음에 올 모양은 ' + ansObj.name + '이에요!'
          ],
          explanation: '(' + unit.map(function (u) { return u.name; }).join(', ') + ')이 ' + unitLen + '개씩 반복되므로 ?에는 ' + ansObj.name + '이 들어갑니다.',
          parentTip: '반복되는 한 묶음 아래에 괄호(‿)를 그려 주면 규칙이 한눈에 보입니다.'
        };
      }
    },
    {
      id: 'u6_lv1_blocks_linear',
      lessonIds: ['2-2-u6-l2', '2-2-u6-l6'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const mode = rng.pick(['col2', 'col3', 'add1']);
        let steps, counts, stepDiff, ans;
        if (mode === 'col2') {
          steps = [
            { label: '첫째 (2개)', blocks: makeRowBlocks(1, 2) },
            { label: '둘째 (4개)', blocks: makeRowBlocks(2, 2) },
            { label: '셋째 (6개)', blocks: makeRowBlocks(3, 2) }
          ];
          counts = [2, 4, 6]; stepDiff = 2; ans = 8;
        } else if (mode === 'col3') {
          steps = [
            { label: '첫째 (3개)', blocks: makeRowBlocks(1, 3) },
            { label: '둘째 (6개)', blocks: makeRowBlocks(2, 3) },
            { label: '셋째 (9개)', blocks: makeRowBlocks(3, 3) }
          ];
          counts = [3, 6, 9]; stepDiff = 3; ans = 12;
        } else {
          steps = [
            { label: '첫째 (2개)', blocks: makeRowBlocks(2, 1) },
            { label: '둘째 (3개)', blocks: makeRowBlocks(3, 1) },
            { label: '셋째 (4개)', blocks: makeRowBlocks(4, 1) }
          ];
          counts = [2, 3, 4]; stepDiff = 1; ans = 5;
        }
        return {
          fp: 'u6_bl1_' + mode,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l2',
          sourceTag: '교과서 개념',
          prompt: '쌓기나무를 규칙에 따라 쌓았습니다. <b>넷째</b>에 필요한 쌓기나무는 몇 개인가요?',
          speechText: '쌓기나무가 규칙대로 늘어날 때 넷째 모양은 몇 개가 필요할까요?',
          visual: { type: 'block-steps', steps: steps },
          inputType: 'keypad',
          unit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: [
            '개수가 ' + counts.join(' → ') + '으로 바뀌고 있어요.',
            '다음 단계로 갈 때마다 쌓기나무가 ' + stepDiff + '개씩 늘어나요!',
            '셋째 ' + counts[2] + '개에서 ' + stepDiff + '개를 더하면 ' + ans + '개예요!'
          ],
          explanation: '단계마다 ' + stepDiff + '개씩 늘어나므로 넷째는 ' + counts[2] + ' + ' + stepDiff + ' = ' + ans + '개입니다.',
          parentTip: '그림 아래에 개수를 숫자로 적으면 규칙이 바로 보입니다.'
        };
      }
    },
    {
      id: 'u6_lv1_add_table_cell',
      lessonIds: ['2-2-u6-l3'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const rStart = rng.int(1, 6);
        const cStart = rng.int(1, 6);
        const rows = [rStart, rStart + 1, rStart + 2];
        const cols = [cStart, cStart + 1, cStart + 2, cStart + 3];
        const hr = rng.int(0, 2);
        const hc = rng.int(0, 3);
        const ans = rows[hr] + cols[hc];
        return {
          fp: 'u6_at1_' + rStart + '_' + cStart + '_' + hr + '_' + hc,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l3',
          sourceTag: '교과서 개념',
          prompt: '덧셈표의 규칙을 보고 <b>★</b>에 알맞은 수를 구해 보세요.',
          speechText: '덧셈표에서 별표 자리에 들어갈 수는 얼마인가요?',
          visual: { type: 'add-mul-table', op: '+', rows: rows, cols: cols, hideList: [{ r: hr, c: hc, mark: '★' }] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '덧셈표는 왼쪽 줄의 수와 위쪽 줄의 수를 더한 값이에요.',
            '★은 ' + rows[hr] + '과 ' + cols[hc] + '가 만나는 칸이에요.',
            rows[hr] + ' + ' + cols[hc] + ' = ' + ans + '이에요!'
          ],
          explanation: '덧셈표에서 ' + rows[hr] + ' + ' + cols[hc] + ' = ' + ans + '입니다. (오른쪽·아래로 1씩 커지는 규칙으로도 확인할 수 있어요!)',
          parentTip: '덧셈표에서 오른쪽으로 +1, 아래로 +1 되는 규칙을 함께 확인해 주세요.'
        };
      }
    },
    {
      id: 'u6_lv1_mul_table_cell',
      lessonIds: ['2-2-u6-l4'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const rStart = rng.int(2, 6);
        const cStart = rng.int(2, 6);
        const rows = [rStart, rStart + 1, rStart + 2];
        const cols = [cStart, cStart + 1, cStart + 2, cStart + 3];
        const hr = rng.int(0, 2);
        const hc = rng.int(0, 3);
        const ans = rows[hr] * cols[hc];
        return {
          fp: 'u6_mt1_' + rStart + '_' + cStart + '_' + hr + '_' + hc,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l4',
          sourceTag: '교과서 개념',
          prompt: '곱셈표의 규칙을 보고 <b>★</b>에 알맞은 수를 구해 보세요.',
          speechText: '곱셈표에서 별표 자리에 들어갈 수는 얼마인가요?',
          visual: { type: 'add-mul-table', op: '×', rows: rows, cols: cols, hideList: [{ r: hr, c: hc, mark: '★' }] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '곱셈표는 왼쪽 줄의 수와 위쪽 줄의 수를 곱한 값이에요.',
            rows[hr] + '단 가로줄은 오른쪽으로 갈 때마다 ' + rows[hr] + '씩 커져요.',
            rows[hr] + ' × ' + cols[hc] + ' = ' + ans + '이에요!'
          ],
          explanation: rows[hr] + ' × ' + cols[hc] + ' = ' + ans + '입니다.',
          parentTip: '곱셈표에서 가로줄은 그 단의 수만큼씩 커진다는 규칙을 꼭 짚어 주세요.'
        };
      }
    },
    {
      id: 'u6_lv1_life_skip',
      lessonIds: ['2-2-u6-l5', '2-2-u6-l6'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const start = rng.int(2, 25);
        const step = rng.pick([2, 3, 4, 5, 6, 10]);
        const nums = [0, 1, 2, 3, 4].map(function (i) { return start + i * step; });
        const blankIdx = rng.pick([3, 4]);
        const ans = nums[blankIdx];
        return {
          fp: 'u6_lskip_' + start + '_' + step + '_' + blankIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          sourceTag: '교과서 개념',
          prompt: '자리 번호의 규칙을 찾아 <b>□</b> 안에 알맞은 수를 구해 보세요.',
          speechText: '수의 규칙을 찾아 빈칸에 알맞은 수를 구해 보세요.',
          visual: {
            type: 'skip-train',
            items: nums.map(function (n, i) { return i === blankIdx ? { val: '?', blank: true } : { val: String(n) }; })
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '앞의 수에서 다음 수로 갈 때 얼마씩 커지는지 빼서 알아보세요.',
            nums[1] + ' − ' + nums[0] + ' = ' + step + '이므로 ' + step + '씩 커지는 규칙이에요!',
            nums[blankIdx - 1] + ' + ' + step + ' = ' + ans + '이에요!'
          ],
          explanation: step + '씩 커지는 규칙이므로 ' + nums[blankIdx - 1] + ' + ' + step + ' = ' + ans + '입니다.',
          parentTip: '이웃한 두 수의 차이를 화살표 위에 +숫자로 써 보면 규칙이 바로 보입니다.'
        };
      }
    },
    {
      id: 'u6_lv1_hundred_chart_down',
      lessonIds: ['2-2-u6-l5'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const base = rng.int(12, 56);
        const dir = rng.pick(['down', 'diag']);
        const ans = dir === 'down' ? base + 10 : base + 11;
        const grid = [
          [base, base + 1],
          [dir === 'down' ? '★' : base + 10, dir === 'diag' ? '★' : base + 11]
        ];
        return {
          fp: 'u6_100c_' + base + '_' + dir,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          sourceTag: '교과서 개념',
          prompt: '1부터 100까지의 수 배열표 일부분입니다. 규칙을 찾아 <b>★</b>에 알맞은 수를 구해 보세요.',
          speechText: '수 배열표에서 별표 칸에 알맞은 수는 얼마인가요?',
          visual: { type: 'skip-grid-2d', hintRow: '오른쪽 +1', hintCol: '아래쪽 +10', grid: grid },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '100까지의 수 배열표는 오른쪽으로 1씩, 아래로 10씩 커져요.',
            dir === 'down' ? (base + '에서 아래로 1칸 내려갔으므로 10을 더해요.') : (base + '에서 오른쪽으로 1칸, 아래로 1칸 갔으므로 11을 더해요.'),
            '따라서 ★ = ' + ans + '이에요!'
          ],
          explanation: '수 배열표에서 오른쪽 +1, 아래 +10 규칙에 따라 ★ = ' + ans + '입니다.',
          parentTip: '백의 수 배열표에서 아래로 1칸 = +10, 대각선 ↘ = +11 규칙을 익히게 해 주세요.'
        };
      }
    },

    /* ======================== LV.2 유형문제 (6종) ======================== */
    {
      id: 'u6_lv2_pattern_grid_2d',
      lessonIds: ['2-2-u6-l1', '2-2-u6-l6'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const unit = rng.shuffle(SHAPES).slice(0, 3);
        const extraChoice = SHAPES.find(function (s) { return unit.indexOf(s) === -1; });
        const br = rng.int(1, 2);
        const bc = rng.int(1, 3);
        const grid = [];
        for (let r = 0; r < 3; r++) {
          const row = [];
          for (let c = 0; c < 4; c++) {
            if (r === br && c === bc) row.push({ blank: true, mark: '★' });
            else row.push(unit[(r + c) % 3]);
          }
          grid.push(row);
        }
        const ansObj = unit[(br + bc) % 3];
        return {
          fp: 'u6_pg2d_' + unit.map(function (u) { return u.shape; }).join('-') + '_' + br + '_' + bc,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l1',
          sourceTag: '익힘 핵심유형',
          prompt: '타일 무늬판의 규칙을 찾아 <b>★</b> 칸에 알맞은 모양을 고르세요.',
          speechText: '무늬판에서 별표 칸에 알맞은 모양을 골라 보세요.',
          visual: { type: 'pattern-grid', grid: grid },
          inputType: 'choice',
          choices: uniqueChoices(rng, ansObj.name, unit.map(function (u) { return u.name; }).concat([extraChoice.name])),
          answer: ansObj.name,
          answerDisplay: ansObj.name,
          hints: [
            '가로줄마다 3가지 모양이 차례대로 반복되고 있어요.',
            '대각선(↙) 방향을 보면 똑같은 모양이 나란히 놓여 있어요!',
            '★ 칸에 들어갈 모양은 ' + ansObj.name + '이에요!'
          ],
          explanation: '가로·세로로 (' + unit.map(function (u) { return u.name; }).join(' → ') + ')이 한 칸씩 밀리며 반복되므로 ★은 ' + ansObj.name + '입니다.',
          parentTip: '2차원 무늬판에서는 가로줄 규칙과 대각선(↙) 규칙 두 가지로 교차 확인하면 확실합니다.'
        };
      }
    },
    {
      id: 'u6_lv2_blocks_stair',
      lessonIds: ['2-2-u6-l2', '2-2-u6-l6'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const mode = rng.pick(['stair', 'Lshape']);
        if (mode === 'stair') {
          const steps = [
            { label: '첫째 (1개)', blocks: makeStairBlocks(1) },
            { label: '둘째 (3개)', blocks: makeStairBlocks(2) },
            { label: '셋째 (6개)', blocks: makeStairBlocks(3) }
          ];
          return {
            fp: 'u6_bstair_4',
            lessonId: (ctx && ctx.lessonId) || '2-2-u6-l2',
            sourceTag: '익힘 핵심유형',
            prompt: '계단 모양으로 쌓기나무를 쌓았습니다. 규칙에 따라 <b>넷째</b> 모양을 쌓으려면 쌓기나무가 모두 몇 개 필요한가요?',
            speechText: '계단 모양으로 1개, 3개, 6개 쌓았을 때 넷째 모양은 모두 몇 개 필요한가요?',
            visual: { type: 'block-steps', steps: steps },
            inputType: 'keypad',
            unit: '개',
            answer: '10',
            answerDisplay: '10개',
            hints: [
              '첫째 1개, 둘째 1 + 2 = 3개, 셋째 1 + 2 + 3 = 6개예요.',
              '늘어나는 개수가 2개, 3개씩 커지고 있으므로 다음에는 4개가 더 늘어나요!',
              '넷째는 6 + 4 = 10개예요!'
            ],
            explanation: '1 → (+2) 3 → (+3) 6 → (+4) 10이므로 넷째 모양에는 10개가 필요합니다.',
            parentTip: '계단 모양은 매번 바닥에 1줄(2개, 3개, 4개...)씩 추가되는 규칙으로 이해하면 쉽습니다.'
          };
        }
        const steps = [
          { label: '첫째 (1개)', blocks: makeLBlocks(1) },
          { label: '둘째 (3개)', blocks: makeLBlocks(2) },
          { label: '셋째 (5개)', blocks: makeLBlocks(3) },
          { label: '넷째 (7개)', blocks: makeLBlocks(4) }
        ];
        return {
          fp: 'u6_bL_5',
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l2',
          sourceTag: '익힘 핵심유형',
          prompt: 'ㄱ자 반대(ㄴ) 모양으로 쌓기나무를 쌓았습니다. 규칙에 따라 <b>다섯째</b> 모양을 만들려면 쌓기나무가 모두 몇 개 필요한가요?',
          speechText: '쌓기나무가 1개, 3개, 5개, 7개씩 늘어날 때 다섯째 모양은 몇 개인가요?',
          visual: { type: 'block-steps', steps: steps },
          inputType: 'keypad',
          unit: '개',
          answer: '9',
          answerDisplay: '9개',
          hints: [
            '오른쪽으로 1개, 위쪽으로 1개씩 늘어나서 매번 2개씩 커져요!',
            '1 → 3 → 5 → 7 다음 수는 얼마일까요?',
            '7 + 2 = 9개예요!'
          ],
          explanation: '단계마다 2개씩 늘어나므로 다섯째는 7 + 2 = 9개입니다.',
          parentTip: '가로 1개 + 세로 1개 = 매 단계 +2개씩 늘어나는 시각적 변화를 함께 세어 보세요.'
        };
      }
    },
    {
      id: 'u6_lv2_add_table_diag',
      lessonIds: ['2-2-u6-l3'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const start = rng.int(2, 8);
        const dir = rng.pick(['se', 'sw']);
        if (dir === 'se') {
          const vals = [start, start + 2, start + 4, start + 6];
          const ans = start + 8;
          return {
            fp: 'u6_atd_se_' + start,
            lessonId: (ctx && ctx.lessonId) || '2-2-u6-l3',
            sourceTag: '익힘 핵심유형',
            prompt: '덧셈표에서 <b>오른쪽 아래(↘) 대각선</b> 방향의 수를 차례로 적었습니다. <b>□</b> 안에 알맞은 수는 얼마인가요?',
            speechText: '덧셈표 오른쪽 아래 대각선 규칙을 보고 빈칸에 알맞은 수를 구해 보세요.',
            visual: {
              type: 'skip-train',
              items: vals.map(function (v) { return { val: String(v) }; }).concat([{ val: '?', blank: true }])
            },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: [
              '덧셈표에서 오른쪽으로 +1, 아래로 +1이므로 대각선 ↘ 방향은 2씩 커져요!',
              vals.join(' → ') + '에서 2를 더해 보세요.',
              vals[3] + ' + 2 = ' + ans + '이에요!'
            ],
            explanation: '덧셈표의 ↘ 대각선은 2씩 커지므로 ' + vals[3] + ' + 2 = ' + ans + '입니다.',
            parentTip: '덧셈표의 ↘ 대각선은 +2, ↙ 대각선은 모두 같은 수가 나온다는 핵심 규칙을 짚어 주세요.'
          };
        }
        const s = rng.int(6, 15);
        return {
          fp: 'u6_atd_sw_' + s,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l3',
          sourceTag: '익힘 핵심유형',
          prompt: '덧셈표에서 <b>왼쪽 아래(↙) 대각선</b> 방향의 수를 차례로 적었습니다. <b>□</b> 안에 알맞은 수는 얼마인가요?',
          speechText: '덧셈표 왼쪽 아래 대각선 규칙을 보고 빈칸에 알맞은 수를 구해 보세요.',
          visual: {
            type: 'skip-train',
            items: [{ val: String(s) }, { val: String(s) }, { val: String(s) }, { val: '?', blank: true }]
          },
          inputType: 'keypad',
          answer: String(s),
          answerDisplay: String(s),
          hints: [
            '덧셈표에서 왼쪽으로 −1, 아래로 +1이므로 ↙ 대각선 수는 모두 같아요!',
            s + ', ' + s + ', ' + s + ' 다음에 올 수는 무엇일까요?',
            '그대로 ' + s + '예요!'
          ],
          explanation: '덧셈표의 ↙ 대각선은 합이 항상 같으므로 □ = ' + s + '입니다.',
          parentTip: '1+7, 2+6, 3+5, 4+4처럼 합이 같은 수들이 ↙ 대각선에 나란히 모입니다.'
        };
      }
    },
    {
      id: 'u6_lv2_mul_table_rule',
      lessonIds: ['2-2-u6-l4'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const dan = rng.int(3, 9);
        const startC = rng.int(2, 5);
        const vals = [0, 1, 2, 3].map(function (i) { return dan * (startC + i); });
        const hideIdx = rng.pick([2, 3]);
        const ans = vals[hideIdx];
        return {
          fp: 'u6_mtr_' + dan + '_' + startC + '_' + hideIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l4',
          sourceTag: '익힘 핵심유형',
          prompt: '곱셈표의 어느 한 줄에서 이어진 수들입니다. 규칙을 찾아 <b>□</b> 안에 알맞은 수를 구해 보세요.',
          speechText: '곱셈표의 한 줄 규칙을 보고 빈칸에 알맞은 수를 구해 보세요.',
          visual: {
            type: 'skip-train',
            items: vals.map(function (v, i) { return i === hideIdx ? { val: '?', blank: true } : { val: String(v) }; })
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '앞의 두 수의 차이를 구하면 몇 단 줄인지 알 수 있어요!',
            vals[1] + ' − ' + vals[0] + ' = ' + dan + '이므로 ' + dan + '씩 커지는 ' + dan + '단 줄이에요.',
            vals[hideIdx - 1] + ' + ' + dan + ' = ' + ans + '이에요!'
          ],
          explanation: dan + '씩 커지는 ' + dan + '단 줄이므로 ' + vals[hideIdx - 1] + ' + ' + dan + ' = ' + ans + '입니다.',
          parentTip: '곱셈표에서 줄의 규칙을 찾을 때는 이웃한 두 수의 차로 몇 단인지 먼저 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u6_lv2_cal_pattern',
      lessonIds: ['2-2-u6-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const base = rng.int(3, 14);
        const dir = rng.pick(['se', 'sw']);
        const ans = dir === 'se' ? base + 8 : base + 6;
        const grid = [
          [base, base + 1],
          [dir === 'sw' ? '★' : base + 7, dir === 'se' ? '★' : base + 8]
        ];
        if (dir === 'sw') {
          grid[0] = [base - 1, base];
          grid[1] = ['★', base + 7];
        }
        return {
          fp: 'u6_calp_' + base + '_' + dir,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          sourceTag: '익힘 핵심유형',
          prompt: '달력의 일부분입니다. 달력 날짜의 규칙을 찾아 <b>★</b>에 알맞은 날짜를 구해 보세요.',
          speechText: '달력 조각의 규칙을 보고 별표에 알맞은 날짜를 구해 보세요.',
          visual: { type: 'skip-grid-2d', hintRow: '오른쪽 +1일', hintCol: '아래쪽 +7일', grid: grid },
          inputType: 'keypad',
          unit: '일',
          answer: String(ans),
          answerDisplay: ans + '일',
          hints: [
            '달력에서는 오른쪽으로 1씩, 아래쪽으로 7씩 커져요!',
            dir === 'se' ? (base + '에서 아래로 +7, 오른쪽으로 +1이면 +8이에요.') : (base + '에서 아래로 +7, 왼쪽으로 −1이면 +6이에요.'),
            '따라서 ★ = ' + ans + '일이에요!'
          ],
          explanation: '달력의 가로 +1, 세로 +7 규칙에 따라 ★ = ' + ans + '일입니다.',
          parentTip: '달력은 1주일이 7일이므로 세로로 +7, ↘ 대각선 +8, ↙ 대각선 +6 규칙이 성립합니다.'
        };
      }
    },
    {
      id: 'u6_lv2_pattern_count_in_strip',
      lessonIds: ['2-2-u6-l1', '2-2-u6-l5'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const picked = rng.shuffle(SHAPES).slice(0, 3);
        const target = picked[0];
        const repeats = rng.int(3, 5);
        const total = repeats * 3;
        const items = [];
        for (let i = 0; i < 6; i++) items.push(picked[i % 3]);
        return {
          fp: 'u6_pcnt_' + target.shape + '_' + repeats,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l1',
          sourceTag: '익힘 핵심유형',
          prompt: '그림과 같은 규칙으로 모양을 모두 <b>' + total + '개</b> 늘어놓았습니다. 이 중에 <b>' + target.name + '</b> 모양은 모두 몇 개 들어 있나요?',
          speechText: '3개씩 반복되는 무늬를 모두 ' + total + '개 놓으면 첫 번째 모양은 몇 개 들어 있나요?',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'keypad',
          unit: '개',
          answer: String(repeats),
          answerDisplay: repeats + '개',
          hints: [
            '모양이 3개씩 한 묶음으로 되풀이되고 있어요.',
            total + '개 안에는 3개씩 묶음이 ' + repeats + '묶음 들어가요! (3 × ' + repeats + ' = ' + total + ')',
            '한 묶음마다 ' + target.name + '이 1개씩 있으므로 모두 ' + repeats + '개예요!'
          ],
          explanation: '3개씩 묶으면 ' + repeats + '묶음(3 × ' + repeats + ' = ' + total + ')이 되고, 한 묶음에 ' + target.name + '이 1개씩이므로 모두 ' + repeats + '개입니다.',
          parentTip: '나눗셈 대신 ‘3개씩 몇 묶음이면 ' + total + '개가 될까?(3단 곱셈구구)’로 생각하게 해 주세요.'
        };
      }
    },

    /* ======================== LV.3 응용문제 (6종) ======================== */
    {
      id: 'u6_lv3_torn_add_table',
      lessonIds: ['2-2-u6-l3', '2-2-u6-l6'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const r0 = rng.int(2, 7);
        const c0 = rng.int(2, 7);
        const rows = [r0, r0 + 1, r0 + 2];
        const cols = [c0, c0 + 1, c0 + 2];
        const ans = (r0 + 2) + (c0 + 2);
        return {
          fp: 'u6_tadd_' + r0 + '_' + c0,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l3',
          sourceTag: '응용 · 찢어진 덧셈표',
          prompt: '덧셈표의 일부분이 찢어졌습니다. 덧셈표의 규칙을 찾아 <b>★</b>에 알맞은 수를 구해 보세요.',
          speechText: '찢어진 덧셈표 조각에서 별표에 알맞은 수를 구해 보세요.',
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
            '가운데 칸(' + ((r0 + 1) + (c0 + 1)) + ')에서 오른쪽 아래 대각선(↘)으로 1칸 가면 ★이에요.',
            ((r0 + 1) + (c0 + 1)) + ' + 2 = ' + ans + '이에요!'
          ],
          explanation: '덧셈표의 ↘ 대각선은 2씩 커지므로 ' + ((r0 + 1) + (c0 + 1)) + ' + 2 = ' + ans + '입니다.',
          parentTip: '머리줄이 없는 찢어진 덧셈표에서도 +1, +2 규칙을 이용하면 바로 풀 수 있습니다!'
        };
      }
    },
    {
      id: 'u6_lv3_torn_mul_table',
      lessonIds: ['2-2-u6-l4', '2-2-u6-l6'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const r0 = rng.int(2, 6);
        const c0 = rng.int(3, 6);
        const rows = [r0, r0 + 1, r0 + 2];
        const cols = [c0, c0 + 1, c0 + 2];
        const ans = (r0 + 2) * (c0 + 2);
        return {
          fp: 'u6_tmul_' + r0 + '_' + c0,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l4',
          sourceTag: '응용 · 찢어진 곱셈표',
          prompt: '곱셈표의 일부분이 찢어졌습니다. 규칙을 찾아 <b>★</b>에 알맞은 수를 구해 보세요.',
          speechText: '찢어진 곱셈표 조각에서 별표에 알맞은 수를 구해 보세요.',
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
            '맨 아래 가로줄의 처음 두 수(' + ((r0 + 2) * c0) + ', ' + ((r0 + 2) * (c0 + 1)) + ')의 차이를 구해 보세요.',
            '차이가 ' + (r0 + 2) + '이므로 오른쪽으로 갈 때마다 ' + (r0 + 2) + '씩 커져요!',
            ((r0 + 2) * (c0 + 1)) + ' + ' + (r0 + 2) + ' = ' + ans + '이에요!'
          ],
          explanation: '셋째 줄은 ' + (r0 + 2) + '씩 커지는 ' + (r0 + 2) + '단이므로 ' + ((r0 + 2) * (c0 + 1)) + ' + ' + (r0 + 2) + ' = ' + ans + '입니다.',
          parentTip: '가로줄 차이와 세로줄 차이 두 방향으로 검산해 보면 실수가 절대 나지 않습니다!'
        };
      }
    },
    {
      id: 'u6_lv3_blocks_6th',
      lessonIds: ['2-2-u6-l2', '2-2-u6-l6'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const start = rng.pick([1, 2, 3]);
        const diff = rng.pick([2, 3, 4]);
        const nth = rng.pick([5, 6]);
        const c1 = start, c2 = start + diff, c3 = start + diff * 2;
        const ans = start + diff * (nth - 1);
        return {
          fp: 'u6_b6_' + start + '_' + diff + '_' + nth,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l2',
          sourceTag: '응용 · 먼 단계 추론',
          prompt: '쌓기나무를 첫째 <b>' + c1 + '개</b>, 둘째 <b>' + c2 + '개</b>, 셋째 <b>' + c3 + '개</b>와 같은 규칙으로 계속 쌓았습니다. <b>' + (nth === 5 ? '다섯째' : '여섯째') + '</b> 모양을 쌓으려면 쌓기나무가 몇 개 필요한가요?',
          speechText: c1 + '개, ' + c2 + '개, ' + c3 + '개 규칙으로 쌓을 때 ' + (nth === 5 ? '다섯째' : '여섯째') + ' 모양은 몇 개 필요한가요?',
          visual: {
            type: 'skip-train',
            items: [
              { val: c1 + '개' }, { val: c2 + '개' }, { val: c3 + '개' },
              { val: '넷째', blank: true, mark: '4째' },
              { val: nth === 5 ? '?' : '5째', blank: true, mark: nth === 5 ? '?' : '5째' }
            ].concat(nth === 6 ? [{ val: '?', blank: true, mark: '?' }] : [])
          },
          inputType: 'keypad',
          unit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: [
            '단계가 커질 때마다 쌓기나무가 ' + diff + '개씩 늘어나고 있어요.',
            '넷째는 ' + (c3 + diff) + '개' + (nth === 6 ? (', 다섯째는 ' + (c3 + diff * 2) + '개') : '') + '예요.',
            (nth === 5 ? '다섯째' : '여섯째') + '는 ' + ans + '개예요!'
          ],
          explanation: diff + '개씩 늘어나므로 ' + c1 + ' → ' + c2 + ' → ' + c3 + ' → ' + (c3 + diff) + ' → ' + (c3 + diff * 2) + (nth === 6 ? (' → ' + ans) : '') + '으로 ' + ans + '개입니다.',
          parentTip: '공식을 외우게 하지 말고 빈칸을 한 단계씩 차례로 써 내려가며 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u6_lv3_growing_diff_seq',
      lessonIds: ['2-2-u6-l5', '2-2-u6-l6'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const start = rng.int(1, 5);
        // +1, +2, +3, +4, +5
        const n0 = start;
        const n1 = n0 + 1;
        const n2 = n1 + 2;
        const n3 = n2 + 3;
        const n4 = n3 + 4;
        const ans = n4 + 5;
        return {
          fp: 'u6_gdiff_' + start,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          sourceTag: '응용 · 늘어나는 수 규칙',
          prompt: '수의 배열에서 규칙을 찾아 <b>□</b> 안에 알맞은 수를 구해 보세요.',
          speechText: n0 + ', ' + n1 + ', ' + n2 + ', ' + n3 + ', ' + n4 + ' 다음에 올 수는 얼마인가요?',
          visual: {
            type: 'skip-train',
            items: [n0, n1, n2, n3, n4].map(function (v) { return { val: String(v) }; }).concat([{ val: '?', blank: true }])
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '이웃한 두 수의 차이를 차례로 적어 보세요.',
            '+1, +2, +3, +4씩 커지고 있어요! 다음에는 얼마가 커질까요?',
            '다음에는 +5 커지므로 ' + n4 + ' + 5 = ' + ans + '이에요!'
          ],
          explanation: '커지는 수가 +1, +2, +3, +4, +5로 1씩 늘어나므로 ' + n4 + ' + 5 = ' + ans + '입니다.',
          parentTip: '같은 수씩 커지지 않을 때는 화살표 위에 +1, +2, +3, +4를 적어 보면 숨은 규칙이 드러납니다!'
        };
      }
    },
    {
      id: 'u6_lv3_pattern_aabb',
      lessonIds: ['2-2-u6-l1'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const picked = rng.shuffle(SHAPES).slice(0, 4);
        const A = picked[0], B = picked[1], C = picked[2];
        // Pattern: A, A, B, C (len 4)
        const unit = [A, A, B, C];
        const hidePos = rng.pick([8, 9, 10]); // 0-indexed
        const items = [];
        for (let i = 0; i <= hidePos; i++) {
          items.push(i === hidePos ? { blank: true, mark: '?' } : unit[i % 4]);
        }
        const ansObj = unit[hidePos % 4];
        return {
          fp: 'u6_aabc_' + A.shape + '_' + B.shape + '_' + hidePos,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l1',
          sourceTag: '응용 · 4개 묶음 무늬',
          prompt: '규칙에 따라 모양을 늘어놓았습니다. <b>?</b>에 알맞은 모양을 고르세요.',
          speechText: '4개씩 반복되는 무늬에서 물음표 자리에 들어갈 모양을 골라 보세요.',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: uniqueChoices(rng, ansObj.name, picked.map(function (p) { return p.name; })),
          answer: ansObj.name,
          answerDisplay: ansObj.name,
          hints: [
            '같은 모양이 연달아 두 번 나오는 곳을 잘 살펴보세요!',
            '(' + A.name + ', ' + A.name + ', ' + B.name + ', ' + C.name + ') 4개가 한 묶음으로 반복돼요.',
            '따라서 ? 자리에는 ' + ansObj.name + '이 와요!'
          ],
          explanation: '4개 묶음(' + A.name + ', ' + A.name + ', ' + B.name + ', ' + C.name + ')이 반복되므로 ?에는 ' + ansObj.name + '이 들어갑니다.',
          parentTip: '같은 모양이 2번 이어져 나오는 복합 무늬에서는 4개씩 선을 그어 나누어 보게 하세요.'
        };
      }
    },
    {
      id: 'u6_lv3_seat_row_rule',
      lessonIds: ['2-2-u6-l5', '2-2-u6-l4'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const perRow = rng.pick([4, 5, 6]);
        const targetRow = rng.int(4, 6);
        const colPos = rng.int(1, perRow);
        const ans = (targetRow - 1) * perRow + colPos;
        const grid = [
          [1, 2, 3, 4],
          [1 + perRow, 2 + perRow, 3 + perRow, 4 + perRow]
        ];
        return {
          fp: 'u6_seat_' + perRow + '_' + targetRow + '_' + colPos,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          sourceTag: '응용 · 좌석 번호 규칙',
          prompt: '공연장 의자에 한 줄에 <b>' + perRow + '개씩</b> 1번부터 차례로 번호를 붙였습니다. <b>' + targetRow + '번째 줄의 왼쪽에서 ' + colPos + '번째</b> 의자 번호는 몇 번인가요?',
          speechText: '한 줄에 ' + perRow + '개씩 번호를 붙일 때 ' + targetRow + '번째 줄의 ' + colPos + '번째 의자는 몇 번인가요?',
          visual: { type: 'skip-grid-2d', hintRow: '오른쪽 +1', hintCol: '아래줄 +' + perRow, grid: grid },
          inputType: 'keypad',
          unit: '번',
          answer: String(ans),
          answerDisplay: ans + '번',
          hints: [
            '아래 줄로 1줄 내려갈 때마다 번호가 ' + perRow + '씩 커져요!',
            (targetRow - 1) + '번째 줄 끝 번호는 ' + perRow + ' × ' + (targetRow - 1) + ' = ' + ((targetRow - 1) * perRow) + '번이에요.',
            '거기서 ' + colPos + '번째이므로 ' + ((targetRow - 1) * perRow) + ' + ' + colPos + ' = ' + ans + '번이에요!'
          ],
          explanation: (targetRow - 1) + '줄까지 모두 ' + ((targetRow - 1) * perRow) + '개이고, ' + targetRow + '번째 줄 ' + colPos + '번째이므로 ' + ((targetRow - 1) * perRow) + ' + ' + colPos + ' = ' + ans + '번입니다.',
          parentTip: '앞 줄의 마지막 번호(곱셈구구)를 먼저 찾은 뒤 왼쪽에서 세는 전략이 아주 명쾌합니다!'
        };
      }
    },

    /* ======================== LV.4 ★심화문제 (6종) ======================== */
    {
      id: 'u6_lv4_nth_shape_bundle',
      lessonIds: ['2-2-u6-l1', '2-2-u6-l6'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const unitLen = rng.pick([3, 4]);
        const picked = rng.shuffle(SHAPES).slice(0, 4);
        const unit = picked.slice(0, unitLen);
        const mult = rng.int(4, 6);
        const rem = rng.int(1, unitLen - 1);
        const nth = unitLen * mult + rem; // e.g., 14th, 17th, 19th, 22nd
        const ansObj = unit[rem - 1];
        const items = [];
        for (let i = 0; i < unitLen * 2; i++) items.push(unit[i % unitLen]);
        return {
          fp: 'u6_nths_' + unitLen + '_' + nth + '_' + unit[0].shape,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l1',
          sourceTag: '★심화 · N번째 모양',
          prompt: '그림과 같은 규칙으로 모양을 계속 늘어놓을 때, 처음부터 <b>' + nth + '번째</b>에 놓일 모양은 무엇인가요?',
          speechText: unitLen + '개씩 반복되는 무늬에서 ' + nth + '번째 모양은 무엇인가요?',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: uniqueChoices(rng, ansObj.name, picked.map(function (p) { return p.name; })),
          answer: ansObj.name,
          answerDisplay: ansObj.name,
          hints: [
            unitLen + '개씩 한 묶음이 되풀이되므로 ' + unitLen + '씩 뛰어 세어 보세요!',
            unitLen + ' × ' + mult + ' = ' + (unitLen * mult) + '번째에서 한 묶음이 딱 끝나요.',
            nth + '번째는 새 묶음의 ' + rem + '번째 모양이므로 ' + ansObj.name + '이에요!'
          ],
          explanation: unitLen + '개씩 반복되므로 ' + (unitLen * mult) + '번째까지 ' + mult + '묶음이 끝나고, ' + nth + '번째는 다음 묶음의 ' + rem + '번째 모양인 ' + ansObj.name + '입니다.',
          parentTip: '나눗셈 나머지 식 대신 ‘' + unitLen + '단 곱셈구구로 가장 가까운 묶음 끝(' + (unitLen * mult) + '번째)을 찾고 몇 칸 더 가는지 세기’로 지도해 주세요!'
        };
      }
    },
    {
      id: 'u6_lv4_blocks_total_sum',
      lessonIds: ['2-2-u6-l2', '2-2-u6-l6'],
      level: 4,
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
          fp: 'u6_btot_' + step,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l2',
          sourceTag: '★심화 · 전체 합계 추론',
          prompt: '규칙에 따라 첫째부터 <b>넷째 모양까지 모두</b> 만들려면 쌓기나무는 <b>모두 합쳐 몇 개</b>가 필요한가요?',
          speechText: '첫째부터 넷째 모양까지 모두 만들 때 필요한 쌓기나무의 합계는 몇 개인가요?',
          visual: { type: 'block-steps', steps: steps },
          inputType: 'keypad',
          unit: '개',
          answer: String(total),
          answerDisplay: total + '개',
          hints: [
            '넷째 모양 하나만 묻는 게 아니라 ‘첫째~넷째 모두 합쳐서’ 묻는 문제예요!',
            '첫째 ' + c1 + '개, 둘째 ' + c2 + '개, 셋째 ' + c3 + '개, 넷째 ' + c4 + '개예요.',
            c1 + ' + ' + c2 + ' + ' + c3 + ' + ' + c4 + ' = ' + total + '개예요!'
          ],
          explanation: '첫째(' + c1 + ') + 둘째(' + c2 + ') + 셋째(' + c3 + ') + 넷째(' + c4 + ') = ' + total + '개입니다.',
          parentTip: '‘넷째 모양의 개수’와 ‘첫째~넷째까지 모두 합친 개수’를 구분해서 읽는 독해력이 중요합니다.'
        };
      }
    },
    {
      id: 'u6_lv4_add_table_sum_two',
      lessonIds: ['2-2-u6-l3', '2-2-u6-l6'],
      level: 4,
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
          fp: 'u6_at2sum_' + r0 + '_' + c0,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l3',
          sourceTag: '★심화 · 찢어진 표 두 빈칸',
          prompt: '덧셈표의 일부분입니다. 규칙을 찾아 <b>㉠과 ㉡에 알맞은 수의 합</b>을 구해 보세요.',
          speechText: '찢어진 덧셈표에서 기억과 니은에 알맞은 두 수의 합을 구해 보세요.',
          visual: {
            type: 'add-mul-table',
            op: '+',
            hideHeaders: true,
            rows: rows,
            cols: cols,
            hideList: [
              { r: 0, c: 2, mark: '㉠' },
              { r: 2, c: 1, mark: '㉡' }
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + ' (㉠=' + vA + ', ㉡=' + vB + ')',
          hints: [
            '덧셈표는 오른쪽으로 +1, 아래쪽으로 +1씩 커져요.',
            '㉠은 ' + (vA - 1) + '의 오른쪽이므로 ' + vA + ', ㉡은 ' + (vB - 1) + '의 오른쪽이므로 ' + vB + '예요.',
            '㉠ + ㉡ = ' + vA + ' + ' + vB + ' = ' + ans + '이에요!'
          ],
          explanation: '㉠ = ' + vA + ', ㉡ = ' + vB + '이므로 ㉠ + ㉡ = ' + vA + ' + ' + vB + ' = ' + ans + '입니다.',
          parentTip: '두 빈칸의 값을 각각 구한 뒤 마지막에 ‘합’을 구하는지 ‘차’를 구하는지 문제를 다시 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u6_lv4_mul_table_cross_find',
      lessonIds: ['2-2-u6-l4', '2-2-u6-l6'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const r0 = rng.int(2, 6);
        const c0 = rng.int(2, 6);
        const rows = [r0, r0 + 1, r0 + 2];
        const cols = [c0, c0 + 1, c0 + 2];
        const vA = r0 * (c0 + 2);
        const vB = (r0 + 2) * (c0 + 2);
        const ans = vB - vA; // always 2 * (c0 + 2)
        return {
          fp: 'u6_mt2d_' + r0 + '_' + c0,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l4',
          sourceTag: '★심화 · 곱셈표 추론',
          prompt: '곱셈표의 일부분입니다. 규칙을 찾아 <b>㉡ − ㉠</b>을 구해 보세요.',
          speechText: '찢어진 곱셈표에서 니은 빼기 기억은 얼마인가요?',
          visual: {
            type: 'add-mul-table',
            op: '×',
            hideHeaders: true,
            rows: rows,
            cols: cols,
            hideList: [
              { r: 0, c: 2, mark: '㉠' },
              { r: 2, c: 2, mark: '㉡' }
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + ' (㉡=' + vB + ', ㉠=' + vA + ')',
          hints: [
            '첫째 가로줄은 ' + r0 + '씩 커지므로 ㉠ = ' + (r0 * (c0 + 1)) + ' + ' + r0 + ' = ' + vA + '예요.',
            '셋째 가로줄은 ' + (r0 + 2) + '씩 커지므로 ㉡ = ' + ((r0 + 2) * (c0 + 1)) + ' + ' + (r0 + 2) + ' = ' + vB + '예요.',
            '㉡ − ㉠ = ' + vB + ' − ' + vA + ' = ' + ans + '이에요!'
          ],
          explanation: '㉠ = ' + vA + ', ㉡ = ' + vB + '이므로 ㉡ − ㉠ = ' + vB + ' − ' + vA + ' = ' + ans + '입니다.',
          parentTip: '같은 세로줄에서 2칸 내려가면 세로줄 단(' + (c0 + 2) + ')의 2배만큼 커진다는 것도 신기한 발견입니다!'
        };
      }
    },
    {
      id: 'u6_lv4_hundred_chart_far',
      lessonIds: ['2-2-u6-l5', '2-2-u6-l6'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const base = rng.int(12, 45);
        const downSteps = rng.int(2, 4);
        const rightSteps = rng.int(1, 3);
        const ans = base + downSteps * 10 + rightSteps;
        return {
          fp: 'u6_100f_' + base + '_' + downSteps + '_' + rightSteps,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          sourceTag: '★심화 · 수 배열표 이동',
          prompt: '1부터 100까지의 수 배열표에서 <b>' + base + '</b>에서 <b>아래로 ' + downSteps + '칸</b>, 다시 <b>오른쪽으로 ' + rightSteps + '칸</b> 이동한 자리에 있는 수는 얼마인가요?',
          speechText: '수 배열표에서 ' + base + '에서 아래로 ' + downSteps + '칸, 오른쪽으로 ' + rightSteps + '칸 간 자리의 수는 얼마인가요?',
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
            base + '에서 아래로 ' + downSteps + '칸 가면 ' + (downSteps * 10) + ' 커져서 ' + (base + downSteps * 10) + '이 돼요.',
            '거기서 오른쪽으로 ' + rightSteps + '칸 가면 ' + rightSteps + ' 더 커져요.',
            (base + downSteps * 10) + ' + ' + rightSteps + ' = ' + ans + '이에요!'
          ],
          explanation: base + ' + ' + (downSteps * 10) + ' + ' + rightSteps + ' = ' + ans + '입니다.',
          parentTip: '아래로 이동 = 십의 자리 증가, 오른쪽으로 이동 = 일의 자리 증가로 연결해 주세요.'
        };
      }
    },
    {
      id: 'u6_lv4_dual_pattern_seq',
      lessonIds: ['2-2-u6-l5', '2-2-u6-l6'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        // Alternating +a, +b pattern e.g. +2, +5, +2, +5...
        const start = rng.int(2, 10);
        const a = rng.pick([2, 3]);
        const b = rng.pick([5, 6, 7]);
        const seq = [start, start + a, start + a + b, start + 2 * a + b, start + 2 * a + 2 * b];
        const ans = seq[4] + a;
        return {
          fp: 'u6_alt_' + start + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          sourceTag: '★심화 · 번갈아 커지는 규칙',
          prompt: '수의 배열에서 숨은 규칙을 찾아 <b>□</b> 안에 알맞은 수를 구해 보세요.',
          speechText: seq.join(', ') + ' 다음에 올 수는 얼마인가요?',
          visual: {
            type: 'skip-train',
            items: seq.map(function (v) { return { val: String(v) }; }).concat([{ val: '?', blank: true }])
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '이웃한 두 수의 차이를 차례로 구해 보세요!',
            '+' + a + ', +' + b + ', +' + a + ', +' + b + '가 번갈아 나오고 있어요!',
            '다음에는 +' + a + ' 차례이므로 ' + seq[4] + ' + ' + a + ' = ' + ans + '이에요!'
          ],
          explanation: '+' + a + '와 +' + b + '가 번갈아 나타나는 규칙이므로 ' + seq[4] + ' + ' + a + ' = ' + ans + '입니다.',
          parentTip: '화살표 위에 차이를 차례로 적으면 ‘+2, +5, +2, +5’처럼 번갈아 나오는 규칙이 보입니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-2-u6', templates);
})(window);
