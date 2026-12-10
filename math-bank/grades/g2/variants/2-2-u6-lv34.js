/* =========================================================
   js/variants/2-2-u6-lv34.js · 2학년 2학기 6단원 [규칙 찾기] 변형·오개념 Lv.3~4 (5종)
   - 선행 금지: 등차·등비수열 공식, 문자식(n, x, y), 나눗셈 나머지 식(÷) 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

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
      id: 'u22_6_v3_lshape_block_step',
      lessonIds: ['2-2-u6-l5', '2-2-u6-l6'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const askStep = rng.pick([5, 6, 7]);
        const ans = askStep * 2 - 1;
        const choices = H.buildNumChoices(rng, ans, [ans + 2, ans - 2, askStep * 2], { min: 5, max: 20, unit: '개' });
        return {
          fp: 'u22_6_v3_lbs_' + askStep,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          prompt: '규칙에 따라 쌓기나무를 ㄴ자 모양으로 쌓았습니다. <b>' + askStep + '째</b> 모양에 필요한 쌓기나무는 모두 몇 개인가요?',
          speechText: 'ㄴ자 모양 쌓기나무 규칙에서 ' + askStep + '째 모양은 몇 개인가요?',
          visual: {
            type: 'block-steps',
            steps: [
              { label: '첫째(1개)', blocks: lShapeBlocks(1) },
              { label: '둘째(3개)', blocks: lShapeBlocks(2) },
              { label: '셋째(5개)', blocks: lShapeBlocks(3) },
              { label: '넷째(7개)', blocks: lShapeBlocks(4) }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans + '개',
          answerDisplay: ans + '개',
          hints: [
            '각 단계마다 위쪽에 1개, 오른쪽에 1개씩 모두 2개씩 늘어나고 있어요.',
            '1 → 3 → 5 → 7 (2씩 커지는 규칙)',
            '넷째(7개)에서 2씩 이어 세면 ' + askStep + '째는 ' + ans + '개예요.'
          ],
          explanation: '단계마다 2개씩 늘어나므로 1, 3, 5, 7에서 이어 세면 ' + askStep + '째는 ' + ans + '개입니다.',
          parentTip: '그림에서 새로 추가된 블록 위치(위 1개 + 오른쪽 1개)를 짚어 보면 규칙이 바로 보입니다.'
        };
      }
    },
    {
      id: 'u22_6_v3_torn_add_table_sum',
      lessonIds: ['2-2-u6-l1', '2-2-u6-l6'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const r0 = rng.int(3, 6), c0 = rng.int(4, 7);
        const rows = [r0, r0 + 1, r0 + 2];
        const cols = [c0, c0 + 1, c0 + 2];
        const gVal = r0 + (c0 + 2);
        const nVal = (r0 + 2) + c0;
        const ans = gVal + nVal;
        const choices = H.buildNumChoices(rng, ans, [gVal, nVal, ans + 2], { min: 10, max: 40 });
        return {
          fp: 'u22_6_v3_tats_' + r0 + '_' + c0,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l1',
          prompt: '덧셈표의 일부입니다. <b>㉠</b>과 <b>㉡</b>에 알맞은 수를 각각 구했을 때, <b>㉠ + ㉡</b>은 얼마인가요?',
          speechText: '덧셈표 조각에서 기역과 니은에 알맞은 수를 구해 더하면 얼마인가요?',
          visual: {
            type: 'add-mul-table',
            op: '+',
            hideHeaders: true,
            rows: rows,
            cols: cols,
            hideList: [{ r: 0, c: 2, mark: '㉠' }, { r: 2, c: 0, mark: '㉡' }]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '덧셈표에서는 가로·세로 한 칸 갈 때마다 1씩 커져요.',
            '㉠ = ' + (r0 + c0 + 1) + ' + 1 = ' + gVal + ', ㉡ = ' + (r0 + 1 + c0) + ' + 1 = ' + nVal + '이에요.',
            '㉠ + ㉡ = ' + gVal + ' + ' + nVal + ' = ' + ans + '이에요.'
          ],
          explanation: '㉠ = ' + gVal + ', ㉡ = ' + nVal + '이므로 ㉠ + ㉡ = ' + ans + '입니다.',
          parentTip: '덧셈표에서 ↗ 대각선 방향의 수들이 서로 같다는 규칙을 발견하면 ㉠과 ㉡이 같음을 바로 알 수 있습니다.'
        };
      }
    },
    {
      id: 'u22_6_v3_increasing_diff_seq',
      lessonIds: ['2-2-u6-l6'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const start = rng.int(1, 5);
        // diffs: +1, +2, +3, +4, +5
        const seq = [start, start + 1, start + 3, start + 6, start + 10, start + 15];
        const ans = seq[5];
        const choices = H.buildNumChoices(rng, ans, [seq[4] + 4, seq[4] + 6, seq[4] + 3], { min: 10, max: 35 });
        return {
          fp: 'u22_6_v3_ids_' + start,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          prompt: '수가 늘어나는 규칙을 찾아 빈칸에 알맞은 수를 구하세요.',
          speechText: seq.slice(0, 5).join(', ') + ' 다음에 올 수는 얼마인가요?',
          visual: {
            type: 'skip-train',
            items: seq.map(function (v, i) { return { val: i === 5 ? '?' : String(v) }; })
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '이웃한 두 수의 차이를 차례대로 적어 보세요.',
            '+1, +2, +3, +4처럼 커지는 수가 1씩 늘어나고 있어요!',
            '다음에는 5가 커져야 하므로 ' + seq[4] + ' + 5 = ' + ans + '이에요.'
          ],
          explanation: '커지는 수가 +1, +2, +3, +4, +5로 늘어나므로 ' + seq[4] + ' + 5 = ' + ans + '입니다.',
          parentTip: '수 사이의 간격(+1, +2, +3…)을 수 위에 작은 아치로 적어 보면 규칙이 한눈에 보입니다.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u22_6_v4_torn_mul_two_blanks',
      lessonIds: ['2-2-u6-l2', '2-2-u6-l6'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const r0 = rng.int(3, 6), c0 = rng.int(4, 6);
        const rows = [r0, r0 + 1, r0 + 2];
        const cols = [c0, c0 + 1, c0 + 2];
        const gVal = r0 * (c0 + 2);
        const nVal = (r0 + 2) * (c0 + 1);
        const ans = nVal - gVal;
        const choices = H.buildNumChoices(rng, ans, [ans + 2, Math.max(1, ans - 2), gVal], { min: 1, max: 40 });
        return {
          fp: 'u22_6_v4_tm2_' + r0 + '_' + c0,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          prompt: '단 숫자가 보이지 않는 <b>곱셈표 조각</b>입니다. <b>㉠</b>과 <b>㉡</b>에 알맞은 수를 각각 구했을 때, <b>㉡ − ㉠</b>은 얼마인가요?',
          speechText: '찢어진 곱셈표 조각에서 니은 빼기 기역은 얼마인가요?',
          visual: {
            type: 'add-mul-table',
            op: '×',
            hideHeaders: true,
            rows: rows,
            cols: cols,
            hideList: [{ r: 0, c: 2, mark: '㉠' }, { r: 2, c: 1, mark: '㉡' }]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '첫째 줄 앞 두 수의 차(' + (r0 * (c0 + 1)) + ' − ' + (r0 * c0) + ' = ' + r0 + ')로 첫째 줄이 ' + r0 + '단임을 알 수 있어요.',
            '따라서 ㉠ = ' + (r0 * (c0 + 1)) + ' + ' + r0 + ' = ' + gVal + '이에요.',
            '셋째 줄은 ' + (r0 + 2) + '단이므로 ㉡ = ' + ((r0 + 2) * c0) + ' + ' + (r0 + 2) + ' = ' + nVal + ' → ㉡ − ㉠ = ' + ans + '이에요.'
          ],
          explanation: '㉠ = ' + gVal + ', ㉡ = ' + nVal + '이므로 ㉡ − ㉠ = ' + nVal + ' − ' + gVal + ' = ' + ans + '입니다.',
          parentTip: '이웃한 칸의 차이로 각 줄의 단을 역추론한 뒤 두 빈칸의 차까지 구하는 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u22_6_v4_stair_diff_steps',
      lessonIds: ['2-2-u6-l5', '2-2-u6-l6'],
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
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          prompt: '계단 모양 쌓기나무 규칙에서 <b>' + sc.label + '</b>에 쓰인 쌓기나무 개수의 <b>차</b>는 몇 개인가요?',
          speechText: '계단 모양 쌓기나무 규칙에서 ' + sc.label + ' 개수의 차는 몇 개인가요?',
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
    }
  ]);
})(window);
