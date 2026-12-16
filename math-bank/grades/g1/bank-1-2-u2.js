/* =========================================================
   grades/g1/bank-1-2-u2.js · 1학년 2학기 2단원 [덧셈과 뺄셈(1)] 문제은행
   - 2022 개정 동아출판 1-2 교과서(38~57쪽) & 수학익힘(21~36쪽) 100% 준수
   - 6개 전 차시 × 4단계(개념·유형·응용·심화) · 32종 파라미터 템플릿
   - 범위: 세 수의 덧셈(합 9 이하), 세 수의 뺄셈(9 이하), 10이 되는 더하기,
          10에서 빼기, 합이 10이 되는 두 수를 이용한 세 수의 덧셈, 문제 해결
   - 선행 금지: 두 자리 수 덧셈·뺄셈(6단원), 받아올림/받아내림 일반식(4단원),
               세 수 혼합식(+-/-+), 세로셈, ×·÷ 기호 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  MathBank.curriculum.registerUnit({
    id: '1-2-u2',
    semester: '1-2',
    semesterLabel: '1학년 2학기',
    num: 2,
    title: '덧셈과 뺄셈(1)',
    shortTitle: '2. 덧셈과 뺄셈(1)',
    emoji: '➕',
    pages: '교과서 38~57쪽 · 익힘 21~36쪽',
    theme: { main: '#3B82F6', dark: '#1D4ED8', soft: '#EFF6FF', border: '#93C5FD', light: '#DBEAFE' },
    summary: '세 수의 덧셈과 뺄셈, 10이 되는 더하기, 10에서 빼기, 10을 만들어 세 수 더하기를 익혀요.',
    forbidden: '두 자리 수 덧셈·뺄셈(6단원), 세 수 혼합식(+-/-+), 세로셈 금지',
    ready: true,
    phase: 1,
    unitConcept: {
      title: '덧셈과 뺄셈(1) 핵심 정리',
      points: [
        '<b>세 수의 덧셈·뺄셈</b>은 앞에서부터 두 수를 먼저 계산한 뒤 남은 수를 이어서 계산해요. (예: 5 + 1 + 2 = 6 + 2 = 8)',
        '<b>10이 되는 짝꿍</b>(1과 9, 2와 8, 3과 7, 4와 6, 5와 5)을 알면 <b>10에서 빼기</b>도 바로 구할 수 있어요.',
        '<b>10을 만들어 더하기</b>: 세 수 중에서 더하여 <b>10이 되는 두 수</b>를 먼저 묶어 더하면 쉬워요. (예: 2 + 4 + 6 = 2 + 10 = 12)'
      ],
      example: {
        q: '4 + 9 + 1은 얼마일까요?',
        step: '더하여 10이 되는 9와 1을 먼저 더하면 10, 여기에 4를 더하면 14예요.',
        a: '14'
      }
    },
    lessons: [
      {
        id: '1-2-u2-l1',
        order: 1,
        title: '세 수의 덧셈을 해 볼까요',
        pages: '교 42~43 · 익 22~23',
        summary: '합이 9 이하인 세 수의 덧셈을 앞에서부터 차례대로 계산해요.',
        concept: {
          bullets: [
            '세 수의 덧셈은 <b>앞의 두 수</b>를 먼저 더한 뒤, 그 수에 마지막 수를 더해요.',
            '예: <b>5 + 1 + 2</b> → 먼저 5 + 1 = 6, 다음 6 + 2 = <b>8</b>이에요.'
          ],
          exampleQ: '2 + 3 + 4는 얼마일까요?',
          exampleSteps: ['먼저 앞의 두 수 2 + 3 = 5를 구해요.', '5에 4를 더하면 5 + 4 = 9예요.'],
          exampleA: '9'
        }
      },
      {
        id: '1-2-u2-l2',
        order: 2,
        title: '세 수의 뺄셈을 해 볼까요',
        pages: '교 44~45 · 익 24~25',
        summary: '9 이하의 수에서 차례대로 두 수를 빼는 세 수의 뺄셈을 해요.',
        concept: {
          bullets: [
            '세 수의 뺄셈도 <b>앞의 두 수</b>를 먼저 뺀 뒤, 남은 수에서 마지막 수를 빼요.',
            '예: <b>9 − 2 − 3</b> → 먼저 9 − 2 = 7, 다음 7 − 3 = <b>4</b>예요.'
          ],
          exampleQ: '7 − 1 − 3은 얼마일까요?',
          exampleSteps: ['먼저 7 − 1 = 6을 계산해요.', '6에서 3을 더 빼면 6 − 3 = 3이에요.'],
          exampleA: '3'
        }
      },
      {
        id: '1-2-u2-l3',
        order: 3,
        title: '10이 되는 더하기를 해 볼까요',
        pages: '교 46~49 · 익 26~29',
        summary: '두 수를 더해 10이 되는 여러 가지 덧셈식을 만들고 짝꿍 수를 익혀요.',
        concept: {
          bullets: [
            '더하여 <b>10이 되는 두 수</b>: 1+9, 2+8, 3+7, 4+6, 5+5 (순서를 바꾸어도 10이에요.)',
            '10칸 틀에서 채워진 칸과 빈칸의 수를 더하면 언제나 <b>10</b>이에요.'
          ],
          exampleQ: '3 + □ = 10에서 □ 안에 알맞은 수는?',
          exampleSteps: ['3과 모아서 10이 되는 짝꿍 수는 7이에요.'],
          exampleA: '7'
        }
      },
      {
        id: '1-2-u2-l4',
        order: 4,
        title: '10에서 빼기를 해 볼까요',
        pages: '교 50~51 · 익 30~31',
        summary: '10을 두 수로 가르기를 이용해 10에서 한 자리 수를 빼는 계산을 해요.',
        concept: {
          bullets: [
            '10을 두 수로 가르면 <b>10에서 빼기</b>를 바로 구할 수 있어요.',
            '예: 10은 4와 6으로 갈라지므로 <b>10 − 4 = 6</b>, <b>10 − 6 = 4</b>예요.'
          ],
          exampleQ: '컵 10개 중 5개를 넘어뜨렸다면 넘어지지 않은 컵은 몇 개일까요?',
          exampleSteps: ['10 − 5 식을 세워요.', '10은 5와 5로 갈라지므로 5개예요.'],
          exampleA: '5개'
        }
      },
      {
        id: '1-2-u2-l5',
        order: 5,
        title: '10을 만들어 더해 볼까요',
        pages: '교 52~55 · 익 32~35',
        summary: '10 + (몇)을 익히고, 세 수 중 합이 10이 되는 두 수를 먼저 묶어 더해요.',
        concept: {
          bullets: [
            '10에 낱개 6을 더하면 <b>10 + 6 = 16</b>이에요.',
            '세 수의 덧셈에서 <b>더하여 10이 되는 두 수</b>를 먼저 묶어 더하면 빠르게 계산할 수 있어요. (예: <b>3 + 7 + 4 = 10 + 4 = 14</b>)'
          ],
          exampleQ: '2 + 4 + 6은 얼마일까요?',
          exampleSteps: ['더하여 10이 되는 4와 6을 먼저 묶어 10을 만들어요.', '2 + 10 = 12예요.'],
          exampleA: '12'
        }
      },
      {
        id: '1-2-u2-l6',
        order: 6,
        title: '덧셈과 뺄셈 문제를 해결해 볼까요',
        pages: '교 56~57 · 익 36',
        summary: '10이 되는 짝꿍과 세 수의 덧셈·뺄셈을 활용해 생활 속 문제를 해결해요.',
        concept: {
          bullets: [
            '세 번에 걸쳐 모이거나 늘어나는 이야기는 <b>세 수의 덧셈</b>, 차례대로 덜어 내는 이야기는 <b>세 수의 뺄셈</b>으로 식을 세워요.',
            '세 수 중에 <b>합이 10이 되는 짝꿍</b>이 보이면 먼저 묶어 10을 만든 뒤 남은 수를 더해요.'
          ],
          exampleQ: '고리를 3개, 7개, 2개 걸었습니다. 모두 몇 개 걸었을까요?',
          exampleSteps: ['3 + 7 + 2에서 3 + 7 = 10을 먼저 만들어요.', '10 + 2 = 12개예요.'],
          exampleA: '12개'
        }
      }
    ]
  });

  const NAMES = ['지아', '수찬', '재이', '세미', '연우', '슬기', '민준', '서연', '하윤', '시율'];
  const ITEMS = [
    { name: '사과', unit: '개', kind: 'apple' },
    { name: '딸기', unit: '개', kind: 'strawberry' },
    { name: '쿠키', unit: '개', kind: 'cookie' },
    { name: '사탕', unit: '개', kind: 'candy' },
    { name: '구슬', unit: '개', kind: 'ball' },
    { name: '별', unit: '개', kind: 'star' },
    { name: '풍선', unit: '개', kind: 'balloon' },
    { name: '당근', unit: '개', kind: 'carrot' }
  ];

  function uniqueChoices(rng, correct, candidates) {
    const set = [String(correct)];
    (candidates || []).forEach(function (c) {
      const s = String(c);
      if (s && set.indexOf(s) === -1 && set.length < 4) set.push(s);
    });
    let fallback = 1;
    while (set.length < 4) {
      const cand = String((Number(correct) || 0) + fallback);
      if (set.indexOf(cand) === -1) set.push(cand);
      fallback++;
    }
    return rng.shuffle(set);
  }

  function pickTripleSumLe9(rng) {
    const sum = rng.int(4, 9);
    const a = rng.int(1, sum - 2);
    const b = rng.int(1, sum - a - 1);
    const c = sum - a - b;
    return [a, b, c, sum];
  }

  function pickTripleSubLe9(rng) {
    const a = rng.int(4, 9);
    const b = rng.int(1, a - 2);
    const c = rng.int(1, a - b - 1);
    return [a, b, c, a - b - c];
  }

  const templates = [
    /* ==================== 1차시: 세 수의 덧셈 (합 9 이하) ==================== */
    {
      id: 'u12_2_c22_l1_lv1_seq',
      lessonIds: ['1-2-u2-l1'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const t = pickTripleSumLe9(rng);
        const a = t[0], b = t[1], c = t[2], ans = t[3];
        const mid = a + b;
        return {
          fp: 'u12_2_c22_l1_seq_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l1',
          sourceTag: '교과서 개념',
          prompt: '앞에서부터 차례대로 세 수의 덧셈을 해 보세요.',
          speechText: a + ' 더하기 ' + b + ' 더하기 ' + c + '은 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' + ' + c + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '앞의 두 수 ' + a + ' + ' + b + '부터 먼저 더해요.',
            a + ' + ' + b + ' = ' + mid + '이에요.',
            mid + ' + ' + c + ' = ' + ans + '이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + mid + ', ' + mid + ' + ' + c + ' = ' + ans + '입니다.',
          parentTip: '앞의 두 수를 먼저 묶어 중간 답(' + mid + ')을 적은 뒤 마지막 수를 더하게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_2_c22_l1_lv1_pic',
      lessonIds: ['1-2-u2-l1'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const t = pickTripleSumLe9(rng);
        const a = t[0], b = t[1], c = t[2], ans = t[3];
        const kinds = rng.sample(['apple', 'strawberry', 'cookie', 'candy', 'star', 'ball'], 3);
        return {
          fp: 'u12_2_c22_l1_pic_' + a + '_' + b + '_' + c + '_' + kinds[0],
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l1',
          sourceTag: '교과서 개념',
          prompt: '세 줄의 그림을 보고 세 수의 덧셈으로 <b>모두 몇 개</b>인지 구해 보세요.',
          speechText: '세 줄에 놓인 물건은 모두 몇 개인가요?',
          visual: {
            type: 'count-objects',
            rows: [
              { kind: kinds[0], count: a },
              { kind: kinds[1], count: b },
              { kind: kinds[2], count: c }
            ],
            perRow: 5,
            size: 'sm'
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            '위에서부터 각 줄의 개수를 세어 식으로 써 보세요: ' + a + ' + ' + b + ' + ' + c,
            a + ' + ' + b + ' = ' + (a + b) + '이에요.',
            (a + b) + ' + ' + c + ' = ' + ans + '개예요!'
          ],
          explanation: a + ' + ' + b + ' + ' + c + ' = ' + ans + '이므로 모두 ' + ans + '개입니다.',
          parentTip: '하나씩 다 세기 전에 각 줄의 수를 적어 세 수의 덧셈식으로 푸는 연습을 해 주세요.'
        };
      }
    },
    {
      id: 'u12_2_c22_l1_lv2_steps',
      lessonIds: ['1-2-u2-l1'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const t = pickTripleSumLe9(rng);
        const a = t[0], b = t[1], c = t[2], ans = t[3];
        const mid = a + b;
        return {
          fp: 'u12_2_c22_l1_st_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l1',
          sourceTag: '수학익힘 유형',
          prompt: '세 수의 덧셈을 두 단계로 나누어 계산했습니다. <b>□</b> 안에 알맞은 수는 얼마인가요?',
          speechText: a + ' 더하기 ' + b + ' 더하기 ' + c + '에서 앞의 두 수를 먼저 더한 값은 얼마인가요?',
          visual: {
            type: 'formula-card',
            html: '<b>' + a + ' + ' + b + ' + ' + c + ' = ' + ans + '</b><br/>' + a + ' + ' + b + ' = <span class="inline-blank"></span> , &nbsp; □ + ' + c + ' = ' + ans
          },
          inputType: 'keypad',
          answer: String(mid),
          answerDisplay: String(mid),
          hints: [
            '첫 번째 식 ' + a + ' + ' + b + '의 값을 구하면 □가 나와요.',
            a + '과 ' + b + '를 더하면 얼마일까요?',
            '□ = ' + mid + '이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + mid + '이고, ' + mid + ' + ' + c + ' = ' + ans + '이므로 □ = ' + mid + '입니다.',
          parentTip: '익힘책 23쪽처럼 세 수의 덧셈을 두 줄의 식(앞 두 수 합 → 나머지 합)으로 나누어 보는 연습입니다.'
        };
      }
    },
    {
      id: 'u12_2_c22_l1_lv2_blank',
      lessonIds: ['1-2-u2-l1'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const t = pickTripleSumLe9(rng);
        const a = t[0], b = t[1], c = t[2], ans = t[3];
        const hideMid = rng.bool();
        const target = hideMid ? b : c;
        const html = hideMid
          ? '<b>' + a + ' + <span class="inline-blank"></span> + ' + c + ' = ' + ans + '</b>'
          : '<b>' + a + ' + ' + b + ' + <span class="inline-blank"></span> = ' + ans + '</b>';
        const knownSum = hideMid ? (a + c) : (a + b);
        return {
          fp: 'u12_2_c22_l1_blk_' + a + '_' + b + '_' + c + '_' + (hideMid ? 'M' : 'R'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l1',
          sourceTag: '수학익힘 유형',
          prompt: '<b>□</b> 안에 알맞은 수를 구해 보세요.',
          speechText: '세 수의 덧셈식에서 네모 안에 알맞은 수는 얼마인가요?',
          visual: { type: 'formula-card', html: html },
          inputType: 'keypad',
          answer: String(target),
          answerDisplay: String(target),
          hints: [
            '먼저 알고 있는 두 수를 더해 보세요.',
            '알고 있는 두 수의 합은 ' + knownSum + '이에요.',
            knownSum + '에 ' + target + '을 더하면 ' + ans + '이 되므로 □ = ' + target + '이에요!'
          ],
          explanation: '알고 있는 두 수의 합이 ' + knownSum + '이고 ' + knownSum + ' + ' + target + ' = ' + ans + '이므로 □ = ' + target + '입니다.',
          parentTip: '세 수의 덧셈에서 알고 있는 두 수를 먼저 모아 보면 빈칸의 수를 쉽게 찾을 수 있어요.'
        };
      }
    },
    {
      id: 'u12_2_c22_l1_lv3_cards_pair',
      lessonIds: ['1-2-u2-l1'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const scenarios = [
          { a: 1, total: 8, cards: [1, 2, 3, 5], ok: '2와 5', wrongs: ['1과 5', '2와 3', '3과 5'] },
          { a: 2, total: 9, cards: [1, 3, 4, 5], ok: '3과 4', wrongs: ['1과 5', '3과 5', '1과 4'] },
          { a: 1, total: 7, cards: [1, 2, 4, 5], ok: '2와 4', wrongs: ['1과 4', '2와 5', '4와 5'] },
          { a: 2, total: 8, cards: [1, 2, 4, 5], ok: '2와 4', wrongs: ['1과 4', '2와 5', '1과 5'] },
          { a: 3, total: 9, cards: [1, 2, 4, 5], ok: '2와 4', wrongs: ['1과 4', '2와 5', '4와 5'] }
        ];
        const sc = rng.pick(scenarios);
        const need = sc.total - sc.a;
        return {
          fp: 'u12_2_c22_l1_cp_' + sc.a + '_' + sc.total + '_' + sc.cards.join(''),
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l1',
          sourceTag: '응용',
          prompt: '수 카드 2장을 골라 덧셈식 <b>' + sc.a + ' + □ + △ = ' + sc.total + '</b>을 완성할 때, 알맞은 두 카드를 고르세요.',
          speechText: sc.a + ' 더하기 네모 더하기 세모는 ' + sc.total + '을 완성하는 두 수 카드를 고르세요.',
          visual: { type: 'digit-cards', cards: sc.cards },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ok, sc.wrongs),
          answer: sc.ok,
          answerDisplay: sc.ok,
          hints: [
            sc.a + '에 두 수를 더해서 ' + sc.total + '이 되어야 해요.',
            '고른 두 수 카드의 합이 ' + need + '이 되어야 해요!',
            '더해서 ' + need + '이 되는 두 카드는 ' + sc.ok + '예요!'
          ],
          explanation: sc.total + ' − ' + sc.a + ' = ' + need + '이므로 합이 ' + need + '이 되는 두 카드는 ' + sc.ok + '입니다.',
          parentTip: '익힘책 23쪽 추론 문제 유형입니다. 먼저 나머지 두 칸의 합(' + need + ')을 구하게 해 주세요.'
        };
      }
    },

    /* ==================== 2차시: 세 수의 뺄셈 (9 이하) ==================== */
    {
      id: 'u12_2_c22_l2_lv1_seq',
      lessonIds: ['1-2-u2-l2'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const t = pickTripleSubLe9(rng);
        const a = t[0], b = t[1], c = t[2], ans = t[3];
        const mid = a - b;
        return {
          fp: 'u12_2_c22_l2_seq_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l2',
          sourceTag: '교과서 개념',
          prompt: '앞에서부터 차례대로 세 수의 뺄셈을 해 보세요.',
          speechText: a + ' 빼기 ' + b + ' 빼기 ' + c + '은 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' − ' + c + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 앞의 두 수 ' + a + ' − ' + b + '를 계산해요.',
            a + ' − ' + b + ' = ' + mid + '이에요.',
            mid + ' − ' + c + ' = ' + ans + '이에요!'
          ],
          explanation: a + ' − ' + b + ' = ' + mid + ', ' + mid + ' − ' + c + ' = ' + ans + '입니다.',
          parentTip: '세 수의 뺄셈은 항상 앞에서부터 차례대로 두 수씩 빼야 합니다.'
        };
      }
    },
    {
      id: 'u12_2_c22_l2_lv1_story_pic',
      lessonIds: ['1-2-u2-l2'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const t = pickTripleSubLe9(rng);
        const a = t[0], b = t[1], c = t[2], ans = t[3];
        const names = rng.sample(NAMES, 2);
        const it = rng.pick(ITEMS);
        return {
          fp: 'u12_2_c22_l2_sp_' + a + '_' + b + '_' + c + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l2',
          sourceTag: '교과서 개념',
          prompt: it.name + ' <b>' + a + it.unit + '</b> 중에서 ' + names[0] + '에게 <b>' + b + it.unit + '</b>, ' + names[1] + '에게 <b>' + c + it.unit + '</b>를 주면 몇 ' + it.unit + '가 남을까요?',
          speechText: it.name + ' ' + a + it.unit + ' 중에서 ' + b + it.unit + '와 ' + c + it.unit + '를 주면 몇 ' + it.unit + '가 남을까요?',
          visual: { type: 'count-objects', kind: it.kind, count: a, crossed: b + c, perRow: 5, size: 'md' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + it.unit,
          answerUnit: it.unit,
          hints: [
            '세 수의 뺄셈식 ' + a + ' − ' + b + ' − ' + c + '를 세워 보세요.',
            '먼저 ' + a + ' − ' + b + ' = ' + (a - b) + '이에요.',
            (a - b) + ' − ' + c + ' = ' + ans + it.unit + '가 남아요!'
          ],
          explanation: a + ' − ' + b + ' − ' + c + ' = ' + ans + '이므로 ' + ans + it.unit + '가 남습니다.',
          parentTip: '익힘책 24쪽 초콜릿/바둑돌 문제처럼 차례대로 덜어 내는 상황을 식으로 써 보게 하세요.'
        };
      }
    },
    {
      id: 'u12_2_c22_l2_lv2_steps',
      lessonIds: ['1-2-u2-l2'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const t = pickTripleSubLe9(rng);
        const a = t[0], b = t[1], c = t[2], ans = t[3];
        const mid = a - b;
        return {
          fp: 'u12_2_c22_l2_st_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l2',
          sourceTag: '수학익힘 유형',
          prompt: '세 수의 뺄셈을 두 단계로 나누어 계산할 때 <b>□</b> 안에 알맞은 수는 얼마인가요?',
          speechText: a + ' 빼기 ' + b + ' 빼기 ' + c + '에서 앞의 두 수를 뺀 값은 얼마인가요?',
          visual: {
            type: 'formula-card',
            html: '<b>' + a + ' − ' + b + ' − ' + c + ' = ' + ans + '</b><br/>' + a + ' − ' + b + ' = <span class="inline-blank"></span> , &nbsp; □ − ' + c + ' = ' + ans
          },
          inputType: 'keypad',
          answer: String(mid),
          answerDisplay: String(mid),
          hints: [
            '첫 번째 식 ' + a + ' − ' + b + '를 계산하면 □가 나와요.',
            a + '에서 ' + b + '를 빼면 ' + mid + '이에요.',
            mid + ' − ' + c + ' = ' + ans + '이 맞는지 확인해 보세요!'
          ],
          explanation: a + ' − ' + b + ' = ' + mid + '이고, ' + mid + ' − ' + c + ' = ' + ans + '입니다.',
          parentTip: '중간 결과를 빈칸에 적어 두며 두 단계로 빼는 연습입니다.'
        };
      }
    },
    {
      id: 'u12_2_c22_l2_lv2_blank',
      lessonIds: ['1-2-u2-l2'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const t = pickTripleSubLe9(rng);
        const a = t[0], b = t[1], c = t[2], ans = t[3];
        const mid = a - b;
        return {
          fp: 'u12_2_c22_l2_blk_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l2',
          sourceTag: '수학익힘 유형',
          prompt: '<b>□</b> 안에 알맞은 수를 구해 보세요.',
          speechText: a + ' 빼기 ' + b + ' 빼기 네모는 ' + ans + '일 때 네모는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' − <span class="inline-blank"></span> = ' + ans + '</b>' },
          inputType: 'keypad',
          answer: String(c),
          answerDisplay: String(c),
          hints: [
            '먼저 앞의 두 수 ' + a + ' − ' + b + '를 계산해요.',
            a + ' − ' + b + ' = ' + mid + '이므로 ' + mid + ' − □ = ' + ans + '이에요.',
            mid + '에서 ' + c + '를 빼면 ' + ans + '이 되므로 □ = ' + c + '이에요!'
          ],
          explanation: a + ' − ' + b + ' = ' + mid + '이고 ' + mid + ' − ' + c + ' = ' + ans + '이므로 □ = ' + c + '입니다.',
          parentTip: '앞의 두 수를 먼저 빼서 간단한 식(' + mid + ' − □ = ' + ans + ')으로 만들면 쉬워요.'
        };
      }
    },
    {
      id: 'u12_2_c22_l2_lv3_cards_sub',
      lessonIds: ['1-2-u2-l2'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const scenarios = [
          { a: 8, res: 1, cards: [1, 2, 4, 5], ok: '5와 2', wrongs: ['4와 2', '5와 1', '4와 1'] },
          { a: 9, res: 2, cards: [1, 2, 3, 5], ok: '5와 2', wrongs: ['5와 1', '3과 2', '3과 1'] },
          { a: 9, res: 1, cards: [1, 2, 3, 5], ok: '5와 3', wrongs: ['5와 2', '5와 1', '3과 2'] },
          { a: 8, res: 2, cards: [1, 2, 3, 4], ok: '4와 2', wrongs: ['4와 1', '3과 2', '4와 3'] },
          { a: 7, res: 1, cards: [1, 2, 4, 5], ok: '4와 2', wrongs: ['5와 2', '4와 1', '5와 4'] }
        ];
        const sc = rng.pick(scenarios);
        const need = sc.a - sc.res;
        return {
          fp: 'u12_2_c22_l2_cs_' + sc.a + '_' + sc.res + '_' + sc.cards.join(''),
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l2',
          sourceTag: '응용',
          prompt: '수 카드 2장을 골라 뺄셈식 <b>' + sc.a + ' − □ − △ = ' + sc.res + '</b>을 완성할 때, 알맞은 두 카드를 고르세요.',
          speechText: sc.a + ' 빼기 네모 빼기 세모는 ' + sc.res + '을 완성하는 두 수 카드를 고르세요.',
          visual: { type: 'digit-cards', cards: sc.cards },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ok, sc.wrongs),
          answer: sc.ok,
          answerDisplay: sc.ok,
          hints: [
            sc.a + '에서 차례대로 두 수를 빼서 ' + sc.res + '이 남아야 해요.',
            '빼는 두 수의 합이 모두 ' + need + '이 되어야 해요!',
            '더해서 ' + need + '이 되는 두 카드는 ' + sc.ok + '예요!'
          ],
          explanation: sc.a + '에서 모두 ' + need + '을 빼야 ' + sc.res + '이 남으므로 합이 ' + need + '인 두 카드는 ' + sc.ok + '입니다.',
          parentTip: '익힘책 25쪽 추론 문제 유형입니다. "모두 얼마를 빼야 하는가"를 먼저 찾게 해 주세요.'
        };
      }
    },

    /* ==================== 3차시: 10이 되는 더하기 ==================== */
    {
      id: 'u12_2_c22_l3_lv1_tenframe',
      lessonIds: ['1-2-u2-l3'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(1, 9);
        const ans = 10 - a;
        const kind = rng.pick(['dot', 'apple', 'star', 'cookie']);
        return {
          fp: 'u12_2_c22_l3_tf_' + a + '_' + kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l3',
          sourceTag: '교과서 개념',
          prompt: '10칸 틀에 ' + a + '개가 채워져 있어요. <b>10</b>이 되려면 몇 개를 더 그려야 할까요?',
          speechText: a + '개에 몇 개를 더하면 10이 되나요?',
          visual: { type: 'ten-frame', filled: a, total: 10, kind: kind },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            '10칸 틀에서 비어 있는 칸이 몇 칸인지 세어 보세요.',
            a + ' + □ = 10이에요.',
            '빈칸이 ' + ans + '칸이므로 ' + ans + '개예요!'
          ],
          explanation: '10칸 틀에 ' + a + '개가 있으므로 ' + ans + '개를 더 채우면 ' + a + ' + ' + ans + ' = 10이 됩니다.',
          parentTip: '10칸 틀의 빈칸을 보며 10의 짝꿍 수(' + a + '과 ' + ans + ')를 직관적으로 익히게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_2_c22_l3_lv1_partwhole',
      lessonIds: ['1-2-u2-l3'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(1, 9);
        const ans = 10 - a;
        const hideLeft = rng.bool();
        return {
          fp: 'u12_2_c22_l3_pw_' + a + '_' + (hideLeft ? 'L' : 'R'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l3',
          sourceTag: '교과서 개념',
          prompt: '두 수를 모아 <b>10</b>이 되도록 <b>?</b>에 알맞은 수를 써넣으세요.',
          speechText: a + '과 모아서 10이 되는 수는 얼마인가요?',
          visual: { type: 'part-whole', whole: 10, a: hideLeft ? null : a, b: hideLeft ? a : null },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '아래 두 수를 모으면 위의 수 10이 되어야 해요.',
            a + '의 10 만들기 짝꿍 수를 떠올려 보세요.',
            a + ' + ' + ans + ' = 10이므로 ? = ' + ans + '이에요!'
          ],
          explanation: a + '과 ' + ans + '을 모으면 10이 됩니다.',
          parentTip: '1과 9, 2와 8, 3과 7, 4와 6, 5와 5를 노래처럼 바로 떠올릴 수 있게 연습해 주세요.'
        };
      }
    },
    {
      id: 'u12_2_c22_l3_lv1_box_add10',
      lessonIds: ['1-2-u2-l3'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a = rng.int(1, 9);
        const ans = 10 - a;
        const hideLeft = rng.bool();
        const html = hideLeft
          ? '<span class="inline-blank"></span> <b>+ ' + a + ' = 10</b>'
          : '<b>' + a + ' +</b> <span class="inline-blank"></span> <b>= 10</b>';
        return {
          fp: 'u12_2_c22_l3_bx_' + a + '_' + (hideLeft ? 'L' : 'R'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l3',
          sourceTag: '교과서 개념',
          prompt: '합이 10이 되도록 <b>□</b> 안에 알맞은 수를 써넣으세요.',
          speechText: hideLeft ? ('네모 더하기 ' + a + '는 10일 때 네모는 얼마인가요?') : (a + ' 더하기 네모는 10일 때 네모는 얼마인가요?'),
          visual: { type: 'formula-card', html: html },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '손가락 10개 중에서 ' + a + '개를 접으면 몇 개가 남는지 세어 보세요.',
            a + '의 10 짝꿍 수는 ' + ans + '이에요.',
            '□ = ' + ans + '이에요!'
          ],
          explanation: a + '과 ' + ans + '을 더하면 10이므로 □ = ' + ans + '입니다.',
          parentTip: '익힘책 27쪽처럼 빈칸이 앞(□+4=10)에 있을 때도 뒤(3+□=10)와 똑같이 10의 짝꿍을 찾습니다.'
        };
      }
    },
    {
      id: 'u12_2_c22_l3_lv2_find_pair',
      lessonIds: ['1-2-u2-l3'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(1, 9);
        const b = 10 - a;
        const correct = a + ' + ' + b;
        const w1 = a + ' + ' + (b > 1 ? b - 1 : b + 1);
        const w2 = (a < 9 ? a + 1 : a - 1) + ' + ' + b;
        const w3 = (a < 8 ? a + 2 : a - 2) + ' + ' + (b > 1 ? b - 1 : b + 2);
        return {
          fp: 'u12_2_c22_l3_fp_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l3',
          sourceTag: '수학익힘 유형',
          prompt: '더하여 <b>10</b>이 되는 덧셈식을 골라 보세요.',
          speechText: '더하여 10이 되는 덧셈식을 골라 보세요.',
          visual: { type: 'formula-card', html: '<b>□ + △ = 10</b>' },
          inputType: 'choice',
          choices: uniqueChoices(rng, correct, [w1, w2, w3]),
          answer: correct,
          answerDisplay: correct,
          hints: [
            '10이 되는 짝꿍(1+9, 2+8, 3+7, 4+6, 5+5)을 떠올려 보세요.',
            '보기 네 식을 하나씩 더해 보세요.',
            correct + ' = 10이에요!'
          ],
          explanation: a + ' + ' + b + ' = 10이므로 알맞은 식은 ' + correct + '입니다.',
          parentTip: '합이 9나 11이 되는 함정 식을 헷갈리지 않고 걸러 내는 연습입니다.'
        };
      }
    },
    {
      id: 'u12_2_c22_l3_lv2_cards_make10',
      lessonIds: ['1-2-u2-l3'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const a = rng.int(1, 4);
        const b = 10 - a;
        const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (x) { return x !== a && x !== b; });
        const d1 = rng.pick(pool);
        const d2Pool = pool.filter(function (x) { return x !== d1 && x + d1 !== 10 && x + a !== 10 && x + b !== 10; });
        const d2 = rng.pick(d2Pool);
        const cards = rng.shuffle([a, b, d1, d2]);
        const ans = a + ' + ' + b + ' = 10';
        return {
          fp: 'u12_2_c22_l3_cm_' + a + '_' + d1 + '_' + d2,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l3',
          sourceTag: '수학익힘 유형',
          prompt: '수 카드 중에서 더하여 <b>10</b>이 되는 두 수를 찾아 바른 덧셈식을 고르세요.',
          speechText: '수 카드 중에서 더하여 10이 되는 두 수의 덧셈식을 골라 보세요.',
          visual: { type: 'digit-cards', cards: cards },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            a + ' + ' + d1 + ' = 10',
            b + ' + ' + d2 + ' = 10',
            d1 + ' + ' + d2 + ' = 10'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '카드 4장 중에서 서로 짝이 되어 10을 만드는 두 수를 찾아보세요.',
            a + '의 짝꿍 ' + b + '가 카드에 들어 있어요!',
            ans + '이 바른 덧셈식이에요!'
          ],
          explanation: '카드 중 ' + a + '과 ' + b + '를 더하면 ' + ans + '이 됩니다.',
          parentTip: '익힘책 29쪽(10이 되는 두 수 묶어 식 쓰기) 활동을 반영한 유형입니다.'
        };
      }
    },
    {
      id: 'u12_2_c22_l3_lv4_diff_split10',
      lessonIds: ['1-2-u2-l3', '1-2-u2-l4'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const pairs = [
          { big: 9, small: 1, diff: 8 },
          { big: 8, small: 2, diff: 6 },
          { big: 7, small: 3, diff: 4 },
          { big: 6, small: 4, diff: 2 }
        ];
        const p = rng.pick(pairs);
        const askBig = rng.bool();
        const ans = askBig ? p.big : p.small;
        return {
          fp: 'u12_2_c22_l3_ds_' + p.diff + '_' + (askBig ? 'B' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l3',
          sourceTag: '★심화',
          prompt: '더해서 <b>10</b>이 되는 두 수의 차가 <b>' + p.diff + '</b>입니다. 두 수 중 <b>' + (askBig ? '더 큰 수' : '더 작은 수') + '</b>는 얼마일까요?',
          speechText: '더해서 10이 되는 두 수의 차가 ' + p.diff + '일 때 ' + (askBig ? '더 큰 수' : '더 작은 수') + '는 얼마인가요?',
          visual: { type: 'part-whole', whole: 10, a: null, b: null },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [askBig ? p.small : p.big, 5, ans === 9 ? 7 : ans + 1]),
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '10이 되는 두 수의 짝(9와 1, 8과 2, 7과 3, 6과 4, 5와 5)을 차례로 떠올려 보세요.',
            p.big + '과 ' + p.small + '의 차가 ' + p.big + ' − ' + p.small + ' = ' + p.diff + '이에요.',
            (askBig ? '더 큰 수' : '더 작은 수') + '는 ' + ans + '이에요!'
          ],
          explanation: p.big + ' + ' + p.small + ' = 10이고 ' + p.big + ' − ' + p.small + ' = ' + p.diff + '이므로 ' + (askBig ? '더 큰 수' : '더 작은 수') + '는 ' + ans + '입니다.',
          parentTip: '10의 가르기 짝을 모두 적어 보며 차를 확인하는 좋은 사고력 문제입니다.'
        };
      }
    },

    /* ==================== 4차시: 10에서 빼기 ==================== */
    {
      id: 'u12_2_c22_l4_lv1_sub10',
      lessonIds: ['1-2-u2-l4'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const b = rng.int(1, 9);
        const ans = 10 - b;
        return {
          fp: 'u12_2_c22_l4_s10_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l4',
          sourceTag: '교과서 개념',
          prompt: '10에서 빼기를 해 보세요.',
          speechText: '10 빼기 ' + b + '는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>10 − ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '10을 ' + b + '과 어떤 수로 가를 수 있는지 떠올려 보세요.',
            b + '과 더해 10이 되는 짝꿍 수는 ' + ans + '이에요.',
            '10 − ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: '10은 ' + b + '과 ' + ans + '으로 갈라지므로 10 − ' + b + ' = ' + ans + '입니다.',
          parentTip: '10에서 빼기는 10의 짝꿍 수를 바로 떠올려 답하는 연습이 핵심입니다.'
        };
      }
    },
    {
      id: 'u12_2_c22_l4_lv1_cross10',
      lessonIds: ['1-2-u2-l4'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const b = rng.int(1, 9);
        const ans = 10 - b;
        const it = rng.pick(ITEMS);
        return {
          fp: 'u12_2_c22_l4_cr_' + b + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l4',
          sourceTag: '교과서 개념',
          prompt: it.name + ' <b>10' + it.unit + '</b>에서 <b>' + b + it.unit + '</b>를 지웠습니다. 남은 ' + it.name + '는 몇 ' + it.unit + '인가요?',
          speechText: it.name + ' 10' + it.unit + '에서 ' + b + it.unit + '를 덜어 내면 몇 ' + it.unit + '가 남나요?',
          visual: { type: 'count-objects', kind: it.kind, count: 10, crossed: b, perRow: 5, size: 'md' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + it.unit,
          answerUnit: it.unit,
          hints: [
            '뺄셈식 10 − ' + b + '를 세워 보세요.',
            '지우지 않고 남은 그림을 세어 보아도 좋아요.',
            '10 − ' + b + ' = ' + ans + it.unit + '예요!'
          ],
          explanation: '10 − ' + b + ' = ' + ans + '이므로 ' + ans + it.unit + '가 남습니다.',
          parentTip: '익힘책 30쪽처럼 10개 그림에 빗금을 그어 뺄셈식을 만드는 활동입니다.'
        };
      }
    },
    {
      id: 'u12_2_c22_l4_lv2_compare10',
      lessonIds: ['1-2-u2-l4'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const b = rng.int(2, 9);
        const ans = 10 - b;
        const pair = rng.sample(['apple', 'strawberry', 'cookie', 'candy', 'star', 'ball'], 2);
        const nMap = { apple: '사과', strawberry: '딸기', cookie: '쿠키', candy: '사탕', star: '별', ball: '구슬' };
        return {
          fp: 'u12_2_c22_l4_cmp_' + b + '_' + pair[0] + '_' + pair[1],
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l4',
          sourceTag: '수학익힘 유형',
          prompt: nMap[pair[0]] + ' <b>10개</b>는 ' + nMap[pair[1]] + ' <b>' + b + '개</b>보다 몇 개 더 많을까요?',
          speechText: nMap[pair[0]] + ' 10개는 ' + nMap[pair[1]] + ' ' + b + '개보다 몇 개 더 많을까요?',
          visual: {
            type: 'count-objects',
            rows: [
              { kind: pair[0], count: 10 },
              { kind: pair[1], count: b }
            ],
            perRow: 10,
            size: 'sm'
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            '몇 개 더 많은지 구할 때는 뺄셈식 10 − ' + b + '를 세워요.',
            '윗줄과 아랫줄을 짝지어 남는 개수를 세어 보아도 좋아요.',
            '10 − ' + b + ' = ' + ans + '개 더 많아요!'
          ],
          explanation: '10 − ' + b + ' = ' + ans + '이므로 ' + ans + '개 더 많습니다.',
          parentTip: '익힘책 31쪽 구슬 비교 문제처럼 차이 구하기에도 10에서 빼기가 쓰임을 알려 주세요.'
        };
      }
    },
    {
      id: 'u12_2_c22_l4_lv2_hidden_hand',
      lessonIds: ['1-2-u2-l4'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const shown = rng.int(1, 9);
        const ans = 10 - shown;
        const askCup = rng.bool();
        const prompt = askCup
          ? '종이컵 <b>10개</b> 중 ' + ko.w(name, '이가/가') + ' <b>' + shown + '개</b>를 넘어뜨렸습니다. 넘어지지 않은 컵은 몇 개일까요?'
          : ko.w(name, '이가/가') + ' 바둑돌 모두 <b>10개</b>를 양손에 나누어 쥐었습니다. 한 손에 <b>' + shown + '개</b>가 있다면 다른 손에는 몇 개가 있을까요?';
        return {
          fp: 'u12_2_c22_l4_hh_' + shown + '_' + (askCup ? 'c' : 'h'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l4',
          sourceTag: '수학익힘 유형',
          prompt: prompt,
          speechText: prompt.replace(/<[^>]+>/g, ''),
          visual: { type: 'formula-card', html: '<b>10 − ' + shown + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            '전체가 10개이므로 10에서 ' + shown + '을 빼면 돼요.',
            '10은 ' + shown + '과 ' + ans + '으로 갈라져요.',
            '정답은 ' + ans + '개예요!'
          ],
          explanation: '10 − ' + shown + ' = ' + ans + '이므로 ' + ans + '개입니다.',
          parentTip: '익힘책 31쪽 양손 바둑돌·종이컵 놀이 문제와 똑같은 생활 속 10 빼기 유형입니다.'
        };
      }
    },
    {
      id: 'u12_2_c22_l4_lv2_box_sub10',
      lessonIds: ['1-2-u2-l4'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const rem = rng.int(1, 9);
        const ans = 10 - rem;
        return {
          fp: 'u12_2_c22_l4_bs_' + rem,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l4',
          sourceTag: '수학익힘 유형',
          prompt: '<b>□</b> 안에 알맞은 수를 구해 보세요.',
          speechText: '10 빼기 네모는 ' + rem + '일 때 네모는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>10 − <span class="inline-blank"></span> = ' + rem + '</b>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '10에서 몇을 빼야 ' + rem + '이 남을까요?',
            '10은 ' + rem + '과 ' + ans + '으로 가를 수 있어요.',
            '□ = ' + ans + '이에요!'
          ],
          explanation: '10 − ' + ans + ' = ' + rem + '이므로 □ = ' + ans + '입니다.',
          parentTip: '10 − □ = ' + rem + '은 10 − ' + rem + ' = □로 바꾸어 생각해도 같아요.'
        };
      }
    },
    {
      id: 'u12_2_c22_l4_lv3_ten_sub_twice',
      lessonIds: ['1-2-u2-l4', '1-2-u2-l2'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const a = rng.int(1, 5);
        const b = rng.int(1, 9 - a);
        const ans = 10 - a - b;
        return {
          fp: 'u12_2_c22_l4_st2_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l4',
          sourceTag: '응용',
          prompt: ko.w(name, '이가/가') + ' 스티커 <b>10장</b> 중에서 어제 <b>' + a + '장</b>, 오늘 <b>' + b + '장</b>을 붙였습니다. 남은 스티커는 몇 장일까요?',
          speechText: '스티커 10장 중에서 어제 ' + a + '장, 오늘 ' + b + '장을 붙이면 몇 장이 남나요?',
          visual: { type: 'ten-frame', filled: a + b, total: 10, kind: 'star' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '장',
          answerUnit: '장',
          hints: [
            '먼저 10에서 어제 붙인 ' + a + '장을 빼면 ' + (10 - a) + '장이 남아요.',
            '또는 어제와 오늘 붙인 ' + a + ' + ' + b + ' = ' + (a + b) + '장을 10에서 빼도 돼요.',
            '남은 스티커는 ' + ans + '장이에요!'
          ],
          explanation: '10 − ' + a + ' − ' + b + ' = ' + ans + '이므로 ' + ans + '장이 남습니다.',
          parentTip: '10에서 두 번 빼거나, 사용한 수를 먼저 더해 10에서 빼는 두 가지 방법을 함께 이야기해 보세요.'
        };
      }
    },

    /* ==================== 5차시: 10을 만들어 더해 볼까요 ==================== */
    {
      id: 'u12_2_c22_l5_lv1_ten_plus',
      lessonIds: ['1-2-u2-l5'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const c = rng.int(1, 9);
        const ans = 10 + c;
        const swap = rng.bool();
        const expr = swap ? (c + ' + 10') : ('10 + ' + c);
        return {
          fp: 'u12_2_c22_l5_tp_' + c + '_' + (swap ? 'S' : 'N'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l5',
          sourceTag: '교과서 개념',
          prompt: '10과 한 자리 수의 덧셈을 해 보세요.',
          speechText: (swap ? (c + ' 더하기 10') : ('10 더하기 ' + c)) + '은 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + expr + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '10개씩 묶음 1개와 낱개 ' + c + '개를 모은 수예요.',
            '10에 ' + c + '를 더하면 ' + ans + '이에요!'
          ],
          explanation: expr + ' = ' + ans + '입니다.',
          parentTip: '익힘책 32쪽처럼 10 + (몇) = 십몇을 바로 답할 수 있어야 세 수 10 만들기가 빨라집니다.'
        };
      }
    },
    {
      id: 'u12_2_c22_l5_lv1_make10_triple',
      lessonIds: ['1-2-u2-l5'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a = rng.int(1, 9);
        const b = 10 - a;
        const c = rng.int(1, 9);
        const ans = 10 + c;
        const mode = rng.int(0, 2);
        const nums = mode === 0 ? [a, b, c] : (mode === 1 ? [a, c, b] : [c, a, b]);
        return {
          fp: 'u12_2_c22_l5_m10_' + nums.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l5',
          sourceTag: '교과서 개념',
          prompt: '더하여 <b>10이 되는 두 수</b>를 먼저 찾아 계산해 보세요.',
          speechText: nums[0] + ' 더하기 ' + nums[1] + ' 더하기 ' + nums[2] + '은 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + nums[0] + ' + ' + nums[1] + ' + ' + nums[2] + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '세 수 중에서 더하여 10이 되는 두 수를 찾아 묶어 보세요.',
            a + ' + ' + b + ' = 10이에요!',
            '10 + ' + c + ' = ' + ans + '이에요!'
          ],
          explanation: a + '과 ' + b + '를 먼저 더하면 10이고, 10 + ' + c + ' = ' + ans + '입니다.',
          parentTip: '익힘책 32~33쪽 핵심 활동입니다. 10이 되는 두 수를 선으로 먼저 묶어 보게 하세요.'
        };
      }
    },
    {
      id: 'u12_2_c22_l5_lv2_which_pair10',
      lessonIds: ['1-2-u2-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(1, 4);
        const b = 10 - a;
        let c = rng.int(2, 8);
        while (c === a || c === b) c = (c % 8) + 1;
        const nums = rng.shuffle([a, b, c]);
        const ans = a + '과 ' + b;
        return {
          fp: 'u12_2_c22_l5_wp_' + nums.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l5',
          sourceTag: '수학익힘 유형',
          prompt: '<b>' + nums[0] + ' + ' + nums[1] + ' + ' + nums[2] + '</b>을 계산할 때 <b>10을 만들기 위해 먼저 묶어야 할 두 수</b>는 무엇인가요?',
          speechText: nums[0] + ' 더하기 ' + nums[1] + ' 더하기 ' + nums[2] + '에서 더하여 10이 되는 두 수는 무엇인가요?',
          visual: { type: 'formula-card', html: '<b>' + nums[0] + ' + ' + nums[1] + ' + ' + nums[2] + '</b>' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            a + '과 ' + c,
            b + '과 ' + c,
            nums[0] + '과 ' + (nums[1] === b && nums[0] === a ? c : nums[1])
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '두 수를 더해서 딱 10이 되는 짝꿍을 찾아보세요.',
            a + ' + ' + b + ' = 10이에요.',
            '먼저 묶어야 할 두 수는 ' + ans + '예요!'
          ],
          explanation: a + ' + ' + b + ' = 10이므로 ' + ans + '를 먼저 묶어 더하면 편리합니다.',
          parentTip: '익힘책 32쪽 3번처럼 10이 되는 두 수를 정확히 골라내는 연습입니다.'
        };
      }
    },
    {
      id: 'u12_2_c22_l5_lv2_blank_make10',
      lessonIds: ['1-2-u2-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(2, 8);
        const b = 10 - a;
        const c = rng.int(2, 9);
        const total = 10 + c;
        return {
          fp: 'u12_2_c22_l5_bm_' + a + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l5',
          sourceTag: '수학익힘 유형',
          prompt: '앞의 두 수의 합이 <b>10</b>이 되도록 <b>□</b> 안에 알맞은 수를 써넣으세요.',
          speechText: a + ' 더하기 네모 더하기 ' + c + '는 ' + total + '일 때 네모는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' + <span class="inline-blank"></span> + ' + c + ' = ' + total + '</b>' },
          inputType: 'keypad',
          answer: String(b),
          answerDisplay: String(b),
          hints: [
            '답이 10 + ' + c + ' = ' + total + '이에요.',
            '따라서 앞의 두 수 ' + a + ' + □가 10이 되어야 해요!',
            a + ' + ' + b + ' = 10이므로 □ = ' + b + '이에요!'
          ],
          explanation: total + '은 10 + ' + c + '이므로 ' + a + ' + □ = 10에서 □ = ' + b + '입니다.',
          parentTip: '익힘책 34쪽 7번(6 + □ + 5 = 15) 유형으로 10의 짝꿍과 십몇의 구조를 함께 익힙니다.'
        };
      }
    },
    {
      id: 'u12_2_c22_l5_lv3_cards_triple10',
      lessonIds: ['1-2-u2-l5'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const a = rng.int(2, 4);
        const b = 10 - a;
        const c = rng.int(2, 7);
        const total = 10 + c;
        const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (x) { return x !== a && x !== b; });
        const d1 = rng.pick(pool);
        const d2 = rng.pick(pool.filter(function (x) { return x !== d1 && x + d1 !== 10; }));
        const cards = rng.shuffle([a, b, d1, d2]);
        const ans = a + '과 ' + b;
        return {
          fp: 'u12_2_c22_l5_ct_' + a + '_' + c + '_' + d1 + '_' + d2,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l5',
          sourceTag: '응용',
          prompt: '수 카드 2장을 골라 <b>□ + △ + ' + c + ' = ' + total + '</b>을 완성할 때, 알맞은 두 카드를 고르세요.',
          speechText: '네모 더하기 세모 더하기 ' + c + '는 ' + total + '을 완성하는 두 카드를 고르세요.',
          visual: { type: 'digit-cards', cards: cards },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [a + '과 ' + d1, b + '과 ' + d2, d1 + '과 ' + d2]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            total + '은 10과 ' + c + '을 더한 수예요.',
            '따라서 □ + △ = 10이 되는 두 카드를 찾으면 돼요!',
            a + ' + ' + b + ' = 10이므로 정답은 ' + ans + '예요!'
          ],
          explanation: '□ + △ = 10이어야 ' + total + '이 되므로 합이 10인 두 카드는 ' + ans + '입니다.',
          parentTip: '익힘책 34쪽 6번(□ + □ + 3 = 13)과 똑같은 10 만들기 추론 문제입니다.'
        };
      }
    },
    {
      id: 'u12_2_c22_l5_lv3_ring_toss',
      lessonIds: ['1-2-u2-l5', '1-2-u2-l6'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const c1 = rng.int(1, 4);
        const c2 = rng.int(5, 7);
        const c3 = rng.int(8, 9);
        const a1 = rng.int(1, 4), a2 = rng.int(2, 4), a3 = rng.int(1, 3);
        const teams = rng.shuffle([
          { name: '1모둠', expr: a1 + ' + ' + (10 - a1) + ' + ' + c1, val: 10 + c1 },
          { name: '2모둠', expr: a2 + ' + ' + c2 + ' + ' + (10 - a2), val: 10 + c2 },
          { name: '3모둠', expr: c3 + ' + ' + a3 + ' + ' + (10 - a3), val: 10 + c3 }
        ]);
        const best = teams.slice().sort(function (x, y) { return y.val - x.val; })[0];
        const html = teams.map(function (t) {
          return '<b>' + t.name + '</b>: ' + t.expr + '개';
        }).join(' &nbsp;|&nbsp; ');
        return {
          fp: 'u12_2_c22_l5_rt_' + c1 + '_' + c2 + '_' + c3,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l5',
          sourceTag: '응용',
          prompt: '세 모둠이 고리 걸기를 했습니다. 고리를 <b>가장 많이</b> 건 모둠은 어디인가요?',
          speechText: '세 모둠 중 고리를 가장 많이 건 모둠은 어디인가요?',
          visual: { type: 'formula-card', html: html },
          inputType: 'choice',
          choices: ['1모둠', '2모둠', '3모둠'],
          answer: best.name,
          answerDisplay: best.name,
          hints: [
            '각 모둠의 식에서 더하여 10이 되는 두 수를 먼저 묶어 보세요.',
            teams.map(function (t) { return t.name + ' ' + t.val + '개'; }).join(', ') + '예요.',
            '가장 많이 건 모둠은 ' + best.name + '이에요!'
          ],
          explanation: teams.map(function (t) { return t.name + '(' + t.val + '개)'; }).join(', ') + '이므로 가장 많이 건 모둠은 ' + best.name + '입니다.',
          parentTip: '익힘책 35쪽 8번 고리 걸기 비교 문제를 바탕으로 만든 응용 문항입니다.'
        };
      }
    },

    /* ==================== 6차시: 덧셈과 뺄셈 문제를 해결해 볼까요 ==================== */
    {
      id: 'u12_2_c22_l6_lv1_word_add3',
      lessonIds: ['1-2-u2-l6'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(1, 9);
        const b = 10 - a;
        const c = rng.int(1, 8);
        const ans = 10 + c;
        const name = rng.pick(NAMES);
        const it = rng.pick(ITEMS);
        return {
          fp: 'u12_2_c22_l6_wa3_' + a + '_' + c + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l6',
          sourceTag: '교과서 개념',
          prompt: ko.w(name, '이가/가') + ' 길을 따라가며 ' + it.name + '를 차례대로 <b>' + a + it.unit + ', ' + c + it.unit + ', ' + b + it.unit + '</b> 모았습니다. 모두 몇 ' + it.unit + '일까요?',
          speechText: name + '가 ' + it.name + '를 ' + a + it.unit + ', ' + c + it.unit + ', ' + b + it.unit + ' 모으면 모두 몇 ' + it.unit + '인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + c + ' + ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + it.unit,
          answerUnit: it.unit,
          hints: [
            '모두 몇 개인지 물었으므로 세 수의 덧셈식을 세워요.',
            '10이 되는 짝꿍 ' + a + '과 ' + b + '를 먼저 더하면 10이에요.',
            '10 + ' + c + ' = ' + ans + it.unit + '예요!'
          ],
          explanation: a + ' + ' + b + ' = 10이고 10 + ' + c + ' = ' + ans + '이므로 모두 ' + ans + it.unit + '입니다.',
          parentTip: '생활 속 세 수의 덧셈에서도 10이 되는 두 수를 먼저 찾는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u12_2_c22_l6_lv1_word_sub3',
      lessonIds: ['1-2-u2-l6'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const t = pickTripleSubLe9(rng);
        const a = t[0], b = t[1], c = t[2], ans = t[3];
        const name = rng.pick(NAMES);
        const it = rng.pick(ITEMS);
        return {
          fp: 'u12_2_c22_l6_ws3_' + a + '_' + b + '_' + c + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l6',
          sourceTag: '교과서 개념',
          prompt: ko.w(name, '이가/가') + ' ' + it.name + ' <b>' + a + it.unit + '</b> 중에서 아침에 <b>' + b + it.unit + '</b>, 점심에 <b>' + c + it.unit + '</b>를 사용했습니다. 남은 것은 몇 ' + it.unit + '일까요?',
          speechText: it.name + ' ' + a + it.unit + ' 중에서 ' + b + it.unit + '와 ' + c + it.unit + '를 사용하면 몇 ' + it.unit + '가 남나요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' − ' + c + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + it.unit,
          answerUnit: it.unit,
          hints: [
            '먼저 아침에 쓰고 남은 개수는 ' + a + ' − ' + b + ' = ' + (a - b) + it.unit + '이에요.',
            '거기서 점심에 쓴 ' + c + it.unit + '를 또 빼요.',
            (a - b) + ' − ' + c + ' = ' + ans + it.unit + '예요!'
          ],
          explanation: a + ' − ' + b + ' − ' + c + ' = ' + ans + '이므로 ' + ans + it.unit + '가 남습니다.',
          parentTip: '차례대로 줄어드는 상황은 세 수의 뺄셈식으로 나타내어 풀게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_2_c22_l6_lv2_practice10',
      lessonIds: ['1-2-u2-l6'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const done = rng.int(2, 8);
        const need = 10 - done;
        const act = rng.pick(['줄넘기', '책 읽기', '칭찬 스티커 모으기', '정리 정돈']);
        return {
          fp: 'u12_2_c22_l6_p10_' + done + '_' + act,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l6',
          sourceTag: '수학익힘 유형',
          prompt: ko.w(name, '은/는') + ' ' + act + '를 모두 <b>10번</b> 실천하려고 합니다. 지금까지 <b>' + done + '번</b> 했다면 몇 번 더 해야 할까요?',
          speechText: act + '를 10번 하려고 합니다. 지금까지 ' + done + '번 했다면 몇 번 더 해야 할까요?',
          visual: { type: 'ten-frame', filled: done, total: 10, kind: 'star' },
          inputType: 'keypad',
          answer: String(need),
          answerDisplay: need + '번',
          answerUnit: '번',
          hints: [
            done + '번 했고 □번 더 하면 10번이 돼요.',
            done + ' + □ = 10 또는 10 − ' + done + '으로 구할 수 있어요.',
            need + '번 더 해야 해요!'
          ],
          explanation: done + ' + ' + need + ' = 10이므로 ' + need + '번 더 해야 합니다.',
          parentTip: '익힘책 36쪽 "□번 했고 □번 더 하면 10번이 돼요" 실천 활동 문제입니다.'
        };
      }
    },
    {
      id: 'u12_2_c22_l6_lv2_compare_triple',
      lessonIds: ['1-2-u2-l6', '1-2-u2-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const a = rng.int(1, 8);
        const c1 = rng.int(1, 9);
        let c2 = rng.int(1, 9);
        while (c2 === c1) c2 = (c2 % 9) + 1;
        const b = rng.int(1, 8);
        const leftExpr = a + ' + ' + (10 - a) + ' + ' + c1;
        const rightExpr = c2 + ' + ' + b + ' + ' + (10 - b);
        const ans = c1 > c2 ? '>' : '<';
        return {
          fp: 'u12_2_c22_l6_cmp_' + a + '_' + c1 + '_' + b + '_' + c2,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l6',
          sourceTag: '수학익힘 유형',
          prompt: '10을 만들어 두 식을 계산한 뒤, ○ 안에 알맞은 기호(&gt;, &lt;)를 고르세요.',
          speechText: leftExpr + '과 ' + rightExpr + ' 중 어느 쪽이 더 큰가요?',
          visual: { type: 'compare-box', left: leftExpr, right: rightExpr },
          inputType: 'compare',
          choices: ['>', '<'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '왼쪽 식은 10 + ' + c1 + ' = ' + (10 + c1) + '이에요.',
            '오른쪽 식은 10 + ' + c2 + ' = ' + (10 + c2) + '이에요.',
            (10 + c1) + ' ' + ans + ' ' + (10 + c2) + '이에요!'
          ],
          explanation: '왼쪽은 ' + (10 + c1) + ', 오른쪽은 ' + (10 + c2) + '이므로 ' + (10 + c1) + ' ' + ans + ' ' + (10 + c2) + '입니다.',
          parentTip: '양쪽 모두 10이 만들어지므로 남은 한 수(' + c1 + '과 ' + c2 + ')만 비교해도 바로 알 수 있어요.'
        };
      }
    },
    {
      id: 'u12_2_c22_l6_lv3_magic10_triple',
      lessonIds: ['1-2-u2-l6', '1-2-u2-l3'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const a = rng.int(1, 4);
        const b = rng.int(1, 8 - a);
        const c = 10 - a - b;
        return {
          fp: 'u12_2_c22_l6_m10t_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l6',
          sourceTag: '응용',
          prompt: '세 수 <b>' + a + '</b>, <b>' + b + '</b>, <b>□</b>를 모두 더하면 <b>10</b>이 됩니다. <b>□</b> 안에 알맞은 수는 얼마일까요?',
          speechText: a + ' 더하기 ' + b + ' 더하기 네모가 10일 때 네모는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' + <span class="inline-blank"></span> = 10</b>' },
          inputType: 'keypad',
          answer: String(c),
          answerDisplay: String(c),
          hints: [
            '먼저 ' + a + ' + ' + b + '를 더해 보세요.',
            a + ' + ' + b + ' = ' + (a + b) + '이에요.',
            (a + b) + '의 10 짝꿍 수는 ' + c + '이므로 □ = ' + c + '이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + (a + b) + '이고 10 − ' + (a + b) + ' = ' + c + '이므로 □ = ' + c + '입니다.',
          parentTip: '두 수의 합을 먼저 구한 뒤 10의 짝꿍 수를 연결해 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_2_c22_l6_lv4_max_triple10',
      lessonIds: ['1-2-u2-l6', '1-2-u2-l5'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const scenarios = [
          { cards: [2, 3, 7, 8], best: 18, pair: '3 + 7', rest: 8, note: '3 + 7 + 8 = 18' },
          { cards: [1, 4, 6, 9], best: 19, pair: '4 + 6', rest: 9, note: '4 + 6 + 9 = 19' },
          { cards: [2, 4, 6, 8], best: 18, pair: '4 + 6', rest: 8, note: '4 + 6 + 8 = 18' },
          { cards: [3, 4, 6, 7], best: 17, pair: '4 + 6', rest: 7, note: '4 + 6 + 7 = 17' },
          { cards: [1, 3, 7, 9], best: 19, pair: '3 + 7', rest: 9, note: '3 + 7 + 9 = 19' }
        ];
        const sc = rng.pick(scenarios);
        return {
          fp: 'u12_2_c22_l6_mt10_' + sc.cards.join(''),
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l6',
          sourceTag: '★심화',
          prompt: '수 카드 4장 중 <b>3장</b>을 골라 세 수의 덧셈을 할 때, 만들 수 있는 <b>가장 큰 합</b>은 얼마일까요?',
          speechText: '수 카드 4장 중 3장을 골라 더할 때 만들 수 있는 가장 큰 합은 얼마인가요?',
          visual: { type: 'digit-cards', cards: rng.shuffle(sc.cards.slice()) },
          inputType: 'keypad',
          answer: String(sc.best),
          answerDisplay: String(sc.best),
          hints: [
            '가장 큰 합을 만들려면 가장 작은 카드 1장을 빼고 큰 카드 3장을 골라요.',
            '고른 3장 중에서 더하여 10이 되는 두 수(' + sc.pair + ')를 먼저 묶어 보세요.',
            '10 + ' + sc.rest + ' = ' + sc.best + '이에요!'
          ],
          explanation: '가장 큰 카드 3장을 골라 10을 만들어 더하면 ' + sc.note + '으로 가장 큰 합은 ' + sc.best + '입니다.',
          parentTip: '익힘책 36쪽 확장 사고력 문제입니다. 가장 작은 수 1장을 제외하고 10을 만들어 더하게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_2_c22_l6_lv4_sub_chain_cards',
      lessonIds: ['1-2-u2-l6', '1-2-u2-l2'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const scenarios = [
          { cards: [1, 2, 3, 9], ans: 6, expr: '9 − 1 − 2 = 6' },
          { cards: [1, 2, 4, 8], ans: 5, expr: '8 − 1 − 2 = 5' },
          { cards: [1, 3, 4, 9], ans: 5, expr: '9 − 1 − 3 = 5' },
          { cards: [2, 3, 4, 9], ans: 4, expr: '9 − 2 − 3 = 4' },
          { cards: [1, 2, 3, 7], ans: 4, expr: '7 − 1 − 2 = 4' }
        ];
        const sc = rng.pick(scenarios);
        return {
          fp: 'u12_2_c22_l6_scc_' + sc.cards.join(''),
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l6',
          sourceTag: '★심화',
          prompt: '수 카드 4장 중 <b>3장</b>을 골라 세 수의 뺄셈식 <b>□ − △ − ○</b>을 만들 때, 계산 결과가 <b>가장 큰 값</b>은 얼마일까요?',
          speechText: '수 카드 4장 중 3장을 골라 세 수의 뺄셈식을 만들 때 가장 큰 값은 얼마인가요?',
          visual: { type: 'digit-cards', cards: rng.shuffle(sc.cards.slice()) },
          inputType: 'keypad',
          answer: String(sc.ans),
          answerDisplay: String(sc.ans),
          hints: [
            '뺄셈 결과가 가장 크려면 맨 앞에는 가장 큰 수, 빼는 자리에는 가장 작은 두 수를 놓아야 해요.',
            sc.expr + '을 계산해 보세요.',
            '가장 큰 값은 ' + sc.ans + '이에요!'
          ],
          explanation: '가장 큰 수에서 가장 작은 두 수를 차례대로 빼면 ' + sc.expr + '으로 가장 큰 값은 ' + sc.ans + '입니다.',
          parentTip: '빼는 수가 작을수록 남는 수가 커진다는 원리를 자연스럽게 깨닫게 해 주세요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('1-2-u2', templates);
})(window);
