/* =========================================================
   js/bank-1-2-u3.js · 1학년 2학기 3단원 [모양과 시각] 문제은행
   - 2022 개정 1학년 2학기 교육과정 준수
   - 6개 전 차시 × 4단계(개념·유형·응용·심화) · 36종 파라미터 템플릿
   - 선행 금지: 변·꼭짓점·삼각형·사각형·원 용어 금지, 30분 외 몇 시 몇 분 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  MathBank.curriculum.registerUnit({
    id: '1-2-u3',
    semester: '1-2',
    semesterLabel: '1학년 2학기',
    num: 3,
    title: '모양과 시각',
    shortTitle: '3. 모양과 시각',
    emoji: '⏰',
    pages: '2학기 교과서 · 수학익힘 참고',
    theme: {
      main: '#F59E0B',
      dark: '#B45309',
      soft: '#FFFBEB',
      border: '#FCD34D',
      light: '#FEF3C7'
    },
    summary: '□, △, ○ 모양을 찾고 특징을 알아본 뒤, 시계를 보고 몇 시와 몇 시 30분을 읽어요.',
    forbidden: '몇 시 몇 분(30분 외) 금지, 변·꼭짓점 용어 금지(2학년 내용)',
    ready: true,
    phase: 1,
    unitConcept: {
      title: '모양과 시각 핵심 정리',
      points: [
        '<b>□ 모양</b>은 곧은 선 4개와 뾰족한 부분 4군데, <b>△ 모양</b>은 곧은 선 3개와 뾰족한 부분 3군데가 있어요. <b>○ 모양</b>은 둥근 모양으로 뾰족한 부분이 없어요.',
        '시계의 <b>긴바늘이 12</b>를 가리키고 <b>짧은바늘이 숫자</b>를 가리키면 <b>몇 시</b>예요.',
        '<b>긴바늘이 6</b>을 가리키고 <b>짧은바늘이 두 숫자 사이</b>에 있으면 앞의 숫자를 읽어 <b>몇 시 30분</b>이라고 읽어요.'
      ],
      example: {
        q: '짧은바늘이 4와 5 사이를 가리키고, 긴바늘이 6을 가리킬 때 몇 시 몇 분일까요?',
        step: '짧은바늘이 4를 지나 5로 가는 중이고, 긴바늘이 6에 있어요.',
        a: '4시 30분'
      }
    },
    lessons: [
      {
        id: '1-2-u3-l1',
        order: 1,
        title: '□, △, ○ 모양을 찾아볼까요',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '여러 가지 물건의 평평한 면을 본떠 □, △, ○ 모양을 찾고 같은 모양끼리 분류해요.',
        concept: {
          bullets: [
            '상자 모양을 대고 본뜨면 <b>□ 모양</b>이 나오고, 둥근기둥 모양의 동그란 면을 본뜨면 <b>○ 모양</b>이 나와요.',
            '모양이 기울어져 있거나 크기가 달라도 같은 모양끼리 모을 수 있어요.'
          ],
          exampleQ: '통조림 캔의 평평한 밑면을 도화지에 대고 본뜨면 어떤 모양이 나올까요?',
          exampleSteps: ['통조림 캔은 둥근기둥 모양이에요.', '위와 아래의 평평한 면은 둥근 ○ 모양이에요.'],
          exampleA: '○ 모양'
        }
      },
      {
        id: '1-2-u3-l2',
        order: 2,
        title: '□, △, ○ 모양의 특징을 알아볼까요',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '곧은 선, 뾰족한 부분, 둥근 모양으로 세 가지 모양의 특징을 비교해요.',
        concept: {
          bullets: [
            '<b>□ 모양</b>: 곧은 선이 4개, 뾰족한 부분이 4군데 있어요.',
            '<b>△ 모양</b>: 곧은 선이 3개, 뾰족한 부분이 3군데 있어요. <b>○ 모양</b>: 둥근 모양이고 뾰족한 부분이 없어요.'
          ],
          exampleQ: '곧은 선이 3개이고 뾰족한 부분이 3군데 있는 모양은 무엇일까요?',
          exampleSteps: ['곧은 선과 뾰족한 부분이 모두 3개인 모양을 떠올려요.'],
          exampleA: '△ 모양'
        }
      },
      {
        id: '1-2-u3-l3',
        order: 3,
        title: '□, △, ○ 모양으로 꾸며 볼까요',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '□, △, ○ 모양으로 만든 그림을 보고 각 모양이 몇 개씩 쓰였는지 세어 보아요.',
        concept: {
          bullets: [
            '집, 로봇, 기차 같은 그림을 보고 <b>□, △, ○ 모양</b>을 하나씩 빠짐없이 세어요.',
            '길쭉한 네모도 모두 <b>□ 모양</b>에 포함해 함께 세어요.'
          ],
          exampleQ: '□ 모양 4개, △ 모양 2개, ○ 모양 3개로 만든 그림에서 □ 모양과 △ 모양은 모두 몇 개일까요?',
          exampleSteps: ['4 + 2 = 6개예요.'],
          exampleA: '6개'
        }
      },
      {
        id: '1-2-u3-l4',
        order: 4,
        title: '몇 시를 알아볼까요',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '짧은바늘과 긴바늘을 구별하고 긴바늘이 12를 가리킬 때 몇 시인지 읽어요.',
        concept: {
          bullets: [
            '<b>짧은바늘</b>은 시를 나타내고, <b>긴바늘</b>은 분을 나타내요.',
            '긴바늘이 <b>12</b>를 가리킬 때 짧은바늘이 3을 가리키면 <b>3시</b>예요.'
          ],
          exampleQ: '짧은바늘이 8, 긴바늘이 12를 가리킬 때 몇 시일까요?',
          exampleSteps: ['긴바늘이 12에 있으므로 정각이에요.', '짧은바늘이 8을 가리키므로 8시예요.'],
          exampleA: '8시'
        }
      },
      {
        id: '1-2-u3-l5',
        order: 5,
        title: '몇 시 30분을 알아볼까요',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '긴바늘이 6을 가리킬 때 몇 시 30분으로 읽고 디지털 시계와 연결해요.',
        concept: {
          bullets: [
            '긴바늘이 <b>6</b>을 가리킬 때는 <b>30분</b>이에요.',
            '짧은바늘이 2와 3 사이에 있고 긴바늘이 6에 있으면 앞의 숫자를 읽어 <b>2시 30분</b>이에요.'
          ],
          exampleQ: '짧은바늘이 9와 10 사이에 있고 긴바늘이 6을 가리키면 몇 시 몇 분일까요?',
          exampleSteps: ['짧은바늘이 9를 막 지났어요.', '긴바늘이 6을 가리키므로 9시 30분이에요.'],
          exampleA: '9시 30분'
        }
      },
      {
        id: '1-2-u3-l6',
        order: 6,
        title: '모양과 시각 문제를 해결해 볼까요',
        pages: '2학기 교과서 · 수학익힘 참고',
        summary: '1시간 전과 1시간 후의 시각을 구하고 모양과 시각 관련 문장제를 해결해요.',
        concept: {
          bullets: [
            '<b>1시간 후</b>는 시가 1 커지고(12시의 1시간 후는 1시), <b>1시간 전</b>은 시가 1 작아져요(1시의 1시간 전은 12시).',
            '조건에 맞게 모양의 수나 시각의 변화를 차례로 따져 보아요.'
          ],
          exampleQ: '지금이 5시 30분일 때 1시간 후는 몇 시 몇 분일까요?',
          exampleSteps: ['5에서 1시간 뒤는 6이에요. 30분은 그대로예요.'],
          exampleA: '6시 30분'
        }
      }
    ]
  });

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린', '시율'];
  const COLORS = ['#F97316', '#3B82F6', '#10B981', '#EC4899', '#8B5CF6', '#EAB308'];
  const LABELS = ['㉠', '㉡', '㉢', '㉣'];

  const SHAPE_META = {
    square: { ko: '□ 모양', lines: 4, points: 4 },
    rect: { ko: '□ 모양', lines: 4, points: 4 },
    triangle: { ko: '△ 모양', lines: 3, points: 3 },
    circle: { ko: '○ 모양', lines: 0, points: 0 }
  };

  function uniqueChoices(rng, correct, candidates) {
    const set = [correct];
    candidates.forEach(function (c) {
      if (c && set.indexOf(c) === -1 && set.length < 4) set.push(c);
    });
    return rng.shuffle(set);
  }

  function nextHour(h, delta) {
    return ((h - 1 + delta + 24) % 12) + 1;
  }

  function fmtTime(h, m) {
    return m === 30 ? (h + '시 30분') : (h + '시');
  }

  function getScenes() {
    return (MathBank.g1 && MathBank.g1.SCENES) || {};
  }

  const SCENE_NAMES = {
    house: '집',
    robot: '로봇',
    rocket: '로켓',
    train: '기차',
    tree: '나무',
    snowman: '눈사람',
    ship: '배',
    fish: '물고기'
  };

  const templates = [
    /* ======================== L1: □, △, ○ 모양 찾기 ======================== */
    {
      id: 'u12_3_lv1_find_flat_shape',
      lessonIds: ['1-2-u3-l1'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const targets = [
          { key: 'square', ko: '□ 모양', hint1: '곧은 선 4개로 이루어진 네모난 모양을 찾아요.' },
          { key: 'rect', ko: '□ 모양', hint1: '곧은 선 4개로 이루어진 길쭉한 네모도 □ 모양이에요.' },
          { key: 'triangle', ko: '△ 모양', hint1: '곧은 선 3개로 이루어지고 뾰족한 부분이 3군데인 모양을 찾아요.' },
          { key: 'circle', ko: '○ 모양', hint1: '뾰족한 부분 없이 둥근 모양을 찾아요.' }
        ];
        const target = rng.pick(targets);
        const others = target.key === 'square' || target.key === 'rect'
          ? ['triangle', 'circle']
          : (target.key === 'triangle' ? ['square', 'rect', 'circle'] : ['square', 'rect', 'triangle']);
        const pool = [target.key];
        while (pool.length < 4) {
          const cand = rng.pick(others);
          if (pool.indexOf(cand) === -1 || pool.length >= others.length + 1) pool.push(cand);
        }
        const shapes = rng.shuffle(pool);
        const cols = rng.shuffle(COLORS);
        const rots = [0, 15, 30, 45];
        const items = shapes.map(function (s, i) {
          return {
            shape: s,
            color: cols[i],
            label: LABELS[i],
            rot: s === 'circle' ? 0 : rng.pick(rots)
          };
        });
        const ans = LABELS[shapes.indexOf(target.key)];
        return {
          fp: 'u12_3_ffs_' + target.key + '_' + shapes.join('-'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l1',
          sourceTag: '교과서 개념',
          prompt: '다음 도형 중에서 <b>' + target.ko + '</b>을 찾아 기호를 고르세요.',
          speechText: '네 개의 모양 중에서 ' + target.ko + '을 찾아 기호를 골라 보세요.',
          visual: { type: 'flat-shapes', items: items },
          inputType: 'choice',
          choices: LABELS.slice(),
          answer: ans,
          answerDisplay: ans,
          hints: [target.hint1, '기울어져 있어도 모양은 바뀌지 않아요.', '정답은 ' + ans + '이에요!'],
          explanation: target.ko + '은 ' + ans + '입니다.',
          parentTip: '모양이 비스듬하게 놓여 있어도 같은 모양임을 눈으로 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_3_lv1_solid_to_flat',
      lessonIds: ['1-2-u3-l1'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const objs = [
          { obj: 'dice', name: '주사위', flat: '□ 모양', why: '상자 모양의 평평한 면을 본뜨면 □ 모양이 나와요.' },
          { obj: 'giftbox', name: '선물 상자', flat: '□ 모양', why: '상자 모양의 평평한 면을 본뜨면 □ 모양이 나와요.' },
          { obj: 'book', name: '책', flat: '□ 모양', why: '상자 모양인 책의 면을 본뜨면 □ 모양이 나와요.' },
          { obj: 'tissuebox', name: '휴지 상자', flat: '□ 모양', why: '상자 모양의 평평한 면을 본뜨면 □ 모양이 나와요.' },
          { obj: 'milkcarton', name: '우유갑', flat: '□ 모양', why: '우유갑의 옆면이나 밑면을 본뜨면 □ 모양이 나와요.' },
          { obj: 'can', name: '통조림 캔', flat: '○ 모양', why: '둥근기둥 모양의 위나 아래 면을 본뜨면 ○ 모양이 나와요.' },
          { obj: 'drum', name: '북', flat: '○ 모양', why: '북의 둥근 면을 본뜨면 ○ 모양이 나와요.' },
          { obj: 'roll', name: '휴지심', flat: '○ 모양', why: '휴지심의 뚫린 쪽을 본뜨면 ○ 모양이 나와요.' },
          { obj: 'battery', name: '건전지', flat: '○ 모양', why: '건전지의 평평한 동그란 면을 본뜨면 ○ 모양이 나와요.' }
        ];
        const picked = rng.pick(objs);
        return {
          fp: 'u12_3_stf_' + picked.obj,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l1',
          sourceTag: '교과서 개념',
          prompt: '다음 <b>' + picked.name + '</b>의 평평한 밑면을 도화지에 대고 본뜨면 어떤 모양이 나올까요?',
          speechText: picked.name + '의 평평한 밑면을 도화지에 대고 본뜨면 어떤 모양이 나올까요?',
          visual: { type: 'solid-shapes', items: [{ obj: picked.obj }] },
          inputType: 'choice',
          choices: ['□ 모양', '△ 모양', '○ 모양'],
          answer: picked.flat,
          answerDisplay: picked.flat,
          hints: [picked.name + '의 평평한 바닥 면이 어떻게 생겼는지 떠올려 보세요.', picked.why, '정답은 ' + picked.flat + '이에요!'],
          explanation: picked.why,
          parentTip: '집에 있는 상자나 캔을 실제로 종이에 대고 연필로 따라 그려 보게 하면 이해가 빨라요.'
        };
      }
    },
    {
      id: 'u12_3_lv2_classify_count',
      lessonIds: ['1-2-u3-l1'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const cSq = rng.int(2, 5);
        const cTr = rng.int(2, 5);
        const cCi = rng.int(2, 5);
        const items = [];
        for (let i = 0; i < cSq; i++) items.push({ shape: 'square', color: rng.pick(COLORS) });
        for (let i = 0; i < cTr; i++) items.push({ shape: 'triangle', color: rng.pick(COLORS) });
        for (let i = 0; i < cCi; i++) items.push({ shape: 'circle', color: rng.pick(COLORS) });
        const shuffled = rng.shuffle(items);
        const target = rng.pick([
          { shape: 'square', ko: '□ 모양', ans: cSq },
          { shape: 'triangle', ko: '△ 모양', ans: cTr },
          { shape: 'circle', ko: '○ 모양', ans: cCi }
        ]);
        return {
          fp: 'u12_3_clc_' + target.shape + '_' + cSq + '_' + cTr + '_' + cCi,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l1',
          sourceTag: '수학익힘 유형',
          prompt: '다음 모양판에서 <b>' + target.ko + '</b>은 모두 몇 개인가요?',
          speechText: '모양판에서 ' + target.ko + '은 모두 몇 개인지 세어 보세요.',
          visual: { type: 'classify-board', title: '여러 가지 모양', items: shuffled },
          inputType: 'keypad',
          answer: String(target.ans),
          answerDisplay: target.ans + '개',
          answerUnit: '개',
          hints: ['색깔이 달라도 ' + target.ko + '만 골라서 세어 보아요.', '위에서부터 한 줄씩 차례대로 세면 빠뜨리지 않아요.', target.ko + '은 모두 ' + target.ans + '개예요!'],
          explanation: '색깔에 관계없이 ' + target.ko + '을 모두 세어 보면 ' + target.ans + '개입니다.',
          parentTip: '손가락으로 하나씩 짚으며 세어 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_3_lv2_same_shape_group',
      lessonIds: ['1-2-u3-l1'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const groups = [
          { same: ['square', 'rect', 'square'], diff: 'triangle', sameKo: '□ 모양', diffKo: '△ 모양' },
          { same: ['square', 'rect', 'square'], diff: 'circle', sameKo: '□ 모양', diffKo: '○ 모양' },
          { same: ['triangle', 'triangle', 'triangle'], diff: 'square', sameKo: '△ 모양', diffKo: '□ 모양' },
          { same: ['triangle', 'triangle', 'triangle'], diff: 'circle', sameKo: '△ 모양', diffKo: '○ 모양' },
          { same: ['circle', 'circle', 'circle'], diff: 'triangle', sameKo: '○ 모양', diffKo: '△ 모양' },
          { same: ['circle', 'circle', 'circle'], diff: 'rect', sameKo: '○ 모양', diffKo: '□ 모양' }
        ];
        const g = rng.pick(groups);
        const arr = g.same.concat([g.diff]);
        const idxOrder = rng.shuffle([0, 1, 2, 3]);
        const cols = rng.shuffle(COLORS);
        const rots = [0, 20, 45, 70];
        const items = idxOrder.map(function (origIdx, i) {
          const s = arr[origIdx];
          return {
            shape: s,
            color: cols[i],
            label: LABELS[i],
            rot: s === 'circle' ? 0 : rots[(i + origIdx) % rots.length]
          };
        });
        const diffPos = idxOrder.indexOf(3);
        const ans = LABELS[diffPos];
        return {
          fp: 'u12_3_ssg_' + g.sameKo + '_' + g.diffKo + '_' + diffPos,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l1',
          sourceTag: '수학익힘 유형',
          prompt: '다음 중 나머지 셋과 <b>모양이 다른 하나</b>를 찾아 기호를 고르세요.',
          speechText: '네 개의 도형 중에서 나머지 셋과 모양이 다른 하나를 찾아보세요.',
          visual: { type: 'flat-shapes', items: items },
          inputType: 'choice',
          choices: LABELS.slice(),
          answer: ans,
          answerDisplay: ans,
          hints: ['색깔이나 크기, 기울어진 방향이 아니라 모양을 살펴보세요.', '세 개는 모두 ' + g.sameKo + '이에요.', '다른 하나는 ' + g.diffKo + '인 ' + ans + '이에요!'],
          explanation: '나머지 셋은 모두 ' + g.sameKo + '이고, ' + ans + '만 ' + g.diffKo + '입니다.',
          parentTip: '길쭉한 네모도 네모난 □ 모양이라는 것을 함께 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_3_lv3_classify_compare',
      lessonIds: ['1-2-u3-l1'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const pairs = [
          { a: 'square', aKo: '□ 모양', b: 'triangle', bKo: '△ 모양' },
          { a: 'triangle', aKo: '△ 모양', b: 'circle', bKo: '○ 모양' },
          { a: 'square', aKo: '□ 모양', b: 'circle', bKo: '○ 모양' }
        ];
        const p = rng.pick(pairs);
        const cA = rng.int(2, 6);
        let cB = rng.int(2, 6);
        while (cB === cA) cB = rng.int(2, 6);
        const cOther = rng.int(1, 3);
        const otherShape = ['square', 'triangle', 'circle'].filter(function (s) { return s !== p.a && s !== p.b; })[0];
        const items = [];
        for (let i = 0; i < cA; i++) items.push({ shape: p.a, color: rng.pick(COLORS) });
        for (let i = 0; i < cB; i++) items.push({ shape: p.b, color: rng.pick(COLORS) });
        for (let i = 0; i < cOther; i++) items.push({ shape: otherShape, color: rng.pick(COLORS) });
        const ans = cA > cB ? '>' : '<';
        return {
          fp: 'u12_3_clc_cmp_' + p.a + '_' + p.b + '_' + cA + '_' + cB,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l1',
          sourceTag: '응용',
          prompt: '모양판에서 <b>' + p.aKo + '의 수</b>와 <b>' + p.bKo + '의 수</b>를 세어 크기를 비교하세요. (왼쪽: ' + p.aKo + ', 오른쪽: ' + p.bKo + ')',
          speechText: p.aKo + '의 수와 ' + p.bKo + '의 수를 세어 어느 쪽이 더 많은지 비교해 보세요.',
          visual: { type: 'classify-board', title: '모양 수 비교하기', items: rng.shuffle(items) },
          inputType: 'compare',
          choices: ['>', '<'],
          answer: ans,
          answerDisplay: cA + ' ' + ans + ' ' + cB,
          hints: [p.aKo + '과 ' + p.bKo + '을 각각 몇 개인지 세어 보세요.', p.aKo + '은 ' + cA + '개, ' + p.bKo + '은 ' + cB + '개예요.', cA + '와 ' + cB + '를 비교하면 ' + cA + ' ' + ans + ' ' + cB + '이에요!'],
          explanation: p.aKo + '은 ' + cA + '개, ' + p.bKo + '은 ' + cB + '개이므로 ' + cA + ' ' + ans + ' ' + cB + '입니다.',
          parentTip: '부등호의 벌어진 쪽이 더 큰 수를 향한다는 것을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u12_3_lv4_solid_trace_count',
      lessonIds: ['1-2-u3-l1'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const boxes = ['dice', 'giftbox', 'book', 'tissuebox', 'milkcarton', 'cube'];
        const cyls = ['can', 'drum', 'pipe', 'battery', 'roll'];
        const spheres = ['ball', 'orange', 'marble', 'basketball'];
        const askCircle = rng.bool();
        const boxCnt = rng.int(1, 3);
        const cylCnt = rng.int(1, 3);
        const sphCnt = rng.int(0, 1);
        const picked = [];
        rng.sample(boxes, boxCnt).forEach(function (o) { picked.push({ obj: o, flat: 'square' }); });
        rng.sample(cyls, cylCnt).forEach(function (o) { picked.push({ obj: o, flat: 'circle' }); });
        if (sphCnt) picked.push({ obj: rng.pick(spheres), flat: 'none' });
        const list = rng.shuffle(picked).slice(0, 4);
        const ans = list.filter(function (it) { return it.flat === (askCircle ? 'circle' : 'square'); }).length;
        const targetKo = askCircle ? '○ 모양' : '□ 모양';
        const items = list.map(function (it, i) { return { obj: it.obj, label: LABELS[i] }; });
        return {
          fp: 'u12_3_stc_' + (askCircle ? 'c' : 's') + '_' + list.map(function (x) { return x.obj; }).join('-'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l1',
          sourceTag: '★심화',
          prompt: '다음 물건들의 평평한 밑면을 도화지에 대고 본떴을 때, <b>' + targetKo + '</b>이 나오는 물건은 모두 몇 개인가요?',
          speechText: '물건의 평평한 밑면을 본떴을 때 ' + targetKo + '이 나오는 물건은 모두 몇 개일까요?',
          visual: { type: 'solid-shapes', items: items },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: ['상자 모양은 □ 모양, 둥근기둥 모양의 밑면은 ○ 모양이 나와요.', '공 모양은 평평한 면이 없어서 본뜰 수 없어요.', targetKo + '이 나오는 물건은 모두 ' + ans + '개예요!'],
          explanation: (askCircle ? '둥근기둥 모양의 밑면을 본뜨면 ○ 모양' : '상자 모양의 평평한 면을 본뜨면 □ 모양') + '이 나오므로 ' + ans + '개입니다.',
          parentTip: '공 모양은 평평한 부분이 없어 도화지에 대고 본뜨기 어렵다는 점도 함께 이야기해 주세요.'
        };
      }
    },

    /* ======================== L2: □, △, ○ 모양의 특징 ======================== */
    {
      id: 'u12_3_lv1_count_straight_lines',
      lessonIds: ['1-2-u3-l2'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const shape = rng.pick(['square', 'rect', 'triangle', 'circle']);
        const rot = shape === 'circle' ? rng.pick([0, 1, 2, 3]) : rng.pick([0, 15, 35, 50]);
        const col = rng.pick(COLORS);
        const meta = SHAPE_META[shape];
        return {
          fp: 'u12_3_csl_' + shape + '_' + rot + '_' + col,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l2',
          sourceTag: '교과서 개념',
          prompt: '다음 도형을 이루고 있는 <b>곧은 선</b>은 모두 몇 개인가요?',
          speechText: '그림의 도형을 이루고 있는 곧은 선은 모두 몇 개인가요?',
          visual: { type: 'flat-shapes', items: [{ shape: shape, color: col, rot: shape === 'circle' ? 0 : rot }] },
          inputType: 'keypad',
          answer: String(meta.lines),
          answerDisplay: meta.lines + '개',
          answerUnit: '개',
          hints: ['도형의 테두리를 따라 손가락으로 그어 보세요.', meta.ko + '은 곧은 선으로 이루어졌는지, 둥근 선인지 살펴보세요.', '곧은 선은 ' + meta.lines + '개예요!'],
          explanation: meta.ko + '은 곧은 선이 ' + meta.lines + '개입니다.',
          parentTip: '1학년에서는 변 대신 ‘곧은 선’이라는 표현을 사용해요.'
        };
      }
    },
    {
      id: 'u12_3_lv1_shape_feature_choice',
      lessonIds: ['1-2-u3-l2'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const cases = [
          { desc: '<b>곧은 선이 4개</b>이고 <b>뾰족한 부분이 4군데</b> 있는 모양', ans: '□ 모양', h: '선과 뾰족한 부분이 모두 4개인 모양이에요.' },
          { desc: '<b>곧은 선이 3개</b>이고 <b>뾰족한 부분이 3군데</b> 있는 모양', ans: '△ 모양', h: '선과 뾰족한 부분이 모두 3개인 모양이에요.' },
          { desc: '<b>둥근 모양</b>이고 <b>뾰족한 부분이 없는</b> 모양', ans: '○ 모양', h: '구부러진 둥근 선으로 되어 있어요.' },
          { desc: '<b>곧은 선이 없고</b> 어느 쪽에서 보아도 <b>둥근 모양</b>', ans: '○ 모양', h: '뾰족한 곳도 곧은 선도 없어요.' },
          { desc: '<b>뾰족한 부분이 4군데</b> 있는 모양', ans: '□ 모양', h: '네 군데가 뾰족해요.' },
          { desc: '<b>뾰족한 부분이 3군데</b> 있는 모양', ans: '△ 모양', h: '세 군데가 뾰족해요.' },
          { desc: '<b>곧은 선이 4개</b> 있는 모양', ans: '□ 모양', h: '곧은 선을 네 번 그어 만들 수 있어요.' },
          { desc: '<b>곧은 선이 3개</b> 있는 모양', ans: '△ 모양', h: '곧은 선을 세 번 그어 만들 수 있어요.' }
        ];
        const c = rng.pick(cases);
        return {
          fp: 'u12_3_sfc_' + c.ans + '_' + cases.indexOf(c),
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l2',
          sourceTag: '교과서 개념',
          prompt: '설명이 나타내는 모양은 무엇일까요?<br>' + c.desc,
          speechText: c.desc.replace(/<[^>]+>/g, '') + '은 무엇일까요?',
          visual: { type: 'flat-shapes', items: [{ shape: 'square', color: COLORS[0] }, { shape: 'triangle', color: COLORS[1] }, { shape: 'circle', color: COLORS[2] }] },
          inputType: 'choice',
          choices: ['□ 모양', '△ 모양', '○ 모양'],
          answer: c.ans,
          answerDisplay: c.ans,
          hints: ['그림의 세 가지 모양을 하나씩 살펴보세요.', c.h, '정답은 ' + c.ans + '이에요!'],
          explanation: c.desc.replace(/<[^>]+>/g, '') + '은 ' + c.ans + '입니다.',
          parentTip: '‘뾰족한 부분’과 ‘곧은 선’의 개수를 세 가지 모양에서 직접 짚어 보게 하세요.'
        };
      }
    },
    {
      id: 'u12_3_lv2_count_pointy_two',
      lessonIds: ['1-2-u3-l2'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const pool = ['square', 'rect', 'triangle', 'circle'];
        const s1 = rng.pick(pool);
        const s2 = rng.pick(pool);
        const c1 = rng.pick(COLORS);
        let c2 = rng.pick(COLORS);
        if (c2 === c1) c2 = COLORS[(COLORS.indexOf(c1) + 1) % COLORS.length];
        const p1 = SHAPE_META[s1].points;
        const p2 = SHAPE_META[s2].points;
        const ans = p1 + p2;
        return {
          fp: 'u12_3_cpt_' + s1 + '_' + s2 + '_' + c1,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l2',
          sourceTag: '수학익힘 유형',
          prompt: '다음 두 도형에 있는 <b>뾰족한 부분</b>은 모두 몇 군데인가요?',
          speechText: '두 도형에 있는 뾰족한 부분은 모두 몇 군데인가요?',
          visual: { type: 'flat-shapes', items: [{ shape: s1, color: c1 }, { shape: s2, color: c2 }] },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '군데',
          answerUnit: '군데',
          hints: ['왼쪽 도형과 오른쪽 도형의 뾰족한 부분을 각각 세어 보세요.', '왼쪽은 ' + p1 + '군데, 오른쪽은 ' + p2 + '군데예요.', p1 + ' + ' + p2 + ' = ' + ans + '군데예요!'],
          explanation: SHAPE_META[s1].ko + '은 ' + p1 + '군데, ' + SHAPE_META[s2].ko + '은 ' + p2 + '군데이므로 모두 ' + ans + '군데입니다.',
          parentTip: '○ 모양에는 뾰족한 부분이 0군데임을 꼭 짚어 주세요.'
        };
      }
    },
    {
      id: 'u12_3_lv2_wrong_statement',
      lessonIds: ['1-2-u3-l2'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const names = rng.sample(NAMES, 3);
        const truePool = [
          '□ 모양은 곧은 선이 4개예요.',
          '△ 모양은 뾰족한 부분이 3군데예요.',
          '○ 모양은 뾰족한 부분이 없어요.',
          '□ 모양은 뾰족한 부분이 4군데예요.',
          '△ 모양은 곧은 선이 3개예요.',
          '○ 모양은 둥근 모양이에요.'
        ];
        const falsePool = [
          '○ 모양은 곧은 선이 1개 있어요.',
          '△ 모양은 뾰족한 부분이 4군데예요.',
          '□ 모양은 둥근 부분으로만 되어 있어요.',
          '○ 모양은 뾰족한 부분이 2군데 있어요.',
          '□ 모양은 곧은 선이 3개예요.',
          '△ 모양은 둥근 모양이라서 잘 굴러가요.'
        ];
        const trues = rng.sample(truePool, 2);
        const wrong = rng.pick(falsePool);
        const order = rng.shuffle([
          { name: names[0], text: trues[0], isWrong: false },
          { name: names[1], text: trues[1], isWrong: false },
          { name: names[2], text: wrong, isWrong: true }
        ]);
        const ans = order.find(function (o) { return o.isWrong; }).name;
        const html = order.map(function (o) {
          return '<div style="margin:4px 0;"><b>' + o.name + '</b>: “' + o.text + '”</div>';
        }).join('');
        return {
          fp: 'u12_3_wst_' + ans + '_' + falsePool.indexOf(wrong) + '_' + truePool.indexOf(trues[0]),
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l2',
          sourceTag: '수학익힘 유형',
          prompt: '모양의 특징에 대해 <b>잘못 말한 친구</b>는 누구인가요?',
          speechText: '모양의 특징에 대해 잘못 말한 친구를 찾아보세요.',
          visual: { type: 'formula-card', html: html },
          inputType: 'choice',
          choices: order.map(function (o) { return o.name; }),
          answer: ans,
          answerDisplay: ans,
          hints: ['세 친구가 말한 내용을 하나씩 확인해 보세요.', '□ 모양은 곧은 선 4개·뾰족 4군데, △ 모양은 곧은 선 3개·뾰족 3군데, ○ 모양은 둥근 모양이에요.', '잘못 말한 친구는 ' + ans + '이에요!'],
          explanation: ans + '의 말 “' + wrong + '”이 틀렸습니다.',
          parentTip: '틀린 문장을 어떻게 고치면 바른 말이 될지 아이와 함께 고쳐 말해 보세요.'
        };
      }
    },
    {
      id: 'u12_3_lv3_feature_riddle',
      lessonIds: ['1-2-u3-l2'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const riddles = [
          { clues: ['곧은 선으로 이루어져 있습니다.', '뾰족한 부분이 4군데보다 적습니다.'], ans: '△ 모양', why: '곧은 선이 있고 뾰족한 부분이 4군데보다 적은(3군데) 모양은 △ 모양이에요.' },
          { clues: ['곧은 선으로 이루어져 있습니다.', '뾰족한 부분이 3군데보다 많습니다.'], ans: '□ 모양', why: '곧은 선이 있고 뾰족한 부분이 3군데보다 많은(4군데) 모양은 □ 모양이에요.' },
          { clues: ['뾰족한 부분이 없습니다.', '어느 쪽으로 굴려도 잘 굴러가는 모양과 닮았습니다.'], ans: '○ 모양', why: '뾰족한 부분이 없고 둥근 모양은 ○ 모양이에요.' },
          { clues: ['뾰족한 부분이 있습니다.', '곧은 선이 3개보다 많습니다.'], ans: '□ 모양', why: '곧은 선이 4개인 모양은 □ 모양이에요.' },
          { clues: ['구부러진 선이 없습니다.', '곧은 선이 4개보다 적습니다.'], ans: '△ 모양', why: '곧은 선이 3개인 모양은 △ 모양이에요.' },
          { clues: ['상자 모양의 평평한 면에서 찾을 수 있습니다.', '곧은 선이 4개 있습니다.'], ans: '□ 모양', why: '상자 모양을 본뜨면 곧은 선 4개인 □ 모양이 나와요.' },
          { clues: ['둥근기둥 모양의 평평한 면에서 찾을 수 있습니다.', '곧은 선이 없습니다.'], ans: '○ 모양', why: '둥근기둥 모양의 밑면을 본뜨면 ○ 모양이 나와요.' },
          { clues: ['뾰족한 부분이 2군데보다 많고 4군데보다 적습니다.'], ans: '△ 모양', why: '2보다 크고 4보다 작은 수는 3이므로 △ 모양이에요.' }
        ];
        const r = rng.pick(riddles);
        return {
          fp: 'u12_3_frd_' + riddles.indexOf(r),
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l2',
          sourceTag: '응용',
          prompt: '다음 설명에 알맞은 모양은 무엇일까요?',
          speechText: r.clues.join(' ') + ' 알맞은 모양은 무엇일까요?',
          visual: { type: 'clue-box', title: '모양 맞히기', clues: r.clues },
          inputType: 'choice',
          choices: rng.shuffle(['□ 모양', '△ 모양', '○ 모양']),
          answer: r.ans,
          answerDisplay: r.ans,
          hints: ['첫 번째 조건을 만족하는 모양을 먼저 떠올려 보세요.', r.why, '정답은 ' + r.ans + '이에요!'],
          explanation: r.why,
          parentTip: '조건을 하나씩 읽으며 해당하지 않는 모양을 지워 나가는 연습을 해 보세요.'
        };
      }
    },
    {
      id: 'u12_3_lv4_total_points_board',
      lessonIds: ['1-2-u3-l2'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const cSq = rng.int(1, 3);
        const cTr = rng.int(1, 3);
        const cCi = rng.int(1, 3);
        const askLines = rng.bool();
        const items = [];
        for (let i = 0; i < cSq; i++) items.push({ shape: 'square', color: COLORS[0] });
        for (let i = 0; i < cTr; i++) items.push({ shape: 'triangle', color: COLORS[2] });
        for (let i = 0; i < cCi; i++) items.push({ shape: 'circle', color: COLORS[1] });
        const ans = cSq * 4 + cTr * 3;
        const word = askLines ? '곧은 선' : '뾰족한 부분';
        const unit = askLines ? '개' : '군데';
        return {
          fp: 'u12_3_tpb_' + (askLines ? 'l' : 'p') + '_' + cSq + '_' + cTr + '_' + cCi,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l2',
          sourceTag: '★심화',
          prompt: '다음 도형들에 있는 <b>' + word + '</b>은 모두 몇 ' + unit + '인가요?',
          speechText: '모양판의 모든 도형에 있는 ' + word + '은 모두 몇 ' + unit + '인가요?',
          visual: { type: 'classify-board', title: word + ' 모두 세기', items: rng.shuffle(items) },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + unit,
          answerUnit: unit,
          hints: ['□ 모양은 ' + cSq + '개, △ 모양은 ' + cTr + '개, ○ 모양은 ' + cCi + '개 있어요.', '□ 모양 1개는 4, △ 모양 1개는 3, ○ 모양은 0이에요.', '모두 더하면 ' + ans + unit + '예요!'],
          explanation: '□ 모양(' + cSq + '개)에서 ' + (cSq * 4) + ', △ 모양(' + cTr + '개)에서 ' + (cTr * 3) + ', ○ 모양은 0이므로 모두 ' + ans + unit + '입니다.',
          parentTip: '같은 모양끼리 묶어 4씩 또는 3씩 더해 보며 수 세기를 연습해요.'
        };
      }
    },

    /* ======================== L3: □, △, ○ 모양으로 꾸미기 ======================== */
    {
      id: 'u12_3_lv1_scene_count_one',
      lessonIds: ['1-2-u3-l3'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const SCENES = getScenes();
        const keys = Object.keys(SCENES);
        const key = rng.pick(keys);
        const sc = SCENES[key];
        const target = rng.pick([
          { k: 'square', ko: '□ 모양', cnt: sc.counts.square },
          { k: 'tri', ko: '△ 모양', cnt: sc.counts.tri },
          { k: 'circle', ko: '○ 모양', cnt: sc.counts.circle }
        ]);
        return {
          fp: 'u12_3_sco_' + key + '_' + target.k,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l3',
          sourceTag: '교과서 개념',
          prompt: '다음 <b>' + SCENE_NAMES[key] + '</b> 그림에서 <b>' + target.ko + '</b>은 모두 몇 개 쓰였나요?',
          speechText: SCENE_NAMES[key] + ' 그림에서 ' + target.ko + '은 모두 몇 개 쓰였나요?',
          visual: Object.assign({ type: 'shape-canvas' }, sc.canvas),
          inputType: 'keypad',
          answer: String(target.cnt),
          answerDisplay: target.cnt + '개',
          answerUnit: '개',
          hints: ['그림 속 작은 부분과 큰 부분을 모두 빠짐없이 살펴보세요.', target.k === 'square' ? '길쭉한 네모도 모두 □ 모양이에요.' : '크기나 색깔이 달라도 같은 모양을 모두 세어요.', target.ko + '은 모두 ' + target.cnt + '개예요!'],
          explanation: SCENE_NAMES[key] + ' 그림에 쓰인 ' + target.ko + '은 모두 ' + target.cnt + '개입니다.',
          parentTip: '바탕이 되는 큰 모양(집 벽, 로봇 몸통 등)을 빼먹지 않고 세었는지 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_3_lv1_scene_most_least',
      lessonIds: ['1-2-u3-l3'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const SCENES = getScenes();
        const askMost = rng.bool();
        const valid = Object.keys(SCENES).filter(function (k) {
          const c = SCENES[k].counts;
          const arr = [c.square, c.tri, c.circle];
          const targetVal = askMost ? Math.max.apply(null, arr) : Math.min.apply(null, arr);
          return arr.filter(function (x) { return x === targetVal; }).length === 1;
        });
        const key = rng.pick(valid);
        const sc = SCENES[key];
        const pairs = [
          { ko: '□ 모양', v: sc.counts.square },
          { ko: '△ 모양', v: sc.counts.tri },
          { ko: '○ 모양', v: sc.counts.circle }
        ];
        pairs.sort(function (a, b) { return askMost ? (b.v - a.v) : (a.v - b.v); });
        const ans = pairs[0].ko;
        return {
          fp: 'u12_3_sml_' + key + '_' + (askMost ? 'max' : 'min'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l3',
          sourceTag: '교과서 개념',
          prompt: '다음 <b>' + SCENE_NAMES[key] + '</b> 그림을 꾸밀 때 <b>' + (askMost ? '가장 많이' : '가장 적게') + '</b> 쓰인 모양은 무엇인가요?',
          speechText: SCENE_NAMES[key] + ' 그림에서 ' + (askMost ? '가장 많이' : '가장 적게') + ' 쓰인 모양은 무엇인가요?',
          visual: Object.assign({ type: 'shape-canvas' }, sc.canvas),
          inputType: 'choice',
          choices: ['□ 모양', '△ 모양', '○ 모양'],
          answer: ans,
          answerDisplay: ans,
          hints: ['□, △, ○ 모양이 각각 몇 개인지 세어 보세요.', '□ ' + sc.counts.square + '개, △ ' + sc.counts.tri + '개, ○ ' + sc.counts.circle + '개예요.', (askMost ? '가장 많은' : '가장 적은') + ' 모양은 ' + ans + '이에요!'],
          explanation: '□ 모양 ' + sc.counts.square + '개, △ 모양 ' + sc.counts.tri + '개, ○ 모양 ' + sc.counts.circle + '개이므로 ' + (askMost ? '가장 많이' : '가장 적게') + ' 쓰인 모양은 ' + ans + '입니다.',
          parentTip: '세 모양의 개수를 나란히 적어 두고 비교하면 실수를 줄일 수 있어요.'
        };
      }
    },
    {
      id: 'u12_3_lv2_scene_sum_two',
      lessonIds: ['1-2-u3-l3'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const SCENES = getScenes();
        const key = rng.pick(Object.keys(SCENES));
        const sc = SCENES[key];
        const combos = [
          { aKo: '□ 모양', bKo: '△ 모양', a: sc.counts.square, b: sc.counts.tri, tag: 'st' },
          { aKo: '△ 모양', bKo: '○ 모양', a: sc.counts.tri, b: sc.counts.circle, tag: 'tc' },
          { aKo: '□ 모양', bKo: '○ 모양', a: sc.counts.square, b: sc.counts.circle, tag: 'sc' }
        ];
        const cb = rng.pick(combos);
        const ans = cb.a + cb.b;
        return {
          fp: 'u12_3_ss2_' + key + '_' + cb.tag,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l3',
          sourceTag: '수학익힘 유형',
          prompt: '다음 <b>' + SCENE_NAMES[key] + '</b> 그림에서 <b>' + cb.aKo + '</b>과 <b>' + cb.bKo + '</b>은 모두 합하여 몇 개 쓰였나요?',
          speechText: SCENE_NAMES[key] + ' 그림에서 ' + cb.aKo + '과 ' + cb.bKo + '을 합하면 모두 몇 개일까요?',
          visual: Object.assign({ type: 'shape-canvas' }, sc.canvas),
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [cb.aKo + '과 ' + cb.bKo + '을 각각 세어 보세요.', cb.aKo + '은 ' + cb.a + '개, ' + cb.bKo + '은 ' + cb.b + '개예요.', cb.a + ' + ' + cb.b + ' = ' + ans + '개예요!'],
          explanation: cb.aKo + ' ' + cb.a + '개와 ' + cb.bKo + ' ' + cb.b + '개를 더하면 ' + ans + '개입니다.',
          parentTip: '그림에서 두 모양을 각각 세어 본 뒤 덧셈식으로 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_3_lv2_scene_diff_two',
      lessonIds: ['1-2-u3-l3'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const SCENES = getScenes();
        const validKeys = Object.keys(SCENES).filter(function (k) {
          const c = SCENES[k].counts;
          return !(c.square === c.tri && c.tri === c.circle);
        });
        const key = rng.pick(validKeys);
        const sc = SCENES[key];
        const combos = [
          { aKo: '□ 모양', bKo: '△ 모양', a: sc.counts.square, b: sc.counts.tri, tag: 'st' },
          { aKo: '△ 모양', bKo: '○ 모양', a: sc.counts.tri, b: sc.counts.circle, tag: 'tc' },
          { aKo: '□ 모양', bKo: '○ 모양', a: sc.counts.square, b: sc.counts.circle, tag: 'sc' }
        ].filter(function (c) { return c.a !== c.b; });
        const cb = rng.pick(combos);
        const big = cb.a > cb.b ? { ko: cb.aKo, v: cb.a } : { ko: cb.bKo, v: cb.b };
        const small = cb.a > cb.b ? { ko: cb.bKo, v: cb.b } : { ko: cb.aKo, v: cb.a };
        const ans = big.v - small.v;
        return {
          fp: 'u12_3_sd2_' + key + '_' + cb.tag,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l3',
          sourceTag: '수학익힘 유형',
          prompt: '다음 <b>' + SCENE_NAMES[key] + '</b> 그림에서 <b>' + big.ko + '</b>은 <b>' + small.ko + '</b>보다 몇 개 더 많나요?',
          speechText: SCENE_NAMES[key] + ' 그림에서 ' + big.ko + '은 ' + small.ko + '보다 몇 개 더 많나요?',
          visual: Object.assign({ type: 'shape-canvas' }, sc.canvas),
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [big.ko + '과 ' + small.ko + '의 개수를 각각 세어 보세요.', big.ko + '은 ' + big.v + '개, ' + small.ko + '은 ' + small.v + '개예요.', big.v + ' − ' + small.v + ' = ' + ans + '개예요!'],
          explanation: big.ko + ' ' + big.v + '개에서 ' + small.ko + ' ' + small.v + '개를 빼면 ' + ans + '개 더 많습니다.',
          parentTip: '‘몇 개 더 많은가’는 큰 수에서 작은 수를 빼서 구해요.'
        };
      }
    },
    {
      id: 'u12_3_lv3_scene_compare',
      lessonIds: ['1-2-u3-l3'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const SCENES = getScenes();
        const validKeys = Object.keys(SCENES).filter(function (k) {
          const c = SCENES[k].counts;
          return !(c.square === c.tri && c.tri === c.circle);
        });
        const key = rng.pick(validKeys);
        const sc = SCENES[key];
        const combos = [
          { aKo: '□ 모양', bKo: '△ 모양', a: sc.counts.square, b: sc.counts.tri, tag: 'st' },
          { aKo: '△ 모양', bKo: '○ 모양', a: sc.counts.tri, b: sc.counts.circle, tag: 'tc' },
          { aKo: '□ 모양', bKo: '○ 모양', a: sc.counts.square, b: sc.counts.circle, tag: 'sc' }
        ].filter(function (c) { return c.a !== c.b; });
        const cb = rng.pick(combos);
        const ans = cb.a > cb.b ? '>' : '<';
        return {
          fp: 'u12_3_scmp_' + key + '_' + cb.tag,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l3',
          sourceTag: '응용',
          prompt: '다음 <b>' + SCENE_NAMES[key] + '</b> 그림에서 <b>' + cb.aKo + '의 수</b>(왼쪽)와 <b>' + cb.bKo + '의 수</b>(오른쪽)를 비교하세요.',
          speechText: SCENE_NAMES[key] + ' 그림에서 ' + cb.aKo + '의 수와 ' + cb.bKo + '의 수를 비교해 보세요.',
          visual: Object.assign({ type: 'shape-canvas' }, sc.canvas),
          inputType: 'compare',
          choices: ['>', '<'],
          answer: ans,
          answerDisplay: cb.a + ' ' + ans + ' ' + cb.b,
          hints: [cb.aKo + '과 ' + cb.bKo + '의 개수를 각각 세어 보세요.', cb.aKo + '은 ' + cb.a + '개, ' + cb.bKo + '은 ' + cb.b + '개예요.', cb.a + ' ' + ans + ' ' + cb.b + '이에요!'],
          explanation: cb.aKo + '은 ' + cb.a + '개, ' + cb.bKo + '은 ' + cb.b + '개이므로 ' + cb.a + ' ' + ans + ' ' + cb.b + '입니다.',
          parentTip: '그림을 보고 수를 정확히 센 뒤 부등호 방향을 정하게 하세요.'
        };
      }
    },
    {
      id: 'u12_3_lv4_scene_total_plus',
      lessonIds: ['1-2-u3-l3'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const SCENES = getScenes();
        const key = rng.pick(Object.keys(SCENES));
        const sc = SCENES[key];
        const total = sc.counts.square + sc.counts.tri + sc.counts.circle;
        const extra = rng.int(1, 5);
        const extraShape = rng.pick(['□ 모양', '△ 모양', '○ 모양']);
        const ans = total + extra;
        return {
          fp: 'u12_3_stp_' + key + '_' + extra + '_' + extraShape,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l3',
          sourceTag: '★심화',
          prompt: '다음 <b>' + SCENE_NAMES[key] + '</b> 그림에 쓰인 모양에 <b>' + extraShape + ' ' + extra + '개</b>를 더 붙이면 모양은 모두 몇 개가 될까요?',
          speechText: SCENE_NAMES[key] + ' 그림에 쓰인 모든 모양에 ' + extraShape + ' ' + extra + '개를 더 붙이면 모두 몇 개가 될까요?',
          visual: Object.assign({ type: 'shape-canvas' }, sc.canvas),
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: ['먼저 그림에 있는 □, △, ○ 모양이 모두 몇 개인지 세어 보세요.', '원래 그림에는 모두 ' + total + '개의 모양이 쓰였어요.', total + ' + ' + extra + ' = ' + ans + '개예요!'],
          explanation: '원래 그림의 모양 ' + total + '개(□ ' + sc.counts.square + ', △ ' + sc.counts.tri + ', ○ ' + sc.counts.circle + ')에 ' + extra + '개를 더하면 ' + ans + '개입니다.',
          parentTip: '전체 개수를 먼저 구하고 더 붙인 개수를 더하는 2단계 풀이를 연습해요.'
        };
      }
    },
    /* ======================== L4: 몇 시 알아보기 ======================== */
    {
      id: 'u12_3_lv1_clock_read_hour',
      lessonIds: ['1-2-u3-l4'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const h = rng.int(1, 12);
        return {
          fp: 'u12_3_crh_' + h,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l4',
          sourceTag: '교과서 개념',
          prompt: '시계가 나타내는 시각은 <b>몇 시</b>인가요?',
          speechText: '시계가 나타내는 시각은 몇 시인가요?',
          visual: { type: 'analog-clock', h: h, m: 0 },
          inputType: 'keypad',
          answer: String(h),
          answerDisplay: h + '시',
          answerUnit: '시',
          hints: ['긴바늘이 12를 가리키고 있어요.', '짧은바늘이 가리키는 숫자를 읽어 보세요.', '짧은바늘이 ' + h + '을 가리키므로 ' + h + '시예요!'],
          explanation: '긴바늘이 12, 짧은바늘이 ' + h + '을 가리키므로 ' + h + '시입니다.',
          parentTip: '짧은바늘(초록색, 굵음)이 시를 나타낸다는 것을 먼저 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_3_lv1_clock_hands_hour',
      lessonIds: ['1-2-u3-l4'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const h = rng.int(1, 12);
        const useDigital = rng.bool();
        if (useDigital) {
          return {
            fp: 'u12_3_chh_d_' + h,
            lessonId: (ctx && ctx.lessonId) || '1-2-u3-l4',
            sourceTag: '교과서 개념',
            prompt: '디지털 시계가 나타내는 시각은 <b>몇 시</b>인가요?',
            speechText: '디지털 시계가 나타내는 시각은 몇 시인가요?',
            visual: { type: 'digital-clock', h: h, m: 0 },
            inputType: 'keypad',
            answer: String(h),
            answerDisplay: h + '시',
            answerUnit: '시',
            hints: [': 앞의 숫자는 시, 뒤의 숫자는 분을 나타내요.', '뒤의 숫자가 00이므로 정각이에요.', '앞의 숫자가 ' + h + '이므로 ' + h + '시예요!'],
            explanation: h + ':00은 ' + h + '시를 나타냅니다.',
            parentTip: '디지털 시계에서 00분은 바늘시계의 긴바늘이 12에 있는 정각과 같아요.'
          };
        }
        return {
          fp: 'u12_3_chh_a_' + h,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l4',
          sourceTag: '교과서 개념',
          prompt: '긴바늘이 <b>12</b>를 가리키고, 짧은바늘이 <b>' + h + '</b>을 가리킬 때 시계가 나타내는 시각은 <b>몇 시</b>인가요?',
          speechText: '긴바늘이 12를 가리키고 짧은바늘이 ' + h + '을 가리킬 때 몇 시인가요?',
          visual: { type: 'formula-card', html: '긴바늘: <b>12</b> &nbsp;|&nbsp; 짧은바늘: <b>' + h + '</b>' },
          inputType: 'keypad',
          answer: String(h),
          answerDisplay: h + '시',
          answerUnit: '시',
          hints: ['긴바늘이 12를 가리킬 때는 정각이에요.', '짧은바늘이 가리키는 숫자가 바로 시예요.', h + '시예요!'],
          explanation: '긴바늘이 12, 짧은바늘이 ' + h + '을 가리키면 ' + h + '시입니다.',
          parentTip: '시계 그림 없이도 바늘의 위치만 듣고 시각을 떠올릴 수 있게 연습해요.'
        };
      }
    },
    {
      id: 'u12_3_lv2_digital_to_hour_choice',
      lessonIds: ['1-2-u3-l4'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const h = rng.int(1, 12);
        const h2 = nextHour(h, 1);
        const h3 = nextHour(h, -1);
        const ans = h + '시';
        const choices = uniqueChoices(rng, ans, [h2 + '시', h3 + '시', h + '시 30분']);
        return {
          fp: 'u12_3_dhc_' + h,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l4',
          sourceTag: '수학익힘 유형',
          prompt: '다음 시계가 나타내는 시각과 <b>같은 것</b>을 고르세요.',
          speechText: '디지털 시계가 나타내는 시각과 같은 것을 골라 보세요.',
          visual: { type: 'digital-clock', h: h, m: 0 },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [': 앞의 숫자는 ' + h + '이에요.', '뒤의 숫자가 00이므로 30분이 아니라 정각이에요.', '정답은 ' + ans + '이에요!'],
          explanation: h + ':00은 ' + h + '시입니다.',
          parentTip: '생활 속에서 만나는 디지털 시계를 보고 ‘몇 시’로 읽어 보는 습관을 들여 주세요.'
        };
      }
    },
    {
      id: 'u12_3_lv2_clock_hands_pos',
      lessonIds: ['1-2-u3-l4'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const h = rng.int(1, 11);
        const ans = '짧은바늘 ' + h + ', 긴바늘 12';
        const choices = uniqueChoices(rng, ans, [
          '짧은바늘 12, 긴바늘 ' + h,
          '짧은바늘 ' + h + ', 긴바늘 6',
          '짧은바늘 ' + nextHour(h, 1) + ', 긴바늘 12'
        ]);
        return {
          fp: 'u12_3_chp_' + h,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l4',
          sourceTag: '수학익힘 유형',
          prompt: '<b>' + h + '시</b>를 시계로 나타낼 때, 짧은바늘과 긴바늘은 각각 어느 수를 가리켜야 할까요?',
          speechText: h + '시를 시계로 나타낼 때 짧은바늘과 긴바늘은 각각 어느 수를 가리킬까요?',
          visual: { type: 'digital-clock', h: h, m: 0 },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: ['정각일 때 긴바늘은 항상 12를 가리켜요.', '짧은바늘은 시를 나타내는 수 ' + h + '을 가리켜요.', '정답은 ' + ans + '이에요!'],
          explanation: h + '시는 짧은바늘이 ' + h + ', 긴바늘이 12를 가리킵니다.',
          parentTip: '짧은바늘과 긴바늘의 역할을 반대로 헷갈리지 않도록 주의해 주세요.'
        };
      }
    },
    {
      id: 'u12_3_lv3_clock_elapsed_hour',
      lessonIds: ['1-2-u3-l4'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const h1 = rng.int(1, 12);
        const diff = rng.int(1, 4);
        const h2 = nextHour(h1, diff);
        return {
          fp: 'u12_3_ceh_' + h1 + '_' + diff,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l4',
          sourceTag: '응용',
          prompt: '왼쪽 시계의 시각에서 오른쪽 시계의 시각까지 <b>몇 시간</b>이 지났나요?',
          speechText: '왼쪽 시계의 시각에서 오른쪽 시계의 시각까지 몇 시간이 지났나요?',
          visual: {
            type: 'analog-clock',
            clocks: [
              { h: h1, m: 0, label: '처음' },
              { h: h2, m: 0, label: '나중' }
            ]
          },
          inputType: 'keypad',
          answer: String(diff),
          answerDisplay: diff + '시간',
          answerUnit: '시간',
          hints: ['두 시계가 각각 몇 시인지 먼저 읽어 보세요.', '처음 시각은 ' + h1 + '시, 나중 시각은 ' + h2 + '시예요.', h1 + '시에서 ' + h2 + '시까지는 ' + diff + '시간이 지났어요!'],
          explanation: h1 + '시에서 ' + h2 + '시까지 시계의 짧은바늘이 ' + diff + '칸 움직였으므로 ' + diff + '시간이 지났습니다.',
          parentTip: '12시를 지나 1시로 넘어갈 때도 손가락으로 1칸씩 세어 보면 쉬워요.'
        };
      }
    },
    {
      id: 'u12_3_lv4_clock_riddle_hour',
      lessonIds: ['1-2-u3-l4'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const h = rng.int(1, 12);
        const add = rng.int(1, 3);
        const ans = nextHour(h, add);
        return {
          fp: 'u12_3_crdh_' + h + '_' + add,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l4',
          sourceTag: '★심화',
          prompt: '설명을 읽고, <b>' + add + '시간 뒤</b>는 몇 시인지 구하세요.',
          speechText: '지금 짧은바늘은 ' + h + '을 가리키고 긴바늘은 12를 가리킵니다. ' + add + '시간 뒤는 몇 시일까요?',
          visual: {
            type: 'clue-box',
            title: '시계 수수께끼',
            clues: [
              '지금 짧은바늘은 ' + h + '을 가리킵니다.',
              '지금 긴바늘은 12를 가리킵니다.',
              '지금부터 ' + add + '시간 뒤의 시각을 구하세요.'
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '시',
          answerUnit: '시',
          hints: ['먼저 지금 시각이 몇 시인지 구해 보세요. 지금 시각은 ' + h + '시예요.', h + '시에서 ' + add + '시간 뒤는 시계 숫자를 ' + add + '칸 더 세면 돼요.', '정답은 ' + ans + '시예요!'],
          explanation: '지금 시각은 ' + h + '시이고, ' + add + '시간 뒤는 ' + ans + '시입니다.',
          parentTip: '12 다음에는 다시 1로 돌아간다는 시계의 순환을 함께 짚어 주세요.'
        };
      }
    },

    /* ======================== L5: 몇 시 30분 알아보기 ======================== */
    {
      id: 'u12_3_lv1_half_read_hour',
      lessonIds: ['1-2-u3-l5'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const h = rng.int(1, 12);
        const nextH = nextHour(h, 1);
        return {
          fp: 'u12_3_hrh_' + h,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l5',
          sourceTag: '교과서 개념',
          prompt: '시계가 나타내는 시각은 <b>□시 30분</b>입니다. □ 안에 알맞은 수는 얼마인가요?',
          speechText: '시계가 나타내는 시각은 몇 시 30분인가요?',
          visual: { type: 'analog-clock', h: h, m: 30 },
          inputType: 'keypad',
          answer: String(h),
          answerDisplay: h + '시 30분',
          answerUnit: '시',
          hints: ['긴바늘이 6을 가리키므로 30분이에요.', '짧은바늘이 ' + h + '과 ' + nextH + ' 사이에 있을 때는 앞의 숫자를 읽어요.', '짧은바늘이 ' + h + '을 막 지났으므로 ' + h + '시 30분이에요!'],
          explanation: '짧은바늘이 ' + h + '과 ' + nextH + ' 사이를 가리키고 긴바늘이 6을 가리키므로 ' + h + '시 30분입니다.',
          parentTip: '‘두 숫자 사이일 때는 지나온 앞 숫자’를 읽는다는 규칙을 꼭 연습해 주세요.'
        };
      }
    },
    {
      id: 'u12_3_lv1_half_read_choice',
      lessonIds: ['1-2-u3-l5'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const h = rng.int(1, 12);
        const nextH = nextHour(h, 1);
        const prevH = nextHour(h, -1);
        const ans = h + '시 30분';
        const choices = uniqueChoices(rng, ans, [
          nextH + '시 30분',
          h + '시',
          prevH + '시 30분'
        ]);
        return {
          fp: 'u12_3_hrc_' + h,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l5',
          sourceTag: '교과서 개념',
          prompt: '시계가 나타내는 시각을 바르게 읽은 것을 고르세요.',
          speechText: '시계가 나타내는 시각을 바르게 읽은 것을 골라 보세요.',
          visual: { type: 'analog-clock', h: h, m: 30 },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: ['긴바늘이 6을 가리키므로 30분이에요.', '짧은바늘이 ' + h + '과 ' + nextH + ' 사이에 있어요.', '정답은 ' + ans + '이에요!'],
          explanation: '짧은바늘이 ' + h + '을 지나 ' + nextH + '로 가고 있고 긴바늘이 6에 있으므로 ' + ans + '입니다.',
          parentTip: '긴바늘이 12에 있으면 정각, 6에 있으면 30분임을 비교하며 익혀요.'
        };
      }
    },
    {
      id: 'u12_3_lv2_half_between_nums',
      lessonIds: ['1-2-u3-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const h = rng.int(1, 12);
        const nextH = nextHour(h, 1);
        const prevH = nextHour(h, -1);
        const next2H = nextHour(h, 2);
        const ans = h + '와 ' + nextH;
        const choices = uniqueChoices(rng, ans, [
          prevH + '와 ' + h,
          nextH + '와 ' + next2H,
          '12와 6'
        ]);
        return {
          fp: 'u12_3_hbn_' + h,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l5',
          sourceTag: '수학익힘 유형',
          prompt: '<b>' + h + '시 30분</b>일 때, 시계의 <b>짧은바늘</b>은 어느 두 수의 가운데를 가리킬까요?',
          speechText: h + '시 30분일 때 짧은바늘은 어느 두 수의 가운데를 가리킬까요?',
          visual: { type: 'digital-clock', h: h, m: 30 },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [h + '시 30분은 ' + h + '시에서 반 시간이 지난 시각이에요.', '짧은바늘은 ' + h + '을 지나 다음 수로 가고 있어요.', h + '과 ' + nextH + '의 가운데를 가리켜요!'],
          explanation: h + '시 30분일 때 짧은바늘은 ' + h + '와 ' + nextH + '의 가운데를 가리킵니다.',
          parentTip: '디지털 시계를 보고 바늘시계의 바늘 위치를 머릿속으로 그려 보는 좋은 연습이에요.'
        };
      }
    },
    {
      id: 'u12_3_lv2_half_digital_match',
      lessonIds: ['1-2-u3-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const h = rng.int(1, 12);
        const nextH = nextHour(h, 1);
        const prevH = nextHour(h, -1);
        const askAnalog = rng.bool();
        if (askAnalog) {
          const ans = h + ':30';
          const choices = uniqueChoices(rng, ans, [nextH + ':30', h + ':00', prevH + ':30']);
          return {
            fp: 'u12_3_hdm_a_' + h,
            lessonId: (ctx && ctx.lessonId) || '1-2-u3-l5',
            sourceTag: '수학익힘 유형',
            prompt: '다음 시계가 나타내는 시각을 디지털 시계로 바르게 나타낸 것을 고르세요.',
            speechText: '시계가 나타내는 시각을 디지털 시계로 바르게 나타낸 것을 고르세요.',
            visual: { type: 'analog-clock', h: h, m: 30 },
            inputType: 'choice',
            choices: choices,
            answer: ans,
            answerDisplay: ans,
            hints: ['바늘시계가 가리키는 시각은 ' + h + '시 30분이에요.', '디지털 시계에서는 ‘시:30’으로 나타내요.', '정답은 ' + ans + '이에요!'],
            explanation: h + '시 30분은 디지털 시계로 ' + ans + '과 같이 나타냅니다.',
            parentTip: '아날로그 시계와 디지털 시계의 같은 시각을 짝짓는 연습을 해 주세요.'
          };
        }
        const ans = h + '시 30분';
        const choices = uniqueChoices(rng, ans, [nextH + '시 30분', h + '시', '6시 30분']);
        return {
          fp: 'u12_3_hdm_d_' + h,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l5',
          sourceTag: '수학익힘 유형',
          prompt: '다음 디지털 시계가 나타내는 시각을 바르게 읽은 것을 고르세요.',
          speechText: '디지털 시계가 나타내는 시각을 바르게 읽은 것을 고르세요.',
          visual: { type: 'digital-clock', h: h, m: 30 },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [': 앞의 숫자는 시, 뒤의 숫자 30은 30분을 나타내요.', '앞의 숫자가 ' + h + '이에요.', '정답은 ' + ans + '이에요!'],
          explanation: h + ':30은 ' + ans + '입니다.',
          parentTip: '‘:30’은 30분이라고 읽는다는 점을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_3_lv3_long_hand_num',
      lessonIds: ['1-2-u3-l5'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const h = rng.int(1, 12);
        const m = rng.pick([0, 30]);
        const ans = m === 0 ? 12 : 6;
        return {
          fp: 'u12_3_lhn_' + h + '_' + m,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l5',
          sourceTag: '응용',
          prompt: '다음 디지털 시계의 시각을 바늘시계로 나타낼 때, <b>긴바늘</b>이 가리키는 수는 얼마인가요?',
          speechText: fmtTime(h, m) + '을 바늘시계로 나타낼 때 긴바늘이 가리키는 수는 얼마인가요?',
          visual: { type: 'digital-clock', h: h, m: m },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: ['시계는 ' + fmtTime(h, m) + '을 나타내고 있어요.', m === 0 ? '정각일 때 긴바늘이 가리키는 수를 떠올려 보세요.' : '30분일 때 긴바늘이 가리키는 수를 떠올려 보세요.', '긴바늘은 ' + ans + '을 가리켜요!'],
          explanation: fmtTime(h, m) + '일 때 긴바늘은 ' + ans + '을 가리킵니다.',
          parentTip: '‘몇 시 → 긴바늘 12’, ‘몇 시 30분 → 긴바늘 6’의 관계를 정확히 구분하게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_3_lv4_half_error_find',
      lessonIds: ['1-2-u3-l5'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const h = rng.int(1, 12);
        const nextH = nextHour(h, 1);
        const name = rng.pick(NAMES);
        const ans = h + '시 30분';
        const choices = uniqueChoices(rng, ans, [
          nextH + '시 30분',
          h + '시',
          nextH + '시'
        ]);
        return {
          fp: 'u12_3_hef_' + h + '_' + name,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l5',
          sourceTag: '★심화',
          prompt: name + '이는 다음 시계를 보고 <b>“' + nextH + '시 30분”</b>이라고 잘못 읽었습니다. 바르게 고친 시각은 무엇일까요?',
          speechText: name + '이가 시계를 보고 ' + nextH + '시 30분이라고 잘못 읽었습니다. 바르게 고친 시각은 무엇일까요?',
          visual: { type: 'analog-clock', h: h, m: 30 },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: ['짧은바늘이 ' + h + '과 ' + nextH + ' 사이에 있어요.', '아직 ' + nextH + '시가 되지 않았으므로 앞의 숫자를 읽어야 해요.', '바른 시각은 ' + ans + '이에요!'],
          explanation: '짧은바늘이 ' + h + '과 ' + nextH + ' 사이에 있을 때는 지나온 수인 ' + h + '을 읽어 ' + ans + '이라고 해야 합니다.',
          parentTip: '아이들이 가장 많이 헷갈리는 ‘짧은바늘이 두 수 사이에 있을 때 뒤의 수를 읽는 실수’를 바로잡는 문제예요.'
        };
      }
    },

    /* ======================== L6: 모양과 시각 문제 해결 ======================== */
    {
      id: 'u12_3_lv1_1hour_later_clock',
      lessonIds: ['1-2-u3-l6'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const h = rng.int(1, 12);
        const m = rng.pick([0, 30]);
        const ans = nextHour(h, 1);
        const tail = m === 30 ? ' 30분' : '';
        return {
          fp: 'u12_3_1hl_' + h + '_' + m,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l6',
          sourceTag: '교과서 개념',
          prompt: '지금 시계가 나타내는 시각에서 <b>1시간 후</b>는 <b>□시' + tail + '</b>입니다. □ 안에 알맞은 수는 얼마인가요?',
          speechText: '지금 시각에서 1시간 후는 몇 시' + tail + '인가요?',
          visual: { type: 'analog-clock', h: h, m: m, label: '지금 시각' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '시' + tail,
          answerUnit: '시',
          hints: ['먼저 지금 시각을 읽어 보세요. 지금 시각은 ' + fmtTime(h, m) + '이에요.', '1시간 후는 시가 1 커져요. (12시 다음은 1시)', '1시간 후는 ' + fmtTime(ans, m) + '이므로 ' + ans + '이에요!'],
          explanation: '지금 시각 ' + fmtTime(h, m) + '에서 1시간 후는 ' + fmtTime(ans, m) + '입니다.',
          parentTip: '1시간 후는 긴바늘은 그대로 두고 짧은바늘만 다음 숫자로 한 칸 옮겨 생각하면 쉬워요.'
        };
      }
    },
    {
      id: 'u12_3_lv1_1hour_before_choice',
      lessonIds: ['1-2-u3-l6'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const h = rng.int(1, 12);
        const m = rng.pick([0, 30]);
        const ansH = nextHour(h, -1);
        const ans = fmtTime(ansH, m);
        const choices = uniqueChoices(rng, ans, [
          fmtTime(nextHour(h, 1), m),
          fmtTime(h, m === 0 ? 30 : 0),
          fmtTime(nextHour(h, -2), m)
        ]);
        return {
          fp: 'u12_3_1hb_' + h + '_' + m,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l6',
          sourceTag: '교과서 개념',
          prompt: '지금 시계가 나타내는 시각에서 <b>1시간 전</b>은 몇 시인가요?',
          speechText: '지금 시각에서 1시간 전은 몇 시인가요?',
          visual: { type: 'analog-clock', h: h, m: m, label: '지금 시각' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: ['지금 시각은 ' + fmtTime(h, m) + '이에요.', '1시간 전은 시가 1 작아져요. (1시 전은 12시)', '정답은 ' + ans + '이에요!'],
          explanation: '지금 시각 ' + fmtTime(h, m) + '에서 1시간 전은 ' + ans + '입니다.',
          parentTip: '1시의 1시간 전이 12시라는 점을 시계 바늘을 거꾸로 돌리며 확인해 보세요.'
        };
      }
    },
    {
      id: 'u12_3_lv2_daily_schedule',
      lessonIds: ['1-2-u3-l6'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const h = rng.int(1, 12);
        const m = rng.pick([0, 30]);
        const dur = rng.pick([1, 2]);
        const acts = ['그림 그리기', '책 읽기', '블록 놀이', '종이접기'];
        const act = rng.pick(acts);
        const endH = nextHour(h, dur);
        const ans = fmtTime(endH, m);
        const choices = uniqueChoices(rng, ans, [
          fmtTime(nextHour(h, dur + 1), m),
          fmtTime(nextHour(h, -dur), m),
          fmtTime(endH, m === 0 ? 30 : 0)
        ]);
        return {
          fp: 'u12_3_dsc_' + h + '_' + m + '_' + dur + '_' + act,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l6',
          sourceTag: '수학익힘 유형',
          prompt: name + '이는 다음 시각에 ' + act + '를 시작해서 <b>' + dur + '시간 동안</b> 했습니다. 끝난 시각은 언제인가요?',
          speechText: name + '이가 시계가 나타내는 시각에 ' + act + '를 시작해서 ' + dur + '시간 동안 했습니다. 끝난 시각은 언제인가요?',
          visual: { type: 'analog-clock', h: h, m: m, label: '시작 시각' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: ['먼저 시작한 시각을 읽으면 ' + fmtTime(h, m) + '이에요.', fmtTime(h, m) + '에서 ' + dur + '시간 후의 시각을 구해요.', '정답은 ' + ans + '이에요!'],
          explanation: fmtTime(h, m) + '에서 ' + dur + '시간이 지나면 ' + ans + '입니다.',
          parentTip: '‘몇 시간 동안’ 지났을 때 분은 그대로이고 시만 변한다는 것을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_3_lv2_pattern_shape_count',
      lessonIds: ['1-2-u3-l6'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const units = [
          { seq: ['square', 'triangle', 'circle'], name: '□, △, ○' },
          { seq: ['square', 'square', 'triangle'], name: '□, □, △' },
          { seq: ['triangle', 'circle', 'triangle'], name: '△, ○, △' },
          { seq: ['circle', 'square', 'circle'], name: '○, □, ○' }
        ];
        const u = rng.pick(units);
        const repeat = rng.int(2, 3);
        const items = [];
        for (let r = 0; r < repeat; r++) {
          u.seq.forEach(function (s) {
            items.push({ shape: s, color: s === 'square' ? COLORS[0] : (s === 'triangle' ? COLORS[2] : COLORS[1]) });
          });
        }
        const askShape = rng.pick(['square', 'triangle', 'circle']);
        const askKo = SHAPE_META[askShape].ko;
        const ans = items.filter(function (it) { return it.shape === askShape; }).length;
        return {
          fp: 'u12_3_psc_' + u.name + '_' + repeat + '_' + askShape,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l6',
          sourceTag: '수학익힘 유형',
          prompt: '규칙에 따라 모양을 늘어놓았습니다. <b>' + askKo + '</b>은 모두 몇 개인가요?',
          speechText: '규칙에 따라 늘어놓은 모양 중에서 ' + askKo + '은 모두 몇 개인가요?',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: ['한 묶음에 ' + askKo + '이 몇 개 들어 있는지 먼저 세어 보세요.', '똑같은 묶음이 ' + repeat + '번 반복되고 있어요.', askKo + '은 모두 ' + ans + '개예요!'],
          explanation: '모양을 하나씩 세어 보면 ' + askKo + '은 모두 ' + ans + '개입니다.',
          parentTip: '반복되는 묶음을 찾아 세어 보면 더 빠르고 정확하게 구할 수 있어요.'
        };
      }
    },
    {
      id: 'u12_3_lv3_two_step_time',
      lessonIds: ['1-2-u3-l6'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const h = rng.int(1, 12);
        const m = rng.pick([0, 30]);
        const d1 = rng.pick([1, 2]);
        const d2 = rng.pick([1, 2]);
        const midH = nextHour(h, d1);
        const endH = nextHour(midH, d2);
        const ans = fmtTime(endH, m);
        const choices = uniqueChoices(rng, ans, [
          fmtTime(midH, m),
          fmtTime(nextHour(endH, 1), m),
          fmtTime(endH, m === 0 ? 30 : 0)
        ]);
        return {
          fp: 'u12_3_tst_' + h + '_' + m + '_' + d1 + '_' + d2,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l6',
          sourceTag: '응용',
          prompt: name + '이는 <b>' + fmtTime(h, m) + '</b>에 도서관에 갔습니다. <b>' + d1 + '시간</b> 동안 책을 읽고, 이어서 <b>' + d2 + '시간</b> 동안 숙제를 했습니다. 집으로 출발한 시각은 언제인가요?',
          speechText: name + '이는 ' + fmtTime(h, m) + '에 도서관에 가서 ' + d1 + '시간 동안 책을 읽고 이어서 ' + d2 + '시간 동안 숙제를 했습니다. 출발한 시각은 언제인가요?',
          visual: { type: 'analog-clock', h: h, m: m, label: '도착 시각' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: ['먼저 책을 다 읽은 시각을 구하면 ' + fmtTime(midH, m) + '이에요.', '거기서 ' + d2 + '시간이 더 지났어요.', '정답은 ' + ans + '이에요!'],
          explanation: fmtTime(h, m) + '에서 ' + d1 + '시간 후는 ' + fmtTime(midH, m) + '이고, 다시 ' + d2 + '시간 후는 ' + ans + '입니다.',
          parentTip: '전체를 한 번에 더하거나(' + (d1 + d2) + '시간 후) 한 단계씩 차례로 계산해 보세요.'
        };
      }
    },
    {
      id: 'u12_3_lv4_shape_relation_sum',
      lessonIds: ['1-2-u3-l6'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const tri = rng.int(2, 6);
        const d1 = rng.int(1, 3);
        const d2 = rng.int(1, tri - 1);
        const sq = tri + d1;
        const ci = tri - d2;
        const ans = sq + tri + ci;
        return {
          fp: 'u12_3_srs_' + tri + '_' + d1 + '_' + d2,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l6',
          sourceTag: '★심화',
          prompt: '조건을 읽고, <b>□, △, ○ 모양은 모두 몇 개</b>인지 구하세요.',
          speechText: '△ 모양이 ' + tri + '개이고, □ 모양은 △ 모양보다 ' + d1 + '개 많으며, ○ 모양은 △ 모양보다 ' + d2 + '개 적을 때 세 모양은 모두 몇 개인가요?',
          visual: {
            type: 'clue-box',
            title: '모양 개수 구하기',
            clues: [
              '△ 모양은 ' + tri + '개 있습니다.',
              '□ 모양은 △ 모양보다 ' + d1 + '개 더 많습니다.',
              '○ 모양은 △ 모양보다 ' + d2 + '개 더 적습니다.'
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: ['□ 모양은 ' + tri + ' + ' + d1 + ' = ' + sq + '개예요.', '○ 모양은 ' + tri + ' − ' + d2 + ' = ' + ci + '개예요.', sq + ' + ' + tri + ' + ' + ci + ' = ' + ans + '개예요!'],
          explanation: '□ 모양 ' + sq + '개, △ 모양 ' + tri + '개, ○ 모양 ' + ci + '개이므로 모두 ' + ans + '개입니다.',
          parentTip: '기준이 되는 △ 모양의 수부터 옆에 적어 두고 하나씩 계산하게 하세요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('1-2-u3', templates);
})(window);
