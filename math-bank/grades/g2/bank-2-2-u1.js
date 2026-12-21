/* =========================================================
   grades/g2/bank-2-2-u1.js · 2학년 2학기 1단원 [네 자리 수] 문제은행
   - 2022 개정 2-2 교과서(12~29쪽) & 수학익힘(5~18쪽) 100% 준수
   - 6개 전 차시 × 4단계(기본·유형·응용·심화) 완전 커버 · 45종 파라미터 템플릿
   - 선행 금지: 10000(만) 이상 금지, 네 자리 수 덧셈·뺄셈 세로셈 및 ×·÷ 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  function makeNum(th, h, t, o) {
    return th * 1000 + h * 100 + t * 10 + o;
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

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '지호'];

  const templates = [
    /* ======================== LV.1 기본 (6종) ======================== */
    {
      id: 'u1_lv1_make1000',
      lessonId: '2-2-u1-l1',
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.3,
      generate: function (rng) {
        const mode = rng.pick(['hundreds', 'tens', 'ones']);
        let a, diff, stepWord;
        if (mode === 'hundreds') {
          a = rng.int(1, 9) * 100;
          diff = 1000 - a;
          stepWord = '100씩';
        } else if (mode === 'tens') {
          a = rng.pick([950, 960, 970, 980, 990]);
          diff = 1000 - a;
          stepWord = '10씩';
        } else {
          a = rng.int(991, 999);
          diff = 1000 - a;
          stepWord = '1씩';
        }
        const askDiff = rng.chance(0.65);
        if (askDiff) {
          return {
            fp: 'u1_m1000_d_' + a,
            sourceTag: '교과서 기본',
            prompt: '<b>1000</b>은 <b>' + a + '</b>보다 얼마만큼 더 큰 수인가요?',
            visual: {
              type: 'formula-card',
              html: a + ' 보다 <span class="inline-blank"></span> 만큼 더 큰 수 = <b>1000</b>'
            },
            inputType: 'keypad',
            answer: String(diff),
            answerDisplay: String(diff),
            hints: [
              a + '에서 ' + stepWord + ' 세어 보면서 1000까지 얼마나 가야 하는지 세어 봐요.',
              mode === 'hundreds' ? '1000은 100이 10개예요. ' + a + '은 100이 ' + (a / 100) + '개예요.' : a + '에서 1000까지 남은 칸을 세어 보세요.',
              '1000이 되려면 ' + diff + '만큼 더 커야 해요!'
            ],
            explanation: a + '보다 ' + diff + '만큼 더 큰 수가 1000입니다.',
            parentTip: '900+100=1000, 990+10=1000, 999+1=1000의 1000 만들기 감각을 익히는 기초 문제예요.'
          };
        }
        return {
          fp: 'u1_m1000_a_' + a,
          sourceTag: '교과서 기본',
          prompt: '<b>' + a + '</b>보다 <b>' + diff + '</b>만큼 더 큰 수는 얼마인가요?',
          visual: {
            type: 'formula-card',
            html: '<b>' + a + '</b> 보다 <b>' + diff + '</b> 만큼 더 큰 수 = <span class="inline-blank"></span>'
          },
          inputType: 'keypad',
          answer: '1000',
          answerDisplay: '1000',
          hints: [
            a + '에서 ' + stepWord + ' 세어 보세요.',
            '100이 모두 10개가 되면 어떤 수가 될까요?',
            '100이 10개인 수는 1000(천)이에요!'
          ],
          explanation: a + '보다 ' + diff + '만큼 더 큰 수는 1000입니다.',
          parentTip: '1000을 ‘천’이라고 소리 내어 읽고 0이 3개 붙음을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u1_lv1_thousands',
      lessonId: '2-2-u1-l2',
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng) {
        const k = rng.int(2, 9);
        const val = k * 1000;
        const asRead = rng.chance(0.5);
        if (asRead) {
          const choices = rng.shuffle([
            ko.readNumber(val),
            ko.readNumber((k === 9 ? 8 : k + 1) * 1000),
            ko.readNumber(k * 100),
            ko.readNumber(k * 1000 + 100)
          ]);
          return {
            fp: 'u1_th_read_' + k,
            sourceTag: '교과서 기본',
            prompt: '1000이 <b>' + k + '</b>개인 수를 바르게 읽은 것은 어느 것인가요?',
            visual: { type: 'base10-4digit', th: k, h: 0, t: 0, o: 0, hideEmpty: true },
            inputType: 'choice',
            choices: choices,
            answer: ko.readNumber(val),
            answerDisplay: ko.readNumber(val) + ' (' + val + ')',
            hints: [
              '1000 모형이 몇 개 있는지 세어 보세요.',
              '1000이 ' + k + '개이면 숫자 ' + val + '로 써요.',
              val + '은 ‘' + ko.readNumber(val) + '’이라고 읽어요.'
            ],
            explanation: '1000이 ' + k + '개인 수는 ' + val + '이고, ‘' + ko.readNumber(val) + '’이라고 읽습니다.',
            parentTip: '몇천을 읽을 때 ‘일천’이 아니라 ‘천’, 2000부터 ‘이천, 삼천…’으로 읽는 규칙을 확인해 주세요.'
          };
        }
        return {
          fp: 'u1_th_write_' + k,
          sourceTag: '교과서 기본',
          prompt: '1000이 <b>' + k + '</b>개인 수를 숫자로 써 보세요.',
          visual: { type: 'base10-4digit', th: k, h: 0, t: 0, o: 0, hideEmpty: true },
          inputType: 'keypad',
          answer: String(val),
          answerDisplay: String(val),
          hints: [
            '천 모형이 모두 ' + k + '개 있어요.',
            '천의 자리에 ' + k + '을 쓰고 뒤에 0을 3개 붙여요.',
            '정답은 ' + val + '이에요!'
          ],
          explanation: '1000이 ' + k + '개인 수는 ' + val + '(' + ko.readNumber(val) + ')입니다.',
          parentTip: '몇천을 쓸 때 0의 개수가 3개인지 꼭 손가락으로 짚어 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u1_lv1_base10_read',
      lessonId: '2-2-u1-l3',
      level: 1,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng) {
        const th = rng.int(1, 5);
        const h = rng.int(1, 5);
        const t = rng.int(1, 5);
        const o = rng.int(1, 5);
        const num = makeNum(th, h, t, o);
        return {
          fp: 'u1_b10_' + num,
          sourceTag: '교과서 기본',
          prompt: '수 모형이 나타내는 네 자리 수는 얼마인가요?',
          visual: { type: 'base10-4digit', th: th, h: h, t: t, o: o },
          inputType: 'keypad',
          answer: String(num),
          answerDisplay: String(num) + ' (' + ko.readNumber(num) + ')',
          hints: [
            '1000 모형, 100 모형, 10 모형, 1 모형을 각각 몇 개인지 세어 보세요.',
            '1000이 ' + th + '개, 100이 ' + h + '개, 10이 ' + t + '개, 1이 ' + o + '개예요.',
            '차례대로 쓰면 ' + num + '이에요!'
          ],
          explanation: '1000이 ' + th + '개, 100이 ' + h + '개, 10이 ' + t + '개, 1이 ' + o + '개이므로 ' + num + '(' + ko.readNumber(num) + ')입니다.',
          parentTip: '큰 모형(1000)부터 작은 모형(1) 순서대로 개수를 적으며 자릿값을 연결해 주세요.'
        };
      }
    },
    {
      id: 'u1_lv1_korean_to_num',
      lessonId: '2-2-u1-l3',
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.3,
      generate: function (rng) {
        const th = rng.int(1, 9);
        const h = rng.int(1, 9);
        const t = rng.int(1, 9);
        const o = rng.int(1, 9);
        const num = makeNum(th, h, t, o);
        const word = ko.readNumber(num);
        return {
          fp: 'u1_k2n_' + num,
          sourceTag: '교과서 기본',
          prompt: '다음 수를 숫자로 써 보세요.<br><span class="prompt-hi">‘' + word + '’</span>',
          visual: {
            type: 'place-table',
            rows: [{ digits: ['?', '?', '?', '?'] }]
          },
          inputType: 'keypad',
          answer: String(num),
          answerDisplay: String(num),
          hints: [
            '천, 백, 십, 일의 자리 숫자를 하나씩 나눠 보세요.',
            '천의 자리 ' + th + ', 백의 자리 ' + h + ', 십의 자리 ' + t + ', 일의 자리 ' + o + '이에요.',
            '이어 쓰면 ' + num + '이에요!'
          ],
          explanation: ko.w('‘' + word + '’', '은/는') + ' 천의 자리 ' + th + ', 백의 자리 ' + h + ', 십의 자리 ' + t + ', 일의 자리 ' + o + '이므로 ' + num + '입니다.',
          parentTip: '‘천’, ‘백’, ‘십’ 글자 앞의 숫자에 동그라미를 치면서 적으면 실수가 줄어요.'
        };
      }
    },
    {
      id: 'u1_lv1_place_digit',
      lessonId: '2-2-u1-l4',
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.3,
      generate: function (rng) {
        const digits = rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 4);
        const num = makeNum(digits[0], digits[1], digits[2], digits[3]);
        const places = ['천의 자리', '백의 자리', '십의 자리', '일의 자리'];
        const pIdx = rng.int(0, 3);
        const ans = digits[pIdx];
        return {
          fp: 'u1_pdig_' + num + '_' + pIdx,
          sourceTag: '교과서 기본',
          prompt: '네 자리 수 <b>' + num + '</b>에서 <b>' + places[pIdx] + ' 숫자</b>는 얼마인가요?',
          visual: {
            type: 'place-table',
            rows: [{ digits: [String(digits[0]), String(digits[1]), String(digits[2]), String(digits[3])] }]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '왼쪽부터 천의 자리 → 백의 자리 → 십의 자리 → 일의 자리예요.',
            places[pIdx] + ' 칸에 들어 있는 숫자 한 개만 찾으면 돼요.',
            places[pIdx] + ' 숫자는 ' + ans + '이에요!'
          ],
          explanation: num + '에서 ' + places[pIdx] + ' 숫자는 ' + ans + '입니다.',
          parentTip: '‘자리의 숫자(예: 7)’와 ‘나타내는 값(예: 700)’을 구분하는 연습이 중요해요.'
        };
      }
    },
    {
      id: 'u1_lv1_skip_basic',
      lessonId: '2-2-u1-l5',
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng) {
        const step = rng.pick([1000, 100, 10]);
        let start;
        if (step === 1000) start = rng.int(1, 5) * 1000 + rng.int(1, 8) * 100 + rng.int(1, 9) * 10 + rng.int(1, 9);
        else if (step === 100) start = rng.int(1, 8) * 1000 + rng.int(1, 5) * 100 + rng.int(1, 9) * 10 + rng.int(1, 9);
        else start = rng.int(1, 8) * 1000 + rng.int(1, 8) * 100 + rng.int(1, 5) * 10 + rng.int(1, 9);
        const seq = [start, start + step, start + step * 2, start + step * 3];
        const blankIdx = rng.pick([2, 3]);
        const ans = seq[blankIdx];
        return {
          fp: 'u1_skip1_' + start + '_' + step + '_' + blankIdx,
          sourceTag: '교과서 기본',
          prompt: '<b>' + step + '</b>씩 뛰어 세었습니다. □ 안에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'skip-train',
            items: seq.map(function (v, idx) { return idx === blankIdx ? { blank: true } : { val: String(v) }; })
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            step + '씩 뛰어 세면 어느 자리 숫자가 1씩 커질까요?',
            step === 1000 ? '천의 자리 숫자가 1씩 커져요.' : step === 100 ? '백의 자리 숫자가 1씩 커져요.' : '십의 자리 숫자가 1씩 커져요.',
            seq[blankIdx - 1] + '보다 ' + step + ' 큰 수는 ' + ans + '이에요!'
          ],
          explanation: step + '씩 뛰어 세면 ' + seq.join(' → ') + '이므로 □ 안의 수는 ' + ans + '입니다.',
          parentTip: '변하는 자릿수에만 형광펜으로 밑줄을 그어 보면 뛰어 세기 규칙이 한눈에 들어와요.'
        };
      }
    },

    /* ======================== LV.2 유형 (7종) ======================== */
    {
      id: 'u1_lv2_carry_bundle',
      lessonId: '2-2-u1-l2',
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng) {
        const th = rng.int(1, 7);
        const extraTh = rng.pick([1, 2]);
        const h = extraTh * 10;
        const ans = (th + extraTh) * 1000;
        return {
          fp: 'u1_cbun_' + th + '_' + h,
          sourceTag: '수학익힘 유형',
          prompt: '1000 모형이 <b>' + th + '개</b>, 100 모형이 <b>' + h + '개</b> 있습니다. 모두 얼마일까요?',
          visual: {
            type: 'info-table',
            headers: ['1000 모형', '100 모형', '나타내는 수'],
            rows: [[th + '개', h + '개', '?']]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '100 모형이 10개 모이면 1000 모형 1개와 같아요.',
            '100 모형 ' + h + '개는 1000 모형 ' + extraTh + '개와 같아요.',
            '1000 모형이 모두 ' + th + ' + ' + extraTh + ' = ' + (th + extraTh) + '개이므로 ' + ans + '이에요!'
          ],
          explanation: '100 모형 ' + h + '개 = ' + (extraTh * 1000) + '이므로 ' + (th * 1000) + '과 합하면 ' + ans + '입니다.',
          parentTip: '‘백 모형 10개 = 천 모형 1개’ 묶음 교환 개념은 익힘책 p.8의 핵심 유형이에요.'
        };
      }
    },
    {
      id: 'u1_lv2_zero_number',
      lessonId: '2-2-u1-l3',
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng) {
        const pattern = rng.pick(['h0', 't0', 'ht0', 'o0']);
        const th = rng.int(1, 9);
        const h = (pattern === 'h0' || pattern === 'ht0') ? 0 : rng.int(1, 9);
        const t = (pattern === 't0' || pattern === 'ht0') ? 0 : rng.int(1, 9);
        const o = pattern === 'o0' ? 0 : rng.int(1, 9);
        const num = makeNum(th, h, t, o);
        const word = ko.readNumber(num);
        return {
          fp: 'u1_znum_' + num,
          sourceTag: '수학익힘 유형',
          prompt: '빈자리에 0을 빠뜨리지 않고 숫자로 써 보세요.<br><span class="prompt-hi">‘' + word + '’</span>',
          visual: {
            type: 'place-table',
            rows: [{ digits: ['?', '?', '?', '?'] }]
          },
          inputType: 'keypad',
          answer: String(num),
          answerDisplay: String(num),
          hints: [
            '‘' + word + '’에 백, 십, 일 중 안 들리는 자리가 있어요.',
            '천의 자리 ' + th + ', 백의 자리 ' + h + ', 십의 자리 ' + t + ', 일의 자리 ' + o + '로 빈자리에 0을 넣어요.',
            '숫자로 쓰면 ' + num + '이에요!'
          ],
          explanation: '없는 자리에 0을 넣어 쓰면 ' + ko.w('‘' + word + '’', '은/는') + ' ' + num + '입니다.',
          parentTip: '‘칠천육’을 76으로 쓰기 쉬워요. 항상 네 칸(천·백·십·일)을 먼저 떠올리게 해 주세요.'
        };
      }
    },
    {
      id: 'u1_lv2_place_value',
      lessonId: '2-2-u1-l4',
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng) {
        const digits = rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 4);
        const num = makeNum(digits[0], digits[1], digits[2], digits[3]);
        const pIdx = rng.int(0, 2);
        const mult = [1000, 100, 10, 1][pIdx];
        const targetDigit = digits[pIdx];
        const val = targetDigit * mult;
        const places = ['천의 자리', '백의 자리', '십의 자리', '일의 자리'];
        const highlighted = String(num).split('').map(function (ch, idx) {
          return idx === pIdx ? '<u class="u-hl">' + ch + '</u>' : ch;
        }).join('');
        return {
          fp: 'u1_pval_' + num + '_' + pIdx,
          sourceTag: '수학익힘 유형',
          prompt: '다음 수에서 밑줄 친 숫자 <b>' + targetDigit + '</b>' + ko.j(targetDigit, '이/가') + ' 나타내는 값은 얼마인가요?',
          visual: {
            type: 'formula-card',
            html: '<span class="prompt-big-num">' + highlighted + '</span>'
          },
          inputType: 'keypad',
          answer: String(val),
          answerDisplay: String(val),
          hints: [
            '밑줄 친 숫자 ' + targetDigit + ko.j(targetDigit, '은/는') + ' 어느 자리에 있나요?',
            places[pIdx] + '에 있으므로 ' + mult + '이 ' + targetDigit + '개라는 뜻이에요.',
            '따라서 나타내는 값은 ' + val + '이에요!'
          ],
          explanation: num + '에서 ' + targetDigit + ko.j(targetDigit, '은/는') + ' ' + places[pIdx] + ' 숫자이므로 ' + val + ko.j(val, '을/를') + ' 나타냅니다.',
          parentTip: '‘얼마를 나타내나요?’는 자리 숫자 자체가 아니라 자릿값(예: 700)을 묻는 표현이에요.'
        };
      }
    },
    {
      id: 'u1_lv2_expanded_blank',
      lessonId: '2-2-u1-l4',
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng) {
        const th = rng.int(1, 9);
        const h = rng.int(1, 9);
        const t = rng.int(1, 9);
        const o = rng.int(1, 9);
        const num = makeNum(th, h, t, o);
        const parts = [th * 1000, h * 100, t * 10, o];
        const hideIdx = rng.int(0, 2);
        const ans = parts[hideIdx];
        const expr = parts.map(function (p, i) {
          return i === hideIdx ? '<span class="inline-blank"></span>' : String(p);
        }).join(' + ');
        return {
          fp: 'u1_exp_' + num + '_' + hideIdx,
          sourceTag: '수학익힘 유형',
          prompt: '□ 안에 알맞은 수를 써넣으세요.',
          visual: { type: 'formula-card', html: '<b>' + num + '</b> = ' + expr },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            num + '을 천·백·십·일의 자리 값으로 나누어 써 보세요.',
            '빠진 자리는 ' + ['천의 자리', '백의 자리', '십의 자리'][hideIdx] + ' 값이에요.',
            '□ 안에 들어갈 수는 ' + ans + '이에요!'
          ],
          explanation: num + ' = ' + parts.join(' + ') + '이므로 □ 안의 수는 ' + ans + '입니다.',
          parentTip: '네 자리 수의 전개식은 익힘책 p.13에 나오는 핵심 표현입니다.'
        };
      }
    },
    {
      id: 'u1_lv2_skip_boundary',
      lessonId: '2-2-u1-l5',
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng) {
        const mode = rng.pick(['ten_over_thousand', 'hundred_over_thousand', 'ten_over_hundred']);
        let step, start;
        if (mode === 'ten_over_thousand') {
          step = 10;
          start = rng.int(2, 8) * 1000 - 20;
        } else if (mode === 'hundred_over_thousand') {
          step = 100;
          start = rng.int(2, 8) * 1000 - 200 + rng.int(1, 9) * 10;
        } else {
          step = 10;
          start = rng.int(1, 8) * 1000 + rng.int(2, 8) * 100 - 20;
        }
        const seq = [start, start + step, start + step * 2, start + step * 3];
        const blankIdx = rng.pick([2, 3]);
        const ans = seq[blankIdx];
        return {
          fp: 'u1_skipb_' + start + '_' + step + '_' + blankIdx,
          sourceTag: '수학익힘 유형',
          prompt: '<b>' + step + '</b>씩 뛰어 세었습니다. 자리 바뀜에 주의하여 □ 안에 알맞은 수를 쓰세요.',
          visual: {
            type: 'skip-train',
            items: seq.map(function (v, idx) { return idx === blankIdx ? { blank: true } : { val: String(v) }; })
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '규칙은 앞에서 뒤로 ' + step + '씩 커지는 거예요.',
            seq[1] + '에서 ' + step + ' 커지면 9가 넘어가면서 윗자리가 1 커져요!',
            seq[blankIdx - 1] + '에서 ' + step + ' 더 커지면 ' + ans + '이에요!'
          ],
          explanation: step + '씩 뛰어 세면 ' + seq.join(' → ') + '이므로 정답은 ' + ans + '입니다.',
          parentTip: '3990 다음을 39100으로 잘못 쓰는 경우가 많아요. 9가 10이 되면 윗자리로 올림됨을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u1_lv2_compare_sign',
      lessonId: '2-2-u1-l6',
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng) {
        const diffAt = rng.pick([0, 1, 2, 3]);
        const d1 = [rng.int(1, 8), rng.int(0, 8), rng.int(0, 8), rng.int(0, 8)];
        const d2 = d1.slice();
        const delta = rng.pick([-1, 1]);
        if (d2[diffAt] + delta < (diffAt === 0 ? 1 : 0) || d2[diffAt] + delta > 9) {
          d2[diffAt] = d2[diffAt] - delta;
        } else {
          d2[diffAt] = d2[diffAt] + delta;
        }
        for (let k = diffAt + 1; k < 4; k++) {
          if (d1[diffAt] > d2[diffAt]) {
            d1[k] = rng.int(0, 3);
            d2[k] = rng.int(6, 9);
          } else {
            d1[k] = rng.int(6, 9);
            d2[k] = rng.int(0, 3);
          }
        }
        const a = makeNum(d1[0], d1[1], d1[2], d1[3]);
        const b = makeNum(d2[0], d2[1], d2[2], d2[3]);
        const ans = a > b ? '>' : '<';
        const places = ['천의 자리', '백의 자리', '십의 자리', '일의 자리'];
        return {
          fp: 'u1_cmp_' + a + '_' + b,
          sourceTag: '수학익힘 유형',
          prompt: '두 수의 크기를 비교하여 ○ 안에 <b>&gt;</b>, <b>=</b>, <b>&lt;</b>를 알맞게 넣으세요.',
          visual: { type: 'compare-box', left: String(a), right: String(b) },
          inputType: 'compare',
          choices: ['>', '=', '<'],
          answer: ans,
          answerDisplay: a + ' ' + ans + ' ' + b,
          hints: [
            '네 자리 수의 크기는 항상 천의 자리부터 차례로 비교해요.',
            places[diffAt] + '에서 두 숫자가 처음 달라져요: ' + d1[diffAt] + '과 ' + d2[diffAt] + '!',
            (a > b ? a : b) + ' 쪽이 더 크므로 ' + a + ' ' + ans + ' ' + b + '예요.'
          ],
          explanation: places[diffAt] + ' 숫자를 비교하면 ' + d1[diffAt] + ' ' + ans + ' ' + d2[diffAt] + '이므로 ' + a + ' ' + ans + ' ' + b + '입니다.',
          parentTip: '아래 자리 숫자가 8, 9로 크더라도 높은 자리(천·백의 자리)가 먼저 결정한다는 점을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u1_lv2_pick_minmax3',
      lessonId: '2-2-u1-l6',
      level: 2,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng) {
        const baseTh = rng.int(2, 8);
        const nums = [
          baseTh * 1000 + rng.int(0, 2) * 100 + rng.int(1, 9) * 10 + rng.int(1, 9),
          baseTh * 1000 + rng.int(3, 5) * 100 + rng.int(1, 9) * 10 + rng.int(1, 9),
          (baseTh - 1) * 1000 + 900 + rng.int(5, 9) * 10 + rng.int(5, 9),
          baseTh * 1000 + rng.int(6, 9) * 100 + rng.int(0, 4) * 10 + rng.int(0, 4)
        ];
        const shuffled = rng.shuffle(nums);
        const askMax = rng.chance(0.5);
        const ans = askMax ? Math.max.apply(null, nums) : Math.min.apply(null, nums);
        return {
          fp: 'u1_mm4_' + (askMax ? 'max' : 'min') + '_' + nums.join('_'),
          sourceTag: '수학익힘 유형',
          prompt: '다음 네 수 중에서 <b>가장 ' + (askMax ? '큰' : '작은') + ' 수</b>를 찾아보세요.',
          visual: { type: 'digit-cards', cards: shuffled.map(String) },
          inputType: 'choice',
          choices: shuffled.map(String),
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 네 수의 천의 자리 숫자부터 비교해 보세요.',
            askMax ? '천의 자리가 가장 큰 수들끼리 백의 자리를 비교해 봐요.' : '천의 자리가 가장 작은 수를 먼저 찾아보세요!',
            '가장 ' + (askMax ? '큰' : '작은') + ' 수는 ' + ans + '이에요.'
          ],
          explanation: '천의 자리 → 백의 자리 순서로 비교하면 가장 ' + (askMax ? '큰' : '작은') + ' 수는 ' + ans + '입니다.',
          parentTip: '6999와 7100처럼 천의 자리가 1 차이 나고 뒤가 999인 수를 비교할 때 특히 좋은 연습이에요.'
        };
      }
    },

    /* ======================== LV.3 응용 (6종) ======================== */
    {
      id: 'u1_lv3_money_combo',
      lessonId: '2-2-u1-l3',
      level: 3,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng) {
        const b1000 = rng.int(2, 6);
        const c100 = rng.int(1, 8);
        const c10 = rng.int(1, 7);
        const total = b1000 * 1000 + c100 * 100 + c10 * 10;
        const name = rng.pick(NAMES);
        return {
          fp: 'u1_mon_' + b1000 + '_' + c100 + '_' + c10,
          sourceTag: '응용 문장제',
          prompt: name + ko.j(name, '이/가') + ' 저금통에서 꺼낸 돈입니다. ' + name + ko.j(name, '이/가') + ' 가진 돈은 모두 얼마인가요?',
          visual: { type: 'coin-bill-set', b1000: b1000, c100: c100, c10: c10 },
          inputType: 'keypad',
          answer: String(total),
          answerDisplay: total + '원',
          answerUnit: '원',
          needsFormulaLine: true,
          hints: [
            '1000원 지폐, 100원 동전, 10원 동전이 각각 몇 개 있는지 세어 보세요.',
            '1000원이 ' + b1000 + '장(' + (b1000 * 1000) + '원), 100원이 ' + c100 + '개(' + (c100 * 100) + '원), 10원이 ' + c10 + '개(' + (c10 * 10) + '원)예요.',
            '모두 합하면 ' + total + '원이에요! (일의 자리는 0!)'
          ],
          explanation: '1000원 ' + b1000 + '장 = ' + (b1000 * 1000) + '원, 100원 ' + c100 + '개 = ' + (c100 * 100) + '원, 10원 ' + c10 + '개 = ' + (c10 * 10) + '원이므로 모두 ' + total + '원입니다.',
          parentTip: '일의 자리(1원)가 없으므로 맨 끝자리에 0을 꼭 써야 함을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u1_lv3_backward_skip',
      lessonId: '2-2-u1-l5',
      level: 3,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng) {
        const name = rng.pick(NAMES);
        const step = rng.pick([100, 10]);
        const times = rng.int(3, 5);
        const start = step === 100
          ? rng.int(3, 8) * 1000 + rng.int(0, 2) * 100 + rng.int(1, 9) * 10
          : rng.int(2, 8) * 1000 + rng.int(1, 8) * 100 + rng.int(0, 2) * 10;
        const ans = start - step * times;
        const seq = [];
        for (let i = 0; i <= times; i++) seq.push(start - step * i);
        return {
          fp: 'u1_bskip_' + start + '_' + step + '_' + times,
          sourceTag: '응용 문장제',
          prompt: name + ko.j(name, '은/는') + ' <b>' + start + '</b>에서 출발하여 <b>' + step + '씩 거꾸로 ' + times + '번</b> 뛰어 세었습니다. 도착한 수는 얼마인가요?',
          visual: {
            type: 'skip-train',
            items: [{ val: String(start), hi: true }, { val: String(start - step) }, { val: '···' }, { blank: true }]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          needsFormulaLine: true,
          hints: [
            '‘거꾸로 뛰어 센다’는 것은 ' + step + '씩 작아진다는 뜻이에요.',
            '한 번씩 차례대로 써 보세요: ' + seq.slice(0, 3).join(' → ') + ' → …',
            times + '번 거꾸로 뛰어 세면 ' + ans + '에 도착해요!'
          ],
          explanation: start + '에서 ' + step + '씩 거꾸로 ' + times + '번 세면 ' + seq.join(' → ') + '이므로 ' + ans + '입니다.',
          parentTip: '거꾸로 셀 때 3000 → 2900처럼 0에서 9로 바뀌며 윗자리가 1 줄어드는 순간을 천천히 연습해 보세요.'
        };
      }
    },
    {
      id: 'u1_lv3_numberline_find',
      lessonId: '2-2-u1-l5',
      level: 3,
      drillEligible: false,
      layoutWidth: 'full',
      printWeight: 2.1,
      generate: function (rng) {
        const step = rng.pick([100, 10, 1000]);
        let start;
        if (step === 1000) start = rng.int(1, 4) * 1000 + rng.int(1, 8) * 100;
        else if (step === 100) start = rng.int(2, 7) * 1000 + rng.int(6, 9) * 100;
        else start = rng.int(2, 7) * 1000 + rng.int(1, 8) * 100 + rng.int(6, 9) * 10;
        const vals = [0, 1, 2, 3, 4, 5].map(function (i) { return start + step * i; });
        const targetIdx = rng.pick([3, 4]);
        const ans = vals[targetIdx];
        return {
          fp: 'u1_nlf_' + start + '_' + step + '_' + targetIdx,
          sourceTag: '응용 도판',
          prompt: '수직선에서 눈금 한 칸이 나타내는 크기를 찾아 <b>㉠</b>에 알맞은 수를 써넣으세요.',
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
          hints: [
            '처음 두 눈금 ' + vals[0] + '과 ' + vals[1] + '을 보고 한 칸이 얼마씩 커지는지 찾아요.',
            '한 칸은 ' + step + '씩 커지고 있어요!',
            vals[0] + '에서 ' + step + '씩 ' + targetIdx + '칸 가면 ' + ans + '이에요.'
          ],
          explanation: '눈금 한 칸이 ' + step + '이므로 ' + vals.join(' → ') + ' 순서가 되어 ㉠은 ' + ans + '입니다.',
          parentTip: '비어 있는 눈금 아래에 작은 글씨로 수를 하나씩 적어 내려가면 절대 틀리지 않아요.'
        };
      }
    },
    {
      id: 'u1_lv3_clue_riddle',
      lessonIds: ['2-2-u1-l4', '2-2-u1-l7'],
      level: 3,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const th = rng.int(2, 8);
        const h = rng.int(0, 9);
        const t = rng.int(0, 9);
        const o = rng.int(1, 9);
        const num = makeNum(th, h, t, o);
        const clues = [
          '천의 자리 숫자는 <b>' + th + '</b>입니다.',
          h === 0 ? '100 모형은 <b>없습니다</b>.' : '백의 자리 숫자가 나타내는 값은 <b>' + (h * 100) + '</b>입니다.',
          t === 0 ? '십의 자리 숫자는 <b>0</b>입니다.' : '10이 <b>' + t + '개</b> 있습니다.',
          '일의 자리 숫자는 <b>' + o + '</b>입니다.'
        ];
        return {
          fp: 'u1_rid3_' + num,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l4',
          sourceTag: '응용 추론',
          prompt: '다음 설명을 모두 만족하는 네 자리 수는 얼마인가요?',
          visual: { type: 'clue-box', title: '어떤 네 자리 수일까요?', clues: rng.shuffle(clues) },
          inputType: 'keypad',
          answer: String(num),
          answerDisplay: String(num),
          needsFormulaLine: true,
          hints: [
            '네 자리 칸( □ □ □ □ )을 먼저 그려 두고 확실한 자리부터 채워요.',
            '천의 자리=' + th + ', 백의 자리=' + h + ', 십의 자리=' + t + ', 일의 자리=' + o + '이에요.',
            '네 자리를 차례로 쓰면 ' + num + '이에요!'
          ],
          explanation: '천의 자리 ' + th + ', 백의 자리 ' + h + ', 십의 자리 ' + t + ', 일의 자리 ' + o + '이므로 ' + num + '입니다.',
          parentTip: '조건이 섞여 나와도 [천][백][십][일] 네 칸을 그려 넣고 하나씩 지우며 풀면 쉬워요.'
        };
      }
    },
    {
      id: 'u1_lv3_same_digit_compare',
      lessonId: '2-2-u1-l4',
      level: 3,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng) {
        const d = rng.int(2, 9);
        const other1 = rng.pick([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (x) { return x !== d; }));
        const other2 = rng.pick([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (x) { return x !== d && x !== other1; }));
        const mode = rng.pick(['th_h', 'h_t', 'th_t']);
        let num, vBig, vSmall, times, pBig, pSmall;
        if (mode === 'th_h') {
          num = makeNum(d, d, other1, other2);
          vBig = d * 1000; vSmall = d * 100; times = 10; pBig = '천의 자리'; pSmall = '백의 자리';
        } else if (mode === 'h_t') {
          num = makeNum(other1, d, d, other2);
          vBig = d * 100; vSmall = d * 10; times = 10; pBig = '백의 자리'; pSmall = '십의 자리';
        } else {
          num = makeNum(d, other1, d, other2);
          vBig = d * 1000; vSmall = d * 10; times = 100; pBig = '천의 자리'; pSmall = '십의 자리';
        }
        return {
          fp: 'u1_sdig_' + num + '_' + mode,
          sourceTag: '응용 추론',
          prompt: '네 자리 수 <b>' + num + '</b>에서 ' + pBig + ' 숫자 <b>' + d + '</b>' + ko.j(d, '이/가') + ' 나타내는 값은 ' + pSmall + ' 숫자 <b>' + d + '</b>' + ko.j(d, '이/가') + ' 나타내는 값의 <b>몇 배</b>인가요?',
          visual: { type: 'place-table', rows: [{ digits: String(num).split('') }] },
          inputType: 'choice',
          choices: rng.shuffle(['10배', '100배', '1000배', '2배']),
          answer: times + '배',
          answerDisplay: times + '배',
          hints: [
            '두 숫자 ' + d + '가 각각 얼마를 나타내는지 먼저 써 보세요.',
            pBig + ' ' + d + ' → ' + vBig + ', ' + pSmall + ' ' + d + ' → ' + vSmall + '이에요.',
            '자리가 한 칸 왼쪽으로 가면 10배, 두 칸 왼쪽으로 가면 100배예요!'
          ],
          explanation: pBig + ' ' + ko.w(d, '은/는') + ' ' + vBig + ', ' + pSmall + ' ' + ko.w(d, '은/는') + ' ' + vSmall + '이므로 ' + times + '배입니다.',
          parentTip: '자리가 왼쪽으로 한 칸 이동할 때마다 10배씩 커지는 십진법 원리를 깨우치는 아주 좋은 문제예요.'
        };
      }
    },
    {
      id: 'u1_lv3_grid2d_skip',
      lessonId: '2-2-u1-l5',
      level: 3,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng) {
        const th = rng.int(1, 5);
        const h = rng.int(1, 5);
        const tail = rng.int(1, 9) * 10 + rng.int(1, 9);
        const r0c0 = th * 1000 + h * 100 + tail;
        const ans = (th + 2) * 1000 + (h + 2) * 100 + tail;
        return {
          fp: 'u1_g2d_' + r0c0,
          sourceTag: '수학익힘 응용',
          prompt: '오른쪽(➡️)으로 <b>100씩</b>, 아래쪽(⬇️)으로 <b>1000씩</b> 뛰어 센 표입니다. <b>★</b>에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'skip-grid-2d',
            hintRow: '100씩 커져요',
            hintCol: '1000씩 커져요',
            grid: [
              [String(r0c0), String(r0c0 + 100), String(r0c0 + 200)],
              [String(r0c0 + 1000), null, null],
              [String(r0c0 + 2000), String(r0c0 + 2100), '★']
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          needsFormulaLine: true,
          hints: [
            '★ 바로 왼쪽 칸의 수를 확인해 보세요: ' + (r0c0 + 2100) + '이에요.',
            '오른쪽으로 한 칸 가면 100씩 커져요!',
            (r0c0 + 2100) + '보다 100 큰 수는 ' + ans + '이에요.'
          ],
          explanation: '★의 왼쪽 수 ' + (r0c0 + 2100) + '에서 100만큼 커지면 ' + ans + '입니다. (맨 윗줄 ' + (r0c0 + 200) + '에서 1000씩 두 번 내려와도 ' + ans + '!)',
          parentTip: '가로 방향과 세로 방향 두 가지 경로로 모두 검산해 보게 하면 아이가 정말 재미있어해요.'
        };
      }
    },

    /* ======================== LV.4 심화 (7종) ======================== */
    {
      id: 'u1_lv4_card_zero_minmax',
      lessonIds: ['2-2-u1-l6', '2-2-u1-l7'],
      level: 4,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.7,
      generate: function (rng, ctx) {
        const nonZero = rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3);
        const cards = rng.shuffle([0, nonZero[0], nonZero[1], nonZero[2]]);
        const asc = nonZero.slice().sort(function (a, b) { return a - b; });
        const desc = asc.slice().reverse();
        const askMin = rng.chance(0.7);
        const ans = askMin
          ? makeNum(asc[0], 0, asc[1], asc[2])
          : makeNum(desc[0], desc[1], desc[2], 0);
        return {
          fp: 'u1_czmm_' + (askMin ? 'min' : 'max') + '_' + asc.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
          sourceTag: '사고력 심화',
          prompt: '다음 4장의 수 카드를 <b>한 번씩만</b> 모두 사용하여 만들 수 있는 <b>가장 ' + (askMin ? '작은' : '큰') + ' 네 자리 수</b>는 얼마인가요?',
          visual: { type: 'digit-cards', cards: cards },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          needsFormulaLine: true,
          hints: [
            askMin ? '가장 작은 네 자리 수를 만들려면 천의 자리가 최대한 작아야 해요. 그런데 0이 천의 자리에 올 수 있을까요?' : '가장 큰 네 자리 수를 만들려면 높은 자리부터 큰 숫자를 놓아요.',
            askMin ? '0은 천의 자리에 올 수 없어요! 0을 제외한 가장 작은 숫자 ' + ko.w(asc[0], '을/를') + ' 천의 자리에 놓아요.' : '천의 자리에 ' + desc[0] + ', 백의 자리에 ' + ko.w(desc[1], '을/를') + ' 놓아요.',
            askMin ? '천의 자리 ' + asc[0] + ' 다음에 바로 0을 놓고, 나머지 ' + asc[1] + ', ' + ko.w(asc[2], '을/를') + ' 작은 순서대로 놓으면 ' + ans + '!' : '큰 숫자부터 차례대로 놓으면 ' + ko.w(ans, '이에요/예요') + '!'
          ],
          explanation: askMin
            ? '0은 천의 자리에 올 수 없으므로 천의 자리에 ' + asc[0] + ', 백의 자리에 0, 이어서 ' + asc[1] + ', ' + ko.w(asc[2], '을/를') + ' 놓아 ' + ans + '입니다.'
            : '큰 수부터 높은 자리에 차례대로 놓아 ' + ans + '입니다.',
          parentTip: '‘0은 맨 앞에 못 온다’는 초2 최고 단골 함정! 아이가 0' + asc.join('') + '이라고 쓰면 ‘이건 세 자리 수야’라고 알려주세요.'
        };
      }
    },
    {
      id: 'u1_lv4_card_second',
      lessonId: '2-2-u1-l6',
      level: 4,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.7,
      generate: function (rng) {
        const digits = rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 4);
        const asc = digits.slice().sort(function (a, b) { return a - b; });
        const desc = asc.slice().reverse();
        const askBig = rng.chance(0.5);
        const ans = askBig
          ? makeNum(desc[0], desc[1], desc[3], desc[2])
          : makeNum(asc[0], asc[1], asc[3], asc[2]);
        const first = askBig
          ? makeNum(desc[0], desc[1], desc[2], desc[3])
          : makeNum(asc[0], asc[1], asc[2], asc[3]);
        return {
          fp: 'u1_csec_' + (askBig ? 'big' : 'sml') + '_' + asc.join(''),
          sourceTag: '사고력 심화',
          prompt: '4장의 수 카드를 한 번씩만 모두 사용하여 만들 수 있는 네 자리 수 중 <b>두 번째로 ' + (askBig ? '큰' : '작은') + ' 수</b>는 얼마인가요?',
          visual: { type: 'digit-cards', cards: rng.shuffle(digits) },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          needsFormulaLine: true,
          hints: [
            '먼저 가장 ' + (askBig ? '큰' : '작은') + ' 네 자리 수부터 구해 보세요: ' + first + '이에요.',
            '두 번째로 ' + (askBig ? '큰' : '작은') + ' 수를 만들려면 천·백의 자리는 그대로 두고 어느 두 자리를 바꿀까요?',
            '십의 자리와 일의 자리 두 숫자만 서로 바꾸면 ' + ans + '이에요!'
          ],
          explanation: '가장 ' + (askBig ? '큰' : '작은') + ' 수 ' + first + '에서 십의 자리와 일의 자리 숫자를 바꾼 ' + ko.w(ans, '이/가') + ' 두 번째로 ' + (askBig ? '큰' : '작은') + ' 수입니다.',
          parentTip: '천의 자리나 백의 자리를 건드리지 않고 ‘가장 작은 영향(십의 자리↔일의 자리)’을 바꾸는 사고력이 핵심이에요.'
        };
      }
    },
    {
      id: 'u1_lv4_ineq_count',
      lessonIds: ['2-2-u1-l6', '2-2-u1-l7'],
      level: 4,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.7,
      generate: function (rng, ctx) {
        const mode = rng.pick(['th', 'h']);
        let leftHTML, valid, promptAsk, ans, hint1, hint2, expl;
        if (mode === 'th') {
          const base = rng.int(3, 7);
          const tailL = rng.int(2, 7) * 100 + rng.int(1, 9) * 10 + rng.int(1, 9);
          const tailR = tailL + rng.pick([-100, 100]);
          const rightBiggerTail = tailR > tailL;
          const minD = rightBiggerTail ? base : base + 1;
          valid = [];
          for (let d = minD; d <= 9; d++) valid.push(d);
          leftHTML = '<b>' + (base * 1000 + tailL) + '</b> &lt; <span class="inline-blank sm"></span><b>' + String(tailR).padStart(3, '0') + '</b>';
          const askCount = rng.chance(0.55);
          promptAsk = askCount
            ? '1부터 9까지의 숫자 중 □ 안에 들어갈 수 있는 숫자는 <b>모두 몇 개</b>인가요?'
            : '1부터 9까지의 숫자 중 □ 안에 들어갈 수 있는 <b>가장 작은 숫자</b>는 얼마인가요?';
          ans = askCount ? String(valid.length) : String(valid[0]);
          hint1 = '먼저 □에 ' + ko.w(base, '을/를') + ' 넣어 보고 크기를 비교해 보세요!';
          hint2 = '□에 ' + ko.w(base, '을/를') + ' 넣으면 ' + ko.w(base * 1000 + tailR, '이에요/예요') + '. ' + (base * 1000 + tailL) + '보다 ' + (rightBiggerTail ? '크므로 ' + base + '도 가능해요!' : '작으므로 ' + ko.w(base, '은/는') + ' 안 돼요!');
          expl = '□에 들어갈 수 있는 숫자는 ' + valid.join(', ') + ' (' + valid.length + '개)이므로 정답은 ' + ans + (askCount ? '개' : '') + '입니다.';
          return {
            fp: 'u1_ineq_th_' + base + '_' + tailL + '_' + tailR + '_' + askCount,
            lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
            sourceTag: '사고력 심화',
            prompt: promptAsk,
            visual: { type: 'formula-card', html: leftHTML },
            inputType: 'keypad',
            answer: ans,
            answerDisplay: ans + (askCount ? '개' : ''),
            answerUnit: askCount ? '개' : '',
            needsFormulaLine: true,
            hints: [hint1, hint2, '가능한 숫자는 ' + valid.join(', ') + '이에요. 정답은 ' + ans + '!'],
            explanation: expl,
            parentTip: '익힘책 p.17 5번 심화! 같은 숫자(' + base + ')를 넣었을 때 뒷자리 크기를 반드시 확인해야 하는 고난도 문제예요.'
          };
        } else {
          const th = rng.int(2, 8);
          const h = rng.int(2, 7);
          const tL = rng.int(1, 4) * 10 + rng.int(1, 9);
          const tR = rng.int(6, 9) * 10 + rng.int(1, 9);
          valid = [];
          for (let d = h + 1; d <= 9; d++) valid.push(d);
          leftHTML = '<b>' + th + '</b><span class="inline-blank sm"></span><b>' + tL + '</b> &gt; <b>' + (th * 1000 + h * 100 + tR) + '</b>';
          const askCount = rng.chance(0.55);
          promptAsk = askCount
            ? '0부터 9까지의 숫자 중 □ 안에 들어갈 수 있는 숫자는 <b>모두 몇 개</b>인가요?'
            : '0부터 9까지의 숫자 중 □ 안에 들어갈 수 있는 <b>가장 작은 숫자</b>는 얼마인가요?';
          ans = askCount ? String(valid.length) : String(valid[0]);
          return {
            fp: 'u1_ineq_h_' + th + '_' + h + '_' + tL + '_' + tR + '_' + askCount,
            lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
            sourceTag: '사고력 심화',
            prompt: promptAsk,
            visual: { type: 'formula-card', html: leftHTML },
            inputType: 'keypad',
            answer: ans,
            answerDisplay: ans + (askCount ? '개' : ''),
            answerUnit: askCount ? '개' : '',
            needsFormulaLine: true,
            hints: [
              '천의 자리 숫자가 ' + ko.w(th, '으로/로') + ' 같으니 백의 자리를 비교해야 해요.',
              '□에 ' + ko.w(h, '을/를') + ' 넣으면 뒷자리 ' + ko.w(tL, '이/가') + ' ' + tR + '보다 작아서 성립하지 않아요!',
              '따라서 □는 ' + (h + 1) + '부터 9까지(' + valid.join(', ') + ') 가능해요.'
            ],
            explanation: '□ = ' + h + '일 때 ' + (th * 1000 + h * 100 + tL) + ' < ' + (th * 1000 + h * 100 + tR) + '이므로 □는 ' + valid.join(', ') + ' (' + valid.length + '개)입니다.',
            parentTip: '경계 숫자(' + h + ')를 직접 대입해 보며 ‘되나 안 되나’ 확인하는 습관이 초등 고학년까지 큰 힘이 됩니다.'
          };
        }
      }
    },
    {
      id: 'u1_lv4_riddle_chain',
      lessonIds: ['2-2-u1-l4', '2-2-u1-l7'],
      level: 4,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.8,
      generate: function (rng, ctx) {
        const o = rng.int(1, 4);
        const diff1 = rng.int(2, 4);
        const t = o + diff1;
        const th = rng.int(3, 8);
        const diff2 = rng.int(1, th - 1);
        const h = th - diff2;
        const num = makeNum(th, h, t, o);
        const clues = [
          '천의 자리 숫자는 <b>' + th + '</b>입니다.',
          '백의 자리 숫자는 천의 자리 숫자보다 <b>' + diff2 + ' 작습니다</b>.',
          '일의 자리 숫자는 <b>' + o + '</b>입니다.',
          '십의 자리 숫자는 일의 자리 숫자보다 <b>' + diff1 + ' 큽니다</b>.'
        ];
        return {
          fp: 'u1_rchain_' + num,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l4',
          sourceTag: '사고력 심화',
          prompt: '네 가지 조건을 모두 만족하는 네 자리 수를 구해 보세요.',
          visual: { type: 'clue-box', title: '탐정 조건 카드', clues: clues },
          inputType: 'keypad',
          answer: String(num),
          answerDisplay: String(num),
          needsFormulaLine: true,
          hints: [
            '확실하게 주어진 천의 자리(' + th + ')와 일의 자리(' + o + ')부터 적어요.',
            '백의 자리: ' + th + ' − ' + diff2 + ' = ' + h + ', 십의 자리: ' + o + ' + ' + diff1 + ' = ' + t + '이에요.',
            '네 자리를 이어 쓰면 ' + num + '이에요!'
          ],
          explanation: '천=' + th + ', 백=' + th + '−' + diff2 + '=' + h + ', 십=' + o + '+' + diff1 + '=' + t + ', 일=' + o + '이므로 ' + num + '입니다.',
          parentTip: '조건을 읽고 바로 □□□□ 네 칸에 채워 넣으며 푸는 서술형 추론 문제예요.'
        };
      }
    },
    {
      id: 'u1_lv4_coin_regroup',
      lessonId: '2-2-u1-l3',
      level: 4,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.7,
      generate: function (rng) {
        const b1000 = rng.int(1, 5);
        const c100 = rng.int(11, 18);
        const c10 = rng.int(11, 18);
        const total = b1000 * 1000 + c100 * 100 + c10 * 10;
        const name = rng.pick(NAMES);
        return {
          fp: 'u1_creg_' + b1000 + '_' + c100 + '_' + c10,
          sourceTag: '사고력 심화',
          prompt: name + ko.j(name, '은/는') + ' <b>1000원 지폐 ' + b1000 + '장</b>, <b>100원 동전 ' + c100 + '개</b>, <b>10원 동전 ' + c10 + '개</b>를 가지고 있습니다. 모두 얼마일까요?',
          visual: {
            type: 'info-table',
            headers: ['1000원 지폐', '100원 동전', '10원 동전'],
            rows: [[b1000 + '장', c100 + '개', c10 + '개']]
          },
          inputType: 'keypad',
          answer: String(total),
          answerDisplay: total + '원',
          answerUnit: '원',
          needsFormulaLine: true,
          hints: [
            '10원 동전 10개 = 100원 1개, 100원 동전 10개 = 1000원 1장으로 바꿔 보세요!',
            '10원 ' + c10 + '개 = 100원 1개와 10원 ' + (c10 - 10) + '개! 이제 100원은 모두 ' + (c100 + 1) + '개가 돼요.',
            '100원 ' + (c100 + 1) + '개 = 1000원 1장과 100원 ' + (c100 + 1 - 10) + '개 → 모두 ' + total + '원이에요!'
          ],
          explanation: '10원 ' + c10 + '개=' + (c10 * 10) + '원, 100원 ' + c100 + '개=' + (c100 * 100) + '원, 1000원 ' + b1000 + '장=' + (b1000 * 1000) + '원을 차례로 묶어 올리면 ' + total + '원입니다.',
          parentTip: '각 단위가 10개를 넘을 때 윗단위로 바꿔 올리는 자릿값의 핵심 심화 문제예요.'
        };
      }
    },
    {
      id: 'u1_lv4_dual_jump',
      lessonIds: ['2-2-u1-l5', '2-2-u1-l7'],
      level: 4,
      drillEligible: false,
      layoutWidth: 'full',
      printWeight: 2.8,
      generate: function (rng, ctx) {
        const start = rng.int(2, 6) * 1000 + rng.int(3, 7) * 100 + rng.int(2, 7) * 10;
        const aTimes = rng.int(2, 4);
        const bTimes = rng.int(2, 4);
        const backB = rng.chance(0.5);
        const afterA = start + aTimes * 100;
        const ans = backB ? afterA - bTimes * 10 : afterA + bTimes * 10;
        const name = rng.pick(NAMES);
        return {
          fp: 'u1_djump_' + start + '_' + aTimes + '_' + bTimes + '_' + backB,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l5',
          sourceTag: '사고력 심화',
          prompt: name + ko.j(name, '은/는') + ' <b>' + start + '</b>에서 <b>100씩 ' + aTimes + '번</b> 뛰어 센 다음, 그 수에서 다시 <b>10씩 ' + (backB ? '거꾸로 ' : '') + bTimes + '번</b> 뛰어 세었습니다. 마지막 수는 얼마인가요?',
          visual: {
            type: 'formula-card',
            html: '<b>' + start + '</b> ➜ (100씩 ' + aTimes + '번) ➜ ★ ➜ (10씩 ' + (backB ? '거꾸로 ' : '') + bTimes + '번) ➜ <span class="inline-blank sm"></span>'
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          needsFormulaLine: true,
          hints: [
            '두 단계로 나누어 풀어 봐요. 먼저 ' + start + '에서 100씩 ' + aTimes + '번 뛰어 세면?',
            '첫 번째 도착 수는 ' + afterA + '이에요.',
            afterA + '에서 10씩 ' + (backB ? '거꾸로 ' : '') + bTimes + '번 뛰어 세면 ' + ans + '이에요!'
          ],
          explanation: '① ' + start + '에서 100씩 ' + aTimes + '번 → ' + afterA + ' / ② ' + afterA + '에서 10씩 ' + (backB ? '거꾸로 ' : '') + bTimes + '번 → ' + ans + '입니다.',
          parentTip: '복합 뛰어 세기는 중간 도착 수(' + afterA + ')를 꼭 적어 놓고 다음 단계로 넘어가게 지도해 주세요.'
        };
      }
    },
    {
      id: 'u1_lv4_card_fixed_place',
      lessonId: '2-2-u1-l6',
      level: 4,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.7,
      generate: function (rng) {
        const digits = rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 4);
        const fixedDigit = rng.pick(digits);
        const rest = digits.filter(function (d) { return d !== fixedDigit; }).sort(function (a, b) { return a - b; });
        const askMax = rng.chance(0.5);
        const pIdx = rng.pick([1, 2]);
        const pName = pIdx === 1 ? '백의 자리' : '십의 자리';
        const ord = askMax ? rest.slice().reverse() : rest;
        const arr = pIdx === 1
          ? [ord[0], fixedDigit, ord[1], ord[2]]
          : [ord[0], ord[1], fixedDigit, ord[2]];
        const ans = makeNum(arr[0], arr[1], arr[2], arr[3]);
        return {
          fp: 'u1_cfix_' + pIdx + '_' + fixedDigit + '_' + askMax + '_' + rest.join(''),
          sourceTag: '사고력 심화',
          prompt: '4장의 수 카드를 한 번씩만 모두 사용하여 <b>' + pName + ' 숫자가 ' + fixedDigit + '인</b> 네 자리 수 중 <b>가장 ' + (askMax ? '큰' : '작은') + ' 수</b>를 구해 보세요.',
          visual: { type: 'digit-cards', cards: rng.shuffle(digits) },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          needsFormulaLine: true,
          hints: [
            '먼저 ' + pName + '에 카드 ' + ko.w(fixedDigit, '을/를') + ' 딱 고정해 놓아요.',
            '남은 카드 3장은 ' + rest.join(', ') + ko.j(rest[2], '이에요/예요') + '.',
            '남은 세 자리에 ' + (askMax ? '큰 수부터' : '작은 수부터') + ' 채워 넣으면 ' + ko.w(ans, '이에요/예요') + '!'
          ],
          explanation: pName + '에 ' + ko.w(fixedDigit, '을/를') + ' 먼저 놓고, 남은 카드 ' + rest.join(', ') + ko.j(rest[2], '을/를') + ' ' + (askMax ? '큰 순서대로' : '작은 순서대로') + ' 채우면 ' + ans + '입니다.',
          parentTip: '조건이 걸린 자리의 카드를 먼저 지우고 남은 카드만 정렬하는 전략을 익히면 경시 문제도 쉬워져요.'
        };
      }
    },

    /* ======================== 차시별 4단계 완비 추가 템플릿 ======================== */
    {
      id: 'u1_lv1_l1_hundreds10',
      lessonId: '2-2-u1-l1',
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng) {
        const mode = rng.pick(['need_h', 'more_1', 'read_1000']);
        if (mode === 'need_h') {
          const have = rng.int(1, 9);
          const need = 10 - have;
          return {
            fp: 'u1_l1_nh_' + have,
            sourceTag: '교과서 기본',
            prompt: '100 모형이 <b>' + have + '개</b> 있습니다. <b>1000</b>이 되려면 100 모형이 몇 개 더 있어야 할까요?',
            visual: { type: 'base10-4digit', th: 0, h: have, t: 0, o: 0, hideEmpty: true },
            inputType: 'keypad',
            answer: String(need),
            answerDisplay: need + '개',
            answerUnit: '개',
            hints: [
              '100 모형이 모두 몇 개 모이면 1000이 될까요?',
              '100 모형 10개가 1000이에요! 지금 ' + have + '개가 있어요.',
              have + ' + ' + need + ' = 10이므로 ' + need + '개 더 필요해요!'
            ],
            explanation: '100이 10개이면 1000이므로 ' + have + '개에서 ' + need + '개가 더 있어야 합니다.',
            parentTip: '10이 되는 짝꿍 수(예: 7과 3)가 그대로 1000 만들기(700과 300)로 이어짐을 연결해 주세요.'
          };
        }
        if (mode === 'more_1') {
          const pairs = [
            { a: 999, step: 1 }, { a: 998, step: 2 }, { a: 995, step: 5 },
            { a: 990, step: 10 }, { a: 980, step: 20 }, { a: 950, step: 50 },
            { a: 900, step: 100 }, { a: 800, step: 200 }, { a: 700, step: 300 }
          ];
          const p = rng.pick(pairs);
          return {
            fp: 'u1_l1_m1_' + p.a,
            sourceTag: '교과서 기본',
            prompt: '<b>' + p.a + '</b>보다 <b>' + p.step + '</b>만큼 더 큰 수는 얼마인가요?',
            visual: { type: 'formula-card', html: '<b>' + p.a + '</b> + <b>' + p.step + '</b> = <span class="inline-blank"></span>' },
            inputType: 'keypad',
            answer: '1000',
            answerDisplay: '1000 (천)',
            hints: [
              p.a + '에서 ' + p.step + '만큼 더 커지면 세 자리 수를 넘어 네 자리 수가 돼요.',
              '999 다음의 수는 1000(천)이에요!',
              p.a + '보다 ' + p.step + ' 큰 수는 1000이에요.'
            ],
            explanation: p.a + '보다 ' + p.step + '만큼 더 큰 수는 1000(천)입니다.',
            parentTip: '1000은 999보다 1 큰 수, 990보다 10 큰 수, 900보다 100 큰 수임을 반복해서 익혀 주세요.'
          };
        }
        const askChoices = rng.shuffle(['천', '백', '십', '백십']);
        return {
          fp: 'u1_l1_r1000_' + askChoices.join(''),
          sourceTag: '교과서 기본',
          prompt: '100이 <b>10개</b>인 수 <b>1000</b>은 어떻게 읽나요?',
          visual: { type: 'base10-4digit', th: 1, h: 0, t: 0, o: 0, hideEmpty: true },
          inputType: 'choice',
          choices: askChoices,
          answer: '천',
          answerDisplay: '천 (1000)',
          hints: [
            '100 모형이 10개 모이면 새로운 자리인 1000이 돼요.',
            '1000은 ‘일천’이 아니라 한 글자로 읽어요.',
            '1000은 ‘천’이라고 읽어요!'
          ],
          explanation: '100이 10개인 수는 1000이라 쓰고 ‘천’이라고 읽습니다.',
          parentTip: '1000은 ‘일천’이 아닌 ‘천’으로 읽는 약속을 꼭 짚어 주세요.'
        };
      }
    },
    {
      id: 'u1_lv2_l1_skip1000',
      lessonId: '2-2-u1-l1',
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng) {
        const mode = rng.pick(['by100', 'by10', 'by1']);
        let seq, step;
        if (mode === 'by100') {
          step = 100;
          seq = [600, 700, 800, 900, 1000];
        } else if (mode === 'by10') {
          step = 10;
          seq = [960, 970, 980, 990, 1000];
        } else {
          step = 1;
          seq = [996, 997, 998, 999, 1000];
        }
        const blankIdx = rng.pick([2, 3, 4]);
        const ans = seq[blankIdx];
        return {
          fp: 'u1_l1_sk_' + mode + '_' + blankIdx,
          sourceTag: '수학익힘 유형',
          prompt: '규칙을 찾아 뛰어 세었습니다. □ 안에 알맞은 수를 써넣으세요.',
          visual: {
            type: 'skip-train',
            items: seq.map(function (v, idx) { return idx === blankIdx ? { blank: true } : { val: String(v) }; })
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '앞의 두 수 ' + seq[0] + '과 ' + seq[1] + '을 보고 얼마씩 커지는지 찾아보세요.',
            step + '씩 커지고 있어요!',
            seq[blankIdx - 1] + '보다 ' + step + ' 큰 수는 ' + ans + '이에요!'
          ],
          explanation: step + '씩 뛰어 세면 ' + seq.join(' → ') + '이므로 □ 안의 수는 ' + ans + '입니다.',
          parentTip: '익힘책 p.7의 1000까지 뛰어 세기 유형입니다.'
        };
      }
    },
    {
      id: 'u1_lv2_l1_need_hundreds',
      lessonId: '2-2-u1-l1',
      level: 2,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng) {
        const name = rng.pick(NAMES);
        const have = rng.int(2, 8);
        const needCoins = 10 - have;
        const askWon = rng.chance(0.5);
        const ans = askWon ? needCoins * 100 : needCoins;
        const unit = askWon ? '원' : '개';
        return {
          fp: 'u1_l1_nhc_' + have + '_' + askWon,
          sourceTag: '수학익힘 유형',
          prompt: name + ko.j(name, '은/는') + ' 100원 동전을 <b>' + have + '개</b> 가지고 있습니다. <b>1000원</b>짜리 공책을 사려면 ' + (askWon ? '<b>얼마</b>가 더 필요할까요?' : '100원 동전이 <b>몇 개</b> 더 필요할까요?'),
          visual: { type: 'coin-bill-set', b1000: 0, c100: have, c10: 0 },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + unit,
          answerUnit: unit,
          hints: [
            '100원 동전이 모두 10개 있어야 1000원이 돼요.',
            '지금 ' + have + '개(' + (have * 100) + '원) 있으므로 100원 동전 ' + needCoins + '개가 더 필요해요.',
            askWon ? ('100원 동전 ' + needCoins + '개는 ' + ans + '원이에요!') : ('정답은 ' + ans + '개예요!')
          ],
          explanation: '100원 동전 ' + have + '개는 ' + (have * 100) + '원이므로 1000원이 되려면 100원 동전 ' + needCoins + '개(' + (needCoins * 100) + '원)가 더 필요합니다.',
          parentTip: '‘몇 개’를 묻는지 ‘얼마(원)’를 묻는지 문제 끝 단위를 확인하는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u1_lv3_l1_coin1000',
      lessonId: '2-2-u1-l1',
      level: 3,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng) {
        const name = rng.pick(NAMES);
        const extra100 = rng.pick([1, 2]);
        const c10 = extra100 * 10;
        const c100 = rng.int(2, 8 - extra100);
        const totalH = c100 + extra100;
        const needH = 10 - totalH;
        const askWon = rng.chance(0.5);
        const ans = askWon ? needH * 100 : needH;
        const unit = askWon ? '원' : '개';
        return {
          fp: 'u1_l1_c1k_' + c100 + '_' + c10 + '_' + askWon,
          sourceTag: '응용 문장제',
          prompt: name + ko.j(name, '은/는') + ' <b>100원 동전 ' + c100 + '개</b>와 <b>10원 동전 ' + c10 + '개</b>를 가지고 있습니다. <b>1000원</b>짜리 필통을 사려면 ' + (askWon ? '얼마가 더 필요할까요?' : '100원 동전이 몇 개 더 필요할까요?'),
          visual: {
            type: 'info-table',
            headers: ['100원 동전', '10원 동전', '필통 가격'],
            rows: [[c100 + '개', c10 + '개', '1000원']]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + unit,
          answerUnit: unit,
          needsFormulaLine: true,
          hints: [
            '먼저 10원 동전 ' + c10 + '개가 100원 동전 몇 개와 같은지 바꿔 보세요!',
            '10원 동전 ' + c10 + '개 = 100원 동전 ' + extra100 + '개! 지금 가진 돈은 100원 동전 모두 ' + totalH + '개(' + (totalH * 100) + '원)예요.',
            '1000원이 되려면 100원 동전 ' + needH + '개(' + (needH * 100) + '원)가 더 필요해요!'
          ],
          explanation: '① 10원 ' + c10 + '개 = ' + (extra100 * 100) + '원 → 가진 돈 ' + (totalH * 100) + '원 / ② 1000원까지 필요한 돈: ' + (needH * 100) + '원(100원 동전 ' + needH + '개)',
          parentTip: '10원 동전 10개를 100원 1개로 묶어 바꾼 뒤 1000원과 비교하는 2단계 사고력 문제예요.'
        };
      }
    },
    {
      id: 'u1_lv3_l1_skip_steps',
      lessonId: '2-2-u1-l1',
      level: 3,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.1,
      generate: function (rng) {
        const name = rng.pick(NAMES);
        const by10 = rng.chance(0.55);
        const step = by10 ? 10 : 100;
        const times = rng.int(3, 8);
        const start = 1000 - step * times;
        return {
          fp: 'u1_l1_skst_' + start + '_' + step,
          sourceTag: '응용 문장제',
          prompt: name + ko.j(name, '은/는') + ' <b>' + start + '</b>에서 출발하여 <b>' + step + '씩</b> 뛰어 세어 <b>1000</b>에 도착했습니다. 모두 몇 번 뛰어 세었을까요?',
          visual: {
            type: 'skip-train',
            items: [{ val: String(start) }, { val: String(start + step) }, { val: '···' }, { val: '1000', hi: true }]
          },
          inputType: 'keypad',
          answer: String(times),
          answerDisplay: times + '번',
          answerUnit: '번',
          needsFormulaLine: true,
          hints: [
            start + '에서 ' + step + '씩 뛰어 세며 손가락을 하나씩 접어 세어 보세요.',
            start + ' → ' + (start + step) + ' → ' + (start + step * 2) + ' → … → 1000!',
            '모두 ' + times + '번 뛰어 세면 1000에 도착해요!'
          ],
          explanation: start + '보다 ' + (step * times) + '만큼 더 큰 수가 1000이므로 ' + step + '씩 모두 ' + times + '번 뛰어 세었습니다.',
          parentTip: '출발 수(' + start + ')는 0번이고, 첫 번째 뛰어 센 수(' + (start + step) + ')부터 1번으로 세는 점에 주의해 주세요.'
        };
      }
    },
    {
      id: 'u1_lv4_l1_reverse1000',
      lessonId: '2-2-u1-l1',
      level: 4,
      drillEligible: false,
      layoutWidth: 'full',
      printWeight: 2.6,
      generate: function (rng) {
        const a = rng.int(1, 5);
        const b = rng.int(1, 8);
        const mid = 1000 - b * 10;
        const start = mid - a * 100;
        const name = rng.pick(NAMES);
        return {
          fp: 'u1_l1_rev_' + a + '_' + b,
          sourceTag: '사고력 심화',
          prompt: name + ko.j(name, '이/가') + ' 어떤 수에서 <b>100씩 ' + a + '번</b> 뛰어 센 다음, 다시 <b>10씩 ' + b + '번</b> 뛰어 세었더니 <b>1000</b>이 되었습니다. 처음 어떤 수는 얼마인가요?',
          visual: {
            type: 'formula-card',
            html: '<span class="inline-blank sm"></span> ➜ (100씩 ' + a + '번) ➜ ★ ➜ (10씩 ' + b + '번) ➜ <b>1000</b>'
          },
          inputType: 'keypad',
          answer: String(start),
          answerDisplay: String(start),
          needsFormulaLine: true,
          hints: [
            '1000에서 거꾸로 돌아가며 풀어 보세요! 먼저 10씩 ' + b + '번 거꾸로 세면?',
            '1000에서 10씩 ' + b + '번 거꾸로 세면 ' + mid + '이에요.',
            '이제 ' + mid + '에서 100씩 ' + a + '번 거꾸로 세면 ' + start + '이에요!'
          ],
          explanation: '거꾸로 풀면 ① 1000에서 10씩 ' + b + '번 거꾸로 → ' + mid + ' / ② ' + mid + '에서 100씩 ' + a + '번 거꾸로 → ' + start + '입니다.',
          parentTip: '‘거꾸로 풀기’ 전략의 입문 문제예요. 답을 구한 뒤 ' + start + '에서 앞으로 세어 1000이 되는지 검산해 보세요!'
        };
      }
    },
    {
      id: 'u1_lv4_l1_regroup_to1000',
      lessonId: '2-2-u1-l1',
      level: 4,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng) {
        const name = rng.pick(NAMES);
        const carry = rng.pick([1, 2]);
        const onesTen = rng.int(2, 8);
        const c10 = carry * 10 + onesTen;
        const c100 = 9 - carry;
        const haveWon = 900 + onesTen * 10;
        const need10 = 10 - onesTen;
        return {
          fp: 'u1_l1_reg1k_' + c100 + '_' + c10,
          sourceTag: '사고력 심화',
          prompt: name + ko.j(name, '은/는') + ' <b>100원 동전 ' + c100 + '개</b>와 <b>10원 동전 ' + c10 + '개</b>를 가지고 있습니다. <b>1000원</b>이 되려면 <b>10원 동전</b>이 몇 개 더 필요할까요?',
          visual: {
            type: 'info-table',
            headers: ['100원 동전', '10원 동전', '목표 금액'],
            rows: [[c100 + '개', c10 + '개', '1000원']]
          },
          inputType: 'keypad',
          answer: String(need10),
          answerDisplay: need10 + '개',
          answerUnit: '개',
          needsFormulaLine: true,
          hints: [
            '10원 동전 ' + c10 + '개를 100원 동전으로 바꿀 수 있는 만큼 바꿔 보세요!',
            '10원 동전 ' + c10 + '개 = 100원 ' + carry + '개 + 10원 ' + onesTen + '개! 모두 ' + haveWon + '원이에요.',
            haveWon + '원에서 1000원까지는 ' + (need10 * 10) + '원, 즉 10원 동전 ' + need10 + '개가 더 필요해요!'
          ],
          explanation: '10원 ' + c10 + '개 = ' + (c10 * 10) + '원이므로 가진 돈은 ' + (c100 * 100) + ' + ' + (c10 * 10) + ' = ' + haveWon + '원입니다. 1000원까지 10원 동전 ' + need10 + '개가 더 필요합니다.',
          parentTip: '동전 묶음 교환과 1000 만들기 두 개념이 합쳐진 심화 문제예요.'
        };
      }
    },
    {
      id: 'u1_lv1_l2_count_th',
      lessonId: '2-2-u1-l2',
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.3,
      generate: function (rng) {
        const k = rng.int(2, 9);
        const val = k * 1000;
        const mode = rng.pick(['how_many', 'word_to_num', 'next_th']);
        if (mode === 'how_many') {
          return {
            fp: 'u1_l2_hm_' + k,
            sourceTag: '교과서 기본',
            prompt: '<b>' + val + '</b>은 1000이 몇 개인 수인가요?',
            visual: { type: 'formula-card', html: '<b>' + val + '</b> = 1000이 <span class="inline-blank sm"></span> 개' },
            inputType: 'keypad',
            answer: String(k),
            answerDisplay: k + '개',
            answerUnit: '개',
            hints: [
              val + '의 맨 앞(천의 자리) 숫자를 확인해 보세요.',
              '1000이 1개면 1000, 2개면 2000이에요.',
              val + '은 1000이 ' + k + '개인 수예요!'
            ],
            explanation: val + '은 1000이 ' + k + '개인 수입니다.',
            parentTip: '몇천의 천의 자리 숫자가 곧 1000 모형의 개수임을 바로 연결해 주세요.'
          };
        }
        if (mode === 'word_to_num') {
          const word = ko.readNumber(val);
          return {
            fp: 'u1_l2_w2n_' + k,
            sourceTag: '교과서 기본',
            prompt: '다음 수를 숫자로 써 보세요.<br><span class="prompt-hi">‘' + word + '’</span>',
            visual: { type: 'place-table', rows: [{ digits: ['?', '0', '0', '0'] }] },
            inputType: 'keypad',
            answer: String(val),
            answerDisplay: String(val),
            hints: [
              '‘' + word + '’은 1000이 ' + k + '개인 수예요.',
              k + ' 뒤에 0을 세 개 붙여 써요.',
              '정답은 ' + val + '이에요!'
            ],
            explanation: '‘' + word + '’은 숫자로 ' + val + '입니다.',
            parentTip: '0이 3개 붙어 네 자리 수가 되는지 확인해 주세요.'
          };
        }
        const startK = rng.int(1, 8);
        const ans = (startK + 1) * 1000;
        return {
          fp: 'u1_l2_nxt_' + startK,
          sourceTag: '교과서 기본',
          prompt: '<b>' + (startK * 1000) + '</b>보다 <b>1000</b>만큼 더 큰 수는 얼마인가요?',
          visual: { type: 'skip-train', items: [{ val: String(startK * 1000) }, { blank: true }] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            (startK * 1000) + '은 1000이 ' + startK + '개예요.',
            '1000이 1개 더 많아지면 ' + (startK + 1) + '개가 돼요.',
            '따라서 ' + ans + '이에요!'
          ],
          explanation: (startK * 1000) + '보다 1000만큼 더 큰 수는 ' + ans + '입니다.',
          parentTip: '1000씩 커지며 1000→2000→…→9000 순서를 자연스럽게 익히는 기초 문제예요.'
        };
      }
    },
    {
      id: 'u1_lv2_l2_hundreds_to_th',
      lessonId: '2-2-u1-l2',
      level: 2,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng) {
        const k = rng.int(2, 9);
        const askHundreds = rng.chance(0.5);
        if (askHundreds) {
          const ans = k * 10;
          return {
            fp: 'u1_l2_h2t_a_' + k,
            sourceTag: '수학익힘 유형',
            prompt: '<b>' + (k * 1000) + '</b>은 <b>100</b>이 몇 개인 수인가요?',
            visual: { type: 'formula-card', html: '<b>' + (k * 1000) + '</b> = 100이 <span class="inline-blank sm"></span> 개' },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: ans + '개',
            answerUnit: '개',
            hints: [
              '1000은 100이 10개인 수예요.',
              '1000이 ' + k + '개 있으면 100은 10개씩 ' + k + '묶음이에요!',
              '따라서 100이 모두 ' + ans + '개예요!'
            ],
            explanation: '1000은 100이 10개이므로 ' + (k * 1000) + '은 100이 ' + ans + '개인 수입니다.',
            parentTip: '익힘책 p.9의 핵심 유형! 1000=100이 10개, 2000=100이 20개 규칙을 짚어 주세요.'
          };
        }
        const ans = k * 1000;
        return {
          fp: 'u1_l2_h2t_b_' + k,
          sourceTag: '수학익힘 유형',
          prompt: '<b>100</b>이 <b>' + (k * 10) + '개</b>인 수는 얼마인가요?',
          visual: { type: 'formula-card', html: '100이 <b>' + (k * 10) + '</b>개 = <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '100이 10개 모이면 1000이에요.',
            '100이 ' + (k * 10) + '개이면 1000이 ' + k + '개와 같아요!',
            '정답은 ' + ans + '이에요!'
          ],
          explanation: '100이 10개이면 1000이므로 100이 ' + (k * 10) + '개이면 ' + ans + '입니다.',
          parentTip: '0이 헷갈리면 100원 동전 ' + (k * 10) + '개를 10개씩 천원 지폐로 바꾸어 생각해 보세요.'
        };
      }
    },
    {
      id: 'u1_lv3_l2_money_thousands',
      lessonId: '2-2-u1-l2',
      level: 3,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng) {
        const pair = rng.sample(NAMES, 2);
        const a = rng.int(2, 6);
        const b = rng.int(1, Math.min(4, 9 - a));
        const ans = (a + b) * 1000;
        return {
          fp: 'u1_l2_mth_' + a + '_' + b,
          sourceTag: '응용 문장제',
          prompt: pair[0] + ko.j(pair[0], '은/는') + ' <b>1000원 지폐 ' + a + '장</b>, ' + pair[1] + ko.j(pair[1], '은/는') + ' <b>100원 동전 ' + (b * 10) + '개</b>를 가지고 있습니다. 두 친구가 가진 돈은 모두 얼마인가요?',
          visual: {
            type: 'info-table',
            headers: ['이름', '가진 돈'],
            rows: [
              [pair[0], '1000원 지폐 ' + a + '장'],
              [pair[1], '100원 동전 ' + (b * 10) + '개']
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '원',
          answerUnit: '원',
          needsFormulaLine: true,
          hints: [
            '먼저 ' + pair[1] + '의 100원 동전 ' + (b * 10) + '개가 얼마인지 구해 보세요.',
            '100원 동전 10개가 1000원이므로 ' + (b * 10) + '개는 ' + (b * 1000) + '원이에요!',
            (a * 1000) + '원과 ' + (b * 1000) + '원을 합하면 ' + ans + '원이에요!'
          ],
          explanation: pair[0] + ': ' + (a * 1000) + '원, ' + pair[1] + ': 100원 ' + (b * 10) + '개 = ' + (b * 1000) + '원이므로 모두 ' + ans + '원입니다.',
          parentTip: '동전 묶음을 몇천 원으로 바꾼 뒤 천의 자리끼리 더하는 2단계 문장제예요.'
        };
      }
    },
    {
      id: 'u1_lv3_l2_skip_thousands',
      lessonId: '2-2-u1-l2',
      level: 3,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.1,
      generate: function (rng) {
        const name = rng.pick(NAMES);
        const back = rng.chance(0.5);
        const times = rng.int(2, 5);
        const startK = back ? rng.int(times + 2, 9) : rng.int(1, 9 - times);
        const start = startK * 1000;
        const ans = back ? (startK - times) * 1000 : (startK + times) * 1000;
        return {
          fp: 'u1_l2_skth_' + startK + '_' + times + '_' + back,
          sourceTag: '응용 문장제',
          prompt: name + ko.j(name, '은/는') + ' <b>' + start + '</b>에서 출발하여 <b>1000씩 ' + (back ? '거꾸로 ' : '') + times + '번</b> 뛰어 세었습니다. 도착한 수는 얼마인가요?',
          visual: {
            type: 'skip-train',
            items: [{ val: String(start), hi: true }, { val: String(back ? start - 1000 : start + 1000) }, { val: '···' }, { blank: true }]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          needsFormulaLine: true,
          hints: [
            '1000씩 ' + (back ? '거꾸로 뛰어 세면 천의 자리가 1씩 작아져요.' : '뛰어 세면 천의 자리가 1씩 커져요.'),
            startK + (back ? ' − ' : ' + ') + times + ' = ' + (ans / 1000) + '이에요.',
            '도착한 수는 ' + ans + '이에요!'
          ],
          explanation: start + '에서 1000씩 ' + (back ? '거꾸로 ' : '') + times + '번 뛰어 세면 ' + ans + '입니다.',
          parentTip: '몇천에서 1000씩 앞뒤로 뛰어 세며 천 단위 수 감각을 탄탄히 다져 주세요.'
        };
      }
    },
    {
      id: 'u1_lv4_l2_exchange_compare',
      lessonId: '2-2-u1-l2',
      level: 4,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.7,
      generate: function (rng) {
        const pair = rng.sample(NAMES, 2);
        const a = rng.int(2, 5);
        const b = rng.int(1, 3);
        const tot1K = a + b;
        const cPool = [2, 3, 4, 5, 6, 7, 8, 9].filter(function (x) { return x !== tot1K; });
        const tot2K = rng.pick(cPool);
        const diff = Math.abs(tot1K - tot2K) * 1000;
        const winner = tot1K > tot2K ? pair[0] : pair[1];
        return {
          fp: 'u1_l2_excmp_' + a + '_' + b + '_' + tot2K,
          sourceTag: '사고력 심화',
          prompt: pair[0] + ko.j(pair[0], '은/는') + ' <b>1000원 지폐 ' + a + '장과 100원 동전 ' + (b * 10) + '개</b>, ' + pair[1] + ko.j(pair[1], '은/는') + ' <b>100원 동전 ' + (tot2K * 10) + '개</b>를 가지고 있습니다. 더 많이 가진 친구는 다른 친구보다 <b>얼마 더 많이</b> 가지고 있을까요?',
          visual: {
            type: 'info-table',
            headers: ['이름', '가진 돈'],
            rows: [
              [pair[0], '1000원 ' + a + '장, 100원 ' + (b * 10) + '개'],
              [pair[1], '100원 ' + (tot2K * 10) + '개']
            ]
          },
          inputType: 'keypad',
          answer: String(diff),
          answerDisplay: diff + '원 (' + winner + ')',
          answerUnit: '원',
          needsFormulaLine: true,
          hints: [
            '두 친구가 가진 돈을 각각 몇천 원으로 먼저 바꾸어 보세요.',
            pair[0] + ': ' + (a * 1000) + '원 + ' + (b * 1000) + '원 = ' + (tot1K * 1000) + '원 / ' + pair[1] + ': ' + (tot2K * 1000) + '원이에요.',
            (Math.max(tot1K, tot2K) * 1000) + '원은 ' + (Math.min(tot1K, tot2K) * 1000) + '원보다 ' + diff + '원 더 많아요!'
          ],
          explanation: ko.w(pair[0], '은/는') + ' ' + (tot1K * 1000) + '원, ' + ko.w(pair[1], '은/는') + ' ' + (tot2K * 1000) + '원이므로 ' + ko.w(winner, '이/가') + ' ' + diff + '원 더 많습니다.',
          parentTip: '모두 몇천 원 단위로 통일한 뒤 천의 자리 수의 차이를 구하면 2학년도 쉽게 풀 수 있어요.'
        };
      }
    },
    {
      id: 'u1_lv2_l3_base10_zero',
      lessonId: '2-2-u1-l3',
      level: 2,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng) {
        const zeroAt = rng.pick(['h', 't', 'o']);
        const th = rng.int(1, 5);
        const h = zeroAt === 'h' ? 0 : rng.int(1, 5);
        const t = zeroAt === 't' ? 0 : rng.int(1, 5);
        const o = zeroAt === 'o' ? 0 : rng.int(1, 5);
        const num = makeNum(th, h, t, o);
        return {
          fp: 'u1_l3_b10z_' + num,
          sourceTag: '수학익힘 유형',
          prompt: '수 모형이 나타내는 네 자리 수를 빈자리에 <b>0</b>을 빠뜨리지 않고 써 보세요.',
          visual: { type: 'base10-4digit', th: th, h: h, t: t, o: o },
          inputType: 'keypad',
          answer: String(num),
          answerDisplay: String(num) + ' (' + ko.readNumber(num) + ')',
          hints: [
            '모형이 없는 자리에는 반드시 0을 써야 네 자리 수가 돼요.',
            '1000이 ' + th + '개, 100이 ' + h + '개, 10이 ' + t + '개, 1이 ' + o + '개예요.',
            '숫자로 쓰면 ' + num + '이에요!'
          ],
          explanation: '없는 자리에 0을 넣어 쓰면 ' + num + '(' + ko.readNumber(num) + ')입니다.',
          parentTip: '모형이 비어 있는 칸을 건너뛰고 세 자리 수로 쓰지 않는지 확인해 주세요.'
        };
      }
    },
    {
      id: 'u1_lv1_l4_expanded_basic',
      lessonId: '2-2-u1-l4',
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng) {
        const th = rng.int(1, 9);
        const h = rng.int(1, 9);
        const t = rng.int(1, 9);
        const o = rng.int(1, 9);
        const num = makeNum(th, h, t, o);
        return {
          fp: 'u1_l4_expb_' + num,
          sourceTag: '교과서 기본',
          prompt: '각 자리의 값이 나타내는 수를 합하면 어떤 네 자리 수가 될까요?',
          visual: { type: 'formula-card', html: (th * 1000) + ' + ' + (h * 100) + ' + ' + (t * 10) + ' + ' + o + ' = <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(num),
          answerDisplay: String(num),
          hints: [
            '천의 자리, 백의 자리, 십의 자리, 일의 자리 숫자를 하나씩 모아 보세요.',
            '천=' + th + ', 백=' + h + ', 십=' + t + ', 일=' + o + '이에요.',
            '차례대로 쓰면 ' + num + '이에요!'
          ],
          explanation: (th * 1000) + ' + ' + (h * 100) + ' + ' + (t * 10) + ' + ' + o + ' = ' + num + '입니다.',
          parentTip: '전개된 자릿값을 하나의 네 자리 수로 모으는 가장 기본적인 자릿값 연습이에요.'
        };
      }
    },
    {
      id: 'u1_lv1_l5_step_one',
      lessonId: '2-2-u1-l5',
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng) {
        const step = rng.pick([1000, 100, 10, 1]);
        const th = step === 1000 ? rng.int(1, 7) : rng.int(1, 8);
        const h = step === 100 ? rng.int(1, 7) : rng.int(1, 8);
        const t = step === 10 ? rng.int(1, 7) : rng.int(1, 8);
        const o = step === 1 ? rng.int(1, 7) : rng.int(1, 8);
        const start = makeNum(th, h, t, o);
        const ans = start + step;
        return {
          fp: 'u1_l5_st1_' + start + '_' + step,
          sourceTag: '교과서 기본',
          prompt: '<b>' + start + '</b>에서 <b>' + step + '</b>씩 한 번 뛰어 센 수는 얼마인가요?',
          visual: { type: 'skip-train', items: [{ val: String(start) }, { blank: true }] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            step + '씩 뛰어 세면 어느 자리 숫자만 1 커질까요?',
            (step === 1000 ? '천' : step === 100 ? '백' : step === 10 ? '십' : '일') + '의 자리 숫자만 1 커져요!',
            start + '보다 ' + step + ' 큰 수는 ' + ans + '이에요!'
          ],
          explanation: start + '에서 ' + step + '씩 뛰어 세면 ' + ans + '입니다.',
          parentTip: '뛰어 세는 크기에 맞는 자릿수 하나만 1 올려 주는 기본 감각을 익혀 주세요.'
        };
      }
    },
    {
      id: 'u1_lv1_l6_pick_two',
      lessonId: '2-2-u1-l6',
      level: 1,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng) {
        const diffAt = rng.pick([0, 1]);
        const d1 = [rng.int(1, 8), rng.int(1, 8), rng.int(1, 9), rng.int(1, 9)];
        const d2 = d1.slice();
        d2[diffAt] = d1[diffAt] + 1;
        if (diffAt === 0) d2[1] = rng.int(0, 8);
        const a = makeNum(d1[0], d1[1], d1[2], d1[3]);
        const b = makeNum(d2[0], d2[1], d2[2], d2[3]);
        const askBig = rng.chance(0.55);
        const ans = askBig ? Math.max(a, b) : Math.min(a, b);
        const choices = rng.shuffle([String(a), String(b)]);
        return {
          fp: 'u1_l6_p2_' + a + '_' + b + '_' + askBig,
          sourceTag: '교과서 기본',
          prompt: '두 수 중에서 <b>더 ' + (askBig ? '큰' : '작은') + ' 수</b>를 고르세요.',
          visual: { type: 'formula-card', html: '<b>' + choices[0] + '</b> &nbsp;&nbsp;vs&nbsp;&nbsp; <b>' + choices[1] + '</b>' },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 천의 자리 숫자부터 비교해 보세요.',
            diffAt === 0 ? '천의 자리 숫자가 큰 쪽이 더 큰 수예요!' : '천의 자리가 같으니 백의 자리 숫자를 비교해 보세요!',
            '더 ' + (askBig ? '큰' : '작은') + ' 수는 ' + ans + '이에요!'
          ],
          explanation: (diffAt === 0 ? '천의 자리' : '백의 자리') + ' 숫자를 비교하면 더 ' + (askBig ? '큰' : '작은') + ' 수는 ' + ans + '입니다.',
          parentTip: '네 자리 수 크기 비교는 언제나 가장 왼쪽(천의 자리)부터 시작합니다.'
        };
      }
    },
    {
      id: 'u1_lv1_l6_place_cmp',
      lessonId: '2-2-u1-l6',
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng) {
        const th1 = rng.int(1, 9);
        const th2 = rng.pick([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (x) { return x !== th1; }));
        const a = makeNum(th1, rng.int(0, 9), rng.int(0, 9), rng.int(0, 9));
        const b = makeNum(th2, rng.int(0, 9), rng.int(0, 9), rng.int(0, 9));
        const ans = a > b ? '>' : '<';
        return {
          fp: 'u1_l6_pcmp_' + a + '_' + b,
          sourceTag: '교과서 기본',
          prompt: '천의 자리 숫자를 비교하여 ○ 안에 <b>&gt;</b>, <b>=</b>, <b>&lt;</b>를 넣으세요.',
          visual: { type: 'compare-box', left: String(a), right: String(b) },
          inputType: 'compare',
          choices: ['>', '=', '<'],
          answer: ans,
          answerDisplay: a + ' ' + ans + ' ' + b,
          hints: [
            '두 수의 맨 앞(천의 자리) 숫자만 먼저 보세요: ' + th1 + '과 ' + th2 + '!',
            th1 + ' ' + ans + ' ' + th2 + '이에요.',
            '따라서 ' + a + ' ' + ans + ' ' + b + '예요!'
          ],
          explanation: '천의 자리 숫자를 비교하면 ' + th1 + ' ' + ans + ' ' + th2 + '이므로 ' + a + ' ' + ans + ' ' + b + '입니다.',
          parentTip: '입이 큰 쪽(>)이 더 큰 수를 향한다고 알려 주면 부등호 방향을 쉽게 기억해요.'
        };
      }
    },
    {
      id: 'u1_lv3_l6_three_friends',
      lessonId: '2-2-u1-l6',
      level: 3,
      drillEligible: false,
      layoutWidth: 'full',
      printWeight: 2.3,
      generate: function (rng) {
        const friends = rng.sample(NAMES, 4);
        const baseTh = rng.int(2, 7);
        const vals = [
          baseTh * 1000 + rng.int(1, 2) * 100 + rng.int(1, 9) * 10 + rng.int(1, 9),
          baseTh * 1000 + rng.int(4, 5) * 100 + rng.int(0, 9) * 10 + rng.int(0, 9),
          baseTh * 1000 + rng.int(7, 9) * 100 + rng.int(0, 4) * 10 + rng.int(0, 9),
          (baseTh + 1) * 1000 + rng.int(0, 2) * 100 + rng.int(1, 8) * 10 + rng.int(1, 9)
        ];
        const ord = rng.shuffle([0, 1, 2, 3]);
        const pairs = ord.map(function (i, idx) { return { name: friends[idx], val: vals[i] }; });
        const sorted = pairs.slice().sort(function (a, b) { return b.val - a.val; });
        const askRank = rng.pick(['first', 'second', 'fourth']);
        const target = askRank === 'first' ? sorted[0] : askRank === 'second' ? sorted[1] : sorted[3];
        const rankLabel = askRank === 'first' ? '가장 많이 걸은 친구' : askRank === 'second' ? '두 번째로 많이 걸은 친구' : '가장 적게 걸은 친구';
        return {
          fp: 'u1_l6_4f_' + vals.join('_') + '_' + askRank,
          sourceTag: '응용 문장제',
          prompt: '네 친구가 오늘 걸은 걸음 수입니다. <b>' + rankLabel + '</b>는 누구인가요?',
          visual: {
            type: 'info-table',
            headers: ['이름', pairs[0].name, pairs[1].name, pairs[2].name, pairs[3].name],
            rows: [['걸음 수(보)', String(pairs[0].val), String(pairs[1].val), String(pairs[2].val), String(pairs[3].val)]]
          },
          inputType: 'choice',
          choices: pairs.map(function (p) { return p.name; }),
          answer: target.name,
          answerDisplay: target.name + ' (' + target.val + '보)',
          hints: [
            '네 수의 천의 자리와 백의 자리를 차례대로 비교해 보세요.',
            '큰 수부터 나열하면 ' + sorted.map(function (p) { return p.name + '(' + p.val + ')'; }).join(' > ') + '이에요.',
            rankLabel + '는 ' + ko.w(target.name, '이에요/예요') + '!'
          ],
          explanation: '큰 수부터 차례로 쓰면 ' + sorted.map(function (p) { return p.val + '(' + p.name + ')'; }).join(' > ') + '이므로 ' + rankLabel + '는 ' + target.name + '입니다.',
          parentTip: '네 수의 순서를 매길 때 표 위에 ①, ②, ③, ④ 번호를 먼저 적어 두고 문제를 읽으면 실수가 없어요.'
        };
      }
    },
    {
      id: 'u1_lv3_l6_between_pick',
      lessonId: '2-2-u1-l6',
      level: 3,
      drillEligible: false,
      layoutWidth: 'half',
      printWeight: 2.0,
      generate: function (rng) {
        const th = rng.int(2, 7);
        const h = rng.int(2, 6);
        const lo = th * 1000 + h * 100 + 40;
        const hi = th * 1000 + (h + 1) * 100 + 20;
        const right = th * 1000 + h * 100 + rng.int(5, 9) * 10 + rng.int(1, 9);
        const w1 = th * 1000 + h * 100 + rng.int(0, 3) * 10 + rng.int(1, 9);
        const w2 = th * 1000 + (h + 1) * 100 + rng.int(3, 8) * 10 + rng.int(1, 9);
        const w3 = (th - 1) * 1000 + 990;
        const choices = rng.shuffle([String(right), String(w1), String(w2), String(w3)]);
        return {
          fp: 'u1_l6_btw_' + lo + '_' + hi + '_' + right,
          sourceTag: '응용 추론',
          prompt: '<b>' + lo + '</b>보다 크고 <b>' + hi + '</b>보다 작은 수는 어느 것인가요?',
          visual: {
            type: 'number-line',
            ticks: [
              { label: String(lo), highlight: true },
              { blank: true, placeholder: '?' },
              { label: String(hi), highlight: true }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(right),
          answerDisplay: String(right),
          hints: [
            '먼저 ' + lo + '보다 작은 수들을 지워 보세요.',
            '다음으로 ' + hi + '보다 큰 수들을 지워 보세요.',
            '두 수 사이에 들어가는 수는 ' + right + '이에요!'
          ],
          explanation: lo + ' < ' + right + ' < ' + hi + '이므로 조건을 만족하는 수는 ' + right + '입니다.',
          parentTip: '‘~보다 크고 ~보다 작은 수’는 두 조건을 하나씩 지워 나가는 소거법으로 연습해 주세요.'
        };
      }
    }
    ,
    /* ======================== 교과서 원형 · 5종 입력 보강 (12종) ======================== */
    {
      id: 'u1_lv2_l1_chart1000_rule',
      lessonIds: ['2-2-u1-l1'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const start = rng.pick([770, 780, 790]);
        const r0 = [start, start + 10, start + 20];
        const r1 = [start + 100, start + 110, start + 120];
        const r2 = [start + 200, start + 210, start + 220];
        const askRow = rng.pick([1, 2]);
        const askCol = rng.pick([1, 2]);
        const grid = [r0.map(String), r1.map(String), r2.map(String)];
        const ans = grid[askRow][askCol];
        grid[askRow][askCol] = '□';
        return {
          fp: 'u1_ch1000_' + start + '_' + askRow + '_' + askCol,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l1',
          sourceTag: '교과서 원형 · 수 배열표',
          prompt: '수 배열표의 규칙(→ +10, ↓ +100)을 보고 <b>□</b> 안에 알맞은 수를 써넣으세요.',
          visual: { type: 'skip-grid-2d', hintRow: '10씩 커짐', hintCol: '100씩 커짐', grid: grid },
          inputType: 'keypad',
          answer: ans,
          answerDisplay: ans,
          hints: [
            '오른쪽으로 한 칸 갈 때마다 10씩 커져요.',
            '아래쪽으로 한 칸 내려갈 때마다 100씩 커져요.',
            '□ 자리에 알맞은 수는 ' + ko.w(ans, '이에요/예요') + '!'
          ],
          explanation: '수 배열표에서 오른쪽으로 10씩, 아래로 100씩 커지므로 □ = ' + ans + '입니다.',
          parentTip: '990에서 오른쪽으로 10 커지거나 900에서 아래로 100 커지면 1000이 되는 규칙을 익혀 보세요.'
        };
      }
    },
    {
      id: 'u1_lv2_l2_gift_budget',
      lessonIds: ['2-2-u1-l2'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const cases = [
          { target: 5000, ans: '공책 + 색연필', items: [{ name: '공책', icon: 'book', price: '2000원' }, { name: '색연필', icon: 'crayon', price: '3000원' }, { name: '필통', icon: 'pencil', price: '4000원' }, { name: '지우개', icon: 'eraser', price: '1000원' }], wrongs: ['필통 + 지우개', '색연필 + 지우개', '공책 + 필통'], okPair: ['공책', '색연필'], sumTxt: '2000 + 3000 = 5000' },
          { target: 7000, ans: '가방 + 필통', items: [{ name: '가방', icon: 'book', price: '5000원' }, { name: '필통', icon: 'pencil', price: '2000원' }, { name: '색연필', icon: 'crayon', price: '3000원' }, { name: '지우개', icon: 'eraser', price: '1000원' }], wrongs: ['가방 + 색연필', '필통 + 색연필', '가방 + 지우개'], okPair: ['가방', '필통'], sumTxt: '5000 + 2000 = 7000' },
          { target: 9000, ans: '축구공 + 책', items: [{ name: '축구공', icon: 'ball', price: '6000원' }, { name: '책', icon: 'book', price: '3000원' }, { name: '색연필', icon: 'crayon', price: '2000원' }, { name: '필통', icon: 'pencil', price: '4000원' }], wrongs: ['축구공 + 색연필', '책 + 필통', '축구공 + 필통'], okPair: ['축구공', '책'], sumTxt: '6000 + 3000 = 9000' }
        ];
        const sc = rng.pick(cases);
        const choices = rng.shuffle([sc.ans].concat(sc.wrongs));
        return {
          fp: 'u1_gb_' + sc.target,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l2',
          sourceTag: '교과서 원형 · 몇천 원 예산',
          prompt: '<b>' + sc.target + '원</b>으로 가격표에서 서로 다른 학용품 2개를 <b>남김없이 딱 맞게</b> 살 수 있는 조합을 고르세요.',
          visual: { type: 'shop-menu', title: '학용품 가격표', items: sc.items },
          inputType: 'choice',
          choices: choices,
          answer: sc.ans,
          answerDisplay: sc.ans + ' (' + sc.target + '원)',
          hints: [
            '두 물건의 값을 더해 ' + sc.target + '원이 되는 짝을 찾아보세요.',
            sc.sumTxt + '원이에요!'
          ],
          explanation: ko.w(sc.okPair[0], '과/와') + ' ' + ko.w(sc.okPair[1], '을/를') + ' 사면 ' + sc.sumTxt + '원으로 딱 맞습니다.',
          parentTip: '몇천 원짜리 물건 값을 천 단위로 더하며 양감을 길러 주세요.'
        };
      }
    },
    {
      id: 'u1_lv2_l2_split_1000_100',
      lessonIds: ['2-2-u1-l2'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const totalK = rng.int(3, 9);
        const partK = rng.int(1, totalK - 1);
        const remK = totalK - partK;
        const ans = remK * 10;
        const total = totalK * 1000;
        return {
          fp: 'u1_sp1000_' + totalK + '_' + partK,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l2',
          sourceTag: '교과서 원형 · 모형 가르기',
          prompt: '<b>' + ko.w(total, '을/를') + '</b> 1000 모형 <b>' + partK + '개</b>와 100 모형 <b>□개</b>로 나타내려 합니다. □ 안에 알맞은 수를 써넣으세요.',
          visual: { type: 'formula-card', html: '<b>' + total + ' = 1000이 ' + partK + '개, 100이</b> <span class="inline-blank sm"></span> <b>개</b>' },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: [
            '1000 모형 1개는 100 모형 10개와 같아요.',
            '남은 ' + (remK * 1000) + '은 100 모형 ' + ans + '개예요!'
          ],
          explanation: total + '에서 1000 모형 ' + partK + '개(' + (partK * 1000) + ')를 빼면 ' + (remK * 1000) + '이 남고, 100이 10개면 1000이므로 100 모형 ' + ans + '개입니다.',
          parentTip: '몇천을 1000 모형과 100 모형으로 유연하게 바꾸는 연습입니다.'
        };
      }
    },
    {
      id: 'u1_lv1_b10_parts_4slot',
      lessonIds: ['2-2-u1-l3', '2-2-u1-l7'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const th = rng.int(1, 4);
        const h = rng.int(0, 4);
        const t = rng.int(1, 4);
        const o = rng.int(1, 4);
        const num = makeNum(th, h, t, o);
        return {
          fp: 'u1_b10s4_' + num,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l3',
          sourceTag: '교과서 원형 · 수 모형 개수',
          prompt: '수 모형 그림을 보고 <b>천·백·십·일 모형</b>이 각각 몇 개인지 빈칸에 써넣으세요.',
          visual: { type: 'base10-4digit', th: th, h: h, t: t, o: o },
          inputType: 'multi-slot',
          slots: [
            { id: 'th', label: '천 모형', maxLen: 2 },
            { id: 'h', label: '백 모형', maxLen: 2 },
            { id: 't', label: '십 모형', maxLen: 2 },
            { id: 'o', label: '일 모형', maxLen: 2 }
          ],
          answer: [String(th), String(h), String(t), String(o)],
          answerDisplay: '천 ' + th + ', 백 ' + h + ', 십 ' + t + ', 일 ' + o,
          hints: [
            '모양별 칸을 왼쪽(1000 모형)부터 차례로 세어 보세요.',
            '없는 모형 칸에는 0을 적어요!'
          ],
          explanation: num + '은 1000 모형 ' + th + '개, 100 모형 ' + h + '개, 10 모형 ' + t + '개, 1 모형 ' + o + '개입니다.',
          parentTip: '네 자리 수 모형을 보며 각 자리 숫자를 동시에 써 보는 연습입니다.'
        };
      }
    },
    {
      id: 'u1_lv2_l3_read_start_end',
      lessonIds: ['2-2-u1-l3'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const th = rng.int(2, 8);
        const h = rng.int(1, 9);
        const t = rng.int(1, 9);
        const o = rng.int(1, 9);
        const dko = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
        const startWord = dko[th] + '천';
        const endWord = dko[o];
        const ans = makeNum(th, h, t, o);
        const otherTh = th < 8 ? th + 1 : th - 1;
        const otherO = o < 9 ? o + 1 : o - 1;
        const w1 = makeNum(otherTh, h, t, o);
        const w2 = makeNum(th, h, t, otherO);
        const w3 = makeNum(otherTh, h, t, otherO);
        const choices = rng.shuffle([String(ans), String(w1), String(w2), String(w3)]);
        return {
          fp: 'u1_rse_' + ans,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l3',
          sourceTag: '교과서 원형 · 조건으로 수 찾기',
          prompt: '다음 단서를 만족하는 네 자리 수는 어느 것인가요?',
          visual: {
            type: 'clue-box',
            title: '읽기 단서',
            clues: [
              '소리로 읽으면 <b>‘' + startWord + '’</b>으로 시작합니다.',
              '소리로 읽으면 <b>‘' + endWord + '’</b>' + ko.j(endWord, '으로/로') + ' 끝납니다.'
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: ans + ' (' + ko.readNumber(ans) + ')',
          hints: [
            '‘' + startWord + '’으로 시작하려면 천의 자리 숫자가 ' + ko.w(th, '이에요/예요') + '!',
            '‘' + endWord + '’' + ko.j(endWord, '으로/로') + ' 끝나려면 일의 자리 숫자가 ' + ko.w(o, '이에요/예요') + '.'
          ],
          explanation: ko.readNumber(ans) + ko.j(ko.readNumber(ans), '은/는') + ' ‘' + startWord + '’으로 시작하고 ‘' + endWord + '’' + ko.j(endWord, '으로/로') + ' 끝나는 ' + ans + '입니다.',
          parentTip: '소리로 읽은 앞말·끝말을 천의 자리·일의 자리와 연결해 찾는 문제입니다.'
        };
      }
    },
    {
      id: 'u1_lv2_expand_3slots',
      lessonIds: ['2-2-u1-l4', '2-2-u1-l7'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const th = rng.int(2, 9);
        const zeroAt = rng.pick(['h', 't', 'o']);
        const h = zeroAt === 'h' ? 0 : rng.int(1, 9);
        const t = zeroAt === 't' ? 0 : rng.int(1, 9);
        const o = zeroAt === 'o' ? 0 : rng.int(1, 9);
        const num = makeNum(th, h, t, o);
        return {
          fp: 'u1_exp3_' + num,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l4',
          sourceTag: '교과서 원형 · 자릿값 전개',
          prompt: '<b>' + ko.w(num, '을/를') + '</b> 각 자리의 숫자가 나타내는 값의 합으로 나타내어 빈칸 3개를 채우세요.',
          visual: { type: 'formula-card', html: '<b>' + num + ' = ' + (th * 1000) + ' +</b> <span class="inline-blank sm"></span> <b>+</b> <span class="inline-blank sm"></span> <b>+</b> <span class="inline-blank sm"></span>' },
          inputType: 'multi-slot',
          slots: [
            { id: 'h', label: '백의 자리', maxLen: 3 },
            { id: 't', label: '십의 자리', maxLen: 2 },
            { id: 'o', label: '일의 자리', maxLen: 1 }
          ],
          answer: [String(h * 100), String(t * 10), String(o)],
          answerDisplay: (h * 100) + ', ' + (t * 10) + ', ' + o,
          hints: [
            '0이 있는 자리는 나타내는 값도 0이에요!',
            '백=' + (h * 100) + ', 십=' + (t * 10) + ', 일=' + o + '을 차례로 적어 보세요.'
          ],
          explanation: num + ' = ' + (th * 1000) + ' + ' + (h * 100) + ' + ' + (t * 10) + ' + ' + o + '입니다.',
          parentTip: '0이 포함된 네 자리 수도 빠뜨리지 않고 각 자리 값을 쓰는 연습입니다.'
        };
      }
    },
    {
      id: 'u1_lv2_zero_place_all_chip',
      lessonIds: ['2-2-u1-l4', '2-2-u1-l7'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const labels = ['가', '나', '다', '라'];
        const target = rng.pick([
          { place: '백의 자리', ok: [rng.int(2, 5) * 1000 + rng.int(2, 7) * 10 + rng.int(1, 9), rng.int(6, 9) * 1000 + rng.int(2, 8) * 10 + rng.int(1, 9)], no: [rng.int(2, 5) * 1000 + rng.int(1, 9) * 100 + rng.int(1, 9), rng.int(6, 9) * 1000 + rng.int(1, 9) * 100 + rng.int(1, 9) * 10] },
          { place: '십의 자리', ok: [rng.int(2, 5) * 1000 + rng.int(1, 9) * 100 + rng.int(1, 9), rng.int(6, 9) * 1000 + rng.int(1, 9) * 100 + rng.int(1, 9)], no: [rng.int(2, 5) * 1000 + rng.int(2, 8) * 10 + rng.int(1, 9), rng.int(6, 9) * 1000 + rng.int(1, 9) * 100 + rng.int(2, 8) * 10] }
        ]);
        const items = rng.shuffle([
          { val: target.ok[0], text: String(target.ok[0]), isOk: true },
          { val: target.ok[1], text: ko.readNumber(target.ok[1]), isOk: true },
          { val: target.no[0], text: String(target.no[0]), isOk: false },
          { val: target.no[1], text: ko.readNumber(target.no[1]), isOk: false }
        ]);
        const hits = [];
        const clues = items.map(function (it, i) {
          if (it.isOk) hits.push(labels[i]);
          return '<b>' + labels[i] + '</b>: ' + it.text;
        });
        const ans = hits.join(' ');
        const accepts = makePermAccepts(hits, ' ');
        return {
          fp: 'u1_zpchip_' + target.place + '_' + items.map(function (x) { return x.val; }).join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l4',
          sourceTag: '교과서 원형 · 모두 고르기',
          prompt: '다음 중에서 <b>' + target.place + ' 숫자가 0인 수</b>를 <b>모두</b> 찾아 기호를 눌러 나타내세요.',
          visual: { type: 'clue-box', title: '네 가지 수', clues: clues },
          inputType: 'chip-pad',
          chips: labels.slice(),
          chipSeparator: ' ',
          answer: ans,
          acceptAnswers: accepts,
          answerDisplay: hits.join(', '),
          hints: [
            '한글로 쓰인 수를 먼저 네 자리 숫자로 바꾸어 적어 보세요.',
            target.place + '가 비어 있는(0인) 수는 모두 ' + hits.length + '개예요!'
          ],
          explanation: items.map(function (it, i) { return labels[i] + '(' + it.val + ')'; }).join(', ') + ' 중 ' + target.place + '가 0인 수는 ' + hits.join(', ') + '입니다.',
          parentTip: '한글 수 읽기와 숫자 표기를 오가며 0이 들어가는 자리를 확인하는 문제입니다.'
        };
      }
    },
    {
      id: 'u1_lv1_l5_find_skip_step',
      lessonIds: ['2-2-u1-l5'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const step = rng.pick([1000, 100, 10, 1]);
        const start = step === 1000
          ? rng.int(1, 5) * 1000 + rng.int(1, 9) * 100 + rng.int(1, 9) * 10
          : rng.int(2, 7) * 1000 + rng.int(1, 5) * 100 + rng.int(1, 5) * 10 + rng.int(1, 4);
        const seq = [start, start + step, start + step * 2, start + step * 3];
        const ans = step + '씩';
        const choices = rng.shuffle(['1000씩', '100씩', '10씩', '1씩']);
        return {
          fp: 'u1_fss_' + start + '_' + step,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l5',
          sourceTag: '교과서 원형 · 규칙 찾기',
          prompt: '다음 수 배열은 <b>몇씩</b> 뛰어 세었나요?',
          visual: { type: 'skip-train', items: seq.map(function (v) { return { val: String(v) }; }) },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '어느 자리의 숫자가 1씩 커지는지 살펴보세요!',
            seq[0] + ' → ' + ko.w(seq[1], '으로/로') + ' 바뀌며 ' + (step === 1000 ? '천' : step === 100 ? '백' : step === 10 ? '십' : '일') + '의 자리가 1 커졌어요.'
          ],
          explanation: '이웃한 두 수의 차가 ' + ko.w(step, '으로/로') + ' ' + ans + ' 뛰어 세었습니다.',
          parentTip: '변하는 자리(천·백·십·일)를 보고 뛰어 센 단위를 바로 찾는 연습입니다.'
        };
      }
    },
    {
      id: 'u1_lv2_skip_2blanks_4d',
      lessonIds: ['2-2-u1-l5'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const backward = rng.bool();
        const step = rng.pick([10, 100]);
        const th = rng.int(3, 8);
        const start = backward
          ? (step === 100 ? th * 1000 + 250 : th * 1000 + 20)
          : (step === 100 ? th * 1000 + 850 : th * 1000 + 980);
        const d = backward ? -step : step;
        const seq = [0, 1, 2, 3, 4].map(function (i) { return start + i * d; });
        const b1 = 2, b2 = 4;
        return {
          fp: 'u1_s2b4_' + start + '_' + d,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l5',
          sourceTag: '교과서 원형 · 2칸 뛰어 세기',
          prompt: '<b>' + step + '씩 ' + (backward ? '거꾸로 ' : '') + '</b>뛰어 세었습니다. ㉠, ㉡에 알맞은 수를 차례로 써넣으세요.',
          visual: {
            type: 'skip-train',
            items: seq.map(function (v, i) {
              if (i === b1) return { val: '㉠', blank: true };
              if (i === b2) return { val: '㉡', blank: true };
              return { val: String(v) };
            })
          },
          inputType: 'multi-slot',
          slots: [
            { id: 's1', label: '㉠', maxLen: 4 },
            { id: 's2', label: '㉡', maxLen: 4 }
          ],
          answer: [String(seq[b1]), String(seq[b2])],
          answerDisplay: '㉠ ' + seq[b1] + ', ㉡ ' + seq[b2],
          hints: [
            step + '씩 ' + (backward ? '작아지는' : '커지는') + ' 규칙이에요.',
            '㉠ = ' + seq[b1] + ', ㉡ = ' + ko.w(seq[b2], '이에요/예요') + '!'
          ],
          explanation: step + '씩 ' + (backward ? '거꾸로 ' : '') + '세면 ' + seq.join(' → ') + '이므로 ㉠=' + seq[b1] + ', ㉡=' + seq[b2] + '입니다.',
          parentTip: '천의 자리가 바뀌는 경계에서 2칸을 연속으로 채우며 자리 올림·내림을 익혀 보세요.'
        };
      }
    },
    {
      id: 'u1_lv2_saving_3months_slot',
      lessonIds: ['2-2-u1-l5', '2-2-u1-l7'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const start = rng.pick([1500, 2000, 2500, 3200, 4000]);
        const m10 = start + 1000;
        const m11 = start + 2000;
        const m12 = start + 3000;
        return {
          fp: 'u1_sav3_' + start,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l5',
          sourceTag: '교과서 원형 · 저금 통장',
          prompt: name + ko.j(name, '이/가') + ' 매달 <b>1000원씩</b> 저금했습니다. 10월, 11월, 12월에 모은 돈을 차례로 써넣으세요.',
          visual: {
            type: 'info-table',
            headers: ['달', '9월', '10월', '11월', '12월'],
            rows: [['모은 돈(원)', String(start), '□', '□', '□']]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'm10', label: '10월(원)', maxLen: 4 },
            { id: 'm11', label: '11월(원)', maxLen: 4 },
            { id: 'm12', label: '12월(원)', maxLen: 4 }
          ],
          answer: [String(m10), String(m11), String(m12)],
          answerDisplay: m10 + '원, ' + m11 + '원, ' + m12 + '원',
          hints: [
            '매달 1000원씩 늘어나므로 천의 자리 숫자만 1씩 커져요!',
            start + ' → ' + m10 + ' → ' + m11 + ' → ' + m12
          ],
          explanation: '매달 1000원씩 더 모이므로 10월 ' + m10 + '원, 11월 ' + m11 + '원, 12월 ' + m12 + '원입니다.',
          parentTip: '실생활 저금 통장 기록으로 1000씩 뛰어 세기를 재미있게 연습해 보세요.'
        };
      }
    },
    {
      id: 'u1_lv2_l6_compare_dialogue',
      lessonIds: ['2-2-u1-l6'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const names = rng.sample(NAMES, 4);
        const okIdx = rng.int(0, 3);
        const ans = names[okIdx];
        const okLine = '자리 수가 같으면 천의 자리부터 차례로 비교해. 천의 자리가 같으면 백의 자리를 비교하면 돼!';
        const badLines = [
          '항상 일의 자리 숫자가 큰 수가 더 큰 수야.',
          '자리 수와 상관없이 맨 앞 숫자만 크면 더 큰 수야.',
          '백의 자리 숫자가 다르면 천의 자리는 안 봐도 돼.'
        ];
        const clues = names.map(function (nm, i) {
          return '<b>' + nm + '</b>: “' + (i === okIdx ? okLine : badLines.pop()) + '”';
        });
        return {
          fp: 'u1_cmpdlg_' + okIdx + '_' + names.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
          sourceTag: '교과서 원형 · 비교 대화',
          prompt: '네 자리 수의 크기를 비교하는 방법에 대해 <b>바르게 말한 친구</b>는 누구인가요?',
          visual: { type: 'clue-box', title: '친구들의 설명', clues: clues },
          inputType: 'choice',
          choices: rng.shuffle(names.slice()),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '두 네 자리 수를 비교할 때는 먼저 자리 수, 그다음 높은 자리(천 → 백 → 십 → 일)부터 비교해요.',
            ans + ko.j(ans, '이/가') + ' 바르게 설명했어요!'
          ],
          explanation: '네 자리 수의 크기는 자리 수를 확인한 뒤 천의 자리 → 백의 자리 → 십의 자리 → 일의 자리 순서로 비교합니다. 따라서 ' + ans + ko.j(ans, '이/가') + ' 맞습니다.',
          parentTip: '크기 비교 원리를 말로 설명하는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u1_lv3_ineq_all_digits_chip',
      lessonIds: ['2-2-u1-l6', '2-2-u1-l7'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const useLow = rng.bool();
        let leftHTML, valid, h;
        const t = rng.int(1, 5);
        const o = rng.int(1, 8);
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
        const ans = valid.join(' ');
        const accepts = makePermAccepts(valid, ' ');
        return {
          fp: 'u1_ineqchip_' + leftHTML,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
          sourceTag: '교과서 원형 · 부등식 모두 고르기',
          prompt: '크기 비교가 참이 되도록 □ 안에 들어갈 수 있는 숫자(1~9)를 <b>모두</b> 눌러 나타내세요.',
          visual: { type: 'formula-card', html: leftHTML },
          inputType: 'chip-pad',
          chips: ['1', '2', '3', '4', '5', '6', '7', '8', '9'],
          chipSeparator: ' ',
          answer: ans,
          acceptAnswers: accepts,
          answerDisplay: valid.join(', '),
          hints: [
            '천의 자리 숫자가 같은 경우 백의 자리를 비교해 경계 숫자가 되는지 꼭 확인해 보세요!',
            '가능한 숫자는 ' + valid.join(', ') + ' (' + valid.length + '개)예요!'
          ],
          explanation: '조건을 만족하는 숫자는 ' + valid.join(', ') + ko.j(valid[valid.length - 1], '으로/로') + ' 모두 ' + valid.length + '개입니다.',
          parentTip: '1~9 중 부등식을 참으로 만드는 모든 숫자를 직접 대입해 찾는 사고력 문제입니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-2-u1', templates);
})(window);
