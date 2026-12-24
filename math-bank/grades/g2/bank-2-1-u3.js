/* =========================================================
   grades/g2/bank-2-1-u3.js · 2학년 1학기 3단원 [덧셈과 뺄셈] 정석 Lv.1~2 (31종)
   - 2022 개정 2-1 교과서(60~89쪽) & 수학익힘(33~52쪽) 10개 전 차시 원형 구성
   - 구조화 분리: 정석 Lv.3~4는 bank-2-1-u3-lv34.js, 변형·오개념·PDF전용은 variants/2-1-u3-*.js
   - 선행 금지: 세 자리±세 자리, 100−두 자리, 음수 결과, 곱셈·나눗셈 기호 절대 금지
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

  function pickTwoNames(rng) {
    const arr = rng.shuffle(NAMES.slice());
    return [arr[0], arr[1]];
  }

  const templates = [
    /* ======================== LV.1 기본·개념 (14종) ======================== */
    {
      id: 'u21_3_lv1_add_2d1d_carry',
      lessonIds: ['2-1-u3-l1'],
      level: 1,
      family: 'f_add_2d1d',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a10 = rng.int(1, 8);
        const a1 = rng.int(3, 9);
        const b = rng.int(10 - a1, 9);
        const a = a10 * 10 + a1;
        const ans = a + b;
        if (ans >= 100) return null;
        const style = rng.pick(['v', 'h21', 'h12']);
        const exprHtml = style === 'h12'
          ? ('<b>' + b + ' + ' + a + ' =</b> <span class="inline-blank"></span>')
          : ('<b>' + a + ' + ' + b + ' =</b> <span class="inline-blank"></span>');
        return {
          fp: 'u21_3_a21_' + a + '_' + b + '_' + style,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l1',
          sourceTag: '교과서 개념',
          prompt: style === 'v' ? '자리를 맞추어 세로셈을 계산해 보세요.' : '받아올림에 주의하여 덧셈을 계산해 보세요.',
          visual: style === 'v'
            ? { type: 'vertical-calc', op: '+', a: a, b: b }
            : { type: 'formula-card', html: exprHtml },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리끼리 더하면 ' + a1 + ' + ' + b + ' = ' + (a1 + b) + '이므로 10을 십의 자리로 올려요.',
            '십의 자리는 ' + a10 + ' + 1 = ' + (a10 + 1) + '이므로 답은 ' + ans + '이에요.'
          ],
          explanation: '일의 자리 ' + a1 + ' + ' + b + ' = ' + (a1 + b) + '(1 올림), 십의 자리 ' + a10 + ' + 1 = ' + (a10 + 1) + '이므로 ' + ans + '입니다.',
          parentTip: '한 자리 수가 앞에 나와도(예: 8+39) 일의 자리끼리 먼저 더해 받아올림하도록 지도해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv1_add_2d1d_split10',
      lessonIds: ['2-1-u3-l1'],
      level: 1,
      family: 'f_strat_add1',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a10 = rng.int(1, 7);
        const a1 = rng.int(6, 9);
        const need = 10 - a1;
        const rem = rng.int(1, 9 - need);
        const b = need + rem;
        const a = a10 * 10 + a1;
        const next10 = (a10 + 1) * 10;
        const ans = a + b;
        return {
          fp: 'u21_3_a21sp_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l1',
          sourceTag: '교과서 원리 · 10 만들어 더하기',
          prompt: '<b>' + a + ' + ' + b + '</b>' + ko.j(b, '을/를') + ' 10을 만들어 계산하려고 합니다. 그림의 <b>㉠, ㉡</b>에 알맞은 수를 써넣으세요.',
          visual: {
            type: 'calc-strategy-box',
            mode: 'split10',
            op: '+',
            left: String(a),
            right: String(b),
            splitSide: 'right',
            part1: String(need),
            part2: '㉠',
            resultLabel: '㉡',
            stepText: a + ' + ' + need + ' = ' + next10 + ' → ' + next10 + ' + ㉠ = ㉡'
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 1 },
            { id: 'b', label: '㉡', maxLen: 2 }
          ],
          answer: [String(rem), String(ans)],
          answerDisplay: '㉠ ' + rem + ', ㉡ ' + ans,
          hints: [
            ko.w(b, '을/를') + ' ' + ko.w(need, '과/와') + ' ㉠으로 가르면 ㉠ = ' + b + ' − ' + need + ' = ' + rem + '이에요.',
            next10 + ' + ' + rem + ' = ' + ans + '이므로 ㉡ = ' + ans + '이에요.'
          ],
          explanation: ko.w(b, '을/를') + ' ' + ko.w(need, '과/와') + ' ' + rem + '으로 가른 뒤 ' + a + ' + ' + need + ' = ' + next10 + ', ' + next10 + ' + ' + rem + ' = ' + ans + '입니다.',
          parentTip: '교과서 64~65쪽 원리입니다. 먼저 몇십을 만들고 남은 수를 더하는 암산 전략을 익혀 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv1_add_2d2d_carry',
      lessonIds: ['2-1-u3-l2', '2-1-u3-l10'],
      level: 1,
      family: 'f_add_2d2d',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a1 = rng.int(4, 9);
        const b1 = rng.int(10 - a1, 9);
        const a10 = rng.int(1, 5);
        const b10 = rng.int(1, 3);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a + b;
        const useVert = rng.bool();
        return {
          fp: 'u21_3_a22_' + a + '_' + b + '_' + (useVert ? 'v' : 'h'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l2',
          sourceTag: '교과서 개념',
          prompt: useVert ? '받아올림에 주의하여 세로셈을 계산해 보세요.' : '받아올림에 주의하여 가로셈을 계산해 보세요.',
          visual: useVert
            ? { type: 'vertical-calc', op: '+', a: a, b: b }
            : { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리 ' + a1 + ' + ' + b1 + ' = ' + (a1 + b1) + '이므로 십의 자리로 1을 받아올림해요.',
            '십의 자리 ' + a10 + ' + ' + b10 + ' + 1 = ' + (a10 + b10 + 1) + '이므로 ' + ans + '이에요.'
          ],
          explanation: '일의 자리 ' + a1 + ' + ' + b1 + ' = ' + (a1 + b1) + '(1 올림), 십의 자리 ' + a10 + ' + ' + b10 + ' + 1 = ' + (a10 + b10 + 1) + '이므로 ' + ans + '입니다.',
          parentTip: '받아올림한 작은 1을 십의 자리 위에 표시하고 함께 더하는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv1_add_over100',
      lessonIds: ['2-1-u3-l3', '2-1-u3-l10'],
      level: 1,
      family: 'f_add_over100',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a10 = rng.int(5, 8);
        const b10 = rng.int(5, 8);
        const a1 = rng.int(3, 9);
        const b1 = rng.int(1, 9);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a + b;
        const hasCarry1 = (a1 + b1) >= 10;
        return {
          fp: 'u21_3_ao100_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l3',
          sourceTag: '교과서 개념 · 합 100 이상',
          prompt: '합이 100이 넘는 덧셈을 계산해 보세요.',
          visual: { type: 'vertical-calc', op: '+', a: a, b: b },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리: ' + a1 + ' + ' + b1 + ' = ' + (a1 + b1) + (hasCarry1 ? ' (십의 자리로 1 올림)' : ''),
            '십의 자리 합이 10을 넘으면 백의 자리에 1을 써서 ' + ko.w(ans, '이/가') + ' 돼요.'
          ],
          explanation: a + ' + ' + b + ' = ' + ans + '입니다.',
          parentTip: '교과서 70~71쪽처럼 십의 자리 합이 10 이상이면 백의 자리가 생겨 세 자리 수가 됨을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv1_sub_2d1d_borrow',
      lessonIds: ['2-1-u3-l4'],
      level: 1,
      family: 'f_sub_2d1d',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a10 = rng.int(2, 9);
        const a1 = rng.int(0, 7);
        const b = rng.int(a1 + 1, 9);
        const a = a10 * 10 + a1;
        const ans = a - b;
        const useVert = rng.bool();
        return {
          fp: 'u21_3_s21_' + a + '_' + b + '_' + (useVert ? 'v' : 'h'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l4',
          sourceTag: '교과서 개념',
          prompt: useVert ? '자리를 맞추어 세로셈을 계산해 보세요.' : '받아내림에 주의하여 뺄셈을 계산해 보세요.',
          visual: useVert
            ? { type: 'vertical-calc', op: '−', a: a, b: b }
            : { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리 ' + a1 + '에서 ' + ko.w(b, '을/를') + ' 뺄 수 없어 십의 자리에서 10을 받아내림해요.',
            (10 + a1) + ' − ' + b + ' = ' + (10 + a1 - b) + ', 십의 자리는 ' + (a10 - 1) + '이므로 ' + ans + '이에요.'
          ],
          explanation: '십의 자리에서 10을 받아내림하여 계산하면 ' + a + ' − ' + b + ' = ' + ans + '입니다.',
          parentTip: '한 자리 수를 일의 자리에 맞추고 받아내림으로 1 줄어든 십의 자리를 꼭 표시하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv1_sub_2d1d_split10',
      lessonIds: ['2-1-u3-l4'],
      level: 1,
      family: 'f_strat_sub1',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a10 = rng.int(2, 8);
        const a1 = rng.int(2, 5);
        const rem = rng.int(2, 9 - a1);
        const b = a1 + rem;
        const a = a10 * 10 + a1;
        const round10 = a10 * 10;
        const ans = a - b;
        return {
          fp: 'u21_3_s21sp_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l4',
          sourceTag: '교과서 원리 · 갈라 빼기',
          prompt: '<b>' + a + ' − ' + b + '</b>' + ko.j(b, '을/를') + ' 몇십을 먼저 만들어 계산하려고 합니다. 그림의 <b>㉠, ㉡</b>에 알맞은 수를 써넣으세요.',
          visual: {
            type: 'calc-strategy-box',
            mode: 'split10',
            op: '−',
            left: String(a),
            right: String(b),
            splitSide: 'right',
            part1: String(a1),
            part2: '㉠',
            resultLabel: '㉡',
            stepText: a + ' − ' + a1 + ' = ' + round10 + ' → ' + round10 + ' − ㉠ = ㉡'
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 1 },
            { id: 'b', label: '㉡', maxLen: 2 }
          ],
          answer: [String(rem), String(ans)],
          answerDisplay: '㉠ ' + rem + ', ㉡ ' + ans,
          hints: [
            ko.w(b, '을/를') + ' ' + ko.w(a1, '과/와') + ' ㉠으로 가르면 ㉠ = ' + b + ' − ' + a1 + ' = ' + rem + '이에요.',
            round10 + '에서 ' + ko.w(rem, '을/를') + ' 더 빼면 ㉡ = ' + ans + '이에요.'
          ],
          explanation: ko.w(b, '을/를') + ' ' + ko.w(a1, '과/와') + ' ' + rem + '으로 갈라 ' + a + ' − ' + a1 + ' = ' + round10 + ', ' + round10 + ' − ' + rem + ' = ' + ans + '입니다.',
          parentTip: '교과서 72~73쪽 원리입니다. 일의 자리를 먼저 덜어 몇십을 만든 뒤 나머지를 빼는 전략입니다.'
        };
      }
    },
    {
      id: 'u21_3_lv1_sub_tens_round',
      lessonIds: ['2-1-u3-l5', '2-1-u3-l10'],
      level: 1,
      family: 'f_sub_tens',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a10 = rng.int(4, 9);
        const b10 = rng.int(1, a10 - 2);
        const b1 = rng.int(2, 9);
        const a = a10 * 10;
        const b = b10 * 10 + b1;
        const ans = a - b;
        const useVert = rng.bool();
        return {
          fp: 'u21_3_sbr_' + a + '_' + b + '_' + (useVert ? 'v' : 'h'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l5',
          sourceTag: '교과서 개념 · 몇십 − 두 자리',
          prompt: '몇십에서 두 자리 수를 빼 보세요.',
          visual: useVert
            ? { type: 'vertical-calc', op: '−', a: a, b: b }
            : { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '십의 자리 ' + a10 + '에서 10을 받아내려 10 − ' + b1 + ' = ' + ko.w(10 - b1, '을/를') + ' 먼저 구해요.',
            '십의 자리는 ' + (a10 - 1) + ' − ' + b10 + ' = ' + (a10 - 1 - b10) + '이므로 ' + ans + '이에요.'
          ],
          explanation: a + ' − ' + (b10 * 10) + ' = ' + (a - b10 * 10) + ', ' + (a - b10 * 10) + ' − ' + b1 + ' = ' + ans + '입니다.',
          parentTip: '교과서 76~77쪽처럼 일의 자리가 0일 때 십의 자리 1묶음을 일 모형 10개로 바꾸어 빼게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv1_sub_2d2d_borrow',
      lessonIds: ['2-1-u3-l6', '2-1-u3-l10'],
      level: 1,
      family: 'f_sub_2d2d',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a1 = rng.int(1, 6);
        const b1 = rng.int(a1 + 1, 9);
        const b10 = rng.int(1, 5);
        const a10 = rng.int(b10 + 1, 9);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a - b;
        return {
          fp: 'u21_3_sb22_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l6',
          sourceTag: '교과서 개념 · 세로셈',
          prompt: '받아내림에 주의하여 세로셈을 계산해 보세요.',
          visual: { type: 'vertical-calc', op: '−', a: a, b: b },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리 ' + a1 + '에서 ' + ko.w(b1, '을/를') + ' 뺄 수 없으므로 십의 자리에서 10을 받아내림해요.',
            '일의 자리 ' + (10 + a1) + ' − ' + b1 + ' = ' + (10 + a1 - b1) + ', 십의 자리 ' + (a10 - 1) + ' − ' + b10 + ' = ' + (a10 - 1 - b10) + ' → ' + ans + '!'
          ],
          explanation: '십의 자리에서 10을 받아내림하면 ' + a + ' − ' + b + ' = ' + ans + '입니다.',
          parentTip: '십의 자리 숫자에 빗금을 긋고 1 작아진 수(' + (a10 - 1) + ')를 적어 두고 계산하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv1_sub_2d2d_horiz',
      lessonIds: ['2-1-u3-l6'],
      level: 1,
      family: 'f_sub_2d2d',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a1 = rng.int(1, 6);
        const b1 = rng.int(a1 + 1, 9);
        const b10 = rng.int(1, 5);
        const a10 = rng.int(b10 + 1, 9);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a - b;
        return {
          fp: 'u21_3_sb22h_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l6',
          sourceTag: '교과서 79쪽 원형 · 가로셈',
          prompt: '받아내림에 주의하여 가로셈 뺄셈을 계산해 보세요.',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '세로셈으로 바꾸어 십의 자리에서 10을 받아내려 계산해 보세요.',
            '일의 자리 ' + (10 + a1) + ' − ' + b1 + ' = ' + (10 + a1 - b1) + ', 십의 자리 ' + (a10 - 1) + ' − ' + b10 + ' = ' + (a10 - 1 - b10) + ' → ' + ans + '!'
          ],
          explanation: a + ' − ' + b + ' = ' + ans + '입니다.',
          parentTip: '교과서 79쪽·익힘 44쪽 가로셈 원형입니다. 가로셈이 헷갈리면 빈 곳에 세로셈으로 적어 풀게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv1_three_step_bridge',
      lessonIds: ['2-1-u3-l7'],
      level: 1,
      family: 'f_three_basic',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const isAddFirst = rng.bool();
        let a, b, c, mid, fin, op1, op2;
        if (isAddFirst) {
          a = rng.int(18, 42);
          b = rng.int(12, 34);
          mid = a + b;
          if (mid > 88) return null;
          c = rng.int(11, Math.min(34, mid - 5));
          fin = mid - c;
          op1 = '+'; op2 = '−';
        } else {
          a = rng.int(44, 78);
          b = rng.int(14, 31);
          mid = a - b;
          c = rng.int(11, Math.min(34, 95 - mid));
          fin = mid + c;
          op1 = '−'; op2 = '+';
        }
        return {
          fp: 'u21_3_3sb_' + op1 + '_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l7',
          sourceTag: '교과서 원형 · 세 수의 계산',
          prompt: '앞에서부터 차례대로 계산하여 <b>① 앞 두 수의 결과</b>와 <b>② 최종 답</b>을 써넣으세요.',
          visual: {
            type: 'three-step-bridge',
            a: String(a), b: String(b), c: String(c),
            op1: op1, op2: op2,
            midVal: '①', finVal: '②', eqVal: '□'
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'm', label: '① 앞 두 수', maxLen: 2 },
            { id: 'f', label: '② 최종 답', maxLen: 2 }
          ],
          answer: [String(mid), String(fin)],
          answerDisplay: '① ' + mid + ', ② ' + fin,
          hints: [
            '먼저 앞의 두 수 ' + a + ' ' + op1 + ' ' + b + ' = ' + ko.w(mid, '을/를') + ' 구해요.',
            '이어서 ' + mid + ' ' + op2 + ' ' + c + ' = ' + ko.w(fin, '을/를') + ' 계산해요.'
          ],
          explanation: '① ' + a + ' ' + op1 + ' ' + b + ' = ' + mid + ', ② ' + mid + ' ' + op2 + ' ' + c + ' = ' + fin + '입니다.',
          parentTip: '교과서 80~81쪽 아치 도판 원형입니다. 중간 답(①)을 적고 이어서 계산하는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv1_three_horiz_basic',
      lessonIds: ['2-1-u3-l7'],
      level: 1,
      family: 'f_three_basic',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const isAddFirst = rng.bool();
        let a, b, c, mid, fin, op1, op2;
        if (isAddFirst) {
          a = rng.int(16, 39);
          b = rng.int(13, 29);
          mid = a + b;
          c = rng.int(11, Math.min(28, mid - 6));
          fin = mid - c;
          op1 = '+'; op2 = '−';
        } else {
          a = rng.int(34, 68);
          b = rng.int(14, 27);
          mid = a - b;
          c = rng.int(12, Math.min(29, 95 - mid));
          fin = mid + c;
          op1 = '−'; op2 = '+';
        }
        return {
          fp: 'u21_3_3hb_' + op1 + '_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l7',
          sourceTag: '익힘 46쪽 2번 원형 · 세 수 가로셈',
          prompt: '앞에서부터 차례대로 세 수의 계산을 해 보세요.',
          visual: { type: 'formula-card', html: '<b>' + a + ' ' + op1 + ' ' + b + ' ' + op2 + ' ' + c + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(fin),
          answerDisplay: String(fin),
          hints: [
            '먼저 앞의 두 수 ' + a + ' ' + op1 + ' ' + b + ' = ' + mid + '이에요.',
            mid + ' ' + op2 + ' ' + c + ' = ' + fin + '이에요.'
          ],
          explanation: a + ' ' + op1 + ' ' + b + ' = ' + mid + ', ' + mid + ' ' + op2 + ' ' + c + ' = ' + fin + '입니다.',
          parentTip: '익힘 46쪽 2번 원형입니다. 앞 두 수의 계산 결과를 위에 작게 적어 두고 이어서 계산하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv1_tape_relation',
      lessonIds: ['2-1-u3-l8', '2-1-u3-l9'],
      level: 1,
      family: 'f_tape_rel',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const partA = rng.int(16, 38);
        const partB = rng.int(15, 36);
        const whole = partA + partB;
        const askWhole = rng.bool();
        if (askWhole) {
          return {
            fp: 'u21_3_tpw_' + partA + '_' + partB,
            lessonId: (ctx && ctx.lessonId) || '2-1-u3-l8',
            sourceTag: '교과서 개념 · 전체와 부분',
            prompt: '띠 그림을 보고 <b>전체(□)</b>에 알맞은 수를 구해 보세요.',
            visual: { type: 'tape-part-whole', wholeLabel: '전체 = □', partA: String(partA), partB: String(partB) },
            inputType: 'keypad',
            answer: String(whole),
            answerDisplay: String(whole),
            hints: ['전체는 두 부분을 더해서 구해요.', partA + ' + ' + partB + ' = ' + whole + '이에요.'],
            explanation: '전체 = ' + partA + ' + ' + partB + ' = ' + whole + '입니다.',
            parentTip: '‘전체 = 부분 + 부분, 부분 = 전체 − 다른 부분’ 관계를 띠 그림으로 익혀 주세요.'
          };
        }
        return {
          fp: 'u21_3_tpp_' + whole + '_' + partA,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l8',
          sourceTag: '교과서 개념 · 전체와 부분',
          prompt: '띠 그림을 보고 빈 부분 <b>□</b>에 알맞은 수를 구해 보세요.',
          visual: { type: 'tape-part-whole', wholeLabel: '전체 ' + whole, partA: String(partA), partB: '□' },
          inputType: 'keypad',
          answer: String(partB),
          answerDisplay: String(partB),
          hints: ['나머지 부분은 전체에서 알고 있는 부분을 빼서 구해요.', whole + ' − ' + partA + ' = ' + partB + '이에요.'],
          explanation: '□ = ' + whole + ' − ' + partA + ' = ' + partB + '입니다.',
          parentTip: '띠 그림에서 전체가 맨 위에 있으므로 부분을 구할 때는 뺄셈을 합니다.'
        };
      }
    },
    {
      id: 'u21_3_lv1_rel_pick_add_sub',
      lessonIds: ['2-1-u3-l8'],
      level: 1,
      family: 'f_rel_eq',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(12, 36);
        const b = rng.int(11, 32);
        if (a === b) return null;
        const c = a + b;
        const fromAdd = rng.bool();
        if (fromAdd) {
          const ans = c + ' − ' + a + ' = ' + b;
          return {
            fp: 'u21_3_rpas_a_' + a + '_' + b,
            lessonId: (ctx && ctx.lessonId) || '2-1-u3-l8',
            sourceTag: '교과서 82쪽 원형 · 덧셈→뺄셈',
            prompt: '덧셈식 <b>' + a + ' + ' + b + ' = ' + c + '</b>' + ko.j(c, '을/를') + ' 보고 만들 수 있는 바른 <b>뺄셈식</b>을 고르세요.',
            visual: { type: 'tape-part-whole', wholeLabel: '전체 ' + c, partA: String(a), partB: String(b) },
            inputType: 'choice',
            choices: uniqueChoices(rng, ans, [
              a + ' − ' + b + ' = ' + c,
              b + ' − ' + a + ' = ' + c,
              c + ' − ' + a + ' = ' + (b + 10)
            ]),
            answer: ans,
            answerDisplay: ans,
            hints: ['합 ' + ko.w(c, '이/가') + ' 뺄셈식의 맨 앞에 와야 해요.', c + ' − ' + a + ' = ' + b + '이에요.'],
            explanation: '덧셈식의 합 ' + c + '에서 한 부분 ' + ko.w(a, '을/를') + ' 빼면 다른 부분 ' + ko.w(b, '이/가') + ' 되므로 ' + ans + '입니다.',
            parentTip: '교과서 82쪽 1번 원형입니다. 덧셈식을 뺄셈식으로 바꾸는 첫 연습입니다.'
          };
        }
        const ans = b + ' + ' + a + ' = ' + c;
        return {
          fp: 'u21_3_rpas_s_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l8',
          sourceTag: '교과서 83쪽 원형 · 뺄셈→덧셈',
          prompt: '뺄셈식 <b>' + c + ' − ' + a + ' = ' + b + '</b>' + ko.j(b, '을/를') + ' 보고 만들 수 있는 바른 <b>덧셈식</b>을 고르세요.',
          visual: { type: 'tape-part-whole', wholeLabel: '전체 ' + c, partA: String(a), partB: String(b) },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            c + ' + ' + a + ' = ' + b,
            c + ' + ' + b + ' = ' + a,
            a + ' + ' + b + ' = ' + (c - 10)
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['두 부분(' + a + ', ' + b + ')을 더하면 처음 전체 수 ' + ko.w(c, '이/가') + ' 돼요.', b + ' + ' + a + ' = ' + c + '이에요.'],
          explanation: '뺀 수 ' + ko.w(a, '과/와') + ' 남은 수 ' + ko.w(b, '을/를') + ' 더하면 처음 수 ' + ko.w(c, '이/가') + ' 되므로 ' + ans + '입니다.',
          parentTip: '교과서 83쪽 2번 원형입니다. 뺄셈식에서 두 부분을 더해 전체가 됨을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv1_word_to_box_eq',
      lessonIds: ['2-1-u3-l9'],
      level: 1,
      family: 'f_box_eq',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const mode = rng.pick(['add_mid', 'sub_start', 'sub_mid']);
        const part1 = rng.int(16, 36);
        const part2 = rng.int(14, 34);
        const whole = part1 + part2;
        let prompt, visual, ans, cands, hint1, exp;
        if (mode === 'add_mid') {
          prompt = ko.w(name, '이/가') + ' 구슬을 <b>' + part1 + '개</b> 가지고 있었습니다. □개를 더 받아서 모두 <b>' + whole + '개</b>가 되었습니다. 알맞은 식을 고르세요.';
          visual = { type: 'tape-part-whole', wholeLabel: '모두 ' + whole + '개', partA: part1 + '개', partB: '□개' };
          ans = part1 + ' + □ = ' + whole;
          cands = [part1 + ' − □ = ' + whole, '□ − ' + part1 + ' = ' + whole, whole + ' + □ = ' + part1];
          hint1 = '처음 ' + part1 + '개에 더 받은 □개를 더하면 ' + whole + '개가 돼요.';
          exp = part1 + '개에 □개를 더해 ' + whole + '개가 되었으므로 ' + ans + '입니다.';
        } else if (mode === 'sub_start') {
          prompt = ko.w(name, '이/가') + ' 사과 □개 중에서 <b>' + part1 + '개</b>를 먹었더니 <b>' + part2 + '개</b>가 남았습니다. 알맞은 식을 고르세요.';
          visual = { type: 'tape-part-whole', wholeLabel: '처음 □개', partA: part1 + '개', partB: part2 + '개' };
          ans = '□ − ' + part1 + ' = ' + part2;
          cands = ['□ + ' + part1 + ' = ' + part2, part1 + ' − □ = ' + part2, part2 + ' − □ = ' + part1];
          hint1 = '처음 있던 □개에서 먹은 ' + part1 + '개를 빼면 남은 ' + part2 + '개가 돼요.';
          exp = '처음 수 □에서 ' + part1 + '개를 빼서 ' + part2 + '개가 남았으므로 ' + ans + '입니다.';
        } else {
          prompt = '색종이 <b>' + whole + '장</b> 중에서 □장을 사용했더니 <b>' + part2 + '장</b>이 남았습니다. 알맞은 식을 고르세요.';
          visual = { type: 'tape-part-whole', wholeLabel: '전체 ' + whole + '장', partA: '□장', partB: part2 + '장' };
          ans = whole + ' − □ = ' + part2;
          cands = [whole + ' + □ = ' + part2, '□ − ' + whole + ' = ' + part2, part2 + ' − □ = ' + whole];
          hint1 = '전체 ' + whole + '장에서 사용한 □장을 빼면 ' + part2 + '장이 남아요.';
          exp = '전체 ' + whole + '장에서 □장을 빼서 ' + part2 + '장이 남았으므로 ' + ans + '입니다.';
        }
        return {
          fp: 'u21_3_w2b_' + mode + '_' + part1 + '_' + part2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l9',
          sourceTag: '교과서 개념 · □ 식 세우기',
          prompt: prompt,
          visual: visual,
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, cands),
          answer: ans,
          answerDisplay: ans,
          hints: [hint1, '띠 그림의 전체와 부분 위치를 보고 식을 고르세요.'],
          explanation: exp,
          parentTip: '이야기의 흐름 그대로 모르는 값을 □로 놓아 식을 세우는 연습입니다.'
        };
      }
    },

    /* ======================== LV.2 핵심 유형 (17종) ======================== */
    {
      id: 'u21_3_lv2_add_2d1d_cmp',
      lessonIds: ['2-1-u3-l1'],
      level: 2,
      family: 'f_add_2d1d_cmp',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const items = [];
        const usedSums = {};
        let guard = 0;
        while (items.length < 4 && guard < 120) {
          guard++;
          const a10 = rng.int(2, 7);
          const a1 = rng.int(4, 9);
          const b = rng.int(10 - a1, 9);
          const a = a10 * 10 + a1;
          const sum = a + b;
          if (sum >= 100 || usedSums[sum]) continue;
          usedSums[sum] = true;
          items.push({ expr: a + ' + ' + b, sum: sum });
        }
        if (items.length < 4) return null;
        items.sort(function (x, y) { return y.sum - x.sum; });
        const best = items[0];
        return {
          fp: 'u21_3_a21cmp_' + items.map(function (it) { return it.sum; }).join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l1',
          sourceTag: '익힘 원형 · 합 비교',
          prompt: '다음 덧셈식 중 계산 결과가 <b>가장 큰 식</b>을 고르세요.',
          inputType: 'choice',
          choices: rng.shuffle(items.map(function (it) { return it.expr; })),
          answer: best.expr,
          answerDisplay: best.expr + ' (= ' + best.sum + ')',
          hints: [
            '받아올림에 주의하여 각 식의 합을 차례로 구해 보세요.',
            best.expr + ' = ' + best.sum + '으로 가장 커요.'
          ],
          explanation: items.map(function (it) { return it.expr + ' = ' + it.sum; }).join(', ') + '이므로 가장 큰 식은 ' + best.expr + '입니다.',
          parentTip: '익힘 35쪽 3번처럼 여러 덧셈식의 합을 구해 크기를 비교하는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_3_lv2_add_2d1d_word',
      lessonIds: ['2-1-u3-l1'],
      level: 2,
      family: 'f_add_2d1d',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const a10 = rng.int(1, 6);
        const a1 = rng.int(5, 9);
        const b = rng.int(10 - a1, 9);
        const a = a10 * 10 + a1;
        const ans = a + b;
        const sc = rng.pick([
          { i1: '병뚜껑', i2: '종이 상자', tot: '재활용품', unit: '개' },
          { i1: '빨간 구슬', i2: '파란 구슬', tot: '구슬', unit: '개' },
          { i1: '동화책', i2: '그림책', tot: '책', unit: '권' }
        ]);
        return {
          fp: 'u21_3_a21w_' + a + '_' + b + '_' + sc.i1.slice(0, 2),
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l1',
          sourceTag: '익힘 35쪽 4번 원형 · 받아올림 문장제',
          prompt: ko.w(name, '이/가') + ' <b>' + sc.i1 + ' ' + a + sc.unit + '</b>' + ko.j(sc.unit, '과/와') + ' <b>' + sc.i2 + ' ' + b + sc.unit + '</b>' + ko.j(sc.unit, '을/를') + ' 모았습니다. 모은 ' + ko.w(sc.tot, '은/는') + ' 모두 몇 ' + sc.unit + '인가요?',
          visual: { type: 'info-table', headers: [sc.i1, sc.i2, '전체'], rows: [[a + sc.unit, b + sc.unit, '?']] },
          inputType: 'keypad',
          answerUnit: sc.unit,
          answer: String(ans),
          answerDisplay: ans + sc.unit,
          hints: [a + ' + ' + ko.w(b, '을/를') + ' 계산할 때 일의 자리 받아올림에 주의하세요.', a + ' + ' + b + ' = ' + ans + sc.unit + '이에요.'],
          explanation: a + ' + ' + b + ' = ' + ans + '(' + sc.unit + ')입니다.',
          parentTip: '익힘 35쪽 4번(재활용품 병뚜껑+종이 상자) 원형입니다.'
        };
      }
    },
    {
      id: 'u21_3_lv2_add_compensate',
      lessonIds: ['2-1-u3-l2'],
      level: 2,
      family: 'f_strat_add2',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a10 = rng.int(2, 5);
        const a1 = rng.pick([7, 8, 9]);
        const gap = 10 - a1;
        const a = a10 * 10 + a1;
        const aNew = (a10 + 1) * 10;
        const b = rng.int(15, 36);
        const bNew = b - gap;
        const ans = a + b;
        if (ans >= 100) return null;
        return {
          fp: 'u21_3_acomp_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l2',
          sourceTag: '교과서 원리 · 주고받아 더하기',
          prompt: '<b>' + a + '</b>' + ko.j(a, '을/를') + ' <b>' + aNew + '</b>으로 바꾸어 덧셈을 계산하려고 합니다. <b>㉠, ㉡</b>에 알맞은 수를 써넣으세요.',
          visual: {
            type: 'calc-strategy-box',
            mode: 'compensate',
            op: '+',
            a1: String(a), b1: String(b),
            a2: String(aNew), b2: '㉠',
            deltaA: '+' + gap, deltaB: '−' + gap,
            resultLabel: '㉡',
            caption: a + '에 ' + ko.w(gap, '을/를') + ' 더한 만큼 ' + b + '에서 ' + ko.w(gap, '을/를') + ' 빼면 합이 같아요.'
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 2 },
            { id: 'b', label: '㉡', maxLen: 2 }
          ],
          answer: [String(bNew), String(ans)],
          answerDisplay: '㉠ ' + bNew + ', ㉡ ' + ans,
          hints: [
            a + '에 ' + ko.w(gap, '을/를') + ' 더했으므로 ' + b + '에서는 ' + ko.w(gap, '을/를') + ' 빼서 ㉠ = ' + b + ' − ' + gap + ' = ' + bNew + '이에요.',
            aNew + ' + ' + bNew + ' = ' + ans + '이에요.'
          ],
          explanation: a + ' + ' + b + ' = ' + aNew + ' + ' + bNew + ' = ' + ans + '이므로 ㉠은 ' + bNew + ', ㉡은 ' + ans + '입니다.',
          parentTip: '교과서 67쪽 선택 3 원형입니다. 한쪽에서 빌려와 몇십을 만들면 합이 같음을 이해시켜 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv2_add_decompose',
      lessonIds: ['2-1-u3-l2'],
      level: 2,
      family: 'f_strat_add2_dec',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a10 = rng.int(2, 5);
        const b10 = rng.int(1, 3);
        const a1 = rng.int(5, 9);
        const b1 = rng.int(10 - a1, 9);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const sum10 = (a10 + b10) * 10;
        const sum1 = a1 + b1;
        const ans = a + b;
        return {
          fp: 'u21_3_adec_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l2',
          sourceTag: '교과서 원리 · 자릿값 분해 덧셈',
          prompt: '십의 자리끼리, 일의 자리끼리 나누어 더한 그림을 보고 <b>□</b> 안에 알맞은 수를 구해 보세요.',
          visual: {
            type: 'calc-strategy-box',
            mode: 'decompose',
            expr: a + ' + ' + b,
            step1: '십의 자리: ' + (a10 * 10) + ' + ' + (b10 * 10) + ' = ' + sum10,
            step2: '일의 자리: ' + a1 + ' + ' + b1 + ' = ' + sum1,
            merge: sum10 + ' + ' + sum1 + ' = □'
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '십의 자리 합 ' + ko.w(sum10, '과/와') + ' 일의 자리 합 ' + ko.w(sum1, '을/를') + ' 더하면 돼요.',
            sum10 + ' + ' + sum1 + ' = ' + ans + '이에요.'
          ],
          explanation: sum10 + ' + ' + sum1 + ' = ' + ans + '입니다.',
          parentTip: '교과서 68쪽 2번처럼 십 모형끼리, 일 모형끼리 더한 뒤 합치는 원리를 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv2_over100_word',
      lessonIds: ['2-1-u3-l3', '2-1-u3-l10'],
      level: 2,
      family: 'f_add_over100_word',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(56, 87);
        const b = rng.int(48, 79);
        const ans = a + b;
        const themes = [
          '도서관 윗칸에 동화책이 <b>' + a + '권</b>, 아랫칸에 위인전이 <b>' + b + '권</b> 꽂혀 있습니다. 책은 모두 몇 권인가요?',
          '페트병을 어제 <b>' + a + '개</b>, 오늘 <b>' + b + '개</b> 모았습니다. 모은 페트병은 모두 몇 개인가요?'
        ];
        const idx = rng.int(0, 1);
        const unit = idx === 0 ? '권' : '개';
        return {
          fp: 'u21_3_o100w_' + idx + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l3',
          sourceTag: '익힘 핵심유형 · 합 100 이상',
          prompt: themes[idx],
          inputType: 'keypad',
          answerUnit: unit,
          answer: String(ans),
          answerDisplay: ans + unit,
          hints: [
            a + ' + ' + ko.w(b, '을/를') + ' 세로셈으로 자리를 맞추어 더해 보세요.',
            '합이 100을 넘으므로 백의 자리 1을 빠뜨리지 않으면 ' + ans + unit + '이에요.'
          ],
          explanation: a + ' + ' + b + ' = ' + ans + unit + '입니다.',
          parentTip: '합이 세 자리 수가 되는 문장제에서 백의 자리 올림을 정확히 적는지 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv2_over100_same_sum',
      lessonIds: ['2-1-u3-l3'],
      level: 2,
      family: 'f_add_over100_pair',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const target = rng.int(124, 158);
        const a1 = rng.int(55, 84);
        const b1 = target - a1;
        if (b1 < 42 || b1 > 94) return null;
        const a2 = a1 + rng.pick([-9, -6, 6, 9]);
        const b2 = target - a2;
        if (a2 < 45 || a2 > 95 || b2 < 42 || b2 > 94 || a2 === a1 || a2 === b1) return null;
        const ans = a2 + ' + ' + b2;
        const w1 = a2 + ' + ' + (b2 - 1);
        const w2 = (a2 - 2) + ' + ' + (b2 + 10 <= 99 ? b2 + 10 : b2 - 10);
        const w3 = (a2 + 3 <= 99 ? a2 + 3 : a2 - 3) + ' + ' + b2;
        return {
          fp: 'u21_3_o100p_' + target + '_' + a1 + '_' + a2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l3',
          sourceTag: '익힘 원형 · 같은 합 찾기',
          prompt: '다음 덧셈식과 <b>계산 결과가 같은 식</b>을 고르세요.',
          visual: { type: 'formula-card', html: '<b>' + a1 + ' + ' + b1 + ' = □</b>' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [w1, w2, w3]),
          answer: ans,
          answerDisplay: ans + ' (= ' + target + ')',
          hints: [
            '먼저 주어진 식을 계산하면 ' + a1 + ' + ' + b1 + ' = ' + target + '이에요.',
            '보기 중 합이 딱 ' + ko.w(target, '이/가') + ' 되는 식은 ' + ans + '이에요.'
          ],
          explanation: a1 + ' + ' + b1 + ' = ' + target + '이고, ' + ans + ' = ' + target + '으로 같습니다.',
          parentTip: '익힘 38쪽 2번(같은 합 빙하 다리 잇기) 원형입니다.'
        };
      }
    },
    {
      id: 'u21_3_lv2_sub_2d1d_pair',
      lessonIds: ['2-1-u3-l4'],
      level: 2,
      family: 'f_sub_2d1d_pair',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const target = rng.int(24, 75);
        const minB = (target % 10 === 9) ? 1 : (10 - (target % 10));
        if (minB > 9) return null;
        const bAns = rng.int(minB, 9);
        const aAns = target + bAns;
        if (aAns >= 100 || (aAns % 10) >= bAns) return null;
        const ansStr = aAns + ', ' + bAns;
        const cands = [];
        let guard = 0;
        while (cands.length < 3 && guard < 100) {
          guard++;
          const b = rng.int(3, 9);
          const a10 = Math.floor(target / 10) + rng.pick([0, 1]);
          const a1 = rng.int(0, Math.min(7, b - 1));
          const a = a10 * 10 + a1;
          if (a < 20 || a > 98 || a - b === target || a - b < 10) continue;
          const str = a + ', ' + b;
          if (str !== ansStr && cands.indexOf(str) === -1) cands.push(str);
        }
        if (cands.length < 3) return null;
        return {
          fp: 'u21_3_s21p_' + aAns + '_' + bAns,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l4',
          sourceTag: '익힘 원형 · 목표 차 짝 찾기',
          prompt: '두 수의 차가 <b>' + target + '</b>' + ko.j(target, '이/가') + ' 되는 (두 자리 수, 한 자리 수) 짝을 고르세요.',
          visual: { type: 'formula-card', html: '<b>(두 자리 수) − (한 자리 수) = ' + target + '</b>' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ansStr, cands),
          answer: ansStr,
          answerDisplay: ansStr,
          hints: ['각 보기의 큰 수에서 작은 수를 받아내림에 주의해 빼 보세요.', aAns + ' − ' + bAns + ' = ' + target + '이에요.'],
          explanation: aAns + ' − ' + bAns + ' = ' + target + '이므로 알맞은 짝은 ' + ansStr + '입니다.',
          parentTip: '익힘 41쪽 3번(화살 두 개로 차 13 만들기) 원형입니다.'
        };
      }
    },
    {
      id: 'u21_3_lv2_sub_2d1d_word',
      lessonIds: ['2-1-u3-l4'],
      level: 2,
      family: 'f_sub_2d1d',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const a10 = rng.int(2, 7);
        const a1 = rng.int(1, 5);
        const b = rng.int(a1 + 2, 9);
        const a = a10 * 10 + a1;
        const ans = a - b;
        const sc = rng.pick([
          { item: '귤', act: '먹었습니다', unit: '개' },
          { item: '사탕', act: '동생에게 주었습니다', unit: '개' },
          { item: '색종이', act: '사용했습니다', unit: '장' }
        ]);
        return {
          fp: 'u21_3_s21w_' + a + '_' + b + '_' + sc.item.slice(0, 1),
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l4',
          sourceTag: '익힘 40~41쪽 원형 · 받아내림 문장제',
          prompt: ko.w(name, '은/는') + ' ' + sc.item + ' <b>' + a + sc.unit + '</b> 중에서 <b>' + b + sc.unit + '</b>' + ko.j(sc.unit, '을/를') + ' ' + sc.act + '. 남은 ' + ko.w(sc.item, '은/는') + ' 몇 ' + sc.unit + '인가요?',
          visual: { type: 'info-table', headers: ['처음 수', '줄어든 수', '남은 수'], rows: [[a + sc.unit, b + sc.unit, '?']] },
          inputType: 'keypad',
          answerUnit: sc.unit,
          answer: String(ans),
          answerDisplay: ans + sc.unit,
          hints: ['받아내림에 주의하여 ' + a + ' − ' + ko.w(b, '을/를') + ' 계산해 보세요.', a + ' − ' + b + ' = ' + ans + sc.unit + '이에요.'],
          explanation: a + ' − ' + b + ' = ' + ans + '(' + sc.unit + ')입니다.',
          parentTip: '익힘 40~41쪽(귤·책 뺄셈 문장제) 원형입니다.'
        };
      }
    },
    {
      id: 'u21_3_lv2_sub_shift_comp',
      lessonIds: ['2-1-u3-l5'],
      level: 2,
      family: 'f_strat_sub2',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a10 = rng.int(4, 8);
        const b10 = rng.int(1, a10 - 2);
        const b1 = rng.pick([7, 8, 9]);
        const gap = 10 - b1;
        const a = a10 * 10;
        const b = b10 * 10 + b1;
        const aNew = a + gap;
        const bNew = (b10 + 1) * 10;
        const ans = a - b;
        return {
          fp: 'u21_3_sshift_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l5',
          sourceTag: '교과서 원리 · 같은 수 밀어 빼기',
          prompt: '<b>' + b + '</b>' + ko.j(b, '을/를') + ' <b>' + bNew + '</b>으로 바꾸어 뺄셈을 계산하려고 합니다. <b>㉠, ㉡</b>에 알맞은 수를 써넣으세요.',
          visual: {
            type: 'calc-strategy-box',
            mode: 'compensate',
            op: '−',
            a1: String(a), b1: String(b),
            a2: '㉠', b2: String(bNew),
            deltaA: '+' + gap, deltaB: '+' + gap,
            resultLabel: '㉡',
            caption: '두 수에 똑같이 ' + gap + '씩 더해도 두 수의 차는 변하지 않아요.'
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 2 },
            { id: 'b', label: '㉡', maxLen: 2 }
          ],
          answer: [String(aNew), String(ans)],
          answerDisplay: '㉠ ' + aNew + ', ㉡ ' + ans,
          hints: [
            '뺄셈에서는 두 수에 똑같이 ' + ko.w(gap, '을/를') + ' 더해야 차가 같아요: ㉠ = ' + a + ' + ' + gap + ' = ' + aNew + '이에요.',
            aNew + ' − ' + bNew + ' = ' + ans + '이에요.'
          ],
          explanation: '두 수에 똑같이 ' + ko.w(gap, '을/를') + ' 더하면 ' + aNew + ' − ' + bNew + ' = ' + ans + '이므로 ㉠은 ' + aNew + ', ㉡은 ' + ans + '입니다.',
          parentTip: '교과서 75쪽 선택 3(40−18 = 42−20) 원리입니다. 덧셈의 주고받기와 뺄셈의 같이 밀기 차이를 짚어 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv2_sub_tens_filter_chip',
      lessonIds: ['2-1-u3-l5'],
      level: 2,
      family: 'f_sub_tens_filter',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sets = [
          {
            bound: 20,
            cards: [
              { lb: '가', expr: '60 − 38', val: 22 },
              { lb: '나', expr: '40 − 26', val: 14 },
              { lb: '다', expr: '50 − 27', val: 23 },
              { lb: '라', expr: '30 − 14', val: 16 }
            ]
          },
          {
            bound: 25,
            cards: [
              { lb: '가', expr: '50 − 28', val: 22 },
              { lb: '나', expr: '70 − 42', val: 28 },
              { lb: '다', expr: '60 − 37', val: 23 },
              { lb: '라', expr: '80 − 53', val: 27 }
            ]
          },
          {
            bound: 30,
            cards: [
              { lb: '가', expr: '70 − 36', val: 34 },
              { lb: '나', expr: '60 − 34', val: 26 },
              { lb: '다', expr: '80 − 47', val: 33 },
              { lb: '라', expr: '50 − 24', val: 26 }
            ]
          }
        ];
        const sc = rng.pick(sets);
        const matches = sc.cards.filter(function (c) { return c.val > sc.bound; }).map(function (c) { return c.lb; });
        const ans = matches.join(' ');
        const altAns = matches.slice().reverse().join(' ');
        return {
          fp: 'u21_3_stfc_' + sc.bound,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l5',
          sourceTag: '익힘 원형 · 조건 맞는 식 모두 찾기',
          prompt: '네 뺄셈식 중 계산 결과가 <b>' + sc.bound + '보다 큰 식</b>의 기호를 <b>모두</b> 써 보세요.',
          visual: {
            type: 'clue-box',
            title: '몇십 − 두 자리 식',
            clues: sc.cards.map(function (c) { return '<b>' + c.lb + '</b>: ' + c.expr; })
          },
          inputType: 'chip-pad',
          chips: ['가', '나', '다', '라'],
          chipSeparator: ' ',
          answer: ans,
          acceptAnswers: [altAns],
          answerDisplay: matches.join(', '),
          hints: [
            '네 식의 값을 차례로 구해 ' + ko.w(sc.bound, '과/와') + ' 비교해 보세요.',
            sc.bound + '보다 큰 식은 ' + matches.join(', ') + ' 두 개예요.'
          ],
          explanation: sc.cards.map(function (c) { return c.lb + ' ' + c.val; }).join(', ') + '이므로 ' + sc.bound + '보다 큰 식은 ' + matches.join(', ') + '입니다.',
          parentTip: '익힘 43쪽 3번 원형입니다. 네 식을 모두 계산해 기준 수와 비교하는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_3_lv2_compare_expr',
      lessonIds: ['2-1-u3-l6', '2-1-u3-l10'],
      level: 2,
      family: 'f_compare_expr',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const a1 = rng.int(24, 46), a2 = rng.int(15, 32);
        const lVal = a1 + a2;
        const b1 = rng.int(65, 96);
        const rVal = lVal + rng.pick([-5, -2, 0, 2, 5]);
        const b2 = b1 - rVal;
        if (b2 < 11 || b2 > 75 || rVal < 1) return null;
        if (lid === '2-1-u3-l6' && ((b1 % 10) >= (b2 % 10) || (b1 % 10) === 0)) return null;
        const ans = lVal > rVal ? '>' : (lVal < rVal ? '<' : '=');
        return {
          fp: 'u21_3_cmpe_' + a1 + '_' + a2 + '_' + b1 + '_' + b2,
          lessonId: lid || '2-1-u3-l6',
          sourceTag: '익힘 핵심유형',
          prompt: '두 식의 계산 결과를 비교하여 ○ 안에 <b>&gt;, =, &lt;</b>를 알맞게 써넣으세요.',
          visual: { type: 'compare-box', left: a1 + ' + ' + a2, right: b1 + ' − ' + b2 },
          inputType: 'compare',
          answer: ans,
          answerDisplay: ans,
          hints: [
            '왼쪽 식은 ' + a1 + ' + ' + a2 + ' = ' + lVal + ', 오른쪽 식은 ' + b1 + ' − ' + b2 + ' = ' + rVal + '이에요.',
            lVal + ' ' + ans + ' ' + rVal + '이므로 ' + ans + '예요.'
          ],
          explanation: '왼쪽은 ' + lVal + ', 오른쪽은 ' + rVal + '이므로 ' + ans + '입니다.',
          parentTip: '양쪽 식 아래에 계산 결과를 적어 둔 뒤 크기를 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv2_diff_more_less',
      lessonIds: ['2-1-u3-l6', '2-1-u3-l10'],
      level: 2,
      family: 'f_compare_word',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const pair = pickTwoNames(rng);
        const n1 = pair[0], n2 = pair[1];
        const a10 = rng.int(5, 8);
        const a1 = rng.int(1, 5);
        const d10 = rng.int(1, 3);
        const d1 = rng.int(a1 + 1, 9);
        const a = a10 * 10 + a1;
        const diff = d10 * 10 + d1;
        const b = a - diff;
        return {
          fp: 'u21_3_dml_' + a + '_' + diff,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l6',
          sourceTag: '익힘 핵심유형 · 비교 문장제',
          prompt: ko.w(n1, '은/는') + ' 줄넘기를 <b>' + a + '번</b> 넘었고, ' + ko.w(n2, '은/는') + ' ' + n1 + '보다 <b>' + diff + '번 적게</b> 넘었습니다. ' + ko.w(n2, '이/가') + ' 넘은 줄넘기는 몇 번인가요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: n1, value: a, text: a + '번' },
              { label: n2, value: b, text: '□번', blank: true }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: diff + '번 적음' }
          },
          inputType: 'keypad',
          answerUnit: '번',
          answer: String(b),
          answerDisplay: b + '번',
          hints: ['‘적게 넘었다’이므로 큰 수에서 빼서 구해요.', a + ' − ' + diff + ' = ' + b + '번이에요.'],
          explanation: a + ' − ' + diff + ' = ' + b + '번입니다.',
          parentTip: '비교 띠를 보고 긴 띠와 짧은 띠의 관계를 먼저 파악하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv2_three_word_bus',
      lessonIds: ['2-1-u3-l7', '2-1-u3-l10'],
      level: 2,
      family: 'f_three_word',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const isAddFirst = rng.bool();
        if (isAddFirst) {
          const start = rng.int(18, 36);
          const came = rng.int(13, 24);
          const left = rng.int(12, 22);
          const ans = start + came - left;
          return {
            fp: 'u21_3_3wb_a_' + start + '_' + came + '_' + left,
            lessonId: (ctx && ctx.lessonId) || '2-1-u3-l7',
            sourceTag: '익힘 원형 · 세 수 문장제',
            prompt: '나무 위에 참새 <b>' + start + '마리</b>가 앉아 있었는데 <b>' + came + '마리</b>가 새로 날아왔습니다. 그 뒤 <b>' + left + '마리</b>가 날아갔다면, 남은 참새는 몇 마리인가요?',
            inputType: 'keypad',
            answerUnit: '마리',
            answer: String(ans),
            answerDisplay: ans + '마리',
            hints: ['식: ' + start + ' + ' + came + ' − ' + left, start + ' + ' + came + ' = ' + (start + came) + ', ' + (start + came) + ' − ' + left + ' = ' + ans + '마리예요.'],
            explanation: start + ' + ' + came + ' − ' + left + ' = ' + (start + came) + ' − ' + left + ' = ' + ans + '마리입니다.',
            parentTip: '익힘 47쪽 4번 원형입니다. 사건이 일어난 순서대로 식을 세워 계산하게 해 주세요.'
          };
        }
        const start = rng.int(26, 48);
        const off = rng.int(11, 19);
        const on = rng.int(12, 24);
        const ans = start - off + on;
        return {
          fp: 'u21_3_3wb_s_' + start + '_' + off + '_' + on,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l7',
          sourceTag: '익힘 핵심유형 · 세 수 문장제',
          prompt: '버스에 사람이 <b>' + start + '명</b> 타고 있었습니다. 정류장에서 <b>' + off + '명</b>이 내리고, <b>' + on + '명</b>이 새로 탔습니다. 지금 버스에 타고 있는 사람은 모두 몇 명인가요?',
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(ans),
          answerDisplay: ans + '명',
          hints: ['내리면 빼고 타면 더해요: ' + start + ' − ' + off + ' + ' + on, start + ' − ' + off + ' = ' + (start - off) + ', ' + (start - off) + ' + ' + on + ' = ' + ans + '명이에요.'],
          explanation: start + ' − ' + off + ' + ' + on + ' = ' + (start - off) + ' + ' + on + ' = ' + ans + '명입니다.',
          parentTip: '앞에서부터 차례대로 중간 결과를 적으며 풀도록 지도해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv2_rel_write_eq',
      lessonIds: ['2-1-u3-l8'],
      level: 2,
      family: 'f_rel_eq',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(12, 46);
        const b = rng.int(11, 44);
        if (a === b || a + b > 96) return null;
        const c = a + b;
        const toSub = rng.bool();
        if (toSub) {
          const ans = c + '−' + a + '=' + b;
          const alt = c + '−' + b + '=' + a;
          return {
            fp: 'u21_3_rweq0_' + a + '_' + b,
            lessonId: (ctx && ctx.lessonId) || '2-1-u3-l8',
            sourceTag: '교과서 원형 · 덧셈→뺄셈식 쓰기',
            prompt: '주어진 덧셈식을 보고 알맞은 <b>뺄셈식</b>을 직접 만들어 써 보세요.',
            visual: { type: 'clue-box', title: '주어진 덧셈식', clues: ['<b>' + a + ' + ' + b + ' = ' + c + '</b>'] },
            inputType: 'equation',
            ops: ['+', '−', '='],
            maxLen: 16,
            answer: ans,
            acceptAnswers: [ans, alt],
            answerDisplay: ans + ' (또는 ' + alt + ')',
            hints: ['합 ' + ko.w(c, '이/가') + ' 뺄셈식의 맨 앞에 와요.', c + ' − ' + a + ' = ' + b + ' 또는 ' + c + ' − ' + b + ' = ' + a + '로 써 보세요.'],
            explanation: a + ' + ' + b + ' = ' + c + '에서 뺄셈식 ' + ans + ' 또는 ' + ko.w(alt, '을/를') + ' 만들 수 있습니다.',
            parentTip: '교과서 82쪽 원형입니다. 덧셈식의 합이 뺄셈식의 맨 앞에 오는 관계를 직접 쓰며 익혀 주세요.'
          };
        }
        const ans = a + '+' + b + '=' + c;
        const alt = b + '+' + a + '=' + c;
        return {
          fp: 'u21_3_rweq1_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l8',
          sourceTag: '교과서 원형 · 뺄셈→덧셈식 쓰기',
          prompt: '주어진 뺄셈식을 보고 알맞은 <b>덧셈식</b>을 직접 만들어 써 보세요.',
          visual: { type: 'clue-box', title: '주어진 뺄셈식', clues: ['<b>' + c + ' − ' + a + ' = ' + b + '</b>'] },
          inputType: 'equation',
          ops: ['+', '−', '='],
          maxLen: 16,
          answer: ans,
          acceptAnswers: [ans, alt],
          answerDisplay: ans + ' (또는 ' + alt + ')',
          hints: ['뺀 수(' + a + ')와 남은 수(' + b + ')를 더하면 처음 수(' + c + ')가 돼요.', a + ' + ' + b + ' = ' + c + ' 또는 ' + b + ' + ' + a + ' = ' + c + '로 써 보세요.'],
          explanation: c + ' − ' + a + ' = ' + b + '에서 덧셈식 ' + ans + ' 또는 ' + ko.w(alt, '을/를') + ' 만들 수 있습니다.',
          parentTip: '교과서 83쪽 원형입니다. 뺄셈식을 덧셈식으로 바꾸는 연습은 검산의 기초가 됩니다.'
        };
      }
    },
    {
      id: 'u21_3_lv2_rel_choice_eq',
      lessonIds: ['2-1-u3-l8'],
      level: 2,
      family: 'f_rel_eq',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a = rng.int(14, 38);
        const b = rng.int(13, 36);
        if (a === b) return null;
        const c = a + b;
        const askWrong = rng.bool();
        if (askWrong) {
          const ans = a + ' − ' + b + ' = ' + c;
          return {
            fp: 'u21_3_rceq_w_' + a + '_' + b,
            lessonId: (ctx && ctx.lessonId) || '2-1-u3-l8',
            sourceTag: '익힘 핵심유형 · 관계식 판별',
            prompt: '띠 그림으로 만들 수 <b>없는</b> 식을 고르세요.',
            visual: { type: 'tape-part-whole', wholeLabel: '전체 ' + c, partA: String(a), partB: String(b) },
            inputType: 'choice',
            choices: uniqueChoices(rng, ans, [
              a + ' + ' + b + ' = ' + c,
              c + ' − ' + a + ' = ' + b,
              c + ' − ' + b + ' = ' + a
            ]),
            answer: ans,
            answerDisplay: ans,
            hints: ['세 수 ' + a + ', ' + b + ', ' + c + '에서 가장 큰 전체 수 ' + ko.w(c, '이/가') + ' 덧셈의 결과이자 뺄셈의 맨 앞이에요.', '틀린 식은 ' + ans + '이에요.'],
            explanation: '띠 그림에서는 ' + a + ' + ' + b + ' = ' + c + ', ' + c + ' − ' + a + ' = ' + b + ', ' + c + ' − ' + b + ' = ' + ko.w(a, '을/를') + ' 만들 수 있으므로 ' + ko.w(ans, '은/는') + ' 만들 수 없습니다.',
            parentTip: '세 수로 만들 수 있는 덧셈식 2개와 뺄셈식 2개의 구조를 한꺼번에 익혀 주세요.'
          };
        }
        const ans = c + ' − ' + a + ' = ' + b;
        return {
          fp: 'u21_3_rceq_r_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l8',
          sourceTag: '익힘 핵심유형 · 관계식 고르기',
          prompt: '띠 그림을 보고 만들 수 있는 <b>바른 뺄셈식</b>을 고르세요.',
          visual: { type: 'tape-part-whole', wholeLabel: '전체 ' + c, partA: String(a), partB: String(b) },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            a + ' − ' + b + ' = ' + c,
            b + ' − ' + a + ' = ' + c,
            c + ' − ' + b + ' = ' + (a + 10)
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['전체 수 ' + c + '에서 한 부분을 빼면 다른 부분이 나와요.', '정답은 ' + ans + '이에요.'],
          explanation: '전체 ' + c + '에서 ' + ko.w(a, '을/를') + ' 빼면 ' + ko.w(b, '이/가') + ' 되므로 바른 뺄셈식은 ' + ans + '입니다.',
          parentTip: '띠 그림을 보고 덧셈식과 뺄셈식을 자유롭게 오가며 익혀 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv2_box_solve',
      lessonIds: ['2-1-u3-l9'],
      level: 2,
      family: 'f_box_val',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const mode = rng.pick(['add_l', 'add_r', 'sub_l', 'sub_r']);
        const p1 = rng.int(16, 42);
        const p2 = rng.int(15, 39);
        const whole = p1 + p2;
        if (mode === 'add_l' || mode === 'add_r') {
          const html = mode === 'add_l'
            ? ('<span class="inline-blank"></span> <b>+ ' + p2 + ' = ' + whole + '</b>')
            : ('<b>' + p2 + ' +</b> <span class="inline-blank"></span> <b>= ' + whole + '</b>');
          return {
            fp: 'u21_3_bxs_' + mode + '_' + p1 + '_' + p2,
            lessonId: (ctx && ctx.lessonId) || '2-1-u3-l9',
            sourceTag: '익힘 핵심유형 · □의 값',
            prompt: '□ 안에 알맞은 수를 구해 보세요.',
            visual: { type: 'formula-card', html: html },
            inputType: 'keypad',
            answer: String(p1),
            answerDisplay: String(p1),
            hints: ['덧셈식에서 □는 전체 합에서 다른 수를 빼서 구해요.', whole + ' − ' + p2 + ' = ' + p1 + '이에요.'],
            explanation: '□ = ' + whole + ' − ' + p2 + ' = ' + p1 + '입니다.',
            parentTip: '구한 수를 □ 자리에 다시 넣어 식이 맞는지 검산하게 해 주세요.'
          };
        }
        if (mode === 'sub_l') {
          return {
            fp: 'u21_3_bxs_sl_' + whole + '_' + p1,
            lessonId: (ctx && ctx.lessonId) || '2-1-u3-l9',
            sourceTag: '익힘 핵심유형 · □의 값',
            prompt: '□ 안에 알맞은 수를 구해 보세요.',
            visual: { type: 'formula-card', html: '<span class="inline-blank"></span> <b>− ' + p1 + ' = ' + p2 + '</b>' },
            inputType: 'keypad',
            answer: String(whole),
            answerDisplay: String(whole),
            hints: ['뺄셈의 맨 앞 수(□)는 가장 큰 전체 수이므로 두 수를 더해요.', p2 + ' + ' + p1 + ' = ' + whole + '이에요.'],
            explanation: '□ = ' + p2 + ' + ' + p1 + ' = ' + whole + '입니다.',
            parentTip: '□ − A = B 꼴은 빼는 것이 아니라 A + B로 더해서 구함을 꼭 짚어 주세요.'
          };
        }
        return {
          fp: 'u21_3_bxs_sr_' + whole + '_' + p2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l9',
          sourceTag: '익힘 핵심유형 · □의 값',
          prompt: '□ 안에 알맞은 수를 구해 보세요.',
          visual: { type: 'formula-card', html: '<b>' + whole + ' −</b> <span class="inline-blank"></span> <b>= ' + p2 + '</b>' },
          inputType: 'keypad',
          answer: String(p1),
          answerDisplay: String(p1),
          hints: ['가운데 빼는 수(□)는 처음 수에서 남은 수를 빼서 구해요.', whole + ' − ' + p2 + ' = ' + p1 + '이에요.'],
          explanation: '□ = ' + whole + ' − ' + p2 + ' = ' + p1 + '입니다.',
          parentTip: '□의 위치에 따라 덧셈을 쓸지 뺄셈을 쓸지 띠 그림과 함께 익혀 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv2_box_write_eq',
      lessonIds: ['2-1-u3-l9'],
      level: 2,
      family: 'f_box_eq',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const isAdd = rng.bool();
        const name = rng.pick(NAMES);
        if (isAdd) {
          const a = rng.int(12, 36);
          const x = rng.int(7, 24);
          const tot = a + x;
          const ans = a + '+□=' + tot;
          const alt = '□+' + a + '=' + tot;
          return {
            fp: 'u21_3_bweq0_' + a + '_' + tot,
            lessonId: (ctx && ctx.lessonId) || '2-1-u3-l9',
            sourceTag: '교과서 원형 · □ 덧셈식 쓰기',
            prompt: '이야기를 읽고 <b>□</b>를 사용한 <b>덧셈식</b>을 직접 세워 보세요.',
            visual: {
              type: 'clue-box',
              title: '상황 읽기',
              clues: [
                ko.w(name, '이/가') + ' 구슬 <b>' + a + '개</b>를 가지고 있습니다.',
                '친구에게 <b>□개</b>를 더 받았더니 모두 <b>' + tot + '개</b>가 되었습니다.'
              ]
            },
            inputType: 'equation',
            ops: ['+', '−', '=', '□'],
            maxLen: 16,
            answer: ans,
            acceptAnswers: [ans, alt],
            answerDisplay: ans,
            hints: ['처음 구슬 ' + a + '개에 더 받은 □개를 더하면 모두 ' + tot + '개가 돼요.', a + ' + □ = ' + tot + '으로 써 보세요.'],
            explanation: '처음 ' + a + '개에 □개를 더해 ' + tot + '개가 되었으므로 ' + ans + '입니다.',
            parentTip: '교과서 84쪽 원형입니다. 모르는 양을 □로 놓고 식을 직접 세우게 해 주세요.'
          };
        }
        const tot = rng.int(26, 68);
        const x = rng.int(7, 19);
        const rem = tot - x;
        const ans = tot + '−□=' + rem;
        const alt = tot + '−' + rem + '=□';
        return {
          fp: 'u21_3_bweq1_' + tot + '_' + rem,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l9',
          sourceTag: '교과서 원형 · □ 뺄셈식 쓰기',
          prompt: '이야기를 읽고 <b>□</b>를 사용한 <b>뺄셈식</b>을 직접 세워 보세요.',
          visual: {
            type: 'clue-box',
            title: '상황 읽기',
            clues: [
              '사탕이 모두 <b>' + tot + '개</b> 있었습니다.',
              ko.w(name, '이/가') + ' <b>□개</b>를 먹었더니 <b>' + rem + '개</b>가 남았습니다.'
            ]
          },
          inputType: 'equation',
          ops: ['+', '−', '=', '□'],
          maxLen: 16,
          answer: ans,
          acceptAnswers: [ans, alt],
          answerDisplay: ans,
          hints: ['처음 사탕 ' + tot + '개에서 먹은 □개를 빼면 ' + rem + '개가 남아요.', tot + ' − □ = ' + rem + '으로 써 보세요.'],
          explanation: '처음 ' + tot + '개에서 □개를 빼니 ' + rem + '개가 남았으므로 ' + ans + '입니다.',
          parentTip: '교과서 85쪽 원형입니다. 덜어 낸 양을 □로 놓아 뺄셈식을 직접 써 보게 해 주세요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-1-u3', templates);
})(window);
