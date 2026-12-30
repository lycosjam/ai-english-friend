/* =========================================================
   grades/g1/bank-1-1-u4.js · 1학년 1학기 4단원 [비교하기] 정석 Lv.1~2 (26종)
   - 2022 개정 국정 1-1 교과서(88~103쪽) & 수학익힘(55~64쪽) 5개 전 차시 원형 구성
   - 구조화 분리: 정석 Lv.3~4는 bank-1-1-u4-lv34.js, 변형·오개념·PDF전용은 variants/1-1-u4-*.js
   - 선행 금지: 수치 측정 단위(cm, m, kg, g, L, mL), 10 이상 수, 부등호(>, <), 수직선, 들이 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  MathBank.curriculum.registerUnit({
    id: '1-1-u4',
    semester: '1-1',
    semesterLabel: '1학년 1학기',
    num: 4,
    title: '비교하기',
    shortTitle: '4. 비교하기',
    emoji: '⚖️',
    pages: '교과서 88~103쪽 · 익힘 55~64쪽',
    theme: { main: '#EC4899', dark: '#BE185D', soft: '#FDF2F8', border: '#F9A8D4', light: '#FCE7F3' },
    summary: '길이, 무게, 넓이, 담을 수 있는 양을 직접 비교하고 알맞은 말로 나타내어요.',
    forbidden: '수치 측정(cm, kg, L)·10 이상 수·부등호(>, <)·수직선·들이 용어 금지',
    ready: true,
    phase: 1,
    unitConcept: {
      title: '비교하기 핵심 정리',
      points: [
        '길이는 <b>더 길다 / 더 짧다</b>, 높이는 <b>더 높다(크다) / 더 낮다(작다)</b>, 무게는 <b>더 무겁다 / 더 가볍다</b>로 말해요.',
        '넓이는 <b>더 넓다 / 더 좁다</b>, 담을 수 있는 양은 <b>더 많다 / 더 적다</b>로 비교해요.',
        '세 개 이상을 비교할 때는 <b>가장 ~한 것</b>과 <b>가장 ~하지 않은 것</b>을 차례로 찾아요.'
      ],
      example: {
        q: '연필, 크레파스, 자 중 가장 긴 것은 무엇일까요?',
        step: '한쪽 끝을 나란히 맞추어 대어 보거나 칸 수를 세어 길이를 비교해요.',
        a: '가장 길게 나온 물건'
      }
    },
    lessons: [
      {
        id: '1-1-u4-l1',
        order: 1,
        title: '어느 것이 더 길까요',
        pages: '교 92~93 · 익 56~57',
        summary: '두 물건과 세 물건의 길이·키·높이를 비교하여 말로 나타내어요.',
        concept: {
          bullets: [
            '길이를 비교할 때는 <b>한쪽 끝을 나란히 맞춘 뒤</b> 다른 쪽 끝을 비교해요.',
            '더 긴 쪽은 <b>더 길다</b>, 짧은 쪽은 <b>더 짧다</b>, 높이는 <b>더 높다 / 더 낮다</b>라고 해요.'
          ],
          exampleQ: '한쪽 끝을 맞춘 연필 ㉠(5칸)과 ㉡(8칸) 중 더 긴 것은 무엇일까요?',
          exampleSteps: ['한쪽 끝이 맞추어져 있으므로 칸 수를 세어 보아요.', '8칸인 ㉡이 5칸인 ㉠보다 더 길어요.'],
          exampleA: '㉡'
        }
      },
      {
        id: '1-1-u4-l2',
        order: 2,
        title: '어느 것이 더 무거울까요',
        pages: '교 94~95 · 익 58~59',
        summary: '양팔저울이나 손으로 들어 보아 무게를 비교하고 말로 나타내어요.',
        concept: {
          bullets: [
            '양팔저울에서 <b>아래로 내려간 쪽</b>이 <b>더 무겁고</b>, 올라간 쪽이 <b>더 가벼워요</b>.',
            '양팔저울이 수평이면 양쪽의 무게가 <b>같아요</b>.'
          ],
          exampleQ: '양팔저울에서 왼쪽이 아래로 내려갔다면 어느 쪽이 더 무거울까요?',
          exampleSteps: ['더 무거운 물건이 저울을 아래로 끌어내려요.', '왼쪽이 아래로 내려갔으므로 왼쪽이 더 무거워요.'],
          exampleA: '왼쪽'
        }
      },
      {
        id: '1-1-u4-l3',
        order: 3,
        title: '어느 것이 더 넓을까요',
        pages: '교 96~97 · 익 60~61',
        summary: '물건을 맞대어 포개어 보거나 칸 수를 세어 넓이를 비교해요.',
        concept: {
          bullets: [
            '두 물건을 포개어 보았을 때 <b>남는 부분이 있는 쪽</b>이 <b>더 넓어요</b>.',
            '모양이 다를 때는 같은 크기의 <b>칸 수</b>를 세어 더 많은 쪽이 더 넓어요.'
          ],
          exampleQ: '모눈이 6칸인 돗자리 ㉠과 9칸인 돗자리 ㉡ 중 더 넓은 것은?',
          exampleSteps: ['칸 수가 많을수록 더 넓어요.', '9칸인 ㉡이 6칸인 ㉠보다 더 넓어요.'],
          exampleA: '㉡'
        }
      },
      {
        id: '1-1-u4-l4',
        order: 4,
        title: '어느 것에 더 많이 담을 수 있을까요',
        pages: '교 98~99 · 익 62~63',
        summary: '그릇에 담을 수 있는 양을 옮겨 붓기나 컵 수로 비교하여 말해요.',
        concept: {
          bullets: [
            '한 그릇에 물을 가득 채워 다른 그릇에 부었을 때 <b>넘치면</b> 처음 그릇에 더 많이 담을 수 있어요.',
            '같은 작은 컵으로 물을 부었을 때 <b>더 많이 들어간 그릇</b>이 담을 수 있는 양이 더 많아요.'
          ],
          exampleQ: '작은 컵으로 물통 가에는 4컵, 나에는 6컵이 들어갔어요. 더 많이 담을 수 있는 것은?',
          exampleSteps: ['작은 컵으로 더 많이 들어간 쪽이 담을 수 있는 양이 더 많아요.', '6컵이 들어간 나가 더 많이 담을 수 있어요.'],
          exampleA: '나'
        }
      },
      {
        id: '1-1-u4-l5',
        order: 5,
        title: '비교하기 문제를 해결해 볼까요',
        pages: '교 100~103 · 익 64',
        summary: '길이, 무게, 넓이, 담을 수 있는 양을 알맞은 말과 방법으로 종합 비교해요.',
        concept: {
          bullets: [
            '길이(길다/짧다), 무게(무겁다/가볍다), 넓이(넓다/좁다), 담을 수 있는 양(많다/적다)을 구분해 말해요.',
            '세 가지 이상의 조건이 나올 때는 순서대로 적어 보며 알맞은 것을 찾아요.'
          ],
          exampleQ: '지아는 민준이보다 키가 크고, 민준이는 서연이보다 키가 큽니다. 키가 가장 큰 사람은?',
          exampleSteps: ['키가 큰 순서대로 적으면 지아 → 민준 → 서연이에요.', '따라서 키가 가장 큰 사람은 지아예요.'],
          exampleA: '지아'
        }
      }
    ]
  });

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린', '시율'];
  const COLORS = ['#F97316', '#3B82F6', '#10B981', '#EC4899', '#8B5CF6', '#EAB308'];

  const LEN_ITEMS = [
    { kind: 'pencil', name: '연필' },
    { kind: 'crayon', name: '크레파스' },
    { kind: 'ribbon', name: '리본' },
    { kind: 'bar', name: '막대' }
  ];

  const SCALE_HEAVY = [
    { kind: 'apple', name: '사과' },
    { kind: 'ball', name: '공' },
    { kind: 'bear', name: '곰 인형' },
    { kind: 'duck', name: '오리 인형' },
    { kind: 'car', name: '장난감 자동차' }
  ];

  const SCALE_LIGHT = [
    { kind: 'candy', name: '사탕' },
    { kind: 'cookie', name: '과자' },
    { kind: 'strawberry', name: '딸기' },
    { kind: 'flower', name: '꽃' }
  ];

  const CUP_KINDS = [
    { kind: 'cup', name: '컵' },
    { kind: 'bottle', name: '물병' },
    { kind: 'jar', name: '병' }
  ];

  // 1-1 4단원 범위(9 이하) 서로 다른 넓이 도형 풀 (넓이: 4, 5, 6, 7, 8, 9 · 최대 3×3 컴팩트 비율)
  const AREA_POOL_9 = [
    { w: 2, h: 2, area: 4, key: '2x2' },
    { cells: [[0,0],[0,1],[1,0],[1,1],[1,2]], area: 5, key: 'c5' },
    { w: 3, h: 2, area: 6, key: '3x2' },
    { cells: [[0,0],[0,1],[1,0],[1,1],[1,2],[2,0],[2,1]], area: 7, key: 'c7' },
    { cells: [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,0],[2,1]], area: 8, key: 'c8' },
    { w: 3, h: 3, area: 9, key: '3x3' }
  ];
  function toAreaItem(shape, label, color) {
    const it = { color: color };
    if (label) it.label = label;
    if (shape.cells) it.cells = shape.cells;
    else { it.w = shape.w; it.h = shape.h; }
    return it;
  }

  function distinctInts(rng, count, min, max) {
    const pool = [];
    for (let i = min; i <= max; i++) pool.push(i);
    return rng.shuffle(pool).slice(0, count);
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
    /* ==================== 1차시: 어느 것이 더 길까요 (Lv.1 3 + Lv.2 3) ==================== */
    {
      id: 'u11_4_lv1_len_two',
      lessonIds: ['1-1-u4-l1'],
      level: 1,
      family: 'f_len_two',
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const item = rng.pick(LEN_ITEMS);
        const lens = distinctInts(rng, 2, 3, 9);
        const a = lens[0], b = lens[1];
        const askLong = rng.bool();
        const ans = askLong ? (a > b ? '㉠' : '㉡') : (a < b ? '㉠' : '㉡');
        const word = askLong ? '더 긴' : '더 짧은';
        const cols = rng.sample(COLORS, 2);
        return {
          fp: 'u11_4_l1_two_' + item.kind + '_' + a + '_' + b + '_' + (askLong ? 'L' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l1',
          sourceTag: '교과서 개념 · 두 길이 비교',
          prompt: '두 ' + item.name + ' 중 <b>' + word + '</b> 것은 어느 것인가요?',
          visual: {
            type: 'length-bars',
            align: 'left',
            items: [
              { label: '㉠', len: a, kind: item.kind, color: cols[0] },
              { label: '㉡', len: b, kind: item.kind, color: cols[1] }
            ]
          },
          inputType: 'choice',
          choices: ['㉠', '㉡'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '두 ' + item.name + '의 왼쪽 끝이 나란히 맞추어져 있어요.',
            '오른쪽 끝을 살펴보고 ' + word + ' 것을 찾아요.'
          ],
          explanation: '왼쪽 끝을 맞추었을 때 ' + word + ' ' + ko.w(item.name, '은/는') + ' ' + ans + '입니다.',
          parentTip: '길이를 비교할 때는 한쪽 끝을 기준선에 꼭 맞추어야 정확히 알 수 있어요.'
        };
      }
    },
    {
      id: 'u11_4_lv1_height_two',
      lessonIds: ['1-1-u4-l1'],
      level: 1,
      family: 'f_height_two',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const kindObj = rng.pick([
          { kind: 'tree', name: '나무', askH: '더 높은', askL: '더 낮은' },
          { kind: 'bar', name: '막대', askH: '더 높은', askL: '더 낮은' },
          { kind: 'pencil', name: '연필', askH: '더 높은', askL: '더 낮은' },
          { kind: 'crayon', name: '크레파스', askH: '더 큰', askL: '더 작은' }
        ]);
        const lens = distinctInts(rng, 2, 3, 9);
        const a = lens[0], b = lens[1];
        const askHigh = rng.bool();
        const ans = askHigh ? (a > b ? '㉠' : '㉡') : (a < b ? '㉠' : '㉡');
        const word = askHigh ? kindObj.askH : kindObj.askL;
        const cols = rng.sample(COLORS, 2);
        return {
          fp: 'u11_4_l1_ht2_' + kindObj.kind + '_' + a + '_' + b + '_' + (askHigh ? 'H' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l1',
          sourceTag: '교과서 개념 · 높이 비교',
          prompt: '두 ' + kindObj.name + ' 중 <b>' + word + '</b> 것은 어느 것인가요?',
          visual: {
            type: 'length-bars',
            vertical: true,
            items: [
              { label: '㉠', len: a, kind: kindObj.kind, color: cols[0] },
              { label: '㉡', len: b, kind: kindObj.kind, color: cols[1] }
            ]
          },
          inputType: 'choice',
          choices: ['㉠', '㉡'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '바닥 선에 나란히 세워져 있어요.',
            '윗부분을 비교해 ' + word + ' 것을 찾아요.'
          ],
          explanation: '바닥을 맞추어 세웠을 때 ' + word + ' ' + ko.w(kindObj.name, '은/는') + ' ' + ans + '입니다.',
          parentTip: '키나 높이를 비교할 때는 바닥에 밑면을 나란히 대고 위쪽을 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_4_lv1_len_word',
      lessonIds: ['1-1-u4-l1'],
      level: 1,
      family: 'f_len_word',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const isVert = rng.bool();
        const item = isVert
          ? rng.pick([{ kind: 'tree', name: '나무' }, { kind: 'bar', name: '탑' }])
          : rng.pick(LEN_ITEMS);
        const lens = distinctInts(rng, 2, 3, 9);
        const a = lens[0], b = lens[1];
        const cols = rng.sample(COLORS, 2);
        const ans = isVert
          ? (a > b ? '더 높습니다' : '더 낮습니다')
          : (a > b ? '더 깁니다' : '더 짧습니다');
        const choices = isVert
          ? rng.shuffle(['더 높습니다', '더 낮습니다'])
          : rng.shuffle(['더 깁니다', '더 짧습니다']);
        const reason = a > b
          ? (isVert ? '더 높아서' : '더 길어서')
          : (isVert ? '더 낮아서' : '더 짧아서');
        return {
          fp: 'u11_4_l1_word_' + (isVert ? 'V_' : 'H_') + item.kind + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l1',
          sourceTag: '교과서 개념 · 비교 말 완성',
          prompt: '그림을 보고 빈칸에 알맞은 말을 고르세요.<br><b>㉠은 ㉡보다 ( &nbsp;&nbsp;&nbsp;&nbsp; ).</b>',
          visual: {
            type: 'length-bars',
            vertical: isVert,
            align: 'left',
            items: [
              { label: '㉠', len: a, kind: item.kind, color: cols[0] },
              { label: '㉡', len: b, kind: item.kind, color: cols[1] }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '㉠을 기준으로 ㉡과 비교해 말해야 해요.',
            '㉠은 ㉡보다 ' + ans + '!'
          ],
          explanation: '㉠이 ㉡보다 ' + reason + ' ‘' + ans + '’' + ko.j(ans, '이/가') + ' 알맞습니다.',
          parentTip: '‘㉠은 ㉡보다 ~’처럼 비교하는 기준을 분명히 읽고 말하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_4_lv2_len_three',
      lessonIds: ['1-1-u4-l1'],
      level: 2,
      family: 'f_len_three',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const item = rng.pick(LEN_ITEMS);
        const lens = distinctInts(rng, 3, 2, 9);
        const askLong = rng.bool();
        const targetVal = askLong ? Math.max.apply(null, lens) : Math.min.apply(null, lens);
        const labels = ['㉠', '㉡', '㉢'];
        const ans = labels[lens.indexOf(targetVal)];
        const word = askLong ? '가장 긴' : '가장 짧은';
        const cols = rng.sample(COLORS, 3);
        return {
          fp: 'u11_4_l1_three_' + item.kind + '_' + lens.join('_') + '_' + (askLong ? 'L' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l1',
          sourceTag: '수학익힘 유형 · 세 길이 비교',
          prompt: '세 ' + item.name + ' 중 <b>' + word + '</b> 것은 어느 것인가요?',
          visual: {
            type: 'length-bars',
            align: 'left',
            items: [
              { label: '㉠', len: lens[0], kind: item.kind, color: cols[0] },
              { label: '㉡', len: lens[1], kind: item.kind, color: cols[1] },
              { label: '㉢', len: lens[2], kind: item.kind, color: cols[2] }
            ]
          },
          inputType: 'choice',
          choices: labels,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '세 ' + item.name + ' 모두 왼쪽 끝이 나란히 맞추어져 있어요.',
            '오른쪽 끝을 비교해 ' + word + ' 것을 찾아요.'
          ],
          explanation: '오른쪽 끝을 비교하면 ' + word + ' ' + ko.w(item.name, '은/는') + ' ' + ans + '입니다.',
          parentTip: '세 물건을 비교할 때는 ‘가장 길다 / 가장 짧다’라는 표현을 쓰도록 지도해 주세요.'
        };
      }
    },
    {
      id: 'u11_4_lv2_height_three',
      lessonIds: ['1-1-u4-l1'],
      level: 2,
      family: 'f_height_three',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const kindObj = rng.pick([
          { kind: 'tree', name: '나무' },
          { kind: 'bar', name: '막대' },
          { kind: 'pencil', name: '연필' }
        ]);
        const lens = distinctInts(rng, 3, 2, 9);
        const askHigh = rng.bool();
        const targetVal = askHigh ? Math.max.apply(null, lens) : Math.min.apply(null, lens);
        const labels = ['㉠', '㉡', '㉢'];
        const ans = labels[lens.indexOf(targetVal)];
        const word = askHigh ? '가장 높은' : '가장 낮은';
        const cols = rng.sample(COLORS, 3);
        return {
          fp: 'u11_4_l1_ht3_' + kindObj.kind + '_' + lens.join('_') + '_' + (askHigh ? 'H' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l1',
          sourceTag: '수학익힘 유형 · 세 높이 비교',
          prompt: '세 ' + kindObj.name + ' 중 <b>' + word + '</b> 것은 어느 것인가요?',
          visual: {
            type: 'length-bars',
            vertical: true,
            items: [
              { label: '㉠', len: lens[0], kind: kindObj.kind, color: cols[0] },
              { label: '㉡', len: lens[1], kind: kindObj.kind, color: cols[1] },
              { label: '㉢', len: lens[2], kind: kindObj.kind, color: cols[2] }
            ]
          },
          inputType: 'choice',
          choices: labels,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '모두 같은 바닥 위에 세워져 있어요.',
            '윗부분을 보고 ' + word + ' 것을 찾아요.'
          ],
          explanation: '바닥에서부터 높이를 비교하면 ' + word + ' 것은 ' + ans + '입니다.',
          parentTip: '세 물건 중 가장 높은 것과 가장 낮은 것을 모두 짚어 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_4_lv2_len_cells_count',
      lessonIds: ['1-1-u4-l1'],
      level: 2,
      family: 'f_len_cells',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const lens = distinctInts(rng, 2, 3, 9);
        const a = lens[0], b = lens[1];
        const diff = Math.abs(a - b);
        const longer = a > b ? '㉠' : '㉡';
        const shorter = a > b ? '㉡' : '㉠';
        const cols = rng.sample(COLORS, 2);
        return {
          fp: 'u11_4_l1_cell_diff_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l1',
          sourceTag: '수학익힘 유형 · 칸 수 차이',
          prompt: ko.w(longer, '은/는') + ' ' + shorter + '보다 <b>몇 칸</b> 더 긴가요?',
          visual: {
            type: 'length-bars',
            align: 'left',
            cells: true,
            items: [
              { label: '㉠', len: a, color: cols[0] },
              { label: '㉡', len: b, color: cols[1] }
            ]
          },
          inputType: 'keypad',
          answer: String(diff),
          answerDisplay: diff + '칸',
          answerUnit: '칸',
          hints: [
            '㉠은 ' + a + '칸, ㉡은 ' + b + '칸이에요.',
            Math.max(a, b) + '칸에서 ' + Math.min(a, b) + '칸을 빼면 ' + diff + '칸이에요!'
          ],
          explanation: '㉠은 ' + a + '칸, ㉡은 ' + b + '칸이므로 ' + ko.w(longer, '이/가') + ' ' + shorter + '보다 ' + diff + '칸 더 깁니다.',
          parentTip: '블록이나 모눈 칸 수를 세어 길이를 비교하는 활동이 측정 감각의 기초가 됩니다.'
        };
      }
    },

    /* ==================== 2차시: 어느 것이 더 무거울까요 (Lv.1 3 + Lv.2 2) ==================== */
    {
      id: 'u11_4_lv1_weight_scale',
      lessonIds: ['1-1-u4-l2'],
      level: 1,
      family: 'f_wt_scale',
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const heavy = rng.pick(SCALE_HEAVY);
        const light = rng.pick(SCALE_LIGHT);
        const heavyOnLeft = rng.bool();
        const tilt = heavyOnLeft ? 'left' : 'right';
        const leftObj = heavyOnLeft ? heavy : light;
        const rightObj = heavyOnLeft ? light : heavy;
        const askHeavy = rng.bool();
        const ans = askHeavy ? heavy.name : light.name;
        const word = askHeavy ? '더 무거운' : '더 가벼운';
        return {
          fp: 'u11_4_l2_sc_' + heavy.kind + '_' + light.kind + '_' + tilt + '_' + (askHeavy ? 'H' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l2',
          sourceTag: '교과서 개념 · 양팔저울 비교',
          prompt: '양팔저울을 보고 <b>' + word + '</b> 것을 고르세요.',
          visual: {
            type: 'balance-scale',
            left: { kind: leftObj.kind, count: 1 },
            right: { kind: rightObj.kind, count: 1 },
            tilt: tilt
          },
          inputType: 'choice',
          choices: rng.shuffle([leftObj.name, rightObj.name]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '양팔저울에서 아래로 내려간 쪽이 더 무겁고, 올라간 쪽이 더 가벼워요.',
            (heavyOnLeft ? '왼쪽' : '오른쪽') + '의 ' + ko.w(heavy.name, '이/가') + ' 아래로 내려갔어요.'
          ],
          explanation: '양팔저울에서 아래로 내려간 ' + ko.w(heavy.name, '이/가') + ' 더 무겁고, 올라간 ' + ko.w(light.name, '이/가') + ' 더 가볍습니다.',
          parentTip: '시소 놀이 경험을 떠올리며 아래로 내려간 쪽이 더 무겁다는 점을 연결해 주세요.'
        };
      }
    },
    {
      id: 'u11_4_lv1_weight_word',
      lessonIds: ['1-1-u4-l2'],
      level: 1,
      family: 'f_wt_word',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const heavy = rng.pick(SCALE_HEAVY);
        const light = rng.pick(SCALE_LIGHT);
        const heavyOnLeft = rng.bool();
        const tilt = heavyOnLeft ? 'left' : 'right';
        const leftObj = heavyOnLeft ? heavy : light;
        const rightObj = heavyOnLeft ? light : heavy;
        const ans = heavyOnLeft ? '더 무겁습니다' : '더 가볍습니다';
        return {
          fp: 'u11_4_l2_wd_' + heavy.kind + '_' + light.kind + '_' + tilt,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l2',
          sourceTag: '교과서 개념 · 무게 말 완성',
          prompt: '양팔저울을 보고 알맞은 말을 고르세요.<br><b>' + ko.w(leftObj.name, '은/는') + ' ' + rightObj.name + '보다 ( &nbsp;&nbsp;&nbsp;&nbsp; ).</b>',
          visual: {
            type: 'balance-scale',
            left: { kind: leftObj.kind, count: 1 },
            right: { kind: rightObj.kind, count: 1 },
            tilt: tilt
          },
          inputType: 'choice',
          choices: rng.shuffle(['더 무겁습니다', '더 가볍습니다']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '저울의 어느 쪽이 아래로 내려갔는지 살펴보세요.',
            '왼쪽의 ' + ko.w(leftObj.name, '이/가') + ' ' + (heavyOnLeft ? '아래로 내려갔으므로 더 무겁습니다.' : '위로 올라갔으므로 더 가볍습니다.')
          ],
          explanation: ko.w(leftObj.name, '이/가') + ' ' + (heavyOnLeft ? '내려갔으므로 더 무겁습니다.' : '올라갔으므로 더 가볍습니다.'),
          parentTip: '‘~은 ~보다 더 무겁습니다 / 더 가볍습니다’ 문장으로 소리 내어 말해 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_4_lv1_weight_level',
      lessonIds: ['1-1-u4-l2'],
      level: 1,
      family: 'f_wt_level',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const heavy = rng.pick(SCALE_HEAVY);
        const unit = rng.pick([
          { kind: 'block', name: '블록' },
          { kind: 'cookie', name: '과자' },
          { kind: 'candy', name: '사탕' },
          { kind: 'strawberry', name: '딸기' }
        ]);
        const cnt = rng.int(2, 8);
        const leftHeavy = rng.bool();
        return {
          fp: 'u11_4_l2_lvl_' + heavy.kind + '_' + unit.kind + '_' + cnt + '_' + (leftHeavy ? 'L' : 'R'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l2',
          sourceTag: '교과서 개념 · 수평 저울 읽기',
          prompt: heavy.name + ' 1개와 무게가 같은 ' + ko.w(unit.name, '은/는') + ' 모두 <b>몇 개</b>인가요?',
          visual: {
            type: 'balance-scale',
            left: leftHeavy ? { kind: heavy.kind, count: 1 } : { kind: unit.kind, count: cnt },
            right: leftHeavy ? { kind: unit.kind, count: cnt } : { kind: heavy.kind, count: 1 },
            tilt: 'level'
          },
          inputType: 'keypad',
          answer: String(cnt),
          answerDisplay: cnt + '개',
          answerUnit: '개',
          hints: [
            '양팔저울이 수평이므로 양쪽의 무게가 같아요.',
            unit.name + '의 개수를 하나씩 세어 보면 ' + cnt + '개예요.'
          ],
          explanation: '저울이 수평이므로 ' + heavy.name + ' 1개의 무게는 ' + unit.name + ' ' + cnt + '개의 무게와 같습니다.',
          parentTip: '저울이 수평일 때 양쪽의 무게가 같다는 사실이 무게 비교의 기본이에요.'
        };
      }
    },
    {
      id: 'u11_4_lv2_weight_count_compare',
      lessonIds: ['1-1-u4-l2'],
      level: 2,
      family: 'f_wt_unit_cmp',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const pair = rng.sample(SCALE_HEAVY, 2);
        const aObj = pair[0], bObj = pair[1];
        const counts = distinctInts(rng, 2, 2, 9);
        const aCnt = counts[0], bCnt = counts[1];
        const askHeavy = rng.bool();
        const ans = askHeavy ? (aCnt > bCnt ? aObj.name : bObj.name) : (aCnt < bCnt ? aObj.name : bObj.name);
        const word = askHeavy ? '더 무거운' : '더 가벼운';
        return {
          fp: 'u11_4_l2_cc_' + aObj.kind + '_' + bObj.kind + '_' + aCnt + '_' + bCnt + '_' + (askHeavy ? 'H' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l2',
          sourceTag: '수학익힘 유형 · 블록 수로 무게 비교',
          prompt: aObj.name + ' 1개는 위쪽 블록만큼, ' + bObj.name + ' 1개는 아래쪽 블록만큼의 무게와 같습니다. <b>' + word + '</b> 것은 어느 것인가요?',
          visual: {
            type: 'count-objects',
            perRow: 5,
            rows: [
              { label: aObj.name + ' 1개', iconKind: aObj.kind, kind: 'block', count: aCnt, color: '#3B82F6' },
              { label: bObj.name + ' 1개', iconKind: bObj.kind, kind: 'block', count: bCnt, color: '#F97316' }
            ]
          },
          inputType: 'choice',
          choices: rng.shuffle([aObj.name, bObj.name]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '위쪽 블록은 ' + aCnt + '개, 아래쪽 블록은 ' + bCnt + '개예요.',
            '같은 블록의 수가 많을수록 더 무거워요.'
          ],
          explanation: ko.w(aObj.name, '은/는') + ' 블록 ' + aCnt + '개, ' + ko.w(bObj.name, '은/는') + ' 블록 ' + bCnt + '개와 무게가 같으므로 ' + word + ' 것은 ' + ans + '입니다.',
          parentTip: '같은 기준(블록 수)으로 바꾸어 무게를 비교하는 원리를 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_4_lv2_weight_unit_diff',
      lessonIds: ['1-1-u4-l2'],
      level: 2,
      family: 'f_wt_unit_diff',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const pair = rng.sample(SCALE_HEAVY, 2);
        const counts = distinctInts(rng, 2, 2, 9);
        const aCnt = Math.max(counts[0], counts[1]);
        const bCnt = Math.min(counts[0], counts[1]);
        const diff = aCnt - bCnt;
        return {
          fp: 'u11_4_l2_udiff_' + pair[0].kind + '_' + pair[1].kind + '_' + aCnt + '_' + bCnt,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l2',
          sourceTag: '수학익힘 유형 · 블록 무게 차이',
          prompt: pair[0].name + ' 1개는 블록 ' + aCnt + '개, ' + pair[1].name + ' 1개는 블록 ' + bCnt + '개와 무게가 같습니다. ' + ko.w(pair[0].name, '은/는') + ' ' + pair[1].name + '보다 블록 <b>몇 개</b>만큼 더 무거운가요?',
          visual: {
            type: 'count-objects',
            perRow: 5,
            rows: [
              { label: pair[0].name + ' 1개', iconKind: pair[0].kind, kind: 'block', count: aCnt, color: '#EC4899' },
              { label: pair[1].name + ' 1개', iconKind: pair[1].kind, kind: 'block', count: bCnt, color: '#10B981' }
            ]
          },
          inputType: 'keypad',
          answer: String(diff),
          answerDisplay: diff + '개',
          answerUnit: '개',
          hints: [
            '위쪽 블록 ' + aCnt + '개와 아래쪽 블록 ' + bCnt + '개의 차이를 구해 보아요.',
            aCnt + ' − ' + bCnt + ' = ' + diff + '개예요!'
          ],
          explanation: '블록 수의 차이는 ' + aCnt + ' − ' + bCnt + ' = ' + diff + '이므로 블록 ' + diff + '개만큼 더 무겁습니다.',
          parentTip: '그림의 블록을 하나씩 짝지어 보고 남는 블록 수를 세어도 좋아요.'
        };
      }
    },

    /* ==================== 3차시: 어느 것이 더 넓을까요 (Lv.1 3 + Lv.2 3) ==================== */
    {
      id: 'u11_4_lv1_area_overlap',
      lessonIds: ['1-1-u4-l3'],
      level: 1,
      family: 'f_area_overlap',
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const objName = rng.pick(['돗자리', '방석', '색종이', '손수건']);
        const swapLabels = rng.bool();
        const bigLbl = swapLabels ? '㉡' : '㉠';
        const smallLbl = swapLabels ? '㉠' : '㉡';
        const askWide = rng.bool();
        const ans = askWide ? bigLbl : smallLbl;
        const word = askWide ? '더 넓은' : '더 좁은';
        return {
          fp: 'u11_4_l3_ov_' + objName + '_' + bigLbl + '_' + (askWide ? 'W' : 'N'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l3',
          sourceTag: '교과서 개념 · 포개어 넓이 비교',
          prompt: '두 ' + ko.w(objName, '을/를') + ' 포개어 놓았습니다. <b>' + word + '</b> 것은 어느 것인가요?',
          visual: {
            type: 'area-overlap-card',
            mode: 'overlap',
            big: { label: bigLbl, w: 148, h: 80, color: '#60A5FA' },
            small: { label: smallLbl, w: 92, h: 50, color: '#F59E0B' },
            caption: '모서리를 맞추어 포개어 보았어요.'
          },
          inputType: 'choice',
          choices: ['㉠', '㉡'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '두 ' + ko.w(objName, '을/를') + ' 포개었을 때 바깥으로 남는 부분이 있는 쪽이 더 넓어요.',
            ko.w(bigLbl, '이/가') + ' ' + smallLbl + '보다 바깥으로 남아 있으므로 ' + word + ' 것은 ' + ko.w(ans, '이에요/예요') + '!'
          ],
          explanation: '포개어 보았을 때 남는 부분이 있는 ' + ko.w(bigLbl, '이/가') + ' 더 넓고 ' + ko.w(smallLbl, '이/가') + ' 더 좁으므로 ' + word + ' 것은 ' + ans + '입니다.',
          parentTip: '교과서 96쪽처럼 두 물건을 직접 포개어 남는 부분으로 넓이를 비교하는 원리입니다.'
        };
      }
    },
    {
      id: 'u11_4_lv1_area_word',
      lessonIds: ['1-1-u4-l3'],
      level: 1,
      family: 'f_area_word',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const pair = rng.sample([[1, 2], [2, 2], [2, 3], [3, 3]], 2);
        const s0 = pair[0], s1 = pair[1];
        const area0 = s0[0] * s0[1];
        const area1 = s1[0] * s1[1];
        const ans = area0 > area1 ? '더 넓습니다' : '더 좁습니다';
        const cols = rng.sample(COLORS, 2);
        return {
          fp: 'u11_4_l3_aw_' + s0.join('x') + '_' + s1.join('x'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l3',
          sourceTag: '교과서 개념 · 넓이 말 완성',
          prompt: '그림을 보고 빈칸에 알맞은 말을 고르세요.<br><b>㉠은 ㉡보다 ( &nbsp;&nbsp;&nbsp;&nbsp; ).</b>',
          visual: {
            type: 'area-grid',
            showGrid: false,
            items: [
              { label: '㉠', w: s0[0], h: s0[1], color: cols[0] },
              { label: '㉡', w: s1[0], h: s1[1], color: cols[1] }
            ]
          },
          inputType: 'choice',
          choices: rng.shuffle(['더 넓습니다', '더 좁습니다']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '㉠과 ㉡의 크기를 비교해 보세요.',
            '㉠은 ㉡보다 ' + ans + '!'
          ],
          explanation: '㉠이 ㉡보다 ' + (area0 > area1 ? '더 넓으므로 ‘더 넓습니다’' : '더 좁으므로 ‘더 좁습니다’') + '가 알맞습니다.',
          parentTip: '‘크다/작다’ 대신 넓이를 말할 때는 ‘넓다/좁다’를 쓰도록 이끌어 주세요.'
        };
      }
    },
    {
      id: 'u11_4_lv1_area_grid_count',
      lessonIds: ['1-1-u4-l3'],
      level: 1,
      family: 'f_area_cnt',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const pick = rng.pick(AREA_POOL_9);
        const total = pick.area;
        const col = rng.pick(COLORS);
        return {
          fp: 'u11_4_l3_cnt_' + pick.key + '_' + col,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l3',
          sourceTag: '교과서 개념 · 모눈 칸 세기',
          prompt: '색칠한 도형은 작은 네모 <b>몇 칸</b>인가요?',
          visual: {
            type: 'area-grid',
            showGrid: true,
            items: [toAreaItem(pick, null, col)]
          },
          inputType: 'keypad',
          answer: String(total),
          answerDisplay: total + '칸',
          answerUnit: '칸',
          hints: [
            '모눈의 작은 네모를 하나씩 세어 보아요.',
            '모두 ' + total + '칸이에요!'
          ],
          explanation: '작은 네모 칸을 모두 세면 ' + total + '칸입니다.',
          parentTip: '곱셈을 쓰지 않고 한 칸씩, 또는 한 줄씩 이어 세기로 칸 수를 세도록 해 주세요.'
        };
      }
    },
    {
      id: 'u11_4_lv2_area_three',
      lessonIds: ['1-1-u4-l3'],
      level: 2,
      family: 'f_area_three',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const picked = rng.sample(AREA_POOL_9, 3);
        const areas = picked.map(function (p) { return p.area; });
        const askWide = rng.bool();
        const target = askWide ? Math.max.apply(null, areas) : Math.min.apply(null, areas);
        const labels = ['㉠', '㉡', '㉢'];
        const ans = labels[areas.indexOf(target)];
        const word = askWide ? '가장 넓은' : '가장 좁은';
        const cols = rng.sample(COLORS, 3);
        return {
          fp: 'u11_4_l3_a3_' + areas.join('_') + '_' + (askWide ? 'W' : 'N'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l3',
          sourceTag: '수학익힘 유형 · 세 넓이 비교',
          prompt: '세 도형 중 <b>' + word + '</b> 것은 어느 것인가요?',
          visual: {
            type: 'area-grid',
            showGrid: true,
            items: [
              toAreaItem(picked[0], '㉠', cols[0]),
              toAreaItem(picked[1], '㉡', cols[1]),
              toAreaItem(picked[2], '㉢', cols[2])
            ]
          },
          inputType: 'choice',
          choices: labels,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '㉠ ' + areas[0] + '칸, ㉡ ' + areas[1] + '칸, ㉢ ' + areas[2] + '칸이에요.',
            word + ' 도형은 ' + target + '칸인 ' + ko.w(ans, '이에요/예요') + '!'
          ],
          explanation: '칸 수는 ㉠ ' + areas[0] + '칸, ㉡ ' + areas[1] + '칸, ㉢ ' + areas[2] + '칸이므로 ' + word + ' 것은 ' + ans + '입니다.',
          parentTip: '가로·세로 모양이 다를 때는 작은 칸 수를 세어 비교하면 정확해요.'
        };
      }
    },
    {
      id: 'u11_4_lv2_area_diff_shape',
      lessonIds: ['1-1-u4-l3'],
      level: 2,
      family: 'f_area_shape',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const shapes = [
          { cells: [[0,0],[1,0],[2,0],[2,1],[2,2]], cnt: 5 },
          { cells: [[0,0],[0,1],[1,1],[1,2],[2,2],[2,3]], cnt: 6 },
          { cells: [[0,1],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2]], cnt: 7 },
          { cells: [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,0],[2,1]], cnt: 8 },
          { cells: [[0,0],[0,1],[1,0],[1,1],[1,2],[2,1],[2,2],[2,3],[3,2]], cnt: 9 }
        ];
        const picked = rng.sample(shapes, 2);
        const askWide = rng.bool();
        const ans = askWide ? (picked[0].cnt > picked[1].cnt ? '㉠' : '㉡') : (picked[0].cnt < picked[1].cnt ? '㉠' : '㉡');
        const word = askWide ? '더 넓은' : '더 좁은';
        const cols = rng.sample(COLORS, 2);
        return {
          fp: 'u11_4_l3_ds_' + picked[0].cnt + '_' + picked[1].cnt + '_' + (askWide ? 'W' : 'N'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l3',
          sourceTag: '수학익힘 유형 · 다른 모양 넓이 비교',
          prompt: '모양이 다른 두 도형 중 <b>' + word + '</b> 것은 어느 것인가요?',
          visual: {
            type: 'area-grid',
            showGrid: true,
            items: [
              { label: '㉠', cells: picked[0].cells, color: cols[0] },
              { label: '㉡', cells: picked[1].cells, color: cols[1] }
            ]
          },
          inputType: 'choice',
          choices: ['㉠', '㉡'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '모양이 다를 때는 작은 네모 칸 수를 세어 비교해요.',
            '㉠은 ' + picked[0].cnt + '칸, ㉡은 ' + picked[1].cnt + '칸이에요.'
          ],
          explanation: '㉠은 ' + picked[0].cnt + '칸, ㉡은 ' + picked[1].cnt + '칸이므로 ' + word + ' 도형은 ' + ans + '입니다.',
          parentTip: '겹쳐 보기 어려운 모양은 같은 크기의 칸 수를 세어 비교할 수 있어요.'
        };
      }
    },
    {
      id: 'u11_4_lv2_area_diff_count',
      lessonIds: ['1-1-u4-l3'],
      level: 2,
      family: 'f_area_diff',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const picked = rng.sample(AREA_POOL_9, 2);
        const a0 = picked[0].area;
        const a1 = picked[1].area;
        const diff = Math.abs(a0 - a1);
        const wider = a0 > a1 ? '㉠' : '㉡';
        const narrower = a0 > a1 ? '㉡' : '㉠';
        const cols = rng.sample(COLORS, 2);
        return {
          fp: 'u11_4_l3_dc_' + a0 + '_' + a1,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l3',
          sourceTag: '수학익힘 유형 · 넓이 칸 수 차이',
          prompt: ko.w(wider, '은/는') + ' ' + narrower + '보다 작은 네모 <b>몇 칸</b> 더 넓은가요?',
          visual: {
            type: 'area-grid',
            showGrid: true,
            items: [
              toAreaItem(picked[0], '㉠', cols[0]),
              toAreaItem(picked[1], '㉡', cols[1])
            ]
          },
          inputType: 'keypad',
          answer: String(diff),
          answerDisplay: diff + '칸',
          answerUnit: '칸',
          hints: [
            '㉠은 ' + a0 + '칸, ㉡은 ' + a1 + '칸이에요.',
            Math.max(a0, a1) + ' − ' + Math.min(a0, a1) + ' = ' + diff + '칸이에요!'
          ],
          explanation: '㉠은 ' + a0 + '칸, ㉡은 ' + a1 + '칸이므로 ' + diff + '칸 더 넓습니다.',
          parentTip: '두 도형의 칸 수를 각각 세어 적은 뒤 뺄셈으로 차이를 구해 보게 하세요.'
        };
      }
    },

    /* ==================== 4차시: 어느 것에 더 많이 담을 수 있을까요 (Lv.1 3 + Lv.2 2) ==================== */
    {
      id: 'u11_4_lv1_cap_two',
      lessonIds: ['1-1-u4-l4'],
      level: 1,
      family: 'f_cap_two',
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const cupKind = rng.pick(CUP_KINDS);
        const sizes = rng.shuffle([[2, 1], [4, 2], [5, 3], [6, 4]]).slice(0, 2);
        const cap0 = sizes[0][0] * sizes[0][1];
        const cap1 = sizes[1][0] * sizes[1][1];
        const askMore = rng.bool();
        const ans = askMore ? (cap0 > cap1 ? '㉠' : '㉡') : (cap0 < cap1 ? '㉠' : '㉡');
        const word = askMore ? '더 많이' : '더 적게';
        const col = rng.pick(['#38BDF8', '#60A5FA', '#34D399', '#A78BFA']);
        return {
          fp: 'u11_4_l4_c2_' + cupKind.kind + '_' + sizes[0].join('x') + '_' + sizes[1].join('x') + '_' + (askMore ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l4',
          sourceTag: '교과서 개념 · 담을 수 있는 양',
          prompt: '두 ' + cupKind.name + ' 중 물을 <b>' + word + '</b> 담을 수 있는 것은 어느 것인가요?',
          visual: {
            type: 'capacity-cups',
            items: [
              { label: '㉠', h: sizes[0][0], w: sizes[0][1], fill: 0, kind: cupKind.kind, color: col },
              { label: '㉡', h: sizes[1][0], w: sizes[1][1], fill: 0, kind: cupKind.kind, color: col }
            ]
          },
          inputType: 'choice',
          choices: ['㉠', '㉡'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '두 ' + cupKind.name + '의 크기를 비교해 보아요.',
            '크기가 ' + (askMore ? '더 큰' : '더 작은') + ' ' + cupKind.name + '에 ' + word + ' 담을 수 있어요.'
          ],
          explanation: '크기가 ' + (askMore ? '더 큰' : '더 작은') + ' ' + ans + '에 물을 ' + word + ' 담을 수 있습니다.',
          parentTip: '집에 있는 크기가 다른 두 컵에 직접 물을 부어 보며 양을 비교해 보세요.'
        };
      }
    },
    {
      id: 'u11_4_lv1_cap_water_level',
      lessonIds: ['1-1-u4-l4'],
      level: 1,
      family: 'f_cap_filled',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const cupKind = rng.pick(CUP_KINDS);
        const fills = rng.shuffle([0.2, 0.45, 0.7, 0.9]).slice(0, 2);
        const askMore = rng.bool();
        const ans = askMore ? (fills[0] > fills[1] ? '㉠' : '㉡') : (fills[0] < fills[1] ? '㉠' : '㉡');
        const word = askMore ? '더 많이' : '더 적게';
        const col = rng.pick(['#38BDF8', '#F472B6', '#FBBF24', '#34D399']);
        const h = rng.int(4, 5);
        const w = rng.int(2, 3);
        return {
          fp: 'u11_4_l4_wl_' + cupKind.kind + '_' + Math.round(fills[0] * 100) + '_' + Math.round(fills[1] * 100) + '_' + (askMore ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l4',
          sourceTag: '교과서 개념 · 담긴 양 비교',
          prompt: '크기와 모양이 같은 두 ' + cupKind.name + '에 주스가 담겨 있습니다. 주스가 <b>' + word + '</b> 들어 있는 것은 어느 것인가요?',
          visual: {
            type: 'capacity-cups',
            items: [
              { label: '㉠', h: h, w: w, fill: fills[0], kind: cupKind.kind, color: col },
              { label: '㉡', h: h, w: w, fill: fills[1], kind: cupKind.kind, color: col }
            ]
          },
          inputType: 'choice',
          choices: ['㉠', '㉡'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '두 ' + cupKind.name + '의 크기와 모양이 똑같아요.',
            '주스의 높이가 ' + (askMore ? '더 높은' : '더 낮은') + ' 쪽을 찾아요.'
          ],
          explanation: '같은 크기의 ' + cupKind.name + '이므로 주스의 높이가 ' + (askMore ? '더 높은' : '더 낮은') + ' ' + ans + '에 ' + word + ' 들어 있습니다.',
          parentTip: '그릇의 크기와 모양이 같을 때는 담긴 높이를 보고 양을 바로 비교할 수 있어요.'
        };
      }
    },
    {
      id: 'u11_4_lv1_cap_word',
      lessonIds: ['1-1-u4-l4'],
      level: 1,
      family: 'f_cap_word',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const cupKind = rng.pick(CUP_KINDS);
        const sizes = rng.shuffle([[2, 1], [4, 2], [6, 3]]).slice(0, 2);
        const cap0 = sizes[0][0] * sizes[0][1];
        const cap1 = sizes[1][0] * sizes[1][1];
        const ans = cap0 > cap1 ? '많습니다' : '적습니다';
        const col = rng.pick(['#38BDF8', '#60A5FA', '#34D399']);
        return {
          fp: 'u11_4_l4_cw_' + cupKind.kind + '_' + sizes[0].join('x') + '_' + sizes[1].join('x'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l4',
          sourceTag: '교과서 개념 · 양 비교 말 완성',
          prompt: '두 ' + ko.w(cupKind.name, '을/를') + ' 보고 알맞은 말을 고르세요.<br><b>㉠은 ㉡보다 담을 수 있는 양이 더 ( &nbsp;&nbsp;&nbsp;&nbsp; ).</b>',
          visual: {
            type: 'capacity-cups',
            items: [
              { label: '㉠', h: sizes[0][0], w: sizes[0][1], fill: 0, kind: cupKind.kind, color: col },
              { label: '㉡', h: sizes[1][0], w: sizes[1][1], fill: 0, kind: cupKind.kind, color: col }
            ]
          },
          inputType: 'choice',
          choices: rng.shuffle(['많습니다', '적습니다']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '㉠과 ㉡ 중 어느 쪽이 더 큰가요?',
            '㉠은 ㉡보다 담을 수 있는 양이 더 ' + ans + '!'
          ],
          explanation: '㉠이 ㉡보다 ' + (cap0 > cap1 ? '더 크므로 담을 수 있는 양이 더 많습니다.' : '더 작으므로 담을 수 있는 양이 더 적습니다.'),
          parentTip: '‘크다/작다’ 대신 ‘담을 수 있는 양이 더 많다/적다’라는 표현을 익히도록 해 주세요.'
        };
      }
    },
    {
      id: 'u11_4_lv2_cap_three',
      lessonIds: ['1-1-u4-l4'],
      level: 2,
      family: 'f_cap_three',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const cupKind = rng.pick(CUP_KINDS);
        const sizes = rng.shuffle([[2, 1], [3, 2], [5, 3], [6, 4]]).slice(0, 3);
        const caps = sizes.map(function (s) { return s[0] * s[1]; });
        const askMost = rng.bool();
        const target = askMost ? Math.max.apply(null, caps) : Math.min.apply(null, caps);
        const labels = ['㉠', '㉡', '㉢'];
        const ans = labels[caps.indexOf(target)];
        const word = askMost ? '가장 많은' : '가장 적은';
        const col = rng.pick(['#38BDF8', '#818CF8', '#2DD4BF']);
        return {
          fp: 'u11_4_l4_c3_' + cupKind.kind + '_' + caps.join('_') + '_' + (askMost ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l4',
          sourceTag: '수학익힘 유형 · 세 그릇 비교',
          prompt: '세 ' + cupKind.name + ' 중 담을 수 있는 양이 <b>' + word + '</b> 것은 어느 것인가요?',
          visual: {
            type: 'capacity-cups',
            items: [
              { label: '㉠', h: sizes[0][0], w: sizes[0][1], fill: 0, kind: cupKind.kind, color: col },
              { label: '㉡', h: sizes[1][0], w: sizes[1][1], fill: 0, kind: cupKind.kind, color: col },
              { label: '㉢', h: sizes[2][0], w: sizes[2][1], fill: 0, kind: cupKind.kind, color: col }
            ]
          },
          inputType: 'choice',
          choices: labels,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '세 ' + cupKind.name + '의 크기를 비교해 보아요.',
            '크기가 ' + (askMost ? '가장 큰' : '가장 작은') + ' ' + ko.w(ans, '이에요/예요') + '!'
          ],
          explanation: '세 ' + cupKind.name + ' 중 크기가 ' + (askMost ? '가장 큰' : '가장 작은') + ' ' + ans + '에 담을 수 있는 양이 ' + word + ' 것입니다.',
          parentTip: '세 그릇을 나란히 세워 두고 가장 많이/적게 담을 수 있는 것을 모두 찾아보세요.'
        };
      }
    },
    {
      id: 'u11_4_lv2_cap_count_cups',
      lessonIds: ['1-1-u4-l4'],
      level: 2,
      family: 'f_cap_cups',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const container = rng.pick(['주전자', '물통', '냄비', '양동이']);
        const counts = distinctInts(rng, 2, 2, 9);
        const aCnt = counts[0], bCnt = counts[1];
        const askDiff = rng.bool();
        if (askDiff) {
          const big = Math.max(aCnt, bCnt);
          const small = Math.min(aCnt, bCnt);
          const diff = big - small;
          return {
            fp: 'u11_4_l4_cdiff_' + container + '_' + big + '_' + small,
            lessonId: (ctx && ctx.lessonId) || '1-1-u4-l4',
            sourceTag: '수학익힘 유형 · 컵 수 차이',
            prompt: '가 ' + container + '에는 작은 컵 ' + big + '컵, 나 ' + container + '에는 ' + small + '컵이 들어갑니다. 가 ' + ko.w(container, '은/는') + ' 나 ' + container + '보다 <b>몇 컵</b> 더 많이 담을 수 있나요?',
            visual: {
              type: 'count-objects',
              perRow: 5,
              rows: [
                { label: '가 ' + container, kind: 'cup', count: big, color: '#3B82F6' },
                { label: '나 ' + container, kind: 'cup', count: small, color: '#F59E0B' }
              ]
            },
            inputType: 'keypad',
            answer: String(diff),
            answerDisplay: diff + '컵',
            answerUnit: '컵',
            hints: [
              '위쪽 컵 ' + big + '개와 아래쪽 컵 ' + small + '개의 차이를 구해요.',
              big + ' − ' + small + ' = ' + diff + '컵 더 많이 담을 수 있어요!'
            ],
            explanation: big + ' − ' + small + ' = ' + diff + '이므로 ' + diff + '컵 더 많이 담을 수 있습니다.',
            parentTip: '그림의 컵을 한 개씩 짝지어 남는 컵 수를 세어도 좋아요.'
          };
        }
        const askMore = rng.bool();
        const ans = askMore ? (aCnt > bCnt ? '가' : '나') : (aCnt < bCnt ? '가' : '나');
        const word = askMore ? '더 많이' : '더 적게';
        return {
          fp: 'u11_4_l4_cc_' + container + '_' + aCnt + '_' + bCnt + '_' + (askMore ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l4',
          sourceTag: '수학익힘 유형 · 컵 수로 비교',
          prompt: '작은 컵으로 물을 가득 채웠더니 가 ' + container + '에는 위쪽 컵만큼, 나 ' + container + '에는 아래쪽 컵만큼 들어갔습니다. 물을 <b>' + word + '</b> 담을 수 있는 ' + ko.w(container, '은/는') + ' 어느 것인가요?',
          visual: {
            type: 'count-objects',
            perRow: 5,
            rows: [
              { label: '가 ' + container, kind: 'cup', count: aCnt, color: '#38BDF8' },
              { label: '나 ' + container, kind: 'cup', count: bCnt, color: '#EC4899' }
            ]
          },
          inputType: 'choice',
          choices: ['가', '나'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '가 ' + container + '에는 ' + aCnt + '컵, 나 ' + container + '에는 ' + bCnt + '컵이 들어갔어요.',
            '같은 컵으로 ' + (askMore ? '더 많이' : '더 적게') + ' 들어간 쪽이 ' + ko.w(ans, '이에요/예요') + '!'
          ],
          explanation: '가는 ' + aCnt + '컵, 나는 ' + bCnt + '컵이 들어가므로 ' + word + ' 담을 수 있는 것은 ' + ans + '입니다.',
          parentTip: '작은 컵처럼 같은 기준으로 횟수를 세어 담을 수 있는 양을 비교하는 연습입니다.'
        };
      }
    },

    /* ==================== 5차시: 비교하기 문제를 해결해 볼까요 (Lv.1 2 + Lv.2 2) ==================== */
    {
      id: 'u11_4_lv1_mix_vocab',
      lessonIds: ['1-1-u4-l5'],
      level: 1,
      family: 'f_mix_vocab',
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const scenarios = [
          { text: '운동장이 교실보다 더 ( &nbsp;&nbsp;&nbsp;&nbsp; ).', ans: '넓습니다', opts: ['넓습니다', '좁습니다', '무겁습니다'], key: 'area1' },
          { text: '책가방이 필통보다 더 ( &nbsp;&nbsp;&nbsp;&nbsp; ).', ans: '무겁습니다', opts: ['무겁습니다', '가볍습니다', '짧습니다'], key: 'wt1' },
          { text: '지우개가 연필보다 더 ( &nbsp;&nbsp;&nbsp;&nbsp; ).', ans: '짧습니다', opts: ['짧습니다', '깁니다', '높습니다'], key: 'len1' },
          { text: '큰 양동이는 작은 컵보다 담을 수 있는 양이 더 ( &nbsp;&nbsp;&nbsp;&nbsp; ).', ans: '많습니다', opts: ['많습니다', '적습니다', '높습니다'], key: 'cap1' },
          { text: '기린이 토끼보다 키가 더 ( &nbsp;&nbsp;&nbsp;&nbsp; ).', ans: '큽니다', opts: ['큽니다', '작습니다', '넓습니다'], key: 'ht1' },
          { text: '깃털이 돌멩이보다 더 ( &nbsp;&nbsp;&nbsp;&nbsp; ).', ans: '가볍습니다', opts: ['가볍습니다', '무겁습니다', '넓습니다'], key: 'wt2' },
          { text: '손수건이 이불보다 더 ( &nbsp;&nbsp;&nbsp;&nbsp; ).', ans: '좁습니다', opts: ['좁습니다', '넓습니다', '무겁습니다'], key: 'area2' },
          { text: '숟가락은 국자보다 담을 수 있는 양이 더 ( &nbsp;&nbsp;&nbsp;&nbsp; ).', ans: '적습니다', opts: ['적습니다', '많습니다', '높습니다'], key: 'cap2' }
        ];
        const sc = rng.pick(scenarios);
        const name = rng.pick(NAMES);
        return {
          fp: 'u11_4_l5_voc_' + sc.key + '_' + name,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l5',
          sourceTag: '교과서 개념 · 알맞은 비교 말',
          prompt: ko.w(name, '이/가') + ' 두 물건을 비교하여 말했습니다. 빈칸에 알맞은 말을 고르세요.',
          visual: {
            type: 'formula-card',
            html: '<span>' + sc.text + '</span>'
          },
          inputType: 'choice',
          choices: rng.shuffle(sc.opts),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '길이, 무게, 넓이, 담을 수 있는 양 중 무엇을 비교하는 문장인지 생각해요.',
            '알맞은 말은 ‘' + sc.ans + '’이에요!'
          ],
          explanation: '비교하려는 성질에 알맞은 말은 ‘' + sc.ans + '’입니다.',
          parentTip: '일상생활에서 길다/무겁다/넓다/많다를 구분해서 정확히 말하는 연습을 해 보세요.'
        };
      }
    },
    {
      id: 'u11_4_lv1_mix_prop_match',
      lessonIds: ['1-1-u4-l5'],
      level: 1,
      family: 'f_mix_prop',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const cases = [
          { fp: 'len', q: '우산 두 개의 <b>길다, 짧다</b>를 알아보는 것은 무엇을 비교하는 것인가요?', ans: '길이', clue: '한쪽 끝을 나란히 맞추어 비교해요.' },
          { fp: 'wt', q: '책가방과 필통의 <b>무겁다, 가볍다</b>를 알아보는 것은 무엇을 비교하는 것인가요?', ans: '무게', clue: '양팔저울이나 손으로 들어 보아 비교해요.' },
          { fp: 'area', q: '돗자리 두 개의 <b>넓다, 좁다</b>를 알아보는 것은 무엇을 비교하는 것인가요?', ans: '넓이', clue: '맞대어 포개어 보거나 칸 수를 세어 비교해요.' },
          { fp: 'cap', q: '물통 두 개의 <b>더 많이, 더 적게 담을 수 있다</b>를 알아보는 것은 무엇을 비교하는 것인가요?', ans: '담을 수 있는 양', clue: '물을 옮겨 부어 보아 비교해요.' }
        ];
        const sc = rng.pick(cases);
        const allProps = ['길이', '무게', '넓이', '담을 수 있는 양'];
        return {
          fp: 'u11_4_l5_prop_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l5',
          sourceTag: '교과서 개념 · 4가지 비교 구분',
          prompt: sc.q,
          visual: {
            type: 'clue-box',
            title: '비교 방법 힌트',
            clues: [sc.clue]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, allProps.filter(function (x) { return x !== sc.ans; })),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            sc.clue,
            '알맞은 것은 ‘' + sc.ans + '’이에요!'
          ],
          explanation: sc.clue + ' 이것은 ‘' + sc.ans + '’' + ko.j(sc.ans, '을/를') + ' 비교하는 것입니다.',
          parentTip: '비교할 대상의 성질(길이·무게·넓이·담을 수 있는 양)과 알맞은 비교 방법을 연결해 주세요.'
        };
      }
    },
    {
      id: 'u11_4_lv2_mix_fit_pencilcase',
      lessonIds: ['1-1-u4-l5'],
      level: 2,
      family: 'f_mix_fit',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const item = rng.pick(LEN_ITEMS);
        const askShorter = rng.bool();
        const refLen = rng.int(4, 6);
        let others;
        if (askShorter) {
          const s = rng.int(2, refLen - 1);
          const l1 = rng.int(refLen + 1, 8);
          const l2 = Math.min(9, l1 + 1);
          others = rng.shuffle([s, l1, l2]);
        } else {
          const l = rng.int(refLen + 1, 9);
          const s1 = rng.int(2, refLen - 1);
          const s2 = s1 === 2 ? 3 : s1 - 1;
          others = rng.shuffle([l, s1, s2]);
        }
        const target = askShorter ? Math.min.apply(null, others) : Math.max.apply(null, others);
        const labels = ['㉡', '㉢', '㉣'];
        const ans = labels[others.indexOf(target)];
        const word = askShorter ? '더 짧은' : '더 긴';
        const cols = rng.sample(COLORS, 4);
        return {
          fp: 'u11_4_l5_fit_' + item.kind + '_' + refLen + '_' + others.join('_') + '_' + (askShorter ? 'S' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l5',
          sourceTag: '수학익힘 유형 · 기준과 비교하기',
          prompt: '㉠보다 <b>' + word + '</b> ' + ko.w(item.name, '은/는') + ' 어느 것인가요?',
          visual: {
            type: 'length-bars',
            align: 'left',
            items: [
              { label: '㉠', len: refLen, kind: item.kind, color: cols[0] },
              { label: '㉡', len: others[0], kind: item.kind, color: cols[1] },
              { label: '㉢', len: others[1], kind: item.kind, color: cols[2] },
              { label: '㉣', len: others[2], kind: item.kind, color: cols[3] }
            ]
          },
          inputType: 'choice',
          choices: labels,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '맨 위의 ㉠ 길이를 기준으로 삼아 아래를 살펴보아요.',
            '㉠의 오른쪽 끝보다 ' + (askShorter ? '안쪽에서 끝나는' : '더 바깥으로 나온') + ' 것은 ' + ko.w(ans, '이에요/예요') + '!'
          ],
          explanation: '기준인 ㉠과 비교했을 때 ' + word + ' 것은 ' + ans + '입니다.',
          parentTip: '교과서 88쪽(필통에 들어갈 수 있는 물건)처럼 기준 물건과 대조해 찾는 문제예요.'
        };
      }
    },
    {
      id: 'u11_4_lv2_mix_sentence_check',
      lessonIds: ['1-1-u4-l5'],
      level: 2,
      family: 'f_mix_sent',
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'right1',
            askWrong: false,
            ans: '수박은 딸기보다 더 무겁습니다.',
            others: [
              '지우개는 필통보다 더 깁니다.',
              '손수건은 돗자리보다 더 넓습니다.',
              '작은 컵은 큰 물통보다 담을 수 있는 양이 더 많습니다.'
            ],
            exp: '수박이 딸기보다 무거우므로 ‘수박은 딸기보다 더 무겁습니다.’가 바른 문장입니다.'
          },
          {
            fp: 'right2',
            askWrong: false,
            ans: '교실 칠판은 수학책보다 더 넓습니다.',
            others: [
              '깃털은 축구공보다 더 무겁습니다.',
              '숟가락은 양동이보다 담을 수 있는 양이 더 많습니다.',
              '짧은 크레파스는 긴 우산보다 더 깁니다.'
            ],
            exp: '칠판이 수학책보다 넓으므로 ‘교실 칠판은 수학책보다 더 넓습니다.’가 바른 문장입니다.'
          },
          {
            fp: 'wrong1',
            askWrong: true,
            ans: '작은 컵은 큰 주전자보다 담을 수 있는 양이 더 많습니다.',
            others: [
              '연필은 지우개보다 더 깁니다.',
              '책가방은 공책 한 권보다 더 무겁습니다.',
              '운동장은 교실보다 더 넓습니다.'
            ],
            exp: '작은 컵은 큰 주전자보다 담을 수 있는 양이 더 적으므로 잘못된 문장입니다.'
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u11_4_l5_sent_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l5',
          sourceTag: '교과서 101쪽 원형 · 종합 문장 판별',
          prompt: '우리 주변의 물건을 비교한 문장 중 <b>' + (sc.askWrong ? '잘못된' : '바르게 말한') + '</b> 것을 고르세요.',
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, sc.others),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '두 물건의 실제 크기·무게·넓이·담을 수 있는 양을 하나씩 떠올려 보세요.',
            (sc.askWrong ? '잘못된' : '바르게 말한') + ' 문장은 ‘' + sc.ans + '’예요.'
          ],
          explanation: sc.exp,
          parentTip: '교과서 101쪽 5번 원형입니다. 길이·무게·넓이·담을 수 있는 양 문장을 종합해 판단해 보세요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('1-1-u4', templates);
})(window);
