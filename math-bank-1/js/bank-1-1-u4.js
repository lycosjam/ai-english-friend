/* =========================================================
   js/bank-1-1-u4.js · 1학년 1학기 4단원 [비교하기] 문제은행
   - 2022 개정 1-1 교과서(88~101쪽) & 수학익힘(55~64쪽) 준수
   - 5개 전 차시 × 4단계(개념·유형·응용·심화) 완전 커버
   - 선행 금지: 수치 측정(cm, kg, L) 금지 — 직접 비교·칸 수 비교만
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
    pages: '교과서 88~101쪽 · 익힘 55~64쪽',
    theme: { main: '#EC4899', dark: '#BE185D', soft: '#FDF2F8', border: '#F9A8D4', light: '#FCE7F3' },
    summary: '길이, 무게, 넓이, 담을 수 있는 양을 직접 비교하고 알맞은 말로 나타내어요.',
    forbidden: '수치 측정(cm, kg, L) 금지 — 직접 비교·칸 수 비교만',
    ready: true,
    phase: 1,
    unitConcept: {
      title: '비교하기 핵심 정리',
      points: [
        '길이는 <b>더 길다 / 더 짧다</b>, 키·높이는 <b>더 높다(크다) / 더 낮다(작다)</b>, 무게는 <b>더 무겁다 / 더 가볍다</b>로 말해요.',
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
        summary: '물건을 맞대어 보거나 칸 수를 세어 넓이를 비교해요.',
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
        summary: '그릇에 담을 수 있는 양을 비교하여 더 많다, 더 적다로 말해요.',
        concept: {
          bullets: [
            '한 그릇에 물을 가득 채워 다른 그릇에 부었을 때 <b>넘치면</b> 처음 그릇에 더 많이 담을 수 있어요.',
            '같은 양의 물을 다른 그릇에 부었을 때 <b>물의 높이가 낮은 그릇</b>이 더 많이 담을 수 있어요.'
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
        pages: '교 100~101 · 익 64',
        summary: '여러 가지 비교하기 문제를 조건에 맞게 해결해 보아요.',
        concept: {
          bullets: [
            '길이(길다/짧다), 무게(무겁다/가볍다), 넓이(넓다/좁다), 양(많다/적다) 말을 상황에 맞게 골라요.',
            '세 가지 이상의 조건이 나올 때는 순서대로 적어 보며 알맞은 것을 찾아요.'
          ],
          exampleQ: '지아는 민준이보다 키가 크고, 민준이는 서연이보다 키가 큽니다. 키가 가장 큰 사람은?',
          exampleSteps: ['지아 > 민준이고, 민준 > 서연이에요.', '키가 가장 큰 사람은 지아예요.'],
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
    { kind: 'rope', name: '끈' },
    { kind: 'bar', name: '막대' }
  ];

  const SCALE_HEAVY = [
    { kind: 'apple', name: '사과' },
    { kind: 'ball', name: '공' },
    { kind: 'bear', name: '곰 인형' },
    { kind: 'duck', name: '오리 인형' },
    { kind: 'car', name: '장난감 자동차' },
    { kind: 'cat', name: '고양이 인형' }
  ];

  const SCALE_LIGHT = [
    { kind: 'candy', name: '사탕' },
    { kind: 'cookie', name: '과자' },
    { kind: 'strawberry', name: '딸기' },
    { kind: 'flower', name: '꽃' },
    { kind: 'balloon', name: '풍선' }
  ];

  const CUP_KINDS = [
    { kind: 'cup', name: '컵' },
    { kind: 'bottle', name: '물병' },
    { kind: 'jar', name: '병' }
  ];

  function josa(word, pair) {
    return ko.j(word, pair);
  }

  function withJosa(word, pair) {
    return ko.w(word, pair);
  }

  function distinctInts(rng, count, min, max) {
    const pool = [];
    for (let i = min; i <= max; i++) pool.push(i);
    return rng.shuffle(pool).slice(0, count);
  }

  const templates = [
    /* ==================== 1차시: 어느 것이 더 길까요 ==================== */
    {
      id: 'u11_4_lv1_len_two',
      lessonIds: ['1-1-u4-l1'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const item = rng.pick(LEN_ITEMS);
        const lens = distinctInts(rng, 2, 3, 10);
        const a = lens[0], b = lens[1];
        const askLong = rng.bool();
        const ans = askLong ? (a > b ? '㉠' : '㉡') : (a < b ? '㉠' : '㉡');
        const word = askLong ? '더 긴' : '더 짧은';
        const cols = rng.sample(COLORS, 2);
        return {
          fp: 'u11_4_l1_two_' + item.kind + '_' + a + '_' + b + '_' + (askLong ? 'L' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l1',
          sourceTag: '교과서 개념',
          prompt: '두 ' + item.name + ' 중 <b>' + word + '</b> 것은 어느 것인가요?',
          speechText: '두 ' + item.name + ' 중 ' + word + ' 것은 어느 것인가요?',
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
            '오른쪽 끝을 살펴보고 어느 쪽이 ' + (askLong ? '더 길게' : '더 짧게') + ' 끝나는지 비교해요.',
            word + ' 것은 ' + ans + '이에요!'
          ],
          explanation: '왼쪽 끝을 맞추었을 때 ' + word + ' ' + item.name + '은 ' + ans + '입니다.',
          parentTip: '길이를 비교할 때는 한쪽 끝을 기준선에 꼭 맞추어야 정확히 알 수 있어요.'
        };
      }
    },
    {
      id: 'u11_4_lv1_height_two',
      lessonIds: ['1-1-u4-l1'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const kindObj = rng.pick([
          { kind: 'tree', name: '나무', askH: '더 높은', askL: '더 낮은' },
          { kind: 'bar', name: '막대', askH: '더 높은', askL: '더 낮은' },
          { kind: 'pencil', name: '연필', askH: '더 높은', askL: '더 낮은' },
          { kind: 'crayon', name: '크레파스', askH: '더 큰', askL: '더 작은' }
        ]);
        const lens = distinctInts(rng, 2, 3, 10);
        const a = lens[0], b = lens[1];
        const askHigh = rng.bool();
        const ans = askHigh ? (a > b ? '㉠' : '㉡') : (a < b ? '㉠' : '㉡');
        const word = askHigh ? kindObj.askH : kindObj.askL;
        const cols = rng.sample(COLORS, 2);
        return {
          fp: 'u11_4_l1_ht2_' + kindObj.kind + '_' + a + '_' + b + '_' + (askHigh ? 'H' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l1',
          sourceTag: '교과서 개념',
          prompt: '두 ' + kindObj.name + ' 중 <b>' + word + '</b> 것은 어느 것인가요?',
          speechText: '두 ' + kindObj.name + ' 중 ' + word + ' 것은 어느 것인가요?',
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
            '윗부분이 ' + (askHigh ? '더 높이' : '더 낮게') + ' 있는 것을 찾아요.',
            word + ' 것은 ' + ans + '이에요!'
          ],
          explanation: '바닥을 맞추어 세웠을 때 ' + word + ' ' + kindObj.name + '은 ' + ans + '입니다.',
          parentTip: '키나 높이를 비교할 때는 바닥에 발이나 밑면을 나란히 대고 위쪽을 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_4_lv1_len_word',
      lessonIds: ['1-1-u4-l1'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const isVert = rng.bool();
        const item = isVert
          ? rng.pick([{ kind: 'tree', name: '나무' }, { kind: 'bar', name: '탑' }])
          : rng.pick(LEN_ITEMS);
        const lens = distinctInts(rng, 2, 3, 10);
        const a = lens[0], b = lens[1];
        const cols = rng.sample(COLORS, 2);
        const ans = isVert
          ? (a > b ? '더 높습니다' : '더 낮습니다')
          : (a > b ? '더 깁니다' : '더 짧습니다');
        const choices = isVert
          ? rng.shuffle(['더 높습니다', '더 낮습니다'])
          : rng.shuffle(['더 깁니다', '더 짧습니다']);
        return {
          fp: 'u11_4_l1_word_' + (isVert ? 'V_' : 'H_') + item.kind + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l1',
          sourceTag: '교과서 개념',
          prompt: '그림을 보고 빈칸에 알맞은 말을 고르세요.<br><b>㉠은 ㉡보다 ( &nbsp;&nbsp;&nbsp;&nbsp; ).</b>',
          speechText: '기역은 니은보다 어떠한가요? 알맞은 말을 고르세요.',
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
            '먼저 ㉠과 ㉡ 중 어느 것이 더 ' + (isVert ? '높은지' : '긴지') + ' 살펴보아요.',
            '㉠을 기준으로 ㉡과 비교해 말해야 해요.',
            '㉠은 ㉡보다 ' + ans + '!'
          ],
          explanation: '㉠이 ㉡보다 ' + (a > b ? (isVert ? '높으므로' : '길므로') : (isVert ? '낮으므로' : '짧으므로')) + ' ‘' + ans + '’가 알맞습니다.',
          parentTip: '비교하는 기준(‘㉠은 ㉡보다’)을 바꾸어 말해보는 연습도 함께 해 보세요.'
        };
      }
    },
    {
      id: 'u11_4_lv2_len_three',
      lessonIds: ['1-1-u4-l1'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const item = rng.pick(LEN_ITEMS);
        const lens = distinctInts(rng, 3, 2, 10);
        const askLong = rng.bool();
        const targetVal = askLong ? Math.max.apply(null, lens) : Math.min.apply(null, lens);
        const labels = ['㉠', '㉡', '㉢'];
        const ans = labels[lens.indexOf(targetVal)];
        const word = askLong ? '가장 긴' : '가장 짧은';
        const cols = rng.sample(COLORS, 3);
        return {
          fp: 'u11_4_l1_three_' + item.kind + '_' + lens.join('_') + '_' + (askLong ? 'L' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l1',
          sourceTag: '수학익힘 유형',
          prompt: '세 ' + item.name + ' 중 <b>' + word + '</b> 것은 어느 것인가요?',
          speechText: '세 ' + item.name + ' 중 ' + word + ' 것은 어느 것인가요?',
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
            '오른쪽 끝이 ' + (askLong ? '제일 멀리 나간' : '제일 먼저 끝나는') + ' 것을 찾아요.',
            word + ' 것은 ' + ans + '이에요!'
          ],
          explanation: '오른쪽 끝을 비교하면 ' + word + ' ' + item.name + '은 ' + ans + '입니다.',
          parentTip: '세 물건을 비교할 때는 ‘가장 길다 / 가장 짧다’라는 표현을 쓰도록 지도해 주세요.'
        };
      }
    },
    {
      id: 'u11_4_lv2_height_three',
      lessonIds: ['1-1-u4-l1'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const kindObj = rng.pick([
          { kind: 'tree', name: '나무' },
          { kind: 'bar', name: '막대' },
          { kind: 'pencil', name: '연필' }
        ]);
        const lens = distinctInts(rng, 3, 2, 10);
        const askHigh = rng.bool();
        const targetVal = askHigh ? Math.max.apply(null, lens) : Math.min.apply(null, lens);
        const labels = ['㉠', '㉡', '㉢'];
        const ans = labels[lens.indexOf(targetVal)];
        const word = askHigh ? '가장 높은' : '가장 낮은';
        const cols = rng.sample(COLORS, 3);
        return {
          fp: 'u11_4_l1_ht3_' + kindObj.kind + '_' + lens.join('_') + '_' + (askHigh ? 'H' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l1',
          sourceTag: '수학익힘 유형',
          prompt: '세 ' + kindObj.name + ' 중 <b>' + word + '</b> 것은 어느 것인가요?',
          speechText: '세 ' + kindObj.name + ' 중 ' + word + ' 것은 어느 것인가요?',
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
            '가장 ' + (askHigh ? '위로 높이 올라간' : '낮게 있는') + ' 것을 찾아요.',
            word + ' 것은 ' + ans + '이에요!'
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
          sourceTag: '수학익힘 유형',
          prompt: longer + '은 ' + shorter + '보다 <b>몇 칸</b> 더 긴가요?',
          speechText: longer + '은 ' + shorter + '보다 몇 칸 더 긴가요?',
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
            longer + '에서 ' + shorter + '의 칸 수만큼 빼 보아요.',
            Math.max(a, b) + ' − ' + Math.min(a, b) + ' = ' + diff + '칸이에요!'
          ],
          explanation: '㉠은 ' + a + '칸, ㉡은 ' + b + '칸이므로 ' + longer + '이 ' + shorter + '보다 ' + diff + '칸 더 깁니다.',
          parentTip: '자(cm)를 쓰기 전에 블록이나 칸 수를 세어 길이를 비교하는 활동을 충분히 해 주세요.'
        };
      }
    },
    {
      id: 'u11_4_lv3_len_unaligned',
      lessonIds: ['1-1-u4-l1'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const lens = distinctInts(rng, 3, 3, 9);
        const askLong = rng.bool();
        const targetVal = askLong ? Math.max.apply(null, lens) : Math.min.apply(null, lens);
        const labels = ['㉠', '㉡', '㉢'];
        const ans = labels[lens.indexOf(targetVal)];
        const word = askLong ? '가장 긴' : '가장 짧은';
        const cols = rng.sample(COLORS, 3);
        return {
          fp: 'u11_4_l1_unalign_' + lens.join('_') + '_' + (askLong ? 'L' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l1',
          sourceTag: '응용',
          prompt: '시작하는 위치가 서로 다릅니다. 칸 수를 세어 <b>' + word + '</b> 막대를 찾으세요.',
          speechText: '시작하는 위치가 서로 다릅니다. 칸 수를 세어 ' + word + ' 막대를 찾으세요.',
          visual: {
            type: 'length-bars',
            align: 'none',
            cells: true,
            items: [
              { label: '㉠', len: lens[0], color: cols[0] },
              { label: '㉡', len: lens[1], color: cols[1] },
              { label: '㉢', len: lens[2], color: cols[2] }
            ]
          },
          inputType: 'choice',
          choices: labels,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '시작 위치가 다르므로 끝만 보고 비교하면 안 돼요!',
            '㉠ ' + lens[0] + '칸, ㉡ ' + lens[1] + '칸, ㉢ ' + lens[2] + '칸이에요.',
            word + ' 막대는 ' + targetVal + '칸인 ' + ans + '이에요!'
          ],
          explanation: '각각 칸 수를 세면 ㉠은 ' + lens[0] + '칸, ㉡은 ' + lens[1] + '칸, ㉢은 ' + lens[2] + '칸이므로 ' + word + ' 막대는 ' + ans + '입니다.',
          parentTip: '출발선이 다를 때는 끝선만 보지 않고 칸 수를 세어야 한다는 점을 꼭 짚어 주세요.'
        };
      }
    },
    {
      id: 'u11_4_lv3_len_order_mid',
      lessonIds: ['1-1-u4-l1'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const item = rng.pick(LEN_ITEMS);
        const lens = distinctInts(rng, 4, 2, 10);
        const sorted = lens.slice().sort(function (x, y) { return x - y; });
        const askSecondLong = rng.bool();
        const targetVal = askSecondLong ? sorted[2] : sorted[1];
        const labels = ['㉠', '㉡', '㉢', '㉣'];
        const ans = labels[lens.indexOf(targetVal)];
        const word = askSecondLong ? '두 번째로 긴' : '두 번째로 짧은';
        const cols = rng.sample(COLORS, 4);
        return {
          fp: 'u11_4_l1_mid4_' + item.kind + '_' + lens.join('_') + '_' + (askSecondLong ? 'L' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l1',
          sourceTag: '응용',
          prompt: '네 ' + item.name + ' 중 <b>' + word + '</b> 것은 어느 것인가요?',
          speechText: '네 ' + item.name + ' 중 ' + word + ' 것은 어느 것인가요?',
          visual: {
            type: 'length-bars',
            align: 'left',
            items: [
              { label: '㉠', len: lens[0], kind: item.kind, color: cols[0] },
              { label: '㉡', len: lens[1], kind: item.kind, color: cols[1] },
              { label: '㉢', len: lens[2], kind: item.kind, color: cols[2] },
              { label: '㉣', len: lens[3], kind: item.kind, color: cols[3] }
            ]
          },
          inputType: 'choice',
          choices: labels,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '가장 긴 것부터 차례대로 순서를 정해 보아요.',
            '가장 ' + (askSecondLong ? '긴' : '짧은') + ' 것을 먼저 찾고 그 다음 것을 찾아요.',
            word + ' 것은 ' + ans + '이에요!'
          ],
          explanation: '길이를 순서대로 비교하면 ' + word + ' ' + item.name + '은 ' + ans + '입니다.',
          parentTip: '‘가장 긴 것’뿐만 아니라 ‘두 번째로 긴 것’을 찾으며 순서 개념을 함께 익혀요.'
        };
      }
    },
    {
      id: 'u11_4_lv4_len_clue',
      lessonIds: ['1-1-u4-l1'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const names = rng.sample(NAMES, 3);
        const item = rng.pick(['연필', '리본', '줄넘기', '색연필']);
        const askLong = rng.bool();
        // names[0] > names[1] > names[2]
        const clues = rng.shuffle([
          withJosa(names[0], '은/는') + ' ' + names[1] + '보다 ' + item + '이 더 깁니다.',
          withJosa(names[2], '은/는') + ' ' + names[1] + '보다 ' + item + '이 더 짧습니다.'
        ]);
        const ans = askLong ? names[0] : names[2];
        const word = askLong ? '가장 긴' : '가장 짧은';
        return {
          fp: 'u11_4_l1_clue_' + names.join('_') + '_' + item + '_' + (askLong ? 'L' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l1',
          sourceTag: '★심화',
          prompt: '세 친구의 이야기를 읽고, ' + item + '이 <b>' + word + '</b> 친구는 누구인지 고르세요.',
          speechText: '세 친구의 이야기를 읽고, ' + item + '이 ' + word + ' 친구는 누구인지 고르세요.',
          visual: {
            type: 'clue-box',
            title: item + ' 길이 비교',
            lines: clues
          },
          inputType: 'choice',
          choices: rng.shuffle(names),
          answer: ans,
          answerDisplay: ans,
          hints: [
            names[1] + '의 ' + item + '을 가운데에 두고 생각해 보아요.',
            names[0] + '은 ' + names[1] + '보다 길고, ' + names[2] + '은 ' + names[1] + '보다 짧아요.',
            word + ' 친구는 ' + ans + '이에요!'
          ],
          explanation: '긴 순서대로 세우면 ' + names[0] + ' > ' + names[1] + ' > ' + names[2] + '이므로 ' + word + ' 친구는 ' + ans + '입니다.',
          parentTip: '직접 그림을 그려 보지 않고 글로 읽은 뒤 순서대로 줄 세워 보는 연습이 사고력에 좋아요.'
        };
      }
    }
    ,
    /* ==================== 2차시: 어느 것이 더 무거울까요 ==================== */
    {
      id: 'u11_4_lv1_weight_scale',
      lessonIds: ['1-1-u4-l2'],
      level: 1,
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
          sourceTag: '교과서 개념',
          prompt: '양팔저울을 보고 <b>' + word + '</b> 것을 고르세요.',
          speechText: '양팔저울을 보고 ' + word + ' 것을 고르세요.',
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
            (heavyOnLeft ? '왼쪽' : '오른쪽') + '의 ' + withJosa(heavy.name, '이/가') + ' 아래로 내려갔어요.',
            word + ' 것은 ' + ans + '이에요!'
          ],
          explanation: '양팔저울에서 아래로 내려간 ' + withJosa(heavy.name, '이/가') + ' 더 무겁고, 올라간 ' + withJosa(light.name, '이/가') + ' 더 가볍습니다.',
          parentTip: '시소 놀이 경험을 떠올리며 아래로 내려간 쪽이 더 무겁다는 점을 연결해 주세요.'
        };
      }
    },
    {
      id: 'u11_4_lv1_weight_word',
      lessonIds: ['1-1-u4-l2'],
      level: 1,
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
          sourceTag: '교과서 개념',
          prompt: '양팔저울을 보고 알맞은 말을 고르세요.<br><b>' + withJosa(leftObj.name, '은/는') + ' ' + rightObj.name + '보다 ( &nbsp;&nbsp;&nbsp;&nbsp; ).</b>',
          speechText: withJosa(leftObj.name, '은/는') + ' ' + rightObj.name + '보다 어떠한가요?',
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
            '왼쪽에 있는 ' + withJosa(leftObj.name, '이/가') + ' ' + (heavyOnLeft ? '아래로 내려갔어요.' : '위로 올라갔어요.'),
            withJosa(leftObj.name, '은/는') + ' ' + rightObj.name + '보다 ' + ans + '!'
          ],
          explanation: withJosa(leftObj.name, '이/가') + ' ' + (heavyOnLeft ? '내려갔으므로 더 무겁습니다.' : '올라갔으므로 더 가볍습니다.'),
          parentTip: '‘~은 ~보다 더 무겁습니다 / 가볍습니다’ 문장으로 소리 내어 말해 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_4_lv1_weight_level',
      lessonIds: ['1-1-u4-l2'],
      level: 1,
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
          sourceTag: '교과서 개념',
          prompt: heavy.name + ' 1개와 무게가 같은 ' + withJosa(unit.name, '은/는') + ' 모두 <b>몇 개</b>인가요?',
          speechText: heavy.name + ' 한 개와 무게가 같은 ' + withJosa(unit.name, '은/는') + ' 모두 몇 개인가요?',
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
            unit.name + '의 개수를 하나씩 세어 보아요.',
            '모두 ' + cnt + '개예요!'
          ],
          explanation: '저울이 수평이므로 ' + heavy.name + ' 1개의 무게는 ' + unit.name + ' ' + cnt + '개의 무게와 같습니다.',
          parentTip: '저울이 수평일 때 양쪽의 무게가 같다는 사실이 단위 무게 비교의 기본이에요.'
        };
      }
    },
    {
      id: 'u11_4_lv2_weight_count_compare',
      lessonIds: ['1-1-u4-l2'],
      level: 2,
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
          sourceTag: '수학익힘 유형',
          prompt: aObj.name + ' 1개는 위쪽 블록만큼, ' + bObj.name + ' 1개는 아래쪽 블록만큼의 무게와 같습니다. <b>' + word + '</b> 것은 어느 것인가요?',
          speechText: aObj.name + ' 1개는 블록 ' + aCnt + '개와 같고, ' + bObj.name + ' 1개는 블록 ' + bCnt + '개와 같습니다. ' + word + ' 것은 무엇인가요?',
          visual: {
            type: 'count-objects',
            perRow: 5,
            rows: [
              { kind: 'block', count: aCnt, color: '#3B82F6' },
              { kind: 'block', count: bCnt, color: '#F97316' }
            ]
          },
          inputType: 'choice',
          choices: rng.shuffle([aObj.name, bObj.name]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '위쪽 블록은 ' + aCnt + '개, 아래쪽 블록은 ' + bCnt + '개예요.',
            '블록 수가 많을수록 더 무거워요.',
            word + ' 것은 ' + ans + '이에요!'
          ],
          explanation: aObj.name + '은 블록 ' + aCnt + '개, ' + bObj.name + '은 블록 ' + bCnt + '개와 무게가 같으므로 ' + word + ' 것은 ' + ans + '입니다.',
          parentTip: '직접 두 물건을 올려 보지 않고 같은 기준(블록 수)으로 비교하는 방법이에요.'
        };
      }
    },
    {
      id: 'u11_4_lv2_weight_same_thing',
      lessonIds: ['1-1-u4-l2'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const obj = rng.pick(SCALE_HEAVY.concat(SCALE_LIGHT));
        const counts = distinctInts(rng, 2, 1, 6);
        const lCnt = counts[0], rCnt = counts[1];
        const tilt = lCnt > rCnt ? 'left' : 'right';
        const askHeavy = rng.bool();
        const ans = askHeavy ? (lCnt > rCnt ? '왼쪽' : '오른쪽') : (lCnt < rCnt ? '왼쪽' : '오른쪽');
        const word = askHeavy ? '더 무거운' : '더 가벼운';
        return {
          fp: 'u11_4_l2_st_' + obj.kind + '_' + lCnt + '_' + rCnt + '_' + (askHeavy ? 'H' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l2',
          sourceTag: '수학익힘 유형',
          prompt: '크기와 무게가 같은 ' + withJosa(obj.name, '이/가') + ' 양팔저울에 올려져 있습니다. <b>' + word + '</b> 쪽은 어느 쪽인가요?',
          speechText: '크기와 무게가 같은 ' + withJosa(obj.name, '이/가') + ' 올려져 있습니다. ' + word + ' 쪽은 어느 쪽인가요?',
          visual: {
            type: 'balance-scale',
            left: { kind: obj.kind, count: lCnt },
            right: { kind: obj.kind, count: rCnt },
            tilt: tilt
          },
          inputType: 'choice',
          choices: ['왼쪽', '오른쪽'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '같은 물건일 때는 개수가 많을수록 더 무거워요.',
            '왼쪽에는 ' + lCnt + '개, 오른쪽에는 ' + rCnt + '개가 있어요.',
            word + ' 쪽은 ' + ans + '이에요!'
          ],
          explanation: '왼쪽에 ' + lCnt + '개, 오른쪽에 ' + rCnt + '개 있으므로 ' + word + ' 쪽은 ' + ans + '입니다.',
          parentTip: '저울 기울기와 개수 세기를 함께 확인해 보세요.'
        };
      }
    },
    {
      id: 'u11_4_lv2_weight_unit_diff',
      lessonIds: ['1-1-u4-l2'],
      level: 2,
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
          sourceTag: '수학익힘 유형',
          prompt: pair[0].name + ' 1개는 블록 ' + aCnt + '개, ' + pair[1].name + ' 1개는 블록 ' + bCnt + '개와 무게가 같습니다. ' + withJosa(pair[0].name, '은/는') + ' ' + pair[1].name + '보다 블록 <b>몇 개</b>만큼 더 무거운가요?',
          speechText: pair[0].name + ' 1개는 블록 ' + aCnt + '개, ' + pair[1].name + ' 1개는 블록 ' + bCnt + '개와 무게가 같습니다. ' + withJosa(pair[0].name, '은/는') + ' ' + pair[1].name + '보다 블록 몇 개만큼 더 무거운가요?',
          visual: {
            type: 'count-objects',
            perRow: 5,
            rows: [
              { kind: 'block', count: aCnt, color: '#EC4899' },
              { kind: 'block', count: bCnt, color: '#10B981' }
            ]
          },
          inputType: 'keypad',
          answer: String(diff),
          answerDisplay: diff + '개',
          answerUnit: '개',
          hints: [
            '위쪽 블록 ' + aCnt + '개와 아래쪽 블록 ' + bCnt + '개의 차이를 구해 보아요.',
            aCnt + '에서 ' + bCnt + '을 빼 보아요.',
            aCnt + ' − ' + bCnt + ' = ' + diff + '개예요!'
          ],
          explanation: '블록 수의 차이는 ' + aCnt + ' − ' + bCnt + ' = ' + diff + '이므로 블록 ' + diff + '개만큼 더 무겁습니다.',
          parentTip: '그림의 블록을 하나씩 짝지어 보고 남는 블록 수를 세어도 좋아요.'
        };
      }
    },
    {
      id: 'u11_4_lv3_weight_three_clue',
      lessonIds: ['1-1-u4-l2'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const objs = rng.sample(SCALE_HEAVY, 3);
        const askHeavy = rng.bool();
        // objs[0] > objs[1] > objs[2]
        const clues = rng.shuffle([
          withJosa(objs[0].name, '은/는') + ' ' + objs[1].name + '보다 더 무겁습니다.',
          withJosa(objs[2].name, '은/는') + ' ' + objs[1].name + '보다 더 가볍습니다.'
        ]);
        const ans = askHeavy ? objs[0].name : objs[2].name;
        const word = askHeavy ? '가장 무거운' : '가장 가벼운';
        return {
          fp: 'u11_4_l2_3c_' + objs.map(function (o) { return o.kind; }).join('_') + '_' + (askHeavy ? 'H' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l2',
          sourceTag: '응용',
          prompt: '세 물건의 무게를 비교한 글을 읽고, <b>' + word + '</b> 것을 고르세요.',
          speechText: '세 물건의 무게를 비교한 글을 읽고, ' + word + ' 것을 고르세요.',
          visual: {
            type: 'clue-box',
            title: '무게 비교 단서',
            lines: clues
          },
          inputType: 'choice',
          choices: rng.shuffle(objs.map(function (o) { return o.name; })),
          answer: ans,
          answerDisplay: ans,
          hints: [
            objs[1].name + '을 가운데에 두고 생각해 보아요.',
            objs[0].name + '은 ' + objs[1].name + '보다 무겁고, ' + objs[2].name + '은 ' + objs[1].name + '보다 가벼워요.',
            word + ' 것은 ' + ans + '이에요!'
          ],
          explanation: '무거운 순서대로 놓으면 ' + objs[0].name + ' > ' + objs[1].name + ' > ' + objs[2].name + '이므로 ' + word + ' 것은 ' + ans + '입니다.',
          parentTip: '단서 문장 두 개를 연결하여 순서를 정하는 연습을 해 보세요.'
        };
      }
    },
    {
      id: 'u11_4_lv4_weight_one_vs_many',
      lessonIds: ['1-1-u4-l2'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const heavy = rng.pick(SCALE_HEAVY);
        const light = rng.pick(SCALE_LIGHT);
        const cnt = rng.int(2, 6);
        const heavyOnLeft = rng.bool();
        const askHeavy = rng.bool();
        const ans = askHeavy ? heavy.name : light.name;
        const word = askHeavy ? '더 무거운' : '더 가벼운';
        return {
          fp: 'u11_4_l2_1vm_' + heavy.kind + '_' + light.kind + '_' + cnt + '_' + (heavyOnLeft ? 'L' : 'R') + '_' + (askHeavy ? 'H' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l2',
          sourceTag: '★심화',
          prompt: heavy.name + ' 1개와 ' + light.name + ' ' + cnt + '개가 양팔저울에서 수평을 이루었습니다. <b>' + heavy.name + ' 1개</b>와 <b>' + light.name + ' 1개</b> 중 ' + word + ' 것은 무엇인가요?',
          speechText: heavy.name + ' 1개와 ' + light.name + ' ' + cnt + '개가 수평을 이루었습니다. ' + heavy.name + ' 1개와 ' + light.name + ' 1개 중 ' + word + ' 것은 무엇인가요?',
          visual: {
            type: 'balance-scale',
            left: heavyOnLeft ? { kind: heavy.kind, count: 1 } : { kind: light.kind, count: cnt },
            right: heavyOnLeft ? { kind: light.kind, count: cnt } : { kind: heavy.kind, count: 1 },
            tilt: 'level'
          },
          inputType: 'choice',
          choices: rng.shuffle([heavy.name, light.name]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            heavy.name + ' 1개의 무게가 ' + light.name + ' ' + cnt + '개를 합친 무게와 같아요.',
            '그렇다면 1개씩만 비교했을 때 어느 쪽이 더 무거울까요?',
            '여럿을 모아야 같아지는 ' + withJosa(light.name, '이/가') + ' 1개로는 더 가볍고, ' + withJosa(heavy.name, '이/가') + ' 더 무거워요!'
          ],
          explanation: heavy.name + ' 1개와 ' + light.name + ' ' + cnt + '개의 무게가 같으므로, 1개씩 비교하면 ' + withJosa(heavy.name, '이/가') + ' 더 무겁고 ' + withJosa(light.name, '이/가') + ' 더 가볍습니다.',
          parentTip: '저울이 수평일 때 개수가 적은 쪽이 1개의 무게가 더 무겁다는 원리를 이해하는 심화 문제예요.'
        };
      }
    },

    /* ==================== 3차시: 어느 것이 더 넓을까요 ==================== */
    {
      id: 'u11_4_lv1_area_two',
      lessonIds: ['1-1-u4-l3'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const objName = rng.pick(['돗자리', '방석', '색종이', '손수건', '수건']);
        const sizes = rng.shuffle([[2, 3], [3, 4], [2, 4], [4, 4], [2, 2], [3, 5]]).slice(0, 2);
        const aArea = sizes[0][0] * sizes[0][1];
        const bArea = sizes[1][0] * sizes[1][1];
        // Ensure distinct areas
        const s0 = sizes[0];
        const s1 = (aArea === bArea) ? [sizes[1][0] + 1, sizes[1][1]] : sizes[1];
        const area0 = s0[0] * s0[1];
        const area1 = s1[0] * s1[1];
        const askWide = rng.bool();
        const ans = askWide ? (area0 > area1 ? '㉠' : '㉡') : (area0 < area1 ? '㉠' : '㉡');
        const word = askWide ? '더 넓은' : '더 좁은';
        const cols = rng.sample(COLORS, 2);
        return {
          fp: 'u11_4_l3_a2_' + objName + '_' + s0.join('x') + '_' + s1.join('x') + '_' + (askWide ? 'W' : 'N'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l3',
          sourceTag: '교과서 개념',
          prompt: '두 ' + objName + ' 중 <b>' + word + '</b> 것은 어느 것인가요?',
          speechText: '두 ' + objName + ' 중 ' + word + ' 것은 어느 것인가요?',
          visual: {
            type: 'area-grid',
            showGrid: false,
            items: [
              { label: '㉠', w: s0[0], h: s0[1], color: cols[0] },
              { label: '㉡', w: s1[0], h: s1[1], color: cols[1] }
            ]
          },
          inputType: 'choice',
          choices: ['㉠', '㉡'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '두 ' + objName + '을 포개어 보았을 때를 떠올려 보세요.',
            '크기가 ' + (askWide ? '더 커서 남는 부분이 있는' : '더 작은') + ' 쪽을 찾아요.',
            word + ' 것은 ' + ans + '이에요!'
          ],
          explanation: '크기를 비교해 보면 ' + word + ' ' + objName + '는 ' + ans + '입니다.',
          parentTip: '실제로 색종이나 수건을 겹쳐 보며 ‘더 넓다 / 더 좁다’를 체험해 보세요.'
        };
      }
    },
    {
      id: 'u11_4_lv1_area_word',
      lessonIds: ['1-1-u4-l3'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const pair = rng.shuffle([[2, 2], [3, 3], [2, 4], [3, 5], [4, 4]]).slice(0, 2);
        const s0 = pair[0];
        const s1 = (pair[0][0] * pair[0][1] === pair[1][0] * pair[1][1]) ? [pair[1][0] + 1, pair[1][1]] : pair[1];
        const area0 = s0[0] * s0[1];
        const area1 = s1[0] * s1[1];
        const ans = area0 > area1 ? '더 넓습니다' : '더 좁습니다';
        const cols = rng.sample(COLORS, 2);
        return {
          fp: 'u11_4_l3_aw_' + s0.join('x') + '_' + s1.join('x'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l3',
          sourceTag: '교과서 개념',
          prompt: '그림을 보고 빈칸에 알맞은 말을 고르세요.<br><b>㉠은 ㉡보다 ( &nbsp;&nbsp;&nbsp;&nbsp; ).</b>',
          speechText: '기역은 니은보다 어떠한가요? 알맞은 말을 고르세요.',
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
            '㉠과 ㉡ 중 어느 쪽이 더 큰지 살펴보아요.',
            '㉠이 ㉡보다 ' + (area0 > area1 ? '크므로' : '작으므로') + ' 알맞은 말을 골라요.',
            '㉠은 ㉡보다 ' + ans + '!'
          ],
          explanation: '㉠이 ㉡보다 ' + (area0 > area1 ? '더 크므로 넓습니다.' : '더 작으므로 좁습니다.'),
          parentTip: '‘크다/작다’ 대신 넓이를 말할 때는 ‘넓다/좁다’를 쓰도록 이끌어 주세요.'
        };
      }
    },
    {
      id: 'u11_4_lv1_area_grid_count',
      lessonIds: ['1-1-u4-l3'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const w = rng.int(2, 5);
        const h = rng.int(2, 4);
        const total = w * h;
        const col = rng.pick(COLORS);
        return {
          fp: 'u11_4_l3_cnt_' + w + 'x' + h + '_' + col,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l3',
          sourceTag: '교과서 개념',
          prompt: '색칠한 도형은 작은 네모 <b>몇 칸</b>인가요?',
          speechText: '색칠한 도형은 작은 네모 몇 칸인가요?',
          visual: {
            type: 'area-grid',
            showGrid: true,
            items: [{ w: w, h: h, color: col }]
          },
          inputType: 'keypad',
          answer: String(total),
          answerDisplay: total + '칸',
          answerUnit: '칸',
          hints: [
            '모눈의 작은 네모를 하나씩 세어 보아요.',
            '한 줄에 ' + w + '칸씩 ' + h + '줄이 있어요.',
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
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const pool = [[2, 2], [2, 3], [3, 3], [3, 4], [4, 4], [3, 5]];
        const picked = rng.sample(pool, 3);
        const areas = picked.map(function (p) { return p[0] * p[1]; });
        const askWide = rng.bool();
        const target = askWide ? Math.max.apply(null, areas) : Math.min.apply(null, areas);
        const labels = ['㉠', '㉡', '㉢'];
        const ans = labels[areas.indexOf(target)];
        const word = askWide ? '가장 넓은' : '가장 좁은';
        const cols = rng.sample(COLORS, 3);
        return {
          fp: 'u11_4_l3_a3_' + areas.join('_') + '_' + (askWide ? 'W' : 'N'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l3',
          sourceTag: '수학익힘 유형',
          prompt: '세 도형 중 <b>' + word + '</b> 것은 어느 것인가요?',
          speechText: '세 도형 중 ' + word + ' 것은 어느 것인가요?',
          visual: {
            type: 'area-grid',
            showGrid: true,
            items: [
              { label: '㉠', w: picked[0][0], h: picked[0][1], color: cols[0] },
              { label: '㉡', w: picked[1][0], h: picked[1][1], color: cols[1] },
              { label: '㉢', w: picked[2][0], h: picked[2][1], color: cols[2] }
            ]
          },
          inputType: 'choice',
          choices: labels,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '각 도형의 작은 네모 칸 수를 세어 보아요.',
            '㉠ ' + areas[0] + '칸, ㉡ ' + areas[1] + '칸, ㉢ ' + areas[2] + '칸이에요.',
            word + ' 도형은 ' + target + '칸인 ' + ans + '이에요!'
          ],
          explanation: '칸 수는 ㉠ ' + areas[0] + '칸, ㉡ ' + areas[1] + '칸, ㉢ ' + areas[2] + '칸이므로 ' + word + ' 것은 ' + ans + '입니다.',
          parentTip: '모양이나 가로·세로 길이가 다를 때는 작은 칸 수를 세어 비교하면 정확해요.'
        };
      }
    },
    {
      id: 'u11_4_lv2_area_diff_shape',
      lessonIds: ['1-1-u4-l3'],
      level: 2,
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
          sourceTag: '수학익힘 유형',
          prompt: '모양이 다른 두 도형 중 <b>' + word + '</b> 것은 어느 것인가요?',
          speechText: '모양이 다른 두 도형 중 ' + word + ' 것은 어느 것인가요?',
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
            '㉠은 ' + picked[0].cnt + '칸, ㉡은 ' + picked[1].cnt + '칸이에요.',
            word + ' 것은 ' + ans + '이에요!'
          ],
          explanation: '㉠은 ' + picked[0].cnt + '칸, ㉡은 ' + picked[1].cnt + '칸이므로 ' + word + ' 도형은 ' + ans + '입니다.',
          parentTip: '모양이 달라도 같은 크기의 칸 수가 많으면 더 넓다는 것을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_4_lv2_area_diff_count',
      lessonIds: ['1-1-u4-l3'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const pool = [[2, 2], [2, 3], [3, 3], [3, 4], [4, 4], [3, 5]];
        const picked = rng.sample(pool, 2);
        const a0 = picked[0][0] * picked[0][1];
        const a1 = picked[1][0] * picked[1][1];
        const diff = Math.abs(a0 - a1);
        const wider = a0 > a1 ? '㉠' : '㉡';
        const narrower = a0 > a1 ? '㉡' : '㉠';
        const cols = rng.sample(COLORS, 2);
        return {
          fp: 'u11_4_l3_dc_' + a0 + '_' + a1,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l3',
          sourceTag: '수학익힘 유형',
          prompt: wider + '은 ' + narrower + '보다 작은 네모 <b>몇 칸</b> 더 넓은가요?',
          speechText: wider + '은 ' + narrower + '보다 작은 네모 몇 칸 더 넓은가요?',
          visual: {
            type: 'area-grid',
            showGrid: true,
            items: [
              { label: '㉠', w: picked[0][0], h: picked[0][1], color: cols[0] },
              { label: '㉡', w: picked[1][0], h: picked[1][1], color: cols[1] }
            ]
          },
          inputType: 'keypad',
          answer: String(diff),
          answerDisplay: diff + '칸',
          answerUnit: '칸',
          hints: [
            '㉠은 ' + a0 + '칸, ㉡은 ' + a1 + '칸이에요.',
            Math.max(a0, a1) + '칸에서 ' + Math.min(a0, a1) + '칸을 빼 보아요.',
            Math.max(a0, a1) + ' − ' + Math.min(a0, a1) + ' = ' + diff + '칸이에요!'
          ],
          explanation: '㉠은 ' + a0 + '칸, ㉡은 ' + a1 + '칸이므로 ' + diff + '칸 더 넓습니다.',
          parentTip: '두 도형의 칸 수를 각각 세어 적은 뒤 뺄셈으로 차이를 구해 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_4_lv3_area_four_second',
      lessonIds: ['1-1-u4-l3'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const pool = [[2, 2], [2, 3], [3, 3], [3, 4], [4, 4], [3, 5]];
        const picked = rng.sample(pool, 4);
        const areas = picked.map(function (p) { return p[0] * p[1]; });
        const sorted = areas.slice().sort(function (x, y) { return x - y; });
        const askSecondWide = rng.bool();
        const target = askSecondWide ? sorted[2] : sorted[1];
        const labels = ['㉠', '㉡', '㉢', '㉣'];
        const ans = labels[areas.indexOf(target)];
        const word = askSecondWide ? '두 번째로 넓은' : '두 번째로 좁은';
        const cols = rng.sample(COLORS, 4);
        return {
          fp: 'u11_4_l3_4s_' + areas.join('_') + '_' + (askSecondWide ? 'W' : 'N'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l3',
          sourceTag: '응용',
          prompt: '네 도형 중 <b>' + word + '</b> 도형은 어느 것인가요?',
          speechText: '네 도형 중 ' + word + ' 도형은 어느 것인가요?',
          visual: {
            type: 'area-grid',
            showGrid: true,
            items: [
              { label: '㉠', w: picked[0][0], h: picked[0][1], color: cols[0] },
              { label: '㉡', w: picked[1][0], h: picked[1][1], color: cols[1] },
              { label: '㉢', w: picked[2][0], h: picked[2][1], color: cols[2] },
              { label: '㉣', w: picked[3][0], h: picked[3][1], color: cols[3] }
            ]
          },
          inputType: 'choice',
          choices: labels,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '네 도형의 칸 수를 모두 세어 보아요.',
            '㉠ ' + areas[0] + '칸, ㉡ ' + areas[1] + '칸, ㉢ ' + areas[2] + '칸, ㉣ ' + areas[3] + '칸이에요.',
            word + ' 도형은 ' + target + '칸인 ' + ans + '이에요!'
          ],
          explanation: '칸 수가 ' + areas.join(', ') + '칸이므로 ' + word + ' 도형은 ' + target + '칸인 ' + ans + '입니다.',
          parentTip: '칸 수를 도형 옆에 작게 적어 두고 큰 수부터 차례로 비교하면 실수하지 않아요.'
        };
      }
    },
    {
      id: 'u11_4_lv4_area_clue',
      lessonIds: ['1-1-u4-l3'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const names = rng.sample(NAMES, 3);
        const item = rng.pick(['색종이', '돗자리', '방석', '스케치북']);
        const askWide = rng.bool();
        // names[0] > names[1] > names[2]
        const clues = rng.shuffle([
          names[0] + '의 ' + withJosa(item, '은/는') + ' ' + names[1] + '의 ' + item + '보다 더 넓습니다.',
          names[1] + '의 ' + withJosa(item, '은/는') + ' ' + names[2] + '의 ' + item + '보다 더 넓습니다.'
        ]);
        const ans = askWide ? names[0] : names[2];
        const word = askWide ? '가장 넓은' : '가장 좁은';
        return {
          fp: 'u11_4_l3_clue_' + names.join('_') + '_' + item + '_' + (askWide ? 'W' : 'N'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l3',
          sourceTag: '★심화',
          prompt: '세 친구의 ' + item + ' 넓이를 비교한 글을 읽고, <b>' + word + '</b> ' + withJosa(item, '을/를') + ' 가진 친구를 고르세요.',
          speechText: '세 친구의 ' + item + ' 넓이를 비교한 글을 읽고, ' + word + ' ' + withJosa(item, '을/를') + ' 가진 친구를 고르세요.',
          visual: {
            type: 'clue-box',
            title: item + ' 넓이 비교',
            lines: clues
          },
          inputType: 'choice',
          choices: rng.shuffle(names),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '두 문장에서 공통으로 나오는 ' + names[1] + '을 가운데에 두어 보세요.',
            names[0] + ' > ' + names[1] + ' > ' + names[2] + ' 순서로 넓어요.',
            word + ' ' + withJosa(item, '을/를') + ' 가진 친구는 ' + ans + '이에요!'
          ],
          explanation: '넓은 순서대로 보면 ' + names[0] + ', ' + names[1] + ', ' + names[2] + '이므로 ' + word + ' 것은 ' + ans + '입니다.',
          parentTip: '‘더 넓다’라는 말을 부등호나 화살표로 간단히 메모하며 푸는 습관을 길러 주세요.'
        };
      }
    }
    ,
    /* ==================== 4차시: 어느 것에 더 많이 담을 수 있을까요 ==================== */
    {
      id: 'u11_4_lv1_cap_two',
      lessonIds: ['1-1-u4-l4'],
      level: 1,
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
          sourceTag: '교과서 개념',
          prompt: '두 ' + cupKind.name + ' 중 물을 <b>' + word + '</b> 담을 수 있는 것은 어느 것인가요?',
          speechText: '두 ' + cupKind.name + ' 중 물을 ' + word + ' 담을 수 있는 것은 어느 것인가요?',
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
            '크기가 ' + (askMore ? '더 큰' : '더 작은') + ' ' + cupKind.name + '에 ' + word + ' 담을 수 있어요.',
            word + ' 담을 수 있는 것은 ' + ans + '이에요!'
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
          sourceTag: '교과서 개념',
          prompt: '크기와 모양이 같은 두 ' + cupKind.name + '에 주스가 담겨 있습니다. 주스가 <b>' + word + '</b> 들어 있는 것은 어느 것인가요?',
          speechText: '크기와 모양이 같은 두 ' + cupKind.name + ' 중 주스가 ' + word + ' 들어 있는 것은 어느 것인가요?',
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
            '주스의 높이가 ' + (askMore ? '더 높은' : '더 낮은') + ' 쪽을 찾아요.',
            word + ' 들어 있는 것은 ' + ans + '이에요!'
          ],
          explanation: '같은 크기의 ' + cupKind.name + '이므로 주스의 높이가 ' + (askMore ? '더 높은' : '더 낮은') + ' ' + ans + '에 ' + word + ' 들어 있습니다.',
          parentTip: '그릇의 크기가 같을 때는 담긴 높이를 보고 양을 바로 비교할 수 있어요.'
        };
      }
    },
    {
      id: 'u11_4_lv1_cap_word',
      lessonIds: ['1-1-u4-l4'],
      level: 1,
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
          sourceTag: '교과서 개념',
          prompt: '두 ' + cupKind.name + '을 보고 알맞은 말을 고르세요.<br><b>㉠은 ㉡보다 담을 수 있는 양이 더 ( &nbsp;&nbsp;&nbsp;&nbsp; ).</b>',
          speechText: '기역은 니은보다 담을 수 있는 양이 더 많은가요, 적은가요?',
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
            '더 큰 ' + cupKind.name + '에 물을 더 많이 담을 수 있어요.',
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
          sourceTag: '수학익힘 유형',
          prompt: '세 ' + cupKind.name + ' 중 담을 수 있는 양이 <b>' + word + '</b> 것은 어느 것인가요?',
          speechText: '세 ' + cupKind.name + ' 중 담을 수 있는 양이 ' + word + ' 것은 어느 것인가요?',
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
            word + ' 것은 크기가 ' + (askMost ? '가장 큰' : '가장 작은') + ' ' + cupKind.name + '이에요.',
            ans + '이에요!'
          ],
          explanation: '세 ' + cupKind.name + ' 중 크기가 ' + (askMost ? '가장 큰' : '가장 작은') + ' ' + ans + '에 담을 수 있는 양이 ' + word + ' 편입니다.',
          parentTip: '세 그릇을 나란히 세워 두고 가장 많이 담을 수 있는 것과 가장 적게 담을 수 있는 것을 모두 찾아보세요.'
        };
      }
    },
    {
      id: 'u11_4_lv2_cap_count_cups',
      lessonIds: ['1-1-u4-l4'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const container = rng.pick(['주전자', '물통', '냄비', '수조']);
        const counts = distinctInts(rng, 2, 3, 9);
        const aCnt = counts[0], bCnt = counts[1];
        const askMore = rng.bool();
        const ans = askMore ? (aCnt > bCnt ? '가' : '나') : (aCnt < bCnt ? '가' : '나');
        const word = askMore ? '더 많이' : '더 적게';
        return {
          fp: 'u11_4_l4_cc_' + container + '_' + aCnt + '_' + bCnt + '_' + (askMore ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l4',
          sourceTag: '수학익힘 유형',
          prompt: '작은 컵으로 물을 가득 채웠더니 가 ' + container + '에는 위쪽 컵만큼, 나 ' + container + '에는 아래쪽 컵만큼 들어갔습니다. 물을 <b>' + word + '</b> 담을 수 있는 ' + withJosa(container, '은/는') + ' 어느 것인가요?',
          speechText: '작은 컵으로 물을 채웠을 때 물을 ' + word + ' 담을 수 있는 ' + withJosa(container, '은/는') + ' 가와 나 중 어느 것인가요?',
          visual: {
            type: 'count-objects',
            perRow: 5,
            rows: [
              { kind: 'cup', count: aCnt, color: '#38BDF8' },
              { kind: 'cup', count: bCnt, color: '#EC4899' }
            ]
          },
          inputType: 'choice',
          choices: ['가', '나'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '가 ' + container + '에는 ' + aCnt + '컵, 나 ' + container + '에는 ' + bCnt + '컵이 들어갔어요.',
            '같은 컵으로 ' + (askMore ? '더 많이' : '더 적게') + ' 들어간 쪽을 찾아요.',
            word + ' 담을 수 있는 것은 ' + ans + '예요!'
          ],
          explanation: '가는 ' + aCnt + '컵, 나는 ' + bCnt + '컵이 들어가므로 ' + word + ' 담을 수 있는 것은 ' + ans + '입니다.',
          parentTip: '작은 컵처럼 같은 단위로 횟수를 세어 양을 비교하는 방법은 단위를 배우기 전의 핵심 활동이에요.'
        };
      }
    },
    {
      id: 'u11_4_lv2_cap_cup_diff',
      lessonIds: ['1-1-u4-l4'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const container = rng.pick(['주전자', '물통', '양동이']);
        const counts = distinctInts(rng, 2, 2, 9);
        const aCnt = Math.max(counts[0], counts[1]);
        const bCnt = Math.min(counts[0], counts[1]);
        const diff = aCnt - bCnt;
        return {
          fp: 'u11_4_l4_cdiff_' + container + '_' + aCnt + '_' + bCnt,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l4',
          sourceTag: '수학익힘 유형',
          prompt: '가 ' + container + '에는 작은 컵 ' + aCnt + '컵, 나 ' + container + '에는 ' + bCnt + '컵이 들어갑니다. 가 ' + withJosa(container, '은/는') + ' 나 ' + container + '보다 <b>몇 컵</b> 더 많이 담을 수 있나요?',
          speechText: '가 ' + container + '에는 ' + aCnt + '컵, 나 ' + container + '에는 ' + bCnt + '컵이 들어갑니다. 가는 나보다 몇 컵 더 많이 담을 수 있나요?',
          visual: {
            type: 'count-objects',
            perRow: 5,
            rows: [
              { kind: 'cup', count: aCnt, color: '#3B82F6' },
              { kind: 'cup', count: bCnt, color: '#F59E0B' }
            ]
          },
          inputType: 'keypad',
          answer: String(diff),
          answerDisplay: diff + '컵',
          answerUnit: '컵',
          hints: [
            '위쪽 컵 ' + aCnt + '개와 아래쪽 컵 ' + bCnt + '개의 차이를 구해요.',
            aCnt + ' − ' + bCnt + '을 계산해 보아요.',
            diff + '컵 더 많이 담을 수 있어요!'
          ],
          explanation: aCnt + ' − ' + bCnt + ' = ' + diff + '이므로 ' + diff + '컵 더 많이 담을 수 있습니다.',
          parentTip: '그림의 컵을 한 개씩 짝지어 남는 컵 수를 세어도 좋아요.'
        };
      }
    },
    {
      id: 'u11_4_lv3_cap_same_water',
      lessonIds: ['1-1-u4-l4'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const order = rng.shuffle([
          { w: 1, fill: 0.86, rank: 'min' },
          { w: 2, fill: 0.50, rank: 'mid' },
          { w: 4, fill: 0.24, rank: 'max' }
        ]);
        const askMost = rng.bool();
        const targetRank = askMost ? 'max' : 'min';
        const labels = ['㉠', '㉡', '㉢'];
        let ansIdx = 0;
        for (let i = 0; i < 3; i++) {
          if (order[i].rank === targetRank) ansIdx = i;
        }
        const ans = labels[ansIdx];
        const word = askMost ? '가장 많은' : '가장 적은';
        const col = rng.pick(['#38BDF8', '#60A5FA', '#2DD4BF']);
        return {
          fp: 'u11_4_l4_sw_' + order.map(function (o) { return o.w; }).join('_') + '_' + (askMost ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l4',
          sourceTag: '응용',
          prompt: '높이가 같은 세 컵에 <b>똑같은 양의 물</b>을 부었더니 그림과 같았습니다. 담을 수 있는 양이 <b>' + word + '</b> 컵은 어느 것인가요?',
          speechText: '높이가 같은 세 컵에 똑같은 양의 물을 부었더니 그림과 같았습니다. 담을 수 있는 양이 ' + word + ' 컵은 어느 것인가요?',
          visual: {
            type: 'capacity-cups',
            items: [
              { label: '㉠', h: 5, w: order[0].w, fill: order[0].fill, kind: 'cup', color: col },
              { label: '㉡', h: 5, w: order[1].w, fill: order[1].fill, kind: 'cup', color: col },
              { label: '㉢', h: 5, w: order[2].w, fill: order[2].fill, kind: 'cup', color: col }
            ]
          },
          inputType: 'choice',
          choices: labels,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '세 컵에 들어 있는 물의 양은 모두 똑같아요!',
            '넓은 컵일수록 같은 물을 부었을 때 물의 높이가 더 낮아져요.',
            '물의 높이가 ' + (askMost ? '가장 낮은' : '가장 높은') + ' ' + ans + '에 담을 수 있는 양이 ' + word + ' 편이에요!'
          ],
          explanation: '같은 양의 물을 부었을 때 컵이 넓을수록 물의 높이가 낮아집니다. 따라서 담을 수 있는 양이 ' + word + ' 컵은 ' + ans + '입니다.',
          parentTip: '아이들이 물 높이가 높은 컵에 물이 더 많다고 착각하기 쉬워요. ‘같은 양의 물’이라는 조건을 꼭 짚어 주세요.'
        };
      }
    },
    {
      id: 'u11_4_lv4_cap_pour_infer',
      lessonIds: ['1-1-u4-l4'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const names = rng.sample(NAMES, 3);
        const container = rng.pick(['물통', '물병', '컵']);
        const askMost = rng.bool();
        // names[0] > names[1] > names[2]
        const clues = rng.shuffle([
          names[0] + '의 ' + container + '에 물을 가득 채워 ' + names[1] + '의 ' + container + '에 부었더니 물이 넘쳤습니다.',
          names[2] + '의 ' + container + '에 물을 가득 채워 ' + names[1] + '의 ' + container + '에 부었더니 가득 차지 않았습니다.'
        ]);
        const ans = askMost ? names[0] : names[2];
        const word = askMost ? '가장 많이' : '가장 적게';
        return {
          fp: 'u11_4_l4_pour_' + names.join('_') + '_' + container + '_' + (askMost ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l4',
          sourceTag: '★심화',
          prompt: '세 친구의 ' + container + '에 물을 부어 본 글을 읽고, 물을 <b>' + word + '</b> 담을 수 있는 ' + container + '은 누구의 것인지 고르세요.',
          speechText: '세 친구의 ' + container + '에 물을 부어 본 글을 읽고, 물을 ' + word + ' 담을 수 있는 ' + container + '은 누구의 것인지 고르세요.',
          visual: {
            type: 'clue-box',
            title: '물 옮겨 붓기 실험',
            lines: clues
          },
          inputType: 'choice',
          choices: rng.shuffle(names),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '부었을 때 물이 넘쳤다면 처음 ' + container + '이 더 큰 것이에요.',
            names[0] + ' > ' + names[1] + ', 그리고 ' + names[1] + ' > ' + names[2] + ' 순서예요.',
            word + ' 담을 수 있는 것은 ' + ans + '의 ' + container + '이에요!'
          ],
          explanation: names[0] + '의 ' + container + '이 ' + names[1] + '보다 크고, ' + names[2] + '의 ' + container + '은 ' + names[1] + '보다 작으므로 ' + word + ' 담을 수 있는 것은 ' + ans + '입니다.',
          parentTip: '‘넘쳤다’와 ‘가득 차지 않았다’가 각각 크다/작다 중 무엇을 뜻하는지 말로 풀어 보게 하세요.'
        };
      }
    },

    /* ==================== 5차시: 비교하기 문제를 해결해 볼까요 ==================== */
    {
      id: 'u11_4_lv1_mix_vocab',
      lessonIds: ['1-1-u4-l5'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const scenarios = [
          { text: '운동장이 교실보다 더 ( &nbsp;&nbsp;&nbsp;&nbsp; ).', ans: '넓습니다', opts: ['넓습니다', '무겁습니다', '깁니다'], key: 'area1' },
          { text: '책가방이 필통보다 더 ( &nbsp;&nbsp;&nbsp;&nbsp; ).', ans: '무겁습니다', opts: ['무겁습니다', '깁니다', '넓습니다'], key: 'wt1' },
          { text: '지우개가 연필보다 더 ( &nbsp;&nbsp;&nbsp;&nbsp; ).', ans: '짧습니다', opts: ['짧습니다', '가볍습니다', '좁습니다'], key: 'len1' },
          { text: '큰 양동이는 작은 컵보다 담을 수 있는 양이 더 ( &nbsp;&nbsp;&nbsp;&nbsp; ).', ans: '많습니다', opts: ['많습니다', '넓습니다', '높습니다'], key: 'cap1' },
          { text: '기린이 토끼보다 키가 더 ( &nbsp;&nbsp;&nbsp;&nbsp; ).', ans: '큽니다', opts: ['큽니다', '넓습니다', '무겁습니다'], key: 'ht1' },
          { text: '깃털이 돌멩이보다 더 ( &nbsp;&nbsp;&nbsp;&nbsp; ).', ans: '가볍습니다', opts: ['가볍습니다', '짧습니다', '좁습니다'], key: 'wt2' },
          { text: '손수건이 이불보다 더 ( &nbsp;&nbsp;&nbsp;&nbsp; ).', ans: '좁습니다', opts: ['좁습니다', '가볍습니다', '적습니다'], key: 'area2' },
          { text: '숟가락은 국자보다 담을 수 있는 양이 더 ( &nbsp;&nbsp;&nbsp;&nbsp; ).', ans: '적습니다', opts: ['적습니다', '짧습니다', '낮습니다'], key: 'cap2' }
        ];
        const sc = rng.pick(scenarios);
        const name = rng.pick(NAMES);
        return {
          fp: 'u11_4_l5_voc_' + sc.key + '_' + name,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l5',
          sourceTag: '교과서 개념',
          prompt: name + '가 두 물건을 비교하여 말했습니다. 빈칸에 알맞은 말을 고르세요.',
          speechText: name + '가 두 물건을 비교하여 말했습니다. 빈칸에 알맞은 말을 고르세요.',
          visual: {
            type: 'formula-card',
            html: '<span>' + sc.text + '</span>'
          },
          inputType: 'choice',
          choices: rng.shuffle(sc.opts),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '무엇(길이, 무게, 넓이, 담을 수 있는 양)을 비교하는 문장인지 생각해요.',
            '앞에 나온 말과 뒤에 나온 말을 잘 살펴보아요.',
            '알맞은 말은 ‘' + sc.ans + '’이에요!'
          ],
          explanation: '비교하려는 성질에 어울리는 말은 ‘' + sc.ans + '’입니다.',
          parentTip: '일상생활에서 길다/무겁다/넓다/많다를 구분해서 정확히 말하는 연습을 해 보세요.'
        };
      }
    },
    {
      id: 'u11_4_lv1_mix_objects_count',
      lessonIds: ['1-1-u4-l5'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const kindObj = rng.pick([
          { kind: 'apple', name: '사과' },
          { kind: 'cookie', name: '과자' },
          { kind: 'candy', name: '사탕' },
          { kind: 'star', name: '별' },
          { kind: 'flower', name: '꽃' }
        ]);
        const counts = distinctInts(rng, 2, 2, 9);
        const a = counts[0], b = counts[1];
        const askMore = rng.bool();
        const ans = askMore ? (a > b ? '위쪽' : '아래쪽') : (a < b ? '위쪽' : '아래쪽');
        const word = askMore ? '더 많은' : '더 적은';
        return {
          fp: 'u11_4_l5_oc_' + kindObj.kind + '_' + a + '_' + b + '_' + (askMore ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l5',
          sourceTag: '교과서 개념',
          prompt: kindObj.name + ' 수가 <b>' + word + '</b> 쪽은 어느 쪽인가요?',
          speechText: kindObj.name + ' 수가 ' + word + ' 쪽은 위쪽과 아래쪽 중 어느 쪽인가요?',
          visual: {
            type: 'count-objects',
            perRow: 5,
            rows: [
              { kind: kindObj.kind, count: a },
              { kind: kindObj.kind, count: b }
            ]
          },
          inputType: 'choice',
          choices: ['위쪽', '아래쪽'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '위쪽과 아래쪽의 ' + kindObj.name + ' 개수를 각각 세어 보아요.',
            '위쪽은 ' + a + '개, 아래쪽은 ' + b + '개예요.',
            word + ' 쪽은 ' + ans + '이에요!'
          ],
          explanation: '위쪽은 ' + a + '개, 아래쪽은 ' + b + '개이므로 ' + word + ' 쪽은 ' + ans + '입니다.',
          parentTip: '그림을 위아래로 나란히 두고 짝지어 비교하면 수를 다 세지 않아도 금방 알 수 있어요.'
        };
      }
    },
    {
      id: 'u11_4_lv2_mix_fit_pencilcase',
      lessonIds: ['1-1-u4-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const item = rng.pick(LEN_ITEMS);
        const askShorter = rng.bool();
        const refLen = rng.int(4, 7);
        let others;
        if (askShorter) {
          // Exactly one shorter than refLen, two longer
          const s = rng.int(2, refLen - 1);
          const l1 = rng.int(refLen + 1, 9);
          const l2 = l1 === 10 ? 9 : l1 + 1;
          others = rng.shuffle([s, l1, l2]);
        } else {
          // Exactly one longer than refLen, two shorter
          const l = rng.int(refLen + 1, 10);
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
          sourceTag: '수학익힘 유형',
          prompt: '㉠보다 <b>' + word + '</b> ' + withJosa(item.name, '은/는') + ' 어느 것인가요?',
          speechText: '기역보다 ' + word + ' ' + withJosa(item.name, '은/는') + ' 어느 것인가요?',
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
            '㉠의 오른쪽 끝보다 ' + (askShorter ? '안쪽에서 끝나는' : '더 바깥으로 나온') + ' 것을 찾아요.',
            '㉠보다 ' + word + ' 것은 ' + ans + '이에요!'
          ],
          explanation: '기준인 ㉠과 비교했을 때 ' + word + ' 것은 ' + ans + '입니다.',
          parentTip: '필통에 들어갈 수 있는 물건 찾기처럼 기준과 비교하는 문제예요.'
        };
      }
    },
    {
      id: 'u11_4_lv2_mix_balance_three',
      lessonIds: ['1-1-u4-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const heavy = rng.pick(SCALE_HEAVY);
        const light = rng.pick(SCALE_LIGHT);
        const cntL = rng.int(1, 3);
        const cntR = rng.int(2, 5);
        const leftMore = rng.bool();
        const tilt = leftMore ? 'left' : 'right';
        const askHeavy = rng.bool();
        const ans = askHeavy ? (leftMore ? '왼쪽' : '오른쪽') : (leftMore ? '오른쪽' : '왼쪽');
        const word = askHeavy ? '더 무거운' : '더 가벼운';
        return {
          fp: 'u11_4_l5_bal_' + heavy.kind + '_' + light.kind + '_' + cntL + '_' + cntR + '_' + tilt + '_' + (askHeavy ? 'H' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l5',
          sourceTag: '수학익힘 유형',
          prompt: '양팔저울을 보고 <b>' + word + '</b> 쪽을 고르세요.',
          speechText: '양팔저울을 보고 ' + word + ' 쪽을 고르세요.',
          visual: {
            type: 'balance-scale',
            left: { kind: leftMore ? heavy.kind : light.kind, count: cntL },
            right: { kind: leftMore ? light.kind : heavy.kind, count: cntR },
            tilt: tilt
          },
          inputType: 'choice',
          choices: ['왼쪽', '오른쪽'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '양팔저울은 개수와 상관없이 무거운 쪽이 아래로 내려가요.',
            (leftMore ? '왼쪽' : '오른쪽') + ' 접시가 아래로 내려가 있어요.',
            word + ' 쪽은 ' + ans + '이에요!'
          ],
          explanation: '저울이 ' + (leftMore ? '왼쪽' : '오른쪽') + '으로 기울었으므로 ' + word + ' 쪽은 ' + ans + '입니다.',
          parentTip: '접시에 담긴 개수가 많아도 저울이 올라갔다면 더 가볍다는 것을 꼭 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_4_lv3_mix_two_cond',
      lessonIds: ['1-1-u4-l5'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const names = rng.sample(NAMES, 3);
        const themes = [
          { prop: '키', more: '더 큽니다', less: '더 작습니다', midQ: '가장 크지도 않고 가장 작지도 않은' },
          { prop: '무게', more: '더 무겁습니다', less: '더 가볍습니다', midQ: '가장 무겁지도 않고 가장 가볍지도 않은' },
          { prop: '색종이 넓이', more: '더 넓습니다', less: '더 좁습니다', midQ: '가장 넓지도 않고 가장 좁지도 않은' }
        ];
        const th = rng.pick(themes);
        // names[0] > names[1] > names[2] -> middle is names[1]
        const clues = rng.shuffle([
          withJosa(names[0], '은/는') + ' ' + names[1] + '보다 ' + th.prop + '가 ' + th.more + '.',
          withJosa(names[1], '은/는') + ' ' + names[2] + '보다 ' + th.prop + '가 ' + th.more + '.'
        ]);
        return {
          fp: 'u11_4_l5_mid_' + names.join('_') + '_' + th.prop,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l5',
          sourceTag: '응용',
          prompt: '두 가지 설명을 읽고, ' + th.prop + '가 <b>' + th.midQ + '</b> 친구를 고르세요.',
          speechText: '두 가지 설명을 읽고, ' + th.prop + '가 ' + th.midQ + ' 친구를 고르세요.',
          visual: {
            type: 'clue-box',
            title: th.prop + ' 비교',
            lines: clues
          },
          inputType: 'choice',
          choices: rng.shuffle(names),
          answer: names[1],
          answerDisplay: names[1],
          hints: [
            '세 친구를 순서대로 줄 세워 보아요.',
            names[0] + ' > ' + names[1] + ' > ' + names[2] + ' 순서예요.',
            '가운데에 있는 친구는 ' + names[1] + '이에요!'
          ],
          explanation: '순서대로 세우면 ' + names[0] + ', ' + names[1] + ', ' + names[2] + '이므로 가운데에 있는 ' + names[1] + '이 알맞습니다.',
          parentTip: '‘가장 ~하지도 않고’는 가운데에 있는 것을 찾는 표현임을 알려 주세요.'
        };
      }
    },
    {
      id: 'u11_4_lv4_mix_logic_grid',
      lessonIds: ['1-1-u4-l5'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const names = rng.sample(NAMES, 4);
        // Order: names[0] > names[1] > names[2] > names[3]
        const mode = rng.pick([
          { item: '줄넘기', more: '더 깁니다', less: '더 짧습니다', q2: '두 번째로 긴', q3: '두 번째로 짧은' },
          { item: '가방', more: '더 무겁습니다', less: '더 가볍습니다', q2: '두 번째로 무거운', q3: '두 번째로 가벼운' },
          { item: '물통', more: '더 많이 담을 수 있습니다', less: '더 적게 담을 수 있습니다', q2: '두 번째로 많이 담을 수 있는', q3: '두 번째로 적게 담을 수 있는' }
        ]);
        const askSecondTop = rng.bool();
        const ans = askSecondTop ? names[1] : names[2];
        const qText = askSecondTop ? mode.q2 : mode.q3;
        const clues = rng.shuffle([
          names[0] + '의 ' + withJosa(mode.item, '은/는') + ' ' + names[1] + '의 ' + mode.item + '보다 ' + mode.more + '.',
          names[2] + '의 ' + withJosa(mode.item, '은/는') + ' ' + names[1] + '의 ' + mode.item + '보다 ' + mode.less + '.',
          names[3] + '의 ' + withJosa(mode.item, '은/는') + ' ' + names[2] + '의 ' + mode.item + '보다 ' + mode.less + '.'
        ]);
        return {
          fp: 'u11_4_l5_lg_' + names.join('_') + '_' + mode.item + '_' + (askSecondTop ? 'T' : 'B'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l5',
          sourceTag: '★심화',
          prompt: '네 친구의 ' + mode.item + ' 비교를 읽고, <b>' + qText + '</b> ' + mode.item + '을 가진 친구를 고르세요.',
          speechText: '네 친구의 ' + mode.item + ' 비교를 읽고, ' + qText + ' ' + mode.item + '을 가진 친구를 고르세요.',
          visual: {
            type: 'clue-box',
            title: '네 친구 비교 단서',
            lines: clues
          },
          inputType: 'choice',
          choices: rng.shuffle(names),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '단서를 하나씩 연결해서 네 친구의 순서를 적어 보아요.',
            names[0] + ' > ' + names[1] + ' > ' + names[2] + ' > ' + names[3] + ' 순서예요.',
            qText + ' 친구는 ' + ans + '이에요!'
          ],
          explanation: '순서대로 세우면 ' + names[0] + ', ' + names[1] + ', ' + names[2] + ', ' + names[3] + '이므로 ' + qText + ' 친구는 ' + ans + '입니다.',
          parentTip: '4명의 순서를 종이에 화살표로 차례대로 적어 보면서 풀면 어렵지 않게 해결할 수 있어요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('1-1-u4', templates);
})(window);
