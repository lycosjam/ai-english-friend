/* =========================================================
   grades/g2/variants/2-2-u3-lv34.js · 2학년 2학기 3단원 [길이 재기 (m·cm)] 변형·오개념 Lv.3~4 (5종)
   - 7차시 체계(l1~l7) lessonIds 동기화
   - 선행 금지: mm, km, 소수(1.5 m 등), ÷ 기호 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('2-2-u3', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u22_3_v3_overlap_reverse_find',
      lessonIds: ['2-2-u3-l7'],
      level: 3,
      patternType: 'reverse-word',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a = rng.int(120, 160);
        const b = rng.int(110, 150);
        const ov = rng.int(12, 35);
        const total = a + b - ov;
        const choices = H.buildNumChoices(rng, ov, [a + b, ov + 10, Math.max(5, ov - 5)], { min: 1, max: 100, unit: ' cm' });
        return {
          fp: 'u22_3_v3_orf_' + a + '_' + b + '_' + ov,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l7',
          prompt: '<b>' + a + ' cm</b>와 <b>' + b + ' cm</b>인 두 색테이프를 겹쳐 이었더니 전체 길이가 <b>' + total + ' cm</b>가 되었습니다. <b>겹쳐진 부분</b>의 길이는 몇 cm인가요?',
          speechText: a + '센티미터와 ' + b + '센티미터 색테이프를 겹쳐 이었더니 ' + total + '센티미터가 되었습니다. 겹쳐진 부분은 몇 센티미터인가요?',
          visual: {
            type: 'tape-overlap',
            mode: 'overlap',
            labelA: a + ' cm',
            labelB: b + ' cm',
            labelOverlap: '? cm',
            totalLabel: '전체 길이 = ' + total + ' cm'
          },
          inputType: 'choice',
          choices: choices,
          answer: ov + ' cm',
          answerDisplay: ov + ' cm',
          hints: [
            '겹치지 않고 이었을 때의 길이는 ' + a + ' + ' + b + ' = ' + (a + b) + ' cm예요.',
            '실제 전체 길이 ' + total + ' cm보다 줄어든 만큼이 바로 겹쳐진 길이예요!',
            (a + b) + ' − ' + total + ' = ' + ov + ' cm예요.'
          ],
          explanation: '겹치지 않은 합(' + (a + b) + ' cm)에서 실제 전체 길이(' + total + ' cm)를 빼면 겹친 부분은 ' + ov + ' cm입니다.',
          parentTip: '전체 길이를 주고 겹친 부분을 역으로 구하는 대표 응용 유형입니다.'
        };
      }
    },
    {
      id: 'u22_3_v3_reverse_compare_mcm',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 3,
      patternType: 'reverse-word',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 2);
        const m1 = rng.int(3, 5), cm1 = rng.int(15, 35);
        const dM = 1, dCm = rng.int(45, 75);
        const tot1 = m1 * 100 + cm1;
        const diff = dM * 100 + dCm;
        const ansTot = tot1 - diff;
        const ansM = Math.floor(ansTot / 100), ansCm = ansTot % 100;
        const ans = ansM + ' m ' + ansCm + ' cm';
        const trapAdd = Math.floor((tot1 + diff) / 100) + ' m ' + ((tot1 + diff) % 100) + ' cm';
        const choices = H.buildConceptChoices(rng, ans, [trapAdd, (ansM + 1) + ' m ' + ansCm + ' cm', ansM + ' m ' + Math.abs(dCm - cm1) + ' cm']);
        return {
          fp: 'u22_3_v3_rcm_' + tot1 + '_' + diff,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l7',
          prompt: H.withJosa(names[0], '이/가') + ' 가진 끈의 길이는 <b>' + m1 + ' m ' + cm1 + ' cm</b>입니다. 이 끈은 ' + names[1] + '의 끈보다 <b>' + dM + ' m ' + dCm + ' cm 더 깁니다</b>. ' + names[1] + '의 끈은 얼마인가요?',
          speechText: names[0] + '의 끈은 ' + m1 + '미터 ' + cm1 + '센티미터이고 ' + names[1] + '의 끈보다 ' + dM + '미터 ' + dCm + '센티미터 더 깁니다. ' + names[1] + '의 끈은 얼마인가요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: names[0], value: tot1, text: m1 + ' m ' + cm1 + ' cm' },
              { label: names[1], value: ansTot, text: '□ m □ cm', blank: true }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: names[0] + ' 끈이 ' + dM + ' m ' + dCm + ' cm 더 김' }
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            names[1] + '의 끈이 더 짧으므로 빼야 해요.',
            cm1 + ' cm에서 ' + dCm + ' cm를 뺄 수 없으니 1 m를 100 cm로 받아내려요.',
            '계산하면 ' + ans + '이에요.'
          ],
          explanation: m1 + ' m ' + cm1 + ' cm − ' + dM + ' m ' + dCm + ' cm = ' + ans + '입니다.',
          parentTip: '역문장제와 1 m = 100 cm 받아내림이 결합된 문제입니다. 비교 띠로 먼저 뺄셈임을 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_v3_extra_three_ribbons',
      lessonIds: ['2-2-u3-l3', '2-2-u3-l7'],
      level: 3,
      patternType: 'extra-info',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a = rng.int(120, 170);
        const b = rng.int(130, 180);
        const trap = rng.int(90, 140);
        const sum = a + b;
        const ans = Math.floor(sum / 100) + ' m ' + (sum % 100) + ' cm';
        const choices = H.buildConceptChoices(rng, ans, [
          Math.floor((a + trap) / 100) + ' m ' + ((a + trap) % 100) + ' cm',
          Math.floor((sum - 100) / 100) + ' m ' + (sum % 100) + ' cm',
          Math.floor((b + trap) / 100) + ' m ' + ((b + trap) % 100) + ' cm'
        ], [
          Math.floor((sum + 10) / 100) + ' m ' + ((sum + 10) % 100) + ' cm',
          Math.floor((sum - 10) / 100) + ' m ' + ((sum - 10) % 100) + ' cm'
        ]);
        return {
          fp: 'u22_3_v3_etr_' + a + '_' + b + '_' + trap,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l7',
          prompt: '빨간 끈 <b>' + a + ' cm</b>, 노란 끈 <b>' + trap + ' cm</b>, 파란 끈 <b>' + b + ' cm</b>가 있습니다. <b>빨간 끈과 파란 끈</b>을 겹치지 않게 이은 전체 길이는 얼마인가요?',
          speechText: '빨간 끈 ' + a + '센티미터와 파란 끈 ' + b + '센티미터를 이으면 몇 미터 몇 센티미터인가요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: '빨간 끈', value: a, text: a + ' cm' },
              { label: '노란 끈', value: trap, text: trap + ' cm' },
              { label: '파란 끈', value: b, text: b + ' cm' }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '노란 끈 ' + trap + ' cm는 계산에 넣지 않는 함정 조건이에요.',
            '빨간 끈 ' + a + ' cm와 파란 끈 ' + b + ' cm를 더하면 ' + sum + ' cm예요.',
            sum + ' cm를 m와 cm로 바꾸면 ' + ans + '이에요.'
          ],
          explanation: a + ' cm + ' + b + ' cm = ' + sum + ' cm = ' + ans + '입니다.',
          parentTip: '필요한 두 끈만 골라 더한 뒤 m와 cm로 바꾸어 답하는 2단계 연습입니다.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u22_3_v4_three_tapes_overlap',
      lessonIds: ['2-2-u3-l7'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const len = rng.pick([40, 50, 60, 70]);
        const ov = rng.pick([5, 8, 10]);
        const ans = len * 3 - ov * 2;
        const trap1 = len * 3 - ov;
        const trap0 = len * 3;
        const choices = H.buildNumChoices(rng, ans, [trap1, trap0, len * 3 - ov * 3], { min: 50, max: 250, unit: ' cm' });
        return {
          fp: 'u22_3_v4_3ov_' + len + '_' + ov,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l7',
          prompt: '길이가 <b>' + len + ' cm</b>로 똑같은 색테이프 <b>3장</b>을 그림처럼 각각 <b>' + ov + ' cm씩</b> 겹쳐서 길게 이었습니다. 전체 길이는 몇 cm인가요?',
          speechText: len + '센티미터 색테이프 3장을 ' + ov + '센티미터씩 겹쳐 이으면 전체 길이는 몇 센티미터인가요?',
          visual: {
            type: 'tape-overlap',
            mode: 'overlap',
            labelA: len + ' cm (3장)',
            labelB: '각 ' + ov + ' cm 겹침',
            labelOverlap: ov + ' cm × 2곳',
            totalLabel: '전체 길이 = ? cm'
          },
          inputType: 'choice',
          choices: choices,
          answer: ans + ' cm',
          answerDisplay: ans + ' cm',
          hints: [
            '색테이프 3장을 일렬로 이으면 겹치는 곳은 3곳이 아니라 2곳이에요!',
            '3장의 길이 합은 ' + len + ' + ' + len + ' + ' + len + ' = ' + (len * 3) + ' cm예요.',
            '겹친 2곳(' + ov + ' + ' + ov + ' = ' + (ov * 2) + ' cm)을 빼면 ' + ans + ' cm예요.'
          ],
          explanation: '색테이프 3장의 합 ' + (len * 3) + ' cm에서 겹친 2곳(' + (ov * 2) + ' cm)을 빼면 ' + ans + ' cm입니다.',
          parentTip: '3장을 이으면 겹치는 부분이 2곳이라는 점을 손가락이나 종이로 직접 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_v4_path_choice_min',
      lessonIds: ['2-2-u3-l3', '2-2-u3-l7'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a1 = rng.int(120, 160), a2 = rng.int(130, 170);
        const b1 = rng.int(140, 180), b2 = rng.int(110, 160);
        let sumA = a1 + a2;
        let sumB = b1 + b2;
        if (sumA === sumB) sumB += 20;
        const shorter = sumA < sumB ? '가 길' : '나 길';
        const diff = Math.abs(sumA - sumB);
        const ans = shorter + '이 ' + diff + ' cm 더 짧다';
        const other = shorter === '가 길' ? '나 길' : '가 길';
        const choices = H.buildConceptChoices(rng, ans, [
          other + '이 ' + diff + ' cm 더 짧다',
          shorter + '이 ' + (diff + 10) + ' cm 더 짧다',
          '두 길의 거리가 같다'
        ]);
        return {
          fp: 'u22_3_v4_pcm_' + sumA + '_' + sumB,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l7',
          prompt: '집에서 학교까지 가는 두 길의 거리를 비교한 것으로 바른 것은 어느 것인가요?',
          speechText: '집에서 학교까지 가는 가 길과 나 길 중 어느 길이 얼마나 더 짧은가요?',
          visual: {
            type: 'path-distance',
            mode: 'fork',
            startLabel: '집',
            endLabel: '학교',
            topPath: {
              midLabel: '가 길',
              seg1: Math.floor(a1 / 100) + ' m ' + (a1 % 100) + ' cm',
              seg2: Math.floor(a2 / 100) + ' m ' + (a2 % 100) + ' cm'
            },
            botPath: {
              midLabel: '나 길',
              seg1: Math.floor(b1 / 100) + ' m ' + (b1 % 100) + ' cm',
              seg2: Math.floor(b2 / 100) + ' m ' + (b2 % 100) + ' cm'
            }
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '가 길의 전체 거리는 ' + sumA + ' cm예요.',
            '나 길의 전체 거리는 ' + sumB + ' cm예요.',
            '두 거리의 차는 ' + diff + ' cm이므로 ' + ans + '가 맞아요.'
          ],
          explanation: '가 길은 ' + sumA + ' cm, 나 길은 ' + sumB + ' cm이므로 ' + ans + '.',
          parentTip: '모두 cm로 바꾸어 합과 차를 구하면 받아올림·받아내림 실수를 줄일 수 있습니다.'
        };
      }
    }
  ]);
})(window);
