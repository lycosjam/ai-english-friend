/* =========================================================
   grades/g2/bank-2-1-u2.js · 2학년 1학기 2단원 [여러 가지 도형] 문제은행
   - 2022 개정 2-1 교과서(32~59쪽) & 수학익힘(19~32쪽) 100% 준수
   - 7개 전 차시(l1~l7: 삼각형→사각형→원→칠교→쌓은 모양→여러 모양 쌓기→해결) · 40종
   - 선행 금지: 직각·정사각형·직사각형·평행사변형·사다리꼴·마름모·오각형·육각형·×·÷ 절대 금지!
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  function uniqueChoices(rng, correct, candidates) {
    const set = [correct];
    candidates.forEach(function (c) {
      if (c && set.indexOf(c) === -1 && set.length < 4) set.push(c);
    });
    return rng.shuffle(set);
  }

  const templates = [
    /* ======================== LV.1 개념문제 (8종) ======================== */
    {
      id: 'u21_2_lv1_find_circle',
      lessonIds: ['2-1-u2-l3', '2-1-u2-l7'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const labels = ['㉠', '㉡', '㉢', '㉣'];
        const distractors = rng.shuffle(['oval', 'semicircle', 'open-circle', 'star-jagged', 'six-sides']).slice(0, 3);
        const kinds = rng.shuffle(['circle'].concat(distractors));
        const cols = ['#6366F1', '#10B981', '#F59E0B', '#EC4899'];
        const items = kinds.map(function (k, i) { return { label: labels[i], kind: k, color: cols[i] }; });
        const ans = labels[kinds.indexOf('circle')];
        return {
          fp: 'u21_2_fc_' + kinds.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
          sourceTag: '교과서 개념',
          prompt: '다음 도형 중에서 <b>원</b>을 찾아 기호를 고르세요.',
          visual: { type: 'shape-gallery', items: items },
          inputType: 'choice',
          choices: labels.slice(),
          answer: ans,
          answerDisplay: ans,
          hints: ['원은 어느 쪽에서 보아도 똑같이 둥글고 끊어진 곳이 없어요.', '찌그러진 모양, 곧은 선이 있는 모양, 끝이 열린 모양은 원이 아니에요.', '정답은 ' + ans + '이에요!'],
          explanation: '어느 쪽에서 보아도 똑같이 둥글고 뾰족하거나 끊어진 곳이 없는 도형은 ' + ans + '입니다.',
          parentTip: '길쭉한 모양이나 끊어진 선, 뾰족한 모양은 원이 아님을 아이와 함께 이유로 말해 보세요.'
        };
      }
    },
    {
      id: 'u21_2_lv1_find_tri',
      lessonIds: ['2-1-u2-l1', '2-1-u2-l7'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const labels = ['㉠', '㉡', '㉢', '㉣'];
        const triKind = rng.pick(['triangle', 'triangle-tilt']);
        const distPool = lid === '2-1-u2-l1'
          ? ['open-tri', 'curved-tri', 'five-sides']
          : ['open-tri', 'curved-tri', 'quad', 'five-sides'];
        const kinds = rng.shuffle([triKind].concat(rng.shuffle(distPool).slice(0, 3)));
        const cols = ['#3B82F6', '#EC4899', '#F59E0B', '#10B981'];
        const items = kinds.map(function (k, i) { return { label: labels[i], kind: k, color: cols[i] }; });
        const ans = labels[kinds.indexOf(triKind)];
        return {
          fp: 'u21_2_ft_' + kinds.join('-'),
          lessonId: lid || '2-1-u2-l1',
          sourceTag: '교과서 개념',
          prompt: '다음 도형 중에서 <b>삼각형</b>을 찾아 기호를 고르세요.',
          visual: { type: 'shape-gallery', items: items },
          inputType: 'choice',
          choices: labels.slice(),
          answer: ans,
          answerDisplay: ans,
          hints: ['삼각형은 곧은 선 3개로 완전히 둘러싸인 도형이에요.', '끊어진 곳이나 구부러진 선이 있으면 삼각형이 아니에요!', '정답은 ' + ans + '이에요!'],
          explanation: '곧은 선 3개로 완전히 둘러싸인 삼각형은 ' + ans + '입니다.',
          parentTip: '기울어져 있더라도 곧은 선 3개로 둘러싸이면 삼각형임을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv1_find_quad',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l7'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const labels = ['㉠', '㉡', '㉢', '㉣'];
        const qKind = rng.pick(['quad', 'quad-tilt']);
        const dist = rng.shuffle(['open-quad', 'curved-quad', 'triangle', 'five-sides', 'six-sides']).slice(0, 3);
        const kinds = rng.shuffle([qKind].concat(dist));
        const cols = ['#10B981', '#F97316', '#6366F1', '#EC4899'];
        const items = kinds.map(function (k, i) { return { label: labels[i], kind: k, color: cols[i] }; });
        const ans = labels[kinds.indexOf(qKind)];
        return {
          fp: 'u21_2_fq_' + kinds.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l2',
          sourceTag: '교과서 개념',
          prompt: '다음 도형 중에서 <b>사각형</b>을 찾아 기호를 고르세요.',
          visual: { type: 'shape-gallery', items: items },
          inputType: 'choice',
          choices: labels.slice(),
          answer: ans,
          answerDisplay: ans,
          hints: ['사각형은 곧은 선 4개로 완전히 둘러싸인 도형이에요.', '구부러진 선이 있거나 열려 있는 도형은 사각형이 아니에요.', '정답은 ' + ans + '이에요!'],
          explanation: '곧은 선 4개로 둘러싸인 사각형은 ' + ans + '입니다.',
          parentTip: '네모 반듯하지 않고 비스듬해도 곧은 선 4개이면 사각형입니다.'
        };
      }
    },
    {
      id: 'u21_2_lv1_sides_vertices',
      lessonIds: ['2-1-u2-l1', '2-1-u2-l2', '2-1-u2-l3'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const cases = [
          { name: '삼각형', kind: 'triangle', part: '변', ans: 3, lid: '2-1-u2-l1' },
          { name: '삼각형', kind: 'triangle', part: '꼭짓점', ans: 3, lid: '2-1-u2-l1' },
          { name: '사각형', kind: 'quad', part: '변', ans: 4, lid: '2-1-u2-l2' },
          { name: '사각형', kind: 'quad', part: '꼭짓점', ans: 4, lid: '2-1-u2-l2' },
          { name: '원', kind: 'circle', part: '꼭짓점', ans: 0, lid: '2-1-u2-l3' },
          { name: '원', kind: 'circle', part: '변', ans: 0, lid: '2-1-u2-l3' }
        ];
        const lid = ctx && ctx.lessonId;
        const pool = lid ? cases.filter(function (c) { return c.lid === lid; }) : cases;
        const it = rng.pick(pool.length ? pool : cases);
        return {
          fp: 'u21_2_sv_' + it.name + '_' + it.part,
          lessonId: lid || it.lid,
          sourceTag: '교과서 개념',
          prompt: '그림의 <b>' + it.name + '</b>에는 <b>' + it.part + '</b>이 몇 개 있나요?',
          visual: { type: 'shape-gallery', items: [{ kind: it.kind, color: '#6366F1', showParts: it.part === '꼭짓점' }] },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(it.ans),
          answerDisplay: it.ans + '개',
          hints: ['곧은 선을 ‘변’, 두 변이 만나 뾰족한 곳을 ‘꼭짓점’이라고 해요.', it.name + '의 ' + it.part + '을 하나씩 세어 보세요.', it.ans + '개예요!'],
          explanation: it.name + '의 ' + it.part + '은 ' + it.ans + '개입니다.',
          parentTip: '손가락으로 변을 따라 긋고 꼭짓점을 콕콕 짚으며 세어 보게 하세요.'
        };
      }
    },
    {
      id: 'u21_2_lv1_everyday_shape',
      lessonIds: ['2-1-u2-l1', '2-1-u2-l2', '2-1-u2-l3'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const items = [
          { obj: '동전의 앞면', ans: '원', wrong: ['삼각형', '사각형', '끊어진 선'], tip: '동전 앞면은 어느 쪽에서 보아도 둥근 원 모양이에요.', lid: '2-1-u2-l3' },
          { obj: '자전거 바퀴', ans: '원', wrong: ['삼각형', '사각형', '끊어진 선'], tip: '바퀴는 뾰족한 곳 없이 둥근 원 모양이에요.', lid: '2-1-u2-l3' },
          { obj: '삼각김밥의 앞면', ans: '삼각형', wrong: ['굽은 선', '끊어진 선', '변이 4개인 도형'], tip: '삼각김밥 앞면은 곧은 선 3개로 둘러싸인 삼각형 모양이에요.', lid: '2-1-u2-l1' },
          { obj: '옷걸이의 앞면', ans: '삼각형', wrong: ['굽은 선', '끊어진 선', '변이 5개인 도형'], tip: '옷걸이 앞면은 곧은 선 3개로 둘러싸인 삼각형 모양이에요.', lid: '2-1-u2-l1' },
          { obj: '공책의 표지', ans: '사각형', wrong: ['삼각형', '굽은 선', '끊어진 선'], tip: '공책 표지는 곧은 선 4개로 둘러싸인 사각형 모양이에요.', lid: '2-1-u2-l2' },
          { obj: '교실 문', ans: '사각형', wrong: ['삼각형', '굽은 선', '끊어진 선'], tip: '교실 문은 곧은 선 4개로 둘러싸인 사각형 모양이에요.', lid: '2-1-u2-l2' }
        ];
        const pool = lid ? items.filter(function (x) { return x.lid === lid; }) : items;
        const it = rng.pick(pool.length ? pool : items);
        return {
          fp: 'u21_2_life_' + it.obj.slice(0, 5),
          lessonId: lid || it.lid,
          sourceTag: '익힘 핵심개념',
          prompt: '우리 주변에서 볼 수 있는 <b>' + ko.w(it.obj, '은/는') + '</b> 어떤 도형 모양일까요?',
          inputType: 'choice',
          choices: uniqueChoices(rng, it.ans, it.wrong),
          answer: it.ans,
          answerDisplay: it.ans,
          hints: [it.tip, '정답은 ' + it.ans + '이에요!'],
          explanation: it.tip + ' 따라서 ' + it.ans + '입니다.',
          parentTip: '집 안 물건을 보며 삼각형·사각형·원 모양을 찾아보세요.'
        };
      }
    },
    {
      id: 'u21_2_lv1_tangram_count',
      lessonIds: ['2-1-u2-l4'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const ask = rng.pick([
          { q: '칠교판은 모두 몇 개의 조각으로 이루어져 있나요?', ans: 7, h: '①부터 ⑦까지 세어 보면 7조각이에요.' },
          { q: '칠교판 7조각 중에서 <b>삼각형</b> 모양 조각은 모두 몇 개인가요?', ans: 5, h: '①, ②, ③, ⑤, ⑥ 조각이 삼각형이에요!' },
          { q: '칠교판 7조각 중에서 <b>사각형</b> 모양 조각은 모두 몇 개인가요?', ans: 2, h: '④, ⑦ 조각이 곧은 선 4개로 된 사각형이에요!' }
        ]);
        return {
          fp: 'u21_2_tg1_' + ask.ans,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l4',
          sourceTag: '교과서 개념',
          prompt: ask.q,
          visual: { type: 'tangram-7' },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ask.ans),
          answerDisplay: ask.ans + '개',
          hints: ['칠교판의 조각 번호 ①~⑦을 하나씩 살펴보세요.', ask.h, '정답은 ' + ask.ans + '개예요!'],
          explanation: '칠교판은 삼각형 5개(①,②,③,⑤,⑥)와 사각형 2개(④,⑦)로 모두 7조각입니다. 따라서 ' + ask.ans + '개입니다.',
          parentTip: '칠교판에서 ⑦번 기울어진 사각형도 곧은 선 4개이므로 사각형임을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv1_cubes_simple',
      lessonIds: ['2-1-u2-l6', '2-1-u2-l7'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const shapes = [
          { grid: [[1, 1], [1, 0]], ans: 3, desc: '바닥에 3개' },
          { grid: [[1, 1], [1, 1]], ans: 4, desc: '바닥에 4개' },
          { grid: [[2, 1], [0, 0]], ans: 3, desc: '왼쪽 2층 + 오른쪽 1층' },
          { grid: [[2, 1], [1, 0]], ans: 4, desc: '1층에 3개, 2층에 1개' },
          { grid: [[2, 2], [1, 0]], ans: 5, desc: '1층에 3개, 2층에 2개' },
          { grid: [[1, 2], [1, 1]], ans: 5, desc: '1층에 4개, 2층에 1개' }
        ];
        const it = rng.pick(shapes);
        return {
          fp: 'u21_2_cb1_' + JSON.stringify(it.grid),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l6',
          sourceTag: '교과서 개념',
          prompt: '그림과 똑같은 모양을 쌓으려면 쌓기나무가 모두 몇 개 필요한가요?',
          visual: { type: 'cube-stack-pos', grid: it.grid, showDir: true },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(it.ans),
          answerDisplay: it.ans + '개',
          hints: ['1층(바닥)에 놓인 쌓기나무와 2층에 올라간 쌓기나무를 나누어 세어 보세요.', it.desc + '이에요.', '모두 합치면 ' + it.ans + '개예요!'],
          explanation: it.desc + '이므로 쌓기나무는 모두 ' + it.ans + '개 필요합니다.',
          parentTip: '2층 나무 밑에는 반드시 1층 나무가 받치고 있다는 점을 꼭 짚어 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv1_poly_compare_sides',
      lessonIds: ['2-1-u2-l2'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const askPart = rng.pick(['변', '꼭짓점']);
        return {
          fp: 'u21_2_cmp_sv_' + askPart,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l2',
          sourceTag: '교과서 개념',
          prompt: '<b>사각형</b>은 <b>삼각형</b>보다 ' + askPart + '이 몇 개 더 많을까요?',
          visual: {
            type: 'shape-gallery',
            items: [
              { label: '사각형', kind: 'quad', color: '#10B981', showParts: true },
              { label: '삼각형', kind: 'triangle', color: '#3B82F6', showParts: true }
            ]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: '1',
          answerDisplay: '1개',
          hints: [
            '사각형의 ' + askPart + '은 4개, 삼각형의 ' + askPart + '은 3개예요.',
            '4 − 3 = 1개 더 많아요!'
          ],
          explanation: '사각형(4개)은 삼각형(3개)보다 ' + askPart + '이 4 − 3 = 1개 더 많습니다.',
          parentTip: '삼각형(3개)과 사각형(4개)의 차이를 기초 개념으로 확실히 익히게 해 주세요.'
        };
      }
    },

    /* ======================== LV.2 유형문제 (13종) ======================== */
    {
      id: 'u21_2_lv2_circle_trait',
      lessonIds: ['2-1-u2-l3'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const qs = [
          {
            q: '<b>원</b>에 대한 설명으로 <b>바른 것</b>을 고르세요.',
            ans: '어느 쪽에서 보아도 똑같이 둥근 모양입니다.',
            wrong: ['곧은 선이 3개 있습니다.', '뾰족한 꼭짓점이 1개 있습니다.', '굴리면 덜컹거리며 멈춥니다.']
          },
          {
            q: '<b>원</b>에 대한 설명으로 <b>틀린 것</b>을 고르세요.',
            ans: '원은 변이 4개, 꼭짓점이 4개 있습니다.',
            wrong: ['원은 크기가 달라도 모양은 모두 둥급니다.', '원은 뾰족한 부분이 없습니다.', '원은 어느 방향으로 굴려도 잘 굴러갑니다.']
          }
        ];
        const it = rng.pick(qs);
        return {
          fp: 'u21_2_ct_' + it.ans.slice(0, 8),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
          sourceTag: '익힘 핵심유형',
          prompt: it.q,
          inputType: 'choice',
          choices: uniqueChoices(rng, it.ans, it.wrong),
          answer: it.ans,
          answerDisplay: it.ans,
          hints: ['원은 곧은 선도 없고 뾰족한 꼭짓점도 없어요.', '어느 쪽에서 보아도 똑같이 둥글답니다.', '정답은 ‘' + it.ans + '’이에요!'],
          explanation: '원은 뾰족한 부분이나 곧은 선 없이 어느 쪽에서 보아도 똑같이 둥근 도형입니다.',
          parentTip: '동전·바퀴·접시처럼 생활 속 원 모양 물건을 함께 찾아 이야기해 보세요.'
        };
      }
    },
    {
      id: 'u21_2_lv2_circle_wheel_reason',
      lessonIds: ['2-1-u2-l3'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const mode = rng.pick(['size_shape', 'wheel']);
        if (mode === 'size_shape') {
          const ans = '크기가 달라도 모양은 모두 둥근 원이야.';
          return {
            fp: 'u21_2_cwr_sz',
            lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
            needsFormulaLine: false,
            sourceTag: '익힘 핵심유형 · 원의 성질',
            prompt: '원에 대해 <b>바르게 말한 설명</b>을 고르세요.',
            visual: {
              type: 'shape-gallery',
              items: [
                { label: '가', kind: 'circle', color: '#6366F1' },
                { label: '나', kind: 'oval', color: '#F59E0B' },
                { label: '다', kind: 'circle', color: '#10B981' }
              ]
            },
            inputType: 'choice',
            choices: uniqueChoices(rng, ans, [
              '모든 원은 크기와 모양이 똑같아.',
              '원은 곧은 선으로만 되어 있어.',
              '원은 꼭짓점이 3개 있어.'
            ]),
            answer: ans,
            answerDisplay: ans,
            hints: ['큰 원도 있고 작은 원도 있어요.', '하지만 모양은 어느 쪽에서 보아도 똑같이 둥글어요.'],
            explanation: '원은 크기가 다를 수 있지만, 뾰족한 곳과 곧은 선 없이 모두 둥근 모양입니다.',
            parentTip: '“모든 원은 크기가 같다”는 흔한 오개념을 큰 동전·작은 동전 비교로 교정해 주세요.'
          };
        }
        const ans = '뾰족한 곳이 없어 덜컹거리지 않고 부드럽게 잘 굴러갑니다.';
        return {
          fp: 'u21_2_cwr_wh',
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
          needsFormulaLine: false,
          sourceTag: '익힘 핵심유형 · 생활 속 원',
          prompt: '자전거 바퀴가 삼각형이 아니라 <b>원 모양</b>인 가장 알맞은 이유는 무엇인가요?',
          visual: {
            type: 'shape-gallery',
            items: [
              { label: '원 바퀴', kind: 'circle', color: '#2563EB' },
              { label: '삼각형 바퀴', kind: 'triangle', color: '#EF4444' }
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '삼각형은 꼭짓점이 없어서 굴러가지 않습니다.',
            '원에는 곧은 변이 4개 있어서 튼튼합니다.',
            '삼각형 바퀴가 더 부드럽게 굴러갑니다.'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['삼각형 모양 바퀴는 뾰족한 꼭짓점 때문에 덜컹거려요.', '원은 뾰족한 곳이 없이 어느 쪽으로나 둥글어서 잘 굴러가요.'],
          explanation: '원은 뾰족한 곳이 없고 완전히 둥글어 덜컹거리지 않고 부드럽게 굴러갑니다.',
          parentTip: '익힘 25쪽 자전거 바퀴 활동을 떠올리며 원의 둥근 성질과 연결해 보세요.'
        };
      }
    },
    {
      id: 'u21_2_lv2_sum_parts_multi',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l7'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const nTri = rng.int(1, 3);
        const nQuad = rng.int(1, 3);
        const part = rng.pick(['변', '꼭짓점']);
        const ans = nTri * 3 + nQuad * 4;
        const triAdds = Array(nTri).fill(3).join(' + ');
        const quadAdds = Array(nQuad).fill(4).join(' + ');
        const sgItems = [];
        for (let i = 0; i < nTri; i++) sgItems.push({ kind: 'triangle', color: '#3B82F6', showParts: part === '꼭짓점' });
        for (let j = 0; j < nQuad; j++) sgItems.push({ kind: 'quad', color: '#10B981', showParts: part === '꼭짓점' });
        return {
          fp: 'u21_2_sp_' + nTri + '_' + nQuad + '_' + part,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l2',
          sourceTag: '익힘 핵심유형',
          prompt: '삼각형 <b>' + nTri + '개</b>와 사각형 <b>' + nQuad + '개</b>가 있습니다. 이 도형들의 <b>' + part + '</b>은 모두 몇 개인가요?',
          visual: { type: 'shape-gallery', items: sgItems, fullWidth: sgItems.length >= 4 },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: ['삼각형 1개는 ' + part + '이 3개, 사각형 1개는 ' + part + '이 4개예요.', '삼각형 ' + nTri + '개: ' + triAdds + ' = ' + (nTri * 3) + '개, 사각형 ' + nQuad + '개: ' + quadAdds + ' = ' + (nQuad * 4) + '개!', (nTri * 3) + ' + ' + (nQuad * 4) + ' = ' + ans + '개예요!'],
          explanation: '삼각형 ' + nTri + '개의 ' + part + '(' + (nTri * 3) + '개) + 사각형 ' + nQuad + '개의 ' + part + '(' + (nQuad * 4) + '개) = ' + ans + '개입니다.',
          parentTip: '곱셈을 배우기 전(2단원)이므로 덧셈(3+3+4)으로 차근차근 더해 구하도록 지도해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv2_divide_tri_quad',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l7'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const cases = [
          { pat: 'house-split', tri: 2, quad: 2, title: '집 모양' },
          { pat: 'boat-split', tri: 3, quad: 1, title: '배 모양' },
          { pat: 'rocket-split', tri: 3, quad: 2, title: '로켓 모양' }
        ];
        const sc = rng.pick(cases);
        const ans = '삼각형 ' + sc.tri + '개, 사각형 ' + sc.quad + '개';
        const choices = uniqueChoices(rng, ans, [
          '삼각형 ' + (sc.tri + 1) + '개, 사각형 ' + Math.max(0, sc.quad - 1) + '개',
          '삼각형 ' + Math.max(1, sc.tri - 1) + '개, 사각형 ' + (sc.quad + 1) + '개',
          '삼각형 ' + sc.quad + '개, 사각형 ' + sc.tri + '개'
        ]);
        return {
          fp: 'u21_2_dtq_' + sc.pat,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l2',
          needsFormulaLine: false,
          sourceTag: '익힘 핵심유형 · 도형 나누기',
          prompt: sc.title + ' 그림을 나누어 놓았습니다. <b>삼각형과 사각형은 각각 몇 개</b>인가요?',
          visual: { type: 'hidden-shapes', pattern: sc.pat },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '색칠된 조각마다 곧은 선(변)이 몇 개인지 하나씩 세어 보세요.',
            '변이 3개인 조각이 ' + sc.tri + '개, 변이 4개인 조각이 ' + sc.quad + '개예요.'
          ],
          explanation: '각 조각의 변의 수를 세어 보면 ' + ans + '입니다.',
          parentTip: '익힘 23쪽 5번 유형처럼 전체 그림을 삼각형·사각형 조각으로 나누어 세어 보는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_2_lv2_shape_riddle',
      lessonIds: ['2-1-u2-l3', '2-1-u2-l7'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const riddles = [
          { clues: ['곧은 선으로 둘러싸여 있습니다.', '변과 꼭짓점의 수를 더하면 <b>6개</b>입니다.'], ans: '삼각형', exp: '3 + 3 = 6이므로 삼각형입니다.' },
          { clues: ['곧은 선으로 둘러싸여 있습니다.', '변과 꼭짓점의 수를 더하면 <b>8개</b>입니다.'], ans: '사각형', exp: '4 + 4 = 8이므로 사각형입니다.' },
          { clues: ['곧은 선이 하나도 없습니다.', '어느 쪽에서 보아도 똑같이 둥급니다.'], ans: '원', exp: '곧은 선 없이 똑같이 둥근 도형은 원입니다.' },
          { clues: ['곧은 선으로 둘러싸여 있습니다.', '삼각형보다 변이 <b>1개 더 많습니다</b>.'], ans: '사각형', exp: '변이 3 + 1 = 4개인 도형은 사각형입니다.' }
        ];
        const it = rng.pick(riddles);
        return {
          fp: 'u21_2_rid_' + it.clues[1].slice(0, 10),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
          sourceTag: '익힘 핵심유형',
          prompt: '설명에 알맞은 도형의 이름을 고르세요.',
          visual: { type: 'clue-box', title: '나는 어떤 도형일까요?', clues: it.clues },
          inputType: 'choice',
          choices: uniqueChoices(rng, it.ans, ['원', '삼각형', '사각형', '끊어진 선']),
          answer: it.ans,
          answerDisplay: it.ans,
          hints: ['원(변 0), 삼각형(변 3, 꼭짓점 3), 사각형(변 4, 꼭짓점 4)을 떠올려 보세요.', it.exp, '정답은 ' + it.ans + '이에요!'],
          explanation: it.exp,
          parentTip: '도형의 이름과 변·꼭짓점 개수를 거꾸로 떠올리는 연습이 개념을 단단하게 합니다.'
        };
      }
    },
    {
      id: 'u21_2_lv2_tangram_piece_type',
      lessonIds: ['2-1-u2-l4'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const askQuad = rng.bool();
        const ans = askQuad ? '④, ⑦' : '①, ②, ③';
        return {
          fp: 'u21_2_tgp_' + (askQuad ? 'q' : 't'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l4',
          sourceTag: '익힘 핵심유형',
          prompt: '칠교판 그림에서 <b>' + (askQuad ? '사각형 조각을 모두' : '삼각형 조각만으로 이루어진 묶음을') + '</b> 바르게 고른 것은 무엇인가요?',
          visual: { type: 'tangram-7' },
          inputType: 'choice',
          choices: askQuad
            ? uniqueChoices(rng, '④, ⑦', ['④, ⑤', '③, ⑦', '①, ④'])
            : uniqueChoices(rng, '①, ②, ③', ['①, ④, ⑤', '②, ⑤, ⑦', '③, ④, ⑦']),
          answer: ans,
          answerDisplay: ans,
          hints: ['칠교판에서 사각형은 곧은 선 4개인 ④, ⑦ 두 개뿐이에요.', '나머지 ①, ②, ③, ⑤, ⑥은 모두 삼각형이에요!', '정답은 ' + ans + '이에요!'],
          explanation: '칠교판에서 사각형은 ④, ⑦이고 삼각형은 ①, ②, ③, ⑤, ⑥입니다.',
          parentTip: '④번과 ⑦번 조각의 변을 4개씩 세어 보며 둘 다 사각형임을 확인해 보세요.'
        };
      }
    },
    {
      id: 'u21_2_lv2_tangram_same_size',
      lessonIds: ['2-1-u2-l4'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const askBig = rng.bool();
        const ans = askBig ? '①, ②' : '③, ⑤';
        return {
          fp: 'u21_2_tgsame_' + (askBig ? 'big' : 'sml'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l4',
          sourceTag: '익힘 핵심유형',
          prompt: '칠교판 7조각 중에서 <b>모양과 크기가 서로 똑같은 ' + (askBig ? '큰 삼각형' : '작은 삼각형') + ' 2조각</b>을 바르게 고른 것은 어느 것인가요?',
          visual: { type: 'tangram-7' },
          inputType: 'choice',
          choices: askBig
            ? uniqueChoices(rng, '①, ②', ['③, ⑤', '④, ⑦', '②, ⑥'])
            : uniqueChoices(rng, '③, ⑤', ['①, ②', '④, ⑥', '⑤, ⑦']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '칠교판에서 큰 삼각형 2조각(①, ②)은 서로 모양과 크기가 같고, 작은 삼각형 2조각(③, ⑤)도 서로 같아요!',
            '정답은 ' + ans + '이에요!'
          ],
          explanation: '칠교판에서 큰 삼각형 ①과 ②, 작은 삼각형 ③과 ⑤는 각각 모양과 크기가 똑같습니다.',
          parentTip: '칠교판 조각 중 모양·크기가 같은 두 쌍(①·②, ③·⑤)을 찾으면 모양 만들기가 훨씬 쉬워집니다.'
        };
      }
    },
    {
      id: 'u21_2_lv2_cube_direction',
      lessonIds: ['2-1-u2-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const red = { top: '#FECACA', right: '#EF4444', left: '#F87171', stroke: '#991B1B' };
        const blu = { top: '#BFDBFE', right: '#3B82F6', left: '#60A5FA', stroke: '#1E3A8A' };
        const ylw = { top: '#FEF08A', right: '#EAB308', left: '#FACC15', stroke: '#854D0E' };
        const cases = [
          {
            grid: [[1, 1], [1, 0]],
            colorGrid: [[blu, ylw], [red, null]],
            q: '파란 쌓기나무의 <b>앞</b>에 놓인 쌓기나무의 색깔은 무엇인가요?',
            ans: '빨간색'
          },
          {
            grid: [[1, 1], [1, 0]],
            colorGrid: [[blu, ylw], [red, null]],
            q: '파란 쌓기나무의 <b>오른쪽</b>에 놓인 쌓기나무의 색깔은 무엇인가요?',
            ans: '노란색'
          },
          {
            grid: [[1, 1], [0, 1]],
            colorGrid: [[red, blu], [null, ylw]],
            q: '파란 쌓기나무의 <b>왼쪽</b>에 놓인 쌓기나무의 색깔은 무엇인가요?',
            ans: '빨간색'
          },
          {
            grid: [[1, 1], [0, 1]],
            colorGrid: [[red, blu], [null, ylw]],
            q: '노란 쌓기나무의 <b>뒤</b>에 놓인 쌓기나무의 색깔은 무엇인가요?',
            ans: '파란색'
          }
        ];
        const it = rng.pick(cases);
        return {
          fp: 'u21_2_cdir_' + it.q.slice(0, 14),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l5',
          sourceTag: '익힘 핵심유형',
          prompt: it.q,
          visual: { type: 'cube-stack-pos', grid: it.grid, colorGrid: it.colorGrid, showDir: true },
          inputType: 'choice',
          choices: uniqueChoices(rng, it.ans, ['빨간색', '파란색', '노란색', '없음']),
          answer: it.ans,
          answerDisplay: it.ans,
          hints: ['그림 아래의 ‘▲ 앞’과 ‘오른쪽 ▶’ 표시를 먼저 확인하세요!', '기준 쌓기나무에서 화살표 방향대로 한 칸 이동해 보세요.', '정답은 ' + it.ans + '이에요!'],
          explanation: '앞·뒤·왼쪽·오른쪽 방향 표시에 따라 찾으면 ' + it.ans + '입니다.',
          parentTip: '‘앞’ 화살표 방향에서 바라본 시점으로 왼쪽/오른쪽을 맞추는 연습을 해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv2_cube_robot_cmd',
      lessonIds: ['2-1-u2-l5', '2-1-u2-l7'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const scenarios = [
          {
            grid: [[2, 1], [0, 0]],
            redAt: [0, 0, 0],
            ans: '위에 1개, 오른쪽에 1개',
            wrongs: ['앞에 1개, 오른쪽에 1개', '위에 1개, 앞에 1개', '위에 1개, 왼쪽에 1개']
          },
          {
            grid: [[1, 1], [1, 0]],
            redAt: [0, 0, 0],
            ans: '앞에 1개, 오른쪽에 1개',
            wrongs: ['위에 1개, 오른쪽에 1개', '앞에 1개, 왼쪽에 1개', '뒤에 1개, 오른쪽에 1개']
          },
          {
            grid: [[2, 0], [1, 0]],
            redAt: [0, 0, 0],
            ans: '위에 1개, 앞에 1개',
            wrongs: ['위에 1개, 오른쪽에 1개', '앞에 1개, 오른쪽에 1개', '위에 1개, 뒤에 1개']
          },
          {
            grid: [[1, 2], [0, 0]],
            redAt: [0, 1, 0],
            ans: '위에 1개, 왼쪽에 1개',
            wrongs: ['위에 1개, 오른쪽에 1개', '앞에 1개, 왼쪽에 1개', '뒤에 1개, 왼쪽에 1개']
          }
        ];
        const sc = rng.pick(scenarios);
        return {
          fp: 'u21_2_crc_' + JSON.stringify(sc.grid) + '_' + sc.redAt.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l5',
          needsFormulaLine: false,
          sourceTag: '익힘 핵심유형 · 명령어 쌓기',
          prompt: '빨간색 쌓기나무를 먼저 놓고, 그림과 똑같이 만들려면 어떤 명령어가 필요할까요?',
          visual: { type: 'cube-stack-pos', grid: sc.grid, redAt: sc.redAt, showDir: true },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '빨간색 쌓기나무의 위치를 기준으로 나머지 쌓기나무가 놓인 방향을 찾아요.',
            '‘▲ 앞’과 ‘오른쪽 ▶’ 표시를 따라가면 “' + sc.ans + '”이에요.'
          ],
          explanation: '빨간색 쌓기나무를 기준으로 보면 “' + sc.ans + '” 놓아야 그림과 같은 모양이 됩니다.',
          parentTip: '익힘 29쪽 로봇 명령어 유형입니다. 기준 블록(빨간색)에서 방향을 하나씩 짚어 보세요.'
        };
      }
    },
    {
      id: 'u21_2_lv2_cube_match_desc',
      lessonIds: ['2-1-u2-l6'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const scenarios = [
          {
            grid: [[1, 1, 1]],
            ans: '쌓기나무 3개가 옆으로 나란히 있습니다.',
            wrongs: [
              '쌓기나무 4개가 옆으로 나란히 있습니다.',
              '쌓기나무 3개가 옆으로 나란히 있고, 맨 오른쪽 위에 1개가 있습니다.',
              '쌓기나무 2개가 옆으로 나란히 있고, 맨 왼쪽 위에 1개가 있습니다.'
            ]
          },
          {
            grid: [[1, 1, 1, 2]],
            ans: '쌓기나무 4개가 옆으로 나란히 있고, 맨 오른쪽 위에 1개가 있습니다.',
            wrongs: [
              '쌓기나무 4개가 옆으로 나란히 있고, 맨 왼쪽 위에 1개가 있습니다.',
              '쌓기나무 3개가 옆으로 나란히 있고, 맨 오른쪽 위에 1개가 있습니다.',
              '쌓기나무 4개가 옆으로 나란히 있습니다.'
            ]
          },
          {
            grid: [[2, 1, 1, 1]],
            ans: '쌓기나무 4개가 옆으로 나란히 있고, 맨 왼쪽 위에 1개가 있습니다.',
            wrongs: [
              '쌓기나무 4개가 옆으로 나란히 있고, 맨 오른쪽 위에 1개가 있습니다.',
              '쌓기나무 3개가 옆으로 나란히 있고, 맨 왼쪽 위에 1개가 있습니다.',
              '쌓기나무 4개가 앞뒤로 나란히 있습니다.'
            ]
          },
          {
            grid: [[1, 2, 1]],
            ans: '쌓기나무 3개가 옆으로 나란히 있고, 가운데 위에 1개가 있습니다.',
            wrongs: [
              '쌓기나무 3개가 옆으로 나란히 있고, 맨 오른쪽 위에 1개가 있습니다.',
              '쌓기나무 3개가 옆으로 나란히 있고, 맨 왼쪽 위에 1개가 있습니다.',
              '쌓기나무 4개가 옆으로 나란히 있습니다.'
            ]
          }
        ];
        const sc = rng.pick(scenarios);
        return {
          fp: 'u21_2_cmd_' + JSON.stringify(sc.grid),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l6',
          needsFormulaLine: false,
          sourceTag: '익힘 핵심유형 · 설명 연결',
          prompt: '그림의 쌓기나무 모양을 <b>바르게 설명한 것</b>을 고르세요.',
          visual: { type: 'cube-stack-pos', grid: sc.grid, showDir: true },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '먼저 바닥(1층)에 옆으로 몇 개가 나란히 놓여 있는지 세어 보세요.',
            '그다음 2층에 올라간 쌓기나무가 왼쪽·가운데·오른쪽 중 어디에 있는지 확인하세요.'
          ],
          explanation: '바닥 줄의 개수와 2층 쌓기나무의 위치를 확인하면 “' + sc.ans + '”입니다.',
          parentTip: '익힘 30쪽 1번처럼 그림과 문장 설명을 정확히 연결해 보는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_2_lv2_shape_count_gallery',
      lessonIds: ['2-1-u2-l3', '2-1-u2-l7'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const ask = rng.pick(['triangle', 'quad', 'circle']);
        const askName = ask === 'triangle' ? '삼각형' : (ask === 'quad' ? '사각형' : '원');
        const ansCnt = rng.int(2, 3);
        const others = ['circle', 'triangle', 'quad', 'oval', 'open-tri', 'curved-quad', 'six-sides', 'star-jagged'].filter(function (k) { return k !== ask; });
        const picked = [];
        for (let i = 0; i < ansCnt; i++) picked.push(ask);
        while (picked.length < 5) picked.push(rng.pick(others));
        const cols = ['#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6'];
        const items = rng.shuffle(picked).map(function (k, i) { return { kind: k, color: cols[i % cols.length] }; });
        return {
          fp: 'u21_2_scg_' + ask + '_' + ansCnt + '_' + items.map(function (x) { return x.kind; }).join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
          sourceTag: '익힘 핵심유형',
          prompt: '다음 5개의 도형 중에서 <b>' + ko.w(askName, '은/는') + '</b> 모두 몇 개인가요?',
          visual: { type: 'shape-gallery', items: items },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ansCnt),
          answerDisplay: ansCnt + '개',
          hints: ['왼쪽 도형부터 하나씩 ' + ko.w(askName, '이/가') + ' 맞는지 O, X로 확인해 보세요.', '끊어지거나 구부러진 선, 찌그러진 모양에 속지 마세요!', ko.w(askName, '은/는') + ' 모두 ' + ansCnt + '개예요!'],
          explanation: '조건에 맞는 ' + ko.w(askName, '을/를') + ' 모두 세어 보면 ' + ansCnt + '개입니다.',
          parentTip: '비슷해 보이는 함정 도형(열린 도형·곡선·뾰족한 도형)을 정확히 걸러내는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_2_lv2_geoboard_draw_poly',
      lessonIds: ['2-1-u2-l1', '2-1-u2-l2'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const isTri = lid === '2-1-u2-l1' ? true : (lid === '2-1-u2-l2' ? false : rng.bool());
        const name = isTri ? '삼각형' : '사각형';
        const needDots = isTri ? 3 : 4;
        return {
          fp: 'u21_2_gb_dots_' + needDots,
          lessonId: lid || (isTri ? '2-1-u2-l1' : '2-1-u2-l2'),
          sourceTag: '익힘 핵심유형',
          prompt: '점판에 고무줄을 걸어 <b>' + name + '</b>을 한 개 만들려고 합니다. 꼭짓점이 되는 점을 최소 몇 개 골라야 할까요?',
          visual: { type: 'geoboard-dots', cols: 5, rows: 5, caption: '점판에서 ' + name + ' 만들기' },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(needDots),
          answerDisplay: needDots + '개',
          hints: [
            name + '은 꼭짓점이 ' + needDots + '개 있는 도형이에요!',
            '한 직선 위에 나란히 있지 않은 점 ' + needDots + '개를 골라 이어야 해요.'
          ],
          explanation: name + '의 꼭짓점은 ' + needDots + '개이므로 점판의 점 ' + needDots + '개를 골라 이어야 합니다.',
          parentTip: '점판(도형판) 활동에서 도형의 꼭짓점 개수만큼 점을 고른다는 원리를 확인합니다.'
        };
      }
    },
    {
      id: 'u21_2_lv2_cube_top_layer',
      lessonIds: ['2-1-u2-l6'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const stacks = [
          { grid: [[2, 1], [1, 1]], f1: 4, f2: 1 },
          { grid: [[2, 2], [1, 0]], f1: 3, f2: 2 },
          { grid: [[2, 2], [1, 1]], f1: 4, f2: 2 }
        ];
        const it = rng.pick(stacks);
        return {
          fp: 'u21_2_ctop_' + JSON.stringify(it.grid),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l6',
          sourceTag: '익힘 핵심유형',
          prompt: '쌓기나무 모양에서 <b>2층에 올라가 있는 쌓기나무</b>는 몇 개인가요?',
          visual: { type: 'cube-stack-pos', grid: it.grid, showDir: true },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(it.f2),
          answerDisplay: it.f2 + '개',
          hints: [
            '바닥(1층) 위에 한 층 더 올라간 나무만 세어 보세요!',
            '1층에는 ' + it.f1 + '개, 2층에는 ' + it.f2 + '개가 놓여 있어요.'
          ],
          explanation: '바닥(1층) 위에 쌓인 2층 쌓기나무는 ' + it.f2 + '개입니다.',
          parentTip: '전체 개수뿐 아니라 1층과 2층 개수를 각각 구분해 세는 연습을 해 주세요.'
        };
      }
    },

    /* ======================== LV.3 응용문제 (9종) ======================== */
    {
      id: 'u21_2_lv3_sticks_needed',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l7'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const totalSticks = rng.pick([14, 15, 16, 17, 18]);
        const makeQuad = rng.int(2, 3);
        const usedQuad = makeQuad * 4;
        const left = totalSticks - usedQuad;
        const canTri = Math.floor(left / 3);
        const rem = left - canTri * 3;
        return {
          fp: 'u21_2_stk_' + totalSticks + '_' + makeQuad,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l2',
          sourceTag: '응용 · 빨대로 도형 만들기',
          prompt: '길이가 같은 빨대 <b>' + totalSticks + '개</b>로 겹치지 않게 사각형을 <b>' + makeQuad + '개</b> 만들었습니다. 남은 빨대로 삼각형을 최대한 많이 만들면 <b>몇 개</b> 만들 수 있나요?',
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(canTri),
          answerDisplay: canTri + '개 (남는 빨대 ' + rem + '개)',
          hints: ['사각형 1개에 빨대 4개가 필요하므로 ' + makeQuad + '개에는 ' + usedQuad + '개가 들어요.', '남은 빨대는 ' + totalSticks + ' − ' + usedQuad + ' = ' + left + '개예요.', '남은 ' + left + '개로 3개씩 묶으면 삼각형 ' + canTri + '개를 만들 수 있어요!'],
          explanation: '사각형 ' + makeQuad + '개에 ' + usedQuad + '개를 쓰면 ' + left + '개가 남고, 3개씩 묶으면 삼각형을 ' + canTri + '개 만들 수 있습니다.',
          parentTip: '남은 빨대에서 3씩 차례로 빼며 삼각형 개수를 세도록 안내해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv3_tangram_make',
      lessonIds: ['2-1-u2-l4', '2-1-u2-l7'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const qs = [
          {
            q: '칠교판의 작은 삼각형 2조각(③, ⑤)을 변끼리 맞대어 만들 수 있는 도형이 <b>아닌 것</b>은 무엇인가요?',
            ans: '원',
            wrong: ['큰 삼각형', '사각형', '네 변이 있는 도형'],
            hl: ['③', '⑤']
          },
          {
            q: '칠교판에서 크기가 똑같은 큰 삼각형 2조각(①, ②)으로 <b>만들 수 있는 도형</b>을 고르세요.',
            ans: '더 큰 삼각형이나 사각형',
            wrong: ['원', '변이 1개인 도형', '꼭짓점이 없는 도형'],
            hl: ['①', '②']
          },
          {
            q: '칠교판의 7조각을 <b>모두</b> 합쳐 완성한 전체 칠교판의 바깥 테두리는 어떤 도형인가요?',
            ans: '사각형',
            wrong: ['삼각형', '원', '끊어진 선'],
            hl: []
          }
        ];
        const it = rng.pick(qs);
        return {
          fp: 'u21_2_tgm_' + it.ans.slice(0, 6),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l4',
          needsFormulaLine: false,
          sourceTag: '응용 · 칠교판 조합',
          prompt: it.q,
          visual: { type: 'tangram-7', highlight: it.hl },
          inputType: 'choice',
          choices: uniqueChoices(rng, it.ans, it.wrong),
          answer: it.ans,
          answerDisplay: it.ans,
          hints: ['칠교판 조각은 모두 곧은 선으로만 이루어져 있어요.', '곧은 선만 이어 붙여서는 둥근 원을 만들 수 없어요!', '정답은 ' + it.ans + '이에요!'],
          explanation: '곧은 선으로 된 칠교판 조각을 이어 붙이면 삼각형이나 사각형을 만들 수 있고, 전체 칠교판도 사각형입니다.',
          parentTip: '삼각형 2조각을 붙이는 방향에 따라 더 큰 삼각형도 되고 사각형도 됨을 직접 그려 보여 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv3_cube_hidden_count',
      lessonIds: ['2-1-u2-l6', '2-1-u2-l7'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const stacks = [
          { grid: [[3, 1], [1, 1]], ans: 6, h1: '뒤쪽 왼쪽이 3층이에요! (3개)', h2: '나머지 세 칸은 각각 1층씩 3개예요.' },
          { grid: [[2, 2], [2, 1]], ans: 7, h1: '2층짜리 기둥이 3곳(2+2+2=6개) 있어요!', h2: '앞쪽 오른쪽에 1개 더 있어요.' },
          { grid: [[3, 2], [1, 1]], ans: 7, h1: '뒤쪽 줄에 3개 + 2개 = 5개예요!', h2: '앞쪽 줄에 1개 + 1개 = 2개예요.' },
          { grid: [[2, 1], [2, 1]], ans: 6, h1: '왼쪽 두 칸이 모두 2층(2+2=4개)이에요.', h2: '오른쪽 두 칸이 1층씩 2개예요.' },
          { grid: [[3, 2], [2, 1]], ans: 8, h1: '뒤쪽 줄 3+2=5개, 앞쪽 줄 2+1=3개예요.', h2: '5 + 3 = 8개예요!' }
        ];
        const it = rng.pick(stacks);
        return {
          fp: 'u21_2_cbh_' + JSON.stringify(it.grid),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l6',
          needsFormulaLine: false,
          sourceTag: '응용 · 안 보이는 쌓기나무',
          prompt: '보이지 않는 아래층 나무까지 모두 세어, 쌓기나무가 <b>모두 몇 개</b>인지 구해 보세요.',
          visual: { type: 'cube-stack-pos', grid: it.grid, showDir: true },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(it.ans),
          answerDisplay: it.ans + '개',
          hints: [it.h1, it.h2, '모두 합치면 ' + it.ans + '개예요!'],
          explanation: '각 자리의 층수(기둥 높이)를 모두 더하면 ' + it.ans + '개입니다.',
          parentTip: '앞쪽 나무에 가려 보이지 않는 뒤쪽 1층 나무를 빠뜨리지 않게 ‘자리별 층수 적기’를 알려 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv3_circle_vs_poly_cut',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l3'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const qs = [
          {
            q: '사각형 모양의 색종이를 마주 보는 꼭짓점끼리 <b>곧은 선으로 한 번</b> 잘랐습니다. 나누어진 두 조각은 어떤 도형인가요?',
            ans: '삼각형 2개',
            wrong: ['사각형 2개', '삼각형 1개와 사각형 1개', '변이 5개인 도형 2개'],
            lid: '2-1-u2-l2'
          },
          {
            q: '삼각형 모양의 색종이를 한 꼭짓점에서 마주 보는 변까지 <b>곧은 선으로 한 번</b> 잘랐습니다. 나누어진 두 조각은 어떤 도형인가요?',
            ans: '삼각형 2개',
            wrong: ['사각형 2개', '삼각형 1개와 사각형 1개', '변이 5개인 도형 2개'],
            lid: '2-1-u2-l2'
          },
          {
            q: '원 모양의 색종이를 반으로 딱 한 번 잘랐습니다. 잘린 반쪽 조각은 원일까요?',
            ans: '아니요, 곧은 선과 뾰족한 곳이 생겨 원이 아닙니다.',
            wrong: ['네, 둥근 부분이 있으므로 원입니다.', '네, 삼각형입니다.', '네, 사각형입니다.'],
            lid: '2-1-u2-l3'
          }
        ];
        const pool = lid ? qs.filter(function (x) { return x.lid === lid; }) : qs;
        const it = rng.pick(pool.length ? pool : qs);
        return {
          fp: 'u21_2_cut_' + it.q.slice(0, 12),
          lessonId: lid || it.lid,
          needsFormulaLine: false,
          sourceTag: '응용 · 색종이 자르기',
          prompt: it.q,
          inputType: 'choice',
          choices: uniqueChoices(rng, it.ans, it.wrong),
          answer: it.ans,
          answerDisplay: it.ans,
          hints: ['머릿속으로 색종이에 자른 선을 그어 보고 잘린 조각의 변 개수를 세어 보세요.', '잘린 선도 새로운 곧은 변이 돼요!', '정답은 ‘' + it.ans + '’이에요!'],
          explanation: it.lid === '2-1-u2-l3'
            ? '자른 곧은 선과 뾰족한 곳이 생기므로 원이 아닙니다.'
            : ('자른 곧은 선을 포함하여 각 조각의 모양을 확인하면 ' + it.ans + '입니다.'),
          parentTip: '실제 색종이나 메모지를 한 번 잘라 보며 확인하면 도형 감각이 크게 자랍니다.'
        };
      }
    },
    {
      id: 'u21_2_lv3_diff_vertices_count',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l7'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const nQuad = rng.int(2, 4);
        const nTri = rng.int(2, 3);
        const vQ = nQuad * 4;
        const vT = nTri * 3;
        const diff = Math.abs(vQ - vT);
        if (diff === 0) return null;
        const more = vQ > vT ? ('사각형 ' + nQuad + '개') : ('삼각형 ' + nTri + '개');
        const less = vQ > vT ? ('삼각형 ' + nTri + '개') : ('사각형 ' + nQuad + '개');
        return {
          fp: 'u21_2_dv_' + nQuad + '_' + nTri,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l2',
          sourceTag: '응용 · 변의 수 비교',
          prompt: '<b>' + more + '</b>의 변의 수의 합은 <b>' + less + '</b>의 변의 수의 합보다 몇 개 더 많은가요?',
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(diff),
          answerDisplay: diff + '개',
          hints: ['사각형 ' + nQuad + '개의 변은 모두 ' + vQ + '개예요.', '삼각형 ' + nTri + '개의 변은 모두 ' + vT + '개예요.', Math.max(vQ, vT) + ' − ' + Math.min(vQ, vT) + ' = ' + diff + '개 더 많아요!'],
          explanation: Math.max(vQ, vT) + ' − ' + Math.min(vQ, vT) + ' = ' + diff + '개 더 많습니다.',
          parentTip: '각 도형의 변의 합을 먼저 따로 구한 뒤 큰 수에서 작은 수를 빼게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv3_cube_add_more',
      lessonIds: ['2-1-u2-l6', '2-1-u2-l7'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const target = rng.pick([9, 10, 12]);
        const stacks = [
          { grid: [[2, 1], [1, 1]], cur: 5 },
          { grid: [[2, 2], [1, 1]], cur: 6 },
          { grid: [[3, 1], [2, 1]], cur: 7 }
        ];
        const it = rng.pick(stacks);
        const need = target - it.cur;
        return {
          fp: 'u21_2_cadd_' + target + '_' + it.cur,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l6',
          sourceTag: '응용 · 쌓기나무 더 쌓기',
          prompt: '쌓기나무를 모두 <b>' + target + '개</b> 사용하여 모양을 완성하려고 합니다. 그림의 모양에서 쌓기나무를 <b>몇 개 더</b> 쌓아야 할까요?',
          visual: { type: 'cube-stack-pos', grid: it.grid, showDir: true },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(need),
          answerDisplay: need + '개',
          hints: ['먼저 그림에 이미 놓인 쌓기나무가 몇 개인지 세어 보세요.', '현재 놓인 쌓기나무는 모두 ' + it.cur + '개예요.', target + ' − ' + it.cur + ' = ' + need + '개 더 쌓아야 해요!'],
          explanation: '현재 ' + it.cur + '개가 놓여 있으므로 ' + target + ' − ' + it.cur + ' = ' + need + '개 더 쌓아야 합니다.',
          parentTip: '그림의 나무를 정확히 센 뒤 전체 목표 개수에서 빼는 2단계 문제입니다.'
        };
      }
    },
    {
      id: 'u21_2_lv3_tangram_3pieces_make',
      lessonIds: ['2-1-u2-l4', '2-1-u2-l7'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const ans = '작은 삼각형 2조각(③, ⑤)과 사각형 1조각(④ 또는 ⑦)';
        return {
          fp: 'u21_2_tg3p_make',
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l4',
          needsFormulaLine: false,
          sourceTag: '응용 · 칠교판 3조각',
          prompt: '칠교판 조각 <b>3개</b>를 이어 붙여 <b>큰 삼각형(① 또는 ②)</b>과 똑같은 삼각형을 만들려고 합니다. 알맞은 조각 묶음은 어느 것인가요?',
          visual: { type: 'tangram-7', highlight: ['③', '④', '⑤'] },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '큰 삼각형 2조각(①, ②)과 사각형 1조각(④)',
            '큰 삼각형 1조각(①)과 사각형 2조각(④, ⑦)',
            '작은 삼각형 2조각(③, ⑤)과 큰 삼각형 1조각(①)'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '큰 삼각형(①, ②)의 크기는 작은 삼각형(③) 4조각 크기와 같아요!',
            '사각형 ④(또는 ⑦) 1조각은 작은 삼각형 2조각 크기와 같아요.',
            '작은 삼각형 2조각 + 사각형 1조각 = 작은 삼각형 4조각 크기가 되어 큰 삼각형과 딱 맞아요!'
          ],
          explanation: '작은 삼각형 2조각(③, ⑤)과 사각형 1조각(④ 또는 ⑦)을 합치면 큰 삼각형(① 또는 ②)과 모양·크기가 똑같은 삼각형을 만들 수 있습니다.',
          parentTip: '칠교판 조각 사이의 크기 비례(작은 삼각형 2개 = ④ = ⑥ = ⑦, 작은 삼각형 4개 = ① = ②)를 놀이로 익혀 보세요.'
        };
      }
    },
    {
      id: 'u21_2_lv3_geoboard_tri_plus_quad',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l7'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const scenarios = [
          { poly: [[1, 1], [4, 1], [4, 3], [1, 3]], line: { from: [2, 1], to: [4, 3] }, ans: '삼각형 1개, 사각형 1개', wrongs: ['삼각형 2개', '사각형 2개', '삼각형 3개'] },
          { poly: [[1, 1], [4, 1], [4, 3], [1, 3]], line: { from: [1, 1], to: [4, 3] }, ans: '삼각형 2개', wrongs: ['사각형 2개', '삼각형 1개, 사각형 1개', '변이 5개인 도형 2개'] }
        ];
        const sc = rng.pick(scenarios);
        return {
          fp: 'u21_2_gbcut_' + sc.line.from.join('') + '_' + sc.line.to.join(''),
          lessonId: lid || '2-1-u2-l2',
          needsFormulaLine: false,
          sourceTag: '응용 · 점판 도형 나누기',
          prompt: '점판 위의 사각형을 빨간 점선으로 한 번 잘랐습니다. 나누어진 두 도형은 무엇인가요?',
          visual: {
            type: 'geoboard-dots',
            cols: 5, rows: 5,
            polygons: [{ points: sc.poly, stroke: '#2563EB' }],
            lines: [{ from: sc.line.from, to: sc.line.to, dashed: true, color: '#EF4444' }]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '점선의 왼쪽 조각과 오른쪽 조각의 변의 개수를 각각 세어 보세요!',
            '변이 3개면 삼각형, 변이 4개면 사각형이에요.'
          ],
          explanation: '각 조각의 곧은 변의 개수를 세어 보면 ' + sc.ans + '입니다.',
          parentTip: '점선의 끝점이 꼭짓점에 닿는지 변 위에 닿는지 살펴보면 나뉘는 도형을 바로 예측할 수 있습니다.'
        };
      }
    },
    {
      id: 'u21_2_lv3_circle_center_fold',
      lessonIds: ['2-1-u2-l3', '2-1-u2-l7'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const ans = '어느 쪽으로 접어도 반으로 똑같이 포개어집니다.';
        return {
          fp: 'u21_2_cfold',
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
          needsFormulaLine: false,
          sourceTag: '응용 · 원의 성질',
          prompt: '원 모양 종이의 한가운데를 지나도록 반으로 접었습니다. 원의 특징으로 <b>바른 것</b>을 고르세요.',
          visual: { type: 'shape-gallery', items: [{ label: '원 모양 종이', kind: 'circle', color: '#EC4899' }] },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '접은 자국이 뾰족한 꼭짓점이 되어 삼각형이 됩니다.',
            '한 방향으로만 반으로 똑같이 포개어집니다.',
            '반으로 접은 모양도 여전히 원입니다.'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '원은 어느 쪽에서 보아도 똑같이 둥글어요!',
            '따라서 한가운데를 지나게 접으면 어느 방향으로 접어도 두 반쪽이 완전히 겹쳐요.'
          ],
          explanation: '원은 어느 방향에서 보아도 똑같이 둥글기 때문에 한가운데를 지나게 접으면 항상 똑같이 포개어집니다.',
          parentTip: '동그란 색종이를 직접 접어 보며 어느 방향으로 접어도 똑같이 포개어지는 성질을 느끼게 해 주세요.'
        };
      }
    },

    /* ======================== LV.4 ★심화문제 (8종) ======================== */
    {
      id: 'u21_2_lv4_hidden_triangles',
      lessonIds: ['2-1-u2-l1', '2-1-u2-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const cases = [
          { pat: 'tri-split-2', ans: 3, h1: '작은 삼각형 1개짜리가 2개 있어요.', h2: '2개를 합친 큰 삼각형이 1개 있어요! (2 + 1)' },
          { pat: 'tri-split-3', ans: 6, h1: '1조각짜리 삼각형이 3개, 2조각 합친 삼각형이 2개 있어요.', h2: '3조각 모두 합친 큰 삼각형이 1개! (3 + 2 + 1)' },
          { pat: 'quad-diag', ans: 8, h1: '작은 1조각짜리 삼각형이 4개 있어요.', h2: '2조각을 합쳐 만든 큰 삼각형도 4개(위·아래·왼쪽·오른쪽) 있어요! (4 + 4)' }
        ];
        const pool = lid === '2-1-u2-l1' ? cases.filter(function (c) { return c.pat !== 'quad-diag'; }) : cases;
        const it = rng.pick(pool);
        return {
          fp: 'u21_2_htri_' + it.pat,
          lessonId: lid || '2-1-u2-l7',
          needsFormulaLine: false,
          sourceTag: '★심화 · 숨은 삼각형 세기',
          prompt: '그림에서 찾을 수 있는 크고 작은 <b>삼각형</b>은 모두 몇 개인가요?',
          visual: { type: 'hidden-shapes', pattern: it.pat },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(it.ans),
          answerDisplay: it.ans + '개',
          hints: [it.h1, it.h2, '모두 합치면 ' + it.ans + '개예요!'],
          explanation: it.h1 + ' ' + it.h2 + ' 따라서 삼각형은 모두 ' + it.ans + '개입니다.',
          parentTip: '조각마다 ①, ②, ③ 번호를 붙이고 ‘1개짜리 → 2개짜리 → 전체’ 순으로 적으면 빠짐없이 셀 수 있습니다!'
        };
      }
    },
    {
      id: 'u21_2_lv4_hidden_quads',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const cases = [
          { pat: 'quad-row-2', ans: 3, h1: '작은 사각형 1칸짜리가 2개 있어요.', h2: '2칸을 합친 큰 사각형이 1개 있어요! (2 + 1)' },
          { pat: 'quad-row-3', ans: 6, h1: '1칸짜리 3개, 옆으로 2칸 합친 것 2개가 있어요.', h2: '3칸 모두 합친 큰 사각형 1개! (3 + 2 + 1)' },
          { pat: 'quad-grid-2x2', ans: 9, h1: '1칸짜리 4개 + 가로 2칸짜리 2개 + 세로 2칸짜리 2개!', h2: '4칸 모두 합친 큰 사각형 1개까지 더하면 4+2+2+1 = 9개!' }
        ];
        const it = rng.pick(cases);
        return {
          fp: 'u21_2_hqd_' + it.pat,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l7',
          needsFormulaLine: false,
          sourceTag: '★심화 · 숨은 사각형 세기',
          prompt: '그림에서 찾을 수 있는 크고 작은 <b>사각형</b>은 모두 몇 개인가요?',
          visual: { type: 'hidden-shapes', pattern: it.pat },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(it.ans),
          answerDisplay: it.ans + '개',
          hints: [it.h1, it.h2, '모두 합치면 ' + it.ans + '개예요!'],
          explanation: it.h1 + ' ' + it.h2 + ' 따라서 사각형은 모두 ' + it.ans + '개입니다.',
          parentTip: '네 칸 격자 사각형 9개 찾기는 초2 사고력 문제집의 대표적인 명문제입니다!'
        };
      }
    },
    {
      id: 'u21_2_lv4_tangram_total_sides',
      lessonIds: ['2-1-u2-l4', '2-1-u2-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const mode = rng.pick(['all', 'tri_only', 'diff']);
        if (mode === 'all') {
          return {
            fp: 'u21_2_tgs_all',
            lessonId: (ctx && ctx.lessonId) || '2-1-u2-l4',
            sourceTag: '★심화 · 칠교판 변의 합',
            prompt: '칠교판 7조각을 모두 따로 떨어뜨려 놓았을 때, 7조각의 <b>변의 수의 합</b>은 모두 몇 개인가요?',
            visual: { type: 'tangram-7' },
            inputType: 'keypad',
            answerUnit: '개',
            answer: '23',
            answerDisplay: '23개',
            hints: ['칠교판은 삼각형 5조각과 사각형 2조각으로 이루어져 있어요.', '삼각형 5개의 변: 3+3+3+3+3 = 15개, 사각형 2개의 변: 4+4 = 8개!', '15 + 8 = 23개예요!'],
            explanation: '삼각형 5조각(15개) + 사각형 2조각(8개) = 23개입니다.',
            parentTip: '칠교판 구성을 기억해 덧셈으로 해결하는 훌륭한 사고력 문제입니다.'
          };
        }
        if (mode === 'tri_only') {
          return {
            fp: 'u21_2_tgs_tri',
            lessonId: (ctx && ctx.lessonId) || '2-1-u2-l4',
            sourceTag: '★심화 · 칠교판 꼭짓점',
            prompt: '칠교판의 7조각 중 <b>삼각형 조각 5개</b>의 꼭짓점을 모두 더하면 몇 개인가요?',
            visual: { type: 'tangram-7', highlight: ['①', '②', '③', '⑤', '⑥'] },
            inputType: 'keypad',
            answerUnit: '개',
            answer: '15',
            answerDisplay: '15개',
            hints: ['삼각형 1개에는 꼭짓점이 3개 있어요.', '3을 5번 더해 보세요: 3 + 3 + 3 + 3 + 3', '모두 15개예요!'],
            explanation: '삼각형 1개의 꼭짓점은 3개이므로 5개의 합은 3+3+3+3+3 = 15개입니다.',
            parentTip: '조각 크기가 달라도 삼각형이면 꼭짓점은 항상 3개임을 확인해 주세요.'
          };
        }
        return {
          fp: 'u21_2_tgs_diff',
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l4',
          sourceTag: '★심화 · 칠교판 변의 차',
          prompt: '칠교판에서 <b>삼각형 5조각의 변의 합</b>은 <b>사각형 2조각의 변의 합</b>보다 몇 개 더 많은가요?',
          visual: { type: 'tangram-7' },
          inputType: 'keypad',
          answerUnit: '개',
          answer: '7',
          answerDisplay: '7개',
          hints: ['삼각형 5조각의 변의 합은 3+3+3+3+3 = 15개예요.', '사각형 2조각의 변의 합은 4+4 = 8개예요.', '15 − 8 = 7개 더 많아요!'],
          explanation: '삼각형 5개(15개) − 사각형 2개(8개) = 7개 더 많습니다.',
          parentTip: '두 그룹의 합을 각각 구한 뒤 빼는 2단계 사고력을 길러 줍니다.'
        };
      }
    },
    {
      id: 'u21_2_lv4_guess_shape_mix',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const nQuad = rng.int(1, 3);
        const nTri = rng.int(1, 3);
        const totalShapes = nQuad + nTri;
        const totalSides = nQuad * 4 + nTri * 3;
        return {
          fp: 'u21_2_gsm_' + nQuad + '_' + nTri,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l7',
          sourceTag: '★심화 · 도형 개수 추론',
          prompt: '삼각형과 사각형 카드가 합쳐서 모두 <b>' + totalShapes + '장</b> 있습니다. 이 카드들의 <b>변의 수를 모두 더했더니 ' + totalSides + '개</b>였습니다. 이 중에서 <b>사각형 카드</b>는 몇 장인가요?',
          inputType: 'keypad',
          answerUnit: '장',
          answer: String(nQuad),
          answerDisplay: nQuad + '장 (삼각형 ' + nTri + '장)',
          hints: [
            '만약 ' + totalShapes + '장이 모두 삼각형이었다면 변은 모두 ' + (totalShapes * 3) + '개였을 거예요.',
            '실제 변은 ' + totalSides + '개로, ' + (totalSides - totalShapes * 3) + '개 더 많아요!',
            '삼각형 1장을 사각형으로 바꿀 때마다 변이 1개씩 늘어나므로 사각형은 ' + nQuad + '장이에요!'
          ],
          explanation: '모두 삼각형이면 변이 ' + (totalShapes * 3) + '개이고, 실제보다 ' + nQuad + '개 부족하므로 사각형이 ' + nQuad + '장, 삼각형이 ' + nTri + '장입니다.',
          parentTip: '‘모두 삼각형이라고 가정하고 남는 변 개수만큼 사각형으로 바꾸기’는 초등 사고력의 왕도입니다!'
        };
      }
    },
    {
      id: 'u21_2_lv4_cube_floors_diff',
      lessonIds: ['2-1-u2-l6', '2-1-u2-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const stacks = [
          { grid: [[3, 2], [1, 1]], f1: 4, f2: 2, f3: 1 },
          { grid: [[3, 2], [2, 1]], f1: 4, f2: 3, f3: 1 },
          { grid: [[3, 3], [2, 1]], f1: 4, f2: 3, f3: 2 }
        ];
        const it = rng.pick(stacks);
        const total = it.f1 + it.f2 + it.f3;
        return {
          fp: 'u21_2_cfd_' + JSON.stringify(it.grid),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l6',
          sourceTag: '★심화 · 층별 쌓기나무',
          prompt: '그림과 같이 쌓기나무를 3층까지 쌓았습니다. <b>1층에 놓인 쌓기나무</b>와 <b>2층·3층에 놓인 쌓기나무</b>를 모두 합치면 몇 개인가요?',
          visual: { type: 'cube-stack-pos', grid: it.grid, showDir: true },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(total),
          answerDisplay: total + '개 (1층 ' + it.f1 + ', 2층 ' + it.f2 + ', 3층 ' + it.f3 + ')',
          hints: ['1층(바닥)에는 가려진 것까지 모두 ' + it.f1 + '개가 놓여 있어요.', '2층에는 ' + it.f2 + '개, 3층에는 ' + it.f3 + '개가 있어요.', it.f1 + ' + ' + it.f2 + ' + ' + it.f3 + ' = ' + total + '개예요!'],
          explanation: '1층 ' + it.f1 + '개 + 2층 ' + it.f2 + '개 + 3층 ' + it.f3 + '개 = 모두 ' + total + '개입니다.',
          parentTip: '층별로 나누어 세면(1층 → 2층 → 3층) 복잡한 쌓기나무도 정확히 셀 수 있습니다.'
        };
      }
    },
    {
      id: 'u21_2_lv4_circle_count_parts',
      lessonIds: ['2-1-u2-l3', '2-1-u2-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const nCircle = rng.int(2, 4);
        const nTri = rng.int(1, 3);
        const nQuad = rng.int(1, 3);
        const ans = nTri * 3 + nQuad * 4;
        return {
          fp: 'u21_2_ccp_' + nCircle + '_' + nTri + '_' + nQuad,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
          sourceTag: '★심화 · 원의 꼭짓점 함정',
          prompt: '책상 위에 <b>원 ' + nCircle + '개</b>, <b>삼각형 ' + nTri + '개</b>, <b>사각형 ' + nQuad + '개</b>가 놓여 있습니다. 이 도형들의 <b>꼭짓점</b>은 모두 몇 개인가요?',
          visual: {
            type: 'shape-gallery',
            items: [
              { label: '원 ' + nCircle + '개', kind: 'circle', color: '#EC4899' },
              { label: '삼각형 ' + nTri + '개', kind: 'triangle', color: '#3B82F6' },
              { label: '사각형 ' + nQuad + '개', kind: 'quad', color: '#10B981' }
            ]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: ['함정에 속지 마세요! 원은 뾰족한 꼭짓점이 0개예요!', '삼각형 ' + nTri + '개의 꼭짓점: ' + (nTri * 3) + '개, 사각형 ' + nQuad + '개의 꼭짓점: ' + (nQuad * 4) + '개!', '0 + ' + (nTri * 3) + ' + ' + (nQuad * 4) + ' = ' + ans + '개예요!'],
          explanation: '원은 꼭짓점이 0개이므로 삼각형(' + (nTri * 3) + '개)과 사각형(' + (nQuad * 4) + '개)의 꼭짓점만 더하면 ' + ans + '개입니다.',
          parentTip: '원의 꼭짓점이 0개라는 성질을 자연스럽게 확인하는 좋은 응용 문제입니다.'
        };
      }
    },
    {
      id: 'u21_2_lv4_cube_build_rect_box',
      lessonIds: ['2-1-u2-l6', '2-1-u2-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const stacks = [
          { grid: [[2, 1], [1, 1]], cur: 5, boxTotal: 8 },
          { grid: [[2, 2], [1, 1]], cur: 6, boxTotal: 8 },
          { grid: [[2, 1], [2, 1]], cur: 6, boxTotal: 8 }
        ];
        const it = rng.pick(stacks);
        const need = it.boxTotal - it.cur;
        return {
          fp: 'u21_2_cbox_' + it.cur,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l7',
          sourceTag: '★심화 · 빈틈없이 채우기',
          prompt: '그림의 쌓기나무 모양에 쌓기나무를 빈틈없이 더 쌓아 <b>바닥 4칸이 모두 2층</b>인 반듯한 상자 모양을 만들려고 합니다. 쌓기나무가 몇 개 더 필요할까요?',
          visual: { type: 'cube-stack-pos', grid: it.grid, showDir: true },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(need),
          answerDisplay: need + '개 (전체 8개 − 현재 ' + it.cur + '개)',
          hints: [
            '바닥 4칸이 모두 2층이면 1층 4개 + 2층 4개 = 모두 8개가 필요해요!',
            '지금 그림에 놓인 쌓기나무는 모두 ' + it.cur + '개예요.',
            '8 − ' + it.cur + ' = ' + need + '개 더 필요해요!'
          ],
          explanation: '바닥 4칸이 모두 2층이면 8개이므로 8 − ' + it.cur + ' = ' + need + '개 더 필요합니다.',
          parentTip: '완성될 입체 모양의 전체 개수(8개)를 먼저 구한 뒤 현재 개수를 빼는 공간 감각 문제입니다.'
        };
      }
    },
    {
      id: 'u21_2_lv4_tangram_make_quad_pair',
      lessonIds: ['2-1-u2-l4', '2-1-u2-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const ans = '작은 삼각형 2조각(③, ⑤) 또는 큰 삼각형 2조각(①, ②)';
        return {
          fp: 'u21_2_tg_qpair',
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l4',
          needsFormulaLine: false,
          sourceTag: '★심화 · 칠교판 사각형 만들기',
          prompt: '칠교판 조각 중 <b>모양과 크기가 같은 삼각형 2조각</b>을 맞대어 <b>사각형</b>을 만들려고 합니다. 알맞게 짝지은 것을 고르세요.',
          visual: { type: 'tangram-7' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '큰 삼각형 1조각(①)과 작은 삼각형 1조각(③)',
            '사각형 1조각(④)과 원 1조각',
            '큰 삼각형 1조각(①)과 중간 삼각형 1조각(⑥)'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '모양과 크기가 같은 삼각형 2조각을 가장 긴 변끼리 맞대면 반듯한 사각형이 돼요!',
            '칠교판에서 모양과 크기가 같은 삼각형 쌍은 (①, ②)와 (③, ⑤)예요.'
          ],
          explanation: '모양과 크기가 같은 삼각형 2조각(①과 ②, 또는 ③과 ⑤)을 맞대면 사각형을 만들 수 있습니다.',
          parentTip: '칠교판의 모양·크기가 같은 삼각형 2조각으로 삼각형과 사각형을 모두 만들 수 있음을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv1_side_vertex_slot',
      lessonIds: ['2-1-u2-l1', '2-1-u2-l2'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const lid = (ctx && ctx.lessonId) || '2-1-u2-l1';
        const isTri = lid === '2-1-u2-l1';
        const name = isTri ? '삼각형' : '사각형';
        const kind = isTri ? rng.pick(['triangle', 'triangle-tilt']) : rng.pick(['quad', 'quad-tilt']);
        const n = isTri ? 3 : 4;
        const col = isTri ? '#3B82F6' : '#10B981';
        return {
          fp: 'u21_2_svs_' + kind,
          lessonId: lid,
          sourceTag: '교과서 원형 · 변과 꼭짓점',
          prompt: '그림의 <b>' + name + '</b>에서 <b>변</b>의 수와 <b>꼭짓점</b>의 수를 함께 써넣으세요.',
          visual: { type: 'shape-gallery', items: [{ kind: kind, color: col, showParts: true }] },
          inputType: 'multi-slot',
          slots: [
            { id: 's', label: '변(개)', maxLen: 1 },
            { id: 'v', label: '꼭짓점(개)', maxLen: 1 }
          ],
          answer: [String(n), String(n)],
          answerDisplay: '변 ' + n + '개, 꼭짓점 ' + n + '개',
          hints: [
            '곧은 선을 ‘변’, 두 변이 만나 뾰족한 점을 ‘꼭짓점’이라고 해요.',
            name + '의 변은 ' + n + '개, 꼭짓점도 ' + n + '개예요!'
          ],
          explanation: name + '은 변이 ' + n + '개, 꼭짓점이 ' + n + '개입니다.',
          parentTip: '변과 꼭짓점을 한 번에 세어 보며 개수가 같다는 성질을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv2_find_all_shapes_chip',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l3'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const lid = (ctx && ctx.lessonId) || '2-1-u2-l3';
        const labels = ['가', '나', '다', '라', '마'];
        const cols = ['#3B82F6', '#10B981', '#F59E0B', '#EC4899', '#6366F1'];
        const targetPool = lid === '2-1-u2-l2'
          ? [
              { name: '삼각형', okKinds: ['triangle', 'triangle-tilt'], dists: ['open-tri', 'curved-tri', 'open-quad', 'curved-quad', 'quad'] },
              { name: '사각형', okKinds: ['quad', 'quad-tilt'], dists: ['open-quad', 'curved-quad', 'open-tri', 'curved-tri', 'triangle'] }
            ]
          : [
              { name: '삼각형', okKinds: ['triangle', 'triangle-tilt'], dists: ['open-tri', 'curved-tri', 'quad', 'circle', 'semicircle'] },
              { name: '사각형', okKinds: ['quad', 'quad-tilt'], dists: ['open-quad', 'curved-quad', 'triangle', 'circle', 'oval'] },
              { name: '원', okKinds: ['circle', 'circle'], dists: ['oval', 'semicircle', 'open-circle', 'triangle', 'quad'] }
            ];
        const t = rng.pick(targetPool);
        const picks = rng.shuffle(t.okKinds.slice().concat(rng.shuffle(t.dists).slice(0, 3)));
        const hitLabels = [];
        const items = picks.map(function (k, i) {
          if (t.okKinds.indexOf(k) !== -1) hitLabels.push(labels[i]);
          return { label: labels[i], kind: k, color: cols[i] };
        });
        const l1 = hitLabels[0];
        const l2 = hitLabels[1];
        return {
          fp: 'u21_2_fasc_' + t.name + '_' + picks.join('-'),
          lessonId: lid,
          sourceTag: '교과서 원형 · 도형 모두 찾기',
          prompt: '다음 도형 중에서 <b>' + t.name + '</b>을 <b>모두</b> 찾아 기호를 눌러 나타내세요.',
          visual: { type: 'shape-gallery', items: items, fullWidth: true },
          inputType: 'chip-pad',
          chips: labels.slice(),
          chipSeparator: ' ',
          answer: l1 + ' ' + l2,
          acceptAnswers: [l1 + ' ' + l2, l2 + ' ' + l1],
          answerDisplay: l1 + ', ' + l2,
          hints: [
            t.name === '원'
              ? '어느 쪽에서 보아도 똑같이 둥글고 끊어진 곳이 없는 도형 2개를 찾아요.'
              : ('곧은 선 ' + (t.name === '삼각형' ? '3' : '4') + '개로 완전히 둘러싸인 도형 2개를 찾아요.'),
            '찾은 도형은 ' + l1 + ', ' + l2 + '예요!'
          ],
          explanation: '주어진 도형 중에서 ' + t.name + '은 ' + l1 + ', ' + l2 + ' 모두 2개입니다.',
          parentTip: '비슷하지만 구부러지거나 끊어진 도형을 빼고 조건에 맞는 도형만 모두 고르게 연습해 주세요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-1-u2', templates);
})(window);
