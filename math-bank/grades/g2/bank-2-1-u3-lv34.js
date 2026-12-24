/* =========================================================
   grades/g2/bank-2-1-u3-lv34.js · 2학년 1학기 3단원 [덧셈과 뺄셈] 정석 Lv.3~4 (21종)
   - 구조화 분리 모듈: Lv.3 응용 11종 + Lv.4 ★심화 10종 (전 10차시 균형 · Lv.4 패밀리 상한 준수)
   - 선행 금지: 세 자리±세 자리, 100−두 자리, 음수 결과, ≥/≤ 기호, 곱셈·나눗셈 기호 절대 금지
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
    /* ======================== LV.3 응용 (11종) ======================== */
    {
      id: 'u21_3_lv3_add_2d1d_carry_cond',
      lessonIds: ['2-1-u3-l1', '2-1-u3-l10'],
      level: 3,
      family: 'f_carry_cond',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a10 = rng.int(2, 7);
        const a1 = rng.int(3, 7);
        const a = a10 * 10 + a1;
        const minD = 10 - a1;
        const next10 = (a10 + 1) * 10;
        const askCount = rng.bool();
        const valid = [];
        for (let d = minD; d <= 9; d++) valid.push(d);
        if (askCount) {
          return {
            fp: 'u21_3_acond_c_' + a,
            lessonId: (ctx && ctx.lessonId) || '2-1-u3-l1',
            sourceTag: '응용 · 받아올림 조건',
            prompt: '<b>' + a + ' + □</b>을 계산할 때 일의 자리에서 <b>받아올림이 생기도록</b> 하는 한 자리 숫자 □는 모두 몇 개인가요?',
            visual: { type: 'formula-card', html: '<b>' + a + ' +</b> <span class="inline-blank"></span> <b>→ ' + next10 + ' 이상</b>' },
            inputType: 'keypad',
            answerUnit: '개',
            answer: String(valid.length),
            answerDisplay: valid.length + '개 (' + valid.join(', ') + ')',
            hints: [
              a1 + ' + □가 10 이상이 되어야 받아올림이 생겨요.',
              '가능한 한 자리 숫자는 ' + valid.join(', ') + '로 모두 ' + valid.length + '개예요.'
            ],
            explanation: a1 + ' + □가 10 이상이 되는 한 자리 숫자는 ' + valid.join(', ') + '이므로 모두 ' + valid.length + '개입니다.',
            parentTip: '단순 계산을 넘어 “언제 받아올림이 생기는가”라는 원리를 조건 추론으로 확인합니다.'
          };
        }
        return {
          fp: 'u21_3_acond_m_' + a,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l1',
          sourceTag: '응용 · 받아올림 조건',
          prompt: '<b>' + a + ' + □</b>을 계산할 때 십의 자리 숫자가 <b>' + (a10 + 1) + '</b>' + ko.j(a10 + 1, '이/가') + ' 되려면, 한 자리 숫자 □에 들어갈 수 있는 <b>가장 작은 수</b>는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' +</b> <span class="inline-blank"></span> <b>→ ' + next10 + ' 이상</b>' },
          inputType: 'keypad',
          answer: String(minD),
          answerDisplay: String(minD),
          hints: [
            '십의 자리가 1 커지려면 일의 자리 ' + a1 + ' + □가 10 이상이어야 해요.',
            a1 + ' + ' + minD + ' = 10이므로 가장 작은 한 자리 숫자는 ' + minD + '이에요.'
          ],
          explanation: a1 + ' + □가 10 이상이 되려면 □는 ' + minD + ' 이상이어야 하므로 가장 작은 숫자는 ' + minD + '입니다.',
          parentTip: '십의 자리 숫자가 1 커지는 순간이 일의 자리 합이 10이 될 때임을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv3_cryptarithm_add_ones',
      lessonIds: ['2-1-u3-l2'],
      level: 3,
      family: 'f_cryp_add',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a1 = rng.int(5, 9);
        const b1 = rng.int(10 - a1, 9);
        const a10 = rng.int(2, 5);
        const b10 = rng.int(2, 3);
        const sum10 = a10 + b10 + 1;
        const sum1 = (a1 + b1) % 10;
        return {
          fp: 'u21_3_crya_' + a10 + '_' + a1 + '_' + b10 + '_' + b1,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l2',
          sourceTag: '응용 · 세로셈 빈칸',
          needsFormulaLine: false,
          prompt: '덧셈식에서 <b>★</b>에 알맞은 한 자리 숫자를 구해 보세요.',
          visual: { type: 'vertical-calc-work', op: '+', a: [String(a10), '★'], b: [String(b10), String(b1)], result: [String(sum10), String(sum1)] },
          inputType: 'keypad',
          answer: String(a1),
          answerDisplay: String(a1),
          hints: [
            '십의 자리를 보면 ' + a10 + ' + ' + b10 + ' = ' + (a10 + b10) + '인데 답은 ' + sum10 + '이므로 받아올림 1이 올라왔어요.',
            '★ + ' + b1 + ' = ' + (10 + sum1) + '이므로 ★ = ' + a1 + '이에요.'
          ],
          explanation: '일의 자리에서 받아올림 1이 생겼으므로 ★ + ' + b1 + ' = ' + (10 + sum1) + ', ★ = ' + a1 + '입니다.',
          parentTip: '십의 자리 합이 1 커졌다는 단서로 일의 자리 받아올림을 추론하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv3_tens_blank_vcalc',
      lessonIds: ['2-1-u3-l3', '2-1-u3-l6'],
      level: 3,
      family: 'f_cryp_tens',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const isAdd = lid === '2-1-u3-l3' ? true : (lid === '2-1-u3-l6' ? false : rng.bool());
        if (isAdd) {
          const a1 = rng.int(4, 9);
          const b1 = rng.int(10 - a1, 9);
          const a10 = rng.int(4, 8);
          const b10 = rng.int(Math.max(4, 10 - a10), 9);
          const sum = (a10 * 10 + a1) + (b10 * 10 + b1);
          if (sum < 100) return null;
          return {
            fp: 'u21_3_tbva_' + a10 + '_' + a1 + '_' + b10 + '_' + b1,
            lessonId: lid || '2-1-u3-l3',
            sourceTag: '익힘 원형 · 십의 자리 빈칸',
            needsFormulaLine: false,
            prompt: '합이 100이 넘는 덧셈식에서 <b>□</b>에 알맞은 한 자리 숫자를 구해 보세요.',
            visual: { type: 'vertical-calc-work', op: '+', a: ['□', String(a1)], b: [String(b10), String(b1)], result: String(sum).split('') },
            inputType: 'keypad',
            answer: String(a10),
            answerDisplay: String(a10),
            hints: [
              '일의 자리 ' + a1 + ' + ' + b1 + ' = ' + (a1 + b1) + '이므로 십의 자리로 1이 올라가요.',
              '1 + □ + ' + b10 + ' = ' + Math.floor(sum / 10) + '이므로 □ = ' + a10 + '이에요.'
            ],
            explanation: '일의 자리 올림 1을 포함하면 1 + □ + ' + b10 + ' = ' + Math.floor(sum / 10) + '이므로 □ = ' + a10 + '입니다.',
            parentTip: '익힘 39쪽 4번 원형입니다. 일의 자리 올림 1을 빼먹지 않고 십의 자리 □를 찾게 해 주세요.'
          };
        }
        const a1 = rng.int(1, 5);
        const b1 = rng.int(a1 + 1, 9);
        const b10 = rng.int(1, 4);
        const a10 = rng.int(b10 + 2, 9);
        const diff = (a10 * 10 + a1) - (b10 * 10 + b1);
        const diff10 = Math.floor(diff / 10);
        return {
          fp: 'u21_3_tbvs_' + a10 + '_' + a1 + '_' + b10 + '_' + b1,
          lessonId: lid || '2-1-u3-l6',
          sourceTag: '익힘 원형 · 십의 자리 빈칸',
          needsFormulaLine: false,
          prompt: '받아내림이 있는 뺄셈식에서 <b>□</b>에 알맞은 한 자리 숫자를 구해 보세요.',
          visual: { type: 'vertical-calc-work', op: '−', a: ['□', String(a1)], b: [String(b10), String(b1)], result: String(diff).split('') },
          inputType: 'keypad',
          answer: String(a10),
          answerDisplay: String(a10),
          hints: [
            '일의 자리에서 받아내림이 있었으므로 십의 자리는 □보다 1 작아졌어요.',
            '□ − 1 − ' + b10 + ' = ' + diff10 + '이므로 □ = ' + a10 + '이에요.'
          ],
          explanation: '받아내림 1을 되돌리면 □ − 1 = ' + (diff10 + b10) + '이므로 □ = ' + a10 + '입니다.',
          parentTip: '익힘 45쪽 4번 원형입니다. 받아내림으로 1 줄어든 십의 자리를 거꾸로 되돌려 구하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv3_2step_sum_both',
      lessonIds: ['2-1-u3-l3', '2-1-u3-l10'],
      level: 3,
      family: 'f_2step_sum',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const pair = pickTwoNames(rng);
        const n1 = pair[0], n2 = pair[1];
        const a = lid === '2-1-u3-l3' ? rng.int(44, 62) : rng.int(34, 56);
        const more = rng.int(14, 28);
        const b = a + more;
        const total = a + b;
        if (lid === '2-1-u3-l3' && total < 100) return null;
        return {
          fp: 'u21_3_2sb_' + a + '_' + more,
          lessonId: lid || '2-1-u3-l10',
          sourceTag: '응용 · 2단계 합 문장제',
          prompt: ko.w(n1, '은/는') + ' 딱지를 <b>' + a + '장</b> 가지고 있고, ' + ko.w(n2, '은/는') + ' ' + n1 + '보다 <b>' + more + '장 더 많이</b> 가지고 있습니다. 두 사람이 가진 딱지는 <b>모두 몇 장</b>인가요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: n1, value: a, text: a + '장' },
              { label: n2, value: b, text: '□장', blank: true }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: more + '장 더 많음' }
          },
          inputType: 'keypad',
          answerUnit: '장',
          answer: String(total),
          answerDisplay: total + '장',
          hints: [
            '먼저 ' + n2 + '의 딱지 수는 ' + a + ' + ' + more + ' = ' + b + '장이에요.',
            '두 사람의 합은 ' + a + ' + ' + b + ' = ' + total + '장이에요.'
          ],
          explanation: ko.w(n2, '은/는') + ' ' + a + ' + ' + more + ' = ' + b + '장이므로 두 사람 합계는 ' + a + ' + ' + b + ' = ' + total + '장입니다.',
          parentTip: '1단계 답(' + b + ')에서 멈추지 않고 두 사람의 합까지 끝까지 구하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv3_sub_2d1d_borrow_cond',
      lessonIds: ['2-1-u3-l4', '2-1-u3-l10'],
      level: 3,
      family: 'f_borrow_cond',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a10 = rng.int(3, 8);
        const a1 = rng.int(2, 6);
        const a = a10 * 10 + a1;
        const minD = a1 + 1;
        const bound = a10 * 10;
        const valid = [];
        for (let d = minD; d <= 9; d++) valid.push(d);
        const askCount = rng.bool();
        if (askCount) {
          return {
            fp: 'u21_3_bcond_c_' + a,
            lessonId: (ctx && ctx.lessonId) || '2-1-u3-l4',
            sourceTag: '응용 · 받아내림 조건',
            prompt: '<b>' + a + ' − □</b>을 계산할 때 십의 자리에서 <b>받아내림이 생기도록</b> 하는 한 자리 숫자 □는 모두 몇 개인가요?',
            visual: { type: 'formula-card', html: '<b>' + a + ' −</b> <span class="inline-blank"></span> <b>&lt; ' + bound + '</b>' },
            inputType: 'keypad',
            answerUnit: '개',
            answer: String(valid.length),
            answerDisplay: valid.length + '개 (' + valid.join(', ') + ')',
            hints: [
              '일의 자리 ' + a1 + '에서 □를 뺄 수 없어야 받아내림이 생겨요.',
              '가능한 한 자리 숫자는 ' + valid.join(', ') + '로 모두 ' + valid.length + '개예요.'
            ],
            explanation: '받아내림이 생기려면 □가 ' + a1 + '보다 커야 하므로 ' + valid.join(', ') + '의 ' + valid.length + '개입니다.',
            parentTip: '빼는 한 자리 수가 일의 자리 숫자보다 클 때 받아내림이 생기는 원리를 확인합니다.'
          };
        }
        return {
          fp: 'u21_3_bcond_m_' + a,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l4',
          sourceTag: '응용 · 받아내림 조건',
          prompt: '<b>' + a + ' − □</b>의 계산 결과에서 십의 자리 숫자가 <b>' + (a10 - 1) + '</b>' + ko.j(a10 - 1, '이/가') + ' 되려면, 한 자리 숫자 □에 들어갈 수 있는 <b>가장 작은 수</b>는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' −</b> <span class="inline-blank"></span> <b>&lt; ' + bound + '</b>' },
          inputType: 'keypad',
          answer: String(minD),
          answerDisplay: String(minD),
          hints: [
            '십의 자리가 1 작아지려면 일의 자리에서 받아내림이 생겨야 해요.',
            a1 + '보다 큰 가장 작은 한 자리 숫자는 ' + minD + '이에요.'
          ],
          explanation: '받아내림이 생기려면 □는 ' + a1 + '보다 커야 하므로 가장 작은 숫자는 ' + minD + '입니다.',
          parentTip: '십의 자리 숫자가 바뀌는 경계를 스스로 찾아내는 개념 추론 문제입니다.'
        };
      }
    },
    {
      id: 'u21_3_lv3_sub_tens_reverse',
      lessonIds: ['2-1-u3-l5', '2-1-u3-l10'],
      level: 3,
      family: 'f_sub_tens_rev',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a10 = rng.int(5, 9);
        const b10 = rng.int(1, a10 - 2);
        const b1 = rng.int(2, 8);
        const a = a10 * 10;
        const b = b10 * 10 + b1;
        const diff = a - b;
        return {
          fp: 'u21_3_strv_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l5',
          sourceTag: '응용 · 몇십 역추론',
          needsFormulaLine: false,
          prompt: '몇십에서 두 자리 수를 뺀 세로셈입니다. <b>□</b> 안에 알맞은 한 자리 숫자를 구해 보세요.',
          visual: { type: 'vertical-calc-work', op: '−', a: ['□', '0'], b: [String(b10), String(b1)], result: String(diff).split('') },
          inputType: 'keypad',
          answer: String(a10),
          answerDisplay: String(a10),
          hints: [
            '덧셈으로 거꾸로 확인하면 ' + diff + ' + ' + b + ' = ' + a + '이에요.',
            '또는 일의 자리 받아내림 1을 되돌려 □ − 1 − ' + b10 + ' = ' + Math.floor(diff / 10) + ' → □ = ' + a10 + '이에요.'
          ],
          explanation: diff + ' + ' + b + ' = ' + a + '이므로 □ 안에 알맞은 숫자는 ' + a10 + '입니다.',
          parentTip: '몇십의 0에서 받아내림이 일어나 십의 자리가 1 작아졌음을 덧셈 검산과 함께 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv3_three_fork_path',
      lessonIds: ['2-1-u3-l7', '2-1-u3-l10'],
      level: 3,
      family: 'f_three_fork',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const start = rng.int(36, 54);
        const tSub = rng.int(14, 24);
        const tAdd = rng.int(11, 22);
        const topRes = start - tSub + tAdd;
        const bSub = rng.int(15, 26);
        const bAdd = rng.int(12, 23);
        const botRes = start - bSub + bAdd;
        if (topRes === botRes || topRes < 10 || botRes < 10) return null;
        const askBig = rng.bool();
        const ans = askBig ? (topRes > botRes ? '윗길(꽃밭)' : '아랫길(연못)') : (topRes < botRes ? '윗길(꽃밭)' : '아랫길(연못)');
        return {
          fp: 'u21_3_3fp_' + start + '_' + tSub + '_' + tAdd + '_' + bSub + '_' + bAdd + '_' + (askBig ? 'b' : 's'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l7',
          sourceTag: '익힘 원형 · 공원 갈래길',
          prompt: '출발 수 <b>' + start + '</b>에서 두 갈래 길을 따라 차례대로 계산했습니다. 공원에 도착했을 때 수가 더 <b>' + (askBig ? '큰' : '작은') + '</b> 길은 어느 쪽인가요?',
          visual: {
            type: 'path-distance',
            mode: 'fork',
            startLabel: String(start),
            endLabel: '공원',
            topPath: { midLabel: '꽃밭', seg1: '−' + tSub, seg2: '+' + tAdd },
            botPath: { midLabel: '연못', seg1: '−' + bSub, seg2: '+' + bAdd }
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, ['윗길(꽃밭)', '아랫길(연못)', '두 길의 수가 같다', '알 수 없다']),
          answer: ans,
          answerDisplay: ans + ' (윗길 ' + topRes + ' / 아랫길 ' + botRes + ')',
          hints: [
            '윗길: ' + start + ' − ' + tSub + ' + ' + tAdd + ' = ' + topRes + ', 아랫길: ' + start + ' − ' + bSub + ' + ' + bAdd + ' = ' + botRes + '이에요.',
            '더 ' + (askBig ? '큰' : '작은') + ' 쪽은 ' + ans + '이에요.'
          ],
          explanation: '윗길은 ' + topRes + ', 아랫길은 ' + botRes + '이므로 더 ' + (askBig ? '큰' : '작은') + ' 길은 ' + ans + '입니다.',
          parentTip: '익힘 46쪽 3번(공원까지 가는 두 길 선택) 원형입니다.'
        };
      }
    },
    {
      id: 'u21_3_lv3_three_choose_op',
      lessonIds: ['2-1-u3-l7'],
      level: 3,
      family: 'f_three_op',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(48, 76);
        const b = rng.int(12, 23);
        const c = rng.int(11, 20);
        if (a - b - c < 3) return null;
        const usePlus = rng.bool();
        const res = usePlus ? (a - b + c) : (a - b - c);
        const ans = usePlus ? '+' : '−';
        return {
          fp: 'u21_3_op3_' + a + '_' + b + '_' + c + '_' + ans,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l7',
          sourceTag: '응용 · 기호 추론',
          needsFormulaLine: false,
          prompt: '식이 맞도록 ○ 안에 알맞은 기호를 고르세요.',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' ○ ' + c + ' = ' + res + '</b>' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [usePlus ? '−' : '+', '=', '>']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '먼저 앞의 두 수를 계산하면 ' + a + ' − ' + b + ' = ' + (a - b) + '이에요.',
            (a - b) + '에 ' + ko.w(c, '을/를') + ' ' + (usePlus ? '더해야' : '빼야') + ' ' + ko.w(res, '이/가') + ' 돼요.'
          ],
          explanation: a + ' − ' + b + ' = ' + (a - b) + '이고 ' + (a - b) + ' ' + ans + ' ' + c + ' = ' + res + '이므로 ' + ans + '입니다.',
          parentTip: '앞부분을 먼저 하나의 수로 줄인 뒤 마지막 기호를 추론하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv3_rel_cards_pick3',
      lessonIds: ['2-1-u3-l8', '2-1-u3-l10'],
      level: 3,
      family: 'f_rel_cards',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const p1 = rng.int(7, 19);
        const p2 = rng.int(8, 23);
        if (p1 === p2) return null;
        const sum = p1 + p2;
        const extra = sum + rng.pick([-4, -3, 3, 5]);
        if (extra === p1 || extra === p2 || extra === sum || extra < 5) return null;
        const cards = rng.shuffle([p1, p2, sum, extra]).map(String);
        const askAdd = rng.bool();
        const ans = askAdd ? (p1 + ' + ' + p2 + ' = ' + sum) : (sum + ' − ' + p1 + ' = ' + p2);
        const wrongs = askAdd
          ? [p1 + ' + ' + p2 + ' = ' + extra, p1 + ' + ' + sum + ' = ' + extra, p2 + ' + ' + extra + ' = ' + sum]
          : [extra + ' − ' + p1 + ' = ' + p2, sum + ' − ' + extra + ' = ' + p1, p2 + ' − ' + p1 + ' = ' + sum];
        return {
          fp: 'u21_3_rcp3_' + p1 + '_' + p2 + '_' + extra + '_' + (askAdd ? 'a' : 's'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l8',
          sourceTag: '익힘 원형 · 4장 중 3장 식 만들기',
          prompt: '수 카드 4장 중에서 <b>3장</b>을 골라 만들 수 있는 <b>바른 ' + (askAdd ? '덧셈식' : '뺄셈식') + '</b>을 고르세요.',
          visual: { type: 'digit-cards', cards: cards },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, wrongs),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '두 수를 더해 나머지 한 카드가 나오는 세 카드 짝꿍을 찾아보세요.',
            p1 + ' + ' + p2 + ' = ' + sum + '이므로 바른 식은 ' + ans + '이에요.'
          ],
          explanation: '세 카드 ' + p1 + ', ' + p2 + ', ' + ko.w(sum, '이/가') + ' 덧셈과 뺄셈의 관계를 이루므로 바른 식은 ' + ans + '입니다.',
          parentTip: '익힘 49쪽 6번 원형입니다. 불필요한 카드 1장을 걸러 내고 관계있는 세 수를 찾는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_3_lv3_word_box_reverse',
      lessonIds: ['2-1-u3-l9', '2-1-u3-l10'],
      level: 3,
      family: 'f_box_reverse',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const gave = rng.int(17, 34);
        const left = rng.int(25, 48);
        const orig = gave + left;
        return {
          fp: 'u21_3_rev_' + gave + '_' + left,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l9',
          sourceTag: '응용 · 처음 수 구하기',
          prompt: ko.w(name, '이/가') + ' 가지고 있던 사탕 중에서 친구에게 <b>' + gave + '개</b>를 주었더니 <b>' + left + '개</b>가 남았습니다. <b>처음에 가지고 있던</b> 사탕은 몇 개인가요?',
          visual: { type: 'tape-part-whole', wholeLabel: '처음 사탕 = □개', partA: '준 것 ' + gave + '개', partB: '남은 것 ' + left + '개' },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(orig),
          answerDisplay: orig + '개',
          hints: [
            '식으로 쓰면 □ − ' + gave + ' = ' + left + '이에요.',
            '처음 전체 개수는 ' + left + ' + ' + gave + ' = ' + orig + '개예요.'
          ],
          explanation: '□ − ' + gave + ' = ' + left + '이므로 처음 사탕은 ' + left + ' + ' + gave + ' = ' + orig + '개입니다.',
          parentTip: '“주었다”는 말에 속아 빼지 않도록 띠 그림에서 전체가 처음 수임을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv3_cipher_decode',
      lessonIds: ['2-1-u3-l10'],
      level: 3,
      family: 'f_cipher_decode',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const presets = [
          {
            fp: 'p1',
            eqs: ['① 29 + 19', '② 51 − 27', '③ 33 + 12 − 17'],
            vals: [48, 24, 28],
            table: [{ n: '24', ch: '연' }, { n: '28', ch: '보' }, { n: '36', ch: '존' }, { n: '48', ch: '자' }],
            ans: '자 연 보',
            word: '자연보'
          },
          {
            fp: 'p2',
            eqs: ['① 37 + 16', '② 62 − 28', '③ 45 − 18 + 14'],
            vals: [53, 34, 41],
            table: [{ n: '34', ch: '구' }, { n: '41', ch: '별' }, { n: '53', ch: '지' }, { n: '61', ch: '숲' }],
            ans: '지 구 별',
            word: '지구별'
          },
          {
            fp: 'p3',
            eqs: ['① 46 + 18', '② 70 − 26', '③ 28 + 15 − 19'],
            vals: [64, 44, 24],
            table: [{ n: '24', ch: '랑' }, { n: '44', ch: '사' }, { n: '54', ch: '꿈' }, { n: '64', ch: '큰' }],
            ans: '큰 사 랑',
            word: '큰사랑'
          }
        ];
        const sc = rng.pick(presets);
        return {
          fp: 'u21_3_ciph_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l10',
          sourceTag: '교과서 원형 · 암호 해독',
          prompt: '세 식을 차례로 계산하고 표에서 알맞은 글자를 찾아 <b>① ② ③ 암호</b>를 완성해 보세요.<br/>' + sc.eqs.join(' / '),
          visual: {
            type: 'info-table',
            headers: ['답'].concat(sc.table.map(function (t) { return t.n; })),
            rows: [['글자'].concat(sc.table.map(function (t) { return t.ch; }))]
          },
          inputType: 'chip-pad',
          chips: sc.table.map(function (t) { return t.ch; }),
          chipSeparator: ' ',
          answer: sc.ans,
          answerDisplay: sc.word + ' (' + sc.vals.join(', ') + ')',
          hints: [
            '① = ' + sc.vals[0] + ', ② = ' + sc.vals[1] + ', ③ = ' + sc.vals[2] + '이에요.',
            '표에서 각 답에 맞는 글자를 순서대로 고르면 ‘' + sc.word + '’이에요.'
          ],
          explanation: '① ' + sc.vals[0] + ', ② ' + sc.vals[1] + ', ③ ' + sc.vals[2] + '이므로 암호는 ‘' + sc.word + '’입니다.',
          parentTip: '교과서 87쪽 5번 원형입니다. 받아올림·받아내림·세 수 계산을 한 번에 점검할 수 있습니다.'
        };
      }
    },

    /* ======================== LV.4 ★심화 (10종) ======================== */
    {
      id: 'u21_3_lv4_card_2d1d_opt',
      lessonIds: ['2-1-u3-l1', '2-1-u3-l4', '2-1-u3-l10'],
      level: 4,
      family: 'f_card_2d1d',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const isAdd = lid === '2-1-u3-l1' ? true : (lid === '2-1-u3-l4' ? false : rng.bool());
        const ds = rng.shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3).sort(function (a, b) { return b - a; });
        if (isAdd) {
          const big2 = ds[0] * 10 + ds[1];
          const one = ds[2];
          const ans = big2 + one;
          if (ans >= 100) return null;
          return {
            fp: 'u21_3_c21_a_' + ds.join('-'),
            lessonId: lid || '2-1-u3-l1',
            sourceTag: '★심화 · 3장 카드 최대 합',
            prompt: '수 카드 3장을 한 번씩만 사용하여 <b>(두 자리 수) + (한 자리 수)</b> 식을 만들 때, 가장 <b>큰 합</b>은 얼마인가요?',
            visual: { type: 'digit-cards', cards: rng.shuffle(ds).map(String) },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: [
              '합이 가장 크려면 가장 큰 숫자 ' + ko.w(ds[0], '을/를') + ' 십의 자리에 놓아야 해요.',
              big2 + ' + ' + one + ' = ' + ans + '이에요.'
            ],
            explanation: '가장 큰 숫자 ' + ko.w(ds[0], '을/를') + ' 십의 자리에 놓고 나머지 ' + ds[1] + ', ' + ko.w(ds[2], '을/를') + ' 일의 자리에 놓으면 ' + big2 + ' + ' + one + ' = ' + ans + '입니다.',
            parentTip: '십의 자리에 가장 큰 카드를 놓으면 나머지 두 카드는 순서를 바꾸어도 합이 같습니다.'
          };
        }
        const big2 = ds[0] * 10 + ds[1];
        const sml1 = ds[2];
        const ans = big2 - sml1;
        return {
          fp: 'u21_3_c21_s_' + ds.join('-'),
          lessonId: lid || '2-1-u3-l4',
          sourceTag: '★심화 · 3장 카드 최대 차',
          prompt: '수 카드 3장을 한 번씩만 사용하여 <b>(두 자리 수) − (한 자리 수)</b> 식을 만들 때, 가장 <b>큰 차</b>는 얼마인가요?',
          visual: { type: 'digit-cards', cards: rng.shuffle(ds).map(String) },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '차가 가장 크려면 앞의 두 자리 수는 가장 크게, 빼는 한 자리 수는 가장 작게 만들어요.',
            big2 + ' − ' + sml1 + ' = ' + ans + '이에요.'
          ],
          explanation: '가장 큰 두 자리 수 ' + big2 + '에서 가장 작은 수 ' + ko.w(sml1, '을/를') + ' 빼면 ' + big2 + ' − ' + sml1 + ' = ' + ans + '입니다.',
          parentTip: '차가 최대가 되려면 앞 수는 최대로, 빼는 수는 최소로 배치하는 원리를 익혀 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv4_number_pyramid',
      lessonIds: ['2-1-u3-l2', '2-1-u3-l10'],
      level: 4,
      family: 'f_pyramid',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const a = rng.int(12, 23);
        const b = rng.int(13, 24);
        const c = rng.int(11, 21);
        const m1 = a + b;
        const m2 = b + c;
        const top = m1 + m2;
        if (lid === '2-1-u3-l2' && top >= 100) return null;
        return {
          fp: 'u21_3_pyr_' + a + '_' + b + '_' + c,
          lessonId: lid || '2-1-u3-l2',
          sourceTag: '★심화 · 수 피라미드',
          needsFormulaLine: false,
          prompt: '아래 두 칸의 수를 더하여 바로 위 칸에 적는 수 피라미드입니다. 맨 꼭대기 <b>★</b>에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'number-pyramid',
            rows: [['★'], ['□', '□'], [a, b, c]],
            caption: '아래 두 칸의 합 = 바로 위 칸'
          },
          inputType: 'keypad',
          answer: String(top),
          answerDisplay: String(top),
          hints: [
            '가운데줄은 왼쪽 ' + a + ' + ' + b + ' = ' + m1 + ', 오른쪽 ' + b + ' + ' + c + ' = ' + m2 + '이에요.',
            '꼭대기 ★ = ' + m1 + ' + ' + m2 + ' = ' + top + '이에요.'
          ],
          explanation: '가운데줄은 ' + m1 + ', ' + m2 + '이므로 꼭대기 ★ = ' + m1 + ' + ' + m2 + ' = ' + top + '입니다.',
          parentTip: '아래에서 위로 한 층씩 계산 결과를 적으며 올라가는 3단계 덧셈 사고력 문항입니다.'
        };
      }
    },
    {
      id: 'u21_3_lv4_add_2d2d_cards_u100',
      lessonIds: ['2-1-u3-l2', '2-1-u3-l10'],
      level: 4,
      family: 'f_card_u100',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sets = [
          [1, 2, 6, 8], [1, 3, 5, 7], [1, 3, 6, 8], [2, 3, 5, 8], [1, 4, 6, 7], [2, 4, 5, 9]
        ];
        const ds = rng.pick(sets);
        const n1 = ds[0] * 10 + ds[2];
        const n2 = ds[1] * 10 + ds[3];
        const ans = n1 + n2;
        return {
          fp: 'u21_3_cu100_' + ds.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l2',
          sourceTag: '★심화 · 합이 가장 작은 식 (<100)',
          prompt: '수 카드 4장을 한 번씩만 사용하여 <b>(두 자리 수) + (두 자리 수)</b> 식을 만들려고 합니다. 만들 수 있는 <b>가장 작은 합</b>은 얼마인가요?',
          visual: { type: 'digit-cards', cards: rng.shuffle(ds.slice()).map(String) },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + ' (' + n1 + ' + ' + n2 + ')',
          hints: [
            '합이 가장 작으려면 가장 작은 두 숫자(' + ds[0] + ', ' + ds[1] + ')를 모두 십의 자리에 놓아야 해요.',
            n1 + ' + ' + n2 + ' = ' + ans + '이에요. (일의 자리 받아올림 주의!)'
          ],
          explanation: '작은 숫자 ' + ds[0] + ', ' + ko.w(ds[1], '을/를') + ' 십의 자리에, ' + ds[2] + ', ' + ko.w(ds[3], '을/를') + ' 일의 자리에 놓으면 ' + n1 + ' + ' + n2 + ' = ' + ans + '입니다.',
          parentTip: '합이 100 미만인 범위에서 가장 작은 두 자리 덧셈 합을 만드는 2차시 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_3_lv4_card_max_sum',
      lessonIds: ['2-1-u3-l3', '2-1-u3-l10'],
      level: 4,
      family: 'f_card_2d2d',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const ds = rng.shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4).sort(function (a, b) { return b - a; });
        const n1 = ds[0] * 10 + ds[2];
        const n2 = ds[1] * 10 + ds[3];
        const ans = n1 + n2;
        return {
          fp: 'u21_3_cmax_' + ds.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l3',
          sourceTag: '★심화 · 합이 가장 큰 식',
          prompt: '수 카드 4장을 한 번씩만 사용하여 <b>(두 자리 수) + (두 자리 수)</b> 식을 만들려고 합니다. 만들 수 있는 <b>가장 큰 합</b>은 얼마인가요?',
          visual: { type: 'digit-cards', cards: rng.shuffle(ds).map(String) },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '합이 가장 크려면 가장 큰 숫자 2개(' + ds[0] + ', ' + ds[1] + ')를 모두 십의 자리에 놓아야 해요.',
            n1 + ' + ' + n2 + ' = ' + ans + '이에요.'
          ],
          explanation: '큰 숫자 ' + ds[0] + ', ' + ko.w(ds[1], '을/를') + ' 십의 자리에 놓으면 ' + n1 + ' + ' + n2 + ' = ' + ans + '입니다.',
          parentTip: '십의 자리 합이 클수록 전체 합이 가장 커진다는 자릿값 최적화 원리를 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv4_sub_tens_card_opt',
      lessonIds: ['2-1-u3-l5', '2-1-u3-l10'],
      level: 4,
      family: 'f_card_sub_tens',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const tensBase = rng.pick([70, 80, 90]);
        const maxT = Math.floor(tensBase / 10) - 2;
        const ds = rng.shuffle([1, 2, 3, 4, 5, 6].filter(function (x) { return x <= maxT; })).slice(0, 2);
        const hiDigit = rng.int(maxT + 1, 9);
        const cards = [ds[0], ds[1], hiDigit].sort(function (a, b) { return a - b; });
        const askBigDiff = rng.bool();
        const subNum = askBigDiff ? (cards[0] * 10 + cards[1]) : (cards[1] * 10 + cards[2]);
        if (subNum >= tensBase) return null;
        const ans = tensBase - subNum;
        return {
          fp: 'u21_3_stco_' + tensBase + '_' + cards.join('') + '_' + (askBigDiff ? 'b' : 's'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l5',
          sourceTag: '★심화 · 몇십에서 수 카드 빼기',
          prompt: '수 카드 3장 중 <b>2장</b>을 골라 만든 두 자리 수를 <b>' + tensBase + '</b>에서 빼려고 합니다. 만들 수 있는 <b>가장 ' + (askBigDiff ? '큰' : '작은') + ' 차</b>는 얼마인가요? (단, 빼는 수는 ' + tensBase + '보다 작습니다.)',
          visual: { type: 'digit-cards', cards: rng.shuffle(cards.slice()).map(String) },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + ' (' + tensBase + ' − ' + subNum + ')',
          hints: [
            askBigDiff
              ? ('차가 가장 크려면 빼는 두 자리 수를 가장 작게(' + subNum + ') 만들어야 해요!')
              : ('차가 가장 작으려면 ' + tensBase + '보다 작은 범위에서 빼는 두 자리 수를 가장 크게(' + subNum + ') 만들어야 해요!'),
            tensBase + ' − ' + subNum + ' = ' + ans + '이에요.'
          ],
          explanation: tensBase + ' − ' + subNum + ' = ' + ans + '입니다.',
          parentTip: '빼는 수가 작을수록 차가 커지고, 빼는 수가 클수록 차가 작아지는 5차시 전용 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_3_lv4_card_max_diff',
      lessonIds: ['2-1-u3-l6', '2-1-u3-l10'],
      level: 4,
      family: 'f_card_2d2d',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const ds = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4).sort(function (a, b) { return b - a; });
        const big = ds[0] * 10 + ds[1];
        const sml = ds[3] * 10 + ds[2];
        const ans = big - sml;
        return {
          fp: 'u21_3_cdiff_' + ds.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l6',
          sourceTag: '★심화 · 차가 가장 큰 식',
          prompt: '수 카드 4장을 한 번씩만 사용하여 <b>(두 자리 수) − (두 자리 수)</b> 식을 만들려고 합니다. 만들 수 있는 <b>가장 큰 차</b>는 얼마인가요?',
          visual: { type: 'digit-cards', cards: rng.shuffle(ds).map(String) },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '차가 가장 크려면 가장 큰 수에서 가장 작은 수를 빼야 해요.',
            big + ' − ' + sml + ' = ' + ans + '이에요.'
          ],
          explanation: '가장 큰 수 ' + big + '에서 가장 작은 수 ' + ko.w(sml, '을/를') + ' 빼면 ' + big + ' − ' + sml + ' = ' + ans + '입니다.',
          parentTip: '‘가장 큰 수 − 가장 작은 수’로 두 자리 뺄셈의 최댓값을 만드는 대표 심화 유형입니다.'
        };
      }
    },
    {
      id: 'u21_3_lv4_give_equal_candies',
      lessonIds: ['2-1-u3-l6', '2-1-u3-l10'],
      level: 4,
      family: 'f_equalize',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const pair = pickTwoNames(rng);
        const n1 = pair[0], n2 = pair[1];
        const low = rng.int(18, 36);
        const give = rng.int(6, 14);
        const diff = give + give;
        const high = low + diff;
        return {
          fp: 'u21_3_eqg_' + low + '_' + give,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l6',
          sourceTag: '★심화 · 똑같이 나누기',
          prompt: ko.w(n1, '은/는') + ' 구슬을 <b>' + high + '개</b>, ' + ko.w(n2, '은/는') + ' <b>' + low + '개</b> 가지고 있습니다. ' + ko.w(n1, '이/가') + ' ' + n2 + '에게 구슬을 <b>몇 개 주면</b> 두 사람의 구슬 수가 똑같아질까요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: n1, value: high, text: high + '개' },
              { label: n2, value: low, text: low + '개' }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: '차이 ' + diff + '개' }
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(give),
          answerDisplay: give + '개 (둘 다 ' + (low + give) + '개)',
          hints: [
            '두 사람의 구슬 수 차이는 ' + high + ' − ' + low + ' = ' + diff + '개예요.',
            '차이 ' + diff + '개의 절반인 ' + give + '개를 주면 둘 다 ' + (low + give) + '개로 같아져요.'
          ],
          explanation: '차이 ' + diff + '개의 절반인 ' + give + '개를 주면 ' + high + ' − ' + give + ' = ' + (low + give) + ', ' + low + ' + ' + give + ' = ' + (low + give) + '개로 같아집니다.',
          parentTip: '차이를 그대로 주지 않고 절반만 나누어 주어야 같아짐을 꼭 검산해 보세요.'
        };
      }
    },
    {
      id: 'u21_3_lv4_lineup_order',
      lessonIds: ['2-1-u3-l7', '2-1-u3-l10'],
      level: 4,
      family: 'f_lineup',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const isBoth = rng.bool();
        if (isBoth) {
          const front = rng.int(8, 19);
          const back = rng.int(9, 18);
          const total = front + back - 1;
          return {
            fp: 'u21_3_ln1_' + front + '_' + back,
            lessonId: (ctx && ctx.lessonId) || '2-1-u3-l7',
            sourceTag: '★심화 · 줄 서기 추론',
            prompt: '아이들이 한 줄로 서 있습니다. ' + ko.w(name, '은/는') + ' <b>앞에서 ' + front + '번째</b>이고, <b>뒤에서 ' + back + '번째</b>입니다. 줄을 선 아이들은 모두 몇 명인가요?',
            visual: { type: 'lineup-diagram', mode: 'both', name: name, frontLabel: '앞에서 ' + front + '번째', backLabel: '뒤에서 ' + back + '번째', totalLabel: '모두 ?명' },
            inputType: 'keypad',
            answerUnit: '명',
            answer: String(total),
            answerDisplay: total + '명',
            hints: [
              ko.w(name, '이/가') + ' 앞에서 셀 때와 뒤에서 셀 때 두 번 세어졌으므로 1을 빼야 해요.',
              front + ' + ' + back + ' − 1 = ' + total + '명이에요.'
            ],
            explanation: ko.w(name, '이/가') + ' 두 번 세어지므로 전체 인원은 ' + front + ' + ' + back + ' − 1 = ' + total + '명입니다.',
            parentTip: '세 수의 계산(앞 + 뒤 − 1)을 줄 서기 그림과 함께 이해시켜 주세요.'
          };
        }
        const a = rng.int(5, 12);
        const b = a + rng.int(7, 15);
        const between = b - a - 1;
        return {
          fp: 'u21_3_ln2_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l7',
          sourceTag: '★심화 · 사이의 인원 수',
          prompt: '한 줄로 선 줄에서 민준이는 <b>' + a + '번째</b>, 서연이는 <b>' + b + '번째</b>에 서 있습니다. 두 사람 <b>사이에 서 있는 사람</b>은 몇 명인가요?',
          visual: { type: 'lineup-diagram', mode: 'between', nameA: '민준', posALabel: a + '번째', nameB: '서연', posBLabel: b + '번째', betweenLabel: '사이 ?명' },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(between),
          answerDisplay: between + '명',
          hints: [
            b + ' − ' + a + '에는 서연이 자신도 포함되어 있으므로 1을 한 번 더 빼야 해요.',
            b + ' − ' + a + ' − 1 = ' + between + '명이에요.'
          ],
          explanation: b + ' − ' + a + ' − 1 = ' + between + '명입니다.',
          parentTip: '두 사람 ‘사이’만 셀 때는 큰 순서 − 작은 순서 − 1임을 작은 수로 먼저 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv4_rel_chain_boxes',
      lessonIds: ['2-1-u3-l8', '2-1-u3-l9', '2-1-u3-l10'],
      level: 4,
      family: 'f_rel_chain',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const b = rng.int(16, 32);
        const c = rng.int(17, 34);
        if (b === c) return null;
        const a = b + c;
        if (a > 95) return null;
        return {
          fp: 'u21_3_rcb_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l8',
          sourceTag: '★심화 · 익힘 원형 연쇄 관계식',
          prompt: '세 식이 모두 맞도록 <b>㉠, ㉡</b>에 알맞은 수를 각각 써넣으세요.',
          visual: {
            type: 'clue-box',
            title: '덧셈과 뺄셈의 연쇄 관계',
            clues: [
              '<b>㉠ − ' + b + ' = ' + c + '</b>',
              '<b>' + c + ' + ㉡ = ㉠</b>',
              '<b>' + b + ' + ' + c + ' = ㉠</b>'
            ]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 2 },
            { id: 'b', label: '㉡', maxLen: 2 }
          ],
          answer: [String(a), String(b)],
          answerDisplay: '㉠ ' + a + ', ㉡ ' + b,
          hints: [
            '첫째 식과 셋째 식에서 ㉠ = ' + b + ' + ' + c + ' = ' + a + '이에요.',
            '둘째 식 ' + c + ' + ㉡ = ' + a + '에서 ㉡ = ' + b + '이에요.'
          ],
          explanation: '㉠ = ' + b + ' + ' + c + ' = ' + a + '이고, ' + c + ' + ㉡ = ' + a + '이므로 ㉡ = ' + b + '입니다.',
          parentTip: '익힘 49쪽 4번 원형입니다. 한 식에서 구한 ㉠을 다음 식에 이어 적용하는 추론입니다.'
        };
      }
    },
    {
      id: 'u21_3_lv4_wrong_calc_fix',
      lessonIds: ['2-1-u3-l9', '2-1-u3-l10'],
      level: 4,
      family: 'f_wrong_calc',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const shouldAdd = rng.bool();
        if (shouldAdd) {
          const b = rng.int(14, 29);
          const wrongRes = rng.int(18, 42);
          const x = wrongRes + b;
          const rightRes = x + b;
          return {
            fp: 'u21_3_wfa_' + b + '_' + wrongRes,
            lessonId: (ctx && ctx.lessonId) || '2-1-u3-l10',
            sourceTag: '★심화 · 잘못 계산한 식',
            prompt: '어떤 수에 <b>' + b + '</b>' + ko.j(b, '을/를') + ' 더해야 할 것을 잘못하여 <b>빼었더니 ' + wrongRes + '</b>' + ko.j(wrongRes, '이/가') + ' 되었습니다. <b>바르게 계산한 답</b>은 얼마인가요?',
            inputType: 'keypad',
            answer: String(rightRes),
            answerDisplay: String(rightRes),
            hints: [
              '잘못 계산한 식 □ − ' + b + ' = ' + wrongRes + '에서 어떤 수 □ = ' + wrongRes + ' + ' + b + ' = ' + x + '이에요.',
              '바르게 계산하면 ' + x + ' + ' + b + ' = ' + rightRes + '이에요.'
            ],
            explanation: '□ − ' + b + ' = ' + wrongRes + '에서 □ = ' + x + '이므로 바른 계산은 ' + x + ' + ' + b + ' = ' + rightRes + '입니다.',
            parentTip: '1단계 어떤 수 구하기 → 2단계 바르게 다시 계산하기 순서를 꼭 지키게 해 주세요.'
          };
        }
        const b = rng.int(12, 24);
        const x = rng.int(38, 62);
        const wrongRes = x + b;
        const rightRes = x - b;
        return {
          fp: 'u21_3_wfs_' + b + '_' + wrongRes,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l10',
          sourceTag: '★심화 · 잘못 계산한 식',
          prompt: '어떤 수에서 <b>' + b + '</b>' + ko.j(b, '을/를') + ' 빼야 할 것을 잘못하여 <b>더했더니 ' + wrongRes + '</b>' + ko.j(wrongRes, '이/가') + ' 되었습니다. <b>바르게 계산한 답</b>은 얼마인가요?',
          inputType: 'keypad',
          answer: String(rightRes),
          answerDisplay: String(rightRes),
          hints: [
            '잘못 계산한 식 □ + ' + b + ' = ' + wrongRes + '에서 어떤 수 □ = ' + wrongRes + ' − ' + b + ' = ' + x + '이에요.',
            '바르게 계산하면 ' + x + ' − ' + b + ' = ' + rightRes + '이에요.'
          ],
          explanation: '□ + ' + b + ' = ' + wrongRes + '에서 □ = ' + x + '이므로 바른 계산은 ' + x + ' − ' + b + ' = ' + rightRes + '입니다.',
          parentTip: '어떤 수(' + x + ')에서 멈추지 않고 마지막 바른 계산까지 끝내도록 지도해 주세요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-1-u3', templates);
})(window);
