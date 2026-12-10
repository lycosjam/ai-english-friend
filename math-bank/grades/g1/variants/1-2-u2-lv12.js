/* =========================================================
   js/variants/1-2-u2-lv12.js · 1학년 2학기 2단원 [덧셈과 뺄셈(1)] 변형·오개념 Lv.1~2 (8종)
   - 선행 금지: 받아올림·받아내림 있는 계산 금지, 답 100 이상 금지, ×·÷ 기호 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('1-2-u2', [
    /* ==================== Lv.1 기본변형 (4종) ==================== */
    {
      id: 'u12_2_v1_repr_tens_ones',
      lessonIds: ['1-2-u2-l1', '1-2-u2-l3'],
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
          fp: 'u12_2_v1_to_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l3',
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
      id: 'u12_2_v1_repr_make10_fast',
      lessonIds: ['1-2-u2-l5'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(1, 9);
        const b = 10 - a;
        const c = rng.int(1, 9);
        const ans = 10 + c;
        const choices = H.buildNumChoices(rng, ans, [10, a + c, b + c, ans - 1], { min: 10, max: 19 });
        return {
          fp: 'u12_2_v1_m10_' + a + '_' + c + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l5',
          prompt: '더해서 <b>10이 되는 두 수</b>를 먼저 모아 <b>' + a + ' + ' + c + ' + ' + b + '</b>를 계산하면 얼마인가요?',
          speechText: '더해서 10이 되는 두 수를 먼저 모아 ' + a + ' 더하기 ' + c + ' 더하기 ' + b + '를 계산하면 얼마인가요?',
          visual: { type: 'expr-balance', left: a + ' + ' + c + ' + ' + b, right: '10 + ' + c, tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '세 수 중에서 더해서 10이 되는 짝꿍 두 수를 찾아보세요.',
            a + ' + ' + b + ' = 10이에요.',
            '10에 남은 ' + c + '를 더하면 10 + ' + c + ' = ' + ans + '이에요.'
          ],
          explanation: a + '과 ' + b + '를 먼저 더하면 10이 되고, 여기에 ' + c + '를 더하면 ' + ans + '입니다.',
          parentTip: '세 수의 덧셈에서 10이 되는 짝꿍을 먼저 찾으면 암산이 훨씬 빨라집니다.'
        };
      }
    },
    {
      id: 'u12_2_v1_misc_align_left',
      lessonIds: ['1-2-u2-l2'],
      level: 1,
      misconception: true,
      misconceptionCode: 'ALIGN_LEFT_ERROR',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a10 = rng.int(2, 5);
        const a1 = rng.int(1, 5);
        const b = rng.int(1, Math.min(4, 9 - a1, 9 - a10));
        const a = a10 * 10 + a1;
        const ans = a + b;
        const wrongVal = (a10 + b) * 10 + a1;
        const choices = H.buildNumChoices(rng, ans, [wrongVal, ans + 10, Math.max(10, ans - 10)], { min: 10, max: 99 });
        return {
          fp: 'u12_2_v1_al_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l2',
          prompt: H.withJosa(name, '이/가') + ' 세로셈을 잘못 계산했습니다. 자리를 바르게 맞추어 계산한 답은 얼마인가요?',
          speechText: H.withJosa(name, '이/가') + ' ' + a + ' 더하기 ' + b + '를 잘못 계산했습니다. 자리를 바르게 맞추어 계산하면 얼마인가요?',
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
            b + '는 낱개(일의 자리)인데 십의 자리 아래에 적혀 있어요.',
            b + '를 일의 자리 ' + a1 + ' 아래에 맞추어 써야 해요.',
            '낱개 ' + a1 + ' + ' + b + ' = ' + (a1 + b) + '이므로 답은 ' + ans + '이에요.'
          ],
          explanation: b + '는 일의 자리 수이므로 ' + a1 + ' 아래에 맞추어 더해야 합니다. 따라서 ' + a + ' + ' + b + ' = ' + ans + '입니다.',
          parentTip: '한 자리 수를 십의 자리 아래에 적는 실수가 매우 흔합니다. "낱개는 낱개 줄에!"를 꼭 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_2_v1_misc_tens_zero',
      lessonIds: ['1-2-u2-l1'],
      level: 1,
      misconception: true,
      misconceptionCode: 'TENS_DROP_ZERO',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const isSub = rng.bool();
        let a, b, ans, wrongDrop, op;
        if (isSub) {
          const a10 = rng.int(5, 9);
          const b10 = rng.int(1, a10 - 2);
          a = a10 * 10;
          b = b10 * 10;
          ans = a - b;
          wrongDrop = a10 - b10;
          op = '−';
        } else {
          const a10 = rng.int(2, 5);
          const b10 = rng.int(2, 9 - a10);
          a = a10 * 10;
          b = b10 * 10;
          ans = a + b;
          wrongDrop = a10 + b10;
          op = '+';
        }
        const choices = H.buildNumChoices(rng, ans, [wrongDrop, ans + 10 <= 90 ? ans + 10 : ans - 10, Math.max(10, ans - 10)], { min: 1, max: 99 });
        return {
          fp: 'u12_2_v1_tz_' + (isSub ? 's' : 'a') + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l1',
          prompt: H.withJosa(name, '이/가') + ' <b>' + a + ' ' + op + ' ' + b + ' = ' + wrongDrop + '</b>이라고 적었습니다. 바르게 계산한 답은 얼마인가요?',
          speechText: H.withJosa(name, '이/가') + ' ' + a + (isSub ? ' 빼기 ' : ' 더하기 ') + b + '를 ' + wrongDrop + '이라고 적었습니다. 바른 답은 얼마인가요?',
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
            a + '은 10개씩 묶음이 ' + (a / 10) + '개, ' + b + '은 ' + (b / 10) + '개예요.',
            '10개씩 묶음의 개수가 ' + wrongDrop + '개이면 얼마를 나타낼까요?',
            '10개씩 묶음 ' + wrongDrop + '개는 ' + ans + '이에요. 일의 자리 0을 잊지 마세요!'
          ],
          explanation: '10개씩 묶음 ' + (a / 10) + '개와 ' + (b / 10) + '개를 ' + (isSub ? '빼면' : '더하면') + ' 10개씩 묶음이 ' + wrongDrop + '개이므로 ' + ans + '입니다.',
          parentTip: '몇십끼리 계산할 때 묶음 수만 적고 일의 자리 0을 빠뜨리는 실수를 자주 합니다.'
        };
      }
    },

    /* ==================== Lv.2 유형변형 (4종) ==================== */
    {
      id: 'u12_2_v2_misc_three_order',
      lessonIds: ['1-2-u2-l4'],
      level: 2,
      misconception: true,
      misconceptionCode: 'THREE_NUM_RIGHT_FIRST',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a = rng.int(7, 9);
        const b = rng.int(2, 4);
        const c = rng.int(1, Math.min(3, a - b - 1, 9 - (a - b)));
        const ans = a - b + c;
        const wrongRightFirst = a - (b + c);
        const choices = H.buildNumChoices(rng, ans, [wrongRightFirst, a - b, Math.min(9, ans + 1)], { min: 0, max: 9 });
        return {
          fp: 'u12_2_v2_to3_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l4',
          prompt: H.withJosa(name, '이/가') + ' <b>' + a + ' − ' + b + ' + ' + c + '</b>에서 뒤의 ' + b + ' + ' + c + '를 먼저 계산해 <b>' + wrongRightFirst + '</b>이라고 틀렸습니다. 바른 답은 얼마인가요?',
          speechText: a + ' 빼기 ' + b + ' 더하기 ' + c + '를 앞에서부터 차례대로 계산하면 얼마인가요?',
          visual: { type: 'expr-balance', left: a + ' − ' + b + ' + ' + c, right: '□', tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '세 수의 계산은 언제나 앞에서부터 차례대로 해요.',
            '먼저 앞의 두 수 ' + a + ' − ' + b + ' = ' + (a - b) + '를 계산하세요.',
            '이어서 ' + (a - b) + ' + ' + c + ' = ' + ans + '이에요.'
          ],
          explanation: '앞에서부터 차례대로 계산하면 ' + a + ' − ' + b + ' = ' + (a - b) + ', ' + (a - b) + ' + ' + c + ' = ' + ans + '입니다.',
          parentTip: '덧셈이 편해서 뒤쪽 ' + b + ' + ' + c + '를 먼저 계산하는 오개념이 흔합니다. 앞 두 수에 밑줄을 긋고 계산하게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_2_v2_misc_ten_pair',
      lessonIds: ['1-2-u2-l5'],
      level: 2,
      misconception: true,
      misconceptionCode: 'TEN_PAIR_ERROR',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const goodPairs = ['1 + 9', '2 + 8', '3 + 7', '4 + 6', '5 + 5'];
        const badPairs = ['4 + 7', '3 + 6', '2 + 9', '6 + 5', '3 + 8'];
        const chosenGood = rng.shuffle(goodPairs).slice(0, 3);
        const bad = rng.pick(badPairs);
        const choices = H.buildConceptChoices(rng, bad, chosenGood);
        return {
          fp: 'u12_2_v2_tp_' + bad.replace(/\s+/g, '') + '_' + chosenGood[0][0],
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l5',
          prompt: '두 수를 더했을 때 <b>10이 되지 않는</b> 짝꿍을 찾아 고르세요.',
          speechText: '두 수를 더했을 때 10이 되지 않는 짝꿍을 찾아 고르세요.',
          visual: { type: 'expr-balance', left: '□ + △', right: '10', tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: bad,
          answerDisplay: bad,
          hints: [
            '10이 되는 짝꿍은 1+9, 2+8, 3+7, 4+6, 5+5예요.',
            '보기 네 개를 하나씩 더해 보세요.',
            bad + '은 10이 되지 않아요.'
          ],
          explanation: chosenGood.join(', ') + '은 모두 10이 되지만 ' + bad + '은 10이 되지 않습니다.',
          parentTip: '10의 보수(짝꿍)를 정확히 구분하는 연습은 다음 단원의 받아올림·받아내림 기초가 됩니다.'
        };
      }
    },
    {
      id: 'u12_2_v2_misc_eq_balance',
      lessonIds: ['1-2-u2-l2', '1-2-u2-l3'],
      level: 2,
      misconception: true,
      misconceptionCode: 'EQ_BALANCE_ERROR',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a10 = rng.int(2, 6);
        const a1 = rng.int(2, 5);
        const b = rng.int(2, 9 - a1);
        const sum = a10 * 10 + a1 + b; // ones <= 9
        const sum1 = sum % 10;
        const c = rng.int(1, sum1 - 1);
        const ans = sum - c; // same tens, no borrow
        const choices = H.buildNumChoices(rng, ans, [sum, sum + c <= 99 ? sum + c : ans + 2, ans - 1], { min: 10, max: 99 });
        return {
          fp: 'u12_2_v2_eb_' + (a10 * 10 + a1) + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l2',
          prompt: '양팔저울이 수평을 이루고 있습니다. <b>□</b> 안에 알맞은 수는 얼마인가요?',
          speechText: (a10 * 10 + a1) + ' 더하기 ' + b + '는 네모 더하기 ' + c + '와 같습니다. 네모는 얼마인가요?',
          visual: { type: 'expr-balance', left: (a10 * 10 + a1) + ' + ' + b, right: '□ + ' + c, tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 왼쪽 식 ' + (a10 * 10 + a1) + ' + ' + b + '를 계산하면 ' + sum + '이에요.',
            '오른쪽 □ + ' + c + '도 ' + sum + '이 되어야 해요.',
            sum + ' − ' + c + ' = ' + ans + '이므로 □ = ' + ans + '이에요.'
          ],
          explanation: '왼쪽 값이 ' + sum + '이므로 □ + ' + c + ' = ' + sum + '에서 □ = ' + sum + ' − ' + c + ' = ' + ans + '입니다.',
          parentTip: '등호 왼쪽 합(' + sum + ')을 그대로 □에 적지 않도록 양쪽 값이 같아야 함을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u12_2_v2_blank_vcalc',
      lessonIds: ['1-2-u2-l3'],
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
          fp: 'u12_2_v2_bv_' + a10 + '_' + a1 + '_' + b10 + '_' + b1 + '_' + (askOnes ? '1' : '10'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l3',
          prompt: '세로셈이 바르게 되도록 <b>□</b> 안에 알맞은 한 자리 숫자를 고르세요.',
          speechText: '세로셈의 빈칸에 알맞은 한 자리 숫자는 얼마인가요?',
          visual: { type: 'vertical-calc-work', op: '+', a: aStr, b: bStr, result: String(res) },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            askOnes ? '일의 자리만 살펴보세요: □ + ' + b1 + ' = ' + (a1 + b1) : '십의 자리만 살펴보세요: ' + a10 + ' + □ = ' + (a10 + b10),
            askOnes ? ((a1 + b1) + ' − ' + b1 + '을 계산해 보세요.') : ((a10 + b10) + ' − ' + a10 + '을 계산해 보세요.'),
            '□ 안에 알맞은 숫자는 ' + ans + '이에요.'
          ],
          explanation: askOnes
            ? ('일의 자리에서 □ + ' + b1 + ' = ' + (a1 + b1) + '이므로 □ = ' + ans + '입니다.')
            : ('십의 자리에서 ' + a10 + ' + □ = ' + (a10 + b10) + '이므로 □ = ' + ans + '입니다.'),
          parentTip: '세로셈 빈칸은 일의 자리와 십의 자리를 나누어 보면 쉽게 해결할 수 있습니다.'
        };
      }
    }
  ]);
})(window);
