/* =========================================================
   js/variants/2-1-u2-lv34.js · 2학년 1학기 2단원 [여러 가지 도형] 변형·오개념 Lv.3~4 (5종)
   - 선행 금지: 직각, 정사각형, 직사각형, 오각형, 육각형 용어 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('2-1-u2', [
    /* ==================== Lv.3 응용변형 (2종) ==================== */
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
    }
  ]);
})(window);
