/* =========================================================
   grades/g2/variants/2-2-u1-lv34.js · 2학년 2학기 1단원 [네 자리 수] 변형·오개념·PDF전용 Lv.3~4 (14종)
   - 공용 11종(Lv.3 6 + Lv.4 5) + PDF전용(paperOnly) 3종(밑줄 숫자 모형 색칠 · 비교 까닭 서술 · 독도 네 자리 수 이야기)
   - 선행 금지: 만(10000) 이상, 네 자리 세로 덧셈·뺄셈, 곱셈·나눗셈 기호 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  function read4D(n) {
    return (ko && typeof ko.readNumber === 'function') ? ko.readNumber(n) : String(n);
  }

  MathBank.helpers.registerVariants('2-2-u1', [
    /* ==================== Lv.3 응용변형·오개념·PDF전용 (9종) ==================== */
    {
      id: 'u22_1_v3_misc_regroup_100s',
      lessonIds: ['2-2-u1-l3', '2-2-u1-l7'],
      level: 3,
      family: 'f_regroup_4d',
      misconception: true,
      misconceptionCode: 'REGROUP_HUNDREDS_4D_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const th = rng.int(1, 4);
        const h = rng.int(12, 15);
        const t = rng.int(1, 5);
        const o = rng.int(1, 5);
        const rightNum = th * 1000 + h * 100 + t * 10 + o;
        const wrongNum = th * 1000 + (h - 10) * 100 + t * 10 + o;
        const ans = '100 모형 10개를 1000으로 안 올림';
        return {
          fp: 'u22_1_v3_rh_' + th + '_' + h + '_' + t + '_' + o,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l3',
          prompt: H.withJosa(name, '이/가') + ' 그림의 수 모형(100 모형 ' + h + '개)을 보고 <b>' + wrongNum + '</b>이라고 잘못 썼습니다. 틀린 까닭으로 알맞은 것은?',
          visual: { type: 'base10-4digit', th: th, h: h, t: t, o: o },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '10 모형 개수를 잘못 셈',
            '1000 모형을 하나 더 셈',
            '일의 자리에 0을 빼먹음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 수: ' + rightNum + ')',
          hints: ['100 모형 ' + h + '개 중 10개는 1000 모형 1개로 받아올려야 해요.', '그러면 1000 모형이 ' + (th + 1) + '개가 되어 ' + rightNum + '이에요.'],
          explanation: '100 모형 10개를 1000 모형 1개로 올리지 않아 ' + wrongNum + '이라고 썼습니다. 바른 수는 ' + rightNum + '입니다.',
          parentTip: '100 모형이 10개 넘을 때 천의 자리로 받아올림하지 않는 대표 오개념을 진단합니다.'
        };
      }
    },
    {
      id: 'u22_1_v3_money_milk_remain',
      lessonIds: ['2-2-u1-l3', '2-2-u1-l7'],
      level: 3,
      family: 'f_money_4d',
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
          prompt: H.withJosa(name, '이/가') + ' 그림의 돈으로 <b>딸기우유(' + straw + '원)</b> 1팩과 <b>바나나우유</b> 1팩을 딱 맞게 샀습니다. 바나나우유는 얼마인가요?',
          visual: { type: 'coin-bill-set', b1000: b1000, c100: c100, c10: c10 },
          inputType: 'choice',
          choices: choices,
          answer: rem + '원',
          answerDisplay: rem + '원',
          hints: [
            '1000원 ' + s1000 + '장과 100원 ' + s100 + '개를 먼저 묶어 딸기우유 값(' + straw + '원)을 덜어 내세요.',
            '남은 돈은 1000원 ' + r1000 + '장, 100원 ' + r100 + '개' + (c10 > 0 ? (', 10원 ' + c10 + '개') : '') + ' = ' + rem + '원이에요.'
          ],
          explanation: '딸기우유 값 ' + straw + '원만큼 지폐와 동전을 묶어 빼면 남은 돈이 ' + rem + '원이므로 바나나우유는 ' + rem + '원입니다.',
          parentTip: '익힘 11쪽 4번 원형입니다. 세로셈 없이 지폐·동전을 묶어 덜어 내고 남은 돈을 읽어 내게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_1_v3_dokdo_secret_word',
      lessonIds: ['2-2-u1-l4', '2-2-u1-l7'],
      level: 3,
      family: 'f_digit_value_4d',
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sets = [
          {
            fp: 'dokdo',
            nums: ['<u>1</u>596', '1<u>4</u>08', '57<u>3</u>2', '6<u>6</u>53'],
            vals: ['1000', '400', '30', '600'],
            table: [
              { n: '1000', ch: '독' },
              { n: '400', ch: '도' },
              { n: '30', ch: '지' },
              { n: '600', ch: '킴' },
              { n: '60', ch: '별' }
            ],
            ans: '독 도 지 킴',
            word: '독도지킴'
          },
          {
            fp: 'gangchi',
            nums: ['<u>3</u>204', '4<u>7</u>29', '81<u>5</u>0', '209<u>8</u>'],
            vals: ['3000', '700', '50', '8'],
            table: [
              { n: '3000', ch: '바' },
              { n: '700', ch: '다' },
              { n: '50', ch: '강' },
              { n: '8', ch: '치' },
              { n: '500', ch: '섬' }
            ],
            ans: '바 다 강 치',
            word: '바다강치'
          }
        ];
        const sc = rng.pick(sets);
        return {
          fp: 'u22_1_v3_dsw_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l7',
          sourceTag: '교과서 원형 · 자릿값 비밀 낱말',
          prompt: '밑줄 친 숫자가 나타내는 값을 표에서 찾아 <b>① ② ③ ④ 비밀 낱말</b>을 완성해 보세요.<br/>① ' + sc.nums[0] + ' / ② ' + sc.nums[1] + ' / ③ ' + sc.nums[2] + ' / ④ ' + sc.nums[3],
          visual: {
            type: 'info-table',
            headers: ['나타내는 수'].concat(sc.table.map(function (t) { return t.n; })),
            rows: [['글자'].concat(sc.table.map(function (t) { return t.ch; }))]
          },
          inputType: 'chip-pad',
          chips: sc.table.map(function (t) { return t.ch; }),
          chipSeparator: ' ',
          answer: sc.ans,
          answerDisplay: sc.word + ' (' + sc.vals.join(', ') + ')',
          hints: [
            '① ' + sc.vals[0] + ', ② ' + sc.vals[1] + ', ③ ' + sc.vals[2] + ', ④ ' + ko.w(sc.vals[3], '을/를') + ' 나타내요.',
            '표에서 차례대로 글자를 모으면 ‘' + sc.word + '’이에요.'
          ],
          explanation: '밑줄 친 숫자의 값은 차례대로 ' + sc.vals.join(', ') + '이므로 비밀 낱말은 ‘' + sc.word + '’입니다.',
          parentTip: '교과서 29쪽 4번 원형입니다. 각 자리의 실제 값을 구해 낱말을 완성해 보세요.'
        };
      }
    },
    {
      id: 'u22_1_v3_clue_riddle_4d',
      lessonIds: ['2-2-u1-l4', '2-2-u1-l7'],
      level: 3,
      family: 'f_riddle_4d',
      patternType: 'condition-filter',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const th = rng.int(2, 8);
        const h = rng.int(0, 9);
        const t = rng.int(0, 9);
        const o = rng.int(1, 9);
        const num = th * 1000 + h * 100 + t * 10 + o;
        const clues = rng.shuffle([
          '천의 자리 숫자는 <b>' + th + '</b>입니다.',
          h === 0 ? '100 모형은 <b>없습니다</b>.' : '백의 자리 숫자가 나타내는 값은 <b>' + (h * 100) + '</b>입니다.',
          t === 0 ? '십의 자리 숫자는 <b>0</b>입니다.' : '10이 <b>' + t + '개</b> 있습니다.',
          '일의 자리 숫자는 <b>' + o + '</b>입니다.'
        ]);
        return {
          fp: 'u22_1_v3_rid4_' + num,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l4',
          prompt: '다음 네 가지 설명을 모두 만족하는 <b>네 자리 수</b>를 구해 보세요.',
          visual: { type: 'clue-box', title: '어떤 네 자리 수일까요?', clues: clues },
          inputType: 'keypad',
          answer: String(num),
          answerDisplay: String(num),
          hints: ['천·백·십·일 네 칸을 그려 확실한 자리부터 채워 보세요.', '천=' + th + ', 백=' + h + ', 십=' + t + ', 일=' + o + ' → ' + num + '!'],
          explanation: '천의 자리 ' + th + ', 백의 자리 ' + h + ', 십의 자리 ' + t + ', 일의 자리 ' + o + '이므로 ' + num + '입니다.',
          parentTip: '단서가 뒤섞여 있어도 네 칸에 자리별로 정리하면 실수 없이 풀 수 있습니다.'
        };
      }
    },
    {
      id: 'u22_1_v3_rank_table_4d',
      lessonIds: ['2-2-u1-l6', '2-2-u1-l7'],
      level: 3,
      family: 'f_order_4d',
      patternType: 'extra-info',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const useShop = rng.bool();
        if (useShop) {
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
          const askSecondHigh = rng.bool();
          const target = askSecondHigh ? sorted[1] : sorted[2];
          return {
            fp: 'u22_1_v3_rt_sh_' + picked.map(function (m) { return m.icon; }).join('_') + '_' + (askSecondHigh ? '2' : '3'),
            lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
            prompt: H.withJosa(name, '이/가') + ' 문구점 가격표를 보고 있습니다. 가격이 <b>' + (askSecondHigh ? '두 번째로 비싼' : '두 번째로 싼') + '</b> 물건은 무엇인가요?',
            visual: {
              type: 'shop-menu',
              title: '문구점 가격표',
              items: picked.map(function (m) { return { name: m.name, price: m.price + '원', icon: m.icon }; })
            },
            inputType: 'choice',
            choices: picked.map(function (m) { return m.name; }),
            answer: target.name,
            answerDisplay: target.name + ' (' + target.price + '원)',
            hints: ['비싼 순서대로 나열하면 ' + sorted.map(function (m) { return m.name + '(' + m.price + '원)'; }).join(' > ') + '이에요.', '정답은 ' + target.name + '이에요.'],
            explanation: '비싼 순서대로 ' + sorted.map(function (m) { return m.name; }).join(' > ') + '이므로 답은 ' + target.name + '입니다.',
            parentTip: '가장 비싼 것이 아니라 두 번째 순위를 묻는 조건을 끝까지 읽게 해 주세요.'
          };
        }
        const friends = H.pickNames(rng, 4);
        const baseTh = rng.int(2, 7);
        const vals = [
          baseTh * 1000 + rng.int(1, 2) * 100 + rng.int(11, 89),
          baseTh * 1000 + rng.int(4, 5) * 100 + rng.int(11, 89),
          baseTh * 1000 + rng.int(7, 9) * 100 + rng.int(11, 49),
          (baseTh + 1) * 1000 + rng.int(0, 2) * 100 + rng.int(11, 89)
        ];
        const ord = rng.shuffle([0, 1, 2, 3]);
        const pairs = ord.map(function (i, idx) { return { name: friends[idx], val: vals[i] }; });
        const sorted = pairs.slice().sort(function (a, b) { return b.val - a.val; });
        const target = sorted[1];
        return {
          fp: 'u22_1_v3_rt_wk_' + vals.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
          prompt: '네 친구가 오늘 걸은 걸음 수입니다. <b>두 번째로 많이 걸은 친구</b>는 누구인가요?',
          visual: {
            type: 'info-table',
            headers: ['이름'].concat(pairs.map(function (p) { return p.name; })),
            rows: [['걸음 수(보)'].concat(pairs.map(function (p) { return String(p.val); }))]
          },
          inputType: 'choice',
          choices: pairs.map(function (p) { return p.name; }),
          answer: target.name,
          answerDisplay: target.name + ' (' + target.val + '보)',
          hints: ['큰 수부터 나열하면 ' + sorted.map(function (p) { return p.name + '(' + p.val + ')'; }).join(' > ') + '이에요.', '두 번째로 많이 걸은 친구는 ' + target.name + '이에요.'],
          explanation: '큰 수부터 나열하면 ' + sorted.map(function (p) { return p.name; }).join(' > ') + '이므로 두 번째로 많이 걸은 친구는 ' + target.name + '입니다.',
          parentTip: '표 위에 ①, ②, ③, ④ 순위를 적어 둔 뒤 질문의 순위를 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_1_v3_between_pick_4d',
      lessonIds: ['2-2-u1-l6', '2-2-u1-l7'],
      level: 3,
      family: 'f_ineq_4d',
      patternType: 'condition-filter',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const th = rng.int(2, 7);
        const h = rng.int(2, 6);
        const lo = th * 1000 + h * 100 + 40;
        const hi = th * 1000 + (h + 1) * 100 + 20;
        const right = th * 1000 + h * 100 + rng.int(5, 9) * 10 + rng.int(1, 9);
        const w1 = th * 1000 + h * 100 + rng.int(0, 3) * 10 + rng.int(1, 9);
        const w2 = th * 1000 + (h + 1) * 100 + rng.int(3, 8) * 10 + rng.int(1, 9);
        const w3 = (th - 1) * 1000 + 990;
        return {
          fp: 'u22_1_v3_btw_' + lo + '_' + hi + '_' + right,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
          prompt: '<b>' + lo + '</b>보다 크고 <b>' + hi + '</b>보다 작은 수를 고르세요.',
          visual: {
            type: 'number-line',
            ticks: [{ label: String(lo), highlight: true }, { blank: true, placeholder: '?' }, { label: String(hi), highlight: true }]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, String(right), [String(w1), String(w2), String(w3)]),
          answer: String(right),
          answerDisplay: String(right),
          hints: ['먼저 ' + lo + '보다 작은 수를 지우고, 그다음 ' + hi + '보다 큰 수를 지워 보세요.', '두 수 사이에 들어가는 수는 ' + right + '이에요.'],
          explanation: lo + ' < ' + right + ' < ' + hi + '이므로 정답은 ' + right + '입니다.',
          parentTip: '두 경계 조건을 하나씩 소거해 나가는 연습입니다.'
        };
      }
    },
    {
      id: 'u22_1_p3_color_digit_val_4d',
      lessonIds: ['2-2-u1-l4'],
      level: 3,
      family: 'f_digit_value_4d',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const d = rng.pick([2, 3, 4]);
        const pIdx = rng.pick([0, 1, 2, 3]);
        const pNames = ['천의 자리', '백의 자리', '십의 자리', '일의 자리'];
        const modNames = ['1000 모형', '100 모형', '10 모형', '1 모형'];
        const mults = [1000, 100, 10, 1];
        const num = d * 1111;
        const val = d * mults[pIdx];
        const highlighted = String(num).split('').map(function (ch, idx) {
          return idx === pIdx ? ('<u class="u-hl">' + ch + '</u>') : ch;
        }).join('');
        return {
          fp: 'u22_1_p3_cdv_' + d + '_' + pIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l4',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 자릿값 색칠',
          prompt: '네 자리 수 <b>' + highlighted + '</b>에서 밑줄 친 숫자가 나타내는 값만큼 알맞은 수 모형을 색칠하고, 나타내는 값을 써 보세요.',
          visual: {
            type: 'base10-color-sheet',
            mode: 'color',
            maxTh: 4, maxH: 4, maxT: 4, maxO: 4,
            filledTh: 0, filledH: 0, filledT: 0, filledO: 0,
            caption: '밑줄 친 숫자의 자리에 맞는 모형만 색칠해요.'
          },
          inputType: 'paper-draw',
          needsAnswerBox: true,
          answerPrefix: '나타내는 값:',
          drawGuide: '※ 밑줄 친 숫자(' + pNames[pIdx] + ')에 해당하는 모형 ' + d + '개를 색칠하고 값을 적어 보세요.',
          answer: String(val),
          answerDisplay: modNames[pIdx] + ' ' + d + '개 색칠 / ' + val,
          hints: ['밑줄 친 ' + ko.w(d, '은/는') + ' ' + pNames[pIdx] + '에 있어요.', modNames[pIdx] + ' ' + d + '개를 색칠하면 ' + val + '이에요.'],
          explanation: pNames[pIdx] + ' 숫자 ' + ko.w(d, '은/는') + ' ' + ko.w(val, '을/를') + ' 나타내므로 ' + modNames[pIdx] + ' ' + d + '개를 색칠합니다.',
          scoringCriteria: modNames[pIdx] + '만 ' + d + '개 색칠 + 값 ' + val + ' 정확히 기재 시 정답',
          parentTip: '익힘 12쪽 2번(2222 밑줄 숫자만큼 색칠하기) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_1_p3_write_compare_why_4d',
      lessonIds: ['2-2-u1-l6'],
      level: 3,
      family: 'f_compare_4d',
      paperOnly: true,
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sameTh = rng.bool();
        let a, b, reasonKey;
        if (sameTh) {
          const th = rng.int(3, 8);
          const h1 = rng.int(2, 6);
          const h2 = h1 + rng.int(1, 3);
          a = th * 1000 + h1 * 100 + rng.int(60, 98);
          b = th * 1000 + h2 * 100 + rng.int(10, 35);
          if (rng.bool()) { const tmp = a; a = b; b = tmp; }
          reasonKey = '천의 자리(' + th + ')가 같아서 백의 자리를 비교했더니 ' + h2 + ' > ' + h1 + '이므로 ' + ko.w(Math.max(a, b), '이/가') + ' 더 큽니다.';
        } else {
          const th1 = rng.int(2, 7);
          const th2 = th1 + 1;
          a = th1 * 1000 + rng.int(700, 998);
          b = th2 * 1000 + rng.int(10, 290);
          if (rng.bool()) { const tmp = a; a = b; b = tmp; }
          reasonKey = '천의 자리 숫자를 비교하면 ' + th2 + ' > ' + th1 + '이므로 ' + ko.w(Math.max(a, b), '이/가') + ' 더 큽니다.';
        }
        const bigNum = Math.max(a, b);
        return {
          fp: 'u22_1_p3_wcw4_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
          paperOnly: true,
          sourceTag: '교과서 원형 · PDF 비교 서술',
          prompt: '자릿값 표에 두 수 <b>' + a + '</b>과 <b>' + b + '</b>을 비교하여 <b>더 큰 수</b>를 쓰고, 그렇게 생각한 까닭을 설명해 보세요.',
          visual: {
            type: 'place-table',
            rows: [{ digits: String(a).split('') }, { digits: String(b).split('') }]
          },
          inputType: 'paper-write',
          needsAnswerBox: true,
          answerPrefix: '더 큰 수:',
          writeLines: 2,
          writeLabel: '크기를 비교한 까닭',
          answer: String(bigNum),
          answerDisplay: bigNum + ' (' + reasonKey + ')',
          hints: ['천의 자리부터 차례대로 어느 자리에서 크기가 결정되었는지 적어 보세요.', reasonKey],
          explanation: reasonKey,
          scoringCriteria: '더 큰 수 ' + bigNum + ' + ' + (sameTh ? '“천의 자리가 같아서 백의 자리를 비교”' : '“천의 자리 숫자가 더 크다”') + ' 취지 포함 시 정답',
          parentTip: '교과서 27쪽 2번·익힘 16쪽 1번 의사소통 서술형 원형입니다.'
        };
      }
    },
    {
      id: 'u22_1_p3_write_dokdo_story',
      lessonIds: ['2-2-u1-l7'],
      level: 3,
      family: 'f_read_write_4d',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const facts = [
          { n: 2046, desc: '독도에 사는 생물 종류 수(종)' },
          { n: 1982, desc: '독도가 천연기념물로 지정된 해(년)' },
          { n: 3500, desc: '독도 전망대 어린이 케이블카 요금(원)' },
          { n: 5690, desc: '독도 9월 방문자 수(명)' }
        ];
        const f = rng.pick(facts);
        const word = read4D(f.n);
        return {
          fp: 'u22_1_p3_wds_' + f.n,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l7',
          paperOnly: true,
          sourceTag: '교과서 원형 · PDF 독도 이야기',
          prompt: '독도 자료 속 네 자리 수 <b>' + f.n + '</b>을 <b>한글로 읽고</b>, 각 자리의 숫자가 나타내는 값과 함께 독도를 소개하는 짧은 문장을 써 보세요.',
          visual: {
            type: 'clue-box',
            title: '독도 속 네 자리 수',
            clues: ['수: <b>' + f.n + '</b>', '뜻: ' + f.desc]
          },
          inputType: 'paper-write',
          needsAnswerBox: true,
          answerPrefix: '읽기:',
          writeLines: 2,
          writeLabel: '독도 소개 문장 쓰기',
          answer: word,
          answerDisplay: word + ' (예: ' + ko.w(f.desc, '은/는') + ' ' + f.n + '입니다.)',
          hints: ['0이 있는 자리는 읽지 않고 ‘' + word + '’이라고 읽어요.', ko.w(f.n, '을/를') + ' 넣어 자연스러운 소개 문장을 써 보세요.'],
          explanation: ko.w(f.n, '은/는') + ' ‘' + word + '’이라고 읽으며, 독도 소개 문장에 정확히 넣어 쓸 수 있습니다.',
          scoringCriteria: '읽기 ‘' + word + '’ 정확 + 네 자리 수 ' + ko.w(f.n, '을/를') + ' 활용한 자연스러운 문장 작성 시 정답',
          parentTip: '교과서 15쪽·31쪽 실천해요 활동 원형입니다.'
        };
      }
    },

    /* ==================== Lv.4 ★심화변형 (5종) ==================== */
    {
      id: 'u22_1_v4_closest_thousand',
      lessonIds: ['2-2-u1-l6', '2-2-u1-l7'],
      level: 4,
      family: 'f_near_thousand',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const target = rng.pick([4000, 5000, 6000, 7000]);
        const dBest = rng.int(4, 14) * 10;
        const bestSign = rng.bool() ? 1 : -1;
        const best = target + bestSign * dBest;
        const d2 = dBest + rng.int(5, 10) * 10;
        const w1 = target - bestSign * d2;
        const w2 = target + rng.int(24, 38) * 10;
        const w3 = target - rng.int(25, 40) * 10;
        return {
          fp: 'u22_1_v4_cth_' + target + '_' + best,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
          prompt: '수직선을 참고하여 네 수 중에서 <b>' + target + '에 가장 가까운 수</b>를 고르세요.',
          visual: {
            type: 'number-line',
            ticks: [
              { label: String(target - 1000) },
              { label: String(target - 500) },
              { label: String(target), highlight: true },
              { label: String(target + 500) },
              { label: String(target + 1000) }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, String(best), [String(w1), String(w2), String(w3)]),
          answer: String(best),
          answerDisplay: String(best) + ' (차이 ' + dBest + ')',
          hints: [target + '보다 큰 수와 작은 수 모두 ' + target + '과의 거리를 비교해 보세요.', ko.w(best, '은/는') + ' ' + ko.w(target, '과/와') + ' ' + dBest + '만큼 떨어져 가장 가까워요.'],
          explanation: target + '과의 거리가 ' + dBest + '로 가장 작은 수는 ' + best + '입니다.',
          parentTip: '기준 수보다 작아도 거리가 더 가까우면 가장 가까운 수임을 수직선 위에서 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_1_v4_swap_th_h_diff',
      lessonIds: ['2-2-u1-l4', '2-2-u1-l7'],
      level: 4,
      family: 'f_swap_4d',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const bigger = rng.bool();
        const small = rng.int(2, 7);
        const large = small + 1;
        const t = rng.int(1, 8);
        const o = rng.int(1, 9);
        const orig = bigger ? (small * 1000 + large * 100 + t * 10 + o) : (large * 1000 + small * 100 + t * 10 + o);
        const swapped = bigger ? (large * 1000 + small * 100 + t * 10 + o) : (small * 1000 + large * 100 + t * 10 + o);
        const sumTH = small + large;
        return {
          fp: 'u22_1_v4_swp4_' + orig + '_' + (bigger ? 'b' : 's'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l4',
          prompt: '다음 단서를 모두 만족하는 <b>원래 네 자리 수</b>를 구해 보세요.',
          visual: {
            type: 'clue-box',
            title: '자리 바꾼 수 추론',
            clues: [
              '천의 자리 숫자와 백의 자리 숫자의 합은 <b>' + sumTH + '</b>이고, 두 숫자의 차이는 <b>1</b>입니다.',
              '십의 자리 숫자는 <b>' + t + '</b>, 일의 자리 숫자는 <b>' + o + '</b>입니다.',
              '천의 자리와 백의 자리 숫자를 서로 바꾸면 원래 수보다 <b>' + (bigger ? '더 큰 수' : '더 작은 수') + '</b>가 됩니다.'
            ]
          },
          inputType: 'keypad',
          answer: String(orig),
          answerDisplay: orig + ' (바꾼 수: ' + swapped + ')',
          hints: [
            '합이 ' + sumTH + '이고 차이가 1인 두 숫자는 ' + ko.w(small, '과/와') + ' ' + large + '예요.',
            '자리를 바꾸었을 때 ' + (bigger ? '더 커지려면 원래 천의 자리가 더 작은 ' + small : '더 작아지려면 원래 천의 자리가 더 큰 ' + large) + '이어야 해요.'
          ],
          explanation: '천·백의 자리 숫자는 ' + small + ', ' + large + '이고 바꾸면 ' + (bigger ? '커지므로' : '작아지므로') + ' 원래 수는 ' + orig + '입니다.',
          parentTip: '합과 차로 두 숫자를 구한 뒤 대소 조건으로 자리를 확정하는 경시 입문 유형입니다.'
        };
      }
    },
    {
      id: 'u22_1_v4_two_skips_compare_4d',
      lessonIds: ['2-2-u1-l5', '2-2-u1-l7'],
      level: 4,
      family: 'f_skip_race_4d',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 2);
        const aStart = rng.int(2, 4) * 1000 + rng.int(2, 6) * 100;
        const bStart = rng.int(6, 8) * 1000 + rng.int(1, 5) * 100;
        const steps = rng.int(3, 5);
        const aEnd = aStart + steps * 1000;
        const bEnd = bStart - steps * 100;
        if (aEnd > 9999 || bEnd < 1000 || aEnd === bEnd) return null;
        const askBig = rng.bool();
        const winner = askBig ? (aEnd > bEnd ? names[0] : names[1]) : (aEnd < bEnd ? names[0] : names[1]);
        return {
          fp: 'u22_1_v4_2sc_' + aStart + '_' + bStart + '_' + steps + '_' + (askBig ? 'b' : 's'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l5',
          prompt: '두 친구가 각각 <b>' + steps + '번</b> 뛰어 세었습니다. 도착한 수가 더 <b>' + (askBig ? '큰' : '작은') + '</b> 친구는 누구인가요?',
          visual: {
            type: 'clue-box',
            title: '두 친구의 뛰어 세기',
            clues: [
              '<b>' + names[0] + '</b>: ' + aStart + '에서 <b>1000씩 커지게</b> ' + steps + '번',
              '<b>' + names[1] + '</b>: ' + bStart + '에서 <b>100씩 거꾸로</b> ' + steps + '번'
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, winner, [names[0], names[1], '두 수가 같다', '알 수 없다']),
          answer: winner,
          answerDisplay: winner + ' (' + names[0] + ' ' + aEnd + ' / ' + names[1] + ' ' + bEnd + ')',
          hints: [
            names[0] + ': ' + aStart + '에서 1000씩 ' + steps + '번 → ' + aEnd + ', ' + names[1] + ': ' + bStart + '에서 100씩 거꾸로 ' + steps + '번 → ' + bEnd + '예요.',
            '더 ' + (askBig ? '큰' : '작은') + ' 쪽은 ' + winner + '이에요.'
          ],
          explanation: H.withJosa(names[0], '은/는') + ' ' + aEnd + ', ' + H.withJosa(names[1], '은/는') + ' ' + bEnd + '이므로 더 ' + (askBig ? '큰' : '작은') + ' 친구는 ' + winner + '입니다.',
          parentTip: '익힘 14쪽 2번(지아·재이의 서로 다른 뛰어 세기)을 결과 비교까지 확장한 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u22_1_v4_card_second_or_fixed',
      lessonIds: ['2-2-u1-l6', '2-2-u1-l7'],
      level: 4,
      family: 'f_card_4d',
      patternType: 'condition-filter',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const useFixedZero = rng.bool();
        if (useFixedZero) {
          const nz = H.distinctInts(rng, 3, 2, 9).sort(function (a, b) { return a - b; });
          const hFixed = rng.pick(nz);
          const rem = nz.filter(function (x) { return x !== hFixed; }).sort(function (a, b) { return a - b; });
          const ans = rem[0] * 1000 + hFixed * 100 + rem[1];
          const cards = rng.shuffle([0, nz[0], nz[1], nz[2]]).map(String);
          return {
            fp: 'u22_1_v4_czf_' + nz.join('') + '_' + hFixed,
            lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
            prompt: '수 카드 4장을 한 번씩만 모두 사용하여 <b>백의 자리 숫자가 나타내는 값이 ' + (hFixed * 100) + '</b>인 <b>가장 작은 네 자리 수</b>를 구해 보세요.',
            visual: { type: 'digit-cards', cards: cards },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: [
              '먼저 백의 자리에 ' + ko.w(hFixed, '을/를') + ' 고정하고, 남은 0·' + rem[0] + '·' + rem[1] + ' 중 0은 천의 자리에 올 수 없어요.',
              '천의 자리 ' + rem[0] + ', 백의 자리 ' + hFixed + ', 십의 자리 0, 일의 자리 ' + rem[1] + ' → ' + ans + '!'
            ],
            explanation: '백의 자리에 ' + hFixed + ', 천의 자리에 ' + rem[0] + ', 십의 자리에 0, 일의 자리에 ' + ko.w(rem[1], '을/를') + ' 놓아 ' + ans + '입니다.',
            parentTip: '익힘 13쪽 5번 확장형입니다. 조건 자리 고정과 0의 위치 규칙을 동시에 적용해 보세요.'
          };
        }
        const ds = H.distinctInts(rng, 4, 1, 9).sort(function (a, b) { return a - b; });
        const desc = ds.slice().reverse();
        const askBig = rng.bool();
        const first = askBig ? (desc[0] * 1000 + desc[1] * 100 + desc[2] * 10 + desc[3]) : (ds[0] * 1000 + ds[1] * 100 + ds[2] * 10 + ds[3]);
        const ans = askBig ? (desc[0] * 1000 + desc[1] * 100 + desc[3] * 10 + desc[2]) : (ds[0] * 1000 + ds[1] * 100 + ds[3] * 10 + ds[2]);
        return {
          fp: 'u22_1_v4_c2nd_' + (askBig ? 'b_' : 's_') + ds.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
          prompt: '수 카드 4장을 한 번씩만 모두 사용하여 만들 수 있는 네 자리 수 중 <b>두 번째로 ' + (askBig ? '큰' : '작은') + ' 수</b>는 얼마인가요?',
          visual: { type: 'digit-cards', cards: rng.shuffle(ds.slice()).map(String) },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['가장 ' + (askBig ? '큰' : '작은') + ' 수 ' + first + '에서 십의 자리와 일의 자리만 서로 바꾸어요.', '정답은 ' + ans + '이에요.'],
          explanation: '가장 ' + (askBig ? '큰' : '작은') + ' 수 ' + first + '에서 십의 자리와 일의 자리를 바꾼 ' + ko.w(ans, '이/가') + ' 두 번째 수입니다.',
          parentTip: '첫 번째 수를 먼저 만든 뒤 가장 작은 자리 두 개(십·일)를 바꾸는 전략을 익혀 주세요.'
        };
      }
    },
    {
      id: 'u22_1_v4_ineq_boundary_count',
      lessonIds: ['2-2-u1-l6', '2-2-u1-l7'],
      level: 4,
      family: 'f_ineq_4d',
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
        return {
          fp: 'u22_1_v4_ibc4_' + th + '_' + hRight + '_' + t1 + '_' + t2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
          prompt: '크기 비교가 맞도록 0부터 9까지의 숫자 중 <b>□</b> 안에 들어갈 수 있는 숫자는 <b>모두 몇 개</b>인가요?',
          visual: {
            type: 'formula-card',
            html: '<b>' + th + '</b><span class="inline-blank sm"></span><b>' + t1 + o + ' &gt; ' + rightNum + '</b>'
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개 (' + (hRight + 1) + '~9)',
          hints: [
            '천의 자리는 ' + th + '으로 같고, 십의 자리는 ' + t1 + ' < ' + t2 + '이므로 □에 ' + ko.w(hRight, '을/를') + ' 넣으면 왼쪽이 더 작아져요.',
            '따라서 □에는 ' + (hRight + 1) + '부터 9까지 모두 ' + ans + '개가 들어갈 수 있어요.'
          ],
          explanation: '십의 자리가 ' + t1 + ' < ' + t2 + '이므로 □는 ' + hRight + '보다 커야 합니다. 가능한 숫자는 ' + (hRight + 1) + '~9로 ' + ans + '개입니다.',
          parentTip: '경계 숫자(' + hRight + ')를 대입했을 때 다음 자리(십의 자리)까지 확인하는 심화 추론입니다.'
        };
      }
    }
  ]);
})(window);
