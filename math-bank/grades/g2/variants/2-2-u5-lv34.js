/* =========================================================
   js/variants/2-2-u5-lv34.js · 2학년 2학기 5단원 [표와 그래프] 변형·오개념 Lv.3~4 (5종)
   - 선행 금지: 막대그래프·그림그래프 용어 절대 금지 (표, 그래프, ○만 사용), ÷ 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  const FRUITS = ['사과', '딸기', '포도', '바나나'];

  MathBank.helpers.registerVariants('2-2-u5', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u22_5_v3_table_vs_graph_advantage',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l5'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const askTable = rng.bool();
        const ans = askTable
          ? '각 항목의 수와 전체 합계를 한눈에 숫자로 정확히 알 수 있다'
          : '어느 항목이 가장 많고 적은지 크기를 한눈에 비교하기 쉽다';
        const other = askTable
          ? '어느 항목이 가장 많고 적은지 높이로 한눈에 비교하기 쉽다'
          : '전체 합계가 표 맨 끝에 숫자로 적혀 있어 바로 알 수 있다';
        const choices = H.buildConceptChoices(rng, ans, [
          other,
          '조사하지 않은 과일의 수도 자동으로 알 수 있다',
          '표와 그래프는 장점이 완전히 똑같다'
        ]);
        return {
          fp: 'u22_5_v3_adv_' + (askTable ? 'T' : 'G') + '_' + rng.int(1, 3),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l5',
          prompt: '자료를 정리할 때 <b>' + (askTable ? '표' : '그래프') + '</b>로 나타내면 좋은 점으로 가장 알맞은 것은 무엇인가요?',
          speechText: (askTable ? '표' : '그래프') + '로 나타내면 좋은 점으로 가장 알맞은 것은 무엇인가요?',
          visual: {
            type: 'clue-box',
            title: '표와 그래프의 특징 비교',
            clues: ['<b>표</b>: 숫자와 합계가 정리되어 있어요.', '<b>그래프</b>: ○가 쌓인 높이로 많고 적음을 비교해요.']
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '표는 숫자와 합계를 정확히 보기 좋고, 그래프는 많고 적음을 한눈에 비교하기 좋아요.',
            '문제에서는 ' + (askTable ? '표' : '그래프') + '의 장점을 묻고 있어요.',
            '알맞은 설명은 "' + ans + '"이에요.'
          ],
          explanation: (askTable ? '표' : '그래프') + '의 가장 큰 장점은 "' + ans + '"입니다.',
          parentTip: '표와 그래프 각각의 장점을 일상 예시와 함께 비교해 이야기해 보세요.'
        };
      }
    },
    {
      id: 'u22_5_v3_new_students_shift',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l5'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const vals = [rng.int(5, 7), rng.int(3, 4), rng.int(2, 3), rng.int(2, 3)];
        const add = rng.int(3, 5);
        const newB = vals[1] + add;
        const diff = newB - vals[0];
        const choices = H.buildNumChoices(rng, diff, [vals[0] - vals[1], newB, diff + 1], { min: 1, max: 12, unit: '명' });
        return {
          fp: 'u22_5_v3_nss_' + vals.join('_') + '_' + add,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l5',
          prompt: '그래프 조사에 참여하지 않았던 학생 <b>' + add + '명</b>이 모두 <b>딸기</b>를 골랐습니다. 이제 딸기를 좋아하는 학생은 사과보다 몇 명 더 많아졌나요?',
          speechText: '학생 ' + add + '명이 모두 딸기를 고르면 딸기는 사과보다 몇 명 더 많아지나요?',
          visual: {
            type: 'dot-graph',
            title: '좋아하는 과일 (추가 전)',
            unit: '명',
            categories: FRUITS.map(function (f, i) { return { label: f, count: vals[i] }; })
          },
          inputType: 'choice',
          choices: choices,
          answer: diff + '명',
          answerDisplay: diff + '명',
          hints: [
            '원래 딸기는 ' + vals[1] + '명이었는데 ' + add + '명이 늘어나면 ' + newB + '명이 돼요.',
            '사과는 그대로 ' + vals[0] + '명이에요.',
            newB + ' − ' + vals[0] + ' = ' + diff + '명 더 많아요!'
          ],
          explanation: '딸기가 ' + vals[1] + ' + ' + add + ' = ' + newB + '명이 되므로 사과(' + vals[0] + '명)보다 ' + diff + '명 더 많습니다.',
          parentTip: '그래프에 ○를 ' + add + '개 더 그려 넣는다고 상상하면 변화를 쉽게 이해할 수 있습니다.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
  ]);
})(window);
