/* =========================================================
   grades/g2/bank-2-1-u6-lv34.js · 2학년 1학기 6단원 [곱셈] 정석 Lv.3~4 (19종)
   - 구조화 분리 모듈: Lv.3 응용 10종 + Lv.4 ★심화 9종 (1~7차시 전 구간 Lv.3~4 완비 · l1~l4 × 0%)
   - 선행 금지: 나눗셈(÷), 구구단 암기 강요, 0의 곱, 두 자리×한 자리, 약수·평균·정사각·동수누가 절대 금지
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
    /* ======================== LV.3 응용 (10종) ======================== */
    {
      id: 'u21_6_lv3_bundle_with_remainder',
      lessonIds: ['2-1-u6-l1', '2-1-u6-l6', '2-1-u6-l7'],
      level: 3,
      family: 'f_bundle_rem',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const per = rng.int(3, 5);
        const groups = rng.int(3, 5);
        const extra = rng.int(1, per - 1);
        const total = per * groups + extra;
        const item = rng.pick([
          { kind: 'apple', name: '사과' },
          { kind: 'candy', name: '사탕' },
          { kind: 'star', name: '딱지' }
        ]);
        return {
          fp: 'u21_6_brem_' + per + '_' + groups + '_' + extra + '_' + item.kind,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l1',
          sourceTag: '교과서 원리 · 묶음과 남는 수',
          prompt: ko.w(item.name, '을/를') + ' <b>' + per + '개씩 ' + groups + '묶음</b>으로 묶었더니 <b>' + extra + '개</b>가 남았습니다. ' + ko.w(item.name, '은/는') + ' 모두 몇 개인가요?',
          visual: { type: 'mul-array', groups: groups, perGroup: per, extra: extra, kind: item.kind },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(total),
          answerDisplay: total + '개',
          hints: [
            '먼저 ' + per + '개씩 ' + groups + '묶음을 뛰어 세어 ' + (per * groups) + '개를 구해요.',
            '남은 낱개 ' + extra + '개를 더하면 ' + (per * groups) + ' + ' + extra + ' = ' + total + '개예요.'
          ],
          explanation: per + '씩 ' + groups + '묶음(' + (per * groups) + '개)에 남은 ' + extra + '개를 더하면 ' + total + '개입니다.',
          parentTip: '교과서 141쪽 원리(“같은 수로 묶고 남으면 어떻게 셀까?”)를 2단계 덧셈과 연결해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv3_skip_find_step',
      lessonIds: ['2-1-u6-l1'],
      level: 3,
      family: 'f_skip_rule',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const step = rng.pick([3, 4, 5, 6]);
        const seq = [step, step * 2, step * 3, step * 4, step * 5];
        return {
          fp: 'u21_6_sfs_' + step,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l1',
          sourceTag: '응용 · 뛰어 세기 규칙 추론',
          prompt: '일정한 규칙으로 뛰어 세었습니다. <b>몇씩</b> 뛰어 세었는지(㉠)와 빈칸(㉡)에 알맞은 수를 각각 써넣으세요.',
          visual: {
            type: 'skip-train',
            items: [
              { val: String(seq[0]) },
              { val: String(seq[1]) },
              { val: '?', blank: true, mark: '㉡' },
              { val: String(seq[3]) },
              { val: String(seq[4]) }
            ]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'step', label: '㉠ 몇씩', maxLen: 1 },
            { id: 'mid', label: '㉡ 빈칸', maxLen: 2 }
          ],
          answer: [String(step), String(seq[2])],
          answerDisplay: '㉠ ' + step + '씩, ㉡ ' + seq[2],
          hints: [
            '처음 두 수 ' + ko.w(seq[0], '과/와') + ' ' + seq[1] + '의 차이를 보면 ' + step + '씩 커지고 있어요.',
            seq[1] + ' + ' + step + ' = ' + seq[2] + '이고, ' + seq[2] + ' + ' + step + ' = ' + seq[3] + '으로 딱 맞아요.'
          ],
          explanation: step + '씩 뛰어 센 규칙이므로 ㉠ = ' + step + ', ㉡ = ' + seq[2] + '입니다.',
          parentTip: '간격 규칙을 먼저 찾고 가운데 빈칸을 앞뒤로 검산하는 1차시 응용 문항입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv3_re_bundle_other_size',
      lessonIds: ['2-1-u6-l2', '2-1-u6-l7'],
      level: 3,
      family: 'f_re_bundle',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const pairs = [
          { n: 12, a1: 2, b1: 6, a2: 3, b2: 4 },
          { n: 12, a1: 4, b1: 3, a2: 6, b2: 2 },
          { n: 16, a1: 2, b1: 8, a2: 4, b2: 4 },
          { n: 18, a1: 2, b1: 9, a2: 3, b2: 6 },
          { n: 20, a1: 4, b1: 5, a2: 5, b2: 4 },
          { n: 24, a1: 3, b1: 8, a2: 4, b2: 6 }
        ];
        const p = rng.pick(pairs);
        return {
          fp: 'u21_6_rbos_' + p.n + '_' + p.a1 + '_' + p.a2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l2',
          sourceTag: '응용 · 다른 크기로 다시 묶기',
          prompt: '바둑돌 <b>' + p.n + '개</b>를 ' + p.a1 + '개씩 묶으면 ' + p.b1 + '묶음입니다. 이번에는 <b>' + p.a2 + '개씩</b> 묶으면 모두 몇 묶음이 되나요?',
          visual: { type: 'formula-card', html: '<b>' + p.a2 + '개씩</b> <span class="inline-blank sm"></span><b>묶음 = ' + p.n + '개</b>' },
          inputType: 'keypad',
          answerUnit: '묶음',
          answer: String(p.b2),
          answerDisplay: p.b2 + '묶음',
          hints: [p.a2 + '씩 뛰어 세어 ' + ko.w(p.n, '이/가') + ' 될 때까지 몇 번 세는지 찾아보세요.', repAdd(p.a2, p.b2) + ' = ' + p.n + '이므로 ' + p.b2 + '묶음이에요.'],
          explanation: ko.w(p.a2, '을/를') + ' ' + p.b2 + '번 더하면 ' + p.n + '이므로 ' + p.a2 + '개씩 ' + p.b2 + '묶음입니다.',
          parentTip: '같은 수(' + p.n + ')를 서로 다른 묶음 크기로 다시 묶어 보며 수 감각을 넓혀 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv3_two_times_same_blocks',
      lessonIds: ['2-1-u6-l3', '2-1-u6-l7'],
      level: 3,
      family: 'f_times_two_ways',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { rows: 3, cols: 4, total: 12 },
          { rows: 3, cols: 5, total: 15 },
          { rows: 3, cols: 6, total: 18 },
          { rows: 4, cols: 5, total: 20 }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_6_2tsb_' + sc.rows + '_' + sc.cols,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l3',
          sourceTag: '교과서 원형 · 두 가지 몇 배 표현',
          prompt: '쌓기나무 <b>' + sc.total + '개</b>를 두 가지 방법으로 ‘몇의 몇 배’로 나타냈습니다. <b>㉠, ㉡</b>에 알맞은 수를 써넣으세요.<br/>• 방법 1: ' + sc.cols + '의 <b>㉠배</b> / • 방법 2: ' + sc.rows + '의 <b>㉡배</b>',
          visual: { type: 'mul-grid-array', mode: 'grid', rows: sc.rows, cols: sc.cols, kind: 'block', groupBy: 'none', title: '쌓기나무 ' + sc.total + '개' },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠(배)', maxLen: 1 },
            { id: 'b', label: '㉡(배)', maxLen: 1 }
          ],
          answer: [String(sc.rows), String(sc.cols)],
          answerDisplay: '㉠ ' + sc.rows + '배, ㉡ ' + sc.cols + '배',
          hints: [
            '가로로 ' + sc.cols + '개씩 묶으면 ' + sc.rows + '묶음이므로 ' + sc.cols + '의 ' + sc.rows + '배예요.',
            '세로로 ' + sc.rows + '개씩 묶으면 ' + sc.cols + '묶음이므로 ' + sc.rows + '의 ' + sc.cols + '배예요.'
          ],
          explanation: sc.total + '개는 ' + sc.cols + '의 ' + sc.rows + '배로도, ' + sc.rows + '의 ' + sc.cols + '배로도 나타낼 수 있습니다.',
          parentTip: '교과서 145쪽 3번 원형입니다. 같은 배열을 두 가지 ‘몇의 몇 배’로 표현해 보세요.'
        };
      }
    },
    {
      id: 'u21_6_lv3_compare_two_times',
      lessonIds: ['2-1-u6-l3'],
      level: 3,
      family: 'f_times_cmp',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a1 = rng.int(2, 6), b1 = rng.int(2, 5);
        const a2 = rng.int(2, 6), b2 = rng.int(2, 5);
        if (a1 === a2 && b1 === b2) return null;
        const v1 = a1 * b1, v2 = a2 * b2;
        const ans = v1 > v2 ? '>' : (v1 < v2 ? '<' : '=');
        return {
          fp: 'u21_6_c2t_' + a1 + '_' + b1 + '_' + a2 + '_' + b2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l3',
          sourceTag: '응용 · 몇 배 크기 비교',
          prompt: '두 수의 크기를 비교하여 ○ 안에 <b>&gt;, =, &lt;</b>를 알맞게 써넣으세요.',
          visual: { type: 'compare-box', left: a1 + '의 ' + b1 + '배', right: a2 + '의 ' + b2 + '배' },
          inputType: 'compare',
          answer: ans,
          answerDisplay: ans + ' (' + v1 + ' ' + ans + ' ' + v2 + ')',
          hints: [
            '왼쪽: ' + a1 + '의 ' + b1 + '배 = ' + repAdd(a1, b1) + ' = ' + v1,
            '오른쪽: ' + a2 + '의 ' + b2 + '배 = ' + repAdd(a2, b2) + ' = ' + v2
          ],
          explanation: a1 + '의 ' + b1 + '배는 ' + v1 + ', ' + a2 + '의 ' + b2 + '배는 ' + v2 + '이므로 ' + ans + '입니다.',
          parentTip: '‘2의 6배’와 ‘3의 4배’처럼 표현이 달라도 크기가 같을(=) 수 있음을 경험하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv3_times_word_sum_diff',
      lessonIds: ['2-1-u6-l4', '2-1-u6-l7'],
      level: 3,
      family: 'f_times_word2',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const pair = rng.shuffle(NAMES.slice()).slice(0, 2);
        const n1 = pair[0], n2 = pair[1];
        const base = rng.int(3, 6);
        const mult = rng.int(3, 5);
        const has2 = base * mult;
        const askSum = rng.bool();
        const ans = askSum ? (base + has2) : (has2 - base);
        return {
          fp: 'u21_6_tw2_' + (askSum ? 's_' : 'd_') + base + '_' + mult,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l4',
          sourceTag: '응용 · 몇 배 2단계 문장제',
          prompt: askSum
            ? (ko.w(n1, '은/는') + ' 연필을 <b>' + base + '자루</b> 가지고 있고, ' + ko.w(n2, '은/는') + ' ' + n1 + '의 <b>' + mult + '배</b>만큼 가지고 있습니다. 두 사람이 가진 연필은 <b>모두 몇 자루</b>인가요?')
            : (ko.w(n1, '은/는') + ' 연필을 <b>' + base + '자루</b> 가지고 있고, ' + ko.w(n2, '은/는') + ' ' + n1 + '의 <b>' + mult + '배</b>만큼 가지고 있습니다. ' + ko.w(n2, '은/는') + ' ' + n1 + '보다 연필이 <b>몇 자루 더 많은가요</b>?'),
          visual: {
            type: 'compare-bar',
            bars: [
              { label: n1, value: base, text: base + '자루' },
              { label: n2, value: has2, text: mult + '배 (□자루)', blank: true }
            ]
          },
          inputType: 'keypad',
          answerUnit: '자루',
          answer: String(ans),
          answerDisplay: ans + '자루',
          hints: [
            '먼저 ' + n2 + '의 연필 수: ' + base + '의 ' + mult + '배 = ' + repAdd(base, mult) + ' = ' + has2 + '자루예요.',
            askSum ? (base + ' + ' + has2 + ' = ' + ans + '자루예요.') : (has2 + ' − ' + base + ' = ' + ans + '자루 더 많아요.')
          ],
          explanation: ko.w(n2, '은/는') + ' ' + has2 + '자루이므로 ' + (askSum ? ('두 사람 합은 ' + base + ' + ' + has2 + ' = ' + ans + '자루') : ('차이는 ' + has2 + ' − ' + base + ' = ' + ans + '자루')) + '입니다.',
          parentTip: '1단계에서 구한 ' + has2 + '자루에서 멈추지 않고 합 또는 차이까지 끝까지 구하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv3_compare_two_muls',
      lessonIds: ['2-1-u6-l5', '2-1-u6-l6'],
      level: 3,
      family: 'f_mul_cmp',
      layoutWidth: 'half',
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
          hints: ['왼쪽은 ' + repAdd(a1, b1) + ' = ' + v1 + ', 오른쪽은 ' + repAdd(a2, b2) + ' = ' + v2 + '이에요.', v1 + ' ' + ans + ' ' + v2 + '이므로 ' + ans + '예요.'],
          explanation: a1 + ' × ' + b1 + ' = ' + v1 + ', ' + a2 + ' × ' + b2 + ' = ' + v2 + '이므로 ' + ans + '입니다.',
          parentTip: '식이 달라도 곱셈 결과가 같을 수 있음을 확인하며 비교해 보세요.'
        };
      }
    },
    {
      id: 'u21_6_lv3_add_group_balance',
      lessonIds: ['2-1-u6-l5', '2-1-u6-l6'],
      level: 3,
      family: 'f_mul_struct',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(3, 6);
        const b = rng.int(2, 5);
        const extra = rng.pick([1, 2]);
        const ans = b + extra;
        return {
          fp: 'u21_6_agb_' + a + '_' + b + '_' + extra,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          sourceTag: '응용 · 묶음 늘리기 원리',
          prompt: '양팔저울이 수평을 이루도록 <b>□</b> 안에 알맞은 수를 써넣으세요.',
          visual: { type: 'expr-balance', left: a + ' × ' + b + ' + ' + (a * extra), right: a + ' × □', tilt: 'even', centerMark: '=' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            a + ' × ' + ko.w(b, '은/는') + ' ' + ko.w(a, '이/가') + ' ' + b + '묶음이고, ' + ko.w(a * extra, '은/는') + ' ' + ko.w(a, '이/가') + ' ' + extra + '묶음이에요.',
            '모두 ' + b + ' + ' + extra + ' = ' + ans + '묶음이 되므로 □ = ' + ans + '이에요.'
          ],
          explanation: a + '씩 ' + b + '묶음에 ' + extra + '묶음을 더하면 ' + ans + '묶음이므로 □ = ' + ans + '입니다.',
          parentTip: '전부 계산하지 않고 ‘묶음이 몇 개 늘어났는가’로 푸는 곱셈 구조 원리입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv3_two_muls_merge',
      lessonIds: ['2-1-u6-l5', '2-1-u6-l7'],
      level: 3,
      family: 'f_mul_merge',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(3, 6);
        const g1 = rng.int(2, 3);
        const g2 = rng.int(2, 3);
        const totG = g1 + g2;
        const ans = a + ' × ' + totG;
        return {
          fp: 'u21_6_2mm_' + a + '_' + g1 + '_' + g2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          sourceTag: '응용 · 두 곱셈식 합치기',
          prompt: '<b>' + a + ' × ' + g1 + '</b>' + ko.j(g1, '과/와') + ' <b>' + a + ' × ' + g2 + '</b>' + ko.j(g2, '을/를') + ' 더한 값을 하나의 곱셈식으로 바르게 나타낸 것은?',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [(a + a) + ' × ' + totG, a + ' × ' + (g1 * g2), (a + 1) + ' × ' + totG, a + ' × ' + (totG + 1)]),
          answer: ans,
          answerDisplay: ans,
          hints: [ko.w(a, '이/가') + ' ' + g1 + '묶음과 ' + g2 + '묶음을 합치면 ' + ko.w(a, '이/가') + ' 모두 ' + totG + '묶음이에요.', '따라서 ' + ans + '이에요.'],
          explanation: a + '의 ' + g1 + '배와 ' + g2 + '배를 합치면 ' + a + '의 ' + totG + '배이므로 ' + ans + '입니다.',
          parentTip: '기준 수(' + a + ')는 그대로 두고 묶음 수(' + g1 + '+' + g2 + ')만 더한다는 곱셈 구조를 짚어 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv3_bundle_sub_eat',
      lessonIds: ['2-1-u6-l6', '2-1-u6-l7'],
      level: 3,
      family: 'f_mul_2step',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const per = rng.int(4, 6);
        const boxes = rng.int(3, 5);
        const ate = rng.int(3, 8);
        const total = per * boxes;
        const left = total - ate;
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
          hints: ['먼저 전체 사탕 수: ' + per + ' × ' + boxes + ' = ' + total + '개예요.', '먹은 ' + ate + '개를 빼면 ' + total + ' − ' + ate + ' = ' + left + '개예요.'],
          explanation: '전체 ' + per + ' × ' + boxes + ' = ' + total + '개에서 ' + ate + '개를 빼면 ' + left + '개입니다.',
          parentTip: '곱셈으로 전체를 구한 뒤 뺄셈으로 남은 개수를 찾는 2단계 문장제입니다.'
        };
      }
    },

    /* ======================== LV.4 ★심화 (9종) ======================== */
    {
      id: 'u21_6_lv4_even_bundle_sizes',
      lessonIds: ['2-1-u6-l1', '2-1-u6-l7'],
      level: 4,
      family: 'f_divisible_bundle',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { n: 12, bad: '5개씩 묶기', goods: ['2개씩 묶기', '3개씩 묶기', '4개씩 묶기', '6개씩 묶기'], remTxt: '5, 10까지 묶으면 2개가 남아요.' },
          { n: 15, bad: '4개씩 묶기', goods: ['3개씩 묶기', '5개씩 묶기', '1개씩 묶기'], remTxt: '4, 8, 12까지 묶으면 3개가 남아요.' },
          { n: 16, bad: '5개씩 묶기', goods: ['2개씩 묶기', '4개씩 묶기', '8개씩 묶기'], remTxt: '5, 10, 15까지 묶으면 1개가 남아요.' },
          { n: 18, bad: '4개씩 묶기', goods: ['2개씩 묶기', '3개씩 묶기', '6개씩 묶기'], remTxt: '4, 8, 12, 16까지 묶으면 2개가 남아요.' },
          { n: 20, bad: '3개씩 묶기', goods: ['2개씩 묶기', '4개씩 묶기', '5개씩 묶기'], remTxt: '3, 6, 9, 12, 15, 18까지 묶으면 2개가 남아요.' }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_6_ebs_' + sc.n,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l1',
          sourceTag: '★심화 · 남김없이 묶기 판별',
          prompt: '구슬 <b>' + sc.n + '개</b>를 똑같은 개수씩 묶어 세려고 합니다. <b>남는 구슬 없이 딱 맞게 묶을 수 없는 방법</b>을 고르세요.',
          visual: {
            type: 'clue-box',
            title: '구슬 ' + sc.n + '개 똑같이 묶기',
            clues: ['뛰어 세었을 때 딱 <b>' + sc.n + '</b>' + ko.j(sc.n, '이/가') + ' 나오지 않는 묶음 크기를 찾으세요.']
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.bad, sc.goods),
          answer: sc.bad,
          answerDisplay: sc.bad,
          hints: ['보기마다 뛰어 세어 보며 딱 ' + sc.n + '에 도착하는지 확인해 보세요.', sc.remTxt],
          explanation: sc.bad + '로 뛰어 세면 ' + sc.remTxt + ' 따라서 남김없이 묶을 수 없습니다.',
          parentTip: '나눗셈 없이 뛰어 세기로 남김없이 똑같이 묶이는 수를 찾는 1차시 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv4_equalize_bundle_pure',
      lessonIds: ['2-1-u6-l2', '2-1-u6-l7'],
      level: 4,
      family: 'f_equalize_pure',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { fp: 'c1', groups: [{ label: '가', count: 3 }, { label: '나', count: 5 }, { label: '다', count: 4 }], moveTxt: '나에서 가로 1개 옮김', resTxt: '4개씩 3묶음', wrongs: ['가에서 나로 1개 옮김', '다에서 가로 1개 옮김', '나에서 다로 1개 옮김'], per: 4 },
          { fp: 'c2', groups: [{ label: '가', count: 6 }, { label: '나', count: 4 }, { label: '다', count: 5 }], moveTxt: '가에서 나로 1개 옮김', resTxt: '5개씩 3묶음', wrongs: ['나에서 가로 1개 옮김', '다에서 나로 1개 옮김', '가에서 다로 1개 옮김'], per: 5 },
          { fp: 'c3', groups: [{ label: '가', count: 2 }, { label: '나', count: 4 }, { label: '다', count: 3 }], moveTxt: '나에서 가로 1개 옮김', resTxt: '3개씩 3묶음', wrongs: ['가에서 나로 1개 옮김', '다에서 가로 1개 옮김', '나에서 다로 1개 옮김'], per: 3 }
        ];
        const sc = rng.pick(cases);
        const ans = sc.moveTxt + ' (' + sc.resTxt + ')';
        return {
          fp: 'u21_6_ebp_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l2',
          sourceTag: '★심화 · 똑같은 묶음으로 고르게 옮기기',
          prompt: '접시마다 사탕 수가 달라 같은 수씩 묶어 셀 수 없습니다. 사탕을 옮겨 <b>모든 접시를 똑같은 개수로 맞추는 바른 방법</b>을 고르세요.',
          visual: {
            type: 'mul-unequal-groups',
            title: '접시별 사탕 개수',
            kind: 'candy',
            showCounts: true,
            groups: sc.groups
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, sc.wrongs),
          answer: ans,
          answerDisplay: ans,
          hints: ['가장 많은 접시에서 가장 적은 접시로 사탕을 옮겨 모든 접시가 ' + sc.per + '개씩 되게 해 보세요.', '바른 방법은 ‘' + ans + '’이에요.'],
          explanation: sc.moveTxt + '면 모든 접시가 ' + sc.per + '개씩 똑같아져 ' + sc.resTxt + '으로 묶어 셀 수 있습니다.',
          parentTip: '고르게 옮겨 같은 수씩 묶어 세기 조건을 만드는 2차시 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv4_times_ways_pure',
      lessonIds: ['2-1-u6-l3', '2-1-u6-l7'],
      level: 4,
      family: 'f_times_ways_pure',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { n: 12, exprs: ['2의 6배', '3의 4배', '4의 3배', '6의 2배'], cnt: 4 },
          { n: 16, exprs: ['2의 8배', '4의 4배', '8의 2배'], cnt: 3 },
          { n: 18, exprs: ['2의 9배', '3의 6배', '6의 3배', '9의 2배'], cnt: 4 },
          { n: 24, exprs: ['3의 8배', '4의 6배', '6의 4배', '8의 3배'], cnt: 4 }
        ];
        const it = rng.pick(cases);
        return {
          fp: 'u21_6_twp_' + it.n,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l3',
          sourceTag: '★심화 · ‘몇의 몇 배’ 모두 찾기',
          prompt: '2부터 9까지의 두 수를 사용하여 전체가 <b>' + it.n + '</b>' + ko.j(it.n, '이/가') + ' 되는 <b>‘몇의 몇 배’</b>는 모두 몇 가지 만들 수 있나요?<br/>(예: 3의 4배와 4의 3배는 서로 다른 방법으로 셉니다.)',
          visual: {
            type: 'clue-box',
            title: '‘몇의 몇 배’ 모두 찾기',
            clues: ['앞 수와 뒤 수는 모두 <b>2부터 9까지</b>의 수입니다.', '전체 값이 <b>' + it.n + '</b>' + ko.j(it.n, '이/가') + ' 되는 경우를 차례로 찾아요.']
          },
          inputType: 'keypad',
          answerUnit: '가지',
          answer: String(it.cnt),
          answerDisplay: it.cnt + '가지 (' + it.exprs.join(', ') + ')',
          hints: ['기준 수가 2일 때, 3일 때, 4일 때... 순서대로 뛰어 세며 찾아보세요.', it.exprs.join(', ') + '로 모두 ' + it.cnt + '가지예요.'],
          explanation: ko.w(it.n, '이/가') + ' 되는 ‘몇의 몇 배’는 ' + it.exprs.join(', ') + '로 모두 ' + it.cnt + '가지입니다.',
          parentTip: '기준 수를 작은 수부터 차례로 대입해 빠뜨리지 않고 ‘몇의 몇 배’를 모두 찾는 3차시 심화입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv4_double_times_chain',
      lessonIds: ['2-1-u6-l4', '2-1-u6-l7'],
      level: 4,
      family: 'f_times_chain',
      layoutWidth: 'full',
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
              '1단계: <b>' + base + '의 ' + m1 + '배</b>를 먼저 구해요.',
              '2단계: 1단계에서 구한 수의 <b>' + m2 + '배</b>를 구해요.'
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '1단계: ' + base + '의 ' + m1 + '배 = ' + repAdd(base, m1) + ' = ' + mid + '이에요.',
            '2단계: ' + mid + '의 ' + m2 + '배 = ' + repAdd(mid, m2) + ' = ' + ans + '이에요.'
          ],
          explanation: base + '의 ' + m1 + '배는 ' + mid + '이고, ' + mid + '의 ' + m2 + '배는 ' + repAdd(mid, m2) + ' = ' + ans + '입니다.',
          parentTip: '연속된 배수 관계를 1단계·2단계로 나누어 차근차근 구하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_lv4_sub_groups_mul',
      lessonIds: ['2-1-u6-l5', '2-1-u6-l7'],
      level: 4,
      family: 'f_mul_struct',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a = rng.int(3, 6);
        const b = rng.int(4, 6);
        const subG = rng.pick([1, 2]);
        const resG = b - subG;
        return {
          fp: 'u21_6_subg_' + a + '_' + b + '_' + subG,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          sourceTag: '★심화 · 묶음 덜어내기',
          prompt: '<b>' + a + ' × ' + b + '</b>보다 <b>' + (a * subG) + ' 작은 수</b>를 하나의 곱셈식으로 나타내면 <b>' + a + ' × □</b>입니다. □ 안에 알맞은 수는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' × ' + b + ' − ' + (a * subG) + ' = ' + a + ' ×</b> <span class="inline-blank sm"></span>' },
          inputType: 'keypad',
          answer: String(resG),
          answerDisplay: String(resG) + ' (' + a + ' × ' + resG + ')',
          hints: [
            a + ' × ' + ko.w(b, '은/는') + ' ' + ko.w(a, '이/가') + ' ' + b + '묶음이고, ' + ko.w(a * subG, '은/는') + ' ' + ko.w(a, '이/가') + ' ' + subG + '묶음이에요.',
            b + '묶음에서 ' + subG + '묶음을 빼면 ' + resG + '묶음이 돼요.'
          ],
          explanation: ko.w(a, '이/가') + ' ' + b + '묶음에서 ' + subG + '묶음을 덜어내면 ' + resG + '묶음이므로 □ = ' + resG + '입니다.',
          parentTip: '묶음 수끼리 빼서 곱셈식을 바로 변형하는 곱셈 구조 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv4_ways_to_make_prod',
      lessonIds: ['2-1-u6-l5', '2-1-u6-l6', '2-1-u6-l7'],
      level: 4,
      family: 'f_prod_ways',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { n: 12, exprs: ['2 × 6', '3 × 4', '4 × 3', '6 × 2'], cnt: 4 },
          { n: 16, exprs: ['2 × 8', '4 × 4', '8 × 2'], cnt: 3 },
          { n: 18, exprs: ['2 × 9', '3 × 6', '6 × 3', '9 × 2'], cnt: 4 },
          { n: 24, exprs: ['3 × 8', '4 × 6', '6 × 4', '8 × 3'], cnt: 4 }
        ];
        const it = rng.pick(cases);
        return {
          fp: 'u21_6_ways_' + it.n,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          sourceTag: '★심화 · 곱셈식 모두 찾기',
          prompt: '2부터 9까지의 두 수를 곱하여 <b>' + it.n + '</b>' + ko.j(it.n, '이/가') + ' 되는 곱셈식 <b>(앞 수) × (뒤 수)</b>는 모두 몇 가지 만들 수 있나요?<br/>(예: 3 × 4와 4 × 3은 서로 다른 식으로 셉니다.)',
          inputType: 'keypad',
          answerUnit: '가지',
          answer: String(it.cnt),
          answerDisplay: it.cnt + '가지 (' + it.exprs.join(', ') + ')',
          hints: ['앞 수가 2일 때, 3일 때, 4일 때... 순서대로 뛰어 세며 찾아보세요.', it.exprs.join(', ') + '로 모두 ' + it.cnt + '가지예요.'],
          explanation: '곱이 ' + ko.w(it.n, '이/가') + ' 되는 식은 ' + it.exprs.join(', ') + '로 모두 ' + it.cnt + '가지입니다.',
          parentTip: '작은 수부터 차례대로 대입해 빠뜨리지 않고 모두 찾는 체계적 경우의 수 훈련입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv4_equalize_plates_bundle',
      lessonIds: ['2-1-u6-l6', '2-1-u6-l7'],
      level: 4,
      family: 'f_equalize_mul',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { fp: 'c1', groups: [{ label: '가', count: 3 }, { label: '나', count: 5 }, { label: '다', count: 4 }], moveTxt: '나에서 가로 1개 옮김', eq: '4 × 3 = 12', wrongs: ['가에서 나로 1개 옮김', '다에서 가로 1개 옮김', '나에서 다로 1개 옮김'], per: 4 },
          { fp: 'c2', groups: [{ label: '가', count: 6 }, { label: '나', count: 4 }, { label: '다', count: 5 }], moveTxt: '가에서 나로 1개 옮김', eq: '5 × 3 = 15', wrongs: ['나에서 가로 1개 옮김', '다에서 나로 1개 옮김', '가에서 다로 1개 옮김'], per: 5 },
          { fp: 'c3', groups: [{ label: '가', count: 3 }, { label: '나', count: 3 }, { label: '다', count: 5 }, { label: '라', count: 5 }], moveTxt: '다·라에서 가·나로 1개씩 옮김', eq: '4 × 4 = 16', wrongs: ['가·나에서 다·라로 1개씩 옮김', '다에서 라로 1개 옮김', '가에서 나로 1개 옮김'], per: 4 }
        ];
        const sc = rng.pick(cases);
        const ans = sc.moveTxt + ' (' + sc.eq + ')';
        const wrongs = sc.wrongs.map(function (w) { return w; });
        return {
          fp: 'u21_6_epb_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l6',
          sourceTag: '★심화 · 고르게 옮겨 곱셈 만들기',
          prompt: '접시마다 사탕 수가 달라 하나의 곱셈식으로 나타낼 수 없습니다. 사탕을 옮겨 <b>모든 접시를 똑같은 개수로 맞추는 바른 방법</b>을 고르세요.',
          visual: {
            type: 'mul-unequal-groups',
            title: '접시별 사탕 개수',
            kind: 'candy',
            showCounts: true,
            groups: sc.groups
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, wrongs),
          answer: ans,
          answerDisplay: ans,
          hints: ['가장 많은 접시에서 가장 적은 접시로 사탕을 옮겨 모든 접시가 ' + sc.per + '개씩 되게 해 보세요.', '바른 방법은 ‘' + ans + '’이에요.'],
          explanation: sc.moveTxt + '면 모든 접시가 ' + sc.per + '개씩 똑같아져 곱셈식 ' + sc.eq + '로 나타낼 수 있습니다.',
          parentTip: '고르게 맞추기를 통해 불균등 묶음을 곱셈식으로 바꾸는 사고력 문항입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv4_legs_two_animals',
      lessonIds: ['2-1-u6-l6', '2-1-u6-l7'],
      level: 4,
      family: 'f_legs_mix',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const birds = rng.int(2, 5);
        const dogs = rng.int(2, 4);
        const ans = birds * 2 + dogs * 4;
        return {
          fp: 'u21_6_legs_' + birds + '_' + dogs,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l6',
          sourceTag: '★심화 · 두 묶음 합계',
          prompt: '농장에 다리가 2개인 <b>병아리 ' + birds + '마리</b>와 다리가 4개인 <b>강아지 ' + dogs + '마리</b>가 있습니다. 병아리와 강아지의 <b>다리는 모두 몇 개</b>인가요?',
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: [
            '병아리 다리: 2 × ' + birds + ' = ' + (birds * 2) + '개, 강아지 다리: 4 × ' + dogs + ' = ' + (dogs * 4) + '개예요.',
            (birds * 2) + ' + ' + (dogs * 4) + ' = ' + ans + '개예요.'
          ],
          explanation: '병아리 다리(' + (birds * 2) + '개) + 강아지 다리(' + (dogs * 4) + '개) = ' + ans + '개입니다.',
          parentTip: '서로 다른 두 묶음을 각각 곱셈식으로 구해 합치는 3단계 종합 문제입니다.'
        };
      }
    },
    {
      id: 'u21_6_lv4_tree_spacing_cm',
      lessonIds: ['2-1-u6-l7'],
      level: 4,
      family: 'f_interval_mul',
      layoutWidth: 'full',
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
            '나무가 ' + trees + '그루일 때 사이의 간격은 ' + trees + '칸이 아니라 ' + spaces + '칸이에요.',
            gap + ' cm씩 ' + spaces + '간격이므로 ' + gap + ' × ' + spaces + ' = ' + ans + ' cm예요.'
          ],
          explanation: '나무 ' + trees + '그루 사이의 간격은 ' + spaces + '칸이므로 ' + gap + ' × ' + spaces + ' = ' + ans + ' cm입니다.',
          parentTip: '‘나무 수 − 1 = 간격 수’ 원리를 그림에서 간격 칸을 직접 세며 확인하게 해 주세요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-1-u6', templates);
})(window);
