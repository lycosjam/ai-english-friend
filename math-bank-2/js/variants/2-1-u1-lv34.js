/* =========================================================
   js/variants/2-1-u1-lv34.js · 2학년 1학기 1단원 [세 자리 수] 변형·오개념 Lv.3~4 (5종)
   - 선행 금지: ×·÷ 기호, 네 자리 수(1000 초과, 정답·문제 범위) 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('2-1-u1', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u21_1_v3_compare_coin_vs_b10',
      lessonIds: ['2-1-u1-l3', '2-1-u1-l6'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const h1 = rng.int(2, 5), t1 = rng.int(11, 14), o1 = rng.int(1, 5);
        const v1 = h1 * 100 + t1 * 10 + o1;
        const h2 = h1 + 1, t2 = rng.int(1, 6);
        let v2 = h2 * 100 + t2 * 10;
        if (v2 === v1) v2 += 10;
        const bigger = v1 > v2 ? '가' : '나';
        const other = bigger === '가' ? '나' : '가';
        const choices = H.buildConceptChoices(rng, bigger, [other, '둘 다 같다', '알 수 없다']);
        return {
          fp: 'u21_1_v3_ccb_' + v1 + '_' + v2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          prompt: '가(수 모형)와 나(동전)가 나타내는 수 중에서 <b>더 큰 수</b>는 어느 쪽인가요?',
          speechText: '가 수 모형과 나 동전 중에서 더 큰 수는 어느 쪽인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: 'vs',
            items: [
              { label: '가', visual: { type: 'base10-3digit', h: h1, t: t1, o: o1 } },
              { label: '나', visual: { type: 'coin-bill-set', b1000: 0, c100: Math.floor(v2 / 100), c10: Math.floor((v2 % 100) / 10) } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: bigger,
          answerDisplay: bigger,
          hints: [
            '가의 10 모형 ' + t1 + '개 중 10개를 100 모형 1개로 바꾸면 ' + v1 + '이에요.',
            '나는 100원 동전 ' + Math.floor(v2 / 100) + '개, 10원 동전 ' + Math.floor((v2 % 100) / 10) + '개로 ' + v2 + '이에요.',
            v1 + '과 ' + v2 + '를 비교하면 더 큰 쪽은 ' + bigger + '예요.'
          ],
          explanation: '가는 ' + v1 + ', 나는 ' + v2 + '이므로 더 큰 쪽은 ' + bigger + '입니다.',
          parentTip: '비표준 수 모형(10 모형이 10개 이상)을 먼저 정리한 뒤 동전 금액과 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_v3_card_zero_min',
      lessonIds: ['2-1-u1-l6'],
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
          prompt: '수 카드 4장 중 <b>3장</b>을 골라 만들 수 있는 <b>가장 작은 세 자리 수</b>는 얼마인가요?',
          speechText: '수 카드 4장 중 3장을 골라 만들 수 있는 가장 작은 세 자리 수는 얼마인가요?',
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
      id: 'u21_1_v3_skip_grid_3d',
      lessonIds: ['2-1-u1-l5'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const start = rng.int(2, 6) * 100 + rng.int(1, 5) * 10 + rng.int(1, 7);
        const ans = start + 120; // row +10 (2 steps = +20), col +100 (1 step = +100)
        const choices = H.buildNumChoices(rng, ans, [start + 210, start + 110, start + 102], { min: 100, max: 999 });
        return {
          fp: 'u21_1_v3_sg_' + start,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l5',
          prompt: '가로로 10씩, 세로로 100씩 뛰어 세는 표입니다. <b>★</b>에 알맞은 수는 얼마인가요?',
          speechText: '가로로 10씩, 세로로 100씩 뛰어 세는 표에서 별에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'skip-grid-2d',
            hintRow: '10씩 커짐',
            hintCol: '100씩 커짐',
            grid: [
              [String(start), String(start + 10), String(start + 20)],
              [String(start + 100), null, '★']
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '윗줄 오른쪽 끝 칸은 ' + (start + 20) + '이에요.',
            '★는 ' + (start + 20) + '의 바로 아래 칸이므로 100만큼 커져요.',
            (start + 20) + '에서 100 커지면 ' + ans + '이에요.'
          ],
          explanation: (start + 20) + '에서 아래로 한 칸(100 커짐) 내려오면 ' + ans + '입니다.',
          parentTip: '가로와 세로가 각각 얼마씩 뛰어 세는지 표시를 먼저 확인하고 한 칸씩 이동하게 해 주세요.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u21_1_v4_secret_clue_3d',
      lessonIds: ['2-1-u1-l4', '2-1-u1-l6'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const h = rng.int(3, 8);
        const t = rng.int(2, 7);
        const o = rng.int(1, 8);
        const ans = h * 100 + t * 10 + o;
        const choices = H.buildNumChoices(rng, ans, [h * 100 + o * 10 + t, (h + 1) * 100 + t * 10 + o, h * 100 + (t - 1) * 10 + o], { min: 100, max: 999 });
        return {
          fp: 'u21_1_v4_sc3_' + ans,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          prompt: '조건 3가지를 모두 만족하는 세 자리 수는 얼마인가요?',
          speechText: '조건 세 가지를 모두 만족하는 세 자리 수는 얼마인가요?',
          visual: {
            type: 'clue-box',
            title: '세 자리 비밀 수',
            clues: [
              '<b>' + (h * 100) + '</b>보다 크고 <b>' + ((h + 1) * 100) + '</b>보다 작아요.',
              '십의 자리 숫자가 나타내는 값은 <b>' + (t * 10) + '</b>이에요.',
              '일의 자리 숫자는 <b>' + o + '</b>이에요.'
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            (h * 100) + '보다 크고 ' + ((h + 1) * 100) + '보다 작으므로 백의 자리 숫자는 ' + h + '이에요.',
            '십의 자리가 나타내는 값이 ' + (t * 10) + '이므로 십의 자리 숫자는 ' + t + '이에요.',
            '일의 자리가 ' + o + '이므로 답은 ' + ans + '이에요.'
          ],
          explanation: '백의 자리 ' + h + ', 십의 자리 ' + t + ', 일의 자리 ' + o + '이므로 ' + ans + '입니다.',
          parentTip: '세 칸(□□□)을 그려 두고 각 조건에서 알아낸 자리 숫자를 하나씩 채워 넣게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_v4_compare_blank_count',
      lessonIds: ['2-1-u1-l6'],
      level: 4,
      patternType: 'case-count',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const h = rng.int(3, 8);
        const o1 = rng.int(2, 6);
        const o2 = o1 + rng.int(1, 3); // o1 < o2 so when tens equal, left < right!
        const tRight = rng.int(3, 7); // □ > tRight => tRight+1 .. 9
        const ans = 9 - tRight; // number of valid digits
        const choices = H.buildNumChoices(rng, ans, [ans + 1, ans - 1, tRight], { min: 1, max: 9, unit: '개' });
        return {
          fp: 'u21_1_v4_cbc_' + h + '_' + tRight + '_' + o1 + '_' + o2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          prompt: '<b>' + h + '□' + o1 + ' > ' + h + tRight + o2 + '</b>가 참이 되도록 <b>□</b> 안에 들어갈 수 있는 숫자(0~9)는 모두 몇 개인가요?',
          speechText: h + '네모' + o1 + '이 ' + h + tRight + o2 + '보다 크도록 네모 안에 들어갈 수 있는 숫자는 모두 몇 개인가요?',
          visual: { type: 'compare-box', left: h + '□' + o1, right: String(h * 100 + tRight * 10 + o2) },
          inputType: 'choice',
          choices: choices,
          answer: ans + '개',
          answerDisplay: ans + '개',
          hints: [
            '백의 자리 숫자는 ' + h + '으로 서로 같아요.',
            '일의 자리가 ' + o1 + ' < ' + o2 + '이므로 십의 자리 □가 ' + tRight + '과 같으면 왼쪽이 더 작아져요!',
            '따라서 □는 ' + (tRight + 1) + '부터 9까지 모두 ' + ans + '개예요.'
          ],
          explanation: '일의 자리가 ' + o1 + ' < ' + o2 + '이므로 □에는 ' + tRight + '보다 큰 숫자(' + (tRight + 1) + '~9)만 들어갈 수 있어 모두 ' + ans + '개입니다.',
          parentTip: '십의 자리가 같을 때 일의 자리까지 비교해야 함을 놓치면 ' + tRight + '을 포함해 1개 더 세는 실수를 합니다.'
        };
      }
    }
  ]);
})(window);
