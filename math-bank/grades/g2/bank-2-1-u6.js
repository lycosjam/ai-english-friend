/* =========================================================
   grades/g2/bank-2-1-u6.js · 2학년 1학기 6단원 [곱셈] 문제은행
   - 2022 개정 2-1 교과서(136~155쪽) & 수학익힘(77~90쪽) 100% 준수
   - 7개 전 차시 × 4단계(개념·유형·응용·심화) 완전 커버 · 42종 파라미터 템플릿
   - 선행 금지: 나눗셈(÷), 구구단 암기 강요, 0의 곱, 두 자리×한 자리 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린', '슬기'];

  function uniqueChoices(rng, correct, candidates) {
    const set = [correct];
    candidates.forEach(function (c) {
      if (c && set.indexOf(c) === -1 && set.length < 4) set.push(c);
    });
    return rng.shuffle(set);
  }

  function repAdd(a, b) {
    return Array(b).fill(a).join(' + ');
  }

  const templates = [
    /* ======================== LV.1 개념문제 (11종) ======================== */
    {
      id: 'u21_6_lv1_bundle_count',
      lessonIds: ['2-1-u6-l2'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const per = rng.pick([2, 3, 4, 5]);
        const groups = rng.int(2, 5);
        const total = per * groups;
        const item = rng.pick([
          { kind: 'apple', name: '사과' },
          { kind: 'star', name: '별 스티커' },
          { kind: 'candy', name: '사탕' },
          { kind: 'ball', name: '공' }
        ]);
        return {
          fp: 'u21_6_bc_' + per + '_' + groups + '_' + item.kind,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l2',
          sourceTag: '교과서 개념',
          prompt: ko.w(item.name, '이/가') + ' <b>' + per + '개씩 ' + groups + '묶음</b> 있습니다. ' + ko.w(item.name, '은/는') + ' 모두 몇 개인가요?',
          visual: { type: 'mul-array', groups: groups, perGroup: per, kind: item.kind },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(total),
          answerDisplay: total + '개',
          hints: [per + '씩 ' + groups + '번 뛰어 세어 보세요!', repAdd(per, groups) + '을 더해 보세요.', '모두 ' + total + '개예요!'],
          explanation: per + '씩 ' + groups + '묶음은 ' + repAdd(per, groups) + ' = ' + total + '개입니다.',
          parentTip: '하나씩 세지 않고 ' + per + '씩 묶어서 뛰어 세는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv1_skip_count_train_u6',
      lessonIds: ['2-1-u6-l1'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const step = rng.pick([2, 3, 4, 5]);
        const nums = [step, step * 2, step * 3, step * 4, step * 5];
        const bIdx = rng.pick([3, 4]);
        const ans = nums[bIdx];
        return {
          fp: 'u21_6_sktr_' + step + '_' + bIdx,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l1',
          sourceTag: '익힘 핵심개념',
          prompt: '<b>' + step + '씩</b> 묶어 뛰어 세었습니다. <b>□</b> 안에 알맞은 수를 써넣으세요.',
          visual: {
            type: 'skip-train',
            items: nums.map(function (v, i) { return i === bIdx ? { val: '?', blank: true } : { val: String(v) }; })
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            step + '씩 커지므로 앞 칸에 ' + step + '을 더해요!',
            nums[bIdx - 1] + ' + ' + step + ' = ' + ans + '이에요!'
          ],
          explanation: step + '씩 뛰어 세면 ' + nums.join(' → ') + '이므로 □ = ' + ans + '입니다.',
          parentTip: '묶어 세기의 기초인 뛰어 세기를 수 배열로 익히는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv1_count_two_ways_skip',
      lessonIds: ['2-1-u6-l1'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const cases = [
          { step: 2, jumps: 6 },
          { step: 2, jumps: 7 },
          { step: 3, jumps: 4 },
          { step: 3, jumps: 5 },
          { step: 3, jumps: 6 },
          { step: 5, jumps: 3 }
        ];
        const c = rng.pick(cases);
        const total = c.step * c.jumps;
        const ticks = [];
        const jArr = [];
        for (let i = 0; i <= c.jumps; i++) {
          ticks.push(i === c.jumps ? { label: '', blank: true, placeholder: '?' } : { label: String(i * c.step) });
          if (i < c.jumps) jArr.push({ fromIdx: i, toIdx: i + 1, label: '+' + c.step });
        }
        return {
          fp: 'u21_6_ctw_' + c.step + '_' + c.jumps,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l1',
          sourceTag: '익힘 핵심개념',
          prompt: '책을 <b>' + c.step + '권씩 ' + c.jumps + '번</b> 뛰어 세어 보았습니다. 책은 모두 몇 권인가요?',
          visual: { type: 'number-line', ticks: ticks, jumps: jArr },
          inputType: 'keypad',
          answerUnit: '권',
          answer: String(total),
          answerDisplay: total + '권',
          hints: [
            c.step + '씩 뛰어 세어 마지막 칸의 수를 찾아보세요.',
            (c.step * (c.jumps - 1)) + '에서 ' + c.step + '만큼 더 뛰어 세면 ' + total + '권이에요!'
          ],
          explanation: c.step + '권씩 ' + c.jumps + '번 뛰어 세면 ' + repAdd(c.step, c.jumps) + ' = ' + total + '권입니다.',
          parentTip: '하나씩 세지 않고 2씩, 3씩, 5씩 뛰어 세어 전체 권수를 빠르고 정확하게 세어 보게 하세요.'
        };
      }
    },
    {
      id: 'u21_6_lv1_times_meaning',
      lessonIds: ['2-1-u6-l3'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const a = rng.int(2, 5);
        const b = rng.int(2, 5);
        const total = a * b;
        return {
          fp: 'u21_6_tm_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l3',
          sourceTag: '교과서 개념',
          prompt: '<b>' + a + '의 ' + b + '배</b>는 얼마인가요?',
          visual: { type: 'mul-array', groups: b, perGroup: a, kind: rng.pick(['apple', 'star', 'candy']) },
          inputType: 'keypad',
          answer: String(total),
          answerDisplay: String(total),
          hints: [a + '의 ' + b + '배는 ' + a + '씩 ' + b + '묶음을 뜻해요!', repAdd(a, b) + '을 계산해 보세요.', a + '의 ' + b + '배는 ' + total + '이에요!'],
          explanation: a + '의 ' + b + '배는 ' + repAdd(a, b) + ' = ' + total + '입니다.',
          parentTip: '‘몇씩 몇 묶음 = 몇의 몇 배’라는 표현을 그림과 함께 반복해 말해 보세요.'
        };
      }
    },
    {
      id: 'u21_6_lv1_how_many_times_compare',
      lessonIds: ['2-1-u6-l4'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const base = rng.int(2, 5);
        const mult = rng.int(2, 4);
        const big = base * mult;
        const useBars = rng.int(0, 1) === 0;
        if (useBars) {
          return {
            fp: 'u21_6_hmt_bar_' + base + '_' + mult,
            lessonId: (ctx && ctx.lessonId) || '2-1-u6-l4',
            sourceTag: '교과서 개념',
            prompt: '빨간 막대는 파란 막대의 <b>몇 배</b>인가요?',
            visual: {
              type: 'compare-bar',
              bars: [
                { label: '파란 막대', value: base, text: base + ' cm' },
                { label: '빨간 막대', value: big, text: big + ' cm' }
              ]
            },
            inputType: 'keypad',
            answerUnit: '배',
            answer: String(mult),
            answerDisplay: mult + '배',
            hints: [
              '파란 막대 ' + base + ' cm가 빨간 막대 ' + big + ' cm 안에 몇 번 들어가나요?',
              repAdd(base, mult) + ' = ' + big + '이므로 ' + mult + '배예요!'
            ],
            explanation: base + ' cm를 ' + mult + '번 더하면 ' + big + ' cm이므로 빨간 막대는 파란 막대의 ' + mult + '배입니다.',
            parentTip: '기준이 되는 막대 길이가 몇 번 반복되는지 세어 ‘몇 배’로 나타내 보세요.'
          };
        }
        const n1 = rng.pick(NAMES);
        let n2 = rng.pick(NAMES);
        while (n2 === n1) n2 = rng.pick(NAMES);
        const item = rng.pick(['구슬', '사탕', '딱지']);
        return {
          fp: 'u21_6_hmt_obj_' + base + '_' + mult + '_' + item,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l4',
          sourceTag: '익힘 핵심개념',
          prompt: n2 + '의 ' + item + ' 수는 ' + n1 + '의 ' + item + ' 수의 <b>몇 배</b>인가요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: n1, value: base, text: base + '개' },
              { label: n2, value: big, text: big + '개' }
            ]
          },
          inputType: 'keypad',
          answerUnit: '배',
          answer: String(mult),
          answerDisplay: mult + '배',
          hints: [
            base + '개씩 몇 번 모으면 ' + big + '개가 될까요?',
            repAdd(base, mult) + ' = ' + big + '이므로 ' + mult + '배예요!'
          ],
          explanation: base + '개를 ' + mult + '번 더하면 ' + big + '개이므로 ' + mult + '배입니다.',
          parentTip: '기준 양이 몇 묶음 들어가는지 덧셈으로 확인하며 ‘몇 배’ 감각을 키워 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv1_times_to_mul_expr',
      lessonIds: ['2-1-u6-l5'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const a = rng.int(2, 7);
        const b = rng.int(2, 6);
        if (a === b) return null;
        const ans = a + ' × ' + b;
        return {
          fp: 'u21_6_t2m_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          sourceTag: '교과서 개념',
          prompt: '<b>‘' + a + '의 ' + b + '배’</b>를 곱셈식으로 바르게 나타낸 것을 고르세요.',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            b + ' × ' + a,
            a + ' + ' + b,
            a + ' × ' + (b + 1)
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            a + '의 ' + b + '배는 ' + a + '씩 ' + b + '묶음이므로 ' + ans + '으로 나타내요!'
          ],
          explanation: a + '의 ' + b + '배는 곱셈식으로 ' + ans + '입니다.',
          parentTip: '‘○의 △배 = ○ × △’ 표현을 정확히 연결하는 교과서 핵심 문항입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv1_add_to_mul',
      lessonIds: ['2-1-u6-l5'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(2, 6);
        const b = rng.int(2, 6);
        if (a === b) return null;
        const ans = a + ' × ' + b;
        return {
          fp: 'u21_6_a2m_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          sourceTag: '교과서 개념',
          prompt: '덧셈식을 <b>곱셈식</b>으로 바르게 나타낸 것을 고르세요.',
          visual: { type: 'formula-card', html: '<b>' + repAdd(a, b) + '</b>' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            a + ' + ' + b,
            a + ' × ' + (b + 1),
            (a + 1) + ' × ' + b,
            b + ' × ' + (a + 1)
          ]),
          answer: ans,
          answerDisplay: ans + ' (= ' + (a * b) + ')',
          hints: ['똑같은 수 ' + a + '이 몇 번 더해졌는지 세어 보세요.', a + '이 ' + b + '번 더해졌으므로 ‘' + a + '의 ' + b + '배’예요.', '곱셈식으로 쓰면 ' + ans + '이에요!'],
          explanation: a + '이 ' + b + '번 더해졌으므로 ' + ans + '로 나타냅니다.',
          parentTip: '더해진 수(' + a + ')가 앞, 더한 횟수(' + b + ')가 뒤에 온다는 곱셈식의 약속을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv1_read_mul',
      lessonIds: ['2-1-u6-l5'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a = rng.int(2, 8);
        const b = rng.int(2, 6);
        if (a === b) return null;
        const ans = a + ' 곱하기 ' + b;
        return {
          fp: 'u21_6_rd_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          sourceTag: '교과서 개념',
          prompt: '곱셈식을 바르게 읽은 것을 고르세요.',
          speechText: '곱셈식을 바르게 읽은 것을 고르세요.',
          noDigitSpeech: true,
          visual: { type: 'formula-card', html: '<b>' + a + ' × ' + b + '</b>' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            a + ' 더하기 ' + b,
            b + ' 곱하기 ' + a,
            a + ' 빼기 ' + b,
            a + ' 곱하기 ' + (b + 1)
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['기호 ‘×’는 ‘곱하기’라고 읽어요.', '앞에 있는 수부터 차례대로 읽으면 돼요!', ans + '라고 읽어요!'],
          explanation: a + ' × ' + b + '은 ‘' + ans + '’라고 읽습니다.',
          parentTip: '‘×’ 기호를 소리 내어 읽고 바르게 써 보는 6단원 첫걸음 활동입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv1_mul_product_word',
      lessonIds: ['2-1-u6-l5'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(2, 7);
        const b = rng.int(2, 6);
        if (a === b) return null;
        const c = a * b;
        const mode = rng.int(0, 1);
        let ans;
        let wrongs;
        if (mode === 0) {
          ans = ko.w(a, '과/와') + ' ' + b + '의 곱은 ' + c + '입니다.';
          wrongs = [
            ko.w(a, '과/와') + ' ' + b + '의 합은 ' + c + '입니다.',
            ko.w(a, '과/와') + ' ' + b + '의 곱은 ' + (a + b) + '입니다.',
            ko.w(a, '과/와') + ' ' + b + '의 곱은 ' + (c + a) + '입니다.'
          ];
        } else {
          ans = a + ' 곱하기 ' + ko.w(b, '은/는') + ' ' + ko.w(c, '과/와') + ' 같습니다.';
          wrongs = [
            a + ' 더하기 ' + ko.w(b, '은/는') + ' ' + ko.w(c, '과/와') + ' 같습니다.',
            b + ' 곱하기 ' + ko.w(a, '은/는') + ' ' + ko.w(a + b, '과/와') + ' 같습니다.',
            a + ' 곱하기 ' + ko.w(b, '은/는') + ' ' + ko.w(c + b, '과/와') + ' 같습니다.'
          ];
        }
        return {
          fp: 'u21_6_mpw_' + mode + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          sourceTag: '교과서 개념',
          prompt: '곱셈식을 바르게 읽은 문장을 고르세요.',
          speechText: '곱셈식을 바르게 읽은 문장을 고르세요.',
          noDigitSpeech: true,
          visual: { type: 'formula-card', html: '<b>' + a + ' × ' + b + ' = ' + c + '</b>' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, wrongs),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '기호 ‘×’를 사용해 곱한 결과는 ‘곱’ 또는 ‘곱하기’라고 읽어요.',
            ans
          ],
          explanation: a + ' × ' + b + ' = ' + c + '은 ‘' + ans + '’라고 바르게 읽습니다.',
          parentTip: '‘○ 곱하기 △는 □와 같습니다’와 ‘○와 △의 곱은 □입니다’ 두 가지 읽기 표현을 함께 익히게 하세요.'
        };
      }
    },
    {
      id: 'u21_6_lv1_pic_to_mul_val',
      lessonIds: ['2-1-u6-l6', '2-1-u6-l7'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const per = rng.int(2, 5);
        const groups = rng.int(3, 5);
        const total = per * groups;
        return {
          fp: 'u21_6_pmv_' + per + '_' + groups,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l6',
          sourceTag: '교과서 개념',
          prompt: '그림을 보고 곱셈식 <b>' + per + ' × ' + groups + '</b>의 값을 구해 보세요.',
          visual: { type: 'mul-array', groups: groups, perGroup: per, kind: 'ball' },
          inputType: 'keypad',
          answer: String(total),
          answerDisplay: String(total),
          hints: [per + '개씩 ' + groups + '묶음이므로 ' + repAdd(per, groups) + '과 같아요.', '차례대로 뛰어 세어 보세요!', per + ' × ' + groups + ' = ' + total + '이에요!'],
          explanation: per + ' × ' + groups + ' = ' + repAdd(per, groups) + ' = ' + total + '입니다.',
          parentTip: '구구단을 억지로 외우기 전에 그림 묶음을 보고 덧셈으로 답을 찾는 원리를 충분히 경험하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv1_write_mul_from_sentence',
      lessonIds: ['2-1-u6-l6'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const per = rng.int(3, 6);
        const groups = rng.int(2, 5);
        if (per === groups) return null;
        const ans = per + ' × ' + groups;
        return {
          fp: 'u21_6_wmul_' + per + '_' + groups,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l6',
          sourceTag: '교과서 개념',
          prompt: '접시 한 개에 사과가 <b>' + per + '개씩</b>, 접시가 <b>' + groups + '개</b> 있습니다. 전체 사과의 수를 구하는 <b>곱셈식</b>으로 바른 것을 고르세요.',
          visual: { type: 'mul-array', groups: groups, perGroup: per, kind: 'apple' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            groups + ' × ' + per,
            per + ' + ' + groups,
            per + ' × ' + (groups + 1)
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '(한 접시에 담긴 수) × (접시의 수) 순서로 써요!',
            per + '개씩 ' + groups + '접시이므로 ' + ans + '이에요!'
          ],
          explanation: per + '개씩 ' + groups + '묶음이므로 곱셈식은 ' + ans + '입니다.',
          parentTip: '상황에 맞는 곱셈식을 바른 순서로 세우는 연습입니다.'
        };
      }
    },

    /* ======================== LV.2 유형문제 (12종) ======================== */
    {
      id: 'u21_6_lv2_skip_line_bundle',
      lessonIds: ['2-1-u6-l1'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const step = rng.pick([3, 4, 5, 6]);
        const jumps = rng.int(4, 5);
        const ans = step * jumps;
        const ticks = [];
        const jArr = [];
        for (let i = 0; i <= jumps; i++) {
          ticks.push(i === jumps ? { label: '', blank: true, placeholder: '?' } : { label: String(i * step) });
          if (i < jumps) jArr.push({ fromIdx: i, toIdx: i + 1, label: '+' + step });
        }
        return {
          fp: 'u21_6_skl_' + step + '_' + jumps,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l1',
          sourceTag: '익힘 핵심유형',
          prompt: '0부터 <b>' + step + '씩 ' + jumps + '번</b> 뛰어 세었습니다. <b>?</b>에 알맞은 수는 얼마인가요?',
          visual: { type: 'number-line', ticks: ticks, jumps: jArr },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['수직선에서 ' + step + '씩 커지고 있어요.', (step * (jumps - 1)) + '에서 ' + step + '을 한 번 더 더해요!', (step * (jumps - 1)) + ' + ' + step + ' = ' + ans + '이에요!'],
          explanation: step + '씩 ' + jumps + '번 뛰어 세면 ' + repAdd(step, jumps) + ' = ' + ans + '입니다.',
          parentTip: '수직선에서 같은 간격으로 뛰어 세며 묶어 세기의 규칙을 자연스럽게 익혀 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv2_bundle_dialogue_correct',
      lessonIds: ['2-1-u6-l2'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const cases = [
          { total: 12, ok: [3, 4], w1: [3, 5], w2: [4, 2] },
          { total: 16, ok: [4, 4], w1: [4, 3], w2: [2, 7] },
          { total: 18, ok: [3, 6], w1: [3, 5], w2: [6, 2] },
          { total: 20, ok: [4, 5], w1: [5, 3], w2: [4, 4] }
        ];
        const c = rng.pick(cases);
        const fnames = rng.shuffle(NAMES).slice(0, 3);
        const items = rng.shuffle([
          { name: fnames[0], pair: c.ok, isOk: true },
          { name: fnames[1], pair: c.w1, isOk: false },
          { name: fnames[2], pair: c.w2, isOk: false }
        ]);
        const ans = fnames[0];
        const obj = rng.pick(['사과', '바둑돌', '구슬']);
        return {
          fp: 'u21_6_bdc_' + c.total + '_' + c.ok[0] + '_' + c.ok[1],
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l2',
          sourceTag: '익힘 핵심유형',
          prompt: obj + ' <b>' + c.total + '개</b>를 묶어 센 세 친구의 설명 중 <b>바르게 말한 사람</b>은 누구인가요?',
          visual: {
            type: 'clue-box',
            title: '세 친구의 묶어 세기 설명',
            clues: items.map(function (it) {
              return '<b>' + it.name + '</b>: “' + it.pair[0] + '개씩 ' + it.pair[1] + '묶음이야.”';
            })
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [fnames[1], fnames[2], '모두 틀렸다']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '각 친구가 말한 대로 뛰어 세어 ' + c.total + '개가 되는지 확인해 보세요.',
            c.ok[0] + '개씩 ' + c.ok[1] + '묶음이면 ' + repAdd(c.ok[0], c.ok[1]) + ' = ' + c.total + '개예요!'
          ],
          explanation: c.ok[0] + '개씩 ' + c.ok[1] + '묶음은 ' + c.total + '개이므로 바르게 말한 사람은 ' + ans + '입니다.',
          parentTip: '같은 개수를 묶음으로 말할 때 덧셈으로 직접 검산하는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv2_times_match_add',
      lessonIds: ['2-1-u6-l3'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(3, 7);
        const b = rng.int(2, 5);
        if (a === b) return null;
        const ans = a + '의 ' + b + '배';
        return {
          fp: 'u21_6_tma_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l3',
          sourceTag: '익힘 핵심유형',
          prompt: '다음 덧셈식이 나타내는 말로 알맞은 것을 고르세요.<br><span class="prompt-hi">' + repAdd(a, b) + '</span>',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            b + '의 ' + a + '배',
            a + '의 ' + (b + 1) + '배',
            (a + 1) + '의 ' + b + '배',
            a + '의 ' + Math.max(1, b - 1) + '배'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['어떤 숫자가 반복해서 더해지고 있나요? (' + a + ')', a + '이 모두 몇 번 쓰여 있는지 세어 보세요. (' + b + '번)', a + '이 ' + b + '번이므로 ‘' + ans + '’예요!'],
          explanation: a + '이 ' + b + '번 더해졌으므로 ' + ans + '입니다.',
          parentTip: '‘4+4+4 = 4의 3배’와 ‘3+3+3+3 = 3의 4배’의 차이를 확실히 구분하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv2_mul_to_add',
      lessonIds: ['2-1-u6-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(2, 7);
        const b = rng.int(3, 5);
        if (a === b) return null;
        const ans = repAdd(a, b);
        return {
          fp: 'u21_6_m2a_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          sourceTag: '익힘 핵심유형',
          prompt: '곱셈식 <b>' + a + ' × ' + b + '</b>을 덧셈식으로 바르게 나타낸 것을 고르세요.',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            repAdd(b, a),
            a + ' + ' + b,
            repAdd(a, b - 1),
            repAdd(a, b + 1)
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [a + ' × ' + b + '은 ' + a + '의 ' + b + '배를 뜻해요.', a + '을 ' + b + '번 더한 덧셈식을 찾아요!', '정답은 ' + ans + '이에요!'],
          explanation: a + ' × ' + b + '은 ' + a + '을 ' + b + '번 더한 ' + ans + '입니다.',
          parentTip: '곱셈식 → 덧셈식 변환도 반대로 연습해야 개념이 양방향으로 완성됩니다.'
        };
      }
    },
    {
      id: 'u21_6_lv2_two_mul_same_arr',
      lessonIds: ['2-1-u6-l6'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const a = rng.int(2, 6);
        const b = rng.int(2, 6);
        if (a === b) return null;
        return {
          fp: 'u21_6_swap_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l6',
          sourceTag: '익힘 핵심유형',
          prompt: '같은 배열을 가로와 세로 두 가지 방법으로 묶어 곱셈식으로 나타냈습니다. <b>□</b> 안에 알맞은 수는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' × ' + b + ' = ' + b + ' ×</b> <span class="inline-blank sm"></span>' },
          inputType: 'keypad',
          answer: String(a),
          answerDisplay: String(a),
          hints: [a + '개씩 ' + b + '줄과 ' + b + '개씩 ' + a + '줄은 전체 개수가 똑같아요!', '두 수의 순서를 바꾸어 곱해도 결과는 ' + (a * b) + '으로 같아요.', '따라서 □ = ' + a + '이에요!'],
          explanation: a + ' × ' + b + ' = ' + (a * b) + '이고 ' + b + ' × ' + a + ' = ' + (a * b) + '이므로 □ = ' + a + '입니다.',
          parentTip: '바둑돌 배열을 가로로 보느냐 세로로 보느냐에 따라 두 가지 곱셈식이 나옴을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv2_word_1step_mul',
      lessonIds: ['2-1-u6-l6', '2-1-u6-l7'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const scenes = [
          { q: '한 상자에 귤이 <b>{a}개씩</b> 들어 있습니다. <b>{b}상자</b>에 들어 있는 귤은 모두 몇 개인가요?', unit: '개' },
          { q: '자전거 한 대에는 바퀴가 <b>{a}개</b> 있습니다. 자전거 <b>{b}대</b>의 바퀴는 모두 몇 개인가요?', unit: '개' },
          { q: '한 줄에 학생이 <b>{a}명씩</b> <b>{b}줄</b>로 서 있습니다. 학생은 모두 몇 명인가요?', unit: '명' },
          { q: '꽃병 하나에 꽃이 <b>{a}송이씩</b> 꽂혀 있습니다. 꽃병 <b>{b}개</b>에 꽂힌 꽃은 모두 몇 송이인가요?', unit: '송이' }
        ];
        const sc = rng.pick(scenes);
        const a = sc.q.indexOf('자전거') !== -1 ? 2 : rng.int(3, 6);
        const b = rng.int(3, 6);
        const total = a * b;
        const txt = sc.q.replace('{a}', a).replace('{b}', b);
        return {
          fp: 'u21_6_w1_' + sc.unit + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l6',
          sourceTag: '익힘 핵심유형',
          prompt: txt,
          inputType: 'keypad',
          answerUnit: sc.unit,
          answer: String(total),
          answerDisplay: total + sc.unit,
          hints: [a + '씩 ' + b + '묶음이므로 곱셈식 ' + a + ' × ' + b + '을 세워요.', repAdd(a, b) + '을 계산해 보세요.', a + ' × ' + b + ' = ' + total + sc.unit + '예요!'],
          explanation: a + ' × ' + b + ' = ' + repAdd(a, b) + ' = ' + total + sc.unit + '입니다.',
          parentTip: '‘~씩 ~묶음’ 문장을 보면 먼저 곱셈식을 종이에 써 본 뒤 답을 구하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv2_times_box_find',
      lessonIds: ['2-1-u6-l3', '2-1-u6-l4'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(2, 5);
        const b = rng.int(2, 6);
        const total = a * b;
        return {
          fp: 'u21_6_tbf_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l3',
          sourceTag: '익힘 핵심유형',
          prompt: '□ 안에 알맞은 수를 써넣으세요.<br><span class="prompt-hi">' + a + '의 □배는 ' + total + '입니다.</span>',
          inputType: 'keypad',
          answer: String(b),
          answerDisplay: b + '배',
          hints: [a + '씩 몇 번 더하면 ' + total + '이 되는지 세어 보세요!', repAdd(a, b) + ' = ' + total, a + '을 ' + b + '번 더했으므로 ' + b + '배예요!'],
          explanation: a + '을 ' + b + '번 더하면 ' + total + '이므로 ' + a + '의 ' + b + '배가 ' + total + '입니다.',
          parentTip: '몇 번 묶어 세었는지 손가락으로 접으며 세면 쉽게 답을 찾을 수 있습니다.'
        };
      }
    },
    {
      id: 'u21_6_lv2_tape_ribbon_times',
      lessonIds: ['2-1-u6-l4', '2-1-u6-l7'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const base = rng.int(3, 7);
        const mult = rng.int(3, 5);
        const ans = base * mult;
        return {
          fp: 'u21_6_rib_' + base + '_' + mult,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l4',
          sourceTag: '익힘 핵심유형',
          prompt: '파란 끈의 길이는 <b>' + base + ' cm</b>이고, 빨간 끈의 길이는 파란 끈의 <b>' + mult + '배</b>입니다. 빨간 끈의 길이는 몇 cm인가요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: '파란 끈', value: base, text: base + ' cm' },
              { label: '빨간 끈', value: ans, text: '? cm (' + mult + '배)', blank: true }
            ]
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(ans),
          answerDisplay: ans + ' cm',
          hints: [
            base + ' cm의 ' + mult + '배 = ' + repAdd(base, mult) + '이에요!',
            '모두 더하면 ' + ans + ' cm예요!'
          ],
          explanation: base + ' cm의 ' + mult + '배는 ' + repAdd(base, mult) + ' = ' + ans + ' cm입니다.',
          parentTip: '4단원 길이 재기와 6단원 ‘몇 배’ 개념을 연결한 교과서 대표 문항입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv2_blocks_times_ratio',
      lessonIds: ['2-1-u6-l4', '2-1-u6-l7'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const base = rng.int(2, 5);
        const targetMult = rng.pick([2, 3, 4]);
        const targetVal = base * targetMult;
        const pool = [
          base + targetMult,
          base * (targetMult === 2 ? 3 : targetMult - 1),
          base * (targetMult === 4 ? 3 : targetMult + 1),
          targetVal + 1,
          targetVal - 1
        ].filter(function (v, idx, arr) {
          return v > base && v !== targetVal && arr.indexOf(v) === idx;
        });
        const wrongs = rng.shuffle(pool).slice(0, 2);
        const fnames = rng.shuffle(NAMES).slice(0, 4);
        const baseName = fnames[0];
        const targetName = fnames[1];
        const friends = rng.shuffle([
          { name: targetName, val: targetVal },
          { name: fnames[2], val: wrongs[0] },
          { name: fnames[3], val: wrongs[1] }
        ]);
        const rows = [[baseName, base + '개']].concat(friends.map(function (f) { return [f.name, f.val + '개']; }));
        return {
          fp: 'u21_6_btr_' + base + '_' + targetMult + '_' + wrongs[0] + '_' + wrongs[1],
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l4',
          sourceTag: '익힘 핵심유형',
          prompt: '연결 모형 수를 나타낸 표입니다. <b>' + baseName + '</b>가 만든 모형 수의 <b>' + targetMult + '배</b>만큼 만든 친구는 누구인가요?',
          visual: {
            type: 'info-table',
            headers: ['이름', '연결 모형 수'],
            rows: rows
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, targetName, [fnames[2], fnames[3], '모두 아니다']),
          answer: targetName,
          answerDisplay: targetName,
          hints: [
            baseName + '가 만든 ' + base + '개의 ' + targetMult + '배를 먼저 구해 보세요.',
            repAdd(base, targetMult) + ' = ' + targetVal + '개를 만든 친구를 표에서 찾아요!'
          ],
          explanation: base + '개의 ' + targetMult + '배는 ' + repAdd(base, targetMult) + ' = ' + targetVal + '개이므로 ' + targetName + '입니다.',
          parentTip: '기준이 되는 친구의 수에 몇 배를 더해 표에서 알맞은 친구를 찾는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv2_weekly_plan_mul',
      lessonIds: ['2-1-u6-l6', '2-1-u6-l7'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const days = rng.pick([4, 5]);
        const perDay = rng.int(2, 6);
        if (perDay === days) return null;
        const total = perDay * days;
        const theme = rng.pick([
          { act: '동화책 읽기', unit: '쪽' },
          { act: '줄넘기', unit: '번' },
          { act: '문제 풀기', unit: '문제' }
        ]);
        const dayHeads = ['요일', '월', '화', '수', '목'].concat(days === 5 ? ['금'] : []);
        const rowVals = [theme.act].concat(Array(days).fill(perDay + theme.unit));
        const ans = perDay + ' × ' + days + ' = ' + total;
        const wrongs = [
          perDay + ' + ' + days + ' = ' + (perDay + days),
          perDay + ' × ' + (days + 1) + ' = ' + (perDay * (days + 1)),
          (perDay + 1) + ' × ' + days + ' = ' + ((perDay + 1) * days)
        ];
        return {
          fp: 'u21_6_wpm_' + days + '_' + perDay + '_' + theme.act,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l6',
          sourceTag: '익힘 핵심유형',
          prompt: '매일 같은 양만큼 실천한 주간 계획표입니다. <b>' + days + '일 동안</b> 실천한 양을 구하는 알맞은 <b>곱셈식</b>을 고르세요.',
          visual: {
            type: 'info-table',
            headers: dayHeads,
            rows: [rowVals]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, wrongs),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '하루에 ' + perDay + theme.unit + '씩 ' + days + '일 동안 실천했어요.',
            perDay + '씩 ' + days + '번이므로 ' + ans + '이에요!'
          ],
          explanation: '하루 ' + perDay + theme.unit + '씩 ' + days + '일 동안이므로 ' + ans + '입니다.',
          parentTip: '생활 속 주간 계획표에서도 같은 수가 반복되는 상황을 곱셈식으로 표현해 보세요.'
        };
      }
    },
    {
      id: 'u21_6_lv2_two_ways_pick',
      lessonIds: ['2-1-u6-l6'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const pairs = [[2, 6], [3, 4], [3, 5], [4, 5], [3, 6]];
        const p = rng.pick(pairs);
        const r = p[0];
        const c = p[1];
        const tot = r * c;
        const ans = r + ' × ' + c + ' = ' + tot + ', ' + c + ' × ' + r + ' = ' + tot;
        return {
          fp: 'u21_6_2ways_' + r + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l6',
          sourceTag: '익힘 핵심유형',
          prompt: '사과 <b>' + tot + '개</b>가 가로 ' + c + '개, 세로 ' + r + '줄로 반듯하게 놓여 있습니다. 사과 전체 개수를 나타내는 <b>두 가지 곱셈식</b>을 바르게 짝지은 것을 고르세요.',
          visual: { type: 'mul-array', groups: r, perGroup: c, kind: 'apple' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            r + ' × ' + c + ' = ' + tot + ', ' + r + ' + ' + c + ' = ' + (r + c),
            r + ' × ' + (c + 1) + ' = ' + (r * (c + 1)) + ', ' + (c + 1) + ' × ' + r + ' = ' + (r * (c + 1)),
            (r + 1) + ' × ' + c + ' = ' + ((r + 1) * c) + ', ' + c + ' × ' + (r + 1) + ' = ' + ((r + 1) * c)
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            c + '개씩 ' + r + '줄로 묶으면 ' + c + ' × ' + r + ' = ' + tot + '이에요.',
            '세로로 ' + r + '개씩 ' + c + '줄로 묶으면 ' + r + ' × ' + c + ' = ' + tot + '이에요!'
          ],
          explanation: '가로 묶음(' + c + ' × ' + r + ' = ' + tot + ')과 세로 묶음(' + r + ' × ' + c + ' = ' + tot + ') 두 가지 곱셈식으로 나타낼 수 있습니다.',
          parentTip: '같은 그림에서 가로·세로 묶기 두 가지 곱셈식을 모두 찾아내는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv2_equal_value_expr',
      lessonIds: ['2-1-u6-l5', '2-1-u6-l6'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const cases = [
          { base: '2 × 6', ans: '3 × 4', wrongs: ['3 × 5', '4 × 4', '2 × 5'] },
          { base: '3 × 6', ans: '2 × 9', wrongs: ['3 × 5', '4 × 5', '6 × 2'] },
          { base: '4 × 3', ans: '6 × 2', wrongs: ['4 × 4', '3 × 5', '5 × 2'] }
        ];
        const it = rng.pick(cases);
        return {
          fp: 'u21_6_eqv_' + it.base.replace(/\s/g, ''),
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          sourceTag: '익힘 핵심유형',
          prompt: '곱셈식 <b>' + it.base + '</b>과 계산 결과가 <b>같은 것</b>을 고르세요.',
          inputType: 'choice',
          choices: uniqueChoices(rng, it.ans, it.wrongs),
          answer: it.ans,
          answerDisplay: it.ans,
          hints: [
            it.base + '의 값을 먼저 덧셈으로 구해 보세요.',
            '보기 중에서 같은 값이 나오는 곱셈식을 찾아요!'
          ],
          explanation: it.base + '과 ' + it.ans + '은 계산 결과가 서로 같습니다.',
          parentTip: '식이 달라도 묶어 세면 전체 개수가 같아지는 곱셈식을 비교해 봅니다.'
        };
      }
    },

    /* ======================== LV.3 응용문제 (9종) ======================== */
    {
      id: 'u21_6_lv3_bundle_plus_extra',
      lessonIds: ['2-1-u6-l6', '2-1-u6-l7'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const per = rng.int(3, 5);
        const groups = rng.int(3, 5);
        const extra = rng.int(2, 4);
        const total = per * groups + extra;
        return {
          fp: 'u21_6_bpe_' + per + '_' + groups + '_' + extra,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l6',
          sourceTag: '응용 · 묶음 + 낱개',
          prompt: '접시에 사과가 <b>' + per + '개씩 ' + groups + '묶음</b> 있고, 낱개가 <b>' + extra + '개</b> 더 있습니다. 사과는 모두 몇 개인가요?',
          visual: { type: 'mul-array', groups: groups, perGroup: per, extra: extra, kind: 'apple' },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(total),
          answerDisplay: total + '개',
          hints: ['먼저 묶음에 들어 있는 사과를 구해요: ' + per + ' × ' + groups + ' = ' + (per * groups) + '개!', '여기에 낱개 ' + extra + '개를 더해요.', (per * groups) + ' + ' + extra + ' = ' + total + '개예요!'],
          explanation: '묶음 ' + per + ' × ' + groups + ' = ' + (per * groups) + '개에 낱개 ' + extra + '개를 더하면 ' + total + '개입니다.',
          parentTip: '묶음 수 먼저 구하기 → 낱개 더하기 순서로 2단계 문장제를 연습합니다.'
        };
      }
    },
    {
      id: 'u21_6_lv3_compare_two_muls',
      lessonIds: ['2-1-u6-l5', '2-1-u6-l6'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const a1 = rng.int(2, 6), b1 = rng.int(2, 6);
        const a2 = rng.int(2, 6), b2 = rng.int(2, 6);
        if (a1 === a2 && b1 === b2) return null;
        const v1 = a1 * b1, v2 = a2 * b2;
        const ans = v1 > v2 ? '>' : (v1 < v2 ? '<' : '=');
        return {
          fp: 'u21_6_cmp_' + a1 + 'x' + b1 + '_' + a2 + 'x' + b2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          sourceTag: '응용 · 곱셈 크기 비교',
          prompt: '두 곱셈식의 크기를 비교하여 ○ 안에 <b>&gt;, =, &lt;</b>를 알맞게 써넣으세요.',
          visual: { type: 'compare-box', left: a1 + ' × ' + b1, right: a2 + ' × ' + b2 },
          inputType: 'compare',
          answer: ans,
          answerDisplay: ans,
          hints: ['왼쪽: ' + a1 + ' × ' + b1 + ' = ' + repAdd(a1, b1) + ' = ' + v1, '오른쪽: ' + a2 + ' × ' + b2 + ' = ' + repAdd(a2, b2) + ' = ' + v2, v1 + ' ' + ans + ' ' + v2 + '이므로 ' + ans + '예요!'],
          explanation: a1 + ' × ' + b1 + ' = ' + v1 + ', ' + a2 + ' × ' + b2 + ' = ' + v2 + '이므로 ' + ans + '입니다.',
          parentTip: '3 × 4와 2 × 6처럼 식이 달라도 값이 같을(=) 수 있음을 경험하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv3_same_product_other',
      lessonIds: ['2-1-u6-l6', '2-1-u6-l7'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const pairs = [
          { n: 12, a1: 2, b1: 6, a2: 3, b2: 4 },
          { n: 12, a1: 4, b1: 3, a2: 6, b2: 2 },
          { n: 18, a1: 2, b1: 9, a2: 3, b2: 6 },
          { n: 20, a1: 4, b1: 5, a2: 5, b2: 4 },
          { n: 24, a1: 3, b1: 8, a2: 4, b2: 6 },
          { n: 16, a1: 2, b1: 8, a2: 4, b2: 4 }
        ];
        const p = rng.pick(pairs);
        return {
          fp: 'u21_6_sp_' + p.n + '_' + p.a1 + '_' + p.a2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l6',
          sourceTag: '응용 · 여러 묶음 방법',
          prompt: '바둑돌 <b>' + p.n + '개</b>를 ' + p.a1 + '개씩 묶으면 ' + p.b1 + '묶음입니다. 이번에는 <b>' + p.a2 + '개씩</b> 묶으면 몇 묶음이 되나요?',
          visual: { type: 'formula-card', html: '<b>' + p.a2 + ' ×</b> <span class="inline-blank sm"></span> <b>= ' + p.n + '</b>' },
          inputType: 'keypad',
          answerUnit: '묶음',
          answer: String(p.b2),
          answerDisplay: p.b2 + '묶음',
          hints: [p.a2 + '씩 뛰어 세어 ' + p.n + '이 될 때까지 몇 번 세는지 알아보세요!', repAdd(p.a2, p.b2) + ' = ' + p.n, p.a2 + '개씩 묶으면 ' + p.b2 + '묶음이에요!'],
          explanation: p.a2 + '을 ' + p.b2 + '번 더하면 ' + p.n + '이므로 ' + p.a2 + '개씩 ' + p.b2 + '묶음입니다.',
          parentTip: '같은 수(예: 12)도 2씩 6묶음, 3씩 4묶음, 4씩 3묶음 등 다양하게 묶일 수 있음을 탐구합니다.'
        };
      }
    },
    {
      id: 'u21_6_lv3_times_word_diff',
      lessonIds: ['2-1-u6-l4', '2-1-u6-l7'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const n1 = rng.pick(NAMES);
        let n2 = rng.pick(NAMES);
        while (n2 === n1) n2 = rng.pick(NAMES);
        const base = rng.int(3, 6);
        const mult = rng.int(3, 5);
        const has2 = base * mult;
        const total = base + has2;
        return {
          fp: 'u21_6_twd_' + base + '_' + mult,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l4',
          sourceTag: '응용 · 몇 배 문장제',
          prompt: ko.w(n1, '은/는') + ' 연필을 <b>' + base + '자루</b> 가지고 있고, ' + ko.w(n2, '은/는') + ' ' + n1 + '의 <b>' + mult + '배</b>만큼 가지고 있습니다. 두 사람이 가진 연필은 <b>모두 몇 자루</b>인가요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: n1, value: base, text: base + '자루' },
              { label: n2, value: has2, text: mult + '배 (? 자루)', blank: true }
            ]
          },
          inputType: 'keypad',
          answerUnit: '자루',
          answer: String(total),
          answerDisplay: total + '자루',
          hints: ['먼저 ' + n2 + '의 연필 수: ' + base + '의 ' + mult + '배 = ' + repAdd(base, mult) + ' = ' + has2 + '자루!', '‘두 사람이 가진 연필 모두’이므로 ' + n1 + '의 연필도 꼭 더해요!', base + ' + ' + has2 + ' = ' + total + '자루예요!'],
          explanation: ko.w(n2, '은/는') + ' ' + base + '의 ' + mult + '배인 ' + repAdd(base, mult) + ' = ' + has2 + '자루이므로 두 사람 합계는 ' + base + ' + ' + has2 + ' = ' + total + '자루입니다.',
          parentTip: n2 + '의 연필(' + has2 + '자루)만 답하지 않고 ' + n1 + '의 연필(' + base + '자루)까지 더하는지 확인해 주세요!'
        };
      }
    },
    {
      id: 'u21_6_lv3_mul_sub_eat',
      lessonIds: ['2-1-u6-l6', '2-1-u6-l7'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const per = rng.int(4, 6);
        const boxes = rng.int(3, 5);
        const ate = rng.int(3, 8);
        const left = per * boxes - ate;
        return {
          fp: 'u21_6_eat_' + per + '_' + boxes + '_' + ate,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l6',
          sourceTag: '응용 · 곱셈과 뺄셈',
          prompt: '사탕이 한 봉지에 <b>' + per + '개씩 ' + boxes + '봉지</b> 있습니다. 그중에서 <b>' + ate + '개</b>를 먹었다면 남은 사탕은 몇 개인가요?',
          visual: { type: 'mul-array', groups: boxes, perGroup: per, kind: 'candy' },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(left),
          answerDisplay: left + '개',
          hints: ['먼저 전체 사탕 개수를 구해요: ' + per + ' × ' + boxes + ' = ' + (per * boxes) + '개!', '전체에서 먹은 ' + ate + '개를 빼요.', (per * boxes) + ' − ' + ate + ' = ' + left + '개예요!'],
          explanation: '전체 ' + per + ' × ' + boxes + ' = ' + (per * boxes) + '개에서 ' + ate + '개를 빼면 ' + left + '개입니다.',
          parentTip: '곱셈으로 전체를 구한 뒤 뺄셈으로 남은 개수를 찾는 2단계 문제입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv3_add_mix_simplify',
      lessonIds: ['2-1-u6-l5', '2-1-u6-l6'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const a = rng.int(3, 6);
        const b = rng.int(2, 4);
        const ans = b + 1;
        return {
          fp: 'u21_6_simp_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          sourceTag: '응용 · 곱셈식 묶기',
          prompt: '다음 식을 하나의 곱셈식으로 나타냈을 때 <b>□</b> 안에 알맞은 수는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' × ' + b + ' + ' + a + ' = ' + a + ' ×</b> <span class="inline-blank sm"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [a + ' × ' + b + '은 ' + a + '이 ' + b + '묶음이라는 뜻이에요.', '거기에 ' + a + '을 1묶음 더하면 ' + a + '이 모두 몇 묶음이 될까요?', b + ' + 1 = ' + ans + '묶음이므로 □ = ' + ans + '이에요!'],
          explanation: a + '이 ' + b + '묶음에 1묶음이 더해졌으므로 ' + a + ' × ' + ans + '입니다.',
          parentTip: '‘한 묶음 더 커지면 곱하는 수가 1 커진다’는 원리가 2-2 곱셈구구의 핵심이 됩니다!'
        };
      }
    },
    {
      id: 'u21_6_lv3_two_add_groups_to_mul',
      lessonIds: ['2-1-u6-l5', '2-1-u6-l7'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const a = rng.int(3, 6);
        const g1 = rng.int(2, 3);
        const g2 = rng.int(2, 3);
        const totG = g1 + g2;
        const ans = a + ' × ' + totG;
        return {
          fp: 'u21_6_2ag_' + a + '_' + g1 + '_' + g2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          sourceTag: '응용 · 두 곱셈식 합치기',
          prompt: '<b>' + a + ' × ' + g1 + '</b>과 <b>' + a + ' × ' + g2 + '</b>을 더한 값을 하나의 곱셈식으로 바르게 나타낸 것을 고르세요.',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            (a + 2) + ' × ' + totG,
            a + ' × ' + (g1 * g2),
            (a + 1) + ' × ' + totG,
            a + ' × ' + (totG + 1)
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            a + '이 ' + g1 + '묶음과 ' + a + '이 ' + g2 + '묶음을 합치면 ' + a + '이 모두 ' + (g1 + ' + ' + g2) + ' = ' + totG + '묶음이에요!',
            '따라서 ' + ans + '이에요!'
          ],
          explanation: a + '의 ' + g1 + '배와 ' + g2 + '배를 합치면 ' + a + '의 ' + totG + '배이므로 ' + ans + '입니다.',
          parentTip: '묶음 개수를 더해서 하나의 곱셈식으로 묶는 원리를 익히는 문제입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv3_times_diff_how_many',
      lessonIds: ['2-1-u6-l4', '2-1-u6-l7'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const base = rng.int(3, 6);
        const mult = rng.int(3, 5);
        const big = base * mult;
        const diff = big - base;
        return {
          fp: 'u21_6_tdhm_' + base + '_' + mult,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l4',
          sourceTag: '응용 · 몇 배와의 차이',
          prompt: '책상 위에 공책이 <b>' + base + '권</b>, 색연필은 공책의 <b>' + mult + '배</b>만큼 있습니다. 색연필은 공책보다 몇 개 더 많을까요?',
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(diff),
          answerDisplay: diff + '개',
          hints: [
            '색연필은 ' + base + '의 ' + mult + '배이므로 ' + repAdd(base, mult) + ' = ' + big + '개예요.',
            '색연필(' + big + '개) − 공책(' + base + '권) = ' + diff + '개 더 많아요!'
          ],
          explanation: '색연필 ' + big + '개에서 공책 ' + base + '권을 빼면 ' + diff + '개 더 많습니다.',
          parentTip: '‘몇 배’로 값을 구한 뒤 기준 수와의 차이를 묻는 2단계 비교 문항입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv3_money_coins_mul',
      lessonIds: ['2-1-u6-l6', '2-1-u6-l7'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const coin = rng.pick([10, 100]);
        const cnt = rng.int(4, 7);
        const ans = coin * cnt;
        return {
          fp: 'u21_6_coin_' + coin + '_' + cnt,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l6',
          sourceTag: '응용 · 동전 금액 묶어 세기',
          prompt: '<b>' + coin + '원짜리 동전</b>이 <b>' + cnt + '개</b> 있습니다. 동전은 모두 얼마인가요?',
          visual: { type: 'coin-bill-set', b1000: 0, c100: coin === 100 ? cnt : 0, c10: coin === 10 ? cnt : 0 },
          inputType: 'keypad',
          answerUnit: '원',
          answer: String(ans),
          answerDisplay: ans + '원',
          hints: [
            coin + '원씩 ' + cnt + '번 뛰어 세어 보세요!',
            repAdd(coin, cnt) + ' = ' + ans + '원이에요!'
          ],
          explanation: coin + '원씩 ' + cnt + '번 뛰어 세면 ' + repAdd(coin, cnt) + ' = ' + ans + '원입니다.',
          parentTip: '동전 묶어 세기를 곱셈 원리와 연결해 실생활 수 감각을 키웁니다.'
        };
      }
    },

    /* ======================== LV.4 ★심화문제 (8종) ======================== */
    {
      id: 'u21_6_lv4_two_bundles_compare',
      lessonIds: ['2-1-u6-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const a1 = rng.int(4, 6), b1 = rng.int(4, 5);
        const a2 = rng.int(3, 5), b2 = rng.int(3, 5);
        const v1 = a1 * b1, v2 = a2 * b2;
        if (v1 <= v2) return null;
        const diff = v1 - v2;
        return {
          fp: 'u21_6_2bc_' + a1 + 'x' + b1 + '_' + a2 + 'x' + b2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l7',
          sourceTag: '★심화 · 두 묶음 비교',
          prompt: '지아는 사탕을 <b>' + a1 + '개씩 ' + b1 + '봉지</b> 가지고 있고, 민준이는 <b>' + a2 + '개씩 ' + b2 + '봉지</b> 가지고 있습니다. 지아의 사탕은 민준이의 사탕보다 몇 개 더 많은가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '지아 (' + a1 + '개씩 ' + b1 + '봉지)', visual: { type: 'mul-array', groups: b1, perGroup: a1, kind: 'candy' } },
              { label: '민준 (' + a2 + '개씩 ' + b2 + '봉지)', visual: { type: 'mul-array', groups: b2, perGroup: a2, kind: 'candy' } }
            ]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(diff),
          answerDisplay: diff + '개',
          hints: ['지아의 사탕 = ' + a1 + ' × ' + b1 + ' = ' + v1 + '개', '민준이의 사탕 = ' + a2 + ' × ' + b2 + ' = ' + v2 + '개', v1 + ' − ' + v2 + ' = ' + diff + '개 더 많아요!'],
          explanation: '지아 ' + v1 + '개 − 민준 ' + v2 + '개 = ' + diff + '개 더 많습니다.',
          parentTip: '두 사람의 개수를 각각 곱셈식으로 구한 뒤 차를 구하는 종합 문제입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv4_double_times_chain',
      lessonIds: ['2-1-u6-l4', '2-1-u6-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const base = rng.int(2, 4);
        const m1 = rng.pick([2, 3]);
        const m2 = rng.pick([2, 3]);
        const mid = base * m1;
        const ans = mid * m2;
        return {
          fp: 'u21_6_dtc_' + base + '_' + m1 + '_' + m2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l4',
          sourceTag: '★심화 · 몇 배의 몇 배',
          prompt: '<b>' + base + '의 ' + m1 + '배</b>인 수의 다시 <b>' + m2 + '배</b>는 얼마인가요?',
          visual: {
            type: 'clue-box',
            title: '두 번 뛰어 생각하기',
            clues: [
              '1단계: <b>' + base + '의 ' + m1 + '배</b>를 먼저 구합니다.',
              '2단계: 1단계에서 구한 수의 <b>' + m2 + '배</b>를 구합니다.'
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['1단계: ' + base + '의 ' + m1 + '배 = ' + repAdd(base, m1) + ' = ' + mid + '이에요.', '2단계: ' + mid + '의 ' + m2 + '배 = ' + repAdd(mid, m2) + '예요.', '정답은 ' + ans + '이에요!'],
          explanation: base + '의 ' + m1 + '배는 ' + mid + '이고, ' + mid + '의 ' + m2 + '배는 ' + repAdd(mid, m2) + ' = ' + ans + '입니다.',
          parentTip: '‘2배의 3배 = 6배’처럼 두 단계로 차례로 구해 보는 사고력 문제입니다!'
        };
      }
    },
    {
      id: 'u21_6_lv4_add_minus_mul_combo',
      lessonIds: ['2-1-u6-l5', '2-1-u6-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const a = rng.int(3, 6);
        const b = rng.int(4, 6);
        const subGroups = rng.pick([1, 2]);
        const ans = a * (b - subGroups);
        return {
          fp: 'u21_6_subg_' + a + '_' + b + '_' + subGroups,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          sourceTag: '★심화 · 묶음 덜어내기',
          prompt: '<b>' + a + ' × ' + b + '</b>보다 <b>' + (a * subGroups) + ' 작은 수</b>를 하나의 곱셈식으로 나타내면 <b>' + a + ' × □</b>입니다. □ 안에 알맞은 수는 얼마인가요?',
          inputType: 'keypad',
          answer: String(b - subGroups),
          answerDisplay: String(b - subGroups) + ' (' + a + ' × ' + (b - subGroups) + ' = ' + ans + ')',
          hints: [a + ' × ' + b + '은 ' + a + '이 ' + b + '묶음이에요.', (a * subGroups) + '은 ' + a + '이 ' + subGroups + '묶음과 같아요!', b + '묶음에서 ' + subGroups + '묶음을 빼면 ' + (b - subGroups) + '묶음이에요!'],
          explanation: a + ' × ' + b + '에서 ' + a + '을 ' + subGroups + '묶음 덜어내면 ' + a + ' × ' + (b - subGroups) + '이므로 □ = ' + (b - subGroups) + '입니다.',
          parentTip: '실제로 다 계산하지 않고 ‘묶음 개수끼리 빼기’로 푸는 원리 감각을 길러 줍니다.'
        };
      }
    },
    {
      id: 'u21_6_lv4_ways_to_make_12_24',
      lessonIds: ['2-1-u6-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const cases = [
          { n: 12, exprs: ['2 × 6', '3 × 4', '4 × 3', '6 × 2'], cnt: 4 },
          { n: 18, exprs: ['2 × 9', '3 × 6', '6 × 3', '9 × 2'], cnt: 4 },
          { n: 16, exprs: ['2 × 8', '4 × 4', '8 × 2'], cnt: 3 },
          { n: 24, exprs: ['3 × 8', '4 × 6', '6 × 4', '8 × 3'], cnt: 4 }
        ];
        const it = rng.pick(cases);
        const lastExpr = it.exprs[it.exprs.length - 1];
        const lastDigit = Number(String(lastExpr).match(/\d+$/)[0]);
        return {
          fp: 'u21_6_ways_' + it.n,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l7',
          sourceTag: '★심화 · 곱셈식 모두 찾기',
          prompt: '2부터 9까지의 두 수를 곱하여 <b>' + it.n + '</b>이 되는 곱셈식 <b>(앞 수) × (뒤 수)</b>는 모두 몇 가지 만들 수 있나요?<br>(예: 3 × 4와 4 × 3은 서로 다른 식으로 셉니다)',
          inputType: 'keypad',
          answerUnit: '가지',
          answer: String(it.cnt),
          answerDisplay: it.cnt + '가지 (' + it.exprs.join(', ') + ')',
          hints: ['앞 수가 2일 때, 3일 때, 4일 때... 차례로 찾아보세요!', it.exprs.join(', ') + '를 찾을 수 있어요!', '모두 ' + it.cnt + '가지예요!'],
          explanation: '곱이 ' + it.n + '이 되는 식은 ' + it.exprs.join(', ') + ko.j(lastDigit, '으로/로') + ' 모두 ' + it.cnt + '가지입니다.',
          parentTip: '앞 수를 작은 수부터 차례대로 대입해 빠뜨리지 않고 모두 찾는 체계적 세기 훈련입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv4_legs_mix',
      lessonIds: ['2-1-u6-l6', '2-1-u6-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const birds = rng.int(2, 5);
        const dogs = rng.int(2, 4);
        const ans = birds * 2 + dogs * 4;
        return {
          fp: 'u21_6_legs_' + birds + '_' + dogs,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l6',
          sourceTag: '★심화 · 다리 수 합계',
          prompt: '농장에 다리가 2개인 <b>병아리 ' + birds + '마리</b>와 다리가 4개인 <b>강아지 ' + dogs + '마리</b>가 있습니다. 병아리와 강아지의 <b>다리는 모두 몇 개</b>인가요?',
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: ['병아리 ' + birds + '마리의 다리: 2 × ' + birds + ' = ' + (birds * 2) + '개', '강아지 ' + dogs + '마리의 다리: 4 × ' + dogs + ' = ' + (dogs * 4) + '개', (birds * 2) + ' + ' + (dogs * 4) + ' = ' + ans + '개예요!'],
          explanation: '병아리 다리(2 × ' + birds + ' = ' + (birds * 2) + '개) + 강아지 다리(4 × ' + dogs + ' = ' + (dogs * 4) + '개) = ' + ans + '개입니다.',
          parentTip: '두 가지 묶음을 각각 곱셈식으로 구해 합치는 생활 응용 문제입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv4_guess_secret_num_mul',
      lessonIds: ['2-1-u6-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const x = rng.int(4, 7);
        const mult = rng.pick([3, 4]);
        const add = rng.int(3, 8);
        const res = x * mult + add;
        return {
          fp: 'u21_6_sec_' + x + '_' + mult + '_' + add,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l7',
          sourceTag: '★심화 · 어떤 수 역추론',
          prompt: '어떤 수의 <b>' + mult + '배</b>에 <b>' + add + '</b>을 더했더니 <b>' + res + '</b>이 되었습니다. 어떤 수는 얼마인가요?',
          inputType: 'keypad',
          answer: String(x),
          answerDisplay: String(x),
          hints: [
            '먼저 ' + add + '을 더하기 전으로 되돌려요: ' + res + ' − ' + add + ' = ' + (x * mult),
            '어떤 수의 ' + mult + '배가 ' + (x * mult) + '이 되는 수를 찾아요!',
            x + ' × ' + mult + ' = ' + (x * mult) + '이므로 어떤 수는 ' + x + '이에요!'
          ],
          explanation: res + ' − ' + add + ' = ' + (x * mult) + '이고 ' + x + ' × ' + mult + ' = ' + (x * mult) + '이므로 어떤 수는 ' + x + '입니다.',
          parentTip: '거꾸로 풀기(덧셈은 뺄셈으로, 몇 배는 묶어 세기로 되돌리기)를 적용하는 사고력 문항입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv4_tree_spacing_cm',
      lessonIds: ['2-1-u6-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const gap = rng.pick([3, 4, 5]);
        const trees = rng.int(4, 6);
        const spaces = trees - 1;
        const ans = gap * spaces;
        return {
          fp: 'u21_6_tree_' + gap + '_' + trees,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l7',
          sourceTag: '★심화 · 간격 수와 곱셈',
          prompt: '화단에 꽃나무 <b>' + trees + '그루</b>를 <b>' + gap + ' cm 간격</b>으로 한 줄로 심었습니다. 첫 번째 꽃나무부터 마지막 꽃나무까지의 거리는 몇 cm인가요?',
          visual: { type: 'interval-line', count: trees, gapLabel: gap + ' cm', fullWidth: true },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(ans),
          answerDisplay: ans + ' cm (간격 ' + spaces + '칸)',
          hints: [
            '함정 주의! 나무가 ' + trees + '그루일 때 나무 사이의 간격은 ' + trees + '칸이 아니라 ' + spaces + '칸이에요!',
            gap + ' cm씩 ' + spaces + '간격이므로 ' + gap + ' × ' + spaces + ' = ' + ans + ' cm예요!'
          ],
          explanation: '나무 ' + trees + '그루 사이의 간격은 ' + spaces + '칸이므로 ' + gap + ' × ' + spaces + ' = ' + ans + ' cm입니다.',
          parentTip: '‘나무 수 − 1 = 간격 수’ 식목산 원리를 손가락 5개(사이 4칸)로 직접 보여 주세요!'
        };
      }
    },
    {
      id: 'u21_6_lv4_square_grid_mul',
      lessonIds: ['2-1-u6-l6', '2-1-u6-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const n = rng.pick([3, 4, 5]);
        const ans = n * n;
        return {
          fp: 'u21_6_sqg_' + n,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l6',
          sourceTag: '★심화 · 정사각 배열 바둑돌',
          prompt: '바둑돌을 <b>가로 ' + n + '개, 세로 ' + n + '줄</b>로 꽉 차게 놓았습니다. 바둑돌은 모두 몇 개인가요?',
          visual: { type: 'mul-array', groups: n, perGroup: n, kind: 'ball' },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개 (' + n + ' × ' + n + ')',
          hints: [
            n + '개씩 ' + n + '줄이므로 ' + n + ' × ' + n + '을 구해요!',
            repAdd(n, n) + ' = ' + ans + '개예요!'
          ],
          explanation: n + '개씩 ' + n + '줄이므로 ' + n + ' × ' + n + ' = ' + ans + '개입니다.',
          parentTip: '가로와 세로 개수가 같은 배열을 곱셈식으로 구하는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv2_write_mul_eq',
      lessonIds: ['2-1-u6-l5', '2-1-u6-l6'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const lid = (ctx && ctx.lessonId) || '2-1-u6-l5';
        const per = rng.int(2, 6);
        const groups = rng.int(2, 6);
        if (per === groups) return null;
        const total = per * groups;
        const it = rng.pick([
          { kind: 'apple', name: '사과' },
          { kind: 'star', name: '별' },
          { kind: 'candy', name: '사탕' },
          { kind: 'ball', name: '구슬' }
        ]);
        const isArrayMode = lid === '2-1-u6-l6' && rng.int(0, 1) === 1;
        const ans = per + '×' + groups + '=' + total;
        const alt = groups + '×' + per + '=' + total;
        return {
          fp: 'u21_6_wmeq_' + (isArrayMode ? 'arr_' : 'grp_') + per + '_' + groups + '_' + it.kind,
          lessonId: lid,
          sourceTag: '교과서 원형 · 곱셈식 직접 쓰기',
          prompt: isArrayMode
            ? (ko.w(it.name, '이/가') + ' 가로 ' + per + '개씩 ' + groups + '줄로 놓여 있습니다. 전체 개수를 구하는 <b>곱셈식</b>을 직접 써 보세요. (예: 2×3=6)')
            : (ko.w(it.name, '이/가') + ' <b>' + per + '개씩 ' + groups + '묶음</b> 있습니다. 전체 개수를 구하는 <b>곱셈식</b>을 직접 써 보세요. (예: 2×3=6)'),
          visual: { type: 'mul-array', groups: groups, perGroup: per, kind: it.kind },
          inputType: 'equation',
          ops: ['×', '='],
          maxLen: 12,
          answer: ans,
          acceptAnswers: isArrayMode ? [ans, alt] : [ans],
          answerDisplay: isArrayMode ? (ans + ' (또는 ' + alt + ')') : ans,
          hints: [
            isArrayMode
              ? ('가로로 묶으면 ' + per + ' × ' + groups + ', 세로로 묶으면 ' + groups + ' × ' + per + '이에요.')
              : (per + '개씩 ' + groups + '묶음이므로 ' + per + ' × ' + groups + ' 순서로 써요!'),
            '모두 ' + total + '개이므로 ' + ans + '처럼 완성해 보세요!'
          ],
          explanation: (isArrayMode
            ? (per + ' × ' + groups + ' = ' + total + ' 또는 ' + groups + ' × ' + per + ' = ' + total)
            : (per + '개씩 ' + groups + '묶음은 ' + ans)) + '입니다.',
          parentTip: isArrayMode
            ? '배열 그림은 가로·세로 두 가지 곱셈식 모두 정답입니다.'
            : '묶음이 지정된 문항은 (한 묶음 수) × (묶음 수) = (전체 수) 순서로 쓰도록 지도해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv1_bundle_times_slot',
      lessonIds: ['2-1-u6-l2', '2-1-u6-l3'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const lid = (ctx && ctx.lessonId) || '2-1-u6-l2';
        const isTimesMode = lid === '2-1-u6-l3';
        const per = rng.int(2, 5);
        const groups = rng.int(2, 5);
        if (per === groups) return null;
        const total = per * groups;
        const it = rng.pick([
          { kind: 'apple', name: '사과' },
          { kind: 'star', name: '별' },
          { kind: 'candy', name: '사탕' },
          { kind: 'ball', name: '구슬' }
        ]);
        return {
          fp: 'u21_6_bts_' + (isTimesMode ? 't_' : 'b_') + per + '_' + groups + '_' + it.kind,
          lessonId: lid,
          sourceTag: isTimesMode ? '교과서 원형 · 몇의 몇 배' : '교과서 원형 · 묶어 세기',
          prompt: isTimesMode
            ? ('그림을 보고 <b>[ ]의 [ ]배는 [ ]</b>의 빈칸 3곳을 차례대로 채워 보세요.')
            : ('그림을 보고 <b>[ ]씩 [ ]묶음은 모두 [ ]개</b>의 빈칸 3곳을 차례대로 채워 보세요.'),
          visual: { type: 'mul-array', groups: groups, perGroup: per, kind: it.kind },
          inputType: 'multi-slot',
          slots: isTimesMode
            ? [
                { id: 'a', label: '기준 수', maxLen: 2 },
                { id: 'b', label: '몇 배', maxLen: 2 },
                { id: 'c', label: '모두', maxLen: 2 }
              ]
            : [
                { id: 'a', label: '몇씩', maxLen: 2 },
                { id: 'b', label: '몇 묶음', maxLen: 2 },
                { id: 'c', label: '모두(개)', maxLen: 2 }
              ],
          answer: [String(per), String(groups), String(total)],
          answerDisplay: isTimesMode
            ? (per + '의 ' + groups + '배는 ' + total)
            : (per + '씩 ' + groups + '묶음은 모두 ' + total + '개'),
          hints: [
            '한 접시에 담긴 ' + it.name + ' 수는 ' + per + '개, 접시는 모두 ' + groups + '개예요.',
            repAdd(per, groups) + ' = ' + total + '개예요!'
          ],
          explanation: isTimesMode
            ? ('한 묶음에 ' + per + '개씩 ' + groups + '묶음이므로 ' + per + '의 ' + groups + '배는 ' + total + '입니다.')
            : (per + '개씩 ' + groups + '묶음은 ' + repAdd(per, groups) + ' = ' + total + '개입니다.'),
          parentTip: '곱셈 기호 없이도 ‘몇씩 몇 묶음 = 몇의 몇 배 = 전체 개수’의 관계를 몸으로 익히는 핵심 활동입니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-1-u6', templates);
})(window);
