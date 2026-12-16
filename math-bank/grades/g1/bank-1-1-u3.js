/* =========================================================
   grades/g1/bank-1-1-u3.js · 1학년 1학기 3단원 [덧셈과 뺄셈] 문제은행
   - 2022 개정 1-1 교과서(56~85쪽) & 수학익힘(31~54쪽) 100% 준수
   - 10개 전 차시 × 4단계(개념·유형·응용·심화) 완전 커버
   - 선행 금지: 받아올림·받아내림, 10이 넘는 계산 금지(합 9 이하, 0이 있는 계산 포함)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  MathBank.curriculum.registerUnit({
    id: '1-1-u3',
    semester: '1-1',
    semesterLabel: '1학년 1학기',
    num: 3,
    title: '덧셈과 뺄셈',
    shortTitle: '3. 덧셈과 뺄셈',
    emoji: '➕',
    pages: '교과서 56~85쪽 · 익힘 31~54쪽',
    theme: { main: '#3B82F6', dark: '#1D4ED8', soft: '#EFF6FF', border: '#93C5FD', light: '#DBEAFE' },
    summary: '모으기와 가르기를 바탕으로 합이 9 이하인 덧셈과 뺄셈, 0이 있는 계산, 덧셈과 뺄셈의 관계를 익혀요.',
    forbidden: '받아올림·받아내림, 10이 넘는 계산 금지(합 9 이하, 0이 있는 계산 포함)',
    ready: true,
    phase: 1,
    unitConcept: {
      title: '덧셈과 뺄셈 핵심 정리',
      points: [
        '두 수를 <b>모으기</b>하면 덧셈식(<b>3 + 2 = 5</b>), 한 수를 두 수로 <b>가르기</b>하면 뺄셈식(<b>5 − 2 = 3</b>)으로 나타낼 수 있어요.',
        '어떤 수에 <b>0을 더하거나 빼면 그대로</b>이고, 어떤 수에서 <b>자기 자신을 빼면 0</b>이 돼요.',
        '하나의 덧셈식 <b>3 + 4 = 7</b>에서 두 개의 뺄셈식 <b>7 − 3 = 4</b>, <b>7 − 4 = 3</b>을 만들 수 있어요.'
      ],
      example: {
        q: '사과가 4개, 귤이 3개 있을 때 모두 몇 개일까요?',
        step: '4와 3을 모으면 4 + 3 = 7',
        a: '7개'
      }
    },
    lessons: [
      {
        id: '1-1-u3-l1', order: 1, title: '모으기와 가르기를 해 볼까요①', pages: '교 60~61 · 익 32~33',
        summary: '구체물을 두 묶음으로 모으고 가르며 수의 분해와 합성을 익혀요.',
        concept: {
          bullets: [
            '두 수를 합쳐서 하나의 수로 만드는 것을 <b>모으기</b>라고 해요.',
            '하나의 수를 두 수로 나누는 것을 <b>가르기</b>라고 해요.'
          ],
          exampleQ: '6을 2와 몇으로 가를 수 있을까요?',
          exampleSteps: ['6개에서 2개를 한쪽에 놓아요.', '남은 것은 4개이므로 2와 4로 가를 수 있어요.'],
          exampleA: '4'
        }
      },
      {
        id: '1-1-u3-l2', order: 2, title: '모으기와 가르기를 해 볼까요②', pages: '교 62~63 · 익 34~35',
        summary: '그림과 동그라미 모으기·가르기 도식을 보고 빈칸에 알맞은 수를 찾아요.',
        concept: {
          bullets: [
            '같은 수라도 여러 가지 방법으로 가를 수 있어요. (예: 5는 1과 4, 2와 3)',
            '모으기에서 <b>(부분) + (부분) = (전체)</b> 관계를 떠올려요.'
          ],
          exampleQ: '3과 5를 모으면 얼마가 될까요?',
          exampleSteps: ['3에서부터 5만큼 이어 세어요: 4, 5, 6, 7, 8!'],
          exampleA: '8'
        }
      },
      {
        id: '1-1-u3-l3', order: 3, title: '이야기를 만들어 볼까요', pages: '교 64~65 · 익 36~37',
        summary: '그림을 보고 덧셈 이야기와 뺄셈 이야기를 만들어 식으로 나타내요.',
        concept: {
          bullets: [
            '모이거나 더 늘어나는 그림은 <b>덧셈(+)</b> 이야기로 만들어요.',
            '나가거나 먹거나 지워진 그림은 <b>뺄셈(−)</b> 이야기로 만들어요.'
          ],
          exampleQ: '오리 5마리 중 2마리가 헤엄쳐 가면 몇 마리가 남을까요?',
          exampleSteps: ['5마리에서 2마리가 갔으므로 빼야 해요.', '5 − 2 = 3'],
          exampleA: '3마리'
        }
      },
      {
        id: '1-1-u3-l4', order: 4, title: '덧셈을 알아볼까요', pages: '교 66~67 · 익 38~39',
        summary: '덧셈 기호(+)와 등호(=)를 알고 덧셈식을 읽고 써요.',
        concept: {
          bullets: [
            '<b>3 + 2 = 5</b>는 ‘3 더하기 2는 5와 같습니다’라고 읽어요.',
            '모으기 그림을 덧셈식으로 바로 바꿀 수 있어요.'
          ],
          exampleQ: '‘4 + 3 = 7’을 어떻게 읽을까요?',
          exampleSteps: ['+ 는 더하기, = 는 같습니다로 읽어요.'],
          exampleA: '4 더하기 3은 7과 같습니다'
        }
      },
      {
        id: '1-1-u3-l5', order: 5, title: '덧셈을 해 볼까요', pages: '교 68~71 · 익 40~43',
        summary: '합이 9 이하인 덧셈을 정확하게 계산하고 □ 안의 수를 구해요.',
        concept: {
          bullets: [
            '앞 수에서 뒷 수만큼 <b>이어 세기</b>를 하면 덧셈이 쉬워져요.',
            '<b>3 + 5 = 8</b>과 <b>5 + 3 = 8</b>처럼 두 수의 순서를 바꾸어 더해도 합은 같아요.'
          ],
          exampleQ: '4 + □ = 9에서 □에 알맞은 수는?',
          exampleSteps: ['9를 4와 몇으로 가를 수 있는지 생각해요.', '9는 4와 5로 갈라지므로 □ = 5예요.'],
          exampleA: '5'
        }
      },
      {
        id: '1-1-u3-l6', order: 6, title: '뺄셈을 알아볼까요', pages: '교 72~73 · 익 44~45',
        summary: '뺄셈 기호(−)를 알고 덜어 내기와 비교를 뺄셈식으로 나타내요.',
        concept: {
          bullets: [
            '<b>5 − 2 = 3</b>은 ‘5 빼기 2는 3과 같습니다’라고 읽어요.',
            '남은 개수를 구하거나 두 양의 차이를 구할 때 뺄셈을 써요.'
          ],
          exampleQ: '‘8 − 3 = 5’를 어떻게 읽을까요?',
          exampleSteps: ['− 는 빼기, = 는 같습니다로 읽어요.'],
          exampleA: '8 빼기 3은 5와 같습니다'
        }
      },
      {
        id: '1-1-u3-l7', order: 7, title: '뺄셈을 해 볼까요', pages: '교 74~77 · 익 46~49',
        summary: '9 이하의 수에서 빼는 계산을 익히고 뺄셈식의 □를 구해요.',
        concept: {
          bullets: [
            '거꾸로 세기나 가르기(<b>7 → 3과 4</b>이므로 <b>7 − 3 = 4</b>)를 이용하면 뺄셈이 빨라져요.',
            '□ − 2 = 5이면 2와 5를 모아 □ = 7을 구할 수 있어요.'
          ],
          exampleQ: '9 − 4는 얼마일까요?',
          exampleSteps: ['9를 4와 5로 가를 수 있어요.', '따라서 9 − 4 = 5예요.'],
          exampleA: '5'
        }
      },
      {
        id: '1-1-u3-l8', order: 8, title: '0이 있는 덧셈과 뺄셈을 해 볼까요', pages: '교 78~81 · 익 50~53',
        summary: '0을 더하거나 빼는 경우와 같은 수끼리 빼서 0이 되는 경우를 이해해요.',
        concept: {
          bullets: [
            '어떤 수에 0을 더하면 원래 수 그대로예요. (예: <b>6 + 0 = 6</b>, <b>0 + 5 = 5</b>)',
            '어떤 수에서 0을 빼면 원래 수 그대로, 같은 수를 빼면 <b>0</b>이에요. (예: <b>7 − 0 = 7</b>, <b>7 − 7 = 0</b>)'
          ],
          exampleQ: '8 − 8은 얼마일까요?',
          exampleSteps: ['8개에서 8개를 모두 덜어 내면 남는 것이 없어요.'],
          exampleA: '0'
        }
      },
      {
        id: '1-1-u3-l9', order: 9, title: '덧셈과 뺄셈을 해 볼까요', pages: '교 82~83 · 익 53~54',
        summary: '같은 값이 되는 여러 식을 찾고 덧셈식과 뺄셈식의 관계를 알아봐요.',
        concept: {
          bullets: [
            '덧셈식 <b>2 + 6 = 8</b>에서 뺄셈식 <b>8 − 2 = 6</b>, <b>8 − 6 = 2</b>를 만들 수 있어요.',
            '뺄셈식 <b>9 − 4 = 5</b>에서 덧셈식 <b>4 + 5 = 9</b>, <b>5 + 4 = 9</b>를 만들 수 있어요.'
          ],
          exampleQ: '3 + 4 = 7과 이어지는 뺄셈식 두 개는?',
          exampleSteps: ['전체 7에서 한 부분을 빼면 다른 부분이 남아요.'],
          exampleA: '7 − 3 = 4, 7 − 4 = 3'
        }
      },
      {
        id: '1-1-u3-l10', order: 10, title: '덧셈과 뺄셈 문제를 해결해 볼까요', pages: '교 84~85 · 익 54',
        summary: '실생활 문제와 여러 조건이 있는 문제를 덧셈과 뺄셈으로 해결해요.',
        concept: {
          bullets: [
            '문제를 읽고 <b>더해야 할지 빼야 할지</b> 먼저 생각해요.',
            '구한 답이 문제의 뜻에 맞는지 다시 한 번 확인해요.'
          ],
          exampleQ: '버스에 5명이 타고 있다가 2명이 내리고 4명이 탔습니다. 지금 몇 명일까요?',
          exampleSteps: ['먼저 5 − 2 = 3명', '이어서 3 + 4 = 7명'],
          exampleA: '7명'
        }
      }
    ]
  });

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린', '시율'];
  const ITEMS = [
    { kind: 'apple', name: '사과', unit: '개' },
    { kind: 'strawberry', name: '딸기', unit: '개' },
    { kind: 'carrot', name: '당근', unit: '개' },
    { kind: 'cookie', name: '쿠키', unit: '개' },
    { kind: 'candy', name: '사탕', unit: '개' },
    { kind: 'star', name: '별 스티커', unit: '개' },
    { kind: 'ball', name: '공', unit: '개' },
    { kind: 'block', name: '블록', unit: '개' },
    { kind: 'balloon', name: '풍선', unit: '개' },
    { kind: 'crayon', name: '크레파스', unit: '자루' },
    { kind: 'pencil', name: '연필', unit: '자루' },
    { kind: 'flower', name: '꽃', unit: '송이' }
  ];
  const ANIMALS = [
    { kind: 'duck', name: '오리', unit: '마리', place: '연못에', come: '헤엄쳐 왔습니다' },
    { kind: 'bird', name: '참새', unit: '마리', place: '나뭇가지에', come: '날아왔습니다' },
    { kind: 'fish', name: '물고기', unit: '마리', place: '어항 속에', come: '더 들어왔습니다' },
    { kind: 'rabbit', name: '토끼', unit: '마리', place: '풀밭에', come: '뛰어왔습니다' },
    { kind: 'butterfly', name: '나비', unit: '마리', place: '꽃밭에', come: '날아왔습니다' },
    { kind: 'cat', name: '고양이', unit: '마리', place: '마당에', come: '걸어왔습니다' },
    { kind: 'dog', name: '강아지', unit: '마리', place: '공원에', come: '뛰어왔습니다' }
  ];

  function uniqueChoices(rng, correct, candidates) {
    const set = [String(correct)];
    candidates.forEach(function (c) {
      const s = String(c);
      if (c != null && s !== '' && set.indexOf(s) === -1 && set.length < 4) set.push(s);
    });
    return rng.shuffle(set);
  }

  const templates = [
    /* ======================== 1차시: 모으기와 가르기① ======================== */
    {
      id: 'u11_3_lv1_gather_objects',
      lessonIds: ['1-1-u3-l1'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const pair = rng.sample(ITEMS, 2);
        const a = rng.int(1, 5);
        const b = rng.int(1, 9 - a);
        const total = a + b;
        return {
          fp: 'u11_3_l1_go_' + pair[0].kind + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l1',
          sourceTag: '교과서 개념',
          prompt: pair[0].name + ' ' + a + '개와 ' + pair[1].name + ' ' + b + '개를 <b>모으면</b> 모두 몇 개일까요?',
          speechText: pair[0].name + ' ' + a + '개와 ' + pair[1].name + ' ' + b + '개를 모으면 모두 몇 개일까요?',
          visual: { type: 'count-objects', rows: [{ kind: pair[0].kind, count: a }, { kind: pair[1].kind, count: b }] },
          inputType: 'keypad',
          answer: String(total),
          answerDisplay: total + '개',
          answerUnit: '개',
          hints: [
            '두 그림을 모두 합쳐서 하나씩 세어 보세요.',
            a + '에서부터 ' + b + '만큼 이어 세어 보아요.',
            a + '과 ' + b + '을 모으면 ' + total + '이에요!'
          ],
          explanation: a + '과 ' + b + '을 모으면 ' + total + '이므로 모두 ' + total + '개입니다.',
          parentTip: '두 묶음을 손가락으로 함께 가리키며 이어 세기로 모으기를 익히게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv1_split_part_whole',
      lessonIds: ['1-1-u3-l1'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const w = rng.int(3, 9);
        const a = rng.int(1, w - 1);
        const b = w - a;
        const askLeft = rng.bool();
        const ans = askLeft ? a : b;
        return {
          fp: 'u11_3_l1_spw_' + w + '_' + a + '_' + (askLeft ? 'L' : 'R'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l1',
          sourceTag: '교과서 개념',
          prompt: '<b>가르기</b> 그림을 보고 빈칸에 알맞은 수를 써 보세요.',
          speechText: w + '를 ' + (askLeft ? '빈칸과 ' + b : a + '과 빈칸') + '으로 가르기 하면 빈칸은 얼마일까요?',
          visual: { type: 'part-whole', whole: w, a: askLeft ? null : a, b: askLeft ? b : null },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '위의 수 ' + w + '를 아래의 두 수로 가르기 했어요.',
            (askLeft ? b : a) + '에 얼마를 더하면 ' + w + '가 될까요?',
            w + '는 ' + a + '과 ' + b + '로 갈라지므로 ' + ans + '이에요!'
          ],
          explanation: w + '를 두 수로 가르면 ' + a + '과 ' + b + '입니다. 따라서 알맞은 수는 ' + ans + '입니다.',
          parentTip: '바둑돌이나 손가락 ' + w + '개를 펴고 ' + (askLeft ? b : a) + '개를 접어 남은 개수를 확인해 보세요.'
        };
      }
    },
    {
      id: 'u11_3_lv2_gather_part_whole',
      lessonIds: ['1-1-u3-l1'],
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const w = rng.int(2, 9);
        const a = rng.int(1, w - 1);
        const b = w - a;
        const mode = rng.pick(['whole', 'left', 'right']);
        const ans = mode === 'whole' ? w : (mode === 'left' ? a : b);
        const visual = mode === 'whole'
          ? { type: 'part-whole', whole: null, a: a, b: b }
          : (mode === 'left' ? { type: 'part-whole', whole: w, a: null, b: b } : { type: 'part-whole', whole: w, a: a, b: null });
        return {
          fp: 'u11_3_l1_gpw_' + mode + '_' + w + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l1',
          sourceTag: '수학익힘 유형',
          prompt: mode === 'whole'
            ? '두 수를 <b>모으면</b> 얼마가 될까요?'
            : '두 수를 모아 ' + w + '가 되도록 빈칸에 알맞은 수를 구해 보세요.',
          speechText: mode === 'whole'
            ? a + '과 ' + b + '를 모으면 얼마일까요?'
            : (mode === 'left' ? '빈칸과 ' + b + '을 모으면 ' + w + '가 됩니다. 빈칸은 얼마일까요?' : a + '과 빈칸을 모으면 ' + w + '가 됩니다. 빈칸은 얼마일까요?'),
          visual: visual,
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            mode === 'whole' ? '아래 두 수를 합쳐 위의 수를 구해요.' : '아래 두 수를 모으면 위의 수 ' + w + '가 돼요.',
            mode === 'whole' ? a + '에서 ' + b + '만큼 이어 세어 보세요.' : (mode === 'left' ? b : a) + '에서 ' + w + '까지 몇을 더 모아야 할까요?',
            '빈칸에 알맞은 수는 ' + ans + '이에요!'
          ],
          explanation: a + '과 ' + b + '을 모으면 ' + w + '이므로 빈칸은 ' + ans + '입니다.',
          parentTip: '모으기와 가르기는 방향만 반대일 뿐 같은 수 짝이라는 점을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv2_split_ways_choice',
      lessonIds: ['1-1-u3-l1'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const w = rng.int(5, 9);
        const a = rng.int(1, w - 1);
        const b = w - a;
        const correct = a + '과 ' + b;
        const wrongPairs = [];
        for (let i = 1; i <= 8; i++) {
          const j = rng.int(1, 8);
          if (i + j !== w && i + j <= 9) wrongPairs.push(i + '과 ' + j);
        }
        const choices = uniqueChoices(rng, correct, rng.shuffle(wrongPairs));
        return {
          fp: 'u11_3_l1_swc_' + w + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l1',
          sourceTag: '수학익힘 유형',
          prompt: '수 <b>' + w + '</b>' + ko.j(w, '을/를') + ' 바르게 가르기 한 것은 어느 것일까요?',
          speechText: '수 ' + w + '를 바르게 가르기 한 것은 어느 것일까요?',
          visual: { type: 'formula-card', html: '<b>' + w + '</b> → ( □ , □ )' },
          inputType: 'choice',
          choices: choices,
          answer: correct,
          answerDisplay: correct,
          hints: [
            '두 수를 다시 모았을 때 ' + w + '가 되는 짝을 찾아요.',
            '보기에서 두 수를 하나씩 더해 보세요.',
            a + '과 ' + b + '을 모으면 ' + w + '가 돼요!'
          ],
          explanation: a + ' + ' + b + ' = ' + w + '이므로 ' + w + '를 바르게 가른 것은 ‘' + correct + '’입니다.',
          parentTip: '보기의 두 수를 차례로 모아 보며 ' + w + '가 되는지 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv3_split_story',
      lessonIds: ['1-1-u3-l1'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const names = rng.sample(NAMES, 2);
        const item = rng.pick(ITEMS);
        const w = rng.int(5, 9);
        const a = rng.int(1, w - 2);
        const b = w - a;
        return {
          fp: 'u11_3_l1_ss_' + w + '_' + a + '_' + item.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l1',
          sourceTag: '응용',
          prompt: item.name + ' <b>' + w + item.unit + '</b>를 ' + ko.w(names[0], '와/과') + ' ' + ko.w(names[1], '이가/가') + ' 나누어 가지려고 합니다. ' + ko.w(names[0], '이가/가') + ' <b>' + a + item.unit + '</b>를 가지면 ' + ko.w(names[1], '은/는') + ' 몇 ' + item.unit + '를 가질 수 있을까요?',
          speechText: item.name + ' ' + w + item.unit + '를 두 친구가 나누어 가집니다. 한 친구가 ' + a + item.unit + '를 가지면 다른 친구는 몇 ' + item.unit + '를 가질까요?',
          visual: { type: 'part-whole', whole: w, a: a, b: null },
          inputType: 'keypad',
          answer: String(b),
          answerDisplay: b + item.unit,
          answerUnit: item.unit,
          hints: [
            w + '를 ' + a + '과 몇으로 가를 수 있는지 생각해요.',
            a + '에서 ' + w + '까지 몇 개가 더 필요한지 세어 보세요.',
            w + ' − ' + a + ' = ' + b + item.unit + '예요!'
          ],
          explanation: w + '를 ' + a + '과 ' + b + '로 가를 수 있으므로 ' + names[1] + '는 ' + b + item.unit + '를 가집니다.',
          parentTip: '생활 속 간식을 두 접시에 나누어 담으며 가르기 상황을 직접 경험하게 해 주세요.'
        };
      }
    },

    /* ======================== 2차시: 모으기와 가르기② ======================== */
    {
      id: 'u11_3_lv1_gather_diagram',
      lessonIds: ['1-1-u3-l2'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a = rng.int(1, 7);
        const b = rng.int(1, 9 - a);
        const w = a + b;
        return {
          fp: 'u11_3_l2_gd_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l2',
          sourceTag: '교과서 개념',
          prompt: '두 수를 <b>모아서</b> 빈칸에 알맞은 수를 써 보세요.',
          speechText: a + '과 ' + b + '을 모으면 얼마인가요?',
          visual: { type: 'part-whole', whole: null, a: a, b: b },
          inputType: 'keypad',
          answer: String(w),
          answerDisplay: String(w),
          hints: [
            a + '과 ' + b + '을 하나로 모으는 문제예요.',
            a + '에서부터 ' + b + '만큼 이어 세어 보세요.',
            a + '과 ' + b + '을 모으면 ' + w + '이에요!'
          ],
          explanation: a + '과 ' + b + '을 모으면 ' + w + '입니다.',
          parentTip: '큰 수에서 작은 수만큼 이어 세는 연습을 하면 더 빠르게 모을 수 있어요.'
        };
      }
    },
    {
      id: 'u11_3_lv1_split_count_pic',
      lessonIds: ['1-1-u3-l2'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const item = rng.pick(ITEMS);
        const w = rng.int(4, 9);
        const a = rng.int(1, w - 1);
        const b = w - a;
        return {
          fp: 'u11_3_l2_scp_' + item.kind + '_' + w + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l2',
          sourceTag: '교과서 개념',
          prompt: item.name + ' <b>' + w + item.unit + '</b> 중에서 <b>' + a + item.unit + '</b>를 묶으면 남는 것은 몇 ' + item.unit + '일까요?',
          speechText: item.name + ' ' + w + item.unit + ' 중에서 ' + a + item.unit + '를 묶으면 남는 것은 몇 ' + item.unit + '일까요?',
          visual: { type: 'count-objects', kind: item.kind, count: w, perRow: 5 },
          inputType: 'keypad',
          answer: String(b),
          answerDisplay: b + item.unit,
          answerUnit: item.unit,
          hints: [
            '그림에서 ' + a + '개를 손가락으로 가려 보세요.',
            '가리지 않고 남은 ' + item.name + '의 개수를 세어요.',
            w + '를 ' + a + '과 ' + b + '로 가르면 ' + b + item.unit + '가 남아요!'
          ],
          explanation: w + '개를 ' + a + '개와 ' + b + '개로 가를 수 있으므로 남는 것은 ' + b + item.unit + '입니다.',
          parentTip: '그림에서 ' + a + '개를 연필로 동그라미 친 뒤 남은 것을 세어 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_3_lv2_missing_part_drill',
      lessonIds: ['1-1-u3-l2'],
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const w = rng.int(3, 9);
        const a = rng.int(1, w - 1);
        const b = w - a;
        const isGather = rng.bool();
        const askLeft = rng.bool();
        const ans = askLeft ? a : b;
        const html = isGather
          ? '( ' + (askLeft ? '<span class="inline-blank"></span>, ' + b : a + ', <span class="inline-blank"></span>') + ' ) → <b>' + w + '</b>'
          : '<b>' + w + '</b> → ( ' + (askLeft ? '<span class="inline-blank"></span>, ' + b : a + ', <span class="inline-blank"></span>') + ' )';
        return {
          fp: 'u11_3_l2_mpd_' + (isGather ? 'G' : 'S') + '_' + w + '_' + a + '_' + (askLeft ? 'L' : 'R'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l2',
          sourceTag: '수학익힘 유형',
          prompt: (isGather ? '두 수를 모아 ' + w + '가 되도록' : w + '를 두 수로 가르려 할 때') + ' □ 안에 알맞은 수를 써 보세요.',
          speechText: w + '와 ' + (askLeft ? b : a) + '의 짝이 되는 수는 얼마인가요?',
          visual: { type: 'formula-card', html: html },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            w + '는 ' + (askLeft ? b : a) + '과 어떤 수로 이루어져 있을까요?',
            (askLeft ? b : a) + '에 얼마를 더해야 ' + w + '가 될까요?',
            '알맞은 수는 ' + ans + '이에요!'
          ],
          explanation: w + '는 ' + a + '과 ' + b + '로 가를 수 있고, ' + a + '과 ' + b + '을 모으면 ' + w + '가 됩니다.',
          parentTip: '일일수학 연산처럼 숫자만 보고도 수 짝꿍을 바로 떠올리는 연습입니다.'
        };
      }
    },
    {
      id: 'u11_3_lv2_same_whole_pair',
      lessonIds: ['1-1-u3-l2'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const w = rng.int(5, 9);
        const a = rng.int(1, w - 1);
        const b = w - a;
        const correct = a + ' + ' + b;
        const cands = [];
        for (let k = 0; k < 10; k++) {
          const x = rng.int(1, 7);
          const y = rng.int(1, 8 - x);
          if (x + y !== w) cands.push(x + ' + ' + y);
        }
        const choices = uniqueChoices(rng, correct, cands);
        return {
          fp: 'u11_3_l2_swp_' + w + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l2',
          sourceTag: '수학익힘 유형',
          prompt: '모았을 때 <b>' + w + '</b>가 되는 두 수의 짝은 어느 것일까요?',
          speechText: '모았을 때 ' + w + '가 되는 두 수의 짝을 고르세요.',
          visual: { type: 'part-whole', whole: w, a: null, b: null },
          inputType: 'choice',
          choices: choices,
          answer: correct,
          answerDisplay: correct,
          hints: [
            '두 수를 더해 ' + w + '가 되는 보기를 찾아요.',
            '보기 중 ' + a + '과 ' + b + '을 모아 보세요.',
            a + ' + ' + b + ' = ' + w + '이에요!'
          ],
          explanation: a + '과 ' + b + '을 모으면 ' + w + '가 됩니다.',
          parentTip: '보기의 각 짝을 하나씩 모아 보며 ' + w + '가 되는 것을 찾게 하세요.'
        };
      }
    },
    {
      id: 'u11_3_lv3_double_split',
      lessonIds: ['1-1-u3-l2'],
      level: 3,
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
          sourceTag: '응용',
          prompt: '<b>' + w + '</b>' + ko.j(w, '을/를') + ' <b>' + a + '</b>' + ko.j(a, '과/와') + ' 어떤 수로 가른 다음, 그 어떤 수를 다시 <b>' + c + '</b>' + ko.j(c, '과/와') + ' <b>□</b>로 갈랐습니다. □ 안에 알맞은 수는 얼마일까요?',
          speechText: w + '를 ' + a + '과 어떤 수로 가르고, 그 수를 다시 ' + c + '과 빈칸으로 갈랐습니다. 빈칸은 얼마일까요?',
          visual: { type: 'formula-card', html: '<b>' + w + '</b> → (' + a + ', ★) &nbsp;/&nbsp; ★ → (' + c + ', <span class="inline-blank"></span>)' },
          inputType: 'keypad',
          answer: String(d),
          answerDisplay: String(d),
          hints: [
            '먼저 ' + w + '를 ' + a + '과 어떤 수(★)로 가르기 해 보세요.',
            w + '는 ' + a + '과 ' + b + '로 갈라지므로 ★ = ' + b + '이에요.',
            '이제 ' + b + '를 ' + c + '과 ' + d + '로 가르면 □ = ' + d + '이에요!'
          ],
          explanation: w + '를 ' + a + '과 ' + b + '로 가르고, ' + b + '를 다시 ' + c + '과 ' + d + '로 가르기 하므로 □는 ' + d + '입니다.',
          parentTip: '두 단계 가르기입니다. 첫 번째 가르기 결과(' + b + ')를 메모해 두고 다음 단계로 넘어가게 하세요.'
        };
      }
    },

    /* ======================== 3차시: 이야기를 만들어 볼까요 ======================== */
    {
      id: 'u11_3_lv1_story_add_pic',
      lessonIds: ['1-1-u3-l3'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const pair = rng.sample(ANIMALS, 2);
        const a = rng.int(1, 5);
        const b = rng.int(1, 9 - a);
        const total = a + b;
        const correct = a + ' + ' + b + ' = ' + total;
        const hi = Math.max(a, b), lo = Math.min(a, b);
        const altAdd = (total < 9) ? ((a + 1) + ' + ' + b + ' = ' + (total + 1)) : ((a > 1 ? a - 1 : a) + ' + ' + (b > 1 ? b - 1 : b) + ' = ' + (total - (a > 1 ? 1 : 0) - (b > 1 ? 1 : 0)));
        const choices = uniqueChoices(rng, correct, [
          hi + ' − ' + lo + ' = ' + (hi - lo),
          total + ' − ' + a + ' = ' + b,
          altAdd,
          total + ' − ' + b + ' = ' + a
        ]);
        return {
          fp: 'u11_3_l3_sap_' + pair[0].kind + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l3',
          sourceTag: '교과서 개념',
          prompt: pair[0].name + ' ' + a + '마리와 ' + pair[1].name + ' ' + b + '마리가 모두 몇 마리인지 나타내는 식은 어느 것일까요?',
          speechText: pair[0].name + ' ' + a + '마리와 ' + pair[1].name + ' ' + b + '마리가 모두 몇 마리인지 나타내는 식을 고르세요.',
          visual: { type: 'count-objects', rows: [{ kind: pair[0].kind, count: a }, { kind: pair[1].kind, count: b }] },
          inputType: 'choice',
          choices: choices,
          answer: correct,
          answerDisplay: correct,
          hints: [
            '‘모두 몇 마리’를 구할 때는 덧셈식을 써요.',
            a + '마리와 ' + b + '마리를 더하면 ' + total + '마리예요.',
            '알맞은 식은 ' + correct + '이에요!'
          ],
          explanation: '모두 몇 마리인지 구하는 덧셈 이야기는 ' + correct + '으로 나타냅니다.',
          parentTip: '‘모두’, ‘합하여’ 같은 말이 나오면 덧셈(+)을 떠올리게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv1_story_sub_pic',
      lessonIds: ['1-1-u3-l3'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const an = rng.pick(ANIMALS);
        const total = rng.int(4, 9);
        const b = rng.int(1, total - 1);
        const rem = total - b;
        const correct = total + ' − ' + b + ' = ' + rem;
        const altSubB = b === 1 ? 2 : b - 1;
        const dPool = [
          b + ' + ' + rem + ' = ' + total,
          total + ' − ' + altSubB + ' = ' + (total - altSubB),
          (total - 1) + ' − ' + (b > 1 ? b - 1 : 1) + ' = ' + ((total - 1) - (b > 1 ? b - 1 : 1))
        ];
        if (total + b <= 9) dPool.unshift(total + ' + ' + b + ' = ' + (total + b));
        else dPool.unshift(rem + ' + ' + b + ' = ' + total);
        const choices = uniqueChoices(rng, correct, dPool);
        return {
          fp: 'u11_3_l3_ssp_' + an.kind + '_' + total + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l3',
          sourceTag: '교과서 개념',
          prompt: an.name + ' <b>' + total + '마리</b> 중에서 <b>' + b + '마리</b>가 집으로 갔습니다. 그림에 알맞은 식은 어느 것일까요?',
          speechText: an.name + ' ' + total + '마리 중에서 ' + b + '마리가 집으로 갔습니다. 알맞은 식을 고르세요.',
          visual: { type: 'count-objects', kind: an.kind, count: total, crossed: b },
          inputType: 'choice',
          choices: choices,
          answer: correct,
          answerDisplay: correct,
          hints: [
            '처음 ' + total + '마리에서 ' + b + '마리가 줄었으니 뺄셈식이에요.',
            'X 표시가 된 수만큼 빼면 남은 수 ' + rem + '이 나와요.',
            '알맞은 식은 ' + correct + '이에요!'
          ],
          explanation: total + '마리에서 ' + b + '마리가 갔으므로 ' + correct + '입니다.',
          parentTip: 'X 표시가 된 그림은 덜어 내는 뺄셈 상황임을 이야기해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv2_story_make_eq',
      lessonIds: ['1-1-u3-l3'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const item = rng.pick(ITEMS);
        const isAdd = rng.bool();
        if (isAdd) {
          const a = rng.int(1, 5);
          const b = rng.int(1, 9 - a);
          const ans = a + b;
          const correct = a + ' + ' + b + ' = ' + ans;
          const badB = b + 1 <= 9 - a ? b + 1 : (b > 1 ? b - 1 : 0);
          const hi = Math.max(a, b), lo = Math.min(a, b);
          const choices = uniqueChoices(rng, correct, [
            ans + ' − ' + a + ' = ' + b,
            hi + ' − ' + lo + ' = ' + (hi - lo),
            a + ' + ' + badB + ' = ' + (a + badB),
            ans + ' − ' + b + ' = ' + a
          ]);
          return {
            fp: 'u11_3_l3_sme_add_' + name + '_' + a + '_' + b,
            lessonId: (ctx && ctx.lessonId) || '1-1-u3-l3',
            sourceTag: '수학익힘 유형',
            prompt: ko.w(name, '이가/가') + ' ' + item.name + ' <b>' + a + item.unit + '</b>를 가지고 있었는데 친구가 <b>' + b + item.unit + '</b>를 더 주었습니다. 알맞은 식은 어느 것일까요?',
            speechText: ko.w(name, '이가/가') + ' ' + item.name + ' ' + a + item.unit + '를 가지고 있었는데 ' + b + item.unit + '를 더 받았습니다. 알맞은 식을 고르세요.',
            visual: { type: 'count-objects', rows: [{ kind: item.kind, count: a }, { kind: item.kind, count: b }], perRow: 5, size: 'sm' },
            inputType: 'choice',
            choices: choices,
            answer: correct,
            answerDisplay: correct,
            hints: [
              '더 받았으므로 덧셈식을 만들어야 해요.',
              a + '에 ' + b + '을 더하면 ' + ans + '이에요.',
              '정답은 ' + correct + '이에요!'
            ],
            explanation: a + item.unit + '에 ' + b + item.unit + '를 더 받았으므로 ' + correct + '입니다.',
            parentTip: '문장을 읽고 늘어나면 덧셈, 줄어들면 뺄셈인지 먼저 구분하게 하세요.'
          };
        } else {
          const a = rng.int(4, 9);
          const b = rng.int(1, a - 1);
          const ans = a - b;
          const correct = a + ' − ' + b + ' = ' + ans;
          const choices = uniqueChoices(rng, correct, [
            b + ' + ' + ans + ' = ' + a,
            a + ' − ' + ans + ' = ' + b,
            (a - 1) + ' − ' + (b > 1 ? b - 1 : 1) + ' = ' + ((a - 1) - (b > 1 ? b - 1 : 1))
          ]);
          return {
            fp: 'u11_3_l3_sme_sub_' + name + '_' + a + '_' + b,
            lessonId: (ctx && ctx.lessonId) || '1-1-u3-l3',
            sourceTag: '수학익힘 유형',
            prompt: ko.w(name, '이가/가') + ' ' + item.name + ' <b>' + a + item.unit + '</b> 중에서 동생에게 <b>' + b + item.unit + '</b>를 주었습니다. 남은 ' + ko.w(item.name, '을/를') + ' 구하는 식은 어느 것일까요?',
            speechText: ko.w(name, '이가/가') + ' ' + item.name + ' ' + a + item.unit + ' 중에서 ' + b + item.unit + '를 동생에게 주었습니다. 남은 수를 구하는 식을 고르세요.',
            visual: { type: 'count-objects', kind: item.kind, count: a, crossed: b, perRow: 5, size: 'sm' },
            inputType: 'choice',
            choices: choices,
            answer: correct,
            answerDisplay: correct,
            hints: [
              '동생에게 주어서 줄었으므로 뺄셈식을 만들어요.',
              '처음 ' + a + '에서 준 ' + b + '을 빼야 해요.',
              '정답은 ' + correct + '이에요!'
            ],
            explanation: a + item.unit + '에서 ' + b + item.unit + '를 주었으므로 ' + correct + '입니다.',
            parentTip: '‘주었다’, ‘먹었다’, ‘남은’ 같은 표현이 나오면 뺄셈식임을 짚어 주세요.'
          };
        }
      }
    },
    {
      id: 'u11_3_lv2_story_answer_pic',
      lessonIds: ['1-1-u3-l3'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const item = rng.pick(ITEMS);
        const isAdd = rng.bool();
        if (isAdd) {
          const a = rng.int(2, 5);
          const b = rng.int(1, 9 - a);
          const ans = a + b;
          return {
            fp: 'u11_3_l3_sap2_add_' + item.kind + '_' + a + '_' + b,
            lessonId: (ctx && ctx.lessonId) || '1-1-u3-l3',
            sourceTag: '수학익힘 유형',
            prompt: '접시에 ' + ko.w(item.name, '이/가') + ' <b>' + a + item.unit + '</b> 있었는데 <b>' + b + item.unit + '</b>를 더 놓았습니다. 모두 몇 ' + item.unit + '일까요?',
            speechText: '접시에 ' + ko.w(item.name, '이/가') + ' ' + a + item.unit + ' 있었는데 ' + b + item.unit + '를 더 놓았습니다. 모두 몇 ' + item.unit + '일까요?',
            visual: { type: 'count-objects', rows: [{ kind: item.kind, count: a }, { kind: item.kind, count: b }] },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: ans + item.unit,
            answerUnit: item.unit,
            hints: [
              '더 놓았으므로 두 수를 더해야 해요.',
              a + ' + ' + b + '을 계산해 보세요.',
              a + ' + ' + b + ' = ' + ans + item.unit + '예요!'
            ],
            explanation: a + ' + ' + b + ' = ' + ans + '이므로 모두 ' + ans + item.unit + '입니다.',
            parentTip: '그림을 보며 스스로 짧은 덧셈 이야기를 소리 내어 말해 보게 하세요.'
          };
        } else {
          const a = rng.int(4, 9);
          const b = rng.int(1, a - 1);
          const ans = a - b;
          return {
            fp: 'u11_3_l3_sap2_sub_' + item.kind + '_' + a + '_' + b,
            lessonId: (ctx && ctx.lessonId) || '1-1-u3-l3',
            sourceTag: '수학익힘 유형',
            prompt: item.name + ' <b>' + a + item.unit + '</b> 중에서 <b>' + b + item.unit + '</b>를 사용했습니다. 남은 ' + ko.w(item.name, '은/는') + ' 몇 ' + item.unit + '일까요?',
            speechText: item.name + ' ' + a + item.unit + ' 중에서 ' + b + item.unit + '를 사용했습니다. 남은 것은 몇 ' + item.unit + '일까요?',
            visual: { type: 'count-objects', kind: item.kind, count: a, crossed: b },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: ans + item.unit,
            answerUnit: item.unit,
            hints: [
              'X 표시가 없는 그림의 개수를 세어 보아요.',
              a + ' − ' + b + '를 계산해요.',
              a + ' − ' + b + ' = ' + ans + item.unit + '예요!'
            ],
            explanation: a + ' − ' + b + ' = ' + ans + '이므로 ' + ans + item.unit + '가 남았습니다.',
            parentTip: 'X 표시가 지워진 개수(' + b + ')를 뜻한다는 것을 확인해 주세요.'
          };
        }
      }
    },
    {
      id: 'u11_3_lv3_story_compare_diff',
      lessonIds: ['1-1-u3-l3'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const pair = rng.sample(ITEMS, 2);
        const a = rng.int(4, 9);
        const b = rng.int(1, a - 1);
        const diff = a - b;
        return {
          fp: 'u11_3_l3_scd_' + pair[0].kind + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l3',
          sourceTag: '응용',
          prompt: ko.w(pair[0].name, '은/는') + ' ' + a + '개, ' + ko.w(pair[1].name, '은/는') + ' ' + b + '개 있습니다. <b>' + pair[0].name + '</b>' + ko.j(pair[0].name, '은/는') + ' ' + pair[1].name + '보다 몇 개 더 많을까요?',
          speechText: ko.w(pair[0].name, '은/는') + ' ' + a + '개, ' + ko.w(pair[1].name, '은/는') + ' ' + b + '개 있습니다. ' + ko.w(pair[0].name, '이/가') + ' 몇 개 더 많을까요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: pair[0].name, value: a, text: a + '개' },
              { label: pair[1].name, value: b, text: b + '개' }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: '?개 더 많음' }
          },
          inputType: 'keypad',
          answer: String(diff),
          answerDisplay: diff + '개',
          answerUnit: '개',
          hints: [
            '위아래로 하나씩 짝을 지어 보면 몇 개가 남는지 알 수 있어요.',
            '많고 적음의 차이는 큰 수에서 작은 수를 빼요: ' + a + ' − ' + b,
            a + ' − ' + b + ' = ' + diff + '개 더 많아요!'
          ],
          explanation: a + ' − ' + b + ' = ' + diff + '이므로 ' + pair[0].name + '가 ' + diff + '개 더 많습니다.',
          parentTip: '‘몇 개 더 많을까요?’는 덜어 내기가 아니라도 뺄셈으로 구한다는 점이 중요해요.'
        };
      }
    },

    /* ======================== 4차시: 덧셈을 알아볼까요 ======================== */
    {
      id: 'u11_3_lv1_add_concept_pic',
      lessonIds: ['1-1-u3-l4'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const item = rng.pick(ITEMS);
        const a = rng.int(1, 6);
        const b = rng.int(1, 9 - a);
        const ans = a + b;
        return {
          fp: 'u11_3_l4_acp_' + item.kind + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l4',
          sourceTag: '교과서 개념',
          prompt: '그림을 보고 덧셈식을 계산해 보세요: <b>' + a + ' + ' + b + ' = □</b>',
          speechText: a + ' 더하기 ' + b + '는 얼마일까요?',
          visual: { type: 'count-objects', rows: [{ kind: item.kind, count: a }, { kind: item.kind, count: b }] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '위 줄 ' + a + '개와 아래 줄 ' + b + '개를 모두 세어 보세요.',
            a + '에서부터 ' + b + '만큼 이어 세어요.',
            a + ' + ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: a + '개와 ' + b + '개를 더하면 모두 ' + ans + '개이므로 ' + a + ' + ' + b + ' = ' + ans + '입니다.',
          parentTip: '덧셈 기호(+)가 ‘모으기/더하기’를 뜻한다는 것을 그림과 연결해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv1_add_read_choice',
      lessonIds: ['1-1-u3-l4'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a = rng.int(1, 6);
        const b = rng.int(1, 9 - a);
        const c = a + b;
        const jEun = ko.j(b, '은/는');
        const jGwa = ko.j(c, '과/와');
        const exactCorrect = a + ' 더하기 ' + b + jEun + ' ' + c + jGwa + ' 같습니다';
        const choices = uniqueChoices(rng, exactCorrect, [
          a + ' 빼기 ' + b + jEun + ' ' + c + jGwa + ' 같습니다',
          a + ' 더하기 ' + c + ko.j(c, '은/는') + ' ' + b + ko.j(b, '과/와') + ' 같습니다',
          b + ' 더하기 ' + c + ko.j(c, '은/는') + ' ' + a + ko.j(a, '과/와') + ' 같습니다'
        ]);
        return {
          fp: 'u11_3_l4_arc_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l4',
          sourceTag: '교과서 개념',
          prompt: '덧셈식 <b>' + a + ' + ' + b + ' = ' + c + '</b>를 바르게 읽은 것은 어느 것일까요?',
          speechText: a + ' 더하기 ' + b + '는 ' + c + '과 같습니다. 이 식을 바르게 읽은 보기를 고르세요.',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' = ' + c + '</b>' },
          inputType: 'choice',
          choices: choices,
          answer: exactCorrect,
          answerDisplay: exactCorrect,
          hints: [
            '+ 는 ‘더하기’, = 는 ‘같습니다’라고 읽어요.',
            '앞에서부터 숫자 순서대로 ' + a + ', ' + b + ', ' + c + '을 읽어요.',
            '‘' + exactCorrect + '’이 맞아요!'
          ],
          explanation: a + ' + ' + b + ' = ' + c + '는 ‘' + exactCorrect + '’이라고 읽습니다.',
          parentTip: '‘더하기’와 ‘합’의 읽는 방법을 소리 내어 한 번 읽어 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_3_lv2_add_part_whole',
      lessonIds: ['1-1-u3-l4'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(1, 7);
        const b = rng.int(1, 9 - a);
        const ans = a + b;
        return {
          fp: 'u11_3_l4_apw_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l4',
          sourceTag: '수학익힘 유형',
          prompt: '모으기 그림을 덧셈식으로 나타내어 계산해 보세요: <b>' + a + ' + ' + b + ' = □</b>',
          speechText: '모으기 그림을 보고 ' + a + ' 더하기 ' + b + '를 계산해 보세요.',
          visual: { type: 'part-whole', whole: null, a: a, b: b },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '모으기 그림의 아래 두 수 ' + a + '과 ' + b + '을 더해요.',
            a + '에서 ' + b + '만큼 이어 세어 보아요.',
            a + ' + ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: a + '과 ' + b + '을 모으면 ' + ans + '이므로 ' + a + ' + ' + b + ' = ' + ans + '입니다.',
          parentTip: '모으기 도식이 곧 덧셈식임을 자연스럽게 연결해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv2_add_word_basic',
      lessonIds: ['1-1-u3-l4'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const item = rng.pick(ITEMS);
        const a = rng.int(2, 6);
        const b = rng.int(1, 9 - a);
        const ans = a + b;
        return {
          fp: 'u11_3_l4_awb_' + name + '_' + item.kind + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l4',
          sourceTag: '수학익힘 유형',
          prompt: ko.w(name, '이가/가') + ' 어제 ' + item.name + ' <b>' + a + item.unit + '</b>, 오늘 <b>' + b + item.unit + '</b>를 모았습니다. 모은 ' + ko.w(item.name, '은/는') + ' 모두 몇 ' + item.unit + '일까요?',
          speechText: ko.w(name, '이가/가') + ' 어제 ' + item.name + ' ' + a + item.unit + ', 오늘 ' + b + item.unit + '를 모았습니다. 모두 몇 ' + item.unit + '일까요?',
          visual: { type: 'part-whole', whole: null, a: a, b: b },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + item.unit,
          answerUnit: item.unit,
          hints: [
            '어제 모은 수와 오늘 모은 수를 더해요.',
            '덧셈식: ' + a + ' + ' + b,
            a + ' + ' + b + ' = ' + ans + item.unit + '예요!'
          ],
          explanation: a + ' + ' + b + ' = ' + ans + '이므로 모두 ' + ans + item.unit + '입니다.',
          parentTip: '문장에서 두 수(' + a + ', ' + b + ')에 동그라미 치고 덧셈식을 먼저 써 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_3_lv3_add_choose_cards',
      lessonIds: ['1-1-u3-l4'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const cards = rng.sample([1, 2, 3, 4, 5], 3);
        const sorted = cards.slice().sort(function (x, y) { return x - y; });
        if (sorted[1] + sorted[2] > 9) {
          sorted[2] = 9 - sorted[1];
          if (sorted[2] === sorted[1] || sorted[2] === sorted[0]) sorted[2] = sorted[0] + 1;
        }
        const shown = rng.shuffle(sorted);
        const big1 = sorted[2], big2 = sorted[1];
        const ans = big1 + big2;
        return {
          fp: 'u11_3_l4_acc_' + sorted.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l4',
          sourceTag: '응용',
          prompt: '수 카드 [<b>' + shown.join('</b>], [<b>') + '</b>] 중에서 <b>2장</b>을 골라 더했을 때 만들 수 있는 <b>가장 큰 수</b>는 얼마일까요?',
          speechText: '수 카드 ' + shown.join(', ') + ' 중에서 두 장을 골라 더했을 때 만들 수 있는 가장 큰 수는 얼마일까요?',
          visual: { type: 'digit-cards', cards: shown.map(String) },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '더해서 가장 큰 수가 되려면 가장 큰 카드 2장을 골라야 해요.',
            '가장 큰 두 수는 ' + big1 + '과 ' + big2 + '이에요.',
            big1 + ' + ' + big2 + ' = ' + ans + '이에요!'
          ],
          explanation: '가장 큰 두 수 ' + big1 + '과 ' + big2 + '을 더하면 ' + big1 + ' + ' + big2 + ' = ' + ans + '입니다.',
          parentTip: '세 장 중 가장 작은 카드를 빼고 나머지 두 장을 더하면 가장 큰 합이 됩니다.'
        };
      }
    },

    /* ======================== 5차시: 덧셈을 해 볼까요 ======================== */
    {
      id: 'u11_3_lv1_add_drill',
      lessonIds: ['1-1-u3-l5'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.3,
      generate: function (rng, ctx) {
        const a = rng.int(1, 8);
        const b = rng.int(1, 9 - a);
        const ans = a + b;
        return {
          fp: 'u11_3_l5_ad_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l5',
          sourceTag: '교과서 개념',
          prompt: '덧셈을 해 보세요.',
          speechText: a + ' 더하기 ' + b + '는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '두 수 중 큰 수(' + Math.max(a, b) + ')에서 작은 수(' + Math.min(a, b) + ')만큼 이어 세어 보아요.',
            a + '와 ' + b + '을 모으면 얼마일까요?',
            a + ' + ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + ans + '입니다.',
          parentTip: '10이 넘지 않는 한 자리 수 덧셈을 막힘없이 암산할 수 있도록 연습해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv1_add_commute',
      lessonIds: ['1-1-u3-l5'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a = rng.int(1, 6);
        let b = rng.int(1, 9 - a);
        if (a === b) b = a === 1 ? 2 : a - 1;
        const sum = a + b;
        const correct = b + ' + ' + a;
        const cands = [];
        for (let k = 0; k < 12; k++) {
          const x = rng.int(1, 7);
          const y = rng.int(1, 8 - x);
          if (x + y !== sum) cands.push(x + ' + ' + y);
        }
        const choices = uniqueChoices(rng, correct, cands);
        return {
          fp: 'u11_3_l5_acm_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l5',
          sourceTag: '교과서 개념',
          prompt: '<b>' + a + ' + ' + b + '</b>와 계산 결과가 같은 덧셈식은 어느 것일까요?',
          speechText: a + ' 더하기 ' + b + '와 계산 결과가 같은 덧셈식을 고르세요.',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' =</b> □' },
          inputType: 'choice',
          choices: choices,
          answer: correct,
          answerDisplay: correct,
          hints: [
            a + ' + ' + b + ' = ' + sum + '이에요.',
            '두 수의 순서를 바꾸어 더해도 합은 같아요.',
            b + ' + ' + a + ' = ' + sum + '이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + sum + '이고, 순서를 바꾼 ' + b + ' + ' + a + '도 ' + sum + '입니다.',
          parentTip: '‘3 + 5’와 ‘5 + 3’의 답이 같다는 교환 성질을 자연스럽게 익히게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv2_add_blank_drill',
      lessonIds: ['1-1-u3-l5'],
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const c = rng.int(3, 9);
        const a = rng.int(1, c - 1);
        const b = c - a;
        const blankFirst = rng.bool();
        const ans = blankFirst ? a : b;
        const html = blankFirst
          ? '<span class="inline-blank"></span> <b>+ ' + b + ' = ' + c + '</b>'
          : '<b>' + a + ' +</b> <span class="inline-blank"></span> <b>= ' + c + '</b>';
        return {
          fp: 'u11_3_l5_abd_' + (blankFirst ? 'F' : 'S') + '_' + c + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l5',
          sourceTag: '수학익힘 유형',
          prompt: '□ 안에 알맞은 수를 써넣으세요.',
          speechText: (blankFirst ? '빈칸 더하기 ' + b + '는 ' + c : a + ' 더하기 빈칸은 ' + c) + '입니다. 빈칸은 얼마일까요?',
          visual: { type: 'formula-card', html: html },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            c + '를 ' + (blankFirst ? b : a) + '과 몇으로 가를 수 있는지 생각해요.',
            c + ' − ' + (blankFirst ? b : a) + '를 계산해도 구할 수 있어요.',
            '□ 안에 들어갈 수는 ' + ans + '이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + c + '이므로 □는 ' + ans + '입니다.',
          parentTip: '덧셈식의 빈칸은 ‘가르기’나 ‘거꾸로 빼기’로 쉽게 찾을 수 있습니다.'
        };
      }
    },
    {
      id: 'u11_3_lv2_add_compare',
      lessonIds: ['1-1-u3-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a1 = rng.int(1, 6), b1 = rng.int(1, 9 - a1);
        const a2 = rng.int(1, 6), b2 = rng.int(1, 9 - a2);
        const s1 = a1 + b1, s2 = a2 + b2;
        const ans = s1 > s2 ? '>' : (s1 < s2 ? '<' : '=');
        return {
          fp: 'u11_3_l5_acmp_' + a1 + '_' + b1 + '_' + a2 + '_' + b2,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l5',
          sourceTag: '수학익힘 유형',
          prompt: '두 덧셈식의 크기를 비교하여 ○ 안에 알맞은 기호를 고르세요.',
          speechText: a1 + ' 더하기 ' + b1 + '과 ' + a2 + ' 더하기 ' + b2 + '의 크기를 비교하세요.',
          visual: { type: 'compare-box', left: a1 + ' + ' + b1, right: a2 + ' + ' + b2 },
          inputType: 'compare',
          choices: ['>', '=', '<'],
          answer: ans,
          hints: [
            '먼저 왼쪽 식과 오른쪽 식을 각각 계산해요.',
            '왼쪽은 ' + s1 + ', 오른쪽은 ' + s2 + '이에요.',
            s1 + '과 ' + s2 + '을 비교하면 ‘' + ans + '’이 맞아요!'
          ],
          explanation: a1 + ' + ' + b1 + ' = ' + s1 + ', ' + a2 + ' + ' + b2 + ' = ' + s2 + '이므로 ' + s1 + ' ' + ans + ' ' + s2 + '입니다.',
          parentTip: '양쪽 식 아래에 계산 결과를 작게 적어 두고 비교하면 실수가 줄어듭니다.'
        };
      }
    },
    {
      id: 'u11_3_lv3_add_two_step',
      lessonIds: ['1-1-u3-l5'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const names = rng.sample(NAMES, 3);
        const item = rng.pick(ITEMS);
        const a = rng.int(1, 4);
        const b = rng.int(1, 5 - a);
        const c = rng.int(1, 9 - a - b);
        const ans = a + b + c;
        return {
          fp: 'u11_3_l5_a2s_' + item.kind + '_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l5',
          sourceTag: '응용',
          prompt: ko.w(item.name, '을/를') + ' ' + ko.w(names[0], '은/는') + ' <b>' + a + item.unit + '</b>, ' + ko.w(names[1], '은/는') + ' <b>' + b + item.unit + '</b>, ' + ko.w(names[2], '은/는') + ' <b>' + c + item.unit + '</b> 가지고 있습니다. 세 사람이 가진 ' + ko.w(item.name, '은/는') + ' 모두 몇 ' + item.unit + '일까요?',
          speechText: names[0] + ' ' + a + item.unit + ', ' + names[1] + ' ' + b + item.unit + ', ' + names[2] + ' ' + c + item.unit + '를 모두 합하면 몇 ' + item.unit + '일까요?',
          visual: {
            type: 'info-table',
            headers: ['이름', names[0], names[1], names[2]],
            rows: [[item.name, a + item.unit, b + item.unit, c + item.unit]]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + item.unit,
          answerUnit: item.unit,
          hints: [
            '먼저 ' + names[0] + '와 ' + names[1] + '의 것을 더해요: ' + a + ' + ' + b + ' = ' + (a + b),
            '거기에 ' + names[2] + '의 것 ' + c + item.unit + '를 더해요.',
            (a + b) + ' + ' + c + ' = ' + ans + item.unit + '예요!'
          ],
          explanation: a + ' + ' + b + ' = ' + (a + b) + ', ' + (a + b) + ' + ' + c + ' = ' + ans + '이므로 모두 ' + ans + item.unit + '입니다.',
          parentTip: '세 수를 더할 때는 앞의 두 수부터 차례로 더하도록 안내해 주세요.'
        };
      }
    },

    /* ======================== 6차시: 뺄셈을 알아볼까요 ======================== */
    {
      id: 'u11_3_lv1_sub_concept_pic',
      lessonIds: ['1-1-u3-l6'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const item = rng.pick(ITEMS);
        const a = rng.int(3, 9);
        const b = rng.int(1, a - 1);
        const ans = a - b;
        return {
          fp: 'u11_3_l6_scp_' + item.kind + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l6',
          sourceTag: '교과서 개념',
          prompt: '그림을 보고 뺄셈식을 계산해 보세요: <b>' + a + ' − ' + b + ' = □</b>',
          speechText: a + ' 빼기 ' + b + '는 얼마일까요?',
          visual: { type: 'count-objects', kind: item.kind, count: a, crossed: b },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '전체 ' + a + '개에서 X 표시가 된 ' + b + '개를 빼요.',
            'X 표시가 되지 않고 남은 그림을 세어 보세요.',
            a + ' − ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: a + '개에서 ' + b + '개를 덜어 내면 ' + ans + '개가 남으므로 ' + a + ' − ' + b + ' = ' + ans + '입니다.',
          parentTip: '뺄셈 기호(−)가 ‘덜어 내기’를 뜻한다는 것을 그림과 연결해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv1_sub_read_choice',
      lessonIds: ['1-1-u3-l6'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a = rng.int(3, 9);
        const b = rng.int(1, a - 1);
        const c = a - b;
        const jEun = ko.j(b, '은/는');
        const jGwa = ko.j(c, '과/와');
        const correct = a + ' 빼기 ' + b + jEun + ' ' + c + jGwa + ' 같습니다';
        const choices = uniqueChoices(rng, correct, [
          a + ' 더하기 ' + b + jEun + ' ' + c + jGwa + ' 같습니다',
          b + ' 빼기 ' + a + ko.j(a, '은/는') + ' ' + c + jGwa + ' 같습니다',
          a + ' 빼기 ' + c + ko.j(c, '은/는') + ' ' + b + ko.j(b, '과/와') + ' 같습니다'
        ]);
        return {
          fp: 'u11_3_l6_src_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l6',
          sourceTag: '교과서 개념',
          prompt: '뺄셈식 <b>' + a + ' − ' + b + ' = ' + c + '</b>를 바르게 읽은 것은 어느 것일까요?',
          speechText: a + ' 빼기 ' + b + '는 ' + c + '과 같습니다. 이 식을 바르게 읽은 보기를 고르세요.',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' = ' + c + '</b>' },
          inputType: 'choice',
          choices: choices,
          answer: correct,
          answerDisplay: correct,
          hints: [
            '− 는 ‘빼기’, = 는 ‘같습니다’라고 읽어요.',
            '앞에서부터 숫자 순서대로 ' + a + ', ' + b + ', ' + c + '을 읽어요.',
            '‘' + correct + '’이 맞아요!'
          ],
          explanation: a + ' − ' + b + ' = ' + c + '는 ‘' + correct + '’이라고 읽습니다.',
          parentTip: '‘빼기’와 ‘차’의 뜻을 소리 내어 읽으며 익히게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv2_sub_part_whole',
      lessonIds: ['1-1-u3-l6'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const whole = rng.int(3, 9);
        const partA = rng.int(1, whole - 1);
        const ans = whole - partA;
        return {
          fp: 'u11_3_l6_spw_' + whole + '_' + partA,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l6',
          sourceTag: '수학익힘 유형',
          prompt: '가르기 그림을 뺄셈식으로 나타내어 계산해 보세요: <b>' + whole + ' − ' + partA + ' = □</b>',
          speechText: '가르기 그림을 보고 ' + whole + ' 빼기 ' + partA + '를 계산해 보세요.',
          visual: { type: 'part-whole', whole: whole, a: partA, b: null },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '전체 ' + whole + '에서 한 부분 ' + partA + '을 빼는 식이에요.',
            whole + '를 ' + partA + '과 몇으로 가를 수 있나요?',
            whole + ' − ' + partA + ' = ' + ans + '이에요!'
          ],
          explanation: whole + '를 ' + partA + '과 ' + ans + '로 가를 수 있으므로 ' + whole + ' − ' + partA + ' = ' + ans + '입니다.',
          parentTip: '가르기를 뺄셈식으로 바로 바꿀 수 있으면 암산 속도가 크게 빨라집니다.'
        };
      }
    },
    {
      id: 'u11_3_lv2_sub_word_basic',
      lessonIds: ['1-1-u3-l6'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const item = rng.pick(ITEMS);
        const a = rng.int(4, 9);
        const b = rng.int(1, a - 1);
        const ans = a - b;
        return {
          fp: 'u11_3_l6_swb_' + name + '_' + item.kind + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l6',
          sourceTag: '수학익힘 유형',
          prompt: ko.w(name, '이가/가') + ' ' + item.name + ' <b>' + a + item.unit + '</b>를 가지고 있었는데 <b>' + b + item.unit + '</b>를 친구에게 주었습니다. 남은 ' + ko.w(item.name, '은/는') + ' 몇 ' + item.unit + '일까요?',
          speechText: ko.w(name, '이가/가') + ' ' + item.name + ' ' + a + item.unit + ' 중 ' + b + item.unit + '를 친구에게 주었습니다. 남은 것은 몇 ' + item.unit + '일까요?',
          visual: { type: 'count-objects', kind: item.kind, count: a, crossed: b, perRow: 5, size: 'sm' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + item.unit,
          answerUnit: item.unit,
          hints: [
            '친구에게 주었으므로 처음 수에서 빼야 해요.',
            '뺄셈식: ' + a + ' − ' + b,
            a + ' − ' + b + ' = ' + ans + item.unit + '예요!'
          ],
          explanation: a + ' − ' + b + ' = ' + ans + '이므로 남은 ' + item.name + '는 ' + ans + item.unit + '입니다.',
          parentTip: '‘주었다’, ‘남은 것은’ 같은 표현이 나오면 뺄셈식을 세우게 하세요.'
        };
      }
    },
    {
      id: 'u11_3_lv3_sub_diff_word',
      lessonIds: ['1-1-u3-l6'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const names = rng.sample(NAMES, 2);
        const item = rng.pick(ITEMS);
        const a = rng.int(4, 9);
        const b = rng.int(1, a - 1);
        const diff = a - b;
        return {
          fp: 'u11_3_l6_sdw_' + item.kind + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l6',
          sourceTag: '응용',
          prompt: ko.w(names[0], '은/는') + ' ' + item.name + ' <b>' + a + item.unit + '</b>, ' + ko.w(names[1], '은/는') + ' <b>' + b + item.unit + '</b>를 가지고 있습니다. ' + ko.w(names[0], '이가/가') + ' ' + names[1] + '보다 몇 ' + item.unit + ' 더 많이 가지고 있을까요?',
          speechText: ko.w(names[0], '은/는') + ' ' + a + item.unit + ', ' + ko.w(names[1], '은/는') + ' ' + b + item.unit + '를 가지고 있습니다. ' + ko.w(names[0], '이가/가') + ' 몇 ' + item.unit + ' 더 많을까요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: names[0], value: a, text: a + item.unit },
              { label: names[1], value: b, text: b + item.unit }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: '? ' + item.unit + ' 더 많음' }
          },
          inputType: 'keypad',
          answer: String(diff),
          answerDisplay: diff + item.unit,
          answerUnit: item.unit,
          hints: [
            '두 사람이 가진 개수의 차이를 구하는 문제예요.',
            '더 많은 수 ' + a + '에서 적은 수 ' + b + '를 빼요.',
            a + ' − ' + b + ' = ' + diff + item.unit + ' 더 많아요!'
          ],
          explanation: a + ' − ' + b + ' = ' + diff + '이므로 ' + names[0] + '가 ' + diff + item.unit + ' 더 많이 가지고 있습니다.',
          parentTip: '두 수의 차이를 구할 때도 뺄셈식을 사용한다는 것을 짚어 주세요.'
        };
      }
    },

    /* ======================== 7차시: 뺄셈을 해 볼까요 ======================== */
    {
      id: 'u11_3_lv1_sub_drill',
      lessonIds: ['1-1-u3-l7'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.3,
      generate: function (rng, ctx) {
        const a = rng.int(2, 9);
        const b = rng.int(1, a - 1);
        const ans = a - b;
        return {
          fp: 'u11_3_l7_sd_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l7',
          sourceTag: '교과서 개념',
          prompt: '뺄셈을 해 보세요.',
          speechText: a + ' 빼기 ' + b + '는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            a + '에서부터 ' + b + '만큼 거꾸로 세어 보세요.',
            a + '를 ' + b + '과 몇으로 가를 수 있을까요?',
            a + ' − ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: a + ' − ' + b + ' = ' + ans + '입니다.',
          parentTip: '거꾸로 세기나 가르기를 이용해 한 자리 수 뺄셈을 정확히 풀도록 연습해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv1_sub_pic_match',
      lessonIds: ['1-1-u3-l7'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const item = rng.pick(ITEMS);
        const a = rng.int(4, 9);
        const b = rng.int(1, a - 1);
        const rem = a - b;
        const correct = a + ' − ' + b + ' = ' + rem;
        const choices = uniqueChoices(rng, correct, [
          a + ' − ' + rem + ' = ' + b,
          b + ' + ' + rem + ' = ' + a,
          (a - 1) + ' − ' + b + ' = ' + (rem - 1 >= 0 ? rem - 1 : 0)
        ]);
        return {
          fp: 'u11_3_l7_spm_' + item.kind + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l7',
          sourceTag: '교과서 개념',
          prompt: '그림을 보고 알맞은 뺄셈식을 고르세요.',
          speechText: item.name + ' ' + a + '개에서 ' + b + '개를 지운 그림에 알맞은 뺄셈식을 고르세요.',
          visual: { type: 'count-objects', kind: item.kind, count: a, crossed: b },
          inputType: 'choice',
          choices: choices,
          answer: correct,
          answerDisplay: correct,
          hints: [
            '처음 개수는 모두 ' + a + '개이고, X 표시가 ' + b + '개 있어요.',
            '‘전체 개수 − 지운 개수 = 남은 개수’ 순서로 식을 찾아요.',
            '정답은 ' + correct + '이에요!'
          ],
          explanation: '전체 ' + a + '개에서 ' + b + '개를 지웠으므로 ' + correct + '입니다.',
          parentTip: '전체 개수에서 X 표시된 개수를 빼는 식의 순서를 헷갈리지 않게 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv2_sub_blank_drill',
      lessonIds: ['1-1-u3-l7'],
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const askMinuend = rng.bool();
        if (askMinuend) {
          const b = rng.int(1, 6);
          const c = rng.int(1, 9 - b);
          const a = b + c;
          return {
            fp: 'u11_3_l7_sbd_M_' + b + '_' + c,
            lessonId: (ctx && ctx.lessonId) || '1-1-u3-l7',
            sourceTag: '수학익힘 유형',
            prompt: '□ 안에 알맞은 수를 써넣으세요.',
            speechText: '빈칸 빼기 ' + b + '는 ' + c + '입니다. 빈칸은 얼마일까요?',
            visual: { type: 'formula-card', html: '<span class="inline-blank"></span> <b>− ' + b + ' = ' + c + '</b>' },
            inputType: 'keypad',
            answer: String(a),
            answerDisplay: String(a),
            hints: [
              '어떤 수에서 ' + b + '을 뺐더니 ' + c + '이 남았어요.',
              '뺀 수 ' + b + '과 남은 수 ' + c + '을 다시 모으면 원래 수가 돼요.',
              b + ' + ' + c + ' = ' + a + '이에요!'
            ],
            explanation: a + ' − ' + b + ' = ' + c + '이므로 □는 ' + a + '입니다.',
            parentTip: '앞의 빈칸(전체 수)을 구할 때는 두 수를 모아서(더해서) 구한다고 알려 주세요.'
          };
        } else {
          const a = rng.int(3, 9);
          const c = rng.int(1, a - 1);
          const b = a - c;
          return {
            fp: 'u11_3_l7_sbd_S_' + a + '_' + c,
            lessonId: (ctx && ctx.lessonId) || '1-1-u3-l7',
            sourceTag: '수학익힘 유형',
            prompt: '□ 안에 알맞은 수를 써넣으세요.',
            speechText: a + ' 빼기 빈칸은 ' + c + '입니다. 빈칸은 얼마일까요?',
            visual: { type: 'formula-card', html: '<b>' + a + ' −</b> <span class="inline-blank"></span> <b>= ' + c + '</b>' },
            inputType: 'keypad',
            answer: String(b),
            answerDisplay: String(b),
            hints: [
              a + '에서 얼마를 빼면 ' + c + '이 남을까요?',
              a + '를 ' + c + '과 몇으로 가를 수 있는지 생각해요.',
              a + ' − ' + c + ' = ' + b + '이므로 □ = ' + b + '이에요!'
            ],
            explanation: a + ' − ' + b + ' = ' + c + '이므로 □는 ' + b + '입니다.',
            parentTip: '가운데 빈칸을 구할 때는 전체에서 남은 수를 빼면 됩니다.'
          };
        }
      }
    },
    {
      id: 'u11_3_lv2_sub_compare',
      lessonIds: ['1-1-u3-l7'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a1 = rng.int(3, 9), b1 = rng.int(1, a1 - 1);
        const a2 = rng.int(3, 9), b2 = rng.int(1, a2 - 1);
        const d1 = a1 - b1, d2 = a2 - b2;
        const ans = d1 > d2 ? '>' : (d1 < d2 ? '<' : '=');
        return {
          fp: 'u11_3_l7_scmp_' + a1 + '_' + b1 + '_' + a2 + '_' + b2,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l7',
          sourceTag: '수학익힘 유형',
          prompt: '두 뺄셈식의 크기를 비교하여 ○ 안에 알맞은 기호를 고르세요.',
          speechText: a1 + ' 빼기 ' + b1 + '과 ' + a2 + ' 빼기 ' + b2 + '의 크기를 비교하세요.',
          visual: { type: 'compare-box', left: a1 + ' − ' + b1, right: a2 + ' − ' + b2 },
          inputType: 'compare',
          choices: ['>', '=', '<'],
          answer: ans,
          hints: [
            '먼저 왼쪽 식과 오른쪽 식의 차를 각각 구해요.',
            '왼쪽은 ' + d1 + ', 오른쪽은 ' + d2 + '이에요.',
            d1 + '과 ' + d2 + '을 비교하면 ‘' + ans + '’이 맞아요!'
          ],
          explanation: a1 + ' − ' + b1 + ' = ' + d1 + ', ' + a2 + ' − ' + b2 + ' = ' + d2 + '이므로 ' + d1 + ' ' + ans + ' ' + d2 + '입니다.',
          parentTip: '양쪽 뺄셈 결과를 먼저 구한 뒤 크기를 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv3_sub_two_step',
      lessonIds: ['1-1-u3-l7'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const item = rng.pick(ITEMS);
        const a = rng.int(5, 9);
        const b = rng.int(1, a - 2);
        const c = rng.int(1, a - b);
        const mid = a - b;
        const ans = mid - c;
        return {
          fp: 'u11_3_l7_s2s_' + item.kind + '_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l7',
          sourceTag: '응용',
          prompt: item.name + ' <b>' + a + item.unit + '</b> 중에서 ' + ko.w(name, '이가/가') + ' 어제 <b>' + b + item.unit + '</b>, 오늘 <b>' + c + item.unit + '</b>를 사용했습니다. 남은 ' + ko.w(item.name, '은/는') + ' 몇 ' + item.unit + '일까요?',
          speechText: item.name + ' ' + a + item.unit + ' 중에서 어제 ' + b + item.unit + ', 오늘 ' + c + item.unit + '를 사용했습니다. 남은 것은 몇 ' + item.unit + '일까요?',
          visual: {
            type: 'info-table',
            headers: ['처음', '어제 사용', '오늘 사용', '남은 수'],
            rows: [[a + item.unit, b + item.unit, c + item.unit, '?']]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + item.unit,
          answerUnit: item.unit,
          hints: [
            '어제 사용한 만큼 먼저 빼요: ' + a + ' − ' + b + ' = ' + mid,
            '거기에서 오늘 사용한 ' + c + item.unit + '를 한 번 더 빼요.',
            mid + ' − ' + c + ' = ' + ans + item.unit + '예요!'
          ],
          explanation: a + ' − ' + b + ' = ' + mid + ', ' + mid + ' − ' + c + ' = ' + ans + '이므로 ' + ans + item.unit + '가 남았습니다.',
          parentTip: '두 번 빼야 하는 상황에서는 첫 번째 뺀 결과(' + mid + ')를 적어 두고 다음을 빼게 하세요.'
        };
      }
    },

    /* ======================== 8차시: 0이 있는 덧셈과 뺄셈 ======================== */
    {
      id: 'u11_3_lv1_zero_add_drill',
      lessonIds: ['1-1-u3-l8'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.3,
      generate: function (rng, ctx) {
        const a = rng.int(1, 9);
        const zeroLeft = rng.bool();
        const expr = zeroLeft ? ('0 + ' + a) : (a + ' + 0');
        return {
          fp: 'u11_3_l8_zad_' + (zeroLeft ? 'L' : 'R') + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l8',
          sourceTag: '교과서 개념',
          prompt: '0이 있는 덧셈을 해 보세요.',
          speechText: (zeroLeft ? '0 더하기 ' + a : a + ' 더하기 0') + '은 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + expr + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(a),
          answerDisplay: String(a),
          hints: [
            '0은 아무것도 없다는 뜻이에요.',
            '어떤 수에 0을 더하면 원래 수와 같아요.',
            expr + ' = ' + a + '이에요!'
          ],
          explanation: '어떤 수에 0을 더하거나 0에 어떤 수를 더하면 그 수 그대로 ' + a + '입니다.',
          parentTip: '‘0을 더하면 변하지 않는다’는 성질을 빈 접시에 사과를 넣는 비유로 설명해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv1_zero_sub_drill',
      lessonIds: ['1-1-u3-l8'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.3,
      generate: function (rng, ctx) {
        const a = rng.int(1, 9);
        const subSelf = rng.bool();
        const ans = subSelf ? 0 : a;
        const expr = subSelf ? (a + ' − ' + a) : (a + ' − 0');
        return {
          fp: 'u11_3_l8_zsd_' + (subSelf ? 'S' : 'Z') + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l8',
          sourceTag: '교과서 개념',
          prompt: '0이 있는 뺄셈을 해 보세요.',
          speechText: (subSelf ? a + ' 빼기 ' + a : a + ' 빼기 0') + '은 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + expr + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            subSelf ? '가지고 있는 것을 모두 빼면 얼마가 남을까요?' : '하나도 빼지 않으면 그대로 남아요.',
            subSelf ? a + '개에서 ' + a + '개를 모두 덜어 내어요.' : a + '개에서 0개를 덜어 내어요.',
            expr + ' = ' + ans + '이에요!'
          ],
          explanation: subSelf
            ? '같은 수끼리 빼면 아무것도 남지 않으므로 ' + expr + ' = 0입니다.'
            : '어떤 수에서 0을 빼면 그대로이므로 ' + expr + ' = ' + a + '입니다.',
          parentTip: '‘자기 자신을 빼면 0’, ‘0을 빼면 그대로’ 두 가지를 구별해 연습시켜 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv2_zero_word',
      lessonIds: ['1-1-u3-l8'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const item = rng.pick(ITEMS);
        const a = rng.int(2, 9);
        const mode = rng.pick(['add0', 'sub0', 'subAll']);
        if (mode === 'add0') {
          return {
            fp: 'u11_3_l8_zw_add0_' + item.kind + '_' + a,
            lessonId: (ctx && ctx.lessonId) || '1-1-u3-l8',
            sourceTag: '수학익힘 유형',
            prompt: '빈 바구니에 ' + ko.w(name, '이가/가') + ' ' + item.name + ' <b>' + a + item.unit + '</b>를 넣었습니다. 바구니 안의 ' + ko.w(item.name, '은/는') + ' 모두 몇 ' + item.unit + '일까요?',
            speechText: '빈 바구니에 ' + item.name + ' ' + a + item.unit + '를 넣었습니다. 모두 몇 ' + item.unit + '일까요?',
            visual: { type: 'count-objects', rows: [{ kind: item.kind, count: 0 }, { kind: item.kind, count: a }], perRow: 5, size: 'sm' },
            inputType: 'keypad',
            answer: String(a),
            answerDisplay: a + item.unit,
            answerUnit: item.unit,
            hints: [
              '빈 바구니에는 처음에 0개가 있었어요.',
              '식으로 쓰면 0 + ' + a + '이에요.',
              '0 + ' + a + ' = ' + a + item.unit + '예요!'
            ],
            explanation: '처음에 0개가 있던 곳에 ' + a + item.unit + '를 넣었으므로 0 + ' + a + ' = ' + a + item.unit + '입니다.',
            parentTip: '‘빈 바구니’, ‘하나도 없었다’가 숫자 0을 뜻함을 짚어 주세요.'
          };
        } else if (mode === 'sub0') {
          return {
            fp: 'u11_3_l8_zw_sub0_' + item.kind + '_' + a,
            lessonId: (ctx && ctx.lessonId) || '1-1-u3-l8',
            sourceTag: '수학익힘 유형',
            prompt: '접시에 ' + item.name + ' <b>' + a + item.unit + '</b>가 있었는데 ' + ko.w(name, '이가/가') + ' 하나도 쓰지 않았습니다. 접시에 남은 ' + ko.w(item.name, '은/는') + ' 몇 ' + item.unit + '일까요?',
            speechText: '접시에 ' + item.name + ' ' + a + item.unit + '가 있었는데 하나도 쓰지 않았습니다. 남은 것은 몇 ' + item.unit + '일까요?',
            visual: { type: 'count-objects', kind: item.kind, count: a, crossed: 0, perRow: 5, size: 'sm' },
            inputType: 'keypad',
            answer: String(a),
            answerDisplay: a + item.unit,
            answerUnit: item.unit,
            hints: [
              '하나도 먹지 않았다는 것은 0개를 먹었다는 뜻이에요.',
              '식으로 쓰면 ' + a + ' − 0이에요.',
              a + ' − 0 = ' + a + item.unit + '예요!'
            ],
            explanation: a + item.unit + '에서 0개를 먹었으므로 ' + a + ' − 0 = ' + a + item.unit + '가 남습니다.',
            parentTip: '‘하나도 ~하지 않았다’가 빼기 0과 같음을 이야기해 주세요.'
          };
        } else {
          return {
            fp: 'u11_3_l8_zw_subAll_' + item.kind + '_' + a,
            lessonId: (ctx && ctx.lessonId) || '1-1-u3-l8',
            sourceTag: '수학익힘 유형',
            prompt: ko.w(name, '이가/가') + ' ' + item.name + ' <b>' + a + item.unit + '</b>를 가지고 있었는데 친구들에게 <b>' + a + item.unit + '</b>를 모두 나누어 주었습니다. 남은 ' + ko.w(item.name, '은/는') + ' 몇 ' + item.unit + '일까요?',
            speechText: ko.w(name, '이가/가') + ' ' + item.name + ' ' + a + item.unit + '를 모두 나누어 주었습니다. 남은 것은 몇 ' + item.unit + '일까요?',
            visual: { type: 'count-objects', kind: item.kind, count: a, crossed: a, perRow: 5, size: 'sm' },
            inputType: 'keypad',
            answer: '0',
            answerDisplay: '0' + item.unit,
            answerUnit: item.unit,
            hints: [
              '가지고 있던 ' + a + item.unit + '를 모두 주었어요.',
              '식으로 쓰면 ' + a + ' − ' + a + '이에요.',
              a + ' − ' + a + ' = 0' + item.unit + '예요!'
            ],
            explanation: a + ' − ' + a + ' = 0이므로 남은 ' + item.name + '는 0' + item.unit + '입니다.',
            parentTip: '모두 나누어 주면 0개가 남는다는 점을 확인해 주세요.'
          };
        }
      }
    },
    {
      id: 'u11_3_lv2_zero_blank',
      lessonIds: ['1-1-u3-l8'],
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(1, 9);
        const mode = rng.pick(['a+_=a', '_+a=a', 'a-_=a', 'a-_=0', '_-a=0']);
        let html, ans, speech;
        if (mode === 'a+_=a') {
          html = '<b>' + a + ' +</b> <span class="inline-blank"></span> <b>= ' + a + '</b>';
          ans = 0; speech = a + ' 더하기 빈칸은 ' + a;
        } else if (mode === '_+a=a') {
          html = '<span class="inline-blank"></span> <b>+ ' + a + ' = ' + a + '</b>';
          ans = 0; speech = '빈칸 더하기 ' + a + '는 ' + a;
        } else if (mode === 'a-_=a') {
          html = '<b>' + a + ' −</b> <span class="inline-blank"></span> <b>= ' + a + '</b>';
          ans = 0; speech = a + ' 빼기 빈칸은 ' + a;
        } else if (mode === 'a-_=0') {
          html = '<b>' + a + ' −</b> <span class="inline-blank"></span> <b>= 0</b>';
          ans = a; speech = a + ' 빼기 빈칸은 0';
        } else {
          html = '<span class="inline-blank"></span> <b>− ' + a + ' = 0</b>';
          ans = a; speech = '빈칸 빼기 ' + a + '는 0';
        }
        return {
          fp: 'u11_3_l8_zb_' + mode + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l8',
          sourceTag: '수학익힘 유형',
          prompt: '□ 안에 알맞은 수를 써넣으세요.',
          speechText: speech + '입니다. 빈칸은 얼마일까요?',
          visual: { type: 'formula-card', html: html },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            ans === 0 ? '계산 결과가 원래 수와 똑같아요!' : '계산 결과가 0이 되었어요!',
            ans === 0 ? '더하거나 빼도 값이 변하지 않는 수는 0이에요.' : '같은 수끼리 빼야 0이 돼요.',
            '□ 안에 알맞은 수는 ' + ans + '이에요!'
          ],
          explanation: '0의 덧셈·뺄셈 성질에 따라 □에 알맞은 수는 ' + ans + '입니다.',
          parentTip: '‘결과가 그대로면 0, 결과가 0이면 같은 수’로 정리해 주면 쉽게 기억합니다.'
        };
      }
    },
    {
      id: 'u11_3_lv3_zero_rule_choice',
      lessonIds: ['1-1-u3-l8'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const a = rng.int(2, 9);
        const askZero = rng.bool();
        if (askZero) {
          const correct = a + ' − ' + a;
          const choices = uniqueChoices(rng, correct, [
            a + ' − 0',
            '0 + ' + a,
            a + ' + 0'
          ]);
          return {
            fp: 'u11_3_l8_zrc_Z_' + a,
            lessonId: (ctx && ctx.lessonId) || '1-1-u3-l8',
            sourceTag: '응용',
            prompt: '계산 결과가 <b>0</b>인 식은 어느 것일까요?',
            speechText: '계산 결과가 0인 식을 고르세요.',
            visual: { type: 'formula-card', html: '계산 결과 = <b>0</b>인 식 찾기' },
            inputType: 'choice',
            choices: choices,
            answer: correct,
            answerDisplay: correct,
            hints: [
              '각 식의 계산 결과를 하나씩 구해 보아요.',
              a + ' + 0, 0 + ' + a + ', ' + a + ' − 0은 모두 ' + a + '예요.',
              '같은 수끼리 뺀 ' + correct + '가 0이에요!'
            ],
            explanation: a + ' − ' + a + ' = 0이고, 나머지 식은 모두 ' + a + '입니다.',
            parentTip: '비슷해 보이는 네 식을 직접 계산해 보며 차이를 구분하게 하세요.'
          };
        } else {
          const b = rng.int(1, a - 1);
          const correct = b + ' − ' + b;
          const choices = uniqueChoices(rng, correct, [
            a + ' − 0',
            '0 + ' + a,
            a + ' + 0'
          ]);
          return {
            fp: 'u11_3_l8_zrc_D_' + a + '_' + b,
            lessonId: (ctx && ctx.lessonId) || '1-1-u3-l8',
            sourceTag: '응용',
            prompt: '계산 결과가 <b>나머지 셋과 다른</b> 식은 어느 것일까요?',
            speechText: '계산 결과가 나머지 셋과 다른 식을 고르세요.',
            visual: { type: 'formula-card', html: '<b>4개의 식</b> 중 답이 <b>다른 1개</b> 찾기' },
            inputType: 'choice',
            choices: choices,
            answer: correct,
            answerDisplay: correct,
            hints: [
              '네 식의 답을 각각 구해 보아요.',
              '세 식은 모두 답이 ' + a + '이에요.',
              correct + '만 답이 0으로 달라요!'
            ],
            explanation: a + ' − 0, 0 + ' + a + ', ' + a + ' + 0은 모두 ' + a + '이지만, ' + correct + '은 0입니다.',
            parentTip: '모든 보기의 답을 먼저 적은 뒤 다른 하나를 찾게 하세요.'
          };
        }
      }
    },

    /* ======================== 9차시: 덧셈과 뺄셈을 해 볼까요 ======================== */
    {
      id: 'u11_3_lv1_rel_add_to_sub',
      lessonIds: ['1-1-u3-l9'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a = rng.int(1, 6);
        let b = rng.int(1, 9 - a);
        if (a === b) b = a === 1 ? 2 : a - 1;
        const c = a + b;
        const pickFirst = rng.bool();
        const correct = pickFirst ? (c + ' − ' + a + ' = ' + b) : (c + ' − ' + b + ' = ' + a);
        const hi = Math.max(a, b), lo = Math.min(a, b);
        const dPool = [
          hi + ' − ' + lo + ' = ' + (hi - lo),
          b + ' + ' + a + ' = ' + c,
          (c - 1) + ' − ' + (a > 1 ? a - 1 : 1) + ' = ' + ((c - 1) - (a > 1 ? a - 1 : 1)),
          c + ' − ' + a + ' = ' + (b === 1 ? 2 : b - 1)
        ].filter(function (eq) { return eq !== (c + ' − ' + a + ' = ' + b) && eq !== (c + ' − ' + b + ' = ' + a); });
        const choices = uniqueChoices(rng, correct, dPool);
        return {
          fp: 'u11_3_l9_ats_' + a + '_' + b + '_' + (pickFirst ? 1 : 2),
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l9',
          sourceTag: '교과서 개념',
          prompt: '덧셈식 <b>' + a + ' + ' + b + ' = ' + c + '</b>을 보고 만들 수 있는 뺄셈식은 어느 것일까요?',
          speechText: a + ' 더하기 ' + b + '는 ' + c + '을 보고 만들 수 있는 뺄셈식을 고르세요.',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' = ' + c + '</b> → □ − □ = □' },
          inputType: 'choice',
          choices: choices,
          answer: correct,
          answerDisplay: correct,
          hints: [
            '가장 큰 수 ' + c + '에서 한 부분을 빼면 다른 부분이 남아요.',
            c + ' − ' + a + ' = ' + b + ' 또는 ' + c + ' − ' + b + ' = ' + a + '를 만들 수 있어요.',
            '보기에서 알맞은 식은 ' + correct + '이에요!'
          ],
          explanation: '덧셈식 ' + a + ' + ' + b + ' = ' + c + '에서 뺄셈식 ' + c + ' − ' + a + ' = ' + b + '와 ' + c + ' − ' + b + ' = ' + a + '을 만들 수 있습니다.',
          parentTip: '덧셈의 합(' + c + ')이 뺄셈식의 맨 앞에 온다는 점을 강조해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv1_rel_sub_to_add',
      lessonIds: ['1-1-u3-l9'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const c = rng.int(3, 9);
        const b = rng.int(1, c - 1);
        const a = c - b;
        const pickFirst = rng.bool();
        const correct = pickFirst ? (a + ' + ' + b + ' = ' + c) : (b + ' + ' + a + ' = ' + c);
        const dPool = [
          c + ' − ' + a + ' = ' + b,
          a + ' + ' + (b > 1 ? b - 1 : b + 1) + ' = ' + (a + (b > 1 ? b - 1 : b + 1)),
          (a > 1 ? a - 1 : a + 1) + ' + ' + b + ' = ' + ((a > 1 ? a - 1 : a + 1) + b)
        ];
        if (c + b <= 9) dPool.push(c + ' + ' + b + ' = ' + (c + b));
        if (c + a <= 9) dPool.push(c + ' + ' + a + ' = ' + (c + a));
        dPool.push((c - 1) + ' + 1 = ' + c);
        const validD = dPool.filter(function (eq) {
          if (eq === (a + ' + ' + b + ' = ' + c) || eq === (b + ' + ' + a + ' = ' + c)) return false;
          const nums = eq.match(/\d+/g) || [];
          return nums.every(function (x) { return Number(x) >= 0 && Number(x) <= 9; });
        });
        const choices = uniqueChoices(rng, correct, validD);
        return {
          fp: 'u11_3_l9_sta_' + c + '_' + b + '_' + (pickFirst ? 1 : 2),
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l9',
          sourceTag: '교과서 개념',
          prompt: '뺄셈식 <b>' + c + ' − ' + b + ' = ' + a + '</b>를 보고 만들 수 있는 덧셈식은 어느 것일까요?',
          speechText: c + ' 빼기 ' + b + '는 ' + a + '를 보고 만들 수 있는 덧셈식을 고르세요.',
          visual: { type: 'formula-card', html: '<b>' + c + ' − ' + b + ' = ' + a + '</b> → □ + □ = □' },
          inputType: 'choice',
          choices: choices,
          answer: correct,
          answerDisplay: correct,
          hints: [
            '두 작은 수 ' + a + '과 ' + b + '을 더하면 큰 수 ' + c + '가 돼요.',
            a + ' + ' + b + ' = ' + c + ' 또는 ' + b + ' + ' + a + ' = ' + c + '를 만들 수 있어요.',
            '보기에서 알맞은 식은 ' + correct + '이에요!'
          ],
          explanation: '뺄셈식 ' + c + ' − ' + b + ' = ' + a + '에서 덧셈식 ' + a + ' + ' + b + ' = ' + c + ', ' + b + ' + ' + a + ' = ' + c + '을 만들 수 있습니다.',
          parentTip: '작은 두 수를 더하면 맨 앞의 큰 수(' + c + ')가 된다고 설명해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv2_same_value_eq',
      lessonIds: ['1-1-u3-l9'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const target = rng.int(3, 8);
        const a = rng.int(1, target - 1);
        const b = target - a;
        const c = rng.int(target + 1, 9);
        const d = c - target;
        const askSubMatch = rng.bool();
        const given = askSubMatch ? (a + ' + ' + b) : (c + ' − ' + d);
        const correct = askSubMatch ? (c + ' − ' + d) : (a + ' + ' + b);
        const cands = [];
        for (let k = 0; k < 10; k++) {
          const x = rng.int(1, 7), y = rng.int(1, 8 - x);
          if (x + y !== target) cands.push(x + ' + ' + y);
          const p = rng.int(3, 9), q = rng.int(1, p - 1);
          if (p - q !== target) cands.push(p + ' − ' + q);
        }
        const choices = uniqueChoices(rng, correct, rng.shuffle(cands));
        return {
          fp: 'u11_3_l9_sve_' + (askSubMatch ? 'A' : 'S') + '_' + target + '_' + a + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l9',
          sourceTag: '수학익힘 유형',
          prompt: '<b>' + given + '</b>과 계산 결과가 <b>같은</b> 식은 어느 것일까요?',
          speechText: given + '과 계산 결과가 같은 식을 고르세요.',
          visual: { type: 'formula-card', html: '<b>' + given + ' =</b> □' },
          inputType: 'choice',
          choices: choices,
          answer: correct,
          answerDisplay: correct,
          hints: [
            '먼저 ' + given + '의 값을 구해요: ' + target,
            '보기 중에서 계산 결과가 ' + target + '이 되는 식을 찾아요.',
            correct + ' = ' + target + '으로 같아요!'
          ],
          explanation: given + ' = ' + target + '이고, ' + correct + ' = ' + target + '이므로 계산 결과가 같습니다.',
          parentTip: '덧셈식과 뺄셈식이라도 계산 결과(값)가 같으면 같은 값의 식이 됩니다.'
        };
      }
    },
    {
      id: 'u11_3_lv2_rel_fill_num',
      lessonIds: ['1-1-u3-l9'],
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(1, 6);
        const b = rng.int(1, 9 - a);
        const c = a + b;
        const mode = rng.pick(['subA', 'subB', 'addC']);
        let html, ans, speech;
        if (mode === 'subA') {
          html = '<b>' + a + ' + ' + b + ' = ' + c + '</b> &nbsp;→&nbsp; <b>' + c + ' − ' + a + ' =</b> <span class="inline-blank"></span>';
          ans = b; speech = a + ' 더하기 ' + b + '는 ' + c + '일 때, ' + c + ' 빼기 ' + a + '는 얼마일까요?';
        } else if (mode === 'subB') {
          html = '<b>' + a + ' + ' + b + ' = ' + c + '</b> &nbsp;→&nbsp; <b>' + c + ' − ' + b + ' =</b> <span class="inline-blank"></span>';
          ans = a; speech = a + ' 더하기 ' + b + '는 ' + c + '일 때, ' + c + ' 빼기 ' + b + '는 얼마일까요?';
        } else {
          html = '<b>' + c + ' − ' + b + ' = ' + a + '</b> &nbsp;→&nbsp; <b>' + a + ' + ' + b + ' =</b> <span class="inline-blank"></span>';
          ans = c; speech = c + ' 빼기 ' + b + '는 ' + a + '일 때, ' + a + ' 더하기 ' + b + '는 얼마일까요?';
        }
        return {
          fp: 'u11_3_l9_rfn_' + mode + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l9',
          sourceTag: '수학익힘 유형',
          prompt: '앞의 식을 보고 □ 안에 알맞은 수를 써넣으세요.',
          speechText: speech,
          visual: { type: 'formula-card', html: html },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '세 수 ' + a + ', ' + b + ', ' + c + '의 관계를 생각해 보아요.',
            mode === 'addC' ? a + '과 ' + b + '을 더하면 원래 큰 수 ' + c + '가 돼요.' : c + '에서 한 수를 빼면 나머지 수가 남아요.',
            '□ 안에 알맞은 수는 ' + ans + '이에요!'
          ],
          explanation: a + ', ' + b + ', ' + c + '의 덧셈·뺄셈 관계에 따라 □는 ' + ans + '입니다.',
          parentTip: '덧셈과 뺄셈이 서로 짝꿍이라는 것을 알면 검산도 쉬워집니다.'
        };
      }
    },
    {
      id: 'u11_3_lv3_make_two_eqs',
      lessonIds: ['1-1-u3-l9'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const a = rng.int(1, 5);
        let b = rng.int(1, 9 - a);
        if (a === b) b = a === 1 ? 2 : a - 1;
        const c = a + b;
        const wrong = c + ' + ' + a + ' = ' + b;
        const choices = uniqueChoices(rng, wrong, [
          a + ' + ' + b + ' = ' + c,
          b + ' + ' + a + ' = ' + c,
          c + ' − ' + a + ' = ' + b
        ]);
        return {
          fp: 'u11_3_l9_mte_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l9',
          sourceTag: '응용',
          prompt: '세 수 <b>' + a + ', ' + b + ', ' + c + '</b>만 사용하여 만들 수 있는 바른 식이 <b>아닌</b> 것은 어느 것일까요?',
          speechText: '세 수 ' + a + ', ' + b + ', ' + c + '만 사용하여 만들 수 있는 바른 식이 아닌 것을 고르세요.',
          visual: { type: 'digit-cards', cards: [String(a), String(b), String(c)] },
          inputType: 'choice',
          choices: choices,
          answer: wrong,
          answerDisplay: wrong,
          hints: [
            '가장 큰 수 ' + c + '는 덧셈의 결과이거나 뺄셈의 맨 앞 수예요.',
            '가장 큰 수 ' + c + '에 ' + a + '을 더하면 ' + b + '가 될 수 없어요!',
            wrong + '은 바른 식이 아니에요!'
          ],
          explanation: '가장 큰 수 ' + c + '에 ' + a + '을 더하면 ' + b + '가 될 수 없으므로 ' + wrong + '은 만들 수 없는 식입니다.',
          parentTip: '세 수 카드에서 가장 큰 수가 합이 된다는 점에 주목해 보세요.'
        };
      }
    },

    /* ======================== 10차시: 덧셈과 뺄셈 문제 해결 ======================== */
    {
      id: 'u11_3_lv1_mixed_calc_drill',
      lessonIds: ['1-1-u3-l10'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.3,
      generate: function (rng, ctx) {
        const isAdd = rng.bool();
        if (isAdd) {
          const a = rng.int(0, 8);
          const b = rng.int(0, 9 - a);
          const ans = a + b;
          return {
            fp: 'u11_3_l10_mcd_A_' + a + '_' + b,
            lessonId: (ctx && ctx.lessonId) || '1-1-u3-l10',
            sourceTag: '교과서 개념',
            prompt: '계산해 보세요.',
            speechText: a + ' 더하기 ' + b + '는 얼마인가요?',
            visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' =</b> <span class="inline-blank"></span>' },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: ['덧셈 기호(+)를 보고 두 수를 모아요.', a + '에서 ' + b + '만큼 더해 보세요.', a + ' + ' + b + ' = ' + ans + '이에요!'],
            explanation: a + ' + ' + b + ' = ' + ans + '입니다.',
            parentTip: '기호(+ 또는 −)를 먼저 확인하고 계산하는 습관을 길러 주세요.'
          };
        } else {
          const a = rng.int(1, 9);
          const b = rng.int(0, a);
          const ans = a - b;
          return {
            fp: 'u11_3_l10_mcd_S_' + a + '_' + b,
            lessonId: (ctx && ctx.lessonId) || '1-1-u3-l10',
            sourceTag: '교과서 개념',
            prompt: '계산해 보세요.',
            speechText: a + ' 빼기 ' + b + '는 얼마인가요?',
            visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' =</b> <span class="inline-blank"></span>' },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: ['뺄셈 기호(−)를 보고 앞에서 뒤를 빼요.', a + '에서 ' + b + '만큼 덜어 내어 보세요.', a + ' − ' + b + ' = ' + ans + '이에요!'],
            explanation: a + ' − ' + b + ' = ' + ans + '입니다.',
            parentTip: '덧셈과 뺄셈이 섞여 있을 때 기호를 헷갈리지 않도록 주의시켜 주세요.'
          };
        }
      }
    },
    {
      id: 'u11_3_lv1_mixed_part_whole',
      lessonIds: ['1-1-u3-l10'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const w = rng.int(3, 9);
        const a = rng.int(1, w - 1);
        const b = w - a;
        const askWhole = rng.bool();
        const ans = askWhole ? w : b;
        return {
          fp: 'u11_3_l10_mpw_' + (askWhole ? 'W' : 'B') + '_' + w + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l10',
          sourceTag: '교과서 개념',
          prompt: '모으기와 가르기 그림에서 빈칸에 알맞은 수를 써 보세요.',
          speechText: askWhole ? (a + '과 ' + b + '를 모으면 얼마일까요?') : (w + '를 ' + a + '과 빈칸으로 가르면 빈칸은 얼마일까요?'),
          visual: { type: 'part-whole', whole: askWhole ? null : w, a: a, b: askWhole ? b : null },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            askWhole ? '아래 두 수를 더하면 위의 수가 돼요.' : '위의 수 ' + w + '에서 ' + a + '을 빼면 빈칸이 나와요.',
            askWhole ? a + ' + ' + b : w + ' − ' + a,
            '빈칸에 알맞은 수는 ' + ans + '이에요!'
          ],
          explanation: w + '는 ' + a + '과 ' + b + '로 가를 수 있고, ' + a + '과 ' + b + '을 모으면 ' + w + '입니다.',
          parentTip: '전체와 부분의 관계를 도식으로 한눈에 파악하는 연습입니다.'
        };
      }
    },
    {
      id: 'u11_3_lv2_mixed_word',
      lessonIds: ['1-1-u3-l10'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const an = rng.pick(ANIMALS);
        const isAdd = rng.bool();
        if (isAdd) {
          const a = rng.int(2, 6);
          const b = rng.int(1, 9 - a);
          const ans = a + b;
          return {
            fp: 'u11_3_l10_mw_A_' + an.kind + '_' + a + '_' + b,
            lessonId: (ctx && ctx.lessonId) || '1-1-u3-l10',
            sourceTag: '수학익힘 유형',
            prompt: an.place + ' ' + an.name + ' <b>' + a + '마리</b>가 있었는데 <b>' + b + '마리</b>가 더 ' + an.come + '. ' + ko.w(an.name, '은/는') + ' 모두 몇 마리일까요?',
            speechText: an.place + ' ' + an.name + ' ' + a + '마리가 있었는데 ' + b + '마리가 더 왔습니다. 모두 몇 마리일까요?',
            visual: { type: 'count-objects', rows: [{ kind: an.kind, count: a }, { kind: an.kind, count: b }], perRow: 5, size: 'sm' },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: ans + '마리',
            answerUnit: '마리',
            hints: ['더 왔으므로 덧셈식을 세워요.', a + ' + ' + b, a + ' + ' + b + ' = ' + ans + '마리예요!'],
            explanation: a + ' + ' + b + ' = ' + ans + '이므로 모두 ' + ans + '마리입니다.',
            parentTip: '‘더 왔다’, ‘모두’가 나오면 덧셈으로 풀게 하세요.'
          };
        } else {
          const a = rng.int(4, 9);
          const b = rng.int(1, a - 1);
          const ans = a - b;
          return {
            fp: 'u11_3_l10_mw_S_' + an.kind + '_' + a + '_' + b,
            lessonId: (ctx && ctx.lessonId) || '1-1-u3-l10',
            sourceTag: '수학익힘 유형',
            prompt: ko.w(name, '이가/가') + ' ' + an.name + ' <b>' + a + '마리</b>를 보고 있었는데 <b>' + b + '마리</b>가 숨었습니다. 보이는 ' + ko.w(an.name, '은/는') + ' 몇 마리일까요?',
            speechText: an.name + ' ' + a + '마리 중 ' + b + '마리가 숨었습니다. 보이는 것은 몇 마리일까요?',
            visual: { type: 'count-objects', kind: an.kind, count: a, crossed: b, perRow: 5, size: 'sm' },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: ans + '마리',
            answerUnit: '마리',
            hints: ['숨었으므로 처음 수에서 빼야 해요.', a + ' − ' + b, a + ' − ' + b + ' = ' + ans + '마리예요!'],
            explanation: a + ' − ' + b + ' = ' + ans + '이므로 보이는 ' + an.name + '는 ' + ans + '마리입니다.',
            parentTip: '상황에 맞게 덧셈과 뺄셈을 스스로 선택하는 연습입니다.'
          };
        }
      }
    },
    {
      id: 'u11_3_lv2_mixed_compare',
      lessonIds: ['1-1-u3-l10'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a1 = rng.int(1, 6), b1 = rng.int(1, 9 - a1);
        const a2 = rng.int(4, 9), b2 = rng.int(1, a2 - 1);
        const v1 = a1 + b1, v2 = a2 - b2;
        const flip = rng.bool();
        const left = flip ? (a2 + ' − ' + b2) : (a1 + ' + ' + b1);
        const right = flip ? (a1 + ' + ' + b1) : (a2 + ' − ' + b2);
        const lv = flip ? v2 : v1, rv = flip ? v1 : v2;
        const ans = lv > rv ? '>' : (lv < rv ? '<' : '=');
        return {
          fp: 'u11_3_l10_mcmp_' + (flip ? 'F' : 'N') + '_' + a1 + '_' + b1 + '_' + a2 + '_' + b2,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l10',
          sourceTag: '수학익힘 유형',
          prompt: '두 식의 계산 결과를 비교하여 ○ 안에 알맞은 기호를 고르세요.',
          speechText: left + '과 ' + right + '의 크기를 비교하세요.',
          visual: { type: 'compare-box', left: left, right: right },
          inputType: 'compare',
          choices: ['>', '=', '<'],
          answer: ans,
          hints: [
            '왼쪽은 ' + lv + ', 오른쪽은 ' + rv + '이에요.',
            lv + '과 ' + rv + ' 중 어느 쪽이 더 큰가요?',
            lv + ' ' + ans + ' ' + rv + '이므로 ‘' + ans + '’이 맞아요!'
          ],
          explanation: left + ' = ' + lv + ', ' + right + ' = ' + rv + '이므로 ' + lv + ' ' + ans + ' ' + rv + '입니다.',
          parentTip: '덧셈과 뺄셈을 각각 정확히 계산한 뒤 크기를 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv3_mixed_two_step',
      lessonIds: ['1-1-u3-l10'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const a = rng.int(4, 8);
        const b = rng.int(1, a - 1);
        const mid = a - b;
        const c = rng.int(1, 9 - mid);
        const ans = mid + c;
        return {
          fp: 'u11_3_l10_m2s_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l10',
          sourceTag: '응용',
          prompt: '어린이 버스에 <b>' + a + '명</b>이 타고 있었습니다. 정류장에서 <b>' + b + '명</b>이 내리고, <b>' + c + '명</b>이 새로 탔습니다. 지금 버스에 타고 있는 어린이는 모두 몇 명일까요?',
          speechText: '버스에 ' + a + '명이 타고 있었는데 ' + b + '명이 내리고 ' + c + '명이 탔습니다. 지금 몇 명일까요?',
          visual: {
            type: 'info-table',
            headers: ['처음', '내린 어린이', '새로 탄 어린이', '지금'],
            rows: [[a + '명', b + '명', c + '명', '?']]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '명',
          answerUnit: '명',
          hints: [
            '먼저 내린 사람을 빼요: ' + a + ' − ' + b + ' = ' + mid,
            '남은 ' + mid + '명에 새로 탄 ' + c + '명을 더해요.',
            mid + ' + ' + c + ' = ' + ans + '명이에요!'
          ],
          explanation: a + ' − ' + b + ' = ' + mid + ', ' + mid + ' + ' + c + ' = ' + ans + '이므로 지금 버스에 ' + ans + '명이 있습니다.',
          parentTip: '내리면 빼기(−), 타면 더하기(+)로 차례대로 식을 세워 보게 하세요.'
        };
      }
    },

    /* ======================== LV.4 심화 (5종) ======================== */
    {
      id: 'u11_3_lv4_card_eq_diff',
      lessonIds: ['1-1-u3-l5', '1-1-u3-l7', '1-1-u3-l10'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const cards = rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3);
        const sorted = cards.slice().sort(function (x, y) { return x - y; });
        const maxVal = sorted[2], minVal = sorted[0];
        const ans = maxVal - minVal;
        return {
          fp: 'u11_3_lv4_ced_' + sorted.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l10',
          sourceTag: '★심화',
          prompt: '수 카드 [<b>' + cards.join('</b>], [<b>') + '</b>] 중에서 <b>2장</b>을 골라 뺄셈식을 만들 때, <b>가장 큰 차</b>는 얼마일까요?',
          speechText: '수 카드 ' + cards.join(', ') + ' 중에서 두 장을 골라 뺄셈식을 만들 때 가장 큰 차는 얼마일까요?',
          visual: { type: 'digit-cards', cards: cards.map(String) },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '차가 가장 크려면 가장 큰 수에서 가장 작은 수를 빼야 해요.',
            '가장 큰 수는 ' + maxVal + ', 가장 작은 수는 ' + minVal + '이에요.',
            maxVal + ' − ' + minVal + ' = ' + ans + '이에요!'
          ],
          explanation: '가장 큰 수 ' + maxVal + '에서 가장 작은 수 ' + minVal + '을 빼면 가장 큰 차 ' + ans + '이 됩니다.',
          parentTip: '‘가장 큰 차 = 가장 큰 수 − 가장 작은 수’ 원리를 직접 카드로 확인해 보세요.'
        };
      }
    },
    {
      id: 'u11_3_lv4_hidden_sum_rule',
      lessonIds: ['1-1-u3-l9', '1-1-u3-l10'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const star = rng.int(1, 4);
        const tri = rng.int(1, 9 - star);
        const doubleStar = star + star;
        const sumBoth = star + tri;
        return {
          fp: 'u11_3_lv4_hsr_' + star + '_' + tri,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l9',
          sourceTag: '★심화',
          prompt: '같은 모양은 같은 수를 나타냅니다. <b>▲</b>에 알맞은 수는 얼마일까요?',
          speechText: '별 더하기 별은 ' + doubleStar + ', 별 더하기 세모는 ' + sumBoth + '일 때 세모는 얼마일까요?',
          visual: { type: 'formula-card', html: '★ + ★ = <b>' + doubleStar + '</b><br>★ + ▲ = <b>' + sumBoth + '</b>' },
          inputType: 'keypad',
          answer: String(tri),
          answerDisplay: String(tri),
          hints: [
            '먼저 ★ + ★ = ' + doubleStar + '에서 ★이 얼마인지 찾아요.',
            star + ' + ' + star + ' = ' + doubleStar + '이므로 ★ = ' + star + '이에요.',
            star + ' + ▲ = ' + sumBoth + '이므로 ▲ = ' + tri + '이에요!'
          ],
          explanation: '★ + ★ = ' + doubleStar + '에서 ★ = ' + star + '이고, ' + star + ' + ▲ = ' + sumBoth + '이므로 ▲ = ' + tri + '입니다.',
          parentTip: '두 수의 합이 같은 짝꿍(' + star + ' + ' + star + ')을 먼저 찾는 추론 문제입니다.'
        };
      }
    },
    {
      id: 'u11_3_lv4_line_order_count',
      lessonIds: ['1-1-u3-l3', '1-1-u3-l4', '1-1-u3-l10'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const front = rng.int(2, 5);
        const back = rng.int(2, 10 - front);
        const total = front + back - 1;
        return {
          fp: 'u11_3_lv4_loc_' + front + '_' + back,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l4',
          sourceTag: '★심화',
          prompt: '친구들이 한 줄로 서 있습니다. ' + ko.w(name, '은/는') + ' <b>앞에서 ' + ko.ordinal(front) + '</b>, <b>뒤에서 ' + ko.ordinal(back) + '</b>에 서 있습니다. 줄에 서 있는 친구는 모두 몇 명일까요?',
          speechText: ko.w(name, '이가/가') + ' 앞에서 ' + ko.ordinal(front) + ', 뒤에서 ' + ko.ordinal(back) + '에 서 있습니다. 줄에 선 친구는 모두 몇 명일까요?',
          visual: {
            type: 'lineup-diagram',
            mode: 'both',
            name: name,
            frontLabel: '앞에서 ' + ko.ordinal(front),
            backLabel: '뒤에서 ' + ko.ordinal(back),
            totalLabel: '모두 ?명'
          },
          inputType: 'keypad',
          answer: String(total),
          answerDisplay: total + '명',
          answerUnit: '명',
          hints: [
            name + ' 앞에 ' + (front - 1) + '명, 뒤에 ' + (back - 1) + '명이 서 있어요.',
            front + ' + ' + back + '을 하면 ' + name + '가 두 번 세어져요!',
            front + ' + ' + back + ' − 1 = ' + total + '명이에요!'
          ],
          explanation: name + ' 앞의 ' + (front - 1) + '명, ' + name + '(1명), 뒤의 ' + (back - 1) + '명을 모두 더하면 ' + total + '명입니다.',
          parentTip: '동그라미를 그려 ' + name + '가 겹쳐 세어지지 않도록 1을 빼는 원리를 보여 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv4_all_pairs_count',
      lessonIds: ['1-1-u3-l1', '1-1-u3-l2', '1-1-u3-l9'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const item = rng.pick(ITEMS);
        const w = rng.int(3, 9);
        const ways = w - 1;
        return {
          fp: 'u11_3_lv4_apc_' + item.kind + '_' + w,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l1',
          sourceTag: '★심화',
          prompt: item.name + ' <b>' + w + item.unit + '</b>를 가 상자와 나 상자에 나누어 담으려고 합니다. 두 상자에 모두 <b>1' + item.unit + ' 이상</b>씩 담는 방법은 모두 몇 가지일까요?',
          speechText: item.name + ' ' + w + item.unit + '를 가 상자와 나 상자에 각각 1개 이상씩 나누어 담는 방법은 모두 몇 가지일까요?',
          visual: { type: 'part-whole', whole: w, a: null, b: null },
          inputType: 'keypad',
          answer: String(ways),
          answerDisplay: ways + '가지',
          answerUnit: '가지',
          hints: [
            '가 상자에 1개부터 차례대로 넣어 보아요.',
            '(1, ' + (w - 1) + '), (2, ' + (w - 2) + '), … , (' + (w - 1) + ', 1)까지 있어요.',
            '모두 ' + ways + '가지예요!'
          ],
          explanation: '가 상자에 1개부터 ' + (w - 1) + '개까지 담을 수 있으므로 모두 ' + ways + '가지입니다.',
          parentTip: '1부터 순서대로 빠짐없이 세는 규칙적인 가르기 연습입니다.'
        };
      }
    },
    {
      id: 'u11_3_lv4_balance_cards',
      lessonIds: ['1-1-u3-l8', '1-1-u3-l9', '1-1-u3-l10'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const isAdd = rng.bool();
        if (isAdd) {
          const sum = rng.int(4, 9);
          const a = rng.int(1, sum - 1);
          const b = sum - a;
          let c = rng.int(1, sum - 1);
          if (c === a) c = c === 1 ? 2 : c - 1;
          const ans = sum - c;
          return {
            fp: 'u11_3_lv4_bc_A_' + sum + '_' + a + '_' + c,
            lessonId: (ctx && ctx.lessonId) || '1-1-u3-l9',
            sourceTag: '★심화',
            prompt: '양팔저울이 수평을 이루도록 □ 안에 알맞은 수를 구해 보세요.',
            speechText: a + ' 더하기 ' + b + '는 ' + c + ' 더하기 빈칸과 같습니다. 빈칸은 얼마일까요?',
            visual: { type: 'expr-balance', left: a + ' + ' + b, right: c + ' + □', tilt: 'even', centerMark: '=' },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: [
              '먼저 왼쪽 식을 계산해요: ' + a + ' + ' + b + ' = ' + sum,
              '오른쪽 식 ' + c + ' + □도 ' + sum + '이 되어야 해요.',
              sum + ' − ' + c + ' = ' + ans + '이므로 □ = ' + ans + '이에요!'
            ],
            explanation: '왼쪽이 ' + a + ' + ' + b + ' = ' + sum + '이므로 ' + c + ' + □ = ' + sum + '에서 □ = ' + ans + '입니다.',
            parentTip: '등호(=) 양쪽의 값이 같다는 뜻부터 이해하고 왼쪽 값을 먼저 구하게 하세요.'
          };
        } else {
          const diff = rng.int(1, 6);
          const a = rng.int(diff + 1, 9);
          const b = a - diff;
          let c = rng.int(diff + 1, 9);
          if (c === a) c = c < 9 ? c + 1 : c - 1;
          const ans = c - diff;
          return {
            fp: 'u11_3_lv4_bc_S_' + diff + '_' + a + '_' + c,
            lessonId: (ctx && ctx.lessonId) || '1-1-u3-l9',
            sourceTag: '★심화',
            prompt: '양팔저울이 수평을 이루도록 □ 안에 알맞은 수를 구해 보세요.',
            speechText: a + ' 빼기 ' + b + '는 ' + c + ' 빼기 빈칸과 같습니다. 빈칸은 얼마일까요?',
            visual: { type: 'expr-balance', left: a + ' − ' + b, right: c + ' − □', tilt: 'even', centerMark: '=' },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: [
              '먼저 왼쪽 식을 계산해요: ' + a + ' − ' + b + ' = ' + diff,
              '오른쪽 식 ' + c + ' − □도 ' + diff + '이 되어야 해요.',
              c + ' − ' + diff + ' = ' + ans + '이므로 □ = ' + ans + '이에요!'
            ],
            explanation: '왼쪽이 ' + a + ' − ' + b + ' = ' + diff + '이므로 ' + c + ' − □ = ' + diff + '에서 □ = ' + ans + '입니다.',
            parentTip: '등호 양쪽을 한 번에 보지 말고, 숫자만 있는 왼쪽부터 계산해 값을 적어 두게 하세요.'
          };
        }
      }
    }
  ];

  MathBank.engine.registerTemplates('1-1-u3', templates);
})(window);
