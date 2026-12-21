/* =========================================================
   grades/g2/bank-2-2-u2.js · 2학년 2학기 2단원 [곱셈구구] 문제은행
   - 2022 개정 2-2 교과서(32~59쪽) & 수학익힘(19~38쪽) 100% 준수
   - 9개 전 차시 × 4단계(기본·유형·응용·심화) 완전 커버 · 32종 파라미터 템플릿
   - 선행 금지: 나눗셈(÷) 절대 금지, 두 자리 × 한 자리 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린'];

  const DAN_LESSONS = ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6'];

  function isDanLesson(lessonId) {
    return DAN_LESSONS.indexOf(lessonId) !== -1;
  }

  function makePermAccepts(arr, sep) {
    const out = [];
    const sepStr = sep != null ? sep : ' ';
    function perm(prefix, rest) {
      if (!rest.length) {
        out.push(prefix.join(sepStr));
        return;
      }
      for (let i = 0; i < rest.length; i++) {
        const next = rest.slice(0, i).concat(rest.slice(i + 1));
        perm(prefix.concat([rest[i]]), next);
      }
    }
    if (arr.length <= 5) perm([], arr);
    else {
      out.push(arr.join(sepStr));
      out.push(arr.slice().reverse().join(sepStr));
    }
    return out;
  }

  function getDansForLesson(lessonId) {
    if (lessonId === '2-2-u2-l1') return [2];
    if (lessonId === '2-2-u2-l2') return [5];
    if (lessonId === '2-2-u2-l3') return [3, 6];
    if (lessonId === '2-2-u2-l4') return [4, 8];
    if (lessonId === '2-2-u2-l5') return [7];
    if (lessonId === '2-2-u2-l6') return [9];
    if (lessonId === '2-2-u2-l7') return [0, 1];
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

  const templates = [
    /* ======================== LV.1 기본 (6종) ======================== */
    {
      id: 'u2_lv1_horiz',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l8', '2-2-u2-l9', '2-2-u2-l10'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.1,
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const a = rng.pick(getDansForLesson(isDanLesson(lid) ? lid : ''));
        const b = rng.int(1, 9);
        const ans = a * b;
        return {
          fp: 'u2_hz_' + a + 'x' + b,
          lessonId: lid || lessonForDan(a),
          sourceTag: '교과서 기본',
          prompt: '곱셈구구를 계산해 보세요.',
          visual: { type: 'formula-card', html: '<b>' + a + ' × ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            a + '단 곱셈구구를 떠올려 보세요.',
            b > 1 ? (a + ' × ' + (b - 1) + ' = ' + (a * (b - 1)) + '에서 ' + a + '을 한 번 더하면 돼요.') : (a + '이 1개 있으면 그대로 ' + a + '예요.'),
            a + ' × ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: a + ' × ' + b + ' = ' + ans + '입니다.',
          parentTip: '막히는 단이 있으면 바로 앞 식에 단의 수를 더해 구하는 원리를 함께 확인해 보세요.'
        };
      }
    },
    {
      id: 'u2_lv1_vert',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l8', '2-2-u2-l9', '2-2-u2-l10'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.3,
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const a = rng.pick(getDansForLesson(isDanLesson(lid) ? lid : ''));
        const b = rng.int(2, 9);
        const ans = a * b;
        return {
          fp: 'u2_vt_' + a + 'x' + b,
          lessonId: lid || lessonForDan(a),
          sourceTag: '교과서 기본',
          prompt: '세로셈 곱셈을 계산해 보세요.',
          visual: { type: 'vertical-mul', a: a, b: b },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '세로셈도 가로셈 ' + a + ' × ' + b + '와 똑같아요.',
            a + '이 ' + b + '묶음 있으면 모두 얼마일까요?',
            a + ' × ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: a + ' × ' + b + ' = ' + ans + '입니다.',
          parentTip: '세로셈 답을 적을 때 십의 자리와 일의 자리 줄을 맞추어 쓰는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u2_lv1_array_pic',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l9', '2-2-u2-l10'],
      level: 1,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 1.9,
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
          fp: 'u2_arr_' + per + 'x' + groups + '_' + it.kind,
          lessonId: lid || lessonForDan(per),
          sourceTag: '교과서 기본',
          prompt: '그림을 보고 ' + it.name + ko.j(it.name, '은/는') + ' 모두 몇 ' + it.unit + '인지 구해 보세요.',
          visual: { type: 'mul-array', perGroup: per, groups: groups, kind: it.kind },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + it.unit + ' (' + per + '×' + groups + '=' + ans + ')',
          answerUnit: it.unit,
          hints: [
            '한 접시에 몇 개씩 들어 있는지, 접시는 모두 몇 개인지 세어 보세요.',
            per + '개씩 ' + groups + '묶음이므로 곱셈식은 ' + per + ' × ' + groups + '이에요.',
            per + ' × ' + groups + ' = ' + ans + it.unit + '이에요!'
          ],
          explanation: per + '개씩 ' + groups + '묶음이므로 ' + per + ' × ' + groups + ' = ' + ans + '(' + it.unit + ')입니다.',
          parentTip: '‘(한 묶음의 수) × (묶음 수)’ 순서로 식을 말로 먼저 표현해 보게 하세요.'
        };
      }
    },
    {
      id: 'u2_lv1_jump_line',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l8'],
      level: 1,
      drillEligible: false,
      layoutWidth: 'full',
      printWeight: 1.9,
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
          fp: 'u2_jmp_' + dan + 'x' + hops,
          lessonId: lid || lessonForDan(dan),
          sourceTag: '교과서 기본',
          prompt: '수직선에서 <b>' + dan + '씩 ' + hops + '번</b> 뛰어 센 수(' + dan + ' × ' + hops + ')는 얼마인가요?',
          visual: { type: 'number-line', ticks: ticks, jumps: jumps },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            dan + '씩 뛰어 세어 마지막 칸에 도착하는 수를 찾아요.',
            '바로 앞 눈금 ' + (dan * (hops - 1)) + '에서 ' + dan + '을 더해 보세요.',
            dan + ' × ' + hops + ' = ' + ans + '이에요!'
          ],
          explanation: dan + '씩 ' + hops + '번 뛰어 세면 ' + dan + ' × ' + hops + ' = ' + ans + '입니다.',
          parentTip: '익힘책 p.28, 30의 수직선 뛰어 세기 유형으로 곱셈의 동수누가 원리를 시각화해 줍니다.'
        };
      }
    },
    {
      id: 'u2_lv1_one_zero',
      lessonId: '2-2-u2-l7',
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.2,
      generate: function (rng) {
        const isZero = rng.chance(0.55);
        const n = rng.int(2, 9);
        const flip = rng.chance(0.5);
        const a = isZero ? (flip ? n : 0) : (flip ? n : 1);
        const b = isZero ? (flip ? 0 : n) : (flip ? 1 : n);
        const ans = a * b;
        return {
          fp: 'u2_10_' + a + 'x' + b,
          sourceTag: '교과서 기본',
          prompt: ko.w(isZero ? '0의 곱' : '1단 곱셈구구', '을/를') + ' 계산해 보세요.',
          visual: { type: 'formula-card', html: '<b>' + a + ' × ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            isZero ? '어떤 수에 0을 곱하면 언제나 무엇이 될까요?' : '어떤 수에 1을 곱하면 어떻게 될까요?',
            isZero ? '0이 아무리 많이 있어도 모두 0이에요!' : '1을 곱하면 그 수 그대로 나와요.',
            a + ' × ' + b + ' = ' + ans + '이에요!'
          ],
          explanation: isZero
            ? '어떤 수와 0의 곱은 항상 0이므로 ' + a + ' × ' + b + ' = 0입니다.'
            : '어떤 수와 1의 곱은 그 수 자신이므로 ' + a + ' × ' + b + ' = ' + n + '입니다.',
          parentTip: '아이가 ‘7 × 0 = 7’ 또는 ‘7 × 1 = 1’로 헷갈리지 않는지 꼭 확인해 주세요!'
        };
      }
    },
    {
      id: 'u2_lv1_dan_step',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l8'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const dan = rng.pick(getDansForLesson(isDanLesson(lid) ? lid : ''));
        const k = rng.int(2, 8);
        const prev = dan * k;
        const ans = dan * (k + 1);
        return {
          fp: 'u2_step_' + dan + '_' + k,
          lessonId: lid || lessonForDan(dan),
          sourceTag: '교과서 기본',
          prompt: '<b>' + dan + ' × ' + k + ' = ' + prev + '</b>을 이용하여 <b>' + dan + ' × ' + (k + 1) + '</b>의 값을 구해 보세요.',
          visual: {
            type: 'formula-card',
            html: dan + ' × ' + (k + 1) + ' = ' + prev + ' + ' + dan + ' = <span class="inline-blank"></span>'
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            dan + '단에서 곱하는 수가 1 커지면 곱은 ' + dan + '만큼 커져요.',
            prev + '에 ' + dan + '을 더해 보세요.',
            prev + ' + ' + dan + ' = ' + ans + '이에요!'
          ],
          explanation: dan + ' × ' + (k + 1) + '은 ' + dan + ' × ' + k + '(= ' + prev + ')보다 ' + dan + '만큼 더 크므로 ' + ans + '입니다.',
          parentTip: '구구단을 단순 암기만 하지 않고 ‘+단수’ 원리로 연결하면 어려운 7·8·9단도 스스로 계산해요.'
        };
      }
    },

    /* ======================== LV.2 유형 (7종) ======================== */
    {
      id: 'u2_lv2_find_box',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l8', '2-2-u2-l9', '2-2-u2-l10'],
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.2,
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const dan = rng.pick(getDansForLesson(isDanLesson(lid) ? lid : ''));
        const other = rng.int(2, 9);
        const hideLeft = isDanLesson(lid) ? false : rng.chance(0.42);
        const a = hideLeft ? other : dan;
        const b = hideLeft ? dan : other;
        const prod = a * b;
        const ans = hideLeft ? a : b;
        const html = hideLeft
          ? '<span class="inline-blank sm"></span> <b>× ' + b + ' = ' + prod + '</b>'
          : '<b>' + a + ' ×</b> <span class="inline-blank sm"></span> <b>= ' + prod + '</b>';
        return {
          fp: 'u2_box_' + a + '_' + b + '_' + hideLeft,
          lessonId: lid || lessonForDan(dan),
          sourceTag: '수학익힘 유형',
          prompt: '□ 안에 알맞은 수를 써넣으세요.',
          visual: { type: 'formula-card', html: html },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            dan + '단 곱셈구구에서 곱이 ' + prod + '이 되는 식을 찾아봐요.',
            hideLeft ? (b + ' × □ = ' + prod + '과 같아요.') : (a + ' × ' + Math.max(1, b - 1) + ' = ' + (a * Math.max(1, b - 1)) + '이에요.'),
            a + ' × ' + b + ' = ' + prod + '이므로 □는 ' + ans + '이에요!'
          ],
          explanation: a + ' × ' + b + ' = ' + prod + '이므로 □ 안에 알맞은 수는 ' + ans + '입니다.',
          parentTip: '곱셈구구에서 □ 찾기는 3학년 나눗셈의 밑바탕이 되는 가장 중요한 훈련이에요.'
        };
      }
    },
    {
      id: 'u2_lv2_compare_mul',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l8'],
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        if (isDanLesson(lid)) {
          const dan = rng.pick(getDansForLesson(lid));
          const b = rng.int(2, 9);
          const prod = dan * b;
          const delta = rng.pick([-3, -2, -1, 0, 1, 2, 3]);
          const target = Math.max(2, prod + delta);
          const ans = prod > target ? '>' : prod < target ? '<' : '=';
          return {
            fp: 'u2_cmpd_' + dan + 'x' + b + '_vs_' + target,
            lessonId: lid,
            sourceTag: '수학익힘 유형',
            prompt: '곱셈식의 값과 수의 크기를 비교하여 ○ 안에 <b>&gt;</b>, <b>=</b>, <b>&lt;</b> 중 알맞은 것을 넣으세요.',
            visual: { type: 'compare-box', left: dan + ' × ' + b, right: String(target) },
            inputType: 'compare',
            choices: ['>', '=', '<'],
            answer: ans,
            answerDisplay: ans + ' (' + prod + ' ' + ans + ' ' + target + ')',
            hints: [
              '먼저 왼쪽 곱셈식 ' + dan + ' × ' + b + '의 값을 구해 보세요.',
              dan + ' × ' + b + ' = ' + prod + '이에요.',
              prod + ' ' + ans + ' ' + target + '이므로 정답은 ' + ans + '이에요!'
            ],
            explanation: dan + ' × ' + b + ' = ' + prod + '이고, ' + prod + ' ' + ans + ' ' + target + '이므로 ' + ans + '입니다.',
            parentTip: '곱셈식 아래에 계산 결과(' + prod + ')를 적어 두고 비교하면 실수가 줄어요.'
          };
        }
        const a = rng.int(2, 9), b = rng.int(2, 9);
        let c, d;
        const makeEq = rng.chance(0.28);
        if (makeEq) {
          c = b; d = a;
          if (a === b) {
            const eqPairs = [[2, 6, 3, 4], [3, 6, 2, 9], [3, 8, 4, 6], [4, 9, 6, 6]];
            const p = rng.pick(eqPairs);
            c = p[2]; d = p[3];
            return buildCmp(p[0], p[1], c, d);
          }
        } else {
          c = rng.int(2, 9);
          d = rng.int(2, 9);
        }
        return buildCmp(a, b, c, d);

        function buildCmp(x1, y1, x2, y2) {
          const p1 = x1 * y1, p2 = x2 * y2;
          const ans = p1 > p2 ? '>' : p1 < p2 ? '<' : '=';
          return {
            fp: 'u2_cmp_' + x1 + 'x' + y1 + '_' + x2 + 'x' + y2,
            sourceTag: '수학익힘 유형',
            prompt: '두 곱셈의 크기를 비교하여 ○ 안에 <b>&gt;</b>, <b>=</b>, <b>&lt;</b> 중 알맞은 것을 넣으세요.',
            visual: { type: 'compare-box', left: x1 + ' × ' + y1, right: x2 + ' × ' + y2 },
            inputType: 'compare',
            choices: ['>', '=', '<'],
            answer: ans,
            answerDisplay: ans + ' (' + p1 + ' ' + ans + ' ' + p2 + ')',
            hints: [
              '왼쪽 곱셈과 오른쪽 곱셈을 각각 먼저 계산해 보세요.',
              '왼쪽: ' + x1 + ' × ' + y1 + ' = ' + p1 + ', 오른쪽: ' + x2 + ' × ' + y2 + ' = ' + p2 + '이에요.',
              p1 + ' ' + ans + ' ' + p2 + '이므로 정답은 ' + ans + '이에요!'
            ],
            explanation: x1 + ' × ' + y1 + ' = ' + p1 + ', ' + x2 + ' × ' + y2 + ' = ' + p2 + '이므로 ' + ans + '입니다.',
            parentTip: '식 아래에 각각의 곱(' + p1 + ', ' + p2 + ')을 작게 적어 두고 비교하면 실수가 없어요.'
          };
        }
      }
    },
    {
      id: 'u2_lv2_mul_table',
      lessonId: '2-2-u2-l8',
      level: 2,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng) {
        const startC = rng.int(2, 6);
        const startR = rng.int(2, 6);
        const cols = [startC, startC + 1, startC + 2, startC + 3];
        const rows = [startR, startR + 1, startR + 2];
        const rIdx = rng.int(0, 2);
        const cIdx = rng.int(0, 3);
        const rVal = rows[rIdx];
        const cVal = cols[cIdx];
        const ans = rVal * cVal;
        return {
          fp: 'u2_mtbl_' + startR + '_' + startC + '_' + rIdx + '_' + cIdx,
          sourceTag: '수학익힘 유형',
          prompt: '곱셈표를 보고 <b>★</b>에 알맞은 수를 구해 보세요.',
          visual: { type: 'mul-table-grid', rows: rows, cols: cols, blankCell: { r: rIdx, c: cIdx, mark: '★' } },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '★이 있는 가로줄의 왼쪽 숫자와 세로줄의 위쪽 숫자를 찾아보세요.',
            '왼쪽 숫자 ' + rVal + '과 위쪽 숫자 ' + cVal + '이 만나는 칸이에요.',
            rVal + ' × ' + cVal + ' = ' + ans + '이에요!'
          ],
          explanation: '★은 ' + rVal + '과 ' + cVal + '이 만나는 칸이므로 ' + rVal + ' × ' + cVal + ' = ' + ans + '입니다.',
          parentTip: '익힘책 p.34 유형입니다. 가로·세로 만나는 지점을 손가락 두 개로 짚어 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u2_lv2_same_product',
      lessonId: '2-2-u2-l8',
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng) {
        const pairs = [
          [2, 6, 3, 4], [3, 4, 2, 6], [2, 8, 4, 4], [2, 9, 3, 6], [3, 6, 2, 9],
          [3, 8, 4, 6], [4, 6, 3, 8], [4, 9, 6, 6], [6, 6, 4, 9], [2, 6, 4, 3]
        ];
        const p = rng.pick(pairs);
        const prod = p[0] * p[1];
        return {
          fp: 'u2_samep_' + p.join('_'),
          sourceTag: '수학익힘 유형',
          prompt: '두 곱셈식의 값이 같습니다. □ 안에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'formula-card',
            html: '<b>' + p[0] + ' × ' + p[1] + ' = ' + p[2] + ' ×</b> <span class="inline-blank sm"></span>'
          },
          inputType: 'keypad',
          answer: String(p[3]),
          answerDisplay: String(p[3]),
          hints: [
            '먼저 왼쪽 식 ' + p[0] + ' × ' + p[1] + '을 계산해 보세요.',
            p[0] + ' × ' + p[1] + ' = ' + prod + '이에요. 이제 ' + p[2] + ' × □ = ' + prod + '을 풀어요!',
            p[2] + ' × ' + p[3] + ' = ' + prod + '이므로 □는 ' + p[3] + '이에요.'
          ],
          explanation: p[0] + ' × ' + p[1] + ' = ' + prod + '이고, ' + p[2] + ' × ' + p[3] + ' = ' + prod + '이므로 □는 ' + p[3] + '입니다.',
          parentTip: '12, 18, 24, 36처럼 여러 곱셈구구에서 나오는 수들은 초3 약수·배수 학습에도 큰 도움이 됩니다.'
        };
      }
    },
    {
      id: 'u2_lv2_word_1step',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l9', '2-2-u2-l10'],
      level: 2,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const danScenarios = {
          2: [
            { text: function (a, b) { return '젓가락이 한 쌍에 <b>2개씩</b> 놓여 있습니다. <b>' + b + '쌍</b>이면 젓가락은 모두 몇 개인가요?'; }, unit: '개', h1: '1쌍', h2: '쌍 수', v1: '2개', v2: function (b) { return b + '쌍'; } },
            { text: function (a, b) { return '두발자전거 한 대에는 바퀴가 <b>2개</b> 있습니다. 자전거 <b>' + b + '대</b>의 바퀴는 모두 몇 개인가요?'; }, unit: '개', h1: '1대당', h2: '자전거 수', v1: '2개', v2: function (b) { return b + '대'; } }
          ],
          3: [
            { text: function (a, b) { return '세발자전거 한 대에는 바퀴가 <b>3개</b> 있습니다. 세발자전거 <b>' + b + '대</b>의 바퀴는 모두 몇 개인가요?'; }, unit: '개', h1: '1대당', h2: '자전거 수', v1: '3개', v2: function (b) { return b + '대'; } },
            { text: function (a, b) { return '삼각형 모양 타일 한 장에 변이 <b>3개</b> 있습니다. 타일 <b>' + b + '장</b>의 변은 모두 몇 개인가요?'; }, unit: '개', h1: '1장당', h2: '타일 수', v1: '3개', v2: function (b) { return b + '장'; } }
          ],
          4: [
            { text: function (a, b) { return '의자 한 개에 다리가 <b>4개</b> 있습니다. 의자 <b>' + b + '개</b>의 다리는 모두 몇 개인가요?'; }, unit: '개', h1: '1개당', h2: '의자 수', v1: '4개', v2: function (b) { return b + '개'; } },
            { text: function (a, b) { return '자동차 한 대에 바퀴가 <b>4개</b> 있습니다. 자동차 <b>' + b + '대</b>의 바퀴는 모두 몇 개인가요?'; }, unit: '개', h1: '1대당', h2: '자동차 수', v1: '4개', v2: function (b) { return b + '대'; } }
          ],
          5: [
            { text: function (a, b) { return '장갑 한 짝에는 손가락이 <b>5개</b> 있습니다. 장갑 <b>' + b + '짝</b>의 손가락은 모두 몇 개인가요?'; }, unit: '개', h1: '1짝당', h2: '장갑 수', v1: '5개', v2: function (b) { return b + '짝'; } },
            { text: function (a, b) { return '사탕이 한 봉지에 <b>5개씩</b> 들어 있습니다. <b>' + b + '봉지</b>를 사면 사탕은 모두 몇 개인가요?'; }, unit: '개', h1: '1봉지', h2: '봉지 수', v1: '5개', v2: function (b) { return b + '봉지'; } }
          ],
          6: [
            { text: function (a, b) { return '곤충 한 마리의 다리는 <b>6개</b>입니다. 무당벌레 <b>' + b + '마리</b>의 다리는 모두 몇 개인가요?'; }, unit: '개', h1: '1마리', h2: '마리 수', v1: '6개', v2: function (b) { return b + '마리'; } },
            { text: function (a, b) { return '공책이 한 묶음에 <b>6권씩</b> 들어 있습니다. <b>' + b + '묶음</b>이면 공책은 모두 몇 권인가요?'; }, unit: '권', h1: '1묶음', h2: '묶음 수', v1: '6권', v2: function (b) { return b + '묶음'; } }
          ],
          7: [
            { text: function (a, b) { return '일주일은 <b>7일</b>입니다. 방학이 <b>' + b + '주일</b> 동안 계속된다면 방학은 모두 며칠인가요?'; }, unit: '일', h1: '1주일', h2: '기간', v1: '7일', v2: function (b) { return b + '주일'; } },
            { text: function (a, b) { return '무지개 색연필이 한 상자에 <b>7자루씩</b> 들어 있습니다. <b>' + b + '상자</b>에는 색연필이 모두 몇 자루인가요?'; }, unit: '자루', h1: '1상자', h2: '상자 수', v1: '7자루', v2: function (b) { return b + '상자'; } }
          ],
          8: [
            { text: function (a, b) { return '문어 한 마리의 다리는 <b>8개</b>입니다. 문어 <b>' + b + '마리</b>의 다리는 모두 몇 개인가요?'; }, unit: '개', h1: '1마리', h2: '문어 수', v1: '8개', v2: function (b) { return b + '마리'; } },
            { text: function (a, b) { return '오징어 한 마리의 다리는 10개이고, 거미 한 마리의 다리는 <b>8개</b>입니다. 거미 <b>' + b + '마리</b>의 다리는 모두 몇 개인가요?'; }, unit: '개', spider: true }
          ],
          9: [
            { text: function (a, b) { return '야구 한 팀은 <b>9명</b>입니다. <b>' + b + '팀</b>이 경기에 참가했다면 선수는 모두 몇 명인가요?'; }, unit: '명', h1: '1팀당', h2: '팀 수', v1: '9명', v2: function (b) { return b + '팀'; } },
            { text: function (a, b) { return '구슬이 한 상자에 <b>9개씩</b> 들어 있습니다. <b>' + b + '상자</b>에는 구슬이 모두 몇 개 들어 있나요?'; }, unit: '개', h1: '1상자', h2: '상자 수', v1: '9개', v2: function (b) { return b + '상자'; } }
          ]
        };
        let a, b, sc, visual;
        if (isDanLesson(lid)) {
          a = rng.pick(getDansForLesson(lid));
          b = rng.int(2, 9);
          sc = rng.pick(danScenarios[a]);
          visual = sc.spider
            ? { type: 'info-table', headers: ['오징어 1마리', '거미 1마리', '거미 수'], rows: [['다리 10개', '다리 8개', b + '마리']] }
            : { type: 'info-table', headers: [sc.h1, sc.h2, '전체'], rows: [[sc.v1, sc.v2(b), '?']] };
        } else {
          const scenarios = [
            { text: function (x, y) { return '리모컨 한 개에 건전지를 <b>' + x + '개씩</b> 넣어야 합니다. 리모컨 <b>' + y + '개</b>에 필요한 건전지는 모두 몇 개인가요?'; }, unit: '개', aMin: 2, aMax: 4, bMin: 4, bMax: 9, tbl: function (x, y) { return { type: 'info-table', headers: ['1개당 건전지', '리모컨 수', '전체'], rows: [[x + '개', y + '개', '?']] }; } },
            { text: function (x, y) { return '색연필 한 자루의 길이가 <b>' + x + ' cm</b>입니다. 같은 색연필 <b>' + y + '자루</b>를 일렬로 이어 놓으면 길이는 모두 몇 cm인가요?'; }, unit: 'cm', aMin: 5, aMax: 9, bMin: 3, bMax: 8, tbl: function (x, y) { return { type: 'info-table', headers: ['1자루 길이', '자루 수', '전체 길이'], rows: [[x + ' cm', y + '자루', '?']] }; } },
            { text: function (x, y) { return '공책이 한 묶음에 <b>' + x + '권씩</b> 들어 있습니다. <b>' + y + '묶음</b>을 사면 공책은 모두 몇 권인가요?'; }, unit: '권', aMin: 3, aMax: 8, bMin: 3, bMax: 9, tbl: function (x, y) { return { type: 'info-table', headers: ['1묶음', '묶음 수', '전체'], rows: [[x + '권', y + '묶음', '?']] }; } },
            { text: function (x, y) { return '문어 한 마리의 다리는 <b>8개</b>입니다. 문어 <b>' + y + '마리</b>의 다리는 모두 몇 개인가요?'; }, unit: '개', aMin: 8, aMax: 8, bMin: 3, bMax: 9, tbl: function (x, y) { return { type: 'info-table', headers: ['문어 1마리', '문어 수', '전체 다리'], rows: [['8개', y + '마리', '?']] }; } },
            { text: function (x, y) { return '일주일은 <b>7일</b>입니다. 방학이 <b>' + y + '주일</b> 동안 계속된다면 방학은 모두 며칠인가요?'; }, unit: '일', aMin: 7, aMax: 7, bMin: 3, bMax: 9, tbl: function (x, y) { return { type: 'info-table', headers: ['1주일', '방학 기간', '전체 날수'], rows: [['7일', y + '주일', '?']] }; } },
            { text: function (x, y) { return '오징어 한 마리의 다리는 10개이고, 거미 한 마리의 다리는 <b>8개</b>입니다. 거미 <b>' + y + '마리</b>의 다리는 모두 몇 개인가요?'; }, unit: '개', aMin: 8, aMax: 8, bMin: 2, bMax: 9, tbl: function (x, y) { return { type: 'info-table', headers: ['오징어 1마리', '거미 1마리', '거미 수'], rows: [['다리 10개', '다리 8개', y + '마리']] }; } }
          ];
          sc = rng.pick(scenarios);
          a = rng.int(sc.aMin, sc.aMax);
          b = rng.int(sc.bMin, sc.bMax);
          visual = sc.tbl(a, b);
        }
        const ans = a * b;
        const unitDisp = sc.unit === 'cm' ? ' cm' : sc.unit;
        const prompt = sc.text(a, b);
        return {
          fp: 'u2_w1_' + a + 'x' + b + '_' + sc.unit + '_' + prompt.slice(0, 8),
          lessonId: lid || '2-2-u2-l9',
          sourceTag: '수학익힘 유형',
          prompt: prompt,
          visual: visual,
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + unitDisp,
          answerUnit: sc.unit,
          hints: [
            '한 개(또는 한 묶음)에 몇 개씩 있는지 찾아보세요: ' + a + '!',
            a + '씩 ' + b + '번이므로 곱셈식은 ' + a + ' × ' + b + '이에요.',
            a + ' × ' + b + ' = ' + ans + unitDisp + ko.j(sc.unit, '이에요/예요') + '!'
          ],
          explanation: a + ' × ' + b + ' = ' + ans + '이므로 ' + ans + unitDisp + '입니다.',
          parentTip: '익힘책 생활 문장제 유형입니다. 문제에서 한 묶음의 수와 묶음 수를 찾아 곱셈식으로 세워 보세요.'
        };
      }
    },
    {
      id: 'u2_lv2_double_dan',
      lessonIds: ['2-2-u2-l3', '2-2-u2-l4'],
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const pair = lid === '2-2-u2-l3' ? [3, 6] : lid === '2-2-u2-l4' ? [4, 8] : rng.pick([[3, 6], [4, 8]]);
        const k = rng.int(2, 9);
        const smallAns = pair[0] * k;
        const bigAns = pair[1] * k;
        return {
          fp: 'u2_dbl_' + pair[0] + '_' + k,
          lessonId: pair[0] === 3 ? '2-2-u2-l3' : '2-2-u2-l4',
          sourceTag: '수학익힘 유형',
          prompt: '<b>' + pair[0] + ' × ' + k + ' = ' + smallAns + '</b>입니다. ' + pair[1] + '단은 ' + pair[0] + '단의 2배임을 이용하여 <b>' + pair[1] + ' × ' + k + '</b>을 구해 보세요.',
          visual: {
            type: 'formula-card',
            html: '<b>' + pair[0] + ' × ' + k + ' = ' + smallAns + '</b> &nbsp;➜&nbsp; <b>' + pair[1] + ' × ' + k + ' =</b> <span class="inline-blank sm"></span>'
          },
          inputType: 'keypad',
          answer: String(bigAns),
          answerDisplay: String(bigAns),
          hints: [
            pair[1] + '은 ' + pair[0] + '의 2배예요!',
            smallAns + '을 두 번 더하면(' + smallAns + ' + ' + smallAns + ') 돼요.',
            smallAns + ' + ' + smallAns + ' = ' + bigAns + '이에요!'
          ],
          explanation: pair[1] + ' × ' + k + '은 ' + pair[0] + ' × ' + k + '(= ' + smallAns + ')의 2배이므로 ' + smallAns + ' + ' + smallAns + ' = ' + bigAns + '입니다.',
          parentTip: '교과서에서 3·6단과 4·8단을 함께 묶어 가르치는 이유인 ‘2배 관계’를 확인하는 문제예요.'
        };
      }
    },
    {
      id: 'u2_lv2_dan9_rule',
      lessonId: '2-2-u2-l6',
      level: 2,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng) {
        const k = rng.int(2, 9);
        const prod = 9 * k;
        const tens = Math.floor(prod / 10);
        const ones = prod % 10;
        return {
          fp: 'u2_d9r_' + k,
          sourceTag: '수학익힘 유형',
          prompt: '9단 곱셈구구에서 십의 자리 숫자와 일의 자리 숫자의 합은 항상 <b>9</b>입니다. <b>9 × ' + k + '</b>의 십의 자리 숫자가 <b>' + tens + '</b>일 때, 일의 자리 숫자는 얼마인가요?',
          visual: {
            type: 'formula-card',
            html: '<b>9 × ' + k + ' = ' + tens + '</b><span class="inline-blank sm"></span>'
          },
          inputType: 'keypad',
          answer: String(ones),
          answerDisplay: String(ones) + ' (9×' + k + '=' + prod + ')',
          hints: [
            '십의 자리 숫자 ' + tens + '과 일의 자리 숫자를 더하면 9가 되어야 해요.',
            tens + ' + □ = 9에서 □는 얼마일까요?',
            '9 × ' + k + ' = ' + prod + '이므로 일의 자리 숫자는 ' + ones + '이에요!'
          ],
          explanation: '9 × ' + k + ' = ' + prod + '이며, ' + tens + ' + ' + ones + ' = 9이므로 일의 자리 숫자는 ' + ones + '입니다.',
          parentTip: '익힘책 p.31의 9단 규칙! 아이가 9단을 스스로 검산할 수 있는 훌륭한 도구예요.'
        };
      }
    },

    /* ======================== LV.3 응용 (8종 · ASDiv/CMATH 현지화 포함) ======================== */
    {
      id: 'u2_lv3_mul_plus',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l9', '2-2-u2-l10'],
      level: 3,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const name = rng.pick(NAMES);
        const a = isDanLesson(lid) ? rng.pick(getDansForLesson(lid)) : rng.int(4, 9);
        const b = rng.int(3, 8);
        const extra = rng.int(3, 15);
        const ans = a * b + extra;
        const topics = [
          { obj: '사탕', pack: '봉지', unit: '개', p: name + ko.j(name, '은/는') + ' 한 봉지에 <b>' + a + '개씩</b> 들어 있는 사탕을 <b>' + b + '봉지</b> 샀습니다. 집에 있던 사탕 <b>' + extra + '개</b>와 합하면 사탕은 모두 몇 개일까요?' },
          { obj: '구슬', pack: '상자', unit: '개', p: '상자 한 개에 구슬이 <b>' + a + '개씩</b> 들어 있습니다. 상자 <b>' + b + '개</b>와 낱개 구슬 <b>' + extra + '개</b>가 있으면 구슬은 모두 몇 개일까요?' },
          { obj: '책', pack: '칸', unit: '권', p: '도서관 책장에 동화책이 한 칸에 <b>' + a + '권씩 ' + b + '칸</b> 꽂혀 있고, 책상 위에 <b>' + extra + '권</b>이 더 있습니다. 동화책은 모두 몇 권일까요?' }
        ];
        const tp = rng.pick(topics);
        return {
          fp: 'u2_mp_' + a + 'x' + b + '+' + extra + '_' + tp.obj,
          lessonId: lid || '2-2-u2-l9',
          sourceTag: '응용 2단계',
          prompt: tp.p,
          visual: {
            type: 'info-table',
            headers: ['1' + tp.pack + '당', tp.pack + ' 수', '더 있는 수', '전체'],
            rows: [[a + tp.unit, b + tp.pack, extra + tp.unit, '?']]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + tp.unit,
          answerUnit: tp.unit,
          needsFormulaLine: true,
          hints: [
            '먼저 묶음(상자/칸)에 들어 있는 ' + tp.obj + ' 수를 곱셈으로 구해요.',
            a + ' × ' + b + ' = ' + (a * b) + tp.unit + '이에요.',
            '여기에 ' + ko.w(extra + tp.unit, '을/를') + ' 더하면 ' + (a * b) + ' + ' + extra + ' = ' + ko.w(ans + tp.unit, '이에요/예요') + '!'
          ],
          explanation: '① ' + a + ' × ' + b + ' = ' + (a * b) + '(' + tp.unit + ') / ② ' + (a * b) + ' + ' + extra + ' = ' + ans + '(' + tp.unit + ')',
          parentTip: '2단계 문장제는 식을 ①번(곱셈)과 ②번(덧셈)으로 끊어 적는 연습을 시켜 주세요.'
        };
      }
    },
    {
      id: 'u2_lv3_mul_minus',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l9', '2-2-u2-l10'],
      level: 3,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const name = rng.pick(NAMES);
        const a = isDanLesson(lid) ? rng.pick(getDansForLesson(lid)) : rng.int(4, 9);
        const b = rng.int(4, 9);
        const total = a * b;
        const sub = rng.int(2, Math.min(25, total - 3));
        const ans = total - sub;
        const topics = [
          { unit: '개', pack: '상자', usedLbl: '먹은 수', p: name + ko.j(name, '은/는') + ' 쿠키가 <b>' + a + '개씩</b> 들어 있는 상자를 <b>' + b + '상자</b> 샀습니다. 친구들과 <b>' + sub + '개</b>를 나누어 먹었다면 남은 쿠키는 몇 개일까요?' },
          { unit: '개', pack: '줄', usedLbl: '붙인 수', p: '스티커가 한 줄에 <b>' + a + '개씩 ' + b + '줄</b> 붙어 있습니다. 그중에서 <b>' + sub + '개</b>를 공책에 붙였다면 남은 스티커는 몇 개인가요?' },
          { unit: '자루', pack: '묶음', usedLbl: '준 수', p: '연필이 한 묶음에 <b>' + a + '자루씩 ' + b + '묶음</b> 있습니다. 동생에게 <b>' + sub + '자루</b>를 주었다면 남은 연필은 몇 자루일까요?' }
        ];
        const tp = rng.pick(topics);
        const unit = tp.unit;
        return {
          fp: 'u2_mm_' + a + 'x' + b + '-' + sub + '_' + tp.pack,
          lessonId: lid || '2-2-u2-l9',
          sourceTag: '응용 2단계',
          prompt: tp.p,
          visual: {
            type: 'info-table',
            headers: ['1' + tp.pack + '당', tp.pack + ' 수', tp.usedLbl, '남은 수'],
            rows: [[a + unit, b + tp.pack, sub + unit, '?']]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + unit,
          answerUnit: unit,
          needsFormulaLine: true,
          hints: [
            '먼저 처음에 모두 몇 개 있었는지 곱셈으로 구해 보세요.',
            '처음 개수: ' + a + ' × ' + b + ' = ' + total + unit + '이에요.',
            sub + unit + '를 썼으니 빼야 해요: ' + total + ' − ' + sub + ' = ' + ans + unit + '!'
          ],
          explanation: '① 처음: ' + a + ' × ' + b + ' = ' + total + ' / ② 남은 수: ' + total + ' − ' + sub + ' = ' + ans + '(' + unit + ')',
          parentTip: 'ASDiv·CMATH 2학년 핵심 2단계 문장제 패턴(곱셈 후 뺄셈)입니다.'
        };
      }
    },
    {
      id: 'u2_lv3_two_bundles_sum',
      lessonIds: ['2-2-u2-l9', '2-2-u2-l10'],
      level: 3,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const a1 = rng.int(3, 8), b1 = rng.int(3, 7);
        const a2 = rng.int(3, 8), b2 = rng.int(2, 7);
        const p1 = a1 * b1, p2 = a2 * b2;
        const ans = p1 + p2;
        return {
          fp: 'u2_2b_' + a1 + 'x' + b1 + '_' + a2 + 'x' + b2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l9',
          sourceTag: '응용 2단계',
          prompt: '과일 가게에서 사과를 <b>' + a1 + '개씩 ' + b1 + '봉지</b>, 귤을 <b>' + a2 + '개씩 ' + b2 + '봉지</b> 샀습니다. 산 과일은 모두 몇 개일까요?',
          visual: {
            type: 'info-table',
            headers: ['과일', '1봉지당', '봉지 수'],
            rows: [
              ['사과', a1 + '개', b1 + '봉지'],
              ['귤', a2 + '개', b2 + '봉지']
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          needsFormulaLine: true,
          hints: [
            '사과 수와 귤 수를 각각 곱셈으로 구한 뒤 더해요.',
            '사과: ' + a1 + ' × ' + b1 + ' = ' + p1 + '개, 귤: ' + a2 + ' × ' + b2 + ' = ' + p2 + '개예요.',
            '두 과일을 합하면 ' + p1 + ' + ' + p2 + ' = ' + ans + '개예요!'
          ],
          explanation: '사과 ' + a1 + '×' + b1 + '=' + p1 + '개, 귤 ' + a2 + '×' + b2 + '=' + p2 + '개이므로 모두 ' + p1 + '+' + p2 + '=' + ans + '개입니다.',
          parentTip: '두 곱셈을 각각 구하고 마지막에 더하는 2단계 종합 계산 연습이에요.'
        };
      }
    },
    {
      id: 'u2_lv3_spinner_score',
      lessonIds: ['2-2-u2-l7', '2-2-u2-l8'],
      level: 3,
      drillEligible: false,
      layoutWidth: 'full',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const pts = [0, 3, 6, 9];
        const hits = [rng.int(1, 3), rng.int(0, 3), rng.int(1, 4), rng.int(1, 4)];
        const total = pts[0] * hits[0] + pts[1] * hits[1] + pts[2] * hits[2] + pts[3] * hits[3];
        return {
          fp: 'u2_spin_' + hits.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l7',
          sourceTag: '수학익힘 응용',
          prompt: name + ko.j(name, '이/가') + ' 원판 돌리기 놀이를 했습니다. 표를 보고 ' + name + ko.j(name, '이/가') + ' 얻은 점수는 <b>모두 몇 점</b>인지 구해 보세요.',
          visual: {
            type: 'info-table',
            headers: ['원판에 적힌 점수', '0점', '3점', '6점', '9점'],
            rows: [
              ['멈춘 횟수 (번)', String(hits[0]), String(hits[1]), String(hits[2]), String(hits[3])]
            ]
          },
          inputType: 'keypad',
          answer: String(total),
          answerDisplay: total + '점',
          answerUnit: '점',
          needsFormulaLine: true,
          hints: [
            '각 칸마다 (원판 점수 × 멈춘 횟수)를 구해 보세요. 0 × ' + hits[0] + ' = 0점!',
            '3×' + hits[1] + '=' + (3 * hits[1]) + ', 6×' + hits[2] + '=' + (6 * hits[2]) + ', 9×' + hits[3] + '=' + (9 * hits[3]) + '점이에요.',
            '모든 점수를 더하면 ' + total + '점이에요!'
          ],
          explanation: '0×' + hits[0] + '=0, 3×' + hits[1] + '=' + (3 * hits[1]) + ', 6×' + hits[2] + '=' + (6 * hits[2]) + ', 9×' + hits[3] + '=' + (9 * hits[3]) + '이므로 모두 ' + total + '점입니다.',
          parentTip: '익힘책 p.33 대표 응용 문제! 0점 칸의 곱(0×횟수=0)을 자연스럽게 복습할 수 있어요.'
        };
      }
    },
    {
      id: 'u2_lv3_age_times',
      lessonIds: ['2-2-u2-l9', '2-2-u2-l10'],
      level: 3,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const childAge = rng.int(6, 9);
        const mult = rng.int(4, 6);
        const parentAge = childAge * mult;
        const delta = rng.int(2, 5);
        const future = rng.chance(0.5);
        const ans = future ? parentAge + delta : parentAge - delta;
        return {
          fp: 'u2_age_' + childAge + '_' + mult + '_' + delta + '_' + future,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l9',
          sourceTag: '응용 문장제',
          prompt: name + ko.j(name, '은/는') + ' 올해 <b>' + childAge + '살</b>이고, 어머니의 나이는 ' + name + ' 나이의 <b>' + mult + '배</b>입니다. <b>' + delta + '년 ' + (future ? '후' : '전') + '</b> 어머니의 나이는 몇 살일까요?',
          visual: {
            type: 'info-table',
            headers: ['구분', '나이 조건'],
            rows: [
              [name + ' (올해)', childAge + '살'],
              ['어머니 (올해)', name + ' 나이의 ' + mult + '배'],
              [delta + '년 ' + (future ? '후' : '전') + ' 어머니', '?살']
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '살',
          answerUnit: '살',
          needsFormulaLine: true,
          hints: [
            '먼저 올해 어머니의 나이를 곱셈으로 구해 보세요.',
            '올해 어머니 나이: ' + childAge + ' × ' + mult + ' = ' + parentAge + '살이에요.',
            delta + '년 ' + (future ? '후에는 더 많아지므로 ' + parentAge + ' + ' + delta : '전에는 더 적었으므로 ' + parentAge + ' − ' + delta) + ' = ' + ans + '살이에요!'
          ],
          explanation: '① 올해 어머니 나이: ' + childAge + ' × ' + mult + ' = ' + parentAge + '살 / ② ' + delta + '년 ' + (future ? '후' : '전') + ': ' + parentAge + (future ? ' + ' : ' − ') + delta + ' = ' + ans + '살',
          parentTip: '‘몇 년 전/후’ 조건을 빼먹고 올해 나이(' + parentAge + ')만 쓰는 경우가 많으니 마지막 문장에 밑줄을 긋게 해 주세요.'
        };
      }
    },
    {
      id: 'u2_lv3_mystery_dan',
      lessonId: '2-2-u2-l8',
      level: 3,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng) {
        const pool = [
          { dan: 5, tens: 3, parity: '홀수', ans: 35 },
          { dan: 5, tens: 4, parity: '홀수', ans: 45 },
          { dan: 5, tens: 2, parity: '홀수', ans: 25 },
          { dan: 5, tens: 3, parity: '짝수', ans: 30 },
          { dan: 5, tens: 4, parity: '짝수', ans: 40 },
          { dan: 3, tens: 2, parity: '홀수', ans: 27, extra: '일의 자리 숫자가 5보다 큽니다.' },
          { dan: 7, tens: 2, parity: '홀수', ans: 21 },
          { dan: 7, tens: 4, parity: '홀수', ans: 49 },
          { dan: 7, tens: 4, parity: '짝수', ans: 42 },
          { dan: 7, tens: 5, parity: '짝수', ans: 56 },
          { dan: 9, tens: 2, parity: '홀수', ans: 27 },
          { dan: 9, tens: 4, parity: '홀수', ans: 45 },
          { dan: 9, tens: 6, parity: '홀수', ans: 63 },
          { dan: 9, tens: 5, parity: '짝수', ans: 54 },
          { dan: 9, tens: 7, parity: '짝수', ans: 72 },
          { dan: 6, tens: 4, parity: '짝수', ans: 48, extra: '일의 자리 숫자가 5보다 큽니다.' }
        ];
        const it = rng.pick(pool);
        const clues = [
          '<b>' + it.dan + '단</b> 곱셈구구에 있는 수입니다.',
          '십의 자리 숫자는 <b>' + (it.tens * 10) + '</b>을 나타냅니다.',
          '<b>' + it.parity + '</b>입니다.'
        ];
        if (it.extra) clues.push(it.extra);
        return {
          fp: 'u2_mys_' + it.dan + '_' + it.ans,
          sourceTag: '수학익힘 추론',
          prompt: '조건을 모두 만족하는 어떤 수를 구해 보세요.',
          visual: { type: 'clue-box', title: '곱셈표 비밀 수 찾기', clues: clues },
          inputType: 'keypad',
          answer: String(it.ans),
          answerDisplay: String(it.ans),
          needsFormulaLine: true,
          hints: [
            it.dan + '단 곱셈구구 중에서 ' + (it.tens * 10) + '대(' + (it.tens * 10) + '~' + (it.tens * 10 + 9) + ')인 수를 모두 찾아 써 보세요.',
            '찾은 수 중에서 ' + it.parity + '인 수를 골라 보세요.',
            '조건에 딱 맞는 수는 ' + it.ans + '이에요!'
          ],
          explanation: it.dan + '단에서 십의 자리가 ' + it.tens + '이고 ' + it.parity + '인 수는 ' + it.ans + '입니다.',
          parentTip: '익힘책 p.35 4번 유형! 해당 단을 적어 두고 조건에 안 맞는 수를 지워 나가는 소거법 연습에 좋아요.'
        };
      }
    },
    {
      id: 'u2_lv3_array_minus_extra',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l9', '2-2-u2-l10'],
      level: 3,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const a = isDanLesson(lid) ? rng.pick(getDansForLesson(lid)) : rng.int(5, 9);
        const b = rng.int(3, 8);
        const missing = a <= 2 ? 1 : rng.int(1, a - 1);
        const ans = a * b - missing;
        return {
          fp: 'u2_amiss_' + a + '_' + b + '_' + missing,
          lessonId: lid || '2-2-u2-l9',
          sourceTag: '수학익힘 응용',
          prompt: '달걀 한 판에 <b>' + a + '개씩</b> 담을 수 있습니다. <b>' + b + '판</b>을 꽉 채우려는데 마지막 판에 <b>' + missing + '개가 비어</b> 있습니다. 달걀은 모두 몇 개일까요?',
          visual: {
            type: 'info-table',
            headers: ['1판당', '전체 판 수', '빈 자리', '달걀 수'],
            rows: [[a + '개', b + '판', missing + '개', '?']]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          needsFormulaLine: true,
          hints: [
            '먼저 ' + b + '판이 모두 꽉 찼다고 생각하면 몇 개일까요?',
            a + ' × ' + b + ' = ' + (a * b) + '개예요! 거기서 빈 ' + missing + '개를 빼면 돼요.',
            (a * b) + ' − ' + missing + ' = ' + ans + '개예요!'
          ],
          explanation: b + '판이 꽉 찼을 때 ' + a + ' × ' + b + ' = ' + (a * b) + '개에서 빈 ' + missing + '개를 빼면 ' + ans + '개입니다.',
          parentTip: '‘꽉 채운 뒤 빈만큼 빼기’는 익힘책 p.37에 나오는 중요한 수학적 전략이에요.'
        };
      }
    },
    {
      id: 'u2_lv3_parenthesis_group',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l9', '2-2-u2-l10'],
      level: 3,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const name = rng.pick(NAMES);
        const isAdd = rng.chance(0.5);
        const per = isDanLesson(lid) ? rng.pick(getDansForLesson(lid)) : rng.int(4, 9);
        let x, y, grp, ans, prompt, visual;
        if (isAdd) {
          x = rng.int(2, 5);
          y = rng.int(2, 9 - x);
          grp = x + y;
          ans = per * grp;
          prompt = name + ko.j(name, '은/는') + ' 어제 스티커 <b>' + x + '묶음</b>, 오늘 <b>' + y + '묶음</b>을 받았습니다. 한 묶음에 스티커가 <b>' + per + '장씩</b> 들어 있다면 받은 스티커는 모두 몇 장일까요?';
          visual = {
            type: 'info-table',
            headers: ['어제', '오늘', '1묶음당', '전체'],
            rows: [[x + '묶음', y + '묶음', per + '장', '?']]
          };
        } else {
          x = rng.int(6, 9);
          y = rng.int(2, x - 3);
          grp = x - y;
          ans = per * grp;
          prompt = '사탕 <b>' + x + '봉지</b> 중에서 <b>' + y + '봉지</b>를 친구에게 주었습니다. 남은 봉지마다 사탕이 <b>' + per + '개씩</b> 들어 있다면 남은 사탕은 모두 몇 개일까요?';
          visual = {
            type: 'info-table',
            headers: ['처음', '준 봉지', '1봉지당', '남은 사탕'],
            rows: [[x + '봉지', y + '봉지', per + '개', '?']]
          };
        }
        const unit = isAdd ? '장' : '개';
        return {
          fp: 'u2_pgrp_' + isAdd + '_' + x + '_' + y + '_' + per,
          lessonId: lid || '2-2-u2-l9',
          sourceTag: '응용 2단계',
          prompt: prompt,
          visual: visual,
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + unit,
          answerUnit: unit,
          needsFormulaLine: true,
          hints: [
            '먼저 ' + (isAdd ? '전체 묶음 수' : '남은 봉지 수') + '부터 구해 보세요.',
            (isAdd ? x + ' + ' + y : x + ' − ' + y) + ' = ' + grp + '이에요.',
            '이제 한 묶음당 ' + per + unit + '씩이므로 ' + per + ' × ' + grp + ' = ' + ans + unit + '!'
          ],
          explanation: '① 묶음 수: ' + x + (isAdd ? ' + ' : ' − ') + y + ' = ' + grp + ' / ② 전체 수: ' + per + ' × ' + grp + ' = ' + ans + '(' + unit + ')',
          parentTip: '묶음 수를 먼저 합치거나 뺀 뒤 곱하는 문제예요(ASDiv·MultiArith 2단계 대표 유형).'
        };
      }
    },

    /* ======================== LV.4 심화 (7종 · 경시/사고력) ======================== */
    {
      id: 'u2_lv4_wrong_op',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l9', '2-2-u2-l10'],
      level: 4,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.8,
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const k = isDanLesson(lid) ? rng.pick(getDansForLesson(lid)) : rng.int(3, 9);
        const secret = rng.int(3, 9);
        const usePlus = k > 6 ? true : rng.chance(0.62);
        let wrongRes, prompt, hint2, expl;
        if (usePlus) {
          wrongRes = secret + k;
          prompt = '어떤 수에 <b>' + k + '</b>' + ko.j(k, '을/를') + ' 곱해야 할 것을 잘못하여 <b>더했더니 ' + wrongRes + '</b>' + ko.j(wrongRes, '이/가') + ' 되었습니다. 바르게 계산하면 얼마일까요?';
          hint2 = '□ + ' + k + ' = ' + wrongRes + '이므로 어떤 수 □는 ' + wrongRes + ' − ' + k + ' = ' + secret + '이에요!';
          expl = '① 어떤 수: ' + wrongRes + ' − ' + k + ' = ' + secret + ' / ② 바른 계산: ' + secret + ' × ' + k + ' = ' + (secret * k);
        } else {
          const s = rng.int(k + 2, 9);
          const ansS = s * k;
          wrongRes = s - k;
          return {
            fp: 'u2_wop_m_' + s + '_' + k,
            lessonId: lid || '2-2-u2-l9',
            sourceTag: '사고력 심화',
            prompt: '어떤 수에 <b>' + k + '</b>' + ko.j(k, '을/를') + ' 곱해야 할 것을 잘못하여 <b>뺐더니 ' + wrongRes + '</b>' + ko.j(wrongRes, '이/가') + ' 되었습니다. 바르게 계산하면 얼마일까요?',
            visual: {
              type: 'formula-card',
              html: '잘못: □ − ' + k + ' = <b>' + wrongRes + '</b> &nbsp;➜&nbsp; 바름: □ × ' + k + ' = ?'
            },
            inputType: 'keypad',
            answer: String(ansS),
            answerDisplay: String(ansS),
            needsFormulaLine: true,
            hints: [
              '먼저 잘못 계산한 식 ‘□ − ' + k + ' = ' + wrongRes + '’을 써 보세요.',
              '어떤 수 □는 ' + wrongRes + ' + ' + k + ' = ' + s + '이에요!',
              '이제 바르게 곱하면 ' + s + ' × ' + k + ' = ' + ansS + '이에요!'
            ],
            explanation: '① 어떤 수: ' + wrongRes + ' + ' + k + ' = ' + s + ' / ② 바른 계산: ' + s + ' × ' + k + ' = ' + ansS,
            parentTip: '‘잘못 계산한 식’은 초등 사고력 대표 유형! 1단계 어떤 수 구하기 → 2단계 바르게 계산하기로 끊어 푸세요.'
          };
        }
        const ans = secret * k;
        return {
          fp: 'u2_wop_p_' + secret + '_' + k,
          lessonId: lid || '2-2-u2-l9',
          sourceTag: '사고력 심화',
          prompt: prompt,
          visual: {
            type: 'formula-card',
            html: '잘못: □ + ' + k + ' = <b>' + wrongRes + '</b> &nbsp;➜&nbsp; 바름: □ × ' + k + ' = ?'
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          needsFormulaLine: true,
          hints: [
            '먼저 잘못 계산한 식 ‘□ + ' + k + ' = ' + wrongRes + '’을 써 보세요.',
            hint2,
            '이제 바르게 곱하면 ' + secret + ' × ' + k + ' = ' + ans + '이에요!'
          ],
          explanation: expl,
          parentTip: '아이가 어떤 수(' + secret + ')만 구하고 멈추기 쉬워요. 꼭 마지막 ‘바르게 계산하면’까지 확인해 주세요!'
        };
      }
    },
    {
      id: 'u2_lv4_sum_and_prod',
      lessonId: '2-2-u2-l8',
      level: 4,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.7,
      generate: function (rng) {
        const a = rng.int(2, 8);
        const b = rng.int(a + 1, 9);
        const sum = a + b;
        const prod = a * b;
        const askType = rng.pick(['big', 'diff']);
        const ans = askType === 'big' ? b : (b - a);
        const askText = askType === 'big' ? '두 수 중에서 <b>더 큰 수</b>는 얼마인가요?' : '두 수의 <b>차(큰 수 − 작은 수)</b>는 얼마인가요?';
        return {
          fp: 'u2_sp_' + a + '_' + b + '_' + askType,
          sourceTag: '사고력 심화',
          prompt: '두 한 자리 수 <b>○</b>와 <b>△</b>가 다음 조건을 모두 만족합니다. ' + askText,
          visual: {
            type: 'formula-card',
            html: '<b>○ + △ = ' + sum + '</b> &nbsp;&nbsp;,&nbsp;&nbsp; <b>○ × △ = ' + prod + '</b>'
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans) + ' (두 수: ' + a + ', ' + b + ')',
          needsFormulaLine: true,
          hints: [
            '곱해서 ' + prod + '이 되는 두 한 자리 수 짝꿍을 먼저 찾아보세요.',
            '찾은 짝꿍 중에서 더했을 때 ' + sum + '이 되는 짝꿍은 ' + a + '와 ' + b + '예요!',
            askType === 'big' ? '더 큰 수는 ' + b + '이에요!' : b + ' − ' + a + ' = ' + (b - a) + '이에요!'
          ],
          explanation: a + ' × ' + b + ' = ' + prod + '이고 ' + a + ' + ' + b + ' = ' + sum + '이므로 두 수는 ' + a + ', ' + b + '입니다. 따라서 정답은 ' + ans + '입니다.',
          parentTip: '합보다 ‘곱이 ' + prod + '인 짝꿍’부터 찾으면 후보가 1~2개뿐이라 훨씬 빨리 풀려요!'
        };
      }
    },
    {
      id: 'u2_lv4_interval_trees',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l9', '2-2-u2-l10'],
      level: 4,
      drillEligible: false,
      layoutWidth: 'full',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const trees = rng.int(5, 9);
        const gap = isDanLesson(lid) ? rng.pick(getDansForLesson(lid)) : rng.int(3, 9);
        const intervals = trees - 1;
        const ans = intervals * gap;
        return {
          fp: 'u2_tree_' + trees + '_' + gap,
          lessonId: lid || '2-2-u2-l9',
          sourceTag: '사고력 심화',
          prompt: '곧은 줄 위에 색 깃발 <b>' + trees + '개</b>를 똑같이 <b>' + gap + ' cm 간격</b>으로 꽂았습니다. 첫 번째 깃발부터 마지막 깃발까지의 거리는 모두 몇 cm인가요?',
          visual: { type: 'interval-line', count: trees, gapLabel: gap + ' cm' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + ' cm',
          answerUnit: 'cm',
          needsFormulaLine: true,
          hints: [
            '주의! 깃발이 ' + trees + '개일 때, 깃발 사이의 ‘간격’은 몇 군데일까요? 그림을 세어 보세요!',
            '간격은 깃발 수보다 1 적은 ' + trees + ' − 1 = ' + intervals + '군데예요!',
            gap + ' cm씩 ' + intervals + '군데 → ' + gap + ' × ' + intervals + ' = ' + ans + ' cm예요!'
          ],
          explanation: '깃발 ' + trees + '개 사이의 간격은 ' + trees + ' − 1 = ' + intervals + '군데이므로 전체 거리는 ' + gap + ' × ' + intervals + ' = ' + ans + ' cm입니다.',
          parentTip: '초등 경시 최고 단골 ‘식목산(간격 = 나무 수 − 1)’! 손가락 5개를 펴서 사이 간격이 4개임을 보여 주면 바로 깨쳐요.'
        };
      }
    },
    {
      id: 'u2_lv4_stairs_floor',
      lessonIds: ['2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l9', '2-2-u2-l10'],
      level: 4,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.7,
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const startFloor = rng.pick([1, 2]);
        const endFloor = startFloor + rng.int(4, 7);
        const stairsPerFloor = isDanLesson(lid) ? rng.pick(getDansForLesson(lid)) : rng.int(6, 9);
        const climbs = endFloor - startFloor;
        const ans = climbs * stairsPerFloor;
        const name = rng.pick(NAMES);
        return {
          fp: 'u2_stair_' + startFloor + '_' + endFloor + '_' + stairsPerFloor,
          lessonId: lid || '2-2-u2-l9',
          sourceTag: '사고력 심화',
          prompt: '한 층을 올라갈 때마다 계단이 <b>' + stairsPerFloor + '개</b>씩 있습니다. ' + name + ko.j(name, '이/가') + ' <b>' + startFloor + '층에서 ' + endFloor + '층</b>까지 올라가려면 계단을 모두 몇 개 올라가야 할까요?',
          visual: {
            type: 'info-table',
            headers: ['출발 층', '도착 층', '1개 층 계단'],
            rows: [[startFloor + '층', endFloor + '층', stairsPerFloor + '개']]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          needsFormulaLine: true,
          hints: [
            startFloor + '층에서 ' + endFloor + '층까지 몇 번 올라가야 할까요? (' + startFloor + '층 → ' + (startFloor + 1) + '층이 1번!)',
            '올라가는 층 수 = ' + endFloor + ' − ' + startFloor + ' = ' + climbs + '번이에요.',
            '한 층당 ' + stairsPerFloor + '개씩 ' + climbs + '번 → ' + stairsPerFloor + ' × ' + climbs + ' = ' + ans + '개예요!'
          ],
          explanation: startFloor + '층에서 ' + endFloor + '층까지는 ' + endFloor + ' − ' + startFloor + ' = ' + climbs + '개 층을 올라가므로 ' + stairsPerFloor + ' × ' + climbs + ' = ' + ans + '개입니다.',
          parentTip: '‘1층→5층’을 5번 올라간다고 착각하기 쉬워요. 직접 층을 그려 화살표 개수를 세어 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u2_lv4_cards_max_min_diff',
      lessonId: '2-2-u2-l8',
      level: 4,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.7,
      generate: function (rng) {
        const cards = rng.sample([2, 3, 4, 5, 6, 7, 8, 9], 4);
        const sorted = cards.slice().sort(function (a, b) { return a - b; });
        const maxProd = sorted[3] * sorted[2];
        const minProd = sorted[0] * sorted[1];
        const diff = maxProd - minProd;
        return {
          fp: 'u2_cmmd_' + sorted.join(''),
          sourceTag: '사고력 심화',
          prompt: '4장의 수 카드 중 <b>2장</b>을 골라 곱셈식 <b>□ × △</b>를 만들려고 합니다. 만들 수 있는 <b>가장 큰 곱</b>과 <b>가장 작은 곱</b>의 차는 얼마인가요?',
          visual: { type: 'digit-cards', cards: rng.shuffle(cards) },
          inputType: 'keypad',
          answer: String(diff),
          answerDisplay: String(diff),
          needsFormulaLine: true,
          hints: [
            '가장 큰 곱은 가장 큰 카드 2장을 골라 곱하면 돼요: ' + sorted[3] + ' × ' + sorted[2] + ' = ' + maxProd,
            '가장 작은 곱은 가장 작은 카드 2장을 골라 곱해요: ' + sorted[0] + ' × ' + sorted[1] + ' = ' + minProd,
            '두 곱의 차는 ' + maxProd + ' − ' + minProd + ' = ' + diff + '이에요!'
          ],
          explanation: '가장 큰 곱 ' + sorted[3] + '×' + sorted[2] + '=' + maxProd + ', 가장 작은 곱 ' + sorted[0] + '×' + sorted[1] + '=' + minProd + '이므로 차는 ' + maxProd + ' − ' + minProd + ' = ' + diff + '입니다.',
          parentTip: '최댓값과 최솟값을 각각 구한 뒤 뺄셈까지 이어지는 종합 사고력 문제예요.'
        };
      }
    },
    {
      id: 'u2_lv4_compare_two_friends',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l9', '2-2-u2-l10'],
      level: 4,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.8,
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const pair = rng.sample(NAMES, 2);
        const n1 = pair[0], n2 = pair[1];
        const dans = isDanLesson(lid) ? getDansForLesson(lid) : null;
        const a1 = dans ? rng.pick(dans) : rng.int(5, 9);
        const b1 = rng.int(4, 9);
        const a2 = dans ? rng.pick(dans) : rng.int(4, 8);
        const b2 = rng.int(3, 8);
        const ex2 = rng.int(2, 9);
        const tot1 = a1 * b1;
        const tot2 = a2 * b2 + ex2;
        if (tot1 === tot2) {
          const exAdj = ex2 + 3;
          const t2 = a2 * b2 + exAdj;
          return buildFriendQ(n1, n2, a1, b1, a2, b2, exAdj, tot1, t2);
        }
        return buildFriendQ(n1, n2, a1, b1, a2, b2, ex2, tot1, tot2);

        function buildFriendQ(f1, f2, x1, y1, x2, y2, e2, t1, t2) {
          const diff = Math.abs(t1 - t2);
          const winner = t1 > t2 ? f1 : f2;
          return {
            fp: 'u2_frd_' + x1 + 'x' + y1 + '_' + x2 + 'x' + y2 + '+' + e2,
            lessonId: lid || '2-2-u2-l9',
            sourceTag: '사고력 심화',
            prompt: f1 + ko.j(f1, '은/는') + ' 구슬을 <b>' + x1 + '개씩 ' + y1 + '봉지</b> 가지고 있고, ' + f2 + ko.j(f2, '은/는') + ' <b>' + x2 + '개씩 ' + y2 + '봉지와 낱개 ' + e2 + '개</b>를 가지고 있습니다. 더 많이 가진 친구는 다른 친구보다 <b>몇 개 더 많을까요</b>?',
            visual: {
              type: 'info-table',
              headers: ['이름', '가진 구슬'],
              rows: [
                [f1, x1 + '개씩 ' + y1 + '봉지'],
                [f2, x2 + '개씩 ' + y2 + '봉지와 낱개 ' + e2 + '개']
              ]
            },
            inputType: 'keypad',
            answer: String(diff),
            answerDisplay: diff + '개 (' + winner + ')',
            answerUnit: '개',
            needsFormulaLine: true,
            hints: [
              f1 + '와 ' + f2 + '가 가진 구슬을 각각 먼저 구해 보세요.',
              f1 + ': ' + x1 + ' × ' + y1 + ' = ' + t1 + '개 / ' + f2 + ': ' + x2 + ' × ' + y2 + ' + ' + e2 + ' = ' + t2 + '개예요.',
              '큰 수에서 작은 수를 빼면 ' + Math.max(t1, t2) + ' − ' + Math.min(t1, t2) + ' = ' + diff + '개 더 많아요!'
            ],
            explanation: f1 + ': ' + x1 + '×' + y1 + '=' + t1 + '개, ' + f2 + ': ' + x2 + '×' + y2 + '+' + e2 + '=' + t2 + '개이므로 ' + winner + ko.j(winner, '이/가') + ' ' + diff + '개 더 많습니다.',
            parentTip: '3단계(곱셈 → 곱셈+덧셈 → 두 값의 차)가 결합된 긴 문장제로 독해력과 연산력을 함께 키워 줘요.'
          };
        }
      }
    },
    {
      id: 'u2_lv4_common_dan_range',
      lessonId: '2-2-u2-l8',
      level: 4,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.7,
      generate: function (rng) {
        const cases = [
          { d1: 3, d2: 4, lo: 20, hi: 30, ans: 24, list: '12, 24' },
          { d1: 3, d2: 4, lo: 10, hi: 20, ans: 12, list: '12, 24' },
          { d1: 2, d2: 3, lo: 10, hi: 15, ans: 12, list: '6, 12, 18' },
          { d1: 2, d2: 3, lo: 15, hi: 20, ans: 18, list: '6, 12, 18' },
          { d1: 4, d2: 6, lo: 20, hi: 30, ans: 24, list: '12, 24, 36' },
          { d1: 4, d2: 6, lo: 30, hi: 40, ans: 36, list: '12, 24, 36' },
          { d1: 3, d2: 6, lo: 20, hi: 26, ans: 24, list: '6, 12, 18, 24' },
          { d1: 4, d2: 8, lo: 20, hi: 30, ans: 24, list: '8, 16, 24, 32' },
          { d1: 4, d2: 8, lo: 30, hi: 35, ans: 32, list: '8, 16, 24, 32' },
          { d1: 3, d2: 9, lo: 15, hi: 20, ans: 18, list: '9, 18, 27' },
          { d1: 3, d2: 9, lo: 20, hi: 30, ans: 27, list: '9, 18, 27' },
          { d1: 6, d2: 9, lo: 15, hi: 25, ans: 18, list: '18, 36, 54' },
          { d1: 6, d2: 9, lo: 30, hi: 40, ans: 36, list: '18, 36, 54' },
          { d1: 6, d2: 9, lo: 50, hi: 60, ans: 54, list: '18, 36, 54' },
          { d1: 6, d2: 8, lo: 20, hi: 30, ans: 24, list: '24, 48' },
          { d1: 6, d2: 8, lo: 40, hi: 50, ans: 48, list: '24, 48' }
        ];
        const c = rng.pick(cases);
        return {
          fp: 'u2_cdan_' + c.d1 + '_' + c.d2 + '_' + c.ans,
          sourceTag: '사고력 심화',
          prompt: '다음 세 조건을 모두 만족하는 수는 얼마인가요?',
          visual: {
            type: 'clue-box',
            title: '두 단에 모두 있는 수 찾기',
            clues: [
              '<b>' + c.d1 + '단</b> 곱셈구구에도 있고, <b>' + c.d2 + '단</b> 곱셈구구에도 있는 수입니다.',
              '<b>' + c.lo + '</b>보다 큽니다.',
              '<b>' + c.hi + '</b>보다 작습니다.'
            ]
          },
          inputType: 'keypad',
          answer: String(c.ans),
          answerDisplay: String(c.ans),
          needsFormulaLine: true,
          hints: [
            '먼저 ' + c.lo + '보다 크고 ' + c.hi + '보다 작은 수 중에서 ' + c.d2 + '단 수를 찾아보세요.',
            c.d1 + '단과 ' + c.d2 + '단에 모두 들어 있는 수는 ' + c.list + '이에요.',
            c.lo + '과 ' + c.hi + ' 사이에 있는 수는 ' + c.ans + '이에요!'
          ],
          explanation: c.d1 + '단과 ' + c.d2 + '단에 모두 있는 수(' + c.list + ') 중 ' + c.lo + '보다 크고 ' + c.hi + '보다 작은 수는 ' + c.ans + '입니다.',
          parentTip: '공배수 용어 없이도 두 단의 곱셈표를 나란히 적어 공통 수를 찾는 훌륭한 사고력 훈련이에요.'
        };
      }
    },

    /* ======================== 7차시(1단·0의 곱) 4단계 완비 템플릿 ======================== */
    {
      id: 'u2_lv1_l7_word_basic',
      lessonId: '2-2-u2-l7',
      level: 1,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng) {
        const isZero = rng.chance(0.5);
        const trays = rng.int(3, 9);
        const ans = isZero ? 0 : trays;
        const item = rng.pick([
          { name: '사과', kind: 'apple' },
          { name: '별 스티커', kind: 'star' },
          { name: '사탕', kind: 'candy' },
          { name: '공', kind: 'ball' }
        ]);
        return {
          fp: 'u2_l7_wb_' + isZero + '_' + trays + '_' + item.kind,
          sourceTag: '교과서 기본',
          prompt: isZero
            ? '접시 <b>' + trays + '개</b>에 ' + item.name + ko.j(item.name, '이/가') + ' <b>0개씩</b>(하나도 없이) 놓여 있습니다. ' + item.name + ko.j(item.name, '은/는') + ' 모두 몇 개일까요?'
            : '접시 <b>' + trays + '개</b>에 ' + item.name + ko.j(item.name, '이/가') + ' <b>1개씩</b> 놓여 있습니다. ' + item.name + ko.j(item.name, '은/는') + ' 모두 몇 개일까요?',
          visual: { type: 'mul-array', groups: trays, perGroup: isZero ? 0 : 1, kind: item.kind },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            '곱셈식으로 나타내면 ' + (isZero ? '0 × ' + trays : '1 × ' + trays) + '이에요.',
            isZero ? '접시가 여러 개여도 안에 들어 있는 것이 0개이면 모두 0개예요!' : '1개씩 ' + trays + '개의 접시에 있으니 ' + trays + '개예요!',
            '정답은 ' + ans + '개예요!'
          ],
          explanation: (isZero ? '0 × ' + trays + ' = 0' : '1 × ' + trays + ' = ' + trays) + '이므로 ' + ans + '개입니다.',
          parentTip: '실제 접시 그림을 떠올리면 0의 곱과 1의 곱의 차이가 머릿속에 쏙 들어와요.'
        };
      }
    },
    {
      id: 'u2_lv2_l7_box_and_cmp',
      lessonId: '2-2-u2-l7',
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng) {
        const mode = rng.pick(['box0', 'box1', 'cmp']);
        if (mode === 'box0') {
          const n = rng.int(2, 9);
          return {
            fp: 'u2_l7_b0_' + n,
            sourceTag: '수학익힘 유형',
            prompt: '곱이 0이 되도록 □ 안에 알맞은 수를 써넣으세요.',
            visual: { type: 'formula-card', html: '<b>' + n + ' ×</b> <span class="inline-blank sm"></span> <b>= 0</b>' },
            inputType: 'keypad',
            answer: '0',
            answerDisplay: '0',
            hints: [
              n + '에 어떤 수를 곱해야 0이 될까요?',
              '어떤 수에 0을 곱하면 언제나 0이 돼요!',
              '□ 안에 알맞은 수는 0이에요.'
            ],
            explanation: n + ' × 0 = 0이므로 □ 안의 수는 0입니다.',
            parentTip: '곱이 0이 될 때는 곱하는 수 중 하나가 반드시 0이어야 해요.'
          };
        }
        if (mode === 'box1') {
          const n = rng.int(2, 9);
          return {
            fp: 'u2_l7_b1_' + n,
            sourceTag: '수학익힘 유형',
            prompt: '□ 안에 알맞은 수를 써넣으세요.',
            visual: { type: 'formula-card', html: '<span class="inline-blank sm"></span> <b>× ' + n + ' = ' + n + '</b>' },
            inputType: 'keypad',
            answer: '1',
            answerDisplay: '1',
            hints: [
              n + '에 어떤 수를 곱하면 크기가 변하지 않고 그대로 ' + n + '이 나올까요?',
              '어떤 수에 1을 곱하면 그대로 그 수가 나와요!',
              '□ 안에 알맞은 수는 1이에요.'
            ],
            explanation: '1 × ' + n + ' = ' + n + '이므로 □ 안의 수는 1입니다.',
            parentTip: '‘더했을 때 그대로 = 0’, ‘곱했을 때 그대로 = 1’을 헷갈리지 않게 구분해 주세요.'
          };
        }
        const a = rng.int(3, 9);
        const b = rng.int(2, 9);
        const leftIsZero = rng.chance(0.5);
        const leftExpr = leftIsZero ? ('0 × ' + a) : ('1 × ' + a);
        const rightExpr = leftIsZero ? ('1 × ' + b) : ('0 × ' + b);
        const lVal = leftIsZero ? 0 : a;
        const rVal = leftIsZero ? b : 0;
        const ans = lVal > rVal ? '>' : '<';
        return {
          fp: 'u2_l7_cmp_' + leftIsZero + '_' + a + '_' + b,
          sourceTag: '수학익힘 유형',
          prompt: '두 곱셈의 크기를 비교하여 ○ 안에 <b>&gt;</b>, <b>=</b>, <b>&lt;</b> 중 알맞은 것을 넣으세요.',
          visual: { type: 'compare-box', left: leftExpr, right: rightExpr },
          inputType: 'compare',
          choices: ['>', '=', '<'],
          answer: ans,
          answerDisplay: ans + ' (' + lVal + ' ' + ans + ' ' + rVal + ')',
          hints: [
            '0을 곱한 식과 1을 곱한 식의 값을 각각 먼저 구해 보세요.',
            '왼쪽 = ' + lVal + ', 오른쪽 = ' + rVal + '이에요!',
            lVal + ' ' + ans + ' ' + rVal + '이므로 정답은 ' + ans + '이에요.'
          ],
          explanation: leftExpr + ' = ' + lVal + ', ' + rightExpr + ' = ' + rVal + '이므로 ' + ans + '입니다.',
          parentTip: '‘0 × 9’가 큰 수처럼 보이지만 실제로는 0임을 확인하는 아주 좋은 비교 문제예요!'
        };
      }
    },
    {
      id: 'u2_lv3_l7_ring_toss',
      lessonId: '2-2-u2-l7',
      level: 3,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng) {
        const name = rng.pick(NAMES);
        const hit1 = rng.int(4, 9);
        const hit0 = rng.int(2, 7);
        const bonus = rng.int(2, 6);
        const ans = 1 * hit1 + 0 * hit0 + bonus;
        return {
          fp: 'u2_l7_ring_' + hit1 + '_' + hit0 + '_' + bonus,
          sourceTag: '응용 2단계',
          prompt: name + ko.j(name, '이/가') + ' 고리 던지기에서 <b>1점 구역에 ' + hit1 + '번</b>, <b>0점 구역에 ' + hit0 + '번</b> 성공했고, 참가 보너스로 <b>' + bonus + '점</b>을 더 받았습니다. ' + name + ko.j(name, '이/가') + ' 얻은 점수는 모두 몇 점인가요?',
          visual: {
            type: 'info-table',
            headers: ['1점 구역', '0점 구역', '보너스'],
            rows: [[hit1 + '번', hit0 + '번', bonus + '점']]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '점',
          answerUnit: '점',
          needsFormulaLine: true,
          hints: [
            '1점 구역 점수, 0점 구역 점수를 각각 곱셈으로 구해 보세요.',
            '1 × ' + hit1 + ' = ' + hit1 + '점, 0 × ' + hit0 + ' = 0점이에요!',
            '보너스 ' + bonus + '점을 더하면 ' + hit1 + ' + 0 + ' + bonus + ' = ' + ans + '점이에요!'
          ],
          explanation: '1×' + hit1 + '=' + hit1 + '점, 0×' + hit0 + '=0점, 보너스 ' + bonus + '점을 모두 더하면 ' + ans + '점입니다.',
          parentTip: '0점 구역에 여러 번 들어가도 0×횟수=0점임을 문장제 속에서 자연스럽게 익히게 해 주세요.'
        };
      }
    },
    {
      id: 'u2_lv4_l7_zero_one_trap',
      lessonId: '2-2-u2-l7',
      level: 4,
      drillEligible: false,
      layoutWidth: 'full',
      printWeight: 2.6,
      generate: function (rng) {
        const mode = rng.pick(['chain', 'friends']);
        if (mode === 'chain') {
          const a = rng.int(3, 9);
          const b = rng.int(2, 9);
          const c = rng.int(4, 9);
          const d = rng.int(2, 9);
          const ans = b + d;
          return {
            fp: 'u2_l7_trp_c_' + a + '_' + b + '_' + c + '_' + d,
            sourceTag: '사고력 심화',
            prompt: '다음 식을 0의 곱과 1의 곱 규칙에 주의하여 계산해 보세요.',
            visual: { type: 'formula-card', html: '<b>(' + a + '×0) + (1×' + b + ') + (0×' + c + ') + (' + d + '×1) =</b> <span class="inline-blank sm"></span>' },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            needsFormulaLine: true,
            hints: [
              '괄호 안의 네 곱셈을 각각 먼저 계산해 보세요!',
              a + '×0 = 0, 1×' + b + ' = ' + b + ', 0×' + c + ' = 0, ' + d + '×1 = ' + d + '이에요.',
              '모두 더하면 0 + ' + b + ' + 0 + ' + d + ' = ' + ans + '이에요!'
            ],
            explanation: '0 + ' + b + ' + 0 + ' + d + ' = ' + ans + '입니다.',
            parentTip: '0이 들어 있는 곱셈을 함정에 빠지지 않고 0으로 처리하는 집중력 심화 문제예요.'
          };
        }
        const pair = rng.sample(NAMES, 2);
        const a = rng.int(5, 9);
        const b = rng.int(6, 9);
        const c = rng.int(2, a - 1);
        const ans = a - c;
        return {
          fp: 'u2_l7_trp_f_' + a + '_' + b + '_' + c,
          sourceTag: '사고력 심화',
          prompt: pair[0] + ko.j(pair[0], '은/는') + ' <b>1 × ' + a + '</b>을 계산했고, ' + pair[1] + ko.j(pair[1], '은/는') + ' <b>0 × ' + b + '</b>을 계산한 뒤 <b>' + c + '</b>를 더했습니다. 두 친구가 구한 수의 차는 얼마인가요?',
          visual: {
            type: 'info-table',
            headers: ['이름', '계산한 식'],
            rows: [
              [pair[0], '1 × ' + a],
              [pair[1], '(0 × ' + b + ') + ' + c]
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          needsFormulaLine: true,
          hints: [
            pair[0] + '와 ' + pair[1] + '가 구한 값을 각각 먼저 계산해 보세요.',
            pair[0] + ': 1 × ' + a + ' = ' + a + ' / ' + pair[1] + ': 0 × ' + b + ' = 0이므로 0 + ' + c + ' = ' + c + '이에요!',
            '두 수의 차는 ' + a + ' − ' + c + ' = ' + ans + '이에요!'
          ],
          explanation: pair[0] + ' = ' + a + ', ' + pair[1] + ' = 0 + ' + c + ' = ' + c + '이므로 두 수의 차는 ' + a + ' − ' + c + ' = ' + ans + '입니다.',
          parentTip: '0 × ' + b + '을 ' + b + '로 착각하지 않도록 차근차근 식을 써서 풀게 해 주세요.'
        };
      }
    }
    ,
    /* ======================== 교과서 원형 · 5종 입력 보강 (9종) ======================== */
    {
      id: 'u2_lv1_write_mul_eq',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6', '2-2-u2-l10'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const per = rng.pick(getDansForLesson(isDanLesson(lid) ? lid : ''));
        const groups = rng.int(2, 6);
        const total = per * groups;
        const kind = rng.pick(['apple', 'candy', 'star', 'ball']);
        const ans = per + '×' + groups + '=' + total;
        return {
          fp: 'u2_wmeq_' + per + '_' + groups + '_' + kind,
          lessonId: lid || lessonForDan(per),
          sourceTag: '교과서 원형 · 곱셈식 쓰기',
          prompt: '한 접시에 <b>' + per + '개씩 ' + groups + '묶음</b> 있습니다. 전체 개수를 구하는 <b>곱셈식</b>을 직접 써 보세요.',
          visual: { type: 'mul-array', groups: groups, perGroup: per, kind: kind },
          inputType: 'equation',
          ops: ['×', '='],
          maxLen: 12,
          answer: ans,
          acceptAnswers: [ans],
          answerDisplay: per + ' × ' + groups + ' = ' + total,
          hints: [
            per + '개씩 ' + groups + '묶음이므로 ' + per + ' × ' + groups + ' 순서로 써요.',
            '전체 개수는 ' + ko.w(total, '이에요/예요') + '!'
          ],
          explanation: per + '개씩 ' + groups + '묶음이므로 곱셈식은 ' + per + ' × ' + groups + ' = ' + total + '입니다.',
          parentTip: '묶음 그림을 보고 (한 묶음 수) × (묶음 수) = (전체 수) 순서로 식을 직접 써 보는 연습입니다.'
        };
      }
    },
    {
      id: 'u2_lv2_multi_step_diff_slot',
      lessonIds: ['2-2-u2-l1', '2-2-u2-l2', '2-2-u2-l3', '2-2-u2-l4', '2-2-u2-l5', '2-2-u2-l6'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const lid = (ctx && ctx.lessonId) || '2-2-u2-l3';
        const d = rng.pick(getDansForLesson(isDanLesson(lid) ? lid : ''));
        const m = rng.pick([2, 3]);
        const k = rng.int(2, 9 - m);
        const diff = d * m;
        return {
          fp: 'u2_msd_' + d + '_' + k + '_' + m,
          lessonId: lid,
          sourceTag: '교과서 원형 · 몇 묶음 차이',
          prompt: '<b>' + d + ' × ' + (k + m) + '</b>' + ko.j(k + m, '은/는') + ' <b>' + d + ' × ' + k + '</b>보다 ' + d + '씩 <b>㉠</b>묶음 더 많으므로 <b>㉡</b>만큼 더 큽니다. ㉠과 ㉡을 차례로 써넣으세요.',
          visual: { type: 'formula-card', html: '<b>' + d + ' × ' + (k + m) + ' = ' + d + ' × ' + k + ' +</b> <span class="inline-blank sm"></span>' },
          inputType: 'multi-slot',
          slots: [
            { id: 'm', label: '㉠ 몇 묶음', maxLen: 1 },
            { id: 'diff', label: '㉡ 더 큰 수', maxLen: 2 }
          ],
          answer: [String(m), String(diff)],
          answerDisplay: '㉠ ' + m + '묶음, ㉡ ' + diff,
          hints: [
            (k + m) + '에서 ' + ko.w(k, '을/를') + ' 빼면 몇 묶음 더 많은지 알 수 있어요.',
            d + '씩 ' + m + '묶음은 ' + d + ' × ' + m + ' = ' + ko.w(diff, '이에요/예요') + '!'
          ],
          explanation: (k + m) + ' − ' + k + ' = ' + m + '이므로 ' + d + '씩 ' + m + '묶음(' + diff + ')만큼 더 큽니다.',
          parentTip: '곱셈구구를 무작정 외우지 않고 묶음의 증감으로 연결하는 원리 문항입니다.'
        };
      }
    },
    {
      id: 'u2_lv2_36_48_pair_slot',
      lessonIds: ['2-2-u2-l3', '2-2-u2-l4'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const lid = (ctx && ctx.lessonId) || '2-2-u2-l3';
        const base = lid === '2-2-u2-l4' ? 4 : 3;
        const dbl = base * 2;
        const k = rng.int(2, 4);
        const prod = dbl * k;
        const ticks = [0, 1, 2, 3, 4].map(function (i) {
          if (i === 0) return { label: '0' };
          if (i === 2) return { label: '', blank: true, placeholder: '㉠' };
          if (i === 4) return { label: '', blank: true, placeholder: '㉡', highlight: true };
          return { label: String(i * base) };
        });
        const jumps = [
          { fromIdx: 0, toIdx: 2, label: '+' + dbl },
          { fromIdx: 2, toIdx: 4, label: '+' + dbl }
        ];
        const useLine = k === 2;
        const nlTicks = useLine ? ticks : [
          { label: '0' },
          { label: '', blank: true, placeholder: '㉠' },
          { label: String(dbl * 2) },
          { label: '', blank: true, placeholder: '㉡', highlight: true }
        ];
        const nlJumps = useLine ? jumps : [
          { fromIdx: 0, toIdx: 1, label: base + '×2' },
          { fromIdx: 1, toIdx: 3, label: '+' + (dbl * (k - 1)) }
        ];
        return {
          fp: 'u2_pair_' + base + '_' + k,
          lessonId: lid,
          sourceTag: '교과서 원형 · ' + base + '단과 ' + dbl + '단',
          prompt: '<b>' + base + ' × ' + (2 * k) + ' = ' + dbl + ' × ' + k + '</b> 관계를 보고 수직선의 <b>㉠, ㉡</b>에 알맞은 수를 써넣으세요.',
          visual: { type: 'number-line', ticks: nlTicks, jumps: nlJumps },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 2 },
            { id: 'b', label: '㉡', maxLen: 2 }
          ],
          answer: [String(dbl), String(prod)],
          answerDisplay: '㉠ ' + dbl + ', ㉡ ' + prod,
          hints: [
            base + ' × 2 = ' + ko.w(dbl, '으로/로') + ' ㉠ = ' + ko.w(dbl, '이에요/예요') + '.',
            dbl + ' × ' + k + ' = ' + ko.w(prod, '으로/로') + ' ㉡ = ' + ko.w(prod, '이에요/예요') + '!'
          ],
          explanation: base + ' × 2 = ' + dbl + '이고, ' + dbl + ' × ' + k + ' = ' + base + ' × ' + (2 * k) + ' = ' + prod + '이므로 ㉠=' + dbl + ', ㉡=' + prod + '입니다.',
          parentTip: '6단은 3단의 2배, 8단은 4단의 2배라는 관계를 수직선으로 확인하는 문항입니다.'
        };
      }
    },
    {
      id: 'u2_lv2_valid_ways_chip',
      lessonIds: ['2-2-u2-l3', '2-2-u2-l5', '2-2-u2-l10'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const lid = (ctx && ctx.lessonId) || '2-2-u2-l5';
        const a = lid === '2-2-u2-l3' ? rng.pick([3, 6]) : 7;
        const b = rng.int(4, 7);
        const marks = ['㉠', '㉡', '㉢', '㉣'];
        const items = rng.shuffle([
          { text: a + ' × ' + (b - 1) + '에 ' + ko.w(a, '을/를') + ' 더해 구한다.', ok: true },
          { text: a + ' × ' + (b + 1) + '에서 ' + ko.w(a, '을/를') + ' 빼서 구한다.', ok: true },
          { text: a + ' × ' + (b - 1) + '에 1을 더해 구한다.', ok: false },
          { text: a + ' + ' + ko.w(b, '을/를') + ' 계산해서 구한다.', ok: false }
        ]);
        const hits = [];
        const clues = items.map(function (it, i) {
          if (it.ok) hits.push(marks[i]);
          return '<b>' + marks[i] + '</b> ' + it.text;
        });
        return {
          fp: 'u2_vwc_' + a + '_' + b + '_' + hits.join(''),
          lessonId: lid,
          sourceTag: '교과서 원형 · 바른 방법 모두 찾기',
          prompt: '<b>' + a + ' × ' + b + '</b>의 값을 구하는 <b>바른 방법</b>을 <b>모두</b> 찾아 기호를 눌러 나타내세요.',
          visual: { type: 'clue-box', title: '네 가지 방법', clues: clues },
          inputType: 'chip-pad',
          chips: marks.slice(),
          chipSeparator: ' ',
          answer: hits.join(' '),
          acceptAnswers: makePermAccepts(hits, ' '),
          answerDisplay: hits.join(', '),
          hints: [
            a + '단은 곱하는 수가 1 커질 때마다 ' + a + '씩 커져요!',
            '직접 계산해 값이 ' + (a * b) + '이 나오는 방법 2개를 찾아보세요.'
          ],
          explanation: a + ' × ' + b + ' = ' + (a * b) + '을 바르게 구하는 방법은 ' + hits.join(', ') + '입니다.',
          parentTip: '곱셈구구를 앞뒤 식(+a, −a)으로 유연하게 구하는 방법을 고르는 문제입니다.'
        };
      }
    },
    {
      id: 'u2_lv2_split_dan_sum',
      lessonIds: ['2-2-u2-l4', '2-2-u2-l6', '2-2-u2-l8'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const lid = (ctx && ctx.lessonId) || '2-2-u2-l4';
        const dan = lid === '2-2-u2-l4' ? rng.pick([4, 8]) : lid === '2-2-u2-l6' ? 9 : rng.pick([6, 7, 8, 9]);
        const p1 = rng.int(2, 4);
        const p2 = rng.int(2, 5);
        const totalK = p1 + p2;
        return {
          fp: 'u2_sds_' + dan + '_' + p1 + '_' + p2,
          lessonId: lid,
          sourceTag: '교과서 원형 · 두 식 합치기',
          prompt: '빈칸 <b>□</b> 안에 알맞은 수를 써넣으세요.',
          visual: { type: 'formula-card', html: '<b>' + dan + ' × ' + totalK + ' = (' + dan + ' × ' + p1 + ') + (' + dan + ' ×</b> <span class="inline-blank sm"></span><b>)</b>' },
          inputType: 'keypad',
          answer: String(p2),
          answerDisplay: String(p2),
          hints: [
            dan + '씩 ' + totalK + '묶음을 ' + p1 + '묶음과 □묶음으로 나누었어요.',
            p1 + ' + □ = ' + totalK + '이므로 □ = ' + ko.w(p2, '이에요/예요') + '!'
          ],
          explanation: totalK + ' = ' + p1 + ' + ' + p2 + '이므로 ' + dan + ' × ' + totalK + ' = (' + dan + ' × ' + p1 + ') + (' + dan + ' × ' + p2 + ')입니다.',
          parentTip: '8×6 = 8×3 + 8×3처럼 큰 곱셈을 쉬운 두 곱셈으로 가르는 분배 원리의 기초입니다.'
        };
      }
    },
    {
      id: 'u2_lv3_dan9_card_slot',
      lessonIds: ['2-2-u2-l6', '2-2-u2-l10'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const ks = [2, 3, 4, 6, 7, 8, 9];
        const k = rng.pick(ks);
        const prod = 9 * k;
        const tens = Math.floor(prod / 10);
        const ones = prod % 10;
        const cards = rng.shuffle([k, tens, ones]);
        return {
          fp: 'u2_d9card_' + k,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l6',
          sourceTag: '교과서 원형 · 9단 수 카드',
          prompt: '수 카드 3장을 한 번씩만 모두 사용하여 <b>9 × ㉠ = ㉡</b> 곱셈식을 완성하세요. (㉡은 두 자리 수)',
          visual: { type: 'digit-cards', cards: cards },
          inputType: 'multi-slot',
          slots: [
            { id: 'k', label: '㉠ 곱하는 수', maxLen: 1 },
            { id: 'p', label: '㉡ 곱(두 자리)', maxLen: 2 }
          ],
          answer: [String(k), String(prod)],
          answerDisplay: '9 × ' + k + ' = ' + prod,
          hints: [
            '9단 결과의 십의 자리와 일의 자리 숫자를 더하면 항상 9가 돼요!',
            '합이 9가 되는 카드 2장(' + tens + ', ' + ones + ')으로 ㉡을 만들고, 남은 카드가 ㉠이에요!'
          ],
          explanation: '9 × ' + k + ' = ' + prod + '이므로 ㉠ = ' + k + ', ㉡ = ' + prod + '입니다.',
          parentTip: '9단 자릿수 합=9 규칙을 활용해 수 카드 곱셈식을 완성하는 추론 문제입니다.'
        };
      }
    },
    {
      id: 'u2_lv2_same_prod_write_eq',
      lessonIds: ['2-2-u2-l8', '2-2-u2-l10'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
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
          fp: 'u2_spweq_' + sc.prod + '_' + sc.given,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l8',
          sourceTag: '교과서 원형 · 같은 곱 식 쓰기',
          prompt: '<b>' + sc.given + '</b>' + ko.j(sc.given.slice(-1), '과/와') + ' 곱이 같은 <b>다른 곱셈식</b>을 하나 써 보세요. (등호와 답까지 모두 쓰기)',
          visual: { type: 'formula-card', html: '<b>' + sc.given + '</b>' },
          inputType: 'equation',
          ops: ['×', '='],
          maxLen: 12,
          answer: accepts[0],
          acceptAnswers: accepts,
          answerDisplay: accepts.join(' 또는 '),
          hints: [
            sc.given + ' = ' + ko.w(sc.prod, '이에요/예요') + '.',
            '곱이 ' + sc.prod + '이 되는 다른 곱셈식을 떠올려 보세요!'
          ],
          explanation: sc.given + ' = ' + sc.prod + '과 곱이 같은 다른 식은 ' + accepts.join(', ') + '입니다.',
          parentTip: '곱이 같은 여러 곱셈식을 직접 식 형태로 써 보며 곱셈표를 익히는 활동입니다.'
        };
      }
    },
    {
      id: 'u2_lv2_mul_table_2slots',
      lessonIds: ['2-2-u2-l8', '2-2-u2-l10'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const rStart = rng.int(2, 6);
        const cStart = rng.int(3, 6);
        const rs = [rStart, rStart + 1, rStart + 2];
        const cs = [cStart, cStart + 1, cStart + 2];
        const vA = rs[0] * cs[2];
        const vB = rs[2] * cs[1];
        const rows = rs.map(function (r, ri) {
          return [String(r)].concat(cs.map(function (c, ci) {
            if (ri === 0 && ci === 2) return '㉠';
            if (ri === 2 && ci === 1) return '㉡';
            return String(r * c);
          }));
        });
        return {
          fp: 'u2_mt2s_' + rStart + '_' + cStart,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l8',
          sourceTag: '교과서 원형 · 곱셈표 빈칸',
          prompt: '곱셈표의 일부입니다. <b>㉠, ㉡</b>에 알맞은 수를 차례로 써넣으세요.',
          visual: { type: 'info-table', headers: ['×', String(cs[0]), String(cs[1]), String(cs[2])], rows: rows },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 2 },
            { id: 'b', label: '㉡', maxLen: 2 }
          ],
          answer: [String(vA), String(vB)],
          answerDisplay: '㉠ ' + vA + ', ㉡ ' + vB,
          hints: [
            '㉠은 ' + rs[0] + ' × ' + ko.w(cs[2], '이에요/예요') + '.',
            '㉡은 ' + rs[2] + ' × ' + ko.w(cs[1], '이에요/예요') + '!'
          ],
          explanation: '㉠ = ' + rs[0] + ' × ' + cs[2] + ' = ' + vA + ', ㉡ = ' + rs[2] + ' × ' + cs[1] + ' = ' + vB + '입니다.',
          parentTip: '가로·세로줄의 교차점을 찾아 곱셈표 빈칸 두 곳을 동시에 채우는 연습입니다.'
        };
      }
    },
    {
      id: 'u2_lv3_dan_range_parity',
      lessonIds: ['2-2-u2-l8', '2-2-u2-l10'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const cases = [
          { dan: 7, parity: '홀수', loExpr: '6 × 4', loVal: 24, hiExpr: '8 × 5', hiVal: 40, ans: 35 },
          { dan: 7, parity: '짝수', loExpr: '5 × 4', loVal: 20, hiExpr: '7 × 5', hiVal: 35, ans: 28 },
          { dan: 9, parity: '짝수', loExpr: '6 × 4', loVal: 24, hiExpr: '8 × 6', hiVal: 48, ans: 36 },
          { dan: 9, parity: '홀수', loExpr: '5 × 4', loVal: 20, hiExpr: '8 × 5', hiVal: 40, ans: 27 },
          { dan: 5, parity: '홀수', loExpr: '4 × 5', loVal: 20, hiExpr: '6 × 5', hiVal: 30, ans: 25 },
          { dan: 3, parity: '짝수', loExpr: '4 × 4', loVal: 16, hiExpr: '4 × 6', hiVal: 24, ans: 18 }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u2_drp_' + sc.dan + '_' + sc.parity + '_' + sc.ans,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l10',
          sourceTag: '교과서 원형 · 조건으로 수 찾기',
          prompt: '다음 세 조건을 모두 만족하는 수를 구해 보세요.',
          visual: {
            type: 'clue-box',
            title: '수 찾기 단서',
            clues: [
              sc.dan + '단 곱셈구구의 곱입니다.',
              '<b>' + sc.parity + '</b>입니다.',
              '<b>' + sc.loExpr + '</b>보다 크고 <b>' + sc.hiExpr + '</b>보다 작습니다.'
            ]
          },
          inputType: 'keypad',
          answer: String(sc.ans),
          answerDisplay: String(sc.ans),
          hints: [
            sc.loExpr + ' = ' + sc.loVal + ', ' + sc.hiExpr + ' = ' + ko.w(sc.hiVal, '이에요/예요') + '.',
            sc.dan + '단에서 ' + sc.loVal + '보다 크고 ' + sc.hiVal + '보다 작은 ' + sc.parity + '를 찾아보세요!'
          ],
          explanation: sc.loVal + '보다 크고 ' + sc.hiVal + '보다 작은 ' + sc.dan + '단의 ' + ko.w(sc.parity, '은/는') + ' ' + sc.ans + '입니다.',
          parentTip: '세 가지 조건을 차례로 좁혀 유일한 답을 찾아내는 사고력 문제입니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-2-u2', templates);
})(window);
