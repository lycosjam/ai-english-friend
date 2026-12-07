/* =========================================================
   js/variants/1-2-u6-lv12.js · 1학년 2학기 6단원 [덧셈과 뺄셈(3)] 변형·오개념 Lv.1~2 (8종)
   - 선행 금지: 세 자리 수(100 초과), 차 0 미만, ×·÷ 기호 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('1-2-u6', [
    /* ==================== Lv.1 기본변형 (4종) ==================== */
    {
      id: 'u12_6_v1_repr_carry_ones',
      lessonIds: ['1-2-u6-l1'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a10 = rng.int(2, 7);
        const a1 = rng.int(4, 9);
        const b = rng.int(10 - a1, 9);
        const a = a10 * 10 + a1;
        const ans = a + b;
        const choices = H.buildNumChoices(rng, ans, [ans - 10, ans + 10, ans - 1], { min: 10, max: 99 });
        return {
          fp: 'u12_6_v1_co_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l1',
          prompt: '받아올림 표시가 된 세로셈을 보고 <b>' + a + ' + ' + b + '</b>의 값을 구하세요.',
          speechText: a + ' 더하기 ' + b + '는 얼마인가요?',
          visual: { type: 'vertical-calc-work', op: '+', a: String(a), b: String(b), carries: ['1', ''] },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리 ' + a1 + ' + ' + b + ' = ' + (a1 + b) + '이므로 십의 자리로 1을 받아올려요.',
            '십의 자리는 ' + a10 + ' + 1 = ' + (a10 + 1) + '이에요.',
            '따라서 ' + a + ' + ' + b + ' = ' + ans + '이에요.'
          ],
          explanation: '일의 자리 ' + a1 + ' + ' + b + ' = ' + (a1 + b) + '에서 1을 받아올리면 십의 자리는 ' + (a10 + 1) + ', 일의 자리는 ' + ((a1 + b) % 10) + '이므로 ' + ans + '입니다.',
          parentTip: '십의 자리 위에 적힌 받아올림 1을 빼먹지 않고 더하는 연습을 시켜 주세요.'
        };
      }
    },
    {
      id: 'u12_6_v1_repr_borrow_mark',
      lessonIds: ['1-2-u6-l3', '1-2-u6-l4'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a10 = rng.int(4, 9);
        const b10 = rng.int(1, a10 - 2);
        const a1 = rng.int(1, 6);
        const b1 = rng.int(a1 + 1, 9);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a - b;
        const choices = H.buildNumChoices(rng, ans, [ans + 10, (a10 - b10) * 10 + (b1 - a1), ans - 1], { min: 10, max: 99 });
        return {
          fp: 'u12_6_v1_bm_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l4',
          prompt: '십의 자리에서 10을 받아내린 세로셈을 보고 <b>' + a + ' − ' + b + '</b>의 값을 구하세요.',
          speechText: a + ' 빼기 ' + b + '는 얼마인가요?',
          visual: {
            type: 'vertical-calc-work',
            op: '−',
            a: String(a),
            b: String(b),
            carries: [String(a10 - 1), '10'],
            strikeCols: [0]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리는 10 + ' + a1 + ' = ' + (10 + a1) + '에서 ' + b1 + '을 빼요.',
            '십의 자리는 1 줄어든 ' + (a10 - 1) + '에서 ' + b10 + '을 빼요.',
            '일의 자리 ' + (10 + a1 - b1) + ', 십의 자리 ' + (a10 - 1 - b10) + '이므로 ' + ans + '이에요.'
          ],
          explanation: '일의 자리 ' + (10 + a1) + ' − ' + b1 + ' = ' + (10 + a1 - b1) + ', 십의 자리 ' + (a10 - 1) + ' − ' + b10 + ' = ' + (a10 - 1 - b10) + '이므로 ' + ans + '입니다.',
          parentTip: '빗금이 그어진 십의 자리 숫자 대신 위에 적힌 ' + (a10 - 1) + '에서 빼야 함을 강조해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_v1_misc_add_no_carry',
      lessonIds: ['1-2-u6-l1', '1-2-u6-l2'],
      level: 1,
      misconception: true,
      misconceptionCode: 'ADD_NO_CARRY',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a10 = rng.int(2, 5);
        const b10 = rng.int(1, 8 - a10);
        const a1 = rng.int(4, 9);
        const b1 = rng.int(10 - a1, 9);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a + b;
        const wrongNoCarry = ans - 10;
        const choices = H.buildNumChoices(rng, ans, [wrongNoCarry, ans + 10, ans - 1], { min: 10, max: 99 });
        return {
          fp: 'u12_6_v1_anc_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l2',
          prompt: H.withJosa(name, '이/가') + ' 받아올림한 1을 십의 자리에 더하지 않아 <b>' + wrongNoCarry + '</b>이라고 틀렸습니다. 바른 답은 얼마인가요?',
          speechText: a + ' 더하기 ' + b + '를 바르게 계산하면 얼마인가요?',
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
            '일의 자리 ' + a1 + ' + ' + b1 + ' = ' + (a1 + b1) + '이므로 십의 자리로 1이 올라가요.',
            '십의 자리는 ' + a10 + ' + ' + b10 + '에 받아올림 1을 꼭 더해야 해요.',
            a10 + ' + ' + b10 + ' + 1 = ' + (a10 + b10 + 1) + '이므로 답은 ' + ans + '이에요.'
          ],
          explanation: '일의 자리에서 받아올림한 1을 십의 자리에 더해 ' + a10 + ' + ' + b10 + ' + 1 = ' + (a10 + b10 + 1) + '이 되므로 ' + ans + '입니다.',
          parentTip: '받아올림 1을 빠뜨려 정확히 10 작게 적는 실수가 가장 흔합니다. 작은 1을 위에 적고 동그라미 치게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_v1_misc_habit_carry',
      lessonIds: ['1-2-u6-l2'],
      level: 1,
      misconception: true,
      misconceptionCode: 'HABIT_EXTRA_CARRY',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a10 = rng.int(2, 5);
        const b10 = rng.int(1, 7 - a10);
        const a1 = rng.int(2, 5);
        const b1 = rng.int(1, 9 - a1);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a + b;
        const wrongHabit = ans + 10;
        const choices = H.buildNumChoices(rng, ans, [wrongHabit, ans - 10, ans + 1], { min: 10, max: 99 });
        return {
          fp: 'u12_6_v1_hc_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l2',
          prompt: H.withJosa(name, '이/가') + ' 받아올림이 없는 덧셈인데도 습관적으로 1을 올려 <b>' + wrongHabit + '</b>이라고 틀렸습니다. 바른 답은 얼마인가요?',
          speechText: a + ' 더하기 ' + b + '를 바르게 계산하면 얼마인가요?',
          visual: {
            type: 'vertical-calc-work',
            label: name + '의 풀이',
            op: '+',
            a: String(a),
            b: String(b),
            carries: ['1', ''],
            result: String(wrongHabit),
            wrong: true
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리 ' + a1 + ' + ' + b1 + ' = ' + (a1 + b1) + '은 10보다 작아요.',
            '10이 넘지 않으므로 십의 자리로 1을 받아올리면 안 돼요!',
            '십의 자리는 그대로 ' + a10 + ' + ' + b10 + ' = ' + (a10 + b10) + '이므로 ' + ans + '이에요.'
          ],
          explanation: '일의 자리 합이 ' + (a1 + b1) + '으로 10보다 작아 받아올림이 없으므로 ' + a + ' + ' + b + ' = ' + ans + '입니다.',
          parentTip: '받아올림 단원을 집중 연습하다 보면 올림이 없는 문제에도 습관적으로 1을 더하는 경우가 많습니다.'
        };
      }
    },

    /* ==================== Lv.2 유형변형 (4종) ==================== */
    {
      id: 'u12_6_v2_misc_sub_no_dec',
      lessonIds: ['1-2-u6-l3', '1-2-u6-l4'],
      level: 2,
      misconception: true,
      misconceptionCode: 'SUB_NO_BORROW_DEC',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a10 = rng.int(4, 8);
        const b10 = rng.int(1, a10 - 2);
        const a1 = rng.int(1, 6);
        const b1 = rng.int(a1 + 1, 9);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a - b;
        const wrongNoDec = ans + 10;
        const choices = H.buildNumChoices(rng, ans, [wrongNoDec, (a10 - b10) * 10 + (b1 - a1), ans - 10], { min: 10, max: 99 });
        return {
          fp: 'u12_6_v2_snd_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l4',
          prompt: H.withJosa(name, '이/가') + ' 받아내림을 하고도 십의 자리를 1 줄이지 않아 <b>' + wrongNoDec + '</b>이라고 틀렸습니다. 바른 답은 얼마인가요?',
          speechText: a + ' 빼기 ' + b + '를 바르게 계산하면 얼마인가요?',
          visual: {
            type: 'vertical-calc-work',
            label: name + '의 풀이',
            op: '−',
            a: String(a),
            b: String(b),
            result: String(wrongNoDec),
            wrong: true
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리에서 10을 빌려왔으니 십의 자리 ' + a10 + '은 ' + (a10 - 1) + '로 줄어들어요.',
            '십의 자리: ' + (a10 - 1) + ' − ' + b10 + ' = ' + (a10 - 1 - b10),
            '따라서 ' + a + ' − ' + b + ' = ' + ans + '이에요.'
          ],
          explanation: '십의 자리에서 10을 빌려주었으므로 ' + (a10 - 1) + ' − ' + b10 + ' = ' + (a10 - 1 - b10) + '이 되어 답은 ' + ans + '입니다.',
          parentTip: '받아내림 후 십의 자리를 1 줄이지 않아 10 크게 답하는 실수가 매우 흔합니다.'
        };
      }
    },
    {
      id: 'u12_6_v2_misc_sub_abs',
      lessonIds: ['1-2-u6-l4'],
      level: 2,
      misconception: true,
      misconceptionCode: 'SUB_ABS_ONES',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a10 = rng.int(5, 9);
        const b10 = rng.int(1, a10 - 2);
        const a1 = rng.int(1, 4);
        const b1 = rng.int(a1 + 2, 9);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a - b;
        const wrongAbs = (a10 - b10) * 10 + (b1 - a1);
        const choices = H.buildNumChoices(rng, ans, [wrongAbs, ans + 10, ans - 1], { min: 10, max: 99 });
        return {
          fp: 'u12_6_v2_sa_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l4',
          prompt: H.withJosa(name, '이/가') + ' 일의 자리를 거꾸로 ' + b1 + ' − ' + a1 + '로 계산해 <b>' + wrongAbs + '</b>이라고 틀렸습니다. 바른 답은 얼마인가요?',
          speechText: a + ' 빼기 ' + b + '를 바르게 계산하면 얼마인가요?',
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
            '일의 자리 ' + a1 + '에서 ' + b1 + '을 뺄 수 없으므로 거꾸로 빼면 안 돼요!',
            '십의 자리에서 10을 받아내려 ' + (10 + a1) + ' − ' + b1 + ' = ' + (10 + a1 - b1) + '을 구해요.',
            '십의 자리는 ' + (a10 - 1) + ' − ' + b10 + ' = ' + (a10 - 1 - b10) + '이므로 ' + ans + '이에요.'
          ],
          explanation: '받아내림하여 일의 자리 ' + (10 + a1) + ' − ' + b1 + ' = ' + (10 + a1 - b1) + ', 십의 자리 ' + (a10 - 1) + ' − ' + b10 + ' = ' + (a10 - 1 - b10) + '이므로 ' + ans + '입니다.',
          parentTip: '아래 숫자에서 위 숫자를 빼는 절댓값 오개념을 교정하는 핵심 문제입니다.'
        };
      }
    },
    {
      id: 'u12_6_v2_misc_blank_sub_rev',
      lessonIds: ['1-2-u6-l5'],
      level: 2,
      misconception: true,
      misconceptionCode: 'BLANK_SUB_REV_ERROR',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a10 = rng.int(1, 3);
        const b10 = rng.int(a10 + 1, 7 - a10);
        const a1 = rng.int(5, 9);
        const b1 = rng.int(10 - a1, 9);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a + b; // <= 99
        const trapSub = Math.abs(b - a);
        const choices = H.buildNumChoices(rng, ans, [trapSub, ans - 10, ans + 10 <= 99 ? ans + 10 : ans - 1], { min: 1, max: 99 });
        return {
          fp: 'u12_6_v2_bsr_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l5',
          prompt: H.withJosa(name, '이/가') + ' <b>□ − ' + a + ' = ' + b + '</b>을 ' + b + ' − ' + a + ' = ' + trapSub + '으로 잘못 풀었습니다. □ 안에 알맞은 수는 얼마인가요?',
          speechText: '네모 빼기 ' + a + '는 ' + b + '와 같습니다. 네모 안에 알맞은 수는 얼마인가요?',
          visual: { type: 'expr-balance', left: '□ − ' + a, right: String(b), tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '□에서 ' + a + '를 뺐더니 ' + b + '가 남았어요. □는 ' + b + '보다 더 큰 수예요!',
            '빼낸 ' + a + '과 남은 ' + b + '를 더해야 처음 수 □가 나와요.',
            a + ' + ' + b + ' = ' + ans + '이에요.'
          ],
          explanation: '□ − ' + a + ' = ' + b + '에서 □는 전체 수이므로 ' + b + ' + ' + a + ' = ' + ans + '입니다.',
          parentTip: '식에 "−" 기호가 보인다고 무조건 빼는 실수가 흔합니다. □가 가장 큰 수인지 먼저 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_v2_balance_carry',
      lessonIds: ['1-2-u6-l5'],
      level: 2,
      patternType: 'blank-shift',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a10 = rng.int(2, 4);
        const b10 = rng.int(1, 3);
        const a1 = rng.int(5, 9);
        const b1 = rng.int(10 - a1, 9);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const sum = a + b;
        const c = rng.int(12, Math.min(39, sum - 15));
        const ans = sum - c;
        const choices = H.buildNumChoices(rng, ans, [sum, ans + 10 <= 99 ? ans + 10 : ans - 2, Math.max(10, ans - 10)], { min: 10, max: 99 });
        return {
          fp: 'u12_6_v2_bc_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l5',
          prompt: '양팔저울이 수평을 이루고 있습니다. <b>□</b> 안에 알맞은 수는 얼마인가요?',
          speechText: a + ' 더하기 ' + b + '는 네모 더하기 ' + c + '와 같습니다. 네모는 얼마인가요?',
          visual: { type: 'expr-balance', left: a + ' + ' + b, right: '□ + ' + c, tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 왼쪽 식 ' + a + ' + ' + b + ' = ' + sum + '을 구하세요.',
            '오른쪽 □ + ' + c + '도 ' + sum + '이 되어야 해요.',
            '□ = ' + sum + ' − ' + c + ' = ' + ans + '이에요.'
          ],
          explanation: '왼쪽 값이 ' + sum + '이므로 □ = ' + sum + ' − ' + c + ' = ' + ans + '입니다.',
          parentTip: '왼쪽 합을 구한 뒤 뺄셈으로 □를 구하는 2단계 등식 연습입니다.'
        };
      }
    }
  ]);
})(window);
