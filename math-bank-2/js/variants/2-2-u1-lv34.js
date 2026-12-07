/* =========================================================
   js/variants/2-2-u1-lv34.js · 2학년 2학기 1단원 [네 자리 수] 변형·오개념 Lv.3~4 (5종)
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
    {
      id: 'u22_1_v3_skip_grid_4d',
      lessonIds: ['2-2-u1-l5'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const start = rng.int(2, 6) * 1000 + rng.int(1, 5) * 100 + rng.int(1, 6) * 10;
        const ans = start + 1200; // right 2 (+200), down 1 (+1000)
        const choices = H.buildNumChoices(rng, ans, [start + 2100, start + 1100, start + 1020], { min: 1000, max: 9999 });
        return {
          fp: 'u22_1_v3_sg4_' + start,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l5',
          prompt: '가로로 100씩, 세로로 1000씩 뛰어 세는 표입니다. <b>★</b>에 알맞은 수는 얼마인가요?',
          speechText: '가로로 100씩, 세로로 1000씩 뛰어 세는 표에서 별 자리에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'skip-grid-2d',
            hintRow: '100씩 커짐',
            hintCol: '1000씩 커짐',
            grid: [
              [String(start), String(start + 100), String(start + 200)],
              [String(start + 1000), null, '★']
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '윗줄 오른쪽 끝 칸은 ' + (start + 200) + '이에요.',
            '★는 ' + (start + 200) + '에서 아래로 한 칸(1000 커짐) 내려온 칸이에요.',
            (start + 200) + '에서 1000 커지면 ' + ans + '이에요.'
          ],
          explanation: (start + 200) + '에서 아래로 한 칸(1000 커짐) 이동하면 ' + ans + '입니다.',
          parentTip: '가로(+100)와 세로(+1000)의 뛰어 세기 단위를 구분해 한 단계씩 추적하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_1_v3_money_vs_b10_regroup',
      lessonIds: ['2-2-u1-l3', '2-2-u1-l6'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const th1 = rng.int(2, 5), h1 = rng.int(11, 14), t1 = rng.int(1, 5);
        const v1 = th1 * 1000 + h1 * 100 + t1 * 10;
        const th2 = th1 + 1, h2 = rng.int(1, 5), t2 = rng.int(1, 5);
        let v2 = th2 * 1000 + h2 * 100 + t2 * 10;
        if (v2 === v1) v2 += 100;
        const bigger = v1 > v2 ? '가' : '나';
        const other = bigger === '가' ? '나' : '가';
        const choices = H.buildConceptChoices(rng, bigger, [other, '둘 다 같다', '알 수 없다']);
        return {
          fp: 'u22_1_v3_mb4_' + v1 + '_' + v2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
          prompt: '가(수 모형)와 나(돈)가 나타내는 수 중에서 <b>더 큰 수</b>는 어느 쪽인가요?',
          speechText: '가 수 모형과 나 돈 중에서 더 큰 수는 어느 쪽인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: 'vs',
            items: [
              { label: '가', visual: { type: 'base10-4digit', th: th1, h: h1, t: t1, o: 0 } },
              { label: '나', visual: { type: 'coin-bill-set', b1000: Math.floor(v2 / 1000), c100: Math.floor((v2 % 1000) / 100), c10: Math.floor((v2 % 100) / 10) } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: bigger,
          answerDisplay: bigger,
          hints: [
            '가의 100 모형 ' + h1 + '개 중 10개를 1000 모형 1개로 바꾸면 ' + v1 + '이에요.',
            '나는 ' + v2 + '이에요.',
            v1 + '과 ' + v2 + '를 비교하면 더 큰 쪽은 ' + bigger + '예요.'
          ],
          explanation: '가는 ' + v1 + ', 나는 ' + v2 + '이므로 더 큰 쪽은 ' + bigger + '입니다.',
          parentTip: '천 모형이 적어 보여도 백 모형이 10개 넘으면 천 모형으로 올려 비교해야 합니다.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u22_1_v4_secret_clue_4d',
      lessonIds: ['2-2-u1-l4', '2-2-u1-l6'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const th = rng.int(3, 8);
        const h = rng.int(2, 7);
        const t = rng.int(1, 8);
        const o = rng.int(2, 9);
        const ans = th * 1000 + h * 100 + t * 10 + o;
        const choices = H.buildNumChoices(rng, ans, [th * 1000 + t * 100 + h * 10 + o, (th + 1) * 1000 + h * 100 + t * 10 + o, th * 1000 + h * 100 + o * 10 + t], { min: 1000, max: 9999 });
        return {
          fp: 'u22_1_v4_sc4_' + ans,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
          prompt: '조건 4가지를 모두 만족하는 네 자리 수는 얼마인가요?',
          speechText: '조건 네 가지를 모두 만족하는 네 자리 수는 얼마인가요?',
          visual: {
            type: 'clue-box',
            title: '조건 4개 비밀 수',
            clues: [
              '<b>' + (th * 1000) + '</b>보다 크고 <b>' + ((th + 1) * 1000) + '</b>보다 작아요.',
              '백의 자리 숫자가 나타내는 값은 <b>' + (h * 100) + '</b>이에요.',
              '십의 자리 숫자는 <b>' + t + '</b>이에요.',
              '일의 자리 숫자는 <b>' + o + '</b>이에요.'
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            (th * 1000) + '과 ' + ((th + 1) * 1000) + ' 사이의 수이므로 천의 자리 숫자는 ' + th + '이에요.',
            '백의 자리가 나타내는 값이 ' + (h * 100) + '이므로 백의 자리 숫자는 ' + h + '이에요.',
            '십의 자리 ' + t + ', 일의 자리 ' + o + '를 차례로 쓰면 ' + ans + '이에요.'
          ],
          explanation: '천의 자리 ' + th + ', 백의 자리 ' + h + ', 십의 자리 ' + t + ', 일의 자리 ' + o + '이므로 ' + ans + '입니다.',
          parentTip: '네 칸(□□□□)을 그려 조건마다 한 자리씩 채우면 실수 없이 풀 수 있습니다.'
        };
      }
    },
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
        const t2 = t1 + rng.int(1, 3); // t1 < t2 -> when h == hRight, left < right
        const o = rng.int(1, 9);
        const ans = 9 - hRight; // □ must be hRight+1 .. 9
        const choices = H.buildNumChoices(rng, ans, [ans + 1, ans - 1, hRight], { min: 1, max: 9, unit: '개' });
        return {
          fp: 'u22_1_v4_cbc4_' + th + '_' + hRight + '_' + t1 + '_' + t2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
          prompt: '<b>' + th + '□' + t1 + o + ' > ' + th + hRight + t2 + o + '</b>가 참이 되도록 <b>□</b> 안에 들어갈 수 있는 숫자(0~9)는 모두 몇 개인가요?',
          speechText: th + '네모' + t1 + o + '이 ' + th + hRight + t2 + o + '보다 크도록 네모 안에 들어갈 수 있는 숫자는 모두 몇 개인가요?',
          visual: { type: 'compare-box', left: th + '□' + t1 + o, right: String(th * 1000 + hRight * 100 + t2 * 10 + o) },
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
