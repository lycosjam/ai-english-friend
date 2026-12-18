/* =========================================================
   grades/g2/variants/2-1-u6-lv34.js · 2학년 1학기 6단원 [곱셈] 변형·오개념 Lv.3~4 (5종)
   - 5차시 체계(l1~l5) lessonIds 정확 동기화
   - 선행 금지: 나눗셈(÷), 구구단 암기 강요 금지 (묶어 세기·덧셈 원리 중심)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('2-1-u6', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u21_6_v3_shop_mul_trap',
      lessonIds: ['2-1-u6-l5'],
      level: 3,
      patternType: 'extra-info',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const menu = [
          { name: '사탕', icon: 'candy', price: 3 },
          { name: '쿠키', icon: 'cookie', price: 4 },
          { name: '연필', icon: 'pencil', price: 5 },
          { name: '공책', icon: 'book', price: 6 }
        ];
        const picked = rng.shuffle(menu).slice(0, 3);
        const target = picked[0];
        const qty = rng.int(3, 5);
        const ans = target.price * qty;
        const choices = H.buildNumChoices(rng, ans, [target.price + qty, picked[1].price * qty, ans + target.price], { min: 3, max: 40, unit: '장' });
        return {
          fp: 'u21_6_v3_smt_' + target.icon + '_' + qty,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          prompt: H.withJosa(name, '이/가') + ' 스티커 가게에서 <b>' + target.name + '</b>을 <b>' + qty + '개</b> 바꾸려고 합니다. 필요한 칭찬 스티커는 모두 몇 장인가요?',
          speechText: target.name + ' 1개에 스티커 ' + target.price + '장이 필요할 때 ' + qty + '개를 바꾸려면 스티커 몇 장이 필요한가요?',
          visual: {
            type: 'shop-menu',
            title: '칭찬 스티커 교환표',
            items: picked.map(function (m) { return { name: m.name, price: '스티커 ' + m.price + '장', icon: m.icon }; })
          },
          inputType: 'choice',
          choices: choices,
          answer: ans + '장',
          answerDisplay: ans + '장',
          hints: [
            '교환표에서 ' + target.name + ' 1개에 필요한 스티커 수만 찾아보세요: ' + target.price + '장',
            target.price + '장씩 ' + qty + '개이므로 ' + target.price + ' × ' + qty + '이에요.',
            target.price + '씩 ' + qty + '번 더하면 ' + ans + '장이에요.'
          ],
          explanation: target.name + ' 1개당 ' + target.price + '장이므로 ' + qty + '개는 ' + target.price + ' × ' + qty + ' = ' + ans + '장입니다.',
          parentTip: '여러 물건 중 필요한 물건의 가격만 골라 묶어 세기로 계산하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_v3_balance_add_eq_mul',
      lessonIds: ['2-1-u6-l3', '2-1-u6-l4'],
      level: 3,
      patternType: 'blank-shift',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(3, 6);
        const b = rng.int(3, 5);
        const extra = rng.int(1, 2);
        const ans = b + extra;
        const choices = H.buildNumChoices(rng, ans, [b, a, extra], { min: 1, max: 9 });
        return {
          fp: 'u21_6_v3_baem_' + a + '_' + b + '_' + extra,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l4',
          prompt: '양팔저울이 수평을 이루도록 <b>□</b> 안에 알맞은 수를 고르세요.',
          speechText: a + ' 곱하기 ' + b + ' 더하기 ' + (a * extra) + '은 ' + a + ' 곱하기 네모와 같습니다. 네모는 얼마인가요?',
          visual: { type: 'expr-balance', left: a + ' × ' + b + ' + ' + (a * extra), right: a + ' × □', tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            a + ' × ' + b + '는 ' + a + '가 ' + b + '묶음이에요.',
            '여기에 ' + (a * extra) + '는 ' + a + '가 ' + extra + '묶음 더 늘어난 것이에요!',
            '모두 ' + b + ' + ' + extra + ' = ' + ans + '묶음이 되므로 □ = ' + ans + '이에요.'
          ],
          explanation: a + '씩 ' + b + '묶음에 ' + extra + '묶음을 더하면 ' + ans + '묶음이므로 □ = ' + ans + '입니다.',
          parentTip: '직접 다 계산하지 않고 "묶음이 몇 개 늘었는가"로 생각하는 곱셈 구조 연습입니다.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u21_6_v4_compare_two_arrays',
      lessonIds: ['2-1-u6-l5'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a1 = rng.int(3, 5), g1 = rng.int(3, 4);
        const a2 = rng.int(2, 4), g2 = rng.int(3, 5);
        let v1 = a1 * g1, v2 = a2 * g2;
        if (v1 === v2) v2 = a2 * (g2 + 1);
        const g2Use = v2 / a2;
        const diff = Math.abs(v1 - v2);
        const more = v1 > v2 ? '가' : '나';
        const ans = more + '가 ' + diff + '개 더 많다';
        const other = more === '가' ? '나' : '가';
        const choices = H.buildConceptChoices(rng, ans, [
          other + '가 ' + diff + '개 더 많다',
          more + '가 ' + (diff + 1) + '개 더 많다',
          '개수가 같다'
        ]);
        return {
          fp: 'u21_6_v4_c2a_' + v1 + '_' + v2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          prompt: '가와 나 그림에 있는 사과의 개수를 바르게 비교한 것은 어느 것인가요?',
          speechText: '가와 나 그림의 사과 개수를 바르게 비교한 것은 어느 것인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            fullWidth: true,
            items: [
              { label: '가 (' + a1 + '개씩 ' + g1 + '묶음)', visual: { type: 'mul-array', groups: g1, perGroup: a1, kind: 'apple' } },
              { label: '나 (' + a2 + '개씩 ' + g2Use + '묶음)', visual: { type: 'mul-array', groups: g2Use, perGroup: a2, kind: 'apple' } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '가는 ' + a1 + ' × ' + g1 + ' = ' + v1 + '개예요.',
            '나는 ' + a2 + ' × ' + g2Use + ' = ' + v2 + '개예요.',
            '두 개수의 차는 ' + diff + '개이므로 ' + ans + '가 맞아요.'
          ],
          explanation: '가는 ' + v1 + '개, 나는 ' + v2 + '개이므로 ' + ans + '.',
          parentTip: '두 묶음 그림을 각각 곱셈으로 구한 뒤 차이를 비교하는 2단계 사고력 문제입니다.'
        };
      }
    }
  ]);
})(window);
