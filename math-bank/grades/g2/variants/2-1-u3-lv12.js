/* =========================================================
   grades/g2/variants/2-1-u3-lv12.js · 2학년 1학기 3단원 [덧셈과 뺄셈] 변형·오개념·PDF전용 Lv.1~2 (12종)
   - 공용 8종 + PDF전용(paperOnly) 4종 (합 같은 식 선 잇기 · 덧셈/뺄셈 세로셈 고치기 · □ 같은 식 선 잇기)
   - 단순 계산 회귀 가짜 오개념 제거 → 세로셈 그림만 보고 틀린 원인을 직접 찾는 진짜 진단형으로 교체
   - 선행 금지: 세 자리±세 자리, 100−두 자리, 음수 결과, 곱셈·나눗셈 기호 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  MathBank.helpers.registerVariants('2-1-u3', [
    /* ==================== Lv.1 변형·오개념·PDF전용 (4종) ==================== */
    {
      id: 'u21_3_v1_misc_align_diag',
      lessonIds: ['2-1-u3-l1', '2-1-u3-l4'],
      level: 1,
      family: 'f_misc_align',
      misconception: true,
      misconceptionCode: 'ALIGN_LEFT_ERROR',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const isAdd = lid === '2-1-u3-l1' ? true : (lid === '2-1-u3-l4' ? false : rng.bool());
        const name = H.pickName(rng);
        let a, b, wrongRes, rightRes, op;
        if (isAdd) {
          const a10 = rng.int(2, 4);
          const a1 = rng.int(5, 9);
          b = rng.int(10 - a1, 5);
          a = a10 * 10 + a1;
          wrongRes = (a10 + b) * 10 + a1;
          rightRes = a + b;
          op = '+';
        } else {
          const a10 = rng.int(6, 9);
          const a1 = rng.int(1, 4);
          b = rng.int(a1 + 1, Math.min(8, a10 - 1));
          a = a10 * 10 + a1;
          wrongRes = (a10 - b) * 10 + a1;
          rightRes = a - b;
          op = '−';
        }
        const ans = '한 자리 수를 십의 자리에 맞춤';
        return {
          fp: 'u21_3_v1_mad_' + (isAdd ? 'a' : 's') + '_' + a + '_' + b,
          lessonId: lid || (isAdd ? '2-1-u3-l1' : '2-1-u3-l4'),
          prompt: H.withJosa(name, '이/가') + ' 세로셈을 잘못 계산했습니다. <b>틀린 까닭</b>으로 알맞은 것을 고르세요.',
          visual: {
            type: 'calc-error-fix',
            mode: 'diag',
            op: op,
            a: String(a),
            b: String(b),
            wrongResult: String(wrongRes),
            alignError: 'left',
            wrongTitle: name + '의 풀이'
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '덧셈과 뺄셈 기호를 바꿈',
            '십의 자리 계산을 반대로 함',
            '자리를 바르게 맞추어 틀리지 않음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 답: ' + rightRes + ')',
          hints: [
            ko.w(b, '은/는') + ' 한 자리 수이므로 일의 자리 아래에 써야 해요.',
            '그림에서는 ' + ko.w(b, '을/를') + ' 십의 자리 아래에 잘못 맞추어 썼어요.'
          ],
          explanation: '한 자리 수 ' + ko.w(b, '은/는') + ' 일의 자리 아래에 맞추어 계산해야 합니다. 바르게 계산하면 ' + a + ' ' + op + ' ' + b + ' = ' + rightRes + '입니다.',
          parentTip: '세로셈에서 자릿수가 다를 때 오른쪽(일의 자리)부터 줄을 맞추어야 함을 스스로 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_v1_misc_carry_diag',
      lessonIds: ['2-1-u3-l2', '2-1-u3-l3'],
      level: 1,
      family: 'f_misc_carry',
      misconception: true,
      misconceptionCode: 'ADD_CARRY_OMIT_DIAG',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const drop100 = lid === '2-1-u3-l2' ? false : (lid === '2-1-u3-l3' ? rng.bool() : rng.bool());
        const name = H.pickName(rng);
        let a, b, rightRes, wrongRes, ans;
        if (drop100) {
          const a10 = rng.int(5, 8);
          const b10 = rng.int(5, 8);
          const a1 = rng.int(4, 9);
          const b1 = rng.int(10 - a1, 9);
          a = a10 * 10 + a1;
          b = b10 * 10 + b1;
          rightRes = a + b;
          wrongRes = rightRes - 100;
          ans = '백의 자리 올림 1을 빠뜨림';
        } else {
          const isOver100 = lid === '2-1-u3-l3';
          const a10 = isOver100 ? rng.int(6, 9) : rng.int(2, 4);
          const b10 = isOver100 ? rng.int(Math.max(4, 10 - a10), 7) : rng.int(1, 3);
          const a1 = rng.int(4, 9);
          const b1 = rng.int(10 - a1, 9);
          a = a10 * 10 + a1;
          b = b10 * 10 + b1;
          rightRes = a + b;
          wrongRes = rightRes - 10;
          ans = '일의 자리 올림 1을 안 더함';
        }
        const altErr = lid === '2-1-u3-l2'
          ? '일의 자리 합을 잘못 계산함'
          : (drop100 ? '일의 자리 올림 1을 안 더함' : '백의 자리 올림 1을 빠뜨림');
        return {
          fp: 'u21_3_v1_mcd_' + (drop100 ? '100_' : '10_') + a + '_' + b + '_' + (lid || 'x'),
          lessonId: lid || (rightRes >= 100 ? '2-1-u3-l3' : '2-1-u3-l2'),
          prompt: H.withJosa(name, '이/가') + ' 덧셈을 잘못 계산했습니다. <b>어디서 실수했는지</b> 알맞은 까닭을 고르세요.',
          visual: {
            type: 'calc-error-fix',
            mode: 'diag',
            op: '+',
            a: String(a),
            b: String(b),
            wrongResult: String(wrongRes),
            answerCols: rightRes >= 100 ? 3 : 2,
            wrongTitle: name + '의 풀이'
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            altErr,
            '덧셈이 아니라 뺄셈을 함',
            '일의 자리 숫자를 잘못 적음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 답: ' + rightRes + ')',
          hints: [
            '일의 자리와 십의 자리를 차례대로 다시 더해 보며 어느 자리가 틀렸는지 비교해 보세요.',
            '바른 답은 ' + rightRes + '인데 ' + wrongRes + '이라고 썼으므로 ‘' + ans + '’이에요.'
          ],
          explanation: a + ' + ' + b + ' = ' + rightRes + '인데 ' + wrongRes + '이라고 썼으므로 ‘' + ans + '’ 실수를 했습니다.',
          parentTip: '익힘 39쪽 3번처럼 잘못된 풀이를 직접 살펴보고 어느 자리 올림이 빠졌는지 진단하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_v1_misc_zero_sub_diag',
      lessonIds: ['2-1-u3-l5'],
      level: 1,
      family: 'f_misc_borrow',
      misconception: true,
      misconceptionCode: 'SUB_ZERO_ONES_DIAG',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a10 = rng.int(5, 9);
        const b10 = rng.int(1, a10 - 2);
        const b1 = rng.int(2, 8);
        const a = a10 * 10;
        const b = b10 * 10 + b1;
        const rightRes = a - b;
        const wrongRes = (a10 - b10) * 10 + b1;
        const ans = '받아내림 없이 일의 자리 ' + ko.w(b1, '을/를') + ' 그대로 씀';
        return {
          fp: 'u21_3_v1_mzsd_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l5',
          prompt: H.withJosa(name, '이/가') + ' 뺄셈을 잘못 계산했습니다. <b>틀린 까닭</b>으로 알맞은 것을 고르세요.',
          visual: {
            type: 'calc-error-fix',
            mode: 'diag',
            op: '−',
            a: String(a),
            b: String(b),
            wrongResult: String(wrongRes),
            wrongTitle: name + '의 풀이'
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '뺄셈이 아니라 덧셈을 함',
            '십의 자리 숫자를 거꾸로 뺌',
            '한 자리 수를 십의 자리에 맞춤'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 답: ' + rightRes + ')',
          hints: [
            '0에서 ' + ko.w(b1, '을/를') + ' 뺄 수 없으므로 십의 자리에서 10을 받아내려 10 − ' + ko.w(b1, '을/를') + ' 계산해야 해요.',
            '그림에서는 받아내림 없이 ' + ko.w(b1, '을/를') + ' 그대로 내려 쓰고 십의 자리도 줄이지 않았어요.'
          ],
          explanation: '십의 자리에서 10을 받아내려 10 − ' + b1 + ' = ' + (10 - b1) + ', 십의 자리 ' + (a10 - 1) + ' − ' + b10 + ' = ' + (a10 - 1 - b10) + '으로 계산해야 바른 답 ' + ko.w(rightRes, '이/가') + ' 됩니다.',
          parentTip: '60 − 24 = 44처럼 0에서 못 빼고 빼는 숫자를 그대로 내려 적는 대표 오류를 스스로 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_p1_match_same_sum',
      lessonIds: ['2-1-u3-l2', '2-1-u3-l3'],
      level: 1,
      family: 'f_add_over100_pair',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const over100 = lid === '2-1-u3-l3' ? true : (lid === '2-1-u3-l2' ? false : rng.bool());
        const sets = over100
          ? [
              [
                { left: '85 + 56', right: '88 + 53' },
                { left: '74 + 66', right: '62 + 78' },
                { left: '94 + 47', right: '76 + 65' }
              ],
              [
                { left: '68 + 57', right: '76 + 49' },
                { left: '84 + 48', right: '75 + 57' },
                { left: '59 + 64', right: '47 + 76' }
              ]
            ]
          : [
              [
                { left: '24 + 18', right: '25 + 17' },
                { left: '29 + 14', right: '14 + 29' },
                { left: '36 + 19', right: '27 + 28' }
              ],
              [
                { left: '28 + 16', right: '19 + 25' },
                { left: '37 + 15', right: '24 + 28' },
                { left: '46 + 17', right: '35 + 28' }
              ]
            ];
        const picked = rng.pick(sets);
        const leftList = picked.map(function (p) { return p.left; });
        let rightList = rng.shuffle(picked.map(function (p) { return p.right; }));
        if (picked.every(function (p, i) { return rightList[i] === p.right; })) {
          rightList = rightList.slice(1).concat([rightList[0]]);
        }
        const ansText = picked.map(function (p) { return p.left + ' = ' + p.right; }).join(', ');
        return {
          fp: 'u21_3_p1_mss_' + (over100 ? 'o' : 'u') + '_' + leftList[0],
          lessonId: lid || (over100 ? '2-1-u3-l3' : '2-1-u3-l2'),
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 선 잇기',
          prompt: '계산 결과가 같은 덧셈식끼리 알맞게 <b>선으로 이어 보세요</b>.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 각 식의 합을 구한 뒤 결과가 같은 식끼리 연필로 이어 보세요.',
          answer: ansText,
          answerDisplay: ansText,
          hints: ['왼쪽과 오른쪽 식 옆에 계산 결과를 작게 적어 두고 같은 수끼리 이어 보세요.', '일의 자리 합을 먼저 보면 더 빨리 찾을 수 있어요.'],
          explanation: ansText + '로 연결하면 바릅니다.',
          scoringCriteria: '3쌍을 모두 알맞게 선으로 이었으면 정답',
          parentTip: '익힘 37쪽 3번·38쪽 2번 원형입니다. 결과가 같은 두 식을 짝지으며 덧셈 감각을 길러 주세요.'
        };
      }
    },

    /* ==================== Lv.2 변형·오개념·PDF전용 (8종) ==================== */
    {
      id: 'u21_3_v2_misc_borrow_diag',
      lessonIds: ['2-1-u3-l6'],
      level: 2,
      family: 'f_misc_borrow',
      misconception: true,
      misconceptionCode: 'SUB_BORROW_DIAG',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a10 = rng.int(5, 9);
        const b10 = rng.int(1, a10 - 2);
        const a1 = rng.int(1, 5);
        const b1 = rng.int(a1 + 2, 9);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const rightRes = a - b;
        const isAbsErr = rng.bool();
        const wrongRes = isAbsErr ? ((a10 - b10) * 10 + (b1 - a1)) : (rightRes + 10);
        const ans = isAbsErr ? '일의 자리에서 거꾸로 큰 수 − 작은 수를 함' : '받아내림 후 십의 자리에서 1을 안 줄임';
        const other = isAbsErr ? '받아내림 후 십의 자리에서 1을 안 줄임' : '일의 자리에서 거꾸로 큰 수 − 작은 수를 함';
        return {
          fp: 'u21_3_v2_mbd_' + (isAbsErr ? 'abs_' : 'nd_') + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l6',
          prompt: H.withJosa(name, '이/가') + ' 뺄셈을 잘못 계산했습니다. <b>어디서 실수했는지</b> 알맞은 까닭을 고르세요.',
          visual: {
            type: 'calc-error-fix',
            mode: 'diag',
            op: '−',
            a: String(a),
            b: String(b),
            wrongResult: String(wrongRes),
            wrongTitle: name + '의 풀이'
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            other,
            '뺄셈이 아니라 덧셈을 함',
            '자리를 왼쪽으로 잘못 맞춤'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 답: ' + rightRes + ')',
          hints: [
            '일의 자리(' + (10 + a1) + ' − ' + b1 + ' = ' + (10 + a1 - b1) + ')와 십의 자리(' + (a10 - 1) + ' − ' + b10 + ' = ' + (a10 - 1 - b10) + ') 중 어디가 틀렸는지 보세요.',
            '정답은 ‘' + ans + '’이에요.'
          ],
          explanation: a + ' − ' + b + ' = ' + rightRes + '인데 ' + wrongRes + '이라고 썼으므로 ‘' + ans + '’ 실수를 했습니다.',
          parentTip: '익힘 45쪽 3번처럼 받아내림 뺄셈의 두 대표 오류(거꾸로 빼기 vs 십의 자리 미차감)를 구별하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_v2_misc_three_order_diag',
      lessonIds: ['2-1-u3-l7'],
      level: 2,
      family: 'f_three_basic',
      misconception: true,
      misconceptionCode: 'THREE_MIX_ORDER_DIAG',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 2);
        const a = rng.int(58, 86);
        const b = rng.int(16, 28);
        const c = rng.int(12, 23);
        const wrongBack = a - (b + c);
        if (wrongBack < 3) return null;
        const rightAns = a - b + c;
        const ans = names[0] + ' · 앞에서부터 계산';
        const clues = rng.shuffle([
          '<b>' + names[0] + '</b>: ' + a + ' − ' + b + ' = ' + (a - b) + ', ' + (a - b) + ' + ' + c + ' = <b>' + rightAns + '</b>',
          '<b>' + names[1] + '</b>: ' + b + ' + ' + c + ' = ' + (b + c) + ', ' + a + ' − ' + (b + c) + ' = <b>' + wrongBack + '</b>'
        ]);
        return {
          fp: 'u21_3_v2_mtod_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l7',
          prompt: '두 친구가 <b>' + a + ' − ' + b + ' + ' + c + '</b>' + ko.j(c, '을/를') + ' 계산했습니다. <b>바르게 계산한 친구와 까닭</b>을 고르세요.',
          visual: { type: 'clue-box', title: '두 친구의 풀이', clues: clues },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            names[1] + ' · 덧셈을 먼저 계산',
            '둘 다 바르게 계산함',
            '둘 다 틀리게 계산함'
          ]),
          answer: ans,
          answerDisplay: ans + ' (' + rightAns + ')',
          hints: [
            '덧셈과 뺄셈이 섞여 있을 때는 반드시 앞에서부터 차례대로 계산해야 해요.',
            '뒤의 ' + b + ' + ' + ko.w(c, '을/를') + ' 먼저 계산한 ' + names[1] + '의 풀이는 틀렸어요.'
          ],
          explanation: '덧셈과 뺄셈의 혼합 계산은 앞에서부터 차례대로 계산하므로 ' + names[0] + '의 풀이(' + rightAns + ')가 바릅니다.',
          parentTip: '뒤쪽 덧셈을 먼저 묶어 계산하면 완전히 다른 답이 나옴을 두 풀이 비교로 확실히 짚어 주세요.'
        };
      }
    },
    {
      id: 'u21_3_v2_balance_eq',
      lessonIds: ['2-1-u3-l9', '2-1-u3-l10'],
      level: 2,
      family: 'f_box_val',
      patternType: 'blank-shift',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(26, 48);
        const b = rng.int(16, 35);
        const sum = a + b;
        const c = rng.int(15, 34);
        const ans = sum - c;
        if (ans < 12) return null;
        const choices = H.buildNumChoices(rng, ans, [sum, ans + 10, ans - 10], { min: 10, max: 120 });
        return {
          fp: 'u21_3_v2_beq_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l9',
          prompt: '양팔저울이 수평을 이루고 있습니다. <b>□</b> 안에 알맞은 수는 얼마인가요?',
          visual: { type: 'expr-balance', left: a + ' + ' + b, right: '□ + ' + c, tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '왼쪽 식 ' + a + ' + ' + b + ' = ' + ko.w(sum, '을/를') + ' 먼저 구하세요.',
            '오른쪽 □ + ' + c + ' = ' + sum + '이므로 □ = ' + sum + ' − ' + c + ' = ' + ans + '이에요.'
          ],
          explanation: '왼쪽 합이 ' + sum + '이므로 □ = ' + sum + ' − ' + c + ' = ' + ans + '입니다.',
          parentTip: '등호(=)가 양쪽 값이 같다는 뜻임을 양팔저울 그림으로 익혀 주세요.'
        };
      }
    },
    {
      id: 'u21_3_v2_box_same_val',
      lessonIds: ['2-1-u3-l9'],
      level: 2,
      family: 'f_box_same',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const x = rng.int(16, 38);
        const r = rng.int(12, 32);
        const refType = rng.pick(['add_l', 'sub_l']);
        const refExpr = refType === 'add_l'
          ? ('□ + ' + r + ' = ' + (x + r))
          : ('□ − ' + r + ' = ' + (x - r));
        if (refType === 'sub_l' && x - r < 5) return null;
        const mType = rng.pick(['add_r', 'sub_r']);
        const mB = rng.int(13, 34);
        const mExpr = mType === 'add_r'
          ? (mB + ' + □ = ' + (mB + x))
          : ((x + mB) + ' − □ = ' + mB);
        if (mB === r || x + mB >= 99) return null;
        const dists = [
          '□ + 15 = ' + (x + 25),
          '□ + 14 = ' + (x + 4),
          (x + 20) + ' − □ = 18'
        ];
        return {
          fp: 'u21_3_v2_bsv_' + x + '_' + r + '_' + mB,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l9',
          prompt: '다음 식의 □와 <b>들어갈 수가 같은 식</b>을 고르세요.',
          visual: { type: 'formula-card', html: '<b>' + refExpr + '</b>' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, mExpr, dists),
          answer: mExpr,
          answerDisplay: mExpr + ' (□ = ' + x + ')',
          hints: [
            '주어진 식에서 먼저 □ = ' + ko.w(x, '을/를') + ' 구해 보세요.',
            '보기 중 □ 자리에 ' + ko.w(x, '을/를') + ' 넣었을 때 맞는 식은 ' + mExpr + '이에요.'
          ],
          explanation: '주어진 식의 □ = ' + x + '이고, ' + mExpr + '에서도 □ = ' + x + '입니다.',
          parentTip: '익힘 51쪽 4번처럼 □의 값이 같은 식을 찾아 연결하는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_3_v2_three_sub_remain',
      lessonIds: ['2-1-u3-l7'],
      level: 2,
      family: 'f_three_word',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(65, 95);
        const b = rng.int(14, 28);
        const c = rng.int(12, 26);
        const mid = a - b;
        const ans = mid - c;
        return {
          fp: 'u21_3_v2_3sr_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l7',
          prompt: '세 수의 뺄셈을 앞에서부터 차례대로 계산해 보세요.',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' − ' + c + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['먼저 앞의 두 수 ' + a + ' − ' + b + ' = ' + ko.w(mid, '을/를') + ' 구해요.', '그다음 ' + mid + ' − ' + c + ' = ' + ans + '이에요.'],
          explanation: a + ' − ' + b + ' = ' + mid + ', ' + mid + ' − ' + c + ' = ' + ans + '입니다.',
          parentTip: '연속 뺄셈도 앞에서부터 두 단계로 나누어 계산하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_p2_fix_vcalc_add',
      lessonIds: ['2-1-u3-l3'],
      level: 2,
      family: 'f_misc_carry',
      paperOnly: true,
      misconception: true,
      misconceptionCode: 'ADD_OVER100_FIX_PAPER',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a10 = rng.int(6, 9);
        const b10 = rng.int(Math.max(3, 10 - a10), 8);
        const a1 = rng.int(5, 9);
        const b1 = rng.int(10 - a1, 9);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const rightRes = a + b;
        const wrongRes = rightRes - 10;
        if (wrongRes < 100) return null;
        return {
          fp: 'u21_3_p2_fva_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l3',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 오류 고치기',
          prompt: '왼쪽 덧셈에서 잘못된 곳을 찾아 표시하고, 오른쪽 칸에 <b>바르게 계산하여</b> 써 보세요.',
          visual: {
            type: 'calc-error-fix',
            mode: 'fix',
            op: '+',
            a: String(a),
            b: String(b),
            wrongResult: String(wrongRes),
            answerCols: 3,
            wrongTitle: '잘못된 계산',
            fixTitle: '바르게 계산하기'
          },
          inputType: 'paper-draw',
          drawGuide: '※ 받아올림 1을 표시하며 오른쪽 빈칸에 바른 답을 적어 보세요.',
          answer: String(rightRes),
          answerDisplay: rightRes + ' (일의 자리 올림 1을 십의 자리에 더해야 함)',
          hints: [
            '일의 자리 ' + a1 + ' + ' + b1 + ' = ' + (a1 + b1) + '에서 십의 자리로 1이 올라가요.',
            '십의 자리는 1 + ' + a10 + ' + ' + b10 + ' = ' + (1 + a10 + b10) + '이므로 바른 답은 ' + rightRes + '이에요.'
          ],
          explanation: '일의 자리에서 받아올림한 1을 십의 자리에 더해 바르게 계산하면 ' + a + ' + ' + b + ' = ' + rightRes + '입니다.',
          scoringCriteria: '오른쪽 세로셈 빈칸에 ' + ko.w(rightRes, '을/를') + ' 바르게 적었으면 정답',
          parentTip: '익힘 39쪽 3번(95+27=112 고치기) 원형입니다.'
        };
      }
    },
    {
      id: 'u21_3_p2_fix_vcalc_sub',
      lessonIds: ['2-1-u3-l6'],
      level: 2,
      family: 'f_misc_borrow',
      paperOnly: true,
      misconception: true,
      misconceptionCode: 'SUB_BORROW_FIX_PAPER',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a10 = rng.int(6, 9);
        const b10 = rng.int(2, a10 - 2);
        const a1 = rng.int(1, 5);
        const b1 = rng.int(a1 + 2, 9);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const rightRes = a - b;
        const wrongRes = rightRes + 10;
        return {
          fp: 'u21_3_p2_fvs_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l6',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 오류 고치기',
          prompt: '왼쪽 뺄셈에서 잘못된 곳을 찾아 표시하고, 오른쪽 칸에 <b>바르게 계산하여</b> 써 보세요.',
          visual: {
            type: 'calc-error-fix',
            mode: 'fix',
            op: '−',
            a: String(a),
            b: String(b),
            wrongResult: String(wrongRes),
            answerCols: 2,
            wrongTitle: '잘못된 계산',
            fixTitle: '바르게 계산하기'
          },
          inputType: 'paper-draw',
          drawGuide: '※ 받아내림 표시를 하며 오른쪽 빈칸에 바른 답을 적어 보세요.',
          answer: String(rightRes),
          answerDisplay: rightRes + ' (십의 자리에서 1을 줄여 빼야 함)',
          hints: [
            '일의 자리에서 10을 받아내림했으므로 십의 자리는 ' + ko.w(a10, '이/가') + ' 아니라 ' + ko.w(a10 - 1, '이/가') + ' 돼요.',
            (a10 - 1) + ' − ' + b10 + ' = ' + (a10 - 1 - b10) + '이므로 바른 답은 ' + rightRes + '이에요.'
          ],
          explanation: '십의 자리에서 10을 받아내림했으므로 ' + (a10 - 1) + ' − ' + b10 + ' = ' + (a10 - 1 - b10) + ', 바른 답은 ' + rightRes + '입니다.',
          scoringCriteria: '오른쪽 세로셈 빈칸에 ' + ko.w(rightRes, '을/를') + ' 바르게 적었으면 정답',
          parentTip: '익힘 45쪽 3번(95−27=78 고치기) 원형입니다.'
        };
      }
    },
    {
      id: 'u21_3_p2_match_box_same',
      lessonIds: ['2-1-u3-l9'],
      level: 2,
      family: 'f_box_same',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sets = [
          [
            { left: '9 + □ = 14', right: '11 − □ = 6' },
            { left: '6 + □ = 13', right: '12 − □ = 5' },
            { left: '□ + 8 = 17', right: '15 − □ = 6' }
          ],
          [
            { left: '14 + □ = 22', right: '25 − □ = 17' },
            { left: '□ + 13 = 25', right: '30 − □ = 18' },
            { left: '18 + □ = 33', right: '29 − □ = 14' }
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
          fp: 'u21_3_p2_mbs_' + leftList[0],
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l9',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 선 잇기',
          prompt: '<b>□ 안에 들어갈 수가 같은 식</b>끼리 알맞게 <b>선으로 이어 보세요</b>.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 각 식의 □ 값을 구해 같은 수끼리 연필로 이어 보세요.',
          answer: ansText,
          answerDisplay: ansText,
          hints: ['왼쪽과 오른쪽 식마다 □ 안에 들어갈 수를 먼저 작게 적어 보세요.', '□의 값이 똑같은 식끼리 선으로 이어 주세요.'],
          explanation: ansText + '로 연결하면 □의 값이 같습니다.',
          scoringCriteria: '3쌍을 모두 알맞게 선으로 이었으면 정답',
          parentTip: '익힘 51쪽 4번 원형입니다. 덧셈식과 뺄셈식에서 같은 □ 값을 찾아 짝짓는 연습입니다.'
        };
      }
    }
  ]);
})(window);
