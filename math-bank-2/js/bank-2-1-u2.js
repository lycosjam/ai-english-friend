/* =========================================================
   js/bank-2-1-u2.js · 2학년 1학기 2단원 [여러 가지 도형] 문제은행
   - 2022 개정 2-1 교과서(32~59쪽) & 수학익힘(19~32쪽) 100% 준수
   - 6개 전 차시 × 4단계(개념·유형·응용·심화) 완전 커버 · 24종 파라미터 템플릿
   - 선행 금지: 직각·정사각형·직사각형·평행사변형·사다리꼴·마름모·오각형·육각형·× 절대 금지!
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  function uniqueChoices(rng, correct, candidates) {
    const set = [correct];
    candidates.forEach(function (c) {
      if (c && set.indexOf(c) === -1 && set.length < 4) set.push(c);
    });
    return rng.shuffle(set);
  }

  const templates = [
    /* ======================== LV.1 개념문제 (6종) ======================== */
    {
      id: 'u21_2_lv1_find_circle',
      lessonIds: ['2-1-u2-l1', '2-1-u2-l6'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const labels = ['㉠', '㉡', '㉢', '㉣'];
        const kinds = rng.shuffle(['circle', 'oval', 'semicircle', 'open-circle']);
        const cols = ['#6366F1', '#10B981', '#F59E0B', '#EC4899'];
        const items = kinds.map(function (k, i) { return { label: labels[i], kind: k, color: cols[i] }; });
        const ans = labels[kinds.indexOf('circle')];
        return {
          fp: 'u21_2_fc_' + kinds.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l1',
          sourceTag: '교과서 개념',
          prompt: '다음 도형 중에서 <b>원</b>을 찾아 기호를 고르세요.',
          speechText: '네 개의 도형 중에서 진짜 원을 찾아 기호를 골라 보세요.',
          visual: { type: 'shape-gallery', items: items },
          inputType: 'choice',
          choices: labels.slice(),
          answer: ans,
          answerDisplay: ans,
          hints: ['원은 어느 쪽에서 보아도 똑같이 둥글고 끊어진 곳이 없어요.', '찌그러진 모양, 곧은 선이 있는 모양, 끝이 열린 모양은 원이 아니에요.', '정답은 ' + ans + '이에요!'],
          explanation: '어느 쪽에서 보아도 똑같이 둥글고 뾰족하거나 끊어진 곳이 없는 도형은 ' + ans + '입니다.',
          parentTip: '길쭉한 모양이나 끊어진 선은 원이 아님을 아이와 함께 이유로 말해 보세요.'
        };
      }
    },
    {
      id: 'u21_2_lv1_find_tri',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l6'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const labels = ['㉠', '㉡', '㉢', '㉣'];
        const triKind = rng.pick(['triangle', 'triangle-tilt']);
        const kinds = rng.shuffle([triKind, 'open-tri', 'curved-tri', 'quad']);
        const cols = ['#3B82F6', '#EC4899', '#F59E0B', '#10B981'];
        const items = kinds.map(function (k, i) { return { label: labels[i], kind: k, color: cols[i] }; });
        const ans = labels[kinds.indexOf(triKind)];
        return {
          fp: 'u21_2_ft_' + kinds.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l2',
          sourceTag: '교과서 개념',
          prompt: '다음 도형 중에서 <b>삼각형</b>을 찾아 기호를 고르세요.',
          speechText: '네 개의 도형 중에서 삼각형을 찾아 기호를 골라 보세요.',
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
      lessonIds: ['2-1-u2-l3', '2-1-u2-l6'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const labels = ['㉠', '㉡', '㉢', '㉣'];
        const qKind = rng.pick(['quad', 'quad-tilt']);
        const kinds = rng.shuffle([qKind, 'open-quad', 'curved-quad', 'triangle']);
        const cols = ['#10B981', '#F97316', '#6366F1', '#EC4899'];
        const items = kinds.map(function (k, i) { return { label: labels[i], kind: k, color: cols[i] }; });
        const ans = labels[kinds.indexOf(qKind)];
        return {
          fp: 'u21_2_fq_' + kinds.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
          sourceTag: '교과서 개념',
          prompt: '다음 도형 중에서 <b>사각형</b>을 찾아 기호를 고르세요.',
          speechText: '네 개의 도형 중에서 사각형을 찾아 기호를 골라 보세요.',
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
          { name: '삼각형', kind: 'triangle', part: '변', ans: 3, lid: '2-1-u2-l2' },
          { name: '삼각형', kind: 'triangle', part: '꼭짓점', ans: 3, lid: '2-1-u2-l2' },
          { name: '사각형', kind: 'quad', part: '변', ans: 4, lid: '2-1-u2-l3' },
          { name: '사각형', kind: 'quad', part: '꼭짓점', ans: 4, lid: '2-1-u2-l3' },
          { name: '원', kind: 'circle', part: '꼭짓점', ans: 0, lid: '2-1-u2-l1' }
        ];
        const lid = ctx && ctx.lessonId;
        const pool = lid ? cases.filter(function (c) { return c.lid === lid; }) : cases;
        const it = rng.pick(pool.length ? pool : cases);
        return {
          fp: 'u21_2_sv_' + it.name + '_' + it.part,
          lessonId: lid || it.lid,
          sourceTag: '교과서 개념',
          prompt: '그림의 <b>' + it.name + '</b>에는 <b>' + it.part + '</b>이 몇 개 있나요?',
          speechText: it.name + '에는 ' + it.part + '이 몇 개 있나요?',
          visual: { type: 'shape-gallery', items: [{ kind: it.kind, color: '#6366F1', showParts: it.part === '꼭짓점' }] },
          inputType: 'keypad',
          unit: '개',
          answer: String(it.ans),
          answerDisplay: it.ans + '개',
          hints: ['곧은 선을 ‘변’, 두 변이 만나 뾰족한 곳을 ‘꼭짓점’이라고 해요.', it.name + '의 ' + it.part + '을 하나씩 세어 보세요.', it.ans + '개예요!'],
          explanation: it.name + '의 ' + it.part + '은 ' + it.ans + '개입니다.',
          parentTip: '손가락으로 변을 따라 긋고 꼭짓점을 콕콕 짚으며 세어 보게 하세요.'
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
          speechText: ask.q.replace(/<[^>]+>/g, ''),
          visual: { type: 'tangram-7' },
          inputType: 'keypad',
          unit: '개',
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
      lessonIds: ['2-1-u2-l5', '2-1-u2-l6'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l5',
          sourceTag: '교과서 개념',
          prompt: '그림과 똑같은 모양을 쌓으려면 쌓기나무가 모두 몇 개 필요한가요?',
          speechText: '그림과 똑같은 모양을 만드는 데 필요한 쌓기나무는 모두 몇 개인가요?',
          visual: { type: 'cube-stack-pos', grid: it.grid, showDir: true },
          inputType: 'keypad',
          unit: '개',
          answer: String(it.ans),
          answerDisplay: it.ans + '개',
          hints: ['1층(바닥)에 놓인 쌓기나무와 2층에 올라간 쌓기나무를 나누어 세어 보세요.', it.desc + '이에요.', '모두 합치면 ' + it.ans + '개예요!'],
          explanation: it.desc + '이므로 쌓기나무는 모두 ' + it.ans + '개 필요합니다.',
          parentTip: '2층 나무 밑에는 반드시 1층 나무가 받치고 있다는 점을 꼭 짚어 주세요.'
        };
      }
    },

    /* ======================== LV.2 유형문제 (6종) ======================== */
    {
      id: 'u21_2_lv2_circle_trait',
      lessonIds: ['2-1-u2-l1'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l1',
          sourceTag: '익힘 핵심유형',
          prompt: it.q,
          speechText: it.q.replace(/<[^>]+>/g, ''),
          inputType: 'choice',
          choices: uniqueChoices(rng, it.ans, it.wrong),
          answer: it.ans,
          answerDisplay: it.ans,
          hints: ['원은 곧은 선도 없고 뾰족한 꼭짓점도 없어요.', '어느 쪽에서 보아도 똑같이 둥글답니다.', '정답은 “‘ + it.ans + ’”이에요!'],
          explanation: '원은 뾰족한 부분이나 곧은 선 없이 어느 쪽에서 보아도 똑같이 둥근 도형입니다.',
          parentTip: '동전·바퀴·접시처럼 생활 속 원 모양 물건을 함께 찾아 이야기해 보세요.'
        };
      }
    },
    {
      id: 'u21_2_lv2_sum_parts_multi',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l3', '2-1-u2-l6'],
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
        return {
          fp: 'u21_2_sp_' + nTri + '_' + nQuad + '_' + part,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
          sourceTag: '익힘 핵심유형',
          prompt: '삼각형 <b>' + nTri + '개</b>와 사각형 <b>' + nQuad + '개</b>가 있습니다. 이 도형들의 <b>' + part + '</b>은 모두 몇 개인가요?',
          speechText: '삼각형 ' + nTri + '개와 사각형 ' + nQuad + '개의 ' + part + '은 모두 몇 개인가요?',
          inputType: 'keypad',
          unit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: ['삼각형 1개는 ' + part + '이 3개, 사각형 1개는 ' + part + '이 4개예요.', '삼각형 ' + nTri + '개: ' + triAdds + ' = ' + (nTri * 3) + '개, 사각형 ' + nQuad + '개: ' + quadAdds + ' = ' + (nQuad * 4) + '개!', (nTri * 3) + ' + ' + (nQuad * 4) + ' = ' + ans + '개예요!'],
          explanation: '삼각형 ' + nTri + '개의 ' + part + '(' + (nTri * 3) + '개) + 사각형 ' + nQuad + '개의 ' + part + '(' + (nQuad * 4) + '개) = ' + ans + '개입니다.',
          parentTip: '곱셈을 배우기 전(2단원)이므로 덧셈(3+3+4)으로 차근차근 더해 구하도록 지도해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv2_shape_riddle',
      lessonIds: ['2-1-u2-l1', '2-1-u2-l2', '2-1-u2-l3'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l2',
          sourceTag: '익힘 핵심유형',
          prompt: '설명에 알맞은 도형의 이름을 고르세요.',
          speechText: '설명을 읽고 어떤 도형인지 맞혀 보세요.',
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
        const hl = askQuad ? ['④', '⑦'] : ['①', '②', '③'];
        return {
          fp: 'u21_2_tgp_' + (askQuad ? 'q' : 't'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l4',
          sourceTag: '익힘 핵심유형',
          prompt: '칠교판 그림에서 <b>' + (askQuad ? '사각형 조각을 모두' : '삼각형 조각만으로 이루어진 묶음을') + '</b> 바르게 고른 것은 무엇인가요?',
          speechText: '칠교판에서 ' + (askQuad ? '사각형 조각을 모두' : '삼각형 조각만') + ' 바르게 고른 것을 찾아보세요.',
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
          speechText: it.q.replace(/<[^>]+>/g, ''),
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
      id: 'u21_2_lv2_shape_count_gallery',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l3', '2-1-u2-l6'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const ask = rng.pick(['triangle', 'quad', 'circle']);
        const askName = ask === 'triangle' ? '삼각형' : (ask === 'quad' ? '사각형' : '원');
        const ansCnt = rng.int(2, 3);
        const others = ['circle', 'triangle', 'quad', 'oval', 'open-tri', 'curved-quad'].filter(function (k) { return k !== ask; });
        const picked = [];
        for (let i = 0; i < ansCnt; i++) picked.push(ask);
        while (picked.length < 5) picked.push(rng.pick(others));
        const cols = ['#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6'];
        const items = rng.shuffle(picked).map(function (k, i) { return { kind: k, color: cols[i % cols.length] }; });
        return {
          fp: 'u21_2_scg_' + ask + '_' + ansCnt + '_' + items.map(function (x) { return x.kind; }).join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l6',
          sourceTag: '익힘 핵심유형',
          prompt: '다음 5개의 도형 중에서 <b>' + askName + '</b>은 모두 몇 개인가요?',
          speechText: '다섯 개의 도형 중에서 ' + askName + '은 모두 몇 개인가요?',
          visual: { type: 'shape-gallery', items: items },
          inputType: 'keypad',
          unit: '개',
          answer: String(ansCnt),
          answerDisplay: ansCnt + '개',
          hints: ['왼쪽 도형부터 하나씩 ' + askName + '이 맞는지 O, X로 확인해 보세요.', '끊어지거나 구부러진 선, 찌그러진 모양에 속지 마세요!', askName + '은 모두 ' + ansCnt + '개예요!'],
          explanation: '조건에 맞는 ' + askName + '을 모두 세어 보면 ' + ansCnt + '개입니다.',
          parentTip: '비슷해 보이는 함정 도형(열린 도형·곡선)을 정확히 걸러내는 연습입니다.'
        };
      }
    },

    /* ======================== LV.3 응용문제 (6종) ======================== */
    {
      id: 'u21_2_lv3_sticks_needed',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l3'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
          sourceTag: '응용 · 빨대로 도형 만들기',
          prompt: '길이가 같은 빨대 <b>' + totalSticks + '개</b>로 겹치지 않게 사각형을 <b>' + makeQuad + '개</b> 만들었습니다. 남은 빨대로 삼각형을 최대한 많이 만들면 <b>몇 개</b> 만들 수 있나요?',
          speechText: '빨대 ' + totalSticks + '개로 사각형 ' + makeQuad + '개를 만들고 남은 빨대로 삼각형을 몇 개 만들 수 있나요?',
          inputType: 'keypad',
          unit: '개',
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
      lessonIds: ['2-1-u2-l4', '2-1-u2-l6'],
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
          sourceTag: '응용 · 칠교판 조합',
          prompt: it.q,
          speechText: it.q.replace(/<[^>]+>/g, ''),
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
      lessonIds: ['2-1-u2-l5', '2-1-u2-l6'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l5',
          sourceTag: '응용 · 안 보이는 쌓기나무',
          prompt: '보이지 않는 아래층 나무까지 모두 세어, 쌓기나무가 <b>모두 몇 개</b>인지 구해 보세요.',
          speechText: '보이지 않는 바닥 나무까지 모두 세면 쌓기나무는 몇 개인가요?',
          visual: { type: 'cube-stack-pos', grid: it.grid, showDir: true },
          inputType: 'keypad',
          unit: '개',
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
      lessonIds: ['2-1-u2-l1', '2-1-u2-l2', '2-1-u2-l3'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const qs = [
          {
            q: '사각형 모양의 색종이를 마주 보는 꼭짓점끼리 <b>곧은 선으로 한 번</b> 잘랐습니다. 나누어진 두 조각은 어떤 도형인가요?',
            ans: '삼각형 2개',
            wrong: ['원 2개', '사각형 2개', '삼각형 1개와 원 1개']
          },
          {
            q: '삼각형 모양의 색종이를 한 꼭짓점에서 마주 보는 변까지 <b>곧은 선으로 한 번</b> 잘랐습니다. 나누어진 두 조각은 어떤 도형인가요?',
            ans: '삼각형 2개',
            wrong: ['사각형 2개', '원 2개', '사각형 1개와 원 1개']
          },
          {
            q: '원 모양의 색종이를 반으로 딱 한 번 잘랐습니다. 잘린 반쪽 조각은 원일까요?',
            ans: '아니요, 곧은 선과 뾰족한 곳이 생겨 원이 아닙니다.',
            wrong: ['네, 둥근 부분이 있으므로 원입니다.', '네, 삼각형입니다.', '네, 사각형입니다.']
          }
        ];
        const it = rng.pick(qs);
        return {
          fp: 'u21_2_cut_' + it.q.slice(0, 12),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l1',
          sourceTag: '응용 · 색종이 자르기',
          prompt: it.q,
          speechText: it.q.replace(/<[^>]+>/g, ''),
          inputType: 'choice',
          choices: uniqueChoices(rng, it.ans, it.wrong),
          answer: it.ans,
          answerDisplay: it.ans,
          hints: ['머릿속으로 색종이에 자른 선을 그어 보고 잘린 조각의 변 개수를 세어 보세요.', '잘린 선도 새로운 곧은 변이 돼요!', '정답은 “‘ + it.ans + ’”이에요!'],
          explanation: '자른 곧은 선을 포함하여 각 조각의 모양을 확인하면 ' + it.ans + '입니다.',
          parentTip: '실제 색종이나 메모지를 한 번 잘라 보며 확인하면 도형 감각이 크게 자랍니다.'
        };
      }
    },
    {
      id: 'u21_2_lv3_diff_vertices_count',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l3'],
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
          speechText: more + '의 변의 합은 ' + less + '의 변의 합보다 몇 개 더 많은가요?',
          inputType: 'keypad',
          unit: '개',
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
      lessonIds: ['2-1-u2-l5', '2-1-u2-l6'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l5',
          sourceTag: '응용 · 쌓기나무 더 쌓기',
          prompt: '쌓기나무를 모두 <b>' + target + '개</b> 사용하여 모양을 완성하려고 합니다. 그림의 모양에서 쌓기나무를 <b>몇 개 더</b> 쌓아야 할까요?',
          speechText: '모두 ' + target + '개가 되려면 그림의 모양에서 쌓기나무를 몇 개 더 쌓아야 할까요?',
          visual: { type: 'cube-stack-pos', grid: it.grid, showDir: true },
          inputType: 'keypad',
          unit: '개',
          answer: String(need),
          answerDisplay: need + '개',
          hints: ['먼저 그림에 이미 놓인 쌓기나무가 몇 개인지 세어 보세요.', '현재 놓인 쌓기나무는 모두 ' + it.cur + '개예요.', target + ' − ' + it.cur + ' = ' + need + '개 더 쌓아야 해요!'],
          explanation: '현재 ' + it.cur + '개가 놓여 있으므로 ' + target + ' − ' + it.cur + ' = ' + need + '개 더 쌓아야 합니다.',
          parentTip: '그림의 나무를 정확히 센 뒤 전체 목표 개수에서 빼는 2단계 문제입니다.'
        };
      }
    },

    /* ======================== LV.4 ★심화문제 (6종) ======================== */
    {
      id: 'u21_2_lv4_hidden_triangles',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l6'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const cases = [
          { pat: 'tri-split-2', ans: 3, h1: '작은 삼각형 1개짜리가 2개 있어요.', h2: '2개를 합친 큰 삼각형이 1개 있어요! (2 + 1)' },
          { pat: 'tri-split-3', ans: 6, h1: '1조각짜리 삼각형이 3개, 2조각 합친 삼각형이 2개 있어요.', h2: '3조각 모두 합친 큰 삼각형이 1개! (3 + 2 + 1)' },
          { pat: 'quad-diag', ans: 8, h1: '작은 1조각짜리 삼각형이 4개 있어요.', h2: '2조각을 합쳐 만든 큰 삼각형도 4개(위·아래·왼쪽·오른쪽) 있어요! (4 + 4)' }
        ];
        const it = rng.pick(cases);
        return {
          fp: 'u21_2_htri_' + it.pat,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l6',
          sourceTag: '★심화 · 숨은 삼각형 세기',
          prompt: '그림에서 찾을 수 있는 크고 작은 <b>삼각형</b>은 모두 몇 개인가요?',
          speechText: '그림 속에 숨어 있는 크고 작은 삼각형은 모두 몇 개인가요?',
          visual: { type: 'hidden-shapes', pattern: it.pat },
          inputType: 'keypad',
          unit: '개',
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
      lessonIds: ['2-1-u2-l3', '2-1-u2-l6'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
          sourceTag: '★심화 · 숨은 사각형 세기',
          prompt: '그림에서 찾을 수 있는 크고 작은 <b>사각형</b>은 모두 몇 개인가요?',
          speechText: '그림 속에 숨어 있는 크고 작은 사각형은 모두 몇 개인가요?',
          visual: { type: 'hidden-shapes', pattern: it.pat },
          inputType: 'keypad',
          unit: '개',
          answer: String(it.ans),
          answerDisplay: it.ans + '개',
          hints: [it.h1, it.h2, '모두 합치면 ' + it.ans + '개예요!'],
          explanation: it.h1 + ' ' + it.h2 + ' 따라서 사각형은 모두 ' + it.ans + '개입니다.',
          parentTip: '2×2 격자 사각형 9개 찾기는 초2 사고력 문제집의 대표적인 명문제입니다!'
        };
      }
    },
    {
      id: 'u21_2_lv4_tangram_total_sides',
      lessonIds: ['2-1-u2-l4', '2-1-u2-l2', '2-1-u2-l3'],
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
            speechText: '칠교판 7조각의 변의 수를 모두 더하면 몇 개인가요?',
            visual: { type: 'tangram-7' },
            inputType: 'keypad',
            unit: '개',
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
            speechText: '칠교판의 삼각형 조각 5개의 꼭짓점은 모두 몇 개인가요?',
            visual: { type: 'tangram-7', highlight: ['①', '②', '③', '⑤', '⑥'] },
            inputType: 'keypad',
            unit: '개',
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
          speechText: '칠교판에서 삼각형 5조각의 변의 합은 사각형 2조각의 변의 합보다 몇 개 더 많은가요?',
          visual: { type: 'tangram-7' },
          inputType: 'keypad',
          unit: '개',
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
      lessonIds: ['2-1-u2-l1', '2-1-u2-l2', '2-1-u2-l3'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        // Total shapes = 4 or 5 (only triangles and quads), given total sides -> find how many quads!
        const nQuad = rng.int(1, 3);
        const nTri = rng.int(1, 3);
        const totalShapes = nQuad + nTri;
        const totalSides = nQuad * 4 + nTri * 3;
        return {
          fp: 'u21_2_gsm_' + nQuad + '_' + nTri,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l1',
          sourceTag: '★심화 · 도형 개수 추론',
          prompt: '삼각형과 사각형 카드가 합쳐서 모두 <b>' + totalShapes + '장</b> 있습니다. 이 카드들의 <b>변의 수를 모두 더했더니 ' + totalSides + '개</b>였습니다. 이 중에서 <b>사각형 카드</b>는 몇 장인가요?',
          speechText: '삼각형과 사각형이 모두 ' + totalShapes + '장이고 변의 합이 ' + totalSides + '개일 때 사각형은 몇 장인가요?',
          inputType: 'keypad',
          unit: '장',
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
      lessonIds: ['2-1-u2-l5', '2-1-u2-l6'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l5',
          sourceTag: '★심화 · 층별 쌓기나무',
          prompt: '그림과 같이 쌓기나무를 3층까지 쌓았습니다. <b>1층에 놓인 쌓기나무</b>와 <b>2층·3층에 놓인 쌓기나무</b>를 모두 합치면 몇 개인가요?',
          speechText: '3층까지 쌓은 그림에서 1층, 2층, 3층 쌓기나무는 모두 합쳐 몇 개인가요?',
          visual: { type: 'cube-stack-pos', grid: it.grid, showDir: true },
          inputType: 'keypad',
          unit: '개',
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
      lessonIds: ['2-1-u2-l1', '2-1-u2-l6'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const nCircle = rng.int(2, 4);
        const nTri = rng.int(1, 3);
        const nQuad = rng.int(1, 3);
        const ans = nTri * 3 + nQuad * 4; // circles have 0!
        return {
          fp: 'u21_2_ccp_' + nCircle + '_' + nTri + '_' + nQuad,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l1',
          sourceTag: '★심화 · 원의 꼭짓점 함정',
          prompt: '책상 위에 <b>원 ' + nCircle + '개</b>, <b>삼각형 ' + nTri + '개</b>, <b>사각형 ' + nQuad + '개</b>가 놓여 있습니다. 이 도형들의 <b>꼭짓점</b>은 모두 몇 개인가요?',
          speechText: '원 ' + nCircle + '개, 삼각형 ' + nTri + '개, 사각형 ' + nQuad + '개의 꼭짓점은 모두 몇 개인가요?',
          inputType: 'keypad',
          unit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: ['함정에 속지 마세요! 원은 뾰족한 꼭짓점이 0개예요!', '삼각형 ' + nTri + '개의 꼭짓점: ' + (nTri * 3) + '개, 사각형 ' + nQuad + '개의 꼭짓점: ' + (nQuad * 4) + '개!', '0 + ' + (nTri * 3) + ' + ' + (nQuad * 4) + ' = ' + ans + '개예요!'],
          explanation: '원은 꼭짓점이 0개이므로 삼각형(' + (nTri * 3) + '개)과 사각형(' + (nQuad * 4) + '개)의 꼭짓점만 더하면 ' + ans + '개입니다.',
          parentTip: '원의 꼭짓점이 0개라는 성질을 자연스럽게 확인하는 좋은 응용 문제입니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-1-u2', templates);
})(window);
