/* =========================================================
   grades/g1/variants/1-1-u3-lv34.js · 1학년 1학기 3단원 [덧셈과 뺄셈] 변형·오개념 확장 Lv.3~4 (5종)
   - 선행 금지: 받아올림·받아내림, 10이 넘는 계산 금지 (모든 수·합·답 0~9 범위)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  function pickFoodOrToy(rng) {
    return H.pickItem(rng, rng.pick(['fruit', 'snack', 'toy']));
  }

  MathBank.helpers.registerVariants('1-1-u3', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u11_3_v3_misc_reverse_word',
      lessonIds: ['1-1-u3-l6', '1-1-u3-l10'],
      level: 3,
      misconception: true,
      misconceptionCode: 'REVERSE_WORD_ADD',
      patternType: 'reverse-word',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 2);
        const it = pickFoodOrToy(rng);
        const a = rng.int(4, 7);
        const maxD = Math.min(a - 1, 9 - a);
        const d = rng.int(1, Math.max(1, maxD));
        const ans = a - d;
        const trapAdd = a + d;
        const choices = H.buildNumChoices(rng, ans, [trapAdd, d, a], { min: 1, max: 9, unit: it.unit });
        return {
          fp: 'u11_3_v3_rw_' + a + '_' + d + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l10',
          prompt: H.withJosa(names[0], '은/는') + ' ' + H.withJosa(it.name, '을/를') + ' <b>' + a + it.unit + '</b> 가지고 있습니다. ' + H.withJosa(names[0], '은/는') + ' ' + names[1] + '보다 <b>' + d + it.unit + ' 더 많이</b> 가지고 있습니다. ' + H.withJosa(names[1], '은/는') + ' 몇 ' + it.unit + ' 가지고 있을까요?',
          speechText: H.withJosa(names[0], '은/는') + ' ' + H.withJosa(it.name, '을/를') + ' ' + a + it.unit + ' 가지고 있습니다. ' + H.withJosa(names[0], '은/는') + ' ' + names[1] + '보다 ' + d + it.unit + ' 더 많이 가지고 있습니다. ' + H.withJosa(names[1], '은/는') + ' 몇 ' + it.unit + ' 가지고 있을까요?',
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
            '누가 더 많이 가지고 있는지 띠 그림을 먼저 살펴보세요.',
            names[0] + ' 쪽이 더 많으므로 ' + names[1] + ' 쪽은 ' + a + it.unit + '보다 적어야 해요.',
            a + ' − ' + d + ' = ' + ans + it.unit + '예요.'
          ],
          explanation: names[0] + ' 쪽이 ' + d + it.unit + ' 더 많다는 것은 ' + names[1] + ' 쪽이 ' + d + it.unit + ' 더 적다는 뜻입니다. 따라서 ' + a + ' − ' + d + ' = ' + ans + it.unit + '입니다.',
          parentTip: '"더 많다"는 말만 보고 무조건 덧셈(' + a + ' + ' + d + ' = ' + trapAdd + ')하는 실수가 많습니다. 누가 더 많은지 비교 띠로 먼저 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_v3_trap_extra_info',
      lessonIds: ['1-1-u3-l3', '1-1-u3-l10'],
      level: 3,
      patternType: 'extra-info',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const picked = rng.shuffle(H.ITEMS.filter(function (x) { return x.unit === '개'; })).slice(0, 3);
        const a = rng.int(2, 5);
        const b = rng.int(1, 9 - a);
        const trap = rng.int(1, Math.min(4, 9 - Math.max(a, b)));
        const ans = a + b;
        const trapAll = a + b + trap <= 9 ? a + b + trap : a + trap;
        const choices = H.buildNumChoices(rng, ans, [trapAll, a + trap, b + trap], { min: 1, max: 9, unit: '개' });
        const pairTxt = H.withJosa(picked[0].name, '와/과') + ' ' + picked[2].name;
        const jEun2 = H.withJosa(picked[2].name, '은/는').slice(picked[2].name.length);
        return {
          fp: 'u11_3_v3_ei_' + picked[0].kind + '_' + a + '_' + b + '_' + trap,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l10',
          prompt: '바구니에 ' + picked[0].name + ' <b>' + a + '개</b>, ' + picked[1].name + ' <b>' + trap + '개</b>, ' + picked[2].name + ' <b>' + b + '개</b>가 있습니다. ' + H.withJosa(name, '이/가') + ' 구하려는 <b>' + pairTxt + '</b>' + jEun2 + ' 모두 몇 개일까요?',
          speechText: '바구니에 ' + picked[0].name + ' ' + a + '개, ' + picked[1].name + ' ' + trap + '개, ' + picked[2].name + ' ' + b + '개가 있습니다. ' + pairTxt + jEun2 + ' 모두 몇 개일까요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: picked[0].name + ' ' + a + '개', visual: { type: 'count-objects', kind: picked[0].kind, count: a, perRow: 4 } },
              { label: picked[1].name + ' ' + trap + '개', visual: { type: 'count-objects', kind: picked[1].kind, count: trap, perRow: 4 } },
              { label: picked[2].name + ' ' + b + '개', visual: { type: 'count-objects', kind: picked[2].kind, count: b, perRow: 4 } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans + '개',
          answerDisplay: ans + '개',
          hints: [
            '문제에서 묻는 두 가지 물건 이름에 밑줄을 그어 보세요.',
            picked[1].name + ' ' + trap + '개는 구하지 않아도 되는 정보예요.',
            picked[0].name + ' ' + a + '개와 ' + picked[2].name + ' ' + b + '개를 더하면 ' + a + ' + ' + b + ' = ' + ans + '개예요.'
          ],
          explanation: '묻는 것은 ' + picked[0].name + '(' + a + '개)와 ' + picked[2].name + '(' + b + '개)뿐이므로 ' + a + ' + ' + b + ' = ' + ans + '개입니다.',
          parentTip: '문제에 나온 숫자를 무조건 다 더하지 않고, 질문이 요구하는 조건만 골라내는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u11_3_v3_composite_equalize',
      lessonIds: ['1-1-u3-l6', '1-1-u3-l10'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 2);
        const it = pickFoodOrToy(rng);
        const small = rng.int(1, 5);
        const diff = rng.int(2, Math.min(4, 9 - small));
        const big = small + diff;
        const choices = H.buildNumChoices(rng, diff, [big, small, Math.min(9, big + small)], { min: 1, max: 9, unit: it.unit });
        return {
          fp: 'u11_3_v3_eq_' + big + '_' + small + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l6',
          prompt: H.withJosa(names[0], '와/과') + ' ' + names[1] + '의 ' + it.name + ' 수가 <b>똑같아지려면</b> ' + H.withJosa(names[1], '은/는') + ' 몇 ' + it.unit + '를 더 받아야 할까요?',
          speechText: H.withJosa(names[0], '와/과') + ' ' + names[1] + '의 ' + it.name + ' 수가 똑같아지려면 ' + H.withJosa(names[1], '은/는') + ' 몇 ' + it.unit + '를 더 받아야 할까요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: 'vs',
            items: [
              { label: names[0] + ' (' + big + it.unit + ')', visual: { type: 'count-objects', kind: it.kind, count: big, perRow: 5 } },
              { label: names[1] + ' (' + small + it.unit + ')', visual: { type: 'count-objects', kind: it.kind, count: small, perRow: 5 } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: diff + it.unit,
          answerDisplay: diff + it.unit,
          hints: [
            '두 사람의 ' + it.name + ' 개수를 각각 확인해 보세요.',
            big + it.unit + '와 ' + small + it.unit + '의 차이를 구하면 돼요.',
            big + ' − ' + small + ' = ' + diff + it.unit + '를 더 받으면 똑같아져요.'
          ],
          explanation: H.withJosa(names[0], '은/는') + ' ' + big + it.unit + ', ' + H.withJosa(names[1], '은/는') + ' ' + small + it.unit + '이므로 ' + big + ' − ' + small + ' = ' + diff + it.unit + '를 더 받아야 같습니다.',
          parentTip: '부족한 양을 채워 똑같이 만드는 문제도 두 수의 차(뺄셈)로 해결할 수 있음을 알려 주세요.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u11_3_v4_balance_chain',
      lessonIds: ['1-1-u3-l9', '1-1-u3-l10'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const star = rng.int(2, 4);
        const doubleStar = star + star;
        const tri = rng.int(1, 9 - star);
        const sum2 = star + tri;
        const choices = H.buildNumChoices(rng, tri, [star, sum2, doubleStar], { min: 1, max: 9 });
        return {
          fp: 'u11_3_v4_bc_' + star + '_' + tri,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l10',
          prompt: '두 양팔저울이 모두 수평을 이루고 있습니다. 같은 모양은 같은 수를 나타낼 때, <b>▲</b>에 알맞은 수는 얼마인가요?',
          speechText: '두 양팔저울이 모두 수평입니다. 별 더하기 별은 ' + doubleStar + '이고, 별 더하기 세모는 ' + sum2 + '일 때 세모는 얼마인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '저울 ①', visual: { type: 'expr-balance', left: '★ + ★', right: String(doubleStar), tilt: 'even', centerMark: '=' } },
              { label: '저울 ②', visual: { type: 'expr-balance', left: '★ + ▲', right: String(sum2), tilt: 'even', centerMark: '=' } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(tri),
          answerDisplay: String(tri),
          hints: [
            '저울 ①에서 같은 수 두 개를 더해 ' + doubleStar + '이 되는 수 ★를 먼저 찾으세요.',
            star + ' + ' + star + ' = ' + doubleStar + '이므로 ★ = ' + star + '이에요.',
            '저울 ②에 ★ = ' + star + '을 넣으면 ' + star + ' + ▲ = ' + sum2 + '이므로 ▲ = ' + tri + '이에요.'
          ],
          explanation: '저울 ①에서 ' + star + ' + ' + star + ' = ' + doubleStar + '이므로 ★ = ' + star + '입니다. 저울 ②에서 ' + star + ' + ▲ = ' + sum2 + '이므로 ▲ = ' + sum2 + ' − ' + star + ' = ' + tri + '입니다.',
          parentTip: '첫 번째 조건에서 ★를 먼저 구한 뒤 두 번째 조건에 차례대로 넣어 푸는 단계적 추론을 연습해 보세요.'
        };
      }
    },
    {
      id: 'u11_3_v4_card_pair_count',
      lessonIds: ['1-1-u3-l2', '1-1-u3-l5', '1-1-u3-l10'],
      level: 4,
      patternType: 'case-count',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const scenarios = [
          { target: 7, cards: [1, 2, 3, 4, 5], pairs: ['2와 5', '3과 4'], ans: 2 },
          { target: 8, cards: [1, 2, 3, 5, 6], pairs: ['2와 6', '3과 5'], ans: 2 },
          { target: 9, cards: [1, 2, 4, 5, 7], pairs: ['2와 7', '4와 5'], ans: 2 },
          { target: 7, cards: [1, 2, 3, 4, 5, 6], pairs: ['1과 6', '2와 5', '3과 4'], ans: 3 },
          { target: 8, cards: [1, 2, 3, 5, 6, 7], pairs: ['1과 7', '2와 6', '3과 5'], ans: 3 },
          { target: 9, cards: [1, 2, 3, 6, 7, 8], pairs: ['1과 8', '2와 7', '3과 6'], ans: 3 },
          { target: 6, cards: [1, 2, 3, 4, 5], pairs: ['1과 5', '2와 4'], ans: 2 }
        ];
        const sc = rng.pick(scenarios);
        const shownCards = rng.shuffle(sc.cards.slice());
        const choices = H.buildNumChoices(rng, sc.ans, [sc.ans + 1, sc.ans - 1, sc.ans + 2], { min: 1, max: 6, unit: '가지' });
        return {
          fp: 'u11_3_v4_cpc_' + sc.target + '_' + sc.cards.join(''),
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l10',
          prompt: '수 카드 중에서 <b>서로 다른 2장</b>을 골라 더했을 때 합이 <b>' + sc.target + '</b>이 되는 짝은 모두 몇 가지인가요? (순서가 바뀐 것은 같은 짝으로 봅니다.)',
          speechText: '수 카드 중에서 서로 다른 2장을 골라 더했을 때 합이 ' + sc.target + '이 되는 짝은 모두 몇 가지인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '목표 합', visual: { type: 'part-whole', whole: sc.target, a: '?', b: '?' } },
              { label: '수 카드', visual: { type: 'digit-cards', cards: shownCards } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: sc.ans + '가지',
          answerDisplay: sc.ans + '가지',
          hints: [
            '가장 작은 카드부터 하나씩 짝을 찾아보세요.',
            sc.target + '을 가르기 하면 어떤 두 수가 되는지 떠올려 보세요.',
            '가능한 짝은 ' + sc.pairs.join(', ') + '으로 모두 ' + sc.ans + '가지예요.'
          ],
          explanation: '합이 ' + sc.target + '이 되는 서로 다른 두 수 카드의 짝은 (' + sc.pairs.join('), (') + ')로 모두 ' + sc.ans + '가지입니다.',
          parentTip: '빠짐없이 찾으려면 작은 수부터 차례대로 짝이 있는지 확인하는 습관을 길러 주세요.'
        };
      }
    }
  ]);
})(window);
