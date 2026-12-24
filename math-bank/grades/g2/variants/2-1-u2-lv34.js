/* =========================================================
   grades/g2/variants/2-1-u2-lv34.js · 2학년 1학기 2단원 [여러 가지 도형] 변형·오개념·PDF전용 Lv.3~4 (12종)
   - 공용 10종(Lv.3 4 + Lv.4 6) + PDF전용(paperOnly) 2종(Lv.3 서술형: 자전거 바퀴 까닭 · 쌓기나무 설명 쓰기)
   - 인과형 오개념 진단(선 3~4개인데 삼각형·사각형 아닌 까닭) + 점선 목표 칸 이동 + 3층 숨은 나무만 세기 + 차시 전용 Lv.4 3종
   - 선행 금지: 직각·정사각형·직사각형·평행사변형·사다리꼴·마름모·오각형·육각형·곱셈·나눗셈 기호 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  MathBank.helpers.registerVariants('2-1-u2', [
    /* ==================== Lv.3 응용변형·오개념·PDF전용 (6종) ==================== */
    {
      id: 'u21_2_v3_misc_not_poly_reason',
      lessonIds: ['2-1-u2-l1', '2-1-u2-l2'],
      level: 3,
      family: 'f_find_tri',
      misconception: true,
      misconceptionCode: 'POLY_DEF_COUNTEREXAMPLE',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { fp: 'otri', lid: '2-1-u2-l1', name: '삼각형', kind: 'open-tri', ans: '선이 끊어져 열려 있어서', wrongs: ['곧은 선이 4개여서', '크기가 너무 작아서', '도형이 기울어져 있어서'], exp: '삼각형은 곧은 선 3개로 빈틈없이 둘러싸여 있어야 하는데, 그림은 끊어진 곳이 있어 삼각형이 아닙니다.' },
          { fp: 'ctri', lid: '2-1-u2-l1', name: '삼각형', kind: 'curved-tri', ans: '굽은 선이 섞여 있어서', wrongs: ['선이 끊어져 열려 있어서', '꼭짓점이 4개여서', '색깔이 연해서'], exp: '삼각형은 모두 곧은 선으로만 이루어져야 하는데, 아래쪽에 굽은 선이 있어 삼각형이 아닙니다.' },
          { fp: 'oquad', lid: '2-1-u2-l2', name: '사각형', kind: 'open-quad', ans: '선이 끊어져 열려 있어서', wrongs: ['굽은 선이 섞여 있어서', '변이 3개뿐이어서', '모양이 길쭉해서'], exp: '사각형은 곧은 선 4개로 빈틈없이 둘러싸여 있어야 하는데, 열려 있는 부분이 있어 사각형이 아닙니다.' },
          { fp: 'cquad', lid: '2-1-u2-l2', name: '사각형', kind: 'curved-quad', ans: '굽은 선이 섞여 있어서', wrongs: ['선이 끊어져 열려 있어서', '변이 5개여서', '꼭짓점이 뾰족해서'], exp: '사각형은 4개의 변이 모두 곧은 선이어야 하는데, 굽은 선이 섞여 있어 사각형이 아닙니다.' }
        ];
        const lFilter = ctx && ctx.lessonId;
        const pool = lFilter ? cases.filter(function (c) { return c.lid === lFilter; }) : cases;
        const sc = rng.pick(pool.length ? pool : cases);
        return {
          fp: 'u21_2_v3_npr_' + sc.fp,
          lessonId: lFilter || sc.lid,
          prompt: '그림의 도형은 <b>' + ko.w(sc.name, '이/가') + ' 아닙니다</b>. ' + ko.w(sc.name, '이/가') + ' 아닌 가장 알맞은 까닭을 고르세요.',
          visual: { type: 'shape-gallery', items: [{ label: '주어진 도형', kind: sc.kind, color: '#EC4899' }] },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [ko.w(sc.name, '이/가') + ' 되려면 모두 곧은 선이고 빈틈없이 둘러싸여 있어야 해요.', '그림을 자세히 보면 ‘' + sc.ans + '’ ' + ko.w(sc.name, '이/가') + ' 아니에요.'],
          explanation: sc.exp,
          parentTip: '반례를 보고 “왜 삼각형/사각형이 아닌지” 정의 조건(곧은 선 · 닫힘)으로 설명하는 핵심 개념 문항입니다.'
        };
      }
    },
    {
      id: 'u21_2_v3_tangram_subset_sides',
      lessonIds: ['2-1-u2-l4', '2-1-u2-l7'],
      level: 3,
      family: 'f_tangram_compose',
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const pieceMap = [
          { n: '①', s: 3 }, { n: '②', s: 3 }, { n: '③', s: 3 },
          { n: '④', s: 4 }, { n: '⑤', s: 3 }, { n: '⑥', s: 3 }, { n: '⑦', s: 4 }
        ];
        const pickCnt = rng.pick([3, 4]);
        const picked = rng.shuffle(pieceMap.slice()).slice(0, pickCnt);
        const hl = picked.map(function (p) { return p.n; });
        const total = picked.reduce(function (acc, p) { return acc + p.s; }, 0);
        return {
          fp: 'u21_2_v3_tss_' + hl.slice().sort().join(''),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l4',
          prompt: '칠교판에서 색이 진하게 표시된 <b>' + hl.join(', ') + ' 조각</b>을 따로 떼어 놓았습니다. 이 ' + pickCnt + '조각의 <b>변의 수의 합</b>은 모두 몇 개인가요?',
          visual: { type: 'tangram-7', highlight: hl },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(total),
          answerDisplay: total + '개',
          hints: [
            '삼각형 조각(①, ②, ③, ⑤, ⑥)은 변이 3개, 사각형 조각(④, ⑦)은 변이 4개예요.',
            picked.map(function (p) { return p.s; }).join(' + ') + ' = ' + total + '개예요.'
          ],
          explanation: picked.map(function (p) { return p.n + '(' + p.s + '개)'; }).join(' + ') + ' = ' + total + '개입니다.',
          parentTip: '고른 조각마다 삼각형(3)인지 사각형(4)인지 먼저 적은 뒤 차례대로 더하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_v3_compare_cubes_pair',
      lessonIds: ['2-1-u2-l6', '2-1-u2-l7'],
      level: 3,
      family: 'f_cube_hidden',
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const pairs = [
          { fp: 'p1', gA: [[2, 1], [1, 1]], cA: 5, gB: [[2, 2], [2, 1]], cB: 7 },
          { fp: 'p2', gA: [[3, 1], [2, 1]], cA: 7, gB: [[2, 2], [1, 1]], cB: 6 },
          { fp: 'p3', gA: [[2, 1, 2]], cA: 5, gB: [[2, 1], [1, 1]], cB: 5 },
          { fp: 'p4', gA: [[2, 2], [1, 0]], cA: 5, gB: [[3, 2], [1, 1]], cB: 7 }
        ];
        const sc = rng.pick(pairs);
        let ans;
        if (sc.cA === sc.cB) ans = '가와 나가 똑같다';
        else if (sc.cA > sc.cB) ans = '가가 ' + (sc.cA - sc.cB) + '개 더 많다';
        else ans = '나가 ' + (sc.cB - sc.cA) + '개 더 많다';
        return {
          fp: 'u21_2_v3_ccp_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l6',
          prompt: '<b>가</b>와 <b>나</b> 모양에 쓰인 쌓기나무의 개수를 바르게 비교한 것을 고르세요.',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '가', visual: { type: 'cube-stack-pos', grid: sc.gA, showDir: false } },
              { label: '나', visual: { type: 'cube-stack-pos', grid: sc.gB, showDir: false } }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '가와 나가 똑같다',
            '가가 1개 더 많다',
            '나가 1개 더 많다',
            '가가 2개 더 많다',
            '나가 2개 더 많다'
          ]),
          answer: ans,
          answerDisplay: ans + ' (가 ' + sc.cA + '개 / 나 ' + sc.cB + '개)',
          hints: ['가에는 ' + sc.cA + '개, 나에는 ' + sc.cB + '개가 쓰였어요.', '두 개수를 비교하면 ‘' + ans + '’예요.'],
          explanation: '가는 ' + sc.cA + '개, 나는 ' + sc.cB + '개이므로 ‘' + ans + '’' + ko.j(ans, '이/가') + ' 바릅니다.',
          parentTip: '모양이 달라 보여도 숨은 1층 나무까지 각각 정확히 센 뒤 개수를 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_v3_cube_which_block_move',
      lessonIds: ['2-1-u2-l5', '2-1-u2-l6'],
      level: 3,
      family: 'f_cube_transform',
      patternType: 'condition-filter',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'g1',
            grid: [[2, 1, 1]],
            labels: [{ r: 0, c: 0, z: 1, text: '㉠' }, { r: 0, c: 1, z: 0, text: '㉡' }, { r: 0, c: 2, z: 0, text: '㉢' }],
            ghostAt: [{ r: 0, c: 2, z: 1, text: '?' }],
            desc: '3개 나란히, 맨 오른쪽 위 1개',
            ans: '㉠',
            exp: '1층의 ㉡·㉢을 옮기면 1층 3개 나란히 모양이 무너지므로, 맨 왼쪽 2층의 ㉠을 점선(?) 자리로 옮겨야 합니다.'
          },
          {
            fp: 'g2',
            grid: [[1, 1, 1], [1, 0, 0]],
            labels: [{ r: 1, c: 0, z: 0, text: '㉠' }, { r: 0, c: 1, z: 0, text: '㉡' }, { r: 0, c: 2, z: 0, text: '㉢' }],
            ghostAt: [{ r: 0, c: 1, z: 1, text: '?' }],
            desc: '3개 나란히, 가운데 위 1개',
            ans: '㉠',
            exp: '맨 왼쪽 앞에 튀어나온 ㉠을 가운데 위 점선(?) 자리로 옮기면 목표 모양이 완성됩니다.'
          },
          {
            fp: 'g3',
            grid: [[1, 2, 1]],
            labels: [{ r: 0, c: 0, z: 0, text: '㉠' }, { r: 0, c: 1, z: 1, text: '㉡' }, { r: 0, c: 2, z: 0, text: '㉢' }],
            ghostAt: [{ r: 1, c: 0, z: 0, text: '?' }],
            desc: '3개 나란히, 맨 왼쪽 앞 1개',
            ans: '㉡',
            exp: '1층 3개는 그대로 두고 가운데 2층의 ㉡을 맨 왼쪽 앞 점선(?) 자리로 옮겨야 합니다.'
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_2_v3_cwbm_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l5',
          prompt: '쌓기나무 <b>1개</b>를 점선(<b>?</b>) 자리로 옮겨 <b>“' + sc.desc + '”</b> 모양을 만들려고 합니다. 어느 쌓기나무를 옮겨야 할까요?',
          visual: {
            type: 'cube-labeled-pos',
            grid: sc.grid,
            labels: sc.labels,
            ghostAt: sc.ghostAt,
            showDir: true
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.ans, ['㉠', '㉡', '㉢', '없음']),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['목표 모양에서도 그대로 남아 있어야 하는 1층 나무 3개를 먼저 빼고 생각해 보세요.', '옮겨야 할 쌓기나무는 ' + sc.ans + '예요.'],
          explanation: sc.exp,
          parentTip: '익힘 30쪽 2번처럼 옮겨야 할 블록 1개를 직접 지목하는 공간 추론 문제입니다.'
        };
      }
    },
    {
      id: 'u21_2_p3_write_wheel_why',
      lessonIds: ['2-1-u2-l3'],
      level: 3,
      family: 'f_circle_life',
      paperOnly: true,
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const altShape = rng.pick(['삼각형', '사각형']);
        const altKind = altShape === '삼각형' ? 'triangle' : 'quad';
        return {
          fp: 'u21_2_p3_www_' + altKind,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 서술형',
          prompt: '자전거 바퀴를 <b>원</b> 모양 대신 <b>' + altShape + '</b> 모양으로 만들면 어떻게 될지, 두 도형의 특징과 연결하여 써 보세요.',
          visual: {
            type: 'shape-gallery',
            items: [
              { label: '원 바퀴', kind: 'circle', color: '#0EA5E9' },
              { label: altShape + ' 바퀴', kind: altKind, color: '#F59E0B', showParts: true }
            ]
          },
          inputType: 'paper-write',
          writeLines: 2,
          writeLabel: '어떻게 될지 까닭 쓰기',
          answer: ko.w(altShape, '은/는') + ' 뾰족한 꼭짓점과 곧은 변이 있어 덜컹거리고 잘 구르지 못한다.',
          answerDisplay: '예시: 원은 둥글어서 잘 구르지만, ' + ko.w(altShape, '은/는') + ' 뾰족한 곳이 있어 덜컹거리고 잘 구르지 않습니다.',
          hints: ['원은 뾰족한 곳이 없고, ' + ko.w(altShape, '은/는') + ' 뾰족한 꼭짓점과 곧은 선이 있어요.', '바퀴가 굴러갈 때 어떤 차이가 생길지 문장으로 적어 보세요.'],
          explanation: '원은 어느 쪽에서 보아도 둥글어 매끄럽게 구르지만 ' + ko.w(altShape, '은/는') + ' 꼭짓점이 걸려 잘 구르지 않고 덜컹거립니다.',
          scoringCriteria: '“잘 구르지 않는다 / 덜컹거린다” + “뾰족한 곳(꼭짓점) / 곧은 선 때문” 취지 포함 시 정답',
          parentTip: '익힘 25쪽 5번 의사소통 원형입니다. 아이가 도형의 특징 단어를 사용해 설명하도록 이끌어 주세요.'
        };
      }
    },
    {
      id: 'u21_2_p3_write_cube_desc',
      lessonIds: ['2-1-u2-l5', '2-1-u2-l6'],
      level: 3,
      family: 'f_cube_desc',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { fp: 'd1', grid: [[2, 1, 1]], redAt: [0, 0, 0], sample: '쌓기나무 3개를 옆으로 나란히 놓고, 맨 왼쪽(빨간) 나무 위에 1개를 쌓았습니다.', criteria: '① 1층 3개 나란히 ② 맨 왼쪽(또는 빨간 나무) 위 1개 표현 포함 시 정답' },
          { fp: 'd2', grid: [[1, 1, 1], [0, 1, 0]], redAt: [0, 1, 0], sample: '쌓기나무 3개를 옆으로 나란히 놓고, 가운데(빨간) 나무 앞에 1개를 놓았습니다.', criteria: '① 1층 3개 나란히 ② 가운데(또는 빨간 나무) 앞 1개 표현 포함 시 정답' },
          { fp: 'd3', grid: [[1, 1, 2]], redAt: [0, 2, 0], sample: '쌓기나무 3개를 옆으로 나란히 놓고, 맨 오른쪽(빨간) 나무 위에 1개를 쌓았습니다.', criteria: '① 1층 3개 나란히 ② 맨 오른쪽(또는 빨간 나무) 위 1개 표현 포함 시 정답' }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_2_p3_wcd_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l6',
          paperOnly: true,
          sourceTag: '교과서 원형 · PDF 쌓기 설명',
          prompt: '친구가 보지 않고도 그림과 똑같이 쌓기나무를 쌓을 수 있도록, <b>위·앞·오른쪽·왼쪽</b> 같은 말을 넣어 설명을 써 보세요.',
          visual: { type: 'cube-stack-pos', grid: sc.grid, redAt: sc.redAt, showDir: true },
          inputType: 'paper-write',
          writeLines: 2,
          writeLabel: '쌓은 모양 설명하기',
          answer: sc.sample,
          answerDisplay: '예시: ' + sc.sample,
          hints: ['1층에 옆으로 몇 개가 놓여 있는지 먼저 써 보세요.', '나머지 1개가 빨간 나무의 위·앞·옆 중 어디에 있는지 적어요.'],
          explanation: sc.sample,
          scoringCriteria: sc.criteria,
          parentTip: '교과서 57쪽 3번·익힘 31쪽 4번 의사소통 원형입니다. 아이의 설명을 듣고 부모님이 직접 쌓아 보며 점검해 주세요.'
        };
      }
    },

    /* ==================== Lv.4 ★심화변형 (6종) ==================== */
    {
      id: 'u21_2_v4_tri_cut_vertex',
      lessonIds: ['2-1-u2-l1', '2-1-u2-l7'],
      level: 4,
      family: 'f_tri_cut_adv',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const askDiff = rng.bool();
        const ans = askDiff ? 3 : 6;
        return {
          fp: 'u21_2_v4_tcv_' + (askDiff ? 'd' : 's'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l1',
          sourceTag: '★심화 · 삼각형 한 번 자르기 변의 수',
          prompt: askDiff
            ? '그림의 <b>삼각형</b>을 빨간 점선을 따라 한 번 잘라 두 조각으로 나누었습니다. 나누어진 두 삼각형의 <b>변의 수의 합</b>은 자르기 전 삼각형의 변의 수(3개)보다 몇 개 더 많아졌나요?'
            : '그림의 <b>삼각형</b>을 빨간 점선을 따라 한 번 잘라 두 조각으로 나누었습니다. 나누어진 두 삼각형의 <b>변의 수의 합</b>은 모두 몇 개인가요?',
          visual: { type: 'shape-split-cut', pattern: 'tri-vertex', caption: '한 꼭짓점에서 마주 보는 변으로 자릅니다.' },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개 (삼각형 2개: 3+3=6개)',
          hints: [
            '꼭짓점에서 마주 보는 변으로 자르면 삼각형 2개가 생겨요!',
            askDiff ? '삼각형 2개의 변(3+3=6개)은 자르기 전(3개)보다 6 − 3 = 3개 더 많아졌어요.' : '삼각형 2개의 변을 모두 더하면 3 + 3 = 6개예요.'
          ],
          explanation: '삼각형을 꼭짓점에서 마주 보는 변으로 자르면 삼각형 2개(변 3 + 3 = 6개)가 되므로 ' + (askDiff ? '처음(3개)보다 3개 더 많아집니다.' : '변의 수의 합은 6개입니다.'),
          parentTip: '삼각형의 분할만으로 변의 수 변화를 추론하는 1차시 전용 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_2_v4_circle_counterexample_mix',
      lessonIds: ['2-1-u2-l3', '2-1-u2-l7'],
      level: 4,
      family: 'f_circle_logic',
      patternType: 'condition-filter',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'cnt_cir',
            prompt: '네 도형 중 <b>곧은 선이 하나도 없고 끊어진 곳도 없지만, 원은 아닌 도형</b>은 어느 것인가요?',
            items: [
              { label: '가', kind: 'circle', color: '#0EA5E9' },
              { label: '나', kind: 'oval', color: '#EC4899' },
              { label: '다', kind: 'semicircle', color: '#F59E0B' },
              { label: '라', kind: 'open-circle', color: '#10B981' }
            ],
            ans: '나',
            exp: '다는 곧은 선이 있고, 라는 끊어진 곳이 있으며, 가는 원이므로 조건을 모두 만족하는 도형은 길쭉하게 찌그러진 나입니다.'
          },
          {
            fp: 'no_straight',
            prompt: '네 도형 중 <b>둥근 선이 들어 있지만 뾰족한 부분이 생기는 도형</b>은 어느 것인가요?',
            items: [
              { label: '가', kind: 'circle', color: '#0EA5E9' },
              { label: '나', kind: 'oval', color: '#EC4899' },
              { label: '다', kind: 'semicircle', color: '#F59E0B' },
              { label: '라', kind: 'open-circle', color: '#10B981' }
            ],
            ans: '다',
            exp: '다는 굽은 선과 곧은 선이 만나 양쪽 끝에 뾰족한 부분이 생깁니다.'
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_2_v4_ccm_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
          sourceTag: '★심화 · 원과 반례 조건 교차 판별',
          prompt: sc.prompt,
          visual: { type: 'shape-gallery', items: sc.items },
          inputType: 'choice',
          choices: ['가', '나', '다', '라'],
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['가(원), 나(길쭉한 모양), 다(반달 모양), 라(열린 모양)의 특징을 조건과 하나씩 대조해 보세요.'],
          explanation: sc.exp,
          parentTip: '원의 정의 조건(곧은 선 없음 · 닫힘 · 어느 쪽에서 보아도 똑같이 둥금)을 반례와 교차 비교하는 3차시 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_2_v4_cube_cmd_missing',
      lessonIds: ['2-1-u2-l5', '2-1-u2-l7'],
      level: 4,
      family: 'f_cube_chain',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'm1',
            grid: [[2, 1], [1, 0]],
            redAt: [0, 0, 0],
            given: ['① 빨간 쌓기나무를 1개 놓기', '② 빨간 쌓기나무의 <b>오른쪽</b>에 1개 놓기', '③ 빨간 쌓기나무의 <b>앞</b>에 1개 놓기'],
            ans: '빨간 쌓기나무의 위에 1개 놓기',
            wrongs: ['빨간 쌓기나무의 왼쪽에 1개 놓기', '빨간 쌓기나무의 뒤에 1개 놓기', '오른쪽 나무의 위에 1개 놓기'],
            exp: '오른쪽과 앞에 놓은 뒤 빨간 쌓기나무의 위에 1개를 더 올려야 그림과 똑같이 완성됩니다.'
          },
          {
            fp: 'm2',
            grid: [[2, 1], [1, 0]],
            redAt: [0, 0, 0],
            given: ['① 빨간 쌓기나무를 1개 놓기', '② 빨간 쌓기나무의 <b>위</b>에 1개 놓기', '③ 빨간 쌓기나무의 <b>오른쪽</b>에 1개 놓기'],
            ans: '빨간 쌓기나무의 앞에 1개 놓기',
            wrongs: ['빨간 쌓기나무의 왼쪽에 1개 놓기', '빨간 쌓기나무의 뒤에 1개 놓기', '오른쪽 나무의 앞에 1개 놓기'],
            exp: '위와 오른쪽에 놓은 뒤 빨간 쌓기나무의 앞에 1개를 더 놓아야 그림과 똑같이 완성됩니다.'
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_2_v4_cmis_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l5',
          sourceTag: '★심화 · 빠진 로봇 명령어 역추론',
          prompt: '아래 세 명령어대로 쌓았더니 그림보다 쌓기나무 1개가 부족합니다. 그림과 똑같이 완성하려면 <b>마지막 ④번 명령어</b>는 무엇이어야 할까요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '목표 모양', visual: { type: 'cube-stack-pos', grid: sc.grid, redAt: sc.redAt, showDir: true } },
              { label: '지금까지의 명령어', visual: { type: 'clue-box', clues: sc.given } }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['①~③번 명령어에 해당하는 쌓기나무를 그림에서 하나씩 손가락으로 가려 보세요. 남은 1개가 정답이에요!'],
          explanation: sc.exp,
          parentTip: '익힘 29쪽 4번(로봇 명령어)을 역추론으로 확장한 5차시 전용 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_2_v4_tangram_impossible',
      lessonIds: ['2-1-u2-l4', '2-1-u2-l7'],
      level: 4,
      family: 'f_tangram_puzzle',
      patternType: 'condition-filter',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const askImpossible = rng.bool();
        if (askImpossible) {
          const ans = '①번 (큰 삼각형)';
          return {
            fp: 'u21_2_v4_tgi_no',
            lessonId: (ctx && ctx.lessonId) || '2-1-u2-l4',
            prompt: '칠교판의 작은 삼각형 <b>③, ⑤번 2조각만</b> 이어 붙여 <b>만들 수 없는</b> 칠교 조각은 어느 것인가요?',
            visual: { type: 'tangram-7', highlight: ['③', '⑤'] },
            inputType: 'choice',
            choices: H.buildConceptChoices(rng, ans, ['④번 조각', '⑥번 조각', '⑦번 조각']),
            answer: ans,
            answerDisplay: ans,
            hints: ['작은 삼각형 ③과 ⑤번 2조각을 붙이면 ④, ⑥, ⑦번 세 조각을 만들 수 있어요.', '큰 삼각형 ①번은 작은 삼각형 4개 크기이므로 2조각만으로는 만들 수 없어요.'],
            explanation: '③과 ⑤번 2조각을 합치면 ④, ⑥, ⑦번을 만들 수 있지만, 크기가 훨씬 큰 ①번은 만들 수 없습니다.',
            parentTip: '조각 사이의 크기를 직관적으로 비교하는 칠교 심화 추론 문제입니다.'
          };
        }
        const ans = '작은 삼각형 4개';
        return {
          fp: 'u21_2_v4_tgi_cnt',
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l4',
          prompt: '칠교판의 <b>큰 삼각형 ①번</b>의 크기는 <b>작은 삼각형(③)</b> 몇 개를 합친 크기와 같을까요?',
          visual: { type: 'tangram-7', highlight: ['①', '③'] },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, ['작은 삼각형 2개', '작은 삼각형 3개', '작은 삼각형 6개']),
          answer: ans,
          answerDisplay: ans,
          hints: ['③+⑤(2개)가 ④번 크기와 같고, ③+④+⑤가 ①번 크기와 같아요.', '④번을 작은 삼각형 2개로 바꾸어 세면 모두 1 + 2 + 1 = 4개 크기예요.'],
          explanation: '④번이 작은 삼각형 2개 크기이고 ①번은 ③+④+⑤와 같으므로 작은 삼각형 4개 크기와 같습니다.',
          parentTip: '‘④ = 작은 삼각형 2개’, ‘① = ③ + ④ + ⑤ = 작은 삼각형 4개’로 단계별 바꾸어 세기를 유도해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_v4_cube_hidden_only',
      lessonIds: ['2-1-u2-l6', '2-1-u2-l7'],
      level: 4,
      family: 'f_cube_hidden',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { fp: 'ho1', grid: [[3, 2], [2, 1]], total: 8, vis: 7, hidden: 1, exp: '전체는 8개(1층 4, 2층 3, 3층 1)이고, 앞쪽 나무들에 완전히 가려 보이지 않는 뒤쪽 구석 1층 나무는 1개입니다.' },
          { fp: 'ho2', grid: [[3, 2], [2, 2]], total: 9, vis: 7, hidden: 2, exp: '전체는 9개(1층 4, 2층 4, 3층 1)이고, 앞쪽 2층 나무들에 가려 전혀 보이지 않는 뒤쪽 구석 1·2층 나무는 2개입니다.' },
          { fp: 'ho3', grid: [[2, 2], [2, 1]], total: 7, vis: 6, hidden: 1, exp: '전체는 7개(1층 4, 2층 3)이고, 앞쪽 나무들에 가려 전혀 보이지 않는 뒤쪽 구석 1층 나무는 1개입니다.' }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_2_v4_cho_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l6',
          prompt: '쌓기나무 그림에서 <b>앞쪽 나무에 완전히 가려 보이지 않는 쌓기나무</b>는 모두 몇 개인가요?',
          visual: { type: 'cube-stack-pos', grid: sc.grid, showDir: true },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(sc.hidden),
          answerDisplay: sc.hidden + '개 (전체 ' + sc.total + '개 − 보이는 ' + sc.vis + '개)',
          hints: [
            '먼저 전체 쌓기나무 개수를 층별로 세어 보면 ' + sc.total + '개예요.',
            '그림에서 눈으로 일부라도 보이는 나무는 ' + sc.vis + '개이므로, 완전히 숨은 나무는 ' + sc.total + ' − ' + sc.vis + ' = ' + sc.hidden + '개예요.'
          ],
          explanation: sc.exp,
          parentTip: '전체 개수에서 눈에 보이는 개수를 빼서 완전히 숨어 있는 나무 수만 구하는 고난도 공간 추론입니다.'
        };
      }
    },
    {
      id: 'u21_2_v4_cut_shape_sides_sum',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l7'],
      level: 4,
      family: 'f_shape_cut',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { fp: 'qdiag', pattern: 'quad-diag', base: '사각형', baseSides: 4, after: 6, desc: '삼각형 2개(3 + 3 = 6개)', diff: 2 },
          { fp: 'qmid', pattern: 'quad-mid', base: '사각형', baseSides: 4, after: 8, desc: '사각형 2개(4 + 4 = 8개)', diff: 4 },
          { fp: 'qtq', pattern: 'quad-tri-quad', base: '사각형', baseSides: 4, after: 7, desc: '삼각형 1개 + 사각형 1개(3 + 4 = 7개)', diff: 3 },
          { fp: 'tmid', pattern: 'tri-mid', base: '삼각형', baseSides: 3, after: 7, desc: '삼각형 1개 + 사각형 1개(3 + 4 = 7개)', diff: 4 }
        ];
        const sc = rng.pick(cases);
        const askDiff = rng.bool();
        const ans = askDiff ? sc.diff : sc.after;
        return {
          fp: 'u21_2_v4_css_' + sc.fp + '_' + (askDiff ? 'd' : 's'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l2',
          prompt: askDiff
            ? '그림의 <b>' + sc.base + '</b>' + ko.j(sc.base, '을/를') + ' 빨간 점선을 따라 잘라 두 조각으로 나누었습니다. 나누어진 두 도형의 <b>변의 수의 합</b>은 자르기 전 ' + sc.base + '의 변의 수보다 몇 개 더 많아졌나요?'
            : '그림의 <b>' + sc.base + '</b>' + ko.j(sc.base, '을/를') + ' 빨간 점선을 따라 잘라 두 조각으로 나누었습니다. 나누어진 두 도형의 <b>변의 수의 합</b>은 모두 몇 개인가요?',
          visual: { type: 'shape-split-cut', pattern: sc.pattern, caption: '점선을 따라 잘라 두 도형으로 나눕니다.' },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: [
            '자른 뒤 생기는 두 도형은 ' + sc.desc + '예요.',
            askDiff ? ('자르기 전 ' + sc.baseSides + '개보다 ' + sc.after + ' − ' + sc.baseSides + ' = ' + sc.diff + '개 더 많아졌어요.') : ('두 도형의 변을 모두 더하면 ' + sc.after + '개예요.')
          ],
          explanation: '자른 뒤 생기는 두 도형은 ' + sc.desc + '이므로 ' + (askDiff ? ('처음 ' + sc.baseSides + '개보다 ' + sc.after + ' − ' + sc.baseSides + ' = ' + sc.diff + '개 더 많아집니다.') : ('변의 수의 합은 ' + sc.after + '개입니다.')),
          parentTip: '도형을 자르면 어떤 두 도형이 생기는지 먼저 파악하고 변의 수 변화를 계산하는 2~3단계 심화 문항입니다.'
        };
      }
    }
  ]);
})(window);
