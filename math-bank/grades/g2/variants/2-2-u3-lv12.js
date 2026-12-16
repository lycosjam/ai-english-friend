/* =========================================================
   grades/g2/variants/2-2-u3-lv12.js · 2학년 2학기 3단원 [길이 재기 (m·cm)] 변형·오개념 Lv.1~2 (8종)
   - 7차시 체계(l1~l7) lessonIds 동기화
   - 선행 금지: mm, km, 소수(1.5 m 등), ÷ 기호 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('2-2-u3', [
    /* ==================== Lv.1 기본변형 (4종) ==================== */
    {
      id: 'u22_3_v1_repr_cm_to_mcm',
      lessonIds: ['2-2-u3-l1', '2-2-u3-l2'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const m = rng.int(1, 5);
        const cm = rng.int(12, 85);
        const totalCm = m * 100 + cm;
        const ans = m + ' m ' + cm + ' cm';
        const choices = H.buildConceptChoices(rng, ans, [
          (m + 1) + ' m ' + cm + ' cm',
          m + ' m ' + Math.max(1, cm - 10) + ' cm',
          cm + ' m ' + m + ' cm'
        ]);
        return {
          fp: 'u22_3_v1_c2m_' + totalCm,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l2',
          prompt: '<b>' + totalCm + ' cm</b>를 m와 cm로 바르게 나타낸 것은 어느 것인가요?',
          speechText: totalCm + '센티미터를 미터와 센티미터로 바르게 나타낸 것은 어느 것인가요?',
          visual: { type: 'formula-card', html: '<b>' + totalCm + ' cm =</b> <span class="inline-blank sm"></span> <b>m</b> <span class="inline-blank sm"></span> <b>cm</b>' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '100 cm = 1 m예요.',
            totalCm + ' cm는 ' + (m * 100) + ' cm와 ' + cm + ' cm로 나눌 수 있어요.',
            (m * 100) + ' cm = ' + m + ' m이므로 ' + ans + '예요.'
          ],
          explanation: '100 cm = 1 m이므로 ' + totalCm + ' cm = ' + ans + '입니다.',
          parentTip: '백의 자리 숫자가 m, 나머지 두 자리가 cm가 된다는 변환 규칙을 익히게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_v1_repr_compare_mcm',
      lessonIds: ['2-2-u3-l1', '2-2-u3-l2'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const m = rng.int(2, 5);
        const cm = rng.int(3, 9);
        const v1 = m * 100 + cm;
        const v2 = m * 100 + cm * 10;
        const askBigger = rng.bool();
        const ans = askBigger ? (v2 + ' cm') : (m + ' m ' + cm + ' cm');
        const other = askBigger ? (m + ' m ' + cm + ' cm') : (v2 + ' cm');
        const choices = H.buildConceptChoices(rng, ans, [other, '길이가 같다', '비교할 수 없다']);
        return {
          fp: 'u22_3_v1_cmp_' + m + '_' + cm + '_' + (askBigger ? 'B' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          prompt: '두 길이 중에서 더 <b>' + (askBigger ? '긴' : '짧은') + '</b> 쪽은 어느 것인가요?',
          speechText: m + '미터 ' + cm + '센티미터와 ' + v2 + '센티미터 중 더 ' + (askBigger ? '긴' : '짧은') + ' 쪽은 어느 것인가요?',
          visual: { type: 'compare-box', left: m + ' m ' + cm + ' cm', right: v2 + ' cm' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '단위를 cm로 통일해서 비교하면 실수하지 않아요!',
            m + ' m ' + cm + ' cm = ' + v1 + ' cm예요.',
            v1 + ' cm와 ' + v2 + ' cm를 비교하면 더 ' + (askBigger ? '긴' : '짧은') + ' 쪽은 ' + ans + '이에요.'
          ],
          explanation: m + ' m ' + cm + ' cm = ' + v1 + ' cm이고 ' + v1 + ' < ' + v2 + '이므로 더 ' + (askBigger ? '긴' : '짧은') + ' 쪽은 ' + ans + '입니다.',
          parentTip: '2 m 5 cm와 250 cm가 같다고 착각하는 오개념을 cm 통일로 교정해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_v1_misc_zero_omit',
      lessonIds: ['2-2-u3-l1', '2-2-u3-l2'],
      level: 1,
      misconception: true,
      misconceptionCode: 'MCM_ZERO_OMIT',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const m = rng.int(2, 6);
        const cm = rng.int(2, 9);
        const ans = m * 100 + cm;
        const wrong25 = m * 10 + cm;
        const wrong250 = m * 100 + cm * 10;
        const choices = H.buildNumChoices(rng, ans, [wrong250, wrong25, ans + 10], { min: 10, max: 999, unit: ' cm' });
        return {
          fp: 'u22_3_v1_zo_' + m + '_' + cm,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          prompt: H.withJosa(name, '이/가') + ' <b>' + m + ' m ' + cm + ' cm</b>를 <b>' + wrong250 + ' cm</b>라고 잘못 바꾸었습니다. cm로 바르게 나타낸 것은 어느 것인가요?',
          speechText: m + '미터 ' + cm + '센티미터는 몇 센티미터인가요?',
          visual: { type: 'formula-card', html: '<b>' + m + ' m ' + cm + ' cm =</b> <span class="inline-blank sm"></span> <b>cm</b>' },
          inputType: 'choice',
          choices: choices,
          answer: ans + ' cm',
          answerDisplay: ans + ' cm',
          hints: [
            m + ' m는 ' + (m * 100) + ' cm예요.',
            (m * 100) + ' cm에 ' + cm + ' cm를 더하면 십의 자리가 0이 돼요!',
            (m * 100) + ' + ' + cm + ' = ' + ans + ' cm예요.'
          ],
          explanation: m + ' m = ' + (m * 100) + ' cm이므로 ' + m + ' m ' + cm + ' cm = ' + ans + ' cm입니다.',
          parentTip: '2 m 5 cm를 25 cm나 250 cm로 잘못 바꾸는 대표 오개념입니다. "100이 ' + m + '개 + 1이 ' + cm + '개"로 설명해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_v1_misc_unit_estimate',
      lessonIds: ['2-2-u3-l5', '2-2-u3-l6'],
      level: 1,
      misconception: true,
      misconceptionCode: 'MCM_UNIT_CHOICE_ERR',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const items = [
          { obj: '교실 출입문의 높이', num: 2, ans: 'm', wrong: 'cm', why: '교실 문은 어른 키보다 크므로 약 2 m예요.' },
          { obj: '수학 교과서의 긴 쪽 길이', num: 28, ans: 'cm', wrong: 'm', why: '교과서가 28 m라면 아파트 건물 높이만큼 길어져요!' },
          { obj: '교실 칠판의 가로 길이', num: 4, ans: 'm', wrong: 'cm', why: '칠판이 4 cm라면 지우개만 한 크기가 돼요!' },
          { obj: '필통의 가로 길이', num: 20, ans: 'cm', wrong: 'm', why: '필통은 약 20 cm가 알맞아요.' }
        ];
        const sc = rng.pick(items);
        const ans = sc.num + ' ' + sc.ans;
        const choices = H.buildConceptChoices(rng, ans, [
          sc.num + ' ' + sc.wrong,
          (sc.num * 10) + ' ' + sc.wrong,
          (sc.num + 100) + ' ' + sc.ans
        ]);
        return {
          fp: 'u22_3_v1_ue_' + sc.obj.slice(0, 4),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l5',
          prompt: '<b>' + sc.obj + '</b>로 가장 알맞은 길이를 고르세요.',
          speechText: sc.obj + '로 가장 알맞은 길이를 고르세요.',
          visual: { type: 'clue-box', title: '알맞은 길이 단위 고르기', clues: ['대상: <b>' + sc.obj + '</b>', '기준: 어른 팔 벌린 길이 ≈ 1 m, 손가락 너비 ≈ 1 cm'] },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '1 m는 100 cm로 아주 긴 단위예요.',
            sc.why,
            '알맞은 길이는 ' + ans + '예요.'
          ],
          explanation: sc.why + ' 따라서 ' + ans + '가 알맞습니다.',
          parentTip: '일상 물건에 cm와 m 단위를 거꾸로 붙이는 실수를 어림 기준으로 교정해 주세요.'
        };
      }
    },

    /* ==================== Lv.2 유형변형 (4종) ==================== */
    {
      id: 'u22_3_v2_misc_add_no_carry',
      lessonIds: ['2-2-u3-l3'],
      level: 2,
      misconception: true,
      misconceptionCode: 'MCM_ADD_NO_CARRY',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const m1 = rng.int(1, 3), m2 = rng.int(1, 3);
        const cm1 = rng.int(55, 85), cm2 = rng.int(45, 75);
        const sumCm = cm1 + cm2;
        const ansM = m1 + m2 + 1;
        const ansCm = sumCm - 100;
        const ans = ansM + ' m ' + ansCm + ' cm';
        const wrongNoCarry = (m1 + m2) + ' m ' + sumCm + ' cm';
        const wrongDrop = (m1 + m2) + ' m ' + ansCm + ' cm';
        const choices = H.buildConceptChoices(rng, ans, [wrongNoCarry, wrongDrop, (ansM + 1) + ' m ' + ansCm + ' cm']);
        return {
          fp: 'u22_3_v2_anc_' + m1 + '_' + cm1 + '_' + m2 + '_' + cm2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l3',
          prompt: H.withJosa(name, '이/가') + ' 세로셈 답을 <b>' + wrongNoCarry + '</b>라고 적어 틀렸습니다. 100 cm = 1 m로 받아올림한 바른 답은 어느 것인가요?',
          speechText: m1 + '미터 ' + cm1 + '센티미터 더하기 ' + m2 + '미터 ' + cm2 + '센티미터는 얼마인가요?',
          visual: { type: 'unit-vcalc', op: '+', m1: m1, cm1: cm1, m2: m2, cm2: cm2 },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            'cm끼리 더하면 ' + cm1 + ' + ' + cm2 + ' = ' + sumCm + ' cm예요.',
            sumCm + ' cm 중 100 cm는 1 m로 받아올려야 해요!',
            'm는 ' + m1 + ' + ' + m2 + ' + 1 = ' + ansM + ' m, 남는 cm는 ' + ansCm + ' cm예요.'
          ],
          explanation: cm1 + ' + ' + cm2 + ' = ' + sumCm + ' cm = 1 m ' + ansCm + ' cm이므로 전체 합은 ' + ans + '입니다.',
          parentTip: 'cm 합이 100을 넘을 때 1 m로 받아올리지 않고 그대로 두는 실수를 교정해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_v2_misc_borrow_10',
      lessonIds: ['2-2-u3-l4'],
      level: 2,
      misconception: true,
      misconceptionCode: 'MCM_BORROW_10_NOT_100',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const m1 = rng.int(4, 7), m2 = rng.int(1, m1 - 2);
        const cm1 = rng.int(15, 40), cm2 = rng.int(55, 85);
        const ansM = m1 - 1 - m2;
        const ansCm = 100 + cm1 - cm2;
        const ans = ansM + ' m ' + ansCm + ' cm';
        const wrongNoDec = (m1 - m2) + ' m ' + ansCm + ' cm';
        const wrongAbs = (m1 - m2) + ' m ' + (cm2 - cm1) + ' cm';
        const wrong10 = ansM + ' m ' + Math.abs(10 + cm1 - cm2) + ' cm';
        const choices = H.buildConceptChoices(rng, ans, [wrongNoDec, wrongAbs, wrong10], [
          ansM + ' m ' + Math.max(1, ansCm - 10) + ' cm',
          (ansM + 1) + ' m ' + Math.max(1, ansCm - 10) + ' cm'
        ]);
        return {
          fp: 'u22_3_v2_b10_' + m1 + '_' + cm1 + '_' + m2 + '_' + cm2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l4',
          prompt: H.withJosa(name, '이/가') + ' 1 m를 100 cm로 받아내림하는 과정에서 실수했습니다. 바르게 계산한 답은 어느 것인가요?',
          speechText: m1 + '미터 ' + cm1 + '센티미터 빼기 ' + m2 + '미터 ' + cm2 + '센티미터는 얼마인가요?',
          visual: { type: 'unit-vcalc', op: '−', m1: m1, cm1: cm1, m2: m2, cm2: cm2 },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            cm1 + ' cm에서 ' + cm2 + ' cm를 뺄 수 없으므로 1 m를 100 cm로 받아내려요!',
            'cm: (100 + ' + cm1 + ') − ' + cm2 + ' = ' + ansCm + ' cm',
            'm: ' + (m1 - 1) + ' − ' + m2 + ' = ' + ansM + ' m이므로 ' + ans + '이에요.'
          ],
          explanation: '1 m = 100 cm를 받아내리면 (' + (100 + cm1) + ' − ' + cm2 + ') cm = ' + ansCm + ' cm, (' + (m1 - 1) + ' − ' + m2 + ') m = ' + ansM + ' m이므로 ' + ans + '입니다.',
          parentTip: '길이 뺄셈에서 1 m를 10 cm로 착각하거나 m를 1 줄이지 않는 실수를 꼭 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_v2_misc_overlap_no_sub',
      lessonIds: ['2-2-u3-l3', '2-2-u3-l7'],
      level: 2,
      misconception: true,
      misconceptionCode: 'TAPE_OVERLAP_NO_SUB',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a = rng.int(120, 160);
        const b = rng.int(110, 150);
        const ov = rng.int(15, 30);
        const ans = a + b - ov;
        const wrongNoSub = a + b;
        const choices = H.buildNumChoices(rng, ans, [wrongNoSub, a + b + ov, ans - 10], { min: 100, max: 400, unit: ' cm' });
        return {
          fp: 'u22_3_v2_ons_' + a + '_' + b + '_' + ov,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l7',
          prompt: H.withJosa(name, '이/가') + ' 겹친 부분을 빼지 않고 그대로 더해 <b>' + wrongNoSub + ' cm</b>라고 틀렸습니다. 이어 붙인 색테이프의 실제 전체 길이는 몇 cm인가요?',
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
            '두 색테이프 길이를 더하면 ' + a + ' + ' + b + ' = ' + (a + b) + ' cm예요.',
            '가운데 ' + ov + ' cm가 두 번 겹쳐 있으므로 한 번 빼 주어야 해요!',
            (a + b) + ' − ' + ov + ' = ' + ans + ' cm예요.'
          ],
          explanation: '(' + a + ' + ' + b + ') − ' + ov + ' = ' + ans + ' cm입니다.',
          parentTip: '겹친 부분만큼 전체 길이가 줄어든다는 원리를 그림으로 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_v2_blank_unit_add',
      lessonIds: ['2-2-u3-l3', '2-2-u3-l4'],
      level: 2,
      patternType: 'blank-shift',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const m1 = rng.int(1, 3), cm1 = rng.int(20, 60);
        const m2 = rng.int(1, 3), cm2 = rng.int(20, 35);
        const totM = m1 + m2, totCm = cm1 + cm2;
        const ans = m2 + ' m ' + cm2 + ' cm';
        const choices = H.buildConceptChoices(rng, ans, [
          (m2 + 1) + ' m ' + cm2 + ' cm',
          m2 + ' m ' + (cm2 + 10) + ' cm',
          totM + ' m ' + totCm + ' cm'
        ]);
        return {
          fp: 'u22_3_v2_bua_' + m1 + '_' + cm1 + '_' + m2 + '_' + cm2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l4',
          prompt: '<b>' + m1 + ' m ' + cm1 + ' cm + □ = ' + totM + ' m ' + totCm + ' cm</b>에서 □에 알맞은 길이는 얼마인가요?',
          speechText: m1 + '미터 ' + cm1 + '센티미터에 얼마를 더하면 ' + totM + '미터 ' + totCm + '센티미터가 될까요?',
          visual: {
            type: 'tape-overlap',
            mode: 'concat',
            labelA: m1 + ' m ' + cm1 + ' cm',
            labelB: '□',
            totalLabel: '전체 ' + totM + ' m ' + totCm + ' cm'
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '전체 길이에서 왼쪽 길이 ' + m1 + ' m ' + cm1 + ' cm를 빼면 □가 나와요.',
            'm: ' + totM + ' − ' + m1 + ' = ' + m2 + ' m',
            'cm: ' + totCm + ' − ' + cm1 + ' = ' + cm2 + ' cm이므로 ' + ans + '이에요.'
          ],
          explanation: totM + ' m ' + totCm + ' cm − ' + m1 + ' m ' + cm1 + ' cm = ' + ans + '입니다.',
          parentTip: '전체와 부분의 관계를 이용해 길이의 빈칸을 역산하는 연습입니다.'
        };
      }
    }
  ]);
})(window);
