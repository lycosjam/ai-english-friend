/* =========================================================
   grades/g2/bank-2-1-u2.js · 2학년 1학기 2단원 [여러 가지 도형] 정석 Lv.1~2 (26종)
   - 2022 개정 2-1 교과서(32~59쪽) & 수학익힘(19~32쪽) 7개 차시 원형 완전 구성
   - 구조화 분리: 정석 Lv.3~4는 bank-2-1-u2-lv34.js, 변형·오개념·PDF전용은 variants/2-1-u2-*.js
   - 선행 금지: 직각·정사각형·직사각형·평행사변형·사다리꼴·마름모·오각형·육각형·곱셈·나눗셈 기호 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  function uniqueChoices(rng, correct, candidates) {
    const set = [String(correct)];
    (candidates || []).forEach(function (c) {
      const s = String(c == null ? '' : c).trim();
      if (s && set.indexOf(s) === -1 && set.length < 4) set.push(s);
    });
    return rng.shuffle(set);
  }

  function makePermAccepts(arr, sep) {
    const out = [];
    const sepStr = sep != null ? sep : ' ';
    function perm(prefix, rest) {
      if (!rest.length) { out.push(prefix.join(sepStr)); return; }
      for (let i = 0; i < rest.length; i++) {
        perm(prefix.concat([rest[i]]), rest.slice(0, i).concat(rest.slice(i + 1)));
      }
    }
    if (arr.length <= 4) perm([], arr);
    else { out.push(arr.join(sepStr)); out.push(arr.slice().reverse().join(sepStr)); }
    return out;
  }

  const LABELS = ['가', '나', '다', '라'];

  const templates = [
    /* ======================== LV.1 기본·개념 (12종) ======================== */
    {
      id: 'u21_2_lv1_find_tri',
      lessonIds: ['2-1-u2-l1', '2-1-u2-l7'],
      level: 1,
      family: 'f_find_tri',
      drillEligible: true,
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const triKind = rng.pick(['triangle', 'triangle-tilt']);
        const wrongs = rng.shuffle(['quad', 'circle', 'open-tri', 'curved-tri', 'five-sides']).slice(0, 3);
        const kinds = rng.shuffle([triKind].concat(wrongs));
        const ansIdx = kinds.indexOf(triKind);
        const ans = LABELS[ansIdx];
        const cols = ['#6366F1', '#10B981', '#F59E0B', '#EC4899'];
        return {
          fp: 'u21_2_ftri_' + kinds.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l1',
          sourceTag: '교과서 개념',
          prompt: '다음 도형 중에서 <b>삼각형</b>을 찾아 기호를 고르세요.',
          visual: {
            type: 'shape-gallery',
            items: kinds.map(function (k, i) { return { label: LABELS[i], kind: k, color: cols[i] }; })
          },
          inputType: 'choice',
          choices: LABELS.slice(),
          answer: ans,
          answerDisplay: ans,
          hints: ['삼각형은 곧은 선 3개로 빈틈없이 둘러싸인 도형이에요.', '곧은 선 3개와 꼭짓점 3개가 있는 도형은 ' + ans + '예요.'],
          explanation: ko.w(ans, '은/는') + ' 곧은 선 3개로 둘러싸인 삼각형입니다.',
          parentTip: '기울어지거나 뾰족하게 놓인 삼각형도 변이 3개, 꼭짓점이 3개이면 모두 삼각형임을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv1_find_quad',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l7'],
      level: 1,
      family: 'f_find_quad',
      drillEligible: true,
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const quadKind = rng.pick(['quad', 'quad-tilt']);
        const wrongs = rng.shuffle(['triangle', 'circle', 'open-quad', 'curved-quad', 'five-sides']).slice(0, 3);
        const kinds = rng.shuffle([quadKind].concat(wrongs));
        const ansIdx = kinds.indexOf(quadKind);
        const ans = LABELS[ansIdx];
        const cols = ['#3B82F6', '#F97316', '#10B981', '#8B5CF6'];
        return {
          fp: 'u21_2_fquad_' + kinds.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l2',
          sourceTag: '교과서 개념',
          prompt: '다음 도형 중에서 <b>사각형</b>을 찾아 기호를 고르세요.',
          visual: {
            type: 'shape-gallery',
            items: kinds.map(function (k, i) { return { label: LABELS[i], kind: k, color: cols[i] }; })
          },
          inputType: 'choice',
          choices: LABELS.slice(),
          answer: ans,
          answerDisplay: ans,
          hints: ['사각형은 곧은 선 4개로 빈틈없이 둘러싸인 도형이에요.', '변이 4개, 꼭짓점이 4개인 도형은 ' + ans + '예요.'],
          explanation: ko.w(ans, '은/는') + ' 곧은 선 4개로 둘러싸인 사각형입니다.',
          parentTip: '선이 끊어져 있거나 한쪽이 둥글면 사각형이 아님을 함께 짚어 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv1_find_circle',
      lessonIds: ['2-1-u2-l3'],
      level: 1,
      family: 'f_find_circle',
      drillEligible: true,
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const wrongs = rng.shuffle(['oval', 'semicircle', 'open-circle', 'triangle', 'quad']).slice(0, 3);
        const kinds = rng.shuffle(['circle'].concat(wrongs));
        const ansIdx = kinds.indexOf('circle');
        const ans = LABELS[ansIdx];
        const cols = ['#0EA5E9', '#EC4899', '#F59E0B', '#10B981'];
        return {
          fp: 'u21_2_fcir_' + kinds.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
          sourceTag: '교과서 개념',
          prompt: '다음 도형 중에서 <b>원</b>을 찾아 기호를 고르세요.',
          visual: {
            type: 'shape-gallery',
            items: kinds.map(function (k, i) { return { label: LABELS[i], kind: k, color: cols[i] }; })
          },
          inputType: 'choice',
          choices: LABELS.slice(),
          answer: ans,
          answerDisplay: ans,
          hints: ['원은 어느 쪽에서 보아도 똑같이 동그랗고 끊어진 곳이 없어요.', '완전히 동그란 원은 ' + ans + '예요.'],
          explanation: ko.w(ans, '은/는') + ' 길쭉하거나 찌그러지지 않고 끊어진 곳이 없는 원입니다.',
          parentTip: '길쭉한 모양이나 반달 모양, 끊어진 선은 원이 아님을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv1_side_vertex_slot',
      lessonIds: ['2-1-u2-l1', '2-1-u2-l2'],
      level: 1,
      family: 'f_parts_basic',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const isTri = (ctx && ctx.lessonId === '2-1-u2-l1') ? true : ((ctx && ctx.lessonId === '2-1-u2-l2') ? false : rng.bool());
        const name = isTri ? '삼각형' : '사각형';
        const cnt = isTri ? 3 : 4;
        const kind = isTri ? rng.pick(['triangle', 'triangle-tilt']) : rng.pick(['quad', 'quad-tilt']);
        return {
          fp: 'u21_2_svs_' + kind,
          lessonId: (ctx && ctx.lessonId) || (isTri ? '2-1-u2-l1' : '2-1-u2-l2'),
          sourceTag: '교과서 원형 · 변과 꼭짓점',
          prompt: '그림의 <b>' + name + '</b>에서 <b>변</b>의 수와 <b>꼭짓점</b>의 수를 각각 써넣으세요.',
          visual: {
            type: 'shape-gallery',
            items: [{ label: name, kind: kind, color: isTri ? '#6366F1' : '#10B981', showParts: true }]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'side', label: '변(개)', maxLen: 1 },
            { id: 'vtx', label: '꼭짓점(개)', maxLen: 1 }
          ],
          answer: [String(cnt), String(cnt)],
          answerDisplay: '변 ' + cnt + '개, 꼭짓점 ' + cnt + '개',
          hints: ['곧은 선이 변, 두 곧은 선이 만나는 점이 꼭짓점이에요.', ko.w(name, '은/는') + ' 변 ' + cnt + '개, 꼭짓점 ' + cnt + '개예요.'],
          explanation: ko.w(name, '은/는') + ' 변이 ' + cnt + '개, 꼭짓점이 ' + cnt + '개입니다.',
          parentTip: '익힘 20쪽 2번·22쪽 2번 원형입니다. 변과 꼭짓점의 뜻도 함께 말로 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv1_circle_zero_parts',
      lessonIds: ['2-1-u2-l3'],
      level: 1,
      family: 'f_circle_props',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const askPart = rng.pick(['변', '꼭짓점']);
        return {
          fp: 'u21_2_czp_' + askPart,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
          sourceTag: '교과서 개념 · 원의 특징',
          prompt: '그림의 <b>원</b>에는 <b>' + askPart + '</b>' + ko.j(askPart, '이/가') + ' 몇 개 있나요?',
          visual: { type: 'shape-gallery', items: [{ label: '원', kind: 'circle', color: '#0EA5E9' }] },
          inputType: 'keypad',
          answerUnit: '개',
          answer: '0',
          answerDisplay: '0개',
          hints: ['원은 곧은 선도 없고 뾰족하게 만나는 곳도 없어요.', '따라서 원의 ' + ko.w(askPart, '은/는') + ' 0개예요.'],
          explanation: '원은 곧은 선과 뾰족한 부분이 없으므로 ' + ko.w(askPart, '이/가') + ' 0개입니다.',
          parentTip: '원의 변과 꼭짓점이 모두 0개임을 정확히 인지하도록 짚어 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv1_everyday_shape',
      lessonIds: ['2-1-u2-l1', '2-1-u2-l2', '2-1-u2-l3', '2-1-u2-l7'],
      level: 1,
      family: 'f_everyday_shape',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const list = [
          { obj: '트라이앵글 악기', ans: '삼각형', lid: '2-1-u2-l1' },
          { obj: '세모 모양 김밥', ans: '삼각형', lid: '2-1-u2-l1' },
          { obj: '교실 칠판', ans: '사각형', lid: '2-1-u2-l2' },
          { obj: '수학 교과서 표지', ans: '사각형', lid: '2-1-u2-l2' },
          { obj: '100원 동전', ans: '원', lid: '2-1-u2-l3' },
          { obj: '둥근 벽시계', ans: '원', lid: '2-1-u2-l3' }
        ];
        const lFilter = ctx && ctx.lessonId;
        const pool = (lFilter && lFilter !== '2-1-u2-l7') ? list.filter(function (x) { return x.lid === lFilter; }) : list;
        const it = rng.pick(pool.length ? pool : list);
        const cands = lFilter === '2-1-u2-l1'
          ? ['삼각형', '네모 모양', '둥근 모양', '모양 없음']
          : (lFilter === '2-1-u2-l2' ? ['삼각형', '사각형', '둥근 모양', '모양 없음'] : ['삼각형', '사각형', '원', '모양 없음']);
        return {
          fp: 'u21_2_ev_' + it.obj.slice(0, 4) + '_' + (lFilter || it.lid),
          lessonId: lFilter || it.lid,
          sourceTag: '익힘 핵심개념',
          prompt: '우리 주변의 <b>' + it.obj + '</b>' + ko.j(it.obj, '은/는') + ' 어떤 도형 모양일까요?',
          inputType: 'choice',
          choices: uniqueChoices(rng, it.ans, cands),
          answer: it.ans,
          answerDisplay: it.ans,
          hints: [it.obj + '의 테두리 모양을 머릿속에 떠올려 보세요.', it.ans + ' 모양이에요.'],
          explanation: ko.w(it.obj, '은/는') + ' ' + it.ans + ' 모양입니다.',
          parentTip: '집이나 교실에서 배운 도형 모양의 물건을 함께 찾아보며 연결해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv1_tangram_count',
      lessonIds: ['2-1-u2-l4'],
      level: 1,
      family: 'f_tangram_basic',
      drillEligible: true,
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const qs = [
          { fp: 'all', q: '칠교판은 모두 몇 개의 조각으로 이루어져 있나요?', ans: 7, exp: '칠교판은 모두 7조각(삼각형 5개 + 사각형 2개)입니다.' },
          { fp: 'tri', q: '칠교판 7조각 중에서 <b>삼각형</b> 조각은 모두 몇 개인가요?', ans: 5, exp: '삼각형 조각은 ①, ②, ③, ⑤, ⑥으로 모두 5개입니다.' },
          { fp: 'quad', q: '칠교판 7조각 중에서 <b>사각형</b> 조각은 모두 몇 개인가요?', ans: 2, exp: '사각형 조각은 ④, ⑦로 모두 2개입니다.' }
        ];
        const it = rng.pick(qs);
        return {
          fp: 'u21_2_tgc_' + it.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l4',
          sourceTag: '교과서 개념 · 칠교판',
          prompt: it.q,
          visual: { type: 'tangram-7' },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(it.ans),
          answerDisplay: it.ans + '개',
          hints: ['칠교판 그림에서 변이 3개인 조각과 4개인 조각을 세어 보세요.', '정답은 ' + it.ans + '개예요.'],
          explanation: it.exp,
          parentTip: '교과서 48쪽처럼 칠교판 7조각 = 삼각형 5개 + 사각형 2개 구성을 익혀 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv1_tangram_piece_kind',
      lessonIds: ['2-1-u2-l4'],
      level: 1,
      family: 'f_tangram_classify',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const pieces = [
          { n: '①', kind: '삼각형' },
          { n: '②', kind: '삼각형' },
          { n: '③', kind: '삼각형' },
          { n: '④', kind: '사각형' },
          { n: '⑤', kind: '삼각형' },
          { n: '⑥', kind: '삼각형' },
          { n: '⑦', kind: '사각형' }
        ];
        const p = rng.pick(pieces);
        return {
          fp: 'u21_2_tgpk_' + p.n,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l4',
          sourceTag: '익힘 원형 · 칠교 조각 분류',
          prompt: '칠교판에서 색이 진하게 표시된 <b>' + p.n + '번 조각</b>은 어떤 도형인가요?',
          visual: { type: 'tangram-7', highlight: [p.n] },
          inputType: 'choice',
          choices: uniqueChoices(rng, p.kind, ['삼각형', '사각형', '원', '알 수 없음']),
          answer: p.kind,
          answerDisplay: p.kind,
          hints: [p.n + '번 조각의 변이 몇 개인지 세어 보세요.', '변이 ' + (p.kind === '삼각형' ? '3개이므로 삼각형' : '4개이므로 사각형') + '이에요.'],
          explanation: p.n + '번 조각은 곧은 선이 ' + (p.kind === '삼각형' ? '3개이므로 삼각형' : '4개이므로 사각형') + '입니다.',
          parentTip: '익힘 26쪽 1번 원형입니다. ⑦번처럼 기울어진 조각도 변이 4개이므로 사각형임을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv1_cube_ref_dir',
      lessonIds: ['2-1-u2-l5'],
      level: 1,
      family: 'f_cube_direction',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const scenarios = [
          {
            fp: 'front',
            q: '<b>빨간색 쌓기나무의 앞</b>에 놓인 쌓기나무의 기호를 고르세요.',
            grid: [[2, 1], [1, 0]],
            redAt: [0, 0, 0],
            labels: [
              { r: 0, c: 0, z: 1, text: '㉠' },
              { r: 0, c: 1, z: 0, text: '㉡' },
              { r: 1, c: 0, z: 0, text: '㉢' }
            ],
            ans: '㉢',
            exp: '내가 보고 있는 쪽(▲ 앞) 방향에 놓인 쌓기나무는 ㉢입니다.'
          },
          {
            fp: 'right',
            q: '<b>빨간색 쌓기나무의 오른쪽</b>에 놓인 쌓기나무의 기호를 고르세요.',
            grid: [[2, 1], [1, 0]],
            redAt: [0, 0, 0],
            labels: [
              { r: 0, c: 0, z: 1, text: '㉠' },
              { r: 0, c: 1, z: 0, text: '㉡' },
              { r: 1, c: 0, z: 0, text: '㉢' }
            ],
            ans: '㉡',
            exp: '오른쪽(▶) 방향에 놓인 쌓기나무는 ㉡입니다.'
          },
          {
            fp: 'top',
            q: '<b>빨간색 쌓기나무의 위</b>에 놓인 쌓기나무의 기호를 고르세요.',
            grid: [[2, 1], [1, 0]],
            redAt: [0, 0, 0],
            labels: [
              { r: 0, c: 0, z: 1, text: '㉠' },
              { r: 0, c: 1, z: 0, text: '㉡' },
              { r: 1, c: 0, z: 0, text: '㉢' }
            ],
            ans: '㉠',
            exp: '빨간색 쌓기나무 바로 위에 놓인 쌓기나무는 ㉠입니다.'
          }
        ];
        const sc = rng.pick(scenarios);
        return {
          fp: 'u21_2_crd_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l5',
          sourceTag: '익힘 원형 · 위치 기호 찾기',
          prompt: sc.q,
          visual: {
            type: 'cube-labeled-pos',
            grid: sc.grid,
            redAt: sc.redAt,
            labels: sc.labels,
            showDir: true
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, ['㉠', '㉡', '㉢', '없음']),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['그림 아래의 ‘▲ 앞’과 ‘오른쪽 ▶’ 표시를 먼저 확인하세요.', '정답은 ' + sc.ans + '예요.'],
          explanation: sc.exp,
          parentTip: '익힘 28쪽 2번 원형입니다. 기준이 되는 빨간색 쌓기나무에서 앞·오른쪽·위 방향을 짚어 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv1_cube_dir_rule',
      lessonIds: ['2-1-u2-l5'],
      level: 1,
      family: 'f_cube_direction',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const askFront = rng.bool();
        if (askFront) {
          const ans = '내가 보고 있는 쪽이 앞쪽, 오른손이 있는 쪽이 오른쪽';
          return {
            fp: 'u21_2_cdr_front',
            lessonId: (ctx && ctx.lessonId) || '2-1-u2-l5',
            sourceTag: '교과서 52쪽 원형 · 방향 약속',
            prompt: '쌓기나무로 쌓은 모양을 설명할 때 정한 <b>방향 약속</b>으로 바른 것은?',
            visual: { type: 'cube-stack-pos', grid: [[1, 1], [1, 0]], redAt: [0, 0, 0], showDir: true },
            inputType: 'choice',
            choices: uniqueChoices(rng, ans, [
              '내가 보고 있는 쪽이 뒤쪽, 왼손이 있는 쪽이 오른쪽',
              '쌓기나무가 가장 높은 쪽이 항상 앞쪽',
              '방향은 사람마다 마음대로 정해서 말함'
            ]),
            answer: ans,
            answerDisplay: ans,
            hints: ['교과서 약속: 내가 바라보는 쪽 = 앞쪽, 오른손 쪽 = 오른쪽이에요.'],
            explanation: '쌓기나무를 설명할 때는 내가 보고 있는 쪽을 앞쪽, 오른손이 있는 쪽을 오른쪽으로 약속합니다.',
            parentTip: '교과서 52쪽 2번(‘이렇게 정해요’) 방향 기준 약속을 확인하는 도입 문항입니다.'
          };
        }
        const ans = '기준이 되는 빨간색 쌓기나무의 오른쪽에 1개';
        return {
          fp: 'u21_2_cdr_right',
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l5',
          sourceTag: '교과서 53쪽 원형 · 기준 설명',
          prompt: '빨간색 쌓기나무를 기준으로 그림의 모양을 바르게 설명한 것은?',
          visual: { type: 'cube-stack-pos', grid: [[1, 1]], redAt: [0, 0, 0], showDir: true },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '기준이 되는 빨간색 쌓기나무의 위에 1개',
            '기준이 되는 빨간색 쌓기나무의 앞에 1개',
            '기준이 되는 빨간색 쌓기나무의 왼쪽에 1개'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['빨간색 쌓기나무에서 ‘오른쪽 ▶’ 방향으로 1개가 나란히 놓여 있어요.'],
          explanation: '빨간색 쌓기나무의 오른쪽에 쌓기나무가 1개 놓여 있습니다.',
          parentTip: '교과서 53쪽 3번(빨간색 기준 나무에서 한 칸 놓기) 기초 원형입니다.'
        };
      }
    },
    {
      id: 'u21_2_lv1_cubes_simple',
      lessonIds: ['2-1-u2-l6', '2-1-u2-l7'],
      level: 1,
      family: 'f_cube_count',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const shapes = [
          { fp: 'row3', grid: [[1, 1, 1]], cnt: 3 },
          { fp: 'row4', grid: [[1, 1, 1, 1]], cnt: 4 },
          { fp: 'L4', grid: [[2, 1, 1]], cnt: 4 },
          { fp: 'T5', grid: [[1, 2, 1], [0, 1, 0]], cnt: 5 },
          { fp: 'step4', grid: [[1, 2], [1, 0]], cnt: 4 }
        ];
        const sc = rng.pick(shapes);
        return {
          fp: 'u21_2_csmp_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l6',
          sourceTag: '교과서 개념 · 쌓기나무 세기',
          prompt: '그림과 똑같은 모양을 쌓으려면 쌓기나무가 모두 몇 개 필요한가요?',
          visual: { type: 'cube-stack-pos', grid: sc.grid, showDir: true },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(sc.cnt),
          answerDisplay: sc.cnt + '개',
          hints: ['1층에 놓인 쌓기나무를 먼저 세고, 2층에 올라간 쌓기나무를 더해요.', '모두 ' + sc.cnt + '개예요.'],
          explanation: '1층과 2층의 쌓기나무를 모두 세면 ' + sc.cnt + '개입니다.',
          parentTip: '2층 나무 아래에는 1층 나무가 꼭 받치고 있음을 함께 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv1_cubes_pick_four',
      lessonIds: ['2-1-u2-l6'],
      level: 1,
      family: 'f_cube_count',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'c1',
            items: [
              { label: '가', grid: [[1, 1, 1]], cnt: 3 },
              { label: '나', grid: [[2, 1, 1]], cnt: 4 },
              { label: '다', grid: [[2, 2, 1]], cnt: 5 }
            ],
            ans: '나'
          },
          {
            fp: 'c2',
            items: [
              { label: '가', grid: [[1, 1, 1, 1]], cnt: 4 },
              { label: '나', grid: [[2, 1]], cnt: 3 },
              { label: '다', grid: [[2, 1, 2]], cnt: 5 }
            ],
            ans: '가'
          },
          {
            fp: 'c3',
            items: [
              { label: '가', grid: [[1, 2, 1], [0, 1, 0]], cnt: 5 },
              { label: '나', grid: [[1, 1], [1, 0]], cnt: 3 },
              { label: '다', grid: [[1, 1, 1], [1, 0, 0]], cnt: 4 }
            ],
            ans: '다'
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_2_cpf4_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l6',
          sourceTag: '익힘 30쪽 원형 · 쌓기나무 4개 모양',
          prompt: '가, 나, 다 중에서 쌓기나무 <b>딱 4개</b>로 만든 모양은 어느 것인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: sc.items.map(function (it) {
              return { label: it.label, visual: { type: 'cube-stack-pos', grid: it.grid, showDir: false } };
            })
          },
          inputType: 'choice',
          choices: ['가', '나', '다', '모두 4개'],
          answer: sc.ans,
          answerDisplay: sc.ans + ' (4개)',
          hints: ['세 모양의 쌓기나무를 각각 세어 보면 ' + sc.items.map(function (x) { return x.label + ' ' + x.cnt + '개'; }).join(', ') + '예요.'],
          explanation: sc.items.map(function (x) { return x.label + '=' + x.cnt + '개'; }).join(', ') + '이므로 딱 4개로 만든 모양은 ' + sc.ans + '입니다.',
          parentTip: '익힘 30쪽 ‘혼자서도 잘해요’(쌓기나무 4개로 만든 모양 찾기) 원형입니다.'
        };
      }
    },

    /* ======================== LV.2 핵심 유형 (14종) ======================== */
    {
      id: 'u21_2_lv2_poly_parts_calc',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l7'],
      level: 2,
      family: 'f_parts_calc',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const askDiff = rng.bool();
        if (askDiff) {
          const part = rng.pick(['변', '꼭짓점']);
          return {
            fp: 'u21_2_ppc_d_' + part,
            lessonId: (ctx && ctx.lessonId) || '2-1-u2-l2',
            sourceTag: '교과서 개념 · 도형 비교',
            prompt: '<b>사각형</b>은 <b>삼각형</b>보다 <b>' + part + '</b>' + ko.j(part, '이/가') + ' 몇 개 더 많을까요?',
            visual: {
              type: 'shape-gallery',
              items: [
                { label: '삼각형', kind: 'triangle', color: '#6366F1', showParts: true },
                { label: '사각형', kind: 'quad', color: '#10B981', showParts: true }
              ]
            },
            inputType: 'keypad',
            answerUnit: '개',
            answer: '1',
            answerDisplay: '1개',
            hints: ['사각형은 ' + ko.w(part, '이/가') + ' 4개, 삼각형은 3개예요.', '4 − 3 = 1개 더 많아요.'],
            explanation: '사각형(4개)은 삼각형(3개)보다 ' + ko.w(part, '이/가') + ' 4 − 3 = 1개 더 많습니다.',
            parentTip: '삼각형과 사각형의 변·꼭짓점 수 차이를 기초로 여러 도형 합 계산으로 연결해 주세요.'
          };
        }
        const nTri = rng.int(1, 3);
        const nQuad = rng.int(1, 3);
        const part = rng.pick(['변', '꼭짓점']);
        const ans = nTri * 3 + nQuad * 4;
        return {
          fp: 'u21_2_ppc_s_' + nTri + '_' + nQuad + '_' + part,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l2',
          sourceTag: '익힘 핵심유형',
          prompt: '<b>삼각형 ' + nTri + '개</b>와 <b>사각형 ' + nQuad + '개</b>의 <b>' + part + '</b>' + ko.j(part, '은/는') + ' 모두 몇 개인가요?',
          visual: {
            type: 'shape-gallery',
            items: [
              { label: '삼각형 ' + nTri + '개', kind: 'triangle', color: '#6366F1' },
              { label: '사각형 ' + nQuad + '개', kind: 'quad', color: '#10B981' }
            ]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: [
            '삼각형 ' + nTri + '개: ' + Array(nTri).fill(3).join(' + ') + ' = ' + (nTri * 3) + '개, 사각형 ' + nQuad + '개: ' + Array(nQuad).fill(4).join(' + ') + ' = ' + (nQuad * 4) + '개예요.',
            '모두 더하면 ' + (nTri * 3) + ' + ' + (nQuad * 4) + ' = ' + ans + '개예요.'
          ],
          explanation: '삼각형 ' + nTri + '개의 ' + part + '(' + (nTri * 3) + '개) + 사각형 ' + nQuad + '개의 ' + part + '(' + (nQuad * 4) + '개) = ' + ans + '개입니다.',
          parentTip: '곱셈을 배우기 전이므로 3씩, 4씩 덧셈으로 차례대로 더하도록 도와주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv2_find_all_shapes_chip',
      lessonIds: ['2-1-u2-l1', '2-1-u2-l2', '2-1-u2-l3'],
      level: 2,
      family: 'f_find_all_shapes',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const specs = [
          { name: '삼각형', lid: '2-1-u2-l1', good: ['triangle', 'triangle-tilt'], bad: ['quad', 'open-tri', 'curved-tri', 'circle'] },
          { name: '사각형', lid: '2-1-u2-l2', good: ['quad', 'quad-tilt'], bad: ['triangle', 'open-quad', 'curved-quad', 'five-sides'] },
          { name: '원', lid: '2-1-u2-l3', good: ['circle', 'circle'], bad: ['oval', 'semicircle', 'open-circle', 'quad'] }
        ];
        const lFilter = ctx && ctx.lessonId;
        const pool = lFilter ? specs.filter(function (x) { return x.lid === lFilter; }) : specs;
        const sc = rng.pick(pool.length ? pool : specs);
        const pickedBad = rng.shuffle(sc.bad.slice()).slice(0, 3);
        const fiveKinds = rng.shuffle(sc.good.concat(pickedBad));
        const lbs = ['가', '나', '다', '라', '마'];
        const cols = ['#6366F1', '#10B981', '#F59E0B', '#EC4899', '#0EA5E9'];
        const matches = [];
        fiveKinds.forEach(function (k, idx) {
          const isGood = (sc.name === '삼각형' && (k === 'triangle' || k === 'triangle-tilt')) ||
            (sc.name === '사각형' && (k === 'quad' || k === 'quad-tilt')) ||
            (sc.name === '원' && k === 'circle');
          if (isGood) matches.push(lbs[idx]);
        });
        const ans = matches.join(' ');
        const altAns = matches.slice().reverse().join(' ');
        return {
          fp: 'u21_2_fasc_' + sc.name + '_' + matches.join(''),
          lessonId: lFilter || sc.lid,
          sourceTag: '교과서 원형 · 도형 모두 찾기',
          prompt: '다음 5개 도형 중에서 <b>' + sc.name + '</b>' + ko.j(sc.name, '을/를') + ' <b>모두</b> 찾아 기호를 차례대로 써 보세요.',
          visual: {
            type: 'shape-gallery',
            items: fiveKinds.map(function (k, idx) { return { label: lbs[idx], kind: k, color: cols[idx] }; })
          },
          inputType: 'chip-pad',
          chips: lbs.slice(),
          chipSeparator: ' ',
          answer: ans,
          acceptAnswers: [altAns],
          answerDisplay: matches.join(', '),
          hints: ['열린 도형이나 굽은 선·찌그러진 모양은 제외해요.', ko.w(sc.name, '은/는') + ' ' + matches.join(', ') + ' 두 개예요.'],
          explanation: sc.name + ko.j(sc.name, '은/는') + ' ' + matches.join(', ') + '입니다.',
          parentTip: '교과서 39·43·47쪽 4번 원형입니다. 모양이 기울어져 있어도 조건에 맞으면 모두 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv2_divide_tri_quad',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l7'],
      level: 2,
      family: 'f_shape_compose_count',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const scenes = [
          { fp: 'house', title: '집', pattern: 'house-split', tri: 2, quad: 2 },
          { fp: 'boat', title: '배', pattern: 'boat-split', tri: 3, quad: 1 },
          { fp: 'rocket', title: '로켓', pattern: 'rocket-split', tri: 3, quad: 2 }
        ];
        const sc = rng.pick(scenes);
        return {
          fp: 'u21_2_dtq_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l2',
          sourceTag: '익힘 원형 · 그림 속 도형 세기',
          prompt: '<b>' + sc.title + '</b> 그림을 여러 조각으로 나누어 놓았습니다. 그림 속 <b>삼각형</b>과 <b>사각형</b> 조각은 각각 몇 개인가요?',
          visual: { type: 'hidden-shapes', pattern: sc.pattern },
          inputType: 'multi-slot',
          slots: [
            { id: 'tri', label: '삼각형(개)', maxLen: 1 },
            { id: 'quad', label: '사각형(개)', maxLen: 1 }
          ],
          answer: [String(sc.tri), String(sc.quad)],
          answerDisplay: '삼각형 ' + sc.tri + '개, 사각형 ' + sc.quad + '개',
          hints: [
            '조각마다 변의 개수를 세어 3개이면 삼각형, 4개이면 사각형으로 표시해 보세요.',
            '삼각형 ' + sc.tri + '개, 사각형 ' + sc.quad + '개예요.'
          ],
          explanation: sc.title + ' 그림은 삼각형 조각 ' + sc.tri + '개와 사각형 조각 ' + sc.quad + '개로 이루어져 있습니다.',
          parentTip: '익힘 23쪽 5번 원형입니다. 각 조각 위에 숫자를 적으며 빠짐없이 세어 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv2_geoboard_point_pick',
      lessonIds: ['2-1-u2-l1', '2-1-u2-l2'],
      level: 2,
      family: 'f_geoboard_complete',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'tri1', lid: '2-1-u2-l1', shape: '삼각형',
            lines: [{ from: [1, 3], to: [4, 3], color: '#2563EB' }],
            pts: [{ pos: [2, 1], label: '㉠', color: '#DC2626' }, { pos: [0, 3], label: '㉡', color: '#059669' }, { pos: [5, 3], label: '㉢', color: '#D97706' }],
            ans: '㉠',
            exp: '㉡과 ㉢은 원래 선과 일직선 위에 있어 삼각형이 되지 않으므로 ㉠을 골라야 삼각형이 됩니다.'
          },
          {
            fp: 'quad1', lid: '2-1-u2-l2', shape: '사각형',
            lines: [{ from: [1, 1], to: [1, 3], color: '#2563EB' }, { from: [1, 3], to: [4, 3], color: '#2563EB' }],
            pts: [{ pos: [4, 1], label: '㉠', color: '#DC2626' }, { pos: [2, 3], label: '㉡', color: '#059669' }, { pos: [1, 2], label: '㉢', color: '#D97706' }],
            ans: '㉠',
            exp: '기존 두 선분과 연결해 변 4개로 둘러싸인 사각형을 만들려면 ㉠을 골라야 합니다.'
          },
          {
            fp: 'tri2', lid: '2-1-u2-l1', shape: '삼각형',
            lines: [{ from: [1, 1], to: [1, 4], color: '#2563EB' }],
            pts: [{ pos: [1, 0], label: '㉠', color: '#DC2626' }, { pos: [4, 2], label: '㉡', color: '#059669' }, { pos: [1, 2], label: '㉢', color: '#D97706' }],
            ans: '㉡',
            exp: '㉠과 ㉢은 원래 선과 같은 세로줄 위에 있어 삼각형이 되지 않으므로 ㉡을 골라야 합니다.'
          }
        ];
        const lFilter = ctx && ctx.lessonId;
        const pool = lFilter ? cases.filter(function (c) { return c.lid === lFilter; }) : cases;
        const sc = rng.pick(pool.length ? pool : cases);
        return {
          fp: 'u21_2_gpp_' + sc.fp,
          lessonId: lFilter || sc.lid,
          sourceTag: '익힘 핵심유형 · 점판 완성',
          prompt: '점판의 파란 선과 점 하나를 곧은 선으로 이어 <b>' + sc.shape + '</b>' + ko.j(sc.shape, '을/를') + ' 완성하려고 합니다. 선택해야 할 점은 어느 것인가요?',
          visual: {
            type: 'geoboard-dots',
            cols: 6,
            rows: 5,
            lines: sc.lines,
            points: sc.pts,
            caption: '같은 직선 위의 점을 고르면 도형이 닫히지 않아요.'
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, ['㉠', '㉡', '㉢', '없음']),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['기존 선과 같은 줄(일직선)에 있는 점은 꼭짓점이 될 수 없어요.', ko.w(sc.ans, '을/를') + ' 이으면 ' + ko.w(sc.shape, '이/가') + ' 완성돼요.'],
          explanation: sc.exp,
          parentTip: '세 점이 한 직선 위에 놓이면 삼각형이 만들어지지 않는 도형 구성 원리를 익히는 문제입니다.'
        };
      }
    },
    {
      id: 'u21_2_lv2_circle_trait_ox',
      lessonIds: ['2-1-u2-l3'],
      level: 2,
      family: 'f_circle_props',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const askWrong = rng.bool();
        if (askWrong) {
          const ans = rng.pick(['모든 원은 크기가 같다', '원은 곧은 선이 1개 있다']);
          return {
            fp: 'u21_2_ctox_w_' + ans.slice(0, 5),
            lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
            sourceTag: '익힘 원형 · 원의 성질',
            prompt: '<b>원</b>에 대해 <b>잘못 말한 것</b>을 고르세요.',
            inputType: 'choice',
            choices: uniqueChoices(rng, ans, [
              '완전히 동그란 모양이다',
              '뾰족한 부분이 없다',
              '어느 방향에서도 둥글다'
            ]),
            answer: ans,
            answerDisplay: ans,
            hints: ['원은 크기가 큰 원도 있고 작은 원도 있어요. 곧은 선과 뾰족한 곳은 없어요.', '잘못된 설명은 ‘' + ans + '’이에요.'],
            explanation: '원은 크기가 서로 다를 수 있고, 곧은 선이나 뾰족한 곳이 없는 둥근 도형입니다.',
            parentTip: '익힘 24쪽 2번 원형입니다. “모든 원은 크기가 같다”는 대표 오개념을 짚어 주세요.'
          };
        }
        const ans = '뾰족한 곳과 곧은 선이 없다';
        return {
          fp: 'u21_2_ctox_r',
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
          sourceTag: '익힘 원형 · 원의 성질',
          prompt: '<b>원</b>의 특징으로 <b>바른 것</b>을 고르세요.',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '변이 1개, 꼭짓점이 1개다',
            '모든 원의 크기는 똑같다',
            '길쭉하게 찌그러진 모양이다'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['원에는 뾰족한 곳과 곧은 선이 하나도 없어요.', '정답은 ‘' + ans + '’이에요.'],
          explanation: '원은 어느 쪽에서 보아도 똑같이 둥글며 뾰족한 곳과 곧은 선이 없습니다.',
          parentTip: '원의 핵심 성질(둥근 모양 · 꼭짓점/곧은 선 없음 · 크기는 다를 수 있음)을 정리해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv2_circle_size_compare',
      lessonIds: ['2-1-u2-l3'],
      level: 2,
      family: 'f_circle_size',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const askSame = rng.bool();
        if (askSame) {
          const ans = '둘 다 둥글고 꼭짓점이 0개';
          return {
            fp: 'u21_2_csc_same',
            lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
            sourceTag: '교과서 원리 · 크기 다른 두 원',
            prompt: '동전으로 본뜬 <b>작은 원</b>과 접시로 본뜬 <b>큰 원</b>의 <b>같은 점</b>으로 알맞은 것은?',
            visual: {
              type: 'shape-gallery',
              items: [
                { label: '작은 원', kind: 'circle', color: '#0EA5E9' },
                { label: '큰 원', kind: 'circle', color: '#3B82F6' }
              ]
            },
            inputType: 'choice',
            choices: uniqueChoices(rng, ans, [
              '두 원의 크기가 똑같다',
              '큰 원만 곧은 선이 있다',
              '작은 원은 원이 아니다'
            ]),
            answer: ans,
            answerDisplay: ans,
            hints: ['크기가 달라도 두 도형 모두 원이에요.', '두 원 모두 어느 쪽에서 보아도 둥글고 뾰족한 곳이 없어요.'],
            explanation: '크기가 달라도 두 도형 모두 원이므로 둘 다 둥글고 꼭짓점이 0개입니다.',
            parentTip: '교과서 45쪽 2번 원리입니다. 크기가 달라도 도형의 본질적 성질은 같음을 확인해 주세요.'
          };
        }
        const ans = '모양은 같고 크기가 다르다';
        return {
          fp: 'u21_2_csc_diff',
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
          sourceTag: '교과서 원리 · 크기 다른 두 원',
          prompt: '크기가 서로 다른 <b>두 원</b>을 비교하여 바르게 말한 것을 고르세요.',
          visual: {
            type: 'shape-gallery',
            items: [
              { label: '가 원', kind: 'circle', color: '#EC4899' },
              { label: '나 원', kind: 'circle', color: '#6366F1' }
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '모양도 다르고 크기도 다르다',
            '모양도 같고 크기도 같다',
            '작은 원만 꼭짓점이 있다'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['모든 원은 어느 쪽에서 보아도 똑같이 둥근 모양이에요.', '모양은 모두 같고 크기만 다를 수 있어요.'],
          explanation: '원은 크기가 다를 수 있지만 둥근 모양은 모두 같습니다.',
          parentTip: '‘모든 원은 둥근 모양은 같고 크기는 다를 수 있다’는 핵심 개념을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv2_shape_riddle',
      lessonIds: ['2-1-u2-l1', '2-1-u2-l2', '2-1-u2-l3', '2-1-u2-l7'],
      level: 2,
      family: 'f_shape_riddle',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const riddles = [
          { fp: 'tri', lid: '2-1-u2-l1', ans: '삼각형', hint: '곧은 선(변)이 3개, 꼭짓점이 3개이면 합쳐서 6개예요.', clues: ['곧은 선으로 둘러싸여 있습니다.', '변과 꼭짓점의 수를 더하면 <b>6개</b>입니다.'] },
          { fp: 'quad', lid: '2-1-u2-l2', ans: '사각형', hint: '삼각형(변 3개)보다 변이 1개 더 많으면 변이 4개예요.', clues: ['곧은 선으로 둘러싸여 있습니다.', '변이 삼각형보다 <b>1개 더 많습니다</b>.'] },
          { fp: 'cir', lid: '2-1-u2-l3', ans: '원', hint: '삼각형(변3), 사각형(변4)과 달리 변과 꼭짓점이 0개예요.', clues: ['어느 방향에서 보아도 똑같이 둥급니다.', '변과 꼭짓점이 <b>하나도 없습니다</b>.'] }
        ];
        const lFilter = ctx && ctx.lessonId;
        const pool = (lFilter && lFilter !== '2-1-u2-l7') ? riddles.filter(function (r) { return r.lid === lFilter; }) : riddles;
        const sc = rng.pick(pool.length ? pool : riddles);
        const cands = lFilter === '2-1-u2-l1'
          ? ['삼각형', '네모 모양', '둥근 모양', '열린 도형']
          : (lFilter === '2-1-u2-l2' ? ['삼각형', '사각형', '둥근 모양', '열린 도형'] : ['삼각형', '사각형', '원', '열린 도형']);
        return {
          fp: 'u21_2_rid_' + sc.fp + '_' + (lFilter || sc.lid),
          lessonId: lFilter || sc.lid,
          sourceTag: '익힘 핵심유형 · 도형 수수께끼',
          prompt: '다음 설명에 알맞은 도형의 이름을 고르세요.',
          visual: { type: 'clue-box', title: '도형 수수께끼', clues: sc.clues },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, cands),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [sc.hint, '정답은 ' + sc.ans + '이에요.'],
          explanation: '설명에 알맞은 도형은 ' + sc.ans + '입니다.',
          parentTip: '익힘 19쪽 3번 원형입니다. 특징 설명만으로 도형을 정확히 떠올리게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv2_tangram_same_size',
      lessonIds: ['2-1-u2-l4'],
      level: 2,
      family: 'f_tangram_classify',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const askBig = rng.bool();
        const ans = askBig ? '①, ②' : '③, ⑤';
        const wrongs = askBig ? ['③, ⑤', '④, ⑦', '①, ⑥'] : ['①, ②', '④, ⑦', '⑤, ⑥'];
        return {
          fp: 'u21_2_tgss_' + (askBig ? 'big' : 'sm'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l4',
          sourceTag: '익힘 핵심유형 · 칠교 크기 비교',
          prompt: '칠교판 7조각 중에서 모양과 크기가 서로 똑같은 <b>' + (askBig ? '큰 삼각형' : '작은 삼각형') + ' 2조각</b>을 바르게 짝지은 것은?',
          visual: { type: 'tangram-7' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, wrongs),
          answer: ans,
          answerDisplay: ans,
          hints: ['큰 삼각형 2조각은 ①과 ②, 작은 삼각형 2조각은 ③과 ⑤예요.', '정답은 ' + ans + '예요.'],
          explanation: '칠교판에서 모양과 크기가 같은 ' + (askBig ? '큰 삼각형은 ①, ②' : '작은 삼각형은 ③, ⑤') + '입니다.',
          parentTip: '칠교판 삼각형 5개가 큰 것 2개(①·②), 중간 1개(⑥), 작은 것 2개(③·⑤)로 나뉨을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv2_tangram_ox',
      lessonIds: ['2-1-u2-l4'],
      level: 2,
      family: 'f_tangram_basic',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const askWrong = rng.bool();
        if (askWrong) {
          const ans = rng.pick(['사각형 조각은 3개이다', '원 모양 조각도 들어 있다']);
          return {
            fp: 'u21_2_tgox_w_' + ans.slice(0, 5),
            lessonId: (ctx && ctx.lessonId) || '2-1-u2-l4',
            sourceTag: '익힘 원형 · 칠교판 설명',
            prompt: '칠교판 7조각에 대해 <b>잘못 설명한 것</b>을 고르세요.',
            visual: { type: 'tangram-7' },
            inputType: 'choice',
            choices: uniqueChoices(rng, ans, [
              '삼각형 조각은 5개이다',
              '가장 큰 조각은 삼각형이다',
              '사각형 조각은 ④, ⑦이다'
            ]),
            answer: ans,
            answerDisplay: ans,
            hints: ['칠교판에는 삼각형 5개와 사각형 2개만 있고 원은 없어요.', '잘못된 설명은 ‘' + ans + '’이에요.'],
            explanation: '칠교판은 삼각형 5개, 사각형 2개로만 이루어져 있으므로 ‘' + ans + '’' + ko.j(ans, '이/가') + ' 잘못된 설명입니다.',
            parentTip: '익힘 26쪽 2번 원형입니다. 7조각의 구성과 가장 큰 조각(①, ②)의 특징을 함께 짚어 주세요.'
          };
        }
        const ans = '가장 큰 조각은 삼각형이다';
        return {
          fp: 'u21_2_tgox_r',
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l4',
          sourceTag: '익힘 원형 · 칠교판 설명',
          prompt: '칠교판 7조각에 대해 <b>바르게 설명한 것</b>을 고르세요.',
          visual: { type: 'tangram-7' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '사각형 조각은 3개이다',
            '원 조각이 1개 들어 있다',
            '삼각형 조각은 4개이다'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['①, ②번 조각이 가장 크고 둘 다 삼각형이에요.', '정답은 ‘' + ans + '’이에요.'],
          explanation: '칠교판에서 가장 큰 조각은 ①, ②번 삼각형입니다.',
          parentTip: '칠교판의 조각 구성(삼각형 5, 사각형 2, 원 0)을 정확히 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv2_cube_robot_cmd',
      lessonIds: ['2-1-u2-l5', '2-1-u2-l7'],
      level: 2,
      family: 'f_cube_command',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { fp: 'tr', grid: [[2, 1]], redAt: [0, 0, 0], hits: ['㉠', '㉢'], desc: '위(㉠), 오른쪽(㉢)' },
          { fp: 'tf', grid: [[2], [1]], redAt: [0, 0, 0], hits: ['㉠', '㉡'], desc: '위(㉠), 앞(㉡)' },
          { fp: 'rf', grid: [[1, 1], [1, 0]], redAt: [0, 0, 0], hits: ['㉡', '㉢'], desc: '앞(㉡), 오른쪽(㉢)' },
          { fp: 'trf', grid: [[2, 1], [1, 0]], redAt: [0, 0, 0], hits: ['㉠', '㉡', '㉢'], desc: '위(㉠), 앞(㉡), 오른쪽(㉢)' }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_2_crc_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l5',
          sourceTag: '익힘 29쪽 4번 원형 · 로봇 명령어',
          prompt: '<b>빨간색 쌓기나무</b>를 먼저 놓고 그림과 똑같이 쌓으려 합니다. 필요한 명령어 기호를 <b>모두</b> 찾아 써 보세요.',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '만들 모양', visual: { type: 'cube-stack-pos', grid: sc.grid, redAt: sc.redAt, showDir: true } },
              {
                label: '명령어 보기',
                visual: {
                  type: 'clue-box',
                  clues: [
                    '<b>㉠</b> 위에 1개 놓기',
                    '<b>㉡</b> 앞에 1개 놓기',
                    '<b>㉢</b> 오른쪽에 1개 놓기',
                    '<b>㉣</b> 왼쪽에 1개 놓기'
                  ]
                }
              }
            ]
          },
          inputType: 'chip-pad',
          chips: ['㉠', '㉡', '㉢', '㉣'],
          chipSeparator: ' ',
          answer: sc.hits.join(' '),
          acceptAnswers: makePermAccepts(sc.hits, ' '),
          answerDisplay: sc.hits.join(', ') + ' (' + sc.desc + ')',
          hints: ['빨간색 쌓기나무를 기준으로 어느 방향에 나무가 붙어 있는지 확인하세요.', '필요한 명령어는 ' + sc.hits.join(', ') + '이에요.'],
          explanation: '빨간색 쌓기나무를 기준으로 ' + sc.desc + '에 놓아야 하므로 필요한 명령어는 ' + sc.hits.join(', ') + '입니다.',
          parentTip: '익힘 29쪽 4번 원형입니다. 기준 블록(빨강)에서 붙어 있는 방향의 명령어를 모두 고르게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv2_cube_desc_slot',
      lessonIds: ['2-1-u2-l5'],
      level: 2,
      family: 'f_cube_direction',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { fp: 'top_r2', grid: [[2, 1, 1]], redAt: [0, 0, 0], ans: '위, 2개', wrongs: ['앞, 2개', '위, 3개', '왼쪽, 2개'], promptMid: '빨간색 쌓기나무의 <b>( ㉠ )</b>에 1개 있고, 오른쪽으로 나란히 <b>( ㉡ )</b>가 더 있습니다.' },
          { fp: 'front_r2', grid: [[1, 1, 1], [1, 0, 0]], redAt: [0, 0, 0], ans: '앞, 2개', wrongs: ['위, 2개', '앞, 3개', '뒤, 2개'], promptMid: '빨간색 쌓기나무의 <b>( ㉠ )</b>에 1개 있고, 오른쪽으로 나란히 <b>( ㉡ )</b>가 더 있습니다.' },
          { fp: 'top_r1', grid: [[2, 1]], redAt: [0, 0, 0], ans: '위, 1개', wrongs: ['앞, 1개', '위, 2개', '뒤, 1개'], promptMid: '빨간색 쌓기나무의 <b>( ㉠ )</b>에 1개 있고, 오른쪽에 <b>( ㉡ )</b>가 더 있습니다.' }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_2_cds_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l5',
          sourceTag: '익힘 원형 · 쌓은 모양 설명',
          prompt: '그림을 보고 설명의 <b>㉠, ㉡</b>에 알맞은 말과 수를 고르세요.<br/>“' + sc.promptMid + '”',
          visual: { type: 'cube-stack-pos', grid: sc.grid, redAt: sc.redAt, showDir: true },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['빨간색 쌓기나무 바로 붙은 방향과 오른쪽으로 이어진 개수를 차례로 세어 보세요.', '정답은 ‘' + sc.ans + '’예요.'],
          explanation: '빨간색 쌓기나무를 기준으로 살펴보면 ㉠과 ㉡은 ‘' + sc.ans + '’입니다.',
          parentTip: '익힘 29쪽 3번 원형입니다. 빨간색 기준 블록에서 위치어와 개수를 정확히 연결하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv2_cube_height_stable',
      lessonIds: ['2-1-u2-l5'],
      level: 2,
      family: 'f_cube_stable',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const askStable = rng.bool();
        if (askStable) {
          const ans = '가 (바닥이 넓고 평평함)';
          return {
            fp: 'u21_2_chs_st',
            lessonId: (ctx && ctx.lessonId) || '2-1-u2-l5',
            sourceTag: '익힘 원형 · 높이 쌓기',
            prompt: '같은 쌓기나무로 쓰러지지 않게 더 <b>안정적으로</b> 높이 쌓으려면 어느 쪽처럼 바닥을 놓는 것이 좋을까요?',
            visual: {
              type: 'composite-pair',
              layout: 'row',
              items: [
                { label: '가', visual: { type: 'cube-stack-pos', grid: [[2, 2], [2, 2]], showDir: false } },
                { label: '나', visual: { type: 'cube-stack-pos', grid: [[4]], showDir: false } }
              ]
            },
            inputType: 'choice',
            choices: uniqueChoices(rng, ans, [
              '나 (한 줄로 좁게 쌓음)',
              '둘 다 똑같이 안정적임',
              '알 수 없음'
            ]),
            answer: ans,
            answerDisplay: ans,
            hints: ['바닥을 넓게 받치고 위로 쌓을수록 잘 쓰러지지 않아요.', '따라서 가가 훨씬 안정적이에요.'],
            explanation: '바닥을 넓게 깔아 받치는 가 모양이 한 줄로만 높게 쌓는 나 모양보다 쓰러지지 않고 안정적입니다.',
            parentTip: '교과서 52쪽·익힘 28쪽 1번(높이 쌓기)의 핵심 직관을 확인하는 문제입니다.'
          };
        }
        const ans = '나 (4층)';
        return {
          fp: 'u21_2_chs_hi',
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l5',
          sourceTag: '익힘 원형 · 높이 비교',
          prompt: '가와 나 두 모양 중에서 <b>더 높게 쌓은 모양</b>은 어느 것인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '가', visual: { type: 'cube-stack-pos', grid: [[2, 2, 2]], showDir: false } },
              { label: '나', visual: { type: 'cube-stack-pos', grid: [[4, 1]], showDir: false } }
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, ['가 (2층)', '높이가 같다', '비교할 수 없다']),
          answer: ans,
          answerDisplay: ans,
          hints: ['전체 개수가 아니라 가장 높이 쌓인 층수를 비교해야 해요.', '가는 2층, 나는 4층이므로 나가 더 높아요.'],
          explanation: '가는 6개지만 2층이고, 나는 5개지만 4층까지 쌓였으므로 더 높은 모양은 나입니다.',
          parentTip: '쌓기나무 전체 개수와 높이(층수)를 구별해 보는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_2_lv2_cube_match_desc',
      lessonIds: ['2-1-u2-l6'],
      level: 2,
      family: 'f_cube_desc',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { fp: 'r4_topR', grid: [[1, 1, 1, 2]], ans: '4개 나란히, 맨 오른쪽 위 1개', wrongs: ['4개 나란히, 맨 왼쪽 위 1개', '3개 나란히, 맨 오른쪽 위 1개', '4개 나란히, 가운데 위 1개'] },
          { fp: 'r3_topL', grid: [[2, 1, 1]], ans: '3개 나란히, 맨 왼쪽 위 1개', wrongs: ['3개 나란히, 맨 오른쪽 위 1개', '4개 나란히, 맨 왼쪽 위 1개', '3개 나란히, 가운데 위 1개'] },
          { fp: 'r3_frontM', grid: [[1, 1, 1], [0, 1, 0]], ans: '3개 나란히, 가운데 앞 1개', wrongs: ['3개 나란히, 가운데 위 1개', '3개 나란히, 맨 왼쪽 앞 1개', '4개 나란히, 가운데 앞 1개'] }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_2_cmd_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l6',
          sourceTag: '익힘 핵심유형 · 설명 연결',
          prompt: '그림의 쌓기나무 모양을 <b>바르게 설명한 것</b>을 고르세요.',
          visual: { type: 'cube-stack-pos', grid: sc.grid, showDir: true },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['1층에 옆으로 몇 개가 나란히 있는지 먼저 세어 보세요.', '추가 1개가 왼쪽·가운데·오른쪽 중 어디의 위/앞에 있는지 확인하세요.'],
          explanation: '그림은 1층에 나란히 놓인 나무와 나머지 1개의 위치를 보면 ‘' + sc.ans + '’입니다.',
          parentTip: '익힘 30쪽 1번 원형입니다. 왼쪽·오른쪽·위·앞 방향을 정확히 짚게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv2_cube_layer_count',
      lessonIds: ['2-1-u2-l6'],
      level: 2,
      family: 'f_cube_layers',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const shapes = [
          { fp: 'a', grid: [[2, 1], [1, 1]], f1: 4, f2: 1 },
          { fp: 'b', grid: [[2, 2], [1, 0]], f1: 3, f2: 2 },
          { fp: 'c', grid: [[2, 1, 2]], f1: 3, f2: 2 },
          { fp: 'd', grid: [[1, 2, 1], [0, 1, 0]], f1: 4, f2: 1 }
        ];
        const sc = rng.pick(shapes);
        return {
          fp: 'u21_2_clc_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l6',
          sourceTag: '익힘 핵심유형 · 층별 개수',
          prompt: '쌓기나무 모양에서 <b>1층</b>과 <b>2층</b>에 놓인 쌓기나무는 각각 몇 개인가요?',
          visual: { type: 'cube-stack-pos', grid: sc.grid, showDir: true },
          inputType: 'multi-slot',
          slots: [
            { id: 'f1', label: '1층(개)', maxLen: 1 },
            { id: 'f2', label: '2층(개)', maxLen: 1 }
          ],
          answer: [String(sc.f1), String(sc.f2)],
          answerDisplay: '1층 ' + sc.f1 + '개, 2층 ' + sc.f2 + '개 (모두 ' + (sc.f1 + sc.f2) + '개)',
          hints: [
            '2층에 올라간 쌓기나무 아래에도 1층 쌓기나무가 꼭 있어요.',
            '1층은 ' + sc.f1 + '개, 2층은 ' + sc.f2 + '개예요.'
          ],
          explanation: '바닥 1층에는 ' + sc.f1 + '개, 그 위 2층에는 ' + sc.f2 + '개가 놓여 있습니다.',
          parentTip: '층별로 나누어 세는 습관을 들이면 안 보이는 숨은 나무를 놓치지 않게 됩니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-1-u2', templates);
})(window);
