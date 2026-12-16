/* =========================================================
   grades/g1/variants/1-2-u6-lv34.js · 1학년 2학기 6단원 [덧셈과 뺄셈(3)] 변형·오개념 Lv.3~4 (5종)
   - 2022 개정 동아출판 1-2 기준: 받아올림·받아내림 없는 두 자리 수의 덧셈과 뺄셈
   - 선행 금지: 받아올림·받아내림 있는 계산(2학년), 세 자리 수(100 이상), ×·÷ 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('1-2-u6', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u12_6_c22_v3_reverse_compare',
      lessonIds: ['1-2-u6-l2', '1-2-u6-l4'],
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
        const ans = a - d;
        const trapAdd = a + d;
        const choices = H.buildNumChoices(rng, ans, [trapAdd, ans + 10, Math.max(10, ans - 10)], { min: 10, max: 99, unit: it.unit });
        return {
          fp: 'u12_6_c22_v3_rc_' + a + '_' + d + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l4',
          prompt: H.withJosa(names[0], '은/는') + ' ' + H.withJosa(it.name, '을/를') + ' <b>' + a + it.unit + '</b> 모았습니다. ' + H.withJosa(names[0], '은/는') + ' ' + names[1] + '보다 <b>' + d + it.unit + ' 더 많이</b> 모았습니다. ' + H.withJosa(names[1], '은/는') + ' 몇 ' + it.unit + ' 모았을까요?',
          speechText: names[0] + '는 ' + a + it.unit + ' 모았고 ' + names[1] + '보다 ' + d + it.unit + ' 더 많습니다. ' + names[1] + '는 몇 ' + it.unit + ' 모았을까요?',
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
            names[1] + '의 개수는 ' + a + ' − ' + d + '로 구해요.',
            '일의 자리 ' + a1 + ' − ' + d1 + ' = ' + (a1 - d1) + ', 십의 자리 ' + a10 + ' − ' + d10 + ' = ' + (a10 - d10) + ' → ' + ans + it.unit + '예요.'
          ],
          explanation: names[1] + '는 ' + names[0] + '보다 ' + d + it.unit + ' 적으므로 ' + a + ' − ' + d + ' = ' + ans + it.unit + '입니다.',
          parentTip: '"더 많다"는 말에 속아 덧셈(' + trapAdd + ')하지 않도록 누가 더 적은지 띠 그림으로 먼저 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_c22_v3_shop_trap',
      lessonIds: ['1-2-u6-l1', '1-2-u6-l4'],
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
          fp: 'u12_6_c22_v3_st_' + i1.icon + '_' + i2.icon + '_' + picked[2].icon,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l4',
          prompt: H.withJosa(name, '이/가') + ' 가게에서 <b>' + i1.name + '</b> 1개와 <b>' + i2.name + '</b> 1개를 샀습니다. 모두 얼마를 내야 할까요?',
          speechText: i1.name + ' 1개와 ' + i2.name + ' 1개를 사면 모두 얼마를 내야 할까요?',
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
          parentTip: '익힘책 84쪽 6번(제기 4종류 중 2종류 골라 더하기)과 같은 정보 선택 유형입니다.'
        };
      }
    },
    {
      id: 'u12_6_c22_v3_chart_rule_diff',
      lessonIds: ['1-2-u6-l2', '1-2-u6-l3'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const row = rng.int(1, 6);
        const col = rng.int(2, 6);
        const a = row * 10 + col;
        const b = a + 12;
        const diff = b - a;
        const choices = H.buildNumChoices(rng, diff, [10, 11, 2], { min: 1, max: 30 });
        return {
          fp: 'u12_6_c22_v3_crd_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l3',
          prompt: '수 배열표 조각에서 <b>㉠</b>과 <b>㉡</b>에 알맞은 수를 각각 구했을 때, <b>㉡ − ㉠</b>은 얼마인가요?',
          speechText: '수 배열표 조각에서 기역과 니은을 구해 니은 빼기 기역을 계산하면 얼마인가요?',
          visual: {
            type: 'chart-puzzle',
            title: '수 배열표 규칙과 뺄셈',
            cells: [
              [a - 1, '㉠', a + 1, a + 2],
              [a + 9, a + 10, a + 11, '㉡']
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(diff),
          answerDisplay: String(diff),
          hints: [
            '윗줄에서 ㉠은 ' + (a - 1) + '과 ' + (a + 1) + ' 사이의 수이므로 ' + a + '이에요.',
            '아랫줄에서 ㉡은 ' + (a + 11) + ' 다음 수이므로 ' + b + '이에요.',
            '㉡ − ㉠ = ' + b + ' − ' + a + ' = ' + diff + '이에요.'
          ],
          explanation: '㉠ = ' + a + ', ㉡ = ' + b + '이므로 ' + b + ' − ' + a + ' = ' + diff + '입니다.',
          parentTip: '익힘책 89쪽 8번(규칙에 따라 빈칸에 수 쓰고 차 구하기) 융합 문제입니다.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u12_6_c22_v4_cryptarithm_no_carry',
      lessonIds: ['1-2-u6-l1', '1-2-u6-l4'],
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
          fp: 'u12_6_c22_v4_cr_' + g10 + '_' + a1 + '_' + b10 + '_' + n1,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l4',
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
          explanation: '일의 자리에서 ㉡ = ' + n1 + ', 십의 자리에서 ㉠ = ' + g10 + '이므로 ㉠ + ㉡ = ' + ans + '입니다.',
          parentTip: '두 빈칸을 각각 구한 뒤 마지막 질문("㉠ + ㉡")까지 잊지 않고 계산하게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_c22_v4_balance_chain_nc',
      lessonIds: ['1-2-u6-l3', '1-2-u6-l4'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const s10 = rng.int(2, 4), s1 = rng.int(2, 4);
        const star = s10 * 10 + s1;
        const t10 = rng.int(1, 9 - s10 - 1), t1 = rng.int(1, 9 - s1 - 1);
        const tri = t10 * 10 + t1;
        const c = 11;
        const eq1Right = star + c;
        const eq2Right = star + tri;
        const choices = H.buildNumChoices(rng, tri, [star, eq2Right, tri + 10], { min: 10, max: 99 });
        return {
          fp: 'u12_6_c22_v4_bc_' + star + '_' + tri,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l4',
          prompt: '두 양팔저울이 모두 수평을 이루고 있습니다. <b>▲</b>에 알맞은 수는 얼마인가요?',
          speechText: '별 더하기 ' + c + '은 ' + eq1Right + '이고 별 더하기 세모는 ' + eq2Right + '일 때 세모는 얼마인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '저울 ①', visual: { type: 'expr-balance', left: '★ + ' + c, right: String(eq1Right), tilt: 'even', centerMark: '=' } },
              { label: '저울 ②', visual: { type: 'expr-balance', left: '★ + ▲', right: String(eq2Right), tilt: 'even', centerMark: '=' } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(tri),
          answerDisplay: String(tri),
          hints: [
            '저울 ①에서 ★ = ' + eq1Right + ' − ' + c + ' = ' + star + '이에요.',
            '저울 ②에 ★ = ' + star + '을 넣으면 ' + star + ' + ▲ = ' + eq2Right + '이에요.',
            '▲ = ' + eq2Right + ' − ' + star + ' = ' + tri + '이에요!'
          ],
          explanation: '저울 ①에서 ★ = ' + star + ', 저울 ②에서 ▲ = ' + eq2Right + ' − ' + star + ' = ' + tri + '입니다.',
          parentTip: '첫 번째 저울에서 ★를 먼저 구하고 두 번째 저울에 넣어 ▲를 구하는 연쇄 추론입니다.'
        };
      }
    }
  ]);
})(window);
