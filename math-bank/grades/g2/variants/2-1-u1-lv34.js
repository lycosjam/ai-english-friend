/* =========================================================
   grades/g2/variants/2-1-u1-lv34.js · 2학년 1학기 1단원 [세 자리 수] 변형·오개념·PDF전용 Lv.3~4 (13종)
   - 공용 11종(Lv.3 6 + Lv.4 5) + PDF전용(paperOnly) 2종(Lv.3 수 배열표 색칠 · 크기 비교 서술)
   - 인과형 오개념 진단(100 만들기 오류 · 10이 30개 환산 오류 · 10묶음 받아올림 오류 · 0 맨 앞 카드 함정 · 일의 자리 비교 오류)
   - 선행 금지: 곱셈·나눗셈 기호, 1000 초과 수 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  function read3D(n) {
    return (ko && typeof ko.readNumber === 'function') ? ko.readNumber(n) : String(n);
  }

  MathBank.helpers.registerVariants('2-1-u1', [
    /* ==================== Lv.3 응용변형·오개념·PDF전용 (8종) ==================== */
    {
      id: 'u21_1_v3_misc_100_make_why',
      lessonIds: ['2-1-u1-l1'],
      level: 3,
      family: 'f_make_100',
      misconception: true,
      misconceptionCode: 'MAKE100_ADD1_VS_ADD10_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const ask90 = rng.bool();
        if (ask90) {
          const ans = '90보다 1 큰 수는 91이고, 10이 1개(10) 더 있어야 100임';
          return {
            fp: 'u21_1_v3_m100w_90',
            lessonId: (ctx && ctx.lessonId) || '2-1-u1-l1',
            sourceTag: '★개념 특화 · 90+1 vs 90+10 오개념',
            prompt: H.withJosa(name, '이/가') + ' 10 모형 9개(90)에 <b>1 모형 1개</b>만 더하면 100이 된다고 잘못 말했습니다. 틀린 까닭은?',
            visual: { type: 'base10-3digit', h: 0, t: 9, o: 1, hideEmpty: true },
            inputType: 'choice',
            choices: H.buildConceptChoices(rng, ans, [
              '10 모형 9개는 이미 100이기 때문',
              '90보다 1 큰 수는 100이 맞음',
              '1 모형 1개를 빼야 100이 되기 때문'
            ]),
            answer: ans,
            answerDisplay: ans,
            hints: ['90에 1을 더하면 91이에요. 100이 되려면 10 모형 1개(10)가 더 필요해요!'],
            explanation: '90보다 1 큰 수는 91이고, 90보다 10 큰 수가 100입니다.',
            parentTip: '‘99보다 1 큰 수 = 100’과 ‘90보다 10 큰 수 = 100’을 혼동하는 오개념을 수 모형으로 진단합니다.'
          };
        }
        const ans = '1 모형 10개는 10 모형 1개와 같아 10이 모두 10개(100)임';
        return {
          fp: 'u21_1_v3_m100w_910',
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l1',
          sourceTag: '★개념 특화 · 10이 9개 + 1이 10개 오개념',
          prompt: H.withJosa(name, '이/가') + ' <b>10 모형 9개와 1 모형 10개</b>를 보고 100이 아니라 91이라고 잘못 말했습니다. 틀린 까닭은?',
          visual: { type: 'base10-3digit', h: 0, t: 9, o: 10, hideEmpty: true },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '1 모형 10개는 1과 같기 때문',
            '10 모형 9개는 9이기 때문',
            '바르게 말해서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['1 모형 10개를 묶으면 10 모형 1개가 되어, 10 모형이 모두 9 + 1 = 10개(100)가 돼요!'],
          explanation: '1 모형 10개 = 10 모형 1개이므로 10이 9 + 1 = 10개, 즉 100입니다.',
          parentTip: '10이 9개 + 1이 10개를 91로 착각하지 않도록 묶어 바꾸기 원리를 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_v3_misc_10s_to_100_why',
      lessonIds: ['2-1-u1-l2'],
      level: 3,
      family: 'f_ten_to_hundred',
      misconception: true,
      misconceptionCode: 'TENS_30_AS_30_ERR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const h = rng.pick([2, 3, 4, 5, 6]);
        const tCnt = h * 10;
        const rightVal = h * 100;
        const ans = '10이 10개이면 100이므로 ' + tCnt + '개는 ' + ko.w(tCnt, '이/가') + ' 아니라 ' + rightVal + '임';
        return {
          fp: 'u21_1_v3_t30w_' + h,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l2',
          sourceTag: '★개념 특화 · 10 묶음 몇백 환산 오개념',
          prompt: H.withJosa(name, '이/가') + ' <b>10 모형 ' + tCnt + '개</b>가 나타내는 수를 <b>' + tCnt + '</b>이라고 잘못 썼습니다. 틀린 까닭은?',
          visual: { type: 'formula-card', html: '<b>10이 ' + tCnt + '개</b> &nbsp;≠&nbsp; <b>' + tCnt + '</b> (?)' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '10이 10개이면 10이기 때문',
            '10 모형은 10개씩 묶을 수 없기 때문',
            '바르게 써서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['10이 10개 = 100이므로 10이 ' + tCnt + '개이면 100이 ' + h + '개인 ' + rightVal + '이에요!'],
          explanation: '10이 10개 = 100이므로 10이 ' + tCnt + '개는 ' + rightVal + '입니다.',
          parentTip: '10 모형 30개를 30으로 쓰는 대표 오개념을 10 묶음 = 100 원리로 교정합니다.'
        };
      }
    },
    {
      id: 'u21_1_v3_misc_regroup_error',
      lessonIds: ['2-1-u1-l3', '2-1-u1-l7'],
      level: 3,
      family: 'f_regroup_3d',
      misconception: true,
      misconceptionCode: 'REGROUP_10S_CONCAT_ERR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const h = rng.int(2, 6);
        const t = rng.int(12, 16);
        const o = rng.int(2, 8);
        const rightNum = h * 100 + t * 10 + o;
        const wrongNum = h * 100 + (t - 10) * 10 + o;
        const ans = '10이 10개를 100으로 안 올림';
        return {
          fp: 'u21_1_v3_mrg_' + h + '_' + t + '_' + o,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l3',
          prompt: H.withJosa(name, '이/가') + ' 그림의 수 모형을 보고 <b>' + wrongNum + '</b>' + ko.j(wrongNum, '이라고/라고') + ' 잘못 썼습니다. 틀린 까닭으로 알맞은 것은?',
          visual: { type: 'base10-3digit', h: h, t: t, o: o },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '1 모형 개수를 잘못 셈',
            '100 모형을 하나 더 셈',
            '일의 자리에 0을 빼먹음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 수: ' + rightNum + ')',
          hints: [
            '10 모형이 ' + t + '개나 있어요. 10 모형 10개는 100 모형 1개로 바꾸어야 해요.',
            '100 모형이 ' + (h + 1) + '개가 되어 바른 수는 ' + rightNum + '이에요.'
          ],
          explanation: '10 모형 ' + t + '개 중 10개를 100 모형 1개로 받아올림하지 않아 ' + wrongNum + '으로 잘못 썼습니다. 바른 수는 ' + rightNum + '입니다.',
          parentTip: '10이 10개 이상일 때 100으로 바꾸지 않고 일의 자리처럼 떼어 쓰는 대표 오개념을 진단합니다.'
        };
      }
    },
    {
      id: 'u21_1_v3_card_zero_min',
      lessonIds: ['2-1-u1-l6', '2-1-u1-l7'],
      level: 3,
      family: 'f_card_arrange',
      misconception: true,
      misconceptionCode: 'ZERO_LEADING_CARD_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const others = H.distinctInts(rng, 3, 2, 9).sort(function (a, b) { return a - b; });
        const cards = rng.shuffle([0, others[0], others[1], others[2]]);
        const rightAns = others[0] * 100 + others[1];
        const wrong0 = '0' + others[0] + others[1];
        const ans = '0은 백의 자리에 올 수 없음 · 바른 수 ' + rightAns;
        return {
          fp: 'u21_1_v3_czm_' + others.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          sourceTag: '★개념 특화 · 0 맨 앞 카드 오개념 진단',
          prompt: H.withJosa(name, '이/가') + ' 수 카드 4장 중 3장으로 가장 작은 세 자리 수를 만든다며 <b>' + wrong0 + '</b>' + ko.j(others[1], '이라고/라고') + ' 잘못 썼습니다. 틀린 까닭과 바른 수가 알맞게 짝지어진 것은?',
          visual: { type: 'digit-cards', cards: cards.map(String) },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '0은 백의 자리에 올 수 없음 · 바른 수 ' + (others[0] * 100 + others[1] * 10),
            '0은 아예 사용할 수 없음 · 바른 수 ' + (others[0] * 100 + others[1] * 10 + others[2]),
            '틀리지 않음 · 바른 수 ' + wrong0
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '0을 백의 자리에 놓으면 두 자리 수가 되어 세 자리 수가 아니에요!',
            '백의 자리에 ' + others[0] + ', 십의 자리에 0, 일의 자리에 ' + ko.w(others[1], '을/를') + ' 놓은 ' + ko.w(rightAns, '이/가') + ' 바른 답이에요.'
          ],
          explanation: '0은 백의 자리에 올 수 없으므로 백의 자리에 ' + others[0] + ', 십의 자리에 0, 일의 자리에 ' + ko.w(others[1], '을/를') + ' 놓은 ' + ko.w(rightAns, '이/가') + ' 가장 작은 세 자리 수입니다.',
          parentTip: '‘0을 맨 앞에 놓지 않기’와 ‘0을 십의 자리에 넣기’ 두 규칙을 원인 진단으로 함께 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_v3_compare_method_error',
      lessonIds: ['2-1-u1-l6'],
      level: 3,
      family: 'f_compare_two',
      misconception: true,
      misconceptionCode: 'COMPARE_ONES_FIRST_ERR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 3);
        const hLow = rng.int(3, 7);
        const a = hLow * 100 + rng.int(1, 3) * 10 + 9;
        const b = (hLow + 1) * 100 + rng.int(0, 2) * 10 + 1;
        const ans = names[0];
        const clues = rng.shuffle([
          '<b>' + names[0] + '</b>: 백의 자리부터 비교하면 ' + ko.w(b, '이/가') + ' 더 커.',
          '<b>' + names[1] + '</b>: 일의 자리가 9가 더 크니까 ' + ko.w(a, '이/가') + ' 더 커.',
          '<b>' + names[2] + '</b>: 숫자 합이 더 큰 ' + ko.w(a, '이/가') + ' 더 커.'
        ]);
        return {
          fp: 'u21_1_v3_cme_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          prompt: '두 수 <b>' + a + '</b>' + ko.j(a, '과/와') + ' <b>' + b + '</b>의 크기를 비교하는 대화를 읽고 <b>바르게 말한 친구</b>를 고르세요.',
          visual: { type: 'clue-box', title: '크기 비교 대화', clues: clues },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [names[1], names[2], '모두 틀림']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '세 자리 수의 크기는 언제나 가장 높은 자리인 백의 자리부터 비교해야 해요.',
            '백의 자리가 ' + (hLow + 1) + ' > ' + hLow + '이므로 ' + ko.w(b, '이/가') + ' 더 큽니다.'
          ],
          explanation: '세 자리 수는 백의 자리부터 비교해야 하므로 ' + ko.w(b, '이/가') + ' 더 크다고 말한 ' + H.withJosa(ans, '이/가') + ' 바르게 말했습니다.',
          parentTip: '일의 자리 숫자나 자릿수 합에 속지 않고 높은 자리부터 비교하는 원리를 짚어 주세요.'
        };
      }
    },
    {
      id: 'u21_1_v3_secret_cond_choice',
      lessonIds: ['2-1-u1-l6', '2-1-u1-l7'],
      level: 3,
      family: 'f_secret_3d',
      patternType: 'condition-filter',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const wantEven = rng.bool();
        const h = rng.int(4, 7);
        const low = h * 100 + 20;
        const high = h * 100 + 80;
        const t = rng.int(3, 6);
        const oPool = wantEven ? [2, 4, 6, 8] : [1, 3, 5, 7, 9];
        const o = rng.pick(oPool);
        const ans = h * 100 + t * 10 + o;
        const wrongParity = h * 100 + t * 10 + (wantEven ? (o === 8 ? 7 : o + 1) : (o === 9 ? 8 : o + 1));
        const wrongRange = h * 100 + 80 + o;
        const wrongTen = h * 100 + (t === 6 ? 5 : t + 1) * 10 + o;
        return {
          fp: 'u21_1_v3_scc_' + ans + '_' + (wantEven ? 'e' : 'o'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          prompt: '다음 세 가지 조건을 모두 만족하는 세 자리 수를 고르세요.',
          visual: {
            type: 'clue-box',
            title: '조건에 맞는 수 찾기',
            clues: [
              '<b>' + low + '</b>보다 크고 <b>' + high + '</b>보다 작은 수입니다.',
              '십의 자리 숫자는 <b>' + (t * 10) + '</b>' + ko.j(t * 10, '을/를') + ' 나타냅니다.',
              '일의 자리 숫자는 <b>' + (wantEven ? '짝수' : '홀수') + '</b>입니다.'
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, String(ans), [String(wrongParity), String(wrongRange), String(wrongTen)]),
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '십의 자리 숫자가 ' + t + '이고 ' + low + '~' + high + ' 사이에 있는 수를 먼저 골라 보세요.',
            '그중 일의 자리가 ' + (wantEven ? '짝수' : '홀수') + '인 수는 ' + ans + '이에요.'
          ],
          explanation: ko.w(low, '과/와') + ' ' + high + ' 사이이며 십의 자리가 ' + t + ', 일의 자리가 ' + (wantEven ? '짝수' : '홀수') + '인 수는 ' + ans + '입니다.',
          parentTip: '세 가지 조건을 하나씩 지워 가며 소거법으로 정답을 찾는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_1_p3_color_number_grid',
      lessonIds: ['2-1-u1-l4', '2-1-u1-l7'],
      level: 3,
      family: 'f_grid_filter',
      paperOnly: true,
      patternType: 'condition-filter',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const baseH = rng.pick([4, 5, 6, 7]);
        const start = baseH * 100 - 19;
        const rows = [];
        for (let r = 0; r < 3; r++) {
          const row = [];
          for (let c = 0; c < 10; c++) row.push(start + r * 10 + c);
          rows.push(row);
        }
        const oDigit = rng.int(1, 9);
        const ans = baseH * 100 + oDigit;
        const word = read3D(ans);
        return {
          fp: 'u21_1_p3_cng_' + baseH + '_' + oDigit,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l4',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 배열표 색칠',
          prompt: '수 배열표에서 <b>십의 자리 숫자가 0</b>인 수에 노란색(○), <b>일의 자리 숫자가 ' + oDigit + '</b>인 수에 파란색(△)을 표시하고, <b>두 표시가 모두 된 수</b>를 써 보세요.',
          visual: {
            type: 'number-grid-chart',
            title: start + ' ~ ' + (start + 29) + ' 수 배열표',
            cols: 10,
            rows: rows
          },
          inputType: 'paper-draw',
          needsAnswerBox: true,
          drawGuide: '※ 표에 ○와 △를 표시한 뒤 겹치는 수를 아래 답 칸에 적고 읽어 보세요.',
          answer: String(ans),
          answerDisplay: ans + ' (' + word + ')',
          hints: [
            '십의 자리 숫자가 0인 수는 ' + (baseH * 100) + '부터 ' + (baseH * 100 + 9) + '까지예요.',
            '그중 일의 자리 숫자가 ' + oDigit + '인 수는 ' + ans + '(' + word + ')예요.'
          ],
          explanation: '십의 자리 숫자가 0인 수(○)와 일의 자리 숫자가 ' + oDigit + '인 수(△)가 모두 겹치는 수는 ' + ans + '(' + word + ')입니다.',
          scoringCriteria: '표에 두 조건 표시 + 겹치는 수 ' + ans + ' 정확히 적었으면 정답',
          parentTip: '익힘 13쪽 5번 원형입니다. 아이가 700의 십의 자리도 0임을 찾는지 함께 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_p3_write_compare_why',
      lessonIds: ['2-1-u1-l6'],
      level: 3,
      family: 'f_compare_two',
      paperOnly: true,
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sameHundred = rng.bool();
        let a, b, reasonKey, sampleExp;
        if (sameHundred) {
          const h = rng.int(3, 8);
          const t1 = rng.int(2, 6);
          const t2 = t1 + rng.int(1, 3);
          a = h * 100 + t1 * 10 + rng.int(5, 9);
          b = h * 100 + t2 * 10 + rng.int(1, 4);
          if (rng.bool()) { const tmp = a; a = b; b = tmp; }
          const big = Math.max(a, b);
          reasonKey = '백의 자리(' + h + ')가 같아서 십의 자리를 비교했더니 ' + Math.max(t1, t2) + ' > ' + Math.min(t1, t2) + '이므로 ' + ko.w(big, '이/가') + ' 더 큽니다.';
          sampleExp = '백의 자리 숫자가 같으므로 십의 자리 숫자를 비교합니다.';
        } else {
          const h1 = rng.int(2, 7);
          const h2 = h1 + 1;
          a = h1 * 100 + rng.int(70, 98);
          b = h2 * 100 + rng.int(10, 35);
          if (rng.bool()) { const tmp = a; a = b; b = tmp; }
          const big = Math.max(a, b);
          reasonKey = '백의 자리 숫자를 비교하면 ' + h2 + ' > ' + h1 + '이므로 ' + ko.w(big, '이/가') + ' 더 큽니다.';
          sampleExp = '백의 자리 숫자가 큰 수가 더 큽니다.';
        }
        const bigNum = Math.max(a, b);
        const da = String(a).split('');
        const db = String(b).split('');
        return {
          fp: 'u21_1_p3_wcw_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          paperOnly: true,
          sourceTag: '교과서 원형 · PDF 비교 서술',
          prompt: '자릿값 표를 보고 두 수 <b>' + a + '</b>' + ko.j(a, '과/와') + ' <b>' + b + '</b> 중 <b>더 큰 수</b>를 쓰고, 그렇게 생각한 까닭을 설명해 보세요.',
          visual: {
            type: 'place-table-3d',
            rows: [{ digits: da }, { digits: db }]
          },
          inputType: 'paper-write',
          needsAnswerBox: true,
          answerPrefix: '더 큰 수:',
          writeLines: 2,
          writeLabel: '크기를 비교한 까닭',
          answer: String(bigNum),
          answerDisplay: bigNum + ' (' + reasonKey + ')',
          hints: [
            '어느 자리부터 차례대로 비교했는지 문장으로 적어 보세요.',
            sampleExp
          ],
          explanation: reasonKey,
          scoringCriteria: '더 큰 수 ' + bigNum + ' + ' + (sameHundred ? '“백의 자리가 같아서 십의 자리를 비교”' : '“백의 자리 숫자가 더 크다”') + ' 취지 포함 시 정답',
          parentTip: '교과서 27쪽 2번 의사소통 활동의 서술형 원형입니다.'
        };
      }
    },

    /* ==================== Lv.4 ★심화변형 (5종) ==================== */
    {
      id: 'u21_1_v4_reverse_to_100',
      lessonIds: ['2-1-u1-l1', '2-1-u1-l7'],
      level: 4,
      family: 'f_reverse_100',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a = rng.int(2, 5);
        const b = rng.int(2, 8);
        const mid = 100 - b;
        const start = mid - a * 10;
        return {
          fp: 'u21_1_v4_rev100_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l1',
          sourceTag: '★심화 · 100 거꾸로 찾기',
          prompt: H.withJosa(name, '이/가') + ' 어떤 수(<b>★</b>)에서 <b>10씩 ' + a + '번</b> 뛰어 센 다음, 다시 <b>1씩 ' + b + '번</b> 뛰어 세었더니 <b>100</b>이 되었습니다. 처음 수 <b>★</b>은 얼마인가요?',
          visual: {
            type: 'formula-card',
            html: '<b>★</b> ➜ (10씩 ' + a + '번) ➜ □ ➜ (1씩 ' + b + '번) ➜ <b>100</b>'
          },
          inputType: 'keypad',
          answer: String(start),
          answerDisplay: String(start),
          hints: [
            '100에서 거꾸로 1씩 ' + b + '번 되돌아가면 ' + mid + '이에요.',
            mid + '에서 다시 거꾸로 10씩 ' + a + '번 되돌아가면 ' + start + '이에요.'
          ],
          explanation: '100 → (−' + b + ') ' + mid + ' → (−' + (a * 10) + ') ' + start + '이므로 처음 수 ★은 ' + start + '입니다.',
          parentTip: '거꾸로 풀기 전략을 익힌 뒤 ' + start + '에서 앞으로 세어 100이 되는지 검산해 보세요.'
        };
      }
    },
    {
      id: 'u21_1_v4_split_100_10_ways',
      lessonIds: ['2-1-u1-l2', '2-1-u1-l7'],
      level: 4,
      family: 'f_ways_100',
      patternType: 'case-count',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const goalH = rng.pick([4, 5, 6]);
        const goal = goalH * 100;
        const ways = goalH - 1;
        const list = [];
        for (let i = 1; i < goalH; i++) list.push('(100이 ' + i + '개+10이 ' + ((goalH - i) * 10) + '개)');
        return {
          fp: 'u21_1_v4_w100_' + goalH,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l2',
          sourceTag: '★심화 · 100·10 모형 조합 방법',
          prompt: '100 모형과 10 모형을 <b>모두 1개 이상씩</b> 사용하여 <b>' + goal + '</b>' + ko.j(goal, '을/를') + ' 나타내는 방법은 모두 몇 가지인가요?',
          visual: {
            type: 'clue-box',
            title: goal + ' 나타내기 조건',
            clues: [
              '<b>100 모형</b>과 <b>10 모형</b>을 둘 다 1개 이상 사용해요.',
              '10 모형 10개 = 100 모형 1개와 같아요.'
            ]
          },
          inputType: 'keypad',
          answerUnit: '가지',
          answer: String(ways),
          answerDisplay: ways + '가지',
          hints: [
            '100 모형 개수를 1개, 2개… 순서대로 정하고 나머지를 10 모형으로 채워 보세요.',
            list.join(', ') + '로 모두 ' + ways + '가지예요.'
          ],
          explanation: '가능한 조합은 ' + list.join(', ') + '이므로 모두 ' + ways + '가지입니다.',
          parentTip: '큰 단위(100 모형) 개수를 기준으로 빠짐없이 세는 체계적 경우의 수 훈련입니다.'
        };
      }
    },
    {
      id: 'u21_1_v4_digit_swap_diff',
      lessonIds: ['2-1-u1-l6', '2-1-u1-l7'],
      level: 4,
      family: 'f_digit_swap',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const bigger = rng.bool();
        const small = rng.int(2, 7);
        const large = small + 1;
        const o = rng.int(1, 9);
        const orig = bigger ? (small * 100 + large * 10 + o) : (large * 100 + small * 10 + o);
        const swapped = bigger ? (large * 100 + small * 10 + o) : (small * 100 + large * 10 + o);
        const sumHT = small + large;
        return {
          fp: 'u21_1_v4_swp_' + orig + '_' + (bigger ? 'b' : 's'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          prompt: '다음 단서를 모두 만족하는 <b>원래 세 자리 수</b>를 구해 보세요.',
          visual: {
            type: 'clue-box',
            title: '자리 바꾼 수 추론',
            clues: [
              '백의 자리 숫자와 십의 자리 숫자의 합은 <b>' + sumHT + '</b>이고, 두 숫자의 차이는 <b>1</b>입니다.',
              '일의 자리 숫자는 <b>' + o + '</b>입니다.',
              '백의 자리와 십의 자리 숫자를 서로 바꾸면 원래 수보다 <b>' + (bigger ? '더 큰 수' : '더 작은 수') + '</b>가 됩니다.'
            ]
          },
          inputType: 'keypad',
          answer: String(orig),
          answerDisplay: String(orig) + ' (바꾼 수: ' + swapped + ')',
          hints: [
            '합이 ' + sumHT + '이고 차이가 1인 두 숫자는 ' + ko.w(small, '과/와') + ' ' + large + '예요.',
            '자리를 바꾸었을 때 ' + (bigger ? '더 커지려면 원래 백의 자리가 더 작은 ' + small : '더 작아지려면 원래 백의 자리가 더 큰 ' + large) + '이어야 해요.'
          ],
          explanation: '두 숫자는 ' + small + ', ' + large + '이고 자리를 바꾸면 ' + (bigger ? '커지므로' : '작아지므로') + ' 원래 수는 ' + orig + '입니다.',
          parentTip: '합과 차가 주어진 두 숫자를 먼저 찾은 뒤 대소 조건으로 자리를 확정하는 경시 입문 유형입니다.'
        };
      }
    },
    {
      id: 'u21_1_v4_closest_to_target',
      lessonIds: ['2-1-u1-l6', '2-1-u1-l7'],
      level: 4,
      family: 'f_near_hundred',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const target = rng.pick([400, 500, 600, 700]);
        const dBest = rng.int(6, 14);
        const bestSign = rng.bool() ? 1 : -1;
        const best = target + bestSign * dBest;
        const d2 = dBest + rng.int(5, 11);
        const w1 = target - bestSign * d2;
        const w2 = target + rng.int(22, 38);
        const w3 = target - rng.int(24, 42);
        return {
          fp: 'u21_1_v4_ctt_' + target + '_' + best,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          prompt: '수직선을 참고하여 네 수 중에서 <b>' + target + '에 가장 가까운 수</b>를 고르세요.',
          visual: {
            type: 'number-line',
            ticks: [
              { label: String(target - 100) },
              { label: String(target - 50) },
              { label: String(target), highlight: true },
              { label: String(target + 50) },
              { label: String(target + 100) }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, String(best), [String(w1), String(w2), String(w3)]),
          answer: String(best),
          answerDisplay: String(best) + ' (차이 ' + dBest + ')',
          hints: [
            target + '보다 큰 수와 작은 수 모두 ' + target + '과의 거리를 비교해 보세요.',
            ko.w(best, '은/는') + ' ' + ko.w(target, '과/와') + ' ' + dBest + '만큼, ' + ko.w(w1, '은/는') + ' ' + d2 + '만큼 떨어져 있어요.'
          ],
          explanation: target + '과의 거리가 ' + dBest + '로 가장 작은 수는 ' + best + '입니다.',
          parentTip: '기준 수보다 작더라도 거리가 더 가까우면 가장 가까운 수임을 수직선 위에서 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_v4_backward_multi_skip',
      lessonIds: ['2-1-u1-l5', '2-1-u1-l7'],
      level: 4,
      family: 'f_skip_multi_step',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const start = rng.int(2, 5) * 100 + rng.int(1, 5) * 10 + rng.int(1, 9);
        const addH = rng.int(2, 3);
        const addT = rng.int(2, 4);
        const mid = start + addH * 100;
        const end = mid + addT * 10;
        if (end > 999) return null;
        return {
          fp: 'u21_1_v4_bms_' + start + '_' + addH + '_' + addT,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l5',
          prompt: '어떤 세 자리 수(<b>★</b>)에서 <b>100씩 ' + addH + '번</b> 뛰어 세고, 다시 <b>10씩 ' + addT + '번</b> 뛰어 세었더니 <b>' + end + '</b>' + ko.j(end, '이/가') + ' 되었습니다. 처음 수 <b>★</b>은 얼마인가요?',
          visual: {
            type: 'number-line',
            ticks: [
              { blank: true, placeholder: '★', highlight: true },
              { label: '?' },
              { label: String(end), highlight: true }
            ],
            jumps: [
              { fromIdx: 0, toIdx: 1, label: '100씩 ' + addH + '번' },
              { fromIdx: 1, toIdx: 2, label: '10씩 ' + addT + '번' }
            ]
          },
          inputType: 'keypad',
          answer: String(start),
          answerDisplay: String(start),
          hints: [
            end + '에서 거꾸로 10씩 ' + addT + '번 되돌아가면 ' + mid + '이에요.',
            mid + '에서 다시 거꾸로 100씩 ' + addH + '번 되돌아가면 ' + start + '이에요.'
          ],
          explanation: end + '에서 거꾸로 10씩 ' + addT + '번(' + mid + '), 다시 100씩 ' + addH + '번 되돌아가면 처음 수 ★은 ' + start + '입니다.',
          parentTip: '마지막 결과에서 거꾸로 10씩, 100씩 차례대로 되돌아가는 2단계 역추론 심화 문항입니다.'
        };
      }
    }
  ]);
})(window);
