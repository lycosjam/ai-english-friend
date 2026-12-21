/* =========================================================
   grades/g2/variants/2-2-u2-lv12.js · 2학년 2학기 2단원 [곱셈구구] 변형·오개념 Lv.1~2 (8종)
   - 선행 금지: 나눗셈(÷), 두 자리 수 × 한 자리 수 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  function getDansForLesson(lid) {
    if (lid === '2-2-u2-l1') return [2];
    if (lid === '2-2-u2-l2') return [5];
    if (lid === '2-2-u2-l3') return [3, 6];
    if (lid === '2-2-u2-l4') return [4, 8];
    if (lid === '2-2-u2-l5') return [7];
    if (lid === '2-2-u2-l6') return [9];
    return [2, 3, 4, 5, 6, 7, 8, 9];
  }

  MathBank.helpers.registerVariants('2-2-u2', [
    /* ==================== Lv.1 기본변형 (4종) ==================== */
    {
      id: 'u22_2_v1_repr_commute_pair',
      lessonIds: ['2-2-u2-l8', '2-2-u2-l10'],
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
          prompt: '<b>' + a + ' × ' + b + '</b>' + ko.j(b, '과/와') + ' 곱이 <b>같은</b> 곱셈식은 어느 것인가요?',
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
          explanation: a + ' × ' + b + ' = ' + prod + '이고 ' + ans + ' = ' + ko.w(prod, '으로/로') + ' 서로 같습니다.',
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
            prompt: '빈 접시가 <b>' + n + '개</b> 있습니다. ' + H.withJosa(name, '이/가') + ' <b>0 × ' + n + ' = ' + n + '</b>' + ko.j(n, '이라고/라고') + ' 틀렸습니다. 접시에 담긴 사과는 모두 몇 개인가요?',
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
          visual: { type: 'mul-array', groups: 1, perGroup: n, kind: 'apple' },
          inputType: 'choice',
          choices: choices,
          answer: String(n),
          answerDisplay: String(n),
          hints: [
            n + ' × 1은 ' + n + '개씩 1묶음을 뜻해요.',
            '접시 1개에 사과가 ' + n + '개 들어 있어요.',
            '어떤 수에 1을 곱하면 그 수 그대로 ' + ko.w(n, '이에요/예요') + '!'
          ],
          explanation: n + '개씩 1묶음이므로 ' + n + ' × 1 = ' + n + '입니다.',
          parentTip: '어떤 수 × 0 = 0, 어떤 수 × 1 = 자기 자신이라는 두 규칙을 나란히 비교해 주세요.'
        };
      }
    },
    {
      id: 'u22_2_v1_misc_step_diff',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6'],
      level: 1,
      misconception: true,
      misconceptionCode: 'MUL_STEP_DIFF_ERR',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = (ctx && ctx.lessonId) || '2-2-u2-l5';
        const name = H.pickName(rng);
        const dan = rng.pick(getDansForLesson(lid));
        const k = rng.int(2, 8);
        const wrongSet = [1, k, k + 1].filter(function (x) { return x !== dan; });
        const choices = H.buildNumChoices(rng, dan, wrongSet, { min: 1, max: 15 });
        return {
          fp: 'u22_2_v1_sd_' + dan + '_' + k,
          lessonId: lid,
          prompt: H.withJosa(name, '이/가') + ' <b>' + dan + ' × ' + (k + 1) + '</b>' + ko.j(k + 1, '은/는') + ' <b>' + dan + ' × ' + k + '</b>보다 <b>1</b>만큼 더 크다고 말했습니다. 실제로는 얼마만큼 더 클까요?',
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
    {
      id: 'u22_2_v1_misc_mul_as_add',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6'],
      level: 1,
      misconception: true,
      misconceptionCode: 'MUL_AS_ADD_ERR',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = (ctx && ctx.lessonId) || '2-2-u2-l3';
        const name = H.pickName(rng);
        const per = rng.pick(getDansForLesson(lid));
        const groups = rng.pick([3, 4, 5, 6].filter(function (g) { return per * g !== per + g; }));
        const ans = per * groups;
        const wrongAdd = per + groups;
        const choices = H.buildNumChoices(rng, ans, [wrongAdd, ans - per, ans + per], { min: 4, max: 60, unit: '개' });
        const kind = rng.pick(['apple', 'candy', 'star']);
        return {
          fp: 'u22_2_v1_maa_' + per + '_' + groups + '_' + kind,
          lessonId: lid,
          prompt: H.withJosa(name, '이/가') + ' 그림을 보고 <b>' + per + ' × ' + groups + ' = ' + wrongAdd + '</b>' + ko.j(wrongAdd, '이라고/라고') + ' 잘못 구했습니다. 바른 개수는 모두 몇 개인가요?',
          visual: { type: 'mul-array', groups: groups, perGroup: per, kind: kind },
          inputType: 'choice',
          choices: choices,
          answer: ans + '개',
          answerDisplay: ans + '개',
          hints: [
            per + ' × ' + ko.w(groups, '은/는') + ' ' + per + ' + ' + groups + '가 아니라 ' + ko.w(per, '을/를') + ' ' + groups + '번 더한 것이에요!',
            per + '씩 ' + groups + '묶음을 뛰어 세어 보세요.',
            per + ' × ' + groups + ' = ' + ans + '개예요!'
          ],
          explanation: per + ' × ' + ko.w(groups, '은/는') + ' ' + per + '개씩 ' + groups + '묶음이므로 ' + per + ' + ' + groups + ' = ' + wrongAdd + '이 아니라 ' + ans + '개입니다.',
          parentTip: '곱셈을 덧셈으로 오해해 두 수를 그냥 더하는 실수를 묶음 그림으로 바로잡아 주세요.'
        };
      }
    },

    /* ==================== Lv.2 유형변형 (4종) ==================== */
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
            '㉠의 왼쪽 끝 숫자는 ' + r + ', 위쪽 끝 숫자는 ' + ko.w(c, '이에요/예요') + '.',
            '왼쪽 칸 ' + wrongNeighbor + '에서 ' + r + '만큼 커진 수이기도 해요.',
            r + ' × ' + c + ' = ' + ko.w(ans, '이에요/예요') + '.'
          ],
          explanation: '가로줄 ' + ko.w(r, '과/와') + ' 세로줄 ' + ko.w(c, '이/가') + ' 만나는 칸이므로 ' + r + ' × ' + c + ' = ' + ans + '입니다.',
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
          visual: { type: 'formula-card', html: '<b>4개의 곱셈식</b> 중 곱이 <b>다른 1개</b> 찾기' },
          inputType: 'choice',
          choices: choices,
          answer: sc.odd,
          answerDisplay: sc.odd,
          hints: [
            '네 식의 곱을 각각 구해 옆에 적어 보세요.',
            '세 식은 모두 곱이 ' + ko.w(sc.target, '이에요/예요') + '.',
            sc.odd + '만 곱이 달라요!'
          ],
          explanation: sc.eqs.join(', ') + ko.j(sc.eqs[sc.eqs.length - 1], '은/는') + ' 모두 ' + sc.target + '이지만 ' + sc.odd + '만 다릅니다.',
          parentTip: '곱이 12, 18, 24, 36처럼 여러 단에 겹쳐 나오는 수들을 익히면 구구단 감각이 탄탄해집니다.'
        };
      }
    },
    {
      id: 'u22_2_v2_misc_wrong_friend_79',
      lessonIds: ['2-2-u2-l5', '2-2-u2-l6'],
      level: 2,
      misconception: true,
      misconceptionCode: 'DAN79_CALC_STATEMENT_ERR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const lid = (ctx && ctx.lessonId) || '2-2-u2-l6';
        const dan = lid === '2-2-u2-l5' ? 7 : 9;
        const names = H.pickNames(rng, 4);
        const k = rng.int(4, 8);
        const pool = dan === 7
          ? {
              ok: [
                '7 × ' + k + '은 7 × ' + (k - 1) + '에 7을 더해 구하면 ' + (7 * k) + '이야.',
                '7 × 5 = 35에서 시작해서 7씩 뛰어 세면 7단의 값을 찾을 수 있어.',
                '7단에서 곱하는 수가 1 커질 때마다 값은 7씩 커져.'
              ],
              bad: '7 × ' + k + '은 7 × ' + (k - 1) + '에 1을 더해 구하면 ' + (7 * (k - 1) + 1) + '이야.',
              why: '7단은 1이 아니라 7씩 커지므로 7 × ' + k + ' = ' + (7 * k) + '입니다.'
            }
          : {
              ok: [
                '9 × ' + k + '의 십의 자리 숫자(' + (k - 1) + ')와 일의 자리 숫자(' + (10 - k) + ')를 더하면 9야.',
                '9 × ' + k + '은 9 × ' + (k - 1) + '보다 9만큼 더 커.',
                '9 × 10 = 90에서 9를 1번 빼면 9 × 9 = 81을 구할 수 있어.'
              ],
              bad: '9 × ' + k + '은 9 × ' + (k - 1) + '보다 십의 자리는 1 커지고 일의 자리도 1 커져.',
              why: '9단에서는 십의 자리가 1 커질 때 일의 자리는 1 작아집니다.'
            };
        const badIdx = rng.int(0, 3);
        const ans = names[badIdx];
        const okCopy = pool.ok.slice();
        const clues = names.map(function (nm, idx) {
          return '<b>' + nm + '</b>: “' + (idx === badIdx ? pool.bad : okCopy.pop()) + '”';
        });
        return {
          fp: 'u22_2_v2_wf79_' + dan + '_' + k + '_' + badIdx,
          lessonId: lid,
          prompt: dan + '단 곱셈구구에 대해 나눈 대화입니다. <b>잘못 말한 친구</b>는 누구인가요?',
          visual: { type: 'clue-box', title: dan + '단 이야기', clues: clues },
          inputType: 'choice',
          choices: rng.shuffle(names.slice()),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '네 친구의 말을 하나씩 직접 계산하거나 규칙과 비교해 보세요.',
            H.withJosa(ans, '이/가') + ' 말한 내용에 틀린 부분이 있어요!'
          ],
          explanation: H.withJosa(ans, '은/는') + ' 잘못 말했습니다. ' + pool.why,
          parentTip: '7단·9단 핵심 성질을 말로 설명하고 오류를 가려내는 개념 확인 문항입니다.'
        };
      }
    },
    {
      id: 'u22_2_v2_repr_dan_ones_rule',
      lessonIds: ['2-2-u2-l2', '2-2-u2-l4', '2-2-u2-l6', '2-2-u2-l8'],
      level: 2,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = (ctx && ctx.lessonId) || '2-2-u2-l8';
        const cases = [
          {
            lid: '2-2-u2-l2',
            title: '5단 일의 자리 규칙',
            clues: ['5 × 1 = 5, 5 × 2 = 10, 5 × 3 = 15, 5 × 4 = 20', '5단의 일의 자리 숫자는 항상 <b>5</b>와 <b>□</b>이(가) 번갈아 나타나요.'],
            ans: '0',
            wrongs: ['1', '2', '5'],
            expl: '5단 곱셈구구의 일의 자리 숫자는 5와 0이 번갈아 나타납니다.'
          },
          {
            lid: '2-2-u2-l4',
            title: '4단 일의 자리 규칙',
            clues: ['4 × 1 = 4, 4 × 2 = 8, 4 × 3 = 12, 4 × 4 = 16, 4 × 5 = 20', '4단의 일의 자리 숫자는 4, 8, 2, 6, <b>□</b>이(가) 반복돼요.'],
            ans: '0',
            wrongs: ['4', '5', '9'],
            expl: '4단 곱셈구구의 일의 자리 숫자는 4, 8, 2, 6, 0이 반복됩니다.'
          },
          {
            lid: '2-2-u2-l6',
            title: '9단 자릿수 합 규칙',
            clues: ['9 × 2 = 18 → 1 + 8 = 9', '9 × 6 = 54 → 5 + 4 = 9', '9 × 8 = 72 → 7 + 2 = <b>□</b>'],
            ans: '9',
            wrongs: ['7', '8', '10'],
            expl: '9단 곱셈구구(9~81)의 각 자리 숫자를 더하면 항상 9입니다.'
          },
          {
            lid: '2-2-u2-l8',
            title: '곱셈표 5단 끝자리',
            clues: ['곱셈표에서 5단 가로줄의 수를 차례로 보아요: 5, 10, 15, 20, 25…', '5 × 7의 일의 자리 숫자는 <b>□</b>입니다.'],
            ans: '5',
            wrongs: ['0', '2', '7'],
            expl: '5 × 7 = 35이므로 일의 자리 숫자는 5입니다.'
          }
        ];
        const filtered = cases.filter(function (c) { return c.lid === lid; });
        const sc = rng.pick(filtered.length ? filtered : cases);
        const choices = H.buildConceptChoices(rng, sc.ans, sc.wrongs);
        return {
          fp: 'u22_2_v2_dor_' + sc.title,
          lessonId: lid,
          prompt: '규칙 설명을 읽고 <b>□</b> 안에 알맞은 숫자를 고르세요.',
          visual: { type: 'clue-box', title: sc.title, clues: sc.clues },
          inputType: 'choice',
          choices: choices,
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['설명 속 곱셈구구의 결과를 차례로 적어 보며 끝자리나 자릿수 합을 확인해요.'],
          explanation: sc.expl,
          parentTip: '5단·4단·9단의 일의 자리 및 자릿수 합 규칙을 알면 검산이 빨라집니다.'
        };
      }
    }
  ]);
})(window);
