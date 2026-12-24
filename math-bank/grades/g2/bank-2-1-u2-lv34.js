/* =========================================================
   grades/g2/bank-2-1-u2-lv34.js · 2학년 1학기 2단원 [여러 가지 도형] 정석 Lv.3~4 (18종)
   - 구조화 분리 모듈: Lv.3 응용 11종 + Lv.4 ★심화 7종 (전 차시 고른 분산 · Lv.4 패밀리 상한 준수)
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

  const templates = [
    /* ======================== LV.3 응용 (11종) ======================== */
    {
      id: 'u21_2_lv3_tri_sticks_count',
      lessonIds: ['2-1-u2-l1', '2-1-u2-l7'],
      level: 3,
      family: 'f_sticks_tri',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const mode = rng.pick(['need', 'max']);
        if (mode === 'need') {
          const nTri = rng.int(3, 6);
          const ans = nTri * 3;
          return {
            fp: 'u21_2_tstk_n_' + nTri,
            lessonId: (ctx && ctx.lessonId) || '2-1-u2-l1',
            sourceTag: '응용 · 빨대로 삼각형 만들기',
            prompt: '빨대를 겹치지 않게 이어 붙여 <b>삼각형 ' + nTri + '개</b>를 만들려고 합니다. 빨대는 모두 몇 개 필요할까요?',
            visual: {
              type: 'clue-box',
              title: '삼각형 만들기 조건',
              clues: ['삼각형 1개 = 빨대 <b>3개</b>', '만들 삼각형: <b>' + nTri + '개</b> (서로 겹치지 않음)']
            },
            inputType: 'keypad',
            answerUnit: '개',
            answer: String(ans),
            answerDisplay: ans + '개',
            hints: ['삼각형 1개에 3개씩 필요하므로 ' + Array(nTri).fill(3).join(' + ') + ' = ' + ans + '개예요.'],
            explanation: '삼각형 1개에 빨대 3개가 필요하므로 ' + Array(nTri).fill(3).join(' + ') + ' = ' + ans + '개입니다.',
            parentTip: '삼각형의 변이 3개임을 활용해 3씩 더해 전체 빨대 수를 구하는 1차시 응용 문항입니다.'
          };
        }
        const nTri = rng.int(3, 5);
        const rem = rng.pick([1, 2]);
        const total = nTri * 3 + rem;
        return {
          fp: 'u21_2_tstk_m_' + total,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l1',
          sourceTag: '응용 · 남은 빨대와 삼각형 수',
          prompt: '빨대 <b>' + total + '개</b>로 겹치지 않게 삼각형을 최대한 많이 만들려고 합니다. 삼각형을 최대 몇 개 만들 수 있나요?',
          visual: {
            type: 'clue-box',
            title: '빨대로 삼각형 만들기',
            clues: ['가진 빨대: <b>' + total + '개</b>', '삼각형 1개 = 빨대 <b>3개</b>']
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(nTri),
          answerDisplay: nTri + '개 (빨대 ' + rem + '개 남음)',
          hints: ['3개씩 묶어 세어 보면 ' + Array(nTri).fill(3).join(' + ') + ' = ' + (nTri * 3) + '개를 쓰고 ' + rem + '개가 남아요.'],
          explanation: '빨대 3개씩 묶으면 삼각형을 ' + nTri + '개 만들고 ' + rem + '개가 남으므로 최대 ' + nTri + '개입니다.',
          parentTip: '삼각형의 변(3개)만으로 해결하는 1차시 전용 응용 문항입니다.'
        };
      }
    },
    {
      id: 'u21_2_lv3_shape_split_cut',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l7'],
      level: 3,
      family: 'f_shape_cut',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { fp: 'qdiag', lid: '2-1-u2-l2', pattern: 'quad-diag', base: '사각형', ans: '삼각형 2개', exp: '사각형의 마주 보는 꼭짓점을 이어 자르면 변이 3개인 삼각형 2개가 됩니다.' },
          { fp: 'qmid', lid: '2-1-u2-l2', pattern: 'quad-mid', base: '사각형', ans: '사각형 2개', exp: '사각형의 마주 보는 변을 가로질러 자르면 사각형 2개가 됩니다.' },
          { fp: 'qtq', lid: '2-1-u2-l2', pattern: 'quad-tri-quad', base: '사각형', ans: '삼각형 1, 사각형 1', exp: '한 꼭짓점에서 반대쪽 변으로 자르면 삼각형 1개와 사각형 1개가 됩니다.' },
          { fp: 'tvtx', lid: '2-1-u2-l2', pattern: 'tri-vertex', base: '삼각형', ans: '삼각형 2개', exp: '삼각형의 한 꼭짓점에서 마주 보는 변으로 자르면 삼각형 2개가 됩니다.' },
          { fp: 'tmid', lid: '2-1-u2-l2', pattern: 'tri-mid', base: '삼각형', ans: '삼각형 1, 사각형 1', exp: '삼각형의 두 변을 가로질러 자르면 위쪽은 삼각형 1개, 아래쪽은 사각형 1개가 됩니다.' }
        ];
        const lFilter = ctx && ctx.lessonId;
        const sc = rng.pick(cases);
        const fourthOpt = lFilter === '2-1-u2-l2' ? '삼각형 3개' : '원 2개';
        return {
          fp: 'u21_2_cut_' + sc.fp + '_' + (lFilter || 'l2'),
          lessonId: lFilter || sc.lid,
          sourceTag: '응용 · 도형 1번 자르기',
          prompt: '그림의 <b>' + sc.base + '</b>' + ko.j(sc.base, '을/를') + ' 빨간 점선을 따라 한 번 잘랐습니다. 나누어진 두 도형은 무엇인가요?',
          visual: { type: 'shape-split-cut', pattern: sc.pattern, caption: '빨간 점선을 따라 한 번 자릅니다.' },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, ['삼각형 2개', '사각형 2개', '삼각형 1, 사각형 1', fourthOpt]),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['점선 양쪽에 새로 생긴 두 도형의 변이 각각 몇 개인지 세어 보세요.', '나누어진 두 도형은 ' + sc.ans + '예요.'],
          explanation: sc.exp,
          parentTip: '같은 도형이라도 어느 점선으로 자르느냐에 따라 삼각형·사각형 조합이 달라짐을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv3_sticks_needed',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l7'],
      level: 3,
      family: 'f_sticks_poly',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const makeQuad = rng.int(1, 3);
        const makeTri = rng.int(2, 4);
        const usedQuad = makeQuad * 4;
        const remSticks = makeTri * 3;
        const totalSticks = usedQuad + remSticks;
        return {
          fp: 'u21_2_stk_' + makeQuad + '_' + makeTri,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l2',
          sourceTag: '응용 · 빨대로 도형 만들기',
          prompt: '빨대 <b>' + totalSticks + '개</b>로 겹치지 않게 <b>사각형 ' + makeQuad + '개</b>를 만들었습니다. 남은 빨대로 <b>삼각형</b>을 최대 몇 개 만들 수 있나요?',
          visual: {
            type: 'clue-box',
            title: '빨대로 도형 만들기',
            clues: [
              '전체 빨대: <b>' + totalSticks + '개</b>',
              '사각형 1개 = 빨대 4개 / 삼각형 1개 = 빨대 3개'
            ]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(makeTri),
          answerDisplay: makeTri + '개',
          hints: [
            '사각형 ' + makeQuad + '개에 쓴 빨대는 ' + Array(makeQuad).fill(4).join(' + ') + ' = ' + usedQuad + '개예요. 남은 빨대는 ' + totalSticks + ' − ' + usedQuad + ' = ' + remSticks + '개예요.',
            remSticks + '개에서 3개씩 묶으면 삼각형을 ' + makeTri + '개 만들 수 있어요.'
          ],
          explanation: '사각형 ' + makeQuad + '개에 ' + usedQuad + '개를 쓰면 ' + remSticks + '개가 남고, 3개씩 묶으면 삼각형 ' + makeTri + '개를 만들 수 있습니다.',
          parentTip: '변의 개수(4개·3개)를 이용해 먼저 남은 빨대 수를 구하고 3씩 묶어 세는 2단계 응용 문항입니다.'
        };
      }
    },
    {
      id: 'u21_2_lv3_circle_wheel_reason',
      lessonIds: ['2-1-u2-l3', '2-1-u2-l7'],
      level: 3,
      family: 'f_circle_life',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const askTri = rng.bool();
        if (askTri) {
          const ans = '뾰족해서 잘 구르지 않음';
          return {
            fp: 'u21_2_cwr_tri',
            lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
            sourceTag: '익힘 원형 · 생활 속 원',
            prompt: '자전거 바퀴를 <b>원</b> 대신 <b>삼각형</b> 모양으로 만들면 어떤 일이 생길까요?',
            visual: {
              type: 'shape-gallery',
              items: [
                { label: '원 바퀴', kind: 'circle', color: '#0EA5E9' },
                { label: '삼각형 바퀴', kind: 'triangle', color: '#F59E0B' }
              ]
            },
            inputType: 'choice',
            choices: uniqueChoices(rng, ans, [
              '원보다 훨씬 부드럽게 구름',
              '바퀴가 공중으로 떠오름',
              '원과 똑같이 매끄럽게 감'
            ]),
            answer: ans,
            answerDisplay: ans,
            hints: ['삼각형은 뾰족한 꼭짓점과 곧은 변이 있어서 굴릴 때 덜컹거려요.', '정답은 ‘' + ans + '’이에요.'],
            explanation: '삼각형은 뾰족한 꼭짓점이 있어 덜컹거리고 잘 구르지 못합니다.',
            parentTip: '익힘 25쪽 5번 원형입니다. 바퀴가 원 모양인 까닭을 원의 성질과 연결해 이야기해 보세요.'
          };
        }
        const ans = '어느 쪽으로도 매끄럽게 구름';
        return {
          fp: 'u21_2_cwr_cir',
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
          sourceTag: '익힘 원형 · 생활 속 원',
          prompt: '자동차나 자전거의 바퀴를 <b>원</b> 모양으로 만드는 가장 큰 까닭은 무엇인가요?',
          visual: { type: 'shape-gallery', items: [{ label: '원 바퀴', kind: 'circle', color: '#0EA5E9' }] },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '뾰족한 꼭짓점이 3개 있어서',
            '곧은 변이 4개나 있어서',
            '크기가 모두 똑같아야 해서'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['원은 뾰족한 곳이 없고 어느 방향에서 보아도 똑같이 둥글어요.', '그래서 어느 쪽으로도 매끄럽게 잘 굴러가요.'],
          explanation: '원은 뾰족한 곳이 없고 일정하게 둥글기 때문에 어느 쪽으로도 매끄럽게 잘 구릅니다.',
          parentTip: '생활 속 물건에 원이 쓰이는 까닭을 도형의 특징과 연결하는 추론 문항입니다.'
        };
      }
    },
    {
      id: 'u21_2_lv3_vertex_sum_with_circle',
      lessonIds: ['2-1-u2-l3', '2-1-u2-l7'],
      level: 3,
      family: 'f_parts_calc',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const part = rng.pick(['꼭짓점', '변']);
        const nCir = rng.int(1, 3);
        const nTri = rng.int(1, 3);
        const nQuad = rng.int(1, 2);
        const ans = nTri * 3 + nQuad * 4;
        return {
          fp: 'u21_2_vsc_' + part + '_' + nCir + '_' + nTri + '_' + nQuad,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
          sourceTag: '응용 · 원의 0개 함정',
          prompt: '책상 위에 <b>원 ' + nCir + '개</b>, <b>삼각형 ' + nTri + '개</b>, <b>사각형 ' + nQuad + '개</b>가 있습니다. 이 도형들의 <b>' + part + '</b>' + ko.j(part, '은/는') + ' 모두 몇 개인가요?',
          visual: {
            type: 'shape-gallery',
            items: [
              { label: '원 ' + nCir + '개', kind: 'circle', color: '#0EA5E9' },
              { label: '삼각형 ' + nTri + '개', kind: 'triangle', color: '#6366F1' },
              { label: '사각형 ' + nQuad + '개', kind: 'quad', color: '#10B981' }
            ]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: [
            '원은 ' + ko.w(part, '이/가') + ' 0개예요! 원의 개수를 더하지 않도록 주의하세요.',
            '삼각형(' + (nTri * 3) + '개) + 사각형(' + (nQuad * 4) + '개) = ' + ans + '개예요.'
          ],
          explanation: '원은 ' + ko.w(part, '이/가') + ' 0개이므로 삼각형 ' + nTri + '개(' + (nTri * 3) + '개)와 사각형 ' + nQuad + '개(' + (nQuad * 4) + '개)만 더하면 ' + ans + '개입니다.',
          parentTip: '원의 변과 꼭짓점이 0개라는 사실을 복합 합 계산 속에서 잊지 않는지 확인하는 문제입니다.'
        };
      }
    },
    {
      id: 'u21_2_lv3_count_3shapes_scene',
      lessonIds: ['2-1-u2-l3', '2-1-u2-l7'],
      level: 3,
      family: 'f_shape_compose_count',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sets = [
          { fp: 's1', kinds: ['triangle', 'quad-tilt', 'circle', 'triangle-tilt', 'oval', 'open-quad'], tri: 2, quad: 1, cir: 1 },
          { fp: 's2', kinds: ['circle', 'quad', 'triangle', 'circle', 'curved-tri', 'quad-tilt'], tri: 1, quad: 2, cir: 2 },
          { fp: 's3', kinds: ['triangle-tilt', 'circle', 'semicircle', 'quad', 'triangle', 'circle'], tri: 2, quad: 1, cir: 2 }
        ];
        const sc = rng.pick(sets);
        const sh = rng.shuffle(sc.kinds.slice());
        const lbs = ['가', '나', '다', '라', '마', '바'];
        const cols = ['#6366F1', '#10B981', '#0EA5E9', '#F59E0B', '#EC4899', '#8B5CF6'];
        const top3 = sh.slice(0, 3).map(function (k, i) { return { label: lbs[i], kind: k, color: cols[i] }; });
        const bot3 = sh.slice(3, 6).map(function (k, i) { return { label: lbs[i + 3], kind: k, color: cols[i + 3] }; });
        return {
          fp: 'u21_2_c3s_' + sc.fp + '_' + sh.map(function (x) { return x.slice(0, 2); }).join(''),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
          sourceTag: '교과서 56쪽 1번 원형 · 3종 도형 세기',
          prompt: '6개의 도형 중에서 <b>삼각형, 사각형, 원</b>은 각각 몇 개인지 빈칸에 써넣으세요. (열리거나 찌그러진 모양은 제외해요.)',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            items: [
              { label: '윗줄 (가·나·다)', visual: { type: 'shape-gallery', items: top3 } },
              { label: '아랫줄 (라·마·바)', visual: { type: 'shape-gallery', items: bot3 } }
            ]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'tri', label: '삼각형(개)', maxLen: 1 },
            { id: 'quad', label: '사각형(개)', maxLen: 1 },
            { id: 'cir', label: '원(개)', maxLen: 1 }
          ],
          answer: [String(sc.tri), String(sc.quad), String(sc.cir)],
          answerDisplay: '삼각형 ' + sc.tri + '개, 사각형 ' + sc.quad + '개, 원 ' + sc.cir + '개',
          hints: [
            '도형 6개 중 열려 있거나 굽은 선·길쭉한 모양은 어느 도형에도 들어가지 않아요!',
            '삼각형 ' + sc.tri + '개, 사각형 ' + sc.quad + '개, 원 ' + sc.cir + '개예요.'
          ],
          explanation: '열리거나 찌그러진 모양을 제외하면 삼각형 ' + sc.tri + '개, 사각형 ' + sc.quad + '개, 원 ' + sc.cir + '개입니다.',
          parentTip: '교과서 56쪽 1번처럼 삼각형·사각형·원 3종을 반례와 함께 정확히 분류해 세는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_2_lv3_tangram_2pieces_compose',
      lessonIds: ['2-1-u2-l4', '2-1-u2-l7'],
      level: 3,
      family: 'f_tangram_compose',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { fp: 'sq', target: 'square-from-2', pieceAns: '④번 조각', wrongs: ['①번 조각', '②번 조각', '⑥번 조각'], shapeDesc: '사각형' },
          { fp: 'med', target: 'med-tri', pieceAns: '⑥번 조각', wrongs: ['①번 조각', '④번 조각', '⑦번 조각'], shapeDesc: '중간 삼각형' },
          { fp: 'para', target: 'para-from-2', pieceAns: '⑦번 조각', wrongs: ['①번 조각', '④번 조각', '⑥번 조각'], shapeDesc: '기울어진 사각형' }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_2_tg2c_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l4',
          sourceTag: '교과서 원형 · 칠교 2조각 합체',
          prompt: '칠교판의 작은 삼각형 <b>③, ⑤번</b>을 그림처럼 맞대어 붙였습니다. 오른쪽 칠교판의 <b>어느 조각</b>과 모양·크기가 똑같을까요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '③ + ⑤ 합친 모양', visual: { type: 'tangram-combo', mode: 'compose', target: sc.target } },
              { label: '칠교판 7조각', visual: { type: 'tangram-7' } }
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.pieceAns, sc.wrongs),
          answer: sc.pieceAns,
          answerDisplay: sc.pieceAns,
          hints: ['③과 ⑤번을 맞댄 전체 테두리 모양이 ' + sc.shapeDesc + '이에요.', '칠교판에서 모양과 크기가 같은 조각은 ' + sc.pieceAns + '이에요.'],
          explanation: '작은 삼각형 ③과 ⑤번을 그림처럼 붙이면 ' + ko.w(sc.pieceAns, '과/와') + ' 모양과 크기가 똑같습니다.',
          parentTip: '교과서 50쪽 3번 원형입니다. 작은 삼각형 2개로 ④·⑥·⑦ 세 조각을 모두 만들 수 있음을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv3_tangram_3pieces_make',
      lessonIds: ['2-1-u2-l4', '2-1-u2-l7'],
      level: 3,
      family: 'f_tangram_compose',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const mode = rng.pick(['tri', 'quad4', 'quad6', 'quad7']);
        if (mode === 'tri') {
          const ans = '③, ④, ⑤';
          return {
            fp: 'u21_2_tg3m_tri',
            lessonId: (ctx && ctx.lessonId) || '2-1-u2-l4',
            sourceTag: '교과서 원형 · 칠교 3조각',
            prompt: '칠교판 조각 <b>3개</b>를 이어 붙여 <b>큰 삼각형(①)</b>과 똑같은 삼각형을 만들려고 합니다. 알맞은 3조각 묶음은?',
            visual: { type: 'tangram-7', highlight: ['①'] },
            inputType: 'choice',
            choices: uniqueChoices(rng, ans, ['①, ②, ⑥', '①, ④, ⑦', '②, ③, ⑥']),
            answer: ans,
            answerDisplay: ans,
            hints: ['작은 삼각형 ③·⑤를 합치면 ④와 크기가 같아요.', '③, ④, ⑤ 세 조각을 합치면 큰 삼각형 ①과 크기가 꼭 맞아요.'],
            explanation: '작은 삼각형 ③, ⑤와 사각형 ④(또는 ⑥, ⑦) 3조각을 이어 붙이면 큰 삼각형 ①과 똑같은 삼각형을 만들 수 있습니다.',
            parentTip: '교과서 49~50쪽의 3조각으로 큰 삼각형 만들기 원형입니다.'
          };
        }
        const qMap = {
          quad4: { ans: '③, ④, ⑤', desc: '작은 삼각형 2개(③·⑤)와 사각형 ④번', wrongs: ['①, ②, ③', '①, ⑤, ⑥', '②, ③, ⑥'] },
          quad6: { ans: '③, ⑤, ⑥', desc: '작은 삼각형 2개(③·⑤)와 중간 삼각형 ⑥번', wrongs: ['①, ②, ④', '①, ④, ⑦', '②, ④, ⑥'] },
          quad7: { ans: '③, ⑤, ⑦', desc: '작은 삼각형 2개(③·⑤)와 기울어진 사각형 ⑦번', wrongs: ['①, ②, ⑤', '①, ③, ⑥', '②, ④, ⑦'] }
        };
        const sc = qMap[mode];
        return {
          fp: 'u21_2_tg3m_' + mode,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l4',
          sourceTag: '교과서 49쪽 원형 · 칠교 3조각 사각형',
          prompt: '칠교판에서 <b>' + sc.desc + '</b>' + ko.j(sc.desc, '을/를') + ' 합쳐 <b>사각형</b>을 만들려고 합니다. 알맞은 3조각 묶음은?',
          visual: { type: 'tangram-7' },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['③과 ⑤번 2조각을 합치면 ④·⑥·⑦ 조각과 크기가 같아 사각형을 완성할 수 있어요.', '알맞은 3조각은 ' + sc.ans + '이에요.'],
          explanation: sc.ans + ' 세 조각을 이어 붙이면 반듯한 사각형을 만들 수 있습니다.',
          parentTip: '교과서 49쪽 2번(세 조각으로 사각형 만들기: ③④⑤, ③⑤⑥, ③⑤⑦) 원형입니다.'
        };
      }
    },
    {
      id: 'u21_2_lv3_cube_cmd_result',
      lessonIds: ['2-1-u2-l5', '2-1-u2-l7'],
      level: 3,
      family: 'f_cube_command',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'c1',
            clues: ['빨간 쌓기나무를 1개 놓습니다.', '빨간 나무의 <b>오른쪽</b>에 1개, <b>앞</b>에 1개 놓습니다.', '빨간 나무의 <b>위</b>에 1개 더 쌓습니다.'],
            ask: '모두 몇 개의 쌓기나무를 썼고, 가장 높은 곳은 몇 층인가요?',
            ans: '4개 · 2층',
            wrongs: ['4개 · 3층', '3개 · 2층', '5개 · 2층'],
            exp: '빨간 나무 1개 + 오른쪽 1개 + 앞 1개 + 위 1개 = 모두 4개이며, 빨간 나무 자리가 2층입니다.'
          },
          {
            fp: 'c2',
            clues: ['빨간 쌓기나무를 1개 놓습니다.', '빨간 나무의 <b>위</b>에 1개, 그 <b>위</b>에 또 1개를 쌓습니다.', '빨간 나무의 <b>오른쪽</b>에 1개를 놓습니다.'],
            ask: '모두 몇 개의 쌓기나무를 썼고, 가장 높은 곳은 몇 층인가요?',
            ans: '4개 · 3층',
            wrongs: ['4개 · 2층', '3개 · 3층', '5개 · 3층'],
            exp: '빨간 나무 자리에 3층(3개) + 오른쪽에 1개 = 모두 4개이고 가장 높은 곳은 3층입니다.'
          },
          {
            fp: 'c3',
            clues: ['빨간 쌓기나무를 1개 놓습니다.', '빨간 나무의 <b>왼쪽</b>에 1개, <b>오른쪽</b>에 1개 놓습니다.', '세 나무 중 <b>가운데(빨강) 위</b>에 1개, <b>오른쪽 위</b>에 1개 쌓습니다.'],
            ask: '모두 몇 개의 쌓기나무를 썼고, 2층에 놓인 나무는 몇 개인가요?',
            ans: '5개 · 2층 2개',
            wrongs: ['5개 · 2층 1개', '4개 · 2층 2개', '6개 · 2층 3개'],
            exp: '1층에 3개, 2층에 2개를 놓아 모두 5개이며 2층 나무는 2개입니다.'
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_2_ccr_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l5',
          sourceTag: '응용 · 명령어 모양 추론',
          prompt: '설명대로 차례대로 쌓기나무를 쌓았습니다. ' + sc.ask,
          visual: { type: 'clue-box', title: '쌓기나무 명령어', clues: sc.clues },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['설명 한 줄마다 머릿속이나 연습장에 1층·2층 위치를 그려 보세요.', '정답은 ‘' + sc.ans + '’예요.'],
          explanation: sc.exp,
          parentTip: '그림 없이 위치 설명만 읽고 입체 모양의 개수와 층수를 떠올리는 공간 감각 훈련입니다.'
        };
      }
    },
    {
      id: 'u21_2_lv3_cube_hidden_count',
      lessonIds: ['2-1-u2-l6', '2-1-u2-l7'],
      level: 3,
      family: 'f_cube_hidden',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const shapes = [
          { fp: 'h6', grid: [[2, 1], [2, 1]], cnt: 6, f1: 4, f2: 2 },
          { fp: 'h7', grid: [[2, 2], [2, 1]], cnt: 7, f1: 4, f2: 3 },
          { fp: 'h8', grid: [[3, 2], [2, 1]], cnt: 8, f1: 4, f2: 3, f3: 1 },
          { fp: 'h7b', grid: [[3, 1], [2, 1]], cnt: 7, f1: 4, f2: 2, f3: 1 },
          { fp: 'h9', grid: [[3, 2], [2, 2]], cnt: 9, f1: 4, f2: 4, f3: 1 }
        ];
        const sc = rng.pick(shapes);
        return {
          fp: 'u21_2_chc_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l6',
          sourceTag: '응용 · 안 보이는 쌓기나무',
          prompt: '보이지 않는 아래층 쌓기나무까지 모두 세면, 그림에 쓰인 쌓기나무는 <b>모두 몇 개</b>인가요?',
          visual: { type: 'cube-stack-pos', grid: sc.grid, showDir: true },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(sc.cnt),
          answerDisplay: sc.cnt + '개',
          hints: [
            '층별로 나누어 세어 보세요. 1층에는 ' + sc.f1 + '개, 2층에는 ' + sc.f2 + '개' + (sc.f3 ? (', 3층에는 ' + sc.f3 + '개') : '') + '가 있어요.',
            '모두 더하면 ' + sc.cnt + '개예요.'
          ],
          explanation: '1층 ' + sc.f1 + '개, 2층 ' + sc.f2 + '개' + (sc.f3 ? (', 3층 ' + sc.f3 + '개') : '') + '이므로 모두 ' + sc.cnt + '개입니다.',
          parentTip: '앞쪽 나무에 가려진 뒤쪽 1층 나무를 빠뜨리지 않도록 층별로 세게 지도해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv3_cube_move_one',
      lessonIds: ['2-1-u2-l6', '2-1-u2-l7'],
      level: 3,
      family: 'f_cube_transform',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'm1',
            gridA: [[2, 1, 1]],
            labelsA: [{ r: 0, c: 0, z: 1, text: '㉠' }, { r: 0, c: 1, z: 0, text: '㉡' }, { r: 0, c: 2, z: 0, text: '㉢' }],
            gridB: [[1, 1, 2]],
            ans: '㉠을 ㉢ 위로 옮김',
            wrongs: ['㉢을 ㉠ 위로 옮김', '㉡을 ㉢ 위로 옮김', '㉠을 ㉡ 앞으로 옮김'],
            exp: '가 모양 맨 왼쪽 2층의 ㉠을 맨 오른쪽 ㉢ 위로 옮기면 나 모양과 똑같아집니다.'
          },
          {
            fp: 'm2',
            gridA: [[1, 2, 1]],
            labelsA: [{ r: 0, c: 0, z: 0, text: '㉠' }, { r: 0, c: 1, z: 1, text: '㉡' }, { r: 0, c: 2, z: 0, text: '㉢' }],
            gridB: [[1, 1, 1], [0, 1, 0]],
            ans: '㉡을 가운데 앞으로 옮김',
            wrongs: ['㉠을 가운데 앞으로 옮김', '㉢을 가운데 위로 옮김', '㉡을 ㉠ 위로 옮김'],
            exp: '가운데 2층의 ㉡을 내려 가운데 앞쪽에 놓으면 나 모양과 똑같아집니다.'
          },
          {
            fp: 'm3',
            gridA: [[1, 1, 1], [1, 0, 0]],
            labelsA: [{ r: 1, c: 0, z: 0, text: '㉠' }, { r: 0, c: 1, z: 0, text: '㉡' }, { r: 0, c: 2, z: 0, text: '㉢' }],
            gridB: [[1, 2, 1]],
            ans: '㉠을 ㉡ 위로 옮김',
            wrongs: ['㉢을 ㉡ 위로 옮김', '㉡을 ㉠ 위로 옮김', '㉠을 ㉢ 위로 옮김'],
            exp: '맨 왼쪽 앞에 나온 ㉠을 가운데 ㉡ 위로 올리면 나 모양과 똑같아집니다.'
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_2_cmo_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l6',
          sourceTag: '익힘 원형 · 1개 옮겨 만들기',
          prompt: '<b>가</b> 모양에서 쌓기나무 <b>1개</b>만 옮겨 <b>나</b> 모양과 똑같이 만들려고 합니다. 어떻게 옮겨야 할까요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '가 모양', visual: { type: 'cube-labeled-pos', grid: sc.gridA, labels: sc.labelsA, showDir: true } },
              { label: '나 모양', visual: { type: 'cube-stack-pos', grid: sc.gridB, showDir: true } }
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['가와 나에서 똑같이 있는 부분을 먼저 찾고, 사라진 나무와 새로 생긴 자리를 비교해 보세요.', '‘' + sc.ans + '’' + ko.j(sc.ans, '이/가') + ' 정답이에요.'],
          explanation: sc.exp,
          parentTip: '익힘 30쪽 2번 원형입니다. 변하지 않은 부분을 가려 두고 달라진 1개만 비교하게 해 주세요.'
        };
      }
    },

    /* ======================== LV.4 ★심화 (7종) ======================== */
    {
      id: 'u21_2_lv4_hidden_triangles',
      lessonIds: ['2-1-u2-l1', '2-1-u2-l7'],
      level: 4,
      family: 'f_hidden_tri',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const cases = lid === '2-1-u2-l1'
          ? [
              { fp: 't2', pattern: 'tri-split-2', ans: 3, hint: '1조각 2개 + 2조각 합친 큰 것 1개 = 3개예요.', exp: '작은 삼각형 2개 + 2조각을 합친 큰 삼각형 1개 = 모두 3개입니다.' },
              { fp: 't3', pattern: 'tri-split-3', ans: 6, hint: '1조각 3개 + 2조각 합친 것 2개 + 3조각 전체 1개예요.', exp: '1조각(3개) + 2조각(2개) + 3조각(1개) = 모두 6개입니다.' }
            ]
          : [
              { fp: 't2', pattern: 'tri-split-2', ans: 3, hint: '1조각 2개 + 2조각 합친 큰 것 1개 = 3개예요.', exp: '작은 삼각형 2개 + 2조각을 합친 큰 삼각형 1개 = 모두 3개입니다.' },
              { fp: 't3', pattern: 'tri-split-3', ans: 6, hint: '1조각 3개 + 2조각 합친 것 2개 + 3조각 전체 1개예요.', exp: '1조각(3개) + 2조각(2개) + 3조각(1개) = 모두 6개입니다.' },
              { fp: 'qd', pattern: 'quad-diag', ans: 8, hint: '작은 1조각 4개 + 2조각을 합쳐 만든 큰 삼각형 4개예요.', exp: '1조각 삼각형 4개 + 2조각을 합친 삼각형 4개 = 모두 8개입니다.' }
            ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_2_htri_' + sc.fp,
          lessonId: lid || '2-1-u2-l1',
          sourceTag: '★심화 · 숨은 삼각형 세기',
          prompt: '그림에서 찾을 수 있는 크고 작은 <b>삼각형</b>은 모두 몇 개인가요?',
          visual: { type: 'hidden-shapes', pattern: sc.pattern },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(sc.ans),
          answerDisplay: sc.ans + '개',
          hints: ['1조각짜리 → 2조각 합친 것 → 전체 순서로 빠짐없이 세어 보세요.', sc.hint],
          explanation: sc.exp,
          parentTip: '조각에 번호(1, 2, 3...)를 붙이고 1조각·2조각·3조각 순으로 체계적으로 세게 지도해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv4_hidden_quads',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l7'],
      level: 4,
      family: 'f_hidden_quad',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { fp: 'r2', pattern: 'quad-row-2', ans: 3, hint: '1조각 2개 + 2조각 전체 1개 = 3개예요.', exp: '1조각(2개) + 2조각(1개) = 모두 3개입니다.' },
          { fp: 'r3', pattern: 'quad-row-3', ans: 6, hint: '1조각 3개 + 2조각 합친 것 2개 + 3조각 전체 1개예요.', exp: '1조각(3개) + 2조각(2개) + 3조각(1개) = 모두 6개입니다.' },
          { fp: 'g22', pattern: 'quad-grid-2x2', ans: 9, hint: '1조각 4개 + 2조각(가로2·세로2) 4개 + 4조각 전체 1개예요.', exp: '1조각(4개) + 2조각(4개) + 4조각 전체(1개) = 모두 9개입니다.' }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_2_hquad_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l2',
          sourceTag: '★심화 · 숨은 사각형 세기',
          prompt: '그림에서 찾을 수 있는 크고 작은 <b>사각형</b>은 모두 몇 개인가요?',
          visual: { type: 'hidden-shapes', pattern: sc.pattern },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(sc.ans),
          answerDisplay: sc.ans + '개',
          hints: ['1조각짜리 → 2조각 합친 것 → 전체 순서로 나누어 세어 보세요.', sc.hint],
          explanation: sc.exp,
          parentTip: '가로 2조각·세로 2조각으로 합친 사각형을 놓치기 쉬우니 번호를 붙여 세어 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_lv4_guess_shape_mix',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l7'],
      level: 4,
      family: 'f_poly_equation',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const nTri = rng.int(1, 4);
        const nQuad = rng.int(1, 4);
        const totalShapes = nTri + nQuad;
        const totalSides = nTri * 3 + nQuad * 4;
        const askQuad = rng.bool();
        const ans = askQuad ? nQuad : nTri;
        return {
          fp: 'u21_2_gsm_' + nTri + '_' + nQuad + '_' + (askQuad ? 'q' : 't'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l2',
          sourceTag: '★심화 · 도형 개수 역추론',
          prompt: '삼각형과 사각형 카드가 합쳐서 <b>' + totalShapes + '장</b> 있습니다. 이 카드들의 <b>변의 수를 모두 더했더니 ' + totalSides + '개</b>였습니다. <b>' + (askQuad ? '사각형' : '삼각형') + '</b> 카드는 몇 장인가요?',
          visual: {
            type: 'clue-box',
            title: '카드 개수 추론',
            clues: [
              '삼각형 + 사각형 = <b>' + totalShapes + '장</b>',
              '변의 수의 합 = <b>' + totalSides + '개</b>'
            ]
          },
          inputType: 'keypad',
          answerUnit: '장',
          answer: String(ans),
          answerDisplay: ans + '장 (삼각형 ' + nTri + '장, 사각형 ' + nQuad + '장)',
          hints: [
            '모두 삼각형(' + totalShapes + '장)이라고 생각하면 변은 ' + (totalShapes * 3) + '개예요.',
            '사각형으로 1장 바꿀 때마다 변이 1개씩 늘어나므로 사각형은 ' + totalSides + ' − ' + (totalShapes * 3) + ' = ' + nQuad + '장, 삼각형은 ' + nTri + '장이에요.'
          ],
          explanation: '모두 삼각형이면 변이 ' + (totalShapes * 3) + '개인데 ' + nQuad + '개 더 많으므로 사각형은 ' + nQuad + '장, 삼각형은 ' + nTri + '장입니다.',
          parentTip: '표로 1장씩 바꾸어 보거나 모두 삼각형이라고 가정하는 경시 입문 전략을 익히는 문제입니다.'
        };
      }
    },
    {
      id: 'u21_2_lv4_circle_fold_infer',
      lessonIds: ['2-1-u2-l3', '2-1-u2-l7'],
      level: 4,
      family: 'f_circle_fold',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const askHalf = rng.bool();
        if (askHalf) {
          const ans = '곧은 선과 굽은 선이 모두 있음';
          return {
            fp: 'u21_2_cfi_half',
            lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
            sourceTag: '★심화 · 원 반으로 자르기',
            prompt: '원 모양 색종이의 한가운데를 지나도록 점선을 따라 반으로 잘랐습니다. 나누어진 <b>한 조각</b>에 대한 바른 설명은?',
            visual: { type: 'shape-split-cut', pattern: 'circle-half', caption: '원을 한가운데 점선으로 반으로 자릅니다.' },
            inputType: 'choice',
            choices: uniqueChoices(rng, ans, [
              '나누어진 조각도 원이다',
              '변이 3개인 삼각형이다',
              '곧은 선이 하나도 없다'
            ]),
            answer: ans,
            answerDisplay: ans,
            hints: ['자른 단면은 곧은 선이 되고, 바깥쪽은 굽은 선으로 남아요.', '따라서 원도 삼각형도 아니며, 곧은 선과 굽은 선이 모두 있어요.'],
            explanation: '원을 반으로 자르면 자른 부분은 곧은 선, 테두리는 굽은 선이 되므로 원이나 삼각형이 아닙니다.',
            parentTip: '반으로 자른 조각이 원이 아닌 까닭을 곧은 선과 뾰족한 부분의 생성으로 이해시켜 주세요.'
          };
        }
        const ans = '어느 방향으로 접어도 똑같이 겹침';
        return {
          fp: 'u21_2_cfi_sym',
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
          sourceTag: '★심화 · 원의 똑같이 겹치는 성질',
          prompt: '원 모양 색종이의 한가운데를 지나도록 반으로 접어 보았습니다. 원의 성질로 <b>바른 것</b>을 고르세요.',
          visual: { type: 'shape-split-cut', pattern: 'circle-half', caption: '한가운데를 지나도록 반으로 접습니다.' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '딱 한 방향으로만 똑같이 겹침',
            '접으면 꼭짓점이 3개 생김',
            '접은 선이 굽은 선이 됨'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['원은 어느 쪽에서 보아도 똑같이 둥글어요.', '한가운데를 지나게 접으면 어느 방향으로 접어도 완전히 겹쳐요.'],
          explanation: '원은 어느 쪽에서 보아도 똑같이 둥글기 때문에 한가운데를 지나도록 어느 방향으로 접어도 똑같이 겹칩니다.',
          parentTip: '직접 둥근 색종이를 여러 방향으로 접어 보며 원의 성질을 체험해 보세요.'
        };
      }
    },
    {
      id: 'u21_2_lv4_tangram_silhouette',
      lessonIds: ['2-1-u2-l4', '2-1-u2-l7'],
      level: 4,
      family: 'f_tangram_puzzle',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { fp: 'crown', figure: 'crown', blankPart: '', ans: '삼각형 · 변 3개', wrongs: ['사각형 · 변 4개', '원 · 변 0개', '삼각형 · 변 4개'], title: '왕관', exp: '왕관의 가운데 뾰족한 빈칸(?)은 곧은 선 3개로 둘러싸인 삼각형(변 3개)입니다.' },
          { fp: 'house_r', figure: 'house', blankPart: 'roof', ans: '삼각형 · 변 3개', wrongs: ['사각형 · 변 4개', '원 · 변 0개', '사각형 · 변 3개'], title: '집', exp: '집의 지붕 빈칸(?)은 곧은 선 3개로 둘러싸인 삼각형(변 3개)입니다.' },
          { fp: 'house_w', figure: 'house', blankPart: 'wall', ans: '사각형 · 변 4개', wrongs: ['삼각형 · 변 3개', '원 · 변 0개', '사각형 · 변 3개'], title: '집', exp: '집의 벽 빈칸(?)은 곧은 선 4개로 둘러싸인 사각형(변 4개)입니다.' },
          { fp: 'boat_h', figure: 'boat', blankPart: 'hull', ans: '사각형 · 변 4개', wrongs: ['삼각형 · 변 3개', '원 · 변 0개', '삼각형 · 변 4개'], title: '배', exp: '배의 아래쪽 빈칸(?)은 곧은 선 4개로 둘러싸인 사각형(변 4개)입니다.' }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_2_tgsil_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l4',
          sourceTag: '★심화 · 교과서 실루엣 추론',
          prompt: '여러 도형 조각으로 <b>' + sc.title + '</b> 모양을 만들고 있습니다. 빈칸 <b>?</b>에 들어가야 할 조각의 이름과 변의 수는?',
          visual: { type: 'tangram-combo', mode: 'silhouette', figure: sc.figure, blankPart: sc.blankPart, caption: '빈칸 ?의 테두리 선을 세어 보세요.' },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['빨간 점선으로 표시된 빈칸 ?의 곧은 선이 몇 개인지 세어 보세요.', '정답은 ‘' + sc.ans + '’예요.'],
          explanation: sc.exp,
          parentTip: '교과서 57쪽 4번(왕관 완성하기)을 실루엣 빈 조각 추론으로 확장한 심화 문제입니다.'
        };
      }
    },
    {
      id: 'u21_2_lv4_cube_cmd_chain',
      lessonIds: ['2-1-u2-l5', '2-1-u2-l7'],
      level: 4,
      family: 'f_cube_chain',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'ch1',
            clues: [
              '① 빨간 쌓기나무 1개를 놓습니다.',
              '② 빨간 나무의 <b>오른쪽</b>에 1개, <b>앞</b>에 1개를 놓습니다.',
              '③ ②에서 놓은 <b>오른쪽 나무 위</b>에 2개를 차례로 더 쌓습니다.',
              '④ 빨간 나무의 <b>위</b>에 1개를 쌓습니다.'
            ],
            ask: '모두 쌓았을 때 쌓기나무는 <b>모두 몇 개</b>인가요?',
            ans: 6,
            exp: '빨강 자리 2개(1+1) + 오른쪽 자리 3개(1+2) + 앞 자리 1개 = 모두 6개입니다.'
          },
          {
            fp: 'ch2',
            clues: [
              '① 바닥에 쌓기나무 <b>3개</b>를 옆으로 나란히 놓습니다.',
              '② <b>맨 왼쪽</b> 나무 위에 2개를 더 쌓습니다.',
              '③ <b>맨 오른쪽</b> 나무 앞에 1개, 그 <b>위</b>에 1개를 쌓습니다.'
            ],
            ask: '모두 쌓았을 때 쌓기나무는 <b>모두 몇 개</b>인가요?',
            ans: 7,
            exp: '1층 3개 + 맨 왼쪽 위 2개 + 맨 오른쪽 앞 1개 + 그 위 1개 = 모두 7개입니다.'
          },
          {
            fp: 'ch3',
            clues: [
              '① 바닥에 쌓기나무 4개를 2줄(앞줄 2개, 뒷줄 2개)로 놓습니다.',
              '② 뒷줄 2개 위에 각각 1개씩 쌓습니다.',
              '③ 뒷줄 왼쪽 나무 위에 1개를 더 쌓아 3층을 만듭니다.'
            ],
            ask: '모두 쌓았을 때 <b>2층 이상(2층+3층)</b>에 놓인 쌓기나무는 몇 개인가요?',
            ans: 3,
            exp: '2층에 2개, 3층에 1개가 올라갔으므로 2층 이상 나무는 모두 2 + 1 = 3개입니다.'
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_2_ccc_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l5',
          sourceTag: '★심화 · 연속 명령어 추론',
          prompt: '다음 순서대로 쌓기나무를 쌓았습니다. ' + sc.ask,
          visual: { type: 'clue-box', title: '연속 쌓기 명령어', clues: sc.clues },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(sc.ans),
          answerDisplay: sc.ans + '개',
          hints: ['자리별로 쌓인 층수를 숫자로 적어 가며 따라가 보세요.', '정답은 ' + sc.ans + '개예요.'],
          explanation: sc.exp,
          parentTip: '연습장에 바닥 칸을 그린 뒤 각 칸에 층수(1, 2, 3)를 적으며 풀면 3단계 명령어도 정확히 해결됩니다.'
        };
      }
    },
    {
      id: 'u21_2_lv4_cube_build_box',
      lessonIds: ['2-1-u2-l6', '2-1-u2-l7'],
      level: 4,
      family: 'f_cube_box',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { fp: 'b5', grid: [[2, 1], [1, 1]], cur: 5, need: 3 },
          { fp: 'b6', grid: [[2, 2], [1, 1]], cur: 6, need: 2 },
          { fp: 'b4', grid: [[2, 1], [1, 0]], cur: 4, need: 4 },
          { fp: 'b7', grid: [[2, 2], [2, 1]], cur: 7, need: 1 }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_2_cbb_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l6',
          sourceTag: '★심화 · 빈틈없이 상자 채우기',
          prompt: '그림의 모양에 쌓기나무를 더 쌓아 <b>바닥 4칸이 모두 2층</b>인 반듯한 상자 모양을 만들려고 합니다. 쌓기나무가 몇 개 더 필요할까요?',
          visual: { type: 'cube-stack-pos', grid: sc.grid, showDir: true },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(sc.need),
          answerDisplay: sc.need + '개',
          hints: [
            '바닥 4칸이 모두 2층이면 완성된 상자에는 4 + 4 = 8개가 필요해요.',
            '지금 그림에는 ' + sc.cur + '개가 있으므로 8 − ' + sc.cur + ' = ' + sc.need + '개가 더 필요해요.'
          ],
          explanation: '완성된 상자는 8개이고 현재 ' + sc.cur + '개가 놓여 있으므로 8 − ' + sc.cur + ' = ' + sc.need + '개가 더 필요합니다.',
          parentTip: '전체 목표 개수(8개)에서 현재 놓인 개수(숨은 1층 포함)를 빼는 공간 추론 심화 문항입니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-1-u2', templates);
})(window);
