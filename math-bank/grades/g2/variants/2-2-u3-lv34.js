/* =========================================================
   grades/g2/variants/2-2-u3-lv34.js · 2학년 2학기 3단원 [길이 재기 (m·cm)] 변형·오개념 Lv.3~4 (5종)
   - 7차시 체계(l1~l7) lessonIds 동기화
   - 선행 금지: mm, km, 소수(1.5 m 등), ÷ 기호 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  function fmtLen(totalCm) {
    const m = Math.floor(totalCm / 100);
    const cm = totalCm % 100;
    if (m === 0) return cm + ' cm';
    if (cm === 0) return m + ' m';
    return m + ' m ' + cm + ' cm';
  }

  MathBank.helpers.registerVariants('2-2-u3', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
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
            '계산하면 ' + ans + '예요.'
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
        let b = rng.int(130, 180);
        if ((a + b) % 100 === 0) b += 5;
        const trap = rng.int(90, 140);
        const sum = a + b;
        const ans = fmtLen(sum);
        const choices = H.buildConceptChoices(rng, ans, [
          fmtLen(a + trap),
          fmtLen(sum - 100),
          fmtLen(b + trap)
        ], [
          fmtLen(sum + 10),
          fmtLen(sum - 10)
        ]);
        return {
          fp: 'u22_3_v3_etr_' + a + '_' + b + '_' + trap,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l7',
          prompt: '빨간 끈 <b>' + a + ' cm</b>, 노란 끈 <b>' + trap + ' cm</b>, 파란 끈 <b>' + b + ' cm</b>가 있습니다. <b>빨간 끈과 파란 끈</b>을 겹치지 않게 이은 전체 길이는 얼마인가요?',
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
            sum + ' cm를 m와 cm로 바꾸면 ' + ans + '예요.'
          ],
          explanation: a + ' cm + ' + b + ' cm = ' + sum + ' cm = ' + ans + '입니다.',
          parentTip: '필요한 두 끈만 골라 더한 뒤 m와 cm로 바꾸어 답하는 2단계 연습입니다.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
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
          visual: {
            type: 'path-distance',
            mode: 'fork',
            startLabel: '집',
            endLabel: '학교',
            topPath: {
              midLabel: '가 길',
              seg1: fmtLen(a1),
              seg2: fmtLen(a2)
            },
            botPath: {
              midLabel: '나 길',
              seg1: fmtLen(b1),
              seg2: fmtLen(b2)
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
          explanation: '가 길은 ' + sumA + ' cm, 나 길은 ' + sumB + ' cm이므로 ' + shorter + '이 ' + diff + ' cm 더 짧습니다.',
          parentTip: '모두 cm로 바꾸어 합과 차를 구하면 받아올림·받아내림 실수를 줄일 수 있습니다.'
        };
      }
    },
    {
      id: 'u22_3_v3_sea_animal_compare',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const minVal = 100 + rng.int(15, 45);
        const mid1 = 200 + rng.int(20, 75);
        const mid2 = 300 + rng.int(15, 65);
        let maxVal = 400 + rng.int(20, 85);
        if ((maxVal - minVal) % 100 === 0) maxVal += 5;
        const animals = rng.shuffle([
          { name: '바다거북', len: minVal },
          { name: '돌고래', len: mid1 },
          { name: '바다코끼리', len: mid2 },
          { name: '상어', len: maxVal }
        ]);
        const diff = maxVal - minVal;
        const ans = fmtLen(diff);
        const choices = H.buildConceptChoices(rng, ans, [
          fmtLen(maxVal - mid1),
          fmtLen(mid2 - minVal),
          fmtLen(diff + 100)
        ], [fmtLen(diff + 10), fmtLen(Math.max(10, diff - 10))]);
        return {
          fp: 'u22_3_v3_sea_' + minVal + '_' + maxVal,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l4',
          prompt: '표에서 몸길이가 <b>가장 긴 바다 동물</b>과 <b>가장 짧은 바다 동물</b>의 몸길이 차는 얼마인가요?',
          visual: {
            type: 'info-table',
            headers: ['바다 동물', '몸길이'],
            rows: animals.map(function (a) { return [a.name, fmtLen(a.len)]; })
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '가장 긴 동물은 상어(' + fmtLen(maxVal) + '), 가장 짧은 동물은 바다거북(' + fmtLen(minVal) + ')이에요.',
            fmtLen(maxVal) + ' − ' + fmtLen(minVal) + '을 계산해 보세요.',
            '몸길이 차는 ' + ans + '예요.'
          ],
          explanation: '가장 긴 상어(' + fmtLen(maxVal) + ')에서 가장 짧은 바다거북(' + fmtLen(minVal) + ')을 빼면 ' + ans + '입니다.',
          parentTip: '표에서 최댓값과 최솟값을 먼저 고른 뒤 길이의 차를 구하는 종합 문제입니다.'
        };
      }
    },
    {
      id: 'u22_3_v4_longjump_who_diff_slot',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 4);
        const minV = 100 + rng.int(45, 78);
        const mid1 = minV + rng.int(18, 35);
        const mid2 = mid1 + rng.int(18, 35);
        const maxV = minV + 100 + rng.int(12, 65);
        const diff = maxV - minV;
        const diffM = Math.floor(diff / 100);
        const diffCm = diff % 100;
        const entries = rng.shuffle([
          { name: names[0], val: minV, txt: fmtLen(minV) },
          { name: names[1], val: mid1, txt: mid1 + ' cm' },
          { name: names[2], val: mid2, txt: fmtLen(mid2) },
          { name: names[3], val: maxV, txt: maxV + ' cm' }
        ]);
        return {
          fp: 'u22_3_v4_lj_' + minV + '_' + maxV,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l7',
          prompt: '네 친구의 제자리멀리뛰기 기록입니다. <b>가장 멀리 뛴 친구</b>와 <b>가장 적게 뛴 친구</b>의 기록 차를 빈칸에 써넣으세요.',
          visual: {
            type: 'info-table',
            headers: ['이름', '멀리뛰기 기록'],
            rows: entries.map(function (e) { return [e.name, e.txt]; })
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'm', label: 'm', maxLen: 2 },
            { id: 'cm', label: 'cm', maxLen: 2 }
          ],
          answer: [String(diffM), String(diffCm)],
          answerDisplay: fmtLen(diff),
          hints: [
            '모두 cm 단위로 바꾸어 가장 큰 기록(' + maxV + ' cm)과 가장 작은 기록(' + minV + ' cm)을 찾아요.',
            maxV + ' − ' + minV + ' = ' + diff + ' cm예요.',
            diff + ' cm는 ' + diffM + ' m ' + diffCm + ' cm예요.'
          ],
          explanation: '가장 멀리 뛴 기록(' + maxV + ' cm) − 가장 적게 뛴 기록(' + minV + ' cm) = ' + diff + ' cm = ' + fmtLen(diff) + '입니다.',
          parentTip: '서로 다른 표기(cm와 m·cm)를 통일해 비교한 뒤 차를 다시 m·cm로 바꾸는 심화 문제입니다.'
        };
      }
    }
  ]);
})(window);
