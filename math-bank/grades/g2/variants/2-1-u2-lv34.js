/* =========================================================
   grades/g2/variants/2-1-u2-lv34.js · 2학년 1학기 2단원 [여러 가지 도형] 변형·오개념 Lv.3~4 (4종)
   - 7차시 체계(l1~l7: 삼각형→사각형→원→칠교→쌓은 모양→여러 모양 쌓기→해결)
   - 선행 금지: 직각, 정사각형, 직사각형, 평행사변형, 사다리꼴, 마름모, 오각형, 육각형, ×, ÷ 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('2-1-u2', [
    /* ==================== Lv.3 응용변형 (4종) ==================== */
    {
      id: 'u21_2_v3_compare_cubes_pair',
      lessonIds: ['2-1-u2-l6', '2-1-u2-l7'],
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
          needsFormulaLine: false,
          prompt: '가와 나 쌓기나무 모양에 쓰인 쌓기나무 개수를 바르게 비교한 것은 어느 것인가요?',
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
      lessonIds: ['2-1-u2-l3', '2-1-u2-l7'],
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
          needsFormulaLine: false,
          prompt: '세 도형 가, 나, 다의 <b>꼭짓점 수</b>를 모두 더하면 몇 개인가요?',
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
    {
      id: 'u21_2_v3_tangram_compose_piece',
      lessonIds: ['2-1-u2-l4', '2-1-u2-l7'],
      level: 3,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const scenarios = [
          {
            prompt: '칠교판의 작은 삼각형 2조각(③, ⑤)을 합쳐 <b>만들 수 있는 다른 칠교 조각</b>을 모두 고른 것은 어느 것인가요?',
            hl: ['③', '⑤'],
            ans: '④, ⑥, ⑦',
            wrongs: ['①, ②', '①, ⑥', '④, ①']
          },
          {
            prompt: '칠교판의 작은 삼각형 2조각(③, ⑤)과 사각형 1조각(④)을 합쳐 <b>똑같이 만들 수 있는 조각</b>은 어느 것인가요?',
            hl: ['③', '④', '⑤'],
            ans: '① 또는 ②',
            wrongs: ['⑥', '⑦', '④']
          },
          {
            prompt: '칠교판 7조각을 바르게 설명한 사람은 누구인가요?',
            hl: [],
            ans: '크기가 가장 큰 조각은 삼각형이야.',
            wrongs: ['칠교판에는 삼각형, 사각형, 원이 있어.', '칠교 조각 중 사각형은 3개야.', '칠교 조각은 모두 6개야.']
          }
        ];
        const sc = rng.pick(scenarios);
        const choices = H.buildConceptChoices(rng, sc.ans, sc.wrongs);
        return {
          fp: 'u21_2_v3_tgcp_' + sc.ans.slice(0, 6),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l4',
          needsFormulaLine: false,
          prompt: sc.prompt,
          visual: { type: 'tangram-7', highlight: sc.hl },
          inputType: 'choice',
          choices: choices,
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '칠교판은 삼각형 5조각(①, ②, ③, ⑤, ⑥)과 사각형 2조각(④, ⑦)으로 되어 있어요.',
            '작은 삼각형 2조각(③, ⑤)은 ④, ⑥, ⑦ 각각의 크기와 똑같아요!',
            '정답은 “' + sc.ans + '”이에요.'
          ],
          explanation: '칠교판 조각의 크기 관계를 비교하면 알맞은 답은 “' + sc.ans + '”입니다.',
          parentTip: '칠교판에서 작은 삼각형 2조각 = ④ = ⑥ = ⑦, 그리고 작은 삼각형 4조각 크기 = ① = ② 관계를 확인해 보세요.'
        };
      }
    },
    {
      id: 'u21_2_v3_cube_move_one',
      lessonIds: ['2-1-u2-l6', '2-1-u2-l7'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const scenarios = [
          {
            g1: [[1, 1, 1], [0, 0, 1]],
            g2: [[2, 1, 1]],
            ans: '앞쪽 오른쪽 쌓기나무를 맨 왼쪽 위로 옮긴다.',
            wrongs: [
              '맨 왼쪽 쌓기나무를 맨 오른쪽 위로 옮긴다.',
              '맨 오른쪽 뒤 쌓기나무를 앞으로 옮긴다.',
              '가운데 쌓기나무를 맨 왼쪽 위로 옮긴다.'
            ]
          },
          {
            g1: [[1, 0, 0], [1, 1, 1]],
            g2: [[1, 1, 2]],
            ans: '맨 왼쪽 뒤 쌓기나무를 맨 오른쪽 위로 옮긴다.',
            wrongs: [
              '맨 오른쪽 쌓기나무를 맨 왼쪽 위로 옮긴다.',
              '가운데 쌓기나무를 맨 오른쪽 위로 옮긴다.',
              '맨 왼쪽 앞 쌓기나무를 뒤로 옮긴다.'
            ]
          },
          {
            g1: [[2, 1, 1]],
            g2: [[1, 1, 2]],
            ans: '맨 왼쪽 2층 쌓기나무를 맨 오른쪽 위로 옮긴다.',
            wrongs: [
              '맨 오른쪽 쌓기나무를 맨 왼쪽 위로 옮긴다.',
              '가운데 쌓기나무를 맨 오른쪽 앞으로 옮긴다.',
              '맨 왼쪽 2층 쌓기나무를 가운데 위로 옮긴다.'
            ]
          }
        ];
        const sc = rng.pick(scenarios);
        const choices = H.buildConceptChoices(rng, sc.ans, sc.wrongs);
        return {
          fp: 'u21_2_v3_cmo_' + JSON.stringify(sc.g1) + '_' + JSON.stringify(sc.g2),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l6',
          needsFormulaLine: false,
          prompt: '<b>가</b> 모양에서 쌓기나무 <b>1개</b>를 옮겨 <b>나</b>와 똑같은 모양을 만들려고 합니다. 어떻게 옮겨야 할까요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: '→',
            items: [
              { label: '가', visual: { type: 'cube-stack-pos', grid: sc.g1, showDir: true } },
              { label: '나', visual: { type: 'cube-stack-pos', grid: sc.g2, showDir: true } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '가에는 있고 나에는 없는 쌓기나무 1개를 먼저 찾아요!',
            '그다음 나에는 있고 가에는 없는 빈자리를 찾으면 옮길 곳이 보여요.',
            '정답은 “' + sc.ans + '”이에요.'
          ],
          explanation: '가와 나에서 달라진 1칸을 비교하면 “' + sc.ans + '”입니다.',
          parentTip: '‘없어진 1개 → 새로 생긴 1개’ 순서로 찾으면 쌓기나무 옮기기 문제를 쉽게 풀 수 있습니다.'
        };
      }
    }
  ]);
})(window);
