/* =========================================================
   grades/g2/bank-2-2-u5.js · 2학년 2학기 5단원 [표와 그래프] 문제은행
   - 2022 개정 동아출판 2-2 교과서(106~125쪽) & 수학익힘(69~82쪽) 100% 준수
   - 6개 전 차시 × 4단계(개념·유형·응용·심화) 완전 커버 · 36종 파라미터 템플릿
   - 선행 금지: '막대그래프', '그림그래프' 용어 및 ÷ 기호 절대 금지 (표, 그래프, ○만 사용)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;
  const H = MathBank.helpers;

  function makePermAccepts(arr, sep) {
    const out = [];
    const sp = sep != null ? sep : ' ';
    function perm(curr, rest) {
      if (rest.length === 0) {
        const j = curr.join(sp);
        if (out.indexOf(j) === -1) out.push(j);
        return;
      }
      for (let i = 0; i < rest.length; i++) {
        perm(curr.concat([rest[i]]), rest.slice(0, i).concat(rest.slice(i + 1)));
      }
    }
    perm([], arr.slice());
    return out;
  }

  const THEMES = [
    { title: '좋아하는 과일', rowHead: '과일', valHead: '학생 수(명)', unit: '명', items: ['사과', '포도', '딸기', '바나나'] },
    { title: '좋아하는 운동', rowHead: '운동', valHead: '학생 수(명)', unit: '명', items: ['축구', '줄넘기', '수영', '태권도'] },
    { title: '좋아하는 동물', rowHead: '동물', valHead: '학생 수(명)', unit: '명', items: ['강아지', '고양이', '토끼', '판다'] },
    { title: '좋아하는 계절', rowHead: '계절', valHead: '학생 수(명)', unit: '명', items: ['봄', '여름', '가을', '겨울'] },
    { title: '가고 싶은 체험 장소', rowHead: '장소', valHead: '학생 수(명)', unit: '명', items: ['동물원', '박물관', '수족관', '놀이공원'] },
    { title: '좋아하는 간식', rowHead: '간식', valHead: '학생 수(명)', unit: '명', items: ['떡볶이', '김밥', '피자', '빵'] },
    { title: '좋아하는 곤충', rowHead: '곤충', valHead: '학생 수(명)', unit: '명', items: ['벌', '나비', '무당벌레', '잠자리'] },
    { title: '받고 싶은 생일 선물', rowHead: '선물', valHead: '학생 수(명)', unit: '명', items: ['인형', '로봇', '모자', '그림책'] }
  ];

  function makeDistinctCounts(rng, minVal, maxVal) {
    const pool = [];
    for (let v = minVal; v <= maxVal; v++) pool.push(v);
    return rng.shuffle(pool).slice(0, 4);
  }

  function sumArr(arr) {
    return arr.reduce(function (a, b) { return a + b; }, 0);
  }

  function uniqueChoices(rng, correct, candidates) {
    const set = [correct];
    candidates.forEach(function (c) {
      if (c && set.indexOf(c) === -1 && set.length < 4) set.push(c);
    });
    return rng.shuffle(set);
  }

  const templates = [
    /* ======================== LV.1 개념문제 (9종) ======================== */
    {
      id: 'u5_lv1_tally_raw',
      lessonIds: ['2-2-u5-l1', '2-2-u5-l5'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = [rng.int(2, 5), rng.int(2, 5), rng.int(2, 5), rng.int(2, 5)];
        const raw = [];
        th.items.forEach(function (name, i) {
          for (let k = 0; k < counts[i]; k++) raw.push(name);
        });
        const shuffled = rng.shuffle(raw);
        const targetIdx = rng.int(0, 3);
        const targetName = th.items[targetIdx];
        const ans = counts[targetIdx];
        return {
          fp: 'u5_raw_' + th.title + '_' + targetName + '_' + ans + '_' + sumArr(counts),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l1',
          sourceTag: '교과서 개념',
          prompt: '우리 반 친구들이 ' + ko.w(th.title, '을/를') + ' 조사한 자료입니다. <b>' + ko.w(targetName, '을/를') + '</b> 고른 친구는 몇 명인가요?',
          visual: { type: 'survey-cards', title: th.title + ' 조사 자료', items: shuffled },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(ans),
          answerDisplay: ans + '명',
          hints: [
            '카드에서 ‘' + targetName + '’' + ko.j(targetName, '을/를') + ' 하나씩 짚으며 세어 보세요.',
            '빠뜨리지 않게 첫째 줄부터 차례대로 세어 보아요.',
            targetName + ' 카드는 모두 ' + ans + '개이므로 ' + ans + '명이에요!'
          ],
          explanation: '조사 자료에서 ' + ko.w(targetName, '을/를') + ' 모두 세어 보면 ' + ans + '명입니다.',
          parentTip: '원자료를 셀 때는 센 항목에 연필로 빗금(/)을 그으며 세면 실수가 0%가 됩니다.'
        };
      }
    },
    {
      id: 'u5_lv1_table_total',
      lessonIds: ['2-2-u5-l1', '2-2-u5-l2'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 8);
        const total = sumArr(counts);
        return {
          fp: 'u5_ttot_' + th.title + '_' + counts.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l1',
          sourceTag: '교과서 개념',
          prompt: '표를 보고 조사한 학생은 모두 몇 명인지 <b>합계(□)</b>를 구해 보세요.',
          visual: {
            type: 'data-table',
            title: th.title,
            rowHead: th.rowHead,
            valHead: th.valHead,
            cols: th.items.map(function (lb, i) { return { label: lb, val: counts[i] }; }),
            totalVal: '□'
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(total),
          answerDisplay: total + '명',
          hints: [
            '합계는 네 항목의 학생 수를 모두 더한 수예요.',
            counts.join(' + ') + ko.j(counts[3], '을/를') + ' 차례대로 더해 보세요.',
            '모두 더하면 ' + total + '명이에요!'
          ],
          explanation: counts.join(' + ') + ' = ' + total + '이므로 합계는 ' + total + '명입니다.',
          parentTip: '네 수를 더할 때 10이 되는 짝꿍을 먼저 찾아 더하면 빠르고 정확합니다.'
        };
      }
    },
    {
      id: 'u5_lv1_survey_order_steps',
      lessonIds: ['2-2-u5-l2'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const ans = '㉢ → ㉠ → ㉡ → ㉣';
        return {
          fp: 'u5_sord_4',
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l2',
          sourceTag: '익힘 72쪽 개념',
          prompt: '자료를 조사하여 표로 나타내는 순서를 바르게 나열한 것을 고르세요.',
          visual: {
            type: 'clue-box',
            title: '조사하여 표로 나타내기 단계',
            clues: [
              '㉠ 조사할 방법을 정해요. &nbsp;&nbsp; ㉡ 자료를 조사해요.',
              '㉢ 무엇을 조사할지 정해요. &nbsp;&nbsp; ㉣ 결과를 표로 나타내요.'
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '㉢ → ㉡ → ㉠ → ㉣',
            '㉠ → ㉢ → ㉡ → ㉣',
            '㉢ → ㉠ → ㉣ → ㉡'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '가장 먼저 무엇을 조사할지 주제(㉢)를 정해요.',
            '다음으로 조사할 방법(㉠)을 정하고, 자료를 조사(㉡)한 뒤 표(㉣)로 나타내요!',
            '바른 순서는 ' + ans + '예요!'
          ],
          explanation: '무엇을 조사할지 정하기(㉢) → 조사 방법 정하기(㉠) → 자료 조사하기(㉡) → 결과를 표로 나타내기(㉣) 순서입니다.',
          parentTip: '익힘 72쪽 1번 문항입니다. 조사 전에 ‘무엇을’과 ‘어떻게’를 먼저 정한다는 순서를 익혀 주세요.'
        };
      }
    },
    {
      id: 'u5_lv1_graph_order_steps',
      lessonIds: ['2-2-u5-l3'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const ans = '㉠ → ㉣ → ㉡ → ㉢';
        return {
          fp: 'u5_gord_4',
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l3',
          sourceTag: '익힘 75쪽 개념',
          prompt: '조사한 자료를 ○를 이용하여 그래프로 나타내는 순서를 바르게 나열한 것을 고르세요.',
          visual: {
            type: 'clue-box',
            title: '그래프로 나타내기 단계',
            clues: [
              '㉠ 조사한 자료를 살펴봐요. &nbsp;&nbsp; ㉡ 가로와 세로를 각각 몇 칸으로 할지 정해요.',
              '㉢ 항목별 학생 수를 ○로 표시해요. &nbsp;&nbsp; ㉣ 가로와 세로에 무엇을 쓸지 정해요.'
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '㉠ → ㉡ → ㉣ → ㉢',
            '㉣ → ㉠ → ㉡ → ㉢',
            '㉠ → ㉢ → ㉣ → ㉡'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '먼저 조사한 자료를 살펴본(㉠) 다음, 가로와 세로에 무엇을 쓸지(㉣) 정해요.',
            '그다음 가로·세로 칸 수를 정하고(㉡), 마지막으로 ○로 표시해요(㉢)!',
            '바른 순서는 ' + ans + '예요!'
          ],
          explanation: '자료 살펴보기(㉠) → 가로·세로 항목 정하기(㉣) → 칸 수 정하기(㉡) → ○ 표시하기(㉢) 순서입니다.',
          parentTip: '익힘 75쪽 2번 문항입니다. 그래프 틀을 만든 뒤 마지막에 ○를 그린다는 순서를 확인해 주세요.'
        };
      }
    },
    {
      id: 'u5_lv1_graph_count',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l4'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 7);
        const targetIdx = rng.int(0, 3);
        const target = th.items[targetIdx];
        const ans = counts[targetIdx];
        return {
          fp: 'u5_gcnt_' + th.title + '_' + counts.join('-') + '_' + targetIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l3',
          sourceTag: '교과서 개념',
          prompt: '그래프를 보고 <b>' + ko.w(target, '을/를') + '</b> 좋아하는 학생은 몇 명인지 구해 보세요.',
          visual: {
            type: 'dot-graph',
            title: th.title,
            unit: '명',
            maxY: 8,
            categories: th.items.map(function (lb, i) { return { label: lb, count: counts[i] }; })
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(ans),
          answerDisplay: ans + '명',
          hints: [
            '그래프에서 ○ 하나는 학생 1명을 나타내요.',
            target + ' 위에 그려진 ○의 개수를 세거나 왼쪽 숫자를 읽어 보세요.',
            target + '의 ○는 모두 ' + ans + '개이므로 ' + ans + '명이에요!'
          ],
          explanation: '그래프에서 ' + target + ' 칸에 ○가 ' + ans + '개 그려져 있으므로 ' + ans + '명입니다.',
          parentTip: '그래프의 왼쪽 눈금 숫자와 가장 위쪽 ○의 높이를 가로로 따라가며 읽는 연습을 해 보세요.'
        };
      }
    },
    {
      id: 'u5_lv1_graph_most_least',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l5'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 7);
        const askMost = rng.bool();
        let bestIdx = 0;
        for (let i = 1; i < 4; i++) {
          if (askMost ? counts[i] > counts[bestIdx] : counts[i] < counts[bestIdx]) bestIdx = i;
        }
        const ans = th.items[bestIdx];
        return {
          fp: 'u5_gml_' + th.title + '_' + counts.join('-') + '_' + (askMost ? 'max' : 'min'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          sourceTag: '교과서 개념',
          prompt: '그래프를 보고 학생들이 가장 <b>' + (askMost ? '많이' : '적게') + '</b> 좋아하는 항목을 고르세요.',
          visual: {
            type: 'dot-graph',
            title: th.title,
            unit: '명',
            maxY: 8,
            categories: th.items.map(function (lb, i) { return { label: lb, count: counts[i] }; })
          },
          inputType: 'choice',
          choices: rng.shuffle(th.items.slice()),
          answer: ans,
          answerDisplay: ans + ' (' + counts[bestIdx] + '명)',
          hints: [
            '그래프에서는 ○가 쌓인 높이를 보면 많고 적음을 한눈에 알 수 있어요!',
            askMost ? '○가 가장 높이 쌓인 칸을 찾아보세요.' : '○가 가장 낮게 쌓인 칸을 찾아보세요.',
            '정답은 ' + ans + '(' + counts[bestIdx] + '명)이에요!'
          ],
          explanation: (askMost ? '가장 많은' : '가장 적은') + ' 항목은 ' + counts[bestIdx] + '명인 ' + ans + '입니다.',
          parentTip: '그래프의 가장 큰 장점이 ‘가장 많은/적은 항목을 한눈에 비교하기 쉽다’는 점입니다.'
        };
      }
    },
    {
      id: 'u5_lv1_table_vs_graph_trait',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l6'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const qs = [
          {
            q: '<b>표</b>로 나타내면 가장 편리한 점은 무엇인가요?',
            ans: '항목별 수와 합계를 쉽게 알 수 있다',
            wrong: ['○의 개수를 일일이 세어야 한다', '조사한 사람의 이름을 모두 알 수 있다', '합계를 구할 수 없다'],
            exp: '표는 각 항목의 수와 전체 합계가 숫자로 적혀 있어 한눈에 알기 편리합니다.'
          },
          {
            q: '<b>그래프(○)</b>로 나타내면 가장 편리한 점은 무엇인가요?',
            ans: '어느 항목이 많고 적은지 한눈에 비교하기 쉽다',
            wrong: ['전체 합계가 바로 적혀 있다', '자료의 수를 숫자로 바로 읽는다', '조사를 하지 않아도 된다'],
            exp: '그래프는 ○가 쌓인 높낮이로 많고 적음을 한눈에 비교할 수 있어 편리합니다.'
          },
          {
            q: '그래프에 자료의 수를 표시할 때 쓸 수 있는 기호로 알맞은 것은 어느 것인가요?',
            ans: '○, ×, / 같은 간단한 표시',
            wrong: ['항목마다 크기가 다른 표시', '빈칸을 띄엄띄엄 건너뛰어 표시', '숫자만 적어 놓기'],
            exp: '그래프는 ○, ×, /처럼 크기가 같은 기호로 한 칸에 하나씩 차례대로 나타냅니다.'
          }
        ];
        const it = rng.pick(qs);
        return {
          fp: 'u5_trait_' + it.q.slice(0, 12),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          sourceTag: '교과서 개념',
          prompt: it.q,
          inputType: 'choice',
          choices: uniqueChoices(rng, it.ans, it.wrong),
          answer: it.ans,
          answerDisplay: it.ans,
          hints: [
            '표와 그래프가 각각 어떤 점이 편리한지 떠올려 보세요.',
            '표는 정확한 숫자와 합계, 그래프는 높낮이로 한눈에 비교!',
            '바른 답은 ‘' + it.ans + '’이에요!'
          ],
          explanation: it.exp,
          parentTip: '표와 그래프의 장점을 아이가 자기 말로 한 번 설명해 보게 하면 개념이 완전히 자리 잡습니다.'
        };
      }
    },
    {
      id: 'u5_lv1_table_read_item',
      lessonIds: ['2-2-u5-l1', '2-2-u5-l5'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 12);
        const idx = rng.int(0, 3);
        const ans = counts[idx];
        return {
          fp: 'u5_tread_' + th.title + '_' + counts.join('-') + '_' + idx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l5',
          sourceTag: '익힘 77쪽 개념',
          prompt: '표를 보고 <b>' + ko.w(th.items[idx], '을/를') + '</b> 선택한 학생은 모두 몇 명인지 써 보세요.',
          visual: {
            type: 'data-table',
            title: th.title,
            rowHead: th.rowHead,
            valHead: th.valHead,
            cols: th.items.map(function (lb, i) { return { label: lb, val: counts[i] }; }),
            totalVal: sumArr(counts)
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(ans),
          answerDisplay: ans + '명',
          hints: [
            '표의 윗줄에서 ' + th.items[idx] + ' 칸을 찾아요.',
            '바로 아래 칸에 적힌 숫자가 ' + ko.w(th.items[idx], '을/를') + ' 고른 학생 수예요.',
            '정답은 ' + ans + '명이에요!'
          ],
          explanation: '표에서 ' + th.items[idx] + ' 아래에 적힌 수는 ' + ans + '이므로 ' + ans + '명입니다.',
          parentTip: '표의 행·열 제목을 정확히 읽어 원하는 항목의 숫자를 찾는 기초 연습입니다.'
        };
      }
    },
    {
      id: 'u5_lv1_table_more_less_choice',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l5'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 9);
        const i1 = rng.int(0, 1), i2 = rng.int(2, 3);
        const isMore = counts[i1] > counts[i2];
        const ans = isMore ? '많습니다' : '적습니다';
        return {
          fp: 'u5_tml_' + th.title + '_' + counts.join('-') + '_' + i1 + '_' + i2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l5',
          sourceTag: '익힘 80쪽 개념',
          prompt: '표를 보고 빈칸에 알맞은 말을 고르세요.<br><span class="prompt-hi"><b>' + ko.w(th.items[i1], '을/를') + '</b> 좋아하는 친구는 <b>' + ko.w(th.items[i2], '을/를') + '</b> 좋아하는 친구보다 ( &nbsp;&nbsp; ).</span>',
          visual: {
            type: 'data-table',
            title: th.title,
            rowHead: th.rowHead,
            valHead: th.valHead,
            cols: th.items.map(function (lb, i) { return { label: lb, val: counts[i] }; }),
            totalVal: sumArr(counts)
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [isMore ? '적습니다' : '많습니다', '똑같습니다', '알 수 없습니다']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            ko.w(th.items[i1], '은/는') + ' ' + counts[i1] + '명, ' + ko.w(th.items[i2], '은/는') + ' ' + counts[i2] + '명이에요.',
            counts[i1] + (isMore ? ' > ' : ' < ') + counts[i2] + '이므로 더 ' + ans + '!'
          ],
          explanation: th.items[i1] + '(' + counts[i1] + '명)은 ' + th.items[i2] + '(' + counts[i2] + '명)보다 ' + ans + '.',
          parentTip: '익힘 80쪽 ‘혼자서도 잘해요’ 문항입니다. 주어와 비교 대상을 헷갈리지 않게 읽어 보게 하세요.'
        };
      }
    },

    /* ======================== LV.2 유형문제 (10종) ======================== */
    {
      id: 'u5_lv2_table_blank',
      lessonIds: ['2-2-u5-l1', '2-2-u5-l2', '2-2-u5-l6'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 8);
        const total = sumArr(counts);
        const hideIdx = rng.int(0, 3);
        const hideName = th.items[hideIdx];
        const ans = counts[hideIdx];
        const othersSum = total - ans;
        return {
          fp: 'u5_tblk_' + th.title + '_' + counts.join('-') + '_' + hideIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l2',
          sourceTag: '익힘 핵심유형',
          prompt: '표를 보고 <b>' + hideName + '</b> 칸(□)에 알맞은 수를 구해 보세요.',
          visual: {
            type: 'data-table',
            title: th.title,
            rowHead: th.rowHead,
            valHead: th.valHead,
            cols: th.items.map(function (lb, i) { return { label: lb, val: i === hideIdx ? '□' : counts[i] }; }),
            totalVal: total
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(ans),
          answerDisplay: ans + '명',
          hints: [
            '전체 합계는 ' + total + '명이에요.',
            ko.w(hideName, '을/를') + ' 뺀 나머지 세 항목의 합은 ' + othersSum + '명이에요.',
            total + ' − ' + othersSum + ' = ' + ans + '명이에요!'
          ],
          explanation: '나머지 세 항목의 합은 ' + othersSum + '명이므로 ' + ko.w(hideName, '은/는') + ' ' + total + ' − ' + othersSum + ' = ' + ans + '명입니다.',
          parentTip: '‘빈칸 = 합계 − 나머지 항목의 합’ 공식을 자연스럽게 익히는 익힘 72쪽 필수 유형입니다.'
        };
      }
    },
    {
      id: 'u5_lv2_graph_diff',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l4'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 7);
        const maxVal = Math.max.apply(null, counts);
        const minVal = Math.min.apply(null, counts);
        const maxName = th.items[counts.indexOf(maxVal)];
        const minName = th.items[counts.indexOf(minVal)];
        const diff = maxVal - minVal;
        return {
          fp: 'u5_gdiff_' + th.title + '_' + counts.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          sourceTag: '익힘 핵심유형',
          prompt: '그래프를 보고 가장 <b>많은</b> 항목과 가장 <b>적은</b> 항목의 학생 수의 <b>차</b>는 몇 명인지 구해 보세요.',
          visual: {
            type: 'dot-graph',
            title: th.title,
            unit: '명',
            maxY: 8,
            categories: th.items.map(function (lb, i) { return { label: lb, count: counts[i] }; })
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(diff),
          answerDisplay: diff + '명',
          hints: [
            '가장 많은 항목은 ' + maxName + '(' + maxVal + '명)이에요.',
            '가장 적은 항목은 ' + minName + '(' + minVal + '명)이에요.',
            maxVal + ' − ' + minVal + ' = ' + diff + '명 차이예요!'
          ],
          explanation: '가장 많은 ' + maxName + '(' + maxVal + '명)에서 가장 적은 ' + minName + '(' + minVal + '명)을 빼면 ' + maxVal + ' − ' + minVal + ' = ' + diff + '명입니다.',
          parentTip: '그래프에서 가장 높은 줄과 가장 낮은 줄의 ○ 개수 차이를 눈으로 바로 비교해 보게 하세요.'
        };
      }
    },
    {
      id: 'u5_lv2_graph_total',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l4'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 7);
        const total = sumArr(counts);
        return {
          fp: 'u5_gtot_' + th.title + '_' + counts.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l3',
          sourceTag: '익힘 핵심유형',
          prompt: '그래프를 보고 조사에 참여한 학생은 <b>모두 몇 명</b>인가요?',
          visual: {
            type: 'dot-graph',
            title: th.title,
            unit: '명',
            maxY: 8,
            categories: th.items.map(function (lb, i) { return { label: lb, count: counts[i] }; })
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(total),
          answerDisplay: total + '명',
          hints: [
            '각 항목의 ○ 개수를 먼저 숫자로 적어 보세요.',
            th.items.map(function (lb, i) { return lb + ' ' + counts[i]; }).join(', '),
            counts.join(' + ') + ' = ' + total + '명이에요!'
          ],
          explanation: '각 항목의 학생 수를 모두 더하면 ' + counts.join(' + ') + ' = ' + total + '명입니다.',
          parentTip: '그래프는 합계가 따로 적혀 있지 않으므로 각 칸의 수를 적어 더하는 습관이 중요합니다.'
        };
      }
    },
    {
      id: 'u5_lv2_table_sum_two',
      lessonIds: ['2-2-u5-l1', '2-2-u5-l2', '2-2-u5-l4'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 9);
        const idxs = rng.shuffle([0, 1, 2, 3]);
        const i1 = idxs[0], i2 = idxs[1];
        const sum2 = counts[i1] + counts[i2];
        return {
          fp: 'u5_sum2_' + th.title + '_' + counts.join('-') + '_' + i1 + '_' + i2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          sourceTag: '익힘 핵심유형',
          prompt: '표를 보고 <b>' + ko.w(th.items[i1], '과/와') + '</b> <b>' + ko.w(th.items[i2], '을/를') + '</b> 좋아하는 학생은 모두 몇 명인가요?',
          visual: {
            type: 'data-table',
            title: th.title,
            rowHead: th.rowHead,
            valHead: th.valHead,
            cols: th.items.map(function (lb, i) { return { label: lb, val: counts[i] }; }),
            totalVal: sumArr(counts)
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(sum2),
          answerDisplay: sum2 + '명',
          hints: [
            ko.w(th.items[i1], '은/는') + ' ' + counts[i1] + '명, ' + ko.w(th.items[i2], '은/는') + ' ' + counts[i2] + '명이에요.',
            '두 항목의 학생 수를 더해요.',
            counts[i1] + ' + ' + counts[i2] + ' = ' + sum2 + '명이에요!'
          ],
          explanation: counts[i1] + ' + ' + counts[i2] + ' = ' + sum2 + '명입니다.',
          parentTip: '질문에서 묻는 두 항목의 이름에 밑줄을 긋고 표에서 숫자를 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u5_lv2_raw_most_item',
      lessonIds: ['2-2-u5-l1', '2-2-u5-l5'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 6);
        const raw = [];
        th.items.forEach(function (nm, i) {
          for (let k = 0; k < counts[i]; k++) raw.push(nm);
        });
        const maxVal = Math.max.apply(null, counts);
        const ans = th.items[counts.indexOf(maxVal)];
        return {
          fp: 'u5_rawmax_' + th.title + '_' + counts.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l1',
          sourceTag: '익힘 핵심유형',
          prompt: '조사 자료를 보고 표로 정리했을 때 <b>가장 많은</b> 항목은 무엇인가요?',
          visual: { type: 'survey-cards', title: th.title + ' 조사 자료', items: rng.shuffle(raw) },
          inputType: 'choice',
          choices: rng.shuffle(th.items.slice()),
          answer: ans,
          answerDisplay: ans + ' (' + maxVal + '명)',
          hints: [
            '네 항목의 개수를 각각 세어 보세요.',
            th.items.map(function (lb, i) { return lb + ' ' + counts[i] + '명'; }).join(', '),
            '가장 많은 항목은 ' + ans + '(' + maxVal + '명)이에요!'
          ],
          explanation: '세어 보면 ' + th.items.map(function (lb, i) { return lb + ' ' + counts[i] + '명'; }).join(', ') + '이므로 가장 많은 항목은 ' + ans + '입니다.',
          parentTip: '카드가 섞여 있을 때 바로 눈대중하지 않고 4개 항목을 모두 세어 보는 습관이 중요합니다.'
        };
      }
    },
    {
      id: 'u5_lv2_graph_draw_needed',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l5'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 3, 8);
        const targetIdx = rng.int(0, 3);
        const targetName = th.items[targetIdx];
        const drawn = rng.int(1, counts[targetIdx] - 1);
        const need = counts[targetIdx] - drawn;
        return {
          fp: 'u5_gneed_' + th.title + '_' + counts[targetIdx] + '_' + drawn,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l3',
          sourceTag: '익힘 핵심유형',
          prompt: '표를 보고 그래프에 ○를 그리고 있습니다. <b>' + targetName + '</b> 칸에 이미 ○를 <b>' + drawn + '개</b> 그렸다면, ○를 <b>몇 개 더</b> 그려야 할까요?',
          visual: {
            type: 'data-table',
            title: th.title,
            rowHead: th.rowHead,
            valHead: th.valHead,
            cols: th.items.map(function (lb, i) { return { label: lb, val: counts[i] }; }),
            totalVal: sumArr(counts)
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(need),
          answerDisplay: need + '개',
          hints: [
            '표에서 ' + targetName + '의 학생 수는 ' + counts[targetIdx] + '명이에요.',
            '○를 모두 ' + counts[targetIdx] + '개 그려야 하는데 이미 ' + drawn + '개를 그렸어요.',
            counts[targetIdx] + ' − ' + drawn + ' = ' + need + '개 더 그려야 해요!'
          ],
          explanation: ko.w(targetName, '은/는') + ' ' + counts[targetIdx] + '명이므로 ' + counts[targetIdx] + ' − ' + drawn + ' = ' + need + '개의 ○를 더 그려야 합니다.',
          parentTip: '표의 숫자와 그래프의 ○ 개수가 1:1로 일치해야 함을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u5_lv2_graph_over_threshold',
      lessonIds: ['2-2-u5-l4'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const items = ['미끄럼틀', '그네', '회전 무대', '시소'];
        const threshold = rng.pick([4, 5]);
        const hi1 = threshold + rng.int(2, 3);
        const hi2 = threshold + rng.int(1, 2);
        const lo1 = threshold - 1;
        const lo2 = threshold - 2;
        const order = rng.shuffle([0, 1, 2, 3]);
        const vals = [0, 0, 0, 0];
        vals[order[0]] = hi1;
        vals[order[1]] = hi2;
        vals[order[2]] = lo1;
        vals[order[3]] = lo2;
        const overNames = [items[order[0]], items[order[1]]].sort();
        const ans = overNames.join(', ');
        const wrong1 = [items[order[0]], items[order[2]]].sort().join(', ');
        const wrong2 = [items[order[1]], items[order[3]]].sort().join(', ');
        const wrong3 = [items[order[2]], items[order[3]]].sort().join(', ');
        return {
          fp: 'u5_over_' + threshold + '_' + vals.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          sourceTag: '익힘 79쪽 핵심',
          prompt: '그래프를 보고 <b>' + threshold + '명보다 많은</b> 학생이 원하는 놀이기구를 모두 바르게 고른 것을 찾으세요.',
          visual: {
            type: 'dot-graph',
            title: '원하는 놀이기구별 학생 수',
            unit: '명',
            maxY: 9,
            categories: items.map(function (lb, i) { return { label: lb, count: vals[i] }; })
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [wrong1, wrong2, wrong3]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            threshold + '명보다 많으려면 ○가 ' + (threshold + 1) + '개 이상이어야 해요!',
            items.map(function (lb, i) { return lb + ' ' + vals[i] + '명'; }).join(', '),
            threshold + '명보다 많은 놀이기구는 ' + ans + '예요!'
          ],
          explanation: threshold + '명보다 많은 학생이 원하는 놀이기구는 ' + ans + '입니다.',
          parentTip: '익힘 79쪽 5번(10명보다 많은 놀이기구 모두 찾기) 핵심 문항입니다.'
        };
      }
    },
    {
      id: 'u5_lv2_same_count_items',
      lessonIds: ['2-2-u5-l5'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const items = ['인형', '로봇', '모자', '신발', '그림책'];
        const sameVal = rng.int(2, 4);
        const hiVal = rng.int(6, 8);
        const loVal = 1;
        const perm = rng.shuffle([0, 1, 2, 3, 4]);
        const vals = [0, 0, 0, 0, 0];
        vals[perm[0]] = hiVal;
        vals[perm[1]] = loVal;
        vals[perm[2]] = sameVal;
        vals[perm[3]] = sameVal;
        vals[perm[4]] = sameVal;
        const sameNames = [items[perm[2]], items[perm[3]], items[perm[4]]];
        const ans = sameNames.join(', ');
        return {
          fp: 'u5_same3_' + vals.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l5',
          sourceTag: '익힘 81쪽 핵심',
          prompt: '받고 싶은 생일 선물을 조사한 표입니다. <b>받고 싶어 하는 친구 수가 모두 같은 선물 3가지</b>를 바르게 묶은 것은 어느 것인가요?',
          visual: {
            type: 'data-table',
            title: '받고 싶은 생일 선물별 학생 수',
            rowHead: '선물',
            valHead: '학생 수(명)',
            cols: items.map(function (lb, i) { return { label: lb, val: vals[i] }; }),
            totalVal: sumArr(vals)
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            [items[perm[0]], items[perm[2]], items[perm[3]]].join(', '),
            [items[perm[1]], items[perm[2]], items[perm[4]]].join(', '),
            [items[perm[0]], items[perm[1]], items[perm[2]]].join(', ')
          ]),
          answer: ans,
          answerDisplay: ans + ' (각 ' + sameVal + '명)',
          hints: [
            '표에서 같은 숫자가 적힌 선물 칸을 찾아보세요!',
            sameVal + '명으로 똑같은 선물은 ' + ans + '이에요!'
          ],
          explanation: ans + ko.j(sameNames[sameNames.length - 1], '은/는') + ' 모두 ' + sameVal + '명으로 학생 수가 같습니다.',
          parentTip: '익힘 81쪽 4번 일기 완성 문항입니다. 표와 그래프에서 수가 같은 항목을 찾는 연습입니다.'
        };
      }
    },
    {
      id: 'u5_lv2_raw_to_total_check',
      lessonIds: ['2-2-u5-l5'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = [rng.int(2, 4), rng.int(2, 5), rng.int(2, 4), rng.int(2, 5)];
        const raw = [];
        th.items.forEach(function (nm, i) {
          for (let k = 0; k < counts[i]; k++) raw.push(nm);
        });
        const total = sumArr(counts);
        return {
          fp: 'u5_rawtot_' + th.title + '_' + counts.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l5',
          sourceTag: '익힘 80쪽 핵심',
          prompt: '조사한 자료를 빠짐없이 세어 표로 나타내려고 합니다. 표의 <b>합계</b>는 모두 몇 명인가요?',
          visual: { type: 'survey-cards', title: th.title + ' 조사 자료', items: rng.shuffle(raw) },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(total),
          answerDisplay: total + '명',
          hints: [
            '항목별 개수를 세어 모두 더하거나 카드의 전체 개수를 세어 보세요!',
            th.items.map(function (lb, i) { return lb + ' ' + counts[i] + '명'; }).join(', '),
            '합계는 모두 ' + total + '명이에요!'
          ],
          explanation: counts.join(' + ') + ' = ' + total + '명입니다.',
          parentTip: '익힘 80쪽 1번처럼 전체 인원수를 먼저 확인해 두면 표를 만든 뒤 합계가 맞는지 검산할 수 있습니다.'
        };
      }
    },
    {
      id: 'u5_lv2_timetable_count_table',
      lessonIds: ['2-2-u5-l2'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const days = ['월요일', '화요일', '수요일', '목요일', '금요일'];
        const counts = [rng.int(4, 5), rng.int(4, 5), rng.int(4, 5), rng.int(4, 5), rng.int(4, 5)];
        const hideIdx = rng.int(0, 4);
        const total = sumArr(counts);
        const ans = counts[hideIdx];
        return {
          fp: 'u5_tmtbl_' + counts.join('-') + '_' + hideIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l2',
          sourceTag: '익힘 73쪽 핵심',
          prompt: '우리 반 일주일 시간표의 요일별 수업 수를 조사한 표입니다. 일주일 수업이 모두 <b>' + total + '회</b>일 때 <b>' + days[hideIdx] + '</b> 수업은 몇 회인가요?',
          visual: {
            type: 'data-table',
            title: '우리 반 요일별 수업 수',
            rowHead: '요일',
            valHead: '수업 수(회)',
            cols: days.map(function (d, i) { return { label: d, val: i === hideIdx ? '□' : counts[i] }; }),
            totalVal: total
          },
          inputType: 'keypad',
          answerUnit: '회',
          answer: String(ans),
          answerDisplay: ans + '회',
          hints: [
            '나머지 네 요일의 수업 수를 모두 더해 보세요: ' + (total - ans) + '회예요.',
            total + ' − ' + (total - ans) + ' = ' + ans + '회예요!'
          ],
          explanation: '전체 ' + total + '회에서 나머지 네 요일의 합(' + (total - ans) + '회)을 빼면 ' + ko.w(days[hideIdx], '은/는') + ' ' + ans + '회입니다.',
          parentTip: '익힘 73쪽 2번(우리 반 시간표 요일별 수업 수) 생활 소재 문항입니다.'
        };
      }
    },

    /* ======================== LV.3 응용문제 (9종) ======================== */
    {
      id: 'u5_lv3_new_students',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l6'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 7);
        const sorted = [0, 1, 2, 3].sort(function (a, b) { return counts[b] - counts[a]; });
        const first = sorted[0], second = sorted[1];
        const gap = counts[first] - counts[second];
        const add = gap + rng.int(1, 2);
        const newSecond = counts[second] + add;
        const ans = th.items[second];
        return {
          fp: 'u5_trans_' + th.title + '_' + counts.join('-') + '_' + add,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l6',
          sourceTag: '응용 · 결과 변동',
          prompt: '조사한 뒤에 전학생 <b>' + add + '명</b>이 모두 <b>' + ko.w(th.items[second], '을/를') + '</b> 골랐습니다. 전학생을 포함한 뒤 가장 많은 학생이 좋아하는 항목은 무엇인가요?',
          visual: {
            type: 'dot-graph',
            title: th.title,
            unit: '명',
            maxY: 8,
            categories: th.items.map(function (lb, i) { return { label: lb, count: counts[i] }; })
          },
          inputType: 'choice',
          choices: rng.shuffle(th.items.slice()),
          answer: ans,
          answerDisplay: ans + ' (' + newSecond + '명)',
          hints: [
            '원래 가장 많았던 항목은 ' + th.items[first] + '(' + counts[first] + '명)이에요.',
            ko.w(th.items[second], '은/는') + ' 원래 ' + counts[second] + '명이었는데 전학생 ' + add + '명이 더해지면 ' + newSecond + '명이 돼요!',
            newSecond + '명 > ' + counts[first] + '명이므로 이제 ' + ko.w(ans, '이/가') + ' 가장 많아요!'
          ],
          explanation: ko.w(th.items[second], '이/가') + ' ' + counts[second] + ' + ' + add + ' = ' + newSecond + '명이 되어 ' + th.items[first] + '(' + counts[first] + '명)보다 많아집니다.',
          parentTip: '자료가 추가되었을 때 순위가 어떻게 바뀌는지 생각하는 실생활 응용 문제입니다.'
        };
      }
    },
    {
      id: 'u5_lv3_graph_check_stmt',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l3'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 7);
        const total = sumArr(counts);
        const maxVal = Math.max.apply(null, counts);
        const minVal = Math.min.apply(null, counts);
        const maxIdx = counts.indexOf(maxVal);
        const minIdx = counts.indexOf(minVal);
        const ans = ko.w(th.items[maxIdx], '이/가') + ' ' + th.items[minIdx] + '보다 ' + (maxVal - minVal) + '명 더 많습니다.';
        const w1 = '조사한 학생은 모두 ' + (total + 2) + '명입니다.';
        const w2 = '가장 적게 좋아하는 항목은 ' + th.items[maxIdx] + '입니다.';
        const w3 = ko.w(th.items[minIdx], '을/를') + ' 좋아하는 학생은 ' + (minVal + 2) + '명입니다.';
        return {
          fp: 'u5_stmt_' + th.title + '_' + counts.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          sourceTag: '응용 · 그래프 해석',
          prompt: '그래프를 보고 <b>바르게 설명한 것</b>을 고르세요.',
          visual: {
            type: 'dot-graph',
            title: th.title,
            unit: '명',
            maxY: 8,
            categories: th.items.map(function (lb, i) { return { label: lb, count: counts[i] }; })
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [w1, w2, w3]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '각 항목의 수와 전체 합계(' + total + '명)를 먼저 적어 보세요.',
            '가장 많은 ' + th.items[maxIdx] + '(' + maxVal + '명)와 가장 적은 ' + th.items[minIdx] + '(' + minVal + '명)의 차이는 ' + (maxVal - minVal) + '명이에요.',
            '바른 설명은 ‘' + ans + '’이에요!'
          ],
          explanation: maxVal + ' − ' + minVal + ' = ' + (maxVal - minVal) + '명이므로 ' + ans,
          parentTip: '보기를 하나씩 읽으며 맞으면 O, 틀리면 X를 표시하는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u5_lv3_recommend_top2',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l5'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const items = ['미끄럼틀', '그네', '회전 무대', '시소'];
        const counts = makeDistinctCounts(rng, 2, 8);
        const sorted = [0, 1, 2, 3].sort(function (a, b) { return counts[b] - counts[a]; });
        const top1 = items[sorted[0]], top2 = items[sorted[1]];
        const ans = '첫째: ' + top1 + ', 둘째: ' + top2;
        return {
          fp: 'u5_top2_' + counts.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          sourceTag: '익힘 79쪽 응용',
          prompt: '놀이터에 놀이기구를 2가지 설치하려고 합니다. 그래프를 보고 <b>가장 많이 원하는 것</b>과 <b>두 번째로 많이 원하는 것</b>을 차례대로 바르게 고른 것은 어느 것인가요?',
          visual: {
            type: 'dot-graph',
            title: '2학년이 원하는 놀이기구',
            unit: '명',
            maxY: 9,
            categories: items.map(function (lb, i) { return { label: lb, count: counts[i] }; })
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '첫째: ' + top2 + ', 둘째: ' + top1,
            '첫째: ' + top1 + ', 둘째: ' + items[sorted[2]],
            '첫째: ' + items[sorted[2]] + ', 둘째: ' + items[sorted[3]]
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '○가 가장 높이 쌓인 놀이기구는 ' + top1 + '(' + counts[sorted[0]] + '명)이에요.',
            '두 번째로 높이 쌓인 놀이기구는 ' + top2 + '(' + counts[sorted[1]] + '명)이에요.',
            '따라서 ' + ans + '예요!'
          ],
          explanation: '가장 많은 것은 ' + top1 + '(' + counts[sorted[0]] + '명), 두 번째는 ' + top2 + '(' + counts[sorted[1]] + '명)입니다.',
          parentTip: '익힘 79쪽 6번(선생님께 의견 전하기) 실생활 의사결정 문항입니다.'
        };
      }
    },
    {
      id: 'u5_lv3_rank_second',
      lessonIds: ['2-2-u5-l2', '2-2-u5-l4'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 9);
        const total = sumArr(counts);
        const sorted = [0, 1, 2, 3].sort(function (a, b) { return counts[b] - counts[a]; });
        const secondIdx = sorted[1];
        const hideIdx = sorted[0];
        const ans = th.items[secondIdx];
        return {
          fp: 'u5_2nd_' + th.title + '_' + counts.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l2',
          sourceTag: '응용 · 빈칸 채워 순위',
          prompt: '표의 빈칸(□)을 먼저 구한 뒤, 학생들이 <b>두 번째로 많이</b> 좋아하는 항목을 고르세요.',
          visual: {
            type: 'data-table',
            title: th.title,
            rowHead: th.rowHead,
            valHead: th.valHead,
            cols: th.items.map(function (lb, i) { return { label: lb, val: i === hideIdx ? '□' : counts[i] }; }),
            totalVal: total
          },
          inputType: 'choice',
          choices: rng.shuffle(th.items.slice()),
          answer: ans,
          answerDisplay: ans + ' (' + counts[secondIdx] + '명)',
          hints: [
            '먼저 빈칸(' + th.items[hideIdx] + ')을 구해요: ' + total + ' − ' + (total - counts[hideIdx]) + ' = ' + counts[hideIdx] + '명!',
            '이제 네 수를 큰 수부터 차례로 비교해 보세요.',
            '1등은 ' + th.items[sorted[0]] + '(' + counts[sorted[0]] + '명), 2등은 ' + ans + '(' + counts[secondIdx] + '명)이에요!'
          ],
          explanation: '빈칸은 ' + counts[hideIdx] + '명이며 큰 수부터 나열하면 ' + th.items[sorted[0]] + '(' + counts[sorted[0]] + ') > ' + ans + '(' + counts[secondIdx] + ')이므로 두 번째는 ' + ans + '입니다.',
          parentTip: '빈칸을 채우지 않고 보이는 숫자만으로 2등을 고르지 않도록 주의시켜 주세요.'
        };
      }
    },
    {
      id: 'u5_lv3_two_more_less',
      lessonIds: ['2-2-u5-l1', '2-2-u5-l5', '2-2-u5-l6'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 8);
        let sumAB = counts[0] + counts[1];
        let sumCD = counts[2] + counts[3];
        if (sumAB === sumCD) {
          const tmp = counts[1]; counts[1] = counts[2]; counts[2] = tmp;
          sumAB = counts[0] + counts[1];
          sumCD = counts[2] + counts[3];
        }
        const diff = Math.abs(sumAB - sumCD);
        const b1 = sumAB > sumCD ? th.items[0] : th.items[2];
        const b2 = sumAB > sumCD ? th.items[1] : th.items[3];
        const s1 = sumAB > sumCD ? th.items[2] : th.items[0];
        const s2 = sumAB > sumCD ? th.items[3] : th.items[1];
        const bigPair = ko.w(b1, '과/와') + ' ' + b2;
        const smlPair = ko.w(s1, '과/와') + ' ' + s2;
        return {
          fp: 'u5_paird_' + th.title + '_' + counts.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l5',
          sourceTag: '응용 · 묶음 비교',
          prompt: '표를 보고 <b>' + bigPair + '</b>' + ko.j(b2, '을/를') + ' 좋아하는 학생 수의 합은 <b>' + smlPair + '</b>' + ko.j(s2, '을/를') + ' 좋아하는 학생 수의 합보다 몇 명 더 많은가요?',
          visual: {
            type: 'data-table',
            title: th.title,
            rowHead: th.rowHead,
            valHead: th.valHead,
            cols: th.items.map(function (lb, i) { return { label: lb, val: counts[i] }; }),
            totalVal: sumArr(counts)
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(diff),
          answerDisplay: diff + '명',
          hints: [
            bigPair + '의 합은 ' + Math.max(sumAB, sumCD) + '명이에요.',
            smlPair + '의 합은 ' + Math.min(sumAB, sumCD) + '명이에요.',
            Math.max(sumAB, sumCD) + ' − ' + Math.min(sumAB, sumCD) + ' = ' + diff + '명 더 많아요!'
          ],
          explanation: Math.max(sumAB, sumCD) + ' − ' + Math.min(sumAB, sumCD) + ' = ' + diff + '명 더 많습니다.',
          parentTip: '각 묶음의 합을 표 옆에 먼저 적어 두고 빼면 실수하지 않습니다.'
        };
      }
    },
    {
      id: 'u5_lv3_graph_missing_dots',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l5'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 7);
        const total = sumArr(counts);
        const hideIdx = rng.int(0, 3);
        const ans = counts[hideIdx];
        const partial = counts.map(function (c, i) { return i === hideIdx ? 0 : c; });
        return {
          fp: 'u5_gmiss_' + th.title + '_' + counts.join('-') + '_' + hideIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l3',
          sourceTag: '응용 · 그래프 완성',
          prompt: '우리 반 학생 <b>모두 ' + total + '명</b>을 조사하여 그린 그래프입니다. 아직 그리지 못한 <b>' + th.items[hideIdx] + '</b> 칸에는 ○를 몇 개 그려야 할까요?',
          visual: {
            type: 'dot-graph',
            title: th.title + ' (전체 ' + total + '명)',
            unit: '명',
            maxY: 8,
            categories: th.items.map(function (lb, i) { return { label: lb, count: partial[i] }; })
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: [
            '이미 그려진 세 항목의 ○ 개수를 모두 더해 보세요.',
            '이미 그려진 ○는 모두 ' + (total - ans) + '개예요.',
            '전체 ' + total + '명에서 빼면 ' + total + ' − ' + (total - ans) + ' = ' + ans + '개예요!'
          ],
          explanation: '그려진 ○는 모두 ' + (total - ans) + '개이므로 ' + th.items[hideIdx] + ' 칸에는 ' + total + ' − ' + (total - ans) + ' = ' + ans + '개를 그려야 합니다.',
          parentTip: '표에서 빈칸 구하기와 똑같은 원리를 그래프에서도 적용해 보는 문제입니다.'
        };
      }
    },
    {
      id: 'u5_lv3_plan_buy',
      lessonIds: ['2-2-u5-l2', '2-2-u5-l4'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const th = THEMES[0];
        const counts = makeDistinctCounts(rng, 2, 7);
        const targetIdx = rng.int(0, 3);
        const perStudent = rng.pick([2, 3]);
        const ans = counts[targetIdx] * perStudent;
        return {
          fp: 'u5_plan_' + counts.join('-') + '_' + targetIdx + '_' + perStudent,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          sourceTag: '응용 · 계획 세우기',
          prompt: '표를 보고 <b>' + ko.w(th.items[targetIdx], '을/를') + '</b> 좋아하는 학생들에게 ' + ko.w(th.items[targetIdx], '을/를') + ' 한 사람당 <b>' + perStudent + '개씩</b> 나누어 주려고 합니다. ' + ko.w(th.items[targetIdx], '은/는') + ' 모두 몇 개 필요할까요?',
          visual: {
            type: 'data-table',
            title: th.title,
            rowHead: th.rowHead,
            valHead: th.valHead,
            cols: th.items.map(function (lb, i) { return { label: lb, val: counts[i] }; }),
            totalVal: sumArr(counts)
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: [
            '먼저 표에서 ' + ko.w(th.items[targetIdx], '을/를') + ' 좋아하는 학생 수를 찾아요: ' + counts[targetIdx] + '명!',
            counts[targetIdx] + '명에게 ' + perStudent + '개씩 주므로 곱셈식 ' + perStudent + ' × ' + ko.w(counts[targetIdx], '을/를') + ' 세워요.',
            perStudent + ' × ' + counts[targetIdx] + ' = ' + ans + '개 필요해요!'
          ],
          explanation: ko.w(th.items[targetIdx], '을/를') + ' 좋아하는 학생은 ' + counts[targetIdx] + '명이므로 ' + perStudent + ' × ' + counts[targetIdx] + ' = ' + ans + '개 필요합니다.',
          parentTip: '2단원 곱셈구구와 5단원 표 해석을 자연스럽게 연결한 실생활 문제입니다.'
        };
      }
    },
    {
      id: 'u5_lv3_bungeoppang_shop',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l5'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const items = ['팥', '슈크림', '고구마', '치즈', '초코'];
        const topIdx = rng.int(0, 4);
        const counts = items.map(function (_, i) { return i === topIdx ? rng.int(6, 9) : rng.int(2, 5); });
        const total = sumArr(counts);
        const extra = rng.pick([3, 4, 5]);
        const need = counts[topIdx] + extra;
        return {
          fp: 'u5_bung_' + topIdx + '_' + counts.join('-') + '_' + extra,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l5',
          sourceTag: '익힘 78쪽 응용',
          prompt: '좋아하는 붕어빵 종류를 조사한 표입니다. 붕어빵 가게 주인이 <b>가장 많은 학생이 좋아하는 붕어빵</b>을 조사한 수보다 <b>' + extra + '개 더 여유 있게</b> 구우려면 몇 개를 구워야 할까요?',
          visual: {
            type: 'data-table',
            title: '좋아하는 붕어빵별 학생 수',
            rowHead: '종류',
            valHead: '학생 수(명)',
            cols: items.map(function (lb, i) { return { label: lb, val: counts[i] }; }),
            totalVal: total
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(need),
          answerDisplay: need + '개 (' + items[topIdx] + ' 붕어빵)',
          hints: [
            '가장 많은 학생이 좋아하는 붕어빵은 ' + items[topIdx] + '(' + counts[topIdx] + '명)이에요.',
            counts[topIdx] + '개보다 ' + extra + '개 더 여유 있게 구워야 해요.',
            counts[topIdx] + ' + ' + extra + ' = ' + need + '개예요!'
          ],
          explanation: '가장 많은 붕어빵은 ' + items[topIdx] + '(' + counts[topIdx] + '명)이므로 ' + counts[topIdx] + ' + ' + extra + ' = ' + need + '개를 구워야 합니다.',
          parentTip: '익힘 78쪽 붕어빵 가게 주인 편지 활동을 2단계 계산으로 확장한 문항입니다.'
        };
      }
    },
    {
      id: 'u5_lv3_class_tshirt_diff',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l6'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const colors = ['빨간색', '주황색', '노란색', '파란색'];
        const topIdx = rng.int(0, 3);
        const oVals = [rng.int(2, 4), rng.int(1, 3), rng.int(2, 3)];
        const others = oVals[0] + oVals[1] + oVals[2];
        const diff = rng.int(2, 6);
        const top = others + diff;
        const total = top + others;
        let oi = 0;
        const cols = colors.map(function (c, i) { return { label: c, val: i === topIdx ? top : oVals[oi++] }; });
        const topName = colors[topIdx];
        return {
          fp: 'u5_tshirt_' + topIdx + '_' + top + '_' + oVals.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l6',
          sourceTag: '익힘 77쪽 응용',
          prompt: '학급 티셔츠 색깔을 정하기 위해 조사한 표입니다. 가장 많은 학생이 고른 <b>' + ko.w(topName, '을/를') + '</b> 좋아하는 학생은 <b>나머지 세 색깔을 모두 합친 학생 수</b>보다 몇 명 더 많은가요?',
          visual: {
            type: 'data-table',
            title: '학급 티셔츠 색깔 조사',
            rowHead: '색깔',
            valHead: '학생 수(명)',
            cols: cols,
            totalVal: total
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(diff),
          answerDisplay: diff + '명',
          hints: [
            ko.w(topName, '은/는') + ' ' + top + '명이에요.',
            '나머지 세 색깔의 합은 ' + oVals.join(' + ') + ' = ' + others + '명이에요.',
            top + ' − ' + others + ' = ' + diff + '명 더 많아요!'
          ],
          explanation: topName + '(' + top + '명)에서 나머지 세 색깔의 합(' + others + '명)을 빼면 ' + diff + '명 더 많습니다.',
          parentTip: '익힘 77쪽 학급 티셔츠 조사 표를 활용한 다항목 비교 문제입니다.'
        };
      }
    },

    /* ======================== LV.4 ★심화문제 (8종) ======================== */
    {
      id: 'u5_lv4_clue_restore_sum_diff',
      lessonIds: ['2-2-u5-l2', '2-2-u5-l6'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const c0 = rng.int(4, 8);
        const c1 = rng.int(3, 7);
        const c3 = rng.int(2, 6);
        const diff = rng.pick([2, 4]);
        const c2 = c3 + diff;
        const total = c0 + c1 + c2 + c3;
        return {
          fp: 'u5_res1_' + th.title + '_' + c0 + '_' + c1 + '_' + c2 + '_' + c3,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l6',
          sourceTag: '★심화 · 빈 표 복원',
          prompt: '표와 단서를 보고 <b>' + th.items[2] + '</b>(★)를 좋아하는 학생은 몇 명인지 구해 보세요.',
          visual: {
            type: 'data-table',
            title: th.title + ' (단서: ' + ko.w(th.items[2], '은/는') + ' ' + th.items[3] + '보다 ' + diff + '명 더 많음)',
            rowHead: th.rowHead,
            valHead: th.valHead,
            cols: [
              { label: th.items[0], val: c0 },
              { label: th.items[1], val: c1 },
              { label: th.items[2], val: '★' },
              { label: th.items[3], val: '□' }
            ],
            totalVal: total
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(c2),
          answerDisplay: c2 + '명 (' + th.items[3] + ' ' + c3 + '명)',
          hints: [
            '먼저 ★과 □의 합을 구해요: ' + total + ' − (' + c0 + ' + ' + c1 + ') = ' + (c2 + c3) + '명!',
            '더해서 ' + (c2 + c3) + '이 되고, 차가 ' + diff + '인 두 수를 찾아보세요.',
            c2 + ' + ' + c3 + ' = ' + (c2 + c3) + '이고 ' + c2 + ' − ' + c3 + ' = ' + diff + '이므로 ★은 ' + c2 + '명이에요!'
          ],
          explanation: ko.w(th.items[2], '과/와') + ' ' + th.items[3] + '의 합은 ' + total + ' − ' + (c0 + c1) + ' = ' + (c2 + c3) + '명이고 차가 ' + diff + '명이므로 ' + ko.w(th.items[2], '은/는') + ' ' + c2 + '명, ' + ko.w(th.items[3], '은/는') + ' ' + c3 + '명입니다.',
          parentTip: '‘합이 ' + (c2 + c3) + '인 두 수 짝꿍’을 몇 개 써 보고 차가 ' + diff + '인 짝을 고르면 초2도 쉽게 풉니다!'
        };
      }
    },
    {
      id: 'u5_lv4_clue_chain',
      lessonIds: ['2-2-u5-l2', '2-2-u5-l4', '2-2-u5-l6'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const a = rng.int(4, 7);
        const d1 = rng.int(2, 4);
        const b = a + d1;
        const d2 = rng.int(1, 3);
        const c = b - d2;
        const d = rng.int(3, 6);
        const total = a + b + c + d;
        return {
          fp: 'u5_chain_' + th.title + '_' + a + '_' + b + '_' + c + '_' + d,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l6',
          sourceTag: '★심화 · 조건 추론',
          prompt: '다음 단서를 모두 읽고, <b>' + ko.w(th.items[3], '을/를') + '</b> 좋아하는 학생은 몇 명인지 구해 보세요.',
          visual: {
            type: 'clue-box',
            title: th.title + ' 조사 단서',
            clues: [
              '조사한 학생은 모두 <b>' + total + '명</b>입니다.',
              '<b>' + ko.w(th.items[0], '은/는') + '</b> <b>' + a + '명</b>입니다.',
              '<b>' + ko.w(th.items[1], '은/는') + '</b> ' + th.items[0] + '보다 <b>' + d1 + '명 더 많습니다</b>.',
              '<b>' + ko.w(th.items[2], '은/는') + '</b> ' + th.items[1] + '보다 <b>' + d2 + '명 더 적습니다</b>.'
            ]
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(d),
          answerDisplay: d + '명',
          hints: [
            th.items[0] + ' = ' + a + '명 → ' + th.items[1] + ' = ' + a + ' + ' + d1 + ' = ' + b + '명이에요.',
            th.items[2] + ' = ' + b + ' − ' + d2 + ' = ' + c + '명이에요.',
            th.items[3] + ' = ' + total + ' − (' + a + ' + ' + b + ' + ' + c + ') = ' + d + '명이에요!'
          ],
          explanation: th.items[0] + ' ' + a + '명, ' + th.items[1] + ' ' + b + '명, ' + th.items[2] + ' ' + c + '명의 합이 ' + (a + b + c) + '명이므로 ' + ko.w(th.items[3], '은/는') + ' ' + total + ' − ' + (a + b + c) + ' = ' + d + '명입니다.',
          parentTip: '단서 옆에 항목별 숫자를 하나씩 적어가며 빈 표를 완성하는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u5_lv4_same_two_restore',
      lessonIds: ['2-2-u5-l1', '2-2-u5-l5', '2-2-u5-l6'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const a = rng.int(4, 8);
        const b = rng.int(3, 7);
        const same = rng.int(3, 7);
        const total = a + b + same * 2;
        return {
          fp: 'u5_same2_' + th.title + '_' + a + '_' + b + '_' + same,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l6',
          sourceTag: '★심화 · 같은 수 추론',
          prompt: '조사한 학생은 모두 <b>' + total + '명</b>이고, <b>' + ko.w(th.items[2], '과/와') + '</b> <b>' + ko.w(th.items[3], '을/를') + '</b> 좋아하는 학생 수는 <b>서로 같습니다</b>. ' + ko.w(th.items[2], '을/를') + ' 좋아하는 학생은 몇 명인가요?',
          visual: {
            type: 'data-table',
            title: th.title,
            rowHead: th.rowHead,
            valHead: th.valHead,
            cols: [
              { label: th.items[0], val: a },
              { label: th.items[1], val: b },
              { label: th.items[2], val: '★' },
              { label: th.items[3], val: '★' }
            ],
            totalVal: total
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(same),
          answerDisplay: same + '명',
          hints: [
            '먼저 ★ 두 개의 합을 구해요: ' + total + ' − (' + a + ' + ' + b + ') = ' + (same * 2) + '명!',
            '같은 수 두 개를 더해 ' + (same * 2) + '이 되는 수를 찾아요 (★ + ★ = ' + (same * 2) + ').',
            same + ' + ' + same + ' = ' + (same * 2) + '이므로 ★ = ' + same + '명이에요!'
          ],
          explanation: '★ + ★ = ' + total + ' − ' + (a + b) + ' = ' + (same * 2) + '이므로 ★ = ' + same + '명입니다.',
          parentTip: '나눗셈 대신 ‘같은 수 두 번 더하기(2단 곱셈구구)’로 풀도록 안내해 주세요.'
        };
      }
    },
    {
      id: 'u5_lv4_double_vote_check',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l4', '2-2-u5-l6'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 7);
        const sumG = sumArr(counts);
        const realClass = sumG - rng.pick([2, 3]);
        const extra = sumG - realClass;
        return {
          fp: 'u5_err_' + th.title + '_' + sumG + '_' + extra,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          sourceTag: '★심화 · 중복 조사 찾기',
          prompt: '우리 반 학생은 모두 <b>' + realClass + '명</b>이며 한 사람당 <b>1번씩만</b> 손을 들어 조사하기로 했습니다. 그런데 그래프를 모두 세어 보니 합계가 맞지 않습니다. 잘못해서 <b>2번 손을 든 학생</b>은 모두 몇 명인가요?',
          visual: {
            type: 'dot-graph',
            title: th.title,
            unit: '명',
            maxY: 8,
            categories: th.items.map(function (lb, i) { return { label: lb, count: counts[i] }; })
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(extra),
          answerDisplay: extra + '명',
          hints: [
            '그래프에 그려진 ○의 전체 개수를 먼저 모두 더해 보세요!',
            '그래프의 ○는 모두 ' + counts.join(' + ') + ' = ' + sumG + '개예요.',
            '우리 반은 ' + realClass + '명이므로 ' + sumG + ' − ' + realClass + ' = ' + extra + '명이 2번 손을 들었어요!'
          ],
          explanation: '그래프의 ○ 합계는 ' + sumG + '개이고 실제 학생 수는 ' + realClass + '명이므로 ' + sumG + ' − ' + realClass + ' = ' + extra + '명이 중복해서 조사되었습니다.',
          parentTip: '조사할 때 ‘빠뜨리거나 중복해서 세면 합계가 맞지 않는다’는 교과서 핵심 원리를 짚는 좋은 문제입니다.'
        };
      }
    },
    {
      id: 'u5_lv4_move_vote_tie',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l6'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const low = rng.int(2, 4);
        const move = rng.pick([1, 2]);
        const high = low + move * 2;
        const c2 = low + 1;
        const c3 = low + 3;
        const counts = [high, low, c2, c3];
        return {
          fp: 'u5_tie_' + th.title + '_' + high + '_' + low,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l6',
          sourceTag: '★심화 · 같아지게 옮기기',
          prompt: '그래프에서 <b>' + ko.w(th.items[0], '을/를') + '</b> 고른 학생 중 몇 명이 <b>' + ko.w(th.items[1], '으로/로') + '</b> 마음을 바꾸면, ' + ko.w(th.items[0], '과/와') + ' ' + th.items[1] + '의 학생 수가 <b>똑같아질까요</b>?',
          visual: {
            type: 'dot-graph',
            title: th.title,
            unit: '명',
            maxY: 9,
            categories: th.items.map(function (lb, i) { return { label: lb, count: counts[i] }; })
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(move),
          answerDisplay: move + '명',
          hints: [
            ko.w(th.items[0], '은/는') + ' ' + high + '명, ' + ko.w(th.items[1], '은/는') + ' ' + low + '명으로 ' + (high - low) + '명 차이예요.',
            '1명이 옮기면 앞은 1 줄고 뒤는 1 늘어나므로 차이가 2씩 줄어들어요!',
            move + '명이 옮기면 둘 다 ' + (low + move) + '명으로 똑같아져요!'
          ],
          explanation: th.items[0] + '(' + high + '명)에서 ' + move + '명이 ' + th.items[1] + '(' + low + '명)으로 옮기면 둘 다 ' + (low + move) + '명으로 같아집니다.',
          parentTip: '‘차이의 절반을 옮긴다’는 원리를 그래프의 ○를 하나씩 옮겨 보는 시뮬레이션으로 보여 주세요!'
        };
      }
    },
    {
      id: 'u5_lv4_merge_two_classes',
      lessonIds: ['2-2-u5-l5', '2-2-u5-l6'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const th = THEMES[0];
        const cA = [rng.int(3, 6), rng.int(2, 5), rng.int(4, 7), rng.int(2, 4)];
        const cB = [rng.int(2, 5), rng.int(4, 7), rng.int(2, 4), rng.int(3, 6)];
        const merged = [0, 1, 2, 3].map(function (i) { return cA[i] + cB[i]; });
        let maxVal = Math.max.apply(null, merged);
        const maxIdx = merged.indexOf(maxVal);
        if (merged.filter(function (v) { return v === maxVal; }).length > 1) {
          cA[maxIdx] += 1;
          merged[maxIdx] += 1;
          maxVal = merged[maxIdx];
        }
        const ans = th.items[maxIdx];
        return {
          fp: 'u5_m2c_' + cA.join('') + '_' + cB.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l5',
          sourceTag: '★심화 · 두 반 합치기',
          prompt: '1반과 2반의 조사 결과를 합쳤을 때 <b>가장 많은</b> 학생이 좋아하는 과일은 무엇인가요?',
          visual: {
            type: 'info-table',
            headers: ['반'].concat(th.items),
            rows: [
              ['1반'].concat(cA.map(function (x) { return x + '명'; })),
              ['2반'].concat(cB.map(function (x) { return x + '명'; }))
            ]
          },
          inputType: 'choice',
          choices: rng.shuffle(th.items.slice()),
          answer: ans,
          answerDisplay: ans + ' (' + maxVal + '명)',
          hints: [
            '과일마다 1반과 2반 학생 수를 각각 더해 보세요!',
            th.items.map(function (lb, i) { return lb + ' ' + merged[i] + '명'; }).join(', '),
            '가장 많은 과일은 ' + ans + '(' + maxVal + '명)이에요!'
          ],
          explanation: '두 반을 합치면 ' + th.items.map(function (lb, i) { return lb + ' ' + merged[i] + '명'; }).join(', ') + '이므로 가장 많은 과일은 ' + ans + '입니다.',
          parentTip: '1반 1등과 전체 합계 1등이 다를 수 있으므로 4개 항목을 모두 합해 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u5_lv4_absent_min_to_win',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l6'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 7);
        const sorted = [0, 1, 2, 3].sort(function (a, b) { return counts[b] - counts[a]; });
        const top1 = sorted[0], last = sorted[3];
        const need = counts[top1] - counts[last] + 1;
        return {
          fp: 'u5_win_' + th.title + '_' + counts.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l6',
          sourceTag: '★심화 · 역전 최소 인원',
          prompt: '그래프에서 가장 적은 <b>' + ko.w(th.items[last], '이/가') + '</b> <b>가장 많은 항목</b>이 되려면, 아직 조사하지 않은 학생 중 <b>적어도 몇 명</b>이 ' + ko.w(th.items[last], '을/를') + ' 골라야 할까요?',
          visual: {
            type: 'dot-graph',
            title: th.title,
            unit: '명',
            maxY: 8,
            categories: th.items.map(function (lb, i) { return { label: lb, count: counts[i] }; })
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(need),
          answerDisplay: need + '명',
          hints: [
            '현재 가장 많은 항목은 ' + th.items[top1] + '(' + counts[top1] + '명), ' + ko.w(th.items[last], '은/는') + ' ' + counts[last] + '명이에요.',
            '똑같아지려면 ' + (counts[top1] - counts[last]) + '명이 필요하고, 더 많아지려면 1명이 더 필요해요!',
            (counts[top1] - counts[last]) + ' + 1 = ' + need + '명이에요!'
          ],
          explanation: th.items[top1] + '(' + counts[top1] + '명)보다 많아지려면 ' + (counts[top1] + 1) + '명이 되어야 하므로 ' + (counts[top1] + 1) + ' − ' + counts[last] + ' = ' + need + '명이 더 필요합니다.',
          parentTip: '‘같아지는 수’가 아니라 ‘더 많아지는 최소 수(+1)’를 묻는 핵심 사고력 문항입니다.'
        };
      }
    },
    {
      id: 'u5_lv4_cube_bundle_total',
      lessonIds: ['2-2-u5-l1', '2-2-u5-l6'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const a = rng.int(7, 11);
        const b = rng.int(8, 12);
        const c = rng.int(6, 10);
        const total = a + b + c;
        const perBox = 5;
        const rem = total % perBox;
        const addNeed = rem === 0 ? 5 : (perBox - rem);
        return {
          fp: 'u5_cube_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l1',
          sourceTag: '익힘 71쪽 심화',
          prompt: '모둠이 가지고 있는 연결 모형을 색깔별로 정리한 표입니다. 연결 모형을 모두 합친 뒤 <b>5개씩</b> 딱 떨어지게 묶으려면 연결 모형이 <b>적어도 몇 개 더</b> 필요할까요?',
          visual: {
            type: 'data-table',
            title: '색깔별 연결 모형 수',
            rowHead: '색깔',
            valHead: '개수(개)',
            cols: [
              { label: '주황색', val: a },
              { label: '파란색', val: b },
              { label: '노란색', val: c }
            ],
            totalVal: '□'
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(addNeed),
          answerDisplay: addNeed + '개 (합계 ' + total + '개 → ' + (total + addNeed) + '개)',
          hints: [
            '먼저 연결 모형 전체 합계를 구해요: ' + a + ' + ' + b + ' + ' + c + ' = ' + total + '개!',
            '5개씩 묶으면 5, 10, 15, 20, 25, 30, 35…처럼 일의 자리가 5나 0이 되어야 해요.',
            total + '보다 큰 가장 가까운 5단 수는 ' + (total + addNeed) + '이므로 ' + addNeed + '개 더 필요해요!'
          ],
          explanation: '전체 합계는 ' + total + '개이고, 5씩 뛰어 센 다음 수는 ' + (total + addNeed) + '이므로 적어도 ' + addNeed + '개가 더 필요합니다.',
          parentTip: '익힘 71쪽 5번(연결 모형 표)을 5단 뛰어 세기와 연결한 심화 문항입니다.'
        };
      }
    },

    /* ======================== 신규 교과서 원형 · 5종 입력 (7종) ======================== */
    {
      id: 'u5_lv1_raw_to_table_slot',
      lessonIds: ['2-2-u5-l1', '2-2-u5-l5', '2-2-u5-l6'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const cats = th.items.slice(0, 3);
        const counts = [rng.int(2, 5), rng.int(2, 5), rng.int(2, 5)];
        const total = sumArr(counts);
        const raw = [];
        cats.forEach(function (name, i) {
          for (let k = 0; k < counts[i]; k++) raw.push(name);
        });
        return {
          fp: 'u5_r2ts_' + th.title + '_' + counts.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l1',
          sourceTag: '교과서 원형 · 표 채우기',
          prompt: '조사 카드를 빠짐없이 세어 <b>표의 빈칸(각 항목과 합계)</b>을 채우세요.',
          visual: { type: 'survey-cards', title: th.title + ' 조사 카드', items: rng.shuffle(raw) },
          inputType: 'multi-slot',
          slots: [
            { id: 'c0', label: cats[0], maxLen: 2 },
            { id: 'c1', label: cats[1], maxLen: 2 },
            { id: 'c2', label: cats[2], maxLen: 2 },
            { id: 'tot', label: '합계', maxLen: 2 }
          ],
          answer: [String(counts[0]), String(counts[1]), String(counts[2]), String(total)],
          answerDisplay: cats.map(function (c, i) { return c + ' ' + counts[i]; }).join(', ') + ', 합계 ' + total,
          hints: [
            '카드에 빗금을 그어 가며 각 항목의 개수를 차례대로 세어 보세요.',
            '세 항목의 수를 모두 더한 합계가 전체 카드 수와 같은지 검산하세요!'
          ],
          explanation: cats.map(function (c, i) { return c + ' ' + counts[i] + '명'; }).join(', ') + '이고 합계는 ' + total + '명입니다.',
          parentTip: '원자료를 세어 항목별 수와 합계를 한꺼번에 표로 정리하는 기본 연습입니다.'
        };
      }
    },
    {
      id: 'u5_lv1_survey_methods',
      lessonIds: ['2-2-u5-l2'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const scenarios = [
          {
            topic: '좋아하는 과일',
            ans: '한 사람씩 돌아가며 말하게 하고 표시하기',
            wrongs: ['좋아하는 과일을 모두 소리쳐 말하게 하기', '한 사람당 2번씩 손 들게 하기', '친한 친구 3명에게만 물어보기']
          },
          {
            topic: '가고 싶은 체험 장소',
            ans: '칠판의 장소 아래에 자기 이름표 1장씩 붙이기',
            wrongs: ['가고 싶은 곳이 없으면 아무 곳에나 붙이기', '이름표를 3장씩 붙이게 하기', '앞줄에 앉은 친구들만 조사하기']
          }
        ];
        const sc = rng.pick(scenarios);
        return {
          fp: 'u5_smeth_' + sc.topic,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l2',
          sourceTag: '교과서 원형 · 조사 방법',
          prompt: '우리 반 친구들이 <b>' + ko.w(sc.topic, '을/를') + '</b> 조사하려고 합니다. <b>올바른 조사 방법</b>을 고르세요.',
          visual: {
            type: 'clue-box',
            title: '좋은 조사 방법의 조건',
            clues: ['한 사람도 빠뜨리지 않고 조사해요.', '한 사람이 한 번만 고르도록 해요.']
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '빠지는 친구가 있거나, 한 사람이 여러 번 고르면 결과가 정확하지 않아요.',
            '가장 알맞은 방법은 ‘' + sc.ans + '’예요.'
          ],
          explanation: '빠짐과 중복 없이 조사할 수 있는 올바른 방법은 ‘' + sc.ans + '’입니다.',
          parentTip: '조사할 때는 모든 친구가 한 번씩만 참여하도록 방법을 정해야 함을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u5_lv2_graph_two_orientations',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l4'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const askSame = rng.bool();
        const ans = askSame
          ? '각 항목의 학생 수와 전체 합계는 같다'
          : '그래프를 놓은 방향(가로·세로)과 표시 기호 모양이 다르다';
        const wrongs = askSame
          ? ['표시 기호의 모양이 반드시 같아야 한다', '가장 많은 항목의 이름이 바뀐다', '전체 합계가 서로 달라진다']
          : ['항목별 학생 수가 달라진다', '가장 적은 항목이 바뀐다', '전체 학생 수가 2배가 된다'];
        return {
          fp: 'u5_gorient_' + (askSame ? 'S' : 'D'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l3',
          sourceTag: '교과서 원형 · 그래프 비교',
          prompt: '같은 조사 표를 보고 가 그래프는 <b>세로 방향(○)</b>, 나 그래프는 <b>가로 방향(×)</b>으로 그렸습니다. 두 그래프에서 <b>' + (askSame ? '같은 점' : '다른 점') + '</b>으로 바른 것은 어느 것인가요?',
          visual: {
            type: 'clue-box',
            title: '두 그래프 비교',
            clues: ['<b>가 그래프</b>: 아래에서 위로 ○를 쌓아 나타냄', '<b>나 그래프</b>: 왼쪽에서 오른쪽으로 ×를 그려 나타냄']
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, wrongs),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '같은 표에서 옮겨 그렸으므로 자료의 수는 변하지 않아요!',
            askSame ? '항목별 학생 수와 전체 합계는 똑같아요.' : '그리는 방향(세로·가로)과 표시 기호(○·×)가 달라요.'
          ],
          explanation: askSame
            ? '같은 표를 다른 방향과 기호로 나타내도 각 항목의 학생 수와 합계는 같습니다.'
            : '같은 표를 다른 방향과 기호로 나타내면 방향과 표시 기호 모양이 다릅니다.',
          parentTip: '표시 기호(○, ×, /)나 가로·세로 방향이 바뀌어도 자료의 개수와 순위는 변하지 않음을 알려 주세요.'
        };
      }
    },
    {
      id: 'u5_lv2_graph_over_all_chip',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l6'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const labels = ['가', '나', '다', '라'];
        const th = rng.pick(THEMES);
        const threshold = rng.pick([4, 5]);
        const hitCount = rng.pick([2, 3]);
        const hiPool = [threshold + 1, threshold + 2, threshold + 3];
        const loPool = [threshold, threshold - 1, threshold - 2];
        const picked = rng.shuffle(
          rng.shuffle(hiPool).slice(0, hitCount).map(function (v) { return { val: v, isOk: true }; })
            .concat(rng.shuffle(loPool).slice(0, 4 - hitCount).map(function (v) { return { val: v, isOk: false }; }))
        );
        const hits = [];
        const cats = picked.map(function (it, i) {
          if (it.isOk) hits.push(labels[i]);
          return { label: labels[i] + '(' + th.items[i] + ')', count: it.val };
        });
        const ans = hits.join(' ');
        return {
          fp: 'u5_gochip_' + th.title + '_' + threshold + '_' + picked.map(function (x) { return x.val; }).join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          sourceTag: '익힘 원형 · 모두 고르기',
          prompt: '그래프를 보고 <b>' + threshold + '명보다 많은</b> 학생이 고른 항목을 <b>모두</b> 찾아 기호를 눌러 나타내세요.',
          visual: {
            type: 'dot-graph',
            title: th.title,
            unit: '명',
            maxY: 9,
            categories: cats
          },
          inputType: 'chip-pad',
          chips: labels.slice(),
          chipSeparator: ' ',
          answer: ans,
          acceptAnswers: makePermAccepts(hits, ' '),
          answerDisplay: hits.join(', '),
          hints: [
            threshold + '명보다 많으려면 ○가 ' + (threshold + 1) + '개 이상이어야 해요!',
            threshold + '명보다 많은 항목은 모두 ' + hits.length + '개예요.'
          ],
          explanation: threshold + '명보다 많은 항목은 ' + hits.join(', ') + '입니다.',
          parentTip: '기준 수(' + threshold + '명)와 똑같은 항목은 포함되지 않도록 경계값을 확인시켜 주세요.'
        };
      }
    },
    {
      id: 'u5_lv2_same_count_all_chip',
      lessonIds: ['2-2-u5-l5', '2-2-u5-l6'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const labels = ['가', '나', '다', '라', '마'];
        const items = ['인형', '로봇', '모자', '신발', '그림책'];
        const sameVal = rng.int(3, 5);
        const hitCount = rng.pick([2, 3]);
        const otherVals = rng.shuffle([1, 2, 6, 7, 8]).slice(0, 5 - hitCount);
        const valsData = rng.shuffle(
          Array.from({ length: hitCount }, function () { return { val: sameVal, isOk: true }; })
            .concat(otherVals.map(function (v) { return { val: v, isOk: false }; }))
        );
        const hits = [];
        const cols = valsData.map(function (it, i) {
          if (it.isOk) hits.push(labels[i]);
          return { label: labels[i], val: it.val };
        });
        const listTxt = items.map(function (nm, i) { return '<b>' + labels[i] + '</b> ' + nm; }).join(' · ');
        const total = sumArr(valsData.map(function (x) { return x.val; }));
        const ans = hits.join(' ');
        return {
          fp: 'u5_scchip_' + sameVal + '_' + hitCount + '_' + cols.map(function (c) { return c.val; }).join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l5',
          sourceTag: '익힘 81쪽 · 모두 고르기',
          prompt: '학생 수가 <b>서로 같은 항목</b>을 <b>모두</b> 찾아 기호를 눌러 나타내세요.<br>' + listTxt,
          visual: {
            type: 'data-table',
            title: '받고 싶은 선물별 학생 수',
            rowHead: '기호',
            valHead: '학생 수',
            cols: cols,
            totalVal: total
          },
          inputType: 'chip-pad',
          chips: labels.slice(),
          chipSeparator: ' ',
          answer: ans,
          acceptAnswers: makePermAccepts(hits, ' '),
          answerDisplay: hits.join(', ') + ' (각 ' + sameVal + '명)',
          hints: [
            '표에서 똑같은 숫자가 적힌 칸을 찾아보세요!',
            sameVal + '명으로 같은 항목이 모두 ' + hits.length + '개 있어요.'
          ],
          explanation: hits.join(', ') + ko.j(hits[hits.length - 1], '이/가') + ' 모두 ' + sameVal + '명으로 같습니다.',
          parentTip: '같은 수의 항목을 모두 찾아 기호 칩으로 선택하는 익힘 81쪽 원형 문제입니다.'
        };
      }
    },
    {
      id: 'u5_lv2_table_2blanks_slot',
      lessonIds: ['2-2-u5-l5', '2-2-u5-l6'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const mode = rng.int(0, 1);
        if (mode === 0) {
          const counts = makeDistinctCounts(rng, 2, 7);
          const diff = rng.pick([1, 2]);
          counts[2] = counts[0] + diff;
          const total = sumArr(counts);
          return {
            fp: 'u5_t2b0_' + th.title + '_' + counts.join('_'),
            lessonId: (ctx && ctx.lessonId) || '2-2-u5-l5',
            sourceTag: '교과서 원형 · 두 빈칸 표',
            prompt: '단서를 보고 표의 <b>㉠</b>과 <b>㉡(합계)</b>에 알맞은 수를 차례로 써넣으세요.<br>단서: <b>' + ko.w(th.items[2], '은/는') + '</b> ' + th.items[0] + '보다 <b>' + diff + '명 더 많습니다</b>.',
            visual: {
              type: 'data-table',
              title: th.title,
              rowHead: th.rowHead,
              valHead: th.valHead,
              cols: [
                { label: th.items[0], val: counts[0] },
                { label: th.items[1], val: counts[1] },
                { label: th.items[2], val: '㉠' },
                { label: th.items[3], val: counts[3] }
              ],
              totalVal: '㉡'
            },
            inputType: 'multi-slot',
            slots: [
              { id: 'a', label: '㉠(명)', maxLen: 2 },
              { id: 'b', label: '㉡(명)', maxLen: 2 }
            ],
            answer: [String(counts[2]), String(total)],
            answerDisplay: '㉠=' + counts[2] + ', ㉡=' + total,
            hints: [
              '먼저 단서로 ㉠을 구해요: ' + counts[0] + ' + ' + diff + ' = ' + counts[2] + '명',
              '네 항목을 모두 더해 합계 ㉡을 구하세요.'
            ],
            explanation: '㉠ = ' + counts[0] + ' + ' + diff + ' = ' + counts[2] + '명, ㉡ = ' + counts.join(' + ') + ' = ' + total + '명입니다.',
            parentTip: '조건으로 한 항목을 먼저 구한 뒤 합계까지 채우는 2칸 입력 문제입니다.'
          };
        }
        const counts = makeDistinctCounts(rng, 2, 7);
        const diff = rng.pick([1, 2]);
        counts[1] = counts[0] + diff;
        const total = sumArr(counts);
        return {
          fp: 'u5_t2b1_' + th.title + '_' + counts.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l5',
          sourceTag: '교과서 원형 · 두 빈칸 표',
          prompt: '단서를 보고 표의 <b>㉠</b>과 <b>㉡</b>에 알맞은 수를 차례로 써넣으세요.<br>단서: <b>' + ko.w(th.items[1], '은/는') + '</b> ' + th.items[0] + '보다 <b>' + diff + '명 더 많습니다</b>.',
          visual: {
            type: 'data-table',
            title: th.title,
            rowHead: th.rowHead,
            valHead: th.valHead,
            cols: [
              { label: th.items[0], val: counts[0] },
              { label: th.items[1], val: '㉠' },
              { label: th.items[2], val: counts[2] },
              { label: th.items[3], val: '㉡' }
            ],
            totalVal: total
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠(명)', maxLen: 2 },
            { id: 'b', label: '㉡(명)', maxLen: 2 }
          ],
          answer: [String(counts[1]), String(counts[3])],
          answerDisplay: '㉠=' + counts[1] + ', ㉡=' + counts[3],
          hints: [
            '단서로 ㉠ = ' + counts[0] + ' + ' + diff + ' = ' + counts[1] + '명을 먼저 구해요.',
            '합계 ' + total + '에서 나머지 세 항목의 합(' + (counts[0] + counts[1] + counts[2]) + ')을 빼면 ㉡이에요!'
          ],
          explanation: '㉠ = ' + counts[1] + '명이고, ㉡ = ' + total + ' − ' + (counts[0] + counts[1] + counts[2]) + ' = ' + counts[3] + '명입니다.',
          parentTip: '빈칸 2개를 단서 → 합계 역산 순서로 해결하는 연습입니다.'
        };
      }
    },
    {
      id: 'u5_lv2_weather_calendar_slot',
      lessonIds: ['2-2-u5-l6'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const weathers = ['맑음', '흐림', '비', '눈'];
        const sunny = rng.int(13, 17);
        const cloudy = rng.int(5, 8);
        const rain = rng.int(3, 5);
        const snow = 31 - sunny - cloudy - rain;
        const vals = [sunny, cloudy, rain, snow];
        const hideIdx = rng.pick([1, 2, 3]);
        const hiddenVal = vals[hideIdx];
        const diff = sunny - hiddenVal;
        return {
          fp: 'u5_wcal_' + vals.join('_') + '_' + hideIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l6',
          sourceTag: '익힘 원형 · 날씨 표',
          prompt: '12월 날씨별 날수를 조사한 표입니다. <b>㉠</b>에 알맞은 수와 <b>‘맑음’ 날수와 ‘' + weathers[hideIdx] + '’ 날수의 차</b>를 차례로 써넣으세요.',
          visual: {
            type: 'data-table',
            title: '12월 날씨별 날수(일)',
            rowHead: '날씨',
            valHead: '날수(일)',
            cols: weathers.map(function (w, i) { return { label: w, val: i === hideIdx ? '㉠' : vals[i] }; }),
            totalVal: 31
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠(일)', maxLen: 2 },
            { id: 'b', label: '차(일)', maxLen: 2 }
          ],
          answer: [String(hiddenVal), String(diff)],
          answerDisplay: '㉠=' + hiddenVal + '일, 차=' + diff + '일',
          hints: [
            '12월은 31일까지 있으므로 합계 31에서 나머지 세 날씨 날수의 합(' + (31 - hiddenVal) + ')을 빼면 ㉠이에요.',
            '맑음(' + sunny + '일) − ' + weathers[hideIdx] + '(' + hiddenVal + '일) = ' + diff + '일이에요!'
          ],
          explanation: '㉠ = 31 − ' + (31 - hiddenVal) + ' = ' + hiddenVal + '일이고, 맑음과의 차는 ' + sunny + ' − ' + hiddenVal + ' = ' + diff + '일입니다.',
          parentTip: '4단원(12월 = 31일)과 5단원(표 빈칸 구하기)을 연결한 생활 융합 문제입니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-2-u5', templates);
})(window);
