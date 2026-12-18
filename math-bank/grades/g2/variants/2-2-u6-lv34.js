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

    /* ==================== Lv.4 심화변형 (2종) ==================== */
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
