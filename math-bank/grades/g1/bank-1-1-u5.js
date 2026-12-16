/* =========================================================
   grades/g1/bank-1-1-u5.js · 1학년 1학기 5단원 [50까지의 수] 문제은행
   - 2022 개정 1-1 교과서(104~133쪽) & 수학익힘(65~82쪽) 100% 준수
   - 8개 전 차시 × 4단계(개념·유형·응용·심화) 완전 커버 · 44종 파라미터 템플릿
   - 선행 금지: 50 초과의 수, 받아올림·받아내림 있는 계산, ×·÷ 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  MathBank.curriculum.registerUnit({
    id: '1-1-u5',
    semester: '1-1',
    semesterLabel: '1학년 1학기',
    num: 5,
    title: '50까지의 수',
    shortTitle: '5. 50까지의 수',
    emoji: '🔟',
    pages: '교과서 104~133쪽 · 익힘 65~82쪽',
    theme: { main: '#8B5CF6', dark: '#6D28D9', soft: '#F5F3FF', border: '#C4B5FD', light: '#EDE9FE' },
    summary: '10과 11~19를 배우고, 10개씩 묶어 세며 50까지의 수의 순서와 크기를 비교해요.',
    forbidden: '50 초과의 수, 받아올림 있는 계산 금지',
    ready: true,
    phase: 1,
    unitConcept: {
      title: '50까지의 수 핵심 정리',
      points: [
        '9보다 1만큼 더 큰 수는 <b>10</b>(십 / 열)이에요. 10개씩 묶음 1개와 낱개 4개면 <b>14</b>(십사 / 열넷)예요.',
        '10개씩 묶음이 2개, 3개, 4개, 5개이면 각각 <b>20, 30, 40, 50</b>(이십, 삼십, 사십, 오십)이에요.',
        '두 수의 크기를 비교할 때는 먼저 <b>10개씩 묶음(십의 자리)</b>을 비교하고, 같으면 <b>낱개(일의 자리)</b>를 비교해요.'
      ],
      example: {
        q: '10개씩 묶음 3개와 낱개 7개가 나타내는 수는?',
        step: '10개씩 묶음 3개는 30, 낱개 7개를 모으면 37이에요.',
        a: '37 (삼십칠 / 서른일곱)'
      }
    },
    lessons: [
      {
        id: '1-1-u5-l1', order: 1, title: '9 다음 수를 알아볼까요', pages: '교 108~111 · 익 66~67',
        summary: '9보다 1만큼 더 큰 수인 10을 알고 읽고 써요.',
        concept: {
          bullets: [
            '9보다 1만큼 더 큰 수를 <b>10</b>이라 쓰고, <b>십</b> 또는 <b>열</b>이라고 읽어요.',
            '10칸 틀을 모두 채우면 10개가 돼요.'
          ],
          exampleQ: '사과가 9개 있는데 1개를 더 놓으면 모두 몇 개일까요?',
          exampleSteps: ['9에서 1만큼 더 큰 수는 10이에요.'],
          exampleA: '10개'
        }
      },
      {
        id: '1-1-u5-l2', order: 2, title: '십몇을 알아볼까요', pages: '교 112~115 · 익 68~71',
        summary: '11부터 19까지의 수를 10개씩 묶음 1개와 낱개로 이해하고 읽고 써요.',
        concept: {
          bullets: [
            '10개씩 묶음 1개와 낱개 5개이면 <b>15</b>라 쓰고 <b>십오</b> 또는 <b>열다섯</b>이라고 읽어요.',
            '11, 12, 13, 14, 15, 16, 17, 18, 19를 십몇이라고 해요.'
          ],
          exampleQ: '10개씩 묶음 1개와 낱개 7개가 나타내는 수는?',
          exampleSteps: ['10과 7을 모으면 17이에요.', '십칠 또는 열일곱이라고 읽어요.'],
          exampleA: '17'
        }
      },
      {
        id: '1-1-u5-l3', order: 3, title: '모으기와 가르기를 해 볼까요', pages: '교 116~119 · 익 72~73',
        summary: '10을 두 수로 가르고 모으기, 10과 낱개로 십몇을 모으고 갈라요.',
        concept: {
          bullets: [
            '10을 두 수로 가르면 (1과 9), (2와 8), (3과 7), (4와 6), (5와 5)가 돼요.',
            '10과 4를 모으면 <b>14</b>가 되고, 16을 10과 <b>6</b>으로 가를 수 있어요.'
          ],
          exampleQ: '10을 3과 □로 가를 때 □ 안에 알맞은 수는?',
          exampleSteps: ['3과 7을 모으면 10이 돼요.'],
          exampleA: '7'
        }
      },
      {
        id: '1-1-u5-l4', order: 4, title: '10개씩 묶어 세어 볼까요', pages: '교 120~123 · 익 74~75',
        summary: '20, 30, 40, 50을 10개씩 묶음으로 세고 읽고 써요.',
        concept: {
          bullets: [
            '10개씩 묶음이 2개면 <b>20</b>(이십/스물), 3개면 <b>30</b>(삼십/서른), 4개면 <b>40</b>(사십/마흔), 5개면 <b>50</b>(오십/쉰)이에요.',
            '10, 20, 30, 40, 50 순서로 10씩 커져요.'
          ],
          exampleQ: '연필을 10자루씩 4묶음 모으면 모두 몇 자루일까요?',
          exampleSteps: ['10씩 4번 묶어 세면 10, 20, 30, 40이에요.'],
          exampleA: '40자루'
        }
      },
      {
        id: '1-1-u5-l5', order: 5, title: '50까지의 수를 세어 볼까요', pages: '교 124~127 · 익 76~77',
        summary: '10개씩 묶음과 낱개로 50까지의 몇십몇을 읽고 써요.',
        concept: {
          bullets: [
            '10개씩 묶음 3개와 낱개 6개이면 <b>36</b>이라 쓰고 <b>삼십육</b> 또는 <b>서른여섯</b>이라고 읽어요.',
            '48은 10개씩 묶음 <b>4개</b>와 낱개 <b>8개</b>로 이루어져 있어요.'
          ],
          exampleQ: '10개씩 묶음 2개와 낱개 9개가 나타내는 수는?',
          exampleSteps: ['묶음 2개는 20, 낱개 9개는 9이므로 29예요.'],
          exampleA: '29'
        }
      },
      {
        id: '1-1-u5-l6', order: 6, title: '50까지 수의 순서를 알아볼까요', pages: '교 128~129 · 익 78~79',
        summary: '수 배열표에서 50까지 수의 순서와 1만큼 더 큰 수, 1만큼 더 작은 수를 알아요.',
        concept: {
          bullets: [
            '수 배열표에서 오른쪽으로 1칸 가면 <b>1만큼 더 큰 수</b>, 왼쪽으로 1칸 가면 <b>1만큼 더 작은 수</b>예요.',
            '수 배열표에서 아래로 1칸 내려가면 <b>10만큼 더 큰 수</b>가 돼요.'
          ],
          exampleQ: '39보다 1만큼 더 큰 수는 얼마일까요?',
          exampleSteps: ['39 다음 수는 40이에요.'],
          exampleA: '40'
        }
      },
      {
        id: '1-1-u5-l7', order: 7, title: '수의 크기를 비교해 볼까요', pages: '교 130~131 · 익 80~81',
        summary: '50까지의 두 수의 크기를 비교하고 &gt;, &lt; 기호로 나타내요.',
        concept: {
          bullets: [
            '먼저 <b>10개씩 묶음의 수</b>를 비교해요. 묶음 수가 많은 쪽이 더 커요.',
            '10개씩 묶음 수가 같으면 <b>낱개 수</b>를 비교해요. (예: 38 &gt; 34)'
          ],
          exampleQ: '42와 39 중에서 더 큰 수는 어느 것일까요?',
          exampleSteps: ['42는 10개씩 묶음 4개, 39는 10개씩 묶음 3개예요.', '묶음 수가 4개로 더 많은 42가 더 커요.'],
          exampleA: '42'
        }
      },
      {
        id: '1-1-u5-l8', order: 8, title: '50까지의 수 문제를 해결해 볼까요', pages: '교 132~133 · 익 82',
        summary: '50까지의 수 개념을 활용해 여러 가지 문장제와 조건 문제를 해결해요.',
        concept: {
          bullets: [
            '물건의 수를 셀 때는 <b>10개씩 묶어서</b> 세면 빠르고 정확해요.',
            '조건에 맞는 수를 찾을 때는 10개씩 묶음과 낱개, 수의 순서와 크기를 차례로 확인해요.'
          ],
          exampleQ: '사탕 34개를 10개씩 상자에 담으면 몇 상자가 되고 몇 개가 남을까요?',
          exampleSteps: ['34는 10개씩 묶음 3개와 낱개 4개예요.'],
          exampleA: '3상자, 4개 남음'
        }
      }
    ]
  });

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
    { kind: 'balloon', name: '풍선', unit: '개' },
    { kind: 'crayon', name: '크레파스', unit: '개' },
    { kind: 'pencil', name: '연필', unit: '자루' },
    { kind: 'flower', name: '꽃', unit: '송이' }
  ];

  function uniqueChoices(rng, correct, candidates) {
    const set = [String(correct)];
    candidates.forEach(function (c) {
      const s = String(c);
      if (s && set.indexOf(s) === -1 && set.length < 4) set.push(s);
    });
    return rng.shuffle(set);
  }

  function pickTwoNames(rng) {
    const s = rng.sample(NAMES, 2);
    return [s[0], s[1]];
  }

  const templates = [
    /* ==================== L1: 9 다음 수를 알아볼까요 (10) ==================== */
    {
      id: 'u11_5_lv1_l1_count10',
      lessonIds: ['1-1-u5-l1'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const it = rng.pick(ITEMS);
        const mode = rng.pick(['objects', 'tenframe']);
        const visual = mode === 'objects'
          ? { type: 'count-objects', kind: it.kind, count: 10, perRow: 5, size: 'md' }
          : { type: 'ten-frame', filled: 10, total: 10, kind: it.kind };
        return {
          fp: 'u11_5_l1_c10_' + mode + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l1',
          sourceTag: '교과서 개념',
          prompt: ko.w(it.name, '이/가') + ' 모두 몇 ' + it.unit + '인지 세어 보세요.',
          speechText: ko.w(it.name, '이/가') + ' 모두 몇 ' + it.unit + '인지 세어 보세요.',
          visual: visual,
          inputType: 'keypad',
          answer: '10',
          answerDisplay: '10' + it.unit,
          answerUnit: it.unit,
          hints: [
            '윗줄에 5' + it.unit + ', 아랫줄에 5' + it.unit + '가 있어요.',
            '9 다음 수는 무엇일까요?',
            '모두 10' + it.unit + '예요!'
          ],
          explanation: '하나씩 세면 9 다음 수인 10' + it.unit + '입니다.',
          parentTip: '5개씩 두 줄로 묶어 보며 9보다 1 큰 수가 10임을 익히게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv1_l1_read10',
      lessonIds: ['1-1-u5-l1'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const it = rng.pick(ITEMS);
        const askType = rng.pick(['both', 'sino', 'native']);
        let prompt, speech, ans, cands;
        if (askType === 'both') {
          prompt = '그림의 수를 바르게 읽은 것을 모두 고른 것은 어느 것인가요?';
          speech = '그림이 나타내는 수 10을 바르게 읽은 것을 골라 보세요.';
          ans = '십, 열';
          cands = ['구, 아홉', '십, 아홉', '일영, 열', '팔, 여덟'];
        } else if (askType === 'sino') {
          prompt = '10을 <b>한자어</b>로 바르게 읽은 것은 어느 것인가요?';
          speech = '10을 바르게 읽은 것을 골라 보세요.';
          ans = '십';
          cands = ['구', '일영', '팔', '오'];
        } else {
          prompt = ko.w(it.name, '이/가') + ' 10' + it.unit + ' 있습니다. 수를 <b>고유어</b>로 바르게 읽은 것은?';
          speech = ko.w(it.name, '이/가') + ' 10' + it.unit + ' 있을 때, 10을 바르게 읽은 것을 골라 보세요.';
          ans = '열';
          cands = ['아홉', '여덟', '일곱', '스물'];
        }
        return {
          fp: 'u11_5_l1_r10_' + askType + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l1',
          sourceTag: '교과서 개념',
          prompt: prompt,
          speechText: speech,
          visual: { type: 'ten-frame', filled: 10, total: 10, kind: it.kind },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, cands),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '9 다음 수는 10이에요.',
            '10은 읽는 방법이 두 가지 있어요.',
            '10은 <b>십</b> 또는 <b>열</b>이라고 읽어요!'
          ],
          explanation: '10은 ‘십’ 또는 ‘열’이라고 읽습니다.',
          parentTip: '‘열 개’, ‘십 원’처럼 생활 속에서 두 가지 읽기 방법을 번갈아 사용해 보세요.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l1_strip10',
      lessonIds: ['1-1-u5-l1'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const start = rng.int(3, 6);
        const cells = [];
        for (let i = 0; i < 10 - start + 1; i++) cells.push(start + i);
        const blankOffset = rng.int(cells.length - 3, cells.length - 1);
        const ans = cells[blankOffset];
        cells[blankOffset] = null;
        return {
          fp: 'u11_5_l1_st_' + start + '_' + ans,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l1',
          sourceTag: '수학익힘 유형',
          prompt: '수의 순서를 보고 빈칸(<b>?</b>)에 알맞은 수를 써 보세요.',
          speechText: '수의 순서를 보고 빈칸에 알맞은 수를 구해 보세요.',
          visual: { type: 'number-strip', cells: cells, highlight: [blankOffset] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '앞에서부터 1씩 커지는 순서예요.',
            ans === 10 ? '9보다 1만큼 더 큰 수예요.' : (ans - 1) + ' 다음 수이자 ' + (ans + 1) + ' 바로 앞 수예요.',
            '정답은 ' + ans + '이에요!'
          ],
          explanation: '1씩 커지는 수의 순서에 따라 빈칸에 들어갈 수는 ' + ans + '입니다.',
          parentTip: '9 다음이 10임을 수 배열에서 자연스럽게 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l1_nine_next',
      lessonIds: ['1-1-u5-l1'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const it = rng.pick(ITEMS);
        const a = rng.int(6, 9);
        const add = rng.int(1, 10 - a);
        const ans = a + add;
        return {
          fp: 'u11_5_l1_nn_' + a + '_' + add + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l1',
          sourceTag: '수학익힘 유형',
          prompt: ko.w(name, '이가/가') + ' ' + it.name + ' ' + a + it.unit + '를 모았는데 ' + add + it.unit + '를 더 받았습니다. 모두 몇 ' + it.unit + '일까요?',
          speechText: ko.w(name, '이가/가') + ' ' + it.name + ' ' + a + it.unit + '에 ' + add + it.unit + '를 더 받으면 모두 몇 ' + it.unit + '인가요?',
          visual: { type: 'ten-frame', filled: a, total: 10, kind: it.kind },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + it.unit,
          answerUnit: it.unit,
          hints: [
            '처음에 ' + a + it.unit + '가 있어요.',
            a + '에서 ' + add + '만큼 더 세어 보세요.',
            a + ' + ' + add + ' = ' + ans + it.unit + '예요!'
          ],
          explanation: a + it.unit + '에 ' + add + it.unit + '를 더하면 ' + ans + it.unit + '입니다.',
          parentTip: '10칸 틀의 빈 칸을 손가락으로 짚으며 이어 세어 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_5_lv3_l1_fill_to10',
      lessonIds: ['1-1-u5-l1'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const it = rng.pick(ITEMS);
        const k = rng.int(1, 9);
        const ans = 10 - k;
        return {
          fp: 'u11_5_l1_f10_' + k + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l1',
          sourceTag: '응용',
          prompt: ko.w(name, '이가/가') + ' 10칸 틀에 ' + it.name + ' ' + k + it.unit + '를 놓았습니다. <b>10' + it.unit + '</b>가 되려면 몇 ' + it.unit + '를 더 놓아야 할까요?',
          speechText: '10칸 틀에 ' + ko.w(it.name, '이/가') + ' ' + k + it.unit + ' 놓여 있어요. 10' + it.unit + '가 되려면 몇 ' + it.unit + '를 더 놓아야 할까요?',
          visual: { type: 'ten-frame', filled: k, total: 10, kind: it.kind },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + it.unit,
          answerUnit: it.unit,
          hints: [
            '10칸 틀에서 비어 있는 칸의 수를 세어 보세요.',
            k + ' + □ = 10이에요.',
            '빈 칸이 ' + ans + '칸이므로 ' + ans + it.unit + '를 더 놓아야 해요!'
          ],
          explanation: '10칸 틀에서 ' + k + '칸이 채워져 있으므로 빈 칸은 ' + ans + '칸입니다. 따라서 ' + ans + it.unit + '를 더 놓아야 합니다.',
          parentTip: '‘10이 되려면 얼마가 더 필요할까?’를 10칸 틀의 빈 칸으로 직관적으로 보여 주세요.'
        };
      }
    },

    /* ==================== L2: 십몇을 알아볼까요 (11~19) ==================== */
    {
      id: 'u11_5_lv1_l2_tens_ones',
      lessonIds: ['1-1-u5-l2'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const o = rng.int(1, 9);
        const n = 10 + o;
        const showLabels = rng.bool();
        return {
          fp: 'u11_5_l2_to_' + n + '_' + (showLabels ? 1 : 0),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l2',
          sourceTag: '교과서 개념',
          prompt: '10개씩 묶음 1개와 낱개 ' + o + '개가 나타내는 수는 얼마일까요?',
          speechText: '10개씩 묶음 1개와 낱개 ' + o + '개가 나타내는 수는 얼마인가요?',
          visual: { type: 'tens-ones', tens: 1, ones: o, labels: showLabels },
          inputType: 'keypad',
          answer: String(n),
          answerDisplay: String(n),
          hints: [
            '10개씩 묶음 1개는 10이에요.',
            '10과 낱개 ' + o + '개를 모으면 얼마일까요?',
            '정답은 ' + n + '이에요!'
          ],
          explanation: '10개씩 묶음 1개(10)와 낱개 ' + o + '개를 모으면 ' + n + '입니다.',
          parentTip: '‘10개씩 묶음 1개와 낱개 몇 개’가 ‘십몇’이라는 말을 소리 내어 읽게 하세요.'
        };
      }
    },
    {
      id: 'u11_5_lv1_l2_read_teens',
      lessonIds: ['1-1-u5-l2'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const o = rng.int(1, 9);
        const n = 10 + o;
        const useNative = rng.bool();
        const ans = useNative ? ko.native(n) : ko.readNumber(n);
        const alt1 = useNative ? ko.native(10 + (o === 9 ? 8 : o + 1)) : ko.readNumber(10 + (o === 9 ? 8 : o + 1));
        const alt2 = useNative ? ko.native(10 + (o === 1 ? 2 : o - 1)) : ko.readNumber(10 + (o === 1 ? 2 : o - 1));
        const alt3 = useNative ? ('일' + ko.native(o)) : (ko.readNumber(o) + '십');
        return {
          fp: 'u11_5_l2_rt_' + n + '_' + (useNative ? 'nat' : 'sin'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l2',
          sourceTag: '교과서 개념',
          prompt: '모형이 나타내는 수를 바르게 읽은 것은 어느 것인가요?',
          speechText: '모형이 나타내는 수를 바르게 읽은 것을 골라 보세요.',
          visual: { type: 'tens-ones', tens: 1, ones: o, labels: true },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [alt1, alt2, alt3]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '10개씩 묶음 1개와 낱개 ' + o + '개이므로 ' + n + '이에요.',
            ko.w(n, '은/는') + ' ' + ko.readNumber(n) + ' 또는 ' + ko.native(n) + '이라고 읽어요.',
            '정답은 ' + ans + '이에요!'
          ],
          explanation: ko.w(n, '은/는') + ' ‘' + ko.readNumber(n) + '’ 또는 ‘' + ko.native(n) + '’이라고 읽습니다.',
          parentTip: '11~19는 ‘십몇(한자어)’과 ‘열몇(고유어)’ 두 가지로 모두 읽을 수 있어야 합니다.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l2_count_teens',
      lessonIds: ['1-1-u5-l2'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const it = rng.pick(ITEMS);
        const o = rng.int(1, 9);
        const n = 10 + o;
        return {
          fp: 'u11_5_l2_ct_' + n + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l2',
          sourceTag: '수학익힘 유형',
          prompt: ko.w(it.name, '을/를') + ' 10개씩 묶어 세어 보고, 모두 몇 ' + it.unit + '인지 써 보세요.',
          speechText: ko.w(it.name, '이/가') + ' 모두 몇 ' + it.unit + '인지 10개씩 묶어 세어 보세요.',
          visual: { type: 'count-objects', kind: it.kind, count: n, perRow: 5, size: 'sm' },
          inputType: 'keypad',
          answer: String(n),
          answerDisplay: n + it.unit,
          answerUnit: it.unit,
          hints: [
            '한 줄에 5' + it.unit + '씩 있으므로 두 줄이면 10' + it.unit + '예요.',
            '10' + it.unit + '씩 1묶음과 낱개 ' + o + it.unit + '가 있어요.',
            '모두 ' + n + it.unit + '예요!'
          ],
          explanation: '10개씩 묶어 세면 10과 ' + o + '이므로 모두 ' + n + it.unit + '입니다.',
          parentTip: '하나씩 처음부터 세지 말고 10개를 먼저 묶은 뒤 나머지 낱개만 세도록 지도해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l2_find_ones',
      lessonIds: ['1-1-u5-l2'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const o = rng.int(1, 9);
        const n = 10 + o;
        const askOnes = rng.bool();
        if (askOnes) {
          return {
            fp: 'u11_5_l2_fo_' + n + '_o',
            lessonId: (ctx && ctx.lessonId) || '1-1-u5-l2',
            sourceTag: '수학익힘 유형',
            prompt: '<b>' + n + '</b>' + ko.j(n, '은/는') + ' 10개씩 묶음 1개와 낱개 <b>□</b>개입니다. □ 안에 알맞은 수를 구해 보세요.',
            speechText: ko.w(n, '은/는') + ' 10개씩 묶음 1개와 낱개 몇 개인가요?',
            visual: { type: 'formula-card', html: '<b>' + n + '</b> = 10개씩 묶음 <b>1</b>개 + 낱개 <span class="inline-blank"></span>개' },
            inputType: 'keypad',
            answer: String(o),
            answerDisplay: String(o),
            hints: [
              ko.w(n, '은/는') + ' 10과 몇으로 이루어져 있나요?',
              '십의 자리 1은 10개씩 묶음 1개를 뜻해요.',
              '낱개는 ' + o + '개예요!'
            ],
            explanation: ko.w(n, '은/는') + ' 10개씩 묶음 1개와 낱개 ' + o + '개입니다.',
            parentTip: '두 자리 수에서 앞 숫자는 10개씩 묶음 수, 뒤 숫자는 낱개 수임을 확인해 주세요.'
          };
        }
        return {
          fp: 'u11_5_l2_fo_' + n + '_n',
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l2',
          sourceTag: '수학익힘 유형',
          prompt: '낱개 <b>' + o + '</b>개와 10개씩 묶음 <b>1</b>개를 모으면 얼마일까요?',
          speechText: '낱개 ' + o + '개와 10개씩 묶음 1개를 모으면 얼마인가요?',
          visual: { type: 'formula-card', html: '낱개 <b>' + o + '</b>개 + 10개씩 묶음 <b>1</b>개 = <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(n),
          answerDisplay: String(n),
          hints: [
            '순서에 속지 마세요! 10개씩 묶음이 몇 개인지 먼저 봐요.',
            '10개씩 묶음 1개(10)와 낱개 ' + o + '개를 모아요.',
            '정답은 ' + n + '이에요!'
          ],
          explanation: '10개씩 묶음 1개와 낱개 ' + o + '개를 모으면 ' + n + '입니다.',
          parentTip: '‘낱개’를 먼저 말하고 ‘10개씩 묶음’을 뒤에 말해도 자릿값 순서(십의 자리·일의 자리)는 같음을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv3_l2_teen_diff',
      lessonIds: ['1-1-u5-l2'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const pair = pickTwoNames(rng);
        const it = rng.pick(ITEMS);
        const o1 = rng.int(4, 9);
        const o2 = rng.int(1, o1 - 1);
        const n1 = 10 + o1;
        const n2 = 10 + o2;
        const diff = n1 - n2;
        return {
          fp: 'u11_5_l2_td_' + n1 + '_' + n2,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l2',
          sourceTag: '응용',
          prompt: ko.w(pair[0], '은/는') + ' ' + ko.w(it.name, '을/를') + ' 10개씩 1묶음과 낱개 ' + o1 + it.unit + ' 가지고 있고, ' + ko.w(pair[1], '은/는') + ' ' + n2 + it.unit + ' 가지고 있습니다. ' + ko.w(pair[0], '이가/가') + ' ' + pair[1] + '보다 몇 ' + it.unit + ' 더 많이 가지고 있나요?',
          speechText: ko.w(pair[0], '은/는') + ' 10개씩 1묶음과 낱개 ' + o1 + it.unit + ', ' + ko.w(pair[1], '은/는') + ' ' + n2 + it.unit + '를 가지고 있습니다. ' + ko.w(pair[0], '이가/가') + ' 몇 ' + it.unit + ' 더 많나요?',
          visual: { type: 'tens-ones', tens: 1, ones: o1, labels: true },
          inputType: 'keypad',
          answer: String(diff),
          answerDisplay: diff + it.unit,
          answerUnit: it.unit,
          hints: [
            ko.w(pair[0], '이가/가') + ' 가진 수는 10과 ' + o1 + '이므로 ' + n1 + it.unit + '예요.',
            '둘 다 10개씩 묶음 1개는 같으니까 낱개만 비교하면 돼요!',
            o1 + ' − ' + o2 + ' = ' + diff + it.unit + ' 더 많아요!'
          ],
          explanation: ko.w(pair[0], '은/는') + ' ' + n1 + it.unit + ', ' + ko.w(pair[1], '은/는') + ' ' + n2 + it.unit + '이므로 ' + ko.w(pair[0], '이가/가') + ' ' + diff + it.unit + ' 더 많이 가지고 있습니다.',
          parentTip: '10개씩 묶음이 같을 때는 낱개끼리만 빼서 차이를 쉽게 구할 수 있어요.'
        };
      }
    },

    /* ==================== L3: 모으기와 가르기를 해 볼까요 ==================== */
    {
      id: 'u11_5_lv1_l3_make10_pw',
      lessonIds: ['1-1-u5-l3'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(1, 9);
        const b = 10 - a;
        const leftBlank = rng.bool();
        return {
          fp: 'u11_5_l3_m10_' + a + '_' + (leftBlank ? 'L' : 'R'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l3',
          sourceTag: '교과서 개념',
          prompt: '10을 가르기 하려고 합니다. 빈칸(<b>?</b>)에 알맞은 수는 얼마일까요?',
          speechText: '10을 ' + (leftBlank ? b : a) + '과 어떤 수로 가를 수 있나요?',
          visual: { type: 'part-whole', whole: 10, a: leftBlank ? null : a, b: leftBlank ? b : null },
          inputType: 'keypad',
          answer: String(leftBlank ? a : b),
          answerDisplay: String(leftBlank ? a : b),
          hints: [
            '두 수를 모았을 때 10이 되어야 해요.',
            (leftBlank ? b : a) + '에 얼마를 더하면 10이 될까요?',
            '정답은 ' + (leftBlank ? a : b) + '이에요!'
          ],
          explanation: '10은 ' + a + '과 ' + b + '로 가를 수 있습니다.',
          parentTip: '10의 짝꿍 수(1-9, 2-8, 3-7, 4-6, 5-5)를 손가락으로 접어 보며 익히면 좋아요.'
        };
      }
    },
    {
      id: 'u11_5_lv1_l3_teen_pw',
      lessonIds: ['1-1-u5-l3'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const o = rng.int(1, 9);
        const n = 10 + o;
        const mode = rng.pick(['whole', 'a', 'b']);
        const ansVal = mode === 'whole' ? n : (mode === 'a' ? 10 : o);
        return {
          fp: 'u11_5_l3_tpw_' + n + '_' + mode,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l3',
          sourceTag: '교과서 개념',
          prompt: '모으기와 가르기 그림에서 빈칸(<b>?</b>)에 알맞은 수를 써 보세요.',
          speechText: '모으기와 가르기 그림의 빈칸에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'part-whole',
            whole: mode === 'whole' ? null : n,
            a: mode === 'a' ? null : 10,
            b: mode === 'b' ? null : o
          },
          inputType: 'keypad',
          answer: String(ansVal),
          answerDisplay: String(ansVal),
          hints: [
            '십몇은 10과 낱개로 이루어져 있어요.',
            mode === 'whole' ? '10과 ' + o + '을 모으면 얼마일까요?' : ko.w(n, '을/를') + ' 10과 낱개로 갈라 보세요.',
            '정답은 ' + ansVal + '이에요!'
          ],
          explanation: '10과 ' + o + '을 모으면 ' + n + '이 되고, ' + ko.w(n, '을/를') + ' 가르면 10과 ' + o + '이 됩니다.',
          parentTip: '10과 낱개로의 가르기·모으기는 앞으로 배울 받아올림 덧셈의 바탕이 됩니다.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l3_make10_pair',
      lessonIds: ['1-1-u5-l3'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(1, 9);
        const b = 10 - a;
        const ans = a + '와 ' + b;
        const it = rng.pick(ITEMS);
        const c1 = a + '와 ' + (b === 9 ? 8 : b + 1);
        const c2 = a + '와 ' + (b === 1 ? 2 : b - 1);
        const c3 = (a === 5 ? 4 : a + 1) + '와 ' + b;
        return {
          fp: 'u11_5_l3_mp_' + a + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l3',
          sourceTag: '수학익힘 유형',
          prompt: '모아서 <b>10</b>이 되는 두 수를 바르게 짝지은 것은 어느 것인가요?',
          speechText: '모아서 10이 되는 두 수를 바르게 짝지은 것을 골라 보세요.',
          visual: { type: 'ten-frame', filled: a, total: 10, kind: it.kind },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [c1, c2, c3]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '10칸 틀에 ' + a + '개가 채워져 있어요.',
            '빈 칸이 몇 칸인지 세어 보세요.',
            a + '와 ' + b + '를 모으면 10이 돼요!'
          ],
          explanation: a + '과 ' + b + '을 모으면 10이 됩니다.',
          parentTip: '그림의 채워진 칸과 빈 칸을 합쳐 항상 10이 됨을 눈으로 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l3_teen_split_calc',
      lessonIds: ['1-1-u5-l3'],
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const o = rng.int(1, 9);
        const n = 10 + o;
        const mode = rng.pick(['add', 'sub1', 'sub2', 'blank']);
        let html, speech, ans;
        if (mode === 'add') {
          html = '<b>10 + ' + o + ' =</b> <span class="inline-blank"></span>';
          speech = '10 더하기 ' + o + '은 얼마인가요?';
          ans = n;
        } else if (mode === 'sub1') {
          html = '<b>' + n + ' − ' + o + ' =</b> <span class="inline-blank"></span>';
          speech = n + ' 빼기 ' + o + '은 얼마인가요?';
          ans = 10;
        } else if (mode === 'sub2') {
          html = '<b>' + n + ' − 10 =</b> <span class="inline-blank"></span>';
          speech = n + ' 빼기 10은 얼마인가요?';
          ans = o;
        } else {
          html = '<b>10 +</b> <span class="inline-blank"></span> <b>= ' + n + '</b>';
          speech = '10 더하기 네모는 ' + n + '일 때 네모는 얼마인가요?';
          ans = o;
        }
        return {
          fp: 'u11_5_l3_sc_' + n + '_' + mode,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l3',
          sourceTag: '수학익힘 유형',
          prompt: '□ 안에 알맞은 수를 써넣으세요.',
          speechText: speech,
          visual: { type: 'formula-card', html: html },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            ko.w(n, '은/는') + ' 10과 ' + o + '으로 가를 수 있어요.',
            '모으기와 가르기를 떠올려 보세요.',
            '정답은 ' + ans + '이에요!'
          ],
          explanation: '10과 ' + o + '을 모으면 ' + n + '이므로 빈칸에 알맞은 수는 ' + ans + '입니다.',
          parentTip: '‘10 + 낱개’는 10의 자리에 1, 일의 자리에 낱개가 그대로 들어간다는 점을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv3_l3_two_step_10',
      lessonIds: ['1-1-u5-l3'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const it = rng.pick(ITEMS);
        const a = rng.int(3, 8);
        const b = 10 - a;
        const c = rng.int(1, 9 - b);
        const ans = b + c;
        return {
          fp: 'u11_5_l3_2s_' + a + '_' + c + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l3',
          sourceTag: '응용',
          prompt: ko.w(name, '이가/가') + ' ' + it.name + ' 10' + it.unit + '를 두 접시에 나누어 담았습니다. 첫째 접시에 ' + a + it.unit + '를 담고, 둘째 접시에 ' + c + it.unit + '를 더 올려놓았다면 둘째 접시에는 모두 몇 ' + it.unit + '가 있을까요?',
          speechText: it.name + ' 10' + it.unit + '를 나누어 첫째 접시에 ' + a + it.unit + '를 담고, 둘째 접시에 ' + c + it.unit + '를 더 놓으면 둘째 접시에는 몇 ' + it.unit + '가 될까요?',
          visual: { type: 'part-whole', whole: 10, a: a, b: null },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + it.unit,
          answerUnit: it.unit,
          hints: [
            '먼저 10을 ' + a + '과 □로 가르면 둘째 접시에 처음 담은 수를 알 수 있어요.',
            '둘째 접시에 처음 담은 수는 ' + b + it.unit + '예요.',
            b + ' + ' + c + ' = ' + ans + it.unit + '가 돼요!'
          ],
          explanation: '10을 ' + a + '과 ' + b + '로 가른 뒤 ' + c + '을 더하면 ' + b + ' + ' + c + ' = ' + ans + it.unit + '입니다.',
          parentTip: '문장을 두 단계로 끊어서 ① 둘째 접시에 처음 놓인 수 ② 더 놓은 뒤의 수를 차례로 구하게 하세요.'
        };
      }
    },

    /* ==================== L4: 10개씩 묶어 세어 볼까요 (20,30,40,50) ==================== */
    {
      id: 'u11_5_lv1_l4_tens_read',
      lessonIds: ['1-1-u5-l4'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const t = rng.int(1, 5);
        const val = t * 10;
        const askVal = rng.bool();
        if (askVal) {
          return {
            fp: 'u11_5_l4_tr_v_' + t,
            lessonId: (ctx && ctx.lessonId) || '1-1-u5-l4',
            sourceTag: '교과서 개념',
            prompt: '10개씩 묶음이 <b>' + t + '개</b>이면 얼마일까요?',
            speechText: '10개씩 묶음이 ' + t + '개이면 얼마인가요?',
            visual: { type: 'tens-ones', tens: t, ones: 0, labels: true },
            inputType: 'keypad',
            answer: String(val),
            answerDisplay: String(val),
            hints: [
              '10개씩 묶음 1개는 10이에요.',
              '10씩 ' + t + '번 뛰어 세어 보세요.',
              '정답은 ' + val + '이에요!'
            ],
            explanation: '10개씩 묶음 ' + t + '개는 ' + val + '입니다.',
            parentTip: '‘10개씩 묶음 1개=10, 2개=20, 3개=30, 4개=40, 5개=50’을 리듬감 있게 읽어 보세요.'
          };
        }
        return {
          fp: 'u11_5_l4_tr_b_' + t,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l4',
          sourceTag: '교과서 개념',
          prompt: '<b>' + val + '</b>은 10개씩 묶음이 몇 개인가요?',
          speechText: val + '은 10개씩 묶음이 몇 개인가요?',
          visual: { type: 'tens-ones', tens: t, ones: 0, labels: false },
          inputType: 'keypad',
          answer: String(t),
          answerDisplay: t + '개',
          answerUnit: '개',
          hints: [
            '그림에서 10개씩 묶음 막대가 몇 개인지 세어 보세요.',
            '10, 20, 30, 40, 50 중에서 ' + val + '은 몇 번째일까요?',
            t + '개예요!'
          ],
          explanation: val + '은 10개씩 묶음 ' + t + '개입니다.',
          parentTip: '십의 자리 숫자가 곧 10개씩 묶음의 개수임을 알려 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv1_l4_tens_name',
      lessonIds: ['1-1-u5-l4'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const t = rng.int(2, 5);
        const val = t * 10;
        const useNative = rng.bool();
        const ans = useNative ? ko.native(val) : ko.readNumber(val);
        const others = [2, 3, 4, 5].filter(function (x) { return x !== t; }).map(function (x) {
          return useNative ? ko.native(x * 10) : ko.readNumber(x * 10);
        });
        return {
          fp: 'u11_5_l4_tn_' + val + '_' + (useNative ? 'nat' : 'sin'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l4',
          sourceTag: '교과서 개념',
          prompt: '모형이 나타내는 수(<b>' + val + '</b>)를 바르게 읽은 것은 어느 것인가요?',
          speechText: val + '을 바르게 읽은 것을 골라 보세요.',
          visual: { type: 'tens-ones', tens: t, ones: 0, labels: true },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, others),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '10개씩 묶음이 ' + t + '개이므로 ' + val + '이에요.',
            val + '은 ' + ko.readNumber(val) + ' 또는 ' + ko.native(val) + '이라고 읽어요.',
            '정답은 ' + ans + '이에요!'
          ],
          explanation: val + '은 ‘' + ko.readNumber(val) + '’ 또는 ‘' + ko.native(val) + '’이라고 읽습니다.',
          parentTip: '20(스물), 30(서른), 40(마흔), 50(쉰)의 고유어 읽기도 꼭 함께 익혀 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l4_skip10_strip',
      lessonIds: ['1-1-u5-l4'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const up = rng.bool();
        const arr = up ? [10, 20, 30, 40, 50] : [50, 40, 30, 20, 10];
        const idx = rng.int(0, 4);
        const ans = arr[idx];
        arr[idx] = null;
        return {
          fp: 'u11_5_l4_ss_' + (up ? 'u' : 'd') + '_' + idx,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l4',
          sourceTag: '수학익힘 유형',
          prompt: '10씩 뛰어 센 수의 배열입니다. 빈칸(<b>?</b>)에 알맞은 수를 써 보세요.',
          speechText: '10씩 뛰어 센 수 배열에서 빈칸에 알맞은 수를 구해 보세요.',
          visual: { type: 'number-strip', cells: arr, highlight: [idx] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            up ? '오른쪽으로 갈수록 10씩 커져요.' : '오른쪽으로 갈수록 10씩 작아져요.',
            '10, 20, 30, 40, 50 순서를 떠올려 보세요.',
            '정답은 ' + ans + '이에요!'
          ],
          explanation: '10씩 ' + (up ? '커지는' : '작아지는') + ' 순서이므로 빈칸에 알맞은 수는 ' + ans + '입니다.',
          parentTip: '10씩 거꾸로 세기(50, 40, 30, 20, 10)도 함께 연습하면 수 감각이 탄탄해집니다.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l4_bundle_story',
      lessonIds: ['1-1-u5-l4'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const it = rng.pick(ITEMS);
        const t = rng.int(2, 5);
        const total = t * 10;
        const askBox = rng.bool();
        if (askBox) {
          return {
            fp: 'u11_5_l4_bs_b_' + t + '_' + it.kind,
            lessonId: (ctx && ctx.lessonId) || '1-1-u5-l4',
            sourceTag: '수학익힘 유형',
            prompt: ko.w(name, '이가/가') + ' ' + it.name + ' <b>' + total + it.unit + '</b>를 10' + it.unit + '씩 한 상자에 담으려고 합니다. 모두 몇 상자가 될까요?',
            speechText: it.name + ' ' + total + it.unit + '를 10' + it.unit + '씩 상자에 담으면 모두 몇 상자가 될까요?',
            visual: { type: 'tens-ones', tens: t, ones: 0, labels: false },
            inputType: 'keypad',
            answer: String(t),
            answerDisplay: t + '상자',
            answerUnit: '상자',
            hints: [
              total + '은 10개씩 묶음이 몇 개인지 생각해 보세요.',
              '10, 20, ..., ' + total + '까지 세어 보면 돼요.',
              t + '상자예요!'
            ],
            explanation: total + '은 10개씩 ' + t + '묶음이므로 모두 ' + t + '상자가 됩니다.',
            parentTip: '실제 물건을 10개씩 접시나 상자에 담아 보며 묶음의 개수를 세어 보세요.'
          };
        }
        return {
          fp: 'u11_5_l4_bs_t_' + t + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l4',
          sourceTag: '수학익힘 유형',
          prompt: ko.w(name, '이가/가') + ' ' + ko.w(it.name, '을/를') + ' 10' + it.unit + '씩 <b>' + t + '상자</b> 가지고 있습니다. ' + ko.w(it.name, '은/는') + ' 모두 몇 ' + it.unit + '일까요?',
          speechText: ko.w(it.name, '을/를') + ' 10' + it.unit + '씩 ' + t + '상자 가지고 있으면 모두 몇 ' + it.unit + '인가요?',
          visual: { type: 'tens-ones', tens: t, ones: 0, labels: false },
          inputType: 'keypad',
          answer: String(total),
          answerDisplay: total + it.unit,
          answerUnit: it.unit,
          hints: [
            '1상자에 10' + it.unit + '씩 들어 있어요.',
            '10씩 ' + t + '번 뛰어 세어 보세요.',
            '모두 ' + total + it.unit + '예요!'
          ],
          explanation: '10개씩 ' + t + '상자이므로 모두 ' + total + it.unit + '입니다.',
          parentTip: '‘10개씩 몇 상자’는 곱셈 대신 10씩 뛰어 세기로 구합니다.'
        };
      }
    },
    {
      id: 'u11_5_lv3_l4_tens_sum_diff',
      lessonIds: ['1-1-u5-l4'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const pair = pickTwoNames(rng);
        const it = rng.pick(ITEMS);
        const isSum = rng.bool();
        if (isSum) {
          const t1 = rng.int(1, 4);
          const t2 = rng.int(1, 5 - t1);
          const ans = (t1 + t2) * 10;
          return {
            fp: 'u11_5_l4_tsd_s_' + t1 + '_' + t2,
            lessonId: (ctx && ctx.lessonId) || '1-1-u5-l4',
            sourceTag: '응용',
            prompt: ko.w(pair[0], '은/는') + ' ' + ko.w(it.name, '을/를') + ' 10개씩 ' + t1 + '묶음, ' + ko.w(pair[1], '은/는') + ' 10개씩 ' + t2 + '묶음 가지고 있습니다. 두 사람이 가진 ' + ko.w(it.name, '은/는') + ' 모두 몇 ' + it.unit + '일까요?',
            speechText: ko.w(pair[0], '은/는') + ' 10개씩 ' + t1 + '묶음, ' + ko.w(pair[1], '은/는') + ' ' + t2 + '묶음을 가지고 있습니다. 모두 몇 ' + it.unit + '인가요?',
            visual: { type: 'tens-ones', tens: t1 + t2, ones: 0, labels: true },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: ans + it.unit,
            answerUnit: it.unit,
            hints: [
              '10개씩 묶음을 모두 합하면 몇 묶음일까요?',
              t1 + '묶음과 ' + t2 + '묶음을 모으면 ' + (t1 + t2) + '묶음이에요.',
              '10개씩 ' + (t1 + t2) + '묶음이므로 ' + ans + it.unit + '예요!'
            ],
            explanation: '10개씩 ' + t1 + '묶음과 ' + t2 + '묶음을 모으면 ' + (t1 + t2) + '묶음이므로 모두 ' + ans + it.unit + '입니다.',
            parentTip: '묶음끼리 먼저 더한 뒤 10씩 세면 두 자리 수 덧셈도 아주 쉽게 할 수 있습니다.'
          };
        }
        const t1 = rng.int(2, 5);
        const t2 = rng.int(1, t1 - 1);
        const ans = (t1 - t2) * 10;
        return {
          fp: 'u11_5_l4_tsd_d_' + t1 + '_' + t2,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l4',
          sourceTag: '응용',
          prompt: ko.w(pair[0], '은/는') + ' ' + it.name + ' ' + (t1 * 10) + it.unit + ', ' + ko.w(pair[1], '은/는') + ' ' + (t2 * 10) + it.unit + '를 가지고 있습니다. ' + ko.w(pair[0], '이가/가') + ' ' + pair[1] + '보다 몇 ' + it.unit + ' 더 많이 가지고 있나요?',
          speechText: ko.w(pair[0], '은/는') + ' ' + (t1 * 10) + it.unit + ', ' + ko.w(pair[1], '은/는') + ' ' + (t2 * 10) + it.unit + '를 가지고 있습니다. ' + ko.w(pair[0], '이가/가') + ' 몇 ' + it.unit + ' 더 많나요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: pair[0], value: t1 * 10, text: (t1 * 10) + it.unit },
              { label: pair[1], value: t2 * 10, text: (t2 * 10) + it.unit }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: '? ' + it.unit + ' 더 많음' }
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + it.unit,
          answerUnit: it.unit,
          hints: [
            (t1 * 10) + '은 10개씩 ' + t1 + '묶음, ' + (t2 * 10) + '은 10개씩 ' + t2 + '묶음이에요.',
            t1 + '묶음은 ' + t2 + '묶음보다 ' + (t1 - t2) + '묶음 더 많아요.',
            '10개씩 ' + (t1 - t2) + '묶음이므로 ' + ans + it.unit + ' 더 많아요!'
          ],
          explanation: '10개씩 ' + t1 + '묶음에서 ' + t2 + '묶음을 빼면 ' + (t1 - t2) + '묶음이므로 ' + ans + it.unit + ' 더 많습니다.',
          parentTip: '몇십끼리의 차이는 10개씩 묶음 수의 차이로 생각하면 간단합니다.'
        };
      }
    },

    /* ==================== L5: 50까지의 수를 세어 볼까요 (몇십몇) ==================== */
    {
      id: 'u11_5_lv1_l5_tens_ones_50',
      lessonIds: ['1-1-u5-l5'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const t = rng.int(2, 4);
        const o = rng.int(1, 9);
        const n = t * 10 + o;
        return {
          fp: 'u11_5_l5_to_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l5',
          sourceTag: '교과서 개념',
          prompt: '10개씩 묶음 <b>' + t + '개</b>와 낱개 <b>' + o + '개</b>가 나타내는 수는 얼마일까요?',
          speechText: '10개씩 묶음 ' + t + '개와 낱개 ' + o + '개가 나타내는 수는 얼마인가요?',
          visual: { type: 'tens-ones', tens: t, ones: o, labels: true },
          inputType: 'keypad',
          answer: String(n),
          answerDisplay: String(n),
          hints: [
            '10개씩 묶음 ' + t + '개는 ' + (t * 10) + '이에요.',
            (t * 10) + '과 낱개 ' + o + '개를 모으면 얼마일까요?',
            '정답은 ' + n + '이에요!'
          ],
          explanation: '10개씩 묶음 ' + t + '개(' + (t * 10) + ')와 낱개 ' + o + '개를 모으면 ' + n + '입니다.',
          parentTip: '‘묶음 수 먼저, 낱개 수 나중’ 순서로 두 자리 수를 쓰게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv1_l5_read_50',
      lessonIds: ['1-1-u5-l5'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const t = rng.int(2, 4);
        const o = rng.int(1, 9);
        const n = t * 10 + o;
        const useNative = rng.bool();
        const ans = useNative ? ko.native(n) : ko.readNumber(n);
        const sw = o * 10 + t;
        const c1 = useNative ? ko.native(t * 10 + (o === 9 ? 8 : o + 1)) : ko.readNumber(t * 10 + (o === 9 ? 8 : o + 1));
        const c2 = useNative ? ko.native(t * 10 + (o === 1 ? 2 : o - 1)) : ko.readNumber(t * 10 + (o === 1 ? 2 : o - 1));
        const c3 = (sw <= 50 && sw !== n) ? (useNative ? ko.native(sw) : ko.readNumber(sw)) : (useNative ? (ko.readNumber(t) + ko.native(o)) : (ko.readNumber(t) + ko.readNumber(o)));
        return {
          fp: 'u11_5_l5_rd_' + n + '_' + (useNative ? 'nat' : 'sin'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l5',
          sourceTag: '교과서 개념',
          prompt: '모형이 나타내는 수(<b>' + n + '</b>)를 바르게 읽은 것은 어느 것인가요?',
          speechText: ko.w(n, '을/를') + ' 바르게 읽은 것을 골라 보세요.',
          visual: { type: 'tens-ones', tens: t, ones: o, labels: true },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [c1, c2, c3]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '10개씩 묶음 ' + t + '개는 ' + (t * 10) + ', 낱개는 ' + o + '개예요.',
            ko.w(n, '은/는') + ' ' + ko.readNumber(n) + ' 또는 ' + ko.native(n) + '이라고 읽어요.',
            '정답은 ' + ans + '이에요!'
          ],
          explanation: ko.w(n, '은/는') + ' ‘' + ko.readNumber(n) + '’ 또는 ‘' + ko.native(n) + '’이라고 읽습니다.',
          parentTip: '‘이십사 / 스물넷’처럼 한자어 읽기와 고유어 읽기를 짝지어 말해 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l5_decompose_50',
      lessonIds: ['1-1-u5-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const t = rng.int(2, 4);
        const o = rng.int(1, 9);
        const n = t * 10 + o;
        const askTens = rng.bool();
        if (askTens) {
          return {
            fp: 'u11_5_l5_dc_t_' + n,
            lessonId: (ctx && ctx.lessonId) || '1-1-u5-l5',
            sourceTag: '수학익힘 유형',
            prompt: '<b>' + n + '</b>' + ko.j(n, '은/는') + ' 10개씩 묶음 <b>□</b>개와 낱개 ' + o + '개입니다. □ 안에 알맞은 수를 구해 보세요.',
            speechText: ko.w(n, '은/는') + ' 10개씩 묶음 몇 개와 낱개 ' + o + '개인가요?',
            visual: { type: 'formula-card', html: '<b>' + n + '</b> = 10개씩 묶음 <span class="inline-blank"></span>개 + 낱개 <b>' + o + '</b>개' },
            inputType: 'keypad',
            answer: String(t),
            answerDisplay: String(t),
            hints: [
              ko.w(n, '은/는') + ' ' + (t * 10) + '과 ' + o + '으로 이루어져 있어요.',
              (t * 10) + '은 10개씩 묶음이 몇 개일까요?',
              '정답은 ' + t + '예요!'
            ],
            explanation: ko.w(n, '은/는') + ' 10개씩 묶음 ' + t + '개와 낱개 ' + o + '개입니다.',
            parentTip: '두 자리 수의 앞 숫자는 10개씩 묶음의 수, 뒤 숫자는 낱개의 수입니다.'
          };
        }
        return {
          fp: 'u11_5_l5_dc_o_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l5',
          sourceTag: '수학익힘 유형',
          prompt: '<b>' + n + '</b>' + ko.j(n, '은/는') + ' 10개씩 묶음 ' + t + '개와 낱개 <b>□</b>개입니다. □ 안에 알맞은 수를 구해 보세요.',
          speechText: ko.w(n, '은/는') + ' 10개씩 묶음 ' + t + '개와 낱개 몇 개인가요?',
          visual: { type: 'formula-card', html: '<b>' + n + '</b> = 10개씩 묶음 <b>' + t + '</b>개 + 낱개 <span class="inline-blank"></span>개' },
          inputType: 'keypad',
          answer: String(o),
          answerDisplay: String(o),
          hints: [
            n + '에서 10개씩 묶음 ' + t + '개는 ' + (t * 10) + '이에요.',
            '남은 낱개는 몇 개일까요?',
            '정답은 ' + o + '예요!'
          ],
          explanation: ko.w(n, '은/는') + ' 10개씩 묶음 ' + t + '개와 낱개 ' + o + '개입니다.',
          parentTip: '수를 묶음과 낱개로 분해해 말하는 연습을 자주 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l5_count_groups',
      lessonIds: ['1-1-u5-l5'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const it = rng.pick(ITEMS);
        const t = rng.int(2, 3);
        const o = rng.int(1, 9);
        const n = t * 10 + o;
        return {
          fp: 'u11_5_l5_cg_' + n + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l5',
          sourceTag: '수학익힘 유형',
          prompt: ko.w(it.name, '을/를') + ' 10개씩 묶어 세어 보고, 모두 몇 ' + it.unit + '인지 써 보세요.',
          speechText: ko.w(it.name, '이/가') + ' 모두 몇 ' + it.unit + '인지 10개씩 묶어 세어 보세요.',
          visual: { type: 'count-objects', kind: it.kind, count: n, perRow: 10, size: 'sm' },
          inputType: 'keypad',
          answer: String(n),
          answerDisplay: n + it.unit,
          answerUnit: it.unit,
          hints: [
            '한 줄에 10' + it.unit + '씩 놓여 있어요.',
            '10' + it.unit + '씩 ' + t + '줄이면 ' + (t * 10) + it.unit + '이고, 낱개가 ' + o + it.unit + ' 있어요.',
            '모두 ' + n + it.unit + '예요!'
          ],
          explanation: '10개씩 ' + t + '줄(' + (t * 10) + ')과 낱개 ' + o + '이므로 모두 ' + n + it.unit + '입니다.',
          parentTip: '한 줄에 10개씩 맞춰 세면 20개, 30개가 넘는 수도 금방 셀 수 있어요.'
        };
      }
    },
    {
      id: 'u11_5_lv3_l5_regroup_ones',
      lessonIds: ['1-1-u5-l5'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const t = rng.int(1, 3);
        const o = rng.int(11, 19);
        const ans = t * 10 + o;
        return {
          fp: 'u11_5_l5_rg_' + t + '_' + o,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l5',
          sourceTag: '응용',
          prompt: '10개씩 묶음 <b>' + t + '개</b>와 낱개 <b>' + o + '개</b>가 있습니다. 모두 몇 개일까요?',
          speechText: '10개씩 묶음 ' + t + '개와 낱개 ' + o + '개는 모두 몇 개인가요?',
          visual: { type: 'tens-ones', tens: t, ones: o, labels: true },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '낱개 ' + o + '개 중에서 10개를 모으면 10개씩 묶음 1개가 더 생겨요!',
            '10개씩 묶음은 모두 ' + (t + 1) + '개가 되고, 낱개는 ' + (o - 10) + '개가 남아요.',
            '정답은 ' + ans + '이에요!'
          ],
          explanation: '낱개 ' + o + '개에서 10개를 묶어 10개씩 묶음 1개를 더 만들면 묶음 ' + (t + 1) + '개, 낱개 ' + (o - 10) + '개가 되어 ' + ans + '입니다.',
          parentTip: '낱개가 10개를 넘으면 다시 10개씩 1묶음으로 바꿀 수 있음을 이해하는 것이 핵심입니다.'
        };
      }
    },

    /* ==================== L6: 50까지 수의 순서를 알아볼까요 ==================== */
    {
      id: 'u11_5_lv1_l6_more_less_1',
      lessonIds: ['1-1-u5-l6'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const isMore = rng.bool();
        const safeN = isMore ? rng.int(15, 49) : rng.int(12, 50);
        const safeAns = isMore ? safeN + 1 : safeN - 1;
        let safeCells, blankIdx;
        if (isMore) {
          safeCells = [safeN - 1, safeN, null];
          blankIdx = 2;
        } else if (safeN === 50) {
          safeCells = [48, null, 50];
          blankIdx = 1;
        } else {
          safeCells = [null, safeN, safeN + 1];
          blankIdx = 0;
        }
        return {
          fp: 'u11_5_l6_ml1_' + (isMore ? 'p' : 'm') + '_' + safeN,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l6',
          sourceTag: '교과서 개념',
          prompt: '<b>' + safeN + '</b>보다 1만큼 더 ' + (isMore ? '큰' : '작은') + ' 수는 얼마일까요?',
          speechText: safeN + '보다 1만큼 더 ' + (isMore ? '큰' : '작은') + ' 수는 얼마인가요?',
          visual: { type: 'number-strip', cells: safeCells, highlight: [blankIdx] },
          inputType: 'keypad',
          answer: String(safeAns),
          answerDisplay: String(safeAns),
          hints: [
            isMore ? safeN + ' 바로 뒤에 오는 수예요.' : safeN + ' 바로 앞에 오는 수예요.',
            '수 배열에서 왼쪽에서 오른쪽으로 1씩 커져요.',
            '정답은 ' + safeAns + '이에요!'
          ],
          explanation: safeN + '보다 1만큼 더 ' + (isMore ? '큰' : '작은') + ' 수는 ' + safeAns + '입니다.',
          parentTip: '특히 19→20, 29→30, 39→40, 49→50처럼 10의 자리가 바뀌는 경계를 집중 연습해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv1_l6_hchart_blank',
      lessonIds: ['1-1-u5-l6'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const n = rng.int(11, 50);
        return {
          fp: 'u11_5_l6_hcb_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l6',
          sourceTag: '교과서 개념',
          prompt: '1부터 50까지의 수 배열표에서 색칠된 빈칸에 알맞은 수를 써 보세요.',
          speechText: '수 배열표에서 색칠된 빈칸에 들어갈 수는 얼마인가요?',
          visual: { type: 'hundred-chart', from: 1, to: 50, cols: 10, blanks: [n], highlight: [n] },
          inputType: 'keypad',
          answer: String(n),
          answerDisplay: String(n),
          hints: [
            '빈칸 바로 앞이나 뒤의 수를 살펴보세요.',
            n % 10 === 1 ? '윗줄 끝 수보다 1만큼 더 큰 수예요.' : (n - 1) + ' 다음 수예요.',
            '정답은 ' + n + '이에요!'
          ],
          explanation: '수의 순서에 따라 빈칸에 알맞은 수는 ' + n + '입니다.',
          parentTip: '수 배열표에서 한 줄에 10개씩 수가 놓여 있음을 함께 짚어 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l6_order_strip',
      lessonIds: ['1-1-u5-l6'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const up = rng.bool();
        const start = up ? rng.int(15, 45) : rng.int(20, 50);
        const cells = [];
        for (let i = 0; i < 5; i++) cells.push(up ? start + i : start - i);
        const blankIdx = rng.int(1, 3);
        const ans = cells[blankIdx];
        cells[blankIdx] = null;
        return {
          fp: 'u11_5_l6_os_' + (up ? 'u' : 'd') + '_' + start + '_' + blankIdx,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l6',
          sourceTag: '수학익힘 유형',
          prompt: '수의 순서를 보고 빈칸(<b>?</b>)에 알맞은 수를 써 보세요.',
          speechText: '수의 순서를 보고 빈칸에 알맞은 수를 구해 보세요.',
          visual: { type: 'number-strip', cells: cells, highlight: [blankIdx] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            up ? '오른쪽으로 갈수록 1씩 커지는 순서예요.' : '오른쪽으로 갈수록 1씩 작아지는 순서예요.',
            '앞 칸과 뒤 칸의 수를 확인해 보세요.',
            '정답은 ' + ans + '이에요!'
          ],
          explanation: '1씩 ' + (up ? '커지는' : '작아지는') + ' 순서이므로 빈칸에 알맞은 수는 ' + ans + '입니다.',
          parentTip: '거꾸로 세기(예: 42, 41, 40, 39, 38)도 막힘없이 할 수 있는지 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l6_hchart_down',
      lessonIds: ['1-1-u5-l6'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const base = rng.int(1, 40);
        const isDown = rng.bool();
        const n = isDown ? base : base + 10;
        const ans = isDown ? base + 10 : base;
        return {
          fp: 'u11_5_l6_hcd_' + (isDown ? 'd' : 'u') + '_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l6',
          sourceTag: '수학익힘 유형',
          prompt: '수 배열표에서 <b>' + n + '</b> 바로 ' + (isDown ? '아래' : '위') + ' 칸(색칠된 빈칸)에 들어갈 수는 얼마일까요?',
          speechText: '수 배열표에서 ' + n + ' 바로 ' + (isDown ? '아래' : '위') + ' 칸에 들어갈 수는 얼마인가요?',
          visual: { type: 'hundred-chart', from: 1, to: 50, cols: 10, blanks: [ans], highlight: [ans] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '수 배열표에서 한 줄에는 수가 10개씩 있어요.',
            isDown ? '아래 칸으로 1칸 내려가면 10만큼 더 커져요.' : '위 칸으로 1칸 올라가면 10만큼 더 작아져요.',
            '정답은 ' + ans + '이에요!'
          ],
          explanation: '수 배열표에서 바로 ' + (isDown ? '아래' : '위') + ' 칸은 10만큼 더 ' + (isDown ? '큰' : '작은') + ' 수이므로 ' + ans + '입니다.',
          parentTip: '세로 줄에서는 일의 자리 숫자가 같고, 십의 자리 숫자만 1씩 바뀐다는 규칙을 찾아보게 하세요.'
        };
      }
    },
    {
      id: 'u11_5_lv3_l6_between_nums',
      lessonIds: ['1-1-u5-l6'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const a = rng.int(12, 41);
        const gap = rng.int(3, 8);
        const b = a + gap;
        const ans = gap - 1;
        return {
          fp: 'u11_5_l6_bn_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l6',
          sourceTag: '응용',
          prompt: '<b>' + a + '</b>보다 크고 <b>' + b + '</b>보다 작은 수는 모두 몇 개일까요?',
          speechText: a + '보다 크고 ' + b + '보다 작은 수는 모두 몇 개인가요?',
          visual: {
            type: 'number-line',
            ticks: [
              { label: String(a), highlight: true },
              { blank: true, placeholder: '?' },
              { label: String(b), highlight: true }
            ],
            jumps: [{ fromIdx: 0, toIdx: 2, label: '사이' }]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            a + '와 ' + b + '는 세지 않고 그 사이의 수만 세어요.',
            (a + 1) + '부터 ' + (b - 1) + '까지 차례로 세어 보세요.',
            '모두 ' + ans + '개예요!'
          ],
          explanation: a + '보다 크고 ' + b + '보다 작은 수는 ' + (a + 1) + '부터 ' + (b - 1) + '까지 모두 ' + ans + '개입니다.',
          parentTip: '양 끝 수(' + a + '와 ' + b + ')는 포함하지 않는다는 점을 손가락으로 짚어 확인하게 하세요.'
        };
      }
    },

    /* ==================== L7: 수의 크기를 비교해 볼까요 ==================== */
    {
      id: 'u11_5_lv1_l7_compare_sym',
      lessonIds: ['1-1-u5-l7'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        let a = rng.int(11, 50);
        let b = rng.int(11, 50);
        while (a === b) b = rng.int(11, 50);
        const ans = a > b ? '>' : '<';
        return {
          fp: 'u11_5_l7_cs_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l7',
          sourceTag: '교과서 개념',
          prompt: '두 수의 크기를 비교하여 ○ 안에 알맞은 기호(&gt;, &lt;)를 고르세요.',
          speechText: a + '와 ' + b + '의 크기를 비교해 보세요.',
          visual: { type: 'compare-box', left: String(a), right: String(b) },
          inputType: 'compare',
          choices: ['>', '<'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '먼저 10개씩 묶음(십의 자리)을 비교해요.',
            Math.floor(a / 10) === Math.floor(b / 10) ? '묶음 수가 같으므로 낱개(일의 자리)를 비교해요.' : '묶음 수가 더 많은 쪽이 큰 수예요.',
            (a > b ? ko.w(a, '이/가') + ' ' + b + '보다 크므로 >' : ko.w(a, '이/가') + ' ' + b + '보다 작으므로 <') + '예요!'
          ],
          explanation: ko.w(a, '이/가') + ' ' + b + '보다 ' + (a > b ? '크므로 ' : '작으므로 ') + a + ' ' + ans + ' ' + b + '입니다.',
          parentTip: '부등호의 벌어진 쪽이 항상 더 큰 수를 향한다는 것을 기억하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv1_l7_pick_extreme',
      lessonIds: ['1-1-u5-l7'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const pool = [];
        for (let i = 11; i <= 50; i++) pool.push(i);
        const nums = rng.sample(pool, 4);
        const askMax = rng.bool();
        const ans = askMax ? Math.max.apply(null, nums) : Math.min.apply(null, nums);
        return {
          fp: 'u11_5_l7_pe_' + (askMax ? 'max' : 'min') + '_' + nums.join('-'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l7',
          sourceTag: '교과서 개념',
          prompt: '다음 수 중에서 <b>가장 ' + (askMax ? '큰' : '작은') + ' 수</b>는 어느 것인가요?',
          speechText: '네 개의 수 중에서 가장 ' + (askMax ? '큰' : '작은') + ' 수를 골라 보세요.',
          visual: { type: 'digit-cards', cards: nums.map(String) },
          inputType: 'choice',
          choices: nums.map(String),
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 십의 자리(10개씩 묶음 수)를 살펴보세요.',
            askMax ? '십의 자리가 가장 큰 수를 찾고, 같으면 일의 자리를 비교해요.' : '십의 자리가 가장 작은 수를 찾고, 같으면 일의 자리를 비교해요.',
            '가장 ' + (askMax ? '큰' : '작은') + ' 수는 ' + ans + '이에요!'
          ],
          explanation: nums.join(', ') + ' 중에서 가장 ' + (askMax ? '큰' : '작은') + ' 수는 ' + ans + '입니다.',
          parentTip: '세 수 이상의 크기를 비교할 때도 십의 자리부터 비교하면 실수가 줄어듭니다.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l7_compare_bundles',
      lessonIds: ['1-1-u5-l7'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const t = rng.int(2, 4);
        const o = rng.int(1, 9);
        const a = t * 10 + o;
        let b = rng.int(15, 50);
        while (b === a) b = rng.int(15, 50);
        const bundleLeft = rng.bool();
        const bundleText = '10묶음 ' + t + '개와 낱개 ' + o + '개';
        const leftTxt = bundleLeft ? bundleText : String(b);
        const rightTxt = bundleLeft ? String(b) : bundleText;
        const leftVal = bundleLeft ? a : b;
        const rightVal = bundleLeft ? b : a;
        const ans = leftVal > rightVal ? '>' : '<';
        return {
          fp: 'u11_5_l7_cb_' + leftVal + '_' + rightVal + '_' + (bundleLeft ? 'L' : 'R'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l7',
          sourceTag: '수학익힘 유형',
          prompt: '크기를 비교하여 ○ 안에 알맞은 기호(&gt;, &lt;)를 고르세요.',
          speechText: leftTxt + '와 ' + rightTxt + '의 크기를 비교해 보세요.',
          visual: { type: 'compare-box', left: leftTxt, right: rightTxt },
          inputType: 'compare',
          choices: ['>', '<'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '‘' + bundleText + '’는 얼마인지 먼저 구해요.',
            '‘' + bundleText + '’는 ' + a + '이에요.',
            leftVal + ' ' + ans + ' ' + rightVal + '이에요!'
          ],
          explanation: '10개씩 묶음 ' + t + '개와 낱개 ' + o + '개는 ' + a + '이므로 ' + leftVal + ' ' + ans + ' ' + rightVal + '입니다.',
          parentTip: '묶음과 낱개로 표현된 것을 먼저 숫자로 바꾼 뒤 비교하게 하세요.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l7_blank_digit',
      lessonIds: ['1-1-u5-l7'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const t = rng.int(2, 4);
        const d = rng.int(1, 8);
        const isGreater = rng.bool();
        const cmpNum = t * 10 + d;
        const ans = isGreater ? d + 1 : d - 1;
        const symHtml = isGreater ? '&gt;' : '&lt;';
        return {
          fp: 'u11_5_l7_bd_' + cmpNum + '_' + (isGreater ? 'g' : 'l'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l7',
          sourceTag: '수학익힘 유형',
          prompt: '크기 비교가 바르게 되도록 □ 안에 들어갈 수 있는 숫자 중 <b>가장 ' + (isGreater ? '작은' : '큰') + ' 수</b>를 구해 보세요.',
          speechText: t + '십 네모가 ' + cmpNum + '보다 ' + (isGreater ? '크게' : '작게') + ' 되도록 네모 안에 들어갈 수 있는 가장 ' + (isGreater ? '작은' : '큰') + ' 숫자는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + t + '</b><span class="inline-blank"></span> <b>' + symHtml + ' ' + cmpNum + '</b>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '십의 자리 숫자가 ' + t + '으로 서로 같아요.',
            isGreater ? '일의 자리 숫자가 ' + d + '보다 커야 해요.' : '일의 자리 숫자가 ' + d + '보다 작아야 해요.',
            '가장 ' + (isGreater ? '작은' : '큰') + ' 숫자는 ' + ans + '이에요!'
          ],
          explanation: '십의 자리가 같으므로 일의 자리끼리 비교하면 ' + (isGreater ? d + '보다 큰 숫자 중 가장 작은 수는 ' : d + '보다 작은 숫자 중 가장 큰 수는 ') + ans + '입니다.',
          parentTip: '십의 자리가 같을 때는 일의 자리 숫자만 비교하면 된다는 원리를 적용하는 문제입니다.'
        };
      }
    },
    {
      id: 'u11_5_lv3_l7_order_middle',
      lessonIds: ['1-1-u5-l7'],
      level: 3,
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
          sourceTag: '응용',
          prompt: '세 수를 <b>' + (fromSmall ? '작은 수부터' : '큰 수부터') + '</b> 차례대로 늘어놓았을 때, <b>둘째</b>에 오는 수는 얼마일까요?',
          speechText: '세 수를 ' + (fromSmall ? '작은 수부터' : '큰 수부터') + ' 차례대로 놓았을 때 둘째 수는 얼마인가요?',
          visual: { type: 'digit-cards', cards: nums.map(String) },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '가장 큰 수와 가장 작은 수를 먼저 찾아보세요.',
            '작은 수부터 늘어놓으면 ' + sorted[0] + ', ' + sorted[1] + ', ' + sorted[2] + '이에요.',
            '둘째(가운데) 수는 ' + ans + '이에요!'
          ],
          explanation: (fromSmall ? '작은 수부터: ' + sorted.join(' < ') : '큰 수부터: ' + sorted.slice().reverse().join(' > ')) + '이므로 둘째 수는 ' + ans + '입니다.',
          parentTip: '세 수를 크기순으로 줄 세울 때 가장 큰 수와 가장 작은 수를 먼저 양 끝에 두면 가운데 수를 쉽게 찾습니다.'
        };
      }
    },

    /* ==================== L8: 50까지의 수 문제를 해결해 볼까요 ==================== */
    {
      id: 'u11_5_lv1_l8_review_count',
      lessonIds: ['1-1-u5-l8'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const t = rng.int(1, 4);
        const o = rng.int(1, 9);
        const n = t * 10 + o;
        return {
          fp: 'u11_5_l8_rc_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l8',
          sourceTag: '교과서 개념',
          prompt: '모형이 나타내는 수를 써 보세요.',
          speechText: '모형이 나타내는 수는 얼마인가요?',
          visual: { type: 'tens-ones', tens: t, ones: o, labels: true },
          inputType: 'keypad',
          answer: String(n),
          answerDisplay: String(n),
          hints: [
            '10개씩 묶음이 ' + t + '개, 낱개가 ' + o + '개예요.',
            (t * 10) + '과 ' + o + '을 모으면 얼마일까요?',
            '정답은 ' + n + '이에요!'
          ],
          explanation: '10개씩 묶음 ' + t + '개와 낱개 ' + o + '개는 ' + n + '입니다.',
          parentTip: '모형을 보자마자 바로 두 자리 수로 읽고 쓸 수 있는지 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv1_l8_review_order',
      lessonIds: ['1-1-u5-l8'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const start = rng.int(15, 45);
        const cells = [start, start + 1, start + 2, start + 3, start + 4];
        const blankIdx = rng.int(1, 3);
        const ans = cells[blankIdx];
        cells[blankIdx] = null;
        return {
          fp: 'u11_5_l8_ro_' + start + '_' + blankIdx,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l8',
          sourceTag: '교과서 개념',
          prompt: '수의 순서에 맞게 빈칸(<b>?</b>)에 알맞은 수를 써 보세요.',
          speechText: '수의 순서에 맞게 빈칸에 알맞은 수를 써 보세요.',
          visual: { type: 'number-strip', cells: cells, highlight: [blankIdx] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '1씩 커지는 수의 순서예요.',
            (ans - 1) + ' 다음 수이자 ' + (ans + 1) + ' 바로 앞 수예요.',
            '정답은 ' + ans + '이에요!'
          ],
          explanation: '1씩 커지는 수 배열에서 빈칸에 알맞은 수는 ' + ans + '입니다.',
          parentTip: '빈칸 앞뒤 수를 소리 내어 읽어 보면 답을 쉽게 찾을 수 있습니다.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l8_story_bundles',
      lessonIds: ['1-1-u5-l8'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const it = rng.pick(ITEMS);
        const t = rng.int(2, 4);
        let o = rng.int(1, 9);
        if (o === t) o = (o % 9) + 1;
        const n = t * 10 + o;
        const ans = t + '상자, ' + o + it.unit;
        const c1 = o + '상자, ' + t + it.unit;
        const c2 = (t + 1) + '상자, ' + o + it.unit;
        const c3 = t + '상자, ' + (o === 9 ? 8 : o + 1) + it.unit;
        return {
          fp: 'u11_5_l8_sb_' + n + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l8',
          sourceTag: '수학익힘 유형',
          prompt: ko.w(name, '이가/가') + ' ' + it.name + ' <b>' + n + it.unit + '</b>를 가지고 있습니다. 10' + it.unit + '씩 상자에 담으면 몇 상자가 되고 몇 ' + it.unit + '가 남을까요?',
          speechText: it.name + ' ' + n + it.unit + '를 10' + it.unit + '씩 상자에 담으면 몇 상자가 되고 몇 ' + it.unit + '가 남나요?',
          visual: { type: 'tens-ones', tens: t, ones: o, labels: false },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [c1, c2, c3]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            ko.w(n, '은/는') + ' 10개씩 묶음이 몇 개이고 낱개가 몇 개인지 생각해 보세요.',
            ko.w(n, '은/는') + ' 10개씩 ' + t + '묶음과 낱개 ' + o + '개예요.',
            t + '상자가 되고 ' + o + it.unit + '가 남아요!'
          ],
          explanation: ko.w(n, '은/는') + ' 10개씩 ' + t + '묶음과 낱개 ' + o + '개이므로 ' + t + '상자가 되고 ' + o + it.unit + '가 남습니다.',
          parentTip: '‘10개씩 몇 상자’는 십의 자리, ‘남는 개수’는 일의 자리와 바로 연결됩니다.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l8_story_compare',
      lessonIds: ['1-1-u5-l8'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const pickedNames = rng.sample(NAMES, 3);
        const it = rng.pick(ITEMS);
        const pool = [];
        for (let i = 15; i <= 50; i++) pool.push(i);
        const vals = rng.sample(pool, 3);
        const askMost = rng.bool();
        const targetVal = askMost ? Math.max.apply(null, vals) : Math.min.apply(null, vals);
        const ans = pickedNames[vals.indexOf(targetVal)];
        return {
          fp: 'u11_5_l8_sc_' + (askMost ? 'm' : 'l') + '_' + vals.join('-') + '_' + ans,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l8',
          sourceTag: '수학익힘 유형',
          prompt: '세 친구가 모은 ' + it.name + '의 수입니다. 가장 ' + (askMost ? '많이' : '적게') + ' 모은 사람은 누구일까요?',
          speechText: ko.w(pickedNames[0], '은/는') + ' ' + vals[0] + it.unit + ', ' + ko.w(pickedNames[1], '은/는') + ' ' + vals[1] + it.unit + ', ' + ko.w(pickedNames[2], '은/는') + ' ' + vals[2] + it.unit + ' 모았습니다. 가장 ' + (askMost ? '많이' : '적게') + ' 모은 사람은 누구인가요?',
          visual: {
            type: 'info-table',
            headers: ['이름', pickedNames[0], pickedNames[1], pickedNames[2]],
            rows: [['모은 ' + it.name, vals[0] + it.unit, vals[1] + it.unit, vals[2] + it.unit]]
          },
          inputType: 'choice',
          choices: rng.shuffle(pickedNames),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '세 수 ' + vals.join(', ') + '의 크기를 비교해 보세요.',
            '가장 ' + (askMost ? '큰' : '작은') + ' 수는 ' + targetVal + '이에요.',
            targetVal + it.unit + '를 모은 ' + ans + '예요!'
          ],
          explanation: '세 수 중 가장 ' + (askMost ? '큰' : '작은') + ' 수는 ' + targetVal + '이므로 가장 ' + (askMost ? '많이' : '적게') + ' 모은 사람은 ' + ans + '입니다.',
          parentTip: '수를 먼저 비교해 가장 큰(또는 작은) 수를 찾은 뒤, 그 사람의 이름을 확인하게 하세요.'
        };
      }
    },
    {
      id: 'u11_5_lv3_l8_story_2step',
      lessonIds: ['1-1-u5-l8'],
      level: 3,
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
          fp: 'u11_5_l8_2s_' + total + '_' + give,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l8',
          sourceTag: '응용',
          prompt: ko.w(name, '이가/가') + ' ' + ko.w(it.name, '을/를') + ' 10개씩 <b>' + t + '묶음</b>과 낱개 <b>' + o + it.unit + '</b> 가지고 있었습니다. 친구에게 <b>' + give + it.unit + '</b>를 주었다면 남은 ' + ko.w(it.name, '은/는') + ' 모두 몇 ' + it.unit + '일까요?',
          speechText: ko.w(name, '이가/가') + ' ' + ko.w(it.name, '을/를') + ' 10개씩 ' + t + '묶음과 낱개 ' + o + it.unit + ' 가지고 있다가 친구에게 ' + give + it.unit + '를 주면 남은 것은 몇 ' + it.unit + '인가요?',
          visual: { type: 'tens-ones', tens: t, ones: o, labels: true },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + it.unit,
          answerUnit: it.unit,
          hints: [
            '처음에 가지고 있던 ' + ko.w(it.name, '은/는') + ' 모두 ' + total + it.unit + '예요.',
            '낱개 ' + o + it.unit + '에서 ' + give + it.unit + '를 빼면 낱개는 ' + (o - give) + it.unit + '가 남아요.',
            '10개씩 ' + t + '묶음과 낱개 ' + (o - give) + it.unit + '이므로 ' + ans + it.unit + '예요!'
          ],
          explanation: '처음 수 ' + total + '에서 낱개 ' + o + '개 중 ' + give + '개를 주었으므로 10개씩 ' + t + '묶음과 낱개 ' + (o - give) + '개, 즉 ' + ans + it.unit + '가 남습니다.',
          parentTip: '묶음은 그대로 두고 낱개에서만 덜어 내면 쉽게 답을 구할 수 있습니다.'
        };
      }
    },

    /* ==================== LV.4 심화문제 (4종) ==================== */
    {
      id: 'u11_5_lv4_l3_cards_10',
      lessonIds: ['1-1-u5-l3', '1-1-u5-l8'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        // 4장의 수 카드 중 딱 한 쌍만 합이 10이고, 남은 두 카드의 합은 9 이하(받아올림 없음)
        const a = rng.int(1, 4);
        const b = 10 - a;
        const smallPool = [1, 2, 3, 4].filter(function (x) { return x !== a; });
        const c = rng.pick(smallPool);
        const restPool = [1, 2, 3, 4, 6, 7, 8].filter(function (x) {
          return x !== a && x !== b && x !== c && (c + x) <= 9;
        });
        const d = rng.pick(restPool);
        const cards = rng.shuffle([a, b, c, d]);
        const ans = c + d;
        return {
          fp: 'u11_5_l3_c10_' + [a, b, c, d].sort().join('-'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l3',
          sourceTag: '★심화',
          prompt: '수 카드 4장 중에서 두 장을 골라 <b>10</b>을 만들었습니다. 사용하지 않은 두 카드에 적힌 수의 <b>합</b>은 얼마일까요?',
          speechText: '수 카드 4장 중 두 장을 골라 10을 만들었을 때, 남은 두 카드의 수의 합은 얼마인가요?',
          visual: { type: 'digit-cards', cards: cards.map(String) },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '모아서 10이 되는 두 수 카드를 먼저 찾아보세요.',
            a + '과 ' + b + '을 모으면 10이 돼요.',
            '남은 두 카드 ' + c + '과 ' + d + '를 더하면 ' + ans + '이에요!'
          ],
          explanation: '10이 되는 두 카드는 ' + a + '과 ' + b + '이므로 남은 두 카드는 ' + c + '과 ' + d + '입니다. 두 수의 합은 ' + c + ' + ' + d + ' = ' + ans + '입니다.',
          parentTip: '‘10 만들기 짝꿍’을 먼저 지워 내고 남은 두 카드를 확인하는 추론 문제입니다.'
        };
      }
    },
    {
      id: 'u11_5_lv4_l5_digit_cards_50',
      lessonIds: ['1-1-u5-l5', '1-1-u5-l8'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const tensCand = rng.int(1, 4);
        const restPool = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (x) { return x !== tensCand; });
        const others = rng.sample(restPool, 2);
        const cards = rng.shuffle([tensCand, others[0], others[1]]);
        let best = 0;
        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 3; j++) {
            if (i === j) continue;
            if (cards[i] === 0) continue;
            const val = cards[i] * 10 + cards[j];
            if (val < 50 && val > best) best = val;
          }
        }
        return {
          fp: 'u11_5_l5_dc50_' + cards.slice().sort().join('-'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l5',
          sourceTag: '★심화',
          prompt: '수 카드 3장 중에서 2장을 골라 만들 수 있는 <b>50보다 작은</b> 두 자리 수 중 <b>가장 큰 수</b>는 얼마일까요?',
          speechText: '세 장의 수 카드 중 두 장을 골라 만들 수 있는 50보다 작은 가장 큰 두 자리 수는 얼마인가요?',
          visual: { type: 'digit-cards', cards: cards.map(String) },
          inputType: 'keypad',
          answer: String(best),
          answerDisplay: String(best),
          hints: [
            '50보다 작은 두 자리 수이므로 십의 자리에 올 수 있는 숫자는 1, 2, 3, 4 중 하나예요.',
            '십의 자리가 가장 큰 수는 ' + Math.floor(best / 10) + '이에요.',
            '남은 카드 중 가장 큰 ' + (best % 10) + '를 일의 자리에 놓으면 ' + best + '이에요!'
          ],
          explanation: '50보다 작은 수 중 십의 자리에 놓을 수 있는 가장 큰 숫자는 ' + Math.floor(best / 10) + '이고, 일의 자리에 ' + (best % 10) + '를 놓으면 가장 큰 수 ' + best + '이 됩니다.',
          parentTip: '조건(50보다 작음)을 만족하는 십의 자리 숫자를 먼저 고른 뒤, 남은 카드 중 큰 수를 일의 자리에 놓게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv4_l7_count_possible',
      lessonIds: ['1-1-u5-l7', '1-1-u5-l8'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const t = rng.int(2, 4);
        const d = rng.int(1, 8);
        const isGreater = rng.bool();
        const cmpNum = t * 10 + d;
        const ans = isGreater ? (9 - d) : d;
        const symHtml = isGreater ? '&gt;' : '&lt;';
        const listStr = isGreater
          ? Array.from({ length: 9 - d }, function (_, i) { return d + 1 + i; }).join(', ')
          : Array.from({ length: d }, function (_, i) { return i; }).join(', ');
        return {
          fp: 'u11_5_l7_cp_' + cmpNum + '_' + (isGreater ? 'g' : 'l'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l7',
          sourceTag: '★심화',
          prompt: '크기 비교가 바르게 되도록 □ 안에 들어갈 수 있는 숫자(0~9)는 모두 몇 개일까요?',
          speechText: t + '십 네모가 ' + cmpNum + '보다 ' + (isGreater ? '크게' : '작게') + ' 되도록 네모 안에 들어갈 수 있는 숫자는 모두 몇 개인가요?',
          visual: { type: 'formula-card', html: '<b>' + t + '</b><span class="inline-blank"></span> <b>' + symHtml + ' ' + cmpNum + '</b>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            '십의 자리 숫자가 ' + t + '으로 같으므로 일의 자리 숫자만 비교하면 돼요.',
            isGreater ? d + '보다 큰 한 자리 숫자를 모두 찾아보세요.' : d + '보다 작은 한 자리 숫자(0 포함)를 모두 찾아보세요.',
            listStr + '이므로 모두 ' + ans + '개예요!'
          ],
          explanation: '□ 안에 들어갈 수 있는 숫자는 ' + listStr + '로 모두 ' + ans + '개입니다.',
          parentTip: '0부터 9까지의 숫자 중 조건에 맞는 수를 빠뜨리지 않고 차례로 세어 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_5_lv4_l8_clue_number',
      lessonIds: ['1-1-u5-l8'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.7,
      generate: function (rng, ctx) {
        const t = rng.int(2, 4);
        const clueMode = rng.pick(['sum', 'neighbor']);
        // 받아올림 없는 한 자리 덧셈 범위 유지: sum 모드일 때 t + o <= 9
        const o = clueMode === 'sum' ? rng.int(2, 9 - t) : rng.int(2, 8);
        const n = t * 10 + o;
        const low = t * 10;
        const high = (t + 1) * 10;
        const sum = t + o;
        const clue3 = clueMode === 'sum'
          ? '십의 자리 숫자와 일의 자리 숫자를 더하면 <b>' + sum + '</b>입니다.'
          : '낱개는 ' + (o - 1) + '보다 1만큼 더 <b>큰</b> 수입니다.';
        return {
          fp: 'u11_5_l8_cn_' + n + '_' + clueMode,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l8',
          sourceTag: '★심화',
          prompt: '다음 세 가지 단서를 모두 만족하는 수는 얼마일까요?',
          speechText: '세 가지 단서를 읽고 알맞은 수를 찾아보세요.',
          visual: {
            type: 'clue-box',
            title: '비밀 수 찾기',
            clues: [
              '<b>' + low + '</b>보다 크고 <b>' + high + '</b>보다 작은 수입니다.',
              '10개씩 묶음은 <b>' + t + '개</b>입니다.',
              clue3
            ]
          },
          inputType: 'keypad',
          answer: String(n),
          answerDisplay: String(n),
          hints: [
            '10개씩 묶음이 ' + t + '개이므로 십의 자리 숫자는 ' + t + '이에요.',
            clueMode === 'sum' ? t + ' + □ = ' + sum + '에서 일의 자리 숫자를 구해 보세요.' : (o - 1) + '보다 1 큰 수는 ' + o + '이에요.',
            '정답은 ' + n + '이에요!'
          ],
          explanation: '10개씩 묶음이 ' + t + '개이고 낱개가 ' + o + '개이므로 조건에 맞는 수는 ' + n + '입니다.',
          parentTip: '조건을 하나씩 읽으며 십의 자리 숫자, 일의 자리 숫자를 차례로 결정하게 해 주세요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('1-1-u5', templates);
})(window);
