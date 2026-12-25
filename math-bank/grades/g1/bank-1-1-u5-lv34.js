/* =========================================================
   grades/g1/bank-1-1-u5-lv34.js · 1학년 1학기 5단원 [50까지의 수] 정석 Lv.3~4 (17종)
   - 구조화 분리 모듈: Lv.3 응용 9종 + Lv.4 ★심화 8종 (전 8차시 균형 · 선행 침범 0%)
   - 선행 금지: 50 초과 수, >, <, 부등호, 수직선, 십의 자리·일의 자리, 한자어·고유어, 두 자리 덧뺄셈식, ×·÷ 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린', '시율'];
  const ITEMS = [
    { kind: 'apple', name: '사과', unit: '개' },
    { kind: 'strawberry', name: '딸기', unit: '개' },
    { kind: 'carrot', name: '당근', unit: '개' },
    { kind: 'cookie', name: '과자', unit: '개' },
    { kind: 'candy', name: '사탕', unit: '개' },
    { kind: 'star', name: '별 스티커', unit: '개' },
    { kind: 'ball', name: '공', unit: '개' },
    { kind: 'block', name: '블록', unit: '개' },
    { kind: 'pencil', name: '연필', unit: '자루' },
    { kind: 'flower', name: '꽃', unit: '송이' }
  ];

  function uniqueChoices(rng, correct, candidates) {
    const set = [String(correct)];
    (candidates || []).forEach(function (c) {
      const s = String(c == null ? '' : c).trim();
      if (s && set.indexOf(s) === -1 && set.length < 4) set.push(s);
    });
    return rng.shuffle(set);
  }

  function pickTwoNames(rng) {
    const s = rng.sample(NAMES, 2);
    return [s[0], s[1]];
  }

  const templates = [
    /* ======================== LV.3 응용문제 (9종) ======================== */
    {
      id: 'u11_5_lv3_l1_compare_9_10_story',
      lessonIds: ['1-1-u5-l1'],
      level: 3,
      family: 'f_cmp10',
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const it = rng.pick(ITEMS);
        const mode = rng.pick(['need', 'box']);
        if (mode === 'box') {
          const a = rng.int(7, 9);
          const ans = 10 - a;
          return {
            fp: 'u11_5_l1_c910_b_' + a + '_' + it.kind,
            lessonId: (ctx && ctx.lessonId) || '1-1-u5-l1',
            sourceTag: '익힘 심화 · 10 채우기',
            prompt: ko.w(name, '이/가') + ' 10칸 틀에 ' + ko.w(it.name, '을/를') + ' <b>' + a + it.unit + '</b> 놓았습니다. <b>10' + it.unit + '</b>' + ko.j(it.unit, '이/가') + ' 되려면 몇 ' + it.unit + ' 더 놓아야 할까요?',
            visual: { type: 'ten-frame', filled: a, total: 10, kind: it.kind },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: ans + it.unit,
            answerUnit: it.unit,
            hints: [
              '10칸 틀에서 비어 있는 칸의 수를 세어 보세요.',
              '10은 ' + ko.w(a, '과/와') + ' ' + ko.w(ans, '으로/로') + ' 가를 수 있어요.'
            ],
            explanation: '10칸 틀에서 ' + a + '칸이 채워져 있으므로 빈 칸은 ' + ans + '칸입니다. 따라서 ' + ans + it.unit + ' 더 놓아야 합니다.',
            parentTip: '익힘 67쪽 3~4번 원형입니다. 10칸 틀의 빈 칸과 10 가르기를 연결해 보세요.'
          };
        }
        const have = rng.int(3, 8);
        const add = rng.int(1, 9 - have);
        const cur = have + add;
        const need = 10 - cur;
        return {
          fp: 'u11_5_l1_c910_n_' + have + '_' + add + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l1',
          sourceTag: '응용 · 2단계 10 만들기',
          prompt: ko.w(name, '이/가') + ' ' + ko.w(it.name, '을/를') + ' <b>' + have + it.unit + '</b> 가지고 있었는데 <b>' + add + it.unit + '</b> 더 받았습니다. <b>10' + it.unit + '</b>' + ko.j(it.unit, '이/가') + ' 되려면 몇 ' + it.unit + ' 더 있어야 할까요?',
          visual: { type: 'ten-frame', filled: cur, total: 10, kind: it.kind },
          inputType: 'keypad',
          answer: String(need),
          answerDisplay: need + it.unit,
          answerUnit: it.unit,
          hints: [
            ko.w(have, '과/와') + ' ' + ko.w(add, '을/를') + ' 모으면 지금 ' + cur + it.unit + ko.j(it.unit, '이에요/예요') + '.',
            '10이 되려면 ' + need + it.unit + ' 더 있어야 해요.'
          ],
          explanation: '지금 있는 ' + ko.w(it.name, '은/는') + ' ' + cur + it.unit + '이고, 10은 ' + ko.w(cur, '과/와') + ' ' + ko.w(need, '으로/로') + ' 가를 수 있으므로 ' + need + it.unit + ' 더 있어야 합니다.',
          parentTip: '① 지금 모인 개수 구하기 ② 10이 되도록 부족한 개수 찾기의 2단계 응용입니다.'
        };
      }
    },
    {
      id: 'u11_5_lv3_l2_three_fruits_least',
      lessonIds: ['1-1-u5-l2'],
      level: 3,
      family: 'f_teen_cmp3',
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const pair = pickTwoNames(rng);
        const it = rng.pick(ITEMS);
        const mode = rng.pick(['least3', 'diff']);
        if (mode === 'least3') {
          const fruits = ['복숭아', '참외', '자두'];
          const os = rng.sample([2, 3, 4, 5, 6, 7, 8, 9], 3);
          const vals = [10 + os[0], 10 + os[1], 10 + os[2]];
          const askLeast = rng.bool();
          const target = askLeast ? Math.min.apply(null, vals) : Math.max.apply(null, vals);
          const ans = fruits[vals.indexOf(target)];
          return {
            fp: 'u11_5_l2_3fl_' + vals.join('-') + '_' + (askLeast ? 'L' : 'M'),
            lessonId: (ctx && ctx.lessonId) || '1-1-u5-l2',
            sourceTag: '익힘 심화 · 세 과일 십몇 비교',
            prompt: '세 과일을 10개씩 묶어 세었습니다. 수가 가장 <b>' + (askLeast ? '적은' : '많은') + ' 과일</b>은 무엇인가요?',
            visual: {
              type: 'info-table',
              headers: ['과일', '10개씩 묶음', '낱개'],
              rows: [
                [fruits[0], '1묶음', os[0] + '개'],
                [fruits[1], '1묶음', os[1] + '개'],
                [fruits[2], '1묶음', os[2] + '개']
              ]
            },
            inputType: 'choice',
            choices: uniqueChoices(rng, ans, fruits.filter(function (f) { return f !== ans; }).concat(['모두 같다'])),
            answer: ans,
            answerDisplay: ans + ' (' + target + '개)',
            hints: [
              '세 과일 모두 10개씩 묶음이 1개로 같으므로 낱개의 수를 비교해요.',
              fruits[0] + ' ' + vals[0] + '개, ' + fruits[1] + ' ' + vals[1] + '개, ' + fruits[2] + ' ' + vals[2] + '개예요.'
            ],
            explanation: '세 과일의 수는 각각 ' + vals[0] + '개, ' + vals[1] + '개, ' + vals[2] + '개이므로 가장 ' + (askLeast ? '적은' : '많은') + ' 과일은 ' + ans + '입니다.',
            parentTip: '익힘 71쪽 4번 원형입니다. 10개씩 묶음이 모두 1개일 때는 낱개 수만 비교하면 빠릅니다.'
          };
        }
        const o1 = rng.int(5, 9);
        const o2 = rng.int(1, o1 - 1);
        const n1 = 10 + o1;
        const n2 = 10 + o2;
        const diff = o1 - o2;
        return {
          fp: 'u11_5_l2_td_' + n1 + '_' + n2 + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l2',
          sourceTag: '응용 · 십몇 낱개 차이',
          prompt: ko.w(pair[0], '은/는') + ' ' + ko.w(it.name, '을/를') + ' 10' + it.unit + '씩 1묶음과 낱개 <b>' + o1 + it.unit + '</b>, ' + ko.w(pair[1], '은/는') + ' <b>' + n2 + it.unit + '</b> 가지고 있습니다. ' + ko.w(pair[0], '이/가') + ' ' + pair[1] + '보다 몇 ' + it.unit + ' 더 많이 가지고 있나요?',
          visual: { type: 'tens-ones', tens: 1, ones: o1, labels: true },
          inputType: 'keypad',
          answer: String(diff),
          answerDisplay: diff + it.unit,
          answerUnit: it.unit,
          hints: [
            ko.w(pair[0], '이/가') + ' 가진 수는 ' + n1 + it.unit + ', ' + ko.w(pair[1], '이/가') + ' 가진 수는 ' + n2 + it.unit + ko.j(it.unit, '이에요/예요') + '.',
            '둘 다 10묶음 1개가 같으므로 낱개 ' + o1 + '에서 ' + o2 + '만큼 비교하면 ' + diff + it.unit + ' 더 많아요.'
          ],
          explanation: '둘 다 10묶음 1개는 같고 낱개가 ' + o1 + '개와 ' + o2 + '개이므로 ' + ko.w(pair[0], '이/가') + ' ' + diff + it.unit + ' 더 많이 가지고 있습니다.',
          parentTip: '10묶음 1개를 빼고 낱개끼리만 비교해 차이를 구하는 2차시 응용입니다.'
        };
      }
    },
    {
      id: 'u11_5_lv3_l3_aquarium_two_step',
      lessonIds: ['1-1-u5-l3'],
      level: 3,
      family: 'f_teen_tank',
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const whole = rng.int(12, 17);
        const a = rng.int(Math.max(4, whole - 8), Math.min(8, whole - 4));
        const b = whole - a;
        const askMore = rng.bool();
        if (askMore && a !== b) {
          const diff = Math.abs(a - b);
          const biggerTank = a > b ? '가 어항' : '나 어항';
          return {
            fp: 'u11_5_l3_aq_d_' + whole + '_' + a,
            lessonId: (ctx && ctx.lessonId) || '1-1-u5-l3',
            sourceTag: '응용 · 어항 가르기 비교',
            prompt: ko.w(name, '이/가') + ' 조개 <b>' + whole + '개</b>를 가 어항과 나 어항에 나누어 넣었습니다. 가 어항에 <b>' + a + '개</b>를 넣었다면, 어느 어항에 몇 개 더 많이 들어 있을까요?',
            visual: { type: 'part-whole', whole: whole, a: a, b: null },
            inputType: 'choice',
            choices: uniqueChoices(rng, biggerTank + '에 ' + diff + '개 더 많음', [
              (a > b ? '나 어항' : '가 어항') + '에 ' + diff + '개 더 많음',
              biggerTank + '에 ' + (diff + 1) + '개 더 많음',
              '두 어항의 조개 수가 같음'
            ]),
            answer: biggerTank + '에 ' + diff + '개 더 많음',
            answerDisplay: biggerTank + '에 ' + diff + '개 더 많음 (가 ' + a + '개, 나 ' + b + '개)',
            hints: [
              '먼저 ' + ko.w(whole, '을/를') + ' ' + ko.w(a, '과/와') + ' □로 가르면 나 어항에는 ' + b + '개가 들어 있어요.',
              ko.w(a, '과/와') + ' ' + ko.w(b, '을/를') + ' 비교하면 ' + biggerTank + '에 ' + diff + '개 더 많아요.'
            ],
            explanation: ko.w(whole, '을/를') + ' ' + ko.w(a, '과/와') + ' ' + ko.w(b, '으로/로') + ' 가르면 나 어항은 ' + b + '개이므로 ' + biggerTank + '에 ' + diff + '개 더 많습니다.',
            parentTip: '교과서 119쪽 어항 꾸미기 활동을 2단계 비교 응용으로 확장한 문항입니다.'
          };
        }
        const extra = rng.int(1, 9 - Math.min(b, 8));
        const ans = b + extra;
        return {
          fp: 'u11_5_l3_aq_a_' + whole + '_' + a + '_' + extra,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l3',
          sourceTag: '응용 · 가르기 후 더 넣기',
          prompt: ko.w(name, '이/가') + ' 조개 <b>' + whole + '개</b>를 두 어항에 나누어 넣었습니다. 첫째 어항에 <b>' + a + '개</b>를 넣고, 둘째 어항에 조개 <b>' + extra + '개</b>를 더 넣었다면 둘째 어항에는 조개가 모두 몇 개 있을까요?',
          visual: { type: 'part-whole', whole: whole, a: a, b: null },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            ko.w(whole, '을/를') + ' ' + ko.w(a, '과/와') + ' □로 가르면 둘째 어항에 처음 넣은 수는 ' + b + '개예요.',
            b + '개에 ' + extra + '개를 더 모으면 ' + ans + '개예요.'
          ],
          explanation: ko.w(whole, '을/를') + ' ' + ko.w(a, '과/와') + ' ' + ko.w(b, '으로/로') + ' 가른 뒤 ' + extra + '개를 더 넣으면 둘째 어항에는 모두 ' + ans + '개가 됩니다.',
          parentTip: '① 가르기 값 구하기 ② 추가된 수 이어 세기 2단계로 나누어 풀어 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv3_l4_boat_more_needed',
      lessonIds: ['1-1-u5-l4'],
      level: 3,
      family: 'f_tens_need',
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const mode = rng.pick(['boat', 'pack5']);
        if (mode === 'boat') {
          const haveT = rng.int(1, 3);
          const goalT = rng.int(haveT + 1, 5);
          const needT = goalT - haveT;
          return {
            fp: 'u11_5_l4_bn_b_' + haveT + '_' + goalT,
            lessonId: (ctx && ctx.lessonId) || '1-1-u5-l4',
            sourceTag: '응용 · 10명 보트 더 필요',
            prompt: '보트 1대에 <b>10명</b>씩 탈 수 있습니다. 지금 보트 <b>' + haveT + '대</b>에 사람들이 가득 탔습니다. 모두 <b>' + (goalT * 10) + '명</b>이 타려면 보트가 몇 대 더 필요할까요?',
            visual: { type: 'tens-ones', tens: haveT, ones: 0, labels: true },
            inputType: 'keypad',
            answer: String(needT),
            answerDisplay: needT + '대',
            answerUnit: '대',
            hints: [
              '지금 탄 사람은 10명씩 ' + haveT + '대이므로 ' + (haveT * 10) + '명이에요.',
              (goalT * 10) + '명은 10명씩 ' + goalT + '대이므로 보트가 ' + needT + '대 더 필요해요.'
            ],
            explanation: (goalT * 10) + '명은 10명씩 ' + goalT + '묶음이므로 지금 ' + haveT + '대에서 ' + needT + '대가 더 필요합니다.',
            parentTip: '교과서 120쪽 보트 상황을 10묶음 개수 비교 2단계로 확장한 문항입니다.'
          };
        }
        const name = rng.pick(NAMES);
        const it = rng.pick(ITEMS);
        const t = rng.int(1, 3);
        const fives = rng.pick([2, 4]);
        if (t + fives / 2 > 5) return null;
        const totalT = t + fives / 2;
        const total = totalT * 10;
        return {
          fp: 'u11_5_l4_bn_p5_' + t + '_' + fives + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l4',
          sourceTag: '응용 · 5개 묶음 환산',
          prompt: ko.w(name, '이/가') + ' ' + ko.w(it.name, '을/를') + ' <b>10' + it.unit + '씩 ' + t + '묶음</b>과 <b>5' + it.unit + '씩 ' + fives + '묶음</b> 가지고 있습니다. ' + ko.w(it.name, '은/는') + ' 모두 몇 ' + it.unit + '일까요?',
          visual: {
            type: 'clue-box',
            title: '묶음 합치기',
            clues: [
              '10' + it.unit + '씩 <b>' + t + '묶음</b>',
              '5' + it.unit + '씩 <b>' + fives + '묶음</b>'
            ]
          },
          inputType: 'keypad',
          answer: String(total),
          answerDisplay: total + it.unit,
          answerUnit: it.unit,
          hints: [
            '5' + it.unit + '씩 2묶음을 모으면 10' + it.unit + '씩 1묶음이 돼요.',
            '10' + it.unit + '씩 묶음이 모두 ' + totalT + '묶음이므로 ' + total + it.unit + ko.j(it.unit, '이에요/예요') + '.'
          ],
          explanation: '5' + it.unit + '씩 ' + fives + '묶음은 10' + it.unit + '씩 ' + (fives / 2) + '묶음과 같으므로 모두 10' + it.unit + '씩 ' + totalT + '묶음, 즉 ' + total + it.unit + '입니다.',
          parentTip: '5개 2묶음 = 10개 1묶음 원리를 활용해 몇십으로 바꾸어 세는 4차시 응용입니다.'
        };
      }
    },
    {
      id: 'u11_5_lv3_l5_regroup_ones',
      lessonIds: ['1-1-u5-l5'],
      level: 3,
      family: 'f_50_regroup',
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const t = rng.int(1, 3);
        const o = rng.int(11, 19);
        const ans = t * 10 + o;
        if (ans > 50) return null;
        return {
          fp: 'u11_5_l5_rg_' + t + '_' + o,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l5',
          sourceTag: '응용 · 낱개 10개 다시 묶기',
          prompt: '10개씩 묶음 <b>' + t + '개</b>와 낱개 <b>' + o + '개</b>가 있습니다. 이 수는 모두 얼마일까요?',
          visual: { type: 'tens-ones', tens: t, ones: o, labels: true },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '낱개 ' + o + '개 중 10개를 모으면 10개씩 묶음 1개가 더 생겨요.',
            '10개씩 묶음은 ' + (t + 1) + '개, 남은 낱개는 ' + (o - 10) + '개이므로 ' + ko.w(ans, '이에요/예요') + '.'
          ],
          explanation: '낱개 ' + o + '개에서 10개를 10개씩 1묶음으로 바꾸면 묶음 ' + (t + 1) + '개, 낱개 ' + (o - 10) + '개가 되어 ' + ans + '입니다.',
          parentTip: '낱개가 10개를 넘으면 다시 10개씩 1묶음으로 묶어 세는 핵심 재묶음 문항입니다.'
        };
      }
    },
    {
      id: 'u11_5_lv3_l6_between_nums',
      lessonIds: ['1-1-u5-l6'],
      level: 3,
      family: 'f_ord_between',
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const a = rng.int(12, 41);
        const gap = rng.int(3, 7);
        const b = a + gap;
        const ans = gap - 1;
        return {
          fp: 'u11_5_l6_bn_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l6',
          sourceTag: '응용 · 두 수 사이의 수 개수',
          prompt: '<b>' + a + '</b>보다 크고 <b>' + b + '</b>보다 작은 수는 모두 몇 개일까요?',
          visual: { type: 'number-strip', cells: [a, null, '···', null, b], highlight: [0, 4] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            ko.w(a, '과/와') + ' ' + ko.w(b, '은/는') + ' 세지 않고 그 사이에 있는 수만 차례로 세어요.',
            (a + 1) + '부터 ' + (b - 1) + '까지 세면 모두 ' + ans + '개예요.'
          ],
          explanation: a + '보다 크고 ' + b + '보다 작은 수는 ' + (a + 1) + '부터 ' + (b - 1) + '까지 모두 ' + ans + '개입니다.',
          parentTip: '양 끝 수(' + ko.w(a, '과/와') + ' ' + b + ')는 포함하지 않는다는 점을 손가락으로 짚어 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv3_l7_order_middle',
      lessonIds: ['1-1-u5-l7'],
      level: 3,
      family: 'f_cmp_mid',
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const pool = [];
        for (let i = 11; i <= 50; i++) pool.push(i);
        const nums = rng.sample(pool, 3);
        const sorted = nums.slice().sort(function (x, y) { return x - y; });
        const fromSmall = rng.bool();
        const ans = sorted[1];
        return {
          fp: 'u11_5_l7_om_' + (fromSmall ? 's' : 'b') + '_' + nums.join('-'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l7',
          sourceTag: '교과서 원형 · 세 수 차례로 놓기',
          prompt: '세 수를 <b>' + (fromSmall ? '작은 수부터' : '큰 수부터') + '</b> 차례대로 늘어놓았을 때, <b>둘째</b>에 오는 수는 얼마일까요?',
          visual: { type: 'digit-cards', cards: nums.map(String) },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '가장 큰 수와 가장 작은 수를 먼저 찾아 양 끝에 놓아 보세요.',
            (fromSmall ? '작은 수부터' : '큰 수부터') + ' 놓으면 ' + (fromSmall ? sorted.join(', ') : sorted.slice().reverse().join(', ')) + '이에요.'
          ],
          explanation: (fromSmall ? '작은 수부터 놓으면 ' + sorted.join(', ') : '큰 수부터 놓으면 ' + sorted.slice().reverse().join(', ')) + '이므로 둘째 수는 ' + ans + '입니다.',
          parentTip: '교과서 131쪽 3장 차례로 놓기 놀이 원형입니다. 가장 큰 수와 작은 수를 먼저 찾으면 쉬워요.'
        };
      }
    },
    {
      id: 'u11_5_lv3_l8_story_2step',
      lessonIds: ['1-1-u5-l8'],
      level: 3,
      family: 'f_u8_2step',
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const it = rng.pick(ITEMS);
        const t = rng.int(2, 4);
        const o = rng.int(4, 9);
        const give = rng.int(1, o - 1);
        const total = t * 10 + o;
        const ans = total - give;
        return {
          fp: 'u11_5_l8_2s_' + total + '_' + give + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l8',
          sourceTag: '응용 · 낱개 덜어 내기',
          prompt: ko.w(name, '이/가') + ' ' + ko.w(it.name, '을/를') + ' 10' + it.unit + '씩 <b>' + t + '묶음</b>과 낱개 <b>' + o + it.unit + '</b> 가지고 있었습니다. 친구에게 <b>' + give + it.unit + '</b>' + ko.j(it.unit, '을/를') + ' 주었다면 남은 ' + ko.w(it.name, '은/는') + ' 모두 몇 ' + it.unit + '일까요?',
          visual: { type: 'tens-ones', tens: t, ones: o, labels: true },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + it.unit,
          answerUnit: it.unit,
          hints: [
            '10개씩 ' + t + '묶음은 그대로 두고 낱개 ' + o + it.unit + '에서 ' + give + it.unit + '만큼 덜어 내세요.',
            '남은 낱개는 ' + (o - give) + it.unit + '이므로 모두 ' + ans + it.unit + ko.j(it.unit, '이에요/예요') + '.'
          ],
          explanation: '10개씩 ' + t + '묶음은 그대로이고 낱개 ' + o + '개 중 ' + give + '개를 주면 낱개 ' + (o - give) + '개가 남아 모두 ' + ans + it.unit + '입니다.',
          parentTip: '묶음은 그대로 두고 낱개에서만 덜어 내어 남은 수를 구하는 생활 응용입니다.'
        };
      }
    },
    {
      id: 'u11_5_lv3_l8_flow_board_final',
      lessonIds: ['1-1-u5-l8'],
      level: 3,
      family: 'f_u8_flow',
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const pool = [];
        for (let i = 12; i <= 49; i++) pool.push(i);
        const top = rng.sample(pool, 4);
        const m0 = Math.max(top[0], top[1]);
        const m1 = Math.min(top[0], top[1]);
        const m2 = Math.max(top[2], top[3]);
        const m3 = Math.min(top[2], top[3]);
        const b1 = Math.max(m1, m2);
        const b2 = Math.min(m1, m2);
        const askStar = rng.bool();
        const ans = askStar ? b1 : b2;
        return {
          fp: 'u11_5_l8_fbf_' + top.join('-') + '_' + (askStar ? '1' : '2'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l8',
          sourceTag: '교과서 원형 · 화살표 놀이판',
          prompt: '크기 비교 화살표 놀이판에서 화살표를 따라 수를 내려 보냈습니다. 맨 아래 <b>★</b> 칸에 들어갈 수는 얼마인가요?',
          visual: {
            type: 'compare-flow-board',
            top: top,
            mid: ['?', '?', '?', '?'],
            bot: [m0, askStar ? '★' : b1, askStar ? b2 : '★', m3],
            caption: '두 수를 비교해 왼쪽은 큰 수, 오른쪽은 작은 수로 내려가요.'
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '가운데 줄의 네 수는 차례대로 ' + m0 + ', ' + m1 + ', ' + m2 + ', ' + ko.w(m3, '이에요/예요') + '.',
            '가운데 두 수 ' + ko.w(m1, '과/와') + ' ' + ko.w(m2, '을/를') + ' 비교하면 ★에는 ' + ko.w(ans, '이/가') + ' 들어가요.'
          ],
          explanation: '가운데 줄은 ' + m0 + ', ' + m1 + ', ' + m2 + ', ' + m3 + '이고, ' + ko.w(m1, '과/와') + ' ' + ko.w(m2, '을/를') + ' 비교하면 왼쪽은 ' + b1 + ', 오른쪽은 ' + b2 + '이므로 ★ = ' + ans + '입니다.',
          parentTip: '교과서 135쪽 화살표 놀이판 원형입니다. 가운데 줄 4칸을 먼저 구한 뒤 맨 아래 칸을 찾게 해 주세요.'
        };
      }
    },

    /* ======================== LV.4 ★심화문제 (8종 · 전원 고유 family) ======================== */
    {
      id: 'u11_5_lv4_l1_cards_10_rem',
      lessonIds: ['1-1-u5-l1'],
      level: 4,
      family: 'f_cards10',
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const a = rng.int(1, 4);
        const b = 10 - a;
        const smallPool = [1, 2, 3, 4].filter(function (x) { return x !== a; });
        const c = rng.pick(smallPool);
        const restPool = [1, 2, 3, 4, 5, 6, 7, 8].filter(function (x) {
          return x !== a && x !== b && x !== c && (c + x) <= 9;
        });
        const d = rng.pick(restPool);
        const cards = rng.shuffle([a, b, c, d]);
        const ans = c + d;
        return {
          fp: 'u11_5_l1_c10r_' + [a, b, c, d].sort().join('-'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l1',
          sourceTag: '★심화 · 10 짝꿍 빼고 모으기',
          prompt: '수 카드 4장 중 두 장을 모아 <b>10</b>을 만들었습니다. 사용하지 않은 나머지 두 카드를 모으기 하면 얼마일까요?',
          visual: { type: 'digit-cards', cards: cards.map(String) },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '모아서 10이 되는 두 카드를 먼저 찾아 지워 보세요.',
            ko.w(a, '과/와') + ' ' + ko.w(b, '을/를') + ' 모으면 10이므로 남은 카드는 ' + ko.w(c, '과/와') + ' ' + ko.w(d, '이에요/예요') + '.'
          ],
          explanation: '10이 되는 두 카드는 ' + ko.w(a, '과/와') + ' ' + b + '이고, 남은 두 카드 ' + ko.w(c, '과/와') + ' ' + ko.w(d, '을/를') + ' 모으면 ' + ans + '입니다.',
          parentTip: '10 만들기 짝꿍을 먼저 찾아 제외하고 남은 두 수를 모으는 1차시 심화입니다.'
        };
      }
    },
    {
      id: 'u11_5_lv4_l2_teen_clue_filter',
      lessonIds: ['1-1-u5-l2'],
      level: 4,
      family: 'f_teen_clue',
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const o = rng.int(3, 7);
        const n = 10 + o;
        const low = n - 2;
        const high = n + 2;
        const clueText = rng.bool()
          ? ('낱개의 수가 <b>' + (o - 1) + '</b>보다 크고 <b>' + (o + 1) + '</b>보다 작아요.')
          : ('<b>' + (n - 1) + '</b>보다 1만큼 더 큰 수예요.');
        return {
          fp: 'u11_5_l2_tcf_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l2',
          sourceTag: '★심화 · 십몇 조건 추론',
          prompt: '세 가지 단서를 모두 만족하는 십몇은 얼마일까요?',
          visual: {
            type: 'clue-box',
            title: '십몇 비밀 수',
            clues: [
              '10개씩 묶음이 <b>1개</b>인 수예요.',
              '<b>' + low + '</b>보다 크고 <b>' + high + '</b>보다 작아요.',
              clueText
            ]
          },
          inputType: 'keypad',
          answer: String(n),
          answerDisplay: String(n),
          hints: [
            low + '보다 크고 ' + high + '보다 작은 수는 ' + (n - 1) + ', ' + n + ', ' + (n + 1) + '이에요.',
            '셋째 단서에 딱 맞는 수는 ' + n + '뿐이에요.'
          ],
          explanation: '세 단서를 모두 만족하는 수는 10개씩 묶음 1개와 낱개 ' + o + '개인 ' + n + '입니다.',
          parentTip: '범위 안의 후보 3개를 먼저 적은 뒤 마지막 단서로 1개를 골라내게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv4_l3_three_marbles_minmax',
      lessonIds: ['1-1-u5-l3'],
      level: 4,
      family: 'f_teen_3m',
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const pool = [4, 5, 6, 7, 8, 9];
        const picked = rng.sample(pool, 3).sort(function (a, b) { return a - b; });
        const askMax = rng.bool();
        const ans = askMax ? (picked[1] + picked[2]) : (picked[0] + picked[1]);
        if (ans < 11) return null;
        return {
          fp: 'u11_5_l3_3mm_' + picked.join('-') + '_' + (askMax ? 'M' : 'm'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l3',
          sourceTag: '★심화 · 두 카드 모아 최대·최소',
          prompt: '세 수 카드 중에서 <b>서로 다른 두 장</b>을 골라 모으기 할 때, 만들 수 있는 <b>가장 ' + (askMax ? '큰' : '작은') + ' 수</b>는 얼마일까요?',
          visual: { type: 'digit-cards', cards: rng.shuffle(picked.slice()).map(String) },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            askMax ? '가장 큰 수를 만들려면 큰 수 카드 두 장을 골라 모아야 해요.' : '가장 작은 수를 만들려면 작은 수 카드 두 장을 골라 모아야 해요.',
            askMax
              ? (ko.w(picked[1], '과/와') + ' ' + ko.w(picked[2], '을/를') + ' 모으면 ' + ko.w(ans, '이에요/예요') + '.')
              : (ko.w(picked[0], '과/와') + ' ' + ko.w(picked[1], '을/를') + ' 모으면 ' + ko.w(ans, '이에요/예요') + '.')
          ],
          explanation: (askMax ? (ko.w(picked[1], '과/와') + ' ' + picked[2]) : (ko.w(picked[0], '과/와') + ' ' + picked[1])) + ko.j(askMax ? picked[2] : picked[1], '을/를') + ' 모으면 가장 ' + (askMax ? '큰' : '작은') + ' 수 ' + ko.w(ans, '이/가') + ' 됩니다.',
          parentTip: '세 장 중 두 장을 고르는 모든 짝을 떠올리지 않고도 크기 전략으로 최대·최소를 찾는 심화입니다.'
        };
      }
    },
    {
      id: 'u11_5_lv4_l4_tens_two_clue',
      lessonIds: ['1-1-u5-l4'],
      level: 4,
      family: 'f_tens_clue',
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const pair = pickTwoNames(rng);
        const cases = [
          { tA: 3, tB: 2, sumT: 5, diffT: 1 },
          { tA: 4, tB: 1, sumT: 5, diffT: 3 },
          { tA: 3, tB: 1, sumT: 4, diffT: 2 }
        ];
        const sc = rng.pick(cases);
        const askA = rng.bool();
        const ans = (askA ? sc.tA : sc.tB) * 10;
        const targetName = askA ? pair[0] : pair[1];
        return {
          fp: 'u11_5_l4_t2c_' + sc.tA + '_' + sc.tB + '_' + (askA ? 'A' : 'B'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l4',
          sourceTag: '★심화 · 몇십 합·차 역추론',
          prompt: ko.w(pair[0], '과/와') + ' ' + ko.w(pair[1], '이/가') + ' 연결 모형을 10개씩 묶음으로 가지고 있습니다. 단서를 보고 <b>' + ko.w(targetName, '이/가') + '</b> 가진 모형은 모두 몇 개인지 구해 보세요.',
          visual: {
            type: 'clue-box',
            title: '두 친구의 모형 단서',
            clues: [
              '두 친구의 10개씩 묶음을 모두 모으면 <b>' + (sc.sumT * 10) + '개</b>예요.',
              ko.w(pair[0], '이/가') + ' ' + pair[1] + '보다 10개씩 묶음이 <b>' + sc.diffT + '개 더 많아요</b>.'
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            '10개씩 묶음의 합이 ' + sc.sumT + '개이고 차이가 ' + sc.diffT + '개인 두 수는 ' + ko.w(sc.tA, '과/와') + ' ' + ko.w(sc.tB, '이에요/예요') + '.',
            ko.w(pair[0], '은/는') + ' ' + (sc.tA * 10) + '개, ' + ko.w(pair[1], '은/는') + ' ' + (sc.tB * 10) + '개예요.'
          ],
          explanation: '10개씩 묶음 수가 ' + sc.tA + '개와 ' + sc.tB + '개이면 합이 ' + sc.sumT + '묶음(' + (sc.sumT * 10) + '개), 차가 ' + sc.diffT + '묶음이므로 ' + ko.w(targetName, '은/는') + ' ' + ans + '개입니다.',
          parentTip: '전체 수를 10묶음 개수(1~5)로 줄여서 생각하면 1학년도 쉽게 역추론할 수 있습니다.'
        };
      }
    },
    {
      id: 'u11_5_lv4_l5_regroup_reverse',
      lessonIds: ['1-1-u5-l5'],
      level: 4,
      family: 'f_50_rg_rev',
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const initT = rng.int(1, 3);
        const remO = rng.int(2, 8);
        const origO = 10 + remO;
        const finalT = initT + 1;
        const finalNum = finalT * 10 + remO;
        if (finalNum > 50) return null;
        return {
          fp: 'u11_5_l5_rgr_' + initT + '_' + origO,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l5',
          sourceTag: '★심화 · 재묶음 역추론',
          prompt: '10개씩 묶음 <b>' + initT + '개</b>와 낱개 <b>□개</b>가 있었습니다. 낱개 중에서 10개를 새로 묶었더니 수 <b>' + finalNum + '</b>' + ko.j(finalNum, '이/가') + ' 되었습니다. 처음에 있던 낱개 □는 몇 개였을까요?',
          visual: {
            type: 'clue-box',
            title: '처음 낱개 찾기',
            clues: [
              '처음: 10개씩 묶음 <b>' + initT + '개</b>, 낱개 <b>□개</b>',
              '낱개 10개를 묶은 뒤: <b>' + finalNum + '</b> (묶음 ' + finalT + '개, 낱개 ' + remO + '개)'
            ]
          },
          inputType: 'keypad',
          answer: String(origO),
          answerDisplay: origO + '개',
          answerUnit: '개',
          hints: [
            '새로 만든 10개씩 묶음 1개를 다시 낱개 10개로 풀어 보세요.',
            '풀어 낸 10개와 남은 낱개 ' + remO + '개를 모으면 처음 낱개는 ' + origO + '개예요.'
          ],
          explanation: '새로 묶은 10개와 남은 낱개 ' + remO + '개를 모으면 처음 있던 낱개는 ' + origO + '개입니다.',
          parentTip: '재묶음 결과를 반대로 풀어 처음 낱개 수를 추론하는 5차시 심화입니다.'
        };
      }
    },
    {
      id: 'u11_5_lv4_l6_chart_diag_two',
      lessonIds: ['1-1-u5-l6'],
      level: 4,
      family: 'f_ord_diag',
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const row = rng.int(1, 2);
        const col = rng.int(2, 7);
        const start = row * 10 + col;
        const gVal = start + 11;
        const nVal = start + 22;
        return {
          fp: 'u11_5_l6_cdt_' + start,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l6',
          sourceTag: '★심화 · 50 배열표 대각선 추론',
          prompt: '1부터 50까지의 수 배열표에서 찢어진 조각입니다. <b>㉠</b>과 <b>㉡</b>에 알맞은 수를 차례대로 써넣으세요.',
          visual: {
            type: 'chart-puzzle',
            title: '50 수 배열표 대각선 조각',
            cells: [
              [{ val: start, highlight: true }, null, null],
              [start + 10, '㉠', null],
              [null, null, '㉡']
            ]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 2 },
            { id: 'b', label: '㉡', maxLen: 2 }
          ],
          answer: [String(gVal), String(nVal)],
          answerDisplay: '㉠ ' + gVal + ', ㉡ ' + nVal,
          hints: [
            '㉠은 ' + (start + 10) + '의 바로 오른쪽 칸이므로 1만큼 더 큰 ' + ko.w(gVal, '이에요/예요') + '.',
            '㉡은 ㉠(' + gVal + ')에서 아래로 1칸(+10), 오른쪽으로 1칸(+1) 가면 ' + ko.w(nVal, '이에요/예요') + '.'
          ],
          explanation: '오른쪽은 1씩, 아래쪽은 10씩 커지므로 ㉠ = ' + gVal + ', ㉡ = ' + nVal + '입니다.',
          parentTip: '한 칸씩 가로(+1)와 세로(+10)로 징검다리 이동하며 ㉠과 ㉡을 차례로 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv4_l7_count_possible_word',
      lessonIds: ['1-1-u5-l7'],
      level: 4,
      family: 'f_cmp_cnt',
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const t = rng.int(2, 4);
        const d = rng.int(2, 7);
        const isGreater = rng.bool();
        const cmpNum = t * 10 + d;
        const ans = isGreater ? (9 - d) : d;
        const list = [];
        if (isGreater) {
          for (let k = d + 1; k <= 9; k++) list.push(k);
        } else {
          for (let k = 0; k < d; k++) list.push(k);
        }
        return {
          fp: 'u11_5_l7_cpw_' + cmpNum + '_' + (isGreater ? 'g' : 'l'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l7',
          sourceTag: '★심화 · 조건 맞는 낱개 개수',
          prompt: '10개씩 묶음 <b>' + t + '개</b>와 낱개 <b>□개</b>인 수가 <b>' + cmpNum + '</b>보다 <b>' + (isGreater ? '큽니다' : '작습니다') + '</b>. □ 안에 들어갈 수 있는 수(0~9)는 모두 몇 개인가요?',
          visual: {
            type: 'clue-box',
            title: '들어갈 수 있는 낱개 수',
            clues: [
              '10개씩 묶음 <b>' + t + '개</b>와 낱개 <b>□개</b> (0~9)',
              '이 수는 <b>' + cmpNum + '</b>보다 ' + (isGreater ? '큽니다.' : '작습니다.')
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개 (' + list.join(', ') + ')',
          answerUnit: '개',
          hints: [
            '10개씩 묶음이 ' + t + '개로 같으므로 낱개 □와 ' + ko.w(d, '을/를') + ' 비교해요.',
            '조건에 맞는 낱개는 ' + list.join(', ') + '이므로 모두 ' + ans + '개예요.'
          ],
          explanation: '□ 안에 들어갈 수 있는 수는 ' + list.join(', ') + '이므로 모두 ' + ans + '개입니다.',
          parentTip: '0부터 9까지의 숫자 중 조건을 만족하는 수를 빠뜨리지 않고 차례로 세어 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv4_l8_secret_clue_50',
      lessonIds: ['1-1-u5-l8'],
      level: 4,
      family: 'f_u8_clue',
      layoutWidth: 'half',
      printWeight: 2.7,
      generate: function (rng, ctx) {
        const t = rng.int(2, 4);
        const clueMode = rng.pick(['sum', 'neighbor']);
        const o = clueMode === 'sum' ? rng.int(2, 9 - t) : rng.int(2, 8);
        const n = t * 10 + o;
        const low = t * 10;
        const high = (t + 1) * 10;
        const sum = t + o;
        const clue3 = clueMode === 'sum'
          ? ('10개씩 묶음의 수와 낱개의 수를 모으면 <b>' + sum + '</b>이에요.')
          : ('낱개의 수는 <b>' + (o - 1) + '</b>보다 1만큼 더 큰 수예요.');
        return {
          fp: 'u11_5_l8_sc50_' + n + '_' + clueMode,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l8',
          sourceTag: '★심화 · 조건 3개 비밀 수',
          prompt: '세 가지 단서를 모두 만족하는 50까지의 수는 얼마일까요?',
          visual: {
            type: 'clue-box',
            title: '비밀 수 찾기',
            clues: [
              '<b>' + low + '</b>보다 크고 <b>' + high + '</b>보다 작아요.',
              '10개씩 묶음은 <b>' + t + '개</b>예요.',
              clue3
            ]
          },
          inputType: 'keypad',
          answer: String(n),
          answerDisplay: String(n),
          hints: [
            '10개씩 묶음은 ' + t + '개예요.',
            clueMode === 'sum'
              ? (ko.w(t, '과/와') + ' 낱개를 모아 ' + ko.w(sum, '이/가') + ' 되므로 낱개는 ' + o + '개예요.')
              : ((o - 1) + '보다 1만큼 더 큰 수는 ' + o + '이므로 낱개는 ' + o + '개예요.')
          ],
          explanation: '10개씩 묶음이 ' + t + '개이고 낱개가 ' + o + '개이므로 조건에 맞는 수는 ' + n + '입니다.',
          parentTip: '단서를 하나씩 읽으며 10개씩 묶음 수와 낱개 수를 차례로 결정하게 해 주세요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('1-1-u5', templates);
})(window);
