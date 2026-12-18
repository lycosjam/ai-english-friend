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

    /* ==================== Lv.2 유형변형 (1종) ==================== */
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
    }
  ]);
})(window);
