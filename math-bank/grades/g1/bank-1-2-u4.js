/* =========================================================
   grades/g1/bank-1-2-u4.js · 1학년 2학기 4단원 [덧셈과 뺄셈(2)] 문제은행
   - 2022 개정 동아출판 1-2 교과서(82~103쪽) & 수학익힘(49~66쪽) 100% 준수
   - 7개 전 차시 × 4단계(개념·유형·응용·심화) · 36종 파라미터 템플릿
   - 핵심: 받아올림이 있는 (몇)+(몇), 여러 가지 덧셈(교환·규칙·같은 합),
          받아내림이 있는 (십몇)−(몇), 여러 가지 뺄셈(규칙·차가 9·같은 차), 문장제
   - 선행 금지: 세로셈, 두 자리 수끼리 받아올림·받아내림, 세 수 받아올림/내림, ×·÷ 금지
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
    pages: '교과서 82~103쪽 · 익힘 49~66쪽',
    theme: {
      main: '#EC4899',
      dark: '#BE185D',
      soft: '#FDF2F8',
      border: '#F9A8D4',
      light: '#FCE7F3'
    },
    summary: '10을 만들어 더하고 빼며 받아올림이 있는 덧셈과 받아내림이 있는 뺄셈을 여러 가지 방법으로 익혀요.',
    forbidden: '세로셈 금지, 두 자리 수 받아올림·받아내림(2학년) 금지, 세 수 받아올림·받아내림 금지',
    ready: true,
    phase: 1,
    unitConcept: {
      title: '덧셈과 뺄셈(2) 핵심 정리',
      points: [
        '<b>10을 만들어 더하기</b>: 5 + 8은 앞 수(5+5+3=13) 또는 뒤 수(3+2+8=13) 어느 쪽으로 10을 만들어도 같아요.',
        '<b>여러 가지 덧셈·뺄셈</b>: 9+3=3+9처럼 순서를 바꾸어도 합은 같고, 14−6=8, 13−6=7처럼 규칙을 이용해 계산할 수 있어요.',
        '<b>10을 이용해 빼기</b>: 12 − 6은 낱개 2를 먼저 빼서 10을 만든 뒤 4를 빼거나(12−2−4=6), 10에서 6을 먼저 뺀 뒤 2를 더해요(10−6+2=6).'
      ],
      example: {
        q: '5 + 8과 12 − 6은 각각 얼마일까요?',
        step: '5 + 8 = 5 + 5 + 3 = 13 / 12 − 6 = (10 − 6) + 2 = 4 + 2 = 6',
        a: '13과 6'
      }
    },
    lessons: [
      {
        id: '1-2-u4-l1',
        order: 1,
        title: '덧셈을 알아볼까요',
        pages: '교 86~87 · 익 50~51',
        summary: '그림과 10칸 틀을 이용해 합이 10을 넘는 (몇)+(몇)의 뜻을 알아봐요.',
        concept: {
          bullets: [
            '두 한 자리 수를 더해서 10이 넘을 때는 먼저 <b>10을 채우고</b> 남은 개수를 이어 세어요.',
            '예: 빈 병 8개와 3개를 모으면 8 + 2 = 10, 10 + 1 = <b>11개</b>예요.'
          ],
          exampleQ: '8 + 3은 얼마일까요?',
          exampleSteps: ['8에 2를 더해 10을 만들어요.', '남은 1을 더하면 11이에요.'],
          exampleA: '11'
        }
      },
      {
        id: '1-2-u4-l2',
        order: 2,
        title: '덧셈을 해 볼까요',
        pages: '교 88~91 · 익 52~55',
        summary: '앞의 수 또는 뒤의 수로 10을 만드는 두 가지 방법으로 받아올림 덧셈을 해요.',
        concept: {
          bullets: [
            '<b>앞 수로 10 만들기</b>: 5 + 8에서 8을 5와 3으로 갈라 5 + 5 = 10, 10 + 3 = <b>13</b>이에요.',
            '<b>뒤 수로 10 만들기</b>: 5 + 8에서 5를 3과 2로 갈라 2 + 8 = 10, 3 + 10 = <b>13</b>이에요.'
          ],
          exampleQ: '9 + 7을 10을 만들어 계산하면 얼마일까요?',
          exampleSteps: ['9와 1을 더해 10을 만들려고 7을 1과 6으로 갈라요.', '10 + 6 = 16이에요.'],
          exampleA: '16'
        }
      },
      {
        id: '1-2-u4-l3',
        order: 3,
        title: '여러 가지 덧셈을 해 볼까요',
        pages: '교 92~93 · 익 56~57',
        summary: '두 수의 순서를 바꾼 덧셈, 규칙적인 덧셈, 합이 같은 여러 덧셈식을 익혀요.',
        concept: {
          bullets: [
            '<b>순서 바꾸어 더하기</b>: 9 + 3 = 12와 3 + 9 = 12처럼 두 수의 순서를 바꾸어 더해도 합은 같아요.',
            '<b>규칙과 같은 합</b>: 5 + 6 = 11, 5 + 7 = 12, 5 + 8 = 13처럼 1씩 커지고, 9 + 6과 8 + 7, 7 + 8, 6 + 9는 모두 합이 15로 같아요.'
          ],
          exampleQ: '8 + 6과 합이 같은 덧셈식에는 어떤 것이 있을까요?',
          exampleSteps: ['8 + 6 = 14예요.', '앞 수를 1 줄이고 뒤 수를 1 늘리면 7 + 7 = 14, 6 + 8 = 14, 5 + 9 = 14가 돼요.'],
          exampleA: '7 + 7, 6 + 8, 5 + 9'
        }
      },
      {
        id: '1-2-u4-l4',
        order: 4,
        title: '뺄셈을 알아볼까요',
        pages: '교 94~95 · 익 58~59',
        summary: '덜어 내기와 비교 상황에서 받아내림이 있는 (십몇)−(몇)의 뜻을 알아봐요.',
        concept: {
          bullets: [
            '남은 개수를 구하거나 두 양 중 어느 것이 몇 개 더 많은지 비교할 때 <b>(십몇) − (몇)</b> 식을 세워요.',
            '예: 병 14개 중 6개를 버리면 <b>14 − 6 = 8개</b>가 남아요.'
          ],
          exampleQ: '선인장 11개, 꽃 8개 중 어느 것이 몇 개 더 많을까요?',
          exampleSteps: ['차이를 구하는 식 11 − 8을 세워요.', '11 − 8 = 3이므로 선인장이 3개 더 많아요.'],
          exampleA: '선인장, 3개'
        }
      },
      {
        id: '1-2-u4-l5',
        order: 5,
        title: '뺄셈을 해 볼까요',
        pages: '교 96~99 · 익 60~63',
        summary: '낱개 먼저 빼기와 10에서 먼저 빼기의 두 가지 방법으로 (십몇)−(몇)을 계산해요.',
        concept: {
          bullets: [
            '<b>낱개 먼저 빼기</b>: 12 − 6에서 6을 2와 4로 갈라 12 − 2 = 10, 10 − 4 = <b>6</b>이에요.',
            '<b>10에서 먼저 빼기</b>: 12 − 6에서 12를 10과 2로 갈라 10 − 6 = 4, 4 + 2 = <b>6</b>이에요.'
          ],
          exampleQ: '18 − 9를 낱개 8을 먼저 빼는 방법으로 계산하면 얼마일까요?',
          exampleSteps: ['9를 8과 1로 갈라 18 − 8 = 10을 만들어요.', '10 − 1 = 9예요.'],
          exampleA: '9'
        }
      },
      {
        id: '1-2-u4-l6',
        order: 6,
        title: '여러 가지 뺄셈을 해 볼까요',
        pages: '교 100~101 · 익 64~65',
        summary: '뺄셈의 규칙을 찾고, 차가 9인 식과 차가 같은 여러 뺄셈식을 익혀요.',
        concept: {
          bullets: [
            '<b>규칙 찾기</b>: 14 − 6 = 8, 13 − 6 = 7, 12 − 6 = 6처럼 앞 수가 1 작아지면 차도 1 작아져요.',
            '<b>차가 같은 식</b>: 13 − 7 = 6, 14 − 8 = 6, 15 − 9 = 6처럼 두 수가 똑같이 1씩 커지면 차는 변하지 않아요.'
          ],
          exampleQ: '14 − 6 = 8을 보고 14 − 8의 값을 규칙으로 구하면 얼마일까요?',
          exampleSteps: ['빼는 수가 6에서 8로 2 커졌어요.', '차는 8에서 2 작아진 6이에요.'],
          exampleA: '6'
        }
      },
      {
        id: '1-2-u4-l7',
        order: 7,
        title: '덧셈과 뺄셈 문제를 해결해 볼까요',
        pages: '교 102~103 · 익 66',
        summary: '표와 생활 속 이야기를 받아올림 덧셈과 받아내림 뺄셈으로 해결해요.',
        concept: {
          bullets: [
            '나와 짝이 실천한 횟수의 합을 구해 가장 많이 실천한 활동을 찾을 수 있어요.',
            '모으거나 늘어나는 이야기는 <b>덧셈</b>, 덜어 내거나 차이를 구하는 이야기는 <b>뺄셈</b>으로 식을 세워요.'
          ],
          exampleQ: '사탕 13개 중에서 5개를 먹었다면 몇 개가 남을까요?',
          exampleSteps: ['남은 개수를 구하므로 13 − 5 식을 세워요.', '10 − 5 = 5, 5 + 3 = 8개예요.'],
          exampleA: '8개'
        }
      }
    ]
  });

  const NAMES = ['지아', '수찬', '재이', '세미', '연우', '슬기', '민준', '서연', '하윤', '시율'];
  const OBJ_POOL = [
    { kind: 'apple', name: '사과', unit: '개' },
    { kind: 'strawberry', name: '딸기', unit: '개' },
    { kind: 'cookie', name: '과자', unit: '개' },
    { kind: 'candy', name: '사탕', unit: '개' },
    { kind: 'ball', name: '구슬', unit: '개' },
    { kind: 'star', name: '별 스티커', unit: '개' },
    { kind: 'pencil', name: '연필', unit: '자루' },
    { kind: 'flower', name: '꽃', unit: '송이' }
  ];

  function uniqueChoices(rng, correct, candidates) {
    const set = [String(correct)];
    (candidates || []).forEach(function (c) {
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
    /* ======================== 1차시: 덧셈을 알아볼까요 ======================== */
    {
      id: 'u12_4_lv1_tenframe_add',
      lessonIds: ['1-2-u4-l1'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const pair = pickCarryPair(rng, 6, 9);
        const a = pair[0], b = pair[1], need = 10 - a, rest = b - need, ans = a + b;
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
        const a = pair[0], b = pair[1], need = 10 - a, rest = b - need, ans = a + b;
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
      id: 'u12_4_lv1_pic_collect',
      lessonIds: ['1-2-u4-l1'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const names = pickTwoNames(rng);
        const obj = rng.pick(OBJ_POOL);
        const pair = pickCarryPair(rng, 6, 9);
        const a = pair[0], b = pair[1], ans = a + b;
        return {
          fp: 'u12_4_pc_' + a + '_' + b + '_' + obj.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l1',
          sourceTag: '교과서 개념',
          prompt: ko.w(names[0], '은/는') + ' ' + obj.name + ' <b>' + a + obj.unit + '</b>, ' + ko.w(names[1], '은/는') + ' <b>' + b + obj.unit + '</b>를 모았습니다. 두 사람이 모은 ' + obj.name + '는 모두 몇 ' + obj.unit + '인가요?',
          speechText: names[0] + '는 ' + a + obj.unit + ', ' + names[1] + '는 ' + b + obj.unit + '를 모았습니다. 모두 몇 ' + obj.unit + '인가요?',
          visual: { type: 'count-objects', rows: [{ kind: obj.kind, count: a }, { kind: obj.kind, count: b }], perRow: 5, size: 'sm' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + obj.unit,
          answerUnit: obj.unit,
          hints: [
            '덧셈식 ' + a + ' + ' + b + '를 세워 보세요.',
            a + '에 ' + (10 - a) + '를 더해 10을 먼저 만들어요.',
            a + ' + ' + b + ' = ' + ans + obj.unit + '예요!'
          ],
          explanation: a + ' + ' + b + ' = ' + ans + '이므로 모두 ' + ans + obj.unit + '입니다.',
          parentTip: '익힘책 50~51쪽 빈 병·깡통 모으기 문제 유형입니다.'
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
        const a = pair[0], b = pair[1], sum = a + b, need = 10 - a, rest = sum - 10;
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
          parentTip: '익힘책 51쪽 5번(9+□=11, 7+□=11) 추론 유형입니다.'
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
        const a = pair[0], b = pair[1], total = a + b;
        const extra = rng.int(1, 3);
        const ans = total - extra;
        return {
          fp: 'u12_4_st1b_' + a + '_' + b + '_' + extra + '_' + obj.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l1',
          sourceTag: '응용',
          prompt: '바구니에 ' + obj.name + '가 <b>' + a + obj.unit + '</b> 들어 있어요. ' + ko.w(names[0], '이가/가') + ' ' + obj.name + '를 <b>' + b + obj.unit + '</b> 더 넣은 뒤 ' + extra + obj.unit + '를 꺼냈다면, 바구니에 있는 ' + obj.name + '는 몇 ' + obj.unit + '일까요?',
          speechText: '바구니에 ' + obj.name + '가 ' + a + obj.unit + ' 들어 있어요. ' + b + obj.unit + '를 더 넣고 ' + extra + obj.unit + '를 꺼냈다면 몇 ' + obj.unit + '가 남을까요?',
          visual: { type: 'count-objects', kind: obj.kind, count: a, perRow: 5, size: 'sm' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + obj.unit,
          answerUnit: obj.unit,
          hints: [
            '먼저 ' + a + ' + ' + b + '를 계산해 보세요: ' + total,
            '이제 ' + extra + obj.unit + '를 꺼냈으므로 ' + total + ' − ' + extra + '를 계산해요.',
            total + ' − ' + extra + ' = ' + ans + obj.unit + '이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + total + '이고, ' + extra + obj.unit + '를 꺼냈으므로 ' + total + ' − ' + extra + ' = ' + ans + obj.unit + '입니다.',
          parentTip: '덧셈으로 전체를 구한 뒤 꺼낸 수를 빼는 2단계 계산입니다.'
        };
      }
    },

    /* ======================== 2차시: 덧셈을 해 볼까요 (2가지 방법) ======================== */
    {
      id: 'u12_4_lv1_add_horiz2',
      lessonIds: ['1-2-u4-l2'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.3,
      generate: function (rng, ctx) {
        const pair = pickCarryPair(rng, 2, 8);
        const a = pair[0], b = pair[1];
        const big = Math.max(a, b), small = Math.min(a, b);
        const need = 10 - big, rest = small - need, ans = a + b;
        return {
          fp: 'u12_4_ah2_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l2',
          sourceTag: '교과서 개념',
          prompt: '10을 만들어 덧셈을 해 보세요.',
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
          parentTip: '익힘책 52쪽(5+8 두 가지 방법)처럼 앞 수와 뒤 수 중 편한 쪽으로 10을 만들어 보게 하세요.'
        };
      }
    },
    {
      id: 'u12_4_lv2_split_make10',
      lessonIds: ['1-2-u4-l2'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const pair = pickCarryPair(rng, 5, 9);
        const a = pair[0], b = pair[1], need = 10 - a, rest = b - need, ans = a + b;
        const correct = need + '과 ' + rest;
        const cands = [
          (need + 1) + '과 ' + (rest - 1),
          (need > 1 ? (need - 1) + '과 ' + (rest + 1) : (need + 2) + '과 ' + Math.max(1, rest - 2)),
          rest + '과 ' + (need === rest ? need + 1 : need),
          '1과 ' + (b - 1)
        ].filter(function (s) { return s !== correct && s.indexOf('0과') === -1 && s.indexOf('과 0') === -1; });
        return {
          fp: 'u12_4_sp10_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l2',
          sourceTag: '수학익힘 유형',
          prompt: '앞의 수 <b>' + a + '</b>로 10을 만들어 계산하려고 합니다. <b>㉠</b>과 <b>㉡</b>에 알맞은 수를 차례대로 고르세요.',
          speechText: a + ' 더하기 ' + b + '에서 앞 수로 10을 만들 때 기역과 니은에 알맞은 수를 골라 보세요.',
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
          explanation: a + '에 ' + need + '를 더하면 10이 되고 남은 ' + rest + '을 더하면 ' + ans + '입니다.',
          parentTip: '익힘책 52~53쪽 두 가지 가르기 방법 중 앞 수에 10을 맞추는 과정입니다.'
        };
      }
    },
    {
      id: 'u12_4_lv2_split_back10',
      lessonIds: ['1-2-u4-l2'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const b = rng.int(6, 9);
        const need = 10 - b;
        const a = rng.int(need + 1, 8);
        const rest = a - need;
        const ans = a + b;
        const correct = rest + '과 ' + need;
        const cands = [
          need + '과 ' + (rest === need ? rest + 1 : rest),
          (rest + 1) + '과 ' + Math.max(1, need - 1),
          Math.max(1, rest - 1) + '과 ' + (need + 1),
          '1과 ' + (a - 1)
        ].filter(function (s) { return s !== correct && s.indexOf('0과') === -1 && s.indexOf('과 0') === -1; });
        return {
          fp: 'u12_4_sb10_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l2',
          sourceTag: '수학익힘 유형',
          prompt: '뒤의 수 <b>' + b + '</b>로 10을 만들어 계산하려고 합니다. <b>㉠</b>과 <b>㉡</b>에 알맞은 수를 차례대로 고르세요.',
          speechText: a + ' 더하기 ' + b + '에서 뒤의 수 ' + b + '로 10을 만들 때 기역과 니은에 알맞은 수를 골라 보세요.',
          visual: {
            type: 'formula-card',
            html: '<b>' + a + ' + ' + b + '</b> = <span class="inline-blank">㉠</span> + <span class="inline-blank">㉡</span> + ' + b + ' = <span class="inline-blank">㉠</span> + 10 = <b>' + ans + '</b>'
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, correct, cands),
          answer: correct,
          answerDisplay: correct,
          hints: [
            '뒤의 수 ' + b + '와 더해 10이 되는 수 ㉡을 먼저 찾아요.',
            need + ' + ' + b + ' = 10이므로 ㉡ = ' + need + '이에요.',
            a + '를 ' + rest + '과 ' + need + '으로 가르면 정답은 ' + correct + '이에요!'
          ],
          explanation: need + ' + ' + b + ' = 10이므로 앞의 수 ' + a + '를 ' + rest + '과 ' + need + '으로 가릅니다.',
          parentTip: '익힘책 52쪽(8과 2를 더해 10 만들기)처럼 뒤 수로 10을 만드는 두 번째 방법입니다.'
        };
      }
    },
    {
      id: 'u12_4_lv2_craft_target',
      lessonIds: ['1-2-u4-l2'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        // 익힘책 55쪽 8번(휴지심 14개로 만든 두 작품 찾기)
        const sets = [
          { items: [{ n: '기차', v: 6 }, { n: '성', v: 5 }, { n: '나무', v: 8 }], target: 14, ok: '기차와 나무', wrongs: ['기차와 성', '성과 나무', '기차 2개'] },
          { items: [{ n: '로봇', v: 7 }, { n: '집', v: 6 }, { n: '배', v: 9 }], target: 16, ok: '로봇과 배', wrongs: ['로봇과 집', '집과 배', '집 2개'] },
          { items: [{ n: '자동차', v: 5 }, { n: '비행기', v: 8 }, { n: '성', v: 7 }], target: 15, ok: '비행기와 성', wrongs: ['자동차와 성', '자동차와 비행기', '자동차 2개'] },
          { items: [{ n: '기차', v: 4 }, { n: '로봇', v: 9 }, { n: '나무', v: 8 }], target: 17, ok: '로봇과 나무', wrongs: ['기차와 로봇', '기차와 나무', '기차 2개'] }
        ];
        const sc = rng.pick(sets);
        const name = rng.pick(NAMES);
        const html = sc.items.map(function (it) { return it.n + ': <b>' + it.v + '개</b>'; }).join(' &nbsp;|&nbsp; ');
        return {
          fp: 'u12_4_ct_' + sc.target + '_' + sc.ok,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l2',
          sourceTag: '수학익힘 유형',
          prompt: ko.w(name, '이가/가') + ' 블록 <b>' + sc.target + '개</b>를 모두 사용하여 서로 다른 작품 2개를 만들었습니다. 만든 두 작품은 무엇인가요?',
          speechText: '블록 ' + sc.target + '개를 모두 사용하여 만들 수 있는 두 작품은 무엇인가요?',
          visual: { type: 'formula-card', html: html },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ok, sc.wrongs),
          answer: sc.ok,
          answerDisplay: sc.ok,
          hints: [
            '두 작품에 필요한 블록 수를 더해 ' + sc.target + '개가 되는 짝을 찾아요.',
            '보기 두 개씩 더해 보며 합이 ' + sc.target + '인 것을 확인해 보세요.',
            '정답은 ' + sc.ok + '예요!'
          ],
          explanation: '두 작품의 블록 수 합이 ' + sc.target + '개가 되는 짝은 ' + sc.ok + '입니다.',
          parentTip: '익힘책 55쪽 8번(휴지심 14개로 기차와 나무 만들기) 문제 해결 유형입니다.'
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
          parentTip: '보기를 모두 계산한 뒤 식 옆에 합을 적어 비교하게 하세요.'
        };
      }
    },
    {
      id: 'u12_4_lv4_add_card_max',
      lessonIds: ['1-2-u4-l2'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const askMax = rng.bool();
        const cPool = askMax ? rng.sample([3, 4, 5, 6, 7, 8, 9], 4) : rng.sample([5, 6, 7, 8, 9], 4);
        const cs = cPool.slice().sort(function (x, y) { return x - y; });
        const p1 = askMax ? cs[3] : cs[0];
        const p2 = askMax ? cs[2] : cs[1];
        const ans = p1 + p2;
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
          parentTip: '가장 큰(작은) 두 카드를 먼저 고르는 전략을 함께 이야기해 보세요.'
        };
      }
    },

    /* ======================== 3차시: 여러 가지 덧셈을 해 볼까요 ======================== */
    {
      id: 'u12_4_lv1_commute_add',
      lessonIds: ['1-2-u4-l3'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a = rng.int(6, 9);
        const b = rng.int(11 - a, a - 1);
        const sum = a + b;
        return {
          fp: 'u12_4_cm_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l3',
          sourceTag: '교과서 개념',
          prompt: '위의 덧셈식을 보고 <b>□</b> 안에 알맞은 수를 써넣으세요.',
          speechText: a + ' 더하기 ' + b + '는 ' + sum + '일 때, ' + b + ' 더하기 네모는 ' + sum + '입니다. 네모는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' = ' + sum + '</b><br/><b>' + b + ' + <span class="inline-blank"></span> = ' + sum + '</b>' },
          inputType: 'keypad',
          answer: String(a),
          answerDisplay: String(a),
          hints: [
            '덧셈에서는 두 수의 순서를 바꾸어 더해도 합이 같아요!',
            a + ' + ' + b + '와 ' + b + ' + ' + a + '의 합은 모두 ' + sum + '이에요.',
            '따라서 □ = ' + a + '이에요!'
          ],
          explanation: '두 수의 순서를 바꾸어 더해도 합은 같으므로 ' + b + ' + ' + a + ' = ' + sum + '입니다.',
          parentTip: '익힘책 56쪽 1번(8+4=12, 4+□=12) 덧셈의 교환법칙 개념 문제입니다.'
        };
      }
    },
    {
      id: 'u12_4_lv1_pattern_add_seq',
      lessonIds: ['1-2-u4-l3'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const base = rng.int(5, 7);
        const startB = 11 - base;
        const b1 = startB, b2 = startB + 1, b3 = startB + 2, b4 = Math.min(9, startB + 3);
        const ans = base + b4;
        return {
          fp: 'u12_4_pas_' + base + '_' + b4,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l3',
          sourceTag: '교과서 개념',
          prompt: '덧셈식의 규칙을 찾아 마지막 빈칸에 알맞은 수를 구해 보세요.',
          speechText: base + ' 더하기 ' + b4 + '는 얼마인가요?',
          visual: {
            type: 'formula-card',
            html: base + ' + ' + b1 + ' = ' + (base + b1) + ' &nbsp;|&nbsp; ' + base + ' + ' + b2 + ' = ' + (base + b2) + ' &nbsp;|&nbsp; ' + base + ' + ' + b3 + ' = ' + (base + b3) + '<br/><b>' + base + ' + ' + b4 + ' =</b> <span class="inline-blank"></span>'
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '뒤에 더하는 수가 1씩 커지고 있어요.',
            '합도 1씩 커지므로 ' + (base + b3) + '보다 1 큰 수예요!',
            base + ' + ' + b4 + ' = ' + ans + '이에요!'
          ],
          explanation: '더하는 수가 1씩 커지면 합도 1씩 커지므로 ' + base + ' + ' + b4 + ' = ' + ans + '입니다.',
          parentTip: '익힘책 56쪽 2번(5+6=11, 5+7=12, 5+8=13, 5+9=14) 규칙 덧셈 유형입니다.'
        };
      }
    },
    {
      id: 'u12_4_lv2_same_sum_add',
      lessonIds: ['1-2-u4-l3'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const a = rng.int(5, 9);
        const b = rng.int(Math.max(4, 11 - a), 9);
        const target = a + b;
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
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l3',
          sourceTag: '수학익힘 유형',
          prompt: '<b>' + a + ' + ' + b + '</b>와 합이 같은 덧셈식을 고르세요.',
          speechText: a + ' 더하기 ' + b + '와 합이 같은 덧셈식을 골라 보세요.',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' = ?</b>' },
          inputType: 'choice',
          choices: uniqueChoices(rng, correct, wrongs),
          answer: correct,
          answerDisplay: correct,
          hints: [
            '먼저 ' + a + ' + ' + b + '의 값을 구해 보세요: ' + target,
            '앞 수를 1 줄이고 뒤 수를 1 늘려도 합은 ' + target + '으로 같아요.',
            '합이 ' + target + '이 되는 식은 ' + correct + '이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + target + '이고, ' + correct + ' = ' + target + '이므로 합이 같습니다.',
          parentTip: '익힘책 57쪽 4번(보기와 합이 같은 식 찾기) 핵심 유형입니다.'
        };
      }
    },
    {
      id: 'u12_4_lv2_near_double',
      lessonIds: ['1-2-u4-l3'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const n = rng.int(6, 8);
        const dbl = n + n;
        const ans = dbl + 1;
        return {
          fp: 'u12_4_nd_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l3',
          sourceTag: '수학익힘 유형',
          prompt: '같은 수의 덧셈을 이용하여 <b>□</b> 안에 알맞은 수를 구해 보세요.',
          speechText: n + ' 더하기 ' + n + '은 ' + dbl + '일 때 ' + n + ' 더하기 ' + (n + 1) + '은 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + n + ' + ' + n + ' = ' + dbl + '</b><br/><b>' + n + ' + ' + (n + 1) + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '아래 식은 위 식보다 더하는 수가 1만큼 더 커요.',
            '따라서 합도 ' + dbl + '보다 1만큼 더 커져요.',
            dbl + ' + 1 = ' + ans + '이에요!'
          ],
          explanation: n + ' + ' + n + ' = ' + dbl + '이므로 1만큼 더 큰 ' + n + ' + ' + (n + 1) + ' = ' + ans + '입니다.',
          parentTip: '익힘책 56쪽 2번(8+8=16 → 8+9=17, 6+6=12 → 7+6=13) 이웃한 합 전략입니다.'
        };
      }
    },
    {
      id: 'u12_4_lv3_add_compare',
      lessonIds: ['1-2-u4-l3'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const p1 = pickCarryPair(rng, 4, 9);
        let p2 = pickCarryPair(rng, 4, 9);
        while (p1[0] + p1[1] === p2[0] + p2[1]) p2 = pickCarryPair(rng, 4, 9);
        const s1 = p1[0] + p1[1], s2 = p2[0] + p2[1];
        const ans = s1 > s2 ? '>' : '<';
        return {
          fp: 'u12_4_acmp_' + p1.join('_') + '_' + p2.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l3',
          sourceTag: '응용',
          prompt: '두 덧셈식의 크기를 비교하여 ○ 안에 알맞은 기호(&gt;, &lt;)를 고르세요.',
          speechText: p1[0] + ' 더하기 ' + p1[1] + '와 ' + p2[0] + ' 더하기 ' + p2[1] + ' 중 어느 쪽이 더 큰가요?',
          visual: { type: 'compare-box', left: p1[0] + ' + ' + p1[1], right: p2[0] + ' + ' + p2[1] },
          inputType: 'compare',
          choices: ['>', '<'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '왼쪽 ' + p1[0] + ' + ' + p1[1] + ' = ' + s1 + ', 오른쪽 ' + p2[0] + ' + ' + p2[1] + ' = ' + s2 + '이에요.',
            s1 + ' ' + ans + ' ' + s2 + '이에요!'
          ],
          explanation: s1 + ' ' + ans + ' ' + s2 + '입니다.',
          parentTip: '두 식을 계산해 위에 작게 적어 둔 뒤 비교하면 실수가 줄어듭니다.'
        };
      }
    },
    {
      id: 'u12_4_lv4_same_sum_count',
      lessonIds: ['1-2-u4-l3'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        // 익힘책 57쪽 4번 확장: 9+6(=15)와 합이 같은 식 개수 세기
        const sets = [
          { ref: '9 + 6', sum: 15, pool: ['8 + 7', '7 + 8', '6 + 9', '7 + 7', '6 + 8'], ans: 3 },
          { ref: '8 + 6', sum: 14, pool: ['7 + 7', '6 + 8', '5 + 9', '8 + 7', '6 + 7'], ans: 3 },
          { ref: '7 + 6', sum: 13, pool: ['6 + 7', '5 + 8', '4 + 9', '7 + 7', '6 + 8'], ans: 3 },
          { ref: '9 + 7', sum: 16, pool: ['8 + 8', '7 + 9', '8 + 7', '9 + 6', '7 + 7'], ans: 2 }
        ];
        const sc = rng.pick(sets);
        const shown = rng.shuffle(sc.pool.slice());
        return {
          fp: 'u12_4_ssc_' + sc.sum,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l3',
          sourceTag: '★심화',
          prompt: '보기 중에서 <b>' + sc.ref + '</b>와 합이 같은 덧셈식은 모두 몇 개인가요?',
          speechText: '보기 중에서 ' + sc.ref + '와 합이 같은 덧셈식은 모두 몇 개인가요?',
          visual: { type: 'formula-card', html: shown.join(' &nbsp;|&nbsp; ') },
          inputType: 'keypad',
          answer: String(sc.ans),
          answerDisplay: sc.ans + '개',
          answerUnit: '개',
          hints: [
            '먼저 ' + sc.ref + ' = ' + sc.sum + '을 구해요.',
            '보기 5개 식의 합을 각각 구해 ' + sc.sum + '이 되는 것만 세어 보세요.',
            '모두 ' + sc.ans + '개예요!'
          ],
          explanation: '합이 ' + sc.sum + '이 되는 식은 모두 ' + sc.ans + '개입니다.',
          parentTip: '익힘책 57쪽 4번(9+6, 8+6, 7+6과 합이 같은 식 모두 찾기)을 심화한 문항입니다.'
        };
      }
    },

    /* ======================== 4차시: 뺄셈을 알아볼까요 ======================== */
    {
      id: 'u12_4_lv1_sub_tenframe',
      lessonIds: ['1-2-u4-l4'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const pair = pickBorrowPair(rng);
        const a = pair[0], b = pair[1], ones = a - 10, leftFrom10 = 10 - b, ans = a - b;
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
      id: 'u12_4_lv1_sub_compare_pic',
      lessonIds: ['1-2-u4-l4'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const pair = pickBorrowPair(rng);
        const a = pair[0], b = pair[1], ans = a - b;
        const kinds = rng.sample([
          { k: 'apple', n: '사과' }, { k: 'strawberry', n: '딸기' },
          { k: 'flower', n: '꽃' }, { k: 'cookie', n: '과자' }
        ], 2);
        return {
          fp: 'u12_4_scp_' + a + '_' + b + '_' + kinds[0].k,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l4',
          sourceTag: '교과서 개념',
          prompt: kinds[0].n + ' <b>' + a + '개</b>는 ' + kinds[1].n + ' <b>' + b + '개</b>보다 몇 개 더 많을까요?',
          speechText: kinds[0].n + ' ' + a + '개는 ' + kinds[1].n + ' ' + b + '개보다 몇 개 더 많을까요?',
          visual: {
            type: 'count-objects',
            rows: [{ kind: kinds[0].k, count: a }, { kind: kinds[1].k, count: b }],
            perRow: 10,
            size: 'sm'
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            '몇 개 더 많은지 구할 때는 뺄셈식 ' + a + ' − ' + b + '를 세워요.',
            '10 − ' + b + ' = ' + (10 - b) + '에 남은 ' + (a - 10) + '을 더해요.',
            a + ' − ' + b + ' = ' + ans + '개 더 많아요!'
          ],
          explanation: a + ' − ' + b + ' = ' + ans + '이므로 ' + ans + '개 더 많습니다.',
          parentTip: '익힘책 58~59쪽 선인장·꽃, 흰 우유·초코우유 비교 문제 유형입니다.'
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
        const a = pair[0], b = pair[1], ans = a - b;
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
      id: 'u12_4_lv2_sub_missing_b',
      lessonIds: ['1-2-u4-l4'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        // 익힘책 59쪽 5번: 구슬 15개 중 □개를 주었더니 7개가 남았어 (15 − □ = 7)
        const pair = pickBorrowPair(rng);
        const a = pair[0], b = pair[1], rem = a - b;
        return {
          fp: 'u12_4_smb_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l4',
          sourceTag: '수학익힘 유형',
          prompt: '구슬이 <b>' + a + '개</b> 있었는데 친구에게 몇 개를 주었더니 <b>' + rem + '개</b>가 남았습니다. 친구에게 준 구슬은 몇 개인가요?',
          speechText: '구슬 ' + a + '개 중 몇 개를 주었더니 ' + rem + '개가 남았습니다. 몇 개를 주었나요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' − <span class="inline-blank"></span> = ' + rem + '</b>' },
          inputType: 'keypad',
          answer: String(b),
          answerDisplay: b + '개',
          answerUnit: '개',
          hints: [
            '전체 ' + a + '개에서 남은 ' + rem + '개를 빼면 친구에게 준 개수가 나와요.',
            a + ' − ' + rem + '을 계산해 보세요.',
            '친구에게 준 구슬은 ' + b + '개예요!'
          ],
          explanation: a + ' − ' + b + ' = ' + rem + '이므로 친구에게 준 구슬은 ' + b + '개입니다.',
          parentTip: '익힘책 59쪽 5번(15 − □ = 7) 문제 해결 유형입니다.'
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
        const k = rng.int(1, Math.min(3, 18 - a));
        const ans = (a + k) - b;
        return {
          fp: 'u12_4_sds_' + a + '_' + b + '_' + k + '_' + obj.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l4',
          sourceTag: '응용',
          prompt: ko.w(names[0], '은/는') + ' ' + obj.name + '를 <b>' + a + obj.unit + '</b>, ' + ko.w(names[1], '은/는') + ' <b>' + b + obj.unit + '</b> 가지고 있어요. ' + ko.w(names[0], '이가/가') + ' ' + obj.name + '를 <b>' + k + obj.unit + ' 더 모았다면</b>, ' + ko.w(names[0], '은/는') + ' ' + names[1] + '보다 몇 ' + obj.unit + ' 더 많이 가지게 될까요?',
          speechText: names[0] + '는 ' + a + obj.unit + ', ' + names[1] + '은 ' + b + obj.unit + ' 가지고 있어요. ' + names[0] + '가 ' + k + obj.unit + '를 더 모았다면 몇 ' + obj.unit + ' 더 많을까요?',
          visual: { type: 'formula-card', html: names[0] + ': <b>' + a + ' + ' + k + '</b> &nbsp;|&nbsp; ' + names[1] + ': <b>' + b + '</b>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + obj.unit,
          answerUnit: obj.unit,
          hints: [
            '먼저 ' + names[0] + '가 더 모은 뒤의 개수를 구해 보세요: ' + a + ' + ' + k + ' = ' + (a + k),
            '이제 ' + (a + k) + ' − ' + b + '를 계산해요.',
            ans + obj.unit + ' 더 많아요!'
          ],
          explanation: names[0] + '의 ' + obj.name + '는 ' + (a + k) + obj.unit + '이므로 ' + (a + k) + ' − ' + b + ' = ' + ans + obj.unit + ' 더 많습니다.',
          parentTip: '조건에 따라 개수가 먼저 변하는지 확인하고 마지막에 차이를 구하게 하세요.'
        };
      }
    },

    /* ======================== 5차시: 뺄셈을 해 볼까요 (2가지 방법) ======================== */
    {
      id: 'u12_4_lv1_sub_horiz1',
      lessonIds: ['1-2-u4-l5'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.3,
      generate: function (rng, ctx) {
        const pair = pickBorrowPair(rng);
        const a = pair[0], b = pair[1], ones = a - 10, left10 = 10 - b, ans = a - b;
        return {
          fp: 'u12_4_sh1_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l5',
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
          parentTip: '익힘책 61쪽(10개씩 묶음에서 빼기) 핵심 방법입니다.'
        };
      }
    },
    {
      id: 'u12_4_lv1_sub_horiz2',
      lessonIds: ['1-2-u4-l5'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.3,
      generate: function (rng, ctx) {
        const pair = pickBorrowPair(rng);
        const a = pair[0], b = pair[1], ones = a - 10, rest = b - ones, ans = 10 - rest;
        return {
          fp: 'u12_4_sh2_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l5',
          sourceTag: '교과서 개념',
          prompt: '낱개를 먼저 빼서 10을 만든 뒤 뺄셈을 해 보세요.',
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
          parentTip: '익힘책 61쪽(낱개 먼저 빼서 10 만들기) 두 번째 방법입니다.'
        };
      }
    },
    {
      id: 'u12_4_lv2_sub_split10',
      lessonIds: ['1-2-u4-l5'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const pair = pickBorrowPair(rng);
        const a = pair[0], b = pair[1], ones = a - 10, left10 = 10 - b, ans = a - b;
        const correct = left10 + '과 ' + ans;
        const cands = [
          (left10 + 1) + '과 ' + (ans + 1),
          Math.max(1, left10 - 1) + '과 ' + (ans - 1),
          ones + '과 ' + ans,
          left10 + '과 ' + (ans + 1)
        ].filter(function (s) { return s !== correct; });
        return {
          fp: 'u12_4_ss10_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l5',
          sourceTag: '수학익힘 유형',
          prompt: '10에서 먼저 빼는 방법으로 계산하려고 합니다. <b>㉠</b>과 <b>㉡</b>에 알맞은 수를 차례대로 고르세요.',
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
            '먼저 10 − ' + b + ' = ' + left10 + '이므로 ㉠은 ' + left10 + '이에요.',
            left10 + ' + ' + ones + ' = ' + ans + '이므로 정답은 ' + correct + '이에요!'
          ],
          explanation: '10 − ' + b + ' = ' + left10 + '이고, ' + left10 + ' + ' + ones + ' = ' + ans + '입니다.',
          parentTip: '식을 두 단계로 나누어 적으며 받아내림 원리를 익히게 해 주세요.'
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
        while (p1[0] - p1[1] === p2[0] - p2[1]) p2 = pickBorrowPair(rng);
        const d1 = p1[0] - p1[1], d2 = p2[0] - p2[1];
        const ans = d1 > d2 ? '>' : '<';
        return {
          fp: 'u12_4_scmp_' + p1.join('_') + '_' + p2.join('_'),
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
            p1[0] + ' − ' + p1[1] + ' = ' + d1 + ', ' + p2[0] + ' − ' + p2[1] + ' = ' + d2 + '이에요.',
            d1 + ' ' + ans + ' ' + d2 + '이므로 정답은 ' + ans + '이에요!'
          ],
          explanation: d1 + ' ' + ans + ' ' + d2 + '입니다.',
          parentTip: '두 뺄셈식의 답을 각각 구해 적은 뒤 크기를 비교해 보세요.'
        };
      }
    },
    {
      id: 'u12_4_lv3_sub_card_pair',
      lessonIds: ['1-2-u4-l5'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        // 익힘책 63쪽 9번(수 카드를 골라 11 − □ = △ 완성하기)
        const scenarios = [
          { a: 11, cards: [3, 4, 5, 6], ok: '11 − 5 = 6', wrongs: ['11 − 3 = 6', '11 − 4 = 5', '11 − 6 = 4'] },
          { a: 13, cards: [4, 5, 6, 9], ok: '13 − 9 = 4', wrongs: ['13 − 5 = 6', '13 − 6 = 5', '13 − 9 = 5'] },
          { a: 14, cards: [5, 6, 8, 9], ok: '14 − 8 = 6', wrongs: ['14 − 5 = 8', '14 − 9 = 6', '14 − 6 = 9'] },
          { a: 15, cards: [6, 7, 8, 9], ok: '15 − 8 = 7', wrongs: ['15 − 6 = 8', '15 − 9 = 7', '15 − 7 = 9'] }
        ];
        const sc = rng.pick(scenarios);
        return {
          fp: 'u12_4_scp9_' + sc.a,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l5',
          sourceTag: '응용',
          prompt: '수 카드 2장을 골라 <b>' + sc.a + ' − □ = △</b>를 바르게 완성한 식을 고르세요.',
          speechText: '수 카드 2장을 골라 ' + sc.a + ' 빼기 네모는 세모를 바르게 완성한 식을 고르세요.',
          visual: { type: 'digit-cards', cards: sc.cards },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ok, sc.wrongs),
          answer: sc.ok,
          answerDisplay: sc.ok,
          hints: [
            '□와 △를 더했을 때 ' + sc.a + '이 되는 두 카드를 찾으면 빨라요!',
            '보기 식을 하나씩 직접 빼거나 더해 검산해 보세요.',
            '바른 식은 ' + sc.ok + '이에요!'
          ],
          explanation: '계산이 바른 뺄셈식은 ' + sc.ok + '입니다.',
          parentTip: '익힘책 63쪽 9번(수 카드 골라 뺄셈식 완성하기) 추론 유형입니다.'
        };
      }
    },

    /* ======================== 6차시: 여러 가지 뺄셈을 해 볼까요 ======================== */
    {
      id: 'u12_4_lv1_diff_is_9',
      lessonIds: ['1-2-u4-l6'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        // 익힘책 64쪽 2번: 차가 9가 되도록 □ 채우기 (11-2, 12-3, ..., 18-9)
        const a = rng.int(11, 18);
        const b = a - 9;
        return {
          fp: 'u12_4_d9_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l6',
          sourceTag: '교과서 개념',
          prompt: '차가 <b>9</b>가 되도록 <b>□</b> 안에 알맞은 수를 써넣으세요.',
          speechText: a + ' 빼기 네모는 9일 때 네모 안에 알맞은 수는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' − <span class="inline-blank"></span> = 9</b>' },
          inputType: 'keypad',
          answer: String(b),
          answerDisplay: String(b),
          hints: [
            '11 − 2 = 9, 12 − 3 = 9, 13 − 4 = 9… 규칙을 떠올려 보세요!',
            a + '의 일의 자리(' + (a - 10) + ')보다 1 큰 수를 빼면 언제나 9가 돼요.',
            a + ' − ' + b + ' = 9이므로 □ = ' + b + '이에요!'
          ],
          explanation: a + ' − ' + b + ' = 9이므로 □ = ' + b + '입니다.',
          parentTip: '익힘책 64쪽 2번(차가 9가 되는 뺄셈식 꽃잎 채우기) 핵심 유형입니다.'
        };
      }
    },
    {
      id: 'u12_4_lv1_pattern_sub_seq',
      lessonIds: ['1-2-u4-l6'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        // 익힘책 64쪽 1번: 14-6=8, 13-6=7, 12-6=6, 11-6=5 OR 14-6=8, 14-7=7, 14-8=6, 14-9=5
        const varyFirst = rng.bool();
        if (varyFirst) {
          const b = rng.int(6, 8);
          const aStart = Math.min(18, Math.max(14, b + 6));
          const a4 = aStart - 3;
          const ans = a4 - b;
          return {
            fp: 'u12_4_pss_f_' + aStart + '_' + b,
            lessonId: (ctx && ctx.lessonId) || '1-2-u4-l6',
            sourceTag: '교과서 개념',
            prompt: '뺄셈식의 규칙을 찾아 마지막 빈칸에 알맞은 수를 구해 보세요.',
            speechText: a4 + ' 빼기 ' + b + '는 얼마인가요?',
            visual: {
              type: 'formula-card',
              html: aStart + ' − ' + b + ' = ' + (aStart - b) + ' &nbsp;|&nbsp; ' + (aStart - 1) + ' − ' + b + ' = ' + (aStart - 1 - b) + ' &nbsp;|&nbsp; ' + (aStart - 2) + ' − ' + b + ' = ' + (aStart - 2 - b) + '<br/><b>' + a4 + ' − ' + b + ' =</b> <span class="inline-blank"></span>'
            },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: [
              '앞의 수가 1씩 작아지고 빼는 수는 ' + b + '로 같아요.',
              '따라서 차도 1씩 작아져요!',
              (aStart - 2 - b) + '보다 1 작은 수는 ' + ans + '이에요!'
            ],
            explanation: '앞 수가 1씩 작아지면 차도 1씩 작아지므로 ' + a4 + ' − ' + b + ' = ' + ans + '입니다.',
            parentTip: '익힘책 64쪽 1번(14−6, 13−6, 12−6, 11−6) 규칙 뺄셈 유형입니다.'
          };
        } else {
          const a = rng.int(14, 15);
          const ans = a - 9;
          return {
            fp: 'u12_4_pss_s_' + a,
            lessonId: (ctx && ctx.lessonId) || '1-2-u4-l6',
            sourceTag: '교과서 개념',
            prompt: '뺄셈식의 규칙을 찾아 마지막 빈칸에 알맞은 수를 구해 보세요.',
            speechText: a + ' 빼기 9는 얼마인가요?',
            visual: {
              type: 'formula-card',
              html: a + ' − 6 = ' + (a - 6) + ' &nbsp;|&nbsp; ' + a + ' − 7 = ' + (a - 7) + ' &nbsp;|&nbsp; ' + a + ' − 8 = ' + (a - 8) + '<br/><b>' + a + ' − 9 =</b> <span class="inline-blank"></span>'
            },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: [
              '빼는 수가 6, 7, 8, 9로 1씩 커지고 있어요.',
              '더 많이 빼면 남는 수(차)는 1씩 작아져요!',
              (a - 8) + '보다 1 작은 수는 ' + ans + '이에요!'
            ],
            explanation: '빼는 수가 1씩 커지면 차는 1씩 작아지므로 ' + a + ' − 9 = ' + ans + '입니다.',
            parentTip: '익힘책 64쪽 1번(14−6, 14−7, 14−8, 14−9) 규칙 뺄셈 유형입니다.'
          };
        }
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
        const a = pair[0], b = pair[1], val = a - b;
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
        while (wrongs.length < 3) wrongs.push((a - 1) + ' − ' + Math.max(1, b - wrongs.length));
        return {
          fp: 'u12_4_sve_' + a + '_' + b + '_' + correct,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l6',
          sourceTag: '수학익힘 유형',
          prompt: '<b>' + a + ' − ' + b + '</b>와 계산 결과(차)가 같은 식을 고르세요.',
          speechText: a + ' 빼기 ' + b + '와 차가 같은 식을 골라 보세요.',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' = ?</b>' },
          inputType: 'choice',
          choices: uniqueChoices(rng, correct, wrongs),
          answer: correct,
          answerDisplay: correct,
          hints: [
            '먼저 ' + a + ' − ' + b + ' = ' + val + '을 구해요.',
            '앞 수와 뒤 수가 똑같이 1씩 커지거나 작아지면 차는 같아요!',
            '차가 ' + val + '이 되는 식은 ' + correct + '이에요!'
          ],
          explanation: a + ' − ' + b + ' = ' + val + '이고 ' + correct + ' = ' + val + '이므로 차가 같습니다.',
          parentTip: '익힘책 65쪽 4번(보기와 차가 같은 식 찾기) 핵심 유형입니다.'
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
        const whole = pair[0], b = pair[1], ans = whole - b;
        return {
          fp: 'u12_4_rbs_' + whole + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l6',
          sourceTag: '수학익힘 유형',
          prompt: '<b>□</b> 안에 알맞은 수를 구해 보세요.',
          speechText: '빈칸 빼기 ' + b + '는 ' + ans + '일 때 빈칸에 알맞은 수는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b><span class="inline-blank"></span> − ' + b + ' = ' + ans + '</b>' },
          inputType: 'keypad',
          answer: String(whole),
          answerDisplay: String(whole),
          hints: [
            '□에서 ' + b + '을 빼서 ' + ans + '이 남았어요.',
            '거꾸로 ' + b + ' + ' + ans + '을 더하면 원래 수 □가 나와요.',
            b + ' + ' + ans + ' = ' + whole + '이에요!'
          ],
          explanation: b + ' + ' + ans + ' = ' + whole + '이므로 □ = ' + whole + '입니다.',
          parentTip: '빼기 전 원래 전체 수는 뺀 수와 남은 수를 더해서 구합니다.'
        };
      }
    },
    {
      id: 'u12_4_lv3_same_diff_count',
      lessonIds: ['1-2-u4-l6'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        // 익힘책 65쪽 4번(10-4, 11-4, 12-4와 차가 같은 식 모두 찾기)
        const sets = [
          { ref: '10 − 4', diff: 6, pool: ['13 − 7', '14 − 8', '15 − 9', '13 − 6', '14 − 7'], ans: 3 },
          { ref: '11 − 4', diff: 7, pool: ['13 − 6', '14 − 7', '15 − 8', '13 − 7', '14 − 6'], ans: 3 },
          { ref: '12 − 4', diff: 8, pool: ['13 − 5', '14 − 6', '15 − 7', '14 − 8', '15 − 9'], ans: 3 }
        ];
        const sc = rng.pick(sets);
        const shown = rng.shuffle(sc.pool.slice());
        return {
          fp: 'u12_4_sdc_' + sc.diff,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l6',
          sourceTag: '응용',
          prompt: '보기 중에서 <b>' + sc.ref + '</b>와 차가 같은 뺄셈식은 모두 몇 개인가요?',
          speechText: '보기 중에서 ' + sc.ref + '와 차가 같은 뺄셈식은 모두 몇 개인가요?',
          visual: { type: 'formula-card', html: shown.join(' &nbsp;|&nbsp; ') },
          inputType: 'keypad',
          answer: String(sc.ans),
          answerDisplay: sc.ans + '개',
          answerUnit: '개',
          hints: [
            '먼저 ' + sc.ref + ' = ' + sc.diff + '이에요.',
            '보기 5개 식의 차를 각각 구해 ' + sc.diff + '이 되는 식만 세어 보세요.',
            '모두 ' + sc.ans + '개예요!'
          ],
          explanation: '차가 ' + sc.diff + '이 되는 뺄셈식은 모두 ' + sc.ans + '개입니다.',
          parentTip: '익힘책 65쪽 4번 표에서 대각선 방향으로 차가 같은 식이 모이는 규칙을 확인해 보세요.'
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
        const sum1 = a + star;
        const d = rng.int(11, 10 + star - 1);
        const ans = d - star;
        return {
          fp: 'u12_4_rm2_' + a + '_' + star + '_' + d,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l6',
          sourceTag: '★심화',
          prompt: '두 식을 보고 <b>' + d + ' − ★</b>의 값을 구해 보세요.',
          speechText: a + ' 더하기 별은 ' + sum1 + '일 때, ' + d + ' 빼기 별은 얼마일까요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ★ = ' + sum1 + '</b><br/><b>' + d + ' − ★ =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 첫 번째 식 ' + a + ' + ★ = ' + sum1 + '에서 ★을 구해요.',
            '★ = ' + star + '이에요.',
            d + ' − ' + star + ' = ' + ans + '이에요!'
          ],
          explanation: '★ = ' + star + '이므로 ' + d + ' − ' + star + ' = ' + ans + '입니다.',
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
        const a = pair[0], b = pair[1], ans = a + b;
        return {
          fp: 'u12_4_wab_' + a + '_' + b + '_' + obj.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l7',
          sourceTag: '교과서 개념',
          prompt: ko.w(names[0], '은/는') + ' ' + obj.name + ' <b>' + a + obj.unit + '</b>, ' + ko.w(names[1], '은/는') + ' <b>' + b + obj.unit + '</b>를 가지고 있어요. 두 사람이 가진 ' + obj.name + '는 모두 몇 ' + obj.unit + '일까요?',
          speechText: names[0] + '는 ' + a + obj.unit + ', ' + names[1] + '은 ' + b + obj.unit + '를 가지고 있어요. 모두 몇 ' + obj.unit + '일까요?',
          visual: { type: 'count-objects', rows: [{ kind: obj.kind, count: a }, { kind: obj.kind, count: b }], perRow: 9, size: 'sm' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + obj.unit,
          answerUnit: obj.unit,
          hints: [
            '모두 몇 개인지 물었으므로 덧셈식 ' + a + ' + ' + b + '를 세워요.',
            a + ' + ' + b + ' = ' + ans + obj.unit + '이에요!'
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
        const a = pair[0], b = pair[1], ans = a - b;
        return {
          fp: 'u12_4_wsb_' + a + '_' + b + '_' + obj.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l7',
          sourceTag: '교과서 개념',
          prompt: ko.w(name, '이가/가') + ' ' + obj.name + ' <b>' + a + obj.unit + '</b> 중에서 친구에게 <b>' + b + obj.unit + '</b>를 주었어요. 남은 ' + obj.name + '는 몇 ' + obj.unit + '일까요?',
          speechText: name + '가 ' + obj.name + ' ' + a + obj.unit + ' 중에서 ' + b + obj.unit + '를 주었어요. 남은 것은 몇 ' + obj.unit + '일까요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + obj.unit,
          answerUnit: obj.unit,
          hints: [
            '남은 개수를 구하려면 뺄셈식 ' + a + ' − ' + b + '를 세워요.',
            '10 − ' + b + ' = ' + (10 - b) + ', ' + (10 - b) + ' + ' + (a - 10) + ' = ' + ans + obj.unit + '이에요!'
          ],
          explanation: a + ' − ' + b + ' = ' + ans + '이므로 ' + ans + obj.unit + '가 남습니다.',
          parentTip: '"주었어요, 먹었어요, 팔았어요"처럼 줄어드는 표현은 뺄셈으로 식을 세웁니다.'
        };
      }
    },
    {
      id: 'u12_4_lv2_practice_table',
      lessonIds: ['1-2-u4-l7'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        // 익힘책 66쪽(나와 짝이 실천한 횟수 합 구하고 가장 많이 실천한 활동 찾기)
        const acts = ['인사하기', '정리하기', '책 읽기'];
        const vals = [
          { act: acts[0], me: 5, mate: 7, sum: 12 },
          { act: acts[1], me: 4, mate: 7, sum: 11 },
          { act: acts[2], me: 6, mate: 8, sum: 14 }
        ];
        const shift = rng.int(0, 2);
        const rows = vals.map(function (v, idx) {
          const me = v.me + (idx === 0 ? shift : 0);
          const mate = v.mate + (idx === 2 ? (shift === 2 ? 1 : 0) : 0);
          return { act: v.act, me: me, mate: mate, sum: me + mate };
        });
        const best = rows.slice().sort(function (x, y) { return y.sum - x.sum; })[0];
        return {
          fp: 'u12_4_pt_' + shift + '_' + best.act,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l7',
          sourceTag: '수학익힘 유형',
          prompt: '나와 짝이 실천한 횟수를 나타낸 표입니다. 나와 짝이 <b>합하여 가장 많이 실천한 활동</b>은 무엇인가요?',
          speechText: '표를 보고 나와 짝이 합하여 가장 많이 실천한 활동을 골라 보세요.',
          visual: {
            type: 'info-table',
            headers: ['실천 활동', '나', '짝'],
            rows: rows.map(function (r) { return [r.act, r.me + '번', r.mate + '번']; })
          },
          inputType: 'choice',
          choices: acts.slice(),
          answer: best.act,
          answerDisplay: best.act,
          hints: [
            '각 활동마다 나와 짝의 횟수를 더해 보세요.',
            rows.map(function (r) { return r.act + ' ' + r.sum + '번'; }).join(', ') + '이에요.',
            '가장 많이 실천한 활동은 ' + best.act + '(' + best.sum + '번)이에요!'
          ],
          explanation: rows.map(function (r) { return r.act + '(' + r.me + '+' + r.mate + '=' + r.sum + '번)'; }).join(', ') + '이므로 가장 많이 실천한 활동은 ' + best.act + '입니다.',
          parentTip: '익힘책 66쪽 수학이랑 확인해요(나와 짝 실천 횟수 합 비교) 문제입니다.'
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
          const a = pair[0], b = pair[1], ans = a + b;
          return {
            fp: 'u12_4_wml_a_' + a + '_' + b + '_' + obj.kind,
            lessonId: (ctx && ctx.lessonId) || '1-2-u4-l7',
            sourceTag: '수학익힘 유형',
            prompt: ko.w(names[0], '은/는') + ' ' + obj.name + '를 <b>' + a + obj.unit + '</b> 가지고 있고, ' + ko.w(names[1], '은/는') + ' ' + names[0] + '보다 <b>' + b + obj.unit + ' 더 많이</b> 가지고 있어요. ' + ko.w(names[1], '이가/가') + ' 가진 ' + obj.name + '는 몇 ' + obj.unit + '일까요?',
            speechText: names[0] + '는 ' + a + obj.unit + ', ' + names[1] + '은 ' + names[0] + '보다 ' + b + obj.unit + ' 더 많이 가지고 있어요. ' + names[1] + '가 가진 것은 몇 ' + obj.unit + '일까요?',
            visual: { type: 'formula-card', html: names[0] + ': <b>' + a + obj.unit + '</b> &nbsp;→&nbsp; ' + names[1] + ': <b>' + a + ' + ' + b + '</b>' },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: ans + obj.unit,
            answerUnit: obj.unit,
            hints: [b + obj.unit + ' 더 많으므로 ' + a + ' + ' + b + '를 계산해요.', a + ' + ' + b + ' = ' + ans + obj.unit + '이에요!'],
            explanation: a + ' + ' + b + ' = ' + ans + obj.unit + '입니다.',
            parentTip: '"~보다 몇 개 더 많이"는 덧셈, "~보다 몇 개 더 적게"는 뺄셈으로 연결해 주세요.'
          };
        }
        const pair = pickBorrowPair(rng);
        const a = pair[0], b = pair[1], ans = a - b;
        return {
          fp: 'u12_4_wml_s_' + a + '_' + b + '_' + obj.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l7',
          sourceTag: '수학익힘 유형',
          prompt: ko.w(names[0], '은/는') + ' ' + obj.name + '를 <b>' + a + obj.unit + '</b> 가지고 있고, ' + ko.w(names[1], '은/는') + ' ' + names[0] + '보다 <b>' + b + obj.unit + ' 더 적게</b> 가지고 있어요. ' + ko.w(names[1], '이가/가') + ' 가진 ' + obj.name + '는 몇 ' + obj.unit + '일까요?',
          speechText: names[0] + '는 ' + a + obj.unit + ', ' + names[1] + '은 ' + names[0] + '보다 ' + b + obj.unit + ' 더 적게 가지고 있어요. ' + names[1] + '가 가진 것은 몇 ' + obj.unit + '일까요?',
          visual: { type: 'formula-card', html: names[0] + ': <b>' + a + obj.unit + '</b> &nbsp;→&nbsp; ' + names[1] + ': <b>' + a + ' − ' + b + '</b>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + obj.unit,
          answerUnit: obj.unit,
          hints: [b + obj.unit + ' 더 적으므로 ' + a + ' − ' + b + '를 계산해요.', a + ' − ' + b + ' = ' + ans + obj.unit + '이에요!'],
          explanation: a + ' − ' + b + ' = ' + ans + obj.unit + '입니다.',
          parentTip: '누가 더 많은지 먼저 떠올려 보고 식을 세우면 덧셈·뺄셈을 헷갈리지 않아요.'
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
        const a = pair[0], b = pair[1], mid = a + b;
        const c = rng.int((mid % 10) + 1, 9);
        const ans = mid - c;
        return {
          fp: 'u12_4_w2s_' + a + '_' + b + '_' + c + '_' + obj.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l7',
          sourceTag: '응용',
          prompt: ko.w(names[0], '은/는') + ' ' + obj.name + ' <b>' + a + obj.unit + '</b>를 가지고 있었는데, ' + names[1] + '에게 <b>' + b + obj.unit + '</b>를 더 받았어요. 그중에서 <b>' + c + obj.unit + '</b>를 사용했다면 지금 남은 ' + obj.name + '는 몇 ' + obj.unit + '일까요?',
          speechText: names[0] + '는 ' + a + obj.unit + '에서 ' + b + obj.unit + '를 더 받은 뒤 ' + c + obj.unit + '를 사용했습니다. 남은 것은 몇 ' + obj.unit + '일까요?',
          visual: { type: 'formula-card', html: '① <b>' + a + ' + ' + b + ' = ?</b> &nbsp;➜&nbsp; ② <b>? − ' + c + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + obj.unit,
          answerUnit: obj.unit,
          hints: [
            '먼저 ' + b + obj.unit + '를 더 받은 뒤의 개수를 구해요: ' + a + ' + ' + b + ' = ' + mid,
            '이제 ' + mid + ' − ' + c + '를 계산해요.',
            mid + ' − ' + c + ' = ' + ans + obj.unit + '이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + mid + obj.unit + '이고, ' + mid + ' − ' + c + ' = ' + ans + obj.unit + '가 남습니다.',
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
        const b = rng.int(Math.max(3, 11 - orig), orig - 1);
        const wrong = orig - b;
        const ans = orig + b;
        return {
          fp: 'u12_4_wwc_' + orig + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u4-l7',
          sourceTag: '★심화',
          prompt: ko.w(name, '은/는') + ' 어떤 수에 <b>' + b + '</b>을 더해야 할 것을 잘못하여 <b>빼었더니 ' + wrong + '</b>이 되었습니다. 바르게 계산하면 얼마일까요?',
          speechText: name + '은 어떤 수에 ' + b + '을 더해야 할 것을 잘못하여 빼었더니 ' + wrong + '이 되었습니다. 바르게 계산하면 얼마일까요?',
          visual: { type: 'formula-card', html: '잘못한 식: □ − ' + b + ' = ' + wrong + '<br/>바른 식: □ + ' + b + ' = <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 잘못한 식 □ − ' + b + ' = ' + wrong + '에서 어떤 수(□)를 구해요.',
            wrong + ' + ' + b + ' = ' + orig + '이므로 어떤 수는 ' + orig + '이에요.',
            '바르게 계산하면 ' + orig + ' + ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: '어떤 수는 ' + wrong + ' + ' + b + ' = ' + orig + '이므로 바르게 계산한 값은 ' + orig + ' + ' + b + ' = ' + ans + '입니다.',
          parentTip: '어떤 수(□)를 먼저 구하고, 그 수로 원래 식을 다시 계산하는 2단계 추론입니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('1-2-u4', templates);
})(window);
