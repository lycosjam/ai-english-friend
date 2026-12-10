/* =========================================================
   js/variants/1-1-u3-lv12.js · 1학년 1학기 3단원 [덧셈과 뺄셈] 변형·오개념 확장 Lv.1~2 (8종)
   - 선행 금지: 받아올림·받아내림, 10이 넘는 계산 금지 (모든 수·합·답 0~9 범위)
   - 구성: 기본변형(Lv1) 4종 + 유형변형(Lv2) 4종 + 응용변형(Lv3) 3종 + 심화변형(Lv4) 2종
   - 오개념 진단 문항 5종 포함 (0 연산, 가르기 전체/부분 혼동, 왼쪽 빈칸, 등호 일방향, 역문장제)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  function pickFoodOrToy(rng) {
    return H.pickItem(rng, rng.pick(['fruit', 'snack', 'toy']));
  }

  MathBank.helpers.registerVariants('1-1-u3', [
    /* ==================== Lv.1 기본변형 (4종) ==================== */
    {
      id: 'u11_3_v1_repr_pic_to_pw',
      lessonIds: ['1-1-u3-l1', '1-1-u3-l2', '1-1-u3-l4'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const pair = rng.shuffle(H.ITEMS).slice(0, 2);
        const a = rng.int(1, 5);
        const b = rng.int(1, 9 - a);
        const w = a + b;
        const askWhole = rng.bool();
        const ans = askWhole ? w : b;
        const misc = askWhole ? [Math.abs(a - b), a, b] : [w, a];
        const choices = H.buildNumChoices(rng, ans, misc, { min: 0, max: 9 });
        return {
          fp: 'u11_3_v1_rp_' + pair[0].kind + '_' + a + '_' + b + '_' + (askWhole ? 'W' : 'B'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l2',
          prompt: '왼쪽 그림을 오른쪽 <b>모으기와 가르기</b> 그림으로 바꾸었습니다. <b>?</b>에 알맞은 수는 얼마인가요?',
          speechText: '왼쪽 그림을 오른쪽 모으기와 가르기 그림으로 바꾸었습니다. 물음표에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: '➜',
            items: [
              {
                label: pair[0].name + ' ' + a + pair[0].unit + ' · ' + pair[1].name + ' ' + b + pair[1].unit,
                visual: { type: 'count-objects', rows: [{ kind: pair[0].kind, count: a }, { kind: pair[1].kind, count: b }] }
              },
              {
                label: askWhole ? '모으기' : '가르기',
                visual: { type: 'part-whole', whole: askWhole ? '?' : w, a: a, b: askWhole ? b : '?' }
              }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '왼쪽 그림에 있는 두 묶음의 개수를 각각 세어 보세요.',
            askWhole ? '위쪽 동그라미는 두 묶음을 모두 모은 수예요.' : '아래쪽 두 수를 모으면 위쪽 전체 수(' + w + ')가 되어야 해요.',
            askWhole ? (a + ' + ' + b + ' = ' + w + '이에요.') : (w + ' − ' + a + ' = ' + b + '이에요.')
          ],
          explanation: pair[0].name + ' ' + a + pair[0].unit + '와 ' + pair[1].name + ' ' + b + pair[1].unit + '를 모으면 모두 ' + w + '이므로 ?에 알맞은 수는 ' + ans + '입니다.',
          parentTip: '구체물 그림과 모으기·가르기 도식을 연결해 전체(위)와 부분(아래)의 자리를 익히게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_v1_repr_story_mismatch',
      lessonIds: ['1-1-u3-l3', '1-1-u3-l6'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const it = pickFoodOrToy(rng);
        const total = rng.int(5, 9);
        const crossed = rng.int(1, total - 2);
        const rem = total - crossed;
        const wrongEq = total + ' − ' + rem + ' = ' + (crossed === 1 ? 2 : crossed - 1);
        const addWrong = (rem + crossed <= 9 && total !== rem) ? (rem + ' + ' + total + ' = ' + Math.min(9, rem + 1)) : (crossed + ' − ' + rem + ' = ' + Math.abs(crossed - rem));
        const correctWrong = crossed + ' + ' + rem + ' = ' + total;
        const subEq1 = total + ' − ' + crossed + ' = ' + rem;
        const subEq2 = total + ' − ' + rem + ' = ' + crossed;
        const addEq = rem + ' + ' + crossed + ' = ' + total;
        const oddEq = (total - 1) + ' − ' + crossed + ' = ' + rem;
        const choices = H.buildConceptChoices(rng, oddEq, [subEq1, subEq2, addEq], [correctWrong, wrongEq, addWrong]);
        return {
          fp: 'u11_3_v1_sm_' + it.kind + '_' + total + '_' + crossed,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l3',
          prompt: it.name + ' 그림을 보고 나타낸 식 중에서 <b>알맞지 않은</b> 식은 어느 것인가요?',
          speechText: it.name + ' 그림을 보고 나타낸 식 중에서 알맞지 않은 식은 어느 것인가요?',
          visual: { type: 'count-objects', kind: it.kind, count: total, crossed: crossed, perRow: 5 },
          inputType: 'choice',
          choices: choices,
          answer: oddEq,
          answerDisplay: oddEq,
          hints: [
            '처음에 있던 ' + it.name + '는 모두 몇 ' + it.unit + '인지 세어 보세요.',
            '지워진 것은 ' + crossed + it.unit + ', 남은 것은 ' + rem + it.unit + '예요.',
            '전체 ' + total + '에서 ' + crossed + '를 빼면 ' + rem + '이 남아요.'
          ],
          explanation: '처음 ' + total + it.unit + '에서 ' + crossed + it.unit + '를 지우면 ' + rem + it.unit + '가 남으므로 ' + subEq1 + ', ' + subEq2 + ', ' + addEq + '은 모두 그림과 맞지만 ' + oddEq + '은 틀립니다.',
          parentTip: 'X 표시가 있는 그림에서도 덧셈과 뺄셈이 서로 이어지는 관계를 함께 짚어 주세요.'
        };
      }
    },
    {
      id: 'u11_3_v1_misc_zero_op',
      lessonIds: ['1-1-u3-l8'],
      level: 1,
      misconception: true,
      misconceptionCode: 'ZERO_OP_TO_ZERO',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const it = pickFoodOrToy(rng);
        const a = rng.int(2, 9);
        const isAdd = rng.bool();
        const op = isAdd ? '+' : '−';
        const expr = a + ' ' + op + ' 0';
        const choices = H.buildNumChoices(rng, a, [0, a - 1, Math.min(9, a + 1)], { min: 0, max: 9 });
        return {
          fp: 'u11_3_v1_z0_' + (isAdd ? 'add' : 'sub') + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l8',
          prompt: H.withJosa(name, '이/가') + ' <b>' + expr + ' = 0</b>이라고 풀었습니다. 그림을 보고 바른 답을 고르세요.',
          speechText: H.withJosa(name, '이/가') + ' ' + a + (isAdd ? ' 더하기 ' : ' 빼기 ') + '0은 0이라고 풀었습니다. 바른 답은 얼마인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: op,
            items: [
              { label: '처음 ' + a + it.unit, visual: { type: 'count-objects', kind: it.kind, count: a, perRow: 5 } },
              { label: isAdd ? '더 놓은 것 0' + it.unit : '덜어 낸 것 0' + it.unit, visual: { type: 'count-objects', kind: it.kind, count: 0 } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(a),
          answerDisplay: String(a),
          hints: [
            '0은 아무것도 없다는 뜻이에요.',
            isAdd ? (a + it.unit + '에 아무것도 더하지 않으면 개수가 변할까요?') : (a + it.unit + '에서 아무것도 빼지 않으면 몇 ' + it.unit + '가 남을까요?'),
            '어떤 수에 0을 더하거나 빼면 원래 수 그대로 ' + a + '예요.'
          ],
          explanation: '0을 ' + (isAdd ? '더하면' : '빼면') + ' 개수가 변하지 않으므로 ' + expr + ' = ' + a + '입니다. (0이 들어 있다고 답이 0이 되지 않아요.)',
          parentTip: '아이가 0이 보이면 무조건 답을 0으로 적는 오개념이 흔합니다. 빈 접시를 보며 개수가 그대로임을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_v1_misc_part_whole_swap',
      lessonIds: ['1-1-u3-l1', '1-1-u3-l2', '1-1-u3-l9'],
      level: 1,
      misconception: true,
      misconceptionCode: 'PART_WHOLE_SWAP',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const w = rng.int(5, 9);
        const a = rng.int(1, Math.floor((w - 1) / 2));
        const b = w - a;
        const correctEq = w + ' − ' + a + ' = ' + b;
        const wrongSwap1 = b + ' − ' + w + ' = ' + a;
        const wrongSwap2 = a + ' + ' + w + ' = ' + b;
        const wrongSwap3 = w + ' + ' + a + ' = ' + b;
        const choices = H.buildConceptChoices(rng, correctEq, [wrongSwap1, wrongSwap2, wrongSwap3]);
        return {
          fp: 'u11_3_v1_pws_' + w + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l2',
          prompt: '가르기 그림을 보고 ' + H.withJosa(name, '이/가') + ' 식을 만들려고 합니다. <b>바르게</b> 만든 식은 어느 것인가요?',
          speechText: '가르기 그림을 보고 바르게 만든 식은 어느 것인가요?',
          visual: { type: 'part-whole', whole: w, a: a, b: b },
          inputType: 'choice',
          choices: choices,
          answer: correctEq,
          answerDisplay: correctEq,
          hints: [
            '맨 위 동그라미(' + w + ')가 가장 큰 전체 수예요.',
            '뺄셈식은 전체 수에서 한 부분을 빼야 해요.',
            w + '에서 ' + a + '를 빼면 ' + b + '가 남아요.'
          ],
          explanation: '가르기 그림에서 전체는 ' + w + ', 두 부분은 ' + a + '과 ' + b + '이므로 바른 식은 ' + correctEq + '입니다.',
          parentTip: '전체와 부분의 위치를 헷갈리면 작은 수에서 큰 수를 빼거나 전체에 부분을 더하는 식을 고르기 쉽습니다.'
        };
      }
    },

    /* ==================== Lv.2 유형변형 (4종) ==================== */
    {
      id: 'u11_3_v2_misc_eq_left_blank',
      lessonIds: ['1-1-u3-l4', '1-1-u3-l5', '1-1-u3-l7'],
      level: 2,
      misconception: true,
      misconceptionCode: 'EQ_LEFT_BLANK',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const isAdd = rng.bool();
        let rightExpr, ans, misc;
        if (isAdd) {
          const a = rng.int(2, 6);
          const b = rng.int(1, 9 - a);
          ans = a + b;
          rightExpr = a + ' + ' + b;
          misc = [a, b, Math.abs(a - b)];
        } else {
          const w = rng.int(5, 9);
          const a = rng.int(1, w - 1);
          ans = w - a;
          rightExpr = w + ' − ' + a;
          misc = [w, a, Math.min(9, w + 1)];
        }
        const choices = H.buildNumChoices(rng, ans, misc, { min: 0, max: 9 });
        return {
          fp: 'u11_3_v2_elb_' + (isAdd ? 'a' : 's') + '_' + rightExpr.replace(/\s+/g, ''),
          lessonId: (ctx && ctx.lessonId) || (isAdd ? '1-1-u3-l5' : '1-1-u3-l7'),
          prompt: '양팔저울이 수평을 이루고 있습니다. <b>□ = ' + rightExpr + '</b>에서 □ 안에 알맞은 수는 얼마인가요?',
          speechText: '네모는 ' + rightExpr.replace('−', '빼기').replace('+', '더하기') + '와 같습니다. 네모 안에 알맞은 수는 얼마인가요?',
          visual: { type: 'expr-balance', left: '□', right: rightExpr, tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '등호(=)는 왼쪽과 오른쪽의 크기가 같다는 뜻이에요.',
            '오른쪽 식 ' + rightExpr + '의 값을 먼저 구해 보세요.',
            rightExpr + ' = ' + ans + '이므로 왼쪽 □에도 ' + ans + '이 들어가요.'
          ],
          explanation: '등호(=) 양쪽의 값이 같아야 하므로 ' + rightExpr + ' = ' + ans + '에서 □ = ' + ans + '입니다.',
          parentTip: '빈칸이 등호 왼쪽에 있으면 당황하는 아이가 많습니다. 저울이 수평인 그림으로 양쪽이 같다는 뜻을 익혀 주세요.'
        };
      }
    },
    {
      id: 'u11_3_v2_misc_eq_one_way',
      lessonIds: ['1-1-u3-l5', '1-1-u3-l9'],
      level: 2,
      misconception: true,
      misconceptionCode: 'EQ_ONE_WAY',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const total = rng.int(6, 9);
        const a = rng.int(2, total - 2);
        const b = total - a;
        const cPool = [];
        for (let k = 1; k < total; k++) {
          if (k !== a && k !== b) cPool.push(k);
        }
        const c = rng.pick(cPool);
        const ans = total - c;
        const choices = H.buildNumChoices(rng, ans, [total, c, Math.min(9, total - 1)], { min: 1, max: 9 });
        return {
          fp: 'u11_3_v2_eow_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l9',
          prompt: H.withJosa(name, '이/가') + ' <b>' + a + ' + ' + b + ' = □ + ' + c + '</b>에서 □를 <b>' + total + '</b>이라고 적었습니다. 양팔저울이 수평이 되도록 □에 알맞은 수를 고르세요.',
          speechText: a + ' 더하기 ' + b + '는 네모 더하기 ' + c + '와 같습니다. 네모 안에 알맞은 수는 얼마인가요?',
          visual: { type: 'expr-balance', left: a + ' + ' + b, right: '□ + ' + c, tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 왼쪽 접시의 값 ' + a + ' + ' + b + '를 구하면 ' + total + '이에요.',
            '오른쪽 접시 □ + ' + c + '도 ' + total + '이 되어야 저울이 수평이 돼요.',
            total + '을 ' + c + '와 몇으로 가를 수 있는지 생각하면 ' + ans + '이에요.'
          ],
          explanation: '왼쪽 ' + a + ' + ' + b + ' = ' + total + '이므로 오른쪽 □ + ' + c + '도 ' + total + '이 되어야 합니다. 따라서 □ = ' + total + ' − ' + c + ' = ' + ans + '입니다.',
          parentTip: '등호를 "정답을 적는 기호"로만 알면 왼쪽 합(' + total + ')을 그대로 □에 적습니다. 양쪽 값이 같음을 강조해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_v2_odd_one_out_expr',
      lessonIds: ['1-1-u3-l9'],
      level: 2,
      patternType: 'odd-one-out',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const target = rng.int(4, 7);
        const a1 = rng.int(1, target - 1);
        const b1 = target - a1;
        const w1 = rng.int(target + 1, 9);
        const d1 = w1 - target;
        const eq1 = a1 + ' + ' + b1;
        const eq2 = w1 + ' − ' + d1;
        const eq3 = target + ' + 0';
        const wrongAns = target <= 7 ? target + 1 : target - 1;
        const wa = rng.int(1, wrongAns - 1);
        const wb = wrongAns - wa;
        const oddEq = wa + ' + ' + wb;
        const choices = H.buildConceptChoices(rng, oddEq, [eq1, eq2, eq3]);
        return {
          fp: 'u11_3_v2_ooo_' + target + '_' + a1 + '_' + w1 + '_' + wa,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l9',
          prompt: '다음 식 중에서 계산한 값이 <b>나머지 셋과 다른</b> 것은 어느 것인가요?',
          speechText: '다음 식 중에서 계산한 값이 나머지 셋과 다른 것은 어느 것인가요?',
          visual: { type: 'expr-balance', left: '값 = ' + target, right: '?', tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: oddEq,
          answerDisplay: oddEq,
          hints: [
            '네 개의 식을 하나씩 계산해서 값을 옆에 적어 보세요.',
            '세 식은 모두 값이 ' + target + '이에요.',
            oddEq + ' = ' + wrongAns + '으로 값이 달라요.'
          ],
          explanation: eq1 + ' = ' + target + ', ' + eq2 + ' = ' + target + ', ' + eq3 + ' = ' + target + '이지만 ' + oddEq + ' = ' + wrongAns + '으로 다릅니다.',
          parentTip: '같은 수를 여러 가지 덧셈식과 뺄셈식으로 표현할 수 있음을 익히는 연습입니다.'
        };
      }
    },
    {
      id: 'u11_3_v2_reverse_sub_blank',
      lessonIds: ['1-1-u3-l7', '1-1-u3-l9'],
      level: 2,
      patternType: 'blank-shift',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(2, 5);
        const b = rng.int(1, 9 - a);
        const ans = a + b;
        const choices = H.buildNumChoices(rng, ans, [Math.abs(a - b), a, b], { min: 1, max: 9 });
        return {
          fp: 'u11_3_v2_rsb_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l7',
          prompt: '<b>□ − ' + a + ' = ' + b + '</b>에서 □ 안에 알맞은 수는 얼마인가요?',
          speechText: '네모 빼기 ' + a + '는 ' + b + '와 같습니다. 네모 안에 알맞은 수는 얼마인가요?',
          visual: { type: 'part-whole', whole: '?', a: a, b: b },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '□에서 ' + a + '를 뺐더니 ' + b + '가 남았어요.',
            '빼낸 ' + a + '과 남은 ' + b + '를 다시 모으면 처음 수 □가 돼요.',
            a + ' + ' + b + ' = ' + ans + '이에요.'
          ],
          explanation: '□는 전체 수이므로 두 부분 ' + a + '과 ' + b + '를 모으면 □ = ' + a + ' + ' + b + ' = ' + ans + '입니다.',
          parentTip: '앞자리가 빈 뺄셈(□ − a = b)은 "빼낸 것과 남은 것을 모으면 처음 수"라는 가르기·모으기 원리로 풀게 해 주세요.'
        };
      }
    },

  ]);
})(window);
