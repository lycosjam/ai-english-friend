/* =========================================================
   grades/g1/bank-1-1-u5.js · 1학년 1학기 5단원 [50까지의 수] 정석 Lv.1~2 (36종)
   - 2022 개정 국정 1-1 교과서(104~135쪽) & 수학익힘(65~82쪽) 8개 전 차시 원형 구성
   - 구조화 분리: 정석 Lv.3~4는 bank-1-1-u5-lv34.js, 변형·오개념·PDF전용은 variants/1-1-u5-*.js
   - 선행 금지: 50 초과 수, >, <, 부등호, 수직선, 십의 자리·일의 자리, 한자어·고유어, 두 자리 덧뺄셈식, ×·÷ 절대 금지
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
    emoji: '🌟',
    pages: '교과서 104~135쪽 · 익힘 65~82쪽',
    theme: { main: '#8B5CF6', dark: '#6D28D9', soft: '#F5F3FF', border: '#C4B5FD', light: '#EDE9FE' },
    summary: '10과 십몇, 10개씩 묶어 세며 50까지의 수의 순서와 크기를 비교해요.',
    forbidden: '50 초과의 수, 부등호(>, <), 수직선, 십의 자리·일의 자리, 두 자리 덧셈·뺄셈식, ×·÷ 금지',
    ready: true,
    phase: 1,
    unitConcept: {
      title: '50까지의 수 핵심 정리',
      points: [
        '9보다 1만큼 더 큰 수는 <b>10</b>(십 / 열)이고, 10을 두 수로 가르고 모을 수 있어요.',
        '10개씩 묶음이 2개, 3개, 4개, 5개이면 <b>20, 30, 40, 50</b>이고, 묶음과 낱개로 50까지의 수를 나타낼 수 있어요.',
        '두 수의 크기를 비교할 때는 먼저 <b>10개씩 묶음의 수</b>를 비교하고, 같으면 <b>낱개의 수</b>를 비교하여 <b>큽니다, 작습니다</b>로 말해요.'
      ],
      example: {
        q: '10개씩 묶음 3개와 낱개 7개가 나타내는 수는?',
        step: '10개씩 묶음 3개는 30, 낱개 7개를 모으면 37이에요.',
        a: '37 (삼십칠 / 서른일곱)'
      }
    },
    lessons: [
      {
        id: '1-1-u5-l1', order: 1, title: '9 다음 수를 알아볼까요', pages: '교 108~111 · 익 66~69',
        summary: '9보다 1만큼 더 큰 수인 10을 알고 읽고 쓰며, 10을 가르고 모아요.',
        concept: {
          bullets: [
            '9보다 1만큼 더 큰 수를 <b>10</b>이라 쓰고, <b>십</b> 또는 <b>열</b>이라고 읽어요.',
            '10은 (1과 9), (2와 8), (3과 7), (4와 6), (5와 5)처럼 여러 가지 방법으로 가르기 할 수 있어요.'
          ],
          exampleQ: '10을 3과 □로 가를 때 □ 안에 알맞은 수는?',
          exampleSteps: ['3과 7을 모으면 10이 돼요.'],
          exampleA: '7'
        }
      },
      {
        id: '1-1-u5-l2', order: 2, title: '십몇을 알아볼까요', pages: '교 112~115 · 익 70~71',
        summary: '11부터 19까지의 수를 10개씩 묶음 1개와 낱개로 이해하고 읽고 쓰며 크기를 비교해요.',
        concept: {
          bullets: [
            '10개씩 묶음 1개와 낱개 5개이면 <b>15</b>라 쓰고 <b>십오</b> 또는 <b>열다섯</b>이라고 읽어요.',
            '십몇의 크기를 비교할 때는 10개씩 묶음 1개가 같으므로 낱개가 더 많은 수가 더 커요.'
          ],
          exampleQ: '10개씩 묶음 1개와 낱개 7개가 나타내는 수는?',
          exampleSteps: ['10과 7을 모으면 17이에요.', '십칠 또는 열일곱이라고 읽어요.'],
          exampleA: '17'
        }
      },
      {
        id: '1-1-u5-l3', order: 3, title: '모으기와 가르기를 해 볼까요', pages: '교 116~119 · 익 72~73',
        summary: '두 수를 모아 십몇을 만들고, 십몇을 여러 가지 방법으로 가르기 해요.',
        concept: {
          bullets: [
            '7과 4를 모으면 7부터 이어 세어 <b>11</b>이 돼요.',
            '13은 5와 8, 6과 7처럼 여러 가지 방법으로 가르기 할 수 있어요.'
          ],
          exampleQ: '6과 9를 모으기 하면 얼마일까요?',
          exampleSteps: ['9부터 6만큼 이어 세면 10, 11, 12, 13, 14, 15예요.'],
          exampleA: '15'
        }
      },
      {
        id: '1-1-u5-l4', order: 4, title: '10개씩 묶어 세어 볼까요', pages: '교 120~123 · 익 74~75',
        summary: '20, 30, 40, 50을 10개씩 묶음으로 세고 읽고 쓰며 크기를 비교해요.',
        concept: {
          bullets: [
            '10개씩 묶음이 2개면 <b>20</b>(이십/스물), 3개면 <b>30</b>(삼십/서른), 4개면 <b>40</b>(사십/마흔), 5개면 <b>50</b>(오십/쉰)이에요.',
            '10개씩 묶음 수가 많을수록 더 큰 수예요.'
          ],
          exampleQ: '연필을 10자루씩 4묶음 모으면 모두 몇 자루일까요?',
          exampleSteps: ['10씩 4번 묶어 세면 10, 20, 30, 40이에요.'],
          exampleA: '40자루'
        }
      },
      {
        id: '1-1-u5-l5', order: 5, title: '50까지의 수를 세어 볼까요', pages: '교 124~127 · 익 76~77',
        summary: '10개씩 묶음과 낱개로 50까지의 수를 세어 쓰고 두 가지 방법으로 읽어요.',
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
        summary: '수 배열표와 보관함에서 50까지 수의 순서와 1만큼 더 큰 수, 1만큼 더 작은 수를 알아요.',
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
        summary: '50까지의 두 수와 세 수의 크기를 비교하여 큽니다, 작습니다로 말해요.',
        concept: {
          bullets: [
            '먼저 <b>10개씩 묶음의 수</b>를 비교해요. 묶음 수가 많은 쪽이 더 커요.',
            '10개씩 묶음 수가 같으면 <b>낱개의 수</b>를 비교해요. (예: 38은 34보다 큽니다.)'
          ],
          exampleQ: '42와 39 중에서 더 큰 수는 어느 것일까요?',
          exampleSteps: ['42는 10개씩 묶음 4개, 39는 10개씩 묶음 3개예요.', '묶음 수가 4개로 더 많은 42가 더 커요.'],
          exampleA: '42'
        }
      },
      {
        id: '1-1-u5-l8', order: 8, title: '50까지의 수 문제를 해결해 볼까요', pages: '교 132~135 · 익 82',
        summary: '50까지의 수 세기, 순서, 크기 비교를 활용해 여러 가지 문제를 해결해요.',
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
    { kind: 'crayon', name: '크레파스', unit: '자루' },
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

  function readSino(n) {
    return ko.readNumber(n);
  }

  function readNative(n) {
    return ko.native(n);
  }

  const templates = [
    /* ==================== L1: 9 다음 수를 알아볼까요 (Lv.1 2종 + Lv.2 2종) ==================== */
    {
      id: 'u11_5_lv1_l1_count10',
      lessonIds: ['1-1-u5-l1'],
      level: 1,
      family: 'f_cnt10',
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
          sourceTag: '교과서 개념 · 10 세기',
          prompt: ko.w(it.name, '이/가') + ' 모두 몇 ' + it.unit + '인지 세어 보세요.',
          visual: visual,
          inputType: 'keypad',
          answer: '10',
          answerDisplay: '10' + it.unit,
          answerUnit: it.unit,
          hints: [
            '윗줄에 5' + it.unit + ', 아랫줄에 5' + it.unit + ko.j(it.unit, '이/가') + ' 있어요.',
            '9보다 1만큼 더 큰 수는 10이에요.'
          ],
          explanation: '하나씩 세면 9 다음 수인 10' + it.unit + '입니다.',
          parentTip: '5개씩 두 줄로 보며 9보다 1만큼 더 큰 수가 10임을 익히게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv1_l1_read10',
      lessonIds: ['1-1-u5-l1'],
      level: 1,
      family: 'f_read10',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const it = rng.pick(ITEMS);
        const mode = rng.pick(['both', 'sip', 'yeol']);
        let prompt, ans, cands;
        if (mode === 'both') {
          prompt = '그림의 수 <b>10</b>을 바르게 읽은 두 가지 말은 어느 것인가요?';
          ans = '십, 열';
          cands = ['구, 아홉', '일영, 열', '십, 아홉'];
        } else if (mode === 'sip') {
          prompt = '9보다 1만큼 더 큰 수 <b>10</b>을 바르게 읽은 것은 어느 것인가요?';
          ans = '십';
          cands = ['구', '일영', '팔'];
        } else {
          prompt = ko.w(it.name, '이/가') + ' 그림만큼 있습니다. 이 수를 바르게 읽은 것은 어느 것인가요?';
          ans = '열';
          cands = ['아홉', '여덟', '일곱'];
        }
        return {
          fp: 'u11_5_l1_r10_' + mode + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l1',
          sourceTag: '교과서 개념 · 10 읽기',
          prompt: prompt,
          visual: { type: 'ten-frame', filled: 10, total: 10, kind: it.kind },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, cands),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '9보다 1만큼 더 큰 수는 10이에요.',
            '10은 ‘십’ 또는 ‘열’이라고 읽어요.'
          ],
          explanation: '10은 ‘십’ 또는 ‘열’이라고 읽습니다.',
          parentTip: '생활 속에서 ‘십’과 ‘열’ 두 가지 읽기를 번갈아 말해 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l1_strip10',
      lessonIds: ['1-1-u5-l1'],
      level: 2,
      family: 'f_seq10',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const start = rng.int(4, 6);
        const cells = [];
        for (let i = start; i <= 10; i++) cells.push(i);
        const blankIdx = rng.pick([cells.length - 1, cells.length - 2]);
        const ans = cells[blankIdx];
        cells[blankIdx] = null;
        return {
          fp: 'u11_5_l1_st_' + start + '_' + ans,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l1',
          sourceTag: '수학익힘 유형 · 10까지 순서',
          prompt: '수의 순서를 보고 빈칸(<b>?</b>)에 알맞은 수를 써 보세요.',
          visual: { type: 'number-strip', cells: cells, highlight: [blankIdx] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '왼쪽에서 오른쪽으로 1씩 커지는 순서예요.',
            ans === 10 ? '9보다 1만큼 더 큰 수예요.' : ((ans - 1) + ' 다음 수이자 ' + (ans + 1) + ' 바로 앞 수예요.')
          ],
          explanation: '1씩 커지는 수의 순서에 따라 빈칸에 알맞은 수는 ' + ans + '입니다.',
          parentTip: '9 다음 수가 10임을 수 배열에서 자연스럽게 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l1_make10_pw',
      lessonIds: ['1-1-u5-l1'],
      level: 2,
      family: 'f_split10',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(1, 9);
        const b = 10 - a;
        const leftBlank = rng.bool();
        const ans = leftBlank ? a : b;
        const given = leftBlank ? b : a;
        return {
          fp: 'u11_5_l1_pw10_' + a + '_' + (leftBlank ? 'L' : 'R'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l1',
          sourceTag: '교과서 원형 · 10 가르기',
          prompt: '10을 두 수로 가르기 하려고 합니다. 빈칸(<b>?</b>)에 알맞은 수는 얼마일까요?',
          visual: { type: 'part-whole', whole: 10, a: leftBlank ? null : a, b: leftBlank ? b : null },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '두 수를 모았을 때 10이 되어야 해요.',
            ko.w(given, '과/와') + ' ' + ko.w(ans, '을/를') + ' 모으면 10이 돼요.'
          ],
          explanation: '10은 ' + ko.w(a, '과/와') + ' ' + ko.w(b, '으로/로') + ' 가를 수 있으므로 빈칸은 ' + ans + '입니다.',
          parentTip: '교과서 110쪽 원형입니다. 10의 짝꿍 수(1-9, 2-8, 3-7, 4-6, 5-5)를 손가락으로 익혀 보세요.'
        };
      }
    },

    /* ==================== L2: 십몇을 알아볼까요 (Lv.1 2종 + Lv.2 3종) ==================== */
    {
      id: 'u11_5_lv1_l2_tens_ones',
      lessonIds: ['1-1-u5-l2'],
      level: 1,
      family: 'f_teen_to',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const o = rng.int(1, 9);
        const n = 10 + o;
        return {
          fp: 'u11_5_l2_to_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l2',
          sourceTag: '교과서 개념 · 십몇 쓰기',
          prompt: '10개씩 묶음 <b>1개</b>와 낱개 <b>' + o + '개</b>가 나타내는 수는 얼마일까요?',
          visual: { type: 'tens-ones', tens: 1, ones: o, labels: true },
          inputType: 'keypad',
          answer: String(n),
          answerDisplay: String(n),
          hints: [
            '10개씩 묶음 1개는 10이에요.',
            '10과 낱개 ' + o + '개를 모으면 ' + ko.w(n, '이에요/예요') + '.'
          ],
          explanation: '10개씩 묶음 1개와 낱개 ' + o + '개가 나타내는 수는 ' + n + '입니다.',
          parentTip: '10개씩 묶음 1개와 낱개 몇 개가 곧 십몇임을 소리 내어 읽게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv1_l2_read_teens',
      lessonIds: ['1-1-u5-l2'],
      level: 1,
      family: 'f_teen_read',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const o = rng.int(1, 9);
        const n = 10 + o;
        const useNative = rng.bool();
        const ans = useNative ? readNative(n) : readSino(n);
        const o1 = o === 9 ? 8 : o + 1;
        const o2 = o === 1 ? 2 : o - 1;
        const c1 = useNative ? readNative(10 + o1) : readSino(10 + o1);
        const c2 = useNative ? readNative(10 + o2) : readSino(10 + o2);
        const c3 = useNative ? ('일' + readNative(o)) : ('일' + readSino(o));
        return {
          fp: 'u11_5_l2_rt_' + n + '_' + (useNative ? 'n' : 's'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l2',
          sourceTag: '교과서 개념 · 십몇 읽기',
          prompt: '모형이 나타내는 수를 바르게 읽은 것은 어느 것인가요?',
          visual: { type: 'tens-ones', tens: 1, ones: o, labels: true },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [c1, c2, c3]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '10개씩 묶음 1개와 낱개 ' + o + '개이므로 ' + ko.w(n, '이에요/예요') + '.',
            ko.w(n, '은/는') + ' ‘' + readSino(n) + '’ 또는 ‘' + readNative(n) + '’' + ko.j(readNative(n), '이라고/라고') + ' 읽어요.'
          ],
          explanation: ko.w(n, '은/는') + ' ‘' + readSino(n) + '’ 또는 ‘' + readNative(n) + '’' + ko.j(readNative(n), '이라고/라고') + ' 읽습니다.',
          parentTip: '11~19는 두 가지 읽기 방법(십몇 / 열몇)을 모두 익혀 두어야 합니다.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l2_count_teens',
      lessonIds: ['1-1-u5-l2'],
      level: 2,
      family: 'f_teen_cnt',
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const it = rng.pick(ITEMS);
        const o = rng.int(1, 9);
        const n = 10 + o;
        return {
          fp: 'u11_5_l2_ct_' + n + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l2',
          sourceTag: '수학익힘 유형 · 10개씩 묶어 세기',
          prompt: ko.w(it.name, '을/를') + ' 10' + it.unit + '씩 묶어 세어 보고, 모두 몇 ' + it.unit + '인지 써 보세요.',
          visual: { type: 'count-objects', kind: it.kind, count: n, perRow: 5, size: 'sm' },
          inputType: 'keypad',
          answer: String(n),
          answerDisplay: n + it.unit,
          answerUnit: it.unit,
          hints: [
            '한 줄에 5' + it.unit + '씩 있으므로 두 줄을 묶으면 10' + it.unit + ko.j(it.unit, '이에요/예요') + '.',
            '10' + it.unit + '씩 1묶음과 낱개 ' + o + it.unit + ko.j(it.unit, '이/가') + ' 있으므로 ' + n + it.unit + ko.j(it.unit, '이에요/예요') + '.'
          ],
          explanation: '10' + it.unit + '씩 1묶음과 낱개 ' + o + it.unit + '이므로 모두 ' + n + it.unit + '입니다.',
          parentTip: '교과서 113쪽처럼 먼저 10개를 묶고 남은 낱개만 이어 세도록 지도해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l2_ones_first_teen',
      lessonIds: ['1-1-u5-l2'],
      level: 2,
      family: 'f_teen_struct',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const o = rng.int(2, 9);
        const n = 10 + o;
        const askOnes = rng.bool();
        if (askOnes) {
          return {
            fp: 'u11_5_l2_oft_o_' + n,
            lessonId: (ctx && ctx.lessonId) || '1-1-u5-l2',
            sourceTag: '징검다리 · 십몇의 구성',
            prompt: '<b>' + n + '</b>' + ko.j(n, '은/는') + ' 10개씩 묶음 1개와 낱개 <b>□</b>개입니다. □ 안에 알맞은 수를 써넣으세요.',
            visual: { type: 'formula-card', html: '<b>' + n + '</b> → 10개씩 묶음 <b>1</b>개, 낱개 <span class="inline-blank"></span>개' },
            inputType: 'keypad',
            answer: String(o),
            answerDisplay: String(o),
            hints: [
              ko.w(n, '은/는') + ' 10개씩 묶음 1개와 낱개 몇 개로 이루어져 있나요?',
              '낱개는 ' + o + '개예요.'
            ],
            explanation: ko.w(n, '은/는') + ' 10개씩 묶음 1개와 낱개 ' + o + '개입니다.',
            parentTip: '십몇의 앞 숫자는 10개씩 묶음 수(1), 뒤 숫자는 낱개 수임을 다져 주세요.'
          };
        }
        return {
          fp: 'u11_5_l2_oft_n_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l2',
          sourceTag: '징검다리 · 낱개 먼저 제시',
          prompt: '<b>낱개 ' + o + '개</b>와 <b>10개씩 묶음 1개</b>가 나타내는 수는 얼마일까요?',
          visual: { type: 'formula-card', html: '낱개 <b>' + o + '</b>개 · 10개씩 묶음 <b>1</b>개 → <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(n),
          answerDisplay: String(n),
          hints: [
            '낱개가 먼저 나와도 10개씩 묶음 수를 먼저 써야 해요.',
            '10개씩 묶음 1개와 낱개 ' + o + '개이므로 ' + ko.w(n, '이에요/예요') + '.'
          ],
          explanation: '10개씩 묶음 1개와 낱개 ' + o + '개가 나타내는 수는 ' + n + '입니다.',
          parentTip: '말하는 순서가 바뀌어도 항상 10개씩 묶음 수를 앞에 쓰는 원리를 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l2_compare_teens',
      lessonIds: ['1-1-u5-l2'],
      level: 2,
      family: 'f_teen_cmp',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(11, 19);
        const pool = [];
        for (let k = 11; k <= 19; k++) if (k !== a) pool.push(k);
        const b = rng.pick(pool);
        const ans = a > b ? '큽니다' : '작습니다';
        const wrong = a > b ? '작습니다' : '큽니다';
        return {
          fp: 'u11_5_l2_cmp_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l2',
          sourceTag: '교과서 원형 · 십몇 크기 비교',
          prompt: '두 수의 크기를 비교할 때 빈칸에 알맞은 말은 무엇인가요?<br/><b>' + a + '</b>' + ko.j(a, '은/는') + ' <b>' + b + '</b>보다 ( &nbsp;&nbsp;&nbsp; ).',
          visual: { type: 'digit-cards', cards: [String(a), String(b)] },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [wrong, '같습니다', '비교할 수 없습니다']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '두 수 모두 10개씩 묶음이 1개로 같으므로 낱개의 수를 비교해요.',
            ko.w(a, '은/는') + ' 낱개가 ' + (a - 10) + '개, ' + ko.w(b, '은/는') + ' 낱개가 ' + (b - 10) + '개이므로 ' + ko.w(a, '은/는') + ' ' + b + '보다 ' + ans + '.'
          ],
          explanation: ko.w(a, '은/는') + ' ' + b + '보다 ' + ans + '.',
          parentTip: '교과서 115쪽·익힘 71쪽 원형입니다. ‘큽니다 / 작습니다’ 문장으로 정확히 비교해 보세요.'
        };
      }
    },

    /* ==================== L3: 모으기와 가르기를 해 볼까요 (Lv.1 2종 + Lv.2 2종) ==================== */
    {
      id: 'u11_5_lv1_l3_compose_teen',
      lessonIds: ['1-1-u5-l3'],
      level: 1,
      family: 'f_teen_comp',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(4, 9);
        const b = rng.int(11 - a, 9);
        const total = a + b;
        return {
          fp: 'u11_5_l3_comp_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l3',
          sourceTag: '교과서 개념 · 십몇 모으기',
          prompt: '두 수를 모으기 하려고 합니다. 빈칸(<b>?</b>)에 알맞은 수는 얼마일까요?',
          visual: { type: 'part-whole', whole: null, a: a, b: b },
          inputType: 'keypad',
          answer: String(total),
          answerDisplay: String(total),
          hints: [
            ko.w(Math.max(a, b), '을/를') + ' 먼저 두고 ' + Math.min(a, b) + '만큼 이어 세어 보세요.',
            ko.w(a, '과/와') + ' ' + ko.w(b, '을/를') + ' 모으면 ' + ko.w(total, '이에요/예요') + '.'
          ],
          explanation: ko.w(a, '과/와') + ' ' + ko.w(b, '을/를') + ' 모으기 하면 ' + total + '입니다.',
          parentTip: '교과서 117쪽처럼 큰 수부터 이어 세거나 10을 먼저 만들어 모아 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv1_l3_decompose_teen',
      lessonIds: ['1-1-u5-l3'],
      level: 1,
      family: 'f_teen_decomp',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const whole = rng.int(11, 18);
        const minA = Math.max(2, whole - 9);
        const maxA = Math.min(9, whole - 2);
        const a = rng.int(minA, maxA);
        const b = whole - a;
        const leftBlank = rng.bool();
        const ans = leftBlank ? a : b;
        const given = leftBlank ? b : a;
        return {
          fp: 'u11_5_l3_dec_' + whole + '_' + a + '_' + (leftBlank ? 'L' : 'R'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l3',
          sourceTag: '교과서 개념 · 십몇 가르기',
          prompt: '<b>' + whole + '</b>' + ko.j(whole, '을/를') + ' 가르기 하려고 합니다. 빈칸(<b>?</b>)에 알맞은 수는 얼마일까요?',
          visual: { type: 'part-whole', whole: whole, a: leftBlank ? null : a, b: leftBlank ? b : null },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            ko.w(given, '과/와') + ' 어느 수를 모으면 ' + ko.w(whole, '이/가') + ' 될까요?',
            given + '부터 ' + whole + '까지 이어 세면 ' + ans + '번이에요.'
          ],
          explanation: ko.w(whole, '은/는') + ' ' + ko.w(a, '과/와') + ' ' + ko.w(b, '으로/로') + ' 가를 수 있으므로 빈칸은 ' + ans + '입니다.',
          parentTip: '교과서 118쪽 원형입니다. 바둑돌이나 손가락 이어 세기로 남은 수를 찾아보게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l3_ten_and_ones_pw',
      lessonIds: ['1-1-u5-l3'],
      level: 2,
      family: 'f_teen_10pw',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const o = rng.int(1, 9);
        const whole = 10 + o;
        const mode = rng.pick(['whole', 'ten', 'one']);
        const ans = mode === 'whole' ? whole : (mode === 'ten' ? 10 : o);
        return {
          fp: 'u11_5_l3_10pw_' + whole + '_' + mode,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l3',
          sourceTag: '징검다리 · 10과 낱개 가르기·모으기',
          prompt: '모으기와 가르기 그림에서 빈칸(<b>?</b>)에 알맞은 수를 써넣으세요.',
          visual: {
            type: 'part-whole',
            whole: mode === 'whole' ? null : whole,
            a: mode === 'ten' ? null : 10,
            b: mode === 'one' ? null : o
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '십몇은 10과 낱개로 가르고 모을 수 있어요.',
            '10과 ' + ko.w(o, '을/를') + ' 모으면 ' + ko.w(whole, '이에요/예요') + '.'
          ],
          explanation: '10과 ' + ko.w(o, '을/를') + ' 모으면 ' + ko.w(whole, '이/가') + ' 되므로 빈칸에 알맞은 수는 ' + ans + '입니다.',
          parentTip: '십몇을 10과 낱개로 바로 가르고 모으는 감각을 익히는 징검다리 문항입니다.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l3_pick2_marbles',
      lessonIds: ['1-1-u5-l3'],
      level: 2,
      family: 'f_teen_pick2',
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const cases = [
          { a: 7, b: 8, c: 9, target: 15, ans: '빨간색과 파란색', wrongs: ['빨간색과 초록색', '파란색과 초록색', '세 가지 모두'] },
          { a: 7, b: 8, c: 9, target: 16, ans: '빨간색과 초록색', wrongs: ['빨간색과 파란색', '파란색과 초록색', '세 가지 모두'] },
          { a: 7, b: 8, c: 9, target: 17, ans: '파란색과 초록색', wrongs: ['빨간색과 파란색', '빨간색과 초록색', '세 가지 모두'] },
          { a: 6, b: 8, c: 9, target: 14, ans: '빨간색과 파란색', wrongs: ['빨간색과 초록색', '파란색과 초록색', '세 가지 모두'] },
          { a: 5, b: 7, c: 9, target: 12, ans: '빨간색과 파란색', wrongs: ['빨간색과 초록색', '파란색과 초록색', '세 가지 모두'] }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u11_5_l3_p2m_' + sc.a + '_' + sc.b + '_' + sc.c + '_' + sc.target,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l3',
          sourceTag: '익힘 원형 · 구슬 2가지 골라 모으기',
          prompt: '세 가지 색 구슬 중 <b>두 가지</b>를 골라 모아 <b>' + sc.target + '개</b>를 만들려고 합니다. 어느 두 색을 골라야 할까요?',
          visual: {
            type: 'info-table',
            headers: ['구슬 색', '빨간색', '파란색', '초록색'],
            rows: [['개수', sc.a + '개', sc.b + '개', sc.c + '개']]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '두 가지 구슬의 수를 하나씩 모아 ' + ko.w(sc.target, '이/가') + ' 되는 짝을 찾아보세요.',
            sc.ans + ' 구슬을 모으면 ' + sc.target + '개가 돼요.'
          ],
          explanation: sc.ans + ' 구슬을 모으면 모두 ' + sc.target + '개가 됩니다.',
          parentTip: '익힘 73쪽 3번 원형입니다. 세 가지 중 두 가지를 짝지어 모아 보는 추론 연습입니다.'
        };
      }
    },

    /* ==================== L4: 10개씩 묶어 세어 볼까요 (Lv.1 2종 + Lv.2 3종) ==================== */
    {
      id: 'u11_5_lv1_l4_tens_read',
      lessonIds: ['1-1-u5-l4'],
      level: 1,
      family: 'f_tens_val',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const t = rng.int(2, 5);
        const val = t * 10;
        const askVal = rng.bool();
        if (askVal) {
          return {
            fp: 'u11_5_l4_tr_v_' + t,
            lessonId: (ctx && ctx.lessonId) || '1-1-u5-l4',
            sourceTag: '교과서 개념 · 몇십 쓰기',
            prompt: '10개씩 묶음이 <b>' + t + '개</b>이면 얼마일까요?',
            visual: { type: 'tens-ones', tens: t, ones: 0, labels: true },
            inputType: 'keypad',
            answer: String(val),
            answerDisplay: String(val),
            hints: [
              '10개씩 묶음 1개는 10이에요.',
              '10씩 ' + t + '번 묶어 세면 ' + ko.w(val, '이에요/예요') + '.'
            ],
            explanation: '10개씩 묶음 ' + t + '개는 ' + val + '입니다.',
            parentTip: '10, 20, 30, 40, 50을 10개씩 묶음 개수와 연결해 리듬감 있게 읽어 보세요.'
          };
        }
        return {
          fp: 'u11_5_l4_tr_b_' + t,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l4',
          sourceTag: '교과서 개념 · 몇십 묶음 수',
          prompt: '<b>' + val + '</b>' + ko.j(val, '은/는') + ' 10개씩 묶음이 몇 개인가요?',
          visual: { type: 'tens-ones', tens: t, ones: 0, labels: false },
          inputType: 'keypad',
          answer: String(t),
          answerDisplay: t + '개',
          answerUnit: '개',
          hints: [
            '그림의 10개씩 묶음 막대가 몇 개인지 세어 보세요.',
            ko.w(val, '은/는') + ' 10개씩 묶음이 ' + t + '개예요.'
          ],
          explanation: ko.w(val, '은/는') + ' 10개씩 묶음 ' + t + '개입니다.',
          parentTip: '20→2개, 30→3개, 40→4개, 50→5개처럼 앞 숫자가 묶음 수임을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv1_l4_tens_name',
      lessonIds: ['1-1-u5-l4'],
      level: 1,
      family: 'f_tens_name',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const t = rng.int(2, 5);
        const val = t * 10;
        const useNative = rng.bool();
        const ans = useNative ? readNative(val) : readSino(val);
        const others = [2, 3, 4, 5].filter(function (x) { return x !== t; }).map(function (x) {
          return useNative ? readNative(x * 10) : readSino(x * 10);
        });
        return {
          fp: 'u11_5_l4_tn_' + val + '_' + (useNative ? 'n' : 's'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l4',
          sourceTag: '교과서 개념 · 몇십 읽기',
          prompt: '모형이 나타내는 수(<b>' + val + '</b>)' + ko.j(val, '을/를') + ' 바르게 읽은 것은 어느 것인가요?',
          visual: { type: 'tens-ones', tens: t, ones: 0, labels: true },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, others),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '10개씩 묶음이 ' + t + '개이므로 ' + ko.w(val, '이에요/예요') + '.',
            ko.w(val, '은/는') + ' ‘' + readSino(val) + '’ 또는 ‘' + readNative(val) + '’' + ko.j(readNative(val), '이라고/라고') + ' 읽어요.'
          ],
          explanation: ko.w(val, '은/는') + ' ‘' + readSino(val) + '’ 또는 ‘' + readNative(val) + '’' + ko.j(readNative(val), '이라고/라고') + ' 읽습니다.',
          parentTip: '20(스물), 30(서른), 40(마흔), 50(쉰) 두 가지 읽기를 모두 소리 내어 익혀 보세요.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l4_skip10_strip',
      lessonIds: ['1-1-u5-l4'],
      level: 2,
      family: 'f_tens_skip',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const up = rng.bool();
        const arr = up ? [10, 20, 30, 40, 50] : [50, 40, 30, 20, 10];
        const idx = rng.int(1, 4);
        const ans = arr[idx];
        arr[idx] = null;
        return {
          fp: 'u11_5_l4_ss_' + (up ? 'u' : 'd') + '_' + idx,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l4',
          sourceTag: '수학익힘 유형 · 10씩 세기',
          prompt: '10씩 차례대로 센 수 배열입니다. 빈칸(<b>?</b>)에 알맞은 수를 써 보세요.',
          visual: { type: 'number-strip', cells: arr, highlight: [idx] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            up ? '오른쪽으로 갈수록 10씩 커지는 순서예요.' : '오른쪽으로 갈수록 10씩 작아지는 순서예요.',
            '빈칸에 알맞은 수는 ' + ko.w(ans, '이에요/예요') + '.'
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
      family: 'f_tens_story',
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
            sourceTag: '수학익힘 유형 · 10씩 묶음 상자',
            prompt: ko.w(name, '이/가') + ' ' + it.name + ' <b>' + total + it.unit + '</b>' + ko.j(it.unit, '을/를') + ' 10' + it.unit + '씩 한 상자에 담으려고 합니다. 모두 몇 상자가 될까요?',
            visual: { type: 'tens-ones', tens: t, ones: 0, labels: false },
            inputType: 'keypad',
            answer: String(t),
            answerDisplay: t + '상자',
            answerUnit: '상자',
            hints: [
              ko.w(total, '은/는') + ' 10개씩 묶음이 몇 개인지 세어 보세요.',
              '10씩 ' + t + '묶음이므로 ' + t + '상자예요.'
            ],
            explanation: ko.w(total, '은/는') + ' 10개씩 ' + t + '묶음이므로 모두 ' + t + '상자가 됩니다.',
            parentTip: '익힘 74쪽처럼 10개씩 한 상자에 담아 보며 몇 묶음인지 익히게 해 주세요.'
          };
        }
        return {
          fp: 'u11_5_l4_bs_t_' + t + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l4',
          sourceTag: '수학익힘 유형 · 10씩 몇 묶음',
          prompt: ko.w(name, '이/가') + ' ' + ko.w(it.name, '을/를') + ' 10' + it.unit + '씩 <b>' + t + '묶음</b> 가지고 있습니다. ' + ko.w(it.name, '은/는') + ' 모두 몇 ' + it.unit + '일까요?',
          visual: { type: 'tens-ones', tens: t, ones: 0, labels: false },
          inputType: 'keypad',
          answer: String(total),
          answerDisplay: total + it.unit,
          answerUnit: it.unit,
          hints: [
            '1묶음에 10' + it.unit + '씩 들어 있어요.',
            '10씩 ' + t + '번 묶어 세면 ' + total + it.unit + ko.j(it.unit, '이에요/예요') + '.'
          ],
          explanation: '10' + it.unit + '씩 ' + t + '묶음이므로 모두 ' + total + it.unit + '입니다.',
          parentTip: '곱셈 기호 없이 10, 20, 30… 묶어 세기로 전체 수를 구합니다.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l4_compare_tens',
      lessonIds: ['1-1-u5-l4'],
      level: 2,
      family: 'f_tens_cmp',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const pair = rng.sample([2, 3, 4, 5], 2);
        const a = pair[0] * 10;
        const b = pair[1] * 10;
        const ans = a > b ? '큽니다' : '작습니다';
        const wrong = a > b ? '작습니다' : '큽니다';
        return {
          fp: 'u11_5_l4_cmp_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l4',
          sourceTag: '징검다리 · 몇십 크기 비교',
          prompt: '두 수의 크기를 비교할 때 빈칸에 알맞은 말은 무엇인가요?<br/><b>' + a + '</b>' + ko.j(a, '은/는') + ' <b>' + b + '</b>보다 ( &nbsp;&nbsp;&nbsp; ).',
          visual: { type: 'digit-cards', cards: [String(a), String(b)] },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [wrong, '같습니다', '비교할 수 없습니다']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            ko.w(a, '은/는') + ' 10개씩 묶음 ' + pair[0] + '개, ' + ko.w(b, '은/는') + ' 10개씩 묶음 ' + pair[1] + '개예요.',
            '10개씩 묶음이 더 많은 쪽이 큰 수이므로 ' + ko.w(a, '은/는') + ' ' + b + '보다 ' + ans + '.'
          ],
          explanation: '10개씩 묶음의 수를 비교하면 ' + ko.w(a, '은/는') + ' ' + b + '보다 ' + ans + '.',
          parentTip: '교과서 123쪽·익힘 75쪽 원형입니다. 몇십의 크기는 10묶음 개수로 비교해요.'
        };
      }
    },

    /* ==================== L5: 50까지의 수를 세어 볼까요 (Lv.1 3종 + Lv.2 2종) ==================== */
    {
      id: 'u11_5_lv1_l5_tens_ones_50',
      lessonIds: ['1-1-u5-l5'],
      level: 1,
      family: 'f_50_to',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const t = rng.int(2, 4);
        const o = rng.int(1, 9);
        const n = t * 10 + o;
        return {
          fp: 'u11_5_l5_to_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l5',
          sourceTag: '교과서 개념 · 50까지의 수 쓰기',
          prompt: '10개씩 묶음 <b>' + t + '개</b>와 낱개 <b>' + o + '개</b>가 나타내는 수는 얼마일까요?',
          visual: { type: 'tens-ones', tens: t, ones: o, labels: true },
          inputType: 'keypad',
          answer: String(n),
          answerDisplay: String(n),
          hints: [
            '10개씩 묶음 ' + t + '개는 ' + (t * 10) + '이에요.',
            ko.w(t * 10, '과/와') + ' 낱개 ' + o + '개를 모으면 ' + ko.w(n, '이에요/예요') + '.'
          ],
          explanation: '10개씩 묶음 ' + t + '개(' + (t * 10) + ')와 낱개 ' + o + '개를 모으면 ' + n + '입니다.',
          parentTip: '10개씩 묶음 수를 먼저, 낱개 수를 나중에 써서 두 자리 수를 나타내게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv1_l5_read_50',
      lessonIds: ['1-1-u5-l5'],
      level: 1,
      family: 'f_50_read',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const t = rng.int(2, 4);
        const o = rng.int(1, 9);
        const n = t * 10 + o;
        const useNative = rng.bool();
        const ans = useNative ? readNative(n) : readSino(n);
        const o1 = o === 9 ? 8 : o + 1;
        const o2 = o === 1 ? 2 : o - 1;
        const c1 = useNative ? readNative(t * 10 + o1) : readSino(t * 10 + o1);
        const c2 = useNative ? readNative(t * 10 + o2) : readSino(t * 10 + o2);
        const sw = o * 10 + t;
        const c3 = (sw <= 50 && sw !== n)
          ? (useNative ? readNative(sw) : readSino(sw))
          : (useNative ? readNative((t === 4 ? 3 : t + 1) * 10 + o) : readSino((t === 4 ? 3 : t + 1) * 10 + o));
        return {
          fp: 'u11_5_l5_rd_' + n + '_' + (useNative ? 'n' : 's'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l5',
          sourceTag: '교과서 개념 · 50까지의 수 읽기',
          prompt: '모형이 나타내는 수(<b>' + n + '</b>)' + ko.j(n, '을/를') + ' 바르게 읽은 것은 어느 것인가요?',
          visual: { type: 'tens-ones', tens: t, ones: o, labels: true },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [c1, c2, c3]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '10개씩 묶음 ' + t + '개와 낱개 ' + o + '개이므로 ' + ko.w(n, '이에요/예요') + '.',
            ko.w(n, '은/는') + ' ‘' + readSino(n) + '’ 또는 ‘' + readNative(n) + '’' + ko.j(readNative(n), '이라고/라고') + ' 읽어요.'
          ],
          explanation: ko.w(n, '은/는') + ' ‘' + readSino(n) + '’ 또는 ‘' + readNative(n) + '’' + ko.j(readNative(n), '이라고/라고') + ' 읽습니다.',
          parentTip: '‘이십삼 / 스물셋’처럼 두 가지 읽기 방법을 짝지어 소리 내어 읽어 보세요.'
        };
      }
    },
    {
      id: 'u11_5_lv1_l5_table_fill',
      lessonIds: ['1-1-u5-l5'],
      level: 1,
      family: 'f_50_table',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const t = rng.int(2, 4);
        const o = rng.int(1, 9);
        const n = t * 10 + o;
        const label = rng.pick(['무궁화', '나팔꽃', '해바라기', '새']);
        return {
          fp: 'u11_5_l5_tf_' + n + '_' + label,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l5',
          sourceTag: '익힘 원형 · 묶음과 낱개 표',
          prompt: '표의 빈칸 <b>㉠</b>과 <b>㉡</b>에 알맞은 수를 각각 써넣으세요.',
          visual: {
            type: 'info-table',
            headers: ['이름', '10개씩 묶음', '낱개', '수'],
            rows: [[label, '㉠', String(o), String(n)], ['별', String(t === 4 ? 3 : t + 1), '㉡', String((t === 4 ? 3 : t + 1) * 10 + (o === 9 ? 5 : o + 1))]]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 1 },
            { id: 'b', label: '㉡', maxLen: 1 }
          ],
          answer: [String(t), String(o === 9 ? 5 : o + 1)],
          answerDisplay: '㉠ ' + t + ', ㉡ ' + (o === 9 ? 5 : o + 1),
          hints: [
            ko.w(n, '은/는') + ' 10개씩 묶음 ' + t + '개와 낱개 ' + o + '개예요.',
            '둘째 줄의 수에서 낱개 숫자를 찾아 ㉡에 써요.'
          ],
          explanation: ko.w(n, '은/는') + ' 10개씩 묶음이 ' + t + '개이므로 ㉠ = ' + t + ', 둘째 줄의 낱개는 ' + (o === 9 ? 5 : o + 1) + '이므로 ㉡ = ' + (o === 9 ? 5 : o + 1) + '입니다.',
          parentTip: '익힘 76쪽 1번 원형입니다. 표에서 10개씩 묶음 수와 낱개 수를 정확히 대응시켜 보세요.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l5_decompose_50',
      lessonIds: ['1-1-u5-l5'],
      level: 2,
      family: 'f_50_decomp',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const t = rng.int(2, 4);
        const o = rng.int(1, 9);
        const n = t * 10 + o;
        const mode = rng.pick(['tens', 'ones', 'rev']);
        if (mode === 'tens') {
          return {
            fp: 'u11_5_l5_dc_t_' + n,
            lessonId: (ctx && ctx.lessonId) || '1-1-u5-l5',
            sourceTag: '수학익힘 유형 · 묶음 수 찾기',
            prompt: '<b>' + n + '</b>' + ko.j(n, '은/는') + ' 10개씩 묶음 <b>□</b>개와 낱개 ' + o + '개입니다. □ 안에 알맞은 수는 얼마일까요?',
            visual: { type: 'formula-card', html: '<b>' + n + '</b> → 10개씩 묶음 <span class="inline-blank"></span>개, 낱개 <b>' + o + '</b>개' },
            inputType: 'keypad',
            answer: String(t),
            answerDisplay: String(t),
            hints: [ko.w(n, '은/는') + ' ' + ko.w(t * 10, '과/와') + ' ' + ko.w(o, '으로/로') + ' 이루어져 있어요.', '10개씩 묶음은 ' + t + '개예요.'],
            explanation: ko.w(n, '은/는') + ' 10개씩 묶음 ' + t + '개와 낱개 ' + o + '개입니다.',
            parentTip: '두 자리 수의 앞 숫자가 10개씩 묶음의 수임을 반복해 확인해 주세요.'
          };
        }
        if (mode === 'ones') {
          return {
            fp: 'u11_5_l5_dc_o_' + n,
            lessonId: (ctx && ctx.lessonId) || '1-1-u5-l5',
            sourceTag: '수학익힘 유형 · 낱개 수 찾기',
            prompt: '<b>' + n + '</b>' + ko.j(n, '은/는') + ' 10개씩 묶음 ' + t + '개와 낱개 <b>□</b>개입니다. □ 안에 알맞은 수는 얼마일까요?',
            visual: { type: 'formula-card', html: '<b>' + n + '</b> → 10개씩 묶음 <b>' + t + '</b>개, 낱개 <span class="inline-blank"></span>개' },
            inputType: 'keypad',
            answer: String(o),
            answerDisplay: String(o),
            hints: [ko.w(n, '은/는') + ' 10개씩 묶음 ' + t + '개와 낱개 몇 개인가요?', '낱개는 ' + o + '개예요.'],
            explanation: ko.w(n, '은/는') + ' 10개씩 묶음 ' + t + '개와 낱개 ' + o + '개입니다.',
            parentTip: '수를 묶음과 낱개로 분해해 말하는 연습을 자주 해 주세요.'
          };
        }
        return {
          fp: 'u11_5_l5_dc_r_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l5',
          sourceTag: '수학익힘 유형 · 순서 바뀐 묶음과 낱개',
          prompt: '<b>낱개 ' + o + '개</b>와 <b>10개씩 묶음 ' + t + '개</b>가 나타내는 수는 얼마일까요?',
          visual: { type: 'formula-card', html: '낱개 <b>' + o + '</b>개 · 10개씩 묶음 <b>' + t + '</b>개 → <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(n),
          answerDisplay: String(n),
          hints: ['순서에 속지 말고 10개씩 묶음 수를 먼저 써요.', '10개씩 묶음 ' + t + '개와 낱개 ' + o + '개이므로 ' + ko.w(n, '이에요/예요') + '.'],
          explanation: '10개씩 묶음 ' + t + '개와 낱개 ' + o + '개가 나타내는 수는 ' + n + '입니다.',
          parentTip: '낱개를 먼저 말해도 항상 10개씩 묶음 수가 앞자리임을 꼭 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l5_grid50_count',
      lessonIds: ['1-1-u5-l5'],
      level: 2,
      family: 'f_50_grid',
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const t = rng.int(2, 4);
        const o = rng.int(1, 9);
        const n = t * 10 + o;
        const col = rng.pick([
          { c: '#60A5FA', s: '#1D4ED8' },
          { c: '#34D399', s: '#047857' },
          { c: '#FBBF24', s: '#B45309' },
          { c: '#F472B6', s: '#BE185D' }
        ]);
        return {
          fp: 'u11_5_l5_g50_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l5',
          sourceTag: '익힘 원형 · 50칸 격자 세기',
          prompt: '한 줄에 10칸씩 있는 격자판입니다. 색칠된 칸은 모두 몇 칸인가요?',
          visual: { type: 'ten-strip-color', mode: 'grid50', filled: n, color: col.c, stroke: col.s, caption: '한 줄은 10칸이에요.' },
          inputType: 'keypad',
          answer: String(n),
          answerDisplay: n + '칸',
          answerUnit: '칸',
          hints: [
            '가득 칠해진 줄이 ' + t + '줄이므로 ' + (t * 10) + '칸이에요.',
            '마지막 줄에 ' + o + '칸이 더 칠해져 있으므로 모두 ' + n + '칸이에요.'
          ],
          explanation: '10칸씩 ' + t + '줄(' + (t * 10) + '칸)과 낱개 ' + o + '칸이므로 모두 ' + n + '칸입니다.',
          parentTip: '익힘 77쪽 3번 원형입니다. 10칸 줄 단위로 묶어 세는 연습을 해 보세요.'
        };
      }
    },

    /* ==================== L6: 50까지 수의 순서를 알아볼까요 (Lv.1 2종 + Lv.2 2종) ==================== */
    {
      id: 'u11_5_lv1_l6_more_less_1',
      lessonIds: ['1-1-u5-l6'],
      level: 1,
      family: 'f_ord_ml1',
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
          sourceTag: '교과서 개념 · 1 큰 수 · 1 작은 수',
          prompt: '<b>' + safeN + '</b>보다 1만큼 더 ' + (isMore ? '큰' : '작은') + ' 수는 얼마일까요?',
          visual: { type: 'number-strip', cells: safeCells, highlight: [blankIdx] },
          inputType: 'keypad',
          answer: String(safeAns),
          answerDisplay: String(safeAns),
          hints: [
            isMore ? (safeN + ' 바로 다음에 오는 수예요.') : (safeN + ' 바로 앞에 오는 수예요.'),
            '정답은 ' + ko.w(safeAns, '이에요/예요') + '.'
          ],
          explanation: safeN + '보다 1만큼 더 ' + (isMore ? '큰' : '작은') + ' 수는 ' + safeAns + '입니다.',
          parentTip: '특히 19→20, 29→30, 39→40, 49→50 경계를 소리 내어 세어 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv1_l6_hchart_blank',
      lessonIds: ['1-1-u5-l6'],
      level: 1,
      family: 'f_ord_chart',
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const n = rng.int(11, 50);
        return {
          fp: 'u11_5_l6_hcb_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l6',
          sourceTag: '교과서 개념 · 50 수 배열표',
          prompt: '1부터 50까지의 수 배열표에서 색칠된 빈칸에 알맞은 수를 써 보세요.',
          visual: { type: 'hundred-chart', from: 1, to: 50, cols: 10, blanks: [n], highlight: [n] },
          inputType: 'keypad',
          answer: String(n),
          answerDisplay: String(n),
          hints: [
            '빈칸의 바로 앞이나 뒤의 수를 살펴보세요.',
            n % 10 === 1 ? '윗줄 끝 수보다 1만큼 더 큰 수예요.' : ((n - 1) + '보다 1만큼 더 큰 수예요.')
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
      family: 'f_ord_strip',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const up = rng.bool();
        const useBoundary = rng.chance(0.5);
        let start;
        if (useBoundary) {
          const dec = rng.pick([20, 30, 40]);
          start = up ? (dec - 2) : (dec + 2);
        } else {
          start = up ? rng.int(15, 45) : rng.int(20, 50);
        }
        const cells = [];
        for (let i = 0; i < 5; i++) cells.push(up ? start + i : start - i);
        const blankIdx = useBoundary ? 2 : rng.int(1, 3);
        const ans = cells[blankIdx];
        cells[blankIdx] = null;
        return {
          fp: 'u11_5_l6_os_' + (up ? 'u' : 'd') + '_' + start + '_' + blankIdx,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l6',
          sourceTag: '수학익힘 유형 · 앞으로·거꾸로 세기',
          prompt: '수의 순서를 보고 빈칸(<b>?</b>)에 알맞은 수를 써 보세요.',
          visual: { type: 'number-strip', cells: cells, highlight: [blankIdx] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            up ? '오른쪽으로 갈수록 1씩 커지는 순서예요.' : '오른쪽으로 갈수록 1씩 작아지는 순서예요.',
            '앞 칸과 뒤 칸 사이의 수는 ' + ko.w(ans, '이에요/예요') + '.'
          ],
          explanation: '1씩 ' + (up ? '커지는' : '작아지는') + ' 순서이므로 빈칸에 알맞은 수는 ' + ans + '입니다.',
          parentTip: '42, 41, 40, 39, 38처럼 거꾸로 세며 10묶음이 바뀌는 경계도 익혀 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l6_hchart_down',
      lessonIds: ['1-1-u5-l6'],
      level: 2,
      family: 'f_ord_vert',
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
          sourceTag: '수학익힘 유형 · 수 배열표 위아래',
          prompt: '수 배열표에서 <b>' + n + '</b> 바로 ' + (isDown ? '아래' : '위') + ' 칸(색칠된 빈칸)에 들어갈 수는 얼마일까요?',
          visual: { type: 'hundred-chart', from: 1, to: 50, cols: 10, blanks: [ans], highlight: [ans] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '수 배열표에서 한 줄에는 수가 10개씩 놓여 있어요.',
            isDown ? '아래로 1칸 내려가면 10만큼 더 커져요.' : '위로 1칸 올라가면 10만큼 더 작아져요.'
          ],
          explanation: '수 배열표에서 바로 ' + (isDown ? '아래' : '위') + ' 칸은 10만큼 더 ' + (isDown ? '큰' : '작은') + ' 수이므로 ' + ans + '입니다.',
          parentTip: '세로줄에서는 낱개 숫자는 같고 10묶음 수만 1씩 바뀐다는 규칙을 발견하게 해 주세요.'
        };
      }
    },

    /* ==================== L7: 수의 크기를 비교해 볼까요 (Lv.1 2종 + Lv.2 3종) ==================== */
    {
      id: 'u11_5_lv1_l7_compare_word',
      lessonIds: ['1-1-u5-l7'],
      level: 1,
      family: 'f_cmp_word',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(11, 50);
        let b = rng.int(11, 50);
        while (b === a) b = rng.int(11, 50);
        const ans = a > b ? '큽니다' : '작습니다';
        const wrong = a > b ? '작습니다' : '큽니다';
        return {
          fp: 'u11_5_l7_cw_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l7',
          sourceTag: '교과서 개념 · 두 수 크기 비교',
          prompt: '두 수의 크기를 비교할 때 빈칸에 알맞은 말은 무엇인가요?<br/><b>' + a + '</b>' + ko.j(a, '은/는') + ' <b>' + b + '</b>보다 ( &nbsp;&nbsp;&nbsp; ).',
          visual: { type: 'digit-cards', cards: [String(a), String(b)] },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [wrong, '같습니다', '비교할 수 없습니다']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '먼저 10개씩 묶음의 수를 비교해요.',
            Math.floor(a / 10) === Math.floor(b / 10)
              ? '10개씩 묶음의 수가 같으므로 낱개의 수를 비교해요.'
              : '10개씩 묶음의 수가 더 많은 쪽이 큰 수예요.'
          ],
          explanation: ko.w(a, '은/는') + ' ' + b + '보다 ' + ans + '.',
          parentTip: '교과서 130쪽 원형입니다. 1학년 1학기에는 ‘큽니다 / 작습니다’ 문장으로 정확히 비교해 말해요.'
        };
      }
    },
    {
      id: 'u11_5_lv1_l7_pick_extreme',
      lessonIds: ['1-1-u5-l7'],
      level: 1,
      family: 'f_cmp_ext',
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
          sourceTag: '교과서 개념 · 가장 큰/작은 수',
          prompt: '다음 수 중에서 <b>가장 ' + (askMax ? '큰' : '작은') + ' 수</b>는 어느 것인가요?',
          visual: { type: 'digit-cards', cards: nums.map(String) },
          inputType: 'choice',
          choices: nums.map(String),
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 10개씩 묶음의 수를 살펴보세요.',
            '묶음 수가 같으면 낱개의 수를 비교해 가장 ' + (askMax ? '큰' : '작은') + ' 수 ' + ko.w(ans, '을/를') + ' 찾아요.'
          ],
          explanation: nums.join(', ') + ' 중에서 가장 ' + (askMax ? '큰' : '작은') + ' 수는 ' + ans + '입니다.',
          parentTip: '여러 수의 크기를 비교할 때도 항상 10개씩 묶음 수부터 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l7_compare_bundles_word',
      lessonIds: ['1-1-u5-l7'],
      level: 2,
      family: 'f_cmp_bundle',
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const t = rng.int(2, 4);
        const o = rng.int(1, 9);
        const a = t * 10 + o;
        let b = rng.int(15, 50);
        while (b === a) b = rng.int(15, 50);
        const askBig = rng.bool();
        const ans = askBig ? (a > b ? '가' : '나') : (a < b ? '가' : '나');
        const other = ans === '가' ? '나' : '가';
        return {
          fp: 'u11_5_l7_cbw_' + a + '_' + b + '_' + (askBig ? 'B' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l7',
          sourceTag: '수학익힘 유형 · 묶음 표현과 수 비교',
          prompt: '가와 나 중에서 더 <b>' + (askBig ? '큰' : '작은') + ' 수</b>는 어느 쪽인가요?',
          visual: {
            type: 'clue-box',
            title: '가와 나 비교',
            clues: [
              '<b>가</b>: 10개씩 묶음 ' + t + '개와 낱개 ' + o + '개',
              '<b>나</b>: ' + b
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [other, '두 수가 같다', '비교할 수 없다']),
          answer: ans,
          answerDisplay: ans + ' (가 ' + a + ', 나 ' + b + ')',
          hints: [
            '가는 10개씩 묶음 ' + t + '개와 낱개 ' + o + '개이므로 ' + ko.w(a, '이에요/예요') + '.',
            ko.w(a, '과/와') + ' ' + ko.w(b, '을/를') + ' 비교하면 더 ' + (askBig ? '큰' : '작은') + ' 쪽은 ' + ko.w(ans, '이에요/예요') + '.'
          ],
          explanation: '가는 ' + a + ', 나는 ' + b + '이므로 더 ' + (askBig ? '큰' : '작은') + ' 쪽은 ' + ans + '입니다.',
          parentTip: '묶음과 낱개로 적힌 표현을 먼저 두 자리 수로 바꾼 뒤 크기를 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l7_fork_maze_find',
      lessonIds: ['1-1-u5-l7'],
      level: 2,
      family: 'f_cmp_maze',
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const rule = rng.pick(['bigger', 'smaller']);
        const pool = [];
        for (let i = 12; i <= 49; i++) pool.push(i);
        const pick = rng.sample(pool, 6);
        const s1 = [pick[0], pick[1]];
        const s2 = [pick[2], pick[3], pick[4], pick[5]];
        const goals = ['가', '나', '다', '라'];
        const firstIdx = rule === 'bigger' ? (s1[0] > s1[1] ? 0 : 1) : (s1[0] < s1[1] ? 0 : 1);
        const secondOffset = firstIdx * 2;
        const secondIdx = rule === 'bigger'
          ? (s2[secondOffset] > s2[secondOffset + 1] ? secondOffset : secondOffset + 1)
          : (s2[secondOffset] < s2[secondOffset + 1] ? secondOffset : secondOffset + 1);
        const ans = goals[secondIdx];
        return {
          fp: 'u11_5_l7_fm_' + rule + '_' + pick.join('-'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l7',
          sourceTag: '익힘 원형 · 갈림길 길 찾기',
          prompt: '출발에서 시작하여 갈림길마다 <b>더 ' + (rule === 'bigger' ? '큰' : '작은') + ' 수</b>를 따라가면 어느 곳에 도착할까요?',
          visual: {
            type: 'compare-fork-maze',
            rule: rule,
            s1: s1,
            s2: s2,
            goals: goals,
            caption: '두 수의 크기를 비교하며 따라가세요.'
          },
          inputType: 'choice',
          choices: goals.slice(),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '첫 번째 갈림길에서 ' + ko.w(s1[0], '과/와') + ' ' + s1[1] + ' 중 더 ' + (rule === 'bigger' ? '큰' : '작은') + ' 수는 ' + ko.w(s1[firstIdx], '이에요/예요') + '.',
            '이어서 ' + ko.w(s2[secondOffset], '과/와') + ' ' + s2[secondOffset + 1] + ' 중 더 ' + (rule === 'bigger' ? '큰' : '작은') + ' 수는 ' + s2[secondIdx] + '이므로 ' + ans + '에 도착해요.'
          ],
          explanation: s1[firstIdx] + ' → ' + s2[secondIdx] + ' 순서로 따라가면 도착하는 곳은 ' + ans + '입니다.',
          parentTip: '익힘 81쪽 3번 원형입니다. 한 단계씩 두 수를 비교하며 길을 따라가게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l7_blank_ones_word',
      lessonIds: ['1-1-u5-l7'],
      level: 2,
      family: 'f_cmp_blank',
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const t = rng.int(2, 4);
        const d = rng.int(1, 8);
        const isGreater = rng.bool();
        const cmpNum = t * 10 + d;
        const ans = isGreater ? d + 1 : d - 1;
        return {
          fp: 'u11_5_l7_bow_' + cmpNum + '_' + (isGreater ? 'g' : 'l'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l7',
          sourceTag: '징검다리 · 낱개 빈칸 비교',
          prompt: '10개씩 묶음 <b>' + t + '개</b>와 낱개 <b>□개</b>인 수가 <b>' + cmpNum + '</b>보다 <b>' + (isGreater ? '큽니다' : '작습니다') + '</b>. □ 안에 들어갈 수 있는 수 중 가장 <b>' + (isGreater ? '작은' : '큰') + ' 수</b>는 얼마인가요?',
          visual: {
            type: 'clue-box',
            title: '낱개 빈칸 찾기',
            clues: [
              '10개씩 묶음 <b>' + t + '개</b>와 낱개 <b>□개</b>',
              '이 수는 <b>' + cmpNum + '</b>보다 ' + (isGreater ? '큽니다.' : '작습니다.')
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '두 수 모두 10개씩 묶음이 ' + t + '개로 같아요.',
            isGreater ? ('낱개 □가 ' + d + '보다 커야 하므로 가장 작은 수는 ' + ko.w(ans, '이에요/예요') + '.') : ('낱개 □가 ' + d + '보다 작아야 하므로 가장 큰 수는 ' + ko.w(ans, '이에요/예요') + '.')
          ],
          explanation: '10개씩 묶음이 ' + t + '개로 같으므로 낱개만 비교하면 □ 안에 들어갈 가장 ' + (isGreater ? '작은' : '큰') + ' 수는 ' + ans + '입니다.',
          parentTip: '문장 조건으로 낱개 경계값을 찾는 Lv.4 징검다리 문항입니다.'
        };
      }
    },

    /* ==================== L8: 50까지의 수 문제를 해결해 볼까요 (Lv.1 2종 + Lv.2 2종) ==================== */
    {
      id: 'u11_5_lv1_l8_fruit_count_cmp',
      lessonIds: ['1-1-u5-l8'],
      level: 1,
      family: 'f_u8_fruit',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const fruits = ['복숭아', '자두', '참외'];
        const ts = rng.sample([2, 3, 4], 3);
        const os = [rng.int(1, 9), rng.int(1, 9), rng.int(1, 9)];
        const vals = [ts[0] * 10 + os[0], ts[1] * 10 + os[1], ts[2] * 10 + os[2]];
        const askBig = rng.bool();
        const target = askBig ? Math.max.apply(null, vals) : Math.min.apply(null, vals);
        const ans = fruits[vals.indexOf(target)];
        return {
          fp: 'u11_5_l8_fcc_' + vals.join('-') + '_' + (askBig ? 'B' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l8',
          sourceTag: '교과서 원형 · 세 과일 묶어 세기',
          prompt: '세 가지 과일을 10개씩 묶어 세었습니다. 수가 가장 <b>' + (askBig ? '큰' : '작은') + ' 과일</b>은 무엇인가요?',
          visual: {
            type: 'info-table',
            headers: ['과일', '10개씩 묶음', '낱개'],
            rows: [
              [fruits[0], ts[0] + '묶음', os[0] + '개'],
              [fruits[1], ts[1] + '묶음', os[1] + '개'],
              [fruits[2], ts[2] + '묶음', os[2] + '개']
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, fruits.filter(function (f) { return f !== ans; }).concat(['모두 같다'])),
          answer: ans,
          answerDisplay: ans + ' (' + target + '개)',
          hints: [
            fruits[0] + ' ' + vals[0] + '개, ' + fruits[1] + ' ' + vals[1] + '개, ' + fruits[2] + ' ' + vals[2] + '개예요.',
            '10개씩 묶음의 수를 비교하면 가장 ' + (askBig ? '큰' : '작은') + ' 과일은 ' + ko.w(ans, '이에요/예요') + '.'
          ],
          explanation: '복숭아 ' + vals[0] + '개, 자두 ' + vals[1] + '개, 참외 ' + vals[2] + '개이므로 가장 ' + (askBig ? '큰' : '작은') + ' 과일은 ' + ans + '입니다.',
          parentTip: '교과서 133쪽 6번 원형입니다. 각 과일의 수를 구한 뒤 묶음 수부터 비교해 보세요.'
        };
      }
    },
    {
      id: 'u11_5_lv1_l8_range_classify',
      lessonIds: ['1-1-u5-l8'],
      level: 1,
      family: 'f_u8_range',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const bands = [
          { label: '1~20', min: 1, max: 20 },
          { label: '21~30', min: 21, max: 30 },
          { label: '31~50', min: 31, max: 50 }
        ];
        const bIdx = rng.int(0, 2);
        const target = bands[bIdx];
        const okNum = rng.int(target.min, target.max);
        const others = [];
        bands.forEach(function (bd, i) {
          if (i !== bIdx) {
            others.push(rng.int(bd.min, bd.max));
            others.push(rng.int(bd.min, bd.max));
          }
        });
        const wrongs = [];
        others.forEach(function (x) {
          if (x !== okNum && wrongs.indexOf(x) === -1 && wrongs.length < 3) wrongs.push(x);
        });
        const cards = rng.shuffle([okNum].concat(wrongs)).map(String);
        return {
          fp: 'u11_5_l8_rc_' + bIdx + '_' + okNum,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l8',
          sourceTag: '교과서 원형 · 구간 수 찾기',
          prompt: '다음 수 카드 중에서 <b>' + target.label + '</b> 사이에 들어가는 수는 어느 것인가요?',
          visual: { type: 'digit-cards', cards: cards },
          inputType: 'choice',
          choices: cards,
          answer: String(okNum),
          answerDisplay: String(okNum),
          hints: [
            target.label + ' 사이의 수는 ' + target.min + '부터 ' + target.max + '까지의 수예요.',
            '알맞은 수는 ' + ko.w(okNum, '이에요/예요') + '.'
          ],
          explanation: target.label + ' 구간에 들어가는 수는 ' + okNum + '입니다.',
          parentTip: '교과서 134쪽 구간별 색칠 활동의 핵심인 수 범위 판별 연습입니다.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l8_story_bundles',
      lessonIds: ['1-1-u5-l8'],
      level: 2,
      family: 'f_u8_pack',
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
          sourceTag: '수학익힘 유형 · 10개씩 포장하기',
          prompt: ko.w(name, '이/가') + ' ' + it.name + ' <b>' + n + it.unit + '</b>' + ko.j(it.unit, '을/를') + ' 10' + it.unit + '씩 상자에 담으려고 합니다. 몇 상자가 되고 몇 ' + it.unit + ko.j(it.unit, '이/가') + ' 남을까요?',
          visual: { type: 'tens-ones', tens: t, ones: o, labels: false },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [c1, c2, c3]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            ko.w(n, '은/는') + ' 10개씩 묶음 ' + t + '개와 낱개 ' + o + '개예요.',
            t + '상자가 되고 ' + o + it.unit + ko.j(it.unit, '이/가') + ' 남아요.'
          ],
          explanation: ko.w(n, '은/는') + ' 10개씩 ' + t + '묶음과 낱개 ' + o + '개이므로 ' + t + '상자가 되고 ' + o + it.unit + ko.j(it.unit, '이/가') + ' 남습니다.',
          parentTip: '‘10개씩 몇 상자’는 묶음 수, ‘남는 개수’는 낱개 수와 바로 연결됩니다.'
        };
      }
    },
    {
      id: 'u11_5_lv2_l8_story_compare',
      lessonIds: ['1-1-u5-l8'],
      level: 2,
      family: 'f_u8_table',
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
          sourceTag: '익힘 원형 · 실천 횟수 표 비교',
          prompt: '세 친구가 모은 ' + it.name + '의 수입니다. 가장 <b>' + (askMost ? '많이' : '적게') + '</b> 모은 친구는 누구인가요?',
          visual: {
            type: 'info-table',
            headers: ['이름', pickedNames[0], pickedNames[1], pickedNames[2]],
            rows: [['모은 ' + it.name, vals[0] + it.unit, vals[1] + it.unit, vals[2] + it.unit]]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, pickedNames.filter(function (nm) { return nm !== ans; }).concat(['모두 같다'])),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '세 수 ' + vals.join(', ') + '의 크기를 10개씩 묶음 수부터 비교해 보세요.',
            '가장 ' + (askMost ? '큰' : '작은') + ' 수 ' + ko.w(targetVal, '을/를') + ' 모은 친구는 ' + ko.w(ans, '이에요/예요') + '.'
          ],
          explanation: '세 수 중 가장 ' + (askMost ? '큰' : '작은') + ' 수는 ' + targetVal + '이므로 가장 ' + (askMost ? '많이' : '적게') + ' 모은 친구는 ' + ans + '입니다.',
          parentTip: '익힘 82쪽처럼 표의 수를 먼저 비교해 가장 큰(또는 작은) 수를 찾은 뒤 이름을 확인하게 해 주세요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('1-1-u5', templates);
})(window);
