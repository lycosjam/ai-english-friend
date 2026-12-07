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
    {
      id: 'u21_4_v3_overlap_cm',
      lessonIds: ['2-1-u4-l5'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a = rng.int(12, 18);
        const b = rng.int(10, 16);
        const ov = rng.int(3, 5);
        const ans = a + b - ov;
        const trapNoSub = a + b;
        const choices = H.buildNumChoices(rng, ans, [trapNoSub, a + b + ov, ans - 1], { min: 10, max: 45, unit: ' cm' });
        return {
          fp: 'u21_4_v3_ov_' + a + '_' + b + '_' + ov,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l5',
          prompt: '<b>' + a + ' cm</b> 색테이프와 <b>' + b + ' cm</b> 색테이프를 <b>' + ov + ' cm</b> 겹쳐서 길게 이었습니다. 이어 붙인 전체 길이는 몇 cm인가요?',
          speechText: a + '센티미터와 ' + b + '센티미터 색테이프를 ' + ov + '센티미터 겹쳐 이으면 전체 길이는 몇 센티미터인가요?',
          visual: {
            type: 'tape-overlap',
            mode: 'overlap',
            labelA: a + ' cm',
            labelB: b + ' cm',
            labelOverlap: ov + ' cm',
            totalLabel: '전체 길이 = ? cm'
          },
          inputType: 'choice',
          choices: choices,
          answer: ans + ' cm',
          answerDisplay: ans + ' cm',
          hints: [
            '겹치지 않고 이었다면 ' + a + ' + ' + b + ' = ' + (a + b) + ' cm예요.',
            '하지만 ' + ov + ' cm만큼 겹쳤으므로 그만큼 길이가 짧아져요!',
            (a + b) + ' − ' + ov + ' = ' + ans + ' cm예요.'
          ],
          explanation: '두 테이프 길이의 합(' + (a + b) + ' cm)에서 겹친 부분(' + ov + ' cm)을 한 번 빼면 ' + ans + ' cm입니다.',
          parentTip: '겹쳐 붙인 부분만큼 전체 길이가 줄어든다는 사실을 색종이 두 장을 직접 겹쳐 보여 주세요.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u21_4_v4_unit_size_inverse',
      lessonIds: ['2-1-u4-l1', '2-1-u4-l2'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const c1 = rng.int(6, 8);
        const c2 = rng.int(3, 5);
        const choices = H.buildConceptChoices(
          rng,
          '지우개 (같은 길이를 잴 때 횟수가 적을수록 단위가 더 길므로)',
          ['클립 (횟수가 더 많으므로)', '클립과 지우개의 길이는 같다', '알 수 없다']
        );
        return {
          fp: 'u21_4_v4_usi_' + c1 + '_' + c2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l1',
          prompt: '똑같은 책상 가로 길이를 재었더니 <b>클립으로 ' + c1 + '번</b>, <b>지우개로 ' + c2 + '번</b>이었습니다. 클립 1개와 지우개 1개 중 <b>더 긴 것</b>은 어느 것인가요?',
          speechText: '똑같은 책상을 재었더니 클립으로 ' + c1 + '번, 지우개로 ' + c2 + '번이었습니다. 클립과 지우개 중 더 긴 것은 무엇인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            items: [
              { label: '클립 ' + c1 + '번', visual: { type: 'clip-measure', count: c1, unitName: '클립', objLabel: '책상' } },
              { label: '지우개 ' + c2 + '번', visual: { type: 'clip-measure', count: c2, unitName: '지우개', objLabel: '책상' } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: '지우개 (같은 길이를 잴 때 횟수가 적을수록 단위가 더 길므로)',
          answerDisplay: '지우개',
          hints: [
            '잰 대상(책상)의 길이는 똑같아요.',
            '단위가 길수록 적은 횟수로도 끝까지 잴 수 있어요!',
            c2 + '번으로 더 적게 잰 지우개가 클립보다 더 길어요.'
          ],
          explanation: '같은 길이를 잴 때 더 적은 횟수(' + c2 + '번)가 들어간 지우개가 클립보다 더 깁니다.',
          parentTip: '측정 횟수가 클수록 단위가 크다고 착각하는 반비례 오개념을 바로잡는 심화 추론 문제입니다.'
        };
      }
    },
    {
      id: 'u21_4_v4_broken_reverse_end',
      lessonIds: ['2-1-u4-l3', '2-1-u4-l5'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const len = rng.int(5, 8);
        const startVal = rng.int(3, 6);
        const endVal = startVal + len;
        const choices = H.buildNumChoices(rng, endVal, [len, startVal, endVal - 1], { min: 1, max: 16 });
        return {
          fp: 'u21_4_v4_bre_' + startVal + '_' + len,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l3',
          prompt: '길이가 <b>' + len + ' cm</b>인 연필의 왼쪽 끝을 부러진 자의 눈금 <b>' + startVal + '</b>에 맞추어 놓았습니다. 연필의 오른쪽 끝은 자의 어느 눈금에 닿을까요?',
          speechText: '길이가 ' + len + '센티미터인 연필을 눈금 ' + startVal + '에 맞추면 오른쪽 끝은 어느 눈금에 닿을까요?',
          visual: { type: 'ruler-error', mode: 'broken', minVal: startVal - 1, maxVal: endVal + 2, startVal: startVal, endVal: endVal, objShape: 'pencil', objLabel: len + ' cm' },
          inputType: 'choice',
          choices: choices,
          answer: String(endVal),
          answerDisplay: '눈금 ' + endVal,
          hints: [
            '눈금 ' + startVal + '에서 오른쪽으로 ' + len + '칸만큼 가야 해요.',
            startVal + ' + ' + len + '을 계산해 보세요.',
            '오른쪽 끝은 눈금 ' + endVal + '에 닿아요.'
          ],
          explanation: '시작 눈금 ' + startVal + '에서 ' + len + ' cm만큼 오른쪽으로 가면 눈금 ' + startVal + ' + ' + len + ' = ' + endVal + '입니다.',
          parentTip: '길이를 주고 끝 눈금을 역으로 찾는 문제로, 덧셈과 뺄셈의 관계를 측정에 적용해 보세요.'
        };
      }
    }
  ]);
})(window);
