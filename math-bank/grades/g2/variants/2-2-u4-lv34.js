/* =========================================================
   js/variants/2-2-u4-lv34.js · 2학년 2학기 4단원 [시각과 시간] 변형·오개념 Lv.3~4 (5종)
   - 선행 금지: 초(seconds), 윤년(2월 29일), ÷ 기호 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('2-2-u4', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u22_4_v4_two_step_schedule',
      lessonIds: ['2-2-u4-l4', '2-2-u4-l5'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const h1 = rng.int(1, 5);
        const m1 = rng.pick([20, 30, 40]);
        const d1 = rng.pick([30, 40]);
        const d2 = rng.pick([20, 30]);
        const totM = m1 + d1 + d2;
        const endH = h1 + Math.floor(totM / 60);
        const endM = totM % 60;
        const ans = endM === 0 ? (endH + '시') : (endH + '시 ' + endM + '분');
        const choices = H.buildConceptChoices(rng, ans, [
          (endH - 1) + '시 ' + endM + '분',
          (endH + 1) + '시 ' + endM + '분',
          endH + '시 ' + ((endM + 10) % 60) + '분'
        ], [endH + '시 ' + ((endM + 20) % 60) + '분']);
        return {
          fp: 'u22_4_v4_2ss_' + h1 + '_' + m1 + '_' + d1 + '_' + d2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l4',
          prompt: H.withJosa(name, '은/는') + ' 오후 <b>' + h1 + '시 ' + m1 + '분</b>부터 수학 공부를 <b>' + d1 + '분</b> 하고, 곧바로 쉬는 시간 없이 독서를 <b>' + d2 + '분</b> 했습니다. 독서가 끝난 시각은 몇 시 몇 분인가요?',
          speechText: h1 + '시 ' + m1 + '분부터 ' + d1 + '분 공부하고 이어서 ' + d2 + '분 독서하면 끝나는 시각은 몇 시 몇 분인가요?',
          visual: {
            type: 'time-line',
            nodes: [{ label: h1 + '시 ' + m1 + '분' }, { label: '독서 시작' }, { label: '?', blank: true }],
            hops: ['+' + d1 + '분', '+' + d2 + '분']
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '공부와 독서에 걸린 전체 시간은 ' + d1 + ' + ' + d2 + ' = ' + (d1 + d2) + '분이에요.',
            m1 + '분에 ' + (d1 + d2) + '분을 더하면 ' + totM + '분이에요.',
            '60분마다 1시간으로 올리면 끝난 시각은 ' + ans + '이에요.'
          ],
          explanation: '총 ' + (d1 + d2) + '분이 지나므로 ' + h1 + '시 ' + m1 + '분에서 더하면 ' + ans + '입니다.',
          parentTip: '두 활동 시간을 먼저 합친 뒤 60분 단위로 시간을 올리면 실수가 줄어듭니다.'
        };
      }
    }
  ]);
})(window);
