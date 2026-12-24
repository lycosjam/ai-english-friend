/* =========================================================
   grades/g2/bank-2-1-u1.js · 2학년 1학기 1단원 [세 자리 수] 정석 Lv.1~2 (26종)
   - 2022 개정 2-1 교과서(12~31쪽) & 수학익힘(5~18쪽) 7개 차시 원형 완전 구성
   - 구조화 분리: 정석 Lv.3~4는 bank-2-1-u1-lv34.js, 변형·오개념·PDF전용은 variants/2-1-u1-*.js
   - 선행 금지: 곱셈·나눗셈 기호, 1000 초과 수, 세 자리 세로 받아내림 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  function uniqueChoices(rng, correct, candidates) {
    const set = [String(correct)];
    (candidates || []).forEach(function (c) {
      const s = String(c == null ? '' : c).trim();
      if (s && set.indexOf(s) === -1 && set.length < 4) set.push(s);
    });
    return rng.shuffle(set);
  }

  function read3D(n) {
    return (ko && typeof ko.readNumber === 'function') ? ko.readNumber(n) : String(n);
  }

  const templates = [
    /* ======================== LV.1 기본·개념 (11종) ======================== */
    {
      id: 'u21_1_lv1_make100',
      lessonIds: ['2-1-u1-l1', '2-1-u1-l7'],
      level: 1,
      family: 'f_make_100',
      drillEligible: true,
      layoutWidth: 'half',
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
            hints: ['10 모형이 10개 모이면 100이 돼요.', '10 − ' + have + ' = ' + need + '개 더 있어야 해요.'],
            explanation: '10이 10개이면 100이므로 10 모형이 ' + need + '개 더 필요합니다.',
            parentTip: '교과서 16~17쪽처럼 10 모형 10개 = 100 관계를 직관적으로 익히는 기초 문항입니다.'
          };
        }
        if (mode === 'add1') {
          const base = rng.pick([99, 98, 97, 96]);
          const diff = 100 - base;
          return {
            fp: 'u21_1_m100_a1_' + base,
            lessonId: (ctx && ctx.lessonId) || '2-1-u1-l1',
            sourceTag: '교과서 개념',
            prompt: '<b>' + base + '</b>보다 얼마만큼 더 큰 수가 <b>100</b>인가요?',
            visual: { type: 'formula-card', html: '<b>' + base + '</b>보다 <span class="inline-blank"></span>만큼 더 큰 수 = <b>100</b>' },
            inputType: 'keypad',
            answer: String(diff),
            answerDisplay: String(diff),
            hints: [base + '부터 1씩 이어 세어 100까지 몇 번인지 세어 보세요.', base + '보다 ' + diff + '만큼 더 큰 수가 100이에요.'],
            explanation: base + '보다 ' + diff + '만큼 더 큰 수가 100입니다.',
            parentTip: '99보다 1 큰 수 = 100 관계를 96~99에서 자연스럽게 확장해 보세요.'
          };
        }
        const tens = rng.pick([60, 70, 80, 90]);
        const diff10 = 100 - tens;
        return {
          fp: 'u21_1_m100_a10_' + tens,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l1',
          sourceTag: '교과서 개념',
          prompt: '<b>' + tens + '</b>보다 얼마만큼 더 큰 수가 <b>100</b>인가요?',
          visual: { type: 'formula-card', html: '<b>' + tens + '</b>보다 <span class="inline-blank"></span>만큼 더 큰 수 = <b>100</b>' },
          inputType: 'keypad',
          answer: String(diff10),
          answerDisplay: String(diff10),
          hints: [tens + '에서 10씩 뛰어 세어 100까지 가 보세요.', tens + '보다 ' + diff10 + '만큼 더 큰 수가 100이에요.'],
          explanation: tens + '보다 ' + diff10 + '만큼 더 큰 수가 100입니다.',
          parentTip: '90보다 10 큰 수가 100임을 10씩 묶음 감각으로 익혀 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv1_90_rel_seq',
      lessonIds: ['2-1-u1-l1'],
      level: 1,
      family: 'f_100_relation',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const isOneStep = rng.bool();
        if (isOneStep) {
          const hideIdx = rng.pick([2, 3, 4]);
          const seq = [96, 97, 98, 99, 100];
          const ans = seq[hideIdx];
          const train = seq.map(function (v, idx) {
            return idx === hideIdx ? { val: '?', blank: true, mark: '□' } : { val: String(v) };
          });
          return {
            fp: 'u21_1_90seq_1_' + hideIdx,
            lessonId: (ctx && ctx.lessonId) || '2-1-u1-l1',
            sourceTag: '교과서 개념',
            prompt: '<b>1씩</b> 차례대로 세었습니다. □ 안에 알맞은 수를 써넣으세요.',
            visual: { type: 'skip-train', items: train },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: ['앞의 수보다 1만큼 더 큰 수예요.', '96, 97, 98, 99, 100 순서이므로 □는 ' + ans + '이에요.'],
            explanation: '1씩 차례대로 세면 96 → 97 → 98 → 99 → 100이므로 □ 안에 알맞은 수는 ' + ans + '입니다.',
            parentTip: '교과서 17쪽 2번처럼 90~100 사이의 수 순서를 익히는 기초 문항입니다.'
          };
        }
        const seq10 = [60, 70, 80, 90, 100];
        const hideIdx = rng.pick([2, 3, 4]);
        const ans = seq10[hideIdx];
        const train10 = seq10.map(function (v, idx) {
          return idx === hideIdx ? { val: '?', blank: true, mark: '□' } : { val: String(v) };
        });
        return {
          fp: 'u21_1_90seq_10_' + hideIdx,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l1',
          sourceTag: '교과서 개념',
          prompt: '<b>10씩</b> 뛰어 세었습니다. □ 안에 알맞은 수를 써넣으세요.',
          visual: { type: 'skip-train', items: train10 },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['10씩 커지는 수 배열이에요.', '60, 70, 80, 90, 100 순서이므로 □는 ' + ans + '이에요.'],
          explanation: '10씩 뛰어 세면 60 → 70 → 80 → 90 → 100이므로 □ 안에 알맞은 수는 ' + ans + '입니다.',
          parentTip: '90 다음 10씩 뛰어 센 수가 100임을 자연스럽게 익혀 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv1_hundreds',
      lessonIds: ['2-1-u1-l2'],
      level: 1,
      family: 'f_hundreds_read',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const h = rng.int(2, 9);
        const ans = h * 100;
        const word = read3D(ans);
        return {
          fp: 'u21_1_hun_' + h,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l2',
          sourceTag: '교과서 개념',
          prompt: '100 모형이 <b>' + h + '개</b> 있습니다. 얼마를 나타낼까요?',
          visual: { type: 'base10-3digit', h: h, t: 0, o: 0, hideEmpty: true },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + ' (' + word + ')',
          hints: ['100이 1개이면 100, 2개이면 200이에요.', '100이 ' + h + '개이면 ' + ans + '(' + word + ')이에요.'],
          explanation: '100이 ' + h + '개인 수는 ' + ans + '이라 쓰고 ' + word + '이라고 읽습니다.',
          parentTip: '숫자를 쓴 뒤 ‘' + word + '’이라고 소리 내어 읽게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv1_hundreds_nl',
      lessonIds: ['2-1-u1-l2'],
      level: 1,
      family: 'f_hundreds_nl',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const startH = rng.int(1, 4);
        const hidePos = rng.int(1, 4);
        const ticks = [];
        for (let i = 0; i < 6; i++) {
          const v = (startH + i) * 100;
          if (i === hidePos) ticks.push({ blank: true, placeholder: '□' });
          else ticks.push({ label: String(v) });
        }
        const ans = (startH + hidePos) * 100;
        return {
          fp: 'u21_1_hnl_' + startH + '_' + hidePos,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l2',
          sourceTag: '익힘 핵심개념',
          prompt: '100씩 뛰어 센 수직선을 보고 □ 안에 알맞은 <b>몇백</b>을 써넣으세요.',
          visual: { type: 'number-line', ticks: ticks },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['눈금 한 칸마다 100씩 커져요.', ((startH + hidePos - 1) * 100) + ' 다음 100 큰 수는 ' + ans + '이에요.'],
          explanation: '100씩 커지는 수직선이므로 □ 안에 알맞은 수는 ' + ans + '입니다.',
          parentTip: '익힘 9쪽 3번처럼 수직선 위에서 몇백의 순서를 익히는 기초 문항입니다.'
        };
      }
    },
    {
      id: 'u21_1_lv1_b10_parts_slot',
      lessonIds: ['2-1-u1-l3'],
      level: 1,
      family: 'f_b10_compose',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const h = rng.int(1, 7);
        const t = rng.int(0, 7);
        const o = rng.int(0, 8);
        if (t === 0 && o === 0) return null;
        const num = h * 100 + t * 10 + o;
        return {
          fp: 'u21_1_b10s_' + h + '_' + t + '_' + o,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l3',
          sourceTag: '교과서 원형 · 수 모형',
          prompt: '수 모형을 보고 <b>100, 10, 1 모형</b>이 각각 몇 개인지 빈칸에 써넣으세요.',
          visual: { type: 'base10-3digit', h: h, t: t, o: o },
          inputType: 'multi-slot',
          slots: [
            { id: 'h', label: '100 모형', maxLen: 1 },
            { id: 't', label: '10 모형', maxLen: 1 },
            { id: 'o', label: '1 모형', maxLen: 1 }
          ],
          answer: [String(h), String(t), String(o)],
          answerDisplay: h + '개, ' + t + '개, ' + o + '개 (' + num + ')',
          hints: ['100 모형, 10 모형, 1 모형의 개수를 차례대로 세어 보세요.', '없는 모형 자리에는 0을 써요. (' + h + ', ' + t + ', ' + o + ')'],
          explanation: '100 모형 ' + h + '개, 10 모형 ' + t + '개, 1 모형 ' + o + '개이므로 나타내는 수는 ' + num + '입니다.',
          parentTip: '교과서 20~21쪽 원형입니다. 비어 있는 자리에 0을 정확히 적는지 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv1_read_write',
      lessonIds: ['2-1-u1-l3', '2-1-u1-l7'],
      level: 1,
      family: 'f_read_write_3d',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const askWrite = rng.bool();
        const kind = rng.pick(['full', 'mid0', 'end0']);
        const h = rng.int(1, 9);
        const t = kind === 'mid0' ? 0 : rng.int(1, 9);
        const o = kind === 'end0' ? 0 : (kind === 'full' ? rng.pick([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (x) { return x !== t; })) : rng.int(1, 9));
        const num = h * 100 + t * 10 + o;
        const word = read3D(num);

        if (askWrite) {
          return {
            fp: 'u21_1_rw_w_' + num,
            lessonId: (ctx && ctx.lessonId) || '2-1-u1-l3',
            sourceTag: '교과서 개념',
            prompt: '<b>‘' + word + '’</b>' + ko.j(word, '을/를') + ' 숫자로 바르게 써 보세요.',
            inputType: 'keypad',
            answer: String(num),
            answerDisplay: String(num),
            hints: ['백의 자리 ' + h + ', 십의 자리 ' + t + ', 일의 자리 ' + o + '예요.', '없는 자리에는 꼭 0을 써서 ' + num + '이라고 써요.'],
            explanation: '‘' + word + '’' + ko.j(word, '은/는') + ' 백의 자리 ' + h + ', 십의 자리 ' + t + ', 일의 자리 ' + o + '이므로 ' + num + '입니다.',
            parentTip: '‘사백칠 → 407’처럼 0이 들어간 수를 쓸 때 빈 자리에 0을 빠뜨리지 않게 연습해 주세요.'
          };
        }
        const wrong1 = kind === 'mid0' ? (read3D(h * 100) + '영' + read3D(o)) : (read3D(h * 100 + o * 10 + t));
        const wrong2 = read3D(h * 100) + ' ' + String(t) + String(o);
        const wrong3 = kind === 'end0' ? (read3D(h * 100 + t)) : (read3D((h === 9 ? 8 : h + 1) * 100 + t * 10 + o));
        const wrong4 = read3D(h * 100 + ((t % 9) + 1) * 10 + o);
        return {
          fp: 'u21_1_rw_r_' + num,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l3',
          sourceTag: '교과서 개념',
          prompt: '세 자리 수 <b>' + num + '</b>' + ko.j(num, '을/를') + ' 바르게 읽은 것을 고르세요.',
          speechText: '화면에 보이는 세 자리 수를 바르게 읽은 것을 고르세요.',
          visual: { type: 'formula-card', html: '<span style="font-size:20px;font-weight:900;">' + num + '</span>' },
          inputType: 'choice',
          choices: uniqueChoices(rng, word, [wrong1, wrong3, wrong4, wrong2]),
          answer: word,
          answerDisplay: word,
          hints: ['백의 자리부터 차례대로 읽고, 0이 있는 자리는 읽지 않아요.', ko.w(num, '은/는') + ' ‘' + word + '’이라고 읽어요.'],
          explanation: num + ko.j(num, '은/는') + ' ‘' + word + '’이라고 읽습니다.',
          parentTip: '0이 있는 자리는 읽지 않는 규칙(예: 407 → 사백칠)을 소리 내어 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv1_place_cards_join',
      lessonIds: ['2-1-u1-l4'],
      level: 1,
      family: 'f_place_expand',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const h = rng.int(1, 9);
        const t = rng.pick([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
        const o = rng.int(1, 9);
        const num = h * 100 + t * 10 + o;
        const cards = t === 0
          ? [{ label: String(h * 100), place: 'h', sub: '백의 자리' }, { label: String(o), place: 'o', sub: '일의 자리' }]
          : [
              { label: String(h * 100), place: 'h', sub: '백의 자리' },
              { label: String(t * 10), place: 't', sub: '십의 자리' },
              { label: String(o), place: 'o', sub: '일의 자리' }
            ];
        return {
          fp: 'u21_1_pcj_' + num,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l4',
          sourceTag: '교과서 원형 · 자릿값 카드',
          prompt: '자릿값 카드를 겹쳐서 만든 <b>세 자리 수</b>는 얼마인가요?',
          visual: { type: 'place-cards-overlap', cards: cards, resultLabel: '□' },
          inputType: 'keypad',
          answer: String(num),
          answerDisplay: String(num),
          hints: [
            '각 카드의 숫자를 백·십·일의 자리에 맞추어 겹쳐 보세요.',
            (t === 0 ? (h * 100 + ' + ' + o) : (h * 100 + ' + ' + t * 10 + ' + ' + o)) + ' = ' + num + '이에요.'
          ],
          explanation: '자릿값 카드를 모두 합하면 ' + (t === 0 ? (h * 100 + ' + ' + o) : (h * 100 + ' + ' + t * 10 + ' + ' + o)) + ' = ' + num + '입니다.',
          parentTip: '교과서 22~23쪽의 자릿값 카드 겹치기 원형으로 자리별 값의 합을 직관적으로 익힙니다.'
        };
      }
    },
    {
      id: 'u21_1_lv1_expand_sum_3d',
      lessonIds: ['2-1-u1-l4'],
      level: 1,
      family: 'f_place_expand',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const h = rng.int(2, 9);
        const t = rng.int(1, 9);
        const o = rng.int(1, 9);
        const num = h * 100 + t * 10 + o;
        return {
          fp: 'u21_1_exps_' + num,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l4',
          sourceTag: '교과서 개념 · 자릿값 전개',
          prompt: '세 자리 수 <b>' + num + '</b>' + ko.j(num, '을/를') + ' 각 자리 값의 합으로 나타낼 때, 빈칸에 알맞은 수를 차례대로 써넣으세요.',
          visual: {
            type: 'formula-card',
            html: '<b>' + num + ' =</b> <span class="inline-blank"></span> <b>+</b> <span class="inline-blank"></span> <b>+</b> <span class="inline-blank"></span>'
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'h', label: '백', maxLen: 3 },
            { id: 't', label: '십', maxLen: 2 },
            { id: 'o', label: '일', maxLen: 1 }
          ],
          answer: [String(h * 100), String(t * 10), String(o)],
          answerDisplay: (h * 100) + ', ' + (t * 10) + ', ' + o,
          hints: [
            '백의 자리 ' + ko.w(h, '은/는') + ' ' + (h * 100) + ', 십의 자리 ' + ko.w(t, '은/는') + ' ' + (t * 10) + ', 일의 자리 ' + ko.w(o, '은/는') + ' ' + ko.w(o, '을/를') + ' 나타내요.',
            num + ' = ' + (h * 100) + ' + ' + (t * 10) + ' + ' + o + '이에요.'
          ],
          explanation: num + ' = ' + (h * 100) + ' + ' + (t * 10) + ' + ' + o + '입니다.',
          parentTip: '교과서 22~23쪽처럼 세 자리 수를 백·십·일 자릿값의 합으로 풀어쓰는 기초 연습입니다.'
        };
      }
    },
    {
      id: 'u21_1_lv1_thousand_intro',
      lessonIds: ['2-1-u1-l5'],
      level: 1,
      family: 'f_thousand_intro',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sub = rng.pick(['999', '990', '900']);
        const seq = sub === '999' ? [996, 997, 998, 999, 1000] : (sub === '990' ? [960, 970, 980, 990, 1000] : [600, 700, 800, 900, 1000]);
        const step = sub === '999' ? 1 : (sub === '990' ? 10 : 100);
        return {
          fp: 'u21_1_th1000_' + sub,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l5',
          sourceTag: '교과서 개념 · 1000 알기',
          prompt: '<b>' + step + '씩</b> 뛰어 세었습니다. <b>' + seq[3] + '</b>보다 ' + step + '만큼 더 큰 수는 얼마인가요?',
          visual: {
            type: 'skip-train',
            items: seq.map(function (v, idx) { return idx === 4 ? { val: '?', blank: true, mark: '□' } : { val: String(v) }; })
          },
          inputType: 'keypad',
          answer: '1000',
          answerDisplay: '1000 (천)',
          hints: ['999보다 1만큼 더 큰 수는 1000(천)이에요.', seq[3] + '에서 ' + step + '만큼 더 크면 1000이에요.'],
          explanation: seq[3] + '에서 ' + step + '만큼 더 큰 수는 1000(천)입니다.',
          parentTip: '교과서 25쪽의 1000(천) 도입 개념을 1·10·100씩 뛰어 세기로 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv1_skip_basic',
      lessonIds: ['2-1-u1-l5', '2-1-u1-l7'],
      level: 1,
      family: 'f_skip_basic',
      drillEligible: true,
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const mode = rng.pick(['100', '10', '1']);
        const step = Number(mode);
        const start = step === 100
          ? (rng.int(1, 5) * 100 + rng.int(1, 8) * 10 + rng.int(1, 9))
          : (step === 10 ? (rng.int(2, 8) * 100 + rng.int(1, 5) * 10 + rng.int(0, 9)) : (rng.int(2, 8) * 100 + rng.int(1, 8) * 10 + rng.int(1, 5)));
        const seq = [start, start + step, start + step * 2, start + step * 3, start + step * 4];
        const hideIdx = rng.pick([2, 3, 4]);
        const ans = seq[hideIdx];
        return {
          fp: 'u21_1_skb_' + step + '_' + start + '_' + hideIdx,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l5',
          sourceTag: '교과서 개념',
          prompt: '<b>' + step + '씩</b> 뛰어 세었습니다. □ 안에 알맞은 수를 써넣으세요.',
          visual: {
            type: 'skip-train',
            items: seq.map(function (v, idx) { return idx === hideIdx ? { val: '?', blank: true, mark: '□' } : { val: String(v) }; })
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [step + '씩 커질 때 어느 자리 숫자가 1씩 커지는지 살펴보세요.', seq[hideIdx - 1] + '보다 ' + step + ' 큰 수는 ' + ans + '이에요.'],
          explanation: step + '씩 뛰어 세면 ' + seq[hideIdx - 1] + ' 다음은 ' + ans + '입니다.',
          parentTip: '100씩이면 백의 자리, 10씩이면 십의 자리, 1씩이면 일의 자리 숫자가 바뀜을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv1_cmp_basic',
      lessonIds: ['2-1-u1-l6', '2-1-u1-l7'],
      level: 1,
      family: 'f_compare_two',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const mode = rng.pick(['hundred', 'ten', 'one', 'zero']);
        let a, b;
        if (mode === 'zero') {
          const h = rng.int(2, 8);
          const d = rng.int(2, 9);
          a = h * 100 + d;
          b = h * 100 + d * 10;
          if (rng.bool()) { const tmp = a; a = b; b = tmp; }
        } else if (mode === 'hundred') {
          const h1 = rng.int(2, 8);
          const h2 = h1 + rng.pick([-1, 1]);
          a = h1 * 100 + rng.int(10, 95);
          b = h2 * 100 + rng.int(10, 95);
        } else if (mode === 'ten') {
          const h = rng.int(2, 9);
          const t1 = rng.int(1, 8);
          const t2 = t1 + rng.pick([-1, 1]);
          a = h * 100 + t1 * 10 + rng.int(1, 9);
          b = h * 100 + t2 * 10 + rng.int(1, 9);
        } else {
          const h = rng.int(2, 9);
          const t = rng.int(1, 9);
          const o1 = rng.int(1, 8);
          const o2 = o1 + rng.pick([-1, 1]);
          a = h * 100 + t * 10 + o1;
          b = h * 100 + t * 10 + o2;
        }
        const ans = a > b ? '>' : '<';
        return {
          fp: 'u21_1_cmp_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          sourceTag: '교과서 개념',
          prompt: '두 세 자리 수의 크기를 비교하여 ○ 안에 <b>&gt;, =, &lt;</b>를 알맞게 써넣으세요.',
          visual: { type: 'compare-box', left: String(a), right: String(b) },
          inputType: 'compare',
          answer: ans,
          answerDisplay: ans,
          hints: ['백의 자리 → 십의 자리 → 일의 자리 순서로 차례대로 비교해요.', a + ' ' + ans + ' ' + b + '이에요.'],
          explanation: '높은 자리부터 차례로 비교하면 ' + a + ' ' + ans + ' ' + b + '입니다.',
          parentTip: '백의 자리가 같으면 십의 자리, 십의 자리도 같으면 일의 자리를 비교하는 순서를 익혀 주세요.'
        };
      }
    },

    /* ======================== LV.2 핵심 유형 (15종) ======================== */
    {
      id: 'u21_1_lv2_make100_mix',
      lessonIds: ['2-1-u1-l1'],
      level: 2,
      family: 'f_make_100',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const askOnes = rng.bool();
        if (askOnes) {
          const tens = rng.int(7, 9);
          const ones = rng.int(1, 8);
          const cur = tens * 10 + ones;
          const need = 100 - cur;
          return {
            fp: 'u21_1_m100m_o_' + cur,
            lessonId: (ctx && ctx.lessonId) || '2-1-u1-l1',
            sourceTag: '교과서 · 여러 방법 100 만들기',
            prompt: '10 모형 <b>' + tens + '개</b>와 1 모형 <b>' + ones + '개</b>가 색칠되어 있습니다. <b>100</b>이 되려면 1 모형을 몇 개 더 색칠해야 할까요?',
            visual: { type: 'base10-color-sheet', mode: 'color', maxH: 0, maxT: 10, maxO: 10, filledT: tens, filledO: ones, caption: '색칠된 수: ' + cur },
            inputType: 'keypad',
            answerUnit: '개',
            answer: String(need),
            answerDisplay: need + '개',
            hints: ['색칠된 수는 ' + cur + '이에요. 먼저 가장 가까운 몇십(' + ((tens + 1) * 10) + ')까지 채워 보세요.', cur + '에서 100까지 ' + need + '만큼 더 필요해요.'],
            explanation: '색칠된 수 ' + cur + '에서 100이 되려면 1 모형이 ' + need + '개 더 필요합니다.',
            parentTip: '10 모형과 1 모형을 섞어 100을 만드는 감각(교과서 17쪽 3번)을 기르는 유형입니다.'
          };
        }
        const tens = rng.int(4, 8);
        const needOnes = (10 - tens) * 10;
        return {
          fp: 'u21_1_m100m_t_' + tens,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l1',
          sourceTag: '익힘 핵심유형 · 100 구성',
          prompt: '10이 <b>' + tens + '개</b>와 1이 <b>□개</b> 모이면 <b>100</b>이 됩니다. □ 안에 알맞은 수는 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>10이 ' + tens + '개 + 1이</b> <span class="inline-blank"></span><b>개 = 100</b>' },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(needOnes),
          answerDisplay: needOnes + '개',
          hints: ['10이 ' + tens + '개이면 ' + (tens * 10) + '이에요.', '100이 되려면 ' + (10 - tens) + '묶음, 즉 1이 ' + needOnes + '개 더 있어야 해요.'],
          explanation: '10이 ' + tens + '개이면 ' + (tens * 10) + '이므로 100이 되려면 1이 ' + needOnes + '개 더 필요합니다.',
          parentTip: '10이 1개 = 1이 10개라는 자리 묶음 원리를 100 만들기와 연결해 보세요.'
        };
      }
    },
    {
      id: 'u21_1_lv2_100_relation_slots',
      lessonIds: ['2-1-u1-l1'],
      level: 2,
      family: 'f_100_relation',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const mode = rng.pick(['90_10', '99_1', '95_5']);
        const base = mode === '90_10' ? 90 : (mode === '99_1' ? 99 : 95);
        const step = 100 - base;
        const small = base - step;
        const big = base + step;
        return {
          fp: 'u21_1_100rs_' + base + '_' + step,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l1',
          sourceTag: '익힘 원형 · 100과의 관계',
          prompt: '<b>' + base + '</b>보다 <b>' + step + '만큼 더 작은 수</b>와 <b>' + step + '만큼 더 큰 수</b>를 각각 써넣으세요.',
          visual: {
            type: 'number-line',
            ticks: [
              { blank: true, placeholder: '작은 수' },
              { label: String(base), highlight: true },
              { blank: true, placeholder: '큰 수' }
            ],
            jumps: [
              { fromIdx: 1, toIdx: 0, label: '−' + step },
              { fromIdx: 1, toIdx: 2, label: '+' + step }
            ]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'small', label: '작은 수', maxLen: 3 },
            { id: 'big', label: '큰 수', maxLen: 3 }
          ],
          answer: [String(small), String(big)],
          answerDisplay: small + ', ' + big,
          hints: [base + '보다 ' + step + ' 작은 수는 ' + small + '이에요.', base + '보다 ' + step + ' 큰 수는 ' + big + '이에요.'],
          explanation: base + '보다 ' + step + '만큼 더 작은 수는 ' + small + ', 더 큰 수는 ' + big + '입니다.',
          parentTip: '익힘 7쪽 3번 원형입니다. 100 바로 앞뒤의 수 관계를 양방향으로 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv2_near_hundred',
      lessonIds: ['2-1-u1-l2'],
      level: 2,
      family: 'f_near_hundred',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { target: 280, a: 200, b: 300, ans: '300' },
          { target: 320, a: 300, b: 400, ans: '300' },
          { target: 480, a: 400, b: 500, ans: '500' },
          { target: 620, a: 600, b: 700, ans: '600' },
          { target: 770, a: 700, b: 800, ans: '800' },
          { target: 830, a: 800, b: 900, ans: '800' }
        ];
        const sc = rng.pick(cases);
        const wrongOther = sc.ans === String(sc.a) ? String(sc.b) : String(sc.a);
        return {
          fp: 'u21_1_nh_' + sc.target,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l2',
          sourceTag: '익힘 원형 · 가까운 몇백',
          prompt: '수직선에서 색칠한 막대가 나타내는 수(<b>▼</b>)와 <b>더 가까운 몇백</b>을 고르세요.',
          visual: {
            type: 'near-hundred-bar',
            minVal: 0,
            maxVal: 900,
            step: 100,
            targetVal: sc.target,
            pinLabel: '▼',
            labels: [0, sc.a, sc.b, 900],
            caption: '두 수 ' + ko.w(sc.a, '과/와') + ' ' + sc.b + ' 중 어디에 더 가까울까요?'
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, [wrongOther, String(Math.max(100, sc.a - 100)), String(Math.min(900, sc.b + 100))]),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '빨간 점이 ' + ko.w(sc.a, '과/와') + ' ' + sc.b + '의 가운데 눈금보다 왼쪽인지 오른쪽인지 보세요.',
            sc.ans + ' 눈금에 더 가까워요.'
          ],
          explanation: '색칠한 막대의 끝이 ' + ko.w(sc.a, '과/와') + ' ' + sc.b + ' 중에서 ' + sc.ans + '에 더 가까우므로 정답은 ' + sc.ans + '입니다.',
          parentTip: '익힘 9쪽 4번 원형입니다. 수직선 위의 위치로 몇백의 크기 양감을 길러 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv2_bundle_10_to_100',
      lessonIds: ['2-1-u1-l2', '2-1-u1-l3'],
      level: 2,
      family: 'f_ten_to_hundred',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const h = rng.int(2, 9);
        const askHowMany10 = rng.bool();
        if (askHowMany10) {
          return {
            fp: 'u21_1_b10_cnt_' + h,
            lessonId: (ctx && ctx.lessonId) || '2-1-u1-l2',
            sourceTag: '익힘 핵심유형',
            prompt: '<b>' + (h * 100) + '</b>' + ko.j(h * 100, '은/는') + ' <b>10이 모두 몇 개</b>인 수인가요?',
            visual: { type: 'formula-card', html: '<b>' + (h * 100) + ' = 10이</b> <span class="inline-blank"></span><b>개</b>' },
            inputType: 'keypad',
            answerUnit: '개',
            answer: String(h * 10),
            answerDisplay: (h * 10) + '개',
            hints: ['100은 10이 10개예요.', '100이 ' + h + '개이면 10은 ' + (h * 10) + '개예요.'],
            explanation: '100은 10이 10개이므로 ' + (h * 100) + '은 10이 ' + (h * 10) + '개인 수입니다.',
            parentTip: '10이 10개 = 100 관계를 몇백까지 확장하는 핵심 묶음 환산 문제입니다.'
          };
        }
        return {
          fp: 'u21_1_b10_val_' + h,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l2',
          sourceTag: '익힘 핵심유형',
          prompt: '10권씩 묶인 공책이 <b>' + (h * 10) + '묶음</b> 있습니다. 공책은 모두 몇 권인가요?',
          visual: { type: 'formula-card', html: '<b>10이 ' + (h * 10) + '개 =</b> <span class="inline-blank"></span>' },
          inputType: 'keypad',
          answerUnit: '권',
          answer: String(h * 100),
          answerDisplay: (h * 100) + '권',
          hints: ['10묶음마다 100권이에요.', (h * 10) + '묶음은 100권이 ' + h + '번이므로 ' + (h * 100) + '권이에요.'],
          explanation: '10이 10개이면 100이므로 10이 ' + (h * 10) + '개이면 ' + (h * 100) + '권입니다.',
          parentTip: '교과서 18쪽(책 10권 상자 10개 = 100권) 원리를 생활 문장으로 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv2_coin_3d',
      lessonIds: ['2-1-u1-l3', '2-1-u1-l7'],
      level: 2,
      family: 'f_money_3d',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const goods = rng.pick(['공책', '연필 묶음', '색연필', '동화책', '스티커북', '지우개 세트']);
        const zeroMode = rng.pick(['none', 'no10', 'no1']);
        const c100 = rng.int(2, 7);
        const c10 = zeroMode === 'no10' ? 0 : rng.int(1, 7);
        const c1 = zeroMode === 'no1' ? 0 : rng.int(1, 8);
        const ans = c100 * 100 + c10 * 10 + c1;
        return {
          fp: 'u21_1_coin3d_' + c100 + '_' + c10 + '_' + c1,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l3',
          sourceTag: '익힘 핵심유형 · 세 자리 금액',
          prompt: '<b>' + goods + '</b> 값을 그림의 동전으로 딱 맞게 냈습니다. ' + goods + '의 값은 얼마인가요?',
          visual: { type: 'coin-bill-set', b1000: 0, c100: c100, c10: c10, c1: c1 },
          inputType: 'keypad',
          answerUnit: '원',
          answer: String(ans),
          answerDisplay: ans + '원',
          hints: [
            '100원 ' + c100 + '개, 10원 ' + c10 + '개, 1원 ' + c1 + '개예요.',
            '없는 동전 자리는 0으로 써서 ' + ans + '원이에요.'
          ],
          explanation: '100원 ' + c100 + '개(' + (c100 * 100) + '원), 10원 ' + c10 + '개(' + (c10 * 10) + '원), 1원 ' + c1 + '개(' + c1 + '원)이므로 모두 ' + ans + '원입니다.',
          parentTip: '10원이나 1원이 0개일 때 빈 자리에 0을 빠뜨리지 않고 쓰는지 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv2_digit_value',
      lessonIds: ['2-1-u1-l4', '2-1-u1-l7'],
      level: 2,
      family: 'f_digit_value',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const ds = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
        const h = ds[0], t = ds[1], o = ds[2];
        const pos = rng.pick([0, 1, 2]);
        const dStr = [String(h), String(t), String(o)];
        const highlighted = dStr.map(function (ch, idx) {
          return idx === pos ? ('<u>' + ch + '</u>') : ch;
        }).join('');
        const target = ds[pos];
        const mult = pos === 0 ? 100 : (pos === 1 ? 10 : 1);
        const placeName = pos === 0 ? '백의 자리' : (pos === 1 ? '십의 자리' : '일의 자리');
        const ans = target * mult;
        return {
          fp: 'u21_1_dv_' + h + t + o + '_' + pos,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l4',
          sourceTag: '익힘 핵심유형',
          prompt: '밑줄 친 숫자가 나타내는 값은 얼마인가요?<br/><span class="prompt-big-num">' + highlighted + '</span>',
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [ko.w(target, '은/는') + ' ' + placeName + ' 숫자예요.', placeName + ' 숫자 ' + ko.w(target, '은/는') + ' ' + ko.w(ans, '을/를') + ' 나타내요.'],
          explanation: target + ko.j(target, '은/는') + ' ' + placeName + ' 숫자이므로 ' + ans + ko.j(ans, '을/를') + ' 나타냅니다.',
          parentTip: '숫자 자체(예: 5)와 자릿값(예: 500)을 구별하는 4차시 핵심 문제입니다.'
        };
      }
    },
    {
      id: 'u21_1_lv2_expand_missing_slot',
      lessonIds: ['2-1-u1-l4', '2-1-u1-l7'],
      level: 2,
      family: 'f_place_expand',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const h = rng.int(2, 9);
        const t = rng.int(1, 9);
        const o = rng.int(1, 9);
        const num = h * 100 + t * 10 + o;
        const blankPos = rng.pick(['h', 't', 'o']);
        const ans = blankPos === 'h' ? h * 100 : (blankPos === 't' ? t * 10 : o);
        const cards = [
          { label: blankPos === 'h' ? '□' : String(h * 100), place: 'h', blank: blankPos === 'h', sub: '백의 자리' },
          { label: blankPos === 't' ? '□' : String(t * 10), place: 't', blank: blankPos === 't', sub: '십의 자리' },
          { label: blankPos === 'o' ? '□' : String(o), place: 'o', blank: blankPos === 'o', sub: '일의 자리' }
        ];
        return {
          fp: 'u21_1_ems_' + num + '_' + blankPos,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l4',
          sourceTag: '익힘 핵심유형 · 자릿값 전개',
          prompt: '자릿값 카드를 겹쳐 <b>' + num + '</b>' + ko.j(num, '을/를') + ' 만들었습니다. 빈 카드 <b>□</b>에 알맞은 수는 얼마인가요?',
          visual: { type: 'place-cards-overlap', cards: cards, resultLabel: String(num) },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            num + ' = ' + (h * 100) + ' + ' + (t * 10) + ' + ' + o + '로 나눌 수 있어요.',
            '빈 카드 자리에 알맞은 값은 ' + ans + '이에요.'
          ],
          explanation: num + ' = ' + (h * 100) + ' + ' + (t * 10) + ' + ' + o + '이므로 빈 카드에 알맞은 수는 ' + ans + '입니다.',
          parentTip: '완성된 세 자리 수를 보고 거꾸로 빈 자릿값 카드를 찾는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_1_lv2_skip_2blanks',
      lessonIds: ['2-1-u1-l5'],
      level: 2,
      family: 'f_skip_multi',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const step = rng.pick([100, 10, 1]);
        let start;
        if (step === 100) start = rng.int(1, 4) * 100 + rng.int(1, 8) * 10 + rng.int(1, 9);
        else if (step === 10) start = rng.int(2, 7) * 100 + rng.pick([70, 80]) + rng.int(1, 9);
        else start = rng.int(2, 7) * 100 + rng.pick([88, 97, 98]);
        const seq = [start, start + step, start + step * 2, start + step * 3, start + step * 4];
        const b1 = 2, b2 = 4;
        return {
          fp: 'u21_1_sk2b_' + step + '_' + start,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l5',
          sourceTag: '교과서 원형 · 받아올림 뛰어 세기',
          prompt: '<b>' + step + '씩</b> 뛰어 세었습니다. <b>㉠, ㉡</b>에 알맞은 수를 차례대로 써넣으세요.',
          visual: {
            type: 'skip-train',
            items: seq.map(function (v, idx) {
              if (idx === b1) return { val: '?', blank: true, mark: '㉠' };
              if (idx === b2) return { val: '?', blank: true, mark: '㉡' };
              return { val: String(v) };
            })
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 4 },
            { id: 'b', label: '㉡', maxLen: 4 }
          ],
          answer: [String(seq[b1]), String(seq[b2])],
          answerDisplay: '㉠ ' + seq[b1] + ', ㉡ ' + seq[b2],
          hints: [
            '앞 수에서 ' + step + '씩 더해 가며 9에서 자리 올림이 생기는 곳을 주의하세요.',
            '㉠ = ' + seq[b1] + ', ㉡ = ' + seq[b2] + '이에요.'
          ],
          explanation: step + '씩 뛰어 세면 ' + seq.join(' → ') + '이므로 ㉠은 ' + seq[b1] + ', ㉡은 ' + seq[b2] + '입니다.',
          parentTip: '익힘 14쪽 1번처럼 390→400, 499→500 등 자리가 바뀌는 뛰어 세기를 집중 연습합니다.'
        };
      }
    },
    {
      id: 'u21_1_lv2_find_skip_step',
      lessonIds: ['2-1-u1-l5'],
      level: 2,
      family: 'f_skip_rule',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const step = rng.pick([1, 10, 100]);
        const isDown = rng.bool();
        const start = isDown
          ? (step === 100 ? rng.int(5, 9) * 100 + rng.int(10, 85) : rng.int(4, 8) * 100 + rng.int(40, 85))
          : (step === 100 ? rng.int(1, 5) * 100 + rng.int(10, 85) : rng.int(2, 6) * 100 + rng.int(10, 45));
        const d = isDown ? -step : step;
        const seq = [start, start + d, start + d * 2, start + d * 3];
        const dirTxt = isDown ? '작아지게' : '커지게';
        const ans = step + '씩 ' + dirTxt;
        const wrongs = [
          (step === 100 ? 10 : 100) + '씩 ' + dirTxt,
          (step === 1 ? 10 : 1) + '씩 ' + dirTxt,
          step + '씩 ' + (isDown ? '커지게' : '작아지게')
        ];
        return {
          fp: 'u21_1_fstep_' + step + '_' + (isDown ? 'd' : 'u') + '_' + start,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l5',
          sourceTag: '익힘 핵심유형 · 규칙 찾기',
          prompt: '아래 수들은 어떤 규칙으로 뛰어 센 것인지 고르세요.',
          visual: { type: 'skip-train', items: seq.map(function (v) { return { val: String(v) }; }) },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, wrongs),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '백·십·일의 자리 중 어느 자리 숫자가 변하는지, 커지는지 작아지는지 살펴보세요.',
            step + '씩 ' + dirTxt + ' 뛰어 세었어요.'
          ],
          explanation: seq.join(' → ') + '은 ' + ans + ' 뛰어 센 규칙입니다.',
          parentTip: '익힘 14쪽 2번처럼 변하는 자리를 보고 뛰어 세기 크기와 방향을 함께 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv2_skip_backward',
      lessonIds: ['2-1-u1-l5'],
      level: 2,
      family: 'f_skip_backward',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const step = rng.pick([100, 10, 1]);
        const start = step === 100
          ? (rng.int(6, 9) * 100 + rng.int(1, 8) * 10 + rng.int(1, 9))
          : (step === 10 ? (rng.int(4, 8) * 100 + rng.pick([10, 20]) + rng.int(1, 9)) : (rng.int(4, 8) * 100 + rng.pick([1, 2])));
        const seq = [start, start - step, start - step * 2, start - step * 3];
        const hideIdx = rng.pick([2, 3]);
        const ans = seq[hideIdx];
        return {
          fp: 'u21_1_skbw_' + step + '_' + start + '_' + hideIdx,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l5',
          sourceTag: '익힘 핵심유형 · 거꾸로 세기',
          prompt: '<b>' + step + '씩 거꾸로</b> 뛰어 세었습니다. □ 안에 알맞은 수를 써넣으세요.',
          visual: {
            type: 'skip-train',
            items: seq.map(function (v, idx) { return idx === hideIdx ? { val: '?', blank: true, mark: '□' } : { val: String(v) }; })
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '오른쪽으로 갈수록 ' + step + '씩 작아져요.',
            seq[hideIdx - 1] + '에서 ' + step + ' 작아지면 ' + ans + '이에요.'
          ],
          explanation: step + '씩 거꾸로 뛰어 세면 ' + seq.join(' → ') + '이므로 □는 ' + ans + '입니다.',
          parentTip: '402→401→400→399처럼 0에서 아랫자리로 내려가는 거꾸로 세기를 연습해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv2_numberline_3d',
      lessonIds: ['2-1-u1-l5'],
      level: 2,
      family: 'f_numberline_3d',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const step = rng.pick([10, 100]);
        const start = step === 100 ? rng.int(1, 4) * 100 : (rng.int(2, 8) * 100 + rng.int(1, 4) * 10);
        const pos = rng.int(2, 4);
        const ticks = [];
        for (let i = 0; i < 6; i++) {
          const v = start + i * step;
          if (i === pos) ticks.push({ blank: true, placeholder: '★', highlight: true });
          else if (i === 0 || i === 1 || i === 5) ticks.push({ label: String(v) });
          else ticks.push({ label: '' });
        }
        const ans = start + pos * step;
        return {
          fp: 'u21_1_nl3d_' + step + '_' + start + '_' + pos,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l5',
          sourceTag: '익힘 핵심유형 · 수직선 읽기',
          prompt: '수직선에서 눈금 한 칸의 크기를 먼저 찾고, <b>★</b>가 나타내는 수를 구해 보세요.',
          visual: { type: 'number-line', ticks: ticks },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '처음 두 눈금 ' + ko.w(start, '과/와') + ' ' + (start + step) + ' 사이가 ' + step + '이므로 한 칸은 ' + step + '이에요.',
            start + '부터 ' + step + '씩 ' + pos + '칸 가면 ' + ans + '이에요.'
          ],
          explanation: '눈금 한 칸이 ' + step + '이므로 ★는 ' + start + '에서 ' + step + '씩 ' + pos + '번 뛰어 센 ' + ans + '입니다.',
          parentTip: '눈금 한 칸의 크기부터 확인하고 차례대로 세어 나가는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv2_order_three_nums',
      lessonIds: ['2-1-u1-l6'],
      level: 2,
      family: 'f_order_3d',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const h = rng.int(3, 8);
        const t = rng.int(2, 7);
        const n1 = h * 100 + t * 10 + rng.int(1, 4);
        const n2 = h * 100 + t * 10 + rng.int(6, 9);
        const n3 = (h + rng.pick([-1, 1])) * 100 + rng.int(10, 89);
        const shown = rng.shuffle([n1, n2, n3]).map(String);
        const askDesc = rng.bool();
        const sorted = shown.slice().sort(function (a, b) { return askDesc ? (Number(b) - Number(a)) : (Number(a) - Number(b)); });
        const ans = sorted.join(' ');
        const ansDisp = sorted.join(' → ');
        return {
          fp: 'u21_1_ord3_' + shown.join('_') + '_' + (askDesc ? 'd' : 'a'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l6',
          sourceTag: '익힘 핵심유형 · 순서 배열',
          prompt: '세 자리 수 카드 3장을 <b>' + (askDesc ? '큰 수부터' : '작은 수부터') + '</b> 차례대로 써 보세요.',
          visual: { type: 'digit-cards', cards: shown },
          inputType: 'chip-pad',
          chips: shown.slice(),
          chipSeparator: ' ',
          answer: ans,
          answerDisplay: ansDisp,
          hints: [
            '백의 자리 → 십의 자리 → 일의 자리 순서로 크기를 비교해 보세요.',
            (askDesc ? '큰 수부터' : '작은 수부터') + ' 차례대로 쓰면 ' + ansDisp + '이에요.'
          ],
          explanation: (askDesc ? '큰 수부터' : '작은 수부터') + ' 차례대로 나열하면 ' + ansDisp + '입니다.',
          parentTip: '익힘 16쪽 2번처럼 백의 자리가 같은 두 수까지 함께 비교하는 순서 배열 연습입니다.'
        };
      }
    },
    {
      id: 'u21_1_lv2_99_plus_1_bundle',
      lessonIds: ['2-1-u1-l1'],
      level: 2,
      family: 'f_100_bundle_step',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const mode = rng.pick(['99p1', '95p5', '90p10']);
        if (mode === '90p10') {
          return {
            fp: 'u21_1_99b_90p10',
            lessonId: (ctx && ctx.lessonId) || '2-1-u1-l1',
            sourceTag: '교과서 원리 · 100 묶음 과정',
            prompt: '90(10 모형 9개)에 10 모형 1개를 더 놓았습니다. 10 모형은 모두 <b>㉠개</b>가 되고, 이것을 100 모형으로 바꾸면 <b>㉡개</b>가 됩니다.',
            visual: { type: 'base10-3digit', h: 0, t: 10, o: 0, hideEmpty: true },
            inputType: 'multi-slot',
            slots: [
              { id: 'a', label: '㉠(개)', maxLen: 2 },
              { id: 'b', label: '㉡(개)', maxLen: 1 }
            ],
            answer: ['10', '1'],
            answerDisplay: '㉠ 10개, ㉡ 1개 (100)',
            hints: [
              '10 모형 9개에 1개를 더하면 10 모형은 모두 10개가 돼요.',
              '10 모형 10개는 100 모형 1개(100)와 같아요.'
            ],
            explanation: '10 모형 9개에 1개를 더하면 10 모형 10개가 되고, 10 모형 10개는 100 모형 1개(100)입니다.',
            parentTip: '90보다 10 큰 수가 왜 100인지 10 모형 10개 → 100 모형 1개 묶음으로 확인해 주세요.'
          };
        }
        const startOnes = mode === '99p1' ? 9 : 5;
        const addOnes = 10 - startOnes;
        const startNum = 90 + startOnes;
        return {
          fp: 'u21_1_99b_' + mode,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l1',
          sourceTag: '교과서 원리 · 이중 묶음 100',
          prompt: '<b>' + startNum + '</b>에 1 모형 <b>' + addOnes + '개</b>를 더 놓아 1 모형이 10개가 되었습니다. 1 모형 10개를 10 모형 1개로 바꾸면 10 모형은 모두 <b>㉠개</b>가 되고, 100 모형으로는 <b>㉡개</b>가 됩니다.',
          visual: { type: 'base10-3digit', h: 0, t: 9, o: 10, hideEmpty: true },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠(개)', maxLen: 2 },
            { id: 'b', label: '㉡(개)', maxLen: 1 }
          ],
          answer: ['10', '1'],
          answerDisplay: '㉠ 10개, ㉡ 1개 (100)',
          hints: [
            '1 모형 10개가 10 모형 1개가 되어, 원래 있던 9개와 합치면 10 모형 10개가 돼요.',
            '10 모형 10개를 다시 한 번 묶으면 100 모형 1개(100)가 돼요.'
          ],
          explanation: '1 모형 10개 → 10 모형 1개로 바꾸면 10 모형이 9 + 1 = 10개가 되고, 10 모형 10개는 100 모형 1개(100)가 됩니다.',
          parentTip: '99+1=100이 일의 자리→십의 자리→백의 자리로 두 번 연속 묶이는 십진법 원리를 짚어 주세요.'
        };
      }
    },
    {
      id: 'u21_1_lv2_same_hundred_diff_model',
      lessonIds: ['2-1-u1-l2'],
      level: 2,
      family: 'f_same_hundred_model',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const askPick = rng.bool();
        const totalH = rng.int(3, 8);
        const total = totalH * 100;
        if (!askPick) {
          const h = totalH - 1;
          return {
            fp: 'u21_1_shdm_k_' + totalH,
            lessonId: (ctx && ctx.lessonId) || '2-1-u1-l2',
            sourceTag: '교과서 원리 · 같은 몇백 만들기',
            prompt: '100 모형 <b>' + h + '개</b>와 10 모형 <b>10개</b>를 모두 모으면 얼마와 크기가 같을까요?',
            visual: { type: 'base10-3digit', h: h, t: 10, o: 0, hideEmpty: true },
            inputType: 'keypad',
            answer: String(total),
            answerDisplay: total + ' (' + read3D(total) + ')',
            hints: [
              '10 모형 10개는 100 모형 1개(100)와 크기가 똑같아요.',
              '100 모형이 모두 ' + h + ' + 1 = ' + totalH + '개이므로 ' + total + '이에요.'
            ],
            explanation: '10 모형 10개는 100이므로 100이 ' + h + ' + 1 = ' + totalH + '개, 즉 ' + total + '입니다.',
            parentTip: '교과서 18쪽(100권 상자 + 10권 상자 10개) 원리입니다. 모양이 달라도 같은 몇백임을 확인해 주세요.'
          };
        }
        const h1 = totalH - 1;
        const ans = '100이 ' + h1 + ', 10이 10';
        const wrongs = [
          '100이 ' + h1 + ', 10이 1',
          '100이 ' + Math.max(1, h1 - 1) + ', 10이 10',
          '100이 ' + totalH + ', 10이 10'
        ];
        return {
          fp: 'u21_1_shdm_c_' + totalH,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l2',
          sourceTag: '교과서 원리 · 같은 몇백 고르기',
          prompt: '<b>' + total + '</b>' + ko.j(total, '과/와') + ' 크기가 <b>똑같은</b> 수 모형 묶음을 고르세요.',
          visual: { type: 'formula-card', html: '<span style="font-size:20px;font-weight:900;">' + total + '</span>' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, wrongs),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '10이 10개이면 100이 1개와 같아요.',
            '100이 ' + h1 + '개와 10이 10개를 모으면 100이 ' + totalH + '개, 즉 ' + ko.w(total, '이/가') + ' 돼요.'
          ],
          explanation: '10이 10개는 100이므로 ‘' + ans + '’' + ko.j(ans, '은/는') + ' ' + (h1 * 100) + ' + 100 = ' + ko.w(total, '과/와') + ' 같습니다.',
          parentTip: '‘400 = 100이 4개’뿐 아니라 ‘100이 3개 + 10이 10개’로도 나타낼 수 있음을 익히는 문제입니다.'
        };
      }
    },
    {
      id: 'u21_1_lv2_repdigit_value_compare',
      lessonIds: ['2-1-u1-l4'],
      level: 2,
      family: 'f_same_digit',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const d = rng.int(2, 9);
        const num = d * 111;
        return {
          fp: 'u21_1_repd_' + d,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l4',
          sourceTag: '교과서 원리 · 같은 숫자 세 자리',
          prompt: '세 자리 수 <b>' + num + '</b>에서 <b>백의 자리, 십의 자리, 일의 자리</b> 숫자 ' + d + ko.j(d, '이/가') + ' 각각 나타내는 값을 차례대로 써넣으세요.',
          visual: { type: 'place-table-3d', rows: [{ digits: [String(d), String(d), String(d)] }] },
          inputType: 'multi-slot',
          slots: [
            { id: 'h', label: '백의 자리', maxLen: 3 },
            { id: 't', label: '십의 자리', maxLen: 2 },
            { id: 'o', label: '일의 자리', maxLen: 1 }
          ],
          answer: [String(d * 100), String(d * 10), String(d)],
          answerDisplay: (d * 100) + ', ' + (d * 10) + ', ' + d,
          hints: [
            '같은 숫자 ' + d + '라도 놓인 자리에 따라 나타내는 크기가 달라져요.',
            '백의 자리는 ' + (d * 100) + ', 십의 자리는 ' + (d * 10) + ', 일의 자리는 ' + d + '이에요.'
          ],
          explanation: num + '에서 숫자 ' + ko.w(d, '은/는') + ' 자리별로 각각 ' + (d * 100) + ', ' + (d * 10) + ', ' + ko.w(d, '을/를') + ' 나타냅니다.',
          parentTip: '익힘 13쪽 4번(333) 원리입니다. 같은 숫자라도 자리가 한 칸 왼쪽으로 가면 10배 커짐을 보여 주세요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-1-u1', templates);
})(window);
