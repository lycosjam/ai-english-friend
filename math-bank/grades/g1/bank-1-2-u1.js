/* =========================================================
   grades/g1/bank-1-2-u1.js · 1학년 2학기 1단원 [100까지의 수] 문제은행
   - 2022 개정 동아출판 1-2 교과서(12~35쪽) & 수학익힘(5~20쪽) 100% 준수
   - 7개 전 차시 × 4단계(개념·유형·응용·심화) · 40종 파라미터 템플릿
   - 선행 금지: 100 초과의 수, 세 자리 수(100 제외), ×·÷ 기호 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  MathBank.curriculum.registerUnit({
    id: '1-2-u1',
    semester: '1-2',
    semesterLabel: '1학년 2학기',
    num: 1,
    title: '100까지의 수',
    shortTitle: '1. 100까지의 수',
    emoji: '💯',
    pages: '교과서 12~35쪽 · 익힘 5~20쪽',
    theme: { main: '#06B6D4', dark: '#0E7490', soft: '#ECFEFF', border: '#67E8F9', light: '#CFFAFE' },
    summary: '60부터 100까지의 수를 읽고 쓰며, 수 이야기·수의 순서·크기 비교·짝수와 홀수를 배워요.',
    forbidden: '100 초과의 수, 세 자리 수(100 제외) 금지',
    ready: true,
    phase: 1,
    unitConcept: {
      title: '100까지의 수 핵심 정리',
      points: [
        '10개씩 묶음이 6, 7, 8, 9개이면 <b>60(육십·예순), 70(칠십·일흔), 80(팔십·여든), 90(구십·아흔)</b>이고, 99보다 1만큼 더 큰 수는 <b>100(백)</b>이에요.',
        '두 자리 수의 크기 비교는 <b>10개씩 묶음(십의 자리)</b>부터 비교하고, 같으면 <b>낱개(일의 자리)</b>를 비교해요.',
        '둘씩 짝을 지어 남는 것이 없으면 <b>짝수</b>, 1개 남으면 <b>홀수</b>예요.'
      ],
      example: {
        q: '10개씩 묶음 7개와 낱개 4개인 수는 얼마이고 어떻게 읽을까요?',
        step: '10이 7개, 1이 4개이므로 74이고, 칠십사 또는 일흔넷이라고 읽어요.',
        a: '74 (칠십사 / 일흔넷)'
      }
    },
    lessons: [
      {
        id: '1-2-u1-l1',
        order: 1,
        title: '60, 70, 80, 90을 알아볼까요',
        pages: '교 16~19 · 익 6~7',
        summary: '10개씩 묶음 6, 7, 8, 9개를 60, 70, 80, 90으로 쓰고 두 가지 방법으로 읽어요.',
        concept: {
          bullets: [
            '10개씩 묶음 6개 → <b>60</b>(육십, 예순), 7개 → <b>70</b>(칠십, 일흔)',
            '10개씩 묶음 8개 → <b>80</b>(팔십, 여든), 9개 → <b>90</b>(구십, 아흔)'
          ],
          exampleQ: '10개씩 묶음이 8개이면 모두 몇 개일까요?',
          exampleSteps: ['10씩 8번 세면 10, 20, 30, 40, 50, 60, 70, 80이에요.'],
          exampleA: '80'
        }
      },
      {
        id: '1-2-u1-l2',
        order: 2,
        title: '99까지의 수를 알아볼까요',
        pages: '교 20~23 · 익 8~11',
        summary: '10개씩 묶음과 낱개로 99까지의 몇십몇을 쓰고 두 가지 방법으로 읽어요.',
        concept: {
          bullets: [
            '10개씩 묶음이 7개, 낱개가 5개이면 <b>75</b>라 쓰고 <b>칠십오</b> 또는 <b>일흔다섯</b>이라고 읽어요.',
            '앞자리 숫자는 <b>10개씩 묶음의 수</b>, 뒷자리 숫자는 <b>낱개의 수</b>를 나타내요.'
          ],
          exampleQ: '10이 6개, 1이 9개인 수는 얼마일까요?',
          exampleSteps: ['십의 자리에 6, 일의 자리에 9를 써요.'],
          exampleA: '69'
        }
      },
      {
        id: '1-2-u1-l3',
        order: 3,
        title: '수를 넣어 이야기를 해 볼까요',
        pages: '교 24~25 · 익 12~13',
        summary: '생활 속 물건의 수를 두 가지 읽기 방법으로 바르게 읽고 넣어 이야기해요.',
        concept: {
          bullets: [
            '58은 <b>오십팔</b> 또는 <b>쉰여덟</b>, 67은 <b>육십칠</b> 또는 <b>예순일곱</b>처럼 상황에 맞게 두 가지로 읽어요.',
            '‘꽃게가 쉰여덟 마리 있어요’, ‘당근이 예순일곱 개 있어요’처럼 수를 넣어 이야기할 수 있어요.'
          ],
          exampleQ: '“생선 가게에 꽃게가 쉰여덟 마리 있어요.”에서 꽃게는 숫자로 몇 마리인가요?',
          exampleSteps: ['쉰은 50, 여덟은 8이므로 58마리예요.'],
          exampleA: '58마리'
        }
      },
      {
        id: '1-2-u1-l4',
        order: 4,
        title: '수의 순서를 알아볼까요',
        pages: '교 26~27 · 익 14~15',
        summary: '51부터 100까지 수의 순서와 1만큼 더 큰 수·작은 수, 99 다음 수인 100을 알아요.',
        concept: {
          bullets: [
            '오른쪽으로 갈수록 <b>1만큼 더 큰 수</b>, 왼쪽으로 갈수록 <b>1만큼 더 작은 수</b>예요.',
            '99보다 1만큼 더 큰 수, 10개씩 묶음이 10개인 수는 <b>100(백)</b>이에요.'
          ],
          exampleQ: '65보다 1만큼 더 작은 수와 1만큼 더 큰 수는 각각 얼마일까요?',
          exampleSteps: ['65 바로 앞 수는 64, 바로 다음 수는 66이에요.'],
          exampleA: '64, 66'
        }
      },
      {
        id: '1-2-u1-l5',
        order: 5,
        title: '수의 크기를 비교해 볼까요',
        pages: '교 28~31 · 익 16~17',
        summary: '100까지의 두 수와 세 수의 크기를 비교하고 &gt;, &lt; 기호로 나타내요.',
        concept: {
          bullets: [
            '<b>10개씩 묶음(십의 자리)</b>이 큰 수가 더 커요. (예: 75 &gt; 67)',
            '십의 자리가 같으면 <b>낱개(일의 자리)</b>가 큰 수가 더 커요. (예: 59 &gt; 56)'
          ],
          exampleQ: '70과 52, 86과 95의 크기를 비교하면?',
          exampleSteps: ['70 > 52이고 86 < 95예요.'],
          exampleA: '70 > 52, 86 < 95'
        }
      },
      {
        id: '1-2-u1-l6',
        order: 6,
        title: '짝수와 홀수를 알아볼까요',
        pages: '교 32~33 · 익 18~19',
        summary: '둘씩 짝을 지어 남는 것이 없으면 짝수, 1개 남으면 홀수임을 알아요.',
        concept: {
          bullets: [
            '둘씩 짝을 지었을 때 <b>남는 것이 없으면 짝수</b>(2, 4, 6, 8, 10, 12…), <b>1개 남으면 홀수</b>(1, 3, 5, 7, 9, 11…)예요.',
            '홀수에 1이 더해지면 짝수가 되고, 짝수에 1이 더해지면 홀수가 돼요.'
          ],
          exampleQ: '5와 12는 각각 짝수일까요, 홀수일까요?',
          exampleSteps: ['5는 둘씩 짝 지으면 1개가 남아 홀수예요.', '12는 둘씩 짝 지으면 남는 것이 없어 짝수예요.'],
          exampleA: '5는 홀수, 12는 짝수'
        }
      },
      {
        id: '1-2-u1-l7',
        order: 7,
        title: '100까지의 수 문제를 해결해 볼까요',
        pages: '교 34~35 · 익 20',
        summary: '장보기 목록, 수 카드, 조건 수수께끼 등 100까지의 수 문제를 해결해요.',
        concept: {
          bullets: [
            '‘예순 개’처럼 말로 적힌 수를 숫자로 바꾼 뒤 크기를 비교해요.',
            '수 카드로 가장 작은 두 자리 수를 만들 때 <b>0은 십의 자리에 올 수 없어요</b>.'
          ],
          exampleQ: '송편 70개, 밤 55개, 곶감 예순 개 중 가장 많이 살 것은 무엇인가요?',
          exampleSteps: ['곶감 예순 개는 60개예요.', '70 > 60 > 55이므로 가장 많이 살 것은 송편이에요.'],
          exampleA: '송편'
        }
      }
    ]
  });

  const NAMES = ['지아', '수찬', '재이', '세미', '연우', '슬기', '민준', '서연', '하윤', '시율'];
  const ITEMS_CNT = [
    { name: '구슬', unit: '개' },
    { name: '사탕', unit: '개' },
    { name: '바둑돌', unit: '개' },
    { name: '색연필', unit: '자루' },
    { name: '강정', unit: '개' }
  ];
  const EVEN_ICONS = ['apple', 'strawberry', 'cookie', 'candy', 'star', 'ball', 'balloon', 'duck'];

  function uniqueChoices(rng, correct, candidates) {
    const set = [String(correct)];
    (candidates || []).forEach(function (c) {
      const s = String(c);
      if (s && set.indexOf(s) === -1 && set.length < 4) set.push(s);
    });
    return rng.shuffle(set);
  }

  const templates = [
    /* ================================================================
       1차시 (1-2-u1-l1): 60, 70, 80, 90을 알아볼까요
       ================================================================ */
    {
      id: 'u12_1_lv1_tens_count',
      lessonIds: ['1-2-u1-l1'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const tens = rng.int(6, 9);
        const item = rng.pick(ITEMS_CNT);
        const ans = tens * 10;
        return {
          fp: 'u12_1_tc_' + tens + '_' + item.name,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l1',
          sourceTag: '교과서 개념',
          prompt: item.name + '이 10' + item.unit + '씩 묶음으로 <b>' + tens + '개</b> 있습니다. 모두 몇 ' + item.unit + '일까요?',
          speechText: item.name + '이 10개씩 묶음으로 ' + tens + '개 있습니다. 모두 몇 개인가요?',
          visual: { type: 'tens-ones', tens: tens, ones: 0 },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + item.unit,
          answerUnit: item.unit,
          hints: [
            '10개씩 묶음이 ' + tens + '개 있을 때는 10씩 ' + tens + '번 뛰어 세어요.',
            '10이 ' + tens + '개이면 ' + ans + '이에요!'
          ],
          explanation: '10개씩 묶음이 ' + tens + '개이면 ' + ans + '(' + ko.readNumber(ans) + ')입니다.',
          parentTip: '익힘책 6쪽처럼 10개씩 묶음을 하나씩 짚으며 소리 내어 세게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_1_lv1_tens_read',
      lessonIds: ['1-2-u1-l1'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const tens = rng.int(6, 9);
        const n = tens * 10;
        const mode = rng.pick(['hanja', 'native', 'write']);
        const allTens = [60, 70, 80, 90];
        if (mode === 'hanja') {
          const correct = ko.readNumber(n);
          return {
            fp: 'u12_1_tr_h_' + n,
            lessonId: (ctx && ctx.lessonId) || '1-2-u1-l1',
            sourceTag: '교과서 개념',
            prompt: '수 <b>' + n + '</b>' + ko.j(n, '을/를') + ' 바르게 읽은 것을 고르세요.',
            speechText: '수 ' + n + '을 바르게 읽은 것을 골라 보세요.',
            visual: { type: 'formula-card', html: '<b>' + n + '</b>' },
            inputType: 'choice',
            choices: rng.shuffle(allTens.map(function (x) { return ko.readNumber(x); })),
            answer: correct,
            answerDisplay: correct,
            hints: ['10이 6개면 육십, 7개면 칠십, 8개면 팔십, 9개면 구십이에요.', n + '은 ' + correct + '이라고 읽어요!'],
            explanation: n + '은 10이 ' + tens + '개인 수이므로 ‘' + correct + '’이라고 읽습니다.',
            parentTip: '익힘책 7쪽 3번처럼 한자어 읽기와 고유어 읽기를 함께 익혀 주세요.'
          };
        } else if (mode === 'native') {
          const correct = ko.native(n);
          return {
            fp: 'u12_1_tr_n_' + n,
            lessonId: (ctx && ctx.lessonId) || '1-2-u1-l1',
            sourceTag: '교과서 개념',
            prompt: '수 <b>' + n + '</b>' + ko.j(n, '을/를') + ' 우리말로 바르게 읽은 것을 고르세요.',
            speechText: '수 ' + n + '을 우리말로 바르게 읽은 것을 골라 보세요.',
            visual: { type: 'formula-card', html: '<b>' + n + '</b>' },
            inputType: 'choice',
            choices: rng.shuffle(allTens.map(function (x) { return ko.native(x); })),
            answer: correct,
            answerDisplay: correct,
            hints: ['60은 예순, 70은 일흔, 80은 여든, 90은 아흔이라고 읽어요.', n + '은 ' + correct + '이에요!'],
            explanation: n + '은 ‘' + ko.readNumber(n) + '’ 또는 ‘' + correct + '’이라고 읽습니다.',
            parentTip: '예순·일흔·여든·아흔을 숫자와 연결하는 연습입니다.'
          };
        } else {
          const word = rng.bool() ? ko.readNumber(n) : ko.native(n);
          return {
            fp: 'u12_1_tr_w_' + n + '_' + word,
            lessonId: (ctx && ctx.lessonId) || '1-2-u1-l1',
            sourceTag: '교과서 개념',
            prompt: '‘<b>' + word + '</b>’' + ko.j(word, '을/를') + ' 숫자로 바르게 쓴 것을 고르세요.',
            speechText: word + '을 숫자로 바르게 쓴 것을 골라 보세요.',
            visual: { type: 'formula-card', html: '<b>' + word + '</b>' },
            inputType: 'choice',
            choices: rng.shuffle(allTens.map(String)),
            answer: String(n),
            answerDisplay: String(n),
            hints: ['10개씩 묶음이 ' + tens + '개인 수예요.', '숫자로 쓰면 ' + n + '이에요!'],
            explanation: '‘' + word + '’은 10이 ' + tens + '개인 수이므로 ' + n + '입니다.',
            parentTip: '읽은 말을 듣고 바로 숫자로 쓰는 연습을 반복해 주세요.'
          };
        }
      }
    },
    {
      id: 'u12_1_lv2_tens_bundles',
      lessonIds: ['1-2-u1-l1'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const tens = rng.int(6, 9);
        const n = tens * 10;
        const item = rng.pick(['사탕', '구슬', '딸기', '강정', '도토리']);
        return {
          fp: 'u12_1_tb_' + tens + '_' + item,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l1',
          sourceTag: '수학익힘 유형',
          prompt: item + '이 <b>' + n + '개</b> 있습니다. 10개씩 묶으면 모두 몇 묶음이 될까요?',
          speechText: item + '이 ' + n + '개 있습니다. 10개씩 묶으면 모두 몇 묶음이 될까요?',
          visual: { type: 'formula-card', html: '<b>' + n + '개 = 10개씩</b> <span class="inline-blank sm"></span> <b>묶음</b>' },
          inputType: 'keypad',
          answer: String(tens),
          answerDisplay: tens + '묶음',
          answerUnit: '묶음',
          hints: ['10개씩 1묶음, 20개면 2묶음이에요.', '십의 자리 숫자를 보면 ' + tens + '묶음이에요!'],
          explanation: n + '은 10이 ' + tens + '개인 수이므로 10개씩 묶으면 ' + tens + '묶음이 됩니다.',
          parentTip: '십의 자리 숫자가 곧 10개씩 묶음의 수라는 점을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u12_1_lv2_draw_more_tens',
      lessonIds: ['1-2-u1-l1'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        // 익힘책 7쪽 4번: 70이 되도록 10묶음을 몇 개 더 그려야 할까요?
        const targetTens = rng.int(6, 9);
        const curTens = rng.int(2, targetTens - 2);
        const need = targetTens - curTens;
        return {
          fp: 'u12_1_dmt_' + targetTens + '_' + curTens,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l1',
          sourceTag: '수학익힘 유형',
          prompt: '<b>' + (targetTens * 10) + '</b>이 되려면 10개씩 묶음을 몇 개 더 그려야 할까요?',
          speechText: '지금 10개씩 묶음이 ' + curTens + '개 있습니다. ' + (targetTens * 10) + '이 되려면 10개씩 묶음을 몇 개 더 그려야 할까요?',
          visual: { type: 'tens-ones', tens: curTens, ones: 0 },
          inputType: 'keypad',
          answer: String(need),
          answerDisplay: need + '개',
          answerUnit: '개',
          hints: [
            (targetTens * 10) + '은 10개씩 묶음이 ' + targetTens + '개 있어야 해요.',
            '지금 ' + curTens + '개가 있으니 ' + need + '개 더 필요해요!'
          ],
          explanation: '10개씩 묶음 ' + targetTens + '개에서 ' + curTens + '개를 빼면 ' + need + '개가 더 필요합니다.',
          parentTip: '익힘책 7쪽 4번(70이 되도록 더 그리기) 추론 문제입니다.'
        };
      }
    },
    {
      id: 'u12_1_lv3_tens_story',
      lessonIds: ['1-2-u1-l1'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const names = rng.sample(NAMES, 2);
        const a = rng.int(4, 7);
        const b = rng.int(1, 9 - a);
        const totalTens = a + b;
        const ans = totalTens * 10;
        return {
          fp: 'u12_1_st_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l1',
          sourceTag: '응용',
          prompt: ko.w(names[0], '은/는') + ' 구슬을 10개씩 <b>' + a + '묶음</b>, ' + ko.w(names[1], '은/는') + ' 10개씩 <b>' + b + '묶음</b> 가지고 있습니다. 두 사람이 가진 구슬은 모두 몇 개일까요?',
          speechText: names[0] + '는 구슬을 10개씩 ' + a + '묶음, ' + names[1] + '는 10개씩 ' + b + '묶음 가지고 있습니다. 모두 몇 개인가요?',
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [a + '묶음과 ' + b + '묶음을 합하면 ' + totalTens + '묶음이에요.', '10개씩 ' + totalTens + '묶음은 ' + ans + '개예요!'],
          explanation: '10개씩 묶음이 모두 ' + totalTens + '묶음이므로 구슬은 모두 ' + ans + '개입니다.',
          parentTip: '10개씩 묶음의 개수를 먼저 합친 뒤 몇십으로 읽게 해 주세요.'
        };
      }
    },

    /* ================================================================
       2차시 (1-2-u1-l2): 99까지의 수를 알아볼까요
       ================================================================ */
    {
      id: 'u12_2_lv1_tens_ones_read',
      lessonIds: ['1-2-u1-l2'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const tens = rng.int(5, 9);
        const ones = rng.int(1, 9);
        const ans = tens * 10 + ones;
        return {
          fp: 'u12_2_tor_' + tens + '_' + ones,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l2',
          sourceTag: '교과서 개념',
          prompt: '10개씩 묶음과 낱개 모형을 세어 얼마인지 써 보세요.',
          speechText: '10개씩 묶음이 ' + tens + '개, 낱개가 ' + ones + '개입니다. 얼마인가요?',
          visual: { type: 'tens-ones', tens: tens, ones: ones },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['10개씩 묶음이 ' + tens + '개(' + (tens * 10) + '), 낱개가 ' + ones + '개예요.', '모두 ' + ans + '이에요!'],
          explanation: '10이 ' + tens + '개, 1이 ' + ones + '개이므로 ' + ans + '(' + ko.readNumber(ans) + ')입니다.',
          parentTip: '익힘책 8쪽처럼 묶음은 십의 자리, 낱개는 일의 자리에 써서 두 자리 수를 만들게 하세요.'
        };
      }
    },
    {
      id: 'u12_2_lv1_read_write_choice',
      lessonIds: ['1-2-u1-l2'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const tens = rng.int(6, 9);
        const ones = rng.int(1, 9);
        const n = tens * 10 + ones;
        const swap = ones * 10 + tens;
        const useNative = rng.bool();
        const correct = useNative ? ko.native(n) : ko.readNumber(n);
        const fn = useNative ? ko.native : ko.readNumber;
        const cands = [
          fn(swap !== n ? swap : tens * 10 + ((ones % 9) + 1)),
          fn((tens === 9 ? 8 : tens + 1) * 10 + ones),
          fn((tens === 6 ? 7 : tens - 1) * 10 + ones)
        ];
        return {
          fp: 'u12_2_rw_r_' + n + '_' + (useNative ? 'n' : 'h'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l2',
          sourceTag: '교과서 개념',
          prompt: '수 <b>' + n + '</b>' + ko.j(n, '을/를') + ' 바르게 읽은 것을 고르세요.',
          speechText: '수 ' + n + '을 바르게 읽은 것을 골라 보세요.',
          visual: { type: 'formula-card', html: '<b>' + n + '</b>' },
          inputType: 'choice',
          choices: uniqueChoices(rng, correct, cands),
          answer: correct,
          answerDisplay: correct,
          hints: [n + '은 10이 ' + tens + '개, 1이 ' + ones + '개인 수예요.', '정답은 ‘' + correct + '’이에요!'],
          explanation: n + '은 ‘' + ko.readNumber(n) + '’ 또는 ‘' + ko.native(n) + '’이라고 읽습니다.',
          parentTip: '익힘책 9쪽 2번처럼 두 가지 수 읽기 방법을 연결해 연습해 주세요.'
        };
      }
    },
    {
      id: 'u12_2_lv2_place_value',
      lessonIds: ['1-2-u1-l2'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const tens = rng.int(6, 9);
        let ones = rng.int(1, 9);
        if (tens === ones) ones = (ones % 9) + 1;
        const n = tens * 10 + ones;
        const mode = rng.pick(['compose', 'askTens', 'askOnes']);
        if (mode === 'compose') {
          return {
            fp: 'u12_2_pv_c_' + n,
            lessonId: (ctx && ctx.lessonId) || '1-2-u1-l2',
            sourceTag: '수학익힘 유형',
            prompt: '10개씩 묶음이 <b>' + tens + '개</b>, 낱개가 <b>' + ones + '개</b>인 수는 얼마일까요?',
            speechText: '10개씩 묶음이 ' + tens + '개, 낱개가 ' + ones + '개인 수는 얼마인가요?',
            visual: { type: 'formula-card', html: '10이 <b>' + tens + '개</b>, 1이 <b>' + ones + '개</b> ➜ <span class="inline-blank"></span>' },
            inputType: 'keypad',
            answer: String(n),
            answerDisplay: String(n),
            hints: ['10이 ' + tens + '개면 ' + (tens * 10) + ', 여기에 낱개 ' + ones + '을 모아요.', '정답은 ' + n + '이에요!'],
            explanation: '10이 ' + tens + '개, 1이 ' + ones + '개인 수는 ' + n + '입니다.',
            parentTip: '‘10이 A개, 1이 B개’는 두 자리 수 AB와 같음을 이해시켜 주세요.'
          };
        } else if (mode === 'askTens') {
          return {
            fp: 'u12_2_pv_t_' + n,
            lessonId: (ctx && ctx.lessonId) || '1-2-u1-l2',
            sourceTag: '수학익힘 유형',
            prompt: '수 <b>' + n + '</b>에서 10개씩 묶음은 몇 개일까요?',
            speechText: '수 ' + n + '에서 10개씩 묶음은 몇 개인가요?',
            visual: { type: 'formula-card', html: '<b>' + n + '</b>' },
            inputType: 'keypad',
            answer: String(tens),
            answerDisplay: tens + '개',
            answerUnit: '개',
            hints: ['10개씩 묶음의 수는 앞자리(십의 자리) 숫자예요.', '10개씩 묶음은 ' + tens + '개예요!'],
            explanation: n + '은 10이 ' + tens + '개, 1이 ' + ones + '개인 수이므로 10개씩 묶음은 ' + tens + '개입니다.',
            parentTip: '십의 자리 숫자가 10개씩 묶음의 수임을 짚어 주세요.'
          };
        } else {
          return {
            fp: 'u12_2_pv_o_' + n,
            lessonId: (ctx && ctx.lessonId) || '1-2-u1-l2',
            sourceTag: '수학익힘 유형',
            prompt: '수 <b>' + n + '</b>에서 낱개는 몇 개일까요?',
            speechText: '수 ' + n + '에서 낱개는 몇 개인가요?',
            visual: { type: 'formula-card', html: '<b>' + n + '</b>' },
            inputType: 'keypad',
            answer: String(ones),
            answerDisplay: ones + '개',
            answerUnit: '개',
            hints: ['낱개의 수는 뒷자리(일의 자리) 숫자예요.', '낱개는 ' + ones + '개예요!'],
            explanation: n + '은 10이 ' + tens + '개, 1이 ' + ones + '개인 수이므로 낱개는 ' + ones + '개입니다.',
            parentTip: '두 자리 수의 각 자리가 무엇을 뜻하는지 말로 설명하게 해 보세요.'
          };
        }
      }
    },
    {
      id: 'u12_2_lv2_tens_ones_story',
      lessonIds: ['1-2-u1-l2'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const tens = rng.int(5, 9);
        const ones = rng.int(1, 9);
        const ans = tens * 10 + ones;
        const item = rng.pick(['강정', '사탕', '사과', '귤', '구슬']);
        return {
          fp: 'u12_2_tos_' + tens + '_' + ones + '_' + item,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l2',
          sourceTag: '수학익힘 유형',
          prompt: ko.w(name, '이/가') + ' ' + item + '을 10개씩 <b>' + tens + '봉지</b>에 담았더니 <b>' + ones + '개</b>가 남았습니다. ' + item + '은 모두 몇 개일까요?',
          speechText: name + '가 ' + item + '을 10개씩 ' + tens + '봉지에 담았더니 ' + ones + '개가 남았습니다. 모두 몇 개인가요?',
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: ['10개씩 ' + tens + '봉지는 ' + (tens * 10) + '개예요.', '남은 낱개 ' + ones + '개를 모으면 ' + ans + '개예요!'],
          explanation: '10개씩 ' + tens + '봉지와 낱개 ' + ones + '개이므로 모두 ' + ans + '개입니다.',
          parentTip: '익힘책 10쪽 강정 10개씩 묶어 세기 유형입니다.'
        };
      }
    },
    {
      id: 'u12_2_lv3_regroup_ones',
      lessonIds: ['1-2-u1-l2'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const tens = rng.int(5, 8);
        const ones = rng.int(11, 18);
        const ans = tens * 10 + ones;
        return {
          fp: 'u12_2_rg_' + tens + '_' + ones,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l2',
          sourceTag: '응용',
          prompt: '10개씩 묶음이 <b>' + tens + '개</b>, 낱개가 <b>' + ones + '개</b> 있습니다. 모두 몇 개일까요?',
          speechText: '10개씩 묶음이 ' + tens + '개, 낱개가 ' + ones + '개 있습니다. 모두 몇 개인가요?',
          visual: { type: 'tens-ones', tens: tens, ones: ones },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '낱개 ' + ones + '개 중 10개를 모으면 10개씩 묶음 1개가 돼요.',
            '묶음 ' + (tens + 1) + '개, 낱개 ' + (ones - 10) + '개이므로 ' + ans + '이에요!'
          ],
          explanation: '낱개 10개를 10개씩 묶음 1개로 바꾸면 10이 ' + (tens + 1) + '개, 1이 ' + (ones - 10) + '개이므로 ' + ans + '입니다.',
          parentTip: '낱개가 10개 이상일 때는 10개를 먼저 묶어서 묶음 수를 1 늘리는 연습을 해 보세요.'
        };
      }
    },

    /* ================================================================
       3차시 (1-2-u1-l3): 수를 넣어 이야기를 해 볼까요 (익힘 12~13쪽)
       ================================================================ */
    {
      id: 'u12_1_l3_lv1_story_word_to_num',
      lessonIds: ['1-2-u1-l3'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const stories = [
          { place: '생선 가게', obj: '꽃게', unit: '마리', n: 58 },
          { place: '채소 가게', obj: '당근', unit: '개', n: 67 },
          { place: '과일 가게', obj: '사과', unit: '개', n: 74 },
          { place: '빵집', obj: '쿠키', unit: '개', n: 89 },
          { place: '문구점', obj: '연필', unit: '자루', n: 53 },
          { place: '시장', obj: '귤', unit: '개', n: 95 },
          { place: '도서관', obj: '동화책', unit: '권', n: 72 }
        ];
        const st = rng.pick(stories);
        const word = rng.bool() ? ko.native(st.n) : ko.readNumber(st.n);
        return {
          fp: 'u12_1_l3_w2n_' + st.n + '_' + word,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l3',
          sourceTag: '교과서 개념',
          prompt: '이야기를 읽고 ' + st.obj + '가 몇 ' + st.unit + '인지 숫자로 써 보세요.<br/>“' + st.place + '에는 ' + st.obj + '가 <b>' + word + '</b> ' + st.unit + ' 있어요.”',
          speechText: st.place + '에는 ' + st.obj + '가 ' + word + ' ' + st.unit + ' 있어요. 숫자로 얼마인가요?',
          visual: { type: 'formula-card', html: st.place + ' ' + st.obj + ': <b>' + word + '</b> ' + st.unit },
          inputType: 'keypad',
          answer: String(st.n),
          answerDisplay: st.n + st.unit,
          answerUnit: st.unit,
          hints: [
            '‘' + word + '’에서 10개씩 묶음과 낱개를 떠올려 보세요.',
            '10이 ' + Math.floor(st.n / 10) + '개, 1이 ' + (st.n % 10) + '개이므로 ' + st.n + '이에요!'
          ],
          explanation: '‘' + word + '’은 숫자로 ' + st.n + '입니다.',
          parentTip: '익힘책 13쪽 2번(생선 가게에 꽃게가 쉰여덟 마리 있어요) 생활 속 수 이야기 활동입니다.'
        };
      }
    },
    {
      id: 'u12_1_l3_lv1_read_path_choice',
      lessonIds: ['1-2-u1-l3'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        // 익힘책 12쪽 1번(58→쉰여덟, 74→칠십사, 67→예순일곱, 89→여든아홉, 53→오십삼, 95→아흔다섯, 72→일흔둘)
        const pool = [58, 74, 67, 89, 53, 95, 72, 64, 83, 96];
        const n = rng.pick(pool);
        const t = Math.floor(n / 10), o = n % 10;
        const swap = o * 10 + t;
        const ok = rng.bool() ? ko.native(n) : ko.readNumber(n);
        const w1 = ko.native(swap !== n ? swap : n + 1);
        const w2 = ko.readNumber((t === 9 ? 8 : t + 1) * 10 + o);
        const w3 = ko.native(t * 10 + (o === 9 ? 8 : o + 1));
        return {
          fp: 'u12_1_l3_rp_' + n + '_' + ok,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l3',
          sourceTag: '교과서 개념',
          prompt: '수 <b>' + n + '</b>을 바르게 읽은 길을 따라가려고 합니다. 어느 길로 가야 할까요?',
          speechText: '수 ' + n + '을 바르게 읽은 길을 골라 보세요.',
          visual: { type: 'formula-card', html: '<b>' + n + '</b> ➜ 바르게 읽은 길 찾기' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ok, [w1, w2, w3]),
          answer: ok,
          answerDisplay: ok,
          hints: [
            n + '은 ‘' + ko.readNumber(n) + '’ 또는 ‘' + ko.native(n) + '’이라고 읽어요.',
            '보기 중 바르게 읽은 것은 ‘' + ok + '’이에요!'
          ],
          explanation: n + '은 ‘' + ko.readNumber(n) + '’ 또는 ‘' + ko.native(n) + '’이라고 읽습니다.',
          parentTip: '익힘책 12~13쪽(수를 바르게 읽은 길 따라가기) 미로 놀이 유형입니다.'
        };
      }
    },
    {
      id: 'u12_1_l3_lv2_two_reads_match',
      lessonIds: ['1-2-u1-l3'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const t = rng.int(5, 9);
        let o = rng.int(1, 9);
        if (o === t) o = (o % 9) + 1;
        const n = t * 10 + o;
        const ok = ko.readNumber(n) + ', ' + ko.native(n);
        const w1 = ko.readNumber(n) + ', ' + ko.native(o * 10 + t);
        const w2 = ko.readNumber((t === 9 ? 8 : t + 1) * 10 + o) + ', ' + ko.native(n);
        const w3 = ko.readNumber(n) + ', ' + ko.native(t * 10 + (o === 9 ? 8 : o + 1));
        return {
          fp: 'u12_1_l3_2r_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l3',
          sourceTag: '수학익힘 유형',
          prompt: '수 <b>' + n + '</b>의 두 가지 읽기 방법이 <b>모두 바르게</b> 짝지어진 것을 고르세요.',
          speechText: '수 ' + n + '의 두 가지 읽기 방법이 모두 바른 것을 고르세요.',
          visual: { type: 'formula-card', html: '<b>' + n + '</b>' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ok, [w1, w2, w3]),
          answer: ok,
          answerDisplay: ok,
          hints: [
            n + '을 한자어로 읽으면 ‘' + ko.readNumber(n) + '’이에요.',
            '우리말로 읽으면 ‘' + ko.native(n) + '’이에요.'
          ],
          explanation: n + '은 ‘' + ok + '’ 두 가지로 읽습니다.',
          parentTip: '한자어 읽기와 고유어 읽기를 동시에 정확히 연결할 수 있는지 점검해 주세요.'
        };
      }
    },
    {
      id: 'u12_1_l3_lv2_wrong_read_story',
      lessonIds: ['1-2-u1-l3'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const names = rng.sample(NAMES, 3);
        const cases = [
          { n: 58, good: '쉰여덟', bad: '여든다섯' },
          { n: 67, good: '예순일곱', bad: '일흔여섯' },
          { n: 74, good: '일흔넷', bad: '예순넷' },
          { n: 89, good: '여든아홉', bad: '아흔여덟' },
          { n: 95, good: '아흔다섯', bad: '쉰아홉' }
        ];
        const picked = rng.sample(cases, 3);
        const rows = rng.shuffle([
          { name: names[0], text: picked[0].n + '은 ‘' + picked[0].good + '’이야.', wrong: false },
          { name: names[1], text: picked[1].n + '은 ‘' + picked[1].good + '’이야.', wrong: false },
          { name: names[2], text: picked[2].n + '은 ‘' + picked[2].bad + '’이야.', wrong: true }
        ]);
        const ans = rows.find(function (r) { return r.wrong; }).name;
        const html = rows.map(function (r) { return '<div><b>' + r.name + '</b>: “' + r.text + '”</div>'; }).join('');
        return {
          fp: 'u12_1_l3_wrs_' + picked[2].n + '_' + ans,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l3',
          sourceTag: '수학익힘 유형',
          prompt: '수를 잘못 읽어 이야기한 친구는 누구인가요?',
          speechText: '수를 잘못 읽은 친구를 찾아보세요.',
          visual: { type: 'formula-card', html: html },
          inputType: 'choice',
          choices: rows.map(function (r) { return r.name; }),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '세 친구가 읽은 수의 십의 자리와 일의 자리를 확인해 보세요.',
            picked[2].n + '은 ‘' + picked[2].good + '’이라고 읽어야 해요.',
            '잘못 읽은 친구는 ' + ans + '이에요!'
          ],
          explanation: picked[2].n + '은 ‘' + picked[2].bad + '’이 아니라 ‘' + picked[2].good + '’이므로 ' + ans + '가 틀렸습니다.',
          parentTip: '58(쉰여덟)과 85(여든다섯)처럼 십의 자리와 일의 자리가 뒤바뀐 읽기를 구별하는 연습입니다.'
        };
      }
    },
    {
      id: 'u12_1_l3_lv3_story_compare_read',
      lessonIds: ['1-2-u1-l3', '1-2-u1-l5'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const names = rng.sample(NAMES, 2);
        const a = rng.pick([58, 64, 72, 85, 93]);
        const b = rng.pick([59, 67, 76, 82, 91]);
        const askMore = rng.bool();
        const ans = askMore ? (a > b ? names[0] : names[1]) : (a < b ? names[0] : names[1]);
        return {
          fp: 'u12_1_l3_scr_' + a + '_' + b + '_' + (askMore ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l3',
          sourceTag: '응용',
          prompt: ko.w(names[0], '은/는') + ' 도토리를 <b>' + ko.native(a) + ' 개</b>, ' + ko.w(names[1], '은/는') + ' <b>' + ko.readNumber(b) + ' 개</b> 모았습니다. 누가 더 ' + (askMore ? '많이' : '적게') + ' 모았을까요?',
          speechText: names[0] + '는 ' + ko.native(a) + ' 개, ' + names[1] + '는 ' + ko.readNumber(b) + ' 개 모았습니다. 누가 더 ' + (askMore ? '많이' : '적게') + ' 모았나요?',
          inputType: 'choice',
          choices: rng.shuffle([names[0], names[1]]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            names[0] + '는 ' + a + '개, ' + names[1] + '는 ' + b + '개예요.',
            a + '과 ' + b + '을 비교하면 ' + ans + '이에요!'
          ],
          explanation: names[0] + '는 ' + a + '개, ' + names[1] + '는 ' + b + '개이므로 더 ' + (askMore ? '많이' : '적게') + ' 모은 사람은 ' + ans + '입니다.',
          parentTip: '고유어와 한자어로 적힌 수를 먼저 숫자로 바꾼 뒤 비교하게 해 주세요.'
        };
      }
    },

    /* ================================================================
       4차시 (1-2-u1-l4): 수의 순서를 알아볼까요 (51~100 순서 및 100 포함)
       ================================================================ */
    {
      id: 'u12_3_lv1_one_more_less',
      lessonIds: ['1-2-u1-l4'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const mid = rng.int(55, 99);
        const pos = rng.int(0, 2);
        const seq = [mid - 1, mid, mid + 1];
        const ans = seq[pos];
        const cells = seq.map(function (v, i) { return i === pos ? null : v; });
        return {
          fp: 'u12_3_oml_' + mid + '_' + pos,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l4',
          sourceTag: '교과서 개념',
          prompt: '수의 순서를 보고 빈칸에 알맞은 수를 써 보세요.',
          speechText: '수의 순서를 보고 빈칸에 알맞은 수를 써 보세요.',
          visual: { type: 'number-strip', cells: cells },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '오른쪽으로 갈수록 1씩 커지는 수의 순서예요.',
            pos === 0 ? (mid + '보다 1만큼 더 작은 수예요.') : (seq[pos - 1] + '보다 1만큼 더 큰 수예요.'),
            '빈칸에 알맞은 수는 ' + ans + '이에요!'
          ],
          explanation: '1씩 커지는 수의 순서이므로 빈칸에는 ' + ans + '이 들어갑니다.',
          parentTip: '익힘책 14쪽 1번(65의 1만큼 더 작은 수·큰 수)과 99→100 순서 연습입니다.'
        };
      }
    },
    {
      id: 'u12_4_lv1_hundred_chart',
      lessonIds: ['1-2-u1-l4'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const startRow = rng.pick([51, 61, 71]);
        const endRow = startRow + 29;
        const target = rng.int(startRow + 1, endRow);
        return {
          fp: 'u12_4_hc_' + startRow + '_' + target,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l4',
          sourceTag: '교과서 개념',
          prompt: '수 배열표에서 <b>색칠된 빈칸</b>에 알맞은 수는 얼마일까요?',
          speechText: '수 배열표에서 색칠된 빈칸에 알맞은 수를 써 보세요.',
          visual: { type: 'hundred-chart', from: startRow, to: endRow, blanks: [target], highlight: [target] },
          inputType: 'keypad',
          answer: String(target),
          answerDisplay: String(target),
          hints: [
            target === 100 ? '99보다 1만큼 더 큰 수, 90보다 10만큼 더 큰 수예요.' : (target - 1) + ' 다음 수예요.',
            '빈칸에 알맞은 수는 ' + target + '이에요!'
          ],
          explanation: '수 배열표에서 빈칸의 위치에 알맞은 수는 ' + target + '입니다.',
          parentTip: '99 다음이 100이라는 점을 수 배열표의 맨 끝 칸으로 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_4_lv1_make_100_tens',
      lessonIds: ['1-2-u1-l4'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const tens = rng.int(6, 9);
        const ans = 10 - tens;
        return {
          fp: 'u12_4_m100t_' + tens,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l4',
          sourceTag: '교과서 개념',
          prompt: '10개씩 묶음이 <b>' + tens + '개</b> 있습니다. <b>100</b>이 되려면 10개씩 묶음이 몇 개 더 필요할까요?',
          speechText: '10개씩 묶음이 ' + tens + '개 있습니다. 100이 되려면 10개씩 묶음이 몇 개 더 필요한가요?',
          visual: { type: 'tens-ones', tens: tens, ones: 0 },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: ['100은 10개씩 묶음이 모두 10개인 수예요.', ans + '개 더 필요해요!'],
          explanation: '10개씩 묶음이 10개이면 100이므로 ' + tens + '개에서 ' + ans + '개가 더 필요합니다.',
          parentTip: '100을 "10개씩 10묶음"으로 이해하면 앞으로 나올 세 자리 수 개념도 쉬워집니다.'
        };
      }
    },
    {
      id: 'u12_3_lv2_market_order',
      lessonIds: ['1-2-u1-l4'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        // 익힘책 15쪽 4번: 시장 가게 번호 순서(거꾸로/차례로)
        const reverse = rng.bool();
        const start = reverse ? rng.int(60, 85) : rng.int(51, 95);
        const step = reverse ? -1 : 1;
        const seq = [start, start + step, start + 2 * step, start + 3 * step, start + 4 * step];
        const blankIdx = rng.int(1, 3);
        const ans = seq[blankIdx];
        const cells = seq.map(function (v, i) { return i === blankIdx ? null : v; });
        return {
          fp: 'u12_3_mo_' + start + '_' + step + '_' + blankIdx,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l4',
          sourceTag: '수학익힘 유형',
          prompt: '시장 안내도에 가게들이 번호 순서대로 놓여 있습니다. 빈칸에 알맞은 가게 번호는 얼마일까요?',
          speechText: '가게들이 번호 순서대로 놓여 있습니다. 빈칸에 알맞은 가게 번호는 얼마인가요?',
          visual: { type: 'number-strip', cells: cells },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '번',
          answerUnit: '번',
          hints: [
            reverse ? '오른쪽으로 갈수록 번호가 1씩 작아지고 있어요.' : '오른쪽으로 갈수록 번호가 1씩 커지고 있어요.',
            '빈칸에 알맞은 번호는 ' + ans + '번이에요!'
          ],
          explanation: '번호 순서대로 쓰면 ' + seq.join(', ') + '이므로 빈칸은 ' + ans + '번입니다.',
          parentTip: '익힘책 15쪽 4번 시장 안내도(75, 74, 73… 거꾸로 번호) 추론 문제입니다.'
        };
      }
    },
    {
      id: 'u12_4_lv2_make_100_ones',
      lessonIds: ['1-2-u1-l4'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const ones = rng.int(1, 9);
        const cur = 90 + ones;
        const ans = 10 - ones;
        return {
          fp: 'u12_4_m100o_' + ones,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l4',
          sourceTag: '수학익힘 유형',
          prompt: '모형이 모두 <b>' + cur + '개</b> 있습니다. <b>100</b>이 되려면 낱개 모형이 몇 개 더 필요할까요?',
          speechText: '모형이 ' + cur + '개 있습니다. 100이 되려면 낱개 모형이 몇 개 더 필요한가요?',
          visual: { type: 'tens-ones', tens: 9, ones: ones },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: ['낱개가 10개가 되면 100이 돼요.', ones + '개에 ' + ans + '개를 더하면 10개가 되므로 ' + ans + '개예요!'],
          explanation: cur + '에서 100까지 세어 보면 ' + ans + '개 더 필요합니다.',
          parentTip: '90대 수에서 100까지 몇 개 남았는지 10의 짝꿍으로 바로 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_3_lv3_skip_count_steps',
      lessonIds: ['1-2-u1-l4'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const step = rng.pick([2, 5, 10]);
        const times = step === 10 ? rng.int(2, 4) : rng.int(3, 5);
        const maxStart = 100 - step * times;
        const start = rng.int(50, maxStart);
        const ans = start + step * times;
        const seq = [];
        const ticks = [{ label: String(start), highlight: true }];
        const jumps = [];
        for (let i = 1; i <= times; i++) {
          seq.push(start + step * i);
          ticks.push(i === times ? { blank: true, placeholder: '★' } : { label: '' });
          jumps.push({ fromIdx: i - 1, toIdx: i, label: '+' + step });
        }
        return {
          fp: 'u12_3_scs_' + start + '_' + step + '_' + times,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l4',
          sourceTag: '응용',
          prompt: '<b>' + start + '</b>부터 <b>' + step + '씩 ' + times + '번</b> 뛰어 센 수(<b>★</b>)는 얼마일까요?',
          speechText: start + '부터 ' + step + '씩 ' + times + '번 뛰어 센 수는 얼마인가요?',
          visual: { type: 'number-line', ticks: ticks, jumps: jumps, fullWidth: true },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['1번 뛰면 ' + seq[0] + ', 2번 뛰면 ' + seq[1] + '이에요.', times + '번 뛰어 센 수는 ' + ans + '이에요!'],
          explanation: start + '부터 ' + step + '씩 ' + times + '번 뛰어 세면 ' + seq.join(' → ') + '이므로 ' + ans + '입니다.',
          parentTip: '손가락을 하나씩 펴며 ' + times + '번 세어 보게 해 주세요.'
        };
      }
    },

    /* ================================================================
       5차시 (1-2-u1-l5): 수의 크기를 비교해 볼까요
       ================================================================ */
    {
      id: 'u12_5_lv1_compare_sign',
      lessonIds: ['1-2-u1-l5'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        let a = rng.int(51, 100);
        let b = rng.int(51, 100);
        while (a === b) b = rng.int(51, 100);
        if (rng.chance(0.4) && a < 90) {
          const t = Math.floor(a / 10);
          b = t * 10 + ((a % 10 + rng.int(1, 8)) % 9 + 1);
          if (b === a) b = t * 10 + ((a % 10 === 9) ? 8 : 9);
        }
        const ans = a > b ? '>' : '<';
        return {
          fp: 'u12_5_cs_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l5',
          sourceTag: '교과서 개념',
          prompt: '두 수의 크기를 비교하여 알맞은 기호를 고르세요.',
          speechText: a + '과 ' + b + '의 크기를 비교해 보세요.',
          visual: { type: 'compare-box', left: String(a), right: String(b) },
          inputType: 'compare',
          choices: ['>', '<'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '두 자리 수는 먼저 십의 자리 숫자부터 비교해요.',
            (a > b ? a : b) + '이(가) 더 크므로 ' + ans + '가 알맞아요!'
          ],
          explanation: a + '과 ' + b + '을 비교하면 ' + a + ' ' + ans + ' ' + b + '입니다.',
          parentTip: '익힘책 17쪽 3번처럼 부등호의 벌어진 쪽이 더 큰 수를 향함을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_5_lv1_pick_larger_smaller',
      lessonIds: ['1-2-u1-l5'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const nums = [];
        while (nums.length < 4) {
          const v = rng.int(51, 99);
          if (nums.indexOf(v) === -1) nums.push(v);
        }
        const askMax = rng.bool();
        const ans = askMax ? Math.max.apply(null, nums) : Math.min.apply(null, nums);
        return {
          fp: 'u12_5_pls_' + (askMax ? 'max' : 'min') + '_' + nums.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l5',
          sourceTag: '교과서 개념',
          prompt: '다음 수 중에서 <b>가장 ' + (askMax ? '큰' : '작은') + ' 수</b>를 고르세요.',
          speechText: '다음 수 중에서 가장 ' + (askMax ? '큰' : '작은') + ' 수를 골라 보세요.',
          visual: { type: 'digit-cards', cards: nums },
          inputType: 'choice',
          choices: nums.map(String),
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['십의 자리 숫자를 먼저 비교해 보세요.', '가장 ' + (askMax ? '큰' : '작은') + ' 수는 ' + ans + '이에요!'],
          explanation: '네 수의 크기를 비교하면 가장 ' + (askMax ? '큰' : '작은') + ' 수는 ' + ans + '입니다.',
          parentTip: '익힘책 17쪽 4번(81, 99, 78 비교) 유형입니다.'
        };
      }
    },
    {
      id: 'u12_5_lv2_insert_card_slot',
      lessonIds: ['1-2-u1-l5'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        // 익힘책 17쪽 6번: 작은 수부터 순서대로 놓인 수 카드 사이에 새 카드 넣기 (35 ㉠ 54 ㉡ 64 ㉢ 69)
        const n1 = rng.int(31, 45);
        const n2 = n1 + rng.int(10, 18);
        const n3 = n2 + rng.int(10, 16);
        const n4 = Math.min(99, n3 + rng.int(8, 15));
        const slot = rng.pick([0, 1, 2]);
        const target = slot === 0 ? rng.int(n1 + 2, n2 - 2) : (slot === 1 ? rng.int(n2 + 2, n3 - 2) : rng.int(n3 + 2, n4 - 2));
        const labels = ['㉠', '㉡', '㉢'];
        const ans = labels[slot];
        return {
          fp: 'u12_5_ics_' + n1 + '_' + n2 + '_' + n3 + '_' + n4 + '_' + target,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l5',
          sourceTag: '수학익힘 유형',
          prompt: '작은 수부터 순서대로 수 카드를 놓았습니다. 수 카드 <b>' + target + '</b>은 ㉠, ㉡, ㉢ 중에서 어디에 놓아야 할까요?',
          speechText: '작은 수부터 놓인 수 카드에서 ' + target + '은 기역, 니은, 디귿 중 어디에 놓아야 할까요?',
          visual: { type: 'formula-card', html: '<b>' + n1 + '</b> &nbsp;[㉠]&nbsp; <b>' + n2 + '</b> &nbsp;[㉡]&nbsp; <b>' + n3 + '</b> &nbsp;[㉢]&nbsp; <b>' + n4 + '</b>' },
          inputType: 'choice',
          choices: labels,
          answer: ans,
          answerDisplay: ans,
          hints: [
            target + '보다 바로 작은 수와 바로 큰 수를 찾아보세요.',
            (slot === 0 ? n1 : (slot === 1 ? n2 : n3)) + '보다 크고 ' + (slot === 0 ? n2 : (slot === 1 ? n3 : n4)) + '보다 작아요.',
            '알맞은 자리는 ' + ans + '이에요!'
          ],
          explanation: target + '은 ' + (slot === 0 ? (n1 + '과 ' + n2) : (slot === 1 ? (n2 + '과 ' + n3) : (n3 + '과 ' + n4))) + ' 사이의 수이므로 ' + ans + '에 놓아야 합니다.',
          parentTip: '익힘책 17쪽 6번(35 ㉠ 54 ㉡ 64 ㉢ 69에 62 놓기) 추론·문제해결 유형입니다.'
        };
      }
    },
    {
      id: 'u12_5_lv2_compare_expr',
      lessonIds: ['1-2-u1-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const t = rng.int(5, 9), o = rng.int(1, 9), leftVal = t * 10 + o;
        let rightVal = leftVal + rng.pick([-10, -3, -1, 1, 3, 10]);
        if (rightVal > 100) rightVal = leftVal - 2;
        if (rightVal < 50) rightVal = leftVal + 2;
        const ans = leftVal > rightVal ? '>' : '<';
        return {
          fp: 'u12_5_ce_' + leftVal + '_' + rightVal,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l5',
          sourceTag: '수학익힘 유형',
          prompt: '왼쪽과 오른쪽의 크기를 비교하여 알맞은 기호를 고르세요.',
          speechText: '10이 ' + t + '개, 1이 ' + o + '개인 수와 ' + rightVal + '의 크기를 비교해 보세요.',
          visual: { type: 'compare-box', left: '10이 ' + t + '개, 1이 ' + o + '개', right: String(rightVal) },
          inputType: 'compare',
          choices: ['>', '<'],
          answer: ans,
          answerDisplay: ans,
          hints: ['왼쪽 수는 ' + leftVal + '이에요.', leftVal + ' ' + ans + ' ' + rightVal + '이에요!'],
          explanation: '왼쪽 수는 ' + leftVal + '이므로 ' + leftVal + ' ' + ans + ' ' + rightVal + '입니다.',
          parentTip: '문장으로 적힌 수를 먼저 숫자로 바꾼 뒤 비교하도록 지도해 주세요.'
        };
      }
    },
    {
      id: 'u12_5_lv3_blank_digit_compare',
      lessonIds: ['1-2-u1-l5'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const t = rng.int(6, 9), o = rng.int(2, 7), isGreater = rng.bool();
        const ans = isGreater ? o + 1 : o - 1;
        return {
          fp: 'u12_5_bdc_' + (isGreater ? 'gt_' : 'lt_') + t + '_' + o,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l5',
          sourceTag: '응용',
          prompt: '부등호가 성립하도록 □ 안에 들어갈 수 있는 <b>가장 ' + (isGreater ? '작은' : '큰') + '</b> 한 자리 수는 얼마일까요?',
          speechText: t + '십 네모가 ' + (t * 10 + o) + '보다 ' + (isGreater ? '클' : '작을') + ' 때, 네모 안에 들어갈 수 있는 가장 ' + (isGreater ? '작은' : '큰') + ' 수는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + t + '□ ' + (isGreater ? '&gt;' : '&lt;') + ' ' + (t * 10 + o) + '</b>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['십의 자리가 ' + t + '로 같으므로 일의 자리끼리 비교해요.', '정답은 ' + ans + '이에요!'],
          explanation: '십의 자리가 같으므로 일의 자리 □ ' + (isGreater ? '>' : '<') + ' ' + o + '에서 정답은 ' + ans + '입니다.',
          parentTip: '부등호 방향과 "가장 작은/큰" 조건을 끝까지 읽게 해 주세요.'
        };
      }
    },

    /* ================================================================
       6차시 (1-2-u1-l6): 짝수와 홀수를 알아볼까요 (익힘 18~19쪽: Lv.1~2는 20 이하 중심!)
       ================================================================ */
    {
      id: 'u12_6_lv1_pair_objects',
      lessonIds: ['1-2-u1-l6'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const cnt = rng.int(4, 16);
        const icon = rng.pick(EVEN_ICONS);
        const isEven = cnt % 2 === 0;
        const ans = isEven ? '짝수' : '홀수';
        return {
          fp: 'u12_6_po_' + cnt + '_' + icon,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l6',
          sourceTag: '교과서 개념',
          prompt: '그림을 둘씩 짝 지어 보았습니다. <b>' + cnt + '</b>' + ko.j(cnt, '은/는') + ' 짝수일까요, 홀수일까요?',
          speechText: cnt + '개를 둘씩 짝 지어 보았습니다. ' + cnt + '은 짝수일까요, 홀수일까요?',
          visual: { type: 'count-objects', kind: icon, count: cnt, perRow: 2, size: 'sm' },
          inputType: 'choice',
          choices: ['짝수', '홀수'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '한 줄에 2개씩 둘씩 짝이 지어져 있어요.',
            isEven ? '남는 것 없이 딱 짝이 맞으므로 짝수예요!' : '짝이 없는 1개가 남았으므로 홀수예요!'
          ],
          explanation: cnt + '은 둘씩 짝 지었을 때 ' + (isEven ? '남는 것이 없으므로 짝수' : '1개가 남으므로 홀수') + '입니다.',
          parentTip: '익힘책 18쪽 1번(5와 12 둘씩 짝지어 짝수·홀수 구별) 기본 개념입니다.'
        };
      }
    },
    {
      id: 'u12_6_lv1_even_odd_under20',
      lessonIds: ['1-2-u1-l6'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        // 익힘책 18쪽 2~3번: 20 이하 수 중 짝수/홀수 판별
        const n = rng.int(2, 20);
        const isEven = n % 2 === 0;
        const ans = isEven ? '짝수' : '홀수';
        return {
          fp: 'u12_6_eo20_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l6',
          sourceTag: '교과서 개념',
          prompt: '수 <b>' + n + '</b>' + ko.j(n, '은/는') + ' 짝수일까요, 홀수일까요?',
          speechText: '수 ' + n + '은 짝수일까요, 홀수일까요?',
          visual: { type: 'formula-card', html: '<b>' + n + '</b>' },
          inputType: 'choice',
          choices: ['짝수', '홀수'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '2, 4, 6, 8, 10, 12, 14, 16, 18, 20처럼 둘씩 뛰어 세면 짝수예요.',
            n + '은 ' + ans + '예요!'
          ],
          explanation: n + '은 둘씩 짝을 지었을 때 ' + (isEven ? '남는 것이 없으므로 짝수' : '1개가 남으므로 홀수') + '입니다.',
          parentTip: '익힘책 18쪽(2~20 범위) 수준에 맞춰 20 이하에서 먼저 확실히 익히게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_lv2_even_box_under20',
      lessonIds: ['1-2-u1-l6'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        // 익힘책 19쪽 4번: 짝수만 모여 있는 상자 찾기 (20 이하)
        const findEven = rng.bool();
        const evens = rng.sample([2, 4, 6, 8, 10, 12, 14, 16, 18, 20], 5);
        const odds = rng.sample([1, 3, 5, 7, 9, 11, 13, 15, 17, 19], 5);
        const okBox = findEven ? (evens[0] + ', ' + evens[1] + ', ' + evens[2]) : (odds[0] + ', ' + odds[1] + ', ' + odds[2]);
        const b1 = findEven ? (odds[0] + ', ' + odds[1] + ', ' + odds[2]) : (evens[0] + ', ' + evens[1] + ', ' + evens[2]);
        const b2 = evens[3] + ', ' + odds[3] + ', ' + odds[4];
        const b3 = evens[4] + ', ' + evens[2] + ', ' + odds[0];
        const label = findEven ? '짝수' : '홀수';
        return {
          fp: 'u12_6_eb20_' + (findEven ? 'E' : 'O') + '_' + okBox,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l6',
          sourceTag: '수학익힘 유형',
          prompt: '다음 중에서 <b>' + label + '만 모여 있는</b> 묶음을 찾아 고르세요.',
          speechText: '다음 중에서 ' + label + '만 모여 있는 묶음을 골라 보세요.',
          visual: { type: 'formula-card', html: '<b>' + label + '만 모인 상자 찾기</b>' },
          inputType: 'choice',
          choices: uniqueChoices(rng, okBox, [b1, b2, b3]),
          answer: okBox,
          answerDisplay: okBox,
          hints: [
            '각 묶음에 들어 있는 세 수를 하나씩 확인해 보세요.',
            '세 수 모두 ' + label + '인 묶음은 (' + okBox + ')예요!'
          ],
          explanation: okBox + '은 세 수 모두 ' + label + '입니다.',
          parentTip: '익힘책 19쪽 4번(짝수만 모여 있는 상자 찾기)과 똑같은 유형입니다.'
        };
      }
    },
    {
      id: 'u12_6_lv2_new_friend_pair',
      lessonIds: ['1-2-u1-l6'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        // 익힘책 19쪽 5번: 연우 혼자 짝이 없었는데 새 친구가 와서 짝이 생겼어요!
        const name = rng.pick(NAMES);
        const askBefore = rng.bool();
        const ans = askBefore ? '홀수' : '짝수';
        return {
          fp: 'u12_6_nfp_' + (askBefore ? 'B' : 'A') + '_' + name,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l6',
          sourceTag: '수학익힘 유형',
          prompt: '우리 반 친구들이 둘씩 짝을 지었더니 <b>' + name + ' 혼자만 짝이 없었는데</b>, 새 친구 1명이 전학 와서 이제 모든 친구가 짝이 생겼습니다. <b>새 친구가 오기 ' + (askBefore ? '전' : '후') + '</b>, 우리 반 학생 수는 짝수일까요 홀수일까요?',
          speechText: '한 명만 짝이 없었는데 새 친구가 1명 와서 모두 짝이 생겼습니다. 새 친구가 오기 ' + (askBefore ? '전' : '후') + ' 학생 수는 짝수일까요 홀수일까요?',
          visual: { type: 'clue-box', title: '짝꿍 추론', clues: ['새 친구 오기 전: 1명만 짝이 없음', '새 친구 온 후: 모두 둘씩 짝이 맞음'] },
          inputType: 'choice',
          choices: ['짝수', '홀수'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            askBefore ? '둘씩 짝을 지었을 때 1명이 남았어요.' : '새 친구가 온 뒤에는 남는 사람 없이 모두 짝이 맞아요.',
            '따라서 ' + ans + '예요!'
          ],
          explanation: askBefore ? '1명이 남았으므로 홀수였습니다.' : '남는 학생 없이 모두 둘씩 짝이 맞으므로 짝수입니다.',
          parentTip: '익힘책 19쪽 5번(연우네 반 새 친구) 연결·추론 핵심 문항입니다.'
        };
      }
    },
    {
      id: 'u12_6_lv3_range_even_odd',
      lessonIds: ['1-2-u1-l6'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const a = rng.int(51, 88);
        const span = rng.int(5, 9);
        const b = a + span;
        const countEven = rng.bool();
        const label = countEven ? '짝수' : '홀수';
        const list = [];
        const allCells = [];
        for (let x = a; x <= b; x++) {
          allCells.push(x);
          if ((x % 2 === 0) === countEven) list.push(x);
        }
        return {
          fp: 'u12_6_reo_' + a + '_' + b + '_' + (countEven ? 'e' : 'o'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l6',
          sourceTag: '응용',
          prompt: '<b>' + a + '</b>부터 <b>' + b + '</b>까지의 수 중에서 <b>' + label + '</b>는 모두 몇 개일까요?',
          speechText: a + '부터 ' + b + '까지의 수 중에서 ' + label + '는 모두 몇 개인가요?',
          visual: { type: 'number-strip', cells: allCells, fullWidth: true },
          inputType: 'keypad',
          answer: String(list.length),
          answerDisplay: list.length + '개',
          answerUnit: '개',
          hints: [a + '부터 ' + b + '까지 수를 써 보고 ' + label + '만 세어 보세요.', list.join(', ') + '으로 모두 ' + list.length + '개예요!'],
          explanation: a + '부터 ' + b + '까지 ' + label + '는 ' + list.join(', ') + '으로 모두 ' + list.length + '개입니다.',
          parentTip: '큰 수에서는 일의 자리(0,2,4,6,8=짝수 / 1,3,5,7,9=홀수)로 판별할 수 있음을 확장해 알려 주세요.'
        };
      }
    },

    /* ================================================================
       7차시 (1-2-u1-l7): 100까지의 수 문제를 해결해 볼까요
       ================================================================ */
    {
      id: 'u12_7_lv1_shopping_list',
      lessonIds: ['1-2-u1-l7'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        // 익힘책 20쪽 추석 장보기 (송편 70개, 밤 55개, 곶감 예순 개 -> 가장 많이 살 것)
        const scenarios = [
          { items: [{ n: '송편', v: 70, txt: '70개' }, { n: '밤', v: 55, txt: '55개' }, { n: '곶감', v: 60, txt: '예순 개' }] },
          { items: [{ n: '사과', v: 65, txt: '65개' }, { n: '배', v: 80, txt: '여든 개' }, { n: '감', v: 72, txt: '72개' }] },
          { items: [{ n: '약과', v: 90, txt: '아흔 개' }, { n: '강정', v: 78, txt: '78개' }, { n: '떡', v: 84, txt: '84개' }] }
        ];
        const sc = rng.pick(scenarios);
        const best = sc.items.slice().sort(function (x, y) { return y.v - x.v; })[0];
        const html = sc.items.map(function (it, i) { return (i + 1) + '. ' + it.n + ': <b>' + it.txt + '</b>'; }).join(' &nbsp;|&nbsp; ');
        return {
          fp: 'u12_7_sl_' + best.n,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l7',
          sourceTag: '교과서 개념',
          prompt: '장보기 목록을 보고 <b>가장 많이</b> 살 물건은 무엇인지 고르세요.',
          speechText: '장보기 목록에서 가장 많이 살 물건은 무엇인가요?',
          visual: { type: 'formula-card', html: html },
          inputType: 'choice',
          choices: sc.items.map(function (it) { return it.n; }),
          answer: best.n,
          answerDisplay: best.n,
          hints: [
            '말로 적힌 수를 먼저 숫자로 바꾸어 보세요.',
            sc.items.map(function (it) { return it.n + ' ' + it.v + '개'; }).join(', ') + '예요.',
            '가장 많이 살 것은 ' + best.n + '이에요!'
          ],
          explanation: sc.items.map(function (it) { return it.n + '(' + it.v + '개)'; }).join(', ') + '이므로 가장 많이 살 것은 ' + best.n + '입니다.',
          parentTip: '익힘책 20쪽 추석 장보기 문제 해결 유형입니다.'
        };
      }
    },
    {
      id: 'u12_7_lv1_mixed_tens_neighbor',
      lessonIds: ['1-2-u1-l7'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const tens = rng.int(6, 9), ones = rng.int(1, 8), base = tens * 10 + ones;
        const more = rng.bool();
        const ans = more ? base + 1 : base - 1;
        return {
          fp: 'u12_7_mtn_' + base + '_' + (more ? 'p' : 'm'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l7',
          sourceTag: '교과서 개념',
          prompt: '모형이 나타내는 수보다 <b>1만큼 더 ' + (more ? '큰' : '작은') + ' 수</b>는 얼마일까요?',
          speechText: '모형이 나타내는 수보다 1만큼 더 ' + (more ? '큰' : '작은') + ' 수는 얼마인가요?',
          visual: { type: 'tens-ones', tens: tens, ones: ones },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['그림이 나타내는 수는 ' + base + '이에요.', base + '보다 1만큼 더 ' + (more ? '큰' : '작은') + ' 수는 ' + ans + '이에요!'],
          explanation: '그림이 나타내는 수는 ' + base + '이고 이 수보다 1만큼 더 ' + (more ? '큰' : '작은') + ' 수는 ' + ans + '입니다.',
          parentTip: '그림을 수로 읽는 것과 1 큰/작은 수를 찾는 두 단계를 연결해 보세요.'
        };
      }
    },
    {
      id: 'u12_7_lv2_digit_cards_2',
      lessonIds: ['1-2-u1-l7', '1-2-u1-l2'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const a = rng.int(5, 8);
        const b = rng.int(a + 1, 9);
        const cards = rng.shuffle([a, b]);
        const askMax = rng.bool();
        const ans = askMax ? b * 10 + a : a * 10 + b;
        return {
          fp: 'u12_7_dc2_' + a + '_' + b + '_' + (askMax ? 'max' : 'min'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l7',
          sourceTag: '수학익힘 유형',
          prompt: '두 수 카드를 한 번씩 사용하여 만들 수 있는 <b>가장 ' + (askMax ? '큰' : '작은') + ' 두 자리 수</b>는 얼마일까요?',
          speechText: '수 카드 ' + cards[0] + '과 ' + cards[1] + '을 한 번씩 사용하여 만들 수 있는 가장 ' + (askMax ? '큰' : '작은') + ' 두 자리 수는 얼마인가요?',
          visual: { type: 'digit-cards', cards: cards.map(String) },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [askMax ? ('십의 자리에 더 큰 숫자 ' + b + '를 놓아요.') : ('십의 자리에 더 작은 숫자 ' + a + '를 놓아요.'), '정답은 ' + ans + '이에요!'],
          explanation: '만들 수 있는 가장 ' + (askMax ? '큰' : '작은') + ' 두 자리 수는 ' + ans + '입니다.',
          parentTip: '익힘책 11쪽 5번(수 카드 2장으로 두 자리 수 만들기) 유형입니다.'
        };
      }
    },
    {
      id: 'u12_7_lv2_story_who_more',
      lessonIds: ['1-2-u1-l7', '1-2-u1-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const names = rng.sample(NAMES, 2);
        const t1 = rng.int(6, 9), o1 = rng.int(1, 9), v1 = t1 * 10 + o1;
        let v2 = v1 + rng.pick([-11, -3, 3, 11]);
        if (v2 > 99) v2 = v1 - 4;
        if (v2 < 51) v2 = v1 + 4;
        const askMore = rng.bool();
        const ans = askMore ? (v1 > v2 ? names[0] : names[1]) : (v1 < v2 ? names[0] : names[1]);
        return {
          fp: 'u12_7_swm_' + v1 + '_' + v2 + '_' + (askMore ? 'm' : 'l'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l7',
          sourceTag: '수학익힘 유형',
          prompt: ko.w(names[0], '은/는') + ' 색종이를 10장씩 <b>' + t1 + '묶음</b>과 낱개 <b>' + o1 + '장</b> 가지고 있고, ' + ko.w(names[1], '은/는') + ' <b>' + v2 + '장</b> 가지고 있습니다. 누가 더 ' + (askMore ? '많이' : '적게') + ' 가지고 있을까요?',
          speechText: names[0] + '는 10장씩 ' + t1 + '묶음과 낱개 ' + o1 + '장, ' + names[1] + '는 ' + v2 + '장 가지고 있습니다. 누가 더 ' + (askMore ? '많이' : '적게') + ' 가지고 있나요?',
          inputType: 'choice',
          choices: rng.shuffle([names[0], names[1]]),
          answer: ans,
          answerDisplay: ans,
          hints: [names[0] + '는 ' + v1 + '장, ' + names[1] + '는 ' + v2 + '장이에요.', '정답은 ' + ans + '이에요!'],
          explanation: names[0] + '는 ' + v1 + '장, ' + names[1] + '는 ' + v2 + '장이므로 정답은 ' + ans + '입니다.',
          parentTip: '묶음과 낱개로 된 수를 먼저 두 자리 수로 바꾼 뒤 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_7_lv3_riddle_number',
      lessonIds: ['1-2-u1-l7'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const tens = rng.int(6, 9);
        const mode = rng.pick(['same', 'maxEven', 'minOdd', 'nextTo']);
        let ones, clue3;
        if (mode === 'same') { ones = tens; clue3 = '십의 자리 숫자와 일의 자리 숫자가 같습니다.'; }
        else if (mode === 'maxEven') { ones = 8; clue3 = '짝수이고, 일의 자리 숫자가 가장 큽니다.'; }
        else if (mode === 'minOdd') { ones = 1; clue3 = '홀수이고, 일의 자리 숫자가 가장 작습니다.'; }
        else { ones = rng.int(2, 8); clue3 = '일의 자리 숫자는 ' + (ones - 1) + '보다 1 큽니다.'; }
        const ans = tens * 10 + ones;
        const low = tens * 10, high = tens * 10 + 10;
        return {
          fp: 'u12_7_rn_' + mode + '_' + ans,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l7',
          sourceTag: '응용',
          prompt: '다음 설명에 알맞은 두 자리 수는 얼마일까요?',
          speechText: low + '보다 크고 ' + high + '보다 작은 수 중에서 조건에 맞는 두 자리 수를 찾아보세요.',
          visual: { type: 'clue-box', title: '수 수수께끼', clues: ['<b>' + low + '</b>보다 크고 <b>' + high + '</b>보다 작습니다.', clue3] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['십의 자리 숫자는 ' + tens + '이에요.', '일의 자리 숫자는 ' + ones + '이므로 ' + ans + '이에요!'],
          explanation: '십의 자리는 ' + tens + ', 일의 자리는 ' + ones + '이므로 ' + ans + '입니다.',
          parentTip: '조건을 하나 읽을 때마다 가능한 수의 범위를 좁혀 나가게 해 주세요.'
        };
      }
    },

    /* ================================================================
       LV.4 심화 사고력 (5종)
       ================================================================ */
    {
      id: 'u12_2_lv4_digit_cards_zero',
      lessonIds: ['1-2-u1-l2', '1-2-u1-l5', '1-2-u1-l7'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const a = rng.int(1, 7), b = rng.int(a + 1, 9);
        const cards = rng.shuffle([0, a, b]);
        const askMin = rng.bool();
        const ans = askMin ? a * 10 : b * 10 + a;
        return {
          fp: 'u12_4_dcz_' + a + '_' + b + '_' + (askMin ? 'min' : 'max'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l7',
          sourceTag: '★심화',
          prompt: '세 수 카드 중 <b>2장</b>을 골라 만들 수 있는 <b>가장 ' + (askMin ? '작은' : '큰') + ' 두 자리 수</b>는 얼마일까요?',
          speechText: '세 수 카드 중 2장을 골라 만들 수 있는 가장 ' + (askMin ? '작은' : '큰') + ' 두 자리 수는 얼마인가요?',
          visual: { type: 'digit-cards', cards: cards.map(String) },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            askMin ? '0은 두 자리 수의 십의 자리에 올 수 없어요!' : '십의 자리에 가장 큰 숫자 ' + b + '를 놓아요.',
            '정답은 ' + ans + '이에요!'
          ],
          explanation: '가장 ' + (askMin ? '작은' : '큰') + ' 두 자리 수는 ' + ans + '입니다.',
          parentTip: '‘0은 맨 앞자리에 올 수 없다’는 규칙을 꼭 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_3_lv4_chart_jump_puzzle',
      lessonIds: ['1-2-u1-l4'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const startRow = rng.pick([51, 61]);
        const r = rng.int(1, 3), d = rng.int(1, 2);
        const startCol = rng.int(1, 9 - r);
        const startTens = Math.floor(startRow / 10) + rng.int(0, 1);
        const start = startTens * 10 + startCol;
        const ans = start + r + d * 10;
        return {
          fp: 'u12_4_cjp_' + start + '_' + r + '_' + d,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l4',
          sourceTag: '★심화',
          prompt: '수 배열표에서 색칠된 수 <b>' + start + '</b>부터 <b>오른쪽으로 ' + r + '칸, 아래로 ' + d + '칸</b> 이동한 곳에 있는 수는 얼마일까요?',
          speechText: '수 배열표에서 ' + start + '부터 오른쪽으로 ' + r + '칸, 아래로 ' + d + '칸 내려간 곳에 있는 수는 얼마인가요?',
          visual: { type: 'hundred-chart', from: startRow, to: 100, highlight: [start] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['오른쪽으로 ' + r + '칸 가면 ' + (start + r) + ', 아래로 ' + d + '칸 내려가면 ' + (d * 10) + ' 커져요.', '도착한 칸의 수는 ' + ans + '이에요!'],
          explanation: start + '에서 오른쪽으로 ' + r + '칸, 아래로 ' + d + '칸 이동하면 ' + ans + '입니다.',
          parentTip: '오른쪽(+1)과 아래쪽(+10) 방향을 손가락으로 따라가며 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_5_lv4_compare_chain',
      lessonIds: ['1-2-u1-l5', '1-2-u1-l7'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const picked = rng.sample(NAMES, 3);
        const big = picked[0], mid = picked[1], small = picked[2];
        const askBig = rng.bool();
        const c1 = ko.w(big, '은/는') + ' ' + mid + '보다 많은 수를 가지고 있습니다.';
        const c2 = ko.w(small, '은/는') + ' ' + mid + '보다 적은 수를 가지고 있습니다.';
        const ans = askBig ? big : small;
        return {
          fp: 'u12_4_cc_' + big + '_' + mid + '_' + small + '_' + (askBig ? 'b' : 's'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l5',
          sourceTag: '★심화',
          prompt: '세 친구의 이야기를 읽고 <b>가장 ' + (askBig ? '큰' : '작은') + ' 수</b>를 가진 친구는 누구인지 고르세요.',
          speechText: '세 친구의 이야기를 읽고 가장 ' + (askBig ? '큰' : '작은') + ' 수를 가진 친구를 골라 보세요.',
          visual: { type: 'clue-box', title: '누가 가장 ' + (askBig ? '클까요' : '작을까요') + '?', clues: [c1, c2] },
          inputType: 'choice',
          choices: rng.shuffle(picked),
          answer: ans,
          answerDisplay: ans,
          hints: ['크기 순서는 ' + big + ' > ' + mid + ' > ' + small + '이에요.', '정답은 ' + ans + '이에요!'],
          explanation: '큰 수부터 차례로 ' + big + ', ' + mid + ', ' + small + '이므로 정답은 ' + ans + '입니다.',
          parentTip: '세 사람의 이름을 크기순으로 한 줄에 적어 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_lv4_even_odd_cards',
      lessonIds: ['1-2-u1-l6', '1-2-u1-l7'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const wantEven = rng.bool();
        const evens = rng.sample([2, 4, 6, 8], 2);
        const odds = rng.sample([1, 3, 5, 7, 9], 2);
        const cards = wantEven ? [evens[0], odds[0], odds[1]] : [odds[0], evens[0], evens[1]];
        const valid = [];
        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 3; j++) {
            if (i === j) continue;
            const num = cards[i] * 10 + cards[j];
            if ((num % 2 === 0) === wantEven) valid.push(num);
          }
        }
        const askMax = rng.bool();
        const ans = askMax ? Math.max.apply(null, valid) : Math.min.apply(null, valid);
        const label = wantEven ? '짝수' : '홀수';
        return {
          fp: 'u12_4_eoc_' + cards.slice().sort().join('_') + '_' + (wantEven ? 'e' : 'o') + '_' + (askMax ? 'max' : 'min'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l6',
          sourceTag: '★심화',
          prompt: '세 수 카드 중 <b>2장</b>을 골라 만들 수 있는 <b>가장 ' + (askMax ? '큰' : '작은') + ' ' + label + '</b>는 얼마일까요?',
          speechText: '세 수 카드 중 2장을 골라 만들 수 있는 가장 ' + (askMax ? '큰' : '작은') + ' ' + label + '는 얼마인가요?',
          visual: { type: 'digit-cards', cards: rng.shuffle(cards).map(String) },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [label + '가 되려면 일의 자리에 ' + (wantEven ? '짝수' : '홀수') + ' 카드가 와야 해요.', '정답은 ' + ans + '이에요!'],
          explanation: '일의 자리에 ' + (ans % 10) + ', 십의 자리에 ' + Math.floor(ans / 10) + '을 놓으면 ' + ans + '입니다.',
          parentTip: '짝수·홀수 조건이 있을 때는 일의 자리부터 먼저 정해 놓는 전략을 알려 주세요.'
        };
      }
    },
    {
      id: 'u12_7_lv4_count_digit_to100',
      lessonIds: ['1-2-u1-l4', '1-2-u1-l7'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const d = rng.int(2, 9);
        return {
          fp: 'u12_4_cd100_' + d,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l7',
          sourceTag: '★심화',
          prompt: '1부터 100까지의 수 중에서 숫자 <b>' + d + '</b>가 들어가는 수는 모두 몇 개일까요?',
          speechText: '1부터 100까지의 수 중에서 숫자 ' + d + '가 들어가는 수는 모두 몇 개인가요?',
          inputType: 'keypad',
          answer: '19',
          answerDisplay: '19개',
          answerUnit: '개',
          hints: [
            '일의 자리에 ' + d + '가 있는 수 10개와 십의 자리에 ' + d + '가 있는 수 10개 중 ' + d + d + '이 한 번 겹쳐요!',
            '10 + 10 − 1 = 19개예요!'
          ],
          explanation: '일의 자리 10개와 십의 자리 10개에서 겹치는 ' + d + d + ' 1개를 빼면 모두 19개입니다.',
          parentTip: d + '0부터 ' + d + '9까지를 먼저 적은 뒤 나머지 끝자리가 ' + d + '인 수를 세어 보면 쉽게 이해해요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('1-2-u1', templates);
})(window);
