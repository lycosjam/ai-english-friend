/* =========================================================
   grades/g2/variants/2-1-u6-lv12.js · 2학년 1학기 6단원 [곱셈] 변형·오개념 Lv.1~2 (8종)
   - 7차시 체계(l1~l7) lessonIds 정확 동기화
   - 선행 금지: 나눗셈(÷), 구구단 암기 강요, 0의 곱, 두 자리×한 자리 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  const KINDS = [
    { kind: 'apple', name: '사과' },
    { kind: 'star', name: '별' },
    { kind: 'candy', name: '사탕' },
    { kind: 'ball', name: '구슬' }
  ];

  MathBank.helpers.registerVariants('2-1-u6', [
    /* ==================== Lv.1 기본변형 (4종) ==================== */
    {
      id: 'u21_6_v1_misc_add_to_mul_self',
      lessonIds: ['2-1-u6-l5', '2-1-u6-l6'],
      level: 1,
      misconception: true,
      misconceptionCode: 'ADD_TO_MUL_SELF_ERROR',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a = rng.int(3, 6);
        const bPool = [2, 3, 4, 5].filter(function (x) { return x !== a; });
        const b = rng.pick(bPool);
        const addStr = Array(b).fill(String(a)).join(' + ');
        const ans = a + ' × ' + b;
        const wrongSelf = a + ' × ' + a;
        const wrongChain = Array(b).fill(String(a)).join(' × ');
        const choices = H.buildConceptChoices(rng, ans, [wrongSelf, wrongChain, (a + 1) + ' × ' + b], [a + ' + ' + b, b + ' × ' + b]);
        return {
          fp: 'u21_6_v1_ams_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          prompt: H.withJosa(name, '이/가') + ' <b>' + addStr + '</b>를 곱셈식으로 <b>' + wrongSelf + '</b>라고 잘못 썼습니다. 바르게 나타낸 곱셈식은 어느 것인가요?',
          visual: { type: 'expr-balance', left: addStr, right: '□ × △', tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '더하는 수 ' + a + '가 모두 몇 번 더해졌는지 세어 보세요.',
            a + '가 ' + b + '번 더해졌어요.',
            '따라서 ' + a + ' × ' + b + '으로 써야 해요!'
          ],
          explanation: a + '를 ' + b + '번 더한 식이므로 곱셈식은 ' + ans + '입니다.',
          parentTip: '4+4+4를 4×4로 착각하는 대표 오개념입니다. "어떤 수를 몇 번 더했는가"를 짚어 주세요.'
        };
      }
    },
    {
      id: 'u21_6_v1_misc_mul_as_add',
      lessonIds: ['2-1-u6-l6', '2-1-u6-l7'],
      level: 1,
      misconception: true,
      misconceptionCode: 'MUL_AS_ADD_ERROR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const it = rng.pick(KINDS);
        const a = rng.int(3, 6);
        const b = rng.int(3, 5);
        const ans = a * b;
        const wrongAdd = a + b;
        const choices = H.buildNumChoices(rng, ans, [wrongAdd, ans + a, ans - a], { min: 1, max: 40 });
        return {
          fp: 'u21_6_v1_maa_' + a + '_' + b + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l6',
          prompt: H.withJosa(name, '이/가') + ' <b>' + a + ' × ' + b + '</b>를 ' + a + ' + ' + b + ' = <b>' + wrongAdd + '</b>이라고 틀렸습니다. 그림을 보고 바른 값을 구하세요.',
          visual: { type: 'mul-array', groups: b, perGroup: a, kind: it.kind },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '× 기호는 더하기(+)가 아니라 묶어 세기(곱하기)예요!',
            a + '개씩 ' + b + '묶음을 뛰어 세어 보세요.',
            '모두 ' + ans + '개예요.'
          ],
          explanation: a + ' × ' + b + '는 ' + a + '씩 ' + b + '묶음이므로 ' + ans + '입니다.',
          parentTip: '×와 + 기호를 혼동해 ' + a + ' + ' + b + ' = ' + wrongAdd + '로 계산하는 실수를 그림으로 교정해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_v1_repr_bundle_to_times',
      lessonIds: ['2-1-u6-l3'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const per = rng.int(2, 5);
        const groups = rng.pick([2, 3, 4, 5].filter(function (g) { return g !== per; }));
        const it = rng.pick(KINDS);
        const ans = per + '의 ' + groups + '배';
        const choices = H.buildConceptChoices(rng, ans, [
          groups + '의 ' + per + '배',
          per + '의 ' + (groups + 1) + '배',
          (per + 1) + '의 ' + groups + '배'
        ]);
        return {
          fp: 'u21_6_v1_rbt_' + per + '_' + groups + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l3',
          prompt: '그림은 <b>' + it.name + '</b>을 묶어 놓은 것입니다. 전체 수를 ‘몇의 몇 배’로 바르게 나타낸 것을 고르세요.',
          visual: { type: 'mul-array', groups: groups, perGroup: per, kind: it.kind },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '한 접시에 담긴 개수와 접시의 수를 따로 세어 보세요.',
            per + '개씩 ' + groups + '묶음이므로 ‘' + ans + '’예요!'
          ],
          explanation: per + '개씩 ' + groups + '묶음은 ‘' + ans + '’로 나타냅니다.',
          parentTip: '묶음 그림을 보고 (한 묶음 수)의 (묶음 수)배로 바꾸어 말하는 연습을 해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_v1_repr_two_bundle_same',
      lessonIds: ['2-1-u6-l2'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const cases = [
          [12, 3, 4],
          [12, 2, 6],
          [15, 3, 5],
          [18, 3, 6],
          [20, 4, 5]
        ];
        const c = rng.pick(cases);
        const total = c[0];
        const swap = rng.int(0, 1) === 1;
        const a1 = swap ? c[2] : c[1];
        const b1 = swap ? c[1] : c[2];
        return {
          fp: 'u21_6_v1_rtbs_' + total + '_' + a1 + '_' + b1,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l2',
          prompt: '달걀 <b>' + total + '개</b>를 서로 다른 두 가지 방법으로 묶어 세었습니다. <b>□</b> 안에 알맞은 수를 써넣으세요.',
          visual: {
            type: 'clue-box',
            title: '달걀 ' + total + '개 묶어 세기',
            clues: [
              '방법 1: <b>' + a1 + '개씩 ' + b1 + '줄</b>',
              '방법 2: <b>' + b1 + '개씩 □줄</b>'
            ]
          },
          inputType: 'keypad',
          answerUnit: '줄',
          answer: String(a1),
          answerDisplay: a1 + '줄',
          hints: [
            b1 + '개씩 몇 줄로 놓으면 ' + total + '개가 되는지 뛰어 세어 보세요.',
            Array(a1).fill(b1).join(' + ') + ' = ' + total + '이므로 ' + a1 + '줄이에요!'
          ],
          explanation: total + '개는 ' + a1 + '개씩 ' + b1 + '줄로도, ' + b1 + '개씩 ' + a1 + '줄로도 묶을 수 있으므로 □ = ' + a1 + '입니다.',
          parentTip: '전체 수는 변하지 않고 가로·세로 방향에 따라 묶는 방법만 달라짐을 확인해 주세요.'
        };
      }
    },

    /* ==================== Lv.2 유형변형 (4종) ==================== */
    {
      id: 'u21_6_v2_misc_group_order_swap',
      lessonIds: ['2-1-u6-l5', '2-1-u6-l6'],
      level: 2,
      misconception: true,
      misconceptionCode: 'MUL_GROUP_ORDER_SWAP',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const it = rng.pick(KINDS);
        const a = rng.int(2, 4);
        const b = a + rng.int(2, 3);
        const choices = H.buildConceptChoices(
          rng,
          '가 (' + a + '개씩 ' + b + '묶음)',
          ['나 (' + b + '개씩 ' + a + '묶음)', '가와 나 모두 ' + a + '개씩 ' + b + '묶음', '둘 다 아니다']
        );
        return {
          fp: 'u21_6_v2_gos_' + a + '_' + b + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l6',
          prompt: '<b>' + a + '개씩 ' + b + '묶음(' + a + ' × ' + b + ')</b>을 바르게 나타낸 그림은 가와 나 중 어느 것인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            fullWidth: true,
            items: [
              { label: '가', visual: { type: 'mul-array', groups: b, perGroup: a, kind: it.kind } },
              { label: '나', visual: { type: 'mul-array', groups: a, perGroup: b, kind: it.kind } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: '가 (' + a + '개씩 ' + b + '묶음)',
          answerDisplay: '가',
          hints: [
            '한 접시에 들어 있는 개수와 접시의 수를 따로 세어 보세요.',
            '가는 한 접시에 ' + a + '개씩 ' + b + '접시, 나는 한 접시에 ' + b + '개씩 ' + a + '접시예요.',
            a + '개씩 ' + b + '묶음은 가 그림이에요.'
          ],
          explanation: '가 그림이 ' + a + '개씩 ' + b + '묶음(' + a + ' × ' + b + ')을 정확히 나타냅니다.',
          parentTip: '전체 개수는 같더라도 "3씩 5묶음"과 "5씩 3묶음"의 상황 차이를 그림으로 구분하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_v2_misc_times_as_add',
      lessonIds: ['2-1-u6-l3', '2-1-u6-l4'],
      level: 2,
      misconception: true,
      misconceptionCode: 'TIMES_AS_ADD_ERROR',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a = rng.int(3, 6);
        const b = rng.int(3, 5);
        const ans = a * b;
        const wrongAdd = a + b;
        const addExpr = Array(b).fill(String(a)).join(' + ');
        const choices = H.buildNumChoices(rng, ans, [wrongAdd, ans + a, ans - 1], { min: 1, max: 40, unit: '개' });
        return {
          fp: 'u21_6_v2_taa_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l3',
          prompt: H.withJosa(name, '은/는') + ' 구슬을 <b>' + a + '개</b> 가지고 있고, 형은 ' + name + '의 <b>' + b + '배</b>만큼 가지고 있습니다. 형이 가진 구슬은 몇 개인가요? (' + a + ' + ' + b + ' = ' + wrongAdd + '개라고 하면 틀려요!)',
          visual: { type: 'mul-array', groups: b, perGroup: a, kind: 'ball' },
          inputType: 'choice',
          choices: choices,
          answer: ans + '개',
          answerDisplay: ans + '개',
          hints: [
            '"' + b + '배"는 ' + b + '개 더 많다는 뜻이 아니라 ' + a + '개씩 ' + b + '묶음이라는 뜻이에요!',
            addExpr + '을 뛰어 세기로 구해 보세요.',
            '형이 가진 구슬은 모두 ' + ans + '개예요.'
          ],
          explanation: a + '의 ' + b + '배는 ' + addExpr + ' = ' + ans + '개입니다.',
          parentTip: '"4배"와 "4개 더 많음"의 차이를 정확히 구분하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_v2_misc_unequal_group',
      lessonIds: ['2-1-u6-l5'],
      level: 2,
      misconception: true,
      misconceptionCode: 'UNEQUAL_GROUP_MUL',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(3, 5);
        const b = a + 1;
        const badExpr = a + ' + ' + b + ' + ' + a;
        const ok1 = a + ' + ' + a + ' + ' + a;
        const ok2 = b + ' + ' + b + ' + ' + b + ' + ' + b;
        const ok3 = '2 + 2 + 2 + 2 + 2';
        const choices = H.buildConceptChoices(rng, badExpr, [ok1, ok2, ok3]);
        return {
          fp: 'u21_6_v2_ugm_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          prompt: '다음 덧셈식 중에서 <b>하나의 곱셈식으로 바로 바꿀 수 없는</b> 식은 어느 것인가요?',
          visual: { type: 'clue-box', title: '곱셈식이 되려면?', clues: ['같은 수씩 똑같이 묶여 있어야 하나의 곱셈식으로 나타낼 수 있어요!'] },
          inputType: 'choice',
          choices: choices,
          answer: badExpr,
          answerDisplay: badExpr,
          hints: [
            '곱셈식은 똑같은 수를 여러 번 더할 때만 쓸 수 있어요.',
            '보기 중에서 다른 숫자가 섞여 있는 덧셈식을 찾아보세요.',
            badExpr + '은 ' + b + '가 섞여 있어 같은 수끼리의 합이 아니에요!'
          ],
          explanation: badExpr + '은 더하는 수가 모두 같지 않으므로 하나의 곱셈식으로 바꿀 수 없습니다.',
          parentTip: '묶음의 개수가 서로 다를 때는 곱셈으로 바로 쓸 수 없다는 원리를 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_v2_misc_ratio_as_diff',
      lessonIds: ['2-1-u6-l4'],
      level: 2,
      misconception: true,
      misconceptionCode: 'RATIO_AS_DIFF_ERROR',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const cases = [[5, 3], [4, 3], [3, 4], [4, 4], [5, 4], [3, 3], [2, 4]];
        const c = rng.pick(cases);
        const base = c[0];
        const mult = c[1];
        const big = base * mult;
        const wrongDiff = big - base;
        const ans = mult + '배';
        const choices = H.buildNumChoices(rng, mult, [wrongDiff, mult + 1, mult - 1], { min: 1, max: 30, unit: '배' });
        return {
          fp: 'u21_6_v2_rad_' + base + '_' + mult,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l4',
          prompt: H.withJosa(name, '이/가') + ' 빨간 막대가 파란 막대의 <b>' + wrongDiff + '배</b>라고 잘못 말했습니다. 바르게 구한 것은 몇 배인가요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: '파란 막대', value: base, text: base + ' cm' },
              { label: '빨간 막대', value: big, text: big + ' cm' }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            wrongDiff + ' cm는 두 막대 길이의 차이이지 몇 배가 아니에요!',
            base + ' cm를 몇 번 더하면 ' + big + ' cm가 되는지 세어 보세요.'
          ],
          explanation: big + ' − ' + base + ' = ' + wrongDiff + '은 길이의 차이입니다. ' + Array(mult).fill(base).join(' + ') + ' = ' + big + '이므로 ' + mult + '배입니다.',
          parentTip: '‘몇 배’와 ‘몇 cm 더 길다(차이)’를 혼동하지 않도록 기준 막대를 몇 번 이어 붙일 수 있는지 짚어 주세요.'
        };
      }
    }
  ]);
})(window);
