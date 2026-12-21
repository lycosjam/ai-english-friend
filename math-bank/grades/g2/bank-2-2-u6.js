/* =========================================================
   grades/g2/bank-2-2-u6.js · 2학년 2학기 6단원 [규칙 찾기] 문제은행
   - 2022 개정 동아출판 2-2 교과서(128~145쪽) & 수학익힘(83~96쪽) 100% 준수
   - 7개 전 차시 × 4단계(개념·유형·응용·심화) 완전 커버 · 38종 파라미터 템플릿
   - 선행 금지: 등차/등비수열 공식, 문자식(n, x, y), 나눗셈 나머지 식(÷) 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;
  const H = MathBank.helpers;

  function fmtClock(h, m) {
    return m === 0 ? (h + '시') : (h + '시 ' + m + '분');
  }

  function makePermAccepts(arr, sep) {
    const out = [];
    const sp = sep != null ? sep : ' ';
    function perm(curr, rest) {
      if (rest.length === 0) {
        const j = curr.join(sp);
        if (out.indexOf(j) === -1) out.push(j);
        return;
      }
      for (let i = 0; i < rest.length; i++) {
        perm(curr.concat([rest[i]]), rest.slice(0, i).concat(rest.slice(i + 1)));
      }
    }
    perm([], arr.slice());
    return out;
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
    /* ======================== LV.1 개념문제 (10종) ======================== */
    {
      id: 'u6_lv1_pattern_next',
      lessonIds: ['2-2-u6-l1', '2-2-u6-l7'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const picked = rng.shuffle(SHAPES).slice(0, 4);
        const unitLen = rng.pick([2, 3]);
        const unit = picked.slice(0, unitLen);
        const totalShow = unitLen === 2 ? 7 : 8;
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
          explanation: '(' + unit.map(function (u) { return u.name; }).join(', ') + ') 모양이 ' + unitLen + '개씩 반복되므로 ?에는 ' + ansObj.name + ' 모양이 들어갑니다.',
          parentTip: '반복되는 한 묶음 아래에 괄호(‿)를 그려 주면 규칙이 한눈에 보입니다.'
        };
      }
    },
    {
      id: 'u6_lv1_pattern_to_numbers',
      lessonIds: ['2-2-u6-l1'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const picked = rng.shuffle(SHAPES).slice(0, 3);
        const mode = rng.pick(['12', '123', '112']);
        let unit, numStr, wrongs;
        if (mode === '12') {
          unit = [picked[0], picked[1]];
          numStr = '1, 2, 1, 2, 1, 2';
          wrongs = ['1, 2, 3, 1, 2, 3', '1, 1, 2, 1, 1, 2', '1, 2, 2, 1, 2, 2'];
        } else if (mode === '123') {
          unit = [picked[0], picked[1], picked[2]];
          numStr = '1, 2, 3, 1, 2, 3';
          wrongs = ['1, 2, 1, 2, 1, 2', '1, 1, 2, 3, 1, 1', '1, 3, 2, 1, 3, 2'];
        } else {
          unit = [picked[0], picked[0], picked[1]];
          numStr = '1, 1, 2, 1, 1, 2';
          wrongs = ['1, 2, 1, 2, 1, 2', '1, 2, 2, 1, 2, 2', '1, 2, 3, 1, 2, 3'];
        }
        const items = [];
        for (let i = 0; i < 6; i++) items.push(unit[i % unit.length]);
        return {
          fp: 'u6_p2n_' + mode + '_' + picked[0].shape,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l1',
          sourceTag: '익힘 85쪽 개념',
          prompt: '무늬의 규칙을 찾아 <b>숫자(1, 2, 3…)</b>로 바꾸어 바르게 나타낸 것을 고르세요.',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: uniqueChoices(rng, numStr, wrongs),
          answer: numStr,
          answerDisplay: numStr,
          hints: [
            '같은 모양에는 같은 숫자를, 다른 모양에는 다른 숫자를 붙여 보세요!',
            '첫 번째 모양을 1, 두 번째 새로운 모양을 2라고 하면 어떤 숫자 줄이 되나요?',
            '바르게 나타낸 숫자 규칙은 ' + numStr + '이에요!'
          ],
          explanation: '모양을 순서대로 1, 2, 3…으로 바꾸면 ' + numStr + '입니다.',
          parentTip: '익힘 85쪽 3번(빵 진열 무늬를 숫자로 바꾸어 나타내기) 문항입니다.'
        };
      }
    },
    {
      id: 'u6_lv1_grid_diag_same',
      lessonIds: ['2-2-u6-l2'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const unit = rng.shuffle(SHAPES).slice(0, 2);
        const other = SHAPES.filter(function (s) { return unit.indexOf(s) === -1; }).slice(0, 2);
        const br = rng.int(1, 2), bc = rng.int(1, 2);
        const grid = [];
        for (let r = 0; r < 3; r++) {
          const row = [];
          for (let c = 0; c < 3; c++) {
            if (r === br && c === bc) row.push({ blank: true, mark: '?' });
            else row.push(unit[(r + c) % 2]);
          }
          grid.push(row);
        }
        const ansObj = unit[(br + bc) % 2];
        return {
          fp: 'u6_gchk_' + unit[0].shape + '_' + br + '_' + bc,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l2',
          sourceTag: '익힘 86쪽 개념',
          prompt: '바둑판처럼 2가지 모양이 번갈아 놓인 무늬판입니다. <b>?</b>에 알맞은 모양을 고르세요.',
          visual: { type: 'pattern-grid', grid: grid },
          inputType: 'choice',
          choices: uniqueChoices(rng, ansObj.name, [unit[0].name, unit[1].name, other[0].name, other[1].name]),
          answer: ansObj.name,
          answerDisplay: ansObj.name,
          hints: [
            '가로줄과 세로줄 모두 2가지 모양이 번갈아 나와요!',
            '?의 왼쪽이나 위쪽 칸과 다른 모양이 들어가야 해요.',
            '?에 알맞은 모양은 ' + ansObj.name + ' 모양이에요!'
          ],
          explanation: '가로·세로로 두 모양이 번갈아 나타나므로 ?에는 ' + ansObj.name + ' 모양이 들어갑니다.',
          parentTip: '익힘 86쪽 무늬(2) 기초 유형입니다. 2차원 무늬판에서 가로·세로 규칙을 함께 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u6_lv1_blocks_linear',
      lessonIds: ['2-2-u6-l3', '2-2-u6-l7'],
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
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l3',
          sourceTag: '교과서 개념',
          prompt: '쌓기나무를 규칙에 따라 쌓았습니다. <b>넷째</b>에 필요한 쌓기나무는 몇 개인가요?',
          visual: { type: 'block-steps', steps: steps },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: [
            '개수가 ' + counts.join(' → ') + ko.j(counts[2], '으로/로') + ' 바뀌고 있어요.',
            '다음 단계로 갈 때마다 쌓기나무가 ' + stepDiff + '개씩 늘어나요!',
            '셋째 ' + counts[2] + '개에서 ' + stepDiff + '개를 더하면 ' + ans + '개예요!'
          ],
          explanation: '단계마다 ' + stepDiff + '개씩 늘어나므로 넷째는 ' + counts[2] + ' + ' + stepDiff + ' = ' + ans + '개입니다.',
          parentTip: '그림 아래에 개수를 숫자로 적으면 규칙이 바로 보입니다.'
        };
      }
    },
    {
      id: 'u6_lv1_blocks_repeat_rule',
      lessonIds: ['2-2-u6-l3'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const mode = rng.pick(['floor', 'alt23']);
        if (mode === 'floor') {
          const steps = [
            { label: '1째 (1층)', blocks: makeRowBlocks(1, 1) },
            { label: '2째 (2층)', blocks: makeRowBlocks(1, 2) },
            { label: '3째 (3층)', blocks: makeRowBlocks(1, 3) },
            { label: '4째 (1층)', blocks: makeRowBlocks(1, 1) },
            { label: '5째 (2층)', blocks: makeRowBlocks(1, 2) }
          ];
          return {
            fp: 'u6_blrep_floor',
            lessonId: (ctx && ctx.lessonId) || '2-2-u6-l3',
            sourceTag: '익힘 88쪽 개념',
            prompt: '쌓기나무를 왼쪽부터 <b>1층, 2층, 3층</b>이 되풀이되게 쌓았습니다. <b>여섯째</b> 자리에는 몇 층으로 쌓아야 할까요?',
            visual: { type: 'block-steps', fullWidth: true, steps: steps },
            inputType: 'keypad',
            answerUnit: '층',
            answer: '3',
            answerDisplay: '3층',
            hints: [
              '1층 → 2층 → 3층이 반복되고 있어요!',
              '넷째 1층, 다섯째 2층 다음은 몇 층일까요?',
              '여섯째는 3층이에요!'
            ],
            explanation: '1층, 2층, 3층이 되풀이되므로 다섯째(2층) 다음인 여섯째는 3층입니다.',
            parentTip: '익힘 88쪽 1번(1층, 2층, 3층 반복) 문항입니다.'
          };
        }
        const steps = [
          { label: '1째 (2개)', blocks: makeRowBlocks(1, 2) },
          { label: '2째 (3개)', blocks: makeRowBlocks(1, 3) },
          { label: '3째 (2개)', blocks: makeRowBlocks(1, 2) },
          { label: '4째 (3개)', blocks: makeRowBlocks(1, 3) }
        ];
        const ans = '왼쪽에서 오른쪽으로 2개, 3개씩 반복됩니다.';
        return {
          fp: 'u6_blrep_23',
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l3',
          sourceTag: '익힘 89쪽 개념',
          prompt: '규칙에 따라 쌓은 쌓기나무를 보고, 규칙을 <b>바르게 설명한 것</b>을 고르세요.',
          visual: { type: 'block-steps', fullWidth: true, steps: steps },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '2개, 3개, 2개씩 반복됩니다.',
            '오른쪽으로 갈수록 1개씩 계속 늘어납니다.',
            '모두 3개씩 똑같이 쌓았습니다.'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '앞에서부터 개수를 적어 보면 2, 3, 2, 3이에요!',
            '(2개, 3개) 2묶음이 되풀이되는 규칙이에요.',
            '따라서 ‘' + ans + '’가 바른 설명이에요!'
          ],
          explanation: '2개, 3개, 2개, 3개 순서이므로 (2개, 3개)씩 반복됩니다.',
          parentTip: '익힘 89쪽 3번(2개, 3개, 2개 반복과 2개, 3개 반복 구별하기) 핵심 개념입니다.'
        };
      }
    },
    {
      id: 'u6_lv1_add_table_cell',
      lessonIds: ['2-2-u6-l4'],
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
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l4',
          sourceTag: '교과서 개념',
          prompt: '덧셈표의 규칙을 보고 <b>★</b>에 알맞은 수를 구해 보세요.',
          visual: { type: 'add-mul-table', op: '+', rows: rows, cols: cols, hideList: [{ r: hr, c: hc, mark: '★' }] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '덧셈표는 왼쪽 줄의 수와 위쪽 줄의 수를 더한 값이에요.',
            '★은 ' + ko.w(rows[hr], '과/와') + ' ' + ko.w(cols[hc], '이/가') + ' 만나는 칸이에요.',
            rows[hr] + ' + ' + cols[hc] + ' = ' + ans + '이에요!'
          ],
          explanation: '덧셈표에서 ' + rows[hr] + ' + ' + cols[hc] + ' = ' + ans + '입니다. (오른쪽·아래로 1씩 커지는 규칙으로도 확인할 수 있어요!)',
          parentTip: '덧셈표에서 오른쪽으로 +1, 아래로 +1 되는 규칙을 함께 확인해 주세요.'
        };
      }
    },
    {
      id: 'u6_lv1_mul_table_cell',
      lessonIds: ['2-2-u6-l5'],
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
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          sourceTag: '교과서 개념',
          prompt: '곱셈표의 규칙을 보고 <b>★</b>에 알맞은 수를 구해 보세요.',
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
      lessonIds: ['2-2-u6-l6', '2-2-u6-l7'],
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
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          sourceTag: '교과서 개념',
          prompt: '자리 번호의 규칙을 찾아 <b>□</b> 안에 알맞은 수를 구해 보세요.',
          visual: {
            type: 'skip-train',
            items: nums.map(function (n, i) { return i === blankIdx ? { val: '□', blank: true } : { val: String(n) }; })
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
      lessonIds: ['2-2-u6-l6'],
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
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          sourceTag: '익힘 94쪽 개념',
          prompt: '한 줄에 10칸씩 놓인 신발장 번호표의 일부분입니다. 규칙을 찾아 <b>★</b>에 알맞은 번호를 구해 보세요.',
          visual: { type: 'skip-grid-2d', hintRow: '오른쪽 +1', hintCol: '아래쪽 +10', grid: grid },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '한 줄에 10칸씩이므로 오른쪽으로 1씩, 아래로 10씩 커져요.',
            dir === 'down' ? (base + '에서 아래로 1칸 내려갔으므로 10을 더해요.') : (base + '에서 오른쪽으로 1칸, 아래로 1칸 갔으므로 11을 더해요.'),
            '따라서 ★ = ' + ans + '이에요!'
          ],
          explanation: '오른쪽 +1, 아래 +10 규칙에 따라 ★ = ' + ans + '입니다.',
          parentTip: '익힘 94쪽 2번(신발장 번호표)과 백의 수 배열표 규칙은 정확히 같습니다.'
        };
      }
    },
    {
      id: 'u6_lv1_bus_timetable_basic',
      lessonIds: ['2-2-u6-l6'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const isWeekday = rng.bool();
        const hr = rng.pick([8, 9, 10]);
        if (isWeekday) {
          const ans = hr + '시 45분';
          return {
            fp: 'u6_bus1_wd_' + hr,
            lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
            sourceTag: '익힘 95쪽 개념',
            prompt: '서울에서 부산까지 가는 평일 버스 출발 시각표입니다. 규칙을 찾아 <b>?</b>에 알맞은 출발 시각을 고르세요.',
            visual: {
              type: 'skip-train',
              items: [
                { val: hr + ':00' }, { val: hr + ':15' }, { val: hr + ':30' }, { val: '?', blank: true }
              ]
            },
            inputType: 'choice',
            choices: uniqueChoices(rng, ans, [hr + '시 40분', hr + '시 50분', (hr + 1) + '시']),
            answer: ans,
            answerDisplay: ans,
            hints: [
              '앞 버스에서 다음 버스로 갈 때 몇 분씩 커지는지 살펴보세요!',
              '0분 → 15분 → 30분으로 15분 간격으로 출발해요.',
              '30분 + 15분 = 45분이므로 ' + ans + '이에요!'
            ],
            explanation: '평일 버스는 15분 간격으로 출발하므로 ' + hr + ':30 다음은 ' + ans + '입니다.',
            parentTip: '익힘 95쪽 4번(버스 출발 시간표 규칙) 문항입니다.'
          };
        }
        const ans = (hr + 1) + '시';
        return {
          fp: 'u6_bus1_we_' + hr,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          sourceTag: '익힘 95쪽 개념',
          prompt: '서울에서 부산까지 가는 주말 버스 출발 시각표입니다. 규칙을 찾아 <b>?</b>에 알맞은 출발 시각을 고르세요.',
          visual: {
            type: 'skip-train',
            items: [
              { val: hr + ':00' }, { val: hr + ':20' }, { val: hr + ':40' }, { val: '?', blank: true }
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [hr + '시 50분', hr + '시 55분', (hr + 1) + '시 20분']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '0분 → 20분 → 40분으로 20분 간격으로 출발해요!',
            '40분에서 20분이 더 지나면 60분 = 1시간이 돼요.',
            '따라서 다음 출발 시각은 ' + ans + '예요!'
          ],
          explanation: '주말 버스는 20분 간격으로 출발하므로 ' + hr + ':40에서 20분 뒤인 ' + ans + '입니다.',
          parentTip: '익힘 95쪽 4번(평일 15분, 주말 20분 간격)을 4단원 시각 개념과 연결해 확인해 주세요.'
        };
      }
    },

    /* ======================== LV.2 유형문제 (11종) ======================== */
    {
      id: 'u6_lv2_pattern_grid_2d',
      lessonIds: ['2-2-u6-l2', '2-2-u6-l7'],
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
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l2',
          sourceTag: '익힘 핵심유형',
          prompt: '타일 무늬판의 규칙을 찾아 <b>★</b> 칸에 알맞은 모양을 고르세요.',
          visual: { type: 'pattern-grid', grid: grid },
          inputType: 'choice',
          choices: uniqueChoices(rng, ansObj.name, unit.map(function (u) { return u.name; }).concat([extraChoice.name])),
          answer: ansObj.name,
          answerDisplay: ansObj.name,
          hints: [
            '가로줄마다 3가지 모양이 차례대로 반복되고 있어요.',
            '대각선(↙) 방향을 보면 똑같은 모양이 나란히 놓여 있어요!',
            '★ 칸에 들어갈 모양은 ' + ansObj.name + ' 모양이에요!'
          ],
          explanation: '가로·세로로 (' + unit.map(function (u) { return u.name; }).join(' → ') + ') 모양이 한 칸씩 밀리며 반복되므로 ★은 ' + ansObj.name + ' 모양입니다.',
          parentTip: '2차원 무늬판에서는 가로줄 규칙과 대각선(↙) 규칙 두 가지로 교차 확인하면 확실합니다.'
        };
      }
    },
    {
      id: 'u6_lv2_blocks_stair',
      lessonIds: ['2-2-u6-l3', '2-2-u6-l7'],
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
            lessonId: (ctx && ctx.lessonId) || '2-2-u6-l3',
            sourceTag: '익힘 핵심유형',
            prompt: '계단 모양으로 쌓기나무를 쌓았습니다. 규칙에 따라 <b>넷째</b> 모양을 쌓으려면 쌓기나무가 모두 몇 개 필요한가요?',
            visual: { type: 'block-steps', steps: steps },
            inputType: 'keypad',
            answerUnit: '개',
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
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l3',
          sourceTag: '익힘 핵심유형',
          prompt: 'ㄴ자 모양으로 쌓기나무를 쌓았습니다. 규칙에 따라 <b>다섯째</b> 모양을 만들려면 쌓기나무가 모두 몇 개 필요한가요?',
          visual: { type: 'block-steps', steps: steps },
          inputType: 'keypad',
          answerUnit: '개',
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
      id: 'u6_lv2_blocks_top_grow',
      lessonIds: ['2-2-u6-l3'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const base = rng.pick([3, 4]);
        const addEach = rng.pick([1, 2]);
        const c1 = base + addEach;
        const c2 = c1 + addEach;
        const c3 = c2 + addEach;
        const c4 = c3 + addEach;
        function makeTopStep(stepNo) {
          const blks = [];
          for (let c = 0; c < base; c++) blks.push([c, 0]);
          for (let r = 1; r <= stepNo * addEach; r++) blks.push([0, r]);
          return blks;
        }
        return {
          fp: 'u6_btop_' + base + '_' + addEach,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l3',
          sourceTag: '익힘 89쪽 핵심',
          prompt: '그림과 같은 규칙으로 쌓기나무를 쌓을 때, <b>넷째</b> 모양의 쌓기나무는 모두 몇 개인가요?',
          visual: {
            type: 'block-steps',
            fullWidth: true,
            steps: [
              { label: '첫째', blocks: makeTopStep(1) },
              { label: '둘째', blocks: makeTopStep(2) },
              { label: '셋째', blocks: makeTopStep(3) }
            ]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(c4),
          answerDisplay: c4 + '개',
          hints: [
            '단계마다 맨 왼쪽 위에 ' + addEach + '개씩 늘어나요!',
            c1 + ' → ' + c2 + ' → ' + c3 + ' 다음 수는 얼마일까요?',
            c3 + ' + ' + addEach + ' = ' + c4 + '개예요!'
          ],
          explanation: addEach + '개씩 늘어나므로 넷째 모양은 ' + c3 + ' + ' + addEach + ' = ' + c4 + '개입니다.',
          parentTip: '익힘 89쪽 4번(맨 왼쪽 위에 쌓기나무가 늘어나기) 문항입니다.'
        };
      }
    },
    {
      id: 'u6_lv2_add_table_diag',
      lessonIds: ['2-2-u6-l4'],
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
            lessonId: (ctx && ctx.lessonId) || '2-2-u6-l4',
            sourceTag: '익힘 핵심유형',
            prompt: '덧셈표에서 <b>오른쪽 아래(↘) 대각선</b> 방향의 수를 차례로 적었습니다. <b>□</b> 안에 알맞은 수는 얼마인가요?',
            visual: {
              type: 'skip-train',
              items: vals.map(function (v) { return { val: String(v) }; }).concat([{ val: '□', blank: true }])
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
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l4',
          sourceTag: '익힘 핵심유형',
          prompt: '덧셈표에서 <b>왼쪽 아래(↙) 대각선</b> 방향의 수를 차례로 적었습니다. <b>□</b> 안에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'skip-train',
            items: [{ val: String(s) }, { val: String(s) }, { val: String(s) }, { val: '□', blank: true }]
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
      id: 'u6_lv2_odd_add_table',
      lessonIds: ['2-2-u6-l4'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const rows = [1, 3, 5, 7];
        const cols = [1, 3, 5, 7];
        const hr = rng.int(1, 3);
        const hc = rng.int(1, 3);
        const ans = rows[hr] + cols[hc];
        return {
          fp: 'u6_oddat_' + hr + '_' + hc,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l4',
          sourceTag: '익힘 91쪽 핵심',
          prompt: '홀수(1, 3, 5, 7)로 만든 덧셈표입니다. 규칙을 찾아 <b>★</b>에 알맞은 수를 구해 보세요.',
          visual: { type: 'add-mul-table', op: '+', rows: rows, cols: cols, hideList: [{ r: hr, c: hc, mark: '★' }] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '가로와 세로의 수가 2씩 커지므로 표 안의 수도 오른쪽·아래로 2씩 커져요!',
            '왼쪽 수 ' + ko.w(rows[hr], '과/와') + ' 위쪽 수 ' + ko.w(cols[hc], '을/를') + ' 더해 보세요.',
            rows[hr] + ' + ' + cols[hc] + ' = ' + ans + '이에요!'
          ],
          explanation: '홀수 덧셈표에서는 오른쪽·아래로 2씩 커지며 ' + rows[hr] + ' + ' + cols[hc] + ' = ' + ans + '입니다.',
          parentTip: '익힘 91쪽 2번(1, 3, 5, 7, 9 홀수 덧셈표) 핵심 문항입니다.'
        };
      }
    },
    {
      id: 'u6_lv2_mul_table_rule',
      lessonIds: ['2-2-u6-l5'],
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
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          sourceTag: '익힘 핵심유형',
          prompt: '곱셈표의 어느 한 줄에서 이어진 수들입니다. 규칙을 찾아 <b>□</b> 안에 알맞은 수를 구해 보세요.',
          visual: {
            type: 'skip-train',
            items: vals.map(function (v, i) { return i === hideIdx ? { val: '□', blank: true } : { val: String(v) }; })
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
      id: 'u6_lv2_even_mul_table',
      lessonIds: ['2-2-u6-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const rows = [2, 4, 6, 8];
        const cols = [2, 4, 6, 8];
        const hr = rng.int(1, 3);
        const hc = rng.int(1, 3);
        const ans = rows[hr] * cols[hc];
        return {
          fp: 'u6_evenmt_' + hr + '_' + hc,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          sourceTag: '익힘 93쪽 핵심',
          prompt: '짝수(2, 4, 6, 8)로 만든 곱셈표입니다. 규칙을 찾아 <b>★</b>에 알맞은 수를 구해 보세요.',
          visual: { type: 'add-mul-table', op: '×', rows: rows, cols: cols, hideList: [{ r: hr, c: hc, mark: '★' }] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '왼쪽 수 ' + ko.w(rows[hr], '과/와') + ' 위쪽 수 ' + ko.w(cols[hc], '을/를') + ' 곱해요.',
            '가로로 한 칸 갈 때마다 ' + (rows[hr] * 2) + '씩 커지는 규칙도 확인할 수 있어요!',
            rows[hr] + ' × ' + cols[hc] + ' = ' + ans + '이에요!'
          ],
          explanation: rows[hr] + ' × ' + cols[hc] + ' = ' + ans + '입니다.',
          parentTip: '익힘 93쪽 2번(2, 4, 6, 8 짝수 곱셈표) 문항입니다.'
        };
      }
    },
    {
      id: 'u6_lv2_cal_pattern',
      lessonIds: ['2-2-u6-l6'],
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
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          sourceTag: '익힘 핵심유형',
          prompt: '달력의 일부분입니다. 달력 날짜의 규칙을 찾아 <b>★</b>에 알맞은 날짜를 구해 보세요.',
          visual: { type: 'skip-grid-2d', hintRow: '오른쪽 +1일', hintCol: '아래쪽 +7일', grid: grid },
          inputType: 'keypad',
          answerUnit: '일',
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
      id: 'u6_lv2_theater_seat_locate',
      lessonIds: ['2-2-u6-l6'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const perRow = 4;
        const rowNum = rng.int(3, 5);
        const colNum = rng.int(1, 4);
        const seatNo = (rowNum - 1) * perRow + colNum;
        const ans = rowNum + '번째 줄, 왼쪽에서 ' + colNum + '번째 자리';
        const grid = [
          [1, 2, 3, 4],
          [5, 6, 7, 8],
          [9, 10, 11, 12]
        ];
        return {
          fp: 'u6_tloc_' + seatNo,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          sourceTag: '익힘 95쪽 핵심',
          prompt: '공연장 다 구역의 의자가 한 줄에 <b>4개씩</b> 1번부터 차례대로 놓여 있습니다. 의자 번호가 <b>' + seatNo + '번</b>인 자리는 어디일까요?',
          visual: { type: 'skip-grid-2d', hintRow: '오른쪽 +1', hintCol: '아래줄 +4', grid: grid },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            (rowNum - 1) + '번째 줄, 왼쪽에서 ' + colNum + '번째 자리',
            rowNum + '번째 줄, 왼쪽에서 ' + (colNum === 4 ? 3 : colNum + 1) + '번째 자리',
            (rowNum + 1) + '번째 줄, 왼쪽에서 ' + colNum + '번째 자리'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '1줄 1~4번, 2줄 5~8번, 3줄 9~12번, 4줄 13~16번, 5줄 17~20번이에요!',
            seatNo + '번은 ' + rowNum + '번째 줄(' + ((rowNum - 1) * 4 + 1) + '~' + (rowNum * 4) + '번)에 있어요.',
            ((rowNum - 1) * 4 + 1) + '번부터 세면 왼쪽에서 ' + colNum + '번째 자리예요!'
          ],
          explanation: '한 줄에 4개씩이므로 ' + seatNo + '번은 ' + ans + '입니다.',
          parentTip: '익힘 95쪽 3번(공연장 다 구역 18번 자리 찾아가기) 핵심 문항입니다.'
        };
      }
    },
    {
      id: 'u6_lv2_pattern_count_in_strip',
      lessonIds: ['2-2-u6-l1', '2-2-u6-l7'],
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
          visual: { type: 'pattern-strip', items: items },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(repeats),
          answerDisplay: repeats + '개',
          hints: [
            '모양이 3개씩 한 묶음으로 되풀이되고 있어요.',
            total + '개 안에는 3개씩 묶음이 ' + repeats + '묶음 들어가요! (3 × ' + repeats + ' = ' + total + ')',
            '한 묶음마다 ' + target.name + ' 모양이 1개씩 있으므로 모두 ' + repeats + '개예요!'
          ],
          explanation: '3개씩 묶으면 ' + repeats + '묶음(3 × ' + repeats + ' = ' + total + ')이 되고, 한 묶음에 ' + target.name + ' 모양이 1개씩이므로 모두 ' + repeats + '개입니다.',
          parentTip: '나눗셈 대신 ‘3개씩 몇 묶음이면 ' + total + '개가 될까?(3단 곱셈구구)’로 생각하게 해 주세요.'
        };
      }
    },
    {
      id: 'u6_lv2_pattern_grid_2x2_tile',
      lessonIds: ['2-2-u6-l2'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const picked = rng.shuffle(SHAPES).slice(0, 4);
        const A = picked[0], B = picked[1], C = picked[2], D = picked[3];
        // Repeating 2x2 block: [A, B / C, D] across 4 cols x 2 rows -> row2 mirrors row0
        const br = rng.int(1, 2), bc = rng.int(2, 3);
        const base2x2 = [[A, B], [C, D]];
        const grid = [];
        for (let r = 0; r < 3; r++) {
          const row = [];
          for (let c = 0; c < 4; c++) {
            if (r === br && c === bc) row.push({ blank: true, mark: '?' });
            else row.push(base2x2[r % 2][c % 2]);
          }
          grid.push(row);
        }
        const ansObj = base2x2[br % 2][bc % 2];
        return {
          fp: 'u6_p2x2_' + A.shape + '_' + br + '_' + bc,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l2',
          sourceTag: '익힘 87쪽 핵심',
          prompt: '포장지 무늬판에서 2줄씩 되풀이되는 규칙을 찾아 <b>?</b>에 알맞은 모양을 고르세요.',
          visual: { type: 'pattern-grid', grid: grid },
          inputType: 'choice',
          choices: uniqueChoices(rng, ansObj.name, [A.name, B.name, C.name, D.name]),
          answer: ansObj.name,
          answerDisplay: ansObj.name,
          hints: [
            '첫째 줄은 (' + A.name + ', ' + B.name + ')가, 둘째 줄은 (' + C.name + ', ' + D.name + ')가 반복돼요!',
            '셋째 줄은 다시 첫째 줄과 같은 규칙이에요.',
            '?에 알맞은 모양은 ' + ansObj.name + ' 모양이에요!'
          ],
          explanation: '각 가로줄에서 2개씩 반복되고, 세로로도 2줄씩 반복되므로 ?는 ' + ansObj.name + ' 모양입니다.',
          parentTip: '익힘 87쪽 포장지 무늬 규칙 문항입니다. 2×2 큰 타일이 반복된다고 보면 쉽습니다.'
        };
      }
    },

    /* ======================== LV.3 응용문제 (9종) ======================== */
    {
      id: 'u6_lv3_torn_add_table',
      lessonIds: ['2-2-u6-l4', '2-2-u6-l7'],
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
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l4',
          sourceTag: '응용 · 찢어진 덧셈표',
          prompt: '덧셈표의 일부분이 찢어졌습니다. 덧셈표의 규칙을 찾아 <b>★</b>에 알맞은 수를 구해 보세요.',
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
      lessonIds: ['2-2-u6-l5', '2-2-u6-l7'],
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
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          sourceTag: '익힘 93쪽 응용',
          prompt: '곱셈표의 일부분이 찢어졌습니다. 규칙을 찾아 <b>★</b>에 알맞은 수를 구해 보세요.',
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
          parentTip: '익힘 93쪽 3번 유형입니다. 가로줄 차이와 세로줄 차이 두 방향으로 검산해 보게 하세요.'
        };
      }
    },
    {
      id: 'u6_lv3_blocks_6th',
      lessonIds: ['2-2-u6-l3', '2-2-u6-l7'],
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
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l3',
          sourceTag: '응용 · 먼 단계 추론',
          prompt: '쌓기나무를 첫째 <b>' + c1 + '개</b>, 둘째 <b>' + c2 + '개</b>, 셋째 <b>' + c3 + '개</b>와 같은 규칙으로 계속 쌓았습니다. <b>' + (nth === 5 ? '다섯째' : '여섯째') + '</b> 모양을 쌓으려면 쌓기나무가 몇 개 필요한가요?',
          visual: {
            type: 'skip-train',
            items: [
              { val: c1 + '개' }, { val: c2 + '개' }, { val: c3 + '개' },
              { val: '넷째', blank: true, mark: '4째' },
              { val: nth === 5 ? '?' : '5째', blank: true, mark: nth === 5 ? '?' : '5째' }
            ].concat(nth === 6 ? [{ val: '?', blank: true, mark: '?' }] : [])
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: [
            '단계가 커질 때마다 쌓기나무가 ' + diff + '개씩 늘어나고 있어요.',
            '넷째는 ' + (c3 + diff) + '개' + (nth === 6 ? (', 다섯째는 ' + (c3 + diff * 2) + '개') : '') + '예요.',
            (nth === 5 ? '다섯째' : '여섯째') + '는 ' + ans + '개예요!'
          ],
          explanation: diff + '개씩 늘어나므로 ' + c1 + ' → ' + c2 + ' → ' + c3 + ' → ' + (c3 + diff) + ' → ' + (c3 + diff * 2) + (nth === 6 ? (' → ' + ans) : '') + ko.j(ans, '으로/로') + ' ' + ans + '개입니다.',
          parentTip: '공식을 외우게 하지 말고 빈칸을 한 단계씩 차례로 써 내려가며 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u6_lv3_growing_diff_seq',
      lessonIds: ['2-2-u6-l6', '2-2-u6-l7'],
      level: 3,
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
          fp: 'u6_gdiff_' + start,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l7',
          sourceTag: '응용 · 늘어나는 수 규칙',
          prompt: '수의 배열에서 규칙을 찾아 <b>□</b> 안에 알맞은 수를 구해 보세요.',
          visual: {
            type: 'skip-train',
            items: [n0, n1, n2, n3, n4].map(function (v) { return { val: String(v) }; }).concat([{ val: '□', blank: true }])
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
        const unit = [A, A, B, C];
        const hidePos = rng.pick([8, 9, 10]);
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
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: uniqueChoices(rng, ansObj.name, picked.map(function (p) { return p.name; })),
          answer: ansObj.name,
          answerDisplay: ansObj.name,
          hints: [
            '같은 모양이 연달아 두 번 나오는 곳을 잘 살펴보세요!',
            '(' + A.name + ', ' + A.name + ', ' + B.name + ', ' + C.name + ') 4개가 한 묶음으로 반복돼요.',
            '따라서 ? 자리에는 ' + ansObj.name + ' 모양이 와요!'
          ],
          explanation: '4개 묶음(' + A.name + ', ' + A.name + ', ' + B.name + ', ' + C.name + ')이 반복되므로 ?에는 ' + ansObj.name + ' 모양이 들어갑니다.',
          parentTip: '같은 모양이 2번 이어져 나오는 복합 무늬에서는 4개씩 선을 그어 나누어 보게 하세요.'
        };
      }
    },
    {
      id: 'u6_lv3_seat_row_rule',
      lessonIds: ['2-2-u6-l6'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const perRow = rng.pick([4, 5]);
        const targetRow = rng.int(4, 6);
        const colPos = rng.int(1, perRow);
        const ans = (targetRow - 1) * perRow + colPos;
        const row1 = [], row2 = [];
        for (let k = 1; k <= perRow; k++) { row1.push(k); row2.push(perRow + k); }
        const grid = [row1, row2];
        return {
          fp: 'u6_seat_' + perRow + '_' + targetRow + '_' + colPos,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          sourceTag: '익힘 95쪽 응용',
          prompt: '공연장 의자에 한 줄에 <b>' + perRow + '개씩</b> 1번부터 차례로 번호를 붙였습니다. <b>' + targetRow + '번째 줄의 왼쪽에서 ' + colPos + '번째</b> 의자 번호는 몇 번인가요?',
          visual: { type: 'skip-grid-2d', hintRow: '오른쪽 +1', hintCol: '아래줄 +' + perRow, grid: grid },
          inputType: 'keypad',
          answerUnit: '번',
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
    {
      id: 'u6_lv3_bus_nth_depart',
      lessonIds: ['2-2-u6-l6'],
      level: 3,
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
        const candTimes = [mkTime(gap), mkTime(-gap), mkTime(10), mkTime(-10), mkTime(30), mkTime(60)]
          .filter(function (t) { return t !== ans; });
        return {
          fp: 'u6_busn_' + gap + '_' + startH + '_' + nth,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          sourceTag: '익힘 95쪽 응용',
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
            '첫차가 ' + startH + '시 정각이므로 ' + nth + '번째 버스는 ' + gap + '분이 ' + (nth - 1) + '번 지난 시각이에요!',
            gap + '분씩 ' + (nth - 1) + '번 뛰면 모두 ' + totalMin + '분이 지나요.',
            '60분 = 1시간으로 바꾸어 더하면 ' + ans + '예요!'
          ],
          explanation: startH + '시에서 ' + gap + '분씩 ' + (nth - 1) + '번(=' + totalMin + '분) 지나면 ' + ans + '입니다.',
          parentTip: '첫 번째가 시작 시각이므로 ‘N번째 버스 = 간격이 (N−1)번 지남’에 주의하게 해 주세요.'
        };
      }
    },
    {
      id: 'u6_lv3_odd_add_table_rule_find',
      lessonIds: ['2-2-u6-l4'],
      level: 3,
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
          fp: 'u6_oddiag_' + sc.key,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l4',
          sourceTag: '익힘 91쪽 응용',
          prompt: sc.label + '로 만든 덧셈표에서 <b>오른쪽 아래(↘) 대각선</b> 수가 <b>' + sc.diag.join(', ') + ', ★</b>로 이어집니다. ★에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'add-mul-table',
            op: '+',
            rows: sc.nums,
            cols: sc.nums,
            hideList: [{ r: 4, c: 4, mark: '★' }]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '오른쪽으로 +2, 아래로 +2 커지므로 대각선(↘)으로는 4씩 커져요!',
            sc.diag.join(' → ') + '에서 4를 더해 보세요.',
            sc.diag[3] + ' + 4 = ' + ans + '이에요! (' + sc.nums[4] + ' + ' + sc.nums[4] + ' = ' + ans + ')'
          ],
          explanation: '오른쪽·아래로 2씩 커지는 덧셈표의 ↘ 대각선은 4씩 커지므로 ' + sc.diag[3] + ' + 4 = ' + ans + '입니다.',
          parentTip: '일반 덧셈표 ↘는 +2, 홀수·짝수 덧셈표 ↘는 +4가 되는 이유를 비교해 이야기해 보세요.'
        };
      }
    },
    {
      id: 'u6_lv3_grid_diagonal_color_count',
      lessonIds: ['2-2-u6-l2', '2-2-u6-l7'],
      level: 3,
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
          fp: 'u6_gcnt2d_' + unit[0].shape,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l2',
          sourceTag: '응용 · 무늬판 완성 개수',
          prompt: '규칙에 따라 <b>?</b> 두 칸을 모두 채워 무늬판을 완성했을 때, 전체 무늬판에 들어 있는 <b>' + unit[0].name + '</b> 모양은 모두 몇 개가 될까요?',
          visual: { type: 'pattern-grid', grid: grid },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(targetCnt),
          answerDisplay: targetCnt + '개',
          hints: [
            '대각선(↙) 방향이 모두 같은 모양이라는 규칙으로 ? 두 칸을 먼저 채워 보세요!',
            '셋째 줄은 (' + unit[2].name + ', ' + unit[0].name + ', ' + unit[1].name + ', ' + unit[2].name + ') 순서예요.',
            '전체 12칸 중 ' + unit[0].name + ' 모양은 모두 ' + targetCnt + '개예요!'
          ],
          explanation: '빈칸을 채운 뒤 세어 보면 ' + unit[0].name + ' 모양은 1줄 2개, 2줄 1개, 3줄 1개로 모두 ' + targetCnt + '개입니다.',
          parentTip: '빈칸을 채우는 것에서 한 단계 더 나아가 완성된 판의 특정 모양 개수를 세는 응용 문항입니다.'
        };
      }
    },

    /* ======================== LV.4 ★심화문제 (8종) ======================== */
    {
      id: 'u6_lv4_nth_shape_bundle',
      lessonIds: ['2-2-u6-l1', '2-2-u6-l7'],
      level: 4,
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
          fp: 'u6_nths_' + unitLen + '_' + nth + '_' + unit[0].shape,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l1',
          sourceTag: '★심화 · N번째 모양',
          prompt: '그림과 같은 규칙으로 모양을 계속 늘어놓을 때, 처음부터 <b>' + nth + '번째</b>에 놓일 모양은 무엇인가요?',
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
      lessonIds: ['2-2-u6-l3', '2-2-u6-l7'],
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
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l3',
          sourceTag: '★심화 · 전체 합계 추론',
          prompt: '규칙에 따라 첫째부터 <b>넷째 모양까지 모두</b> 만들려면 쌓기나무는 <b>모두 합쳐 몇 개</b>가 필요한가요?',
          visual: { type: 'block-steps', steps: steps },
          inputType: 'keypad',
          answerUnit: '개',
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
      lessonIds: ['2-2-u6-l4', '2-2-u6-l7'],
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
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l4',
          sourceTag: '★심화 · 찢어진 표 두 빈칸',
          prompt: '덧셈표의 일부분입니다. 규칙을 찾아 <b>㉠과 ㉡에 알맞은 수의 합</b>을 구해 보세요.',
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
      lessonIds: ['2-2-u6-l5', '2-2-u6-l7'],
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
        const ans = vB - vA;
        return {
          fp: 'u6_mt2d_' + r0 + '_' + c0,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          sourceTag: '★심화 · 곱셈표 추론',
          prompt: '곱셈표의 일부분입니다. 규칙을 찾아 <b>㉡ − ㉠</b>을 구해 보세요.',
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
      lessonIds: ['2-2-u6-l6', '2-2-u6-l7'],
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
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          sourceTag: '★심화 · 수 배열표 이동',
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
            base + '에서 아래로 ' + downSteps + '칸 가면 ' + (downSteps * 10) + ' 커져서 ' + ko.w(base + downSteps * 10, '이/가') + ' 돼요.',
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
      lessonIds: ['2-2-u6-l6', '2-2-u6-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const start = rng.int(2, 10);
        const a = rng.pick([2, 3]);
        const b = rng.pick([5, 6, 7]);
        const seq = [start, start + a, start + a + b, start + 2 * a + b, start + 2 * a + 2 * b];
        const ans = seq[4] + a;
        return {
          fp: 'u6_alt_' + start + '_' + a + '_' + b,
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
            '이웃한 두 수의 차이를 차례로 구해 보세요!',
            '+' + a + ', +' + b + ', +' + a + ', +' + b + '가 번갈아 나오고 있어요!',
            '다음에는 +' + a + ' 차례이므로 ' + seq[4] + ' + ' + a + ' = ' + ans + '이에요!'
          ],
          explanation: '+' + a + '와 +' + b + '가 번갈아 나타나는 규칙이므로 ' + seq[4] + ' + ' + a + ' = ' + ans + '입니다.',
          parentTip: '화살표 위에 차이를 차례로 적으면 ‘+2, +5, +2, +5’처럼 번갈아 나오는 규칙이 보입니다.'
        };
      }
    },
    {
      id: 'u6_lv4_grid_far_cell',
      lessonIds: ['2-2-u6-l2', '2-2-u6-l7'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const unit = rng.shuffle(SHAPES).slice(0, 3);
        const extra = SHAPES.find(function (s) { return unit.indexOf(s) === -1; });
        // 3-shape left-shift grid: cell(r, c) = unit[(r + c) % 3]
        const targetR = rng.pick([4, 5]); // 1-indexed row (4th or 5th row)
        const targetC = rng.pick([3, 4]); // 1-indexed col
        const ansObj = unit[((targetR - 1) + (targetC - 1)) % 3];
        const grid = [];
        for (let r = 0; r < 3; r++) {
          const row = [];
          for (let c = 0; c < 4; c++) row.push(unit[(r + c) % 3]);
          grid.push(row);
        }
        return {
          fp: 'u6_gfar_' + unit[0].shape + '_' + targetR + '_' + targetC,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l2',
          sourceTag: '★심화 · 아래 줄 추론',
          prompt: '무늬판을 같은 규칙으로 아래로 계속 이어 붙일 때, <b>' + targetR + '째 줄의 왼쪽에서 ' + targetC + '번째</b> 칸에 놓일 모양은 무엇인가요?',
          visual: { type: 'pattern-grid', grid: grid },
          inputType: 'choice',
          choices: uniqueChoices(rng, ansObj.name, unit.map(function (u) { return u.name; }).concat([extra.name])),
          answer: ansObj.name,
          answerDisplay: ansObj.name,
          hints: [
            '첫째, 둘째, 셋째 줄 다음인 넷째 줄은 다시 첫째 줄과 똑같이 시작해요!',
            (targetR === 4 ? '넷째 줄은 첫째 줄과 완전히 같아요.' : '다섯째 줄은 둘째 줄과 완전히 같아요.'),
            '따라서 ' + targetR + '째 줄 ' + targetC + '번째 칸은 ' + ansObj.name + '이에요!'
          ],
          explanation: '3줄마다 같은 줄이 되풀이되므로 ' + targetR + '째 줄은 ' + (targetR - 3) + '째 줄과 같습니다. 따라서 ' + targetC + '번째 칸은 ' + ansObj.name + '입니다.',
          parentTip: '3가지 모양이 한 칸씩 밀리면 4번째 줄이 1번째 줄과 똑같아진다는 주기성을 발견하게 해 주세요.'
        };
      }
    },
    {
      id: 'u6_lv4_bus_same_depart_time',
      lessonIds: ['2-2-u6-l6', '2-2-u6-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const startH = rng.pick([8, 9, 10]);
        const ans = (startH + 1) + '시';
        return {
          fp: 'u6_bussame_' + startH,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          sourceTag: '익힘 95쪽 심화',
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
          choices: uniqueChoices(rng, ans, [
            startH + '시 45분',
            (startH + 1) + '시 15분',
            (startH + 1) + '시 20분'
          ]),
          answer: ans,
          answerDisplay: ans + ' (60분 뒤)',
          hints: [
            '가 버스 출발 분을 차례로 적어 보세요: 0, 15, 30, 45, 60분…',
            '나 버스 출발 분을 차례로 적어 보세요: 0, 20, 40, 60분…',
            '처음으로 겹치는 시간은 60분(= 1시간) 뒤인 ' + ans + '예요!'
          ],
          explanation: '가 버스(15, 30, 45, 60분)와 나 버스(20, 40, 60분)가 처음 만나는 시간은 60분(1시간) 뒤인 ' + ans + '입니다.',
          parentTip: '익힘 95쪽 평일(15분)·주말(20분) 버스 시간표를 활용해 출발 시각을 나열해 찾는 사고력 문항입니다.'
        };
      }
    },

    /* ======================== 신규 교과서 원형 · 5종 입력 (8종) ======================== */
    {
      id: 'u6_lv1_pattern_2blanks_slot',
      lessonIds: ['2-2-u6-l1', '2-2-u6-l7'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const patterns = [
          { key: 'sym1232', seq: [1, 2, 3, 2, 1, 2, 3, 2], hides: [5, 7], desc: '1, 2, 3, 2가 되풀이됩니다.' },
          { key: 'act441', seq: [4, 4, 1, 4, 4, 1, 4, 4], hides: [4, 5], desc: '4, 4, 1이 되풀이됩니다.' },
          { key: 'act133', seq: [1, 3, 3, 1, 3, 3, 1, 3], hides: [4, 6], desc: '1, 3, 3이 되풀이됩니다.' },
          { key: 'alt25', seq: [2, 5, 2, 5, 2, 5], hides: [3, 5], desc: '2, 5가 되풀이됩니다.' }
        ];
        const pat = rng.pick(patterns);
        const v1 = pat.seq[pat.hides[0]];
        const v2 = pat.seq[pat.hides[1]];
        return {
          fp: 'u6_p2bs_' + pat.key,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l1',
          sourceTag: '교과서 원형 · 두 빈칸 규칙',
          prompt: '숫자 규칙을 찾아 <b>①</b>과 <b>②</b>에 알맞은 수를 차례로 써넣으세요.',
          visual: {
            type: 'skip-train',
            items: pat.seq.map(function (v, i) {
              if (i === pat.hides[0]) return { val: '①', blank: true };
              if (i === pat.hides[1]) return { val: '②', blank: true };
              return { val: String(v) };
            })
          },
          inputType: 'multi-slot',
          slots: [
            { id: 's1', label: '①', maxLen: 2 },
            { id: 's2', label: '②', maxLen: 2 }
          ],
          answer: [String(v1), String(v2)],
          answerDisplay: '①=' + v1 + ', ②=' + v2,
          hints: [
            '처음부터 되풀이되는 한 묶음을 찾아보세요.',
            pat.desc
          ],
          explanation: pat.desc + ' 따라서 ① = ' + v1 + ', ② = ' + v2 + '입니다.',
          parentTip: '대칭형(1, 2, 3, 2)이나 동작형(4, 4, 1) 숫자 규칙에서 빠진 두 자리를 채우는 연습입니다.'
        };
      }
    },
    {
      id: 'u6_lv2_bracelet_spiral_rule',
      lessonIds: ['2-2-u6-l2'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const picked = rng.shuffle(SHAPES).slice(0, 4);
        const unitLen = rng.pick([3, 4]);
        const unit = picked.slice(0, unitLen);
        const showLen = unitLen === 3 ? 6 : 8;
        const items = [];
        for (let i = 0; i < showLen; i++) items.push(unit[i % unitLen]);
        items.push({ blank: true, mark: '①' });
        items.push({ blank: true, mark: '②' });
        const a1 = unit[showLen % unitLen];
        const a2 = unit[(showLen + 1) % unitLen];
        const ans = a1.name + ', ' + a2.name;
        const d1 = a2.name + ', ' + a1.name;
        const d2 = unit[(showLen + 2) % unitLen].name + ', ' + a1.name;
        const d3 = a1.name + ', ' + unit[(showLen + 2) % unitLen].name;
        return {
          fp: 'u6_brac_' + unitLen + '_' + a1.shape + '_' + a2.shape,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l2',
          sourceTag: '교과서 원형 · 팔찌·모빌 무늬',
          prompt: '팔찌 구슬의 규칙을 찾아 <b>①, ②</b>에 이어질 모양 짝을 바르게 고르세요.',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [d1, d2, d3]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '처음 ' + unitLen + '개(' + unit.map(function (u) { return u.name; }).join(', ') + ')가 한 묶음으로 반복돼요.',
            '①은 ' + a1.name + ' 모양, ②는 ' + a2.name + ' 모양이에요!'
          ],
          explanation: unitLen + '개씩 반복되므로 ①, ② 자리는 차례대로 ' + ans + '입니다.',
          parentTip: '팔찌·모빌처럼 이어지는 무늬에서 다음 두 칸의 순서까지 함께 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u6_lv1_blocks_pos_rule_chip',
      lessonIds: ['2-2-u6-l3'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const pairs = [
          ['오른쪽', '위쪽'],
          ['앞쪽', '위쪽'],
          ['왼쪽', '앞쪽'],
          ['오른쪽', '뒤쪽']
        ];
        const pair = rng.pick(pairs);
        const d1 = pair[0], d2 = pair[1];
        const ans = d1 + ' ' + d2;
        return {
          fp: 'u6_bpos_' + d1 + '_' + d2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l3',
          sourceTag: '교과서 원형 · 쌓기 방향',
          prompt: '쌓기나무를 쌓은 규칙을 보고, 번갈아 가며 놓이는 <b>두 방향</b>을 눌러 나타내세요.',
          visual: {
            type: 'clue-box',
            title: '쌓기나무를 놓은 순서',
            clues: [
              '첫째: 기준 쌓기나무 1개 놓기',
              '둘째: 바로 앞 쌓기나무의 <b>' + d1 + '</b>에 1개 놓기',
              '셋째: 바로 앞 쌓기나무의 <b>' + d2 + '</b>에 1개 놓기',
              '넷째: <b>' + d1 + '</b>에 1개 → 다섯째: <b>' + d2 + '</b>에 1개'
            ]
          },
          inputType: 'chip-pad',
          chips: ['왼쪽', '오른쪽', '앞쪽', '뒤쪽', '위쪽'],
          chipSeparator: ' ',
          answer: ans,
          acceptAnswers: makePermAccepts([d1, d2], ' '),
          answerDisplay: d1 + ', ' + d2,
          hints: [
            '둘째와 넷째, 셋째와 다섯째에서 반복되는 방향 2가지를 찾아보세요.',
            ko.w(d1, '과/와') + ' ' + d2 + ' 방향이 번갈아 나와요!'
          ],
          explanation: '기준 쌓기나무에서 ' + ko.w(d1, '과/와') + ' ' + d2 + ' 방향으로 번갈아 놓는 규칙입니다.',
          parentTip: '쌓기나무의 개수뿐 아니라 놓이는 방향 규칙을 찾는 활동도 중요합니다.'
        };
      }
    },
    {
      id: 'u6_lv2_add_table_2blanks_slot',
      lessonIds: ['2-2-u6-l4', '2-2-u6-l7'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const kind = rng.pick(['norm', 'odd', 'even']);
        let rows, cols, label;
        if (kind === 'odd') {
          rows = [1, 3, 5, 7]; cols = [1, 3, 5, 7]; label = '홀수 덧셈표';
        } else if (kind === 'even') {
          rows = [2, 4, 6, 8]; cols = [2, 4, 6, 8]; label = '짝수 덧셈표';
        } else {
          const r0 = rng.int(1, 5), c0 = rng.int(1, 5);
          rows = [r0, r0 + 1, r0 + 2, r0 + 3];
          cols = [c0, c0 + 1, c0 + 2, c0 + 3];
          label = '덧셈표';
        }
        const vA = rows[1] + cols[2];
        const vB = rows[3] + cols[1];
        return {
          fp: 'u6_at2s_' + kind + '_' + rows[0] + '_' + cols[0],
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l4',
          sourceTag: '교과서 원형 · 덧셈표 두 빈칸',
          prompt: label + '의 규칙을 찾아 <b>㉠</b>과 <b>㉡</b>에 알맞은 수를 차례로 써넣으세요.',
          visual: {
            type: 'add-mul-table',
            op: '+',
            rows: rows,
            cols: cols,
            hideList: [{ r: 1, c: 2, mark: '㉠' }, { r: 3, c: 1, mark: '㉡' }]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 2 },
            { id: 'b', label: '㉡', maxLen: 2 }
          ],
          answer: [String(vA), String(vB)],
          answerDisplay: '㉠=' + vA + ', ㉡=' + vB,
          hints: [
            '㉠ = ' + rows[1] + ' + ' + cols[2] + ' = ' + vA,
            '㉡ = ' + rows[3] + ' + ' + cols[1] + ' = ' + vB
          ],
          explanation: '덧셈표에서 ㉠ = ' + rows[1] + ' + ' + cols[2] + ' = ' + vA + ', ㉡ = ' + rows[3] + ' + ' + cols[1] + ' = ' + vB + '입니다.',
          parentTip: '일반·홀수·짝수 덧셈표에서 두 빈칸을 가로·세로 규칙으로 검산하게 해 주세요.'
        };
      }
    },
    {
      id: 'u6_lv2_mul_table_2blanks_slot',
      lessonIds: ['2-2-u6-l5', '2-2-u6-l7'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const kind = rng.pick(['norm', 'odd', 'even']);
        let rows, cols, label;
        if (kind === 'odd') {
          rows = [1, 3, 5, 7]; cols = [1, 3, 5, 7]; label = '홀수 곱셈표';
        } else if (kind === 'even') {
          rows = [2, 4, 6, 8]; cols = [2, 4, 6, 8]; label = '짝수 곱셈표';
        } else {
          const r0 = rng.int(2, 5), c0 = rng.int(2, 5);
          rows = [r0, r0 + 1, r0 + 2, r0 + 3];
          cols = [c0, c0 + 1, c0 + 2, c0 + 3];
          label = '곱셈표';
        }
        const vA = rows[1] * cols[3];
        const vB = rows[2] * cols[2];
        return {
          fp: 'u6_mt2s_' + kind + '_' + rows[0] + '_' + cols[0],
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          sourceTag: '교과서 원형 · 곱셈표 두 빈칸',
          prompt: label + '의 규칙을 찾아 <b>㉠</b>과 <b>㉡</b>에 알맞은 수를 차례로 써넣으세요.',
          visual: {
            type: 'add-mul-table',
            op: '×',
            rows: rows,
            cols: cols,
            hideList: [{ r: 1, c: 3, mark: '㉠' }, { r: 2, c: 2, mark: '㉡' }]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 2 },
            { id: 'b', label: '㉡', maxLen: 2 }
          ],
          answer: [String(vA), String(vB)],
          answerDisplay: '㉠=' + vA + ', ㉡=' + vB,
          hints: [
            '㉠ = ' + rows[1] + ' × ' + cols[3] + ' = ' + vA,
            '㉡ = ' + rows[2] + ' × ' + cols[2] + ' = ' + vB
          ],
          explanation: '곱셈표에서 ㉠ = ' + rows[1] + ' × ' + cols[3] + ' = ' + vA + ', ㉡ = ' + rows[2] + ' × ' + cols[2] + ' = ' + vB + '입니다.',
          parentTip: '곱셈표에서 각 가로줄은 그 단만큼씩 커진다는 규칙으로 빈칸 2개를 확인해 보세요.'
        };
      }
    },
    {
      id: 'u6_lv2_mul_table_explain_rule',
      lessonIds: ['2-2-u6-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const r0 = rng.int(2, 5), c0 = rng.int(2, 5);
        const rows = [r0, r0 + 1, r0 + 2, r0 + 3];
        const cols = [c0, c0 + 1, c0 + 2, c0 + 3];
        const pickR = rng.int(0, 3);
        const dan = rows[pickR];
        const ans = dan + '단 가로줄은 오른쪽으로 갈 때마다 ' + dan + '씩 커진다';
        const choices = uniqueChoices(rng, ans, [
          dan + '단 가로줄은 오른쪽으로 갈 때마다 1씩 커진다',
          dan + '단 가로줄은 오른쪽으로 갈 때마다 ' + (dan + 2) + '씩 커진다',
          '곱셈표의 모든 가로줄은 똑같은 수씩 커진다'
        ]);
        return {
          fp: 'u6_mtexp_' + r0 + '_' + c0 + '_' + dan,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          sourceTag: '익힘 원형 · 곱셈표 규칙',
          prompt: '곱셈표를 보고 규칙을 <b>바르게 설명한 것</b>을 고르세요.',
          visual: { type: 'add-mul-table', op: '×', rows: rows, cols: cols, hideList: [] },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            dan + '단 가로줄에서 이웃한 두 수의 차이를 구해 보세요.',
            (dan * c0) + ' → ' + (dan * (c0 + 1)) + '이므로 오른쪽으로 갈 때마다 ' + dan + '씩 커져요!'
          ],
          explanation: '곱셈표의 ' + dan + '단 가로줄은 오른쪽으로 한 칸 갈 때마다 ' + dan + '씩 커집니다.',
          parentTip: '곱셈표의 규칙을 말로 설명하는 활동은 곱셈구구 원리 이해에 큰 도움이 됩니다.'
        };
      }
    },
    {
      id: 'u6_lv2_locker_elevator_2slots',
      lessonIds: ['2-2-u6-l6'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const mode = rng.int(0, 1);
        if (mode === 0) {
          const b = rng.int(12, 46);
          const grid = [
            [b, b + 1, b + 2],
            [b + 10, '㉠', b + 12],
            [b + 20, b + 21, '㉡']
          ];
          const vA = b + 11, vB = b + 22;
          return {
            fp: 'u6_lck2s_' + b,
            lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
            sourceTag: '익힘 원형 · 신발장 번호표',
            prompt: '한 줄에 10칸씩 놓인 신발장 번호표의 일부분입니다. <b>㉠</b>과 <b>㉡</b>에 알맞은 번호를 차례로 써넣으세요.',
            visual: { type: 'skip-grid-2d', hintRow: '오른쪽 +1', hintCol: '아래쪽 +10', grid: grid },
            inputType: 'multi-slot',
            slots: [{ id: 'a', label: '㉠', maxLen: 2 }, { id: 'b', label: '㉡', maxLen: 2 }],
            answer: [String(vA), String(vB)],
            answerDisplay: '㉠=' + vA + ', ㉡=' + vB,
            hints: [
              '㉠은 ' + (b + 1) + '보다 10 큰 수예요.',
              '㉡은 ' + (b + 21) + '보다 1 큰 수예요.'
            ],
            explanation: '오른쪽 +1, 아래쪽 +10 규칙이므로 ㉠ = ' + vA + ', ㉡ = ' + vB + '입니다.',
            parentTip: '신발장 번호표에서 가로·세로 규칙을 동시에 적용해 두 빈칸을 채워 보세요.'
          };
        }
        const topStart = rng.pick([5, 7, 9, 11]);
        const grid = [
          [topStart, '㉠'],
          [topStart - 2, topStart - 1],
          ['㉡', topStart - 3]
        ];
        const vA = topStart + 1, vB = topStart - 4;
        return {
          fp: 'u6_elv2s_' + topStart,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          sourceTag: '익힘 원형 · 승강기 단추',
          prompt: '승강기 층수 단추의 배열 규칙을 찾아 <b>㉠</b>과 <b>㉡</b>에 알맞은 층수를 차례로 써넣으세요.',
          visual: { type: 'skip-grid-2d', hintRow: '오른쪽 +1', hintCol: '아래쪽 −2', grid: grid },
          inputType: 'multi-slot',
          slots: [{ id: 'a', label: '㉠', maxLen: 2 }, { id: 'b', label: '㉡', maxLen: 2 }],
          answer: [String(vA), String(vB)],
          answerDisplay: '㉠=' + vA + ', ㉡=' + vB,
          hints: [
            '오른쪽으로 1씩 커지고, 아래쪽으로 2씩 작아지는 규칙이에요.',
            '㉠ = ' + topStart + ' + 1 = ' + vA + ', ㉡ = ' + (topStart - 2) + ' − 2 = ' + vB
          ],
          explanation: '㉠ = ' + vA + ', ㉡ = ' + vB + '입니다.',
          parentTip: '승강기 층수 단추처럼 실제 생활 속 숫자 배열 규칙을 함께 찾아보세요.'
        };
      }
    },
    {
      id: 'u6_lv2_cal_weekday_2slots',
      lessonIds: ['2-2-u6-l6', '2-2-u6-l7'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const month = rng.pick([3, 5, 7, 8, 10]);
        const startDow = rng.int(0, 6);
        const d1 = rng.int(2, 6);
        const d2 = d1 + 7;
        const d3 = d1 + 14;
        const d4 = d1 + 21;
        return {
          fp: 'u6_cw2s_' + month + '_' + startDow + '_' + d1,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          sourceTag: '익힘 원형 · 달력 규칙',
          prompt: '아래 부분이 찢어진 ' + month + '월 달력입니다. 표시된 날짜와 <b>같은 요일</b>로 이어지는 <b>셋째 날짜(㉠)</b>와 <b>넷째 날짜(㉡)</b>를 차례로 써넣으세요.',
          visual: {
            type: 'mini-calendar',
            month: month, startDow: startDow, daysInMonth: 14,
            highlights: [{ day: d1, tag: '1째' }, { day: d2, tag: '2째' }]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠(일)', maxLen: 2 },
            { id: 'b', label: '㉡(일)', maxLen: 2 }
          ],
          answer: [String(d3), String(d4)],
          answerDisplay: '㉠=' + d3 + '일, ㉡=' + d4 + '일',
          hints: [
            '달력에서 같은 요일은 아래로 한 칸 갈 때마다 7일씩 커져요!',
            '㉠ = ' + d2 + ' + 7 = ' + d3 + '일, ㉡ = ' + d3 + ' + 7 = ' + d4 + '일이에요!'
          ],
          explanation: '같은 요일은 7씩 커지므로 셋째 날짜 ㉠ = ' + d3 + '일, 넷째 날짜 ㉡ = ' + d4 + '일입니다.',
          parentTip: '찢어진 달력에서도 +7일 규칙만으로 다음 날짜들을 정확히 찾아내는 연습입니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-2-u6', templates);
})(window);
