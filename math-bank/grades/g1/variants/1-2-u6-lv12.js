/* =========================================================
   grades/g1/variants/1-2-u6-lv12.js · 1학년 2학기 6단원 [덧셈과 뺄셈(3)] 변형·오개념 Lv.1~2 (8종)
   - 2022 개정 동아출판 1-2 기준: 받아올림·받아내림 없는 두 자리 수의 덧셈과 뺄셈
   - 선행 금지: 받아올림·받아내림 있는 계산(2학년), 세 자리 수(100 이상), ×·÷ 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('1-2-u6', [
    /* ==================== Lv.1 기본변형 (4종) ==================== */
    {
      id: 'u12_6_c22_v1_repr_tens_ones_add',
      lessonIds: ['1-2-u6-l1'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a10 = rng.int(1, 5);
        const b10 = rng.int(1, 8 - a10);
        const a1 = rng.int(1, 5);
        const b1 = rng.int(1, 9 - a1);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a + b;
        const choices = H.buildNumChoices(rng, ans, [ans - 10, ans + 10, a10 + b10 + a1 + b1], { min: 11, max: 99 });
        return {
          fp: 'u12_6_c22_v1_toa_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l1',
          prompt: '두 수 모형이 나타내는 수를 <b>더하면</b> 모두 얼마인가요?',
          speechText: '두 수 모형이 나타내는 수를 더하면 모두 얼마인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: '+',
            items: [
              { label: '가', visual: { type: 'tens-ones', tens: a10, ones: a1 } },
              { label: '나', visual: { type: 'tens-ones', tens: b10, ones: b1 } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '10개씩 묶음은 묶음끼리, 낱개는 낱개끼리 세어 보세요.',
            '10개씩 묶음은 ' + a10 + ' + ' + b10 + ' = ' + (a10 + b10) + '개, 낱개는 ' + a1 + ' + ' + b1 + ' = ' + (a1 + b1) + '개예요.',
            a + ' + ' + b + ' = ' + ans + '이에요.'
          ],
          explanation: '가는 ' + a + ', 나는 ' + b + '이므로 10개씩 묶음 ' + (a10 + b10) + '개와 낱개 ' + (a1 + b1) + '개를 모으면 ' + ans + '입니다.',
          parentTip: '수 모형에서 십의 자리와 일의 자리를 따로 모아 더하는 원리를 익히게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_c22_v1_repr_tens_ones_sub',
      lessonIds: ['1-2-u6-l2'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const b10 = rng.int(1, 5);
        const a10 = rng.int(b10 + 1, 9);
        const b1 = rng.int(1, 5);
        const a1 = rng.int(b1 + 1, 9);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a - b;
        const choices = H.buildNumChoices(rng, ans, [ans + 10, Math.max(10, ans - 10), ans + 1], { min: 10, max: 99 });
        return {
          fp: 'u12_6_c22_v1_tos_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l2',
          prompt: '가 수 모형이 나타내는 수에서 나 수 모형이 나타내는 수를 <b>빼면</b> 얼마인가요?',
          speechText: '가 수 모형에서 나 수 모형을 빼면 얼마인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: '−',
            items: [
              { label: '가', visual: { type: 'tens-ones', tens: a10, ones: a1 } },
              { label: '나', visual: { type: 'tens-ones', tens: b10, ones: b1 } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '10개씩 묶음끼리 빼면 ' + a10 + ' − ' + b10 + ' = ' + (a10 - b10) + '개예요.',
            '낱개끼리 빼면 ' + a1 + ' − ' + b1 + ' = ' + (a1 - b1) + '개예요.',
            a + ' − ' + b + ' = ' + ans + '이에요.'
          ],
          explanation: '가는 ' + a + ', 나는 ' + b + '이므로 같은 자리끼리 빼면 ' + ans + '입니다.',
          parentTip: '수 모형에서 같은 자리 모형끼리 덜어 내는 과정을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_c22_v1_misc_align_add',
      lessonIds: ['1-2-u6-l1'],
      level: 1,
      misconception: true,
      misconceptionCode: 'ALIGN_LEFT_ADD_U6',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a10 = rng.int(1, 5);
        const a1 = rng.int(1, 5);
        const b = rng.int(1, Math.min(4, 9 - a1, 9 - a10));
        const a = a10 * 10 + a1;
        const ans = a + b;
        const wrongVal = (a10 + b) * 10 + a1;
        const choices = H.buildNumChoices(rng, ans, [wrongVal, ans + 10, Math.max(10, ans - 10)], { min: 10, max: 99 });
        return {
          fp: 'u12_6_c22_v1_ala_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l1',
          prompt: H.withJosa(name, '이/가') + ' 세로셈을 잘못 계산해 <b>' + wrongVal + '</b>이라고 적었습니다. 자리를 바르게 맞추어 계산한 답은 얼마인가요?',
          speechText: a + ' 더하기 ' + b + '를 자리를 바르게 맞추어 계산하면 얼마인가요?',
          visual: {
            type: 'vertical-calc-work',
            label: name + '의 풀이',
            op: '+',
            a: String(a),
            b: String(b),
            result: String(wrongVal),
            alignError: 'left',
            wrong: true
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            b + '는 낱개(일의 자리)인데 십의 자리 아래에 잘못 적혀 있어요!',
            b + '를 일의 자리 ' + a1 + ' 아래에 맞추어 써야 해요.',
            '낱개 ' + a1 + ' + ' + b + ' = ' + (a1 + b) + '이므로 답은 ' + ans + '이에요.'
          ],
          explanation: b + '는 일의 자리 수이므로 ' + a1 + ' 아래에 맞추어 더해야 합니다. 따라서 ' + a + ' + ' + b + ' = ' + ans + '입니다.',
          parentTip: '익힘책 84쪽 7번(13+6=73 오류) 대표 오개념입니다. "낱개는 낱개 줄에!"를 꼭 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_c22_v1_misc_align_sub',
      lessonIds: ['1-2-u6-l2'],
      level: 1,
      misconception: true,
      misconceptionCode: 'ALIGN_LEFT_SUB_U6',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a10 = rng.int(3, 8);
        const a1 = rng.int(4, 9);
        const b = rng.int(1, Math.min(a1 - 1, a10 - 1));
        const a = a10 * 10 + a1;
        const ans = a - b;
        const wrongVal = (a10 - b) * 10 + a1;
        const choices = H.buildNumChoices(rng, ans, [wrongVal, ans - 10, ans + 1], { min: 10, max: 99 });
        return {
          fp: 'u12_6_c22_v1_als_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l2',
          prompt: H.withJosa(name, '이/가') + ' <b>' + a + ' − ' + b + '</b>의 세로셈을 잘못 계산해 <b>' + wrongVal + '</b>이라고 적었습니다. 바른 답은 얼마인가요?',
          speechText: a + ' 빼기 ' + b + '를 자리를 바르게 맞추어 계산하면 얼마인가요?',
          visual: {
            type: 'vertical-calc-work',
            label: name + '의 풀이',
            op: '−',
            a: String(a),
            b: String(b),
            result: String(wrongVal),
            alignError: 'left',
            wrong: true
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            b + '는 낱개(일의 자리)인데 십의 자리 ' + a10 + '에서 빼 버렸어요!',
            '일의 자리 ' + a1 + '에서 ' + b + '를 빼야 해요.',
            a1 + ' − ' + b + ' = ' + (a1 - b) + '이므로 바른 답은 ' + ans + '이에요.'
          ],
          explanation: b + '는 일의 자리 아래에 맞추어 빼야 하므로 ' + a + ' − ' + b + ' = ' + ans + '입니다.',
          parentTip: '익힘책 88쪽 7번(38−2=18 오류) 대표 오개념입니다.'
        };
      }
    },

    /* ==================== Lv.2 유형변형 (4종) ==================== */
    {
      id: 'u12_6_c22_v2_misc_tens_zero',
      lessonIds: ['1-2-u6-l1', '1-2-u6-l2'],
      level: 2,
      misconception: true,
      misconceptionCode: 'TENS_DROP_ZERO_U6',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const isSub = rng.bool();
        let a, b, ans, wrongDrop, op;
        if (isSub) {
          const a10 = rng.int(5, 9);
          const b10 = rng.int(1, a10 - 2);
          a = a10 * 10; b = b10 * 10; ans = a - b; wrongDrop = a10 - b10; op = '−';
        } else {
          const a10 = rng.int(2, 5);
          const b10 = rng.int(2, 9 - a10);
          a = a10 * 10; b = b10 * 10; ans = a + b; wrongDrop = a10 + b10; op = '+';
        }
        const choices = H.buildNumChoices(rng, ans, [wrongDrop, ans + 10 <= 90 ? ans + 10 : ans - 10, Math.max(10, ans - 10)], { min: 1, max: 99 });
        return {
          fp: 'u12_6_c22_v2_tz_' + (isSub ? 's' : 'a') + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || (isSub ? '1-2-u6-l2' : '1-2-u6-l1'),
          prompt: H.withJosa(name, '이/가') + ' <b>' + a + ' ' + op + ' ' + b + ' = ' + wrongDrop + '</b>이라고 적었습니다. 바르게 계산한 답은 얼마인가요?',
          speechText: a + (isSub ? ' 빼기 ' : ' 더하기 ') + b + '의 바른 답은 얼마인가요?',
          visual: {
            type: 'vertical-calc-work',
            label: name + '의 풀이',
            op: op,
            a: String(a),
            b: String(b),
            result: String(wrongDrop),
            wrong: true
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            a + '은 10개씩 묶음 ' + (a / 10) + '개, ' + b + '은 ' + (b / 10) + '개예요.',
            '10개씩 묶음이 ' + wrongDrop + '개이면 얼마일까요?',
            '일의 자리 0을 꼭 써서 ' + ans + '이에요!'
          ],
          explanation: '10개씩 묶음 ' + wrongDrop + '개는 ' + ans + '입니다.',
          parentTip: '몇십끼리 계산할 때 묶음 수만 적고 일의 자리 0을 빠뜨리는 실수를 교정해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_c22_v2_misc_eq_balance',
      lessonIds: ['1-2-u6-l3'],
      level: 2,
      misconception: true,
      misconceptionCode: 'EQ_BALANCE_ERROR_U6',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a10 = rng.int(2, 6);
        const a1 = rng.int(2, 5);
        const b = rng.int(2, 9 - a1);
        const sum = a10 * 10 + a1 + b;
        const c = rng.int(1, (sum % 10) - 1);
        const ans = sum - c;
        const choices = H.buildNumChoices(rng, ans, [sum, sum + c <= 99 ? sum + c : ans + 2, ans - 1], { min: 10, max: 99 });
        return {
          fp: 'u12_6_c22_v2_eb_' + (a10 * 10 + a1) + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l3',
          prompt: '양팔저울이 수평을 이루고 있습니다. <b>□</b> 안에 알맞은 수는 얼마인가요?',
          speechText: (a10 * 10 + a1) + ' 더하기 ' + b + '는 네모 더하기 ' + c + '와 같습니다. 네모는 얼마인가요?',
          visual: { type: 'expr-balance', left: (a10 * 10 + a1) + ' + ' + b, right: '□ + ' + c, tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 왼쪽 식 ' + (a10 * 10 + a1) + ' + ' + b + ' = ' + sum + '을 구해요.',
            '오른쪽 □ + ' + c + '도 ' + sum + '이 되어야 해요.',
            sum + ' − ' + c + ' = ' + ans + '이므로 □ = ' + ans + '이에요.'
          ],
          explanation: '왼쪽 합이 ' + sum + '이므로 □ = ' + sum + ' − ' + c + ' = ' + ans + '입니다.',
          parentTip: '등호 왼쪽의 계산 결과를 그대로 □에 적지 않도록 양쪽 값이 같음을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_c22_v2_blank_vcalc_add',
      lessonIds: ['1-2-u6-l1', '1-2-u6-l3'],
      level: 2,
      patternType: 'blank-shift',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a10 = rng.int(2, 5);
        const b10 = rng.int(1, 9 - a10);
        const a1 = rng.int(1, 5);
        const b1 = rng.int(1, 9 - a1);
        const res = (a10 + b10) * 10 + (a1 + b1);
        const askOnes = rng.bool();
        const ans = askOnes ? a1 : b10;
        const aStr = askOnes ? (a10 + '□') : String(a10 * 10 + a1);
        const bStr = askOnes ? String(b10 * 10 + b1) : ('□' + b1);
        const choices = H.buildNumChoices(rng, ans, [a1 + b1, a10 + b10, Math.max(1, ans - 1)], { min: 1, max: 9 });
        return {
          fp: 'u12_6_c22_v2_bva_' + a10 + '_' + a1 + '_' + b10 + '_' + b1 + '_' + (askOnes ? '1' : '10'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l1',
          prompt: '세로셈이 바르게 되도록 <b>□</b> 안에 알맞은 한 자리 숫자를 고르세요.',
          speechText: '덧셈 세로셈의 빈칸에 알맞은 한 자리 숫자는 얼마인가요?',
          visual: { type: 'vertical-calc-work', op: '+', a: aStr, b: bStr, result: String(res) },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            askOnes ? ('일의 자리에서 □ + ' + b1 + ' = ' + (a1 + b1) + '이에요.') : ('십의 자리에서 ' + a10 + ' + □ = ' + (a10 + b10) + '이에요.'),
            '알맞은 한 자리 숫자는 ' + ans + '이에요.'
          ],
          explanation: (askOnes ? '일의 자리' : '십의 자리') + '를 살펴보면 □ = ' + ans + '입니다.',
          parentTip: '세로셈 빈칸은 일의 자리와 십의 자리를 나누어 보면 쉽게 찾을 수 있어요.'
        };
      }
    },
    {
      id: 'u12_6_c22_v2_blank_vcalc_sub',
      lessonIds: ['1-2-u6-l2', '1-2-u6-l3'],
      level: 2,
      patternType: 'blank-shift',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const b10 = rng.int(1, 5);
        const a10 = rng.int(b10 + 1, 9);
        const b1 = rng.int(1, 5);
        const a1 = rng.int(b1 + 1, 9);
        const res = (a10 - b10) * 10 + (a1 - b1);
        const askOnes = rng.bool();
        const ans = askOnes ? b1 : a10;
        const aStr = askOnes ? String(a10 * 10 + a1) : ('□' + a1);
        const bStr = askOnes ? (b10 + '□') : String(b10 * 10 + b1);
        const choices = H.buildNumChoices(rng, ans, [a1 - b1, a10 - b10, Math.min(9, ans + 1)], { min: 1, max: 9 });
        return {
          fp: 'u12_6_c22_v2_bvs_' + a10 + '_' + a1 + '_' + b10 + '_' + b1 + '_' + (askOnes ? '1' : '10'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l2',
          prompt: '뺄셈 세로셈이 바르게 되도록 <b>□</b> 안에 알맞은 한 자리 숫자를 고르세요.',
          speechText: '뺄셈 세로셈의 빈칸에 알맞은 한 자리 숫자는 얼마인가요?',
          visual: { type: 'vertical-calc-work', op: '−', a: aStr, b: bStr, result: String(res) },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            askOnes ? ('일의 자리에서 ' + a1 + ' − □ = ' + (a1 - b1) + '이에요.') : ('십의 자리에서 □ − ' + b10 + ' = ' + (a10 - b10) + '이에요.'),
            '알맞은 한 자리 숫자는 ' + ans + '이에요.'
          ],
          explanation: (askOnes ? '일의 자리' : '십의 자리') + '에서 □ = ' + ans + '입니다.',
          parentTip: '뺄셈 세로셈에서 같은 자리끼리 빼는 원리를 거꾸로 확인하는 연습입니다.'
        };
      }
    }
  ]);
})(window);
