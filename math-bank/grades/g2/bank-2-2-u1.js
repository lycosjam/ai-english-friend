/* =========================================================
   grades/g2/bank-2-2-u1.js · 2학년 2학기 1단원 [네 자리 수] 정석 Lv.1~2 (27종)
   - 2022 개정 2-2 교과서(12~31쪽) & 수학익힘(5~18쪽) 7개 전 차시 원형 구성
   - 구조화 분리: 정석 Lv.3~4는 bank-2-2-u1-lv34.js, 변형·오개념·PDF전용은 variants/2-2-u1-*.js
   - 선행 금지: 10000(만) 이상, 네 자리 세로 덧셈·뺄셈, 곱셈·나눗셈 기호 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미'];
  const DKO = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];

  function makeNum(th, h, t, o) {
    return th * 1000 + h * 100 + t * 10 + o;
  }

  function read4D(n) {
    if (ko && typeof ko.readNumber === 'function') return ko.readNumber(n);
    const th = Math.floor(n / 1000);
    const h = Math.floor((n % 1000) / 100);
    const t = Math.floor((n % 100) / 10);
    const o = n % 10;
    let s = '';
    if (th > 0) s += (th === 1 ? '' : DKO[th]) + '천';
    if (h > 0) s += (h === 1 ? '' : DKO[h]) + '백';
    if (t > 0) s += (t === 1 ? '' : DKO[t]) + '십';
    if (o > 0) s += DKO[o];
    return s;
  }

  function uniqueChoices(rng, correct, candidates) {
    const set = [String(correct)];
    (candidates || []).forEach(function (c) {
      const s = String(c == null ? '' : c).trim();
      if (s && set.indexOf(s) === -1 && set.length < 4) set.push(s);
    });
    return rng.shuffle(set);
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

  const templates = [
    /* ======================== LV.1 기본·개념 (11종) ======================== */
    {
      id: 'u22_1_lv1_make1000_models',
      lessonIds: ['2-2-u1-l1', '2-2-u1-l7'],
      level: 1,
      family: 'f_make_1000',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const mode = rng.pick(['need_h', 'diff_1000', 'read_1000']);
        if (mode === 'need_h') {
          const have = rng.int(2, 9);
          const need = 10 - have;
          return {
            fp: 'u22_1_m1k_nh_' + have,
            lessonId: (ctx && ctx.lessonId) || '2-2-u1-l1',
            sourceTag: '교과서 개념 · 1000 알기',
            prompt: '100 모형이 <b>' + have + '개</b> 있습니다. <b>1000</b>이 되려면 100 모형이 몇 개 더 있어야 할까요?',
            visual: { type: 'base10-4digit', th: 0, h: have, t: 0, o: 0, hideEmpty: true },
            inputType: 'keypad',
            answerUnit: '개',
            answer: String(need),
            answerDisplay: need + '개',
            hints: ['100 모형이 10개 모이면 1000이 돼요.', '10 − ' + have + ' = ' + need + '개 더 필요해요.'],
            explanation: '100이 10개이면 1000이므로 100 모형이 ' + need + '개 더 필요합니다.',
            parentTip: '교과서 16쪽 원형입니다. 100 모형 10개 = 1000 관계를 10 만들기 짝꿍과 연결해 주세요.'
          };
        }
        if (mode === 'diff_1000') {
          const a = rng.pick([700, 800, 900, 960, 980, 990, 997, 998, 999]);
          const diff = 1000 - a;
          return {
            fp: 'u22_1_m1k_d_' + a,
            lessonId: (ctx && ctx.lessonId) || '2-2-u1-l1',
            sourceTag: '교과서 개념 · 1000과의 관계',
            prompt: '<b>1000</b>은 <b>' + a + '</b>보다 얼마만큼 더 큰 수인가요?',
            visual: { type: 'formula-card', html: '<b>' + a + '</b>보다 <span class="inline-blank"></span>만큼 더 큰 수 = <b>1000</b>' },
            inputType: 'keypad',
            answer: String(diff),
            answerDisplay: String(diff),
            hints: [a + '에서 1000까지 100씩, 10씩, 1씩 이어 세어 보세요.', a + '보다 ' + diff + '만큼 더 큰 수가 1000이에요.'],
            explanation: a + '보다 ' + diff + '만큼 더 큰 수가 1000입니다.',
            parentTip: '900+100, 990+10, 999+1처럼 1000의 구성 관계를 익혀 주세요.'
          };
        }
        return {
          fp: 'u22_1_m1k_rd',
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l1',
          sourceTag: '교과서 개념 · 1000 읽기',
          prompt: '100이 <b>10개</b>인 수 <b>1000</b>을 바르게 읽은 것은 어느 것인가요?',
          visual: { type: 'base10-4digit', th: 1, h: 0, t: 0, o: 0, hideEmpty: true },
          inputType: 'choice',
          choices: uniqueChoices(rng, '천', ['일천', '백십', '십백']),
          answer: '천',
          answerDisplay: '천 (1000)',
          hints: ['100이 10개 모이면 1000이고 한 글자로 읽어요.', '‘일천’이 아니라 ‘천’이라고 읽어요.'],
          explanation: '100이 10개인 수는 1000이라 쓰고 ‘천’이라고 읽습니다.',
          parentTip: '1000을 ‘일천’이 아니라 ‘천’으로 읽는 약속을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_1_lv1_dec_bundle_chain',
      lessonIds: ['2-2-u1-l1'],
      level: 1,
      family: 'f_dec_chain',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        return {
          fp: 'u22_1_dbc_10',
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l1',
          sourceTag: '익힘 원형 · 십진법 연쇄 묶음',
          prompt: '모형이 <b>10개씩</b> 모일 때마다 다음 큰 모형 1개가 됩니다. 빈칸 <b>㉠, ㉡, ㉢</b>에 알맞은 수를 차례대로 써넣으세요.',
          visual: {
            type: 'clue-box',
            title: '10개씩 묶기 규칙',
            clues: [
              '1이 10개이면 <b>㉠</b>이 됩니다.',
              '10이 10개이면 <b>㉡</b>이 됩니다.',
              '100이 10개이면 <b>㉢</b>이 됩니다.'
            ]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 2 },
            { id: 'b', label: '㉡', maxLen: 3 },
            { id: 'c', label: '㉢', maxLen: 4 }
          ],
          answer: ['10', '100', '1000'],
          answerDisplay: '㉠ 10, ㉡ 100, ㉢ 1000',
          hints: ['1이 10개는 10, 10이 10개는 100이에요.', '100이 10개이면 1000(천)이 돼요.'],
          explanation: '1이 10개이면 10, 10이 10개이면 100, 100이 10개이면 1000입니다.',
          parentTip: '익힘 6쪽 원형입니다. 1→10→100→1000으로 10개씩 묶일 때마다 0이 하나씩 늘어나는 십진법 원리를 짚어 주세요.'
        };
      }
    },
    {
      id: 'u22_1_lv1_thousands_read_write',
      lessonIds: ['2-2-u1-l2'],
      level: 1,
      family: 'f_thousands_basic',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const k = rng.int(2, 9);
        const val = k * 1000;
        const word = read4D(val);
        const mode = rng.pick(['read', 'write', 'count']);
        if (mode === 'read') {
          return {
            fp: 'u22_1_th_r_' + k,
            lessonId: (ctx && ctx.lessonId) || '2-2-u1-l2',
            sourceTag: '교과서 개념 · 몇천 읽기',
            prompt: '1000 모형이 <b>' + k + '개</b> 있습니다. 바르게 읽은 것을 고르세요.',
            speechText: '천 모형이 ' + k + '개 있습니다. 바르게 읽은 것을 고르세요.',
            visual: { type: 'base10-4digit', th: k, h: 0, t: 0, o: 0, hideEmpty: true },
            inputType: 'choice',
            choices: uniqueChoices(rng, word, [read4D((k === 9 ? 8 : k + 1) * 1000), read4D(k * 100), read4D(k * 1000 + 100)]),
            answer: word,
            answerDisplay: word + ' (' + val + ')',
            hints: ['1000이 ' + k + '개이면 ' + val + '이에요.', ko.w(val, '은/는') + ' ‘' + word + '’이라고 읽어요.'],
            explanation: '1000이 ' + k + '개인 수는 ' + val + '이고 ‘' + word + '’이라고 읽습니다.',
            parentTip: '몇천을 읽고 뒤에 0이 3개 붙는 표기까지 함께 연결해 주세요.'
          };
        }
        if (mode === 'write') {
          return {
            fp: 'u22_1_th_w_' + k,
            lessonId: (ctx && ctx.lessonId) || '2-2-u1-l2',
            sourceTag: '교과서 개념 · 몇천 쓰기',
            prompt: '<b>‘' + word + '’</b>을 숫자로 바르게 써 보세요.',
            visual: { type: 'place-table', rows: [{ digits: ['?', '0', '0', '0'] }] },
            inputType: 'keypad',
            answer: String(val),
            answerDisplay: String(val),
            hints: ['‘' + word + '’은 1000이 ' + k + '개인 수예요.', k + ' 뒤에 0을 세 개 써서 ' + val + '이라고 써요.'],
            explanation: '‘' + word + '’은 1000이 ' + k + '개인 수이므로 ' + val + '입니다.',
            parentTip: '0이 3개 붙어 네 자리 수가 되는지 확인해 주세요.'
          };
        }
        return {
          fp: 'u22_1_th_c_' + k,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l2',
          sourceTag: '교과서 개념 · 몇천 구성',
          prompt: '<b>' + val + '</b>은 <b>1000이 몇 개</b>인 수인가요?',
          speechText: '화면에 보이는 수는 천이 몇 개인 수인가요?',
          visual: { type: 'formula-card', html: '<b>' + val + ' = 1000이</b> <span class="inline-blank sm"></span><b>개</b>' },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(k),
          answerDisplay: k + '개',
          hints: [val + '의 천의 자리 숫자를 살펴보세요.', '1000이 ' + k + '개인 수예요.'],
          explanation: ko.w(val, '은/는') + ' 1000이 ' + k + '개인 수입니다.',
          parentTip: '천의 자리 숫자가 곧 1000 모형의 개수임을 바로 연결해 주세요.'
        };
      }
    },
    {
      id: 'u22_1_lv1_thousands_nl',
      lessonIds: ['2-2-u1-l2'],
      level: 1,
      family: 'f_thousands_nl',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const startK = rng.int(1, 4);
        const hidePos = rng.int(1, 4);
        const ticks = [];
        for (let i = 0; i < 6; i++) {
          const v = (startK + i) * 1000;
          if (i === hidePos) ticks.push({ blank: true, placeholder: '□' });
          else ticks.push({ label: String(v) });
        }
        const ans = (startK + hidePos) * 1000;
        return {
          fp: 'u22_1_thnl_' + startK + '_' + hidePos,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l2',
          sourceTag: '교과서 원형 · 몇천 수직선',
          prompt: '1000씩 커지는 수직선을 보고 □ 안에 알맞은 <b>몇천</b>을 써넣으세요.',
          visual: { type: 'number-line', ticks: ticks },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['눈금 한 칸마다 1000씩 커져요.', ((startK + hidePos - 1) * 1000) + ' 다음은 ' + ans + '이에요.'],
          explanation: '1000씩 커지는 수직선이므로 □ 안에 알맞은 수는 ' + ans + '입니다.',
          parentTip: '교과서 18쪽 수직선 원형입니다. 몇천의 순서와 위치를 수직선으로 익혀 주세요.'
        };
      }
    },
    {
      id: 'u22_1_lv1_b10_parts_4slot',
      lessonIds: ['2-2-u1-l3', '2-2-u1-l7'],
      level: 1,
      family: 'f_b10_4d',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const th = rng.int(1, 4);
        const h = rng.int(0, 4);
        const t = rng.int(0, 4);
        const o = rng.int(1, 4);
        if (h === 0 && t === 0) return null;
        const num = makeNum(th, h, t, o);
        return {
          fp: 'u22_1_b10s4_' + num,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l3',
          sourceTag: '교과서 원형 · 수 모형 개수',
          prompt: '수 모형을 보고 <b>1000, 100, 10, 1 모형</b>의 개수를 각각 써넣으세요.',
          visual: { type: 'base10-4digit', th: th, h: h, t: t, o: o },
          inputType: 'multi-slot',
          slots: [
            { id: 'th', label: '1000 모형', maxLen: 1 },
            { id: 'h', label: '100 모형', maxLen: 1 },
            { id: 't', label: '10 모형', maxLen: 1 },
            { id: 'o', label: '1 모형', maxLen: 1 }
          ],
          answer: [String(th), String(h), String(t), String(o)],
          answerDisplay: th + '개, ' + h + '개, ' + t + '개, ' + o + '개 (' + num + ')',
          hints: ['왼쪽 1000 모형부터 차례대로 세어 보세요.', '없는 모형 자리에는 0을 써요.'],
          explanation: '1000 모형 ' + th + '개, 100 모형 ' + h + '개, 10 모형 ' + t + '개, 1 모형 ' + o + '개이므로 나타내는 수는 ' + num + '입니다.',
          parentTip: '교과서 20~21쪽 원형입니다. 비어 있는 자리에 0을 정확히 적는지 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_1_lv1_b10_write_4d',
      lessonIds: ['2-2-u1-l3'],
      level: 1,
      family: 'f_b10_4d',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const zeroAt = rng.pick(['none', 'h', 't', 'o']);
        const th = rng.int(1, 5);
        const h = zeroAt === 'h' ? 0 : rng.int(1, 5);
        const t = zeroAt === 't' ? 0 : rng.int(1, 5);
        const o = zeroAt === 'o' ? 0 : rng.int(1, 5);
        const num = makeNum(th, h, t, o);
        const word = read4D(num);
        return {
          fp: 'u22_1_b10w_' + num,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l3',
          sourceTag: '교과서 개념 · 모형→네 자리 수',
          prompt: '수 모형이 나타내는 <b>네 자리 수</b>를 써 보세요.',
          visual: { type: 'base10-4digit', th: th, h: h, t: t, o: o },
          inputType: 'keypad',
          answer: String(num),
          answerDisplay: num + ' (' + word + ')',
          hints: ['1000이 ' + th + '개, 100이 ' + h + '개, 10이 ' + t + '개, 1이 ' + o + '개예요.', '비어 있는 자리에는 0을 꼭 써서 ' + num + '이에요.'],
          explanation: '1000이 ' + th + '개, 100이 ' + h + '개, 10이 ' + t + '개, 1이 ' + o + '개이므로 ' + num + '(' + word + ')입니다.',
          parentTip: '모형이 없는 칸을 건너뛰어 세 자리 수로 쓰지 않는지 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_1_lv1_place_digit',
      lessonIds: ['2-2-u1-l4', '2-2-u1-l7'],
      level: 1,
      family: 'f_place_digit',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const ds = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
        const num = makeNum(ds[0], ds[1], ds[2], ds[3]);
        const places = ['천의 자리', '백의 자리', '십의 자리', '일의 자리'];
        const pIdx = rng.int(0, 3);
        const ans = ds[pIdx];
        return {
          fp: 'u22_1_pdig_' + num + '_' + pIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l4',
          sourceTag: '교과서 개념 · 자리 숫자',
          prompt: '네 자리 수 <b>' + num + '</b>에서 <b>' + places[pIdx] + ' 숫자</b>는 얼마인가요?',
          visual: { type: 'place-table', rows: [{ digits: ds.map(String) }] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['왼쪽부터 천의 자리 → 백의 자리 → 십의 자리 → 일의 자리예요.', places[pIdx] + ' 숫자는 ' + ans + '이에요.'],
          explanation: num + '에서 ' + places[pIdx] + ' 숫자는 ' + ans + '입니다.',
          parentTip: '‘자리의 숫자’와 ‘나타내는 값’을 구별하는 첫 단계입니다.'
        };
      }
    },
    {
      id: 'u22_1_lv1_place_cards_4d',
      lessonIds: ['2-2-u1-l4'],
      level: 1,
      family: 'f_place_expand_4d',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const th = rng.int(1, 9);
        const h = rng.pick([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
        const t = h === 0 ? rng.int(1, 9) : rng.pick([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
        const o = rng.int(1, 9);
        const num = makeNum(th, h, t, o);
        const cards = [{ label: String(th * 1000), place: 'th', sub: '천의 자리' }];
        if (h > 0) cards.push({ label: String(h * 100), place: 'h', sub: '백의 자리' });
        if (t > 0) cards.push({ label: String(t * 10), place: 't', sub: '십의 자리' });
        cards.push({ label: String(o), place: 'o', sub: '일의 자리' });
        return {
          fp: 'u22_1_pc4d_' + num,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l4',
          sourceTag: '교과서 원형 · 자릿값 카드',
          prompt: '자릿값 카드를 겹쳐서 만든 <b>네 자리 수</b>는 얼마인가요?',
          visual: { type: 'place-cards-overlap', cards: cards, resultLabel: '□' },
          inputType: 'keypad',
          answer: String(num),
          answerDisplay: String(num),
          hints: ['각 카드를 천·백·십·일의 자리에 맞추어 겹쳐 보세요.', '없는 자리는 0을 써서 ' + num + '이에요.'],
          explanation: '자릿값 카드를 모두 합하면 ' + num + '입니다.',
          parentTip: '교과서 22~23쪽의 자릿값 카드 겹치기 원형입니다.'
        };
      }
    },
    {
      id: 'u22_1_lv1_skip_basic_4d',
      lessonIds: ['2-2-u1-l5', '2-2-u1-l7'],
      level: 1,
      family: 'f_skip_basic_4d',
      drillEligible: true,
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const askStep = rng.bool();
        const step = rng.pick([1000, 100, 10, 1]);
        const th = step === 1000 ? rng.int(1, 5) : rng.int(1, 8);
        const h = step === 100 ? rng.int(1, 5) : rng.int(1, 8);
        const t = step === 10 ? rng.int(1, 5) : rng.int(1, 8);
        const o = step === 1 ? rng.int(1, 5) : rng.int(1, 8);
        const start = makeNum(th, h, t, o);
        const seq = [start, start + step, start + step * 2, start + step * 3];
        if (askStep) {
          const ans = step + '씩';
          return {
            fp: 'u22_1_skb_s_' + start + '_' + step,
            lessonId: (ctx && ctx.lessonId) || '2-2-u1-l5',
            sourceTag: '교과서 개념 · 뛰어 세기 규칙',
            prompt: '아래 수 배열은 <b>몇씩</b> 뛰어 센 것인가요?',
            visual: { type: 'skip-train', items: seq.map(function (v) { return { val: String(v) }; }) },
            inputType: 'choice',
            choices: rng.shuffle(['1000씩', '100씩', '10씩', '1씩']),
            answer: ans,
            answerDisplay: ans,
            hints: ['어느 자리 숫자가 1씩 커지는지 찾아보세요.', (step === 1000 ? '천' : step === 100 ? '백' : step === 10 ? '십' : '일') + '의 자리가 커지므로 ' + ans + '이에요.'],
            explanation: '이웃한 수의 차가 ' + step + '이므로 ' + ans + ' 뛰어 세었습니다.',
            parentTip: '변하는 자릿수를 보고 1000·100·10·1씩 규칙을 바로 파악하게 해 주세요.'
          };
        }
        const blankIdx = rng.pick([2, 3]);
        const ans = seq[blankIdx];
        return {
          fp: 'u22_1_skb_n_' + start + '_' + step + '_' + blankIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l5',
          sourceTag: '교과서 개념 · 뛰어 세기',
          prompt: '<b>' + step + '씩</b> 뛰어 세었습니다. □ 안에 알맞은 수를 써넣으세요.',
          visual: {
            type: 'skip-train',
            items: seq.map(function (v, idx) { return idx === blankIdx ? { blank: true } : { val: String(v) }; })
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [step + '씩 커질 때 어느 자리 숫자가 1 커지는지 보세요.', seq[blankIdx - 1] + '보다 ' + step + ' 큰 수는 ' + ans + '이에요.'],
          explanation: step + '씩 뛰어 세면 ' + seq.join(' → ') + '이므로 □는 ' + ans + '입니다.',
          parentTip: '교과서 25쪽처럼 1000·100·10·1씩 기본 뛰어 세기를 익혀 주세요.'
        };
      }
    },
    {
      id: 'u22_1_lv1_skip_which_place',
      lessonIds: ['2-2-u1-l5'],
      level: 1,
      family: 'f_skip_basic_4d',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const cases = [
          { step: 1000, place: '천의 자리' },
          { step: 100, place: '백의 자리' },
          { step: 10, place: '십의 자리' },
          { step: 1, place: '일의 자리' }
        ];
        const sc = rng.pick(cases);
        const start = makeNum(rng.int(2, 5), rng.int(2, 5), rng.int(2, 5), rng.int(2, 5));
        const nextVal = start + sc.step;
        return {
          fp: 'u22_1_swp_' + start + '_' + sc.step,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l5',
          sourceTag: '★개념 특화 · 교과서 25쪽 변하는 자리 찾기',
          prompt: '<b>' + start + '</b>에서 <b>' + sc.step + '씩</b> 뛰어 셀 때, <b>1씩 커지는 자리</b>는 어느 자리인가요?',
          visual: {
            type: 'place-table',
            rows: [
              { digits: String(start).split('') },
              { digits: String(nextVal).split('') }
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.place, ['천의 자리', '백의 자리', '십의 자리', '일의 자리']),
          answer: sc.place,
          answerDisplay: sc.place,
          hints: [ko.w(start, '과/와') + ' ' + ko.w(nextVal, '을/를') + ' 자릿값 표에서 위아래로 비교해 보세요!'],
          explanation: sc.step + '씩 뛰어 세면 ' + sc.place + ' 숫자가 1씩 커집니다.',
          parentTip: '교과서 24~25쪽 도입 원리입니다. 뛰어 세는 단위와 변하는 자릿수의 1:1 대응을 익혀 주세요.'
        };
      }
    },
    {
      id: 'u22_1_lv1_compare_basic_4d',
      lessonIds: ['2-2-u1-l6', '2-2-u1-l7'],
      level: 1,
      family: 'f_compare_4d',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const diffAt = rng.pick([0, 1, 2, 3]);
        const d1 = [rng.int(1, 8), rng.int(1, 8), rng.int(1, 8), rng.int(1, 8)];
        const d2 = d1.slice();
        const delta = rng.pick([-1, 1]);
        d2[diffAt] = (d2[diffAt] + delta < 1 || d2[diffAt] + delta > 9) ? (d2[diffAt] - delta) : (d2[diffAt] + delta);
        for (let k = diffAt + 1; k < 4; k++) {
          d1[k] = d1[diffAt] > d2[diffAt] ? rng.int(0, 3) : rng.int(6, 9);
          d2[k] = d1[diffAt] > d2[diffAt] ? rng.int(6, 9) : rng.int(0, 3);
        }
        const a = makeNum(d1[0], d1[1], d1[2], d1[3]);
        const b = makeNum(d2[0], d2[1], d2[2], d2[3]);
        const ans = a > b ? '>' : '<';
        const places = ['천의 자리', '백의 자리', '십의 자리', '일의 자리'];
        return {
          fp: 'u22_1_cmp_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
          sourceTag: '교과서 개념 · 크기 비교',
          prompt: '두 네 자리 수의 크기를 비교하여 ○ 안에 <b>&gt;, =, &lt;</b>를 알맞게 써넣으세요.',
          visual: { type: 'compare-box', left: String(a), right: String(b) },
          inputType: 'compare',
          answer: ans,
          answerDisplay: a + ' ' + ans + ' ' + b,
          hints: ['천의 자리 → 백의 자리 → 십의 자리 → 일의 자리 순서로 비교해요.', places[diffAt] + '에서 ' + d1[diffAt] + ' ' + ans + ' ' + d2[diffAt] + '이에요.'],
          explanation: places[diffAt] + ' 숫자를 비교하면 ' + d1[diffAt] + ' ' + ans + ' ' + d2[diffAt] + '이므로 ' + a + ' ' + ans + ' ' + b + '입니다.',
          parentTip: '천의 자리부터 차례대로 비교하는 순서를 몸에 익혀 주세요.'
        };
      }
    },

    /* ======================== LV.2 핵심 유형 (16종) ======================== */
    {
      id: 'u22_1_lv2_skip_to_1000',
      lessonIds: ['2-2-u1-l1'],
      level: 2,
      family: 'f_skip_1000',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const mode = rng.pick(['by100', 'by10', 'by1']);
        const seq = mode === 'by100' ? [600, 700, 800, 900, 1000] : (mode === 'by10' ? [960, 970, 980, 990, 1000] : [996, 997, 998, 999, 1000]);
        const step = mode === 'by100' ? 100 : (mode === 'by10' ? 10 : 1);
        const b1 = 2, b2 = 4;
        return {
          fp: 'u22_1_sk1k_' + mode,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l1',
          sourceTag: '익힘 원형 · 1000까지 뛰어 세기',
          prompt: '규칙에 따라 뛰어 세었습니다. <b>㉠, ㉡</b>에 알맞은 수를 차례대로 써넣으세요.',
          visual: {
            type: 'skip-train',
            items: seq.map(function (v, idx) {
              if (idx === b1) return { blank: true, mark: '㉠' };
              if (idx === b2) return { blank: true, mark: '㉡' };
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
          hints: [step + '씩 커지는 규칙이에요.', '㉠ = ' + seq[b1] + ', ㉡ = ' + seq[b2] + '이에요.'],
          explanation: step + '씩 뛰어 세면 ' + seq.join(' → ') + '이므로 ㉠ = ' + seq[b1] + ', ㉡ = ' + seq[b2] + '입니다.',
          parentTip: '익힘 6쪽 2번 원형입니다. 1000에 도달하는 세 가지 뛰어 세기를 함께 익혀 주세요.'
        };
      }
    },
    {
      id: 'u22_1_lv2_coin100_to_1000',
      lessonIds: ['2-2-u1-l1'],
      level: 2,
      family: 'f_make_1000',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const have = rng.int(2, 8);
        const needCoins = 10 - have;
        const askWon = rng.bool();
        const ans = askWon ? needCoins * 100 : needCoins;
        const unit = askWon ? '원' : '개';
        return {
          fp: 'u22_1_c100k_' + have + '_' + (askWon ? 'w' : 'c'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l1',
          sourceTag: '익힘 핵심유형 · 1000원 채우기',
          prompt: ko.w(name, '은/는') + ' 100원 동전을 <b>' + have + '개</b> 가지고 있습니다. <b>1000원</b>짜리 공책을 사려면 ' + (askWon ? '<b>얼마</b>가 더 필요할까요?' : '100원 동전이 <b>몇 개</b> 더 필요할까요?'),
          visual: { type: 'coin-bill-set', b1000: 0, c100: have, c10: 0 },
          inputType: 'keypad',
          answerUnit: unit,
          answer: String(ans),
          answerDisplay: ans + unit,
          hints: ['100원 동전이 10개 모이면 1000원이에요.', '지금 ' + have + '개(' + (have * 100) + '원) 있으므로 ' + needCoins + '개(' + (needCoins * 100) + '원) 더 필요해요.'],
          explanation: '100원 동전 ' + have + '개는 ' + (have * 100) + '원이므로 1000원이 되려면 ' + needCoins + '개(' + (needCoins * 100) + '원)가 더 필요합니다.',
          parentTip: '문제 끝에서 ‘몇 개’를 묻는지 ‘얼마(원)’를 묻는지 단위를 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_1_lv2_chart_10_to_1000',
      lessonIds: ['2-2-u1-l1'],
      level: 2,
      family: 'f_chart_1000',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const start = rng.pick([770, 780, 790]);
        const r0 = [start, start + 10, start + 20];
        const r1 = [start + 100, start + 110, start + 120];
        const r2 = [start + 200, start + 210, start + 220];
        const askRow = rng.pick([1, 2]);
        const askCol = rng.pick([1, 2]);
        const grid = [r0.map(String), r1.map(String), r2.map(String)];
        const ans = grid[askRow][askCol];
        if (Number(ans) > 1000) return null;
        grid[askRow][askCol] = '□';
        return {
          fp: 'u22_1_ch1k_' + start + '_' + askRow + '_' + askCol,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l1',
          sourceTag: '교과서 원형 · 1000 수 배열표',
          prompt: '오른쪽으로 10씩, 아래로 100씩 커지는 수 배열표입니다. <b>□</b> 안에 알맞은 수를 써넣으세요.',
          visual: { type: 'skip-grid-2d', hintRow: '10씩 커짐', hintCol: '100씩 커짐', grid: grid },
          inputType: 'keypad',
          answer: ans,
          answerDisplay: ans,
          hints: ['오른쪽으로 1칸 가면 +10, 아래로 1칸 가면 +100이에요.', '□ 안에 알맞은 수는 ' + ans + '이에요.'],
          explanation: '오른쪽으로 10씩, 아래로 100씩 커지므로 □ = ' + ans + '입니다.',
          parentTip: '교과서 17쪽 3번(10~1000 수 배열표) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_1_lv2_hundreds_to_th',
      lessonIds: ['2-2-u1-l2'],
      level: 2,
      family: 'f_hundreds_equiv',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const mode = rng.pick(['cnt100', 'combine', 'split']);
        if (mode === 'cnt100') {
          const k = rng.int(2, 9);
          return {
            fp: 'u22_1_h2t_c_' + k,
            lessonId: (ctx && ctx.lessonId) || '2-2-u1-l2',
            sourceTag: '익힘 핵심유형 · 100 묶음 환산',
            prompt: '<b>' + (k * 1000) + '</b>은 <b>100이 모두 몇 개</b>인 수인가요?',
            visual: { type: 'formula-card', html: '<b>' + (k * 1000) + ' = 100이</b> <span class="inline-blank sm"></span><b>개</b>' },
            inputType: 'keypad',
            answerUnit: '개',
            answer: String(k * 10),
            answerDisplay: (k * 10) + '개',
            hints: ['1000은 100이 10개예요.', '1000이 ' + k + '개이면 100은 ' + (k * 10) + '개예요.'],
            explanation: '1000은 100이 10개이므로 ' + (k * 1000) + '은 100이 ' + (k * 10) + '개인 수입니다.',
            parentTip: '100 모형 10개 = 1000 모형 1개 관계를 몇천까지 확장해 보세요.'
          };
        }
        if (mode === 'combine') {
          const th = rng.int(2, 7);
          const extra = rng.pick([1, 2]);
          const ans = (th + extra) * 1000;
          return {
            fp: 'u22_1_h2t_m_' + th + '_' + extra,
            lessonId: (ctx && ctx.lessonId) || '2-2-u1-l2',
            sourceTag: '익힘 원형 · 모형 합치기',
            prompt: '1000 모형이 <b>' + th + '개</b>, 100 모형이 <b>' + (extra * 10) + '개</b> 있습니다. 모두 얼마를 나타낼까요?',
            visual: { type: 'info-table', headers: ['1000 모형', '100 모형', '나타내는 수'], rows: [[th + '개', (extra * 10) + '개', '?']] },
            inputType: 'keypad',
            answer: String(ans),
            answerDisplay: String(ans),
            hints: ['100 모형 ' + (extra * 10) + '개는 1000 모형 ' + extra + '개와 같아요.', '1000 모형이 모두 ' + (th + extra) + '개이므로 ' + ans + '이에요.'],
            explanation: '100 모형 ' + (extra * 10) + '개 = ' + (extra * 1000) + '이므로 ' + (th * 1000) + '과 합하면 ' + ans + '입니다.',
            parentTip: '익힘 8쪽 2번 원형입니다.'
          };
        }
        const totalK = rng.int(3, 9);
        const partK = rng.int(1, totalK - 1);
        const ans = (totalK - partK) * 10;
        return {
          fp: 'u22_1_h2t_s_' + totalK + '_' + partK,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l2',
          sourceTag: '교과서 원형 · 몇천 가르기',
          prompt: '<b>' + (totalK * 1000) + '</b>을 1000 모형 <b>' + partK + '개</b>와 100 모형 <b>□개</b>로 나타내려 합니다. □ 안에 알맞은 수는?',
          visual: { type: 'formula-card', html: '<b>' + (totalK * 1000) + ' = 1000이 ' + partK + '개 + 100이</b> <span class="inline-blank sm"></span><b>개</b>' },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: ['남은 ' + ((totalK - partK) * 1000) + '을 100 모형으로 바꾸어 보세요.', '100 모형이 ' + ans + '개 필요해요.'],
          explanation: (totalK * 1000) + '에서 ' + (partK * 1000) + '을 제외한 ' + ((totalK - partK) * 1000) + '은 100이 ' + ans + '개입니다.',
          parentTip: '교과서 19쪽 2번처럼 몇천을 1000과 100 모형으로 유연하게 바꾸어 보세요.'
        };
      }
    },
    {
      id: 'u22_1_lv2_gift_budget_5000',
      lessonIds: ['2-2-u1-l2'],
      level: 2,
      family: 'f_budget_th',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { target: 5000, ans: '공책 + 색연필', items: [{ name: '공책', icon: 'book', price: '2000원' }, { name: '색연필', icon: 'crayon', price: '3000원' }, { name: '필통', icon: 'pencil', price: '4000원' }, { name: '지우개', icon: 'eraser', price: '1000원' }], wrongs: ['필통 + 색연필', '색연필 + 지우개', '공책 + 필통'], sumTxt: '2000 + 3000 = 5000' },
          { target: 7000, ans: '가방 + 필통', items: [{ name: '가방', icon: 'book', price: '5000원' }, { name: '필통', icon: 'pencil', price: '2000원' }, { name: '색연필', icon: 'crayon', price: '3000원' }, { name: '지우개', icon: 'eraser', price: '1000원' }], wrongs: ['가방 + 색연필', '필통 + 색연필', '가방 + 지우개'], sumTxt: '5000 + 2000 = 7000' },
          { target: 9000, ans: '축구공 + 책', items: [{ name: '축구공', icon: 'ball', price: '6000원' }, { name: '책', icon: 'book', price: '3000원' }, { name: '색연필', icon: 'crayon', price: '2000원' }, { name: '필통', icon: 'pencil', price: '4000원' }], wrongs: ['축구공 + 색연필', '책 + 필통', '축구공 + 필통'], sumTxt: '6000 + 3000 = 9000' }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u22_1_gb_' + sc.target,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l2',
          sourceTag: '익힘 원형 · 몇천 원 예산',
          prompt: '<b>' + sc.target + '원</b>으로 서로 다른 학용품 2개를 <b>남김없이 딱 맞게</b> 살 수 있는 짝을 고르세요.',
          visual: { type: 'shop-menu', title: '학용품 가격표', items: sc.items },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans + ' (' + sc.target + '원)',
          hints: ['두 물건의 값을 더해 ' + sc.target + '원이 되는 짝을 찾아요.', sc.sumTxt + '원이에요.'],
          explanation: sc.ans + '의 값이 ' + sc.sumTxt + '원으로 딱 맞습니다.',
          parentTip: '익힘 9쪽 3번 원형입니다. 몇천 원 단위 금액을 천 단위로 더해 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_1_lv2_near_thousand_bar',
      lessonIds: ['2-2-u1-l2'],
      level: 2,
      family: 'f_near_thousand',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { target: 2800, a: 2000, b: 3000, ans: '3000' },
          { target: 3200, a: 3000, b: 4000, ans: '3000' },
          { target: 4800, a: 4000, b: 5000, ans: '5000' },
          { target: 6200, a: 6000, b: 7000, ans: '6000' },
          { target: 7750, a: 7000, b: 8000, ans: '8000' }
        ];
        const sc = rng.pick(cases);
        const wrongOther = sc.ans === String(sc.a) ? String(sc.b) : String(sc.a);
        return {
          fp: 'u22_1_ntb_' + sc.target,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l2',
          sourceTag: '교과서 원리 · 가까운 몇천',
          prompt: '수직선에서 색칠한 막대가 나타내는 수(<b>▼</b>)와 <b>더 가까운 몇천</b>을 고르세요.',
          visual: {
            type: 'near-hundred-bar',
            minVal: 0, maxVal: 9000, step: 1000,
            targetVal: sc.target,
            pinLabel: '▼',
            labels: [0, sc.a, sc.b, 9000],
            caption: ko.w(sc.a, '과/와') + ' ' + sc.b + ' 중 어디에 더 가까울까요?'
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, [wrongOther, String(Math.max(1000, sc.a - 1000)), String(Math.min(9000, sc.b + 1000))]),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['빨간 점이 ' + ko.w(sc.a, '과/와') + ' ' + sc.b + '의 가운데 눈금보다 어느 쪽에 있는지 살펴보세요.', sc.ans + ' 눈금에 더 가까워요.'],
          explanation: '색칠한 막대의 끝이 ' + ko.w(sc.a, '과/와') + ' ' + sc.b + ' 중 ' + sc.ans + '에 더 가까우므로 정답은 ' + sc.ans + '입니다.',
          parentTip: '수직선 위 위치로 몇천의 크기 양감을 기르는 원리 문항입니다.'
        };
      }
    },
    {
      id: 'u22_1_lv2_word_num_zero_4d',
      lessonIds: ['2-2-u1-l3'],
      level: 2,
      family: 'f_read_write_4d',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const pattern = rng.pick(['full', 'h0', 't0', 'ht0', 'o0']);
        const th = rng.int(1, 9);
        const h = (pattern === 'h0' || pattern === 'ht0') ? 0 : rng.int(1, 9);
        const t = (pattern === 't0' || pattern === 'ht0') ? 0 : rng.int(1, 9);
        const o = pattern === 'o0' ? 0 : rng.int(1, 9);
        const num = makeNum(th, h, t, o);
        const word = read4D(num);
        const askWrite = rng.bool();
        if (askWrite) {
          return {
            fp: 'u22_1_rw4_w_' + num,
            lessonId: (ctx && ctx.lessonId) || '2-2-u1-l3',
            sourceTag: '익힘 핵심유형 · 0 포함 쓰기',
            prompt: '빈자리에 0을 빠뜨리지 않고 숫자로 써 보세요.<br/><span class="prompt-hi">‘' + word + '’</span>',
            visual: { type: 'place-table', rows: [{ digits: ['?', '?', '?', '?'] }] },
            inputType: 'keypad',
            answer: String(num),
            answerDisplay: String(num),
            hints: ['천의 자리 ' + th + ', 백의 자리 ' + h + ', 십의 자리 ' + t + ', 일의 자리 ' + o + '예요.', '없는 자리에 0을 꼭 써서 ' + num + '이에요.'],
            explanation: '‘' + word + '’' + ko.j(word, '은/는') + ' 천=' + th + ', 백=' + h + ', 십=' + t + ', 일=' + o + '이므로 ' + num + '입니다.',
            parentTip: '‘칠천육 → 7006’처럼 빈 자리가 2개일 때도 0을 두 번 써야 네 자리 수가 됩니다.'
          };
        }
        const wrong1 = read4D(makeNum(th, t, h, o));
        const wrong2 = read4D(makeNum(th === 9 ? 8 : th + 1, h, t, o));
        const wrong3 = read4D(makeNum(th, h, o, t));
        return {
          fp: 'u22_1_rw4_r_' + num,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l3',
          sourceTag: '익힘 핵심유형 · 네 자리 읽기',
          prompt: '네 자리 수 <b>' + num + '</b>' + ko.j(num, '을/를') + ' 바르게 읽은 것을 고르세요.',
          visual: { type: 'formula-card', html: '<span style="font-size:20px;font-weight:900;">' + num + '</span>' },
          inputType: 'choice',
          choices: uniqueChoices(rng, word, [wrong1, wrong2, wrong3, read4D(makeNum(th, h, t, o === 9 ? 8 : o + 1))]),
          answer: word,
          answerDisplay: word,
          hints: ['천의 자리부터 읽고, 0이 있는 자리는 읽지 않아요.', ko.w(num, '은/는') + ' ‘' + word + '’이라고 읽어요.'],
          explanation: num + ko.j(num, '은/는') + ' ‘' + word + '’이라고 읽습니다.',
          parentTip: '0이 있는 자리는 소리 내어 읽지 않는 규칙을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_1_lv2_read_start_end',
      lessonIds: ['2-2-u1-l3'],
      level: 2,
      family: 'f_read_clue_4d',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const th = rng.int(2, 8);
        const h = rng.pick([0, 1, 2, 4, 6]);
        const t = rng.int(1, 9);
        const o = rng.int(1, 9);
        const startWord = DKO[th] + '천';
        const endWord = DKO[o];
        const ans = makeNum(th, h, t, o);
        const otherTh = th < 8 ? th + 1 : th - 1;
        const otherO = o < 9 ? o + 1 : o - 1;
        return {
          fp: 'u22_1_rse_' + ans,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l3',
          sourceTag: '익힘 원형 · 읽기 단서 찾기',
          prompt: '다음 단서를 모두 만족하는 네 자리 수 카드를 고르세요.',
          visual: {
            type: 'clue-box',
            title: '읽기 단서',
            clues: [
              '읽으면 <b>‘' + startWord + '’</b>으로 시작합니다.',
              '읽으면 <b>‘' + endWord + '’</b>' + ko.j(endWord, '으로/로') + ' 끝납니다.'
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, String(ans), [
            String(makeNum(otherTh, h, t, o)),
            String(makeNum(th, h, t, otherO)),
            String(makeNum(otherTh, h, t, otherO))
          ]),
          answer: String(ans),
          answerDisplay: ans + ' (' + read4D(ans) + ')',
          hints: ['‘' + startWord + '’으로 시작하려면 천의 자리가 ' + th + ', ‘' + endWord + '’로 끝나려면 일의 자리가 ' + o + '예요.', '정답은 ' + ans + '이에요.'],
          explanation: ko.w(read4D(ans), '은/는') + ' ‘' + startWord + '’으로 시작하고 ‘' + endWord + '’' + ko.j(endWord, '으로/로') + ' 끝나는 ' + ans + '입니다.',
          parentTip: '익힘 11쪽 3번 원형입니다. 소리로 읽은 앞말·끝말을 천의 자리·일의 자리와 연결해 보세요.'
        };
      }
    },
    {
      id: 'u22_1_lv2_place_value_4d',
      lessonIds: ['2-2-u1-l4', '2-2-u1-l7'],
      level: 2,
      family: 'f_digit_value_4d',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const ds = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
        const num = makeNum(ds[0], ds[1], ds[2], ds[3]);
        const pIdx = rng.int(0, 2);
        const mult = [1000, 100, 10, 1][pIdx];
        const target = ds[pIdx];
        const val = target * mult;
        const places = ['천의 자리', '백의 자리', '십의 자리', '일의 자리'];
        const highlighted = String(num).split('').map(function (ch, idx) {
          return idx === pIdx ? ('<u class="u-hl">' + ch + '</u>') : ch;
        }).join('');
        return {
          fp: 'u22_1_pval_' + num + '_' + pIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l4',
          sourceTag: '익힘 핵심유형 · 자릿값',
          prompt: '밑줄 친 숫자 <b>' + target + '</b>' + ko.j(target, '이/가') + ' 실제로 나타내는 값은 얼마인가요?',
          visual: { type: 'formula-card', html: '<span class="prompt-big-num">' + highlighted + '</span>' },
          inputType: 'keypad',
          answer: String(val),
          answerDisplay: String(val),
          hints: [ko.w(target, '은/는') + ' ' + places[pIdx] + ' 숫자예요.', places[pIdx] + '의 ' + ko.w(target, '은/는') + ' ' + ko.w(val, '을/를') + ' 나타내요.'],
          explanation: num + '에서 ' + target + ko.j(target, '은/는') + ' ' + places[pIdx] + ' 숫자이므로 ' + val + ko.j(val, '을/를') + ' 나타냅니다.',
          parentTip: '‘자리의 숫자’와 ‘실제로 나타내는 값’의 차이를 확실히 익혀 주세요.'
        };
      }
    },
    {
      id: 'u22_1_lv2_expand_3slots_4d',
      lessonIds: ['2-2-u1-l4', '2-2-u1-l7'],
      level: 2,
      family: 'f_place_expand_4d',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const th = rng.int(2, 9);
        const zeroAt = rng.pick(['h', 't', 'o', 'none']);
        const h = zeroAt === 'h' ? 0 : rng.int(1, 9);
        const t = zeroAt === 't' ? 0 : rng.int(1, 9);
        const o = zeroAt === 'o' ? 0 : rng.int(1, 9);
        const num = makeNum(th, h, t, o);
        return {
          fp: 'u22_1_exp3_' + num,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l4',
          sourceTag: '익힘 원형 · 자릿값 전개',
          prompt: '<b>' + num + '</b>을 각 자리 값의 합으로 나타낼 때, 빈칸 3곳에 알맞은 수를 써넣으세요.',
          visual: { type: 'formula-card', html: '<b>' + num + ' = ' + (th * 1000) + ' +</b> <span class="inline-blank sm"></span> <b>+</b> <span class="inline-blank sm"></span> <b>+</b> <span class="inline-blank sm"></span>' },
          inputType: 'multi-slot',
          slots: [
            { id: 'h', label: '백의 자리', maxLen: 3 },
            { id: 't', label: '십의 자리', maxLen: 2 },
            { id: 'o', label: '일의 자리', maxLen: 1 }
          ],
          answer: [String(h * 100), String(t * 10), String(o)],
          answerDisplay: (h * 100) + ', ' + (t * 10) + ', ' + o,
          hints: ['0이 있는 자리는 나타내는 값도 0이에요.', '백=' + (h * 100) + ', 십=' + (t * 10) + ', 일=' + ko.w(o, '을/를') + ' 차례로 적어 보세요.'],
          explanation: num + ' = ' + (th * 1000) + ' + ' + (h * 100) + ' + ' + (t * 10) + ' + ' + o + '입니다.',
          parentTip: '익힘 13쪽 4번 원형입니다. 0이 들어 있는 자리 값도 0으로 정확히 적게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_1_lv2_repdigit_2222',
      lessonIds: ['2-2-u1-l4'],
      level: 2,
      family: 'f_same_digit_4d',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const d = rng.int(2, 9);
        const num = d * 1111;
        return {
          fp: 'u22_1_repd_' + d,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l4',
          sourceTag: '익힘 원리 · 같은 숫자 네 자리',
          prompt: '네 자리 수 <b>' + num + '</b>에서 각 자리의 숫자 <b>' + d + '</b>' + ko.j(d, '이/가') + ' 나타내는 값을 차례대로 써넣으세요.',
          visual: { type: 'place-table', rows: [{ digits: [String(d), String(d), String(d), String(d)] }] },
          inputType: 'multi-slot',
          slots: [
            { id: 'th', label: '천의 자리', maxLen: 4 },
            { id: 'h', label: '백의 자리', maxLen: 3 },
            { id: 't', label: '십의 자리', maxLen: 2 },
            { id: 'o', label: '일의 자리', maxLen: 1 }
          ],
          answer: [String(d * 1000), String(d * 100), String(d * 10), String(d)],
          answerDisplay: (d * 1000) + ', ' + (d * 100) + ', ' + (d * 10) + ', ' + d,
          hints: ['같은 숫자 ' + d + '라도 놓인 자리에 따라 나타내는 크기가 10배씩 달라져요.', (d * 1000) + ', ' + (d * 100) + ', ' + (d * 10) + ', ' + d + '예요.'],
          explanation: num + '에서 숫자 ' + ko.w(d, '은/는') + ' 자리별로 각각 ' + (d * 1000) + ', ' + (d * 100) + ', ' + (d * 10) + ', ' + ko.w(d, '을/를') + ' 나타냅니다.',
          parentTip: '익힘 12쪽 2번(2222) 원리입니다. 자리가 왼쪽으로 한 칸 갈수록 0이 하나씩 붙어 10배 커짐을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_1_lv2_zero_place_all_chip',
      lessonIds: ['2-2-u1-l4', '2-2-u1-l7'],
      level: 2,
      family: 'f_zero_place_4d',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const labels = ['가', '나', '다', '라'];
        const askTenZero = rng.bool();
        const placeName = askTenZero ? '십의 자리' : '백의 자리';
        const ok1 = askTenZero ? makeNum(rng.int(2, 5), rng.int(1, 9), 0, rng.int(1, 9)) : makeNum(rng.int(2, 5), 0, rng.int(2, 8), rng.int(1, 9));
        const ok2 = askTenZero ? makeNum(rng.int(6, 9), rng.int(1, 9), 0, rng.int(1, 9)) : makeNum(rng.int(6, 9), 0, rng.int(2, 8), rng.int(1, 9));
        const no1 = askTenZero ? makeNum(rng.int(2, 5), rng.int(1, 9), rng.int(2, 8), 0) : makeNum(rng.int(2, 5), rng.int(1, 9), 0, rng.int(1, 9));
        const no2 = askTenZero ? makeNum(rng.int(6, 9), 0, rng.int(2, 8), rng.int(1, 9)) : makeNum(rng.int(6, 9), rng.int(1, 9), rng.int(2, 8), 0);
        const items = rng.shuffle([
          { val: ok1, text: String(ok1), ok: true },
          { val: ok2, text: read4D(ok2), ok: true },
          { val: no1, text: String(no1), ok: false },
          { val: no2, text: read4D(no2), ok: false }
        ]);
        const hits = [];
        const clues = items.map(function (it, i) {
          if (it.ok) hits.push(labels[i]);
          return '<b>' + labels[i] + '</b>: ' + it.text;
        });
        return {
          fp: 'u22_1_zpchip_' + (askTenZero ? 't_' : 'h_') + items.map(function (x) { return x.val; }).join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l4',
          sourceTag: '익힘 원형 · 0인 자리 모두 찾기',
          prompt: '네 수 중에서 <b>' + placeName + ' 숫자가 0인 수</b>의 기호를 <b>모두</b> 써 보세요.',
          visual: { type: 'clue-box', title: '네 가지 수', clues: clues },
          inputType: 'chip-pad',
          chips: labels.slice(),
          chipSeparator: ' ',
          answer: hits.join(' '),
          acceptAnswers: makePermAccepts(hits, ' '),
          answerDisplay: hits.join(', '),
          hints: ['한글로 쓰인 수를 먼저 네 자리 숫자로 바꾸어 적어 보세요.', ko.w(placeName, '이/가') + ' 0인 수는 ' + hits.join(', ') + ' 두 개예요.'],
          explanation: items.map(function (it, i) { return labels[i] + '(' + it.val + ')'; }).join(', ') + ' 중 ' + ko.w(placeName, '이/가') + ' 0인 수는 ' + hits.join(', ') + '입니다.',
          parentTip: '익힘 13쪽 3번 원형입니다. 한글 읽기를 숫자로 바꾼 뒤 0의 위치를 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_1_lv2_skip_2blanks_4d',
      lessonIds: ['2-2-u1-l5'],
      level: 2,
      family: 'f_skip_boundary_4d',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const backward = rng.bool();
        const step = rng.pick([10, 100]);
        const th = rng.int(3, 8);
        const start = backward
          ? (step === 100 ? th * 1000 + 150 : th * 1000 + 10)
          : (step === 100 ? th * 1000 + 850 : th * 1000 + 980);
        const d = backward ? -step : step;
        const seq = [0, 1, 2, 3, 4].map(function (i) { return start + i * d; });
        const b1 = 2, b2 = 4;
        return {
          fp: 'u22_1_s2b4_' + start + '_' + d,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l5',
          sourceTag: '익힘 원형 · 자리 바뀜 2칸',
          prompt: '<b>' + step + '씩 ' + (backward ? '거꾸로 ' : '') + '</b>뛰어 세었습니다. <b>㉠, ㉡</b>에 알맞은 수를 차례대로 써넣으세요.',
          visual: {
            type: 'skip-train',
            items: seq.map(function (v, i) {
              if (i === b1) return { blank: true, mark: '㉠' };
              if (i === b2) return { blank: true, mark: '㉡' };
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
          hints: [step + '씩 ' + (backward ? '작아지며 천의 자리가 내려가는' : '커지며 천의 자리가 올라가는') + ' 곳을 주의하세요.', '㉠ = ' + seq[b1] + ', ㉡ = ' + seq[b2] + '이에요.'],
          explanation: step + '씩 ' + (backward ? '거꾸로 ' : '') + '뛰어 세면 ' + seq.join(' → ') + '이므로 ㉠ = ' + seq[b1] + ', ㉡ = ' + seq[b2] + '입니다.',
          parentTip: '익힘 15쪽 3번처럼 천의 자리가 바뀌는 경계에서 2칸을 연속해 채워 보세요.'
        };
      }
    },
    {
      id: 'u22_1_lv2_saving_3months',
      lessonIds: ['2-2-u1-l5', '2-2-u1-l7'],
      level: 2,
      family: 'f_saving_1000',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const start = rng.pick([1500, 2360, 2800, 3450, 4200]);
        const m10 = start + 1000, m11 = start + 2000, m12 = start + 3000;
        return {
          fp: 'u22_1_sav3_' + start,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l5',
          sourceTag: '교과서 원형 · 독도 기부 통장',
          prompt: ko.w(name, '이/가') + ' 매달 <b>1000원씩</b> 저금했습니다. 10월, 11월, 12월에 모은 돈을 차례대로 써넣으세요.',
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
          hints: ['매달 1000원씩 늘어나므로 천의 자리 숫자만 1씩 커져요.', start + ' → ' + m10 + ' → ' + m11 + ' → ' + m12],
          explanation: '매달 1000원씩 늘어나므로 10월 ' + m10 + '원, 11월 ' + m11 + '원, 12월 ' + m12 + '원입니다.',
          parentTip: '교과서 29쪽 5번 원형입니다.'
        };
      }
    },
    {
      id: 'u22_1_lv2_grid_9901_fill',
      lessonIds: ['2-2-u1-l5'],
      level: 2,
      family: 'f_grid_9900',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const start = rng.pick([9971, 8971, 7971]);
        const rows = [];
        const b1Val = start + 9;
        const b2Val = start + 28;
        for (let r = 0; r < 3; r++) {
          const row = [];
          for (let c = 0; c < 10; c++) {
            const val = start + r * 10 + c;
            if (val > 9999) row.push('·');
            else if (val === b1Val) row.push({ blank: true, mark: '㉠' });
            else if (val === b2Val) row.push({ blank: true, mark: '㉡' });
            else row.push(val);
          }
          rows.push(row);
        }
        return {
          fp: 'u22_1_g99_' + start,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l5',
          sourceTag: '교과서 원형 · 9900대 수 배열표',
          prompt: '1씩 차례대로 커지는 수 배열표입니다. <b>㉠, ㉡</b>에 알맞은 수를 써넣으세요.',
          visual: {
            type: 'number-grid-chart',
            title: start + ' ~ ' + Math.min(9999, start + 29) + ' 수 배열표',
            cols: 10,
            rows: rows
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 4 },
            { id: 'b', label: '㉡', maxLen: 4 }
          ],
          answer: [String(b1Val), String(b2Val)],
          answerDisplay: '㉠ ' + b1Val + ', ㉡ ' + b2Val,
          hints: ['오른쪽으로 1씩, 아래로 10씩 커지는 수 배열표예요.', '㉠ = ' + b1Val + ', ㉡ = ' + b2Val + '이에요.'],
          explanation: '1씩 커지는 규칙에 따라 ㉠ = ' + b1Val + ', ㉡ = ' + b2Val + '입니다.',
          parentTip: '교과서 24쪽 1번(9901~9999 수 배열표) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_1_lv2_order_three_4d',
      lessonIds: ['2-2-u1-l6', '2-2-u1-l7'],
      level: 2,
      family: 'f_order_4d',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const useDokdo = rng.bool();
        if (useDokdo) {
          const years = rng.shuffle(['1904', '1976', '1996', '2020']);
          const sorted = ['1904', '1976', '1996', '2020'];
          return {
            fp: 'u22_1_ord_dokdo',
            lessonId: (ctx && ctx.lessonId) || '2-2-u1-l7',
            sourceTag: '교과서 원형 · 독도 강치 연도 순',
            prompt: '독도 강치 이야기 속 네 연도를 <b>오래된 연도(작은 수)부터</b> 차례대로 써 보세요.',
            visual: { type: 'digit-cards', cards: years },
            inputType: 'chip-pad',
            chips: years.slice(),
            chipSeparator: ' ',
            answer: sorted.join(' '),
            answerDisplay: sorted.join(' → '),
            hints: ['천의 자리 1과 2를 먼저 비교하고, 1900년대 세 수는 십의 자리(0, 7, 9)를 비교해요.', '1904 → 1976 → 1996 → 2020 순서예요.'],
            explanation: '작은 수부터 차례대로 나열하면 1904 → 1976 → 1996 → 2020입니다.',
            parentTip: '교과서 30~31쪽 독도 강치 이야기책 연도 정렬 원형입니다.'
          };
        }
        const th = rng.int(3, 8);
        const n1 = (th - 1) * 1000 + 990 + rng.int(1, 9);
        const n2 = th * 1000 + 100 + rng.int(0, 3);
        const n3 = th * 1000 + 100 + rng.int(6, 9);
        const shown = rng.shuffle([String(n1), String(n2), String(n3)]);
        const askDesc = rng.bool();
        const sorted = shown.slice().sort(function (a, b) { return askDesc ? (Number(b) - Number(a)) : (Number(a) - Number(b)); });
        return {
          fp: 'u22_1_ord3_' + shown.join('_') + '_' + (askDesc ? 'd' : 'a'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
          sourceTag: '익힘 원형 · 세 수 순서 배열',
          prompt: '세 네 자리 수 카드를 <b>' + (askDesc ? '큰 수부터' : '작은 수부터') + '</b> 차례대로 써 보세요.',
          visual: { type: 'digit-cards', cards: shown },
          inputType: 'chip-pad',
          chips: shown.slice(),
          chipSeparator: ' ',
          answer: sorted.join(' '),
          answerDisplay: sorted.join(' → '),
          hints: ['천의 자리 → 백의 자리 → 십의 자리 → 일의 자리 순서로 비교해요.', sorted.join(' → ') + ' 순서예요.'],
          explanation: (askDesc ? '큰 수부터' : '작은 수부터') + ' 나열하면 ' + sorted.join(' → ') + '입니다.',
          parentTip: '익힘 16쪽 2번(6999, 7100, 7108) 원형입니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-2-u1', templates);
})(window);
