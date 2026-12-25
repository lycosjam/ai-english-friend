/* =========================================================
   grades/g2/bank-2-2-u2.js · 2학년 2학기 2단원 [곱셈구구] 정석 Lv.1~2 (32종)
   - 2022 개정 2-2 교과서(32~61쪽) & 수학익힘(19~38쪽) 10개 전 차시 원형 구성
   - 구조화 분리: 정석 Lv.3~4는 bank-2-2-u2-lv34.js, 변형·오개념·PDF전용은 variants/2-2-u2-*.js
   - 선행 금지: 나눗셈(÷), 두 자리 수 × 한 자리 수, UI 버튼 문구 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  const DAN_LESSONS = ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6'];

  function isDanLesson(lid) {
    return DAN_LESSONS.indexOf(lid) !== -1;
  }

  function getDansForLesson(lid) {
    if (lid === '2-2-u2-l1') return [2];
    if (lid === '2-2-u2-l2') return [5];
    if (lid === '2-2-u2-l3') return [3, 6];
    if (lid === '2-2-u2-l4') return [4, 8];
    if (lid === '2-2-u2-l5') return [7];
    if (lid === '2-2-u2-l6') return [9];
    if (lid === '2-2-u2-l7') return [0, 1];
    return [2, 3, 4, 5, 6, 7, 8, 9];
  }

  function lessonForDan(dan) {
    if (dan === 2) return '2-2-u2-l1';
    if (dan === 5) return '2-2-u2-l2';
    if (dan === 3 || dan === 6) return '2-2-u2-l3';
    if (dan === 4 || dan === 8) return '2-2-u2-l4';
    if (dan === 7) return '2-2-u2-l5';
    if (dan === 9) return '2-2-u2-l6';
    return '2-2-u2-l7';
  }

  function uniqueChoices(rng, correct, candidates) {
    const set = [String(correct)];
    (candidates || []).forEach(function (c) {
      const s = String(c == null ? '' : c).trim();
      if (s && set.indexOf(s) === -1 && set.length < 4) set.push(s);
    });
    return rng.shuffle(set);
  }

  const templates = [
    /* ======================== LV.1 기본·개념 (11종) ======================== */
    {
      id: 'u22_2_lv1_horiz',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l8', '2-2-u2-l10'],
      level: 1,
      family: 'f_mul_calc',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const a = rng.pick(getDansForLesson(isDanLesson(lid) ? lid : ''));
        const b = rng.int(1, 9);
        const ans = a * b;
        return {
          fp: 'u22_2_hz_' + a + 'x' + b,
          lessonId: lid || lessonForDan(a),
          sourceTag: '교과서 기본 · 가로셈',
          prompt: '곱셈구구를 계산해 보세요.',
          visual: { type: 'formula-card', html: '<b>' + a + ' × ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            b > 1 ? (a + ' × ' + (b - 1) + ' = ' + (a * (b - 1)) + '에서 ' + ko.w(a, '을/를') + ' 한 번 더하면 돼요.') : (ko.w(a, '이/가') + ' 1개 있으면 그대로 ' + a + '예요.'),
            a + ' × ' + b + ' = ' + ans + '이에요.'
          ],
          explanation: a + ' × ' + b + ' = ' + ans + '입니다.',
          parentTip: '막히는 식이 나오면 바로 앞 식에 단의 수를 더해 구하는 원리를 함께 확인해 보세요.'
        };
      }
    },
    {
      id: 'u22_2_lv1_vert',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l8', '2-2-u2-l10'],
      level: 1,
      family: 'f_mul_calc',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const a = rng.pick(getDansForLesson(isDanLesson(lid) ? lid : ''));
        const b = rng.int(2, 9);
        const ans = a * b;
        return {
          fp: 'u22_2_vt_' + a + 'x' + b,
          lessonId: lid || lessonForDan(a),
          sourceTag: '교과서 기본 · 세로셈',
          prompt: '세로셈 곱셈을 계산해 보세요.',
          visual: { type: 'vertical-mul', a: a, b: b },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '세로셈도 가로셈 ' + a + ' × ' + ko.w(b, '과/와') + ' 똑같아요.',
            a + ' × ' + b + ' = ' + ans + '이에요.'
          ],
          explanation: a + ' × ' + b + ' = ' + ans + '입니다.',
          parentTip: '세로셈 답을 쓸 때 십의 자리와 일의 자리 줄을 맞추어 적는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u22_2_lv1_array_pic',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l9'],
      level: 1,
      family: 'f_mul_pic',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const items = [
          { kind: 'apple', name: '사과', unit: '개' },
          { kind: 'star', name: '별 스티커', unit: '개' },
          { kind: 'candy', name: '사탕', unit: '개' },
          { kind: 'ball', name: '공', unit: '개' }
        ];
        const it = rng.pick(items);
        const per = isDanLesson(lid) ? rng.pick(getDansForLesson(lid)) : rng.pick([2, 3, 4, 5, 6]);
        const groups = per >= 8 ? rng.int(2, 4) : rng.int(2, 6);
        const ans = per * groups;
        return {
          fp: 'u22_2_arr_' + per + 'x' + groups + '_' + it.kind,
          lessonId: lid || lessonForDan(per),
          sourceTag: '교과서 개념 · 묶음 그림',
          prompt: '그림을 보고 ' + ko.w(it.name, '은/는') + ' 모두 몇 ' + it.unit + '인지 구해 보세요.',
          visual: { type: 'mul-array', perGroup: per, groups: groups, kind: it.kind },
          inputType: 'keypad',
          answerUnit: it.unit,
          answer: String(ans),
          answerDisplay: ans + it.unit + ' (' + per + '×' + groups + '=' + ans + ')',
          hints: [
            per + '개씩 ' + groups + '묶음이므로 ' + per + ' × ' + groups + '이에요.',
            per + ' × ' + groups + ' = ' + ans + it.unit + '이에요.'
          ],
          explanation: per + '개씩 ' + groups + '묶음이므로 ' + per + ' × ' + groups + ' = ' + ans + '(' + it.unit + ')입니다.',
          parentTip: '‘(한 묶음의 수) × (묶음 수)’ 순서로 식을 먼저 말해 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_2_lv1_jump_line',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l8'],
      level: 1,
      family: 'f_mul_line',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const dan = isDanLesson(lid) ? rng.pick(getDansForLesson(lid)) : rng.pick([3, 4, 6, 7, 8, 9]);
        const hops = rng.int(4, 6);
        const ticks = [];
        const jumps = [];
        for (let i = 0; i <= hops; i++) {
          ticks.push(i === hops ? { blank: true, highlight: true, placeholder: '□' } : { label: String(dan * i) });
          if (i < hops) jumps.push({ fromIdx: i, toIdx: i + 1, label: '+' + dan });
        }
        const ans = dan * hops;
        return {
          fp: 'u22_2_jmp_' + dan + 'x' + hops,
          lessonId: lid || lessonForDan(dan),
          sourceTag: '익힘 원형 · 수직선 뛰어 세기',
          prompt: '수직선에서 <b>' + dan + '씩 ' + hops + '번</b> 뛰어 센 수(' + dan + ' × ' + hops + ')는 얼마인가요?',
          visual: { type: 'number-line', ticks: ticks, jumps: jumps },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['바로 앞 눈금 ' + (dan * (hops - 1)) + '에서 ' + ko.w(dan, '을/를') + ' 더하면 돼요.', dan + ' × ' + hops + ' = ' + ans + '이에요.'],
          explanation: dan + '씩 ' + hops + '번 뛰어 세면 ' + dan + ' × ' + hops + ' = ' + ans + '입니다.',
          parentTip: '익힘 24·28·30쪽 수직선 뛰어 세기 원형입니다.'
        };
      }
    },
    {
      id: 'u22_2_lv1_dan_step',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l8'],
      level: 1,
      family: 'f_dan_step',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const dan = rng.pick(getDansForLesson(isDanLesson(lid) ? lid : ''));
        const k = rng.int(2, 8);
        const prev = dan * k;
        const ans = dan * (k + 1);
        return {
          fp: 'u22_2_step_' + dan + '_' + k,
          lessonId: lid || lessonForDan(dan),
          sourceTag: '교과서 원리 · +단수',
          prompt: '<b>' + dan + ' × ' + k + ' = ' + prev + '</b>을 이용하여 <b>' + dan + ' × ' + (k + 1) + '</b>의 값을 구해 보세요.',
          visual: {
            type: 'formula-card',
            html: '<b>' + dan + ' × ' + (k + 1) + ' = ' + prev + ' + ' + dan + ' =</b> <span class="inline-blank sm"></span>'
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [dan + '단은 곱하는 수가 1 커질 때마다 ' + dan + '만큼 커져요.', prev + ' + ' + dan + ' = ' + ans + '이에요.'],
          explanation: dan + ' × ' + (k + 1) + '은 ' + dan + ' × ' + k + '(= ' + prev + ')보다 ' + dan + '만큼 더 크므로 ' + ans + '입니다.',
          parentTip: '곱셈구구는 앞 식에 단의 수를 더해 구하는 누적 원리가 핵심입니다.'
        };
      }
    },
    {
      id: 'u22_2_lv1_write_mul_eq',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l9', '2-2-u2-l10'],
      level: 1,
      family: 'f_mul_eq',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const per = rng.pick(getDansForLesson(isDanLesson(lid) ? lid : ''));
        const groups = per >= 8 ? rng.int(2, 4) : rng.int(2, 6);
        const total = per * groups;
        const kind = rng.pick(['apple', 'candy', 'star', 'ball']);
        const ans = per + '×' + groups + '=' + total;
        return {
          fp: 'u22_2_wmeq_' + per + '_' + groups + '_' + kind,
          lessonId: lid || lessonForDan(per),
          sourceTag: '교과서 원형 · 곱셈식 직접 쓰기',
          prompt: '한 접시에 <b>' + per + '개씩 ' + groups + '묶음</b> 있습니다. 전체 개수를 구하는 <b>곱셈식</b>을 직접 써 보세요.',
          visual: { type: 'mul-array', groups: groups, perGroup: per, kind: kind },
          inputType: 'equation',
          ops: ['×', '='],
          maxLen: 12,
          answer: ans,
          acceptAnswers: [ans],
          answerDisplay: per + ' × ' + groups + ' = ' + total,
          hints: [per + '개씩 ' + groups + '묶음이므로 ' + per + ' × ' + groups + ' 순서로 써요.', '전체는 ' + total + '개예요.'],
          explanation: per + '개씩 ' + groups + '묶음이므로 곱셈식은 ' + per + ' × ' + groups + ' = ' + total + '입니다.',
          parentTip: '그림을 보고 (한 묶음 수) × (묶음 수) = (전체 수) 순서로 쓰게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_2_lv1_grid_split_step',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4'],
      level: 1,
      family: 'f_grid_split',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const dan = rng.pick(getDansForLesson(isDanLesson(lid) ? lid : '2-2-u2-l1'));
        const k = rng.int(2, 4);
        const total = dan * (k + 1);
        return {
          fp: 'u22_2_gss_' + dan + '_' + k,
          lessonId: lid || lessonForDan(dan),
          sourceTag: '교과서 원형 · 한 줄 늘어날 때',
          prompt: '그림은 <b>' + dan + ' × ' + k + '</b>에서 <b>1줄</b>이 더 늘어난 모습입니다. <b>㉠(늘어난 수)</b>와 <b>㉡(전체 수)</b>를 써넣으세요.',
          visual: {
            type: 'mul-grid-array',
            mode: 'grid',
            rows: k + 1,
            cols: dan,
            kind: dan === 2 ? 'ball' : (dan === 5 ? 'apple' : 'cookie'),
            splitAtRow: k,
            splitLabelA: dan + '×' + k,
            splitLabelB: '+㉠',
            title: dan + ' × ' + (k + 1) + ' 알아보기'
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'add', label: '㉠ 늘어난 수', maxLen: 1 },
            { id: 'tot', label: '㉡ 전체 수', maxLen: 2 }
          ],
          answer: [String(dan), String(total)],
          answerDisplay: '㉠ ' + dan + ', ㉡ ' + total,
          hints: [
            '아래에 새로 늘어난 주황 줄에는 ' + dan + '개가 있어요.',
            dan + ' × ' + k + ' = ' + (dan * k) + '에 ' + ko.w(dan, '을/를') + ' 더하면 ' + total + '이에요.'
          ],
          explanation: '1줄이 늘어날 때마다 ' + dan + '개씩 많아지므로 ㉠ = ' + dan + ', ㉡ = ' + total + '입니다.',
          parentTip: '교과서 36·38·40·44쪽 1번의 ‘한 묶음 늘어날 때마다 단수만큼 증가’ 원리를 배열로 확인합니다.'
        };
      }
    },
    {
      id: 'u22_2_lv1_one_zero',
      lessonIds: ['2-2-u2-l7'],
      level: 1,
      family: 'f_zero_one',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const isZero = rng.chance(0.55);
        const n = rng.int(2, 9);
        const flip = rng.bool();
        const a = isZero ? (flip ? n : 0) : (flip ? n : 1);
        const b = isZero ? (flip ? 0 : n) : (flip ? 1 : n);
        const ans = a * b;
        return {
          fp: 'u22_2_10_' + a + 'x' + b,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l7',
          sourceTag: '교과서 기본 · 1단과 0의 곱',
          prompt: (isZero ? '0의 곱' : '1단 곱셈구구') + '을 계산해 보세요.',
          visual: { type: 'formula-card', html: '<b>' + a + ' × ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [isZero ? '어떤 수와 0의 곱은 언제나 0이에요.' : '어떤 수와 1의 곱은 그 수 그대로예요.', a + ' × ' + b + ' = ' + ans + '이에요.'],
          explanation: isZero ? ('어떤 수와 0의 곱은 항상 0이므로 ' + a + ' × ' + b + ' = 0입니다.') : ('어떤 수와 1의 곱은 그 수 자신이므로 ' + a + ' × ' + b + ' = ' + n + '입니다.'),
          parentTip: '7×0=7 또는 7×1=1로 헷갈리지 않는지 꼭 점검해 주세요.'
        };
      }
    },
    {
      id: 'u22_2_lv1_l7_word_basic',
      lessonIds: ['2-2-u2-l7'],
      level: 1,
      family: 'f_zero_one_pic',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const isZero = rng.bool();
        const trays = rng.int(3, 8);
        const ans = isZero ? 0 : trays;
        const item = rng.pick([{ name: '사과', kind: 'apple' }, { name: '별 스티커', kind: 'star' }, { name: '사탕', kind: 'candy' }]);
        return {
          fp: 'u22_2_l7w_' + (isZero ? 'z_' : 'o_') + trays + '_' + item.kind,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l7',
          sourceTag: '교과서 개념 · 빈 접시·1개 접시',
          prompt: '접시 <b>' + trays + '개</b>에 ' + ko.w(item.name, '이/가') + ' <b>' + (isZero ? '0개씩' : '1개씩') + '</b> 놓여 있습니다. 모두 몇 개일까요?',
          visual: { type: 'mul-array', groups: trays, perGroup: isZero ? 0 : 1, kind: item.kind },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: ['곱셈식으로 쓰면 ' + (isZero ? ('0 × ' + trays) : ('1 × ' + trays)) + '이에요.', '정답은 ' + ans + '개예요.'],
          explanation: (isZero ? ('0 × ' + trays + ' = 0') : ('1 × ' + trays + ' = ' + trays)) + '이므로 ' + ans + '개입니다.',
          parentTip: '접시가 여러 개라도 비어 있으면 전체는 0개임을 그림으로 익혀 주세요.'
        };
      }
    },
    {
      id: 'u22_2_lv1_l7_one_table',
      lessonIds: ['2-2-u2-l7'],
      level: 1,
      family: 'f_one_table',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const ns = rng.shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3).sort(function (a, b) { return a - b; });
        return {
          fp: 'u22_2_1tbl_' + ns.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l7',
          sourceTag: '익힘 원형 · × 1 표 채우기',
          prompt: '표의 빈칸 <b>㉠, ㉡, ㉢</b>에 알맞은 수를 각각 써넣으세요.',
          visual: {
            type: 'info-table',
            headers: ['× 1', String(ns[0]), String(ns[1]), String(ns[2])],
            rows: [['결과', '㉠', '㉡', '㉢']]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 1 },
            { id: 'b', label: '㉡', maxLen: 1 },
            { id: 'c', label: '㉢', maxLen: 1 }
          ],
          answer: ns.map(String),
          answerDisplay: '㉠ ' + ns[0] + ', ㉡ ' + ns[1] + ', ㉢ ' + ns[2],
          hints: ['어떤 수에 1을 곱하면 그 수 그대로 나와요.', ns.join(', ') + '이에요.'],
          explanation: ns[0] + '×1=' + ns[0] + ', ' + ns[1] + '×1=' + ns[1] + ', ' + ns[2] + '×1=' + ns[2] + '입니다.',
          parentTip: '익힘 32쪽 2번 원형입니다.'
        };
      }
    },
    {
      id: 'u22_2_lv1_l8_commute_balance',
      lessonIds: ['2-2-u2-l8', '2-2-u2-l10'],
      level: 1,
      family: 'f_commute',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(2, 9);
        const b = rng.pick([2, 3, 4, 5, 6, 7, 8, 9].filter(function (x) { return x !== a; }));
        return {
          fp: 'u22_2_cb_' + a + 'x' + b,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l8',
          sourceTag: '교과서 원리 · 순서 바꿔 곱하기',
          prompt: '양팔저울이 수평을 이루도록 <b>□</b> 안에 알맞은 수를 써넣으세요.',
          visual: { type: 'expr-balance', left: a + ' × ' + b, right: b + ' × □', tilt: 'even', centerMark: '=' },
          inputType: 'keypad',
          answer: String(a),
          answerDisplay: String(a) + ' (' + (a * b) + ')',
          hints: ['두 수의 순서를 바꾸어 곱해도 곱은 똑같아요.', '□ = ' + a + '이에요.'],
          explanation: a + ' × ' + b + ' = ' + b + ' × ' + a + ' = ' + (a * b) + '이므로 □ = ' + a + '입니다.',
          parentTip: '곱셈표의 대칭성(교환법칙)을 저울 균형으로 직관적으로 익혀 주세요.'
        };
      }
    },

    /* ======================== LV.2 핵심 유형 (21종) ======================== */
    {
      id: 'u22_2_lv2_find_box',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l8', '2-2-u2-l10'],
      level: 2,
      family: 'f_mul_box',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const dan = rng.pick(getDansForLesson(isDanLesson(lid) ? lid : ''));
        const other = rng.int(2, 9);
        const hideLeft = isDanLesson(lid) ? false : rng.chance(0.45);
        const a = hideLeft ? other : dan;
        const b = hideLeft ? dan : other;
        const prod = a * b;
        const ans = hideLeft ? a : b;
        const html = hideLeft
          ? ('<span class="inline-blank sm"></span> <b>× ' + b + ' = ' + prod + '</b>')
          : ('<b>' + a + ' ×</b> <span class="inline-blank sm"></span> <b>= ' + prod + '</b>');
        return {
          fp: 'u22_2_box_' + a + '_' + b + '_' + (hideLeft ? 'l' : 'r'),
          lessonId: lid || lessonForDan(dan),
          sourceTag: '익힘 핵심유형 · 빈칸 □ 찾기',
          prompt: '□ 안에 알맞은 수를 써넣으세요.',
          visual: { type: 'formula-card', html: html },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [dan + '단에서 곱이 ' + ko.w(prod, '이/가') + ' 되는 식을 찾아요.', a + ' × ' + b + ' = ' + prod + '이므로 □ = ' + ans + '이에요.'],
          explanation: a + ' × ' + b + ' = ' + prod + '이므로 □는 ' + ans + '입니다.',
          parentTip: '곱셈구구 □ 찾기는 3학년 나눗셈의 직접적인 기초입니다.'
        };
      }
    },
    {
      id: 'u22_2_lv2_compare_mul',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l8'],
      level: 2,
      family: 'f_mul_cmp',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        if (isDanLesson(lid)) {
          const dan = rng.pick(getDansForLesson(lid));
          const b = rng.int(2, 9);
          const prod = dan * b;
          const target = Math.max(2, prod + rng.pick([-3, -2, -1, 0, 1, 2, 3]));
          const ans = prod > target ? '>' : (prod < target ? '<' : '=');
          return {
            fp: 'u22_2_cmpd_' + dan + 'x' + b + '_' + target,
            lessonId: lid,
            sourceTag: '익힘 핵심유형 · 크기 비교',
            prompt: '곱셈식의 값과 수의 크기를 비교하여 ○ 안에 <b>&gt;, =, &lt;</b>를 알맞게 써넣으세요.',
            visual: { type: 'compare-box', left: dan + ' × ' + b, right: String(target) },
            inputType: 'compare',
            answer: ans,
            answerDisplay: ans + ' (' + prod + ' ' + ans + ' ' + target + ')',
            hints: ['왼쪽 ' + dan + ' × ' + b + ' = ' + prod + '이에요.', prod + ' ' + ans + ' ' + target + '이므로 ' + ans + '예요.'],
            explanation: dan + ' × ' + b + ' = ' + prod + '이고 ' + prod + ' ' + ans + ' ' + target + '이므로 ' + ans + '입니다.',
            parentTip: '식 아래에 계산 값을 작게 적어 둔 뒤 비교하면 실수가 줄어듭니다.'
          };
        }
        const eqPairs = [[2, 6, 3, 4], [3, 6, 2, 9], [3, 8, 4, 6], [4, 9, 6, 6]];
        const p = rng.chance(0.3) ? rng.pick(eqPairs) : [rng.int(2, 9), rng.int(2, 9), rng.int(2, 9), rng.int(2, 9)];
        const v1 = p[0] * p[1], v2 = p[2] * p[3];
        const ans = v1 > v2 ? '>' : (v1 < v2 ? '<' : '=');
        return {
          fp: 'u22_2_cmp_' + p[0] + 'x' + p[1] + '_' + p[2] + 'x' + p[3],
          lessonId: lid || '2-2-u2-l8',
          sourceTag: '익힘 핵심유형 · 두 곱셈 비교',
          prompt: '두 곱셈의 크기를 비교하여 ○ 안에 <b>&gt;, =, &lt;</b>를 알맞게 써넣으세요.',
          visual: { type: 'compare-box', left: p[0] + ' × ' + p[1], right: p[2] + ' × ' + p[3] },
          inputType: 'compare',
          answer: ans,
          answerDisplay: ans + ' (' + v1 + ' ' + ans + ' ' + v2 + ')',
          hints: ['왼쪽 = ' + v1 + ', 오른쪽 = ' + v2 + '이에요.', v1 + ' ' + ans + ' ' + v2 + '이므로 ' + ans + '예요.'],
          explanation: p[0] + ' × ' + p[1] + ' = ' + v1 + ', ' + p[2] + ' × ' + p[3] + ' = ' + v2 + '이므로 ' + ans + '입니다.',
          parentTip: '식이 달라도 곱이 같은(=) 짝도 함께 익혀 주세요.'
        };
      }
    },
    {
      id: 'u22_2_lv2_word_1step',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l9'],
      level: 2,
      family: 'f_word_1step',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const map = {
          2: { text: '젓가락이 한 쌍에 <b>2개씩</b> 놓여 있습니다. <b>{b}쌍</b>이면 모두 몇 개인가요?', unit: '개', h1: '1쌍', h2: '쌍 수', v1: '2개', sfx: '쌍' },
          3: { text: '세발자전거 한 대에 바퀴가 <b>3개</b> 있습니다. <b>{b}대</b>의 바퀴는 모두 몇 개인가요?', unit: '개', h1: '1대당', h2: '대 수', v1: '3개', sfx: '대' },
          4: { text: '의자 한 개에 다리가 <b>4개</b> 있습니다. 의자 <b>{b}개</b>의 다리는 모두 몇 개인가요?', unit: '개', h1: '1개당', h2: '의자 수', v1: '4개', sfx: '개' },
          5: { text: '장갑 한 짝에 손가락이 <b>5개</b> 있습니다. 장갑 <b>{b}짝</b>의 손가락은 모두 몇 개인가요?', unit: '개', h1: '1짝당', h2: '짝 수', v1: '5개', sfx: '짝' },
          6: { text: '개미 한 마리의 다리는 <b>6개</b>입니다. 개미 <b>{b}마리</b>의 다리는 모두 몇 개인가요?', unit: '개', h1: '1마리', h2: '마리 수', v1: '6개', sfx: '마리' },
          7: { text: '일주일은 <b>7일</b>입니다. <b>{b}주일</b>은 모두 며칠인가요?', unit: '일', h1: '1주일', h2: '기간', v1: '7일', sfx: '주일' },
          8: { text: '문어 한 마리의 다리는 <b>8개</b>입니다. 문어 <b>{b}마리</b>의 다리는 모두 몇 개인가요?', unit: '개', h1: '1마리', h2: '마리 수', v1: '8개', sfx: '마리' },
          9: { text: '야구 한 팀은 <b>9명</b>입니다. <b>{b}팀</b>의 선수는 모두 몇 명인가요?', unit: '명', h1: '1팀당', h2: '팀 수', v1: '9명', sfx: '팀' }
        };
        const a = rng.pick(getDansForLesson(isDanLesson(lid) ? lid : ''));
        const b = rng.int(2, 9);
        const sc = map[a];
        const ans = a * b;
        return {
          fp: 'u22_2_w1_' + a + 'x' + b,
          lessonId: lid || lessonForDan(a),
          sourceTag: '익힘 핵심유형 · 생활 문장제',
          prompt: sc.text.replace('{b}', b),
          visual: { type: 'info-table', headers: [sc.h1, sc.h2, '전체'], rows: [[sc.v1, b + sc.sfx, '?']] },
          inputType: 'keypad',
          answerUnit: sc.unit,
          answer: String(ans),
          answerDisplay: ans + sc.unit,
          hints: [a + '씩 ' + b + '묶음이므로 ' + a + ' × ' + ko.w(b, '을/를') + ' 세워요.', a + ' × ' + b + ' = ' + ans + sc.unit + '이에요.'],
          explanation: a + ' × ' + b + ' = ' + ans + '이므로 ' + ans + sc.unit + '입니다.',
          parentTip: '생활 속 단별 대표 소재로 곱셈식을 자연스럽게 세워 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_2_lv2_multi_step_diff_slot',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6'],
      level: 2,
      family: 'f_dan_step_diff',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = (ctx && ctx.lessonId) || '2-2-u2-l3';
        const d = rng.pick(getDansForLesson(isDanLesson(lid) ? lid : ''));
        const m = rng.pick([2, 3]);
        const k = rng.int(2, 9 - m);
        const diff = d * m;
        return {
          fp: 'u22_2_msd_' + d + '_' + k + '_' + m,
          lessonId: lid,
          sourceTag: '교과서 원형 · 몇 묶음 차이',
          prompt: '<b>' + d + ' × ' + (k + m) + '</b>' + ko.j(k + m, '은/는') + ' <b>' + d + ' × ' + k + '</b>보다 ' + d + '씩 <b>㉠묶음</b> 더 많으므로 <b>㉡</b>만큼 더 큽니다.',
          visual: { type: 'formula-card', html: '<b>' + d + ' × ' + (k + m) + ' = ' + d + ' × ' + k + ' +</b> <span class="inline-blank sm"></span>' },
          inputType: 'multi-slot',
          slots: [
            { id: 'm', label: '㉠ 몇 묶음', maxLen: 1 },
            { id: 'diff', label: '㉡ 더 큰 수', maxLen: 2 }
          ],
          answer: [String(m), String(diff)],
          answerDisplay: '㉠ ' + m + '묶음, ㉡ ' + diff,
          hints: [(k + m) + ' − ' + k + ' = ' + m + '묶음이에요.', d + ' × ' + m + ' = ' + diff + '만큼 더 커요.'],
          explanation: (k + m) + ' − ' + k + ' = ' + m + '이므로 ' + d + '씩 ' + m + '묶음(' + diff + ')만큼 더 큽니다.',
          parentTip: '곱하는 수의 차이를 묶음 수 차이로 연결하는 원리 문항입니다.'
        };
      }
    },
    {
      id: 'u22_2_lv2_dan_complete_2slots',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6'],
      level: 2,
      family: 'f_dan_complete',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const lid = (ctx && ctx.lessonId) || '2-2-u2-l1';
        const dan = rng.pick(getDansForLesson(isDanLesson(lid) ? lid : ''));
        const kStart = rng.int(2, 5);
        const ks = [kStart, kStart + 1, kStart + 2, kStart + 3];
        const a1 = dan * ks[1];
        const a2 = dan * ks[3];
        return {
          fp: 'u22_2_dc2_' + dan + '_' + kStart,
          lessonId: lid,
          sourceTag: '교과서 원형 · 단 완성하기',
          prompt: '<b>' + dan + '단 곱셈구구</b>의 빈칸 <b>㉠, ㉡</b>에 알맞은 수를 써넣으세요.',
          visual: {
            type: 'info-table',
            headers: ks.map(function (k) { return dan + ' × ' + k; }),
            rows: [[String(dan * ks[0]), '㉠', String(dan * ks[2]), '㉡']]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 2 },
            { id: 'b', label: '㉡', maxLen: 2 }
          ],
          answer: [String(a1), String(a2)],
          answerDisplay: '㉠ ' + a1 + ', ㉡ ' + a2,
          hints: [dan + '씩 커지는 규칙으로 빈칸을 채워 보세요.', '㉠ = ' + a1 + ', ㉡ = ' + a2 + '이에요.'],
          explanation: dan + ' × ' + ks[1] + ' = ' + a1 + ', ' + dan + ' × ' + ks[3] + ' = ' + a2 + '입니다.',
          parentTip: '교과서 37·39·41·45·49·51쪽 3번 곱셈구구 완성하기 원형입니다.'
        };
      }
    },
    {
      id: 'u22_2_lv2_dan2_double_ctx',
      lessonIds: ['2-2-u2-l1'],
      level: 2,
      family: 'f_dan2_ctx',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const cnt = rng.int(4, 9);
        const ans = 2 * cnt;
        const sc = rng.pick([
          { item: '체험 안경', part: '렌즈', unit: '개' },
          { item: '운동화', part: '신발 짝', unit: '짝' },
          { item: '로봇', part: '바퀴', unit: '개' }
        ]);
        return {
          fp: 'u22_2_d2c_' + cnt + '_' + sc.item.slice(0, 2),
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l1',
          sourceTag: '익힘 원형 · 2단 상황',
          prompt: sc.item + ' 1개에 ' + ko.w(sc.part, '이/가') + ' <b>2개씩</b> 필요합니다. ' + sc.item + ' <b>' + cnt + '개</b>를 만들려면 필요한 ' + ko.w(sc.part, '은/는') + ' 모두 몇 ' + sc.unit + '인가요?',
          visual: { type: 'info-table', headers: [sc.item + ' 1개', '만들 개수', '필요한 수'], rows: [['2' + sc.unit, cnt + '개', '?']] },
          inputType: 'keypad',
          answerUnit: sc.unit,
          answer: String(ans),
          answerDisplay: ans + sc.unit + ' (2×' + cnt + '=' + ans + ')',
          hints: ['2단 곱셈구구 2 × ' + ko.w(cnt, '을/를') + ' 구해요.', '2 × ' + cnt + ' = ' + ans + sc.unit + '이에요.'],
          explanation: '2 × ' + cnt + ' = ' + ans + '이므로 ' + ans + sc.unit + ' 필요합니다.',
          parentTip: '익힘 21쪽 4번(체험 안경 렌즈 수) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_2_lv2_dan5_ones_pattern',
      lessonIds: ['2-2-u2-l2'],
      level: 2,
      family: 'f_dan_rule',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const k = rng.pick([5, 6, 7, 8, 9]);
        const isOdd = k % 2 === 1;
        const ans = isOdd ? '5' : '0';
        return {
          fp: 'u22_2_d5o_' + k,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l2',
          sourceTag: '익힘 원리 · 5단 끝자리',
          prompt: '5단 곱셈구구의 일의 자리 숫자는 항상 <b>5와 0</b>이 번갈아 나타납니다. <b>5 × ' + k + '</b>의 일의 자리 숫자는 무엇인가요?',
          visual: { type: 'formula-card', html: '<b>5×1=5, 5×2=10, 5×3=15, 5×4=20 …</b><br/><b>5 × ' + k + '</b>의 일의 자리 = <span class="inline-blank sm"></span>' },
          inputType: 'choice',
          choices: ['0', '2', '5', '8'],
          answer: ans,
          answerDisplay: ans + ' (5×' + k + '=' + (5 * k) + ')',
          hints: ['5×1(5), 5×2(10), 5×3(15)… 홀수를 곱하면 끝이 5, 짝수를 곱하면 끝이 0이에요.', '정답은 ' + ans + '이에요.'],
          explanation: '5 × ' + k + ' = ' + (5 * k) + '이므로 일의 자리 숫자는 ' + ans + '입니다.',
          parentTip: '5단 끝자리(5, 0) 규칙을 알면 검산이 매우 빨라집니다.'
        };
      }
    },
    {
      id: 'u22_2_lv2_double_dan_36_48',
      lessonIds: ['2-2-u2-l3', '2-2-u2-l4'],
      level: 2,
      family: 'f_double_dan',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const pair = lid === '2-2-u2-l3' ? [3, 6] : (lid === '2-2-u2-l4' ? [4, 8] : rng.pick([[3, 6], [4, 8]]));
        const k = rng.int(2, 9);
        const sm = pair[0] * k;
        const bg = pair[1] * k;
        return {
          fp: 'u22_2_dbl_' + pair[0] + '_' + k,
          lessonId: pair[0] === 3 ? '2-2-u2-l3' : '2-2-u2-l4',
          sourceTag: '익힘 핵심유형 · 2배 관계',
          prompt: '<b>' + pair[0] + ' × ' + k + ' = ' + sm + '</b>입니다. ' + pair[1] + '단은 ' + pair[0] + '단의 2배임을 이용해 <b>' + pair[1] + ' × ' + k + '</b>을 구해 보세요.',
          visual: { type: 'formula-card', html: '<b>' + pair[0] + ' × ' + k + ' = ' + sm + '</b> &nbsp;➜&nbsp; <b>' + pair[1] + ' × ' + k + ' =</b> <span class="inline-blank sm"></span>' },
          inputType: 'keypad',
          answer: String(bg),
          answerDisplay: String(bg),
          hints: [ko.w(sm, '을/를') + ' 두 번 더하면(' + sm + ' + ' + sm + ') 돼요.', sm + ' + ' + sm + ' = ' + bg + '이에요.'],
          explanation: pair[1] + ' × ' + ko.w(k, '은/는') + ' ' + pair[0] + ' × ' + k + '(= ' + sm + ')의 2배이므로 ' + bg + '입니다.',
          parentTip: '3·6단과 4·8단을 한 차시로 묶어 가르치는 이유인 2배 관계를 익혀 주세요.'
        };
      }
    },
    {
      id: 'u22_2_lv2_36_48_pair_slot',
      lessonIds: ['2-2-u2-l3', '2-2-u2-l4'],
      level: 2,
      family: 'f_double_dan_nl',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const lid = (ctx && ctx.lessonId) || '2-2-u2-l4';
        const base = lid === '2-2-u2-l3' ? 3 : 4;
        const dbl = base * 2;
        const k = rng.int(2, 4);
        const prod = dbl * k;
        const ticks = [
          { label: '0' },
          { blank: true, placeholder: '㉠' },
          { label: String(dbl * 2) },
          { blank: true, placeholder: '㉡', highlight: true }
        ];
        const jumps = [
          { fromIdx: 0, toIdx: 1, label: base + '×2' },
          { fromIdx: 1, toIdx: 3, label: '+' + (dbl * (k - 1)) }
        ];
        return {
          fp: 'u22_2_pnl_' + base + '_' + k,
          lessonId: lid,
          sourceTag: '익힘 원형 · 2배 수직선',
          prompt: '<b>' + base + ' × ' + (2 * k) + ' = ' + dbl + ' × ' + k + '</b> 관계를 보고 수직선의 <b>㉠, ㉡</b>에 알맞은 수를 써넣으세요.',
          visual: { type: 'number-line', ticks: ticks, jumps: jumps },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 2 },
            { id: 'b', label: '㉡', maxLen: 2 }
          ],
          answer: [String(dbl), String(prod)],
          answerDisplay: '㉠ ' + dbl + ', ㉡ ' + prod,
          hints: [base + ' × 2 = ' + dbl + '이므로 ㉠ = ' + dbl + '이에요.', dbl + ' × ' + k + ' = ' + prod + '이므로 ㉡ = ' + prod + '이에요.'],
          explanation: '㉠ = ' + dbl + ', ㉡ = ' + prod + '입니다.',
          parentTip: '익힘 27쪽 5번(4단·8단 수직선) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_2_lv2_grid_flip_6x5_8x5',
      lessonIds: ['2-2-u2-l3', '2-2-u2-l4'],
      level: 2,
      family: 'f_grid_flip',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const dan = lid === '2-2-u2-l3' ? 6 : (lid === '2-2-u2-l4' ? 8 : rng.pick([6, 8]));
        const k = 5;
        const ans = dan * k;
        return {
          fp: 'u22_2_gfl_' + dan,
          lessonId: lid || (dan === 6 ? '2-2-u2-l3' : '2-2-u2-l4'),
          sourceTag: '교과서 원형 · 5단으로 바꿔 풀기',
          prompt: '<b>' + dan + ' × 5</b> 그림을 세로로 묶어 <b>5 × ' + dan + '</b>으로 생각하여 계산했습니다. <b>㉠(바뀐 식의 뒤 수)</b>와 <b>㉡(전체)</b>를 써넣으세요.',
          visual: {
            type: 'mul-grid-array',
            mode: 'grid',
            rows: k,
            cols: dan,
            kind: 'star',
            groupBy: 'col',
            title: dan + '개씩 5줄 → 5개씩 ㉠줄'
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'c', label: '㉠', maxLen: 1 },
            { id: 't', label: '㉡', maxLen: 2 }
          ],
          answer: [String(dan), String(ans)],
          answerDisplay: '㉠ ' + dan + ', ㉡ ' + ans,
          hints: ['세로로 묶으면 5개씩 모두 ' + dan + '줄이에요.', '5 × ' + dan + ' = ' + ans + '이에요.'],
          explanation: dan + ' × 5 = 5 × ' + dan + ' = ' + ans + '이므로 ㉠ = ' + dan + ', ㉡ = ' + ans + '입니다.',
          parentTip: '교과서 42·46쪽처럼 어려운 6·8단도 익숙한 5단으로 방향을 바꾸어 쉽게 구할 수 있습니다.'
        };
      }
    },
    {
      id: 'u22_2_lv2_grid25_48_overlap',
      lessonIds: ['2-2-u2-l4'],
      level: 2,
      family: 'f_grid25_48',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const askCount = rng.bool();
        const rows = [];
        for (let r = 0; r < 5; r++) {
          const row = [];
          for (let c = 0; c < 5; c++) {
            const v = r * 5 + c + 1;
            if (v % 8 === 0) row.push({ val: v, hl: 'pink' });
            else if (v % 4 === 0) row.push({ val: v, hl: 'blue' });
            else row.push(v);
          }
          rows.push(row);
        }
        if (askCount) {
          return {
            fp: 'u22_2_g25_cnt',
            lessonId: (ctx && ctx.lessonId) || '2-2-u2-l4',
            sourceTag: '익힘 원형 · 4단·8단 겹치는 수',
            prompt: '1부터 25까지의 수 배열표에서 <b>4단</b> 곱셈구구(파랑·분홍)와 <b>8단</b> 곱셈구구(분홍)에 <b>모두 들어 있는 수</b>는 몇 개인가요?',
            visual: {
              type: 'number-grid-chart',
              title: '1 ~ 25 수 배열표 (4단·8단 표시)',
              cols: 5,
              rows: rows,
              caption: '분홍 칸이 4단과 8단에 모두 있는 수예요.'
            },
            inputType: 'keypad',
            answerUnit: '개',
            answer: '3',
            answerDisplay: '3개 (8, 16, 24)',
            hints: ['8단 값인 8, 16, 24가 모두 4단에도 들어 있어요.', '분홍색 칸은 모두 3개예요.'],
            explanation: '1~25 중 4단과 8단에 모두 있는 수는 8, 16, 24로 모두 3개입니다.',
            parentTip: '익힘 26쪽 3번 원형입니다. 8단의 모든 값은 4단에도 포함됨을 눈으로 확인해 주세요.'
          };
        }
        return {
          fp: 'u22_2_g25_only4',
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l4',
          sourceTag: '익힘 원형 · 4단만 있는 수',
          prompt: '1부터 25까지의 수 배열표에서 <b>4단에는 있지만 8단에는 없는 수</b>는 모두 몇 개인가요?',
          visual: {
            type: 'number-grid-chart',
            title: '1 ~ 25 수 배열표 (4단·8단 표시)',
            cols: 5,
            rows: rows
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: '3',
          answerDisplay: '3개 (4, 12, 20)',
          hints: ['파란색으로 표시된 4, 12, 20을 세어 보세요.', '모두 3개예요.'],
          explanation: '4단(4, 8, 12, 16, 20, 24) 중 8단(8, 16, 24)을 제외한 4, 12, 20의 3개입니다.',
          parentTip: '4단에서 홀수를 곱한 값(4×1, 4×3, 4×5)은 8단에 없음을 발견할 수 있습니다.'
        };
      }
    },
    {
      id: 'u22_2_lv2_robot_7cm_more',
      lessonIds: ['2-2-u2-l5'],
      level: 2,
      family: 'f_dan7_robot',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const s1 = rng.int(2, 4);
        const add = rng.int(2, 4);
        const s2 = s1 + add;
        const ans = add * 7;
        return {
          fp: 'u22_2_rob7_' + s1 + '_' + s2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l5',
          sourceTag: '교과서 원형 · 7 cm 더 간 거리',
          prompt: '한 칸이 <b>7 cm</b>인 길에서 로봇이 <b>' + s1 + '번</b> 칸에 있습니다. <b>' + s2 + '번</b> 칸까지 가려면 몇 cm를 더 가야 하나요?',
          visual: {
            type: 'number-line',
            ticks: [
              { label: '0' },
              { label: s1 + '번(' + (s1 * 7) + 'cm)', highlight: true },
              { blank: true, placeholder: '+?cm' },
              { label: s2 + '번(' + (s2 * 7) + 'cm)', highlight: true }
            ],
            jumps: [{ fromIdx: 1, toIdx: 3, label: add + '칸 더' }]
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(ans),
          answerDisplay: ans + ' cm (' + add + '칸 × 7 cm)',
          hints: ['더 가야 할 칸 수는 ' + s2 + ' − ' + s1 + ' = ' + add + '칸이에요.', '7 × ' + add + ' = ' + ans + ' cm예요.'],
          explanation: s2 + ' − ' + s1 + ' = ' + add + '칸이므로 7 × ' + add + ' = ' + ans + ' cm 더 가야 합니다.',
          parentTip: '교과서 48쪽 1번(7cm씩 로봇 이동) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_2_lv2_dan9_rule',
      lessonIds: ['2-2-u2-l6'],
      level: 2,
      family: 'f_dan9_rule',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const k = rng.int(2, 9);
        const prod = 9 * k;
        const tens = Math.floor(prod / 10);
        const ones = prod % 10;
        return {
          fp: 'u22_2_d9r_' + k,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l6',
          sourceTag: '익힘 원리 · 9단 자릿수 합=9',
          prompt: '9단 곱셈구구의 십의 자리와 일의 자리 숫자의 합은 항상 <b>9</b>입니다. <b>9 × ' + k + '</b>의 일의 자리 숫자는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>9 × ' + k + ' = ' + tens + '</b><span class="inline-blank sm"></span>' },
          inputType: 'keypad',
          answer: String(ones),
          answerDisplay: String(ones) + ' (9×' + k + '=' + prod + ')',
          hints: [tens + ' + □ = 9이므로 □ = ' + ones + '이에요.', '9 × ' + k + ' = ' + prod + '이에요.'],
          explanation: '9 × ' + k + ' = ' + prod + '이고 ' + tens + ' + ' + ones + ' = 9이므로 일의 자리 숫자는 ' + ones + '입니다.',
          parentTip: '익힘 31쪽 5번 원리입니다. 9단은 스스로 검산할 수 있어 매우 편리합니다.'
        };
      }
    },
    {
      id: 'u22_2_lv2_dan9_maze_path',
      lessonIds: ['2-2-u2-l6'],
      level: 2,
      family: 'f_dan9_maze',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const k = rng.int(3, 8);
        const ans = 9 * k;
        const w1 = ans + rng.pick([-2, -1, 1, 2]);
        const w2 = (k - 1) * 9 + rng.pick([2, 3]);
        const w3 = (k + 1) * 9 - rng.pick([1, 2]);
        return {
          fp: 'u22_2_d9m_' + k,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l6',
          sourceTag: '익힘 원형 · 9단 미로 찾기',
          prompt: '<b>9단 곱셈구구의 값</b>만 밟고 지나가야 도착할 수 있습니다. <b>' + (9 * (k - 1)) + '</b> 다음으로 밟을 수는 어느 것인가요?',
          visual: {
            type: 'skip-train',
            items: [
              { val: String(9 * (k - 2)) },
              { val: String(9 * (k - 1)), hi: true },
              { blank: true, mark: '?' },
              { val: String(9 * (k + 1)) }
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, String(ans), [String(w1), String(w2), String(w3)]),
          answer: String(ans),
          answerDisplay: ans + ' (9×' + k + ')',
          hints: ['9단에서는 십의 자리가 1 커지고 일의 자리는 1 작아져요.', '십의 자리와 일의 자리 숫자의 합이 9인 수는 ' + ans + '이에요.'],
          explanation: '9 × ' + k + ' = ' + ans + '으로 앞뒤 숫자의 합이 9입니다.',
          parentTip: '익힘 30쪽 3번(9단 미로) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_2_lv2_split_dan_sum',
      lessonIds: ['2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l8'],
      level: 2,
      family: 'f_mul_split',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = (ctx && ctx.lessonId) || '2-2-u2-l6';
        const dan = lid === '2-2-u2-l4' ? rng.pick([4, 8]) : (lid === '2-2-u2-l5' ? 7 : (lid === '2-2-u2-l6' ? 9 : rng.pick([6, 7, 8, 9])));
        const p1 = rng.int(2, 4);
        const p2 = rng.int(2, 5);
        const totalK = p1 + p2;
        return {
          fp: 'u22_2_sds_' + dan + '_' + p1 + '_' + p2,
          lessonId: lid,
          sourceTag: '교과서 원형 · 두 식 합치기',
          prompt: '□ 안에 알맞은 수를 써넣으세요.',
          visual: { type: 'formula-card', html: '<b>' + dan + ' × ' + totalK + ' = ' + dan + ' × ' + p1 + ' + ' + dan + ' ×</b> <span class="inline-blank sm"></span>' },
          inputType: 'keypad',
          answer: String(p2),
          answerDisplay: String(p2),
          hints: [dan + '씩 ' + totalK + '묶음을 ' + p1 + '묶음과 □묶음으로 나누었어요.', totalK + ' − ' + p1 + ' = ' + p2 + '이에요.'],
          explanation: totalK + ' = ' + p1 + ' + ' + p2 + '이므로 □ = ' + p2 + '입니다.',
          parentTip: '교과서 51쪽 2번(9×5 = 9×2 + 9×3)처럼 큰 곱셈을 쉬운 두 곱셈으로 나누는 분배 원리입니다.'
        };
      }
    },
    {
      id: 'u22_2_lv2_l7_box_and_cmp',
      lessonIds: ['2-2-u2-l7'],
      level: 2,
      family: 'f_zero_one_box',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const mode = rng.pick(['box0', 'box1', 'cmp']);
        if (mode === 'box0') {
          const n = rng.int(2, 9);
          return {
            fp: 'u22_2_l7b0_' + n,
            lessonId: (ctx && ctx.lessonId) || '2-2-u2-l7',
            sourceTag: '익힘 핵심유형 · 0의 곱 빈칸',
            prompt: '곱이 0이 되도록 □ 안에 알맞은 수를 써넣으세요.',
            visual: { type: 'formula-card', html: '<b>' + n + ' ×</b> <span class="inline-blank sm"></span> <b>= 0</b>' },
            inputType: 'keypad',
            answer: '0',
            answerDisplay: '0',
            hints: ['어떤 수에 0을 곱하면 언제나 0이 돼요.'],
            explanation: n + ' × 0 = 0이므로 □ = 0입니다.',
            parentTip: '곱이 0일 때 곱하는 수 중 하나가 반드시 0임을 확인해 주세요.'
          };
        }
        if (mode === 'box1') {
          const n = rng.int(2, 9);
          return {
            fp: 'u22_2_l7b1_' + n,
            lessonId: (ctx && ctx.lessonId) || '2-2-u2-l7',
            sourceTag: '익힘 핵심유형 · 1의 곱 빈칸',
            prompt: '□ 안에 알맞은 수를 써넣으세요.',
            visual: { type: 'formula-card', html: '<span class="inline-blank sm"></span> <b>× ' + n + ' = ' + n + '</b>' },
            inputType: 'keypad',
            answer: '1',
            answerDisplay: '1',
            hints: ['어떤 수에 1을 곱하면 그대로 그 수가 나와요.'],
            explanation: '1 × ' + n + ' = ' + n + '이므로 □ = 1입니다.',
            parentTip: '더할 때 그대로(=0)와 곱할 때 그대로(=1)의 차이를 짚어 주세요.'
          };
        }
        const a = rng.int(3, 9), b = rng.int(2, 9);
        const leftIsZero = rng.bool();
        const lVal = leftIsZero ? 0 : a;
        const rVal = leftIsZero ? b : 0;
        const ans = lVal > rVal ? '>' : '<';
        return {
          fp: 'u22_2_l7cmp_' + (leftIsZero ? 'z_' : 'o_') + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l7',
          sourceTag: '익힘 핵심유형 · 0과 1 크기 비교',
          prompt: '두 곱셈의 크기를 비교하여 ○ 안에 <b>&gt;, =, &lt;</b>를 알맞게 써넣으세요.',
          visual: { type: 'compare-box', left: (leftIsZero ? '0' : '1') + ' × ' + a, right: (leftIsZero ? '1' : '0') + ' × ' + b },
          inputType: 'compare',
          answer: ans,
          answerDisplay: ans + ' (' + lVal + ' ' + ans + ' ' + rVal + ')',
          hints: ['왼쪽 = ' + lVal + ', 오른쪽 = ' + rVal + '이에요.'],
          explanation: lVal + ' ' + ans + ' ' + rVal + '이므로 정답은 ' + ans + '입니다.',
          parentTip: '0 × 9가 큰 수처럼 보여도 실제 값은 0임을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_2_lv2_mul_table_1_2slot',
      lessonIds: ['2-2-u2-l8', '2-2-u2-l10'],
      level: 2,
      family: 'f_mul_table',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        if (rng.bool()) {
          const startC = rng.int(2, 6), startR = rng.int(2, 6);
          const cols = [startC, startC + 1, startC + 2, startC + 3];
          const rows = [startR, startR + 1, startR + 2];
          const rIdx = rng.int(0, 2), cIdx = rng.int(0, 3);
          const ans = rows[rIdx] * cols[cIdx];
          return {
            fp: 'u22_2_mt1_' + startR + '_' + startC + '_' + rIdx + '_' + cIdx,
            lessonId: (ctx && ctx.lessonId) || '2-2-u2-l8',
            sourceTag: '익힘 원형 · 곱셈표 1칸',
            prompt: '곱셈표를 보고 <b>★</b>에 알맞은 수를 구해 보세요.',
            visual: { type: 'mul-table-grid', rows: rows, cols: cols, blankCell: { r: rIdx, c: cIdx, mark: '★' } },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: ['가로줄 ' + ko.w(rows[rIdx], '과/와') + ' 세로줄 ' + ko.w(cols[cIdx], '이/가') + ' 만나는 칸이에요.', rows[rIdx] + ' × ' + cols[cIdx] + ' = ' + ans + '이에요.'],
            explanation: rows[rIdx] + ' × ' + cols[cIdx] + ' = ' + ans + '입니다.',
            parentTip: '익힘 34쪽 1번 원형입니다.'
          };
        }
        const rStart = rng.int(2, 6), cStart = rng.int(3, 6);
        const rs = [rStart, rStart + 1, rStart + 2];
        const cs = [cStart, cStart + 1, cStart + 2];
        const vA = rs[0] * cs[2], vB = rs[2] * cs[1];
        const rows = rs.map(function (r, ri) {
          return [String(r)].concat(cs.map(function (c, ci) {
            if (ri === 0 && ci === 2) return '㉠';
            if (ri === 2 && ci === 1) return '㉡';
            return String(r * c);
          }));
        });
        return {
          fp: 'u22_2_mt2_' + rStart + '_' + cStart,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l8',
          sourceTag: '교과서 원형 · 곱셈표 2칸',
          prompt: '곱셈표의 일부입니다. <b>㉠, ㉡</b>에 알맞은 수를 차례대로 써넣으세요.',
          visual: { type: 'info-table', headers: ['×', String(cs[0]), String(cs[1]), String(cs[2])], rows: rows },
          inputType: 'multi-slot',
          slots: [{ id: 'a', label: '㉠', maxLen: 2 }, { id: 'b', label: '㉡', maxLen: 2 }],
          answer: [String(vA), String(vB)],
          answerDisplay: '㉠ ' + vA + ', ㉡ ' + vB,
          hints: ['㉠ = ' + rs[0] + ' × ' + cs[2] + ', ㉡ = ' + rs[2] + ' × ' + cs[1] + '이에요.'],
          explanation: '㉠ = ' + vA + ', ㉡ = ' + vB + '입니다.',
          parentTip: '교과서 54쪽 1번 원형입니다.'
        };
      }
    },
    {
      id: 'u22_2_lv2_same_product_box',
      lessonIds: ['2-2-u2-l8'],
      level: 2,
      family: 'f_same_prod',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const pairs = [[2, 6, 3, 4], [3, 4, 2, 6], [2, 8, 4, 4], [2, 9, 3, 6], [3, 6, 2, 9], [3, 8, 4, 6], [4, 6, 3, 8], [4, 9, 6, 6], [6, 6, 4, 9]];
        const p = rng.pick(pairs);
        const prod = p[0] * p[1];
        return {
          fp: 'u22_2_samep_' + p.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l8',
          sourceTag: '익힘 핵심유형 · 같은 곱 빈칸',
          prompt: '두 곱셈식의 값이 같습니다. □ 안에 알맞은 수를 써넣으세요.',
          visual: { type: 'formula-card', html: '<b>' + p[0] + ' × ' + p[1] + ' = ' + p[2] + ' ×</b> <span class="inline-blank sm"></span>' },
          inputType: 'keypad',
          answer: String(p[3]),
          answerDisplay: String(p[3]),
          hints: ['왼쪽 ' + p[0] + ' × ' + p[1] + ' = ' + prod + '이에요.', p[2] + ' × ' + p[3] + ' = ' + prod + '이므로 □ = ' + p[3] + '이에요.'],
          explanation: prod + ' = ' + p[2] + ' × ' + p[3] + '이므로 □ = ' + p[3] + '입니다.',
          parentTip: '12, 16, 18, 24, 36처럼 여러 단에 공통으로 나오는 수를 익혀 두면 좋습니다.'
        };
      }
    },
    {
      id: 'u22_2_lv2_same_prod_write_eq',
      lessonIds: ['2-2-u2-l8', '2-2-u2-l10'],
      level: 2,
      family: 'f_same_prod_eq',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const sets = [
          { prod: 12, given: '2 × 6', all: ['2×6=12', '3×4=12', '4×3=12', '6×2=12'] },
          { prod: 16, given: '2 × 8', all: ['2×8=16', '4×4=16', '8×2=16'] },
          { prod: 18, given: '2 × 9', all: ['2×9=18', '3×6=18', '6×3=18', '9×2=18'] },
          { prod: 24, given: '3 × 8', all: ['3×8=24', '4×6=24', '6×4=24', '8×3=24'] },
          { prod: 36, given: '4 × 9', all: ['4×9=36', '6×6=36', '9×4=36'] }
        ];
        const sc = rng.pick(sets);
        const givenNorm = sc.given.replace(/\s+/g, '') + '=' + sc.prod;
        const accepts = sc.all.filter(function (eq) { return eq !== givenNorm; });
        return {
          fp: 'u22_2_spweq_' + sc.prod + '_' + givenNorm,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l8',
          sourceTag: '익힘 원형 · 같은 곱 식 쓰기',
          prompt: '<b>' + sc.given + '</b>과 곱이 같은 <b>다른 곱셈식</b>을 하나 직접 써 보세요. (등호와 답까지)',
          visual: { type: 'formula-card', html: '<b>' + sc.given + '</b>' },
          inputType: 'equation',
          ops: ['×', '='],
          maxLen: 12,
          answer: accepts[0],
          acceptAnswers: accepts,
          answerDisplay: accepts.join(' 또는 '),
          hints: [sc.given + ' = ' + sc.prod + '이에요.', '곱이 ' + ko.w(sc.prod, '이/가') + ' 되는 다른 식을 하나 적어 보세요.'],
          explanation: '곱이 ' + ko.w(sc.prod, '이/가') + ' 되는 다른 식은 ' + accepts.join(', ') + '입니다.',
          parentTip: '익힘 35쪽 3번 원형입니다.'
        };
      }
    },
    {
      id: 'u22_2_lv2_circle_pattern_pick',
      lessonIds: ['2-2-u2-l10'],
      level: 2,
      family: 'f_circle_pat',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const dan = rng.pick([2, 3, 4, 5]);
        const ans = dan + '단';
        const shapeHint = dan === 2 ? '0→2→4→6→8→0 (오각형)' : (dan === 5 ? '0→5→0 (직선)' : (dan === 4 ? '0→4→8→2→6→0 (별 모양)' : '0→3→6→9→2→5→8→1→4→7→0 (10각 별)'));
        return {
          fp: 'u22_2_cpk_' + dan,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l10',
          sourceTag: '교과서 원형 · 곱셈구구 무늬',
          prompt: '0부터 시작해 곱셈구구의 <b>일의 자리 숫자</b>를 순서대로 이은 무늬입니다. 몇 단의 무늬인가요?',
          visual: {
            type: 'mul-circle-pattern',
            dan: dan,
            blank: false,
            title: '무늬를 보고 단 찾기',
            caption: '0에서 시계 방향으로 몇 칸씩 건너뛰었는지 살펴보세요.'
          },
          inputType: 'choice',
          choices: ['2단', '3단', '4단', '5단'],
          answer: ans,
          answerDisplay: ans,
          hints: ['0에서 첫 번째로 이어진 숫자를 확인하면 바로 알 수 있어요.', shapeHint],
          explanation: '0에서 ' + dan + '씩 이동한 일의 자리 숫자를 이었으므로 ' + ans + ' 무늬입니다.',
          parentTip: '교과서 60~61쪽 ‘곱셈구구 속 비밀’ 원판 무늬 활동입니다.'
        };
      }
    },
    {
      id: 'u22_2_lv2_rps_score_table',
      lessonIds: ['2-2-u2-l9', '2-2-u2-l10'],
      level: 2,
      family: 'f_rps_table',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const pt = rng.pick([3, 4, 5, 6, 7, 8]);
        const wins = rng.int(3, 6);
        const rounds = [];
        for (let i = 0; i < 8; i++) rounds.push(i < wins ? '승' : '패');
        const sh = rng.shuffle(rounds);
        const ans = pt * wins;
        return {
          fp: 'u22_2_rps_' + pt + '_' + wins + '_' + sh.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l9',
          sourceTag: '익힘 원형 · 가위바위보 점수표',
          prompt: '가위바위보를 8번 하여 이길 때마다 <b>' + pt + '점</b>을 얻습니다. 표를 보고 얻은 점수는 모두 몇 점인가요?',
          visual: {
            type: 'info-table',
            headers: ['회차', '1~2회', '3~4회', '5~6회', '7~8회'],
            rows: [['결과', sh[0] + ', ' + sh[1], sh[2] + ', ' + sh[3], sh[4] + ', ' + sh[5], sh[6] + ', ' + sh[7]]]
          },
          inputType: 'keypad',
          answerUnit: '점',
          answer: String(ans),
          answerDisplay: ans + '점 (' + wins + '승)',
          hints: ['표에서 ‘승’을 모두 세면 ' + wins + '번이에요.', pt + ' × ' + wins + ' = ' + ans + '점이에요.'],
          explanation: '이긴 횟수가 ' + wins + '번이므로 ' + pt + ' × ' + wins + ' = ' + ans + '점입니다.',
          parentTip: '익힘 37쪽 5번 원형입니다. 표에서 조건에 맞는 기록을 먼저 세고 곱셈식을 세우게 해 주세요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-2-u2', templates);
})(window);
