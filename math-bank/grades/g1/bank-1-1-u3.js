/* =========================================================
   grades/g1/bank-1-1-u3.js · 1학년 1학기 3단원 [덧셈과 뺄셈] 정석 Lv.1~2 (29종)
   - 2022 개정 국정 1-1 교과서(56~87쪽) & 수학익힘(31~54쪽) 10개 전 차시 원형 구성
   - 구조화 분리: 정석 Lv.3~4는 bank-1-1-u3-lv34.js, 변형·오개념·PDF전용은 variants/1-1-u3-*.js
   - 차시별 선행 차단: l1~l3(+, −, = 금지), l4~l5(−, 0 금지), l6~l7(0 특수식 금지), 전 차시 부등호(>, <) 및 10 이상 금지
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
    pages: '교과서 56~87쪽 · 익힘 31~54쪽',
    theme: { main: '#3B82F6', dark: '#1D4ED8', soft: '#EFF6FF', border: '#93C5FD', light: '#DBEAFE' },
    summary: '모으기와 가르기를 바탕으로 합이 9 이하인 덧셈과 뺄셈, 0이 있는 계산, 덧셈과 뺄셈의 관계를 익혀요.',
    forbidden: '10 이상의 수, 받아올림·받아내림, 부등호(>, <), 세로셈, 곱셈·나눗셈(×, ÷), l1~l3 내 +/−/= 기호 금지',
    ready: true,
    phase: 1,
    unitConcept: {
      title: '덧셈과 뺄셈 핵심 정리',
      points: [
        '두 수를 <b>모으기</b>하면 덧셈식(<b>3 + 2 = 5</b>), 한 수를 두 수로 <b>가르기</b>하면 뺄셈식(<b>5 − 2 = 3</b>)으로 나타낼 수 있어요.',
        '덧셈의 결과는 <b>합</b>, 뺄셈의 결과는 <b>차</b>라고 해요. 두 수의 순서를 바꾸어 더해도 합은 같아요.',
        '어떤 수에 <b>0을 더하거나 빼면 그대로</b>이고, 어떤 수에서 <b>자기 자신을 빼면 0</b>이 돼요.'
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
        summary: '구체물과 두 색 칸을 모으고 가르며 수의 합성과 분해를 익혀요.',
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
        summary: '한 수를 여러 가지 방법으로 가르고 모으며 수 짝꿍 규칙을 찾아요.',
        concept: {
          bullets: [
            '같은 수라도 여러 가지 방법으로 가를 수 있어요. (예: 5는 1과 4, 2와 3)',
            '한쪽 수가 1 커지면 다른 쪽 수는 1 작아져요.'
          ],
          exampleQ: '3과 5를 모으면 얼마가 될까요?',
          exampleSteps: ['3에서부터 5만큼 이어 세면 4, 5, 6, 7, 8이에요.'],
          exampleA: '8'
        }
      },
      {
        id: '1-1-u3-l3', order: 3, title: '이야기를 만들어 볼까요', pages: '교 64~65 · 익 36~37',
        summary: '그림을 보고 모으기 이야기, 가르기 이야기, 비교 이야기를 말로 만들어요.',
        concept: {
          bullets: [
            '모이거나 더 늘어나는 그림은 <b>모으기 이야기</b>로 말해요.',
            '줄어들거나 두 묶음의 많고 적음을 견주는 그림은 <b>가르기·비교 이야기</b>로 말해요.'
          ],
          exampleQ: '감자 4개와 3개를 모으면 감자는 모두 몇 개일까요?',
          exampleSteps: ['4와 3을 모으면 7이에요.'],
          exampleA: '7개'
        }
      },
      {
        id: '1-1-u3-l4', order: 4, title: '덧셈을 알아볼까요', pages: '교 66~67 · 익 38~39',
        summary: '덧셈 기호(+)와 등호(=)를 알고 덧셈식을 두 가지 방법으로 읽고 써요.',
        concept: {
          bullets: [
            '<b>3 + 2 = 5</b>는 ‘3 더하기 2는 5와 같습니다’ 또는 ‘3과 2의 합은 5입니다’라고 읽어요.',
            '모으기 그림이나 두 묶음 그림을 덧셈식으로 나타낼 수 있어요.'
          ],
          exampleQ: '‘4 + 3 = 7’을 두 가지 방법으로 읽어 볼까요?',
          exampleSteps: ['4 더하기 3은 7과 같습니다.', '4와 3의 합은 7입니다.'],
          exampleA: '4와 3의 합은 7입니다'
        }
      },
      {
        id: '1-1-u3-l5', order: 5, title: '덧셈을 해 볼까요', pages: '교 68~71 · 익 40~43',
        summary: '이어 세기와 순서 바꾸기를 이용해 합이 9 이하인 덧셈을 계산해요.',
        concept: {
          bullets: [
            '앞 수에서 뒷 수만큼 <b>이어 세기</b>를 하면 덧셈이 쉬워져요.',
            '<b>3 + 5 = 8</b>과 <b>5 + 3 = 8</b>처럼 두 수의 순서를 바꾸어 더해도 합은 같아요.'
          ],
          exampleQ: '4 + □ = 9에서 □에 알맞은 수는?',
          exampleSteps: ['9를 4와 5로 가를 수 있으므로 □는 5예요.'],
          exampleA: '5'
        }
      },
      {
        id: '1-1-u3-l6', order: 6, title: '뺄셈을 알아볼까요', pages: '교 72~73 · 익 44~45',
        summary: '뺄셈 기호(−)를 알고 덜어 내기와 비교를 뺄셈식으로 쓰고 두 가지로 읽어요.',
        concept: {
          bullets: [
            '<b>5 − 2 = 3</b>은 ‘5 빼기 2는 3과 같습니다’ 또는 ‘5와 2의 차는 3입니다’라고 읽어요.',
            '남은 개수를 구하거나 두 양의 차이를 구할 때 뺄셈식을 써요.'
          ],
          exampleQ: '‘8 − 3 = 5’를 ‘차’를 넣어 읽으면?',
          exampleSteps: ['8과 3의 차는 5입니다.'],
          exampleA: '8과 3의 차는 5입니다'
        }
      },
      {
        id: '1-1-u3-l7', order: 7, title: '뺄셈을 해 볼까요', pages: '교 74~77 · 익 46~49',
        summary: '거꾸로 세기와 가르기를 이용해 9 이하의 뺄셈과 빈칸을 해결해요.',
        concept: {
          bullets: [
            '거꾸로 세기나 가르기(<b>7 → 3과 4</b>이므로 <b>7 − 3 = 4</b>)를 이용하면 뺄셈이 빨라져요.',
            '□ − 2 = 5이면 2와 5를 모아 □ = 7을 구할 수 있어요.'
          ],
          exampleQ: '9 − 4는 얼마일까요?',
          exampleSteps: ['9를 4와 5로 가를 수 있으므로 9 − 4 = 5예요.'],
          exampleA: '5'
        }
      },
      {
        id: '1-1-u3-l8', order: 8, title: '0이 있는 덧셈과 뺄셈을 해 볼까요', pages: '교 78~81 · 익 50~51',
        summary: '0을 더하거나 빼는 경우와 같은 수끼리 빼서 0이 되는 경우를 이해해요.',
        concept: {
          bullets: [
            '어떤 수에 0을 더하거나 빼면 원래 수 그대로예요. (예: <b>6 + 0 = 6</b>, <b>6 − 0 = 6</b>)',
            '어떤 수에서 같은 수를 빼면 <b>0</b>이에요. (예: <b>7 − 7 = 0</b>)'
          ],
          exampleQ: '8 − 8은 얼마일까요?',
          exampleSteps: ['8개에서 8개를 모두 덜어 내면 남는 것이 없으므로 0이에요.'],
          exampleA: '0'
        }
      },
      {
        id: '1-1-u3-l9', order: 9, title: '덧셈과 뺄셈을 해 볼까요', pages: '교 82~83 · 익 52~53',
        summary: '같은 값이 되는 여러 식을 찾고 덧셈식과 뺄셈식의 관계를 알아봐요.',
        concept: {
          bullets: [
            '덧셈식 <b>2 + 6 = 8</b>에서 뺄셈식 <b>8 − 2 = 6</b>, <b>8 − 6 = 2</b>를 만들 수 있어요.',
            '합이나 차가 같은 여러 식을 찾아 묶을 수 있어요.'
          ],
          exampleQ: '3 + 4 = 7과 이어지는 뺄셈식 두 개는?',
          exampleSteps: ['전체 7에서 한 부분을 빼면 다른 부분이 남아요.'],
          exampleA: '7 − 3 = 4, 7 − 4 = 3'
        }
      },
      {
        id: '1-1-u3-l10', order: 10, title: '덧셈과 뺄셈 문제를 해결해 볼까요', pages: '교 84~87 · 익 54',
        summary: '그림과 실생활 문제를 덧셈과 뺄셈으로 종합해 해결해요.',
        concept: {
          bullets: [
            '문제를 읽고 <b>더해야 할지 빼야 할지</b> 먼저 생각해요.',
            '무당벌레 그림처럼 한 장면에서도 덧셈식과 뺄셈식을 모두 만들 수 있어요.'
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
    { kind: 'ball', name: '구슬', unit: '개' },
    { kind: 'block', name: '블록', unit: '개' },
    { kind: 'balloon', name: '풍선', unit: '개' },
    { kind: 'crayon', name: '크레파스', unit: '자루' },
    { kind: 'pencil', name: '연필', unit: '자루' },
    { kind: 'flower', name: '꽃', unit: '송이' }
  ];
  const COUNT_ITEMS = ITEMS.filter(function (x) { return x.unit === '개'; });
  const ANIMALS = [
    { kind: 'duck', name: '오리', unit: '마리', place: '연못에', come: '헤엄쳐 왔습니다', go: '헤엄쳐 갔습니다' },
    { kind: 'bird', name: '참새', unit: '마리', place: '나뭇가지에', come: '날아왔습니다', go: '날아갔습니다' },
    { kind: 'fish', name: '물고기', unit: '마리', place: '어항 속에', come: '더 들어왔습니다', go: '다른 어항으로 옮겼습니다' },
    { kind: 'rabbit', name: '토끼', unit: '마리', place: '풀밭에', come: '뛰어왔습니다', go: '굴로 들어갔습니다' },
    { kind: 'butterfly', name: '나비', unit: '마리', place: '꽃밭에', come: '날아왔습니다', go: '날아갔습니다' },
    { kind: 'cat', name: '고양이', unit: '마리', place: '마당에', come: '걸어왔습니다', go: '집으로 갔습니다' }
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
    /* ======================== 1차시: 모으기와 가르기① (Lv.1 2 + Lv.2 1) ======================== */
    {
      id: 'u11_3_lv1_l1_gather_objects',
      lessonIds: ['1-1-u3-l1'],
      level: 1,
      family: 'f_l1_gather',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const pair = rng.sample(COUNT_ITEMS, 2);
        const a = rng.int(1, 5);
        const b = rng.int(1, 9 - a);
        const total = a + b;
        return {
          fp: 'u11_3_l1_go_' + pair[0].kind + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l1',
          sourceTag: '교과서 개념 · 구체물 모으기',
          prompt: pair[0].name + ' <b>' + a + '개</b>와 ' + pair[1].name + ' <b>' + b + '개</b>를 <b>모으면</b> 모두 몇 개일까요?',
          visual: { type: 'count-objects', rows: [{ kind: pair[0].kind, count: a }, { kind: pair[1].kind, count: b }] },
          inputType: 'keypad',
          answer: String(total),
          answerDisplay: total + '개',
          answerUnit: '개',
          hints: [
            '두 묶음을 모두 합쳐서 하나씩 세어 보세요.',
            a + '에서부터 ' + b + '만큼 이어 세면 모두 ' + total + '개예요.'
          ],
          explanation: ko.w(a, '과/와') + ' ' + ko.w(b, '을/를') + ' 모으면 ' + total + '이므로 모두 ' + total + '개입니다.',
          parentTip: '덧셈 기호 없이 두 묶음을 합쳐 세는 모으기 감각을 길러 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv1_l1_split_color_bar',
      lessonIds: ['1-1-u3-l1'],
      level: 1,
      family: 'f_l1_split_color',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const total = rng.int(4, 9);
        const a = rng.int(1, total - 1);
        const b = total - a;
        const useDots = rng.bool();
        return {
          fp: 'u11_3_l1_scb_' + (useDots ? 'd' : 'b') + '_' + total + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l1',
          sourceTag: '익힘 원형 · 두 색 가르기',
          prompt: '전체 <b>' + total + '</b>' + ko.j(total, '을/를') + ' 두 가지 색으로 가르기 했습니다. 파란색(㉠)과 주황색(㉡)의 수를 각각 써넣으세요.',
          visual: { type: 'split-color-bar', mode: 'filled', style: useDots ? 'dots' : 'bar', total: total, a: a, b: b, showParts: false, caption: '전체 ' + total + (useDots ? '개' : '칸') },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠ 파랑', maxLen: 1 },
            { id: 'b', label: '㉡ 주황', maxLen: 1 }
          ],
          answer: [String(a), String(b)],
          answerDisplay: '㉠ ' + a + ', ㉡ ' + b,
          hints: [
            '파란색은 ' + a + (useDots ? '개' : '칸') + ', 주황색은 ' + b + (useDots ? '개' : '칸') + '입니다.',
            ko.w(total, '은/는') + ' ' + ko.w(a, '과/와') + ' ' + ko.w(b, '으로/로') + ' 가르기 할 수 있어요.'
          ],
          explanation: '파란색이 ' + a + ', 주황색이 ' + b + '이므로 ' + ko.w(total, '을/를') + ' ' + ko.w(a, '과/와') + ' ' + ko.w(b, '으로/로') + ' 갈랐습니다.',
          parentTip: '익힘 33쪽 5~6번 원형입니다. 전체를 두 색으로 나누어 가르기를 눈으로 익히게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv2_l1_part_whole_blank',
      lessonIds: ['1-1-u3-l1'],
      level: 2,
      family: 'f_l1_pw',
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const w = rng.int(3, 9);
        const a = rng.int(1, w - 1);
        const b = w - a;
        const mode = rng.pick(['whole', 'left', 'right']);
        const ans = mode === 'whole' ? w : (mode === 'left' ? a : b);
        const vis = mode === 'whole'
          ? { type: 'part-whole', whole: null, a: a, b: b }
          : (mode === 'left' ? { type: 'part-whole', whole: w, a: null, b: b } : { type: 'part-whole', whole: w, a: a, b: null });
        return {
          fp: 'u11_3_l1_pwb_' + mode + '_' + w + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l1',
          sourceTag: '수학익힘 유형 · 모으기·가르기 도식',
          prompt: mode === 'whole'
            ? '아래 두 수를 <b>모으면</b> ?에 알맞은 수는 얼마일까요?'
            : '<b>가르기</b> 그림에서 ?에 알맞은 수는 얼마일까요?',
          visual: vis,
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            mode === 'whole' ? '아래 두 수를 하나로 모으면 위쪽 전체 수가 돼요.' : '아래 두 수를 모으면 위쪽 수 ' + ko.w(w, '이/가') + ' 되어야 해요.',
            ko.w(a, '과/와') + ' ' + ko.w(b, '을/를') + ' 모으면 ' + ko.w(w, '이/가') + ' 되므로 ?는 ' + ans + '입니다.'
          ],
          explanation: ko.w(a, '과/와') + ' ' + ko.w(b, '을/를') + ' 모으면 ' + ko.w(w, '이/가') + ' 되므로 ?에 알맞은 수는 ' + ans + '입니다.',
          parentTip: '모으기와 가르기가 방향만 반대인 같은 관계임을 도식으로 익혀 주세요.'
        };
      }
    },

    /* ======================== 2차시: 모으기와 가르기② (Lv.1 1 + Lv.2 1) ======================== */
    {
      id: 'u11_3_lv1_l2_multi_split_blank',
      lessonIds: ['1-1-u3-l2'],
      level: 1,
      family: 'f_l2_multi_split',
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const w = rng.int(5, 9);
        const a1 = rng.int(1, Math.floor(w / 2));
        let a2 = rng.int(1, w - 1);
        if (a2 === a1) a2 = a1 < w - 1 ? a1 + 1 : a1 - 1;
        const b1 = w - a1;
        const b2 = w - a2;
        return {
          fp: 'u11_3_l2_msb_' + w + '_' + a1 + '_' + a2,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l2',
          sourceTag: '교과서 개념 · 여러 가지 가르기',
          prompt: '수 <b>' + w + '</b>' + ko.j(w, '을/를') + ' 두 가지 방법으로 가르기 했습니다. <b>㉠, ㉡</b>에 알맞은 수를 써넣으세요.',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '방법 ①', visual: { type: 'part-whole', whole: w, a: a1, b: '㉠' } },
              { label: '방법 ②', visual: { type: 'part-whole', whole: w, a: '㉡', b: b2 } }
            ]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 1 },
            { id: 'b', label: '㉡', maxLen: 1 }
          ],
          answer: [String(b1), String(a2)],
          answerDisplay: '㉠ ' + b1 + ', ㉡ ' + a2,
          hints: [
            '방법 ①: ' + ko.w(w, '은/는') + ' ' + ko.w(a1, '과/와') + ' ' + ko.w(b1, '으로/로') + ' 가를 수 있어요.',
            '방법 ②: ' + ko.w(w, '은/는') + ' ' + ko.w(a2, '과/와') + ' ' + ko.w(b2, '으로/로') + ' 가를 수 있어요.'
          ],
          explanation: ko.w(w, '은/는') + ' ' + ko.w(a1, '과/와') + ' ' + b1 + ', ' + ko.w(a2, '과/와') + ' ' + ko.w(b2, '으로/로') + ' 가를 수 있으므로 ㉠ 자리는 ' + b1 + ', ㉡ 자리는 ' + a2 + '입니다.',
          parentTip: '교과서 62~63쪽처럼 같은 수라도 여러 가지 짝으로 가를 수 있음을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv2_l2_target_pair_choice',
      lessonIds: ['1-1-u3-l2'],
      level: 2,
      family: 'f_l2_target_pair',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const w = rng.int(6, 9);
        const a = rng.int(1, w - 1);
        const b = w - a;
        const correct = ko.w(a, '과/와') + ' ' + b;
        const wrongs = [];
        for (let k = 0; k < 20; k++) {
          const x = rng.int(1, 8);
          const y = rng.int(1, 8);
          if (x + y !== w && x + y <= 9) {
            const s = ko.w(x, '과/와') + ' ' + y;
            if (wrongs.indexOf(s) === -1) wrongs.push(s);
          }
        }
        const choices = uniqueChoices(rng, correct, wrongs);
        return {
          fp: 'u11_3_l2_tpc_' + w + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l2',
          sourceTag: '익힘 유형 · 목표 수 모으기 짝',
          prompt: '두 수를 모으기 하여 <b>' + w + '</b>' + ko.j(w, '이/가') + ' 되는 짝은 어느 것일까요?',
          visual: { type: 'part-whole', whole: w, a: null, b: null },
          inputType: 'choice',
          choices: choices,
          answer: correct,
          answerDisplay: correct,
          hints: [
            '보기의 두 수를 하나씩 모아 보며 ' + ko.w(w, '이/가') + ' 되는 짝을 찾아요.',
            ko.w(a, '과/와') + ' ' + ko.w(b, '을/를') + ' 모으면 ' + ko.w(w, '이/가') + ' 돼요.'
          ],
          explanation: ko.w(a, '과/와') + ' ' + ko.w(b, '을/를') + ' 모으면 ' + ko.w(w, '이/가') + ' 되므로 알맞은 짝은 ‘' + correct + '’입니다.',
          parentTip: '익힘 35쪽 5번 원형입니다. 기호 없이 두 수의 짝꿍으로 목표 수를 찾게 해 주세요.'
        };
      }
    },

    /* ======================== 3차시: 이야기를 만들어 볼까요 (Lv.1 2 + Lv.2 1) ======================== */
    {
      id: 'u11_3_lv1_l3_gather_story_blank',
      lessonIds: ['1-1-u3-l3'],
      level: 1,
      family: 'f_l3_story_gather',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const item = rng.pick(ITEMS);
        const a = rng.int(1, 5);
        const b = rng.int(1, 9 - a);
        const total = a + b;
        return {
          fp: 'u11_3_l3_gsb_' + item.kind + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l3',
          sourceTag: '익힘 원형 · 모으기 이야기 완성',
          prompt: '그림을 보고 모으기 이야기를 완성하세요.<br>“' + item.name + ' <b>' + a + item.unit + '</b>' + ko.j(item.unit, '과/와') + ' <b>' + b + item.unit + '</b>' + ko.j(item.unit, '을/를') + ' 모았더니 모두 <b>□</b>' + item.unit + '입니다.”',
          visual: { type: 'count-objects', rows: [{ kind: item.kind, count: a }, { kind: item.kind, count: b }], perRow: 5 },
          inputType: 'keypad',
          answer: String(total),
          answerDisplay: total + item.unit,
          answerUnit: item.unit,
          hints: [
            '위 줄 ' + a + item.unit + ko.j(item.unit, '과/와') + ' 아래 줄 ' + b + item.unit + ko.j(item.unit, '을/를') + ' 모두 세어 보세요.',
            ko.w(a, '과/와') + ' ' + ko.w(b, '을/를') + ' 모으면 ' + total + item.unit + '입니다.'
          ],
          explanation: ko.w(a, '과/와') + ' ' + ko.w(b, '을/를') + ' 모으면 ' + total + '이므로 모두 ' + total + item.unit + '입니다.',
          parentTip: '익힘 36쪽 1번 원형입니다. 기호(+/=) 없이 자연스러운 말로 모으기 이야기를 완성해 보세요.'
        };
      }
    },
    {
      id: 'u11_3_lv1_l3_split_story_blank',
      lessonIds: ['1-1-u3-l3'],
      level: 1,
      family: 'f_l3_story_split',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const item = rng.pick(ITEMS);
        const total = rng.int(4, 9);
        const a = rng.int(1, total - 1);
        const b = total - a;
        return {
          fp: 'u11_3_l3_ssb_' + item.kind + '_' + total + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l3',
          sourceTag: '익힘 원형 · 가르기 이야기 완성',
          prompt: '그림을 보고 가르기 이야기를 완성하세요.<br>“' + item.name + ' <b>' + total + item.unit + '</b> 중에서 <b>' + a + item.unit + '</b>' + ko.j(item.unit, '을/를') + ' 덜어 내면 <b>□</b>' + item.unit + ' 남습니다.”',
          visual: { type: 'count-objects', kind: item.kind, count: total, crossed: a, perRow: 5 },
          inputType: 'keypad',
          answer: String(b),
          answerDisplay: b + item.unit,
          answerUnit: item.unit,
          hints: [
            '전체 ' + total + item.unit + ' 중 X 표시가 되지 않은 그림을 세어 보세요.',
            ko.w(total, '을/를') + ' ' + ko.w(a, '과/와') + ' ' + ko.w(b, '으로/로') + ' 가르면 ' + b + item.unit + ' 남아요.'
          ],
          explanation: ko.w(total, '을/를') + ' ' + ko.w(a, '과/와') + ' ' + ko.w(b, '으로/로') + ' 가를 수 있으므로 남은 것은 ' + b + item.unit + '입니다.',
          parentTip: '익힘 36쪽 2번 원형입니다. X 표시가 덜어 낸 개수임을 확인하며 말로 표현해 보세요.'
        };
      }
    },
    {
      id: 'u11_3_lv2_l3_compare_story_blank',
      lessonIds: ['1-1-u3-l3'],
      level: 2,
      family: 'f_l3_story_cmp',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const pair = rng.sample(COUNT_ITEMS, 2);
        const big = rng.int(4, 9);
        const small = rng.int(1, big - 1);
        const diff = big - small;
        const askLess = rng.bool();
        return {
          fp: 'u11_3_l3_csb_' + (askLess ? 'L' : 'M') + '_' + pair[0].kind + '_' + big + '_' + small,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l3',
          sourceTag: '익힘 원형 · 비교 이야기 완성',
          prompt: askLess
            ? ('그림을 보고 이야기를 완성하세요.<br>“' + ko.w(pair[1].name, '은/는') + ' ' + pair[0].name + '보다 <b>□개</b> 더 적습니다.”')
            : ('그림을 보고 이야기를 완성하세요.<br>“' + ko.w(pair[0].name, '은/는') + ' ' + pair[1].name + '보다 <b>□개</b> 더 많습니다.”'),
          visual: {
            type: 'compare-bar',
            bars: [
              { label: pair[0].name, value: big, text: big + '개' },
              { label: pair[1].name, value: small, text: small + '개' }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: '차이 ?개' }
          },
          inputType: 'keypad',
          answer: String(diff),
          answerDisplay: diff + '개',
          answerUnit: '개',
          hints: [
            ko.w(pair[0].name, '은/는') + ' ' + big + '개, ' + ko.w(pair[1].name, '은/는') + ' ' + small + '개예요.',
            '하나씩 짝을 짓고 남는 개수를 세면 ' + diff + '개예요.'
          ],
          explanation: ko.w(big, '은/는') + ' ' + ko.w(small, '과/와') + ' ' + ko.w(diff, '으로/로') + ' 갈라지므로 차이는 ' + diff + '개입니다.',
          parentTip: '익힘 37쪽 3번 원형입니다. ‘더 많다 / 더 적다’ 이야기를 뺄셈 기호 전에 비교 막대로 익혀 주세요.'
        };
      }
    },

    /* ======================== 4차시: 덧셈을 알아볼까요 (Lv.1 2 + Lv.2 1) ======================== */
    {
      id: 'u11_3_lv1_l4_add_read_two_ways',
      lessonIds: ['1-1-u3-l4'],
      level: 1,
      family: 'f_l4_read',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a = rng.int(1, 6);
        const b = rng.int(1, 9 - a);
        const c = a + b;
        const useSumWord = rng.bool();
        const correct = useSumWord
          ? (ko.w(a, '과/와') + ' ' + b + '의 합은 ' + c + '입니다')
          : (a + ' 더하기 ' + ko.w(b, '은/는') + ' ' + ko.w(c, '과/와') + ' 같습니다');
        const wrongs = useSumWord
          ? [
              ko.w(a, '과/와') + ' ' + c + '의 합은 ' + b + '입니다',
              ko.w(b, '과/와') + ' ' + c + '의 합은 ' + a + '입니다',
              ko.w(a, '과/와') + ' ' + b + '의 차는 ' + c + '입니다'
            ]
          : [
              a + ' 더하기 ' + ko.w(c, '은/는') + ' ' + ko.w(b, '과/와') + ' 같습니다',
              b + ' 더하기 ' + ko.w(c, '은/는') + ' ' + ko.w(a, '과/와') + ' 같습니다',
              c + ' 더하기 ' + ko.w(a, '은/는') + ' ' + ko.w(b, '과/와') + ' 같습니다'
            ];
        return {
          fp: 'u11_3_l4_ar2_' + (useSumWord ? 'H' : 'P') + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l4',
          sourceTag: '교과서 개념 · 덧셈식 두 가지 읽기',
          prompt: '덧셈식 <b>' + a + ' + ' + b + ' = ' + c + '</b>' + ko.j(c, '을/를') + ' 바르게 읽은 것은 어느 것일까요?',
          visual: { type: 'clue-box', title: '덧셈식 읽기', clues: ['식: <b>' + a + ' + ' + b + ' = ' + c + '</b>'] },
          inputType: 'choice',
          choices: uniqueChoices(rng, correct, wrongs),
          answer: correct,
          answerDisplay: correct,
          hints: [
            '‘+’는 더하기, ‘=’는 같습니다로 읽고, 더한 결과는 ‘합’이라고 해요.',
            '‘' + correct + '’' + ko.j(correct, '이/가') + ' 바른 읽기예요.'
          ],
          explanation: a + ' + ' + b + ' = ' + c + ko.j(c, '은/는') + ' ‘' + correct + '’' + ko.j(correct, '이라고/라고') + ' 읽습니다.',
          parentTip: '교과서 66쪽 원형입니다. ‘더하기~같습니다’와 ‘합은 ~입니다’ 두 가지 읽기를 모두 소리 내어 연습해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv1_l4_pic_to_add_eq',
      lessonIds: ['1-1-u3-l4'],
      level: 1,
      family: 'f_l4_pic_eq',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const an = rng.pick(ANIMALS);
        const a = rng.int(1, 5);
        const b = rng.int(1, 9 - a);
        const c = a + b;
        const correct = a + ' + ' + b + ' = ' + c;
        const altC = c < 9 ? c + 1 : c - 1;
        const altB = b < 9 - a ? b + 1 : (b > 1 ? b - 1 : b + 1);
        const wrongs = [
          a + ' + ' + b + ' = ' + altC,
          a + ' + ' + altB + ' = ' + (a + altB),
          c + ' + ' + a + ' = ' + b
        ];
        return {
          fp: 'u11_3_l4_pae_' + an.kind + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l4',
          sourceTag: '교과서 개념 · 그림을 덧셈식으로',
          prompt: an.place + ' ' + an.name + ' <b>' + a + '마리</b>가 있었는데 <b>' + b + '마리</b>가 더 ' + an.come + '. 알맞은 덧셈식은 어느 것일까요?',
          visual: { type: 'count-objects', rows: [{ kind: an.kind, count: a }, { kind: an.kind, count: b }], perRow: 5 },
          inputType: 'choice',
          choices: uniqueChoices(rng, correct, wrongs),
          answer: correct,
          answerDisplay: correct,
          hints: [
            '처음 ' + a + '마리와 더 온 ' + b + '마리를 덧셈 기호(+)로 이어 써요.',
            a + ' + ' + b + ' = ' + c + '입니다.'
          ],
          explanation: a + '마리와 ' + b + '마리를 모으면 모두 ' + c + '마리이므로 덧셈식은 ' + correct + '입니다.',
          parentTip: '구체물 두 묶음을 보고 덧셈식(a + b = c)으로 옮겨 쓰는 첫 단계입니다.'
        };
      }
    },
    {
      id: 'u11_3_lv2_l4_part_whole_to_add',
      lessonIds: ['1-1-u3-l4'],
      level: 2,
      family: 'f_l4_pw_eq',
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(1, 7);
        const b = rng.int(1, 9 - a);
        const c = a + b;
        return {
          fp: 'u11_3_l4_pwa_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l4',
          sourceTag: '익힘 유형 · 모으기→덧셈식',
          prompt: '모으기 그림을 보고 덧셈식의 빈칸 <b>㉠, ㉡</b>에 알맞은 수를 써넣으세요.<br><b>' + a + ' + ㉠ = ㉡</b>',
          visual: { type: 'part-whole', whole: null, a: a, b: b },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 1 },
            { id: 'b', label: '㉡', maxLen: 1 }
          ],
          answer: [String(b), String(c)],
          answerDisplay: '㉠ ' + b + ', ㉡ ' + c + ' (' + a + ' + ' + b + ' = ' + c + ')',
          hints: [
            '아래쪽 나머지 부분 수가 ㉠(' + b + ')이에요.',
            a + ' + ' + b + ' = ' + c + '이므로 ㉡은 ' + c + '입니다.'
          ],
          explanation: ko.w(a, '과/와') + ' ' + ko.w(b, '을/를') + ' 모으면 ' + ko.w(c, '이/가') + ' 되므로 ' + a + ' + ' + b + ' = ' + c + '입니다.',
          parentTip: '익힘 38쪽 2번 원형입니다. 모으기 도식의 두 부분과 전체를 덧셈식 자리와 1:1로 연결해 주세요.'
        };
      }
    },

    /* ======================== 5차시: 덧셈을 해 볼까요 (Lv.1 2 + Lv.2 1) ======================== */
    {
      id: 'u11_3_lv1_l5_add_drill',
      lessonIds: ['1-1-u3-l5'],
      level: 1,
      family: 'f_l5_add_basic',
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.3,
      generate: function (rng, ctx) {
        const a = rng.int(1, 8);
        const b = rng.int(1, 9 - a);
        const ans = a + b;
        const useFrame = rng.bool();
        return {
          fp: 'u11_3_l5_ad_' + (useFrame ? 'f' : 'c') + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l5',
          sourceTag: '교과서 개념 · 합 9 이하 덧셈',
          prompt: useFrame ? '열 칸 판의 그림을 보고 덧셈을 해 보세요: <b>' + a + ' + ' + b + ' = □</b>' : '덧셈을 해 보세요.',
          visual: useFrame
            ? { type: 'ten-frame', filled: ans, total: 10, kind: 'dot', color: '#3B82F6' }
            : { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '큰 수 ' + Math.max(a, b) + '에서 작은 수 ' + Math.min(a, b) + '만큼 이어 세어 보세요.',
            a + ' + ' + b + ' = ' + ans + '입니다.'
          ],
          explanation: a + ' + ' + b + ' = ' + ans + '입니다.',
          parentTip: '교과서 69쪽처럼 이어 세기나 모으기로 합이 9 이하인 덧셈을 정확히 계산하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv1_l5_add_commute',
      lessonIds: ['1-1-u3-l5'],
      level: 1,
      family: 'f_l5_commute',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a = rng.int(1, 6);
        let b = rng.int(1, 9 - a);
        if (a === b) b = a === 1 ? 2 : a - 1;
        const sum = a + b;
        const correct = b + ' + ' + a;
        const wrongs = [];
        for (let k = 0; k < 20; k++) {
          const x = rng.int(1, 7);
          const y = rng.int(1, 8 - x);
          if (x + y !== sum) {
            const s = x + ' + ' + y;
            if (wrongs.indexOf(s) === -1) wrongs.push(s);
          }
        }
        return {
          fp: 'u11_3_l5_acm_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l5',
          sourceTag: '교과서 원리 · 순서 바꾸어 더하기',
          prompt: '<b>' + a + ' + ' + b + '</b>' + ko.j(b, '과/와') + ' 합이 같은 덧셈식은 어느 것일까요?',
          visual: { type: 'split-color-bar', mode: 'filled', style: 'dots', total: sum, a: a, b: b, showParts: true, caption: '순서를 바꾸어도 전체는 같아요.' },
          inputType: 'choice',
          choices: uniqueChoices(rng, correct, wrongs),
          answer: correct,
          answerDisplay: correct + ' (= ' + sum + ')',
          hints: [
            '두 수의 순서를 바꾸어 더해도 합은 똑같아요.',
            a + ' + ' + b + ' = ' + sum + ', ' + b + ' + ' + a + ' = ' + sum + '입니다.'
          ],
          explanation: '덧셈에서는 두 수의 순서를 바꾸어 더해도 합이 같으므로 ' + correct + '의 합도 ' + sum + '입니다.',
          parentTip: '교과서 70쪽 달걀 덧셈 원리입니다. 순서를 바꾸어도 전체 개수가 변하지 않음을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv2_l5_add_blank_drill',
      lessonIds: ['1-1-u3-l5'],
      level: 2,
      family: 'f_l5_add_blank',
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const c = rng.int(3, 9);
        const a = rng.int(1, c - 1);
        const b = c - a;
        const mode = rng.pick(['first', 'second', 'leftEq']);
        let html, ans;
        if (mode === 'first') {
          html = '<span class="inline-blank"></span> <b>+ ' + b + ' = ' + c + '</b>';
          ans = a;
        } else if (mode === 'second') {
          html = '<b>' + a + ' +</b> <span class="inline-blank"></span> <b>= ' + c + '</b>';
          ans = b;
        } else {
          html = '<span class="inline-blank"></span> <b>= ' + a + ' + ' + b + '</b>';
          ans = c;
        }
        return {
          fp: 'u11_3_l5_abd_' + mode + '_' + c + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l5',
          sourceTag: '수학익힘 유형 · 덧셈 빈칸',
          prompt: '□ 안에 알맞은 수를 써넣으세요.',
          visual: { type: 'formula-card', html: html },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            mode === 'leftEq' ? '등호(=) 양쪽의 값은 같으므로 ' + a + ' + ' + b + '의 값을 구해요.' : (ko.w(c, '을/를') + ' ' + ko.w(mode === 'first' ? b : a, '과/와') + ' 몇으로 가를 수 있는지 생각해요.'),
            '□ 안에 알맞은 수는 ' + ans + '입니다.'
          ],
          explanation: a + ' + ' + b + ' = ' + c + '이므로 □ 안에 알맞은 수는 ' + ans + '입니다.',
          parentTip: '빈칸이 앞·가운데·등호 왼쪽 어디에 와도 모으기와 가르기로 자연스럽게 찾게 해 주세요.'
        };
      }
    },

    /* ======================== 6차시: 뺄셈을 알아볼까요 (Lv.1 2 + Lv.2 1) ======================== */
    {
      id: 'u11_3_lv1_l6_sub_read_two_ways',
      lessonIds: ['1-1-u3-l6'],
      level: 1,
      family: 'f_l6_read',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a = rng.int(3, 9);
        const b = rng.int(1, a - 1);
        const c = a - b;
        const useDiffWord = rng.bool();
        const correct = useDiffWord
          ? (ko.w(a, '과/와') + ' ' + b + '의 차는 ' + c + '입니다')
          : (a + ' 빼기 ' + ko.w(b, '은/는') + ' ' + ko.w(c, '과/와') + ' 같습니다');
        const wrongs = useDiffWord
          ? [
              ko.w(a, '과/와') + ' ' + b + '의 합은 ' + c + '입니다',
              ko.w(b, '과/와') + ' ' + c + '의 차는 ' + a + '입니다',
              ko.w(a, '과/와') + ' ' + c + '의 합은 ' + b + '입니다'
            ]
          : [
              a + ' 더하기 ' + ko.w(b, '은/는') + ' ' + ko.w(c, '과/와') + ' 같습니다',
              b + ' 빼기 ' + ko.w(a, '은/는') + ' ' + ko.w(c, '과/와') + ' 같습니다',
              a + ' 빼기 ' + ko.w(c, '은/는') + ' ' + ko.w(a, '과/와') + ' 같습니다'
            ];
        return {
          fp: 'u11_3_l6_sr2_' + (useDiffWord ? 'D' : 'M') + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l6',
          sourceTag: '교과서 개념 · 뺄셈식 두 가지 읽기',
          prompt: '뺄셈식 <b>' + a + ' − ' + b + ' = ' + c + '</b>' + ko.j(c, '을/를') + ' 바르게 읽은 것은 어느 것일까요?',
          visual: { type: 'clue-box', title: '뺄셈식 읽기', clues: ['식: <b>' + a + ' − ' + b + ' = ' + c + '</b>'] },
          inputType: 'choice',
          choices: uniqueChoices(rng, correct, wrongs),
          answer: correct,
          answerDisplay: correct,
          hints: [
            '‘−’는 빼기, ‘=’는 같습니다로 읽고, 뺀 결과는 ‘차’라고 해요.',
            '‘' + correct + '’' + ko.j(correct, '이/가') + ' 바른 읽기예요.'
          ],
          explanation: a + ' − ' + b + ' = ' + c + ko.j(c, '은/는') + ' ‘' + correct + '’' + ko.j(correct, '이라고/라고') + ' 읽습니다.',
          parentTip: '교과서 72쪽 원형입니다. ‘빼기~같습니다’와 ‘차는 ~입니다’ 두 가지 읽기를 익혀 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv1_l6_pic_to_sub_eq',
      lessonIds: ['1-1-u3-l6'],
      level: 1,
      family: 'f_l6_pic_eq',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const item = rng.pick(ITEMS);
        const a = rng.int(4, 9);
        let b = rng.int(1, a - 1);
        if (b * 2 === a) b = b > 1 ? b - 1 : b + 1;
        const c = a - b;
        const correct = a + ' − ' + b + ' = ' + c;
        const wrongs = [
          a + ' − ' + c + ' = ' + b,
          b + ' + ' + c + ' = ' + a,
          (a - 1) + ' − ' + b + ' = ' + Math.max(0, c - 1)
        ];
        return {
          fp: 'u11_3_l6_pse_' + item.kind + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l6',
          sourceTag: '교과서 개념 · 덜어 내기 뺄셈식',
          prompt: item.name + ' <b>' + a + item.unit + '</b> 중에서 X 표시된 <b>' + b + item.unit + '</b>' + ko.j(item.unit, '을/를') + ' 덜어 냈습니다. 알맞은 뺄셈식은?',
          visual: { type: 'count-objects', kind: item.kind, count: a, crossed: b, perRow: 5 },
          inputType: 'choice',
          choices: uniqueChoices(rng, correct, wrongs),
          answer: correct,
          answerDisplay: correct,
          hints: [
            '처음 전체 ' + a + '에서 지운 개수 ' + ko.w(b, '을/를') + ' 빼요.',
            '남은 개수는 ' + c + '이므로 ' + correct + '입니다.'
          ],
          explanation: '전체 ' + a + item.unit + '에서 ' + b + item.unit + ko.j(item.unit, '을/를') + ' 덜어 내면 ' + c + item.unit + ko.j(item.unit, '이/가') + ' 남으므로 ' + correct + '입니다.',
          parentTip: '‘전체 − 덜어 낸 수 = 남은 수’ 순서를 그림과 함께 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv2_l6_compare_sub_eq',
      lessonIds: ['1-1-u3-l6'],
      level: 2,
      family: 'f_l6_cmp_eq',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const pair = rng.sample(COUNT_ITEMS, 2);
        const big = rng.int(4, 9);
        const small = rng.int(1, big - 1);
        const diff = big - small;
        const correct = big + ' − ' + small + ' = ' + diff;
        const wrongs = [
          small + ' − ' + big + ' = ' + diff,
          big + ' − ' + diff + ' = ' + small,
          (big - 1) + ' − ' + small + ' = ' + Math.max(0, diff - 1)
        ];
        if (big + small <= 9) wrongs[2] = big + ' + ' + small + ' = ' + (big + small);
        return {
          fp: 'u11_3_l6_cse_' + pair[0].kind + '_' + big + '_' + small,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l6',
          sourceTag: '익힘 원형 · 비교 뺄셈식',
          prompt: ko.w(pair[0].name, '이/가') + ' ' + pair[1].name + '보다 몇 개 더 많은지 알아보는 <b>뺄셈식</b>은 어느 것일까요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: pair[0].name, value: big, text: big + '개' },
              { label: pair[1].name, value: small, text: small + '개' }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: '얼마나 더 많을까?' }
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, correct, wrongs),
          answer: correct,
          answerDisplay: correct,
          hints: [
            '두 수의 차이를 구할 때는 큰 수에서 작은 수를 빼요.',
            big + ' − ' + small + ' = ' + diff + '입니다.'
          ],
          explanation: ko.w(pair[0].name, '은/는') + ' ' + big + '개, ' + ko.w(pair[1].name, '은/는') + ' ' + small + '개이므로 ' + correct + '입니다.',
          parentTip: '교과서 73쪽·익힘 45쪽 4번 원형입니다. 덜어 내기뿐 아니라 비교 상황도 뺄셈식으로 나타냄을 짚어 주세요.'
        };
      }
    },

    /* ======================== 7차시: 뺄셈을 해 볼까요 (Lv.1 2 + Lv.2 1) ======================== */
    {
      id: 'u11_3_lv1_l7_sub_drill',
      lessonIds: ['1-1-u3-l7'],
      level: 1,
      family: 'f_l7_sub_basic',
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
          sourceTag: '교과서 개념 · 9 이하 뺄셈',
          prompt: '뺄셈을 해 보세요.',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            a + '에서 ' + b + '만큼 거꾸로 세거나 가르기를 떠올려 보세요.',
            ko.w(a, '은/는') + ' ' + ko.w(b, '과/와') + ' ' + ko.w(ans, '으로/로') + ' 갈라지므로 ' + ans + '입니다.'
          ],
          explanation: a + ' − ' + b + ' = ' + ans + '입니다.',
          parentTip: '거꾸로 세기와 가르기를 함께 활용해 한 자리 수 뺄셈을 익혀 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv1_l7_eat_remain_pair',
      lessonIds: ['1-1-u3-l7'],
      level: 1,
      family: 'f_l7_eat_rem',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const item = rng.pick(COUNT_ITEMS.slice(0, 5));
        const total = rng.int(5, 9);
        const eat = rng.int(1, total - 1);
        const rem = total - eat;
        return {
          fp: 'u11_3_l7_erp_' + item.kind + '_' + total + '_' + eat,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l7',
          sourceTag: '교과서 원형 · 먹는 수↔남는 수 짝',
          prompt: item.name + ' <b>' + total + '개</b> 중에서 <b>' + eat + '개</b>를 먹으면 몇 개 남는지 구하고, 반대로 <b>' + rem + '개</b>를 먹으면 몇 개 남는지 각각 써넣으세요.',
          visual: {
            type: 'clue-box',
            title: item.name + ' ' + total + '개 덜어 내기',
            clues: [
              '① ' + total + ' − ' + eat + ' = <b>㉠</b>',
              '② ' + total + ' − ' + rem + ' = <b>㉡</b>'
            ]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 1 },
            { id: 'b', label: '㉡', maxLen: 1 }
          ],
          answer: [String(rem), String(eat)],
          answerDisplay: '㉠ ' + rem + ', ㉡ ' + eat,
          hints: [
            ko.w(total, '은/는') + ' ' + ko.w(eat, '과/와') + ' ' + ko.w(rem, '으로/로') + ' 가를 수 있어요.',
            total + ' − ' + eat + ' = ' + rem + ', ' + total + ' − ' + rem + ' = ' + eat + '입니다.'
          ],
          explanation: ko.w(total, '을/를') + ' ' + ko.w(eat, '과/와') + ' ' + ko.w(rem, '으로/로') + ' 가르면 ' + total + ' − ' + eat + ' = ' + rem + ', ' + total + ' − ' + rem + ' = ' + eat + '입니다.',
          parentTip: '교과서 76쪽 4번 원형입니다. 한 가지 가르기에서 두 개의 뺄셈식이 나옴을 느껴 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv2_l7_sub_blank_drill',
      lessonIds: ['1-1-u3-l7'],
      level: 2,
      family: 'f_l7_sub_blank',
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const askMinuend = rng.bool();
        if (askMinuend) {
          const b = rng.int(1, 5);
          const c = rng.int(1, 9 - b);
          const a = b + c;
          return {
            fp: 'u11_3_l7_sbd_M_' + b + '_' + c,
            lessonId: (ctx && ctx.lessonId) || '1-1-u3-l7',
            sourceTag: '수학익힘 유형 · 뺄셈 앞 빈칸',
            prompt: '□ 안에 알맞은 수를 써넣으세요.',
            visual: { type: 'formula-card', html: '<span class="inline-blank"></span> <b>− ' + b + ' = ' + c + '</b>' },
            inputType: 'keypad',
            answer: String(a),
            answerDisplay: String(a),
            hints: [
              '빼낸 수 ' + ko.w(b, '과/와') + ' 남은 수 ' + ko.w(c, '을/를') + ' 다시 모으면 처음 수 □가 돼요.',
              b + ' + ' + c + ' = ' + a + '입니다.'
            ],
            explanation: '처음 수 □는 ' + ko.w(b, '과/와') + ' ' + ko.w(c, '을/를') + ' 모은 수이므로 ' + a + '입니다.',
            parentTip: '□ − b = c에서 □는 가장 큰 전체 수이므로 두 수를 모아 구함을 짚어 주세요.'
          };
        }
        const a = rng.int(3, 9);
        const c = rng.int(1, a - 1);
        const b = a - c;
        return {
          fp: 'u11_3_l7_sbd_S_' + a + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l7',
          sourceTag: '수학익힘 유형 · 뺄셈 가운데 빈칸',
          prompt: '□ 안에 알맞은 수를 써넣으세요.',
          visual: { type: 'formula-card', html: '<b>' + a + ' −</b> <span class="inline-blank"></span> <b>= ' + c + '</b>' },
          inputType: 'keypad',
          answer: String(b),
          answerDisplay: String(b),
          hints: [
            ko.w(a, '을/를') + ' ' + ko.w(c, '과/와') + ' 몇으로 가를 수 있는지 생각해요.',
            a + ' − ' + c + ' = ' + b + '이므로 □는 ' + b + '입니다.'
          ],
          explanation: a + ' − ' + b + ' = ' + c + '이므로 □ 안에 알맞은 수는 ' + b + '입니다.',
          parentTip: '가운데 빈칸은 전체에서 남은 수를 빼면 바로 찾을 수 있습니다.'
        };
      }
    },

    /* ======================== 8차시: 0이 있는 덧셈과 뺄셈 (Lv.1 2 + Lv.2 1) ======================== */
    {
      id: 'u11_3_lv1_l8_zero_calc_basic',
      lessonIds: ['1-1-u3-l8'],
      level: 1,
      family: 'f_l8_zero_calc',
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.3,
      generate: function (rng, ctx) {
        const a = rng.int(1, 9);
        const mode = rng.pick(['0+a', 'a+0', 'a-0', 'a-a']);
        const expr = mode === '0+a' ? ('0 + ' + a) : (mode === 'a+0' ? (a + ' + 0') : (mode === 'a-0' ? (a + ' − 0') : (a + ' − ' + a)));
        const ans = mode === 'a-a' ? 0 : a;
        return {
          fp: 'u11_3_l8_zcb_' + mode + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l8',
          sourceTag: '교과서 개념 · 0이 있는 계산',
          prompt: '0이 있는 식을 계산해 보세요.',
          visual: { type: 'formula-card', html: '<b>' + expr + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            mode === 'a-a' ? '가지고 있는 것을 모두 빼면 남는 것이 없어요.' : '0은 아무것도 없다는 뜻이므로 더하거나 빼도 원래 수 그대로예요.',
            expr + ' = ' + ans + '입니다.'
          ],
          explanation: mode === 'a-a'
            ? ('같은 수끼리 빼면 아무것도 남지 않으므로 ' + expr + ' = 0입니다.')
            : ('0을 더하거나 빼면 수가 변하지 않으므로 ' + expr + ' = ' + a + '입니다.'),
          parentTip: '교과서 78~79쪽 원형입니다. ‘0을 더하거나 빼면 그대로, 같은 수를 빼면 0’을 익혀 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv1_l8_zero_sign_pick',
      lessonIds: ['1-1-u3-l8'],
      level: 1,
      family: 'f_l8_zero_sign',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a = rng.int(2, 9);
        const isSubSelf = rng.bool();
        const html = isSubSelf
          ? ('<b>' + a + '</b> ○ <b>' + a + ' = 0</b>')
          : ('<b>0</b> ○ <b>' + a + ' = ' + a + '</b>');
        const ans = isSubSelf ? '−' : '+';
        const other = isSubSelf ? '+' : '−';
        return {
          fp: 'u11_3_l8_zsp_' + (isSubSelf ? 'S' : 'A') + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l8',
          sourceTag: '익힘 원형 · +, − 기호 고르기',
          prompt: '식이 알맞게 되도록 ○ 안에 들어갈 기호를 고르세요.',
          visual: { type: 'formula-card', html: html },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [other, '둘 다 가능', '알 수 없음']),
          answer: ans,
          answerDisplay: ans + ' (' + (isSubSelf ? (a + ' − ' + a + ' = 0') : ('0 + ' + a + ' = ' + a)) + ')',
          hints: [
            isSubSelf ? '같은 두 수로 0을 만들려면 빼기(−)를 써야 해요.' : '0에서 ' + ko.w(a, '이/가') + ' 되려면 더하기(+)를 써야 해요.'
          ],
          explanation: isSubSelf
            ? (a + ' − ' + a + ' = 0이므로 ○ 안에 들어갈 기호는 −입니다.')
            : ('0 + ' + a + ' = ' + a + '이므로 ○ 안에 들어갈 기호는 +입니다.'),
          parentTip: '익힘 50쪽 2번 원형입니다. 결과를 보고 덧셈인지 뺄셈인지 기호를 판단하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv2_l8_zero_blank_word',
      lessonIds: ['1-1-u3-l8'],
      level: 2,
      family: 'f_l8_zero_blank',
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(2, 9);
        const mode = rng.pick(['a+_=a', 'a-_=a', 'a-_=0', '_-a=0']);
        let html, ans;
        if (mode === 'a+_=a') { html = '<b>' + a + ' +</b> <span class="inline-blank"></span> <b>= ' + a + '</b>'; ans = 0; }
        else if (mode === 'a-_=a') { html = '<b>' + a + ' −</b> <span class="inline-blank"></span> <b>= ' + a + '</b>'; ans = 0; }
        else if (mode === 'a-_=0') { html = '<b>' + a + ' −</b> <span class="inline-blank"></span> <b>= 0</b>'; ans = a; }
        else { html = '<span class="inline-blank"></span> <b>− ' + a + ' = 0</b>'; ans = a; }
        return {
          fp: 'u11_3_l8_zbw_' + mode + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l8',
          sourceTag: '익힘 유형 · 0이 있는 빈칸',
          prompt: '□ 안에 알맞은 수를 써넣으세요.',
          visual: { type: 'formula-card', html: html },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            ans === 0 ? '계산 결과가 원래 수 그대로이므로 0을 더하거나 뺀 거예요.' : '계산 결과가 0이 되려면 같은 수끼리 빼야 해요.',
            '□ 안에 알맞은 수는 ' + ans + '입니다.'
          ],
          explanation: '0의 덧셈과 뺄셈 성질에 따라 □ 안에 알맞은 수는 ' + ans + '입니다.',
          parentTip: '‘그대로면 0, 결과가 0이면 같은 수’ 규칙을 빈칸 문제로 다져 주세요.'
        };
      }
    },

    /* ======================== 9차시: 덧셈과 뺄셈을 해 볼까요 (Lv.1 2 + Lv.2 1) ======================== */
    {
      id: 'u11_3_lv1_l9_add_sub_family',
      lessonIds: ['1-1-u3-l9'],
      level: 1,
      family: 'f_l9_family',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a = rng.int(1, 5);
        let b = rng.int(1, 9 - a);
        if (a === b) b = a === 1 ? 2 : a - 1;
        const c = a + b;
        const toSub = rng.bool();
        if (toSub) {
          const correct = c + ' − ' + a + ' = ' + b;
          const wrongs = [
            b + ' + ' + a + ' = ' + c,
            a + ' − ' + b + ' = ' + c,
            c + ' − ' + (a === 1 ? 2 : a - 1) + ' = ' + b
          ].filter(function (x) { return x !== (c + ' − ' + b + ' = ' + a); });
          return {
            fp: 'u11_3_l9_asf_S_' + a + '_' + b,
            lessonId: (ctx && ctx.lessonId) || '1-1-u3-l9',
            sourceTag: '교과서 개념 · 덧셈식→뺄셈식',
            prompt: '덧셈식 <b>' + a + ' + ' + b + ' = ' + c + '</b>' + ko.j(c, '을/를') + ' 보고 만들 수 있는 뺄셈식은 어느 것일까요?',
            visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' = ' + c + '</b> → □ − □ = □' },
            inputType: 'choice',
            choices: uniqueChoices(rng, correct, wrongs),
            answer: correct,
            answerDisplay: correct,
            hints: [
              '가장 큰 합 ' + ko.w(c, '이/가') + ' 뺄셈식의 맨 앞에 와야 해요.',
              c + ' − ' + a + ' = ' + b + ko.j(b, '을/를') + ' 만들 수 있어요.'
            ],
            explanation: '덧셈식 ' + a + ' + ' + b + ' = ' + c + '에서 뺄셈식 ' + correct + ko.j(b, '을/를') + ' 만들 수 있습니다.',
            parentTip: '덧셈식의 합이 뺄셈식의 맨 앞에 온다는 관계를 강조해 주세요.'
          };
        }
        const correct = a + ' + ' + b + ' = ' + c;
        const wrongs = [
          c + ' − ' + a + ' = ' + b,
          c + ' + ' + a + ' = ' + b,
          a + ' + ' + (b === 1 ? 2 : b - 1) + ' = ' + c
        ].filter(function (x) { return x !== (b + ' + ' + a + ' = ' + c); });
        return {
          fp: 'u11_3_l9_asf_A_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l9',
          sourceTag: '교과서 개념 · 뺄셈식→덧셈식',
          prompt: '뺄셈식 <b>' + c + ' − ' + b + ' = ' + a + '</b>' + ko.j(a, '을/를') + ' 보고 만들 수 있는 덧셈식은 어느 것일까요?',
          visual: { type: 'formula-card', html: '<b>' + c + ' − ' + b + ' = ' + a + '</b> → □ + □ = □' },
          inputType: 'choice',
          choices: uniqueChoices(rng, correct, wrongs),
          answer: correct,
          answerDisplay: correct,
          hints: [
            '두 작은 수 ' + ko.w(a, '과/와') + ' ' + ko.w(b, '을/를') + ' 더하면 가장 큰 수 ' + ko.w(c, '이/가') + ' 돼요.',
            a + ' + ' + b + ' = ' + c + '입니다.'
          ],
          explanation: '뺄셈식 ' + c + ' − ' + b + ' = ' + a + '에서 덧셈식 ' + correct + ko.j(c, '을/를') + ' 만들 수 있습니다.',
          parentTip: '뺄셈식의 뒤 두 수를 더하면 맨 앞의 큰 수가 되는 관계를 익혀 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv1_l9_expr_grid_count',
      lessonIds: ['1-1-u3-l9'],
      level: 1,
      family: 'f_l9_same_grid',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const isAdd = rng.bool();
        const target = isAdd ? rng.pick([7, 8, 9]) : rng.pick([2, 3, 4]);
        const hitCnt = rng.pick([2, 3, 4]);
        const hits = [];
        const misses = [];
        if (isAdd) {
          for (let a = 1; a < target; a++) hits.push(a + ' + ' + (target - a));
          for (let a = 1; a <= 7; a++) {
            for (let b = 1; b <= 9 - a; b++) {
              if (a + b !== target) misses.push(a + ' + ' + b);
            }
          }
        } else {
          for (let a = target + 1; a <= 9; a++) hits.push(a + ' − ' + (a - target));
          hits.push(target + ' − 0');
          for (let a = 2; a <= 9; a++) {
            for (let b = 0; b <= a; b++) {
              if (a - b !== target) misses.push(a + ' − ' + b);
            }
          }
        }
        const cells = rng.shuffle(rng.sample(hits, hitCnt).concat(rng.sample(misses, 6 - hitCnt)));
        return {
          fp: 'u11_3_l9_egc_' + (isAdd ? 'A' : 'S') + '_' + target + '_' + hitCnt,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l9',
          sourceTag: '익힘 원형 · 같은 값 식 격자판',
          prompt: '격자판에서 ' + (isAdd ? ('<b>합이 ' + target + '</b>인') : ('<b>차가 ' + target + '</b>인')) + ' 식은 모두 몇 개인가요?',
          visual: { type: 'expr-color-grid', title: (isAdd ? ('합이 ' + target) : ('차가 ' + target)) + '인 식 찾기', cols: 3, cells: cells },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(hitCnt),
          answerDisplay: hitCnt + '개',
          hints: [
            '6개의 식을 하나씩 계산하여 값이 ' + target + '인 칸에 표시해 보세요.',
            '값이 ' + target + '인 식은 모두 ' + hitCnt + '개예요.'
          ],
          explanation: '각 칸을 계산해 보면 ' + (isAdd ? '합' : '차') + ko.j((isAdd ? '합' : '차'), '이/가') + ' ' + target + '인 식은 모두 ' + hitCnt + '개입니다.',
          parentTip: '익힘 52~53쪽 원형입니다. 여러 식의 값을 차근차근 계산해 같은 값의 식을 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv2_l9_same_val_cross',
      lessonIds: ['1-1-u3-l9'],
      level: 2,
      family: 'f_l9_same_cross',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const target = rng.int(3, 7);
        const a = rng.int(1, target - 1);
        const b = target - a;
        const c = rng.int(target + 1, 9);
        const d = c - target;
        const askSub = rng.bool();
        const given = askSub ? (a + ' + ' + b) : (c + ' − ' + d);
        const correct = askSub ? (c + ' − ' + d) : (a + ' + ' + b);
        const wrongs = [];
        for (let k = 0; k < 25; k++) {
          if (askSub) {
            const p = rng.int(3, 9), q = rng.int(0, p);
            if (p - q !== target) {
              const s = p + ' − ' + q;
              if (wrongs.indexOf(s) === -1) wrongs.push(s);
            }
          } else {
            const x = rng.int(0, 7), y = rng.int(1, 9 - x);
            if (x + y !== target) {
              const s = x + ' + ' + y;
              if (wrongs.indexOf(s) === -1) wrongs.push(s);
            }
          }
        }
        return {
          fp: 'u11_3_l9_svc_' + (askSub ? 'S' : 'A') + '_' + target + '_' + a + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l9',
          sourceTag: '수학익힘 유형 · 같은 값 덧셈↔뺄셈',
          prompt: '<b>' + given + '</b>' + ko.j(askSub ? b : d, '과/와') + ' 계산 결과가 <b>같은</b> 식은 어느 것일까요?',
          visual: { type: 'formula-card', html: '<b>' + given + ' =</b> □' },
          inputType: 'choice',
          choices: uniqueChoices(rng, correct, wrongs),
          answer: correct,
          answerDisplay: correct + ' (= ' + target + ')',
          hints: [
            '먼저 ' + given + '의 값을 구하면 ' + target + '입니다.',
            '보기 중 계산 결과가 ' + target + '인 식은 ' + correct + '입니다.'
          ],
          explanation: given + ' = ' + target + '이고 ' + correct + ' = ' + target + '이므로 계산 결과가 같습니다.',
          parentTip: '덧셈식과 뺄셈식이라도 계산 결과가 같으면 크기가 같은 식임을 익혀 주세요.'
        };
      }
    },

    /* ======================== 10차시: 덧셈과 뺄셈 문제 해결 (Lv.1 2 + Lv.2 1) ======================== */
    {
      id: 'u11_3_lv1_l10_mixed_calc_drill',
      lessonIds: ['1-1-u3-l10'],
      level: 1,
      family: 'f_l10_mixed',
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
            fp: 'u11_3_l10_mc_A_' + a + '_' + b,
            lessonId: (ctx && ctx.lessonId) || '1-1-u3-l10',
            sourceTag: '교과서 확인 · 덧셈·뺄셈 혼합',
            prompt: '기호를 잘 보고 계산해 보세요.',
            visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' =</b> <span class="inline-blank"></span>' },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: ['덧셈 기호(+)이므로 두 수를 더해요.', a + ' + ' + b + ' = ' + ans + '입니다.'],
            explanation: a + ' + ' + b + ' = ' + ans + '입니다.',
            parentTip: '덧셈과 뺄셈이 섞인 단원 평가에서는 기호(+/−)부터 먼저 확인하는 습관이 중요해요.'
          };
        }
        const a = rng.int(1, 9);
        const b = rng.int(0, a);
        const ans = a - b;
        return {
          fp: 'u11_3_l10_mc_S_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l10',
          sourceTag: '교과서 확인 · 덧셈·뺄셈 혼합',
          prompt: '기호를 잘 보고 계산해 보세요.',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['뺄셈 기호(−)이므로 앞 수에서 뒤 수를 빼요.', a + ' − ' + b + ' = ' + ans + '입니다.'],
          explanation: a + ' − ' + b + ' = ' + ans + '입니다.',
          parentTip: '0이 포함된 식도 당황하지 않고 기호에 맞게 계산하도록 연습해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv1_l10_ladybug_math',
      lessonIds: ['1-1-u3-l10'],
      level: 1,
      family: 'f_l10_ladybug',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const isWings = rng.bool();
        if (isWings) {
          const left = rng.int(1, 5);
          const right = rng.int(1, 9 - left);
          const sum = left + right;
          return {
            fp: 'u11_3_l10_lb_W_' + left + '_' + right,
            lessonId: (ctx && ctx.lessonId) || '1-1-u3-l10',
            sourceTag: '교과서 만들기 · 무당벌레 덧셈',
            prompt: '무당벌레의 왼쪽 날개 점과 오른쪽 날개 점을 세어 <b>모두 몇 개</b>인지 구해 보세요.',
            visual: { type: 'ladybug-math', mode: 'wings', left: left, right: right, caption: '왼쪽과 오른쪽 날개의 점' },
            inputType: 'keypad',
            answerUnit: '개',
            answer: String(sum),
            answerDisplay: sum + '개 (' + left + ' + ' + right + ' = ' + sum + ')',
            hints: [
              '왼쪽 날개에 ' + left + '개, 오른쪽 날개에 ' + right + '개 있어요.',
              left + ' + ' + right + ' = ' + sum + '개예요.'
            ],
            explanation: '왼쪽 ' + left + '개와 오른쪽 ' + right + '개를 더하면 ' + left + ' + ' + right + ' = ' + sum + '개입니다.',
            parentTip: '교과서 86쪽 무당벌레 만들기 원형입니다. 양쪽 날개 점을 덧셈식으로 읽어 보게 해 주세요.'
          };
        }
        const total = rng.int(5, 9);
        const fly = rng.int(1, total - 1);
        const rem = total - fly;
        return {
          fp: 'u11_3_l10_lb_F_' + total + '_' + fly,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l10',
          sourceTag: '교과서 만들기 · 무당벌레 뺄셈',
          prompt: '무당벌레 <b>' + total + '마리</b> 중에서 / 표시된 <b>' + fly + '마리</b>가 날아갔습니다. 남은 무당벌레는 몇 마리일까요?',
          visual: { type: 'ladybug-math', mode: 'fly', total: total, crossed: fly, caption: '날아간 무당벌레에 / 표시' },
          inputType: 'keypad',
          answerUnit: '마리',
          answer: String(rem),
          answerDisplay: rem + '마리 (' + total + ' − ' + fly + ' = ' + rem + ')',
          hints: [
            '처음 ' + total + '마리에서 날아간 ' + fly + '마리를 빼요.',
            total + ' − ' + fly + ' = ' + rem + '마리예요.'
          ],
          explanation: total + ' − ' + fly + ' = ' + rem + '이므로 남은 무당벌레는 ' + rem + '마리입니다.',
          parentTip: '교과서 87쪽 원형입니다. / 표시로 날아간 수를 세어 뺄셈식과 연결해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_lv2_l10_mixed_word',
      lessonIds: ['1-1-u3-l10'],
      level: 2,
      family: 'f_l10_word',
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
            sourceTag: '수학익힘 유형 · 덧셈·뺄셈 문장제',
            prompt: an.place + ' ' + an.name + ' <b>' + a + '마리</b>가 있었는데 <b>' + b + '마리</b>가 더 ' + an.come + '. ' + ko.w(an.name, '은/는') + ' 모두 몇 마리일까요?',
            visual: { type: 'count-objects', rows: [{ kind: an.kind, count: a }, { kind: an.kind, count: b }], perRow: 5, size: 'sm' },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: ans + '마리',
            answerUnit: '마리',
            hints: ['더 왔으므로 덧셈식을 세워요: ' + a + ' + ' + b, a + ' + ' + b + ' = ' + ans + '마리예요.'],
            explanation: a + ' + ' + b + ' = ' + ans + '이므로 모두 ' + ans + '마리입니다.',
            parentTip: '문장을 읽고 늘어나면 덧셈, 줄어들면 뺄셈을 스스로 고르게 해 주세요.'
          };
        }
        const a = rng.int(4, 9);
        const b = rng.int(1, a - 1);
        const ans = a - b;
        return {
          fp: 'u11_3_l10_mw_S_' + an.kind + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l10',
          sourceTag: '수학익힘 유형 · 덧셈·뺄셈 문장제',
          prompt: pName(name, '이/가') + ' ' + an.name + ' <b>' + a + '마리</b>를 보고 있었는데 <b>' + b + '마리</b>가 ' + an.go + '. 남은 ' + ko.w(an.name, '은/는') + ' 몇 마리일까요?',
          visual: { type: 'count-objects', kind: an.kind, count: a, crossed: b, perRow: 5, size: 'sm' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '마리',
          answerUnit: '마리',
          hints: ['갔으므로 처음 수에서 빼야 해요: ' + a + ' − ' + b, a + ' − ' + b + ' = ' + ans + '마리예요.'],
          explanation: a + ' − ' + b + ' = ' + ans + '이므로 남은 ' + ko.w(an.name, '은/는') + ' ' + ans + '마리입니다.',
          parentTip: '상황에 맞게 덧셈식과 뺄셈식을 스스로 선택해 식을 쓰게 해 주세요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('1-1-u3', templates);
})(window);
