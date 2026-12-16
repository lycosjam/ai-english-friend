/* =========================================================
   grades/g1/variants/1-1-u1-lv34.js · 1학년 1학기 1단원 [9까지의 수] 변형·오개념 Lv.3~4 (5종)
   - 선행 금지: 10 이상의 수, 덧셈·뺄셈 기호(+, −, -), 등호(=), ×·÷ 기호 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  const ORD = ['', '첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째', '아홉째'];
  const LINE_POOL = [
    { kind: 'duck', name: '오리' },
    { kind: 'rabbit', name: '토끼' },
    { kind: 'cat', name: '고양이' },
    { kind: 'dog', name: '강아지' },
    { kind: 'bird', name: '새' },
    { kind: 'bear', name: '곰' },
    { kind: 'fish', name: '물고기' }
  ];

  MathBank.helpers.registerVariants('1-1-u1', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u11_1_v3_trap_extra_compare',
      lessonIds: ['1-1-u1-l8'],
      level: 3,
      patternType: 'extra-info',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const picked = rng.shuffle(H.ITEMS.filter(function (x) { return x.unit === '개'; })).slice(0, 3);
        const vals = H.distinctInts(rng, 3, 2, 9);
        const askSecond = rng.bool();
        const sorted = vals.slice().sort(function (x, y) { return y - x; });
        const targetVal = askSecond ? sorted[1] : sorted[2];
        const targetIdx = vals.indexOf(targetVal);
        const ans = picked[targetIdx].name;
        const choices = H.buildConceptChoices(rng, ans, picked.filter(function (_, i) { return i !== targetIdx; }).map(function (x) { return x.name; }), ['모두 같다']);
        return {
          fp: 'u11_1_v3_ec_' + vals.join('_') + '_' + (askSecond ? '2' : '3'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l8',
          prompt: '세 그림의 개수를 비교했을 때, <b>' + (askSecond ? '두 번째로 많은' : '가장 적은') + '</b> 물건은 무엇인가요?',
          speechText: '세 그림의 개수를 비교했을 때 ' + (askSecond ? '두 번째로 많은' : '가장 적은') + ' 물건은 무엇인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: picked.map(function (it, i) {
              return { label: it.name, visual: { type: 'count-objects', kind: it.kind, count: vals[i], perRow: 4 } };
            })
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '세 물건의 개수를 각각 세어 아래에 숫자로 적어 보세요.',
            picked[0].name + ' ' + vals[0] + '개, ' + picked[1].name + ' ' + vals[1] + '개, ' + picked[2].name + ' ' + vals[2] + '개예요.',
            '큰 수부터 차례로 쓰면 ' + sorted.join(', ') + '이므로 답은 ' + ans + '이에요.'
          ],
          explanation: '개수가 ' + vals.join(', ') + '이므로 ' + (askSecond ? '두 번째로 많은' : '가장 적은') + ' 물건은 ' + ans + '(' + targetVal + '개)입니다.',
          parentTip: '세 수를 크기순으로 줄 세워 "두 번째로 많은 것"을 고르는 조건 해석 연습입니다.'
        };
      }
    },
    {
      id: 'u11_1_v3_both_ends_line',
      lessonIds: ['1-1-u1-l3', '1-1-u1-l6'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const total = rng.int(5, 7);
        const animals = rng.shuffle(LINE_POOL).slice(0, total);
        const frontPos = rng.int(2, total - 1);
        const backPos = total - frontPos + 1;
        const target = animals[frontPos - 1];
        const choices = H.buildConceptChoices(rng, ORD[backPos], [ORD[frontPos], ORD[Math.max(1, backPos - 1)], ORD[Math.min(total, backPos + 1)]], [ORD[1], ORD[total]]);
        return {
          fp: 'u11_1_v3_bel_' + total + '_' + frontPos + '_' + target.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l6',
          prompt: '왼쪽이 앞일 때 <b>' + target.name + '</b>' + H.withJosa(target.name, '은/는').slice(target.name.length) + ' 앞에서 <b>' + ORD[frontPos] + '</b>입니다. 그렇다면 <b>뒤에서부터</b> 세면 몇째인가요?',
          speechText: H.withJosa(target.name, '은/는') + ' 앞에서 ' + ORD[frontPos] + '입니다. 뒤에서부터 세면 몇째인가요?',
          visual: {
            type: 'ordinal-line',
            dir: 'left',
            endLabels: ['앞', '뒤'],
            mark: frontPos - 1,
            items: animals.map(function (a) { return a.kind; })
          },
          inputType: 'choice',
          choices: choices,
          answer: ORD[backPos],
          answerDisplay: ORD[backPos],
          hints: [
            '이번에는 오른쪽 끝("뒤")부터 첫째, 둘째… 거꾸로 세어 보세요.',
            target.name + '까지 포함해서 세어야 해요.',
            '뒤에서부터 세면 ' + ORD[backPos] + '예요.'
          ],
          explanation: '모두 ' + total + '마리 중에서 뒤에서부터 세어 보면 ' + H.withJosa(target.name, '은/는') + ' ' + ORD[backPos] + '입니다.',
          parentTip: '같은 자리라도 앞에서 셀 때와 뒤에서 셀 때 순서가 달라짐을 손가락으로 짚어 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_1_v3_clue_secret_num',
      lessonIds: ['1-1-u1-l7', '1-1-u1-l8'],
      level: 3,
      patternType: 'condition-filter',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const ans = rng.int(4, 7);
        const low = ans - 2;
        const high = ans + 2;
        const avoid = rng.bool() ? ans - 1 : ans + 1;
        const otherInRange = avoid === ans - 1 ? ans + 1 : ans - 1;
        const choices = H.buildNumChoices(rng, ans, [avoid, low, high], { min: 1, max: 9 });
        return {
          fp: 'u11_1_v3_sn_' + ans + '_' + avoid,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l8',
          prompt: '조건 카드를 모두 만족하는 <b>비밀 수</b>는 얼마인가요?',
          speechText: low + '보다 크고 ' + high + '보다 작은 수 중에서 ' + avoid + '과 ' + otherInRange + '가 아닌 수는 얼마인가요?',
          visual: {
            type: 'clue-box',
            title: '비밀 수 찾기',
            clues: [
              '<b>' + low + '</b>보다 크고 <b>' + high + '</b>보다 작아요.',
              '<b>' + avoid + '</b>보다 ' + (ans > avoid ? '큰' : '작은') + ' 수예요.',
              '<b>' + otherInRange + '</b>' + H.withJosa(String(otherInRange), '은/는').slice(String(otherInRange).length) + ' 아니에요.'
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            low + '보다 크고 ' + high + '보다 작은 수는 ' + (ans - 1) + ', ' + ans + ', ' + (ans + 1) + '이에요.',
            avoid + '보다 ' + (ans > avoid ? '큰' : '작은') + ' 수만 남기세요.',
            H.withJosa(String(otherInRange), '을/를') + ' 빼면 남는 수는 ' + ans + '이에요.'
          ],
          explanation: low + '과 ' + high + ' 사이의 수(' + (ans - 1) + ', ' + ans + ', ' + (ans + 1) + ') 중 조건에 맞는 수는 ' + ans + '뿐입니다.',
          parentTip: '후보 수를 먼저 적은 뒤 조건을 하나씩 읽으며 아닌 수를 지워 나가는 전략을 알려 주세요.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u11_1_v4_total_from_both_ends',
      lessonIds: ['1-1-u1-l6'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const front = rng.int(2, 5);
        const back = rng.int(2, 9 - front + 1);
        const total = front + back - 1;
        const trapSum = Math.min(9, front + back);
        const cells = [];
        for (let k = 1; k <= total; k++) cells.push(k === front ? '★' : '○');
        const choices = H.buildNumChoices(rng, total, [trapSum, Math.max(2, total - 1), Math.min(9, total + 1)], { min: 2, max: 9, unit: '명' });
        return {
          fp: 'u11_1_v4_tbe_' + front + '_' + back,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l6',
          prompt: '한 줄로 서 있는 친구들 중에서 ' + H.withJosa(name, '은/는') + ' 앞에서 <b>' + ORD[front] + '</b>이고, 뒤에서 <b>' + ORD[back] + '</b>입니다. 줄 선 친구는 모두 몇 명인가요?',
          speechText: H.withJosa(name, '은/는') + ' 앞에서 ' + ORD[front] + '이고 뒤에서 ' + ORD[back] + '입니다. 줄 선 친구는 모두 몇 명인가요?',
          visual: { type: 'number-strip', cells: cells, highlight: [front - 1], shape: 'circle' },
          inputType: 'choice',
          choices: choices,
          answer: total + '명',
          answerDisplay: total + '명',
          hints: [
            '동그라미 줄에서 ★가 ' + name + '의 자리예요.',
            H.withJosa(name, '을/를') + ' 앞에서 셀 때도 넣고 뒤에서 셀 때도 넣으면 두 번 세게 돼요.',
            '동그라미와 ★를 처음부터 끝까지 하나씩 세면 모두 ' + total + '명이에요.'
          ],
          explanation: name + ' 앞에 ' + (front - 1) + '명, 뒤에 ' + (back - 1) + '명이 서 있으므로 ' + name + '까지 모두 세면 ' + total + '명입니다.',
          parentTip: '본인을 두 번 세지 않도록 동그라미를 그려 ★를 가운데 두고 세는 방법이 가장 효과적입니다.'
        };
      }
    },
    {
      id: 'u11_1_v4_rank_inference',
      lessonIds: ['1-1-u1-l8'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 3);
        const vals = H.distinctInts(rng, 3, 2, 9).sort(function (x, y) { return y - x; });
        const askMost = rng.bool();
        const ans = askMost ? names[0] : names[2];
        const choices = H.buildConceptChoices(rng, ans, [names[1], askMost ? names[2] : names[0], '알 수 없다']);
        return {
          fp: 'u11_1_v4_ri_' + vals.join('_') + '_' + (askMost ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l8',
          prompt: '세 친구가 뽑은 수 카드에 대한 설명을 읽고, 수가 <b>' + (askMost ? '가장 큰' : '가장 작은') + '</b> 카드를 뽑은 친구를 찾으세요.',
          speechText: '세 친구의 수 카드 설명을 읽고 수가 ' + (askMost ? '가장 큰' : '가장 작은') + ' 친구를 찾으세요.',
          visual: {
            type: 'clue-box',
            title: '누가 더 큰 수일까?',
            clues: [
              H.withJosa(names[0], '은/는') + ' <b>' + names[1] + '</b>보다 더 큰 수를 뽑았어요.',
              H.withJosa(names[2], '은/는') + ' <b>' + names[1] + '</b>보다 더 작은 수를 뽑았어요.'
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '가운데 기준이 되는 친구는 ' + names[1] + '예요.',
            H.withJosa(names[0], '은/는') + ' ' + names[1] + '보다 크고, ' + H.withJosa(names[2], '은/는') + ' ' + names[1] + '보다 작아요.',
            '큰 순서대로 쓰면 ' + names[0] + ', ' + names[1] + ', ' + names[2] + '이므로 답은 ' + ans + '이에요.'
          ],
          explanation: '큰 수부터 차례대로 ' + names[0] + ', ' + names[1] + ', ' + names[2] + '이므로 가장 ' + (askMost ? '큰' : '작은') + ' 수를 뽑은 친구는 ' + ans + '입니다.',
          parentTip: '세 사람의 크기를 비교할 때 기준이 되는 가운데 친구를 중심으로 양쪽에 적어 보게 하세요.'
        };
      }
    }
  ]);
})(window);
