/* =========================================================
   grades/g2/variants/2-1-u5-lv34.js · 2학년 1학기 5단원 [분류하기] 변형·오개념 Lv.3~4 (5종)
   - 5차시 체계(l1~l5) lessonIds 정확 동기화
   - 선행 금지: 그래프 용어(막대/그림/○그래프), ×·÷ 기호 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('2-1-u5', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u21_5_v3_interpret_ox',
      lessonIds: ['2-1-u5-l4', '2-1-u5-l5'],
      level: 3,
      patternType: 'extra-info',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const c = rng.int(2, 4);
        const b = rng.int(c + 1, 6);
        const a = rng.int(b + 1, Math.min(9, b + c));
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
      lessonIds: ['2-1-u5-l3', '2-1-u5-l5'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          prompt: '모양과 색깔 두 가지 기준으로 분류한 표입니다. <b>' + (askRow ? '빨간색 도형' : '원 모양 도형') + '</b>은 모두 몇 개인가요?',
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
    {
      id: 'u21_5_v3_wrong_box_move_count',
      lessonIds: ['2-1-u5-l4', '2-1-u5-l5'],
      level: 3,
      patternType: 'reverse-word',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const themes = [
          ['인형 상자', '블록 상자', '로봇 상자'],
          ['과일 상자', '간식 상자', '음료 상자']
        ];
        const boxes = rng.pick(themes);
        const counts = [rng.int(5, 11), rng.int(5, 11), rng.int(5, 11)];
        const idxs = rng.shuffle([0, 1, 2]);
        const srcIdx = idxs[0];
        const destIdx = idxs[1];
        const move = rng.pick([1, 2]);
        if (counts[srcIdx] - move < 2) return null;
        const askDest = rng.bool();
        const targetBox = askDest ? boxes[destIdx] : boxes[srcIdx];
        const origTarget = askDest ? counts[destIdx] : counts[srcIdx];
        const ans = askDest ? (origTarget + move) : (origTarget - move);
        const wrongDir = askDest ? Math.max(1, origTarget - move) : (origTarget + move);
        const choices = H.buildNumChoices(rng, ans, [origTarget, wrongDir, ans + 1], { min: 1, max: 20, unit: '개' });
        return {
          fp: 'u21_5_v3_wbm_' + counts.join('-') + '_' + srcIdx + '_' + destIdx + '_' + move + '_' + (askDest ? 'd' : 's'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          prompt: '잘못 분류된 물건 <b>' + move + '개</b>를 <b>' + boxes[srcIdx] + '</b>에서 <b>' + boxes[destIdx] + '</b>로 옮겼습니다. 옮긴 뒤 <b>' + targetBox + '</b>에 들어 있는 물건은 몇 개가 되나요?',
          visual: {
            type: 'data-table',
            title: '옮기기 전 상자별 물건 수',
            rowHead: '상자',
            valHead: '개수(개)',
            cols: boxes.map(function (b, i) { return { label: b, val: counts[i] }; }),
            totalVal: counts[0] + counts[1] + counts[2]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans + '개',
          answerDisplay: ans + '개',
          hints: [
            targetBox + '는 처음에 ' + origTarget + '개였어요.',
            askDest
              ? (move + '개가 새로 들어오므로 ' + origTarget + ' + ' + move + ' = ' + ans + '개가 돼요!')
              : (move + '개를 꺼내 옮기므로 ' + origTarget + ' − ' + move + ' = ' + ans + '개가 돼요!')
          ],
          explanation: askDest
            ? (origTarget + ' + ' + move + ' = ' + ans + '개입니다.')
            : (origTarget + ' − ' + move + ' = ' + ans + '개입니다.'),
          parentTip: '잘못된 물건을 옮길 때 나가는 상자는 줄어들고 들어오는 상자는 늘어남을 확인해 주세요.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u21_5_v4_two_blank_clue',
      lessonIds: ['2-1-u5-l5'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l5',
          prompt: '합계가 <b>' + tot + '명</b>인 표에서 <b>고양이(㉠)</b>를 고른 학생이 <b>토끼(㉡)</b>보다 <b>' + d + '명 더 많습니다</b>. <b>고양이(㉠)</b>를 고른 학생은 몇 명인가요?',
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
    },
    {
      id: 'u21_5_v4_2x2_chain_deduce',
      lessonIds: ['2-1-u5-l5'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const r1c1 = rng.int(2, 6);
        const r1c2 = rng.int(2, 6);
        const r2c1 = rng.int(2, 6);
        const r2c2 = rng.int(2, 6);
        const row1Tot = r1c1 + r1c2;
        const col1Tot = r1c1 + r2c1;
        const col2Tot = r1c2 + r2c2;
        const row2Tot = r2c1 + r2c2;
        const choices = H.buildNumChoices(rng, row2Tot, [r1c2, r2c2, row1Tot + row2Tot], { min: 2, max: 30, unit: '개' });
        return {
          fp: 'u21_5_v4_2cd_' + r1c1 + '_' + r1c2 + '_' + r2c1 + '_' + r2c2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l5',
          prompt: '색깔과 모양 두 가지 기준으로 분류한 표입니다. 가로와 세로의 합계를 차례로 이용해 <b>★</b>에 알맞은 수를 구하세요.',
          visual: {
            type: 'info-table',
            headers: ['색깔 / 모양', '원', '사각형', '합계'],
            rows: [
              ['빨간색', r1c1 + '개', '□', row1Tot + '개'],
              ['파란색', r2c1 + '개', '△', '★'],
              ['합계', col1Tot + '개', col2Tot + '개', '·']
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: row2Tot + '개',
          answerDisplay: row2Tot + '개',
          hints: [
            '먼저 빨간 사각형(□)을 구해요: ' + row1Tot + ' − ' + r1c1 + ' = ' + r1c2 + '개!',
            '다음으로 사각형 세로줄에서 파란 사각형(△)을 구해요: ' + col2Tot + ' − ' + r1c2 + ' = ' + r2c2 + '개!',
            '마지막으로 파란색 가로줄 합계를 구해요: ' + r2c1 + ' + ' + r2c2 + ' = ' + row2Tot + '개!'
          ],
          explanation: '□ = ' + r1c2 + '개, △ = ' + r2c2 + '개이므로 ★ = ' + r2c1 + ' + ' + r2c2 + ' = ' + row2Tot + '개입니다.',
          parentTip: '가로 합계와 세로 합계를 번갈아 사용해 빈칸 2개를 연쇄적으로 채워 나가는 추론 문제입니다.'
        };
      }
    }
  ]);
})(window);
