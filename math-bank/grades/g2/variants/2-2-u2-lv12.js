/* =========================================================
   grades/g2/variants/2-2-u2-lv12.js · 2학년 2학기 2단원 [곱셈구구] 변형·오개념·PDF전용 Lv.1~2 (15종)
   - 공용 10종(인과형 오개념 8종 포함) + PDF전용(paperOnly) 5종 (2단 선 잇기 · 5개 묶기 · 4단 접시 · 2단 ○ 차이 · 7단 숫자 7 색칠)
   - 단순 계산 회귀 가짜 오개념 제거 → 틀린 까닭을 직접 진단하는 원인 진단형으로 교체
   - 선행 금지: 나눗셈(÷), 두 자리 수 × 한 자리 수, UI 버튼 문구 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  function getDansForLesson(lid) {
    if (lid === '2-2-u2-l1') return [2];
    if (lid === '2-2-u2-l2') return [5];
    if (lid === '2-2-u2-l3') return [3, 6];
    if (lid === '2-2-u2-l4') return [4, 8];
    if (lid === '2-2-u2-l5') return [7];
    if (lid === '2-2-u2-l6') return [9];
    return [2, 3, 4, 5, 6, 7, 8, 9];
  }

  MathBank.helpers.registerVariants('2-2-u2', [
    /* ==================== Lv.1 변형·오개념·PDF전용 (6종) ==================== */
    {
      id: 'u22_2_v1_repr_commute_pair',
      lessonIds: ['2-2-u2-l8', '2-2-u2-l10'],
      level: 1,
      family: 'f_commute',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(3, 8);
        const b = rng.pick([2, 3, 4, 5, 6, 7, 8, 9].filter(function (x) { return x !== a; }));
        const prod = a * b;
        const ans = b + ' × ' + a;
        return {
          fp: 'u22_2_v1_cp_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l8',
          prompt: '<b>' + a + ' × ' + b + '</b>' + ko.j(b, '과/와') + ' 곱이 <b>같은</b> 곱셈식을 고르세요.',
          visual: { type: 'expr-balance', left: a + ' × ' + b, right: '?', tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [(a + 1) + ' × ' + b, a + ' × ' + (b > 2 ? b - 1 : b + 1), a + ' + ' + b]),
          answer: ans,
          answerDisplay: ans + ' (= ' + prod + ')',
          hints: ['두 수의 순서를 바꾸어 곱해도 곱이 같아요.', a + ' × ' + b + ' = ' + prod + '이에요.'],
          explanation: a + ' × ' + b + ' = ' + prod + '이고 ' + ans + ' = ' + prod + '으로 같습니다.',
          parentTip: '교환법칙을 알면 어려운 단도 쉬운 단으로 거꾸로 검산할 수 있습니다.'
        };
      }
    },
    {
      id: 'u22_2_v1_misc_zero_one_why',
      lessonIds: ['2-2-u2-l7'],
      level: 1,
      family: 'f_zero_one',
      misconception: true,
      misconceptionCode: 'MUL_ZERO_ONE_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const n = rng.int(3, 9);
        const isZero = rng.bool();
        if (isZero) {
          const ans = '빈 접시라 0을 여러 번 더해도 0임';
          return {
            fp: 'u22_2_v1_z0w_' + n,
            lessonId: (ctx && ctx.lessonId) || '2-2-u2-l7',
            prompt: H.withJosa(name, '이/가') + ' 빈 접시 ' + n + '개를 보고 <b>0 × ' + n + ' = ' + n + '</b>이라고 잘못 썼습니다. 틀린 까닭으로 알맞은 것은?',
            visual: { type: 'mul-array', groups: n, perGroup: 0, kind: 'apple' },
            inputType: 'choice',
            choices: H.buildConceptChoices(rng, ans, [
              '접시 개수 ' + ko.w(n, '을/를') + ' 두 번 더해야 함',
              '0을 곱하면 항상 1이 되어야 함',
              '× 기호 대신 − 기호를 써야 함'
            ]),
            answer: ans,
            answerDisplay: ans + ' (바른 답: 0)',
            hints: ['0이 ' + n + '번 있어도 0 + 0 + … + 0 = 0이에요.', '어떤 수와 0의 곱은 항상 0이에요.'],
            explanation: '어떤 수에 0을 곱하면 항상 0이 되는데, ' + n + ' + 0 = ' + ko.w(n, '과/와') + ' 헷갈려 틀렸습니다.',
            parentTip: '덧셈(n+0=n)과 곱셈(n×0=0)의 차이를 빈 접시 그림으로 진단해 주세요.'
          };
        }
        const ans = n + '개씩 1묶음이므로 그대로 ' + n + '임';
        return {
          fp: 'u22_2_v1_o1w_' + n,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l7',
          prompt: H.withJosa(name, '이/가') + ' 그림을 보고 <b>' + n + ' × 1 = 1</b>이라고 잘못 썼습니다. 틀린 까닭으로 알맞은 것은?',
          visual: { type: 'mul-array', groups: 1, perGroup: n, kind: 'apple' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '1을 곱하면 항상 0이 되어야 함',
            '사과가 1개씩 ' + n + '접시에 있어서',
            n + ' + 1 = ' + (n + 1) + '이 되어야 함'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 답: ' + n + ')',
          hints: ['접시 1개에 사과가 ' + n + '개 담겨 있어요.', '어떤 수에 1을 곱하면 그 수 그대로 ' + n + '이에요.'],
          explanation: n + ' × 1은 ' + ko.w(n, '이/가') + ' 1묶음이므로 그대로 ' + n + '입니다.',
          parentTip: '‘× 0 = 0’과 ‘× 1 = 자기 자신’을 나란히 비교하며 이유를 말로 설명하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_2_v1_misc_step_diff_why',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6'],
      level: 1,
      family: 'f_dan_step',
      misconception: true,
      misconceptionCode: 'MUL_STEP_DIFF_WHY',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = (ctx && ctx.lessonId) || '2-2-u2-l5';
        const name = H.pickName(rng);
        const dan = rng.pick(getDansForLesson(lid));
        const k = rng.int(2, 8);
        const wrongVal = dan * k + 1;
        const rightVal = dan * (k + 1);
        const ans = dan + '씩 커져야 하는데 1만 더함';
        return {
          fp: 'u22_2_v1_sdw_' + dan + '_' + k,
          lessonId: lid,
          prompt: H.withJosa(name, '이/가') + ' <b>' + dan + ' × ' + k + ' = ' + (dan * k) + '</b>을 보고 <b>' + dan + ' × ' + (k + 1) + ' = ' + wrongVal + '</b>이라고 틀렸습니다. 틀린 까닭은?',
          visual: { type: 'expr-balance', left: dan + ' × ' + (k + 1), right: wrongVal + ' (×)', tilt: 'left', centerMark: '≠' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            k + '씩 커져야 하는데 1만 더함',
            ko.w(dan, '을/를') + ' 빼야 하는데 1을 더함',
            '곱하는 수를 1 줄여 계산함'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 답: ' + rightVal + ')',
          hints: [dan + '단에서 곱하는 수가 1 커지면 값도 1이 아니라 ' + dan + '만큼 커져요.', (dan * k) + ' + ' + dan + ' = ' + rightVal + '이에요.'],
          explanation: dan + '단은 1묶음(' + dan + ')씩 늘어나므로 ' + (dan * k) + ' + ' + dan + ' = ' + rightVal + '이어야 합니다.',
          parentTip: '‘곱하는 수 +1 = 결과 +단수’를 놓쳐 +1만 하는 대표 오류를 진단합니다.'
        };
      }
    },
    {
      id: 'u22_2_p1_match_dan2_vals',
      lessonIds: ['2-2-u2-l1'],
      level: 1,
      family: 'f_mul_calc',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const ks = rng.shuffle([4, 5, 6, 7, 8, 9]).slice(0, 4).sort(function (a, b) { return a - b; });
        const leftList = ks.map(function (k) { return '2 × ' + k; });
        let rightList = rng.shuffle(ks.map(function (k) { return String(2 * k); }));
        if (ks.every(function (k, i) { return rightList[i] === String(2 * k); })) {
          rightList = rightList.slice(1).concat([rightList[0]]);
        }
        const ansText = ks.map(function (k) { return '2×' + k + '=' + (2 * k); }).join(', ');
        return {
          fp: 'u22_2_p1_md2_' + ks.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l1',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 2단 선 잇기',
          prompt: '<b>2단 곱셈구구</b>와 알맞은 계산 값을 <b>선으로 이어 보세요</b>.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 2씩 뛰어 세며 알맞은 값끼리 연필로 이어 보세요.',
          answer: ansText,
          answerDisplay: ansText,
          hints: ['2씩 커지는 순서를 떠올리며 차근차근 연결해 보세요.'],
          explanation: ansText + '로 연결하면 바릅니다.',
          scoringCriteria: '4쌍을 모두 알맞게 선으로 이었으면 정답',
          parentTip: '익힘 20쪽 3번 원형입니다.'
        };
      }
    },
    {
      id: 'u22_2_p1_draw_dan5_bundles',
      lessonIds: ['2-2-u2-l2'],
      level: 1,
      family: 'f_mul_pic',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const rows = rng.pick([3, 4, 5]);
        const ans = 5 * rows;
        return {
          fp: 'u22_2_p1_dd5_' + rows,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l2',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 5개씩 묶기',
          prompt: '별을 <b>5개씩</b> 묶음선으로 동그랗게 묶고, <b>곱셈식과 전체 개수</b>를 써 보세요.',
          visual: { type: 'mul-grid-array', mode: 'grid', rows: rows, cols: 5, kind: 'star', groupBy: 'none', title: '5개씩 묶어 세기' },
          inputType: 'paper-draw',
          needsAnswerBox: true,
          answerPrefix: '곱셈식과 답:',
          drawGuide: '※ 가로줄 5개씩 묶음선을 그리고 5 × ( ) = ( ) 형태로 써 보세요.',
          answer: '5 × ' + rows + ' = ' + ans,
          answerDisplay: '5 × ' + rows + ' = ' + ans + '개',
          hints: ['5개씩 ' + rows + '줄이 있어요.', '5 × ' + rows + ' = ' + ans + '이에요.'],
          explanation: '5개씩 ' + rows + '묶음이므로 5 × ' + rows + ' = ' + ans + '개입니다.',
          scoringCriteria: '5개씩 ' + rows + '묶음 표시 + 5×' + rows + '=' + ans + ' 정확히 기재 시 정답',
          parentTip: '익힘 22쪽 2번 원형입니다.'
        };
      }
    },
    {
      id: 'u22_2_p1_draw_dan4_plates',
      lessonIds: ['2-2-u2-l4'],
      level: 1,
      family: 'f_mul_pic',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const groups = rng.pick([3, 4, 5]);
        const ans = 4 * groups;
        const empty = [];
        for (let i = 0; i < groups; i++) empty.push({ label: (i + 1) + '번 접시', count: 0 });
        return {
          fp: 'u22_2_p1_d4p_' + groups,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l4',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 접시에 ○ 그리기',
          prompt: '곱셈식 <b>4 × ' + groups + ' = ' + ans + '</b>에 알맞도록 빈 접시마다 ○를 그려 넣어 보세요.',
          visual: { type: 'mul-unequal-groups', title: '4 × ' + groups + ' = ' + ans + ' 나타내기', kind: 'ball', showCounts: false, groups: empty },
          inputType: 'paper-draw',
          drawGuide: '※ 접시 ' + groups + '개에 똑같이 4개씩 ○를 그려 넣어 보세요.',
          answer: '각 접시에 4개씩 (모두 ' + ans + '개)',
          answerDisplay: '접시 ' + groups + '개 × 각 4개 = 모두 ' + ans + '개',
          hints: ['4 × ' + ko.w(groups, '은/는') + ' 한 접시에 4개씩 ' + groups + '접시를 뜻해요.'],
          explanation: groups + '개의 접시에 각각 4개씩 그리면 모두 ' + ans + '개가 됩니다.',
          scoringCriteria: '모든 접시에 똑같이 4개씩 그려 전체 ' + ans + '개면 정답',
          parentTip: '익힘 26쪽 1번(4×5=20을 접시에 ○로 그리기) 원형입니다.'
        };
      }
    },

    /* ==================== Lv.2 변형·오개념·PDF전용 (9종) ==================== */
    {
      id: 'u22_2_v2_misc_zero_add_vs_mul_why',
      lessonIds: ['2-2-u2-l7'],
      level: 2,
      family: 'f_zero_one_box',
      misconception: true,
      misconceptionCode: 'ZERO_ONE_ADD_MUL_CONFUSE',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const n = rng.int(4, 9);
        const askZero = rng.bool();
        if (askZero) {
          const ans = '0을 더할 때는 그대로 ' + n + '이지만 0을 곱하면 항상 0임';
          return {
            fp: 'u22_2_v2_zam_' + n,
            lessonId: (ctx && ctx.lessonId) || '2-2-u2-l7',
            sourceTag: '★개념 특화 · +0 vs ×0 혼동 진단',
            prompt: H.withJosa(name, '이/가') + ' <b>' + n + ' + 0 = ' + n + '</b>과 <b>' + n + ' × 0 = ' + n + '</b>의 답이 똑같다고 잘못 말했습니다. 틀린 까닭은?',
            visual: { type: 'expr-balance', left: n + ' + 0', right: n + ' × 0', tilt: 'left', centerMark: '≠' },
            inputType: 'choice',
            choices: H.buildConceptChoices(rng, ans, [
              '0을 더하면 0이 되고 0을 곱하면 ' + ko.w(n, '이/가') + ' 됨',
              '두 식 모두 답이 0으로 똑같음',
              '두 식 모두 답이 1로 똑같음'
            ]),
            answer: ans,
            answerDisplay: ans,
            hints: [n + ' + 0 = ' + n + '이지만, ' + n + ' × 0은 ' + ko.w(n, '이/가') + ' 0묶음이므로 0이에요!'],
            explanation: n + ' + 0 = ' + n + ', ' + n + ' × 0 = 0이므로 두 식의 결과는 다릅니다.',
            parentTip: '덧셈 항등원(+0)과 곱셈 영원(×0)을 구별하는 7차시 핵심 오개념 진단입니다.'
          };
        }
        const ans = '1을 더하면 ' + (n + 1) + '이지만 1을 곱하면 그대로 ' + n + '임';
        return {
          fp: 'u22_2_v2_oam_' + n,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l7',
          sourceTag: '★개념 특화 · +1 vs ×1 혼동 진단',
          prompt: H.withJosa(name, '이/가') + ' <b>' + n + ' × 1 = ' + (n + 1) + '</b>이라고 잘못 썼습니다. 틀린 까닭은?',
          visual: { type: 'expr-balance', left: n + ' + 1', right: n + ' × 1', tilt: 'left', centerMark: '≠' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '1을 곱하면 항상 1이 되어야 함',
            '1을 곱하면 항상 0이 되어야 함',
            n + ' × 1 = ' + (n + 1) + '이 바른 계산임'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [n + ' + 1 = ' + (n + 1) + '이지만, ' + n + ' × 1은 ' + ko.w(n, '이/가') + ' 1묶음이므로 그대로 ' + n + '이에요!'],
          explanation: n + ' × 1은 1을 더하는 것이 아니라 ' + ko.w(n, '이/가') + ' 1번 있으므로 그대로 ' + n + '입니다.',
          parentTip: '×1을 +1과 혼동하는 대표 오개념을 저울 비교로 바로잡아 주세요.'
        };
      }
    },
    {
      id: 'u22_2_v2_misc_mul_as_add_why',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6'],
      level: 2,
      family: 'f_mul_calc',
      misconception: true,
      misconceptionCode: 'MUL_AS_ADD_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const lid = (ctx && ctx.lessonId) || '2-2-u2-l3';
        const name = H.pickName(rng);
        const per = rng.pick(getDansForLesson(lid));
        const groups = rng.pick([3, 4, 5, 6].filter(function (g) { return per * g !== per + g; }));
        const rightAns = per * groups;
        const wrongAdd = per + groups;
        const ans = '× 기호를 + 로 착각해 두 수를 더함';
        return {
          fp: 'u22_2_v2_maaw_' + per + '_' + groups,
          lessonId: lid,
          prompt: H.withJosa(name, '이/가') + ' 그림을 보고 <b>' + per + ' × ' + groups + ' = ' + wrongAdd + '</b>이라고 틀렸습니다. 어떤 실수를 했을까요?',
          visual: { type: 'mul-array', groups: groups, perGroup: per, kind: rng.pick(['apple', 'candy', 'star']) },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '큰 수에서 작은 수를 빼 버림',
            '한 묶음 개수를 1개 덜 세었음',
            '묶음 개수를 1묶음 더 세었음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 답: ' + rightAns + ')',
          hints: [per + ' + ' + groups + ' = ' + wrongAdd + '이지만, ' + per + ' × ' + ko.w(groups, '은/는') + ' ' + per + '씩 ' + groups + '묶음이에요.', '바른 답은 ' + rightAns + '이에요.'],
          explanation: '곱셈을 덧셈으로 오해해 ' + per + ' + ' + groups + ' = ' + wrongAdd + '로 계산한 실수입니다.',
          parentTip: '곱셈 기호와 덧셈 기호를 구별하는 개념을 그림으로 확실히 진단해 주세요.'
        };
      }
    },
    {
      id: 'u22_2_v2_misc_table_rc_why',
      lessonIds: ['2-2-u2-l8'],
      level: 2,
      family: 'f_mul_table',
      misconception: true,
      misconceptionCode: 'MUL_TABLE_RC_WHY',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const r = rng.int(4, 7), c = rng.int(5, 8);
        const rightAns = r * c;
        const wrongAns = r * (c - 1);
        const ans = '세로줄 ' + c + ' 대신 옆 칸 ' + ko.w(c - 1, '과/와') + ' 곱함';
        return {
          fp: 'u22_2_v2_trcw_' + r + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l8',
          prompt: H.withJosa(name, '이/가') + ' 곱셈표의 <b>㉠</b> 칸을 <b>' + wrongAns + '</b>이라고 잘못 읽었습니다. 틀린 까닭으로 알맞은 것은?',
          visual: { type: 'mul-table-grid', rows: [r - 1, r, r + 1], cols: [c - 1, c, c + 1], blankCell: { r: 1, c: 1, mark: '㉠' } },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '두 수를 곱하지 않고 서로 더함',
            '가로줄 ' + ko.w(r, '과/와') + ' 세로줄 ' + ko.w(c, '을/를') + ' 반대로 뺌',
            '옆 칸이 아니라 한 칸 아래를 읽음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 값: ' + rightAns + ')',
          hints: ['㉠의 왼쪽 숫자는 ' + r + ', 위쪽 숫자는 ' + c + '이에요.', H.withJosa(name, '이/가') + ' 적은 ' + ko.w(wrongAns, '은/는') + ' ' + r + ' × ' + (c - 1) + '의 값이에요.'],
          explanation: '㉠은 ' + r + ' × ' + c + ' = ' + rightAns + '인데 옆 세로줄(' + (c - 1) + ')을 읽어 ' + wrongAns + '이라고 틀렸습니다.',
          parentTip: '곱셈표에서 행과 열을 손가락 두 개로 따라가 만나는 칸을 짚어 읽게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_2_v2_odd_one_out_mul',
      lessonIds: ['2-2-u2-l8'],
      level: 2,
      family: 'f_same_prod',
      patternType: 'odd-one-out',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const sets = [
          { target: 24, eqs: ['3 × 8', '4 × 6', '8 × 3'], odd: '4 × 7' },
          { target: 18, eqs: ['2 × 9', '3 × 6', '6 × 3'], odd: '3 × 7' },
          { target: 12, eqs: ['2 × 6', '3 × 4', '4 × 3'], odd: '2 × 7' },
          { target: 36, eqs: ['4 × 9', '6 × 6', '9 × 4'], odd: '5 × 7' }
        ];
        const sc = rng.pick(sets);
        return {
          fp: 'u22_2_v2_ooo_' + sc.target,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l8',
          prompt: '네 곱셈식 중에서 계산 결과가 <b>나머지 셋과 다른</b> 식을 고르세요.',
          visual: { type: 'formula-card', html: '<b>곱이 다른 1개 찾기</b>' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.odd, sc.eqs),
          answer: sc.odd,
          answerDisplay: sc.odd,
          hints: ['세 식은 모두 곱이 ' + sc.target + '이에요.', sc.odd + '만 값이 달라요.'],
          explanation: sc.eqs.join(', ') + '은 모두 ' + sc.target + '이지만 ' + sc.odd + '만 다릅니다.',
          parentTip: '곱이 12, 18, 24, 36처럼 여러 단에 겹쳐 나오는 수들을 묶어 익혀 주세요.'
        };
      }
    },
    {
      id: 'u22_2_v2_misc_wrong_friend_79',
      lessonIds: ['2-2-u2-l5', '2-2-u2-l6'],
      level: 2,
      family: 'f_dan_rule',
      misconception: true,
      misconceptionCode: 'DAN79_STATEMENT_ERR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const lid = (ctx && ctx.lessonId) || '2-2-u2-l6';
        const dan = lid === '2-2-u2-l5' ? 7 : 9;
        const names = H.pickNames(rng, 4);
        const k = rng.int(4, 8);
        const pool = dan === 7
          ? {
              ok: ['7 × ' + ko.w(k, '은/는') + ' 7 × ' + (k - 1) + '에 7을 더해 ' + (7 * k) + '이야.', '7 × 5 = 35에서 7씩 뛰어 세면 7단을 알 수 있어.', '곱하는 수가 1 커질 때마다 값은 7씩 커져.'],
              bad: '7 × ' + ko.w(k, '은/는') + ' 7 × ' + (k - 1) + '에 1을 더해 ' + (7 * (k - 1) + 1) + '이야.',
              why: '7단은 1이 아니라 7씩 커지므로 7 × ' + k + ' = ' + (7 * k) + '입니다.'
            }
          : {
              ok: ['9 × ' + k + '의 십의 자리(' + (k - 1) + ')와 일의 자리(' + (10 - k) + ')를 더하면 9야.', '9 × ' + ko.w(k, '은/는') + ' 9 × ' + (k - 1) + '보다 9만큼 더 커.', '9 × 8 = 72에 9를 더하면 9 × 9 = 81이야.'],
              bad: '9단에서는 곱하는 수가 1 커지면 십의 자리와 일의 자리가 모두 1 커져.',
              why: '9단에서는 십의 자리가 1 커질 때 일의 자리는 1 작아집니다.'
            };
        const badIdx = rng.int(0, 3);
        const ans = names[badIdx];
        const okCopy = pool.ok.slice();
        const clues = names.map(function (nm, idx) { return '<b>' + nm + '</b>: “' + (idx === badIdx ? pool.bad : okCopy.pop()) + '”'; });
        return {
          fp: 'u22_2_v2_wf79_' + dan + '_' + k + '_' + badIdx,
          lessonId: lid,
          prompt: dan + '단 곱셈구구에 대한 대화입니다. <b>잘못 말한 친구</b>를 고르세요.',
          visual: { type: 'clue-box', title: dan + '단 이야기', clues: clues },
          inputType: 'choice',
          choices: rng.shuffle(names.slice()),
          answer: ans,
          answerDisplay: ans,
          hints: ['각 친구의 말을 규칙과 하나씩 비교해 보세요.', ans + '의 설명이 틀렸어요.'],
          explanation: H.withJosa(ans, '은/는') + ' 잘못 말했습니다. ' + pool.why,
          parentTip: '익힘 29쪽 5번 원형입니다. 7단·9단 규칙을 말로 확인해 보세요.'
        };
      }
    },
    {
      id: 'u22_2_v2_repr_dan_ones_rule',
      lessonIds: ['2-2-u2-l2', '2-2-u2-l4', '2-2-u2-l6', '2-2-u2-l8'],
      level: 2,
      family: 'f_dan_rule',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = (ctx && ctx.lessonId) || '2-2-u2-l8';
        const cases = [
          { lid: '2-2-u2-l2', title: '5단 일의 자리 규칙', clues: ['5, 10, 15, 20, 25…', '5단의 일의 자리는 <b>5</b>와 <b>□</b>이 번갈아 나와요.'], ans: '0', wrongs: ['1', '2', '5'], expl: '5단의 일의 자리 숫자는 5와 0이 번갈아 나옵니다.' },
          { lid: '2-2-u2-l4', title: '4단 일의 자리 규칙', clues: ['4, 8, 12, 16, 20…', '4단의 일의 자리는 4, 8, 2, 6, <b>□</b>이 반복돼요.'], ans: '0', wrongs: ['4', '5', '9'], expl: '4단의 일의 자리 숫자는 4, 8, 2, 6, 0이 반복됩니다.' },
          { lid: '2-2-u2-l6', title: '9단 자릿수 합 규칙', clues: ['9×2=18 → 1+8=9', '9×6=54 → 5+4=9', '9×8=72 → 7+2=<b>□</b>'], ans: '9', wrongs: ['7', '8', '10'], expl: '9단 곱(9~81)의 각 자리 숫자를 더하면 항상 9입니다.' },
          { lid: '2-2-u2-l8', title: '곱셈표 5단 끝자리', clues: ['5단 가로줄: 5, 10, 15, 20, 25…', '5 × 7의 일의 자리 숫자는 <b>□</b>예요.'], ans: '5', wrongs: ['0', '2', '7'], expl: '5 × 7 = 35이므로 일의 자리 숫자는 5입니다.' }
        ];
        const filtered = cases.filter(function (c) { return c.lid === lid; });
        const sc = rng.pick(filtered.length ? filtered : cases);
        return {
          fp: 'u22_2_v2_dor_' + sc.title,
          lessonId: lid,
          prompt: '규칙 설명을 읽고 <b>□</b> 안에 알맞은 숫자를 고르세요.',
          visual: { type: 'clue-box', title: sc.title, clues: sc.clues },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['곱셈 결과를 차례로 써 보며 끝자리나 자릿수 합을 확인하세요.'],
          explanation: sc.expl,
          parentTip: '단별 일의 자리 규칙을 익혀 두면 곱셈표 추론과 검산이 빨라집니다.'
        };
      }
    },
    {
      id: 'u22_2_v2_misc_dan68_double_err',
      lessonIds: ['2-2-u2-l3', '2-2-u2-l4'],
      level: 2,
      family: 'f_double_dan',
      misconception: true,
      misconceptionCode: 'DOUBLE_DAN_ADD_ERR',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const name = H.pickName(rng);
        const base = lid === '2-2-u2-l4' ? 4 : 3;
        const dbl = base * 2;
        const k = rng.int(3, 8);
        const baseVal = base * k;
        const wrongVal = baseVal + base;
        const rightVal = dbl * k;
        const ans = dbl + '단은 ' + base + '단의 2배(×2)인데 ' + base + '만 더함';
        return {
          fp: 'u22_2_v2_d68e_' + base + '_' + k,
          lessonId: lid || (base === 3 ? '2-2-u2-l3' : '2-2-u2-l4'),
          prompt: H.withJosa(name, '이/가') + ' <b>' + base + ' × ' + k + ' = ' + baseVal + '</b>을 이용해 <b>' + dbl + ' × ' + k + ' = ' + wrongVal + '</b>이라고 틀렸습니다. 틀린 까닭은?',
          visual: { type: 'formula-card', html: '<b>' + base + ' × ' + k + ' = ' + baseVal + '</b> &nbsp;→&nbsp; <b>' + dbl + ' × ' + k + ' = ' + wrongVal + ' (×)</b>' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            baseVal + ' + ' + ko.w(baseVal, '을/를') + ' 잘못 계산함',
            dbl + '단은 ' + base + '단의 절반이기 때문',
            base + ' × ' + k + ' 계산 자체가 틀림'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 답: ' + rightVal + ')',
          hints: [ko.w(dbl, '은/는') + ' ' + base + '의 2배이므로 ' + baseVal + '에 ' + ko.w(base, '을/를') + ' 더하는 게 아니라 ' + ko.w(baseVal, '을/를') + ' 두 번 더해야 해요.', baseVal + ' + ' + baseVal + ' = ' + rightVal + '이에요.'],
          explanation: dbl + ' × ' + ko.w(k, '은/는') + ' ' + base + ' × ' + k + '의 2배인 ' + baseVal + ' + ' + baseVal + ' = ' + rightVal + '입니다.',
          parentTip: '6단을 ‘3단 + 3’, 8단을 ‘4단 + 4’로 착각하는 오개념을 바로잡아 주세요.'
        };
      }
    },
    {
      id: 'u22_2_p2_draw_dan2_diff',
      lessonIds: ['2-2-u2-l1'],
      level: 2,
      family: 'f_dan_step_diff',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const k = rng.pick([4, 5, 6]);
        const ans = 4;
        return {
          fp: 'u22_2_p2_d2d_' + k,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l1',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF ○ 그리기 비교',
          prompt: '<b>2 × ' + (k + 2) + '</b>이 <b>2 × ' + k + '</b>보다 얼마나 더 큰지 점선 빈칸에 ○를 그려 나타내고, 더 큰 수를 써 보세요.',
          visual: {
            type: 'mul-grid-array',
            mode: 'grid',
            rows: k + 2,
            cols: 2,
            kind: 'ball',
            splitAtRow: k,
            splitLabelA: '2×' + k,
            splitLabelB: '더 큰 칸',
            blankCells: (function () {
              const o = {};
              o[k + ',0'] = true; o[k + ',1'] = true;
              o[(k + 1) + ',0'] = true; o[(k + 1) + ',1'] = true;
              return o;
            })()
          },
          inputType: 'paper-draw',
          needsAnswerBox: true,
          answerPrefix: '더 큰 수:',
          drawGuide: '※ 빈 점선 칸에 ○를 그려 채우고 몇 개 더 큰지 적어 보세요.',
          answer: String(ans),
          answerDisplay: '○ 4개 그리기 / 4만큼 더 큼',
          hints: ['2개씩 2줄이 늘어났으므로 ○를 4개 그리면 돼요.'],
          explanation: '2 × ' + (k + 2) + '은 2 × ' + k + '보다 2씩 2묶음, 즉 4만큼 더 큽니다.',
          scoringCriteria: '점선 칸 4곳에 ○ 그리기 + 답 4 기재 시 정답',
          parentTip: '익힘 21쪽 5번(2×8은 2×6보다 얼마나 더 큰지 ○ 그리기) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_2_p2_color_dan7_secret',
      lessonIds: ['2-2-u2-l5'],
      level: 2,
      family: 'f_dan7_grid',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const rows = [
          [7, 14, 21, 28, 35],
          [11, 15, 22, 29, 42],
          [18, 25, 31, 49, 40],
          [24, 32, 56, 39, 44],
          [33, 63, 45, 50, 52]
        ];
        return {
          fp: 'u22_2_p2_cd7',
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l5',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 7단 숫자 색칠',
          prompt: '수 배열표에서 <b>7단 곱셈구구의 값(7~63)</b>을 모두 찾아 색칠하고, 완성되는 숫자를 써 보세요.',
          visual: { type: 'number-grid-chart', title: '7단 숨은 숫자 찾기', cols: 5, rows: rows },
          inputType: 'paper-draw',
          needsAnswerBox: true,
          answerPrefix: '완성된 숫자:',
          drawGuide: '※ 7, 14, 21, 28, 35, 42, 49, 56, 63 칸을 색칠해 보세요.',
          answer: '7',
          answerDisplay: '숫자 7 (9칸 색칠)',
          hints: ['맨 윗줄 5칸과 아래로 비스듬히 내려오는 4칸(42, 49, 56, 63)을 색칠해 보세요.'],
          explanation: '7단의 값 9칸(7, 14, 21, 28, 35, 42, 49, 56, 63)을 색칠하면 숫자 7 모양이 나타납니다.',
          scoringCriteria: '7단 9칸 정확히 색칠 + 답 7 기재 시 정답',
          parentTip: '익힘 29쪽 4번(7단 값 색칠해 숫자 7 완성) 원형입니다.'
        };
      }
    }
  ]);
})(window);
