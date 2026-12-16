/* =========================================================
   grades/g1/bank-1-2-u5.js · 1학년 2학기 5단원 [규칙 찾기] 문제은행
   - 2022 개정 동아출판 1-2 교과서(106~123쪽) & 수학익힘(67~80쪽) 100% 준수
   - 7개 전 차시 × 4단계(개념·유형·응용·심화) · 38종 파라미터 템플릿
   - 핵심: 규칙 찾기, 규칙 만들기(1)·(2), 수 배열 규칙, 수 배열표 규칙,
          규칙을 여러 가지 방법(기호·수)으로 나타내기, 문제 해결
   - 선행 금지: 등차 외 복잡한 규칙, 곱셈(×)·나눗셈(÷)·곱셈표, 100 초과 수 금지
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
    pages: '교과서 106~123쪽 · 익힘 67~80쪽',
    theme: { main: '#10B981', dark: '#047857', soft: '#ECFDF5', border: '#6EE7B7', light: '#D1FAE5' },
    summary: '물체와 무늬, 수 배열, 수 배열표에서 규칙을 찾고 여러 가지 방법(기호·수)으로 나타내 보아요.',
    forbidden: '변화하는 규칙(등차) 외 복잡한 규칙·곱셈표·100 초과 수 금지',
    ready: true,
    phase: 1,
    unitConcept: {
      title: '규칙 찾기 핵심 정리',
      points: [
        '그림·물건·무늬가 <b>일정한 순서로 되풀이</b>되는 한 묶음을 찾으면 다음에 올 것을 알 수 있어요.',
        '수 배열은 <b>1씩, 2씩, 5씩, 10씩</b> 커지거나 작아지는 규칙을 찾고, 수 배열표에서는 가로(+1)·세로(+10) 규칙을 이용해요.',
        '같은 규칙이라도 모양(○, △)이나 <b>수(1, 3, 1, 3 / 2, 5, 5)</b> 등 여러 가지 방법으로 바꾸어 나타낼 수 있어요.'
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
        pages: '교 110~111 · 익 68~69',
        summary: '기차 색, 깃발, 연결 모형 등 물체와 무늬가 되풀이되는 마디를 찾아 말해요.',
        concept: {
          bullets: [
            '무늬나 그림을 앞에서부터 살펴보며 <b>어디서부터 다시 반복되는지</b> 묶어 보아요.',
            '<b>두 개씩(○, △)</b> 또는 <b>세 개씩(○, △, △ / ○, △, □)</b>, 개수(2개, 1개, 2개)로 반복되는 규칙이 있어요.'
          ],
          exampleQ: '사과, 별, 별, 사과, 별, 별, 사과, (?)에서 (?)에 알맞은 그림은?',
          exampleSteps: ['‘사과, 별, 별’ 3개가 계속 반복돼요.', '사과 다음에는 별이 와야 해요.'],
          exampleA: '별'
        }
      },
      {
        id: '1-2-u5-l2',
        order: 2,
        title: '규칙을 만들어 볼까요(1)',
        pages: '교 112~113 · 익 70~71',
        summary: '색종이, 바둑돌, 컵, 물건(주사위·양말·모자·수저)으로 반복 규칙을 만들어요.',
        concept: {
          bullets: [
            '규칙을 만들 때는 <b>반복되는 한 마디</b>를 정한 뒤, 순서가 바뀌지 않게 이어 놓아요.',
            '주사위 눈(2, 5, 2, 5)이나 물건(양말, 양말, 모자)처럼 여러 가지 물건으로 나만의 규칙을 만들 수 있어요.'
          ],
          exampleQ: '양말, 양말, 모자 규칙을 이어 놓을 때 양말, 양말, 모자, 양말, ?, ?에 알맞은 것은?',
          exampleSteps: ['3개씩(양말, 양말, 모자) 반복돼요.', '따라서 양말, 모자가 차례로 와요.'],
          exampleA: '양말, 모자'
        }
      },
      {
        id: '1-2-u5-l3',
        order: 3,
        title: '규칙을 만들어 볼까요(2)',
        pages: '교 114~115 · 익 72~73',
        summary: '구슬 팔찌, 색칠, 무늬판 등 다양한 모양과 색으로 규칙 무늬를 꾸며요.',
        concept: {
          bullets: [
            '정해진 모양(○, △, □)이나 색깔로 빈칸을 채우고 규칙에 맞지 않는 곳을 찾아 고쳐요.',
            '격자 무늬판에서는 <b>가로줄과 세로줄</b>의 반복 순서를 차례로 확인해요.'
          ],
          exampleQ: '○, △, □, ○, △, □, ㉠, ㉡, □ 에서 ㉠과 ㉡은 무엇일까요?',
          exampleSteps: ['‘○, △, □’ 3개가 반복되는 규칙이에요.', '따라서 ㉠은 ○, ㉡은 △이에요.'],
          exampleA: '○, △'
        }
      },
      {
        id: '1-2-u5-l4',
        order: 4,
        title: '수 배열에서 규칙을 찾아볼까요',
        pages: '교 116~117 · 익 74~75',
        summary: '1·2·5·10씩 커지거나 작아지는 수 배열과 반복되는 수 배열의 규칙을 찾아요.',
        concept: {
          bullets: [
            '이웃한 두 수의 차이를 구해 <b>몇씩 커지는지</b> 또는 <b>몇씩 작아지는지</b> 찾아요.',
            '3, 6, 9, 3, 6, 9처럼 같은 수 묶음이 <b>되풀이</b>되는 수 배열도 있어요.'
          ],
          exampleQ: '45, 40, 35, □, 25에서 □에 알맞은 수는?',
          exampleSteps: ['45에서 40, 40에서 35로 5씩 작아지고 있어요.', '35보다 5 작은 수는 30이에요.'],
          exampleA: '30'
        }
      },
      {
        id: '1-2-u5-l5',
        order: 5,
        title: '수 배열표에서 규칙을 찾아볼까요',
        pages: '교 118~119 · 익 76~77',
        summary: '1~100 수 배열표와 거꾸로 수 배열표에서 가로·세로·대각선 규칙을 찾아요.',
        concept: {
          bullets: [
            '1~100 수 배열표에서 오른쪽으로 갈수록 <b>1씩 커지고</b>, 아래로 내려갈수록 <b>10씩 커져요</b>.',
            '100부터 거꾸로 놓인 수 배열표에서는 오른쪽으로 <b>1씩 작아지고</b>, 아래로 <b>10씩 작아져요</b>.'
          ],
          exampleQ: '1~100 수 배열표에서 43의 바로 아래 칸에 있는 수는 얼마일까요?',
          exampleSteps: ['아래로 한 칸 내려갈수록 10씩 커져요.', '43 + 10 = 53이에요.'],
          exampleA: '53'
        }
      },
      {
        id: '1-2-u5-l6',
        order: 6,
        title: '규칙을 여러 가지 방법으로 나타내 볼까요',
        pages: '교 120~121 · 익 78~79',
        summary: '그림·소리·동작의 규칙을 ○, △ 같은 기호나 수(1, 3, 1, 3 / 2, 5, 5)로 바꾸어 나타내요.',
        concept: {
          bullets: [
            '큰 꽃 1송이, 작은 꽃 2송이가 반복되면 기호로 <b>○, △, △</b>처럼 나타낼 수 있어요.',
            '같은 규칙을 수로 <b>1, 3, 1, 3</b> 또는 <b>2, 5, 5, 2, 5, 5</b>처럼 바꾸어 표현할 수도 있어요.'
          ],
          exampleQ: '‘앉기, 서기, 앉기, 서기’ 규칙을 수 4와 0으로 바꾸어 나타내면?',
          exampleSteps: ['앉기를 4, 서기를 0으로 정하면 4, 0이 번갈아 반복돼요.'],
          exampleA: '4, 0, 4, 0'
        }
      },
      {
        id: '1-2-u5-l7',
        order: 7,
        title: '규칙 찾기 문제를 해결해 볼까요',
        pages: '교 122~123 · 익 80',
        summary: '색·모양·수의 복합 규칙과 생활 속 규칙 문제를 종합해 해결해요.',
        concept: {
          bullets: [
            '모양 규칙과 색깔(또는 수) 규칙이 함께 있을 때는 <b>하나씩 따로</b> 규칙을 찾아요.',
            '가려진 부분이나 몇째 칸을 구할 때는 반복되는 한 묶음을 기준으로 차례로 세어 보아요.'
          ],
          exampleQ: '○(2), △(4), ○(6), △(8), ○(□)에서 □에 알맞은 수는?',
          exampleSteps: ['수는 2, 4, 6, 8로 2씩 커지고 있어요.', '8보다 2 큰 수는 10이에요.'],
          exampleA: '10'
        }
      }
    ]
  });

  const NAMES = ['지아', '수찬', '재이', '세미', '연우', '슬기', '민준', '서연', '하윤', '시율'];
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
    (candidates || []).forEach(function (c) {
      const s = String(c);
      if (s && set.indexOf(s) === -1 && set.length < 4) set.push(s);
    });
    return rng.shuffle(set);
  }

  function josa(word, pair) { return ko.j(word, pair); }
  function w(word, pair) { return ko.w(word, pair); }

  const templates = [
    /* ======================== 1차시 (l1): 규칙을 찾아볼까요 ======================== */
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
        return {
          fp: 'u12_5_l1_ab_' + a.kind + '_' + b.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l1',
          sourceTag: '교과서 개념',
          prompt: '규칙을 찾아 <b>?</b>에 알맞은 그림을 골라 보세요.',
          speechText: a.name + ', ' + b.name + ', ' + a.name + ', ' + b.name + ' 다음에는 무엇이 올까요?',
          visual: { type: 'icon-strip', items: items },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [b.name, c.name, d.name]),
          answer: ans,
          hints: [a.name + '와 ' + b.name + ' 두 그림이 번갈아 나와요.', b.name + ' 다음이므로 ' + ans + '예요!'],
          explanation: '‘' + a.name + ' → ' + b.name + '’가 반복되므로 ?에는 ' + ans + josa(ans, '이/가') + ' 옵니다.',
          parentTip: '익힘책 68쪽처럼 두 개씩 묶어 보며 반복 마디를 소리 내어 읽게 해 주세요.'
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
        return {
          fp: 'u12_5_l1_ru_' + kind + '_' + a.kind + '_' + b.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l1',
          sourceTag: '교과서 개념',
          prompt: '그림을 보고 <b>반복되는 한 묶음</b>을 바르게 찾은 것을 고르세요.',
          speechText: '그림에서 계속 반복되는 한 묶음은 무엇인가요?',
          visual: { type: 'icon-strip', items: items },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, cand),
          answer: ans,
          hints: ['맨 앞부터 다시 반복이 시작되기 전까지 끊어 보세요.', '‘' + ans + '’이 반복돼요!'],
          explanation: '앞에서부터 묶어 보면 ‘' + ans + '’이 반복되는 규칙입니다.',
          parentTip: '익힘책 69쪽 3번(깃발 반복 부분 표시하기) 유형입니다.'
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
        if (mode === 'ABB_last') { items = [a.kind, b.kind, b.kind, a.kind, b.kind, b.kind, a.kind, b.kind, { blank: true, mark: '?' }]; ans = b.name; }
        else if (mode === 'ABB_mid') { items = [a.kind, b.kind, b.kind, a.kind, b.kind, b.kind, { blank: true, mark: '?' }, b.kind, b.kind]; ans = a.name; }
        else if (mode === 'AAB_last') { items = [a.kind, a.kind, b.kind, a.kind, a.kind, b.kind, a.kind, a.kind, { blank: true, mark: '?' }]; ans = b.name; }
        else { items = [a.kind, a.kind, b.kind, a.kind, a.kind, b.kind, a.kind, { blank: true, mark: '?' }, b.kind]; ans = a.name; }
        const unitStr = mode.startsWith('ABB') ? (a.name + ', ' + b.name + ', ' + b.name) : (a.name + ', ' + a.name + ', ' + b.name);
        return {
          fp: 'u12_5_l1_abbaab_' + mode + '_' + a.kind + '_' + b.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l1',
          sourceTag: '수학익힘 유형',
          prompt: '규칙을 찾아 <b>?</b>에 들어갈 알맞은 그림을 고르세요.',
          speechText: '그림의 반복 규칙을 찾아 물음표 자리에 들어갈 그림을 고르세요.',
          visual: { type: 'icon-strip', items: items },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [a.name, b.name, c.name, d.name]),
          answer: ans,
          hints: ['‘' + unitStr + '’ 3개가 한 묶음으로 반복돼요.', '빈칸에는 ' + ans + josa(ans, '이/가') + ' 알맞아요!'],
          explanation: '‘' + unitStr + '’이 반복되므로 ?에는 ' + ans + josa(ans, '이/가') + ' 들어갑니다.',
          parentTip: '3칸마다 세로선을 그어 묶으면 ABB·AAB 규칙이 한눈에 보입니다.'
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
          const c0 = { shape: sh.shape, color: cols[0].hex }, c1 = { shape: sh.shape, color: cols[1].hex }, c2 = { shape: sh.shape, color: cols[2].hex };
          items = [c0, c1, c2, c0, c1, c2, { blank: true, mark: '?' }];
          ans = cols[0].colorName;
          ruleText = cols[0].colorName + ' → ' + cols[1].colorName + ' → ' + cols[2].colorName;
        } else {
          const c0 = { shape: sh.shape, color: cols[0].hex }, c1 = { shape: sh.shape, color: cols[1].hex };
          items = [c0, c0, c1, c0, c0, c1, c0, c0, { blank: true, mark: '?' }];
          ans = cols[1].colorName;
          ruleText = cols[0].colorName + ' → ' + cols[0].colorName + ' → ' + cols[1].colorName;
        }
        return {
          fp: 'u12_5_l1_col_' + sh.shape + '_' + (isABC ? 'abc' : 'aab') + '_' + cols[0].hex + '_' + cols[1].hex,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l1',
          sourceTag: '수학익힘 유형',
          prompt: '모양은 모두 같고 <b>색깔</b>에 규칙이 있습니다. <b>?</b>에 알맞은 색깔을 고르세요.',
          speechText: '색깔 규칙을 찾아 물음표 자리에 알맞은 색깔을 고르세요.',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [cols[0].colorName, cols[1].colorName, cols[2].colorName, cols[3].colorName]),
          answer: ans,
          hints: ['색깔이 ‘' + ruleText + '’ 순서로 반복돼요.', '마지막 ? 자리에는 ' + ans + '이 와야 해요!'],
          explanation: '색깔이 ‘' + ruleText + '’ 순서로 반복되므로 ?에 알맞은 색깔은 ' + ans + '입니다.',
          parentTip: '익힘책 68쪽 1번(기차 색칠 규칙) 유형입니다.'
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
        if (kind === 'AB') { unit = [a, b]; shown = [a.kind, b.kind, a.kind, b.kind, a.kind, b.kind]; unitText = a.name + ', ' + b.name; }
        else if (kind === 'ABB') { unit = [a, b, b]; shown = [a.kind, b.kind, b.kind, a.kind, b.kind, b.kind]; unitText = a.name + ', ' + b.name + ', ' + b.name; }
        else if (kind === 'AAB') { unit = [a, a, b]; shown = [a.kind, a.kind, b.kind, a.kind, a.kind, b.kind]; unitText = a.name + ', ' + a.name + ', ' + b.name; }
        else { unit = [a, b, c]; shown = [a.kind, b.kind, c.kind, a.kind, b.kind, c.kind]; unitText = a.name + ', ' + b.name + ', ' + c.name; }
        const n = rng.int(9, 14);
        const ansObj = unit[(n - 1) % unit.length];
        return {
          fp: 'u12_5_l1_nth_' + kind + '_' + a.kind + '_' + b.kind + '_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l1',
          sourceTag: '응용',
          prompt: '규칙대로 그림을 계속 이어 붙일 때, 앞에서 <b>' + n + '째</b>에 오는 그림은 무엇일까요?',
          speechText: '규칙대로 이어 붙일 때 앞에서 ' + n + '째에 오는 그림은 무엇일까요?',
          visual: { type: 'icon-strip', items: shown },
          inputType: 'choice',
          choices: uniqueChoices(rng, ansObj.name, [a.name, b.name, c.name, d.name]),
          answer: ansObj.name,
          hints: ['‘' + unitText + '’ 한 묶음이 반복돼요.', '7째부터 차례로 짚어 보면 ' + n + '째는 ' + ansObj.name + '예요!'],
          explanation: '‘' + unitText + '’(' + unit.length + '개)이 반복되므로 ' + n + '째에 오는 그림은 ' + ansObj.name + '입니다.',
          parentTip: '6째 다음부터 7, 8, 9… 손가락으로 짚어 세어 보며 답을 찾게 해 주세요.'
        };
      }
    },

    /* ======================== 2차시 (l2): 규칙을 만들어 볼까요(1) ======================== */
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
        if (mode === 'AB_mid') { base = [a, b, a, b, a, b, a, b]; blankIdx = rng.pick([4, 5]); unitText = a.name + ', ' + b.name; }
        else if (mode === 'AAB_mid') { base = [a, a, b, a, a, b, a, a, b]; blankIdx = rng.pick([3, 4, 5]); unitText = a.name + ', ' + a.name + ', ' + b.name; }
        else { base = [a, b, b, a, b, b, a, b, b]; blankIdx = rng.pick([3, 4, 5]); unitText = a.name + ', ' + b.name + ', ' + b.name; }
        const ans = base[blankIdx].name;
        const items = base.map(function (it, idx) { return idx === blankIdx ? { blank: true, mark: '?' } : it.kind; });
        return {
          fp: 'u12_5_l2_fill_' + mode + '_' + a.kind + '_' + b.kind + '_' + blankIdx,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l2',
          sourceTag: '교과서 개념',
          prompt: '물건으로 규칙을 만들려고 합니다. <b>?</b>에 알맞은 물건을 골라 보세요.',
          speechText: '규칙에 맞게 물음표 자리에 들어갈 물건을 골라 보세요.',
          visual: { type: 'icon-strip', items: items },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [a.name, b.name, c.name, d.name]),
          answer: ans,
          hints: ['‘' + unitText + '’ 순서로 반복되는 규칙이에요.', '빠진 자리에는 ' + ans + josa(ans, '이/가') + ' 들어가야 해요!'],
          explanation: '‘' + unitText + '’이 반복되므로 ? 자리에 알맞은 물건은 ' + ans + '입니다.',
          parentTip: '익힘책 70~71쪽(바둑돌·컵·물건 규칙 만들기) 활동 유형입니다.'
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
        return {
          fp: 'u12_5_l2_hasrule_' + ruleKind + '_' + sh[0].shape + '_' + sh[1].shape,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l2',
          sourceTag: '교과서 개념',
          prompt: '다음 중 <b>일정한 규칙</b>이 있는 줄은 어느 것일까요?',
          speechText: '다음 중 일정한 규칙이 있는 줄을 골라 보세요.',
          visual: { type: 'formula-card', html: '똑같은 묶음이 <b>차례대로 반복</b>되는 줄을 찾아보세요!' },
          inputType: 'choice',
          choices: uniqueChoices(rng, good, [bad1, bad2, bad3]),
          answer: good,
          hints: ['앞의 묶음이 뒤에서도 똑같이 반복되는지 확인해 보세요.', '‘' + good + '’만 같은 묶음이 반복돼요!'],
          explanation: '‘' + good + '’은 똑같은 묶음이 순서대로 반복됩니다.',
          parentTip: '2개 또는 3개씩 끊어 보며 반복이 맞는지 확인하게 해 주세요.'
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
        if (kind === 'ABB') { items = [a.kind, b.kind, b.kind, a.kind, { blank: true, mark: '?' }, { blank: true, mark: '?' }]; ans = b.name + ', ' + b.name; unitText = a.name + ', ' + b.name + ', ' + b.name; }
        else { items = [a.kind, a.kind, b.kind, a.kind, { blank: true, mark: '?' }, { blank: true, mark: '?' }]; ans = a.name + ', ' + b.name; unitText = a.name + ', ' + a.name + ', ' + b.name; }
        return {
          fp: 'u12_5_l2_pair_' + kind + '_' + a.kind + '_' + b.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l2',
          sourceTag: '수학익힘 유형',
          prompt: w(name, '이/가') + ' <b>3개씩 반복</b>되는 규칙을 만들려고 합니다. 두 개의 <b>?</b>에 알맞은 그림을 차례대로 고르세요.',
          speechText: name + '가 3개씩 반복되는 규칙을 만들려고 합니다. 물음표 두 자리에 알맞은 그림을 고르세요.',
          visual: { type: 'icon-strip', items: items },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [a.name + ', ' + a.name, b.name + ', ' + a.name, b.name + ', ' + b.name, a.name + ', ' + c.name]),
          answer: ans,
          hints: ['앞의 3개(‘' + unitText + '’)가 한 묶음이에요.', '뒤의 두 칸에는 ' + ans + '가 와야 해요!'],
          explanation: '앞의 3개 묶음과 똑같이 반복하려면 ' + ans + '가 들어가야 합니다.',
          parentTip: '익힘책 71쪽 4번(양말, 양말, 모자 순서로 놓기)과 같은 3개 마디 만들기 유형입니다.'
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
        if (kind === 'AB') { base = [a, b, a, b, a, b, a, b]; wrongIdx = rng.int(3, 6); unitText = a.name + ', ' + b.name; }
        else if (kind === 'ABB') { base = [a, b, b, a, b, b, a, b, b]; wrongIdx = rng.int(4, 7); unitText = a.name + ', ' + b.name + ', ' + b.name; }
        else { base = [a, a, b, a, a, b, a, a, b]; wrongIdx = rng.int(4, 7); unitText = a.name + ', ' + a.name + ', ' + b.name; }
        wrongItem = (base[wrongIdx] === a) ? b : a;
        const shown = base.map(function (it, idx) { return idx === wrongIdx ? wrongItem.kind : it.kind; });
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
          hints: ['맨 앞의 반복 규칙은 ‘' + unitText + '’이에요.', '앞에서 ' + pos + '째 그림이 잘못 놓여 있어요!'],
          explanation: '‘' + unitText + '’ 규칙에서 ' + pos + '째에 ' + base[wrongIdx].name + ' 대신 ' + wrongItem.name + josa(wrongItem.name, '이/가') + ' 놓여 있습니다.',
          parentTip: '1째, 2째, 3째… 번호를 아래에 작게 적으며 확인하게 해 주세요.'
        };
      }
    },

    /* ======================== 3차시 (l3): 규칙을 만들어 볼까요(2) ======================== */
    {
      id: 'u12_5_lv1_pat_ab_next',
      lessonIds: ['1-2-u5-l3'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const sh = rng.sample(PAT_SHAPES, 4);
        const cols = rng.sample(PAT_COLORS, 2);
        const a = { shape: sh[0].shape, color: cols[0].hex, label: cols[0].name + ' ' + sh[0].name };
        const b = { shape: sh[1].shape, color: cols[1].hex, label: cols[1].name + ' ' + sh[1].name };
        const endWithA = rng.bool();
        const items = endWithA ? [a, b, a, b, a, b, { blank: true, mark: '?' }] : [a, b, a, b, a, b, a, { blank: true, mark: '?' }];
        const ans = endWithA ? a.label : b.label;
        const otherLabel = endWithA ? b.label : a.label;
        return {
          fp: 'u12_5_l3_pab_' + sh[0].shape + '_' + sh[1].shape + '_' + cols[0].hex + '_' + (endWithA ? 'a' : 'b'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l3',
          sourceTag: '교과서 개념',
          prompt: '구슬 팔찌의 모양과 색깔 규칙을 찾아 <b>?</b>에 알맞은 것을 골라 보세요.',
          speechText: a.label + '와 ' + b.label + '가 반복될 때 물음표 자리에 알맞은 것은 무엇인가요?',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [otherLabel, cols[0].name + ' ' + sh[2].name, cols[1].name + ' ' + sh[3].name]),
          answer: ans,
          hints: ['‘' + a.label + ' → ' + b.label + '’ 순서가 반복돼요.', '정답은 ' + ans + '이에요!'],
          explanation: '‘' + a.label + ' → ' + b.label + '’가 반복되므로 ?에는 ' + ans + '가 들어갑니다.',
          parentTip: '익힘책 72쪽 2번(구슬 팔찌 꾸미기) 규칙 만들기 유형입니다.'
        };
      }
    },
    {
      id: 'u12_5_lv2_make_two_blanks',
      lessonIds: ['1-2-u5-l3'],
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
        if (mode === 'ABC_67') { base = [a, b, c, a, b, c, a, b, c]; i1 = 6; i2 = 7; unitText = a.name + ', ' + b.name + ', ' + c.name; }
        else if (mode === 'ABC_78') { base = [a, b, c, a, b, c, a, b, c]; i1 = 7; i2 = 8; unitText = a.name + ', ' + b.name + ', ' + c.name; }
        else if (mode === 'ABB_67') { base = [a, b, b, a, b, b, a, b, b]; i1 = 6; i2 = 7; unitText = a.name + ', ' + b.name + ', ' + b.name; }
        else { base = [a, a, b, a, a, b, a, a, b]; i1 = 7; i2 = 8; unitText = a.name + ', ' + a.name + ', ' + b.name; }
        const items = base.map(function (it, idx) {
          if (idx === i1) return { blank: true, mark: '㉠' };
          if (idx === i2) return { blank: true, mark: '㉡' };
          return { shape: it.shape, color: it.color };
        });
        const ans = base[i1].name + ', ' + base[i2].name;
        return {
          fp: 'u12_5_l3_2b_' + mode + '_' + sh[0].shape + '_' + sh[1].shape + '_' + sh[2].shape,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l3',
          sourceTag: '수학익힘 유형',
          prompt: '무늬의 규칙을 이어 갈 때, <b>㉠</b>과 <b>㉡</b>에 알맞은 모양을 차례대로 고르세요.',
          speechText: '무늬의 규칙을 이어 갈 때 기역과 니은에 알맞은 모양을 차례대로 고르세요.',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [base[i2].name + ', ' + base[i1].name, a.name + ', ' + a.name, b.name + ', ' + b.name, c.name + ', ' + a.name]),
          answer: ans,
          hints: ['‘' + unitText + '’ 순서로 반복돼요.', '㉠은 ' + base[i1].name + ', ㉡은 ' + base[i2].name + '이에요!'],
          explanation: '‘' + unitText + '’이 반복되므로 차례대로 ' + ans + '입니다.',
          parentTip: '익힘책 72~73쪽 무늬 꾸미기 규칙을 빈칸 추론으로 확인하는 유형입니다.'
        };
      }
    },
    {
      id: 'u12_5_lv3_make_grid_row',
      lessonIds: ['1-2-u5-l3'],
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
        const shift = rng.pick([0, 1]);
        const full = shift === 0 ? [[a, b, c, a], [b, c, a, b], [c, a, b, c]] : [[a, b, c, a], [c, a, b, c], [b, c, a, b]];
        const br = rng.int(1, 2), bc = rng.int(1, 3), target = full[br][bc];
        const grid = full.map(function (row, r) {
          return row.map(function (cell, col) { return (r === br && col === bc) ? { blank: true, mark: '★' } : { shape: cell.shape, color: cell.color }; });
        });
        return {
          fp: 'u12_5_l3_grid_' + shift + '_' + sh[0].shape + '_' + sh[1].shape + '_' + br + '_' + bc,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l3',
          sourceTag: '응용',
          prompt: '무늬판의 가로줄마다 <b>' + a.name + ' → ' + b.name + ' → ' + c.name + '</b> 순서가 반복됩니다. <b>★</b>에 알맞은 모양을 고르세요.',
          speechText: '무늬판의 가로줄 규칙을 보고 별 표시에 알맞은 모양을 고르세요.',
          visual: { type: 'pattern-grid', grid: grid },
          inputType: 'choice',
          choices: uniqueChoices(rng, target.name, [a.name, b.name, c.name, d.name]),
          answer: target.name,
          hints: ['★가 들어 있는 가로줄만 따로 살펴보세요.', '★ 자리에는 ' + target.name + josa(target.name, '이/가') + ' 알맞아요!'],
          explanation: '가로줄 순서에 따르면 ★에는 ' + target.name + '가 들어갑니다.',
          parentTip: '익힘책 73쪽 4번(무늬판 규칙 꾸미기) 유형입니다.'
        };
      }
    },
    {
      id: 'u12_5_lv4_make_how_many_more',
      lessonIds: ['1-2-u5-l3', '1-2-u5-l2'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const picked = rng.sample(ICON_LIST, 2);
        const a = picked[0], b = picked[1];
        const kind = rng.pick(['ABB', 'AAB']);
        const unit = kind === 'ABB' ? [a, b, b] : [a, a, b];
        const unitText = kind === 'ABB' ? (a.name + ', ' + b.name + ', ' + b.name) : (a.name + ', ' + a.name + ', ' + b.name);
        const currentLen = rng.int(5, 6), targetLen = rng.pick([9, 10, 11, 12]);
        const shown = [];
        for (let i = 0; i < currentLen; i++) shown.push(unit[i % 3].kind);
        const askTarget = rng.bool() ? a : b;
        let more = 0;
        for (let i = currentLen; i < targetLen; i++) if (unit[i % 3] === askTarget) more++;
        return {
          fp: 'u12_5_l3_more_' + kind + '_' + a.kind + '_' + b.kind + '_' + currentLen + '_' + targetLen + '_' + (askTarget === a ? 'a' : 'b'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l3',
          sourceTag: '★심화',
          prompt: '규칙대로 그림을 이어 붙여서 모두 <b>' + targetLen + '개</b>를 만들려고 합니다. 지금 ' + currentLen + '개까지 붙였다면, 앞으로 <b>' + askTarget.name + '</b>' + josa(askTarget.name, '은/는') + ' 몇 개 더 필요할까요?',
          speechText: '모두 ' + targetLen + '개를 만들려고 합니다. 지금 ' + currentLen + '개까지 붙였다면 앞으로 ' + askTarget.name + '는 몇 개 더 필요할까요?',
          visual: { type: 'icon-strip', items: shown },
          inputType: 'keypad',
          answer: String(more),
          answerDisplay: more + '개',
          answerUnit: '개',
          hints: ['‘' + unitText + '’ 3개씩 반복되는 규칙이에요.', (currentLen + 1) + '째부터 ' + targetLen + '째까지 적어 보면 ' + more + '개예요!'],
          explanation: (currentLen + 1) + '째부터 ' + targetLen + '째까지 채우면 ' + askTarget.name + '는 ' + more + '개 더 필요합니다.',
          parentTip: '남은 칸을 빈 네모로 그려 채워 보게 하면 쉽게 이해합니다.'
        };
      }
    },

    /* ======================== 4차시 (l4): 수 배열에서 규칙을 찾아볼까요 ======================== */
    {
      id: 'u12_5_lv1_num_up_1_2',
      lessonIds: ['1-2-u5-l4'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const step = rng.pick([1, 2]);
        const start = step === 1 ? rng.int(11, 85) : rng.int(2, 70);
        const cells = [start, start + step, start + step * 2, start + step * 3, null];
        const ans = start + step * 4;
        return {
          fp: 'u12_5_l4_up12_' + step + '_' + start,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l4',
          sourceTag: '교과서 개념',
          prompt: '수 배열의 규칙을 찾아 <b>?</b>에 알맞은 수를 써넣으세요.',
          speechText: start + ', ' + (start + step) + ', ' + (start + step * 2) + ', ' + (start + step * 3) + ' 다음에 올 수는 얼마인가요?',
          visual: { type: 'number-strip', cells: cells },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['오른쪽으로 갈수록 ' + step + '씩 커지는 규칙이에요.', (start + step * 3) + ' + ' + step + ' = ' + ans + '이에요!'],
          explanation: step + '씩 커지는 규칙이므로 빈칸은 ' + ans + '입니다.',
          parentTip: '익힘책 74쪽 1번(25, 27, 29, 31…) 2씩 커지는 수 배열 유형입니다.'
        };
      }
    },
    {
      id: 'u12_5_lv1_num_repeat_seq',
      lessonIds: ['1-2-u5-l4'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        // 익힘책 74쪽 2번: 3, 6, 9, 3, 6, 9 반복 수 배열
        const sets = [
          { seq: [3, 6, 9, 3, 6, 9, 3, 6, 9], blank: 6 },
          { seq: [2, 4, 6, 2, 4, 6, 2, 4, 6], blank: 7 },
          { seq: [1, 5, 9, 1, 5, 9, 1, 5, 9], blank: 8 },
          { seq: [4, 8, 4, 8, 4, 8, 4, 8], blank: 5 }
        ];
        const sc = rng.pick(sets);
        const ans = sc.seq[sc.blank];
        const cells = sc.seq.map(function (v, i) { return i === sc.blank ? null : v; });
        return {
          fp: 'u12_5_l4_rep_' + sc.seq[0] + '_' + sc.seq[1] + '_' + sc.blank,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l4',
          sourceTag: '교과서 개념',
          prompt: '되풀이되는 수 배열의 규칙을 찾아 <b>?</b>에 알맞은 수를 써넣으세요.',
          speechText: '반복되는 수 배열에서 물음표 자리에 알맞은 수는 얼마인가요?',
          visual: { type: 'number-strip', cells: cells },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['수가 계속 커지는 것이 아니라 같은 묶음이 되풀이되고 있어요!', '정답은 ' + ans + '이에요!'],
          explanation: '같은 수 묶음이 반복되므로 ?에 알맞은 수는 ' + ans + '입니다.',
          parentTip: '익힘책 74쪽 2번(3, 6, 9, 3, 6, 9…) 반복 수 배열 유형입니다.'
        };
      }
    },
    {
      id: 'u12_5_lv1_num_up_5_10',
      lessonIds: ['1-2-u5-l4'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const step = rng.pick([5, 10]);
        const start = step === 5 ? rng.int(1, 14) * 5 : rng.int(1, 5) * 10 + rng.pick([0, 2, 3, 5, 7]);
        const cells = [start, start + step, start + step * 2, start + step * 3, null];
        const ans = start + step * 4;
        return {
          fp: 'u12_5_l4_up510_' + step + '_' + start,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l4',
          sourceTag: '교과서 개념',
          prompt: '수 배열의 규칙을 찾아 <b>?</b>에 알맞은 수를 구해 보세요.',
          speechText: start + ', ' + (start + step) + ', ' + (start + step * 2) + ', ' + (start + step * 3) + ' 다음에 올 수는 얼마인가요?',
          visual: { type: 'number-strip', cells: cells, shape: 'circle' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['오른쪽으로 갈수록 ' + step + '씩 커지는 규칙이에요.', (start + step * 3) + ' + ' + step + ' = ' + ans + '이에요!'],
          explanation: step + '씩 커지는 규칙이므로 ' + ans + '입니다.',
          parentTip: '익힘책 75쪽 3번(5, 10, 15…) 5씩·10씩 뛰어 세기 규칙입니다.'
        };
      }
    },
    {
      id: 'u12_5_lv2_num_down',
      lessonIds: ['1-2-u5-l4'],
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
          fp: 'u12_5_l4_dn_' + step + '_' + start + '_' + blankIdx,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l4',
          sourceTag: '수학익힘 유형',
          prompt: '거꾸로 작아지는 수 배열의 규칙을 찾아 <b>?</b>에 알맞은 수를 구해 보세요.',
          speechText: '거꾸로 작아지는 수 배열에서 물음표 자리에 알맞은 수는 얼마인가요?',
          visual: { type: 'number-strip', cells: shown },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['오른쪽으로 갈수록 ' + step + '씩 작아지는 규칙이에요.', cells[blankIdx - 1] + ' − ' + step + ' = ' + ans + '이에요!'],
          explanation: step + '씩 작아지므로 빈칸은 ' + ans + '입니다.',
          parentTip: '익힘책 74쪽 2번(45, 40, 35, □, 25…) 거꾸로 작아지는 규칙입니다.'
        };
      }
    },
    {
      id: 'u12_5_lv2_num_rule_step',
      lessonIds: ['1-2-u5-l4'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const dir = rng.bool() ? 1 : -1;
        const step = rng.pick([1, 2, 5, 10]);
        const start = dir === 1 ? rng.int(5, 50) : rng.int(45, 95);
        const ticks = [];
        for (let i = 0; i < 5; i++) ticks.push({ label: String(start + dir * step * i) });
        const dirWord = dir === 1 ? '커지는' : '작아지는';
        const ans = step + '씩 ' + dirWord + ' 규칙';
        const otherDir = dir === 1 ? '작아지는' : '커지는';
        const otherStep = step === 2 ? 5 : step === 5 ? 2 : step === 10 ? 5 : 2;
        return {
          fp: 'u12_5_l4_step_' + dir + '_' + step + '_' + start,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l4',
          sourceTag: '수학익힘 유형',
          prompt: '수직선에 놓인 수들을 왼쪽에서 오른쪽으로 볼 때, 어떤 규칙이 있나요?',
          speechText: '수직선의 수들을 왼쪽에서 오른쪽으로 볼 때 어떤 규칙이 있는지 골라 보세요.',
          visual: { type: 'number-line', ticks: ticks },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [step + '씩 ' + otherDir + ' 규칙', otherStep + '씩 ' + dirWord + ' 규칙', otherStep + '씩 ' + otherDir + ' 규칙']),
          answer: ans,
          hints: ['왼쪽에서 오른쪽으로 갈수록 수가 커지는지 작아지는지 먼저 보세요.', '따라서 ' + ans + '이에요!'],
          explanation: '왼쪽에서 오른쪽으로 갈수록 ' + step + '씩 ' + dirWord + ' 규칙입니다.',
          parentTip: '방향과 변화량을 말로 설명해 보게 하세요.'
        };
      }
    },
    {
      id: 'u12_5_lv3_num_two_blanks_sum',
      lessonIds: ['1-2-u5-l4'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const step = rng.pick([2, 5, 10]);
        const start = step === 10 ? rng.int(1, 2) * 10 + rng.int(0, 4) : rng.int(3, 25);
        const vals = [];
        for (let i = 0; i < 6; i++) vals.push(start + step * i);
        const i1 = 1, i2 = 4, sum = vals[i1] + vals[i2];
        const shown = vals.map(function (v, idx) { return (idx === i1 || idx === i2) ? null : v; });
        return {
          fp: 'u12_5_l4_2bsum_' + step + '_' + start,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l4',
          sourceTag: '응용',
          prompt: '규칙을 찾아 <b>두 개의 ?</b>에 들어갈 수를 각각 구한 뒤, 두 수의 <b>합</b>을 구해 보세요.',
          speechText: '수 배열의 규칙을 찾아 두 빈칸에 들어갈 수의 합을 구해 보세요.',
          visual: { type: 'number-strip', cells: shown },
          inputType: 'keypad',
          answer: String(sum),
          answerDisplay: String(sum),
          hints: [step + '씩 커지는 규칙이므로 두 빈칸은 ' + vals[i1] + '과 ' + vals[i2] + '이에요.', vals[i1] + ' + ' + vals[i2] + ' = ' + sum + '이에요!'],
          explanation: '두 빈칸의 수는 ' + vals[i1] + '과 ' + vals[i2] + '이고 합은 ' + sum + '입니다.',
          parentTip: '붙어 있는 두 수(' + vals[2] + ', ' + vals[3] + ')의 차로 규칙을 먼저 찾게 하세요.'
        };
      }
    },
    {
      id: 'u12_5_lv4_num_find_nth_term',
      lessonIds: ['1-2-u5-l4'],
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
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l4',
          sourceTag: '★심화',
          prompt: '다음 수 배열의 규칙대로 수를 계속 이어 쓸 때, 앞에서 <b>' + nth + '번째</b>에 오는 수는 얼마일까요?',
          speechText: start + ', ' + (start + step) + ', ' + (start + step * 2) + ', ' + (start + step * 3) + ' 규칙대로 이어 쓸 때 ' + nth + '번째 수는 얼마인가요?',
          visual: { type: 'number-strip', cells: cells },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [step + '씩 커지는 규칙이에요.', '4번째 ' + cells[3] + '에서 ' + (nth - 4) + '번 더 뛰어 세면 ' + ans + '이에요!'],
          explanation: step + '씩 커지는 규칙으로 ' + nth + '번째 수는 ' + ans + '입니다.',
          parentTip: '5번째, 6번째… 순서를 적어 가며 세면 빠뜨리지 않아요.'
        };
      }
    },

    /* ======================== 5차시 (l5): 수 배열표에서 규칙을 찾아볼까요 ======================== */
    {
      id: 'u12_5_lv1_hchart_row_col_blank',
      lessonIds: ['1-2-u5-l5'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const from = rng.pick([1, 11, 21, 31, 41, 51]);
        const to = from + 39;
        const target = rng.int(from + 11, to - 1);
        return {
          fp: 'u12_5_l5_blank_' + from + '_' + target,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l5',
          sourceTag: '교과서 개념',
          prompt: '수 배열표에서 <b>빈칸</b>에 알맞은 수를 구해 보세요.',
          speechText: '수 배열표에서 빈칸에 알맞은 수는 얼마인가요?',
          visual: { type: 'hundred-chart', from: from, to: to, cols: 10, blanks: [target] },
          inputType: 'keypad',
          answer: String(target),
          answerDisplay: String(target),
          hints: ['오른쪽으로 1씩, 아래로 10씩 커져요.', '빈칸에 알맞은 수는 ' + target + '이에요!'],
          explanation: '수 배열표의 가로(+1)·세로(+10) 규칙으로 빈칸은 ' + target + '입니다.',
          parentTip: '익힘책 76쪽 1~3번(1~100 수 배열표 빈칸 채우기) 유형입니다.'
        };
      }
    },
    {
      id: 'u12_5_lv1_hchart_dir_rule',
      lessonIds: ['1-2-u5-l5'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const isRow = rng.bool();
        const from = rng.pick([1, 11, 21]);
        const to = from + 49;
        let hl = [], ans, dirText;
        if (isRow) {
          const rowStart = from + rng.int(0, 4) * 10;
          for (let i = 0; i < 10; i++) hl.push(rowStart + i);
          ans = '1씩 커집니다'; dirText = '오른쪽으로 갈수록';
        } else {
          const colIdx = rng.int(0, 9);
          for (let r = 0; r < 5; r++) hl.push(from + r * 10 + colIdx);
          ans = '10씩 커집니다'; dirText = '아래로 내려갈수록';
        }
        return {
          fp: 'u12_5_l5_dir_' + (isRow ? 'r' : 'c') + '_' + hl[0] + '_' + from,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l5',
          sourceTag: '교과서 개념',
          prompt: '수 배열표에서 색칠된 수들은 <b>' + dirText + '</b> 어떤 규칙이 있나요?',
          speechText: '수 배열표에서 색칠된 수들은 ' + dirText + ' 어떤 규칙이 있나요?',
          visual: { type: 'hundred-chart', from: from, to: to, cols: 10, highlight: hl },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, ['1씩 커집니다', '10씩 커집니다', '5씩 커집니다', '11씩 커집니다']),
          answer: ans,
          hints: ['이웃한 두 수 ' + hl[0] + '과 ' + hl[1] + '의 차를 구해 보세요.', '따라서 ' + ans + '!'],
          explanation: '색칠된 수들은 ' + dirText + ' ' + ans + '.',
          parentTip: '익힘책 76쪽 1·2번(가로 → 1씩 커짐, 세로 ↓ 10씩 커짐) 핵심 개념입니다.'
        };
      }
    },
    {
      id: 'u12_5_lv2_hchart_reverse_100',
      lessonIds: ['1-2-u5-l5'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        // 익힘책 77쪽 5번: 100부터 1씩 작아지는 거꾸로 수 배열표 (100, 99, 98...)
        const start = rng.pick([100, 90, 80]);
        const col = rng.int(2, 7);
        const base = start - col;
        const askDown = rng.bool();
        const ans = askDown ? base - 10 : base - 1;
        const html = '<table style="margin:0 auto;border-collapse:collapse;font-weight:800;font-size:16px;">' +
          '<tr><td style="width:44px;height:36px;border:2px solid #94A3B8;text-align:center;">' + (base + 1) + '</td>' +
          '<td style="width:44px;height:36px;border:2px solid #94A3B8;text-align:center;background:#ECFDF5;">' + base + '</td>' +
          '<td style="width:44px;height:36px;border:2px solid #94A3B8;text-align:center;' + (!askDown ? 'background:#FEF3C7;border-color:#10B981;' : '') + '">' + (askDown ? (base - 1) : '□') + '</td></tr>' +
          '<tr><td style="width:44px;height:36px;border:2px solid #94A3B8;text-align:center;">' + (base - 9) + '</td>' +
          '<td style="width:44px;height:36px;border:2px solid #94A3B8;text-align:center;' + (askDown ? 'background:#FEF3C7;border-color:#10B981;' : '') + '">' + (askDown ? '□' : (base - 10)) + '</td>' +
          '<td style="width:44px;height:36px;border:2px solid #94A3B8;text-align:center;">' + (base - 11) + '</td></tr></table>';
        return {
          fp: 'u12_5_l5_rev100_' + base + '_' + (askDown ? 'D' : 'R'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l5',
          sourceTag: '수학익힘 유형',
          prompt: '100부터 거꾸로 작아지는 수 배열표의 일부분입니다. <b>□</b> 안에 알맞은 수는 얼마일까요?',
          speechText: '100부터 거꾸로 작아지는 수 배열표 조각에서 네모 안에 알맞은 수는 얼마인가요?',
          visual: { type: 'formula-card', html: html },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '100, 99, 98…처럼 오른쪽으로 1씩, 아래로 10씩 작아지는 표예요.',
            base + '에서 ' + (askDown ? '10' : '1') + ' 작아진 수 ' + ans + '이에요!'
          ],
          explanation: '오른쪽으로 1씩, 아래로 10씩 작아지는 수 배열표이므로 □ = ' + ans + '입니다.',
          parentTip: '익힘책 77쪽 5번(100→71 거꾸로 수 배열표) 유형입니다.'
        };
      }
    },
    {
      id: 'u12_5_lv2_hchart_partial_blank',
      lessonIds: ['1-2-u5-l5'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const from = rng.pick([1, 11, 21, 31]);
        const to = from + 39;
        const center = from + rng.int(1, 2) * 10 + rng.int(1, 8);
        const shown = [center - 10, center - 1, center, center + 1, center + 10];
        const blankChoice = rng.pick([center, center + 10, center - 10, center + 1]);
        return {
          fp: 'u12_5_l5_part_' + from + '_' + center + '_' + blankChoice,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l5',
          sourceTag: '수학익힘 유형',
          prompt: '수 배열표의 일부분을 보고, <b>빈칸</b>에 알맞은 수를 써넣으세요.',
          speechText: '수 배열표의 일부분을 보고 빈칸에 알맞은 수를 구해 보세요.',
          visual: { type: 'hundred-chart', from: from, to: to, cols: 10, showOnly: shown, blanks: [blankChoice] },
          inputType: 'keypad',
          answer: String(blankChoice),
          answerDisplay: String(blankChoice),
          hints: ['오른쪽은 +1, 왼쪽은 −1, 아래는 +10, 위는 −10이에요.', '정답은 ' + blankChoice + '이에요!'],
          explanation: '가로(+1)·세로(+10) 규칙을 이용하면 빈칸에 알맞은 수는 ' + blankChoice + '입니다.',
          parentTip: '기준이 되는 수 하나를 잡고 상하좌우로 이동하며 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_5_lv3_hchart_diagonal_rule',
      lessonIds: ['1-2-u5-l5'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const isRightDown = rng.bool();
        const from = rng.pick([1, 11, 21]);
        const to = from + 49;
        const hl = [];
        let step;
        if (isRightDown) {
          const startCol = rng.int(0, 5);
          for (let r = 0; r < 5; r++) hl.push(from + r * 10 + startCol + r);
          step = 11;
        } else {
          const startCol = rng.int(4, 9);
          for (let r = 0; r < 5; r++) hl.push(from + r * 10 + startCol - r);
          step = 9;
        }
        return {
          fp: 'u12_5_l5_diag_' + step + '_' + hl[0] + '_' + from,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l5',
          sourceTag: '응용',
          prompt: '수 배열표에서 색칠된 수들은 아래쪽 대각선으로 내려갈수록 <b>몇씩</b> 커지나요?',
          speechText: '수 배열표에서 색칠된 수들은 아래쪽 대각선으로 내려갈수록 몇씩 커지나요?',
          visual: { type: 'hundred-chart', from: from, to: to, cols: 10, highlight: hl },
          inputType: 'keypad',
          answer: String(step),
          answerDisplay: step + '씩',
          answerUnit: '씩',
          hints: ['색칠된 두 수 ' + hl[0] + '과 ' + hl[1] + '의 차를 구해 보세요.', step + '씩 커져요!'],
          explanation: hl[0] + ' → ' + hl[1] + ' → ' + hl[2] + '처럼 ' + step + '씩 커지는 규칙입니다.',
          parentTip: '아래로(+10) 가고 오른쪽(+1) 또는 왼쪽(−1)으로 가서 11 또는 9씩 커집니다.'
        };
      }
    },
    {
      id: 'u12_5_lv4_hchart_window_infer',
      lessonIds: ['1-2-u5-l5'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const a = rng.int(1, 7) * 10 + rng.int(2, 8);
        const type = rng.pick(['cross_right_down', 'two_down_one_left', 'two_down_one_right']);
        let ans, gridHtml, stepHint;
        if (type === 'cross_right_down') {
          ans = a + 11; stepHint = a + '의 오른쪽은 ' + (a + 1) + ', 그 아래는 ' + ans;
          gridHtml = '<table style="margin:0 auto;border-collapse:collapse;font-weight:800;font-size:18px;"><tr><td style="width:44px;height:40px;border:2px solid #94A3B8;text-align:center;background:#ECFDF5;">' + a + '</td><td style="width:44px;height:40px;border:2px solid #94A3B8;"></td></tr><tr><td style="width:44px;height:40px;border:2px solid #94A3B8;"></td><td style="width:44px;height:40px;border:2px solid #10B981;text-align:center;background:#FEF3C7;">□</td></tr></table>';
        } else if (type === 'two_down_one_left') {
          ans = a + 19; stepHint = a + '에서 아래로 2칸(' + (a + 20) + '), 왼쪽으로 1칸(' + ans + ')';
          gridHtml = '<table style="margin:0 auto;border-collapse:collapse;font-weight:800;font-size:18px;"><tr><td style="width:44px;height:40px;border:2px solid #94A3B8;"></td><td style="width:44px;height:40px;border:2px solid #94A3B8;text-align:center;background:#ECFDF5;">' + a + '</td></tr><tr><td style="width:44px;height:40px;border:2px solid #94A3B8;"></td><td style="width:44px;height:40px;border:2px solid #94A3B8;"></td></tr><tr><td style="width:44px;height:40px;border:2px solid #10B981;text-align:center;background:#FEF3C7;">□</td><td style="width:44px;height:40px;border:2px solid #94A3B8;"></td></tr></table>';
        } else {
          ans = a + 21; stepHint = a + '에서 아래로 2칸(' + (a + 20) + '), 오른쪽으로 1칸(' + ans + ')';
          gridHtml = '<table style="margin:0 auto;border-collapse:collapse;font-weight:800;font-size:18px;"><tr><td style="width:44px;height:40px;border:2px solid #94A3B8;text-align:center;background:#ECFDF5;">' + a + '</td><td style="width:44px;height:40px;border:2px solid #94A3B8;"></td></tr><tr><td style="width:44px;height:40px;border:2px solid #94A3B8;"></td><td style="width:44px;height:40px;border:2px solid #94A3B8;"></td></tr><tr><td style="width:44px;height:40px;border:2px solid #94A3B8;"></td><td style="width:44px;height:40px;border:2px solid #10B981;text-align:center;background:#FEF3C7;">□</td></tr></table>';
        }
        return {
          fp: 'u12_5_l5_win_' + type + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l5',
          sourceTag: '★심화',
          prompt: '1부터 100까지의 수 배열표에서 잘라 낸 조각입니다. <b>□</b> 안에 알맞은 수는 얼마일까요?',
          speechText: '수 배열표 조각에서 네모 안에 알맞은 수는 얼마일까요?',
          visual: { type: 'formula-card', html: gridHtml },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [stepHint + '이에요.', '□ = ' + ans + '이에요!'],
          explanation: stepHint + '이므로 □는 ' + ans + '입니다.',
          parentTip: '빈칸을 따라 직접 숫자를 하나씩 채워 가며 이동하면 실수를 줄일 수 있어요.'
        };
      }
    },

    /* ======================== 6차시 (l6): 규칙을 여러 가지 방법으로 나타내 볼까요 (신규!) ======================== */
    {
      id: 'u12_5_l6_lv1_pic_to_sym',
      lessonIds: ['1-2-u5-l6'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        // 익힘책 78쪽 1번: 그림 규칙을 ○, △ 기호로 바꾸어 나타내기
        const picked = rng.sample(ICON_LIST, 2);
        const a = picked[0], b = picked[1];
        const kind = rng.pick(['AB', 'ABB', 'AAB']);
        let shown, ans, wrongs;
        if (kind === 'AB') {
          shown = [a.kind, b.kind, a.kind, b.kind, a.kind, b.kind];
          ans = '○ △ ○ △ ○ △';
          wrongs = ['○ △ △ ○ △ △', '○ ○ △ ○ ○ △', '△ ○ ○ △ ○ ○'];
        } else if (kind === 'ABB') {
          shown = [a.kind, b.kind, b.kind, a.kind, b.kind, b.kind];
          ans = '○ △ △ ○ △ △';
          wrongs = ['○ △ ○ △ ○ △', '○ ○ △ ○ ○ △', '△ ○ △ △ ○ △'];
        } else {
          shown = [a.kind, a.kind, b.kind, a.kind, a.kind, b.kind];
          ans = '○ ○ △ ○ ○ △';
          wrongs = ['○ △ △ ○ △ △', '○ △ ○ △ ○ △', '△ △ ○ △ △ ○'];
        }
        return {
          fp: 'u12_5_l6_p2s_' + kind + '_' + a.kind + '_' + b.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l6',
          sourceTag: '교과서 개념',
          prompt: a.name + '를 <b>○</b>, ' + b.name + '를 <b>△</b>로 바꾸어 다음 그림의 규칙을 바르게 나타낸 것을 고르세요.',
          speechText: a.name + '를 동그라미, ' + b.name + '를 세모로 바꾸어 그림의 규칙을 바르게 나타낸 것을 고르세요.',
          visual: { type: 'icon-strip', items: shown },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, wrongs),
          answer: ans,
          answerDisplay: ans,
          hints: [
            a.name + ' 자리에는 ○, ' + b.name + ' 자리에는 △를 차례대로 써 보세요.',
            '바르게 나타낸 것은 ‘' + ans + '’이에요!'
          ],
          explanation: a.name + '→○, ' + b.name + '→△로 하나씩 바꾸면 ‘' + ans + '’입니다.',
          parentTip: '익힘책 78쪽 1번(큰 꽃·작은 꽃 규칙을 ○, △로 나타내기) 핵심 개념입니다.'
        };
      }
    },
    {
      id: 'u12_5_l6_lv1_num_code_fill',
      lessonIds: ['1-2-u5-l6'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        // 익힘책 78쪽 2번 & 79쪽 3번: 1,3,1,3 / 4,0,4,0 / 2,5,5,2,5,5 수로 나타낸 규칙 빈칸 채우기
        const patterns = [
          { seq: [1, 3, 1, 3, 1, 3], blank: 5 },
          { seq: [4, 0, 4, 0, 4, 0], blank: 4 },
          { seq: [2, 5, 5, 2, 5, 5, 2, 5], blank: 5 },
          { seq: [7, 7, 2, 7, 7, 2, 7, 7], blank: 5 }
        ];
        const sc = rng.pick(patterns);
        const ans = sc.seq[sc.blank];
        const cells = sc.seq.map(function (v, i) { return i === sc.blank ? null : v; });
        return {
          fp: 'u12_5_l6_ncf_' + sc.seq.slice(0, 3).join('_') + '_' + sc.blank,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l6',
          sourceTag: '교과서 개념',
          prompt: '규칙을 수로 나타냈습니다. <b>?</b>에 알맞은 수를 써넣으세요.',
          speechText: '규칙을 수로 나타낸 줄에서 물음표 자리에 알맞은 수는 얼마인가요?',
          visual: { type: 'number-strip', cells: cells },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['어떤 숫자들이 한 묶음으로 반복되고 있는지 살펴보세요.', '빈칸에 알맞은 수는 ' + ans + '이에요!'],
          explanation: '되풀이되는 수의 규칙에 따라 빈칸에는 ' + ans + '이 들어갑니다.',
          parentTip: '익힘책 78쪽 2번(1,3,1,3 / 4,0,4,0)과 79쪽 3번(2,5,5,2,5,5) 활동 유형입니다.'
        };
      }
    },
    {
      id: 'u12_5_l6_lv2_action_to_num',
      lessonIds: ['1-2-u5-l6'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        // 익힘책 79쪽 4번: 동작/소리 규칙(앉기-서기, 박수-발구르기)을 수로 바꾸어 나타내기
        const sets = [
          { acts: '앉기, 서기, 앉기, 서기, 앉기, 서기', map: '앉기 → 1, 서기 → 2', ans: '1, 2, 1, 2, 1, 2', wrongs: ['1, 2, 2, 1, 2, 2', '1, 1, 2, 1, 1, 2', '2, 1, 2, 1, 2, 1'] },
          { acts: '짝, 쿵, 쿵, 짝, 쿵, 쿵', map: '짝 → 2, 쿵 → 5', ans: '2, 5, 5, 2, 5, 5', wrongs: ['2, 5, 2, 5, 2, 5', '2, 2, 5, 2, 2, 5', '5, 2, 2, 5, 2, 2'] },
          { acts: '만세, 만세, 점프, 만세, 만세, 점프', map: '만세 → 3, 점프 → 0', ans: '3, 3, 0, 3, 3, 0', wrongs: ['3, 0, 0, 3, 0, 0', '3, 0, 3, 0, 3, 0', '0, 3, 3, 0, 3, 3'] }
        ];
        const sc = rng.pick(sets);
        return {
          fp: 'u12_5_l6_a2n_' + sc.ans.slice(0, 7),
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l6',
          sourceTag: '수학익힘 유형',
          prompt: '다음 동작·소리 규칙을 <b>' + sc.map + '</b>로 바꾸어 수로 바르게 나타낸 것을 고르세요.',
          speechText: sc.acts + ' 규칙을 ' + sc.map + '로 바꾸어 수로 나타낸 것을 고르세요.',
          visual: { type: 'formula-card', html: '<b>' + sc.acts + '</b>' },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['약속(' + sc.map + ')에 따라 차례대로 숫자로 바꾸어 써 보세요.', '정답은 ‘' + sc.ans + '’이에요!'],
          explanation: sc.map + '로 바꾸면 ‘' + sc.ans + '’입니다.',
          parentTip: '익힘책 79쪽 4번(앉기-서기 동작 규칙 표현)을 수 변환으로 익히는 유형입니다.'
        };
      }
    },
    {
      id: 'u12_5_lv3_make_same_rule',
      lessonIds: ['1-2-u5-l6'],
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
        const descMap = { AB: '2개씩 번갈아 반복', ABB: '1개, 2개씩 반복', AAB: '2개, 1개씩 반복', ABC: '서로 다른 3개가 반복' };
        return {
          fp: 'u12_5_l6_same_' + kind + '_' + a.kind + '_' + b.kind + '_' + syms[0],
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l6',
          sourceTag: '응용',
          prompt: '다음 그림의 규칙과 <b>같은 규칙</b>으로 기호로 나타낸 것을 골라 보세요.',
          speechText: '주어진 그림의 규칙과 같은 규칙으로 나타낸 것을 골라 보세요.',
          visual: { type: 'icon-strip', items: shown },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, cand),
          answer: ans,
          hints: ['주어진 그림은 ‘' + descMap[kind] + '’되는 규칙이에요.', '같은 규칙은 ‘' + ans + '’이에요!'],
          explanation: '‘' + descMap[kind] + '’되는 같은 규칙으로 나타낸 것은 ‘' + ans + '’입니다.',
          parentTip: '그림을 다른 기호나 숫자로 바꾸어도 규칙의 구조(AB, ABB, AAB, ABC)가 같음을 이해하는 핵심 문제입니다.'
        };
      }
    },

    /* ======================== 7차시 (l7): 규칙 찾기 문제를 해결해 볼까요 ======================== */
    {
      id: 'u12_5_lv1_solve_box_pat',
      lessonIds: ['1-2-u5-l7'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const picked = rng.sample(ICON_LIST, 4);
        const a = picked[0], b = picked[1], c = picked[2], d = picked[3];
        const kind = rng.pick(['AB', 'ABB', 'AAB', 'ABC']);
        let base, blankIdx, unitText;
        if (kind === 'AB') { base = [a, b, a, b, a, b, a, b]; blankIdx = 6; unitText = a.name + ', ' + b.name; }
        else if (kind === 'ABB') { base = [a, b, b, a, b, b, a, b, b]; blankIdx = 7; unitText = a.name + ', ' + b.name + ', ' + b.name; }
        else if (kind === 'AAB') { base = [a, a, b, a, a, b, a, a, b]; blankIdx = 8; unitText = a.name + ', ' + a.name + ', ' + b.name; }
        else { base = [a, b, c, a, b, c, a, b, c]; blankIdx = 7; unitText = a.name + ', ' + b.name + ', ' + c.name; }
        const ans = base[blankIdx].name;
        const items = base.map(function (it, idx) { return idx === blankIdx ? { blank: true, mark: '□' } : it.kind; });
        return {
          fp: 'u12_5_l7_bpat_' + kind + '_' + a.kind + '_' + b.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l7',
          sourceTag: '교과서 개념',
          prompt: '케이크 장식의 규칙을 찾아 <b>□</b> 안에 들어갈 알맞은 그림을 고르세요.',
          speechText: '규칙을 찾아 네모 안에 들어갈 그림을 고르세요.',
          visual: { type: 'icon-strip', items: items },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [a.name, b.name, c.name, d.name]),
          answer: ans,
          hints: ['‘' + unitText + '’ 순서로 반복돼요.', '□ 자리에는 ' + ans + '가 들어가요!'],
          explanation: '‘' + unitText + '’이 반복되므로 □에는 ' + ans + '가 들어갑니다.',
          parentTip: '익힘책 80쪽 케이크 장식 규칙 찾기 활동입니다.'
        };
      }
    },
    {
      id: 'u12_5_lv2_solve_two_rule_shape_num',
      lessonIds: ['1-2-u5-l7'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const sh = rng.sample(PAT_SHAPES, 3);
        const s0 = sh[0], s1 = sh[1], s2 = sh[2];
        const step = rng.pick([2, 5, 10]);
        const start = rng.int(1, 5) * step;
        const seq = [
          { sym: s0.sym, num: start }, { sym: s1.sym, num: start + step },
          { sym: s0.sym, num: start + step * 2 }, { sym: s1.sym, num: start + step * 3 }
        ];
        const nextNum = start + step * 4;
        const ans = s0.name + ', ' + nextNum;
        const html = seq.map(function (it) {
          return '<span style="display:inline-block;padding:4px 8px;border:1.5px solid #6EE7B7;border-radius:8px;margin:2px;background:#ECFDF5;">' + it.sym + ' (' + it.num + ')</span>';
        }).join(' → ') + ' → <span style="display:inline-block;padding:4px 10px;border:2px dashed #10B981;border-radius:8px;margin:2px;background:#FEF3C7;">?</span>';
        return {
          fp: 'u12_5_l7_sn_' + s0.shape + '_' + s1.shape + '_' + step + '_' + start,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l7',
          sourceTag: '수학익힘 유형',
          prompt: '모양과 수의 규칙을 모두 찾아 <b>?</b>에 알맞은 것을 골라 보세요.',
          speechText: '모양과 수의 규칙을 모두 찾아 물음표 자리에 알맞은 것을 골라 보세요.',
          visual: { type: 'formula-card', html: html },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [s1.name + ', ' + nextNum, s0.name + ', ' + (nextNum + step), s2.name + ', ' + nextNum]),
          answer: ans,
          hints: ['모양은 ' + s0.sym + ' → ' + s1.sym + ' 반복, 수는 ' + step + '씩 커져요.', '다섯째는 ' + ans + '이에요!'],
          explanation: '모양과 수의 규칙을 모두 따르면 ‘' + ans + '’입니다.',
          parentTip: '모양 먼저, 수 나중으로 나누어 규칙을 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_5_lv3_solve_color_shape_combo',
      lessonIds: ['1-2-u5-l7'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const sh = rng.sample(PAT_SHAPES, 2);
        const cols = rng.sample(PAT_COLORS, 3);
        const items = [];
        for (let i = 0; i < 7; i++) items.push({ shape: sh[i % 2].shape, color: cols[i % 3].hex });
        items.push({ blank: true, mark: '?' });
        const ansShape = sh[1], ansColor = cols[1], ans = ansColor.name + ' ' + ansShape.name;
        return {
          fp: 'u12_5_l7_combo_' + sh[0].shape + '_' + sh[1].shape + '_' + cols[0].hex + '_' + cols[1].hex,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l7',
          sourceTag: '응용',
          prompt: '모양은 <b>2개씩</b>, 색깔은 <b>3개씩</b> 반복되는 복합 규칙입니다. <b>?</b>에 알맞은 것을 고르세요.',
          speechText: '모양은 두 개씩, 색깔은 세 개씩 반복되는 규칙입니다. 물음표 자리에 알맞은 것을 고르세요.',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [cols[0].name + ' ' + ansShape.name, ansColor.name + ' ' + sh[0].name, cols[2].name + ' ' + sh[0].name]),
          answer: ans,
          hints: ['모양(2개 반복)은 8째가 ' + ansShape.name + ', 색깔(3개 반복)은 8째가 ' + ansColor.name + '이에요.', '정답은 ‘' + ans + '’이에요!'],
          explanation: '모양은 ' + ansShape.name + ', 색깔은 ' + ansColor.name + '이므로 ‘' + ans + '’입니다.',
          parentTip: '모양 규칙과 색깔 규칙을 따로 찾은 뒤 마지막에 합쳐 보세요.'
        };
      }
    },
    {
      id: 'u12_5_lv4_solve_bead_necklace',
      lessonIds: ['1-2-u5-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const picked = rng.sample(ICON_LIST, 2);
        const a = picked[0], b = picked[1];
        const kind = rng.pick(['ABB', 'AAB']);
        const unit = kind === 'ABB' ? [a, b, b] : [a, a, b];
        const unitText = kind === 'ABB' ? (a.name + ', ' + b.name + ', ' + b.name) : (a.name + ', ' + a.name + ', ' + b.name);
        const hideLen = rng.pick([3, 4, 5, 6]);
        const askTarget = rng.bool() ? a : b;
        let cnt = 0;
        for (let i = 0; i < hideLen; i++) if (unit[i % 3] === askTarget) cnt++;
        const frontHtml = unit.map(function (it) { return it.name; }).join(' - ');
        const backStart = hideLen % 3;
        const backHtml = [unit[backStart % 3].name, unit[(backStart + 1) % 3].name, unit[(backStart + 2) % 3].name].join(' - ');
        const html = '<div style="font-size:15px;font-weight:700;line-height:1.8;">' + frontHtml + ' - <span style="display:inline-block;padding:4px 12px;background:#E2E8F0;border:2px dashed #64748B;border-radius:8px;">가려진 ' + hideLen + '개</span> - ' + backHtml + '</div>';
        return {
          fp: 'u12_5_l7_bead_' + kind + '_' + a.kind + '_' + b.kind + '_' + hideLen + '_' + (askTarget === a ? 'a' : 'b'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l7',
          sourceTag: '★심화',
          prompt: '규칙에 따라 그림 카드를 이어 붙이다가 가운데 <b>' + hideLen + '개</b>를 종이로 가렸습니다. 가려진 부분에 들어 있는 <b>' + askTarget.name + '</b>' + josa(askTarget.name, '은/는') + ' 몇 개일까요?',
          speechText: '가운데 ' + hideLen + '개를 가렸습니다. 가려진 부분에 있는 ' + askTarget.name + '는 몇 개일까요?',
          visual: { type: 'formula-card', html: html },
          inputType: 'keypad',
          answer: String(cnt),
          answerDisplay: cnt + '개',
          answerUnit: '개',
          hints: ['‘' + unitText + '’ 3개씩 반복돼요.', '가려진 ' + hideLen + '개를 차례대로 써 보면 ' + cnt + '개예요!'],
          explanation: '가려진 ' + hideLen + '개를 채우면 ' + askTarget.name + '는 ' + cnt + '개입니다.',
          parentTip: '빈칸을 ' + hideLen + '개 그려 놓고 앞의 규칙을 그대로 이어 적어 보게 하세요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('1-2-u5', templates);
})(window);
