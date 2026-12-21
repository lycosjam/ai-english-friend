/* =========================================================
   grades/g2/variants/2-2-u3-lv12.js · 2학년 2학기 3단원 [길이 재기 (m·cm)] 변형·오개념 Lv.1~2 (8종)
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
          visual: { type: 'compare-box', left: m + ' m ' + cm + ' cm', right: v2 + ' cm' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '단위를 cm로 통일해서 비교하면 실수하지 않아요!',
            m + ' m ' + cm + ' cm = ' + v1 + ' cm예요.',
            v1 + ' cm와 ' + v2 + ' cm를 비교하면 더 ' + (askBigger ? '긴' : '짧은') + ' 쪽은 ' + ans + '예요.'
          ],
          explanation: m + ' m ' + cm + ' cm = ' + v1 + ' cm이고 ' + v1 + ' < ' + v2 + '이므로 더 ' + (askBigger ? '긴' : '짧은') + ' 쪽은 ' + ans + '입니다.',
          parentTip: '2 m 5 cm와 250 cm가 같다고 착각하는 오개념을 cm 통일로 교정해 주세요.'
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
          { obj: '교실 출입문의 높이', num: 2, ans: 'm', wrong: 'cm', why: '교실 문은 어른 키보다 크므로 약 2 m예요.', exp: '교실 출입문의 높이는 어른 키보다 크므로 2 m가 알맞습니다.' },
          { obj: '수학 교과서의 긴 쪽 길이', num: 28, ans: 'cm', wrong: 'm', why: '교과서가 28 m라면 아파트 건물 높이만큼 길어져요!', exp: '수학 교과서의 긴 쪽 길이는 손으로 들 수 있는 크기이므로 28 cm가 알맞습니다.' },
          { obj: '교실 칠판의 가로 길이', num: 4, ans: 'm', wrong: 'cm', why: '칠판이 4 cm라면 지우개만 한 크기가 돼요!', exp: '교실 칠판의 가로 길이는 어른 양팔을 여러 번 벌린 길이이므로 4 m가 알맞습니다.' },
          { obj: '필통의 가로 길이', num: 20, ans: 'cm', wrong: 'm', why: '필통은 약 20 cm가 알맞아요.', exp: '필통의 가로 길이는 손에 쥘 수 있는 크기이므로 20 cm가 알맞습니다.' }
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
          explanation: sc.exp,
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
        const cm1 = rng.int(55, 85), cm2 = rng.int(46, 75);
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
          visual: { type: 'unit-vcalc', op: '−', m1: m1, cm1: cm1, m2: m2, cm2: cm2 },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            cm1 + ' cm에서 ' + cm2 + ' cm를 뺄 수 없으므로 1 m를 100 cm로 받아내려요!',
            'cm: (100 + ' + cm1 + ') − ' + cm2 + ' = ' + ansCm + ' cm',
            'm: ' + (m1 - 1) + ' − ' + m2 + ' = ' + ansM + ' m이므로 ' + ans + '예요.'
          ],
          explanation: '1 m = 100 cm를 받아내리면 (' + (100 + cm1) + ' − ' + cm2 + ') cm = ' + ansCm + ' cm, (' + (m1 - 1) + ' − ' + m2 + ') m = ' + ansM + ' m이므로 ' + ans + '입니다.',
          parentTip: '길이 뺄셈에서 1 m를 10 cm로 착각하거나 m를 1 줄이지 않는 실수를 꼭 확인해 주세요.'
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
            'cm: ' + totCm + ' − ' + cm1 + ' = ' + cm2 + ' cm이므로 ' + ans + '예요.'
          ],
          explanation: totM + ' m ' + totCm + ' cm − ' + m1 + ' m ' + cm1 + ' cm = ' + ans + '입니다.',
          parentTip: '전체와 부분의 관계를 이용해 길이의 빈칸을 역산하는 연습입니다.'
        };
      }
    },
    {
      id: 'u22_3_v1_misc_ruler_zero_tape',
      lessonIds: ['2-2-u3-l2'],
      level: 1,
      misconception: true,
      misconceptionCode: 'RULER_ZERO_ALIGN_22',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const len = rng.int(6, 10);
        const ans = '색테이프의 한쪽 끝을 자의 눈금 0이 아니라 맨 끝에 맞추었기 때문입니다.';
        const choices = H.buildConceptChoices(rng, ans, [
          '색테이프가 너무 길기 때문입니다.',
          '1 m는 100 cm이기 때문입니다.',
          '색테이프의 오른쪽 끝이 눈금을 넘었기 때문입니다.'
        ]);
        return {
          fp: 'u22_3_v1_rzt_' + len,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l2',
          prompt: H.withJosa(name, '이/가') + ' 색테이프의 길이를 그림과 같이 자로 재고 <b>' + len + ' cm</b>라고 말했습니다. 잘못 잰 까닭은 무엇인가요?',
          visual: {
            type: 'ruler-error',
            mode: 'edge-zero',
            minVal: 0, maxVal: 12,
            startVal: 0, endVal: len,
            objShape: 'bar', objColor: '#F97316', objStroke: '#C2410C', objLabel: '색테이프'
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: '눈금 0이 아니라 자의 맨 끝에 맞추었기 때문',
          hints: [
            '색테이프의 왼쪽 끝이 놓인 곳을 자세히 살펴보세요.',
            '자의 맨 끝과 눈금 0은 서로 다른 위치에 있어요!',
            '눈금 0이 아니라 자의 맨 끝에 맞추어 재었기 때문에 틀렸어요.'
          ],
          explanation: '자로 길이를 잴 때는 물건의 한쪽 끝을 반드시 눈금 0에 맞추어야 합니다.',
          parentTip: '눈금 0과 자의 맨 끝을 구분해 맞추는 습관은 2학년 내내 꼭 점검해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_v2_repr_hoop_path_sum',
      lessonIds: ['2-2-u3-l3', '2-2-u3-l7'],
      level: 2,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a = rng.int(1, 3) * 100 + rng.pick([20, 35, 45, 60, 75]);
        let b = rng.int(1, 3) * 100 + rng.pick([15, 25, 40, 55, 65]);
        if ((a + b) % 100 === 0) b += 5;
        const sum = a + b;
        const ans = fmtLen(sum);
        const aCm = a % 100, bCm = b % 100;
        const aM = Math.floor(a / 100), bM = Math.floor(b / 100);
        const wrongNoCarry = (aCm + bCm >= 100) ? fmtLen((aM + bM) * 100 + ((aCm + bCm) % 100)) : fmtLen(sum + 100);
        const choices = H.buildConceptChoices(rng, ans, [
          wrongNoCarry,
          fmtLen(sum + 10),
          fmtLen(Math.max(100, sum - 10))
        ], [fmtLen(sum + 100), fmtLen(sum + 20)]);
        return {
          fp: 'u22_3_v2_hoop_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l3',
          prompt: '굴렁쇠를 출발점에서 반환점을 지나 도착점까지 굴렸습니다. 굴렁쇠를 굴린 <b>전체 거리</b>는 얼마인가요?',
          visual: {
            type: 'path-distance',
            mode: 'linear',
            nodes: ['출발점', '반환점', '도착점'],
            segments: [fmtLen(a), fmtLen(b)],
            totalLabel: '굴렁쇠를 굴린 전체 거리 = ?'
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '두 구간의 길이를 모두 더해야 전체 거리가 나와요.',
            'm끼리: ' + aM + ' + ' + bM + ' = ' + (aM + bM) + ' m, cm끼리: ' + aCm + ' + ' + bCm + ' = ' + (aCm + bCm) + ' cm',
            '전체 거리는 ' + ans + '예요.'
          ],
          explanation: fmtLen(a) + ' + ' + fmtLen(b) + ' = ' + ans + '입니다.',
          parentTip: '그림의 두 구간 거리를 더한 뒤 cm가 100을 넘으면 1 m로 받아올려 주세요.'
        };
      }
    }
  ]);
})(window);
