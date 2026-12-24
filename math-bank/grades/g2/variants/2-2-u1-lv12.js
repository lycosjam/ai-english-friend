/* =========================================================
   grades/g2/variants/2-2-u1-lv12.js · 2학년 2학기 1단원 [네 자리 수] 변형·오개념·PDF전용 Lv.1~2 (14종)
   - 공용 11종(인과형 오개념 9종 포함) + PDF전용(paperOnly) 3종 (1000 짝꿍 선 잇기 · 몇천 색칠 · 4자리 모형 그리기)
   - 단순 계산 회귀 가짜 오개념 제거 → 실제 개념·원인 진단형으로 교체
   - 선행 금지: 만(10000) 이상, 네 자리 세로 덧셈·뺄셈, 곱셈·나눗셈 기호 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  function read4D(n) {
    return (ko && typeof ko.readNumber === 'function') ? ko.readNumber(n) : String(n);
  }

  MathBank.helpers.registerVariants('2-2-u1', [
    /* ==================== Lv.1 변형·오개념·PDF전용 (4종) ==================== */
    {
      id: 'u22_1_v1_misc_1000_concept',
      lessonIds: ['2-2-u1-l1'],
      level: 1,
      family: 'f_make_1000',
      misconception: true,
      misconceptionCode: 'THOUSAND_CONCEPT_ERROR',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const wrongStmts = [
          { fp: 'ilcheon', txt: '1000은 ‘일천’이라고 읽음' },
          { fp: '990p1', txt: '990보다 1 큰 수가 1000' },
          { fp: '999p10', txt: '999보다 10 큰 수가 1000' },
          { fp: '100x9', txt: '100이 9개 모이면 1000' }
        ];
        const w = rng.pick(wrongStmts);
        const rights = [
          '100이 10개 모이면 1000',
          '999보다 1 큰 수가 1000',
          '900보다 100 큰 수가 1000',
          '1000은 ‘천’이라고 읽음'
        ];
        return {
          fp: 'u22_1_v1_m1k_' + w.fp,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l1',
          prompt: '<b>1000</b>에 대한 설명 중에서 <b>잘못된 것</b>을 고르세요.',
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, w.txt, rng.shuffle(rights).slice(0, 3)),
          answer: w.txt,
          answerDisplay: w.txt,
          hints: ['1000은 100이 10개, 999보다 1 큰 수, 900보다 100 큰 수이며 ‘천’이라고 읽어요.', '잘못된 설명은 ‘' + w.txt + '’예요.'],
          explanation: '1000은 100이 10개이고 ‘천’이라고 읽으므로 ‘' + w.txt + '’가 잘못된 설명입니다.',
          parentTip: '1000의 핵심 성질과 ‘천’ 읽기 약속을 스스로 점검하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_1_v1_repr_bill_to_b10',
      lessonIds: ['2-2-u1-l6', '2-2-u1-l7'],
      level: 1,
      family: 'f_compare_repr_4d',
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const th1 = rng.int(2, 5), h1 = rng.int(1, 5), t1 = rng.int(1, 5), o1 = rng.int(1, 5);
        const v1 = th1 * 1000 + h1 * 100 + t1 * 10 + o1;
        const th2 = rng.int(2, 5), h2 = rng.int(1, 5), t2 = rng.int(1, 5);
        let v2 = th2 * 1000 + h2 * 100 + t2 * 10;
        if (v2 === v1) v2 += 100;
        const askBig = rng.bool();
        const ans = askBig ? (v1 > v2 ? '가' : '나') : (v1 < v2 ? '가' : '나');
        return {
          fp: 'u22_1_v1_bb_' + v1 + '_' + v2 + '_' + (askBig ? 'b' : 's'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
          prompt: '가(수 모형)와 나(돈)가 나타내는 수 중에서 더 <b>' + (askBig ? '큰' : '작은') + '</b> 쪽은 어느 쪽인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            connector: 'vs',
            items: [
              { label: '가 (수 모형)', visual: { type: 'base10-4digit', th: th1, h: h1, t: t1, o: o1 } },
              { label: '나 (돈)', visual: { type: 'coin-bill-set', b1000: Math.floor(v2 / 1000), c100: Math.floor((v2 % 1000) / 100), c10: Math.floor((v2 % 100) / 10) } }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, ['가', '나', '두 수가 같다', '알 수 없다']),
          answer: ans,
          answerDisplay: ans + ' (가 ' + v1 + ' / 나 ' + v2 + ')',
          hints: ['가는 ' + v1 + ', 나는 ' + ko.w(v2, '을/를') + ' 나타내요.', '천의 자리부터 차례로 비교하면 더 ' + (askBig ? '큰' : '작은') + ' 쪽은 ' + ans + '예요.'],
          explanation: '가는 ' + v1 + ', 나는 ' + v2 + '이므로 더 ' + (askBig ? '큰' : '작은') + ' 쪽은 ' + ans + '입니다.',
          parentTip: '수 모형과 지폐·동전을 각각 네 자리 수로 바꾼 뒤 천의 자리부터 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_1_v1_misc_compare_3d_4d',
      lessonIds: ['2-2-u1-l6'],
      level: 1,
      family: 'f_compare_4d',
      misconception: true,
      misconceptionCode: 'COMPARE_3D_VS_4D',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const n3 = rng.int(850, 999);
        const n4 = rng.int(1005, 1490);
        const ans = n4 + ' · 네 자리 수이므로';
        return {
          fp: 'u22_1_v1_c34_' + n3 + '_' + n4,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
          prompt: H.withJosa(name, '이/가') + ' 맨 앞 숫자만 보고 <b>' + n3 + '</b>' + ko.j(n3, '이/가') + ' <b>' + n4 + '</b>보다 크다고 틀렸습니다. <b>더 큰 수와 바른 까닭</b>을 고르세요.',
          visual: { type: 'formula-card', html: '<b>' + n3 + '</b> &nbsp;&nbsp;vs&nbsp;&nbsp; <b>' + n4 + '</b>' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            n3 + ' · 맨 앞 숫자가 큼',
            n3 + ' · 숫자 9가 들어 있음',
            '두 수의 크기가 같음'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['수의 크기를 비교할 때는 자리 수부터 먼저 비교해야 해요.', ko.w(n4, '은/는') + ' 네 자리 수이고 ' + ko.w(n3, '은/는') + ' 세 자리 수이므로 ' + ko.w(n4, '이/가') + ' 더 커요.'],
          explanation: '자리 수가 더 많은 네 자리 수 ' + ko.w(n4, '이/가') + ' 세 자리 수 ' + n3 + '보다 큽니다.',
          parentTip: '987 vs 1024처럼 맨 앞 숫자만 보고 틀리는 오개념을 ‘자리 수 먼저!’ 원칙으로 교정해 주세요.'
        };
      }
    },
    {
      id: 'u22_1_p1_match_make1000',
      lessonIds: ['2-2-u1-l1'],
      level: 1,
      family: 'f_make_1000',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sets = [
          [
            { left: '300', right: '700' },
            { left: '800', right: '200' },
            { left: '500', right: '500' },
            { left: '100', right: '900' }
          ],
          [
            { left: '400', right: '600' },
            { left: '700', right: '300' },
            { left: '990', right: '10' },
            { left: '999', right: '1' }
          ]
        ];
        const picked = rng.pick(sets);
        const leftList = picked.map(function (p) { return p.left; });
        let rightList = rng.shuffle(picked.map(function (p) { return p.right; }));
        if (picked.every(function (p, i) { return rightList[i] === p.right; })) {
          rightList = rightList.slice(1).concat([rightList[0]]);
        }
        const ansText = picked.map(function (p) { return p.left + '-' + p.right; }).join(', ');
        return {
          fp: 'u22_1_p1_mm1k_' + leftList[0],
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l1',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 1000 짝꿍 선 잇기',
          prompt: '두 수를 더하여 <b>1000</b>이 되도록 왼쪽과 오른쪽을 알맞게 <b>선으로 이어 보세요</b>.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 더해서 1000이 되는 짝꿍끼리 연필로 이어 보세요.',
          answer: ansText,
          answerDisplay: ansText,
          hints: ['10 만들기 짝꿍(3+7=10, 8+2=10...)을 떠올리면 몇백 짝꿍도 바로 찾을 수 있어요.', '990과 10, 999와 1도 합하면 1000이 돼요.'],
          explanation: ansText + '로 연결하면 모두 합이 1000이 됩니다.',
          scoringCriteria: '4쌍을 모두 알맞게 선으로 이었으면 정답',
          parentTip: '익힘 7쪽 4번 원형입니다. 1000 만들기 짝꿍 감각을 선 잇기로 확인해 주세요.'
        };
      }
    },

    /* ==================== Lv.2 변형·오개념·PDF전용 (10종) ==================== */
    {
      id: 'u22_1_v2_misc_100s_to_th_why',
      lessonIds: ['2-2-u1-l2'],
      level: 2,
      family: 'f_hundreds_equiv',
      misconception: true,
      misconceptionCode: 'HUNDREDS_30_AS_300_ERR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const k = rng.pick([2, 3, 4, 5, 6]);
        const hCnt = k * 10;
        const rightVal = k * 1000;
        const wrongVal = k * 100;
        const ans = '100이 10개이면 1000이므로 ' + hCnt + '개는 ' + ko.w(wrongVal, '이/가') + ' 아니라 ' + rightVal + '임';
        return {
          fp: 'u22_1_v2_h30w_' + k,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l2',
          sourceTag: '★개념 특화 · 100 묶음 몇천 환산 오개념',
          prompt: H.withJosa(name, '이/가') + ' <b>100 모형 ' + hCnt + '개</b>가 나타내는 수를 <b>' + wrongVal + '</b>이라고 잘못 썼습니다. 틀린 까닭은?',
          visual: { type: 'formula-card', html: '<b>100이 ' + hCnt + '개</b> &nbsp;≠&nbsp; <b>' + wrongVal + '</b> (?)' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '100이 10개이면 100이기 때문',
            '100 모형은 10개씩 묶을 수 없기 때문',
            '바르게 써서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['100이 10개 = 1000이므로 100이 ' + hCnt + '개이면 1000이 ' + k + '개인 ' + rightVal + '이에요!'],
          explanation: '100이 10개 = 1000이므로 100이 ' + hCnt + '개는 ' + rightVal + '입니다.',
          parentTip: '익힘 8쪽 1번(‘백 모형 20개 = 2000’)에서 0을 하나 빠뜨리는 대표 실수를 교정합니다.'
        };
      }
    },
    {
      id: 'u22_1_v2_misc_mid_zero_why_4d',
      lessonIds: ['2-2-u1-l3', '2-2-u1-l7'],
      level: 2,
      family: 'f_read_write_4d',
      misconception: true,
      misconceptionCode: 'MID_ZERO_OMIT_4D_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const th = rng.int(2, 9);
        const t = rng.int(2, 9);
        const o = rng.int(1, 9);
        const rightNum = th * 1000 + t * 10 + o;
        const wrong3d = th * 100 + t * 10 + o;
        const word = read4D(rightNum);
        const ans = '백의 자리 0을 안 써서 세 자리 수가 됨';
        return {
          fp: 'u22_1_v2_mzw4_' + rightNum,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l3',
          prompt: H.withJosa(name, '이/가') + ' <b>‘' + word + '’</b>을 숫자로 <b>' + wrong3d + '</b>라고 잘못 썼습니다. 틀린 까닭으로 알맞은 것은?',
          visual: { type: 'base10-4digit', th: th, h: 0, t: t, o: o },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '천의 자리 숫자를 잘못 써서',
            '십의 자리와 일의 자리를 바꿔서',
            '일의 자리에 0을 빼먹어서'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 수: ' + rightNum + ')',
          hints: [
            ko.w(word, '은/는') + ' 1000이 ' + th + '개, 100이 0개, 10이 ' + t + '개, 1이 ' + o + '개인 네 자리 수예요.',
            '백의 자리가 비어 있을 때 0을 꼭 써야 ' + ko.w(rightNum, '이/가') + ' 돼요.'
          ],
          explanation: '백의 자리에 0을 쓰지 않아 세 자리 수 ' + ko.w(wrong3d, '이/가') + ' 되었으므로, 백의 자리에 0을 넣어 ' + rightNum + '으로 써야 합니다.',
          parentTip: '‘칠천오십칠’을 757로 쓰는 대표 실수의 원인을 자릿값 모형으로 진단하는 문항입니다.'
        };
      }
    },
    {
      id: 'u22_1_v2_misc_digit_vs_val_why',
      lessonIds: ['2-2-u1-l4'],
      level: 2,
      family: 'f_digit_value_4d',
      misconception: true,
      misconceptionCode: 'DIGIT_VS_PLACE_VAL_ERR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const ds = H.distinctInts(rng, 4, 2, 9);
        const num = ds[0] * 1000 + ds[1] * 100 + ds[2] * 10 + ds[3];
        const pIdx = rng.pick([0, 1]); // 천 또는 백
        const target = ds[pIdx];
        const realVal = target * (pIdx === 0 ? 1000 : 100);
        const placeName = pIdx === 0 ? '천의 자리' : '백의 자리';
        const highlighted = String(num).split('').map(function (ch, idx) {
          return idx === pIdx ? ('<u class="u-hl">' + ch + '</u>') : ch;
        }).join('');
        const ans = placeName + ' 숫자이므로 나타내는 값은 ' + ko.w(target, '이/가') + ' 아니라 ' + realVal + '임';
        return {
          fp: 'u22_1_v2_dvvw_' + num + '_' + pIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l4',
          sourceTag: '★개념 특화 · 자리 숫자 vs 자릿값 구별',
          prompt: H.withJosa(name, '이/가') + ' 네 자리 수 <b>' + highlighted + '</b>에서 밑줄 친 숫자가 <b>나타내는 값</b>을 <b>' + target + '</b>이라고 잘못 썼습니다. 틀린 까닭은?',
          visual: { type: 'place-table', rows: [{ digits: ds.map(String) }] },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '일의 자리 숫자이므로 ' + ko.w(target, '이/가') + ' 맞음',
            placeName + ' 숫자라서 나타내는 값이 ' + (target * 10) + '임',
            '자릿값은 언제나 한 자리 숫자로만 써야 함'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['밑줄 친 ' + ko.w(target, '은/는') + ' ' + placeName + '에 있으므로 ' + ko.w(realVal, '을/를') + ' 나타내요!'],
          explanation: placeName + '의 숫자 ' + ko.w(target, '은/는') + ' ' + ko.w(realVal, '을/를') + ' 나타내는데 자리의 숫자만 그대로 적었습니다.',
          parentTip: '‘자리의 숫자(7)’와 ‘나타내는 값(700)’을 혼동하는 대표 오개념을 진단합니다.'
        };
      }
    },
    {
      id: 'u22_1_v2_zero_pos_compare_4d',
      lessonIds: ['2-2-u1-l6', '2-2-u1-l7'],
      level: 2,
      family: 'f_zero_place_4d',
      misconception: true,
      misconceptionCode: 'ZERO_POSITION_4D',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const th = rng.int(2, 8);
        const a = rng.int(2, 6);
        const b = rng.int(a + 1, 9);
        const nH0 = th * 1000 + a * 10 + b;
        const nT0 = th * 1000 + a * 100 + b;
        const nO0 = th * 1000 + a * 100 + b * 10;
        const ans = nO0 + ' > ' + nT0 + ' > ' + nH0;
        return {
          fp: 'u22_1_v2_zpc4_' + th + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
          prompt: '같은 숫자를 썼지만 <b>0의 자리</b>가 다른 세 수 <b>' + nH0 + ', ' + nT0 + ', ' + nO0 + '</b>을 <b>큰 수부터</b> 바르게 비교한 것은?',
          visual: {
            type: 'place-table',
            rows: [
              { digits: String(nH0).split('') },
              { digits: String(nT0).split('') },
              { digits: String(nO0).split('') }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            nH0 + ' > ' + nT0 + ' > ' + nO0,
            nT0 + ' > ' + nO0 + ' > ' + nH0,
            '세 수의 크기가 모두 같다'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['세 수 모두 천의 자리는 ' + th + '으로 같으므로 백의 자리부터 비교해요.', '백의 자리가 0인 ' + ko.w(nH0, '이/가') + ' 가장 작고, 십의 자리가 ' + b + '인 ' + ko.w(nO0, '이/가') + ' 가장 커요.'],
          explanation: '0이 높은 자리에 있을수록 그 자리가 비어 작아지므로 큰 수부터 나열하면 ' + ans + '입니다.',
          parentTip: '5034, 5304, 5340을 나란히 비교하며 0이 놓인 자리의 역할을 깊이 이해시켜 주세요.'
        };
      }
    },
    {
      id: 'u22_1_v2_odd_one_out_4d',
      lessonIds: ['2-2-u1-l3', '2-2-u1-l4'],
      level: 2,
      family: 'f_place_expand_4d',
      misconception: true,
      misconceptionCode: 'REPR_MISMATCH_4D',
      patternType: 'odd-one-out',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const d = H.distinctInts(rng, 4, 2, 8);
        const th = d[0], h = d[1], t = d[2], o = d[3];
        const n = th * 1000 + h * 100 + t * 10 + o;
        const ok1 = read4D(n);
        const ok2 = '1000이 ' + th + ', 100이 ' + h + ', 10이 ' + t + ', 1이 ' + o;
        const ok3 = '1000이 ' + (th - 1) + ', 100이 ' + (h + 10) + ', 10이 ' + t + ', 1이 ' + o;
        const bad = '1000이 ' + th + ', 100이 ' + t + ', 10이 ' + h + ', 1이 ' + o;
        return {
          fp: 'u22_1_v2_ooo4_' + n,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l4',
          prompt: '네 자리 수 <b>' + n + '</b>을 여러 가지로 나타냈습니다. <b>다른 수</b>를 나타내는 것은 어느 것인가요?',
          visual: { type: 'place-table', rows: [{ digits: d.map(String) }] },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, bad, [ok1, ok2, ok3]),
          answer: bad,
          answerDisplay: bad,
          hints: ['100이 ' + (h + 10) + '개는 1000이 1개와 100이 ' + h + '개와 같아요.', '백의 자리와 십의 자리가 뒤바뀐 보기가 다른 수예요.'],
          explanation: '‘' + bad + '’는 ' + (th * 1000 + t * 100 + h * 10 + o) + '을 나타내므로 ' + ko.w(n, '과/와') + ' 다른 수입니다.',
          parentTip: '표준 표현, 한글 읽기, 100 모형 재묶음 표현을 모두 같은 수로 연결하는 연습입니다.'
        };
      }
    },
    {
      id: 'u22_1_v2_misc_skip_boundary_why',
      lessonIds: ['2-2-u1-l5'],
      level: 2,
      family: 'f_skip_boundary_4d',
      misconception: true,
      misconceptionCode: 'SKIP_BOUNDARY_4D_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const th = rng.int(2, 8);
        const start = th * 1000 + 970;
        const seq = [start, start + 10, start + 20, start + 30];
        const rightAns = seq[3];
        const wrongSameTh = th * 1000;
        const ans = '천의 자리를 1 올리지 않아 ' + ko.w(wrongSameTh, '이/가') + ' 됨';
        return {
          fp: 'u22_1_v2_sbw4_' + start,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l5',
          prompt: '10씩 뛰어 세기 기차에서 ' + H.withJosa(name, '이/가') + ' 빈칸에 <b>' + wrongSameTh + '</b>이라고 잘못 적었습니다. 틀린 까닭으로 알맞은 것은?',
          visual: {
            type: 'skip-train',
            items: [{ val: String(seq[0]) }, { val: String(seq[1]) }, { val: String(seq[2]), hi: true }, { blank: true, mark: '□' }]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '10씩이 아니라 100씩 뛰어 세어서',
            '거꾸로 뛰어 세어야 하는데 더해서',
            '십의 자리 숫자를 1 덜 적어서'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 수: ' + rightAns + ')',
          hints: [seq[2] + '에서 10 커지면 990이 1000이 되면서 천의 자리가 1 올라가요.', '따라서 ' + ko.w(wrongSameTh, '이/가') + ' 아니라 ' + ko.w(rightAns, '이/가') + ' 되어야 해요.'],
          explanation: seq[2] + '에서 10만큼 커지면 천의 자리가 1 올라가 ' + ko.w(rightAns, '이/가') + ' 되는데, 천의 자리를 그대로 두어 틀렸습니다.',
          parentTip: '2990→3000처럼 천의 자리까지 연쇄 올림이 일어나는 경계를 진단하는 문항입니다.'
        };
      }
    },
    {
      id: 'u22_1_v2_misc_6999_vs_7001',
      lessonIds: ['2-2-u1-l6'],
      level: 2,
      family: 'f_compare_4d',
      misconception: true,
      misconceptionCode: 'COMPARE_MANY_NINES_4D',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const th = rng.int(3, 9);
        const small = (th - 1) * 1000 + 990 + rng.pick([8, 9]);
        const big = th * 1000 + rng.pick([1, 2, 10]);
        const ans = big + ' · 천의 자리가 더 큼';
        return {
          fp: 'u22_1_v2_6999_' + small + '_' + big,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
          prompt: '자릿값 표의 두 수 <b>' + small + '</b>과 <b>' + big + '</b>을 비교할 때, <b>더 큰 수와 까닭</b>이 바르게 짝지어진 것을 고르세요.',
          visual: {
            type: 'place-table',
            rows: [{ digits: String(small).split('') }, { digits: String(big).split('') }]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            small + ' · 큰 숫자 9가 더 많음',
            small + ' · 일의 자리 숫자가 더 큼',
            '두 수의 크기가 같음'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['숫자 9가 세 개나 있어도 네 자리 수는 가장 높은 천의 자리부터 비교해요.', '천의 자리가 ' + th + ' > ' + (th - 1) + '이므로 ' + ko.w(big, '이/가') + ' 더 커요.'],
          explanation: small + '에 9가 많아도 천의 자리가 ' + th + ' > ' + (th - 1) + '이므로 ' + ko.w(big, '이/가') + ' 더 큽니다.',
          parentTip: '익힘 16쪽 2번(6999 vs 7100)처럼 9가 많은 수에 속지 않도록 높은 자리 우선 원칙을 다져 주세요.'
        };
      }
    },
    {
      id: 'u22_1_v2_compare_dialogue',
      lessonIds: ['2-2-u1-l6'],
      level: 2,
      family: 'f_compare_method_4d',
      misconception: true,
      misconceptionCode: 'COMPARE_ORDER_METHOD_4D',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 3);
        const ans = names[0];
        const clues = rng.shuffle([
          '<b>' + names[0] + '</b>: 자리 수가 같으면 천의 자리부터 차례로 비교해야 해.',
          '<b>' + names[1] + '</b>: 언제나 일의 자리 숫자가 큰 수가 더 큰 수야.',
          '<b>' + names[2] + '</b>: 자리 수와 상관없이 맨 앞 숫자만 크면 더 큰 수야.'
        ]);
        return {
          fp: 'u22_1_v2_cdlg_' + names[0],
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
          prompt: '네 자리 수의 크기를 비교하는 방법에 대해 <b>바르게 말한 친구</b>를 고르세요.',
          visual: { type: 'clue-box', title: '친구들의 설명', clues: clues },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [names[1], names[2], '모두 틀림']),
          answer: ans,
          answerDisplay: ans,
          hints: ['자리 수를 먼저 확인하고, 자리 수가 같으면 천→백→십→일의 자리 순서로 비교해요.', '바르게 말한 친구는 ' + ans + '이에요.'],
          explanation: '자리 수가 같은 네 자리 수는 천의 자리부터 차례대로 비교해야 하므로 ' + H.withJosa(ans, '이/가') + ' 바르게 말했습니다.',
          parentTip: '익힘 17쪽 3번 원형입니다. 크기 비교 원칙을 아이가 말로 설명해 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_1_p2_color_thousands',
      lessonIds: ['2-2-u1-l2'],
      level: 2,
      family: 'f_thousands_basic',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const k = rng.int(3, 8);
        const val = k * 1000;
        const word = read4D(val);
        return {
          fp: 'u22_1_p2_cth_' + k,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l2',
          paperOnly: true,
          sourceTag: '교과서 원형 · PDF 몇천 색칠',
          prompt: '<b>‘' + word + '’</b>만큼 1000 모형을 색칠하고, 아래 답 칸에 숫자로 써 보세요.',
          visual: {
            type: 'base10-color-sheet',
            mode: 'color',
            maxTh: 9, maxH: 0, maxT: 0, maxO: 0,
            filledTh: 0,
            caption: '1000 모형을 알맞은 개수만큼 색칠해 보세요.'
          },
          inputType: 'paper-draw',
          needsAnswerBox: true,
          answerPrefix: '숫자:',
          drawGuide: '※ 1000 모형을 ' + word + '만큼 색칠하고 숫자로 적어 보세요.',
          answer: String(val),
          answerDisplay: '1000 모형 ' + k + '개 색칠 / ' + val,
          hints: ['‘' + word + '’은 1000이 ' + k + '개인 수예요.', '1000 모형 ' + k + '개를 색칠하고 숫자로 ' + val + '이라고 써요.'],
          explanation: ko.w(word, '은/는') + ' 1000이 ' + k + '개인 수이므로 1000 모형 ' + k + '개를 색칠하고 ' + val + '이라고 씁니다.',
          scoringCriteria: '1000 모형 ' + k + '개 색칠 + 숫자 ' + val + ' 정확히 기재 시 정답',
          parentTip: '교과서 19쪽 3번 원형입니다.'
        };
      }
    },
    {
      id: 'u22_1_p2_draw_4d_models',
      lessonIds: ['2-2-u1-l3'],
      level: 2,
      family: 'f_b10_4d',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const nums = [3204, 4052, 2340, 5106, 3045];
        const num = rng.pick(nums);
        const th = Math.floor(num / 1000);
        const h = Math.floor((num % 1000) / 100);
        const t = Math.floor((num % 100) / 10);
        const o = num % 10;
        return {
          fp: 'u22_1_p2_d4m_' + num,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l3',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 4자리 모형 그리기',
          prompt: '네 자리 수 <b>' + num + '</b>을 <b>1000, 100, 10, 1 모형</b> 기호로 알맞게 그려 나타내 보세요.',
          visual: {
            type: 'base10-color-sheet',
            mode: 'draw-box',
            digits: 4,
            itemLabel: '나타낼 수',
            priceLabel: String(num)
          },
          inputType: 'paper-draw',
          drawGuide: '※ 0인 자리는 그리지 않고 비워 두며 각 칸에 알맞은 개수만큼 그려 보세요.',
          answer: '1000: ' + th + '개, 100: ' + h + '개, 10: ' + t + '개, 1: ' + o + '개',
          answerDisplay: '1000 모형 ' + th + '개, 100 모형 ' + h + '개, 10 모형 ' + t + '개, 1 모형 ' + o + '개',
          hints: [ko.w(num, '은/는') + ' 1000이 ' + th + '개, 100이 ' + h + '개, 10이 ' + t + '개, 1이 ' + o + '개예요.', '0인 자리는 빈칸으로 두어야 해요.'],
          explanation: ko.w(num, '은/는') + ' 1000 모형 ' + th + '개, 100 모형 ' + h + '개, 10 모형 ' + t + '개, 1 모형 ' + o + '개로 나타냅니다.',
          scoringCriteria: '1000(' + th + '개), 100(' + h + '개), 10(' + t + '개), 1(' + o + '개) — 0개 칸 비워 둠 — 모두 맞으면 정답',
          parentTip: '익힘 11쪽 2번(3204를 1000·100·10·1로 나타내기) 원형입니다.'
        };
      }
    }
  ]);
})(window);
