/* =========================================================
   js/bank-1-2-u1.js · 1학년 2학기 1단원 [100까지의 수] 문제은행
   - 2022 개정 초등 1-2 수학 교과서·수학익힘 기준
   - 7개 전 차시 × 4단계(개념·유형·응용·심화) 완전 커버 · 40종 파라미터 템플릿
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
    pages: '2학기 교과서 · 수학익힘 참고',
    theme: { main: '#06B6D4', dark: '#0E7490', soft: '#ECFEFF', border: '#67E8F9', light: '#CFFAFE' },
    summary: '60부터 100까지의 수를 읽고 쓰며, 수의 순서·크기 비교·짝수와 홀수를 배워요.',
    forbidden: '100 초과의 수, 세 자리 수 금지',
    ready: true,
    phase: 1,
    unitConcept: {
      title: '100까지의 수 핵심 정리',
      points: [
        '10개씩 묶음이 6, 7, 8, 9개이면 <b>60, 70, 80, 90</b>이고, <b>10개씩 묶음이 10개</b>이면 <b>100(백)</b>이에요.',
        '두 자리 수의 크기 비교는 <b>십의 자리(10개씩 묶음)</b>부터 비교하고, 같으면 <b>일의 자리(낱개)</b>를 비교해요.',
        '둘씩 짝을 지어 남는 것이 없으면 <b>짝수</b>(끝자리 0, 2, 4, 6, 8), 1개 남으면 <b>홀수</b>(끝자리 1, 3, 5, 7, 9)예요.'
      ],
      example: {
        q: '10개씩 묶음 7개와 낱개 4개인 수는 얼마이고, 짝수일까요 홀수일까요?',
        step: '10이 7개, 1이 4개이므로 74이고, 일의 자리가 4이므로 짝수예요.',
        a: '74, 짝수'
      }
    },
    lessons: [
      {
        id: '1-2-u1-l1',
        order: 1,
        title: '60, 70, 80, 90을 알아볼까요',
        pages: '2학기 교과서 · 수학익힘 참고',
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
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '10개씩 묶음과 낱개로 99까지의 몇십몇을 쓰고 읽어요.',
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
        title: '수의 순서를 알아볼까요',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '수 배열표에서 1만큼 더 큰 수와 작은 수, 1·2·5·10씩 뛰어 세기를 익혀요.',
        concept: {
          bullets: [
            '수 배열표에서 오른쪽으로 1칸 가면 <b>1만큼 더 큰 수</b>, 아래로 1칸 가면 <b>10만큼 더 큰 수</b>예요.',
            '2씩, 5씩, 10씩 뛰어 세며 빈칸에 알맞은 수를 찾을 수 있어요.'
          ],
          exampleQ: '68보다 1만큼 더 큰 수는 얼마일까요?',
          exampleSteps: ['68 다음 수이므로 일의 자리가 1 커진 69예요.'],
          exampleA: '69'
        }
      },
      {
        id: '1-2-u1-l4',
        order: 4,
        title: '100을 알아볼까요',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '99보다 1만큼 더 큰 수, 90보다 10만큼 더 큰 수인 100을 알아요.',
        concept: {
          bullets: [
            '99보다 1만큼 더 큰 수, 90보다 10만큼 더 큰 수는 <b>100</b>이라 쓰고 <b>백</b>이라고 읽어요.',
            '10개씩 묶음이 <b>10개</b> 모이면 <b>100</b>이 돼요.'
          ],
          exampleQ: '94가 100이 되려면 몇 개가 더 필요할까요?',
          exampleSteps: ['94부터 100까지 세어 보면 95, 96, 97, 98, 99, 100으로 6개 더 필요해요.'],
          exampleA: '6'
        }
      },
      {
        id: '1-2-u1-l5',
        order: 5,
        title: '수의 크기를 비교해 볼까요',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '100까지의 두 수의 크기를 비교하고 &gt;, &lt; 기호로 나타내요.',
        concept: {
          bullets: [
            '<b>십의 자리(10개씩 묶음)</b>가 큰 수가 더 커요. (예: 82 &gt; 79)',
            '십의 자리가 같으면 <b>일의 자리(낱개)</b>가 큰 수가 더 커요. (예: 67 &gt; 63)'
          ],
          exampleQ: '74와 79 중에서 어느 수가 더 클까요?',
          exampleSteps: ['십의 자리가 7로 같으므로 일의 자리 4와 9를 비교해요.', '9가 더 크므로 79가 더 커요.'],
          exampleA: '79'
        }
      },
      {
        id: '1-2-u1-l6',
        order: 6,
        title: '짝수와 홀수를 알아볼까요',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '둘씩 짝을 지어 보거나 일의 자리 숫자를 보고 짝수와 홀수를 구별해요.',
        concept: {
          bullets: [
            '둘씩 짝을 지었을 때 <b>남는 것이 없으면 짝수</b>, <b>1개 남으면 홀수</b>예요.',
            '일의 자리 숫자가 <b>0, 2, 4, 6, 8</b>이면 짝수, <b>1, 3, 5, 7, 9</b>이면 홀수예요.'
          ],
          exampleQ: '67은 짝수일까요, 홀수일까요?',
          exampleSteps: ['일의 자리 숫자가 7이므로 둘씩 짝을 지으면 1개가 남아요.'],
          exampleA: '홀수'
        }
      },
      {
        id: '1-2-u1-l7',
        order: 7,
        title: '100까지의 수 문제를 해결해 볼까요',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '수 카드, 수수께끼, 비교 문장제 등 100까지의 수 여러 문제를 해결해요.',
        concept: {
          bullets: [
            '조건을 하나씩 읽으며 십의 자리와 일의 자리 숫자를 차례로 찾아요.',
            '수 카드로 가장 작은 두 자리 수를 만들 때 <b>0은 십의 자리에 올 수 없어요</b>.'
          ],
          exampleQ: '수 카드 [3, 8]로 만들 수 있는 가장 큰 두 자리 수는?',
          exampleSteps: ['십의 자리에 큰 수 8, 일의 자리에 3을 놓으면 83이에요.'],
          exampleA: '83'
        }
      }
    ]
  });

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린', '시율'];
  const ITEMS_CNT = [
    { name: '구슬', unit: '개' },
    { name: '사탕', unit: '개' },
    { name: '바둑돌', unit: '개' },
    { name: '색연필', unit: '자루' },
    { name: '블록', unit: '개' }
  ];
  const EVEN_ICONS = ['apple', 'strawberry', 'cookie', 'candy', 'star', 'ball', 'balloon', 'duck'];

  function uniqueChoices(rng, correct, candidates) {
    const set = [String(correct)];
    candidates.forEach(function (c) {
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
            '10, 20, 30, 40, 50 다음으로 10씩 더 세어 보세요.',
            '10이 ' + tens + '개이면 ' + ans + '이에요!'
          ],
          explanation: '10개씩 묶음이 ' + tens + '개이면 ' + ans + '(' + ko.readNumber(ans) + ')입니다.',
          parentTip: '10개씩 묶음을 손으로 하나씩 짚으며 "십, 이십, 삼십…" 하고 소리 내어 세게 해 주세요.'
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
          const choices = rng.shuffle(allTens.map(function (x) { return ko.readNumber(x); }));
          return {
            fp: 'u12_1_tr_h_' + n,
            lessonId: (ctx && ctx.lessonId) || '1-2-u1-l1',
            sourceTag: '교과서 개념',
            prompt: '수 <b>' + n + '</b>' + ko.j(n, '을/를') + ' 바르게 읽은 것을 고르세요.',
            speechText: '수 ' + n + '을 바르게 읽은 것을 골라 보세요.',
            visual: { type: 'formula-card', html: '<b>' + n + '</b>' },
            inputType: 'choice',
            choices: choices,
            answer: correct,
            answerDisplay: correct,
            hints: [
              n + '은 10이 ' + tens + '개인 수예요.',
              '10이 6개면 육십, 7개면 칠십, 8개면 팔십, 9개면 구십이에요.',
              n + '은 ' + correct + '이라고 읽어요!'
            ],
            explanation: n + '은 10이 ' + tens + '개인 수이므로 ‘' + correct + '’이라고 읽습니다.',
            parentTip: '60~90은 한자어 읽기(육십·칠십·팔십·구십)와 고유어 읽기(예순·일흔·여든·아흔) 두 가지를 모두 익혀요.'
          };
        } else if (mode === 'native') {
          const correct = ko.native(n);
          const choices = rng.shuffle(allTens.map(function (x) { return ko.native(x); }));
          return {
            fp: 'u12_1_tr_n_' + n,
            lessonId: (ctx && ctx.lessonId) || '1-2-u1-l1',
            sourceTag: '교과서 개념',
            prompt: '수 <b>' + n + '</b>' + ko.j(n, '을/를') + ' 바르게 읽은 것을 고르세요.',
            speechText: '수 ' + n + '을 우리말로 바르게 읽은 것을 골라 보세요.',
            visual: { type: 'formula-card', html: '<b>' + n + '</b>' },
            inputType: 'choice',
            choices: choices,
            answer: correct,
            answerDisplay: correct,
            hints: [
              '60은 예순, 70은 일흔, 80은 여든, 90은 아흔이라고 읽어요.',
              '10개씩 묶음이 ' + tens + '개인 수예요.',
              n + '은 ' + correct + '이에요!'
            ],
            explanation: n + '은 ‘' + ko.readNumber(n) + '’ 또는 ‘' + correct + '’이라고 읽습니다.',
            parentTip: '생활 속에서 "예순 살", "아흔 번"처럼 고유어 수 읽기도 자연스럽게 들려주세요.'
          };
        } else {
          const word = rng.bool() ? ko.readNumber(n) : ko.native(n);
          const choices = rng.shuffle(allTens.map(String));
          return {
            fp: 'u12_1_tr_w_' + n + '_' + word,
            lessonId: (ctx && ctx.lessonId) || '1-2-u1-l1',
            sourceTag: '교과서 개념',
            prompt: '‘<b>' + word + '</b>’' + ko.j(word, '을/를') + ' 숫자로 바르게 쓴 것을 고르세요.',
            speechText: word + '을 숫자로 바르게 쓴 것을 골라 보세요.',
            visual: { type: 'formula-card', html: '<b>' + word + '</b>' },
            inputType: 'choice',
            choices: choices,
            answer: String(n),
            answerDisplay: String(n),
            hints: [
              word + '은 10개씩 묶음이 몇 개인지 떠올려 보세요.',
              '10개씩 묶음이 ' + tens + '개예요.',
              '숫자로 쓰면 ' + n + '이에요!'
            ],
            explanation: '‘' + word + '’은 10이 ' + tens + '개인 수이므로 ' + n + '입니다.',
            parentTip: '읽은 말을 듣고 바로 숫자로 쓰는 연습을 반복하면 자릿값 감각이 빨라집니다.'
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
        const item = rng.pick(['사탕', '구슬', '딸기', '초콜릿', '도토리']);
        return {
          fp: 'u12_1_tb_' + tens + '_' + item,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l1',
          sourceTag: '수학익힘 유형',
          prompt: item + '이 <b>' + n + '개</b> 있습니다. 10개씩 묶으면 모두 몇 묶음이 될까요?',
          speechText: item + '이 ' + n + '개 있습니다. 10개씩 묶으면 모두 몇 묶음이 될까요?',
          inputType: 'keypad',
          answer: String(tens),
          answerDisplay: tens + '묶음',
          answerUnit: '묶음',
          hints: [
            '10개씩 1묶음, 20개면 2묶음이에요.',
            n + '은 10이 몇 개인 수인지 십의 자리를 보세요.',
            '10개씩 ' + tens + '묶음이에요!'
          ],
          explanation: n + '은 10이 ' + tens + '개인 수이므로 10개씩 묶으면 ' + tens + '묶음이 됩니다.',
          parentTip: '십의 자리 숫자가 곧 10개씩 묶음의 수라는 점을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u12_1_lv2_tens_strip',
      lessonIds: ['1-2-u1-l1'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const up = rng.bool();
        const start = up ? rng.int(4, 6) * 10 : rng.int(8, 9) * 10;
        const step = up ? 10 : -10;
        const seq = [start, start + step, start + 2 * step, start + 3 * step];
        const blankIdx = rng.int(1, 3);
        const ans = seq[blankIdx];
        const cells = seq.map(function (v, idx) { return idx === blankIdx ? null : v; });
        return {
          fp: 'u12_1_ts_' + start + '_' + step + '_' + blankIdx,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l1',
          sourceTag: '수학익힘 유형',
          prompt: '10씩 뛰어 세며 빈칸에 알맞은 수를 써넣으세요.',
          speechText: '10씩 뛰어 세며 빈칸에 알맞은 수를 써 보세요.',
          visual: { type: 'number-strip', cells: cells },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            up ? '앞의 수보다 10씩 커지고 있어요.' : '앞의 수보다 10씩 작아지고 있어요.',
            '십의 자리 숫자가 1씩 ' + (up ? '커져요.' : '작아져요.'),
            '빈칸에 들어갈 수는 ' + ans + '이에요!'
          ],
          explanation: (up ? '10씩 커지는' : '10씩 작아지는') + ' 순서이므로 빈칸에는 ' + ans + '이 들어갑니다.',
          parentTip: '앞으로 10씩 세기뿐 아니라 90, 80, 70… 거꾸로 세기도 함께 연습해 보세요.'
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
        const n1 = rng.pick(NAMES);
        let n2 = rng.pick(NAMES);
        while (n2 === n1) n2 = rng.pick(NAMES);
        const a = rng.int(4, 7);
        const b = rng.int(1, 9 - a);
        const totalTens = a + b;
        const ans = totalTens * 10;
        return {
          fp: 'u12_1_st_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l1',
          sourceTag: '응용',
          prompt: n1 + ko.j(n1, '은/는') + ' 구슬을 10개씩 <b>' + a + '묶음</b>, ' + n2 + ko.j(n2, '은/는') + ' 10개씩 <b>' + b + '묶음</b> 가지고 있습니다. 두 사람이 가진 구슬은 모두 몇 개일까요?',
          speechText: n1 + '는 구슬을 10개씩 ' + a + '묶음, ' + n2 + '는 10개씩 ' + b + '묶음 가지고 있습니다. 모두 몇 개인가요?',
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            '먼저 두 사람이 가진 10개씩 묶음이 모두 몇 묶음인지 구해 보세요.',
            a + '묶음과 ' + b + '묶음을 합하면 ' + totalTens + '묶음이에요.',
            '10개씩 ' + totalTens + '묶음은 ' + ans + '개예요!'
          ],
          explanation: '10개씩 묶음이 모두 ' + a + ' + ' + b + ' = ' + totalTens + '묶음이므로 구슬은 모두 ' + ans + '개입니다.',
          parentTip: '낱개 개수가 아닌 “10개씩 묶음이 몇 묶음인지” 먼저 합쳐 세도록 이끌어 주세요.'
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
          hints: [
            '왼쪽 긴 막대는 10개씩 묶음, 오른쪽 작은 네모는 낱개예요.',
            '10개씩 묶음이 ' + tens + '개(' + (tens * 10) + '), 낱개가 ' + ones + '개예요.',
            '모두 ' + ans + '이에요!'
          ],
          explanation: '10이 ' + tens + '개, 1이 ' + ones + '개이므로 ' + ans + '(' + ko.readNumber(ans) + ')입니다.',
          parentTip: '묶음은 십의 자리, 낱개는 일의 자리에 각각 적어 두 자리 수를 만들게 하세요.'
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
        const askRead = rng.bool();
        if (askRead) {
          const useNative = rng.bool();
          const correct = useNative ? ko.native(n) : ko.readNumber(n);
          const fn = useNative ? ko.native : ko.readNumber;
          const cands = [
            fn(swap !== n ? swap : tens * 10 + ((ones % 9) + 1)),
            fn((tens === 9 ? 8 : tens + 1) * 10 + ones),
            fn((tens === 6 ? 7 : tens - 1) * 10 + ones),
            fn(tens * 10 + (ones === 9 ? 8 : ones + 1))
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
            hints: [
              n + '은 10이 ' + tens + '개, 1이 ' + ones + '개인 수예요.',
              '십의 자리 ' + tens + '부터 차례로 읽어요.',
              '정답은 ‘' + correct + '’이에요!'
            ],
            explanation: n + '은 ‘' + ko.readNumber(n) + '’ 또는 ‘' + ko.native(n) + '’이라고 읽습니다.',
            parentTip: '십의 자리와 일의 자리를 거꾸로 읽지 않도록 앞자리부터 짚어 읽게 해 주세요.'
          };
        } else {
          const word = rng.bool() ? ko.readNumber(n) : ko.native(n);
          const cands = [
            String(swap !== n ? swap : tens * 10 + ((ones % 9) + 1)),
            String((tens === 9 ? 8 : tens + 1) * 10 + ones),
            String((tens === 6 ? 7 : tens - 1) * 10 + ones),
            String(tens * 10 + (ones === 9 ? 8 : ones + 1))
          ];
          return {
            fp: 'u12_2_rw_w_' + n + '_' + word,
            lessonId: (ctx && ctx.lessonId) || '1-2-u1-l2',
            sourceTag: '교과서 개념',
            prompt: '‘<b>' + word + '</b>’' + ko.j(word, '을/를') + ' 숫자로 바르게 쓴 것을 고르세요.',
            speechText: word + '을 숫자로 바르게 쓴 것을 골라 보세요.',
            visual: { type: 'formula-card', html: '<b>' + word + '</b>' },
            inputType: 'choice',
            choices: uniqueChoices(rng, String(n), cands),
            answer: String(n),
            answerDisplay: String(n),
            hints: [
              '10이 몇 개, 1이 몇 개인지 생각해 보세요.',
              '10이 ' + tens + '개, 1이 ' + ones + '개예요.',
              '숫자로 쓰면 ' + n + '이에요!'
            ],
            explanation: '‘' + word + '’은 10이 ' + tens + '개, 1이 ' + ones + '개이므로 ' + n + '입니다.',
            parentTip: '고유어 읽기(예순둘 등)를 보고도 62로 바로 떠올릴 수 있게 연습해 주세요.'
          };
        }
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
            prompt: '10이 <b>' + tens + '개</b>, 1이 <b>' + ones + '개</b>인 수는 얼마일까요?',
            speechText: '10이 ' + tens + '개, 1이 ' + ones + '개인 수는 얼마인가요?',
            inputType: 'keypad',
            answer: String(n),
            answerDisplay: String(n),
            hints: [
              '10이 ' + tens + '개이면 ' + (tens * 10) + '이에요.',
              (tens * 10) + '에 낱개 ' + ones + '을 더하면 돼요.',
              '정답은 ' + n + '이에요!'
            ],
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
            hints: [
              '10개씩 묶음의 수는 앞자리(십의 자리) 숫자예요.',
              n + '에서 앞자리 숫자를 찾아보세요.',
              '10개씩 묶음은 ' + tens + '개예요!'
            ],
            explanation: n + '은 10이 ' + tens + '개, 1이 ' + ones + '개인 수이므로 10개씩 묶음은 ' + tens + '개입니다.',
            parentTip: '십의 자리 숫자 ' + tens + '은 그냥 ' + tens + '이 아니라 ' + (tens * 10) + '을 나타낸다는 것도 함께 짚어 주세요.'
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
            hints: [
              '낱개의 수는 뒷자리(일의 자리) 숫자예요.',
              n + '에서 뒷자리 숫자를 찾아보세요.',
              '낱개는 ' + ones + '개예요!'
            ],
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
        const item = rng.pick(['사탕', '초콜릿', '사과', '귤', '구슬']);
        return {
          fp: 'u12_2_tos_' + tens + '_' + ones + '_' + item,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l2',
          sourceTag: '수학익힘 유형',
          prompt: name + ko.j(name, '이/가') + ' ' + item + '을 10개씩 <b>' + tens + '봉지</b>에 담았더니 <b>' + ones + '개</b>가 남았습니다. ' + item + '은 모두 몇 개일까요?',
          speechText: name + '가 ' + item + '을 10개씩 ' + tens + '봉지에 담았더니 ' + ones + '개가 남았습니다. 모두 몇 개인가요?',
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            '10개씩 ' + tens + '봉지는 몇 개인지 먼저 세어 보세요.',
            (tens * 10) + '개에 남은 낱개 ' + ones + '개를 더해요.',
            '모두 ' + ans + '개예요!'
          ],
          explanation: '10개씩 ' + tens + '봉지는 ' + (tens * 10) + '개이고, 낱개 ' + ones + '개가 더 있으므로 모두 ' + ans + '개입니다.',
          parentTip: '‘봉지·상자·묶음’ 같은 말이 나오면 10개씩 묶음인지 확인하도록 도와주세요.'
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
        const newTens = tens + 1;
        const newOnes = ones - 10;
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
            '낱개가 10개보다 많아요! 낱개 10개를 모으면 10개씩 묶음 1개가 돼요.',
            '10개씩 묶음은 ' + newTens + '개가 되고, 남은 낱개는 ' + newOnes + '개예요.',
            '따라서 모두 ' + ans + '이에요!'
          ],
          explanation: '낱개 ' + ones + '개 중 10개를 10개씩 묶음 1개로 바꾸면 10이 ' + newTens + '개, 1이 ' + newOnes + '개이므로 ' + ans + '입니다.',
          parentTip: '낱개가 10개 이상일 때는 10개를 먼저 묶어서 묶음 수를 1 늘리는 연습을 해 보세요.'
        };
      }
    },

    /* ================================================================
       3차시 (1-2-u1-l3): 수의 순서를 알아볼까요
       ================================================================ */
    {
      id: 'u12_3_lv1_chart_blank',
      lessonIds: ['1-2-u1-l3'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const startRow = rng.pick([51, 61, 71]);
        const endRow = startRow + 29;
        const target = rng.int(startRow + 1, endRow - 1);
        return {
          fp: 'u12_3_cb_' + startRow + '_' + target,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l3',
          sourceTag: '교과서 개념',
          prompt: '수 배열표에서 <b>색칠된 빈칸</b>에 알맞은 수는 얼마일까요?',
          speechText: '수 배열표에서 색칠된 빈칸에 알맞은 수를 써 보세요.',
          visual: { type: 'hundred-chart', from: startRow, to: endRow, blanks: [target], highlight: [target] },
          inputType: 'keypad',
          answer: String(target),
          answerDisplay: String(target),
          hints: [
            '빈칸 바로 앞의 수나 바로 뒤의 수를 살펴보세요.',
            (target - 1) + ' 다음 수이고, ' + (target + 1) + ' 바로 앞의 수예요.',
            '빈칸에 알맞은 수는 ' + target + '이에요!'
          ],
          explanation: (target - 1) + '보다 1 큰 수이자 ' + (target + 1) + '보다 1 작은 수는 ' + target + '입니다.',
          parentTip: '앞뒤 수(1 차이)뿐 아니라 위아래 수(10 차이)로도 맞는지 확인해 보게 하세요.'
        };
      }
    },
    {
      id: 'u12_3_lv1_one_more_less',
      lessonIds: ['1-2-u1-l3'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const mid = rng.int(55, 97);
        const pos = rng.int(0, 2);
        const seq = [mid - 1, mid, mid + 1];
        const ans = seq[pos];
        const cells = seq.map(function (v, i) { return i === pos ? null : v; });
        return {
          fp: 'u12_3_oml_' + mid + '_' + pos,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l3',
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
          parentTip: '‘1만큼 더 큰 수’와 ‘1만큼 더 작은 수’를 번갈아 물어보며 수 감각을 키워 주세요.'
        };
      }
    },
    {
      id: 'u12_3_lv2_skip_count',
      lessonIds: ['1-2-u1-l3'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const step = rng.pick([2, 5, 10]);
        const maxStart = 99 - step * 3;
        const start = rng.int(50, maxStart);
        const seq = [start, start + step, start + 2 * step, start + 3 * step];
        const blankIdx = rng.int(1, 3);
        const ans = seq[blankIdx];
        const cells = seq.map(function (v, i) { return i === blankIdx ? null : v; });
        return {
          fp: 'u12_3_sc_' + step + '_' + start + '_' + blankIdx,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l3',
          sourceTag: '수학익힘 유형',
          prompt: '<b>' + step + '씩</b> 뛰어 세기 할 때, 빈칸에 알맞은 수는 얼마일까요?',
          speechText: step + '씩 뛰어 세기 할 때, 빈칸에 알맞은 수를 써 보세요.',
          visual: { type: 'number-strip', cells: cells },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '오른쪽으로 갈수록 ' + step + '씩 커져요.',
            seq[blankIdx - 1] + '에서 ' + step + '만큼 더 세어 보세요.',
            '정답은 ' + ans + '이에요!'
          ],
          explanation: step + '씩 뛰어 세면 ' + seq.join(', ') + '이므로 빈칸에는 ' + ans + '이 들어갑니다.',
          parentTip: '2씩, 5씩, 10씩 뛰어 세기는 앞으로 배울 덧셈과 곱셈의 바탕이 됩니다.'
        };
      }
    },
    {
      id: 'u12_3_lv2_chart_neighbor',
      lessonIds: ['1-2-u1-l3'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const startRow = rng.pick([51, 61]);
        const endRow = startRow + 39;
        const base = rng.int(startRow + 10, endRow - 10);
        const delta = rng.pick([-10, 10, -1, 1]);
        const ans = base + delta;
        const dirWord = delta === 10 ? '10만큼 더 큰 수' : (delta === -10 ? '10만큼 더 작은 수' : (delta === 1 ? '1만큼 더 큰 수' : '1만큼 더 작은 수'));
        return {
          fp: 'u12_3_cn_' + base + '_' + delta,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l3',
          sourceTag: '수학익힘 유형',
          prompt: '수 배열표에서 <b>' + base + '</b>보다 <b>' + dirWord + '</b>는 얼마일까요?',
          speechText: '수 배열표에서 ' + base + '보다 ' + dirWord + '는 얼마인가요?',
          visual: { type: 'hundred-chart', from: startRow, to: endRow, highlight: [base] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            Math.abs(delta) === 10 ? '10 차이는 수 배열표에서 바로 위나 아래 칸이에요.' : '1 차이는 수 배열표에서 바로 왼쪽이나 오른쪽 칸이에요.',
            base + '에서 ' + (delta > 0 ? (delta === 10 ? '아래로 1칸' : '오른쪽으로 1칸') : (delta === -10 ? '위로 1칸' : '왼쪽으로 1칸')) + ' 이동해 보세요.',
            '정답은 ' + ans + '이에요!'
          ],
          explanation: base + '보다 ' + dirWord + '는 ' + ans + '입니다.',
          parentTip: '수 배열표에서 위아래는 10 차이, 양옆은 1 차이라는 규칙을 눈으로 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_3_lv3_skip_count_steps',
      lessonIds: ['1-2-u1-l3'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const step = rng.pick([2, 5, 10]);
        const times = step === 10 ? rng.int(2, 4) : rng.int(3, 5);
        const maxStart = 99 - step * times;
        const start = rng.int(50, maxStart);
        const ans = start + step * times;
        const seq = [];
        for (let i = 1; i <= times; i++) seq.push(start + step * i);
        return {
          fp: 'u12_3_scs_' + start + '_' + step + '_' + times,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l3',
          sourceTag: '응용',
          prompt: '<b>' + start + '</b>부터 <b>' + step + '씩 ' + times + '번</b> 뛰어 센 수는 얼마일까요?',
          speechText: start + '부터 ' + step + '씩 ' + times + '번 뛰어 센 수는 얼마인가요?',
          visual: { type: 'clue-box', title: '뛰어 세기', clues: ['시작하는 수: <b>' + start + '</b>', '규칙: <b>' + step + '씩 ' + times + '번</b> 뛰어 세기'] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            start + '에서 ' + step + '씩 차례대로 세어 보세요.',
            '1번 뛰면 ' + seq[0] + ', 2번 뛰면 ' + seq[1] + '이에요.',
            times + '번 뛰어 센 수는 ' + ans + '이에요!'
          ],
          explanation: start + '부터 ' + step + '씩 ' + times + '번 뛰어 세면 ' + seq.join(' → ') + '이므로 ' + ans + '입니다.',
          parentTip: '손가락을 하나씩 펴며 ' + times + '번 세어 보는 습관을 들이면 실수를 줄일 수 있습니다.'
        };
      }
    },

    /* ================================================================
       4차시 (1-2-u1-l4): 100을 알아볼까요
       ================================================================ */
    {
      id: 'u12_4_lv1_make_100_tens',
      lessonIds: ['1-2-u1-l4'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const tens = rng.int(1, 9);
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
          hints: [
            '100은 10개씩 묶음이 모두 10개인 수예요.',
            '지금 ' + tens + '개가 있으니 10이 되려면 몇 개가 더 필요할까요?',
            ans + '개 더 필요해요!'
          ],
          explanation: '10개씩 묶음이 10개이면 100이므로 ' + tens + '개에서 ' + ans + '개가 더 필요합니다.',
          parentTip: '100을 “10개씩 10묶음”으로 이해하면 앞으로 나올 세 자리 수 개념도 쉬워집니다.'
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
        const target = rng.int(91, 100);
        return {
          fp: 'u12_4_hc_' + target,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l4',
          sourceTag: '교과서 개념',
          prompt: '수 배열표에서 <b>색칠된 빈칸</b>에 알맞은 수는 얼마일까요?',
          speechText: '수 배열표에서 색칠된 빈칸에 알맞은 수를 써 보세요.',
          visual: { type: 'hundred-chart', from: 71, to: 100, blanks: [target], highlight: [target] },
          inputType: 'keypad',
          answer: String(target),
          answerDisplay: String(target),
          hints: [
            '수 배열표의 마지막 줄을 차례대로 세어 보세요.',
            target === 100 ? '99보다 1만큼 더 큰 수, 90보다 10만큼 더 큰 수예요.' : (target - 1) + ' 다음 수예요.',
            '빈칸에 알맞은 수는 ' + target + '이에요!'
          ],
          explanation: '수 배열표에서 빈칸의 위치에 알맞은 수는 ' + target + '입니다.',
          parentTip: '99 다음이 100이라는 점을 수 배열표의 맨 끝 칸으로 확인해 주세요.'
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
          hints: [
            '지금 10개씩 묶음이 9개, 낱개가 ' + ones + '개 있어요.',
            '낱개가 10개가 되면 새로운 10개씩 묶음 1개가 되어 100이 돼요.',
            ones + '개에 ' + ans + '개를 더하면 10개가 되므로 ' + ans + '개예요!'
          ],
          explanation: cur + '에서 100까지 세어 보면 ' + ans + '개 더 필요합니다.',
          parentTip: '10의 보수(1과 9, 2와 8, …)를 활용하면 ' + cur + '에서 100까지 몇 개 남았는지 바로 찾을 수 있어요.'
        };
      }
    },
    {
      id: 'u12_4_lv2_hundred_choice',
      lessonIds: ['1-2-u1-l4'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const base = rng.int(90, 99);
        const diff = 100 - base;
        const askRead = rng.bool() && base === 99;
        if (askRead) {
          const choices = rng.shuffle(['백', '십', '천', '구십구']);
          return {
            fp: 'u12_4_hc_read_100',
            lessonId: (ctx && ctx.lessonId) || '1-2-u1-l4',
            sourceTag: '수학익힘 유형',
            prompt: '99보다 1만큼 더 큰 수를 바르게 읽은 것은 어느 것일까요?',
            speechText: '99보다 1만큼 더 큰 수를 바르게 읽은 것을 골라 보세요.',
            inputType: 'choice',
            choices: choices,
            answer: '백',
            answerDisplay: '백',
            hints: [
              '99보다 1만큼 더 큰 수는 100이에요.',
              '100은 한 글자로 무엇이라고 읽나요?',
              '정답은 ‘백’이에요!'
            ],
            explanation: '99보다 1만큼 더 큰 수는 100이고, ‘백’이라고 읽습니다.',
            parentTip: '100은 ‘일백’이 아니라 ‘백’이라고 읽는다는 점을 짚어 주세요.'
          };
        }
        const cands = [diff + 1, diff + 2, diff === 1 ? 10 : diff - 1, diff + 10].map(String);
        return {
          fp: 'u12_4_hc_diff_' + base,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l4',
          sourceTag: '수학익힘 유형',
          prompt: '<b>100</b>은 <b>' + base + '</b>보다 얼마만큼 더 큰 수일까요?',
          speechText: '100은 ' + base + '보다 얼마만큼 더 큰 수인가요?',
          inputType: 'choice',
          choices: uniqueChoices(rng, String(diff), cands),
          answer: String(diff),
          answerDisplay: String(diff),
          hints: [
            base + '부터 100까지 1씩 세어 보세요.',
            '100이 되려면 ' + diff + '만큼 더 커야 해요.',
            '정답은 ' + diff + '이에요!'
          ],
          explanation: base + '부터 100까지 세어 보면 ' + diff + '만큼 더 큰 수입니다.',
          parentTip: '90보다 10 큰 수, 95보다 5 큰 수, 99보다 1 큰 수가 모두 100임을 함께 확인해 보세요.'
        };
      }
    },
    {
      id: 'u12_4_lv3_hundred_bundle_story',
      lessonIds: ['1-2-u1-l4'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const tens = rng.int(8, 9);
        const ones = rng.int(1, 9);
        const cur = tens * 10 + ones;
        const ans = 100 - cur;
        const item = rng.pick(['사탕', '구슬', '종이학', '스티커']);
        return {
          fp: 'u12_4_hbs_' + tens + '_' + ones + '_' + item,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l4',
          sourceTag: '응용',
          prompt: name + ko.j(name, '이/가') + ' ' + item + '을 10개씩 <b>' + tens + '묶음</b>과 낱개 <b>' + ones + '개</b> 가지고 있습니다. 모두 <b>100개</b>를 만들려면 몇 개가 더 필요할까요?',
          speechText: name + '가 ' + item + '을 10개씩 ' + tens + '묶음과 낱개 ' + ones + '개 가지고 있습니다. 모두 100개를 만들려면 몇 개가 더 필요한가요?',
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            '먼저 지금 가지고 있는 ' + item + '이 모두 몇 개인지 구해 보세요.',
            '지금 ' + cur + '개 있어요. 100까지 몇 개 더 모아야 할까요?',
            (tens === 8 ? '먼저 90까지 ' + (10 - ones) + '개, 거기서 100까지 10개 더 필요해서 ' : '') + ans + '개 더 필요해요!'
          ],
          explanation: '지금 가지고 있는 ' + item + '은 ' + cur + '개이므로 100개가 되려면 ' + ans + '개가 더 필요합니다.',
          parentTip: '80대 수에서 100을 만들 때는 먼저 다음 몇십(90)을 채우고 10을 더하는 순서로 생각하면 쉽습니다.'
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
          // 십의 자리가 같은 경우 자주 출제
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
            Math.floor(a / 10) === Math.floor(b / 10) ? '십의 자리가 같으므로 일의 자리 ' + (a % 10) + '과 ' + (b % 10) + '을 비교해요.' : '십의 자리 ' + Math.floor(a / 10) + '과 ' + Math.floor(b / 10) + '을 비교해요.',
            (a > b ? a : b) + '이(가) 더 크므로 ' + ans + '가 알맞아요!'
          ],
          explanation: a + '과 ' + b + '을 비교하면 ' + (a > b ? a + ' > ' + b : a + ' < ' + b) + '입니다.',
          parentTip: '부등호의 벌어진 쪽이 항상 더 큰 수를 향한다고 기억하게 해 주세요.'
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
          inputType: 'choice',
          choices: nums.map(String),
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '십의 자리 숫자를 먼저 비교해 보세요.',
            '십의 자리가 같다면 일의 자리 숫자를 비교해요.',
            '가장 ' + (askMax ? '큰' : '작은') + ' 수는 ' + ans + '이에요!'
          ],
          explanation: '네 수의 크기를 비교하면 가장 ' + (askMax ? '큰' : '작은') + ' 수는 ' + ans + '입니다.',
          parentTip: '십의 자리 숫자에 먼저 동그라미 표시를 하며 가장 큰 수나 작은 수를 찾게 해 보세요.'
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
        const t = rng.int(5, 9);
        const o = rng.int(1, 9);
        const leftVal = t * 10 + o;
        let rightVal = leftVal + rng.pick([-10, -3, -1, 1, 3, 10]);
        if (rightVal > 100) rightVal = leftVal - 2;
        if (rightVal < 50) rightVal = leftVal + 2;
        const leftTxt = '10이 ' + t + '개, 1이 ' + o + '개';
        const ans = leftVal > rightVal ? '>' : '<';
        return {
          fp: 'u12_5_ce_' + leftVal + '_' + rightVal,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l5',
          sourceTag: '수학익힘 유형',
          prompt: '왼쪽과 오른쪽의 크기를 비교하여 알맞은 기호를 고르세요.',
          speechText: '10이 ' + t + '개, 1이 ' + o + '개인 수와 ' + rightVal + '의 크기를 비교해 보세요.',
          visual: { type: 'compare-box', left: leftTxt, right: String(rightVal) },
          inputType: 'compare',
          choices: ['>', '<'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '먼저 왼쪽이 나타내는 수가 얼마인지 구해 보세요.',
            '10이 ' + t + '개, 1이 ' + o + '개인 수는 ' + leftVal + '이에요.',
            leftVal + '과 ' + rightVal + '을 비교하면 ' + ans + '가 알맞아요!'
          ],
          explanation: '왼쪽 수는 ' + leftVal + '이므로 ' + leftVal + ' ' + ans + ' ' + rightVal + '입니다.',
          parentTip: '문장으로 적힌 수를 먼저 숫자로 바꾼 뒤 비교하도록 지도해 주세요.'
        };
      }
    },
    {
      id: 'u12_5_lv2_second_largest',
      lessonIds: ['1-2-u1-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const nums = [];
        while (nums.length < 4) {
          const v = rng.int(52, 99);
          if (nums.indexOf(v) === -1) nums.push(v);
        }
        const sorted = nums.slice().sort(function (a, b) { return b - a; });
        const askSecondBig = rng.bool();
        const ans = askSecondBig ? sorted[1] : sorted[2];
        return {
          fp: 'u12_5_2nd_' + (askSecondBig ? 'b' : 's') + '_' + sorted.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l5',
          sourceTag: '수학익힘 유형',
          prompt: '다음 네 수 중에서 <b>두 번째로 ' + (askSecondBig ? '큰' : '작은') + ' 수</b>를 고르세요.',
          speechText: '다음 네 수 중에서 두 번째로 ' + (askSecondBig ? '큰' : '작은') + ' 수를 골라 보세요.',
          inputType: 'choice',
          choices: rng.shuffle(nums.map(String)),
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 네 수를 큰 수부터 차례대로 줄 세워 보세요.',
            '큰 수부터 차례대로 쓰면 ' + sorted.join(', ') + '이에요.',
            '두 번째로 ' + (askSecondBig ? '큰' : '작은') + ' 수는 ' + ans + '이에요!'
          ],
          explanation: '크기 순서대로 나열하면 ' + sorted.join(' > ') + '이므로 두 번째로 ' + (askSecondBig ? '큰' : '작은') + ' 수는 ' + ans + '입니다.',
          parentTip: '‘두 번째로 큰/작은 수’는 4개를 모두 순서대로 적은 뒤 고르면 실수하지 않아요.'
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
        const t = rng.int(6, 9);
        const o = rng.int(2, 7);
        const isGreater = rng.bool();
        if (isGreater) {
          const ans = o + 1;
          return {
            fp: 'u12_5_bdc_gt_' + t + '_' + o,
            lessonId: (ctx && ctx.lessonId) || '1-2-u1-l5',
            sourceTag: '응용',
            prompt: '부등호가 성립하도록 □ 안에 들어갈 수 있는 <b>가장 작은</b> 한 자리 수는 얼마일까요?',
            speechText: t + '십 네모가 ' + (t * 10 + o) + '보다 클 때, 네모 안에 들어갈 수 있는 가장 작은 수는 얼마인가요?',
            visual: { type: 'formula-card', html: '<b>' + t + '□ &gt; ' + (t * 10 + o) + '</b>' },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: [
              '두 수의 십의 자리가 ' + t + '로 같아요.',
              '수의 크기가 더 크려면 일의 자리 □가 ' + o + '보다 커야 해요.',
              o + '보다 큰 수 중 가장 작은 수는 ' + ans + '이에요!'
            ],
            explanation: '십의 자리가 같으므로 일의 자리 □ > ' + o + '이어야 합니다. 가장 작은 수는 ' + ans + '입니다.',
            parentTip: '부등호 방향을 먼저 확인한 뒤 □에 들어갈 수 있는 수들을 모두 말해 보게 하세요.'
          };
        } else {
          const ans = o - 1;
          return {
            fp: 'u12_5_bdc_lt_' + t + '_' + o,
            lessonId: (ctx && ctx.lessonId) || '1-2-u1-l5',
            sourceTag: '응용',
            prompt: '부등호가 성립하도록 □ 안에 들어갈 수 있는 <b>가장 큰</b> 한 자리 수는 얼마일까요?',
            speechText: t + '십 네모가 ' + (t * 10 + o) + '보다 작을 때, 네모 안에 들어갈 수 있는 가장 큰 수는 얼마인가요?',
            visual: { type: 'formula-card', html: '<b>' + t + '□ &lt; ' + (t * 10 + o) + '</b>' },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: [
              '두 수의 십의 자리가 ' + t + '로 같아요.',
              '수의 크기가 더 작으려면 일의 자리 □가 ' + o + '보다 작아야 해요.',
              o + '보다 작은 수 중 가장 큰 수는 ' + ans + '이에요!'
            ],
            explanation: '십의 자리가 같으므로 일의 자리 □ < ' + o + '이어야 합니다. 가장 큰 수는 ' + ans + '입니다.',
            parentTip: '‘가장 작은 수’인지 ‘가장 큰 수’인지 문제 끝까지 꼼꼼히 읽게 해 주세요.'
          };
        }
      }
    },

    /* ================================================================
       6차시 (1-2-u1-l6): 짝수와 홀수를 알아볼까요
       ================================================================ */
    {
      id: 'u12_6_lv1_pair_objects',
      lessonIds: ['1-2-u1-l6'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const cnt = rng.int(6, 17);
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
            isEven ? '맨 아래 줄까지 남는 것 없이 딱 짝이 맞아요.' : '맨 아래 줄에 짝이 없는 1개가 남았어요.',
            '따라서 ' + cnt + '은 ' + ans + '예요!'
          ],
          explanation: cnt + '은 둘씩 짝 지었을 때 ' + (isEven ? '남는 것이 없으므로 짝수' : '1개가 남으므로 홀수') + '입니다.',
          parentTip: '처음에는 그림을 둘씩 동그라미로 묶어 보며 짝수와 홀수의 뜻을 몸으로 익히게 하세요.'
        };
      }
    },
    {
      id: 'u12_6_lv1_even_odd_choice',
      lessonIds: ['1-2-u1-l6'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const n = rng.int(20, 99);
        const ones = n % 10;
        const isEven = ones % 2 === 0;
        const ans = isEven ? '짝수' : '홀수';
        return {
          fp: 'u12_6_eo_' + n,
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
            '큰 수는 일의 자리 숫자만 보면 짝수인지 홀수인지 알 수 있어요.',
            n + '의 일의 자리 숫자는 ' + ones + '이에요.',
            ones + '은 ' + ans + '이므로 ' + n + '도 ' + ans + '예요!'
          ],
          explanation: n + '의 일의 자리 숫자가 ' + ones + '이므로 ' + ans + '입니다.',
          parentTip: '두 자리 수에서는 십의 자리가 아니라 일의 자리(끝자리) 숫자로 짝수·홀수를 가려요.'
        };
      }
    },
    {
      id: 'u12_6_lv2_pick_even_odd',
      lessonIds: ['1-2-u1-l6'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const findEven = rng.bool();
        const target = rng.int(20, 99);
        const ans = (target % 2 === 0) === findEven ? target : (target === 99 ? 98 : target + 1);
        const others = [];
        while (others.length < 3) {
          const v = rng.int(20, 99);
          if ((v % 2 === 0) !== findEven && others.indexOf(v) === -1) others.push(v);
        }
        const choices = rng.shuffle([ans].concat(others).map(String));
        const label = findEven ? '짝수' : '홀수';
        return {
          fp: 'u12_6_peo_' + label + '_' + ans + '_' + others.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l6',
          sourceTag: '수학익힘 유형',
          prompt: '다음 네 수 중에서 <b>' + label + '</b>를 찾아 고르세요.',
          speechText: '다음 네 수 중에서 ' + label + '를 찾아 골라 보세요.',
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '각 수의 일의 자리 숫자를 살펴보세요.',
            findEven ? '일의 자리 숫자가 0, 2, 4, 6, 8인 수가 짝수예요.' : '일의 자리 숫자가 1, 3, 5, 7, 9인 수가 홀수예요.',
            label + '는 ' + ans + '이에요!'
          ],
          explanation: '일의 자리 숫자가 ' + (ans % 10) + '인 ' + ans + '이(가) ' + label + '입니다.',
          parentTip: '특히 끝자리가 0인 수(60, 70 등)도 짝수라는 것을 꼭 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_lv2_count_even_odd',
      lessonIds: ['1-2-u1-l6'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const nums = [];
        while (nums.length < 5) {
          const v = rng.int(21, 99);
          if (nums.indexOf(v) === -1) nums.push(v);
        }
        const countEven = rng.bool();
        const matched = nums.filter(function (v) { return (v % 2 === 0) === countEven; });
        const label = countEven ? '짝수' : '홀수';
        return {
          fp: 'u12_6_ceo_' + (countEven ? 'e' : 'o') + '_' + nums.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l6',
          sourceTag: '수학익힘 유형',
          prompt: '다음 수 중에서 <b>' + label + '</b>는 모두 몇 개일까요?',
          speechText: '다음 수 중에서 ' + label + '는 모두 몇 개인가요?',
          visual: { type: 'digit-cards', cards: nums.map(String) },
          inputType: 'keypad',
          answer: String(matched.length),
          answerDisplay: matched.length + '개',
          answerUnit: '개',
          hints: [
            '카드에 적힌 수의 일의 자리를 하나씩 확인해 보세요.',
            countEven ? '끝자리가 0, 2, 4, 6, 8인 카드를 세어요.' : '끝자리가 1, 3, 5, 7, 9인 카드를 세어요.',
            label + '는 모두 ' + matched.length + '개예요!'
          ],
          explanation: label + '는 ' + (matched.length ? matched.join(', ') + '으로 ' : '') + '모두 ' + matched.length + '개입니다.',
          parentTip: '각 수 아래에 짝/홀을 짧게 표시한 뒤 세면 빠뜨리지 않고 정확히 셀 수 있어요.'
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
        for (let x = a; x <= b; x++) {
          if ((x % 2 === 0) === countEven) list.push(x);
        }
        return {
          fp: 'u12_6_reo_' + a + '_' + b + '_' + (countEven ? 'e' : 'o'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l6',
          sourceTag: '응용',
          prompt: '<b>' + a + '</b>부터 <b>' + b + '</b>까지의 수 중에서 <b>' + label + '</b>는 모두 몇 개일까요?',
          speechText: a + '부터 ' + b + '까지의 수 중에서 ' + label + '는 모두 몇 개인가요?',
          inputType: 'keypad',
          answer: String(list.length),
          answerDisplay: list.length + '개',
          answerUnit: '개',
          hints: [
            a + '부터 ' + b + '까지 수를 차례대로 써 보세요.',
            '짝수와 홀수는 번갈아 나와요. ' + label + '만 골라 동그라미 해 보세요.',
            label + '는 ' + list.join(', ') + '으로 모두 ' + list.length + '개예요!'
          ],
          explanation: a + '부터 ' + b + '까지 ' + label + '는 ' + list.join(', ') + '이므로 모두 ' + list.length + '개입니다.',
          parentTip: '“A부터 B까지”라고 하면 A와 B도 포함해서 세어야 한다는 점을 짚어 주세요.'
        };
      }
    },

    /* ================================================================
       7차시 (1-2-u1-l7): 100까지의 수 문제를 해결해 볼까요
       ================================================================ */
    {
      id: 'u12_7_lv1_mixed_tens_neighbor',
      lessonIds: ['1-2-u1-l7'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const tens = rng.int(6, 9);
        const ones = rng.int(1, 8);
        const base = tens * 10 + ones;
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
          hints: [
            '먼저 그림이 나타내는 두 자리 수를 읽어 보세요.',
            '그림이 나타내는 수는 ' + base + '이에요.',
            base + '보다 1만큼 더 ' + (more ? '큰' : '작은') + ' 수는 ' + ans + '이에요!'
          ],
          explanation: '그림이 나타내는 수는 ' + base + '이고, 이 수보다 1만큼 더 ' + (more ? '큰' : '작은') + ' 수는 ' + ans + '입니다.',
          parentTip: '그림을 수로 읽는 것과 1 큰/작은 수를 찾는 두 단계를 차근차근 연결하게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_7_lv1_chart_review',
      lessonIds: ['1-2-u1-l7'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const startRow = rng.pick([61, 71]);
        const endRow = 100;
        const target = rng.int(startRow + 2, 99);
        return {
          fp: 'u12_7_cr_' + startRow + '_' + target,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l7',
          sourceTag: '교과서 개념',
          prompt: '수 배열표를 보고 <b>색칠된 빈칸</b>에 알맞은 수를 써 보세요.',
          speechText: '수 배열표를 보고 색칠된 빈칸에 알맞은 수를 써 보세요.',
          visual: { type: 'hundred-chart', from: startRow, to: endRow, blanks: [target], highlight: [target] },
          inputType: 'keypad',
          answer: String(target),
          answerDisplay: String(target),
          hints: [
            '빈칸의 왼쪽 수(' + (target - 1) + ')나 위쪽 수(' + (target - 10) + ')를 살펴보세요.',
            (target - 1) + '보다 1 큰 수예요.',
            '정답은 ' + target + '이에요!'
          ],
          explanation: (target - 1) + ' 다음 수이므로 빈칸에 알맞은 수는 ' + target + '입니다.',
          parentTip: '수 배열표에서 가로·세로 규칙을 이용하면 빈칸을 금방 찾을 수 있어요.'
        };
      }
    },
    {
      id: 'u12_7_lv2_digit_cards_2',
      lessonIds: ['1-2-u1-l7'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const a = rng.int(1, 8);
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
          hints: [
            '두 자리 수에서는 십의 자리 숫자가 크기를 결정해요.',
            askMax ? '십의 자리에 더 큰 숫자 ' + b + '를 놓아요.' : '십의 자리에 더 작은 숫자 ' + a + '를 놓아요.',
            '만들 수 있는 가장 ' + (askMax ? '큰' : '작은') + ' 수는 ' + ans + '이에요!'
          ],
          explanation: '십의 자리에 ' + (askMax ? b : a) + ', 일의 자리에 ' + (askMax ? a : b) + '를 놓으면 ' + ans + '입니다.',
          parentTip: '두 수 카드로 만들 수 있는 두 자리 수 두 개를 모두 적어 본 뒤 비교하게 해 보세요.'
        };
      }
    },
    {
      id: 'u12_7_lv2_story_who_more',
      lessonIds: ['1-2-u1-l7'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const n1 = rng.pick(NAMES);
        let n2 = rng.pick(NAMES);
        while (n2 === n1) n2 = rng.pick(NAMES);
        const t1 = rng.int(6, 9);
        const o1 = rng.int(1, 9);
        const v1 = t1 * 10 + o1;
        let v2 = v1 + rng.pick([-11, -3, 3, 11]);
        if (v2 > 99) v2 = v1 - 4;
        if (v2 < 51) v2 = v1 + 4;
        const askMore = rng.bool();
        const ans = askMore ? (v1 > v2 ? n1 : n2) : (v1 < v2 ? n1 : n2);
        return {
          fp: 'u12_7_swm_' + v1 + '_' + v2 + '_' + (askMore ? 'm' : 'l') + '_' + n1 + '_' + n2,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l7',
          sourceTag: '수학익힘 유형',
          prompt: n1 + ko.j(n1, '은/는') + ' 색종이를 10장씩 <b>' + t1 + '묶음</b>과 낱개 <b>' + o1 + '장</b> 가지고 있고, ' + n2 + ko.j(n2, '은/는') + ' <b>' + v2 + '장</b> 가지고 있습니다. 누가 더 ' + (askMore ? '많이' : '적게') + ' 가지고 있을까요?',
          speechText: n1 + '는 색종이를 10장씩 ' + t1 + '묶음과 낱개 ' + o1 + '장, ' + n2 + '는 ' + v2 + '장 가지고 있습니다. 누가 더 ' + (askMore ? '많이' : '적게') + ' 가지고 있을까요?',
          inputType: 'choice',
          choices: rng.shuffle([n1, n2]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            n1 + '의 색종이가 모두 몇 장인지 먼저 구해 보세요.',
            n1 + '는 ' + v1 + '장, ' + n2 + '는 ' + v2 + '장 가지고 있어요.',
            '더 ' + (askMore ? '많이' : '적게') + ' 가지고 있는 사람은 ' + ans + '이에요!'
          ],
          explanation: n1 + '는 ' + v1 + '장, ' + n2 + '는 ' + v2 + '장이므로 더 ' + (askMore ? '많이' : '적게') + ' 가진 사람은 ' + ans + '입니다.',
          parentTip: '묶음과 낱개로 된 수를 먼저 두 자리 수로 바꾼 뒤 비교하는 연습이 중요합니다.'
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
        if (mode === 'same') {
          ones = tens;
          clue3 = '십의 자리 숫자와 일의 자리 숫자가 같습니다.';
        } else if (mode === 'maxEven') {
          ones = 8;
          clue3 = '짝수이고, 일의 자리 숫자가 가장 큽니다.';
        } else if (mode === 'minOdd') {
          ones = 1;
          clue3 = '홀수이고, 일의 자리 숫자가 가장 작습니다.';
        } else {
          ones = rng.int(2, 8);
          clue3 = '일의 자리 숫자는 ' + (ones - 1) + '보다 1 큽니다.';
        }
        const ans = tens * 10 + ones;
        const low = tens * 10;
        const high = tens * 10 + 10;
        return {
          fp: 'u12_7_rn_' + mode + '_' + ans,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l7',
          sourceTag: '응용',
          prompt: '다음 설명에 알맞은 두 자리 수는 얼마일까요?',
          speechText: low + '보다 크고 ' + high + '보다 작은 수 중에서 조건에 맞는 두 자리 수를 찾아보세요.',
          visual: {
            type: 'clue-box',
            title: '수 수수께끼',
            clues: [
              '<b>' + low + '</b>보다 크고 <b>' + high + '</b>보다 작습니다.',
              clue3
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            low + '보다 크고 ' + high + '보다 작으므로 십의 자리 숫자는 ' + tens + '이에요.',
            '이제 두 번째 조건으로 일의 자리 숫자를 찾아보세요.',
            '십의 자리가 ' + tens + ', 일의 자리가 ' + ones + '이므로 ' + ans + '이에요!'
          ],
          explanation: low + '과 ' + high + ' 사이의 수이므로 십의 자리는 ' + tens + '이고, 일의 자리는 ' + ones + '이므로 ' + ans + '입니다.',
          parentTip: '조건을 하나 읽을 때마다 가능한 수의 범위를 좁혀 나가는 연습을 해 보세요.'
        };
      }
    },

    /* ================================================================
       LV.4 심화 사고력 (5종 — 여러 차시에 연결)
       ================================================================ */
    {
      id: 'u12_2_lv4_digit_cards_zero',
      lessonIds: ['1-2-u1-l2', '1-2-u1-l5', '1-2-u1-l7'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const a = rng.int(1, 7);
        const b = rng.int(a + 1, 9);
        const cards = rng.shuffle([0, a, b]);
        const askMin = rng.bool();
        const ans = askMin ? a * 10 + 0 : b * 10 + a;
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
            askMin ? '0은 두 자리 수의 맨 앞(십의 자리)에 올 수 없어요!' : '십의 자리에 가장 큰 숫자를, 일의 자리에 두 번째로 큰 숫자를 놓아요.',
            askMin ? '0을 빼고 가장 작은 ' + a + '를 십의 자리에, 0을 일의 자리에 놓아요.' : '십의 자리에 ' + b + ', 일의 자리에 ' + a + '를 놓아요.',
            '정답은 ' + ans + '이에요!'
          ],
          explanation: askMin
            ? '0은 십의 자리에 올 수 없으므로 십의 자리에 ' + a + ', 일의 자리에 0을 놓은 ' + ans + '이 가장 작은 두 자리 수입니다.'
            : '가장 큰 수 ' + b + '를 십의 자리에, 다음 큰 수 ' + a + '를 일의 자리에 놓은 ' + ans + '이 가장 큰 두 자리 수입니다.',
          parentTip: '‘0은 맨 앞자리에 올 수 없다’는 규칙은 2·3학년 큰 수 단원에서도 계속 나오는 핵심 개념이에요.'
        };
      }
    },
    {
      id: 'u12_3_lv4_chart_jump_puzzle',
      lessonIds: ['1-2-u1-l3', '1-2-u1-l4'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const startRow = rng.pick([51, 61]);
        const r = rng.int(1, 3);
        const d = rng.int(1, 2);
        const startCol = rng.int(1, 9 - r);
        const startTens = Math.floor(startRow / 10) + rng.int(0, 1);
        const start = startTens * 10 + startCol;
        const ans = start + r + d * 10;
        return {
          fp: 'u12_4_cjp_' + start + '_' + r + '_' + d,
          lessonId: (ctx && ctx.lessonId) || '1-2-u1-l3',
          sourceTag: '★심화',
          prompt: '수 배열표에서 색칠된 수 <b>' + start + '</b>부터 <b>오른쪽으로 ' + r + '칸, 아래로 ' + d + '칸</b> 이동한 곳에 있는 수는 얼마일까요?',
          speechText: '수 배열표에서 ' + start + '부터 오른쪽으로 ' + r + '칸, 아래로 ' + d + '칸 내려간 곳에 있는 수는 얼마인가요?',
          visual: { type: 'hundred-chart', from: startRow, to: 100, highlight: [start] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '오른쪽으로 1칸 갈 때마다 1씩 커지고, 아래로 1칸 갈 때마다 10씩 커져요.',
            '오른쪽으로 ' + r + '칸 가면 ' + (start + r) + '이 되고, 거기서 아래로 ' + d + '칸 내려가요.',
            '도착한 칸의 수는 ' + ans + '이에요!'
          ],
          explanation: start + '에서 오른쪽으로 ' + r + '칸 가면 ' + (start + r) + ', 아래로 ' + d + '칸 내려가면 ' + (d * 10) + '이 더 커져 ' + ans + '입니다.',
          parentTip: '손가락으로 표를 직접 따라가며 1씩 커지는 방향(오른쪽)과 10씩 커지는 방향(아래쪽)을 익혀 보세요.'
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
        const c1 = rng.bool() ? (big + ko.j(big, '은/는') + ' ' + mid + '보다 많은 수를 가지고 있습니다.') : (mid + ko.j(mid, '은/는') + ' ' + big + '보다 적은 수를 가지고 있습니다.');
        const c2 = rng.bool() ? (small + ko.j(small, '은/는') + ' ' + mid + '보다 적은 수를 가지고 있습니다.') : (mid + ko.j(mid, '은/는') + ' ' + small + '보다 많은 수를 가지고 있습니다.');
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
          hints: [
            '가장 많은 쪽부터 차례대로 이름을 적어 보세요.',
            '크기 순서는 ' + big + ' > ' + mid + ' > ' + small + '이에요.',
            '가장 ' + (askBig ? '큰' : '작은') + ' 수를 가진 친구는 ' + ans + '이에요!'
          ],
          explanation: '세 친구를 큰 수부터 차례로 세우면 ' + big + ', ' + mid + ', ' + small + '이므로 정답은 ' + ans + '입니다.',
          parentTip: '세 사람의 이름을 큰 쪽에서 작은 쪽으로 한 줄로 적어 보면 헷갈리지 않아요.'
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
          hints: [
            label + '가 되려면 일의 자리(끝자리)에 ' + (wantEven ? '짝수' : '홀수') + ' 카드가 와야 해요.',
            '일의 자리에 ' + (ans % 10) + '을 놓고, 남은 카드 중 가장 ' + (askMax ? '큰' : '작은') + ' 수를 십의 자리에 놓아요.',
            '정답은 ' + ans + '이에요!'
          ],
          explanation: '일의 자리에 ' + (ans % 10) + '을 놓아 ' + label + '를 만들고, 십의 자리에 ' + Math.floor(ans / 10) + '을 놓으면 가장 ' + (askMax ? '큰' : '작은') + ' ' + label + '인 ' + ans + '이 됩니다.',
          parentTip: '짝수·홀수 조건이 있을 때는 먼저 일의 자리부터 정해 놓는 전략을 알려 주세요.'
        };
      }
    },
    {
      id: 'u12_7_lv4_count_digit_to100',
      lessonIds: ['1-2-u1-l3', '1-2-u1-l7'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const d = rng.int(2, 9);
        // 1~100 중 숫자 d가 들어가는 수: 일의 자리 10개(d,1d,...,9d) + 십의 자리 10개(d0..d9) - 겹침(dd) 1개 = 19개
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
            '일의 자리에 ' + d + '가 들어가는 수(' + d + ', 1' + d + ', 2' + d + ', …, 9' + d + ')는 모두 10개예요.',
            '십의 자리에 ' + d + '가 들어가는 수(' + d + '0, ' + d + '1, …, ' + d + '9)도 10개이지만 ' + d + d + '은 두 번 세었어요!',
            '10개와 10개에서 겹친 1개를 빼면 모두 19개예요!'
          ],
          explanation: '일의 자리에 ' + d + '가 있는 수 10개와 십의 자리에 ' + d + '가 있는 수 10개 중 ' + d + d + '이 한 번 겹치므로 모두 19개입니다.',
          parentTip: '아이와 함께 ' + d + '0부터 ' + d + '9까지를 먼저 적고, 나머지 끝자리가 ' + d + '인 수를 하나씩 세어 보면 쉽게 이해해요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('1-2-u1', templates);
})(window);
