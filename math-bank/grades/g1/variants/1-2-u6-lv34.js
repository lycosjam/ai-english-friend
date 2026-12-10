/* =========================================================
   js/variants/1-2-u6-lv34.js · 1학년 2학기 6단원 [덧셈과 뺄셈(3)] 변형·오개념 Lv.3~4 (5종)
   - 선행 금지: 세 자리 수(100 초과), 차 0 미만, ×·÷ 기호 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('1-2-u6', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u12_6_v3_reverse_compare',
      lessonIds: ['1-2-u6-l6'],
      level: 3,
      patternType: 'reverse-word',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 2);
        const it = H.pickItem(rng, rng.pick(['sticker', 'toy', 'snack']));
        const a10 = rng.int(5, 7);
        const d10 = rng.int(1, 2);
        const a1 = rng.int(1, 5);
        const d1 = rng.int(a1 + 1, 9);
        const a = a10 * 10 + a1;
        const d = d10 * 10 + d1;
        const ans = a - d;
        const trapAdd = a + d <= 99 ? a + d : ans + 10;
        const choices = H.buildNumChoices(rng, ans, [trapAdd, ans + 10, (a10 - d10) * 10 + (d1 - a1)], { min: 10, max: 99, unit: it.unit });
        return {
          fp: 'u12_6_v3_rc_' + a + '_' + d + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l6',
          prompt: H.withJosa(names[0], '은/는') + ' ' + H.withJosa(it.name, '을/를') + ' <b>' + a + it.unit + '</b> 가지고 있습니다. ' + H.withJosa(names[0], '은/는') + ' ' + names[1] + '보다 <b>' + d + it.unit + ' 더 많이</b> 가지고 있습니다. ' + H.withJosa(names[1], '은/는') + ' 몇 ' + it.unit + ' 가지고 있을까요?',
          speechText: H.withJosa(names[0], '은/는') + ' ' + H.withJosa(it.name, '을/를') + ' ' + a + it.unit + ' 가지고 있고, ' + names[1] + '보다 ' + d + it.unit + ' 더 많습니다. ' + H.withJosa(names[1], '은/는') + ' 몇 ' + it.unit + '일까요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: names[0], value: a, text: a + it.unit },
              { label: names[1], value: ans, text: '□' + it.unit, blank: true }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: names[0] + ' 쪽이 ' + d + it.unit + ' 더 많음' }
          },
          inputType: 'choice',
          choices: choices,
          answer: ans + it.unit,
          answerDisplay: ans + it.unit,
          hints: [
            names[1] + '의 띠가 더 짧으므로 ' + a + ' − ' + d + '를 계산해야 해요.',
            '일의 자리 ' + a1 + '에서 ' + d1 + '을 뺄 수 없으니 십의 자리에서 10을 받아내려요.',
            a + ' − ' + d + ' = ' + ans + it.unit + '이에요.'
          ],
          explanation: names[1] + '는 ' + names[0] + '보다 ' + d + it.unit + ' 적으므로 받아내림하여 ' + a + ' − ' + d + ' = ' + ans + it.unit + '입니다.',
          parentTip: '역문장제에서 뺄셈 식을 세운 뒤 받아내림 실수가 나오지 않도록 세로셈으로 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_v3_shop_2step',
      lessonIds: ['1-2-u6-l6'],
      level: 3,
      patternType: 'extra-info',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const menu = [
          { name: '연필', icon: 'pencil', price: 28 },
          { name: '지우개', icon: 'eraser', price: 17 },
          { name: '공책', icon: 'book', price: 36 },
          { name: '크레파스', icon: 'crayon', price: 45 },
          { name: '쿠키', icon: 'cookie', price: 29 }
        ];
        const picked = rng.shuffle(menu).slice(0, 4);
        const i1 = picked[0], i2 = picked[1];
        const sum = i1.price + i2.price;
        const pay = 90;
        const ans = pay - sum;
        const choices = H.buildNumChoices(rng, ans, [sum, ans + 10 <= 99 ? ans + 10 : ans - 2, Math.max(1, ans - 10)], { min: 1, max: 99, unit: '원' });
        return {
          fp: 'u12_6_v3_s2_' + i1.icon + '_' + i2.icon + '_' + picked[2].icon,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l6',
          prompt: H.withJosa(name, '이/가') + ' <b>' + pay + '원</b>을 가지고 가서 <b>' + i1.name + '</b> 1개와 <b>' + i2.name + '</b> 1개를 샀습니다. 남은 돈은 얼마일까요?',
          speechText: H.withJosa(name, '이/가') + ' ' + pay + '원을 가지고 ' + i1.name + ' 1개와 ' + i2.name + ' 1개를 사면 얼마가 남을까요?',
          visual: {
            type: 'shop-menu',
            title: '알뜰 놀이 가게 가격표',
            items: picked.map(function (m) { return { name: m.name, price: m.price + '원', icon: m.icon }; })
          },
          inputType: 'choice',
          choices: choices,
          answer: ans + '원',
          answerDisplay: ans + '원',
          hints: [
            '먼저 산 두 물건 ' + i1.name + '(' + i1.price + '원)과 ' + i2.name + '(' + i2.price + '원)의 값을 더하세요.',
            i1.price + ' + ' + i2.price + ' = ' + sum + '원이에요.',
            '가지고 있던 ' + pay + '원에서 ' + sum + '원을 빼면 ' + ans + '원이 남아요.'
          ],
          explanation: '물건값의 합은 ' + i1.price + ' + ' + i2.price + ' = ' + sum + '원이고, 남은 돈은 ' + pay + ' − ' + sum + ' = ' + ans + '원입니다.',
          parentTip: '필요한 두 물건의 가격만 골라 더한 뒤, 가진 돈에서 빼는 2단계 해결 과정을 차근차근 짚어 주세요.'
        };
      }
    },
    {
      id: 'u12_6_v3_wrong_calc_recover',
      lessonIds: ['1-2-u6-l5', '1-2-u6-l6'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a = rng.int(16, 28);
        const resWrong = rng.int(15, 34);
        const orig = resWrong + a; // 31..62
        const ans = orig + a; // <= 90
        const choices = H.buildNumChoices(rng, ans, [orig, ans - 10, resWrong + 10], { min: 10, max: 99 });
        return {
          fp: 'u12_6_v3_wcr_' + a + '_' + resWrong,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l6',
          prompt: '어떤 수에 <b>' + a + '</b>를 더해야 할 것을 ' + H.withJosa(name, '이/가') + ' 잘못하여 뺐더니 <b>' + resWrong + '</b>이 되었습니다. 바르게 계산한 답은 얼마인가요?',
          speechText: '어떤 수에 ' + a + '를 더해야 할 것을 잘못하여 뺐더니 ' + resWrong + '이 되었습니다. 바르게 계산하면 얼마인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: '➜',
            items: [
              { label: '잘못한 식', visual: { type: 'expr-balance', left: '□ − ' + a, right: String(resWrong), tilt: 'even', centerMark: '=' } },
              { label: '바른 식', visual: { type: 'expr-balance', left: '□ + ' + a, right: '?', tilt: 'even', centerMark: '=' } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 잘못한 식 □ − ' + a + ' = ' + resWrong + '에서 어떤 수 □를 구하세요.',
            '□ = ' + resWrong + ' + ' + a + ' = ' + orig + '이에요.',
            '이제 바른 식에 넣으면 ' + orig + ' + ' + a + ' = ' + ans + '이에요.'
          ],
          explanation: '어떤 수 □ = ' + resWrong + ' + ' + a + ' = ' + orig + '이므로 바르게 계산하면 ' + orig + ' + ' + a + ' = ' + ans + '입니다.',
          parentTip: '어떤 수(' + orig + ')만 구하고 답으로 고르는 실수가 잦습니다. 마지막에 바른 식까지 계산했는지 확인해 주세요.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u12_6_v4_cryptarithm_carry',
      lessonIds: ['1-2-u6-l2', '1-2-u6-l6'],
      level: 4,
      patternType: 'cryptarithm',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const g10 = rng.int(2, 5);
        const b10 = rng.int(1, 8 - g10);
        const a1 = rng.int(4, 9);
        const n1 = rng.int(10 - a1, 9);
        const res = (g10 + b10 + 1) * 10 + ((a1 + n1) % 10);
        const ans = g10 + n1;
        const wrongNoCarry = (g10 + 1) + n1;
        const choices = H.buildNumChoices(rng, ans, [wrongNoCarry, g10, n1], { min: 2, max: 18 });
        return {
          fp: 'u12_6_v4_cc_' + g10 + '_' + a1 + '_' + b10 + '_' + n1,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l2',
          prompt: '받아올림이 있는 세로셈에서 <b>㉠</b>과 <b>㉡</b>에 알맞은 한 자리 숫자를 구했을 때, <b>㉠ + ㉡</b>은 얼마인가요?',
          speechText: '세로셈에서 기역과 니은에 알맞은 숫자를 각각 구해 더하면 얼마인가요?',
          visual: { type: 'vertical-calc-work', op: '+', a: '㉠' + a1, b: b10 + '㉡', result: String(res) },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리에서 ' + a1 + ' + ㉡의 끝자리가 ' + ((a1 + n1) % 10) + '이고 받아올림이 있으므로 ' + a1 + ' + ㉡ = ' + (a1 + n1) + ' → ㉡ = ' + n1 + '이에요.',
            '십의 자리에는 받아올림 1이 올라왔으므로 1 + ㉠ + ' + b10 + ' = ' + (g10 + b10 + 1) + ' → ㉠ = ' + g10 + '이에요.',
            '따라서 ㉠ + ㉡ = ' + g10 + ' + ' + n1 + ' = ' + ans + '이에요.'
          ],
          explanation: '일의 자리에서 ㉡ = ' + n1 + '(1 올림), 십의 자리에서 1 + ㉠ + ' + b10 + ' = ' + (g10 + b10 + 1) + '이므로 ㉠ = ' + g10 + '입니다. 따라서 ㉠ + ㉡ = ' + ans + '입니다.',
          parentTip: '복면산에서 받아올림 1을 잊으면 십의 자리 ㉠이 1 크게 나오는 함정이 있습니다.'
        };
      }
    },
    {
      id: 'u12_6_v4_cryptarithm_borrow',
      lessonIds: ['1-2-u6-l4', '1-2-u6-l6'],
      level: 4,
      patternType: 'cryptarithm',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const g10 = rng.int(5, 9);
        const b10 = rng.int(1, g10 - 2);
        const a1 = rng.int(1, 5);
        const n1 = rng.int(a1 + 1, 9);
        const res = (g10 - 1 - b10) * 10 + (10 + a1 - n1);
        const ans = g10 + n1;
        const wrongNoBorrow = (g10 - 1) + n1;
        const choices = H.buildNumChoices(rng, ans, [wrongNoBorrow, g10, n1], { min: 2, max: 18 });
        return {
          fp: 'u12_6_v4_cb_' + g10 + '_' + a1 + '_' + b10 + '_' + n1,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l4',
          prompt: '받아내림이 있는 세로셈에서 <b>㉠</b>과 <b>㉡</b>에 알맞은 한 자리 숫자를 구했을 때, <b>㉠ + ㉡</b>은 얼마인가요?',
          speechText: '받아내림이 있는 뺄셈 세로셈에서 기역과 니은에 알맞은 숫자를 구해 더하면 얼마인가요?',
          visual: { type: 'vertical-calc-work', op: '−', a: '㉠' + a1, b: b10 + '㉡', result: String(res) },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리 ' + a1 + '에서 ㉡을 빼서 ' + (10 + a1 - n1) + '이 되려면 받아내림이 필요해요: ' + (10 + a1) + ' − ㉡ = ' + (10 + a1 - n1) + ' → ㉡ = ' + n1,
            '십의 자리는 1을 빌려주었으므로 (㉠ − 1) − ' + b10 + ' = ' + (g10 - 1 - b10) + ' → ㉠ = ' + g10 + '이에요.',
            '따라서 ㉠ + ㉡ = ' + g10 + ' + ' + n1 + ' = ' + ans + '이에요.'
          ],
          explanation: '일의 자리에서 ㉡ = ' + n1 + ', 십의 자리에서 ㉠ − 1 − ' + b10 + ' = ' + (g10 - 1 - b10) + '이므로 ㉠ = ' + g10 + '입니다. 따라서 ㉠ + ㉡ = ' + ans + '입니다.',
          parentTip: '구한 ㉠과 ㉡을 원래 세로셈에 다시 넣어 검산해 보는 습관을 길러 주세요.'
        };
      }
    }
  ]);
})(window);
