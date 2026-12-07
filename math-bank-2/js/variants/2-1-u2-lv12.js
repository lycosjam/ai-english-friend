/* =========================================================
   js/variants/2-1-u2-lv12.js · 2학년 1학기 2단원 [여러 가지 도형] 변형·오개념 Lv.1~2 (8종)
   - 선행 금지: 직각, 정사각형, 직사각형, 오각형, 육각형 용어 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('2-1-u2', [
    /* ==================== Lv.1 기본변형 (4종) ==================== */
    {
      id: 'u21_2_v1_repr_parts_count',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l3'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const isTri = rng.bool();
        const kind = isTri ? (rng.bool() ? 'triangle' : 'triangle-tilt') : (rng.bool() ? 'quad' : 'quad-tilt');
        const askSum = rng.bool();
        const sideCnt = isTri ? 3 : 4;
        const ans = askSum ? sideCnt * 2 : sideCnt;
        const choices = H.buildNumChoices(rng, ans, [isTri ? 4 : 3, sideCnt * 2 + (askSum ? 1 : 0), Math.max(1, ans - 1)], { min: 1, max: 10, unit: '개' });
        return {
          fp: 'u21_2_v1_pc_' + kind + '_' + (askSum ? 'S' : 'V'),
          lessonId: (ctx && ctx.lessonId) || (isTri ? '2-1-u2-l2' : '2-1-u2-l3'),
          prompt: askSum
            ? '그림의 도형에서 <b>변의 수와 꼭짓점의 수의 합</b>은 모두 몇 개인가요?'
            : '그림의 도형에서 <b>꼭짓점</b>은 모두 몇 개인가요?',
          speechText: askSum
            ? '그림의 도형에서 변의 수와 꼭짓점의 수를 더하면 모두 몇 개인가요?'
            : '그림의 도형에서 꼭짓점은 모두 몇 개인가요?',
          visual: { type: 'shape-gallery', items: [{ label: '가', kind: kind, showParts: true }] },
          inputType: 'choice',
          choices: choices,
          answer: ans + '개',
          answerDisplay: ans + '개',
          hints: [
            '이 도형은 ' + (isTri ? '삼각형' : '사각형') + '이에요.',
            (isTri ? '삼각형' : '사각형') + '은 변이 ' + sideCnt + '개, 꼭짓점이 ' + sideCnt + '개예요.',
            askSum ? (sideCnt + ' + ' + sideCnt + ' = ' + ans + '개예요.') : ('꼭짓점은 모두 ' + ans + '개예요.')
          ],
          explanation: (isTri ? '삼각형' : '사각형') + '은 변 ' + sideCnt + '개, 꼭짓점 ' + sideCnt + '개이므로 답은 ' + ans + '개입니다.',
          parentTip: '삼각형은 변 3·꼭짓점 3, 사각형은 변 4·꼭짓점 4로 서로 개수가 같음을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_v1_repr_tangram_piece',
      lessonIds: ['2-1-u2-l4'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const scenarios = [
          { hl: ['①', '②', '③', '⑤', '⑥'], ask: '삼각형', ans: 5 },
          { hl: ['④', '⑦'], ask: '사각형', ans: 2 },
          { hl: ['①', '②', '③', '④', '⑤', '⑥', '⑦'], ask: '전체 조각', ans: 7 }
        ];
        const sc = rng.pick(scenarios);
        const choices = H.buildNumChoices(rng, sc.ans, [sc.ans === 5 ? 4 : 3, sc.ans + 1, Math.max(1, sc.ans - 1)], { min: 1, max: 7, unit: '개' });
        return {
          fp: 'u21_2_v1_tg_' + sc.ask,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l4',
          prompt: '칠교판 7조각 중에서 <b>' + sc.ask + '</b>은 모두 몇 개인가요?',
          speechText: '칠교판 7조각 중에서 ' + sc.ask + '은 모두 몇 개인가요?',
          visual: { type: 'tangram-7', highlight: sc.hl },
          inputType: 'choice',
          choices: choices,
          answer: sc.ans + '개',
          answerDisplay: sc.ans + '개',
          hints: [
            '칠교판은 삼각형과 사각형 조각으로만 이루어져 있어요.',
            '진하게 표시된 조각의 번호를 하나씩 세어 보세요.',
            sc.ask + '은 모두 ' + sc.ans + '개예요.'
          ],
          explanation: '칠교판에는 삼각형 5조각(①②③⑤⑥)과 사각형 2조각(④⑦)이 있어 ' + sc.ask + '은 ' + sc.ans + '개입니다.',
          parentTip: '칠교판의 ⑦번 조각(기울어진 사각형)도 변이 4개인 사각형임을 함께 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_v1_misc_oval_circle',
      lessonIds: ['2-1-u2-l1'],
      level: 1,
      misconception: true,
      misconceptionCode: 'OVAL_SEMICIRCLE_AS_CIRCLE',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const items = rng.shuffle([
          { kind: 'circle', ok: true },
          { kind: 'oval', ok: false },
          { kind: 'semicircle', ok: false },
          { kind: 'open-circle', ok: false }
        ]).map(function (it, i) {
          return { label: ['㉠', '㉡', '㉢', '㉣'][i], kind: it.kind, ok: it.ok };
        });
        const ans = items.find(function (it) { return it.ok; }).label;
        const choices = H.buildConceptChoices(rng, ans, items.filter(function (it) { return !it.ok; }).map(function (it) { return it.label; }));
        return {
          fp: 'u21_2_v1_oc_' + ans + '_' + items[0].kind,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l1',
          prompt: H.withJosa(name, '이/가') + ' 둥근 선이 있다고 길쭉한 모양이나 끊어진 모양까지 원이라고 골라 틀렸습니다. <b>진짜 원</b>은 어느 것인가요?',
          speechText: '보기 도형 중에서 진짜 원은 어느 것인가요?',
          visual: { type: 'shape-gallery', items: items },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '원은 어느 쪽에서 보아도 똑같이 동그랗고, 선이 끊어지지 않고 닫혀 있어야 해요.',
            '길쭉하게 찌그러진 모양, 반쪽 모양, 선이 끊어진 모양은 원이 아니에요.',
            '진짜 원은 ' + ans + '이에요.'
          ],
          explanation: '어느 방향에서 보아도 똑같이 둥글고 닫혀 있는 원은 ' + ans + '뿐입니다.',
          parentTip: '타원이나 반원, 열린 곡선을 원으로 착각하는 대표 오개념을 반례와 비교해 교정해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_v1_misc_open_curved',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l3'],
      level: 1,
      misconception: true,
      misconceptionCode: 'OPEN_OR_CURVED_POLY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const isTri = rng.bool();
        const targetName = isTri ? '삼각형' : '사각형';
        const pool = isTri
          ? [
              { kind: 'triangle-tilt', ok: true },
              { kind: 'open-tri', ok: false },
              { kind: 'curved-tri', ok: false },
              { kind: 'quad', ok: false }
            ]
          : [
              { kind: 'quad-tilt', ok: true },
              { kind: 'open-quad', ok: false },
              { kind: 'curved-quad', ok: false },
              { kind: 'five-sides', ok: false }
            ];
        const items = rng.shuffle(pool).map(function (it, i) {
          return { label: ['㉠', '㉡', '㉢', '㉣'][i], kind: it.kind, ok: it.ok };
        });
        const ans = items.find(function (it) { return it.ok; }).label;
        const choices = H.buildConceptChoices(rng, ans, items.filter(function (it) { return !it.ok; }).map(function (it) { return it.label; }));
        return {
          fp: 'u21_2_v1_ocp_' + (isTri ? 'T' : 'Q') + '_' + ans + '_' + items[0].kind,
          lessonId: (ctx && ctx.lessonId) || (isTri ? '2-1-u2-l2' : '2-1-u2-l3'),
          prompt: '다음 도형 중에서 <b>' + targetName + '</b>을 바르게 찾은 것은 어느 것인가요?',
          speechText: '다음 도형 중에서 ' + targetName + '은 어느 것인가요?',
          visual: { type: 'shape-gallery', items: items },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            targetName + '은 곧은 선 ' + (isTri ? '3개' : '4개') + '로 둘러싸여 끊어진 곳이 없어야 해요.',
            '선이 끊어져 열려 있거나 굽은 선이 섞인 도형은 ' + targetName + '이 아니에요.',
            '기울어져 있어도 곧은 선으로 닫힌 ' + ans + '이 ' + targetName + '이에요!'
          ],
          explanation: '선이 끊어지지 않고 곧은 선 ' + (isTri ? '3개' : '4개') + '로 둘러싸인 ' + targetName + '은 ' + ans + '입니다.',
          parentTip: '열린 도형이나 굽은 선 도형을 걸러 내고, 기울어진 다각형을 인정하는 핵심 연습입니다.'
        };
      }
    },

    /* ==================== Lv.2 유형변형 (4종) ==================== */
    {
      id: 'u21_2_v2_misc_tilted_count',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l3'],
      level: 2,
      misconception: true,
      misconceptionCode: 'TILTED_POLY_REJECT',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const isTri = rng.bool();
        const targetName = isTri ? '삼각형' : '사각형';
        const items = isTri
          ? rng.shuffle([
              { kind: 'triangle' }, { kind: 'triangle-tilt' }, { kind: 'curved-tri' }, { kind: 'open-tri' }
            ])
          : rng.shuffle([
              { kind: 'quad' }, { kind: 'quad-tilt' }, { kind: 'curved-quad' }, { kind: 'five-sides' }
            ]);
        const labeled = items.map(function (it, i) { return { label: ['㉠', '㉡', '㉢', '㉣'][i], kind: it.kind }; });
        const choices = H.buildNumChoices(rng, 2, [1, 3, 4], { min: 1, max: 4, unit: '개' });
        return {
          fp: 'u21_2_v2_tc_' + (isTri ? 'T' : 'Q') + '_' + labeled[0].kind + '_' + labeled[1].kind,
          lessonId: (ctx && ctx.lessonId) || (isTri ? '2-1-u2-l2' : '2-1-u2-l3'),
          prompt: H.withJosa(name, '이/가') + ' 기울어진 도형은 빼고 세어 <b>' + targetName + '</b>이 1개라고 틀렸습니다. 그림에서 ' + targetName + '은 모두 몇 개인가요?',
          speechText: '그림에서 ' + targetName + '은 모두 몇 개인가요?',
          visual: { type: 'shape-gallery', items: labeled },
          inputType: 'choice',
          choices: choices,
          answer: '2개',
          answerDisplay: '2개',
          hints: [
            '도형이 기울어져 있어도 곧은 선 ' + (isTri ? '3개' : '4개') + '로 닫혀 있으면 ' + targetName + '이에요.',
            '굽은 선이 있거나 끊어진 도형, 변이 5개인 도형은 빼야 해요.',
            '바른 ' + targetName + '은 모두 2개예요.'
          ],
          explanation: '기울어진 도형까지 포함하면 ' + targetName + '은 모두 2개입니다.',
          parentTip: '회전된 삼각형·사각형도 변과 꼭짓점 수가 같으면 같은 도형임을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_v2_misc_hidden_cube',
      lessonIds: ['2-1-u2-l5', '2-1-u2-l6'],
      level: 2,
      misconception: true,
      misconceptionCode: 'HIDDEN_CUBE_OMIT',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const scenarios = [
          { grid: [[2, 1], [1, 1]], total: 5, visible: 4 },
          { grid: [[2, 2], [1, 1]], total: 6, visible: 4 },
          { grid: [[3, 1], [1, 1]], total: 6, visible: 4 },
          { grid: [[2, 1], [2, 1]], total: 6, visible: 5 }
        ];
        const sc = rng.pick(scenarios);
        const choices = H.buildNumChoices(rng, sc.total, [sc.visible, sc.total - 1, sc.total + 1], { min: 3, max: 9, unit: '개' });
        return {
          fp: 'u21_2_v2_hc_' + sc.grid.flat().join(''),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l5',
          prompt: H.withJosa(name, '이/가') + ' 눈에 보이는 쌓기나무만 세어 <b>' + sc.visible + '개</b>라고 틀렸습니다. 뒤에 숨은 1층 블록까지 모두 세면 쌓기나무는 몇 개인가요?',
          speechText: '숨어 있는 쌓기나무까지 모두 세면 몇 개인가요?',
          visual: { type: 'cube-stack-pos', grid: sc.grid, showDir: true },
          inputType: 'choice',
          choices: choices,
          answer: sc.total + '개',
          answerDisplay: sc.total + '개',
          hints: [
            '2층이나 3층에 쌓인 나무는 공중에 떠 있을 수 없어요! 아래 1층에 받치는 나무가 꼭 있어요.',
            '1층에 깔린 나무 수와 2층(3층)에 올라간 나무 수를 층별로 나누어 세어 보세요.',
            '모두 합하면 ' + sc.total + '개예요.'
          ],
          explanation: '보이지 않는 1층 받침 나무까지 층별로 세면 모두 ' + sc.total + '개입니다.',
          parentTip: '쌓기나무는 "1층 몇 개 + 2층 몇 개"처럼 층별로 나누어 세면 숨은 블록을 빠뜨리지 않습니다.'
        };
      }
    },
    {
      id: 'u21_2_v2_geoboard_point_pick',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l3'],
      level: 2,
      patternType: 'blank-shift',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const scenarios = [
          {
            shape: '삼각형',
            open: [[1, 3], [4, 3]],
            points: [{ pos: [2, 1], label: '㉠' }, { pos: [2, 3], label: '㉡' }, { pos: [3, 3], label: '㉢' }, { pos: [0, 3], label: '㉣' }],
            ans: '㉠'
          },
          {
            shape: '사각형',
            open: [[1, 1], [4, 1], [4, 3]],
            points: [{ pos: [1, 3], label: '㉠' }, { pos: [2, 1], label: '㉡' }, { pos: [4, 2], label: '㉢' }, { pos: [3, 1], label: '㉣' }],
            ans: '㉠'
          },
          {
            shape: '사각형',
            open: [[2, 0], [4, 2], [2, 4]],
            points: [{ pos: [0, 2], label: '㉠' }, { pos: [2, 2], label: '㉡' }, { pos: [3, 1], label: '㉢' }, { pos: [3, 3], label: '㉣' }],
            ans: '㉠'
          }
        ];
        const sc = rng.pick(scenarios);
        const choices = H.buildConceptChoices(rng, sc.ans, ['㉡', '㉢', '㉣']);
        return {
          fp: 'u21_2_v2_gp_' + sc.shape + '_' + sc.open[0].join(''),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
          prompt: '점판의 선과 점 하나를 곧은 선으로 이어 <b>' + sc.shape + '</b>을 완성하려고 합니다. 선택해야 할 점은 어느 것인가요?',
          speechText: '점판에서 ' + sc.shape + '을 완성하려면 어느 점을 골라야 할까요?',
          visual: {
            type: 'geoboard-dots',
            cols: 5,
            rows: 5,
            openPaths: [{ points: sc.open, color: '#2563EB' }],
            points: sc.points
          },
          inputType: 'choice',
          choices: choices,
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '이미 그어진 선 위에 있는 점을 고르면 새로운 꼭짓점이 생기지 않아요.',
            sc.shape + '은 꼭짓점이 ' + (sc.shape === '삼각형' ? '3개' : '4개') + '가 되어야 해요.',
            '점 ' + sc.ans + '과 이으면 ' + sc.shape + '이 완성돼요.'
          ],
          explanation: '점 ' + sc.ans + '을 이어야 곧은 변과 꼭짓점 수가 맞는 ' + sc.shape + '이 됩니다.',
          parentTip: '일직선 위의 점을 고르면 꼭짓점이 안 된다는 점을 점판으로 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_v2_misc_hidden_count',
      lessonIds: ['2-1-u2-l4'],
      level: 2,
      misconception: true,
      misconceptionCode: 'HIDDEN_COMPOSITE_OMIT',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const scenarios = [
          { pattern: 'tri-split-2', shape: '삼각형', small: 2, total: 3 },
          { pattern: 'quad-row-2', shape: '사각형', small: 2, total: 3 },
          { pattern: 'tri-split-3', shape: '삼각형', small: 3, total: 6 },
          { pattern: 'quad-row-3', shape: '사각형', small: 3, total: 6 }
        ];
        const sc = rng.pick(scenarios);
        const choices = H.buildNumChoices(rng, sc.total, [sc.small, sc.total - 1, sc.total + 1], { min: 1, max: 9, unit: '개' });
        return {
          fp: 'u21_2_v2_hco_' + sc.pattern,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l4',
          prompt: H.withJosa(name, '이/가') + ' 작은 조각만 세어 <b>' + sc.shape + '</b>이 ' + sc.small + '개라고 틀렸습니다. 크고 작은 ' + sc.shape + '은 모두 몇 개인가요?',
          speechText: '그림에서 찾을 수 있는 크고 작은 ' + sc.shape + '은 모두 몇 개인가요?',
          visual: { type: 'hidden-shapes', pattern: sc.pattern },
          inputType: 'choice',
          choices: choices,
          answer: sc.total + '개',
          answerDisplay: sc.total + '개',
          hints: [
            '1조각짜리 작은 ' + sc.shape + '은 ' + sc.small + '개예요.',
            '2조각이나 3조각을 합쳐서 만들어지는 큰 ' + sc.shape + '도 함께 세어야 해요!',
            '모두 합하면 ' + sc.total + '개예요.'
          ],
          explanation: '작은 조각과 여러 조각을 합친 큰 ' + sc.shape + '을 모두 세면 ' + sc.total + '개입니다.',
          parentTip: '1조각짜리, 2조각짜리, 전체짜리로 나누어 세면 숨은 도형을 빠뜨리지 않습니다.'
        };
      }
    }
  ]);
})(window);
