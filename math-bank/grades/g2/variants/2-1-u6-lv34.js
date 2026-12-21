/* =========================================================
   grades/g2/variants/2-1-u6-lv34.js · 2학년 1학기 6단원 [곱셈] 변형·오개념 Lv.3~4 (5종)
   - 7차시 체계(l1~l7) lessonIds 정확 동기화
   - 선행 금지: 나눗셈(÷), 구구단 암기 강요, 0의 곱, 두 자리×한 자리 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('2-1-u6', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u21_6_v3_shop_mul_trap',
      lessonIds: ['2-1-u6-l7'],
      level: 3,
      patternType: 'extra-info',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const menu = [
          { name: '사탕', icon: 'candy', price: 3 },
          { name: '쿠키', icon: 'cookie', price: 4 },
          { name: '연필', icon: 'pencil', price: 5 },
          { name: '공책', icon: 'book', price: 6 }
        ];
        const picked = rng.shuffle(menu).slice(0, 3);
        const target = picked[0];
        const qty = rng.int(3, 5);
        const ans = target.price * qty;
        const choices = H.buildNumChoices(rng, ans, [target.price + qty, picked[1].price * qty, ans + target.price], { min: 3, max: 40, unit: '장' });
        return {
          fp: 'u21_6_v3_smt_' + target.icon + '_' + qty,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l7',
          prompt: H.withJosa(name, '이/가') + ' 스티커 가게에서 <b>' + target.name + '</b>을 <b>' + qty + '개</b> 바꾸려고 합니다. 필요한 칭찬 스티커는 모두 몇 장인가요?',
          visual: {
            type: 'shop-menu',
            title: '칭찬 스티커 교환표',
            items: picked.map(function (m) { return { name: m.name, price: '스티커 ' + m.price + '장', icon: m.icon }; })
          },
          inputType: 'choice',
          choices: choices,
          answer: ans + '장',
          answerDisplay: ans + '장',
          hints: [
            '교환표에서 ' + target.name + ' 1개에 필요한 스티커 수만 찾아보세요: ' + target.price + '장',
            target.price + '장씩 ' + qty + '개이므로 ' + target.price + ' × ' + qty + '이에요.',
            target.price + '씩 ' + qty + '번 더하면 ' + ans + '장이에요.'
          ],
          explanation: target.name + ' 1개당 ' + target.price + '장이므로 ' + qty + '개는 ' + target.price + ' × ' + qty + ' = ' + ans + '장입니다.',
          parentTip: '여러 물건 중 필요한 물건의 가격만 골라 묶어 세기로 계산하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_v3_balance_add_eq_mul',
      lessonIds: ['2-1-u6-l5', '2-1-u6-l6'],
      level: 3,
      patternType: 'blank-shift',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(3, 6);
        const b = rng.int(3, 5);
        const extra = rng.int(1, 2);
        const ans = b + extra;
        const choices = H.buildNumChoices(rng, ans, [b, a, extra], { min: 1, max: 9 });
        return {
          fp: 'u21_6_v3_baem_' + a + '_' + b + '_' + extra,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          prompt: '양팔저울이 수평을 이루도록 <b>□</b> 안에 알맞은 수를 고르세요.',
          visual: { type: 'expr-balance', left: a + ' × ' + b + ' + ' + (a * extra), right: a + ' × □', tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            a + ' × ' + b + '는 ' + a + '가 ' + b + '묶음이에요.',
            '여기에 ' + (a * extra) + '는 ' + a + '가 ' + extra + '묶음 더 늘어난 것이에요!',
            '모두 ' + b + ' + ' + extra + ' = ' + ans + '묶음이 되므로 □ = ' + ans + '이에요.'
          ],
          explanation: a + '씩 ' + b + '묶음에 ' + extra + '묶음을 더하면 ' + ans + '묶음이므로 □ = ' + ans + '입니다.',
          parentTip: '직접 다 계산하지 않고 "묶음이 몇 개 늘었는가"로 생각하는 곱셈 구조 연습입니다.'
        };
      }
    },
    {
      id: 'u21_6_v3_ruler_times_mul',
      lessonIds: ['2-1-u6-l5', '2-1-u6-l6'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { shortLen: 3, mult: 3, longLen: 9, maxVal: 10 },
          { shortLen: 2, mult: 4, longLen: 8, maxVal: 10 },
          { shortLen: 2, mult: 5, longLen: 10, maxVal: 12 },
          { shortLen: 3, mult: 4, longLen: 12, maxVal: 12 },
          { shortLen: 4, mult: 2, longLen: 8, maxVal: 10 },
          { shortLen: 4, mult: 3, longLen: 12, maxVal: 12 },
          { shortLen: 5, mult: 2, longLen: 10, maxVal: 12 }
        ];
        const c = rng.pick(cases);
        const ans = c.mult + '배, ' + c.shortLen + ' × ' + c.mult + ' = ' + c.longLen;
        const wrongs = [
          (c.longLen - c.shortLen) + '배, ' + c.shortLen + ' + ' + (c.longLen - c.shortLen) + ' = ' + c.longLen,
          (c.mult + 1) + '배, ' + c.shortLen + ' × ' + (c.mult + 1) + ' = ' + (c.shortLen * (c.mult + 1)),
          c.shortLen + '배, ' + c.mult + ' × ' + c.shortLen + ' = ' + c.longLen
        ];
        const extras = [
          (c.mult - 1) + '배, ' + c.shortLen + ' × ' + (c.mult - 1) + ' = ' + (c.shortLen * (c.mult - 1)),
          c.mult + '배, ' + c.shortLen + ' + ' + c.mult + ' = ' + (c.shortLen + c.mult)
        ];
        const choices = H.buildConceptChoices(rng, ans, wrongs, extras);
        return {
          fp: 'u21_6_v3_rtm_' + c.shortLen + '_' + c.mult,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          prompt: '자로 잰 두 연필의 길이를 보고, 긴 연필은 짧은 연필의 <b>몇 배</b>인지와 알맞은 <b>곱셈식</b>을 고르세요.',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            fullWidth: true,
            items: [
              { label: '짧은 연필', visual: { type: 'ruler-measure', minVal: 0, maxVal: c.maxVal, startVal: 0, endVal: c.shortLen, objShape: 'pencil', objColor: '#60A5FA', objStroke: '#1D4ED8' } },
              { label: '긴 연필', visual: { type: 'ruler-measure', minVal: 0, maxVal: c.maxVal, startVal: 0, endVal: c.longLen, objShape: 'pencil', objColor: '#FB7185', objStroke: '#BE123C' } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '짧은 연필은 ' + c.shortLen + ' cm, 긴 연필은 ' + c.longLen + ' cm예요.',
            c.shortLen + ' cm가 ' + c.mult + '번 들어가므로 곱셈식은 ' + c.shortLen + ' × ' + c.mult + ' = ' + c.longLen + '이에요!'
          ],
          explanation: '짧은 연필 ' + c.shortLen + ' cm의 ' + c.mult + '배가 긴 연필 ' + c.longLen + ' cm이므로 ' + ans + '입니다.',
          parentTip: '자로 잰 길이를 읽어 ‘몇 배’와 곱셈식으로 이어 주는 4단원·6단원 융합 문제입니다.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u21_6_v4_compare_two_arrays',
      lessonIds: ['2-1-u6-l7'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a1 = rng.int(3, 5), g1 = rng.int(3, 4);
        const a2 = rng.int(2, 4), g2 = rng.int(3, 5);
        let v1 = a1 * g1, v2 = a2 * g2;
        if (v1 === v2) v2 = a2 * (g2 + 1);
        const g2Use = v2 / a2;
        const diff = Math.abs(v1 - v2);
        const more = v1 > v2 ? '가' : '나';
        const ans = more + '가 ' + diff + '개 더 많다';
        const other = more === '가' ? '나' : '가';
        const choices = H.buildConceptChoices(rng, ans, [
          other + '가 ' + diff + '개 더 많다',
          more + '가 ' + (diff + 1) + '개 더 많다',
          '개수가 같다'
        ]);
        return {
          fp: 'u21_6_v4_c2a_' + v1 + '_' + v2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l7',
          prompt: '가와 나 그림에 있는 사과의 개수를 바르게 비교한 것은 어느 것인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            fullWidth: true,
            items: [
              { label: '가 (' + a1 + '개씩 ' + g1 + '묶음)', visual: { type: 'mul-array', groups: g1, perGroup: a1, kind: 'apple' } },
              { label: '나 (' + a2 + '개씩 ' + g2Use + '묶음)', visual: { type: 'mul-array', groups: g2Use, perGroup: a2, kind: 'apple' } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '가는 ' + a1 + ' × ' + g1 + ' = ' + v1 + '개예요.',
            '나는 ' + a2 + ' × ' + g2Use + ' = ' + v2 + '개예요.',
            '두 개수의 차는 ' + diff + '개이므로 ' + ans + '가 맞아요.'
          ],
          explanation: '가는 ' + v1 + '개, 나는 ' + v2 + '개이므로 ' + more + '가 ' + diff + '개 더 많습니다.',
          parentTip: '두 묶음 그림을 각각 곱셈으로 구한 뒤 차이를 비교하는 2단계 사고력 문제입니다.'
        };
      }
    },
    {
      id: 'u21_6_v4_same_total_other_mul',
      lessonIds: ['2-1-u6-l6', '2-1-u6-l7'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const sets = [
          {
            n: 12,
            oks: ['2 × 6', '3 × 4', '4 × 3', '6 × 2'],
            bads: ['2 × 5', '3 × 5', '4 × 4', '5 × 3'],
            goodPair: '2 × 6과 3 × 4',
            badPairs: ['2 × 5와 3 × 4', '3 × 5와 4 × 3', '2 × 6과 4 × 4']
          },
          {
            n: 18,
            oks: ['2 × 9', '3 × 6', '6 × 3', '9 × 2'],
            bads: ['3 × 5', '4 × 4', '2 × 8', '5 × 4'],
            goodPair: '2 × 9와 3 × 6',
            badPairs: ['2 × 8과 3 × 6', '3 × 5와 6 × 3', '4 × 4와 2 × 9']
          },
          {
            n: 24,
            oks: ['3 × 8', '4 × 6', '6 × 4', '8 × 3'],
            bads: ['4 × 5', '3 × 7', '5 × 5', '4 × 7'],
            goodPair: '3 × 8과 4 × 6',
            badPairs: ['3 × 7과 4 × 6', '4 × 5와 6 × 4', '5 × 5와 8 × 3']
          }
        ];
        const s = rng.pick(sets);
        const mode = rng.int(0, 1);
        if (mode === 0) {
          const okList = rng.shuffle(s.oks).slice(0, 3);
          const bad = rng.pick(s.bads);
          return {
            fp: 'u21_6_v4_stom0_' + s.n + '_' + bad.replace(/\s/g, ''),
            lessonId: (ctx && ctx.lessonId) || '2-1-u6-l6',
            prompt: '과자 <b>' + s.n + '개</b>를 똑같이 묶어 곱셈식으로 나타낼 때, <b>성립하지 않는 식</b>을 고르세요.',
            visual: {
              type: 'clue-box',
              title: '조건 확인',
              clues: ['전체 과자는 모두 <b>' + s.n + '개</b>입니다.', '계산 결과가 ' + s.n + '이 아닌 식을 찾으세요.']
            },
            inputType: 'choice',
            choices: H.buildConceptChoices(rng, bad, okList),
            answer: bad,
            answerDisplay: bad,
            hints: [
              '보기 중 3개는 곱이 모두 ' + s.n + '이에요.',
              bad + '을 덧셈으로 계산하면 ' + s.n + '이 되지 않아요!'
            ],
            explanation: bad + '의 값은 ' + s.n + '이 아니므로 과자 ' + s.n + '개를 나타낼 수 없습니다.',
            parentTip: '같은 수를 여러 가지 묶음과 곱셈식으로 나타내는 역추론 연습입니다.'
          };
        }
        return {
          fp: 'u21_6_v4_stom1_' + s.n,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l7',
          prompt: '과자 <b>' + s.n + '개</b>를 나타낼 수 있는 <b>서로 다른 두 곱셈식</b>이 바르게 짝지어진 것을 고르세요.',
          visual: {
            type: 'clue-box',
            title: '조건 확인',
            clues: ['두 식 모두 계산 결과가 <b>' + s.n + '</b>이어야 합니다.']
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, s.goodPair, s.badPairs),
          answer: s.goodPair,
          answerDisplay: s.goodPair,
          hints: [
            '짝지어진 두 식을 모두 덧셈으로 계산해 보세요.',
            s.goodPair + '은 둘 다 값이 ' + s.n + '이에요!'
          ],
          explanation: s.goodPair + ' 모두 계산 결과가 ' + s.n + '이므로 바른 짝입니다.',
          parentTip: '하나의 수를 다양한 곱셈식으로 표현할 수 있는 수 감각을 길러 줍니다.'
        };
      }
    }
  ]);
})(window);
