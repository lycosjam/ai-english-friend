/* =========================================================
   grades/g2/bank-2-1-u3.js · 2학년 1학기 3단원 [덧셈과 뺄셈] 문제은행
   - 2022 개정 2-1 교과서(60~89쪽) & 수학익힘(33~52쪽) 100% 준수
   - 7개 전 차시 × 4단계(개념·유형·응용·심화) 완전 커버 · 34종 파라미터 템플릿
   - 선행 금지: 세 자리 세로셈 받아올림, ×·÷ 기호 절대 금지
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

  const templates = [
    /* ======================== LV.1 개념문제 (8종) ======================== */
    {
      id: 'u21_3_lv1_add_carry_1',
      lessonIds: ['2-1-u3-l1'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a1 = rng.int(4, 9);
        const b1 = rng.int(10 - a1, 9);
        const a10 = rng.int(1, 5);
        const b10 = rng.int(1, 3);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a + b;
        return {
          fp: 'u21_3_ac1_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l1',
          sourceTag: '교과서 개념',
          prompt: '받아올림에 주의하여 세로셈을 계산해 보세요.',
          speechText: a + ' 더하기 ' + b + '는 얼마인가요?',
          visual: { type: 'vertical-calc', op: '+', a: a, b: b },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['일의 자리부터 더해요: ' + a1 + ' + ' + b1 + ' = ' + (a1 + b1) + ' (10을 십의 자리로 받아올림!)', '십의 자리: ' + a10 + ' + ' + b10 + ' + 1 = ' + (a10 + b10 + 1), a + ' + ' + b + ' = ' + ans + '이에요!'],
          explanation: '일의 자리 ' + a1 + '+' + b1 + '=' + (a1 + b1) + '(1 올림), 십의 자리 ' + a10 + '+' + b10 + '+1=' + (a10 + b10 + 1) + '이므로 ' + ans + '입니다.',
          parentTip: '받아올림한 작은 1을 십의 자리 위에 꼭 적고 함께 더하는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv1_add_horiz_1',
      lessonIds: ['2-1-u3-l1'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a1 = rng.int(5, 9);
        const b1 = rng.int(10 - a1, 9);
        const a10 = rng.int(2, 5);
        const b10 = rng.int(1, 3);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a + b;
        return {
          fp: 'u21_3_ach_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l1',
          sourceTag: '교과서 개념',
          prompt: '가로셈을 계산해 보세요.',
          speechText: a + ' 더하기 ' + b + '는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '일의 자리끼리 더하면 ' + a1 + ' + ' + b1 + ' = ' + (a1 + b1) + '이에요.',
            '십의 자리끼리 더하면 ' + (a10 * 10) + ' + ' + (b10 * 10) + ' = ' + ((a10 + b10) * 10) + '이에요.',
            ((a10 + b10) * 10) + ' + ' + (a1 + b1) + ' = ' + ans + '이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + ans + '입니다.',
          parentTip: '가로셈에서도 일의 자리끼리, 십의 자리끼리 짝지어 더하는 연습을 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv1_add_over100',
      lessonIds: ['2-1-u3-l2'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a10 = rng.int(5, 8);
        const b10 = rng.int(5, 8);
        const a1 = rng.int(4, 9);
        const b1 = rng.int(10 - a1, 9);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a + b;
        return {
          fp: 'u21_3_ac2_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l2',
          sourceTag: '교과서 개념',
          prompt: '합이 100이 넘는 덧셈을 계산해 보세요.',
          speechText: a + ' 더하기 ' + b + '는 얼마인가요?',
          visual: { type: 'vertical-calc', op: '+', a: a, b: b },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['일의 자리: ' + a1 + ' + ' + b1 + ' = ' + (a1 + b1) + ' (십의 자리로 1 올림)', '십의 자리: ' + a10 + ' + ' + b10 + ' + 1 = ' + (a10 + b10 + 1) + ' (백의 자리로 1 올림!)', a + ' + ' + b + ' = ' + ans + '이에요!'],
          explanation: a + ' + ' + b + ' = ' + ans + '입니다.',
          parentTip: '십의 자리 합이 10을 넘으면 백의 자리가 생겨 세 자리 수가 된다는 점을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv1_sub_borrow_1',
      lessonIds: ['2-1-u3-l3', '2-1-u3-l4'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a1 = rng.int(0, 6);
        const b1 = rng.int(a1 + 1, 9);
        const b10 = rng.int(1, 5);
        const a10 = rng.int(b10 + 1, 9);
        const a = a10 * 10 + a1;
        const b = b10 * 10 + b1;
        const ans = a - b;
        return {
          fp: 'u21_3_sb1_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l3',
          sourceTag: '교과서 개념',
          prompt: '받아내림에 주의하여 세로셈을 계산해 보세요.',
          speechText: a + ' 빼기 ' + b + '는 얼마인가요?',
          visual: { type: 'vertical-calc', op: '−', a: a, b: b },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['일의 자리 ' + a1 + '에서 ' + b1 + '을 뺄 수 없어요. 십의 자리에서 10을 빌려와요!', '일의 자리: ' + (10 + a1) + ' − ' + b1 + ' = ' + (10 + a1 - b1), '십의 자리: ' + (a10 - 1) + ' − ' + b10 + ' = ' + (a10 - 1 - b10) + ' → ' + ans + '!'],
          explanation: '십의 자리에서 10을 받아내림하여 계산하면 ' + a + ' − ' + b + ' = ' + ans + '입니다.',
          parentTip: '십의 자리 숫자에 빗금을 긋고 1 작아진 수(' + (a10 - 1) + ')를 위에 적어 두고 빼게 하세요.'
        };
      }
    },
    {
      id: 'u21_3_lv1_sub_tens_round',
      lessonIds: ['2-1-u3-l4'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a = rng.int(4, 9) * 10;
        const b = rng.int(1, a / 10 - 1) * 10 + rng.int(2, 9);
        const ans = a - b;
        return {
          fp: 'u21_3_sbr_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l4',
          sourceTag: '교과서 개념',
          prompt: '몇십에서 두 자리 수를 빼 보세요.',
          speechText: a + ' 빼기 ' + b + '는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [b + '을 ' + (Math.floor(b / 10) * 10) + '과 ' + (b % 10) + '으로 갈라 차례로 빼 보세요!', a + ' − ' + (Math.floor(b / 10) * 10) + ' = ' + (a - Math.floor(b / 10) * 10), (a - Math.floor(b / 10) * 10) + ' − ' + (b % 10) + ' = ' + ans + '이에요!'],
          explanation: a + ' − ' + b + ' = ' + ans + '입니다.',
          parentTip: '‘몇십 − 두 자리 수’는 10의 자리 먼저 빼고 남은 1의 자리를 빼는 가르기 암산에도 아주 좋습니다.'
        };
      }
    },
    {
      id: 'u21_3_lv1_three_nums',
      lessonIds: ['2-1-u3-l5'],
      level: 1,
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const mode = rng.pick(['++', '+-', '-+']);
        let a, b, c, mid, ans, expr;
        if (mode === '++') {
          a = rng.int(12, 34); b = rng.int(12, 29); c = rng.int(11, 25);
          mid = a + b; ans = mid + c; expr = a + ' + ' + b + ' + ' + c;
        } else if (mode === '+-') {
          a = rng.int(18, 38); b = rng.int(15, 29); c = rng.int(12, 24);
          mid = a + b; ans = mid - c; expr = a + ' + ' + b + ' − ' + c;
        } else {
          a = rng.int(45, 78); b = rng.int(14, 29); c = rng.int(11, 26);
          mid = a - b; ans = mid + c; expr = a + ' − ' + b + ' + ' + c;
        }
        return {
          fp: 'u21_3_3n_' + expr,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l5',
          sourceTag: '교과서 개념',
          prompt: '앞에서부터 차례대로 계산해 보세요.',
          speechText: expr + '는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + expr + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['세 수의 계산은 꼭 앞의 두 수부터 계산해요!', '앞의 두 수 계산 결과는 ' + mid + '이에요.', '이제 ' + mid + '에 ' + c + '을 계산하면 ' + ans + '이에요!'],
          explanation: '앞의 두 수 = ' + mid + ', 이어서 계산하면 ' + ans + '입니다.',
          parentTip: '앞의 두 수 아래에 ‿ 선을 긋고 중간 답(' + mid + ')을 적은 뒤 계산하게 하세요.'
        };
      }
    },
    {
      id: 'u21_3_lv1_tape_relation',
      lessonIds: ['2-1-u3-l6'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const partA = rng.int(16, 38);
        const partB = rng.int(15, 36);
        const whole = partA + partB;
        const askWhole = rng.bool();
        if (askWhole) {
          return {
            fp: 'u21_3_tpw_' + partA + '_' + partB,
            lessonId: (ctx && ctx.lessonId) || '2-1-u3-l6',
            sourceTag: '교과서 개념',
            prompt: '띠 그림을 보고 <b>전체(□)</b>에 알맞은 수를 구해 보세요.',
            speechText: '두 부분이 ' + partA + '과 ' + partB + '일 때 전체는 얼마인가요?',
            visual: { type: 'tape-part-whole', wholeLabel: '전체 = □', partA: String(partA), partB: String(partB) },
            inputType: 'keypad',
            answer: String(whole),
            answerDisplay: String(whole),
            hints: ['전체는 두 부분을 더해서 구해요!', partA + ' + ' + partB + '을 계산해 보세요.', partA + ' + ' + partB + ' = ' + whole + '이에요!'],
            explanation: '전체 = ' + partA + ' + ' + partB + ' = ' + whole + '입니다.',
            parentTip: '‘전체 = 부분 + 부분, 부분 = 전체 − 다른 부분’ 관계를 띠 그림으로 익히는 단원 핵심입니다.'
          };
        }
        return {
          fp: 'u21_3_tpp_' + whole + '_' + partA,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l6',
          sourceTag: '교과서 개념',
          prompt: '띠 그림을 보고 <b>□</b> 안에 알맞은 수를 구해 보세요.',
          speechText: '전체가 ' + whole + '이고 한 부분이 ' + partA + '일 때 나머지 부분은 얼마인가요?',
          visual: { type: 'tape-part-whole', wholeLabel: '전체 ' + whole, partA: String(partA), partB: '□' },
          inputType: 'keypad',
          answer: String(partB),
          answerDisplay: String(partB),
          hints: ['나머지 부분은 전체에서 알고 있는 부분을 빼서 구해요!', whole + ' − ' + partA + '을 계산해 보세요.', whole + ' − ' + partA + ' = ' + partB + '이에요!'],
          explanation: '□ = ' + whole + ' − ' + partA + ' = ' + partB + '입니다.',
          parentTip: '띠 그림에서 전체가 맨 위에 있으므로 부분을 구할 때는 뺄셈을 합니다.'
        };
      }
    },
    {
      id: 'u21_3_lv1_word_1step',
      lessonIds: ['2-1-u3-l7', '2-1-u3-l1', '2-1-u3-l3'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const isAdd = rng.bool();
        if (isAdd) {
          const a = rng.int(18, 47);
          const b = rng.int(15, 38);
          const ans = a + b;
          return {
            fp: 'u21_3_w1a_' + a + '_' + b,
            lessonId: (ctx && ctx.lessonId) || '2-1-u3-l7',
            sourceTag: '교과서 개념',
            prompt: ko.w(name, '은/는') + ' 색종이를 <b>' + a + '장</b> 가지고 있었는데 <b>' + b + '장</b>을 더 샀습니다. 색종이는 모두 몇 장인가요?',
            speechText: a + '장에서 ' + b + '장을 더 사면 모두 몇 장인가요?',
            inputType: 'keypad',
            answerUnit: '장',
            answer: String(ans),
            answerDisplay: ans + '장',
            hints: ['‘더 샀습니다, 모두 몇 장’이므로 덧셈식을 세워요.', a + ' + ' + b + '을 계산해 보세요.', a + ' + ' + b + ' = ' + ans + '장이에요!'],
            explanation: a + ' + ' + b + ' = ' + ans + '장입니다.',
            parentTip: '문장제에서 ‘모두’, ‘합쳐서’는 덧셈, ‘남은’, ‘더 많은’은 뺄셈 단서임을 함께 찾아보세요.'
          };
        }
        const a = rng.int(52, 85);
        const b = rng.int(17, 39);
        const ans = a - b;
        return {
          fp: 'u21_3_w1s_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l7',
          sourceTag: '교과서 개념',
          prompt: '구슬 <b>' + a + '개</b> 중에서 친구에게 <b>' + b + '개</b>를 나누어 주었습니다. 남은 구슬은 몇 개인가요?',
          speechText: '구슬 ' + a + '개 중 ' + b + '개를 주면 몇 개가 남나요?',
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: ['나누어 주고 ‘남은’ 개수이므로 뺄셈식을 세워요.', a + ' − ' + b + '을 계산해 보세요.', a + ' − ' + b + ' = ' + ans + '개예요!'],
          explanation: a + ' − ' + b + ' = ' + ans + '개입니다.',
          parentTip: '식을 먼저 쓰고 받아내림에 주의해 계산하도록 지도해 주세요.'
        };
      }
    },

    /* ======================== LV.2 유형문제 (9종) ======================== */
    {
      id: 'u21_3_lv2_box_add',
      lessonIds: ['2-1-u3-l6', '2-1-u3-l1'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const x = rng.int(15, 45);
        const b = rng.int(16, 42);
        const sum = x + b;
        const leftBlank = rng.bool();
        const html = leftBlank
          ? ('<span class="inline-blank"></span> <b>+ ' + b + ' = ' + sum + '</b>')
          : ('<b>' + b + ' +</b> <span class="inline-blank"></span> <b>= ' + sum + '</b>');
        return {
          fp: 'u21_3_bxa_' + x + '_' + b + '_' + leftBlank,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l6',
          sourceTag: '익힘 핵심유형',
          prompt: '□ 안에 알맞은 수를 구해 보세요.',
          speechText: '덧셈식에서 네모 안에 들어갈 수는 얼마인가요?',
          visual: { type: 'formula-card', html: html },
          inputType: 'keypad',
          answer: String(x),
          answerDisplay: String(x),
          hints: ['덧셈식에서 □를 구하려면 전체 합에서 다른 수를 빼면 돼요!', sum + ' − ' + b + '을 계산해 보세요.', sum + ' − ' + b + ' = ' + x + '이에요!'],
          explanation: '□ = ' + sum + ' − ' + b + ' = ' + x + '입니다.',
          parentTip: '구한 수를 다시 □ 자리에 넣어 덧셈이 맞는지 검산하는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv2_box_sub',
      lessonIds: ['2-1-u3-l6', '2-1-u3-l3'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const subtrahend = rng.int(16, 39);
        const diff = rng.int(18, 45);
        const minuend = subtrahend + diff;
        const blankFirst = rng.bool();
        if (blankFirst) {
          return {
            fp: 'u21_3_bxs1_' + minuend + '_' + subtrahend,
            lessonId: (ctx && ctx.lessonId) || '2-1-u3-l6',
            sourceTag: '익힘 핵심유형',
            prompt: '□ 안에 알맞은 수를 구해 보세요.',
            speechText: '네모 빼기 ' + subtrahend + '는 ' + diff + '일 때 네모는 얼마인가요?',
            visual: { type: 'formula-card', html: '<span class="inline-blank"></span> <b>− ' + subtrahend + ' = ' + diff + '</b>' },
            inputType: 'keypad',
            answer: String(minuend),
            answerDisplay: String(minuend),
            hints: ['뺄셈의 맨 앞 수(□)는 가장 큰 ‘전체’ 수예요!', '전체 = ' + diff + ' + ' + subtrahend + '으로 더해서 구해요!', diff + ' + ' + subtrahend + ' = ' + minuend + '이에요!'],
            explanation: '□ = ' + diff + ' + ' + subtrahend + ' = ' + minuend + '입니다.',
            parentTip: '□ − A = B 꼴은 빼는 것이 아니라 A + B로 더해야 한다는 점을 꼭 확인해 주세요!'
          };
        }
        return {
          fp: 'u21_3_bxs2_' + minuend + '_' + diff,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l6',
          sourceTag: '익힘 핵심유형',
          prompt: '□ 안에 알맞은 수를 구해 보세요.',
          speechText: minuend + ' 빼기 네모는 ' + diff + '일 때 네모는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + minuend + ' −</b> <span class="inline-blank"></span> <b>= ' + diff + '</b>' },
          inputType: 'keypad',
          answer: String(subtrahend),
          answerDisplay: String(subtrahend),
          hints: ['가운데 빼는 수(□)를 구할 때는 앞 수에서 결과를 빼요!', minuend + ' − ' + diff + '을 계산해 보세요.', minuend + ' − ' + diff + ' = ' + subtrahend + '이에요!'],
          explanation: '□ = ' + minuend + ' − ' + diff + ' = ' + subtrahend + '입니다.',
          parentTip: '전체(' + minuend + ')에서 남은 부분(' + diff + ')을 빼면 덜어낸 부분(□)이 나옵니다.'
        };
      }
    },
    {
      id: 'u21_3_lv2_compare_expr',
      lessonIds: ['2-1-u3-l1', '2-1-u3-l2', '2-1-u3-l3', '2-1-u3-l4'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a1 = rng.int(24, 58), a2 = rng.int(16, 39);
        const lVal = a1 + a2;
        const b1 = rng.int(65, 96);
        const rVal = lVal + rng.pick([-5, -2, 0, 2, 5]);
        const b2 = b1 - rVal;
        if (b2 < 11 || b2 > 75) return null;
        const ans = lVal > rVal ? '>' : (lVal < rVal ? '<' : '=');
        return {
          fp: 'u21_3_cmpe_' + a1 + '_' + a2 + '_' + b1 + '_' + b2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l2',
          sourceTag: '익힘 핵심유형',
          prompt: '두 식의 계산 결과를 비교하여 ○ 안에 <b>&gt;, =, &lt;</b>를 알맞게 써넣으세요.',
          speechText: a1 + ' 더하기 ' + a2 + '와 ' + b1 + ' 빼기 ' + b2 + '의 크기를 비교해 보세요.',
          visual: { type: 'compare-box', left: a1 + ' + ' + a2, right: b1 + ' − ' + b2 },
          inputType: 'compare',
          answer: ans,
          answerDisplay: ans,
          hints: ['왼쪽 식: ' + a1 + ' + ' + a2 + ' = ' + lVal + '이에요.', '오른쪽 식: ' + b1 + ' − ' + b2 + ' = ' + rVal + '이에요.', lVal + ' ' + ans + ' ' + rVal + '이므로 ' + ans + '예요!'],
          explanation: '왼쪽은 ' + lVal + ', 오른쪽은 ' + rVal + '이므로 ' + ans + '입니다.',
          parentTip: '양쪽 식 아래에 계산 결과를 꼭 적어 둔 뒤 크기를 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv2_split_method',
      lessonIds: ['2-1-u3-l2'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const a = rng.int(2, 6) * 10 + rng.int(7, 9);
        const near10 = Math.ceil(a / 10) * 10;
        const gap = near10 - a;
        const b = rng.int(15, 36);
        const ans = a + b;
        return {
          fp: 'u21_3_spl_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l2',
          sourceTag: '익힘 핵심유형',
          prompt: '<b>' + a + ' + ' + b + '</b>을 계산하기 위해 ' + a + '을 ' + near10 + '으로 만들어 계산했습니다.<br><b>' + near10 + ' + ' + b + ' − ' + gap + ' = □</b> 일 때 □는 얼마인가요?',
          speechText: a + ' 더하기 ' + b + '를 ' + near10 + ' 더하기 ' + b + ' 빼기 ' + gap + '으로 바꾸어 계산하면 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + near10 + ' + ' + b + ' − ' + gap + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['먼저 ' + near10 + ' + ' + b + ' = ' + (near10 + b) + '이에요.', '앞에서 ' + gap + '을 더 크게 더했으므로 마지막에 ' + gap + '을 빼요!', (near10 + b) + ' − ' + gap + ' = ' + ans + '이에요!'],
          explanation: near10 + ' + ' + b + ' = ' + (near10 + b) + ', ' + (near10 + b) + ' − ' + gap + ' = ' + ans + '입니다.',
          parentTip: '28+19를 30+19−2로 계산하는 ‘어림하여 몇십 만들기’는 2-1 교과서 대표 전략입니다!'
        };
      }
    },
    {
      id: 'u21_3_lv2_sub_split_method',
      lessonIds: ['2-1-u3-l4'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const a = rng.int(5, 9) * 10 + rng.int(1, 5);
        const b = rng.int(1, 3) * 10 + rng.int(7, 9);
        const near10 = Math.ceil(b / 10) * 10;
        const gap = near10 - b;
        const ans = a - b;
        return {
          fp: 'u21_3_sspl_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l4',
          sourceTag: '익힘 핵심유형',
          prompt: '<b>' + a + ' − ' + b + '</b>을 계산하기 위해 ' + b + '을 ' + near10 + '으로 만들어 계산했습니다.<br><b>' + a + ' − ' + near10 + ' + ' + gap + ' = □</b> 일 때 □는 얼마인가요?',
          speechText: a + ' 빼기 ' + near10 + ' 더하기 ' + gap + '은 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + near10 + ' + ' + gap + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 ' + a + ' − ' + near10 + ' = ' + (a - near10) + '이에요.',
            near10 + '을 뺐으니 원래보다 ' + gap + '만큼 더 많이 뺀 거예요! 그래서 ' + gap + '을 다시 더해 줘요.',
            (a - near10) + ' + ' + gap + ' = ' + ans + '이에요!'
          ],
          explanation: a + ' − ' + near10 + ' = ' + (a - near10) + ', ' + (a - near10) + ' + ' + gap + ' = ' + ans + '입니다.',
          parentTip: '53−28을 53−30+2로 계산하는 뺄셈의 여러 가지 방법 전략입니다.'
        };
      }
    },
    {
      id: 'u21_3_lv2_three_word',
      lessonIds: ['2-1-u3-l5', '2-1-u3-l7'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const start = rng.int(24, 48);
        const off = rng.int(11, 19);
        const on = rng.int(12, 24);
        const ans = start - off + on;
        return {
          fp: 'u21_3_bus_' + start + '_' + off + '_' + on,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l5',
          sourceTag: '익힘 핵심유형',
          prompt: '버스에 사람이 <b>' + start + '명</b> 타고 있었습니다. 정류장에서 <b>' + off + '명</b>이 내리고, <b>' + on + '명</b>이 새로 탔습니다. 지금 버스에 타고 있는 사람은 모두 몇 명인가요?',
          speechText: start + '명이 탄 버스에서 ' + off + '명이 내리고 ' + on + '명이 타면 모두 몇 명인가요?',
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(ans),
          answerDisplay: ans + '명',
          hints: ['내리면 빼고(−), 타면 더해요(+): ' + start + ' − ' + off + ' + ' + on, '먼저 내린 뒤: ' + start + ' − ' + off + ' = ' + (start - off) + '명', (start - off) + ' + ' + on + ' = ' + ans + '명이에요!'],
          explanation: start + ' − ' + off + ' + ' + on + ' = ' + (start - off) + ' + ' + on + ' = ' + ans + '명입니다.',
          parentTip: '버스 승하차 문제는 세 수의 계산 식을 세우는 가장 친숙한 교과서 유형입니다.'
        };
      }
    },
    {
      id: 'u21_3_lv2_make_sub_from_add',
      lessonIds: ['2-1-u3-l6'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(17, 39);
        const b = rng.int(16, 38);
        const c = a + b;
        const ans = c + ' − ' + a + ' = ' + b;
        return {
          fp: 'u21_3_rel_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l6',
          sourceTag: '익힘 핵심유형',
          prompt: '덧셈식 <b>' + a + ' + ' + b + ' = ' + c + '</b>을 보고 만들 수 있는 바른 뺄셈식을 고르세요.',
          speechText: a + ' 더하기 ' + b + '는 ' + c + '를 보고 만들 수 있는 바른 뺄셈식은 무엇인가요?',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            a + ' − ' + b + ' = ' + c,
            c + ' − ' + b + ' = ' + (a + 10),
            b + ' − ' + a + ' = ' + c,
            c + ' − ' + a + ' = ' + (b + 1)
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['덧셈식의 합(' + c + ')이 뺄셈식의 맨 앞에 와야 해요!', c + '에서 ' + a + '을 빼면 ' + b + ', ' + c + '에서 ' + b + '을 빼면 ' + a + '이 돼요.', '정답은 ' + ans + '이에요!'],
          explanation: a + ' + ' + b + ' = ' + c + '에서 만들 수 있는 뺄셈식은 ' + c + ' − ' + a + ' = ' + b + '와 ' + c + ' − ' + b + ' = ' + a + '입니다.',
          parentTip: '하나의 덧셈식에서 두 개의 뺄셈식을 바로 떠올리는 연습을 해 보세요.'
        };
      }
    },
    {
      id: 'u21_3_lv2_diff_more_less',
      lessonIds: ['2-1-u3-l3', '2-1-u3-l4', '2-1-u3-l7'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const n1 = rng.pick(NAMES);
        let n2 = rng.pick(NAMES);
        while (n2 === n1) n2 = rng.pick(NAMES);
        const a = rng.int(42, 76);
        const diff = rng.int(13, 27);
        const b = a - diff;
        return {
          fp: 'u21_3_dml_' + a + '_' + diff,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l4',
          sourceTag: '익힘 핵심유형',
          prompt: ko.w(n1, '은/는') + ' 줄넘기를 <b>' + a + '번</b> 넘었고, ' + ko.w(n2, '은/는') + ' ' + n1 + '보다 <b>' + diff + '번 적게</b> 넘었습니다. ' + ko.w(n2, '이/가') + ' 넘은 줄넘기는 몇 번인가요?',
          speechText: a + '번보다 ' + diff + '번 적게 넘었으면 몇 번 넘은 것인가요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: n1, value: a, text: a + '번' },
              { label: n2, value: b, text: '? 번', blank: true }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: diff + '번 적음' }
          },
          inputType: 'keypad',
          answerUnit: '번',
          answer: String(b),
          answerDisplay: b + '번',
          hints: ['‘적게 넘었다’이므로 큰 수에서 빼야 해요.', a + ' − ' + diff + '을 계산해 보세요.', a + ' − ' + diff + ' = ' + b + '번이에요!'],
          explanation: a + ' − ' + diff + ' = ' + b + '번입니다.',
          parentTip: '‘~보다 적게’는 뺄셈, ‘~보다 많이’는 덧셈임을 문장에서 바로 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv2_three_sub_remain',
      lessonIds: ['2-1-u3-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const a = rng.int(65, 95);
        const b = rng.int(14, 28);
        const c = rng.int(12, 26);
        const mid = a - b;
        const ans = mid - c;
        return {
          fp: 'u21_3_3sub_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l5',
          sourceTag: '익힘 핵심유형',
          prompt: '세 수의 뺄셈을 앞에서부터 차례대로 계산해 보세요.',
          speechText: a + ' 빼기 ' + b + ' 빼기 ' + c + '는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' − ' + c + ' =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 앞의 두 수 ' + a + ' − ' + b + ' = ' + mid + '을 계산해요.',
            '다음으로 ' + mid + ' − ' + c + ' = ' + ans + '이에요!'
          ],
          explanation: a + ' − ' + b + ' = ' + mid + ', ' + mid + ' − ' + c + ' = ' + ans + '입니다.',
          parentTip: '연속 뺄셈에서도 앞에서부터 두 단계로 나누어 차례대로 계산하게 해 주세요.'
        };
      }
    },

    /* ======================== LV.3 응용문제 (9종) ======================== */
    {
      id: 'u21_3_lv3_2step_sum_both',
      lessonIds: ['2-1-u3-l1', '2-1-u3-l2', '2-1-u3-l7'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const n1 = rng.pick(NAMES);
        let n2 = rng.pick(NAMES);
        while (n2 === n1) n2 = rng.pick(NAMES);
        const a = rng.int(24, 48);
        const more = rng.int(12, 25);
        const b = a + more;
        const total = a + b;
        return {
          fp: 'u21_3_2sb_' + a + '_' + more,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l7',
          sourceTag: '응용 · 2단계 문장제',
          prompt: ko.w(n1, '은/는') + ' 딱지를 <b>' + a + '장</b> 가지고 있고, ' + ko.w(n2, '은/는') + ' ' + n1 + '보다 <b>' + more + '장 더 많이</b> 가지고 있습니다. 두 사람이 가진 딱지는 <b>모두 몇 장</b>인가요?',
          speechText: a + '장보다 ' + more + '장 더 많이 가진 친구와 합치면 모두 몇 장인가요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: n1, value: a, text: a + '장' },
              { label: n2, value: b, text: '? 장', blank: true }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: more + '장 더 많음' }
          },
          inputType: 'keypad',
          answerUnit: '장',
          answer: String(total),
          answerDisplay: total + '장',
          hints: ['먼저 ' + n2 + '의 딱지 수를 구해요: ' + a + ' + ' + more + ' = ' + b + '장!', '문제가 묻는 것은 ‘두 사람이 가진 딱지 전체’예요!', a + ' + ' + b + ' = ' + total + '장이에요!'],
          explanation: n2 + '의 딱지: ' + a + ' + ' + more + ' = ' + b + '장, 두 사람 합계: ' + a + ' + ' + b + ' = ' + total + '장입니다.',
          parentTip: '1단계 답(' + b + ')을 최종 답으로 적기 쉬운 2단계 문장제입니다. 마지막 질문을 꼭 다시 읽게 하세요!'
        };
      }
    },
    {
      id: 'u21_3_lv3_cryptarithm_add',
      lessonIds: ['2-1-u3-l1', '2-1-u3-l2'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const a1 = rng.int(5, 9);
        const b1 = rng.int(10 - a1, 9);
        const a10 = rng.int(2, 5);
        const b10 = rng.int(2, 3);
        const sum10 = a10 + b10 + 1;
        const sum1 = (a1 + b1) % 10;
        return {
          fp: 'u21_3_crya_' + a10 + '_' + a1 + '_' + b10 + '_' + b1,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l1',
          sourceTag: '응용 · 세로셈 빈칸',
          prompt: '덧셈식에서 <b>★</b>에 알맞은 한 자리 숫자를 구해 보세요.',
          speechText: '덧셈식에서 별표 자리에 들어갈 숫자는 얼마인가요?',
          visual: { type: 'vertical-calc-work', op: '+', a: [String(a10), '★'], b: [String(b10), String(b1)], result: [String(sum10), String(sum1)] },
          inputType: 'keypad',
          answer: String(a1),
          answerDisplay: String(a1),
          hints: ['십의 자리를 보세요! ' + a10 + ' + ' + b10 + ' = ' + (a10 + b10) + '인데 답의 십의 자리는 ' + sum10 + '이에요.', '일의 자리에서 받아올림 1이 올라왔다는 뜻이에요! ★ + ' + b1 + ' = 1' + sum1, '1' + sum1 + ' − ' + b1 + ' = ' + a1 + '이에요!'],
          explanation: '★ + ' + b1 + ' = ' + (10 + sum1) + '이므로 ★ = ' + a1 + '입니다.',
          parentTip: '십의 자리 합이 1 커졌으므로 일의 자리에서 받아올림이 생겼음을 추론하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv3_cryptarithm_sub',
      lessonIds: ['2-1-u3-l3', '2-1-u3-l4'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const a1 = rng.int(1, 5);
        const b1 = rng.int(a1 + 2, 9);
        const b10 = rng.int(1, 4);
        const a10 = rng.int(b10 + 2, 8);
        const ans = a10 * 10 + a1 - (b10 * 10 + b1);
        return {
          fp: 'u21_3_crys_' + a10 + '_' + a1 + '_' + b10 + '_' + b1,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l3',
          sourceTag: '응용 · 뺄셈 빈칸',
          prompt: '뺄셈식에서 <b>★</b>에 알맞은 한 자리 숫자를 구해 보세요.',
          speechText: '뺄셈식에서 별표 자리에 들어갈 숫자는 얼마인가요?',
          visual: { type: 'vertical-calc-work', op: '−', a: [String(a10), String(a1)], b: [String(b10), '★'], result: String(ans).split('') },
          inputType: 'keypad',
          answer: String(b1),
          answerDisplay: String(b1),
          hints: ['뺄셈의 관계로 ' + (a10 * 10 + a1) + ' − ' + ans + '을 먼저 구해도 돼요!', (a10 * 10 + a1) + ' − ' + ans + ' = ' + (b10 * 10 + b1) + '이에요.', '따라서 ★ = ' + b1 + '이에요!'],
          explanation: (a10 * 10 + a1) + ' − ' + ans + ' = ' + (b10 * 10 + b1) + '이므로 ★ = ' + b1 + '입니다.',
          parentTip: '일의 자리 받아내림으로 풀어도 좋고, 전체 뺄셈식 관계로 구해도 좋습니다!'
        };
      }
    },
    {
      id: 'u21_3_lv3_three_missing_mid',
      lessonIds: ['2-1-u3-l5', '2-1-u3-l6'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const a = rng.int(15, 32);
        const x = rng.int(12, 26);
        const c = rng.int(11, 22);
        const res = a + x + c;
        return {
          fp: 'u21_3_3mid_' + a + '_' + x + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l5',
          sourceTag: '응용 · 세 수 □ 구하기',
          prompt: '세 수의 덧셈식에서 <b>□</b> 안에 알맞은 수를 구해 보세요.',
          speechText: a + ' 더하기 네모 더하기 ' + c + '는 ' + res + '일 때 네모는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' +</b> <span class="inline-blank"></span> <b>+ ' + c + ' = ' + res + '</b>' },
          inputType: 'keypad',
          answer: String(x),
          answerDisplay: String(x),
          hints: ['알고 있는 두 수 ' + a + '과 ' + c + '을 먼저 더해 보세요: ' + a + ' + ' + c + ' = ' + (a + c), '이제 ' + (a + c) + ' + □ = ' + res + '이 되었어요!', res + ' − ' + (a + c) + ' = ' + x + '이에요!'],
          explanation: a + ' + ' + c + ' = ' + (a + c) + '이므로 □ = ' + res + ' − ' + (a + c) + ' = ' + x + '입니다.',
          parentTip: '덧셈은 순서를 바꾸어 아는 두 수를 먼저 더해도 합이 같다는 성질을 활용합니다.'
        };
      }
    },
    {
      id: 'u21_3_lv3_buy_change',
      lessonIds: ['2-1-u3-l4', '2-1-u3-l5', '2-1-u3-l7'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const have = rng.pick([80, 90, 100]);
        const p1 = rng.int(22, 38);
        const p2 = rng.int(18, 34);
        const spent = p1 + p2;
        const left = have - spent;
        if (left < 5) return null;
        return {
          fp: 'u21_3_chg_' + have + '_' + p1 + '_' + p2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l4',
          sourceTag: '응용 · 두 번 쓰기',
          prompt: '스티커 <b>' + have + '장</b> 중에서 공책에 <b>' + p1 + '장</b>, 필통에 <b>' + p2 + '장</b>을 붙였습니다. 남은 스티커는 모두 몇 장인가요?',
          speechText: have + '장에서 ' + p1 + '장과 ' + p2 + '장을 쓰면 몇 장이 남나요?',
          inputType: 'keypad',
          answerUnit: '장',
          answer: String(left),
          answerDisplay: left + '장',
          hints: ['먼저 붙인 스티커를 모두 더해요: ' + p1 + ' + ' + p2 + ' = ' + spent + '장', '전체 ' + have + '장에서 ' + spent + '장을 빼요.', have + ' − ' + spent + ' = ' + left + '장이에요!'],
          explanation: '쓴 스티커는 ' + p1 + ' + ' + p2 + ' = ' + spent + '장이므로 남은 스티커는 ' + have + ' − ' + spent + ' = ' + left + '장입니다.',
          parentTip: '‘전체 − (쓴 것의 합)’ 또는 ‘전체 − 첫째 − 둘째’ 두 방법 모두 같은 답이 나옴을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv3_word_box_reverse',
      lessonIds: ['2-1-u3-l6', '2-1-u3-l7'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const gave = rng.int(17, 34);
        const left = rng.int(25, 48);
        const orig = gave + left;
        return {
          fp: 'u21_3_rev_' + gave + '_' + left,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l6',
          sourceTag: '응용 · 처음 수 구하기',
          prompt: ko.w(name, '이/가') + ' 가지고 있던 사탕 중에서 친구에게 <b>' + gave + '개</b>를 주었더니 <b>' + left + '개</b>가 남았습니다. ' + ko.w(name, '이/가') + ' <b>처음에 가지고 있던</b> 사탕은 몇 개인가요?',
          speechText: '사탕 ' + gave + '개를 주고 ' + left + '개가 남았다면 처음에 몇 개 있었나요?',
          visual: { type: 'tape-part-whole', wholeLabel: '처음 사탕 = □개', partA: '준 것 ' + gave + '개', partB: '남은 것 ' + left + '개' },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(orig),
          answerDisplay: orig + '개',
          hints: ['식으로 쓰면 □ − ' + gave + ' = ' + left + '이에요!', '‘주었다’는 말이 있어도 처음 전체 개수를 물으므로 더해야 해요!', left + ' + ' + gave + ' = ' + orig + '개예요!'],
          explanation: '□ − ' + gave + ' = ' + left + '이므로 처음 사탕은 ' + left + ' + ' + gave + ' = ' + orig + '개입니다.',
          parentTip: '‘주었다’라는 단어만 보고 무작정 빼지 않도록 띠 그림으로 전체가 무엇인지 짚어 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv3_over100_word_sum',
      lessonIds: ['2-1-u3-l2', '2-1-u3-l7'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const a = rng.int(58, 86);
        const b = rng.int(47, 79);
        const ans = a + b;
        return {
          fp: 'u21_3_o100w_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l2',
          sourceTag: '응용 · 합이 100 넘는 문장제',
          prompt: '도서관 책꽂이 윗칸에 동화책이 <b>' + a + '권</b>, 아랫칸에 위인전이 <b>' + b + '권</b> 꽂혀 있습니다. 책꽂이에 꽂힌 책은 모두 몇 권인가요?',
          speechText: '동화책 ' + a + '권과 위인전 ' + b + '권을 합치면 모두 몇 권인가요?',
          inputType: 'keypad',
          answerUnit: '권',
          answer: String(ans),
          answerDisplay: ans + '권',
          hints: [
            '두 칸의 책을 모두 더해요: ' + a + ' + ' + b,
            '합이 100을 넘으므로 백의 자리 1을 빠뜨리지 마세요!',
            a + ' + ' + b + ' = ' + ans + '권이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + ans + '권입니다.',
          parentTip: '세로셈으로 쓸 때 백의 자리까지 자리를 반듯하게 맞추어 쓰게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv3_sub_check_by_add',
      lessonIds: ['2-1-u3-l3', '2-1-u3-l6'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const b = rng.int(18, 39);
        const diff = rng.int(24, 48);
        const a = b + diff;
        const ans = diff + ' + ' + b + ' = ' + a;
        return {
          fp: 'u21_3_chk_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l6',
          sourceTag: '응용 · 뺄셈 검산식',
          prompt: '뺄셈식 <b>' + a + ' − ' + b + ' = ' + diff + '</b>이 맞는지 덧셈식으로 확인하려고 합니다. 알맞은 덧셈식을 고르세요.',
          speechText: a + ' 빼기 ' + b + '는 ' + diff + '이 맞는지 확인하는 덧셈식은 무엇인가요?',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            a + ' + ' + b + ' = ' + diff,
            a + ' + ' + diff + ' = ' + b,
            diff + ' + ' + (b + 10) + ' = ' + a
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '뺄셈이 맞는지 확인하려면 (나온 차) + (뺀 수) = (처음 수)인지 더해 봐요!',
            diff + ' + ' + b + ' = ' + a + '이면 계산이 정확해요!'
          ],
          explanation: a + ' − ' + b + ' = ' + diff + '은 덧셈식 ' + ans + '으로 확인할 수 있습니다.',
          parentTip: '뺄셈 후 덧셈으로 거꾸로 검산하는 습관을 들이면 계산 실수가 크게 줄어듭니다.'
        };
      }
    },
    {
      id: 'u21_3_lv3_three_nums_choose_op',
      lessonIds: ['2-1-u3-l5'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const a = rng.int(35, 55);
        const b = rng.int(12, 22);
        const c = rng.int(11, 20);
        const usePlus = rng.bool();
        const res = usePlus ? (a - b + c) : (a - b - c);
        const ans = usePlus ? '+' : '−';
        return {
          fp: 'u21_3_op3_' + a + '_' + b + '_' + c + '_' + ans,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l5',
          sourceTag: '응용 · 알맞은 기호 넣기',
          prompt: '식이 맞도록 ○ 안에 <b>+, −</b> 중 알맞은 기호를 고르세요.',
          speechText: a + ' 빼기 ' + b + ' 동그라미 ' + c + '는 ' + res + '이 되려면 어떤 기호가 들어가야 하나요?',
          visual: { type: 'formula-card', html: '<b>' + a + ' − ' + b + ' ○ ' + c + ' = ' + res + '</b>' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [usePlus ? '−' : '+', '=', '>']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '먼저 앞의 두 수를 계산해요: ' + a + ' − ' + b + ' = ' + (a - b),
            (a - b) + '에 ' + c + '을 ' + (usePlus ? '더해야' : '빼야') + ' ' + res + '이 돼요!'
          ],
          explanation: a + ' − ' + b + ' = ' + (a - b) + '이고 ' + (a - b) + ' ' + ans + ' ' + c + ' = ' + res + '이므로 ' + ans + '입니다.',
          parentTip: '앞부분을 먼저 계산해 간단히 만든 뒤 마지막 기호를 추론하게 해 주세요.'
        };
      }
    },

    /* ======================== LV.4 ★심화문제 (8종) ======================== */
    {
      id: 'u21_3_lv4_wrong_calc_fix',
      lessonIds: ['2-1-u3-l6', '2-1-u3-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const shouldAdd = rng.bool();
        if (shouldAdd) {
          const b = rng.int(14, 29);
          const wrongRes = rng.int(18, 42);
          const x = wrongRes + b;
          const rightRes = x + b;
          return {
            fp: 'u21_3_wfa_' + b + '_' + wrongRes,
            lessonId: (ctx && ctx.lessonId) || '2-1-u3-l7',
            sourceTag: '★심화 · 잘못 계산한 식',
            prompt: '어떤 수에 <b>' + b + '</b>을 더해야 할 것을 잘못하여 <b>빼었더니 ' + wrongRes + '</b>이 되었습니다. <b>바르게 계산한 답</b>은 얼마인가요?',
            speechText: '어떤 수에 ' + b + '을 더해야 하는데 빼서 ' + wrongRes + '이 되었다면 바르게 계산한 답은 얼마인가요?',
            inputType: 'keypad',
            answer: String(rightRes),
            answerDisplay: String(rightRes),
            hints: ['먼저 잘못 계산한 식을 써요: □ − ' + b + ' = ' + wrongRes, '어떤 수 □ = ' + wrongRes + ' + ' + b + ' = ' + x + '이에요!', '바른 계산: ' + x + ' + ' + b + ' = ' + rightRes + '이에요!'],
            explanation: '□ − ' + b + ' = ' + wrongRes + '에서 □ = ' + x + '이므로 바른 계산은 ' + x + ' + ' + b + ' = ' + rightRes + '입니다.',
            parentTip: '1단계 ‘어떤 수 구하기’ → 2단계 ‘바르게 다시 계산하기’ 순서를 꼭 지켜 풀게 하세요!'
          };
        }
        const b = rng.int(12, 24);
        const x = rng.int(38, 62);
        const wrongRes = x + b;
        const rightRes = x - b;
        return {
          fp: 'u21_3_wfs_' + b + '_' + wrongRes,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l7',
          sourceTag: '★심화 · 잘못 계산한 식',
          prompt: '어떤 수에서 <b>' + b + '</b>을 빼야 할 것을 잘못하여 <b>더했더니 ' + wrongRes + '</b>이 되었습니다. <b>바르게 계산한 답</b>은 얼마인가요?',
          speechText: '어떤 수에서 ' + b + '을 빼야 하는데 더해서 ' + wrongRes + '이 되었다면 바르게 계산한 답은 얼마인가요?',
          inputType: 'keypad',
          answer: String(rightRes),
          answerDisplay: String(rightRes),
          hints: ['잘못 계산한 식: □ + ' + b + ' = ' + wrongRes, '어떤 수 □ = ' + wrongRes + ' − ' + b + ' = ' + x + '이에요!', '바른 계산: ' + x + ' − ' + b + ' = ' + rightRes + '이에요!'],
          explanation: '□ + ' + b + ' = ' + wrongRes + '에서 □ = ' + x + '이므로 바른 계산은 ' + x + ' − ' + b + ' = ' + rightRes + '입니다.',
          parentTip: '어떤 수(' + x + ')에서 멈추지 않고 끝까지 계산하도록 안내해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv4_lineup_order',
      lessonIds: ['2-1-u3-l5', '2-1-u3-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const mode = rng.pick(['from_both', 'between']);
        if (mode === 'from_both') {
          const front = rng.int(8, 19);
          const back = rng.int(9, 18);
          const total = front + back - 1;
          return {
            fp: 'u21_3_ln1_' + front + '_' + back,
            lessonId: (ctx && ctx.lessonId) || '2-1-u3-l5',
            sourceTag: '★심화 · 줄 서기 추론',
            prompt: '아이들이 한 줄로 서 있습니다. ' + ko.w(name, '은/는') + ' <b>앞에서 ' + front + '번째</b>이고, <b>뒤에서 ' + back + '번째</b>입니다. 줄을 선 아이들은 모두 몇 명인가요?',
            speechText: '앞에서 ' + front + '번째, 뒤에서 ' + back + '번째에 서 있으면 줄을 선 사람은 모두 몇 명인가요?',
            visual: { type: 'lineup-diagram', mode: 'both', name: name, frontLabel: '앞에서 ' + front + '번째', backLabel: '뒤에서 ' + back + '번째', totalLabel: '모두 ?명' },
            inputType: 'keypad',
            answerUnit: '명',
            answer: String(total),
            answerDisplay: total + '명',
            hints: ['앞에서 셀 때도 ' + ko.w(name, '이/가') + ' 포함되고, 뒤에서 셀 때도 ' + ko.w(name, '이/가') + ' 포함돼요!', name + '가 두 번 세어졌으므로 마지막에 1을 빼야 해요!', front + ' + ' + back + ' − 1 = ' + total + '명이에요!'],
            explanation: ko.w(name, '이/가') + ' 두 번 세어지므로 전체 인원은 ' + front + ' + ' + back + ' − 1 = ' + total + '명입니다.',
            parentTip: '‘앞에서 몇째 + 뒤에서 몇째 − 1(나)’ 원리를 동그라미를 5개쯤 그려 직접 확인해 보세요!'
          };
        }
        const a = rng.int(5, 12);
        const b = a + rng.int(7, 15);
        const between = b - a - 1;
        return {
          fp: 'u21_3_ln2_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l7',
          sourceTag: '★심화 · 사이의 인원 수',
          prompt: '한 줄로 선 놀이기구 줄에서 민준이는 <b>' + a + '번째</b>, 서연이는 <b>' + b + '번째</b>에 서 있습니다. 민준이와 서연이 <b>사이에 서 있는 사람</b>은 몇 명인가요?',
          speechText: a + '번째와 ' + b + '번째 사이에 서 있는 사람은 몇 명인가요?',
          visual: { type: 'lineup-diagram', mode: 'between', nameA: '민준', posALabel: a + '번째', nameB: '서연', posBLabel: b + '번째', betweenLabel: '사이 ?명' },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(between),
          answerDisplay: between + '명',
          hints: [b + ' − ' + a + ' = ' + (b - a) + '에는 서연이 자신도 포함되어 있어요!', '두 사람 ‘사이’만 세어야 하므로 1을 한 번 더 빼요!', b + ' − ' + a + ' − 1 = ' + between + '명이에요!'],
          explanation: b + ' − ' + a + ' − 1 = ' + between + '명입니다.',
          parentTip: '예: 3번째와 6번째 사이는 4, 5번(2명) = 6−3−1처럼 작은 수로 규칙을 확인하면 평생 안 헷갈립니다!'
        };
      }
    },
    {
      id: 'u21_3_lv4_card_max_sum',
      lessonIds: ['2-1-u3-l2', '2-1-u3-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const ds = rng.shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4).sort(function (a, b) { return b - a; });
        const ans = (ds[0] + ds[1]) * 10 + (ds[2] + ds[3]);
        return {
          fp: 'u21_3_cmax_' + ds.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l2',
          sourceTag: '★심화 · 합이 가장 큰 식',
          prompt: '수 카드 4장을 한 번씩만 사용하여 <b>(두 자리 수) + (두 자리 수)</b> 식을 만들려고 합니다. 만들 수 있는 <b>가장 큰 합</b>은 얼마인가요?',
          speechText: '수 카드 4장으로 두 자리 수 더하기 두 자리 수를 만들 때 가장 큰 합은 얼마인가요?',
          visual: { type: 'digit-cards', cards: rng.shuffle(ds) },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['합이 가장 크려면 가장 큰 숫자 두 개(' + ds[0] + ', ' + ds[1] + ')를 모두 십의 자리에 놓아야 해요!', '남은 두 숫자(' + ds[2] + ', ' + ds[3] + ')를 일의 자리에 놓아요. 예: ' + ds[0] + ds[2] + ' + ' + ds[1] + ds[3], '' + ds[0] + ds[2] + ' + ' + ds[1] + ds[3] + ' = ' + ans + '이에요!'],
          explanation: '큰 숫자 ' + ds[0] + ', ' + ds[1] + '을 십의 자리에 놓고 ' + ds[2] + ', ' + ds[3] + '을 일의 자리에 놓으면 ' + ds[0] + ds[2] + ' + ' + ds[1] + ds[3] + ' = ' + ans + '입니다.',
          parentTip: '십의 자리 합이 클수록 전체 합이 가장 커진다는 자릿값 원리를 응용하는 명문제입니다.'
        };
      }
    },
    {
      id: 'u21_3_lv4_card_max_diff',
      lessonIds: ['2-1-u3-l3', '2-1-u3-l4'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const ds = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4).sort(function (a, b) { return b - a; });
        const big = ds[0] * 10 + ds[1];
        const sml = ds[3] * 10 + ds[2];
        const ans = big - sml;
        return {
          fp: 'u21_3_cdiff_' + ds.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l4',
          sourceTag: '★심화 · 차가 가장 큰 식',
          prompt: '수 카드 4장을 한 번씩만 사용하여 <b>(두 자리 수) − (두 자리 수)</b> 식을 만들려고 합니다. 만들 수 있는 <b>가장 큰 차</b>는 얼마인가요?',
          speechText: '수 카드 4장으로 두 자리 수 빼기 두 자리 수를 만들 때 가장 큰 차는 얼마인가요?',
          visual: { type: 'digit-cards', cards: rng.shuffle(ds) },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['차가 가장 크려면 (가장 큰 두 자리 수) − (가장 작은 두 자리 수)를 만들어야 해요!', '가장 큰 수 = ' + big + ', 남은 카드로 만든 가장 작은 수 = ' + sml + '이에요.', big + ' − ' + sml + ' = ' + ans + '이에요!'],
          explanation: '가장 큰 수 ' + big + '에서 가장 작은 수 ' + sml + '을 빼면 ' + big + ' − ' + sml + ' = ' + ans + '입니다.',
          parentTip: '‘차가 최대 = 큰 수는 최대로, 빼는 수는 최소로’ 전략을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_3_lv4_number_pyramid',
      lessonIds: ['2-1-u3-l1', '2-1-u3-l2', '2-1-u3-l5'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const a = rng.int(12, 24);
        const b = rng.int(13, 25);
        const c = rng.int(11, 22);
        const m1 = a + b;
        const m2 = b + c;
        const top = m1 + m2;
        return {
          fp: 'u21_3_pyr_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l1',
          sourceTag: '★심화 · 수 피라미드',
          prompt: '아래 두 칸의 수를 더하여 바로 위 칸에 적는 수 피라미드입니다. 맨 꼭대기 <b>★</b>에 알맞은 수는 얼마인가요?',
          speechText: '아래 세 수가 ' + a + ', ' + b + ', ' + c + '일 때 두 수씩 더해 올라가면 맨 위 별표는 얼마인가요?',
          visual: {
            type: 'number-pyramid',
            rows: [['★'], ['□', '□'], [a, b, c]],
            caption: '아래 두 칸의 합 = 바로 위 칸'
          },
          inputType: 'keypad',
          answer: String(top),
          answerDisplay: String(top),
          hints: ['가운데줄 왼쪽 = ' + a + ' + ' + b + ' = ' + m1 + '이에요.', '가운데줄 오른쪽 = ' + b + ' + ' + c + ' = ' + m2 + '이에요.', '꼭대기 ★ = ' + m1 + ' + ' + m2 + ' = ' + top + '이에요!'],
          explanation: '가운데줄은 ' + m1 + ', ' + m2 + '이므로 꼭대기 ★ = ' + m1 + ' + ' + m2 + ' = ' + top + '입니다.',
          parentTip: '아래에서 위로 한 층씩 계산 결과를 적으며 올라가는 수 피라미드 사고력 문제입니다.'
        };
      }
    },
    {
      id: 'u21_3_lv4_give_equal_candies',
      lessonIds: ['2-1-u3-l3', '2-1-u3-l4', '2-1-u3-l6'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const n1 = rng.pick(NAMES);
        let n2 = rng.pick(NAMES);
        while (n2 === n1) n2 = rng.pick(NAMES);
        const low = rng.int(18, 36);
        const give = rng.int(6, 14);
        const high = low + give * 2;
        return {
          fp: 'u21_3_eqg_' + low + '_' + give,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l6',
          sourceTag: '★심화 · 똑같이 나누기',
          prompt: ko.w(n1, '은/는') + ' 구슬을 <b>' + high + '개</b>, ' + ko.w(n2, '은/는') + ' <b>' + low + '개</b> 가지고 있습니다. ' + ko.w(n1, '이/가') + ' ' + n2 + '에게 구슬을 <b>몇 개 주면</b> 두 사람의 구슬 수가 똑같아질까요?',
          speechText: high + '개와 ' + low + '개일 때 몇 개를 주면 두 사람의 구슬 수가 똑같아질까요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: n1, value: high, text: high + '개' },
              { label: n2, value: low, text: low + '개' }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: '차이 ' + (high - low) + '개' }
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(give),
          answerDisplay: give + '개 (둘 다 ' + (low + give) + '개)',
          hints: ['두 사람의 구슬 수 차이는 ' + high + ' − ' + low + ' = ' + (give * 2) + '개예요.', '차이(' + (give * 2) + '개)를 다 주면 안 되고, 딱 절반만 나누어 주어야 똑같아져요!', give + '개를 주면 ' + high + ' − ' + give + ' = ' + (low + give) + ', ' + low + ' + ' + give + ' = ' + (low + give) + '개로 똑같아져요!'],
          explanation: '차이 ' + (give * 2) + '개의 절반인 ' + give + '개를 주면 둘 다 ' + (low + give) + '개로 같아집니다.',
          parentTip: '‘차이를 그대로 주면 반대로 뒤집어진다 → 차이의 절반을 준다!’를 꼭 검산해 보세요.'
        };
      }
    },
    {
      id: 'u21_3_lv4_sum_diff_two_boxes',
      lessonIds: ['2-1-u3-l6', '2-1-u3-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const b = rng.int(12, 22);
        const diff = rng.pick([6, 8, 10, 12]);
        const a = b + diff;
        const sum = a + b;
        return {
          fp: 'u21_3_sd2_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l6',
          sourceTag: '★심화 · 두 식 조건 추론',
          prompt: '<b>㉠ + ㉡ = ' + sum + '</b>이고, <b>㉠ − ㉡ = ' + diff + '</b>일 때, 더 큰 수 <b>㉠</b>은 얼마인가요?',
          speechText: '기역 더하기 니은은 ' + sum + '이고 기역 빼기 니은은 ' + diff + '일 때 기역은 얼마인가요?',
          visual: {
            type: 'clue-box',
            title: '두 수의 합과 차',
            clues: [
              '㉠ + ㉡ = <b>' + sum + '</b>',
              '㉠ − ㉡ = <b>' + diff + '</b>'
            ]
          },
          inputType: 'keypad',
          answer: String(a),
          answerDisplay: a + ' (㉡ = ' + b + ')',
          hints: [
            '합이 ' + sum + '이 되는 두 수 짝꿍을 떠올려 보세요!',
            a + ' + ' + b + ' = ' + sum + '이고, ' + a + ' − ' + b + ' = ' + diff + '예요!',
            '따라서 ㉠ = ' + a + '이에요!'
          ],
          explanation: a + ' + ' + b + ' = ' + sum + ', ' + a + ' − ' + b + ' = ' + diff + '이므로 ㉠ = ' + a + '입니다.',
          parentTip: '합과 차가 주어진 두 수 추론을 표나 짝꿍 찾기로 해결하는 초2 사고력 유형입니다.'
        };
      }
    },
    {
      id: 'u21_3_lv4_magic_line_three',
      lessonIds: ['2-1-u3-l5', '2-1-u3-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const lineSum = rng.pick([60, 70, 80]);
        const center = rng.int(14, 24);
        const a = rng.int(15, 28);
        const b = lineSum - a - center;
        const c = rng.int(16, 29);
        const d = lineSum - c - center;
        if (b < 10 || d < 10) return null;
        return {
          fp: 'u21_3_mline_' + lineSum + '_' + center + '_' + a + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-1-u3-l5',
          sourceTag: '★심화 · 세 수의 합 퍼즐',
          prompt: '가운데 수 <b>' + center + '</b>을 지나는 가로줄과 세로줄의 세 수의 합이 각각 <b>' + lineSum + '</b>으로 같습니다. <b>★</b>에 알맞은 수는 얼마인가요?',
          speechText: '세 수의 합이 각각 ' + lineSum + '일 때 별표에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'cross-sum-puzzle',
            top: c,
            center: center,
            bottom: '★',
            left: a,
            right: b,
            sumLabel: '가로·세로 합 = ' + lineSum
          },
          inputType: 'keypad',
          answer: String(d),
          answerDisplay: String(d),
          hints: [
            '세로줄의 세 수를 더하면 ' + c + ' + ' + center + ' + ★ = ' + lineSum + '이에요.',
            '먼저 ' + c + ' + ' + center + ' = ' + (c + center) + '을 구해요.',
            '★ = ' + lineSum + ' − ' + (c + center) + ' = ' + d + '이에요!'
          ],
          explanation: c + ' + ' + center + ' = ' + (c + center) + '이므로 ★ = ' + lineSum + ' − ' + (c + center) + ' = ' + d + '입니다.',
          parentTip: '세 수의 합 퍼즐의 기초가 되는 가로·세로 합 일정 추론 문항입니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-1-u3', templates);
})(window);
