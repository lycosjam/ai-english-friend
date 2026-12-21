/* =========================================================
   grades/g2/variants/2-2-u1-lv34.js · 2학년 2학기 1단원 [네 자리 수] 변형·오개념 Lv.3~4 (5종)
   - 선행 금지: 만(10000) 이상(정답·문제 범위), 네 자리 수 세로셈, ×·÷ 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  MathBank.helpers.registerVariants('2-2-u1', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u22_1_v3_shop_compare_4d',
      lessonIds: ['2-2-u1-l6', '2-2-u1-l7'],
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
      id: 'u22_1_v3_money_bundle_remain',
      lessonIds: ['2-2-u1-l3', '2-2-u1-l7'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const b1000 = rng.int(3, 6);
        const c100 = rng.int(5, 9);
        const c10 = rng.int(0, 4);
        const total = b1000 * 1000 + c100 * 100 + c10 * 10;
        const s1000 = rng.int(1, b1000 - 1);
        const s100 = rng.int(1, c100 - 1);
        const straw = s1000 * 1000 + s100 * 100;
        const rem = total - straw;
        const r1000 = b1000 - s1000;
        const r100 = c100 - s100;
        const choices = H.buildNumChoices(rng, rem, [rem + 100, Math.max(100, rem - 100), rem + 1000], { min: 100, max: 9990, unit: '원' });
        return {
          fp: 'u22_1_v3_mbr_' + total + '_' + straw,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l3',
          prompt: H.withJosa(name, '이/가') + ' 아래 돈으로 <b>딸기우유(' + straw + '원)</b> 1팩과 <b>바나나우유</b> 1팩을 딱 맞게 샀습니다. 바나나우유는 얼마인가요?',
          visual: { type: 'coin-bill-set', b1000: b1000, c100: c100, c10: c10 },
          inputType: 'choice',
          choices: choices,
          answer: rem + '원',
          answerDisplay: rem + '원',
          hints: [
            '1000원 지폐 ' + s1000 + '장과 100원 동전 ' + s100 + '개를 먼저 묶어 딸기우유 값(' + straw + '원)을 따로 빼 두세요.',
            '남은 돈은 1000원 ' + r1000 + '장, 100원 ' + r100 + '개' + (c10 > 0 ? (', 10원 ' + c10 + '개') : '') + '예요.',
            '남은 돈을 모두 합하면 ' + rem + '원이에요!'
          ],
          explanation: '낸 돈 ' + total + '원에서 딸기우유 값 ' + straw + '원(1000원 ' + s1000 + '장, 100원 ' + s100 + '개)을 묶어 덜어 내면 1000원 ' + r1000 + '장, 100원 ' + r100 + '개' + (c10 > 0 ? (', 10원 ' + c10 + '개') : '') + '가 남아 바나나우유는 ' + rem + '원입니다.',
          parentTip: '세로셈 받아내림 없이 실제 지폐·동전을 묶어 덜어 내고 남은 돈을 읽어 내는 활동입니다.'
        };
      }
    },
    {
      id: 'u22_1_v3_place_secret_word',
      lessonIds: ['2-2-u1-l4', '2-2-u1-l7'],
      level: 3,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const d = H.distinctInts(rng, 4, 2, 9);
        const num = d[0] * 1000 + d[1] * 100 + d[2] * 10 + d[3];
        const pIdx = rng.int(0, 3);
        const mults = [1000, 100, 10, 1];
        const pNames = ['천의 자리', '백의 자리', '십의 자리', '일의 자리'];
        const targetVal = d[pIdx] * mults[pIdx];
        const vals = rng.shuffle([d[pIdx], d[pIdx] * 10, d[pIdx] * 100, d[pIdx] * 1000]);
        const marks = ['㉠', '㉡', '㉢', '㉣'];
        const ansMark = marks[vals.indexOf(targetVal)];
        const disp = d.map(function (ch, idx) {
          return idx === pIdx ? ('<u><b>' + ch + '</b></u>') : String(ch);
        }).join('');
        return {
          fp: 'u22_1_v3_psw_' + num + '_' + pIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l4',
          prompt: '<b>' + disp + '</b>에서 밑줄 친 숫자 <b>' + d[pIdx] + '</b>' + ko.j(d[pIdx], '이/가') + ' 실제로 나타내는 값을 아래 표에서 찾아 기호를 고르세요.',
          visual: {
            type: 'info-table',
            headers: ['기호', '㉠', '㉡', '㉢', '㉣'],
            rows: [['나타내는 값', String(vals[0]), String(vals[1]), String(vals[2]), String(vals[3])]]
          },
          inputType: 'choice',
          choices: marks.slice(),
          answer: ansMark,
          answerDisplay: ansMark + ' (' + targetVal + ')',
          hints: [
            '밑줄 친 숫자 ' + ko.w(d[pIdx], '은/는') + ' ' + pNames[pIdx] + '에 있어요.',
            pNames[pIdx] + '의 숫자 ' + ko.w(d[pIdx], '은/는') + ' ' + ko.w(targetVal, '을/를') + ' 나타내요.',
            '표에서 ' + ko.w(targetVal, '을/를') + ' 찾으면 ' + ansMark + '이에요!'
          ],
          explanation: num + '에서 밑줄 친 ' + ko.w(d[pIdx], '은/는') + ' ' + pNames[pIdx] + ' 숫자이므로 ' + ko.w(targetVal, '을/를') + ' 나타내는 ' + ansMark + '입니다.',
          parentTip: '같은 숫자라도 놓인 자리에 따라 나타내는 값이 달라짐을 표에서 찾아 연결해 보세요.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u22_1_v4_compare_blank_count_4d',
      lessonIds: ['2-2-u1-l6', '2-2-u1-l7'],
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
          visual: {
            type: 'formula-card',
            html: '<b>' + th + '</b><span class="inline-blank sm"></span><b>' + t1 + o + ' &gt; ' + rightNum + '</b>'
          },
          inputType: 'choice',
          choices: choices,
          answer: ans + '개',
          answerDisplay: ans + '개',
          hints: [
            '천의 자리 숫자는 ' + ko.w(th, '으로/로') + ' 서로 같아요.',
            '십의 자리가 ' + t1 + ' < ' + t2 + '이므로 백의 자리 □가 ' + ko.w(hRight, '과/와') + ' 같으면 왼쪽이 더 작아져요!',
            '따라서 □에는 ' + (hRight + 1) + '부터 9까지 모두 ' + ans + '개가 들어갈 수 있어요.'
          ],
          explanation: '십의 자리가 ' + t1 + ' < ' + t2 + '이므로 □는 ' + hRight + '보다 커야 합니다. 가능한 숫자는 ' + (hRight + 1) + '~9로 모두 ' + ans + '개입니다.',
          parentTip: '백의 자리가 같을 때 다음 자리(십의 자리)까지 비교해야 함을 확인하는 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u22_1_v4_card_zero_fixed_4d',
      lessonIds: ['2-2-u1-l4', '2-2-u1-l6', '2-2-u1-l7'],
      level: 4,
      patternType: 'condition-filter',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const nz = H.distinctInts(rng, 3, 2, 9).sort(function (a, b) { return a - b; });
        const hFixed = rng.pick(nz);
        const rem = nz.filter(function (x) { return x !== hFixed; }).sort(function (a, b) { return a - b; });
        const ans = rem[0] * 1000 + hFixed * 100 + rem[1];
        const cards = rng.shuffle([0, nz[0], nz[1], nz[2]]);
        return {
          fp: 'u22_1_v4_czf_' + nz.join('') + '_' + hFixed,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
          needsFormulaLine: false,
          prompt: '수 카드 4장을 한 번씩만 모두 사용하여 <b>백의 자리 숫자가 나타내는 값이 ' + (hFixed * 100) + '</b>인 <b>가장 작은 네 자리 수</b>를 만들어 보세요.',
          visual: { type: 'digit-cards', cards: cards },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 백의 자리에 숫자 ' + ko.w(hFixed, '을/를') + ' 고정해 놓아요.',
            '남은 카드는 0, ' + rem[0] + ', ' + rem[1] + '인데 0은 천의 자리에 올 수 없어요!',
            '천의 자리에 ' + rem[0] + ', 십의 자리에 0, 일의 자리에 ' + ko.w(rem[1], '을/를') + ' 놓으면 ' + ans + '이에요!'
          ],
          explanation: '백의 자리에 ' + hFixed + ', 천의 자리에 0이 아닌 가장 작은 수 ' + rem[0] + ', 십의 자리에 0, 일의 자리에 ' + ko.w(rem[1], '을/를') + ' 놓아 ' + ans + '입니다.',
          parentTip: '조건 자리(백의 자리)를 먼저 고정한 뒤 "0은 맨 앞에 못 온다" 규칙을 적용하는 심화 문제입니다.'
        };
      }
    }
  ]);
})(window);
