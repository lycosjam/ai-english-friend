/* =========================================================
   grades/g1/variants/1-1-u1-lv12.js · 1학년 1학기 1단원 [9까지의 수] 변형·오개념·PDF전용 Lv.1~2 (17종)
   - 공용 9종(Lv.1 2 + Lv.2 7, 징검다리·오개념 특화) + PDF전용(paperOnly) 8종(Lv.1 4 + Lv.2 4)
   - 전 문항 family 동기화 · PDF전용 8종 모바일 폴백 & scoringCriteria 100% 확보
   - 선행 금지: 10 이상의 수, 덧셈·뺄셈·등호(+, −, =), 부등호(>, <), 수직선 용어 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  const NAT = ['영', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'];
  const SINO = ['영', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
  const ORD = ['', '첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째', '아홉째'];
  const LINE_POOL = [
    { kind: 'duck', name: '오리' },
    { kind: 'rabbit', name: '토끼' },
    { kind: 'cat', name: '고양이' },
    { kind: 'dog', name: '강아지' },
    { kind: 'bird', name: '새' },
    { kind: 'bear', name: '곰' },
    { kind: 'fish', name: '물고기' },
    { kind: 'butterfly', name: '나비' },
    { kind: 'car', name: '자동차' }
  ];

  MathBank.helpers.registerVariants('1-1-u1', [
    /* ==================== Lv.1 공용 변형 (2종) ==================== */
    {
      id: 'u11_1_v1_finger_zero_count',
      lessonIds: ['1-1-u1-l6'],
      level: 1,
      family: 'f_zero_finger',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const cnt = rng.chance(0.5) ? 0 : rng.int(1, 5);
        return {
          fp: 'u11_1_v1_fzc_' + cnt,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l6',
          sourceTag: '익힘 원형 · 펼친 손가락 세기',
          prompt: '그림에서 <b>펼친 손가락</b>은 모두 몇 개인가요?',
          visual: { type: 'finger-count', count: cnt, caption: '펼친 손가락만 세어 보세요.' },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(cnt),
          answerDisplay: cnt + '개' + (cnt === 0 ? ' (영)' : ''),
          hints: [
            cnt === 0 ? '손가락을 모두 접고 주먹을 쥐고 있어요.' : '위로 펴져 있는 손가락만 하나씩 세어 보세요.',
            cnt === 0 ? '펼친 손가락이 아무것도 없으므로 0개예요!' : ('펼친 손가락은 모두 ' + cnt + '개예요.')
          ],
          explanation: cnt === 0
            ? '주먹을 쥐고 있어 펼친 손가락이 아무것도 없으므로 0개입니다.'
            : ('펼친 손가락을 하나씩 세면 ' + cnt + '개입니다.'),
          parentTip: '익힘 16쪽 2번 원형입니다. 주먹 쥔 손처럼 펼친 손가락이 하나도 없을 때 0으로 나타냄을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_1_v1_repr_compare_pair',
      lessonIds: ['1-1-u1-l7'],
      level: 1,
      family: 'f_cmp_repr',
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const pair = rng.shuffle(H.ITEMS).slice(0, 2);
        const a = rng.int(2, 9);
        const bPool = [];
        for (let k = 1; k <= 9; k++) if (k !== a) bPool.push(k);
        const b = rng.pick(bPool);
        const askBigger = rng.bool();
        const ans = askBigger ? (a > b ? '가' : '나') : (a < b ? '가' : '나');
        const other = ans === '가' ? '나' : '가';
        const choices = H.buildConceptChoices(rng, ans, [other, '둘 다 같다', '비교할 수 없다']);
        return {
          fp: 'u11_1_v1_cp_' + a + '_' + b + '_' + (askBigger ? 'B' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l7',
          sourceTag: '표현 변환 · 그림과 10칸 틀 비교',
          prompt: '가와 나 중에서 수가 더 <b>' + (askBigger ? '큰' : '작은') + '</b> 쪽은 어느 것인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: 'vs',
            items: [
              { label: '가', visual: { type: 'count-objects', kind: pair[0].kind, count: a, perRow: 5 } },
              { label: '나', visual: { type: 'ten-frame', filled: b, kind: pair[1].kind } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans + ' (가 ' + a + ' / 나 ' + b + ')',
          hints: [
            '가의 그림을 세면 ' + a + '개, 나의 10칸 틀을 세면 ' + b + '개예요.',
            ko.w(a, '과/와') + ' ' + b + ' 중에서 더 ' + (askBigger ? '큰' : '작은') + ' 쪽은 ' + ans + '입니다.'
          ],
          explanation: '가는 ' + a + ', 나는 ' + b + '이므로 더 ' + (askBigger ? '큰' : '작은') + ' 쪽은 ' + ans + '입니다.',
          parentTip: '서로 다른 그림 모양에 헷갈리지 않고 각각의 수를 먼저 세어 비교하게 해 주세요.'
        };
      }
    },

    /* ==================== Lv.1 PDF전용 (paperOnly, 4종) ==================== */
    {
      id: 'u11_1_p1_color_1to5',
      lessonIds: ['1-1-u1-l1'],
      level: 1,
      family: 'f_cnt_15',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const n = rng.int(2, 5);
        const useWord = rng.bool();
        const showTxt = useWord ? (NAT[n] + '(' + SINO[n] + ')') : String(n);
        return {
          fp: 'u11_1_p1_c15_' + n + '_' + (useWord ? 'w' : 'n'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l1',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 수만큼 색칠',
          prompt: '주어진 수 <b>' + showTxt + '</b>만큼 동그라미를 색칠해 보세요.',
          visual: { type: 'color-dots-blank', mode: 'single', count: 5 },
          inputType: 'paper-draw',
          drawGuide: '※ 왼쪽부터 하나씩 세며 동그라미 ' + n + '개를 색칠해 보세요.',
          answer: '동그라미 ' + n + '개 색칠',
          answerDisplay: '동그라미 ' + n + '개 색칠 (' + n + ': ' + NAT[n] + ', ' + SINO[n] + ')',
          hints: [
            '‘' + showTxt + '’' + ko.j(showTxt, '은/는') + ' 숫자 ' + ko.w(n, '을/를') + ' 나타내요.',
            '하나씩 소리 내어 세며 ' + n + '개만 색칠해 보세요.'
          ],
          explanation: '주어진 수 ' + n + '만큼 동그라미 ' + n + '개를 색칠하면 바릅니다.',
          scoringCriteria: '5개의 동그라미 중 정확히 ' + n + '개만 색칠했으면 정답(색칠 위치 무관)',
          parentTip: '익힘 7쪽 3번 원형입니다. 아이가 색칠한 뒤 손가락으로 다시 세어 검산하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_1_p1_color_6to9',
      lessonIds: ['1-1-u1-l2'],
      level: 1,
      family: 'f_cnt_69',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const n = rng.int(6, 9);
        const useWord = rng.bool();
        const showTxt = useWord ? (NAT[n] + '(' + SINO[n] + ')') : String(n);
        return {
          fp: 'u11_1_p1_c69_' + n + '_' + (useWord ? 'w' : 'n'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l2',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 수만큼 색칠',
          prompt: '주어진 수 <b>' + showTxt + '</b>만큼 동그라미를 색칠해 보세요.',
          visual: { type: 'color-dots-blank', mode: 'single', count: 10 },
          inputType: 'paper-draw',
          drawGuide: '※ 윗줄 5개를 먼저 칠하고 아랫줄에 ' + (n - 5) + '개를 더 색칠해 보세요.',
          answer: '동그라미 ' + n + '개 색칠',
          answerDisplay: '동그라미 ' + n + '개 색칠 (윗줄 5개, 아랫줄 ' + (n - 5) + '개)',
          hints: [
            '윗줄에 5개가 놓여 있어요.',
            '윗줄 5개를 모두 색칠한 뒤 아랫줄에 ' + (n - 5) + '개를 이어서 색칠해요.'
          ],
          explanation: '윗줄 5개와 아랫줄 ' + (n - 5) + '개를 색칠해 모두 ' + n + '개가 되도록 합니다.',
          scoringCriteria: '10개의 동그라미 중 정확히 ' + n + '개만 색칠했으면 정답',
          parentTip: '익힘 9쪽 3번 원형입니다. 5개씩 묶어 색칠하면 6~9의 양감이 빠르게 자리 잡습니다.'
        };
      }
    },
    {
      id: 'u11_1_p1_match_ordinal_dir',
      lessonIds: ['1-1-u1-l3'],
      level: 1,
      family: 'f_ord_basic',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const sets = [
          {
            fp: 's1',
            pairs: [
              { left: '1 (하나)', right: '첫째' },
              { left: '3 (셋)', right: '셋째' },
              { left: '6 (여섯)', right: '여섯째' }
            ]
          },
          {
            fp: 's2',
            pairs: [
              { left: '2 (둘)', right: '둘째' },
              { left: '5 (다섯)', right: '다섯째' },
              { left: '8 (여덟)', right: '여덟째' }
            ]
          },
          {
            fp: 's3',
            pairs: [
              { left: '4 (넷)', right: '넷째' },
              { left: '7 (일곱)', right: '일곱째' },
              { left: '9 (아홉)', right: '아홉째' }
            ]
          }
        ];
        const sc = rng.pick(sets);
        const leftList = sc.pairs.map(function (p) { return p.left; });
        let rightList = rng.shuffle(sc.pairs.map(function (p) { return p.right; }));
        if (sc.pairs.every(function (p, i) { return rightList[i] === p.right; })) {
          rightList = rightList.slice(1).concat([rightList[0]]);
        }
        const pairText = sc.pairs.map(function (p) { return p.left + ' ↔ ' + p.right; }).join(', ');
        return {
          fp: 'u11_1_p1_mod_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l3',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 순서 선 잇기',
          prompt: '수와 알맞은 순서 말을 찾아 <b>선으로 이어 보세요</b>.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 왼쪽 수와 오른쪽 순서 말을 연필로 이어 보세요.',
          answer: pairText,
          answerDisplay: pairText,
          hints: [
            '1은 첫째, 2는 둘째, 3은 셋째… 순서로 짝지어요.',
            '소리 내어 읽으며 알맞은 짝을 찾아 선으로 이어 보세요.'
          ],
          explanation: pairText + '로 연결하면 바릅니다.',
          scoringCriteria: '3쌍을 모두 알맞은 순서 말과 선으로 이었으면 정답',
          parentTip: '익힘 10쪽 1번 원형입니다. 수 읽기와 순서 말(첫째~아홉째)을 정확히 연결하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_1_p1_connect_order_1to9',
      lessonIds: ['1-1-u1-l4'],
      level: 1,
      family: 'f_seq_fwd',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const patterns = [
          { fp: 'a', given: [1, null, 3, null, 5, 6, null, 8, 9], blanks: [2, 4, 7] },
          { fp: 'b', given: [1, 2, null, 4, null, 6, 7, null, 9], blanks: [3, 5, 8] },
          { fp: 'c', given: [null, 2, 3, null, 5, null, 7, 8, 9], blanks: [1, 4, 6] }
        ];
        const sc = rng.pick(patterns);
        const lastB = sc.blanks[sc.blanks.length - 1];
        return {
          fp: 'u11_1_p1_co19_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l4',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 순서 길 잇기',
          prompt: '빈 동그라미에 알맞은 수를 써넣고, <b>1부터 9까지 순서대로</b> 점선을 따라 이어 보세요.',
          visual: { type: 'color-dots-blank', mode: 'seq-path', givenNums: sc.given },
          inputType: 'paper-draw',
          drawGuide: '※ 빈칸에 빠진 수 3개를 써넣고 1→2→…→9 순서대로 선을 그어 이어 보세요.',
          answer: sc.blanks.join(', '),
          answerDisplay: '빈칸 수: ' + sc.blanks.join(', ') + ' (1→2→3→4→5→6→7→8→9 연결)',
          hints: [
            '1부터 차례대로 소리 내어 세며 비어 있는 동그라미를 먼저 채워요.',
            '빈칸에 들어갈 수는 ' + sc.blanks.join(', ') + '입니다.'
          ],
          explanation: '1, 2, 3, 4, 5, 6, 7, 8, 9 순서로 빈칸에 ' + sc.blanks.join(', ') + ko.j(lastB, '을/를') + ' 써넣고 차례대로 이어 줍니다.',
          scoringCriteria: '빈칸 3곳에 ' + sc.blanks.join(', ') + ko.j(lastB, '을/를') + ' 바르게 쓰고 1부터 9까지 순서대로 이었으면 정답',
          parentTip: '익힘 12~13쪽 원형입니다. 1부터 9까지 순서대로 쓰기와 길 잇기를 한 번에 연습합니다.'
        };
      }
    },

    /* ==================== Lv.2 공용 변형·징검다리·오개념 (7종) ==================== */
    {
      id: 'u11_1_v2_misc_read_1to5_why',
      lessonIds: ['1-1-u1-l1'],
      level: 2,
      family: 'f_read_err_15',
      misconception: true,
      misconceptionCode: 'READ_PAIR_1TO5_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const cases = [
          { n: 2, wrongTxt: '‘둘, 삼’', rightTxt: '‘둘, 이’', ans: '‘삼’은 2가 아니라 3을 읽는 말이어서' },
          { n: 3, wrongTxt: '‘셋, 사’', rightTxt: '‘셋, 삼’', ans: '‘사’는 3이 아니라 4를 읽는 말이어서' },
          { n: 4, wrongTxt: '‘넷, 오’', rightTxt: '‘넷, 사’', ans: '‘오’는 4가 아니라 5를 읽는 말이어서' },
          { n: 5, wrongTxt: '‘넷, 오’', rightTxt: '‘다섯, 오’', ans: '‘넷’은 5가 아니라 4를 읽는 말이어서' }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u11_1_v2_mr15_' + sc.n,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l1',
          sourceTag: '★개념 특화 · 두 읽기 오류 진단',
          prompt: H.withJosa(name, '이/가') + ' 그림의 수 <b>' + sc.n + '</b>' + ko.j(sc.n, '을/를') + ' 두 가지 방법으로 <b>' + sc.wrongTxt + '</b>' + ko.j(sc.wrongTxt.replace(/[‘’]/g, ''), '이라고/라고') + ' 잘못 읽었습니다. 틀린 까닭으로 알맞은 것은?',
          visual: { type: 'ten-frame', filled: sc.n, total: 10, kind: 'dot' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.ans, [
            '수는 원래 한 가지 방법으로만 읽어야 해서',
            '그림의 동그라미가 5개보다 많아서',
            '바르게 읽어서 틀린 곳이 없음'
          ]),
          answer: sc.ans,
          answerDisplay: sc.ans + ' (바른 읽기: ' + sc.rightTxt + ')',
          hints: [
            '1~5는 하나·둘·셋·넷·다섯과 일·이·삼·사·오 두 가지로 읽어요.',
            ko.w(sc.n, '은/는') + ' ' + sc.rightTxt + ko.j(sc.rightTxt.replace(/[‘’]/g, ''), '으로/로') + ' 읽어야 바릅니다.'
          ],
          explanation: ko.w(sc.n, '은/는') + ' ' + sc.rightTxt + ko.j(sc.rightTxt.replace(/[‘’]/g, ''), '으로/로') + ' 읽어야 하므로 ‘' + sc.ans + '’가 알맞은 까닭입니다.',
          parentTip: '고유어 읽기(하나~다섯)와 한자어 읽기(일~오)를 서로 어긋나게 짝짓는 대표 오개념을 진단합니다.'
        };
      }
    },
    {
      id: 'u11_1_v2_five_and_more_bridge',
      lessonIds: ['1-1-u1-l2'],
      level: 2,
      family: 'f_five_bridge',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const extra = rng.int(1, 4);
        const ans = 5 + extra;
        const it = H.pickItem(rng, rng.pick(['fruit', 'snack', 'toy']));
        return {
          fp: 'u11_1_v2_fmb_' + extra + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l2',
          sourceTag: '징검다리 · 5묶음과 나머지',
          prompt: '10칸 틀의 윗줄에 <b>5' + it.unit + '</b>, 아랫줄에 <b>' + extra + it.unit + '</b>' + ko.j(it.unit, '이/가') + ' 놓여 있습니다. ' + ko.w(it.name, '은/는') + ' 모두 몇 ' + it.unit + '인가요?',
          visual: { type: 'ten-frame', filled: ans, total: 10, kind: it.kind },
          inputType: 'keypad',
          answerUnit: it.unit,
          answer: String(ans),
          answerDisplay: ans + it.unit,
          hints: [
            '윗줄이 가득 차면 하나부터 다시 세지 않고 5부터 시작해요.',
            '5 다음부터 아랫줄 ' + extra + '칸을 이어 세면 ' + ans + it.unit + '입니다.'
          ],
          explanation: '윗줄 5' + it.unit + '에서 아랫줄 ' + extra + it.unit + ko.j(it.unit, '을/를') + ' 이어 세면 모두 ' + ans + it.unit + '입니다.',
          parentTip: '1부터 다시 세지 않고 ‘5와 ' + extra + ' → ' + ans + '’로 묶어 보는 원리는 6~9 수 감각의 핵심 징검다리입니다.'
        };
      }
    },
    {
      id: 'u11_1_v2_misc_cardinal_ordinal',
      lessonIds: ['1-1-u1-l3'],
      level: 2,
      family: 'f_card_ord_why',
      misconception: true,
      misconceptionCode: 'CARDINAL_ORDINAL_MIX',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const total = rng.int(5, 7);
        const animals = rng.shuffle(LINE_POOL).slice(0, total);
        const pos = rng.int(2, total - 1);
        const target = animals[pos - 1];
        const choices = H.buildConceptChoices(
          rng,
          ORD[pos],
          [pos + '마리', ORD[total - pos + 1], ORD[Math.min(total, pos + 1)]],
          [ORD[1], ORD[total]]
        );
        return {
          fp: 'u11_1_v2_co_' + total + '_' + pos + '_' + target.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l3',
          sourceTag: '★개념 특화 · 개수와 순서 변별',
          prompt: '왼쪽이 <b>앞</b>일 때, 색깔 테두리가 있는 <b>' + target.name + '</b>의 <b>순서</b>를 바르게 말한 것은 어느 것인가요?',
          visual: {
            type: 'ordinal-line',
            dir: 'left',
            endLabels: ['앞', '뒤'],
            mark: pos - 1,
            items: animals.map(function (a) { return a.kind; })
          },
          inputType: 'choice',
          choices: choices,
          answer: ORD[pos],
          answerDisplay: ORD[pos],
          hints: [
            '개수를 물을 때는 ‘몇 마리’, 순서를 물을 때는 ‘몇째’로 답해요.',
            '왼쪽(앞)부터 차례로 세면 ' + ko.w(target.name, '은/는') + ' ' + ORD[pos] + ' 자리에 있어요.'
          ],
          explanation: '순서를 나타내는 말은 ‘' + pos + '마리’가 아니라 ‘' + ORD[pos] + '’입니다.',
          parentTip: '개수(' + pos + '마리)와 순서(' + ORD[pos] + ')의 차이를 구분하는 핵심 개념 문항입니다.'
        };
      }
    },
    {
      id: 'u11_1_v2_fwd_rev_bridge',
      lessonIds: ['1-1-u1-l4'],
      level: 2,
      family: 'f_seq_dir',
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const isFwd = rng.bool();
        let cells, ans, ansNext, dirTxt;
        if (isFwd) {
          const st = rng.int(1, 5);
          cells = [st, st + 1, st + 2, st + 3, null];
          ansNext = st + 4;
          dirTxt = '순서대로(1씩 커짐)';
          ans = dirTxt + ' · ' + ansNext;
        } else {
          const st = rng.int(5, 9);
          cells = [st, st - 1, st - 2, st - 3, null];
          ansNext = st - 4;
          dirTxt = '거꾸로(1씩 작아짐)';
          ans = dirTxt + ' · ' + ansNext;
        }
        const wrongDir = isFwd ? '거꾸로(1씩 작아짐)' : '순서대로(1씩 커짐)';
        const wrongNum = isFwd ? Math.max(1, cells[3] - 1) : Math.min(9, cells[3] + 1);
        const choices = H.buildConceptChoices(rng, ans, [
          wrongDir + ' · ' + wrongNum,
          dirTxt + ' · ' + wrongNum,
          wrongDir + ' · ' + ansNext
        ]);
        return {
          fp: 'u11_1_v2_frb_' + (isFwd ? 'F' : 'R') + '_' + cells[0],
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l4',
          sourceTag: '징검다리 · 세는 방향 판별',
          prompt: '그림의 수가 놓인 <b>방향</b>과 <b>?</b>에 알맞은 수를 바르게 짝지은 것은?',
          visual: { type: 'number-strip', cells: cells, shape: 'circle' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '처음 두 수 ' + ko.w(cells[0], '과/와') + ' ' + ko.w(cells[1], '을/를') + ' 보고 커지는지 작아지는지 먼저 확인해요.',
            dirTxt + ' 방향이므로 ?에 알맞은 수는 ' + ansNext + '입니다.'
          ],
          explanation: cells[0] + ', ' + cells[1] + ', ' + cells[2] + ', ' + ko.w(cells[3], '은/는') + ' ' + dirTxt + ' 순서이므로 ?는 ' + ansNext + '입니다.',
          parentTip: '빈칸을 채우기 전에 먼저 정순인지 역순인지 방향부터 판별하는 4차시 징검다리 문항입니다.'
        };
      }
    },
    {
      id: 'u11_1_v2_yesterday_today_tomorrow',
      lessonIds: ['1-1-u1-l5'],
      level: 2,
      family: 'f_1ml_life',
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const today = rng.int(2, 8);
        const yest = today - 1;
        const tom = today + 1;
        return {
          fp: 'u11_1_v2_ytt_' + today + '_' + name,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l5',
          sourceTag: '익힘 원형 · 어제·오늘·내일',
          prompt: ko.w(name, '은/는') + ' 오늘 줄넘기를 <b>' + today + '번</b> 넘었습니다. 어제는 오늘보다 <b>하나 더 적게</b> 넘었고, 내일은 오늘보다 <b>하나 더 많이</b> 넘으려 합니다. <b>어제(㉠)</b>와 <b>내일(㉡)</b>의 횟수를 각각 써넣으세요.',
          visual: {
            type: 'info-table',
            headers: ['어제 (㉠)', '오늘', '내일 (㉡)'],
            rows: [['?', today + '번', '?']]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'yest', label: '㉠ 어제(번)', maxLen: 1 },
            { id: 'tom', label: '㉡ 내일(번)', maxLen: 1 }
          ],
          answer: [String(yest), String(tom)],
          answerDisplay: '㉠ ' + yest + '번, ㉡ ' + tom + '번',
          hints: [
            '어제는 ' + today + '보다 1만큼 더 작은 수이므로 ' + yest + '번이에요.',
            '내일은 ' + today + '보다 1만큼 더 큰 수이므로 ' + tom + '번이에요.'
          ],
          explanation: '어제는 ' + today + '보다 1만큼 더 작은 수 ' + yest + '번, 내일은 ' + today + '보다 1만큼 더 큰 수 ' + tom + '번입니다.',
          parentTip: '익힘 15쪽 4번 원형입니다. ‘하나 더 적게 / 하나 더 많이’를 1 작은 수·1 큰 수와 연결해 주세요.'
        };
      }
    },
    {
      id: 'u11_1_v2_zero_step_down',
      lessonIds: ['1-1-u1-l6'],
      level: 2,
      family: 'f_zero_step',
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const start = rng.pick([3, 4]);
        const cells = [];
        for (let k = start; k >= 1; k--) cells.push(k);
        cells.push(null);
        return {
          fp: 'u11_1_v2_zsd_' + start,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l6',
          sourceTag: '교과서 원형 · 하나 덜어 내기',
          prompt: '접시에서 바둑돌을 <b>1개씩 차례대로 덜어 내고</b> 있습니다. 마지막 <b>?</b>에 남는 바둑돌은 몇 개인가요?',
          visual: { type: 'number-strip', cells: cells, shape: 'circle' },
          inputType: 'keypad',
          answerUnit: '개',
          answer: '0',
          answerDisplay: '0개',
          hints: [
            '1개씩 줄어들면 ' + cells.slice(0, -1).join(' → ') + ' 순서로 작아져요.',
            '1개 남은 상태에서 1개를 더 덜어 내면 아무것도 남지 않아 0개예요.'
          ],
          explanation: '1에서 1개를 더 덜어 내면 아무것도 남지 않으므로 ?에 알맞은 수는 0개입니다.',
          parentTip: '교과서 31쪽 ‘하나 덜어 내기 놀이’ 원형입니다. 1에서 1만큼 더 작아질 때 0이 됨을 체감하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_1_v2_pivot_classify_bridge',
      lessonIds: ['1-1-u1-l7'],
      level: 2,
      family: 'f_cmp_pivot',
      patternType: 'condition-filter',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const cases = [
          { pivot: 4, smalls: [1, 2], bigs: [6, 8] },
          { pivot: 5, smalls: [0, 3], bigs: [7, 9] },
          { pivot: 6, smalls: [2, 4], bigs: [7, 8] },
          { pivot: 3, smalls: [0, 1], bigs: [5, 8] },
          { pivot: 7, smalls: [3, 5], bigs: [8, 9] }
        ];
        const sc = rng.pick(cases);
        const askBig = rng.bool();
        const nums = rng.shuffle(sc.smalls.concat(sc.bigs));
        const targetPair = askBig ? sc.bigs : sc.smalls;
        const oppPair = askBig ? sc.smalls : sc.bigs;
        const ans = targetPair[0] + ', ' + targetPair[1];
        const w1 = oppPair[0] + ', ' + oppPair[1];
        const w2 = sc.smalls[0] + ', ' + sc.bigs[0];
        const w3 = sc.smalls[1] + ', ' + sc.bigs[1];
        const choices = H.buildConceptChoices(rng, ans, [w1, w2, w3]);
        return {
          fp: 'u11_1_v2_pcb_' + sc.pivot + '_' + (askBig ? 'B' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l7',
          sourceTag: '징검다리 · 가운데 수 기준 분류',
          prompt: '그림에서 가운데 수 <b>' + sc.pivot + '</b>보다 <b>' + (askBig ? '큰 수' : '작은 수') + '</b>만 모두 고른 것은 어느 것인가요?',
          visual: { type: 'pivot-compare-ring', pivot: sc.pivot, nums: nums },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '바깥 4개의 수를 가운데 수 ' + ko.w(sc.pivot, '과/와') + ' 하나씩 비교해 보세요.',
            sc.pivot + '보다 ' + (askBig ? '큰 수' : '작은 수') + '는 ' + ans + '입니다.'
          ],
          explanation: sc.pivot + '보다 작은 수는 ' + sc.smalls.join(', ') + ', 큰 수는 ' + sc.bigs.join(', ') + '이므로 정답은 ' + ans + '입니다.',
          parentTip: '익힘 19쪽 4번 원형입니다. 기준 수를 중심으로 큰 수와 작은 수를 갈라 보는 핵심 활동입니다.'
        };
      }
    },

    /* ==================== Lv.2 PDF전용 (paperOnly, 4종) ==================== */
    {
      id: 'u11_1_p2_color_cardinal_vs_ordinal',
      lessonIds: ['1-1-u1-l3'],
      level: 2,
      family: 'f_card_ord_why',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const k = rng.pick([3, 4, 5, 6]);
        const natWord = NAT[k];
        const ordWord = ORD[k];
        return {
          fp: 'u11_1_p2_cvo_' + k,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l3',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 개수 vs 순서 색칠',
          prompt: '윗줄에는 <b>앞에서 ' + natWord + '(' + k + '개)</b>만큼, 아랫줄에는 <b>앞에서 ' + ordWord + '</b> 자리만 색칠하여 두 줄의 차이를 비교해 보세요.',
          visual: {
            type: 'color-dots-blank',
            mode: 'pair-ord',
            count: 7,
            labels: [natWord, ordWord],
            endLabels: ['앞', '뒤']
          },
          inputType: 'paper-draw',
          drawGuide: '※ 윗줄은 ' + k + '개 모두 색칠, 아랫줄은 ' + ordWord + ' 칸 1개만 색칠해 보세요.',
          answer: '윗줄 ' + k + '개 모두, 아랫줄 ' + ordWord + ' 1개만 색칠',
          answerDisplay: '윗줄: 앞에서부터 ' + k + '개 모두 색칠 / 아랫줄: ' + ordWord + ' 동그라미 1개만 색칠',
          hints: [
            '‘' + natWord + '’' + ko.j(natWord, '은/는') + ' 개수이므로 ' + k + '개를 모두 색칠해요.',
            '‘' + ordWord + '’는 순서를 뜻하므로 딱 ' + ordWord + ' 자리 1개만 색칠해요.'
          ],
          explanation: '‘' + natWord + '’' + ko.j(natWord, '은/는') + ' 전체 개수(' + k + '개)를, ‘' + ordWord + '’는 그 위치(1개)만을 나타냅니다.',
          scoringCriteria: '윗줄은 ' + k + '개 색칠, 아랫줄은 앞에서 ' + ordWord + ' 칸 1개만 정확히 색칠했으면 정답',
          parentTip: '익힘 11쪽 4번 핵심 활동입니다. 개수(‘다섯’)와 순서(‘다섯째’)의 차이를 손으로 직접 색칠하며 구분하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_1_p2_zero_story_write',
      lessonIds: ['1-1-u1-l6'],
      level: 2,
      family: 'f_zero_story',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const scenes = [
          { fp: 'cookie', kind: 'cookie', name: '쿠키', ex: '접시에 있던 쿠키를 모두 먹어서 남은 쿠키의 수는 0개입니다.' },
          { fp: 'apple', kind: 'apple', name: '사과', ex: '바구니에 있던 사과를 모두 나누어 주어서 남은 사과의 수는 0개입니다.' },
          { fp: 'candy', kind: 'candy', name: '사탕', ex: '주머니에 있던 사탕을 모두 먹어서 남은 사탕의 수는 0개입니다.' }
        ];
        const sc = rng.pick(scenes);
        return {
          fp: 'u11_1_p2_zsw_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l6',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 0 이야기 쓰기',
          prompt: '비어 있는 그림을 보고 <b>수 0</b>을 사용하여 <b>' + sc.name + '</b>에 대한 짧은 이야기를 한 문장으로 써 보세요.',
          visual: { type: 'count-objects', kind: sc.kind, count: 0, perRow: 5, size: 'md' },
          inputType: 'paper-write',
          writeLines: 2,
          writeLabel: '0을 사용한 이야기',
          answer: sc.ex,
          answerDisplay: '예시: ' + sc.ex,
          hints: [
            '모두 먹었거나 하나도 남아 있지 않은 상황을 떠올려 보세요.',
            '문장 안에 숫자 ‘0’이 들어가도록 써 보세요.'
          ],
          explanation: '아무것도 남아 있지 않음을 숫자 0으로 바르게 표현하면 모두 정답입니다.',
          scoringCriteria: '아무것도 없거나 모두 사라진 상황을 나타내고 수 ‘0’을 바르게 포함해 문장으로 썼으면 정답',
          parentTip: '익힘 17쪽 4번 의사소통 활동입니다. 아이가 자기 말로 0의 의미를 문장으로 표현하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_1_p2_color_pivot_compare',
      lessonIds: ['1-1-u1-l7'],
      level: 2,
      family: 'f_cmp_pivot',
      paperOnly: true,
      patternType: 'condition-filter',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const cases = [
          { pivot: 4, smalls: [1, 2], bigs: [6, 8] },
          { pivot: 5, smalls: [0, 3], bigs: [7, 9] },
          { pivot: 6, smalls: [2, 4], bigs: [7, 8] },
          { pivot: 3, smalls: [0, 1], bigs: [5, 8] }
        ];
        const sc = rng.pick(cases);
        const nums = rng.shuffle(sc.smalls.concat(sc.bigs));
        return {
          fp: 'u11_1_p2_cpc_' + sc.pivot,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l7',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 크기 비교 색칠',
          prompt: '가운데 수 <b>' + sc.pivot + '</b>보다 <b>작은 수에는 파란색</b>, <b>큰 수에는 빨간색</b>으로 색칠해 보세요.',
          visual: { type: 'pivot-compare-ring', pivot: sc.pivot, nums: nums, paperColoring: true, caption: '작은 수: 파랑 / 큰 수: 빨강' },
          inputType: 'paper-draw',
          drawGuide: '※ 가운데 수 ' + sc.pivot + '보다 작은 수 2개는 파란색, 큰 수 2개는 빨간색으로 칠해 보세요.',
          answer: '파랑: ' + sc.smalls.join(', ') + ' / 빨강: ' + sc.bigs.join(', '),
          answerDisplay: '작은 수(파랑): ' + sc.smalls.join(', ') + ' / 큰 수(빨강): ' + sc.bigs.join(', '),
          hints: [
            '0부터 9까지 순서에서 ' + sc.pivot + '보다 앞에 나오는 수가 작은 수예요.',
            sc.pivot + '보다 뒤에 나오는 수가 큰 수예요.'
          ],
          explanation: sc.pivot + '보다 작은 수는 ' + sc.smalls.join(', ') + '(파랑), 큰 수는 ' + sc.bigs.join(', ') + '(빨강)입니다.',
          scoringCriteria: '작은 수(' + sc.smalls.join(', ') + ')를 파란색, 큰 수(' + sc.bigs.join(', ') + ')를 빨간색으로 정확히 구분해 칠했으면 정답',
          parentTip: '익힘 19쪽 4번 원형입니다. 기준 수를 중심으로 4개의 수를 두 색으로 분류하며 크기 감각을 익힙니다.'
        };
      }
    },
    {
      id: 'u11_1_p2_u8_compare_card_write',
      lessonIds: ['1-1-u1-l8'],
      level: 2,
      family: 'f_u8_cmp',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cards = rng.sample([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 5);
        const sorted = cards.slice().sort(function (x, y) { return x - y; });
        const exBig = sorted[4];
        const exSmall = sorted[1];
        return {
          fp: 'u11_1_p2_ccw_' + cards.join('-'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l8',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 비교 문장 쓰기',
          prompt: '다섯 장의 수 카드 중에서 서로 다른 <b>2장</b>을 골라 두 수의 크기를 비교하는 문장을 <b>‘큽니다’</b> 또는 <b>‘작습니다’</b>를 넣어 써 보세요.',
          visual: { type: 'number-strip', cells: cards, shape: 'box' },
          inputType: 'paper-write',
          writeLines: 2,
          writeLabel: '크기 비교 문장 (예: ○은 ○보다 큽니다.)',
          answer: ko.w(exBig, '은/는') + ' ' + exSmall + '보다 큽니다.',
          answerDisplay: '예시: ' + ko.w(exBig, '은/는') + ' ' + exSmall + '보다 큽니다. / ' + ko.w(exSmall, '은/는') + ' ' + exBig + '보다 작습니다.',
          hints: [
            '카드 ' + cards.join(', ') + ' 중에서 마음에 드는 두 수를 골라 보세요.',
            '더 큰 수가 앞에 오면 ‘큽니다’, 더 작은 수가 앞에 오면 ‘작습니다’로 써요.'
          ],
          explanation: '주어진 5장의 카드 중 서로 다른 두 수를 골라 크기에 맞게 ‘큽니다’ 또는 ‘작습니다’ 문장으로 쓰면 모두 정답입니다.',
          scoringCriteria: '제시된 5장(' + cards.join(', ') + ') 중 서로 다른 2장을 골라 대소 관계에 맞게 ‘큽니다’ 또는 ‘작습니다’로 정확히 썼으면 정답',
          parentTip: '익힘 19쪽 5번 원형입니다. 아이가 스스로 두 카드를 고르고 바른 비교 문장을 완성하도록 격려해 주세요.'
        };
      }
    }
  ]);
})(window);
