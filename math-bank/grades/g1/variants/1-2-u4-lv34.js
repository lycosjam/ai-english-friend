/* =========================================================
   grades/g1/variants/1-2-u4-lv34.js · 1학년 2학기 4단원 [덧셈과 뺄셈(2)] 변형·오개념 Lv.3~4 (5종)
   - 2022 개정 동아출판 1-2 기준: 받아올림 (몇)+(몇), 여러 가지 덧셈, 받아내림 (십몇)−(몇), 여러 가지 뺄셈
   - 선행 금지: 세로셈, 두 자리 수끼리 받아올림·받아내림, ×·÷ 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('1-2-u4', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u12_4_v3_misc_reverse_orig',
      lessonIds: ['1-2-u4-l7'],
      level: 3,
      misconception: true,
      misconceptionCode: 'REVERSE_WORD_SUB_TRAP',
      patternType: 'reverse-word',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const it = H.pickItem(rng, rng.pick(['fruit', 'snack']));
        const rem = rng.int(6, 9);
        const eaten = rng.int(11 - rem, Math.min(9, rem - 1));
        const orig = rem + eaten;
        const trapSub = Math.abs(rem - eaten);
        const choices = H.buildNumChoices(rng, orig, [trapSub, rem, orig - 1], { min: 1, max: 18, unit: it.unit });
        return {
          fp: 'u12_4_v3_ro_' + rem + '_' + eaten + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l7',
          prompt: H.withJosa(name, '이/가') + ' ' + H.withJosa(it.name, '을/를') + ' <b>' + eaten + it.unit + '</b> 먹고 나니 <b>' + rem + it.unit + '</b>가 남았습니다. 처음에 있던 ' + H.withJosa(it.name, '은/는') + ' 모두 몇 ' + it.unit + '였을까요?',
          speechText: H.withJosa(name, '이/가') + ' ' + H.withJosa(it.name, '을/를') + ' ' + eaten + it.unit + ' 먹고 나니 ' + rem + it.unit + '가 남았습니다. 처음에 몇 ' + it.unit + '였을까요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: '처음 개수', value: orig, text: '□' + it.unit, blank: true },
              { label: '남은 개수', value: rem, text: rem + it.unit }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: '먹은 개수 ' + eaten + it.unit }
          },
          inputType: 'choice',
          choices: choices,
          answer: orig + it.unit,
          answerDisplay: orig + it.unit,
          hints: [
            '"먹고 남은"이라는 말만 보고 빼면 안 돼요! 처음 개수는 남은 것보다 더 많아요.',
            '남은 ' + rem + it.unit + '와 먹은 ' + eaten + it.unit + '를 합쳐야 처음 개수가 돼요.',
            rem + ' + ' + eaten + ' = ' + orig + it.unit + '예요.'
          ],
          explanation: '처음 개수는 남은 개수와 먹은 개수를 합한 것이므로 ' + rem + ' + ' + eaten + ' = ' + orig + it.unit + '입니다.',
          parentTip: '"먹고 남았다"는 단어만 보고 뺄셈(' + rem + ' − ' + eaten + ')하는 대표 오개념입니다. 처음 개수가 가장 크다는 점을 그림으로 짚어 주세요.'
        };
      }
    },
    {
      id: 'u12_4_v3_trap_extra_three',
      lessonIds: ['1-2-u4-l2', '1-2-u4-l7'],
      level: 3,
      patternType: 'extra-info',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const picked = rng.shuffle(H.ITEMS.filter(function (x) { return x.unit === '개'; })).slice(0, 3);
        const a = rng.int(6, 9);
        const b = rng.int(11 - a, 9);
        const trap = rng.int(2, 5);
        const ans = a + b;
        const choices = H.buildNumChoices(rng, ans, [a + trap, b + trap, ans - 1], { min: 10, max: 18, unit: '개' });
        return {
          fp: 'u12_4_v3_et_' + picked[0].kind + '_' + a + '_' + b + '_' + trap,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l7',
          prompt: '상자에 ' + picked[0].name + ' <b>' + a + '개</b>, ' + picked[1].name + ' <b>' + trap + '개</b>, ' + picked[2].name + ' <b>' + b + '개</b>가 들어 있습니다. <b>' + picked[0].name + '와 ' + picked[2].name + '</b>는 모두 몇 개일까요?',
          speechText: '상자에 ' + picked[0].name + ' ' + a + '개, ' + picked[1].name + ' ' + trap + '개, ' + picked[2].name + ' ' + b + '개가 있습니다. ' + picked[0].name + '와 ' + picked[2].name + '는 모두 몇 개일까요?',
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
            '질문에서 묻는 두 가지 물건만 골라 보세요.',
            picked[1].name + ' ' + trap + '개는 계산에 넣지 않아요.',
            a + ' + ' + b + ' = ' + ans + '개예요.'
          ],
          explanation: picked[0].name + ' ' + a + '개와 ' + picked[2].name + ' ' + b + '개만 더하면 ' + a + ' + ' + b + ' = ' + ans + '개입니다.',
          parentTip: '필요 없는 숫자(' + trap + ')를 걸러 내고 알맞은 두 수만 10을 만들어 더하는 연습을 해 보세요.'
        };
      }
    },
    {
      id: 'u12_4_v3_compare_bar_sub',
      lessonIds: ['1-2-u4-l4', '1-2-u4-l7'],
      level: 3,
      patternType: 'reverse-word',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 2);
        const it = H.pickItem(rng, rng.pick(['sticker', 'toy', 'snack']));
        const o = rng.int(1, 6);
        const d = rng.int(o + 1, 9);
        const a = 10 + o;
        const ans = a - d;
        const choices = H.buildNumChoices(rng, ans, [10 + (d - o), 10 - d, ans + 1], { min: 1, max: 18, unit: it.unit });
        return {
          fp: 'u12_4_v3_cbs_' + a + '_' + d + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l7',
          prompt: H.withJosa(names[0], '은/는') + ' ' + H.withJosa(it.name, '을/를') + ' <b>' + a + it.unit + '</b> 가지고 있습니다. ' + H.withJosa(names[0], '은/는') + ' ' + names[1] + '보다 <b>' + d + it.unit + ' 더 많이</b> 가지고 있습니다. ' + H.withJosa(names[1], '은/는') + ' 몇 ' + it.unit + ' 가지고 있을까요?',
          speechText: H.withJosa(names[0], '은/는') + ' ' + H.withJosa(it.name, '을/를') + ' ' + a + it.unit + ' 가지고 있고, ' + names[1] + '보다 ' + d + it.unit + ' 더 많습니다. ' + H.withJosa(names[1], '은/는') + ' 몇 ' + it.unit + ' 가지고 있을까요?',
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
            names[1] + '의 띠가 더 짧으므로 ' + a + '에서 ' + d + '를 빼야 해요.',
            a + '를 10과 ' + o + '로 갈라 10 − ' + d + ' = ' + (10 - d) + '을 먼저 구해요.',
            (10 - d) + ' + ' + o + ' = ' + ans + it.unit + '이에요.'
          ],
          explanation: names[1] + '는 ' + names[0] + '보다 ' + d + it.unit + ' 적으므로 ' + a + ' − ' + d + ' = ' + ans + it.unit + '입니다.',
          parentTip: '역문장제와 받아내림 뺄셈이 결합된 유형입니다. 비교 띠 그림으로 뺄셈임을 먼저 확인하게 해 주세요.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u12_4_v4_balance_chain',
      lessonIds: ['1-2-u4-l3', '1-2-u4-l7'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const star = rng.int(6, 9);
        const dbl = star + star;
        const tri = rng.int(Math.max(3, 11 - star), 9);
        const sum2 = star + tri;
        const choices = H.buildNumChoices(rng, tri, [star, Math.abs(tri - 1), Math.min(9, tri + 1)], { min: 1, max: 9 });
        return {
          fp: 'u12_4_v4_bc_' + star + '_' + tri,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l7',
          prompt: '두 양팔저울이 모두 수평을 이루고 있습니다. 같은 모양은 같은 수를 나타낼 때, <b>▲</b>에 알맞은 수는 얼마인가요?',
          speechText: '별 더하기 별은 ' + dbl + '이고, 별 더하기 세모는 ' + sum2 + '일 때 세모는 얼마인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '저울 ①', visual: { type: 'expr-balance', left: '★ + ★', right: String(dbl), tilt: 'even', centerMark: '=' } },
              { label: '저울 ②', visual: { type: 'expr-balance', left: '★ + ▲', right: String(sum2), tilt: 'even', centerMark: '=' } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(tri),
          answerDisplay: String(tri),
          hints: [
            '저울 ①에서 같은 수 두 개를 더해 ' + dbl + '이 되는 수 ★를 찾으세요.',
            star + ' + ' + star + ' = ' + dbl + '이므로 ★ = ' + star + '이에요.',
            '저울 ②에서 ' + star + ' + ▲ = ' + sum2 + '이므로 ▲ = ' + sum2 + ' − ' + star + ' = ' + tri + '이에요.'
          ],
          explanation: '저울 ①에서 ★ = ' + star + '이고, 저울 ②에서 ' + star + ' + ▲ = ' + sum2 + '이므로 ▲ = ' + sum2 + ' − ' + star + ' = ' + tri + '입니다.',
          parentTip: '같은 수 두 개 더하기(6+6=12, 7+7=14, 8+8=16, 9+9=18)를 알면 심화 추론이 아주 쉬워집니다.'
        };
      }
    },
    {
      id: 'u12_4_v4_card_carry_pairs',
      lessonIds: ['1-2-u4-l2', '1-2-u4-l3', '1-2-u4-l7'],
      level: 4,
      patternType: 'case-count',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const scenarios = [
          { target: 12, cards: [3, 4, 5, 7, 8, 9], pairs: ['3과 9', '4와 8', '5와 7'], ans: 3 },
          { target: 13, cards: [4, 5, 6, 7, 8, 9], pairs: ['4와 9', '5와 8', '6과 7'], ans: 3 },
          { target: 14, cards: [5, 6, 7, 8, 9], pairs: ['5와 9', '6과 8'], ans: 2 },
          { target: 15, cards: [6, 7, 8, 9], pairs: ['6과 9', '7과 8'], ans: 2 },
          { target: 11, cards: [2, 3, 4, 7, 8, 9], pairs: ['2와 9', '3과 8', '4와 7'], ans: 3 }
        ];
        const sc = rng.pick(scenarios);
        const shown = rng.shuffle(sc.cards.slice());
        const choices = H.buildNumChoices(rng, sc.ans, [sc.ans + 1, sc.ans - 1, sc.ans + 2], { min: 1, max: 6, unit: '가지' });
        return {
          fp: 'u12_4_v4_ccp_' + sc.target + '_' + sc.cards.join(''),
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l7',
          prompt: '수 카드 중에서 <b>서로 다른 2장</b>을 골라 더했을 때 합이 <b>' + sc.target + '</b>이 되는 짝은 모두 몇 가지인가요? (순서가 바뀐 것은 같은 짝으로 봅니다.)',
          speechText: '수 카드 중에서 서로 다른 2장을 골라 더했을 때 합이 ' + sc.target + '이 되는 짝은 모두 몇 가지인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '목표 합', visual: { type: 'part-whole', whole: sc.target, a: '?', b: '?' } },
              { label: '수 카드', visual: { type: 'digit-cards', cards: shown } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: sc.ans + '가지',
          answerDisplay: sc.ans + '가지',
          hints: [
            '가장 작은 카드부터 하나씩 짝이 있는지 찾아보세요.',
            '합이 ' + sc.target + '이 되려면 큰 카드와 작은 카드를 짝지어야 해요.',
            '가능한 짝은 ' + sc.pairs.join(', ') + '으로 모두 ' + sc.ans + '가지예요.'
          ],
          explanation: '합이 ' + sc.target + '이 되는 짝은 (' + sc.pairs.join('), (') + ')로 모두 ' + sc.ans + '가지입니다.',
          parentTip: '작은 수부터 차례대로 짝을 찾고 이미 쓴 카드는 지워 나가면 중복 없이 셀 수 있습니다.'
        };
      }
    }
  ]);
})(window);
