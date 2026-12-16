/* =========================================================
   grades/g1/variants/1-1-u4-lv34.js · 1학년 1학기 4단원 [비교하기] 변형·오개념 Lv.3~4 (5종)
   - 선행 금지: 수치 측정 단위(cm, m, kg, g, L, mL) 금지 — 직접 비교·칸 수 비교만
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('1-1-u4', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u11_4_v3_indirect_weight',
      lessonIds: ['1-1-u4-l2', '1-1-u4-l5'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const trio = rng.shuffle([
          { kind: 'apple', name: '사과' },
          { kind: 'carrot', name: '당근' },
          { kind: 'cookie', name: '쿠키' },
          { kind: 'strawberry', name: '딸기' },
          { kind: 'candy', name: '사탕' }
        ]).slice(0, 3);
        const askHeavy = rng.bool();
        const ans = askHeavy ? trio[0].name : trio[2].name;
        const choices = H.buildConceptChoices(rng, ans, [trio[1].name, askHeavy ? trio[2].name : trio[0].name, '알 수 없다']);
        return {
          fp: 'u11_4_v3_iw_' + trio[0].kind + '_' + trio[1].kind + '_' + trio[2].kind + '_' + (askHeavy ? 'H' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l5',
          prompt: '두 양팔저울을 보고 세 물건 중에서 <b>가장 ' + (askHeavy ? '무거운' : '가벼운') + '</b> 것을 찾으세요.',
          speechText: '두 양팔저울을 보고 세 물건 중에서 가장 ' + (askHeavy ? '무거운' : '가벼운') + ' 것을 찾으세요.',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '저울 ①', visual: { type: 'balance-scale', tilt: 'left', left: { kind: trio[0].kind, count: 1 }, right: { kind: trio[1].kind, count: 1 } } },
              { label: '저울 ②', visual: { type: 'balance-scale', tilt: 'left', left: { kind: trio[1].kind, count: 1 }, right: { kind: trio[2].kind, count: 1 } } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '저울 ①에서 ' + H.withJosa(trio[0].name, '이/가') + ' ' + trio[1].name + '보다 무거워요.',
            '저울 ②에서 ' + H.withJosa(trio[1].name, '이/가') + ' ' + trio[2].name + '보다 무거워요.',
            '무거운 순서대로 쓰면 ' + trio[0].name + ' > ' + trio[1].name + ' > ' + trio[2].name + '이므로 답은 ' + ans + '이에요.'
          ],
          explanation: trio[0].name + ' > ' + trio[1].name + ' > ' + trio[2].name + ' 순서이므로 가장 ' + (askHeavy ? '무거운' : '가벼운') + ' 것은 ' + ans + '입니다.',
          parentTip: '세 물건을 직접 한꺼번에 재지 못할 때, 가운데 물건(' + trio[1].name + ')을 이어서 순서를 정하는 간접 비교 연습입니다.'
        };
      }
    },
    {
      id: 'u11_4_v3_area_lshape_compare',
      lessonIds: ['1-1-u4-l3'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const scenarios = [
          {
            a: { label: '가', cells: [[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]], cnt: 5 },
            b: { label: '나', cells: [[0, 0], [0, 1], [1, 0], [1, 1], [1, 2], [2, 1]], cnt: 6 },
            c: { label: '다', cells: [[0, 0], [0, 1], [1, 0], [1, 1]], cnt: 4 }
          },
          {
            a: { label: '가', cells: [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3], [2, 4]], cnt: 7 },
            b: { label: '나', cells: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]], cnt: 6 },
            c: { label: '다', cells: [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0]], cnt: 5 }
          }
        ];
        const sc = rng.pick(scenarios);
        const list = [sc.a, sc.b, sc.c];
        const askBig = rng.bool();
        const sorted = list.slice().sort(function (x, y) { return askBig ? (y.cnt - x.cnt) : (x.cnt - y.cnt); });
        const ans = sorted[0].label;
        const choices = H.buildConceptChoices(rng, ans, ['가', '나', '다'].filter(function (l) { return l !== ans; }), ['모두 같다']);
        return {
          fp: 'u11_4_v3_al_' + sc.a.cnt + '_' + (askBig ? 'B' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l3',
          prompt: '모양이 서로 다른 세 도형 중에서 <b>가장 ' + (askBig ? '넓은' : '좁은') + '</b> 도형은 어느 것인가요?',
          speechText: '모양이 서로 다른 세 도형 중에서 가장 ' + (askBig ? '넓은' : '좁은') + ' 도형은 어느 것인가요?',
          visual: { type: 'area-grid', items: [sc.a, sc.b, sc.c] },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '모양이 다르므로 작은 네모 칸 수를 하나씩 세어 비교해요.',
            '가 ' + sc.a.cnt + '칸, 나 ' + sc.b.cnt + '칸, 다 ' + sc.c.cnt + '칸이에요.',
            '칸 수가 가장 ' + (askBig ? '많은' : '적은') + ' ' + ans + '가 답이에요.'
          ],
          explanation: '칸 수가 가 ' + sc.a.cnt + '칸, 나 ' + sc.b.cnt + '칸, 다 ' + sc.c.cnt + '칸이므로 가장 ' + (askBig ? '넓은' : '좁은') + ' 도형은 ' + ans + '입니다.',
          parentTip: '겹쳐 보기 어려운 모양은 단위 칸 수를 세어 넓이를 비교할 수 있습니다.'
        };
      }
    },
    {
      id: 'u11_4_v3_capacity_bottle_compare',
      lessonIds: ['1-1-u4-l4', '1-1-u4-l5'],
      level: 3,
      patternType: 'extra-info',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const cups = H.distinctInts(rng, 3, 2, 8);
        const names = ['가 병', '나 병', '다 병'];
        const sortedCups = cups.slice().sort(function (x, y) { return x - y; });
        const sizeByRank = [
          { w: 1, h: 2 },
          { w: 2, h: 4 },
          { w: 3, h: 5 }
        ];
        const askMost = rng.bool();
        const targetVal = askMost ? Math.max.apply(null, cups) : Math.min.apply(null, cups);
        const ans = names[cups.indexOf(targetVal)];
        const choices = H.buildConceptChoices(rng, ans, names.filter(function (n) { return n !== ans; }), ['모두 같다']);
        return {
          fp: 'u11_4_v3_cb_' + cups.join('_') + '_' + (askMost ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l4',
          prompt: '똑같은 작은 컵으로 물을 가득 부었더니 <b>가 병은 ' + cups[0] + '컵</b>, <b>나 병은 ' + cups[1] + '컵</b>, <b>다 병은 ' + cups[2] + '컵</b>이 들어갔습니다. 담을 수 있는 양이 <b>가장 ' + (askMost ? '많은' : '적은') + '</b> 병은 어느 것인가요?',
          speechText: '가 병은 ' + cups[0] + '컵, 나 병은 ' + cups[1] + '컵, 다 병은 ' + cups[2] + '컵이 들어갑니다. 담을 수 있는 양이 가장 ' + (askMost ? '많은' : '적은') + ' 병은 어느 것인가요?',
          visual: {
            type: 'capacity-cups',
            items: ['가', '나', '다'].map(function (lb, i) {
              const rank = sortedCups.indexOf(cups[i]);
              const sz = sizeByRank[rank];
              return { label: lb + '(' + cups[i] + '컵)', w: sz.w, h: sz.h, fill: 0.85, kind: 'bottle' };
            })
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '똑같은 컵으로 쟀으므로 컵 수가 많을수록 담을 수 있는 양이 많아요.',
            '가 ' + cups[0] + '컵, 나 ' + cups[1] + '컵, 다 ' + cups[2] + '컵을 비교해 보세요.',
            '컵 수가 가장 ' + (askMost ? '많은' : '적은') + ' ' + ans + '이에요.'
          ],
          explanation: '컵 수가 가 ' + cups[0] + ', 나 ' + cups[1] + ', 다 ' + cups[2] + '이므로 답은 ' + ans + '입니다.',
          parentTip: '같은 컵으로 몇 번 들어가는지 세면 모양이 다른 병의 들이도 정확히 비교할 수 있습니다.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u11_4_v4_balance_unit_weight',
      lessonIds: ['1-1-u4-l2', '1-1-u4-l5'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const wA = rng.int(3, 5);
        const wB = rng.int(2, 4);
        const total = wA + wB;
        const choices = H.buildNumChoices(rng, total, [Math.abs(wA - wB), wA, wB], { min: 1, max: 9, unit: '개' });
        return {
          fp: 'u11_4_v4_buw_' + wA + '_' + wB,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l5',
          prompt: '두 양팔저울이 모두 수평을 이루고 있습니다. <b>사과 1개와 당근 1개</b>를 함께 올리면 공 몇 개와 무게가 같을까요?',
          speechText: '사과 1개는 공 ' + wA + '개와 같고, 당근 1개는 공 ' + wB + '개와 같습니다. 사과 1개와 당근 1개를 함께 올리면 공 몇 개와 같을까요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '저울 ①', visual: { type: 'balance-scale', tilt: 'level', left: { kind: 'apple', count: 1 }, right: { kind: 'ball', count: wA } } },
              { label: '저울 ②', visual: { type: 'balance-scale', tilt: 'level', left: { kind: 'carrot', count: 1 }, right: { kind: 'ball', count: wB } } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: total + '개',
          answerDisplay: total + '개',
          hints: [
            '저울 ①에서 사과 1개 = 공 ' + wA + '개예요.',
            '저울 ②에서 당근 1개 = 공 ' + wB + '개예요.',
            '사과와 당근을 함께 올리면 공 ' + wA + '개와 ' + wB + '개를 모두 합한 ' + total + '개와 같아요.'
          ],
          explanation: '사과 1개(공 ' + wA + '개)와 당근 1개(공 ' + wB + '개)를 합하면 공 ' + total + '개와 무게가 같습니다.',
          parentTip: '같은 기준 물건(공) 개수로 바꾸어 생각하는 간접 측정 심화 문제입니다.'
        };
      }
    },
    {
      id: 'u11_4_v4_order_four_clues',
      lessonIds: ['1-1-u4-l1', '1-1-u4-l5'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 3);
        const askTall = rng.bool();
        const ans = askTall ? names[0] : names[2];
        const choices = H.buildConceptChoices(rng, ans, [names[1], askTall ? names[2] : names[0], '알 수 없다']);
        return {
          fp: 'u11_4_v4_ofc_' + names.join('_') + '_' + (askTall ? 'T' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l5',
          prompt: '세 친구의 키에 대한 설명을 읽고 <b>키가 가장 ' + (askTall ? '큰' : '작은') + '</b> 친구를 찾으세요.',
          speechText: '세 친구의 키에 대한 설명을 읽고 키가 가장 ' + (askTall ? '큰' : '작은') + ' 친구를 찾으세요.',
          visual: {
            type: 'clue-box',
            title: '키 순서 추리',
            clues: [
              H.withJosa(names[1], '은/는') + ' <b>' + names[2] + '</b>보다 키가 더 커요.',
              H.withJosa(names[1], '은/는') + ' <b>' + names[0] + '</b>보다 키가 더 작아요.'
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '두 문장에 모두 나오는 친구는 ' + names[1] + '예요.',
            H.withJosa(names[1], '은/는') + ' ' + names[2] + '보다 크고, ' + names[0] + '보다 작으므로 가운데예요.',
            '키 큰 순서: ' + names[0] + ' > ' + names[1] + ' > ' + names[2] + '이므로 답은 ' + ans + '이에요.'
          ],
          explanation: '키가 큰 순서대로 ' + names[0] + ', ' + names[1] + ', ' + names[2] + '이므로 가장 ' + (askTall ? '큰' : '작은') + ' 친구는 ' + ans + '입니다.',
          parentTip: '조건에 공통으로 등장하는 친구를 가운데 놓고 양쪽에 적어 비교하게 해 주세요.'
        };
      }
    }
  ]);
})(window);
