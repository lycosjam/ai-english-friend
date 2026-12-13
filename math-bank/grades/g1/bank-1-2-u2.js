/* =========================================================
   js/bank-1-2-u2.js · 1학년 2학기 2단원 [덧셈과 뺄셈(1)] 문제은행
   - 2022 개정 1-2 교육과정 준수 (6개 차시 × 4단계 · 39종 파라미터 템플릿)
   - 범위: 받아올림·받아내림 없는 (몇십)±(몇십), (몇십몇)±(몇), (몇십몇)±(몇십몇),
     세 수의 덧셈·뺄셈(앞에서부터 차례로), 10이 되는 더하기·10에서 빼기, 문장제
   - 선행 금지: 받아올림·받아내림 있는 계산 금지, 합이 100 이상인 계산 금지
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
    pages: '2학기 교과서 · 수학익힘 참고',
    theme: { main: '#3B82F6', dark: '#1D4ED8', soft: '#EFF6FF', border: '#93C5FD', light: '#DBEAFE' },
    summary: '받아올림과 받아내림이 없는 두 자리 수의 덧셈·뺄셈, 세 수의 계산, 10 만들기와 10에서 빼기를 익혀요.',
    forbidden: '받아올림·받아내림이 있는 계산 금지(2단원 범위는 올림·내림 없음), 답이 100을 넘는 계산 금지',
    ready: true,
    phase: 1,
    unitConcept: {
      title: '덧셈과 뺄셈(1) 핵심 정리',
      points: [
        '두 자리 수의 덧셈과 뺄셈은 <b>낱개(일의 자리)는 낱개끼리</b>, <b>10개씩 묶음(십의 자리)은 묶음끼리</b> 계산해요.',
        '세 수의 덧셈과 뺄셈은 <b>앞에서부터 차례대로</b> 두 수씩 계산해요.',
        '<b>10이 되는 두 수의 짝</b>(1과 9, 2와 8, 3과 7, 4와 6, 5와 5)을 외우면 10 만들기와 10에서 빼기가 아주 쉬워져요.'
      ],
      example: {
        q: '24 + 35는 얼마일까요?',
        step: '일의 자리 4 + 5 = 9, 십의 자리 2 + 3 = 5',
        a: '59'
      }
    },
    lessons: [
      {
        id: '1-2-u2-l1',
        order: 1,
        title: '(몇십)+(몇십), (몇십)−(몇십)을 해 볼까요',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '10개씩 묶음의 개수를 세어 몇십끼리 더하고 빼는 방법을 익혀요.',
        concept: {
          bullets: [
            '10개씩 묶음이 3개(30)와 2개(20)를 더하면 10개씩 묶음이 5개이므로 <b>50</b>이에요.',
            '10개씩 묶음이 7개(70)에서 4개(40)를 빼면 10개씩 묶음이 3개이므로 <b>30</b>이에요.'
          ],
          exampleQ: '40 + 30은 얼마일까요?',
          exampleSteps: ['10개씩 묶음이 4개와 3개 있어요.', '4 + 3 = 7이므로 10개씩 묶음이 7개, 즉 70이에요.'],
          exampleA: '70'
        }
      },
      {
        id: '1-2-u2-l2',
        order: 2,
        title: '(몇십몇)+(몇), (몇십몇)−(몇)을 해 볼까요',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '두 자리 수와 한 자리 수의 받아올림·받아내림 없는 덧셈과 뺄셈을 해요.',
        concept: {
          bullets: [
            '<b>(몇십몇) + (몇)</b>: 10개씩 묶음은 그대로 두고 <b>낱개끼리</b> 더해요.',
            '<b>(몇십몇) − (몇)</b>: 10개씩 묶음은 그대로 두고 <b>낱개끼리</b> 빼요.'
          ],
          exampleQ: '32 + 5는 얼마일까요?',
          exampleSteps: ['낱개 2와 5를 더하면 7이에요.', '10개씩 묶음 3개(30)와 낱개 7을 합하면 37이에요.'],
          exampleA: '37'
        }
      },
      {
        id: '1-2-u2-l3',
        order: 3,
        title: '(몇십몇)+(몇십몇), (몇십몇)−(몇십몇)을 해 볼까요',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '받아올림과 받아내림이 없는 두 자리 수끼리의 덧셈과 뺄셈을 해요.',
        concept: {
          bullets: [
            '세로로 쓸 때는 <b>자리를 맞추어</b> 일의 자리는 일의 자리끼리, 십의 자리는 십의 자리끼리 줄을 맞춰요.',
            '일의 자리부터 계산한 뒤 십의 자리를 계산해요.'
          ],
          exampleQ: '58 − 23은 얼마일까요?',
          exampleSteps: ['일의 자리: 8 − 3 = 5', '십의 자리: 5 − 2 = 3이므로 35예요.'],
          exampleA: '35'
        }
      },
      {
        id: '1-2-u2-l4',
        order: 4,
        title: '세 수의 덧셈과 뺄셈을 해 볼까요',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '세 수의 덧셈, 뺄셈, 혼합 계산을 앞에서부터 차례대로 계산해요.',
        concept: {
          bullets: [
            '세 수의 계산은 언제나 <b>앞의 두 수부터</b> 먼저 계산해요.',
            '앞의 두 수를 계산한 값에 마지막 수를 이어서 더하거나 빼요.'
          ],
          exampleQ: '7 − 3 + 4는 얼마일까요?',
          exampleSteps: ['앞의 두 수 7 − 3 = 4를 먼저 계산해요.', '4 + 4 = 8이에요.'],
          exampleA: '8'
        }
      },
      {
        id: '1-2-u2-l5',
        order: 5,
        title: '10이 되는 더하기와 10에서 빼기를 해 볼까요',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '10이 되도록 두 수를 모으고 가르기 하며, 합이 10이 되는 세 수의 덧셈도 익혀요.',
        concept: {
          bullets: [
            '<b>10 만들기 짝꿍</b>: 1+9, 2+8, 3+7, 4+6, 5+5는 모두 10이에요.',
            '세 수를 더할 때 <b>합이 10이 되는 두 수</b>를 먼저 모으면 계산이 빨라요. (예: 3 + 7 + 4 = 10 + 4 = 14)'
          ],
          exampleQ: '10에서 4를 빼면 얼마일까요?',
          exampleSteps: ['10은 4와 6으로 가를 수 있어요.', '10 − 4 = 6이에요.'],
          exampleA: '6'
        }
      },
      {
        id: '1-2-u2-l6',
        order: 6,
        title: '덧셈과 뺄셈 문제를 해결해 볼까요',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '생활 속 이야기를 덧셈식과 뺄셈식으로 세워 해결해요.',
        concept: {
          bullets: [
            '모두 몇 개인지, 더 많아진 수는 얼마인지 물으면 <b>덧셈</b>으로 식을 세워요.',
            '남은 개수, 몇 개 더 많은지(차)를 물으면 <b>뺄셈</b>으로 식을 세워요.'
          ],
          exampleQ: '구슬 26개 중에서 12개를 동생에게 주었습니다. 남은 구슬은 몇 개일까요?',
          exampleSteps: ['남은 개수를 구하므로 뺄셈식을 세워요: 26 − 12', '26 − 12 = 14개예요.'],
          exampleA: '14개'
        }
      }
    ]
  });

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린', '시율'];
  const ITEMS = [
    { name: '사과', unit: '개', kind: 'apple' },
    { name: '딸기', unit: '개', kind: 'strawberry' },
    { name: '당근', unit: '개', kind: 'carrot' },
    { name: '쿠키', unit: '개', kind: 'cookie' },
    { name: '사탕', unit: '개', kind: 'candy' },
    { name: '구슬', unit: '개', kind: 'ball' },
    { name: '연필', unit: '자루', kind: 'pencil' },
    { name: '풍선', unit: '개', kind: 'balloon' }
  ];

  function uniqueChoices(rng, correct, candidates) {
    const set = [String(correct)];
    candidates.forEach(function (c) {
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

  const templates = [
    /* ======================== LV.1 개념문제 (12종) ======================== */
    {
      id: 'u12_2_lv1_tens_add_v',
      lessonIds: ['1-2-u2-l1'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a10 = rng.int(1, 7);
        const b10 = rng.int(1, 9 - a10);
        const a = a10 * 10;
        const b = b10 * 10;
        const ans = a + b;
        return {
          fp: 'u12_2_tav_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l1',
          sourceTag: '교과서 개념',
          prompt: '세로셈을 계산해 보세요.',
          speechText: a + ' 더하기 ' + b + '는 얼마인가요?',
          visual: { type: 'vertical-calc', op: '+', a: a, b: b },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '10개씩 묶음이 몇 개인지 세어 더해 보세요.',
            '10개씩 묶음 ' + a10 + '개와 ' + b10 + '개를 더하면 ' + (a10 + b10) + '개예요.',
            a + ' + ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: '10개씩 묶음 ' + a10 + '개와 ' + b10 + '개를 더하면 ' + (a10 + b10) + '개이므로 ' + ans + '입니다.',
          parentTip: '일의 자리 0은 그대로 0이 되고, 십의 자리 숫자끼리만 더하면 된다는 점을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u12_2_lv1_tens_sub_h',
      lessonIds: ['1-2-u2-l1'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a10 = rng.int(3, 9);
        const b10 = rng.int(1, a10 - 1);
        const a = a10 * 10;
        const b = b10 * 10;
        const ans = a - b;
        return {
          fp: 'u12_2_tsh_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l1',
          sourceTag: '교과서 개념',
          prompt: '몇십에서 몇십을 빼 보세요.',
          speechText: a + ' 빼기 ' + b + '는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '10개씩 묶음 ' + a10 + '개에서 ' + b10 + '개를 덜어 내 보세요.',
            a10 + ' − ' + b10 + ' = ' + (a10 - b10) + '이므로 10개씩 묶음이 ' + (a10 - b10) + '개 남아요.',
            a + ' − ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: a10 + ' − ' + b10 + ' = ' + (a10 - b10) + '이므로 ' + a + ' − ' + b + ' = ' + ans + '입니다.',
          parentTip: '‘70 − 30’은 ‘7 − 3 = 4’를 떠올린 뒤 뒤에 0을 붙이면 쉽다고 알려 주세요.'
        };
      }
    },
    {
      id: 'u12_2_lv1_tens_model',
      lessonIds: ['1-2-u2-l1'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const isAdd = rng.bool();
        if (isAdd) {
          const a10 = rng.int(1, 5);
          const b10 = rng.int(1, 9 - a10);
          const ans = (a10 + b10) * 10;
          return {
            fp: 'u12_2_tm_a_' + a10 + '_' + b10,
            lessonId: (ctx && ctx.lessonId) || '1-2-u2-l1',
            sourceTag: '교과서 개념',
            prompt: '그림의 수에 10개씩 묶음 <b>' + b10 + '개(' + (b10 * 10) + ')</b>를 더하면 얼마일까요?',
            speechText: '그림의 수에 ' + (b10 * 10) + '을 더하면 얼마인가요?',
            visual: { type: 'tens-ones', tens: a10, ones: 0, labels: true },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: [
              '그림에는 10개씩 묶음이 ' + a10 + '개(' + (a10 * 10) + ') 있어요.',
              '10개씩 묶음 ' + a10 + '개와 ' + b10 + '개를 합하면 모두 ' + (a10 + b10) + '개예요.',
              (a10 * 10) + ' + ' + (b10 * 10) + ' = ' + ans + '이에요!'
            ],
            explanation: '10개씩 묶음 ' + a10 + '개(' + (a10 * 10) + ')에 ' + b10 + '개(' + (b10 * 10) + ')를 더하면 ' + ans + '입니다.',
            parentTip: '10개씩 묶음 막대 그림을 손으로 세어 보며 덧셈과 연결해 주세요.'
          };
        } else {
          const a10 = rng.int(4, 9);
          const b10 = rng.int(1, a10 - 1);
          const ans = (a10 - b10) * 10;
          return {
            fp: 'u12_2_tm_s_' + a10 + '_' + b10,
            lessonId: (ctx && ctx.lessonId) || '1-2-u2-l1',
            sourceTag: '교과서 개념',
            prompt: '그림의 수에서 10개씩 묶음 <b>' + b10 + '개(' + (b10 * 10) + ')</b>를 빼면 얼마일까요?',
            speechText: '그림의 수에서 ' + (b10 * 10) + '을 빼면 얼마인가요?',
            visual: { type: 'tens-ones', tens: a10, ones: 0, labels: true },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: [
              '그림에는 10개씩 묶음이 ' + a10 + '개(' + (a10 * 10) + ') 있어요.',
              '그중 ' + b10 + '개를 빼면 ' + (a10 - b10) + '개가 남아요.',
              (a10 * 10) + ' − ' + (b10 * 10) + ' = ' + ans + '이에요!'
            ],
            explanation: (a10 * 10) + '에서 ' + (b10 * 10) + '을 빼면 10개씩 묶음이 ' + (a10 - b10) + '개 남으므로 ' + ans + '입니다.',
            parentTip: '그림에서 뺄 묶음 수만큼 손가락으로 가리고 남은 묶음을 세어 보게 하세요.'
          };
        }
      }
    },
    {
      id: 'u12_2_lv1_2d1d_add_v',
      lessonIds: ['1-2-u2-l2'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a10 = rng.int(1, 9);
        const a1 = rng.int(0, 8);
        const b = rng.int(1, 9 - a1);
        const a = a10 * 10 + a1;
        const ans = a + b;
        return {
          fp: 'u12_2_21av_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l2',
          sourceTag: '교과서 개념',
          prompt: '세로셈을 계산해 보세요.',
          speechText: a + ' 더하기 ' + b + '는 얼마인가요?',
          visual: { type: 'vertical-calc', op: '+', a: a, b: b },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '10개씩 묶음 ' + a10 + '개는 그대로 두고 낱개끼리 더해요.',
            '일의 자리: ' + a1 + ' + ' + b + ' = ' + (a1 + b),
            a + ' + ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: '일의 자리 ' + a1 + ' + ' + b + ' = ' + (a1 + b) + '이고 십의 자리는 ' + a10 + '이므로 ' + ans + '입니다.',
          parentTip: '한 자리 수를 더할 때 십의 자리 아래가 아닌 일의 자리 아래에 줄을 맞추는지 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_2_lv1_2d1d_sub_h',
      lessonIds: ['1-2-u2-l2'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a10 = rng.int(1, 9);
        const a1 = rng.int(2, 9);
        const b = rng.int(1, a1);
        const a = a10 * 10 + a1;
        const ans = a - b;
        return {
          fp: 'u12_2_21sh_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l2',
          sourceTag: '교과서 개념',
          prompt: '빈칸에 알맞은 수를 써넣으세요.',
          speechText: a + ' 빼기 ' + b + '는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '10개씩 묶음 ' + a10 + '개는 그대로 두고 낱개에서 빼요.',
            '낱개 ' + a1 + ' − ' + b + ' = ' + (a1 - b),
            a + ' − ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: '일의 자리 ' + a1 + ' − ' + b + ' = ' + (a1 - b) + '이고 십의 자리 ' + a10 + '은 그대로이므로 ' + ans + '입니다.',
          parentTip: '낱개끼리만 빼고 십의 자리는 그대로 둔다는 점을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u12_2_lv1_2d2d_add_v',
      lessonIds: ['1-2-u2-l3'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a10 = rng.int(1, 7);
        const b10 = rng.int(1, 9 - a10);
        const a1 = rng.int(1, 8);
        const b1 = rng.int(1, 9 - a1);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a + b;
        return {
          fp: 'u12_2_22av_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l3',
          sourceTag: '교과서 개념',
          prompt: '자리를 맞추어 세로셈을 계산해 보세요.',
          speechText: a + ' 더하기 ' + b + '는 얼마인가요?',
          visual: { type: 'vertical-calc', op: '+', a: a, b: b },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리부터 먼저 더해요: ' + a1 + ' + ' + b1 + ' = ' + (a1 + b1),
            '십의 자리를 더해요: ' + a10 + ' + ' + b10 + ' = ' + (a10 + b10),
            a + ' + ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: '일의 자리 ' + a1 + ' + ' + b1 + ' = ' + (a1 + b1) + ', 십의 자리 ' + a10 + ' + ' + b10 + ' = ' + (a10 + b10) + '이므로 ' + ans + '입니다.',
          parentTip: '일의 자리와 십의 자리를 각각 세로로 줄 맞추어 더하는 연습을 해 보세요.'
        };
      }
    },
    {
      id: 'u12_2_lv1_2d2d_sub_v',
      lessonIds: ['1-2-u2-l3'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const b10 = rng.int(1, 7);
        const a10 = rng.int(b10 + 1, 9);
        const b1 = rng.int(1, 8);
        const a1 = rng.int(b1, 9);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a - b;
        return {
          fp: 'u12_2_22sv_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l3',
          sourceTag: '교과서 개념',
          prompt: '자리를 맞추어 세로셈을 계산해 보세요.',
          speechText: a + ' 빼기 ' + b + '는 얼마인가요?',
          visual: { type: 'vertical-calc', op: '−', a: a, b: b },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리부터 먼저 빼요: ' + a1 + ' − ' + b1 + ' = ' + (a1 - b1),
            '십의 자리를 빼요: ' + a10 + ' − ' + b10 + ' = ' + (a10 - b10),
            a + ' − ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: '일의 자리 ' + a1 + ' − ' + b1 + ' = ' + (a1 - b1) + ', 십의 자리 ' + a10 + ' − ' + b10 + ' = ' + (a10 - b10) + '이므로 ' + ans + '입니다.',
          parentTip: '항상 일의 자리부터 먼저 빼는 습관을 들이면 나중에 받아내림을 배울 때 도움이 됩니다.'
        };
      }
    },
    {
      id: 'u12_2_lv1_three_add',
      lessonIds: ['1-2-u2-l4'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a = rng.int(1, 5);
        const b = rng.int(1, 7 - a);
        const c = rng.int(1, 9 - a - b);
        const mid = a + b;
        const ans = mid + c;
        return {
          fp: 'u12_2_3a_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l4',
          sourceTag: '교과서 개념',
          prompt: '앞에서부터 차례대로 계산해 보세요.',
          speechText: a + ' 더하기 ' + b + ' 더하기 ' + c + '는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' + ' + c + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 앞의 두 수 ' + a + ' + ' + b + '를 계산해요.',
            a + ' + ' + b + ' = ' + mid + '이에요.',
            mid + ' + ' + c + ' = ' + ans + '이에요!'
          ],
          explanation: '앞에서부터 차례로 계산하면 ' + a + ' + ' + b + ' = ' + mid + ', ' + mid + ' + ' + c + ' = ' + ans + '입니다.',
          parentTip: '앞의 두 수 아래에 선으로 묶어 중간 답(' + mid + ')을 적어 두고 다음 수를 더하게 하세요.'
        };
      }
    },
    {
      id: 'u12_2_lv1_three_sub',
      lessonIds: ['1-2-u2-l4'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a = rng.int(5, 9);
        const b = rng.int(1, a - 2);
        const c = rng.int(1, a - b);
        const mid = a - b;
        const ans = mid - c;
        return {
          fp: 'u12_2_3s_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l4',
          sourceTag: '교과서 개념',
          prompt: '앞에서부터 차례대로 빼 보세요.',
          speechText: a + ' 빼기 ' + b + ' 빼기 ' + c + '는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' − ' + c + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 앞의 두 수 ' + a + ' − ' + b + '를 계산해요.',
            a + ' − ' + b + ' = ' + mid + '이에요.',
            mid + ' − ' + c + ' = ' + ans + '이에요!'
          ],
          explanation: '앞에서부터 차례로 계산하면 ' + a + ' − ' + b + ' = ' + mid + ', ' + mid + ' − ' + c + ' = ' + ans + '입니다.',
          parentTip: '세 수의 뺄셈도 앞에서부터 차례로 두 수씩 빼야 합니다.'
        };
      }
    },
    {
      id: 'u12_2_lv1_make10_frame',
      lessonIds: ['1-2-u2-l5'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(1, 9);
        const ans = 10 - a;
        const kind = rng.pick(['dot', 'apple', 'star', 'cookie']);
        return {
          fp: 'u12_2_m10f_' + a + '_' + kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l5',
          sourceTag: '교과서 개념',
          prompt: '10칸 틀을 모두 채워 <b>10</b>을 만들려면 몇 개를 더 그려야 할까요?',
          speechText: a + '개에 몇 개를 더하면 10이 되나요?',
          visual: { type: 'ten-frame', filled: a, total: 10, kind: kind },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans) + '개',
          answerUnit: '개',
          hints: [
            '10칸 틀에서 비어 있는 칸이 몇 칸인지 세어 보세요.',
            a + ' + □ = 10이에요.',
            ans + '개를 더 채우면 10이 돼요!'
          ],
          explanation: '10칸 틀에 ' + a + '개가 채워져 있으므로 빈칸 ' + ans + '개를 더 채우면 10이 됩니다.',
          parentTip: '10칸 틀의 빈칸을 세며 ‘' + a + '과 ' + ans + '이 모이면 10’임을 눈으로 익히게 하세요.'
        };
      }
    },
    {
      id: 'u12_2_lv1_sub10_frame',
      lessonIds: ['1-2-u2-l5'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const b = rng.int(1, 9);
        const ans = 10 - b;
        return {
          fp: 'u12_2_s10_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l5',
          sourceTag: '교과서 개념',
          prompt: '10에서 빼기를 해 보세요.',
          speechText: '10 빼기 ' + b + '는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>10 − ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '10을 ' + b + '과 어떤 수로 가를 수 있을까요?',
            b + '와 모아서 10이 되는 짝꿍 수를 떠올려 보세요.',
            '10 − ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: '10은 ' + b + '과 ' + ans + '으로 가를 수 있으므로 10 − ' + b + ' = ' + ans + '입니다.',
          parentTip: '10에서 빼기는 10의 짝꿍 수(' + b + '과 ' + ans + ')를 떠올리면 바로 답이 나옵니다.'
        };
      }
    },
    {
      id: 'u12_2_lv1_make10_partwhole',
      lessonIds: ['1-2-u2-l5'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(1, 9);
        const ans = 10 - a;
        const hideLeft = rng.bool();
        const mode = rng.pick(['모으기', '가르기']);
        return {
          fp: 'u12_2_m10pw_' + a + '_' + (hideLeft ? 'L' : 'R') + '_' + mode,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l5',
          sourceTag: '교과서 개념',
          prompt: mode === '모으기'
            ? '두 수를 모아 <b>10</b>을 만들려고 합니다. <b>?</b>에 알맞은 수는 얼마일까요?'
            : '<b>10</b>을 두 수로 가르기 했습니다. <b>?</b>에 알맞은 수는 얼마일까요?',
          speechText: '10과 ' + a + '의 짝이 되는 수는 얼마인가요?',
          visual: { type: 'part-whole', whole: 10, a: hideLeft ? null : a, b: hideLeft ? a : null },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '위쪽의 큰 수 10은 아래 두 수의 합과 같아요.',
            a + '과 더해서 10이 되는 수를 찾아보세요.',
            '정답은 ' + ans + '이에요!'
          ],
          explanation: a + ' + ' + ans + ' = 10이므로 빈칸에 알맞은 수는 ' + ans + '입니다.',
          parentTip: '10의 가르기·모으기는 앞으로 받아올림과 받아내림의 기초가 되니 짝꿍 수를 꼭 외우게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_2_lv1_word_add',
      lessonIds: ['1-2-u2-l6'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const item = rng.pick(ITEMS);
        const a10 = rng.int(1, 6);
        const b10 = rng.int(1, 9 - a10);
        const a1 = rng.int(1, 7);
        const b1 = rng.int(1, 9 - a1);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a + b;
        return {
          fp: 'u12_2_wa_' + a + '_' + b + '_' + item.name,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l6',
          sourceTag: '교과서 개념',
          prompt: name + ko.j(name, '이가/가') + ' ' + item.name + ' <b>' + a + item.unit + '</b>를 가지고 있었는데, <b>' + b + item.unit + '</b>를 더 받았습니다. ' + item.name + '는 모두 몇 ' + item.unit + '일까요?',
          speechText: name + '가 ' + item.name + ' ' + a + item.unit + '에서 ' + b + item.unit + '를 더 받으면 모두 몇 ' + item.unit + '인가요?',
          visual: { type: 'tens-ones', tens: a10, ones: a1, labels: true },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans) + item.unit,
          answerUnit: item.unit,
          hints: [
            '모두 몇 ' + item.unit + '인지 물었으므로 덧셈식 ' + a + ' + ' + b + '을 세워요.',
            '낱개 ' + a1 + ' + ' + b1 + ' = ' + (a1 + b1) + ', 묶음 ' + a10 + ' + ' + b10 + ' = ' + (a10 + b10),
            '모두 ' + ans + item.unit + '예요!'
          ],
          explanation: a + ' + ' + b + ' = ' + ans + '이므로 모두 ' + ans + item.unit + '입니다.',
          parentTip: '‘더 받았다’, ‘모두 몇 개’ 같은 말을 보고 덧셈식을 세우도록 지도해 주세요.'
        };
      }
    },
    {
      id: 'u12_2_lv1_word_sub',
      lessonIds: ['1-2-u2-l6'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const item = rng.pick(ITEMS);
        const b10 = rng.int(1, 6);
        const a10 = rng.int(b10 + 1, 9);
        const b1 = rng.int(1, 7);
        const a1 = rng.int(b1, 9);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a - b;
        return {
          fp: 'u12_2_ws_' + a + '_' + b + '_' + item.name,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l6',
          sourceTag: '교과서 개념',
          prompt: name + ko.j(name, '이/가') + ' ' + item.name + ' <b>' + a + item.unit + '</b> 중에서 <b>' + b + item.unit + '</b>를 친구에게 주었습니다. 남은 ' + item.name + '는 몇 ' + item.unit + '일까요?',
          speechText: name + '가 ' + item.name + ' ' + a + item.unit + ' 중에서 ' + b + item.unit + '를 주면 남은 것은 몇 ' + item.unit + '인가요?',
          visual: { type: 'tens-ones', tens: a10, ones: a1, labels: true },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans) + item.unit,
          answerUnit: item.unit,
          hints: [
            '남은 개수를 물었으므로 뺄셈식 ' + a + ' − ' + b + '을 세워요.',
            '낱개 ' + a1 + ' − ' + b1 + ' = ' + (a1 - b1) + ', 묶음 ' + a10 + ' − ' + b10 + ' = ' + (a10 - b10),
            '남은 것은 ' + ans + item.unit + '예요!'
          ],
          explanation: a + ' − ' + b + ' = ' + ans + '이므로 ' + ans + item.unit + '가 남습니다.',
          parentTip: '‘주었다’, ‘남은 것은 몇 개’를 보고 뺄셈식을 세우는 연습을 해 보세요.'
        };
      }
    },

    /* ======================== LV.2 유형문제 (14종) ======================== */
    {
      id: 'u12_2_lv2_tens_sub_v',
      lessonIds: ['1-2-u2-l1'],
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a10 = rng.int(3, 9);
        const b10 = rng.int(1, a10 - 1);
        const a = a10 * 10;
        const b = b10 * 10;
        const ans = a - b;
        return {
          fp: 'u12_2_tsv_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l1',
          sourceTag: '수학익힘 유형',
          prompt: '세로셈을 계산해 보세요.',
          speechText: a + ' 빼기 ' + b + '는 얼마인가요?',
          visual: { type: 'vertical-calc', op: '−', a: a, b: b },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리는 0 − 0 = 0이에요.',
            '십의 자리는 ' + a10 + ' − ' + b10 + ' = ' + (a10 - b10) + '이에요.',
            a + ' − ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: '일의 자리 0 − 0 = 0, 십의 자리 ' + a10 + ' − ' + b10 + ' = ' + (a10 - b10) + '이므로 ' + ans + '입니다.',
          parentTip: '세로셈에서도 몇십끼리 뺄 때는 십의 자리 숫자만 빼고 일의 자리에 0을 쓰면 됩니다.'
        };
      }
    },
    {
      id: 'u12_2_lv2_tens_blank',
      lessonIds: ['1-2-u2-l1'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const isAdd = rng.bool();
        if (isAdd) {
          const a10 = rng.int(1, 6);
          const b10 = rng.int(1, 9 - a10);
          const a = a10 * 10;
          const b = b10 * 10;
          const sum = a + b;
          return {
            fp: 'u12_2_tb_a_' + a + '_' + sum,
            lessonId: (ctx && ctx.lessonId) || '1-2-u2-l1',
            sourceTag: '수학익힘 유형',
            prompt: '<b>□</b> 안에 알맞은 수를 구해 보세요.',
            speechText: a + ' 더하기 네모는 ' + sum + '일 때 네모는 얼마인가요?',
            visual: { type: 'formula-card', html: '<b>' + a + ' +</b> <span class="inline-blank"></span> <b>= ' + sum + '</b>' },
            inputType: 'keypad',
            answer: String(b),
            answerDisplay: String(b),
            hints: [
              '10개씩 묶음이 ' + a10 + '개에서 몇 개가 더 늘어나면 ' + (a10 + b10) + '개가 될까요?',
              sum + ' − ' + a + '을 계산해 보세요.',
              '□ = ' + b + '이에요!'
            ],
            explanation: a10 + ' + ' + b10 + ' = ' + (a10 + b10) + '이므로 □ 안에 알맞은 수는 ' + b + '입니다.',
            parentTip: '‘□ 안에 알맞은 수’는 뺄셈(' + sum + ' − ' + a + ')으로 구하거나 묶음 개수를 세어 찾게 하세요.'
          };
        } else {
          const a10 = rng.int(4, 9);
          const b10 = rng.int(1, a10 - 1);
          const a = a10 * 10;
          const b = b10 * 10;
          const diff = a - b;
          return {
            fp: 'u12_2_tb_s_' + a + '_' + diff,
            lessonId: (ctx && ctx.lessonId) || '1-2-u2-l1',
            sourceTag: '수학익힘 유형',
            prompt: '<b>□</b> 안에 알맞은 수를 구해 보세요.',
            speechText: a + ' 빼기 네모는 ' + diff + '일 때 네모는 얼마인가요?',
            visual: { type: 'formula-card', html: '<b>' + a + ' −</b> <span class="inline-blank"></span> <b>= ' + diff + '</b>' },
            inputType: 'keypad',
            answer: String(b),
            answerDisplay: String(b),
            hints: [
              '10개씩 묶음 ' + a10 + '개에서 몇 개를 빼면 ' + (a10 - b10) + '개가 남을까요?',
              a + ' − ' + diff + '을 계산해 보세요.',
              '□ = ' + b + '이에요!'
            ],
            explanation: a + ' − ' + b + ' = ' + diff + '이므로 □ 안에 알맞은 수는 ' + b + '입니다.',
            parentTip: '원래 수(' + a + ')에서 남은 수(' + diff + ')를 빼면 뺀 수(' + b + ')가 나옵니다.'
          };
        }
      }
    },
    {
      id: 'u12_2_lv2_2d1d_add_h',
      lessonIds: ['1-2-u2-l2'],
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a10 = rng.int(1, 9);
        const a1 = rng.int(0, 8);
        const b = rng.int(1, 9 - a1);
        const a = a10 * 10 + a1;
        const ans = a + b;
        return {
          fp: 'u12_2_21ah_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l2',
          sourceTag: '수학익힘 유형',
          prompt: '가로셈을 계산해 보세요.',
          speechText: a + ' 더하기 ' + b + '는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리 숫자끼리 먼저 더해 보세요.',
            a1 + ' + ' + b + ' = ' + (a1 + b) + '이고, 십의 자리는 ' + a10 + ' 그대로예요.',
            a + ' + ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: '일의 자리 ' + a1 + ' + ' + b + ' = ' + (a1 + b) + '이므로 ' + a + ' + ' + b + ' = ' + ans + '입니다.',
          parentTip: '가로셈에서도 십의 자리와 일의 자리를 구분해서 낱개끼리 더하도록 지도해 주세요.'
        };
      }
    },
    {
      id: 'u12_2_lv2_2d1d_sub_v',
      lessonIds: ['1-2-u2-l2'],
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a10 = rng.int(1, 9);
        const a1 = rng.int(2, 9);
        const b = rng.int(1, a1);
        const a = a10 * 10 + a1;
        const ans = a - b;
        return {
          fp: 'u12_2_21sv_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l2',
          sourceTag: '수학익힘 유형',
          prompt: '세로셈을 계산해 보세요.',
          speechText: a + ' 빼기 ' + b + '는 얼마인가요?',
          visual: { type: 'vertical-calc', op: '−', a: a, b: b },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리 ' + a1 + '에서 ' + b + '를 빼요.',
            a1 + ' − ' + b + ' = ' + (a1 - b) + '이고 십의 자리 ' + a10 + '은 그대로예요.',
            a + ' − ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: '일의 자리 ' + a1 + ' − ' + b + ' = ' + (a1 - b) + '이므로 ' + a + ' − ' + b + ' = ' + ans + '입니다.',
          parentTip: '세로셈에서 한 자리 수가 일의 자리 아래에 놓였는지 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_2_lv2_2d1d_blank_choice',
      lessonIds: ['1-2-u2-l2'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a10 = rng.int(2, 8);
        const a1 = rng.int(1, 7);
        const b = rng.int(1, 9 - a1);
        const a = a10 * 10 + a1;
        const sum = a + b;
        const isAdd = rng.bool();
        if (isAdd) {
          const choices = uniqueChoices(rng, b, [b + 1, b > 1 ? b - 1 : b + 2, b + 10]);
          return {
            fp: 'u12_2_21bc_a_' + a + '_' + b,
            lessonId: (ctx && ctx.lessonId) || '1-2-u2-l2',
            sourceTag: '수학익힘 유형',
            prompt: '<b>□</b> 안에 알맞은 수를 골라 보세요.',
            speechText: a + ' 더하기 네모는 ' + sum + '일 때 네모 안에 알맞은 수는 무엇인가요?',
            visual: { type: 'formula-card', html: '<b>' + a + ' +</b> <span class="inline-blank"></span> <b>= ' + sum + '</b>' },
            inputType: 'choice',
            choices: choices,
            answer: String(b),
            answerDisplay: String(b),
            hints: [
              '십의 자리는 ' + a10 + '으로 같으니 일의 자리만 비교해 보세요.',
              a1 + ' + □ = ' + (a1 + b) + '이에요.',
              '정답은 ' + b + '이에요!'
            ],
            explanation: '일의 자리에서 ' + a1 + ' + ' + b + ' = ' + (a1 + b) + '이므로 □ = ' + b + '입니다.',
            parentTip: '두 수의 십의 자리가 같을 때는 일의 자리 차이만 보면 금방 구할 수 있어요.'
          };
        } else {
          const choices = uniqueChoices(rng, sum, [sum - 1, sum + 1, sum - 10]);
          return {
            fp: 'u12_2_21bc_s_' + sum + '_' + b,
            lessonId: (ctx && ctx.lessonId) || '1-2-u2-l2',
            sourceTag: '수학익힘 유형',
            prompt: '<b>□</b> 안에 알맞은 수를 골라 보세요.',
            speechText: '네모 빼기 ' + b + '는 ' + a + '일 때 네모 안에 알맞은 수는 무엇인가요?',
            visual: { type: 'formula-card', html: '<span class="inline-blank"></span> <b>− ' + b + ' = ' + a + '</b>' },
            inputType: 'choice',
            choices: choices,
            answer: String(sum),
            answerDisplay: String(sum),
            hints: [
              '어떤 수에서 ' + b + '를 빼서 ' + a + '가 되었어요.',
              '거꾸로 ' + a + '에 ' + b + '를 더하면 원래 수를 구할 수 있어요.',
              a + ' + ' + b + ' = ' + sum + '이에요!'
            ],
            explanation: a + ' + ' + b + ' = ' + sum + '이므로 □ 안에 알맞은 수는 ' + sum + '입니다.',
            parentTip: '‘□ − ' + b + ' = ' + a + '’처럼 앞의 수가 빈칸일 때는 두 수를 더해서 구합니다.'
          };
        }
      }
    },
    {
      id: 'u12_2_lv2_2d2d_add_h',
      lessonIds: ['1-2-u2-l3'],
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a10 = rng.int(1, 7);
        const b10 = rng.int(1, 9 - a10);
        const a1 = rng.int(1, 8);
        const b1 = rng.int(1, 9 - a1);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a + b;
        return {
          fp: 'u12_2_22ah_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l3',
          sourceTag: '수학익힘 유형',
          prompt: '가로셈을 계산해 보세요.',
          speechText: a + ' 더하기 ' + b + '는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리는 일의 자리끼리, 십의 자리는 십의 자리끼리 더해요.',
            '일의 자리 ' + a1 + ' + ' + b1 + ' = ' + (a1 + b1) + ', 십의 자리 ' + a10 + ' + ' + b10 + ' = ' + (a10 + b10),
            a + ' + ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: '일의 자리끼리 더하면 ' + (a1 + b1) + ', 십의 자리끼리 더하면 ' + (a10 + b10) + '이므로 ' + ans + '입니다.',
          parentTip: '가로셈이 헷갈릴 때는 공책에 세로셈으로 옮겨 적어 계산해도 좋습니다.'
        };
      }
    },
    {
      id: 'u12_2_lv2_2d2d_sub_h',
      lessonIds: ['1-2-u2-l3'],
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const b10 = rng.int(1, 7);
        const a10 = rng.int(b10 + 1, 9);
        const b1 = rng.int(1, 8);
        const a1 = rng.int(b1, 9);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a - b;
        return {
          fp: 'u12_2_22sh_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l3',
          sourceTag: '수학익힘 유형',
          prompt: '가로셈을 계산해 보세요.',
          speechText: a + ' 빼기 ' + b + '는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리는 일의 자리끼리, 십의 자리는 십의 자리끼리 빼요.',
            '일의 자리 ' + a1 + ' − ' + b1 + ' = ' + (a1 - b1) + ', 십의 자리 ' + a10 + ' − ' + b10 + ' = ' + (a10 - b10),
            a + ' − ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: '일의 자리 ' + a1 + ' − ' + b1 + ' = ' + (a1 - b1) + ', 십의 자리 ' + a10 + ' − ' + b10 + ' = ' + (a10 - b10) + '이므로 ' + ans + '입니다.',
          parentTip: '같은 자리끼리 선으로 연결해 빼면 실수를 줄일 수 있어요.'
        };
      }
    },
    {
      id: 'u12_2_lv2_2d2d_match_choice',
      lessonIds: ['1-2-u2-l3'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const a10 = rng.int(1, 4);
        const b10 = rng.int(1, 9 - a10);
        const a1 = rng.int(1, 5);
        const b1 = rng.int(1, 9 - a1);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const target = a + b;
        const c10 = rng.int(1, Math.floor(target / 10) - 1);
        const c1 = rng.int(0, target % 10);
        const c = c10 * 10 + c1;
        const d = target - c;
        const correctExpr = c + ' + ' + d;
        const w1 = (c + 10 <= 99 ? c + 10 : c - 10) + ' + ' + d;
        const w2 = c + ' + ' + (d + 1 <= 99 ? d + 1 : d - 1);
        const w3 = (c + 1) + ' + ' + (d + 1);
        const choices = uniqueChoices(rng, correctExpr, [w1, w2, w3]);
        return {
          fp: 'u12_2_22mc_' + a + '_' + b + '_' + c + '_' + d,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l3',
          sourceTag: '수학익힘 유형',
          prompt: '<b>' + a + ' + ' + b + '</b>와 계산 결과가 같은 식을 찾아보세요.',
          speechText: a + ' 더하기 ' + b + '와 계산 결과가 같은 식을 고르세요.',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' = ?</b>' },
          inputType: 'choice',
          choices: choices,
          answer: correctExpr,
          answerDisplay: correctExpr,
          hints: [
            '먼저 ' + a + ' + ' + b + '의 값을 구해 보세요.',
            a + ' + ' + b + ' = ' + target + '이에요. 보기 중 값이 ' + target + '인 식을 찾아요.',
            correctExpr + ' = ' + target + '이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + target + '이고, ' + correctExpr + ' = ' + target + '으로 같습니다.',
          parentTip: '모든 보기를 다 계산할 때 일의 자리부터 먼저 확인하면 답이 아닌 보기를 빨리 걸러낼 수 있어요.'
        };
      }
    },
    {
      id: 'u12_2_lv2_three_mix',
      lessonIds: ['1-2-u2-l4'],
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const addFirst = rng.bool();
        let a, b, c, mid, ans, expr, speech;
        if (addFirst) {
          a = rng.int(2, 5);
          b = rng.int(1, 9 - a);
          mid = a + b;
          c = rng.int(1, mid);
          ans = mid - c;
          expr = a + ' + ' + b + ' − ' + c;
          speech = a + ' 더하기 ' + b + ' 빼기 ' + c + '는 얼마인가요?';
        } else {
          a = rng.int(4, 9);
          b = rng.int(1, a - 1);
          mid = a - b;
          c = rng.int(1, 9 - mid);
          ans = mid + c;
          expr = a + ' − ' + b + ' + ' + c;
          speech = a + ' 빼기 ' + b + ' 더하기 ' + c + '는 얼마인가요?';
        }
        return {
          fp: 'u12_2_3mx_' + expr,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l4',
          sourceTag: '수학익힘 유형',
          prompt: '앞에서부터 차례대로 계산해 보세요.',
          speechText: speech,
          visual: { type: 'formula-card', html: '<b>' + expr + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '덧셈과 뺄셈이 섞여 있어도 앞에서부터 차례대로 계산해요.',
            '앞의 두 수를 계산하면 ' + mid + '이에요.',
            '이어서 계산하면 ' + ans + '이에요!'
          ],
          explanation: '앞의 두 수의 결과는 ' + mid + '이고, 이어서 계산하면 ' + ans + '입니다.',
          parentTip: '더하기와 빼기 기호가 바뀔 때 헷갈리지 않도록 손가락으로 기호를 짚으며 계산하게 하세요.'
        };
      }
    },
    {
      id: 'u12_2_lv2_three_blank_choice',
      lessonIds: ['1-2-u2-l4'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(1, 4);
        const b = rng.int(1, 4);
        const c = rng.int(1, 9 - a - b);
        const sum = a + b + c;
        const choices = uniqueChoices(rng, b, [b + 1, b > 1 ? b - 1 : b + 2, b + 3]);
        return {
          fp: 'u12_2_3bc_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l4',
          sourceTag: '수학익힘 유형',
          prompt: '<b>□</b> 안에 알맞은 수를 골라 보세요.',
          speechText: a + ' 더하기 네모 더하기 ' + c + '는 ' + sum + '일 때 네모는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' +</b> <span class="inline-blank"></span> <b>+ ' + c + ' = ' + sum + '</b>' },
          inputType: 'choice',
          choices: choices,
          answer: String(b),
          answerDisplay: String(b),
          hints: [
            '먼저 알고 있는 두 수 ' + a + '와 ' + c + '를 더해 보세요.',
            a + ' + ' + c + ' = ' + (a + c) + '이에요. ' + sum + '이 되려면 얼마가 더 필요할까요?',
            '□ = ' + b + '이에요!'
          ],
          explanation: a + ' + ' + c + ' = ' + (a + c) + '이고, ' + (a + c) + ' + ' + b + ' = ' + sum + '이므로 □ = ' + b + '입니다.',
          parentTip: '모두 더하는 식에서는 알고 있는 두 수(' + a + ', ' + c + ')를 먼저 더한 뒤 남은 수를 찾으면 쉬워요.'
        };
      }
    },
    {
      id: 'u12_2_lv2_make10_pair_choice',
      lessonIds: ['1-2-u2-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(1, 9);
        const b = 10 - a;
        const correct = a + ' + ' + b;
        const w1 = a + ' + ' + (b > 1 ? b - 1 : b + 1);
        const w2 = (a < 9 ? a + 1 : a - 1) + ' + ' + b;
        const w3 = (a < 9 ? a + 1 : a - 2) + ' + ' + (b > 2 ? b - 2 : b + 2);
        const choices = uniqueChoices(rng, correct, [w1, w2, w3]);
        return {
          fp: 'u12_2_m10pc_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l5',
          sourceTag: '수학익힘 유형',
          prompt: '합이 <b>10</b>이 되는 덧셈식을 골라 보세요.',
          speechText: '더해서 10이 되는 덧셈식을 고르세요.',
          visual: { type: 'formula-card', html: '<b>합이 10인 식 찾기</b>' },
          inputType: 'choice',
          choices: choices,
          answer: correct,
          answerDisplay: correct,
          hints: [
            '10이 되는 짝꿍 수(1과 9, 2와 8, 3과 7, 4와 6, 5와 5)를 떠올려 보세요.',
            '보기 중 두 수를 더했을 때 10이 되는 식을 찾아요.',
            correct + ' = 10이에요!'
          ],
          explanation: a + ' + ' + b + ' = 10이므로 정답은 ' + correct + '입니다.',
          parentTip: '10이 되는 짝꿍 수를 바로바로 말할 수 있을 때까지 연습하면 큰 도움이 됩니다.'
        };
      }
    },
    {
      id: 'u12_2_lv2_three_make10',
      lessonIds: ['1-2-u2-l5'],
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a = rng.int(1, 9);
        const b = 10 - a;
        const c = rng.int(1, 9);
        const ans = 10 + c;
        const order = rng.int(0, 2);
        let nums;
        if (order === 0) nums = [a, b, c];
        else if (order === 1) nums = [a, c, b];
        else nums = [c, a, b];
        const expr = nums[0] + ' + ' + nums[1] + ' + ' + nums[2];
        return {
          fp: 'u12_2_3m10_' + nums.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l5',
          sourceTag: '수학익힘 유형',
          prompt: '합이 <b>10</b>이 되는 두 수를 먼저 찾아 계산해 보세요.',
          speechText: nums[0] + ' 더하기 ' + nums[1] + ' 더하기 ' + nums[2] + '는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + expr + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '세 수 중에서 더하면 10이 되는 두 수를 찾아보세요.',
            a + ' + ' + b + ' = 10이에요.',
            '10 + ' + c + ' = ' + ans + '이에요!'
          ],
          explanation: a + '과 ' + b + '를 먼저 더하면 10이고, 10 + ' + c + ' = ' + ans + '입니다.',
          parentTip: '세 수의 덧셈에서 10이 되는 두 수를 동그라미로 묶으면 훨씬 빠르게 계산할 수 있어요.'
        };
      }
    },
    {
      id: 'u12_2_lv2_word_more_less',
      lessonIds: ['1-2-u2-l6'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const n1 = rng.pick(NAMES);
        let n2 = rng.pick(NAMES);
        while (n2 === n1) n2 = rng.pick(NAMES);
        const b10 = rng.int(1, 6);
        const a10 = rng.int(b10 + 1, 9);
        const b1 = rng.int(1, 7);
        const a1 = rng.int(b1, 9);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const diff = a - b;
        const choices = uniqueChoices(rng, diff, [diff + 10, diff + 1, diff > 1 ? diff - 1 : diff + 2]);
        return {
          fp: 'u12_2_wml_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l6',
          sourceTag: '수학익힘 유형',
          prompt: n1 + ko.j(n1, '은/는') + ' 색종이 <b>' + a + '장</b>, ' + n2 + ko.j(n2, '은/는') + ' <b>' + b + '장</b>을 가지고 있습니다. ' + n1 + ko.j(n1, '이/가') + ' ' + n2 + '보다 몇 장 더 많이 가지고 있을까요?',
          speechText: n1 + '는 색종이 ' + a + '장, ' + n2 + '는 ' + b + '장을 가지고 있습니다. ' + n1 + '가 몇 장 더 많이 가지고 있나요?',
          visual: { type: 'compare-box', left: n1 + ' ' + a + '장', right: n2 + ' ' + b + '장' },
          inputType: 'choice',
          choices: choices,
          answer: String(diff),
          answerDisplay: String(diff) + '장',
          hints: [
            '두 수의 차이를 구할 때는 큰 수에서 작은 수를 빼요.',
            a + ' − ' + b + '을 계산해 보세요.',
            diff + '장 더 많아요!'
          ],
          explanation: a + ' − ' + b + ' = ' + diff + '이므로 ' + diff + '장 더 많이 가지고 있습니다.',
          parentTip: '‘누가 몇 개 더 많이’라는 질문은 두 수의 차를 구하는 뺄셈 문제입니다.'
        };
      }
    },
    {
      id: 'u12_2_lv2_reverse_calc',
      lessonIds: ['1-2-u2-l6'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a10 = rng.int(2, 6);
        const b10 = rng.int(1, 9 - a10);
        const a1 = rng.int(1, 7);
        const b1 = rng.int(1, 9 - a1);
        const orig = a10 * 10 + a1;
        const delta = b10 * 10 + b1;
        const res = orig + delta;
        const isSub = rng.bool();
        if (isSub) {
          return {
            fp: 'u12_2_rc_s_' + res + '_' + delta,
            lessonId: (ctx && ctx.lessonId) || '1-2-u2-l6',
            sourceTag: '수학익힘 유형',
            prompt: '어떤 수에서 <b>' + delta + '</b>을 뺐더니 <b>' + orig + '</b>이 되었습니다. 어떤 수는 얼마일까요?',
            speechText: '어떤 수에서 ' + delta + '을 뺐더니 ' + orig + '이 되었습니다. 어떤 수는 얼마인가요?',
            visual: { type: 'formula-card', html: '<span class="inline-blank"></span> <b>− ' + delta + ' = ' + orig + '</b>' },
            inputType: 'keypad',
            answer: String(res),
            answerDisplay: String(res),
            hints: [
              '어떤 수에서 ' + delta + '을 빼서 ' + orig + '이 되었어요.',
              '거꾸로 ' + orig + '에 ' + delta + '을 더해 보세요.',
              orig + ' + ' + delta + ' = ' + res + '이에요!'
            ],
            explanation: '어떤 수는 ' + orig + ' + ' + delta + ' = ' + res + '입니다.',
            parentTip: '식에서 빈칸(□)을 먼저 세워 보면 거꾸로 계산할지 바로 알 수 있어요.'
          };
        } else {
          return {
            fp: 'u12_2_rc_a_' + orig + '_' + delta,
            lessonId: (ctx && ctx.lessonId) || '1-2-u2-l6',
            sourceTag: '수학익힘 유형',
            prompt: '어떤 수에 <b>' + delta + '</b>을 더했더니 <b>' + res + '</b>이 되었습니다. 어떤 수는 얼마일까요?',
            speechText: '어떤 수에 ' + delta + '을 더했더니 ' + res + '이 되었습니다. 어떤 수는 얼마인가요?',
            visual: { type: 'formula-card', html: '<span class="inline-blank"></span> <b>+ ' + delta + ' = ' + res + '</b>' },
            inputType: 'keypad',
            answer: String(orig),
            answerDisplay: String(orig),
            hints: [
              '어떤 수에 ' + delta + '을 더해서 ' + res + '이 되었어요.',
              '거꾸로 ' + res + '에서 ' + delta + '을 빼 보세요.',
              res + ' − ' + delta + ' = ' + orig + '이에요!'
            ],
            explanation: '어떤 수는 ' + res + ' − ' + delta + ' = ' + orig + '입니다.',
            parentTip: '‘더했더니 ~가 되었다’는 거꾸로 빼서 원래 수를 찾습니다.'
          };
        }
      }
    },

    /* ======================== LV.3 응용문제 (7종) ======================== */
    {
      id: 'u12_2_lv3_tens_compare',
      lessonIds: ['1-2-u2-l1'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const a10 = rng.int(2, 5);
        const b10 = rng.int(1, 9 - a10);
        const leftVal = (a10 + b10) * 10;
        const c10 = rng.int(5, 9);
        let d10 = rng.int(1, c10 - 1);
        while ((c10 - d10) * 10 === leftVal) {
          d10 = rng.int(1, c10 - 1);
        }
        const rightVal = (c10 - d10) * 10;
        const leftExpr = (a10 * 10) + ' + ' + (b10 * 10);
        const rightExpr = (c10 * 10) + ' − ' + (d10 * 10);
        const ans = leftVal > rightVal ? '>' : '<';
        return {
          fp: 'u12_2_tc_' + leftExpr + '_' + rightExpr,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l1',
          sourceTag: '응용',
          prompt: '두 식의 크기를 비교하여 <b>○</b> 안에 &gt;, &lt;를 알맞게 고르세요.',
          speechText: (a10 * 10) + ' 더하기 ' + (b10 * 10) + '과 ' + (c10 * 10) + ' 빼기 ' + (d10 * 10) + ' 중 어느 쪽이 더 큰가요?',
          visual: { type: 'compare-box', left: leftExpr, right: rightExpr },
          inputType: 'compare',
          choices: ['>', '<'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '먼저 왼쪽 식 ' + leftExpr + '과 오른쪽 식 ' + rightExpr + '을 각각 계산해요.',
            leftExpr + ' = ' + leftVal + ', ' + rightExpr + ' = ' + rightVal + '이에요.',
            leftVal + ' ' + ans + ' ' + rightVal + '이므로 정답은 ' + ans + '이에요!'
          ],
          explanation: leftExpr + ' = ' + leftVal + ', ' + rightExpr + ' = ' + rightVal + '이므로 ' + leftVal + ' ' + ans + ' ' + rightVal + '입니다.',
          parentTip: '두 식을 비교할 때는 각각의 답을 식 아래에 먼저 적어 두고 크기를 비교하게 하세요.'
        };
      }
    },
    {
      id: 'u12_2_lv3_2d1d_story',
      lessonIds: ['1-2-u2-l2'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const n1 = rng.pick(NAMES);
        const item = rng.pick(ITEMS);
        const a10 = rng.int(2, 7);
        const a1 = rng.int(2, 6);
        const b = rng.int(1, 9 - a1);
        const c = rng.int(1, a1 + b - 1);
        const a = a10 * 10 + a1;
        const mid = a + b;
        const ans = mid - c;
        return {
          fp: 'u12_2_21st_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l2',
          sourceTag: '응용',
          prompt: n1 + ko.j(n1, '이/가') + ' ' + item.name + ' <b>' + a + item.unit + '</b>를 가지고 있었습니다. <b>' + b + item.unit + '</b>를 더 받은 뒤, <b>' + c + item.unit + '</b>를 먹었거나 친구에게 주었습니다. 남은 ' + item.name + '는 몇 ' + item.unit + '일까요?',
          speechText: n1 + '가 ' + item.name + ' ' + a + item.unit + '에서 ' + b + item.unit + '를 더 받고 ' + c + item.unit + '를 주면 몇 ' + item.unit + '가 남나요?',
          visual: { type: 'tens-ones', tens: a10, ones: a1, labels: true },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans) + item.unit,
          answerUnit: item.unit,
          hints: [
            '먼저 ' + b + item.unit + '를 더 받았을 때 모두 몇 ' + item.unit + '인지 구해요.',
            a + ' + ' + b + ' = ' + mid + item.unit + '에서 ' + c + item.unit + '를 빼요.',
            mid + ' − ' + c + ' = ' + ans + item.unit + '이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + mid + ', ' + mid + ' − ' + c + ' = ' + ans + '이므로 ' + ans + item.unit + '가 남습니다.',
          parentTip: '일어난 일의 순서대로 식을 두 번 세워 차근차근 해결해 보세요.'
        };
      }
    },
    {
      id: 'u12_2_lv3_2d2d_compare',
      lessonIds: ['1-2-u2-l3'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const a10 = rng.int(1, 5);
        const b10 = rng.int(1, 9 - a10);
        const a1 = rng.int(1, 5);
        const b1 = rng.int(1, 9 - a1);
        const leftVal = (a10 + b10) * 10 + (a1 + b1);

        const c10 = rng.int(4, 9);
        const d10 = rng.int(1, c10 - 1);
        const c1 = rng.int(3, 9);
        const d1 = rng.int(1, c1);
        let rightVal = (c10 - d10) * 10 + (c1 - d1);
        let c = c10 * 10 + c1;
        const d = d10 * 10 + d1;
        if (rightVal === leftVal) {
          c = (c10 === 9 ? c10 - 1 : c10 + 1) * 10 + c1;
          rightVal = c - d;
        }
        const leftExpr = (a10 * 10 + a1) + ' + ' + (b10 * 10 + b1);
        const rightExpr = c + ' − ' + d;
        const ans = leftVal > rightVal ? '>' : '<';
        return {
          fp: 'u12_2_22c_' + leftExpr + '_' + rightExpr,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l3',
          sourceTag: '응용',
          prompt: '두 식의 값을 구해 크기를 비교하고, <b>○</b> 안에 &gt;, &lt;를 알맞게 고르세요.',
          speechText: leftExpr + '과 ' + c + ' 빼기 ' + d + ' 중 어느 쪽이 더 큰가요?',
          visual: { type: 'compare-box', left: leftExpr, right: rightExpr },
          inputType: 'compare',
          choices: ['>', '<'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '왼쪽 덧셈식과 오른쪽 뺄셈식을 각각 계산해 보세요.',
            leftExpr + ' = ' + leftVal + ', ' + rightExpr + ' = ' + rightVal + '이에요.',
            leftVal + ' ' + ans + ' ' + rightVal + '이므로 정답은 ' + ans + '이에요!'
          ],
          explanation: leftExpr + ' = ' + leftVal + ', ' + rightExpr + ' = ' + rightVal + '이므로 ' + leftVal + ' ' + ans + ' ' + rightVal + '입니다.',
          parentTip: '십의 자리부터 비교한 뒤, 십의 자리가 같으면 일의 자리를 비교하도록 지도해 주세요.'
        };
      }
    },
    {
      id: 'u12_2_lv3_three_bus_story',
      lessonIds: ['1-2-u2-l4'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const a = rng.int(4, 9);
        const b = rng.int(1, a - 1);
        const mid = a - b;
        const c = rng.int(1, 9 - mid);
        const ans = mid + c;
        const place = rng.pick(['놀이터', '도서관', '버스']);
        const kind = rng.pick(['duck', 'bird', 'rabbit', 'cat']);
        return {
          fp: 'u12_2_3bs_' + a + '_' + b + '_' + c + '_' + place,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l4',
          sourceTag: '응용',
          prompt: place + '에 아이들이 <b>' + a + '명</b> 있었습니다. <b>' + b + '명</b>이 집으로 가고, <b>' + c + '명</b>이 새로 왔다면 지금 ' + place + '에는 몇 명이 있을까요?',
          speechText: place + '에 ' + a + '명이 있었는데 ' + b + '명이 가고 ' + c + '명이 새로 오면 모두 몇 명인가요?',
          visual: { type: 'count-objects', kind: kind, count: a, crossed: b, perRow: 5, size: 'md' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans) + '명',
          answerUnit: '명',
          hints: [
            '먼저 ' + a + '명에서 ' + b + '명이 갔으므로 빼기를 해요.',
            a + ' − ' + b + ' = ' + mid + '명에서 ' + c + '명이 새로 왔어요.',
            mid + ' + ' + c + ' = ' + ans + '명이에요!'
          ],
          explanation: a + ' − ' + b + ' + ' + c + ' = ' + ans + '이므로 지금 ' + ans + '명이 있습니다.',
          parentTip: '‘가고’는 뺄셈, ‘새로 왔다’는 덧셈으로 연결해 세 수의 식을 스스로 세워 보게 하세요.'
        };
      }
    },
    {
      id: 'u12_2_lv3_ten_two_step',
      lessonIds: ['1-2-u2-l5'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const a = rng.int(1, 6);
        const b = rng.int(1, 9 - a);
        const ans = 10 - a - b;
        const name = rng.pick(NAMES);
        const choices = uniqueChoices(rng, ans, [ans + 1, ans > 0 ? ans - 1 : ans + 2, 10 - a]);
        return {
          fp: 'u12_2_10ts_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l5',
          sourceTag: '응용',
          prompt: name + ko.j(name, '이/가') + ' 스티커 <b>10장</b>을 가지고 있었습니다. 어제 <b>' + a + '장</b>, 오늘 <b>' + b + '장</b>을 붙였다면 남은 스티커는 몇 장일까요?',
          speechText: '스티커 10장 중에서 어제 ' + a + '장, 오늘 ' + b + '장을 붙이면 남은 스티커는 몇 장인가요?',
          visual: { type: 'ten-frame', filled: a + b, total: 10, kind: 'star' },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans) + '장',
          hints: [
            '전체 10장에서 어제 붙인 ' + a + '장과 오늘 붙인 ' + b + '장을 빼요.',
            '10 − ' + a + ' = ' + (10 - a) + ', 여기서 ' + b + '를 또 빼거나, 먼저 ' + a + ' + ' + b + ' = ' + (a + b) + '을 구해 10에서 빼요.',
            '남은 스티커는 ' + ans + '장이에요!'
          ],
          explanation: '10 − ' + a + ' − ' + b + ' = ' + ans + '이므로 ' + ans + '장이 남았습니다.',
          parentTip: '‘10 − ' + a + ' − ' + b + '’처럼 앞에서부터 빼도 되고, 쓴 양(' + (a + b) + ')을 먼저 더해 10에서 빼도 같습니다.'
        };
      }
    },
    {
      id: 'u12_2_lv3_two_step_word',
      lessonIds: ['1-2-u2-l6'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const n1 = rng.pick(NAMES);
        let n2 = rng.pick(NAMES);
        while (n2 === n1) n2 = rng.pick(NAMES);
        const a10 = rng.int(2, 6);
        const a1 = rng.int(1, 5);
        const d10 = rng.int(1, 9 - a10);
        const d1 = rng.int(1, 9 - a1);
        const a = a10 * 10 + a1;
        const diff = d10 * 10 + d1;
        const b = a + diff;
        const sumCheck10 = a10 + Math.floor(b / 10);
        const sumCheck1 = a1 + (b % 10);
        // 두 수의 합이 올림이 없도록 보정
        const safeA10 = rng.int(1, 3);
        const safeD10 = rng.int(1, 3);
        const safeA1 = rng.int(1, 3);
        const safeD1 = rng.int(1, 3);
        const x = safeA10 * 10 + safeA1;
        const yDiff = safeD10 * 10 + safeD1;
        const y = x + yDiff;
        const total = x + y;
        return {
          fp: 'u12_2_tsw_' + x + '_' + yDiff,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l6',
          sourceTag: '응용',
          prompt: n1 + ko.j(n1, '은/는') + ' 도토리 <b>' + x + '개</b>를 주웠고, ' + n2 + ko.j(n2, '은/는') + ' ' + n1 + '보다 <b>' + yDiff + '개</b> 더 많이 주웠습니다. 두 사람이 주운 도토리는 모두 몇 개일까요?',
          speechText: n1 + '는 도토리 ' + x + '개를 주웠고 ' + n2 + '는 ' + n1 + '보다 ' + yDiff + '개 더 많이 주웠습니다. 두 사람이 주운 도토리는 모두 몇 개인가요?',
          visual: { type: 'formula-card', html: '<b>' + n1 + ': ' + x + '개 · ' + n2 + ': ' + n1 + ' + ' + yDiff + '개</b>' },
          inputType: 'keypad',
          answer: String(total),
          answerDisplay: String(total) + '개',
          answerUnit: '개',
          hints: [
            '먼저 ' + n2 + ko.j(n2, '이/가') + ' 주운 도토리 개수를 구해야 해요.',
            n2 + ': ' + x + ' + ' + yDiff + ' = ' + y + '개예요.',
            '모두 ' + x + ' + ' + y + ' = ' + total + '개예요!'
          ],
          explanation: n2 + '가 주운 도토리는 ' + x + ' + ' + yDiff + ' = ' + y + '개이고, 두 사람의 합은 ' + x + ' + ' + y + ' = ' + total + '개입니다.',
          parentTip: '아이가 ' + y + '만 구하고 멈추지 않도록, 마지막에 ‘모두 몇 개’인지 다시 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_2_lv3_expr_compare_word',
      lessonIds: ['1-2-u2-l6'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const a10 = rng.int(3, 7);
        const a1 = rng.int(2, 7);
        const b1 = rng.int(1, 9 - a1);
        const c1 = rng.int(1, a1);
        const a = a10 * 10 + a1;
        const leftVal = a + b1;
        const rightVal = a + 10 - c1; // note: if c1 > 0, let's avoid borrow: use (a10+1)*10 + a1 - c1
        const rBase = (a10 + 1) * 10 + a1;
        const rVal = rBase - c1;
        const ans = leftVal > rVal ? '>' : '<';
        const leftExpr = a + ' + ' + b1;
        const rightExpr = rBase + ' − ' + c1;
        return {
          fp: 'u12_2_ecw_' + a + '_' + b1 + '_' + c1,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l6',
          sourceTag: '응용',
          prompt: '두 식의 계산 결과를 비교하여 <b>○</b> 안에 &gt;, &lt;를 알맞게 고르세요.',
          speechText: a + ' 더하기 ' + b1 + '과 ' + rBase + ' 빼기 ' + c1 + ' 중 어느 쪽이 더 큰가요?',
          visual: { type: 'compare-box', left: leftExpr, right: rightExpr },
          inputType: 'compare',
          choices: ['>', '<'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '두 식을 각각 계산한 뒤 크기를 비교해요.',
            leftExpr + ' = ' + leftVal + ', ' + rightExpr + ' = ' + rVal + '이에요.',
            leftVal + ' ' + ans + ' ' + rVal + '이므로 정답은 ' + ans + '이에요!'
          ],
          explanation: leftExpr + ' = ' + leftVal + ', ' + rightExpr + ' = ' + rVal + '이므로 ' + leftVal + ' ' + ans + ' ' + rVal + '입니다.',
          parentTip: '계산 결과가 비슷한 식을 비교할 때는 끝까지 정확히 계산하는 연습이 중요해요.'
        };
      }
    },

    /* ======================== LV.4 심화문제 (6종) ======================== */
    {
      id: 'u12_2_lv4_sum_diff_puzzle',
      lessonIds: ['1-2-u2-l1', '1-2-u2-l6'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const big10 = rng.int(3, 6);
        const small10 = rng.int(1, Math.min(big10 - 1, 9 - big10));
        const big = big10 * 10;
        const small = small10 * 10;
        const sum = big + small;
        const diff = big - small;
        const askBig = rng.bool();
        const ans = askBig ? big : small;
        const choices = uniqueChoices(rng, ans, [askBig ? small : big, ans + 10, ans > 10 ? ans - 10 : ans + 20]);
        return {
          fp: 'u12_2_sdp_' + big + '_' + small + '_' + (askBig ? 'B' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l1',
          sourceTag: '★심화',
          prompt: '두 수 <b>▲</b>와 <b>●</b>에 대하여 <b>▲ + ● = ' + sum + '</b>, <b>▲ − ● = ' + diff + '</b>입니다. <b>' + (askBig ? '▲' : '●') + '</b>는 얼마일까요?',
          speechText: '세모 더하기 동그라미는 ' + sum + '이고 세모 빼기 동그라미는 ' + diff + '일 때 ' + (askBig ? '세모' : '동그라미') + '는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>▲ + ● = ' + sum + '</b><br/><b>▲ − ● = ' + diff + '</b>' },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '몇십끼리 더해서 ' + sum + '이 되는 짝을 먼저 떠올려 보세요.',
            big + ' + ' + small + ' = ' + sum + '이고, ' + big + ' − ' + small + ' = ' + diff + '이에요.',
            (askBig ? '▲' : '●') + ' = ' + ans + '이에요!'
          ],
          explanation: big + ' + ' + small + ' = ' + sum + ', ' + big + ' − ' + small + ' = ' + diff + '이므로 ▲ = ' + big + ', ● = ' + small + '입니다.',
          parentTip: '보기의 수를 ▲, ●에 직접 넣어 두 식이 모두 맞는지 확인하는 연습을 해 보세요.'
        };
      }
    },
    {
      id: 'u12_2_lv4_wrong_calc',
      lessonIds: ['1-2-u2-l2', '1-2-u2-l3'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.7,
      generate: function (rng, ctx) {
        const orig10 = rng.int(3, 6);
        const b10 = rng.int(1, Math.min(orig10 - 1, 9 - orig10));
        const orig1 = rng.int(3, 6);
        const b1 = rng.int(1, Math.min(orig1, 9 - orig1));
        const orig = orig10 * 10 + orig1;
        const b = b10 * 10 + b1;
        const wrong = orig - b;
        const correct = orig + b;
        const name = rng.pick(NAMES);
        return {
          fp: 'u12_2_wc_' + orig + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l3',
          sourceTag: '★심화',
          prompt: name + ko.j(name, '은/는') + ' 어떤 수에 <b>' + b + '</b>를 더해야 할 것을 잘못하여 뺐더니 <b>' + wrong + '</b>이 되었습니다. 바르게 계산하면 얼마일까요?',
          speechText: '어떤 수에 ' + b + '를 더해야 할 것을 잘못하여 뺐더니 ' + wrong + '이 되었습니다. 바르게 계산하면 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>잘못한 식: □ − ' + b + ' = ' + wrong + '</b><br/><b>바른 식: □ + ' + b + ' = ?</b>' },
          inputType: 'keypad',
          answer: String(correct),
          answerDisplay: String(correct),
          hints: [
            '먼저 잘못한 식 □ − ' + b + ' = ' + wrong + '에서 어떤 수(□)를 구해요.',
            '□ = ' + wrong + ' + ' + b + ' = ' + orig + '이에요.',
            '바르게 계산하면 ' + orig + ' + ' + b + ' = ' + correct + '이에요!'
          ],
          explanation: '어떤 수는 ' + wrong + ' + ' + b + ' = ' + orig + '이므로, 바르게 계산하면 ' + orig + ' + ' + b + ' = ' + correct + '입니다.',
          parentTip: '‘어떤 수(□) 구하기 → 바른 식에 넣어 다시 계산하기’의 2단계로 나누어 풀게 하세요.'
        };
      }
    },
    {
      id: 'u12_2_lv4_digit_cards',
      lessonIds: ['1-2-u2-l3', '1-2-u2-l6'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.7,
      generate: function (rng, ctx) {
        // 받아올림 없는 두 자리 수 덧셈에서 가장 큰 합 만들기: [0,1,2,3,4,5] 중 4장 (15가지 조합)
        // cards[3]+cards[2] <= 5+4 = 9, cards[1]+cards[0] <= 3+2 = 5 <= 9, cards[2] >= 2 (십의 자리 0 불가)
        const cards = rng.shuffle([0, 1, 2, 3, 4, 5]).slice(0, 4).sort(function (x, y) { return x - y; });
        // 가장 큰 합: 큰 두 수(cards[3], cards[2])를 십의 자리에, 작은 두 수(cards[1], cards[0])를 일의 자리에!
        // 단 cards[3]+cards[2] <= 9, cards[1]+cards[0] <= 9 확인
        const maxTens = cards[3] + cards[2];
        const maxOnes = cards[1] + cards[0];
        const maxSum = maxTens * 10 + maxOnes;
        const w1 = (cards[3] + cards[1]) * 10 + (cards[2] + cards[0]);
        const w2 = (cards[2] + cards[0]) * 10 + (cards[3] + cards[1]);
        const w3 = maxSum - 10;
        const choices = uniqueChoices(rng, maxSum, [w1, w2, w3]);
        return {
          fp: 'u12_2_dc_' + cards.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l3',
          sourceTag: '★심화',
          prompt: '수 카드 <b>[' + cards.join(', ') + ']</b> 4장을 한 번씩만 사용하여 두 자리 수의 덧셈식 <b>□□ + □□</b>을 만들려고 합니다. 만들 수 있는 <b>가장 큰 합</b>은 얼마일까요?',
          speechText: '수 카드 ' + cards.join(', ') + '를 한 번씩 사용하여 두 자리 수의 덧셈식을 만들 때 가장 큰 합은 얼마인가요?',
          visual: { type: 'digit-cards', cards: cards },
          inputType: 'choice',
          choices: choices,
          answer: String(maxSum),
          answerDisplay: String(maxSum),
          hints: [
            '합이 가장 크려면 십의 자리에 가장 큰 두 수 카드를 놓아야 해요.',
            '십의 자리에 ' + cards[3] + '과 ' + cards[2] + ', 일의 자리에 ' + cards[1] + '과 ' + cards[0] + '을 놓아요.',
            '십의 자리 합 ' + maxTens + ', 일의 자리 합 ' + maxOnes + '이므로 ' + maxSum + '이에요!'
          ],
          explanation: '십의 자리에 큰 수 ' + cards[3] + ', ' + cards[2] + '를 놓고 일의 자리에 ' + cards[1] + ', ' + cards[0] + '을 놓으면 합이 ' + maxSum + '으로 가장 큽니다.',
          parentTip: '십의 자리가 커야 수 전체가 커지므로 큰 숫자를 먼저 높은 자리에 배치하는 원리를 알려 주세요.'
        };
      }
    },
    {
      id: 'u12_2_lv4_three_cards',
      lessonIds: ['1-2-u2-l4'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const pool = rng.shuffle([1, 2, 3, 4, 5, 6, 7]).slice(0, 3).sort(function (x, y) { return x - y; });
        // □ + □ − □ 의 가장 큰 결과: 큰 두 수를 더하고 가장 작은 수를 빼기
        // 단, pool[2] + pool[1] <= 9 이거나, 한 자리 범위로 제한: 1,2,3,4,5 에서 뽑으면 항상 <= 9
        const cards = rng.shuffle([1, 2, 3, 4, 5]).slice(0, 3).sort(function (x, y) { return x - y; });
        const maxRes = cards[2] + cards[1] - cards[0];
        const w1 = cards[2] + cards[0] - cards[1];
        const w2 = cards[1] + cards[0] - cards[2];
        const w3 = maxRes + 2;
        const choices = uniqueChoices(rng, maxRes, [w1 > 0 ? w1 : maxRes + 1, w2 > 0 ? w2 : maxRes + 3, w3]);
        return {
          fp: 'u12_2_3c_' + cards.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l4',
          sourceTag: '★심화',
          prompt: '수 카드 <b>[' + cards.join(', ') + ']</b>를 한 번씩만 써서 <b>□ + □ − □</b> 식을 만들 때, 계산 결과가 <b>가장 큰 값</b>은 얼마일까요?',
          speechText: '수 카드 ' + cards.join(', ') + '를 한 번씩 써서 더하기 빼기 식을 만들 때 가장 큰 값은 얼마인가요?',
          visual: { type: 'digit-cards', cards: cards },
          inputType: 'choice',
          choices: choices,
          answer: String(maxRes),
          answerDisplay: String(maxRes),
          hints: [
            '결과가 가장 크려면 큰 두 수를 더하고, 가장 작은 수를 빼야 해요.',
            cards[2] + ' + ' + cards[1] + ' − ' + cards[0] + '을 계산해 보세요.',
            '가장 큰 값은 ' + maxRes + '이에요!'
          ],
          explanation: '큰 수 ' + cards[2] + '과 ' + cards[1] + '을 더하고 가장 작은 수 ' + cards[0] + '을 빼면 ' + cards[2] + ' + ' + cards[1] + ' − ' + cards[0] + ' = ' + maxRes + '입니다.',
          parentTip: '더하는 곳에는 큰 수를, 빼는 곳에는 작은 수를 넣으면 결과가 가장 커집니다.'
        };
      }
    },
    {
      id: 'u12_2_lv4_make10_all_ways',
      lessonIds: ['1-2-u2-l5'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const pairs = [
          { a: 9, b: 1, diff: 8 },
          { a: 8, b: 2, diff: 6 },
          { a: 7, b: 3, diff: 4 },
          { a: 6, b: 4, diff: 2 }
        ];
        const p = rng.pick(pairs);
        const askLarger = rng.bool();
        const ans = askLarger ? p.a : p.b;
        const choices = uniqueChoices(rng, ans, [askLarger ? p.b : p.a, 5, ans === 9 ? 7 : ans + 1]);
        return {
          fp: 'u12_2_10aw_' + p.diff + '_' + (askLarger ? 'L' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l5',
          sourceTag: '★심화',
          prompt: '<b>10</b>을 두 수로 가르기 했더니 두 수의 차가 <b>' + p.diff + '</b>이 되었습니다. 두 수 중 <b>' + (askLarger ? '더 큰 수' : '더 작은 수') + '</b>는 얼마일까요?',
          speechText: '10을 두 수로 가르기 했을 때 두 수의 차가 ' + p.diff + '이면 ' + (askLarger ? '더 큰 수' : '더 작은 수') + '는 얼마인가요?',
          visual: { type: 'part-whole', whole: 10, a: null, b: null },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '더해서 10이 되는 두 수의 짝을 차례대로 떠올려 보세요.',
            p.a + '과 ' + p.b + '의 합은 10이고, 차는 ' + p.a + ' − ' + p.b + ' = ' + p.diff + '이에요.',
            (askLarger ? '더 큰 수' : '더 작은 수') + '는 ' + ans + '이에요!'
          ],
          explanation: '10을 ' + p.a + '과 ' + p.b + '로 가르면 차가 ' + p.diff + '이므로 ' + (askLarger ? '더 큰 수' : '더 작은 수') + '는 ' + ans + '입니다.',
          parentTip: '9와 1, 8과 2, 7과 3, 6과 4, 5와 5를 차례로 적으며 차를 구해 보면 쉽게 찾을 수 있어요.'
        };
      }
    },
    {
      id: 'u12_2_lv4_magic_10_triple',
      lessonIds: ['1-2-u2-l4', '1-2-u2-l5'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const a = rng.int(1, 4);
        const b = rng.int(1, 8 - a);
        const c = 10 - a - b;
        // 세 수의 합이 10이 되는 경우 (a, b, c >= 1)
        const choices = uniqueChoices(rng, c, [c + 1, c > 1 ? c - 1 : c + 2, 10 - a]);
        return {
          fp: 'u12_2_m10t_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l5',
          sourceTag: '★심화',
          prompt: '세 수 <b>' + a + '</b>, <b>' + b + '</b>, <b>□</b>를 모두 더하면 <b>10</b>이 됩니다. <b>□</b> 안에 알맞은 수는 얼마일까요?',
          speechText: a + ' 더하기 ' + b + ' 더하기 네모가 10일 때 네모는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' +</b> <span class="inline-blank"></span> <b>= 10</b>' },
          inputType: 'choice',
          choices: choices,
          answer: String(c),
          answerDisplay: String(c),
          hints: [
            '먼저 ' + a + '와 ' + b + '를 더해 보세요.',
            a + ' + ' + b + ' = ' + (a + b) + '이에요. 10에서 ' + (a + b) + '을 빼면 얼마일까요?',
            '□ = ' + c + '이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + (a + b) + '이고, 10 − ' + (a + b) + ' = ' + c + '이므로 □ = ' + c + '입니다.',
          parentTip: '세 수의 합이 10이 될 때는 먼저 두 수를 더한 뒤 10의 짝꿍 수를 찾으면 됩니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('1-2-u2', templates);
})(window);
