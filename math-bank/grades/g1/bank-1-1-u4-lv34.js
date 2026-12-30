/* =========================================================
   grades/g1/bank-1-1-u4-lv34.js · 1학년 1학기 4단원 [비교하기] 정석 Lv.3~4 (12종)
   - 구조화 분리 모듈: Lv.3 응용 7종 + Lv.4 ★심화 5종 (전 5차시 균형 · Lv.4 고유 family)
   - 선행 금지: 수치 측정 단위(cm, m, kg, g, L, mL), 10 이상 수, 부등호(>, <), 수직선, 들이 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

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
    { kind: 'strawberry', name: '딸기' }
  ];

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

  const templates = [
    /* ======================== LV.3 응용 (7종) ======================== */
    {
      id: 'u11_4_lv3_len_unaligned',
      lessonIds: ['1-1-u4-l1'],
      level: 3,
      family: 'f_len_unalign',
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const presets = [
          { items: [{ label: '㉠', len: 7, offset: 0 }, { label: '㉡', len: 5, offset: 4 }, { label: '㉢', len: 4, offset: 2 }], maxIdx: 0, minIdx: 2 },
          { items: [{ label: '㉠', len: 4, offset: 4 }, { label: '㉡', len: 8, offset: 0 }, { label: '㉢', len: 6, offset: 3 }], maxIdx: 1, minIdx: 0 },
          { items: [{ label: '㉠', len: 5, offset: 3 }, { label: '㉡', len: 3, offset: 5 }, { label: '㉢', len: 7, offset: 1 }], maxIdx: 2, minIdx: 1 }
        ];
        const sc = rng.pick(presets);
        const askLong = rng.bool();
        const ans = sc.items[askLong ? sc.maxIdx : sc.minIdx].label;
        const word = askLong ? '가장 긴' : '가장 짧은';
        const cols = rng.sample(COLORS, 3);
        return {
          fp: 'u11_4_l1_unalign_' + sc.maxIdx + '_' + sc.minIdx + '_' + (askLong ? 'L' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l1',
          sourceTag: '응용 · 어긋난 막대 칸 수 비교',
          prompt: '시작하는 위치가 서로 다릅니다. 칸 수를 세어 <b>' + word + '</b> 막대를 찾으세요.',
          visual: {
            type: 'compare-align-scene',
            mode: 'stagger',
            showCells: true,
            items: sc.items.map(function (it, i) {
              return { label: it.label, len: it.len, offset: it.offset, color: cols[i] };
            }),
            caption: '작은 네모 1칸의 길이는 모두 같습니다.'
          },
          inputType: 'choice',
          choices: ['㉠', '㉡', '㉢'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '시작 위치가 다르므로 오른쪽 끝만 보고 비교하면 안 돼요!',
            '㉠ ' + sc.items[0].len + '칸, ㉡ ' + sc.items[1].len + '칸, ㉢ ' + sc.items[2].len + '칸이에요.'
          ],
          explanation: '칸 수를 세면 ㉠ ' + sc.items[0].len + '칸, ㉡ ' + sc.items[1].len + '칸, ㉢ ' + sc.items[2].len + '칸이므로 ' + word + ' 막대는 ' + ans + '입니다.',
          parentTip: '출발선이 다를 때는 끝선만 보지 않고 칸 수를 세어야 한다는 점을 꼭 짚어 주세요.'
        };
      }
    },
    {
      id: 'u11_4_lv3_len_order_mid',
      lessonIds: ['1-1-u4-l1'],
      level: 3,
      family: 'f_len_order_mid',
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const item = rng.pick(LEN_ITEMS);
        const lens = distinctInts(rng, 4, 2, 9);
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
          sourceTag: '응용 · 네 길이 순서 찾기',
          prompt: '네 ' + item.name + ' 중 <b>' + word + '</b> 것은 어느 것인가요?',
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
            '가장 ' + (askSecondLong ? '긴' : '짧은') + ' 것을 먼저 찾고 그 다음 것을 찾아요.',
            word + ' 것은 ' + ko.w(ans, '이에요/예요') + '!'
          ],
          explanation: '길이를 순서대로 비교하면 ' + word + ' ' + ko.w(item.name, '은/는') + ' ' + ans + '입니다.',
          parentTip: '‘가장 긴 것’뿐만 아니라 ‘두 번째로 긴 것’을 찾으며 순서 개념을 함께 익혀요.'
        };
      }
    },
    {
      id: 'u11_4_lv3_weight_dual_scale',
      lessonIds: ['1-1-u4-l2'],
      level: 3,
      family: 'f_wt_dual',
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const trio = rng.shuffle([
          { kind: 'apple', name: '사과' },
          { kind: 'carrot', name: '당근' },
          { kind: 'cookie', name: '과자' },
          { kind: 'strawberry', name: '딸기' },
          { kind: 'candy', name: '사탕' }
        ]).slice(0, 3);
        const askHeavy = rng.bool();
        const ans = askHeavy ? trio[0].name : trio[2].name;
        const word = askHeavy ? '가장 무거운' : '가장 가벼운';
        return {
          fp: 'u11_4_l2_dual_' + trio[0].kind + '_' + trio[1].kind + '_' + trio[2].kind + '_' + (askHeavy ? 'H' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l2',
          sourceTag: '응용 · 두 양팔저울 연쇄 비교',
          prompt: '두 양팔저울을 보고 세 물건 중에서 <b>' + word + '</b> 것을 찾으세요.',
          visual: {
            type: 'weight-dual-scale',
            scales: [
              { label: '저울 ①', tilt: 'left', left: { kind: trio[0].kind, count: 1 }, right: { kind: trio[1].kind, count: 1 } },
              { label: '저울 ②', tilt: 'left', left: { kind: trio[1].kind, count: 1 }, right: { kind: trio[2].kind, count: 1 } }
            ]
          },
          inputType: 'choice',
          choices: rng.shuffle([trio[0].name, trio[1].name, trio[2].name]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '저울 ①에서 ' + ko.w(trio[0].name, '이/가') + ' ' + trio[1].name + '보다 무거워요.',
            '저울 ②에서 ' + ko.w(trio[1].name, '이/가') + ' ' + trio[2].name + '보다 무거워요.',
            '무거운 순서대로 적으면 ' + trio[0].name + ' → ' + trio[1].name + ' → ' + trio[2].name + '이므로 답은 ' + ko.w(ans, '이에요/예요') + '.'
          ],
          explanation: '무거운 순서대로 ' + trio[0].name + ' → ' + trio[1].name + ' → ' + trio[2].name + '이므로 ' + word + ' 것은 ' + ans + '입니다.',
          parentTip: '세 물건을 한꺼번에 재지 못할 때 가운데 물건(' + trio[1].name + ')을 이어 순서를 정하는 연습입니다.'
        };
      }
    },
    {
      id: 'u11_4_lv3_weight_three_clue',
      lessonIds: ['1-1-u4-l2'],
      level: 3,
      family: 'f_wt_clue3',
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const objs = rng.sample(SCALE_HEAVY, 3);
        const askHeavy = rng.bool();
        const clues = rng.shuffle([
          ko.w(objs[0].name, '은/는') + ' ' + objs[1].name + '보다 더 무겁습니다.',
          ko.w(objs[2].name, '은/는') + ' ' + objs[1].name + '보다 더 가볍습니다.'
        ]);
        const ans = askHeavy ? objs[0].name : objs[2].name;
        const word = askHeavy ? '가장 무거운' : '가장 가벼운';
        return {
          fp: 'u11_4_l2_3c_' + objs.map(function (o) { return o.kind; }).join('_') + '_' + (askHeavy ? 'H' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l2',
          sourceTag: '익힘 58쪽 원형 · 세 무게 단서',
          prompt: '세 물건의 무게를 비교한 글을 읽고, <b>' + word + '</b> 것을 고르세요.',
          visual: {
            type: 'clue-box',
            title: '무게 비교 단서',
            clues: clues
          },
          inputType: 'choice',
          choices: rng.shuffle(objs.map(function (o) { return o.name; })),
          answer: ans,
          answerDisplay: ans,
          hints: [
            ko.w(objs[1].name, '을/를') + ' 가운데에 두고 생각해 보아요.',
            '무거운 순서: ' + objs[0].name + ' → ' + objs[1].name + ' → ' + objs[2].name
          ],
          explanation: '무거운 순서대로 놓으면 ' + objs[0].name + ' → ' + objs[1].name + ' → ' + objs[2].name + '이므로 ' + word + ' 것은 ' + ans + '입니다.',
          parentTip: '익힘 58쪽 3번 원형입니다. 단서 문장 두 개를 가운데 물건으로 이어 순서를 정해 보세요.'
        };
      }
    },
    {
      id: 'u11_4_lv3_area_four_second',
      lessonIds: ['1-1-u4-l3'],
      level: 3,
      family: 'f_area_4mid',
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const picked = rng.sample(AREA_POOL_9, 4);
        const areas = picked.map(function (p) { return p.area; });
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
          sourceTag: '응용 · 네 도형 순서 찾기',
          prompt: '네 도형 중 <b>' + word + '</b> 도형은 어느 것인가요?',
          visual: {
            type: 'area-grid',
            showGrid: true,
            items: [
              toAreaItem(picked[0], '㉠', cols[0]),
              toAreaItem(picked[1], '㉡', cols[1]),
              toAreaItem(picked[2], '㉢', cols[2]),
              toAreaItem(picked[3], '㉣', cols[3])
            ]
          },
          inputType: 'choice',
          choices: labels,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '㉠ ' + areas[0] + '칸, ㉡ ' + areas[1] + '칸, ㉢ ' + areas[2] + '칸, ㉣ ' + areas[3] + '칸이에요.',
            word + ' 도형은 ' + target + '칸인 ' + ko.w(ans, '이에요/예요') + '!'
          ],
          explanation: '칸 수가 ' + areas.join(', ') + '칸이므로 ' + word + ' 도형은 ' + target + '칸인 ' + ans + '입니다.',
          parentTip: '칸 수를 도형 옆에 작게 적어 두고 큰 수부터 차례로 비교하면 실수하지 않아요.'
        };
      }
    },
    {
      id: 'u11_4_lv3_cap_same_water',
      lessonIds: ['1-1-u4-l4'],
      level: 3,
      family: 'f_cap_same_w',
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
          sourceTag: '응용 · 같은 물 수면 높이 역비교',
          prompt: '높이가 같은 세 컵에 <b>똑같은 양의 물</b>을 부었더니 그림과 같았습니다. 담을 수 있는 양이 <b>' + word + '</b> 컵은 어느 것인가요?',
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
            '넓은 컵일수록 같은 물을 부었을 때 물의 높이가 더 낮아져요.'
          ],
          explanation: '같은 양의 물을 부었을 때 컵이 넓을수록 물의 높이가 낮아집니다. 따라서 담을 수 있는 양이 ' + word + ' 컵은 ' + ans + '입니다.',
          parentTip: '‘똑같은 양의 물’을 부었다는 조건을 먼저 짚고, 물 높이가 낮을수록 큰 컵임을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_4_lv3_mix_two_cond',
      lessonIds: ['1-1-u4-l5'],
      level: 3,
      family: 'f_mix_mid3',
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const names = rng.sample(NAMES, 3);
        const themes = [
          { prop: '키', josa: '가', more: '더 큽니다', midQ: '가장 크지도 않고 가장 작지도 않은' },
          { prop: '무게', josa: '가', more: '더 무겁습니다', midQ: '가장 무겁지도 않고 가장 가볍지도 않은' },
          { prop: '색종이 넓이', josa: '가', more: '더 넓습니다', midQ: '가장 넓지도 않고 가장 좁지도 않은' }
        ];
        const th = rng.pick(themes);
        const clues = rng.shuffle([
          ko.w(names[0], '은/는') + ' ' + names[1] + '보다 ' + th.prop + th.josa + ' ' + th.more + '.',
          ko.w(names[1], '은/는') + ' ' + names[2] + '보다 ' + th.prop + th.josa + ' ' + th.more + '.'
        ]);
        return {
          fp: 'u11_4_l5_mid_' + names.join('_') + '_' + th.prop,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l5',
          sourceTag: '응용 · 가운데 친구 찾기',
          prompt: '두 가지 설명을 읽고, ' + th.prop + th.josa + ' <b>' + th.midQ + '</b> 친구를 고르세요.',
          visual: {
            type: 'clue-box',
            title: th.prop + ' 비교',
            clues: clues
          },
          inputType: 'choice',
          choices: rng.shuffle(names),
          answer: names[1],
          answerDisplay: names[1],
          hints: [
            '세 친구를 순서대로 세우면 ' + names[0] + ' → ' + names[1] + ' → ' + names[2] + ' 순서예요.',
            '가운데에 있는 친구는 ' + ko.w(names[1], '이에요/예요') + '!'
          ],
          explanation: '순서대로 세우면 ' + names[0] + ' → ' + names[1] + ' → ' + names[2] + '이므로 가운데에 있는 ' + ko.w(names[1], '이/가') + ' 알맞습니다.',
          parentTip: '‘가장 ~하지도 않고’는 가운데에 있는 것을 찾는 표현임을 알려 주세요.'
        };
      }
    },

    /* ======================== LV.4 ★심화 (5종 · 전원 고유 family) ======================== */
    {
      id: 'u11_4_lv4_len_clue',
      lessonIds: ['1-1-u4-l1'],
      level: 4,
      family: 'f_len_clue3',
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const names = rng.sample(NAMES, 3);
        const item = rng.pick(['연필', '리본', '줄넘기', '색연필']);
        const askLong = rng.bool();
        const clues = rng.shuffle([
          ko.w(names[0], '은/는') + ' ' + names[1] + '보다 ' + ko.w(item, '이/가') + ' 더 깁니다.',
          ko.w(names[2], '은/는') + ' ' + names[1] + '보다 ' + ko.w(item, '이/가') + ' 더 짧습니다.'
        ]);
        const ans = askLong ? names[0] : names[2];
        const word = askLong ? '가장 긴' : '가장 짧은';
        return {
          fp: 'u11_4_l1_clue_' + names.join('_') + '_' + item + '_' + (askLong ? 'L' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l1',
          sourceTag: '★심화 · 세 친구 길이 추론',
          prompt: '세 친구의 이야기를 읽고, ' + ko.w(item, '이/가') + ' <b>' + word + '</b> 친구는 누구인지 고르세요.',
          visual: {
            type: 'clue-box',
            title: item + ' 길이 비교',
            clues: clues
          },
          inputType: 'choice',
          choices: rng.shuffle(names),
          answer: ans,
          answerDisplay: ans,
          hints: [
            names[1] + '의 ' + ko.w(item, '을/를') + ' 가운데에 두고 생각해 보아요.',
            '긴 순서대로 세우면 ' + names[0] + ' → ' + names[1] + ' → ' + ko.w(names[2], '이에요/예요') + '.'
          ],
          explanation: '긴 순서대로 세우면 ' + names[0] + ' → ' + names[1] + ' → ' + names[2] + '이므로 ' + word + ' 친구는 ' + ans + '입니다.',
          parentTip: '그림 없이 글을 읽고 가운데 기준 친구를 잡아 순서대로 줄 세워 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_4_lv4_weight_one_vs_many',
      lessonIds: ['1-1-u4-l2'],
      level: 4,
      family: 'f_wt_1vm',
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
          sourceTag: '★심화 · 1개 대 여러 개 단품 비교',
          prompt: heavy.name + ' 1개와 ' + light.name + ' ' + cnt + '개가 양팔저울에서 수평을 이루었습니다. <b>' + heavy.name + ' 1개</b>와 <b>' + light.name + ' 1개</b> 중 ' + word + ' 것은 무엇인가요?',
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
            '여럿을 모아야 같아지는 ' + ko.w(light.name, '이/가') + ' 1개로는 더 가볍고, ' + ko.w(heavy.name, '이/가') + ' 더 무거워요!'
          ],
          explanation: heavy.name + ' 1개와 ' + light.name + ' ' + cnt + '개의 무게가 같으므로, 1개씩 비교하면 ' + ko.w(heavy.name, '이/가') + ' 더 무겁고 ' + ko.w(light.name, '이/가') + ' 더 가볍습니다.',
          parentTip: '저울이 수평일 때 개수가 적은 쪽이 1개의 무게가 더 무겁다는 원리를 이해하는 심화 문제예요.'
        };
      }
    },
    {
      id: 'u11_4_lv4_area_clue',
      lessonIds: ['1-1-u4-l3'],
      level: 4,
      family: 'f_area_clue3',
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const names = rng.sample(NAMES, 3);
        const item = rng.pick(['색종이', '돗자리', '방석', '스케치북']);
        const askWide = rng.bool();
        const clues = rng.shuffle([
          names[0] + '의 ' + ko.w(item, '은/는') + ' ' + names[1] + '의 ' + item + '보다 더 넓습니다.',
          names[1] + '의 ' + ko.w(item, '은/는') + ' ' + names[2] + '의 ' + item + '보다 더 넓습니다.'
        ]);
        const ans = askWide ? names[0] : names[2];
        const word = askWide ? '가장 넓은' : '가장 좁은';
        return {
          fp: 'u11_4_l3_clue_' + names.join('_') + '_' + item + '_' + (askWide ? 'W' : 'N'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l3',
          sourceTag: '★심화 · 세 친구 넓이 추론',
          prompt: '세 친구의 ' + item + ' 넓이를 비교한 글을 읽고, <b>' + word + '</b> ' + ko.w(item, '을/를') + ' 가진 친구를 고르세요.',
          visual: {
            type: 'clue-box',
            title: item + ' 넓이 비교',
            clues: clues
          },
          inputType: 'choice',
          choices: rng.shuffle(names),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '두 문장에서 공통으로 나오는 ' + ko.w(names[1], '을/를') + ' 가운데에 두어 보세요.',
            '넓은 순서대로 ' + names[0] + ' → ' + names[1] + ' → ' + ko.w(names[2], '이에요/예요') + '.'
          ],
          explanation: '넓은 순서대로 보면 ' + names[0] + ' → ' + names[1] + ' → ' + names[2] + '이므로 ' + word + ' 것은 ' + ans + '입니다.',
          parentTip: '‘더 넓다’라는 말을 화살표 순서로 간단히 메모하며 푸는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u11_4_lv4_cap_pour_infer',
      lessonIds: ['1-1-u4-l4'],
      level: 4,
      family: 'f_cap_pour3',
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const names = rng.sample(NAMES, 3);
        const container = rng.pick(['물통', '물병', '컵']);
        const askMost = rng.bool();
        const clues = rng.shuffle([
          names[0] + '의 ' + container + '에 물을 가득 채워 ' + names[1] + '의 ' + container + '에 부었더니 물이 넘쳤습니다.',
          names[2] + '의 ' + container + '에 물을 가득 채워 ' + names[1] + '의 ' + container + '에 부었더니 가득 차지 않았습니다.'
        ]);
        const ans = askMost ? names[0] : names[2];
        const word = askMost ? '가장 많이' : '가장 적게';
        return {
          fp: 'u11_4_l4_pour_' + names.join('_') + '_' + container + '_' + (askMost ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l4',
          sourceTag: '★심화 · 두 번 옮겨 붓기 추론',
          prompt: '세 친구의 ' + container + '에 물을 부어 본 글을 읽고, 물을 <b>' + word + '</b> 담을 수 있는 ' + ko.w(container, '은/는') + ' 누구의 것인지 고르세요.',
          visual: {
            type: 'clue-box',
            title: '물 옮겨 붓기 실험',
            clues: clues
          },
          inputType: 'choice',
          choices: rng.shuffle(names),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '부었을 때 물이 넘쳤다면 처음 ' + ko.w(container, '이/가') + ' 더 큰 것이에요.',
            '많이 담는 순서: ' + names[0] + ' → ' + names[1] + ' → ' + names[2]
          ],
          explanation: names[0] + '의 ' + ko.w(container, '이/가') + ' ' + names[1] + '보다 크고, ' + names[2] + '의 ' + ko.w(container, '은/는') + ' ' + names[1] + '보다 작으므로 ' + word + ' 담을 수 있는 것은 ' + ans + '입니다.',
          parentTip: '‘넘쳤다’와 ‘가득 차지 않았다’가 각각 크다/작다 중 무엇을 뜻하는지 말로 풀어 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_4_lv4_mix_logic_grid',
      lessonIds: ['1-1-u4-l5'],
      level: 4,
      family: 'f_mix_ord4',
      layoutWidth: 'full',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const names = rng.sample(NAMES, 4);
        const mode = rng.pick([
          { item: '줄넘기', more: '더 깁니다', less: '더 짧습니다', q2: '두 번째로 긴', q3: '두 번째로 짧은' },
          { item: '가방', more: '더 무겁습니다', less: '더 가볍습니다', q2: '두 번째로 무거운', q3: '두 번째로 가벼운' },
          { item: '물통', more: '더 많이 담을 수 있습니다', less: '더 적게 담을 수 있습니다', q2: '두 번째로 많이 담을 수 있는', q3: '두 번째로 적게 담을 수 있는' }
        ]);
        const askSecondTop = rng.bool();
        const ans = askSecondTop ? names[1] : names[2];
        const qText = askSecondTop ? mode.q2 : mode.q3;
        const clues = rng.shuffle([
          names[0] + '의 ' + ko.w(mode.item, '은/는') + ' ' + names[1] + '의 ' + mode.item + '보다 ' + mode.more + '.',
          names[2] + '의 ' + ko.w(mode.item, '은/는') + ' ' + names[1] + '의 ' + mode.item + '보다 ' + mode.less + '.',
          names[3] + '의 ' + ko.w(mode.item, '은/는') + ' ' + names[2] + '의 ' + mode.item + '보다 ' + mode.less + '.'
        ]);
        return {
          fp: 'u11_4_l5_lg_' + names.join('_') + '_' + mode.item + '_' + (askSecondTop ? 'T' : 'B'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l5',
          sourceTag: '★심화 · 네 친구 3단서 추론',
          prompt: '네 친구의 ' + mode.item + ' 비교를 읽고, <b>' + qText + '</b> ' + ko.w(mode.item, '을/를') + ' 가진 친구를 고르세요.',
          visual: {
            type: 'clue-box',
            title: '네 친구 비교 단서',
            clues: clues
          },
          inputType: 'choice',
          choices: rng.shuffle(names),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '단서를 하나씩 연결해서 네 친구의 순서를 적어 보아요.',
            names[0] + ' → ' + names[1] + ' → ' + names[2] + ' → ' + names[3] + ' 순서예요.'
          ],
          explanation: '순서대로 세우면 ' + names[0] + ' → ' + names[1] + ' → ' + names[2] + ' → ' + names[3] + '이므로 ' + qText + ' 친구는 ' + ans + '입니다.',
          parentTip: '4명의 순서를 종이에 화살표로 차례대로 적어 보면서 풀면 어렵지 않게 해결할 수 있어요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('1-1-u4', templates);
})(window);
