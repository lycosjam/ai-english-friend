/* =========================================================
   js/variants/1-2-u5-lv34.js · 1학년 2학기 5단원 [규칙 찾기] 변형·오개념 Lv.3~4 (5종)
   - 선행 금지: 등차 외 복잡한 규칙, ×·÷ 기호, 곱셈표, 100 초과 수 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('1-2-u5', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u12_5_v3_chart_diag_left',
      lessonIds: ['1-2-u5-l4'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const row = rng.int(2, 6);
        const col = rng.int(4, 9);
        const start = row * 10 + col;
        const ans = start + 18; // +9 twice (left-down diagonal)
        const choices = H.buildNumChoices(rng, ans, [start + 20, start + 22, start + 19], { min: 11, max: 100 });
        return {
          fp: 'u12_5_v3_cdl_' + start,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l4',
          prompt: '100 수 배열표에서 왼쪽 아래 대각선 방향 조각입니다. <b>★</b>에 알맞은 수는 얼마인가요?',
          speechText: '100 수 배열표의 왼쪽 아래 대각선 조각에서 별에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'chart-puzzle',
            title: '대각선 규칙 조각',
            cells: [
              [null, null, { val: start, highlight: true }],
              [null, start + 9, null],
              ['★', null, null]
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '아래로 1칸(+10), 왼쪽으로 1칸(−1) 가면 9씩 커져요!',
            start + ' → ' + (start + 9) + ' (9 커짐)',
            (start + 9) + ' + 9 = ' + ans + '이에요.'
          ],
          explanation: '왼쪽 아래 대각선으로 1칸 이동할 때마다 9씩 커지므로 ' + (start + 9) + ' + 9 = ' + ans + '입니다.',
          parentTip: '오른쪽 아래 대각선(+11)과 왼쪽 아래 대각선(+9)의 차이를 비교해 보세요.'
        };
      }
    },
    {
      id: 'u12_5_v3_pattern_nth_tile',
      lessonIds: ['1-2-u5-l1', '1-2-u5-l5'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const trio = [
          { shape: 'circle', color: '#EF4444', name: '빨간 동그라미' },
          { shape: 'square', color: '#3B82F6', name: '파란 네모' },
          { shape: 'triangle', color: '#10B981', name: '초록 세모' }
        ];
        const ord = rng.shuffle(trio);
        const nth = rng.pick([10, 11, 12, 13]);
        const ans = ord[(nth - 1) % 3].name;
        const choices = H.buildConceptChoices(rng, ans, ord.filter(function (x) { return x.name !== ans; }).map(function (x) { return x.name; }), ['노란 별']);
        return {
          fp: 'u12_5_v3_nth_' + ord[0].shape + '_' + nth,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l5',
          prompt: '그림과 같은 규칙으로 모양을 계속 놓을 때, 왼쪽에서 <b>' + nth + '번째</b>에 놓일 모양은 무엇인가요?',
          speechText: '같은 규칙으로 모양을 계속 놓을 때 왼쪽에서 ' + nth + '번째 모양은 무엇인가요?',
          visual: { type: 'pattern-strip', items: [ord[0], ord[1], ord[2], ord[0], ord[1], ord[2]] },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '3개씩 한 묶음으로 반복돼요: 3번째, 6번째, 9번째는 모두 ' + ord[2].name + '예요.',
            '9번째 다음인 10번째부터 다시 ' + ord[0].name + ', ' + ord[1].name + ', ' + ord[2].name + ' 순서로 이어져요.',
            nth + '번째에 놓일 모양은 ' + ans + '이에요.'
          ],
          explanation: '3개씩 반복되므로 9번째는 ' + ord[2].name + '이고, 차례로 이어 세면 ' + nth + '번째는 ' + ans + '입니다.',
          parentTip: '나눗셈을 쓰지 않고 3, 6, 9… 뛰어 세기로 반복 마디 끝을 짚은 뒤 이어 세게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_5_v3_two_row_chart_sum',
      lessonIds: ['1-2-u5-l4', '1-2-u5-l5'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const row = rng.int(1, 5);
        const col = rng.int(2, 7);
        const c = row * 10 + col;
        const g = c - 10;
        const n = c + 1;
        const ans = n - g; // always 11! Vary by choosing different blank pairs
        const modes = [
          { cells: [[null, '㉠', null], [c - 1, { val: c, highlight: true }, '㉡']], gVal: c - 10, nVal: c + 1, ask: '㉡ − ㉠', ans: 11 },
          { cells: [[c - 1, { val: c, highlight: true }, '㉠'], [null, '㉡', null]], gVal: c + 1, nVal: c + 10, ask: '㉡ − ㉠', ans: 9 },
          { cells: [['㉠', { val: c, highlight: true }, null], [null, '㉡', null]], gVal: c - 1, nVal: c + 10, ask: '㉡ − ㉠', ans: 11 }
        ];
        const m = rng.pick(modes);
        const choices = H.buildNumChoices(rng, m.ans, [10, 12, 8], { min: 1, max: 25 });
        return {
          fp: 'u12_5_v3_2rc_' + c + '_' + m.ans,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l4',
          prompt: '100 수 배열표 조각에서 <b>㉠</b>과 <b>㉡</b>에 알맞은 수를 각각 구했을 때, <b>' + m.ask + '</b>은 얼마인가요?',
          speechText: '100 수 배열표 조각에서 기역과 니은을 구해 차를 계산하면 얼마인가요?',
          visual: { type: 'chart-puzzle', title: '100 수 배열표 조각', cells: m.cells },
          inputType: 'choice',
          choices: choices,
          answer: String(m.ans),
          answerDisplay: String(m.ans),
          hints: [
            '먼저 중심 수 ' + c + '을 기준으로 ㉠ = ' + m.gVal + ', ㉡ = ' + m.nVal + '을 구하세요.',
            m.nVal + ' − ' + m.gVal + '을 계산해 보세요.',
            '답은 ' + m.ans + '이에요.'
          ],
          explanation: '㉠ = ' + m.gVal + ', ㉡ = ' + m.nVal + '이므로 ' + m.ask + ' = ' + m.nVal + ' − ' + m.gVal + ' = ' + m.ans + '입니다.',
          parentTip: '수 배열표에서 두 칸의 위치를 보고 각각의 수를 먼저 구한 뒤 차를 계산하게 해 주세요.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u12_5_v4_2d_grid_shift',
      lessonIds: ['1-2-u5-l5'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const A = { shape: 'circle', color: '#EF4444', name: '빨간 동그라미' };
        const B = { shape: 'square', color: '#3B82F6', name: '파란 네모' };
        const C = { shape: 'triangle', color: '#10B981', name: '초록 세모' };
        const ord = rng.shuffle([A, B, C]);
        // Cyclic 3x3 shift: row0=[0,1,2], row1=[1,2,0], row2=[2,0,1]
        const blankCol = rng.int(0, 2);
        const row2 = [ord[2], ord[0], ord[1]];
        const ans = row2[blankCol].name;
        const grid = [
          [ord[0], ord[1], ord[2]],
          [ord[1], ord[2], ord[0]],
          row2.map(function (c, i) { return i === blankCol ? { blank: true, mark: '★' } : c; })
        ];
        const choices = H.buildConceptChoices(rng, ans, ord.filter(function (x) { return x.name !== ans; }).map(function (x) { return x.name; }), ['노란 별']);
        return {
          fp: 'u12_5_v4_2dg_' + ord[0].shape + '_' + blankCol,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l5',
          prompt: '가로줄과 세로줄에 세 가지 모양이 한 번씩만 들어가도록 규칙을 만든 무늬판입니다. <b>★</b>에 알맞은 모양은 무엇인가요?',
          speechText: '무늬판의 규칙을 찾아 별 자리에 알맞은 모양을 고르세요.',
          visual: { type: 'pattern-grid', grid: grid },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '각 가로줄과 세로줄에 서로 다른 3가지 모양이 한 번씩만 들어가요.',
            '★가 있는 맨 아래 가로줄에 없는 모양을 찾아보세요.',
            '★ 자리에는 ' + ans + '가 들어가야 해요.'
          ],
          explanation: '가로·세로줄 모두에 중복 없이 들어가야 하므로 ★ 자리는 ' + ans + '입니다.',
          parentTip: '한 줄씩 한 칸씩 밀리는 규칙과 가로·세로 중복 금지 규칙을 함께 확인해 보세요.'
        };
      }
    },
    {
      id: 'u12_5_v4_bead_count_in_pat',
      lessonIds: ['1-2-u5-l1', '1-2-u5-l5'],
      level: 4,
      patternType: 'case-count',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const A = { shape: 'circle', color: '#EF4444', name: '빨간 구슬' };
        const B = { shape: 'star', color: '#F59E0B', name: '노란 별' };
        // A-B-B repeated k times (k=3 or 4)
        const groups = rng.pick([3, 4]);
        const total = groups * 3;
        const askA = rng.bool();
        const ans = askA ? groups : groups * 2;
        const choices = H.buildNumChoices(rng, ans, [askA ? groups * 2 : groups, ans + 1, ans - 1], { min: 1, max: 12, unit: '개' });
        return {
          fp: 'u12_5_v4_bc_' + groups + '_' + (askA ? 'A' : 'B'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l5',
          prompt: '그림과 같은 규칙(<b>빨간 구슬 1개, 노란 별 2개</b>)으로 모두 <b>' + total + '개</b>를 꿰었습니다. 이 중에서 <b>' + (askA ? A.name : B.name) + '</b>은 모두 몇 개인가요?',
          speechText: '빨간 구슬 1개, 노란 별 2개 규칙으로 모두 ' + total + '개를 꿰었을 때 ' + (askA ? A.name : B.name) + '은 몇 개인가요?',
          visual: { type: 'pattern-strip', items: [A, B, B, A, B, B] },
          inputType: 'choice',
          choices: choices,
          answer: ans + '개',
          answerDisplay: ans + '개',
          hints: [
            '한 묶음은 3개(빨간 구슬 1개 + 노란 별 2개)예요.',
            total + '개는 3개씩 ' + groups + '묶음이에요.',
            '한 묶음에 ' + (askA ? '1개' : '2개') + '씩 ' + groups + '묶음이므로 모두 ' + ans + '개예요.'
          ],
          explanation: '3개씩 ' + groups + '묶음이고 각 묶음에 ' + (askA ? '1개' : '2개') + '씩 있으므로 모두 ' + ans + '개입니다.',
          parentTip: '반복 마디(3개)가 전체 몇 번 들어가는지 먼저 묶어 세면 쉽게 해결됩니다.'
        };
      }
    }
  ]);
})(window);
