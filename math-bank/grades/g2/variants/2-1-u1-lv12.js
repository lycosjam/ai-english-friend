/* =========================================================
   grades/g2/variants/2-1-u1-lv12.js · 2학년 1학기 1단원 [세 자리 수] 변형·오개념·PDF전용 Lv.1~2 (13종)
   - 공용 10종 + PDF전용(paperOnly) 3종 (선 잇기 · 빈 수 모형 색칠 · 시장놀이 모형 그리기)
   - 단순 계산 회귀 가짜 오개념 완전 제거 → 실제 개념·원인 진단형으로 교체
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
    /* ==================== Lv.1 변형·오개념·PDF전용 (4종) ==================== */
    {
      id: 'u21_1_v1_misc_100_concept',
      lessonIds: ['2-1-u1-l1'],
      level: 1,
      family: 'f_100_relation',
      misconception: true,
      misconceptionCode: 'HUNDRED_CONCEPT_ERROR',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const wrongStatements = [
          { fp: '90p1', txt: '90보다 1 큰 수가 100' },
          { fp: '99p10', txt: '99보다 10 큰 수가 100' },
          { fp: '10x9', txt: '10이 9개 모이면 100' },
          { fp: 'read', txt: '100은 ‘십십’이라 읽음' }
        ];
        const w = rng.pick(wrongStatements);
        const rights = [
          '10이 10개 모이면 100',
          '99보다 1 큰 수가 100',
          '90보다 10 큰 수가 100',
          '100은 ‘백’이라고 읽음'
        ];
        const pickedRights = rng.shuffle(rights).slice(0, 3);
        return {
          fp: 'u21_1_v1_m100_' + w.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l1',
          prompt: '<b>100</b>에 대한 설명 중에서 <b>잘못된 것</b>을 고르세요.',
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, w.txt, pickedRights),
          answer: w.txt,
          answerDisplay: w.txt,
          hints: [
            '100은 10이 10개, 99보다 1 큰 수, 90보다 10 큰 수예요.',
            '‘' + w.txt + '’' + ko.j(w.txt, '은/는') + ' 100에 대한 잘못된 설명이에요.'
          ],
          explanation: '100은 10이 10개, 99보다 1 큰 수, 90보다 10 큰 수이고 ‘백’이라고 읽으므로 ‘' + w.txt + '’' + ko.j(w.txt, '이/가') + ' 잘못된 설명입니다.',
          parentTip: '100의 세 가지 핵심 의미(10이 10개 / 99+1 / 90+10)를 스스로 구별하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_v1_misc_hundreds_ox',
      lessonIds: ['2-1-u1-l2'],
      level: 1,
      family: 'f_hundreds_read',
      misconception: true,
      misconceptionCode: 'HUNDREDS_READ_ERROR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const h = rng.int(3, 8);
        const num = h * 100;
        const word = read3D(num);
        const wrongH = h === 8 ? 7 : h + 1;
        const wrongWord = read3D(wrongH * 100);
        const askWrong = rng.bool();
        if (askWrong) {
          const ans = ko.w(num, '은/는') + ' ‘' + wrongWord + '’이라 읽음';
          return {
            fp: 'u21_1_v1_hox_w_' + h,
            lessonId: (ctx && ctx.lessonId) || '2-1-u1-l2',
            prompt: '수 모형을 보고 <b>잘못 설명한 것</b>을 고르세요.',
            visual: { type: 'base10-3digit', h: h, t: 0, o: 0, hideEmpty: true },
            inputType: 'choice',
            choices: H.buildConceptChoices(rng, ans, [
              '100 모형이 ' + h + '개 있음',
              '100이 ' + h + '개이면 ' + num,
              ko.w(num, '은/는') + ' ‘' + word + '’이라 읽음'
            ]),
            answer: ans,
            answerDisplay: ans,
            hints: ['100 모형 개수를 먼저 세어 보세요.', ko.w(num, '은/는') + ' ‘' + word + '’이라고 읽어야 바릅니다.'],
            explanation: '100 모형이 ' + h + '개이므로 ' + num + '이고 ‘' + word + '’이라고 읽습니다.',
            parentTip: '익힘 9쪽 5번 원형입니다. 모형 개수, 숫자 표기, 한글 읽기가 모두 일치하는지 확인하게 해 주세요.'
          };
        }
        const ans = '100이 ' + h + '개이므로 ' + num;
        return {
          fp: 'u21_1_v1_hox_r_' + h,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l2',
          prompt: '수 모형을 보고 <b>바르게 설명한 것</b>을 고르세요.',
          visual: { type: 'base10-3digit', h: h, t: 0, o: 0, hideEmpty: true },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '100 모형이 ' + wrongH + '개 있음',
            '나타내는 수는 ' + (h * 10),
            ko.w(num, '은/는') + ' ‘' + wrongWord + '’이라 읽음'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['100 모형이 모두 ' + h + '개 놓여 있어요.', '100이 ' + h + '개이면 ' + num + '(' + word + ')이에요.'],
          explanation: '100 모형이 ' + h + '개이므로 나타내는 수는 ' + num + '(' + word + ')입니다.',
          parentTip: '모형의 개수와 몇백의 읽기를 정확히 짝짓는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_1_v1_repr_b10_coin',
      lessonIds: ['2-1-u1-l6', '2-1-u1-l7'],
      level: 1,
      family: 'f_compare_repr',
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const h1 = rng.int(2, 6);
        const t1 = rng.int(1, 6);
        const o1 = rng.int(1, 7);
        const n1 = h1 * 100 + t1 * 10 + o1;
        const h2 = rng.int(2, 6);
        const t2 = rng.int(1, 6);
        const o2 = rng.int(1, 7);
        const n2 = h2 * 100 + t2 * 10 + o2;
        if (n1 === n2) return null;
        const askBig = rng.bool();
        const ans = askBig ? (n1 > n2 ? '가' : '나') : (n1 < n2 ? '가' : '나');
        return {
          fp: 'u21_1_v1_bc_' + n1 + '_' + n2 + '_' + (askBig ? 'b' : 's'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          prompt: '가(수 모형)와 나(동전)가 나타내는 수 중에서 더 <b>' + (askBig ? '큰' : '작은') + '</b> 쪽은 어느 쪽인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '가 (수 모형)', visual: { type: 'base10-3digit', h: h1, t: t1, o: o1 } },
              { label: '나 (동전)', visual: { type: 'coin-bill-set', b1000: 0, c100: h2, c10: t2, c1: o2 } }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, ['가', '나', '둘이 같다', '알 수 없다']),
          answer: ans,
          answerDisplay: ans + ' (가 ' + n1 + ' / 나 ' + n2 + ')',
          hints: ['가는 ' + n1 + ', 나는 ' + ko.w(n2, '을/를') + ' 나타내요.', ko.w(n1, '과/와') + ' ' + n2 + ' 중 더 ' + (askBig ? '큰' : '작은') + ' 쪽은 ' + ans + '예요.'],
          explanation: '가는 ' + n1 + ', 나는 ' + n2 + '이므로 더 ' + (askBig ? '큰' : '작은') + ' 쪽은 ' + ans + '입니다.',
          parentTip: '수 모형과 동전이라는 서로 다른 표현을 숫자로 바꾼 뒤 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_p1_match_3d_read',
      lessonIds: ['2-1-u1-l2', '2-1-u1-l3'],
      level: 1,
      family: 'f_read_write_3d',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const isHundreds = lid === '2-1-u1-l2' ? true : (lid === '2-1-u1-l3' ? false : rng.bool());
        let pairs;
        if (isHundreds) {
          const hs = H.distinctInts(rng, 4, 2, 9);
          pairs = hs.map(function (h) {
            return { left: (h * 100) + ' (100이 ' + h + '개)', right: read3D(h * 100) };
          });
        } else {
          const ds = H.distinctInts(rng, 3, 2, 9);
          const a = ds[0], b = ds[1], c = ds[2];
          const nums = [a * 100 + b * 10 + c, b * 100 + c * 10 + a, c * 100 + a, a * 100 + c * 10];
          pairs = nums.map(function (n) { return { left: String(n), right: read3D(n) }; });
        }
        const leftList = pairs.map(function (p) { return p.left; });
        let rightList = rng.shuffle(pairs.map(function (p) { return p.right; }));
        if (pairs.every(function (p, idx) { return rightList[idx] === p.right; })) {
          rightList = rightList.slice(1).concat([rightList[0]]);
        }
        const ansText = pairs.map(function (p) { return p.left + '-' + p.right; }).join(', ');
        return {
          fp: 'u21_1_p1_mr_' + (isHundreds ? 'h' : '3d') + '_' + leftList.join('_'),
          lessonId: lid || (isHundreds ? '2-1-u1-l2' : '2-1-u1-l3'),
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 선 잇기',
          prompt: '관계있는 것끼리 알맞게 <b>선으로 이어 보세요</b>.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 왼쪽 수와 알맞은 읽기를 연필로 이어 보세요.',
          answer: ansText,
          answerDisplay: ansText,
          hints: [
            '같은 숫자가 섞여 있으므로 백의 자리 숫자부터 꼼꼼히 확인하세요.',
            '0이 들어 있는 자리는 읽지 않아요.'
          ],
          explanation: ansText + '로 연결하면 바릅니다.',
          scoringCriteria: '4쌍을 모두 알맞게 선으로 이었으면 정답',
          parentTip: '익힘 8쪽 2번·10쪽 2번 원형입니다. 숫자가 비슷한 보기(예: 285·852·582)를 구별해 잇는 연습입니다.'
        };
      }
    },

    /* ==================== Lv.2 변형·오개념·PDF전용 (9종) ==================== */
    {
      id: 'u21_1_v2_misc_mid_zero_why',
      lessonIds: ['2-1-u1-l3'],
      level: 2,
      family: 'f_read_write_3d',
      misconception: true,
      misconceptionCode: 'MID_ZERO_OMIT_3D',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const h = rng.int(2, 9);
        const o = rng.int(1, 9);
        const rightNum = h * 100 + o;
        const wrong2d = h * 10 + o;
        const word = read3D(rightNum);
        const ans = '십의 자리 0을 안 써서';
        return {
          fp: 'u21_1_v2_mzw_' + rightNum,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l3',
          prompt: H.withJosa(name, '이/가') + ' <b>‘' + word + '’</b>' + ko.j(word, '을/를') + ' 숫자로 <b>' + wrong2d + '</b>라고 잘못 썼습니다. 틀린 까닭으로 알맞은 것은?',
          visual: { type: 'base10-3digit', h: h, t: 0, o: o },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '백의 자리 숫자를 잘못 써서',
            '일의 자리 0을 안 써서',
            '백과 일의 자리를 바꿔 써서'
          ]),
          answer: ans,
          answerDisplay: ans + ' (' + rightNum + ')',
          hints: [
            ko.w(word, '은/는') + ' 100이 ' + h + '개, 10이 0개, 1이 ' + o + '개인 세 자리 수예요.',
            '10 모형이 없더라도 십의 자리에 0을 꼭 써서 ' + rightNum + '으로 써야 해요.'
          ],
          explanation: '십의 자리가 비어 있을 때 0을 쓰지 않으면 두 자리 수(' + wrong2d + ')가 되므로 십의 자리에 0을 써서 ' + rightNum + '으로 써야 합니다.',
          parentTip: '단순히 답만 쓰는 것을 넘어 왜 0을 써야 하는지 자릿값 원리로 짚어 주는 오개념 진단 문항입니다.'
        };
      }
    },
    {
      id: 'u21_1_v2_odd_one_out_3d',
      lessonIds: ['2-1-u1-l4'],
      level: 2,
      family: 'f_place_expand',
      misconception: true,
      misconceptionCode: 'REPR_MISMATCH_3D',
      patternType: 'odd-one-out',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const h = rng.int(2, 8);
        const t = rng.int(1, 8);
        const o = rng.int(1, 8);
        if (t === o) return null;
        const num = h * 100 + t * 10 + o;
        const word = read3D(num);
        const wrongChoice = rng.pick([
          (h * 100) + ' + ' + (o * 10) + ' + ' + t,
          '100이 ' + h + ', 10이 ' + o + ', 1이 ' + t,
          read3D(h * 100 + o * 10 + t)
        ]);
        const rights = [
          (h * 100) + ' + ' + (t * 10) + ' + ' + o,
          '100이 ' + h + ', 10이 ' + t + ', 1이 ' + o,
          word
        ];
        return {
          fp: 'u21_1_v2_odd_' + num + '_' + wrongChoice.slice(0, 6),
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l4',
          prompt: '세 자리 수 <b>' + num + '</b>' + ko.j(num, '을/를') + ' 여러 가지로 나타냈습니다. <b>다른 수</b>를 나타내는 것은 어느 것인가요?',
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, wrongChoice, rights),
          answer: wrongChoice,
          answerDisplay: wrongChoice,
          hints: [
            num + ' = ' + (h * 100) + ' + ' + (t * 10) + ' + ' + o + '이고 ‘' + word + '’이라고 읽어요.',
            '십의 자리와 일의 자리가 뒤바뀐 보기가 다른 수예요.'
          ],
          explanation: '‘' + wrongChoice + '’' + ko.j(wrongChoice, '은/는') + ' ' + ko.w(h * 100 + o * 10 + t, '을/를') + ' 나타내므로 ' + ko.w(num, '과/와') + ' 다른 수입니다.',
          parentTip: '전개식·묶음 설명·읽기 표현을 모두 같은 세 자리 수로 연결하는 표현 전환 훈련입니다.'
        };
      }
    },
    {
      id: 'u21_1_v2_misc_digit_vs_val',
      lessonIds: ['2-1-u1-l4'],
      level: 2,
      family: 'f_digit_value',
      misconception: true,
      misconceptionCode: 'DIGIT_VS_PLACE_VALUE',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const ds = H.distinctInts(rng, 3, 2, 9);
        const h = ds[0], t = ds[1], o = ds[2];
        const num = h * 100 + t * 10 + o;
        const wrongPos = rng.pick(['h', 't']);
        const wrongStmt = wrongPos === 'h'
          ? ('숫자 ' + ko.w(h, '은/는') + ' ' + ko.w(h * 10, '을/를') + ' 나타냄')
          : ('숫자 ' + ko.w(t, '은/는') + ' ' + ko.w(t, '을/를') + ' 나타냄');
        const rights = [
          '백의 자리 숫자는 ' + h,
          wrongPos === 'h' ? ('숫자 ' + ko.w(t, '은/는') + ' ' + ko.w(t * 10, '을/를') + ' 나타냄') : ('숫자 ' + ko.w(h, '은/는') + ' ' + ko.w(h * 100, '을/를') + ' 나타냄'),
          '숫자 ' + ko.w(o, '은/는') + ' ' + ko.w(o, '을/를') + ' 나타냄'
        ];
        return {
          fp: 'u21_1_v2_dvv_' + num + '_' + wrongPos,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l4',
          prompt: '자릿값 표의 세 자리 수 <b>' + num + '</b>에 대한 설명 중 <b>잘못된 것</b>을 고르세요.',
          visual: { type: 'place-table-3d', rows: [{ digits: [String(h), String(t), String(o)] }] },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, wrongStmt, rights),
          answer: wrongStmt,
          answerDisplay: wrongStmt,
          hints: [
            '백의 자리 숫자는 몇백, 십의 자리 숫자는 몇십, 일의 자리 숫자는 몇을 나타내요.',
            wrongPos === 'h' ? ('백의 자리 ' + ko.w(h, '은/는') + ' ' + ko.w(h * 100, '을/를') + ' 나타내야 해요.') : ('십의 자리 ' + ko.w(t, '은/는') + ' ' + ko.w(t * 10, '을/를') + ' 나타내야 해요.')
          ],
          explanation: num + '에서 ' + ko.w(h, '은/는') + ' ' + (h * 100) + ', ' + ko.w(t, '은/는') + ' ' + (t * 10) + ', ' + ko.w(o, '은/는') + ' ' + ko.w(o, '을/를') + ' 나타내므로 ‘' + wrongStmt + '’' + ko.j(wrongStmt, '이/가') + ' 잘못된 설명입니다.',
          parentTip: '같은 숫자도 자리에 따라 나타내는 값이 달라짐을 오개념 보기를 통해 짚어 주세요.'
        };
      }
    },
    {
      id: 'u21_1_v2_repr_skip_rule_cmp',
      lessonIds: ['2-1-u1-l5'],
      level: 2,
      family: 'f_skip_rule',
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const same = rng.bool();
        const stepA = rng.pick([10, 100]);
        const stepB = same ? stepA : (stepA === 10 ? 100 : 10);
        const startA = rng.int(2, 5) * 100 + rng.int(1, 5) * 10;
        const startB = rng.int(2, 5) * 100 + rng.int(1, 5) * 10;
        const trainA = [0, 1, 2, 3].map(function (i) { return { val: String(startA + i * stepA) }; });
        const ticksB = [0, 1, 2, 3].map(function (i) { return { label: String(startB + i * stepB) }; });
        const ans = same ? ('둘 다 ' + stepA + '씩 커짐') : ('가 ' + stepA + '씩, 나 ' + stepB + '씩');
        return {
          fp: 'u21_1_v2_src_' + stepA + '_' + stepB,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l5',
          prompt: '<b>가</b>(기차)와 <b>나</b>(수직선)의 뛰어 세기 규칙을 바르게 비교한 것을 고르세요.',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            items: [
              { label: '가', visual: { type: 'skip-train', items: trainA } },
              { label: '나', visual: { type: 'number-line', ticks: ticksB } }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '둘 다 10씩 커짐',
            '둘 다 100씩 커짐',
            '가 10씩, 나 100씩',
            '가 100씩, 나 10씩'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '가는 ' + stepA + '씩 커지고, 나는 ' + stepB + '씩 커져요.',
            '따라서 ‘' + ans + '’' + ko.j(ans, '이/가') + ' 바른 설명이에요.'
          ],
          explanation: '가는 ' + stepA + '씩, 나는 ' + stepB + '씩 커지는 규칙입니다.',
          parentTip: '기차와 수직선처럼 서로 다른 도판에서도 뛰어 세기 간격을 똑같이 읽어 내는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_1_p2_color_base10',
      lessonIds: ['2-1-u1-l4'],
      level: 2,
      family: 'f_place_expand',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const h = rng.int(2, 7);
        const t = rng.int(1, 8);
        const o = rng.int(1, 8);
        const num = h * 100 + t * 10 + o;
        return {
          fp: 'u21_1_p2_cb10_' + num,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l4',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 수 모형 색칠',
          prompt: '세 자리 수 <b>' + num + '</b>만큼 100, 10, 1 모형을 색칠하고, 아래 빈칸에 각 자리의 값을 써넣으세요.',
          visual: {
            type: 'base10-color-sheet',
            mode: 'color',
            maxH: 9, maxT: 9, maxO: 9,
            filledH: 0, filledT: 0, filledO: 0,
            caption: num + ' = ( ) + ( ) + ( )'
          },
          inputType: 'paper-draw',
          drawGuide: '※ 100 모형 □개, 10 모형 □개, 1 모형 □개를 색칠하고 자릿값의 합을 써 보세요.',
          answer: num + ' = ' + (h * 100) + ' + ' + (t * 10) + ' + ' + o,
          answerDisplay: '100 모형 ' + h + '개, 10 모형 ' + t + '개, 1 모형 ' + o + '개 / ' + num + ' = ' + (h * 100) + ' + ' + (t * 10) + ' + ' + o,
          hints: [
            ko.w(num, '은/는') + ' 100이 ' + h + '개, 10이 ' + t + '개, 1이 ' + o + '개인 수예요.',
            '색칠한 모형 값을 합으로 쓰면 ' + (h * 100) + ' + ' + (t * 10) + ' + ' + o + '예요.'
          ],
          explanation: '100 모형 ' + h + '개(' + (h * 100) + '), 10 모형 ' + t + '개(' + (t * 10) + '), 1 모형 ' + o + '개(' + o + ')를 색칠하고 ' + num + ' = ' + (h * 100) + ' + ' + (t * 10) + ' + ' + o + '으로 씁니다.',
          scoringCriteria: '100 모형 ' + h + '개, 10 모형 ' + t + '개, 1 모형 ' + o + '개 색칠 및 전개식 ' + (h * 100) + ' + ' + (t * 10) + ' + ' + o + ' 완성 시 정답',
          parentTip: '익힘 12쪽 1번 원형입니다. 아이가 직접 색칠하며 자릿값 전개를 눈으로 익히게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_p2_draw_shop_money',
      lessonIds: ['2-1-u1-l3'],
      level: 2,
      family: 'f_money_3d',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const items = [
          { name: '색연필 세트', price: 342 },
          { name: '동화책', price: 425 },
          { name: '스케치북', price: 254 },
          { name: '필통', price: 506 },
          { name: '장난감 블록', price: 630 }
        ];
        const it = rng.pick(items);
        const h = Math.floor(it.price / 100);
        const t = Math.floor((it.price % 100) / 10);
        const o = it.price % 10;
        return {
          fp: 'u21_1_p2_dsm_' + it.price,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l3',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 모형 그리기',
          prompt: '<b>' + it.name + ' (' + it.price + '원)</b>을 사는 데 필요한 금액만큼 <b>100, 10, 1 모형</b>을 알맞게 그려 보세요.',
          visual: {
            type: 'base10-color-sheet',
            mode: 'draw-box',
            itemLabel: it.name,
            priceLabel: it.price + '원'
          },
          inputType: 'paper-draw',
          drawGuide: '※ 100 모형(□), 10 모형(막대), 1 모형(○)을 각 칸에 알맞은 개수만큼 그려 보세요.',
          answer: '100 모형 ' + h + '개, 10 모형 ' + t + '개, 1 모형 ' + o + '개',
          answerDisplay: '100 모형 ' + h + '개, 10 모형 ' + t + '개, 1 모형 ' + o + '개',
          hints: [
            it.price + '원은 100원 ' + h + '개, 10원 ' + t + '개, 1원 ' + o + '원이에요.',
            '0개인 자리는 아무것도 그리지 않고 비워 두어요.'
          ],
          explanation: it.price + '원은 100 모형 ' + h + '개, 10 모형 ' + t + '개, 1 모형 ' + o + '개로 나타냅니다.',
          scoringCriteria: '100 모형 ' + h + '개, 10 모형 ' + t + '개, 1 모형 ' + o + '개(0개는 빈칸)를 알맞게 그렸으면 정답',
          parentTip: '익힘 11쪽 4번 원형입니다. 506원·630원처럼 0이 있는 자리는 비워 두는지 꼭 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_v2_zero_place_compare_pair',
      lessonIds: ['2-1-u1-l3', '2-1-u1-l4'],
      level: 2,
      family: 'f_zero_role_3d',
      misconception: true,
      misconceptionCode: 'ZERO_POSITION_3D',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const h = rng.int(2, 5);
        const d = rng.int(3, 7);
        const nMid0 = h * 100 + d;
        const nEnd0 = h * 100 + d * 10;
        const ans = ko.w(nEnd0, '은/는') + ' 10이 ' + d + '개임';
        return {
          fp: 'u21_1_v2_zpc_' + h + '_' + d,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l3',
          prompt: '두 세 자리 수 <b>' + nMid0 + '</b>' + ko.j(nMid0, '과/와') + ' <b>' + nEnd0 + '</b>의 수 모형을 살펴보고 <b>바르게 설명한 것</b>을 고르세요.',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            printWidth: 'full',
            items: [
              { label: String(nMid0), visual: { type: 'base10-3digit', h: h, t: 0, o: d } },
              { label: String(nEnd0), visual: { type: 'base10-3digit', h: h, t: d, o: 0 } }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '두 수의 모형 구성이 같음',
            ko.w(nEnd0, '은/는') + ' 1이 ' + d + '개임',
            ko.w(nMid0, '은/는') + ' 10이 ' + d + '개임'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            ko.w(nMid0, '은/는') + ' 10 모형이 0개이고 1 모형이 ' + d + '개예요. ' + ko.w(nEnd0, '은/는') + ' 10 모형이 ' + d + '개예요.',
            '0이 놓인 자리에 따라 10 모형과 1 모형의 개수가 완전히 달라져요.'
          ],
          explanation: ko.w(nMid0, '은/는') + ' 10이 0개, 1이 ' + d + '개이고 ' + ko.w(nEnd0, '은/는') + ' 10이 ' + d + '개, 1이 0개이므로 ‘' + ans + '’' + ko.j(ans, '이/가') + ' 바른 설명입니다.',
          parentTip: '305와 350처럼 같은 숫자로 이루어졌어도 0의 위치에 따라 10 모형과 1 모형이 달라짐을 모형으로 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_v2_skip_boundary_cross',
      lessonIds: ['2-1-u1-l5'],
      level: 2,
      family: 'f_skip_boundary',
      misconception: true,
      misconceptionCode: 'SKIP_BOUNDARY_NO_CARRY_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const step = rng.pick([1, 10]);
        const nextH = rng.int(3, 8);
        const target = nextH * 100;
        const prev = target - step;
        const wrongNoCarry = (nextH - 1) * 100;
        const seq = [target - step * 2, prev, wrongNoCarry, target + step];
        const ans = '백의 자리를 1 올리지 않아 ' + target + ' 대신 ' + ko.w(wrongNoCarry, '을/를') + ' 씀';
        return {
          fp: 'u21_1_v2_sbc_' + step + '_' + target,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l5',
          sourceTag: '★개념 특화 · 백의 자리 올림 오개념 진단',
          prompt: H.withJosa(name, '이/가') + ' <b>' + step + '씩</b> 뛰어 세다가 <b>' + prev + '</b> 다음 수를 <b>' + wrongNoCarry + '</b>이라고 잘못 썼습니다. 틀린 까닭은?',
          visual: {
            type: 'skip-train',
            items: [
              { val: String(seq[0]) },
              { val: String(prev) },
              { val: wrongNoCarry + ' (?)', hi: true },
              { val: String(seq[3]) }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '100씩 거꾸로 뛰어 세었어야 함',
            step + '씩 커지는 게 아니라 작아져야 함',
            '바르게 써서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 수: ' + target + ')',
          hints: [
            prev + '에서 ' + step + ' 커지면 9가 0이 되면서 백의 자리가 ' + (nextH - 1) + '에서 ' + nextH + '으로 올라가야 해요!',
            '바른 수는 ' + target + '인데 백의 자리를 안 올려 ' + wrongNoCarry + '이라고 틀렸어요.'
          ],
          explanation: prev + '에서 ' + step + ' 커지면 백의 자리가 1 올라가 ' + ko.w(target, '이/가') + ' 되어야 하는데, 백의 자리를 올리지 않아 ' + wrongNoCarry + '이라고 잘못 썼습니다.',
          parentTip: '299→300, 490→500 경계에서 9를 0으로만 바꾸고 백의 자리 올림을 빠뜨리는 대표 오개념을 진단합니다.'
        };
      }
    },
    {
      id: 'u21_1_v2_misc_299_vs_301',
      lessonIds: ['2-1-u1-l6'],
      level: 2,
      family: 'f_compare_boundary',
      misconception: true,
      misconceptionCode: 'COMPARE_MANY_NINES_ERR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const h = rng.int(3, 9);
        const small = (h - 1) * 100 + 90 + rng.pick([8, 9]);
        const big = h * 100 + rng.pick([0, 1, 2]);
        const ans = big + ' · 백의 자리 큼';
        return {
          fp: 'u21_1_v2_299_' + small + '_' + big,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          prompt: '자릿값 표의 두 수 <b>' + small + '</b>' + ko.j(small, '과/와') + ' <b>' + big + '</b>' + ko.j(big, '을/를') + ' 비교할 때, <b>더 큰 수와 까닭</b>이 바르게 짝지어진 것을 고르세요.',
          visual: {
            type: 'place-table-3d',
            rows: [
              { digits: String(small).split('') },
              { digits: String(big).split('') }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            small + ' · 9가 더 많음',
            small + ' · 일의 자리 큼',
            '두 수의 크기가 같음'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '숫자 9가 많이 들어 있어도 세 자리 수는 백의 자리부터 비교해야 해요.',
            '백의 자리가 ' + h + ' > ' + (h - 1) + '이므로 ' + ko.w(big, '이/가') + ' 더 커요.'
          ],
          explanation: small + '에 큰 숫자 9가 들어 있더라도 백의 자리가 ' + h + ' > ' + (h - 1) + '이므로 ' + ko.w(big, '이/가') + ' 더 큽니다.',
          parentTip: '‘299에 9가 많으니 301보다 크다’고 착각하는 대표 오개념을 자릿값 표로 바로잡는 문항입니다.'
        };
      }
    }
  ]);
})(window);
