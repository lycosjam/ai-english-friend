/* =========================================================
   grades/g2/bank-2-1-u1.js · 2학년 1학기 1단원 [세 자리 수] 문제은행
   - 2022 개정 2-1 교과서(12~31쪽) & 수학익힘(5~18쪽) 100% 준수
   - 7개 전 차시(l1~l7) × 4단계(개념·유형·응용·심화) 완전 커버 · 43종 파라미터 템플릿
   - 선행 금지: ×·÷ 기호, 1000 초과 숫자, 세 자리 받아내림 뺄셈 금지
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
    /* ======================== LV.1 개념문제 (11종) ======================== */
    {
      id: 'u21_1_lv1_make100',
      lessonIds: ['2-1-u1-l1'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const mode = rng.pick(['rods', 'add1', 'add10']);
        if (mode === 'rods') {
          const have = rng.int(3, 9);
          const need = 10 - have;
          return {
            fp: 'u21_1_m100_r_' + have,
            lessonId: (ctx && ctx.lessonId) || '2-1-u1-l1',
            sourceTag: '교과서 개념',
            prompt: '10 모형이 <b>' + have + '개</b> 있습니다. <b>100</b>이 되려면 10 모형이 몇 개 더 있어야 할까요?',
            visual: { type: 'base10-3digit', h: 0, t: have, o: 0, hideEmpty: true },
            inputType: 'keypad',
            answerUnit: '개',
            answer: String(need),
            answerDisplay: need + '개',
            hints: ['10 모형이 10개 모이면 100이 돼요.', '지금 10 모형이 ' + have + '개 있어요.', '10 − ' + have + ' = ' + need + '개 더 있어야 해요!'],
            explanation: '10이 10개이면 100이므로 10 − ' + have + ' = ' + need + '개 더 있어야 합니다.',
            parentTip: '‘10이 10개 모이면 100’ 원리를 수 모형 그림을 세어 보며 익히게 해 주세요.'
          };
        }
        const n = mode === 'add1' ? rng.int(91, 99) : rng.pick([20, 30, 40, 50, 60, 70, 80, 90]);
        const need = 100 - n;
        return {
          fp: 'u21_1_m100_n_' + n,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l1',
          sourceTag: '교과서 개념',
          prompt: '<b>' + n + '</b>보다 얼마만큼 더 큰 수가 <b>100</b>일까요?',
          visual: { type: 'formula-card', html: '<b>' + n + ' +</b> <span class="inline-blank"></span> <b>= 100</b>' },
          inputType: 'keypad',
          answer: String(need),
          answerDisplay: String(need),
          hints: ['100은 99보다 1 큰 수, 90보다 10 큰 수예요.', n + '에서 100까지 뛰어 세어 보세요.', n + ' + ' + need + ' = 100이에요!'],
          explanation: n + '에서 ' + need + '만큼 더 크면 100이 됩니다.',
          parentTip: '100 만들기 짝꿍(90+10, 80+20, 95+5 등)은 세 자리 수의 가장 중요한 기초입니다.'
        };
      }
    },
    {
      id: 'u21_1_lv1_90_rel_seq',
      lessonIds: ['2-1-u1-l1'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const mode = rng.pick(['seq1', 'seq10', 'prev99']);
        if (mode === 'seq1') {
          const start = rng.int(92, 96);
          const seq = [start, start + 1, start + 2, start + 3, start + 4];
          const bIdx = rng.pick([3, 4]);
          const ans = seq[bIdx];
          return {
            fp: 'u21_1_90s1_' + start + '_' + bIdx,
            lessonId: (ctx && ctx.lessonId) || '2-1-u1-l1',
            sourceTag: '교과서 개념',
            prompt: '<b>1씩</b> 이어 세었습니다. □ 안에 알맞은 수를 써넣으세요.',
            visual: {
              type: 'skip-train',
              items: seq.map(function (v, i) { return i === bIdx ? { val: '?', blank: true } : { val: String(v) }; })
            },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: ['앞 수보다 1만큼 더 큰 수를 차례로 써요.', '99보다 1만큼 더 큰 수는 100이에요.', '정답은 ' + ans + '이에요!'],
            explanation: '1씩 세면 ' + seq.join(' → ') + '이므로 □ = ' + ans + '입니다.',
            parentTip: '99에서 1이 더 커지면 100이 된다는 관계를 자연스럽게 연결해 주세요.'
          };
        }
        if (mode === 'seq10') {
          const start = rng.pick([50, 60]);
          const seq = [start, start + 10, start + 20, start + 30, start + 40];
          const bIdx = 4;
          const ans = seq[bIdx];
          return {
            fp: 'u21_1_90s10_' + start,
            lessonId: (ctx && ctx.lessonId) || '2-1-u1-l1',
            sourceTag: '교과서 개념',
            prompt: '<b>10씩</b> 뛰어 세었습니다. □ 안에 알맞은 수를 써넣으세요.',
            visual: {
              type: 'skip-train',
              items: seq.map(function (v, i) { return i === bIdx ? { val: '?', blank: true } : { val: String(v) }; })
            },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: ['10씩 커지고 있어요.', '90보다 10만큼 더 큰 수는 100이에요.', '정답은 ' + ans + '이에요!'],
            explanation: '10씩 뛰어 세면 ' + seq.join(' → ') + '이므로 □ = ' + ans + '입니다.',
            parentTip: '10이 10개 모이면 100이 됨을 10씩 뛰어 세기로 확인해 보세요.'
          };
        }
        const gap = rng.pick([1, 2, 3, 4, 5, 10]);
        const ans = 100 - gap;
        return {
          fp: 'u21_1_90p_' + gap,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l1',
          sourceTag: '교과서 개념',
          prompt: '<b>100</b>보다 <b>' + gap + '만큼 더 작은 수</b>는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + ans + ' + ' + gap + ' = 100</b>'.replace(String(ans), '<span class="inline-blank"></span>') },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['100에서 ' + gap + '만큼 거꾸로 세어 보세요.', gap === 10 ? '90에서 10이 커지면 100이에요.' : ('99에서 시작해 ' + gap + '칸 세어 보세요.'), '정답은 ' + ans + '이에요!'],
          explanation: '100보다 ' + gap + '만큼 더 작은 수는 ' + ans + '입니다.',
          parentTip: '100 바로 앞의 수들(99, 98, 95, 90)과의 관계를 함께 익혀 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv1_hundreds',
      lessonIds: ['2-1-u1-l2'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const h = rng.int(2, 9);
        const ans = h * 100;
        return {
          fp: 'u21_1_hh_' + h,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l2',
          sourceTag: '교과서 개념',
          prompt: '100 모형이 <b>' + h + '개</b> 있습니다. 얼마를 나타낼까요?',
          visual: { type: 'base10-3digit', h: h, t: 0, o: 0, hideEmpty: true },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + ' (' + ko.readNumber(ans) + ')',
          hints: ['100 모형 1개는 100이에요.', '100씩 ' + h + '번 세어 보세요.', '100이 ' + h + '개이면 ' + ans + '(' + ko.readNumber(ans) + ')이에요!'],
          explanation: '100이 ' + h + '개이면 ' + ans + '이라 쓰고 ' + ko.readNumber(ans) + '이라고 읽습니다.',
          parentTip: '‘오백 → 500’처럼 읽기와 쓰기를 함께 소리 내어 확인해 보세요.'
        };
      }
    },
    {
      id: 'u21_1_lv1_hundreds_nl',
      lessonIds: ['2-1-u1-l2'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const startH = rng.int(1, 4);
        const bIdx = rng.int(1, 4);
        const ans = (startH + bIdx) * 100;
        const ticks = [0, 1, 2, 3, 4, 5].map(function (i) {
          const val = (startH + i) * 100;
          if (i === bIdx) return { label: '', blank: true, placeholder: '□', highlight: true, arrowLabel: '▼' };
          return { label: String(val) };
        });
        return {
          fp: 'u21_1_hnl_' + startH + '_' + bIdx,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l2',
          sourceTag: '교과서 개념',
          prompt: '수직선을 보고 □ 안에 알맞은 <b>몇백</b>을 써넣으세요.',
          visual: { type: 'number-line', ticks: ticks },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['큰 눈금 한 칸이 100씩 커지고 있어요.', (startH * 100) + '에서 100씩 ' + bIdx + '번 뛰었어요.', '정답은 ' + ans + '이에요!'],
          explanation: '100씩 커지는 수직선이므로 □ = ' + ans + '입니다.',
          parentTip: '수직선에서 몇백의 순서를 눈으로 확인하며 소리 내어 읽어 보세요.'
        };
      }
    },
    {
      id: 'u21_1_lv1_b10_3d',
      lessonIds: ['2-1-u1-l3', '2-1-u1-l7'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const h = rng.int(1, 7);
        const t = rng.int(0, 7);
        const o = rng.int(0, 7);
        if (t === 0 && o === 0) return null;
        const ans = h * 100 + t * 10 + o;
        return {
          fp: 'u21_1_b10_' + ans,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l3',
          sourceTag: '교과서 개념',
          prompt: '수 모형이 나타내는 세 자리 수를 써 보세요.',
          visual: { type: 'base10-3digit', h: h, t: t, o: o },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + ' (' + ko.readNumber(ans) + ')',
          hints: ['100 모형 ' + h + '개, 10 모형 ' + t + '개, 1 모형 ' + o + '개예요.', '백의 자리 ' + h + ', 십의 자리 ' + t + ', 일의 자리 ' + o + '를 차례로 써요.', '정답은 ' + ans + '이에요!'],
          explanation: '100이 ' + h + '개, 10이 ' + t + '개, 1이 ' + o + '개이므로 ' + ans + '(' + ko.readNumber(ans) + ')입니다.',
          parentTip: '십의 자리나 일의 자리가 0일 때 빈 자리에 0을 꼭 써야 함을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv1_read_write',
      lessonIds: ['2-1-u1-l3'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const h = rng.int(1, 9);
        const t = rng.pick([0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
        const o = rng.int(1, 9);
        const n = h * 100 + t * 10 + o;
        const ans = ko.readNumber(n);
        const d1 = ko.readNumber((h === 9 ? 8 : h + 1) * 100 + t * 10 + o);
        const d2 = ko.readNumber(h * 100 + ((t + 1) % 10) * 10 + o);
        const d3 = ko.readNumber(h * 100 + t * 10 + (o === 9 ? 1 : o + 1));
        const d4 = ko.readNumber(o * 100 + t * 10 + h);
        return {
          fp: 'u21_1_rw_' + n,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l3',
          sourceTag: '교과서 개념',
          prompt: '다음 수를 바르게 읽은 것을 고르세요.',
          speechText: '다음 수를 바르게 읽은 것을 고르세요.',
          visual: { type: 'formula-card', html: '<span class="prompt-big-num">' + n + '</span>' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [d1, d2, d3, d4]),
          answer: ans,
          answerDisplay: ans,
          hints: ['백의 자리 ' + h + ', 십의 자리 ' + t + ', 일의 자리 ' + o + '예요.', '0이 있는 자리는 읽지 않고, ‘일백·일십’은 그냥 ‘백·십’이라고 읽어요.', '바르게 읽으면 ' + ans + '이에요!'],
          explanation: n + '은 ' + ans + '이라고 읽습니다.',
          parentTip: '‘305 → 삼백오’처럼 중간에 0이 들어간 수 읽기를 꼭 소리 내어 연습해 보세요.'
        };
      }
    },
    {
      id: 'u21_1_lv1_word_to_num_3d',
      lessonIds: ['2-1-u1-l3'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const h = rng.int(2, 9);
        const t = rng.pick([0, 0, 1, 3, 5, 7, 8]);
        const o = rng.pick([0, 2, 4, 6, 8, 9]);
        if (t === 0 && o === 0) return null;
        const ans = h * 100 + t * 10 + o;
        const word = ko.readNumber(ans);
        return {
          fp: 'u21_1_w2n_' + ans,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l3',
          sourceTag: '익힘 핵심개념',
          prompt: '<b>‘' + word + '’</b>을 숫자로 바르게 써 보세요.',
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '백의 자리는 ' + h + ', 십의 자리는 ' + t + ', 일의 자리는 ' + o + '예요.',
            '비어 있는 자리는 0을 꼭 써 넣어요!',
            '정답은 ' + ans + '이에요!'
          ],
          explanation: word + '을 숫자로 쓰면 ' + ans + '입니다.',
          parentTip: '한글로 읽은 수를 숫자로 쓸 때 0이 들어가는 자리를 빠뜨리지 않도록 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv1_expand_sum_3d',
      lessonIds: ['2-1-u1-l4', '2-1-u1-l7'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const h = rng.int(2, 9);
        const t = rng.int(1, 9);
        const o = rng.int(1, 9);
        const n = h * 100 + t * 10 + o;
        const hidePos = rng.pick([0, 1, 2]);
        const ans = hidePos === 0 ? h * 100 : (hidePos === 1 ? t * 10 : o);
        const p0 = hidePos === 0 ? '<span class="inline-blank"></span>' : '<b>' + (h * 100) + '</b>';
        const p1 = hidePos === 1 ? '<span class="inline-blank"></span>' : '<b>' + (t * 10) + '</b>';
        const p2 = hidePos === 2 ? '<span class="inline-blank"></span>' : '<b>' + o + '</b>';
        return {
          fp: 'u21_1_exp_' + n + '_' + hidePos,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l4',
          sourceTag: '익힘 핵심개념',
          prompt: '자릿값의 합을 보고 □ 안에 알맞은 수를 써넣으세요.',
          visual: { type: 'formula-card', html: '<b>' + n + ' =</b> ' + p0 + ' <b>+</b> ' + p1 + ' <b>+</b> ' + p2 },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            n + '에서 ' + h + '은 ' + (h * 100) + ', ' + t + '은 ' + (t * 10) + ', ' + o + '은 ' + o + '을 나타내요.',
            '빈칸에 알맞은 자릿값은 ' + ans + '이에요!'
          ],
          explanation: n + ' = ' + (h * 100) + ' + ' + (t * 10) + ' + ' + o + '이므로 □ = ' + ans + '입니다.',
          parentTip: '세 자리 수를 각 자리 값의 합으로 전개하는 교과서 기본 식입니다.'
        };
      }
    },
    {
      id: 'u21_1_lv1_skip_basic',
      lessonIds: ['2-1-u1-l5'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const step = rng.pick([1, 10, 100]);
        const start = step === 100 ? rng.int(1, 6) * 100 + rng.pick([0, 0, 10, 20, 40]) : rng.int(120, 960);
        const seq = [0, 1, 2, 3, 4].map(function (i) { return start + i * step; });
        if (seq[4] > 1000) return null;
        const bIdx = rng.pick([3, 4]);
        const ans = seq[bIdx];
        return {
          fp: 'u21_1_sk1_' + start + '_' + step + '_' + bIdx,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l5',
          sourceTag: '교과서 개념',
          prompt: '<b>' + step + '씩</b> 뛰어 세었습니다. □ 안에 알맞은 수를 써넣으세요.',
          visual: {
            type: 'skip-train',
            items: seq.map(function (v, i) { return i === bIdx ? { val: '?', blank: true } : { val: String(v) }; })
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [step + '씩 커지므로 앞 수에 ' + step + '을 더해요.', seq[bIdx - 1] + '에서 ' + step + '만큼 더 큰 수는 얼마일까요?', seq[bIdx - 1] + ' + ' + step + ' = ' + ans + '이에요!'],
          explanation: step + '씩 뛰어 세면 ' + seq.join(' → ') + '이므로 □ = ' + ans + '입니다.',
          parentTip: '어느 자리 숫자가 1씩 커지는지 손가락으로 짚으며 세어 보게 하세요.'
        };
      }
    },
    {
      id: 'u21_1_lv1_thousand_intro',
      lessonIds: ['2-1-u1-l5', '2-1-u1-l7'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const mode = rng.pick(['train1', 'nl10', 'nl100']);
        if (mode === 'train1') {
          return {
            fp: 'u21_1_th_t1',
            lessonId: (ctx && ctx.lessonId) || '2-1-u1-l5',
            sourceTag: '교과서 개념 · 1000 알아보기',
            prompt: '<b>999</b>보다 <b>1만큼 더 큰 수</b>는 얼마인가요? □ 안에 알맞은 수를 써넣으세요.',
            visual: {
              type: 'skip-train',
              items: [
                { val: '996' },
                { val: '997' },
                { val: '998' },
                { val: '999', hi: true },
                { val: '?', blank: true }
              ]
            },
            inputType: 'keypad',
            answer: '1000',
            answerDisplay: '1000 (천)',
            hints: ['999에서 1씩 더 세어 보아요.', '999보다 1만큼 더 큰 수는 천이에요.', '숫자로 쓰면 1000이에요!'],
            explanation: '999보다 1만큼 더 큰 수는 1000이라 쓰고 천이라고 읽습니다.',
            parentTip: '세 자리 수의 마지막 수인 999 다음이 1000(천)임을 자연스럽게 익혀 주세요.'
          };
        }
        if (mode === 'nl10') {
          return {
            fp: 'u21_1_th_nl10',
            lessonId: (ctx && ctx.lessonId) || '2-1-u1-l5',
            sourceTag: '교과서 개념 · 1000 알아보기',
            prompt: '<b>10씩</b> 뛰어 센 수직선입니다. □ 안에 알맞은 수를 써넣으세요.',
            visual: {
              type: 'number-line',
              ticks: [
                { label: '960' },
                { label: '970' },
                { label: '980' },
                { label: '990' },
                { label: '', blank: true, placeholder: '□', highlight: true, arrowLabel: '▼' }
              ]
            },
            inputType: 'keypad',
            answer: '1000',
            answerDisplay: '1000 (천)',
            hints: ['10씩 커지는 수직선이에요.', '990보다 10만큼 더 큰 수예요.', '정답은 1000이에요!'],
            explanation: '990에서 10만큼 더 큰 수는 1000(천)입니다.',
            parentTip: '990 → 1000을 10씩 뛰어 세기로 확인하며 1000의 크기를 느껴 보세요.'
          };
        }
        return {
          fp: 'u21_1_th_nl100',
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l5',
          sourceTag: '교과서 개념 · 1000 알아보기',
          prompt: '<b>100씩</b> 뛰어 센 수직선입니다. □ 안에 알맞은 수를 써넣으세요.',
          visual: {
            type: 'number-line',
            ticks: [
              { label: '600' },
              { label: '700' },
              { label: '800' },
              { label: '900' },
              { label: '', blank: true, placeholder: '□', highlight: true, arrowLabel: '▼' }
            ]
          },
          inputType: 'keypad',
          answer: '1000',
          answerDisplay: '1000 (천)',
          hints: ['100씩 커지는 수직선이에요.', '900보다 100만큼 더 큰 수예요.', '정답은 1000이에요!'],
          explanation: '900에서 100만큼 더 큰 수는 1000(천)입니다.',
          parentTip: '100씩 900에서 한 번 더 뛰면 1000이 됨을 눈으로 확인해 보세요.'
        };
      }
    },
    {
      id: 'u21_1_lv1_cmp_basic',
      lessonIds: ['2-1-u1-l6'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a = rng.int(120, 960);
        let b = a + rng.pick([-200, -100, -30, -10, -4, 4, 10, 30, 100, 200]);
        if (b < 100 || b > 999 || b === a) b = a + (a > 500 ? -20 : 20);
        const ans = a > b ? '>' : '<';
        return {
          fp: 'u21_1_cmp1_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          sourceTag: '교과서 개념',
          prompt: '두 수의 크기를 비교하여 ○ 안에 <b>&gt;, =, &lt;</b>를 알맞게 써넣으세요.',
          visual: { type: 'compare-box', left: String(a), right: String(b) },
          inputType: 'compare',
          answer: ans,
          answerDisplay: ans,
          hints: ['먼저 백의 자리 숫자부터 비교해 보세요.', '백의 자리가 같으면 십의 자리, 일의 자리 순서로 비교해요.', a + ' ' + ans + ' ' + b + '이에요!'],
          explanation: '높은 자리부터 비교하면 ' + a + ' ' + ans + ' ' + b + '입니다.',
          parentTip: '‘악어 입이 큰 수 쪽으로 벌어진다’고 알려 주면 부등호 방향을 쉽게 기억합니다.'
        };
      }
    },

    /* ======================== LV.2 유형문제 (13종) ======================== */
    {
      id: 'u21_1_lv2_near_hundred',
      lessonIds: ['2-1-u1-l2'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const h = rng.int(2, 8);
        const isBigger = rng.bool();
        const stepCnt = rng.pick([1, 2]);
        const delta = stepCnt * 100;
        const base = h * 100;
        const ans = isBigger ? (base + delta) : (base - delta);
        if (ans < 100 || ans > 900) return null;
        return {
          fp: 'u21_1_nh_' + base + '_' + (isBigger ? 'p' : 'm') + delta,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l2',
          sourceTag: '익힘 핵심유형',
          prompt: '<b>' + base + '</b>보다 <b>' + delta + '만큼 더 ' + (isBigger ? '큰' : '작은') + ' 수</b>는 얼마인가요?',
          visual: { type: 'base10-3digit', h: h, t: 0, o: 0, hideEmpty: true },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + ' (' + ko.readNumber(ans) + ')',
          hints: [
            '100 모형이 ' + h + '개 있는 수는 ' + base + '이에요.',
            '100 모형을 ' + stepCnt + '개 더 ' + (isBigger ? '놓으면' : '빼면') + ' 모두 ' + (ans / 100) + '개가 돼요.',
            '정답은 ' + ans + '이에요!'
          ],
          explanation: base + '보다 ' + delta + '만큼 더 ' + (isBigger ? '큰' : '작은') + ' 수는 ' + ans + '입니다.',
          parentTip: '몇백에서 100·200씩 커지고 작아지는 감각을 수 모형으로 익혀 보세요.'
        };
      }
    },
    {
      id: 'u21_1_lv2_digit_value',
      lessonIds: ['2-1-u1-l4', '2-1-u1-l7'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const d = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
        const numStr = '' + d[0] + d[1] + d[2];
        const pos = rng.int(0, 2);
        const mult = pos === 0 ? 100 : (pos === 1 ? 10 : 1);
        const ans = d[pos] * mult;
        const highlighted = numStr.slice(0, pos) + '<u class="u-hl">' + d[pos] + '</u>' + numStr.slice(pos + 1);
        const placeName = pos === 0 ? '백의 자리' : (pos === 1 ? '십의 자리' : '일의 자리');
        return {
          fp: 'u21_1_dv_' + numStr + '_' + pos,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l4',
          sourceTag: '익힘 핵심유형',
          prompt: '밑줄 친 숫자가 실제로 나타내는 값은 얼마인가요?<br><span class="prompt-big-num">' + highlighted + '</span>',
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['밑줄 친 숫자 ' + d[pos] + '은 ' + placeName + '에 있어요.', placeName + '의 숫자 ' + d[pos] + '은 ' + mult + '이 ' + d[pos] + '개라는 뜻이에요.', '따라서 ' + ans + '을 나타내요!'],
          explanation: numStr + '에서 ' + d[pos] + '은 ' + placeName + ' 숫자이므로 ' + ans + '을 나타냅니다.',
          parentTip: '‘숫자(예: 4)’와 ‘나타내는 값(예: 400)’의 차이를 구분하는 1단원 핵심 유형입니다.'
        };
      }
    },
    {
      id: 'u21_1_lv2_coin_100_10',
      lessonIds: ['2-1-u1-l3'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const c100 = rng.int(2, 7);
        const c10 = rng.int(1, 8);
        const ans = c100 * 100 + c10 * 10;
        return {
          fp: 'u21_1_coin_' + c100 + '_' + c10,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l3',
          sourceTag: '익힘 핵심유형',
          prompt: '저금통에 들어 있는 동전은 모두 얼마인가요?',
          visual: { type: 'coin-bill-set', b1000: 0, c100: c100, c10: c10 },
          inputType: 'keypad',
          answerUnit: '원',
          answer: String(ans),
          answerDisplay: ans + '원',
          hints: ['100원 동전이 ' + c100 + '개이면 ' + (c100 * 100) + '원이에요.', '10원 동전이 ' + c10 + '개이면 ' + (c10 * 10) + '원이에요.', (c100 * 100) + ' + ' + (c10 * 10) + ' = ' + ans + '원이에요!'],
          explanation: '100원 ' + c100 + '개 = ' + (c100 * 100) + '원, 10원 ' + c10 + '개 = ' + (c10 * 10) + '원이므로 모두 ' + ans + '원입니다.',
          parentTip: '동전 금액 세기는 실생활에서 백과 십의 자릿값을 익히기 가장 좋은 활동입니다.'
        };
      }
    },
    {
      id: 'u21_1_lv2_market_price_3d',
      lessonIds: ['2-1-u1-l3', '2-1-u1-l7'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const goods = rng.pick(['공책', '연필 묶음', '색연필', '장난감 블록', '스티커북', '지우개 세트']);
        const c100 = rng.int(2, 7);
        const c10 = rng.int(1, 6);
        const c1 = rng.int(1, 8);
        const ans = c100 * 100 + c10 * 10 + c1;
        return {
          fp: 'u21_1_mkt_' + c100 + '_' + c10 + '_' + c1,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l3',
          sourceTag: '익힘 핵심유형 · 세 자리 금액',
          prompt: goods + ' 값을 아래 동전으로 딱 맞게 냈습니다. ' + goods + '의 값은 얼마인가요?',
          visual: { type: 'coin-bill-set', b1000: 0, c100: c100, c10: c10, c1: c1 },
          inputType: 'keypad',
          answerUnit: '원',
          answer: String(ans),
          answerDisplay: ans + '원',
          hints: [
            '100원 ' + c100 + '개는 ' + (c100 * 100) + '원이에요.',
            '10원 ' + c10 + '개는 ' + (c10 * 10) + '원, 1원 ' + c1 + '개는 ' + c1 + '원이에요.',
            '모두 더하면 ' + ans + '원이에요!'
          ],
          explanation: (c100 * 100) + '원 + ' + (c10 * 10) + '원 + ' + c1 + '원 = ' + ans + '원입니다.',
          parentTip: '백·십·일 자리와 100원·10원·1원 모형을 1:1로 연결해 읽어 보세요.'
        };
      }
    },
    {
      id: 'u21_1_lv2_bundle_10_to_100',
      lessonIds: ['2-1-u1-l2', '2-1-u1-l3'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const h = rng.int(2, 8);
        const tens = h * 10;
        const askTens = (ctx && ctx.lessonId === '2-1-u1-l2') ? true : rng.bool();
        if (askTens) {
          return {
            fp: 'u21_1_b10t_' + h,
            lessonId: (ctx && ctx.lessonId) || '2-1-u1-l2',
            sourceTag: '익힘 핵심유형',
            prompt: '<b>' + (h * 100) + '</b>은 10이 모두 몇 개인 수인가요?',
            visual: { type: 'formula-card', html: '<b>' + (h * 100) + ' = 10이</b> <span class="inline-blank"></span> <b>개</b>' },
            inputType: 'keypad',
            answerUnit: '개',
            answer: String(tens),
            answerDisplay: tens + '개',
            hints: ['100은 10이 10개예요.', '200은 10이 20개, 300은 10이 30개예요.', (h * 100) + '은 10이 ' + tens + '개예요!'],
            explanation: '100은 10이 10개이므로 ' + (h * 100) + '은 10이 ' + tens + '개인 수입니다.',
            parentTip: '‘100 = 10이 10개’를 확장해 몇백이 10이 몇십 개인지 연결해 주세요.'
          };
        }
        const extra10 = rng.int(1, 8);
        const total = h * 100 + extra10 * 10;
        const cnt10 = h * 10 + extra10;
        return {
          fp: 'u21_1_t2n_' + cnt10,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l3',
          sourceTag: '익힘 핵심유형',
          prompt: '10이 <b>' + cnt10 + '개</b>인 수는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>10이 ' + cnt10 + '개 =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answer: String(total),
          answerDisplay: String(total),
          hints: ['10이 10개이면 100이에요.', '10이 ' + (h * 10) + '개이면 ' + (h * 100) + ', 남은 10이 ' + extra10 + '개이면 ' + (extra10 * 10) + '이에요.', (h * 100) + ' + ' + (extra10 * 10) + ' = ' + total + '이에요!'],
          explanation: '10이 ' + cnt10 + '개이면 ' + (h * 100) + ' + ' + (extra10 * 10) + ' = ' + total + '입니다.',
          parentTip: '‘10이 24개 = 240’처럼 뒤에 0이 하나 붙는 규칙을 스스로 발견하게 해 보세요.'
        };
      }
    },
    {
      id: 'u21_1_lv2_chart_place_filter',
      lessonIds: ['2-1-u1-l4', '2-1-u1-l7'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const target = rng.int(2, 8);
        const otherPool = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (x) { return x !== target; });
        const placeIdx = rng.pick([0, 1, 2]);
        const placeName = placeIdx === 0 ? '백의 자리' : (placeIdx === 1 ? '십의 자리' : '일의 자리');
        const names = rng.shuffle(NAMES).slice(0, 4);
        const ansIdx = rng.int(0, 3);
        const rows = names.map(function (nm, idx) {
          const ds = rng.shuffle(otherPool).slice(0, 3);
          if (idx === ansIdx) ds[placeIdx] = target;
          return [nm, String(ds[0] * 100 + ds[1] * 10 + ds[2])];
        });
        const ans = names[ansIdx];
        const ansNum = rows[ansIdx][1];
        return {
          fp: 'u21_1_cpf_' + target + '_' + placeIdx + '_' + ansNum,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l4',
          needsFormulaLine: false,
          sourceTag: '익힘 핵심유형 · 표 해석',
          prompt: '표를 보고 <b>' + placeName + ' 숫자가 ' + target + '</b>인 수를 가진 친구를 고르세요.',
          visual: {
            type: 'info-table',
            headers: ['이름', '가진 수'],
            rows: rows
          },
          inputType: 'choice',
          choices: rng.shuffle(names.slice()),
          answer: ans,
          answerDisplay: ans + ' (' + ansNum + ')',
          hints: [
            placeName + '는 ' + (placeIdx === 0 ? '맨 앞' : (placeIdx === 1 ? '가운데' : '맨 뒤')) + ' 자리예요.',
            placeName + ' 숫자가 ' + target + '인 수는 ' + ansNum + '이에요.',
            '정답은 ' + ans + '이에요!'
          ],
          explanation: ansNum + '의 ' + placeName + ' 숫자가 ' + target + '이므로 정답은 ' + ans + '입니다.',
          parentTip: '표에 적힌 네 수에서 묻는 자리 숫자에 동그라미를 쳐 가며 찾아보세요.'
        };
      }
    },
    {
      id: 'u21_1_lv2_skip_cross100',
      lessonIds: ['2-1-u1-l5', '2-1-u1-l7'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const h = rng.int(2, 7);
        const start = h * 100 + 80;
        const seq = [start, start + 10, start + 20, start + 30, start + 40];
        const bIdx = rng.pick([2, 3]);
        const ans = seq[bIdx];
        return {
          fp: 'u21_1_skc_' + start + '_' + bIdx,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l5',
          sourceTag: '익힘 핵심유형',
          prompt: '규칙에 따라 뛰어 세었습니다. <b>□</b> 안에 알맞은 수를 구해 보세요.',
          visual: {
            type: 'skip-train',
            items: seq.map(function (v, i) { return i === bIdx ? { val: '?', blank: true } : { val: String(v) }; })
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['10씩 커지고 있어요!', (h * 100 + 90) + '에서 10이 커지면 다음 백인 ' + ((h + 1) * 100) + '이 돼요!', '따라서 □ = ' + ans + '이에요!'],
          explanation: '10씩 뛰어 세면 ' + seq.join(' → ') + '이므로 □ = ' + ans + '입니다.',
          parentTip: '290 → 300처럼 백의 자리가 바뀌는 고비에서 뛰어 세기 실수가 가장 많습니다.'
        };
      }
    },
    {
      id: 'u21_1_lv2_find_skip_step',
      lessonIds: ['2-1-u1-l5'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const step = rng.pick([1, 10, 100]);
        const start = step === 100 ? rng.int(1, 5) * 100 + rng.pick([10, 25, 40]) : rng.int(210, 790);
        const seq = [0, 1, 2, 3, 4].map(function (i) { return start + i * step; });
        if (seq[4] > 1000) return null;
        const ans = step + '씩';
        const choices = uniqueChoices(rng, ans, ['1씩', '10씩', '100씩', '5씩']);
        const placeName = step === 100 ? '백의 자리' : (step === 10 ? '십의 자리' : '일의 자리');
        return {
          fp: 'u21_1_fstep_' + start + '_' + step,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l5',
          sourceTag: '익힘 핵심유형 · 뛰어 세기 규칙',
          prompt: '아래 수들은 <b>몇씩</b> 뛰어 센 것인가요?',
          visual: {
            type: 'skip-train',
            items: seq.map(function (v) { return { val: String(v) }; })
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: ['어느 자리 숫자가 1씩 커지는지 살펴보세요.', placeName + ' 숫자가 1씩 커지고 있어요.', '따라서 ' + ans + ' 뛰어 센 거예요!'],
          explanation: placeName + ' 숫자가 1씩 커지므로 ' + ans + ' 뛰어 센 것입니다.',
          parentTip: '변하는 자리가 일·십·백 중 어디인지 찾으면 규칙을 단번에 알 수 있습니다.'
        };
      }
    },
    {
      id: 'u21_1_lv2_skip_backward',
      lessonIds: ['2-1-u1-l5'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const step = rng.pick([1, 10, 100]);
        const start = step === 100 ? rng.int(6, 9) * 100 + rng.int(10, 75) : rng.int(410, 890);
        const seq = [0, 1, 2, 3, 4].map(function (i) { return start - i * step; });
        const bIdx = rng.pick([3, 4]);
        const ans = seq[bIdx];
        return {
          fp: 'u21_1_skb_' + start + '_' + step + '_' + bIdx,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l5',
          sourceTag: '익힘 핵심유형',
          prompt: '<b>' + step + '씩 거꾸로</b> 뛰어 세었습니다. <b>□</b> 안에 알맞은 수를 구해 보세요.',
          visual: {
            type: 'skip-train',
            items: seq.map(function (v, i) { return i === bIdx ? { val: '?', blank: true } : { val: String(v) }; })
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '거꾸로 뛰어 세면 갈수록 ' + step + '씩 작아져요!',
            seq[bIdx - 1] + ' − ' + step + ' = ' + ans + '이에요!'
          ],
          explanation: step + '씩 거꾸로 뛰어 세면 ' + seq.join(' → ') + '이므로 □ = ' + ans + '입니다.',
          parentTip: '커지는 뛰어 세기뿐 아니라 작아지는 거꾸로 뛰어 세기도 교과서·익힘책 단골 문제입니다.'
        };
      }
    },
    {
      id: 'u21_1_lv2_numberline_3d',
      lessonIds: ['2-1-u1-l5'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const base = rng.int(2, 8) * 100;
        const idx = rng.int(1, 4);
        const ans = base + idx * 10;
        const ticks = [0, 1, 2, 3, 4, 5].map(function (i) {
          const val = base + i * 10;
          if (i === idx) return { label: '', blank: true, placeholder: '★', highlight: true, arrowLabel: '▼' };
          return { label: String(val) };
        });
        return {
          fp: 'u21_1_nl_' + base + '_' + idx,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l5',
          sourceTag: '익힘 핵심유형',
          prompt: '수직선에서 화살표(▼)가 가리키는 <b>★</b>의 수는 얼마인가요?',
          visual: { type: 'number-line', ticks: ticks, subTicks: 5 },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['큰 눈금 한 칸이 10씩 커지고 있어요.', base + '에서 큰 눈금 ' + idx + '칸 오른쪽이에요.', '따라서 ★ = ' + ans + '이에요!'],
          explanation: '큰 눈금 한 칸이 10이므로 ' + base + '에서 ' + (idx * 10) + ' 큰 수인 ' + ans + '입니다.',
          parentTip: '수직선에서는 먼저 이웃한 두 큰 눈금 사이의 간격이 얼마인지 확인하게 하세요.'
        };
      }
    },
    {
      id: 'u21_1_lv2_pick_biggest',
      lessonIds: ['2-1-u1-l6'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const h = rng.int(3, 8);
        const askBig = rng.bool();
        const nums = [
          h * 100 + rng.int(1, 3) * 10 + rng.int(1, 9),
          h * 100 + rng.int(4, 6) * 10 + rng.int(1, 9),
          h * 100 + rng.int(7, 9) * 10 + rng.int(1, 9),
          (h - 1) * 100 + 98
        ];
        const target = askBig ? Math.max.apply(null, nums) : Math.min.apply(null, nums);
        const cardList = rng.shuffle(nums.slice());
        return {
          fp: 'u21_1_pbig_' + nums.join('-') + '_' + (askBig ? 'max' : 'min'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          sourceTag: '익힘 핵심유형',
          prompt: '네 수 중에서 가장 <b>' + (askBig ? '큰' : '작은') + '</b> 수를 고르세요.',
          visual: { type: 'digit-cards', cards: cardList },
          inputType: 'choice',
          choices: cardList.map(String),
          answer: String(target),
          answerDisplay: String(target),
          hints: ['먼저 백의 자리 숫자부터 비교해 보세요.', '백의 자리가 같으면 십의 자리 숫자를 비교해요.', '가장 ' + (askBig ? '큰' : '작은') + ' 수는 ' + target + '이에요!'],
          explanation: '백의 자리 → 십의 자리 순서로 비교하면 가장 ' + (askBig ? '큰' : '작은') + ' 수는 ' + target + '입니다.',
          parentTip: '백의 자리가 작은 수(예: ' + nums[3] + ')는 십의 자리가 9라도 항상 더 작다는 점을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv2_order_three_nums',
      lessonIds: ['2-1-u1-l6'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const h = rng.int(3, 8);
        const a = (h - 1) * 100 + rng.int(75, 96);
        const b = h * 100 + rng.int(12, 38);
        const c = h * 100 + rng.int(45, 89);
        const askDesc = rng.bool();
        const ans = askDesc ? (c + ' → ' + b + ' → ' + a) : (a + ' → ' + b + ' → ' + c);
        const shown = rng.shuffle([a, b, c]);
        return {
          fp: 'u21_1_ord3_' + a + '_' + b + '_' + c + '_' + (askDesc ? 'D' : 'A'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          sourceTag: '익힘 핵심유형',
          prompt: '세 수 <b>' + shown.join(', ') + '</b>을 <b>' + (askDesc ? '큰 수부터' : '작은 수부터') + '</b> 차례대로 나열한 것을 고르세요.',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            askDesc ? (a + ' → ' + b + ' → ' + c) : (c + ' → ' + b + ' → ' + a),
            b + ' → ' + c + ' → ' + a,
            c + ' → ' + a + ' → ' + b
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '백의 자리 숫자를 먼저 비교하고, 같으면 십의 자리 숫자를 비교해요!',
            '크기 순서: ' + a + ' < ' + b + ' < ' + c,
            (askDesc ? '큰 수부터' : '작은 수부터') + ' 쓰면 ' + ans + '이에요!'
          ],
          explanation: a + ' < ' + b + ' < ' + c + '이므로 ' + (askDesc ? '큰 수부터' : '작은 수부터') + ' 나열하면 ' + ans + '입니다.',
          parentTip: '세 수의 크기 비교 문제에서는 먼저 각 수의 백의 자리에 밑줄을 그어 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv2_compare_zero_place',
      lessonIds: ['2-1-u1-l6'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const h = rng.int(2, 8);
        const d = rng.int(2, 9);
        const n1 = h * 100 + d;
        const n2 = h * 100 + d * 10;
        const flip = rng.bool();
        const left = flip ? n2 : n1;
        const right = flip ? n1 : n2;
        const ans = left > right ? '>' : '<';
        return {
          fp: 'u21_1_cmp0_' + left + '_' + right,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          sourceTag: '익힘 핵심유형',
          prompt: '0이 있는 자리에 주의하여 ○ 안에 <b>&gt;, =, &lt;</b>를 알맞게 써넣으세요.',
          visual: { type: 'compare-box', left: String(left), right: String(right) },
          inputType: 'compare',
          answer: ans,
          answerDisplay: ans,
          hints: [
            '백의 자리는 ' + h + '으로 서로 같아요.',
            '십의 자리를 비교하면 ' + Math.floor((left % 100) / 10) + '과 ' + Math.floor((right % 100) / 10) + '이에요!',
            left + ' ' + ans + ' ' + right + '이에요!'
          ],
          explanation: '십의 자리 숫자를 비교하면 ' + left + ' ' + ans + ' ' + right + '입니다.',
          parentTip: '407과 470처럼 숫자 배열은 비슷하지만 0의 위치가 다른 수의 크기를 비교하는 핵심 유형입니다.'
        };
      }
    },

    /* ======================== LV.3 응용문제 (9종) ======================== */
    {
      id: 'u21_1_lv3_regroup_10s',
      lessonIds: ['2-1-u1-l3', '2-1-u1-l7'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const h = rng.int(2, 6);
        const t = rng.int(11, 18);
        const o = rng.int(2, 9);
        const ans = h * 100 + t * 10 + o;
        return {
          fp: 'u21_1_reg_' + h + '_' + t + '_' + o,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l3',
          sourceTag: '응용 · 10 모형 묶기',
          prompt: '100이 <b>' + h + '개</b>, 10이 <b>' + t + '개</b>, 1이 <b>' + o + '개</b>인 수는 얼마인가요?',
          visual: { type: 'base10-3digit', h: h, t: t, o: o, fullWidth: true },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['10이 ' + t + '개 중에서 10개는 100으로 바꿀 수 있어요!', '그러면 100은 ' + (h + 1) + '개, 남은 10은 ' + (t - 10) + '개, 1은 ' + o + '개가 돼요.', '따라서 ' + ans + '이에요!'],
          explanation: '10이 ' + t + '개 = 100이 1개와 10이 ' + (t - 10) + '개이므로 전체 수는 ' + (h + 1) + '00 + ' + ((t - 10) * 10) + ' + ' + o + ' = ' + ans + '입니다.',
          parentTip: '‘10이 13개 = 130’처럼 자릿값이 10을 넘을 때 윗자리로 1 올려 주는 초2 단골 응용 문제입니다.'
        };
      }
    },
    {
      id: 'u21_1_lv3_skip_grid2d',
      lessonIds: ['2-1-u1-l5'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const base = rng.int(1, 5) * 100 + rng.int(1, 5) * 10 + rng.int(1, 8);
        const grid = [
          [base, base + 10, base + 20],
          [base + 100, base + 110, '★']
        ];
        const ans = base + 120;
        return {
          fp: 'u21_1_g2d_' + base,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l5',
          needsFormulaLine: false,
          sourceTag: '응용 · 2차원 뛰어 세기',
          prompt: '오른쪽으로 10씩, 아래로 100씩 뛰어 센 표입니다. <b>★</b>에 알맞은 수는 얼마인가요?',
          visual: { type: 'skip-grid-2d', hintRow: '오른쪽 +10', hintCol: '아래쪽 +100', grid: grid },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['★은 ' + (base + 110) + '의 오른쪽 칸이에요.', (base + 110) + '에서 10만큼 더 커지면 돼요!', (base + 110) + ' + 10 = ' + ans + '이에요!'],
          explanation: (base + 110) + ' + 10 = ' + ans + '입니다. (위 칸 ' + (base + 20) + ' + 100 = ' + ans + '으로도 검산할 수 있어요!)',
          parentTip: '가로 방향(+10)과 세로 방향(+100) 두 가지로 모두 확인해 보면 완벽합니다.'
        };
      }
    },
    {
      id: 'u21_1_lv3_secret_num',
      lessonIds: ['2-1-u1-l4', '2-1-u1-l7'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const h = rng.int(3, 8);
        const t = rng.int(2, 8);
        const o = rng.int(1, 8);
        const ans = h * 100 + t * 10 + o;
        const diffHT = h - t;
        const clue2 = diffHT === 0 ? '십의 자리 숫자는 백의 자리 숫자와 같습니다.' :
          (diffHT > 0 ? ('십의 자리 숫자는 백의 자리 숫자보다 <b>' + diffHT + '</b> 작습니다.') : ('십의 자리 숫자는 백의 자리 숫자보다 <b>' + (-diffHT) + '</b> 큽니다.'));
        return {
          fp: 'u21_1_sec_' + ans,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l4',
          needsFormulaLine: false,
          sourceTag: '응용 · 비밀 수 찾기',
          prompt: '세 가지 설명에 모두 맞는 <b>세 자리 수</b>를 구해 보세요.',
          visual: {
            type: 'clue-box',
            title: '비밀 수 단서',
            clues: [
              '백의 자리 숫자는 <b>' + h + '</b>입니다.',
              clue2,
              '일의 자리 숫자가 나타내는 값은 <b>' + o + '</b>입니다.'
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['백의 자리 숫자는 ' + h + '예요.', '두 번째 단서로 십의 자리 숫자는 ' + t + '임을 알 수 있어요.', '일의 자리 숫자는 ' + o + '이므로 ' + ans + '이에요!'],
          explanation: '백의 자리 ' + h + ', 십의 자리 ' + t + ', 일의 자리 ' + o + '이므로 ' + ans + '입니다.',
          parentTip: '세 자리 빈칸(□ □ □)을 그려 놓고 단서 하나마다 숫자를 채워 넣게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv3_card_max_min',
      lessonIds: ['2-1-u1-l6', '2-1-u1-l7'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const nz = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 2).sort(function (a, b) { return a - b; });
        const cards = rng.shuffle([0, nz[0], nz[1]]);
        const askMin = rng.bool();
        const ans = askMin ? (nz[0] * 100 + 0 * 10 + nz[1]) : (nz[1] * 100 + nz[0] * 10 + 0);
        return {
          fp: 'u21_1_card_' + nz.join('-') + '_' + (askMin ? 'min' : 'max'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          needsFormulaLine: false,
          sourceTag: '응용 · 수 카드(0 포함)',
          prompt: '수 카드 3장을 한 번씩만 사용하여 만들 수 있는 <b>가장 ' + (askMin ? '작은' : '큰') + ' 세 자리 수</b>를 구해 보세요.',
          visual: { type: 'digit-cards', cards: cards },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            askMin ? '가장 작은 세 자리 수일 때 0은 백의 자리에 올 수 없어요!' : '가장 큰 수는 백의 자리에 가장 큰 카드를 놓아요.',
            askMin ? ('백의 자리에 0 다음으로 작은 ' + nz[0] + '을 놓고, 십의 자리에 0을 놓아요.') : ('큰 숫자부터 차례로 ' + nz[1] + ', ' + nz[0] + ', 0을 놓아요.'),
            '정답은 ' + ans + '이에요!'
          ],
          explanation: askMin ? ('0은 백의 자리에 올 수 없으므로 백의 자리에 ' + nz[0] + ', 십의 자리에 0, 일의 자리에 ' + nz[1] + '을 놓아 ' + ans + '입니다.') : ('큰 숫자부터 차례로 놓아 ' + ans + '입니다.'),
          parentTip: '‘0은 맨 앞자리에 올 수 없다!’는 규칙은 초2~초4까지 계속 나오는 필수 개념입니다.'
        };
      }
    },
    {
      id: 'u21_1_lv3_blank_compare',
      lessonIds: ['2-1-u1-l6', '2-1-u1-l7'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const h = rng.int(3, 8);
        const t = rng.int(3, 7);
        const o1 = rng.int(2, 5);
        const o2 = o1 + rng.int(1, 3);
        const ans = t + 1;
        return {
          fp: 'u21_1_bcmp_' + h + '_' + t + '_' + o1 + '_' + o2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          needsFormulaLine: false,
          sourceTag: '응용 · □ 안의 숫자',
          prompt: '크기 비교가 맞도록 □ 안에 들어갈 수 있는 <b>가장 작은 숫자</b>는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + h + '</b><span class="inline-blank sm"></span><b>' + o1 + ' &gt; ' + h + t + o2 + '</b>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['백의 자리 ' + h + '은 서로 같으므로 십의 자리를 비교해요.', '만약 □에 ' + t + '을 넣으면 ' + h + t + o1 + ' < ' + h + t + o2 + '가 되어 틀려요!', '따라서 □는 ' + t + '보다 커야 하므로 가장 작은 숫자는 ' + ans + '이에요!'],
          explanation: '일의 자리가 ' + o1 + ' < ' + o2 + '이므로 □는 ' + t + '보다 큰 숫자(' + ans + '~9)여야 합니다. 가장 작은 숫자는 ' + ans + '입니다.',
          parentTip: '□에 ' + t + '을 직접 넣어 일의 자리까지 비교해 보게 하면 아이가 함정을 정확히 이해합니다.'
        };
      }
    },
    {
      id: 'u21_1_lv3_money_need_100',
      lessonIds: ['2-1-u1-l2'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const price = rng.int(5, 9) * 100;
        const have100 = rng.int(2, price / 100 - 2);
        const haveTotal = have100 * 100 + 100;
        const need100 = (price - haveTotal) / 100;
        if (need100 <= 0) return null;
        return {
          fp: 'u21_1_mneed_' + price + '_' + have100,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l2',
          sourceTag: '응용 · 동전 바꾸기',
          prompt: ko.w(name, '은/는') + ' 100원짜리 동전 <b>' + have100 + '개</b>와 10원짜리 동전 <b>10개</b>를 가지고 있습니다. <b>' + price + '원</b>짜리 공책을 사려면 100원짜리 동전이 몇 개 더 필요할까요?',
          visual: { type: 'coin-bill-set', b1000: 0, c100: have100, c10: 10, fullWidth: true },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(need100),
          answerDisplay: need100 + '개',
          hints: ['10원짜리 동전 10개는 100원짜리 1개와 같아요!', '지금 가진 돈은 모두 ' + haveTotal + '원이에요.', price + '원이 되려면 100원 동전이 ' + need100 + '개 더 필요해요!'],
          explanation: '10원 10개 = 100원이므로 가진 돈은 ' + haveTotal + '원입니다. ' + price + '원까지 ' + (price - haveTotal) + '원(= 100원 ' + need100 + '개) 더 필요합니다.',
          parentTip: '‘10원 10개 = 100원 1개’ 묶어 바꾸기 개념을 실생활 금액으로 연습합니다.'
        };
      }
    },
    {
      id: 'u21_1_lv3_card_hundreds_pick',
      lessonIds: ['2-1-u1-l6', '2-1-u1-l7'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const ds = rng.shuffle([0, 2, 4, 6, 7, 9]).slice(0, 4);
        const targetDigit = ds[1];
        if (targetDigit === 0) return null;
        const rest = [ds[0], ds[2], ds[3]].sort(function (a, b) { return b - a; });
        const ans = targetDigit * 100 + rest[0] * 10 + rest[1];
        return {
          fp: 'u21_1_chp_' + ds.join('') + '_' + targetDigit,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          needsFormulaLine: false,
          sourceTag: '응용 · 조건 수 카드',
          prompt: '수 카드 4장 <b>[' + ds.join(', ') + ']</b> 중 3장을 골라 <b>백의 자리 숫자가 ' + targetDigit + '</b>인 세 자리 수를 만들려고 합니다. 만들 수 있는 <b>가장 큰 수</b>는 얼마인가요?',
          visual: { type: 'digit-cards', cards: ds },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '백의 자리 숫자는 이미 ' + targetDigit + '으로 정해져 있어요!',
            '남은 카드 [' + rest.join(', ') + '] 중에서 가장 큰 숫자 ' + rest[0] + '을 십의 자리에 놓아요.',
            '일의 자리에 ' + rest[1] + '을 놓으면 ' + ans + '이에요!'
          ],
          explanation: '백의 자리에 ' + targetDigit + ', 십의 자리에 ' + rest[0] + ', 일의 자리에 ' + rest[1] + '을 놓으면 가장 큰 수 ' + ans + '입니다.',
          parentTip: '조건으로 고정된 자리 숫자를 먼저 뺀 뒤 남은 카드로 큰 수를 만들게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv3_skip_count_jumps',
      lessonIds: ['2-1-u1-l5', '2-1-u1-l7'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const start = rng.int(2, 5) * 100 + rng.int(1, 4) * 10;
        const jumps = rng.int(4, 7);
        const target = start + jumps * 10;
        const nlTicks = [
          { label: String(start), highlight: true },
          { label: String(start + 10) },
          { label: '···' },
          { label: String(target), highlight: true }
        ];
        const nlJumps = [
          { fromIdx: 0, toIdx: 1, label: '+10' },
          { fromIdx: 1, toIdx: 3, label: '?번' }
        ];
        return {
          fp: 'u21_1_skjmp_' + start + '_' + jumps,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l5',
          sourceTag: '응용 · 뛰어 센 횟수',
          prompt: '<b>' + start + '</b>부터 <b>10씩</b> 뛰어 세었더니 <b>' + target + '</b>이 되었습니다. 10씩 모두 <b>몇 번</b> 뛰어 세었을까요?',
          visual: { type: 'number-line', ticks: nlTicks, jumps: nlJumps },
          inputType: 'keypad',
          answerUnit: '번',
          answer: String(jumps),
          answerDisplay: jumps + '번',
          hints: [
            start + '에서 10씩 뛰어 세며 손가락을 하나씩 펴 보세요!',
            '십의 자리 숫자가 ' + Math.floor((start % 100) / 10) + '에서 ' + Math.floor((target % 100) / 10) + '으로 커졌어요.',
            '모두 ' + jumps + '번 뛰어 세었어요!'
          ],
          explanation: start + '에서 10씩 ' + jumps + '번 뛰어 세면 ' + target + '이 됩니다.',
          parentTip: '결과 수를 주고 몇 번 뛰어 세었는지 거꾸로 묻는 역추론 문제입니다.'
        };
      }
    },
    {
      id: 'u21_1_lv3_compare_dialogue_who',
      lessonIds: ['2-1-u1-l6'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const picked = rng.shuffle(NAMES).slice(0, 3);
        const ans = picked[1];
        return {
          fp: 'u21_1_cdiag_' + picked.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          sourceTag: '응용 · 크기 비교 설명',
          prompt: '세 자리 수의 크기를 비교하는 방법을 <b>바르게 말한 사람</b>은 누구인가요?',
          visual: {
            type: 'clue-box',
            title: '세 친구의 생각',
            clues: [
              '<b>' + picked[0] + '</b>: 일의 자리 숫자부터 순서대로 비교해야 해.',
              '<b>' + picked[1] + '</b>: 백의 자리 숫자부터 차례대로 비교하고, 같으면 십의 자리를 비교해.',
              '<b>' + picked[2] + '</b>: 세 자리 숫자를 모두 더한 합이 큰 쪽이 무조건 더 큰 수야.'
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [picked[0], picked[2], '모두 틀렸다']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '세 자리 수에서는 가장 큰 자리인 백의 자리부터 비교해요!',
            '백의 자리가 같으면 십의 자리, 일의 자리 순서로 비교해요.',
            '바르게 말한 사람은 ' + ans + '이에요!'
          ],
          explanation: '세 자리 수의 크기는 백의 자리 → 십의 자리 → 일의 자리 순서로 비교하므로 ' + ans + '이 바르게 말했습니다.',
          parentTip: '자릿수 합(예: 199의 합 19 vs 500의 합 5) 함정에 빠지지 않게 짚어 주세요.'
        };
      }
    },

    /* ======================== LV.4 ★심화문제 (8종) ======================== */
    {
      id: 'u21_1_lv4_second_big_card',
      lessonIds: ['2-1-u1-l6', '2-1-u1-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const ds = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3).sort(function (a, b) { return b - a; });
        const askBig = rng.bool();
        const best = askBig ? (ds[0] * 100 + ds[1] * 10 + ds[2]) : (ds[2] * 100 + ds[1] * 10 + ds[0]);
        const ans = askBig ? (ds[0] * 100 + ds[2] * 10 + ds[1]) : (ds[2] * 100 + ds[0] * 10 + ds[1]);
        return {
          fp: 'u21_1_2nd_' + ds.join('-') + '_' + (askBig ? 'b' : 's'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          needsFormulaLine: false,
          sourceTag: '★심화 · 두 번째 수',
          prompt: '수 카드 3장을 한 번씩만 사용하여 만들 수 있는 세 자리 수 중 <b>두 번째로 ' + (askBig ? '큰' : '작은') + ' 수</b>를 구해 보세요.',
          visual: { type: 'digit-cards', cards: rng.shuffle(ds) },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 가장 ' + (askBig ? '큰' : '작은') + ' 수(' + best + ')를 찾아요.',
            '두 번째로 ' + (askBig ? '큰' : '작은') + ' 수는 십의 자리와 일의 자리 숫자만 서로 바꾸면 돼요!',
            '따라서 ' + ans + '이에요!'
          ],
          explanation: '가장 ' + (askBig ? '큰' : '작은') + ' 수는 ' + best + '이고, 십의 자리와 일의 자리를 바꾼 ' + ans + '이 두 번째로 ' + (askBig ? '큰' : '작은') + ' 수입니다.',
          parentTip: '백의 자리는 유지하고 십·일의 자리만 바꾸면 두 번째 수가 된다는 규칙을 확인해 보세요.'
        };
      }
    },
    {
      id: 'u21_1_lv4_count_valid_digits',
      lessonIds: ['2-1-u1-l6', '2-1-u1-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const h = rng.int(4, 8);
        const lowT = rng.int(2, 4);
        const highT = rng.int(6, 8);
        const lowNum = h * 100 + lowT * 10 + 5;
        const highNum = h * 100 + highT * 10 + 2;
        const o = 4;
        const valid = [];
        for (let d = 0; d <= 9; d++) {
          const val = h * 100 + d * 10 + o;
          if (val > lowNum && val < highNum) valid.push(d);
        }
        const ans = valid.length;
        return {
          fp: 'u21_1_cntd_' + lowNum + '_' + highNum,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          needsFormulaLine: false,
          sourceTag: '★심화 · 조건 만족 개수',
          prompt: '<b>' + lowNum + '</b>보다 크고 <b>' + highNum + '</b>보다 작은 세 자리 수 <b>' + h + '□' + o + '</b>에서 □ 안에 들어갈 수 있는 숫자는 모두 몇 개인가요?',
          visual: { type: 'formula-card', html: '<b>' + lowNum + ' &lt; ' + h + '</b><span class="inline-blank sm"></span><b>' + o + ' &lt; ' + highNum + '</b>' },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개 (' + valid.join(', ') + ')',
          hints: [
            '□에 ' + lowT + '을 넣으면 ' + h + lowT + o + '이므로 ' + lowNum + '보다 작아서 안 돼요.',
            '□에 ' + highT + '을 넣으면 ' + h + highT + o + '이므로 ' + highNum + '보다 커서 안 돼요.',
            '들어갈 수 있는 숫자는 ' + valid.join(', ') + '로 모두 ' + ans + '개예요!'
          ],
          explanation: '조건을 만족하는 □의 숫자는 ' + valid.join(', ') + '이므로 모두 ' + ans + '개입니다.',
          parentTip: '양 끝 경계 숫자(' + lowT + ', ' + highT + ')를 직접 넣어 맞는지 확인하는 습관이 중요합니다!'
        };
      }
    },
    {
      id: 'u21_1_lv4_skip_steps_count',
      lessonIds: ['2-1-u1-l5', '2-1-u1-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const start = rng.int(2, 5) * 100 + rng.int(1, 5) * 10;
        const addH = rng.int(2, 3);
        const addT = rng.int(2, 4);
        const ans = start + addH * 100 + addT * 10;
        if (ans > 999) return null;
        return {
          fp: 'u21_1_skm_' + start + '_' + addH + '_' + addT,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l5',
          sourceTag: '★심화 · 복합 뛰어 세기',
          prompt: '<b>' + start + '</b>에서 <b>100씩 ' + addH + '번</b> 뛰어 세고, 다시 <b>10씩 ' + addT + '번</b> 뛰어 세면 어떤 수가 될까요?',
          visual: {
            type: 'number-line',
            fullWidth: true,
            ticks: [
              { label: String(start), highlight: true },
              { blank: true, placeholder: '①' },
              { blank: true, placeholder: '★' }
            ],
            jumps: [
              { fromIdx: 0, toIdx: 1, label: '100씩 ' + addH + '번' },
              { fromIdx: 1, toIdx: 2, label: '10씩 ' + addT + '번' }
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            start + '에서 100씩 ' + addH + '번 뛰어 세면 ' + (start + addH * 100) + '이에요.',
            (start + addH * 100) + '에서 다시 10씩 ' + addT + '번 뛰어 세어 보세요.',
            '정답은 ' + ans + '이에요!'
          ],
          explanation: start + ' → (+' + (addH * 100) + ') ' + (start + addH * 100) + ' → (+' + (addT * 10) + ') ' + ans + '입니다.',
          parentTip: '백의 자리 변화와 십의 자리 변화를 두 단계로 나누어 적으면 틀리지 않습니다.'
        };
      }
    },
    {
      id: 'u21_1_lv4_digit_sum_secret',
      lessonIds: ['2-1-u1-l4', '2-1-u1-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const h = rng.int(5, 8);
        const t = rng.int(1, 4);
        const o = rng.int(2, 6);
        const sumAll = h + t + o;
        const ans = h * 100 + t * 10 + o;
        return {
          fp: 'u21_1_dsum_' + ans,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l4',
          sourceTag: '★심화 · 자릿수 합 추론',
          prompt: '다음 단서를 모두 만족하는 <b>세 자리 수</b>를 구해 보세요.',
          visual: {
            type: 'clue-box',
            title: '세 자리 수 추론 단서',
            clues: [
              '백의 자리 숫자는 <b>' + h + '</b>입니다.',
              '십의 자리 숫자는 백의 자리 숫자보다 <b>' + (h - t) + '</b> 작습니다.',
              '백·십·일의 자리 숫자를 모두 더하면 <b>' + sumAll + '</b>입니다.'
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '백의 자리는 ' + h + ', 십의 자리는 ' + h + ' − ' + (h - t) + ' = ' + t + '예요.',
            '백의 자리와 십의 자리 숫자의 합은 ' + h + ' + ' + t + ' = ' + (h + t) + '이에요.',
            '일의 자리 숫자는 ' + sumAll + ' − ' + (h + t) + ' = ' + o + '이므로 ' + ans + '이에요!'
          ],
          explanation: '백의 자리 ' + h + ', 십의 자리 ' + t + ', 일의 자리 ' + sumAll + ' − (' + h + '+' + t + ') = ' + o + '이므로 ' + ans + '입니다.',
          parentTip: '세 자리 중 두 자리를 먼저 구하고 전체 합에서 빼서 마지막 자리를 찾는 추론 문제입니다.'
        };
      }
    },
    {
      id: 'u21_1_lv4_same_digit_diff',
      lessonIds: ['2-1-u1-l4', '2-1-u1-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const d = rng.int(2, 9);
        const other = rng.pick([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (x) { return x !== d; }));
        const inOnes = rng.bool();
        const num = inOnes ? (d * 100 + other * 10 + d) : (d * 100 + d * 10 + other);
        const lowVal = inOnes ? d : d * 10;
        const lowPlace = inOnes ? '일의 자리' : '십의 자리';
        const ans = d * 100 + lowVal;
        return {
          fp: 'u21_1_sdv_' + num + '_' + (inOnes ? 'o' : 't'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l4',
          sourceTag: '★심화 · 같은 숫자의 자릿값 합',
          prompt: '세 자리 수 <b>' + num + '</b>에서 두 숫자 <b>' + d + '</b>가 각각 나타내는 값의 <b>합</b>은 얼마인가요?',
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '백의 자리 숫자 ' + d + '은 ' + (d * 100) + '을 나타내요.',
            lowPlace + ' 숫자 ' + d + '은 ' + lowVal + '을 나타내요.',
            (d * 100) + ' + ' + lowVal + ' = ' + ans + '이에요!'
          ],
          explanation: '백의 자리 ' + d + '은 ' + (d * 100) + ', ' + lowPlace + ' ' + d + '은 ' + lowVal + '이므로 합은 ' + (d * 100) + ' + ' + lowVal + ' = ' + ans + '입니다.',
          parentTip: '같은 숫자라도 놓인 자리에 따라 값이 완전히 다름을 받아올림 없는 자릿값 합으로 확인합니다.'
        };
      }
    },
    {
      id: 'u21_1_lv4_closest_to_target',
      lessonIds: ['2-1-u1-l6', '2-1-u1-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const target = rng.pick([400, 500, 600, 700]);
        const dBest = rng.int(2, 5);
        const best = rng.bool() ? (target - dBest) : (target + dBest);
        const w1 = target + rng.pick([10, 12, 15]);
        const w2 = target - 20;
        const w3 = target + 30;
        const ch = uniqueChoices(rng, String(best), [String(w1), String(w2), String(w3)]);
        const ticks = [
          { label: String(target - 20) },
          { label: String(target - 10) },
          { label: String(target), highlight: true },
          { label: String(target + 10) },
          { label: String(target + 20) }
        ];
        return {
          fp: 'u21_1_near_' + target + '_' + best,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          sourceTag: '★심화 · 가장 가까운 수',
          prompt: '수직선을 참고하여 네 수 중에서 <b>' + target + '</b>에 <b>가장 가까운 수</b>를 고르세요.',
          visual: { type: 'number-line', ticks: ticks },
          inputType: 'choice',
          choices: ch,
          answer: String(best),
          answerDisplay: String(best),
          hints: [
            '수직선에서 ' + target + '의 바로 양옆을 살펴보세요.',
            best + '은 ' + target + '에서 딱 ' + dBest + '칸 떨어져 있어요!',
            '나머지 수는 모두 10칸 이상 떨어져 있으므로 정답은 ' + best + '이에요!'
          ],
          explanation: best + '은 ' + target + '에서 ' + dBest + '만큼 떨어져 있어 네 수 중 가장 가깝습니다.',
          parentTip: '세 자리 뺄셈을 하지 않고도 수직선 위에서 기준 수와의 거리를 눈으로 비교해 보세요.'
        };
      }
    },
    {
      id: 'u21_1_lv4_count_3d_from_cards',
      lessonIds: ['2-1-u1-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const includeZero = rng.bool();
        if (includeZero) {
          const nz = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 2).sort(function (a, b) { return a - b; });
          const cards = rng.shuffle([0, nz[0], nz[1]]);
          return {
            fp: 'u21_1_cnt3z_' + nz.join(''),
            lessonId: (ctx && ctx.lessonId) || '2-1-u1-l7',
            needsFormulaLine: false,
            sourceTag: '★심화 · 만들 수 있는 수 개수',
            prompt: '수 카드 3장 <b>[' + cards.join(', ') + ']</b>을 한 번씩만 사용하여 만들 수 있는 <b>서로 다른 세 자리 수</b>는 모두 몇 개일까요?',
            visual: { type: 'digit-cards', cards: cards },
            inputType: 'keypad',
            answerUnit: '개',
            answer: '4',
            answerDisplay: '4개',
            hints: [
              '세 자리 수의 백의 자리에는 0이 올 수 없어요!',
              '백의 자리가 ' + nz[0] + '인 수 2개(' + nz[0] + '0' + nz[1] + ', ' + nz[0] + nz[1] + '0)를 만들 수 있어요.',
              '백의 자리가 ' + nz[1] + '인 수 2개도 더해 2 + 2 = 4개예요!'
            ],
            explanation: '0은 백의 자리에 올 수 없으므로 백의 자리가 ' + nz[0] + '인 수 2개, ' + nz[1] + '인 수 2개로 모두 4개입니다.',
            parentTip: '0이 포함된 수 카드로 세 자리 수를 만들 때는 백의 자리에 0을 빼고 세는 점이 핵심입니다.'
          };
        }
        const ds = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3).sort(function (a, b) { return a - b; });
        return {
          fp: 'u21_1_cnt3c_' + ds.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l7',
          needsFormulaLine: false,
          sourceTag: '★심화 · 만들 수 있는 수 개수',
          prompt: '수 카드 3장 <b>[' + ds.join(', ') + ']</b>을 한 번씩만 사용하여 만들 수 있는 <b>서로 다른 세 자리 수</b>는 모두 몇 개일까요?',
          visual: { type: 'digit-cards', cards: ds },
          inputType: 'keypad',
          answerUnit: '개',
          answer: '6',
          answerDisplay: '6개',
          hints: [
            '백의 자리가 ' + ds[0] + '인 수 2개(' + ds[0] + ds[1] + ds[2] + ', ' + ds[0] + ds[2] + ds[1] + ')를 만들 수 있어요.',
            '백의 자리가 ' + ds[1] + '인 수 2개, 백의 자리가 ' + ds[2] + '인 수 2개도 만들 수 있어요!',
            '2 + 2 + 2 = 6개예요!'
          ],
          explanation: '백의 자리마다 2개씩 만들 수 있으므로 2 + 2 + 2 = 6개입니다.',
          parentTip: '작은 수부터 차례대로 빠짐없이 적어 보는 경우의 수 기초 사고력 문제입니다.'
        };
      }
    },
    {
      id: 'u21_1_lv4_backward_steps_find_start',
      lessonIds: ['2-1-u1-l5', '2-1-u1-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const start = rng.int(2, 5) * 100 + rng.int(2, 6) * 10;
        const jumps = rng.int(3, 5);
        const end = start + jumps * 100;
        if (end > 999) return null;
        const bTicks = [{ blank: true, placeholder: '★' }];
        const bJumps = [];
        for (let i = 1; i <= jumps; i++) {
          bTicks.push(i === jumps ? { label: String(end), highlight: true } : { label: '' });
          bJumps.push({ fromIdx: i - 1, toIdx: i, label: '+100' });
        }
        return {
          fp: 'u21_1_bstart_' + start + '_' + jumps,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l5',
          sourceTag: '★심화 · 처음 수 거꾸로 찾기',
          prompt: '어떤 세 자리 수(<b>★</b>)에서 <b>100씩 ' + jumps + '번</b> 뛰어 세었더니 <b>' + end + '</b>이 되었습니다. 처음에 있던 어떤 수는 얼마인가요?',
          visual: { type: 'number-line', ticks: bTicks, jumps: bJumps, fullWidth: true },
          inputType: 'keypad',
          answer: String(start),
          answerDisplay: String(start),
          hints: [
            end + '에서 거꾸로 100씩 ' + jumps + '번 되돌아가면 처음 수를 찾을 수 있어요!',
            end + '에서 ' + (jumps * 100) + '을 빼 보세요.',
            end + ' − ' + (jumps * 100) + ' = ' + start + '이에요!'
          ],
          explanation: end + '에서 100씩 ' + jumps + '번 거꾸로 뛰어 세면 ' + start + '입니다.',
          parentTip: '앞으로 뛰어 세기의 반대 연산인 거꾸로 뛰어 세기로 처음 수를 추론하는 문제입니다.'
        };
      }
    },
    {
      id: 'u21_1_lv2_skip_2blanks',
      lessonIds: ['2-1-u1-l5'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const step = rng.pick([1, 10, 100]);
        const maxStart = 1000 - step * 4;
        const start = step === 100
          ? rng.int(1, Math.min(6, Math.floor(maxStart / 100))) * 100 + rng.int(0, 9) * 10 + rng.int(0, 9)
          : rng.int(110, maxStart);
        if (start + step * 4 > 1000) return null;
        const seq = [start, start + step, start + step * 2, start + step * 3, start + step * 4];
        const bPair = rng.pick([[1, 3], [2, 4], [1, 4], [2, 3]]);
        const b1 = bPair[0];
        const b2 = bPair[1];
        const ans1 = String(seq[b1]);
        const ans2 = String(seq[b2]);
        return {
          fp: 'u21_1_sk2b_' + step + '_' + start + '_' + b1 + '_' + b2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l5',
          sourceTag: '교과서 원형 · 뛰어 세기',
          prompt: '<b>' + step + '씩</b> 뛰어 세었습니다. 빈칸 두 곳에 알맞은 수를 차례대로 써넣으세요.',
          visual: {
            type: 'skip-train',
            fullWidth: true,
            items: seq.map(function (v, i) {
              if (i === b1) return { val: '①', blank: true };
              if (i === b2) return { val: '②', blank: true };
              return { val: String(v) };
            })
          },
          inputType: 'multi-slot',
          slots: [
            { id: 's1', label: '첫째 빈칸', maxLen: 4 },
            { id: 's2', label: '둘째 빈칸', maxLen: 4 }
          ],
          answer: [ans1, ans2],
          answerDisplay: ans1 + ', ' + ans2,
          hints: [
            '칸이 한 번 넘어갈 때마다 ' + step + '씩 커져요.',
            '첫째 빈칸은 ' + seq[b1 - 1] + ' + ' + step + ' = ' + ans1 + '이에요!',
            '둘째 빈칸은 ' + ans2 + '이에요!'
          ],
          explanation: step + '씩 뛰어 세면 ' + seq.join(' → ') + '이므로 첫째 빈칸은 ' + ans1 + ', 둘째 빈칸은 ' + ans2 + '입니다.',
          parentTip: '연속된 뛰어 세기 수열에서 두 빈칸을 차례로 채우며 자릿값 변화를 익혀 보세요.'
        };
      }
    },
    {
      id: 'u21_1_lv1_b10_parts_slot',
      lessonIds: ['2-1-u1-l3'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const h = rng.int(1, 4);
        const t = rng.int(1, 4);
        const o = rng.int(1, 5);
        const total = h * 100 + t * 10 + o;
        return {
          fp: 'u21_1_b10ps_' + h + '_' + t + '_' + o,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l3',
          sourceTag: '교과서 원형 · 수 모형',
          prompt: '수 모형을 보고 <b>백 모형, 십 모형, 일 모형</b>의 개수를 각각 써넣으세요.',
          visual: { type: 'base10-3digit', h: h, t: t, o: o },
          inputType: 'multi-slot',
          slots: [
            { id: 'h', label: '백 모형', maxLen: 1 },
            { id: 't', label: '십 모형', maxLen: 1 },
            { id: 'o', label: '일 모형', maxLen: 1 }
          ],
          answer: [String(h), String(t), String(o)],
          answerDisplay: '백 ' + h + '개, 십 ' + t + '개, 일 ' + o + '개',
          hints: [
            '가장 큰 판(백 모형), 긴 막대(십 모형), 작은 낱개(일 모형)를 따로 세어 보세요.',
            '백 모형 ' + h + '개, 십 모형 ' + t + '개, 일 모형 ' + o + '개로 나타내는 수는 ' + total + '이에요!'
          ],
          explanation: '백 모형 ' + h + '개, 십 모형 ' + t + '개, 일 모형 ' + o + '개이므로 세 자리 수 ' + total + '입니다.',
          parentTip: '세 자리 수를 읽고 쓰기 전에 각 수 모형의 개수를 정확히 세어 보는 기본 활동입니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-1-u1', templates);
})(window);
