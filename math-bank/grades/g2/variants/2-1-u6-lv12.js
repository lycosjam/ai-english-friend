/* =========================================================
   grades/g2/variants/2-1-u6-lv12.js · 2학년 1학기 6단원 [곱셈] 변형·오개념·PDF전용 Lv.1~2 (11종)
   - 공용 8종(오개념 6종 포함) + PDF전용(paperOnly) 3종 (직접 묶기 · 묶음↔몇 배 선 잇기 · 3배 칸 색칠)
   - 단순 계산 회귀 가짜 오개념 제거 → 틀린 까닭을 직접 진단하는 원인 진단형으로 교체
   - 선행 금지: 나눗셈(÷), 구구단 암기 강요, 0의 곱, 두 자리×한 자리, 동수누가 용어, l1~l4 내 ×·곱셈식 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  const KINDS = [
    { kind: 'apple', name: '사과' },
    { kind: 'star', name: '별' },
    { kind: 'candy', name: '사탕' },
    { kind: 'ball', name: '구슬' }
  ];

  MathBank.helpers.registerVariants('2-1-u6', [
    /* ==================== Lv.1 변형·오개념·PDF전용 (4종) ==================== */
    {
      id: 'u21_6_v1_repr_bundle_to_times',
      lessonIds: ['2-1-u6-l3'],
      level: 1,
      family: 'f_times_val',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const per = rng.int(2, 5);
        const groups = rng.pick([2, 3, 4, 5].filter(function (g) { return g !== per; }));
        const it = rng.pick(KINDS);
        const ans = per + '의 ' + groups + '배';
        return {
          fp: 'u21_6_v1_rbt_' + per + '_' + groups + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l3',
          prompt: '그림은 <b>' + it.name + '</b>' + ko.j(it.name, '을/를') + ' 묶어 놓은 것입니다. 전체 수를 ‘몇의 몇 배’로 바르게 나타낸 것을 고르세요.',
          visual: { type: 'mul-array', groups: groups, perGroup: per, kind: it.kind },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            groups + '의 ' + per + '배',
            per + '의 ' + (groups + 1) + '배',
            (per + 1) + '의 ' + groups + '배'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['한 접시에 담긴 개수(' + per + '개)와 접시 수(' + groups + '묶음)를 따로 세어 보세요.', per + '개씩 ' + groups + '묶음이므로 ‘' + ans + '’예요.'],
          explanation: per + '개씩 ' + groups + '묶음은 ‘' + ans + '’로 나타냅니다.',
          parentTip: '묶음 그림을 보고 (한 묶음의 수)의 (묶음 수)배 순서로 정확히 표현하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_v1_misc_add_to_mul_why',
      lessonIds: ['2-1-u6-l5'],
      level: 1,
      family: 'f_mul_notation',
      misconception: true,
      misconceptionCode: 'ADD_TO_MUL_SELF_WHY',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a = rng.int(3, 6);
        const b = rng.pick([2, 3, 4, 5].filter(function (x) { return x !== a; }));
        const addStr = Array(b).fill(String(a)).join(' + ');
        const wrongSelf = a + ' × ' + a;
        const rightExpr = a + ' × ' + b;
        const ans = '더한 횟수(' + b + '번) 대신 ' + ko.w(a, '을/를') + ' 또 씀';
        return {
          fp: 'u21_6_v1_amw_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          prompt: H.withJosa(name, '이/가') + ' <b>' + addStr + '</b>' + ko.j(a, '을/를') + ' 곱셈식으로 <b>' + wrongSelf + '</b>라고 잘못 썼습니다. 틀린 까닭으로 알맞은 것은?',
          visual: { type: 'expr-balance', left: addStr, right: wrongSelf + ' (×)', tilt: 'left', centerMark: '≠' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '같은 수의 덧셈이 아니라 곱셈식이 안 됨',
            '× 기호 대신 − 기호를 써야 함',
            '앞에 오는 수를 잘못 적음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 식: ' + rightExpr + ')',
          hints: [
            '곱셈식에서는 (더하는 수) × (더한 횟수)로 써야 해요.',
            ko.w(a, '을/를') + ' ' + b + '번 더했으므로 ' + ko.w(rightExpr, '으로/로') + ' 써야 바릅니다.'
          ],
          explanation: ko.w(a, '이/가') + ' ' + b + '번 더해졌으므로 뒤에는 횟수 ' + ko.w(b, '을/를') + ' 써서 ' + ko.w(rightExpr, '으로/로') + ' 나타내야 합니다.',
          parentTip: '4+4+4를 4×4로 착각하는 대표 오개념의 원인을 스스로 짚어 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_p1_draw_bundle_pencils',
      lessonIds: ['2-1-u6-l1'],
      level: 1,
      family: 'f_two_ways_skip',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { rows: 3, cols: 4, per: 3, groups: 4, total: 12 },
          { rows: 3, cols: 5, per: 3, groups: 5, total: 15 },
          { rows: 3, cols: 6, per: 3, groups: 6, total: 18 }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_6_p1_dbp_' + sc.total,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l1',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 묶어 세기',
          prompt: '색연필을 <b>' + sc.per + '자루씩</b> 연필로 동그랗게 묶어 보고, <b>몇 묶음</b>이고 모두 <b>몇 자루</b>인지 써 보세요.',
          visual: { type: 'mul-grid-array', mode: 'grid', rows: sc.rows, cols: sc.cols, kind: 'pencil', groupBy: 'none', title: '색연필 묶어 세기' },
          inputType: 'paper-draw',
          needsAnswerBox: true,
          answerPrefix: '모두:',
          answerUnit: '자루',
          drawGuide: '※ 색연필을 ' + sc.per + '자루씩 묶고 ‘' + sc.per + '자루씩 ( )묶음 = 모두 ( )자루’로 정리해 보세요.',
          answer: String(sc.total),
          answerDisplay: sc.per + '자루씩 ' + sc.groups + '묶음 = 모두 ' + sc.total + '자루',
          hints: ['세로로 ' + sc.per + '자루씩 묶으면 딱 맞아떨어져요.', sc.per + '씩 ' + sc.groups + '번 뛰어 세어 전체 자루 수를 구해요.'],
          explanation: sc.per + '자루씩 묶으면 ' + sc.groups + '묶음이 되어 모두 ' + sc.total + '자루입니다.',
          scoringCriteria: sc.per + '자루씩 ' + sc.groups + '묶음 표시 + 전체 ' + sc.total + '자루 정답 시 인정',
          parentTip: '익힘 79쪽 4번 원형입니다. 아이가 직접 같은 개수씩 묶음선을 그리며 뛰어 세게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_p1_match_bundle_times',
      lessonIds: ['2-1-u6-l3'],
      level: 1,
      family: 'f_times_add',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sets = [
          [
            { left: '2씩 3묶음', right: '2의 3배' },
            { left: '4씩 3묶음', right: '4의 3배' },
            { left: '3씩 5묶음', right: '3의 5배' },
            { left: '5씩 2묶음', right: '5의 2배' }
          ],
          [
            { left: '3 + 3 + 3 + 3', right: '3의 4배' },
            { left: '4 + 4 + 4', right: '4의 3배' },
            { left: '5 + 5 + 5', right: '5의 3배' },
            { left: '2 + 2 + 2 + 2 + 2', right: '2의 5배' }
          ]
        ];
        const picked = rng.pick(sets);
        const leftList = picked.map(function (p) { return p.left; });
        let rightList = rng.shuffle(picked.map(function (p) { return p.right; }));
        if (picked.every(function (p, i) { return rightList[i] === p.right; })) {
          rightList = rightList.slice(1).concat([rightList[0]]);
        }
        const ansText = picked.map(function (p) { return p.left + ' ↔ ' + p.right; }).join(', ');
        return {
          fp: 'u21_6_p1_mbt_' + leftList[0].slice(0, 4),
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l3',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 선 잇기',
          prompt: '관계있는 것끼리 알맞게 <b>선으로 이어 보세요</b>.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 왼쪽 표현과 뜻이 같은 오른쪽 ‘몇의 몇 배’를 연필로 이어 보세요.',
          answer: ansText,
          answerDisplay: ansText,
          hints: ['(한 묶음의 수)씩 (묶음 수)묶음 = (한 묶음의 수)의 (묶음 수)배예요.', '앞 수와 뒤 수가 바뀌지 않도록 주의해 이으세요.'],
          explanation: ansText + '로 연결하면 바릅니다.',
          scoringCriteria: '4쌍을 모두 알맞게 선으로 이었으면 정답',
          parentTip: '익힘 82쪽 3번 원형입니다. 3의 4배와 4의 3배를 헷갈리지 않는지 확인해 주세요.'
        };
      }
    },

    /* ==================== Lv.2 변형·오개념·PDF전용 (7종) ==================== */
    {
      id: 'u21_6_v2_misc_times_as_add_why',
      lessonIds: ['2-1-u6-l3', '2-1-u6-l4'],
      level: 2,
      family: 'f_times_val',
      misconception: true,
      misconceptionCode: 'TIMES_AS_ADD_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a = rng.int(3, 6);
        const b = rng.int(3, 5);
        const rightAns = a * b;
        const wrongAdd = a + b;
        const ans = b + '배를 ‘' + b + '개 더 많음’으로 착각함';
        return {
          fp: 'u21_6_v2_taw_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l3',
          prompt: H.withJosa(name, '이/가') + ' “구슬 ' + a + '개의 <b>' + b + '배</b>는 ' + a + ' + ' + b + ' = <b>' + wrongAdd + '개</b>야”라고 잘못 말했습니다. 틀린 까닭으로 알맞은 것은?',
          visual: { type: 'mul-array', groups: b, perGroup: a, kind: 'ball' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '덧셈 계산 ' + a + ' + ' + ko.w(b, '을/를') + ' 틀렸음',
            a + '에서 ' + ko.w(b, '을/를') + ' 빼야 했음',
            '구슬 그림이 잘못 그려졌음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 답: ' + rightAns + '개)',
          hints: [
            b + '배는 ' + b + '개 더하는 것이 아니라 ' + a + '개씩 ' + b + '묶음을 뜻해요.',
            Array(b).fill(a).join(' + ') + ' = ' + rightAns + '개여야 바릅니다.'
          ],
          explanation: a + '의 ' + b + '배는 ' + a + '개씩 ' + b + '묶음(' + rightAns + '개)인데, ' + b + '개 더 많다고 착각해 ' + a + ' + ' + b + '로 계산했습니다.',
          parentTip: '‘4배’와 ‘4개 더 많음’의 뜻 차이를 묶음 그림으로 분명히 짚어 주세요.'
        };
      }
    },
    {
      id: 'u21_6_v2_misc_ratio_as_diff_why',
      lessonIds: ['2-1-u6-l4'],
      level: 2,
      family: 'f_bar_ratio',
      misconception: true,
      misconceptionCode: 'RATIO_AS_DIFF_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const cases = [[3, 3], [4, 3], [3, 4], [2, 4], [5, 3]];
        const c = rng.pick(cases);
        const base = c[0], mult = c[1], big = base * mult;
        const wrongDiff = big - base;
        const ans = '몇 배가 아니라 길이의 차(' + wrongDiff + ' cm)를 구함';
        return {
          fp: 'u21_6_v2_radw_' + base + '_' + mult,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l4',
          prompt: H.withJosa(name, '이/가') + ' 그림을 보고 “파란 막대는 노란 막대의 <b>' + wrongDiff + '배</b>야”라고 잘못 말했습니다. 틀린 까닭으로 알맞은 것은?',
          visual: {
            type: 'mul-bar-ratio',
            title: '두 막대 길이 비교',
            baseUnits: base,
            showUnitTicks: true,
            bars: [
              { label: '노란 막대', units: base, fill: '#FDE047', stroke: '#CA8A04', text: base + ' cm' },
              { label: '파란 막대', units: big, fill: '#93C5FD', stroke: '#2563EB', text: big + ' cm' }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '두 막대의 길이를 더해 버렸음',
            '파란 막대보다 노란 막대가 더 김',
            '단위 cm를 잘못 읽었음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 답: ' + mult + '배)',
          hints: [
            big + ' − ' + base + ' = ' + wrongDiff + ' cm는 두 막대의 길이 차이예요.',
            '‘몇 배’는 노란 막대(' + base + ' cm)가 몇 번 들어가는지 세어 ' + mult + '배라고 해야 해요.'
          ],
          explanation: big + ' − ' + base + ' = ' + ko.w(wrongDiff, '은/는') + ' 길이의 차이이며, ' + base + ' cm가 ' + mult + '번 들어가므로 바른 답은 ' + mult + '배입니다.',
          parentTip: '익힘 85쪽 4번처럼 ‘몇 배’와 ‘몇 cm 더 길다’의 차이를 확실히 구별하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_v2_misc_unequal_add',
      lessonIds: ['2-1-u6-l5'],
      level: 2,
      family: 'f_unequal_mul',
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
        return {
          fp: 'u21_6_v2_ugm_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          prompt: '다음 덧셈식 중에서 <b>하나의 곱셈식으로 바로 바꿀 수 없는</b> 식은 어느 것인가요?',
          visual: { type: 'clue-box', title: '곱셈식 조건', clues: ['똑같은 수씩 묶여 있어야 하나의 곱셈식으로 나타낼 수 있어요.'] },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, badExpr, [ok1, ok2, ok3]),
          answer: badExpr,
          answerDisplay: badExpr,
          hints: ['보기 중 다른 숫자가 섞여 있는 덧셈식을 찾아요.', badExpr + ko.j(a, '은/는') + ' ' + ko.w(b, '이/가') + ' 섞여 있어 같은 수끼리의 합이 아니에요.'],
          explanation: badExpr + ko.j(a, '은/는') + ' 더하는 수가 모두 같지 않으므로 하나의 곱셈식으로 바로 바꿀 수 없습니다.',
          parentTip: '곱셈의 전제 조건인 ‘같은 수를 여러 번 더하기’를 반례로 확인하는 핵심 문항입니다.'
        };
      }
    },
    {
      id: 'u21_6_v2_misc_mul_as_add_why',
      lessonIds: ['2-1-u6-l5', '2-1-u6-l6'],
      level: 2,
      family: 'f_mul_val',
      misconception: true,
      misconceptionCode: 'MUL_AS_ADD_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const it = rng.pick(KINDS);
        const a = rng.int(3, 6);
        const b = rng.int(3, 5);
        const rightAns = a * b;
        const wrongAdd = a + b;
        const ans = '× 기호를 + 로 착각해 두 수를 더함';
        return {
          fp: 'u21_6_v2_maaw_' + a + '_' + b + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l6',
          prompt: H.withJosa(name, '이/가') + ' <b>' + a + ' × ' + b + ' = ' + wrongAdd + '</b>이라고 잘못 계산했습니다. ' + H.withJosa(name, '이/가') + ' 어떤 실수를 했을까요?',
          visual: { type: 'mul-array', groups: b, perGroup: a, kind: it.kind },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '큰 수에서 작은 수를 빼 버림',
            '한 묶음 개수를 1개 더 세었음',
            '묶음 개수를 1묶음 더 세었음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 답: ' + rightAns + ')',
          hints: [a + ' + ' + b + ' = ' + wrongAdd + '이지만, ' + a + ' × ' + ko.w(b, '은/는') + ' ' + a + '개씩 ' + b + '묶음이에요.', '바른 답은 ' + rightAns + '이에요.'],
          explanation: a + ' × ' + ko.w(b, '을/를') + ' ' + a + ' + ' + b + ' = ' + wrongAdd + '로 계산한 실수입니다. 바르게 계산하면 ' + rightAns + '입니다.',
          parentTip: '× 기호를 처음 배울 때 + 기호와 혼동하는 실수를 그림으로 바로잡아 주세요.'
        };
      }
    },
    {
      id: 'u21_6_v2_misc_group_order_swap',
      lessonIds: ['2-1-u6-l6'],
      level: 2,
      family: 'f_mul_expr',
      misconception: true,
      misconceptionCode: 'MUL_GROUP_ORDER_SWAP',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const it = rng.pick(KINDS);
        const a = rng.int(2, 4);
        const b = a + rng.int(2, 3);
        const ans = '가 (' + a + '개씩 ' + b + '묶음)';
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
          choices: H.buildConceptChoices(rng, ans, [
            '나 (' + b + '개씩 ' + a + '묶음)',
            '가와 나 모두 ' + a + '개씩 ' + b + '묶음',
            '둘 다 아니다'
          ]),
          answer: ans,
          answerDisplay: '가',
          hints: ['가는 한 접시에 ' + a + '개씩 ' + b + '접시, 나는 한 접시에 ' + b + '개씩 ' + a + '접시예요.', a + '개씩 ' + b + '묶음은 가 그림이에요.'],
          explanation: '전체 개수는 같더라도 가 그림이 ' + a + '개씩 ' + b + '묶음(' + a + ' × ' + b + ')을 바르게 나타냅니다.',
          parentTip: '‘3씩 5묶음’과 ‘5씩 3묶음’의 상황 차이를 그림으로 정확히 구분하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_v2_equal_value_mul',
      lessonIds: ['2-1-u6-l5', '2-1-u6-l6'],
      level: 2,
      family: 'f_same_prod',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const cases = [
          { base: '2 × 6', val: 12, ans: '3 × 4', wrongs: ['3 × 5', '4 × 4', '2 × 5'] },
          { base: '3 × 6', val: 18, ans: '2 × 9', wrongs: ['3 × 5', '4 × 5', '6 × 2'] },
          { base: '4 × 3', val: 12, ans: '6 × 2', wrongs: ['4 × 4', '3 × 5', '5 × 2'] },
          { base: '4 × 4', val: 16, ans: '2 × 8', wrongs: ['3 × 5', '4 × 5', '3 × 6'] }
        ];
        const it = rng.pick(cases);
        return {
          fp: 'u21_6_v2_eqv_' + it.base.replace(/\s/g, ''),
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          prompt: '곱셈식 <b>' + it.base + '</b>' + ko.j(it.base, '과/와') + ' 계산 결과가 <b>같은 곱셈식</b>을 고르세요.',
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, it.ans, it.wrongs),
          answer: it.ans,
          answerDisplay: it.ans + ' (= ' + it.val + ')',
          hints: [it.base + '의 값을 먼저 덧셈으로 구하면 ' + it.val + '이에요.', '보기 중 값이 ' + ko.w(it.val, '이/가') + ' 되는 식은 ' + it.ans + '이에요.'],
          explanation: it.base + ' = ' + it.val + '이고 ' + it.ans + ' = ' + it.val + '이므로 계산 결과가 같습니다.',
          parentTip: '곱셈식이 달라도 묶어 센 전체 개수가 같아질 수 있음을 확인해 보세요.'
        };
      }
    },
    {
      id: 'u21_6_p2_color_times_grid',
      lessonIds: ['2-1-u6-l4', '2-1-u6-l7'],
      level: 2,
      family: 'f_bar_ratio',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { ref: 4, mult: 3, tCols: 6, tRows: 3, total: 12 },
          { ref: 3, mult: 4, tCols: 6, tRows: 3, total: 12 },
          { ref: 5, mult: 3, tCols: 5, tRows: 4, total: 15 },
          { ref: 4, mult: 4, tCols: 6, tRows: 3, total: 16 }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_6_p2_ctg_' + sc.ref + '_' + sc.mult,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l4',
          paperOnly: true,
          sourceTag: '교과서 원형 · PDF 배수 색칠',
          prompt: '왼쪽에 색칠된 칸 수(<b>' + sc.ref + '칸</b>)의 <b>' + sc.mult + '배</b>만큼 오른쪽 모눈에 색칠하고, 모두 몇 칸인지 써 보세요.',
          visual: {
            type: 'mul-grid-array',
            mode: 'color-grid',
            refCols: sc.ref,
            refRows: 1,
            refFilled: sc.ref,
            refLabel: '기준 (' + sc.ref + '칸)',
            targetCols: sc.tCols,
            targetRows: sc.tRows,
            targetLabel: sc.mult + '배만큼 색칠하기'
          },
          inputType: 'paper-draw',
          needsAnswerBox: true,
          answerPrefix: '색칠한 칸:',
          answerUnit: '칸',
          drawGuide: '※ ' + sc.ref + '칸씩 ' + sc.mult + '번 색칠하고 전체 칸 수를 답 칸에 적어 보세요.',
          answer: String(sc.total),
          answerDisplay: sc.total + '칸 (' + sc.ref + '의 ' + sc.mult + '배)',
          hints: [sc.ref + '칸씩 ' + sc.mult + '묶음을 색칠해요.', Array(sc.mult).fill(sc.ref).join(' + ') + ' = ' + sc.total + '칸이에요.'],
          explanation: sc.ref + '칸의 ' + sc.mult + '배는 ' + sc.total + '칸이므로 오른쪽 모눈에 ' + sc.total + '칸을 색칠합니다.',
          scoringCriteria: '오른쪽 모눈에 정확히 ' + sc.total + '칸 색칠 + 답 ' + sc.total + '칸 기록 시 정답',
          parentTip: '교과서 153쪽 4번 원형입니다. 모양은 달라도 색칠한 전체 칸 수가 ' + sc.total + '칸이면 모두 정답입니다.'
        };
      }
    }
  ]);
})(window);
