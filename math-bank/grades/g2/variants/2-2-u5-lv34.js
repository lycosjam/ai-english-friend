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
      id: 'u22_5_v3_graph_ox_interpret',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l5'],
      level: 3,
      patternType: 'extra-info',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const vals = [rng.int(6, 8), rng.int(4, 5), rng.int(2, 3), rng.int(1, 2)];
        const tot = vals[0] + vals[1] + vals[2] + vals[3];
        const ok = '사과를 좋아하는 학생이 바나나보다 ' + (vals[0] - vals[3]) + '명 더 많다.';
        const bad1 = '전체 학생 수는 모두 ' + (tot + 2) + '명이다.';
        const bad2 = '포도를 좋아하는 학생이 딸기보다 더 많다.';
        const bad3 = '가장 적은 학생이 좋아하는 과일은 사과이다.';
        const choices = H.buildConceptChoices(rng, ok, [bad1, bad2, bad3]);
        return {
          fp: 'u22_5_v3_gox_' + vals.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          prompt: '그래프를 보고 <b>바르게 설명한 것</b>을 고르세요.',
          speechText: '그래프를 보고 바르게 설명한 것을 고르세요.',
          visual: {
            type: 'dot-graph',
            title: '좋아하는 과일',
            unit: '명',
            categories: FRUITS.map(function (f, i) { return { label: f, count: vals[i] }; })
          },
          inputType: 'choice',
          choices: choices,
          answer: ok,
          answerDisplay: ok,
          hints: [
            '각 과일의 학생 수: 사과 ' + vals[0] + ', 딸기 ' + vals[1] + ', 포도 ' + vals[2] + ', 바나나 ' + vals[3] + '명',
            '전체 합계는 ' + tot + '명이에요.',
            '사과(' + vals[0] + '명) − 바나나(' + vals[3] + '명) = ' + (vals[0] - vals[3]) + '명이에요.'
          ],
          explanation: '사과 ' + vals[0] + '명, 바나나 ' + vals[3] + '명이므로 "' + ok + '"가 옳습니다.',
          parentTip: '그래프의 각 수치를 확인하며 보기 네 문장의 참·거짓을 하나씩 검증하게 해 주세요.'
        };
      }
    },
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
    {
      id: 'u22_5_v4_two_blank_table_infer',
      lessonIds: ['2-2-u5-l2', '2-2-u5-l5'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(5, 8);
        const d = rng.int(3, 5);
        const diff = rng.int(2, 4);
        const c = rng.int(3, 5);
        const b = c + diff;
        const tot = a + b + c + d;
        const choices = H.buildNumChoices(rng, b, [c, b + c, b + 1], { min: 1, max: 20, unit: '명' });
        return {
          fp: 'u22_5_v4_2bt_' + a + '_' + b + '_' + c + '_' + d,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l5',
          prompt: '합계가 <b>' + tot + '명</b>인 표에서 <b>딸기(㉠)</b>를 고른 학생이 <b>포도(㉡)</b>보다 <b>' + diff + '명 더 많습니다</b>. <b>딸기(㉠)</b>를 고른 학생은 몇 명인가요?',
          speechText: '합계가 ' + tot + '명이고 딸기가 포도보다 ' + diff + '명 더 많을 때 딸기는 몇 명인가요?',
          visual: {
            type: 'data-table',
            title: '좋아하는 과일',
            rowHead: '과일',
            valHead: '학생 수(명)',
            cols: [
              { label: '사과', val: a },
              { label: '딸기', val: '㉠' },
              { label: '포도', val: '㉡' },
              { label: '바나나', val: d }
            ],
            totalVal: tot
          },
          inputType: 'choice',
          choices: choices,
          answer: b + '명',
          answerDisplay: b + '명',
          hints: [
            '먼저 ㉠ + ㉡ = ' + tot + ' − (' + a + ' + ' + d + ') = ' + (b + c) + '명이에요.',
            '합이 ' + (b + c) + '이고 차가 ' + diff + '인 두 수를 찾아요.',
            '딸기 ' + b + '명, 포도 ' + c + '명이면 합 ' + (b + c) + ', 차 ' + diff + '로 딱 맞아요!'
          ],
          explanation: '㉠ + ㉡ = ' + (b + c) + ', ㉠ − ㉡ = ' + diff + '이므로 ㉠(딸기) = ' + b + '명입니다.',
          parentTip: '전체 합계에서 아는 두 항목을 먼저 빼고, 남은 합을 조건에 맞게 나누어 찾는 심화 추론입니다.'
        };
      }
    },
    {
      id: 'u22_5_v4_equalize_transfer',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l5'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const small = rng.int(2, 4);
        const move = rng.int(2, 3);
        const big = small + move * 2;
        const c3 = rng.int(3, 5), c4 = rng.int(2, 4);
        const choices = H.buildNumChoices(rng, move, [move * 2, big, small], { min: 1, max: 10, unit: '명' });
        return {
          fp: 'u22_5_v4_eqt_' + big + '_' + small,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l5',
          prompt: '그래프에서 <b>사과</b>를 고른 학생 중 몇 명이 <b>딸기</b>로 마음을 바꾸면 사과와 딸기의 학생 수가 <b>똑같아질까요</b>?',
          speechText: '사과를 고른 학생 중 몇 명이 딸기로 바꾸면 사과와 딸기의 학생 수가 똑같아질까요?',
          visual: {
            type: 'dot-graph',
            title: '좋아하는 과일',
            unit: '명',
            categories: [
              { label: '사과', count: big },
              { label: '딸기', count: small },
              { label: '포도', count: c3 },
              { label: '바나나', count: c4 }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: move + '명',
          answerDisplay: move + '명',
          hints: [
            '사과는 ' + big + '명, 딸기는 ' + small + '명으로 차이가 ' + (move * 2) + '명이에요.',
            '사과에서 1명이 옮겨 가면 사과는 1명 줄고 딸기는 1명 늘어나 차이가 2명씩 줄어들어요!',
            '따라서 차이(' + (move * 2) + '명)의 절반인 ' + move + '명이 옮기면 둘 다 ' + (small + move) + '명으로 같아져요.'
          ],
          explanation: '사과(' + big + '명)에서 ' + move + '명이 딸기(' + small + '명)로 옮기면 둘 다 ' + (small + move) + '명으로 같아집니다.',
          parentTip: '차이(' + (move * 2) + '명)를 그대로 옮기면 반대로 역전되므로 절반만 옮겨야 한다는 핵심 원리입니다.'
        };
      }
    }
  ]);
})(window);
