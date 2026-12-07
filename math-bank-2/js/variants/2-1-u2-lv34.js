/* =========================================================
   js/variants/2-1-u2-lv34.js · 2학년 1학기 2단원 [여러 가지 도형] 변형·오개념 Lv.3~4 (5종)
   - 선행 금지: 직각, 정사각형, 직사각형, 오각형, 육각형 용어 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('2-1-u2', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u21_2_v3_geoboard_split_result',
      lessonIds: ['2-1-u2-l3', '2-1-u2-l4'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const scenarios = [
          {
            poly: [[1, 1], [4, 1], [4, 3], [1, 3]],
            line: { from: [1, 1], to: [4, 3] },
            ans: '삼각형 2개',
            wrongs: ['사각형 2개', '삼각형 1개, 사각형 1개', '삼각형 3개']
          },
          {
            poly: [[1, 1], [4, 1], [4, 3], [1, 3]],
            line: { from: [2, 1], to: [4, 3] },
            ans: '삼각형 1개, 사각형 1개',
            wrongs: ['삼각형 2개', '사각형 2개', '원 1개, 삼각형 1개']
          },
          {
            poly: [[1, 1], [4, 1], [4, 3], [1, 3]],
            line: { from: [2, 1], to: [2, 3] },
            ans: '사각형 2개',
            wrongs: ['삼각형 2개', '삼각형 1개, 사각형 1개', '사각형 3개']
          }
        ];
        const sc = rng.pick(scenarios);
        const choices = H.buildConceptChoices(rng, sc.ans, sc.wrongs);
        return {
          fp: 'u21_2_v3_gsr_' + sc.line.from.join('') + '_' + sc.line.to.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l4',
          prompt: '점판 위의 사각형에 빨간 점선을 따라 선을 한 번 그어 나누면 어떤 도형 2개가 생기나요?',
          speechText: '사각형을 빨간 점선을 따라 나누면 어떤 도형 2개가 생기나요?',
          visual: {
            type: 'geoboard-dots',
            cols: 5,
            rows: 5,
            polygons: [{ points: sc.poly, stroke: '#3B82F6' }],
            lines: [{ from: sc.line.from, to: sc.line.to, dashed: true, color: '#EF4444' }]
          },
          inputType: 'choice',
          choices: choices,
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '빨간 점선의 왼쪽 조각과 오른쪽 조각의 변의 수를 각각 세어 보세요.',
            '변이 3개면 삼각형, 변이 4개면 사각형이에요.',
            '나뉘어진 도형은 ' + sc.ans + '예요.'
          ],
          explanation: '각 조각의 변의 수를 세어 보면 ' + sc.ans + '가 됩니다.',
          parentTip: '선의 끝점이 꼭짓점에 닿는지 변의 중간에 닿는지에 따라 나뉘는 도형이 달라짐을 관찰해 보세요.'
        };
      }
    },
    {
      id: 'u21_2_v3_compare_cubes_pair',
      lessonIds: ['2-1-u2-l5', '2-1-u2-l6'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const scenarios = [
          { g1: [[2, 1], [1, 1]], n1: 5, g2: [[2, 2], [1, 1]], n2: 6 },
          { g1: [[3, 1], [1, 1]], n1: 6, g2: [[2, 1], [1, 1]], n2: 5 },
          { g1: [[2, 2], [2, 1]], n1: 7, g2: [[2, 1], [1, 2]], n2: 6 }
        ];
        const sc = rng.pick(scenarios);
        const diff = Math.abs(sc.n1 - sc.n2);
        const more = sc.n1 > sc.n2 ? '가' : '나';
        const ans = more + '가 ' + diff + '개 더 많다';
        const other = more === '가' ? '나' : '가';
        const choices = H.buildConceptChoices(rng, ans, [other + '가 ' + diff + '개 더 많다', more + '가 ' + (diff + 1) + '개 더 많다', '개수가 같다']);
        return {
          fp: 'u21_2_v3_ccp_' + sc.n1 + '_' + sc.n2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l6',
          prompt: '가와 나 쌓기나무 모양에 쓰인 쌓기나무 개수를 바르게 비교한 것은 어느 것인가요?',
          speechText: '가와 나 쌓기나무 모양에 쓰인 개수를 바르게 비교한 것은 어느 것인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: 'vs',
            items: [
              { label: '가', visual: { type: 'cube-stack-pos', grid: sc.g1 } },
              { label: '나', visual: { type: 'cube-stack-pos', grid: sc.g2 } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '숨은 1층 블록까지 포함해 가와 나의 개수를 각각 세어 보세요.',
            '가는 ' + sc.n1 + '개, 나는 ' + sc.n2 + '개예요.',
            ans + '가 바른 비교예요.'
          ],
          explanation: '가는 ' + sc.n1 + '개, 나는 ' + sc.n2 + '개이므로 ' + ans + '.',
          parentTip: '두 쌓기나무 모양의 1층·2층 개수를 각각 적어 비교하면 실수가 줄어듭니다.'
        };
      }
    },
    {
      id: 'u21_2_v3_vertex_sum_extra',
      lessonIds: ['2-1-u2-l1', '2-1-u2-l2', '2-1-u2-l3'],
      level: 3,
      patternType: 'extra-info',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const scenarios = [
          { items: [{ label: '가', kind: 'triangle' }, { label: '나', kind: 'circle' }, { label: '다', kind: 'quad' }], ans: 7, desc: '3 + 0 + 4 = 7' },
          { items: [{ label: '가', kind: 'quad' }, { label: '나', kind: 'quad-tilt' }, { label: '다', kind: 'circle' }], ans: 8, desc: '4 + 4 + 0 = 8' },
          { items: [{ label: '가', kind: 'triangle' }, { label: '나', kind: 'triangle-tilt' }, { label: '다', kind: 'circle' }], ans: 6, desc: '3 + 3 + 0 = 6' }
        ];
        const sc = rng.pick(scenarios);
        const choices = H.buildNumChoices(rng, sc.ans, [sc.ans + 1, sc.ans - 1, sc.ans + 2], { min: 3, max: 12, unit: '개' });
        return {
          fp: 'u21_2_v3_vse_' + sc.ans,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
          prompt: '세 도형 가, 나, 다의 <b>꼭짓점 수</b>를 모두 더하면 몇 개인가요?',
          speechText: '세 도형 가, 나, 다의 꼭짓점 수를 모두 더하면 몇 개인가요?',
          visual: { type: 'shape-gallery', items: sc.items },
          inputType: 'choice',
          choices: choices,
          answer: sc.ans + '개',
          answerDisplay: sc.ans + '개',
          hints: [
            '원은 뾰족한 부분이 없으므로 꼭짓점이 0개예요!',
            '삼각형은 꼭짓점 3개, 사각형은 꼭짓점 4개예요.',
            sc.desc + '개예요.'
          ],
          explanation: '원의 꼭짓점은 0개이므로 세 도형의 꼭짓점 합은 ' + sc.desc + '개입니다.',
          parentTip: '원의 꼭짓점과 변의 수가 0개라는 성질을 자연스럽게 확인하는 문제입니다.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u21_2_v4_hidden_grid_2x2',
      lessonIds: ['2-1-u2-l4'],
      level: 4,
      patternType: 'case-count',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const scenarios = [
          { pattern: 'quad-grid-2x2', shape: '사각형', ans: 9, trap: 5, detail: '1칸짜리 4개 + 2칸짜리(가로2·세로2) 4개 + 4칸짜리 1개 = 9개' },
          { pattern: 'quad-diag', shape: '삼각형', ans: 8, trap: 4, detail: '1조각짜리 4개 + 2조각 합친 큰 삼각형 4개 = 8개' },
          { pattern: 'quad-row-3', shape: '사각형', ans: 6, trap: 4, detail: '1칸짜리 3개 + 2칸짜리 2개 + 3칸짜리 1개 = 6개' }
        ];
        const sc = rng.pick(scenarios);
        const choices = H.buildNumChoices(rng, sc.ans, [sc.trap, sc.ans - 1, sc.ans + 1], { min: 4, max: 12, unit: '개' });
        return {
          fp: 'u21_2_v4_hg_' + sc.pattern,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l4',
          prompt: '그림에서 찾을 수 있는 크고 작은 <b>' + sc.shape + '</b>은 모두 몇 개인가요?',
          speechText: '그림에서 찾을 수 있는 크고 작은 ' + sc.shape + '은 모두 몇 개인가요?',
          visual: { type: 'hidden-shapes', pattern: sc.pattern },
          inputType: 'choice',
          choices: choices,
          answer: sc.ans + '개',
          answerDisplay: sc.ans + '개',
          hints: [
            '작은 조각 1개짜리부터 차례대로 세어 보세요.',
            '조각 2개를 합친 도형도 가로·세로(또는 대각선 양쪽)로 빠짐없이 찾아보세요.',
            sc.detail + '예요.'
          ],
          explanation: sc.detail + '이므로 모두 ' + sc.ans + '개입니다.',
          parentTip: '네 칸 격자에서 2칸짜리 사각형(4개)을 놓쳐 5개로 답하는 실수가 가장 많습니다.'
        };
      }
    },
    {
      id: 'u21_2_v4_cube_add_to_target',
      lessonIds: ['2-1-u2-l5', '2-1-u2-l6'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const scenarios = [
          { grid: [[2, 1], [1, 1]], cur: 5, target: 8 },
          { grid: [[2, 2], [1, 1]], cur: 6, target: 9 },
          { grid: [[2, 1], [2, 1]], cur: 6, target: 8 },
          { grid: [[3, 1], [1, 1]], cur: 6, target: 10 }
        ];
        const sc = rng.pick(scenarios);
        const ans = sc.target - sc.cur;
        const choices = H.buildNumChoices(rng, ans, [ans + 1, Math.max(1, ans - 1), sc.cur], { min: 1, max: 8, unit: '개' });
        return {
          fp: 'u21_2_v4_cat_' + sc.cur + '_' + sc.target,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l6',
          prompt: '그림의 쌓기나무 모양에 쌓기나무를 더 쌓아 모두 <b>' + sc.target + '개</b>가 되게 하려면 몇 개를 더 놓아야 할까요?',
          speechText: '그림의 모양에 쌓기나무를 몇 개 더 놓아야 모두 ' + sc.target + '개가 될까요?',
          visual: { type: 'cube-stack-pos', grid: sc.grid, showDir: true },
          inputType: 'choice',
          choices: choices,
          answer: ans + '개',
          answerDisplay: ans + '개',
          hints: [
            '먼저 그림에 놓인 쌓기나무를 숨은 1층 블록까지 포함해 세어 보세요.',
            '현재 쌓기나무는 모두 ' + sc.cur + '개예요.',
            sc.target + ' − ' + sc.cur + ' = ' + ans + '개를 더 놓아야 해요.'
          ],
          explanation: '현재 쌓기나무는 ' + sc.cur + '개이므로 ' + sc.target + ' − ' + sc.cur + ' = ' + ans + '개를 더 놓아야 합니다.',
          parentTip: '숨은 쌓기나무를 정확히 세는 단계와 목표 개수까지의 차를 구하는 2단계 추론입니다.'
        };
      }
    }
  ]);
})(window);
