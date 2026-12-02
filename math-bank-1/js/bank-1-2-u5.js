/* =========================================================
   js/bank-1-2-u5.js · 1학년 2학기 5단원 [규칙 찾기] 문제은행
   - 2022 개정 1-2 교육과정 5개 전 차시 × 4단계(개념·유형·응용·심화)
   - 물체·무늬 반복(AB·ABB·AAB·ABC), 규칙 만들기, 수 배열(1·2·5·10씩 커지기/작아지기),
     수 배열표(hundred-chart), 복합 규칙·□ 구하기
   - 선행 금지: 등차 외의 복잡한 규칙, 곱셈(×)·나눗셈(÷)·곱셈표, 100 초과 수 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  MathBank.curriculum.registerUnit({
    id: '1-2-u5',
    semester: '1-2',
    semesterLabel: '1학년 2학기',
    num: 5,
    title: '규칙 찾기',
    shortTitle: '5. 규칙 찾기',
    emoji: '🔁',
    pages: '2학기 교과서 · 수학익힘 참고',
    theme: { main: '#10B981', dark: '#047857', soft: '#ECFDF5', border: '#6EE7B7', light: '#D1FAE5' },
    summary: '물체와 무늬, 수 배열, 수 배열표에서 규칙을 찾고 이어 가거나 만들어 보아요.',
    forbidden: '변화하는 규칙(등차) 외의 복잡한 규칙·곱셈표 금지',
    ready: true,
    phase: 1,
    unitConcept: {
      title: '규칙 찾기 핵심 정리',
      points: [
        '그림이나 모양이 <b>일정한 순서로 되풀이</b>되는 것을 찾으면 다음에 올 것을 알 수 있어요. (예: ○, △, ○, △…)',
        '수 배열은 <b>1씩, 2씩, 5씩, 10씩</b> 커지거나 거꾸로 작아지는 규칙을 찾아 빈칸을 채워요.',
        '1부터 100까지의 <b>수 배열표</b>에서는 오른쪽으로 갈수록 <b>1씩</b>, 아래로 내려갈수록 <b>10씩</b> 커져요.'
      ],
      example: {
        q: '수 배열 15, 20, 25, □, 35에서 □ 안에 알맞은 수는?',
        step: '15 → 20 → 25처럼 오른쪽으로 갈수록 5씩 커지는 규칙이에요.',
        a: '30'
      }
    },
    lessons: [
      {
        id: '1-2-u5-l1',
        order: 1,
        title: '규칙을 찾아볼까요',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '물체나 무늬가 되풀이되는 마디를 찾아 다음에 올 것을 알아맞혀요.',
        concept: {
          bullets: [
            '무늬나 그림을 앞에서부터 살펴보며 <b>어디서부터 다시 반복되는지</b> 묶어 보아요.',
            '<b>두 개씩(○, △)</b> 또는 <b>세 개씩(○, △, △ / ○, △, □)</b> 반복되는 규칙이 있어요.'
          ],
          exampleQ: '사과, 별, 별, 사과, 별, 별, 사과, (?)에서 (?)에 알맞은 그림은?',
          exampleSteps: [
            '‘사과, 별, 별’ 3개가 계속 반복돼요.',
            '사과 다음에는 별이 와야 해요.'
          ],
          exampleA: '별'
        }
      },
      {
        id: '1-2-u5-l2',
        order: 2,
        title: '규칙을 만들어 볼까요',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '정해진 규칙에 맞게 빈칸을 채우거나 나만의 반복 규칙을 만들어요.',
        concept: {
          bullets: [
            '규칙을 만들 때는 <b>반복되는 마디</b>를 정한 뒤, 순서가 바뀌지 않게 이어 놓아요.',
            '규칙에 맞지 않는 곳을 찾을 때는 반복되는 마디를 하나씩 짚어 보며 다른 곳을 찾아요.'
          ],
          exampleQ: '○, △, □, ○, △, □, ㉠, ㉡, □ 에서 ㉠과 ㉡은 무엇일까요?',
          exampleSteps: [
            '‘○, △, □’ 3개가 반복되는 규칙이에요.',
            '따라서 ㉠은 ○, ㉡은 △이에요.'
          ],
          exampleA: '○, △'
        }
      },
      {
        id: '1-2-u5-l3',
        order: 3,
        title: '수 배열에서 규칙을 찾아볼까요',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '1씩, 2씩, 5씩, 10씩 커지거나 작아지는 수 배열의 규칙을 찾아요.',
        concept: {
          bullets: [
            '이웃한 두 수의 차이를 구해 <b>몇씩 커지는지</b> 또는 <b>몇씩 작아지는지</b> 찾아요.',
            '예: 12, 14, 16, 18은 <b>2씩 커지는</b> 규칙, 50, 40, 30, 20은 <b>10씩 작아지는</b> 규칙이에요.'
          ],
          exampleQ: '45, 40, 35, □, 25에서 □에 알맞은 수는?',
          exampleSteps: [
            '45에서 40, 40에서 35로 5씩 작아지고 있어요.',
            '35보다 5 작은 수는 30이에요.'
          ],
          exampleA: '30'
        }
      },
      {
        id: '1-2-u5-l4',
        order: 4,
        title: '수 배열표에서 규칙을 찾아볼까요',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '수 배열표의 가로, 세로, 대각선 방향에 숨어 있는 수의 규칙을 찾아요.',
        concept: {
          bullets: [
            '가로줄에서는 오른쪽으로 갈수록 <b>1씩 커지고</b>, 세로줄에서는 아래로 갈수록 <b>10씩 커져요</b>.',
            '오른쪽 아래 대각선(↘)으로는 <b>11씩 커지고</b>, 왼쪽 아래 대각선(↙)으로는 <b>9씩 커져요</b>.'
          ],
          exampleQ: '수 배열표에서 24의 바로 아래 칸에 있는 수는 얼마일까요?',
          exampleSteps: [
            '아래로 한 칸 내려갈수록 10씩 커져요.',
            '24 + 10 = 34예요.'
          ],
          exampleA: '34'
        }
      },
      {
        id: '1-2-u5-l5',
        order: 5,
        title: '규칙 찾기 문제를 해결해 볼까요',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '모양과 수의 복합 규칙을 해석하고, 규칙을 이용해 □의 값을 구해요.',
        concept: {
          bullets: [
            '모양 규칙과 색깔(또는 수) 규칙이 함께 있을 때는 <b>하나씩 따로</b> 규칙을 찾아요.',
            '규칙을 이용해 빈칸의 수를 먼저 구한 뒤, 더하거나 빼서 문제를 해결해요.'
          ],
          exampleQ: '○(2), △(4), ○(6), △(8), ○(□)에서 □에 알맞은 수는?',
          exampleSteps: [
            '수는 2, 4, 6, 8로 2씩 커지고 있어요.',
            '8보다 2 큰 수는 10이에요.'
          ],
          exampleA: '10'
        }
      }
    ]
  });

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린', '시율'];

  const ICON_LIST = [
    { kind: 'apple', name: '사과' },
    { kind: 'strawberry', name: '딸기' },
    { kind: 'carrot', name: '당근' },
    { kind: 'cookie', name: '쿠키' },
    { kind: 'candy', name: '사탕' },
    { kind: 'star', name: '별' },
    { kind: 'heart', name: '하트' },
    { kind: 'ball', name: '공' },
    { kind: 'pencil', name: '연필' },
    { kind: 'cup', name: '컵' },
    { kind: 'duck', name: '오리' },
    { kind: 'fish', name: '물고기' },
    { kind: 'bear', name: '곰' },
    { kind: 'rabbit', name: '토끼' },
    { kind: 'butterfly', name: '나비' },
    { kind: 'flower', name: '꽃' },
    { kind: 'car', name: '자동차' }
  ];

  const PAT_SHAPES = [
    { shape: 'circle', name: '동그라미', sym: '○' },
    { shape: 'triangle', name: '세모', sym: '△' },
    { shape: 'square', name: '네모', sym: '□' },
    { shape: 'star', name: '별', sym: '★' },
    { shape: 'heart', name: '하트', sym: '♥' },
    { shape: 'diamond', name: '마름모', sym: '◆' }
  ];

  const PAT_COLORS = [
    { hex: '#EF4444', name: '빨간', colorName: '빨간색' },
    { hex: '#3B82F6', name: '파란', colorName: '파란색' },
    { hex: '#FACC15', name: '노란', colorName: '노란색' },
    { hex: '#10B981', name: '초록', colorName: '초록색' },
    { hex: '#8B5CF6', name: '보라', colorName: '보라색' }
  ];

  function uniqueChoices(rng, correct, candidates) {
    const set = [String(correct)];
    candidates.forEach(function (c) {
      const s = String(c);
      if (s && set.indexOf(s) === -1 && set.length < 4) set.push(s);
    });
    return rng.shuffle(set);
  }

  function josa(word, pair) {
    return ko.j(word, pair);
  }

  function w(word, pair) {
    return ko.w(word, pair);
  }

  const templates = [
    /* ======================== 1차시: 규칙을 찾아볼까요 ======================== */
    {
      id: 'u12_5_lv1_icon_ab_next',
      lessonIds: ['1-2-u5-l1'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const picked = rng.sample(ICON_LIST, 4);
        const a = picked[0], b = picked[1], c = picked[2], d = picked[3];
        const items = [a.kind, b.kind, a.kind, b.kind, a.kind, b.kind, { blank: true, mark: '?' }];
        const ans = a.name;
        const choices = uniqueChoices(rng, ans, [b.name, c.name, d.name]);
        return {
          fp: 'u12_5_l1_ab_' + a.kind + '_' + b.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l1',
          sourceTag: '교과서 개념',
          prompt: '규칙을 찾아 <b>?</b>에 알맞은 그림을 골라 보세요.',
          speechText: a.name + ', ' + b.name + ', ' + a.name + ', ' + b.name + ', ' + a.name + ', ' + b.name + ' 다음에는 무엇이 올까요?',
          visual: { type: 'icon-strip', items: items },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          hints: [
            '앞에서부터 어떤 두 그림이 번갈아 나오는지 찾아보세요.',
            a.name + '와 ' + b.name + ' 두 그림이 계속 반복되고 있어요.',
            b.name + ' 다음이므로 ' + ans + '예요!'
          ],
          explanation: '‘' + a.name + ' → ' + b.name + '’가 반복되는 규칙이므로 ?에는 ' + ans + josa(ans, '이/가') + ' 옵니다.',
          parentTip: '아이와 함께 손가락으로 두 개씩 묶어 보며 반복되는 마디를 소리 내어 읽게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_5_lv1_pat_ab_next',
      lessonIds: ['1-2-u5-l1'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const sh = rng.sample(PAT_SHAPES, 4);
        const cols = rng.sample(PAT_COLORS, 2);
        const a = { shape: sh[0].shape, color: cols[0].hex, label: cols[0].name + ' ' + sh[0].name };
        const b = { shape: sh[1].shape, color: cols[1].hex, label: cols[1].name + ' ' + sh[1].name };
        const endWithA = rng.bool();
        const items = endWithA
          ? [a, b, a, b, a, b, { blank: true, mark: '?' }]
          : [a, b, a, b, a, b, a, { blank: true, mark: '?' }];
        const ans = endWithA ? a.label : b.label;
        const otherLabel = endWithA ? b.label : a.label;
        const c3 = cols[0].name + ' ' + sh[2].name;
        const c4 = cols[1].name + ' ' + sh[3].name;
        const choices = uniqueChoices(rng, ans, [otherLabel, c3, c4]);
        return {
          fp: 'u12_5_l1_pab_' + sh[0].shape + '_' + sh[1].shape + '_' + cols[0].hex + '_' + (endWithA ? 'a' : 'b'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l1',
          sourceTag: '교과서 개념',
          prompt: '모양과 색깔의 규칙을 찾아 <b>?</b>에 알맞은 것을 골라 보세요.',
          speechText: a.label + '와 ' + b.label + '가 반복될 때 물음표 자리에 알맞은 것은 무엇인가요?',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          hints: [
            '두 가지 모양이 번갈아 가며 나오고 있어요.',
            '‘' + a.label + ' → ' + b.label + '’ 순서가 반복돼요.',
            '바로 앞이 ' + otherLabel + '이므로 다음은 ' + ans + '이에요!'
          ],
          explanation: '‘' + a.label + ' → ' + b.label + '’가 반복되므로 ?에는 ' + ans + josa(ans, '이/가') + ' 들어갑니다.',
          parentTip: '모양만 보거나 색깔만 보아도 규칙을 찾을 수 있다는 점을 함께 짚어 주세요.'
        };
      }
    },
    {
      id: 'u12_5_lv1_icon_rule_unit',
      lessonIds: ['1-2-u5-l1'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const picked = rng.sample(ICON_LIST, 3);
        const a = picked[0], b = picked[1], c = picked[2];
        const kind = rng.pick(['AB', 'ABB', 'AAB', 'ABC']);
        let items, ans, cand;
        if (kind === 'AB') {
          items = [a.kind, b.kind, a.kind, b.kind, a.kind, b.kind];
          ans = a.name + ' → ' + b.name;
          cand = [b.name + ' → ' + a.name, a.name + ' → ' + b.name + ' → ' + b.name, a.name + ' → ' + a.name + ' → ' + b.name];
        } else if (kind === 'ABB') {
          items = [a.kind, b.kind, b.kind, a.kind, b.kind, b.kind, a.kind, b.kind, b.kind];
          ans = a.name + ' → ' + b.name + ' → ' + b.name;
          cand = [a.name + ' → ' + b.name, a.name + ' → ' + a.name + ' → ' + b.name, b.name + ' → ' + a.name + ' → ' + b.name];
        } else if (kind === 'AAB') {
          items = [a.kind, a.kind, b.kind, a.kind, a.kind, b.kind, a.kind, a.kind, b.kind];
          ans = a.name + ' → ' + a.name + ' → ' + b.name;
          cand = [a.name + ' → ' + b.name + ' → ' + b.name, a.name + ' → ' + b.name, b.name + ' → ' + a.name + ' → ' + a.name];
        } else {
          items = [a.kind, b.kind, c.kind, a.kind, b.kind, c.kind];
          ans = a.name + ' → ' + b.name + ' → ' + c.name;
          cand = [a.name + ' → ' + b.name, b.name + ' → ' + c.name + ' → ' + a.name, a.name + ' → ' + c.name + ' → ' + b.name];
        }
        const choices = uniqueChoices(rng, ans, cand);
        return {
          fp: 'u12_5_l1_ru_' + kind + '_' + a.kind + '_' + b.kind + (kind === 'ABC' ? '_' + c.kind : ''),
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l1',
          sourceTag: '교과서 개념',
          prompt: '그림을 보고 <b>반복되는 한 묶음</b>을 바르게 찾은 것을 고르세요.',
          speechText: '그림에서 계속 반복되는 한 묶음은 무엇인가요?',
          visual: { type: 'icon-strip', items: items },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          hints: [
            '맨 앞의 그림 ' + a.name + '부터 시작해서 다시 ' + a.name + josa(a.name, '이/가') + ' 나올 때까지 끊어 보세요.',
            '몇 개씩 묶으면 똑같은 순서가 반복되나요?',
            '‘' + ans + '’이 한 묶음으로 계속 반복돼요!'
          ],
          explanation: '앞에서부터 차례대로 묶어 보면 ‘' + ans + '’이 반복되는 규칙입니다.',
          parentTip: '반복되는 첫 마디에 동그라미를 쳐 보는 연습을 하면 규칙 찾기가 쉬워져요.'
        };
      }
    },
    {
      id: 'u12_5_lv2_icon_abb_aab_next',
      lessonIds: ['1-2-u5-l1'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const picked = rng.sample(ICON_LIST, 4);
        const a = picked[0], b = picked[1], c = picked[2], d = picked[3];
        const mode = rng.pick(['ABB_last', 'ABB_mid', 'AAB_last', 'AAB_mid']);
        let items, ans;
        if (mode === 'ABB_last') {
          items = [a.kind, b.kind, b.kind, a.kind, b.kind, b.kind, a.kind, b.kind, { blank: true, mark: '?' }];
          ans = b.name;
        } else if (mode === 'ABB_mid') {
          items = [a.kind, b.kind, b.kind, a.kind, b.kind, b.kind, { blank: true, mark: '?' }, b.kind, b.kind];
          ans = a.name;
        } else if (mode === 'AAB_last') {
          items = [a.kind, a.kind, b.kind, a.kind, a.kind, b.kind, a.kind, a.kind, { blank: true, mark: '?' }];
          ans = b.name;
        } else {
          items = [a.kind, a.kind, b.kind, a.kind, a.kind, b.kind, a.kind, { blank: true, mark: '?' }, b.kind];
          ans = a.name;
        }
        const choices = uniqueChoices(rng, ans, [a.name, b.name, c.name, d.name]);
        const unitStr = mode.startsWith('ABB') ? (a.name + ', ' + b.name + ', ' + b.name) : (a.name + ', ' + a.name + ', ' + b.name);
        return {
          fp: 'u12_5_l1_abbaab_' + mode + '_' + a.kind + '_' + b.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l1',
          sourceTag: '수학익힘 유형',
          prompt: '규칙을 찾아 <b>?</b>에 들어갈 알맞은 그림을 고르세요.',
          speechText: '그림의 반복 규칙을 찾아 물음표 자리에 들어갈 그림을 고르세요.',
          visual: { type: 'icon-strip', items: items },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          hints: [
            '두 개씩 반복되는지, 세 개씩 반복되는지 잘 살펴보세요.',
            '‘' + unitStr + '’ 3개가 한 묶음으로 반복돼요.',
            '한 묶음의 순서에 맞게 빈칸을 채우면 ' + ans + '이에요!'
          ],
          explanation: '‘' + unitStr + '’이 반복되므로 ?에는 ' + ans + josa(ans, '이/가') + ' 알맞습니다.',
          parentTip: '세 개씩 반복되는 규칙(ABB, AAB)은 3칸마다 세로선을 그어 구분하면 한눈에 보여요.'
        };
      }
    },
    {
      id: 'u12_5_lv2_pat_abc_mid',
      lessonIds: ['1-2-u5-l1'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const sh = rng.sample(PAT_SHAPES, 4);
        const cols = rng.sample(PAT_COLORS, 3);
        const a = { shape: sh[0].shape, color: cols[0].hex, name: sh[0].name };
        const b = { shape: sh[1].shape, color: cols[1].hex, name: sh[1].name };
        const c = { shape: sh[2].shape, color: cols[2].hex, name: sh[2].name };
        const d = { shape: sh[3].shape, color: cols[0].hex, name: sh[3].name };
        const pos = rng.pick([6, 7, 8]); // 3번째 묶음의 0, 1, 2번째
        const base = [a, b, c, a, b, c, a, b, c];
        const target = base[pos];
        const items = base.map(function (it, idx) {
          return idx === pos ? { blank: true, mark: '?' } : { shape: it.shape, color: it.color };
        });
        const choices = uniqueChoices(rng, target.name, [a.name, b.name, c.name, d.name]);
        return {
          fp: 'u12_5_l1_pabc_' + sh[0].shape + '_' + sh[1].shape + '_' + sh[2].shape + '_' + pos,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l1',
          sourceTag: '수학익힘 유형',
          prompt: '모양의 규칙을 찾아 <b>?</b>에 알맞은 모양을 고르세요.',
          speechText: '세 가지 모양이 반복될 때 물음표 자리에 알맞은 모양은 무엇인가요?',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: choices,
          answer: target.name,
          hints: [
            '앞에서부터 3개씩 묶어 보세요.',
            '‘' + a.name + ' → ' + b.name + ' → ' + c.name + '’ 순서가 반복돼요.',
            '셋째 묶음에서 빠진 모양은 ' + target.name + '이에요!'
          ],
          explanation: '‘' + a.name + ', ' + b.name + ', ' + c.name + '’이 차례대로 반복되므로 ?에 알맞은 모양은 ' + target.name + '입니다.',
          parentTip: '세 가지 요소가 차례로 나오는 ABC 규칙은 앞의 두 묶음을 먼저 확인한 뒤 셋째 묶음을 채우게 하세요.'
        };
      }
    },
    {
      id: 'u12_5_lv2_pat_color_only',
      lessonIds: ['1-2-u5-l1'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const sh = rng.pick(PAT_SHAPES);
        const cols = rng.sample(PAT_COLORS, 4);
        const isABC = rng.bool();
        let items, ans, ruleText;
        if (isABC) {
          const c0 = { shape: sh.shape, color: cols[0].hex };
          const c1 = { shape: sh.shape, color: cols[1].hex };
          const c2 = { shape: sh.shape, color: cols[2].hex };
          items = [c0, c1, c2, c0, c1, c2, { blank: true, mark: '?' }];
          ans = cols[0].colorName;
          ruleText = cols[0].colorName + ' → ' + cols[1].colorName + ' → ' + cols[2].colorName;
        } else {
          const c0 = { shape: sh.shape, color: cols[0].hex };
          const c1 = { shape: sh.shape, color: cols[1].hex };
          items = [c0, c0, c1, c0, c0, c1, c0, c0, { blank: true, mark: '?' }];
          ans = cols[1].colorName;
          ruleText = cols[0].colorName + ' → ' + cols[0].colorName + ' → ' + cols[1].colorName;
        }
        const choices = uniqueChoices(rng, ans, [cols[0].colorName, cols[1].colorName, cols[2].colorName, cols[3].colorName]);
        return {
          fp: 'u12_5_l1_col_' + sh.shape + '_' + (isABC ? 'abc' : 'aab') + '_' + cols[0].hex + '_' + cols[1].hex + '_' + cols[2].hex,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l1',
          sourceTag: '수학익힘 유형',
          prompt: '모양은 모두 같고 <b>색깔</b>에 규칙이 있습니다. <b>?</b>에 알맞은 색깔을 고르세요.',
          speechText: '색깔 규칙을 찾아 물음표 자리에 알맞은 색깔을 고르세요.',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          hints: [
            '모양은 모두 ' + sh.name + '이니 색깔만 살펴보세요.',
            '색깔이 ‘' + ruleText + '’ 순서로 반복돼요.',
            '마지막 ? 자리에는 ' + ans + '이 와야 해요!'
          ],
          explanation: '색깔이 ‘' + ruleText + '’ 순서로 반복되므로 ?에 알맞은 색깔은 ' + ans + '입니다.',
          parentTip: '모양이 같더라도 색깔, 크기, 방향 등 다른 기준으로 규칙이 생길 수 있음을 알려 주세요.'
        };
      }
    },
    {
      id: 'u12_5_lv3_icon_nth',
      lessonIds: ['1-2-u5-l1'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const picked = rng.sample(ICON_LIST, 4);
        const a = picked[0], b = picked[1], c = picked[2], d = picked[3];
        const kind = rng.pick(['AB', 'ABB', 'AAB', 'ABC']);
        let unit, shown, unitText;
        if (kind === 'AB') {
          unit = [a, b];
          shown = [a.kind, b.kind, a.kind, b.kind, a.kind, b.kind];
          unitText = a.name + ', ' + b.name;
        } else if (kind === 'ABB') {
          unit = [a, b, b];
          shown = [a.kind, b.kind, b.kind, a.kind, b.kind, b.kind];
          unitText = a.name + ', ' + b.name + ', ' + b.name;
        } else if (kind === 'AAB') {
          unit = [a, a, b];
          shown = [a.kind, a.kind, b.kind, a.kind, a.kind, b.kind];
          unitText = a.name + ', ' + a.name + ', ' + b.name;
        } else {
          unit = [a, b, c];
          shown = [a.kind, b.kind, c.kind, a.kind, b.kind, c.kind];
          unitText = a.name + ', ' + b.name + ', ' + c.name;
        }
        const n = rng.int(9, 14);
        const ansObj = unit[(n - 1) % unit.length];
        const choices = uniqueChoices(rng, ansObj.name, [a.name, b.name, c.name, d.name]);
        return {
          fp: 'u12_5_l1_nth_' + kind + '_' + a.kind + '_' + b.kind + '_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l1',
          sourceTag: '응용',
          prompt: '규칙대로 그림을 계속 이어 붙일 때, 앞에서 <b>' + n + '째</b>에 오는 그림은 무엇일까요?',
          speechText: '규칙대로 이어 붙일 때 앞에서 ' + n + '째에 오는 그림은 무엇일까요?',
          visual: { type: 'icon-strip', items: shown },
          inputType: 'choice',
          choices: choices,
          answer: ansObj.name,
          hints: [
            '먼저 ‘' + unitText + '’처럼 반복되는 한 묶음을 찾아요.',
            unit.length + '개씩 묶어 세면 ' + n + '째는 몇 번째 묶음의 몇째인지 알 수 있어요.',
            '7째부터 차례로 짚어 보면 ' + n + '째에는 ' + ansObj.name + josa(ansObj.name, '이/가') + ' 와요!'
          ],
          explanation: '‘' + unitText + '’(' + unit.length + '개)이 반복되므로 ' + n + '째에 오는 그림은 ' + ansObj.name + '입니다.',
          parentTip: '아이가 손가락으로 6째 다음부터 7, 8, 9… 하고 세어 보며 답을 찾도록 격려해 주세요.'
        };
      }
    },
    {
      id: 'u12_5_lv4_pat_count_in_n',
      lessonIds: ['1-2-u5-l1'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const sh = rng.sample(PAT_SHAPES, 3);
        const cols = rng.sample(PAT_COLORS, 3);
        const a = { shape: sh[0].shape, color: cols[0].hex, name: sh[0].name };
        const b = { shape: sh[1].shape, color: cols[1].hex, name: sh[1].name };
        const c = { shape: sh[2].shape, color: cols[2].hex, name: sh[2].name };
        const kind = rng.pick(['ABB', 'AAB', 'ABC']);
        let unit, shown, unitText;
        if (kind === 'ABB') {
          unit = [a, b, b];
          shown = [a, b, b, a, b, b];
          unitText = a.name + ', ' + b.name + ', ' + b.name;
        } else if (kind === 'AAB') {
          unit = [a, a, b];
          shown = [a, a, b, a, a, b];
          unitText = a.name + ', ' + a.name + ', ' + b.name;
        } else {
          unit = [a, b, c];
          shown = [a, b, c, a, b, c];
          unitText = a.name + ', ' + b.name + ', ' + c.name;
        }
        const total = rng.int(9, 15);
        const target = rng.bool() ? a : b;
        let cnt = 0;
        for (let i = 0; i < total; i++) {
          if (unit[i % 3].shape === target.shape) cnt++;
        }
        return {
          fp: 'u12_5_l1_cnt_' + kind + '_' + target.shape + '_' + total,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l1',
          sourceTag: '★심화',
          prompt: '규칙에 따라 처음부터 모두 <b>' + total + '개</b>의 모양을 놓았습니다. 이 중에서 <b>' + target.name + '</b> 모양은 모두 몇 개일까요?',
          speechText: '규칙대로 처음부터 ' + total + '개를 놓았을 때 ' + target.name + ' 모양은 모두 몇 개일까요?',
          visual: { type: 'pattern-strip', items: shown.map(function (it) { return { shape: it.shape, color: it.color }; }) },
          inputType: 'keypad',
          answer: String(cnt),
          answerDisplay: cnt + '개',
          answerUnit: '개',
          hints: [
            '‘' + unitText + '’ 3개가 한 묶음이에요.',
            total + '개를 3개씩 묶으면 몇 묶음이 되고 몇 개가 남는지 생각해 보세요.',
            '한 묶음마다 ' + target.name + '의 개수를 세어 합하면 모두 ' + cnt + '개예요!'
          ],
          explanation: '‘' + unitText + '’ 3개씩 반복되므로 ' + total + '개까지 놓으면 ' + target.name + ' 모양은 모두 ' + cnt + '개입니다.',
          parentTip: '3개씩 묶음을 지어 세거나, 7째부터 끝까지 모양 이름을 적으며 세어 보게 하면 좋습니다.'
        };
      }
    },
    /* ======================== 2차시: 규칙을 만들어 볼까요 ======================== */
    {
      id: 'u12_5_lv1_make_fill_one',
      lessonIds: ['1-2-u5-l2'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const picked = rng.sample(ICON_LIST, 4);
        const a = picked[0], b = picked[1], c = picked[2], d = picked[3];
        const mode = rng.pick(['AB_mid', 'AAB_mid', 'ABB_mid']);
        let base, blankIdx, unitText;
        if (mode === 'AB_mid') {
          base = [a, b, a, b, a, b, a, b];
          blankIdx = rng.pick([4, 5]);
          unitText = a.name + ', ' + b.name;
        } else if (mode === 'AAB_mid') {
          base = [a, a, b, a, a, b, a, a, b];
          blankIdx = rng.pick([3, 4, 5]);
          unitText = a.name + ', ' + a.name + ', ' + b.name;
        } else {
          base = [a, b, b, a, b, b, a, b, b];
          blankIdx = rng.pick([3, 4, 5]);
          unitText = a.name + ', ' + b.name + ', ' + b.name;
        }
        const ans = base[blankIdx].name;
        const items = base.map(function (it, idx) {
          return idx === blankIdx ? { blank: true, mark: '?' } : it.kind;
        });
        const choices = uniqueChoices(rng, ans, [a.name, b.name, c.name, d.name]);
        return {
          fp: 'u12_5_l2_fill_' + mode + '_' + a.kind + '_' + b.kind + '_' + blankIdx,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l2',
          sourceTag: '교과서 개념',
          prompt: '빈칸이 있는 줄을 보고, 규칙에 맞게 <b>?</b>에 알맞은 그림을 골라 보세요.',
          speechText: '규칙에 맞게 물음표 자리에 들어갈 그림을 골라 보세요.',
          visual: { type: 'icon-strip', items: items },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          hints: [
            '빈칸 앞과 뒤에 있는 그림을 함께 살펴보세요.',
            '‘' + unitText + '’ 순서로 반복되는 규칙이에요.',
            '빠진 자리에는 ' + ans + josa(ans, '이/가') + ' 들어가야 해요!'
          ],
          explanation: '‘' + unitText + '’이 반복되는 규칙이므로 ? 자리에 알맞은 그림은 ' + ans + '입니다.',
          parentTip: '빈칸 앞뒤의 완성된 묶음을 비교해 보면 빠진 그림을 쉽게 찾을 수 있어요.'
        };
      }
    },
    {
      id: 'u12_5_lv1_make_find_has_rule',
      lessonIds: ['1-2-u5-l2'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const sh = rng.sample(PAT_SHAPES, 3);
        const s0 = sh[0].sym, s1 = sh[1].sym, s2 = sh[2].sym;
        const ruleKind = rng.pick(['AB', 'ABB', 'AAB', 'ABC']);
        let good;
        if (ruleKind === 'AB') good = [s0, s1, s0, s1, s0, s1].join(' ');
        else if (ruleKind === 'ABB') good = [s0, s1, s1, s0, s1, s1].join(' ');
        else if (ruleKind === 'AAB') good = [s0, s0, s1, s0, s0, s1].join(' ');
        else good = [s0, s1, s2, s0, s1, s2].join(' ');

        const bad1 = [s0, s1, s0, s0, s1, s2].join(' ');
        const bad2 = [s0, s0, s1, s2, s0, s1].join(' ');
        const bad3 = [s1, s0, s1, s1, s2, s0].join(' ');
        const choices = uniqueChoices(rng, good, [bad1, bad2, bad3]);
        return {
          fp: 'u12_5_l2_hasrule_' + ruleKind + '_' + sh[0].shape + '_' + sh[1].shape + '_' + sh[2].shape,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l2',
          sourceTag: '교과서 개념',
          prompt: '다음 중 <b>일정한 규칙</b>이 있는 줄은 어느 것일까요?',
          speechText: '다음 중 일정한 규칙이 있는 줄을 골라 보세요.',
          visual: {
            type: 'formula-card',
            html: '보기 중에서 똑같은 묶음이 <b>차례대로 반복</b>되는 줄을 찾아보세요!'
          },
          inputType: 'choice',
          choices: choices,
          answer: good,
          hints: [
            '앞의 두세 개 모양이 뒤에서도 똑같이 반복되는지 확인해 보세요.',
            '규칙이 없는 줄은 중간에 모양 순서가 뒤바뀌어 있어요.',
            '‘' + good + '’만 같은 묶음이 차례대로 반복돼요!'
          ],
          explanation: '‘' + good + '’은 똑같은 묶음이 순서대로 반복되므로 일정한 규칙이 있습니다.',
          parentTip: '아이에게 직접 손으로 2개 또는 3개씩 끊어 보며 반복이 맞는지 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_5_lv2_make_two_blanks',
      lessonIds: ['1-2-u5-l2'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const sh = rng.sample(PAT_SHAPES, 3);
        const cols = rng.sample(PAT_COLORS, 3);
        const a = { shape: sh[0].shape, color: cols[0].hex, name: sh[0].name };
        const b = { shape: sh[1].shape, color: cols[1].hex, name: sh[1].name };
        const c = { shape: sh[2].shape, color: cols[2].hex, name: sh[2].name };
        const mode = rng.pick(['ABC_67', 'ABC_78', 'ABB_67', 'AAB_78']);
        let base, i1, i2, unitText;
        if (mode === 'ABC_67') {
          base = [a, b, c, a, b, c, a, b, c]; i1 = 6; i2 = 7;
          unitText = a.name + ', ' + b.name + ', ' + c.name;
        } else if (mode === 'ABC_78') {
          base = [a, b, c, a, b, c, a, b, c]; i1 = 7; i2 = 8;
          unitText = a.name + ', ' + b.name + ', ' + c.name;
        } else if (mode === 'ABB_67') {
          base = [a, b, b, a, b, b, a, b, b]; i1 = 6; i2 = 7;
          unitText = a.name + ', ' + b.name + ', ' + b.name;
        } else {
          base = [a, a, b, a, a, b, a, a, b]; i1 = 7; i2 = 8;
          unitText = a.name + ', ' + a.name + ', ' + b.name;
        }
        const items = base.map(function (it, idx) {
          if (idx === i1) return { blank: true, mark: '㉠' };
          if (idx === i2) return { blank: true, mark: '㉡' };
          return { shape: it.shape, color: it.color };
        });
        const ans = base[i1].name + ', ' + base[i2].name;
        const cand = [
          base[i2].name + ', ' + base[i1].name,
          a.name + ', ' + a.name,
          b.name + ', ' + b.name,
          c.name + ', ' + a.name
        ];
        const choices = uniqueChoices(rng, ans, cand);
        return {
          fp: 'u12_5_l2_2b_' + mode + '_' + sh[0].shape + '_' + sh[1].shape + '_' + sh[2].shape,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l2',
          sourceTag: '수학익힘 유형',
          prompt: '규칙을 이어 갈 때, <b>㉠</b>과 <b>㉡</b>에 알맞은 모양을 차례대로 고르세요.',
          speechText: '규칙을 이어 갈 때 기역과 니은에 알맞은 모양을 차례대로 고르세요.',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          hints: [
            '앞에서부터 3개씩 묶어 반복되는 마디를 찾아요.',
            '‘' + unitText + '’ 순서로 반복되고 있어요.',
            '따라서 ㉠은 ' + base[i1].name + ', ㉡은 ' + base[i2].name + '이에요!'
          ],
          explanation: '‘' + unitText + '’이 반복되므로 ㉠과 ㉡에는 차례대로 ' + ans + josa(base[i2].name, '이/가') + ' 들어갑니다.',
          parentTip: '빈칸이 2개일 때도 먼저 앞의 완성된 묶음을 기준으로 자리를 맞추면 헷갈리지 않아요.'
        };
      }
    },
    {
      id: 'u12_5_lv2_make_complete_pair',
      lessonIds: ['1-2-u5-l2'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const picked = rng.sample(ICON_LIST, 3);
        const a = picked[0], b = picked[1], c = picked[2];
        const kind = rng.pick(['ABB', 'AAB']);
        let items, ans, unitText;
        if (kind === 'ABB') {
          items = [a.kind, b.kind, b.kind, a.kind, { blank: true, mark: '?' }, { blank: true, mark: '?' }];
          ans = b.name + ', ' + b.name;
          unitText = a.name + ', ' + b.name + ', ' + b.name;
        } else {
          items = [a.kind, a.kind, b.kind, a.kind, { blank: true, mark: '?' }, { blank: true, mark: '?' }];
          ans = a.name + ', ' + b.name;
          unitText = a.name + ', ' + a.name + ', ' + b.name;
        }
        const cand = [
          a.name + ', ' + a.name,
          b.name + ', ' + a.name,
          b.name + ', ' + b.name,
          a.name + ', ' + c.name
        ];
        const choices = uniqueChoices(rng, ans, cand);
        return {
          fp: 'u12_5_l2_pair_' + kind + '_' + a.kind + '_' + b.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l2',
          sourceTag: '수학익힘 유형',
          prompt: w(name, '이/가') + ' <b>3개씩 반복</b>되는 규칙을 만들려고 합니다. 두 개의 <b>?</b>에 알맞은 그림을 차례대로 고르세요.',
          speechText: name + '가 3개씩 반복되는 규칙을 만들려고 합니다. 물음표 두 자리에 알맞은 그림을 고르세요.',
          visual: { type: 'icon-strip', items: items },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          hints: [
            '앞의 3개 그림(‘' + unitText + '’)이 한 묶음이에요.',
            '넷째 그림부터 다시 새 묶음이 시작돼요.',
            '‘' + unitText + '’이 되려면 뒤의 두 칸에는 ' + ans + josa(b.name, '이/가') + ' 와야 해요!'
          ],
          explanation: '앞의 3개 묶음 ‘' + unitText + '’과 똑같이 반복하려면 물음표 두 자리에 ' + ans + josa(b.name, '이/가') + ' 들어가야 합니다.',
          parentTip: '‘3개씩 반복’이라는 조건을 먼저 동그라미 쳐 두고 첫 묶음을 그대로 복사하게 하세요.'
        };
      }
    },
    {
      id: 'u12_5_lv2_make_odd_one_out',
      lessonIds: ['1-2-u5-l2'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const picked = rng.sample(ICON_LIST, 2);
        const a = picked[0], b = picked[1];
        const kind = rng.pick(['AB', 'ABB', 'AAB']);
        let base, wrongIdx, wrongItem, unitText;
        if (kind === 'AB') {
          base = [a, b, a, b, a, b, a, b];
          wrongIdx = rng.int(3, 6); // 4째~7째 중 1개 틀리게
          wrongItem = (base[wrongIdx] === a) ? b : a;
          unitText = a.name + ', ' + b.name;
        } else if (kind === 'ABB') {
          base = [a, b, b, a, b, b, a, b, b];
          wrongIdx = rng.int(4, 7); // 5째~8째
          wrongItem = (base[wrongIdx] === a) ? b : a;
          unitText = a.name + ', ' + b.name + ', ' + b.name;
        } else {
          base = [a, a, b, a, a, b, a, a, b];
          wrongIdx = rng.int(4, 7);
          wrongItem = (base[wrongIdx] === a) ? b : a;
          unitText = a.name + ', ' + a.name + ', ' + b.name;
        }
        const shown = base.map(function (it, idx) {
          return idx === wrongIdx ? wrongItem.kind : it.kind;
        });
        const pos = wrongIdx + 1;
        return {
          fp: 'u12_5_l2_odd_' + kind + '_' + a.kind + '_' + b.kind + '_' + pos,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l2',
          sourceTag: '수학익힘 유형',
          prompt: '규칙에 맞지 않게 <b>잘못 놓인 그림</b>은 앞에서 <b>몇째</b>일까요?',
          speechText: '규칙에 맞지 않게 잘못 놓인 그림은 앞에서 몇째인가요?',
          visual: { type: 'icon-strip', items: shown },
          inputType: 'keypad',
          answer: String(pos),
          answerDisplay: pos + '째',
          answerUnit: '째',
          hints: [
            '맨 앞의 반복 규칙은 ‘' + unitText + '’이에요.',
            '앞에서부터 한 묶음씩 짚어 가며 다른 그림이 나온 자리를 찾아요.',
            '앞에서 ' + pos + '째 그림이 ' + base[wrongIdx].name + ' 대신 ' + wrongItem.name + josa(wrongItem.name, '으로/로') + ' 잘못 놓여 있어요!'
          ],
          explanation: '‘' + unitText + '’ 규칙으로 반복될 때 ' + pos + '째에 ' + base[wrongIdx].name + josa(base[wrongIdx].name, '이/가') + ' 와야 하는데 ' + wrongItem.name + josa(wrongItem.name, '이/가') + ' 놓여 있습니다.',
          parentTip: '1째, 2째, 3째… 번호를 아래에 작게 적으면서 확인하면 실수 없이 찾을 수 있어요.'
        };
      }
    },
    {
      id: 'u12_5_lv3_make_grid_row',
      lessonIds: ['1-2-u5-l2'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const sh = rng.sample(PAT_SHAPES, 4);
        const cols = rng.sample(PAT_COLORS, 3);
        const a = { shape: sh[0].shape, color: cols[0].hex, name: sh[0].name };
        const b = { shape: sh[1].shape, color: cols[1].hex, name: sh[1].name };
        const c = { shape: sh[2].shape, color: cols[2].hex, name: sh[2].name };
        const d = { shape: sh[3].shape, color: cols[0].hex, name: sh[3].name };
        // 3x4 격자: 각 행이 1칸씩 밀리는 ABC 규칙 (A B C A / B C A B / C A B C)
        const shift = rng.pick([0, 1]);
        const full = shift === 0
          ? [[a, b, c, a], [b, c, a, b], [c, a, b, c]]
          : [[a, b, c, a], [c, a, b, c], [b, c, a, b]];
        const br = rng.int(1, 2);
        const bc = rng.int(1, 3);
        const target = full[br][bc];
        const grid = full.map(function (row, r) {
          return row.map(function (cell, col) {
            if (r === br && col === bc) return { blank: true, mark: '★' };
            return { shape: cell.shape, color: cell.color };
          });
        });
        const choices = uniqueChoices(rng, target.name, [a.name, b.name, c.name, d.name]);
        return {
          fp: 'u12_5_l2_grid_' + shift + '_' + sh[0].shape + '_' + sh[1].shape + '_' + sh[2].shape + '_' + br + '_' + bc,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l2',
          sourceTag: '응용',
          prompt: '가로줄마다 <b>' + a.name + ' → ' + b.name + ' → ' + c.name + '</b> 순서가 반복됩니다. <b>★</b>에 알맞은 모양을 고르세요.',
          speechText: '가로줄마다 세 모양이 순서대로 반복될 때 별 표시에 알맞은 모양을 고르세요.',
          visual: { type: 'pattern-grid', grid: grid },
          inputType: 'choice',
          choices: choices,
          answer: target.name,
          hints: [
            '★가 들어 있는 가로줄만 따로 떼어 살펴보세요.',
            '‘' + a.name + ' → ' + b.name + ' → ' + c.name + '’ 순서로 이어져야 해요.',
            '★ 자리에는 ' + target.name + josa(target.name, '이/가') + ' 알맞아요!'
          ],
          explanation: '각 가로줄이 ‘' + a.name + ' → ' + b.name + ' → ' + c.name + '’ 순서로 이어지므로 ★에는 ' + target.name + josa(target.name, '이/가') + ' 들어갑니다.',
          parentTip: '표 모양의 규칙 문제는 ★가 있는 줄(가로 또는 세로) 한 줄에만 집중해서 보도록 도와주세요.'
        };
      }
    },
    {
      id: 'u12_5_lv3_make_same_rule',
      lessonIds: ['1-2-u5-l2'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const picked = rng.sample(ICON_LIST, 3);
        const a = picked[0], b = picked[1], c = picked[2];
        const kind = rng.pick(['AB', 'ABB', 'AAB', 'ABC']);
        let shown;
        if (kind === 'AB') shown = [a.kind, b.kind, a.kind, b.kind, a.kind, b.kind];
        else if (kind === 'ABB') shown = [a.kind, b.kind, b.kind, a.kind, b.kind, b.kind];
        else if (kind === 'AAB') shown = [a.kind, a.kind, b.kind, a.kind, a.kind, b.kind];
        else shown = [a.kind, b.kind, c.kind, a.kind, b.kind, c.kind];

        const syms = rng.sample(['○', '△', '□', '★'], 3);
        const x = syms[0], y = syms[1], z = syms[2];
        const mapPat = {
          AB: [x, y, x, y, x, y].join(' '),
          ABB: [x, y, y, x, y, y].join(' '),
          AAB: [x, x, y, x, x, y].join(' '),
          ABC: [x, y, z, x, y, z].join(' ')
        };
        const ans = mapPat[kind];
        const cand = Object.keys(mapPat).filter(function (k) { return k !== kind; }).map(function (k) { return mapPat[k]; });
        const choices = uniqueChoices(rng, ans, cand);
        const descMap = { AB: '2개씩 번갈아 반복', ABB: '1개, 2개씩 반복', AAB: '2개, 1개씩 반복', ABC: '서로 다른 3개가 반복' };
        return {
          fp: 'u12_5_l2_same_' + kind + '_' + a.kind + '_' + b.kind + '_' + syms[0],
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l2',
          sourceTag: '응용',
          prompt: '다음 그림의 규칙과 <b>같은 규칙</b>으로 만든 것을 골라 보세요.',
          speechText: '주어진 그림의 규칙과 같은 규칙으로 만든 것을 골라 보세요.',
          visual: { type: 'icon-strip', items: shown },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          hints: [
            '그림은 다르지만 반복되는 모양(짜임새)이 같은 것을 찾아요.',
            '주어진 그림은 ‘' + descMap[kind] + '’되는 규칙이에요.',
            '같은 규칙으로 만든 것은 ‘' + ans + '’이에요!'
          ],
          explanation: '주어진 그림과 같이 ‘' + descMap[kind] + '’되는 규칙을 가진 것은 ‘' + ans + '’입니다.',
          parentTip: '그림을 ‘가, 나’ 또는 ‘1, 2’로 바꾸어 말해 보면 서로 다른 그림에서도 같은 규칙을 찾을 수 있어요.'
        };
      }
    },
    {
      id: 'u12_5_lv4_make_how_many_more',
      lessonIds: ['1-2-u5-l2', '1-2-u5-l1'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const picked = rng.sample(ICON_LIST, 2);
        const a = picked[0], b = picked[1];
        const kind = rng.pick(['ABB', 'AAB']);
        const unit = kind === 'ABB' ? [a, b, b] : [a, a, b];
        const unitText = kind === 'ABB' ? (a.name + ', ' + b.name + ', ' + b.name) : (a.name + ', ' + a.name + ', ' + b.name);
        const currentLen = rng.int(5, 6);
        const targetLen = rng.pick([9, 10, 11, 12]);
        const shown = [];
        for (let i = 0; i < currentLen; i++) shown.push(unit[i % 3].kind);
        const askTarget = rng.bool() ? a : b;
        let more = 0;
        for (let i = currentLen; i < targetLen; i++) {
          if (unit[i % 3] === askTarget) more++;
        }
        return {
          fp: 'u12_5_l2_more_' + kind + '_' + a.kind + '_' + b.kind + '_' + currentLen + '_' + targetLen + '_' + (askTarget === a ? 'a' : 'b'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l2',
          sourceTag: '★심화',
          prompt: '규칙대로 그림을 이어 붙여서 모두 <b>' + targetLen + '개</b>를 만들려고 합니다. 지금 ' + currentLen + '개까지 붙였다면, 앞으로 <b>' + askTarget.name + '</b>' + josa(askTarget.name, '은/는') + ' 몇 개 더 필요할까요?',
          speechText: '규칙대로 모두 ' + targetLen + '개를 만들려고 합니다. 지금 ' + currentLen + '개까지 붙였다면 앞으로 ' + askTarget.name + '는 몇 개 더 필요할까요?',
          visual: { type: 'icon-strip', items: shown },
          inputType: 'keypad',
          answer: String(more),
          answerDisplay: more + '개',
          answerUnit: '개',
          hints: [
            '‘' + unitText + '’ 3개씩 반복되는 규칙이에요.',
            (currentLen + 1) + '째부터 ' + targetLen + '째까지 어떤 그림이 오는지 차례로 써 보세요.',
            '새로 붙이는 그림 중 ' + askTarget.name + josa(askTarget.name, '은/는') + ' 모두 ' + more + '개예요!'
          ],
          explanation: (currentLen + 1) + '째부터 ' + targetLen + '째까지 규칙에 맞게 이어 붙이면 ' + askTarget.name + josa(askTarget.name, '은/는') + ' ' + more + '개 더 필요합니다.',
          parentTip: '남은 칸 수(' + (targetLen - currentLen) + '칸)를 빈 네모로 그려 보고 그 안에 그림 이름을 채우게 해 보세요.'
        };
      }
    },

    /* ======================== 3차시: 수 배열에서 규칙을 찾아볼까요 ======================== */
    {
      id: 'u12_5_lv1_num_up_1_2',
      lessonIds: ['1-2-u5-l3'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const step = rng.pick([1, 2]);
        const start = step === 1 ? rng.int(11, 85) : rng.int(4, 70);
        const cells = [start, start + step, start + step * 2, start + step * 3, null];
        const ans = start + step * 4;
        return {
          fp: 'u12_5_l3_up12_' + step + '_' + start,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l3',
          sourceTag: '교과서 개념',
          prompt: '수 배열의 규칙을 찾아 <b>?</b>에 알맞은 수를 써넣으세요.',
          speechText: start + ', ' + (start + step) + ', ' + (start + step * 2) + ', ' + (start + step * 3) + ' 다음에 올 수는 얼마인가요?',
          visual: { type: 'number-strip', cells: cells },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            start + '에서 ' + (start + step) + '까지 수가 얼마나 커졌나요?',
            '오른쪽으로 갈수록 ' + step + '씩 커지는 규칙이에요.',
            (start + step * 3) + '보다 ' + step + ' 큰 수는 ' + ans + '이에요!'
          ],
          explanation: '오른쪽으로 갈수록 ' + step + '씩 커지는 규칙이므로 ' + (start + step * 3) + ' + ' + step + ' = ' + ans + '입니다.',
          parentTip: '이웃한 두 수 아래에 화살표(→)를 그리고 ‘+' + step + '’을 적으며 규칙을 확인하게 하세요.'
        };
      }
    },
    {
      id: 'u12_5_lv1_num_up_5_10',
      lessonIds: ['1-2-u5-l3'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const step = rng.pick([5, 10]);
        const start = step === 5 ? rng.int(1, 14) * 5 : rng.int(1, 5) * 10 + rng.pick([0, 2, 3, 5, 7]);
        const cells = [start, start + step, start + step * 2, start + step * 3, null];
        const ans = start + step * 4;
        return {
          fp: 'u12_5_l3_up510_' + step + '_' + start,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l3',
          sourceTag: '교과서 개념',
          prompt: '수 배열의 규칙을 찾아 <b>?</b>에 알맞은 수를 구해 보세요.',
          speechText: start + ', ' + (start + step) + ', ' + (start + step * 2) + ', ' + (start + step * 3) + ' 다음에 올 수는 얼마인가요?',
          visual: { type: 'number-strip', cells: cells, shape: 'circle' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '수들이 몇씩 뛰어 세며 커지고 있는지 살펴보세요.',
            '오른쪽으로 갈수록 ' + step + '씩 커지는 규칙이에요.',
            (start + step * 3) + ' + ' + step + ' = ' + ans + '이에요!'
          ],
          explanation: step + '씩 커지는 규칙이므로 ' + (start + step * 3) + ' 다음 수는 ' + ans + '입니다.',
          parentTip: '10씩 커질 때는 십의 자리 숫자만 1씩 커지고 일의 자리는 그대로임을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u12_5_lv1_num_rule_step',
      lessonIds: ['1-2-u5-l3'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const dir = rng.bool() ? 1 : -1;
        const step = rng.pick([1, 2, 5, 10]);
        const start = dir === 1 ? rng.int(5, 50) : rng.int(45, 95);
        const ticks = [];
        for (let i = 0; i < 5; i++) {
          ticks.push({ label: String(start + dir * step * i) });
        }
        const dirWord = dir === 1 ? '커지는' : '작아지는';
        const ans = step + '씩 ' + dirWord + ' 규칙';
        const otherDir = dir === 1 ? '작아지는' : '커지는';
        const otherStep = step === 2 ? 5 : step === 5 ? 2 : step === 10 ? 5 : 2;
        const choices = uniqueChoices(rng, ans, [
          step + '씩 ' + otherDir + ' 규칙',
          otherStep + '씩 ' + dirWord + ' 규칙',
          otherStep + '씩 ' + otherDir + ' 규칙'
        ]);
        return {
          fp: 'u12_5_l3_step_' + dir + '_' + step + '_' + start,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l3',
          sourceTag: '교과서 개념',
          prompt: '수직선에 놓인 수들을 왼쪽에서 오른쪽으로 볼 때, 어떤 규칙이 있나요?',
          speechText: '수직선의 수들을 왼쪽에서 오른쪽으로 볼 때 어떤 규칙이 있는지 골라 보세요.',
          visual: { type: 'number-line', ticks: ticks },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          hints: [
            '왼쪽에서 오른쪽으로 갈수록 수가 커지는지, 작아지는지 먼저 보세요.',
            '앞의 두 수 ' + ticks[0].label + '과 ' + ticks[1].label + '의 차이는 ' + step + '이에요.',
            '따라서 ' + ans + '이에요!'
          ],
          explanation: '왼쪽에서 오른쪽으로 갈수록 ' + step + '씩 ' + dirWord + ' 규칙입니다.',
          parentTip: '‘커지는지/작아지는지’ 방향을 먼저 정하고, ‘얼마씩’ 변하는지 차례로 찾게 하세요.'
        };
      }
    },
    {
      id: 'u12_5_lv2_num_down',
      lessonIds: ['1-2-u5-l3'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const step = rng.pick([1, 2, 5, 10]);
        const start = step === 10 ? rng.int(5, 9) * 10 + rng.int(0, 9) : rng.int(35, 95);
        const cells = [];
        for (let i = 0; i < 5; i++) cells.push(start - step * i);
        const blankIdx = rng.pick([2, 3, 4]);
        const ans = cells[blankIdx];
        const shown = cells.map(function (v, idx) { return idx === blankIdx ? null : v; });
        return {
          fp: 'u12_5_l3_dn_' + step + '_' + start + '_' + blankIdx,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l3',
          sourceTag: '수학익힘 유형',
          prompt: '거꾸로 작아지는 수 배열의 규칙을 찾아 <b>?</b>에 알맞은 수를 구해 보세요.',
          speechText: '거꾸로 작아지는 수 배열에서 물음표 자리에 알맞은 수는 얼마인가요?',
          visual: { type: 'number-strip', cells: shown },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '앞의 두 수 ' + cells[0] + '에서 ' + cells[1] + '로 얼마나 작아졌나요?',
            '오른쪽으로 갈수록 ' + step + '씩 작아지는 규칙이에요.',
            cells[blankIdx - 1] + ' − ' + step + ' = ' + ans + '이에요!'
          ],
          explanation: '오른쪽으로 갈수록 ' + step + '씩 작아지므로 ' + cells[blankIdx - 1] + '보다 ' + step + ' 작은 수는 ' + ans + '입니다.',
          parentTip: '거꾸로 세기(뺄셈)가 헷갈릴 때는 빈칸 오른쪽 수에서 ' + step + '을 거꾸로 더해 검산해 보게 하세요.'
        };
      }
    },
    {
      id: 'u12_5_lv2_num_line_mid',
      lessonIds: ['1-2-u5-l3'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const dir = rng.bool() ? 1 : -1;
        const step = rng.pick([2, 5, 10]);
        const start = dir === 1 ? rng.int(6, 45) : rng.int(55, 96);
        const blankIdx = rng.pick([2, 3]);
        const vals = [];
        for (let i = 0; i < 5; i++) vals.push(start + dir * step * i);
        const ans = vals[blankIdx];
        const ticks = vals.map(function (v, idx) {
          return idx === blankIdx ? { label: '?', blank: true, highlight: true } : { label: String(v) };
        });
        const dirWord = dir === 1 ? '커지는' : '작아지는';
        return {
          fp: 'u12_5_l3_nlm_' + dir + '_' + step + '_' + start + '_' + blankIdx,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l3',
          sourceTag: '수학익힘 유형',
          prompt: '수직선의 규칙을 보고 색칠된 빈칸에 알맞은 수를 써넣으세요.',
          speechText: '수직선에서 빈칸에 알맞은 수는 얼마인가요?',
          visual: { type: 'number-line', ticks: ticks },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            vals[0] + '에서 ' + vals[1] + '로 변할 때의 규칙을 찾아요.',
            '오른쪽으로 한 칸 갈 때마다 ' + step + '씩 ' + dirWord + ' 규칙이에요.',
            vals[blankIdx - 1] + (dir === 1 ? ' + ' : ' − ') + step + ' = ' + ans + '이에요!'
          ],
          explanation: step + '씩 ' + dirWord + ' 수직선이므로 빈칸에 알맞은 수는 ' + ans + '입니다.',
          parentTip: '빈칸 왼쪽과 오른쪽 수를 모두 이용해 맞는지 두 번 확인하면 정확도가 높아져요.'
        };
      }
    },
    {
      id: 'u12_5_lv2_num_jump_next',
      lessonIds: ['1-2-u5-l3'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const step = rng.pick([2, 5, 10]);
        const start = rng.int(10, 45);
        const vals = [start, start + step, start + step * 2, start + step * 3, start + step * 4];
        const ticks = vals.map(function (v, idx) {
          return idx >= 3 ? { label: '?', blank: true, highlight: idx === 4 } : { label: String(v) };
        });
        const jumps = [
          { fromIdx: 0, toIdx: 1, label: '+' + step },
          { fromIdx: 1, toIdx: 2, label: '+' + step },
          { fromIdx: 2, toIdx: 3, label: '+' + step },
          { fromIdx: 3, toIdx: 4, label: '+' + step }
        ];
        const ans = vals[4];
        return {
          fp: 'u12_5_l3_jmp_' + step + '_' + start,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l3',
          sourceTag: '수학익힘 유형',
          prompt: '수직선에서 화살표 규칙대로 뛰어 셀 때, <b>마지막 색칠된 곳</b>의 수는 얼마일까요?',
          speechText: start + '에서 ' + step + '씩 4번 뛰어 센 수는 얼마인가요?',
          visual: { type: 'number-line', ticks: ticks, jumps: jumps },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            start + '에서 시작해 ' + step + '씩 2번 더 뛰어 세어야 해요.',
            '세 번째 칸은 ' + vals[2] + ' + ' + step + ' = ' + vals[3] + '이에요.',
            vals[3] + '에서 ' + step + '을 한 번 더하면 ' + ans + '이에요!'
          ],
          explanation: vals[2] + '에서 ' + step + '씩 두 번 뛰어 세면 ' + vals[3] + ', ' + ans + '입니다.',
          parentTip: '가운데 빈칸(' + vals[3] + ')을 먼저 구해 적어 둔 뒤 마지막 칸을 계산하게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_5_lv3_num_two_blanks_sum',
      lessonIds: ['1-2-u5-l3'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const step = rng.pick([2, 5, 10]);
        const start = step === 10 ? rng.int(1, 3) * 10 + rng.int(0, 4) : rng.int(3, 25);
        const vals = [];
        for (let i = 0; i < 6; i++) vals.push(start + step * i);
        // 1번(idx1)과 4번(idx4) 빈칸 → 합이 두 자리 이내
        const i1 = 1, i2 = 4;
        const sum = vals[i1] + vals[i2];
        const shown = vals.map(function (v, idx) {
          if (idx === i1 || idx === i2) return null;
          return v;
        });
        return {
          fp: 'u12_5_l3_2bsum_' + step + '_' + start,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l3',
          sourceTag: '응용',
          prompt: '규칙을 찾아 <b>두 개의 ?</b>에 들어갈 수를 각각 구한 뒤, 두 수의 <b>합</b>을 구해 보세요.',
          speechText: '수 배열의 규칙을 찾아 두 빈칸에 들어갈 수의 합을 구해 보세요.',
          visual: { type: 'number-strip', cells: shown },
          inputType: 'keypad',
          answer: String(sum),
          answerDisplay: String(sum),
          hints: [
            '붙어 있는 세 번째 수(' + vals[2] + ')와 네 번째 수(' + vals[3] + ')의 차이를 먼저 구해요.',
            step + '씩 커지는 규칙이므로 첫째 빈칸은 ' + vals[i1] + ', 둘째 빈칸은 ' + vals[i2] + '이에요.',
            '두 수를 더하면 ' + vals[i1] + ' + ' + vals[i2] + ' = ' + sum + '이에요!'
          ],
          explanation: step + '씩 커지는 규칙이므로 두 빈칸의 수는 ' + vals[i1] + '과 ' + vals[i2] + '이고, 합은 ' + vals[i1] + ' + ' + vals[i2] + ' = ' + sum + '입니다.',
          parentTip: '연속으로 나와 있는 숫자 2개를 먼저 찾아 규칙을 구하는 것이 핵심이에요.'
        };
      }
    },
    {
      id: 'u12_5_lv3_num_word_skip',
      lessonIds: ['1-2-u5-l3'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const step = rng.pick([2, 5, 10]);
        const first = rng.int(1, 5) * step;
        const day = rng.pick([4, 5, 6]);
        const ans = first + step * (day - 1);
        const shown = [first, first + step, first + step * 2];
        const storyPool = [
          { item: '구슬', verb: '모으고 있습니다', unit: '개' },
          { item: '사탕', verb: '담고 있습니다', unit: '개' },
          { item: '딱지', verb: '모으고 있습니다', unit: '장' }
        ];
        const st = rng.pick(storyPool);
        return {
          fp: 'u12_5_l3_word_' + step + '_' + first + '_' + day + '_' + st.item,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l3',
          sourceTag: '응용',
          prompt: w(name, '이가/가') + ' 첫째 날에 ' + st.item + ' ' + first + st.unit + '를 모았고, 그다음 날부터 매일 <b>' + step + st.unit + '씩 더</b> 많아지도록 모으고 있습니다. <b>' + day + '째 날</b>에 모은 ' + st.item + '는 몇 ' + st.unit + '일까요?',
          speechText: name + '가 첫째 날에 ' + first + st.unit + '를 모으고 매일 ' + step + st.unit + '씩 더 많이 모을 때, ' + day + '째 날에는 몇 ' + st.unit + '일까요?',
          visual: { type: 'number-strip', cells: shown },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + st.unit,
          answerUnit: st.unit,
          hints: [
            '첫째 날 ' + shown[0] + ', 둘째 날 ' + shown[1] + ', 셋째 날 ' + shown[2] + '로 ' + step + '씩 커져요.',
            '셋째 날 다음부터 ' + day + '째 날까지 ' + step + '씩 계속 더해 보세요.',
            day + '째 날에는 ' + ans + st.unit + '예요!'
          ],
          explanation: first + '부터 ' + step + '씩 커지는 규칙으로 세면 ' + day + '째 날은 ' + ans + st.unit + '입니다.',
          parentTip: '글 문제를 읽고 첫째, 둘째, 셋째 날의 수를 나란히 적어 보며 풀도록 지도해 주세요.'
        };
      }
    },
    {
      id: 'u12_5_lv4_num_find_nth_term',
      lessonIds: ['1-2-u5-l3'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const step = rng.pick([2, 5, 10]);
        const start = step === 10 ? rng.int(1, 3) * 10 + rng.int(1, 9) : rng.int(5, 30);
        const nth = rng.int(6, 8);
        const ans = start + step * (nth - 1);
        const cells = [start, start + step, start + step * 2, start + step * 3];
        return {
          fp: 'u12_5_l4_nth_' + step + '_' + start + '_' + nth,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l3',
          sourceTag: '★심화',
          prompt: '다음 수 배열의 규칙대로 수를 계속 이어 쓸 때, 앞에서 <b>' + nth + '번째</b>에 오는 수는 얼마일까요?',
          speechText: start + ', ' + (start + step) + ', ' + (start + step * 2) + ', ' + (start + step * 3) + ' 규칙대로 이어 쓸 때 앞에서 ' + nth + '번째 수는 얼마인가요?',
          visual: { type: 'number-strip', cells: cells },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 몇씩 커지는지 찾아요: ' + step + '씩 커지는 규칙이에요.',
            '4번째 수가 ' + cells[3] + '이므로, 5번째부터 ' + nth + '번째까지 ' + (nth - 4) + '번 더 뛰어 세어야 해요.',
            '차례로 세어 보면 ' + nth + '번째 수는 ' + ans + '이에요!'
          ],
          explanation: step + '씩 커지는 규칙이므로 4번째 수 ' + cells[3] + '에서 ' + step + '씩 ' + (nth - 4) + '번 더 커지면 ' + ans + '입니다.',
          parentTip: '‘4번째가 ' + cells[3] + '이니 5번째, 6번째…’ 하고 순서를 적어 가며 세면 빠뜨리지 않아요.'
        };
      }
    },
    /* ======================== 4차시: 수 배열표에서 규칙을 찾아볼까요 ======================== */
    {
      id: 'u12_5_lv1_hchart_row_col_blank',
      lessonIds: ['1-2-u5-l4'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const fromList = [1, 11, 21, 31, 41, 51];
        const from = rng.pick(fromList);
        const to = from + 39; // 4줄 (40칸)
        const target = rng.int(from + 11, to - 1);
        return {
          fp: 'u12_5_l4_blank_' + from + '_' + target,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l4',
          sourceTag: '교과서 개념',
          prompt: '수 배열표에서 <b>빈칸</b>에 알맞은 수를 구해 보세요.',
          speechText: '수 배열표에서 빈칸에 알맞은 수는 얼마인가요?',
          visual: { type: 'hundred-chart', from: from, to: to, cols: 10, blanks: [target] },
          inputType: 'keypad',
          answer: String(target),
          answerDisplay: String(target),
          hints: [
            '빈칸의 바로 왼쪽 수(' + (target - 1) + ')나 바로 위쪽 수(' + (target - 10) + ')를 살펴보세요.',
            '오른쪽으로 한 칸 가면 1씩 커지고, 아래로 한 칸 가면 10씩 커져요.',
            (target - 1) + '보다 1 큰 수는 ' + target + '이에요!'
          ],
          explanation: '수 배열표에서 오른쪽으로 1씩, 아래로 10씩 커지므로 빈칸에 알맞은 수는 ' + target + '입니다.',
          parentTip: '빈칸의 왼쪽 수(+1), 오른쪽 수(−1), 위쪽 수(+10) 중 아이가 가장 편한 방향으로 확인해 보게 하세요.'
        };
      }
    },
    {
      id: 'u12_5_lv1_hchart_dir_rule',
      lessonIds: ['1-2-u5-l4'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const isRow = rng.bool();
        const from = rng.pick([1, 11, 21]);
        const to = from + 49;
        let hl, ans, dirText;
        if (isRow) {
          const rowIdx = rng.int(0, 4);
          const rowStart = from + rowIdx * 10;
          hl = [];
          for (let i = 0; i < 10; i++) hl.push(rowStart + i);
          ans = '1씩 커집니다';
          dirText = '오른쪽으로 갈수록';
        } else {
          const colIdx = rng.int(0, 9);
          hl = [];
          for (let r = 0; r < 5; r++) hl.push(from + r * 10 + colIdx);
          ans = '10씩 커집니다';
          dirText = '아래로 내려갈수록';
        }
        const choices = uniqueChoices(rng, ans, ['1씩 커집니다', '10씩 커집니다', '5씩 커집니다', '11씩 커집니다']);
        return {
          fp: 'u12_5_l4_dir_' + (isRow ? 'r' : 'c') + '_' + hl[0] + '_' + from,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l4',
          sourceTag: '교과서 개념',
          prompt: '수 배열표에서 색칠된 수들은 <b>' + dirText + '</b> 어떤 규칙이 있나요?',
          speechText: '수 배열표에서 색칠된 수들은 ' + dirText + ' 어떤 규칙이 있나요?',
          visual: { type: 'hundred-chart', from: from, to: to, cols: 10, highlight: hl },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          hints: [
            '색칠된 칸에서 이웃한 두 수 ' + hl[0] + '과 ' + hl[1] + '을 비교해 보세요.',
            hl[1] + ' − ' + hl[0] + ' = ' + (hl[1] - hl[0]) + '이에요.',
            '따라서 ' + ans + '!'
          ],
          explanation: '색칠된 수들은 ' + hl[0] + ', ' + hl[1] + ', ' + hl[2] + '… 이므로 ' + dirText + ' ' + ans + '.',
          parentTip: '가로줄은 1씩, 세로줄은 10씩 커진다는 수 배열표의 기본 성질을 익히는 문제예요.'
        };
      }
    },
    {
      id: 'u12_5_lv2_hchart_diagonal_rule',
      lessonIds: ['1-2-u5-l4'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const isRightDown = rng.bool(); // ↘ (+11) vs ↙ (+9)
        const from = rng.pick([1, 11, 21]);
        const to = from + 49;
        let hl, step;
        if (isRightDown) {
          const startCol = rng.int(0, 5);
          hl = [];
          for (let r = 0; r < 5; r++) hl.push(from + r * 10 + startCol + r);
          step = 11;
        } else {
          const startCol = rng.int(4, 9);
          hl = [];
          for (let r = 0; r < 5; r++) hl.push(from + r * 10 + startCol - r);
          step = 9;
        }
        return {
          fp: 'u12_5_l4_diag_' + step + '_' + hl[0] + '_' + from,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l4',
          sourceTag: '수학익힘 유형',
          prompt: '수 배열표에서 색칠된 수들은 아래쪽 대각선으로 내려갈수록 <b>몇씩</b> 커지나요?',
          speechText: '수 배열표에서 색칠된 수들은 아래쪽 대각선으로 내려갈수록 몇씩 커지나요?',
          visual: { type: 'hundred-chart', from: from, to: to, cols: 10, highlight: hl },
          inputType: 'keypad',
          answer: String(step),
          answerDisplay: step + '씩',
          answerUnit: '씩',
          hints: [
            '위에서부터 색칠된 두 수 ' + hl[0] + '과 ' + hl[1] + '을 비교해 보세요.',
            hl[1] + ' − ' + hl[0] + '을 계산해 보면 얼마인가요?',
            (isRightDown ? '오른쪽 아래(↘)' : '왼쪽 아래(↙)') + ' 대각선으로는 ' + step + '씩 커져요!'
          ],
          explanation: hl[0] + ' → ' + hl[1] + ' → ' + hl[2] + '… 처럼 ' + step + '씩 커지는 규칙입니다.',
          parentTip: '아래로 한 칸(+10) 가고 오른쪽(+1) 또는 왼쪽(−1)으로 한 칸 가기 때문에 11 또는 9씩 커진다고 설명해 주세요.'
        };
      }
    },
    {
      id: 'u12_5_lv2_hchart_partial_blank',
      lessonIds: ['1-2-u5-l4'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const from = rng.pick([1, 11, 21, 31]);
        const to = from + 39;
        // 3x3 십자 모양: center = from + 10*r + c (r in 1..2, c in 1..8)
        const r = rng.int(1, 2);
        const c = rng.int(1, 8);
        const center = from + r * 10 + c;
        const shown = [center - 10, center - 1, center, center + 1, center + 10];
        const blankChoice = rng.pick([center, center + 10, center - 10, center + 1]);
        return {
          fp: 'u12_5_l4_part_' + from + '_' + center + '_' + blankChoice,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l4',
          sourceTag: '수학익힘 유형',
          prompt: '수 배열표의 일부분을 보고, <b>빈칸</b>에 알맞은 수를 써넣으세요.',
          speechText: '수 배열표의 일부분을 보고 빈칸에 알맞은 수를 구해 보세요.',
          visual: { type: 'hundred-chart', from: from, to: to, cols: 10, showOnly: shown, blanks: [blankChoice] },
          inputType: 'keypad',
          answer: String(blankChoice),
          answerDisplay: String(blankChoice),
          hints: [
            '수 배열표에서 오른쪽은 +1, 왼쪽은 −1, 아래는 +10, 위는 −10이에요.',
            '빈칸 옆이나 위아래에 있는 숫자를 기준으로 세어 보세요.',
            '빈칸에 알맞은 수는 ' + blankChoice + '이에요!'
          ],
          explanation: '수 배열표의 가로(+1)·세로(+10) 규칙을 이용하면 빈칸에 알맞은 수는 ' + blankChoice + '입니다.',
          parentTip: '일부만 보이는 수 배열표는 기준이 되는 수 하나를 잡고 상하좌우로 이동하며 풀면 쉬워요.'
        };
      }
    },
    {
      id: 'u12_5_lv2_hchart_color_pattern',
      lessonIds: ['1-2-u5-l4'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const step = rng.pick([2, 5, 10]);
        const count = step === 2 ? rng.int(5, 8) : step === 5 ? rng.int(4, 7) : rng.int(3, 4);
        const start = step === 2 ? rng.pick([2, 4, 6]) : step === 5 ? rng.pick([5, 10]) : 10;
        const hl = [];
        for (let i = 0; i < count; i++) hl.push(start + step * i);
        const ans = start + step * count;
        return {
          fp: 'u12_5_l4_colp_' + step + '_' + start + '_' + count,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l4',
          sourceTag: '수학익힘 유형',
          prompt: '수 배열표에서 색칠된 수의 규칙을 찾아, <b>다음으로 색칠될 수</b>를 구해 보세요.',
          speechText: '수 배열표에서 색칠된 수들의 규칙을 찾아 다음으로 색칠될 수를 구해 보세요.',
          visual: { type: 'hundred-chart', from: 1, to: 50, cols: 10, highlight: hl },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '색칠된 수 ' + hl[0] + ', ' + hl[1] + ', ' + hl[2] + '… 이 몇씩 커지고 있나요?',
            step + '씩 뛰어 세며 색칠한 규칙이에요.',
            '가장 큰 색칠된 수 ' + hl[hl.length - 1] + '보다 ' + step + ' 큰 수는 ' + ans + '이에요!'
          ],
          explanation: step + '씩 커지는 수에 색칠했으므로 ' + hl[hl.length - 1] + ' 다음으로 색칠될 수는 ' + ans + '입니다.',
          parentTip: '색칠된 칸 사이의 건너뛴 칸 수를 세어 보면 몇씩 뛰어 세었는지 금방 알 수 있어요.'
        };
      }
    },
    {
      id: 'u12_5_lv3_hchart_neighbor_diag',
      lessonIds: ['1-2-u5-l4'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const from = rng.pick([1, 11, 21, 31]);
        const to = from + 39;
        const r = rng.int(1, 2);
        const c = rng.int(1, 8);
        const center = from + r * 10 + c;
        const mode = rng.pick(['rd', 'ld', 'ru', 'lu']);
        let given, target, desc;
        if (mode === 'rd') {
          given = center - 11; target = center; desc = '오른쪽 아래(↘)';
        } else if (mode === 'ld') {
          given = center - 9; target = center; desc = '왼쪽 아래(↙)';
        } else if (mode === 'ru') {
          given = center + 9; target = center; desc = '오른쪽 위(↗)';
        } else {
          given = center + 11; target = center; desc = '왼쪽 위(↖)';
        }
        const shown = [given, target];
        return {
          fp: 'u12_5_l4_nb_' + from + '_' + mode + '_' + target,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l4',
          sourceTag: '응용',
          prompt: '수 배열표에서 <b>' + given + '</b>의 ' + desc + ' 칸에 있는 빈칸의 수는 얼마일까요?',
          speechText: '수 배열표에서 ' + given + '의 ' + desc + ' 칸에 있는 빈칸의 수는 얼마일까요?',
          visual: { type: 'hundred-chart', from: from, to: to, cols: 10, showOnly: shown, blanks: [target] },
          inputType: 'keypad',
          answer: String(target),
          answerDisplay: String(target),
          hints: [
            given + '에서 한 칸 위아래(±10)와 좌우(±1)를 차례로 이동해 보세요.',
            desc + '으로 한 칸 가면 10을 ' + (mode === 'rd' || mode === 'ld' ? '더하고' : '빼고') + ' 1을 ' + (mode === 'rd' || mode === 'ru' ? '더해요.' : '빼요.'),
            '따라서 빈칸에 알맞은 수는 ' + target + '이에요!'
          ],
          explanation: given + '에서 ' + desc + ' 칸은 ' + target + '입니다.',
          parentTip: '대각선 이동이 어렵다면 먼저 위/아래로 10을 옮긴 뒤 왼쪽/오른쪽으로 1을 옮겨 보게 하세요.'
        };
      }
    },
    {
      id: 'u12_5_lv4_hchart_window_infer',
      lessonIds: ['1-2-u5-l4'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const tens = rng.int(1, 7);
        const ones = rng.int(2, 8);
        const a = tens * 10 + ones;
        const type = rng.pick(['cross_right_down', 'two_down_one_left', 'two_down_one_right']);
        let ans, gridHtml, stepHint;
        if (type === 'cross_right_down') {
          ans = a + 11;
          stepHint = a + '의 바로 오른쪽 수는 ' + (a + 1) + ', 그 아래 수는 ' + ans;
          gridHtml = '<table style="margin:0 auto;border-collapse:collapse;font-weight:800;font-size:18px;">' +
            '<tr><td style="width:44px;height:40px;border:2px solid #94A3B8;text-align:center;background:#ECFDF5;">' + a + '</td>' +
            '<td style="width:44px;height:40px;border:2px solid #94A3B8;text-align:center;"></td></tr>' +
            '<tr><td style="width:44px;height:40px;border:2px solid #94A3B8;text-align:center;"></td>' +
            '<td style="width:44px;height:40px;border:2px solid #10B981;text-align:center;background:#FEF3C7;">□</td></tr></table>';
        } else if (type === 'two_down_one_left') {
          ans = a + 19;
          stepHint = a + '에서 2칸 아래로 내려가면 ' + (a + 20) + ', 거기서 왼쪽으로 1칸 가면 ' + ans;
          gridHtml = '<table style="margin:0 auto;border-collapse:collapse;font-weight:800;font-size:18px;">' +
            '<tr><td style="width:44px;height:40px;border:2px solid #94A3B8;text-align:center;"></td>' +
            '<td style="width:44px;height:40px;border:2px solid #94A3B8;text-align:center;background:#ECFDF5;">' + a + '</td></tr>' +
            '<tr><td style="width:44px;height:40px;border:2px solid #94A3B8;text-align:center;"></td>' +
            '<td style="width:44px;height:40px;border:2px solid #94A3B8;text-align:center;"></td></tr>' +
            '<tr><td style="width:44px;height:40px;border:2px solid #10B981;text-align:center;background:#FEF3C7;">□</td>' +
            '<td style="width:44px;height:40px;border:2px solid #94A3B8;text-align:center;"></td></tr></table>';
        } else {
          ans = a + 21;
          stepHint = a + '에서 2칸 아래로 내려가면 ' + (a + 20) + ', 거기서 오른쪽으로 1칸 가면 ' + ans;
          gridHtml = '<table style="margin:0 auto;border-collapse:collapse;font-weight:800;font-size:18px;">' +
            '<tr><td style="width:44px;height:40px;border:2px solid #94A3B8;text-align:center;background:#ECFDF5;">' + a + '</td>' +
            '<td style="width:44px;height:40px;border:2px solid #94A3B8;text-align:center;"></td></tr>' +
            '<tr><td style="width:44px;height:40px;border:2px solid #94A3B8;text-align:center;"></td>' +
            '<td style="width:44px;height:40px;border:2px solid #94A3B8;text-align:center;"></td></tr>' +
            '<tr><td style="width:44px;height:40px;border:2px solid #94A3B8;text-align:center;"></td>' +
            '<td style="width:44px;height:40px;border:2px solid #10B981;text-align:center;background:#FEF3C7;">□</td></tr></table>';
        }
        return {
          fp: 'u12_5_l4_win_' + type + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l4',
          sourceTag: '★심화',
          prompt: '1부터 100까지의 수 배열표에서 잘라 낸 조각입니다. <b>□</b> 안에 알맞은 수는 얼마일까요?',
          speechText: '1부터 100까지의 수 배열표에서 잘라 낸 조각입니다. 네모 안에 알맞은 수는 얼마일까요?',
          visual: { type: 'formula-card', html: gridHtml },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '한 칸 아래로 내려갈 때마다 10씩 커지고, 오른쪽은 1씩 커져요.',
            stepHint + '이에요.',
            '따라서 □ 안에 알맞은 수는 ' + ans + '이에요!'
          ],
          explanation: stepHint + '이므로 □는 ' + ans + '입니다.',
          parentTip: '빈칸을 따라 직접 숫자를 하나씩 채워 가며 이동하면 실수를 줄일 수 있어요.'
        };
      }
    },

    /* ======================== 5차시: 규칙 찾기 문제를 해결해 볼까요 ======================== */
    {
      id: 'u12_5_lv1_solve_box_num',
      lessonIds: ['1-2-u5-l5'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const dir = rng.bool() ? 1 : -1;
        const step = rng.pick([2, 5, 10]);
        const start = dir === 1 ? rng.int(5, 45) : rng.int(55, 95);
        const vals = [];
        for (let i = 0; i < 6; i++) vals.push(start + dir * step * i);
        const blankIdx = rng.int(2, 4);
        const ans = vals[blankIdx];
        const shown = vals.map(function (v, idx) { return idx === blankIdx ? null : v; });
        const dirWord = dir === 1 ? '커지는' : '작아지는';
        return {
          fp: 'u12_5_l5_bnum_' + dir + '_' + step + '_' + start + '_' + blankIdx,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l5',
          sourceTag: '교과서 개념',
          prompt: '규칙을 찾아 <b>?</b> 안에 알맞은 수를 구해 보세요.',
          speechText: '수 배열의 규칙을 찾아 물음표 안에 알맞은 수를 구해 보세요.',
          visual: { type: 'number-strip', cells: shown },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '이웃한 두 수 ' + vals[0] + '과 ' + vals[1] + '의 차이를 구해 보세요.',
            step + '씩 ' + dirWord + ' 규칙이에요.',
            vals[blankIdx - 1] + (dir === 1 ? ' + ' : ' − ') + step + ' = ' + ans + '이에요!'
          ],
          explanation: step + '씩 ' + dirWord + ' 규칙이므로 ?에 알맞은 수는 ' + ans + '입니다.',
          parentTip: '규칙을 찾은 뒤 빈칸 앞과 뒤의 수가 모두 규칙에 맞는지 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_5_lv1_solve_box_pat',
      lessonIds: ['1-2-u5-l5'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const picked = rng.sample(ICON_LIST, 4);
        const a = picked[0], b = picked[1], c = picked[2], d = picked[3];
        const kind = rng.pick(['AB', 'ABB', 'AAB', 'ABC']);
        let base, blankIdx, unitText;
        if (kind === 'AB') {
          base = [a, b, a, b, a, b, a, b]; blankIdx = 6;
          unitText = a.name + ', ' + b.name;
        } else if (kind === 'ABB') {
          base = [a, b, b, a, b, b, a, b, b]; blankIdx = 7;
          unitText = a.name + ', ' + b.name + ', ' + b.name;
        } else if (kind === 'AAB') {
          base = [a, a, b, a, a, b, a, a, b]; blankIdx = 8;
          unitText = a.name + ', ' + a.name + ', ' + b.name;
        } else {
          base = [a, b, c, a, b, c, a, b, c]; blankIdx = 7;
          unitText = a.name + ', ' + b.name + ', ' + c.name;
        }
        const ans = base[blankIdx].name;
        const items = base.map(function (it, idx) {
          return idx === blankIdx ? { blank: true, mark: '□' } : it.kind;
        });
        const choices = uniqueChoices(rng, ans, [a.name, b.name, c.name, d.name]);
        return {
          fp: 'u12_5_l5_bpat_' + kind + '_' + a.kind + '_' + b.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l5',
          sourceTag: '교과서 개념',
          prompt: '규칙을 찾아 <b>□</b> 안에 들어갈 알맞은 그림을 고르세요.',
          speechText: '그림의 규칙을 찾아 네모 안에 들어갈 그림을 고르세요.',
          visual: { type: 'icon-strip', items: items },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          hints: [
            '앞에서부터 반복되는 한 묶음을 찾아보세요.',
            '‘' + unitText + '’ 순서로 반복돼요.',
            '□ 자리에 알맞은 그림은 ' + ans + '이에요!'
          ],
          explanation: '‘' + unitText + '’이 반복되므로 □에는 ' + ans + josa(ans, '이/가') + ' 들어갑니다.',
          parentTip: '빈칸 앞뒤의 그림을 묶어 보며 빠진 자리를 쉽게 찾아보도록 해 주세요.'
        };
      }
    },
    {
      id: 'u12_5_lv2_solve_two_rule_shape_num',
      lessonIds: ['1-2-u5-l5'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const sh = rng.sample(PAT_SHAPES, 3);
        const s0 = sh[0], s1 = sh[1], s2 = sh[2];
        const step = rng.pick([2, 5, 10]);
        const start = rng.int(1, 5) * step;
        const seq = [
          { sym: s0.sym, name: s0.name, num: start },
          { sym: s1.sym, name: s1.name, num: start + step },
          { sym: s0.sym, name: s0.name, num: start + step * 2 },
          { sym: s1.sym, name: s1.name, num: start + step * 3 }
        ];
        const nextSym = s0.sym, nextName = s0.name, nextNum = start + step * 4;
        const html = seq.map(function (it) {
          return '<span style="display:inline-block;padding:4px 8px;border:1.5px solid #6EE7B7;border-radius:8px;margin:2px;background:#ECFDF5;">' + it.sym + ' (' + it.num + ')</span>';
        }).join(' → ') + ' → <span style="display:inline-block;padding:4px 10px;border:2px dashed #10B981;border-radius:8px;margin:2px;background:#FEF3C7;">?</span>';
        const ans = nextName + ', ' + nextNum;
        const choices = uniqueChoices(rng, ans, [
          s1.name + ', ' + nextNum,
          nextName + ', ' + (nextNum + step),
          s2.name + ', ' + nextNum
        ]);
        return {
          fp: 'u12_5_l5_sn_' + s0.shape + '_' + s1.shape + '_' + step + '_' + start,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l5',
          sourceTag: '수학익힘 유형',
          prompt: '모양과 수의 규칙을 모두 찾아 <b>?</b>에 알맞은 것을 골라 보세요.',
          speechText: '모양과 수의 규칙을 모두 찾아 물음표 자리에 알맞은 것을 골라 보세요.',
          visual: { type: 'formula-card', html: html },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          hints: [
            '모양 규칙과 수 규칙을 따로따로 찾아보세요.',
            '모양은 ' + s0.sym + ' → ' + s1.sym + ' 반복, 수는 ' + step + '씩 커져요.',
            '다섯째는 ' + nextName + '(' + nextSym + ')이고, 수는 ' + nextNum + '이에요!'
          ],
          explanation: '모양은 ‘' + s0.name + ' → ' + s1.name + '’이 반복되고 수는 ' + step + '씩 커지므로 ?에는 ‘' + ans + '’이 알맞습니다.',
          parentTip: '모양과 수가 함께 바뀌는 문제는 ‘모양 먼저, 수 나중’으로 나누어 풀면 헷갈리지 않아요.'
        };
      }
    },
    {
      id: 'u12_5_lv2_solve_double_step',
      lessonIds: ['1-2-u5-l5'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const step = rng.pick([2, 5, 10]);
        const start = rng.int(10, 40);
        const vals = [start, start + step, start + step * 2, start + step * 3, start + step * 4];
        const blankIdx = rng.pick([2, 3]);
        const boxVal = vals[blankIdx];
        const addVal = rng.int(2, 9);
        const isAdd = rng.bool();
        const ans = isAdd ? boxVal + addVal : boxVal - addVal;
        const shown = vals.map(function (v, idx) { return idx === blankIdx ? null : v; });
        const exprText = isAdd ? ('? + ' + addVal) : ('? − ' + addVal);
        return {
          fp: 'u12_5_l5_dstep_' + step + '_' + start + '_' + blankIdx + '_' + (isAdd ? 'p' : 'm') + '_' + addVal,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l5',
          sourceTag: '수학익힘 유형',
          prompt: '수 배열의 규칙을 찾아 <b>?</b>에 알맞은 수를 구한 뒤, <b>' + exprText + '</b>의 값을 구해 보세요.',
          speechText: '수 배열의 규칙을 찾아 물음표에 알맞은 수를 구한 뒤 ' + (isAdd ? addVal + '을 더하면' : addVal + '을 빼면') + ' 얼마인가요?',
          visual: { type: 'number-strip', cells: shown },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 수 배열에서 몇씩 커지는지 찾아요: ' + step + '씩 커져요.',
            '?에 알맞은 수는 ' + boxVal + '이에요.',
            boxVal + (isAdd ? ' + ' : ' − ') + addVal + ' = ' + ans + '이에요!'
          ],
          explanation: step + '씩 커지는 규칙이므로 ?는 ' + boxVal + '이고, ' + boxVal + (isAdd ? ' + ' : ' − ') + addVal + ' = ' + ans + '입니다.',
          parentTip: '‘? 구하기’에서 멈추지 않고 문제 마지막에 묻는 계산(' + exprText + ')까지 끝까지 읽도록 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_5_lv3_solve_color_shape_combo',
      lessonIds: ['1-2-u5-l5'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const sh = rng.sample(PAT_SHAPES, 2);
        const cols = rng.sample(PAT_COLORS, 3);
        // 모양: AB (주기 2), 색깔: ABC (주기 3) -> 7개 보여주고 8번째 묻기
        const items = [];
        for (let i = 0; i < 7; i++) {
          items.push({ shape: sh[i % 2].shape, color: cols[i % 3].hex });
        }
        items.push({ blank: true, mark: '?' });
        const ansShape = sh[7 % 2]; // sh[1]
        const ansColor = cols[7 % 3]; // cols[1]
        const ans = ansColor.name + ' ' + ansShape.name;
        const choices = uniqueChoices(rng, ans, [
          cols[0].name + ' ' + ansShape.name,
          ansColor.name + ' ' + sh[0].name,
          cols[2].name + ' ' + sh[0].name
        ]);
        return {
          fp: 'u12_5_l5_combo_' + sh[0].shape + '_' + sh[1].shape + '_' + cols[0].hex + '_' + cols[1].hex + '_' + cols[2].hex,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l5',
          sourceTag: '응용',
          prompt: '모양은 <b>2개씩</b>, 색깔은 <b>3개씩</b> 반복되는 복합 규칙입니다. <b>?</b>에 알맞은 것을 고르세요.',
          speechText: '모양은 두 개씩, 색깔은 세 개씩 반복되는 규칙입니다. 물음표 자리에 알맞은 것을 고르세요.',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          hints: [
            '모양만 먼저 보세요: ' + sh[0].name + ', ' + sh[1].name + ' 순서로 반복되니 8째는 ' + ansShape.name + '이에요.',
            '이제 색깔만 보세요: ' + cols[0].name + ', ' + cols[1].name + ', ' + cols[2].name + ' 순서로 반복돼요.',
            '8째 색깔은 ' + ansColor.name + '이므로 정답은 ‘' + ans + '’이에요!'
          ],
          explanation: '모양은 2개씩 반복되어 8째가 ' + ansShape.name + '이고, 색깔은 3개씩 반복되어 8째가 ' + ansColor.name + '이므로 정답은 ‘' + ans + '’입니다.',
          parentTip: '모양과 색깔을 한 번에 보려 하지 말고, 먼저 모양만 손으로 짚어 정한 뒤 색깔을 따로 찾게 하세요.'
        };
      }
    },
    {
      id: 'u12_5_lv3_solve_box_add_sub',
      lessonIds: ['1-2-u5-l5'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const step = rng.pick([2, 5, 10]);
        const start = step === 10 ? rng.int(1, 3) * 10 + rng.int(0, 5) : rng.int(5, 30);
        const vals = [start, start + step, start + step * 2, start + step * 3, start + step * 4, start + step * 5];
        const a = vals[1], b = vals[4];
        const isSub = rng.bool();
        const ans = isSub ? (b - a) : (a + b);
        const html = '<div style="display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;font-weight:800;font-size:18px;">' +
          '<span>' + vals[0] + '</span> → ' +
          '<span style="padding:3px 10px;border:2px dashed #10B981;border-radius:8px;background:#FEF3C7;">㉠</span> → ' +
          '<span>' + vals[2] + '</span> → ' +
          '<span>' + vals[3] + '</span> → ' +
          '<span style="padding:3px 10px;border:2px dashed #10B981;border-radius:8px;background:#FEF3C7;">㉡</span> → ' +
          '<span>' + vals[5] + '</span></div>';
        const opStr = isSub ? '㉡ − ㉠' : '㉠ + ㉡';
        return {
          fp: 'u12_5_l5_gn_' + step + '_' + start + '_' + (isSub ? 'sub' : 'add'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l5',
          sourceTag: '응용',
          prompt: '규칙을 찾아 <b>㉠</b>과 <b>㉡</b>에 알맞은 수를 구한 뒤, <b>' + opStr + '</b>을 계산해 보세요.',
          speechText: '규칙을 찾아 기역과 니은에 알맞은 수를 구한 뒤 ' + (isSub ? '니은 빼기 기역' : '기역 더하기 니은') + '을 계산해 보세요.',
          visual: { type: 'formula-card', html: html },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '붙어 있는 ' + vals[2] + '과 ' + vals[3] + '을 보면 ' + step + '씩 커지는 규칙이에요.',
            '따라서 ㉠ = ' + a + ', ㉡ = ' + b + '이에요.',
            (isSub ? (b + ' − ' + a) : (a + ' + ' + b)) + ' = ' + ans + '이에요!'
          ],
          explanation: step + '씩 커지는 규칙이므로 ㉠ = ' + a + ', ㉡ = ' + b + '이고, ' + opStr + ' = ' + ans + '입니다.',
          parentTip: '이웃한 두 수(' + vals[2] + ', ' + vals[3] + ')를 먼저 찾아 규칙을 구한 뒤 ㉠과 ㉡을 각각 적어 보세요.'
        };
      }
    },
    {
      id: 'u12_5_lv4_solve_bead_necklace',
      lessonIds: ['1-2-u5-l5'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const picked = rng.sample(ICON_LIST, 2);
        const a = picked[0], b = picked[1];
        const kind = rng.pick(['ABB', 'AAB']);
        const unit = kind === 'ABB' ? [a, b, b] : [a, a, b];
        const unitText = kind === 'ABB' ? (a.name + ', ' + b.name + ', ' + b.name) : (a.name + ', ' + a.name + ', ' + b.name);
        // 앞 3개 + [가려진 hideLen개] + 뒤 3개
        const hideLen = rng.pick([3, 4, 5, 6]);
        const askTarget = rng.bool() ? a : b;
        let cnt = 0;
        for (let i = 0; i < hideLen; i++) {
          if (unit[i % 3] === askTarget) cnt++;
        }
        const frontHtml = unit.map(function (it) { return it.name; }).join(' - ');
        const backStart = hideLen % 3;
        const backArr = [unit[backStart % 3].name, unit[(backStart + 1) % 3].name, unit[(backStart + 2) % 3].name];
        const backHtml = backArr.join(' - ');
        const html = '<div style="font-size:15px;font-weight:700;line-height:1.8;">' +
          frontHtml + ' - <span style="display:inline-block;padding:4px 12px;background:#E2E8F0;border:2px dashed #64748B;border-radius:8px;">가려진 ' + hideLen + '개</span> - ' + backHtml +
          '</div>';
        return {
          fp: 'u12_5_l5_bead_' + kind + '_' + a.kind + '_' + b.kind + '_' + hideLen + '_' + (askTarget === a ? 'a' : 'b'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l5',
          sourceTag: '★심화',
          prompt: '규칙에 따라 그림 카드를 이어 붙이다가 가운데 <b>' + hideLen + '개</b>를 종이로 가렸습니다. 가려진 부분에 들어 있는 <b>' + askTarget.name + '</b>' + josa(askTarget.name, '은/는') + ' 몇 개일까요?',
          speechText: '규칙에 따라 이어 붙이다가 가운데 ' + hideLen + '개를 가렸습니다. 가려진 부분에 있는 ' + askTarget.name + '는 몇 개일까요?',
          visual: { type: 'formula-card', html: html },
          inputType: 'keypad',
          answer: String(cnt),
          answerDisplay: cnt + '개',
          answerUnit: '개',
          hints: [
            '앞부분을 보면 ‘' + unitText + '’ 3개씩 반복되는 규칙이에요.',
            '가려진 ' + hideLen + '개는 새로운 묶음의 처음부터 순서대로 채워져요.',
            '가려진 부분을 차례대로 써 보면 ' + askTarget.name + josa(askTarget.name, '은/는') + ' ' + cnt + '개예요!'
          ],
          explanation: '‘' + unitText + '’ 규칙으로 가려진 ' + hideLen + '개를 채우면 ' + askTarget.name + josa(askTarget.name, '은/는') + ' ' + cnt + '개입니다.',
          parentTip: '빈칸을 ' + hideLen + '개 그려 놓고 앞의 규칙(‘' + unitText + '’)을 그대로 이어 적어 보게 하세요.'
        };
      }
    },
    {
      id: 'u12_5_lv4_solve_table_cross',
      lessonIds: ['1-2-u5-l5', '1-2-u5-l4'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const step = rng.pick([5, 10]);
        const hl = [step, step * 2, step * 3];
        const idxA = rng.int(1, 3);
        const idxB = rng.int(idxA + 2, step === 5 ? 9 : 8);
        const valA = step * idxA;
        const valB = step * idxB;
        const isSum = rng.bool() && (valA + valB <= 100);
        const ans = isSum ? (valA + valB) : (valB - valA);
        return {
          fp: 'u12_5_l5_tc_' + step + '_' + idxA + '_' + idxB + '_' + (isSum ? 'sum' : 'diff'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l5',
          sourceTag: '★심화',
          prompt: '수 배열표에서 <b>' + step + '</b>부터 <b>' + step + '씩</b> 뛰어 센 수들에 계속 색칠하고 있습니다. <b>' + idxA + '번째</b>로 색칠된 수와 <b>' + idxB + '번째</b>로 색칠된 수의 <b>' + (isSum ? '합' : '차') + '</b>는 얼마일까요?',
          speechText: '수 배열표에서 ' + step + '부터 ' + step + '씩 뛰어 센 수들을 색칠할 때, ' + idxA + '번째 수와 ' + idxB + '번째 수의 ' + (isSum ? '합' : '차') + '는 얼마일까요?',
          visual: { type: 'hundred-chart', from: 1, to: 50, cols: 10, highlight: hl },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '1번째는 ' + step + ', 2번째는 ' + (step * 2) + ', 3번째는 ' + (step * 3) + '이에요.',
            idxA + '번째 수는 ' + valA + ', ' + idxB + '번째 수는 ' + valB + '이에요.',
            (isSum ? (valA + ' + ' + valB) : (valB + ' − ' + valA)) + ' = ' + ans + '이에요!'
          ],
          explanation: idxA + '번째 색칠된 수는 ' + valA + ', ' + idxB + '번째 색칠된 수는 ' + valB + '이므로 ' + (isSum ? '합은 ' : '차는 ') + ans + '입니다.',
          parentTip: '표에서 손가락으로 짚어 가며 몇 번째 색칠된 수인지 먼저 찾고, 두 수의 계산을 마무리하게 하세요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('1-2-u5', templates);
})(window);
