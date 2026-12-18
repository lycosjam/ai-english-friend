/* =========================================================
   grades/g2/variants/2-2-u1-lv34.js · 2학년 2학기 1단원 [네 자리 수] 변형·오개념 Lv.3~4 (5종)
   - 선행 금지: 만(10000) 이상(정답·문제 범위), 네 자리 수 세로셈, ×·÷ 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('2-2-u1', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u22_1_v3_shop_compare_4d',
      lessonIds: ['2-2-u1-l6'],
      level: 3,
      patternType: 'extra-info',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const menu = [
          { name: '공책', icon: 'book', price: 2400 },
          { name: '크레파스', icon: 'crayon', price: 3800 },
          { name: '연필 세트', icon: 'pencil', price: 1900 },
          { name: '축구공', icon: 'ball', price: 4500 },
          { name: '쿠키 상자', icon: 'cookie', price: 3200 }
        ];
        const picked = rng.shuffle(menu).slice(0, 4);
        const sorted = picked.slice().sort(function (a, b) { return b.price - a.price; });
        const askSecond = rng.bool();
        const target = askSecond ? sorted[1] : sorted[2];
        const choices = H.buildConceptChoices(rng, target.name, picked.filter(function (m) { return m.name !== target.name; }).map(function (m) { return m.name; }));
        return {
          fp: 'u22_1_v3_sc4_' + picked.map(function (m) { return m.icon; }).join('_') + '_' + (askSecond ? '2' : '3'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
          prompt: H.withJosa(name, '이/가') + ' 문구점 가격표를 보고 있습니다. 가격이 <b>' + (askSecond ? '두 번째로 비싼' : '두 번째로 싼') + '</b> 물건은 무엇인가요?',
          speechText: '가격표에서 가격이 ' + (askSecond ? '두 번째로 비싼' : '두 번째로 싼') + ' 물건은 무엇인가요?',
          visual: {
            type: 'shop-menu',
            title: '문구점 가격표',
            items: picked.map(function (m) { return { name: m.name, price: m.price + '원', icon: m.icon }; })
          },
          inputType: 'choice',
          choices: choices,
          answer: target.name,
          answerDisplay: target.name,
          hints: [
            '네 물건의 가격을 천의 자리부터 비교해 큰 순서대로 적어 보세요.',
            '비싼 순서: ' + sorted.map(function (m) { return m.name + '(' + m.price + '원)'; }).join(' > '),
            (askSecond ? '두 번째로 비싼' : '두 번째로 싼') + ' 물건은 ' + target.name + '이에요.'
          ],
          explanation: '가격이 높은 순서대로 나열하면 ' + sorted.map(function (m) { return m.name; }).join(', ') + '이므로 답은 ' + target.name + '입니다.',
          parentTip: '가장 비싼 것이 아니라 "두 번째로 비싼/싼" 물건을 묻는 조건을 끝까지 읽게 해 주세요.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u22_1_v4_compare_blank_count_4d',
      lessonIds: ['2-2-u1-l6'],
      level: 4,
      patternType: 'case-count',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const th = rng.int(3, 8);
        const hRight = rng.int(3, 7);
        const t1 = rng.int(2, 5);
        const t2 = t1 + rng.int(1, 3);
        const o = rng.int(1, 9);
        const rightNum = th * 1000 + hRight * 100 + t2 * 10 + o;
        const ans = 9 - hRight;
        const choices = H.buildNumChoices(rng, ans, [ans + 1, ans - 1, hRight], { min: 1, max: 9, unit: '개' });
        return {
          fp: 'u22_1_v4_cbc4_' + th + '_' + hRight + '_' + t1 + '_' + t2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
          prompt: '크기 비교가 참이 되도록 <b>□</b> 안에 들어갈 수 있는 숫자(0~9)는 모두 몇 개인가요?',
          speechText: th + '네모' + t1 + o + '이 ' + rightNum + '보다 크도록 네모 안에 들어갈 수 있는 숫자는 모두 몇 개인가요?',
          visual: {
            type: 'formula-card',
            html: '<b>' + th + '</b><span class="inline-blank sm"></span><b>' + t1 + o + ' &gt; ' + rightNum + '</b>'
          },
          inputType: 'choice',
          choices: choices,
          answer: ans + '개',
          answerDisplay: ans + '개',
          hints: [
            '천의 자리 숫자는 ' + th + '으로 서로 같아요.',
            '십의 자리가 ' + t1 + ' < ' + t2 + '이므로 백의 자리 □가 ' + hRight + '과 같으면 왼쪽이 더 작아져요!',
            '따라서 □에는 ' + (hRight + 1) + '부터 9까지 모두 ' + ans + '개가 들어갈 수 있어요.'
          ],
          explanation: '십의 자리가 ' + t1 + ' < ' + t2 + '이므로 □는 ' + hRight + '보다 커야 합니다. 가능한 숫자는 ' + (hRight + 1) + '~9로 모두 ' + ans + '개입니다.',
          parentTip: '백의 자리가 같을 때 다음 자리(십의 자리)까지 비교해야 함을 확인하는 심화 문항입니다.'
        };
      }
    }
  ]);
})(window);
