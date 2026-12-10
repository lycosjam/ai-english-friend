/* =========================================================
   js/variants/1-2-u5-lv12.js · 1학년 2학기 5단원 [규칙 찾기] 변형·오개념 Lv.1~2 (8종)
   - 선행 금지: 등차 외 복잡한 규칙, ×·÷ 기호, 곱셈표, 100 초과 수 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  const SHAPES = [
    { shape: 'circle', color: '#EF4444', name: '빨간 동그라미' },
    { shape: 'square', color: '#3B82F6', name: '파란 네모' },
    { shape: 'triangle', color: '#10B981', name: '초록 세모' },
    { shape: 'star', color: '#F59E0B', name: '노란 별' }
  ];

  MathBank.helpers.registerVariants('1-2-u5', [
    /* ==================== Lv.1 기본변형 (4종) ==================== */
    {
      id: 'u12_5_v1_repr_shape_pat_next',
      lessonIds: ['1-2-u5-l1', '1-2-u5-l2'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const picked = rng.shuffle(SHAPES).slice(0, 3);
        const A = picked[0], B = picked[1], C = picked[2];
        const items = [A, B, C, A, B, C, A, { blank: true, mark: '?' }];
        const choices = H.buildConceptChoices(rng, B.name, [A.name, C.name, SHAPES.find(function (s) { return picked.indexOf(s) === -1; }).name]);
        return {
          fp: 'u12_5_v1_spn_' + A.shape + '_' + B.shape + '_' + C.shape,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l1',
          prompt: '규칙에 따라 모양을 늘어놓았습니다. <b>?</b>에 알맞은 모양은 무엇인가요?',
          speechText: '규칙에 따라 놓인 모양 줄에서 물음표에 알맞은 모양은 무엇인가요?',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: choices,
          answer: B.name,
          answerDisplay: B.name,
          hints: [
            '모양이 세 개씩 반복되고 있어요.',
            A.name + ' → ' + B.name + ' → ' + C.name + ' 순서가 반복돼요.',
            A.name + ' 다음 자리이므로 ' + B.name + '이에요.'
          ],
          explanation: '(' + A.name + ', ' + B.name + ', ' + C.name + ')가 반복되므로 ?에는 ' + B.name + '가 들어갑니다.',
          parentTip: '반복되는 한 마디(3개)를 연필로 묶어 보게 하면 다음 모양을 쉽게 찾을 수 있습니다.'
        };
      }
    },
    {
      id: 'u12_5_v1_repr_num_skip_pat',
      lessonIds: ['1-2-u5-l3', '1-2-u5-l4'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const step = rng.pick([2, 3, 5, 10]);
        const start = rng.int(2, 15);
        const seq = [start, start + step, start + step * 2, start + step * 3, start + step * 4, start + step * 5];
        const blankIdx = rng.int(2, 4);
        const ans = seq[blankIdx];
        const cells = seq.map(function (v, i) { return i === blankIdx ? null : v; });
        const choices = H.buildNumChoices(rng, ans, [ans + 1, ans - 1, ans + step], { min: 1, max: 99 });
        return {
          fp: 'u12_5_v1_nsp_' + step + '_' + start + '_' + blankIdx,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l3',
          prompt: '일정한 규칙으로 커지는 수 배열입니다. 빈칸에 알맞은 수는 얼마인가요?',
          speechText: '일정한 규칙으로 커지는 수 배열의 빈칸에 알맞은 수는 얼마인가요?',
          visual: { type: 'number-strip', cells: cells },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '이웃한 두 수가 얼마씩 커지는지 확인해 보세요.',
            '앞 수에서 ' + step + '씩 커지는 규칙이에요.',
            seq[blankIdx - 1] + ' + ' + step + ' = ' + ans + '이에요.'
          ],
          explanation: step + '씩 커지는 규칙이므로 빈칸에 알맞은 수는 ' + ans + '입니다.',
          parentTip: '빈칸 앞뒤의 두 수를 모두 확인해 규칙이 맞는지 검산하는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u12_5_v1_misc_abb_as_ab',
      lessonIds: ['1-2-u5-l1', '1-2-u5-l2'],
      level: 1,
      misconception: true,
      misconceptionCode: 'PAT_ABB_AS_AB',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const pair = rng.shuffle(SHAPES).slice(0, 2);
        const A = pair[0], B = pair[1];
        const other = SHAPES.find(function (s) { return s.shape !== A.shape && s.shape !== B.shape; });
        const items = [A, B, B, A, B, B, A, B, { blank: true, mark: '?' }];
        const choices = H.buildConceptChoices(rng, B.name, [A.name, other.name, '알 수 없다']);
        return {
          fp: 'u12_5_v1_abb_' + A.shape + '_' + B.shape,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l2',
          prompt: H.withJosa(name, '이/가') + ' 두 개씩 번갈아 나온다고 생각해 <b>?</b>에 ' + A.name + '를 넣어 틀렸습니다. <b>?</b>에 알맞은 모양은 무엇인가요?',
          speechText: '규칙을 찾아 물음표에 알맞은 모양을 고르세요.',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: choices,
          answer: B.name,
          answerDisplay: B.name,
          hints: [
            '무조건 A-B가 반복되는 것이 아니에요! B가 몇 번씩 나오는지 잘 보세요.',
            '반복되는 한 마디는 (' + A.name + ', ' + B.name + ', ' + B.name + ') 3개예요!',
            '마지막 마디가 ' + A.name + ', ' + B.name + '까지 왔으므로 ?에는 ' + B.name + '가 한 번 더 와야 해요.'
          ],
          explanation: 'A-B-B 규칙이 반복되므로 ? 자리는 ' + B.name + '입니다.',
          parentTip: 'A-B-B 패턴을 A-B로 착각하는 대표 오개념입니다. 3개씩 끊어 묶어 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_5_v1_misc_chart_dir_swap',
      lessonIds: ['1-2-u5-l4'],
      level: 1,
      misconception: true,
      misconceptionCode: 'CHART_DIR_SWAP',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const row = rng.int(2, 7);
        const col = rng.int(2, 8);
        const c = row * 10 + col;
        const ans = c + 10;
        const wrongSwap = c + 1;
        const choices = H.buildNumChoices(rng, ans, [wrongSwap, c - 10, c + 11], { min: 1, max: 100 });
        return {
          fp: 'u12_5_v1_cds_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l4',
          prompt: '100 수 배열표 조각입니다. ' + H.withJosa(name, '이/가') + ' 아래로 한 칸 내려가면 1 커진다고 생각해 <b>' + wrongSwap + '</b>이라고 틀렸습니다. <b>?</b>에 알맞은 수는 얼마인가요?',
          speechText: '100 수 배열표 조각에서 ' + c + '의 바로 아래 칸에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'chart-puzzle',
            title: '100 수 배열표 조각',
            cells: [
              [c - 1, { val: c, highlight: true }, c + 1],
              [null, '?', null]
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '수 배열표에서 오른쪽으로 1칸 가면 1 커지고, 아래로 1칸 가면 10 커져요!',
            c + '의 바로 아래 칸이므로 10만큼 더 큰 수예요.',
            c + ' + 10 = ' + ans + '이에요.'
          ],
          explanation: '수 배열표에서 아래로 1칸 이동하면 10 커지므로 ' + c + ' + 10 = ' + ans + '입니다.',
          parentTip: '가로(+1)와 세로(+10) 규칙을 거꾸로 적용하는 오개념을 수 배열표 조각으로 교정해 주세요.'
        };
      }
    },

    /* ==================== Lv.2 유형변형 (4종) ==================== */
    {
      id: 'u12_5_v2_misc_broken_cell',
      lessonIds: ['1-2-u5-l1', '1-2-u5-l2'],
      level: 2,
      misconception: true,
      misconceptionCode: 'PAT_BROKEN_CELL_MISS',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const pair = rng.shuffle(SHAPES).slice(0, 2);
        const A = pair[0], B = pair[1];
        // A B A B A B A B -> break index 4, 5, or 6 (1-indexed: 5, 6, 7)
        const breakIdx = rng.pick([4, 5, 6]);
        const items = [];
        for (let i = 0; i < 8; i++) {
          let s = (i % 2 === 0) ? A : B;
          if (i === breakIdx) s = (i % 2 === 0) ? B : A;
          items.push(s);
        }
        const pos = breakIdx + 1;
        const choices = H.buildNumChoices(rng, pos, [pos - 1, pos + 1, 2], { min: 1, max: 8, unit: '번째' });
        return {
          fp: 'u12_5_v2_bc_' + A.shape + '_' + breakIdx,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l2',
          prompt: '규칙에 어긋난 모양이 <b>딱 1개</b> 숨어 있습니다. 왼쪽에서 <b>몇 번째</b> 칸이 규칙에 어긋났나요?',
          speechText: '규칙에 어긋난 모양은 왼쪽에서 몇 번째 칸인가요?',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: choices,
          answer: pos + '번째',
          answerDisplay: pos + '번째',
          hints: [
            '앞쪽부터 규칙을 보면 ' + A.name + '와 ' + B.name + '가 번갈아 나와요.',
            '앞쪽만 보지 말고 끝까지 하나씩 짚어 확인해 보세요.',
            '왼쪽에서 ' + pos + '번째 칸이 규칙과 다르게 놓여 있어요!'
          ],
          explanation: A.name + ', ' + B.name + '가 번갈아 나와야 하는데 왼쪽에서 ' + pos + '번째 칸이 어긋났습니다.',
          parentTip: '앞부분만 보고 규칙을 단정 짓지 않고 끝까지 검증하는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u12_5_v2_misc_chart_diag',
      lessonIds: ['1-2-u5-l4'],
      level: 2,
      misconception: true,
      misconceptionCode: 'CHART_DIAG_AS_10',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const row = rng.int(1, 6);
        const col = rng.int(1, 6);
        const start = row * 10 + col;
        const ans = start + 22; // +11 twice
        const wrong10 = start + 20;
        const choices = H.buildNumChoices(rng, ans, [wrong10, start + 18, start + 12], { min: 11, max: 100 });
        return {
          fp: 'u12_5_v2_cd_' + start,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l4',
          prompt: '100 수 배열표에서 오른쪽 아래 대각선 방향 조각입니다. ' + H.withJosa(name, '이/가') + ' 10씩 커진다고 생각해 <b>' + wrong10 + '</b>이라고 틀렸습니다. <b>★</b>에 알맞은 수는 얼마인가요?',
          speechText: '100 수 배열표의 대각선 조각에서 별에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'chart-puzzle',
            title: '대각선 규칙 조각',
            cells: [
              [{ val: start, highlight: true }, null, null],
              [null, start + 11, null],
              [null, null, '★']
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '오른쪽 아래 대각선으로 한 칸 가면 아래로 10, 오른쪽으로 1 커져서 모두 11씩 커져요!',
            start + ' → ' + (start + 11) + ' (11 커짐)',
            (start + 11) + ' + 11 = ' + ans + '이에요.'
          ],
          explanation: '오른쪽 아래 대각선으로 1칸 이동할 때마다 11씩 커지므로 ' + (start + 11) + ' + 11 = ' + ans + '입니다.',
          parentTip: '대각선 이동을 +10으로 착각하지 않도록 "아래로 +10, 오른쪽으로 +1 = +11"로 나누어 설명해 주세요.'
        };
      }
    },
    {
      id: 'u12_5_v2_misc_compound_pat',
      lessonIds: ['1-2-u5-l2', '1-2-u5-l5'],
      level: 2,
      misconception: true,
      misconceptionCode: 'COMPOUND_PAT_ONE_SIDE',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        // Shape alternates (circle, square), Color repeats (red, blue, green) -> at idx 6: shape=circle, color=red; at idx 7: shape=square, color=blue
        const idx = rng.pick([5, 6, 7]);
        const shapes = ['circle', 'square'];
        const shapeNames = { circle: '동그라미', square: '네모' };
        const cols = [
          { hex: '#EF4444', name: '빨간' },
          { hex: '#3B82F6', name: '파란' },
          { hex: '#10B981', name: '초록' }
        ];
        const items = [];
        for (let i = 0; i <= idx; i++) {
          if (i === idx) items.push({ blank: true, mark: '?' });
          else items.push({ shape: shapes[i % 2], color: cols[i % 3].hex });
        }
        const ansShape = shapeNames[shapes[idx % 2]];
        const ansCol = cols[idx % 3].name;
        const ans = ansCol + ' ' + ansShape;
        const wrongShapeOnly = cols[(idx + 1) % 3].name + ' ' + ansShape;
        const wrongColOnly = ansCol + ' ' + shapeNames[shapes[(idx + 1) % 2]];
        const wrongBoth = cols[(idx + 2) % 3].name + ' ' + shapeNames[shapes[(idx + 1) % 2]];
        const choices = H.buildConceptChoices(rng, ans, [wrongShapeOnly, wrongColOnly, wrongBoth]);
        return {
          fp: 'u12_5_v2_cp_' + idx,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l5',
          prompt: H.withJosa(name, '이/가') + ' 모양 규칙만 보고 색깔 규칙을 놓쳐 틀렸습니다. 모양과 색깔 규칙을 <b>모두</b> 맞춘 <b>?</b>의 모양은 무엇인가요?',
          speechText: '모양과 색깔 규칙을 모두 따랐을 때 물음표에 알맞은 것은 무엇인가요?',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '모양은 (동그라미, 네모)가 2개씩 반복돼요.',
            '색깔은 (빨간, 파란, 초록)이 3개씩 반복돼요.',
            '두 규칙을 함께 적용하면 ' + ans + '이에요!'
          ],
          explanation: '모양(2개 반복)은 ' + ansShape + ', 색깔(3개 반복)은 ' + ansCol + '이므로 ' + ans + '입니다.',
          parentTip: '모양 규칙과 색깔 규칙을 따로따로 찾은 뒤 마지막에 합치는 전략을 알려 주세요.'
        };
      }
    },
    {
      id: 'u12_5_v2_backward_skip_pat',
      lessonIds: ['1-2-u5-l3', '1-2-u5-l4'],
      level: 2,
      patternType: 'blank-shift',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const step = rng.pick([2, 3, 5, 10]);
        const start = rng.int(55, 85);
        const seq = [start, start - step, start - step * 2, start - step * 3, start - step * 4];
        const blankIdx = rng.int(1, 3);
        const ans = seq[blankIdx];
        const cells = seq.map(function (v, i) { return i === blankIdx ? null : v; });
        const choices = H.buildNumChoices(rng, ans, [ans + step, ans - 1, ans + 1], { min: 1, max: 99 });
        return {
          fp: 'u12_5_v2_bsp_' + step + '_' + start + '_' + blankIdx,
          lessonId: (ctx && ctx.lessonId) || '1-2-u5-l3',
          prompt: '규칙에 따라 작아지는 수 배열입니다. 빈칸에 알맞은 수는 얼마인가요?',
          speechText: '규칙에 따라 작아지는 수 배열의 빈칸에 알맞은 수는 얼마인가요?',
          visual: { type: 'number-strip', cells: cells },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '수가 오른쪽으로 갈수록 ' + step + '씩 작아지고 있어요.',
            seq[blankIdx - 1] + '에서 ' + step + '을 빼 보세요.',
            seq[blankIdx - 1] + ' − ' + step + ' = ' + ans + '이에요.'
          ],
          explanation: step + '씩 작아지는 규칙이므로 빈칸은 ' + ans + '입니다.',
          parentTip: '커지는 규칙뿐 아니라 거꾸로 작아지는 수 규칙도 함께 연습해 보세요.'
        };
      }
    }
  ]);
})(window);
