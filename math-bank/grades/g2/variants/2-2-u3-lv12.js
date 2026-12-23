/* =========================================================
   grades/g2/variants/2-2-u3-lv12.js · 2학년 2학기 3단원 [길이 재기 (m·cm)] 변형·오개념·PDF전용 Lv.1~2 (15종)
   - 공용 10종(인과형 오개념 8종 + 변형 2종) + PDF전용(paperOnly) 5종 (선 잇기 2 · 서술형 3)
   - 단순 계산 회귀 가짜 오개념 제거 → 자리맞춤·0-함정·눈금 0 미정렬·어림 반례 진단형으로 구성
   - 선행·표현 금지: mm, km, 소수, ×·÷ 기호, UI 버튼 문구 절대 금지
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
    /* ==================== Lv.1 변형·오개념·PDF전용 (7종) ==================== */
    {
      id: 'u22_3_v1_misc_zero_cm_why',
      lessonIds: ['2-2-u3-l1'],
      level: 1,
      family: 'f_unit_conv',
      misconception: true,
      misconceptionCode: 'MCM_ZERO_CM_DROP_WHY',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const m = rng.int(3, 9);
        const cm = rng.int(2, 9);
        const wrong = m * 10 + cm;
        const right = m * 100 + cm;
        const ans = m + ' m는 ' + (m * 100) + ' cm인데 십의 자리 0을 빠뜨림';
        return {
          fp: 'u22_3_v1_zcmw_' + m + '_' + cm,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          prompt: H.withJosa(name, '이/가') + ' <b>' + m + ' m ' + cm + ' cm</b>를 <b>' + wrong + ' cm</b>라고 잘못 나타냈습니다. 틀린 까닭으로 알맞은 것은?',
          visual: { type: 'formula-card', html: '<b>' + m + ' m ' + cm + ' cm</b> &nbsp;≠&nbsp; <b>' + wrong + ' cm</b> (?)' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '1 m는 10 cm인데 숫자를 거꾸로 적음',
            cm + ' cm를 ' + (cm * 10) + ' cm로 잘못 바꿈',
            'm와 cm의 순서를 서로 바꾸어 적음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 답: ' + right + ' cm)',
          hints: [
            m + ' m는 ' + (m * 100) + ' cm예요.',
            (m * 100) + ' cm에 ' + cm + ' cm를 더하면 십의 자리가 비어 0을 써야 하므로 ' + right + ' cm예요.'
          ],
          explanation: m + ' m = ' + (m * 100) + ' cm이므로 십의 자리에 0을 넣어 ' + right + ' cm로 써야 합니다.',
          parentTip: '익힘 41쪽 5번(8 m 4 cm = 84 cm 오류) 원형입니다. 1 m = 100 cm임을 떠올려 십의 자리 0을 놓치지 않게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_v1_repr_compare_0trap',
      lessonIds: ['2-2-u3-l1'],
      level: 1,
      family: 'f_compare_len',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const m = rng.int(2, 6);
        const cm = rng.int(3, 9);
        const v1 = m * 100 + cm;
        const v2 = m * 100 + cm * 10;
        const askBigger = rng.bool();
        const ans = askBigger ? (v2 + ' cm') : (m + ' m ' + cm + ' cm');
        const other = askBigger ? (m + ' m ' + cm + ' cm') : (v2 + ' cm');
        return {
          fp: 'u22_3_v1_cmp0_' + m + '_' + cm + '_' + (askBigger ? 'B' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          prompt: '두 길이 중에서 더 <b>' + (askBigger ? '긴' : '짧은') + '</b> 쪽은 어느 것인가요?',
          visual: { type: 'compare-box', left: m + ' m ' + cm + ' cm', right: v2 + ' cm' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [other, '두 길이가 같다', '비교할 수 없다']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '단위를 모두 cm로 바꾸어 비교해 보세요.',
            m + ' m ' + cm + ' cm = ' + v1 + ' cm예요.'
          ],
          explanation: m + ' m ' + cm + ' cm = ' + v1 + ' cm이고 ' + v1 + ' < ' + v2 + '이므로 더 ' + (askBigger ? '긴' : '짧은') + ' 쪽은 ' + ans + '입니다.',
          parentTip: '2 m 5 cm와 250 cm가 같다고 착각하는 오개념을 cm 통일로 교정해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_v1_misc_unit_why',
      lessonIds: ['2-2-u3-l1', '2-2-u3-l5'],
      level: 1,
      family: 'f_unit_sense',
      misconception: true,
      misconceptionCode: 'MCM_UNIT_SWAP_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const items = [
          { fp: 'door', obj: '교실 출입문의 높이', wrong: '약 200 m', right: '약 200 cm (2 m)', ans: '200 m는 아주 큰 건물보다 높아서 200 cm가 알맞음', why: '교실 문 높이는 약 2 m = 200 cm예요.' },
          { fp: 'case', obj: '필통의 가로 길이', wrong: '약 15 m', right: '약 15 cm', ans: '15 m는 버스보다 길어서 15 cm가 알맞음', why: '필통은 손에 쥘 수 있는 작은 물건이므로 약 15 cm예요.' },
          { fp: 'board', obj: '교실 칠판의 가로 길이', wrong: '약 3 cm', right: '약 3 m', ans: '3 cm는 손가락 마디만 해서 3 m가 알맞음', why: '교실 칠판은 어른 양팔을 여러 번 벌린 약 3 m예요.' }
        ];
        const sc = rng.pick(items);
        return {
          fp: 'u22_3_v1_muw_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l5',
          prompt: H.withJosa(name, '이/가') + ' <b>' + sc.obj + '</b>' + ko.j(sc.obj, '을/를') + ' <b>' + sc.wrong + '</b>라고 잘못 적었습니다. 틀린 까닭으로 알맞은 것은?',
          visual: { type: 'clue-box', title: name + '의 기록 살펴보기', clues: ['대상: <b>' + sc.obj + '</b>', '적은 길이: <b>' + sc.wrong + '</b>'] },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.ans, [
            '1 m는 10 cm와 같아서 숫자가 너무 큼',
            '길이는 언제나 cm로만 써야 해서',
            '길이는 언제나 m로만 써야 해서'
          ]),
          answer: sc.ans,
          answerDisplay: sc.ans + ' (' + sc.right + ')',
          hints: [
            '1 m = 100 cm임을 떠올리며 ' + sc.wrong + '의 실제 크기를 상상해 보세요.',
            sc.why
          ],
          explanation: sc.why + ' 따라서 ‘' + sc.ans + '’가 알맞습니다.',
          parentTip: '익힘 41쪽 4번 연계입니다. 단위를 잘못 붙였을 때 실제 크기가 어떻게 달라지는지 상상해 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_v1_misc_ruler_zero_why',
      lessonIds: ['2-2-u3-l2'],
      level: 1,
      family: 'f_ruler_zero_err',
      misconception: true,
      misconceptionCode: 'ZOOM_RULER_START_NONZERO',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const errStart = rng.pick([1, 2]);
        const endVal = rng.pick([140, 150, 160, 170]);
        const ans = '물건의 한쪽 끝을 줄자의 눈금 0에 맞추지 않음';
        return {
          fp: 'u22_3_v1_rzw_' + errStart + '_' + endVal,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l2',
          prompt: H.withJosa(name, '이/가') + ' 책상의 길이를 줄자로 재고 <b>' + endVal + ' cm</b>라고 말했습니다. 잘못 잰 까닭으로 알맞은 것은?',
          visual: {
            type: 'ruler-measure',
            mode: 'zoom-meter',
            errorStartVal: errStart,
            endVal: endVal,
            objLabel: '책상',
            objColor: '#FB923C',
            objStroke: '#C2410C'
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '줄자가 너무 길어서 눈금을 못 읽음',
            '1 m는 100 cm보다 짧기 때문',
            '오른쪽 끝 눈금 ' + ko.w(endVal, '을/를') + ' 거꾸로 읽음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (눈금 ' + errStart + '에서 시작함)',
          hints: [
            '책상의 왼쪽 끝이 줄자의 어느 눈금에 놓여 있는지 확인해 보세요.',
            '눈금 0이 아니라 눈금 ' + errStart + '에서 시작했으므로 끝 눈금 ' + ko.w(endVal, '을/를') + ' 그대로 읽으면 틀려요.'
          ],
          explanation: '책상의 한쪽 끝을 줄자의 눈금 0이 아니라 눈금 ' + errStart + '에 맞추었기 때문에 잘못 잰 것입니다.',
          parentTip: '익힘 43쪽 4번 원형입니다. 줄자의 시작점이 눈금 0에 맞았는지 먼저 확인하는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u22_3_p1_match_same_len',
      lessonIds: ['2-2-u3-l1'],
      level: 1,
      family: 'f_unit_conv',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const m = rng.int(2, 7);
        const c1 = rng.pick([5, 6, 8]);
        const c2 = c1 * 10;
        const c3 = c2 + rng.pick([3, 5, 7]);
        const pairs = [
          { left: (m * 100 + c3) + ' cm', right: m + ' m ' + c3 + ' cm' },
          { left: (m * 100 + c1) + ' cm', right: m + ' m ' + c1 + ' cm' },
          { left: (m * 100 + c2) + ' cm', right: m + ' m ' + c2 + ' cm' }
        ];
        const leftList = pairs.map(function (p) { return p.left; });
        let rightList = rng.shuffle(pairs.map(function (p) { return p.right; }));
        if (pairs.every(function (p, i) { return rightList[i] === p.right; })) {
          rightList = rightList.slice(1).concat([rightList[0]]);
        }
        const ansText = pairs.map(function (p) { return p.left + ' = ' + p.right; }).join(', ');
        return {
          fp: 'u22_3_p1_msl_' + m + '_' + c1 + '_' + c3,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          paperOnly: true,
          sourceTag: '익힘 40쪽 원형 · PDF 선 잇기',
          prompt: '<b>같은 길이</b>를 나타내는 것끼리 <b>선으로 이어 보세요</b>.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 100 cm = 1 m를 이용해 같은 길이끼리 연필로 이어 보세요.',
          answer: ansText,
          answerDisplay: ansText,
          hints: [
            (m * 100 + c1) + ' cm와 ' + (m * 100 + c2) + ' cm의 십의 자리·일의 자리 0 위치를 구별해 보세요.'
          ],
          explanation: ansText + '로 연결하면 바릅니다.',
          scoringCriteria: '3쌍을 모두 알맞게 선으로 이었으면 정답',
          parentTip: '익힘 40쪽 2번(365/305/360 cm 선 잇기) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_3_p1_write_wrong_conv',
      lessonIds: ['2-2-u3-l1'],
      level: 1,
      family: 'f_unit_conv',
      paperOnly: true,
      misconception: true,
      misconceptionCode: 'MCM_ZERO_CM_WRITE',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 2);
        const okM = rng.int(3, 6), okCm = rng.int(12, 48);
        const badM = rng.int(5, 9), badCm = rng.int(3, 8);
        const wrongCm = badM * 10 + badCm;
        const rightCm = badM * 100 + badCm;
        const swap = rng.bool();
        const clues = swap
          ? [
              '<b>' + names[0] + '</b>: ' + badM + ' m ' + badCm + ' cm는 ' + wrongCm + ' cm로 나타낼 수 있어.',
              '<b>' + names[1] + '</b>: ' + okM + ' m ' + okCm + ' cm는 ' + (okM * 100 + okCm) + ' cm로 나타낼 수 있어.'
            ]
          : [
              '<b>' + names[0] + '</b>: ' + okM + ' m ' + okCm + ' cm는 ' + (okM * 100 + okCm) + ' cm로 나타낼 수 있어.',
              '<b>' + names[1] + '</b>: ' + badM + ' m ' + badCm + ' cm는 ' + wrongCm + ' cm로 나타낼 수 있어.'
            ];
        const wrongName = swap ? names[0] : names[1];
        return {
          fp: 'u22_3_p1_wwc_' + badM + '_' + badCm + '_' + (swap ? '0' : '1'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          paperOnly: true,
          sourceTag: '익힘 41쪽 원형 · PDF 고쳐 쓰기',
          prompt: '두 친구의 말 중 길이를 <b>잘못 나타낸 친구</b>를 찾고, <b>바르게 고친 cm와 까닭</b>을 써 보세요.',
          visual: { type: 'clue-box', title: '두 친구의 길이 바꾸기', clues: clues },
          inputType: 'paper-write',
          needsAnswerBox: true,
          answerPrefix: '바르게 고치기:',
          answerUnit: 'cm',
          writeLines: 2,
          writeLabel: '잘못 나타낸 친구와 까닭',
          answer: String(rightCm),
          answerDisplay: wrongName + ' / ' + rightCm + ' cm (' + badM + ' m = ' + (badM * 100) + ' cm이므로 ' + (badM * 100) + ' + ' + badCm + ' = ' + rightCm + ' cm)',
          hints: [
            badM + ' m는 ' + (badM * 100) + ' cm예요.',
            wrongName + '의 말을 ' + rightCm + ' cm로 고쳐 쓰고 까닭을 적어 보세요.'
          ],
          explanation: badM + ' m ' + badCm + ' cm는 ' + (badM * 100) + ' cm + ' + badCm + ' cm = ' + rightCm + ' cm입니다.',
          scoringCriteria: '잘못 말한 친구(' + wrongName + ') 지목 + ' + rightCm + ' cm 바르게 기재 시 정답',
          parentTip: '익힘 41쪽 5번(잘못 나타낸 것 찾아 바르게 고쳐 쓰기) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_3_p1_write_ruler_zero_why',
      lessonIds: ['2-2-u3-l2'],
      level: 1,
      family: 'f_ruler_zero_err',
      paperOnly: true,
      misconception: true,
      misconceptionCode: 'RULER_ZERO_EXPLAIN_WRITE',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const errStart = rng.pick([1, 2]);
        const endVal = rng.pick([140, 150, 160]);
        return {
          fp: 'u22_3_p1_wrzw_' + errStart + '_' + endVal,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l2',
          paperOnly: true,
          sourceTag: '익힘 43쪽 원형 · PDF 까닭 서술형',
          prompt: '책상의 길이를 줄자로 그림과 같이 재고 ' + endVal + ' cm라고 말했습니다. <b>길이를 잘못 잰 까닭</b>을 써 보세요.',
          visual: {
            type: 'ruler-measure',
            mode: 'zoom-meter',
            errorStartVal: errStart,
            endVal: endVal,
            objLabel: '책상',
            objColor: '#38BDF8',
            objStroke: '#0369A1'
          },
          inputType: 'paper-write',
          writeLines: 2,
          writeLabel: '길이를 잘못 잰 까닭',
          answer: '책상의 한쪽 끝을 줄자의 눈금 0에 맞추지 않았기 때문입니다.',
          answerDisplay: '예시: 책상의 한쪽 끝을 줄자의 눈금 0에 맞추지 않고 눈금 ' + errStart + '에 맞추었기 때문입니다.',
          hints: [
            '책상의 왼쪽 끝이 줄자의 눈금 0에 맞추어져 있는지 살펴보세요.'
          ],
          explanation: '자로 길이를 잴 때는 물건의 한쪽 끝을 반드시 눈금 0에 맞추어야 합니다.',
          scoringCriteria: '“눈금 0에 맞추지 않았다 / 눈금 ' + errStart + '에서 시작했다” 취지 포함 시 정답',
          parentTip: '익힘 43쪽 4번 의사소통 원형입니다. 아이가 ‘눈금 0 맞추기’ 원칙을 직접 문장으로 써 보게 해 주세요.'
        };
      }
    },

    /* ==================== Lv.2 변형·오개념·PDF전용 (7종) ==================== */
    {
      id: 'u22_3_v2_misc_align_1digit_cm',
      lessonIds: ['2-2-u3-l3', '2-2-u3-l4'],
      level: 2,
      family: 'f_add_mcm_basic',
      misconception: true,
      misconceptionCode: 'MCM_CM_1DIGIT_ALIGN_ERR',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const isAdd = lid === '2-2-u3-l3' ? true : (lid === '2-2-u3-l4' ? false : rng.bool());
        const name = H.pickName(rng);
        let m1, cm1, m2, cm2, rightM, rightCm, wrongM, wrongCm, op;
        if (isAdd) {
          m1 = rng.int(2, 5);
          m2 = rng.int(1, 4);
          cm1 = rng.int(2, 4) * 10 + rng.int(1, 4);
          cm2 = rng.int(3, 5);
          rightM = m1 + m2;
          rightCm = cm1 + cm2;
          wrongM = rightM;
          wrongCm = cm1 + cm2 * 10;
          op = '+';
        } else {
          m2 = rng.int(1, 3);
          m1 = m2 + rng.int(2, 4);
          cm2 = rng.int(3, 5);
          cm1 = rng.int(cm2 + 1, 8) * 10 + rng.int(cm2 + 1, 9);
          rightM = m1 - m2;
          rightCm = cm1 - cm2;
          wrongM = rightM;
          wrongCm = cm1 - cm2 * 10;
          op = '−';
        }
        const ans = cm2 + ' cm를 cm의 일의 자리가 아니라 십의 자리에 맞춤';
        return {
          fp: 'u22_3_v2_a1d_' + (isAdd ? 'a' : 's') + '_' + m1 + '_' + cm1 + '_' + m2 + '_' + cm2,
          lessonId: lid || (isAdd ? '2-2-u3-l3' : '2-2-u3-l4'),
          prompt: H.withJosa(name, '이/가') + ' 길이 세로셈을 잘못 계산했습니다. <b>틀린 까닭</b>으로 알맞은 것을 고르세요.',
          visual: {
            type: 'tape-split-calc',
            mode: 'vcalc-error',
            op: op,
            m1: m1, cm1: cm1, m2: m2, cm2: cm2,
            wrongM: wrongM, wrongCm: wrongCm,
            errKind: 'align1Digit',
            title: name + '의 풀이'
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            'm끼리 더하기와 빼기를 거꾸로 계산함',
            '100 cm를 1 m로 받아올림하지 않음',
            '자리를 바르게 맞추어 계산이 맞음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 답: ' + rightM + ' m ' + rightCm + ' cm)',
          hints: [
            cm2 + ' cm는 한 자리 수이므로 ' + cm1 + ' cm의 일의 자리 아래에 맞추어 써야 해요.',
            '그림에서는 ' + ko.w(cm2, '을/를') + ' 십의 자리 아래에 잘못 맞추어 ' + (cm2 * 10) + ' cm처럼 계산했어요.'
          ],
          explanation: cm2 + ' cm를 일의 자리에 맞추어야 하므로 바른 답은 ' + rightM + ' m ' + rightCm + ' cm입니다.',
          parentTip: '교과서 71·73쪽과 익힘 44·46쪽의 한 자리 cm(05 cm, 09 cm, 04 cm) 세로셈 자리맞춤 오류를 진단합니다.'
        };
      }
    },
    {
      id: 'u22_3_v2_misc_edge_zero_tape',
      lessonIds: ['2-2-u3-l2'],
      level: 2,
      family: 'f_ruler_zero_err',
      misconception: true,
      misconceptionCode: 'RULER_EDGE_ZERO_22',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const len = rng.int(6, 10);
        const ans = '색테이프의 한쪽 끝을 자의 눈금 0이 아니라 맨 끝에 맞춤';
        return {
          fp: 'u22_3_v2_ezt_' + len,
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
          choices: H.buildConceptChoices(rng, ans, [
            '색테이프가 자보다 너무 길어서',
            '1 m는 100 cm이기 때문에',
            '색테이프를 눈금 1에서 시작해 재어서'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '색테이프의 왼쪽 끝이 놓인 곳을 자세히 살펴보세요.',
            '자의 맨 끝 여백과 눈금 0은 서로 다른 위치에 있어요!'
          ],
          explanation: '자로 길이를 잴 때는 자의 맨 끝이 아니라 반드시 눈금 0에 맞추어야 합니다.',
          parentTip: '눈금 0과 자의 맨 끝 여백을 구별하는 측정 기본 원칙을 다시 점검해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_v2_blank_unit_add',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 2,
      family: 'f_bar_cut',
      patternType: 'blank-shift',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const m1 = rng.int(1, 3), cm1 = rng.int(20, 55);
        const m2 = rng.int(1, 3), cm2 = rng.int(15, 35);
        const totM = m1 + m2, totCm = cm1 + cm2;
        const ans = m2 + ' m ' + cm2 + ' cm';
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
          choices: H.buildConceptChoices(rng, ans, [
            (m2 + 1) + ' m ' + cm2 + ' cm',
            m2 + ' m ' + (cm2 + 10) + ' cm',
            totM + ' m ' + totCm + ' cm'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '전체 길이에서 왼쪽 길이 ' + m1 + ' m ' + cm1 + ' cm를 빼면 □가 나와요.',
            'm: ' + totM + ' − ' + m1 + ' = ' + m2 + ' m, cm: ' + totCm + ' − ' + cm1 + ' = ' + cm2 + ' cm'
          ],
          explanation: totM + ' m ' + totCm + ' cm − ' + m1 + ' m ' + cm1 + ' cm = ' + ans + '입니다.',
          parentTip: '전체와 부분의 관계를 이용해 길이의 빈칸을 거꾸로 구하는 연습입니다.'
        };
      }
    },
    {
      id: 'u22_3_v2_misc_body_ref_wrong',
      lessonIds: ['2-2-u3-l5'],
      level: 2,
      family: 'f_est_body_1m',
      misconception: true,
      misconceptionCode: 'BODY_1M_PART_ERR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 3);
        const badIdx = rng.int(0, 2);
        const okList = [
          '양팔을 옆으로 활짝 벌린 길이가 약 1 m야.',
          '크게 두 걸음 걸은 길이가 약 1 m야.'
        ];
        const badStmt = rng.pick([
          '내 한 뼘의 길이가 약 1 m야.',
          '내 손가락 한 마디 길이가 약 1 m야.',
          '내 발바닥 길이가 약 1 m야.'
        ]);
        const okCopy = okList.slice();
        const clues = names.map(function (nm, i) {
          return '<b>' + nm + '</b>: “' + (i === badIdx ? badStmt : okCopy.pop()) + '”';
        });
        const ans = names[badIdx];
        return {
          fp: 'u22_3_v2_brw_' + badIdx + '_' + badStmt.slice(0, 6),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l5',
          prompt: '몸에서 길이가 <b>약 1 m</b>인 부분을 이야기하고 있습니다. <b>잘못 말한 친구</b>는 누구인가요?',
          visual: { type: 'clue-box', title: '내 몸에서 약 1 m 찾기', clues: clues },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, names.filter(function (nm) { return nm !== ans; }).concat(['모두 바르게 말함'])),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '1 m는 100 cm예요. 한 뼘(약 12 cm), 손가락 마디(약 2 cm), 발바닥(약 20 cm)은 1 m보다 훨씬 짧아요.',
            '잘못 말한 친구는 ' + H.withJosa(ans, '이에요/예요') + '.'
          ],
          explanation: H.withJosa(ans, '이/가') + ' 말한 부분은 1 m(100 cm)보다 훨씬 짧으므로 잘못 말했습니다.',
          parentTip: '익힘 50쪽 워밍업 원형입니다. 1 m가 100 cm임을 떠올려 신체 부위를 구별하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_v2_misc_10m_bag_trap',
      lessonIds: ['2-2-u3-l6'],
      level: 2,
      family: 'f_est_threshold',
      misconception: true,
      misconceptionCode: 'TEN_ITEMS_AS_10M_TRAP',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const ans = '책가방 1개가 1 m보다 훨씬 짧아 10개를 이어도 10 m가 안 됨';
        return {
          fp: 'u22_3_v2_10mbag',
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l6',
          prompt: H.withJosa(name, '이/가') + ' “책가방 10개를 한 줄로 이어 놓으면 10개니까 <b>10 m보다 길어!</b>”라고 잘못 말했습니다. 틀린 까닭으로 알맞은 것은?',
          visual: {
            type: 'clue-box',
            title: name + '의 생각 점검하기',
            clues: ['책가방 1개의 길이 ≈ <b>약 40 cm</b> (1 m보다 짧음)', '10 m = <b>1 m가 10번</b> 들어가는 길이']
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '책가방 1개가 2 m라서 10개면 20 m가 됨',
            '10 m는 10 cm와 똑같은 길이이기 때문',
            '물건을 10개 이어 놓으면 언제나 딱 10 m가 됨'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '책가방 1개는 약 40 cm로 1 m(100 cm)의 반보다도 짧아요.',
            '따라서 책가방 10개를 이어 놓아도 약 4 m 정도로 10 m보다 훨씬 짧아요.'
          ],
          explanation: '1 m보다 짧은 책가방 10개를 이어 놓아도 약 4 m이므로 10 m보다 짧습니다.',
          parentTip: '익힘 51쪽 4번의 대표 함정(‘10개 = 10 m’ 착각)을 기준 1 m 비교로 바로잡아 주세요.'
        };
      }
    },
    {
      id: 'u22_3_p2_write_est_1m_2m',
      lessonIds: ['2-2-u3-l5'],
      level: 2,
      family: 'f_est_body_1m',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        return {
          fp: 'u22_3_p2_we12',
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l5',
          paperOnly: true,
          sourceTag: '익힘 49쪽 원형 · PDF 주변 물건 찾기',
          prompt: '교실이나 집 주변에서 어림한 길이가 <b>약 1 m인 물건</b>과 <b>약 2 m인 물건</b>을 각각 1가지 이상 찾아 써 보세요.',
          visual: {
            type: 'info-table',
            headers: ['어림한 길이', '주변에서 찾은 물건 (예시 떠올리기)'],
            rows: [
              ['약 1 m', '( &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; )'],
              ['약 2 m', '( &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; )']
            ]
          },
          inputType: 'paper-write',
          writeLines: 2,
          writeLabel: '약 1 m 물건 / 약 2 m 물건',
          answer: '약 1 m: 책꽂이 긴 쪽, 야구 방망이 / 약 2 m: 방문 높이, 침대 긴 쪽, 소파',
          answerDisplay: '예시 — 약 1 m: 책꽂이·야구 방망이·책상 가로 / 약 2 m: 방문 높이·침대·소파 긴 쪽',
          hints: [
            '양팔을 벌린 길이(약 1 m)와 방문의 높이(약 2 m)를 떠올리며 주변 물건을 찾아보세요.'
          ],
          explanation: '약 1 m 물건은 책꽂이·야구 방망이 등, 약 2 m 물건은 방문 높이·침대 긴 쪽·소파 긴 쪽 등이 알맞습니다.',
          scoringCriteria: '약 1 m(70~130 cm 범위) 물건 1개 이상 + 약 2 m(160~240 cm 범위) 물건 1개 이상 기재 시 정답',
          parentTip: '익힘 49쪽 4번 원형입니다. 아이가 적은 물건을 실제로 줄자로 재어 비교해 보면 좋습니다.'
        };
      }
    },
    {
      id: 'u22_3_p2_match_ref_est',
      lessonIds: ['2-2-u3-l6'],
      level: 2,
      family: 'f_est_ref_obj',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const pairs = [
          { left: '야구 방망이의 길이', right: '약 1 m' },
          { left: '방문의 높이', right: '약 2 m' },
          { left: '축구 골대 긴 쪽 길이', right: '약 5 m' },
          { left: '버스의 길이', right: '약 10 m' }
        ];
        const leftList = pairs.map(function (p) { return p.left; });
        let rightList = rng.shuffle(pairs.map(function (p) { return p.right; }));
        if (pairs.every(function (p, i) { return rightList[i] === p.right; })) {
          rightList = rightList.slice(1).concat([rightList[0]]);
        }
        const ansText = pairs.map(function (p) { return p.left + ' - ' + p.right; }).join(', ');
        return {
          fp: 'u22_3_p2_mre',
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l6',
          paperOnly: true,
          sourceTag: '익힘 50쪽 원형 · PDF 기준 물건 선 잇기',
          prompt: '물건과 가장 알맞은 <b>어림 길이</b>를 <b>선으로 이어 보세요</b>.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 1 m, 2 m, 5 m, 10 m 기준 물건을 떠올리며 연필로 이어 보세요.',
          answer: ansText,
          answerDisplay: ansText,
          hints: [
            '가장 짧은 야구 방망이(약 1 m)와 가장 긴 버스(약 10 m)부터 먼저 이어 보세요.'
          ],
          explanation: ansText + '로 연결하면 바릅니다.',
          scoringCriteria: '4쌍을 모두 알맞게 선으로 이었으면 정답',
          parentTip: '익힘 50쪽 2번과 교과서 76쪽(축구 골대 약 5 m) 기준 물건들을 한 번에 정리합니다.'
        };
      }
    },
    {
      id: 'u22_3_v2_misc_ref_unit_scale_why',
      lessonIds: ['2-2-u3-l6'],
      level: 2,
      family: 'f_est_ref_obj',
      misconception: true,
      misconceptionCode: 'EST_REF_2M_AS_1M_ERR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const times = rng.pick([3, 4]);
        const realEst = times * 2;
        const ans = '기준인 방문 높이가 약 2 m이므로 1 m가 아니라 2 m씩 ' + times + '번 더해야 함';
        return {
          fp: 'u22_3_v2_rusw_' + times,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l6',
          sourceTag: '★개념 특화 · 기준 길이와 횟수 오개념',
          prompt: '높이가 <b>약 2 m</b>인 방문이 꼭 <b>' + times + '번</b> 들어가는 벽의 길이를 ' + H.withJosa(name, '이/가') + ' “' + times + '번 들어가니까 <b>약 ' + times + ' m</b>야!”라고 잘못 어림했습니다. 틀린 까닭은?',
          visual: {
            type: 'estimate-ref-bar',
            objLabel: '벽의 전체 길이',
            refLabel: '방문 약 2 m',
            shortRefLabel: '약 2 m',
            ratio: times,
            objColor: '#38BDF8',
            objStroke: '#0369A1',
            caption: '약 2 m 기준이 ' + times + '번 들어가는 길이'
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '방문의 높이가 약 10 m이기 때문',
            '어림할 때는 항상 횟수만 그대로 m로 적어야 해서',
            times + '번 들어가므로 바르게 어림함'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 어림: 약 ' + realEst + ' m)',
          hints: [
            '기준 1칸의 길이가 1 m가 아니라 약 2 m예요!',
            '2 m를 ' + times + '번 더하면 약 ' + realEst + ' m예요.'
          ],
          explanation: '기준 길이가 약 2 m이므로 ' + times + '번 들어가면 약 ' + realEst + ' m로 어림해야 합니다.',
          parentTip: '기준 물건의 길이가 1 m가 아닐 때(2 m, 5 m 등) 횟수만 그대로 읽는 오개념을 교정합니다.'
        };
      }
    }
  ]);
})(window);
