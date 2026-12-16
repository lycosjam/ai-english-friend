/* =========================================================
   grades/g2/variants/2-2-u2-lv34.js · 2학년 2학기 2단원 [곱셈구구] 변형·오개념 Lv.3~4 (5종)
   - 선행 금지: 나눗셈(÷), 두 자리 수 × 한 자리 수 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('2-2-u2', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u22_2_v3_shop_2step_mul',
      lessonIds: ['2-2-u2-l9'],
      level: 3,
      patternType: 'extra-info',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const menu = [
          { name: '사탕', icon: 'candy', price: 6, unit: '개' },
          { name: '쿠키', icon: 'cookie', price: 8, unit: '개' },
          { name: '연필', icon: 'pencil', price: 7, unit: '자루' },
          { name: '지우개', icon: 'eraser', price: 5, unit: '개' }
        ];
        const picked = rng.shuffle(menu);
        const m1 = picked[0], m2 = picked[1];
        const q1 = rng.int(3, 6), q2 = rng.int(2, 5);
        const ans = m1.price * q1 + m2.price * q2;
        const choices = H.buildNumChoices(rng, ans, [m1.price * q1, m2.price * q2, ans + m1.price], { min: 10, max: 99, unit: '점' });
        return {
          fp: 'u22_2_v3_s2m_' + m1.icon + '_' + q1 + '_' + m2.icon + '_' + q2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l9',
          prompt: H.withJosa(name, '이/가') + ' 놀이 장터에서 <b>' + m1.name + ' ' + q1 + m1.unit + '</b>와 <b>' + m2.name + ' ' + q2 + m2.unit + '</b>를 바꿨습니다. 사용한 점수는 모두 몇 점인가요?',
          speechText: m1.name + ' ' + q1 + m1.unit + '와 ' + m2.name + ' ' + q2 + m2.unit + '를 바꾸려면 점수가 모두 몇 점 필요한가요?',
          visual: {
            type: 'shop-menu',
            title: '놀이 장터 점수표',
            items: picked.map(function (m) { return { name: m.name, price: m.price + '점', icon: m.icon }; })
          },
          inputType: 'choice',
          choices: choices,
          answer: ans + '점',
          answerDisplay: ans + '점',
          hints: [
            m1.name + ' ' + q1 + m1.unit + '는 ' + m1.price + ' × ' + q1 + ' = ' + (m1.price * q1) + '점이에요.',
            m2.name + ' ' + q2 + m2.unit + '는 ' + m2.price + ' × ' + q2 + ' = ' + (m2.price * q2) + '점이에요.',
            '두 점수를 더하면 ' + (m1.price * q1) + ' + ' + (m2.price * q2) + ' = ' + ans + '점이에요.'
          ],
          explanation: '(' + m1.price + ' × ' + q1 + ') + (' + m2.price + ' × ' + q2 + ') = ' + (m1.price * q1) + ' + ' + (m2.price * q2) + ' = ' + ans + '점입니다.',
          parentTip: '필요한 두 품목의 점수만 골라 각각 곱한 뒤 더하는 2단계 문장제입니다.'
        };
      }
    },
    {
      id: 'u22_2_v3_mul_and_remain',
      lessonIds: ['2-2-u2-l9'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const friends = rng.int(5, 8);
        const each = rng.int(4, 7);
        const used = friends * each;
        const ans = rng.int(6, 28);
        const total = used + ans;
        const choices = H.buildNumChoices(rng, ans, [used, Math.max(1, total - friends - each), ans + each], { min: 1, max: 85, unit: '개' });
        return {
          fp: 'u22_2_v3_mr_' + total + '_' + friends + '_' + each,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l9',
          prompt: H.withJosa(name, '은/는') + ' 사탕을 <b>' + total + '개</b> 가지고 있었습니다. 친구 <b>' + friends + '명</b>에게 <b>' + each + '개씩</b> 나누어 주었다면 남은 사탕은 몇 개인가요?',
          speechText: '사탕 ' + total + '개 중 친구 ' + friends + '명에게 ' + each + '개씩 주면 몇 개가 남나요?',
          visual: {
            type: 'info-table',
            headers: ['처음 사탕', '친구 수', '1명당', '남은 사탕'],
            rows: [[total + '개', friends + '명', each + '개씩', '?']]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans + '개',
          answerDisplay: ans + '개',
          hints: [
            '먼저 친구들에게 나누어 준 사탕 수를 곱셈으로 구하세요: ' + each + ' × ' + friends + ' = ' + used + '개',
            '처음 사탕 ' + total + '개에서 ' + used + '개를 빼야 해요.',
            total + ' − ' + used + ' = ' + ans + '개가 남아요.'
          ],
          explanation: '나누어 준 사탕은 ' + each + ' × ' + friends + ' = ' + used + '개이므로 남은 사탕은 ' + total + ' − ' + used + ' = ' + ans + '개입니다.',
          parentTip: '곱셈 결과를 먼저 구한 뒤 전체에서 빼는 2단계 계산 순서를 익히게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_2_v3_interval_extra_margin',
      lessonIds: ['2-2-u2-l9'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const trees = rng.int(5, 8);
        const gap = rng.int(4, 9);
        const gaps = trees - 1;
        const ans = gaps * gap;
        const choices = H.buildNumChoices(rng, ans, [trees * gap, (trees - 2) * gap, ans + 1], { min: 10, max: 80, unit: ' m' });
        return {
          fp: 'u22_2_v3_iem_' + trees + '_' + gap,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l9',
          prompt: '운동장 한쪽에 깃발 <b>' + trees + '개</b>가 <b>' + gap + ' m 간격</b>으로 일렬로 꽂혀 있습니다. <b>첫 번째 깃발부터 마지막 깃발까지</b>의 거리는 몇 m인가요?',
          speechText: '깃발 ' + trees + '개가 ' + gap + '미터 간격으로 꽂혀 있을 때 첫 번째부터 마지막까지 거리는 몇 미터인가요?',
          visual: { type: 'interval-line', count: trees, gapLabel: gap + ' m' },
          inputType: 'choice',
          choices: choices,
          answer: ans + ' m',
          answerDisplay: ans + ' m',
          hints: [
            '깃발이 ' + trees + '개이면 사이의 간격은 ' + gaps + '곳이에요.',
            gap + ' m씩 ' + gaps + '곳이므로 ' + gap + ' × ' + gaps + '을 계산해요.',
            gap + ' × ' + gaps + ' = ' + ans + ' m예요.'
          ],
          explanation: '간격 수는 ' + trees + ' − 1 = ' + gaps + '곳이므로 ' + gap + ' × ' + gaps + ' = ' + ans + ' m입니다.',
          parentTip: '나무·깃발·전봇대 간격 문제는 모두 (개수 − 1)이 간격 수라는 원리를 떠올리게 해 주세요.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u22_2_v4_symbol_mul_chain',
      lessonIds: ['2-2-u2-l8', '2-2-u2-l9'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const star = rng.int(3, 9);
        const triPool = [3, 4, 5, 6, 7, 8, 9].filter(function (x) { return x !== star; });
        const tri = rng.pick(triPool);
        const sq = star * star;
        const prod2 = star * tri;
        const choices = H.buildNumChoices(rng, tri, [star, Math.max(1, tri - 1), Math.min(9, tri + 1)], { min: 1, max: 9 });
        return {
          fp: 'u22_2_v4_smc_' + star + '_' + tri,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l9',
          prompt: '두 양팔저울이 모두 수평을 이루고 있습니다. 같은 모양은 같은 수를 나타낼 때, <b>▲</b>에 알맞은 수는 얼마인가요?',
          speechText: '별 곱하기 별은 ' + sq + '이고, 별 곱하기 세모는 ' + prod2 + '일 때 세모는 얼마인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '저울 ①', visual: { type: 'expr-balance', left: '★ × ★', right: String(sq), tilt: 'even', centerMark: '=' } },
              { label: '저울 ②', visual: { type: 'expr-balance', left: '★ × ▲', right: String(prod2), tilt: 'even', centerMark: '=' } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(tri),
          answerDisplay: String(tri),
          hints: [
            '저울 ①에서 같은 두 수를 곱해 ' + sq + '이 되는 수 ★를 찾으세요.',
            star + ' × ' + star + ' = ' + sq + '이므로 ★ = ' + star + '이에요.',
            '저울 ②에서 ' + star + ' × ▲ = ' + prod2 + '이므로 ▲ = ' + tri + '이에요.'
          ],
          explanation: '★ × ★ = ' + sq + '에서 ★ = ' + star + '이고, ' + star + ' × ▲ = ' + prod2 + '에서 ▲ = ' + tri + '입니다.',
          parentTip: '같은 수 곱하기(3×3=9, 4×4=16, …, 9×9=81)를 먼저 찾아 두 번째 식에 대입하는 추론입니다.'
        };
      }
    },
    {
      id: 'u22_2_v4_max_product_cards',
      lessonIds: ['2-2-u2-l8', '2-2-u2-l9'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const cards = H.distinctInts(rng, 4, 2, 9);
        const sorted = cards.slice().sort(function (a, b) { return a - b; });
        const maxP = sorted[3] * sorted[2];
        const minP = sorted[0] * sorted[1];
        const ans = maxP - minP;
        const choices = H.buildNumChoices(rng, ans, [maxP, minP, ans + 5], { min: 1, max: 80 });
        return {
          fp: 'u22_2_v4_mpc_' + sorted.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l9',
          prompt: '수 카드 4장 중 <b>서로 다른 2장</b>을 골라 곱할 때, <b>가장 큰 곱</b>과 <b>가장 작은 곱</b>의 차는 얼마인가요?',
          speechText: '수 카드 4장 중 서로 다른 2장을 골라 곱할 때 가장 큰 곱과 가장 작은 곱의 차는 얼마인가요?',
          visual: { type: 'digit-cards', cards: cards },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '가장 큰 곱은 가장 큰 두 카드 ' + sorted[3] + ' × ' + sorted[2] + ' = ' + maxP + '이에요.',
            '가장 작은 곱은 가장 작은 두 카드 ' + sorted[0] + ' × ' + sorted[1] + ' = ' + minP + '이에요.',
            '두 곱의 차는 ' + maxP + ' − ' + minP + ' = ' + ans + '이에요.'
          ],
          explanation: '가장 큰 곱(' + maxP + ') − 가장 작은 곱(' + minP + ') = ' + ans + '입니다.',
          parentTip: '카드를 크기순으로 정리해 큰 두 수의 곱과 작은 두 수의 곱을 차례로 구하게 해 주세요.'
        };
      }
    }
  ]);
})(window);
