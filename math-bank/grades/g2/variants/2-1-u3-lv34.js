/* =========================================================
   grades/g2/variants/2-1-u3-lv34.js · 2학년 1학기 3단원 [덧셈과 뺄셈] 변형·오개념·PDF전용 Lv.3~4 (17종)
   - 공용 15종(Lv.3 8 + Lv.4 7) + PDF전용(paperOnly) 2종(Lv.3 서술형: 관계식 2개 쓰기 · □ 식과 값 서술)
   - 보상 전략 오류 판별(28+19 / 40−18), 역문장제 인과형 진단, 불필요 정보 거르기, 받아내림/올림 복면산, 차시 전용 심화
   - 선행 금지: 세 자리±세 자리, 100−두 자리, 음수 결과, ≥/≤ 기호, 곱셈·나눗셈 기호 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  MathBank.helpers.registerVariants('2-1-u3', [
    /* ==================== Lv.3 응용변형·오개념·PDF전용 (10종) ==================== */
    {
      id: 'u21_3_v3_add_2d1d_missing_one',
      lessonIds: ['2-1-u3-l1'],
      level: 3,
      family: 'f_cryp_2d1d',
      patternType: 'cryptarithm',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a10 = rng.int(2, 7);
        const a1 = rng.int(4, 9);
        const b = rng.int(10 - a1, 9);
        const sum = (a10 * 10 + a1) + b;
        return {
          fp: 'u21_3_v3_a21m_' + a10 + '_' + a1 + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l1',
          sourceTag: '응용 · (두 자리)+(한 자리) 빈칸 추론',
          needsFormulaLine: false,
          prompt: '받아올림이 있는 세로셈에서 <b>★</b>에 알맞은 한 자리 숫자를 구해 보세요.',
          visual: { type: 'vertical-calc-work', op: '+', a: [String(a10), '★'], b: ['', String(b)], result: String(sum).split('') },
          inputType: 'keypad',
          answer: String(a1),
          answerDisplay: String(a1),
          hints: [
            '십의 자리가 ' + a10 + '에서 ' + (a10 + 1) + '으로 커졌으므로 일의 자리에서 받아올림 1이 생겼어요!',
            '★ + ' + b + ' = ' + (a1 + b) + '이므로 ★ = ' + a1 + '이에요.'
          ],
          explanation: '일의 자리에서 받아올림이 생겨 ★ + ' + b + ' = ' + (a1 + b) + '이므로 ★ = ' + a1 + '입니다.',
          parentTip: '십의 자리 숫자가 1 커진 단서를 보고 일의 자리 합이 10을 넘었음을 추론하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_v3_misc_strat_error',
      lessonIds: ['2-1-u3-l2', '2-1-u3-l5'],
      level: 3,
      family: 'f_strat_add2',
      misconception: true,
      misconceptionCode: 'COMPENSATE_SIGN_SWAP',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const isAdd = lid === '2-1-u3-l2' ? true : (lid === '2-1-u3-l5' ? false : rng.bool());
        if (isAdd) {
          const a = rng.pick([28, 29, 38, 39, 48]);
          const b = rng.pick([17, 19, 26, 28]);
          const nearA = Math.ceil(a / 10) * 10;
          const gap = nearA - a;
          const wrongChoice = nearA + ' + ' + b + ' + ' + gap;
          const rights = [
            nearA + ' + ' + b + ' − ' + gap,
            nearA + ' + ' + (b - gap),
            a + ' + ' + (Math.floor(b / 10) * 10) + ' + ' + (b % 10)
          ];
          return {
            fp: 'u21_3_v3_mse_a_' + a + '_' + b,
            lessonId: lid || '2-1-u3-l2',
            prompt: '<b>' + a + ' + ' + b + '</b>' + ko.j(b, '을/를') + ' 여러 가지 방법으로 계산할 때, <b>잘못 바꾼 식</b>을 고르세요.',
            visual: { type: 'clue-box', title: '여러 가지 덧셈 방법', clues: ['<b>' + a + ' + ' + b + '</b>' + ko.j(b, '과/와') + ' 계산 결과가 다른 식을 찾으세요.'] },
            inputType: 'choice',
            choices: H.buildConceptChoices(rng, wrongChoice, rights),
            answer: wrongChoice,
            answerDisplay: wrongChoice,
            hints: [
              ko.w(a, '을/를') + ' ' + nearA + '으로 ' + gap + '만큼 크게 만들었으므로, 마지막에는 ' + ko.w(gap, '을/를') + ' 빼야 해요.',
              ko.w(gap, '을/를') + ' 또 더한 ' + ko.w(wrongChoice, '은/는') + ' 답이 커져 버려요.'
            ],
            explanation: a + '보다 ' + gap + ' 큰 ' + ko.w(nearA, '을/를') + ' 더했으므로 ' + ko.w(gap, '을/를') + ' 빼야 합니다. 따라서 ' + ko.w(wrongChoice, '은/는') + ' 잘못된 식입니다.',
            parentTip: '덧셈에서 몇십으로 올려 더한 뒤에는 반드시 올린 만큼 빼야 함을 오개념 식으로 확인합니다.'
          };
        }
        const a = rng.pick([40, 50, 60, 70]);
        const b = rng.pick([18, 19, 28, 29]);
        const nearB = Math.ceil(b / 10) * 10;
        const gap = nearB - b;
        const wrongChoice = a + ' − ' + nearB + ' − ' + gap;
        const rights = [
          a + ' − ' + nearB + ' + ' + gap,
          (a + gap) + ' − ' + nearB,
          a + ' − ' + (Math.floor(b / 10) * 10) + ' − ' + (b % 10)
        ];
        return {
          fp: 'u21_3_v3_mse_s_' + a + '_' + b,
          lessonId: lid || '2-1-u3-l5',
          prompt: '<b>' + a + ' − ' + b + '</b>' + ko.j(b, '을/를') + ' 여러 가지 방법으로 계산할 때, <b>잘못 바꾼 식</b>을 고르세요.',
          visual: { type: 'clue-box', title: '여러 가지 뺄셈 방법', clues: ['<b>' + a + ' − ' + b + '</b>' + ko.j(b, '과/와') + ' 계산 결과가 다른 식을 찾으세요.'] },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, wrongChoice, rights),
          answer: wrongChoice,
          answerDisplay: wrongChoice,
          hints: [
            b + ' 대신 ' + ko.w(nearB, '을/를') + ' 뺐으니 원래보다 ' + gap + '만큼 더 많이 뺀 거예요.',
            '많이 뺀 ' + ko.w(gap, '을/를') + ' 다시 더해 주어야 하므로, 또 뺀 ' + ko.w(wrongChoice, '은/는') + ' 틀린 식이에요.'
          ],
          explanation: b + '보다 ' + gap + ' 더 큰 ' + ko.w(nearB, '을/를') + ' 뺐으므로 ' + ko.w(gap, '을/를') + ' 다시 더해야 합니다. 따라서 ' + ko.w(wrongChoice, '은/는') + ' 잘못된 식입니다.',
          parentTip: '뺄셈에서 많이 뺐으면 돌려준다(+)는 보상 원리를 확실히 다져 주세요.'
        };
      }
    },
    {
      id: 'u21_3_v3_misc_reverse_compare',
      lessonIds: ['2-1-u3-l6', '2-1-u3-l10'],
      level: 3,
      family: 'f_compare_word',
      misconception: true,
      misconceptionCode: 'REVERSE_WORD_TRAP_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 2);
        const it = H.pickItem(rng, rng.pick(['sticker', 'toy', 'snack']));
        const a10 = rng.int(5, 8);
        const d10 = rng.int(1, 3);
        const a1 = rng.int(1, 5);
        const d1 = rng.int(a1 + 1, 9);
        const a = a10 * 10 + a1;
        const d = d10 * 10 + d1;
        const ansVal = a - d;
        const trapAdd = a + d;
        const ans = names[1] + ' 쪽이 더 적으므로 ' + a + ' − ' + d + ' = ' + ansVal + it.unit;
        return {
          fp: 'u21_3_v3_rc_' + a + '_' + d + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l6',
          sourceTag: '★개념 특화 · 역문장제 오개념 진단',
          prompt: H.withJosa(names[0], '은/는') + ' ' + H.withJosa(it.name, '을/를') + ' <b>' + a + it.unit + '</b> 모았고, ' + names[1] + '보다 <b>' + d + it.unit + ' 더 많이</b> 모았습니다. ' + names[1] + '의 수를 구한다며 <b>' + a + ' + ' + d + ' = ' + trapAdd + '</b>이라고 틀렸습니다. 바르게 고친 까닭과 식은?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: names[0], value: a, text: a + it.unit },
              { label: names[1], value: ansVal, text: '□' + it.unit, blank: true }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: names[0] + ' 쪽이 ' + d + it.unit + ' 더 많음' }
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            names[1] + ' 쪽이 더 많으므로 ' + a + ' + ' + d + ' = ' + trapAdd + it.unit,
            names[1] + ' 쪽이 더 적으므로 ' + a + ' − ' + d + ' = ' + (ansVal + 10) + it.unit,
            '둘이 똑같으므로 ' + a + it.unit
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '‘더 많이’라는 말만 보고 더하면 안 돼요. 띠 그림에서 ' + names[1] + ' 쪽이 더 짧아요!',
            '따라서 뺄셈 ' + a + ' − ' + d + ' = ' + ansVal + it.unit + '으로 구해야 해요.'
          ],
          explanation: H.withJosa(names[1], '은/는') + ' ' + names[0] + '보다 ' + d + it.unit + ' 적으므로 ' + a + ' − ' + d + ' = ' + ansVal + it.unit + '입니다.',
          parentTip: '“더 많다”는 단어만 보고 덧셈(' + trapAdd + ')하지 않도록 띠 그림에서 누가 더 짧은지 먼저 판단하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_v3_extra_info_sub_2d1d',
      lessonIds: ['2-1-u3-l4', '2-1-u3-l10'],
      level: 3,
      family: 'f_sub_2d1d',
      patternType: 'extra-info',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 3);
        const it = H.pickItem(rng, rng.pick(['sticker', 'toy', 'snack']));
        const a10 = rng.int(2, 8);
        const a1 = rng.int(0, 6);
        const b = rng.int(a1 + 1, 9);
        const a = a10 * 10 + a1;
        const c = rng.int(12, 49);
        if (c === a) return null;
        const ans = a - b;
        const rows = rng.shuffle([
          names[0] + ': <b>' + a + it.unit + '</b>',
          names[1] + ': <b>' + b + it.unit + '</b>',
          names[2] + ': <b>' + c + it.unit + '</b>'
        ]);
        return {
          fp: 'u21_3_v3_eis_' + a + '_' + b + '_' + c + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l4',
          prompt: '세 친구가 모은 ' + it.name + '의 수입니다. ' + H.withJosa(names[0], '은/는') + ' ' + names[1] + '보다 몇 ' + it.unit + ' 더 많이 가지고 있나요?',
          visual: { type: 'clue-box', title: '모은 ' + it.name + ' 수', clues: rows },
          inputType: 'keypad',
          answerUnit: it.unit,
          answer: String(ans),
          answerDisplay: ans + it.unit,
          hints: [
            '질문이 묻는 두 친구(' + names[0] + ', ' + names[1] + ')의 수만 골라요.',
            a + ' − ' + b + ' = ' + ans + it.unit + '이에요.'
          ],
          explanation: names[0] + ' ' + a + it.unit + '에서 ' + names[1] + ' ' + b + ko.w(it.unit, '을/를') + ' 빼면 ' + a + ' − ' + b + ' = ' + ans + it.unit + '입니다.',
          parentTip: '익힘 41쪽 4번처럼 문제 해결에 필요 없는 친구의 정보를 걸러 내고 식을 세우게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_v3_shop_2step_trap',
      lessonIds: ['2-1-u3-l3', '2-1-u3-l10'],
      level: 3,
      family: 'f_add_over100_word',
      patternType: 'extra-info',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const menu = [
          { name: '연필', icon: 'pencil', price: 48 },
          { name: '지우개', icon: 'eraser', price: 37 },
          { name: '공책', icon: 'book', price: 65 },
          { name: '크레파스', icon: 'crayon', price: 76 },
          { name: '공', icon: 'ball', price: 54 }
        ];
        const picked = rng.shuffle(menu).slice(0, 4);
        const i1 = picked[0], i2 = picked[1];
        const ans = i1.price + i2.price;
        if (ans < 100) return null;
        const trap3 = i1.price + picked[2].price;
        const choices = H.buildNumChoices(rng, ans, [ans - 10, trap3, ans - 100], { min: 20, max: 180, unit: '원' });
        return {
          fp: 'u21_3_v3_st_' + i1.icon + '_' + i2.icon + '_' + picked[2].icon,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l3',
          prompt: H.withJosa(name, '이/가') + ' 문구점에서 <b>' + i1.name + '</b> 1개와 <b>' + i2.name + '</b> 1개를 샀습니다. 모두 얼마를 내야 할까요?',
          visual: {
            type: 'shop-menu',
            title: '문구점 가격표',
            items: picked.map(function (m) { return { name: m.name, price: m.price + '원', icon: m.icon }; })
          },
          inputType: 'choice',
          choices: choices,
          answer: ans + '원',
          answerDisplay: ans + '원',
          hints: [
            '가격표에서 ' + i1.name + '(' + i1.price + '원)과 ' + i2.name + '(' + i2.price + '원)의 가격만 찾아 더해요.',
            i1.price + ' + ' + i2.price + ' = ' + ans + '원이에요.'
          ],
          explanation: i1.name + '(' + i1.price + '원)' + ko.j(i1.name, '과/와') + ' ' + i2.name + '(' + i2.price + '원)' + ko.j(i2.name, '을/를') + ' 더하면 ' + ans + '원입니다.',
          parentTip: '필요 없는 물건 가격을 걸러 내고 합이 100을 넘는 받아올림 덧셈을 정확히 계산하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_v3_three_compare_friends',
      lessonIds: ['2-1-u3-l7', '2-1-u3-l10'],
      level: 3,
      family: 'f_three_fork',
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 2);
        const a1 = rng.int(34, 48), b1 = rng.int(15, 23), c1 = rng.int(11, 18);
        const res1 = a1 - b1 + c1;
        const a2 = rng.int(22, 34), b2 = rng.int(16, 25), c2 = rng.int(11, 19);
        const res2 = a2 + b2 - c2;
        if (res1 === res2) return null;
        const askBig = rng.bool();
        const ans = askBig ? (res1 > res2 ? names[0] : names[1]) : (res1 < res2 ? names[0] : names[1]);
        return {
          fp: 'u21_3_v3_3cf_' + a1 + '_' + b1 + '_' + c1 + '_' + a2 + '_' + b2 + '_' + c2 + '_' + (askBig ? 'b' : 's'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l7',
          prompt: '두 친구의 계산 중에서 계산 결과가 더 <b>' + (askBig ? '큰' : '작은') + '</b> 친구는 누구인가요?',
          visual: {
            type: 'clue-box',
            title: '두 친구의 세 수 계산',
            clues: [
              '<b>' + names[0] + '</b>: ' + a1 + '에서 ' + ko.w(b1, '을/를') + ' 빼고 ' + ko.w(c1, '을/를') + ' 더했어.',
              '<b>' + names[1] + '</b>: ' + a2 + '에 ' + ko.w(b2, '을/를') + ' 더하고 ' + ko.w(c2, '을/를') + ' 뺐어.'
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [names[0], names[1], '결과가 같다', '알 수 없다']),
          answer: ans,
          answerDisplay: ans + ' (' + names[0] + ' ' + res1 + ' / ' + names[1] + ' ' + res2 + ')',
          hints: [
            names[0] + ': ' + a1 + ' − ' + b1 + ' + ' + c1 + ' = ' + res1 + ', ' + names[1] + ': ' + a2 + ' + ' + b2 + ' − ' + c2 + ' = ' + res2 + '이에요.',
            '더 ' + (askBig ? '큰' : '작은') + ' 친구는 ' + ans + '이에요.'
          ],
          explanation: H.withJosa(names[0], '은/는') + ' ' + res1 + ', ' + H.withJosa(names[1], '은/는') + ' ' + res2 + '이므로 계산 결과가 더 ' + (askBig ? '큰' : '작은') + ' 친구는 ' + ans + '입니다.',
          parentTip: '익힘 47쪽 5번 원형입니다. 말로 된 설명을 세 수의 식으로 옮겨 각각 계산하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_v3_sub_check_by_add',
      lessonIds: ['2-1-u3-l8'],
      level: 3,
      family: 'f_rel_eq',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const b = rng.int(18, 39);
        const diff = rng.int(24, 48);
        const a = b + diff;
        const ans = diff + ' + ' + b + ' = ' + a;
        return {
          fp: 'u21_3_v3_chk_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l8',
          prompt: '주어진 뺄셈식이 맞는지 덧셈식으로 확인하려고 합니다. 알맞은 덧셈식을 고르세요.',
          visual: { type: 'clue-box', title: '확인할 뺄셈식', clues: ['<b>' + a + ' − ' + b + ' = ' + diff + '</b>'] },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            a + ' + ' + b + ' = ' + diff,
            a + ' + ' + diff + ' = ' + b,
            diff + ' + ' + (b + 10) + ' = ' + a
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '뺄셈을 덧셈으로 확인하려면 나온 차와 뺀 수를 더해 처음 수가 되는지 봐요.',
            diff + ' + ' + b + ' = ' + a + '이면 계산이 정확해요.'
          ],
          explanation: a + ' − ' + b + ' = ' + ko.w(diff, '은/는') + ' 덧셈식 ' + ans + '으로 확인할 수 있습니다.',
          parentTip: '뺄셈을 푼 뒤 덧셈으로 거꾸로 검산하는 습관을 익히는 응용 문항입니다.'
        };
      }
    },
    {
      id: 'u21_3_v3_box_compare_two',
      lessonIds: ['2-1-u3-l9', '2-1-u3-l10'],
      level: 3,
      family: 'f_box_cmp',
      patternType: 'composite-interpret',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const boxVal = rng.int(18, 38);
        const triVal = rng.int(15, 36);
        if (boxVal === triVal) return null;
        const p1 = rng.int(14, 29);
        const sum1 = boxVal + p1;
        const p2 = rng.int(13, 28);
        const sum2 = triVal + p2;
        const diff = Math.abs(boxVal - triVal);
        const bigSym = boxVal > triVal ? '□' : '△';
        return {
          fp: 'u21_3_v3_bc2_' + boxVal + '_' + triVal + '_' + p1 + '_' + p2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l9',
          sourceTag: '응용 · 두 식의 □·△ 값 비교',
          prompt: '두 식에서 <b>□</b>와 <b>△</b>에 알맞은 수를 각각 구했을 때, 두 수의 <b>차</b>는 얼마인가요?',
          visual: {
            type: 'clue-box',
            title: '두 식의 빈칸 구하기',
            clues: [
              '<b>□ + ' + p1 + ' = ' + sum1 + '</b>',
              '<b>' + sum2 + ' − △ = ' + p2 + '</b>'
            ]
          },
          inputType: 'keypad',
          answer: String(diff),
          answerDisplay: diff + ' (□=' + boxVal + ', △=' + triVal + ')',
          hints: [
            '□ = ' + sum1 + ' − ' + p1 + ' = ' + boxVal + ', △ = ' + sum2 + ' − ' + p2 + ' = ' + triVal + '이에요.',
            '두 수의 차는 ' + Math.max(boxVal, triVal) + ' − ' + Math.min(boxVal, triVal) + ' = ' + diff + '이에요.'
          ],
          explanation: '□ = ' + boxVal + ', △ = ' + triVal + '이므로 ' + bigSym + ' 쪽이 ' + diff + '만큼 더 큽니다.',
          parentTip: '덧셈식과 뺄셈식에서 각각 □와 △를 역산한 뒤 두 값을 비교하는 2단계 응용 문항입니다.'
        };
      }
    },
    {
      id: 'u21_3_p3_write_rel_pair',
      lessonIds: ['2-1-u3-l8'],
      level: 3,
      family: 'f_rel_eq',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a = rng.int(14, 36);
        const b = rng.int(12, 34);
        if (a === b || a + b > 90) return null;
        const c = a + b;
        const toSub = rng.bool();
        return {
          fp: 'u21_3_p3_wrp_' + (toSub ? 's_' : 'a_') + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l8',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 관계식 2개 쓰기',
          prompt: toSub
            ? '띠 그림과 덧셈식 <b>' + a + ' + ' + b + ' = ' + c + '</b>' + ko.j(c, '을/를') + ' 보고, 만들 수 있는 <b>뺄셈식 2개</b>를 모두 써 보세요.'
            : '띠 그림과 뺄셈식 <b>' + c + ' − ' + a + ' = ' + b + '</b>' + ko.j(b, '을/를') + ' 보고, 만들 수 있는 <b>덧셈식 2개</b>를 모두 써 보세요.',
          visual: { type: 'tape-part-whole', wholeLabel: '전체 ' + c, partA: String(a), partB: String(b) },
          inputType: 'paper-write',
          writeLines: 2,
          writeLabel: toSub ? '뺄셈식 2개 쓰기' : '덧셈식 2개 쓰기',
          answer: toSub ? (c + ' − ' + a + ' = ' + b + ', ' + c + ' − ' + b + ' = ' + a) : (a + ' + ' + b + ' = ' + c + ', ' + b + ' + ' + a + ' = ' + c),
          answerDisplay: toSub ? (c + ' − ' + a + ' = ' + b + ' / ' + c + ' − ' + b + ' = ' + a) : (a + ' + ' + b + ' = ' + c + ' / ' + b + ' + ' + a + ' = ' + c),
          hints: [
            toSub ? ('전체 ' + ko.w(c, '을/를') + ' 맨 앞에 놓고 두 부분을 한 번씩 빼 보세요.') : ('두 부분 ' + ko.w(a, '과/와') + ' ' + b + '의 순서를 바꾸어 두 번 더해 보세요.'),
            '서로 다른 2개의 식을 모두 적어야 해요.'
          ],
          explanation: toSub
            ? ('뺄셈식 2개는 ' + c + ' − ' + a + ' = ' + ko.w(b, '과/와') + ' ' + c + ' − ' + b + ' = ' + a + '입니다.')
            : ('덧셈식 2개는 ' + a + ' + ' + b + ' = ' + ko.w(c, '과/와') + ' ' + b + ' + ' + a + ' = ' + c + '입니다.'),
          scoringCriteria: toSub
            ? (c + ' − ' + a + ' = ' + ko.w(b, '과/와') + ' ' + c + ' − ' + b + ' = ' + a + ' 두 식을 모두 바르게 썼으면 정답')
            : (a + ' + ' + b + ' = ' + ko.w(c, '과/와') + ' ' + b + ' + ' + a + ' = ' + c + ' 두 식을 모두 바르게 썼으면 정답'),
          parentTip: '익힘 48쪽 2~3번 원형입니다. 세 수에서 짝을 이루는 2개의 식을 모두 적게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_p3_write_box_story',
      lessonIds: ['2-1-u3-l9', '2-1-u3-l10'],
      level: 3,
      family: 'f_box_eq',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const isAdd = rng.bool();
        if (isAdd) {
          const start = rng.int(12, 28);
          const added = rng.int(9, 24);
          const total = start + added;
          return {
            fp: 'u21_3_p3_wbs_a_' + start + '_' + added,
            lessonId: (ctx && ctx.lessonId) || '2-1-u3-l9',
            paperOnly: true,
            sourceTag: '익힘 원형 · PDF □ 식과 값 쓰기',
            prompt: '버스에 <b>' + start + '명</b>이 타고 출발하여 정류장에서 몇 명이 더 탔더니 모두 <b>' + total + '명</b>이 되었습니다. 더 탄 사람의 수를 <b>□</b>로 하여 <b>덧셈식</b>을 세우고 <b>□의 값</b>을 구해 보세요.',
            visual: { type: 'tape-part-whole', wholeLabel: '모두 ' + total + '명', partA: '처음 ' + start + '명', partB: '더 탄 □명' },
            inputType: 'paper-write',
            needsAnswerBox: true,
            answerPrefix: '□의 값:',
            answerUnit: '명',
            writeLines: 2,
            writeLabel: '□를 사용한 덧셈식과 풀이',
            answer: String(added),
            answerDisplay: '식: ' + start + ' + □ = ' + total + ' / □ = ' + added + '명',
            hints: [
              '먼저 덧셈식 ' + start + ' + □ = ' + ko.w(total, '을/를') + ' 써 보세요.',
              '□ = ' + total + ' − ' + start + ' = ' + added + '명이에요.'
            ],
            explanation: '덧셈식은 ' + start + ' + □ = ' + total + '이고, □ = ' + total + ' − ' + start + ' = ' + added + '명입니다.',
            scoringCriteria: '덧셈식(' + start + ' + □ = ' + total + ' 또는 □ + ' + start + ' = ' + total + ') + 답 ' + added + '명 모두 맞으면 정답',
            parentTip: '익힘 51쪽 5번 원형입니다. 식과 답을 함께 서술하는 연습을 해 주세요.'
          };
        }
        const total = rng.int(32, 64);
        const used = rng.int(13, 25);
        const left = total - used;
        return {
          fp: 'u21_3_p3_wbs_s_' + total + '_' + used,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l9',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF □ 식과 값 쓰기',
          prompt: '병뚜껑이 <b>' + total + '개</b> 있었습니다. 그중에서 몇 개를 사용하여 작품을 만들었더니 <b>' + left + '개</b>가 남았습니다. 사용한 병뚜껑의 수를 <b>□</b>로 하여 <b>뺄셈식</b>을 세우고 <b>□의 값</b>을 구해 보세요.',
          visual: { type: 'tape-part-whole', wholeLabel: '전체 ' + total + '개', partA: '사용한 □개', partB: '남은 ' + left + '개' },
          inputType: 'paper-write',
          needsAnswerBox: true,
          answerPrefix: '□의 값:',
          answerUnit: '개',
          writeLines: 2,
          writeLabel: '□를 사용한 뺄셈식과 풀이',
          answer: String(used),
          answerDisplay: '식: ' + total + ' − □ = ' + left + ' / □ = ' + used + '개',
          hints: [
            '먼저 뺄셈식 ' + total + ' − □ = ' + ko.w(left, '을/를') + ' 써 보세요.',
            '□ = ' + total + ' − ' + left + ' = ' + used + '개예요.'
          ],
          explanation: '뺄셈식은 ' + total + ' − □ = ' + left + '이고, □ = ' + total + ' − ' + left + ' = ' + used + '개입니다.',
          scoringCriteria: '뺄셈식(' + total + ' − □ = ' + left + ') + 답 ' + used + '개 모두 맞으면 정답',
          parentTip: '익힘 51쪽 6번 원형입니다. □의 위치를 정확히 놓고 역산하게 해 주세요.'
        };
      }
    },

    /* ==================== Lv.4 ★심화변형 (7종) ==================== */
    {
      id: 'u21_3_v4_add_2d1d_card_cond',
      lessonIds: ['2-1-u3-l1', '2-1-u3-l10'],
      level: 4,
      family: 'f_add_2d1d_rev',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sets = [
          [1, 5, 6], [1, 4, 8], [2, 4, 7], [2, 5, 8], [3, 4, 9], [3, 5, 7]
        ];
        const ds = rng.pick(sets);
        const big2 = ds[0] * 10 + ds[1];
        const one = ds[2];
        const ans = big2 + one;
        return {
          fp: 'u21_3_v4_a21c_' + ds.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l1',
          sourceTag: '★심화 · 받아올림 가장 작은 합',
          prompt: '수 카드 3장을 한 번씩만 사용하여 <b>일의 자리에서 받아올림이 생기는</b> (두 자리 수) + (한 자리 수) 식을 만들려고 합니다. 만들 수 있는 <b>가장 작은 합</b>은 얼마인가요?',
          visual: { type: 'digit-cards', cards: rng.shuffle(ds.slice()).map(String) },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + ' (' + big2 + ' + ' + one + ')',
          hints: [
            '합이 가장 작으려면 가장 작은 숫자 ' + ko.w(ds[0], '을/를') + ' 십의 자리에 놓아야 해요.',
            '남은 두 수 ' + ko.w(ds[1], '과/와') + ' ' + ds[2] + '의 합은 ' + (ds[1] + ds[2]) + '(받아올림 있음)이므로 ' + big2 + ' + ' + one + ' = ' + ans + '이에요!'
          ],
          explanation: '가장 작은 숫자 ' + ko.w(ds[0], '을/를') + ' 십의 자리에 놓고 ' + ds[1] + ', ' + ko.w(ds[2], '을/를') + ' 일의 자리에 놓으면 ' + big2 + ' + ' + one + ' = ' + ans + '입니다.',
          parentTip: '뺄셈 선행 없이 1차시 덧셈만으로 최솟값과 받아올림 조건을 동시에 만족시키는 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_3_v4_sub_2d1d_reverse_twice',
      lessonIds: ['2-1-u3-l4', '2-1-u3-l10'],
      level: 4,
      family: 'f_sub_2d1d_rev',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const start10 = rng.int(4, 8);
        const start1 = rng.int(1, 4);
        const start = start10 * 10 + start1;
        const b1 = rng.int(start1 + 2, 9);
        const mid = start - b1;
        const mid1 = mid % 10;
        if (mid1 > 6) return null;
        const b2 = rng.int(mid1 + 1, 9);
        const end = mid - b2;
        return {
          fp: 'u21_3_v4_s21r_' + start + '_' + b1 + '_' + b2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l4',
          sourceTag: '★심화 · 두 번 받아내림 거꾸로 찾기',
          prompt: H.withJosa(name, '이/가') + ' 가지고 있던 구슬(<b>★</b>개)에서 어제 <b>' + b1 + '개</b>, 오늘 <b>' + b2 + '개</b>를 동생에게 주었더니 <b>' + end + '개</b>가 남았습니다. 처음 가지고 있던 구슬 <b>★</b>은 몇 개인가요?',
          visual: {
            type: 'formula-card',
            html: '<b>★</b> ➜ (−' + b1 + ') ➜ □ ➜ (−' + b2 + ') ➜ <b>' + end + '</b>'
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(start),
          answerDisplay: start + '개',
          hints: [
            '남은 ' + end + '개에서 오늘 준 ' + b2 + '개를 거꾸로 더하면 ' + mid + '개예요.',
            mid + '개에서 어제 준 ' + b1 + '개를 다시 더하면 처음 ' + start + '개예요.'
          ],
          explanation: end + ' + ' + b2 + ' = ' + mid + ', ' + mid + ' + ' + b1 + ' = ' + start + '이므로 처음 구슬은 ' + start + '개입니다.',
          parentTip: '한 자리 수 두 번 뺄셈을 거꾸로 두 번 더해 복원하는 4차시 전용 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_3_v4_rel_triangle_triple',
      lessonIds: ['2-1-u3-l8', '2-1-u3-l10'],
      level: 4,
      family: 'f_rel_chain',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a = rng.int(16, 34);
        const b = rng.int(14, 32);
        const c = a + b;
        const d = rng.int(15, 29);
        const ans = a + d;
        if (c > 85 || ans > 95) return null;
        return {
          fp: 'u21_3_v4_rtt_' + a + '_' + b + '_' + d,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l8',
          sourceTag: '★심화 · 2단 연쇄 관계식 추론',
          prompt: '세 식이 모두 맞도록 <b>㉡</b>에 알맞은 수를 구해 보세요.',
          visual: {
            type: 'clue-box',
            title: '연쇄 덧셈·뺄셈 관계식',
            clues: [
              '<b>' + a + ' + ' + b + ' = ' + c + '</b>',
              '<b>' + c + ' − ' + b + ' = ㉠</b>',
              '<b>㉠ + ' + d + ' = ㉡</b>'
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + ' (㉠=' + a + ')',
          hints: [
            '첫째 덧셈식 ' + a + ' + ' + b + ' = ' + c + '의 관계를 쓰면 ' + c + ' − ' + b + ' = ' + a + '이므로 ㉠ = ' + a + '이에요.',
            '셋째 식에 넣으면 ㉡ = ' + a + ' + ' + d + ' = ' + ans + '이에요!'
          ],
          explanation: '덧셈과 뺄셈의 관계로 ㉠ = ' + a + '이고, ㉡ = ' + a + ' + ' + d + ' = ' + ans + '입니다.',
          parentTip: '첫째 식과 둘째 식의 관계로 ㉠을 계산 없이 바로 찾아낸 뒤 셋째 식에 이어 적용하는 8차시 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_3_v4_cryptarithm_2blanks',
      lessonIds: ['2-1-u3-l3', '2-1-u3-l5', '2-1-u3-l6', '2-1-u3-l10'],
      level: 4,
      family: 'f_cryp_2b',
      patternType: 'cryptarithm',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const mode = lid === '2-1-u3-l3' ? 'add' : (lid === '2-1-u3-l5' ? 'sub0' : (lid === '2-1-u3-l6' ? 'sub' : rng.pick(['add', 'sub0', 'sub'])));
        if (mode === 'add') {
          const g10 = rng.int(5, 8);
          const b10 = rng.int(Math.max(4, 10 - g10), 9);
          const a1 = rng.int(4, 9);
          const n1 = rng.int(10 - a1, 9);
          const sum = (g10 * 10 + a1) + (b10 * 10 + n1);
          if (sum < 100) return null;
          const ans = g10 + n1;
          return {
            fp: 'u21_3_v4_c2b_a_' + g10 + '_' + a1 + '_' + b10 + '_' + n1,
            lessonId: lid || '2-1-u3-l3',
            prompt: '합이 100이 넘는 세로셈에서 <b>㉠</b>과 <b>㉡</b>에 알맞은 한 자리 숫자를 구했을 때, <b>㉠ + ㉡</b>은 얼마인가요?',
            visual: { type: 'vertical-calc-work', op: '+', a: ['㉠', String(a1)], b: [String(b10), '㉡'], result: String(sum).split('') },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: ans + ' (㉠ = ' + g10 + ', ㉡ = ' + n1 + ')',
            hints: [
              '일의 자리 ' + a1 + ' + ㉡ = ' + (a1 + n1) + '이므로 ㉡ = ' + n1 + '(십의 자리로 1 올림)이에요.',
              '십의 자리 1 + ㉠ + ' + b10 + ' = ' + Math.floor(sum / 10) + '이므로 ㉠ = ' + g10 + ' → ㉠ + ㉡ = ' + ans + '!'
            ],
            explanation: '㉡ = ' + n1 + ', ㉠ = ' + g10 + '이므로 ㉠ + ㉡ = ' + g10 + ' + ' + n1 + ' = ' + ans + '입니다.',
            parentTip: '일의 자리 올림 1을 포함해 두 빈칸을 차례로 추론하는 심화 복면산입니다.'
          };
        }
        const g10 = rng.int(5, 9);
        const b10 = rng.int(1, g10 - 2);
        const a1 = mode === 'sub0' ? 0 : rng.int(1, 5);
        const n1 = rng.int(a1 + 2, 9);
        const res = (g10 * 10 + a1) - (b10 * 10 + n1);
        const ans = g10 + n1;
        return {
          fp: 'u21_3_v4_c2b_s_' + g10 + '_' + a1 + '_' + b10 + '_' + n1,
          lessonId: lid || (mode === 'sub0' ? '2-1-u3-l5' : '2-1-u3-l6'),
          prompt: '받아내림이 있는 세로셈에서 <b>㉠</b>과 <b>㉡</b>에 알맞은 한 자리 숫자를 구했을 때, <b>㉠ + ㉡</b>은 얼마인가요?',
          visual: { type: 'vertical-calc-work', op: '−', a: ['㉠', String(a1)], b: [String(b10), '㉡'], result: String(res).split('') },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + ' (㉠ = ' + g10 + ', ㉡ = ' + n1 + ')',
          hints: [
            '일의 자리 ' + (10 + a1) + ' − ㉡ = ' + (10 + a1 - n1) + '이므로 ㉡ = ' + n1 + '이에요.',
            '십의 자리에서 1 빌려주었으므로 ㉠ − 1 − ' + b10 + ' = ' + Math.floor(res / 10) + ' → ㉠ = ' + g10 + ', ㉠ + ㉡ = ' + ans + '!'
          ],
          explanation: '㉡ = ' + n1 + ', ㉠ = ' + g10 + '이므로 ㉠ + ㉡ = ' + g10 + ' + ' + n1 + ' = ' + ans + '입니다.',
          parentTip: '받아내림 1을 되돌려 생각해야 십의 자리 ㉠을 정확히 찾을 수 있습니다.'
        };
      }
    },
    {
      id: 'u21_3_v4_three_max_expr',
      lessonIds: ['2-1-u3-l7', '2-1-u3-l10'],
      level: 4,
      family: 'f_three_opt',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a = rng.int(18, 38);
        const cards = [];
        let guard = 0;
        while (cards.length < 3 && guard < 100) {
          guard++;
          const c = rng.int(11, 46);
          if (c !== a && cards.indexOf(c) === -1 && a + c <= 94) cards.push(c);
        }
        if (cards.length < 3) return null;
        const sorted = cards.slice().sort(function (x, y) { return x - y; });
        const minC = sorted[0];
        const maxC = sorted[2];
        const askMax = rng.bool();
        const ans = askMax ? (a + maxC - minC) : (a + minC - maxC);
        if (ans < 5) return null;
        return {
          fp: 'u21_3_v4_3max_' + a + '_' + sorted.join('-') + '_' + (askMax ? 'b' : 's'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l7',
          prompt: '수 카드 3장 중 2장을 한 번씩만 골라 <b>' + a + ' + □ − □</b> 식을 만들려고 합니다. 계산 결과가 <b>가장 ' + (askMax ? '클' : '작을') + ' 때</b>의 값은 얼마인가요?',
          visual: { type: 'digit-cards', cards: rng.shuffle(cards).map(String) },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            askMax
              ? ('결과가 가장 크려면 더하는 □에 가장 큰 수(' + maxC + '), 빼는 □에 가장 작은 수(' + minC + ')를 넣어요.')
              : ('결과가 가장 작으려면 더하는 □에 가장 작은 수(' + minC + '), 빼는 □에 가장 큰 수(' + maxC + ')를 넣어요.'),
            a + ' + ' + (askMax ? maxC : minC) + ' − ' + (askMax ? minC : maxC) + ' = ' + ans + '이에요.'
          ],
          explanation: a + ' + ' + (askMax ? maxC : minC) + ' − ' + (askMax ? minC : maxC) + ' = ' + ans + '입니다.',
          parentTip: '익힘 47쪽 6번 원형입니다. 더하는 수와 빼는 수의 크기 선택 원리를 이해시켜 주세요.'
        };
      }
    },
    {
      id: 'u21_3_v4_magic_cross_sum',
      lessonIds: ['2-1-u3-l7', '2-1-u3-l10'],
      level: 4,
      family: 'f_cross_sum',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const lineSum = rng.pick([60, 70, 80]);
        const center = rng.int(14, 24);
        const a = rng.int(15, 28);
        const b = lineSum - a - center;
        const c = rng.int(16, 29);
        const d = lineSum - c - center;
        if (b < 10 || d < 10) return null;
        return {
          fp: 'u21_3_v4_mcs_' + lineSum + '_' + center + '_' + a + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l7',
          needsFormulaLine: false,
          prompt: '가운데 수 <b>' + center + '</b>' + ko.j(center, '을/를') + ' 지나는 가로줄과 세로줄의 세 수의 합이 각각 <b>' + lineSum + '</b>으로 같습니다. <b>★</b>에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'cross-sum-puzzle',
            top: c,
            center: center,
            bottom: '★',
            left: a,
            right: b,
            sumLabel: '가로·세로 합 = ' + lineSum
          },
          inputType: 'keypad',
          answer: String(d),
          answerDisplay: String(d),
          hints: [
            '세로줄의 세 수 합이 ' + lineSum + '이므로 ' + c + ' + ' + center + ' + ★ = ' + lineSum + '이에요.',
            c + ' + ' + center + ' = ' + (c + center) + '이므로 ★ = ' + lineSum + ' − ' + (c + center) + ' = ' + d + '이에요.'
          ],
          explanation: c + ' + ' + center + ' = ' + (c + center) + '이므로 ★ = ' + lineSum + ' − ' + (c + center) + ' = ' + d + '입니다.',
          parentTip: '세 수의 합 퍼즐에서 알고 있는 두 수를 먼저 더해 전체 합에서 빼는 추론 문항입니다.'
        };
      }
    },
    {
      id: 'u21_3_v4_sum_diff_two_boxes',
      lessonIds: ['2-1-u3-l9', '2-1-u3-l10'],
      level: 4,
      family: 'f_sum_diff',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const b = rng.int(12, 22);
        const diff = rng.pick([6, 8, 10, 12]);
        const a = b + diff;
        const sum = a + b;
        const askBig = rng.bool();
        const ans = askBig ? a : b;
        return {
          fp: 'u21_3_v4_sd2_' + a + '_' + b + '_' + (askBig ? 'a' : 'b'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l9',
          prompt: '<b>㉠ + ㉡ = ' + sum + '</b>이고, <b>㉠ − ㉡ = ' + diff + '</b>일 때, <b>' + (askBig ? '더 큰 수 ㉠' : '더 작은 수 ㉡') + '</b>은 얼마인가요?',
          visual: {
            type: 'clue-box',
            title: '두 수의 합과 차',
            clues: [
              '㉠ + ㉡ = <b>' + sum + '</b>',
              '㉠ − ㉡ = <b>' + diff + '</b>'
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + ' (㉠ = ' + a + ', ㉡ = ' + b + ')',
          hints: [
            '합이 ' + ko.w(sum, '이/가') + ' 되는 두 수 짝꿍 중에서 차이가 ' + diff + '인 짝을 찾아보세요.',
            a + ' + ' + b + ' = ' + sum + ', ' + a + ' − ' + b + ' = ' + diff + '이므로 ㉠ = ' + a + ', ㉡ = ' + b + '이에요.'
          ],
          explanation: a + ' + ' + b + ' = ' + sum + '이고 ' + a + ' − ' + b + ' = ' + diff + '이므로 ' + (askBig ? '㉠ = ' + a : '㉡ = ' + b) + '입니다.',
          parentTip: '합과 차가 주어진 두 수를 표나 짝꿍 찾기로 추론하는 초2 대표 사고력 문항입니다.'
        };
      }
    }
  ]);
})(window);
