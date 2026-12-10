/* =========================================================
   js/variants/2-2-u5-lv12.js · 2학년 2학기 5단원 [표와 그래프] 변형·오개념 Lv.1~2 (8종)
   - 선행 금지: 막대그래프·그림그래프 용어 절대 금지 (표, 그래프, ○만 사용), ÷ 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  const FRUITS = ['사과', '딸기', '포도', '바나나'];
  const SPORTS = ['축구', '줄넘기', '피구', '수영'];

  MathBank.helpers.registerVariants('2-2-u5', [
    /* ==================== Lv.1 기본변형 (4종) ==================== */
    {
      id: 'u22_5_v1_repr_graph_to_total',
      lessonIds: ['2-2-u5-l2', '2-2-u5-l3'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const vals = H.distinctInts(rng, 4, 2, 7);
        const tot = vals[0] + vals[1] + vals[2] + vals[3];
        const choices = H.buildNumChoices(rng, tot, [tot - 1, tot + 1, vals[0] + vals[1]], { min: 8, max: 35, unit: '명' });
        return {
          fp: 'u22_5_v1_gt_' + vals.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l3',
          prompt: '우리 반 친구들이 좋아하는 과일을 조사해 <b>그래프</b>로 나타냈습니다. 조사에 참여한 학생은 <b>모두 몇 명</b>인가요?',
          speechText: '그래프를 보고 조사에 참여한 전체 학생 수를 구하세요.',
          visual: {
            type: 'dot-graph',
            title: '좋아하는 과일',
            unit: '명',
            categories: FRUITS.map(function (f, i) { return { label: f, count: vals[i] }; })
          },
          inputType: 'choice',
          choices: choices,
          answer: tot + '명',
          answerDisplay: tot + '명',
          hints: [
            '각 과일에 그려진 ○의 개수를 세어 보세요.',
            '사과 ' + vals[0] + '명, 딸기 ' + vals[1] + '명, 포도 ' + vals[2] + '명, 바나나 ' + vals[3] + '명이에요.',
            '모두 더하면 ' + vals.join(' + ') + ' = ' + tot + '명이에요.'
          ],
          explanation: vals.join(' + ') + ' = ' + tot + '명입니다.',
          parentTip: '그래프의 각 열마다 ○ 개수를 숫자로 먼저 적어 둔 뒤 모두 더하면 실수를 줄일 수 있습니다.'
        };
      }
    },
    {
      id: 'u22_5_v1_repr_survey_to_count',
      lessonIds: ['2-2-u5-l1'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const counts = [rng.int(2, 4), rng.int(2, 4), rng.int(2, 4)];
        const cats = ['사과', '딸기', '포도'];
        const items = [];
        cats.forEach(function (c, i) {
          for (let k = 0; k < counts[i]; k++) items.push(c);
        });
        const askIdx = rng.int(0, 2);
        const ans = counts[askIdx];
        const choices = H.buildNumChoices(rng, ans, [ans + 1, Math.max(1, ans - 1), items.length], { min: 1, max: 14, unit: '명' });
        return {
          fp: 'u22_5_v1_sc_' + counts.join('_') + '_' + askIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l1',
          prompt: '조사 카드를 보고 <b>' + cats[askIdx] + '</b>을 좋아하는 학생은 몇 명인지 세어 보세요.',
          speechText: '조사 카드에서 ' + cats[askIdx] + '을 좋아하는 학생은 몇 명인가요?',
          visual: { type: 'survey-cards', title: '좋아하는 과일 조사 카드', items: rng.shuffle(items) },
          inputType: 'choice',
          choices: choices,
          answer: ans + '명',
          answerDisplay: ans + '명',
          hints: [
            '조사 카드에서 "' + cats[askIdx] + '"만 하나씩 지워 가며 세어 보세요.',
            '빠뜨리거나 두 번 세지 않도록 주의해요.',
            cats[askIdx] + '은 모두 ' + ans + '명이에요.'
          ],
          explanation: '조사 카드에서 ' + cats[askIdx] + '을 모두 세면 ' + ans + '명입니다.',
          parentTip: '원자료를 셀 때는 센 카드에 연필로 빗금을 그으면 중복과 누락을 막을 수 있습니다.'
        };
      }
    },
    {
      id: 'u22_5_v1_misc_cat_vs_count',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l4'],
      level: 1,
      misconception: true,
      misconceptionCode: 'CAT_VS_COUNT_CONFUSE',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const vals = H.distinctInts(rng, 4, 2, 8);
        const maxV = Math.max.apply(null, vals);
        const maxIdx = vals.indexOf(maxV);
        const maxCat = SPORTS[maxIdx];
        const askCount = rng.bool();
        const ans = askCount ? (maxV + '명') : maxCat;
        const choices = askCount
          ? H.buildConceptChoices(rng, ans, [maxCat, (maxV - 1) + '명', (maxV + 1) + '명'])
          : H.buildConceptChoices(rng, ans, [maxV + '명'].concat(SPORTS.filter(function (s) { return s !== maxCat; }).slice(0, 2)));
        return {
          fp: 'u22_5_v1_cvc_' + vals.join('_') + '_' + (askCount ? 'N' : 'C'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          prompt: askCount
            ? ('그래프에서 가장 많은 학생이 좋아하는 운동의 <b>학생 수</b>는 몇 명인가요? (' + H.withJosa(name, '은/는') + ' "' + maxCat + '"라고 답해 틀렸어요.)')
            : ('그래프에서 가장 많은 학생이 좋아하는 <b>운동</b>은 무엇인가요? (' + H.withJosa(name, '은/는') + ' "' + maxV + '명"이라고 답해 틀렸어요.)'),
          speechText: askCount
            ? '가장 많은 학생이 좋아하는 운동의 학생 수는 몇 명인가요?'
            : '가장 많은 학생이 좋아하는 운동은 무엇인가요?',
          visual: {
            type: 'dot-graph',
            title: '좋아하는 운동',
            unit: '명',
            categories: SPORTS.map(function (s, i) { return { label: s, count: vals[i] }; })
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '질문이 "무엇(운동 이름)"을 묻는지, "몇 명(학생 수)"을 묻는지 끝까지 읽어 보세요!',
            '○가 가장 높이 쌓인 운동은 ' + maxCat + '(' + maxV + '명)이에요.',
            '질문에 알맞은 답은 "' + ans + '"이에요.'
          ],
          explanation: '가장 많은 항목은 ' + maxCat + '이고 학생 수는 ' + maxV + '명이므로 질문에 맞는 답은 ' + ans + '입니다.',
          parentTip: '"가장 많은 항목"과 "가장 많은 항목의 수"를 혼동하는 대표 오개념을 질문 밑줄 긋기로 교정해 주세요.'
        };
      }
    },
    {
      id: 'u22_5_v1_misc_graph_diff_sum',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l4'],
      level: 1,
      misconception: true,
      misconceptionCode: 'GRAPH_DIFF_AS_SUM',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const vals = H.distinctInts(rng, 4, 2, 8);
        const a = vals[0], b = vals[1];
        const diff = Math.abs(a - b);
        const wrongSum = a + b;
        const choices = H.buildNumChoices(rng, diff, [wrongSum, Math.max(a, b), Math.min(a, b)], { min: 1, max: 18, unit: '명' });
        return {
          fp: 'u22_5_v1_gds_' + vals.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          prompt: H.withJosa(name, '이/가') + ' <b>사과</b>와 <b>딸기</b>를 좋아하는 학생 수의 <b>차</b>를 구하면서 두 수를 더해 <b>' + wrongSum + '명</b>이라고 틀렸습니다. 바른 차는 몇 명인가요?',
          speechText: '사과와 딸기를 좋아하는 학생 수의 차는 몇 명인가요?',
          visual: {
            type: 'dot-graph',
            title: '좋아하는 과일',
            unit: '명',
            categories: FRUITS.map(function (f, i) { return { label: f, count: vals[i] }; })
          },
          inputType: 'choice',
          choices: choices,
          answer: diff + '명',
          answerDisplay: diff + '명',
          hints: [
            '"차"를 구할 때는 더하는 것이 아니라 큰 수에서 작은 수를 빼야 해요!',
            '사과는 ' + a + '명, 딸기는 ' + b + '명이에요.',
            Math.max(a, b) + ' − ' + Math.min(a, b) + ' = ' + diff + '명이에요.'
          ],
          explanation: '사과(' + a + '명)와 딸기(' + b + '명)의 차는 ' + Math.max(a, b) + ' − ' + Math.min(a, b) + ' = ' + diff + '명입니다.',
          parentTip: '"차"와 "합"을 혼동하지 않도록 두 열의 ○ 높이 차이를 직접 세어 보게 해 주세요.'
        };
      }
    },

    /* ==================== Lv.2 유형변형 (4종) ==================== */
    {
      id: 'u22_5_v2_misc_table_graph_mismatch',
      lessonIds: ['2-2-u5-l2', '2-2-u5-l3'],
      level: 2,
      misconception: true,
      misconceptionCode: 'TABLE_GRAPH_MISMATCH',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const vals = H.distinctInts(rng, 4, 2, 6);
        const badIdx = rng.int(0, 3);
        const graphVals = vals.slice();
        graphVals[badIdx] = vals[badIdx] < 6 ? vals[badIdx] + 1 : vals[badIdx] - 1;
        const ans = FRUITS[badIdx];
        const choices = H.buildConceptChoices(rng, ans, FRUITS.filter(function (f) { return f !== ans; }));
        return {
          fp: 'u22_5_v2_tgm_' + vals.join('_') + '_' + badIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l3',
          prompt: '왼쪽 표를 보고 오른쪽 그래프로 옮겨 그렸는데 <b>딱 한 항목의 ○ 개수가 잘못 그려졌습니다</b>. 잘못 그려진 과일은 무엇인가요?',
          speechText: '표를 보고 그린 그래프에서 오 개수가 잘못 그려진 과일은 무엇인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            items: [
              {
                label: '조사 표',
                visual: {
                  type: 'data-table',
                  rowHead: '과일',
                  valHead: '학생 수(명)',
                  cols: FRUITS.map(function (f, i) { return { label: f, val: vals[i] }; }),
                  totalVal: vals[0] + vals[1] + vals[2] + vals[3]
                }
              },
              {
                label: '옮겨 그린 그래프',
                visual: {
                  type: 'dot-graph',
                  unit: '명',
                  categories: FRUITS.map(function (f, i) { return { label: f, count: graphVals[i] }; })
                }
              }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '표의 숫자와 그래프의 ○ 개수를 왼쪽 과일부터 하나씩 비교해 보세요.',
            '세 과일은 숫자와 ○ 개수가 정확히 일치해요.',
            ans + '는 표에 ' + vals[badIdx] + '명인데 그래프에 ' + graphVals[badIdx] + '개로 잘못 그려져 있어요!'
          ],
          explanation: ans + '는 표에서 ' + vals[badIdx] + '명이지만 그래프에는 ○가 ' + graphVals[badIdx] + '개 그려져 있어 틀렸습니다.',
          parentTip: '표와 그래프를 1칸씩 대조해 1칸 어긋난 오류를 찾아내는 핵심 검증 연습입니다.'
        };
      }
    },
    {
      id: 'u22_5_v2_misc_table_blank_sub1',
      lessonIds: ['2-2-u5-l1', '2-2-u5-l2'],
      level: 2,
      misconception: true,
      misconceptionCode: 'TABLE_BLANK_SUB_ONE',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a = rng.int(4, 7), b = rng.int(3, 6), c = rng.int(2, 5), d = rng.int(3, 6);
        const tot = a + b + c + d;
        const wrongSub1 = tot - a;
        const choices = H.buildNumChoices(rng, d, [wrongSub1, tot - a - b, d + 1], { min: 1, max: 25, unit: '명' });
        return {
          fp: 'u22_5_v2_tbs_' + a + '_' + b + '_' + c + '_' + d,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l2',
          prompt: H.withJosa(name, '이/가') + ' 합계에서 ' + SPORTS[0] + '만 빼서 <b>' + wrongSub1 + '명</b>이라고 틀렸습니다. 표의 <b>□</b> 안에 알맞은 학생 수는 몇 명인가요?',
          speechText: '합계가 ' + tot + '명인 표에서 빈칸에 알맞은 학생 수는 몇 명인가요?',
          visual: {
            type: 'data-table',
            title: '좋아하는 운동',
            rowHead: '운동',
            valHead: '학생 수(명)',
            cols: [
              { label: SPORTS[0], val: a },
              { label: SPORTS[1], val: b },
              { label: SPORTS[2], val: c },
              { label: SPORTS[3], val: '□' }
            ],
            totalVal: tot
          },
          inputType: 'choice',
          choices: choices,
          answer: d + '명',
          answerDisplay: d + '명',
          hints: [
            '합계에서 나머지 세 항목을 모두 빼야 해요!',
            '먼저 ' + a + ' + ' + b + ' + ' + c + ' = ' + (a + b + c) + '명을 구하세요.',
            tot + ' − ' + (a + b + c) + ' = ' + d + '명이에요.'
          ],
          explanation: tot + ' − (' + a + ' + ' + b + ' + ' + c + ') = ' + d + '명입니다.',
          parentTip: '합계에서 나머지 항목을 모두 합해 한꺼번에 빼는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u22_5_v2_misc_survey_mismatch',
      lessonIds: ['2-2-u5-l1'],
      level: 2,
      misconception: true,
      misconceptionCode: 'SURVEY_COUNT_MISMATCH',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const c1 = rng.int(3, 5), c2 = rng.int(2, 4), c3 = rng.int(2, 4);
        const tot = c1 + c2 + c3;
        const items = [];
        for (let i = 0; i < c1; i++) items.push('축구');
        for (let i = 0; i < c2; i++) items.push('피구');
        for (let i = 0; i < c3; i++) items.push('수영');
        const wrongTot = tot - 1;
        const choices = H.buildConceptChoices(
          rng,
          '피구 (실제 ' + c2 + '명인데 ' + (c2 - 1) + '명으로 빠뜨림)',
          [
            '축구 (실제 ' + c1 + '명)',
            '수영 (실제 ' + c3 + '명)',
            '잘못 센 항목이 없다'
          ]
        );
        return {
          fp: 'u22_5_v2_sm_' + c1 + '_' + c2 + '_' + c3,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l1',
          prompt: H.withJosa(name, '이/가') + ' 조사 카드 ' + tot + '장을 세어 표로 정리했는데 합계가 <b>' + wrongTot + '명</b>으로 맞지 않습니다. 잘못 센 항목을 찾으세요.',
          speechText: '조사 카드와 표를 비교해 잘못 센 항목을 찾으세요.',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '조사 카드 (' + tot + '장)', visual: { type: 'survey-cards', items: rng.shuffle(items) } },
              {
                label: name + '의 표',
                visual: {
                  type: 'data-table',
                  rowHead: '운동',
                  valHead: '학생 수',
                  cols: [{ label: '축구', val: c1 }, { label: '피구', val: c2 - 1 }, { label: '수영', val: c3 }],
                  totalVal: wrongTot
                }
              }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: '피구 (실제 ' + c2 + '명인데 ' + (c2 - 1) + '명으로 빠뜨림)',
          answerDisplay: '피구',
          hints: [
            '조사 카드는 모두 ' + tot + '장인데 표의 합계는 ' + wrongTot + '명이에요.',
            '카드에서 축구, 피구, 수영을 각각 다시 세어 보세요.',
            '피구는 실제로 ' + c2 + '명인데 1명 빠뜨려 ' + (c2 - 1) + '명으로 적었어요!'
          ],
          explanation: '피구가 실제 ' + c2 + '명인데 ' + (c2 - 1) + '명으로 1명 누락되었습니다.',
          parentTip: '원자료 전체 개수와 표의 합계가 다르면 반드시 누락이나 중복이 있음을 알려 주세요.'
        };
      }
    },
    {
      id: 'u22_5_v2_second_most_graph',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l4'],
      level: 2,
      patternType: 'blank-shift',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const vals = H.distinctInts(rng, 4, 2, 8);
        const sorted = vals.slice().sort(function (a, b) { return b - a; });
        const secondIdx = vals.indexOf(sorted[1]);
        const ans = FRUITS[secondIdx];
        const choices = H.buildConceptChoices(rng, ans, FRUITS.filter(function (f) { return f !== ans; }));
        return {
          fp: 'u22_5_v2_smg_' + vals.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          prompt: '그래프에서 <b>두 번째로 많은</b> 학생이 좋아하는 과일은 무엇인가요?',
          speechText: '그래프에서 두 번째로 많은 학생이 좋아하는 과일은 무엇인가요?',
          visual: {
            type: 'dot-graph',
            title: '좋아하는 과일',
            unit: '명',
            categories: FRUITS.map(function (f, i) { return { label: f, count: vals[i] }; })
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '○가 가장 높이 쌓인 과일부터 차례대로 순위를 매겨 보세요.',
            '1등은 ' + FRUITS[vals.indexOf(sorted[0])] + '(' + sorted[0] + '명)이에요.',
            '2등은 ' + ans + '(' + sorted[1] + '명)이에요.'
          ],
          explanation: '많은 순서대로 2번째인 과일은 ' + ans + '(' + sorted[1] + '명)입니다.',
          parentTip: '그래프의 장점인 "한눈에 크기 순위 비교하기"를 활용해 2등 항목을 찾게 해 주세요.'
        };
      }
    }
  ]);
})(window);
