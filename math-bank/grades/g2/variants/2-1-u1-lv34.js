/* =========================================================
   grades/g2/variants/2-1-u1-lv34.js · 2학년 1학기 1단원 [세 자리 수] 변형·오개념 Lv.3~4 (5종)
   - 7차시 체계(l1~l7) lessonIds 정확 동기화
   - 선행 금지: ×·÷ 기호, 1000 초과 숫자, 세 자리 받아내림 뺄셈 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('2-1-u1', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u21_1_v3_card_zero_min',
      lessonIds: ['2-1-u1-l6', '2-1-u1-l7'],
      level: 3,
      patternType: 'condition-filter',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const others = H.distinctInts(rng, 3, 2, 9).sort(function (a, b) { return a - b; });
        const cards = rng.shuffle([0, others[0], others[1], others[2]]);
        const ans = others[0] * 100 + others[1];
        const wrong0 = '0' + others[0] + others[1];
        const wrongNo0 = others[0] * 100 + others[1] * 10 + others[2];
        const choices = H.buildConceptChoices(rng, String(ans), [wrong0, String(wrongNo0), String(others[0] * 100 + others[1] * 10)]);
        return {
          fp: 'u21_1_v3_czm_' + others.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          needsFormulaLine: false,
          prompt: '수 카드 4장 중 <b>3장</b>을 골라 만들 수 있는 <b>가장 작은 세 자리 수</b>는 얼마인가요?',
          visual: { type: 'digit-cards', cards: cards },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '세 자리 수의 백의 자리에는 0이 올 수 없어요!',
            '백의 자리에 0 다음으로 작은 숫자 ' + others[0] + '을 놓아요.',
            '십의 자리에 0, 일의 자리에 ' + others[1] + '을 놓으면 ' + ans + '이에요.'
          ],
          explanation: '백의 자리에 ' + others[0] + ', 십의 자리에 0, 일의 자리에 ' + others[1] + '을 놓으면 가장 작은 세 자리 수 ' + ans + '이 됩니다.',
          parentTip: '0 카드는 백의 자리에 못 오지만, 십의 자리에 넣으면 가장 작은 수를 만들 수 있음을 강조해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_v3_cond_odd_even_3d',
      lessonIds: ['2-1-u1-l4', '2-1-u1-l6', '2-1-u1-l7'],
      level: 3,
      patternType: 'condition-filter',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const wantEven = rng.bool();
        const h = rng.int(4, 7);
        const low = h * 100 + 20;
        const high = h * 100 + 80;
        const t = rng.int(3, 6);
        const oPool = wantEven ? [2, 4, 6, 8] : [1, 3, 5, 7, 9];
        const o = rng.pick(oPool);
        const ans = h * 100 + t * 10 + o;
        const wrongParity = h * 100 + t * 10 + (wantEven ? (o === 8 ? 7 : o + 1) : (o === 9 ? 8 : o + 1));
        const wrongHigh = (h + 1) * 100 + t * 10 + o;
        const wrongTens = h * 100 + (t === 3 ? 1 : 9) * 10 + o;
        const choices = H.buildConceptChoices(rng, String(ans), [String(wrongParity), String(wrongHigh), String(wrongTens)]);
        return {
          fp: 'u21_1_v3_oe_' + ans + '_' + (wantEven ? 'E' : 'O'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l4',
          needsFormulaLine: false,
          prompt: '다음 세 가지 조건을 모두 만족하는 세 자리 수를 고르세요.',
          visual: {
            type: 'clue-box',
            title: '조건 확인하기',
            clues: [
              '<b>' + low + '</b>보다 크고 <b>' + high + '</b>보다 작은 수입니다.',
              '십의 자리 숫자가 나타내는 값은 <b>' + (t * 10) + '</b>입니다.',
              '일의 자리 숫자는 <b>' + (wantEven ? '짝수' : '홀수') + '</b>입니다.'
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            low + '과 ' + high + ' 사이의 수이므로 백의 자리는 ' + h + '이에요.',
            '십의 자리 숫자는 ' + t + '이에요.',
            '일의 자리 숫자가 ' + (wantEven ? '짝수(0, 2, 4, 6, 8)' : '홀수(1, 3, 5, 7, 9)') + '인 수는 ' + ans + '이에요!'
          ],
          explanation: '세 조건을 차례로 확인하면 ' + ans + '이 모두 맞습니다.',
          parentTip: '조건을 하나씩 지우며 보기를 걸러 내는 연습이 응용 문제 해결의 기본입니다.'
        };
      }
    },
    {
      id: 'u21_1_v3_ineq_card_match',
      lessonIds: ['2-1-u1-l6', '2-1-u1-l7'],
      level: 3,
      patternType: 'condition-filter',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const h = rng.int(3, 7);
        const low = h * 100 + 30;
        const high = h * 100 + 70;
        const t = rng.pick([4, 5, 6].filter(function (x) { return x !== h; }));
        const otherH = rng.pick([h - 1, h + 1].filter(function (x) { return x !== t; }));
        const o = rng.pick([1, 2, 8, 9].filter(function (x) { return x !== h && x !== t && x !== otherH; }));
        const cards = rng.shuffle([h, t, o, otherH]);
        const ans = h * 100 + t * 10 + o;
        const d1 = otherH * 100 + t * 10 + o;
        const d2 = h * 100 + o * 10 + t;
        const d3 = o * 100 + h * 10 + t;
        const choices = H.buildConceptChoices(rng, String(ans), [String(d1), String(d2), String(d3)]);
        return {
          fp: 'u21_1_v3_icm_' + low + '_' + ans,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          needsFormulaLine: false,
          prompt: '수 카드 4장을 보고 <b>' + low + ' &lt; □□□ &lt; ' + high + '</b>에 들어갈 수 있는 세 자리 수를 고르세요.',
          visual: { type: 'digit-cards', cards: cards },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            low + '보다 크고 ' + high + '보다 작으려면 백의 자리가 ' + h + '이어야 해요.',
            '십의 자리는 3보다 크거나 같고 7보다 작거나 같은 수예요.',
            '조건을 만족하는 수는 ' + ans + '이에요!'
          ],
          explanation: low + '과 ' + high + ' 사이의 수는 ' + ans + '입니다.',
          parentTip: '부등호의 양쪽 기준 수 사이에 들어가는 백·십의 자리 범위를 먼저 좁혀 보세요.'
        };
      }
    },

    /* ==================== Lv.4 ★심화변형 (2종) ==================== */
    {
      id: 'u21_1_v4_digit_swap_diff_10',
      lessonIds: ['2-1-u1-l4', '2-1-u1-l7'],
      level: 4,
      patternType: 'reverse-reasoning',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const bigger = rng.bool();
        const t = rng.int(2, 7);
        const h = t + 1;
        const o = rng.int(1, 9);
        const orig = bigger ? (t * 100 + h * 10 + o) : (h * 100 + t * 10 + o);
        const swapped = bigger ? (h * 100 + t * 10 + o) : (t * 100 + h * 10 + o);
        const lowSum = Math.min(orig, swapped);
        const highSum = Math.max(orig, swapped);
        const sumHint = h + t;
        return {
          fp: 'u21_1_v4_swp_' + orig + '_' + (bigger ? 'B' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l4',
          needsFormulaLine: false,
          prompt: '다음 단서를 모두 만족하는 <b>원래 세 자리 수</b>를 구해 보세요.',
          visual: {
            type: 'clue-box',
            title: '자리 바꿈 추론',
            clues: [
              '일의 자리 숫자는 <b>' + o + '</b>입니다.',
              '백의 자리 숫자와 십의 자리 숫자의 합은 <b>' + sumHint + '</b>입니다.',
              '그 두 숫자의 차는 <b>1</b>이고, 백의 자리와 십의 자리를 바꾸면 10씩 <b>9번(90)</b> 더 ' + (bigger ? '커집니다' : '작아집니다') + '.'
            ]
          },
          inputType: 'keypad',
          answer: String(orig),
          answerDisplay: String(orig),
          hints: [
            '합이 ' + sumHint + '이고 차가 1인 두 숫자는 ' + t + '과 ' + h + '이에요.',
            '자리를 바꾸었을 때 ' + (bigger ? '더 커지려면 원래 백의 자리가 더 작아야' : '더 작아지려면 원래 백의 자리가 더 커야') + ' 해요.',
            '따라서 원래 수는 ' + orig + '이에요! (' + lowSum + '에서 10씩 9번 뛰면 ' + highSum + ')'
          ],
          explanation: '합이 ' + sumHint + ', 차가 1인 두 수는 ' + t + '과 ' + h + '입니다. 자리를 바꾸면 10씩 9번(90) ' + (bigger ? '커지므로' : '작아지므로') + ' 원래 수는 ' + orig + '입니다.',
          parentTip: '세 자리 뺄셈 대신 10씩 9번 뛰어 세는 원리로 백의 자리와 십의 자리 크기 관계를 찾아봅니다.'
        };
      }
    },
    {
      id: 'u21_1_v4_card_range_count',
      lessonIds: ['2-1-u1-l6', '2-1-u1-l7'],
      level: 4,
      patternType: 'condition-filter',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const useZero = rng.bool();
        let cards;
        let bound;
        let askBigger;
        if (useZero) {
          const nz = H.distinctInts(rng, 2, 2, 8).sort(function (a, b) { return a - b; });
          cards = [0, nz[0], nz[1]];
          bound = nz[1] * 100;
          askBigger = true;
        } else {
          const ds = H.distinctInts(rng, 3, 2, 8).sort(function (a, b) { return a - b; });
          cards = ds;
          bound = ds[1] * 100;
          askBigger = rng.bool();
        }
        const valid = [];
        for (let i = 0; i < 3; i++) {
          if (cards[i] === 0) continue;
          for (let j = 0; j < 3; j++) {
            if (j === i) continue;
            for (let k = 0; k < 3; k++) {
              if (k === i || k === j) continue;
              const num = cards[i] * 100 + cards[j] * 10 + cards[k];
              if (askBigger ? num > bound : num < bound) valid.push(num);
            }
          }
        }
        valid.sort(function (a, b) { return a - b; });
        const ans = valid.length;
        const shownCards = rng.shuffle(cards.slice());
        return {
          fp: 'u21_1_v4_crc_' + cards.join('') + '_' + bound + '_' + (askBigger ? 'G' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          needsFormulaLine: false,
          prompt: '수 카드 3장 <b>[' + shownCards.join(', ') + ']</b>을 한 번씩만 사용하여 만들 수 있는 세 자리 수 중 <b>' + bound + '보다 ' + (askBigger ? '큰' : '작은') + ' 수</b>는 모두 몇 개일까요?',
          visual: { type: 'digit-cards', cards: shownCards },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개 (' + valid.join(', ') + ')',
          hints: [
            '0은 백의 자리에 올 수 없다는 규칙을 먼저 기억해요.',
            bound + '보다 ' + (askBigger ? '큰' : '작은') + ' 수가 되려면 백의 자리에 어떤 카드가 올 수 있을까요?',
            '만들 수 있는 수는 ' + valid.join(', ') + '으로 모두 ' + ans + '개예요!'
          ],
          explanation: '조건에 맞는 세 자리 수는 ' + valid.join(', ') + '이므로 모두 ' + ans + '개입니다.',
          parentTip: '백의 자리 후보를 먼저 고른 뒤 나머지 두 장을 바꾸어 빠짐없이 세어 보세요.'
        };
      }
    }
  ]);
})(window);
