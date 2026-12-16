/* =========================================================
   grades/g1/variants/1-1-u4-lv12.js · 1학년 1학기 4단원 [비교하기] 변형·오개념 Lv.1~2 (8종)
   - 선행 금지: 수치 측정 단위(cm, m, kg, g, L, mL) 금지 — 직접 비교·칸 수 비교만
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('1-1-u4', [
    /* ==================== Lv.1 기본변형 (4종) ==================== */
    {
      id: 'u11_4_v1_repr_len_cells',
      lessonIds: ['1-1-u4-l1'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lens = H.distinctInts(rng, 3, 3, 9);
        const labels = ['가', '나', '다'];
        const askLong = rng.bool();
        const targetVal = askLong ? Math.max.apply(null, lens) : Math.min.apply(null, lens);
        const ans = labels[lens.indexOf(targetVal)];
        const choices = H.buildConceptChoices(rng, ans, labels.filter(function (l) { return l !== ans; }), ['모두 같다']);
        return {
          fp: 'u11_4_v1_lc_' + lens.join('_') + '_' + (askLong ? 'L' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l1',
          prompt: '칸 수를 세어 보았을 때, <b>가장 ' + (askLong ? '긴' : '짧은') + '</b> 막대는 어느 것인가요?',
          speechText: '칸 수를 세어 보았을 때 가장 ' + (askLong ? '긴' : '짧은') + ' 막대는 어느 것인가요?',
          visual: {
            type: 'length-bars',
            cells: true,
            items: labels.map(function (l, i) { return { label: l, len: lens[i] }; })
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '가, 나, 다 막대가 각각 몇 칸인지 세어 보세요.',
            '가는 ' + lens[0] + '칸, 나는 ' + lens[1] + '칸, 다는 ' + lens[2] + '칸이에요.',
            '칸 수가 가장 ' + (askLong ? '많은' : '적은') + ' 막대는 ' + ans + '예요.'
          ],
          explanation: '가 ' + lens[0] + '칸, 나 ' + lens[1] + '칸, 다 ' + lens[2] + '칸이므로 가장 ' + (askLong ? '긴' : '짧은') + ' 막대는 ' + ans + '입니다.',
          parentTip: '눈대중 대신 칸 수를 직접 세어 길이를 비교하는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u11_4_v1_repr_balance_read',
      lessonIds: ['1-1-u4-l2'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const pair = rng.shuffle([
          { kind: 'apple', name: '사과' },
          { kind: 'strawberry', name: '딸기' },
          { kind: 'cookie', name: '쿠키' },
          { kind: 'carrot', name: '당근' },
          { kind: 'ball', name: '공' }
        ]).slice(0, 2);
        const tilt = rng.pick(['left', 'right']);
        const askHeavy = rng.bool();
        const heavyName = tilt === 'left' ? pair[0].name : pair[1].name;
        const lightName = tilt === 'left' ? pair[1].name : pair[0].name;
        const ans = askHeavy ? heavyName : lightName;
        const choices = H.buildConceptChoices(rng, ans, [askHeavy ? lightName : heavyName, '무게가 같다', '알 수 없다']);
        return {
          fp: 'u11_4_v1_br_' + pair[0].kind + '_' + pair[1].kind + '_' + tilt + '_' + (askHeavy ? 'H' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l2',
          prompt: '양팔저울을 보고 <b>더 ' + (askHeavy ? '무거운' : '가벼운') + '</b> 물건을 고르세요.',
          speechText: '양팔저울을 보고 더 ' + (askHeavy ? '무거운' : '가벼운') + ' 물건을 고르세요.',
          visual: {
            type: 'balance-scale',
            tilt: tilt,
            left: { kind: pair[0].kind, count: 1 },
            right: { kind: pair[1].kind, count: 1 }
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '양팔저울은 무거운 쪽이 아래로 내려가요.',
            (tilt === 'left' ? '왼쪽' : '오른쪽') + ' 접시가 아래로 내려갔어요.',
            '따라서 더 ' + (askHeavy ? '무거운' : '가벼운') + ' 물건은 ' + ans + '예요.'
          ],
          explanation: heavyName + ' 쪽이 아래로 내려갔으므로 더 ' + (askHeavy ? '무거운' : '가벼운') + ' 물건은 ' + ans + '입니다.',
          parentTip: '저울에서 아래로 내려간 쪽이 무겁고, 위로 올라간 쪽이 가볍다는 원리를 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_4_v1_misc_len_no_align',
      lessonIds: ['1-1-u4-l1'],
      level: 1,
      misconception: true,
      misconceptionCode: 'LEN_NO_ALIGN_ERROR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const lenA = rng.int(7, 9);
        const lenB = lenA - rng.int(1, 2);
        const choices = H.buildConceptChoices(rng, '가', ['나', '길이가 같다', '알 수 없다']);
        return {
          fp: 'u11_4_v1_lna_' + lenA + '_' + lenB,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l1',
          prompt: H.withJosa(name, '이/가') + ' 시작 위치가 어긋난 두 막대를 눈대중으로 보고 <b>나</b>가 더 길다고 잘못 말했습니다. 칸 수를 직접 세어 보았을 때 <b>실제로 더 긴</b> 막대는 어느 것인가요?',
          speechText: '시작 위치가 어긋난 두 막대의 칸 수를 세어 보았을 때 실제로 더 긴 막대는 어느 것인가요?',
          visual: {
            type: 'length-bars',
            align: 'none',
            cells: true,
            items: [
              { label: '가', len: lenA },
              { label: '나', len: lenB }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: '가',
          answerDisplay: '가',
          hints: [
            '가와 나의 왼쪽 시작선이 맞춰져 있지 않아요!',
            '오른쪽 끝만 보지 말고 각각의 칸 수를 세어 보세요.',
            '가는 ' + lenA + '칸, 나는 ' + lenB + '칸이므로 실제로는 가가 더 길어요.'
          ],
          explanation: '가는 ' + lenA + '칸, 나는 ' + lenB + '칸이므로 시작선이 어긋나 있어도 실제로는 가가 더 깁니다.',
          parentTip: '시작선을 맞추지 않고 눈대중으로 판단하는 대표 오개념입니다.'
        };
      }
    },
    {
      id: 'u11_4_v1_misc_weight_count',
      lessonIds: ['1-1-u4-l2'],
      level: 1,
      misconception: true,
      misconceptionCode: 'WEIGHT_SIZE_COUNT_ILLUSION',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const cnt = rng.int(3, 5);
        const pair = rng.shuffle([
          { big: { kind: 'apple', name: '사과' }, small: { kind: 'strawberry', name: '딸기' } },
          { big: { kind: 'carrot', name: '당근' }, small: { kind: 'candy', name: '사탕' } },
          { big: { kind: 'ball', name: '공' }, small: { kind: 'cookie', name: '쿠키' } }
        ])[0];
        const choices = H.buildConceptChoices(
          rng,
          pair.big.name + ' 1개',
          [pair.small.name + ' ' + cnt + '개 (개수가 많으므로)', '무게가 같다', '비교할 수 없다']
        );
        return {
          fp: 'u11_4_v1_wc_' + pair.big.kind + '_' + cnt,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l2',
          prompt: H.withJosa(name, '이/가') + ' 개수가 많은 ' + pair.small.name + ' 쪽이 더 무겁다고 말했습니다. 양팔저울을 보고 <b>실제로 더 무거운 쪽</b>을 고르세요.',
          speechText: '양팔저울을 보고 실제로 더 무거운 쪽을 고르세요.',
          visual: {
            type: 'balance-scale',
            tilt: 'left',
            left: { kind: pair.big.kind, count: 1 },
            right: { kind: pair.small.kind, count: cnt }
          },
          inputType: 'choice',
          choices: choices,
          answer: pair.big.name + ' 1개',
          answerDisplay: pair.big.name + ' 1개',
          hints: [
            '개수가 많다고 무조건 무거운 것은 아니에요!',
            '양팔저울이 어느 쪽으로 기울어졌는지 보세요.',
            pair.big.name + ' 1개가 올라간 왼쪽이 아래로 내려갔어요.'
          ],
          explanation: '개수는 ' + H.withJosa(pair.small.name, '이/가') + ' 더 많지만 양팔저울이 ' + pair.big.name + ' 1개 쪽으로 기울었으므로 ' + pair.big.name + ' 1개가 더 무겁습니다.',
          parentTip: '"개수가 많으면 무조건 무겁다"는 착각을 양팔저울 기울기로 교정해 주세요.'
        };
      }
    },

    /* ==================== Lv.2 유형변형 (4종) ==================== */
    {
      id: 'u11_4_v2_misc_rope_curve',
      lessonIds: ['1-1-u4-l1'],
      level: 2,
      misconception: true,
      misconceptionCode: 'LEN_ROPE_CURVE_ILLUSION',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const barLen = rng.int(5, 7);
        const choices = H.buildConceptChoices(
          rng,
          '나 (구부러진 끈을 펴면 더 길어지므로)',
          ['가 (똑바로 펴져 있으므로)', '둘의 길이는 같다', '비교할 수 없다']
        );
        return {
          fp: 'u11_4_v2_rc_' + barLen,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l1',
          prompt: '가(곧은 막대)와 나(구부러진 끈)의 왼쪽과 오른쪽 끝 위치가 같습니다. ' + H.withJosa(name, '은/는') + ' 둘의 길이가 같다고 말했습니다. <b>실제로 더 긴 것</b>과 그 이유를 고르세요.',
          speechText: '양 끝 위치가 같은 곧은 막대와 구부러진 끈 중에서 실제로 더 긴 것은 어느 것인가요?',
          visual: {
            type: 'length-bars',
            items: [
              { label: '가', kind: 'bar', len: barLen },
              { label: '나', kind: 'rope', len: barLen }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: '나 (구부러진 끈을 펴면 더 길어지므로)',
          answerDisplay: '나 (구부러진 끈을 펴면 더 길어지므로)',
          hints: [
            '가와 나는 양쪽 끝 위치가 똑같아요.',
            '하지만 나는 구불구불 구부러져 있어요.',
            '구부러진 끈 나를 똑바로 잡아당겨 펴면 가보다 더 길어져요!'
          ],
          explanation: '양 끝 위치가 같을 때 구부러진 끈을 펴면 더 길어지므로 실제로는 나가 더 깁니다.',
          parentTip: '구부러진 끈은 폈을 때 더 길어진다는 길이 보존 개념을 실물로 보여 주면 이해가 빠릅니다.'
        };
      }
    },
    {
      id: 'u11_4_v2_misc_tall_cup',
      lessonIds: ['1-1-u4-l4'],
      level: 2,
      misconception: true,
      misconceptionCode: 'CAP_TALL_NARROW_ILLUSION',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const cups = rng.int(3, 5);
        const choices = H.buildConceptChoices(
          rng,
          '가와 나의 물의 양은 같다',
          ['가 (물 높이가 더 높으므로)', '나 (컵이 더 넓으므로)', '알 수 없다']
        );
        return {
          fp: 'u11_4_v2_tc_' + cups,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l4',
          prompt: '똑같은 작은 컵으로 물을 <b>' + cups + '컵씩</b> 부어 좁은 컵 가와 넓은 컵 나에 각각 담았습니다. ' + H.withJosa(name, '은/는') + ' 물 높이가 높은 가가 더 많다고 했습니다. 바른 설명을 고르세요.',
          speechText: '똑같은 양의 물을 좁은 컵과 넓은 컵에 각각 나누어 담았습니다. 물의 양을 바르게 설명한 것은 어느 것인가요?',
          visual: {
            type: 'capacity-cups',
            items: [
              { label: '가', w: 1, h: 5, fill: 0.85, kind: 'cup' },
              { label: '나', w: 4, h: 3, fill: 0.45, kind: 'cup' }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: '가와 나의 물의 양은 같다',
          answerDisplay: '가와 나의 물의 양은 같다',
          hints: [
            '두 컵에 부은 물은 모두 똑같이 ' + cups + '컵씩이에요.',
            '좁은 컵에 부으면 물 높이가 높아 보일 뿐, 물의 양이 늘어나지 않아요.',
            '따라서 가와 나에 담긴 물의 양은 같아요!'
          ],
          explanation: '그릇의 모양이 달라도 똑같은 양(' + cups + '컵)을 부었으므로 가와 나의 물의 양은 같습니다.',
          parentTip: '좁고 긴 컵의 수면이 높다고 물이 더 많다고 착각하는 보존 오류를 바로잡는 핵심 문항입니다.'
        };
      }
    },
    {
      id: 'u11_4_v2_misc_area_thin',
      lessonIds: ['1-1-u4-l3'],
      level: 2,
      misconception: true,
      misconceptionCode: 'AREA_LONG_THIN_ILLUSION',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const scenarios = [
          { a: { w: 5, h: 1, area: 5 }, b: { w: 3, h: 2, area: 6 } },
          { a: { w: 6, h: 1, area: 6 }, b: { w: 4, h: 2, area: 8 } },
          { a: { w: 7, h: 1, area: 7 }, b: { w: 3, h: 3, area: 9 } }
        ];
        const sc = rng.pick(scenarios);
        const choices = H.buildConceptChoices(rng, '나', ['가', '넓이가 같다', '알 수 없다']);
        return {
          fp: 'u11_4_v2_at_' + sc.a.area + '_' + sc.b.area,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l3',
          prompt: H.withJosa(name, '이/가') + ' 길쭉한 가가 더 넓다고 말했습니다. 작은 네모 칸 수를 세어 보았을 때 <b>실제로 더 넓은</b> 도형은 어느 것인가요?',
          speechText: '작은 네모 칸 수를 세어 보았을 때 실제로 더 넓은 도형은 어느 것인가요?',
          visual: {
            type: 'area-grid',
            items: [
              { label: '가', w: sc.a.w, h: sc.a.h },
              { label: '나', w: sc.b.w, h: sc.b.h }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: '나',
          answerDisplay: '나',
          hints: [
            '길쭉해 보여도 칸 수를 직접 세어 보아야 넓이를 정확히 알 수 있어요.',
            '가는 ' + sc.a.area + '칸, 나는 ' + sc.b.area + '칸이에요.',
            '칸 수가 더 많은 나가 더 넓어요!'
          ],
          explanation: '가는 ' + sc.a.area + '칸, 나는 ' + sc.b.area + '칸이므로 실제로 더 넓은 도형은 나입니다.',
          parentTip: '길쭉한 모양이 더 넓어 보이는 착시를 칸 수 세기로 교정해 주세요.'
        };
      }
    },
    {
      id: 'u11_4_v2_height_vertical',
      lessonIds: ['1-1-u4-l1'],
      level: 2,
      patternType: 'blank-shift',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const lens = H.distinctInts(rng, 3, 4, 10);
        const labels = ['가', '나', '다'];
        const sorted = lens.slice().sort(function (a, b) { return b - a; });
        const secondIdx = lens.indexOf(sorted[1]);
        const ans = labels[secondIdx];
        const choices = H.buildConceptChoices(rng, ans, labels.filter(function (l) { return l !== ans; }), ['모두 같다']);
        return {
          fp: 'u11_4_v2_hv_' + lens.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l1',
          prompt: '세 나무의 키를 비교했을 때 <b>두 번째로 큰</b> 나무는 어느 것인가요?',
          speechText: '세 나무의 키를 비교했을 때 두 번째로 큰 나무는 어느 것인가요?',
          visual: {
            type: 'length-bars',
            vertical: true,
            items: labels.map(function (l, i) { return { label: l, kind: 'tree', len: lens[i] }; })
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '가장 큰 나무와 가장 작은 나무를 먼저 찾아보세요.',
            '가장 큰 나무도 아니고 가장 작은 나무도 아닌 가운데 나무가 두 번째로 커요.',
            '두 번째로 큰 나무는 ' + ans + '예요.'
          ],
          explanation: '세 나무 중 키가 중간인 ' + ans + '가 두 번째로 큰 나무입니다.',
          parentTip: '가장 크거나 작은 것뿐만 아니라 "두 번째로 큰 것"을 찾는 연습을 해 보세요.'
        };
      }
    }
  ]);
})(window);
