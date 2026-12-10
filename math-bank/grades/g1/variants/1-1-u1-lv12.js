/* =========================================================
   js/variants/1-1-u1-lv12.js · 1학년 1학기 1단원 [9까지의 수] 변형·오개념 Lv.1~2 (8종)
   - 선행 금지: 10 이상의 수, 덧셈·뺄셈 기호(+, −, -), ×·÷ 기호 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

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
    /* ==================== Lv.1 기본변형 (4종) ==================== */
    {
      id: 'u11_1_v1_repr_frame_to_strip',
      lessonIds: ['1-1-u1-l1', '1-1-u1-l2', '1-1-u1-l5'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const it = H.pickItem(rng, rng.pick(['fruit', 'snack', 'toy']));
        const n = rng.int(3, 8);
        const start = Math.max(1, n - 2);
        const cells = [];
        for (let k = start; k <= Math.min(9, start + 4); k++) {
          cells.push(k === n ? null : k);
        }
        const choices = H.buildNumChoices(rng, n, [n - 1, Math.min(9, n + 1), Math.max(1, n - 2)], { min: 1, max: 9 });
        return {
          fp: 'u11_1_v1_fts_' + it.kind + '_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l2',
          prompt: '왼쪽 칸 그림에 놓인 ' + it.name + '의 수와 같은 수가 들어가야 할 오른쪽 <b>?</b>의 수는 얼마인가요?',
          speechText: '왼쪽 그림의 ' + it.name + ' 수와 같은 수가 들어갈 물음표의 수는 얼마인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: '➜',
            items: [
              { label: it.name + ' 그림', visual: { type: 'ten-frame', filled: n, kind: it.kind } },
              { label: '수 줄', visual: { type: 'number-strip', cells: cells } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(n),
          answerDisplay: String(n),
          hints: [
            '왼쪽 칸 그림의 윗줄이 5칸임을 떠올리며 하나씩 세어 보세요.',
            '오른쪽 수 줄은 1씩 커지는 순서로 놓여 있어요.',
            (n - 1) + ' 다음 수이자 ' + (n + 1) + ' 바로 앞 수인 ' + n + '이에요.'
          ],
          explanation: it.name + '가 ' + n + it.unit + '이므로 수 줄의 ? 자리에 들어갈 수는 ' + n + '입니다.',
          parentTip: '칸 그림의 개수와 수 줄의 위치를 연결해 수의 크기와 순서를 함께 익히게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_1_v1_repr_compare_pair',
      lessonIds: ['1-1-u1-l7', '1-1-u1-l8'],
      level: 1,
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
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l8',
          prompt: '가와 나 중에서 수가 더 <b>' + (askBigger ? '큰' : '작은') + '</b> 쪽은 어느 것인가요?',
          speechText: '가와 나 중에서 수가 더 ' + (askBigger ? '큰' : '작은') + ' 쪽은 어느 것인가요?',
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
          answerDisplay: ans,
          hints: [
            '가의 그림을 세어 보면 ' + a + '개예요.',
            '나의 칸 그림을 세어 보면 ' + b + '개예요.',
            a + '과 ' + b + ' 중에서 더 ' + (askBigger ? '큰' : '작은') + ' 수는 ' + (askBigger ? Math.max(a, b) : Math.min(a, b)) + '이므로 ' + ans + '예요.'
          ],
          explanation: '가는 ' + a + ', 나는 ' + b + '이므로 더 ' + (askBigger ? '큰' : '작은') + ' 쪽은 ' + ans + '입니다.',
          parentTip: '서로 다른 그림 모양에 헷갈리지 않고 각각의 수를 먼저 세어 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_1_v1_misc_ko_read',
      lessonIds: ['1-1-u1-l1', '1-1-u1-l2'],
      level: 1,
      misconception: true,
      misconceptionCode: 'KO_READ_MISMATCH',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const n = rng.int(4, 9);
        const wrongIdx = n === 9 ? 8 : (n === 7 ? 8 : n + 1);
        const good1 = n + ' : ' + NAT[n] + ', ' + SINO[n];
        const other1 = (n - 1) + ' : ' + NAT[n - 1] + ', ' + SINO[n - 1];
        const other2 = (n - 2) + ' : ' + NAT[n - 2] + ', ' + SINO[n - 2];
        const badPair = n + ' : ' + NAT[n] + ', ' + SINO[wrongIdx];
        const choices = H.buildConceptChoices(rng, badPair, [good1, other1, other2]);
        return {
          fp: 'u11_1_v1_kr_' + n + '_' + wrongIdx,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l2',
          prompt: '수를 두 가지 방법으로 읽은 것 중 <b>잘못 짝지어진</b> 것은 어느 것인가요?',
          speechText: '수를 두 가지 방법으로 읽은 것 중 잘못 짝지어진 것은 어느 것인가요?',
          visual: { type: 'ten-frame', filled: n, kind: 'dot' },
          inputType: 'choice',
          choices: choices,
          answer: badPair,
          answerDisplay: badPair,
          hints: [
            '수는 하나, 둘, 셋… 방법과 일, 이, 삼… 두 가지로 읽을 수 있어요.',
            n + '은 ' + NAT[n] + ' 또는 ' + SINO[n] + '이라고 읽어요.',
            SINO[wrongIdx] + '은 ' + wrongIdx + '을 읽는 말이에요.'
          ],
          explanation: n + '은 "' + NAT[n] + '"와 "' + SINO[n] + '"로 읽어야 하므로 "' + badPair + '"가 잘못 짝지어졌습니다.',
          parentTip: '일곱(칠), 여덟(팔), 아홉(구)처럼 두 가지 읽기 짝을 소리 내어 번갈아 연습해 주세요.'
        };
      }
    },
    {
      id: 'u11_1_v1_misc_zero_omit',
      lessonIds: ['1-1-u1-l4', '1-1-u1-l8'],
      level: 1,
      misconception: true,
      misconceptionCode: 'ZERO_OMIT_COMPARE',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const it = H.pickItem(rng, rng.pick(['fruit', 'snack']));
        const a = rng.int(1, 3);
        const b = rng.int(4, 7);
        const choices = H.buildNumChoices(rng, 0, [1, a, b], { min: 0, max: 9 });
        return {
          fp: 'u11_1_v1_zo_' + it.kind + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l4',
          prompt: H.withJosa(name, '이/가') + ' 세 접시 중에서 가장 작은 수가 <b>' + a + '</b>이라고 말했습니다. 빈 접시까지 모두 살펴보았을 때 <b>가장 작은 수</b>는 얼마인가요?',
          speechText: '세 접시의 ' + it.name + ' 수를 모두 살펴보았을 때 가장 작은 수는 얼마인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '가 접시', visual: { type: 'count-objects', kind: it.kind, count: a, perRow: 5 } },
              { label: '나 접시', visual: { type: 'count-objects', kind: it.kind, count: 0, perRow: 5 } },
              { label: '다 접시', visual: { type: 'count-objects', kind: it.kind, count: b, perRow: 5 } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: '0',
          answerDisplay: '0',
          hints: [
            '나 접시에는 ' + it.name + '가 하나도 없어요.',
            '아무것도 없는 것은 수로 0이라고 나타내요.',
            '0은 1보다도 작은 수이므로 가장 작은 수는 0이에요.'
          ],
          explanation: '나 접시의 수는 0이고 0은 ' + a + ', ' + b + '보다 작으므로 가장 작은 수는 0입니다.',
          parentTip: '아이가 "없는 것은 수가 아니다"라고 생각해 0을 비교에서 빼는 경우가 많습니다. 0도 수임을 강조해 주세요.'
        };
      }
    },

    /* ==================== Lv.2 유형변형 (4종) ==================== */
    {
      id: 'u11_1_v2_misc_cardinal_ordinal',
      lessonIds: ['1-1-u1-l3', '1-1-u1-l6'],
      level: 2,
      misconception: true,
      misconceptionCode: 'CARDINAL_ORDINAL_MIX',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const total = rng.int(5, 7);
        const animals = rng.shuffle(LINE_POOL).slice(0, total);
        const pos = rng.int(2, total - 1); // 1-indexed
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
          prompt: '왼쪽이 <b>앞</b>일 때, 색깔 테두리가 있는 <b>' + target.name + '</b>의 <b>순서</b>를 바르게 말한 것은 어느 것인가요?',
          speechText: '왼쪽이 앞일 때 표시된 ' + target.name + '의 순서를 바르게 말한 것은 어느 것인가요?',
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
            '개수를 물을 때는 "몇 마리", 순서를 물을 때는 "몇째"로 답해요.',
            '왼쪽(앞)부터 첫째, 둘째… 차례대로 세어 보세요.',
            target.name + '는 앞에서 ' + ORD[pos] + ' 자리에 있어요.'
          ],
          explanation: '순서를 나타내는 말은 "' + pos + '마리"가 아니라 "' + ORD[pos] + '"입니다.',
          parentTip: '기수(' + pos + '마리)와 서수(' + ORD[pos] + ')의 차이를 구분하는 핵심 문제입니다.'
        };
      }
    },
    {
      id: 'u11_1_v2_misc_dir_flip',
      lessonIds: ['1-1-u1-l3', '1-1-u1-l6'],
      level: 2,
      misconception: true,
      misconceptionCode: 'ORDINAL_DIR_FLIP',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const total = rng.int(5, 7);
        const animals = rng.shuffle(LINE_POOL).slice(0, total);
        let posFromRight = rng.int(1, total - 1);
        if (posFromRight === (total + 1) / 2) posFromRight = 2; // avoid middle symmetry
        const idx = total - posFromRight; // right end is index total-1 (앞)
        const target = animals[idx];
        const wrongLeftTarget = animals[posFromRight - 1];
        const otherNames = animals.filter(function (a) { return a.kind !== target.kind && a.kind !== wrongLeftTarget.kind; }).map(function (a) { return a.name; });
        const choices = H.buildConceptChoices(rng, target.name, [wrongLeftTarget.name].concat(otherNames.slice(0, 2)));
        return {
          fp: 'u11_1_v2_df_' + total + '_' + posFromRight + '_' + target.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l3',
          prompt: '<b>오른쪽이 앞</b>입니다! ' + H.withJosa(name, '이/가') + ' 습관처럼 왼쪽부터 세어 틀렸습니다. 앞에서 <b>' + ORD[posFromRight] + '</b>에 있는 것은 무엇인가요?',
          speechText: '오른쪽이 앞일 때, 앞에서 ' + ORD[posFromRight] + '에 있는 것은 무엇인가요?',
          visual: {
            type: 'ordinal-line',
            dir: 'right',
            endLabels: ['앞', '뒤'],
            items: animals.map(function (a) { return a.kind; })
          },
          inputType: 'choice',
          choices: choices,
          answer: target.name,
          answerDisplay: target.name,
          hints: [
            '화살표와 "앞" 글자가 오른쪽 끝에 있어요!',
            '오른쪽 끝부터 첫째, 둘째… 거꾸로 세어야 해요.',
            '오른쪽에서 ' + ORD[posFromRight] + ' 자리는 ' + target.name + '이에요.'
          ],
          explanation: '오른쪽이 앞이므로 오른쪽부터 ' + ORD[posFromRight] + '를 세면 ' + target.name + '입니다.',
          parentTip: '아이가 방향 표시를 보지 않고 무조건 왼쪽부터 세는 실수를 자주 합니다. "앞" 글자에 손가락을 대고 시작하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_1_v2_misc_between_count',
      lessonIds: ['1-1-u1-l6', '1-1-u1-l7'],
      level: 2,
      misconception: true,
      misconceptionCode: 'BETWEEN_ORDINAL_OFF1',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const p1 = rng.int(1, 3);
        const p2 = rng.int(p1 + 3, 8);
        const ans = p2 - p1 - 1;
        const trapDiff = p2 - p1;
        const trapInc = p2 - p1 + 1;
        const cells = [];
        for (let k = 1; k <= 9; k++) cells.push(k);
        const choices = H.buildNumChoices(rng, ans, [trapDiff, trapInc, Math.max(1, ans - 1)], { min: 1, max: 8, unit: '개' });
        return {
          fp: 'u11_1_v2_bc_' + p1 + '_' + p2,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l7',
          prompt: H.withJosa(name, '이/가') + ' <b>' + p1 + '</b>과 <b>' + p2 + '</b> 사이의 수가 ' + trapDiff + '개라고 답해 틀렸습니다. ' + p1 + '과 ' + p2 + ' <b>사이</b>에 있는 수는 모두 몇 개인가요?',
          speechText: p1 + '과 ' + p2 + ' 사이에 있는 수는 모두 몇 개인가요?',
          visual: { type: 'number-strip', cells: cells, highlight: [p1 - 1, p2 - 1] },
          inputType: 'choice',
          choices: choices,
          answer: ans + '개',
          answerDisplay: ans + '개',
          hints: [
            '"사이"에는 양 끝의 ' + p1 + '과 ' + p2 + '는 넣지 않아요.',
            '수 줄에서 색칠된 ' + p1 + '과 ' + p2 + ' 사이에 낀 칸만 손가락으로 세어 보세요.',
            '사이에 있는 수는 모두 ' + ans + '개예요.'
          ],
          explanation: p1 + '과 ' + p2 + ' 사이에 있는 수는 양 끝을 빼고 세므로 모두 ' + ans + '개입니다.',
          parentTip: '사이의 개수를 셀 때 끝 수까지 포함해 1개 더 세는 실수가 흔합니다. 수 줄에서 직접 짚어 세게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_1_v2_order_neighbor',
      lessonIds: ['1-1-u1-l5', '1-1-u1-l7'],
      level: 2,
      patternType: 'blank-shift',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const n = rng.int(2, 8);
        const askBigger = rng.bool();
        const ans = askBigger ? n + 1 : n - 1;
        const cells = [n - 1, n, n + 1].map(function (v) { return v === ans ? null : v; });
        const choices = H.buildNumChoices(rng, ans, [n, askBigger ? n - 1 : n + 1, Math.min(9, ans + 2)], { min: 0, max: 9 });
        return {
          fp: 'u11_1_v2_on_' + n + '_' + (askBigger ? 'B' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l5',
          prompt: '<b>' + n + '</b>보다 1만큼 더 <b>' + (askBigger ? '큰' : '작은') + '</b> 수는 얼마인가요?',
          speechText: n + '보다 1만큼 더 ' + (askBigger ? '큰' : '작은') + ' 수는 얼마인가요?',
          visual: { type: 'number-strip', cells: cells, highlight: [1] },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '수 줄에서 오른쪽으로 한 칸 가면 1 큰 수, 왼쪽으로 한 칸 가면 1 작은 수예요.',
            n + '의 바로 ' + (askBigger ? '오른쪽' : '왼쪽') + ' 빈칸을 보세요.',
            '알맞은 수는 ' + ans + '이에요.'
          ],
          explanation: n + '보다 1만큼 더 ' + (askBigger ? '큰' : '작은') + ' 수는 ' + ans + '입니다.',
          parentTip: '덧셈·뺄셈 기호를 쓰기 전에 "1 큰 수, 1 작은 수"를 수의 순서로 자연스럽게 익히게 해 주세요.'
        };
      }
    }
  ]);
})(window);
