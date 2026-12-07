/* =========================================================
   js/variants/1-1-u5-lv34.js · 1학년 1학기 5단원 [50까지의 수] 변형·오개념 Lv.3~4 (5종)
   - 선행 금지: 50 초과의 수(정답·문제 범위), 받아올림 있는 계산, ×·÷ 기호 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('1-1-u5', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u11_5_v3_chart_L_puzzle',
      lessonIds: ['1-1-u5-l6'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const row = rng.int(1, 3); // 11..38
        const col = rng.int(1, 7);
        const start = row * 10 + col;
        const ans = start + 11; // down 1 (+10), right 1 (+1) -> <= 49
        const choices = H.buildNumChoices(rng, ans, [start + 2, start + 10, start + 9], { min: 11, max: 50 });
        return {
          fp: 'u11_5_v3_clp_' + start,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l6',
          prompt: '50까지의 수 배열표에서 찢어진 조각입니다. <b>★</b>에 알맞은 수는 얼마인가요?',
          speechText: '50까지의 수 배열표 조각에서 별 자리에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'chart-puzzle',
            title: '50 수 배열표 조각',
            cells: [
              [{ val: start, highlight: true }, start + 1],
              [start + 10, '★']
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '오른쪽으로 한 칸 가면 1 커지고, 아래로 한 칸 가면 10 커져요.',
            (start + 10) + '의 바로 오른쪽 칸이에요.',
            (start + 10) + '보다 1 큰 수는 ' + ans + '이에요.'
          ],
          explanation: (start + 10) + '의 오른쪽 칸이므로 1 커진 ' + ans + '입니다.',
          parentTip: '수 배열표 조각의 가로(+1)와 세로(+10) 방향을 함께 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_v3_compare_nonstandard',
      lessonIds: ['1-1-u5-l4', '1-1-u5-l7'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const t1 = rng.int(1, 2);
        const o1 = rng.int(12, 17);
        const val1 = t1 * 10 + o1; // 22..37
        const t2 = t1 + 1;
        const o2Pool = [];
        for (let k = 1; k <= 9; k++) if (t2 * 10 + k !== val1) o2Pool.push(k);
        const o2 = rng.pick(o2Pool);
        const val2 = t2 * 10 + o2;
        const bigger = val1 > val2 ? '가' : '나';
        const other = bigger === '가' ? '나' : '가';
        const choices = H.buildConceptChoices(rng, bigger, [other, '둘 다 같다', '알 수 없다']);
        return {
          fp: 'u11_5_v3_cns_' + val1 + '_' + val2,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l7',
          prompt: '가와 나 수 모형이 나타내는 수 중에서 <b>더 큰 수</b>는 어느 쪽인가요?',
          speechText: '가와 나 수 모형이 나타내는 수 중에서 더 큰 수는 어느 쪽인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: 'vs',
            items: [
              { label: '가', visual: { type: 'tens-ones', tens: t1, ones: o1 } },
              { label: '나', visual: { type: 'tens-ones', tens: t2, ones: o2 } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: bigger,
          answerDisplay: bigger,
          hints: [
            '가의 낱개 ' + o1 + '개 중 10개를 묶으면 10묶음이 ' + (t1 + 1) + '개, 낱개 ' + (o1 - 10) + '개로 ' + val1 + '이에요.',
            '나는 10묶음 ' + t2 + '개, 낱개 ' + o2 + '개로 ' + val2 + '이에요.',
            val1 + '과 ' + val2 + '를 비교하면 더 큰 쪽은 ' + bigger + '예요.'
          ],
          explanation: '가는 ' + val1 + ', 나는 ' + val2 + '이므로 더 큰 쪽은 ' + bigger + '입니다.',
          parentTip: '겉보기에 10묶음이 적어 보여도 낱개가 10개 넘으면 재묶음해서 비교해야 함을 알려 주세요.'
        };
      }
    },
    {
      id: 'u11_5_v3_digit_cards_under50',
      lessonIds: ['1-1-u5-l7', '1-1-u5-l8'],
      level: 3,
      patternType: 'condition-filter',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const smalls = H.distinctInts(rng, 2, 1, 4).sort(function (a, b) { return a - b; });
        const big = rng.int(6, 9);
        const cards = rng.shuffle([smalls[0], smalls[1], big]);
        const ans = smalls[1] * 10 + big; // <= 49
        const trapTooBig = big * 10 + smalls[1]; // > 50 (trap in misconception)
        const minNum = smalls[0] * 10 + smalls[1];
        const choices = H.buildConceptChoices(rng, String(ans), [String(smalls[0] * 10 + big), String(smalls[1] * 10 + smalls[0]), String(minNum)], [String(trapTooBig)]);
        return {
          fp: 'u11_5_v3_dcu_' + smalls.join('') + '_' + big,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l8',
          prompt: '수 카드 3장 중 <b>2장</b>을 골라 만들 수 있는 <b>50보다 작은 두 자리 수 중 가장 큰 수</b>는 얼마인가요?',
          speechText: '수 카드 3장 중 2장을 골라 만들 수 있는 50보다 작은 두 자리 수 중 가장 큰 수는 얼마인가요?',
          visual: { type: 'digit-cards', cards: cards },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '50보다 작으려면 십의 자리 숫자가 4 이하여야 해요.',
            '카드 중에서 4 이하인 가장 큰 숫자는 ' + smalls[1] + '이에요.',
            '일의 자리에 가장 큰 숫자 ' + big + '를 놓으면 ' + ans + '이에요.'
          ],
          explanation: '십의 자리에 ' + smalls[1] + ', 일의 자리에 ' + big + '를 놓으면 50보다 작은 가장 큰 수 ' + ans + '이 됩니다.',
          parentTip: '조건("50보다 작은")을 빠뜨리고 가장 큰 숫자(' + big + ')를 십의 자리에 놓지 않도록 주의시켜 주세요.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u11_5_v4_secret_clue_50',
      lessonIds: ['1-1-u5-l7', '1-1-u5-l8'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const t = rng.int(2, 4);
        const o = rng.int(2, 8);
        const ans = t * 10 + o;
        const low = t * 10;
        const high = Math.min(50, (t + 1) * 10);
        const choices = H.buildNumChoices(rng, ans, [ans - 1, ans + 1, o * 10 + t <= 50 ? o * 10 + t : ans - 10], { min: 10, max: 50 });
        return {
          fp: 'u11_5_v4_sc50_' + ans,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l8',
          prompt: '조건 3가지를 모두 만족하는 두 자리 수는 얼마인가요?',
          speechText: '조건 세 가지를 모두 만족하는 두 자리 수는 얼마인가요?',
          visual: {
            type: 'clue-box',
            title: '50까지의 비밀 수',
            clues: [
              '<b>' + low + '</b>보다 크고 <b>' + high + '</b>보다 작아요.',
              '일의 자리 숫자가 <b>' + (o - 1) + '</b>보다 크고 <b>' + (o + 1) + '</b>보다 작아요.',
              '10개씩 묶음의 수는 <b>' + t + '</b>개예요.'
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '10개씩 묶음이 ' + t + '개이므로 십의 자리 숫자는 ' + t + '이에요.',
            (o - 1) + '보다 크고 ' + (o + 1) + '보다 작은 수는 ' + o + '뿐이에요.',
            '십의 자리 ' + t + '과 일의 자리 ' + o + '를 합치면 ' + ans + '이에요.'
          ],
          explanation: '십의 자리 숫자는 ' + t + ', 일의 자리 숫자는 ' + o + '이므로 조건에 맞는 수는 ' + ans + '입니다.',
          parentTip: '십의 자리 조건과 일의 자리 조건을 따로 찾아 빈칸 □□에 채워 넣게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_v4_count_valid_cards',
      lessonIds: ['1-1-u5-l7', '1-1-u5-l8'],
      level: 4,
      patternType: 'case-count',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const scenarios = [
          { cards: [1, 3, 6], valid: ['13', '16', '31', '36'], ans: 4 },
          { cards: [2, 4, 7], valid: ['24', '27', '42', '47'], ans: 4 },
          { cards: [2, 5, 8], valid: ['25', '28'], ans: 2 },
          { cards: [1, 4, 5], valid: ['14', '15', '41', '45'], ans: 4 },
          { cards: [3, 6, 9], valid: ['36', '39'], ans: 2 }
        ];
        const sc = rng.pick(scenarios);
        const choices = H.buildNumChoices(rng, sc.ans, [6, sc.ans + 1, sc.ans - 1], { min: 1, max: 6, unit: '개' });
        return {
          fp: 'u11_5_v4_cvc_' + sc.cards.join(''),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l8',
          prompt: '수 카드 3장 중 <b>서로 다른 2장</b>을 골라 만들 수 있는 <b>50보다 작은 두 자리 수</b>는 모두 몇 개인가요?',
          speechText: '수 카드 3장 중 서로 다른 2장을 골라 만들 수 있는 50보다 작은 두 자리 수는 모두 몇 개인가요?',
          visual: { type: 'digit-cards', cards: rng.shuffle(sc.cards.slice()) },
          inputType: 'choice',
          choices: choices,
          answer: sc.ans + '개',
          answerDisplay: sc.ans + '개',
          hints: [
            '50보다 작으려면 십의 자리에 올 수 있는 카드가 4 이하여야 해요.',
            '십의 자리에 올 수 있는 카드를 하나씩 정하고 일의 자리를 붙여 보세요.',
            '만들 수 있는 수는 ' + sc.valid.join(', ') + '으로 모두 ' + sc.ans + '개예요.'
          ],
          explanation: '50보다 작은 두 자리 수는 ' + sc.valid.join(', ') + '으로 모두 ' + sc.ans + '개입니다.',
          parentTip: '가능한 십의 자리 숫자를 먼저 정한 뒤 빠짐없이 나열하는 체계적 세기를 연습해 보세요.'
        };
      }
    }
  ]);
})(window);
