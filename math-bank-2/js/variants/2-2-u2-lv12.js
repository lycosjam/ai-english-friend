/* =========================================================
   js/variants/2-2-u2-lv12.js · 2학년 2학기 2단원 [곱셈구구] 변형·오개념 Lv.1~2 (8종)
   - 선행 금지: 나눗셈(÷), 두 자리 수 × 한 자리 수 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('2-2-u2', [
    /* ==================== Lv.1 기본변형 (4종) ==================== */
    {
      id: 'u22_2_v1_repr_mul_table_cell',
      lessonIds: ['2-2-u2-l7', '2-2-u2-l8'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const rStart = rng.int(3, 6);
        const cStart = rng.int(4, 6);
        const rows = [rStart, rStart + 1, rStart + 2];
        const cols = [cStart, cStart + 1, cStart + 2, cStart + 3];
        const ri = rng.int(0, 2), ci = rng.int(0, 3);
        const r = rows[ri], c = cols[ci];
        const ans = r * c;
        const choices = H.buildNumChoices(rng, ans, [r + c, r * (c - 1), (r + 1) * c], { min: 1, max: 81 });
        return {
          fp: 'u22_2_v1_mtc_' + r + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l8',
          prompt: '곱셈표의 일부입니다. <b>★</b> 자리에 알맞은 수는 얼마인가요?',
          speechText: '곱셈표에서 별 자리에 알맞은 수는 얼마인가요?',
          visual: { type: 'mul-table-grid', rows: rows, cols: cols, blankCell: { r: ri, c: ci, mark: '★' } },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '★가 있는 가로줄 맨 왼쪽 숫자(' + r + ')와 세로줄 맨 위 숫자(' + c + ')를 찾아보세요.',
            '두 수를 곱하면 ' + r + ' × ' + c + '이에요.',
            r + ' × ' + c + ' = ' + ans + '이에요.'
          ],
          explanation: r + ' × ' + c + ' = ' + ans + '입니다.',
          parentTip: '곱셈표에서 가로줄과 세로줄이 만나는 칸이 두 수의 곱임을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_2_v1_repr_commute_pair',
      lessonIds: ['2-2-u2-l6', '2-2-u2-l8'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(3, 8);
        const bPool = [2, 3, 4, 5, 6, 7, 8, 9].filter(function (x) { return x !== a; });
        const b = rng.pick(bPool);
        const prod = a * b;
        const ans = b + ' × ' + a;
        const choices = H.buildConceptChoices(rng, ans, [
          (a + 1) + ' × ' + b,
          a + ' × ' + (b > 2 ? b - 1 : b + 1),
          a + ' + ' + b
        ], [(a - 1) + ' × ' + b]);
        return {
          fp: 'u22_2_v1_cp_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l8',
          prompt: '<b>' + a + ' × ' + b + '</b>와 곱이 <b>같은</b> 곱셈식은 어느 것인가요?',
          speechText: a + ' 곱하기 ' + b + '와 곱이 같은 곱셈식은 어느 것인가요?',
          visual: { type: 'expr-balance', left: a + ' × ' + b, right: '?', tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '곱셈에서는 곱하는 두 수의 순서를 바꾸어도 곱이 같아요!',
            a + ' × ' + b + ' = ' + prod + '이에요.',
            '두 수의 순서를 바꾼 ' + ans + '도 ' + prod + '이에요.'
          ],
          explanation: a + ' × ' + b + ' = ' + prod + '이고 ' + ans + ' = ' + prod + '으로 서로 같습니다.',
          parentTip: '곱셈의 교환법칙을 알면 8단·9단 계산도 앞 단으로 쉽게 확인할 수 있습니다.'
        };
      }
    },
    {
      id: 'u22_2_v1_misc_zero_one',
      lessonIds: ['2-2-u2-l7'],
      level: 1,
      misconception: true,
      misconceptionCode: 'MUL_ZERO_ONE_ERR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const n = rng.int(3, 9);
        const isZero = rng.bool();
        if (isZero) {
          const choices = H.buildNumChoices(rng, 0, [n, 1, n - 1], { min: 0, max: 12 });
          return {
            fp: 'u22_2_v1_z0_' + n,
            lessonId: (ctx && ctx.lessonId) || '2-2-u2-l7',
            prompt: '빈 접시가 <b>' + n + '개</b> 있습니다. ' + H.withJosa(name, '이/가') + ' <b>0 × ' + n + ' = ' + n + '</b>이라고 틀렸습니다. 접시에 담긴 사과는 모두 몇 개인가요?',
            speechText: '0 곱하기 ' + n + '은 얼마인가요?',
            visual: { type: 'mul-array', groups: n, perGroup: 0, kind: 'apple' },
            inputType: 'choice',
            choices: choices,
            answer: '0',
            answerDisplay: '0개',
            hints: [
              '접시가 ' + n + '개 있어도 모든 접시가 비어 있어요(0개).',
              '0을 아무리 여러 번 더해도 0이에요!',
              '어떤 수와 0을 곱하면 항상 0이에요.'
            ],
            explanation: '빈 접시가 ' + n + '개 있어도 사과는 하나도 없으므로 0 × ' + n + ' = 0입니다.',
            parentTip: '7 + 0 = 7과 헷갈려 7 × 0 = 7로 답하는 대표 오개념을 빈 접시 그림으로 교정해 주세요.'
          };
        }
        const choices = H.buildNumChoices(rng, n, [1, n + 1, 0], { min: 0, max: 12 });
        return {
          fp: 'u22_2_v1_o1_' + n,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l7',
          prompt: H.withJosa(name, '이/가') + ' <b>' + n + ' × 1 = 1</b>이라고 잘못 풀었습니다. ' + n + ' × 1의 바른 값은 얼마인가요?',
          speechText: n + ' 곱하기 1은 얼마인가요?',
          visual: { type: 'mul-array', groups: 1, perGroup: n, kind: 'apple' },
          inputType: 'choice',
          choices: choices,
          answer: String(n),
          answerDisplay: String(n),
          hints: [
            n + ' × 1은 ' + n + '개씩 1묶음을 뜻해요.',
            '접시 1개에 사과가 ' + n + '개 들어 있어요.',
            '어떤 수에 1을 곱하면 그 수 그대로 ' + n + '이에요!'
          ],
          explanation: n + '개씩 1묶음이므로 ' + n + ' × 1 = ' + n + '입니다.',
          parentTip: '어떤 수 × 0 = 0, 어떤 수 × 1 = 자기 자신이라는 두 규칙을 나란히 비교해 주세요.'
        };
      }
    },
    {
      id: 'u22_2_v1_misc_step_diff',
      lessonIds: ['2-2-u2-l3', '2-2-u2-l5', '2-2-u2-l6'],
      level: 1,
      misconception: true,
      misconceptionCode: 'MUL_STEP_DIFF_ERR',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const dan = rng.int(4, 9);
        const k = rng.int(3, 8);
        const choices = H.buildNumChoices(rng, dan, [1, k, k + 1], { min: 1, max: 15 });
        return {
          fp: 'u22_2_v1_sd_' + dan + '_' + k,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l5',
          prompt: H.withJosa(name, '이/가') + ' <b>' + dan + ' × ' + (k + 1) + '</b>은 <b>' + dan + ' × ' + k + '</b>보다 <b>1</b>만큼 더 크다고 말했습니다. 실제로는 얼마만큼 더 클까요?',
          speechText: dan + ' 곱하기 ' + (k + 1) + '은 ' + dan + ' 곱하기 ' + k + '보다 얼마만큼 더 큰가요?',
          visual: { type: 'expr-balance', left: dan + ' × ' + (k + 1), right: dan + ' × ' + k + ' + □', tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: String(dan),
          answerDisplay: String(dan),
          hints: [
            dan + '단 곱셈구구는 곱하는 수가 1 커질 때마다 ' + dan + '씩 커져요!',
            dan + ' × ' + k + ' = ' + (dan * k) + ', ' + dan + ' × ' + (k + 1) + ' = ' + (dan * (k + 1)) + '이에요.',
            '차이는 ' + dan + '만큼이에요.'
          ],
          explanation: dan + '단에서는 곱하는 수가 1 커지면 값이 ' + dan + '만큼 커집니다.',
          parentTip: '6×7과 6×8의 차이를 1로 착각하는 오개념을 "6이 한 묶음 더 늘어난 것"으로 설명해 주세요.'
        };
      }
    },

    /* ==================== Lv.2 유형변형 (4종) ==================== */
    {
      id: 'u22_2_v2_misc_eq_balance',
      lessonIds: ['2-2-u2-l8'],
      level: 2,
      misconception: true,
      misconceptionCode: 'MUL_EQ_BALANCE_ERR',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const pairs = [
          { a: 4, b: 6, c: 3, ans: 8 },
          { a: 6, b: 6, c: 4, ans: 9 },
          { a: 2, b: 9, c: 3, ans: 6 },
          { a: 3, b: 8, c: 4, ans: 6 },
          { a: 4, b: 9, c: 6, ans: 6 },
          { a: 2, b: 6, c: 3, ans: 4 }
        ];
        const sc = rng.pick(pairs);
        const prod = sc.a * sc.b;
        const choices = H.buildNumChoices(rng, sc.ans, [prod, sc.b, sc.a], { min: 1, max: 40 });
        return {
          fp: 'u22_2_v2_eb_' + sc.a + '_' + sc.b + '_' + sc.c,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l8',
          prompt: H.withJosa(name, '이/가') + ' <b>' + sc.a + ' × ' + sc.b + ' = ' + sc.c + ' × □</b>에서 □를 <b>' + prod + '</b>라고 적어 틀렸습니다. 양팔저울이 수평이 되도록 □에 알맞은 수를 고르세요.',
          speechText: sc.a + ' 곱하기 ' + sc.b + '는 ' + sc.c + ' 곱하기 네모와 같습니다. 네모는 얼마인가요?',
          visual: { type: 'expr-balance', left: sc.a + ' × ' + sc.b, right: sc.c + ' × □', tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: String(sc.ans),
          answerDisplay: String(sc.ans),
          hints: [
            '먼저 왼쪽 곱 ' + sc.a + ' × ' + sc.b + ' = ' + prod + '을 구하세요.',
            '오른쪽 ' + sc.c + ' × □도 ' + prod + '이 되어야 해요!',
            sc.c + '단에서 곱이 ' + prod + '이 되는 수는 ' + sc.c + ' × ' + sc.ans + ' = ' + prod + '이므로 □ = ' + sc.ans + '이에요.'
          ],
          explanation: '왼쪽 값이 ' + prod + '이므로 ' + sc.c + ' × □ = ' + prod + '에서 □ = ' + sc.ans + '입니다.',
          parentTip: '왼쪽 계산값(' + prod + ')을 그대로 □에 적는 등호 일방향 오류를 곱셈 저울로 교정해 주세요.'
        };
      }
    },
    {
      id: 'u22_2_v2_misc_interval_tree',
      lessonIds: ['2-2-u2-l9'],
      level: 2,
      misconception: true,
      misconceptionCode: 'INTERVAL_TREE_OFF1',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const trees = rng.int(4, 7);
        const gap = rng.int(3, 8);
        const gaps = trees - 1;
        const ans = gaps * gap;
        const wrongAll = trees * gap;
        const choices = H.buildNumChoices(rng, ans, [wrongAll, trees + gap, ans - gap], { min: 5, max: 70, unit: ' m' });
        return {
          fp: 'u22_2_v2_it_' + trees + '_' + gap,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l9',
          prompt: '길가에 나무 <b>' + trees + '그루</b>가 <b>' + gap + ' m 간격</b>으로 심어져 있습니다. ' + H.withJosa(name, '은/는') + ' 첫 번째 나무부터 마지막 나무까지 거리가 ' + wrongAll + ' m라고 틀렸습니다. 실제 거리는 몇 m인가요?',
          speechText: '나무 ' + trees + '그루가 ' + gap + '미터 간격으로 있을 때 첫 나무부터 마지막 나무까지 거리는 몇 미터인가요?',
          visual: { type: 'interval-line', count: trees, gapLabel: gap + ' m' },
          inputType: 'choice',
          choices: choices,
          answer: ans + ' m',
          answerDisplay: ans + ' m',
          hints: [
            '그림에서 나무 사이의 간격(주황색 곡선)이 모두 몇 개인지 세어 보세요!',
            '나무가 ' + trees + '그루이면 간격은 ' + trees + '개가 아니라 ' + gaps + '개예요.',
            gap + ' × ' + gaps + ' = ' + ans + ' m예요.'
          ],
          explanation: '나무 ' + trees + '그루 사이의 간격은 ' + gaps + '곳이므로 거리는 ' + gap + ' × ' + gaps + ' = ' + ans + ' m입니다.',
          parentTip: '나무 수와 간격 수가 1 차이 난다는 점을 그림의 곡선 개수로 직접 세어 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_2_v2_misc_table_rc_err',
      lessonIds: ['2-2-u2-l8'],
      level: 2,
      misconception: true,
      misconceptionCode: 'MUL_TABLE_RC_SWAP',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const r = rng.int(4, 7);
        const c = rng.int(5, 8);
        const ans = r * c;
        const wrongNeighbor = r * (c - 1);
        const wrongRowShift = (r - 1) * c;
        const choices = H.buildNumChoices(rng, ans, [wrongNeighbor, wrongRowShift, r * (c + 1)], { min: 10, max: 81 });
        return {
          fp: 'u22_2_v2_trc_' + r + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l8',
          prompt: '곱셈표 조각에서 <b>㉠</b>에 알맞은 수를 구하세요. (가로줄과 세로줄의 숫자를 헷갈리지 않게 주의하세요!)',
          speechText: '곱셈표 조각에서 기역에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'mul-table-grid',
            rows: [r - 1, r, r + 1],
            cols: [c - 1, c, c + 1],
            blankCell: { r: 1, c: 1, mark: '㉠' }
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '㉠의 왼쪽 끝 숫자는 ' + r + ', 위쪽 끝 숫자는 ' + c + '이에요.',
            '왼쪽 칸 ' + wrongNeighbor + '에서 ' + r + '만큼 커진 수이기도 해요.',
            r + ' × ' + c + ' = ' + ans + '이에요.'
          ],
          explanation: '가로줄 ' + r + '과 세로줄 ' + c + '가 만나는 칸이므로 ' + r + ' × ' + c + ' = ' + ans + '입니다.',
          parentTip: '행과 열을 손가락으로 따라가 만나는 지점을 짚어 읽는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u22_2_v2_odd_one_out_mul',
      lessonIds: ['2-2-u2-l8'],
      level: 2,
      patternType: 'odd-one-out',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const sets = [
          { target: 24, eqs: ['3 × 8', '4 × 6', '8 × 3'], odd: '4 × 7' },
          { target: 18, eqs: ['2 × 9', '3 × 6', '6 × 3'], odd: '3 × 7' },
          { target: 12, eqs: ['2 × 6', '3 × 4', '4 × 3'], odd: '2 × 7' },
          { target: 36, eqs: ['4 × 9', '6 × 6', '9 × 4'], odd: '5 × 7' }
        ];
        const sc = rng.pick(sets);
        const choices = H.buildConceptChoices(rng, sc.odd, sc.eqs);
        return {
          fp: 'u22_2_v2_ooo_' + sc.target,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l8',
          prompt: '다음 곱셈식 중에서 곱이 <b>나머지 셋과 다른</b> 것은 어느 것인가요?',
          speechText: '다음 곱셈식 중에서 곱이 나머지 셋과 다른 것은 어느 것인가요?',
          visual: { type: 'expr-balance', left: '곱 = ' + sc.target, right: '?', tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: sc.odd,
          answerDisplay: sc.odd,
          hints: [
            '네 식의 곱을 각각 구해 옆에 적어 보세요.',
            '세 식은 모두 곱이 ' + sc.target + '이에요.',
            sc.odd + '만 곱이 달라요!'
          ],
          explanation: sc.eqs.join(', ') + '은 모두 ' + sc.target + '이지만 ' + sc.odd + '만 다릅니다.',
          parentTip: '곱이 12, 18, 24, 36처럼 여러 단에 겹쳐 나오는 수들을 익히면 구구단 감각이 탄탄해집니다.'
        };
      }
    }
  ]);
})(window);
