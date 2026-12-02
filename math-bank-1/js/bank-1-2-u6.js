/* =========================================================
   js/bank-1-2-u6.js · 1학년 2학기 6단원 [덧셈과 뺄셈(3)] 문제은행
   - 2022 개정 1-2 교육과정 준수 (받아올림·받아내림이 있는 두 자리 수 덧셈과 뺄셈)
   - 6개 전 차시 × 4단계(개념·유형·응용·심화) 완전 커버 · 34종 파라미터 템플릿
   - 선행 금지: 세 자리 수(100 초과), ×, ÷ 기호 절대 금지 (합 100 이하, 차 0 이상)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  MathBank.curriculum.registerUnit({
    id: '1-2-u6',
    semester: '1-2',
    semesterLabel: '1학년 2학기',
    num: 6,
    title: '덧셈과 뺄셈(3)',
    shortTitle: '6. 덧셈과 뺄셈(3)',
    emoji: '✨',
    pages: '2학기 교과서 · 수학익힘 참고',
    theme: { main: '#8B5CF6', dark: '#6D28D9', soft: '#F5F3FF', border: '#C4B5FD', light: '#EDE9FE' },
    summary: '받아올림이 있는 덧셈과 받아내림이 있는 뺄셈을 익히고, □ 구하기와 문장제를 해결해요.',
    forbidden: '세 자리 수 금지; 이 단원은 받아올림·받아내림이 있는 두 자리 수 계산까지(합 100 이하·차 0 이상)',
    ready: true,
    phase: 1,
    unitConcept: {
      title: '덧셈과 뺄셈(3) 핵심 정리',
      points: [
        '<b>받아올림이 있는 덧셈</b>: 일의 자리끼리 더해서 10이 넘으면 <b>10을 십의 자리로 1 받아올려</b> 계산해요.',
        '<b>받아내림이 있는 뺄셈</b>: 일의 자리에서 뺄 수 없으면 <b>십의 자리에서 10을 받아내려</b> 10과 일의 자리를 합친 수에서 빼요.',
        '<b>□가 있는 식과 문장제</b>: 덧셈과 뺄셈의 관계를 이용하면 □에 알맞은 수를 쉽게 구할 수 있어요.'
      ],
      example: {
        q: '38 + 27은 얼마일까요?',
        step: '일의 자리 8 + 7 = 15(10을 십의 자리로 1 올림), 십의 자리 3 + 2 + 1 = 6',
        a: '65'
      }
    },
    lessons: [
      {
        id: '1-2-u6-l1',
        order: 1,
        title: '(두 자리 수)+(한 자리 수) 받아올림',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '일의 자리 합이 10 이상일 때 십의 자리로 1을 받아올려 계산해요.',
        concept: {
          bullets: [
            '38 + 7처럼 일의 자리끼리 더한 값이 10 이상이면 <b>10을 십의 자리로 받아올려요</b>.',
            '10을 만들어 더하기(38 + 2 + 5 = 45) 또는 세로셈으로 자리 맞추어 계산할 수 있어요.'
          ],
          exampleQ: '38 + 7은 얼마일까요?',
          exampleSteps: ['일의 자리: 8 + 7 = 15 (십의 자리로 1 올림, 일의 자리는 5)', '십의 자리: 3 + 1 = 4'],
          exampleA: '45'
        }
      },
      {
        id: '1-2-u6-l2',
        order: 2,
        title: '(두 자리 수)+(두 자리 수) 받아올림',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '일의 자리에서 받아올림이 한 번 있는 두 자리 수의 덧셈을 계산해요.',
        concept: {
          bullets: [
            '세로셈에서 <b>일의 자리는 일의 자리끼리, 십의 자리는 십의 자리끼리</b> 줄을 맞추어 써요.',
            '일의 자리에서 받아올림한 <b>1을 십의 자리에 꼭 함께 더해요</b>.'
          ],
          exampleQ: '26 + 38은 얼마일까요?',
          exampleSteps: ['일의 자리: 6 + 8 = 14 (십의 자리로 1 올림, 일의 자리는 4)', '십의 자리: 2 + 3 + 1 = 6'],
          exampleA: '64'
        }
      },
      {
        id: '1-2-u6-l3',
        order: 3,
        title: '(두 자리 수)−(한 자리 수) 받아내림',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '일의 자리에서 뺄 수 없을 때 십의 자리에서 10을 받아내려 계산해요.',
        concept: {
          bullets: [
            '42 − 7처럼 일의 자리 2에서 7을 뺄 수 없으면 <b>십의 자리에서 10을 받아내려요</b>.',
            '받아내림을 하면 십의 자리 숫자가 <b>1 작아진다</b>는 점을 잊지 마세요.'
          ],
          exampleQ: '42 − 7은 얼마일까요?',
          exampleSteps: ['십의 자리 4에서 10을 받아내리면 십의 자리는 3, 일의 자리는 12가 돼요.', '12 − 7 = 5이므로 35예요.'],
          exampleA: '35'
        }
      },
      {
        id: '1-2-u6-l4',
        order: 4,
        title: '(두 자리 수)−(두 자리 수) 받아내림',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '일의 자리에서 받아내림이 한 번 있는 두 자리 수의 뺄셈을 계산해요.',
        concept: {
          bullets: [
            '십의 자리에서 10을 받아내려 <b>(10 + 일의 자리) − (빼는 수의 일의 자리)</b>를 먼저 계산해요.',
            '십의 자리는 <b>1 줄어든 수에서</b> 빼는 수의 십의 자리를 빼요.'
          ],
          exampleQ: '63 − 28은 얼마일까요?',
          exampleSteps: ['일의 자리: 13 − 8 = 5 (십의 자리 6은 5가 돼요)', '십의 자리: 5 − 2 = 3'],
          exampleA: '35'
        }
      },
      {
        id: '1-2-u6-l5',
        order: 5,
        title: '□가 있는 덧셈식·뺄셈식',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '덧셈과 뺄셈의 관계를 이용하여 □ 안에 알맞은 수를 구해요.',
        concept: {
          bullets: [
            '<b>□ + 18 = 45</b>이면 <b>45 − 18 = □</b>로 구할 수 있어요.',
            '<b>□ − 17 = 26</b>이면 <b>26 + 17 = □</b>로, <b>52 − □ = 19</b>이면 <b>52 − 19 = □</b>로 구해요.'
          ],
          exampleQ: '□ + 27 = 54에서 □는 얼마일까요?',
          exampleSteps: ['덧셈과 뺄셈의 관계로 바꾸면 54 − 27 = □예요.', '54 − 27 = 27이므로 □ = 27이에요.'],
          exampleA: '27'
        }
      },
      {
        id: '1-2-u6-l6',
        order: 6,
        title: '덧셈과 뺄셈 문제를 해결해 볼까요',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '생활 속 이야기를 덧셈식과 뺄셈식으로 세워 차근차근 해결해요.',
        concept: {
          bullets: [
            '‘모두 몇 개인가요?’, ‘더 많아졌어요’는 <b>덧셈</b>, ‘남은 것은 몇 개인가요?’, ‘몇 개 더 많나요?’는 <b>뺄셈</b>으로 풀어요.',
            '두 단계 문제는 <b>먼저 구해야 할 것</b>을 구한 뒤, 이어서 다음 계산을 해요.'
          ],
          exampleQ: '사탕 35개에서 동생에게 8개를 주고, 친구에게 14개를 더 받았습니다. 사탕은 몇 개일까요?',
          exampleSteps: ['먼저 35 − 8 = 27(개)', '이어서 27 + 14 = 41(개)'],
          exampleA: '41'
        }
      }
    ]
  });

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린', '시율'];
  const ITEMS = [
    { name: '사과', unit: '개' },
    { name: '구슬', unit: '개' },
    { name: '스티커', unit: '장' },
    { name: '색종이', unit: '장' },
    { name: '연필', unit: '자루' },
    { name: '사탕', unit: '개' },
    { name: '책', unit: '권' },
    { name: '카드', unit: '장' }
  ];

  function uniqueChoices(rng, correct, candidates) {
    const set = [String(correct)];
    candidates.forEach(function (c) {
      const s = String(c);
      if (s && set.indexOf(s) === -1 && set.length < 4) set.push(s);
    });
    let offset = 1;
    while (set.length < 4) {
      const cand = Number(correct) + offset;
      if (cand >= 0 && cand <= 99 && set.indexOf(String(cand)) === -1) set.push(String(cand));
      offset = offset > 0 ? -offset : -offset + 1;
    }
    return rng.shuffle(set);
  }

  const templates = [
    /* ======================== L1: (두 자리)+(한 자리) 받아올림 ======================== */
    {
      id: 'u12_6_lv1_add21_vcalc',
      lessonIds: ['1-2-u6-l1'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a1 = rng.int(2, 9);
        const b = rng.int(10 - a1, 9);
        const a10 = rng.int(1, 8);
        const a = a10 * 10 + a1;
        const ans = a + b;
        return {
          fp: 'u12_6_a21v_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l1',
          sourceTag: '교과서 개념',
          prompt: '받아올림에 주의하여 덧셈을 계산해 보세요.',
          speechText: a + ' 더하기 ' + b + '는 얼마인가요?',
          visual: { type: 'vertical-calc', op: '+', a: a, b: b },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리부터 더해요: ' + a1 + ' + ' + b + ' = ' + (a1 + b),
            '일의 자리가 10을 넘었으니 10을 십의 자리로 1 받아올려요.',
            '십의 자리는 ' + a10 + ' + 1 = ' + (a10 + 1) + '이므로 ' + ans + '이에요!'
          ],
          explanation: '일의 자리 ' + a1 + ' + ' + b + ' = ' + (a1 + b) + '에서 10을 십의 자리로 받아올리면 ' + a + ' + ' + b + ' = ' + ans + '입니다.',
          parentTip: '일의 자리 합이 10 이상이면 십의 자리 위에 작은 1을 적는 연습을 해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_lv1_add21_tensones',
      lessonIds: ['1-2-u6-l1'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const a1 = rng.int(3, 9);
        const b = rng.int(10 - a1, 9);
        const a10 = rng.int(1, 7);
        const a = a10 * 10 + a1;
        const ans = a + b;
        return {
          fp: 'u12_6_a21to_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l1',
          sourceTag: '교과서 개념',
          prompt: '모형이 나타내는 수에 <b>' + b + '</b>' + ko.j(b, '을/를') + ' 더하면 얼마인가요?',
          speechText: '모형이 나타내는 수 ' + a + '에 ' + b + '를 더하면 얼마인가요?',
          visual: { type: 'tens-ones', tens: a10, ones: a1 },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '10개씩 묶음 ' + a10 + '개와 낱개 ' + a1 + '개는 ' + a + '이에요.',
            '낱개 ' + a1 + '개와 ' + b + '개를 합치면 ' + (a1 + b) + '개가 되어 10개씩 묶음 1개가 더 생겨요.',
            a + ' + ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: '모형은 ' + a + '을 나타냅니다. 낱개 ' + a1 + '과 ' + b + '를 더하면 ' + (a1 + b) + '이므로 10이 하나 늘어나 ' + ans + '이 됩니다.',
          parentTip: '낱개가 10개가 되면 10개씩 묶음 막대 1개로 바뀐다는 것을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u12_6_lv1_add21_make10',
      lessonIds: ['1-2-u6-l1'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a1 = rng.int(4, 9);
        const need = 10 - a1;
        const b = rng.int(need + 1, 9);
        const rest = b - need;
        const a10 = rng.int(1, 7);
        const a = a10 * 10 + a1;
        const ans = a + b;
        const html = '<b>' + a + ' + ' + b + '</b><br>'
          + '→ ' + a + ' + <span class="inline-blank"></span> + ' + rest + ' = <b>' + ans + '</b>';
        return {
          fp: 'u12_6_a21m10_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l1',
          sourceTag: '교과서 개념',
          prompt: '10을 만들어 더하려고 합니다. 빈칸에 알맞은 수를 구해 보세요.',
          speechText: a + ' 더하기 ' + b + '를 계산할 때, ' + a + '에 얼마를 먼저 더하면 몇십이 될까요?',
          visual: { type: 'formula-card', html: html },
          inputType: 'keypad',
          answer: String(need),
          answerDisplay: String(need),
          hints: [
            a + '이 몇십(' + ((a10 + 1) * 10) + ')이 되려면 일의 자리 ' + a1 + '에 얼마를 더해야 할까요?',
            b + '을 빈칸의 수와 ' + rest + '으로 가르기 했어요.',
            a1 + ' + ' + need + ' = 10이므로 빈칸에는 ' + need + '이 들어가요!'
          ],
          explanation: a + '을 ' + ((a10 + 1) * 10) + '으로 만들려면 ' + need + '이 필요하므로 ' + b + '을 ' + need + '과 ' + rest + '으로 갈라 더합니다.',
          parentTip: '10의 짝꿍 수(' + a1 + '과 ' + need + ')를 이용하면 암산이 훨씬 쉬워져요.'
        };
      }
    },
    {
      id: 'u12_6_lv2_add21_horiz',
      lessonIds: ['1-2-u6-l1'],
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a1 = rng.int(2, 9);
        const b = rng.int(10 - a1, 9);
        const a10 = rng.int(2, 8);
        const a = a10 * 10 + a1;
        const ans = a + b;
        const choices = uniqueChoices(rng, ans, [ans - 10, ans + 1, ans - 1, (a10 * 10) + ((a1 + b) % 10)]);
        return {
          fp: 'u12_6_a21h_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l1',
          sourceTag: '수학익힘 유형',
          prompt: '다음 덧셈식의 계산 결과로 알맞은 것을 고르세요.',
          speechText: a + ' 더하기 ' + b + '는 얼마인지 고르세요.',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리 ' + a1 + '과 ' + b + '을 먼저 더해 보세요.',
            a1 + ' + ' + b + ' = ' + (a1 + b) + '이므로 십의 자리가 1 커져요.',
            a + ' + ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: '일의 자리 ' + a1 + ' + ' + b + ' = ' + (a1 + b) + '에서 10을 받아올려 십의 자리가 ' + (a10 + 1) + '이 되므로 ' + ans + '입니다.',
          parentTip: '받아올림을 빠뜨려 ' + ((a10 * 10) + ((a1 + b) % 10)) + '으로 쓰지 않도록 주의해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_lv2_add21_compare',
      lessonIds: ['1-2-u6-l1'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a1 = rng.int(3, 9);
        const b = rng.int(10 - a1, 9);
        const a10 = rng.int(2, 7);
        const a = a10 * 10 + a1;
        const sum = a + b;
        const diff = rng.pick([-3, -2, -1, 1, 2, 3]);
        const right = sum + diff;
        const ans = sum > right ? '>' : '<';
        return {
          fp: 'u12_6_a21cmp_' + a + '_' + b + '_' + right,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l1',
          sourceTag: '수학익힘 유형',
          prompt: '크기를 비교하여 알맞은 기호를 고르세요.',
          speechText: a + ' 더하기 ' + b + '와 ' + right + '의 크기를 비교하세요.',
          visual: { type: 'compare-box', left: a + ' + ' + b, right: String(right) },
          inputType: 'compare',
          choices: ['>', '<'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '먼저 왼쪽 식 ' + a + ' + ' + b + '을 계산해요.',
            a + ' + ' + b + ' = ' + sum + '이에요.',
            sum + '과 ' + right + '을 비교하면 ' + sum + ' ' + ans + ' ' + right + '이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + sum + '이므로 ' + sum + ' ' + ans + ' ' + right + '입니다.',
          parentTip: '왼쪽 식의 계산 결과를 식 아래에 작게 적은 뒤 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_lv3_add21_max_sum',
      lessonIds: ['1-2-u6-l1'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const a1 = rng.int(4, 8);
        const a10 = rng.int(2, 7);
        const a = a10 * 10 + a1;
        const c1 = rng.int(10 - a1, 7);
        const c2 = rng.int(c1 + 1, 9);
        const cards = rng.shuffle([c1, c2]);
        const big = Math.max(c1, c2);
        const ans = a + big;
        return {
          fp: 'u12_6_a21lv3_' + a + '_' + c1 + '_' + c2,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l1',
          sourceTag: '응용',
          prompt: name + ko.j(name, '은/는') + ' <b>' + a + '</b>에 수 카드 한 장을 골라 더하려고 합니다. 만들 수 있는 <b>가장 큰 합</b>은 얼마인가요?',
          speechText: a + '에 수 카드 ' + cards[0] + '과 ' + cards[1] + ' 중 하나를 더할 때 가장 큰 합은 얼마인가요?',
          visual: { type: 'digit-cards', cards: cards },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '가장 큰 합을 만들려면 더하는 수 카드가 가장 커야 해요.',
            cards[0] + '과 ' + cards[1] + ' 중에서 더 큰 수는 ' + big + '이에요.',
            a + ' + ' + big + ' = ' + ans + '이에요!'
          ],
          explanation: '더 큰 수 카드인 ' + big + '을 골라 더하면 ' + a + ' + ' + big + ' = ' + ans + '으로 가장 큽니다.',
          parentTip: '조건(가장 큰 합)을 읽고 두 카드 중 어떤 카드를 골라야 하는지 먼저 말로 설명하게 해 주세요.'
        };
      }
    },

    /* ======================== L2: (두 자리)+(두 자리) 받아올림 1번 ======================== */
    {
      id: 'u12_6_lv1_add22_vcalc',
      lessonIds: ['1-2-u6-l2'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a1 = rng.int(3, 9);
        const b1 = rng.int(10 - a1, 9);
        const a10 = rng.int(1, 6);
        const b10 = rng.int(1, 8 - a10);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a + b;
        return {
          fp: 'u12_6_a22v_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l2',
          sourceTag: '교과서 개념',
          prompt: '받아올림에 주의하여 세로셈을 계산해 보세요.',
          speechText: a + ' 더하기 ' + b + '는 얼마인가요?',
          visual: { type: 'vertical-calc', op: '+', a: a, b: b },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리: ' + a1 + ' + ' + b1 + ' = ' + (a1 + b1) + ' (십의 자리로 1 올림)',
            '십의 자리: ' + a10 + ' + ' + b10 + ' + 1 = ' + (a10 + b10 + 1),
            a + ' + ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: '일의 자리 ' + a1 + ' + ' + b1 + ' = ' + (a1 + b1) + '(1 올림), 십의 자리 ' + a10 + ' + ' + b10 + ' + 1 = ' + (a10 + b10 + 1) + '이므로 ' + ans + '입니다.',
          parentTip: '십의 자리를 더할 때 받아올림한 1을 꼭 함께 더하도록 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_lv1_add22_horiz',
      lessonIds: ['1-2-u6-l2'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a1 = rng.int(2, 9);
        const b1 = rng.int(10 - a1, 9);
        const a10 = rng.int(1, 6);
        const b10 = rng.int(1, 8 - a10);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a + b;
        return {
          fp: 'u12_6_a22h_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l2',
          sourceTag: '교과서 개념',
          prompt: '두 수의 합을 구해 보세요.',
          speechText: a + ' 더하기 ' + b + '는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리끼리 더하면 ' + a1 + ' + ' + b1 + ' = ' + (a1 + b1) + '이에요.',
            '십의 자리끼리 더하면 ' + (a10 * 10) + ' + ' + (b10 * 10) + ' = ' + ((a10 + b10) * 10) + '이에요.',
            ((a10 + b10) * 10) + ' + ' + (a1 + b1) + ' = ' + ans + '이에요!'
          ],
          explanation: (a10 * 10) + ' + ' + (b10 * 10) + ' = ' + ((a10 + b10) * 10) + '이고, ' + a1 + ' + ' + b1 + ' = ' + (a1 + b1) + '이므로 모두 ' + ans + '입니다.',
          parentTip: '몇십끼리, 낱개끼리 따로 더한 뒤 합치는 가로셈 방법도 함께 익혀 보세요.'
        };
      }
    },
    {
      id: 'u12_6_lv1_add22_partwhole',
      lessonIds: ['1-2-u6-l2'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const a1 = rng.int(4, 9);
        const b1 = rng.int(10 - a1, 9);
        const a10 = rng.int(1, 5);
        const b10 = rng.int(1, 8 - a10);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a + b;
        return {
          fp: 'u12_6_a22pw_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l2',
          sourceTag: '교과서 개념',
          prompt: '모으기 그림을 보고 빈칸에 알맞은 수를 구해 보세요.',
          speechText: a + '과 ' + b + '을 모으면 얼마인가요?',
          visual: { type: 'part-whole', whole: null, a: a, b: b },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            a + '과 ' + b + '을 모으기는 덧셈 ' + a + ' + ' + b + '과 같아요.',
            '일의 자리 ' + a1 + ' + ' + b1 + ' = ' + (a1 + b1) + '에서 10을 받아올려요.',
            a + ' + ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: a + '과 ' + b + '을 모으면 ' + a + ' + ' + b + ' = ' + ans + '입니다.',
          parentTip: '모으기 그림에서 위쪽 큰 동그라미는 두 수를 합한 전체라는 점을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_lv2_add22_find_carry',
      lessonIds: ['1-2-u6-l2'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        // 받아올림이 있는 식 1개 + 없는 식 2개 또는 3개 중 고르기
        const a1 = rng.int(4, 9);
        const b1 = rng.int(10 - a1, 9);
        const a10 = rng.int(1, 5);
        const b10 = rng.int(1, 8 - a10);
        const carryExpr = (a10 * 10 + a1) + ' + ' + (b10 * 10 + b1);

        const noCarry = [];
        for (let k = 0; k < 3; k++) {
          const x1 = rng.int(1, 4);
          const y1 = rng.int(1, 9 - x1);
          const x10 = rng.int(1, 5);
          const y10 = rng.int(1, 9 - x10);
          const expr = (x10 * 10 + x1) + ' + ' + (y10 * 10 + y1);
          if (noCarry.indexOf(expr) === -1) noCarry.push(expr);
        }
        const choices = rng.shuffle([carryExpr].concat(noCarry.slice(0, 3)));
        return {
          fp: 'u12_6_a22fc_' + carryExpr + '_' + noCarry[0],
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l2',
          sourceTag: '수학익힘 유형',
          prompt: '<b>받아올림이 있는</b> 덧셈식을 찾으세요.',
          speechText: '다음 중에서 받아올림이 있는 덧셈식을 찾으세요.',
          inputType: 'choice',
          choices: choices,
          answer: carryExpr,
          answerDisplay: carryExpr,
          hints: [
            '일의 자리 숫자끼리 더해서 10 이상이 되는 식을 찾아요.',
            '각 식의 일의 자리만 먼저 더해 보세요.',
            carryExpr + '은 일의 자리 합이 ' + (a1 + b1) + '이므로 받아올림이 있어요!'
          ],
          explanation: carryExpr + '은 일의 자리 ' + a1 + ' + ' + b1 + ' = ' + (a1 + b1) + '으로 10 이상이므로 받아올림이 있습니다.',
          parentTip: '직접 다 계산하지 않고도 일의 자리 합만 보면 받아올림 여부를 알 수 있어요.'
        };
      }
    },
    {
      id: 'u12_6_lv2_add22_compare',
      lessonIds: ['1-2-u6-l2'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const a1 = rng.int(4, 9);
        const b1 = rng.int(10 - a1, 9);
        const a10 = rng.int(1, 5);
        const b10 = rng.int(1, 8 - a10);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const sumL = a + b;

        const c1 = rng.int(3, 8);
        const d1 = rng.int(10 - c1, 9);
        const c10 = rng.int(1, 5);
        const d10 = rng.int(1, 8 - c10);
        let c = c10 * 10 + c1;
        let d = d10 * 10 + d1;
        if (c + d === sumL) {
          c += 1;
        }
        const sumR = c + d;
        const ans = sumL > sumR ? '>' : '<';
        return {
          fp: 'u12_6_a22cmp_' + a + '_' + b + '_' + c + '_' + d,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l2',
          sourceTag: '수학익힘 유형',
          prompt: '두 식의 크기를 비교하여 알맞은 기호를 고르세요.',
          speechText: a + ' 더하기 ' + b + '과 ' + c + ' 더하기 ' + d + '의 크기를 비교하세요.',
          visual: { type: 'compare-box', left: a + ' + ' + b, right: c + ' + ' + d },
          inputType: 'compare',
          choices: ['>', '<'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '양쪽 식을 각각 먼저 계산해 보세요.',
            '왼쪽: ' + a + ' + ' + b + ' = ' + sumL + ', 오른쪽: ' + c + ' + ' + d + ' = ' + sumR,
            sumL + ' ' + ans + ' ' + sumR + '이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + sumL + ', ' + c + ' + ' + d + ' = ' + sumR + '이므로 ' + ans + '입니다.',
          parentTip: '양쪽 식 아래에 각각의 합을 적어 놓고 비교하면 실수가 줄어듭니다.'
        };
      }
    },
    {
      id: 'u12_6_lv3_add22_digit_puzzle',
      lessonIds: ['1-2-u6-l2'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const a1 = rng.int(4, 8);
        const b1 = rng.int(10 - a1, 9);
        const a10 = rng.int(2, 5);
        const b10 = rng.int(1, 8 - a10);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const sum = a + b;
        const html = '<b>' + a10 + '□ + ' + b + ' = ' + sum + '</b>';
        return {
          fp: 'u12_6_a22pz_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l2',
          sourceTag: '응용',
          prompt: '다음 식이 맞도록 <b>□</b> 안에 들어갈 한 자리 숫자를 구해 보세요.',
          speechText: a10 + '십 네모 더하기 ' + b + '은 ' + sum + '일 때 네모 안에 들어갈 숫자는 얼마인가요?',
          visual: { type: 'formula-card', html: html },
          inputType: 'keypad',
          answer: String(a1),
          answerDisplay: String(a1),
          hints: [
            '일의 자리 숫자끼리 더해서 끝자리가 ' + (sum % 10) + '이 되어야 해요.',
            '십의 자리가 ' + a10 + ' + ' + b10 + ' = ' + (a10 + b10) + '인데 답의 십의 자리가 ' + Math.floor(sum / 10) + '이므로 받아올림이 있었어요!',
            '□ + ' + b1 + ' = ' + (10 + (sum % 10)) + '이므로 □ = ' + a1 + '이에요!'
          ],
          explanation: '십의 자리가 ' + a10 + ' + ' + b10 + ' + 1 = ' + Math.floor(sum / 10) + '이므로 일의 자리에서 받아올림이 있습니다. □ + ' + b1 + ' = ' + (a1 + b1) + '이므로 □ = ' + a1 + '입니다.',
          parentTip: '십의 자리 숫자가 1 커졌으므로 일의 자리에서 받아올림이 생겼다는 추론을 함께 해 보세요.'
        };
      }
    },

    /* ======================== L3: (두 자리)−(한 자리) 받아내림 ======================== */
    {
      id: 'u12_6_lv1_sub21_vcalc',
      lessonIds: ['1-2-u6-l3'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a1 = rng.int(0, 8);
        const b = rng.int(a1 + 1, 9);
        const a10 = rng.int(2, 9);
        const a = a10 * 10 + a1;
        const ans = a - b;
        return {
          fp: 'u12_6_s21v_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l3',
          sourceTag: '교과서 개념',
          prompt: '받아내림에 주의하여 뺄셈을 계산해 보세요.',
          speechText: a + ' 빼기 ' + b + '는 얼마인가요?',
          visual: { type: 'vertical-calc', op: '−', a: a, b: b },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리 ' + a1 + '에서 ' + b + '을 뺄 수 없어요. 십의 자리에서 10을 받아내려요!',
            '10과 ' + a1 + '을 모은 ' + (10 + a1) + '에서 ' + b + '을 빼면 ' + (10 + a1 - b) + '이에요.',
            '십의 자리는 ' + (a10 - 1) + '이 되므로 ' + ans + '이에요!'
          ],
          explanation: '십의 자리에서 10을 받아내리면 일의 자리는 ' + (10 + a1) + ' − ' + b + ' = ' + (10 + a1 - b) + ', 십의 자리는 ' + (a10 - 1) + '이므로 ' + ans + '입니다.',
          parentTip: '십의 자리 숫자 위에 1 작아진 수(' + (a10 - 1) + ')를 적어 두고 빼는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u12_6_lv1_sub21_tensones',
      lessonIds: ['1-2-u6-l3'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const a1 = rng.int(1, 7);
        const b = rng.int(a1 + 1, 9);
        const a10 = rng.int(2, 8);
        const a = a10 * 10 + a1;
        const ans = a - b;
        return {
          fp: 'u12_6_s21to_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l3',
          sourceTag: '교과서 개념',
          prompt: '모형이 나타내는 수에서 <b>' + b + '</b>' + ko.j(b, '을/를') + ' 빼면 얼마인가요?',
          speechText: '모형이 나타내는 수 ' + a + '에서 ' + b + '를 빼면 얼마인가요?',
          visual: { type: 'tens-ones', tens: a10, ones: a1 },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '10개씩 묶음 ' + a10 + '개와 낱개 ' + a1 + '개는 ' + a + '이에요.',
            '낱개 ' + a1 + '개에서 ' + b + '개를 뺄 수 없으니 10개씩 묶음 1개를 낱개 10개로 풀어요.',
            '낱개 ' + (10 + a1) + '개에서 ' + b + '개를 빼면 ' + (10 + a1 - b) + '개, 묶음은 ' + (a10 - 1) + '개이므로 ' + ans + '이에요!'
          ],
          explanation: '모형은 ' + a + '입니다. 10개씩 묶음 1개를 낱개 10개로 바꾸어 빼면 ' + a + ' − ' + b + ' = ' + ans + '이 됩니다.',
          parentTip: '10개씩 묶음 1개를 낱개 10개로 바꾸는 과정이 바로 받아내림임을 모형으로 이해시켜 주세요.'
        };
      }
    },
    {
      id: 'u12_6_lv1_sub21_split10',
      lessonIds: ['1-2-u6-l3'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a1 = rng.int(1, 7);
        const b = rng.int(a1 + 1, 9);
        const a10 = rng.int(2, 8);
        const a = a10 * 10 + a1;
        const ans = a - b;
        const tenMinusB = 10 - b;
        const html = '<b>' + a + ' − ' + b + '</b><br>'
          + '→ ' + ((a10 - 1) * 10 + a1) + ' + (10 − ' + b + ') = ' + ((a10 - 1) * 10 + a1) + ' + <span class="inline-blank"></span> = <b>' + ans + '</b>';
        return {
          fp: 'u12_6_s21sp_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l3',
          sourceTag: '교과서 개념',
          prompt: '10을 빌려 뺄셈을 하려고 합니다. 빈칸에 알맞은 수를 구해 보세요.',
          speechText: '10 빼기 ' + b + '은 얼마인가요?',
          visual: { type: 'formula-card', html: html },
          inputType: 'keypad',
          answer: String(tenMinusB),
          answerDisplay: String(tenMinusB),
          hints: [
            a + '에서 10을 따로 떼어 내어 먼저 ' + b + '을 빼는 방법이에요.',
            '10 − ' + b + '을 계산하면 빈칸에 들어갈 수를 알 수 있어요.',
            '10 − ' + b + ' = ' + tenMinusB + '이에요!'
          ],
          explanation: '10에서 ' + b + '을 먼저 빼면 ' + tenMinusB + '이고, 남은 ' + ((a10 - 1) * 10 + a1) + '과 더하면 ' + ans + '이 됩니다.',
          parentTip: '10에서 빼고 남은 수를 더하는 방법은 받아내림 암산의 핵심입니다.'
        };
      }
    },
    {
      id: 'u12_6_lv2_sub21_horiz',
      lessonIds: ['1-2-u6-l3'],
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a1 = rng.int(0, 8);
        const b = rng.int(a1 + 1, 9);
        const a10 = rng.int(2, 9);
        const a = a10 * 10 + a1;
        const ans = a - b;
        const choices = uniqueChoices(rng, ans, [ans + 10, ans + 1, ans - 1, a10 * 10 + (b - a1)]);
        return {
          fp: 'u12_6_s21h_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l3',
          sourceTag: '수학익힘 유형',
          prompt: '다음 뺄셈식의 계산 결과로 알맞은 것을 고르세요.',
          speechText: a + ' 빼기 ' + b + '는 얼마인지 고르세요.',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리 ' + a1 + '에서 ' + b + '을 뺄 수 없으니 십의 자리에서 10을 받아내려요.',
            (10 + a1) + ' − ' + b + ' = ' + (10 + a1 - b) + '이고, 십의 자리는 ' + (a10 - 1) + '이에요.',
            a + ' − ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: a + ' − ' + b + ' = ' + ans + '입니다.',
          parentTip: '큰 수에서 작은 수를 거꾸로 빼서(' + b + ' − ' + a1 + ') 틀리지 않도록 꼭 받아내림을 확인하세요.'
        };
      }
    },
    {
      id: 'u12_6_lv2_sub21_compare',
      lessonIds: ['1-2-u6-l3'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a1 = rng.int(0, 7);
        const b = rng.int(a1 + 1, 9);
        const a10 = rng.int(2, 9);
        const a = a10 * 10 + a1;
        const diffVal = a - b;
        const offset = rng.pick([-4, -2, -1, 1, 2, 4]);
        const right = diffVal + offset;
        const ans = diffVal > right ? '>' : '<';
        return {
          fp: 'u12_6_s21cmp_' + a + '_' + b + '_' + right,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l3',
          sourceTag: '수학익힘 유형',
          prompt: '크기를 비교하여 알맞은 기호를 고르세요.',
          speechText: a + ' 빼기 ' + b + '와 ' + right + '의 크기를 비교하세요.',
          visual: { type: 'compare-box', left: a + ' − ' + b, right: String(right) },
          inputType: 'compare',
          choices: ['>', '<'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '먼저 왼쪽 식 ' + a + ' − ' + b + '을 계산해 보세요.',
            a + ' − ' + b + ' = ' + diffVal + '이에요.',
            diffVal + ' ' + ans + ' ' + right + '이에요!'
          ],
          explanation: a + ' − ' + b + ' = ' + diffVal + '이므로 ' + diffVal + ' ' + ans + ' ' + right + '입니다.',
          parentTip: '식과 수를 비교할 때는 먼저 식을 계산해 수를 구한 뒤 비교해요.'
        };
      }
    },
    {
      id: 'u12_6_lv3_sub21_step_diff',
      lessonIds: ['1-2-u6-l3'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const a1 = rng.int(1, 6);
        const b = rng.int(a1 + 1, 8);
        const a10 = rng.int(3, 8);
        const a = a10 * 10 + a1;
        const c = rng.int(2, 9);
        const mid = a - b;
        const ans = mid - c;
        return {
          fp: 'u12_6_s21lv3_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l3',
          sourceTag: '응용',
          prompt: '<b>' + a + '</b>에서 <b>' + b + '</b>' + ko.j(b, '을/를') + ' 뺀 수보다 <b>' + c + '</b>만큼 더 작은 수는 얼마인가요?',
          speechText: a + '에서 ' + b + '를 뺀 수보다 ' + c + '만큼 더 작은 수는 얼마인가요?',
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 ' + a + ' − ' + b + '을 계산해요.',
            a + ' − ' + b + ' = ' + mid + '이에요.',
            mid + '보다 ' + c + '만큼 더 작은 수는 ' + mid + ' − ' + c + ' = ' + ans + '이에요!'
          ],
          explanation: a + ' − ' + b + ' = ' + mid + '이고, ' + mid + ' − ' + c + ' = ' + ans + '입니다.',
          parentTip: '문장을 두 부분으로 끊어서 첫 번째 수(' + mid + ')를 먼저 구하게 해 주세요.'
        };
      }
    },

    /* ======================== L4: (두 자리)−(두 자리) 받아내림 1번 ======================== */
    {
      id: 'u12_6_lv1_sub22_vcalc',
      lessonIds: ['1-2-u6-l4'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a1 = rng.int(0, 8);
        const b1 = rng.int(a1 + 1, 9);
        const b10 = rng.int(1, 7);
        const a10 = rng.int(b10 + 1, 9);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a - b;
        return {
          fp: 'u12_6_s22v_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l4',
          sourceTag: '교과서 개념',
          prompt: '받아내림에 주의하여 세로셈을 계산해 보세요.',
          speechText: a + ' 빼기 ' + b + '는 얼마인가요?',
          visual: { type: 'vertical-calc', op: '−', a: a, b: b },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리 ' + a1 + '에서 ' + b1 + '을 뺄 수 없으니 십의 자리에서 10을 받아내려요.',
            '일의 자리: ' + (10 + a1) + ' − ' + b1 + ' = ' + (10 + a1 - b1),
            '십의 자리: ' + (a10 - 1) + ' − ' + b10 + ' = ' + (a10 - 1 - b10) + '이므로 ' + ans + '이에요!'
          ],
          explanation: '십의 자리에서 10을 받아내리면 일의 자리는 ' + (10 + a1) + ' − ' + b1 + ' = ' + (10 + a1 - b1) + ', 십의 자리는 ' + (a10 - 1) + ' − ' + b10 + ' = ' + (a10 - 1 - b10) + '이므로 ' + ans + '입니다.',
          parentTip: '십의 자리가 1 작아졌음을 꼭 표시한 뒤 십의 자리를 빼게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_lv1_sub22_horiz',
      lessonIds: ['1-2-u6-l4'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a1 = rng.int(0, 8);
        const b1 = rng.int(a1 + 1, 9);
        const b10 = rng.int(1, 7);
        const a10 = rng.int(b10 + 1, 9);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a - b;
        return {
          fp: 'u12_6_s22h_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l4',
          sourceTag: '교과서 개념',
          prompt: '두 수의 차를 구해 보세요.',
          speechText: a + ' 빼기 ' + b + '는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리 ' + a1 + '에서 ' + b1 + '을 뺄 수 없어요.',
            a + '을 ' + ((a10 - 1) * 10) + '과 ' + (10 + a1) + '으로 갈라 보세요.',
            '(' + ((a10 - 1) * 10) + ' − ' + (b10 * 10) + ') + (' + (10 + a1) + ' − ' + b1 + ') = ' + ans + '이에요!'
          ],
          explanation: a + '에서 ' + b + '을 빼면 ' + ans + '입니다.',
          parentTip: '세로셈으로 바꾸어 풀어도 좋고, 십의 자리에서 10을 빌려 가로셈으로 풀어도 좋아요.'
        };
      }
    },
    {
      id: 'u12_6_lv1_sub22_tensround',
      lessonIds: ['1-2-u6-l4'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a10 = rng.int(4, 9);
        const a = a10 * 10;
        const b10 = rng.int(1, a10 - 1);
        const b1 = rng.int(1, 9);
        const b = b10 * 10 + b1;
        const ans = a - b;
        return {
          fp: 'u12_6_s22tr_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l4',
          sourceTag: '교과서 개념',
          prompt: '몇십에서 두 자리 수를 빼 보세요.',
          speechText: a + ' 빼기 ' + b + '는 얼마인가요?',
          visual: { type: 'vertical-calc', op: '−', a: a, b: b },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리 0에서 ' + b1 + '을 뺄 수 없으니 십의 자리에서 10을 받아내려요.',
            '10 − ' + b1 + ' = ' + (10 - b1) + '이에요.',
            '십의 자리는 ' + (a10 - 1) + ' − ' + b10 + ' = ' + (a10 - 1 - b10) + '이므로 ' + ans + '이에요!'
          ],
          explanation: a + '의 일의 자리 0에 10을 받아내려 10 − ' + b1 + ' = ' + (10 - b1) + ', 십의 자리는 ' + (a10 - 1) + ' − ' + b10 + ' = ' + (a10 - 1 - b10) + '이므로 ' + ans + '입니다.',
          parentTip: '‘몇십 − 몇십몇’은 10에서 일의 자리를 먼저 빼는 연습을 하면 빠르게 익힐 수 있어요.'
        };
      }
    },
    {
      id: 'u12_6_lv2_sub22_find_borrow',
      lessonIds: ['1-2-u6-l4'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const a1 = rng.int(0, 7);
        const b1 = rng.int(a1 + 1, 9);
        const b10 = rng.int(1, 6);
        const a10 = rng.int(b10 + 1, 9);
        const borrowExpr = (a10 * 10 + a1) + ' − ' + (b10 * 10 + b1);

        const noBorrow = [];
        for (let k = 0; k < 4; k++) {
          const x1 = rng.int(3, 9);
          const y1 = rng.int(1, x1);
          const y10 = rng.int(1, 5);
          const x10 = rng.int(y10 + 1, 9);
          const expr = (x10 * 10 + x1) + ' − ' + (y10 * 10 + y1);
          if (noBorrow.indexOf(expr) === -1) noBorrow.push(expr);
        }
        const choices = rng.shuffle([borrowExpr].concat(noBorrow.slice(0, 3)));
        return {
          fp: 'u12_6_s22fb_' + borrowExpr + '_' + noBorrow[0],
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l4',
          sourceTag: '수학익힘 유형',
          prompt: '<b>받아내림이 있는</b> 뺄셈식을 찾으세요.',
          speechText: '다음 중에서 받아내림이 있는 뺄셈식을 찾으세요.',
          inputType: 'choice',
          choices: choices,
          answer: borrowExpr,
          answerDisplay: borrowExpr,
          hints: [
            '앞의 수의 일의 자리에서 뒤의 수의 일의 자리를 뺄 수 없는 식을 찾아요.',
            '각 식의 일의 자리 숫자끼리 크기를 비교해 보세요.',
            borrowExpr + '은 ' + a1 + '에서 ' + b1 + '을 뺄 수 없으므로 받아내림이 있어요!'
          ],
          explanation: borrowExpr + '은 일의 자리 ' + a1 + '보다 ' + b1 + '이 더 커서 십의 자리에서 받아내림이 필요합니다.',
          parentTip: '일의 자리만 비교해도 받아내림이 필요한지 바로 알 수 있음을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_lv2_sub22_compare',
      lessonIds: ['1-2-u6-l4'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const a1 = rng.int(0, 7);
        const b1 = rng.int(a1 + 1, 9);
        const b10 = rng.int(1, 5);
        const a10 = rng.int(b10 + 2, 9);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const diffL = a - b;

        const c1 = rng.int(0, 7);
        const d1 = rng.int(c1 + 1, 9);
        const d10 = rng.int(1, 5);
        const c10 = rng.int(d10 + 2, 9);
        let c = c10 * 10 + c1;
        let d = d10 * 10 + d1;
        if (c - d === diffL) c += 1;
        const diffR = c - d;
        const ans = diffL > diffR ? '>' : '<';
        return {
          fp: 'u12_6_s22cmp_' + a + '_' + b + '_' + c + '_' + d,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l4',
          sourceTag: '수학익힘 유형',
          prompt: '두 식의 크기를 비교하여 알맞은 기호를 고르세요.',
          speechText: a + ' 빼기 ' + b + '과 ' + c + ' 빼기 ' + d + '의 크기를 비교하세요.',
          visual: { type: 'compare-box', left: a + ' − ' + b, right: c + ' − ' + d },
          inputType: 'compare',
          choices: ['>', '<'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '양쪽 뺄셈식을 각각 계산해 보세요.',
            '왼쪽: ' + a + ' − ' + b + ' = ' + diffL + ', 오른쪽: ' + c + ' − ' + d + ' = ' + diffR,
            diffL + ' ' + ans + ' ' + diffR + '이에요!'
          ],
          explanation: a + ' − ' + b + ' = ' + diffL + ', ' + c + ' − ' + d + ' = ' + diffR + '이므로 ' + ans + '입니다.',
          parentTip: '두 식을 모두 세로셈으로 정확히 계산한 뒤 크기를 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_lv3_sub22_digit_puzzle',
      lessonIds: ['1-2-u6-l4'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const a1 = rng.int(1, 7);
        const b1 = rng.int(a1 + 1, 9);
        const b10 = rng.int(1, 6);
        const a10 = rng.int(b10 + 1, 9);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const diff = a - b;
        const html = '<b>' + a + ' − ' + b10 + '□ = ' + diff + '</b>';
        return {
          fp: 'u12_6_s22pz_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l4',
          sourceTag: '응용',
          prompt: '다음 식이 맞도록 <b>□</b> 안에 들어갈 한 자리 숫자를 구해 보세요.',
          speechText: a + ' 빼기 ' + b10 + '십 네모는 ' + diff + '일 때 네모 안에 들어갈 숫자는 얼마인가요?',
          visual: { type: 'formula-card', html: html },
          inputType: 'keypad',
          answer: String(b1),
          answerDisplay: String(b1),
          hints: [
            '십의 자리가 ' + a10 + ' − ' + b10 + '이 아니라 ' + Math.floor(diff / 10) + '이므로 받아내림이 있었어요!',
            '10을 받아내린 ' + (10 + a1) + '에서 □를 빼면 ' + (diff % 10) + '이 돼요.',
            (10 + a1) + ' − ' + (diff % 10) + ' = ' + b1 + '이므로 □ = ' + b1 + '이에요!'
          ],
          explanation: '십의 자리에서 10을 받아내렸으므로 일의 자리는 ' + (10 + a1) + ' − □ = ' + (diff % 10) + '입니다. 따라서 □ = ' + b1 + '입니다.',
          parentTip: '답의 십의 자리 숫자를 보고 받아내림이 일어났는지 먼저 파악하는 것이 핵심이에요.'
        };
      }
    },

    /* ======================== L5: □가 있는 덧셈식·뺄셈식 ======================== */
    {
      id: 'u12_6_lv1_box_add',
      lessonIds: ['1-2-u6-l5'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a1 = rng.int(4, 9);
        const b1 = rng.int(10 - a1, 9);
        const a10 = rng.int(1, 5);
        const b10 = rng.int(1, 8 - a10);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const sum = a + b;
        const boxFirst = rng.bool();
        const expr = boxFirst ? ('□ + ' + b + ' = ' + sum) : (a + ' + □ = ' + sum);
        const ans = boxFirst ? a : b;
        const given = boxFirst ? b : a;
        return {
          fp: 'u12_6_bxa_' + (boxFirst ? 'L' : 'R') + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l5',
          sourceTag: '교과서 개념',
          prompt: '<b>□</b> 안에 알맞은 수를 구해 보세요.',
          speechText: (boxFirst ? ('네모 더하기 ' + b) : (a + ' 더하기 네모')) + '는 ' + sum + '일 때 네모는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + expr + '</b>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '덧셈과 뺄셈의 관계를 이용해 뺄셈식으로 바꾸어 보세요.',
            sum + ' − ' + given + ' = □',
            sum + ' − ' + given + ' = ' + ans + '이므로 □ = ' + ans + '이에요!'
          ],
          explanation: '덧셈과 뺄셈의 관계에 따라 ' + sum + ' − ' + given + ' = ' + ans + '이므로 □ = ' + ans + '입니다.',
          parentTip: '모으기·가르기를 떠올리며 전체에서 한 부분을 빼면 다른 부분이 나온다는 것을 알려 주세요.'
        };
      }
    },
    {
      id: 'u12_6_lv1_box_sub',
      lessonIds: ['1-2-u6-l5'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const b1 = rng.int(4, 9);
        const c1 = rng.int(10 - b1, 9);
        const b10 = rng.int(1, 5);
        const c10 = rng.int(1, 8 - b10);
        const b = b10 * 10 + b1;
        const c = c10 * 10 + c1;
        const whole = b + c;
        const askMinuend = rng.bool();
        if (askMinuend) {
          return {
            fp: 'u12_6_bxsM_' + b + '_' + c,
            lessonId: (ctx && ctx.lessonId) || '1-2-u6-l5',
            sourceTag: '교과서 개념',
            prompt: '<b>□</b> 안에 알맞은 수를 구해 보세요.',
            speechText: '네모 빼기 ' + b + '는 ' + c + '일 때 네모는 얼마인가요?',
            visual: { type: 'formula-card', html: '<b>□ − ' + b + ' = ' + c + '</b>' },
            inputType: 'keypad',
            answer: String(whole),
            answerDisplay: String(whole),
            hints: [
              '처음 수(□)에서 ' + b + '을 뺐더니 ' + c + '이 남았어요.',
              '처음 수 □는 ' + b + '과 ' + c + '을 더한 수예요.',
              b + ' + ' + c + ' = ' + whole + '이므로 □ = ' + whole + '이에요!'
            ],
            explanation: '□ = ' + b + ' + ' + c + ' = ' + whole + '입니다.',
            parentTip: '‘□ − 뺀 수 = 남은 수’에서는 두 수를 더해야 처음 수 □가 나온다는 것을 확인해 주세요.'
          };
        } else {
          return {
            fp: 'u12_6_bxsS_' + whole + '_' + c,
            lessonId: (ctx && ctx.lessonId) || '1-2-u6-l5',
            sourceTag: '교과서 개념',
            prompt: '<b>□</b> 안에 알맞은 수를 구해 보세요.',
            speechText: whole + ' 빼기 네모는 ' + c + '일 때 네모는 얼마인가요?',
            visual: { type: 'formula-card', html: '<b>' + whole + ' − □ = ' + c + '</b>' },
            inputType: 'keypad',
            answer: String(b),
            answerDisplay: String(b),
            hints: [
              whole + '에서 □를 뺐더니 ' + c + '이 남았어요.',
              whole + ' − ' + c + '을 계산하면 □를 구할 수 있어요.',
              whole + ' − ' + c + ' = ' + b + '이므로 □ = ' + b + '이에요!'
            ],
            explanation: whole + ' − ' + c + ' = ' + b + '이므로 □ = ' + b + '입니다.',
            parentTip: '전체(' + whole + ')에서 남은 수(' + c + ')를 빼면 뺀 수(□)를 알 수 있어요.'
          };
        }
      }
    },
    {
      id: 'u12_6_lv2_rel_pair',
      lessonIds: ['1-2-u6-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const a1 = rng.int(4, 9);
        const b1 = rng.int(10 - a1, 9);
        const a10 = rng.int(1, 5);
        const b10 = rng.int(1, 8 - a10);
        const a = a10 * 10 + a1;
        let b = b10 * 10 + b1;
        if (a === b) {
          b = (b10 + 1) * 10 + (b1 === 9 ? 8 : b1);
        }
        const c = a + b;
        const correct = c + ' − ' + a + ' = ' + b;
        const wrong1 = a + ' − ' + b + ' = ' + c;
        const wrong2 = c + ' + ' + a + ' = ' + b;
        const wrong3 = b + ' − ' + a + ' = ' + c;
        const choices = rng.shuffle([correct, wrong1, wrong2, wrong3]);
        return {
          fp: 'u12_6_rel_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l5',
          sourceTag: '수학익힘 유형',
          prompt: '덧셈식을 보고 만들 수 있는 <b>알맞은 뺄셈식</b>을 고르세요.',
          speechText: a + ' 더하기 ' + b + '는 ' + c + '을 보고 만들 수 있는 알맞은 뺄셈식을 고르세요.',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' = ' + c + '</b>' },
          inputType: 'choice',
          choices: choices,
          answer: correct,
          answerDisplay: correct,
          hints: [
            '덧셈식에서 가장 큰 수 ' + c + '에서 한 수를 빼면 나머지 한 수가 나와요.',
            c + '에서 ' + a + '을 빼면 ' + b + '이 돼요.',
            '알맞은 뺄셈식은 ' + correct + '이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + c + '에서 뺄셈식 ' + c + ' − ' + a + ' = ' + b + '과 ' + c + ' − ' + b + ' = ' + a + '을 만들 수 있습니다.',
          parentTip: '세 수(' + a + ', ' + b + ', ' + c + ')로 덧셈식 2개와 뺄셈식 2개를 함께 만들어 보는 연습이 좋아요.'
        };
      }
    },
    {
      id: 'u12_6_lv2_box_choice',
      lessonIds: ['1-2-u6-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const b1 = rng.int(3, 8);
        const c1 = rng.int(10 - b1, 9);
        const b10 = rng.int(1, 5);
        const c10 = rng.int(1, 8 - b10);
        const b = b10 * 10 + b1;
        const c = c10 * 10 + c1;
        const sum = b + c;
        const choices = uniqueChoices(rng, b, [b + 10, b - 10, c, b + 2]);
        return {
          fp: 'u12_6_bxc_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l5',
          sourceTag: '수학익힘 유형',
          prompt: '<b>□</b> 안에 들어갈 수로 알맞은 것을 고르세요.',
          speechText: '네모 더하기 ' + c + '은 ' + sum + '일 때 네모 안에 들어갈 수를 고르세요.',
          visual: { type: 'formula-card', html: '<b>□ + ' + c + ' = ' + sum + '</b>' },
          inputType: 'choice',
          choices: choices,
          answer: String(b),
          answerDisplay: String(b),
          hints: [
            '덧셈과 뺄셈의 관계를 이용해 ' + sum + ' − ' + c + '을 계산해 보세요.',
            '일의 자리에서 받아내림이 있어요: ' + (10 + (sum % 10)) + ' − ' + c1 + ' = ' + b1,
            sum + ' − ' + c + ' = ' + b + '이에요!'
          ],
          explanation: sum + ' − ' + c + ' = ' + b + '이므로 □ 안에 들어갈 수는 ' + b + '입니다.',
          parentTip: '구한 수(' + b + ')를 원래 식에 다시 넣어 ' + b + ' + ' + c + ' = ' + sum + '이 맞는지 검산하게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_lv2_box_word',
      lessonIds: ['1-2-u6-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const item = rng.pick(ITEMS);
        const have = rng.int(18, 45);
        const give = rng.int(12, 39);
        const total = have + give;
        return {
          fp: 'u12_6_bxw_' + have + '_' + give,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l5',
          sourceTag: '수학익힘 유형',
          prompt: name + ko.j(name, '이/가') + ' ' + item.name + '를 <b>□</b>' + item.unit + ' 가지고 있었습니다. 친구에게 <b>' + give + item.unit + '</b>를 주었더니 <b>' + have + item.unit + '</b>가 남았습니다. 처음에 가지고 있던 ' + item.name + '는 몇 ' + item.unit + '인가요?',
          speechText: name + ko.j(name, '이/가') + ' ' + item.name + '를 몇 ' + item.unit + ' 가지고 있었는데 ' + give + item.unit + '를 주고 ' + have + item.unit + '가 남았습니다. 처음에 몇 ' + item.unit + '가 있었나요?',
          visual: { type: 'formula-card', html: '<b>□ − ' + give + ' = ' + have + '</b>' },
          inputType: 'keypad',
          answer: String(total),
          answerUnit: item.unit,
          answerDisplay: total + item.unit,
          hints: [
            '식으로 나타내면 □ − ' + give + ' = ' + have + '이에요.',
            '처음에 있던 수는 남은 수와 준 수를 더하면 구할 수 있어요.',
            have + ' + ' + give + ' = ' + total + item.unit + '이에요!'
          ],
          explanation: '□ − ' + give + ' = ' + have + '이므로 □ = ' + have + ' + ' + give + ' = ' + total + '(' + item.unit + ')입니다.',
          parentTip: '‘주었다’가 나오더라도 처음 양을 구할 때는 더해야 함을 그림이나 식으로 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_lv3_box_same_eq',
      lessonIds: ['1-2-u6-l5'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const a1 = rng.int(4, 9);
        const b1 = rng.int(10 - a1, 9);
        const a10 = rng.int(1, 5);
        const b10 = rng.int(1, 8 - a10);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const sum = a + b;
        const c = rng.int(12, sum - 12);
        const box = sum - c;
        const html = '<b>' + a + ' + ' + b + ' = ' + c + ' + □</b>';
        return {
          fp: 'u12_6_bxeq_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l5',
          sourceTag: '응용',
          prompt: '양쪽 식의 값이 같도록 <b>□</b> 안에 알맞은 수를 구해 보세요.',
          speechText: a + ' 더하기 ' + b + '은 ' + c + ' 더하기 네모와 같을 때 네모는 얼마인가요?',
          visual: { type: 'formula-card', html: html },
          inputType: 'keypad',
          answer: String(box),
          answerDisplay: String(box),
          hints: [
            '먼저 왼쪽 식 ' + a + ' + ' + b + '의 값을 구해요.',
            a + ' + ' + b + ' = ' + sum + '이므로 ' + c + ' + □ = ' + sum + '이에요.',
            sum + ' − ' + c + ' = ' + box + '이므로 □ = ' + box + '이에요!'
          ],
          explanation: '왼쪽 식 ' + a + ' + ' + b + ' = ' + sum + '이므로 ' + c + ' + □ = ' + sum + '입니다. 따라서 □ = ' + sum + ' − ' + c + ' = ' + box + '입니다.',
          parentTip: '등호(=)는 양쪽의 크기가 같다는 뜻이므로 왼쪽을 먼저 계산한 뒤 오른쪽의 □를 구하게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_lv3_box_reverse_two',
      lessonIds: ['1-2-u6-l5'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const x = rng.int(18, 45);
        const addVal = rng.int(15, 34);
        const subVal = rng.int(12, 29);
        const res = x + addVal - subVal;
        return {
          fp: 'u12_6_bxrt_' + x + '_' + addVal + '_' + subVal,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l5',
          sourceTag: '응용',
          prompt: name + ko.j(name, '은/는') + ' 어떤 수에 <b>' + addVal + '</b>' + ko.j(addVal, '을/를') + ' 더한 다음 <b>' + subVal + '</b>' + ko.j(subVal, '을/를') + ' 뺐더니 <b>' + res + '</b>' + ko.j(res, '이/가') + ' 되었습니다. 처음에 생각한 어떤 수는 얼마인가요?',
          speechText: '어떤 수에 ' + addVal + '을 더한 다음 ' + subVal + '을 뺐더니 ' + res + '가 되었습니다. 어떤 수는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>□ + ' + addVal + ' − ' + subVal + ' = ' + res + '</b>' },
          inputType: 'keypad',
          answer: String(x),
          answerDisplay: String(x),
          hints: [
            '거꾸로 계산해 보아요! 마지막에 ' + subVal + '을 뺐으니 ' + res + '에 ' + subVal + '을 더해요.',
            res + ' + ' + subVal + ' = ' + (res + subVal) + '이에요.',
            '그다음 ' + addVal + '을 더하기 전으로 돌아가면 ' + (res + subVal) + ' − ' + addVal + ' = ' + x + '이에요!'
          ],
          explanation: '거꾸로 계산하면 ' + res + ' + ' + subVal + ' = ' + (res + subVal) + ', ' + (res + subVal) + ' − ' + addVal + ' = ' + x + '입니다.',
          parentTip: '거꾸로 풀기에서는 더하기(+)는 빼기(−)로, 빼기(−)는 더하기(+)로 반대로 계산해요.'
        };
      }
    },

    /* ======================== L6: 문장제 해결 (1단계·2단계) ======================== */
    {
      id: 'u12_6_lv1_word_add',
      lessonIds: ['1-2-u6-l6'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const n1 = rng.pick(NAMES);
        const n2 = rng.pick(NAMES.filter(function (x) { return x !== n1; }));
        const item = rng.pick(ITEMS);
        const a1 = rng.int(4, 9);
        const b1 = rng.int(10 - a1, 9);
        const a10 = rng.int(1, 5);
        const b10 = rng.int(1, 8 - a10);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a + b;
        return {
          fp: 'u12_6_wa_' + a + '_' + b + '_' + item.name,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l6',
          sourceTag: '교과서 개념',
          prompt: n1 + ko.j(n1, '은/는') + ' ' + item.name + ' <b>' + a + item.unit + '</b>, ' + n2 + ko.j(n2, '은/는') + ' <b>' + b + item.unit + '</b>를 가지고 있습니다. 두 사람이 가진 ' + item.name + '는 모두 몇 ' + item.unit + '인가요?',
          speechText: n1 + '는 ' + item.name + ' ' + a + item.unit + ', ' + n2 + '는 ' + b + item.unit + '를 가지고 있습니다. 모두 몇 ' + item.unit + '인가요?',
          inputType: 'keypad',
          answer: String(ans),
          answerUnit: item.unit,
          answerDisplay: ans + item.unit,
          hints: [
            '‘모두 몇 개인가요?’는 두 수를 더하는 덧셈 문제예요.',
            a + ' + ' + b + '을 계산해 보세요.',
            a + ' + ' + b + ' = ' + ans + item.unit + '이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + ans + '이므로 모두 ' + ans + item.unit + '입니다.',
          parentTip: '문제에서 구하려는 것이 ‘모두’인지 ‘남은 것’인지 동그라미 치며 읽게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_lv1_word_sub',
      lessonIds: ['1-2-u6-l6'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const n1 = rng.pick(NAMES);
        const n2 = rng.pick(NAMES.filter(function (x) { return x !== n1; }));
        const item = rng.pick(ITEMS);
        const a1 = rng.int(0, 7);
        const b1 = rng.int(a1 + 1, 9);
        const b10 = rng.int(1, 6);
        const a10 = rng.int(b10 + 1, 9);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a - b;
        return {
          fp: 'u12_6_ws_' + a + '_' + b + '_' + item.name,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l6',
          sourceTag: '교과서 개념',
          prompt: n1 + ko.j(n1, '은/는') + ' ' + item.name + ' <b>' + a + item.unit + '</b>, ' + n2 + ko.j(n2, '은/는') + ' <b>' + b + item.unit + '</b>를 가지고 있습니다. ' + n1 + ko.j(n1, '은/는') + ' ' + n2 + '보다 ' + item.name + '를 몇 ' + item.unit + ' 더 많이 가지고 있나요?',
          speechText: n1 + '는 ' + a + item.unit + ', ' + n2 + '는 ' + b + item.unit + '를 가지고 있습니다. ' + n1 + '는 ' + n2 + '보다 몇 ' + item.unit + ' 더 많이 가지고 있나요?',
          inputType: 'keypad',
          answer: String(ans),
          answerUnit: item.unit,
          answerDisplay: ans + item.unit,
          hints: [
            '두 수의 차이를 구할 때는 큰 수에서 작은 수를 빼요.',
            a + ' − ' + b + '을 계산해 보세요.',
            a + ' − ' + b + ' = ' + ans + item.unit + '이에요!'
          ],
          explanation: a + ' − ' + b + ' = ' + ans + '이므로 ' + ans + item.unit + ' 더 많이 가지고 있습니다.',
          parentTip: '‘누가 몇 개 더 많은가요?’는 비교하는 뺄셈 문제입니다.'
        };
      }
    },
    {
      id: 'u12_6_lv2_word_more_less',
      lessonIds: ['1-2-u6-l6'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const n1 = rng.pick(NAMES);
        const n2 = rng.pick(NAMES.filter(function (x) { return x !== n1; }));
        const item = rng.pick(ITEMS);
        const isMore = rng.bool();
        if (isMore) {
          const a1 = rng.int(4, 9);
          const b1 = rng.int(10 - a1, 9);
          const a10 = rng.int(2, 5);
          const b10 = rng.int(1, 8 - a10);
          const a = a10 * 10 + a1;
          const b = b10 * 10 + b1;
          const ans = a + b;
          return {
            fp: 'u12_6_wmlM_' + a + '_' + b,
            lessonId: (ctx && ctx.lessonId) || '1-2-u6-l6',
            sourceTag: '수학익힘 유형',
            prompt: n1 + ko.j(n1, '은/는') + ' ' + item.name + '를 <b>' + a + item.unit + '</b> 가지고 있습니다. ' + n2 + ko.j(n2, '은/는') + ' ' + n1 + '보다 <b>' + b + item.unit + ' 더 많이</b> 가지고 있습니다. ' + n2 + ko.j(n2, '이/가') + ' 가진 ' + item.name + '는 몇 ' + item.unit + '인가요?',
            speechText: n1 + '는 ' + a + item.unit + ' 가지고 있고 ' + n2 + '는 ' + n1 + '보다 ' + b + item.unit + ' 더 많이 가지고 있습니다. ' + n2 + '가 가진 것은 몇 ' + item.unit + '인가요?',
            inputType: 'keypad',
            answer: String(ans),
            answerUnit: item.unit,
            answerDisplay: ans + item.unit,
            hints: [
              n2 + '가 ' + n1 + '보다 ' + b + item.unit + ' 더 많으므로 덧셈을 해요.',
              a + ' + ' + b + '을 계산해요.',
              a + ' + ' + b + ' = ' + ans + item.unit + '이에요!'
            ],
            explanation: n1 + '의 ' + a + item.unit + '보다 ' + b + item.unit + ' 더 많으므로 ' + a + ' + ' + b + ' = ' + ans + '(' + item.unit + ')입니다.',
            parentTip: '‘더 많이’가 나오면 더하고, ‘더 적게’가 나오면 뺀다는 것을 문장 속에서 찾게 하세요.'
          };
        } else {
          const a1 = rng.int(0, 7);
          const b1 = rng.int(a1 + 1, 9);
          const b10 = rng.int(1, 5);
          const a10 = rng.int(b10 + 1, 9);
          const a = a10 * 10 + a1;
          const b = b10 * 10 + b1;
          const ans = a - b;
          return {
            fp: 'u12_6_wmlL_' + a + '_' + b,
            lessonId: (ctx && ctx.lessonId) || '1-2-u6-l6',
            sourceTag: '수학익힘 유형',
            prompt: n1 + ko.j(n1, '은/는') + ' ' + item.name + '를 <b>' + a + item.unit + '</b> 가지고 있습니다. ' + n2 + ko.j(n2, '은/는') + ' ' + n1 + '보다 <b>' + b + item.unit + ' 더 적게</b> 가지고 있습니다. ' + n2 + ko.j(n2, '이/가') + ' 가진 ' + item.name + '는 몇 ' + item.unit + '인가요?',
            speechText: n1 + '는 ' + a + item.unit + ' 가지고 있고 ' + n2 + '는 ' + n1 + '보다 ' + b + item.unit + ' 더 적게 가지고 있습니다. ' + n2 + '가 가진 것은 몇 ' + item.unit + '인가요?',
            inputType: 'keypad',
            answer: String(ans),
            answerUnit: item.unit,
            answerDisplay: ans + item.unit,
            hints: [
              n2 + '가 ' + n1 + '보다 ' + b + item.unit + ' 더 적으므로 뺄셈을 해요.',
              a + ' − ' + b + '을 계산해요.',
              a + ' − ' + b + ' = ' + ans + item.unit + '이에요!'
            ],
            explanation: n1 + '의 ' + a + item.unit + '보다 ' + b + item.unit + ' 더 적으므로 ' + a + ' − ' + b + ' = ' + ans + '(' + item.unit + ')입니다.',
            parentTip: '누가 더 적게 가지고 있는지 먼저 파악한 뒤 식을 세우게 해 주세요.'
          };
        }
      }
    },
    {
      id: 'u12_6_lv2_word_bus',
      lessonIds: ['1-2-u6-l6'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const start = rng.int(18, 42);
        const off = rng.int(6, 15);
        const on = rng.int(12, 28);
        const mid = start - off;
        const ans = mid + on;
        return {
          fp: 'u12_6_bus_' + start + '_' + off + '_' + on,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l6',
          sourceTag: '수학익힘 유형',
          prompt: '버스에 사람이 <b>' + start + '명</b> 타고 있었습니다. 정류장에서 <b>' + off + '명</b>이 내리고, <b>' + on + '명</b>이 탔습니다. 지금 버스에 타고 있는 사람은 모두 몇 명인가요?',
          speechText: '버스에 ' + start + '명이 타고 있었는데 ' + off + '명이 내리고 ' + on + '명이 탔습니다. 지금 몇 명이 타고 있나요?',
          inputType: 'keypad',
          answer: String(ans),
          answerUnit: '명',
          answerDisplay: ans + '명',
          hints: [
            '먼저 ' + off + '명이 내렸을 때 남은 사람 수를 구해요: ' + start + ' − ' + off,
            start + ' − ' + off + ' = ' + mid + '명이에요.',
            mid + '명에서 ' + on + '명이 탔으므로 ' + mid + ' + ' + on + ' = ' + ans + '명이에요!'
          ],
          explanation: start + ' − ' + off + ' = ' + mid + '(명), ' + mid + ' + ' + on + ' = ' + ans + '(명)입니다.',
          parentTip: '‘내리고’는 빼기(−), ‘타고’는 더하기(+)로 차례대로 식을 세우면 쉬워요.'
        };
      }
    },
    {
      id: 'u12_6_lv3_word_2step_sum',
      lessonIds: ['1-2-u6-l6'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const n1 = rng.pick(NAMES);
        const n2 = rng.pick(NAMES.filter(function (x) { return x !== n1; }));
        const item = rng.pick(ITEMS);
        const a = rng.int(22, 44);
        const diff = rng.int(6, 15);
        const b = a - diff;
        const ans = a + b;
        return {
          fp: 'u12_6_w2s_' + a + '_' + diff,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l6',
          sourceTag: '응용',
          prompt: n1 + ko.j(n1, '은/는') + ' ' + item.name + '를 <b>' + a + item.unit + '</b> 가지고 있고, ' + n2 + ko.j(n2, '은/는') + ' ' + n1 + '보다 <b>' + diff + item.unit + ' 더 적게</b> 가지고 있습니다. 두 사람이 가진 ' + item.name + '는 <b>모두 몇 ' + item.unit + '</b>인가요?',
          speechText: n1 + '는 ' + a + item.unit + ', ' + n2 + '는 ' + n1 + '보다 ' + diff + item.unit + ' 더 적게 가지고 있습니다. 두 사람이 가진 것은 모두 몇 ' + item.unit + '인가요?',
          inputType: 'keypad',
          answer: String(ans),
          answerUnit: item.unit,
          answerDisplay: ans + item.unit,
          hints: [
            '1단계: 먼저 ' + n2 + '가 가진 수를 구해요 (' + a + ' − ' + diff + ').',
            n2 + '가 가진 ' + item.name + '는 ' + b + item.unit + '이에요.',
            '2단계: 두 사람의 수를 더하면 ' + a + ' + ' + b + ' = ' + ans + item.unit + '이에요!'
          ],
          explanation: n2 + '는 ' + a + ' − ' + diff + ' = ' + b + '(' + item.unit + ') 가지고 있으므로, 모두 ' + a + ' + ' + b + ' = ' + ans + '(' + item.unit + ')입니다.',
          parentTip: '2단계 문제는 먼저 ' + n2 + '의 수를 구하고, 그다음 합을 구해야 함을 꼭 짚어 주세요.'
        };
      }
    },
    {
      id: 'u12_6_lv3_word_table',
      lessonIds: ['1-2-u6-l6'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const a = rng.int(16, 32);
        const b = rng.int(17, 34);
        const c = rng.int(15, 29);
        const total = a + b + c;
        const choices = uniqueChoices(rng, total, [total - 10, total + 10, a + b, total - 2]);
        return {
          fp: 'u12_6_wtbl_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l6',
          sourceTag: '응용',
          prompt: '표는 세 친구가 모은 재활용 병의 수입니다. 세 친구가 모은 병은 <b>모두 몇 개</b>인가요?',
          speechText: '지아 ' + a + '개, 민준 ' + b + '개, 서연 ' + c + '개일 때 모두 몇 개인가요?',
          visual: {
            type: 'data-table',
            headers: ['이름', '지아', '민준', '서연'],
            rows: [['모은 병(개)', String(a), String(b), String(c)]]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(total),
          answerDisplay: total + '개',
          hints: [
            '지아와 민준이가 모은 병을 먼저 더해요: ' + a + ' + ' + b + ' = ' + (a + b),
            '이어서 서연이가 모은 ' + c + '개를 더해요.',
            (a + b) + ' + ' + c + ' = ' + total + '개예요!'
          ],
          explanation: a + ' + ' + b + ' = ' + (a + b) + ', ' + (a + b) + ' + ' + c + ' = ' + total + '이므로 모두 ' + total + '개입니다.',
          parentTip: '세 수를 한꺼번에 더할 때는 앞의 두 수부터 차례로 더해 보세요.'
        };
      }
    },

    /* ======================== LV.4 심화 사고력 (5종) ======================== */
    {
      id: 'u12_6_lv4_cards_max_sum',
      lessonIds: ['1-2-u6-l1', '1-2-u6-l2'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const t1 = rng.int(3, 7);
        const t2 = rng.int(2, Math.min(t1 - 1, 9 - t1));
        const smallPool = [];
        for (let k = 0; k < t2; k++) smallPool.push(k);
        const ones = rng.sample(smallPool, 2);
        const d = rng.shuffle([t1, t2, ones[0], ones[1]]);
        const s = d.slice().sort(function (x, y) { return y - x; });
        const num1 = s[0] * 10 + s[2];
        const num2 = s[1] * 10 + s[3];
        const ans = num1 + num2;
        return {
          fp: 'u12_6_lv4cm_' + d.slice().sort().join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l2',
          sourceTag: '★심화',
          prompt: '네 장의 수 카드를 한 번씩만 사용하여 두 자리 수 두 개를 만들려고 합니다. 두 수의 합이 <b>가장 클 때</b>의 합은 얼마인가요?',
          speechText: '수 카드 네 장을 한 번씩만 써서 두 자리 수 두 개를 만들 때 가장 큰 합은 얼마인가요?',
          visual: { type: 'digit-cards', cards: d },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '합이 가장 크려면 두 수의 십의 자리에 가장 큰 숫자 두 개를 놓아야 해요.',
            '십의 자리에 ' + s[0] + '과 ' + s[1] + '을 놓고, 일의 자리에 ' + s[2] + '과 ' + s[3] + '을 놓아요.',
            num1 + ' + ' + num2 + ' = ' + ans + '이에요!'
          ],
          explanation: '가장 큰 두 숫자 ' + s[0] + ', ' + s[1] + '을 십의 자리에 놓으면 ' + num1 + ' + ' + num2 + ' = ' + ans + '이 됩니다.',
          parentTip: '십의 자리가 클수록 수 전체가 커지므로 큰 숫자부터 높은 자리에 놓는 전략을 이야기해 보세요.'
        };
      }
    },
    {
      id: 'u12_6_lv4_cards_min_diff',
      lessonIds: ['1-2-u6-l3', '1-2-u6-l4'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const d = rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 4);
        const s = d.slice().sort(function (x, y) { return x - y; });
        // 4장으로 만든 두 자리 수 두 개의 차가 가장 작을 때: 모든 순열 중 양의 차 최소값 계산
        let bestDiff = 999;
        let bestA = 0, bestB = 0;
        for (let i = 0; i < 4; i++) {
          for (let j = 0; j < 4; j++) {
            if (j === i) continue;
            for (let k = 0; k < 4; k++) {
              if (k === i || k === j) continue;
              const l = 6 - i - j - k;
              const a = s[i] * 10 + s[j];
              const b = s[k] * 10 + s[l];
              if (a > b && (a - b) < bestDiff) {
                bestDiff = a - b;
                bestA = a;
                bestB = b;
              }
            }
          }
        }
        return {
          fp: 'u12_6_lv4md_' + s.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l4',
          sourceTag: '★심화',
          prompt: '네 장의 수 카드를 한 번씩만 사용하여 두 자리 수 두 개를 만들었습니다. 두 수의 차가 <b>가장 작을 때</b>의 차는 얼마인가요?',
          speechText: '수 카드 네 장으로 두 자리 수 두 개를 만들 때 두 수의 차가 가장 작을 때는 얼마인가요?',
          visual: { type: 'digit-cards', cards: d },
          inputType: 'keypad',
          answer: String(bestDiff),
          answerDisplay: String(bestDiff),
          hints: [
            '두 수의 차가 작으려면 두 수의 크기가 서로 비슷해야 해요.',
            '십의 자리 숫자의 차가 1이 되게 만들고, 큰 수의 일의 자리는 작게, 작은 수의 일의 자리는 크게 놓아 보세요.',
            bestA + ' − ' + bestB + ' = ' + bestDiff + '이에요!'
          ],
          explanation: '두 수의 차가 가장 작은 경우는 ' + bestA + ' − ' + bestB + ' = ' + bestDiff + '입니다.',
          parentTip: '‘차가 가장 작다’는 것은 수직선에서 두 수가 가장 가까이 있다는 뜻이에요.'
        };
      }
    },
    {
      id: 'u12_6_lv4_wrong_calc',
      lessonIds: ['1-2-u6-l5', '1-2-u6-l6'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const wrongB = rng.int(14, 29);
        const orig = rng.int(wrongB + 11, 62);
        const wrongAns = orig + wrongB;
        const correctAns = orig - wrongB;
        return {
          fp: 'u12_6_lv4wc_' + orig + '_' + wrongB,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l5',
          sourceTag: '★심화',
          prompt: name + ko.j(name, '은/는') + ' 어떤 수에서 <b>' + wrongB + '</b>' + ko.j(wrongB, '을/를') + ' 빼야 하는데 잘못하여 더했더니 <b>' + wrongAns + '</b>' + ko.j(wrongAns, '이/가') + ' 되었습니다. 바르게 계산하면 얼마인가요?',
          speechText: '어떤 수에서 ' + wrongB + '를 빼야 하는데 잘못하여 더했더니 ' + wrongAns + '이 되었습니다. 바르게 계산하면 얼마인가요?',
          visual: {
            type: 'clue-box',
            clues: [
              '잘못한 식: 어떤 수 + ' + wrongB + ' = ' + wrongAns,
              '바른 식: 어떤 수 − ' + wrongB + ' = ?'
            ]
          },
          inputType: 'keypad',
          answer: String(correctAns),
          answerDisplay: String(correctAns),
          hints: [
            '먼저 잘못한 식에서 ‘어떤 수’를 구해요: ' + wrongAns + ' − ' + wrongB,
            '어떤 수는 ' + orig + '이에요.',
            '이제 바르게 빼면 ' + orig + ' − ' + wrongB + ' = ' + correctAns + '이에요!'
          ],
          explanation: '어떤 수는 ' + wrongAns + ' − ' + wrongB + ' = ' + orig + '입니다. 바르게 계산하면 ' + orig + ' − ' + wrongB + ' = ' + correctAns + '입니다.',
          parentTip: '1단계에서 ‘어떤 수’를 먼저 구하고, 2단계에서 원래 하려던 계산을 해야 해요.'
        };
      }
    },
    {
      id: 'u12_6_lv4_clue_number',
      lessonIds: ['1-2-u6-l2', '1-2-u6-l4'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const a = rng.int(24, 52);
        const b = rng.int(15, 36);
        const sum = a + b;
        const diff = rng.int(12, 24);
        const target = sum - diff;
        return {
          fp: 'u12_6_lv4cn_' + a + '_' + b + '_' + diff,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l4',
          sourceTag: '★심화',
          prompt: '두 가지 설명이 나타내는 수는 얼마인가요?',
          speechText: a + '보다 ' + b + '만큼 더 큰 수보다 ' + diff + '만큼 더 작은 수는 얼마인가요?',
          visual: {
            type: 'clue-box',
            clues: [
              '① ' + a + '보다 ' + b + '만큼 더 큰 수를 먼저 구해요.',
              '② 그 수보다 ' + diff + '만큼 더 작은 수예요.'
            ]
          },
          inputType: 'keypad',
          answer: String(target),
          answerDisplay: String(target),
          hints: [
            '① ' + a + ' + ' + b + '을 먼저 계산해요.',
            a + ' + ' + b + ' = ' + sum + '이에요.',
            '② ' + sum + ' − ' + diff + ' = ' + target + '이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + sum + '이고, ' + sum + ' − ' + diff + ' = ' + target + '입니다.',
          parentTip: '조건을 하나씩 순서대로 식으로 바꾸어 풀면 실수 없이 해결할 수 있어요.'
        };
      }
    },
    {
      id: 'u12_6_lv4_shape_eq',
      lessonIds: ['1-2-u6-l5', '1-2-u6-l6'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const star = rng.int(18, 42);
        const heart = rng.int(14, 38);
        const sum = star + heart;
        const extra = rng.int(12, 25);
        const ans = heart + extra;
        return {
          fp: 'u12_6_lv4sq_' + star + '_' + heart + '_' + extra,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l5',
          sourceTag: '★심화',
          prompt: '★과 ♥가 나타내는 수를 구한 뒤, <b>♥ + ' + extra + '</b>의 값을 구해 보세요.',
          speechText: '별 더하기 별은 ' + (star + star) + '이고, 별 더하기 하트는 ' + sum + '일 때 하트 더하기 ' + extra + '은 얼마인가요?',
          visual: {
            type: 'formula-card',
            html: '<b>★ + ★ = ' + (star + star) + '</b><br><b>★ + ♥ = ' + sum + '</b>'
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '같은 수 ★ 두 개를 더해서 ' + (star + star) + '이 되므로 ★ = ' + star + '이에요.',
            star + ' + ♥ = ' + sum + '이므로 ♥ = ' + sum + ' − ' + star + ' = ' + heart + '이에요.',
            '♥ + ' + extra + ' = ' + heart + ' + ' + extra + ' = ' + ans + '이에요!'
          ],
          explanation: '★ = ' + star + '이므로 ♥ = ' + sum + ' − ' + star + ' = ' + heart + '입니다. 따라서 ♥ + ' + extra + ' = ' + ans + '입니다.',
          parentTip: '같은 모양은 같은 수를 나타낸다는 것을 알고 위 식부터 차례로 풀어 보세요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('1-2-u6', templates);
})(window);

