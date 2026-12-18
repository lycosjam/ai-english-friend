/* =========================================================
   grades/g2/variants/2-1-u1-lv34.js · 2학년 1학기 1단원 [세 자리 수] 변형·오개념 Lv.3~4 (5종)
   - 6차시 체계(l1~l6) lessonIds 정확 동기화
   - 선행 금지: ×·÷ 기호, 네 자리 수(1000 초과, 정답·문제 범위) 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('2-1-u1', [
    /* ==================== Lv.3 응용변형 (1종) ==================== */
    {
      id: 'u21_1_v3_card_zero_min',
      lessonIds: ['2-1-u1-l6'],
      level: 3,
      patternType: 'condition-filter',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const others = H.distinctInts(rng, 3, 2, 9).sort(function (a, b) { return a - b; });
        const cards = rng.shuffle([0, others[0], others[1], others[2]]);
        const ans = others[0] * 100 + others[1];
        const wrong0 = '0' + others[0] + others[1];
        const wrongNo0 = others[0] * 100 + others[1] * 10 + others[2];
        const choices = H.buildConceptChoices(rng, String(ans), [wrong0, String(wrongNo0), String(others[0] * 100 + others[1] * 10)]);
        return {
          fp: 'u21_1_v3_czm_' + others.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          prompt: '수 카드 4장 중 <b>3장</b>을 골라 만들 수 있는 <b>가장 작은 세 자리 수</b>는 얼마인가요?',
          speechText: '수 카드 4장 중 3장을 골라 만들 수 있는 가장 작은 세 자리 수는 얼마인가요?',
          visual: { type: 'digit-cards', cards: cards },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '세 자리 수의 백의 자리에는 0이 올 수 없어요!',
            '백의 자리에 0 다음으로 작은 숫자 ' + others[0] + '을 놓아요.',
            '십의 자리에 0, 일의 자리에 ' + others[1] + '을 놓으면 ' + ans + '이에요.'
          ],
          explanation: '백의 자리에 ' + others[0] + ', 십의 자리에 0, 일의 자리에 ' + others[1] + '을 놓으면 가장 작은 세 자리 수 ' + ans + '이 됩니다.',
          parentTip: '0 카드는 백의 자리에 못 오지만, 십의 자리에 넣으면 가장 작은 수를 만들 수 있음을 강조해 주세요.'
        };
      }
    }
  ]);
})(window);
