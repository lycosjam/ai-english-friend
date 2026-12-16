/* =========================================================
   grades/g1/variants/1-2-u1-lv34.js · 1학년 2학기 1단원 [100까지의 수] 변형·오개념 Lv.3~4 (5종)
   - 2022 개정 동아출판 1-2 기준: l1(60~90), l2(99까지의 수), l3(수를 넣어 이야기), l4(수의 순서·100), l5(크기 비교), l6(짝수·홀수), l7(문제 해결)
   - 선행 금지: 100 초과의 수(정답·문제 범위), 100 제외 세 자리 수, ×·÷ 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('1-2-u1', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u12_1_v3_chart_diag_puzzle',
      lessonIds: ['1-2-u1-l4'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const row = rng.int(5, 7);
        const col = rng.int(2, 8);
        const topLeft = row * 10 + col;
        const ans = topLeft + 21;
        const choices = H.buildNumChoices(rng, ans, [topLeft + 12, topLeft + 20, topLeft + 11], { min: 50, max: 100 });
        return {
          fp: 'u12_1_v3_cdp_' + topLeft,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l4',
          prompt: '찢어진 100 수 배열표 조각입니다. <b>★</b>에 알맞은 수는 얼마인가요?',
          speechText: '찢어진 100 수 배열표 조각에서 별 자리에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'chart-puzzle',
            title: '100 수 배열표 조각',
            cells: [
              [{ val: topLeft, highlight: true }, null],
              [topLeft + 10, null],
              [null, '★']
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '아래로 두 칸 내려가면 20 커지므로 맨 아래 왼쪽 칸은 ' + (topLeft + 20) + '이에요.',
            '★는 ' + (topLeft + 20) + '의 바로 오른쪽 칸이에요.',
            (topLeft + 20) + '보다 1 큰 수는 ' + ans + '이에요.'
          ],
          explanation: topLeft + '에서 아래로 2칸 가면 ' + (topLeft + 20) + ', 거기서 오른쪽으로 1칸 가면 ' + ans + '입니다.',
          parentTip: '빈칸이 떨어져 있을 때는 아는 칸에서 아래(+10)와 오른쪽(+1)으로 한 칸씩 짚어 이동하게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_1_v3_compare_pair_models',
      lessonIds: ['1-2-u1-l5'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const t1 = rng.int(5, 7);
        const o1 = rng.int(12, 18);
        const v1 = t1 * 10 + o1;
        const t2 = t1 + 1;
        const o2Pool = [];
        for (let k = 1; k <= 9; k++) if (t2 * 10 + k !== v1) o2Pool.push(k);
        const o2 = rng.pick(o2Pool);
        const v2 = t2 * 10 + o2;
        const bigger = v1 > v2 ? '가' : '나';
        const other = bigger === '가' ? '나' : '가';
        const choices = H.buildConceptChoices(rng, bigger, [other, '둘 다 같다', '알 수 없다']);
        return {
          fp: 'u12_1_v3_cpm_' + v1 + '_' + v2,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l5',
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
            '가는 낱개 ' + o1 + '개 중 10개를 묶으면 ' + v1 + '이에요.',
            '나는 10묶음 ' + t2 + '개와 낱개 ' + o2 + '개로 ' + v2 + '이에요.',
            v1 + '과 ' + v2 + '를 비교하면 더 큰 쪽은 ' + bigger + '예요.'
          ],
          explanation: '가는 ' + v1 + ', 나는 ' + v2 + '이므로 더 큰 쪽은 ' + bigger + '입니다.',
          parentTip: '낱개가 10개 넘으면 10묶음으로 바꾼 뒤 십의 자리부터 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_1_v3_secret_even_odd',
      lessonIds: ['1-2-u1-l5', '1-2-u1-l6', '1-2-u1-l7'],
      level: 3,
      patternType: 'condition-filter',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const t = rng.int(6, 8);
        const isEven = rng.bool();
        const o = isEven ? rng.pick([2, 4, 6]) : rng.pick([3, 5, 7]);
        const ans = t * 10 + o;
        const low = ans - 2;
        const high = ans + 2;
        const choices = H.buildNumChoices(rng, ans, [ans - 1, ans + 1, low], { min: 50, max: 100 });
        return {
          fp: 'u12_1_v3_seo_' + ans + '_' + (isEven ? 'E' : 'O'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l7',
          prompt: '조건 카드를 모두 만족하는 두 자리 수는 얼마인가요?',
          speechText: low + '보다 크고 ' + high + '보다 작은 ' + (isEven ? '짝수' : '홀수') + '는 얼마인가요?',
          visual: {
            type: 'clue-box',
            title: '조건 3개 비밀 수',
            clues: [
              '<b>' + low + '</b>보다 크고 <b>' + high + '</b>보다 작아요.',
              '<b>' + (isEven ? '짝수' : '홀수') + '</b>예요.',
              '10개씩 묶음이 <b>' + t + '</b>개예요.'
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            low + '보다 크고 ' + high + '보다 작은 수는 ' + (ans - 1) + ', ' + ans + ', ' + (ans + 1) + '이에요.',
            '이 중에서 일의 자리를 보고 ' + (isEven ? '짝수' : '홀수') + '만 골라 보세요.',
            '조건에 맞는 수는 ' + ans + '뿐이에요.'
          ],
          explanation: low + '과 ' + high + ' 사이의 수 중 ' + (isEven ? '짝수' : '홀수') + '는 ' + ans + '입니다.',
          parentTip: '범위 안의 후보 3개를 모두 적은 뒤 짝수·홀수 조건으로 하나를 골라내게 해 주세요.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u12_1_v4_card_even_max',
      lessonIds: ['1-2-u1-l6', '1-2-u1-l7'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const scenarios = [
          { cards: [0, 5, 7, 8], ask: '가장 큰 짝수', ans: 80, trap: 87 },
          { cards: [2, 5, 7, 9], ask: '가장 큰 짝수', ans: 92, trap: 97 },
          { cards: [1, 4, 6, 8], ask: '가장 큰 홀수', ans: 81, trap: 86 },
          { cards: [0, 3, 6, 9], ask: '가장 작은 홀수', ans: 39, trap: 30 },
          { cards: [2, 3, 6, 8], ask: '가장 작은 홀수', ans: 23, trap: 26 }
        ];
        const sc = rng.pick(scenarios);
        const choices = H.buildNumChoices(rng, sc.ans, [sc.trap, sc.cards[3] * 10 + sc.cards[2], sc.cards[1] * 10 + sc.cards[0]], { min: 10, max: 99 });
        return {
          fp: 'u12_1_v4_cem_' + sc.ans + '_' + sc.cards.join(''),
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l7',
          prompt: '수 카드 4장 중 <b>2장</b>을 골라 만들 수 있는 <b>' + sc.ask + '</b>인 두 자리 수는 얼마인가요?',
          speechText: '수 카드 4장 중 2장을 골라 만들 수 있는 ' + sc.ask + '인 두 자리 수는 얼마인가요?',
          visual: { type: 'digit-cards', cards: rng.shuffle(sc.cards.slice()) },
          inputType: 'choice',
          choices: choices,
          answer: String(sc.ans),
          answerDisplay: String(sc.ans),
          hints: [
            '먼저 짝수인지 홀수인지에 따라 일의 자리에 올 수 있는 카드를 확인하세요.',
            '그다음 십의 자리에 가장 ' + (sc.ask.indexOf('큰') >= 0 ? '큰' : '작은(0 제외)') + ' 카드를 놓아요.',
            '조건에 맞는 수는 ' + sc.ans + '이에요.'
          ],
          explanation: '짝수·홀수 조건(일의 자리)과 크기 조건(십의 자리)을 모두 만족하는 수는 ' + sc.ans + '입니다.',
          parentTip: '단순히 가장 큰 수(' + sc.trap + ')를 만들지 않고 짝·홀수 조건을 끝자리에 먼저 맞추는 전략이 핵심입니다.'
        };
      }
    },
    {
      id: 'u12_1_v4_count_even_range',
      lessonIds: ['1-2-u1-l6', '1-2-u1-l7'],
      level: 4,
      patternType: 'case-count',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const scenarios = [
          { low: 61, high: 70, want: '짝수', list: [62, 64, 66, 68], ans: 4 },
          { low: 70, high: 79, want: '홀수', list: [71, 73, 75, 77], ans: 4 },
          { low: 81, high: 91, want: '짝수', list: [82, 84, 86, 88, 90], ans: 5 },
          { low: 52, high: 62, want: '홀수', list: [53, 55, 57, 59, 61], ans: 5 },
          { low: 89, high: 98, want: '짝수', list: [90, 92, 94, 96], ans: 4 }
        ];
        const sc = rng.pick(scenarios);
        const choices = H.buildNumChoices(rng, sc.ans, [sc.ans + 1, sc.ans - 1, sc.ans + 2], { min: 1, max: 9, unit: '개' });
        return {
          fp: 'u12_1_v4_cer_' + sc.low + '_' + sc.high,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l7',
          prompt: '<b>' + sc.low + '</b>보다 크고 <b>' + sc.high + '</b>보다 작은 수 중에서 <b>' + sc.want + '</b>는 모두 몇 개인가요?',
          speechText: sc.low + '보다 크고 ' + sc.high + '보다 작은 수 중에서 ' + sc.want + '는 모두 몇 개인가요?',
          visual: {
            type: 'clue-box',
            title: sc.want + ' 개수 세기',
            clues: [
              '<b>' + sc.low + '</b>보다 크고 <b>' + sc.high + '</b>보다 작은 수',
              '(양 끝의 ' + sc.low + ', ' + sc.high + '는 넣지 않아요!)'
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: sc.ans + '개',
          answerDisplay: sc.ans + '개',
          hints: [
            sc.low + '과 ' + sc.high + '는 빼고 그 사이의 수만 살펴보세요.',
            sc.want + '를 작은 수부터 차례대로 적어 보세요.',
            sc.list.join(', ') + '으로 모두 ' + sc.ans + '개예요.'
          ],
          explanation: '조건에 맞는 ' + sc.want + '는 ' + sc.list.join(', ') + '으로 모두 ' + sc.ans + '개입니다.',
          parentTip: '"보다 크고 ~보다 작은" 범위에서는 양 끝 수를 제외하고 차례대로 나열해 세게 하세요.'
        };
      }
    }
  ]);
})(window);
