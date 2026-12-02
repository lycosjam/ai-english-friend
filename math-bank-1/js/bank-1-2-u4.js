/* =========================================================
   js/bank-1-2-u4.js · 1학년 2학기 4단원 [덧셈과 뺄셈(2)] 문제은행
   - 2022 개정 1-2 교육과정 준수 · 7개 전 차시 × 4단계(개념·유형·응용·심화)
   - 핵심: 받아올림이 있는 (몇)+(몇), 세 수의 덧셈(받아올림), 받아내림이 있는 (십몇)−(몇),
           세 수의 뺄셈(두 자리 수, 한 자리 수), 덧셈과 뺄셈의 관계, 문장제
   - 선행 금지: 두 자리 수끼리 받아올림·받아내림, ×·÷ 기호 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  MathBank.curriculum.registerUnit({
    id: '1-2-u4',
    semester: '1-2',
    semesterLabel: '1학년 2학기',
    num: 4,
    title: '덧셈과 뺄셈(2)',
    shortTitle: '4. 덧셈과 뺄셈(2)',
    emoji: '➕',
    pages: '2학기 교과서 · 수학익힘 참고',
    theme: {
      main: '#EC4899',
      dark: '#BE185D',
      soft: '#FDF2F8',
      border: '#F9A8D4',
      light: '#FCE7F3'
    },
    summary: '10을 만들어 받아올림 덧셈과 받아내림 뺄셈, 세 수의 계산을 익혀요.',
    forbidden: '두 자리 수 받아올림·받아내림 금지(이 단원은 한 자리+한 자리 받아올림, 십몇−한 자리 받아내림까지)',
    ready: true,
    phase: 1,
    unitConcept: {
      title: '덧셈과 뺄셈(2) 핵심 정리',
      points: [
        '<b>10을 만들어 더하기</b>: 8 + 5는 5를 2와 3으로 갈라 8 + 2 = <b>10</b>을 만든 뒤 10 + 3 = <b>13</b>으로 계산해요.',
        '<b>10에서 빼기</b>: 14 − 6은 14를 10과 4로 갈라 10 − 6 = <b>4</b>를 구한 뒤 4 + 4 = <b>8</b>로 계산해요.',
        '<b>덧셈과 뺄셈의 관계</b>: 8 + 5 = 13이면 <b>13 − 8 = 5</b>, <b>13 − 5 = 8</b>이 돼요.'
      ],
      example: {
        q: '7 + 6과 13 − 6은 각각 얼마일까요?',
        step: '7 + 6 = 7 + 3 + 3 = 10 + 3 = 13 / 13 − 6 = (10 − 6) + 3 = 4 + 3 = 7',
        a: '13과 7'
      }
    },
    lessons: [
      {
        id: '1-2-u4-l1',
        order: 1,
        title: '(몇)+(몇) 받아올림이 있는 덧셈①',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '앞의 수에 알맞은 수를 더해 10을 만든 뒤 남은 수를 더해 계산해요.',
        concept: {
          bullets: [
            '두 한 자리 수를 더해서 10이 넘을 때는 먼저 <b>10</b>을 만들면 쉬워요.',
            '예: <b>9 + 4</b>는 4를 1과 3으로 갈라 9 + 1 = 10, 10 + 3 = <b>13</b>이에요.'
          ],
          exampleQ: '8 + 5를 10을 만들어 계산하면 얼마일까요?',
          exampleSteps: ['8에 2를 더하면 10이 되므로 5를 2와 3으로 갈라요.', '8 + 2 = 10, 10 + 3 = 13이에요.'],
          exampleA: '13'
        }
      },
      {
        id: '1-2-u4-l2',
        order: 2,
        title: '(몇)+(몇) 받아올림이 있는 덧셈②',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '큰 수 쪽으로 10을 만들어 더하고 세로셈과 크기 비교도 해 봐요.',
        concept: {
          bullets: [
            '두 수 중 <b>큰 수</b>에 10을 만들면 더 빠르고 쉬워요.',
            '세로셈에서는 일의 자리를 더한 값이 10 이상이면 <b>십의 자리에 1</b>을 쓰고 일의 자리 수를 내려 적어요.'
          ],
          exampleQ: '4 + 8을 뒤의 수 8로 10을 만들어 계산하면 얼마일까요?',
          exampleSteps: ['4를 2와 2로 갈라요.', '2 + 8 = 10이고, 남은 2를 더하면 12예요.'],
          exampleA: '12'
        }
      },
      {
        id: '1-2-u4-l3',
        order: 3,
        title: '세 수의 덧셈',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '받아올림이 있는 세 수의 덧셈을 앞에서부터 차례대로 또는 10을 먼저 만들어 계산해요.',
        concept: {
          bullets: [
            '세 수의 덧셈은 <b>앞의 두 수</b>를 먼저 더한 뒤 나머지 수를 더해요.',
            '더해서 <b>10이 되는 두 수</b>가 보이면 그 두 수를 먼저 더해도 좋아요!'
          ],
          exampleQ: '6 + 5 + 4는 얼마일까요?',
          exampleSteps: ['6과 4를 먼저 더하면 10이에요.', '10 + 5 = 15예요.'],
          exampleA: '15'
        }
      },
      {
        id: '1-2-u4-l4',
        order: 4,
        title: '(십몇)−(몇) 받아내림이 있는 뺄셈①',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '십몇을 10과 몇으로 가르고 10에서 먼저 뺀 뒤 남은 수를 더해요.',
        concept: {
          bullets: [
            '일의 자리끼리 뺄 수 없을 때는 <b>10에서 빼기</b>를 이용해요.',
            '예: <b>13 − 5</b>는 13을 10과 3으로 갈라 10 − 5 = 5, 5 + 3 = <b>8</b>이에요.'
          ],
          exampleQ: '15 − 7을 10에서 빼는 방법으로 계산하면 얼마일까요?',
          exampleSteps: ['15를 10과 5로 갈라요.', '10 − 7 = 3이고, 3 + 5 = 8이에요.'],
          exampleA: '8'
        }
      },
      {
        id: '1-2-u4-l5',
        order: 5,
        title: '(십몇)−(몇) 받아내림이 있는 뺄셈②',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '빼는 수를 갈라 10을 만든 뒤 빼고, 세로셈과 세 수의 뺄셈도 계산해요.',
        concept: {
          bullets: [
            '<b>10을 만들어 빼기</b>: 14 − 6은 6을 4와 2로 갈라 14 − 4 = 10, 10 − 2 = <b>8</b>이에요.',
            '세 수의 뺄셈(예: 15 − 6 − 4)은 <b>앞에서부터 차례대로</b> 빼요.'
          ],
          exampleQ: '16 − 8 − 3은 얼마일까요?',
          exampleSteps: ['앞의 두 수 16 − 8 = 8이에요.', '8 − 3 = 5예요.'],
          exampleA: '5'
        }
      },
      {
        id: '1-2-u4-l6',
        order: 6,
        title: '덧셈과 뺄셈을 해 볼까요',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '덧셈과 뺄셈의 관계를 이해하고 같은 값이 나오는 식과 □를 구해요.',
        concept: {
          bullets: [
            '덧셈식 <b>7 + 8 = 15</b>로 뺄셈식 <b>15 − 7 = 8</b>, <b>15 − 8 = 7</b>을 만들 수 있어요.',
            '□가 있는 식은 덧셈과 뺄셈의 관계를 떠올리면 쉽게 구할 수 있어요.'
          ],
          exampleQ: '9 + 6 = 15를 보고 15 − 9의 값을 구해 보세요.',
          exampleSteps: ['9와 6을 더하면 15이므로 15에서 9를 빼면 6이 남아요.'],
          exampleA: '6'
        }
      },
      {
        id: '1-2-u4-l7',
        order: 7,
        title: '덧셈과 뺄셈 문제를 해결해 볼까요',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '생활 속 이야기를 덧셈식과 뺄셈식으로 세워 차근차근 해결해요.',
        concept: {
          bullets: [
            '문제를 읽고 <b>구하려는 것</b>이 무엇인지 동그라미 쳐 봐요.',
            '모으거나 늘어나는 이야기는 <b>덧셈</b>, 덜어 내거나 차이를 구하는 이야기는 <b>뺄셈</b>으로 식을 세워요.'
          ],
          exampleQ: '사탕 13개 중에서 5개를 먹었다면 몇 개가 남을까요?',
          exampleSteps: ['남은 개수를 구하므로 13 − 5 식을 세워요.', '10 − 5 = 5, 5 + 3 = 8이에요.'],
          exampleA: '8개'
        }
      }
    ]
  });

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린', '시율'];
  const OBJ_POOL = [
    { kind: 'apple', name: '사과', unit: '개' },
    { kind: 'strawberry', name: '딸기', unit: '개' },
    { kind: 'cookie', name: '쿠키', unit: '개' },
    { kind: 'candy', name: '사탕', unit: '개' },
    { kind: 'star', name: '별 스티커', unit: '개' },
    { kind: 'balloon', name: '풍선', unit: '개' },
    { kind: 'crayon', name: '크레파스', unit: '자루' },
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

  function pickCarryPair(rng, minA, maxA) {
    const a = rng.int(minA, maxA);
    const minB = Math.max(2, 11 - a);
    const b = rng.int(minB, 9);
    return [a, b];
  }

  function pickBorrowPair(rng) {
    const a = rng.int(11, 18);
    const ones = a % 10;
    const b = rng.int(ones + 1, 9);
    return [a, b];
  }

  const templates = [
    /* ======================== 1차시: (몇)+(몇) 받아올림이 있는 덧셈① ======================== */
    {
      id: 'u12_4_lv1_tenframe_add',
      lessonIds: ['1-2-u4-l1'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const pair = pickCarryPair(rng, 6, 9);
        const a = pair[0], b = pair[1];
        const need = 10 - a;
        const rest = b - need;
        const ans = a + b;
        const kind = rng.pick(['dot', 'apple', 'star', 'cookie']);
        return {
          fp: 'u12_4_tf_add_' + a + '_' + b + '_' + kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l1',
          sourceTag: '교과서 개념',
          prompt: '10칸 틀에 ' + a + '개가 놓여 있어요. <b>' + b + '개</b>를 더 놓으면 모두 몇 개가 될까요?',
          speechText: '10칸 틀에 ' + a + '개가 놓여 있어요. ' + b + '개를 더 놓으면 모두 몇 개가 될까요?',
          visual: { type: 'ten-frame', filled: a, total: 10, kind: kind, color: '#EC4899' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            '10칸 틀의 빈칸(' + need + '칸)을 먼저 채워 10을 만들어 보세요.',
            b + '개 중 ' + need + '개로 10칸을 채우면 ' + rest + '개가 남아요.',
            '10 + ' + rest + ' = ' + ans + '개예요!'
          ],
          explanation: a + '에 ' + need + '를 더해 10을 만든 뒤 남은 ' + rest + '를 더하면 ' + ans + '개입니다.',
          parentTip: '빈칸을 채워 10을 먼저 만드는 눈짐작이 받아올림의 핵심이에요.'
        };
      }
    },
    {
      id: 'u12_4_lv1_make10_front',
      lessonIds: ['1-2-u4-l1'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.3,
      generate: function (rng, ctx) {
        const pair = pickCarryPair(rng, 6, 9);
        const a = pair[0], b = pair[1];
        const need = 10 - a;
        const rest = b - need;
        const ans = a + b;
        return {
          fp: 'u12_4_m10f_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l1',
          sourceTag: '교과서 개념',
          prompt: '10을 만들어 덧셈을 해 보세요.',
          speechText: a + ' 더하기 ' + b + '는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            a + '이 10이 되려면 ' + need + '이 필요해요.',
            b + '를 ' + need + '과 ' + rest + '으로 갈라 ' + a + ' + ' + need + ' = 10을 만들어요.',
            '10 + ' + rest + ' = ' + ans + '이에요!'
          ],
          explanation: b + '를 ' + need + '과 ' + rest + '으로 가르면 ' + a + ' + ' + need + ' + ' + rest + ' = 10 + ' + rest + ' = ' + ans + '입니다.',
          parentTip: '손가락으로 세기 전에 "10 되려면 몇이 필요하지?"라고 먼저 물어봐 주세요.'
        };
      }
    },
    {
      id: 'u12_4_lv1_vcalc_add1',
      lessonIds: ['1-2-u4-l1'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.3,
      generate: function (rng, ctx) {
        const pair = pickCarryPair(rng, 6, 9);
        const a = pair[0], b = pair[1];
        const need = 10 - a;
        const rest = b - need;
        const ans = a + b;
        return {
          fp: 'u12_4_vc1_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l1',
          sourceTag: '교과서 개념',
          prompt: '받아올림이 있는 세로셈을 계산해 보세요.',
          speechText: a + ' 더하기 ' + b + '는 얼마인가요?',
          visual: { type: 'vertical-calc', op: '+', a: a, b: b },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '10을 만들어 더해 보세요. ' + a + ' + ' + need + ' = 10이에요.',
            b + '에서 ' + need + '를 쓰면 ' + rest + '이 남아요.',
            '십의 자리에 1, 일의 자리에 ' + rest + '을 써서 ' + ans + '이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + ans + '입니다. 10이 넘었으므로 십의 자리에 1을 올려 적어요.',
          parentTip: '세로셈에서도 자리를 맞추어 10이 된 1을 십의 자리에 적는 연습을 해 주세요.'
        };
      }
    },
    {
      id: 'u12_4_lv2_split_make10',
      lessonIds: ['1-2-u4-l1'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const pair = pickCarryPair(rng, 6, 9);
        const a = pair[0], b = pair[1];
        const need = 10 - a;
        const rest = b - need;
        const ans = a + b;
        const correct = need + '와 ' + rest;
        const cands = [
          (need + 1) + '와 ' + (rest - 1),
          (need > 1 ? (need - 1) + '와 ' + (rest + 1) : (need + 2) + '와 ' + Math.max(1, rest - 2)),
          rest + '와 ' + (need === rest ? need + 1 : need),
          '1과 ' + (b - 1)
        ].filter(function (s) { return s !== correct && s.indexOf('0와') === -1 && s.indexOf('와 0') === -1; });
        return {
          fp: 'u12_4_sp10_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l1',
          sourceTag: '수학익힘 유형',
          prompt: '10을 만들어 계산하려고 합니다. <b>㉠</b>과 <b>㉡</b>에 알맞은 수를 차례대로 고르세요.',
          speechText: a + ' 더하기 ' + b + '를 10을 만들어 계산할 때 기역과 니은에 알맞은 수를 골라 보세요.',
          visual: {
            type: 'formula-card',
            html: '<b>' + a + ' + ' + b + '</b> = ' + a + ' + <span class="inline-blank">㉠</span> + <span class="inline-blank">㉡</span> = 10 + <span class="inline-blank">㉡</span> = <b>' + ans + '</b>'
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, correct, cands),
          answer: correct,
          answerDisplay: correct,
          hints: [
            a + '에 ㉠을 더해서 10이 되어야 해요.',
            a + ' + ' + need + ' = 10이므로 ㉠은 ' + need + '이에요.',
            b + '를 ' + need + '과 ' + rest + '으로 가르므로 정답은 ' + correct + '이에요!'
          ],
          explanation: a + '에 ' + need + '를 더하면 10이 되고, ' + b + '에서 ' + need + '를 뺀 나머지 ' + rest + '을 더하면 ' + ans + '입니다.',
          parentTip: '식을 보고 10을 만드는 가르기 과정을 말로 설명해 보게 하세요.'
        };
      }
    },
    {
      id: 'u12_4_lv2_add_box_front',
      lessonIds: ['1-2-u4-l1'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const pair = pickCarryPair(rng, 5, 9);
        const a = pair[0], b = pair[1];
        const sum = a + b;
        const need = 10 - a;
        const rest = sum - 10;
        return {
          fp: 'u12_4_abf_' + a + '_' + sum,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l1',
          sourceTag: '수학익힘 유형',
          prompt: '<b>□</b> 안에 알맞은 수를 구해 보세요.',
          speechText: a + ' 더하기 빈칸은 ' + sum + '일 때 빈칸에 알맞은 수는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' + <span class="inline-blank"></span> = ' + sum + '</b>' },
          inputType: 'keypad',
          answer: String(b),
          answerDisplay: String(b),
          hints: [
            a + '에서 10이 되려면 ' + need + '이 필요해요.',
            sum + '은 10보다 ' + rest + '만큼 더 큰 수예요.',
            need + '과 ' + rest + '을 모으면 ' + b + '이므로 □ = ' + b + '이에요!'
          ],
          explanation: a + '에 ' + need + '을 더하면 10이고, ' + sum + '까지 ' + rest + '이 더 필요하므로 □ = ' + need + ' + ' + rest + ' = ' + b + '입니다.',
          parentTip: '10까지 가는 데 필요한 수와 10을 넘은 수를 더하면 빈칸을 쉽게 찾을 수 있어요.'
        };
      }
    },
    {
      id: 'u12_4_lv3_add_story_1',
      lessonIds: ['1-2-u4-l1'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const names = pickTwoNames(rng);
        const obj = rng.pick(OBJ_POOL);
        const pair = pickCarryPair(rng, 6, 9);
        const a = pair[0], extra = rng.int(1, 3);
        const b = Math.max(11 - a, pair[1]);
        const c = a + extra; // 두 번째 사람이 가진 수 = 첫 번째 + extra? Let's make 2-step: a + b, then condition
        const total = a + b;
        const mode = rng.bool();
        if (mode) {
          // 두 묶음 그림 + 조건: b가 그림에 있고 a가 글에 있거나, 그림 합 + 1개 더
          const k = rng.int(1, 3);
          const ans = a + b + k;
          return {
            fp: 'u12_4_st1a_' + a + '_' + b + '_' + k + '_' + obj.kind,
            lessonId: (ctx && ctx.lessonId) || '1-2-u4-l1',
            sourceTag: '응용',
            prompt: ko.w(names[0], '은/는') + ' ' + obj.name + ' <b>' + a + obj.unit + '</b>, ' + ko.w(names[1], '은/는') + ' <b>' + b + obj.unit + '</b>를 가지고 있었어요. 어머님께서 ' + ko.w(names[0], '에게') + ' <b>' + k + obj.unit + '</b>를 더 주셨다면, 두 사람이 가진 ' + obj.name + '는 모두 몇 ' + obj.unit + '일까요?',
            speechText: names[0] + '는 ' + obj.name + ' ' + a + obj.unit + ', ' + names[1] + '은 ' + b + obj.unit + '를 가지고 있었어요. 어머님께서 ' + k + obj.unit + '를 더 주셨다면 모두 몇 ' + obj.unit + '일까요?',
            visual: { type: 'count-objects', rows: [{ kind: obj.kind, count: a }, { kind: obj.kind, count: b }], perRow: 5, size: 'sm' },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: ans + obj.unit,
            answerUnit: obj.unit,
            hints: [
              '먼저 처음에 두 사람이 가진 ' + obj.name + ' 수를 더해 보세요: ' + a + ' + ' + b,
              a + ' + ' + b + ' = ' + total + obj.unit + '이에요.',
              '여기에 ' + k + obj.unit + '를 더 받으면 ' + total + ' + ' + k + ' = ' + ans + obj.unit + '이에요!'
            ],
            explanation: '처음 두 사람의 합은 ' + a + ' + ' + b + ' = ' + total + obj.unit + '이고, ' + k + obj.unit + '를 더 받았으므로 모두 ' + total + ' + ' + k + ' = ' + ans + obj.unit + '입니다.',
            parentTip: '문제 끝부분에 "더 주셨다면" 조건을 빠뜨리지 않고 차례로 더하게 해 주세요.'
          };
        }
        const need = 10 - a;
        const rest = b - need;
        return {
          fp: 'u12_4_st1b_' + a + '_' + b + '_' + extra + '_' + obj.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l1',
          sourceTag: '응용',
          prompt: '바구니에 ' + obj.name + '가 <b>' + a + obj.unit + '</b> 들어 있어요. ' + ko.w(names[0], '이가/가') + ' ' + obj.name + '를 <b>' + b + obj.unit + '</b> 더 넣으려다가 ' + extra + obj.unit + '를 꺼냈다면, 바구니에 있는 ' + obj.name + '는 몇 ' + obj.unit + '일까요?',
          speechText: '바구니에 ' + obj.name + '가 ' + a + obj.unit + ' 들어 있어요. ' + b + obj.unit + '를 더 넣고 ' + extra + obj.unit + '를 꺼냈다면 몇 ' + obj.unit + '가 남을까요?',
          visual: { type: 'count-objects', kind: obj.kind, count: a, perRow: 5, size: 'sm' },
          inputType: 'keypad',
          answer: String(total - extra),
          answerDisplay: (total - extra) + obj.unit,
          answerUnit: obj.unit,
          hints: [
            '먼저 ' + a + ' + ' + b + '를 계산해 보세요.',
            a + ' + ' + b + ' = ' + total + '이에요. (' + a + ' + ' + need + ' + ' + rest + ')',
            '이제 ' + extra + obj.unit + '를 꺼냈으므로 ' + total + ' − ' + extra + ' = ' + (total - extra) + obj.unit + '이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + total + '이고, ' + extra + obj.unit + '를 꺼냈으므로 ' + total + ' − ' + extra + ' = ' + (total - extra) + obj.unit + '입니다.',
          parentTip: '덧셈으로 전체를 구한 뒤 뺀 수를 빼는 2단계 계산입니다.'
        };
      }
    },

    /* ======================== 2차시: (몇)+(몇) 받아올림이 있는 덧셈② ======================== */
    {
      id: 'u12_4_lv1_add_horiz2',
      lessonIds: ['1-2-u4-l2'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.3,
      generate: function (rng, ctx) {
        const pair = pickCarryPair(rng, 2, 7);
        const a = pair[0], b = pair[1];
        const big = Math.max(a, b), small = Math.min(a, b);
        const need = 10 - big, rest = small - need;
        const ans = a + b;
        return {
          fp: 'u12_4_ah2_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l2',
          sourceTag: '교과서 개념',
          prompt: '큰 수에 10을 만들어 덧셈을 해 보세요.',
          speechText: a + ' 더하기 ' + b + '는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '두 수 중 큰 수 ' + big + '에 10을 만들면 쉬워요.',
            small + '을 ' + rest + '과 ' + need + '으로 갈라 ' + big + ' + ' + need + ' = 10을 만들어요.',
            '10 + ' + rest + ' = ' + ans + '이에요!'
          ],
          explanation: big + '에 ' + need + '를 더해 10을 만들고 남은 ' + rest + '을 더하면 ' + ans + '입니다.',
          parentTip: '앞의 수가 작고 뒤의 수가 클 때는 뒤의 수에 10을 맞추는 것이 훨씬 편해요.'
        };
      }
    },
    {
      id: 'u12_4_lv1_vcalc_add2',
      lessonIds: ['1-2-u4-l2'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.3,
      generate: function (rng, ctx) {
        const pair = pickCarryPair(rng, 2, 8);
        const a = pair[0], b = pair[1];
        const ans = a + b;
        return {
          fp: 'u12_4_vc2_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l2',
          sourceTag: '교과서 개념',
          prompt: '세로셈을 계산해 보세요.',
          speechText: a + ' 더하기 ' + b + '는 얼마인가요?',
          visual: { type: 'vertical-calc', op: '+', a: a, b: b },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            a + ' + ' + b + '는 10이 넘는 덧셈이에요.',
            '큰 수에 10을 만들어 남은 수를 더해 보세요.',
            a + ' + ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + ans + '입니다.',
          parentTip: '십의 자리 1과 일의 자리 ' + (ans % 10) + '을 바른 자리에 쓰도록 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_4_lv2_add_compare',
      lessonIds: ['1-2-u4-l2'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const p1 = pickCarryPair(rng, 3, 9);
        let p2 = pickCarryPair(rng, 3, 9);
        while (p1[0] + p1[1] === p2[0] + p2[1]) {
          p2 = pickCarryPair(rng, 3, 9);
        }
        const s1 = p1[0] + p1[1], s2 = p2[0] + p2[1];
        const ans = s1 > s2 ? '>' : '<';
        return {
          fp: 'u12_4_acmp_' + p1[0] + '_' + p1[1] + '_' + p2[0] + '_' + p2[1],
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l2',
          sourceTag: '수학익힘 유형',
          prompt: '두 덧셈식의 크기를 비교하여 ○ 안에 알맞은 기호(&gt;, &lt;)를 고르세요.',
          speechText: p1[0] + ' 더하기 ' + p1[1] + '와 ' + p2[0] + ' 더하기 ' + p2[1] + ' 중 어느 쪽이 더 큰가요?',
          visual: { type: 'compare-box', left: p1[0] + ' + ' + p1[1], right: p2[0] + ' + ' + p2[1] },
          inputType: 'compare',
          choices: ['>', '<'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '먼저 왼쪽 식 ' + p1[0] + ' + ' + p1[1] + '을 계산해 보세요.',
            p1[0] + ' + ' + p1[1] + ' = ' + s1 + ', 오른쪽 ' + p2[0] + ' + ' + p2[1] + ' = ' + s2 + '이에요.',
            s1 + '과 ' + s2 + '을 비교하면 ' + s1 + ' ' + ans + ' ' + s2 + '이에요!'
          ],
          explanation: p1[0] + ' + ' + p1[1] + ' = ' + s1 + ', ' + p2[0] + ' + ' + p2[1] + ' = ' + s2 + '이므로 ' + s1 + ' ' + ans + ' ' + s2 + '입니다.',
          parentTip: '두 식을 각각 먼저 계산해서 위에 작게 적어 둔 뒤 비교하면 실수가 줄어듭니다.'
        };
      }
    },
    {
      id: 'u12_4_lv2_same_sum_add',
      lessonIds: ['1-2-u4-l2'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const a = rng.int(4, 9);
        const b = rng.int(Math.max(3, 11 - a), 9);
        const target = a + b;
        // find another carry pair with same sum
        const alts = [];
        for (let x = 2; x <= 9; x++) {
          const y = target - x;
          if (y >= 2 && y <= 9 && x !== a && x !== b) alts.push(x + ' + ' + y);
        }
        const correct = alts.length ? rng.pick(alts) : (b + ' + ' + a);
        const wrongs = [];
        [-2, -1, 1, 2, 3].forEach(function (d) {
          const t2 = target + d;
          if (t2 >= 11 && t2 <= 18) {
            const x = rng.int(Math.max(2, t2 - 9), Math.min(9, t2 - 2));
            const y = t2 - x;
            const s = x + ' + ' + y;
            if (s !== correct && wrongs.indexOf(s) === -1) wrongs.push(s);
          }
        });
        return {
          fp: 'u12_4_ssa_' + a + '_' + b + '_' + correct,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l2',
          sourceTag: '수학익힘 유형',
          prompt: '<b>' + a + ' + ' + b + '</b>와 합이 같은 덧셈식을 고르세요.',
          speechText: a + ' 더하기 ' + b + '와 합이 같은 덧셈식을 골라 보세요.',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'choice',
          choices: uniqueChoices(rng, correct, wrongs),
          answer: correct,
          answerDisplay: correct,
          hints: [
            '먼저 ' + a + ' + ' + b + '의 값을 구해 보세요.',
            a + ' + ' + b + ' = ' + target + '이에요.',
            '합이 ' + target + '이 되는 식은 ' + correct + '이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + target + '이고, ' + correct + ' = ' + target + '이므로 합이 같습니다.',
          parentTip: '합이 같은 여러 덧셈식을 찾아보며 수 감각을 넓혀 주세요.'
        };
      }
    },
    {
      id: 'u12_4_lv3_add_most_least',
      lessonIds: ['1-2-u4-l2'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const askMax = rng.bool();
        const sums = rng.sample([11, 12, 13, 14, 15, 16, 17], 4);
        const exprs = sums.map(function (s) {
          const x = rng.int(Math.max(2, s - 9), Math.min(9, s - 2));
          return { expr: x + ' + ' + (s - x), val: s };
        });
        let best = exprs[0];
        exprs.forEach(function (e) {
          if (askMax ? (e.val > best.val) : (e.val < best.val)) best = e;
        });
        const choices = rng.shuffle(exprs.map(function (e) { return e.expr; }));
        const desc = exprs.map(function (e) { return e.expr + '=' + e.val; }).join(', ');
        return {
          fp: 'u12_4_aml_' + (askMax ? 'max_' : 'min_') + sums.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l2',
          sourceTag: '응용',
          prompt: '다음 덧셈식 중에서 계산 결과가 <b>가장 ' + (askMax ? '큰' : '작은') + '</b> 식을 고르세요.',
          speechText: '보기 중에서 계산 결과가 가장 ' + (askMax ? '큰' : '작은') + ' 식을 골라 보세요.',
          visual: { type: 'formula-card', html: choices.join(' &nbsp; / &nbsp; ') },
          inputType: 'choice',
          choices: choices,
          answer: best.expr,
          answerDisplay: best.expr,
          hints: [
            '네 개의 식을 모두 계산해서 합을 비교해 보세요.',
            '각각의 합은 ' + desc + '이에요.',
            '가장 ' + (askMax ? '큰' : '작은') + ' 값은 ' + best.val + '이므로 정답은 ' + best.expr + '이에요!'
          ],
          explanation: '각 식을 계산하면 ' + desc + '이므로 결과가 가장 ' + (askMax ? '큰' : '작은') + ' 식은 ' + best.expr + '입니다.',
          parentTip: '보기를 모두 계산한 뒤 숫자 옆에 합을 적어 비교하게 하세요.'
        };
      }
    },
    {
      id: 'u12_4_lv4_add_card_max',
      lessonIds: ['1-2-u4-l1', '1-2-u4-l2'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const cards = rng.sample([2, 3, 4, 5, 6, 7, 8, 9], 4);
        const sorted = cards.slice().sort(function (x, y) { return x - y; });
        const askMax = rng.bool();
        // Ensure carry when askMax (largest two sum >= 11) or askMin (smallest two? No, if askMin might not carry, so let's ask second largest or ensure carry: pick from [5,6,7,8,9] if askMin or ask "가장 큰 합" / "만들 수 있는 두 번째로 큰 합")
        const a = sorted[3], b = sorted[2];
        const c = sorted[1];
        const targetSum = askMax ? (a + b) : (a + c); // largest vs second largest (both carry since sorted[2]>=5 or let's pick cards from [4..9])
        const highCards = rng.sample([4, 5, 6, 7, 8, 9], 4);
        const hs = highCards.slice().sort(function (x, y) { return x - y; });
        const maxSum = hs[3] + hs[2];
        const minSum = hs[0] + hs[1]; // >= 9; if 4+5=9, wait let's ensure carry by sampling from [5,6,7,8,9] if min
        const cPool = askMax ? cards : rng.sample([5, 6, 7, 8, 9], 4);
        const cs = cPool.slice().sort(function (x, y) { return x - y; });
        const ans = askMax ? (cs[3] + cs[2]) : (cs[0] + cs[1]);
        const p1 = askMax ? cs[3] : cs[0];
        const p2 = askMax ? cs[2] : cs[1];
        return {
          fp: 'u12_4_acm_' + (askMax ? 'max_' : 'min_') + cPool.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l2',
          sourceTag: '★심화',
          prompt: '수 카드 4장 중 <b>서로 다른 2장</b>을 골라 더할 때, 만들 수 있는 <b>가장 ' + (askMax ? '큰' : '작은') + ' 합</b>은 얼마일까요?',
          speechText: '수 카드 ' + cPool.join(', ') + ' 중에서 서로 다른 두 장을 골라 더할 때, 가장 ' + (askMax ? '큰' : '작은') + ' 합은 얼마일까요?',
          visual: { type: 'digit-cards', cards: cPool },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '합이 가장 ' + (askMax ? '크려면 가장 큰 수 2장' : '작으려면 가장 작은 수 2장') + '을 골라야 해요.',
            '고른 두 카드는 ' + p1 + '과 ' + p2 + '이에요.',
            p1 + ' + ' + p2 + ' = ' + ans + '이에요!'
          ],
          explanation: '가장 ' + (askMax ? '큰' : '작은') + ' 두 수 ' + p1 + '과 ' + p2 + '를 더하면 ' + p1 + ' + ' + p2 + ' = ' + ans + '입니다.',
          parentTip: '모든 카드를 하나씩 짝지어 보는 것보다 가장 큰(작은) 두 수를 먼저 고르는 전략을 이야기해 보세요.'
        };
      }
    },
    /* ======================== 3차시: 세 수의 덧셈(받아올림 포함) ======================== */
    {
      id: 'u12_4_lv1_three_add_seq',
      lessonIds: ['1-2-u4-l3'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.3,
      generate: function (rng, ctx) {
        const pair = pickCarryPair(rng, 4, 9);
        const a = pair[0], b = pair[1];
        const c = rng.int(2, 8);
        const mid = a + b;
        const ans = mid + c;
        return {
          fp: 'u12_4_3as_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l3',
          sourceTag: '교과서 개념',
          prompt: '앞에서부터 차례대로 계산해 보세요.',
          speechText: a + ' 더하기 ' + b + ' 더하기 ' + c + '은 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' + ' + c + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 앞의 두 수 ' + a + ' + ' + b + '를 계산해요.',
            a + ' + ' + b + ' = ' + mid + '이에요.',
            mid + ' + ' + c + ' = ' + ans + '이에요!'
          ],
          explanation: '앞에서부터 계산하면 ' + a + ' + ' + b + ' = ' + mid + ', ' + mid + ' + ' + c + ' = ' + ans + '입니다.',
          parentTip: '앞의 두 수 아래에 중간 답(' + mid + ')을 적어 둔 뒤 세 번째 수를 더하게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_4_lv1_three_add_make10',
      lessonIds: ['1-2-u4-l3'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.3,
      generate: function (rng, ctx) {
        const a = rng.int(2, 8);
        const c = 10 - a;
        const b = rng.int(3, 9);
        const ans = 10 + b;
        return {
          fp: 'u12_4_3am10_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l3',
          sourceTag: '교과서 개념',
          prompt: '<b>10이 되는 두 수</b>를 먼저 묶어 세 수의 덧셈을 해 보세요.',
          speechText: a + ' 더하기 ' + b + ' 더하기 ' + c + '은 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' + ' + c + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '더해서 10이 되는 두 수를 찾아보세요.',
            a + ' + ' + c + ' = 10이에요!',
            '10 + ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: a + '과 ' + c + '를 먼저 더하면 10이 되고, 10 + ' + b + ' = ' + ans + '입니다.',
          parentTip: '세 수의 덧셈에서는 10이 되는 짝꿍을 먼저 찾으면 암산이 훨씬 빨라집니다.'
        };
      }
    },
    {
      id: 'u12_4_lv2_three_add_box',
      lessonIds: ['1-2-u4-l3'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const pair = pickCarryPair(rng, 4, 9);
        const a = pair[0], b = pair[1];
        const c = rng.int(2, 9);
        const mid = a + b;
        const total = mid + c;
        return {
          fp: 'u12_4_3ab_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l3',
          sourceTag: '수학익힘 유형',
          prompt: '<b>□</b> 안에 알맞은 수를 구해 보세요.',
          speechText: a + ' 더하기 ' + b + ' 더하기 빈칸은 ' + total + '일 때 빈칸에 알맞은 수는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' + <span class="inline-blank"></span> = ' + total + '</b>' },
          inputType: 'keypad',
          answer: String(c),
          answerDisplay: String(c),
          hints: [
            '먼저 앞의 두 수 ' + a + ' + ' + b + '를 더해 보세요.',
            a + ' + ' + b + ' = ' + mid + '이므로 ' + mid + ' + □ = ' + total + '이에요.',
            total + ' − ' + mid + ' = ' + c + '이므로 □ = ' + c + '이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + mid + '이고, ' + mid + ' + ' + c + ' = ' + total + '이므로 □ = ' + c + '입니다.',
          parentTip: '앞의 두 수를 먼저 계산해 간단한 덧셈식으로 바꾼 뒤 □를 찾게 하세요.'
        };
      }
    },
    {
      id: 'u12_4_lv2_three_add_count',
      lessonIds: ['1-2-u4-l3'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const kinds = rng.sample(['apple', 'strawberry', 'cookie', 'candy', 'star', 'flower'], 3);
        const a = rng.int(4, 8);
        const b = rng.int(Math.max(3, 11 - a), 8);
        const c = rng.int(2, 6);
        const ans = a + b + c;
        return {
          fp: 'u12_4_3ac_' + a + '_' + b + '_' + c + '_' + kinds[0],
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l3',
          sourceTag: '수학익힘 유형',
          prompt: '그림에 있는 물건은 <b>모두 몇 개</b>일까요? 세 수의 덧셈으로 구해 보세요.',
          speechText: '세 줄에 놓인 물건은 모두 몇 개일까요?',
          visual: {
            type: 'count-objects',
            rows: [
              { kind: kinds[0], count: a },
              { kind: kinds[1], count: b },
              { kind: kinds[2], count: c }
            ],
            perRow: 8,
            size: 'sm'
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            '각 줄의 개수를 세어 ' + a + ' + ' + b + ' + ' + c + ' 식을 세워요.',
            '앞의 두 수를 더하면 ' + a + ' + ' + b + ' = ' + (a + b) + '이에요.',
            (a + b) + ' + ' + c + ' = ' + ans + '개예요!'
          ],
          explanation: a + ' + ' + b + ' + ' + c + ' = ' + (a + b) + ' + ' + c + ' = ' + ans + '개입니다.',
          parentTip: '그림을 하나씩 세기보다 줄별로 수를 적어 덧셈식으로 계산하게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_4_lv3_three_add_story',
      lessonIds: ['1-2-u4-l3'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const s = rng.sample(NAMES, 3);
        const obj = rng.pick(OBJ_POOL);
        const a = rng.int(4, 8);
        const b = rng.int(Math.max(3, 11 - a), 8);
        const diff = rng.int(1, 3);
        const c = a + diff;
        const ans = a + b + c;
        return {
          fp: 'u12_4_3ast_' + a + '_' + b + '_' + diff + '_' + obj.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l3',
          sourceTag: '응용',
          prompt: ko.w(s[0], '은/는') + ' ' + obj.name + ' <b>' + a + obj.unit + '</b>, ' + ko.w(s[1], '은/는') + ' <b>' + b + obj.unit + '</b>를 가지고 있고, ' + ko.w(s[2], '은/는') + ' ' + s[0] + '보다 <b>' + diff + obj.unit + ' 더 많이</b> 가지고 있어요. 세 사람이 가진 ' + obj.name + '는 모두 몇 ' + obj.unit + '일까요?',
          speechText: s[0] + '는 ' + a + obj.unit + ', ' + s[1] + '은 ' + b + obj.unit + ', ' + s[2] + '은 ' + s[0] + '보다 ' + diff + obj.unit + ' 더 많이 가지고 있어요. 세 사람이 가진 ' + obj.name + '는 모두 몇 ' + obj.unit + '일까요?',
          visual: { type: 'formula-card', html: s[0] + ': <b>' + a + '</b> &nbsp;|&nbsp; ' + s[1] + ': <b>' + b + '</b> &nbsp;|&nbsp; ' + s[2] + ': <b>?</b>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + obj.unit,
          answerUnit: obj.unit,
          hints: [
            '먼저 ' + s[2] + '이 가진 ' + obj.name + ' 수를 구해 보세요: ' + a + ' + ' + diff + ' = ' + c,
            '이제 세 수를 모두 더해요: ' + a + ' + ' + b + ' + ' + c,
            (a + b) + ' + ' + c + ' = ' + ans + obj.unit + '이에요!'
          ],
          explanation: s[2] + '은 ' + a + ' + ' + diff + ' = ' + c + obj.unit + '이므로 모두 ' + a + ' + ' + b + ' + ' + c + ' = ' + ans + obj.unit + '입니다.',
          parentTip: '세 번째 친구의 개수를 먼저 구한 뒤 세 수의 덧셈을 하도록 안내해 주세요.'
        };
      }
    },
    {
      id: 'u12_4_lv4_three_add_target',
      lessonIds: ['1-2-u4-l3'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const cards = rng.sample([2, 3, 4, 5, 6, 7, 8, 9], 4).sort(function (x, y) { return x - y; });
        const pickedIdx = rng.sample([0, 1, 2, 3], 3).sort(function (x, y) { return x - y; });
        const sel = [cards[pickedIdx[0]], cards[pickedIdx[1]], cards[pickedIdx[2]]];
        const target = sel[0] + sel[1] + sel[2];
        const correct = sel[0] + ' + ' + sel[1] + ' + ' + sel[2];
        // build 3 wrong triples from other subsets or tweaked
        const wrongs = [];
        for (let i = 0; i < 4; i++) {
          const sub = cards.filter(function (_, idx) { return idx !== i; });
          const s = sub[0] + sub[1] + sub[2];
          if (s !== target) wrongs.push(sub[0] + ' + ' + sub[1] + ' + ' + sub[2]);
        }
        if (wrongs.length < 3) {
          wrongs.push(sel[0] + ' + ' + sel[1] + ' + ' + (sel[2] + 1));
          wrongs.push(sel[0] + ' + ' + (sel[1] - 1) + ' + ' + sel[2]);
        }
        return {
          fp: 'u12_4_3at_' + cards.join('_') + '_' + target,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l3',
          sourceTag: '★심화',
          prompt: '수 카드 4장 중 <b>3장을 골라</b> 더해서 <b>' + target + '</b>이 되는 식을 고르세요.',
          speechText: '수 카드 ' + cards.join(', ') + ' 중에서 3장을 골라 더해서 ' + target + '이 되는 식을 골라 보세요.',
          visual: { type: 'digit-cards', cards: cards },
          inputType: 'choice',
          choices: uniqueChoices(rng, correct, wrongs),
          answer: correct,
          answerDisplay: correct,
          hints: [
            '가장 큰 수와 가장 작은 수의 합을 살피면서 3장을 짝지어 보세요.',
            '선택한 세 수의 합이 ' + target + '이 되어야 해요.',
            sel[0] + ' + ' + sel[1] + ' + ' + sel[2] + ' = ' + target + '이에요!'
          ],
          explanation: sel[0] + ' + ' + sel[1] + ' = ' + (sel[0] + sel[1]) + ', ' + (sel[0] + sel[1]) + ' + ' + sel[2] + ' = ' + target + '입니다.',
          parentTip: '4장의 카드 중 1장을 빼는 생각으로 3장을 고르면 빠짐없이 찾을 수 있어요.'
        };
      }
    },

    /* ======================== 4차시: (십몇)−(몇) 받아내림이 있는 뺄셈① ======================== */
    {
      id: 'u12_4_lv1_sub_tenframe',
      lessonIds: ['1-2-u4-l4'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const pair = pickBorrowPair(rng);
        const a = pair[0], b = pair[1];
        const ones = a - 10;
        const leftFrom10 = 10 - b;
        const ans = a - b;
        const kind = rng.pick(['dot', 'cookie', 'apple', 'star']);
        return {
          fp: 'u12_4_stf_' + a + '_' + b + '_' + kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l4',
          sourceTag: '교과서 개념',
          prompt: '10칸 틀 2개에 모두 ' + a + '개가 놓여 있어요. <b>' + b + '개</b>를 덜어 내면 몇 개가 남을까요?',
          speechText: '10칸 틀에 ' + a + '개가 놓여 있어요. ' + b + '개를 덜어 내면 몇 개가 남을까요?',
          visual: { type: 'ten-frame', filled: a, total: 20, kind: kind, color: '#EC4899' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            '첫 번째 10칸 틀(10개)에서 ' + b + '개를 먼저 덜어 내 보세요.',
            '10 − ' + b + ' = ' + leftFrom10 + '개가 남고, 두 번째 틀에 ' + ones + '개가 있어요.',
            leftFrom10 + ' + ' + ones + ' = ' + ans + '개예요!'
          ],
          explanation: a + '을 10과 ' + ones + '으로 가르고 10 − ' + b + ' = ' + leftFrom10 + ', ' + leftFrom10 + ' + ' + ones + ' = ' + ans + '개입니다.',
          parentTip: '10개 묶음에서 먼저 빼고 남은 낱개를 더하는 그림을 손으로 가려 보며 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_4_lv1_sub_horiz1',
      lessonIds: ['1-2-u4-l4'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.3,
      generate: function (rng, ctx) {
        const pair = pickBorrowPair(rng);
        const a = pair[0], b = pair[1];
        const ones = a - 10;
        const left10 = 10 - b;
        const ans = a - b;
        return {
          fp: 'u12_4_sh1_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l4',
          sourceTag: '교과서 개념',
          prompt: '10에서 빼는 방법으로 뺄셈을 해 보세요.',
          speechText: a + ' 빼기 ' + b + '는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            a + '을 10과 ' + ones + '으로 갈라 보세요.',
            '10 − ' + b + ' = ' + left10 + '이에요.',
            left10 + ' + ' + ones + ' = ' + ans + '이에요!'
          ],
          explanation: a + '을 10과 ' + ones + '으로 갈라 10 − ' + b + ' = ' + left10 + ', ' + left10 + ' + ' + ones + ' = ' + ans + '입니다.',
          parentTip: '"10 빼기 몇"을 바로 떠올릴 수 있도록 10의 보수를 함께 복습해 주세요.'
        };
      }
    },
    {
      id: 'u12_4_lv1_sub_vcalc1',
      lessonIds: ['1-2-u4-l4'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.3,
      generate: function (rng, ctx) {
        const pair = pickBorrowPair(rng);
        const a = pair[0], b = pair[1];
        const ones = a - 10;
        const left10 = 10 - b;
        const ans = a - b;
        return {
          fp: 'u12_4_svc1_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l4',
          sourceTag: '교과서 개념',
          prompt: '받아내림이 있는 세로셈을 계산해 보세요.',
          speechText: a + ' 빼기 ' + b + '는 얼마인가요?',
          visual: { type: 'vertical-calc', op: '−', a: a, b: b },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리 ' + ones + '에서 ' + b + '을 뺄 수 없어요. 십의 자리에서 10을 빌려와요.',
            '10 − ' + b + ' = ' + left10 + '이에요.',
            left10 + '에 ' + ones + '을 더하면 ' + ans + '이에요!'
          ],
          explanation: '십의 자리에서 10을 받아내림하여 10 − ' + b + ' + ' + ones + ' = ' + ans + '입니다.',
          parentTip: '일의 자리 위에서 뺄 수 없을 때 10을 빌려오는 과정을 천천히 짚어 주세요.'
        };
      }
    },
    {
      id: 'u12_4_lv2_sub_split10',
      lessonIds: ['1-2-u4-l4'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const pair = pickBorrowPair(rng);
        const a = pair[0], b = pair[1];
        const ones = a - 10;
        const left10 = 10 - b;
        const ans = a - b;
        const correct = left10 + '과 ' + ans;
        const cands = [
          (left10 + 1) + '과 ' + (ans + 1),
          Math.max(1, left10 - 1) + '과 ' + (ans - 1),
          ones + '과 ' + ans,
          left10 + '과 ' + (ans + 1)
        ].filter(function (s) { return s !== correct; });
        return {
          fp: 'u12_4_ss10_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l4',
          sourceTag: '수학익힘 유형',
          prompt: '10에서 빼는 방법으로 계산하려고 합니다. <b>㉠</b>과 <b>㉡</b>에 알맞은 수를 차례대로 고르세요.',
          speechText: a + ' 빼기 ' + b + '를 10에서 빼는 방법으로 계산할 때 기역과 니은에 알맞은 수를 골라 보세요.',
          visual: {
            type: 'formula-card',
            html: '<b>' + a + ' − ' + b + '</b> → 10 − ' + b + ' = <span class="inline-blank">㉠</span>, &nbsp; <span class="inline-blank">㉠</span> + ' + ones + ' = <span class="inline-blank">㉡</span>'
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, correct, cands),
          answer: correct,
          answerDisplay: correct,
          hints: [
            '먼저 10 − ' + b + '를 계산하면 ㉠이 나와요.',
            '10 − ' + b + ' = ' + left10 + '이므로 ㉠은 ' + left10 + '이에요.',
            left10 + ' + ' + ones + ' = ' + ans + '이므로 정답은 ' + correct + '이에요!'
          ],
          explanation: '10 − ' + b + ' = ' + left10 + '이고, ' + left10 + ' + ' + ones + ' = ' + ans + '입니다.',
          parentTip: '식을 두 단계로 나누어 적으며 받아내림 원리를 익히게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_4_lv2_sub_crossed',
      lessonIds: ['1-2-u4-l4'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const obj = rng.pick(OBJ_POOL);
        const pair = pickBorrowPair(rng);
        const a = pair[0], b = pair[1];
        const ans = a - b;
        return {
          fp: 'u12_4_scr_' + a + '_' + b + '_' + obj.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l4',
          sourceTag: '수학익힘 유형',
          prompt: obj.name + ' <b>' + a + obj.unit + '</b> 중에서 <b>' + b + obj.unit + '</b>' + ko.j(obj.unit, '을/를') + ' 지웠습니다. 남은 ' + ko.w(obj.name, '은/는') + ' 몇 ' + obj.unit + '일까요?',
          speechText: obj.name + ' ' + a + obj.unit + ' 중에서 ' + b + obj.unit + '를 지웠습니다. 남은 ' + obj.name + '는 몇 ' + obj.unit + '일까요?',
          visual: { type: 'count-objects', kind: obj.kind, count: a, crossed: b, perRow: 10, size: 'sm' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + obj.unit,
          answerUnit: obj.unit,
          hints: [
            '전체 ' + a + obj.unit + '에서 지운 ' + b + obj.unit + '를 빼면 돼요: ' + a + ' − ' + b,
            '윗줄 10개에서 ' + b + '개를 빼면 ' + (10 - b) + '개가 남아요.',
            '아랫줄 ' + (a - 10) + '개와 합하면 ' + ans + obj.unit + '이에요!'
          ],
          explanation: a + ' − ' + b + ' = ' + ans + obj.unit + '입니다.',
          parentTip: '그림이 10개씩 묶여 있을 때 10에서 빼고 남은 것과 합치면 세지 않고도 알 수 있어요.'
        };
      }
    },
    {
      id: 'u12_4_lv3_sub_diff_story',
      lessonIds: ['1-2-u4-l4'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const names = pickTwoNames(rng);
        const obj = rng.pick(OBJ_POOL);
        const pair = pickBorrowPair(rng);
        const a = pair[0], b = pair[1];
        const k = rng.int(1, 3);
        const diff = a - b;
        const ans = diff + k;
        return {
          fp: 'u12_4_sds_' + a + '_' + b + '_' + k + '_' + obj.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l4',
          sourceTag: '응용',
          prompt: ko.w(names[0], '은/는') + ' ' + obj.name + '를 <b>' + a + obj.unit + '</b>, ' + ko.w(names[1], '은/는') + ' <b>' + b + obj.unit + '</b> 가지고 있어요. ' + ko.w(names[0], '이가/가') + ' ' + obj.name + '를 <b>' + k + obj.unit + ' 더 모았다면</b>, ' + ko.w(names[0], '은/는') + ' ' + names[1] + '보다 몇 ' + obj.unit + ' 더 많이 가지게 될까요?',
          speechText: names[0] + '는 ' + obj.name + '를 ' + a + obj.unit + ', ' + names[1] + '은 ' + b + obj.unit + ' 가지고 있어요. ' + names[0] + '가 ' + k + obj.unit + '를 더 모았다면 ' + names[1] + '보다 몇 ' + obj.unit + ' 더 많이 가지게 될까요?',
          visual: { type: 'formula-card', html: names[0] + ': <b>' + a + ' + ' + k + '</b> &nbsp;|&nbsp; ' + names[1] + ': <b>' + b + '</b>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + obj.unit,
          answerUnit: obj.unit,
          hints: [
            '먼저 ' + names[0] + '가 더 모은 뒤의 개수를 구해 보세요: ' + a + ' + ' + k + ' = ' + (a + k),
            '이제 ' + (a + k) + ' − ' + b + '를 계산해요.',
            '10 − ' + b + ' = ' + (10 - b) + ', ' + (10 - b) + ' + ' + (a + k - 10) + ' = ' + ans + obj.unit + '이에요!'
          ],
          explanation: names[0] + '의 ' + obj.name + '는 ' + a + ' + ' + k + ' = ' + (a + k) + obj.unit + '이므로, ' + (a + k) + ' − ' + b + ' = ' + ans + obj.unit + ' 더 많습니다.',
          parentTip: '조건에 따라 개수가 먼저 변하는지 확인하고 마지막에 차이를 구하게 하세요.'
        };
      }
    },
    /* ======================== 5차시: (십몇)−(몇) 받아내림이 있는 뺄셈② & 세 수의 뺄셈 ======================== */
    {
      id: 'u12_4_lv1_sub_horiz2',
      lessonIds: ['1-2-u4-l5'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.3,
      generate: function (rng, ctx) {
        const pair = pickBorrowPair(rng);
        const a = pair[0], b = pair[1];
        const ones = a - 10;
        const rest = b - ones;
        const ans = 10 - rest;
        return {
          fp: 'u12_4_sh2_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l5',
          sourceTag: '교과서 개념',
          prompt: '10을 만들어 뺄셈을 해 보세요.',
          speechText: a + ' 빼기 ' + b + '는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            b + '를 ' + ones + '과 ' + rest + '으로 갈라 보세요.',
            a + ' − ' + ones + ' = 10을 먼저 만들어요.',
            '10 − ' + rest + ' = ' + ans + '이에요!'
          ],
          explanation: b + '를 ' + ones + '과 ' + rest + '으로 갈라 ' + a + ' − ' + ones + ' = 10, 10 − ' + rest + ' = ' + ans + '입니다.',
          parentTip: '일 차시와 다른 방법으로, 먼저 낱개만큼 빼서 10을 만든 뒤 나머지를 빼 보게 하세요.'
        };
      }
    },
    {
      id: 'u12_4_lv1_three_sub',
      lessonIds: ['1-2-u4-l5'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a = rng.int(12, 18);
        const ones = a - 10;
        const b = rng.int(ones + 1, 9);
        const mid = a - b; // 2 ~ 9
        const c = rng.int(1, mid - 1);
        const ans = mid - c;
        return {
          fp: 'u12_4_3sub_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l5',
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
          explanation: '앞에서부터 계산하면 ' + a + ' − ' + b + ' = ' + mid + ', ' + mid + ' − ' + c + ' = ' + ans + '입니다.',
          parentTip: '중간 계산 결과(' + mid + ')를 식 아래에 적고 다음 수를 빼면 실수를 막을 수 있어요.'
        };
      }
    },
    {
      id: 'u12_4_lv2_sub_vcalc2',
      lessonIds: ['1-2-u4-l5'],
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const pair = pickBorrowPair(rng);
        const a = pair[0], b = pair[1];
        const ans = a - b;
        return {
          fp: 'u12_4_svc2_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l5',
          sourceTag: '수학익힘 유형',
          prompt: '세로셈을 바르게 계산해 보세요.',
          speechText: a + ' 빼기 ' + b + '는 얼마인가요?',
          visual: { type: 'vertical-calc', op: '−', a: a, b: b },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리에서 뺄 수 없으므로 십의 자리에서 10을 빌려와요.',
            '10 − ' + b + ' = ' + (10 - b) + '이에요.',
            (10 - b) + ' + ' + (a - 10) + ' = ' + ans + '이에요!'
          ],
          explanation: a + ' − ' + b + ' = ' + ans + '입니다.',
          parentTip: '세로셈에서 10을 빌려준 십의 자리 1은 0이 되어 남지 않음을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_4_lv2_three_sub_box',
      lessonIds: ['1-2-u4-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(12, 18);
        const ones = a - 10;
        const b = rng.int(ones + 1, 9);
        const mid = a - b;
        const c = rng.int(1, mid - 1);
        const ans = mid - c;
        return {
          fp: 'u12_4_3sb_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l5',
          sourceTag: '수학익힘 유형',
          prompt: '<b>□</b> 안에 알맞은 수를 구해 보세요.',
          speechText: a + ' 빼기 ' + b + ' 빼기 빈칸은 ' + ans + '일 때 빈칸에 알맞은 수는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' − <span class="inline-blank"></span> = ' + ans + '</b>' },
          inputType: 'keypad',
          answer: String(c),
          answerDisplay: String(c),
          hints: [
            '먼저 앞의 두 수 ' + a + ' − ' + b + '를 계산해 보세요.',
            a + ' − ' + b + ' = ' + mid + '이므로 ' + mid + ' − □ = ' + ans + '이에요.',
            mid + '에서 ' + c + '을 빼면 ' + ans + '이 되므로 □ = ' + c + '이에요!'
          ],
          explanation: a + ' − ' + b + ' = ' + mid + '이고, ' + mid + ' − ' + c + ' = ' + ans + '이므로 □ = ' + c + '입니다.',
          parentTip: '앞의 두 수를 먼저 계산해 간단히 만든 뒤 빈칸을 구하게 하세요.'
        };
      }
    },
    {
      id: 'u12_4_lv2_sub_compare',
      lessonIds: ['1-2-u4-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const p1 = pickBorrowPair(rng);
        let p2 = pickBorrowPair(rng);
        while (p1[0] - p1[1] === p2[0] - p2[1]) {
          p2 = pickBorrowPair(rng);
        }
        const d1 = p1[0] - p1[1], d2 = p2[0] - p2[1];
        const ans = d1 > d2 ? '>' : '<';
        return {
          fp: 'u12_4_scmp_' + p1[0] + '_' + p1[1] + '_' + p2[0] + '_' + p2[1],
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l5',
          sourceTag: '수학익힘 유형',
          prompt: '두 뺄셈식의 크기를 비교하여 ○ 안에 알맞은 기호(&gt;, &lt;)를 고르세요.',
          speechText: p1[0] + ' 빼기 ' + p1[1] + '와 ' + p2[0] + ' 빼기 ' + p2[1] + ' 중 어느 쪽이 더 큰가요?',
          visual: { type: 'compare-box', left: p1[0] + ' − ' + p1[1], right: p2[0] + ' − ' + p2[1] },
          inputType: 'compare',
          choices: ['>', '<'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '먼저 두 식을 각각 계산해 보세요.',
            p1[0] + ' − ' + p1[1] + ' = ' + d1 + ', ' + p2[0] + ' − ' + p2[1] + ' = ' + d2 + '이에요.',
            d1 + ' ' + ans + ' ' + d2 + '이므로 정답은 ' + ans + '이에요!'
          ],
          explanation: p1[0] + ' − ' + p1[1] + ' = ' + d1 + ', ' + p2[0] + ' − ' + p2[1] + ' = ' + d2 + '이므로 ' + d1 + ' ' + ans + ' ' + d2 + '입니다.',
          parentTip: '두 뺄셈식의 답을 각각 구해 적은 뒤 크기를 비교해 보세요.'
        };
      }
    },
    {
      id: 'u12_4_lv3_three_sub_story',
      lessonIds: ['1-2-u4-l5'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const names = pickTwoNames(rng);
        const obj = rng.pick(OBJ_POOL);
        const a = rng.int(13, 18);
        const ones = a - 10;
        const b = rng.int(ones + 1, 9);
        const mid = a - b;
        const c = rng.int(2, Math.max(2, mid - 1));
        const ans = mid - c;
        return {
          fp: 'u12_4_3sst_' + a + '_' + b + '_' + c + '_' + obj.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l5',
          sourceTag: '응용',
          prompt: ko.w(names[0], '이가/가') + ' ' + obj.name + ' <b>' + a + obj.unit + '</b>를 가지고 있었어요. 동생에게 <b>' + b + obj.unit + '</b>를 주고, ' + names[1] + '에게 <b>' + c + obj.unit + '</b>를 더 주었다면 남은 ' + obj.name + '는 몇 ' + obj.unit + '일까요?',
          speechText: names[0] + '가 ' + obj.name + ' ' + a + obj.unit + '를 가지고 있었어요. 동생에게 ' + b + obj.unit + '를 주고, ' + names[1] + '에게 ' + c + obj.unit + '를 더 주었다면 몇 ' + obj.unit + '가 남을까요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' − ' + c + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + obj.unit,
          answerUnit: obj.unit,
          hints: [
            '처음 ' + a + obj.unit + '에서 동생에게 준 ' + b + obj.unit + '를 먼저 빼요: ' + a + ' − ' + b,
            a + ' − ' + b + ' = ' + mid + obj.unit + '이 남아요.',
            '남은 ' + mid + obj.unit + '에서 ' + c + obj.unit + '를 더 빼면 ' + ans + obj.unit + '이에요!'
          ],
          explanation: a + ' − ' + b + ' = ' + mid + ', ' + mid + ' − ' + c + ' = ' + ans + '이므로 ' + ans + obj.unit + '가 남습니다.',
          parentTip: '두 번 나누어 준 상황이므로 세 수의 뺄셈식으로 나타내어 풀게 해 주세요.'
        };
      }
    },

    /* ======================== 6차시: 덧셈과 뺄셈의 관계 ======================== */
    {
      id: 'u12_4_lv1_rel_make_sub',
      lessonIds: ['1-2-u4-l6'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const pair = pickCarryPair(rng, 4, 9);
        const a = pair[0], b = pair[1];
        const sum = a + b;
        const askFirst = rng.bool();
        const correct = askFirst ? (sum + ' − ' + a + ' = ' + b) : (sum + ' − ' + b + ' = ' + a);
        const wrongs = [
          sum + ' − ' + a + ' = ' + (b + 1),
          (sum - 1) + ' − ' + a + ' = ' + b,
          a + ' − ' + b + ' = ' + sum,
          sum + ' − ' + (a === b ? a + 1 : b) + ' = ' + (a + 1)
        ];
        return {
          fp: 'u12_4_rms_' + a + '_' + b + '_' + (askFirst ? '1' : '2'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l6',
          sourceTag: '교과서 개념',
          prompt: '덧셈식 <b>' + a + ' + ' + b + ' = ' + sum + '</b>을 보고 만들 수 있는 <b>바른 뺄셈식</b>을 고르세요.',
          speechText: a + ' 더하기 ' + b + '는 ' + sum + '을 보고 만들 수 있는 바른 뺄셈식을 골라 보세요.',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' = ' + sum + '</b>' },
          inputType: 'choice',
          choices: uniqueChoices(rng, correct, wrongs),
          answer: correct,
          answerDisplay: correct,
          hints: [
            '덧셈식에서 가장 큰 수(합) ' + sum + '에서 한 수를 빼면 다른 한 수가 나와요.',
            sum + '에서 ' + (askFirst ? a : b) + '을 빼 보세요.',
            correct + '가 바른 뺄셈식이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + sum + '이므로 전체 ' + sum + '에서 ' + (askFirst ? a : b) + '을 빼면 ' + (askFirst ? b : a) + '이 됩니다.',
          parentTip: '세 수(' + a + ', ' + b + ', ' + sum + ')의 모으기·가르기 관계를 함께 짚어 주세요.'
        };
      }
    },
    {
      id: 'u12_4_lv1_rel_pair_calc',
      lessonIds: ['1-2-u4-l6'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.3,
      generate: function (rng, ctx) {
        const pair = pickCarryPair(rng, 4, 9);
        const a = pair[0], b = pair[1];
        const sum = a + b;
        const swap = rng.bool();
        const sub = swap ? b : a;
        const ans = swap ? a : b;
        return {
          fp: 'u12_4_rpc_' + a + '_' + b + '_' + (swap ? '1' : '0'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l6',
          sourceTag: '교과서 개념',
          prompt: '위에 있는 덧셈식을 이용하여 아래 뺄셈식의 답을 구해 보세요.',
          speechText: a + ' 더하기 ' + b + '는 ' + sum + '일 때, ' + sum + ' 빼기 ' + sub + '은 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' = ' + sum + '</b><br><b>' + sum + ' − ' + sub + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            a + '과 ' + b + '를 더하면 ' + sum + '이에요.',
            sum + '에서 ' + sub + '을 빼면 남은 한 수가 나와요.',
            sum + ' − ' + sub + ' = ' + ans + '이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + sum + '이므로 ' + sum + ' − ' + sub + ' = ' + ans + '입니다.',
          parentTip: '덧셈과 뺄셈이 서로 짝꿍 관계임을 알면 뺄셈을 빠르게 풀 수 있어요.'
        };
      }
    },
    {
      id: 'u12_4_lv2_same_value_expr',
      lessonIds: ['1-2-u4-l6'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const pair = pickBorrowPair(rng);
        const a = pair[0], b = pair[1];
        const val = a - b; // 2 ~ 9
        // make a different expression with same value (e.g. another borrow sub)
        const alts = [];
        for (let x = 11; x <= 18; x++) {
          const y = x - val;
          if (x !== a && y >= 2 && y <= 9 && (x % 10) < y) alts.push(x + ' − ' + y);
        }
        const correct = alts.length ? rng.pick(alts) : ((a + 1) + ' − ' + (b + 1));
        const wrongs = [];
        [-2, -1, 1, 2].forEach(function (d) {
          const wv = val + d;
          if (wv >= 2 && wv <= 9) {
            const x = rng.int(11, 16);
            const y = x - wv;
            if (y >= 2 && y <= 9) {
              const s = x + ' − ' + y;
              if (s !== correct && wrongs.indexOf(s) === -1) wrongs.push(s);
            }
          }
        });
        while (wrongs.length < 3) {
          wrongs.push((a - 1) + ' − ' + (b - wrongs.length));
        }
        return {
          fp: 'u12_4_sve_' + a + '_' + b + '_' + correct,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l6',
          sourceTag: '수학익힘 유형',
          prompt: '<b>' + a + ' − ' + b + '</b>와 계산 결과가 같은 식을 고르세요.',
          speechText: a + ' 빼기 ' + b + '와 계산 결과가 같은 식을 골라 보세요.',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'choice',
          choices: uniqueChoices(rng, correct, wrongs),
          answer: correct,
          answerDisplay: correct,
          hints: [
            '먼저 ' + a + ' − ' + b + '를 계산해 보세요.',
            a + ' − ' + b + ' = ' + val + '이에요.',
            '계산 결과가 ' + val + '이 되는 식은 ' + correct + '이에요!'
          ],
          explanation: a + ' − ' + b + ' = ' + val + '이고, ' + correct + ' = ' + val + '이므로 계산 결과가 같습니다.',
          parentTip: '주어진 식의 값을 먼저 구한 뒤 보기 식들을 하나씩 계산해 비교하게 하세요.'
        };
      }
    },
    {
      id: 'u12_4_lv2_rel_box_sub',
      lessonIds: ['1-2-u4-l6'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const pair = pickBorrowPair(rng);
        const whole = pair[0], b = pair[1];
        const ans = whole - b;
        return {
          fp: 'u12_4_rbs_' + whole + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l6',
          sourceTag: '수학익힘 유형',
          prompt: '덧셈과 뺄셈의 관계를 이용하여 <b>□</b> 안에 알맞은 수를 구해 보세요.',
          speechText: '빈칸 빼기 ' + b + '는 ' + ans + '일 때 빈칸에 알맞은 수는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b><span class="inline-blank"></span> − ' + b + ' = ' + ans + '</b>' },
          inputType: 'keypad',
          answer: String(whole),
          answerDisplay: String(whole),
          hints: [
            '□에서 ' + b + '을 빼면 ' + ans + '이 남아야 해요.',
            '덧셈과 뺄셈의 관계로 바꾸면 ' + b + ' + ' + ans + ' = □이에요.',
            b + ' + ' + ans + ' = ' + whole + '이므로 □ = ' + whole + '이에요!'
          ],
          explanation: '□ − ' + b + ' = ' + ans + '은 ' + b + ' + ' + ans + ' = □와 같으므로 □ = ' + whole + '입니다.',
          parentTip: '"빼기 전 원래 전체 수"를 구할 때는 뺀 수와 남은 수를 더하면 됩니다.'
        };
      }
    },
    {
      id: 'u12_4_lv3_rel_card_four',
      lessonIds: ['1-2-u4-l6'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const pair = pickCarryPair(rng, 4, 9);
        const a = pair[0], b = pair[1] === pair[0] ? (pair[0] === 9 ? 8 : pair[0] + 1) : pair[1];
        const sum = a + b;
        const valid = [
          a + ' + ' + b + ' = ' + sum,
          b + ' + ' + a + ' = ' + sum,
          sum + ' − ' + a + ' = ' + b,
          sum + ' − ' + b + ' = ' + a
        ];
        const kept = rng.sample(valid, 3);
        const wrong = rng.pick([
          sum + ' − ' + a + ' = ' + (b + 1),
          a + ' − ' + b + ' = ' + sum,
          sum + ' + ' + a + ' = ' + b
        ]);
        const choices = rng.shuffle(kept.concat([wrong]));
        return {
          fp: 'u12_4_rc4_' + a + '_' + b + '_' + wrong,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l6',
          sourceTag: '응용',
          prompt: '세 수 <b>' + a + ', ' + b + ', ' + sum + '</b>을 이용하여 만든 식 중에서 <b>틀린 식</b>을 고르세요.',
          speechText: '세 수 ' + a + ', ' + b + ', ' + sum + '을 이용하여 만든 식 중에서 틀린 식을 골라 보세요.',
          visual: { type: 'digit-cards', cards: [a, b, sum] },
          inputType: 'choice',
          choices: choices,
          answer: wrong,
          answerDisplay: wrong,
          hints: [
            '세 수 중 가장 큰 수 ' + sum + '이 덧셈식의 합, 뺄셈식의 맨 앞 수가 되어야 해요.',
            '각 식을 직접 계산해서 등호 양쪽이 같은지 확인해 보세요.',
            wrong + '은 계산이 맞지 않아 틀린 식이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + sum + '에서 만들 수 있는 식은 ' + valid.join(', ') + '이므로 틀린 식은 ' + wrong + '입니다.',
          parentTip: '세 수로 덧셈식 2개, 뺄셈식 2개를 직접 만들어 보며 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_4_lv4_rel_missing_two',
      lessonIds: ['1-2-u4-l6', '1-2-u4-l5'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const star = rng.int(5, 9);
        const a = rng.int(Math.max(3, 11 - star), 9);
        const sum1 = a + star; // 11 ~ 18
        const d = rng.int(11, 10 + star - 1); // 11 <= d <= 10+star-1, so d%10 < star (borrow!)
        const ans = d - star;
        return {
          fp: 'u12_4_rm2_' + a + '_' + star + '_' + d,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l6',
          sourceTag: '★심화',
          prompt: '두 식을 보고 <b>' + d + ' − ★</b>의 값을 구해 보세요.',
          speechText: a + ' 더하기 별은 ' + sum1 + '일 때, ' + d + ' 빼기 별은 얼마일까요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ★ = ' + sum1 + '</b><br><b>' + d + ' − ★ =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 첫 번째 식 ' + a + ' + ★ = ' + sum1 + '에서 ★을 구해 보세요.',
            sum1 + ' − ' + a + ' = ' + star + '이므로 ★ = ' + star + '이에요.',
            '이제 ' + d + ' − ' + star + ' = ' + ans + '이에요!'
          ],
          explanation: a + ' + ★ = ' + sum1 + '에서 ★ = ' + star + '이고, ' + d + ' − ' + star + ' = ' + ans + '입니다.',
          parentTip: '기호(★)가 나타내는 수를 먼저 찾은 뒤 아래 식에 넣어 계산하는 추론 문제입니다.'
        };
      }
    },

    /* ======================== 7차시: 덧셈과 뺄셈 문제를 해결해 볼까요 ======================== */
    {
      id: 'u12_4_lv1_word_add_basic',
      lessonIds: ['1-2-u4-l7'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const names = pickTwoNames(rng);
        const obj = rng.pick(OBJ_POOL);
        const pair = pickCarryPair(rng, 5, 9);
        const a = pair[0], b = pair[1];
        const ans = a + b;
        return {
          fp: 'u12_4_wab_' + a + '_' + b + '_' + obj.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l7',
          sourceTag: '교과서 개념',
          prompt: ko.w(names[0], '은/는') + ' ' + obj.name + ' <b>' + a + obj.unit + '</b>, ' + ko.w(names[1], '은/는') + ' ' + obj.name + ' <b>' + b + obj.unit + '</b>를 가지고 있어요. 두 사람이 가진 ' + obj.name + '는 모두 몇 ' + obj.unit + '일까요?',
          speechText: names[0] + '는 ' + obj.name + ' ' + a + obj.unit + ', ' + names[1] + '은 ' + b + obj.unit + '를 가지고 있어요. 모두 몇 ' + obj.unit + '일까요?',
          visual: { type: 'count-objects', rows: [{ kind: obj.kind, count: a }, { kind: obj.kind, count: b }], perRow: 9, size: 'sm' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + obj.unit,
          answerUnit: obj.unit,
          hints: [
            '모두 몇 개인지 물었으므로 덧셈식 ' + a + ' + ' + b + '를 세워요.',
            a + '에 ' + (10 - a) + '를 더해 10을 만들면 ' + (b - (10 - a)) + '이 남아요.',
            '10 + ' + (b - (10 - a)) + ' = ' + ans + obj.unit + '이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + ans + '이므로 모두 ' + ans + obj.unit + '입니다.',
          parentTip: '문장을 읽고 덧셈식인지 뺄셈식인지 먼저 말로 정한 뒤 계산하게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_4_lv1_word_sub_basic',
      lessonIds: ['1-2-u4-l7'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const obj = rng.pick(OBJ_POOL);
        const pair = pickBorrowPair(rng);
        const a = pair[0], b = pair[1];
        const ans = a - b;
        return {
          fp: 'u12_4_wsb_' + a + '_' + b + '_' + obj.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l7',
          sourceTag: '교과서 개념',
          prompt: ko.w(name, '이가/가') + ' ' + obj.name + ' <b>' + a + obj.unit + '</b> 중에서 친구에게 <b>' + b + obj.unit + '</b>를 주었어요. ' + ko.w(name, '에게') + ' 남은 ' + obj.name + '는 몇 ' + obj.unit + '일까요?',
          speechText: name + '가 ' + obj.name + ' ' + a + obj.unit + ' 중에서 ' + b + obj.unit + '를 친구에게 주었어요. 남은 ' + obj.name + '는 몇 ' + obj.unit + '일까요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + obj.unit,
          answerUnit: obj.unit,
          hints: [
            '남은 개수를 구하려면 뺄셈식 ' + a + ' − ' + b + '를 세워요.',
            '10 − ' + b + ' = ' + (10 - b) + '이에요.',
            (10 - b) + ' + ' + (a - 10) + ' = ' + ans + obj.unit + '이에요!'
          ],
          explanation: a + ' − ' + b + ' = ' + ans + '이므로 ' + ans + obj.unit + '가 남습니다.',
          parentTip: '"주었어요, 먹었어요, 날아갔어요"처럼 줄어드는 표현은 뺄셈으로 식을 세웁니다.'
        };
      }
    },
    {
      id: 'u12_4_lv2_word_more_less',
      lessonIds: ['1-2-u4-l7'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const names = pickTwoNames(rng);
        const obj = rng.pick(OBJ_POOL);
        const askAdd = rng.bool();
        if (askAdd) {
          const pair = pickCarryPair(rng, 5, 9);
          const a = pair[0], b = pair[1];
          const ans = a + b;
          return {
            fp: 'u12_4_wml_a_' + a + '_' + b + '_' + obj.kind,
            lessonId: (ctx && ctx.lessonId) || '1-2-u4-l7',
            sourceTag: '수학익힘 유형',
            prompt: ko.w(names[0], '은/는') + ' ' + obj.name + '를 <b>' + a + obj.unit + '</b> 가지고 있고, ' + ko.w(names[1], '은/는') + ' ' + names[0] + '보다 <b>' + b + obj.unit + ' 더 많이</b> 가지고 있어요. ' + ko.w(names[1], '이가/가') + ' 가진 ' + obj.name + '는 몇 ' + obj.unit + '일까요?',
            speechText: names[0] + '는 ' + a + obj.unit + ' 가지고 있고, ' + names[1] + '은 ' + names[0] + '보다 ' + b + obj.unit + ' 더 많이 가지고 있어요. ' + names[1] + '가 가진 ' + obj.name + '는 몇 ' + obj.unit + '일까요?',
            visual: { type: 'formula-card', html: names[0] + ': <b>' + a + obj.unit + '</b> &nbsp;→&nbsp; ' + names[1] + ': <b>' + a + ' + ' + b + '</b>' },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: ans + obj.unit,
            answerUnit: obj.unit,
            hints: [
              b + obj.unit + ' 더 많이 가지고 있으므로 ' + a + '에 ' + b + '를 더해요.',
              a + ' + ' + (10 - a) + ' = 10, 남은 수는 ' + (b - (10 - a)) + '이에요.',
              '10 + ' + (b - (10 - a)) + ' = ' + ans + obj.unit + '이에요!'
            ],
            explanation: names[1] + '은 ' + names[0] + '보다 ' + b + obj.unit + ' 더 많으므로 ' + a + ' + ' + b + ' = ' + ans + obj.unit + '입니다.',
            parentTip: '"~보다 몇 개 더 많이"는 덧셈, "~보다 몇 개 더 적게"는 뺄셈으로 연결해 주세요.'
          };
        }
        const pair = pickBorrowPair(rng);
        const a = pair[0], b = pair[1];
        const ans = a - b;
        return {
          fp: 'u12_4_wml_s_' + a + '_' + b + '_' + obj.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l7',
          sourceTag: '수학익힘 유형',
          prompt: ko.w(names[0], '은/는') + ' ' + obj.name + '를 <b>' + a + obj.unit + '</b> 가지고 있고, ' + ko.w(names[1], '은/는') + ' ' + names[0] + '보다 <b>' + b + obj.unit + ' 더 적게</b> 가지고 있어요. ' + ko.w(names[1], '이가/가') + ' 가진 ' + obj.name + '는 몇 ' + obj.unit + '일까요?',
          speechText: names[0] + '는 ' + a + obj.unit + ' 가지고 있고, ' + names[1] + '은 ' + names[0] + '보다 ' + b + obj.unit + ' 더 적게 가지고 있어요. ' + names[1] + '가 가진 ' + obj.name + '는 몇 ' + obj.unit + '일까요?',
          visual: { type: 'formula-card', html: names[0] + ': <b>' + a + obj.unit + '</b> &nbsp;→&nbsp; ' + names[1] + ': <b>' + a + ' − ' + b + '</b>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + obj.unit,
          answerUnit: obj.unit,
          hints: [
            b + obj.unit + ' 더 적게 가지고 있으므로 ' + a + '에서 ' + b + '를 빼요.',
            '10 − ' + b + ' = ' + (10 - b) + '이에요.',
            (10 - b) + ' + ' + (a - 10) + ' = ' + ans + obj.unit + '이에요!'
          ],
          explanation: names[1] + '은 ' + names[0] + '보다 ' + b + obj.unit + ' 더 적으므로 ' + a + ' − ' + b + ' = ' + ans + obj.unit + '입니다.',
          parentTip: '누가 더 많은지 먼저 떠올려 보고 식을 세우면 덧셈·뺄셈을 헷갈리지 않아요.'
        };
      }
    },
    {
      id: 'u12_4_lv2_word_order_line',
      lessonIds: ['1-2-u4-l7'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const pair = pickCarryPair(rng, 4, 9);
        const pos = pair[0];
        const behind = pair[1];
        const ans = pos + behind;
        return {
          fp: 'u12_4_wol_' + pos + '_' + behind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l7',
          sourceTag: '수학익힘 유형',
          prompt: '줄을 서 있습니다. ' + ko.w(name, '은/는') + ' 앞에서 <b>' + pos + '째</b>이고, ' + name + '의 뒤에 <b>' + behind + '명</b>이 더 서 있습니다. 줄을 선 사람은 모두 몇 명일까요?',
          speechText: name + '은 앞에서 ' + pos + '째이고, 뒤에 ' + behind + '명이 더 서 있습니다. 줄을 선 사람은 모두 몇 명일까요?',
          visual: { type: 'formula-card', html: '앞에서 ' + pos + '째 (' + name + ') + 뒤 ' + behind + '명 = <span class="inline-blank"></span>명' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '명',
          answerUnit: '명',
          hints: [
            '앞에서 ' + pos + '째라는 것은 ' + name + '까지 모두 ' + pos + '명이라는 뜻이에요.',
            '뒤에 ' + behind + '명이 더 있으므로 ' + pos + ' + ' + behind + '를 계산해요.',
            pos + ' + ' + behind + ' = ' + ans + '명이에요!'
          ],
          explanation: name + '까지 ' + pos + '명, 뒤에 ' + behind + '명이므로 모두 ' + pos + ' + ' + behind + ' = ' + ans + '명입니다.',
          parentTip: '1학년 아이들이 "자기 자신"을 빼먹거나 중복해서 세기 쉬우므로 그림으로 그려 확인해 보세요.'
        };
      }
    },
    {
      id: 'u12_4_lv3_word_two_step',
      lessonIds: ['1-2-u4-l7'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const names = pickTwoNames(rng);
        const obj = rng.pick(OBJ_POOL);
        const pair = pickCarryPair(rng, 5, 9);
        const a = pair[0], b = pair[1];
        const mid = a + b; // 11 ~ 18
        const c = rng.int((mid % 10) + 1, 9); // borrow!
        const ans = mid - c;
        return {
          fp: 'u12_4_w2s_' + a + '_' + b + '_' + c + '_' + obj.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l7',
          sourceTag: '응용',
          prompt: ko.w(names[0], '은/는') + ' ' + obj.name + ' <b>' + a + obj.unit + '</b>를 가지고 있었는데, ' + names[1] + '에게 <b>' + b + obj.unit + '</b>를 더 받았어요. 그중에서 <b>' + c + obj.unit + '</b>를 사용했다면, 지금 남은 ' + obj.name + '는 몇 ' + obj.unit + '일까요?',
          speechText: names[0] + '는 ' + obj.name + ' ' + a + obj.unit + '를 가지고 있었는데 ' + b + obj.unit + '를 더 받았어요. 그중에서 ' + c + obj.unit + '를 사용했다면 지금 남은 ' + obj.name + '는 몇 ' + obj.unit + '일까요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' − ' + c + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + obj.unit,
          answerUnit: obj.unit,
          hints: [
            '먼저 ' + b + obj.unit + '를 더 받은 뒤의 개수를 구해요: ' + a + ' + ' + b + ' = ' + mid,
            '이제 ' + mid + ' − ' + c + '를 계산해요.',
            '10 − ' + c + ' = ' + (10 - c) + ', ' + (10 - c) + ' + ' + (mid - 10) + ' = ' + ans + obj.unit + '이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + mid + obj.unit + '이고, ' + c + obj.unit + '를 사용했으므로 ' + mid + ' − ' + c + ' = ' + ans + obj.unit + '가 남습니다.',
          parentTip: '더한 결과(' + mid + ')를 구한 다음 뺄셈을 이어서 하는 2단계 문제입니다.'
        };
      }
    },
    {
      id: 'u12_4_lv4_word_wrong_calc',
      lessonIds: ['1-2-u4-l7', '1-2-u4-l4'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const orig = rng.int(6, 9);
        const b = rng.int(Math.max(3, 11 - orig), orig - 1); // orig - b >= 1, orig + b >= 11
        const wrong = orig - b;
        const ans = orig + b;
        return {
          fp: 'u12_4_wwc_' + orig + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l7',
          sourceTag: '★심화',
          prompt: ko.w(name, '은/는') + ' 어떤 수에 <b>' + b + '</b>을 더해야 할 것을 잘못하여 <b>빼었더니 ' + wrong + '</b>이 되었습니다. 바르게 계산하면 얼마일까요?',
          speechText: name + '은 어떤 수에 ' + b + '을 더해야 할 것을 잘못하여 빼었더니 ' + wrong + '이 되었습니다. 바르게 계산하면 얼마일까요?',
          visual: { type: 'formula-card', html: '잘못한 식: □ − ' + b + ' = ' + wrong + '<br>바른 식: □ + ' + b + ' = <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 잘못한 식 □ − ' + b + ' = ' + wrong + '에서 어떤 수(□)를 구해요.',
            wrong + ' + ' + b + ' = ' + orig + '이므로 어떤 수는 ' + orig + '이에요.',
            '바르게 계산하면 ' + orig + ' + ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: '어떤 수는 ' + wrong + ' + ' + b + ' = ' + orig + '이므로, 바르게 계산한 값은 ' + orig + ' + ' + b + ' = ' + ans + '입니다.',
          parentTip: '잘못 계산한 식에서 어떤 수(□)를 먼저 구하고, 그 수로 원래 식을 다시 계산하는 2단계 추론입니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('1-2-u4', templates);
})(window);
