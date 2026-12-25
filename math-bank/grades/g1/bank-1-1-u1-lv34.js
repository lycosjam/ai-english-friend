/* =========================================================
   grades/g1/bank-1-1-u1-lv34.js · 1학년 1학기 1단원 [9까지의 수] 정석 Lv.3~4 (17종)
   - 구조화 분리 모듈: Lv.3 응용 8종 + Lv.4 ★심화 9종 (전 8차시 균형 · 선행 침범 0%)
   - 선행 금지: 10 이상의 수, 덧셈·뺄셈·등호(+, −, =), 부등호(>, <), 수직선 용어 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린', '시율'];

  const ITEMS = [
    { kind: 'apple', name: '사과', unit: '개', color: '#F87171' },
    { kind: 'strawberry', name: '딸기', unit: '개', color: '#EF4444' },
    { kind: 'carrot', name: '당근', unit: '개', color: '#FB923C' },
    { kind: 'cookie', name: '쿠키', unit: '개', color: '#FCD34D' },
    { kind: 'candy', name: '사탕', unit: '개', color: '#F472B6' },
    { kind: 'star', name: '별', unit: '개', color: '#FACC15' },
    { kind: 'heart', name: '하트', unit: '개', color: '#F43F5E' },
    { kind: 'ball', name: '공', unit: '개', color: '#60A5FA' },
    { kind: 'block', name: '블록', unit: '개', color: '#A78BFA' },
    { kind: 'balloon', name: '풍선', unit: '개', color: '#EF4444' },
    { kind: 'crayon', name: '크레파스', unit: '자루', color: '#3B82F6' },
    { kind: 'pencil', name: '연필', unit: '자루', color: '#FACC15' },
    { kind: 'cup', name: '컵', unit: '개', color: '#38BDF8' },
    { kind: 'duck', name: '오리', unit: '마리', color: '#FDE047' },
    { kind: 'bird', name: '새', unit: '마리', color: '#60A5FA' },
    { kind: 'fish', name: '물고기', unit: '마리', color: '#FB923C' },
    { kind: 'bear', name: '곰', unit: '마리', color: '#D97706' },
    { kind: 'cat', name: '고양이', unit: '마리', color: '#FBBF24' },
    { kind: 'dog', name: '강아지', unit: '마리', color: '#F59E0B' },
    { kind: 'rabbit', name: '토끼', unit: '마리', color: '#9CA3AF' },
    { kind: 'butterfly', name: '나비', unit: '마리', color: '#A78BFA' },
    { kind: 'flower', name: '꽃', unit: '송이', color: '#F472B6' },
    { kind: 'car', name: '자동차', unit: '대', color: '#3B82F6' }
  ];

  const ANIMALS = ITEMS.filter(function (it) { return it.unit === '마리'; });
  const THINGS = ITEMS.filter(function (it) { return it.unit === '개'; });

  const READ_NATIVE = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'];
  const READ_SINO = ['영', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
  const ORDINALS = ['', '첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째', '아홉째'];

  function uniqueChoices(rng, correct, candidates) {
    const set = [String(correct)];
    (candidates || []).forEach(function (c) {
      const s = String(c == null ? '' : c).trim();
      if (s && set.indexOf(s) === -1 && set.length < 4) set.push(s);
    });
    return rng.shuffle(set);
  }

  const templates = [
    /* ======================== LV.3 응용문제 (8종) ======================== */
    {
      id: 'u11_1_lv3_more_needed_1to5',
      lessonIds: ['1-1-u1-l1'],
      level: 3,
      family: 'f_need_15',
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const item = rng.pick(ITEMS);
        const have = rng.int(1, 4);
        const target = rng.int(have + 1, 5);
        const need = target - have;
        return {
          fp: 'u11_1_mn15_' + item.kind + '_' + have + '_' + target,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l1',
          sourceTag: '응용 · 1~5 이어 세기',
          prompt: ko.w(item.name, '이/가') + ' 그림만큼 있습니다. <b>' + target + item.unit + '</b>' + ko.j(item.unit, '이/가') + ' 되려면 몇 ' + item.unit + ' 더 있어야 할까요?',
          visual: { type: 'count-objects', kind: item.kind, count: have, perRow: 5, size: 'md' },
          inputType: 'keypad',
          answer: String(need),
          answerDisplay: need + item.unit,
          answerUnit: item.unit,
          hints: [
            '지금 있는 ' + ko.w(item.name, '은/는') + ' ' + have + item.unit + '입니다.',
            have + '부터 ' + target + '까지 손가락을 펴며 이어 세어 보세요.'
          ],
          explanation: have + '에서 ' + target + '까지 이어 세면 ' + need + '번 더 세므로 ' + need + item.unit + ' 더 있어야 합니다.',
          parentTip: '덧셈 기호 없이도 ‘이어 세기’로 부족한 개수를 자연스럽게 찾을 수 있어요.'
        };
      }
    },
    {
      id: 'u11_1_lv3_tenframe_empty_6to9',
      lessonIds: ['1-1-u1-l2'],
      level: 3,
      family: 'f_need_69',
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const item = rng.pick(ITEMS);
        const have = rng.int(5, 8);
        const goal = rng.int(have + 1, 9);
        const diff = goal - have;
        return {
          fp: 'u11_1_te69_' + item.kind + '_' + have + '_' + goal,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l2',
          sourceTag: '응용 · 6~9 칸 채우기',
          prompt: '10칸 틀에 ' + ko.w(item.name, '이/가') + ' 놓여 있습니다. 모두 <b>' + goal + item.unit + '</b>' + ko.j(item.unit, '이/가') + ' 되려면 몇 ' + item.unit + ' 더 놓아야 할까요?',
          visual: { type: 'ten-frame', filled: have, total: 10, kind: item.kind, color: item.color },
          inputType: 'keypad',
          answer: String(diff),
          answerDisplay: diff + item.unit,
          answerUnit: item.unit,
          hints: [
            '지금 10칸 틀에 ' + ko.w(item.name, '이/가') + ' ' + have + item.unit + ' 있어요.',
            have + ' 다음 수부터 ' + goal + '까지 빈칸을 손가락으로 세어 보세요.'
          ],
          explanation: have + item.unit + '에서 ' + goal + item.unit + ko.j(item.unit, '이/가') + ' 되려면 ' + diff + '칸을 더 채워야 합니다.',
          parentTip: '10칸 틀의 빈칸을 짚어 보며 목표 수까지 몇 칸이 더 필요한지 세어 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_1_lv3_ordinal_both_ways',
      lessonIds: ['1-1-u1-l3'],
      level: 3,
      family: 'f_ord_both',
      layoutWidth: 'full',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const total = rng.int(6, ANIMALS.length);
        const pool = rng.sample(ANIMALS, total);
        const frontOrd = rng.int(2, total - 1);
        const target = pool[frontOrd - 1];
        const backOrd = total - frontOrd + 1;
        const ans = ORDINALS[backOrd];
        const distractors = ORDINALS.slice(1, total + 1).filter(function (w) { return w !== ans; });
        const choices = uniqueChoices(rng, ans, rng.shuffle(distractors));
        return {
          fp: 'u11_1_obw_' + total + '_' + frontOrd + '_' + target.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l3',
          sourceTag: '응용 · 앞과 뒤 순서 바꾸기',
          prompt: '<b>' + target.name + '</b>' + ko.j(target.name, '은/는') + ' 앞에서 <b>' + ORDINALS[frontOrd] + '</b>에 있습니다. <b>뒤</b>에서 세면 몇째인가요?',
          visual: {
            type: 'ordinal-line',
            items: pool.map(function (it) { return it.kind; }),
            dir: 'left',
            endLabels: ['앞', '뒤']
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '먼저 그림에서 ' + ko.w(target.name, '이/가') + ' 어디에 있는지 찾아요.',
            '이제 ‘뒤’ 글자가 있는 오른쪽 끝에서부터 첫째, 둘째… 세어 보세요.'
          ],
          explanation: '모두 ' + total + '마리 중에서 앞에서 ' + ORDINALS[frontOrd] + '인 ' + ko.w(target.name, '은/는') + ' 뒤에서 세면 ' + ans + '입니다.',
          parentTip: '같은 위치라도 앞에서 셀 때와 뒤에서 셀 때 순서 말이 달라짐을 그림으로 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_1_lv3_between_count',
      lessonIds: ['1-1-u1-l4'],
      level: 3,
      family: 'f_seq_between',
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const a = rng.int(1, 5);
        const gap = rng.int(2, Math.min(4, 9 - a));
        const b = a + gap;
        const betweenCnt = gap - 1;
        const betweenList = [];
        for (let x = a + 1; x < b; x++) betweenList.push(x);
        return {
          fp: 'u11_1_bc_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l4',
          sourceTag: '응용 · 사이의 수 개수',
          prompt: '<b>' + a + '</b>부터 순서대로 세어 <b>' + b + '</b>까지 가려고 합니다. ' + ko.w(a, '과/와') + ' ' + b + ' <b>사이</b>에 있는 수는 모두 몇 개인가요?',
          visual: { type: 'number-strip', cells: [a, null, b], shape: 'box' },
          inputType: 'keypad',
          answer: String(betweenCnt),
          answerDisplay: betweenCnt + '개',
          answerUnit: '개',
          hints: [
            ko.w(a, '과/와') + ' ' + ko.w(b, '은/는') + ' 빼고, 그 사이에 들어가는 수만 세어요.',
            '사이에 있는 수는 ' + betweenList.join(', ') + '이므로 모두 ' + betweenCnt + '개예요.'
          ],
          explanation: ko.w(a, '과/와') + ' ' + b + ' 사이에 있는 수는 ' + betweenList.join(', ') + '이므로 모두 ' + betweenCnt + '개입니다.',
          parentTip: '‘~와 ~ 사이’에는 양 끝의 두 수를 포함하지 않는다는 점을 꼭 짚어 주세요.'
        };
      }
    },
    {
      id: 'u11_1_lv3_two_step_one_more',
      lessonIds: ['1-1-u1-l5'],
      level: 3,
      family: 'f_1ml_2step',
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const secret = rng.int(2, 8);
        const askBiggerFirst = rng.bool();
        const given = askBiggerFirst ? (secret - 1) : (secret + 1);
        const ans = askBiggerFirst ? (secret + 1) : (secret - 1);
        const clueText = askBiggerFirst
          ? ('① 이 수보다 <b>1만큼 더 작은 수</b>는 <b>' + given + '</b>입니다.<br>② 이 수보다 <b>1만큼 더 큰 수</b>는 얼마일까요?')
          : ('① 이 수보다 <b>1만큼 더 큰 수</b>는 <b>' + given + '</b>입니다.<br>② 이 수보다 <b>1만큼 더 작은 수</b>는 얼마일까요?');
        return {
          fp: 'u11_1_tsom_' + name + '_' + secret + '_' + (askBiggerFirst ? 'B' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l5',
          sourceTag: '응용 · 두 단계 수수께끼',
          prompt: ko.w(name, '이/가') + ' 생각한 수에 대한 설명을 읽고 답을 구해 보세요.',
          visual: { type: 'clue-box', title: name + '의 수 수수께끼', html: clueText },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 ①을 보고 ' + ko.w(name, '이/가') + ' 생각한 수(' + secret + ')를 찾아요.',
            secret + '보다 ' + (askBiggerFirst ? '1만큼 더 큰 수' : '1만큼 더 작은 수') + '는 ' + ans + '입니다.'
          ],
          explanation: '①에서 생각한 수는 ' + secret + '이고, ' + secret + '보다 ' + (askBiggerFirst ? '1만큼 더 큰 수' : '1만큼 더 작은 수') + '는 ' + ans + '입니다.',
          parentTip: '두 단계 문제를 풀 때는 첫째 단서로 원래 수를 먼저 찾고, 둘째 질문을 해결하게 하세요.'
        };
      }
    },
    {
      id: 'u11_1_lv3_zero_word',
      lessonIds: ['1-1-u1-l6'],
      level: 3,
      family: 'f_zero_story',
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const item = rng.pick([
          { kind: 'cookie', name: '쿠키', unit: '개' },
          { kind: 'candy', name: '사탕', unit: '개' },
          { kind: 'apple', name: '사과', unit: '개' },
          { kind: 'strawberry', name: '딸기', unit: '개' }
        ]);
        const total = rng.int(3, 8);
        const rem = rng.chance(0.65) ? 0 : rng.int(1, 2);
        const eaten = total - rem;
        return {
          fp: 'u11_1_zw_' + name + '_' + item.kind + '_' + total + '_' + eaten,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l6',
          sourceTag: '응용 · 0이 되는 생활 이야기',
          prompt: '접시에 ' + ko.w(item.name, '이/가') + ' <b>' + total + '개</b> 있었습니다. ' + ko.w(name, '이/가') + ' <b>' + eaten + '개</b>를 먹었다면 남은 ' + ko.w(item.name, '은/는') + ' 몇 개인가요?',
          visual: { type: 'count-objects', kind: item.kind, count: total, crossed: eaten, perRow: 5, size: 'md' },
          inputType: 'keypad',
          answer: String(rem),
          answerDisplay: rem + '개',
          answerUnit: '개',
          hints: [
            '처음 ' + total + '개에서 먹은 ' + eaten + '개만큼 지워 보아요.',
            rem === 0 ? '모두 먹어서 접시가 텅 비었으므로 0개예요!' : ('지우지 않고 남은 ' + ko.w(item.name, '을/를') + ' 세어 보세요.')
          ],
          explanation: rem === 0
            ? (total + '개를 모두 먹어 아무것도 남지 않았으므로 0개입니다.')
            : (total + '개에서 ' + eaten + '개를 먹고 남은 ' + ko.w(item.name, '은/는') + ' ' + rem + '개입니다.'),
          parentTip: '가지고 있던 것을 전부 다 먹거나 쓰면 0개가 된다는 것을 생활 이야기로 익혀 주세요.'
        };
      }
    },
    {
      id: 'u11_1_lv3_compare_condition',
      lessonIds: ['1-1-u1-l7'],
      level: 3,
      family: 'f_cmp_cond',
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const a = rng.int(0, 5);
        const b = rng.int(a + 3, Math.min(9, a + 5));
        const askBig = rng.bool();
        const ans = askBig ? (b - 1) : (a + 1);
        const word = askBig ? '가장 큰 수' : '가장 작은 수';
        const candList = [];
        const ticks = [{ label: String(a), highlight: true }];
        for (let x = a + 1; x < b; x++) {
          candList.push(x);
          ticks.push({ blank: true, placeholder: '?' });
        }
        ticks.push({ label: String(b), highlight: true });
        return {
          fp: 'u11_1_cc_' + a + '_' + b + '_' + (askBig ? 'B' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l7',
          sourceTag: '응용 · 범위 속 최대·최소',
          prompt: '<b>' + a + '</b>보다 크고 <b>' + b + '</b>보다 작은 수 중에서 <b>' + word + '</b>는 얼마인가요?',
          visual: { type: 'number-line', ticks: ticks },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            a + '보다 크고 ' + b + '보다 작은 수는 ' + candList.join(', ') + '이에요.',
            '그중에서 ' + word + '는 ' + ans + '입니다.'
          ],
          explanation: a + '보다 크고 ' + b + '보다 작은 수는 ' + candList.join(', ') + '이고, 이 중 ' + word + '는 ' + ans + '입니다.',
          parentTip: '‘~보다 크고 ~보다 작은 수’를 먼저 모두 적은 뒤 가장 큰 수나 가장 작은 수를 고르게 하세요.'
        };
      }
    },
    {
      id: 'u11_1_lv3_u8_story',
      lessonIds: ['1-1-u1-l8'],
      level: 3,
      family: 'f_u8_story',
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const pair = rng.sample(NAMES, 2);
        const n1 = pair[0], n2 = pair[1];
        const a = rng.int(2, 8);
        const more = rng.bool();
        const ans = more ? (a + 1) : (a - 1);
        const item = rng.pick(THINGS);
        const rel = more ? '1' + item.unit + ' 더 많이' : '1' + item.unit + ' 더 적게';
        return {
          fp: 'u11_1_u8st_' + n1 + '_' + n2 + '_' + a + '_' + (more ? 'M' : 'L') + '_' + item.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l8',
          sourceTag: '응용 · 생활 이야기',
          prompt: ko.w(n1, '은/는') + ' ' + ko.w(item.name, '을/를') + ' <b>' + a + item.unit + '</b> 가지고 있고, ' + ko.w(n2, '은/는') + ' ' + n1 + '보다 <b>' + rel + '</b> 가지고 있습니다. ' + ko.w(n2, '이/가') + ' 가진 ' + ko.w(item.name, '은/는') + ' 몇 ' + item.unit + '인가요?',
          visual: { type: 'count-objects', kind: item.kind, count: a, perRow: 5, size: 'md' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + item.unit,
          answerUnit: item.unit,
          hints: [
            ko.w(n1, '이/가') + ' 가진 ' + item.name + ' 수는 ' + a + item.unit + '입니다.',
            more ? (a + '보다 1만큼 더 큰 수를 찾아요.') : (a + '보다 1만큼 더 작은 수를 찾아요.')
          ],
          explanation: a + '보다 ' + (more ? '1만큼 더 큰 수' : '1만큼 더 작은 수') + '는 ' + ans + '이므로 ' + ans + item.unit + '입니다.',
          parentTip: '‘1개 더 많이’는 1만큼 더 큰 수, ‘1개 더 적게’는 1만큼 더 작은 수와 같은 뜻입니다.'
        };
      }
    },

    /* ======================== LV.4 ★심화문제 (9종 · 차시 내 확장) ======================== */
    {
      id: 'u11_1_lv4_clue_read_1to5',
      lessonIds: ['1-1-u1-l1'],
      level: 4,
      family: 'f_clue_15',
      layoutWidth: 'half',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const cases = [
          { ans: 2, empty: 3, clueRead: '한 글자로 ‘이’라고 읽기도 해요.' },
          { ans: 3, empty: 2, clueRead: '고유어로 ‘셋’이라고 읽어요.' },
          { ans: 4, empty: 1, clueRead: '한 글자로 ‘사’라고 읽기도 해요.' },
          { ans: 5, empty: 0, clueRead: '5칸 상자가 빈칸 없이 가득 찼어요.' },
          { ans: 1, empty: 4, clueRead: '고유어로 ‘하나’라고 읽어요.' }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u11_1_cr15_' + sc.ans,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l1',
          sourceTag: '★심화 · 1~5 조건 역추론',
          prompt: '5칸 상자에 구슬이 들어 있습니다. 두 단서를 모두 만족하는 구슬의 수는 몇 개인가요?',
          visual: {
            type: 'clue-box',
            title: '구슬 수 맞히기 (1~5)',
            clues: [
              '5칸 상자에서 비어 있는 칸은 <b>' + (sc.empty === 0 ? '없고 가득 찼어요' : (sc.empty + '칸이에요')) + '</b>.',
              sc.clueRead
            ]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(sc.ans),
          answerDisplay: sc.ans + '개 (' + READ_NATIVE[sc.ans] + ' / ' + READ_SINO[sc.ans] + ')',
          hints: [
            '5칸 상자를 머릿속에 그려 보고, 빈칸을 뺀 나머지 채워진 칸을 세어 보세요.',
            '읽기 단서까지 확인하면 구슬은 ' + sc.ans + '개(' + READ_NATIVE[sc.ans] + ', ' + READ_SINO[sc.ans] + ')예요.'
          ],
          explanation: '5칸 상자에서 빈칸을 제외한 채워진 칸의 수와 두 가지 읽기 단서를 모두 만족하는 수는 ' + sc.ans + '개입니다.',
          parentTip: '5칸 틀의 채움·비움 감각과 두 가지 수 읽기를 결합해 1~5 범위만으로 깊게 추론하는 1차시 심화입니다.'
        };
      }
    },
    {
      id: 'u11_1_lv4_tenframe_reverse_6to9',
      lessonIds: ['1-1-u1-l2'],
      level: 4,
      family: 'f_tf_rev_69',
      layoutWidth: 'half',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const ans = rng.int(6, 9);
        const emptyBottom = 10 - ans;
        const filledBottom = ans - 5;
        return {
          fp: 'u11_1_tfr69_' + ans,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l2',
          sourceTag: '★심화 · 10칸 틀 빈칸 역추론',
          prompt: '10칸 틀의 <b>윗줄 5칸은 모두 채워져 있고</b>, 아랫줄에는 <b>빈칸이 ' + emptyBottom + '칸</b> 남아 있습니다. 10칸 틀에 채워진 바둑돌은 모두 몇 개인가요?',
          visual: {
            type: 'clue-box',
            title: '가려진 10칸 틀 단서',
            clues: [
              '윗줄 5칸: <b>모두 채워져 있음</b>',
              '아랫줄 5칸 중 빈칸: <b>' + emptyBottom + '칸</b>'
            ]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개 (' + READ_NATIVE[ans] + ' / ' + READ_SINO[ans] + ')',
          hints: [
            '아랫줄 5칸 중 ' + emptyBottom + '칸이 비어 있으므로 아랫줄에 채워진 칸은 ' + filledBottom + '칸이에요.',
            '윗줄 5칸에 아랫줄 ' + filledBottom + '칸을 이어 세면 ' + ans + '개예요.'
          ],
          explanation: '윗줄 5칸이 가득 차고 아랫줄 5칸 중 빈칸이 ' + emptyBottom + '칸이면 아랫줄에 ' + filledBottom + '칸이 채워져 있으므로 모두 ' + ans + '개입니다.',
          parentTip: '그림을 직접 보지 않고 5칸 묶음과 남은 빈칸 단서만으로 6~9를 역추론하는 2차시 심화입니다.'
        };
      }
    },
    {
      id: 'u11_1_lv4_ordinal_hidden',
      lessonIds: ['1-1-u1-l3'],
      level: 4,
      family: 'f_ord_total',
      layoutWidth: 'full',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const frontOrd = rng.int(2, 5);
        const backOrd = rng.int(2, Math.min(5, 10 - frontOrd));
        const total = frontOrd + backOrd - 1;
        const frontPeople = frontOrd - 1;
        const backPeople = backOrd - 1;
        return {
          fp: 'u11_1_oh_' + name + '_' + frontOrd + '_' + backOrd,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l3',
          sourceTag: '★심화 · 줄 선 전체 인원',
          prompt: '친구들이 한 줄로 서 있습니다. ' + ko.w(name, '은/는') + ' <b>앞에서 ' + ORDINALS[frontOrd] + '</b>이고, <b>뒤에서 ' + ORDINALS[backOrd] + '</b>입니다. 줄을 선 친구는 모두 몇 명인가요?',
          visual: {
            type: 'lineup-diagram',
            mode: 'both',
            name: name,
            frontLabel: '앞에서 ' + ORDINALS[frontOrd],
            backLabel: '뒤에서 ' + ORDINALS[backOrd],
            totalLabel: '모두 ?명'
          },
          inputType: 'keypad',
          answer: String(total),
          answerDisplay: total + '명',
          answerUnit: '명',
          hints: [
            name + ' 앞에 ' + frontPeople + '명, 뒤에 ' + backPeople + '명이 서 있어요.',
            ko.w(name, '을/를') + ' 두 번 세지 않도록 앞·나·뒤를 한 번씩만 이어 세면 ' + total + '명이에요!'
          ],
          explanation: name + ' 앞에 ' + frontPeople + '명, ' + name + ' 1명, ' + name + ' 뒤에 ' + backPeople + '명이 서 있으므로 모두 ' + total + '명입니다.',
          parentTip: '동그라미를 그려 ‘나’를 가운데 표시한 뒤 앞쪽과 뒤쪽 사람 수를 세어 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_1_lv4_seq_two_way_meet',
      lessonIds: ['1-1-u1-l4'],
      level: 4,
      family: 'f_seq_meet',
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const pair = rng.sample(NAMES, 2);
        const n1 = pair[0], n2 = pair[1];
        const halfGap = rng.pick([1, 2, 3]);
        const leftStart = rng.int(1, 9 - halfGap * 2);
        const rightStart = leftStart + halfGap * 2;
        const mid = leftStart + halfGap;
        const cells = [];
        for (let k = leftStart; k <= rightStart; k++) {
          cells.push((k === leftStart || k === rightStart) ? k : null);
        }
        return {
          fp: 'u11_1_swm_' + leftStart + '_' + rightStart,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l4',
          sourceTag: '★심화 · 양쪽에서 세어 만나기',
          prompt: ko.w(n1, '은/는') + ' <b>' + leftStart + '</b>부터 순서대로, ' + ko.w(n2, '은/는') + ' <b>' + rightStart + '</b>부터 거꾸로 동시에 한 칸씩 수를 세어 갑니다. 두 친구가 <b>똑같이 만나는 가운데 수</b>는 얼마인가요?',
          visual: { type: 'number-strip', cells: cells, highlight: [0, cells.length - 1], shape: 'circle' },
          inputType: 'keypad',
          answer: String(mid),
          answerDisplay: String(mid),
          hints: [
            '양쪽에서 한 번씩 동시에 안쪽으로 세어 보세요.',
            '한 칸씩 안쪽으로 ' + halfGap + '번 이동하면 두 친구 모두 ' + mid + '에서 만나요.'
          ],
          explanation: leftStart + '부터 순서대로, ' + rightStart + '부터 거꾸로 한 칸씩 세어 오면 정확히 ' + mid + '에서 만납니다.',
          parentTip: '정순 세기와 거꾸로 세기를 양손 손가락으로 동시에 짚어 가운데 수를 찾는 4차시 심화입니다.'
        };
      }
    },
    {
      id: 'u11_1_lv4_chain_one_more_less',
      lessonIds: ['1-1-u1-l5'],
      level: 4,
      family: 'f_1ml_chain',
      layoutWidth: 'half',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const isUp = rng.bool();
        const orig = isUp ? rng.int(1, 7) : rng.int(3, 9);
        const mid = isUp ? (orig + 1) : (orig - 1);
        const fin = isUp ? (orig + 2) : (orig - 2);
        const dirWord = isUp ? '1만큼 더 큰 수' : '1만큼 더 작은 수';
        return {
          fp: 'u11_1_c1ml_' + (isUp ? 'U' : 'D') + '_' + orig,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l5',
          sourceTag: '★심화 · 두 번 거꾸로 추론',
          prompt: '어떤 수보다 <b>' + dirWord + '</b>의 다시 <b>' + dirWord + '</b>가 <b>' + fin + '</b>입니다. 처음의 어떤 수는 얼마인가요?',
          visual: {
            type: 'clue-box',
            title: '두 번 거꾸로 찾기',
            clues: [
              '처음 수 → (' + dirWord + ') → 가운데 수',
              '가운데 수 → (' + dirWord + ') → <b>' + fin + '</b>'
            ]
          },
          inputType: 'keypad',
          answer: String(orig),
          answerDisplay: String(orig),
          hints: [
            fin + '에서 거꾸로 한 칸 되돌아가면 가운데 수는 ' + mid + ko.j(mid, '이에요/예요') + '.',
            mid + '에서 한 칸 더 되돌아가면 처음 수는 ' + orig + '입니다.'
          ],
          explanation: fin + '에서 거꾸로 두 번 되돌아가면 ' + fin + ' → ' + mid + ' → ' + orig + '이므로 처음 수는 ' + orig + '입니다.',
          parentTip: '‘1 큰(작은) 수’를 두 번 연달아 적용한 결과를 거꾸로 되짚어 원래 수를 찾는 5차시 심화입니다.'
        };
      }
    },
    {
      id: 'u11_1_lv4_zero_boundary_infer',
      lessonIds: ['1-1-u1-l6'],
      level: 4,
      family: 'f_zero_bound',
      layoutWidth: 'half',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const item = rng.pick([
          { name: '사탕', unit: '개' },
          { name: '쿠키', unit: '개' },
          { name: '구슬', unit: '개' },
          { name: '스티커', unit: '장' }
        ]);
        const steps = rng.pick([2, 3, 4]);
        const seq = [];
        for (let k = steps; k >= 0; k--) seq.push(k);
        return {
          fp: 'u11_1_zbi_' + steps + '_' + item.name,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l6',
          sourceTag: '★심화 · 0에서 되짚기',
          prompt: ko.w(name, '이/가') + ' 가지고 있던 ' + item.name + '에서 <b>1' + item.unit + '씩 ' + steps + '번</b> 덜어 내었더니 남은 ' + ko.w(item.name, '이/가') + ' 딱 <b>0' + item.unit + '</b>' + ko.j(item.unit, '이/가') + ' 되었습니다. 처음에 있던 ' + ko.w(item.name, '은/는') + ' 몇 ' + item.unit + '인가요?',
          visual: {
            type: 'clue-box',
            title: '0이 될 때까지 덜어 내기',
            clues: [
              '한 번 덜어 낼 때마다 <b>1' + item.unit + '씩</b> 줄어듭니다.',
              '<b>' + steps + '번</b> 덜어 내었더니 딱 <b>0' + item.unit + '</b>' + ko.j(item.unit, '이/가') + ' 되었어요.'
            ]
          },
          inputType: 'keypad',
          answerUnit: item.unit,
          answer: String(steps),
          answerDisplay: steps + item.unit,
          hints: [
            '0에서부터 덜어 내기 전으로 1' + item.unit + '씩 ' + steps + '번 거꾸로 세어 올라가 보세요.',
            '0 → ' + seq.slice(0, -1).reverse().join(' → ') + '이므로 처음에는 ' + steps + item.unit + ' 있었어요.'
          ],
          explanation: '0에서 거꾸로 1씩 ' + steps + '번 올라가면 ' + steps + '이므로 처음에 있던 ' + ko.w(item.name, '은/는') + ' ' + steps + item.unit + '입니다.',
          parentTip: '0이라는 경계값에서 거꾸로 되짚어 처음 개수를 추론하는 6차시 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u11_1_lv4_count_all_cases',
      lessonIds: ['1-1-u1-l7'],
      level: 4,
      family: 'f_cmp_count',
      layoutWidth: 'half',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const a = rng.int(0, 5);
        const b = rng.int(a + 3, Math.min(9, a + 5));
        const list = [];
        const ticks = [{ label: String(a), highlight: true }];
        for (let x = a + 1; x < b; x++) {
          list.push(x);
          ticks.push({ blank: true, placeholder: '?' });
        }
        ticks.push({ label: String(b), highlight: true });
        const ans = list.length;
        return {
          fp: 'u11_1_cac_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l7',
          sourceTag: '★심화 · 조건에 맞는 수 개수',
          prompt: '<b>' + a + '</b>보다 크고 <b>' + b + '</b>보다 작은 수는 모두 몇 개인가요?',
          visual: { type: 'number-line', ticks: ticks },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            ko.w(a, '과/와') + ' ' + ko.w(b, '은/는') + ' 들어가지 않아요. 그 사이의 수를 차례로 적어 보세요.',
            '들어갈 수 있는 수는 ' + list.join(', ') + '이므로 모두 ' + ans + '개예요.'
          ],
          explanation: a + '보다 크고 ' + b + '보다 작은 수는 ' + list.join(', ') + '이므로 모두 ' + ans + '개입니다.',
          parentTip: '‘~보다 크고 ~보다 작은 수’는 양 끝의 두 수를 빼고 사이에 들어가는 수만 빠짐없이 세어 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_1_lv4_second_card',
      lessonIds: ['1-1-u1-l7'],
      level: 4,
      family: 'f_cmp_rank',
      layoutWidth: 'half',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const cards = rng.sample([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 4);
        const sorted = cards.slice().sort(function (x, y) { return x - y; });
        const askSecondBig = rng.bool();
        const ans = askSecondBig ? sorted[2] : sorted[1];
        const word = askSecondBig ? '두 번째로 큰 수' : '두 번째로 작은 수';
        return {
          fp: 'u11_1_sc2_' + cards.join('-') + '_' + (askSecondBig ? 'B' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l7',
          sourceTag: '★심화 · 두 번째 크기 찾기',
          prompt: '네 장의 수 카드 중에서 <b>' + word + '</b>는 얼마인가요?',
          visual: { type: 'number-strip', cells: cards, shape: 'box' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 네 수를 작은 수부터 큰 수까지 차례대로 늘어놓아 보세요.',
            '작은 수부터 늘어놓으면 ' + sorted.join(', ') + ' 순서이므로 ' + word + '는 ' + ans + '입니다.'
          ],
          explanation: '카드의 수를 작은 수부터 순서대로 놓으면 ' + sorted.join(', ') + '이므로 ' + word + '는 ' + ans + '입니다.',
          parentTip: '‘두 번째로 큰(작은) 수’를 찾을 때는 먼저 전체를 순서대로 정렬하는 습관을 들여 주세요.'
        };
      }
    },
    {
      id: 'u11_1_lv4_secret_number',
      lessonIds: ['1-1-u1-l8'],
      level: 4,
      family: 'f_u8_secret',
      layoutWidth: 'half',
      printWeight: 2.7,
      generate: function (rng, ctx) {
        const a = rng.int(0, 6);
        const b = a + 3;
        const c1 = a + 1;
        const c2 = a + 2;
        const pickFirst = rng.bool();
        const ans = pickFirst ? c1 : c2;
        const excluded = pickFirst ? c2 : c1;
        const useMoreClue = rng.bool();
        const clue3 = useMoreClue
          ? ('③ <b>' + (excluded - 1) + '</b>보다 1만큼 더 큰 수가 아닙니다.')
          : ('③ <b>' + (excluded + 1) + '</b>보다 1만큼 더 작은 수가 아닙니다.');
        return {
          fp: 'u11_1_sn_' + a + '_' + (pickFirst ? '1' : '2') + '_' + (useMoreClue ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l8',
          sourceTag: '★심화 · 세 조건 비밀 수',
          prompt: '세 가지 조건을 모두 만족하는 수는 얼마인가요?',
          visual: {
            type: 'clue-box',
            title: '비밀의 수 찾기',
            html: '① <b>' + a + '</b>보다 큽니다.<br>② <b>' + b + '</b>보다 작습니다.<br>' + clue3
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '①과 ②를 모두 만족하는 수는 ' + ko.w(c1, '과/와') + ' ' + c2 + ' 두 개뿐이에요.',
            '③에서 아니라고 한 수는 ' + excluded + '이므로 남는 수는 ' + ans + '입니다.'
          ],
          explanation: a + '보다 크고 ' + b + '보다 작은 수는 ' + c1 + ', ' + c2 + '인데, ③ 조건에 따라 ' + ko.w(excluded, '이/가') + ' 아니므로 정답은 ' + ans + '입니다.',
          parentTip: '조건이 여러 개일 때는 한 가지씩 차례대로 지워 나가며 추론하는 재미를 느끼게 해 주세요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('1-1-u1', templates);
})(window);
