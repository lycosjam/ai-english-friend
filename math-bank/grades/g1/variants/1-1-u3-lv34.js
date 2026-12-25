/* =========================================================
   grades/g1/variants/1-1-u3-lv34.js · 1학년 1학기 3단원 [덧셈과 뺄셈] 오개념·심화·PDF전용 Lv.3~4 (21종)
   - Lv.3 인과형 오개념 10종(l1~l10 각 1종) + Lv.3 PDF전용(paperOnly) 1종(l10 무당벌레 그리기/긋기)
   - Lv.4 차시별 심화 10종(l1~l10 각 1종 · 전원 고유 family · 동일 패밀리 1종 이하)
   - 차시별 선행 차단: l1~l3(+, −, = 금지), l4~l5(−, 0 금지), l6~l7(0 특수식 금지), 전 차시 부등호(>, <)·10 이상 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  function pickCountItem(rng) {
    const pool = H.ITEMS.filter(function (x) { return x.unit === '개'; });
    return rng.pick(pool);
  }

  MathBank.helpers.registerVariants('1-1-u3', [
    /* ==================== Lv.3 인과형 오개념 (10종 · l1~l10 각 1종) ==================== */
    {
      id: 'u11_3_v3_l1_misc_split_sum_why',
      lessonIds: ['1-1-u3-l1'],
      level: 3,
      family: 'f_l1_misc_wp',
      misconception: true,
      misconceptionCode: 'SPLIT_PART_EXCEEDS_WHOLE_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const w = rng.int(5, 8);
        const a = rng.int(2, w - 2);
        const wrongB = w - a + 1;
        const ans = '두 부분을 다시 모으면 ' + ko.w(w, '이/가') + ' 아니라 ' + (a + wrongB) + ko.j(a + wrongB, '이/가') + ' 되어서';
        return {
          fp: 'u11_3_v3_l1mw_' + w + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l1',
          sourceTag: '★개념 특화 · 가르기 오류 까닭 진단',
          prompt: H.withJosa(name, '이/가') + ' 수 <b>' + w + '</b>' + ko.j(w, '을/를') + ' <b>' + ko.w(a, '과/와') + ' ' + wrongB + '</b>' + ko.j(wrongB, '으로/로') + ' 잘못 가르기 했습니다. 틀린 까닭으로 알맞은 것은?',
          visual: { type: 'part-whole', whole: w, a: a, b: wrongB },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '두 부분을 모으면 ' + ko.w(w, '이/가') + ' 되어 바르게 갈랐음',
            ko.w(w, '은/는') + ' 두 수로 가를 수 없는 수여서',
            '아래쪽 두 수가 서로 다른 수여서'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 가르기: ' + ko.w(a, '과/와') + ' ' + (w - a) + ')',
          hints: [
            '가르기가 맞는지 확인하려면 아래 두 수를 다시 모아 보아야 해요.',
            ko.w(a, '과/와') + ' ' + ko.w(wrongB, '을/를') + ' 모으면 ' + (a + wrongB) + '이므로 전체 ' + ko.w(w, '과/와') + ' 달라요.'
          ],
          explanation: '가르기 한 두 수 ' + ko.w(a, '과/와') + ' ' + ko.w(wrongB, '을/를') + ' 다시 모으면 ' + (a + wrongB) + ko.j((a + wrongB), '으로/로') + ' 전체 ' + ko.w(w, '과/와') + ' 다르므로 잘못 갈랐습니다.',
          parentTip: '가르기를 마친 뒤 두 부분을 다시 모아 전체가 되는지 검산하는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u11_3_v3_l2_misc_shift_same_dir_why',
      lessonIds: ['1-1-u3-l2'],
      level: 3,
      family: 'f_l2_misc_shift',
      misconception: true,
      misconceptionCode: 'SPLIT_SHIFT_BOTH_UP_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const w = rng.pick([6, 7, 8]);
        const a = rng.int(2, w - 3);
        const b = w - a;
        const ans = '왼쪽을 1 늘리면 오른쪽은 1 줄어야 전체 ' + ko.w(w, '이/가') + ' 유지됨';
        return {
          fp: 'u11_3_v3_l2ms_' + w + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l2',
          sourceTag: '★개념 특화 · 가르기 변화 방향 진단',
          prompt: ko.w(w, '을/를') + ' ' + ko.w(a, '과/와') + ' ' + ko.w(b, '으로/로') + ' 가른 뒤, ' + H.withJosa(name, '이/가') + ' 왼쪽을 1 늘려 <b>' + (a + 1) + '</b>로 만들면서 오른쪽도 1 늘려 <b>' + (b + 1) + '</b>로 잘못 썼습니다. 틀린 까닭은?',
          visual: {
            type: 'clue-box',
            title: name + '의 잘못된 가르기',
            clues: [
              '처음: ' + w + ' → (' + a + ', ' + b + ')',
              '바꾼 것: ' + w + ' → (' + (a + 1) + ', ' + (b + 1) + ') (?)'
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '양쪽을 모두 1씩 늘려야 전체 ' + ko.w(w, '이/가') + ' 유지됨',
            '왼쪽을 1 늘리면 오른쪽은 그대로 두어야 함',
            ko.w(w, '은/는') + ' 한 가지 방법으로만 가를 수 있음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 짝: ' + ko.w(a + 1, '과/와') + ' ' + (b - 1) + ')',
          hints: [
            '전체의 개수는 그대로 ' + w + '개예요. 한쪽으로 1개를 옮기면 다른 쪽은 1개 줄어요.'
          ],
          explanation: '전체가 ' + ko.w(w, '으로/로') + ' 일정하므로 왼쪽을 1 늘리면 오른쪽은 1 줄어 ' + ko.w(a + 1, '과/와') + ' ' + ko.w(b - 1, '이/가') + ' 되어야 합니다.',
          parentTip: '한쪽을 늘릴 때 반대쪽도 같이 늘리는 대표 오개념을 보존 원리로 교정합니다.'
        };
      }
    },
    {
      id: 'u11_3_v3_l3_misc_story_dir_why',
      lessonIds: ['1-1-u3-l3'],
      level: 3,
      family: 'f_l3_misc_dir',
      misconception: true,
      misconceptionCode: 'STORY_COMPARE_SUBJECT_SWAP_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const pair = rng.shuffle(H.ITEMS.filter(function (x) { return x.unit === '개'; })).slice(0, 2);
        const big = rng.int(5, 9);
        const small = rng.int(2, big - 2);
        const diff = big - small;
        const ans = ko.w(pair[0].name, '이/가') + ' 더 많으므로 ‘' + pair[1].name + '보다 ' + diff + '개 더 많다’고 해야 함';
        return {
          fp: 'u11_3_v3_l3md_' + pair[0].kind + '_' + big + '_' + small,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l3',
          sourceTag: '★개념 특화 · 비교 이야기 주어 오류 진단',
          prompt: H.withJosa(name, '이/가') + ' 그림을 보고 <b>“' + ko.w(pair[0].name, '은/는') + ' ' + pair[1].name + '보다 ' + diff + '개 더 적습니다”</b>라고 잘못 말했습니다. 틀린 까닭은?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: pair[0].name, value: big, text: big + '개' },
              { label: pair[1].name, value: small, text: small + '개' }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: '차이 ' + diff + '개' }
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '두 물건의 개수 차이가 ' + diff + '개가 아니어서',
            '두 물건의 개수가 서로 똑같아서',
            '바르게 말해서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            ko.w(pair[0].name, '은/는') + ' ' + big + '개, ' + ko.w(pair[1].name, '은/는') + ' ' + small + '개로 ' + ko.w(pair[0].name, '이/가') + ' 더 많아요.'
          ],
          explanation: ko.w(pair[0].name, '은/는') + ' ' + big + '개, ' + ko.w(pair[1].name, '은/는') + ' ' + small + '개이므로 ' + ko.w(pair[0].name, '이/가') + ' ' + diff + '개 더 많다고 말해야 바릅니다.',
          parentTip: '비교 문장에서 앞 주어와 ‘더 많다/더 적다’ 방향이 일치하는지 확인하는 문해력 진단입니다.'
        };
      }
    },
    {
      id: 'u11_3_v3_l4_misc_add_read_why',
      lessonIds: ['1-1-u3-l4'],
      level: 3,
      family: 'f_l4_misc_read',
      misconception: true,
      misconceptionCode: 'ADD_SUM_POSITION_SWAP_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a = rng.int(2, 5);
        const b = rng.int(1, 9 - a);
        const c = a + b;
        const ans = '등호(=) 뒤의 ' + ko.w(c, '이/가') + ' 합이므로 ‘' + ko.w(a, '과/와') + ' ' + b + '의 합은 ' + c + '’이라 읽어야 함';
        return {
          fp: 'u11_3_v3_l4mr_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l4',
          sourceTag: '★개념 특화 · ‘합’ 자리 오류 진단',
          prompt: H.withJosa(name, '이/가') + ' 덧셈식 <b>' + a + ' + ' + b + ' = ' + c + '</b>' + ko.j(c, '을/를') + ' 보고 <b>“' + ko.w(a, '과/와') + ' ' + c + '의 합은 ' + b + '입니다”</b>라고 잘못 읽었습니다. 틀린 까닭은?',
          visual: { type: 'clue-box', title: '덧셈식 바로 읽기', clues: ['식: <b>' + a + ' + ' + b + ' = ' + c + '</b>'] },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '덧셈식에서는 ‘합’이라는 말을 쓰지 않아서',
            '+ 기호를 ‘같습니다’로 읽어야 해서',
            '바르게 읽어서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '더하는 두 수는 + 양옆의 ' + ko.w(a, '과/와') + ' ' + b + '이고, 두 수의 합은 = 뒤의 ' + c + '입니다.'
          ],
          explanation: '덧셈식에서 더하는 두 수는 ' + ko.w(a, '과/와') + ' ' + b + ', 합은 ' + c + '이므로 ‘' + ko.w(a, '과/와') + ' ' + b + '의 합은 ' + c + '입니다’라고 읽어야 합니다.',
          parentTip: '덧셈식에서 ‘합’이 가리키는 자리를 정확히 짚어 주는 4차시 개념 진단입니다.'
        };
      }
    },
    {
      id: 'u11_3_v3_l5_misc_eq_one_way_why',
      lessonIds: ['1-1-u3-l5'],
      level: 3,
      family: 'f_l5_misc_eq',
      misconception: true,
      misconceptionCode: 'EQ_AS_ANSWER_SIGN_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const total = rng.int(6, 9);
        const a = rng.int(2, total - 2);
        const b = total - a;
        const cPool = [];
        for (let k = 1; k < total; k++) if (k !== a && k !== b) cPool.push(k);
        const c = rng.pick(cPool);
        const rightBox = total - c;
        const ans = '등호(=) 양쪽의 합이 같아야 하는데 왼쪽 합 ' + ko.w(total, '을/를') + ' 그대로 □에 적어서';
        return {
          fp: 'u11_3_v3_l5me_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l5',
          sourceTag: '★개념 특화 · 등호(=) 오개념 까닭 진단',
          prompt: H.withJosa(name, '이/가') + ' <b>' + a + ' + ' + b + ' = □ + ' + c + '</b>에서 □ 안에 <b>' + total + '</b>' + ko.j(total, '을/를') + ' 적어 틀렸습니다. 틀린 까닭으로 알맞은 것은?',
          visual: { type: 'expr-balance', left: a + ' + ' + b, right: '□ + ' + c, tilt: 'even', centerMark: '=' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            a + ' + ' + b + '의 합이 ' + ko.w(total, '이/가') + ' 아니어서',
            '등호(=) 오른쪽에는 덧셈식을 쓸 수 없어서',
            '바르게 풀어서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 □: ' + rightBox + ')',
          hints: [
            '□에 ' + ko.w(total, '을/를') + ' 넣으면 오른쪽이 ' + total + ' + ' + c + ko.j(c, '이/가') + ' 되어 왼쪽보다 훨씬 커져요.',
            '양쪽 합이 모두 ' + ko.w(total, '이/가') + ' 되도록 □에는 ' + ko.w(rightBox, '을/를') + ' 넣어야 해요.'
          ],
          explanation: '등호(=)는 양쪽의 값이 같다는 뜻이므로 오른쪽 □ + ' + c + '도 ' + ko.w(total, '이/가') + ' 되어야 합니다. 따라서 □는 ' + rightBox + '입니다.',
          parentTip: '등호를 ‘답을 적는 기호’로만 오해하는 대표 오개념을 양팔저울로 교정합니다.'
        };
      }
    },
    {
      id: 'u11_3_v3_l6_misc_sub_order_why',
      lessonIds: ['1-1-u3-l6'],
      level: 3,
      family: 'f_l6_misc_ord',
      misconception: true,
      misconceptionCode: 'SUB_SMALL_MINUS_BIG_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const it = pickCountItem(rng);
        const total = rng.int(5, 9);
        const gone = rng.int(1, total - 2);
        const rem = total - gone;
        const ans = '뺄셈식 맨 앞에는 처음 전체 수 ' + ko.w(total, '이/가') + ' 와야 하는데 순서를 바꾸어서';
        return {
          fp: 'u11_3_v3_l6mo_' + it.kind + '_' + total + '_' + gone,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l6',
          sourceTag: '★개념 특화 · 뺄셈식 순서 오류 진단',
          prompt: H.withJosa(name, '이/가') + ' 그림을 보고 뺄셈식을 <b>' + gone + ' − ' + total + ' = ' + rem + '</b>' + ko.j(rem, '이라고/라고') + ' 잘못 썼습니다. 틀린 까닭으로 알맞은 것은?',
          visual: { type: 'count-objects', kind: it.kind, count: total, crossed: gone, perRow: 5 },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '뺄셈도 덧셈처럼 두 수의 순서를 바꾸어도 되므로 맞음',
            '남은 개수가 ' + ko.w(rem, '이/가') + ' 아니어서',
            '덜어 내는 그림은 덧셈식으로 써야 해서'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 식: ' + total + ' − ' + gone + ' = ' + rem + ')',
          hints: [
            '뺄셈은 덧셈과 달리 앞뒤 순서를 바꾸면 안 돼요. 처음 전체 수 ' + total + '에서 덜어 낸 수 ' + ko.w(gone, '을/를') + ' 빼야 해요.'
          ],
          explanation: '뺄셈식은 ‘처음 전체 수 − 덜어 낸 수 = 남은 수’ 순서이므로 ' + total + ' − ' + gone + ' = ' + rem + ko.j(rem, '으로/로') + ' 써야 합니다.',
          parentTip: '덧셈의 교환 성질을 뺄셈에도 잘못 적용하는 대표 오개념을 진단합니다.'
        };
      }
    },
    {
      id: 'u11_3_v3_l7_misc_sub_more_dir_why',
      lessonIds: ['1-1-u3-l7'],
      level: 3,
      family: 'f_l7_misc_dir',
      misconception: true,
      misconceptionCode: 'SUB_MORE_BIGGER_REM_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const total = rng.int(7, 9);
        const b1 = rng.int(1, 3);
        const b2 = b1 + 2;
        const ans = '같은 수에서 더 많이 빼면 남는 수는 더 작아져야 함';
        return {
          fp: 'u11_3_v3_l7md_' + total + '_' + b1,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l7',
          sourceTag: '★개념 특화 · 빼는 수와 남은 수 방향 진단',
          prompt: H.withJosa(name, '이/가') + ' <b>' + total + ' − ' + b2 + '</b>' + ko.j(b2, '은/는') + ' <b>' + total + ' − ' + b1 + '</b>보다 빼는 수가 더 크므로 <b>답도 더 크다</b>고 잘못 말했습니다. 틀린 까닭은?',
          visual: {
            type: 'clue-box',
            title: '두 뺄셈식 비교',
            clues: [
              '가: <b>' + total + ' − ' + b1 + '</b>',
              '나: <b>' + total + ' − ' + b2 + '</b>'
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '더 큰 수를 뺄수록 남는 수도 커지므로 바른 말임',
            '두 뺄셈식의 계산 결과는 항상 똑같음',
            '앞의 수가 ' + total + '이면 뺄셈을 할 수 없음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (' + total + ' − ' + b1 + ' = ' + (total - b1) + ', ' + total + ' − ' + b2 + ' = ' + (total - b2) + ')',
          hints: [
            total + '개에서 ' + b1 + '개를 먹으면 ' + (total - b1) + '개가 남고, ' + b2 + '개를 먹으면 ' + (total - b2) + '개만 남아요.',
            '더 많이 덜어 낼수록 남는 수는 줄어들어요.'
          ],
          explanation: total + ' − ' + b1 + ' = ' + (total - b1) + ', ' + total + ' − ' + b2 + ' = ' + (total - b2) + '이므로 같은 수에서 더 많이 빼면 남는 수는 더 작아집니다.',
          parentTip: '익힘 48쪽 6번(9−1, 9−2, 9−3) 규칙과 연결해 빼는 수가 커질수록 차가 작아짐을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_v3_l8_misc_zero_to_zero_why',
      lessonIds: ['1-1-u3-l8'],
      level: 3,
      family: 'f_l8_misc_zero',
      misconception: true,
      misconceptionCode: 'ZERO_OP_ALWAYS_ZERO_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const it = pickCountItem(rng);
        const a = rng.int(3, 9);
        const isAdd = rng.bool();
        const op = isAdd ? '+' : '−';
        const ans = isAdd
          ? ('0을 더하면 아무것도 늘지 않아 처음 수 ' + ko.w(a, '이/가') + ' 그대로 남음')
          : ('0을 빼면 아무것도 줄지 않아 처음 수 ' + ko.w(a, '이/가') + ' 그대로 남음');
        return {
          fp: 'u11_3_v3_l8mz_' + (isAdd ? 'A' : 'S') + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l8',
          sourceTag: '★개념 특화 · 0 연산 오개념 까닭 진단',
          prompt: H.withJosa(name, '이/가') + ' <b>' + a + ' ' + op + ' 0 = 0</b>이라고 잘못 계산했습니다. 틀린 까닭으로 알맞은 것은?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: op,
            items: [
              { label: '처음 ' + a + '개', visual: { type: 'count-objects', kind: it.kind, count: a, perRow: 5 } },
              { label: isAdd ? '더 놓은 0개' : '덜어 낸 0개', visual: { type: 'count-objects', kind: it.kind, count: 0 } }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '식에 0이 들어가면 답은 언제나 0이기 때문',
            '바르게 계산해서 틀린 곳이 없음',
            a + '에서 1을 빼야 하기 때문'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 답: ' + a + ')',
          hints: [
            '빈 접시(0개)를 ' + (isAdd ? '더해도' : '빼도') + ' 처음에 있던 ' + a + '개는 그대로예요.'
          ],
          explanation: '0은 아무것도 없다는 뜻이므로 ' + a + ' ' + op + ' 0 = ' + a + '입니다. 식에 0이 있다고 답이 0이 되지 않습니다.',
          parentTip: '‘0이 보이면 무조건 0’이라고 답하는 흔한 오개념의 까닭을 그림으로 교정합니다.'
        };
      }
    },
    {
      id: 'u11_3_v3_l9_misc_sub_from_part_why',
      lessonIds: ['1-1-u3-l9'],
      level: 3,
      family: 'f_l9_misc_part',
      misconception: true,
      misconceptionCode: 'ADD_TO_SUB_WRONG_HEAD_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a = rng.int(2, 4);
        const b = rng.int(a + 1, 9 - a);
        const c = a + b;
        const ans = '뺄셈식 맨 앞에는 두 수의 합 ' + ko.w(c, '을/를') + ' 써야 하는데 부분 수를 써서';
        return {
          fp: 'u11_3_v3_l9mp_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l9',
          sourceTag: '★개념 특화 · 덧셈→뺄셈 변환 오류 진단',
          prompt: H.withJosa(name, '이/가') + ' 덧셈식 <b>' + a + ' + ' + b + ' = ' + c + '</b>' + ko.j(c, '을/를') + ' 보고 뺄셈식을 <b>' + b + ' − ' + a + ' = ' + c + '</b>' + ko.j(c, '이라고/라고') + ' 잘못 바꾸었습니다. 틀린 까닭은?',
          visual: { type: 'part-whole', whole: c, a: a, b: b },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '덧셈식은 뺄셈식으로 바꿀 수 없어서',
            '등호(=) 뒤에는 항상 가장 큰 수를 써야 해서',
            '바르게 바꾸어서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 식: ' + c + ' − ' + a + ' = ' + b + ' 또는 ' + c + ' − ' + b + ' = ' + a + ')',
          hints: [
            '덧셈식의 합 ' + ko.w(c, '이/가') + ' 가장 큰 전체 수이므로 뺄셈식의 맨 앞에 와야 해요.'
          ],
          explanation: '덧셈식을 뺄셈식으로 바꿀 때는 가장 큰 전체 수 ' + ko.w(c, '을/를') + ' 맨 앞에 두고 한 부분을 빼야 합니다.',
          parentTip: '모으기·가르기 도식에서 전체(위)와 부분(아래)의 위치로 덧셈↔뺄셈 전환 오류를 진단합니다.'
        };
      }
    },
    {
      id: 'u11_3_v3_l10_misc_reverse_eat_why',
      lessonIds: ['1-1-u3-l10'],
      level: 3,
      family: 'f_l10_misc_op',
      misconception: true,
      misconceptionCode: 'EAT_REMAIN_ORIG_SUB_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const it = pickCountItem(rng);
        const eaten = rng.int(2, 4);
        const rem = rng.int(eaten + 1, 9 - eaten);
        const orig = eaten + rem;
        const ans = '처음 개수는 먹은 개수와 남은 개수를 모아야 하므로 더해야 함';
        return {
          fp: 'u11_3_v3_l10mr_' + eaten + '_' + rem + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l10',
          sourceTag: '★개념 특화 · 역문장제 연산 선택 진단',
          prompt: it.name + ' <b>' + eaten + '개</b>를 먹었더니 <b>' + rem + '개</b>가 남았습니다. ' + H.withJosa(name, '이/가') + ' 처음 개수를 구하려고 <b>' + rem + ' − ' + eaten + '</b>' + ko.j(eaten, '으로/로') + ' 잘못 계산한 까닭은?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: '처음 개수', value: orig, text: '?개', blank: true },
              { label: '남은 개수', value: rem, text: rem + '개' }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: '먹은 개수 ' + eaten + '개' }
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '‘먹었다’는 말이 있으면 언제나 뺄셈을 해야 해서',
            '처음 개수는 남은 개수보다 항상 작아야 해서',
            '바르게 계산해서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 식: ' + rem + ' + ' + eaten + ' = ' + orig + ')',
          hints: [
            '먹기 전 처음 개수는 남은 ' + rem + '개보다 더 많아요. 먹은 ' + eaten + '개와 남은 ' + rem + '개를 더해야 해요.'
          ],
          explanation: '처음 개수는 남은 개수(' + rem + ')와 먹은 개수(' + eaten + ')를 합한 것이므로 ' + rem + ' + ' + eaten + ' = ' + orig + '개로 구해야 합니다.',
          parentTip: '‘먹고 남았다’는 단어만 보고 무조건 뺄셈하는 대표 오개념을 비교 막대로 바로잡아 주세요.'
        };
      }
    },

    /* ==================== Lv.3 PDF전용 (paperOnly, 1종 · l10 무당벌레 만들기) ==================== */
    {
      id: 'u11_3_p3_l10_draw_ladybug_eq',
      lessonIds: ['1-1-u3-l10'],
      level: 3,
      family: 'f_l10_ladybug',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const isWings = rng.bool();
        if (isWings) {
          const left = rng.int(2, 5);
          const right = rng.int(1, 9 - left);
          const sum = left + right;
          return {
            fp: 'u11_3_p3_lb_W_' + left + '_' + right,
            lessonId: (ctx && ctx.lessonId) || '1-1-u3-l10',
            paperOnly: true,
            sourceTag: '교과서 원형 · PDF 무당벌레 점 그리기',
            prompt: '무당벌레의 왼쪽 날개에 점 <b>' + left + '개</b>, 오른쪽 날개에 점 <b>' + right + '개</b>를 그리고, 모두 몇 개인지 덧셈식과 답을 써 보세요.',
            visual: { type: 'ladybug-math', mode: 'wings', left: 0, right: 0, blank: true, caption: '왼쪽 ' + left + '개, 오른쪽 ' + right + '개 그리기' },
            inputType: 'paper-draw',
            needsAnswerBox: true,
            answerUnit: '개',
            drawGuide: '※ 양쪽 날개에 점을 그린 뒤 덧셈식(' + left + ' + ' + right + ')의 답을 써 보세요.',
            answer: String(sum),
            answerDisplay: '점 ' + left + '개·' + right + '개 그리기, 답 ' + sum + '개 (' + left + ' + ' + right + ' = ' + sum + ')',
            hints: ['왼쪽 날개에 ' + left + '개, 오른쪽 날개에 ' + right + '개를 그린 뒤 모두 세어요.'],
            explanation: left + ' + ' + right + ' = ' + sum + '개입니다.',
            scoringCriteria: '왼쪽 ' + left + '개·오른쪽 ' + right + '개의 점을 바르게 그리고 답란에 ' + sum + '개를 썼으면 정답',
            parentTip: '교과서 86쪽 무당벌레 꾸미기 활동의 지필 원형입니다.'
          };
        }
        const total = rng.int(6, 9);
        const fly = rng.int(2, total - 2);
        const rem = total - fly;
        return {
          fp: 'u11_3_p3_lb_F_' + total + '_' + fly,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l10',
          paperOnly: true,
          sourceTag: '교과서 원형 · PDF 무당벌레 / 긋기',
          prompt: '무당벌레 <b>' + total + '마리</b> 중에서 <b>' + fly + '마리</b>가 날아갔습니다. 날아간 무당벌레에 / 표시를 긋고 남은 마리 수를 써 보세요.',
          visual: { type: 'ladybug-math', mode: 'fly', total: total, crossed: 0, caption: fly + '마리에 / 표시를 그어 보세요.' },
          inputType: 'paper-draw',
          needsAnswerBox: true,
          answerUnit: '마리',
          drawGuide: '※ 무당벌레 ' + fly + '마리에 / 표시를 긋고 뺄셈식(' + total + ' − ' + fly + ')의 답을 써 보세요.',
          answer: String(rem),
          answerDisplay: fly + '마리에 / 긋기, 남은 수 ' + rem + '마리 (' + total + ' − ' + fly + ' = ' + rem + ')',
          hints: [fly + '마리에 /를 긋고 지우지 않은 무당벌레를 세어 보세요.'],
          explanation: total + ' − ' + fly + ' = ' + rem + '마리입니다.',
          scoringCriteria: '무당벌레 ' + fly + '마리에 / 표시를 긋고 답란에 ' + rem + '마리를 썼으면 정답',
          parentTip: '교과서 87쪽 무당벌레 뺄셈 활동의 지필 원형입니다.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (10종 · l1~l10 각 1종 · 전원 고유 family) ==================== */
    {
      id: 'u11_3_v4_l1_equal_split_judge',
      lessonIds: ['1-1-u3-l1'],
      level: 4,
      family: 'f_l1_even_split',
      patternType: 'condition-filter',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const askCannot = rng.bool();
        if (askCannot) {
          const odd = rng.pick([3, 5, 7, 9]);
          const evens = rng.shuffle([2, 4, 6, 8]).slice(0, 3);
          return {
            fp: 'u11_3_v4_l1es_N_' + odd,
            lessonId: (ctx && ctx.lessonId) || '1-1-u3-l1',
            sourceTag: '★심화 · 똑같은 두 수로 가르기 판별',
            prompt: '다음 수 중에서 <b>똑같은 두 수로 가르기 할 수 없는</b> 수는 어느 것일까요?',
            visual: { type: 'clue-box', title: '똑같이 둘로 나누기', clues: ['두 접시에 똑같은 개수씩 나누어 담을 수 없는 수를 찾아요.'] },
            inputType: 'choice',
            choices: H.buildConceptChoices(rng, String(odd), evens.map(String)),
            answer: String(odd),
            answerDisplay: String(odd),
            hints: [
              '2는 1과 1, 4는 2와 2, 6은 3과 3, 8은 4와 4로 똑같이 가를 수 있어요.',
              ko.w(odd, '은/는') + ' 똑같은 두 수로 가를 수 없어요.'
            ],
            explanation: evens.map(function (e) { return e + '(' + (e / 2) + ', ' + (e / 2) + ')'; }).join(', ') + ko.j((', '), '은/는') + ' 똑같이 가를 수 있지만 ' + ko.w(odd, '은/는') + ' 똑같은 두 수로 가를 수 없습니다.',
            parentTip: '‘짝수·홀수’ 용어 없이 가르기만으로 똑같이 나뉘는 수의 성질을 탐구하는 1차시 심화입니다.'
          };
        }
        const even = rng.pick([4, 6, 8]);
        const odds = rng.shuffle([3, 5, 7, 9]).slice(0, 3);
        return {
          fp: 'u11_3_v4_l1es_Y_' + even,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l1',
          sourceTag: '★심화 · 똑같은 두 수로 가르기 판별',
          prompt: '다음 수 중에서 <b>똑같은 두 수로 가르기 할 수 있는</b> 수는 어느 것일까요?',
          visual: { type: 'clue-box', title: '똑같이 둘로 나누기', clues: ['두 접시에 똑같은 개수씩 남김없이 나눌 수 있는 수를 찾아요.'] },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, String(even), odds.map(String)),
          answer: String(even),
          answerDisplay: String(even) + ' (' + ko.w(even / 2, '과/와') + ' ' + (even / 2) + ')',
          hints: [
            ko.w(even, '은/는') + ' ' + ko.w(even / 2, '과/와') + ' ' + ko.w(even / 2, '으로/로') + ' 똑같이 가를 수 있어요.'
          ],
          explanation: ko.w(even, '은/는') + ' ' + ko.w(even / 2, '과/와') + ' ' + ko.w(even / 2, '으로/로') + ' 똑같은 두 수로 가를 수 있습니다.',
          parentTip: '똑같은 두 수로 갈라지는 수(2, 4, 6, 8)를 직접 손가락으로 짝지어 확인해 보세요.'
        };
      }
    },
    {
      id: 'u11_3_v4_l2_card_pair_count',
      lessonIds: ['1-1-u3-l2'],
      level: 4,
      family: 'f_l2_pair_cnt',
      patternType: 'case-count',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const scenarios = [
          { target: 7, cards: [1, 2, 3, 4, 5], pairs: ['2와 5', '3과 4'], ans: 2 },
          { target: 8, cards: [1, 2, 3, 5, 6], pairs: ['2와 6', '3과 5'], ans: 2 },
          { target: 9, cards: [1, 2, 4, 5, 7], pairs: ['2와 7', '4와 5'], ans: 2 },
          { target: 7, cards: [1, 2, 3, 4, 5, 6], pairs: ['1과 6', '2와 5', '3과 4'], ans: 3 },
          { target: 8, cards: [1, 2, 3, 5, 6, 7], pairs: ['1과 7', '2와 6', '3과 5'], ans: 3 },
          { target: 9, cards: [1, 2, 3, 6, 7, 8], pairs: ['1과 8', '2와 7', '3과 6'], ans: 3 }
        ];
        const sc = rng.pick(scenarios);
        const shownCards = rng.shuffle(sc.cards.slice());
        return {
          fp: 'u11_3_v4_l2cpc_' + sc.target + '_' + sc.cards.join(''),
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l2',
          sourceTag: '★심화 · 모으기 짝 가지수 세기',
          prompt: '수 카드 중에서 <b>서로 다른 2장</b>을 골라 모으기 했을 때 <b>' + sc.target + '</b>' + ko.j(sc.target, '이/가') + ' 되는 짝은 모두 몇 가지인가요? (순서가 바뀐 것은 같은 짝으로 봅니다.)',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '모으기 목표', visual: { type: 'part-whole', whole: sc.target, a: '?', b: '?' } },
              { label: '수 카드', visual: { type: 'digit-cards', cards: shownCards.map(String) } }
            ]
          },
          inputType: 'keypad',
          answerUnit: '가지',
          answer: String(sc.ans),
          answerDisplay: sc.ans + '가지 (' + sc.pairs.join(', ') + ')',
          hints: [
            '가장 작은 카드부터 하나씩 짝이 카드 안에 있는지 찾아보세요.',
            '가능한 짝은 ' + sc.pairs.join(', ') + '로 모두 ' + sc.ans + '가지예요.'
          ],
          explanation: '모아서 ' + ko.w(sc.target, '이/가') + ' 되는 서로 다른 두 카드의 짝은 (' + sc.pairs.join('), (') + ')로 모두 ' + sc.ans + '가지입니다.',
          parentTip: '작은 수부터 차례대로 짝을 찾으면 빠뜨리거나 중복하지 않고 셀 수 있습니다.'
        };
      }
    },
    {
      id: 'u11_3_v4_l3_three_friends_compare',
      lessonIds: ['1-1-u3-l3'],
      level: 4,
      family: 'f_l3_3cmp',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 3);
        const it = pickCountItem(rng);
        const a = rng.int(4, 7);
        const d1 = rng.int(1, 2);
        const b = a - d1;
        const d2 = rng.int(1, Math.min(3, 9 - b));
        const c = b + d2;
        return {
          fp: 'u11_3_v4_l33c_' + a + '_' + d1 + '_' + d2 + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l3',
          sourceTag: '★심화 · 세 친구 비교 단서 추론',
          prompt: '세 친구의 이야기를 읽고 <b>' + H.withJosa(names[2], '이/가') + '</b> 가진 ' + ko.w(it.name, '은/는') + ' 몇 개인지 구해 보세요.',
          visual: {
            type: 'clue-box',
            title: '세 친구의 ' + it.name + ' 이야기',
            clues: [
              '① ' + H.withJosa(names[0], '은/는') + ' ' + it.name + ' <b>' + a + '개</b>를 가지고 있어요.',
              '② ' + H.withJosa(names[1], '은/는') + ' ' + names[0] + '보다 <b>' + d1 + '개 더 적어요</b>.',
              '③ ' + H.withJosa(names[2], '은/는') + ' ' + names[1] + '보다 <b>' + d2 + '개 더 많아요</b>.'
            ]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(c),
          answerDisplay: c + '개 (' + names[1] + ' ' + b + '개 → ' + names[2] + ' ' + c + '개)',
          hints: [
            '먼저 ' + names[1] + '의 개수를 찾아요: ' + a + '개보다 ' + d1 + '개 적으므로 ' + b + '개예요.',
            H.withJosa(names[2], '은/는') + ' ' + b + '개보다 ' + d2 + '개 더 많으므로 ' + c + '개예요.'
          ],
          explanation: H.withJosa(names[1], '은/는') + ' ' + b + '개이고, ' + H.withJosa(names[2], '은/는') + ' ' + b + '개보다 ' + d2 + '개 더 많으므로 ' + c + '개입니다.',
          parentTip: '첫째 단서에서 둘째 친구의 수를 먼저 구한 뒤 셋째 친구로 이어 가는 2단계 추론입니다.'
        };
      }
    },
    {
      id: 'u11_3_v4_l4_four_cards_leftover_add',
      lessonIds: ['1-1-u3-l4'],
      level: 4,
      family: 'f_l4_cards_eq',
      patternType: 'condition-filter',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const cases = [
          { a: 2, b: 5, c: 7, extra: 4 },
          { a: 3, b: 5, c: 8, extra: 1 },
          { a: 2, b: 6, c: 8, extra: 3 },
          { a: 4, b: 5, c: 9, extra: 2 },
          { a: 3, b: 6, c: 9, extra: 1 },
          { a: 2, b: 4, c: 6, extra: 9 }
        ];
        const sc = rng.pick(cases);
        const cards = rng.shuffle([sc.a, sc.b, sc.c, sc.extra]);
        return {
          fp: 'u11_3_v4_l4fc_' + sc.a + '_' + sc.b + '_' + sc.extra,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l4',
          sourceTag: '★심화 · 덧셈식 만들고 남는 카드',
          prompt: '수 카드 4장 중에서 <b>3장</b>을 골라 알맞은 덧셈식 <b>□ + □ = □</b>을 만들었습니다. 사용하지 않고 <b>남은 수 카드</b>는 얼마인가요?',
          visual: { type: 'digit-cards', cards: cards.map(String) },
          inputType: 'keypad',
          answer: String(sc.extra),
          answerDisplay: String(sc.extra) + ' (만든 식: ' + sc.a + ' + ' + sc.b + ' = ' + sc.c + ')',
          hints: [
            '두 카드를 더해 나머지 한 카드가 되는 3장의 짝을 찾아보세요.',
            sc.a + ' + ' + sc.b + ' = ' + sc.c + '이므로 남는 카드는 ' + sc.extra + '입니다.'
          ],
          explanation: '세 카드 ' + sc.a + ', ' + sc.b + ', ' + ko.w(sc.c, '으로/로') + ' ' + sc.a + ' + ' + sc.b + ' = ' + sc.c + ko.j(sc.c, '을/를') + ' 만들 수 있으므로 남는 카드는 ' + sc.extra + '입니다.',
          parentTip: '4장 중 덧셈식을 이루는 3장을 먼저 찾고 남는 1장을 확인하는 조건 탐색 문제입니다.'
        };
      }
    },
    {
      id: 'u11_3_v4_l5_between_sum_cond',
      lessonIds: ['1-1-u3-l5'],
      level: 4,
      family: 'f_l5_range_cond',
      patternType: 'condition-filter',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(2, 5);
        const x = rng.int(2, 8 - a);
        const mid = a + x;
        const low = mid - 1;
        const high = mid + 1;
        return {
          fp: 'u11_3_v4_l5bs_' + a + '_' + x,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l5',
          sourceTag: '★심화 · 두 수 사이의 합 조건 추론',
          prompt: '<b>' + a + ' + □</b>의 합이 <b>' + low + '보다 크고 ' + high + '보다 작을 때</b>, □ 안에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'clue-box',
            title: '합의 크기 조건',
            clues: [
              '① ' + a + ' + □의 합은 <b>' + low + '보다 큽니다</b>.',
              '② ' + a + ' + □의 합은 <b>' + high + '보다 작습니다</b>.'
            ]
          },
          inputType: 'keypad',
          answer: String(x),
          answerDisplay: String(x) + ' (' + a + ' + ' + x + ' = ' + mid + ')',
          hints: [
            low + '보다 크고 ' + high + '보다 작은 수는 ' + mid + '뿐이에요.',
            a + ' + □ = ' + mid + '이므로 □는 ' + x + '입니다.'
          ],
          explanation: low + '보다 크고 ' + high + '보다 작은 수는 ' + mid + '이므로 ' + a + ' + □ = ' + mid + '에서 □ = ' + x + '입니다.',
          parentTip: '크기 비교 기호 없이 말로 주어진 크기 범위에서 합을 먼저 정한 뒤 □를 구하는 5차시 심화입니다.'
        };
      }
    },
    {
      id: 'u11_3_v4_l6_four_cards_leftover_sub',
      lessonIds: ['1-1-u3-l6'],
      level: 4,
      family: 'f_l6_cards_sub',
      patternType: 'condition-filter',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const cases = [
          { big: 8, a: 3, b: 5, extra: 1 },
          { big: 9, a: 4, b: 5, extra: 2 },
          { big: 7, a: 2, b: 5, extra: 4 },
          { big: 9, a: 2, b: 7, extra: 3 },
          { big: 8, a: 2, b: 6, extra: 3 }
        ];
        const sc = rng.pick(cases);
        const cards = rng.shuffle([sc.big, sc.a, sc.b, sc.extra]);
        return {
          fp: 'u11_3_v4_l6fc_' + sc.big + '_' + sc.a + '_' + sc.extra,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l6',
          sourceTag: '★심화 · 뺄셈식 만들고 남는 카드',
          prompt: '수 카드 4장 중에서 <b>3장</b>을 골라 알맞은 뺄셈식 <b>□ − □ = □</b>을 만들었습니다. 사용하지 않고 <b>남은 수 카드</b>는 얼마인가요?',
          visual: { type: 'digit-cards', cards: cards.map(String) },
          inputType: 'keypad',
          answer: String(sc.extra),
          answerDisplay: String(sc.extra) + ' (만든 식: ' + sc.big + ' − ' + sc.a + ' = ' + sc.b + ')',
          hints: [
            '한 카드에서 다른 카드를 빼서 나머지 카드가 되는 3장을 찾아보세요.',
            sc.big + ' − ' + sc.a + ' = ' + sc.b + '이므로 남는 카드는 ' + sc.extra + '입니다.'
          ],
          explanation: '세 카드 ' + sc.big + ', ' + sc.a + ', ' + ko.w(sc.b, '으로/로') + ' ' + sc.big + ' − ' + sc.a + ' = ' + sc.b + ko.j(sc.b, '을/를') + ' 만들 수 있으므로 남는 카드는 ' + sc.extra + '입니다.',
          parentTip: '4장의 카드 중 뺄셈 관계를 이루는 3장을 골라내는 6차시 심화입니다.'
        };
      }
    },
    {
      id: 'u11_3_v4_l7_machine_reverse_infer',
      lessonIds: ['1-1-u3-l7'],
      level: 4,
      family: 'f_l7_same_diff',
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const step = rng.pick([2, 3, 4]);
        const in1 = step + 2;
        const in2 = step + 4;
        const in3 = step + 5;
        return {
          fp: 'u11_3_v4_l7mr_' + step,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l7',
          sourceTag: '★심화 · 구슬 빼기 기계 역추론',
          prompt: '일정한 수만큼 빼져 나오는 구슬 기계입니다. 규칙을 찾아 <b>㉠</b>에 알맞은 수를 구해 보세요.',
          visual: {
            type: 'calc-machine',
            op: '−',
            step: '?',
            inputs: [in1, in2, '㉠'],
            outputs: [in1 - step, in2 - step, in3 - step],
            caption: '같은 수만큼 빼는 규칙을 먼저 찾으세요.'
          },
          inputType: 'keypad',
          answer: String(in3),
          answerDisplay: String(in3) + ' (규칙: − ' + step + ', ' + in3 + ' − ' + step + ' = ' + (in3 - step) + ')',
          hints: [
            in1 + ko.j(in1, '을/를') + ' 넣으면 ' + (in1 - step) + ', ' + ko.w(in2, '을/를') + ' 넣으면 ' + (in2 - step) + ko.j((in2 - step), '이/가') + ' 나오므로 ' + step + '씩 빼는 기계예요.',
            '㉠ − ' + step + ' = ' + (in3 - step) + '이므로 ㉠은 ' + in3 + '입니다.'
          ],
          explanation: '규칙이 ‘− ' + step + '’이므로 ㉠ − ' + step + ' = ' + (in3 - step) + '에서 ㉠ = ' + in3 + '입니다.',
          parentTip: '익힘 49쪽 8번 구슬 기계의 규칙 추론 + 입력값 역추론 2단계 심화입니다.'
        };
      }
    },
    {
      id: 'u11_3_v4_l8_zero_card_puzzle',
      lessonIds: ['1-1-u3-l8'],
      level: 4,
      family: 'f_l8_zero_card',
      patternType: 'condition-filter',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a = rng.int(4, 9);
        const b = rng.int(1, a - 1);
        const cards = rng.shuffle([0, b, a]);
        const askSumZero = rng.bool();
        if (askSumZero) {
          return {
            fp: 'u11_3_v4_l8zc_A_' + a + '_' + b,
            lessonId: (ctx && ctx.lessonId) || '1-1-u3-l8',
            sourceTag: '★심화 · 0 포함 수 카드 조건 추론',
            prompt: '수 카드 3장 중에서 <b>서로 다른 2장</b>을 골라 <b>덧셈식</b>을 만들 때, 합이 <b>' + a + '</b>' + ko.j(a, '이/가') + ' 되도록 하는 두 수 카드 중 <b>작은 수</b>는 얼마일까요?',
            visual: { type: 'digit-cards', cards: cards.map(String) },
            inputType: 'keypad',
            answer: '0',
            answerDisplay: '0 (' + a + ' + 0 = ' + a + ')',
            hints: [
              '이미 카드 중에 ' + ko.w(a, '이/가') + ' 있어요. ' + a + '에 무엇을 더하면 그대로 ' + ko.w(a, '이/가') + ' 될까요?',
              a + ' + 0 = ' + a + '이므로 작은 수는 0이에요.'
            ],
            explanation: a + ' + 0 = ' + a + '이므로 두 카드 ' + ko.w(a, '과/와') + ' 0 중 작은 수는 0입니다.',
            parentTip: '0 카드를 활용해 합이 자기 자신이 되는 경우를 떠올리는 8차시 심화입니다.'
          };
        }
        return {
          fp: 'u11_3_v4_l8zc_S_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l8',
          sourceTag: '★심화 · 0 포함 가장 큰 차',
          prompt: '수 카드 3장 중에서 <b>2장</b>을 골라 <b>뺄셈식</b>을 만들 때, 만들 수 있는 <b>가장 큰 차</b>는 얼마일까요?',
          visual: { type: 'digit-cards', cards: cards.map(String) },
          inputType: 'keypad',
          answer: String(a),
          answerDisplay: String(a) + ' (' + a + ' − 0 = ' + a + ')',
          hints: [
            '차가 가장 크려면 가장 큰 수 ' + a + '에서 가장 작은 수 0을 빼야 해요.',
            a + ' − 0 = ' + a + '입니다.'
          ],
          explanation: '가장 큰 카드 ' + a + '에서 가장 작은 카드 0을 빼면 ' + a + ' − 0 = ' + a + '입니다.',
          parentTip: '0이 포함된 카드 묶음에서 0을 빼면 가장 큰 차가 그대로 원래 수가 됨을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_v4_l9_four_cards_balance_eq',
      lessonIds: ['1-1-u3-l9'],
      level: 4,
      family: 'f_l9_bal_cards',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { cards: [2, 3, 5, 6], a: 2, b: 6, c: 3, d: 5, sum: 8 },
          { cards: [1, 2, 5, 6], a: 1, b: 6, c: 2, d: 5, sum: 7 },
          { cards: [1, 3, 6, 8], a: 1, b: 8, c: 3, d: 6, sum: 9 },
          { cards: [2, 4, 5, 7], a: 2, b: 7, c: 4, d: 5, sum: 9 },
          { cards: [1, 2, 4, 5], a: 1, b: 5, c: 2, d: 4, sum: 6 }
        ];
        const sc = rng.pick(cases);
        const shown = rng.shuffle(sc.cards.slice());
        return {
          fp: 'u11_3_v4_l9bc_' + sc.cards.join(''),
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l9',
          sourceTag: '★심화 · 수 카드 4장 저울 균형',
          prompt: '수 카드 4장을 한 번씩만 사용해 양팔저울이 수평이 되도록 <b>' + sc.a + ' + ㉠ = ' + sc.c + ' + ㉡</b>을 만들었습니다. <b>㉠, ㉡</b>에 알맞은 수를 써넣으세요.',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '수 카드 4장', visual: { type: 'digit-cards', cards: shown.map(String) } },
              { label: '수평 저울', visual: { type: 'expr-balance', left: sc.a + ' + ㉠', right: sc.c + ' + ㉡', tilt: 'even', centerMark: '=' } }
            ]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 1 },
            { id: 'b', label: '㉡', maxLen: 1 }
          ],
          answer: [String(sc.b), String(sc.d)],
          answerDisplay: '㉠ ' + sc.b + ', ㉡ ' + sc.d + ' (' + sc.a + ' + ' + sc.b + ' = ' + sc.c + ' + ' + sc.d + ' = ' + sc.sum + ')',
          hints: [
            '남은 두 카드는 ' + ko.w(sc.b, '과/와') + ' ' + sc.d + '입니다.',
            '작은 수 ' + sc.a + '에는 더 큰 카드 ' + ko.w(sc.b, '을/를') + ' 짝지어야 양쪽 합이 ' + ko.w(sc.sum, '으로/로') + ' 같아져요.'
          ],
          explanation: sc.a + ' + ' + sc.b + ' = ' + sc.sum + ', ' + sc.c + ' + ' + sc.d + ' = ' + sc.sum + '이므로 ㉠ = ' + sc.b + ', ㉡ = ' + sc.d + '입니다.',
          parentTip: '가장 작은 수와 가장 큰 수를 짝지으면 합이 균형을 이룬다는 원리를 경험하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_v4_l10_give_and_equalize',
      lessonIds: ['1-1-u3-l10'],
      level: 4,
      family: 'f_l10_give_eq',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 2);
        const it = pickCountItem(rng);
        const give = rng.pick([1, 2, 3]);
        const small = rng.int(1, 9 - give * 2);
        const big = small + give * 2;
        const eqVal = small + give;
        return {
          fp: 'u11_3_v4_l10ge_' + big + '_' + small + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l10',
          sourceTag: '★심화 · 주고받아 똑같이 만들기',
          prompt: H.withJosa(names[0], '은/는') + ' ' + it.name + ' <b>' + big + '개</b>, ' + H.withJosa(names[1], '은/는') + ' <b>' + small + '개</b> 가지고 있습니다. ' + H.withJosa(names[0], '이/가') + ' ' + names[1] + '에게 몇 개를 주면 두 사람의 개수가 <b>똑같아질까요</b>?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: names[0], value: big, text: big + '개' },
              { label: names[1], value: small, text: small + '개' }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: '차이 ' + (give * 2) + '개' }
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(give),
          answerDisplay: give + '개 (둘 다 ' + eqVal + '개씩)',
          hints: [
            '1개를 줄 때마다 ' + H.withJosa(names[0], '은/는') + ' 1개 줄고 ' + H.withJosa(names[1], '은/는') + ' 1개 늘어나요.',
            '차이 ' + (give * 2) + '개를 똑같이 둘로 가르면 ' + ko.w(give, '과/와') + ' ' + give + '이므로 ' + give + '개를 주면 둘 다 ' + eqVal + '개가 돼요.'
          ],
          explanation: H.withJosa(names[0], '이/가') + ' ' + give + '개를 주면 ' + big + ' − ' + give + ' = ' + eqVal + '개, ' + H.withJosa(names[1], '은/는') + ' ' + small + ' + ' + give + ' = ' + eqVal + '개로 똑같아집니다.',
          parentTip: '차이(' + (give * 2) + '개)를 그대로 주면 반대쪽이 더 많아집니다. 차이를 똑같이 둘로 가르기 하는 핵심 사고력 문제입니다.'
        };
      }
    }
  ]);
})(window);
