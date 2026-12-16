/* =========================================================
   grades/g2/variants/2-1-u6-lv12.js · 2학년 1학기 6단원 [곱셈] 변형·오개념 Lv.1~2 (8종)
   - 5차시 체계(l1~l5) lessonIds 정확 동기화
   - 선행 금지: 나눗셈(÷), 구구단 암기 강요 금지 (묶어 세기·덧셈 원리 중심)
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
      id: 'u21_6_v1_repr_array_to_add_mul',
      lessonIds: ['2-1-u6-l1', '2-1-u6-l4'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const it = rng.pick(KINDS);
        const per = rng.int(2, 5);
        const grp = rng.int(3, 5);
        const ans = per + ' × ' + grp;
        const choices = H.buildConceptChoices(rng, ans, [
          grp + ' × ' + per,
          per + ' + ' + grp,
          per + ' × ' + per
        ], [(per + 1) + ' × ' + grp, per + ' × ' + (grp + 1), (per + 2) + ' × ' + grp]);
        return {
          fp: 'u21_6_v1_am_' + it.kind + '_' + per + '_' + grp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l4',
          prompt: it.name + '가 <b>' + per + '개씩 ' + grp + '묶음</b> 놓여 있습니다. 그림을 <b>곱셈식</b>으로 바르게 나타낸 것은 어느 것인가요?',
          speechText: it.name + '가 ' + per + '개씩 ' + grp + '묶음일 때 바른 곱셈식은 어느 것인가요?',
          visual: { type: 'mul-array', groups: grp, perGroup: per, kind: it.kind },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '한 접시에 ' + per + '개씩 모두 ' + grp + '접시가 있어요.',
            per + '씩 ' + grp + '묶음은 ' + per + ' × ' + grp + '으로 나타내요.',
            '바른 곱셈식은 ' + ans + '이에요.'
          ],
          explanation: per + '개씩 ' + grp + '묶음은 곱셈식으로 ' + ans + '으로 나타냅니다.',
          parentTip: '(한 묶음의 수) × (묶음의 수) 순서를 그림과 1:1로 연결해 익히게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_v1_repr_times_word',
      lessonIds: ['2-1-u6-l2', '2-1-u6-l3'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(2, 6);
        const b = rng.int(2, 5);
        const ans = a * b;
        const addStr = Array(b).fill(String(a)).join(' + ');
        const choices = H.buildNumChoices(rng, ans, [a + b, ans + a, Math.max(1, ans - a)], { min: 1, max: 40 });
        return {
          fp: 'u21_6_v1_tw_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l2',
          prompt: '<b>' + a + '의 ' + b + '배</b>는 얼마인가요?',
          speechText: a + '의 ' + b + '배는 얼마인가요?',
          visual: { type: 'expr-balance', left: a + '의 ' + b + '배', right: a + ' × ' + b, tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            a + '의 ' + b + '배는 ' + a + '씩 ' + b + '묶음을 뜻해요.',
            '덧셈식으로 바꾸면 ' + addStr + '이에요.',
            '차례대로 더하면 ' + ans + '이에요.'
          ],
          explanation: a + '의 ' + b + '배는 ' + addStr + ' = ' + ans + '입니다.',
          parentTip: '"몇 배"는 같은 수를 여러 번 더하는 곱셈의 뜻임을 덧셈식과 함께 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_v1_misc_add_to_mul_self',
      lessonIds: ['2-1-u6-l3', '2-1-u6-l4'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l3',
          prompt: H.withJosa(name, '이/가') + ' <b>' + addStr + '</b>를 곱셈식으로 <b>' + wrongSelf + '</b>라고 잘못 썼습니다. 바르게 나타낸 곱셈식은 어느 것인가요?',
          speechText: addStr + '를 곱셈식으로 바르게 나타낸 것은 어느 것인가요?',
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
      lessonIds: ['2-1-u6-l4', '2-1-u6-l5'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l4',
          prompt: H.withJosa(name, '이/가') + ' <b>' + a + ' × ' + b + '</b>를 ' + a + ' + ' + b + ' = <b>' + wrongAdd + '</b>이라고 틀렸습니다. 그림을 보고 바른 값을 구하세요.',
          speechText: a + ' 곱하기 ' + b + '의 바른 값은 얼마인가요?',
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

    /* ==================== Lv.2 유형변형 (4종) ==================== */
    {
      id: 'u21_6_v2_misc_group_order_swap',
      lessonIds: ['2-1-u6-l1', '2-1-u6-l4'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l4',
          prompt: '<b>' + a + '개씩 ' + b + '묶음(' + a + ' × ' + b + ')</b>을 바르게 나타낸 그림은 가와 나 중 어느 것인가요?',
          speechText: a + '개씩 ' + b + '묶음을 바르게 나타낸 그림은 가와 나 중 어느 것인가요?',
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
      lessonIds: ['2-1-u6-l2', '2-1-u6-l3'],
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
        const choices = H.buildNumChoices(rng, ans, [wrongAdd, ans + a, ans - 1], { min: 1, max: 40, unit: '개' });
        return {
          fp: 'u21_6_v2_taa_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l2',
          prompt: H.withJosa(name, '은/는') + ' 구슬을 <b>' + a + '개</b> 가지고 있고, 형은 ' + name + '의 <b>' + b + '배</b>만큼 가지고 있습니다. 형이 가진 구슬은 몇 개인가요? (' + a + ' + ' + b + ' = ' + wrongAdd + '개라고 하면 틀려요!)',
          speechText: a + '개의 ' + b + '배는 몇 개인가요?',
          visual: { type: 'mul-array', groups: b, perGroup: a, kind: 'ball' },
          inputType: 'choice',
          choices: choices,
          answer: ans + '개',
          answerDisplay: ans + '개',
          hints: [
            '"' + b + '배"는 ' + b + '개 더 많다는 뜻이 아니라 ' + a + '개씩 ' + b + '묶음이라는 뜻이에요!',
            a + ' × ' + b + '을 뛰어 세기로 구해 보세요.',
            '형이 가진 구슬은 모두 ' + ans + '개예요.'
          ],
          explanation: a + '의 ' + b + '배는 ' + a + ' × ' + b + ' = ' + ans + '개입니다.',
          parentTip: '"4배"와 "4개 더 많음"의 차이를 정확히 구분하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_v2_misc_unequal_group',
      lessonIds: ['2-1-u6-l1', '2-1-u6-l3'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l3',
          prompt: '다음 덧셈식 중에서 <b>하나의 곱셈식으로 바로 바꿀 수 없는</b> 식은 어느 것인가요?',
          speechText: '다음 덧셈식 중에서 하나의 곱셈식으로 바꿀 수 없는 식은 어느 것인가요?',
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
      id: 'u21_6_v2_skip_count_mul',
      lessonIds: ['2-1-u6-l1', '2-1-u6-l2'],
      level: 2,
      patternType: 'blank-shift',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const step = rng.pick([3, 4, 5]);
        const hops = rng.int(3, 5);
        const ans = step * hops;
        const seq = [];
        for (let i = 1; i <= hops; i++) seq.push({ val: i === hops ? '?' : String(step * i) });
        const choices = H.buildNumChoices(rng, ans, [step + hops, ans - step, ans + step], { min: 1, max: 35 });
        return {
          fp: 'u21_6_v2_scm_' + step + '_' + hops,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l1',
          prompt: step + '씩 ' + hops + '번 뛰어 세기 기차입니다. <b>' + step + ' × ' + hops + '</b>의 값과 같은 빈칸의 수는 얼마인가요?',
          speechText: step + '씩 ' + hops + '번 뛰어 세면 얼마인가요?',
          visual: { type: 'skip-train', items: seq },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            step + '씩 커지는 뛰어 세기 기차예요.',
            '앞 칸 ' + (step * (hops - 1)) + '에서 ' + step + '만큼 더 커지면 돼요.',
            (step * (hops - 1)) + ' + ' + step + ' = ' + ans + '이에요.'
          ],
          explanation: step + '씩 ' + hops + '번 뛰어 세면 ' + ans + '입니다.',
          parentTip: '뛰어 세기 기차로 곱셈의 원리를 자연스럽게 연결해 보세요.'
        };
      }
    }
  ]);
})(window);
