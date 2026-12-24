/* =========================================================
   grades/g2/bank-2-2-u1-lv34.js · 2학년 2학기 1단원 [네 자리 수] 정석 Lv.3~4 (20종)
   - 구조화 분리 모듈: Lv.3 응용 10종 + Lv.4 ★심화 10종 (7개 전 차시 균형 · Lv.4 패밀리 상한 준수)
   - 선행 금지: 만(10000) 이상, 네 자리 세로 덧셈·뺄셈, 곱셈·나눗셈 기호 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미'];

  function makeNum(th, h, t, o) {
    return th * 1000 + h * 100 + t * 10 + o;
  }

  function makePermAccepts(arr, sep) {
    const out = [];
    const sepStr = sep != null ? sep : ' ';
    function perm(prefix, rest) {
      if (!rest.length) { out.push(prefix.join(sepStr)); return; }
      for (let i = 0; i < rest.length; i++) {
        perm(prefix.concat([rest[i]]), rest.slice(0, i).concat(rest.slice(i + 1)));
      }
    }
    if (arr.length <= 4) perm([], arr);
    else { out.push(arr.join(sepStr)); out.push(arr.slice().reverse().join(sepStr)); }
    return out;
  }

  function pickTwoNames(rng) {
    const arr = rng.shuffle(NAMES.slice());
    return [arr[0], arr[1]];
  }

  const templates = [
    /* ======================== LV.3 응용 (10종) ======================== */
    {
      id: 'u22_1_lv3_coin_100_10_to_1000',
      lessonIds: ['2-2-u1-l1', '2-2-u1-l7'],
      level: 3,
      family: 'f_coin_1000',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const extra100 = rng.pick([1, 2]);
        const c10 = extra100 * 10;
        const c100 = rng.int(2, 8 - extra100);
        const totalH = c100 + extra100;
        const needH = 10 - totalH;
        const askWon = rng.bool();
        const ans = askWon ? (needH * 100) : needH;
        const unit = askWon ? '원' : '개';
        return {
          fp: 'u22_1_c1k_' + c100 + '_' + c10 + '_' + (askWon ? 'w' : 'c'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l1',
          sourceTag: '응용 · 동전 묶어 1000원',
          prompt: ko.w(name, '은/는') + ' <b>100원 동전 ' + c100 + '개</b>와 <b>10원 동전 ' + c10 + '개</b>를 가지고 있습니다. <b>1000원</b>짜리 필통을 사려면 ' + (askWon ? '얼마가 더 필요할까요?' : '100원 동전이 몇 개 더 필요할까요?'),
          visual: {
            type: 'info-table',
            headers: ['100원 동전', '10원 동전', '필통 가격'],
            rows: [[c100 + '개', c10 + '개', '1000원']]
          },
          inputType: 'keypad',
          answerUnit: unit,
          answer: String(ans),
          answerDisplay: ans + unit,
          hints: [
            '10원 동전 ' + c10 + '개는 100원 동전 ' + extra100 + '개와 같으므로 가진 돈은 ' + (totalH * 100) + '원이에요.',
            '1000원이 되려면 100원 동전 ' + needH + '개(' + (needH * 100) + '원)가 더 필요해요.'
          ],
          explanation: '10원 ' + c10 + '개 = ' + (extra100 * 100) + '원이므로 가진 돈은 ' + (totalH * 100) + '원이고, 1000원까지 ' + (needH * 100) + '원(100원 ' + needH + '개)이 더 필요합니다.',
          parentTip: '10원 10개 = 100원 1개로 먼저 환산한 뒤 1000원과 비교하는 2단계 응용 문항입니다.'
        };
      }
    },
    {
      id: 'u22_1_lv3_skip_steps_to_1000',
      lessonIds: ['2-2-u1-l1'],
      level: 3,
      family: 'f_skip_1000',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const step = rng.pick([10, 100]);
        const times = rng.int(3, 8);
        const start = 1000 - step * times;
        return {
          fp: 'u22_1_skst1k_' + start + '_' + step,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l1',
          sourceTag: '응용 · 1000까지 횟수',
          prompt: ko.w(name, '은/는') + ' <b>' + start + '</b>에서 출발하여 <b>' + step + '씩</b> 뛰어 세어 <b>1000</b>에 도착했습니다. 모두 몇 번 뛰어 세었을까요?',
          visual: {
            type: 'skip-train',
            items: [{ val: String(start) }, { val: String(start + step) }, { val: '···' }, { val: '1000', hi: true }]
          },
          inputType: 'keypad',
          answerUnit: '번',
          answer: String(times),
          answerDisplay: times + '번',
          hints: [start + '에서 ' + step + '씩 뛰어 세어 1000까지 몇 번인지 세어 보세요.', '모두 ' + times + '번 뛰어 세면 1000에 도착해요.'],
          explanation: start + '에서 ' + step + '씩 ' + times + '번 뛰어 세면 1000이 됩니다.',
          parentTip: '출발 수는 0번이고 첫 번째 뛰어 센 수부터 1번으로 세는지 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_1_lv3_money_thousands_sum',
      lessonIds: ['2-2-u1-l2', '2-2-u1-l7'],
      level: 3,
      family: 'f_money_th',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const pair = pickTwoNames(rng);
        const a = rng.int(2, 6);
        const b = rng.int(1, Math.min(4, 9 - a));
        const ans = (a + b) * 1000;
        return {
          fp: 'u22_1_mths_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l2',
          sourceTag: '응용 · 몇천 원 합계',
          prompt: ko.w(pair[0], '은/는') + ' <b>1000원 지폐 ' + a + '장</b>, ' + ko.w(pair[1], '은/는') + ' <b>100원 동전 ' + (b * 10) + '개</b>를 가지고 있습니다. 두 친구가 가진 돈은 모두 얼마인가요?',
          visual: {
            type: 'info-table',
            headers: ['이름', '가진 돈'],
            rows: [
              [pair[0], '1000원 지폐 ' + a + '장'],
              [pair[1], '100원 동전 ' + (b * 10) + '개']
            ]
          },
          inputType: 'keypad',
          answerUnit: '원',
          answer: String(ans),
          answerDisplay: ans + '원',
          hints: ['100원 동전 ' + (b * 10) + '개는 ' + (b * 1000) + '원이에요.', (a * 1000) + '원과 ' + (b * 1000) + '원을 합하면 ' + ans + '원이에요.'],
          explanation: pair[0] + ' ' + (a * 1000) + '원, ' + pair[1] + ' ' + (b * 1000) + '원이므로 모두 ' + ans + '원입니다.',
          parentTip: '동전 묶음을 몇천 원으로 바꾼 뒤 천의 자리끼리 더하는 2단계 문장제입니다.'
        };
      }
    },
    {
      id: 'u22_1_lv3_split_1000_100_ways',
      lessonIds: ['2-2-u1-l2', '2-2-u1-l7'],
      level: 3,
      family: 'f_ways_th',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const goalK = rng.pick([3, 4, 5, 6]);
        const goal = goalK * 1000;
        const ways = goalK - 1;
        const sampleList = [];
        for (let i = 1; i < goalK; i++) {
          sampleList.push('(1000이 ' + i + '개 + 100이 ' + ((goalK - i) * 10) + '개)');
        }
        return {
          fp: 'u22_1_wth_' + goalK,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l2',
          sourceTag: '익힘 확장 · 1000·100 조합 방법',
          prompt: '1000 모형과 100 모형을 <b>모두 1개 이상씩</b> 사용하여 <b>' + goal + '</b>을 나타내는 방법은 모두 몇 가지인가요?',
          visual: {
            type: 'clue-box',
            title: goal + ' 나타내기 조건',
            clues: [
              '<b>1000 모형</b>과 <b>100 모형</b>을 둘 다 1개 이상 사용해요.',
              '100 모형 10개 = 1000 모형 1개와 같아요.'
            ]
          },
          inputType: 'keypad',
          answerUnit: '가지',
          answer: String(ways),
          answerDisplay: ways + '가지',
          hints: [
            '1000 모형 개수를 1개, 2개... 순서대로 정하고 나머지를 100 모형으로 채워 보세요.',
            sampleList.join(', ') + '로 모두 ' + ways + '가지예요.'
          ],
          explanation: '가능한 조합은 ' + sampleList.join(', ') + '이므로 모두 ' + ways + '가지입니다.',
          parentTip: '익힘 9쪽 4번(1000과 100을 모두 사용하여 3000 나타내기)을 체계적 세기로 확장한 응용 문항입니다.'
        };
      }
    },
    {
      id: 'u22_1_lv3_money_combo_4d',
      lessonIds: ['2-2-u1-l3', '2-2-u1-l7'],
      level: 3,
      family: 'f_money_4d',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const b1000 = rng.int(2, 6);
        const c100 = rng.int(0, 7);
        const c10 = rng.int(1, 7);
        if (c100 === 0 && c10 === 0) return null;
        const total = b1000 * 1000 + c100 * 100 + c10 * 10;
        const name = rng.pick(NAMES);
        return {
          fp: 'u22_1_mon4_' + b1000 + '_' + c100 + '_' + c10,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l3',
          sourceTag: '응용 · 네 자리 금액',
          prompt: ko.w(name, '이/가') + ' 저금통에서 꺼낸 돈입니다. ' + ko.w(name, '이/가') + ' 가진 돈은 모두 얼마인가요?',
          visual: { type: 'coin-bill-set', b1000: b1000, c100: c100, c10: c10 },
          inputType: 'keypad',
          answerUnit: '원',
          answer: String(total),
          answerDisplay: total + '원',
          hints: [
            '1000원 ' + b1000 + '장, 100원 ' + c100 + '개, 10원 ' + c10 + '개, 1원 0개예요.',
            '없는 동전 자리에는 0을 꼭 써서 ' + total + '원이에요.'
          ],
          explanation: (b1000 * 1000) + '원 + ' + (c100 * 100) + '원 + ' + (c10 * 10) + '원 = ' + total + '원입니다.',
          parentTip: '1원(일의 자리)이나 100원이 0개일 때 빈 자리에 0을 빠뜨리지 않는지 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_1_lv3_same_digit_times',
      lessonIds: ['2-2-u1-l4', '2-2-u1-l7'],
      level: 3,
      family: 'f_same_digit_4d',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const d = rng.int(2, 9);
        const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (x) { return x !== d; });
        const o1 = rng.pick(pool);
        const o2 = rng.pick(pool.filter(function (x) { return x !== o1; }));
        const mode = rng.pick(['th_h', 'h_t', 'th_t']);
        let num, vBig, vSmall, times, pBig, pSmall;
        if (mode === 'th_h') {
          num = makeNum(d, d, o1, o2);
          vBig = d * 1000; vSmall = d * 100; times = 10; pBig = '천의 자리'; pSmall = '백의 자리';
        } else if (mode === 'h_t') {
          num = makeNum(o1, d, d, o2);
          vBig = d * 100; vSmall = d * 10; times = 10; pBig = '백의 자리'; pSmall = '십의 자리';
        } else {
          num = makeNum(d, o1, d, o2);
          vBig = d * 1000; vSmall = d * 10; times = 100; pBig = '천의 자리'; pSmall = '십의 자리';
        }
        return {
          fp: 'u22_1_sdig_' + num + '_' + mode,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l4',
          sourceTag: '응용 · 같은 숫자 몇 배',
          prompt: '네 자리 수 <b>' + num + '</b>에서 ' + pBig + ' 숫자 <b>' + d + '</b>' + ko.j(d, '이/가') + ' 나타내는 값은 ' + pSmall + ' 숫자 <b>' + d + '</b>' + ko.j(d, '이/가') + ' 나타내는 값의 <b>몇 배</b>인가요?',
          visual: { type: 'place-table', rows: [{ digits: String(num).split('') }] },
          inputType: 'choice',
          choices: rng.shuffle(['10배', '100배', '1000배', '2배']),
          answer: times + '배',
          answerDisplay: times + '배',
          hints: [pBig + ' ' + d + ' → ' + vBig + ', ' + pSmall + ' ' + d + ' → ' + vSmall + '이에요.', '자리가 한 칸 왼쪽이면 10배, 두 칸 왼쪽이면 100배예요.'],
          explanation: pBig + ' ' + d + '(' + vBig + ')는 ' + pSmall + ' ' + d + '(' + vSmall + ')의 ' + times + '배입니다.',
          parentTip: '왼쪽으로 한 칸 갈 때마다 10배씩 커지는 십진법 원리를 확인하는 응용 문제입니다.'
        };
      }
    },
    {
      id: 'u22_1_lv3_digit_change_delta_4d',
      lessonIds: ['2-2-u1-l4', '2-2-u1-l7'],
      level: 3,
      family: 'f_digit_delta_4d',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const place = rng.pick(['th', 'h', 't']);
        const isUp = rng.bool();
        const d1 = isUp ? rng.int(2, 5) : rng.int(5, 8);
        const diffD = rng.int(2, 4);
        const d2 = isUp ? (d1 + diffD) : (d1 - diffD);
        const p1 = rng.int(1, 8), p2 = rng.int(1, 8), p3 = rng.int(1, 8);
        const arr1 = place === 'th' ? [d1, p1, p2, p3] : (place === 'h' ? [p1, d1, p2, p3] : [p1, p2, d1, p3]);
        const arr2 = place === 'th' ? [d2, p1, p2, p3] : (place === 'h' ? [p1, d2, p2, p3] : [p1, p2, d2, p3]);
        const num1 = makeNum(arr1[0], arr1[1], arr1[2], arr1[3]);
        const num2 = makeNum(arr2[0], arr2[1], arr2[2], arr2[3]);
        const placeName = place === 'th' ? '천의 자리' : (place === 'h' ? '백의 자리' : '십의 자리');
        const mult = place === 'th' ? 1000 : (place === 'h' ? 100 : 10);
        const ans = diffD * mult;
        return {
          fp: 'u22_1_dcd4_' + place + '_' + num1 + '_' + num2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l4',
          sourceTag: '응용 · 자릿값 변화 추론',
          prompt: '네 자리 수 <b>' + num1 + '</b>에서 <b>' + placeName + ' 숫자 ' + d1 + '</b>' + ko.j(d1, '을/를') + ' <b>' + d2 + '</b>' + ko.j(d2, '으로/로') + ' 바꾸어 <b>' + num2 + '</b>' + ko.j(num2, '을/를') + ' 만들었습니다. 원래 수보다 얼마만큼 더 ' + (isUp ? '커질까요' : '작아질까요') + '?',
          visual: {
            type: 'place-table',
            rows: [{ digits: arr1.map(String) }, { digits: arr2.map(String) }]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            placeName + ' 숫자만 ' + d1 + '에서 ' + d2 + '로 ' + diffD + '만큼 변했어요.',
            placeName + '에서 ' + diffD + '만큼 변하면 실제 수는 ' + ans + '만큼 ' + (isUp ? '커져요.' : '작아져요.')
          ],
          explanation: placeName + ' 숫자가 ' + diffD + '만큼 변했으므로 실제 크기는 ' + ans + '만큼 더 ' + (isUp ? '커집니다.' : '작아집니다.'),
          parentTip: '네 자리 뺄셈을 배우기 전에도 자릿값 개념만으로 크기 변화를 바로 알아내는 원리 문제입니다.'
        };
      }
    },
    {
      id: 'u22_1_lv3_backward_skip_4d',
      lessonIds: ['2-2-u1-l5', '2-2-u1-l7'],
      level: 3,
      family: 'f_skip_backward_4d',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const useNL = rng.bool();
        if (useNL) {
          const step = rng.pick([100, 10, 1000]);
          const start = step === 1000
            ? (rng.int(1, 4) * 1000 + rng.int(1, 8) * 100)
            : (step === 100 ? (rng.int(2, 7) * 1000 + rng.int(6, 9) * 100) : (rng.int(2, 7) * 1000 + rng.int(1, 8) * 100 + rng.int(6, 9) * 10));
          const vals = [0, 1, 2, 3, 4, 5].map(function (i) { return start + step * i; });
          const targetIdx = rng.pick([3, 4]);
          const ans = vals[targetIdx];
          return {
            fp: 'u22_1_nlf_' + start + '_' + step + '_' + targetIdx,
            lessonId: (ctx && ctx.lessonId) || '2-2-u1-l5',
            sourceTag: '응용 · 수직선 읽기',
            prompt: '수직선에서 눈금 한 칸의 크기를 먼저 찾고, <b>㉠</b>에 알맞은 수를 써넣으세요.',
            visual: {
              type: 'number-line',
              ticks: vals.map(function (v, idx) {
                if (idx === targetIdx) return { blank: true, placeholder: '㉠', arrowLabel: '㉠', highlight: true };
                if (idx === 0 || idx === 1 || idx === 5) return { label: String(v) };
                return { label: '' };
              }),
              jumps: [{ fromIdx: 0, toIdx: 1, label: '한 칸?' }]
            },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: ['처음 두 눈금 ' + ko.w(vals[0], '과/와') + ' ' + ko.w(vals[1], '을/를') + ' 보면 한 칸이 ' + step + '이에요.', vals[0] + '에서 ' + step + '씩 ' + targetIdx + '칸 가면 ' + ans + '이에요.'],
            explanation: '눈금 한 칸이 ' + step + '이므로 ㉠은 ' + ans + '입니다.',
            parentTip: '눈금 한 칸의 크기부터 찾고 차례대로 수를 적으며 이동하게 해 주세요.'
          };
        }
        const name = rng.pick(NAMES);
        const step = rng.pick([100, 10]);
        const times = rng.int(3, 5);
        const start = step === 100
          ? (rng.int(3, 8) * 1000 + rng.int(0, 2) * 100 + rng.int(1, 9) * 10)
          : (rng.int(2, 8) * 1000 + rng.int(1, 8) * 100 + rng.int(0, 2) * 10);
        const ans = start - step * times;
        const seq = [];
        for (let i = 0; i <= times; i++) seq.push(start - step * i);
        return {
          fp: 'u22_1_bskip_' + start + '_' + step + '_' + times,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l5',
          sourceTag: '응용 · 거꾸로 뛰어 세기',
          prompt: ko.w(name, '은/는') + ' <b>' + start + '</b>에서 출발하여 <b>' + step + '씩 거꾸로 ' + times + '번</b> 뛰어 세었습니다. 도착한 수는 얼마인가요?',
          visual: {
            type: 'skip-train',
            items: [{ val: String(start), hi: true }, { val: String(start - step) }, { val: '···' }, { blank: true }]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['거꾸로 ' + step + '씩 작아져요: ' + seq.slice(0, 3).join(' → ') + ' → …', times + '번 거꾸로 뛰어 세면 ' + ans + '이에요.'],
          explanation: start + '에서 ' + step + '씩 거꾸로 ' + times + '번 세면 ' + seq.join(' → ') + '이므로 ' + ans + '입니다.',
          parentTip: '3000 → 2900처럼 천의 자리가 내려가는 거꾸로 세기를 천천히 연습해 주세요.'
        };
      }
    },
    {
      id: 'u22_1_lv3_grid2d_skip_4d',
      lessonIds: ['2-2-u1-l5', '2-2-u1-l7'],
      level: 3,
      family: 'f_skip_grid2d_4d',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const th = rng.int(1, 5);
        const h = rng.int(1, 5);
        const tail = rng.int(1, 9) * 10 + rng.int(1, 9);
        const r0c0 = th * 1000 + h * 100 + tail;
        const ans = (th + 2) * 1000 + (h + 2) * 100 + tail;
        return {
          fp: 'u22_1_g2d_' + r0c0,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l5',
          sourceTag: '익힘 원형 · 2차원 뛰어 세기',
          prompt: '오른쪽(→)으로 <b>100씩</b>, 아래쪽(↓)으로 <b>1000씩</b> 뛰어 센 표입니다. <b>★</b>에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'skip-grid-2d',
            hintRow: '100씩 커짐',
            hintCol: '1000씩 커짐',
            grid: [
              [String(r0c0), String(r0c0 + 100), String(r0c0 + 200)],
              [String(r0c0 + 1000), null, null],
              [String(r0c0 + 2000), String(r0c0 + 2100), '★']
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['★ 왼쪽 칸 ' + (r0c0 + 2100) + '에서 오른쪽으로 100 커지거나, 위 칸 ' + (r0c0 + 200) + '에서 1000씩 두 번 내려오면 돼요.', '정답은 ' + ans + '이에요.'],
          explanation: (r0c0 + 2100) + '에서 100만큼 커지면 ' + ans + '입니다.',
          parentTip: '익힘 15쪽 4번 원형입니다. 가로·세로 두 경로로 모두 검산해 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_1_lv3_ineq_all_digits_chip',
      lessonIds: ['2-2-u1-l6', '2-2-u1-l7'],
      level: 3,
      family: 'f_ineq_4d',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const useLow = rng.bool();
        const t = rng.int(1, 5);
        const o = rng.int(1, 8);
        let leftHTML, valid, h;
        if (useLow) {
          const thRight = rng.int(3, 5);
          h = rng.int(2, 7);
          valid = [];
          for (let d = 1; d < thRight; d++) valid.push(String(d));
          leftHTML = '<span class="inline-blank sm"></span><b>' + h + t + o + ' &lt; ' + thRight + (h - 1) + t + o + '</b>';
        } else {
          const thLeft = rng.int(5, 7);
          h = rng.int(2, 7);
          valid = [];
          for (let d = thLeft + 1; d <= 9; d++) valid.push(String(d));
          leftHTML = '<b>' + thLeft + (h + 1) + t + o + ' &lt;</b> <span class="inline-blank sm"></span><b>' + h + t + o + '</b>';
        }
        return {
          fp: 'u22_1_ineqchip_' + (useLow ? 'l_' : 'h_') + h + t + o + '_' + valid.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
          sourceTag: '교과서 원형 · 부등식 숫자 모두 찾기',
          prompt: '크기 비교가 맞도록 1부터 9까지의 숫자 중 □ 안에 들어갈 수 있는 숫자를 <b>모두</b> 차례대로 써 보세요.',
          visual: { type: 'formula-card', html: leftHTML },
          inputType: 'chip-pad',
          chips: ['1', '2', '3', '4', '5', '6', '7', '8', '9'],
          chipSeparator: ' ',
          answer: valid.join(' '),
          acceptAnswers: makePermAccepts(valid, ' '),
          answerDisplay: valid.join(', '),
          hints: ['천의 자리가 같을 때는 백의 자리를 비교해 경계 숫자가 들어갈 수 있는지 꼭 확인하세요.', '가능한 숫자는 ' + valid.join(', ') + '이에요.'],
          explanation: '부등식을 참으로 만드는 숫자는 ' + valid.join(', ') + '입니다.',
          parentTip: '교과서 29쪽 6번·익힘 17쪽 5번 원형입니다. 경계 숫자를 직접 넣어 확인하는 습관을 길러 주세요.'
        };
      }
    },

    /* ======================== LV.4 ★심화 (10종) ======================== */
    {
      id: 'u22_1_lv4_reverse_to_1000',
      lessonIds: ['2-2-u1-l1', '2-2-u1-l7'],
      level: 4,
      family: 'f_reverse_1000',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a = rng.int(1, 5);
        const b = rng.int(1, 8);
        const mid = 1000 - b * 10;
        const start = mid - a * 100;
        const name = rng.pick(NAMES);
        return {
          fp: 'u22_1_rev1k_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l1',
          sourceTag: '★심화 · 1000 거꾸로 찾기',
          prompt: ko.w(name, '이/가') + ' 어떤 수(<b>★</b>)에서 <b>100씩 ' + a + '번</b> 뛰어 센 다음, 다시 <b>10씩 ' + b + '번</b> 뛰어 세었더니 <b>1000</b>이 되었습니다. 처음 수 <b>★</b>은 얼마인가요?',
          visual: {
            type: 'formula-card',
            html: '<b>★</b> ➜ (100씩 ' + a + '번) ➜ □ ➜ (10씩 ' + b + '번) ➜ <b>1000</b>'
          },
          inputType: 'keypad',
          answer: String(start),
          answerDisplay: String(start),
          hints: [
            '1000에서 거꾸로 10씩 ' + b + '번 되돌아가면 ' + mid + '이에요.',
            mid + '에서 다시 거꾸로 100씩 ' + a + '번 되돌아가면 ' + start + '이에요.'
          ],
          explanation: '1000 → (−' + (b * 10) + ') ' + mid + ' → (−' + (a * 100) + ') ' + start + '이므로 처음 수 ★은 ' + start + '입니다.',
          parentTip: '거꾸로 풀기 전략을 익힌 뒤 ' + start + '에서 앞으로 세어 1000이 되는지 검산해 보세요.'
        };
      }
    },
    {
      id: 'u22_1_lv4_make1000_coin_ways',
      lessonIds: ['2-2-u1-l1', '2-2-u1-l7'],
      level: 4,
      family: 'f_ways_1000',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'c200_100',
            title: '200원 카드와 100원 카드로 1000원 만들기',
            clues: ['<b>200원 카드</b>와 <b>100원 카드</b>를 <b>모두 1장 이상</b> 사용해요.', '합이 딱 <b>1000원</b>이 되어야 해요.'],
            prompt: '200원 카드와 100원 카드를 <b>각각 1장 이상씩</b> 사용하여 <b>1000원</b>을 만드는 방법은 모두 몇 가지인가요?',
            ans: 4,
            list: '(200원 1+100원 8), (2+6), (3+4), (4+2)'
          },
          {
            fp: 'c300_100',
            title: '300원 쿠폰과 100원 동전으로 1000원 만들기',
            clues: ['<b>300원 쿠폰</b>과 <b>100원 동전</b>을 <b>모두 1개 이상</b> 사용해요.', '합이 딱 <b>1000원</b>이 되어야 해요.'],
            prompt: '300원 쿠폰과 100원 동전을 <b>각각 1개 이상씩</b> 사용하여 <b>1000원</b>을 만드는 방법은 모두 몇 가지인가요?',
            ans: 3,
            list: '(300원 1+100원 7), (2+4), (3+1)'
          },
          {
            fp: 'c500_100',
            title: '500원 동전과 100원 동전으로 1000원 만들기',
            clues: ['<b>500원 동전</b>과 <b>100원 동전</b>을 사용할 수 있어요. (한 종류만 써도 돼요)', '합이 딱 <b>1000원</b>이 되어야 해요.'],
            prompt: '500원 동전과 100원 동전을 사용하여 <b>1000원</b>을 만드는 방법은 모두 몇 가지인가요? (한 종류만 써도 됩니다.)',
            ans: 3,
            list: '(500원 2개), (500원 1개+100원 5개), (100원 10개)'
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u22_1_w1k_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l1',
          sourceTag: '★심화 · 1000 만들기 경우의 수',
          prompt: sc.prompt,
          visual: { type: 'clue-box', title: sc.title, clues: sc.clues },
          inputType: 'keypad',
          answerUnit: '가지',
          answer: String(sc.ans),
          answerDisplay: sc.ans + '가지',
          hints: ['큰 단위 개수를 1개, 2개, 3개... 순서대로 정하며 남은 금액을 100원으로 채워 보세요.', sc.list + '로 모두 ' + sc.ans + '가지예요.'],
          explanation: '큰 단위부터 차례대로 표로 정리하면 ' + sc.list + '로 모두 ' + sc.ans + '가지입니다.',
          parentTip: '큰 단위 개수를 기준으로 빠짐없이 세는 체계적 경우의 수 훈련입니다.'
        };
      }
    },
    {
      id: 'u22_1_lv4_exchange_compare_th',
      lessonIds: ['2-2-u1-l2', '2-2-u1-l7'],
      level: 4,
      family: 'f_money_th',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const pair = pickTwoNames(rng);
        const a = rng.int(2, 5);
        const b = rng.int(1, 3);
        const tot1K = a + b;
        const tot2K = rng.pick([2, 3, 4, 5, 6, 7, 8, 9].filter(function (x) { return x !== tot1K; }));
        const diff = Math.abs(tot1K - tot2K) * 1000;
        const winner = tot1K > tot2K ? pair[0] : pair[1];
        return {
          fp: 'u22_1_excmp_' + a + '_' + b + '_' + tot2K,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l2',
          sourceTag: '★심화 · 동전 환산 비교',
          prompt: ko.w(pair[0], '은/는') + ' <b>1000원 ' + a + '장과 100원 ' + (b * 10) + '개</b>, ' + ko.w(pair[1], '은/는') + ' <b>100원 ' + (tot2K * 10) + '개</b>를 가지고 있습니다. 더 많이 가진 친구는 다른 친구보다 <b>얼마 더 많이</b> 가지고 있나요?',
          visual: {
            type: 'info-table',
            headers: ['이름', '가진 돈'],
            rows: [
              [pair[0], '1000원 ' + a + '장, 100원 ' + (b * 10) + '개'],
              [pair[1], '100원 ' + (tot2K * 10) + '개']
            ]
          },
          inputType: 'keypad',
          answerUnit: '원',
          answer: String(diff),
          answerDisplay: diff + '원 (' + winner + ')',
          hints: [
            pair[0] + ': ' + (a * 1000) + ' + ' + (b * 1000) + ' = ' + (tot1K * 1000) + '원, ' + pair[1] + ': ' + (tot2K * 1000) + '원이에요.',
            '두 금액의 차이는 ' + diff + '원이에요.'
          ],
          explanation: ko.w(pair[0], '은/는') + ' ' + (tot1K * 1000) + '원, ' + ko.w(pair[1], '은/는') + ' ' + (tot2K * 1000) + '원이므로 ' + ko.w(winner, '이/가') + ' ' + diff + '원 더 많습니다.',
          parentTip: '모두 몇천 원 단위로 통일한 뒤 천의 자리 수의 차이를 구하도록 지도해 주세요.'
        };
      }
    },
    {
      id: 'u22_1_lv4_budget_3items_th',
      lessonIds: ['2-2-u1-l2', '2-2-u1-l7'],
      level: 4,
      family: 'f_budget_th',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            target: 8000,
            items: [
              { name: '필통', icon: 'pencil', price: '4000원' },
              { name: '색연필', icon: 'crayon', price: '3000원' },
              { name: '공책', icon: 'book', price: '2000원' },
              { name: '지우개', icon: 'eraser', price: '1000원' }
            ],
            ans: '필통 + 색연필 + 지우개',
            wrongs: ['필통 + 색연필 + 공책', '색연필 + 공책 + 지우개', '필통 + 공책 + 지우개'],
            sumTxt: '4000 + 3000 + 1000 = 8000'
          },
          {
            target: 9000,
            items: [
              { name: '축구공', icon: 'ball', price: '5000원' },
              { name: '색연필', icon: 'crayon', price: '3000원' },
              { name: '공책', icon: 'book', price: '2000원' },
              { name: '지우개', icon: 'eraser', price: '1000원' }
            ],
            ans: '축구공 + 색연필 + 지우개',
            wrongs: ['축구공 + 색연필 + 공책', '축구공 + 공책 + 지우개', '색연필 + 공책 + 지우개'],
            sumTxt: '5000 + 3000 + 1000 = 9000'
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u22_1_b3t_' + sc.target,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l2',
          sourceTag: '★심화 · 익힘 9쪽 몇천 원 3개 조합',
          prompt: '<b>' + sc.target + '원</b>으로 서로 다른 물건 <b>3개</b>를 남김없이 딱 맞게 살 수 있는 조합을 고르세요.',
          visual: { type: 'shop-menu', title: '학용품 가격표', items: sc.items },
          inputType: 'choice',
          choices: rng.shuffle([sc.ans].concat(sc.wrongs)),
          answer: sc.ans,
          answerDisplay: sc.ans + ' (' + sc.target + '원)',
          hints: ['천의 자리 숫자 3개를 더해 ' + (sc.target / 1000) + '이 되는 조합을 찾아요!', sc.sumTxt + '원이에요.'],
          explanation: sc.ans + '의 합이 ' + sc.sumTxt + '원으로 딱 맞습니다.',
          parentTip: '익힘 9쪽 3번을 3개 조합으로 확장한 2차시(몇천) 전용 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u22_1_lv4_coin_double_regroup',
      lessonIds: ['2-2-u1-l3', '2-2-u1-l7'],
      level: 4,
      family: 'f_regroup_4d',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const b1000 = rng.int(1, 5);
        const c100 = rng.int(11, 18);
        const c10 = rng.int(11, 18);
        const total = b1000 * 1000 + c100 * 100 + c10 * 10;
        const name = rng.pick(NAMES);
        return {
          fp: 'u22_1_creg_' + b1000 + '_' + c100 + '_' + c10,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l3',
          sourceTag: '★심화 · 이중 받아올림 금액',
          prompt: ko.w(name, '은/는') + ' <b>1000원 지폐 ' + b1000 + '장</b>, <b>100원 동전 ' + c100 + '개</b>, <b>10원 동전 ' + c10 + '개</b>를 가지고 있습니다. 모두 얼마인가요?',
          visual: {
            type: 'info-table',
            headers: ['1000원 지폐', '100원 동전', '10원 동전'],
            rows: [[b1000 + '장', c100 + '개', c10 + '개']]
          },
          inputType: 'keypad',
          answerUnit: '원',
          answer: String(total),
          answerDisplay: total + '원',
          hints: [
            '10원 ' + c10 + '개 = 100원 1개와 10원 ' + (c10 - 10) + '개! 이제 100원은 모두 ' + (c100 + 1) + '개가 돼요.',
            '100원 ' + (c100 + 1) + '개에서 10개를 1000원 1장으로 올리면 모두 ' + total + '원이에요.'
          ],
          explanation: '작은 단위부터 10개씩 윗단위로 받아올리면 1000원 ' + (b1000 + 1) + '장, 100원 ' + (c100 + 1 - 10) + '개, 10원 ' + (c10 - 10) + '개로 모두 ' + total + '원입니다.',
          parentTip: '10원→100원→1000원으로 두 번 연속 묶어 올리는 자릿값 심화 문제입니다.'
        };
      }
    },
    {
      id: 'u22_1_lv4_zero2_read_infer',
      lessonIds: ['2-2-u1-l3', '2-2-u1-l7'],
      level: 4,
      family: 'f_read_clue_4d',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const th = rng.int(2, 8);
        const o = rng.int(2, 9);
        const num = th * 1000 + o;
        const dko = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
        const word = dko[th] + '천' + dko[o];
        return {
          fp: 'u22_1_z2ri_' + num,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l3',
          sourceTag: '★심화 · 0 두 개 읽기 규칙 추론',
          prompt: '세 가지 단서를 모두 만족하는 <b>네 자리 수</b>를 숫자로 써 보세요.',
          visual: {
            type: 'clue-box',
            title: '읽기 단서로 네 자리 수 찾기',
            clues: [
              '1000 모형이 <b>' + th + '개</b>, 1 모형이 <b>' + o + '개</b> 있습니다.',
              '네 자리 수이지만 <b>0이 2개</b> 들어 있습니다.',
              '소리로 읽으면 세 글자 <b>‘' + word + '’</b>으로 읽힙니다.'
            ]
          },
          inputType: 'keypad',
          answer: String(num),
          answerDisplay: num + ' (' + word + ')',
          hints: [
            '1000이 ' + th + '개, 1이 ' + o + '개이고 0이 2개이므로 백의 자리와 십의 자리가 모두 0이에요!',
            '따라서 네 자리 수는 ' + num + '이에요.'
          ],
          explanation: '천의 자리 ' + th + ', 백·십의 자리 0, 일의 자리 ' + o + '이므로 ' + num + '(' + word + ')입니다.',
          parentTip: '‘백’과 ‘십’이 소리 나지 않을 때 0을 두 번 써야 네 자리 수가 됨을 추론하는 3차시 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u22_1_lv4_riddle_chain_4d',
      lessonIds: ['2-2-u1-l4', '2-2-u1-l7'],
      level: 4,
      family: 'f_riddle_4d',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const o = rng.int(1, 4);
        const diff1 = rng.int(2, 4);
        const t = o + diff1;
        const th = rng.int(4, 8);
        const diff2 = rng.int(1, th - 1);
        const h = th - diff2;
        const num = makeNum(th, h, t, o);
        return {
          fp: 'u22_1_rchain_' + num,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l4',
          sourceTag: '★심화 · 연쇄 조건 탐정 수',
          prompt: '네 가지 조건을 모두 만족하는 <b>네 자리 수</b>를 구해 보세요.',
          visual: {
            type: 'clue-box',
            title: '탐정 조건 카드',
            clues: [
              '천의 자리 숫자는 <b>' + th + '</b>입니다.',
              '백의 자리 숫자는 천의 자리 숫자보다 <b>' + diff2 + ' 작습니다</b>.',
              '일의 자리 숫자는 <b>' + o + '</b>입니다.',
              '십의 자리 숫자는 일의 자리 숫자보다 <b>' + diff1 + ' 큽니다</b>.'
            ]
          },
          inputType: 'keypad',
          answer: String(num),
          answerDisplay: String(num),
          hints: [
            '확실한 천의 자리(' + th + ')와 일의 자리(' + o + ')부터 적어요.',
            '백의 자리 = ' + th + ' − ' + diff2 + ' = ' + h + ', 십의 자리 = ' + o + ' + ' + diff1 + ' = ' + t + ' → ' + num + '!'
          ],
          explanation: '천=' + th + ', 백=' + h + ', 십=' + t + ', 일=' + o + '이므로 정답은 ' + num + '입니다.',
          parentTip: '천·백·십·일 네 칸을 먼저 그려 두고 확실한 자리부터 채워 넣게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_1_lv4_dual_jump_4d',
      lessonIds: ['2-2-u1-l5', '2-2-u1-l7'],
      level: 4,
      family: 'f_dual_jump_4d',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const start = rng.int(2, 6) * 1000 + rng.int(3, 7) * 100 + rng.int(2, 7) * 10;
        const aTimes = rng.int(2, 4);
        const bTimes = rng.int(2, 4);
        const backB = rng.bool();
        const afterA = start + aTimes * 100;
        const ans = backB ? (afterA - bTimes * 10) : (afterA + bTimes * 10);
        const name = rng.pick(NAMES);
        return {
          fp: 'u22_1_djump_' + start + '_' + aTimes + '_' + bTimes + '_' + (backB ? 'b' : 'f'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l5',
          sourceTag: '★심화 · 복합 뛰어 세기',
          prompt: ko.w(name, '은/는') + ' <b>' + start + '</b>에서 <b>100씩 ' + aTimes + '번</b> 뛰어 센 다음, 그 수에서 다시 <b>10씩 ' + (backB ? '거꾸로 ' : '') + bTimes + '번</b> 뛰어 세었습니다. 마지막 수는 얼마인가요?',
          visual: {
            type: 'formula-card',
            html: '<b>' + start + '</b> ➜ (100씩 ' + aTimes + '번) ➜ ★ ➜ (10씩 ' + (backB ? '거꾸로 ' : '') + bTimes + '번) ➜ <span class="inline-blank sm"></span>'
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 100씩 ' + aTimes + '번 뛰면 중간 수 ★ = ' + afterA + '이에요.',
            afterA + '에서 10씩 ' + (backB ? '거꾸로 ' : '') + bTimes + '번 뛰면 ' + ans + '이에요.'
          ],
          explanation: start + ' → (+' + (aTimes * 100) + ') ' + afterA + ' → (' + (backB ? '−' : '+') + (bTimes * 10) + ') ' + ans + '입니다.',
          parentTip: '중간 도착 수(' + afterA + ')를 꼭 옆에 적어 두고 다음 단계로 넘어가게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_1_lv4_card_zero_minmax',
      lessonIds: ['2-2-u1-l6', '2-2-u1-l7'],
      level: 4,
      family: 'f_card_4d',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const nz = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3).sort(function (a, b) { return a - b; });
        const cards = rng.shuffle([0, nz[0], nz[1], nz[2]]).map(String);
        const askMin = rng.chance(0.7);
        const ans = askMin
          ? makeNum(nz[0], 0, nz[1], nz[2])
          : makeNum(nz[2], nz[1], nz[0], 0);
        return {
          fp: 'u22_1_czmm_' + (askMin ? 'min_' : 'max_') + nz.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
          sourceTag: '★심화 · 익힘 원형 0 포함 카드',
          prompt: '수 카드 4장을 <b>한 번씩만</b> 모두 사용하여 만들 수 있는 <b>가장 ' + (askMin ? '작은' : '큰') + ' 네 자리 수</b>는 얼마인가요?',
          visual: { type: 'digit-cards', cards: cards },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            askMin ? '0은 천의 자리에 올 수 없어요! 0 다음으로 작은 ' + ko.w(nz[0], '을/를') + ' 천의 자리에 놓아요.' : '큰 숫자부터 천·백·십·일의 자리에 차례로 놓아요.',
            askMin ? ('백의 자리에 0, 이어서 ' + nz[1] + ', ' + ko.w(nz[2], '을/를') + ' 놓으면 ' + ans + '이에요.') : ('정답은 ' + ans + '이에요.')
          ],
          explanation: askMin
            ? ('0은 천의 자리에 올 수 없으므로 ' + nz[0] + ', 0, ' + nz[1] + ', ' + nz[2] + ' 순서로 놓아 ' + ans + '입니다.')
            : ('큰 숫자부터 차례로 놓아 ' + ans + '입니다.'),
          parentTip: '익힘 17쪽 4번 원형입니다. 0은 천의 자리에 못 오고 백의 자리에 와야 가장 작은 수가 됩니다.'
        };
      }
    },
    {
      id: 'u22_1_lv4_ineq_card_assign_4d',
      lessonIds: ['2-2-u1-l6', '2-2-u1-l7'],
      level: 4,
      family: 'f_ineq_assign_4d',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const th = rng.int(3, 8);
        const baseH = rng.int(3, 6);
        const cSmall = th * 1000 + baseH * 100;
        const cMid = th * 1000 + (baseH + 1) * 100;
        const cBig = th * 1000 + (baseH + 2) * 100;
        const L1 = cMid + 50;
        const L2 = cSmall + 50;
        const L3 = cSmall - 50;
        const rowsSpec = rng.shuffle([
          { left: String(L1), ans: String(cBig) },
          { left: String(L2), ans: String(cMid) },
          { left: String(L3), ans: String(cSmall) }
        ]);
        const marks = ['㉠', '㉡', '㉢'];
        const visualRows = rowsSpec.map(function (r, idx) {
          return { label: marks[idx], left: r.left, op: '<', mark: marks[idx] };
        });
        const cardsShown = rng.shuffle([String(cSmall), String(cMid), String(cBig)]);
        const ansArr = rowsSpec.map(function (r) { return r.ans; });
        return {
          fp: 'u22_1_ica4_' + th + '_' + baseH + '_' + rowsSpec.map(function (r) { return r.left; }).join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
          sourceTag: '★심화 · 부등식 수 카드 1:1 배치',
          prompt: '수 카드 3장을 <b>한 번씩만</b> 사용하여 세 부등식이 모두 맞도록 <b>㉠, ㉡, ㉢</b>에 알맞은 수를 써넣으세요.',
          visual: { type: 'ineq-card-slots', cards: cardsShown, rows: visualRows },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 4 },
            { id: 'b', label: '㉡', maxLen: 4 },
            { id: 'c', label: '㉢', maxLen: 4 }
          ],
          answer: ansArr,
          answerDisplay: '㉠ ' + ansArr[0] + ', ㉡ ' + ansArr[1] + ', ㉢ ' + ansArr[2],
          hints: [
            '가장 큰 기준 수(' + L1 + ')보다 큰 카드는 ' + cBig + ' 딱 하나뿐이에요. 이 자리부터 확정하세요.',
            '남은 카드 ' + cMid + ', ' + ko.w(cSmall, '을/를') + ' 차례로 넣으면 ㉠=' + ansArr[0] + ', ㉡=' + ansArr[1] + ', ㉢=' + ansArr[2] + '이에요.'
          ],
          explanation: L1 + '보다 큰 카드는 ' + cBig + '뿐이고, 남은 카드 중 ' + L2 + '보다 큰 카드는 ' + cMid + ', 마지막 ' + L3 + '보다 큰 카드는 ' + cSmall + '입니다.',
          parentTip: '조건이 가장 까다로운(후보가 하나뿐인) 부등식부터 확정하는 논리 추론 심화 문항입니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-2-u1', templates);
})(window);
