/* =========================================================
   grades/g1/variants/1-1-u5-lv34.js · 1학년 1학기 5단원 [50까지의 수] 인과형 오개념·심화·PDF전용 Lv.3~4 (19종)
   - Lv.3 인과형 오개념 8종(전 차시 1종씩) + 응용변형 2종 + PDF 서술형 1종 = 11종
   - Lv.4 차시별 심화 8종(전 차시 1종씩 · 전원 고유 family)
   - 선행 금지: 50 초과 수, >, <, 부등호, 수직선, 십의 자리·일의 자리, 한자어·고유어, 두 자리 덧뺄셈식, ×·÷ 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  MathBank.helpers.registerVariants('1-1-u5', [
    /* ==================== Lv.3 인과형 오개념 · 응용변형 · PDF (11종) ==================== */
    {
      id: 'u11_5_v3_l1_misc_read_write_10',
      lessonIds: ['1-1-u5-l1'],
      level: 3,
      family: 'f_err10',
      misconception: true,
      misconceptionCode: 'READ_10_AS_ILYEONG_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const mode = rng.pick(['read', 'count']);
        if (mode === 'read') {
          const ans = '10은 ‘일영’이 아니라 ‘십’ 또는 ‘열’이라고 읽어야 해서';
          return {
            fp: 'u11_5_v3_rw10_r',
            lessonId: (ctx && ctx.lessonId) || '1-1-u5-l1',
            sourceTag: '★개념 특화 · 10 읽기 오류 진단',
            prompt: H.withJosa(name, '이/가') + ' 10칸 틀이 가득 찬 것을 보고 <b>‘일영’</b>이라고 잘못 읽었습니다. 틀린 까닭으로 알맞은 것은?',
            speechText: H.withJosa(name, '이/가') + ' 그림의 틀이 가득 찬 것을 보고 ‘일영’이라고 잘못 읽었습니다. 틀린 까닭으로 알맞은 것은?',
            visual: { type: 'ten-frame', filled: 10, total: 10, kind: 'apple' },
            inputType: 'choice',
            choices: H.buildConceptChoices(rng, ans, [
              '10칸 틀에 들어 있는 개수가 9개뿐이어서',
              '10은 숫자로 쓸 수 없는 수이기 때문',
              '바르게 읽어서 틀린 곳이 없음'
            ]),
            answer: ans,
            answerDisplay: ans,
            hints: [
              '9보다 1만큼 더 큰 수 10은 숫자 하나씩 떼어 읽지 않아요.',
              '10은 ‘십’ 또는 ‘열’이라고 읽어요.'
            ],
            explanation: '10은 숫자 1과 0을 따로 떼어 ‘일영’으로 읽지 않고 ‘십’ 또는 ‘열’이라고 읽습니다.',
            parentTip: '10을 ‘일영’으로 떼어 읽는 1차시 대표 오개념의 원인을 스스로 짚어 보게 해 주세요.'
          };
        }
        const ans = '9보다 1만큼 더 큰 수는 10인데 1개를 빠뜨려 9라고 셈';
        return {
          fp: 'u11_5_v3_rw10_c',
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l1',
          sourceTag: '★개념 특화 · 9와 10 혼동 진단',
          prompt: H.withJosa(name, '이/가') + ' 토마토 9개에 1개를 더 놓았는데도 모두 <b>9개</b>라고 잘못 말했습니다. 틀린 까닭은?',
          visual: { type: 'ten-frame', filled: 10, total: 10, kind: 'apple' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '토마토를 1개 더 놓으면 수가 1 작아져서',
            '9보다 1만큼 더 큰 수는 원래 9이기 때문',
            '10칸 틀에는 최대 9개까지만 들어가서'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['9개에서 1개를 더 놓으면 9보다 1만큼 더 큰 수인 10개가 돼요.'],
          explanation: '9보다 1만큼 더 큰 수는 10이므로 1개를 더 놓으면 모두 10개가 됩니다.',
          parentTip: '9에서 1이 커질 때 10이 된다는 관계를 오류 원인으로 확인하는 문항입니다.'
        };
      }
    },
    {
      id: 'u11_5_v3_l2_misc_teen_write_why',
      lessonIds: ['1-1-u5-l2'],
      level: 3,
      family: 'f_teen_err',
      misconception: true,
      misconceptionCode: 'TEEN_REVERSE_WRITE_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const o = rng.int(2, 4);
        const right = 10 + o;
        const wrong = o * 10 + 1;
        const ans = '10개씩 묶음 수(1)와 낱개 수(' + o + ')의 자리를 거꾸로 씀';
        return {
          fp: 'u11_5_v3_tww_' + o,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l2',
          sourceTag: '★개념 특화 · 십몇 거꾸로 쓰기 진단',
          prompt: H.withJosa(name, '이/가') + ' “낱개 ' + o + '개와 10개씩 묶음 1개”를 보고 <b>' + wrong + '</b>' + ko.j(wrong, '이라고/라고') + ' 잘못 썼습니다. 틀린 까닭은?',
          visual: { type: 'tens-ones', tens: 1, ones: o, labels: true },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '낱개 ' + o + '개를 아예 빠뜨리고 씀',
            '10개씩 묶음 1개는 0이기 때문',
            '바르게 써서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 수: ' + right + ')',
          hints: [
            '낱개가 먼저 나오더라도 항상 10개씩 묶음 수 1을 앞에, 낱개 수 ' + ko.w(o, '을/를') + ' 뒤에 써야 해요.',
            ko.w(wrong, '은/는') + ' 앞뒤 자리를 거꾸로 쓴 실수예요.'
          ],
          explanation: '10개씩 묶음 1개와 낱개 ' + o + '개는 ' + right + '인데 자리를 거꾸로 바꾸어 ' + wrong + ko.j(wrong, '이라고/라고') + ' 잘못 썼습니다.',
          parentTip: '낱개가 먼저 불릴 때 앞뒤 자리를 뒤바꾸어 쓰는 오개념을 원인으로 진단합니다.'
        };
      }
    },
    {
      id: 'u11_5_v3_l3_misc_counton_why',
      lessonIds: ['1-1-u5-l3'],
      level: 3,
      family: 'f_teen_cnt_err',
      misconception: true,
      misconceptionCode: 'COUNTON_INCLUDE_START_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a = rng.int(7, 9);
        const b = rng.int(4, 6);
        const right = a + b;
        const wrong = right - 1;
        const ans = '이어 셀 때 ' + a + ' 다음 수(' + (a + 1) + ')가 아니라 ' + a + '부터 세어서 1 작아짐';
        return {
          fp: 'u11_5_v3_cow_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l3',
          sourceTag: '★개념 특화 · 이어 세기 오류 진단',
          prompt: H.withJosa(name, '이/가') + ' <b>' + ko.w(a, '과/와') + ' ' + b + '</b>' + ko.j(b, '을/를') + ' 모으기 하려고 이어 세기를 했는데 <b>' + wrong + '</b>' + ko.j(wrong, '이라고/라고') + ' 잘못 구했습니다. 틀린 까닭은?',
          visual: { type: 'part-whole', whole: null, a: a, b: b },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '모으기를 거꾸로 빼서 수가 작아짐',
            ko.w(b, '을/를') + ' 한 번 더 세어서 1 커짐',
            '바르게 모으기 해서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 답: ' + right + ')',
          hints: [
            a + '에서 ' + b + '만큼 이어 셀 때는 ' + a + ' 다음 수인 ' + (a + 1) + '부터 세어야 해요.',
            ko.w(a, '을/를') + ' 포함해 세면 실제보다 1 작게 나와요.'
          ],
          explanation: a + '부터 ' + b + '만큼 이어 셀 때는 ' + (a + 1) + '부터 세어야 바른 답 ' + ko.w(right, '이/가') + ' 나옵니다.',
          parentTip: '교과서 117쪽 이어 세기에서 출발 수까지 손가락에 포함해 1 작게 구하는 대표 오개념을 진단합니다.'
        };
      }
    },
    {
      id: 'u11_5_v3_l4_misc_tens_err_why',
      lessonIds: ['1-1-u5-l4'],
      level: 3,
      family: 'f_tens_err',
      misconception: true,
      misconceptionCode: 'TENS_DROP_ZERO_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const t = rng.int(2, 5);
        const right = t * 10;
        const ans = '10개씩 묶음 ' + t + '개는 ' + ko.w(t, '이/가') + ' 아니라 ' + right + '인데 0을 빠뜨림';
        return {
          fp: 'u11_5_v3_tew_' + t,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l4',
          sourceTag: '★개념 특화 · 몇십 0 누락 진단',
          prompt: H.withJosa(name, '이/가') + ' 그림의 10개씩 묶음을 보고 <b>' + t + '</b>' + ko.j(t, '이라고/라고') + ' 잘못 썼습니다. 틀린 까닭으로 알맞은 것은?',
          visual: { type: 'tens-ones', tens: t, ones: 0, labels: true },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '10개씩 묶음 1개가 낱개 1개와 같아서',
            '묶음 개수를 1개 더 잘못 세어서',
            '바르게 써서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 수: ' + right + ')',
          hints: [
            '막대 1개에는 낱개가 10개씩 들어 있어요.',
            '10개씩 묶음 ' + t + '개는 ' + right + '이므로 낱개 자리에 0을 써야 해요.'
          ],
          explanation: '10개씩 묶음 ' + t + '개는 ' + right + '인데 묶음 개수만 적어 0을 빠뜨렸습니다.',
          parentTip: '10개씩 묶음 4개를 40이 아니라 4로 쓰는 대표 오개념을 짚어 주는 문항입니다.'
        };
      }
    },
    {
      id: 'u11_5_v3_l5_misc_place_why',
      lessonIds: ['1-1-u5-l5'],
      level: 3,
      family: 'f_50_err',
      misconception: true,
      misconceptionCode: 'PLACE_SWAP_OR_DROP_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const t = rng.int(2, 4);
        const oPool = [1, 2, 3, 4].filter(function (k) { return k !== t; });
        const o = rng.pick(oPool);
        const right = t * 10 + o;
        const wrong = o * 10 + t;
        const ans = '10개씩 묶음 수(' + t + ')와 낱개 수(' + o + ')를 거꾸로 바꿈';
        return {
          fp: 'u11_5_v3_mpw_' + t + '_' + o,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l5',
          sourceTag: '★개념 특화 · 묶음·낱개 뒤바꿈 진단',
          prompt: H.withJosa(name, '이/가') + ' 그림의 수 모형을 보고 <b>' + wrong + '</b>' + ko.j(wrong, '이라고/라고') + ' 잘못 썼습니다. 틀린 까닭은?',
          visual: { type: 'tens-ones', tens: t, ones: o, labels: true },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '낱개 ' + o + '개를 세지 않고 빼먹음',
            '10개씩 묶음을 1개 더 많이 셈',
            '바르게 써서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 수: ' + right + ')',
          hints: [
            '그림에는 10개씩 묶음 ' + t + '개, 낱개 ' + o + '개가 있어요.',
            '묶음 수 ' + ko.w(t, '을/를') + ' 앞에, 낱개 수 ' + ko.w(o, '을/를') + ' 뒤에 써야 ' + ko.w(right, '이에요/예요') + '.'
          ],
          explanation: '10개씩 묶음 ' + t + '개와 낱개 ' + o + '개는 ' + right + '인데 앞뒤 숫자를 바꾸어 ' + wrong + ko.j(wrong, '이라고/라고') + ' 잘못 썼습니다.',
          parentTip: '묶음 수와 낱개 수의 위치를 바꾸어 읽고 쓰는 실수를 스스로 진단하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_v3_l6_chart_L_puzzle',
      lessonIds: ['1-1-u5-l6'],
      level: 3,
      family: 'f_ord_L',
      patternType: 'composite-interpret',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const row = rng.int(1, 3);
        const col = rng.int(1, 7);
        const start = row * 10 + col;
        const ans = start + 11;
        const choices = H.buildNumChoices(rng, ans, [start + 2, start + 10, start + 9], { min: 11, max: 50 });
        return {
          fp: 'u11_5_v3_clp_' + start,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l6',
          sourceTag: '응용 · 50 배열표 조각 추론',
          prompt: '1부터 50까지의 수 배열표에서 찢어진 조각입니다. <b>★</b>에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'chart-puzzle',
            title: '50 수 배열표 조각',
            cells: [
              [{ val: start, highlight: true }, start + 1],
              [start + 10, '★']
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '오른쪽으로 한 칸 가면 1만큼 커지고, 아래로 한 칸 가면 10만큼 커져요.',
            (start + 10) + '보다 1만큼 더 큰 수이므로 ' + ko.w(ans, '이에요/예요') + '.'
          ],
          explanation: (start + 10) + '의 바로 오른쪽 칸이므로 1만큼 더 큰 ' + ans + '입니다.',
          parentTip: '수 배열표 조각의 가로(+1)와 세로(+10) 규칙을 함께 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_v3_l6_misc_boundary_why',
      lessonIds: ['1-1-u5-l6'],
      level: 3,
      family: 'f_ord_err',
      misconception: true,
      misconceptionCode: 'DECADE_BOUNDARY_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const tens = rng.int(2, 4);
        const before = tens * 10 + 9;
        const right = (tens + 1) * 10;
        const wrong = tens * 10;
        const ans = '낱개가 10개가 되어 10묶음이 1개 더 늘어 ' + ko.w(right, '이/가') + ' 되어야 함';
        return {
          fp: 'u11_5_v3_dbw_' + before,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l6',
          sourceTag: '★개념 특화 · 경계 수 오류 진단',
          prompt: H.withJosa(name, '이/가') + ' <b>' + before + '</b>보다 1만큼 더 큰 수를 <b>' + wrong + '</b>' + ko.j(wrong, '이라고/라고') + ' 잘못 썼습니다. 틀린 까닭은?',
          visual: { type: 'number-strip', cells: [before - 2, before - 1, before, null], highlight: [2] },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            before + '보다 1만큼 더 큰 수는 ' + ko.w(wrong, '이/가') + ' 맞음',
            '1씩 커지면 10묶음 수가 1 줄어들기 때문',
            '낱개 9 다음에는 8이 와야 하기 때문'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            ko.w(before, '은/는') + ' 10묶음 ' + tens + '개와 낱개 9개예요.',
            '낱개가 1개 늘어나면 낱개 10개가 새 10묶음 1개가 되어 ' + ko.w(right, '이/가') + ' 돼요.'
          ],
          explanation: before + '보다 1만큼 더 큰 수는 10묶음이 1개 더 늘어 ' + ko.w(right, '이/가') + ' 됩니다.',
          parentTip: '29→30, 39→40, 49→50처럼 10묶음이 바뀌는 경계 원리를 오개념 진단으로 다져 주세요.'
        };
      }
    },
    {
      id: 'u11_5_v3_l7_compare_nonstandard',
      lessonIds: ['1-1-u5-l7'],
      level: 3,
      family: 'f_cmp_rg',
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const t1 = rng.int(1, 2);
        const o1 = rng.int(12, 17);
        const val1 = t1 * 10 + o1;
        const t2 = t1 + 1;
        const o2Pool = [];
        for (let k = 1; k <= 9; k++) if (t2 * 10 + k !== val1) o2Pool.push(k);
        const o2 = rng.pick(o2Pool);
        const val2 = t2 * 10 + o2;
        const bigger = val1 > val2 ? '가' : '나';
        const other = bigger === '가' ? '나' : '가';
        return {
          fp: 'u11_5_v3_cns_' + val1 + '_' + val2,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l7',
          sourceTag: '응용 · 재묶음 후 크기 비교',
          prompt: '가와 나 수 모형이 나타내는 수 중에서 <b>더 큰 수</b>는 어느 쪽인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: 'vs',
            items: [
              { label: '가', visual: { type: 'tens-ones', tens: t1, ones: o1 } },
              { label: '나', visual: { type: 'tens-ones', tens: t2, ones: o2 } }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, bigger, [other, '둘 다 같다', '비교할 수 없다']),
          answer: bigger,
          answerDisplay: bigger + ' (가 ' + val1 + ', 나 ' + val2 + ')',
          hints: [
            '가의 낱개 ' + o1 + '개 중 10개를 묶으면 10묶음 ' + (t1 + 1) + '개, 낱개 ' + (o1 - 10) + '개로 ' + ko.w(val1, '이에요/예요') + '.',
            ko.w(val1, '과/와') + ' ' + ko.w(val2, '을/를') + ' 비교하면 더 큰 쪽은 ' + ko.w(bigger, '이에요/예요') + '.'
          ],
          explanation: '가는 ' + val1 + ', 나는 ' + val2 + '이므로 더 큰 쪽은 ' + bigger + '입니다.',
          parentTip: '겉보기에 10묶음이 적어 보여도 낱개가 10개 넘으면 다시 묶은 뒤 비교해야 함을 알려 주세요.'
        };
      }
    },
    {
      id: 'u11_5_v3_l7_misc_ones_only_why',
      lessonIds: ['1-1-u5-l7'],
      level: 3,
      family: 'f_cmp_err',
      misconception: true,
      misconceptionCode: 'COMPARE_ONES_ONLY_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const tSmall = rng.int(1, 3);
        const tBig = tSmall + 1;
        const smallNum = tSmall * 10 + rng.int(7, 9);
        const bigNum = tBig * 10 + rng.int(0, 3);
        const ans = '10개씩 묶음 수가 더 많은 ' + ko.w(bigNum, '이/가') + ' 더 큰데 낱개만 비교함';
        return {
          fp: 'u11_5_v3_oow_' + smallNum + '_' + bigNum,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l7',
          sourceTag: '★개념 특화 · 낱개만 비교한 오류 진단',
          prompt: H.withJosa(name, '이/가') + ' <b>' + ko.w(smallNum, '과/와') + ' ' + bigNum + '</b> 중에서 <b>' + ko.w(smallNum, '이/가') + '</b> 더 크다고 잘못 말했습니다. 틀린 까닭은?',
          visual: { type: 'digit-cards', cards: [String(smallNum), String(bigNum)] },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '두 수의 10개씩 묶음 수가 똑같기 때문',
            '낱개 수가 큰 ' + ko.w(smallNum, '이/가') + ' 원래 더 크기 때문',
            '바르게 비교해서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '두 자리 수를 비교할 때는 먼저 10개씩 묶음의 수를 비교해야 해요.',
            ko.w(bigNum, '은/는') + ' 10묶음 ' + tBig + '개, ' + ko.w(smallNum, '은/는') + ' 10묶음 ' + tSmall + '개예요.'
          ],
          explanation: '10개씩 묶음의 수가 ' + tBig + '개인 ' + ko.w(bigNum, '이/가') + ' ' + tSmall + '개인 ' + smallNum + '보다 더 크므로, 낱개만 보고 비교한 것이 틀린 까닭입니다.',
          parentTip: '29와 31처럼 낱개가 큰 수에 속아 비교를 틀리는 대표 오개념을 원인으로 진단합니다.'
        };
      }
    },
    {
      id: 'u11_5_v3_l8_misc_cond_miss_why',
      lessonIds: ['1-1-u5-l8'],
      level: 3,
      family: 'f_u8_err',
      misconception: true,
      misconceptionCode: 'COND_FILTER_MISS_ONE_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const cases = [
          { low: 30, high: 40, ones: 6, right: 36, wrong: 26, ans: '30보다 크고 40보다 작다는 조건을 빠뜨림' },
          { low: 20, high: 30, ones: 4, right: 24, wrong: 44, ans: '20보다 크고 30보다 작다는 조건을 빠뜨림' },
          { low: 40, high: 50, ones: 3, right: 43, wrong: 33, ans: '40보다 크고 50보다 작다는 조건을 빠뜨림' }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u11_5_v3_cmw_' + sc.right,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l8',
          sourceTag: '★개념 특화 · 조건 누락 오류 진단',
          prompt: H.withJosa(name, '이/가') + ' 조건 카드에 맞는 비밀 수를 <b>' + sc.wrong + '</b>' + ko.j(sc.wrong, '이라고/라고') + ' 잘못 구했습니다. 틀린 까닭은?',
          visual: {
            type: 'clue-box',
            title: '비밀 수 조건',
            clues: [
              '<b>' + sc.low + '</b>보다 크고 <b>' + sc.high + '</b>보다 작아요.',
              '낱개의 수는 <b>' + sc.ones + '개</b>예요.'
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.ans, [
            '낱개의 수가 ' + sc.ones + '개라는 조건을 빠뜨림',
            '조건에 맞는 수가 50보다 크기 때문',
            '바르게 구해서 틀린 곳이 없음'
          ]),
          answer: sc.ans,
          answerDisplay: sc.ans + ' (바른 수: ' + sc.right + ')',
          hints: [
            ko.w(sc.wrong, '은/는') + ' 낱개는 ' + sc.ones + '개지만 ' + sc.low + '보다 크고 ' + sc.high + '보다 작은 범위가 아니에요.',
            '두 조건을 모두 만족하는 수는 ' + ko.w(sc.right, '이에요/예요') + '.'
          ],
          explanation: ko.w(sc.wrong, '은/는') + ' 첫째 범위 조건에 맞지 않습니다. 두 조건을 모두 만족하는 수는 ' + sc.right + '입니다.',
          parentTip: '조건이 여러 개일 때 한 조건만 보고 답을 고르는 실수를 점검하는 문항입니다.'
        };
      }
    },
    {
      id: 'u11_5_p3_l8_write_cmp_reason',
      lessonIds: ['1-1-u5-l8'],
      level: 3,
      family: 'f_u8_table',
      paperOnly: true,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 2);
        const t1 = rng.int(3, 4);
        const o1 = rng.int(1, 5);
        const t2 = t1 - 1;
        const o2 = rng.int(6, 9);
        const n1 = t1 * 10 + o1;
        const n2 = t2 * 10 + o2;
        return {
          fp: 'u11_5_p3_wcr_' + n1 + '_' + n2,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l8',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 비교 까닭 쓰기',
          prompt: '두 친구가 줄넘기를 한 횟수입니다. 더 많이 한 친구의 이름을 쓰고, <b>그 까닭을 10개씩 묶음으로 설명</b>해 보세요.',
          visual: {
            type: 'info-table',
            headers: ['이름', names[0], names[1]],
            rows: [['줄넘기 횟수', n1 + '번', n2 + '번']]
          },
          inputType: 'paper-write',
          needsAnswerBox: true,
          answerPrefix: '더 많이 한 친구:',
          writeLines: 2,
          writeLabel: '더 많이 한 까닭',
          answer: names[0] + ' (' + n1 + '은 10묶음이 ' + t1 + '개, ' + n2 + '는 ' + t2 + '개이므로)',
          answerDisplay: names[0] + ' — ' + ko.w(n1, '은/는') + ' 10개씩 묶음이 ' + t1 + '개이고 ' + ko.w(n2, '은/는') + ' ' + t2 + '개이므로 ' + ko.w(n1, '이/가') + ' 더 큽니다.',
          hints: ['10개씩 묶음의 수가 어느 쪽이 더 많은지 문장으로 적어 보세요.'],
          explanation: ko.w(n1, '은/는') + ' 10개씩 묶음 ' + t1 + '개, ' + ko.w(n2, '은/는') + ' ' + t2 + '개이므로 ' + ko.w(names[0], '이/가') + ' 더 많이 했습니다.',
          scoringCriteria: names[0] + ' 기재 및 “10개씩 묶음이 더 많아서(' + t1 + '개 vs ' + t2 + '개)” 취지 포함 시 정답',
          parentTip: '아이 스스로 ‘10개씩 묶음의 수’를 근거로 들어 크기 비교 까닭을 글로 써 보게 해 주세요.'
        };
      }
    },

    /* ==================== Lv.4 차시별 심화 (8종 · 전원 고유 family) ==================== */
    {
      id: 'u11_5_v4_l1_split10_cond_count',
      lessonIds: ['1-1-u5-l1'],
      level: 4,
      family: 'f_split10_cond',
      patternType: 'case-count',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const cases = [
          { minA: 6, list: ['(6, 4)', '(7, 3)', '(8, 2)', '(9, 1)'], ans: 4, txt: '앞의 수가 <b>5보다 큰</b> 경우' },
          { minA: 7, list: ['(7, 3)', '(8, 2)', '(9, 1)'], ans: 3, txt: '앞의 수가 <b>6보다 큰</b> 경우' },
          { minA: 8, list: ['(8, 2)', '(9, 1)'], ans: 2, txt: '앞의 수가 <b>7보다 큰</b> 경우' }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u11_5_v4_s10c_' + sc.minA,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l1',
          sourceTag: '★심화 · 조건 맞는 10 가르기 개수',
          prompt: '10을 1부터 9까지의 두 수로 가르기 할 때, ' + sc.txt + ko.j('경우', '은/는') + ' 모두 몇 가지인가요?',
          visual: { type: 'part-whole', whole: 10, a: null, b: null },
          inputType: 'keypad',
          answer: String(sc.ans),
          answerDisplay: sc.ans + '가지 (' + sc.list.join(', ') + ')',
          answerUnit: '가지',
          hints: [
            '앞의 수에 들어갈 수 있는 숫자를 작은 것부터 차례로 적어 보세요.',
            sc.list.join(', ') + '로 모두 ' + sc.ans + '가지예요.'
          ],
          explanation: '조건에 맞는 10 가르기는 ' + sc.list.join(', ') + '이므로 모두 ' + sc.ans + '가지입니다.',
          parentTip: '10 가르기를 빠짐없이 나열하고 조건에 맞는 경우만 골라 세는 1차시 심화입니다.'
        };
      }
    },
    {
      id: 'u11_5_v4_l2_teen_transfer_equal',
      lessonIds: ['1-1-u5-l2'],
      level: 4,
      family: 'f_teen_move',
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 2);
        const it = H.pickItem(rng, rng.pick(['fruit', 'snack', 'toy']));
        const move = rng.pick([1, 2, 3]);
        const smallO = rng.int(1, 9 - move * 2);
        const bigO = smallO + move * 2;
        const bigN = 10 + bigO;
        const smallN = 10 + smallO;
        const equalN = 10 + smallO + move;
        return {
          fp: 'u11_5_v4_tte_' + bigN + '_' + smallN + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l2',
          sourceTag: '★심화 · 옮겨서 똑같아지기',
          prompt: H.withJosa(names[0], '은/는') + ' ' + it.name + ' <b>' + bigN + it.unit + '</b>, ' + H.withJosa(names[1], '은/는') + ' <b>' + smallN + it.unit + '</b> 가지고 있습니다. ' + H.withJosa(names[0], '이/가') + ' ' + names[1] + '에게 몇 ' + it.unit + ' 주면 두 친구의 ' + it.name + ' 수가 똑같아질까요?',
          visual: {
            type: 'info-table',
            headers: ['이름', names[0], names[1]],
            rows: [['가진 ' + it.name, bigN + it.unit, smallN + it.unit]]
          },
          inputType: 'keypad',
          answer: String(move),
          answerDisplay: move + it.unit + ' (둘 다 ' + equalN + it.unit + ')',
          answerUnit: it.unit,
          hints: [
            '10개씩 묶음 1개는 같으므로 낱개 ' + ko.w(bigO, '과/와') + ' ' + ko.w(smallO, '을/를') + ' 비교해요.',
            '낱개 ' + (move * 2) + '개 차이의 반인 ' + move + it.unit + ko.j(it.unit, '을/를') + ' 주면 둘 다 ' + equalN + it.unit + ko.j(it.unit, '으로/로') + ' 같아져요.'
          ],
          explanation: ko.w(names[0], '이/가') + ' ' + move + it.unit + ko.j(it.unit, '을/를') + ' 주면 ' + names[0] + '도 ' + equalN + it.unit + ', ' + names[1] + '도 ' + equalN + it.unit + ko.j(it.unit, '으로/로') + ' 똑같아집니다.',
          parentTip: '1개씩 직접 옮겨 보며 두 십몇의 수가 같아지는 순간을 찾아보게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_v4_l3_split_diff_cond',
      lessonIds: ['1-1-u5-l3'],
      level: 4,
      family: 'f_teen_scond',
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const cases = [
          { whole: 13, diff: 1, big: 7, small: 6 },
          { whole: 15, diff: 1, big: 8, small: 7 },
          { whole: 17, diff: 1, big: 9, small: 8 },
          { whole: 14, diff: 2, big: 8, small: 6 },
          { whole: 16, diff: 2, big: 9, small: 7 },
          { whole: 12, diff: 2, big: 7, small: 5 }
        ];
        const sc = rng.pick(cases);
        const askBig = rng.bool();
        const ans = askBig ? sc.big : sc.small;
        return {
          fp: 'u11_5_v4_sdc_' + sc.whole + '_' + sc.diff + '_' + (askBig ? 'B' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l3',
          sourceTag: '★심화 · 차이 조건 가르기 추론',
          prompt: '<b>' + sc.whole + '</b>' + ko.j(sc.whole, '을/를') + ' 두 수로 갈랐더니 한 수가 다른 수보다 <b>' + sc.diff + '만큼 더 큽니다</b>. 두 수 중에서 <b>더 ' + (askBig ? '큰' : '작은') + ' 수</b>는 얼마인가요?',
          visual: { type: 'part-whole', whole: sc.whole, a: null, b: null },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans) + ' (' + sc.big + ', ' + sc.small + ')',
          hints: [
            ko.w(sc.whole, '을/를') + ' 두 수로 가르는 짝을 차례로 떠올려 보세요.',
            ko.w(sc.big, '과/와') + ' ' + ko.w(sc.small, '은/는') + ' 모으면 ' + sc.whole + '이고 차이가 ' + ko.w(sc.diff, '이에요/예요') + '.'
          ],
          explanation: ko.w(sc.whole, '을/를') + ' ' + ko.w(sc.big, '과/와') + ' ' + ko.w(sc.small, '으로/로') + ' 가르면 ' + sc.diff + '만큼 차이 나므로 더 ' + (askBig ? '큰' : '작은') + ' 수는 ' + ans + '입니다.',
          parentTip: '합과 차이 조건을 동시에 만족하는 가르기 짝을 추론하는 3차시 심화입니다.'
        };
      }
    },
    {
      id: 'u11_5_v4_l4_tens_range_cond',
      lessonIds: ['1-1-u5-l4'],
      level: 4,
      family: 'f_tens_range',
      patternType: 'condition-filter',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const cases = [
          { low: 20, high: 40, ans: 30, clue3: '10개씩 묶음이 2개보다 많고 4개보다 적어요.' },
          { low: 30, high: 50, ans: 40, clue3: '10개씩 묶음이 3개보다 많고 5개보다 적어요.' },
          { low: 10, high: 30, ans: 20, clue3: '10개씩 묶음이 1개보다 많고 3개보다 적어요.' }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u11_5_v4_trc_' + sc.ans,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l4',
          sourceTag: '★심화 · 몇십 조건 거르기',
          prompt: '세 가지 조건을 모두 만족하는 몇십은 얼마일까요?',
          visual: {
            type: 'clue-box',
            title: '몇십 비밀 수',
            clues: [
              '10개씩 묶음으로만 이루어진 수(낱개 0개)예요.',
              '<b>' + sc.low + '</b>보다 크고 <b>' + sc.high + '</b>보다 작아요.',
              sc.clue3
            ]
          },
          inputType: 'keypad',
          answer: String(sc.ans),
          answerDisplay: String(sc.ans) + ' (' + ko.readNumber(sc.ans) + ' / ' + ko.native(sc.ans) + ')',
          hints: [
            '10, 20, 30, 40, 50 중에서 조건에 맞는 수를 찾아보세요.',
            sc.low + '보다 크고 ' + sc.high + '보다 작은 몇십은 ' + sc.ans + '뿐이에요.'
          ],
          explanation: '10개씩 묶음으로만 이루어지고 ' + sc.low + '보다 크고 ' + sc.high + '보다 작은 수는 ' + sc.ans + '입니다.',
          parentTip: '몇십 후보(10, 20, 30, 40, 50)를 적어 두고 조건으로 걸러 내는 4차시 심화입니다.'
        };
      }
    },
    {
      id: 'u11_5_v4_l5_bundle_ones_clue',
      lessonIds: ['1-1-u5-l5'],
      level: 4,
      family: 'f_50_bo_clue',
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const cases = [
          { t: 2, o: 5, sum: 7, diff: 3, dir: '낱개가 10개씩 묶음보다 3개 더 많아요.' },
          { t: 3, o: 6, sum: 9, diff: 3, dir: '낱개가 10개씩 묶음보다 3개 더 많아요.' },
          { t: 4, o: 2, sum: 6, diff: 2, dir: '10개씩 묶음이 낱개보다 2개 더 많아요.' },
          { t: 4, o: 3, sum: 7, diff: 1, dir: '10개씩 묶음이 낱개보다 1개 더 많아요.' },
          { t: 3, o: 5, sum: 8, diff: 2, dir: '낱개가 10개씩 묶음보다 2개 더 많아요.' }
        ];
        const sc = rng.pick(cases);
        const ans = sc.t * 10 + sc.o;
        return {
          fp: 'u11_5_v4_boc_' + ans,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l5',
          sourceTag: '★심화 · 묶음·낱개 관계 추론',
          prompt: '두 가지 단서를 모두 만족하는 50보다 작은 수는 얼마일까요?',
          visual: {
            type: 'clue-box',
            title: '묶음과 낱개 단서',
            clues: [
              '10개씩 묶음의 수와 낱개의 수를 모으면 <b>' + sc.sum + '</b>이에요.',
              sc.dir
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans) + ' (묶음 ' + sc.t + '개, 낱개 ' + sc.o + '개)',
          hints: [
            '모아서 ' + ko.w(sc.sum, '이/가') + ' 되고 차이가 ' + sc.diff + '인 두 수는 ' + ko.w(sc.t, '과/와') + ' ' + ko.w(sc.o, '이에요/예요') + '.',
            '10개씩 묶음 ' + sc.t + '개, 낱개 ' + sc.o + '개이므로 ' + ko.w(ans, '이에요/예요') + '.'
          ],
          explanation: '10개씩 묶음이 ' + sc.t + '개, 낱개가 ' + sc.o + '개이면 모아서 ' + sc.sum + '이고 조건에 맞으므로 답은 ' + ans + '입니다.',
          parentTip: '수의 범위 힌트 없이 묶음과 낱개의 관계만으로 두 자리 수를 찾아내는 5차시 심화입니다.'
        };
      }
    },
    {
      id: 'u11_5_v4_l6_relay_count_game',
      lessonIds: ['1-1-u5-l6'],
      level: 4,
      family: 'f_ord_relay',
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 2);
        const start = rng.int(18, 36);
        const c1 = rng.pick([2, 3]);
        const c2 = rng.pick([2, 3]);
        const c3 = rng.pick([1, 2, 3]);
        const end1 = start + c1 - 1;
        const end2 = end1 + c2;
        const end3 = end2 + c3;
        return {
          fp: 'u11_5_v4_rcg_' + start + '_' + c1 + '_' + c2 + '_' + c3,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l6',
          sourceTag: '★심화 · 수 이어 가기 놀이 추론',
          prompt: H.withJosa(names[0], '과/와') + ' ' + H.withJosa(names[1], '이/가') + ' <b>' + start + '</b>부터 차례대로 수 이어 가기 놀이를 했습니다. 마지막에 ' + H.withJosa(names[0], '이/가') + ' 말한 가장 큰 수는 얼마일까요?',
          visual: {
            type: 'clue-box',
            title: '수 이어 가기 차례',
            clues: [
              '① ' + names[0] + ': <b>' + start + '</b>부터 수를 <b>' + c1 + '개</b> 말함',
              '② ' + names[1] + ': 이어서 수를 <b>' + c2 + '개</b> 말함',
              '③ ' + names[0] + ': 이어서 수를 <b>' + c3 + '개</b> 말함'
            ]
          },
          inputType: 'keypad',
          answer: String(end3),
          answerDisplay: String(end3),
          hints: [
            '① ' + ko.w(names[0], '은/는') + ' ' + start + '부터 ' + end1 + '까지, ② ' + ko.w(names[1], '은/는') + ' ' + end2 + '까지 말했어요.',
            '③ ' + ko.w(names[0], '이/가') + ' 이어서 ' + c3 + '개를 더 말하면 마지막 수는 ' + ko.w(end3, '이에요/예요') + '.'
          ],
          explanation: '① ' + start + '~' + end1 + ', ② ' + (end1 + 1) + '~' + end2 + ', ③ ' + (end2 + 1) + '~' + end3 + '이므로 마지막 수는 ' + end3 + '입니다.',
          parentTip: '교과서 129쪽 수 이어 가기 놀이를 3차례 순서 추론으로 확장한 6차시 심화입니다.'
        };
      }
    },
    {
      id: 'u11_5_v4_l7_cards_under50_all',
      lessonIds: ['1-1-u5-l7'],
      level: 4,
      family: 'f_cmp_cards',
      patternType: 'case-count',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const mode = rng.pick(['max', 'count']);
        if (mode === 'max') {
          const smalls = H.distinctInts(rng, 2, 1, 4).sort(function (a, b) { return a - b; });
          const big = rng.int(6, 9);
          const cards = rng.shuffle([smalls[0], smalls[1], big]);
          const ans = smalls[1] * 10 + big;
          return {
            fp: 'u11_5_v4_c50_m_' + smalls.join('') + '_' + big,
            lessonId: (ctx && ctx.lessonId) || '1-1-u5-l7',
            sourceTag: '★심화 · 50 미만 가장 큰 수',
            prompt: '수 카드 3장 중 <b>2장</b>을 골라 만들 수 있는 <b>50보다 작은 두 자리 수 중 가장 큰 수</b>는 얼마인가요?',
            visual: { type: 'digit-cards', cards: cards.map(String) },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: [
              '50보다 작으려면 10개씩 묶음 수가 4 이하이어야 해요.',
              '10개씩 묶음에 ' + smalls[1] + ', 낱개에 가장 큰 ' + ko.w(big, '을/를') + ' 놓으면 ' + ko.w(ans, '이에요/예요') + '.'
            ],
            explanation: '50보다 작은 수 중 10개씩 묶음이 가장 큰 ' + ko.w(smalls[1], '과/와') + ' 낱개 ' + ko.w(big, '을/를') + ' 놓으면 가장 큰 수 ' + ko.w(ans, '이/가') + ' 됩니다.',
            parentTip: '‘50보다 작은’ 조건을 먼저 확인해 앞자리 카드를 고른 뒤 뒷자리를 정하게 해 주세요.'
          };
        }
        const scenarios = [
          { cards: [1, 3, 6], valid: ['13', '16', '31', '36'], ans: 4 },
          { cards: [2, 4, 7], valid: ['24', '27', '42', '47'], ans: 4 },
          { cards: [2, 5, 8], valid: ['25', '28'], ans: 2 },
          { cards: [1, 4, 5], valid: ['14', '15', '41', '45'], ans: 4 },
          { cards: [3, 6, 9], valid: ['36', '39'], ans: 2 }
        ];
        const sc = rng.pick(scenarios);
        return {
          fp: 'u11_5_v4_c50_c_' + sc.cards.join(''),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l7',
          sourceTag: '★심화 · 50 미만 카드 수 개수',
          prompt: '수 카드 3장 중 <b>서로 다른 2장</b>을 골라 만들 수 있는 <b>50보다 작은 두 자리 수</b>는 모두 몇 개인가요?',
          visual: { type: 'digit-cards', cards: rng.shuffle(sc.cards.slice()).map(String) },
          inputType: 'keypad',
          answer: String(sc.ans),
          answerDisplay: sc.ans + '개 (' + sc.valid.join(', ') + ')',
          answerUnit: '개',
          hints: [
            '50보다 작으려면 10개씩 묶음 자리에 1, 2, 3, 4 중 하나만 올 수 있어요.',
            '만들 수 있는 수는 ' + sc.valid.join(', ') + '으로 모두 ' + sc.ans + '개예요.'
          ],
          explanation: '50보다 작은 두 자리 수는 ' + sc.valid.join(', ') + '으로 모두 ' + sc.ans + '개입니다.',
          parentTip: '가능한 10묶음 카드를 먼저 정하고 남은 카드를 하나씩 붙여 빠짐없이 세어 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_v4_l8_flow_board_reverse',
      lessonIds: ['1-1-u5-l8'],
      level: 4,
      family: 'f_u8_flow_rev',
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const pool = [];
        for (let i = 14; i <= 48; i++) pool.push(i);
        const vals = rng.sample(pool, 4).sort(function (a, b) { return a - b; });
        // top: [a, b, c, d] where top[0] is blank '★' and uniquely determined from mid!
        // Make top[0] = vals[3], top[1] = vals[1], top[2] = vals[2], top[3] = vals[0]
        // Then mid = [vals[3], vals[1], vals[2], vals[0]], bot = [vals[3], vals[2], vals[1], vals[0]]
        const a = vals[3], b = vals[1], c = vals[2], d = vals[0];
        return {
          fp: 'u11_5_v4_fbr_' + vals.join('-'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l8',
          sourceTag: '★심화 · 화살표 놀이판 역추론',
          prompt: '크기 비교 화살표 놀이판의 맨 위 첫째 칸 <b>★</b>이 가려져 있습니다. 맨 아래 결과를 보고 <b>★</b>에 들어 있던 수를 구해 보세요.',
          visual: {
            type: 'compare-flow-board',
            top: ['★', b, c, d],
            mid: ['?', b, c, d],
            bot: [a, c, b, d],
            caption: '왼쪽은 더 큰 수, 오른쪽은 더 작은 수가 내려가요.'
          },
          inputType: 'keypad',
          answer: String(a),
          answerDisplay: String(a),
          hints: [
            '맨 왼쪽 줄은 가운데 칸에서 맨 아래 칸으로 ‘그대로’ 내려오므로 가운데 첫째 칸은 ' + ko.w(a, '이에요/예요') + '.',
            '★와 ' + ko.w(b, '을/를') + ' 비교해 큰 수 ' + ko.w(a, '이/가') + ' 왼쪽으로 내려왔으므로 ★ = ' + ko.w(a, '이에요/예요') + '.'
          ],
          explanation: '맨 아래 첫째 칸 ' + ko.w(a, '은/는') + ' 가운데 첫째 칸에서 그대로 내려온 수이고, ★와 ' + ko.w(b, '을/를') + ' 비교한 더 큰 수이므로 ★ = ' + a + '입니다.',
          parentTip: '교과서 135쪽 화살표 놀이판을 거꾸로 올라가며 추론하는 8차시 심화 문항입니다.'
        };
      }
    }
  ]);
})(window);
