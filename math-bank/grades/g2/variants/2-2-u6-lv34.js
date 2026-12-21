/* =========================================================
   js/variants/2-2-u6-lv34.js · 2학년 2학기 6단원 [규칙 찾기] 변형·오개념 Lv.3~4 (5종)
   - 선행 금지: 등차·등비수열 공식, 문자식(n, x, y), 나눗셈 나머지 식(÷) 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  function lShapeBlocks(step) {
    // ㄴ자 모양: 첫째 1개, 둘째 3개, 셋째 5개, 넷째 7개 (+2씩)
    const out = [[0, 0]];
    for (let k = 1; k < step; k++) {
      out.push([k, 0]);
      out.push([0, k]);
    }
    return out;
  }

  function stairBlocks(step) {
    const out = [];
    for (let c = 0; c < step; c++) {
      for (let r = 0; r <= c; r++) out.push([c, r]);
    }
    return out;
  }

  MathBank.helpers.registerVariants('2-2-u6', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u22_6_v3_add_table_diag_rule_cmp',
      lessonIds: ['2-2-u6-l4', '2-2-u6-l7'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const r0 = rng.int(2, 6), c0 = rng.int(2, 6);
        const rows = [r0, r0 + 1, r0 + 2, r0 + 3];
        const cols = [c0, c0 + 1, c0 + 2, c0 + 3];
        const vA = rows[3] + cols[3];
        const vB = rows[3] + cols[0];
        const ans = vA + vB;
        const choices = H.buildNumChoices(rng, ans, [ans - 2, ans + 2, vA - vB], { min: 4, max: 60 });
        return {
          fp: 'u22_6_v3_atdc_' + r0 + '_' + c0,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l4',
          prompt: '덧셈표에서 ↘ 대각선 끝 칸 <b>㉠</b>과 ↙ 대각선 끝 칸 <b>㉡</b>의 <b>합(㉠ + ㉡)</b>은 얼마인가요?',
          visual: {
            type: 'add-mul-table',
            op: '+',
            rows: rows,
            cols: cols,
            hideList: [{ r: 3, c: 3, mark: '㉠' }, { r: 3, c: 0, mark: '㉡' }]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: ans + ' (㉠=' + vA + ', ㉡=' + vB + ')',
          hints: [
            '↘ 대각선은 2씩 커지므로 ㉠ = ' + (vA - 2) + ' + 2 = ' + vA + '이에요.',
            '↙ 대각선은 합이 모두 같으므로 ㉡ = ' + ko.w(vB, '이에요/예요') + '.',
            '㉠ + ㉡ = ' + vA + ' + ' + vB + ' = ' + ans + '이에요!'
          ],
          explanation: '㉠ = ' + vA + ', ㉡ = ' + vB + '이므로 ㉠ + ㉡ = ' + vA + ' + ' + vB + ' = ' + ans + '입니다.',
          parentTip: '덧셈표의 두 대각선 규칙(↘는 +2, ↙는 모두 같음)을 함께 활용하는 응용 문제입니다.'
        };
      }
    },
    {
      id: 'u22_6_v3_mul_table_missing_header',
      lessonIds: ['2-2-u6-l5', '2-2-u6-l7'],
      level: 3,
      patternType: 'reverse-word',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const dan = rng.int(3, 7);
        const c0 = rng.int(2, 5);
        const rows = [dan, dan + 1, dan + 2];
        const cols = [c0, c0 + 1, c0 + 2];
        const ans = dan + '단';
        const choices = H.buildConceptChoices(rng, ans, [
          (dan + 1) + '단',
          (dan + 2) + '단',
          (dan - 1) + '단'
        ]);
        return {
          fp: 'u22_6_v3_mtmh_' + dan + '_' + c0,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          prompt: '머리수가 가려진 곱셈표의 일부분입니다. <b>맨 위 가로줄</b>은 몇 단 곱셈구구일까요?',
          visual: {
            type: 'add-mul-table',
            op: '×',
            hideHeaders: true,
            rows: rows,
            cols: cols,
            hideList: []
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '맨 위 가로줄의 이웃한 두 수의 차이를 구해 보세요.',
            (dan * (c0 + 1)) + ' − ' + (dan * c0) + ' = ' + dan + '이므로 ' + dan + '씩 커지는 ' + ans + '이에요!'
          ],
          explanation: '맨 위 가로줄의 수가 ' + dan + '씩 커지므로 ' + ans + '입니다.',
          parentTip: '머리줄이 없어도 가로줄의 증가 폭을 보고 몇 단인지 추론하는 연습입니다.'
        };
      }
    },
    {
      id: 'u22_6_v3_theater_seat_2zones',
      lessonIds: ['2-2-u6-l6', '2-2-u6-l7'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const perRow = rng.pick([4, 5]);
        const row1 = [], row2 = [];
        for (let k = 1; k <= perRow; k++) { row1.push(k); row2.push(perRow + k); }
        const grid = [row1, row2];
        const targetRow = rng.int(3, 5);
        const colPos = rng.int(1, perRow);
        const seatNo = (targetRow - 1) * perRow + colPos;
        const ans = targetRow + '줄 ' + colPos + '번째';
        const choices = H.buildConceptChoices(rng, ans, [
          (targetRow - 1) + '줄 ' + colPos + '번째',
          (targetRow + 1) + '줄 ' + colPos + '번째',
          targetRow + '줄 ' + (colPos === perRow ? colPos - 1 : colPos + 1) + '번째'
        ]);
        return {
          fp: 'u22_6_v3_tz_' + perRow + '_' + seatNo,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          prompt: '공연장 의자가 한 줄에 <b>' + perRow + '개씩</b> 놓여 있습니다. 번호가 <b>' + seatNo + '번</b>인 자리는 몇 줄, 왼쪽에서 몇 번째 자리인가요?',
          visual: { type: 'skip-grid-2d', hintRow: '오른쪽 +1', hintCol: '아래줄 +' + perRow, grid: grid },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '아래 줄로 갈 때마다 의자 번호가 ' + perRow + '씩 커져요.',
            targetRow + '줄은 ' + ((targetRow - 1) * perRow + 1) + '번부터 ' + (targetRow * perRow) + '번까지예요!'
          ],
          explanation: '한 줄에 ' + perRow + '개씩이므로 ' + seatNo + '번은 ' + ans + '입니다.',
          parentTip: '줄마다 ' + perRow + '씩 뛰어 세어 범위를 먼저 찾은 뒤 왼쪽에서 몇 번째인지 확인하세요.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u22_6_v4_stair_diff_steps',
      lessonIds: ['2-2-u6-l3', '2-2-u6-l7'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const scenarios = [
          { s1: 3, s2: 5, v1: 6, v2: 15, ans: 9, label: '셋째 모양과 다섯째 모양' },
          { s1: 2, s2: 4, v1: 3, v2: 10, ans: 7, label: '둘째 모양과 넷째 모양' },
          { s1: 4, s2: 5, v1: 10, v2: 15, ans: 5, label: '넷째 모양과 다섯째 모양' }
        ];
        const sc = rng.pick(scenarios);
        const choices = H.buildNumChoices(rng, sc.ans, [sc.ans - 1, sc.ans + 1, sc.v2], { min: 1, max: 20, unit: '개' });
        return {
          fp: 'u22_6_v4_sds_' + sc.s1 + '_' + sc.s2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l7',
          prompt: '계단 모양 쌓기나무 규칙에서 <b>' + sc.label + '</b>에 쓰인 쌓기나무 개수의 <b>차</b>는 몇 개인가요?',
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
          answer: sc.ans + '개',
          answerDisplay: sc.ans + '개',
          hints: [
            '각 단계의 개수는 1, 3, 6, 10, 15개로 늘어나요.',
            sc.s1 + '째는 ' + sc.v1 + '개, ' + sc.s2 + '째는 ' + sc.v2 + '개예요.',
            '두 개수의 차는 ' + sc.v2 + ' − ' + sc.v1 + ' = ' + sc.ans + '개예요.'
          ],
          explanation: sc.v2 + ' − ' + sc.v1 + ' = ' + sc.ans + '개입니다.',
          parentTip: '계단형 수열(1, 3, 6, 10, 15)의 각 단계 개수를 먼저 구한 뒤 차를 계산하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_6_v4_pattern_two_props_nth',
      lessonIds: ['2-2-u6-l1', '2-2-u6-l2', '2-2-u6-l7'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const shapePair = rng.pick([
          [{ shape: 'circle', label: '동그라미' }, { shape: 'triangle', label: '세모' }],
          [{ shape: 'square', label: '네모' }, { shape: 'star', label: '별' }]
        ]);
        const colors = [
          { color: '#EF4444', label: '빨간' },
          { color: '#3B82F6', label: '파란' },
          { color: '#F59E0B', label: '노란' }
        ];
        const items = [];
        for (let i = 0; i < 6; i++) {
          items.push({
            shape: shapePair[i % 2].shape,
            color: colors[i % 3].color
          });
        }
        const nth = rng.pick([7, 8, 9, 10]);
        const idx = nth - 1;
        const ansShape = shapePair[idx % 2];
        const ansColor = colors[idx % 3];
        const ans = ansColor.label + ' ' + ansShape.label;
        const otherShape = shapePair[(idx + 1) % 2];
        const otherColor = colors[(idx + 1) % 3];
        const thirdColor = colors[(idx + 2) % 3];
        const choices = H.buildConceptChoices(rng, ans, [
          otherColor.label + ' ' + ansShape.label,
          ansColor.label + ' ' + otherShape.label,
          thirdColor.label + ' ' + otherShape.label
        ]);
        return {
          fp: 'u22_6_v4_2prop_' + shapePair[0].shape + '_' + nth,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l7',
          prompt: '모양은 <b>2개씩</b>(' + shapePair[0].label + '·' + shapePair[1].label + '), 색깔은 <b>3개씩</b>(빨강·파랑·노랑) 번갈아 반복됩니다. <b>' + nth + '번째</b>에 올 무늬는 무엇인가요?',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '모양 규칙만 따로 보면 홀수 번째는 ' + shapePair[0].label + ', 짝수 번째는 ' + shapePair[1].label + '이에요.',
            '색깔 규칙만 따로 보면 빨강·파랑·노랑이 3개씩 반복돼요.',
            nth + '번째는 ' + ans + '이에요!'
          ],
          explanation: '모양은 2개마다, 색깔은 3개마다 반복되므로 ' + nth + '번째는 ' + ans + '입니다.',
          parentTip: '두 가지 규칙이 겹칠 때는 모양 규칙과 색깔 규칙을 따로 나누어 찾으면 쉽게 해결됩니다.'
        };
      }
    }
  ]);
})(window);
