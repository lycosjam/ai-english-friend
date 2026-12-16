/* =========================================================
   grades/g1/variants/1-2-u4-lv12.js · 1학년 2학기 4단원 [덧셈과 뺄셈(2)] 변형·오개념 Lv.1~2 (8종)
   - 2022 개정 동아출판 1-2 기준: 받아올림 (몇)+(몇), 여러 가지 덧셈, 받아내림 (십몇)−(몇), 여러 가지 뺄셈
   - 선행 금지: 세로셈, 두 자리 수끼리 받아올림·받아내림, 세 수 받아올림·받아내림, ×·÷ 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('1-2-u4', [
    /* ==================== Lv.1 기본변형 (4종) ==================== */
    {
      id: 'u12_4_v1_repr_bridge_add',
      lessonIds: ['1-2-u4-l1', '1-2-u4-l2'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a = rng.int(6, 9);
        const need = 10 - a;
        const b = rng.int(need + 1, 9);
        const rem = b - need;
        const sum = a + b;
        const choices = H.buildNumChoices(rng, need, [rem, b, Math.max(1, need - 1)], { min: 1, max: 9 });
        return {
          fp: 'u12_4_v1_ba_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l2',
          prompt: '<b>10을 만들어 더하기</b> 그림입니다. <b>?</b>에 알맞은 수는 얼마인가요?',
          speechText: a + ' 더하기 ' + b + '를 10을 만들어 더할 때 물음표에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'ten-make-bridge',
            mode: 'add-front',
            a: a,
            b: b,
            splitA: '?',
            splitB: rem,
            tenBox: 10,
            answer: sum
          },
          inputType: 'choice',
          choices: choices,
          answer: String(need),
          answerDisplay: String(need),
          hints: [
            '앞의 수 ' + a + '에 몇을 더하면 10이 될까요?',
            b + '를 ?와 ' + rem + '으로 갈랐어요.',
            a + ' + ' + need + ' = 10이므로 ? = ' + need + '이에요.'
          ],
          explanation: a + '에 ' + need + '를 더하면 10이 되므로 ' + b + '를 ' + need + '과 ' + rem + '으로 갈라 계산합니다. 따라서 ? = ' + need + '입니다.',
          parentTip: '10이 되는 짝꿍을 먼저 떠올려 뒤의 수를 가르는 연습을 시켜 주세요.'
        };
      }
    },
    {
      id: 'u12_4_v1_repr_bridge_sub',
      lessonIds: ['1-2-u4-l4', '1-2-u4-l5'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const o = rng.int(1, 7);
        const b = rng.int(o + 1, 9);
        const a = 10 + o;
        const tenDiff = 10 - b;
        const ans = tenDiff + o;
        const choices = H.buildNumChoices(rng, ans, [tenDiff, 10 + (b - o), ans + 1], { min: 1, max: 18 });
        return {
          fp: 'u12_4_v1_bs_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l5',
          prompt: '<b>10에서 빼기</b> 그림을 보고 <b>' + a + ' − ' + b + '</b>의 값을 구하세요.',
          speechText: a + '를 ' + o + '와 10으로 갈라 10에서 ' + b + '를 빼고 남은 ' + o + '를 더하면 얼마인가요?',
          visual: {
            type: 'ten-make-bridge',
            mode: 'sub-ten',
            a: a,
            b: b,
            splitA: o,
            splitB: 10,
            tenBox: tenDiff,
            answer: '?'
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            a + '를 ' + o + '와 10으로 갈랐어요.',
            '먼저 10 − ' + b + ' = ' + tenDiff + '이에요.',
            '남아 있던 ' + o + '를 꼭 더하면 ' + tenDiff + ' + ' + o + ' = ' + ans + '이에요.'
          ],
          explanation: '10 − ' + b + ' = ' + tenDiff + '에 남은 ' + o + '를 더하면 ' + ans + '입니다.',
          parentTip: '10에서 먼저 뺀 뒤, 갈라 두었던 낱개(' + o + ')를 반드시 더해 마무리하게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_4_v1_misc_bad_split',
      lessonIds: ['1-2-u4-l1', '1-2-u4-l2'],
      level: 1,
      misconception: true,
      misconceptionCode: 'TEN_BRIDGE_BAD_SPLIT',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a = rng.int(6, 8);
        const need = 10 - a;
        const b = rng.int(need + 2, 9);
        const badS1 = need === 2 ? 1 : need - 1;
        const badS2 = b - badS1;
        const sum = a + b;
        const choices = H.buildConceptChoices(
          rng,
          need + '과 ' + (b - need),
          [badS1 + '과 ' + badS2, (need + 1) + '과 ' + (b - need - 1), '1과 ' + (b - 1)],
          ['2와 ' + (b - 2), '3과 ' + (b - 3)]
        );
        return {
          fp: 'u12_4_v1_mbs_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l2',
          prompt: H.withJosa(name, '이/가') + ' <b>' + a + ' + ' + b + '</b>를 계산하려고 ' + b + '를 ' + badS1 + '과 ' + badS2 + '로 잘못 갈랐습니다. ' + a + '과 더해 <b>10</b>이 되도록 ' + b + '를 바르게 가른 것은 어느 것인가요?',
          speechText: a + ' 더하기 ' + b + '에서 10을 만들려면 ' + b + '를 어떤 두 수로 갈라야 할까요?',
          visual: {
            type: 'ten-make-bridge',
            mode: 'add-front',
            a: a,
            b: b,
            splitA: badS1,
            splitB: badS2,
            tenBox: a + badS1,
            answer: sum,
            highlightError: true,
            caption: name + '의 잘못된 가르기'
          },
          inputType: 'choice',
          choices: choices,
          answer: need + '과 ' + (b - need),
          answerDisplay: need + '과 ' + (b - need),
          hints: [
            a + ' + ' + badS1 + ' = ' + (a + badS1) + '이어서 10이 되지 않았어요.',
            a + '에 ' + need + '를 더해야 10이 돼요.',
            b + '를 ' + need + '과 ' + (b - need) + '으로 갈라야 해요.'
          ],
          explanation: a + ' + ' + need + ' = 10이므로 ' + b + '는 ' + need + '과 ' + (b - need) + '으로 갈라야 합니다.',
          parentTip: '아무렇게나 가르지 않고 앞 수(' + a + ')의 10 짝꿍(' + need + ')을 먼저 떼어 내는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u12_4_v1_misc_forget_rem',
      lessonIds: ['1-2-u4-l4', '1-2-u4-l5'],
      level: 1,
      misconception: true,
      misconceptionCode: 'SUB_FORGET_REMAIN',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const o = rng.int(2, 6);
        const b = rng.int(o + 1, 9);
        const a = 10 + o;
        const tenDiff = 10 - b;
        const ans = tenDiff + o;
        const choices = H.buildNumChoices(rng, ans, [tenDiff, 10 + (b - o), o], { min: 1, max: 18 });
        return {
          fp: 'u12_4_v1_mfr_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l5',
          prompt: H.withJosa(name, '이/가') + ' <b>' + a + ' − ' + b + '</b>를 풀 때 10 − ' + b + ' = ' + tenDiff + '만 구하고 끝내서 틀렸습니다. 바른 답은 얼마인가요?',
          speechText: a + ' 빼기 ' + b + '에서 10 빼기 ' + b + '만 계산하고 끝냈습니다. 바른 답은 얼마인가요?',
          visual: {
            type: 'ten-make-bridge',
            mode: 'sub-ten',
            a: a,
            b: b,
            splitA: o,
            splitB: 10,
            tenBox: tenDiff,
            answer: tenDiff,
            highlightError: true,
            caption: name + '의 풀이 (남은 ' + o + ' 누락)'
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            a + '를 ' + o + '와 10으로 갈랐으니 ' + o + '가 남아 있어요.',
            '10 − ' + b + ' = ' + tenDiff + '에 남은 ' + o + '를 더해야 해요.',
            tenDiff + ' + ' + o + ' = ' + ans + '이에요.'
          ],
          explanation: '10 − ' + b + ' = ' + tenDiff + '에서 멈추지 말고 남은 ' + o + '를 더해 ' + tenDiff + ' + ' + o + ' = ' + ans + '이 됩니다.',
          parentTip: '10에서 뺀 값(' + tenDiff + ')만 적고 끝내는 오개념이 매우 흔합니다. 남은 낱개에 동그라미를 치고 마지막에 더하게 해 주세요.'
        };
      }
    },

    /* ==================== Lv.2 유형변형 (4종) ==================== */
    {
      id: 'u12_4_v2_misc_sub_abs_horiz',
      lessonIds: ['1-2-u4-l4', '1-2-u4-l5'],
      level: 2,
      misconception: true,
      misconceptionCode: 'SUB_ABS_DIFF_ERROR',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const o = rng.int(1, 5);
        const b = rng.int(o + 2, 9);
        const a = 10 + o;
        const ans = a - b;
        const wrongAbs = 10 + (b - o);
        const choices = H.buildNumChoices(rng, ans, [wrongAbs, 10 - b, ans + 1], { min: 1, max: 18 });
        return {
          fp: 'u12_4_v2_msah_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l5',
          prompt: H.withJosa(name, '이/가') + ' <b>' + a + ' − ' + b + '</b>에서 낱개끼리 거꾸로 ' + b + ' − ' + o + '를 빼서 <b>' + wrongAbs + '</b>이라고 틀렸습니다. 바른 답은 얼마인가요?',
          speechText: a + ' 빼기 ' + b + '를 바르게 계산하면 얼마인가요?',
          visual: { type: 'expr-balance', left: a + ' − ' + b, right: '□', tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '낱개 ' + o + '에서 ' + b + '를 뺄 수 없으니 거꾸로 빼면 안 돼요!',
            a + '를 10과 ' + o + '로 갈라 10 − ' + b + ' = ' + (10 - b) + '을 먼저 구해요.',
            (10 - b) + ' + ' + o + ' = ' + ans + '이에요.'
          ],
          explanation: '거꾸로 ' + b + ' − ' + o + '를 빼면 안 되고, 10에서 ' + b + '를 뺀 뒤 ' + o + '를 더해 ' + ans + '입니다.',
          parentTip: '받아내림 뺄셈에서 뒤의 큰 수에서 앞의 작은 낱개를 거꾸로 빼는 대표 오개념입니다.'
        };
      }
    },
    {
      id: 'u12_4_v2_misc_sub_pattern_dir',
      lessonIds: ['1-2-u4-l6'],
      level: 2,
      misconception: true,
      misconceptionCode: 'SUB_PATTERN_DIR_ERROR',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a = rng.int(13, 15);
        const b = rng.int(6, 7);
        const baseAns = a - b;
        const ans = a - (b + 1);
        const wrongUp = baseAns + 1;
        const choices = H.buildNumChoices(rng, ans, [wrongUp, baseAns, Math.max(1, ans - 1)], { min: 1, max: 14 });
        return {
          fp: 'u12_4_v2_mpd_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l6',
          prompt: H.withJosa(name, '이/가') + ' <b>' + a + ' − ' + b + ' = ' + baseAns + '</b>을 보고 빼는 수가 1 커졌으니 답도 1 커진다고 생각해 <b>' + a + ' − ' + (b + 1) + ' = ' + wrongUp + '</b>이라고 틀렸습니다. 바른 답은 얼마인가요?',
          speechText: a + ' 빼기 ' + b + '가 ' + baseAns + '일 때 ' + a + ' 빼기 ' + (b + 1) + '은 얼마인가요?',
          visual: { type: 'expr-balance', left: a + ' − ' + (b + 1), right: '□', tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '같은 수 ' + a + '에서 1만큼 더 많이 빼면 남는 수는 더 많아질까요, 적어질까요?',
            '더 많이 빼면 남는 수(차)는 1만큼 더 작아져요!',
            baseAns + '보다 1 작은 수 ' + ans + '이에요.'
          ],
          explanation: '빼는 수가 1 커지면 차는 오히려 1 작아지므로 ' + a + ' − ' + (b + 1) + ' = ' + ans + '입니다.',
          parentTip: '익힘책 64쪽 규칙 뺄셈에서 덧셈 규칙과 혼동해 답을 1 키우는 대표 오개념입니다.'
        };
      }
    },
    {
      id: 'u12_4_v2_balance_eq',
      lessonIds: ['1-2-u4-l3'],
      level: 2,
      patternType: 'blank-shift',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const sum = rng.int(12, 16);
        const a = rng.int(Math.max(4, sum - 9), Math.min(9, sum - 3));
        const b = sum - a;
        const cPool = [];
        for (let k = Math.max(3, sum - 9); k <= Math.min(9, sum - 2); k++) {
          if (k !== a && k !== b) cPool.push(k);
        }
        const c = rng.pick(cPool);
        const ans = sum - c;
        const choices = H.buildNumChoices(rng, ans, [sum, Math.abs(c - a), ans + 1], { min: 1, max: 18 });
        return {
          fp: 'u12_4_v2_beq_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l3',
          prompt: '양팔저울이 수평을 이루도록 <b>□</b> 안에 알맞은 수를 고르세요.',
          speechText: a + ' 더하기 ' + b + '는 ' + c + ' 더하기 네모와 같습니다. 네모는 얼마인가요?',
          visual: { type: 'expr-balance', left: a + ' + ' + b, right: c + ' + □', tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '왼쪽 ' + a + ' + ' + b + '를 계산하면 ' + sum + '이에요.',
            '오른쪽 ' + c + ' + □도 ' + sum + '이 되어야 해요.',
            sum + ' − ' + c + ' = ' + ans + '이에요.'
          ],
          explanation: '왼쪽 합이 ' + sum + '이므로 ' + c + ' + □ = ' + sum + '에서 □ = ' + ans + '입니다.',
          parentTip: '익힘책 57쪽처럼 합이 같은 여러 덧셈식의 균형을 익히는 문제입니다.'
        };
      }
    },
    {
      id: 'u12_4_v2_odd_one_out',
      lessonIds: ['1-2-u4-l3'],
      level: 2,
      patternType: 'odd-one-out',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const target = rng.int(12, 15);
        const a1 = rng.int(target - 9, 8);
        const b1 = target - a1;
        const a2 = a1 === 8 ? 7 : a1 + 1;
        const b2 = target - a2;
        const a3 = rng.int(target - 9, 9);
        const b3 = target - a3;
        const wrongSum = target <= 14 ? target + 1 : target - 1;
        const wa = rng.int(wrongSum - 9, 9);
        const wb = wrongSum - wa;
        const eq1 = a1 + ' + ' + b1;
        const eq2 = a2 + ' + ' + b2;
        const eq3 = (target - 10) + ' + 10';
        const oddEq = wa + ' + ' + wb;
        const choices = H.buildConceptChoices(rng, oddEq, [eq1, eq2, eq3], [a3 + ' + ' + b3]);
        return {
          fp: 'u12_4_v2_ooo_' + target + '_' + a1 + '_' + wa,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l3',
          prompt: '다음 덧셈식 중에서 계산 결과가 <b>나머지 셋과 다른</b> 식은 어느 것인가요?',
          speechText: '다음 덧셈식 중에서 계산 결과가 나머지 셋과 다른 식은 어느 것인가요?',
          visual: { type: 'expr-balance', left: '합 = ' + target, right: '?', tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: oddEq,
          answerDisplay: oddEq,
          hints: [
            '네 식을 각각 10을 만들어 계산해 보세요.',
            '세 식은 모두 합이 ' + target + '이에요.',
            oddEq + ' = ' + wrongSum + '으로 결과가 달라요.'
          ],
          explanation: eq1 + ', ' + eq2 + ', ' + eq3 + '은 모두 ' + target + '이지만 ' + oddEq + ' = ' + wrongSum + '으로 다릅니다.',
          parentTip: '같은 합이 되는 여러 덧셈식을 비교하며 받아올림 감각을 굳혀 주세요.'
        };
      }
    }
  ]);
})(window);
