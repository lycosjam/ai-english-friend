/* =========================================================
   js/variants/2-1-u5-lv12.js · 2학년 1학기 5단원 [분류하기] 변형·오개념 Lv.1~2 (8종)
   - 선행 금지: 그래프 용어(막대/그림/○그래프), ×·÷ 기호 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  function makeBoard(rng) {
    const rC = rng.int(2, 4), bC = rng.int(2, 4), gC = rng.int(1, 3);
    const items = [];
    const shapes = ['circle', 'square', 'triangle'];
    const cols = [
      { hex: '#EF4444', name: '빨간색', cnt: rC },
      { hex: '#3B82F6', name: '파란색', cnt: bC },
      { hex: '#10B981', name: '초록색', cnt: gC }
    ];
    let idx = 0;
    cols.forEach(function (c) {
      for (let i = 0; i < c.cnt; i++) {
        items.push({ shape: shapes[idx % 3], color: c.hex, colorName: c.name });
        idx++;
      }
    });
    const shCnt = { circle: 0, square: 0, triangle: 0 };
    items.forEach(function (it) { shCnt[it.shape]++; });
    return { items: rng.shuffle(items), rC: rC, bC: bC, gC: gC, shCnt: shCnt, total: items.length };
  }

  MathBank.helpers.registerVariants('2-1-u5', [
    /* ==================== Lv.1 기본변형 (4종) ==================== */
    {
      id: 'u21_5_v1_repr_infer_criterion',
      lessonIds: ['2-1-u5-l1', '2-1-u5-l2'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const scenarios = [
          { cols: [{ label: '빨강', val: 4 }, { label: '파랑', val: 3 }, { label: '노랑', val: 5 }], tot: 12, ans: '색깔' },
          { cols: [{ label: '원', val: 3 }, { label: '삼각형', val: 4 }, { label: '사각형', val: 5 }], tot: 12, ans: '모양' },
          { cols: [{ label: '큰 것', val: 5 }, { label: '작은 것', val: 6 }], tot: 11, ans: '크기' },
          { cols: [{ label: '남학생', val: 7 }, { label: '여학생', val: 6 }], tot: 13, ans: '성별' }
        ];
        const sc = rng.pick(scenarios);
        const choices = H.buildConceptChoices(rng, sc.ans, ['색깔', '모양', '크기', '성별', '무게']);
        return {
          fp: 'u21_5_v1_ic_' + sc.ans,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l1',
          prompt: '다음 표는 어떤 <b>기준</b>으로 분류한 결과인가요?',
          speechText: '표를 보고 어떤 기준으로 분류했는지 고르세요.',
          visual: { type: 'data-table', title: '분류 결과 표', rowHead: '항목', valHead: '개수', cols: sc.cols, totalVal: sc.tot },
          inputType: 'choice',
          choices: choices,
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '표의 맨 윗줄 항목 이름을 살펴보세요.',
            sc.cols.map(function (c) { return c.label; }).join(', ') + '으로 나누어져 있어요.',
            '분류 기준은 "' + sc.ans + '"이에요.'
          ],
          explanation: '항목이 ' + sc.cols.map(function (c) { return c.label; }).join(', ') + '이므로 분류 기준은 ' + sc.ans + '입니다.',
          parentTip: '결과 표의 항목 이름을 보고 분류 기준을 거꾸로 찾아내는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_5_v1_misc_subjective',
      lessonIds: ['2-1-u5-l1'],
      level: 1,
      misconception: true,
      misconceptionCode: 'SUBJECTIVE_CRITERION',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const scenarios = [
          { target: '과일 카드', good: '색깔에 따라 분류하기', bads: ['맛있는 과일과 맛없는 과일', '내가 좋아하는 과일', '예쁜 과일'] },
          { target: '학용품', good: '쓰임새(필기구/기타)에 따라 분류하기', bads: ['멋진 학용품과 안 멋진 학용품', '가지고 싶은 학용품', '예쁜 학용품'] },
          { target: '동물 카드', good: '다리의 수에 따라 분류하기', bads: ['귀여운 동물과 무서운 동물', '내가 좋아하는 동물', '착한 동물'] }
        ];
        const sc = rng.pick(scenarios);
        const choices = H.buildConceptChoices(rng, sc.good, sc.bads);
        return {
          fp: 'u21_5_v1_sub_' + sc.target,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l1',
          prompt: '<b>' + sc.target + '</b>를 누가 분류해도 똑같은 결과가 나오도록 하는 <b>알맞은 기준</b>은 어느 것인가요?',
          speechText: sc.target + '를 분류할 때 알맞은 기준은 어느 것인가요?',
          visual: { type: 'clue-box', title: '분류 기준 점검', clues: ['대상: <b>' + sc.target + '</b>', '좋은 기준은 누가 분류해도 결과가 같아야 해요!'] },
          inputType: 'choice',
          choices: choices,
          answer: sc.good,
          answerDisplay: sc.good,
          hints: [
            '"예쁜 것", "맛있는 것", "좋아하는 것"은 사람마다 생각이 달라요!',
            '누가 나누어도 똑같이 나뉘는 분명한 기준을 찾아보세요.',
            '알맞은 기준은 "' + sc.good + '"이에요.'
          ],
          explanation: '사람마다 생각이 달라지는 주관적 기준은 안 되므로 "' + sc.good + '"이 알맞은 기준입니다.',
          parentTip: '"예쁜 것, 맛있는 것, 귀여운 것"은 분류 기준이 될 수 없음을 일상 대화로 짚어 주세요.'
        };
      }
    },
    {
      id: 'u21_5_v1_misc_mixed_criteria',
      lessonIds: ['2-1-u5-l1', '2-1-u5-l2'],
      level: 1,
      misconception: true,
      misconceptionCode: 'MIXED_CRITERIA_ERROR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const bd = makeBoard(rng);
        const redCircles = bd.items.filter(function (it) { return it.colorName === '빨간색' && it.shape === 'circle'; }).length;
        const choices = H.buildNumChoices(rng, bd.rC, [redCircles, bd.total, bd.bC], { min: 0, max: 12, unit: '개' });
        return {
          fp: 'u21_5_v1_mc_' + bd.rC + '_' + bd.bC + '_' + bd.gC,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l2',
          prompt: '도형 카드를 <b>색깔</b> 기준으로 분류하려고 합니다. ' + H.withJosa(name, '이/가') + ' 빨간 원만 세고 빨간 네모·세모는 빼먹었습니다. <b>빨간색</b> 카드는 모두 몇 개인가요?',
          speechText: '색깔 기준으로 분류할 때 빨간색 카드는 모두 몇 개인가요?',
          visual: { type: 'classify-board', title: '색깔 기준으로 분류하기', items: bd.items },
          inputType: 'choice',
          choices: choices,
          answer: bd.rC + '개',
          answerDisplay: bd.rC + '개',
          hints: [
            '분류 기준이 "색깔"일 때는 모양이 원이든 삼각형이든 사각형이든 상관없어요!',
            '빨간색으로 칠해진 카드를 모양에 관계없이 모두 세어 보세요.',
            '빨간색 카드는 모두 ' + bd.rC + '개예요.'
          ],
          explanation: '색깔 기준이므로 모양이 달라도 빨간색 카드를 모두 세면 ' + bd.rC + '개입니다.',
          parentTip: '한 번에 한 가지 기준만 적용하고 다른 속성(모양)은 무시하는 연습이 중요합니다.'
        };
      }
    },

    /* ==================== Lv.2 유형변형 (4종) ==================== */
    {
      id: 'u21_5_v2_misc_total_mismatch',
      lessonIds: ['2-1-u5-l3'],
      level: 2,
      misconception: true,
      misconceptionCode: 'TOTAL_SUM_MISMATCH',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const bd = makeBoard(rng);
        const wrongRed = bd.rC > 1 ? bd.rC - 1 : bd.rC + 1;
        const choices = H.buildConceptChoices(rng, '빨간색', ['파란색', '초록색', '모두 바르다']);
        return {
          fp: 'u21_5_v2_tm_' + bd.rC + '_' + bd.bC + '_' + bd.gC,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          prompt: H.withJosa(name, '이/가') + ' 위 카드를 색깔별로 세어 아래 표로 정리했는데 <b>한 칸을 잘못 세었습니다</b>. 잘못 센 항목은 어느 것인가요?',
          speechText: '카드를 색깔별로 세어 만든 표에서 잘못 센 항목은 어느 것인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            items: [
              { label: '카드 모음 (' + bd.total + '개)', visual: { type: 'classify-board', items: bd.items } },
              {
                label: name + '의 표',
                visual: {
                  type: 'data-table',
                  rowHead: '색깔',
                  valHead: '개수',
                  cols: [
                    { label: '빨간색', val: wrongRed },
                    { label: '파란색', val: bd.bC },
                    { label: '초록색', val: bd.gC }
                  ],
                  totalVal: bd.total
                }
              }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: '빨간색',
          answerDisplay: '빨간색',
          hints: [
            '표의 숫자를 모두 더하면 ' + (wrongRed + bd.bC + bd.gC) + '개로 전체 ' + bd.total + '개와 맞지 않아요!',
            '카드 모음판과 표의 숫자를 색깔별로 하나씩 비교해 보세요.',
            '빨간색은 실제로 ' + bd.rC + '개인데 표에는 ' + wrongRed + '개로 잘못 적혀 있어요.'
          ],
          explanation: '실제 빨간색 카드는 ' + bd.rC + '개인데 표에 ' + wrongRed + '개로 잘못 적혀 있습니다.',
          parentTip: '분류 후 각 항목의 합이 전체 개수와 일치하는지 검산하는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u21_5_v2_misc_total_invariant',
      lessonIds: ['2-1-u5-l3', '2-1-u5-l4'],
      level: 2,
      misconception: true,
      misconceptionCode: 'TOTAL_NOT_INVARIANT',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a = rng.int(4, 7), b = rng.int(3, 6), c = rng.int(2, 5);
        const total = a + b + c;
        const choices = H.buildNumChoices(rng, total, [total + 1, total - 1, a + b], { min: 5, max: 25, unit: '개' });
        return {
          fp: 'u21_5_v2_ti_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          prompt: '블록을 <b>색깔</b>에 따라 분류한 표입니다. 같은 블록을 이번에는 <b>모양</b>에 따라 다시 분류한다면 전체 블록의 합계는 몇 개일까요? (' + H.withJosa(name, '은/는') + ' 바뀐다고 생각했어요.)',
          speechText: '색깔로 분류한 블록을 모양으로 다시 분류하면 전체 합계는 몇 개인가요?',
          visual: {
            type: 'data-table',
            title: '색깔별 블록 수',
            rowHead: '색깔',
            valHead: '개수',
            cols: [{ label: '빨강', val: a }, { label: '파랑', val: b }, { label: '노랑', val: c }],
            totalVal: total
          },
          inputType: 'choice',
          choices: choices,
          answer: total + '개',
          answerDisplay: total + '개',
          hints: [
            '분류 기준을 바꾸어도 가지고 있는 블록의 개수가 늘어나거나 줄어들지 않아요!',
            '따라서 모양별로 다시 분류해도 전체 합계는 그대로예요.',
            '전체 합계는 ' + total + '개예요.'
          ],
          explanation: '분류 기준이 바뀌어도 전체 합계는 변하지 않으므로 그대로 ' + total + '개입니다.',
          parentTip: '기준이 바뀌어도 전체 합계는 보존된다는 원리를 확인해 주세요.'
        };
      }
    }
  ]);
})(window);
