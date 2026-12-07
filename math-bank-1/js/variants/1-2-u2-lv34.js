/* =========================================================
   js/variants/1-2-u2-lv34.js · 1학년 2학기 2단원 [덧셈과 뺄셈(1)] 변형·오개념 Lv.3~4 (5종)
   - 선행 금지: 받아올림·받아내림 있는 계산 금지, 답 100 이상 금지, ×·÷ 기호 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('1-2-u2', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u12_2_v3_reverse_compare',
      lessonIds: ['1-2-u2-l3', '1-2-u2-l6'],
      level: 3,
      patternType: 'reverse-word',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 2);
        const it = H.pickItem(rng, rng.pick(['sticker', 'snack', 'toy']));
        const a10 = rng.int(4, 7);
        const a1 = rng.int(4, 7);
        const d10 = rng.int(1, Math.min(2, 9 - a10));
        const d1 = rng.int(1, Math.min(a1 - 1, 9 - a1));
        const a = a10 * 10 + a1;
        const d = d10 * 10 + d1;
        const ans = a - d; // no borrow
        const trapAdd = a + d; // no carry, <= 99
        const choices = H.buildNumChoices(rng, ans, [trapAdd, ans + 10, Math.max(10, ans - 10)], { min: 10, max: 99, unit: it.unit });
        return {
          fp: 'u12_2_v3_rc_' + a + '_' + d + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l6',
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
            '비교 띠를 보면 ' + names[1] + '의 띠가 ' + names[0] + '보다 짧아요.',
            names[1] + '의 개수를 구하려면 ' + a + '에서 ' + d + '를 빼야 해요.',
            '일의 자리 ' + a1 + ' − ' + d1 + ' = ' + (a1 - d1) + ', 십의 자리 ' + a10 + ' − ' + d10 + ' = ' + (a10 - d10) + ' → ' + ans + it.unit + '예요.'
          ],
          explanation: names[1] + '는 ' + names[0] + '보다 ' + d + it.unit + ' 적으므로 ' + a + ' − ' + d + ' = ' + ans + it.unit + '입니다.',
          parentTip: '"더 많다"는 말에 속아 덧셈(' + trapAdd + ')하지 않도록 누가 더 적은지 띠 그림으로 먼저 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_2_v3_shop_trap',
      lessonIds: ['1-2-u2-l1', '1-2-u2-l6'],
      level: 3,
      patternType: 'extra-info',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const menu = [
          { name: '연필', icon: 'pencil', price: 20 },
          { name: '지우개', icon: 'eraser', price: 10 },
          { name: '공책', icon: 'book', price: 40 },
          { name: '크레파스', icon: 'crayon', price: 50 },
          { name: '사탕', icon: 'candy', price: 30 }
        ];
        const picked = rng.shuffle(menu).slice(0, 4);
        const i1 = picked[0], i2 = picked[1];
        const ans = i1.price + i2.price;
        const trap3 = ans + picked[2].price <= 90 ? ans + picked[2].price : i1.price + picked[2].price;
        const choices = H.buildNumChoices(rng, ans, [trap3, ans / 10, i2.price + picked[2].price], { min: 10, max: 90, unit: '원' });
        return {
          fp: 'u12_2_v3_st_' + i1.icon + '_' + i2.icon + '_' + picked[2].icon,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l6',
          prompt: H.withJosa(name, '이/가') + ' 가게에서 <b>' + i1.name + '</b> 1개와 <b>' + i2.name + '</b> 1개를 샀습니다. 모두 얼마를 내야 할까요?',
          speechText: H.withJosa(name, '이/가') + ' ' + i1.name + ' 1개와 ' + i2.name + ' 1개를 샀습니다. 모두 얼마를 내야 할까요?',
          visual: {
            type: 'shop-menu',
            title: '문구 놀이 가게 가격표',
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
          explanation: i1.name + '(' + i1.price + '원)과 ' + i2.name + '(' + i2.price + '원)만 더하면 ' + i1.price + ' + ' + i2.price + ' = ' + ans + '원입니다.',
          parentTip: '가격표에 여러 물건이 있을 때 필요한 두 물건의 가격만 정확히 골라내는 연습을 해 보세요.'
        };
      }
    },
    {
      id: 'u12_2_v3_three_step_bus',
      lessonIds: ['1-2-u2-l4', '1-2-u2-l6'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(6, 9);
        const b = rng.int(2, 4);
        const c = rng.int(1, Math.min(4, 9 - (a - b)));
        const ans = a - b + c;
        const wrongBack = Math.max(0, a - (b + c));
        const choices = H.buildNumChoices(rng, ans, [wrongBack, a - b, Math.min(9, ans + 2)], { min: 1, max: 9, unit: '명' });
        return {
          fp: 'u12_2_v3_bus_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l4',
          prompt: '놀이터에 아이들이 <b>' + a + '명</b> 있었습니다. 그중 <b>' + b + '명</b>이 집에 가고, 잠시 뒤 <b>' + c + '명</b>이 새로 왔습니다. 지금 놀이터에는 몇 명이 있을까요?',
          speechText: '놀이터에 아이들이 ' + a + '명 있었습니다. ' + b + '명이 집에 가고 ' + c + '명이 새로 오면 지금 몇 명일까요?',
          visual: { type: 'expr-balance', left: a + ' − ' + b + ' + ' + c, right: '□명', tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: ans + '명',
          answerDisplay: ans + '명',
          hints: [
            '집에 간 아이들은 빼고, 새로 온 아이들은 더해야 해요.',
            '앞에서부터 계산하면 ' + a + ' − ' + b + ' = ' + (a - b) + '명이에요.',
            (a - b) + ' + ' + c + ' = ' + ans + '명이에요.'
          ],
          explanation: '식으로 나타내면 ' + a + ' − ' + b + ' + ' + c + '이고, 앞에서부터 계산하면 ' + (a - b) + ' + ' + c + ' = ' + ans + '명입니다.',
          parentTip: '일어난 일의 순서대로 식을 세우고 앞에서부터 차례대로 계산하게 지도해 주세요.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u12_2_v4_cryptarithm_no_carry',
      lessonIds: ['1-2-u2-l3', '1-2-u2-l6'],
      level: 4,
      patternType: 'cryptarithm',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const g10 = rng.int(2, 4);
        const b10 = rng.int(1, 9 - g10);
        const a1 = rng.int(1, 4);
        const n1 = rng.int(1, Math.min(9 - a1, 9 - g10));
        const res = (g10 + b10) * 10 + (a1 + n1);
        const ans = g10 + n1;
        const choices = H.buildNumChoices(rng, ans, [g10, n1, g10 + b10], { min: 2, max: 9 });
        return {
          fp: 'u12_2_v4_cr_' + g10 + '_' + a1 + '_' + b10 + '_' + n1,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l3',
          prompt: '다음 세로셈에서 <b>㉠</b>과 <b>㉡</b>에 알맞은 숫자를 각각 구했을 때, <b>㉠ + ㉡</b>은 얼마인가요?',
          speechText: '세로셈에서 기역과 니은에 알맞은 숫자를 각각 구해 더하면 얼마인가요?',
          visual: { type: 'vertical-calc-work', op: '+', a: '㉠' + a1, b: b10 + '㉡', result: String(res) },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리에서 ' + a1 + ' + ㉡ = ' + (a1 + n1) + '이므로 ㉡ = ' + n1 + '이에요.',
            '십의 자리에서 ㉠ + ' + b10 + ' = ' + (g10 + b10) + '이므로 ㉠ = ' + g10 + '이에요.',
            '따라서 ㉠ + ㉡ = ' + g10 + ' + ' + n1 + ' = ' + ans + '이에요.'
          ],
          explanation: '일의 자리에서 ㉡ = ' + n1 + ', 십의 자리에서 ㉠ = ' + g10 + '이므로 ㉠ + ㉡ = ' + g10 + ' + ' + n1 + ' = ' + ans + '입니다.',
          parentTip: '두 빈칸을 각각 구한 뒤 마지막에 "㉠ + ㉡"을 묻고 있는지 문제를 끝까지 읽게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_2_v4_make10_infer',
      lessonIds: ['1-2-u2-l5', '1-2-u2-l6'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const star = rng.int(2, 8);
        const tri = 10 - star;
        const tens = rng.int(2, 6) * 10;
        const sum2 = tens + star;
        const choices = H.buildNumChoices(rng, tri, [star, Math.abs(tri - 1), Math.min(9, tri + 1)], { min: 1, max: 9 });
        return {
          fp: 'u12_2_v4_mi_' + star + '_' + tens,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l5',
          prompt: '두 양팔저울이 모두 수평일 때, <b>▲</b>에 알맞은 수는 얼마인가요?',
          speechText: '별 더하기 ' + tens + '은 ' + sum2 + '이고, 별 더하기 세모는 10일 때 세모는 얼마인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '저울 ①', visual: { type: 'expr-balance', left: tens + ' + ★', right: String(sum2), tilt: 'even', centerMark: '=' } },
              { label: '저울 ②', visual: { type: 'expr-balance', left: '★ + ▲', right: '10', tilt: 'even', centerMark: '=' } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(tri),
          answerDisplay: String(tri),
          hints: [
            '저울 ①에서 ' + tens + '에 몇을 더하면 ' + sum2 + '이 되는지 구해 보세요.',
            '★ = ' + star + '이에요.',
            '저울 ②에서 ' + star + ' + ▲ = 10이므로 10의 짝꿍 ▲ = ' + tri + '이에요.'
          ],
          explanation: '저울 ①에서 ★ = ' + sum2 + ' − ' + tens + ' = ' + star + '이고, 저울 ②에서 ' + star + ' + ▲ = 10이므로 ▲ = ' + tri + '입니다.',
          parentTip: '첫 저울에서 ★를 먼저 찾고, 두 번째 저울에서 10의 짝꿍을 찾아 연결하는 사고력 문제입니다.'
        };
      }
    }
  ]);
})(window);
