/* =========================================================
   grades/g2/variants/2-1-u3-lv34.js · 2학년 1학기 3단원 [덧셈과 뺄셈] 변형·오개념 Lv.3~4 (5종)
   - 10차시 체계(l1~l10) lessonIds 정확 동기화
   - 선행 금지: 세 자리±세 자리, 100−두 자리, 음수 결과, ×·÷ 기호 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  MathBank.helpers.registerVariants('2-1-u3', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u21_3_v3_misc_reverse_compare',
      lessonIds: ['2-1-u3-l6', '2-1-u3-l10'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l6',
          prompt: H.withJosa(names[0], '은/는') + ' ' + H.withJosa(it.name, '을/를') + ' <b>' + a + it.unit + '</b> 모았습니다. ' + H.withJosa(names[0], '은/는') + ' ' + names[1] + '보다 <b>' + d + it.unit + ' 더 많이</b> 모았습니다. ' + H.withJosa(names[1], '은/는') + ' 몇 ' + it.unit + ' 모았을까요?',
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
      lessonIds: ['2-1-u3-l3', '2-1-u3-l10'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l10',
          prompt: H.withJosa(name, '이/가') + ' 문구점에서 <b>' + i1.name + '</b> 1개와 <b>' + i2.name + '</b> 1개를 샀습니다. 모두 얼마를 내야 할까요?',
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
          explanation: i1.name + '(' + i1.price + '원)' + ko.j(i1.name, '과/와') + ' ' + i2.name + '(' + i2.price + '원)' + ko.j(i2.name, '을/를') + ' 더하면 ' + i1.price + ' + ' + i2.price + ' = ' + ans + '원입니다.',
          parentTip: '필요 없는 물건 가격을 걸러 내고, 합이 100을 넘을 때 백의 자리 올림까지 정확히 계산하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_v3_extra_info_sub_2d1d',
      lessonIds: ['2-1-u3-l4', '2-1-u3-l10'],
      level: 3,
      patternType: 'extra-info',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 3);
        const it = H.pickItem(rng, rng.pick(['sticker', 'toy', 'snack']));
        const a10 = rng.int(2, 8);
        const a1 = rng.int(0, 6);
        const b = rng.int(a1 + 1, 9);
        const a = a10 * 10 + a1;
        const c = rng.int(12, 49);
        if (c === a) return null;
        const ans = a - b;
        const rows = rng.shuffle([
          names[0] + ': <b>' + a + it.unit + '</b>',
          names[1] + ': <b>' + b + it.unit + '</b>',
          names[2] + ': <b>' + c + it.unit + '</b>'
        ]);
        return {
          fp: 'u21_3_v3_eis_' + a + '_' + b + '_' + c + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l4',
          prompt: '세 친구가 모은 ' + it.name + '의 수입니다. ' + H.withJosa(names[0], '은/는') + ' ' + names[1] + '보다 몇 ' + it.unit + ' 더 많이 가지고 있나요?',
          visual: {
            type: 'clue-box',
            title: '모은 ' + it.name + ' 수',
            clues: rows
          },
          inputType: 'keypad',
          answerUnit: it.unit,
          answer: String(ans),
          answerDisplay: ans + it.unit,
          hints: [
            '질문이 묻는 두 친구(' + names[0] + ', ' + names[1] + ')의 수만 찾아요. ' + names[2] + '의 수는 쓰지 않아요!',
            a + ' − ' + b + '을 받아내림에 주의해 계산해 보세요.',
            a + ' − ' + b + ' = ' + ans + it.unit + '이에요!'
          ],
          explanation: names[0] + '(' + a + it.unit + ') − ' + names[1] + '(' + b + it.unit + ') = ' + ans + it.unit + '입니다.',
          parentTip: '익힘 41쪽 4번처럼 문제 해결에 필요 없는 친구의 정보를 걸러 내고 식을 세우게 해 주세요.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u21_3_v4_cryptarithm_borrow',
      lessonIds: ['2-1-u3-l6', '2-1-u3-l10'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l6',
          prompt: '받아내림이 있는 세로셈에서 <b>㉠</b>과 <b>㉡</b>에 알맞은 한 자리 숫자를 구했을 때, <b>㉠ + ㉡</b>은 얼마인가요?',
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
      id: 'u21_3_v4_three_max_expr',
      lessonIds: ['2-1-u3-l7', '2-1-u3-l10'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a = rng.int(18, 39);
        const cards = [];
        let guard = 0;
        while (cards.length < 3 && guard < 100) {
          guard++;
          const c = rng.int(11, 48);
          if (c !== a && cards.indexOf(c) === -1 && a + c <= 95) cards.push(c);
        }
        if (cards.length < 3) return null;
        const sorted = cards.slice().sort(function (x, y) { return x - y; });
        const minC = sorted[0];
        const maxC = sorted[2];
        const ans = a + maxC - minC;
        return {
          fp: 'u21_3_v4_3max_' + a + '_' + sorted.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l7',
          prompt: '수 카드 3장 중 2장을 한 번씩만 골라 <b>' + a + ' + □ − □</b> 식을 만들려고 합니다. 계산 결과가 <b>가장 클 때</b>의 값은 얼마인가요?',
          visual: { type: 'digit-cards', cards: rng.shuffle(cards) },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '결과가 가장 크려면 더하는 □에는 가장 큰 수를, 빼는 □에는 가장 작은 수를 넣어요!',
            '가장 큰 카드는 ' + maxC + ', 가장 작은 카드는 ' + minC + '이에요.',
            a + ' + ' + maxC + ' − ' + minC + ' = ' + (a + maxC) + ' − ' + minC + ' = ' + ans + '이에요!'
          ],
          explanation: a + ' + ' + maxC + ' − ' + minC + ' = ' + ans + '입니다.',
          parentTip: '익힘 47쪽 6번처럼 더하는 수는 최대로, 빼는 수는 최소로 고르는 최적화 추론 문제입니다.'
        };
      }
    }
  ]);
})(window);
