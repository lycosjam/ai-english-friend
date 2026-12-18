/* =========================================================
   js/variants/2-1-u4-lv34.js · 2학년 1학기 4단원 [길이 재기 (cm)] 변형·오개념 Lv.3~4 (5종)
   - 선행 금지: m, mm, km, 소수, ×·÷ 기호 절대 금지 (오직 cm만 사용)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('2-1-u4', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u21_4_v3_broken_two_diff',
      lessonIds: ['2-1-u4-l3', '2-1-u4-l5'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const s1 = rng.int(2, 4);
        const len1 = rng.int(5, 7);
        const e1 = s1 + len1;
        const s2 = rng.int(3, 5);
        const len2 = len1 - rng.int(2, 3);
        const e2 = s2 + len2;
        const diff = len1 - len2;
        const choices = H.buildNumChoices(rng, diff, [Math.abs(e1 - e2), len1 + len2, diff + 1], { min: 1, max: 14, unit: ' cm' });
        return {
          fp: 'u21_4_v3_btd_' + s1 + '_' + e1 + '_' + s2 + '_' + e2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l5',
          prompt: '부러진 자로 잰 <b>가 연필</b>과 <b>나 색테이프</b>의 길이의 <b>차</b>는 몇 cm인가요?',
          speechText: '부러진 자로 잰 가 연필과 나 색테이프 길이의 차는 몇 센티미터인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            items: [
              { label: '가 연필', visual: { type: 'ruler-error', mode: 'broken', minVal: s1 - 1, maxVal: e1 + 2, startVal: s1, endVal: e1, objShape: 'pencil', objLabel: '가' } },
              { label: '나 색테이프', visual: { type: 'ruler-error', mode: 'broken', minVal: s2 - 1, maxVal: e2 + 2, startVal: s2, endVal: e2, objShape: 'bar', objLabel: '나' } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: diff + ' cm',
          answerDisplay: diff + ' cm',
          hints: [
            '먼저 가의 실제 길이를 구하면 ' + e1 + ' − ' + s1 + ' = ' + len1 + ' cm예요.',
            '나의 실제 길이를 구하면 ' + e2 + ' − ' + s2 + ' = ' + len2 + ' cm예요.',
            '두 길이의 차는 ' + len1 + ' − ' + len2 + ' = ' + diff + ' cm예요.'
          ],
          explanation: '가(' + len1 + ' cm)와 나(' + len2 + ' cm)의 길이 차는 ' + len1 + ' − ' + len2 + ' = ' + diff + ' cm입니다.',
          parentTip: '끝 눈금끼리 빼지 않고 각각의 실제 길이를 먼저 구한 뒤 차를 구하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_v3_reverse_compare_cm',
      lessonIds: ['2-1-u4-l4', '2-1-u4-l5'],
      level: 3,
      patternType: 'reverse-word',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a = rng.int(16, 28);
        const d = rng.int(5, 9);
        const ans = a - d;
        const trapAdd = a + d;
        const choices = H.buildNumChoices(rng, ans, [trapAdd, ans + 1, ans - 1], { min: 5, max: 40, unit: ' cm' });
        return {
          fp: 'u21_4_v3_rcc_' + a + '_' + d,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l5',
          prompt: '빨간 리본의 길이는 <b>' + a + ' cm</b>입니다. 빨간 리본은 파란 리본보다 <b>' + d + ' cm 더 깁니다</b>. 파란 리본의 길이는 몇 cm인가요?',
          speechText: '빨간 리본은 ' + a + '센티미터이고 파란 리본보다 ' + d + '센티미터 더 깁니다. 파란 리본은 몇 센티미터인가요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: '빨간 리본', value: a, text: a + ' cm' },
              { label: '파란 리본', value: ans, text: '□ cm', blank: true }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: '빨간 리본이 ' + d + ' cm 더 김' }
          },
          inputType: 'choice',
          choices: choices,
          answer: ans + ' cm',
          answerDisplay: ans + ' cm',
          hints: [
            '빨간 리본이 더 길므로 파란 리본은 ' + a + ' cm보다 짧아요.',
            a + '에서 ' + d + '를 빼면 파란 리본 길이가 나와요.',
            a + ' − ' + d + ' = ' + ans + ' cm예요.'
          ],
          explanation: '파란 리본은 빨간 리본보다 ' + d + ' cm 짧으므로 ' + a + ' − ' + d + ' = ' + ans + ' cm입니다.',
          parentTip: '"더 길다"는 말에 속아 덧셈(' + trapAdd + ' cm)하지 않도록 비교 띠 그림을 먼저 보게 해 주세요.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
  ]);
})(window);
