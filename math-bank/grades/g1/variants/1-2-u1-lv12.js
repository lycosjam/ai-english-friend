/* =========================================================
   js/variants/1-2-u1-lv12.js · 1학년 2학기 1단원 [100까지의 수] 변형·오개념 Lv.1~2 (8종)
   - 선행 금지: 100 초과의 수(정답·문제 범위), 100 제외 세 자리 수, ×·÷ 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('1-2-u1', [
    /* ==================== Lv.1 기본변형 (4종) ==================== */
    {
      id: 'u12_1_v1_repr_chart_cross',
      lessonIds: ['1-2-u1-l3', '1-2-u1-l4'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const row = rng.int(5, 8); // 52..88
        const col = rng.int(2, 8);
        const c = row * 10 + col;
        const askUp = rng.bool();
        const ans = askUp ? c - 10 : c + 10;
        const choices = H.buildNumChoices(rng, ans, [askUp ? c - 1 : c + 1, askUp ? c + 10 : c - 10, c], { min: 1, max: 100 });
        return {
          fp: 'u12_1_v1_cc_' + c + '_' + (askUp ? 'U' : 'D'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l4',
          prompt: '100까지의 수 배열표 조각입니다. <b>?</b>에 알맞은 수는 얼마인가요?',
          speechText: '100까지의 수 배열표 조각에서 물음표에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'chart-puzzle',
            title: '100 수 배열표 조각',
            cells: [
              [null, askUp ? '?' : (c - 10), null],
              [c - 1, { val: c, highlight: true }, c + 1],
              [null, askUp ? (c + 10) : '?', null]
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '수 배열표에서 위아래로 한 칸 이동하면 10씩 변해요.',
            c + '의 바로 ' + (askUp ? '위' : '아래') + ' 칸은 10만큼 ' + (askUp ? '작은' : '큰') + ' 수예요.',
            '알맞은 수는 ' + ans + '이에요.'
          ],
          explanation: c + '보다 10만큼 ' + (askUp ? '작은' : '큰') + ' 수는 ' + ans + '입니다.',
          parentTip: '100 수 배열표에서 가로(±1)와 세로(±10)의 변화를 헷갈리지 않게 연습해 주세요.'
        };
      }
    },
    {
      id: 'u12_1_v1_repr_tens_to_100',
      lessonIds: ['1-2-u1-l1', '1-2-u1-l2'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const t = rng.int(6, 9);
        const o = rng.int(1, 9);
        const n = t * 10 + o;
        const choices = H.buildNumChoices(rng, n, [o * 10 + t, n - 10, Math.min(100, n + 10)], { min: 10, max: 100 });
        return {
          fp: 'u12_1_v1_t100_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l1',
          prompt: '수 모형이 나타내는 수는 얼마인가요?',
          speechText: '수 모형이 나타내는 수는 얼마인가요?',
          visual: { type: 'tens-ones', tens: t, ones: o, labels: true },
          inputType: 'choice',
          choices: choices,
          answer: String(n),
          answerDisplay: String(n),
          hints: [
            '10개씩 묶음이 ' + t + '개이면 ' + (t * 10) + '이에요.',
            '낱개가 ' + o + '개 더 있어요.',
            (t * 10) + '과 ' + o + '를 모으면 ' + n + '이에요.'
          ],
          explanation: '10개씩 묶음 ' + t + '개와 낱개 ' + o + '개는 ' + n + '을 나타냅니다.',
          parentTip: '60~99 사이의 큰 두 자리 수를 10묶음부터 빠르게 세어 읽게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_1_v1_misc_compare_100_99',
      lessonIds: ['1-2-u1-l5'],
      level: 1,
      misconception: true,
      misconceptionCode: 'COMPARE_100_VS_99',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const other = rng.int(89, 99);
        const choices = H.buildConceptChoices(
          rng,
          '100 (세 자리 수이므로)',
          [other + ' (맨 앞 숫자가 9이므로)', '두 수는 같다', '알 수 없다']
        );
        return {
          fp: 'u12_1_v1_c100_' + other,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l5',
          prompt: H.withJosa(name, '이/가') + ' 맨 앞 숫자만 보고 <b>' + other + '</b>가 100보다 크다고 말했습니다. <b>더 큰 수와 그 이유</b>가 바른 것은 어느 것인가요?',
          speechText: other + '와 100 중에서 더 큰 수와 그 이유가 바른 것을 고르세요.',
          visual: { type: 'compare-box', left: String(other), right: '100' },
          inputType: 'choice',
          choices: choices,
          answer: '100 (세 자리 수이므로)',
          answerDisplay: '100 (세 자리 수이므로)',
          hints: [
            other + '는 두 자리 수이고, 100은 세 자리 수예요.',
            '100은 10개씩 묶음이 10개 모인 수예요.',
            '자리 수가 더 많은 100이 ' + other + '보다 더 커요!'
          ],
          explanation: '100은 세 자리 수(10이 10개)이고 ' + other + '는 두 자리 수이므로 100이 더 큽니다.',
          parentTip: '맨 앞 숫자(9 vs 1)만 비교해 99가 100보다 크다고 착각하는 오개념을 자릿수로 바로잡아 주세요.'
        };
      }
    },
    {
      id: 'u12_1_v1_misc_place_concat',
      lessonIds: ['1-2-u1-l1', '1-2-u1-l2'],
      level: 1,
      misconception: true,
      misconceptionCode: 'PLACE_CONCAT_708',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const t = rng.int(6, 9);
        const oPool = [];
        for (let k = 1; k <= 9; k++) if (k !== t) oPool.push(k);
        const o = rng.pick(oPool);
        const ans = t * 10 + o;
        const wrongSwap = o * 10 + t;
        const choices = H.buildConceptChoices(rng, String(ans), [String(wrongSwap), String(t * 10), String(t + o)], [String(ans - 1), String(Math.min(100, ans + 1))]);
        return {
          fp: 'u12_1_v1_pc_' + t + '_' + o,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l2',
          prompt: H.withJosa(name, '이/가') + ' <b>' + (t * 10) + '과 ' + o + '만큼인 수</b>를 <b>' + wrongSwap + '</b>이라고 잘못 썼습니다. 바르게 쓴 수는 어느 것인가요?',
          speechText: (t * 10) + '과 ' + o + '만큼인 수를 바르게 쓴 것은 어느 것인가요?',
          visual: { type: 'tens-ones', tens: t, ones: o, labels: true },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            (t * 10) + '은 10개씩 묶음 ' + t + '개를 뜻해요.',
            '낱개 ' + o + '는 일의 자리 0 대신에 들어가야 해요.',
            '따라서 ' + ans + '으로 써야 해요.'
          ],
          explanation: (t * 10) + '과 ' + o + '를 합치면 십의 자리 ' + t + ', 일의 자리 ' + o + '인 ' + ans + '입니다.',
          parentTip: '십의 자리와 일의 자리를 혼동하지 않도록 수 모형과 함께 확인해 주세요.'
        };
      }
    },

    /* ==================== Lv.2 유형변형 (4종) ==================== */
    {
      id: 'u12_1_v2_misc_zero_card',
      lessonIds: ['1-2-u1-l5'],
      level: 2,
      misconception: true,
      misconceptionCode: 'ZERO_LEADING_CARD',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const others = H.distinctInts(rng, 2, 2, 9).sort(function (a, b) { return a - b; });
        const cards = rng.shuffle([0, others[0], others[1]]);
        const ans = others[0] * 10;
        const wrong0 = '0' + others[0];
        const choices = H.buildConceptChoices(rng, String(ans), [wrong0, String(others[0] * 10 + others[1]), String(others[1] * 10)]);
        return {
          fp: 'u12_1_v2_zc_' + others.join(''),
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l5',
          prompt: H.withJosa(name, '이/가') + ' 수 카드 3장 중 2장으로 가장 작은 두 자리 수를 <b>' + wrong0 + '</b>라고 적어 틀렸습니다. 만들 수 있는 <b>가장 작은 두 자리 수</b>는 얼마인가요?',
          speechText: '수 카드 3장 중 2장으로 만들 수 있는 가장 작은 두 자리 수는 얼마인가요?',
          visual: { type: 'digit-cards', cards: cards },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '두 자리 수의 십의 자리에는 0이 올 수 없어요!',
            '0을 제외한 카드 중 가장 작은 숫자 ' + others[0] + '을 십의 자리에 놓아요.',
            '일의 자리에 0을 놓으면 ' + ans + '이 돼요.'
          ],
          explanation: '십의 자리에는 0이 올 수 없으므로 ' + others[0] + '을 십의 자리에, 0을 일의 자리에 놓은 ' + ans + '이 가장 작은 두 자리 수입니다.',
          parentTip: '0 카드가 있을 때 "04"는 두 자리 수가 아님을 꼭 짚어 주세요.'
        };
      }
    },
    {
      id: 'u12_1_v2_misc_even_odd_tens',
      lessonIds: ['1-2-u1-l6', '1-2-u1-l7'],
      level: 2,
      misconception: true,
      misconceptionCode: 'EVEN_ODD_TENS_ERROR',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const askEven = rng.bool();
        // Create trap numbers where tens parity != ones parity
        const evenT = rng.pick([2, 4, 6, 8]);
        const oddT = rng.pick([3, 5, 7, 9]);
        const evenO = rng.pick([2, 4, 6, 8]);
        const oddO = rng.pick([1, 3, 5, 7, 9]);
        const trapOdd = evenT * 10 + oddO; // looks even by tens, actually odd
        const trapEven = oddT * 10 + evenO; // looks odd by tens, actually even
        const ans = askEven ? trapEven : trapOdd;
        const dist1 = askEven ? trapOdd : trapEven;
        const dist2 = askEven ? (rng.pick([4, 6, 8]) * 10 + rng.pick([1, 3, 5, 7, 9])) : (rng.pick([3, 5, 7]) * 10 + rng.pick([0, 2, 4, 6, 8]));
        const dist3 = askEven ? (rng.pick([2, 8]) * 10 + rng.pick([1, 3, 5, 7, 9])) : (rng.pick([1, 9]) * 10 + rng.pick([2, 4, 6, 8]));
        const choices = H.buildConceptChoices(rng, String(ans), [String(dist1), String(dist2), String(dist3)], [askEven ? '31' : '42', askEven ? '57' : '64', askEven ? '79' : '86']);
        return {
          fp: 'u12_1_v2_eo_' + (askEven ? 'E' : 'O') + '_' + ans + '_' + dist1,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l7',
          prompt: H.withJosa(name, '이/가') + ' 십의 자리 숫자만 보고 짝수와 홀수를 골라 틀렸습니다. 다음 중 <b>' + (askEven ? '짝수' : '홀수') + '</b>를 바르게 고르세요.',
          speechText: '다음 수 중에서 ' + (askEven ? '짝수' : '홀수') + '를 고르세요.',
          visual: { type: 'digit-cards', cards: choices.map(Number) },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '두 자리 수의 짝수·홀수는 십의 자리가 아니라 일의 자리 숫자로 판별해요!',
            '일의 자리가 0, 2, 4, 6, 8이면 짝수, 1, 3, 5, 7, 9이면 홀수예요.',
            ans + '의 일의 자리 숫자는 ' + (ans % 10) + '이므로 ' + (askEven ? '짝수' : '홀수') + '예요.'
          ],
          explanation: '짝수와 홀수는 일의 자리로 구분합니다. ' + ans + '의 일의 자리는 ' + (ans % 10) + '이므로 ' + (askEven ? '짝수' : '홀수') + '입니다.',
          parentTip: '27을 십의 자리 2만 보고 짝수로 착각하는 대표 오개념입니다. "짝·홀수는 끝자리!"를 기억하게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_1_v2_misc_skip_boundary',
      lessonIds: ['1-2-u1-l3', '1-2-u1-l4'],
      level: 2,
      misconception: true,
      misconceptionCode: 'SKIP_BOUNDARY_69_70',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const tens = rng.int(5, 8); // 59->60, 69->70, 79->80, 89->90
        const before = tens * 10 + 9;
        const ans = (tens + 1) * 10;
        const wrongB = String(tens * 10);
        const choices = H.buildConceptChoices(rng, String(ans), [wrongB, String(before + 10), String(ans - 1)], [String(ans + 1), String(before - 1)]);
        return {
          fp: 'u12_1_v2_sb_' + before,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l3',
          prompt: H.withJosa(name, '이/가') + ' 1씩 커지는 수 줄에서 <b>' + before + '</b> 다음 수를 <b>' + wrongB + '</b>이라고 틀렸습니다. 빈칸에 알맞은 수는 얼마인가요?',
          speechText: before + ' 다음에 오는 수는 얼마인가요?',
          visual: { type: 'number-strip', cells: [before - 2, before - 1, before, null, ans + 1], highlight: [2] },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            before + '에서 1 커지면 일의 자리 9가 0이 되고 십의 자리가 1 커져요.',
            '다음 칸에 ' + (ans + 1) + '이 놓여 있어요.',
            before + '과 ' + (ans + 1) + ' 사이의 수는 ' + ans + '이에요.'
          ],
          explanation: before + '보다 1 큰 수는 ' + ans + '입니다.',
          parentTip: '69→70, 79→80, 89→90처럼 십의 자리가 바뀌는 경계 수를 소리 내어 이어 세어 보세요.'
        };
      }
    },
    {
      id: 'u12_1_v2_skip_by_5_or_10',
      lessonIds: ['1-2-u1-l4', '1-2-u1-l6'],
      level: 2,
      patternType: 'blank-shift',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const step = rng.pick([5, 10]);
        const start = step === 10 ? rng.int(4, 6) * 10 + rng.int(1, 9) : rng.int(5, 13) * 5;
        const seq = [start, start + step, start + step * 2, start + step * 3, start + step * 4];
        const blankIdx = rng.int(1, 3);
        const ans = seq[blankIdx];
        const cells = seq.map(function (v, i) { return i === blankIdx ? null : v; });
        const choices = H.buildNumChoices(rng, ans, [ans + 1, ans - 1, ans + step], { min: 10, max: 100 });
        return {
          fp: 'u12_1_v2_sk_' + step + '_' + start + '_' + blankIdx,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l6',
          prompt: '규칙에 따라 뛰어 세기한 수 줄입니다. 빈칸에 알맞은 수는 얼마인가요?',
          speechText: '규칙에 따라 뛰어 세기한 수 줄의 빈칸에 알맞은 수는 얼마인가요?',
          visual: { type: 'number-strip', cells: cells },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '이웃한 두 수의 차이를 보고 몇씩 뛰어 세는지 찾으세요.',
            step + '씩 커지는 규칙이에요.',
            seq[blankIdx - 1] + '에서 ' + step + '만큼 커지면 ' + ans + '이에요.'
          ],
          explanation: step + '씩 뛰어 세는 규칙이므로 빈칸은 ' + ans + '입니다.',
          parentTip: '5씩, 10씩 뛰어 세기에서 일의 자리가 어떻게 반복되는지 살펴보게 해 주세요.'
        };
      }
    }
  ]);
})(window);
