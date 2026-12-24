/* =========================================================
   grades/g2/bank-2-1-u6.js · 2학년 1학기 6단원 [곱셈] 정석 Lv.1~2 (25종)
   - 2022 개정 2-1 교과서(136~155쪽) & 수학익힘(77~90쪽) 7개 전 차시 원형 구성
   - 구조화 분리: 정석 Lv.3~4는 bank-2-1-u6-lv34.js, 변형·오개념·PDF전용은 variants/2-1-u6-*.js
   - 선행 금지: 나눗셈(÷), 구구단 암기 강요, 0의 곱, 두 자리×한 자리, l1~l4 내 ×·곱셈식 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린', '슬기'];

  function uniqueChoices(rng, correct, candidates) {
    const set = [String(correct)];
    (candidates || []).forEach(function (c) {
      const s = String(c == null ? '' : c).trim();
      if (s && set.indexOf(s) === -1 && set.length < 4) set.push(s);
    });
    return rng.shuffle(set);
  }

  function repAdd(a, b) {
    return Array(b).fill(a).join(' + ');
  }

  const templates = [
    /* ======================== LV.1 기본·개념 (11종) ======================== */
    {
      id: 'u21_6_lv1_skip_count_train',
      lessonIds: ['2-1-u6-l1', '2-1-u6-l7'],
      level: 1,
      family: 'f_skip_count',
      drillEligible: true,
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const step = rng.pick([2, 3, 4, 5]);
        const nums = [step, step * 2, step * 3, step * 4, step * 5];
        const bIdx = rng.pick([3, 4]);
        const ans = nums[bIdx];
        return {
          fp: 'u21_6_sktr_' + step + '_' + bIdx,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l1',
          sourceTag: '교과서 개념 · 뛰어 세기',
          prompt: '<b>' + step + '씩</b> 묶어 뛰어 세었습니다. <b>□</b> 안에 알맞은 수를 써넣으세요.',
          visual: {
            type: 'skip-train',
            items: nums.map(function (v, i) { return i === bIdx ? { val: '?', blank: true } : { val: String(v) }; })
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [step + '씩 커지므로 앞 칸에 ' + ko.w(step, '을/를') + ' 더해요.', nums[bIdx - 1] + ' + ' + step + ' = ' + ans + '이에요.'],
          explanation: step + '씩 뛰어 세면 ' + nums.join(' → ') + '이므로 □ = ' + ans + '입니다.',
          parentTip: '묶어 세기의 기초인 2·3·4·5씩 뛰어 세기를 수 배열로 익혀 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv1_skip_number_line',
      lessonIds: ['2-1-u6-l1'],
      level: 1,
      family: 'f_skip_line',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { step: 2, jumps: 6 },
          { step: 3, jumps: 4 },
          { step: 3, jumps: 5 },
          { step: 4, jumps: 4 },
          { step: 5, jumps: 3 },
          { step: 5, jumps: 4 }
        ];
        const c = rng.pick(cases);
        const total = c.step * c.jumps;
        const ticks = [];
        const jArr = [];
        for (let i = 0; i <= c.jumps; i++) {
          ticks.push(i === c.jumps ? { label: '', blank: true, placeholder: '□' } : { label: String(i * c.step) });
          if (i < c.jumps) jArr.push({ fromIdx: i, toIdx: i + 1, label: '+' + c.step });
        }
        return {
          fp: 'u21_6_sknl_' + c.step + '_' + c.jumps,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l1',
          sourceTag: '교과서 원형 · 수직선 뛰어 세기',
          prompt: '수직선에서 0부터 <b>' + c.step + '씩 ' + c.jumps + '번</b> 뛰어 세었습니다. <b>□</b> 안에 알맞은 수는 얼마인가요?',
          visual: { type: 'number-line', ticks: ticks, jumps: jArr },
          inputType: 'keypad',
          answer: String(total),
          answerDisplay: String(total),
          hints: [c.step + '씩 차례대로 뛰어 세어 마지막 칸을 찾아요.', (c.step * (c.jumps - 1)) + ' + ' + c.step + ' = ' + total + '이에요.'],
          explanation: c.step + '씩 ' + c.jumps + '번 뛰어 세면 ' + repAdd(c.step, c.jumps) + ' = ' + total + '입니다.',
          parentTip: '교과서 140쪽·익힘 78쪽처럼 수직선에서 같은 간격으로 뛰어 세며 전체 수를 구해 보세요.'
        };
      }
    },
    {
      id: 'u21_6_lv1_bundle_count',
      lessonIds: ['2-1-u6-l2', '2-1-u6-l7'],
      level: 1,
      family: 'f_bundle_count',
      drillEligible: true,
      layoutWidth: 'half',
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
          sourceTag: '교과서 개념 · 묶어 세기',
          prompt: ko.w(item.name, '이/가') + ' <b>' + per + '개씩 ' + groups + '묶음</b> 있습니다. ' + ko.w(item.name, '은/는') + ' 모두 몇 개인가요?',
          visual: { type: 'mul-array', groups: groups, perGroup: per, kind: item.kind },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(total),
          answerDisplay: total + '개',
          hints: [per + '씩 ' + groups + '번 뛰어 세어 보세요.', repAdd(per, groups) + ' = ' + total + '개예요.'],
          explanation: per + '씩 ' + groups + '묶음은 ' + repAdd(per, groups) + ' = ' + total + '개입니다.',
          parentTip: '하나씩 세지 않고 한 묶음 개수(' + per + ')씩 뛰어 세는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv1_bundle_times_slot',
      lessonIds: ['2-1-u6-l2', '2-1-u6-l3'],
      level: 1,
      family: 'f_bundle_times_slot',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const lid = (ctx && ctx.lessonId) || '2-1-u6-l2';
        const isTimes = lid === '2-1-u6-l3';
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
          fp: 'u21_6_bts_' + (isTimes ? 't_' : 'b_') + per + '_' + groups + '_' + it.kind,
          lessonId: lid,
          sourceTag: isTimes ? '교과서 원형 · 몇의 몇 배' : '교과서 원형 · 묶어 세기',
          prompt: isTimes
            ? '그림을 보고 <b>[ ]의 [ ]배는 [ ]</b>의 빈칸 3곳을 차례대로 써넣으세요.'
            : '그림을 보고 <b>[ ]씩 [ ]묶음은 모두 [ ]개</b>의 빈칸 3곳을 차례대로 써넣으세요.',
          visual: { type: 'mul-array', groups: groups, perGroup: per, kind: it.kind },
          inputType: 'multi-slot',
          slots: isTimes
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
          answerDisplay: isTimes ? (per + '의 ' + groups + '배는 ' + total) : (per + '씩 ' + groups + '묶음은 모두 ' + total + '개'),
          hints: ['한 접시에 담긴 ' + it.name + ' 수는 ' + per + '개, 접시는 모두 ' + groups + '개예요.', repAdd(per, groups) + ' = ' + total + '이에요.'],
          explanation: isTimes
            ? (per + '개씩 ' + groups + '묶음이므로 ' + per + '의 ' + groups + '배는 ' + total + '입니다.')
            : (per + '개씩 ' + groups + '묶음은 ' + repAdd(per, groups) + ' = ' + total + '개입니다.'),
          parentTip: '‘몇씩 몇 묶음 = 몇의 몇 배 = 전체 수’ 관계를 그림과 함께 익히는 핵심 원형입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv1_times_meaning',
      lessonIds: ['2-1-u6-l3', '2-1-u6-l7'],
      level: 1,
      family: 'f_times_val',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(2, 5);
        const b = rng.int(2, 5);
        const total = a * b;
        return {
          fp: 'u21_6_tm_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l3',
          sourceTag: '교과서 개념 · 몇의 몇 배',
          prompt: '그림을 보고 <b>' + a + '의 ' + b + '배</b>는 얼마인지 구해 보세요.',
          visual: { type: 'mul-array', groups: b, perGroup: a, kind: rng.pick(['apple', 'star', 'candy']) },
          inputType: 'keypad',
          answer: String(total),
          answerDisplay: String(total),
          hints: [a + '의 ' + b + '배는 ' + a + '씩 ' + b + '묶음을 뜻해요.', repAdd(a, b) + ' = ' + total + '이에요.'],
          explanation: a + '의 ' + b + '배는 ' + repAdd(a, b) + ' = ' + total + '입니다.',
          parentTip: '‘2의 4배 = 2씩 4묶음’처럼 묶음 그림으로 몇 배의 뜻을 자연스럽게 익혀 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv1_bar_ratio_basic',
      lessonIds: ['2-1-u6-l4'],
      level: 1,
      family: 'f_bar_ratio',
      drillEligible: true,
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const base = rng.int(2, 4);
        const mult = rng.int(2, 4);
        const big = base * mult;
        const pair = rng.pick([
          { sName: '빨간 막대', lName: '갈색 막대', sCol: '#FCA5A5', sBd: '#DC2626', lCol: '#D6B89C', lBd: '#92400E' },
          { sName: '연두 막대', lName: '초록 막대', sCol: '#BEF264', sBd: '#65A30D', lCol: '#86EFAC', lBd: '#15803D' },
          { sName: '노란 막대', lName: '파란 막대', sCol: '#FDE047', sBd: '#CA8A04', lCol: '#93C5FD', lBd: '#2563EB' }
        ]);
        return {
          fp: 'u21_6_brb_' + base + '_' + mult + '_' + pair.sName.slice(0, 2),
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l4',
          sourceTag: '교과서 원형 · 색 막대 몇 배',
          prompt: '<b>' + pair.lName + '</b>의 길이는 <b>' + pair.sName + '</b>의 길이의 <b>몇 배</b>인가요?',
          visual: {
            type: 'mul-bar-ratio',
            title: '색 막대 길이 비교',
            baseUnits: base,
            showUnitTicks: true,
            bars: [
              { label: pair.sName, units: base, fill: pair.sCol, stroke: pair.sBd, showCells: true, text: base + '칸' },
              { label: pair.lName, units: big, fill: pair.lCol, stroke: pair.lBd, showCells: true, text: big + '칸' }
            ],
            caption: ko.w(pair.sName, '이/가') + ' 몇 번 들어가는지 점선을 따라 세어 보세요.'
          },
          inputType: 'keypad',
          answerUnit: '배',
          answer: String(mult),
          answerDisplay: mult + '배',
          hints: [pair.sName + '(' + base + '칸)를 겹치지 않게 이어 붙여 ' + pair.lName + ' 길이(' + big + '칸)가 되려면 몇 번 필요할까요?', repAdd(base, mult) + ' = ' + big + '이므로 ' + mult + '배예요.'],
          explanation: pair.sName + ' ' + base + '칸이 ' + mult + '번 들어가면 ' + big + '칸이므로 ' + mult + '배입니다.',
          parentTip: '교과서 147쪽 3번·익힘 85쪽 4번 원형입니다. 기준 막대가 몇 번 들어가는지 세어 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv1_fruit_times_basic',
      lessonIds: ['2-1-u6-l4'],
      level: 1,
      family: 'f_fruit_times',
      drillEligible: true,
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const pair = rng.shuffle(NAMES.slice()).slice(0, 2);
        const n1 = pair[0], n2 = pair[1];
        const base = rng.int(2, 4);
        const mult = rng.int(2, 4);
        const total2 = base * mult;
        const item = rng.pick([
          { kind: 'apple', name: '사과' },
          { kind: 'candy', name: '사탕' },
          { kind: 'cookie', name: '과자' }
        ]);
        return {
          fp: 'u21_6_ftb_' + base + '_' + mult + '_' + item.kind,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l4',
          sourceTag: '교과서 146쪽 1번 원형 · 열매 몇 배',
          prompt: ko.w(n2, '이/가') + ' 가진 ' + item.name + '의 수는 ' + ko.w(n1, '이/가') + ' 가진 ' + item.name + ' 수의 <b>몇 배</b>인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            fullWidth: true,
            items: [
              { label: n1 + ' (' + base + '개)', visual: { type: 'mul-array', groups: 1, perGroup: base, kind: item.kind } },
              { label: n2 + ' (' + total2 + '개)', visual: { type: 'mul-array', groups: mult, perGroup: base, kind: item.kind } }
            ]
          },
          inputType: 'keypad',
          answerUnit: '배',
          answer: String(mult),
          answerDisplay: mult + '배',
          hints: [
            ko.w(n1, '은/는') + ' ' + base + '개 1묶음, ' + ko.w(n2, '은/는') + ' ' + base + '개씩 ' + mult + '묶음 가지고 있어요.',
            base + '개씩 ' + mult + '묶음이므로 ' + mult + '배예요.'
          ],
          explanation: ko.w(n2, '은/는') + ' ' + n1 + '의 ' + base + '개 묶음을 ' + mult + '묶음 가지고 있으므로 ' + mult + '배입니다.',
          parentTip: '교과서 146쪽 1번·익힘 84쪽 1번 원형입니다. 기준 친구의 개수로 묶어 몇 배인지 세어 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv1_times_add_to_mul',
      lessonIds: ['2-1-u6-l5'],
      level: 1,
      family: 'f_mul_notation',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const fromAdd = rng.bool();
        const a = rng.int(2, 6);
        const b = rng.int(2, 6);
        if (a === b) return null;
        const ans = a + ' × ' + b;
        if (fromAdd) {
          return {
            fp: 'u21_6_a2m_' + a + '_' + b,
            lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
            sourceTag: '교과서 개념 · 덧셈→곱셈식',
            prompt: '덧셈식을 <b>곱셈식</b>으로 바르게 나타낸 것을 고르세요.',
            visual: { type: 'formula-card', html: '<b>' + repAdd(a, b) + '</b>' },
            inputType: 'choice',
            choices: uniqueChoices(rng, ans, [a + ' + ' + b, a + ' × ' + (b + 1), (a + 1) + ' × ' + b, b + ' × ' + (a + 1)]),
            answer: ans,
            answerDisplay: ans + ' (= ' + (a * b) + ')',
            hints: ['똑같은 수 ' + ko.w(a, '이/가') + ' 모두 ' + b + '번 더해졌어요.', a + '의 ' + b + '배이므로 ' + ko.w(ans, '으로/로') + ' 써요.'],
            explanation: ko.w(a, '이/가') + ' ' + b + '번 더해졌으므로 곱셈식은 ' + ans + '입니다.',
            parentTip: '교과서 149쪽처럼 더하는 수(' + a + ')가 앞, 횟수(' + b + ')가 뒤에 오는 약속을 짚어 주세요.'
          };
        }
        return {
          fp: 'u21_6_t2m_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          sourceTag: '교과서 개념 · 몇 배→곱셈식',
          prompt: '<b>‘' + a + '의 ' + b + '배’</b>를 곱셈식으로 바르게 나타낸 것을 고르세요.',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [b + ' × ' + a, a + ' + ' + b, a + ' × ' + (b + 1)]),
          answer: ans,
          answerDisplay: ans,
          hints: [a + '의 ' + b + '배는 ' + a + '씩 ' + b + '묶음이므로 ' + ko.w(ans, '으로/로') + ' 나타내요.'],
          explanation: a + '의 ' + b + '배는 곱셈식으로 ' + ans + '입니다.',
          parentTip: '‘○의 △배 = ○ × △’ 연결을 정확히 익혀 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv1_read_mul_both',
      lessonIds: ['2-1-u6-l5'],
      level: 1,
      family: 'f_mul_read',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(2, 7);
        const b = rng.int(2, 6);
        if (a === b) return null;
        const c = a * b;
        const mode = rng.int(0, 1);
        let ans, wrongs;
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
          fp: 'u21_6_rmb_' + mode + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          sourceTag: '교과서 개념 · 곱셈식 읽기',
          prompt: '곱셈식을 바르게 읽은 문장을 고르세요.',
          speechText: '곱셈식을 바르게 읽은 문장을 고르세요.',
          noDigitSpeech: true,
          visual: { type: 'formula-card', html: '<b>' + a + ' × ' + b + ' = ' + c + '</b>' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, wrongs),
          answer: ans,
          answerDisplay: ans,
          hints: ['기호 ‘×’는 ‘곱하기’라고 읽고, 곱한 결과는 ‘곱’이라고 말해요.', ans],
          explanation: a + ' × ' + b + ' = ' + ko.w(c, '은/는') + ' ‘' + ans + '’라고 바르게 읽습니다.',
          parentTip: '교과서 149쪽·155쪽의 두 가지 곱셈식 읽기 표현을 소리 내어 함께 읽어 보세요.'
        };
      }
    },
    {
      id: 'u21_6_lv1_pic_to_mul_val',
      lessonIds: ['2-1-u6-l6', '2-1-u6-l7'],
      level: 1,
      family: 'f_mul_val',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const per = rng.int(2, 5);
        const groups = rng.int(3, 5);
        const total = per * groups;
        return {
          fp: 'u21_6_pmv_' + per + '_' + groups,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l6',
          sourceTag: '교과서 개념 · 그림으로 곱 구하기',
          prompt: '그림을 보고 곱셈식 <b>' + per + ' × ' + groups + '</b>의 값을 구해 보세요.',
          visual: { type: 'mul-array', groups: groups, perGroup: per, kind: 'ball' },
          inputType: 'keypad',
          answer: String(total),
          answerDisplay: String(total),
          hints: [per + '개씩 ' + groups + '묶음이므로 ' + repAdd(per, groups) + '과 같아요.', per + ' × ' + groups + ' = ' + total + '이에요.'],
          explanation: per + ' × ' + groups + ' = ' + repAdd(per, groups) + ' = ' + total + '입니다.',
          parentTip: '외워서 풀기보다 그림 묶음을 보며 덧셈으로 곱셈 값을 확인하는 과정이 중요합니다.'
        };
      }
    },
    {
      id: 'u21_6_lv1_sentence_to_mul',
      lessonIds: ['2-1-u6-l6'],
      level: 1,
      family: 'f_mul_expr',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const per = rng.int(3, 6);
        const groups = rng.int(2, 5);
        if (per === groups) return null;
        const ans = per + ' × ' + groups;
        return {
          fp: 'u21_6_wmul_' + per + '_' + groups,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l6',
          sourceTag: '교과서 개념 · 상황→곱셈식',
          prompt: '접시 한 개에 사과가 <b>' + per + '개씩</b>, 접시가 <b>' + groups + '개</b> 있습니다. 전체 사과의 수를 구하는 <b>곱셈식</b>으로 바른 것을 고르세요.',
          visual: { type: 'mul-array', groups: groups, perGroup: per, kind: 'apple' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [groups + ' × ' + per, per + ' + ' + groups, per + ' × ' + (groups + 1)]),
          answer: ans,
          answerDisplay: ans,
          hints: ['(한 접시에 담긴 수) × (접시의 수) 순서로 나타내요.', per + '개씩 ' + groups + '접시이므로 ' + ans + '이에요.'],
          explanation: per + '개씩 ' + groups + '묶음이므로 곱셈식은 ' + ans + '입니다.',
          parentTip: '상황 문장을 보고 (기준 묶음 수) × (묶음 개수) 순서로 곱셈식을 세우게 해 주세요.'
        };
      }
    },

    /* ======================== LV.2 핵심 유형 (14종) ======================== */
    {
      id: 'u21_6_lv2_two_ways_count_slot',
      lessonIds: ['2-1-u6-l1'],
      level: 2,
      family: 'f_two_ways_skip',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { rows: 3, cols: 5, a: 3, b: 5, total: 15, kind: 'block', name: '블록' },
          { rows: 3, cols: 4, a: 3, b: 4, total: 12, kind: 'cookie', name: '과자' },
          { rows: 4, cols: 5, a: 4, b: 5, total: 20, kind: 'apple', name: '사과' },
          { rows: 3, cols: 6, a: 3, b: 6, total: 18, kind: 'candy', name: '사탕' }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_6_2wcs_' + sc.total + '_' + sc.a + '_' + sc.b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l1',
          sourceTag: '익힘 원형 · 두 방법으로 묶어 세기',
          prompt: sc.name + ' <b>' + sc.total + '개</b>를 서로 다른 두 방법으로 묶어 세었습니다. 빈칸에 알맞은 묶음 수를 써넣으세요.<br/>• ' + sc.a + '개씩 <b>㉠묶음</b> / • ' + sc.b + '개씩 <b>㉡묶음</b>',
          visual: { type: 'mul-grid-array', mode: 'grid', rows: sc.rows, cols: sc.cols, kind: sc.kind, groupBy: 'none', title: sc.name + ' ' + sc.total + '개' },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠(묶음)', maxLen: 2 },
            { id: 'b', label: '㉡(묶음)', maxLen: 2 }
          ],
          answer: [String(sc.b), String(sc.a)],
          answerDisplay: '㉠ ' + sc.b + '묶음, ㉡ ' + sc.a + '묶음',
          hints: [
            '세로로 ' + sc.a + '개씩 묶으면 ' + sc.b + '묶음, 가로로 ' + sc.b + '개씩 묶으면 ' + sc.a + '묶음이에요.',
            '어떻게 묶어도 전체 개수는 똑같이 ' + sc.total + '개예요.'
          ],
          explanation: sc.total + '개는 ' + sc.a + '개씩 ' + sc.b + '묶음, ' + sc.b + '개씩 ' + sc.a + '묶음으로 셀 수 있습니다.',
          parentTip: '익힘 78쪽 2번 원형입니다. 같은 물건을 두 가지 크기로 묶어 세며 규칙을 발견하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv2_skip_by_6',
      lessonIds: ['2-1-u6-l1'],
      level: 2,
      family: 'f_skip_count',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const step = rng.pick([4, 5, 6]);
        const seq = [step, step * 2, step * 3, step * 4];
        return {
          fp: 'u21_6_sk6_' + step,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l1',
          sourceTag: '익힘 원형 · 묶어 뛰어 세기',
          prompt: '우산을 <b>' + step + '개씩 4묶음</b>으로 묶어 뛰어 세었습니다. <b>㉠, ㉡</b>에 알맞은 수를 써넣으세요.',
          visual: {
            type: 'skip-train',
            items: [
              { val: String(seq[0]) },
              { val: String(seq[1]) },
              { val: '?', blank: true, mark: '㉠' },
              { val: '?', blank: true, mark: '㉡' }
            ]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 2 },
            { id: 'b', label: '㉡', maxLen: 2 }
          ],
          answer: [String(seq[2]), String(seq[3])],
          answerDisplay: '㉠ ' + seq[2] + ', ㉡ ' + seq[3],
          hints: [seq[1] + '에서 ' + ko.w(step, '을/를') + ' 더하면 ㉠ = ' + seq[2] + '이에요.', seq[2] + '에서 ' + ko.w(step, '을/를') + ' 더하면 ㉡ = ' + seq[3] + '이에요.'],
          explanation: step + '씩 뛰어 세면 ' + seq.join(' → ') + '이므로 ㉠ = ' + seq[2] + ', ㉡ = ' + seq[3] + '입니다.',
          parentTip: '익힘 79쪽 3번(6, 12, 18...)처럼 묶음 크기만큼 연속해 뛰어 세는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv2_egg_tray_two_ways',
      lessonIds: ['2-1-u6-l2'],
      level: 2,
      family: 'f_bundle_two_ways',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { rows: 3, cols: 4, total: 12 },
          { rows: 2, cols: 6, total: 12 },
          { rows: 3, cols: 5, total: 15 },
          { rows: 4, cols: 5, total: 20 }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_6_egg_' + sc.rows + '_' + sc.cols,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l2',
          sourceTag: '익힘 원형 · 달걀판 두 방법',
          prompt: '그림의 달걀을 동생은 가로로 <b>' + sc.cols + '개씩 ㉠줄</b>, 언니는 세로로 <b>' + sc.rows + '개씩 ㉡줄</b>이라고 세었습니다. <b>㉠, ㉡, 전체 개수(㉢)</b>를 써넣으세요.',
          visual: { type: 'mul-grid-array', mode: 'grid', rows: sc.rows, cols: sc.cols, kind: 'egg', groupBy: 'none', title: '달걀판' },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠(줄)', maxLen: 1 },
            { id: 'b', label: '㉡(줄)', maxLen: 1 },
            { id: 'c', label: '㉢(개)', maxLen: 2 }
          ],
          answer: [String(sc.rows), String(sc.cols), String(sc.total)],
          answerDisplay: '㉠ ' + sc.rows + '줄, ㉡ ' + sc.cols + '줄, 전체 ' + sc.total + '개',
          hints: ['가로줄은 ' + sc.rows + '줄, 세로줄은 ' + sc.cols + '줄이에요.', '두 방법 모두 전체 달걀은 ' + sc.total + '개로 같아요.'],
          explanation: sc.cols + '개씩 ' + sc.rows + '줄, ' + sc.rows + '개씩 ' + sc.cols + '줄이며 달걀은 모두 ' + sc.total + '개입니다.',
          parentTip: '익힘 81쪽 4번 원형입니다. 가로·세로 세는 방향이 달라도 전체 개수는 같음을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv2_bundle_friends_chip',
      lessonIds: ['2-1-u6-l2'],
      level: 2,
      family: 'f_bundle_dialogue',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const scenarios = [
          {
            fp: 'car16',
            total: 16,
            item: '자동차',
            unit: '대',
            friends: [
              { lb: '유준', txt: '2대씩 묶으면 8묶음이야.', ok: true },
              { lb: '은결', txt: '3씩 5묶음이야.', ok: false },
              { lb: '서우', txt: '4, 8, 12, 16으로 셀 수 있어.', ok: true }
            ]
          },
          {
            fp: 'ball12',
            total: 12,
            item: '공',
            unit: '개',
            friends: [
              { lb: '지아', txt: '3개씩 4묶음이야.', ok: true },
              { lb: '수찬', txt: '2, 4, 6, 8, 10, 12로 셀 수 있어.', ok: true },
              { lb: '민준', txt: '5개씩 3묶음이야.', ok: false }
            ]
          },
          {
            fp: 'candy18',
            total: 18,
            item: '사탕',
            unit: '개',
            friends: [
              { lb: '연우', txt: '4개씩 4묶음이야.', ok: false },
              { lb: '재이', txt: '3개씩 6묶음이야.', ok: true },
              { lb: '세미', txt: '6, 12, 18로 셀 수 있어.', ok: true }
            ]
          }
        ];
        const sc = rng.pick(scenarios);
        const goodNames = sc.friends.filter(function (f) { return f.ok; }).map(function (f) { return f.lb; });
        const ans = goodNames.join(' ');
        const alt = goodNames.slice().reverse().join(' ');
        return {
          fp: 'u21_6_bfc_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l2',
          sourceTag: '익힘 원형 · 바르게 묶은 친구 모두 찾기',
          prompt: sc.item + ' <b>' + sc.total + sc.unit + '</b>' + ko.j(sc.unit, '이/가') + ' 있습니다. 바르게 말한 친구의 이름을 <b>모두</b> 써 보세요.',
          visual: {
            type: 'clue-box',
            title: '세 친구의 묶어 세기',
            clues: sc.friends.map(function (f) { return '<b>' + f.lb + '</b>: “' + f.txt + '”'; })
          },
          inputType: 'chip-pad',
          chips: sc.friends.map(function (f) { return f.lb; }),
          chipSeparator: ' ',
          answer: ans,
          acceptAnswers: [alt],
          answerDisplay: goodNames.join(', '),
          hints: ['각 친구가 말한 대로 뛰어 세어 딱 ' + sc.total + ko.w(sc.unit, '이/가') + ' 되는지 확인해 보세요.', '바르게 말한 친구는 ' + goodNames.join(', ') + ' 두 명이에요.'],
          explanation: '뛰어 세어 ' + sc.total + ko.w(sc.unit, '이/가') + ' 되는 친구는 ' + goodNames.join(', ') + '입니다.',
          parentTip: '익힘 80쪽 3번 원형입니다. 각 친구의 설명을 덧셈/뛰어 세기로 직접 검산하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv2_bundle_benefit',
      lessonIds: ['2-1-u6-l2'],
      level: 2,
      family: 'f_bundle_benefit',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const ans = '많은 물건을 빠르고 정확하게 셀 수 있다';
        return {
          fp: 'u21_6_bben',
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l2',
          sourceTag: '교과서 개념 · 묶어 세기의 장점',
          prompt: '물건이 많이 있을 때 <b>같은 수만큼 묶어 세면 좋은 점</b>으로 가장 알맞은 것은?',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '물건의 전체 개수가 더 많아진다',
            '하나씩 셀 때보다 시간이 더 오래 걸린다',
            '묶음마다 개수가 달라도 아무렇게나 셀 수 있다'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['하나씩 셀 때보다 2씩·5씩 묶어서 세면 빠뜨리지 않고 빨리 셀 수 있어요.', '정답은 ‘' + ans + '’이에요.'],
          explanation: '같은 수만큼 묶어 세면 많은 물건을 빠뜨리지 않고 빠르고 정확하게 셀 수 있습니다.',
          parentTip: '교과서 143쪽 3번처럼 왜 묶어 세는지 그 유용성을 이해시켜 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv2_times_match_add',
      lessonIds: ['2-1-u6-l3'],
      level: 2,
      family: 'f_times_add',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(3, 6);
        const b = rng.int(2, 5);
        if (a === b) return null;
        const ans = a + '의 ' + b + '배';
        return {
          fp: 'u21_6_tma_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l3',
          sourceTag: '익힘 핵심유형 · 덧셈→몇 배',
          prompt: '다음 덧셈식이 나타내는 말로 알맞은 것을 고르세요.',
          visual: { type: 'formula-card', html: '<b>' + repAdd(a, b) + '</b>' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [b + '의 ' + a + '배', a + '의 ' + (b + 1) + '배', (a + 1) + '의 ' + b + '배']),
          answer: ans,
          answerDisplay: ans,
          hints: ['같은 수 ' + ko.w(a, '이/가') + ' 모두 ' + b + '번 더해졌어요.', ko.w(a, '이/가') + ' ' + b + '번이므로 ‘' + ans + '’예요.'],
          explanation: ko.w(a, '이/가') + ' ' + b + '번 더해졌으므로 ' + ans + '입니다.',
          parentTip: '‘4의 3배’와 ‘3의 4배’의 덧셈식 차이를 정확히 구별하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv2_times_box_find',
      lessonIds: ['2-1-u6-l3', '2-1-u6-l4'],
      level: 2,
      family: 'f_times_box',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(2, 5);
        const b = rng.int(2, 6);
        const total = a * b;
        return {
          fp: 'u21_6_tbf_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l3',
          sourceTag: '익힘 핵심유형 · 몇 배 빈칸',
          prompt: '□ 안에 알맞은 수를 써넣으세요.',
          visual: { type: 'formula-card', html: '<b>' + a + '의</b> <span class="inline-blank sm"></span><b>배는 ' + total + '입니다.</b>' },
          inputType: 'keypad',
          answerUnit: '배',
          answer: String(b),
          answerDisplay: b + '배',
          hints: [a + '씩 몇 번 뛰어 세면 ' + ko.w(total, '이/가') + ' 되는지 세어 보세요.', repAdd(a, b) + ' = ' + total + '이므로 ' + b + '배예요.'],
          explanation: ko.w(a, '을/를') + ' ' + b + '번 더하면 ' + total + '이므로 ' + a + '의 ' + b + '배가 ' + total + '입니다.',
          parentTip: '나눗셈 없이 ' + a + '씩 뛰어 세며 손가락으로 묶음 수를 세도록 지도해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv2_tape_ribbon_times',
      lessonIds: ['2-1-u6-l4', '2-1-u6-l7'],
      level: 2,
      family: 'f_bar_ratio',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const base = rng.int(3, 6);
        const mult = rng.int(3, 5);
        const ans = base * mult;
        return {
          fp: 'u21_6_rib_' + base + '_' + mult,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l4',
          sourceTag: '익힘 핵심유형 · 길이의 몇 배',
          prompt: '파란 끈의 길이는 <b>' + base + ' cm</b>이고, 빨간 끈의 길이는 파란 끈의 <b>' + mult + '배</b>입니다. 빨간 끈의 길이는 몇 cm인가요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: '파란 끈', value: base, text: base + ' cm' },
              { label: '빨간 끈', value: ans, text: '□ cm (' + mult + '배)', blank: true }
            ]
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(ans),
          answerDisplay: ans + ' cm',
          hints: [base + ' cm의 ' + mult + '배는 ' + repAdd(base, mult) + '이에요.', '모두 더하면 ' + ans + ' cm예요.'],
          explanation: base + ' cm의 ' + mult + '배는 ' + repAdd(base, mult) + ' = ' + ans + ' cm입니다.',
          parentTip: '4단원 길이(cm)와 6단원 ‘몇 배’ 개념을 연결하는 핵심 유형입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv2_blocks_three_ratios',
      lessonIds: ['2-1-u6-l4', '2-1-u6-l7'],
      level: 2,
      family: 'f_multi_ratio',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const base = rng.pick([2, 3]);
        const mults = rng.shuffle([2, 3, 4]);
        const fnames = rng.shuffle(NAMES.slice()).slice(0, 4);
        const baseName = fnames[0];
        const targets = [
          { name: fnames[1], m: mults[0], val: base * mults[0] },
          { name: fnames[2], m: mults[1], val: base * mults[1] },
          { name: fnames[3], m: mults[2], val: base * mults[2] }
        ];
        return {
          fp: 'u21_6_b3r_' + base + '_' + mults.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l4',
          sourceTag: '익힘 원형 · 세 친구 몇 배 구하기',
          prompt: '세 친구가 쌓은 연결 모형 수는 <b>' + baseName + '(' + base + '개)</b>가 쌓은 연결 모형 수의 각각 <b>몇 배</b>인지 써넣으세요.',
          visual: {
            type: 'mul-bar-ratio',
            title: '친구별 연결 모형 수',
            baseUnits: base,
            showUnitTicks: true,
            bars: [{ label: baseName, units: base, showCells: true, text: base + '개' }].concat(
              targets.map(function (t) { return { label: t.name, units: t.val, showCells: true, text: t.val + '개' }; })
            )
          },
          inputType: 'multi-slot',
          slots: targets.map(function (t, idx) { return { id: 'f' + idx, label: t.name + '(배)', maxLen: 1 }; }),
          answer: targets.map(function (t) { return String(t.m); }),
          answerDisplay: targets.map(function (t) { return t.name + ' ' + t.m + '배'; }).join(', '),
          hints: [
            baseName + '의 모형 ' + base + '개가 각 친구 막대에 몇 번 들어가는지 점선을 따라 세어 보세요.',
            targets.map(function (t) { return t.name + ' ' + t.m + '배'; }).join(', ') + '예요.'
          ],
          explanation: base + '개씩 묶어 세면 ' + targets.map(function (t) { return ko.w(t.name, '은/는') + ' ' + t.m + '배(' + t.val + '개)'; }).join(', ') + '입니다.',
          parentTip: '익힘 85쪽 5번 원형입니다. 기준 친구 1명과 여러 친구의 양을 배수로 한꺼번에 비교해 보세요.'
        };
      }
    },
    {
      id: 'u21_6_lv2_mul_to_add',
      lessonIds: ['2-1-u6-l5'],
      level: 2,
      family: 'f_mul_notation',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(2, 7);
        const b = rng.int(3, 5);
        if (a === b) return null;
        const ans = repAdd(a, b);
        return {
          fp: 'u21_6_m2a_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          sourceTag: '익힘 핵심유형 · 곱셈→덧셈식',
          prompt: '곱셈식 <b>' + a + ' × ' + b + '</b>' + ko.j(b, '을/를') + ' 덧셈식으로 바르게 나타낸 것을 고르세요.',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [repAdd(b, a), a + ' + ' + b, repAdd(a, b - 1), repAdd(a, b + 1)]),
          answer: ans,
          answerDisplay: ans,
          hints: [a + ' × ' + ko.w(b, '은/는') + ' ' + ko.w(a, '을/를') + ' ' + b + '번 더한 식이에요.', '정답은 ' + ans + '이에요.'],
          explanation: a + ' × ' + ko.w(b, '은/는') + ' ' + ko.w(a, '을/를') + ' ' + b + '번 더한 ' + ans + '입니다.',
          parentTip: '곱셈식에서 덧셈식으로 되돌리는 양방향 변환으로 곱셈의 뜻을 단단히 다져 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv2_write_mul_eq',
      lessonIds: ['2-1-u6-l5', '2-1-u6-l6'],
      level: 2,
      family: 'f_mul_write',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const lid = (ctx && ctx.lessonId) || '2-1-u6-l5';
        const per = rng.int(2, 6);
        const groups = rng.int(2, 5);
        if (per === groups) return null;
        const total = per * groups;
        const it = rng.pick([
          { kind: 'apple', name: '사과' },
          { kind: 'star', name: '별' },
          { kind: 'candy', name: '사탕' },
          { kind: 'cookie', name: '과자' }
        ]);
        const isArrayMode = lid === '2-1-u6-l6' && rng.bool();
        const ans = per + '×' + groups + '=' + total;
        const alt = groups + '×' + per + '=' + total;
        return {
          fp: 'u21_6_wmeq_' + (isArrayMode ? 'arr_' : 'grp_') + per + '_' + groups + '_' + it.kind,
          lessonId: lid,
          sourceTag: '교과서 원형 · 곱셈식 직접 쓰기',
          prompt: isArrayMode
            ? (ko.w(it.name, '이/가') + ' 가로 ' + per + '개씩 ' + groups + '줄로 놓여 있습니다. 전체 개수를 구하는 <b>곱셈식</b>을 직접 써 보세요. (예: 2×3=6)')
            : (ko.w(it.name, '이/가') + ' <b>' + per + '개씩 ' + groups + '묶음</b> 있습니다. 전체 개수를 구하는 <b>곱셈식</b>을 직접 써 보세요. (예: 2×3=6)'),
          visual: isArrayMode
            ? { type: 'mul-grid-array', mode: 'grid', rows: groups, cols: per, kind: it.kind, groupBy: 'none' }
            : { type: 'mul-array', groups: groups, perGroup: per, kind: it.kind },
          inputType: 'equation',
          ops: ['×', '='],
          maxLen: 12,
          answer: ans,
          acceptAnswers: isArrayMode ? [ans, alt] : [ans],
          answerDisplay: isArrayMode ? (ans + ' (또는 ' + alt + ')') : ans,
          hints: [
            isArrayMode
              ? ('가로로 묶으면 ' + per + ' × ' + groups + ', 세로로 묶으면 ' + groups + ' × ' + per + '이에요.')
              : (per + '개씩 ' + groups + '묶음이므로 ' + per + ' × ' + groups + ' 순서로 써요.'),
            '모두 ' + total + '개이므로 ' + ans + '처럼 완성해 보세요.'
          ],
          explanation: (isArrayMode ? (per + ' × ' + groups + ' = ' + total + ' 또는 ' + groups + ' × ' + per + ' = ' + total) : (per + '개씩 ' + groups + '묶음은 ' + ans)) + '입니다.',
          parentTip: isArrayMode ? '격자 배열은 가로·세로 두 곱셈식 모두 정답입니다.' : '묶음이 정해진 그림은 (한 묶음 수) × (묶음 수) 순서로 쓰게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv2_grid_two_muls',
      lessonIds: ['2-1-u6-l6'],
      level: 2,
      family: 'f_two_muls_arr',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const pairs = [[2, 5], [3, 4], [3, 5], [4, 5], [3, 6], [4, 4]];
        const p = rng.pick(pairs);
        const r = p[0], c = p[1], tot = r * c;
        if (r === c) {
          return {
            fp: 'u21_6_sqg_' + r,
            lessonId: (ctx && ctx.lessonId) || '2-1-u6-l6',
            sourceTag: '익힘 핵심유형 · 가로·세로 같은 배열',
            prompt: '바둑돌을 <b>가로 ' + c + '개, 세로 ' + r + '줄</b>로 꽉 차게 놓았습니다. 바둑돌은 모두 몇 개인가요?',
            visual: { type: 'mul-grid-array', mode: 'grid', rows: r, cols: c, kind: 'ball', groupBy: 'row' },
            inputType: 'keypad',
            answerUnit: '개',
            answer: String(tot),
            answerDisplay: tot + '개 (' + c + ' × ' + r + ')',
            hints: [c + '개씩 ' + r + '줄이므로 ' + repAdd(c, r) + ' = ' + tot + '개예요.'],
            explanation: c + '개씩 ' + r + '줄이므로 ' + c + ' × ' + r + ' = ' + tot + '개입니다.',
            parentTip: '가로와 세로 개수가 같은 배열을 곱셈으로 구하는 연습입니다.'
          };
        }
        const ans = c + ' × ' + r + ' = ' + tot + ', ' + r + ' × ' + c + ' = ' + tot;
        return {
          fp: 'u21_6_g2m_' + r + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l6',
          sourceTag: '교과서 원형 · 두 가지 곱셈식',
          prompt: '과자 <b>' + tot + '개</b>가 가로 ' + c + '개, 세로 ' + r + '줄로 놓여 있습니다. 전체 개수를 나타내는 <b>두 가지 곱셈식</b>이 바르게 짝지어진 것은?',
          visual: { type: 'mul-grid-array', mode: 'grid', rows: r, cols: c, kind: 'cookie', groupBy: 'none' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            c + ' × ' + r + ' = ' + tot + ', ' + c + ' + ' + r + ' = ' + (c + r),
            c + ' × ' + (r + 1) + ' = ' + (c * (r + 1)) + ', ' + (r + 1) + ' × ' + c + ' = ' + (c * (r + 1)),
            (c + 1) + ' × ' + r + ' = ' + ((c + 1) * r) + ', ' + r + ' × ' + (c + 1) + ' = ' + ((c + 1) * r)
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['가로로 묶으면 ' + c + ' × ' + r + ' = ' + tot + ', 세로로 묶으면 ' + r + ' × ' + c + ' = ' + tot + '이에요.'],
          explanation: '가로 묶음(' + c + ' × ' + r + ' = ' + tot + ')과 세로 묶음(' + r + ' × ' + c + ' = ' + tot + ') 두 가지 곱셈식으로 나타낼 수 있습니다.',
          parentTip: '교과서 150쪽·익힘 88쪽 3번처럼 같은 배열을 가로·세로 두 곱셈식으로 표현해 보세요.'
        };
      }
    },
    {
      id: 'u21_6_lv2_weekly_plan_mul',
      lessonIds: ['2-1-u6-l6', '2-1-u6-l7'],
      level: 2,
      family: 'f_weekly_mul',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const days = rng.pick([4, 5]);
        const perDay = rng.int(2, 6);
        if (perDay === days) return null;
        const total = perDay * days;
        const theme = rng.pick([
          { act: '종이비행기 접기', unit: '개' },
          { act: '로봇 조립하기', unit: '개' },
          { act: '동화책 읽기', unit: '쪽' }
        ]);
        const dayHeads = ['요일', '월', '화', '수', '목'].concat(days === 5 ? ['금'] : []);
        const rowVals = [theme.act].concat(Array(days).fill(perDay + theme.unit));
        const ans = perDay + ' × ' + days + ' = ' + total;
        return {
          fp: 'u21_6_wpm_' + days + '_' + perDay + '_' + theme.act.slice(0, 2),
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l6',
          sourceTag: '교과서 원형 · 주간 실천표 곱셈',
          prompt: '매일 같은 양만큼 실천한 계획표입니다. <b>' + days + '일 동안</b> 실천한 전체 양을 구하는 알맞은 <b>곱셈식</b>을 고르세요.',
          visual: { type: 'info-table', headers: dayHeads, rows: [rowVals] },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            perDay + ' + ' + days + ' = ' + (perDay + days),
            perDay + ' × ' + (days + 1) + ' = ' + (perDay * (days + 1)),
            (perDay + 1) + ' × ' + days + ' = ' + ((perDay + 1) * days)
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['하루에 ' + perDay + theme.unit + '씩 ' + days + '일 동안 반복했어요.', perDay + ' × ' + days + ' = ' + total + '이에요.'],
          explanation: '하루 ' + perDay + theme.unit + '씩 ' + days + '일 동안이므로 ' + ans + '입니다.',
          parentTip: '교과서 152쪽 3번·익힘 89쪽 5번 원형입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv2_life_legs_wheels',
      lessonIds: ['2-1-u6-l6', '2-1-u6-l7'],
      level: 2,
      family: 'f_life_mul',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const scenes = [
          { per: 4, cnt: rng.int(3, 6), q: '다리가 4개인 <b>사자 {b}마리</b>의 다리는 모두 몇 개인가요?', unit: '개' },
          { per: 6, cnt: rng.int(2, 5), q: '다리가 6개인 <b>무당벌레 {b}마리</b>의 다리는 모두 몇 개인가요?', unit: '개' },
          { per: 2, cnt: rng.int(4, 7), q: '바퀴가 2개인 <b>자전거 {b}대</b>의 바퀴는 모두 몇 개인가요?', unit: '개' },
          { per: 5, cnt: rng.int(3, 6), q: '꽃잎이 5장인 <b>꽃 {b}송이</b>의 꽃잎은 모두 몇 장인가요?', unit: '장' }
        ];
        const sc = rng.pick(scenes);
        const total = sc.per * sc.cnt;
        return {
          fp: 'u21_6_llw_' + sc.per + '_' + sc.cnt,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l6',
          sourceTag: '교과서 원형 · 생활 속 곱셈',
          prompt: sc.q.replace('{b}', sc.cnt),
          inputType: 'keypad',
          answerUnit: sc.unit,
          answer: String(total),
          answerDisplay: total + sc.unit,
          hints: [sc.per + '씩 ' + sc.cnt + '묶음이므로 ' + sc.per + ' × ' + ko.w(sc.cnt, '을/를') + ' 구해요.', repAdd(sc.per, sc.cnt) + ' = ' + total + sc.unit + '이에요.'],
          explanation: sc.per + ' × ' + sc.cnt + ' = ' + repAdd(sc.per, sc.cnt) + ' = ' + total + sc.unit + '입니다.',
          parentTip: '교과서 151쪽 3번(사자 다리·곤충 다리·자전거 바퀴) 원형입니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-1-u6', templates);
})(window);
