/* =========================================================
   grades/g1/variants/1-2-u2-lv12.js · 1학년 2학기 2단원 [덧셈과 뺄셈(1)] 변형·오개념 Lv.1~2 (8종)
   - 2022 개정 동아출판 1-2 기준: 세 수의 덧셈·뺄셈(9 이하), 10이 되는 더하기, 10에서 빼기, 10을 만들어 더하기
   - 선행 금지: 두 자리 수 덧뺄셈(6단원), 받아올림/내림 일반식(4단원), 세로셈, ×·÷ 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('1-2-u2', [
    /* ==================== Lv.1 기본변형 (4종) ==================== */
    {
      id: 'u12_2_c22_v1_repr_tenframe_add',
      lessonIds: ['1-2-u2-l3'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const it = H.pickItem(rng, rng.pick(['fruit', 'snack', 'toy']));
        const a = rng.int(1, 9);
        const ans = 10 - a;
        const choices = H.buildNumChoices(rng, ans, [a, Math.min(9, ans + 1), Math.max(1, ans - 1)], { min: 1, max: 9 });
        return {
          fp: 'u12_2_c22_v1_tfa_' + it.kind + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l3',
          prompt: '10칸 틀의 빈칸을 채워 <b>10</b>이 되도록 덧셈식 <b>' + a + ' + □ = 10</b>을 완성할 때, □ 안에 알맞은 수는 얼마인가요?',
          speechText: a + ' 더하기 네모는 10일 때 네모에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: '➜',
            items: [
              { label: it.name + ' ' + a + '개', visual: { type: 'ten-frame', filled: a, total: 10, kind: it.kind } },
              { label: '10 만들기 식', visual: { type: 'expr-balance', left: a + ' + □', right: '10', tilt: 'even', centerMark: '=' } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '왼쪽 10칸 틀에서 비어 있는 칸 수를 세어 보세요.',
            a + '과 더해서 10이 되는 짝꿍 수는 ' + ans + '이에요.',
            '따라서 □ = ' + ans + '이에요.'
          ],
          explanation: '10칸 틀의 빈칸이 ' + ans + '칸이므로 ' + a + ' + ' + ans + ' = 10입니다.',
          parentTip: '10칸 틀의 빈칸 개수와 덧셈식의 □를 바로 연결해 10의 짝꿍을 익히게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_2_c22_v1_repr_make10_fast',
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
          fp: 'u12_2_c22_v1_m10_' + a + '_' + c + '_' + b,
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
      id: 'u12_2_c22_v1_misc_sub3_right_first',
      lessonIds: ['1-2-u2-l2'],
      level: 1,
      misconception: true,
      misconceptionCode: 'THREE_SUB_RIGHT_FIRST_U2',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a = rng.int(7, 9);
        const b = rng.int(3, 5);
        const c = rng.int(1, Math.min(b - 1, a - b - 1));
        const ans = a - b - c;
        const wrongBack = a - (b - c);
        const choices = H.buildNumChoices(rng, ans, [wrongBack, a - b, Math.min(9, ans + 1)], { min: 0, max: 9 });
        return {
          fp: 'u12_2_c22_v1_s3r_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l2',
          prompt: H.withJosa(name, '이/가') + ' <b>' + a + ' − ' + b + ' − ' + c + '</b>에서 뒤의 ' + b + ' − ' + c + '를 먼저 계산해 <b>' + wrongBack + '</b>이라고 틀렸습니다. 바른 답은 얼마인가요?',
          speechText: a + ' 빼기 ' + b + ' 빼기 ' + c + '를 앞에서부터 차례대로 계산하면 얼마인가요?',
          visual: { type: 'expr-balance', left: a + ' − ' + b + ' − ' + c, right: '□', tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '세 수의 뺄셈은 뒤에서부터 빼면 안 되고 앞에서부터 차례대로 빼야 해요!',
            '먼저 ' + a + ' − ' + b + ' = ' + (a - b) + '을 계산하세요.',
            '이어서 ' + (a - b) + ' − ' + c + ' = ' + ans + '이에요.'
          ],
          explanation: '앞에서부터 계산하면 ' + a + ' − ' + b + ' = ' + (a - b) + ', ' + (a - b) + ' − ' + c + ' = ' + ans + '입니다.',
          parentTip: '세 수의 뺄셈에서 뒤 두 수를 먼저 빼는 대표 오개념입니다. 앞 두 수 아래에 괄호선을 긋고 풀게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_2_c22_v1_misc_add3_skip_last',
      lessonIds: ['1-2-u2-l1'],
      level: 1,
      misconception: true,
      misconceptionCode: 'THREE_ADD_FORGET_THIRD',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a = rng.int(1, 4);
        const b = rng.int(1, 7 - a);
        const c = rng.int(1, 9 - a - b);
        const mid = a + b;
        const ans = mid + c;
        const choices = H.buildNumChoices(rng, ans, [mid, a + c, b + c], { min: 2, max: 9 });
        return {
          fp: 'u12_2_c22_v1_a3f_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l1',
          prompt: H.withJosa(name, '이/가') + ' <b>' + a + ' + ' + b + ' + ' + c + '</b>에서 앞의 두 수만 더하고 멈춰 <b>' + mid + '</b>이라고 틀렸습니다. 바르게 계산한 답은 얼마인가요?',
          speechText: a + ' 더하기 ' + b + ' 더하기 ' + c + '를 끝까지 계산하면 얼마인가요?',
          visual: { type: 'expr-balance', left: a + ' + ' + b + ' + ' + c, right: '□', tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '앞의 두 수를 더한 ' + mid + '에 마지막 수 ' + c + '를 마저 더해야 해요!',
            mid + ' + ' + c + '을 계산해 보세요.',
            '정답은 ' + ans + '이에요.'
          ],
          explanation: a + ' + ' + b + ' = ' + mid + '에서 끝나지 않고 마지막 ' + c + '를 더해 ' + mid + ' + ' + c + ' = ' + ans + '입니다.',
          parentTip: '중간 합을 구한 뒤 마지막 수를 빼먹는 실수가 잦습니다. 사용한 수에 체크 표시를 하게 해 주세요.'
        };
      }
    },

    /* ==================== Lv.2 유형변형 (4종) ==================== */
    {
      id: 'u12_2_c22_v2_misc_ten_pair',
      lessonIds: ['1-2-u2-l3'],
      level: 2,
      misconception: true,
      misconceptionCode: 'TEN_PAIR_ERROR_U2',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const goodPairs = ['1 + 9', '2 + 8', '3 + 7', '4 + 6', '5 + 5'];
        const badPairs = ['4 + 7', '3 + 6', '2 + 9', '6 + 5', '3 + 8'];
        const chosenGood = rng.shuffle(goodPairs).slice(0, 3);
        const bad = rng.pick(badPairs);
        const choices = H.buildConceptChoices(rng, bad, chosenGood);
        return {
          fp: 'u12_2_c22_v2_tp_' + bad.replace(/\s+/g, '') + '_' + chosenGood[0][0],
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l3',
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
          parentTip: '10의 보수(짝꿍)를 정확히 구분하는 연습은 4단원 받아올림·받아내림의 기초가 됩니다.'
        };
      }
    },
    {
      id: 'u12_2_c22_v2_misc_sub10_add',
      lessonIds: ['1-2-u2-l4'],
      level: 2,
      misconception: true,
      misconceptionCode: 'SUB10_ADD_CONFUSE',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const b = rng.int(2, 8);
        const ans = 10 - b;
        const wrongAdd = 10 + b;
        const choices = H.buildNumChoices(rng, ans, [wrongAdd, b, Math.min(9, ans + 1)], { min: 1, max: 19 });
        return {
          fp: 'u12_2_c22_v2_s10a_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l4',
          prompt: H.withJosa(name, '이/가') + ' <b>10 − ' + b + '</b>를 덧셈으로 잘못 보고 <b>' + wrongAdd + '</b>이라고 적었습니다. 바른 답은 얼마인가요?',
          speechText: '10 빼기 ' + b + '의 바른 답은 얼마인가요?',
          visual: { type: 'part-whole', whole: 10, a: b, b: null },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '빼기(−) 기호를 잘 보세요! 10에서 ' + b + '를 덜어 내야 해요.',
            '10은 ' + b + '과 ' + ans + '으로 가를 수 있어요.',
            '따라서 10 − ' + b + ' = ' + ans + '이에요.'
          ],
          explanation: '10에서 ' + b + '를 빼면 10의 짝꿍 수인 ' + ans + '이 됩니다.',
          parentTip: '10 − ' + b + '와 10 + ' + b + '의 기호를 혼동하지 않도록 연산 기호에 동그라미 치는 습관을 들여 주세요.'
        };
      }
    },
    {
      id: 'u12_2_c22_v2_misc_make10_wrong_pair',
      lessonIds: ['1-2-u2-l5'],
      level: 2,
      misconception: true,
      misconceptionCode: 'MAKE10_WRONG_GROUP',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a = rng.int(2, 4);
        const b = 10 - a;
        let c = rng.int(2, 8);
        while (c === a || c === b) c = (c % 7) + 2;
        const ans = 10 + c;
        const wrongAns = 10 + b;
        const choices = H.buildNumChoices(rng, ans, [wrongAns, 10 + a, ans - 1], { min: 11, max: 19 });
        return {
          fp: 'u12_2_c22_v2_mwp_' + a + '_' + c + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l5',
          prompt: H.withJosa(name, '이/가') + ' <b>' + a + ' + ' + c + ' + ' + b + '</b>에서 앞의 두 수를 10으로 착각해 <b>' + wrongAns + '</b>이라고 틀렸습니다. 바른 답은 얼마인가요?',
          speechText: a + ' 더하기 ' + c + ' 더하기 ' + b + '를 바르게 계산하면 얼마인가요?',
          visual: { type: 'expr-balance', left: a + ' + ' + c + ' + ' + b, right: '□', tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            a + ' + ' + c + ' = ' + (a + c) + '이어서 10이 아니에요!',
            '더해서 10이 되는 두 수는 양 끝의 ' + a + '과 ' + b + '예요.',
            '10 + ' + c + ' = ' + ans + '이에요.'
          ],
          explanation: a + ' + ' + b + ' = 10이고 남은 수 ' + c + '를 더하면 10 + ' + c + ' = ' + ans + '입니다.',
          parentTip: '세 수의 덧셈에서 무조건 앞 두 수가 10이 아니라, 떨어진 두 수(' + a + ', ' + b + ')가 10이 될 수 있음을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_2_c22_v2_balance_eq10',
      lessonIds: ['1-2-u2-l3', '1-2-u2-l5'],
      level: 2,
      patternType: 'blank-shift',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(1, 8);
        const b = 10 - a;
        const c = rng.int(2, 8);
        const total = 10 + c;
        const d = rng.int(1, 8);
        const ans = 10 - d;
        const choices = H.buildNumChoices(rng, ans, [c, d, total], { min: 1, max: 19 });
        return {
          fp: 'u12_2_c22_v2_beq_' + a + '_' + c + '_' + d,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l5',
          prompt: '양팔저울이 수평을 이루도록 <b>□</b> 안에 알맞은 수를 고르세요.',
          speechText: a + ' 더하기 ' + b + ' 더하기 ' + c + '는 ' + d + ' 더하기 네모 더하기 ' + c + '와 같습니다. 네모는 얼마인가요?',
          visual: { type: 'expr-balance', left: a + ' + ' + b + ' + ' + c, right: d + ' + □ + ' + c, tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '왼쪽 식에서 ' + a + ' + ' + b + ' = 10이므로 전체 합은 ' + total + '이에요.',
            '오른쪽 식에서도 ' + d + ' + □가 10이 되어야 양쪽이 같아져요!',
            d + ' + ' + ans + ' = 10이므로 □ = ' + ans + '이에요.'
          ],
          explanation: '양쪽에 공통으로 ' + c + '가 더해져 있으므로 ' + d + ' + □ = 10에서 □ = ' + ans + '입니다.',
          parentTip: '양쪽 식의 구조를 비교해 10의 짝꿍으로 바로 찾는 감각을 길러 주세요.'
        };
      }
    }
  ]);
})(window);
