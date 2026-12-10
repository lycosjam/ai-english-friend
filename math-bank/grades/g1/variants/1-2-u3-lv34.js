/* =========================================================
   js/variants/1-2-u3-lv34.js · 1학년 2학기 3단원 [모양과 시각] 변형·오개념 Lv.3~4 (5종)
   - 선행 금지: 정각·30분 외 몇 시 몇 분 금지, 변·꼭짓점·삼각형·사각형·원 용어 금지(네모·세모·동그라미만)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('1-2-u3', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u12_3_v3_clock_schedule_order',
      lessonIds: ['1-2-u3-l6'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const h1 = rng.int(1, 5);
        const h2 = h1 + 1;
        const items = rng.shuffle([
          { label: '책 읽기', h: h1, m: 0, rank: 1 },
          { label: '간식 먹기', h: h1, m: 30, rank: 2 },
          { label: '줄넘기', h: h2, m: 30, rank: 3 }
        ]);
        const askSecond = rng.bool();
        const target = items.find(function (it) { return it.rank === (askSecond ? 2 : 1); });
        const choices = H.buildConceptChoices(rng, target.label, items.filter(function (it) { return it.label !== target.label; }).map(function (it) { return it.label; }), ['모두 같다']);
        return {
          fp: 'u12_3_v3_cso_' + h1 + '_' + (askSecond ? '2' : '1'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l6',
          prompt: H.withJosa(name, '이/가') + ' 오후에 한 일과 시각입니다. <b>' + (askSecond ? '두 번째로' : '가장 먼저') + '</b> 한 일은 무엇인가요?',
          speechText: H.withJosa(name, '이/가') + ' 오후에 한 일 중에서 ' + (askSecond ? '두 번째로' : '가장 먼저') + ' 한 일은 무엇인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: items.map(function (it) {
              return { label: it.label, visual: { type: 'clock-diag', h: it.h, m: it.m, mode: 'normal' } };
            })
          },
          inputType: 'choice',
          choices: choices,
          answer: target.label,
          answerDisplay: target.label,
          hints: [
            '세 시계의 시각을 각각 읽어 아래에 적어 보세요.',
            h1 + '시 → ' + h1 + '시 30분 → ' + h2 + '시 30분 순서예요.',
            (askSecond ? '두 번째로' : '가장 먼저') + ' 한 일은 ' + target.label + '이에요.'
          ],
          explanation: '이른 시각부터 차례로 책 읽기(' + h1 + '시), 간식 먹기(' + h1 + '시 30분), 줄넘기(' + h2 + '시 30분)이므로 답은 ' + target.label + '입니다.',
          parentTip: '세 시계를 모두 읽은 뒤 이른 시각부터 번호를 매겨 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_3_v3_geoboard_cut_shape',
      lessonIds: ['1-2-u3-l2', '1-2-u3-l3'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const scenarios = [
          {
            poly: [[1, 1], [4, 1], [4, 3], [1, 3]],
            line: { from: [1, 1], to: [4, 3] },
            ans: '세모 모양 2개',
            wrongs: ['네모 모양 2개', '세모 모양 1개, 네모 모양 1개', '동그라미 모양 2개']
          },
          {
            poly: [[1, 1], [4, 1], [4, 3], [1, 3]],
            line: { from: [2, 1], to: [2, 3] },
            ans: '네모 모양 2개',
            wrongs: ['세모 모양 2개', '세모 모양 1개, 네모 모양 1개', '네모 모양 3개']
          },
          {
            poly: [[2, 0], [4, 3], [0, 3]],
            line: { from: [2, 0], to: [2, 3] },
            ans: '세모 모양 2개',
            wrongs: ['네모 모양 2개', '세모 모양 1개, 네모 모양 1개', '세모 모양 3개']
          }
        ];
        const sc = rng.pick(scenarios);
        const choices = H.buildConceptChoices(rng, sc.ans, sc.wrongs);
        return {
          fp: 'u12_3_v3_gcs_' + sc.line.from.join('') + '_' + sc.line.to.join(''),
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l3',
          prompt: '색종이 모양을 빨간 점선을 따라 한 번 자르면 어떤 모양이 만들어지나요?',
          speechText: '색종이 모양을 빨간 점선을 따라 한 번 자르면 어떤 모양이 만들어지나요?',
          visual: {
            type: 'geoboard-dots',
            cols: 5,
            rows: 5,
            polygons: [{ points: sc.poly, stroke: '#3B82F6' }],
            lines: [{ from: sc.line.from, to: sc.line.to, dashed: true, color: '#EF4444' }]
          },
          inputType: 'choice',
          choices: choices,
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '빨간 점선의 왼쪽(또는 위쪽) 조각과 오른쪽(또는 아래쪽) 조각을 따로 살펴보세요.',
            '각 조각이 뾰족한 부분이 3개인 세모인지, 4개인 네모인지 확인해요.',
            '잘라진 두 조각은 ' + sc.ans + '예요.'
          ],
          explanation: '점선을 따라 자르면 ' + sc.ans + '가 만들어집니다.',
          parentTip: '네모 색종이를 대각선으로 자르면 세모 2개, 세로로 자르면 네모 2개가 됨을 직접 접어 보여 주세요.'
        };
      }
    },
    {
      id: 'u12_3_v3_clock_1hour_before_after',
      lessonIds: ['1-2-u3-l6'],
      level: 3,
      patternType: 'reverse-word',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const h = rng.int(3, 10);
        const isHalf = rng.bool();
        const m = isHalf ? 30 : 0;
        const askBefore = rng.bool();
        const ansH = askBefore ? h - 1 : h + 1;
        const ans = isHalf ? (ansH + '시 30분') : (ansH + '시');
        const wrongOpp = isHalf ? ((askBefore ? h + 1 : h - 1) + '시 30분') : ((askBefore ? h + 1 : h - 1) + '시');
        const choices = H.buildConceptChoices(rng, ans, [wrongOpp, h + (isHalf ? '시' : '시 30분'), ansH + (isHalf ? '시' : '시 30분')]);
        return {
          fp: 'u12_3_v3_ba_' + h + '_' + m + '_' + (askBefore ? 'B' : 'A'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l6',
          prompt: H.withJosa(name, '이/가') + ' 시계를 본 시각은 그림과 같습니다. 이보다 <b>1시간 ' + (askBefore ? '전' : '뒤') + '</b>의 시각은 몇 시 몇 분인가요?',
          speechText: '시계가 가리키는 시각보다 1시간 ' + (askBefore ? '전' : '뒤') + '은 몇 시 몇 분인가요?',
          visual: { type: 'clock-diag', h: h, m: m, mode: 'normal' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '지금 시계는 ' + (isHalf ? (h + '시 30분') : (h + '시')) + '을 가리키고 있어요.',
            '1시간 ' + (askBefore ? '전' : '뒤') + '이면 분은 그대로이고 시만 1만큼 ' + (askBefore ? '작아져요' : '커져요') + '.',
            '따라서 ' + ans + '이에요.'
          ],
          explanation: (isHalf ? (h + '시 30분') : (h + '시')) + '의 1시간 ' + (askBefore ? '전' : '뒤') + '은 ' + ans + '입니다.',
          parentTip: '"전"과 "뒤"의 방향을 헷갈리지 않도록 시계 바늘을 앞뒤로 돌려 보며 익혀 주세요.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u12_3_v4_clock_clue_infer',
      lessonIds: ['1-2-u3-l5', '1-2-u3-l6'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const h = rng.int(2, 9);
        const ans = h + '시 30분';
        const choices = H.buildConceptChoices(rng, ans, [(h + 1) + '시 30분', h + '시', (h + 1) + '시']);
        return {
          fp: 'u12_3_v4_cci_' + h,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l6',
          prompt: '조건 카드를 모두 만족하는 시각은 몇 시 몇 분인가요?',
          speechText: '긴바늘이 6을 가리키고 짧은바늘이 ' + h + '과 ' + (h + 1) + ' 사이에 있는 시각은 몇 시 몇 분인가요?',
          visual: {
            type: 'clue-box',
            title: '비밀 시각 찾기',
            clues: [
              '긴바늘이 숫자 <b>6</b>을 가리키고 있어요.',
              '짧은바늘은 <b>' + h + '</b>과 <b>' + (h + 1) + '</b> 한가운데에 있어요.',
              '<b>' + h + '시</b>보다 30분 늦은 시각이에요.'
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '긴바늘이 6을 가리키므로 몇 시 30분이에요.',
            '짧은바늘이 ' + h + '과 ' + (h + 1) + ' 사이에 있으므로 ' + h + '시 30분이에요.',
            '따라서 답은 ' + ans + '이에요.'
          ],
          explanation: '긴바늘이 6(30분), 짧은바늘이 ' + h + '과 ' + (h + 1) + ' 사이이므로 ' + ans + '입니다.',
          parentTip: '시계 그림 없이 바늘 위치 설명만으로 시각을 머릿속에 그려 보는 심화 훈련입니다.'
        };
      }
    },
    {
      id: 'u12_3_v4_shape_riddle_count',
      lessonIds: ['1-2-u3-l2', '1-2-u3-l3'],
      level: 4,
      patternType: 'case-count',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const scenarios = [
          {
            poly: [[1, 1], [3, 1], [3, 3], [1, 3]],
            lines: [{ from: [2, 1], to: [2, 3], dashed: false, color: '#2563EB' }],
            shape: '네모',
            ans: 3,
            desc: '작은 네모 2개 + 합친 큰 네모 1개 = 3개'
          },
          {
            poly: [[2, 0], [4, 3], [0, 3]],
            lines: [{ from: [2, 0], to: [2, 3], dashed: false, color: '#2563EB' }],
            shape: '세모',
            ans: 3,
            desc: '작은 세모 2개 + 합친 큰 세모 1개 = 3개'
          },
          {
            poly: [[0, 1], [3, 1], [3, 3], [0, 3]],
            lines: [
              { from: [1, 1], to: [1, 3], dashed: false, color: '#2563EB' },
              { from: [2, 1], to: [2, 3], dashed: false, color: '#2563EB' }
            ],
            shape: '네모',
            ans: 6,
            desc: '1칸짜리 3개 + 2칸짜리 2개 + 3칸짜리 1개 = 6개'
          }
        ];
        const sc = rng.pick(scenarios);
        const choices = H.buildNumChoices(rng, sc.ans, [sc.ans - 1, sc.ans === 6 ? 3 : 2, sc.ans + 1], { min: 1, max: 8, unit: '개' });
        return {
          fp: 'u12_3_v4_src_' + sc.shape + '_' + sc.ans,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l3',
          prompt: '그림에서 찾을 수 있는 크고 작은 <b>' + sc.shape + ' 모양</b>은 모두 몇 개인가요?',
          speechText: '그림에서 찾을 수 있는 크고 작은 ' + sc.shape + ' 모양은 모두 몇 개인가요?',
          visual: {
            type: 'geoboard-dots',
            cols: 5,
            rows: 5,
            polygons: [{ points: sc.poly, stroke: '#2563EB' }],
            lines: sc.lines
          },
          inputType: 'choice',
          choices: choices,
          answer: sc.ans + '개',
          answerDisplay: sc.ans + '개',
          hints: [
            '작은 조각 하나짜리 ' + sc.shape + ' 모양만 세면 안 돼요!',
            '조각을 두 개 또는 전체를 합쳐 만든 큰 ' + sc.shape + ' 모양도 함께 세어 보세요.',
            sc.desc + '예요.'
          ],
          explanation: sc.desc + '이므로 모두 ' + sc.ans + '개입니다.',
          parentTip: '작은 조각을 합쳐서 생기는 큰 모양을 빠뜨리지 않도록 크기별로 나누어 세게 해 주세요.'
        };
      }
    }
  ]);
})(window);
