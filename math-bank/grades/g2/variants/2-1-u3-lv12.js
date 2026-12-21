/* =========================================================
   js/variants/2-1-u3-lv12.js · 2학년 1학기 3단원 [덧셈과 뺄셈] 변형·오개념 Lv.1~2 (8종)
   - 선행 금지: 세 자리±세 자리, 100−두 자리, 음수 결과, ×·÷ 기호 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  MathBank.helpers.registerVariants('2-1-u3', [
    /* ==================== Lv.1 기본변형 (4종) ==================== */
    {
      id: 'u21_3_v1_misc_drop_hundreds',
      lessonIds: ['2-1-u3-l3'],
      level: 1,
      misconception: true,
      misconceptionCode: 'ADD_CARRY_DROP_100',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a10 = rng.int(5, 8);
        const b10 = rng.int(5, 8);
        const a1 = rng.int(4, 9);
        const b1 = rng.int(10 - a1, 9);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a + b;
        const wrongDrop100 = ans - 100;
        const wrongNoCarry10 = ans - 10;
        const choices = H.buildNumChoices(rng, ans, [wrongDrop100, wrongNoCarry10, ans + 10], { min: 10, max: 199 });
        return {
          fp: 'u21_3_v1_dh_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l3',
          prompt: H.withJosa(name, '이/가') + ' 십의 자리에서 백의 자리로 받아올림한 1을 빠뜨려 <b>' + wrongDrop100 + '</b>이라고 틀렸습니다. 바른 답은 얼마인가요?',
          visual: {
            type: 'vertical-calc-work',
            label: name + '의 풀이',
            op: '+',
            a: String(a),
            b: String(b),
            result: String(wrongDrop100),
            wrong: true
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리 ' + a1 + ' + ' + b1 + ' = ' + (a1 + b1) + ' (십의 자리로 1 올림)',
            '십의 자리 1 + ' + a10 + ' + ' + b10 + ' = ' + (1 + a10 + b10) + '으로 10을 넘어요!',
            '백의 자리에 1을 꼭 써야 하므로 답은 ' + ans + '이에요.'
          ],
          explanation: '십의 자리 합이 ' + (1 + a10 + b10) + '이므로 백의 자리로 1을 받아올려 ' + ans + '이 됩니다.',
          parentTip: '합이 100을 넘는 두 자리 수 덧셈에서 백의 자리 1을 빠뜨리거나 일의 자리 올림을 놓치는 실수를 점검해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_v1_misc_align_left',
      lessonIds: ['2-1-u3-l1'],
      level: 1,
      misconception: true,
      misconceptionCode: 'ALIGN_LEFT_CARRY',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a10 = rng.int(2, 4);
        const a1 = rng.int(5, 9);
        const b = rng.int(10 - a1, 5);
        const a = a10 * 10 + a1;
        const ans = a + b;
        const wrongAlign = (a10 + b) * 10 + a1;
        const choices = H.buildNumChoices(rng, ans, [wrongAlign, ans - 10, ans + 10], { min: 10, max: 120 });
        return {
          fp: 'u21_3_v1_al_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l1',
          prompt: H.withJosa(name, '이/가') + ' ' + b + '를 십의 자리 아래에 잘못 맞춰 <b>' + wrongAlign + '</b>이라고 틀렸습니다. 자리를 바르게 맞추어 계산한 답은 얼마인가요?',
          visual: {
            type: 'vertical-calc-work',
            label: name + '의 풀이',
            op: '+',
            a: String(a),
            b: String(b),
            result: String(wrongAlign),
            alignError: 'left',
            wrong: true
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            b + '는 일의 자리 숫자이므로 ' + a1 + ' 아래에 맞춰 써야 해요.',
            '일의 자리 ' + a1 + ' + ' + b + ' = ' + (a1 + b) + ' (십의 자리로 1 올림)',
            '십의 자리 ' + a10 + ' + 1 = ' + (a10 + 1) + '이므로 답은 ' + ans + '이에요.'
          ],
          explanation: b + '를 일의 자리 ' + a1 + ' 아래에 맞추어 계산하면 ' + a + ' + ' + b + ' = ' + ans + '입니다.',
          parentTip: '자릿수가 다른 두 수를 세로셈할 때 오른쪽(일의 자리)부터 줄을 맞추는지 꼭 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_v1_misc_add_over100_nocarry',
      lessonIds: ['2-1-u3-l3'],
      level: 1,
      misconception: true,
      misconceptionCode: 'ADD_OVER100_NO_ONES_CARRY',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a10 = rng.int(5, 9);
        const b10 = rng.int(Math.max(2, 10 - a10), 8);
        const a1 = rng.int(4, 9);
        const b1 = rng.int(10 - a1, 9);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a + b;
        const wrongNoCarry = ans - 10;
        if (wrongNoCarry < 100) return null;
        const choices = H.buildNumChoices(rng, ans, [wrongNoCarry, ans - 100, ans + 10], { min: 10, max: 199 });
        return {
          fp: 'u21_3_v1_o100nc_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l3',
          prompt: H.withJosa(name, '이/가') + ' 일의 자리에서 받아올림한 1을 십의 자리에 더하지 않아 <b>' + wrongNoCarry + '</b>이라고 틀렸습니다. 바른 답은 얼마인가요?',
          visual: {
            type: 'vertical-calc-work',
            label: name + '의 풀이',
            op: '+',
            a: String(a),
            b: String(b),
            result: String(wrongNoCarry),
            wrong: true
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리 ' + a1 + ' + ' + b1 + ' = ' + (a1 + b1) + '이므로 십의 자리로 1을 꼭 올려야 해요!',
            '십의 자리: ' + a10 + ' + ' + b10 + ' + 1 = ' + (a10 + b10 + 1),
            '따라서 바른 답은 ' + ans + '이에요.'
          ],
          explanation: '일의 자리 올림 1을 포함하면 ' + a + ' + ' + b + ' = ' + ans + '입니다.',
          parentTip: '익힘 39쪽 3번처럼 95+27=112 같이 일의 자리 올림을 누락한 대표 오개념을 교정해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_v1_misc_sub_align_left',
      lessonIds: ['2-1-u3-l4'],
      level: 1,
      misconception: true,
      misconceptionCode: 'SUB_ALIGN_LEFT_BORROW',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a10 = rng.int(6, 9);
        const a1 = rng.int(1, 5);
        const maxB = Math.min(9, a10 - 1);
        if (a1 + 1 > maxB) return null;
        const b = rng.int(a1 + 1, maxB);
        const a = a10 * 10 + a1;
        const ans = a - b;
        const wrongAlign = (a10 - b) * 10 + a1;
        if (wrongAlign <= 0) return null;
        const choices = H.buildNumChoices(rng, ans, [wrongAlign, ans + 10, ans - 10], { min: 10, max: 99 });
        return {
          fp: 'u21_3_v1_sal_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l4',
          prompt: H.withJosa(name, '이/가') + ' ' + b + '를 십의 자리 아래에 잘못 맞춰 <b>' + wrongAlign + '</b>이라고 틀렸습니다. 자리를 바르게 맞추어 계산한 답은 얼마인가요?',
          visual: {
            type: 'vertical-calc-work',
            label: name + '의 풀이',
            op: '−',
            a: String(a),
            b: String(b),
            result: String(wrongAlign),
            alignError: 'left',
            wrong: true
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            b + '는 한 자리 수이므로 일의 자리 ' + a1 + ' 아래에 맞춰 써야 해요.',
            '일의 자리 ' + a1 + '에서 ' + b + '을 뺄 수 없어 10을 받아내림하면 ' + (10 + a1) + ' − ' + b + ' = ' + (10 + a1 - b),
            '십의 자리는 1 작아져 ' + (a10 - 1) + '이므로 바른 답은 ' + ans + '이에요.'
          ],
          explanation: b + '를 일의 자리 ' + a1 + ' 아래에 맞추어 계산하면 ' + a + ' − ' + b + ' = ' + ans + '입니다.',
          parentTip: '두 자리 수 − 한 자리 수 세로셈에서도 오른쪽(일의 자리)부터 맞추어 쓰도록 확인해 주세요.'
        };
      }
    },

    /* ==================== Lv.2 유형변형 (4종) ==================== */
    {
      id: 'u21_3_v2_misc_zero_ones',
      lessonIds: ['2-1-u3-l5'],
      level: 2,
      misconception: true,
      misconceptionCode: 'SUB_ZERO_ONES_ERROR',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a10 = rng.int(5, 9);
        const b10 = rng.int(1, a10 - 2);
        const b1 = rng.int(2, 8);
        const a = a10 * 10;
        const b = b10 * 10 + b1;
        const ans = a - b;
        const wrongZero = (a10 - b10) * 10 + b1;
        const choices = H.buildNumChoices(rng, ans, [wrongZero, ans + 10, ans - 10], { min: 10, max: 99 });
        return {
          fp: 'u21_3_v2_zo_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l5',
          prompt: H.withJosa(name, '이/가') + ' 일의 자리에서 0 − ' + ko.w(b1, '을/를') + ' ' + ko.w(b1, '으로/로') + ' 잘못 계산해 <b>' + wrongZero + '</b>이라고 틀렸습니다. 바른 답은 얼마인가요?',
          visual: {
            type: 'vertical-calc-work',
            label: name + '의 풀이',
            op: '−',
            a: String(a),
            b: String(b),
            result: String(wrongZero),
            wrong: true
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '0에서 ' + b1 + '을 뺄 수 없으므로 ' + b1 + '을 그대로 내려 쓰면 안 돼요!',
            '십의 자리 ' + a10 + '에서 10을 받아내리면 일의 자리는 10 − ' + b1 + ' = ' + (10 - b1) + '이에요.',
            '십의 자리는 ' + (a10 - 1) + ' − ' + b10 + ' = ' + (a10 - 1 - b10) + '이므로 ' + ans + '이에요.'
          ],
          explanation: '십의 자리에서 10을 받아내려 10 − ' + b1 + ' = ' + (10 - b1) + ', 십의 자리 ' + (a10 - 1) + ' − ' + b10 + ' = ' + (a10 - 1 - b10) + '이므로 ' + ans + '입니다.',
          parentTip: '60 − 24 = 44처럼 일의 자리가 0일 때 빼는 수를 그대로 내려 적는 대표 오개념을 교정해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_v2_misc_sub_abs',
      lessonIds: ['2-1-u3-l6'],
      level: 2,
      misconception: true,
      misconceptionCode: 'SUB_BORROW_ABS_OR_NODEC',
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
        const ans = a - b;
        const wrongAbs = (a10 - b10) * 10 + (b1 - a1);
        const wrongNoDec = ans + 10;
        const choices = H.buildNumChoices(rng, ans, [wrongAbs, wrongNoDec, ans - 1], { min: 10, max: 99 });
        return {
          fp: 'u21_3_v2_sa_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l6',
          prompt: H.withJosa(name, '이/가') + ' 받아내림을 하지 않고 큰 수에서 작은 수를 빼서 <b>' + wrongAbs + '</b>이라고 틀렸습니다. 바른 답은 얼마인가요?',
          visual: {
            type: 'vertical-calc-work',
            label: name + '의 풀이',
            op: '−',
            a: String(a),
            b: String(b),
            result: String(wrongAbs),
            wrong: true
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리 ' + a1 + '에서 ' + b1 + '을 뺄 수 없으니 십의 자리에서 10을 빌려와요.',
            '일의 자리: ' + (10 + a1) + ' − ' + b1 + ' = ' + (10 + a1 - b1),
            '십의 자리: ' + (a10 - 1) + ' − ' + b10 + ' = ' + (a10 - 1 - b10) + '이므로 ' + ans + '이에요.'
          ],
          explanation: '십의 자리에서 10을 받아내림하면 ' + a + ' − ' + b + ' = ' + ans + '입니다.',
          parentTip: '일의 자리 절댓값 오류(' + wrongAbs + ')와 십의 자리 미차감 오류(' + wrongNoDec + ')를 함께 구분할 수 있게 지도해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_v2_misc_three_order',
      lessonIds: ['2-1-u3-l7'],
      level: 2,
      misconception: true,
      misconceptionCode: 'THREE_MIX_ORDER_ERROR',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a = rng.int(60, 88);
        const b = rng.int(16, 29);
        const c = rng.int(12, 24);
        const wrongBack = a - (b + c);
        if (wrongBack < 2) return null;
        const ans = a - b + c;
        const choices = H.buildNumChoices(rng, ans, [wrongBack, a - b, ans - 10], { min: 1, max: 120 });
        return {
          fp: 'u21_3_v2_to_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l7',
          prompt: H.withJosa(name, '이/가') + ' <b>' + a + ' − ' + b + ' + ' + c + '</b>에서 뒤의 ' + b + ' + ' + c + '를 먼저 계산해 <b>' + wrongBack + '</b>이라고 틀렸습니다. 바른 답은 얼마인가요?',
          visual: { type: 'expr-balance', left: a + ' − ' + b + ' + ' + c, right: '□', tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '덧셈과 뺄셈이 섞여 있을 때는 앞에서부터 차례대로 계산해요.',
            '먼저 ' + a + ' − ' + b + ' = ' + (a - b) + '을 구하세요.',
            (a - b) + ' + ' + c + ' = ' + ans + '이에요.'
          ],
          explanation: '앞에서부터 계산하면 ' + a + ' − ' + b + ' = ' + (a - b) + ', ' + (a - b) + ' + ' + c + ' = ' + ans + '입니다.',
          parentTip: '세 수의 혼합 계산에서 뒤쪽 덧셈을 먼저 하면 오답(' + wrongBack + ')이 나옵니다. 앞에서부터 순서대로 풀게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_v2_balance_eq',
      lessonIds: ['2-1-u3-l9', '2-1-u3-l10'],
      level: 2,
      patternType: 'blank-shift',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(27, 48);
        const b = rng.int(16, 35);
        const sum = a + b;
        const c = rng.int(15, 34);
        const ans = sum - c;
        const choices = H.buildNumChoices(rng, ans, [sum, ans + 10, Math.max(10, ans - 10)], { min: 10, max: 120 });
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
            '왼쪽 식 ' + a + ' + ' + b + ' = ' + sum + '을 먼저 구하세요.',
            '오른쪽 □ + ' + c + '도 ' + sum + '이 되어야 저울이 수평이 돼요.',
            '□ = ' + sum + ' − ' + c + ' = ' + ans + '이에요.'
          ],
          explanation: '왼쪽 합이 ' + sum + '이므로 □ = ' + sum + ' − ' + c + ' = ' + ans + '입니다.',
          parentTip: '등호 양쪽의 값이 같음을 이용해 □를 역산으로 구하는 연습입니다.'
        };
      }
    }
  ]);
})(window);
