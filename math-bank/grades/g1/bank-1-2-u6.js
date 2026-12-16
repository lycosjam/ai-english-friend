/* =========================================================
   grades/g1/bank-1-2-u6.js · 1학년 2학기 6단원 [덧셈과 뺄셈(3)] 문제은행
   - 2022 개정 동아출판 1-2 교과서(126~143쪽) & 수학익힘(81~94쪽) 100% 준수
   - 4개 전 차시 × 4단계(개념·유형·응용·심화) · 25종 파라미터 템플릿
   - 범위: 받아올림·받아내림이 없는 두 자리 수의 덧셈과 뺄셈
          (몇십)±(몇십), (몇십몇)±(몇), (몇십몇)±(몇십몇), 규칙 계산, 합·차 문장제
   - 선행 금지: 받아올림·받아내림이 있는 두 자리 수 계산(2학년 1학기), 세 자리 수(100 이상), ×·÷ 절대 금지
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
    pages: '교과서 126~143쪽 · 익힘 81~94쪽',
    theme: { main: '#8B5CF6', dark: '#6D28D9', soft: '#F5F3FF', border: '#C4B5FD', light: '#EDE9FE' },
    summary: '받아올림과 받아내림이 없는 두 자리 수의 덧셈과 뺄셈을 가로셈·세로셈으로 익혀요.',
    forbidden: '받아올림·받아내림이 있는 두 자리 수 계산(2학년 선행), 100 이상의 합 금지',
    ready: true,
    phase: 1,
    unitConcept: {
      title: '덧셈과 뺄셈(3) 핵심 정리',
      points: [
        '<b>같은 자리끼리 계산해요</b>: 낱개(일의 자리)는 낱개끼리, 10개씩 묶음(십의 자리)은 묶음끼리 더하고 빼요.',
        '<b>세로셈 자리 맞추기</b>: 13 + 6이나 38 − 2처럼 한 자리 수는 반드시 <b>일의 자리 아래</b>에 맞추어 써요.',
        '<b>규칙 있는 계산</b>: 더하는 수가 10씩 커지면 합도 10씩 커지고, 빼는 수가 1씩 커지면 차는 1씩 작아져요.'
      ],
      example: {
        q: '34 + 21과 47 − 15는 각각 얼마일까요?',
        step: '34 + 21: 십의 자리 3+2=5, 일의 자리 4+1=5 → 55 / 47 − 15: 십의 자리 4−1=3, 일의 자리 7−5=2 → 32',
        a: '55와 32'
      }
    },
    lessons: [
      {
        id: '1-2-u6-l1',
        order: 1,
        title: '덧셈을 알아볼까요',
        pages: '교 130~133 · 익 82~85',
        summary: '받아올림이 없는 (몇십)+(몇십), (몇십몇)+(몇), (몇십몇)+(몇십몇) 덧셈을 익혀요.',
        concept: {
          bullets: [
            '<b>20 + 30</b>: 10개씩 묶음 2개와 3개를 더하면 5개이므로 <b>50</b>이에요.',
            '<b>12 + 17</b>: 낱개끼리 2 + 7 = 9, 10개씩 묶음끼리 1 + 1 = 2이므로 <b>29</b>예요.'
          ],
          exampleQ: '15 + 24는 얼마일까요?',
          exampleSteps: ['일의 자리: 5 + 4 = 9', '십의 자리: 1 + 2 = 3이므로 39예요.'],
          exampleA: '39'
        }
      },
      {
        id: '1-2-u6-l2',
        order: 2,
        title: '뺄셈을 알아볼까요',
        pages: '교 134~137 · 익 86~89',
        summary: '받아내림이 없는 (몇십)−(몇십), (몇십몇)−(몇), (몇십몇)−(몇십몇) 뺄셈을 익혀요.',
        concept: {
          bullets: [
            '<b>50 − 30</b>: 10개씩 묶음 5개에서 3개를 빼면 2개이므로 <b>20</b>이에요.',
            '<b>48 − 14</b>: 낱개끼리 8 − 4 = 4, 10개씩 묶음끼리 4 − 1 = 3이므로 <b>34</b>예요.'
          ],
          exampleQ: '58 − 23은 얼마일까요?',
          exampleSteps: ['일의 자리: 8 − 3 = 5', '십의 자리: 5 − 2 = 3이므로 35예요.'],
          exampleA: '35'
        }
      },
      {
        id: '1-2-u6-l3',
        order: 3,
        title: '덧셈과 뺄셈을 해 볼까요',
        pages: '교 138~141 · 익 90~93',
        summary: '규칙을 찾아 덧셈·뺄셈을 하고, 두 수의 합과 차, 크기 문장제를 해결해요.',
        concept: {
          bullets: [
            '<b>규칙 계산</b>: 32+11=43, 32+12=44, 32+13=45처럼 더하는 수가 1 커지면 합도 1 커져요.',
            '‘20보다 13만큼 더 큰 수’는 <b>20 + 13 = 33</b>, ‘27보다 15만큼 더 작은 수’는 <b>27 − 15 = 12</b>예요.'
          ],
          exampleQ: '45와 23의 합과 차는 각각 얼마일까요?',
          exampleSteps: ['합: 45 + 23 = 68', '차: 45 − 23 = 22'],
          exampleA: '합 68, 차 22'
        }
      },
      {
        id: '1-2-u6-l4',
        order: 4,
        title: '덧셈과 뺄셈 문제를 해결해 볼까요',
        pages: '교 142~143 · 익 94',
        summary: '생활 속 이야기를 두 자리 수의 덧셈식과 뺄셈식으로 세워 해결해요.',
        concept: {
          bullets: [
            '모두 몇 개인지, 더 늘어난 수는 얼마인지 물으면 <b>덧셈</b>으로 풀어요.',
            '남은 개수나 몇 개 더 많은지(차이)를 물으면 <b>뺄셈</b>으로 풀어요.'
          ],
          exampleQ: '재이는 화살 26개, 세미는 13개를 넣었습니다. 재이는 세미보다 몇 개 더 넣었을까요?',
          exampleSteps: ['차이를 구하므로 뺄셈식 26 − 13을 세워요.', '26 − 13 = 13개예요.'],
          exampleA: '13개'
        }
      }
    ]
  });

  const NAMES = ['재이', '세미', '수찬', '연우', '슬기', '지아', '민준', '서연', '하윤', '시율'];
  const ITEMS = [
    { name: '구슬', unit: '개', kind: 'ball' },
    { name: '제기', unit: '개', kind: 'star' },
    { name: '팽이', unit: '개', kind: 'cookie' },
    { name: '색종이', unit: '장', kind: 'candy' },
    { name: '도토리', unit: '개', kind: 'carrot' },
    { name: '단풍잎', unit: '장', kind: 'flower' },
    { name: '사과', unit: '개', kind: 'apple' }
  ];

  function uniqueChoices(rng, correct, candidates) {
    const set = [String(correct)];
    (candidates || []).forEach(function (c) {
      const s = String(c);
      if (s && set.indexOf(s) === -1 && set.length < 4) set.push(s);
    });
    let offset = 1;
    while (set.length < 4) {
      const cand = String((Number(correct) || 10) + offset);
      if (set.indexOf(cand) === -1) set.push(cand);
      offset++;
    }
    return rng.shuffle(set);
  }

  function pickNoCarryAdd(rng) {
    const a10 = rng.int(1, 7);
    const b10 = rng.int(1, 9 - a10);
    const a1 = rng.int(1, 8);
    const b1 = rng.int(1, 9 - a1);
    return [a10 * 10 + a1, b10 * 10 + b1];
  }

  function pickNoBorrowSub(rng) {
    const b10 = rng.int(1, 7);
    const a10 = rng.int(b10 + 1, 9);
    const b1 = rng.int(1, 8);
    const a1 = rng.int(b1, 9);
    return [a10 * 10 + a1, b10 * 10 + b1];
  }

  const templates = [
    /* ==================== 1차시: 덧셈을 알아볼까요 (올림 없음) ==================== */
    {
      id: 'u12_6_c22_l1_lv1_tens_add',
      lessonIds: ['1-2-u6-l1'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a10 = rng.int(1, 7);
        const b10 = rng.int(1, 9 - a10);
        const a = a10 * 10, b = b10 * 10, ans = a + b;
        return {
          fp: 'u12_6_c22_l1_ta_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l1',
          sourceTag: '교과서 개념',
          prompt: '10개씩 묶음 그림을 보고 <b>' + a + ' + ' + b + '</b>를 계산해 보세요.',
          speechText: a + ' 더하기 ' + b + '는 얼마인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: '+',
            items: [
              { label: a + ' (' + a10 + '묶음)', visual: { type: 'tens-ones', tens: a10, ones: 0 } },
              { label: b + ' (' + b10 + '묶음)', visual: { type: 'tens-ones', tens: b10, ones: 0 } }
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '10개씩 묶음이 ' + a10 + '개와 ' + b10 + '개예요.',
            a10 + ' + ' + b10 + ' = ' + (a10 + b10) + '묶음이에요.',
            '10개씩 묶음 ' + (a10 + b10) + '개는 ' + ans + '이에요!'
          ],
          explanation: '10개씩 묶음 ' + a10 + '개와 ' + b10 + '개를 더하면 ' + (a10 + b10) + '개이므로 ' + ans + '입니다.',
          parentTip: '익힘책 82쪽 1번처럼 몇십끼리의 덧셈은 십의 자리끼리 더하고 뒤에 0을 붙입니다.'
        };
      }
    },
    {
      id: 'u12_6_c22_l1_lv1_2d1d_add',
      lessonIds: ['1-2-u6-l1'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a10 = rng.int(1, 9);
        const a1 = rng.int(1, 8);
        const b = rng.int(1, 9 - a1);
        const a = a10 * 10 + a1, ans = a + b;
        const useVert = rng.bool();
        return {
          fp: 'u12_6_c22_l1_21a_' + a + '_' + b + '_' + (useVert ? 'v' : 'h'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l1',
          sourceTag: '교과서 개념',
          prompt: (useVert ? '자리를 맞추어 세로셈을' : '가로셈을') + ' 계산해 보세요.',
          speechText: a + ' 더하기 ' + b + '는 얼마인가요?',
          visual: useVert
            ? { type: 'vertical-calc', op: '+', a: a, b: b }
            : { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '10개씩 묶음 ' + a10 + '개는 그대로 두고 낱개끼리 더해요.',
            '일의 자리: ' + a1 + ' + ' + b + ' = ' + (a1 + b),
            a + ' + ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: '일의 자리 ' + a1 + ' + ' + b + ' = ' + (a1 + b) + ', 십의 자리 ' + a10 + '이므로 ' + ans + '입니다.',
          parentTip: '한 자리 수 ' + b + '는 반드시 일의 자리 ' + a1 + '과 더해야 함을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_c22_l1_lv1_2d2d_add_v',
      lessonIds: ['1-2-u6-l1'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const pair = pickNoCarryAdd(rng);
        const a = pair[0], b = pair[1], ans = a + b;
        const a10 = Math.floor(a / 10), a1 = a % 10, b10 = Math.floor(b / 10), b1 = b % 10;
        return {
          fp: 'u12_6_c22_l1_22av_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l1',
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
          parentTip: '익힘책 83쪽 4번(12+17) 유형처럼 같은 자리끼리 세로로 맞추어 계산합니다.'
        };
      }
    },
    {
      id: 'u12_6_c22_l1_lv2_tens_plus_2d',
      lessonIds: ['1-2-u6-l1'],
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a10 = rng.int(1, 6);
        const b10 = rng.int(1, 9 - a10);
        const b1 = rng.int(1, 9);
        const a = a10 * 10, b = b10 * 10 + b1, ans = a + b;
        return {
          fp: 'u12_6_c22_l1_t2d_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l1',
          sourceTag: '수학익힘 유형',
          prompt: '그림을 보고 <b>' + a + ' + ' + b + '</b>를 계산해 보세요.',
          speechText: a + ' 더하기 ' + b + '는 얼마인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: '+',
            items: [
              { label: String(a), visual: { type: 'tens-ones', tens: a10, ones: 0 } },
              { label: String(b), visual: { type: 'tens-ones', tens: b10, ones: b1 } }
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '10개씩 묶음 ' + a10 + '개와 ' + b10 + '개를 더하면 ' + (a10 + b10) + '개예요.',
            '낱개는 0 + ' + b1 + ' = ' + b1 + '개예요.',
            a + ' + ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: '십의 자리 ' + a10 + ' + ' + b10 + ' = ' + (a10 + b10) + ', 일의 자리 0 + ' + b1 + ' = ' + b1 + '이므로 ' + ans + '입니다.',
          parentTip: '익힘책 82쪽 2번(60+15)과 83쪽 3번(20+18) 유형입니다.'
        };
      }
    },
    {
      id: 'u12_6_c22_l1_lv2_same_sum',
      lessonIds: ['1-2-u6-l1'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const pair = pickNoCarryAdd(rng);
        const a = pair[0], b = pair[1], target = a + b;
        const t10 = Math.floor(target / 10), t1 = target % 10;
        const c10 = rng.int(1, Math.max(1, t10 - 1));
        const c1 = rng.int(0, t1);
        const c = c10 * 10 + c1;
        const d = target - c;
        const ok = (c === a || c === b) ? (b + ' + ' + a) : (c + ' + ' + d);
        const w1 = (c10 < 8 ? c + 10 : c - 10) + ' + ' + d;
        const w2 = c + ' + ' + (d % 10 < 9 ? d + 1 : d - 1);
        const w3 = (a % 10 < 9 ? a + 1 : a - 1) + ' + ' + b;
        return {
          fp: 'u12_6_c22_l1_ss_' + a + '_' + b + '_' + ok,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l1',
          sourceTag: '수학익힘 유형',
          prompt: '<b>' + a + ' + ' + b + '</b>와 합이 같은 덧셈식을 고르세요.',
          speechText: a + ' 더하기 ' + b + '와 합이 같은 식을 골라 보세요.',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' = ?</b>' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ok, [w1, w2, w3]),
          answer: ok,
          answerDisplay: ok,
          hints: [
            '먼저 ' + a + ' + ' + b + '의 값을 구해 보세요: ' + target,
            '보기 중에서 합이 ' + target + '이 되는 식을 찾아요.',
            ok + ' = ' + target + '이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + target + '이고 ' + ok + ' = ' + target + '으로 합이 같습니다.',
          parentTip: '익힘책 83쪽 5번(합이 같은 것끼리 잇기) 유형입니다.'
        };
      }
    },
    {
      id: 'u12_6_c22_l1_lv2_acorn_story',
      lessonIds: ['1-2-u6-l1'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const names = rng.sample(NAMES, 2);
        const it = rng.pick(ITEMS);
        const pair = pickNoCarryAdd(rng);
        const a = pair[0], b = pair[1], ans = a + b;
        return {
          fp: 'u12_6_c22_l1_as_' + a + '_' + b + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l1',
          sourceTag: '수학익힘 유형',
          prompt: ko.w(names[0], '은/는') + ' ' + it.name + ' <b>' + a + it.unit + '</b>를 모았고, ' + ko.w(names[1], '은/는') + ' <b>' + b + it.unit + '</b>를 모았습니다. 두 사람이 모은 ' + it.name + '는 모두 몇 ' + it.unit + '인가요?',
          speechText: names[0] + '는 ' + a + it.unit + ', ' + names[1] + '는 ' + b + it.unit + '를 모았습니다. 모두 몇 ' + it.unit + '인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + it.unit,
          answerUnit: it.unit,
          hints: [
            '모두 몇 개인지 물었으므로 ' + a + ' + ' + b + '를 계산해요.',
            '일의 자리끼리, 십의 자리끼리 각각 더해요.',
            a + ' + ' + b + ' = ' + ans + it.unit + '예요!'
          ],
          explanation: a + ' + ' + b + ' = ' + ans + '이므로 모두 ' + ans + it.unit + '입니다.',
          parentTip: '익힘책 85쪽 다람쥐 도토리 모으기 이야기 문제 유형입니다.'
        };
      }
    },
    {
      id: 'u12_6_c22_l1_lv3_shape_sum_pair',
      lessonIds: ['1-2-u6-l1'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const p1 = pickNoCarryAdd(rng);
        const p2 = pickNoCarryAdd(rng);
        const askCircle = rng.bool();
        const ans = askCircle ? (p1[0] + p1[1]) : (p2[0] + p2[1]);
        const targetSym = askCircle ? '○ 모양' : '△ 모양';
        const html = '○ 모양: <b>' + p1[0] + '</b>, <b>' + p1[1] + '</b> &nbsp;|&nbsp; △ 모양: <b>' + p2[0] + '</b>, <b>' + p2[1] + '</b>';
        return {
          fp: 'u12_6_c22_l1_ssp_' + p1.join('_') + '_' + p2.join('_') + '_' + (askCircle ? 'C' : 'T'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l1',
          sourceTag: '응용',
          prompt: '같은 모양에 적힌 두 수의 합을 구하려고 합니다. <b>' + targetSym + '</b>에 있는 두 수의 합은 얼마인가요?',
          speechText: targetSym + '에 있는 두 수의 합은 얼마인가요?',
          visual: { type: 'formula-card', html: html },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            targetSym + '에 적힌 두 수만 골라 보세요: ' + (askCircle ? (p1[0] + ', ' + p1[1]) : (p2[0] + ', ' + p2[1])),
            '같은 자리끼리 더하면 돼요.',
            '합은 ' + ans + '이에요!'
          ],
          explanation: targetSym + '의 두 수를 더하면 ' + (askCircle ? (p1[0] + ' + ' + p1[1]) : (p2[0] + ' + ' + p2[1])) + ' = ' + ans + '입니다.',
          parentTip: '익힘책 85쪽 8번(같은 모양에 있는 수의 합 구하기) 문제입니다.'
        };
      }
    },

    /* ==================== 2차시: 뺄셈을 알아볼까요 (내림 없음) ==================== */
    {
      id: 'u12_6_c22_l2_lv1_tens_sub',
      lessonIds: ['1-2-u6-l2'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a10 = rng.int(3, 9);
        const b10 = rng.int(1, a10 - 1);
        const a = a10 * 10, b = b10 * 10, ans = a - b;
        return {
          fp: 'u12_6_c22_l2_ts_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l2',
          sourceTag: '교과서 개념',
          prompt: '몇십에서 몇십을 빼 보세요.',
          speechText: a + ' 빼기 ' + b + '는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '10개씩 묶음 ' + a10 + '개에서 ' + b10 + '개를 덜어 내요.',
            a10 + ' − ' + b10 + ' = ' + (a10 - b10) + '묶음이 남아요.',
            a + ' − ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: '10개씩 묶음 ' + a10 + '개에서 ' + b10 + '개를 빼면 ' + (a10 - b10) + '개이므로 ' + ans + '입니다.',
          parentTip: '익힘책 86쪽 1번(50−30, 60−20) 유형입니다.'
        };
      }
    },
    {
      id: 'u12_6_c22_l2_lv1_2d1d_sub',
      lessonIds: ['1-2-u6-l2'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a10 = rng.int(1, 9);
        const a1 = rng.int(2, 9);
        const b = rng.int(1, a1);
        const a = a10 * 10 + a1, ans = a - b;
        const useVert = rng.bool();
        return {
          fp: 'u12_6_c22_l2_21s_' + a + '_' + b + '_' + (useVert ? 'v' : 'h'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l2',
          sourceTag: '교과서 개념',
          prompt: (useVert ? '자리를 맞추어 세로셈을' : '가로셈을') + ' 계산해 보세요.',
          speechText: a + ' 빼기 ' + b + '는 얼마인가요?',
          visual: useVert
            ? { type: 'vertical-calc', op: '−', a: a, b: b }
            : { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '십의 자리 ' + a10 + '은 그대로 두고 일의 자리끼리 빼요.',
            '일의 자리: ' + a1 + ' − ' + b + ' = ' + (a1 - b),
            a + ' − ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: '일의 자리 ' + a1 + ' − ' + b + ' = ' + (a1 - b) + ', 십의 자리 ' + a10 + '이므로 ' + ans + '입니다.',
          parentTip: '한 자리 수를 뺄 때 십의 자리가 아니라 일의 자리에서 빼야 합니다.'
        };
      }
    },
    {
      id: 'u12_6_c22_l2_lv1_2d2d_sub_v',
      lessonIds: ['1-2-u6-l2'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const pair = pickNoBorrowSub(rng);
        const a = pair[0], b = pair[1], ans = a - b;
        const a10 = Math.floor(a / 10), a1 = a % 10, b10 = Math.floor(b / 10), b1 = b % 10;
        return {
          fp: 'u12_6_c22_l2_22sv_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l2',
          sourceTag: '교과서 개념',
          prompt: '자리를 맞추어 세로셈을 계산해 보세요.',
          speechText: a + ' 빼기 ' + b + '는 얼마인가요?',
          visual: { type: 'vertical-calc', op: '−', a: a, b: b },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리부터 빼요: ' + a1 + ' − ' + b1 + ' = ' + (a1 - b1),
            '십의 자리를 빼요: ' + a10 + ' − ' + b10 + ' = ' + (a10 - b10),
            a + ' − ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: '일의 자리 ' + a1 + ' − ' + b1 + ' = ' + (a1 - b1) + ', 십의 자리 ' + a10 + ' − ' + b10 + ' = ' + (a10 - b10) + '이므로 ' + ans + '입니다.',
          parentTip: '익힘책 87쪽 4번(48−14)처럼 일의 자리부터 차례대로 빼는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u12_6_c22_l2_lv2_same_diff',
      lessonIds: ['1-2-u6-l2'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const pair = pickNoBorrowSub(rng);
        const a = pair[0], b = pair[1], diff = a - b;
        const shift10 = (a < 80) ? 1 : -1;
        const c = a + shift10 * 10;
        const d = b + shift10 * 10;
        const ok = (c >= 10 && d >= 10 && c <= 99 && (c % 10) >= (d % 10)) ? (c + ' − ' + d) : ((Math.floor(a / 10) * 10 + 9) + ' − ' + (Math.floor(b / 10) * 10 + (9 - (diff % 10))));
        const finalOk = ok === (a + ' − ' + b) ? ((Math.floor(a / 10) * 10 + 9) + ' − ' + (Math.floor(b / 10) * 10 + (9 - (diff % 10)))) : ok;
        const w1 = (a < 89 ? a + 10 : a - 10) + ' − ' + b;
        const w2 = a + ' − ' + (b % 10 > 0 ? b - 1 : b + 1);
        const w3 = (a % 10 > b % 10 ? a - 1 : a + 1) + ' − ' + b;
        return {
          fp: 'u12_6_c22_l2_sd_' + a + '_' + b + '_' + finalOk,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l2',
          sourceTag: '수학익힘 유형',
          prompt: '<b>' + a + ' − ' + b + '</b>와 차가 같은 뺄셈식을 고르세요.',
          speechText: a + ' 빼기 ' + b + '와 차가 같은 뺄셈식을 고르세요.',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' = ?</b>' },
          inputType: 'choice',
          choices: uniqueChoices(rng, finalOk, [w1, w2, w3]),
          answer: finalOk,
          answerDisplay: finalOk,
          hints: [
            '먼저 ' + a + ' − ' + b + '를 계산해 보세요: ' + diff,
            '보기 중에서 계산 결과가 ' + diff + '인 식을 찾아요.',
            finalOk + ' = ' + diff + '이에요!'
          ],
          explanation: a + ' − ' + b + ' = ' + diff + '이고 ' + finalOk + ' = ' + diff + '으로 차가 같습니다.',
          parentTip: '익힘책 87쪽 5번(차가 같은 것끼리 잇기) 유형입니다.'
        };
      }
    },
    {
      id: 'u12_6_c22_l2_lv2_leaf_story',
      lessonIds: ['1-2-u6-l2'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const pair = pickNoBorrowSub(rng);
        const a = pair[0], b = pair[1], ans = a - b;
        const leaf = rng.pick(['단풍잎', '은행잎']);
        return {
          fp: 'u12_6_c22_l2_ls_' + a + '_' + b + '_' + leaf,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l2',
          sourceTag: '수학익힘 유형',
          prompt: '나무에 매달려 있던 ' + leaf + ' <b>' + a + '장</b> 중 <b>' + b + '장</b>이 떨어졌습니다. 나무에 남은 ' + leaf + '은 몇 장인가요?',
          speechText: leaf + ' ' + a + '장 중 ' + b + '장이 떨어지면 남은 것은 몇 장인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '장',
          answerUnit: '장',
          hints: [
            '남은 개수를 구하므로 뺄셈식 ' + a + ' − ' + b + '를 세워요.',
            '일의 자리끼리, 십의 자리끼리 빼 보세요.',
            a + ' − ' + b + ' = ' + ans + '장이에요!'
          ],
          explanation: a + ' − ' + b + ' = ' + ans + '이므로 ' + ans + '장이 남았습니다.',
          parentTip: '익힘책 89쪽 9번(단풍잎·은행잎 나무 이야기) 유형입니다.'
        };
      }
    },
    {
      id: 'u12_6_c22_l2_lv3_diff_compare',
      lessonIds: ['1-2-u6-l2'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const names = rng.sample(NAMES, 2);
        const pair = pickNoBorrowSub(rng);
        const a = pair[0], b = pair[1], ans = a - b;
        const it = rng.pick(ITEMS);
        return {
          fp: 'u12_6_c22_l2_dc_' + a + '_' + b + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l2',
          sourceTag: '응용',
          prompt: ko.w(names[0], '은/는') + ' ' + it.name + ' <b>' + a + it.unit + '</b>를, ' + ko.w(names[1], '은/는') + ' <b>' + b + it.unit + '</b>를 가지고 있습니다. ' + ko.w(names[0], '은/는') + ' ' + names[1] + '보다 몇 ' + it.unit + ' 더 가지고 있나요?',
          speechText: names[0] + '는 ' + a + it.unit + ', ' + names[1] + '는 ' + b + it.unit + ' 가지고 있습니다. 몇 ' + it.unit + ' 더 많이 가지고 있나요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: names[0], value: a, text: a + it.unit },
              { label: names[1], value: b, text: b + it.unit }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: '? ' + it.unit + ' 더 많음' }
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + it.unit,
          answerUnit: it.unit,
          hints: [
            '몇 개 더 가지고 있는지(차이)를 구할 때는 큰 수에서 작은 수를 빼요.',
            a + ' − ' + b + '를 계산해 보세요.',
            ans + it.unit + ' 더 가지고 있어요!'
          ],
          explanation: a + ' − ' + b + ' = ' + ans + '이므로 ' + ans + it.unit + ' 더 가지고 있습니다.',
          parentTip: '익힘책 87쪽 3번(색종이 비교) 유형입니다.'
        };
      }
    },

    /* ==================== 3차시: 덧셈과 뺄셈을 해 볼까요 ==================== */
    {
      id: 'u12_6_c22_l3_lv1_pattern_add10',
      lessonIds: ['1-2-u6-l3'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const isAdd = rng.bool();
        if (isAdd) {
          const base = rng.int(1, 4) * 10 + rng.int(1, 9);
          const ans = base + 30;
          return {
            fp: 'u12_6_c22_l3_pa10_' + base,
            lessonId: (ctx && ctx.lessonId) || '1-2-u6-l3',
            sourceTag: '교과서 개념',
            prompt: '규칙을 살펴보며 빈칸에 알맞은 수를 구해 보세요.',
            speechText: base + ' 더하기 30은 얼마인가요?',
            visual: {
              type: 'formula-card',
              html: base + ' + 10 = ' + (base + 10) + '<br/>' + base + ' + 20 = ' + (base + 20) + '<br/><b>' + base + ' + 30 =</b> <span class="inline-blank"></span>'
            },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: [
              '더하는 수가 10, 20, 30으로 10씩 커지고 있어요.',
              '합도 10씩 커지므로 ' + (base + 20) + '보다 10 큰 수예요.',
              base + ' + 30 = ' + ans + '이에요!'
            ],
            explanation: '더하는 수가 10씩 커지면 합도 10씩 커지므로 ' + base + ' + 30 = ' + ans + '입니다.',
            parentTip: '익힘책 90쪽 1번(16+10, 16+20, 16+30...) 규칙 덧셈 유형입니다.'
          };
        } else {
          const base = rng.int(5, 9) * 10 + rng.int(1, 9);
          const ans = base - 30;
          return {
            fp: 'u12_6_c22_l3_ps10_' + base,
            lessonId: (ctx && ctx.lessonId) || '1-2-u6-l3',
            sourceTag: '교과서 개념',
            prompt: '규칙을 살펴보며 빈칸에 알맞은 수를 구해 보세요.',
            speechText: base + ' 빼기 30은 얼마인가요?',
            visual: {
              type: 'formula-card',
              html: base + ' − 10 = ' + (base - 10) + '<br/>' + base + ' − 20 = ' + (base - 20) + '<br/><b>' + base + ' − 30 =</b> <span class="inline-blank"></span>'
            },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: [
              '빼는 수가 10, 20, 30으로 10씩 커지고 있어요.',
              '차는 10씩 작아지므로 ' + (base - 20) + '보다 10 작은 수예요.',
              base + ' − 30 = ' + ans + '이에요!'
            ],
            explanation: '빼는 수가 10씩 커지면 차는 10씩 작아지므로 ' + base + ' − 30 = ' + ans + '입니다.',
            parentTip: '익힘책 90쪽 1번(54−10, 54−20, 54−30...) 규칙 뺄셈 유형입니다.'
          };
        }
      }
    },
    {
      id: 'u12_6_c22_l3_lv1_sum_and_diff',
      lessonIds: ['1-2-u6-l3'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const b10 = rng.int(1, 4);
        const a10 = rng.int(b10 + 1, 9 - b10);
        const b1 = rng.int(1, 4);
        const a1 = rng.int(b1, 9 - b1);
        const a = a10 * 10 + a1, b = b10 * 10 + b1;
        const askSum = rng.bool();
        const ans = askSum ? (a + b) : (a - b);
        return {
          fp: 'u12_6_c22_l3_sd_' + a + '_' + b + '_' + (askSum ? 'S' : 'D'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l3',
          sourceTag: '교과서 개념',
          prompt: '두 수 <b>' + a + '</b>와 <b>' + b + '</b>의 <b>' + (askSum ? '합' : '차') + '</b>을 구해 보세요.',
          speechText: a + '와 ' + b + '의 ' + (askSum ? '합' : '차') + '은 얼마인가요?',
          visual: { type: 'digit-cards', cards: [a, b] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            askSum ? '합은 두 수를 더한 값이에요: ' + a + ' + ' + b : '차는 큰 수에서 작은 수를 뺀 값이에요: ' + a + ' − ' + b,
            '일의 자리와 십의 자리를 각각 계산해요.',
            '정답은 ' + ans + '이에요!'
          ],
          explanation: a + (askSum ? ' + ' : ' − ') + b + ' = ' + ans + '입니다.',
          parentTip: '익힘책 90쪽 혼자서도 잘해요(45와 23의 합과 차) 유형입니다.'
        };
      }
    },
    {
      id: 'u12_6_c22_l3_lv2_pattern_step1',
      lessonIds: ['1-2-u6-l3'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const isAdd = rng.bool();
        if (isAdd) {
          const a10 = rng.int(2, 6), a1 = rng.int(1, 5);
          const b10 = rng.int(1, 9 - a10), b1 = rng.int(1, 9 - a1 - 3);
          const a = a10 * 10 + a1, b = b10 * 10 + b1;
          const ans = a + (b + 3);
          return {
            fp: 'u12_6_c22_l3_ps1a_' + a + '_' + b,
            lessonId: (ctx && ctx.lessonId) || '1-2-u6-l3',
            sourceTag: '수학익힘 유형',
            prompt: '덧셈식의 규칙을 찾아 마지막 빈칸에 알맞은 수를 써넣으세요.',
            speechText: a + ' 더하기 ' + (b + 3) + '은 얼마인가요?',
            visual: {
              type: 'formula-card',
              html: a + ' + ' + b + ' = ' + (a + b) + ' &nbsp;|&nbsp; ' + a + ' + ' + (b + 1) + ' = ' + (a + b + 1) + ' &nbsp;|&nbsp; ' + a + ' + ' + (b + 2) + ' = ' + (a + b + 2) + '<br/><b>' + a + ' + ' + (b + 3) + ' =</b> <span class="inline-blank"></span>'
            },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: [
              '더하는 수가 1씩 커지고 있어요.',
              '합도 1씩 커지므로 ' + (a + b + 2) + '보다 1 큰 수예요.',
              '정답은 ' + ans + '이에요!'
            ],
            explanation: '더하는 수가 1씩 커지면 합도 1씩 커지므로 ' + ans + '입니다.',
            parentTip: '익힘책 90쪽 1번(32+11/12/13/14) 규칙 계산 유형입니다.'
          };
        } else {
          const a10 = rng.int(4, 9), a1 = rng.int(5, 9);
          const b10 = rng.int(1, a10 - 1), b1 = rng.int(1, a1 - 3);
          const a = a10 * 10 + a1, b = b10 * 10 + b1;
          const ans = a - (b + 3);
          return {
            fp: 'u12_6_c22_l3_ps1s_' + a + '_' + b,
            lessonId: (ctx && ctx.lessonId) || '1-2-u6-l3',
            sourceTag: '수학익힘 유형',
            prompt: '뺄셈식의 규칙을 찾아 마지막 빈칸에 알맞은 수를 써넣으세요.',
            speechText: a + ' 빼기 ' + (b + 3) + '은 얼마인가요?',
            visual: {
              type: 'formula-card',
              html: a + ' − ' + b + ' = ' + (a - b) + ' &nbsp;|&nbsp; ' + a + ' − ' + (b + 1) + ' = ' + (a - b - 1) + ' &nbsp;|&nbsp; ' + a + ' − ' + (b + 2) + ' = ' + (a - b - 2) + '<br/><b>' + a + ' − ' + (b + 3) + ' =</b> <span class="inline-blank"></span>'
            },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: [
              '빼는 수가 1씩 커지면 남는 수(차)는 1씩 작아져요!',
              (a - b - 2) + '보다 1 작은 수예요.',
              '정답은 ' + ans + '이에요!'
            ],
            explanation: '빼는 수가 1씩 커지면 차는 1씩 작아지므로 ' + ans + '입니다.',
            parentTip: '익힘책 90쪽 1번(48−11/12/13/14) 규칙 뺄셈 유형입니다.'
          };
        }
      }
    },
    {
      id: 'u12_6_c22_l3_lv2_bigger_smaller_num',
      lessonIds: ['1-2-u6-l3'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const askBigger = rng.bool();
        if (askBigger) {
          const p = pickNoCarryAdd(rng);
          const a = p[0], d = p[1], ans = a + d;
          return {
            fp: 'u12_6_c22_l3_bsn_b_' + a + '_' + d,
            lessonId: (ctx && ctx.lessonId) || '1-2-u6-l3',
            sourceTag: '수학익힘 유형',
            prompt: ko.w(name, '이가/가') + ' 말한 수는 얼마일까요?<br/>“내 수는 <b>' + a + '보다 ' + d + '만큼 더 큰 수</b>야.”',
            speechText: a + '보다 ' + d + '만큼 더 큰 수는 얼마인가요?',
            visual: { type: 'formula-card', html: '<b>' + a + ' + ' + d + ' =</b> <span class="inline-blank"></span>' },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: [
              d + '만큼 더 큰 수이므로 덧셈식 ' + a + ' + ' + d + '를 계산해요.',
              '같은 자리끼리 더하면 ' + ans + '이에요!'
            ],
            explanation: a + '보다 ' + d + '만큼 더 큰 수는 ' + a + ' + ' + d + ' = ' + ans + '입니다.',
            parentTip: '익힘책 92쪽 5번(20보다 13만큼 더 큰 수) 유형입니다.'
          };
        } else {
          const p = pickNoBorrowSub(rng);
          const a = p[0], d = p[1], ans = a - d;
          return {
            fp: 'u12_6_c22_l3_bsn_s_' + a + '_' + d,
            lessonId: (ctx && ctx.lessonId) || '1-2-u6-l3',
            sourceTag: '수학익힘 유형',
            prompt: ko.w(name, '이가/가') + ' 말한 수는 얼마일까요?<br/>“내 수는 <b>' + a + '보다 ' + d + '만큼 더 작은 수</b>야.”',
            speechText: a + '보다 ' + d + '만큼 더 작은 수는 얼마인가요?',
            visual: { type: 'formula-card', html: '<b>' + a + ' − ' + d + ' =</b> <span class="inline-blank"></span>' },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: [
              d + '만큼 더 작은 수이므로 뺄셈식 ' + a + ' − ' + d + '를 계산해요.',
              '같은 자리끼리 빼면 ' + ans + '이에요!'
            ],
            explanation: a + '보다 ' + d + '만큼 더 작은 수는 ' + a + ' − ' + d + ' = ' + ans + '입니다.',
            parentTip: '익힘책 92쪽 5번(27보다 15만큼 더 작은 수) 유형입니다.'
          };
        }
      }
    },
    {
      id: 'u12_6_c22_l3_lv2_machine_box',
      lessonIds: ['1-2-u6-l3'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const isAdd = rng.bool();
        if (isAdd) {
          const a = rng.int(2, 6) * 10 + rng.int(1, 5);
          const add = rng.pick([10, 12, 13, 20, 21]);
          const ans = a + add;
          return {
            fp: 'u12_6_c22_l3_mb_a_' + a + '_' + add,
            lessonId: (ctx && ctx.lessonId) || '1-2-u6-l3',
            sourceTag: '수학익힘 유형',
            prompt: '규칙 상자에 <b>' + a + '</b>을 넣으면 어떤 수가 나올까요?',
            speechText: a + '에 ' + add + '를 더하면 얼마인가요?',
            visual: { type: 'formula-card', html: '<b>' + a + '</b> &nbsp;➜&nbsp; [ <b>+' + add + '</b> ] &nbsp;➜&nbsp; <span class="inline-blank"></span>' },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: [
              '상자를 지나면 ' + add + '만큼 커져요.',
              a + ' + ' + add + ' = ' + ans + '이에요!'
            ],
            explanation: a + ' + ' + add + ' = ' + ans + '입니다.',
            parentTip: '익힘책 91쪽 2번(+10, −15 규칙 상자) 문제 유형입니다.'
          };
        } else {
          const a = rng.int(4, 8) * 10 + rng.int(5, 9);
          const sub = rng.pick([10, 12, 14, 15, 23]);
          const ans = a - sub;
          return {
            fp: 'u12_6_c22_l3_mb_s_' + a + '_' + sub,
            lessonId: (ctx && ctx.lessonId) || '1-2-u6-l3',
            sourceTag: '수학익힘 유형',
            prompt: '규칙 상자에 <b>' + a + '</b>을 넣으면 어떤 수가 나올까요?',
            speechText: a + '에서 ' + sub + '를 빼면 얼마인가요?',
            visual: { type: 'formula-card', html: '<b>' + a + '</b> &nbsp;➜&nbsp; [ <b>−' + sub + '</b> ] &nbsp;➜&nbsp; <span class="inline-blank"></span>' },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: [
              '상자를 지나면 ' + sub + '만큼 작아져요.',
              a + ' − ' + sub + ' = ' + ans + '이에요!'
            ],
            explanation: a + ' − ' + sub + ' = ' + ans + '입니다.',
            parentTip: '익힘책 91쪽 2번(−15 규칙 상자) 유형입니다.'
          };
        }
      }
    },
    {
      id: 'u12_6_c22_l3_lv3_compare_expr',
      lessonIds: ['1-2-u6-l3'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const p1 = pickNoCarryAdd(rng);
        const p2 = pickNoBorrowSub(rng);
        let lVal = p1[0] + p1[1];
        let rVal = p2[0] - p2[1];
        let b2 = p2[1];
        if (lVal === rVal) {
          b2 = (b2 >= 20) ? b2 - 10 : b2 + 10;
          rVal = p2[0] - b2;
        }
        const leftExpr = p1[0] + ' + ' + p1[1];
        const rightExpr = p2[0] + ' − ' + b2;
        const ans = lVal > rVal ? '>' : '<';
        return {
          fp: 'u12_6_c22_l3_ce_' + leftExpr + '_' + rightExpr,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l3',
          sourceTag: '응용',
          prompt: '두 식을 계산하여 크기를 비교하고, ○ 안에 알맞은 기호(&gt;, &lt;)를 고르세요.',
          speechText: leftExpr + '과 ' + rightExpr + ' 중 어느 쪽이 더 큰가요?',
          visual: { type: 'compare-box', left: leftExpr, right: rightExpr },
          inputType: 'compare',
          choices: ['>', '<'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '왼쪽 식 ' + leftExpr + ' = ' + lVal + '이에요.',
            '오른쪽 식 ' + rightExpr + ' = ' + rVal + '이에요.',
            lVal + ' ' + ans + ' ' + rVal + '이에요!'
          ],
          explanation: leftExpr + ' = ' + lVal + ', ' + rightExpr + ' = ' + rVal + '이므로 ' + lVal + ' ' + ans + ' ' + rVal + '입니다.',
          parentTip: '양쪽 식의 계산 결과를 위에 작게 적어 둔 뒤 비교하면 실수를 줄일 수 있어요.'
        };
      }
    },

    /* ==================== 4차시: 덧셈과 뺄셈 문제를 해결해 볼까요 ==================== */
    {
      id: 'u12_6_c22_l4_lv1_tuho_word',
      lessonIds: ['1-2-u6-l4', '1-2-u6-l3'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const names = rng.sample(NAMES, 2);
        const b10 = rng.int(1, 3), a10 = rng.int(b10 + 1, 9 - b10);
        const b1 = rng.int(1, 4), a1 = rng.int(b1, 9 - b1);
        const a = a10 * 10 + a1, b = b10 * 10 + b1;
        const askSum = rng.bool();
        const ans = askSum ? (a + b) : (a - b);
        const prompt = askSum
          ? ko.w(names[0], '은/는') + ' 투호 화살을 <b>' + a + '개</b>, ' + ko.w(names[1], '은/는') + ' <b>' + b + '개</b> 넣었습니다. 두 사람이 넣은 화살은 <b>모두 몇 개</b>인가요?'
          : ko.w(names[0], '은/는') + ' 투호 화살을 <b>' + a + '개</b>, ' + ko.w(names[1], '은/는') + ' <b>' + b + '개</b> 넣었습니다. ' + ko.w(names[0], '은/는') + ' ' + names[1] + '보다 화살을 <b>몇 개 더</b> 넣었나요?';
        return {
          fp: 'u12_6_c22_l4_tw_' + a + '_' + b + '_' + (askSum ? 'S' : 'D'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l4',
          sourceTag: '교과서 개념',
          prompt: prompt,
          speechText: prompt.replace(/<[^>]+>/g, ''),
          visual: { type: 'formula-card', html: '<b>' + a + (askSum ? ' + ' : ' − ') + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            askSum ? '모두 몇 개인지 물었으므로 덧셈을 해요.' : '몇 개 더 넣었는지 물었으므로 뺄셈을 해요.',
            a + (askSum ? ' + ' : ' − ') + b + ' = ' + ans + '개예요!'
          ],
          explanation: a + (askSum ? ' + ' : ' − ') + b + ' = ' + ans + '개입니다.',
          parentTip: '익힘책 93쪽 8번(투호 놀이 화살 합·차) 문제 유형입니다.'
        };
      }
    },
    {
      id: 'u12_6_c22_l4_lv2_reverse_box',
      lessonIds: ['1-2-u6-l4'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const p = pickNoCarryAdd(rng);
        const orig = p[0], d = p[1], sum = orig + d;
        const isAdd = rng.bool();
        if (isAdd) {
          return {
            fp: 'u12_6_c22_l4_rb_a_' + orig + '_' + d,
            lessonId: (ctx && ctx.lessonId) || '1-2-u6-l4',
            sourceTag: '수학익힘 유형',
            prompt: '어떤 수에 <b>' + d + '</b>를 더했더니 <b>' + sum + '</b>이 되었습니다. 어떤 수는 얼마일까요?',
            speechText: '어떤 수에 ' + d + '를 더했더니 ' + sum + '이 되었습니다. 어떤 수는 얼마인가요?',
            visual: { type: 'formula-card', html: '<span class="inline-blank"></span> <b>+ ' + d + ' = ' + sum + '</b>' },
            inputType: 'keypad',
            answer: String(orig),
            answerDisplay: String(orig),
            hints: [
              '거꾸로 ' + sum + '에서 ' + d + '를 빼면 원래 수를 구할 수 있어요.',
              sum + ' − ' + d + ' = ' + orig + '이에요!'
            ],
            explanation: sum + ' − ' + d + ' = ' + orig + '이므로 어떤 수는 ' + orig + '입니다.',
            parentTip: '더해서 나온 결과에서 더한 수를 빼면 처음 수가 나옵니다.'
          };
        } else {
          return {
            fp: 'u12_6_c22_l4_rb_s_' + orig + '_' + d,
            lessonId: (ctx && ctx.lessonId) || '1-2-u6-l4',
            sourceTag: '수학익힘 유형',
            prompt: '어떤 수에서 <b>' + d + '</b>를 뺐더니 <b>' + orig + '</b>이 되었습니다. 어떤 수는 얼마일까요?',
            speechText: '어떤 수에서 ' + d + '를 뺐더니 ' + orig + '이 되었습니다. 어떤 수는 얼마인가요?',
            visual: { type: 'formula-card', html: '<span class="inline-blank"></span> <b>− ' + d + ' = ' + orig + '</b>' },
            inputType: 'keypad',
            answer: String(sum),
            answerDisplay: String(sum),
            hints: [
              '빼기 전 원래 수는 더 커야 하므로 두 수를 더해요.',
              orig + ' + ' + d + ' = ' + sum + '이에요!'
            ],
            explanation: orig + ' + ' + d + ' = ' + sum + '이므로 어떤 수는 ' + sum + '입니다.',
            parentTip: '빼고 남은 수와 뺀 수를 더하면 처음 수를 구할 수 있어요.'
          };
        }
      }
    },
    {
      id: 'u12_6_c22_l4_lv3_two_step_story',
      lessonIds: ['1-2-u6-l4'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const names = rng.sample(NAMES, 2);
        const a10 = rng.int(1, 3), d10 = rng.int(1, 3);
        const a1 = rng.int(1, 3), d1 = rng.int(1, 3);
        const x = a10 * 10 + a1;
        const diff = d10 * 10 + d1;
        const y = x + diff;
        const total = x + y;
        return {
          fp: 'u12_6_c22_l4_2st_' + x + '_' + diff,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l4',
          sourceTag: '응용',
          prompt: ko.w(names[0], '은/는') + ' 도토리 <b>' + x + '개</b>를 주웠고, ' + ko.w(names[1], '은/는') + ' ' + names[0] + '보다 <b>' + diff + '개</b> 더 많이 주웠습니다. 두 사람이 주운 도토리는 모두 몇 개일까요?',
          speechText: names[0] + '는 ' + x + '개, ' + names[1] + '는 ' + names[0] + '보다 ' + diff + '개 더 많이 주웠습니다. 모두 몇 개일까요?',
          visual: { type: 'formula-card', html: names[0] + ': <b>' + x + '개</b> &nbsp;|&nbsp; ' + names[1] + ': <b>' + x + ' + ' + diff + '개</b>' },
          inputType: 'keypad',
          answer: String(total),
          answerDisplay: total + '개',
          answerUnit: '개',
          hints: [
            '먼저 ' + names[1] + '가 주운 개수를 구해요: ' + x + ' + ' + diff + ' = ' + y + '개',
            '이제 두 사람이 주운 도토리를 모두 더해요: ' + x + ' + ' + y,
            x + ' + ' + y + ' = ' + total + '개예요!'
          ],
          explanation: names[1] + '는 ' + x + ' + ' + diff + ' = ' + y + '개이고, 모두 ' + x + ' + ' + y + ' = ' + total + '개입니다.',
          parentTip: names[1] + '의 개수(' + y + ')만 구하고 끝나지 않도록 마지막 질문("모두 몇 개")을 꼭 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_c22_l4_lv3_pouch_max_sum',
      lessonIds: ['1-2-u6-l4', '1-2-u6-l3'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const askSum = rng.bool();
        if (askSum) {
          const ans = 56 + 43;
          return {
            fp: 'u12_6_c22_l4_pm_sum',
            lessonId: (ctx && ctx.lessonId) || '1-2-u6-l4',
            sourceTag: '응용',
            prompt: '가 주머니(<b>45, 53, 56</b>)와 나 주머니(<b>21, 32, 43</b>)에서 수를 하나씩 골라 더할 때, 만들 수 있는 <b>가장 큰 합</b>은 얼마일까요?',
            speechText: '가 주머니와 나 주머니에서 수를 하나씩 골라 더할 때 가장 큰 합은 얼마인가요?',
            visual: { type: 'formula-card', html: '가: <b>45, 53, 56</b> &nbsp;|&nbsp; 나: <b>21, 32, 43</b>' },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: [
              '합이 가장 크려면 두 주머니에서 가장 큰 수끼리 골라야 해요.',
              '가 주머니에서 56, 나 주머니에서 43을 골라요.',
              '56 + 43 = 99예요!'
            ],
            explanation: '각 주머니에서 가장 큰 수인 56과 43을 더하면 56 + 43 = 99입니다.',
            parentTip: '익힘책 91쪽 3번 주머니 수 고르기 활동의 응용 문제입니다.'
          };
        } else {
          const ans = 56 - 21;
          return {
            fp: 'u12_6_c22_l4_pm_diff',
            lessonId: (ctx && ctx.lessonId) || '1-2-u6-l4',
            sourceTag: '응용',
            prompt: '가 주머니(<b>45, 53, 56</b>)에서 고른 수에서 나 주머니(<b>21, 32, 43</b>)에서 고른 수를 뺄 때, 만들 수 있는 <b>가장 큰 차</b>는 얼마일까요?',
            speechText: '가 주머니의 수에서 나 주머니의 수를 뺄 때 가장 큰 차는 얼마인가요?',
            visual: { type: 'formula-card', html: '가: <b>45, 53, 56</b> &nbsp;|&nbsp; 나: <b>21, 32, 43</b>' },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: [
              '차가 가장 크려면 가장 큰 수에서 가장 작은 수를 빼야 해요.',
              '가 주머니에서 56, 나 주머니에서 21을 골라요.',
              '56 − 21 = 35예요!'
            ],
            explanation: '가장 큰 수 56에서 가장 작은 수 21을 빼면 56 − 21 = 35입니다.',
            parentTip: '가장 큰 수와 가장 작은 수의 차가 최대가 됨을 확인해 주세요.'
          };
        }
      }
    },
    {
      id: 'u12_6_c22_l4_lv4_wrong_calc_nc',
      lessonIds: ['1-2-u6-l4', '1-2-u6-l3'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const orig10 = rng.int(3, 6);
        const b10 = rng.int(1, Math.min(orig10 - 1, 9 - orig10));
        const orig1 = rng.int(3, 6);
        const b1 = rng.int(1, Math.min(orig1, 9 - orig1));
        const orig = orig10 * 10 + orig1;
        const b = b10 * 10 + b1;
        const wrong = orig - b;
        const ans = orig + b;
        const name = rng.pick(NAMES);
        return {
          fp: 'u12_6_c22_l4_wc_' + orig + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l4',
          sourceTag: '★심화',
          prompt: ko.w(name, '은/는') + ' 어떤 수에 <b>' + b + '</b>를 더해야 할 것을 잘못하여 뺐더니 <b>' + wrong + '</b>이 되었습니다. 바르게 계산하면 얼마일까요?',
          speechText: '어떤 수에 ' + b + '를 더해야 할 것을 잘못하여 뺐더니 ' + wrong + '이 되었습니다. 바르게 계산하면 얼마인가요?',
          visual: { type: 'formula-card', html: '잘못한 식: □ − ' + b + ' = ' + wrong + '<br/>바른 식: □ + ' + b + ' = <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 잘못한 식 □ − ' + b + ' = ' + wrong + '에서 어떤 수(□)를 구해요.',
            '□ = ' + wrong + ' + ' + b + ' = ' + orig + '이에요.',
            '바르게 계산하면 ' + orig + ' + ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: '어떤 수는 ' + wrong + ' + ' + b + ' = ' + orig + '이므로 바르게 계산하면 ' + orig + ' + ' + b + ' = ' + ans + '입니다.',
          parentTip: '어떤 수를 먼저 구하고, 그 수로 원래의 덧셈을 다시 계산하는 2단계 사고력 문제입니다.'
        };
      }
    },
    {
      id: 'u12_6_c22_l4_lv4_digit_cards_max',
      lessonIds: ['1-2-u6-l4', '1-2-u6-l1'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const cards = rng.shuffle([0, 1, 2, 3, 4, 5]).slice(0, 4).sort(function (x, y) { return x - y; });
        const maxTens = cards[3] + cards[2];
        const maxOnes = cards[1] + cards[0];
        const ans = maxTens * 10 + maxOnes;
        return {
          fp: 'u12_6_c22_l4_dcm_' + cards.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l4',
          sourceTag: '★심화',
          prompt: '수 카드 4장을 한 번씩 사용하여 두 자리 수의 덧셈식 <b>□□ + □□</b>을 만들 때, 만들 수 있는 <b>가장 큰 합</b>은 얼마일까요?',
          speechText: '수 카드 ' + cards.join(', ') + '를 한 번씩 사용하여 두 자리 수 덧셈식을 만들 때 가장 큰 합은 얼마인가요?',
          visual: { type: 'digit-cards', cards: cards },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '합이 가장 크려면 십의 자리에 가장 큰 두 카드(' + cards[3] + ', ' + cards[2] + ')를 놓아요.',
            '일의 자리에 남은 두 카드(' + cards[1] + ', ' + cards[0] + ')를 놓아요.',
            '십의 자리 합 ' + maxTens + ', 일의 자리 합 ' + maxOnes + '이므로 ' + ans + '이에요!'
          ],
          explanation: '십의 자리에 ' + cards[3] + ', ' + cards[2] + '를, 일의 자리에 ' + cards[1] + ', ' + cards[0] + '을 놓으면 합이 ' + ans + '으로 가장 큽니다.',
          parentTip: '큰 숫자를 십의 자리에 배치해야 합이 최대가 된다는 자릿값 원리를 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_6_c22_l4_lv4_sum_diff_tens',
      lessonIds: ['1-2-u6-l4', '1-2-u6-l3'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const big10 = rng.int(3, 6);
        const small10 = rng.int(1, Math.min(big10 - 1, 9 - big10));
        const big = big10 * 10, small = small10 * 10;
        const sum = big + small, diff = big - small;
        const askBig = rng.bool();
        const ans = askBig ? big : small;
        return {
          fp: 'u12_6_c22_l4_sdt_' + big + '_' + small + '_' + (askBig ? 'B' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u6-l4',
          sourceTag: '★심화',
          prompt: '두 몇십 수 <b>▲</b>와 <b>●</b>에 대하여 <b>▲ + ● = ' + sum + '</b>, <b>▲ − ● = ' + diff + '</b>입니다. <b>' + (askBig ? '▲' : '●') + '</b>는 얼마일까요?',
          speechText: '세모 더하기 동그라미는 ' + sum + '이고 세모 빼기 동그라미는 ' + diff + '일 때 ' + (askBig ? '세모' : '동그라미') + '는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>▲ + ● = ' + sum + '</b><br/><b>▲ − ● = ' + diff + '</b>' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [askBig ? small : big, ans + 10, ans > 10 ? ans - 10 : ans + 20]),
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '더해서 ' + sum + '이 되는 몇십 짝을 차례대로 떠올려 보세요.',
            big + ' + ' + small + ' = ' + sum + '이고, ' + big + ' − ' + small + ' = ' + diff + '이에요.',
            (askBig ? '▲' : '●') + ' = ' + ans + '이에요!'
          ],
          explanation: big + ' + ' + small + ' = ' + sum + ', ' + big + ' − ' + small + ' = ' + diff + '이므로 ▲ = ' + big + ', ● = ' + small + '입니다.',
          parentTip: '보기의 수를 넣어 두 식이 모두 맞는지 검산하는 습관을 길러 주세요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('1-2-u6', templates);
})(window);
