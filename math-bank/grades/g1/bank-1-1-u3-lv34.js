/* =========================================================
   grades/g1/bank-1-1-u3-lv34.js · 1학년 1학기 3단원 [덧셈과 뺄셈] 정석 Lv.3~4 (20종)
   - 구조화 분리 모듈: Lv.3 응용 10종(l1~l10 각 1종) + Lv.4 ★심화 10종(l1~l10 각 1종, 전원 고유 family)
   - 차시별 선행 차단: l1~l3(+, −, = 금지), l4~l5(−, 0 금지), l6~l7(0 특수식 금지), 전 차시 부등호(>, <) 및 10 이상 금지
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
    { kind: 'cookie', name: '쿠키', unit: '개' },
    { kind: 'candy', name: '사탕', unit: '개' },
    { kind: 'ball', name: '구슬', unit: '개' },
    { kind: 'block', name: '블록', unit: '개' },
    { kind: 'balloon', name: '풍선', unit: '개' }
  ];

  function pName(name, pair) {
    if (MathBank.helpers && typeof MathBank.helpers.withJosa === 'function') {
      return MathBank.helpers.withJosa(name, pair);
    }
    const isB = ko.j(name, '은/는') === '은';
    if (pair === '이/가') return name + (isB ? '이가' : '가');
    if (pair === '은/는') return name + (isB ? '이는' : '는');
    return ko.w(name, pair);
  }

  function uniqueChoices(rng, correct, candidates) {
    const set = [String(correct)];
    (candidates || []).forEach(function (c) {
      const s = String(c == null ? '' : c).trim();
      if (s && set.indexOf(s) === -1 && set.length < 4) set.push(s);
    });
    return rng.shuffle(set);
  }

  const templates = [
    /* ======================== LV.3 응용 (10종 · l1~l10 각 1종) ======================== */
    {
      id: 'u11_3_lv3_l1_share_two_step',
      lessonIds: ['1-1-u3-l1'],
      level: 3,
      family: 'f_l1_share',
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const names = rng.sample(NAMES, 2);
        const item = rng.pick(ITEMS);
        const w = rng.int(5, 9);
        const a = rng.int(1, w - 2);
        const b = w - a;
        return {
          fp: 'u11_3_l1_s2s_' + w + '_' + a + '_' + item.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l1',
          sourceTag: '응용 · 두 바구니 나누기',
          prompt: item.name + ' <b>' + w + '개</b>를 ' + ko.w(names[0], '과/와') + ' ' + pName(names[1], '이/가') + ' 나누어 담으려고 합니다. ' + pName(names[0], '이/가') + ' <b>' + a + '개</b>를 담으면 ' + pName(names[1], '은/는') + ' 몇 개를 담게 될까요?',
          visual: { type: 'part-whole', whole: w, a: a, b: null },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(b),
          answerDisplay: b + '개',
          hints: [
            '전체 ' + ko.w(w, '을/를') + ' ' + ko.w(a, '과/와') + ' 몇으로 가를 수 있는지 생각해요.',
            ko.w(w, '은/는') + ' ' + ko.w(a, '과/와') + ' ' + ko.w(b, '으로/로') + ' 갈라지므로 ' + b + '개예요.'
          ],
          explanation: ko.w(w, '을/를') + ' ' + ko.w(a, '과/와') + ' ' + ko.w(b, '으로/로') + ' 가를 수 있으므로 ' + pName(names[1], '은/는') + ' ' + b + '개를 담습니다.',
          parentTip: '생활 속 간식을 두 접시에 나누어 담으며 가르기 상황을 직접 경험하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv3_l2_double_split',
      lessonIds: ['1-1-u3-l2'],
      level: 3,
      family: 'f_l2_dbl_split',
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const w = rng.int(6, 9);
        const a = rng.int(1, w - 3);
        const b = w - a;
        const c = rng.int(1, b - 1);
        const d = b - c;
        return {
          fp: 'u11_3_l2_ds_' + w + '_' + a + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l2',
          sourceTag: '응용 · 두 단계 연쇄 가르기',
          prompt: '<b>' + w + '</b>' + ko.j(w, '을/를') + ' <b>' + a + '</b>' + ko.j(a, '과/와') + ' ★로 가른 다음, ★를 다시 <b>' + c + '</b>' + ko.j(c, '과/와') + ' <b>□</b>로 갈랐습니다. □ 안에 알맞은 수는 얼마일까요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: '➜',
            items: [
              { label: '첫째 가르기', visual: { type: 'part-whole', whole: w, a: a, b: '★' } },
              { label: '둘째 가르기', visual: { type: 'part-whole', whole: '★', a: c, b: '?' } }
            ]
          },
          inputType: 'keypad',
          answer: String(d),
          answerDisplay: String(d),
          hints: [
            '먼저 ' + ko.w(w, '을/를') + ' ' + ko.w(a, '과/와') + ' ' + ko.w(b, '으로/로') + ' 가르면 ★ 자리는 ' + b + '입니다.',
            '이제 ' + ko.w(b, '을/를') + ' ' + ko.w(c, '과/와') + ' ' + ko.w(d, '으로/로') + ' 가르면 □는 ' + d + '입니다.'
          ],
          explanation: ko.w(w, '을/를') + ' ' + ko.w(a, '과/와') + ' ' + ko.w(b, '으로/로') + ' 가르고, ' + ko.w(b, '을/를') + ' 다시 ' + ko.w(c, '과/와') + ' ' + ko.w(d, '으로/로') + ' 가르므로 □에 알맞은 수는 ' + d + '입니다.',
          parentTip: '첫 번째 가르기 결과를 먼저 구해 메모한 뒤 두 번째 가르기로 이어 가게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv3_l3_extra_info_gather',
      lessonIds: ['1-1-u3-l3'],
      level: 3,
      family: 'f_l3_extra_info',
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const picked = rng.sample(ITEMS, 3);
        const a = rng.int(2, 5);
        const b = rng.int(1, 9 - a);
        const trap = rng.int(1, 4);
        const ans = a + b;
        return {
          fp: 'u11_3_l3_eig_' + picked[0].kind + '_' + a + '_' + b + '_' + trap,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l3',
          sourceTag: '응용 · 필요한 조건만 골라 모으기',
          prompt: '바구니에 ' + picked[0].name + ' <b>' + a + '개</b>, ' + picked[1].name + ' <b>' + trap + '개</b>, ' + picked[2].name + ' <b>' + b + '개</b>가 있습니다. ' + pName(name, '이/가') + ' <b>' + ko.w(picked[0].name, '과/와') + ' ' + picked[2].name + '</b>만 모으면 모두 몇 개일까요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: picked[0].name + ' ' + a + '개', visual: { type: 'count-objects', kind: picked[0].kind, count: a, perRow: 4 } },
              { label: picked[1].name + ' ' + trap + '개', visual: { type: 'count-objects', kind: picked[1].kind, count: trap, perRow: 4 } },
              { label: picked[2].name + ' ' + b + '개', visual: { type: 'count-objects', kind: picked[2].kind, count: b, perRow: 4 } }
            ]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: [
            '문제에서 묻는 두 가지 물건(' + picked[0].name + ', ' + picked[2].name + ')만 골라야 해요.',
            ko.w(a, '과/와') + ' ' + ko.w(b, '을/를') + ' 모으면 ' + ans + '개예요.'
          ],
          explanation: picked[1].name + ' ' + trap + '개는 빼고 ' + picked[0].name + ' ' + a + '개와 ' + picked[2].name + ' ' + b + '개만 모으면 모두 ' + ans + '개입니다.',
          parentTip: '세 가지 그림이 나와도 질문에서 묻는 두 가지만 골라 모으는 문해력을 길러 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv3_l4_card_max_min_sum',
      lessonIds: ['1-1-u3-l4'],
      level: 3,
      family: 'f_l4_card_sum',
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const sets = [
          [1, 3, 5], [1, 2, 6], [2, 3, 5], [1, 4, 5], [2, 3, 6], [1, 3, 6], [2, 4, 5]
        ];
        const sorted = rng.pick(sets);
        const shown = rng.shuffle(sorted.slice());
        const askMax = rng.bool();
        const n1 = askMax ? sorted[2] : sorted[0];
        const n2 = askMax ? sorted[1] : sorted[1];
        const ans = n1 + n2;
        return {
          fp: 'u11_3_l4_cms_' + sorted.join('') + '_' + (askMax ? 'M' : 'm'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l4',
          sourceTag: '응용 · 수 카드로 가장 큰/작은 합',
          prompt: '수 카드 3장 중에서 <b>2장</b>을 골라 덧셈식을 만들 때, 만들 수 있는 <b>' + (askMax ? '가장 큰 합' : '가장 작은 합') + '</b>은 얼마일까요?',
          visual: { type: 'digit-cards', cards: shown.map(String) },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans) + ' (' + n1 + ' + ' + n2 + ' = ' + ans + ')',
          hints: [
            askMax ? '합이 가장 크려면 가장 큰 수 카드 2장을 골라야 해요.' : '합이 가장 작으려면 가장 작은 수 카드 2장을 골라야 해요.',
            n1 + ' + ' + n2 + ' = ' + ans + '입니다.'
          ],
          explanation: (askMax ? '가장 큰 두 수 ' : '가장 작은 두 수 ') + ko.w(n1, '과/와') + ' ' + ko.w(n2, '을/를') + ' 더하면 ' + n1 + ' + ' + n2 + ' = ' + ans + '입니다.',
          parentTip: '세 장을 모두 더하지 않고 조건에 맞는 두 장을 골라 덧셈식을 세우는 응용입니다.'
        };
      }
    },
    {
      id: 'u11_3_lv3_l5_add_compare_no_ineq',
      lessonIds: ['1-1-u3-l5'],
      level: 3,
      family: 'f_l5_add_cmp',
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const useMachine = rng.bool();
        if (useMachine) {
          const step = rng.pick([2, 3]);
          const ins = step === 2 ? [2, 4, 6] : [1, 3, 5];
          const outs = ins.map(function (x) { return x + step; });
          return {
            fp: 'u11_3_l5_mach_' + step,
            lessonId: (ctx && ctx.lessonId) || '1-1-u3-l5',
            sourceTag: '응용 · 덧셈 구슬 기계',
            prompt: '구슬을 넣으면 <b>' + step + '만큼 더해져</b> 나오는 기계입니다. <b>㉠, ㉡</b>에 알맞은 수를 각각 써넣으세요.',
            visual: { type: 'calc-machine', op: '+', step: step, inputs: ins, outputs: [outs[0], '㉠', '㉡'], caption: '위 구슬에 ' + step + ko.j(step, '을/를') + ' 더해 아래로 나와요.' },
            inputType: 'multi-slot',
            slots: [
              { id: 'a', label: '㉠', maxLen: 1 },
              { id: 'b', label: '㉡', maxLen: 1 }
            ],
            answer: [String(outs[1]), String(outs[2])],
            answerDisplay: '㉠ ' + outs[1] + ', ㉡ ' + outs[2],
            hints: [
              '가운데 구슬은 ' + ins[1] + ' + ' + step + ' = ' + outs[1] + '입니다.',
              '오른쪽 구슬은 ' + ins[2] + ' + ' + step + ' = ' + outs[2] + '입니다.'
            ],
            explanation: ins[1] + ' + ' + step + ' = ' + outs[1] + ', ' + ins[2] + ' + ' + step + ' = ' + outs[2] + '이므로 ㉠ = ' + outs[1] + ', ㉡ = ' + outs[2] + '입니다.',
            parentTip: '같은 규칙(+ ' + step + ')을 여러 수에 연속 적용하는 함수적 사고의 기초입니다.'
          };
        }
        const a1 = rng.int(1, 5), b1 = rng.int(1, 9 - a1);
        const s1 = a1 + b1;
        let a2 = rng.int(1, 5), b2 = rng.int(1, 9 - a2);
        while (a2 + b2 === s1) { a2 = rng.int(1, 5); b2 = rng.int(1, 9 - a2); }
        const s2 = a2 + b2;
        const askBig = rng.bool();
        const ans = askBig ? (s1 > s2 ? '가' : '나') : (s1 < s2 ? '가' : '나');
        return {
          fp: 'u11_3_l5_acmp_' + a1 + '_' + b1 + '_' + a2 + '_' + b2 + '_' + (askBig ? 'B' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l5',
          sourceTag: '응용 · 덧셈식 크기 비교',
          prompt: '두 덧셈식 가, 나 중에서 합이 더 <b>' + (askBig ? '큰' : '작은') + '</b> 쪽은 어느 것일까요?',
          visual: {
            type: 'clue-box',
            title: '두 덧셈식 비교',
            clues: [
              '가: <b>' + a1 + ' + ' + b1 + '</b>',
              '나: <b>' + a2 + ' + ' + b2 + '</b>'
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, ['가', '나', '둘의 합이 같다', '비교할 수 없다']),
          answer: ans,
          answerDisplay: ans + ' (가 ' + s1 + ', 나 ' + s2 + ')',
          hints: [
            '가는 ' + a1 + ' + ' + b1 + ' = ' + s1 + ', 나는 ' + a2 + ' + ' + b2 + ' = ' + s2 + '입니다.',
            ko.w(s1, '과/와') + ' ' + s2 + ' 중에서 더 ' + (askBig ? '큰' : '작은') + ' 쪽은 ' + ans + '입니다.'
          ],
          explanation: '가는 ' + s1 + ', 나는 ' + s2 + '이므로 합이 더 ' + (askBig ? '큰' : '작은') + ' 쪽은 ' + ans + '입니다.',
          parentTip: '크기 비교 기호 없이 두 식의 합을 각각 구한 뒤 크기를 말로 비교하는 1-1 정식 방식입니다.'
        };
      }
    },
    {
      id: 'u11_3_lv3_l6_equalize_need',
      lessonIds: ['1-1-u3-l6'],
      level: 3,
      family: 'f_l6_equalize',
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const names = rng.sample(NAMES, 2);
        const it = rng.pick(ITEMS);
        const small = rng.int(1, 5);
        const diff = rng.int(2, Math.min(4, 9 - small));
        const big = small + diff;
        return {
          fp: 'u11_3_l6_eqn_' + big + '_' + small + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l6',
          sourceTag: '응용 · 똑같이 만들기 뺄셈',
          prompt: ko.w(names[0], '과/와') + ' ' + names[1] + '의 ' + it.name + ' 수가 <b>똑같아지려면</b> ' + pName(names[1], '은/는') + ' 몇 개를 더 받아야 할까요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: 'vs',
            items: [
              { label: names[0] + ' (' + big + '개)', visual: { type: 'count-objects', kind: it.kind, count: big, perRow: 5 } },
              { label: names[1] + ' (' + small + '개)', visual: { type: 'count-objects', kind: it.kind, count: small, perRow: 5 } }
            ]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(diff),
          answerDisplay: diff + '개 (' + big + ' − ' + small + ' = ' + diff + ')',
          hints: [
            '두 사람의 개수 차이를 뺄셈식으로 구해요.',
            big + ' − ' + small + ' = ' + diff + '개를 더 받으면 똑같아져요.'
          ],
          explanation: pName(names[0], '은/는') + ' ' + big + '개, ' + pName(names[1], '은/는') + ' ' + small + '개이므로 ' + big + ' − ' + small + ' = ' + diff + '개를 더 받아야 같습니다.',
          parentTip: '부족한 양을 채워 똑같이 만드는 문제도 비교 뺄셈(' + big + ' − ' + small + ')으로 해결합니다.'
        };
      }
    },
    {
      id: 'u11_3_lv3_l7_chair_and_two_step',
      lessonIds: ['1-1-u3-l7'],
      level: 3,
      family: 'f_l7_chair',
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const it = rng.pick(ITEMS);
        const a = rng.int(6, 9);
        const b = rng.int(1, a - 3);
        const c = rng.int(1, a - b - 1);
        const mid = a - b;
        const ans = mid - c;
        return {
          fp: 'u11_3_l7_c2s_' + it.kind + '_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l7',
          sourceTag: '응용 · 두 번 빼기',
          prompt: it.name + ' <b>' + a + '개</b> 중에서 ' + pName(name, '이/가') + ' 어제 <b>' + b + '개</b>, 오늘 <b>' + c + '개</b>를 먹었습니다. 남은 ' + ko.w(it.name, '은/는') + ' 몇 개일까요?',
          visual: {
            type: 'info-table',
            headers: ['처음', '어제', '오늘', '남은 수'],
            rows: [[a + '개', b + '개', c + '개', '?']]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: [
            '먼저 어제 먹은 만큼 빼면 ' + a + ' − ' + b + ' = ' + mid + '개예요.',
            '남은 ' + mid + '개에서 오늘 먹은 ' + c + '개를 빼면 ' + mid + ' − ' + c + ' = ' + ans + '개예요.'
          ],
          explanation: a + ' − ' + b + ' = ' + mid + ', ' + mid + ' − ' + c + ' = ' + ans + '이므로 ' + ans + '개가 남았습니다.',
          parentTip: '두 번 덜어 내는 문제는 첫 번째 뺀 결과(' + mid + ')를 적어 두고 이어서 빼게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv3_l8_zero_four_compare',
      lessonIds: ['1-1-u3-l8'],
      level: 3,
      family: 'f_l8_zero_cmp',
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const a = rng.int(2, 9);
        const b = rng.int(1, a - 1);
        const askZero = rng.bool();
        const correct = askZero ? (a + ' − ' + a) : (b + ' − ' + b);
        const wrongs = [a + ' − 0', '0 + ' + a, a + ' + 0'];
        return {
          fp: 'u11_3_l8_zfc_' + (askZero ? 'Z' : 'D') + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l8',
          sourceTag: '응용 · 0이 있는 4식 비교',
          prompt: askZero
            ? '다음 식 중에서 계산 결과가 <b>0</b>인 식은 어느 것일까요?'
            : '다음 식 중에서 계산 결과가 <b>나머지 셋과 다른</b> 식은 어느 것일까요?',
          visual: { type: 'clue-box', title: '0이 있는 식 비교', clues: ['네 식의 계산 결과를 각각 구해 보세요.'] },
          inputType: 'choice',
          choices: uniqueChoices(rng, correct, wrongs),
          answer: correct,
          answerDisplay: correct + ' (= 0)',
          hints: [
            a + ' + 0, 0 + ' + a + ', ' + a + ' − 0은 모두 ' + a + '입니다.',
            '같은 수끼리 뺀 ' + correct + '만 0이에요.'
          ],
          explanation: a + ' + 0, 0 + ' + a + ', ' + a + ' − 0은 모두 ' + a + '이고, ' + correct + ' = 0이므로 정답은 ' + correct + '입니다.',
          parentTip: '0이 들어 있는 비슷한 식 네 개를 직접 계산해 보며 규칙을 확실히 구별하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv3_l9_bad_eq_and_balance',
      lessonIds: ['1-1-u3-l9'],
      level: 3,
      family: 'f_l9_bad_eq',
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const a = rng.int(1, 4);
        const b = rng.int(1, 8 - a);
        const sum = a + b;
        const c = rng.int(sum + 1, 9);
        const ans = c - sum;
        return {
          fp: 'u11_3_l9_bal_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l9',
          sourceTag: '응용 · 덧셈=뺄셈 양팔저울',
          prompt: '양팔저울이 수평을 이루도록 □ 안에 알맞은 수를 써넣으세요.',
          visual: { type: 'expr-balance', left: a + ' + ' + b, right: c + ' − □', tilt: 'even', centerMark: '=' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 왼쪽 접시 ' + a + ' + ' + b + '의 값을 구하면 ' + sum + '입니다.',
            '오른쪽 접시 ' + c + ' − □도 ' + sum + ko.j(sum, '이/가') + ' 되어야 하므로 □ = ' + c + ' − ' + sum + ' = ' + ans + '입니다.'
          ],
          explanation: '왼쪽이 ' + a + ' + ' + b + ' = ' + sum + '이므로 오른쪽 ' + c + ' − □ = ' + sum + '에서 □ = ' + ans + '입니다.',
          parentTip: '덧셈식과 뺄셈식의 계산 결과가 같아지도록 왼쪽 값부터 먼저 구해 적어 두게 하세요.'
        };
      }
    },
    {
      id: 'u11_3_lv3_l10_bus_two_step',
      lessonIds: ['1-1-u3-l10'],
      level: 3,
      family: 'f_l10_bus2',
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const a = rng.int(4, 8);
        const b = rng.int(1, a - 1);
        const mid = a - b;
        const c = rng.int(1, 9 - mid);
        const ans = mid + c;
        return {
          fp: 'u11_3_l10_bus_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l10',
          sourceTag: '응용 · 버스 승하차 2단계',
          prompt: '어린이 버스에 <b>' + a + '명</b>이 타고 있었습니다. 정류장에서 <b>' + b + '명</b>이 내리고 <b>' + c + '명</b>이 새로 탔습니다. 지금 버스에 타고 있는 어린이는 모두 몇 명일까요?',
          visual: {
            type: 'info-table',
            headers: ['처음', '내린 수', '탄 수', '지금'],
            rows: [[a + '명', b + '명', c + '명', '?']]
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(ans),
          answerDisplay: ans + '명',
          hints: [
            '먼저 내린 어린이를 빼면 ' + a + ' − ' + b + ' = ' + mid + '명이에요.',
            '남은 ' + mid + '명에 새로 탄 ' + c + '명을 더하면 ' + mid + ' + ' + c + ' = ' + ans + '명이에요.'
          ],
          explanation: a + ' − ' + b + ' = ' + mid + ', ' + mid + ' + ' + c + ' = ' + ans + '이므로 지금 타고 있는 어린이는 ' + ans + '명입니다.',
          parentTip: '내리면 뺄셈, 타면 덧셈으로 시간 순서대로 식을 두 번 세우게 해 주세요.'
        };
      }
    },

    /* ======================== LV.4 ★심화 (10종 · l1~l10 각 1종 · 전원 고유 family) ======================== */
    {
      id: 'u11_3_lv4_l1_all_split_ways',
      lessonIds: ['1-1-u3-l1'],
      level: 4,
      family: 'f_l1_ways',
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const item = rng.pick(ITEMS);
        const w = rng.int(4, 9);
        const ways = w - 1;
        return {
          fp: 'u11_3_l1_ways_' + item.kind + '_' + w,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l1',
          sourceTag: '★심화 · 빠짐없이 가르기 방법 수',
          prompt: item.name + ' <b>' + w + '개</b>를 가 상자와 나 상자에 나누어 담으려고 합니다. 두 상자에 모두 <b>1개 이상</b>씩 담는 방법은 모두 몇 가지일까요?',
          visual: { type: 'part-whole', whole: w, a: null, b: null },
          inputType: 'keypad',
          answerUnit: '가지',
          answer: String(ways),
          answerDisplay: ways + '가지',
          hints: [
            '가 상자에 1개부터 차례대로 넣어 보며 나 상자 개수를 찾아요.',
            '가 상자에 1개부터 ' + (w - 1) + '개까지 담을 수 있으므로 모두 ' + ways + '가지예요.'
          ],
          explanation: '가 상자에 1개, 2개, …, ' + (w - 1) + '개까지 담을 수 있으므로 모두 ' + ways + '가지입니다.',
          parentTip: '1부터 순서대로 나열해 빠짐없이 세는 체계적 가르기 심화입니다.'
        };
      }
    },
    {
      id: 'u11_3_lv4_l2_card_size_gather',
      lessonIds: ['1-1-u3-l2'],
      level: 4,
      family: 'f_l2_card_size',
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const names = rng.sample(NAMES, 2);
        const cases = [
          { w: 7, big: 4, small: 3, hint: '7을 가른 짝 중 1만큼 차이 나는 4와 3' },
          { w: 7, big: 5, small: 2, hint: '7을 가른 짝 중 5와 2' },
          { w: 8, big: 5, small: 3, hint: '8을 가른 짝 중 5와 3' },
          { w: 9, big: 5, small: 4, hint: '9를 가른 짝 중 5와 4' },
          { w: 9, big: 6, small: 3, hint: '9를 가른 짝 중 6과 3' }
        ];
        const sc = rng.pick(cases);
        const extra = rng.pick([1, 2, 3, 4, 5, 6, 7, 8].filter(function (x) { return x !== sc.big && x !== sc.small && x !== sc.w; }));
        const cards = rng.shuffle([sc.big, sc.small, extra]);
        return {
          fp: 'u11_3_l2_csg_' + sc.w + '_' + sc.big + '_' + extra,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l2',
          sourceTag: '★심화 · 조건 모으기',
          prompt: '세 수 카드 중에서 ' + ko.w(names[0], '과/와') + ' ' + pName(names[1], '이/가') + ' 한 장씩 골랐습니다. 두 수를 모으면 <b>' + sc.w + '</b>이고 <b>' + pName(names[0], '이/가') + ' 고른 수가 더 클 때</b>, ' + pName(names[0], '이/가') + ' 고른 수는 얼마일까요?',
          visual: { type: 'digit-cards', cards: cards.map(String) },
          inputType: 'keypad',
          answer: String(sc.big),
          answerDisplay: String(sc.big) + ' (' + names[0] + ' ' + sc.big + ', ' + names[1] + ' ' + sc.small + ')',
          hints: [
            '세 카드 중 모아서 ' + ko.w(sc.w, '이/가') + ' 되는 두 카드는 ' + ko.w(sc.big, '과/와') + ' ' + sc.small + '입니다.',
            pName(names[0], '이/가') + ' 더 큰 수를 골랐으므로 ' + sc.big + '입니다.'
          ],
          explanation: '모아서 ' + ko.w(sc.w, '이/가') + ' 되는 두 카드는 ' + ko.w(sc.big, '과/와') + ' ' + sc.small + '이고, 더 큰 수는 ' + sc.big + '입니다.',
          parentTip: '익힘 35쪽 6번 추론 원형입니다. 모으기 조건과 크기 비교 조건을 함께 따져 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv4_l3_reverse_compare_story',
      lessonIds: ['1-1-u3-l3'],
      level: 4,
      family: 'f_l3_rev_cmp',
      layoutWidth: 'full',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const names = rng.sample(NAMES, 2);
        const it = rng.pick(ITEMS);
        const a = rng.int(5, 8);
        const d = rng.int(1, Math.min(3, a - 2));
        const ans = a - d;
        return {
          fp: 'u11_3_l3_rcs_' + a + '_' + d + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l3',
          sourceTag: '★심화 · 기호 없는 역비교 이야기',
          prompt: pName(names[0], '은/는') + ' ' + ko.w(it.name, '을/를') + ' <b>' + a + '개</b> 가지고 있습니다. ' + pName(names[0], '은/는') + ' ' + names[1] + '보다 <b>' + d + '개 더 많이</b> 가지고 있을 때, ' + pName(names[1], '은/는') + ' 몇 개 가지고 있을까요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: names[0], value: a, text: a + '개' },
              { label: names[1], value: ans, text: '?개', blank: true }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: names[0] + ' 쪽이 ' + d + '개 더 많음' }
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: [
            pName(names[0], '이/가') + ' 더 많으므로 ' + pName(names[1], '은/는') + ' ' + a + '개보다 ' + d + '개 더 적어야 해요.',
            ko.w(a, '을/를') + ' ' + ko.w(d, '과/와') + ' ' + ko.w(ans, '으로/로') + ' 가르면 ' + ans + '개예요.'
          ],
          explanation: pName(names[0], '이/가') + ' ' + d + '개 더 많다는 것은 ' + pName(names[1], '이/가') + ' ' + d + '개 더 적다는 뜻이므로 ' + ans + '개입니다.',
          parentTip: '‘더 많다’는 말에 속아 모으지 않고, 비교 막대로 누가 더 적은지 먼저 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv4_l4_two_views_same_pic',
      lessonIds: ['1-1-u3-l4'],
      level: 4,
      family: 'f_l4_two_views',
      layoutWidth: 'full',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const cases = [
          { total: 7, c1: 3, c2: 4, s1: 2, s2: 5, label: '전체 7개 (색: 3과 4 / 크기: 2와 5)' },
          { total: 8, c1: 3, c2: 5, s1: 2, s2: 6, label: '전체 8개 (색: 3과 5 / 크기: 2와 6)' },
          { total: 9, c1: 4, c2: 5, s1: 3, s2: 6, label: '전체 9개 (색: 4와 5 / 크기: 3과 6)' },
          { total: 6, c1: 2, c2: 4, s1: 1, s2: 5, label: '전체 6개 (색: 2와 4 / 크기: 1과 5)' }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u11_3_l4_2v_' + sc.total + '_' + sc.c1 + '_' + sc.s1,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l4',
          sourceTag: '★심화 · 두 관점 덧셈식 연결',
          prompt: '같은 구슬 모음을 색깔로 나누면 <b>' + sc.c1 + ' + ' + sc.c2 + ' = ㉠</b>이고, 크기로 나누면 <b>' + sc.s1 + ' + ㉡ = ㉠</b>입니다. <b>㉠, ㉡</b>에 알맞은 수를 써넣으세요.',
          visual: {
            type: 'clue-box',
            title: '같은 구슬을 두 가지로 보기',
            clues: [
              '색깔로 나누기: <b>' + sc.c1 + ' + ' + sc.c2 + ' = ㉠</b>',
              '크기로 나누기: <b>' + sc.s1 + ' + ㉡ = ㉠</b>'
            ]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠ 전체', maxLen: 1 },
            { id: 'b', label: '㉡ 큰 구슬', maxLen: 1 }
          ],
          answer: [String(sc.total), String(sc.s2)],
          answerDisplay: '㉠ ' + sc.total + ', ㉡ ' + sc.s2,
          hints: [
            '같은 구슬 모음이므로 전체 개수 ㉠은 ' + sc.c1 + ' + ' + sc.c2 + ' = ' + sc.total + '개로 똑같아요.',
            sc.s1 + ' + ㉡ = ' + sc.total + '이므로 ㉡은 ' + sc.s2 + '입니다.'
          ],
          explanation: '나누는 기준이 달라도 전체 개수는 ' + sc.total + '개로 같으므로 ㉠ = ' + sc.total + ', ㉡ = ' + sc.s2 + '입니다.',
          parentTip: '익힘 39쪽 3번(한 그림을 두 덧셈식으로 쓰기)의 심화 확장입니다.'
        };
      }
    },
    {
      id: 'u11_3_lv4_l5_shape_add_chain',
      lessonIds: ['1-1-u3-l5'],
      level: 4,
      family: 'f_l5_shape_add',
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const star = rng.int(1, 4);
        const tri = rng.int(1, 9 - star);
        const doubleStar = star + star;
        const sumBoth = star + tri;
        return {
          fp: 'u11_3_l5_sac_' + star + '_' + tri,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l5',
          sourceTag: '★심화 · 같은 모양 연쇄 덧셈',
          prompt: '같은 모양은 같은 수를 나타냅니다. <b>▲</b>에 알맞은 수는 얼마일까요?',
          visual: {
            type: 'clue-box',
            title: '모양 수 추론',
            clues: [
              '★ + ★ = <b>' + doubleStar + '</b>',
              '★ + ▲ = <b>' + sumBoth + '</b>'
            ]
          },
          inputType: 'keypad',
          answer: String(tri),
          answerDisplay: String(tri),
          hints: [
            '먼저 ★ + ★ = ' + doubleStar + '에서 ★이 얼마인지 찾아요: ' + star + ' + ' + star + ' = ' + doubleStar,
            star + ' + ▲ = ' + sumBoth + '이므로 ▲는 ' + tri + '입니다.'
          ],
          explanation: '★ + ★ = ' + doubleStar + '에서 ★ = ' + star + '이고, ' + star + ' + ▲ = ' + sumBoth + '이므로 ▲ = ' + tri + '입니다.',
          parentTip: '첫째 식에서 같은 두 수의 합으로 ★를 먼저 구한 뒤 둘째 식에 넣어 추론해 보세요.'
        };
      }
    },
    {
      id: 'u11_3_lv4_l6_reverse_more_sub',
      lessonIds: ['1-1-u3-l6'],
      level: 4,
      family: 'f_l6_rev_more',
      layoutWidth: 'full',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const names = rng.sample(NAMES, 2);
        const it = rng.pick(ITEMS);
        const a = rng.int(4, 8);
        const d = rng.int(1, Math.min(3, a - 1));
        const ans = a - d;
        const trapAdd = a + d <= 9 ? (a + ' + ' + d + ' = ' + (a + d)) : (a + ' − ' + ans + ' = ' + d);
        const correct = a + ' − ' + d + ' = ' + ans;
        const wrongs = [trapAdd, d + ' + ' + ans + ' = ' + a, (a - 1) + ' − ' + d + ' = ' + Math.max(0, ans - 1)];
        return {
          fp: 'u11_3_l6_rms_' + a + '_' + d + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l6',
          sourceTag: '★심화 · 역비교 뺄셈식 세우기',
          prompt: pName(names[0], '은/는') + ' ' + ko.w(it.name, '을/를') + ' <b>' + a + '개</b> 가지고 있고, ' + names[1] + '보다 <b>' + d + '개 더 많습니다</b>. ' + pName(names[1], '이/가') + ' 가진 개수를 구하는 바른 식은?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: names[0], value: a, text: a + '개' },
              { label: names[1], value: ans, text: '□개', blank: true }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: names[0] + ' 쪽이 ' + d + '개 더 많음' }
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, correct, wrongs),
          answer: correct,
          answerDisplay: correct,
          hints: [
            '‘더 많다’는 말만 보고 더하면 안 돼요. ' + pName(names[1], '은/는') + ' ' + a + '개보다 적어야 해요.',
            '따라서 뺄셈식 ' + correct + ko.j(correct, '으로/로') + ' 구해요.'
          ],
          explanation: pName(names[1], '이/가') + ' ' + d + '개 더 적으므로 바른 식은 ' + correct + '입니다.',
          parentTip: '‘더 많다’가 나와도 기준 대상이 더 적으면 뺄셈식을 세워야 함을 비교 띠로 짚어 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv4_l7_card_max_min_diff',
      lessonIds: ['1-1-u3-l7'],
      level: 4,
      family: 'f_l7_card_diff',
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const cards = rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3);
        const sorted = cards.slice().sort(function (x, y) { return x - y; });
        const ans = sorted[2] - sorted[0];
        return {
          fp: 'u11_3_l7_cmd_' + sorted.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l7',
          sourceTag: '★심화 · 수 카드 가장 큰 차',
          prompt: '수 카드 3장 중에서 <b>2장</b>을 골라 뺄셈식을 만들 때, 만들 수 있는 <b>가장 큰 차</b>는 얼마일까요?',
          visual: { type: 'digit-cards', cards: cards.map(String) },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans) + ' (' + sorted[2] + ' − ' + sorted[0] + ' = ' + ans + ')',
          hints: [
            '차가 가장 크려면 가장 큰 수에서 가장 작은 수를 빼야 해요.',
            '가장 큰 수 ' + sorted[2] + '에서 가장 작은 수 ' + ko.w(sorted[0], '을/를') + ' 빼면 ' + ans + '입니다.'
          ],
          explanation: '가장 큰 수 ' + sorted[2] + '에서 가장 작은 수 ' + ko.w(sorted[0], '을/를') + ' 빼면 ' + sorted[2] + ' − ' + sorted[0] + ' = ' + ans + '입니다.',
          parentTip: '‘가장 큰 차 = 가장 큰 수 − 가장 작은 수’ 원리를 카드로 직접 확인해 보세요.'
        };
      }
    },
    {
      id: 'u11_3_lv4_l8_zero_balance_infer',
      lessonIds: ['1-1-u3-l8'],
      level: 4,
      family: 'f_l8_zero_bal',
      layoutWidth: 'full',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const a = rng.int(2, 9);
        const mode = rng.pick(['subSelf', 'addZero', 'subZero']);
        let left, right, ans, hint1;
        if (mode === 'subSelf') {
          left = a + ' − ' + a;
          right = '□ + 0';
          ans = 0;
          hint1 = '왼쪽 ' + a + ' − ' + a + ' = 0이므로 오른쪽 □ + 0도 0이 되어야 해요.';
        } else if (mode === 'addZero') {
          left = '0 + ' + a;
          right = '□ − 0';
          ans = a;
          hint1 = '왼쪽 0 + ' + a + ' = ' + a + '이므로 오른쪽 □ − 0도 ' + a + ko.j(a, '이/가') + ' 되어야 해요.';
        } else {
          left = a + ' − 0';
          right = '0 + □';
          ans = a;
          hint1 = '왼쪽 ' + a + ' − 0 = ' + a + '이므로 오른쪽 0 + □도 ' + a + ko.j(a, '이/가') + ' 되어야 해요.';
        }
        return {
          fp: 'u11_3_l8_zbi_' + mode + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l8',
          sourceTag: '★심화 · 0이 있는 양팔저울 추론',
          prompt: '양팔저울이 수평을 이루도록 □ 안에 알맞은 수를 써넣으세요.',
          visual: { type: 'expr-balance', left: left, right: right, tilt: 'even', centerMark: '=' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [hint1, '따라서 □ 안에 알맞은 수는 ' + ans + '입니다.'],
          explanation: '양쪽의 계산 결과가 같아야 하므로 □ = ' + ans + '입니다.',
          parentTip: '0이 포함된 양쪽 식을 각각 단순화해 등호 균형을 맞추는 8차시 전용 심화입니다.'
        };
      }
    },
    {
      id: 'u11_3_lv4_l9_sym_add_sub_system',
      lessonIds: ['1-1-u3-l9'],
      level: 4,
      family: 'f_l9_sym_as',
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const star = rng.int(4, 8);
        const tri = rng.int(1, Math.min(star - 1, 9 - star));
        const sum = star + tri;
        const diff = star - tri;
        const askTri = rng.bool();
        const ans = askTri ? tri : star;
        return {
          fp: 'u11_3_l9_sas_' + star + '_' + tri + '_' + (askTri ? 'T' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l9',
          sourceTag: '★심화 · 합과 차로 두 수 찾기',
          prompt: '같은 모양은 같은 수를 나타냅니다. 두 식을 모두 만족할 때 <b>' + (askTri ? '▲' : '★') + '</b>에 알맞은 수는 얼마일까요?',
          visual: {
            type: 'clue-box',
            title: '합과 차 단서',
            clues: [
              '★ + ▲ = <b>' + sum + '</b>',
              '★ − ▲ = <b>' + diff + '</b>'
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans) + ' (★ = ' + star + ', ▲ = ' + tri + ')',
          hints: [
            '더해서 ' + ko.w(sum, '이/가') + ' 되는 두 수 짝을 차례대로 떠올려 보세요.',
            star + ' + ' + tri + ' = ' + sum + '이고 ' + star + ' − ' + tri + ' = ' + diff + '이므로 ★ = ' + star + ', ▲ = ' + tri + '입니다.'
          ],
          explanation: '합이 ' + sum + '이고 차가 ' + diff + '인 두 수는 ' + ko.w(star, '과/와') + ' ' + tri + '이므로 ' + (askTri ? '▲' : '★') + ' = ' + ans + '입니다.',
          parentTip: '합이 ' + sum + '인 가르기 짝을 하나씩 대입해 차가 ' + diff + '인 짝을 찾는 추론입니다.'
        };
      }
    },
    {
      id: 'u11_3_lv4_l10_lineup_overlap',
      lessonIds: ['1-1-u3-l10'],
      level: 4,
      family: 'f_l10_lineup',
      layoutWidth: 'full',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const front = rng.int(2, 5);
        const back = rng.int(2, 10 - front);
        const total = front + back - 1;
        return {
          fp: 'u11_3_l10_lo_' + front + '_' + back,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l10',
          sourceTag: '★심화 · 한 줄 서기 겹침 추론',
          prompt: '친구들이 한 줄로 서 있습니다. ' + pName(name, '은/는') + ' <b>앞에서 ' + ko.ordinal(front) + '</b>, <b>뒤에서 ' + ko.ordinal(back) + '</b>에 서 있습니다. 줄에 서 있는 친구는 모두 몇 명일까요?',
          visual: {
            type: 'lineup-diagram',
            mode: 'both',
            name: name,
            frontLabel: '앞에서 ' + ko.ordinal(front),
            backLabel: '뒤에서 ' + ko.ordinal(back),
            totalLabel: '모두 ?명'
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(total),
          answerDisplay: total + '명',
          hints: [
            name + ' 앞에 ' + (front - 1) + '명, 뒤에 ' + (back - 1) + '명이 서 있어요.',
            front + ' + ' + back + ko.j(back, '을/를') + ' 하면 ' + pName(name, '이/가') + ' 두 번 세어지므로 1을 빼야 해요: ' + total + '명!'
          ],
          explanation: name + ' 앞 ' + (front - 1) + '명, ' + name + ' 1명, 뒤 ' + (back - 1) + '명을 모두 더하면 ' + total + '명입니다.',
          parentTip: '동그라미를 그려 가운데 친구가 두 번 세어지지 않게 1을 빼는 원리를 확인해 주세요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('1-1-u3', templates);
})(window);
