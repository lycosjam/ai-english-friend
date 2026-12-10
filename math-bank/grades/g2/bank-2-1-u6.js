/* =========================================================
   js/bank-2-1-u6.js · 2학년 1학기 6단원 [곱셈] 문제은행
   - 2022 개정 2-1 교과서(136~155쪽) & 수학익힘(77~90쪽) 100% 준수
   - 5개 전 차시 × 4단계(개념·유형·응용·심화) 완전 커버 · 22종 파라미터 템플릿
   - 선행 금지: 나눗셈(÷) 절대 금지, 구구단 암기 강요 대신 묶어 세기·덧셈 원리 중심
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린'];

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
    /* ======================== LV.1 개념문제 (5종) ======================== */
    {
      id: 'u21_6_lv1_bundle_count',
      lessonIds: ['2-1-u6-l1'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l1',
          sourceTag: '교과서 개념',
          prompt: item.name + '가 <b>' + per + '개씩 ' + groups + '묶음</b> 있습니다. ' + item.name + '는 모두 몇 개인가요?',
          speechText: item.name + '가 ' + per + '개씩 ' + groups + '묶음이면 모두 몇 개인가요?',
          visual: { type: 'mul-array', groups: groups, perGroup: per, kind: item.kind },
          inputType: 'keypad',
          unit: '개',
          answer: String(total),
          answerDisplay: total + '개',
          hints: [per + '씩 ' + groups + '번 뛰어 세어 보세요!', repAdd(per, groups) + '을 더해 보세요.', '모두 ' + total + '개예요!'],
          explanation: per + '씩 ' + groups + '묶음은 ' + repAdd(per, groups) + ' = ' + total + '개입니다.',
          parentTip: '하나씩 세지 않고 ' + per + '씩 묶어서 뛰어 세는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv1_times_meaning',
      lessonIds: ['2-1-u6-l2'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const a = rng.int(2, 5);
        const b = rng.int(2, 5);
        const total = a * b;
        return {
          fp: 'u21_6_tm_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l2',
          sourceTag: '교과서 개념',
          prompt: '<b>' + a + '의 ' + b + '배</b>는 얼마인가요?',
          speechText: a + '의 ' + b + '배는 얼마인가요?',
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
      id: 'u21_6_lv1_add_to_mul',
      lessonIds: ['2-1-u6-l3'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l3',
          sourceTag: '교과서 개념',
          prompt: '덧셈식을 <b>곱셈식</b>으로 바르게 나타낸 것을 고르세요.',
          speechText: repAdd(a, b) + '를 곱셈식으로 바르게 나타낸 것은 무엇인가요?',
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
      lessonIds: ['2-1-u6-l3', '2-1-u6-l4'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a = rng.int(2, 8);
        const b = rng.int(2, 6);
        const ans = a + ' 곱하기 ' + b;
        return {
          fp: 'u21_6_rd_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l3',
          sourceTag: '교과서 개념',
          prompt: '곱셈식 <b>' + a + ' × ' + b + '</b>을 바르게 읽은 것을 고르세요.',
          speechText: '화면에 보이는 곱셈식을 바르게 읽은 것을 골라 보세요.',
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
      id: 'u21_6_lv1_pic_to_mul_val',
      lessonIds: ['2-1-u6-l4', '2-1-u6-l5'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const per = rng.int(2, 5);
        const groups = rng.int(3, 5);
        const total = per * groups;
        return {
          fp: 'u21_6_pmv_' + per + '_' + groups,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l4',
          sourceTag: '교과서 개념',
          prompt: '그림을 보고 곱셈식 <b>' + per + ' × ' + groups + '</b>의 값을 구해 보세요.',
          speechText: per + ' 곱하기 ' + groups + '는 얼마인가요?',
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

    /* ======================== LV.2 유형문제 (6종) ======================== */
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
          speechText: '0부터 ' + step + '씩 ' + jumps + '번 뛰어 세면 얼마인가요?',
          visual: { type: 'number-line', ticks: ticks, jumps: jArr },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['수직선에서 ' + step + '씩 커지고 있어요.', (step * (jumps - 1)) + '에서 ' + step + '을 한 번 더 더해요!', (step * (jumps - 1)) + ' + ' + step + ' = ' + ans + '이에요!'],
          explanation: step + '씩 ' + jumps + '번 뛰어 세면 ' + ans + '입니다. (곱셈식 ' + step + ' × ' + jumps + ' = ' + ans + ')',
          parentTip: '수직선에서 같은 간격으로 뛰는 모습이 바로 곱셈의 원리임을 시각적으로 보여 줍니다.'
        };
      }
    },
    {
      id: 'u21_6_lv2_times_match_add',
      lessonIds: ['2-1-u6-l2', '2-1-u6-l3'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l2',
          sourceTag: '익힘 핵심유형',
          prompt: '다음 덧셈식이 나타내는 말로 알맞은 것을 고르세요.<br><span class="prompt-hi">' + repAdd(a, b) + '</span>',
          speechText: repAdd(a, b) + '는 몇의 몇 배인가요?',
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
      lessonIds: ['2-1-u6-l3'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l3',
          sourceTag: '익힘 핵심유형',
          prompt: '곱셈식 <b>' + a + ' × ' + b + '</b>을 덧셈식으로 바르게 나타낸 것을 고르세요.',
          speechText: a + ' 곱하기 ' + b + '를 덧셈식으로 바르게 나타낸 것은 무엇인가요?',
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
      lessonIds: ['2-1-u6-l4'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const a = rng.int(2, 6);
        const b = rng.int(2, 6);
        if (a === b) return null;
        return {
          fp: 'u21_6_swap_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l4',
          sourceTag: '익힘 핵심유형',
          prompt: '같은 배열을 가로와 세로 두 가지 방법으로 묶어 곱셈식으로 나타냈습니다. <b>□</b> 안에 알맞은 수는 얼마인가요?',
          speechText: a + ' 곱하기 ' + b + '와 ' + b + ' 곱하기 네모가 같을 때 네모는 얼마인가요?',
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
      lessonIds: ['2-1-u6-l4', '2-1-u6-l5'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l4',
          sourceTag: '익힘 핵심유형',
          prompt: txt,
          speechText: txt.replace(/<[^>]+>/g, ''),
          inputType: 'keypad',
          unit: sc.unit,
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
      lessonIds: ['2-1-u6-l2', '2-1-u6-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(2, 5);
        const b = rng.int(2, 6);
        const total = a * b;
        return {
          fp: 'u21_6_tbf_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l2',
          sourceTag: '익힘 핵심유형',
          prompt: '□ 안에 알맞은 수를 써넣으세요.<br><span class="prompt-hi">' + a + '의 □배는 ' + total + '입니다.</span>',
          speechText: a + '의 몇 배가 ' + total + '인가요?',
          inputType: 'keypad',
          answer: String(b),
          answerDisplay: b + '배',
          hints: [a + '씩 몇 번 더하면 ' + total + '이 되는지 세어 보세요!', repAdd(a, b) + ' = ' + total, a + '을 ' + b + '번 더했으므로 ' + b + '배예요!'],
          explanation: a + '을 ' + b + '번 더하면 ' + total + '이므로 ' + a + '의 ' + b + '배가 ' + total + '입니다.',
          parentTip: '몇 번 묶어 세었는지 손가락으로 접으며 세면 쉽게 답을 찾을 수 있습니다.'
        };
      }
    },

    /* ======================== LV.3 응용문제 (6종) ======================== */
    {
      id: 'u21_6_lv3_bundle_plus_extra',
      lessonIds: ['2-1-u6-l1', '2-1-u6-l4', '2-1-u6-l5'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          sourceTag: '응용 · 묶음 + 낱개',
          prompt: '접시에 사과가 <b>' + per + '개씩 ' + groups + '묶음</b> 있고, 낱개가 <b>' + extra + '개</b> 더 있습니다. 사과는 모두 몇 개인가요?',
          speechText: per + '개씩 ' + groups + '묶음과 낱개 ' + extra + '개는 모두 몇 개인가요?',
          visual: { type: 'mul-array', groups: groups, perGroup: per, extra: extra, kind: 'apple' },
          inputType: 'keypad',
          unit: '개',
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
      lessonIds: ['2-1-u6-l3', '2-1-u6-l4'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l3',
          sourceTag: '응용 · 곱셈 크기 비교',
          prompt: '두 곱셈식의 크기를 비교하여 ○ 안에 <b>&gt;, =, &lt;</b>를 알맞게 써넣으세요.',
          speechText: a1 + ' 곱하기 ' + b1 + '과 ' + a2 + ' 곱하기 ' + b2 + '의 크기를 비교해 보세요.',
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
      lessonIds: ['2-1-u6-l1', '2-1-u6-l2', '2-1-u6-l4'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const pairs = [
          { n: 12, a1: 2, b1: 6, a2: 3, b2: 4 },
          { n: 12, a1: 4, b1: 3, a2: 6, b2: 2 },
          { n: 18, a1: 2, b1: 9, a2: 3, b2: 6 },
          { n: 20, a1: 4, b1: 5, a2: 2, b2: 10 },
          { n: 24, a1: 3, b1: 8, a2: 4, b2: 6 },
          { n: 16, a1: 2, b1: 8, a2: 4, b2: 4 }
        ];
        const p = rng.pick(pairs);
        return {
          fp: 'u21_6_sp_' + p.n + '_' + p.a1 + '_' + p.a2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l1',
          sourceTag: '응용 · 여러 묶음 방법',
          prompt: '바둑돌 <b>' + p.n + '개</b>를 ' + p.a1 + '개씩 묶으면 ' + p.b1 + '묶음입니다. 이번에는 <b>' + p.a2 + '개씩</b> 묶으면 몇 묶음이 되나요?',
          speechText: '바둑돌 ' + p.n + '개를 ' + p.a2 + '개씩 묶으면 몇 묶음이 되나요?',
          visual: { type: 'formula-card', html: '<b>' + p.a2 + ' ×</b> <span class="inline-blank sm"></span> <b>= ' + p.n + '</b>' },
          inputType: 'keypad',
          unit: '묶음',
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
      lessonIds: ['2-1-u6-l2', '2-1-u6-l5'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l2',
          sourceTag: '응용 · 몇 배 문장제',
          prompt: ko.w(n1, '은/는') + ' 연필을 <b>' + base + '자루</b> 가지고 있고, ' + ko.w(n2, '은/는') + ' ' + n1 + '의 <b>' + mult + '배</b>만큼 가지고 있습니다. 두 사람이 가진 연필은 <b>모두 몇 자루</b>인가요?',
          speechText: base + '자루와 그 ' + mult + '배를 합치면 모두 몇 자루인가요?',
          inputType: 'keypad',
          unit: '자루',
          answer: String(total),
          answerDisplay: total + '자루',
          hints: ['먼저 ' + n2 + '의 연필 수: ' + base + '의 ' + mult + '배 = ' + base + ' × ' + mult + ' = ' + has2 + '자루!', '‘두 사람이 가진 연필 모두’이므로 ' + n1 + '의 연필도 꼭 더해요!', base + ' + ' + has2 + ' = ' + total + '자루예요!'],
          explanation: n2 + '는 ' + base + ' × ' + mult + ' = ' + has2 + '자루이므로 두 사람 합계는 ' + base + ' + ' + has2 + ' = ' + total + '자루입니다.',
          parentTip: n2 + '의 연필(' + has2 + '자루)만 답하지 않고 ' + n1 + '의 연필(' + base + '자루)까지 더하는지 확인해 주세요!'
        };
      }
    },
    {
      id: 'u21_6_lv3_mul_sub_eat',
      lessonIds: ['2-1-u6-l4', '2-1-u6-l5'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          sourceTag: '응용 · 곱셈과 뺄셈',
          prompt: '쿠키가 한 봉지에 <b>' + per + '개씩 ' + boxes + '봉지</b> 있습니다. 그중에서 <b>' + ate + '개</b>를 먹었다면 남은 쿠키는 몇 개인가요?',
          speechText: per + '개씩 ' + boxes + '봉지에서 ' + ate + '개를 먹으면 몇 개가 남나요?',
          inputType: 'keypad',
          unit: '개',
          answer: String(left),
          answerDisplay: left + '개',
          hints: ['먼저 전체 쿠키 개수를 구해요: ' + per + ' × ' + boxes + ' = ' + (per * boxes) + '개!', '전체에서 먹은 ' + ate + '개를 빼요.', (per * boxes) + ' − ' + ate + ' = ' + left + '개예요!'],
          explanation: '전체 ' + per + ' × ' + boxes + ' = ' + (per * boxes) + '개에서 ' + ate + '개를 빼면 ' + left + '개입니다.',
          parentTip: '곱셈으로 전체를 구한 뒤 뺄셈으로 남은 개수를 찾는 2단계 문제입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv3_add_mix_simplify',
      lessonIds: ['2-1-u6-l3'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const a = rng.int(3, 6);
        const b = rng.int(2, 4);
        // a × b + a = a × (b + 1)
        const ans = b + 1;
        return {
          fp: 'u21_6_simp_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l3',
          sourceTag: '응용 · 곱셈식 묶기',
          prompt: '다음 식을 하나의 곱셈식으로 나타냈을 때 <b>□</b> 안에 알맞은 수는 얼마인가요?',
          speechText: a + ' 곱하기 ' + b + ' 더하기 ' + a + '는 ' + a + ' 곱하기 네모일 때 네모는 얼마인가요?',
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

    /* ======================== LV.4 ★심화문제 (5종) ======================== */
    {
      id: 'u21_6_lv4_two_bundles_compare',
      lessonIds: ['2-1-u6-l1', '2-1-u6-l4', '2-1-u6-l5'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          sourceTag: '★심화 · 두 묶음 비교',
          prompt: '지아는 사탕을 <b>' + a1 + '개씩 ' + b1 + '봉지</b> 가지고 있고, 민준이는 <b>' + a2 + '개씩 ' + b2 + '봉지</b> 가지고 있습니다. 지아의 사탕은 민준이의 사탕보다 몇 개 더 많은가요?',
          speechText: a1 + '개씩 ' + b1 + '봉지는 ' + a2 + '개씩 ' + b2 + '봉지보다 몇 개 더 많은가요?',
          inputType: 'keypad',
          unit: '개',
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
      lessonIds: ['2-1-u6-l2', '2-1-u6-l5'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l2',
          sourceTag: '★심화 · 몇 배의 몇 배',
          prompt: '<b>' + base + '의 ' + m1 + '배</b>인 수의 다시 <b>' + m2 + '배</b>는 얼마인가요?',
          speechText: base + '의 ' + m1 + '배의 다시 ' + m2 + '배는 얼마인가요?',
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
      lessonIds: ['2-1-u6-l3', '2-1-u6-l4'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l3',
          sourceTag: '★심화 · 묶음 덜어내기',
          prompt: '<b>' + a + ' × ' + b + '</b>보다 <b>' + (a * subGroups) + ' 작은 수</b>를 하나의 곱셈식으로 나타내면 <b>' + a + ' × □</b>입니다. □ 안에 알맞은 수는 얼마인가요?',
          speechText: a + ' 곱하기 ' + b + '보다 ' + (a * subGroups) + ' 작은 수는 ' + a + ' 곱하기 얼마인가요?',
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
      lessonIds: ['2-1-u6-l1', '2-1-u6-l4', '2-1-u6-l5'],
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
        return {
          fp: 'u21_6_ways_' + it.n,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l1',
          sourceTag: '★심화 · 곱셈식 모두 찾기',
          prompt: '2부터 9까지의 두 수를 곱하여 <b>' + it.n + '</b>이 되는 곱셈식 <b>(앞 수) × (뒤 수)</b>는 모두 몇 가지 만들 수 있나요?<br>(예: 3 × 4와 4 × 3은 서로 다른 식으로 셉니다)',
          speechText: '2부터 9까지의 두 수를 곱해서 ' + it.n + '이 되는 곱셈식은 모두 몇 가지인가요?',
          inputType: 'keypad',
          unit: '가지',
          answer: String(it.cnt),
          answerDisplay: it.cnt + '가지 (' + it.exprs.join(', ') + ')',
          hints: ['앞 수가 2일 때, 3일 때, 4일 때... 차례로 찾아보세요!', it.exprs.join(', ') + '를 찾을 수 있어요!', '모두 ' + it.cnt + '가지예요!'],
          explanation: '곱이 ' + it.n + '이 되는 식은 ' + it.exprs.join(', ') + '로 모두 ' + it.cnt + '가지입니다.',
          parentTip: '앞 수를 작은 수부터 차례대로 대입해 빠뜨리지 않고 모두 찾는 체계적 세기 훈련입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv4_legs_mix',
      lessonIds: ['2-1-u6-l4', '2-1-u6-l5'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const birds = rng.int(2, 5); // 2 legs
        const dogs = rng.int(2, 4);  // 4 legs
        const ans = birds * 2 + dogs * 4;
        return {
          fp: 'u21_6_legs_' + birds + '_' + dogs,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l4',
          sourceTag: '★심화 · 다리 수 합계',
          prompt: '농장에 다리가 2개인 <b>병아리 ' + birds + '마리</b>와 다리가 4개인 <b>강아지 ' + dogs + '마리</b>가 있습니다. 병아리와 강아지의 <b>다리는 모두 몇 개</b>인가요?',
          speechText: '병아리 ' + birds + '마리와 강아지 ' + dogs + '마리의 다리는 모두 몇 개인가요?',
          inputType: 'keypad',
          unit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: ['병아리 ' + birds + '마리의 다리: 2 × ' + birds + ' = ' + (birds * 2) + '개', '강아지 ' + dogs + '마리의 다리: 4 × ' + dogs + ' = ' + (dogs * 4) + '개', (birds * 2) + ' + ' + (dogs * 4) + ' = ' + ans + '개예요!'],
          explanation: '병아리 다리(2 × ' + birds + ' = ' + (birds * 2) + '개) + 강아지 다리(4 × ' + dogs + ' = ' + (dogs * 4) + '개) = ' + ans + '개입니다.',
          parentTip: '두 가지 묶음을 각각 곱셈식으로 구해 합치는 생활 응용 문제입니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-1-u6', templates);
})(window);
