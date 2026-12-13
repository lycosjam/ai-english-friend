/* =========================================================
   js/variants/2-1-u5-lv34.js · 2학년 1학기 5단원 [분류하기] 변형·오개념 Lv.3~4 (5종)
   - 선행 금지: 그래프 용어(막대/그림/○그래프), ×·÷ 기호 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('2-1-u5', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u21_5_v3_two_tables_invariant',
      lessonIds: ['2-1-u5-l3', '2-1-u5-l4'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const c1 = rng.int(4, 7), c2 = rng.int(5, 8);
        const tot = c1 + c2;
        const s1 = rng.int(3, tot - 4);
        const s2 = tot - s1;
        const choices = H.buildNumChoices(rng, s2, [s1, tot, s2 + 1], { min: 1, max: 18, unit: '개' });
        return {
          fp: 'u21_5_v3_tti_' + c1 + '_' + c2 + '_' + s1,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          prompt: '똑같은 단추를 위는 <b>색깔별</b>, 아래는 <b>구멍 수별</b>로 분류했습니다. 구멍이 <b>4개인 단추(★)</b>는 몇 개인가요?',
          speechText: '똑같은 단추를 두 가지 기준으로 분류한 표에서 구멍이 4개인 단추는 몇 개인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            items: [
              {
                label: '색깔별 분류',
                visual: { type: 'data-table', rowHead: '색깔', valHead: '개수', cols: [{ label: '빨강', val: c1 }, { label: '파랑', val: c2 }], totalVal: tot }
              },
              {
                label: '구멍 수별 분류',
                visual: { type: 'data-table', rowHead: '구멍', valHead: '개수', cols: [{ label: '2개', val: s1 }, { label: '4개', val: '★' }], totalVal: '?' }
              }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: s2 + '개',
          answerDisplay: s2 + '개',
          hints: [
            '똑같은 단추를 분류했으므로 두 표의 합계는 모두 ' + tot + '개로 같아요!',
            '아래 표의 합계(□)도 ' + tot + '개예요.',
            tot + ' − ' + s1 + ' = ' + s2 + '개예요.'
          ],
          explanation: '전체 합계(□)는 ' + tot + '개로 같으므로 ★ = ' + tot + ' − ' + s1 + ' = ' + s2 + '개입니다.',
          parentTip: '기준이 다른 두 표의 합계가 같다는 성질을 이용해 빈칸을 추론하는 응용 문제입니다.'
        };
      }
    },
    {
      id: 'u21_5_v3_interpret_ox',
      lessonIds: ['2-1-u5-l4'],
      level: 3,
      patternType: 'extra-info',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(6, 9), b = rng.int(3, 5), c = rng.int(2, 4);
        const tot = a + b + c;
        const ok = '전체 학생 수는 모두 ' + tot + '명이다.';
        const bad1 = '축구를 좋아하는 학생이 가장 적다.';
        const bad2 = '피구와 달리기 학생 수의 합이 축구보다 적다.';
        const bad3 = '달리기를 좋아하는 학생이 피구보다 많다.';
        const choices = H.buildConceptChoices(rng, ok, [bad1, bad2, bad3]);
        return {
          fp: 'u21_5_v3_ox_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          prompt: '우리 반 학생들이 좋아하는 운동을 분류한 표입니다. 표를 보고 <b>바르게 설명한 것</b>을 고르세요.',
          speechText: '표를 보고 바르게 설명한 것을 고르세요.',
          visual: {
            type: 'data-table',
            title: '좋아하는 운동',
            rowHead: '운동',
            valHead: '학생 수(명)',
            cols: [{ label: '축구', val: a }, { label: '피구', val: b }, { label: '달리기', val: c }],
            totalVal: '?'
          },
          inputType: 'choice',
          choices: choices,
          answer: ok,
          answerDisplay: ok,
          hints: [
            '먼저 세 운동의 학생 수를 모두 더해 합계를 구해 보세요: ' + a + ' + ' + b + ' + ' + c + ' = ' + tot + '명',
            '축구가 ' + a + '명으로 가장 많아요.',
            '바르게 설명한 문장은 "' + ok + '"예요.'
          ],
          explanation: a + ' + ' + b + ' + ' + c + ' = ' + tot + '명이므로 "' + ok + '"가 옳습니다.',
          parentTip: '표의 숫자를 하나씩 문장과 대조해 참·거짓을 가리는 문해력 연습입니다.'
        };
      }
    },
    {
      id: 'u21_5_v3_two_criteria_grid',
      lessonIds: ['2-1-u5-l2', '2-1-u5-l4'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const r1c1 = rng.int(2, 5), r1c2 = rng.int(2, 5);
        const r2c1 = rng.int(2, 5), r2c2 = rng.int(2, 5);
        const askRow = rng.bool();
        const ans = askRow ? (r1c1 + r1c2) : (r1c1 + r2c1);
        const choices = H.buildNumChoices(rng, ans, [r1c1, r1c1 + r1c2 + r2c1 + r2c2, ans + 1], { min: 1, max: 20, unit: '개' });
        return {
          fp: 'u21_5_v3_2cg_' + r1c1 + '_' + r1c2 + '_' + r2c1 + '_' + (askRow ? 'R' : 'C'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          prompt: '모양과 색깔 두 가지 기준으로 분류한 표입니다. <b>' + (askRow ? '빨간색 도형' : '원 모양 도형') + '</b>은 모두 몇 개인가요?',
          speechText: (askRow ? '빨간색 도형' : '원 모양 도형') + '은 모두 몇 개인가요?',
          visual: {
            type: 'info-table',
            headers: ['구분', '원', '사각형'],
            rows: [
              ['빨간색', r1c1 + '개', r1c2 + '개'],
              ['파란색', r2c1 + '개', r2c2 + '개']
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans + '개',
          answerDisplay: ans + '개',
          hints: [
            askRow ? '빨간색 가로줄의 두 숫자를 모두 더하세요.' : '원 세로줄의 두 숫자를 모두 더하세요.',
            askRow ? (r1c1 + ' + ' + r1c2 + '을 계산해 보세요.') : (r1c1 + ' + ' + r2c1 + '을 계산해 보세요.'),
            '모두 ' + ans + '개예요.'
          ],
          explanation: askRow ? (r1c1 + ' + ' + r1c2 + ' = ' + ans + '개입니다.') : (r1c1 + ' + ' + r2c1 + ' = ' + ans + '개입니다.'),
          parentTip: '이중 분류 표에서 가로줄 합과 세로줄 합을 읽는 기초 연습입니다.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u21_5_v4_add_cards_recount',
      lessonIds: ['2-1-u5-l4'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(4, 6), b = rng.int(7, 9), c = rng.int(3, 5);
        const addA = rng.int(4, 6);
        const newA = a + addA;
        const diff = newA - b;
        const choices = H.buildNumChoices(rng, diff, [b - a, newA, Math.abs(diff - 1)], { min: 1, max: 15, unit: '장' });
        return {
          fp: 'u21_5_v4_acr_' + a + '_' + b + '_' + addA,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          prompt: '스티커를 분류한 표입니다. <b>별 스티커를 ' + addA + '장 더 받으면</b> 별 스티커는 하트 스티커보다 몇 장 더 많아질까요?',
          speechText: '별 스티커를 ' + addA + '장 더 받으면 하트 스티커보다 몇 장 더 많아질까요?',
          visual: {
            type: 'data-table',
            title: '스티커 분류 표',
            rowHead: '모양',
            valHead: '장수(장)',
            cols: [{ label: '별', val: a }, { label: '하트', val: b }, { label: '꽃', val: c }],
            totalVal: a + b + c
          },
          inputType: 'choice',
          choices: choices,
          answer: diff + '장',
          answerDisplay: diff + '장',
          hints: [
            '먼저 별 스티커가 모두 몇 장이 되는지 구하세요: ' + a + ' + ' + addA + ' = ' + newA + '장',
            '이제 하트 스티커(' + b + '장)와 비교해 차를 구해요.',
            newA + ' − ' + b + ' = ' + diff + '장 더 많아요!'
          ],
          explanation: '별 스티커는 ' + a + ' + ' + addA + ' = ' + newA + '장이 되므로 하트(' + b + '장)보다 ' + newA + ' − ' + b + ' = ' + diff + '장 더 많습니다.',
          parentTip: '자료가 변동된 뒤의 새로운 표를 상상해 비교하는 2단계 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_5_v4_two_blank_clue',
      lessonIds: ['2-1-u5-l3', '2-1-u5-l4'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(4, 7);
        const d = rng.int(2, 4);
        const c = rng.int(3, 6);
        const b = c + d;
        const tot = a + b + c;
        const choices = H.buildNumChoices(rng, b, [c, b + 1, a], { min: 1, max: 18, unit: '명' });
        return {
          fp: 'u21_5_v4_2bc_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          prompt: '합계가 <b>' + tot + '명</b>인 표에서 <b>고양이(㉠)</b>를 고른 학생이 <b>토끼(㉡)</b>보다 <b>' + d + '명 더 많습니다</b>. <b>고양이(㉠)</b>를 고른 학생은 몇 명인가요?',
          speechText: '합계가 ' + tot + '명이고 고양이가 토끼보다 ' + d + '명 더 많을 때 고양이는 몇 명인가요?',
          visual: {
            type: 'data-table',
            title: '좋아하는 동물',
            rowHead: '동물',
            valHead: '학생 수(명)',
            cols: [{ label: '강아지', val: a }, { label: '고양이', val: '㉠' }, { label: '토끼', val: '㉡' }],
            totalVal: tot
          },
          inputType: 'choice',
          choices: choices,
          answer: b + '명',
          answerDisplay: b + '명',
          hints: [
            '고양이와 토끼를 합한 학생 수는 ' + tot + ' − ' + a + ' = ' + (b + c) + '명이에요.',
            '합이 ' + (b + c) + '이고 차가 ' + d + '인 두 수를 찾아보세요.',
            '고양이 ' + b + '명, 토끼 ' + c + '명이면 합 ' + (b + c) + ', 차 ' + d + '로 딱 맞아요!'
          ],
          explanation: '㉠ + ㉡ = ' + (b + c) + '이고 ㉠ − ㉡ = ' + d + '이므로 ㉠(고양이) = ' + b + '명입니다.',
          parentTip: '합과 차 조건을 만족하는 두 수를 차례대로 대입해 찾는 심화 추론 문제입니다.'
        };
      }
    }
  ]);
})(window);
