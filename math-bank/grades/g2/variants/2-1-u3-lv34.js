/* =========================================================
   grades/g2/variants/2-1-u3-lv34.js · 2학년 1학기 3단원 [덧셈과 뺄셈] 변형·오개념 Lv.3~4 (5종)
   - 7차시 체계(l1~l7) lessonIds 정확 동기화
   - 선행 금지: 세 자리 수 세로셈 받아올림, ×·÷ 기호 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('2-1-u3', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u21_3_v3_misc_reverse_compare',
      lessonIds: ['2-1-u3-l3', '2-1-u3-l4', '2-1-u3-l7'],
      level: 3,
      misconception: true,
      misconceptionCode: 'REVERSE_WORD_TRAP',
      patternType: 'reverse-word',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 2);
        const it = H.pickItem(rng, rng.pick(['sticker', 'toy', 'snack']));
        const a10 = rng.int(5, 8);
        const d10 = rng.int(1, 3);
        const a1 = rng.int(1, 5);
        const d1 = rng.int(a1 + 1, 9);
        const a = a10 * 10 + a1;
        const d = d10 * 10 + d1;
        const ans = a - d;
        const trapAdd = a + d;
        const choices = H.buildNumChoices(rng, ans, [trapAdd, ans + 10, (a10 - d10) * 10 + (d1 - a1)], { min: 10, max: 150, unit: it.unit });
        return {
          fp: 'u21_3_v3_rc_' + a + '_' + d + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l7',
          prompt: H.withJosa(names[0], '은/는') + ' ' + H.withJosa(it.name, '을/를') + ' <b>' + a + it.unit + '</b> 모았습니다. ' + H.withJosa(names[0], '은/는') + ' ' + names[1] + '보다 <b>' + d + it.unit + ' 더 많이</b> 모았습니다. ' + H.withJosa(names[1], '은/는') + ' 몇 ' + it.unit + ' 모았을까요?',
          speechText: H.withJosa(names[0], '은/는') + ' ' + H.withJosa(it.name, '을/를') + ' ' + a + it.unit + ' 모았고, ' + names[1] + '보다 ' + d + it.unit + ' 더 많습니다. ' + H.withJosa(names[1], '은/는') + ' 몇 ' + it.unit + ' 모았을까요?',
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
            '"더 많이"라는 말만 보고 더하면 안 돼요. 띠 그림을 보면 ' + names[1] + ' 쪽이 더 짧아요.',
            names[1] + '의 개수는 ' + a + ' − ' + d + '로 구해요.',
            '받아내림하여 계산하면 ' + a + ' − ' + d + ' = ' + ans + it.unit + '이에요.'
          ],
          explanation: names[1] + '는 ' + names[0] + '보다 ' + d + it.unit + ' 적으므로 ' + a + ' − ' + d + ' = ' + ans + it.unit + '입니다.',
          parentTip: '"더 많다"는 키워드 함정에 빠져 덧셈(' + trapAdd + ')하지 않도록 누가 더 적은지 먼저 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_v3_shop_2step_trap',
      lessonIds: ['2-1-u3-l2', '2-1-u3-l7'],
      level: 3,
      patternType: 'extra-info',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const menu = [
          { name: '연필', icon: 'pencil', price: 38 },
          { name: '지우개', icon: 'eraser', price: 27 },
          { name: '공책', icon: 'book', price: 65 },
          { name: '크레파스', icon: 'crayon', price: 76 },
          { name: '공', icon: 'ball', price: 54 }
        ];
        const picked = rng.shuffle(menu).slice(0, 4);
        const i1 = picked[0], i2 = picked[1];
        const ans = i1.price + i2.price;
        const trap3 = i1.price + picked[2].price;
        const choices = H.buildNumChoices(rng, ans, [ans - 10, trap3, ans - 100 > 0 ? ans - 100 : ans + 10], { min: 20, max: 180, unit: '원' });
        return {
          fp: 'u21_3_v3_st_' + i1.icon + '_' + i2.icon + '_' + picked[2].icon,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l7',
          prompt: H.withJosa(name, '이/가') + ' 문구점에서 <b>' + i1.name + '</b> 1개와 <b>' + i2.name + '</b> 1개를 샀습니다. 모두 얼마를 내야 할까요?',
          speechText: H.withJosa(name, '이/가') + ' ' + i1.name + ' 1개와 ' + i2.name + ' 1개를 샀습니다. 모두 얼마를 내야 할까요?',
          visual: {
            type: 'shop-menu',
            title: '문구점 가격표',
            items: picked.map(function (m) { return { name: m.name, price: m.price + '원', icon: m.icon }; })
          },
          inputType: 'choice',
          choices: choices,
          answer: ans + '원',
          answerDisplay: ans + '원',
          hints: [
            '가격표에서 ' + i1.name + '와 ' + i2.name + '의 가격만 찾아보세요.',
            i1.name + '는 ' + i1.price + '원, ' + i2.name + '는 ' + i2.price + '원이에요.',
            i1.price + ' + ' + i2.price + ' = ' + ans + '원이에요.'
          ],
          explanation: i1.name + '(' + i1.price + '원)과 ' + i2.name + '(' + i2.price + '원)을 더하면 ' + i1.price + ' + ' + i2.price + ' = ' + ans + '원입니다.',
          parentTip: '필요 없는 물건 가격을 걸러 내고, 합이 100을 넘을 때 백의 자리 올림까지 정확히 계산하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_v3_wrong_calc_recover',
      lessonIds: ['2-1-u3-l6', '2-1-u3-l7'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a = rng.int(17, 29);
        const orig = rng.int(35, 62);
        const wrongRes = orig + a;
        const ans = orig - a;
        const choices = H.buildNumChoices(rng, ans, [orig, wrongRes, ans + 10], { min: 1, max: 120 });
        return {
          fp: 'u21_3_v3_wcr_' + orig + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l7',
          prompt: '어떤 수에서 <b>' + a + '</b>를 빼야 할 것을 ' + H.withJosa(name, '이/가') + ' 잘못하여 더했더니 <b>' + wrongRes + '</b>이 되었습니다. 바르게 계산한 답은 얼마인가요?',
          speechText: '어떤 수에서 ' + a + '를 빼야 할 것을 잘못하여 더했더니 ' + wrongRes + '이 되었습니다. 바르게 계산하면 얼마인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: '➜',
            items: [
              { label: '잘못한 식', visual: { type: 'expr-balance', left: '□ + ' + a, right: String(wrongRes), tilt: 'even', centerMark: '=' } },
              { label: '바른 식', visual: { type: 'expr-balance', left: '□ − ' + a, right: '?', tilt: 'even', centerMark: '=' } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 잘못한 식 □ + ' + a + ' = ' + wrongRes + '에서 어떤 수 □를 구해요.',
            '□ = ' + wrongRes + ' − ' + a + ' = ' + orig + '이에요.',
            '이제 바른 식에 넣으면 ' + orig + ' − ' + a + ' = ' + ans + '이에요.'
          ],
          explanation: '어떤 수 □ = ' + wrongRes + ' − ' + a + ' = ' + orig + '이므로 바르게 계산하면 ' + orig + ' − ' + a + ' = ' + ans + '입니다.',
          parentTip: '어떤 수(' + orig + ')를 구한 뒤 멈추지 말고 반드시 원래 구하려던 바른 식(' + orig + ' − ' + a + ')까지 계산하게 해 주세요.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u21_3_v4_cryptarithm_borrow',
      lessonIds: ['2-1-u3-l3', '2-1-u3-l7'],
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
          fp: 'u21_3_v4_cb_' + g10 + '_' + a1 + '_' + b10 + '_' + n1,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l3',
          prompt: '받아내림이 있는 세로셈에서 <b>㉠</b>과 <b>㉡</b>에 알맞은 한 자리 숫자를 구했을 때, <b>㉠ + ㉡</b>은 얼마인가요?',
          speechText: '받아내림이 있는 세로셈에서 기역과 니은에 알맞은 숫자를 구해 더하면 얼마인가요?',
          visual: { type: 'vertical-calc-work', op: '−', a: '㉠' + a1, b: b10 + '㉡', result: String(res) },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리에서 10을 받아내려 ' + (10 + a1) + ' − ㉡ = ' + (10 + a1 - n1) + '이므로 ㉡ = ' + n1 + '이에요.',
            '십의 자리는 1 줄어들었으므로 (㉠ − 1) − ' + b10 + ' = ' + (g10 - 1 - b10) + ' → ㉠ = ' + g10 + '이에요.',
            '따라서 ㉠ + ㉡ = ' + g10 + ' + ' + n1 + ' = ' + ans + '이에요.'
          ],
          explanation: '일의 자리에서 ㉡ = ' + n1 + ', 십의 자리에서 ㉠ = ' + g10 + '이므로 ㉠ + ㉡ = ' + ans + '입니다.',
          parentTip: '받아내림 1을 되돌려 생각해야 십의 자리 ㉠을 정확히 추론할 수 있습니다.'
        };
      }
    },
    {
      id: 'u21_3_v4_digit_cards_max_diff',
      lessonIds: ['2-1-u3-l3', '2-1-u3-l7'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cards = H.distinctInts(rng, 4, 1, 9);
        const sorted = cards.slice().sort(function (x, y) { return x - y; });
        const maxNum = sorted[3] * 10 + sorted[2];
        const minNum = sorted[0] * 10 + sorted[1];
        const ans = maxNum - minNum;
        const wrongBigSmall = (sorted[3] * 10 + sorted[0]) - (sorted[1] * 10 + sorted[2]);
        const choices = H.buildNumChoices(rng, ans, [ans + 10, Math.max(10, ans - 10), wrongBigSmall], { min: 10, max: 99 });
        return {
          fp: 'u21_3_v4_dcmd_' + sorted.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l7',
          prompt: '수 카드 4장 중에서 <b>2장을 골라</b> 만들 수 있는 <b>가장 큰 두 자리 수</b>와 <b>가장 작은 두 자리 수</b>의 차는 얼마인가요? (같은 카드는 한 번만 쓸 수 있어요.)',
          speechText: '수 카드 4장 중 2장을 골라 만들 수 있는 가장 큰 두 자리 수와 가장 작은 두 자리 수의 차는 얼마인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '수 카드', visual: { type: 'digit-cards', cards: cards } },
              { label: '구하는 식', visual: { type: 'formula-card', html: '<b>(가장 큰 수) − (가장 작은 수) =</b> <span class="inline-blank sm"></span>' } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '가장 큰 두 자리 수는 가장 큰 숫자 둘(' + sorted[3] + ', ' + sorted[2] + ')로 만든 ' + maxNum + '이에요.',
            '가장 작은 두 자리 수는 가장 작은 숫자 둘(' + sorted[0] + ', ' + sorted[1] + ')로 만든 ' + minNum + '이에요.',
            maxNum + ' − ' + minNum + ' = ' + ans + '이에요.'
          ],
          explanation: '가장 큰 두 자리 수는 ' + maxNum + ', 가장 작은 두 자리 수는 ' + minNum + '이므로 차는 ' + maxNum + ' − ' + minNum + ' = ' + ans + '입니다.',
          parentTip: '카드를 크기순으로 먼저 나열하면 가장 큰 수와 가장 작은 수를 실수 없이 만들 수 있습니다.'
        };
      }
    }
  ]);
})(window);
