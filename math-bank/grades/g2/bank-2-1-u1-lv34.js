/* =========================================================
   grades/g2/bank-2-1-u1-lv34.js · 2학년 1학기 1단원 [세 자리 수] 정석 Lv.3~4 (24종)
   - 구조화 분리 모듈: Lv.3 응용 12종 + Lv.4 ★심화 12종 (전 차시 고른 분산 · 동일 소재 1종 상한)
   - 선행 금지: 곱셈·나눗셈 기호, 1000 초과 수, 세 자리 받아내림 뺄셈 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;
  const H = MathBank.helpers;

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린', '슬기'];

  function uniqueChoices(rng, correct, candidates) {
    const set = [String(correct)];
    (candidates || []).forEach(function (c) {
      const s = String(c == null ? '' : c).trim();
      if (s && set.indexOf(s) === -1 && set.length < 4) set.push(s);
    });
    return rng.shuffle(set);
  }

  const templates = [
    /* ======================== LV.3 응용 (12종) ======================== */
    {
      id: 'u21_1_lv3_make100_bundles',
      lessonIds: ['2-1-u1-l1', '2-1-u1-l7'],
      level: 3,
      family: 'f_make_100_combo',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const pack10 = rng.int(4, 7);
        const pack5 = rng.pick([2, 4]);
        const cur = pack10 * 10 + pack5 * 5;
        if (cur >= 95) return null;
        const need10 = Math.floor((100 - cur) / 10);
        if ((100 - cur) % 10 !== 0) return null;
        return {
          fp: 'u21_1_m100b_' + pack10 + '_' + pack5,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l1',
          sourceTag: '응용 · 여러 묶음으로 100 만들기',
          prompt: H.withJosa(name, '이/가') + ' 책꽂이에 동화책 <b>100권</b>을 채우려고 합니다. 지금 <b>10권 묶음 ' + pack10 + '개</b>와 <b>5권 묶음 ' + pack5 + '개</b>가 있다면, <b>10권 묶음</b>이 몇 개 더 있어야 할까요?',
          visual: {
            type: 'clue-box',
            title: '책 100권 채우기',
            clues: [
              '지금 있는 책: 10권 묶음 <b>' + pack10 + '개</b> + 5권 묶음 <b>' + pack5 + '개</b>',
              '목표: 모두 <b>100권</b> 만들기'
            ]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(need10),
          answerDisplay: need10 + '개',
          hints: [
            '5권 묶음 2개는 10권 묶음 1개와 같아요. 지금 있는 책은 모두 ' + cur + '권이에요.',
            '100권이 되려면 ' + (100 - cur) + '권, 즉 10권 묶음이 ' + need10 + '개 더 필요해요.'
          ],
          explanation: '5권 묶음 ' + pack5 + '개는 ' + (pack5 * 5) + '권(10권 묶음 ' + (pack5 / 2) + '개)이므로 지금까지 ' + cur + '권입니다. 100권이 되려면 10권 묶음이 ' + need10 + '개 더 필요합니다.',
          parentTip: '익힘 7쪽 4번(책 100권 정리)을 묶음 환산 2단계 응용으로 확장한 문항입니다.'
        };
      }
    },
    {
      id: 'u21_1_lv3_skip_steps_to_100',
      lessonIds: ['2-1-u1-l1'],
      level: 3,
      family: 'f_skip_100',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const step = rng.pick([1, 10]);
        const times = step === 10 ? rng.int(3, 6) : rng.int(4, 8);
        const start = 100 - step * times;
        return {
          fp: 'u21_1_skst100_' + start + '_' + step,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l1',
          sourceTag: '응용 · 100까지 뛰어 센 횟수',
          prompt: H.withJosa(name, '은/는') + ' <b>' + start + '</b>에서 출발하여 <b>' + step + '씩</b> 뛰어 세어 <b>100</b>에 도착했습니다. 모두 몇 번 뛰어 세었을까요?',
          visual: {
            type: 'skip-train',
            items: [{ val: String(start) }, { val: String(start + step) }, { val: '···' }, { val: '100', hi: true }]
          },
          inputType: 'keypad',
          answerUnit: '번',
          answer: String(times),
          answerDisplay: times + '번',
          hints: [start + '에서 ' + step + '씩 뛰어 세어 100까지 몇 번인지 세어 보세요.', '모두 ' + times + '번 뛰어 세면 100에 도착해요.'],
          explanation: start + '에서 ' + step + '씩 ' + times + '번 뛰어 세면 100이 됩니다.',
          parentTip: '출발 수는 0번이고 첫 번째 뛰어 센 수부터 1번으로 세는지 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv3_money_need_100',
      lessonIds: ['2-1-u1-l2', '2-1-u1-l7'],
      level: 3,
      family: 'f_money_exchange',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const have100 = rng.int(2, 5);
        const have10 = 10;
        const goalH = rng.int(have100 + 2, 9);
        const curMoney = have100 * 100 + have10 * 10;
        const goalMoney = goalH * 100;
        const need100 = (goalMoney - curMoney) / 100;
        return {
          fp: 'u21_1_mn100_' + have100 + '_' + goalH,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l2',
          sourceTag: '응용 · 동전 바꾸기',
          prompt: H.withJosa(name, '은/는') + ' 그림처럼 100원 동전 <b>' + have100 + '개</b>와 10원 동전 <b>10개</b>를 가지고 있습니다. <b>' + goalMoney + '원</b>이 되려면 100원 동전이 몇 개 더 있어야 할까요?',
          visual: { type: 'coin-bill-set', b1000: 0, c100: have100, c10: 10 },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(need100),
          answerDisplay: need100 + '개',
          hints: [
            '10원 동전 10개는 100원 1개와 같으므로 지금 가진 돈은 모두 ' + curMoney + '원이에요.',
            goalMoney + '원이 되려면 100원 동전이 ' + need100 + '개 더 필요해요.'
          ],
          explanation: '10원 동전 ' + have10 + '개는 ' + (have10 * 10) + '원이므로 가진 돈은 ' + curMoney + '원입니다. ' + goalMoney + '원이 되려면 100원 동전이 ' + need100 + '개 더 필요합니다.',
          parentTip: '10원 10개 = 100원 관계를 이용해 먼저 전체 금액을 몇백 원으로 바꾼 뒤 부족한 개수를 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv3_regroup_10s',
      lessonIds: ['2-1-u1-l3', '2-1-u1-l7'],
      level: 3,
      family: 'f_regroup_3d',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const h = rng.int(2, 7);
        const t = rng.int(11, 18);
        const o = rng.int(1, 9);
        const ans = h * 100 + t * 10 + o;
        return {
          fp: 'u21_1_reg10_' + h + '_' + t + '_' + o,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l3',
          sourceTag: '응용 · 10 모형 묶어 올리기',
          prompt: '100이 <b>' + h + '개</b>, 10이 <b>' + t + '개</b>, 1이 <b>' + o + '개</b>인 세 자리 수는 얼마인가요?',
          visual: { type: 'base10-3digit', h: h, t: t, o: o },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '10 모형 10개를 묶어 100 모형 1개로 바꾸면 100 모형은 ' + (h + 1) + '개, 10 모형은 ' + (t - 10) + '개가 돼요.',
            '따라서 나타내는 수는 ' + ans + '이에요.'
          ],
          explanation: '10이 ' + t + '개는 100이 1개와 10이 ' + (t - 10) + '개이므로 100이 ' + (h + 1) + '개, 10이 ' + (t - 10) + '개, 1이 ' + o + '개인 수 ' + ans + '입니다.',
          parentTip: '익힘 10쪽 3번(10장 묶음 12개 + 100장 묶음 4개) 원형으로 자리 올림 묶음 감각을 기릅니다.'
        };
      }
    },
    {
      id: 'u21_1_lv3_shop_combo_3d',
      lessonIds: ['2-1-u1-l3', '2-1-u1-l7'],
      level: 3,
      family: 'f_money_3d',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const combos = [
          { paid: 240, ans: '독서대 1, 색연필 1, 수첩 1', wrongs: ['크레파스 2, 수첩 3', '독서대 1, 색연필 2', '크레파스 1, 색연필 4'] },
          { paid: 235, ans: '독서대 1, 색연필 1, 지우개 1', wrongs: ['크레파스 2, 수첩 3', '독서대 1, 수첩 3, 연필 2', '크레파스 2, 색연필 1, 지우개 2'] },
          { paid: 220, ans: '크레파스 2, 수첩 2', wrongs: ['독서대 1, 색연필 1', '크레파스 1, 색연필 3', '독서대 1, 수첩 1, 지우개 1'] },
          { paid: 145, ans: '크레파스 1, 색연필 1, 수첩 1, 지우개 1', wrongs: ['크레파스 1, 색연필 2', '독서대 1, 수첩 4', '크레파스 1, 수첩 3, 지우개 2'] }
        ];
        const sc = rng.pick(combos);
        return {
          fp: 'u21_1_shop_' + sc.paid,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l3',
          sourceTag: '익힘 원형 · 시장놀이 조합',
          prompt: H.withJosa(name, '이/가') + ' 시장놀이에서 <b>' + sc.paid + '원</b>을 딱 맞게 내고 물건을 샀습니다. ' + H.withJosa(name, '이/가') + ' 산 물건으로 알맞은 것을 고르세요.',
          visual: {
            type: 'shop-menu',
            title: '시장놀이 가격표',
            cols: 3,
            items: [
              { name: '독서대', price: '200원', icon: 'book' },
              { name: '크레파스', price: '100원', icon: 'crayon' },
              { name: '색연필', price: '30원', icon: 'pencil' },
              { name: '수첩', price: '10원', icon: 'book' },
              { name: '지우개', price: '5원', icon: 'eraser' },
              { name: '연필', price: '1원', icon: 'pencil' }
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '각 보기의 물건 값을 100원, 10원, 1원 단위로 나누어 더해 보세요.',
            '합이 딱 ' + sc.paid + '원이 되는 보기는 ‘' + sc.ans + '’이에요.'
          ],
          explanation: '‘' + sc.ans + '’의 값을 모두 더하면 ' + sc.paid + '원이 됩니다.',
          parentTip: '익힘 11쪽 4번 시장놀이 원형입니다. 100원·10원·1원 자릿값으로 금액을 분해해 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv3_same_digit_sum_diff',
      lessonIds: ['2-1-u1-l4', '2-1-u1-l7'],
      level: 3,
      family: 'f_same_digit',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const d = rng.int(2, 9);
        const other = rng.pick([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (x) { return x !== d; }));
        const inOnes = rng.bool();
        const num = inOnes ? (d * 100 + other * 10 + d) : (d * 100 + d * 10 + other);
        const highVal = d * 100;
        const lowVal = inOnes ? d : (d * 10);
        const lowPlace = inOnes ? '일의 자리' : '십의 자리';
        const ans = highVal + lowVal;
        return {
          fp: 'u21_1_sdv_' + num + '_' + (inOnes ? 'o' : 't'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l4',
          sourceTag: '응용 · 같은 숫자의 자릿값 합',
          prompt: '세 자리 수 <b>' + num + '</b>에서 두 숫자 <b>' + d + '</b>' + ko.j(d, '이/가') + ' 각각 나타내는 값의 <b>합</b>은 얼마인가요?',
          visual: { type: 'formula-card', html: '<span style="font-size:20px;font-weight:900;">' + num + '</span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '백의 자리 ' + ko.w(d, '은/는') + ' ' + highVal + ', ' + lowPlace + ' ' + ko.w(d, '은/는') + ' ' + ko.w(lowVal, '을/를') + ' 나타내요.',
            highVal + ' + ' + lowVal + ' = ' + ans + '이에요.'
          ],
          explanation: '백의 자리 ' + ko.w(d, '은/는') + ' ' + highVal + ', ' + lowPlace + ' ' + ko.w(d, '은/는') + ' ' + lowVal + '이므로 합은 ' + highVal + ' + ' + lowVal + ' = ' + ans + '입니다.',
          parentTip: '교과서 22쪽(323의 두 3)처럼 같은 숫자라도 자리에 따라 값이 다름을 합으로 확인합니다.'
        };
      }
    },
    {
      id: 'u21_1_lv3_grid_cross_filter',
      lessonIds: ['2-1-u1-l4', '2-1-u1-l7'],
      level: 3,
      family: 'f_grid_filter',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const baseH = rng.pick([4, 5, 6, 7, 8]);
        const start = baseH * 100 - 19;
        const rows = [];
        for (let r = 0; r < 3; r++) {
          const row = [];
          for (let c = 0; c < 10; c++) row.push(start + r * 10 + c);
          rows.push(row);
        }
        const wantTenZero = rng.bool();
        const oDigit = rng.int(1, 9);
        const tDigit = wantTenZero ? 0 : 9;
        const ans = wantTenZero ? (baseH * 100 + oDigit) : ((baseH - 1) * 100 + 90 + oDigit);
        return {
          fp: 'u21_1_gcf_' + baseH + '_' + tDigit + '_' + oDigit,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l4',
          sourceTag: '익힘 원형 · 수 배열표 교차 찾기',
          prompt: '수 배열표에서 <b>십의 자리 숫자가 ' + tDigit + '</b>이고, <b>일의 자리 숫자가 ' + oDigit + '</b>인 수는 얼마인가요?',
          visual: {
            type: 'number-grid-chart',
            title: start + ' ~ ' + (start + 29) + ' 수 배열표',
            cols: 10,
            rows: rows
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 십의 자리 숫자가 ' + tDigit + '인 가로줄을 찾아보세요.',
            '그중에서 일의 자리 숫자가 ' + oDigit + '인 세로줄과 만나는 수는 ' + ans + '이에요.'
          ],
          explanation: '십의 자리 숫자가 ' + tDigit + '이고 일의 자리 숫자가 ' + oDigit + '인 수는 ' + ans + '입니다.',
          parentTip: '익힘 13쪽 5번 원형입니다. 두 자릿수 조건이 교차하는 수를 배열표에서 찾는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_1_lv3_place_secret_word',
      lessonIds: ['2-1-u1-l4', '2-1-u1-l7'],
      level: 3,
      family: 'f_place_cipher',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sets = [
          {
            fp: 'book',
            numsHtml: '① <u>8</u>95 &nbsp;&nbsp; ② 6<u>8</u>2 &nbsp;&nbsp; ③ 70<u>2</u>',
            vals: [800, 80, 2],
            table: [['8', '도'], ['80', '읽'], ['800', '책'], ['2', '기'], ['20', '놀'], ['200', '방']],
            ans: '책 읽 기',
            word: '책읽기'
          },
          {
            fp: 'lib',
            numsHtml: '① <u>5</u>14 &nbsp;&nbsp; ② 3<u>5</u>6 &nbsp;&nbsp; ③ 94<u>5</u>',
            vals: [500, 50, 5],
            table: [['5', '관'], ['50', '서'], ['500', '도'], ['4', '집'], ['40', '방'], ['400', '글']],
            ans: '도 서 관',
            word: '도서관'
          },
          {
            fp: 'smile',
            numsHtml: '① <u>7</u>31 &nbsp;&nbsp; ② 2<u>4</u>9 &nbsp;&nbsp; ③ 61<u>7</u>',
            vals: [700, 40, 7],
            table: [['7', '음'], ['70', '꿈'], ['700', '큰'], ['4', '별'], ['40', '웃'], ['400', '숲']],
            ans: '큰 웃 음',
            word: '큰웃음'
          }
        ];
        const sc = rng.pick(sets);
        const chips = rng.shuffle(sc.table.map(function (p) { return p[1]; }));
        return {
          fp: 'u21_1_psw_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l4',
          sourceTag: '교과서 28쪽 4번 원형 · 자릿값 비밀 낱말',
          prompt: '밑줄 친 숫자가 나타내는 값을 표에서 찾아 ①, ②, ③ 순서대로 <b>비밀 낱말</b>을 완성해 보세요.<br/><b>' + sc.numsHtml + '</b>',
          visual: {
            type: 'info-table',
            headers: ['나타내는 값'].concat(sc.table.map(function (p) { return p[0]; })),
            rows: [['글자'].concat(sc.table.map(function (p) { return p[1]; }))]
          },
          inputType: 'chip-pad',
          chips: chips,
          chipSeparator: ' ',
          answer: sc.ans,
          answerDisplay: sc.word + ' (' + sc.vals.join(', ') + ')',
          hints: [
            '① ' + sc.vals[0] + ', ② ' + sc.vals[1] + ', ③ ' + sc.vals[2] + '에 해당하는 글자를 표에서 찾으세요.',
            '차례대로 이어 읽으면 ‘' + sc.word + '’이에요!'
          ],
          explanation: '밑줄 친 숫자가 나타내는 값은 차례대로 ' + sc.vals.join(', ') + '이므로 비밀 낱말은 ‘' + sc.word + '’입니다.',
          parentTip: '교과서 28쪽 4번 원형입니다. 숫자 자체와 자릿값을 구별해 낱말을 완성해 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv3_skip_grid2d',
      lessonIds: ['2-1-u1-l5', '2-1-u1-l7'],
      level: 3,
      family: 'f_skip_grid2d',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const base = rng.int(2, 5) * 100 + rng.int(1, 5) * 10 + rng.int(1, 9);
        const grid = [
          [String(base), String(base + 10), String(base + 20)],
          [String(base + 100), String(base + 110), '?'],
          [String(base + 200), '?', '★']
        ];
        const ans = base + 220;
        return {
          fp: 'u21_1_sg2d_' + base,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l5',
          sourceTag: '응용 · 2차원 뛰어 세기',
          prompt: '오른쪽으로 <b>10씩</b>, 아래로 <b>100씩</b> 뛰어 센 표입니다. <b>★</b>에 알맞은 수는 얼마인가요?',
          visual: { type: 'skip-grid-2d', hintRow: '10씩 커짐', hintCol: '100씩 커짐', grid: grid },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            base + '에서 아래로 2칸(+200) 가면 ' + (base + 200) + '이에요.',
            '거기서 오른쪽으로 2칸(+20) 가면 ' + ans + '이에요.'
          ],
          explanation: base + '에서 아래로 100씩 2번(' + (base + 200) + '), 오른쪽으로 10씩 2번(' + ans + ') 뛰어 세면 ' + ans + '입니다.',
          parentTip: '가로(+10)와 세로(+100) 규칙을 결합해 원하는 칸을 추론하는 응용 문항입니다.'
        };
      }
    },
    {
      id: 'u21_1_lv3_skip_steps_combo',
      lessonIds: ['2-1-u1-l5', '2-1-u1-l7'],
      level: 3,
      family: 'f_skip_multi_step',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const askJumps = rng.bool();
        if (askJumps) {
          const start = rng.int(2, 7) * 100 + rng.int(2, 5) * 10 + rng.int(1, 9);
          const jumps = rng.int(4, 7);
          const target = start + jumps * 10;
          return {
            fp: 'u21_1_skc_j_' + start + '_' + jumps,
            lessonId: (ctx && ctx.lessonId) || '2-1-u1-l5',
            sourceTag: '응용 · 뛰어 센 횟수',
            prompt: '<b>' + start + '</b>부터 <b>10씩</b> 뛰어 세었더니 <b>' + target + '</b>' + ko.j(target, '이/가') + ' 되었습니다. 10씩 모두 몇 번 뛰어 센 것인가요?',
            visual: {
              type: 'number-line',
              ticks: [{ label: String(start), highlight: true }, { label: String(start + 10) }, { label: '...' }, { label: String(target), highlight: true }],
              jumps: [{ fromIdx: 0, toIdx: 1, label: '+10' }]
            },
            inputType: 'keypad',
            answerUnit: '번',
            answer: String(jumps),
            answerDisplay: jumps + '번',
            hints: [
              start + '에서 10씩 뛰어 세며 ' + ko.w(target, '이/가') + ' 될 때까지 손가락으로 횟수를 세어 보세요.',
              '모두 ' + jumps + '번 뛰어 세었어요.'
            ],
            explanation: start + '부터 10씩 ' + jumps + '번 뛰어 세면 ' + ko.w(target, '이/가') + ' 됩니다.',
            parentTip: '자리 올림이 끼어 있어도 10씩 차례로 세어 횟수를 구하는지 확인해 주세요.'
          };
        }
        const start = rng.int(2, 5) * 100 + rng.int(1, 5) * 10 + rng.int(1, 9);
        const addH = rng.int(2, 3);
        const addT = rng.int(2, 4);
        const ans = start + addH * 100 + addT * 10;
        if (ans > 999) return null;
        return {
          fp: 'u21_1_skc_v_' + start + '_' + addH + '_' + addT,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l5',
          sourceTag: '응용 · 복합 뛰어 세기',
          prompt: '<b>' + start + '</b>에서 <b>100씩 ' + addH + '번</b> 뛰어 세고, 다시 <b>10씩 ' + addT + '번</b> 뛰어 세면 어떤 수가 될까요?',
          visual: {
            type: 'number-line',
            ticks: [{ label: String(start), highlight: true }, { label: '?' }, { blank: true, placeholder: '★', highlight: true }],
            jumps: [
              { fromIdx: 0, toIdx: 1, label: '100씩 ' + addH + '번' },
              { fromIdx: 1, toIdx: 2, label: '10씩 ' + addT + '번' }
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 100씩 ' + addH + '번 뛰면 ' + (start + addH * 100) + '이에요.',
            '거기서 10씩 ' + addT + '번 더 뛰면 ' + ans + '이에요.'
          ],
          explanation: start + ' → (+' + (addH * 100) + ') ' + (start + addH * 100) + ' → (+' + (addT * 10) + ') ' + ans + '입니다.',
          parentTip: '100씩 뛴 중간 수를 꼭 옆에 적은 뒤 10씩 이어 뛰도록 지도해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv3_blank_compare_all',
      lessonIds: ['2-1-u1-l6', '2-1-u1-l7'],
      level: 3,
      family: 'f_ineq_blank',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const askCount = rng.bool();
        const h = rng.int(3, 8);
        const t = rng.int(2, 8);
        const o = rng.int(3, 7);
        const isGreater = rng.bool();
        const validDigits = [];
        for (let d = 0; d <= 9; d++) {
          const left = h * 100 + t * 10 + d;
          const right = h * 100 + t * 10 + o;
          if (isGreater ? (left > right) : (left < right)) validDigits.push(d);
        }
        const expr = '<b>' + h + t + '</b><span class="inline-blank"></span> <b>' + (isGreater ? '&gt;' : '&lt;') + ' ' + h + t + o + '</b>';
        if (askCount) {
          return {
            fp: 'u21_1_bc_cnt_' + h + t + o + '_' + (isGreater ? 'g' : 'l'),
            lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
            sourceTag: '교과서 원형 · □ 안의 숫자 개수',
            prompt: '크기 비교가 맞도록 □ 안에 들어갈 수 있는 숫자는 <b>모두 몇 개</b>인가요?',
            visual: { type: 'formula-card', html: expr },
            inputType: 'keypad',
            answerUnit: '개',
            answer: String(validDigits.length),
            answerDisplay: validDigits.length + '개 (' + validDigits.join(', ') + ')',
            hints: [
              '백의 자리와 십의 자리가 같으므로 일의 자리 숫자만 비교하면 돼요.',
              '□에 들어갈 수 있는 숫자는 ' + validDigits.join(', ') + '로 모두 ' + validDigits.length + '개예요.'
            ],
            explanation: '□ 안에 들어갈 수 있는 숫자는 ' + validDigits.join(', ') + '이므로 모두 ' + validDigits.length + '개입니다.',
            parentTip: '교과서 29쪽 5번·익힘 16쪽 3번 원형입니다. 0도 포함될 수 있음을 꼭 확인해 주세요.'
          };
        }
        const ans = isGreater ? validDigits[0] : validDigits[validDigits.length - 1];
        const qWord = isGreater ? '가장 작은' : '가장 큰';
        return {
          fp: 'u21_1_bc_ext_' + h + t + o + '_' + (isGreater ? 'g' : 'l'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          sourceTag: '익힘 핵심유형 · □ 안의 숫자',
          prompt: '크기 비교가 맞도록 □ 안에 들어갈 수 있는 <b>' + qWord + ' 숫자</b>는 얼마인가요?',
          visual: { type: 'formula-card', html: expr },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '□에 들어갈 수 있는 숫자는 ' + validDigits.join(', ') + '예요.',
            '그중에서 ' + qWord + ' 숫자는 ' + ans + '이에요.'
          ],
          explanation: '□에 들어갈 수 있는 숫자(' + validDigits.join(', ') + ') 중 ' + qWord + ' 숫자는 ' + ans + '입니다.',
          parentTip: '가능한 숫자를 모두 써 본 뒤 조건에 맞는 하나를 고르게 지도해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv3_digit_change_delta',
      lessonIds: ['2-1-u1-l4', '2-1-u1-l7'],
      level: 3,
      family: 'f_digit_delta',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const place = rng.pick(['h', 't']);
        const isUp = rng.bool();
        const d1 = isUp ? rng.int(2, 5) : rng.int(5, 8);
        const diffD = rng.int(2, 4);
        const d2 = isUp ? (d1 + diffD) : (d1 - diffD);
        const other1 = rng.int(1, 9);
        const other2 = rng.int(1, 9);
        const h1 = place === 'h' ? d1 : other1;
        const t1 = place === 't' ? d1 : other1;
        const o1 = other2;
        const h2 = place === 'h' ? d2 : other1;
        const t2 = place === 't' ? d2 : other1;
        const o2 = other2;
        const num1 = h1 * 100 + t1 * 10 + o1;
        const num2 = h2 * 100 + t2 * 10 + o2;
        const placeName = place === 'h' ? '백의 자리' : '십의 자리';
        const mult = place === 'h' ? 100 : 10;
        const ans = diffD * mult;
        const dirWord = isUp ? '커질까요' : '작아질까요';
        const dirNoun = isUp ? '커집니다' : '작아집니다';
        return {
          fp: 'u21_1_dcd_' + place + '_' + num1 + '_' + num2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l4',
          sourceTag: '응용 · 자릿값 변화 추론',
          prompt: '세 자리 수 <b>' + num1 + '</b>에서 <b>' + placeName + ' 숫자 ' + d1 + '</b>' + ko.j(d1, '을/를') + ' <b>' + d2 + '</b>' + ko.j(d2, '으로/로') + ' 바꾸어 <b>' + num2 + '</b>' + ko.j(num2, '을/를') + ' 만들었습니다. 원래 수보다 얼마만큼 더 ' + dirWord + '?',
          visual: {
            type: 'place-table-3d',
            rows: [
              { digits: [String(h1), String(t1), String(o1)] },
              { digits: [String(h2), String(t2), String(o2)] }
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            placeName + ' 숫자만 ' + d1 + '에서 ' + d2 + '로 ' + diffD + '만큼 변했어요.',
            placeName + '에서 ' + diffD + '만큼 변하면 실제 수는 ' + ans + '만큼 ' + dirNoun + '.'
          ],
          explanation: placeName + ' 숫자가 ' + d1 + '에서 ' + d2 + '로 ' + diffD + '만큼 변했으므로 실제 크기는 ' + ans + '만큼 더 ' + dirNoun + '.',
          parentTip: '세 자리 뺄셈 없이도 자릿값의 의미만으로 수의 크기 변화를 바로 알아내는 원리 응용 문항입니다.'
        };
      }
    },

    /* ======================== LV.4 ★심화 (12종) ======================== */
    {
      id: 'u21_1_lv4_make100_cases',
      lessonIds: ['2-1-u1-l1', '2-1-u1-l7'],
      level: 4,
      family: 'f_make_100_combo',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const scenarios = [
          {
            fp: 'coin20_10',
            title: '20원짜리 카드와 10원짜리 카드로 100원 만들기',
            clues: ['<b>20원 카드</b>와 <b>10원 카드</b>를 <b>모두 1장 이상</b> 사용해요.', '합이 딱 <b>100원</b>이 되어야 해요.'],
            prompt: '20원 카드와 10원 카드를 <b>각각 1장 이상씩</b> 사용하여 <b>100원</b>을 만드는 방법은 모두 몇 가지인가요?',
            ans: 4,
            list: '(20원 1장+10원 8장), (2장+6장), (3장+4장), (4장+2장)'
          },
          {
            fp: 'pack30_10',
            title: '30권 상자와 10권 묶음으로 100권 만들기',
            clues: ['<b>30권 상자</b>와 <b>10권 묶음</b>을 <b>모두 1개 이상</b> 사용해요.', '책이 모두 <b>100권</b>이 되어야 해요.'],
            prompt: '30권 상자와 10권 묶음을 <b>각각 1개 이상씩</b> 사용하여 책 <b>100권</b>을 만드는 방법은 모두 몇 가지인가요?',
            ans: 3,
            list: '(30권 1상자+10권 7묶음), (2상자+4묶음), (3상자+1묶음)'
          },
          {
            fp: 'pack25_10',
            title: '50원 동전과 10원 동전으로 100원 만들기',
            clues: ['<b>50원 동전</b>과 <b>10원 동전</b>을 사용할 수 있어요. (안 써도 돼요)', '합이 딱 <b>100원</b>이 되어야 해요.'],
            prompt: '50원 동전과 10원 동전을 사용하여 <b>100원</b>을 만드는 방법은 모두 몇 가지인가요? (한 종류만 써도 됩니다.)',
            ans: 3,
            list: '(50원 2개), (50원 1개+10원 5개), (10원 10개)'
          }
        ];
        const sc = rng.pick(scenarios);
        return {
          fp: 'u21_1_m100c_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l1',
          sourceTag: '★심화 · 100 만들기 경우의 수',
          prompt: sc.prompt,
          visual: { type: 'clue-box', title: sc.title, clues: sc.clues },
          inputType: 'keypad',
          answerUnit: '가지',
          answer: String(sc.ans),
          answerDisplay: sc.ans + '가지',
          hints: [
            '큰 단위 개수를 1개, 2개, 3개... 순서대로 정하고 남은 양을 작은 단위로 채워 보세요.',
            '가능한 조합은 ' + sc.list + '로 모두 ' + sc.ans + '가지예요.'
          ],
          explanation: '큰 단위부터 차례대로 표로 정리하면 ' + sc.list + '로 모두 ' + sc.ans + '가지입니다.',
          parentTip: '큰 묶음 개수를 1개씩 늘려 가며 빠짐없이 세는 체계적 경우의 수 입문 문제입니다.'
        };
      }
    },
    {
      id: 'u21_1_lv4_exchange_compare_h',
      lessonIds: ['2-1-u1-l2', '2-1-u1-l7'],
      level: 4,
      family: 'f_money_exchange',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const pair = rng.shuffle(NAMES.slice()).slice(0, 2);
        const a = rng.int(2, 5);
        const b = rng.int(1, 3);
        const tot1H = a + b;
        const tot2H = rng.pick([2, 3, 4, 5, 6, 7, 8, 9].filter(function (x) { return x !== tot1H; }));
        const diff = Math.abs(tot1H - tot2H) * 100;
        const winner = tot1H > tot2H ? pair[0] : pair[1];
        return {
          fp: 'u21_1_exch_' + a + '_' + b + '_' + tot2H,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l2',
          sourceTag: '★심화 · 몇백 원 환산 비교',
          prompt: H.withJosa(pair[0], '은/는') + ' <b>100원 ' + a + '개와 10원 ' + (b * 10) + '개</b>, ' + H.withJosa(pair[1], '은/는') + ' <b>10원 ' + (tot2H * 10) + '개</b>를 가지고 있습니다. 더 많이 가진 친구는 다른 친구보다 <b>얼마 더 많이</b> 가지고 있나요?',
          visual: {
            type: 'info-table',
            headers: ['이름', '가진 돈'],
            rows: [
              [pair[0], '100원 ' + a + '개, 10원 ' + (b * 10) + '개'],
              [pair[1], '10원 ' + (tot2H * 10) + '개']
            ]
          },
          inputType: 'keypad',
          answerUnit: '원',
          answer: String(diff),
          answerDisplay: diff + '원 (' + winner + ')',
          hints: [
            pair[0] + ': ' + (a * 100) + ' + ' + (b * 100) + ' = ' + (tot1H * 100) + '원, ' + pair[1] + ': ' + (tot2H * 100) + '원이에요.',
            '두 금액의 차이는 ' + diff + '원이에요.'
          ],
          explanation: H.withJosa(pair[0], '은/는') + ' ' + (tot1H * 100) + '원, ' + H.withJosa(pair[1], '은/는') + ' ' + (tot2H * 100) + '원이므로 ' + H.withJosa(winner, '이/가') + ' ' + diff + '원 더 많습니다.',
          parentTip: '10원 10개 = 100원 관계를 이용해 모두 몇백 원 단위로 통일한 뒤 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv4_coin_double_regroup_3d',
      lessonIds: ['2-1-u1-l3', '2-1-u1-l7'],
      level: 4,
      family: 'f_regroup_3d',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const c100 = rng.int(1, 5);
        const c10 = rng.int(11, 15);
        const c1 = rng.int(11, 15);
        const total = c100 * 100 + c10 * 10 + c1;
        return {
          fp: 'u21_1_cdr3_' + c100 + '_' + c10 + '_' + c1,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l3',
          sourceTag: '★심화 · 이중 받아올림 금액',
          prompt: H.withJosa(name, '은/는') + ' <b>100원 동전 ' + c100 + '개</b>, <b>10원 동전 ' + c10 + '개</b>, <b>1원 동전 ' + c1 + '개</b>를 가지고 있습니다. 모두 얼마인가요?',
          visual: {
            type: 'info-table',
            headers: ['100원 동전', '10원 동전', '1원 동전'],
            rows: [[c100 + '개', c10 + '개', c1 + '개']]
          },
          inputType: 'keypad',
          answerUnit: '원',
          answer: String(total),
          answerDisplay: total + '원',
          hints: [
            '1원 ' + c1 + '개 = 10원 1개와 1원 ' + (c1 - 10) + '개! 이제 10원은 모두 ' + (c10 + 1) + '개가 돼요.',
            '10원 ' + (c10 + 1) + '개에서 10개를 100원 1개로 올리면 모두 ' + total + '원이에요.'
          ],
          explanation: '작은 단위부터 10개씩 윗단위로 받아올리면 100원 ' + (c100 + 1) + '개, 10원 ' + (c10 + 1 - 10) + '개, 1원 ' + (c1 - 10) + '개로 모두 ' + total + '원입니다.',
          parentTip: '1원→10원→100원으로 두 번 연속 묶어 올리는 3차시 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_1_lv4_fixed_models_minmax',
      lessonIds: ['2-1-u1-l3', '2-1-u1-l7'],
      level: 4,
      family: 'f_b10_compose',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const totalCnt = rng.int(6, 9);
        const askBig = rng.bool();
        const maxSide = totalCnt - 2;
        const ans = askBig
          ? (maxSide * 100 + 10 + 1)
          : (100 + 10 + maxSide);
        return {
          fp: 'u21_1_fmm_' + totalCnt + '_' + (askBig ? 'b' : 's'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l3',
          sourceTag: '★심화 · 수 모형 개수 조건',
          prompt: '100 모형, 10 모형, 1 모형을 <b>모두 합쳐 ' + totalCnt + '개</b>만 사용하여 만들 수 있는 <b>가장 ' + (askBig ? '큰' : '작은') + ' 세 자리 수</b>는 얼마인가요? (단, 세 종류의 모형을 모두 1개 이상 사용합니다.)',
          visual: {
            type: 'clue-box',
            title: '수 모형 만들기 조건',
            clues: [
              '100 모형 + 10 모형 + 1 모형 = 모두 <b>' + totalCnt + '개</b>',
              '세 종류의 모형을 <b>각각 1개 이상</b> 꼭 사용해요.'
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 세 종류를 1개씩 놓으면 남은 모형은 ' + (totalCnt - 3) + '개예요.',
            askBig
              ? ('가장 크게 만들려면 남은 모형을 모두 100 모형에 놓아 100이 ' + maxSide + '개, 10이 1개, 1이 1개 → ' + ans + '!')
              : ('가장 작게 만들려면 남은 모형을 모두 1 모형에 놓아 100이 1개, 10이 1개, 1이 ' + maxSide + '개 → ' + ans + '!')
          ],
          explanation: '세 종류를 1개씩 놓은 뒤 남은 ' + (totalCnt - 3) + '개를 모두 ' + (askBig ? '100 모형' : '1 모형') + '에 채우면 가장 ' + (askBig ? '큰' : '작은') + ' 수는 ' + ans + '입니다.',
          parentTip: '모형 개수가 정해졌을 때 높은 자리에 몰아줄수록 커지고 낮은 자리에 몰아줄수록 작아지는 자릿값 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_1_lv4_place_chain_riddle_3d',
      lessonIds: ['2-1-u1-l4', '2-1-u1-l7'],
      level: 4,
      family: 'f_place_riddle',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const refH = rng.int(4, 8);
        const refT = rng.int(1, 4);
        const o = rng.int(2, 5);
        const diff1 = rng.int(2, 4);
        const t = o + diff1;
        const h = rng.int(3, 8);
        const refNum = refH * 100 + refT * 10 + o;
        const num = h * 100 + t * 10 + o;
        if (refNum === num) return null;
        return {
          fp: 'u21_1_pcr3_' + num + '_' + refNum,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l4',
          sourceTag: '★심화 · 익힘 12쪽 자릿값 연쇄 추론',
          prompt: '세 가지 조건을 모두 만족하는 <b>세 자리 수</b>를 구해 보세요.',
          visual: {
            type: 'clue-box',
            title: '자릿값 탐정 카드',
            clues: [
              '백의 자리 숫자가 나타내는 값은 <b>' + (h * 100) + '</b>입니다.',
              '일의 자리 숫자는 <b>' + refNum + '</b>의 일의 자리 숫자와 똑같습니다.',
              '십의 자리 숫자는 일의 자리 숫자보다 <b>' + diff1 + ' 큽니다</b>.'
            ]
          },
          inputType: 'keypad',
          answer: String(num),
          answerDisplay: String(num),
          hints: [
            '백의 자리 = ' + h + ', ' + refNum + '의 일의 자리 숫자 = ' + o + '부터 적어요.',
            '십의 자리 = ' + o + ' + ' + diff1 + ' = ' + t + '이므로 ' + num + '이에요!'
          ],
          explanation: '백의 자리 ' + h + ', 일의 자리 ' + o + ', 십의 자리 ' + o + ' + ' + diff1 + ' = ' + t + '이므로 정답은 ' + num + '입니다.',
          parentTip: '익힘 12쪽 3번(지아의 수)을 연쇄 추론으로 확장한 4차시 전용 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_1_lv4_same_digit_reverse',
      lessonIds: ['2-1-u1-l4', '2-1-u1-l7'],
      level: 4,
      family: 'f_same_digit_rev',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const d = rng.int(2, 8);
        const mid = rng.pick([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (x) { return x !== d; }));
        const inOnes = rng.bool();
        const num = inOnes ? (d * 100 + mid * 10 + d) : (d * 100 + d * 10 + mid);
        const sumTwo = inOnes ? (d * 100 + d) : (d * 100 + d * 10);
        const otherPlace = inOnes ? '십의 자리' : '일의 자리';
        const otherVal = inOnes ? (mid * 10) : mid;
        const pairDesc = inOnes ? '백의 자리 숫자와 일의 자리 숫자' : '백의 자리 숫자와 십의 자리 숫자';
        return {
          fp: 'u21_1_sdrev_' + num + '_' + (inOnes ? 'o' : 't'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l4',
          sourceTag: '★심화 · 자릿값 합으로 원래 수 찾기',
          prompt: '다음 단서를 모두 만족하는 <b>세 자리 수</b>를 구해 보세요.',
          visual: {
            type: 'clue-box',
            title: '같은 숫자 자릿값 추론',
            clues: [
              ko.w(pairDesc, '이/가') + ' 서로 <b>같습니다</b>.',
              '같은 두 숫자가 나타내는 값의 합은 <b>' + sumTwo + '</b>입니다.',
              otherPlace + ' 숫자가 나타내는 값은 <b>' + otherVal + '</b>입니다.'
            ]
          },
          inputType: 'keypad',
          answer: String(num),
          answerDisplay: String(num),
          hints: [
            '같은 두 숫자의 자릿값 합이 ' + sumTwo + '이므로 같은 숫자는 ' + d + '예요!',
            otherPlace + ' 숫자 ' + ko.w(mid, '을/를') + ' 채워 넣으면 ' + num + '이에요.'
          ],
          explanation: '같은 숫자는 ' + d + '(' + (d * 100) + ' + ' + (inOnes ? d : d * 10) + ' = ' + sumTwo + '), ' + otherPlace + ' 숫자는 ' + mid + '이므로 원래 수는 ' + num + '입니다.',
          parentTip: '크기 비교 없이 순수 자릿값 합과 자리 전개만으로 원래 수를 복원하는 4차시 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_1_lv4_grid_901_jump_3d',
      lessonIds: ['2-1-u1-l5', '2-1-u1-l7'],
      level: 4,
      family: 'f_grid_901',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const start = rng.pick([971, 871, 771]);
        const r1 = rng.pick([1, 2]);
        const c1 = rng.pick([7, 8, 9]);
        const ans = start + r1 * 10 + c1;
        const rows = [];
        for (let r = 0; r < 3; r++) {
          const row = [];
          for (let c = 0; c < 10; c++) {
            const v = start + r * 10 + c;
            if (r === r1 && c === c1) row.push({ blank: true, mark: '★' });
            else if (r === 0 || c === 0) row.push(v);
            else row.push('');
          }
          rows.push(row);
        }
        return {
          fp: 'u21_1_g901_' + start + '_' + r1 + '_' + c1,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l5',
          sourceTag: '★심화 · 교과서 24쪽 수 배열표 추론',
          prompt: '오른쪽으로 <b>1씩</b>, 아래쪽으로 <b>10씩</b> 커지는 수 배열표입니다. 빈칸 <b>★</b>에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'number-grid-chart',
            title: start + ' ~ ' + (start + 29) + ' 수 배열표',
            cols: 10,
            rows: rows
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '★ 맨 위 칸 ' + (start + c1) + '에서 아래로 10씩 ' + r1 + '칸 내려오면 돼요.',
            (start + c1) + '에서 ' + (r1 * 10) + ' 커지면 ' + ans + '이에요!'
          ],
          explanation: '오른쪽(+1)과 아래쪽(+10) 규칙을 함께 쓰면 ★는 ' + ans + '입니다.',
          parentTip: '교과서 24쪽 1번(901~1000 수 배열표)의 가로·세로 규칙을 결합한 5차시 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_1_lv4_digit_sum_secret',
      lessonIds: ['2-1-u1-l6', '2-1-u1-l7'],
      level: 4,
      family: 'f_secret_3d',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const h = rng.int(4, 8);
        const t = rng.int(1, 7);
        const o = rng.pick([1, 3, 5, 7, 9]);
        if (h === t || t === o || h === o) return null;
        const ans = h * 100 + t * 10 + o;
        const sumHT = h + t;
        return {
          fp: 'u21_1_dss_' + ans,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          sourceTag: '★심화 · 조건 교차 비밀 수',
          prompt: '다음 단서를 모두 만족하는 <b>세 자리 수</b>를 구해 보세요.',
          visual: {
            type: 'clue-box',
            title: '비밀 수 단서',
            clues: [
              '<b>' + (h * 100) + '</b>보다 크고 <b>' + ((h + 1) * 100) + '</b>보다 작은 세 자리 수입니다.',
              '백의 자리 숫자와 십의 자리 숫자의 합은 <b>' + sumHT + '</b>입니다.',
              '일의 자리 숫자는 <b>' + (o - 1) + '보다 크고 ' + (o + 1) + '보다 작은 수</b>입니다.'
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '첫째 단서로 백의 자리 숫자는 ' + h + '이고, 셋째 단서로 일의 자리 숫자는 ' + o + '예요.',
            '백의 자리(' + h + ') + 십의 자리 = ' + sumHT + '이므로 십의 자리는 ' + t + ' → ' + ans + '!'
          ],
          explanation: '백의 자리는 ' + h + ', 십의 자리는 ' + sumHT + ' − ' + h + ' = ' + t + ', 일의 자리는 ' + o + '이므로 정답은 ' + ans + '입니다.',
          parentTip: '익힘 17쪽 6번을 자릿수 합 추론으로 확장한 문제입니다. 백·십·일 세 칸을 그려 채우게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv4_two_skips_meet',
      lessonIds: ['2-1-u1-l6', '2-1-u1-l7'],
      level: 4,
      family: 'f_skip_race',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const pair = rng.shuffle(NAMES.slice()).slice(0, 2);
        const n1 = pair[0], n2 = pair[1];
        const aStart = rng.int(2, 4) * 100 + rng.int(1, 5) * 10;
        const bStart = rng.int(7, 9) * 100 + rng.int(1, 5) * 10;
        const steps = rng.int(3, 5);
        const aEnd = aStart + steps * 100;
        const bEnd = bStart - steps * 10;
        if (aEnd > 999 || bEnd < 100 || aEnd === bEnd) return null;
        const askBigger = rng.bool();
        const winner = askBigger ? (aEnd > bEnd ? n1 : n2) : (aEnd < bEnd ? n1 : n2);
        return {
          fp: 'u21_1_tsm_' + aStart + '_' + bStart + '_' + steps + '_' + (askBigger ? 'b' : 's'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          sourceTag: '★심화 · 두 규칙 뛰어 세기 비교',
          prompt: '두 친구가 각각 <b>' + steps + '번</b> 뛰어 세었습니다. 마지막에 도착한 수가 더 <b>' + (askBigger ? '큰' : '작은') + '</b> 친구는 누구인가요?',
          visual: {
            type: 'clue-box',
            title: '두 친구의 뛰어 세기',
            clues: [
              '<b>' + n1 + '</b>: ' + aStart + '에서 <b>100씩 커지게</b> ' + steps + '번',
              '<b>' + n2 + '</b>: ' + bStart + '에서 <b>10씩 거꾸로</b> ' + steps + '번'
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, winner, [n1, n2, '두 수가 같다', '알 수 없다']),
          answer: winner,
          answerDisplay: winner + ' (' + n1 + ' ' + aEnd + ' / ' + n2 + ' ' + bEnd + ')',
          hints: [
            n1 + ': ' + aStart + '에서 100씩 ' + steps + '번 → ' + aEnd + ', ' + n2 + ': ' + bStart + '에서 10씩 거꾸로 ' + steps + '번 → ' + bEnd + '예요.',
            ko.w(aEnd, '과/와') + ' ' + ko.w(bEnd, '을/를') + ' 비교하면 더 ' + (askBigger ? '큰' : '작은') + ' 쪽은 ' + winner + '이에요.'
          ],
          explanation: n1 + '의 도착 수는 ' + aEnd + ', ' + n2 + '의 도착 수는 ' + bEnd + '이므로 더 ' + (askBigger ? '큰' : '작은') + ' 친구는 ' + winner + '입니다.',
          parentTip: '익힘 15쪽 3번(연우·재이의 서로 다른 뛰어 세기)을 결과 비교까지 확장한 3단계 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_1_lv4_ineq_card_assign',
      lessonIds: ['2-1-u1-l6', '2-1-u1-l7'],
      level: 4,
      family: 'f_ineq_assign',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const h = rng.int(3, 8);
        const baseT = rng.int(3, 6);
        const cSmall = h * 100 + baseT * 10;
        const cMid = h * 100 + (baseT + 1) * 10;
        const cBig = h * 100 + (baseT + 2) * 10;
        const L1 = cMid + 5;
        const L2 = cSmall + 5;
        const L3 = cSmall - 5;
        const rowsSpec = rng.shuffle([
          { left: String(L1), ans: String(cBig) },
          { left: String(L2), ans: String(cMid) },
          { left: String(L3), ans: String(cSmall) }
        ]);
        const marks = ['㉠', '㉡', '㉢'];
        const visualRows = rowsSpec.map(function (r, idx) {
          return { label: marks[idx], left: r.left, op: '<', mark: marks[idx] };
        });
        const cardsShown = rng.shuffle([String(cSmall), String(cMid), String(cBig)]);
        const ansArr = rowsSpec.map(function (r) { return r.ans; });
        return {
          fp: 'u21_1_ica_' + h + '_' + baseT + '_' + rowsSpec.map(function (r) { return r.left; }).join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          sourceTag: '★심화 · 익힘 원형 부등식 카드',
          prompt: '수 카드 3장을 <b>한 번씩만</b> 사용하여 세 부등식이 모두 맞도록 <b>㉠, ㉡, ㉢</b>에 알맞은 수를 써넣으세요.',
          visual: {
            type: 'ineq-card-slots',
            cards: cardsShown,
            rows: visualRows
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 3 },
            { id: 'b', label: '㉡', maxLen: 3 },
            { id: 'c', label: '㉢', maxLen: 3 }
          ],
          answer: ansArr,
          answerDisplay: '㉠ ' + ansArr[0] + ', ㉡ ' + ansArr[1] + ', ㉢ ' + ansArr[2],
          hints: [
            '가장 큰 기준 수(' + L1 + ')보다 큰 카드는 ' + cBig + ' 딱 하나뿐이에요. 이 자리부터 확정하세요!',
            '남은 카드 ' + cMid + ', ' + ko.w(cSmall, '을/를') + ' 차례로 넣으면 ㉠=' + ansArr[0] + ', ㉡=' + ansArr[1] + ', ㉢=' + ansArr[2] + '이에요.'
          ],
          explanation: L1 + '보다 큰 카드는 ' + cBig + '뿐이고, 남은 카드 중 ' + L2 + '보다 큰 카드는 ' + cMid + ', 마지막 ' + L3 + '보다 큰 카드는 ' + cSmall + '입니다.',
          parentTip: '익힘 17쪽 4번 원형입니다. 선택지가 하나뿐인 가장 까다로운 조건부터 확정하는 추론 전략을 알려 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv4_second_big_card',
      lessonIds: ['2-1-u1-l6', '2-1-u1-l7'],
      level: 4,
      family: 'f_card_arrange',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const useZero = rng.bool();
        const askBig = rng.bool();
        let ds, allNums;
        if (useZero) {
          const nz = H.distinctInts(rng, 2, 2, 9).sort(function (a, b) { return a - b; });
          ds = [0, nz[0], nz[1]];
          allNums = [
            nz[0] * 100 + nz[1],
            nz[0] * 100 + nz[1] * 10,
            nz[1] * 100 + nz[0],
            nz[1] * 100 + nz[0] * 10
          ];
        } else {
          ds = H.distinctInts(rng, 3, 1, 9).sort(function (a, b) { return a - b; });
          allNums = [
            ds[0] * 100 + ds[1] * 10 + ds[2],
            ds[0] * 100 + ds[2] * 10 + ds[1],
            ds[1] * 100 + ds[0] * 10 + ds[2],
            ds[1] * 100 + ds[2] * 10 + ds[0],
            ds[2] * 100 + ds[0] * 10 + ds[1],
            ds[2] * 100 + ds[1] * 10 + ds[0]
          ];
        }
        allNums.sort(function (a, b) { return askBig ? (b - a) : (a - b); });
        const ans = allNums[1];
        const shown = rng.shuffle(ds.slice()).map(String);
        return {
          fp: 'u21_1_2nd_' + ds.join('') + '_' + (askBig ? 'b' : 's'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          sourceTag: '★심화 · 두 번째로 큰·작은 수',
          prompt: '수 카드 3장을 한 번씩만 사용하여 만들 수 있는 세 자리 수 중에서 <b>두 번째로 ' + (askBig ? '큰' : '작은') + ' 수</b>를 구해 보세요.',
          visual: { type: 'digit-cards', cards: shown },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '0은 백의 자리에 올 수 없어요. 가장 ' + (askBig ? '큰' : '작은') + ' 수는 ' + allNums[0] + '이에요.',
            '그다음 순서로 만들 수 있는 수는 ' + ans + '이에요.'
          ],
          explanation: (askBig ? '큰 수부터' : '작은 수부터') + ' 차례로 적으면 ' + allNums.slice(0, 3).join(', ') + '...이므로 두 번째 수는 ' + ans + '입니다.',
          parentTip: '첫 번째 수를 먼저 만든 뒤 십의 자리와 일의 자리를 바꾸어 두 번째 수를 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv4_count_3d_cards',
      lessonIds: ['2-1-u1-l6', '2-1-u1-l7'],
      level: 4,
      family: 'f_card_count',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const mode = rng.pick(['with0', 'range']);
        if (mode === 'with0') {
          const nz = H.distinctInts(rng, 2, 2, 9).sort(function (a, b) { return a - b; });
          const shown = rng.shuffle([0, nz[0], nz[1]]).map(String);
          return {
            fp: 'u21_1_c3d_z_' + nz.join(''),
            lessonId: (ctx && ctx.lessonId) || '2-1-u1-l7',
            sourceTag: '★심화 · 0 포함 만들 수 있는 개수',
            prompt: '수 카드 3장을 한 번씩만 사용하여 만들 수 있는 <b>서로 다른 세 자리 수</b>는 모두 몇 개인가요?',
            visual: { type: 'digit-cards', cards: shown },
            inputType: 'keypad',
            answerUnit: '개',
            answer: '4',
            answerDisplay: '4개',
            hints: [
              '0은 백의 자리에 올 수 없으므로 백의 자리에 올 수 있는 숫자는 ' + nz[0] + ', ' + nz[1] + ' 두 가지뿐이에요.',
              '각각 2개씩 만들 수 있으므로 ' + nz[0] + '0' + nz[1] + ', ' + nz[0] + nz[1] + '0, ' + nz[1] + '0' + nz[0] + ', ' + nz[1] + nz[0] + '0으로 모두 4개예요.'
            ],
            explanation: '0은 백의 자리에 올 수 없으므로 만들 수 있는 세 자리 수는 ' + nz[0] + '0' + nz[1] + ', ' + nz[0] + nz[1] + '0, ' + nz[1] + '0' + nz[0] + ', ' + nz[1] + nz[0] + '0으로 모두 4개입니다.',
            parentTip: '0이 없을 때(6개)와 0이 있을 때(4개)의 차이를 직접 나열하며 비교해 보세요.'
          };
        }
        const ds = H.distinctInts(rng, 3, 2, 8).sort(function (a, b) { return a - b; });
        const perms = [
          ds[0] * 100 + ds[1] * 10 + ds[2],
          ds[0] * 100 + ds[2] * 10 + ds[1],
          ds[1] * 100 + ds[0] * 10 + ds[2],
          ds[1] * 100 + ds[2] * 10 + ds[0],
          ds[2] * 100 + ds[0] * 10 + ds[1],
          ds[2] * 100 + ds[1] * 10 + ds[0]
        ];
        const bound = ds[1] * 100 + 50;
        const askBigger = rng.bool();
        const valid = perms.filter(function (v) { return askBigger ? (v > bound) : (v < bound); });
        const shown = rng.shuffle(ds.slice()).map(String);
        return {
          fp: 'u21_1_c3d_r_' + ds.join('') + '_' + (askBigger ? 'b' : 's'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l7',
          sourceTag: '★심화 · 조건 맞는 수 개수',
          prompt: '수 카드 3장을 한 번씩만 사용하여 만들 수 있는 세 자리 수 중에서 <b>' + bound + '보다 ' + (askBigger ? '큰' : '작은') + ' 수</b>는 모두 몇 개인가요?',
          visual: { type: 'digit-cards', cards: shown },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(valid.length),
          answerDisplay: valid.length + '개 (' + valid.join(', ') + ')',
          hints: [
            '만들 수 있는 6개의 세 자리 수를 백의 자리별로 차례대로 적어 보세요.',
            bound + '보다 ' + (askBigger ? '큰' : '작은') + ' 수는 ' + valid.join(', ') + '로 ' + valid.length + '개예요.'
          ],
          explanation: '조건을 만족하는 수는 ' + valid.join(', ') + '이므로 모두 ' + valid.length + '개입니다.',
          parentTip: '6개의 수를 백의 자리가 작은 순서대로 적고 조건에 맞는 것만 동그라미 치게 해 주세요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-1-u1', templates);
})(window);
