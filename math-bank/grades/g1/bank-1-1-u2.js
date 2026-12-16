/* =========================================================
   grades/g1/bank-1-1-u2.js · 1학년 1학기 2단원 [여러 가지 모양] 문제은행
   - 2022 개정 1-1 교과서(38~53쪽) & 수학익힘(21~30쪽) 준수
   - 5개 전 차시 × 4단계(기본·유형·응용·심화) · 35종 파라미터 템플릿
   - 선행 금지: 평면도형 용어(원·삼각형·사각형)·직육면체·덧셈/뺄셈 기호 금지,
     모양 이름은 '상자 모양·둥근기둥 모양·공 모양' 사용
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  MathBank.curriculum.registerUnit({
    id: '1-1-u2',
    semester: '1-1',
    semesterLabel: '1학년 1학기',
    num: 2,
    title: '여러 가지 모양',
    shortTitle: '2. 여러 가지 모양',
    emoji: '📦',
    pages: '교과서 38~53쪽 · 익힘 21~30쪽',
    theme: { main: '#F59E0B', dark: '#B45309', soft: '#FFFBEB', border: '#FCD34D', light: '#FEF3C7' },
    summary: '주변의 물건에서 상자 모양, 둥근기둥 모양, 공 모양을 찾고 특징을 살펴보며 여러 가지 모양을 만들어요.',
    forbidden: '평면도형 용어(원·삼각형·사각형)·직육면체 등 어려운 용어 금지, 모양 이름은 상자/둥근기둥/공 모양',
    ready: true,
    phase: 1,
    unitConcept: {
      title: '여러 가지 모양 핵심 정리',
      points: [
        '<b>상자 모양</b>: 평평한 부분만 있고 뾰족한 부분이 있어요. 잘 굴러가지 않지만 높이 쌓을 수 있어요.',
        '<b>둥근기둥 모양</b>: 평평한 부분과 둥근 부분이 모두 있어요. 세우면 쌓을 수 있고, 눕히면 한쪽으로 잘 굴러가요.',
        '<b>공 모양</b>: 평평한 부분 없이 둥근 부분만 있어요. 어느 방향으로나 잘 굴러가지만 높이 쌓기 어려워요.'
      ],
      example: {
        q: '주사위, 통조림 캔, 축구공 중에서 어느 방향으로나 잘 굴러가는 물건은 무엇일까요?',
        step: '주사위는 상자 모양, 통조림 캔은 둥근기둥 모양, 축구공은 공 모양이에요.',
        a: '축구공 (공 모양)'
      }
    },
    lessons: [
      {
        id: '1-1-u2-l1',
        order: 1,
        title: '여러 가지 모양을 찾아볼까요',
        pages: '교 42~45 · 익 22~23',
        summary: '우리 주변의 물건을 살펴보고 상자 모양, 둥근기둥 모양, 공 모양을 찾아요.',
        concept: {
          bullets: [
            '주사위, 책, 선물 상자 같은 물건은 <b>상자 모양</b>이에요.',
            '통조림 캔, 건전지, 북 같은 물건은 <b>둥근기둥 모양</b>이에요.',
            '축구공, 구슬, 오렌지 같은 물건은 <b>공 모양</b>이에요.'
          ],
          exampleQ: '휴지 상자, 휴지심, 농구공 중에서 둥근기둥 모양은 어느 것일까요?',
          exampleSteps: ['휴지 상자는 상자 모양, 농구공은 공 모양이에요.', '휴지심은 위아래가 평평하고 옆이 둥근 둥근기둥 모양이에요.'],
          exampleA: '휴지심'
        }
      },
      {
        id: '1-1-u2-l2',
        order: 2,
        title: '여러 가지 모양을 알아볼까요',
        pages: '교 46~47 · 익 24~25',
        summary: '세 가지 모양의 평평한 부분과 둥근 부분, 쌓기와 굴리기 특징을 비교해요.',
        concept: {
          bullets: [
            '<b>평평한 부분</b>만 있는 모양은 상자 모양, <b>둥근 부분</b>만 있는 모양은 공 모양이에요.',
            '<b>둥근기둥 모양</b>은 평평한 부분과 둥근 부분이 모두 있어서 쌓기도 하고 굴릴 수도 있어요.'
          ],
          exampleQ: '쌓기 가장 어렵고 어느 방향으로나 잘 굴러가는 모양은 무엇일까요?',
          exampleSteps: ['평평한 부분이 없고 둥근 부분만 있어야 해요.', '공 모양이 어느 방향으로나 잘 굴러가요.'],
          exampleA: '공 모양'
        }
      },
      {
        id: '1-1-u2-l3',
        order: 3,
        title: '여러 가지 모양으로 만들어 볼까요',
        pages: '교 48~49 · 익 26~27',
        summary: '여러 가지 모양을 쌓거나 이어 붙여 작품을 만들고, 사용한 모양의 수를 세어요.',
        concept: {
          bullets: [
            '작품을 만든 뒤 사용한 <b>상자 모양, 둥근기둥 모양, 공 모양</b>이 각각 몇 개인지 세어 보아요.',
            '가장 많이 사용한 모양이나 사용하지 않은 모양도 찾을 수 있어요.'
          ],
          exampleQ: '상자 모양 4개, 둥근기둥 모양 2개, 공 모양 1개로 로봇을 만들었습니다. 가장 많이 사용한 모양은 무엇일까요?',
          exampleSteps: ['상자 4개, 둥근기둥 2개, 공 1개의 크기를 비교해요.', '4가 가장 크므로 상자 모양을 가장 많이 사용했어요.'],
          exampleA: '상자 모양'
        }
      },
      {
        id: '1-1-u2-l4',
        order: 4,
        title: '모양 찾기 놀이를 해 볼까요',
        pages: '교 50~51 · 익 28~29',
        summary: '순서와 규칙에 따라 모양을 찾고, 기준에 따라 모양을 분류해요.',
        concept: {
          bullets: [
            '반복되는 규칙을 찾아 빈칸에 들어갈 모양이나 그림을 알 수 있어요.',
            '줄 선 물건에서 앞에서 몇째인지 세어 모양을 찾고, 색깔이나 크기에 따라 분류할 수 있어요.'
          ],
          exampleQ: '블록, 공, 블록, 공, 블록 다음에 올 그림은 무엇일까요?',
          exampleSteps: ['블록과 공이 번갈아 나오는 규칙이에요.', '블록 다음에는 공이 와요.'],
          exampleA: '공'
        }
      },
      {
        id: '1-1-u2-l5',
        order: 5,
        title: '여러 가지 모양 문제를 해결해 볼까요',
        pages: '교 52~53 · 익 30',
        summary: '여러 가지 조건과 특징을 종합하여 알맞은 모양을 추론하고 문제를 해결해요.',
        concept: {
          bullets: [
            '모양의 특징(평평함, 둥금, 쌓기, 굴리기) 조건을 하나씩 확인하면 알맞은 물건을 찾을 수 있어요.',
            '분류한 결과를 표로 정리하고 어느 쪽이 더 많은지 비교할 수 있어요.'
          ],
          exampleQ: '평평한 부분이 있고, 굴러가지 않는 물건은 어떤 모양일까요?',
          exampleSteps: ['평평한 부분만 있어서 굴러가지 않는 모양을 찾아요.', '상자 모양이에요.'],
          exampleA: '상자 모양'
        }
      }
    ]
  });

  const g1 = MathBank.g1 || {};
  const SOLID_OF = g1.SOLID_OF || {
    box: 'box', dice: 'box', giftbox: 'box', book: 'box', tissuebox: 'box', milkcarton: 'box', cube: 'box',
    cylinder: 'cylinder', can: 'cylinder', drum: 'cylinder', pipe: 'cylinder', battery: 'cylinder', log: 'cylinder', roll: 'cylinder',
    sphere: 'sphere', ball: 'sphere', globe: 'sphere', orange: 'sphere', marble: 'sphere', basketball: 'sphere'
  };
  const SOLID_KO = g1.SOLID_KO || { box: '상자', cylinder: '둥근기둥', sphere: '공' };
  const OBJ_KO = g1.OBJ_KO || {
    box: '상자', dice: '주사위', giftbox: '선물 상자', book: '책', tissuebox: '휴지 상자', milkcarton: '우유갑', cube: '쌓기 블록',
    cylinder: '둥근기둥', can: '통조림 캔', drum: '북', pipe: '파이프', battery: '건전지', log: '통나무', roll: '휴지심',
    sphere: '공', ball: '축구공', globe: '지구본', orange: '오렌지', marble: '구슬', basketball: '농구공'
  };

  const SOLID_TYPES = ['box', 'cylinder', 'sphere'];
  const OBJS_BY_TYPE = {
    box: ['dice', 'giftbox', 'book', 'tissuebox', 'milkcarton', 'cube'],
    cylinder: ['can', 'drum', 'pipe', 'battery', 'log', 'roll'],
    sphere: ['ball', 'globe', 'orange', 'marble', 'basketball']
  };
  const ALL_EVERYDAY_OBJS = OBJS_BY_TYPE.box.concat(OBJS_BY_TYPE.cylinder, OBJS_BY_TYPE.sphere);
  const ORDINAL_SOLID_OBJS = ALL_EVERYDAY_OBJS.filter(function (o) { return o !== 'ball'; });
  const ORDINAL_OBJS_BY_TYPE = {
    box: OBJS_BY_TYPE.box.slice(),
    cylinder: OBJS_BY_TYPE.cylinder.slice(),
    sphere: OBJS_BY_TYPE.sphere.filter(function (o) { return o !== 'ball'; })
  };

  const NUM_LABELS = ['①', '②', '③', '④'];
  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린', '시율'];

  function shapeName(type) {
    return (SOLID_KO[type] || type) + ' 모양';
  }

  function objName(obj) {
    return OBJ_KO[obj] || obj;
  }

  function uniqueChoices(rng, correct, candidates) {
    const set = [String(correct)];
    candidates.forEach(function (c) {
      const s = String(c);
      if (s && set.indexOf(s) === -1 && set.length < 4) set.push(s);
    });
    return rng.shuffle(set);
  }

  function distinctInts(rng, count, min, max) {
    const pool = [];
    for (let i = min; i <= max; i++) pool.push(i);
    return rng.shuffle(pool).slice(0, count);
  }

  function countBySolid(objs) {
    const counts = { box: 0, cylinder: 0, sphere: 0 };
    objs.forEach(function (o) {
      const t = SOLID_OF[o];
      if (t) counts[t]++;
    });
    return counts;
  }

  function makeSolidItems(objs, withLabels) {
    return objs.map(function (o, i) {
      return withLabels ? { obj: o, label: NUM_LABELS[i] || String(i + 1) } : { obj: o };
    });
  }

  const templates = [
    /* ======================== 1차시: 여러 가지 모양을 찾아볼까요 ======================== */
    {
      id: 'u11_2_lv1_find_target_shape',
      lessonIds: ['1-1-u2-l1'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const targetType = rng.pick(SOLID_TYPES);
        const otherTypes = SOLID_TYPES.filter(function (t) { return t !== targetType; });
        const targetObj = rng.pick(OBJS_BY_TYPE[targetType]);
        const otherObjs = [
          rng.pick(OBJS_BY_TYPE[otherTypes[0]]),
          rng.pick(OBJS_BY_TYPE[otherTypes[1]]),
          rng.pick(OBJS_BY_TYPE[rng.pick(otherTypes)])
        ];
        while (otherObjs[2] === otherObjs[0] || otherObjs[2] === otherObjs[1]) {
          otherObjs[2] = rng.pick(OBJS_BY_TYPE[rng.pick(otherTypes)]);
        }
        const objs = rng.shuffle([targetObj].concat(otherObjs));
        const ansIdx = objs.findIndex(function (o) { return SOLID_OF[o] === targetType; });
        const ans = NUM_LABELS[ansIdx];
        const tName = shapeName(targetType);
        return {
          fp: 'u11_2_l1_fts_' + targetType + '_' + objs.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l1',
          sourceTag: '교과서 개념',
          prompt: '다음 물건 중에서 <b>' + tName + '</b>은 어느 것인가요?',
          speechText: '다음 물건 중에서 ' + tName + '은 어느 것인가요?',
          visual: { type: 'solid-shapes', items: makeSolidItems(objs, true) },
          inputType: 'choice',
          choices: NUM_LABELS.slice(),
          answer: ans,
          answerDisplay: ans + ' (' + objName(targetObj) + ')',
          hints: [
            tName + '과 모양이 같은 물건을 찾아보세요.',
            objs.map(function (o, i) { return NUM_LABELS[i] + '은 ' + objName(o); }).join(', ') + '이에요.',
            objName(targetObj) + ko.j(objName(targetObj), '이/가') + ' ' + tName + '이므로 ' + ans + '이에요!'
          ],
          explanation: objName(targetObj) + ko.j(objName(targetObj), '은/는') + ' ' + tName + '입니다. 따라서 정답은 ' + ans + '입니다.',
          parentTip: '집 안의 주사위, 통조림 캔, 축구공 등을 직접 가리키며 어떤 모양인지 말해 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_2_lv1_name_shape',
      lessonIds: ['1-1-u2-l1'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const obj = rng.pick(ALL_EVERYDAY_OBJS);
        const type = SOLID_OF[obj];
        const ans = shapeName(type);
        const name = objName(obj);
        const choices = rng.shuffle(['상자 모양', '둥근기둥 모양', '공 모양']);
        return {
          fp: 'u11_2_l1_ns_' + obj,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l1',
          sourceTag: '교과서 개념',
          prompt: '그림의 <b>' + name + '</b>' + ko.j(name, '은/는') + ' 어떤 모양인가요?',
          speechText: '그림의 ' + name + ko.j(name, '은/는') + ' 어떤 모양인가요?',
          visual: { type: 'solid-shapes', items: [{ obj: obj }], size: 'lg' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '상자 모양, 둥근기둥 모양, 공 모양 중에서 생각해 보세요.',
            name + '의 전체적인 생김새를 살펴보세요.',
            name + ko.j(name, '은/는') + ' ' + ans + '이에요!'
          ],
          explanation: name + ko.j(name, '은/는') + ' ' + ans + '과 같은 모양입니다.',
          parentTip: '물건의 이름이 아니라 전체적인 모양을 보고 상자·둥근기둥·공 모양으로 부르도록 지도해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_lv1_count_shape_in_group',
      lessonIds: ['1-1-u2-l1'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const total = rng.int(5, 8);
        const targetType = rng.pick(SOLID_TYPES);
        const objs = [];
        for (let i = 0; i < total; i++) {
          objs.push(rng.pick(ALL_EVERYDAY_OBJS));
        }
        if (countBySolid(objs)[targetType] === 0) {
          objs[rng.int(0, total - 1)] = rng.pick(OBJS_BY_TYPE[targetType]);
        }
        const counts = countBySolid(objs);
        const ans = counts[targetType];
        const tName = shapeName(targetType);
        return {
          fp: 'u11_2_l1_csg_' + targetType + '_' + objs.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l1',
          sourceTag: '교과서 개념',
          prompt: '다음 물건 중에서 <b>' + tName + '</b>은 모두 몇 개인가요?',
          speechText: '다음 물건 중에서 ' + tName + '은 모두 몇 개인가요?',
          visual: { type: 'solid-shapes', items: makeSolidItems(objs, false), size: 'sm' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            '물건을 하나씩 보면서 ' + tName + '인지 확인해요.',
            tName + '인 물건에 동그라미 표시를 하며 세어 보세요.',
            tName + '은 모두 ' + ans + '개예요!'
          ],
          explanation: '각 물건의 모양을 살펴보면 ' + tName + '은 모두 ' + ans + '개입니다.',
          parentTip: '같은 모양의 물건이라도 크기나 색깔이 다를 수 있음을 알려 주세요.'
        };
      }
    },
    {
      id: 'u11_2_lv2_same_shape_pair',
      lessonIds: ['1-1-u2-l1'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const targetType = rng.pick(SOLID_TYPES);
        const basePool = OBJS_BY_TYPE[targetType];
        const pickedPair = rng.sample(basePool, 2);
        const baseObj = pickedPair[0];
        const matchObj = pickedPair[1];
        const otherTypes = SOLID_TYPES.filter(function (t) { return t !== targetType; });
        const d1 = rng.pick(OBJS_BY_TYPE[otherTypes[0]]);
        const d2 = rng.pick(OBJS_BY_TYPE[otherTypes[1]]);
        let d3 = rng.pick(OBJS_BY_TYPE[rng.pick(otherTypes)]);
        while (d3 === d1 || d3 === d2) {
          d3 = rng.pick(OBJS_BY_TYPE[rng.pick(otherTypes)]);
        }
        const objs = rng.shuffle([matchObj, d1, d2, d3]);
        const ansIdx = objs.findIndex(function (o) { return SOLID_OF[o] === targetType; });
        const ans = NUM_LABELS[ansIdx];
        const baseName = objName(baseObj);
        return {
          fp: 'u11_2_l1_ssp_' + baseObj + '_' + objs.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l1',
          sourceTag: '수학익힘 유형',
          prompt: '다음 중에서 <b>' + baseName + '</b>' + ko.j(baseName, '과/와') + ' 같은 모양의 물건은 어느 것인가요?',
          speechText: '다음 중에서 ' + baseName + ko.j(baseName, '과/와') + ' 같은 모양의 물건은 어느 것인가요?',
          visual: { type: 'solid-shapes', items: makeSolidItems(objs, true) },
          inputType: 'choice',
          choices: NUM_LABELS.slice(),
          answer: ans,
          answerDisplay: ans + ' (' + objName(matchObj) + ')',
          hints: [
            baseName + ko.j(baseName, '은/는') + ' 먼저 어떤 모양인지 떠올려 보세요.',
            baseName + ko.j(baseName, '은/는') + ' ' + shapeName(targetType) + '이에요.',
            shapeName(targetType) + '인 ' + objName(matchObj) + '은 ' + ans + '이에요!'
          ],
          explanation: baseName + ko.j(baseName, '과/와') + ' ' + objName(matchObj) + ko.j(objName(matchObj), '은/는') + ' 모두 ' + shapeName(targetType) + '입니다.',
          parentTip: '기준 물건의 모양(상자·둥근기둥·공)을 먼저 말로 정한 뒤 보기를 하나씩 확인하게 해 보세요.'
        };
      }
    },
    {
      id: 'u11_2_lv2_odd_one_out',
      lessonIds: ['1-1-u2-l1'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const majorType = rng.pick(SOLID_TYPES);
        const minorType = rng.pick(SOLID_TYPES.filter(function (t) { return t !== majorType; }));
        const majorObjs = rng.sample(OBJS_BY_TYPE[majorType], 3);
        const minorObj = rng.pick(OBJS_BY_TYPE[minorType]);
        const objs = rng.shuffle(majorObjs.concat([minorObj]));
        const ansIdx = objs.findIndex(function (o) { return SOLID_OF[o] === minorType; });
        const ans = NUM_LABELS[ansIdx];
        return {
          fp: 'u11_2_l1_ooo_' + majorType + '_' + objs.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l1',
          sourceTag: '수학익힘 유형',
          prompt: '나머지 셋과 <b>모양이 다른 하나</b>는 어느 것인가요?',
          speechText: '나머지 셋과 모양이 다른 하나는 어느 것인가요?',
          visual: { type: 'solid-shapes', items: makeSolidItems(objs, true) },
          inputType: 'choice',
          choices: NUM_LABELS.slice(),
          answer: ans,
          answerDisplay: ans + ' (' + objName(minorObj) + ')',
          hints: [
            '네 물건이 각각 어떤 모양인지 생각해 보세요.',
            '세 물건은 ' + shapeName(majorType) + '이에요.',
            objName(minorObj) + '만 ' + shapeName(minorType) + '이므로 ' + ans + '이에요!'
          ],
          explanation: '세 물건은 모두 ' + shapeName(majorType) + '이고, ' + ans + ' ' + objName(minorObj) + '만 ' + shapeName(minorType) + '입니다.',
          parentTip: '같은 모양끼리 묶어 보고 남는 하나를 찾는 연습은 분류의 기초가 됩니다.'
        };
      }
    },
    {
      id: 'u11_2_lv2_count_diff_shapes',
      lessonIds: ['1-1-u2-l1'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const pair = rng.sample(SOLID_TYPES, 2);
        const typeA = pair[0];
        const typeB = pair[1];
        const cntA = rng.int(3, 5);
        const cntB = rng.int(1, cntA - 1);
        const objs = [];
        for (let i = 0; i < cntA; i++) objs.push(rng.pick(OBJS_BY_TYPE[typeA]));
        for (let j = 0; j < cntB; j++) objs.push(rng.pick(OBJS_BY_TYPE[typeB]));
        const thirdType = SOLID_TYPES.filter(function (t) { return t !== typeA && t !== typeB; })[0];
        if (cntA + cntB < 7 && rng.bool()) objs.push(rng.pick(OBJS_BY_TYPE[thirdType]));
        const shuffled = rng.shuffle(objs);
        const counts = countBySolid(shuffled);
        const ans = counts[typeA] - counts[typeB];
        const nameA = shapeName(typeA);
        const nameB = shapeName(typeB);
        return {
          fp: 'u11_2_l1_cds_' + typeA + '_' + typeB + '_' + shuffled.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l1',
          sourceTag: '수학익힘 유형',
          prompt: '<b>' + nameA + '</b>은 <b>' + nameB + '</b>보다 몇 개 더 많나요?',
          speechText: nameA + '은 ' + nameB + '보다 몇 개 더 많나요?',
          visual: { type: 'solid-shapes', items: makeSolidItems(shuffled, false), size: 'sm' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            nameA + '과 ' + nameB + '의 개수를 각각 세어 보세요.',
            nameA + '은 ' + counts[typeA] + '개, ' + nameB + '은 ' + counts[typeB] + '개예요.',
            '일대일로 짝을 지어 보면 ' + ans + '개 남아요!'
          ],
          explanation: nameA + '은 ' + counts[typeA] + '개, ' + nameB + '은 ' + counts[typeB] + '개이므로 ' + ans + '개 더 많습니다.',
          parentTip: '모양별로 개수를 먼저 적은 뒤 짝을 지어 남는 개수를 세어 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_2_lv3_classify_not_shape',
      lessonIds: ['1-1-u2-l1'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const total = rng.int(6, 8);
        const exclType = rng.pick(SOLID_TYPES);
        const objs = [];
        for (let i = 0; i < total; i++) {
          objs.push(rng.pick(ALL_EVERYDAY_OBJS));
        }
        const counts = countBySolid(objs);
        if (counts[exclType] === 0) objs[0] = rng.pick(OBJS_BY_TYPE[exclType]);
        const finalCounts = countBySolid(objs);
        const ans = total - finalCounts[exclType];
        const exclName = shapeName(exclType);
        return {
          fp: 'u11_2_l1_cns_' + exclType + '_' + objs.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l1',
          sourceTag: '응용',
          prompt: '다음 물건 중에서 <b>' + exclName + '이 아닌 것</b>은 모두 몇 개인가요?',
          speechText: '다음 물건 중에서 ' + exclName + '이 아닌 것은 모두 몇 개인가요?',
          visual: { type: 'solid-shapes', items: makeSolidItems(objs, false), size: 'sm' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            exclName + '이 아닌 물건만 하나씩 짚으며 세어 보세요.',
            '전체 ' + total + '개 중에서 ' + exclName + ' ' + finalCounts[exclType] + '개를 빼고 세어요.',
            '모두 ' + ans + '개예요!'
          ],
          explanation: '그림에서 ' + exclName + '을 제외하고 세면 모두 ' + ans + '개입니다.',
          parentTip: '‘~이 아닌 것’을 찾을 때는 해당하지 않는 물건에 동그라미 치며 세어 보게 하세요.'
        };
      }
    },

    /* ======================== 2차시: 여러 가지 모양을 알아볼까요 ======================== */
    {
      id: 'u11_2_lv1_flat_or_round_obj',
      lessonIds: ['1-1-u2-l2'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const mode = rng.pick(['no_flat', 'only_flat', 'both_flat_round']);
        let targetType, promptText, hint2, expText;
        if (mode === 'no_flat') {
          targetType = 'sphere';
          promptText = '다음 중 <b>평평한 부분이 없는</b> 물건은 어느 것인가요?';
          hint2 = '어느 쪽으로 굴려도 평평한 면이 없는 공 모양을 찾으세요.';
          expText = '공 모양은 둥근 부분만 있고 평평한 부분이 없습니다.';
        } else if (mode === 'only_flat') {
          targetType = 'box';
          promptText = '다음 중 <b>둥근 부분이 없고 평평한 부분만 있는</b> 물건은 어느 것인가요?';
          hint2 = '상자 모양은 평평한 부분으로만 이루어져 있어요.';
          expText = '상자 모양은 평평한 부분만 있고 둥근 부분이 없습니다.';
        } else {
          targetType = 'cylinder';
          promptText = '다음 중 <b>평평한 부분과 둥근 부분이 모두 있는</b> 물건은 어느 것인가요?';
          hint2 = '위아래는 평평하고 옆은 둥근 둥근기둥 모양을 찾으세요.';
          expText = '둥근기둥 모양은 평평한 부분과 둥근 부분이 모두 있습니다.';
        }
        const otherTypes = SOLID_TYPES.filter(function (t) { return t !== targetType; });
        const targetObj = rng.pick(OBJS_BY_TYPE[targetType]);
        const d1 = rng.pick(OBJS_BY_TYPE[otherTypes[0]]);
        const d2 = rng.pick(OBJS_BY_TYPE[otherTypes[1]]);
        let d3 = rng.pick(OBJS_BY_TYPE[rng.pick(otherTypes)]);
        while (d3 === d1 || d3 === d2) d3 = rng.pick(OBJS_BY_TYPE[rng.pick(otherTypes)]);
        const objs = rng.shuffle([targetObj, d1, d2, d3]);
        const ansIdx = objs.findIndex(function (o) { return SOLID_OF[o] === targetType; });
        const ans = NUM_LABELS[ansIdx];
        return {
          fp: 'u11_2_l2_fr_' + mode + '_' + objs.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l2',
          sourceTag: '교과서 개념',
          prompt: promptText,
          speechText: promptText.replace(/<[^>]+>/g, ''),
          visual: { type: 'solid-shapes', items: makeSolidItems(objs, true) },
          inputType: 'choice',
          choices: NUM_LABELS.slice(),
          answer: ans,
          answerDisplay: ans + ' (' + objName(targetObj) + ')',
          hints: [
            '물건을 손으로 만졌을 때 평평한 곳과 둥근 곳을 떠올려 보세요.',
            hint2,
            objName(targetObj) + '이(가) 알맞으므로 ' + ans + '이에요!'
          ],
          explanation: expText + ' 따라서 ' + ans + ' ' + objName(targetObj) + '입니다.',
          parentTip: '세 모양의 가장 큰 차이인 평평한 부분과 둥근 부분의 유무를 짝지어 기억하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_lv1_stack_or_roll',
      lessonIds: ['1-1-u2-l2'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const mode = rng.pick(['roll_all_ways', 'hard_to_stack', 'no_roll_stack']);
        let targetType, promptText, hint2, expText;
        if (mode === 'roll_all_ways') {
          targetType = 'sphere';
          promptText = '다음 중 <b>어느 방향으로나 잘 굴러가는</b> 물건은 어느 것인가요?';
          hint2 = '어느 쪽으로 밀어도 잘 굴러가는 것은 공 모양이에요.';
          expText = '공 모양은 어느 방향으로나 잘 굴러갑니다.';
        } else if (mode === 'hard_to_stack') {
          targetType = 'sphere';
          promptText = '다음 중 <b>위로 높이 쌓기 가장 어려운</b> 물건은 어느 것인가요?';
          hint2 = '평평한 부분이 없으면 위에 다른 물건을 올려놓기 어려워요.';
          expText = '공 모양은 평평한 부분이 없어 높이 쌓기 어렵습니다.';
        } else {
          targetType = 'box';
          promptText = '다음 중 <b>잘 굴러가지 않지만 튼튼하게 쌓기 좋은</b> 물건은 어느 것인가요?';
          hint2 = '평평한 부분만 있는 상자 모양을 찾아보세요.';
          expText = '상자 모양은 평평한 부분만 있어 굴러가지 않고 쌓기 좋습니다.';
        }
        const otherTypes = SOLID_TYPES.filter(function (t) { return t !== targetType; });
        const targetObj = rng.pick(OBJS_BY_TYPE[targetType]);
        const d1 = rng.pick(OBJS_BY_TYPE[otherTypes[0]]);
        const d2 = rng.pick(OBJS_BY_TYPE[otherTypes[1]]);
        let d3 = rng.pick(OBJS_BY_TYPE[rng.pick(otherTypes)]);
        while (d3 === d1 || d3 === d2) d3 = rng.pick(OBJS_BY_TYPE[rng.pick(otherTypes)]);
        const objs = rng.shuffle([targetObj, d1, d2, d3]);
        const ansIdx = objs.findIndex(function (o) { return SOLID_OF[o] === targetType; });
        const ans = NUM_LABELS[ansIdx];
        return {
          fp: 'u11_2_l2_sr_' + mode + '_' + objs.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l2',
          sourceTag: '교과서 개념',
          prompt: promptText,
          speechText: promptText.replace(/<[^>]+>/g, ''),
          visual: { type: 'solid-shapes', items: makeSolidItems(objs, true) },
          inputType: 'choice',
          choices: NUM_LABELS.slice(),
          answer: ans,
          answerDisplay: ans + ' (' + objName(targetObj) + ')',
          hints: [
            '바닥에 놓고 밀거나 위로 쌓는 모습을 상상해 보세요.',
            hint2,
            ans + ' ' + objName(targetObj) + '이(가) 알맞은 물건이에요!'
          ],
          explanation: expText + ' 정답은 ' + ans + '입니다.',
          parentTip: '직접 물건을 굴려 보거나 쌓아 보는 놀이를 하면 특징을 훨씬 쉽게 이해할 수 있어요.'
        };
      }
    },
    {
      id: 'u11_2_lv2_shape_feature_choice',
      lessonIds: ['1-1-u2-l2'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const type = rng.pick(SOLID_TYPES);
        const features = {
          box: '평평한 부분만 있어서 잘 굴러가지 않아요.',
          cylinder: '평평한 부분과 둥근 부분이 모두 있어요.',
          sphere: '둥근 부분만 있어서 어느 방향으로나 잘 굴러가요.'
        };
        const wrongExtra = '뾰족한 부분만 있고 평평한 부분이 없어요.';
        const ans = features[type];
        const choices = uniqueChoices(rng, ans, [features.box, features.cylinder, features.sphere, wrongExtra]);
        const tName = shapeName(type);
        return {
          fp: 'u11_2_l2_sfc_' + type + '_' + choices.join('|'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l2',
          sourceTag: '수학익힘 유형',
          prompt: '그림과 같은 <b>' + tName + '</b>에 대한 설명으로 알맞은 것은 어느 것인가요?',
          speechText: '그림과 같은 ' + tName + '에 대한 설명으로 알맞은 것은 어느 것인가요?',
          visual: { type: 'solid-shapes', items: [{ obj: type }], size: 'lg' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            tName + '의 평평한 부분과 둥근 부분을 살펴보세요.',
            '잘 굴러가는지, 쌓을 수 있는지 함께 생각해 보세요.',
            '정답은 "' + ans + '"이에요!'
          ],
          explanation: tName + '은 ' + ans,
          parentTip: '모양의 이름과 특징을 문장으로 설명해 보도록 하면 개념이 오래 남습니다.'
        };
      }
    },
    {
      id: 'u11_2_lv2_mystery_box_clue',
      lessonIds: ['1-1-u2-l2'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const type = rng.pick(SOLID_TYPES);
        const clueSets = {
          box: [
            ['손으로 만져 보니 뾰족한 부분이 있어요.', '둥근 부분이 전혀 없어요.'],
            ['어느 쪽으로 놓아도 잘 굴러가지 않아요.', '평평한 부분만 있어요.']
          ],
          cylinder: [
            ['위와 아래는 평평해서 세워 쌓을 수 있어요.', '옆으로 눕히면 한쪽으로 잘 굴러가요.'],
            ['평평한 부분도 있고 둥근 부분도 있어요.', '세우면 굴러가지 않고 눕히면 굴러가요.']
          ],
          sphere: [
            ['만져 보니 평평한 부분이 하나도 없어요.', '바닥에 놓으면 어느 방향으로나 잘 굴러가요.'],
            ['둥근 부분만 있어서 높이 쌓기 어려워요.', '뾰족한 부분도 없어요.']
          ]
        };
        const clues = rng.pick(clueSets[type]);
        const ans = shapeName(type);
        const choices = rng.shuffle(['상자 모양', '둥근기둥 모양', '공 모양']);
        return {
          fp: 'u11_2_l2_mbc_' + type + '_' + name + '_' + clues[0],
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l2',
          sourceTag: '수학익힘 유형',
          prompt: name + ko.j(name, '이가/가') + ' 비밀 상자 속 물건을 손으로 만져 보고 설명했습니다. 어떤 모양일까요?',
          speechText: name + ko.j(name, '이가/가') + ' 비밀 상자 속 물건을 손으로 만져 보고 설명했습니다. 어떤 모양일까요?',
          visual: { type: 'clue-box', title: name + '의 설명', clues: clues },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '평평한 부분과 둥근 부분이 있는지 확인해 보세요.',
            '설명을 보면 ' + ans + '의 특징과 같아요.',
            '정답은 ' + ans + '이에요!'
          ],
          explanation: clues.join(' ') + ' 이 특징을 가진 모양은 ' + ans + '입니다.',
          parentTip: '보이지 않는 상자 안에 물건을 넣고 만져서 맞히는 놀이를 해 보면 아주 재미있어합니다.'
        };
      }
    },
    {
      id: 'u11_2_lv2_count_can_roll',
      lessonIds: ['1-1-u2-l2'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const mode = rng.pick(['can_roll', 'can_stack']);
        const total = rng.int(5, 8);
        const objs = [];
        for (let i = 0; i < total; i++) objs.push(rng.pick(ALL_EVERYDAY_OBJS));
        const counts = countBySolid(objs);
        let ans, promptText, hint2, expText;
        if (mode === 'can_roll') {
          ans = counts.cylinder + counts.sphere;
          promptText = '다음 물건 중에서 <b>굴릴 수 있는 물건</b>(둥근기둥 모양 또는 공 모양)은 모두 몇 개인가요?';
          hint2 = '둥근기둥 모양 ' + counts.cylinder + '개와 공 모양 ' + counts.sphere + '개를 함께 세어 보세요.';
          expText = '둥근 부분이 있는 둥근기둥 모양(' + counts.cylinder + '개)과 공 모양(' + counts.sphere + '개)을 모두 세면 ' + ans + '개입니다.';
        } else {
          ans = counts.box + counts.cylinder;
          promptText = '다음 물건 중에서 <b>평평한 부분이 있어 쌓을 수 있는 물건</b>은 모두 몇 개인가요?';
          hint2 = '상자 모양 ' + counts.box + '개와 둥근기둥 모양 ' + counts.cylinder + '개를 함께 세어 보세요.';
          expText = '평평한 부분이 있는 상자 모양(' + counts.box + '개)과 둥근기둥 모양(' + counts.cylinder + '개)을 모두 세면 ' + ans + '개입니다.';
        }
        return {
          fp: 'u11_2_l2_ccr_' + mode + '_' + objs.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l2',
          sourceTag: '수학익힘 유형',
          prompt: promptText,
          speechText: promptText.replace(/<[^>]+>/g, ''),
          visual: { type: 'solid-shapes', items: makeSolidItems(objs, false), size: 'sm' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            '물건마다 둥근 부분이나 평평한 부분이 있는지 살펴보세요.',
            hint2,
            '모두 ' + ans + '개예요!'
          ],
          explanation: expText,
          parentTip: '둥근기둥 모양은 평평한 부분과 둥근 부분을 모두 가지고 있어 쌓기와 굴리기가 다 된다는 점이 핵심입니다.'
        };
      }
    },
    {
      id: 'u11_2_lv3_playground_situation',
      lessonIds: ['1-1-u2-l2'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const mode = rng.pick(['tower_bottom', 'bowling', 'bridge_pillar']);
        let clues, targetType, hint1, expText;
        if (mode === 'tower_bottom') {
          targetType = 'box';
          clues = ['높은 탑을 쌓으려고 합니다.', '맨 아래에서 흔들리지 않고 튼튼하게 받쳐 주어야 합니다.', '어느 쪽으로도 굴러가면 안 됩니다.'];
          hint1 = '굴러가지 않고 평평한 부분만 있는 모양을 찾으세요.';
          expText = '상자 모양은 굴러가지 않고 평평해서 탑의 맨 아래에 놓기 좋습니다.';
        } else if (mode === 'bowling') {
          targetType = 'sphere';
          clues = ['멀리 있는 핀을 쓰러뜨리는 공 굴리기 놀이를 합니다.', '어느 방향으로 굴려도 매끄럽게 잘 굴러가야 합니다.'];
          hint1 = '어느 방향으로나 잘 굴러가는 모양을 찾으세요.';
          expText = '공 모양은 둥근 부분만 있어서 어느 방향으로나 잘 굴러갑니다.';
        } else {
          targetType = 'cylinder';
          clues = ['세워 놓으면 기둥처럼 쌓을 수 있어요.', '놀이가 끝나면 옆으로 눕혀서 데굴데굴 굴려 옮길 수 있어요.'];
          hint1 = '세우면 쌓고, 눕히면 굴릴 수 있는 모양을 찾으세요.';
          expText = '둥근기둥 모양은 세워서 쌓을 수도 있고, 눕혀서 굴릴 수도 있습니다.';
        }
        const otherTypes = SOLID_TYPES.filter(function (t) { return t !== targetType; });
        const targetObj = rng.pick(OBJS_BY_TYPE[targetType]);
        const d1 = rng.pick(OBJS_BY_TYPE[otherTypes[0]]);
        const d2 = rng.pick(OBJS_BY_TYPE[otherTypes[1]]);
        let d3 = rng.pick(OBJS_BY_TYPE[rng.pick(otherTypes)]);
        while (d3 === d1 || d3 === d2) d3 = rng.pick(OBJS_BY_TYPE[rng.pick(otherTypes)]);
        const objs = rng.shuffle([targetObj, d1, d2, d3]);
        const ansIdx = objs.findIndex(function (o) { return SOLID_OF[o] === targetType; });
        const ans = NUM_LABELS[ansIdx];
        return {
          fp: 'u11_2_l2_ps_' + mode + '_' + name + '_' + objs.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l2',
          sourceTag: '응용',
          prompt: name + ko.j(name, '이가/가') + ' 말한 놀이에 가장 알맞은 물건은 어느 것인가요?<br>💬 “' + clues.join(' ') + '”',
          speechText: name + ko.j(name, '이가/가') + ' 말한 놀이에 가장 알맞은 물건은 어느 것인가요? ' + clues.join(' '),
          visual: { type: 'solid-shapes', items: makeSolidItems(objs, true) },
          inputType: 'choice',
          choices: NUM_LABELS.slice(),
          answer: ans,
          answerDisplay: ans + ' (' + objName(targetObj) + ')',
          hints: [
            clues.join(' '),
            hint1,
            shapeName(targetType) + '인 ' + ans + ' ' + objName(targetObj) + '이에요!'
          ],
          explanation: clues.join(' ') + ' ' + expText + ' 따라서 ' + ans + '입니다.',
          parentTip: '일상생활의 놀이 상황에서 모양의 성질을 연결해 생각해 보도록 이끌어 주세요.'
        };
      }
    },
    {
      id: 'u11_2_lv4_feature_deduction',
      lessonIds: ['1-1-u2-l2'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const mode = rng.int(0, 2);
        const type = SOLID_TYPES[mode];
        const cluesByType = {
          box: [
            '굴러가지 않는 모양입니다.',
            '뾰족한 부분이 있습니다.',
            '둥근 부분이 하나도 없습니다.'
          ],
          cylinder: [
            '평평한 부분이 있어서 위로 쌓을 수 있습니다.',
            '하지만 상자 모양은 아닙니다.',
            '눕히면 잘 굴러갑니다.'
          ],
          sphere: [
            '둥근 부분이 있습니다.',
            '하지만 세워서 쌓을 수는 없습니다.',
            '어느 방향으로나 잘 굴러갑니다.'
          ]
        };
        const extraNames = {
          box: '쌓기 블록',
          cylinder: '휴지심',
          sphere: '농구공'
        };
        const ans = shapeName(type) + ' (' + extraNames[type] + ')';
        const choices = rng.shuffle([
          '상자 모양 (쌓기 블록)',
          '둥근기둥 모양 (휴지심)',
          '공 모양 (농구공)'
        ]);
        return {
          fp: 'u11_2_l2_fd_' + mode + '_' + choices.join('|'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l2',
          sourceTag: '★심화',
          prompt: '다음 조건을 모두 만족하는 모양과 물건을 바르게 짝지은 것은 어느 것인가요?',
          speechText: '다음 조건을 모두 만족하는 모양과 물건을 바르게 짝지은 것은 어느 것인가요?',
          visual: { type: 'clue-box', title: '모양 찾기 조건', clues: cluesByType[type] },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '조건을 하나씩 읽으며 맞지 않는 모양을 지워 보세요.',
            '모양이 ' + shapeName(type) + '임을 먼저 찾아요.',
            shapeName(type) + '과 물건 ' + extraNames[type] + '을 짝지은 "' + ans + '"이에요!'
          ],
          explanation: '세 가지 조건을 모두 만족하는 모양은 ' + shapeName(type) + '이고, ' + extraNames[type] + '이(가) 이에 해당합니다.',
          parentTip: '‘하지만 ~은 아닙니다’ 같은 부정 조건을 꼼꼼히 읽고 하나씩 제외하는 연습을 해 보세요.'
        };
      }
    }
  ];

  /* ======================== 3차시: 여러 가지 모양으로 만들어 볼까요 ======================== */
  templates.push(
    {
      id: 'u11_2_lv1_model_count_one',
      lessonIds: ['1-1-u2-l3'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const targetType = rng.pick(SOLID_TYPES);
        const total = rng.int(5, 8);
        const modelItems = [];
        for (let i = 0; i < total; i++) {
          modelItems.push(rng.pick(['box', 'cube', 'cylinder', 'can', 'sphere', 'ball']));
        }
        const counts = countBySolid(modelItems);
        if (counts[targetType] === 0) {
          modelItems[rng.int(0, total - 1)] = targetType;
        }
        const finalCounts = countBySolid(modelItems);
        const ans = finalCounts[targetType];
        const tName = shapeName(targetType);
        const toy = rng.pick(['로봇', '성', '기차', '집', '자동차']);
        return {
          fp: 'u11_2_l3_mco_v2_' + targetType + '_' + modelItems.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l3',
          sourceTag: '교과서 개념',
          prompt: name + ko.j(name, '이가/가') + ' ' + toy + ko.j(toy, '을/를') + ' 만들려고 준비한 모양들입니다. 준비한 <b>' + tName + '</b>은 모두 몇 개인가요?',
          speechText: name + ko.j(name, '이가/가') + ' 준비한 ' + tName + '은 모두 몇 개인가요?',
          visual: { type: 'solid-shapes', items: makeSolidItems(modelItems, false), size: 'sm' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            '그림의 모양을 하나씩 보며 ' + tName + '을 찾아보세요.',
            '크기나 무늬가 달라도 ' + tName + '이면 모두 세어야 해요.',
            tName + '은 모두 ' + ans + '개예요!'
          ],
          explanation: '준비한 모양 중에서 ' + tName + '을 하나씩 세어 보면 모두 ' + ans + '개입니다.',
          parentTip: '블록 놀이를 하기 전에 각 모양을 몇 개씩 준비했는지 함께 세어 보세요.'
        };
      }
    },
    {
      id: 'u11_2_lv1_model_most_used',
      lessonIds: ['1-1-u2-l3'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const majorType = rng.pick(SOLID_TYPES);
        const others = SOLID_TYPES.filter(function (t) { return t !== majorType; });
        const cMajor = rng.int(3, 4);
        const c1 = rng.int(1, cMajor - 1);
        const c2 = rng.int(1, cMajor - 1);
        const objs = [];
        for (let i = 0; i < cMajor; i++) objs.push(rng.pick([majorType].concat(OBJS_BY_TYPE[majorType])));
        for (let j = 0; j < c1; j++) objs.push(rng.pick([others[0]].concat(OBJS_BY_TYPE[others[0]])));
        for (let k = 0; k < c2; k++) objs.push(rng.pick([others[1]].concat(OBJS_BY_TYPE[others[1]])));
        const shuffled = rng.shuffle(objs);
        const counts = countBySolid(shuffled);
        const ans = shapeName(majorType);
        const choices = rng.shuffle(['상자 모양', '둥근기둥 모양', '공 모양']);
        return {
          fp: 'u11_2_l3_mmu_v2_' + majorType + '_' + shuffled.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l3',
          sourceTag: '교과서 개념',
          prompt: '작품을 만들기 위해 준비한 모양들입니다. <b>가장 많이 준비한 모양</b>은 무엇인가요?',
          speechText: '작품을 만들기 위해 준비한 모양들 중에서 가장 많이 준비한 모양은 무엇인가요?',
          visual: { type: 'solid-shapes', items: makeSolidItems(shuffled, false), size: 'sm' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '상자 모양, 둥근기둥 모양, 공 모양이 각각 몇 개인지 세어 보세요.',
            '상자 ' + counts.box + '개, 둥근기둥 ' + counts.cylinder + '개, 공 ' + counts.sphere + '개예요.',
            '가장 수가 큰 ' + ans + '이 정답이에요!'
          ],
          explanation: '상자 모양 ' + counts.box + '개, 둥근기둥 모양 ' + counts.cylinder + '개, 공 모양 ' + counts.sphere + '개이므로 가장 많이 준비한 모양은 ' + ans + '입니다.',
          parentTip: '세 종류의 개수를 각각 적어 놓고 비교하면 실수를 줄일 수 있습니다.'
        };
      }
    },
    {
      id: 'u11_2_lv2_model_unused_shape',
      lessonIds: ['1-1-u2-l3'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const missingType = rng.pick(SOLID_TYPES);
        const usedTypes = SOLID_TYPES.filter(function (t) { return t !== missingType; });
        const c1 = rng.int(2, 3);
        const c2 = rng.int(2, 3);
        const objs = [];
        for (let i = 0; i < c1; i++) objs.push(rng.pick(OBJS_BY_TYPE[usedTypes[0]]));
        for (let j = 0; j < c2; j++) objs.push(rng.pick(OBJS_BY_TYPE[usedTypes[1]]));
        const shuffled = rng.shuffle(objs);
        const ans = shapeName(missingType);
        const choices = rng.shuffle(['상자 모양', '둥근기둥 모양', '공 모양']);
        const toy = rng.pick(['로봇', '동물', '우주선', '성']);
        return {
          fp: 'u11_2_l3_mus_v2_' + missingType + '_' + shuffled.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l3',
          sourceTag: '수학익힘 유형',
          prompt: toy + ko.j(toy, '을/를') + ' 만들려고 준비한 모양들입니다. <b>준비하지 않은 모양</b>은 무엇인가요?',
          speechText: toy + ko.j(toy, '을/를') + ' 만들려고 준비한 모양들 중에서 준비하지 않은 모양은 무엇인가요?',
          visual: { type: 'solid-shapes', items: makeSolidItems(shuffled, false), size: 'sm' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '상자 모양, 둥근기둥 모양, 공 모양 중 없는 것을 찾아요.',
            shapeName(usedTypes[0]) + '과 ' + shapeName(usedTypes[1]) + '은 준비했어요.',
            '준비하지 않은 모양은 ' + ans + '이에요!'
          ],
          explanation: shapeName(usedTypes[0]) + '과 ' + shapeName(usedTypes[1]) + '만 준비했으므로 준비하지 않은 모양은 ' + ans + '입니다.',
          parentTip: '없는 모양을 찾을 때는 세 가지 모양 이름을 차례로 짚어 가며 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_lv2_model_total_count',
      lessonIds: ['1-1-u2-l3'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const vals = distinctInts(rng, 3, 1, 8);
        const counts = { box: vals[0], cylinder: vals[1], sphere: vals[2] };
        const askMost = rng.bool();
        const targetVal = askMost ? Math.max.apply(null, vals) : Math.min.apply(null, vals);
        const targetType = SOLID_TYPES.find(function (t) { return counts[t] === targetVal; });
        const ans = shapeName(targetType);
        const choices = rng.shuffle(['상자 모양', '둥근기둥 모양', '공 모양']);
        return {
          fp: 'u11_2_l3_mtc_v2_' + vals.join('_') + '_' + (askMost ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l3',
          sourceTag: '수학익힘 유형',
          prompt: name + ko.j(name, '이가/가') + ' 작품을 만드는 데 사용한 모양의 수입니다. <b>가장 ' + (askMost ? '많이' : '적게') + ' 사용한 모양</b>은 무엇인가요?',
          speechText: name + ko.j(name, '이가/가') + ' 작품을 만드는 데 가장 ' + (askMost ? '많이' : '적게') + ' 사용한 모양은 무엇인가요?',
          visual: {
            type: 'info-table',
            headers: ['모양', '상자 모양', '둥근기둥 모양', '공 모양'],
            rows: [['사용한 수', counts.box + '개', counts.cylinder + '개', counts.sphere + '개']]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '표에서 세 가지 모양의 개수를 각각 읽어 보세요.',
            '상자 ' + counts.box + '개, 둥근기둥 ' + counts.cylinder + '개, 공 ' + counts.sphere + '개예요.',
            '수가 가장 ' + (askMost ? '큰' : '작은') + ' ' + ans + '이 정답이에요!'
          ],
          explanation: '상자 모양 ' + counts.box + '개, 둥근기둥 모양 ' + counts.cylinder + '개, 공 모양 ' + counts.sphere + '개이므로 가장 ' + (askMost ? '많이' : '적게') + ' 사용한 모양은 ' + ans + '입니다.',
          parentTip: '표를 읽고 세 수의 크기를 비교해 가장 많은 것과 가장 적은 것을 찾는 연습입니다.'
        };
      }
    },
    {
      id: 'u11_2_lv2_model_diff_count',
      lessonIds: ['1-1-u2-l3'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const pair = rng.sample(SOLID_TYPES, 2);
        const typeA = pair[0];
        const typeB = pair[1];
        const cA = rng.int(3, 5);
        const cB = rng.int(1, cA - 1);
        const objs = [];
        for (let i = 0; i < cA; i++) objs.push(typeA);
        for (let j = 0; j < cB; j++) objs.push(typeB);
        const shuffled = rng.shuffle(objs);
        const askMore = rng.bool();
        const ans = shapeName(askMore ? typeA : typeB);
        const nameA = shapeName(typeA);
        const nameB = shapeName(typeB);
        const choices = rng.shuffle([nameA, nameB, '수가 같다']);
        return {
          fp: 'u11_2_l3_mdc_v2_' + typeA + '_' + cA + '_' + typeB + '_' + cB + '_' + (askMore ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l3',
          sourceTag: '수학익힘 유형',
          prompt: '준비한 모양들 중에서 <b>' + nameA + '</b>과 <b>' + nameB + '</b> 중 수가 더 <b>' + (askMore ? '많은' : '적은') + '</b> 모양은 무엇인가요?',
          speechText: nameA + '과 ' + nameB + ' 중에서 수가 더 ' + (askMore ? '많은' : '적은') + ' 모양은 무엇인가요?',
          visual: { type: 'solid-shapes', items: makeSolidItems(shuffled, false), size: 'sm' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            nameA + '과 ' + nameB + '의 수를 각각 세어 보세요.',
            nameA + '은 ' + cA + '개, ' + nameB + '은 ' + cB + '개예요.',
            '수가 더 ' + (askMore ? '많은' : '적은') + ' 모양은 ' + ans + '이에요!'
          ],
          explanation: nameA + '은 ' + cA + '개, ' + nameB + '은 ' + cB + '개이므로 수가 더 ' + (askMore ? '많은' : '적은') + ' 모양은 ' + ans + '입니다.',
          parentTip: '두 모양의 개수를 각각 센 뒤 어느 쪽이 더 많은지 수의 크기로 비교해 보세요.'
        };
      }
    },
    {
      id: 'u11_2_lv3_model_two_students',
      lessonIds: ['1-1-u2-l3'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const pair = rng.sample(NAMES, 2);
        const n1 = pair[0];
        const n2 = pair[1];
        const targetType = rng.pick(SOLID_TYPES);
        const valsTarget = distinctInts(rng, 2, 1, 7);
        const map1 = { box: rng.int(1, 5), cylinder: rng.int(1, 5), sphere: rng.int(1, 5) };
        const map2 = { box: rng.int(1, 5), cylinder: rng.int(1, 5), sphere: rng.int(1, 5) };
        map1[targetType] = valsTarget[0];
        map2[targetType] = valsTarget[1];
        const askMore = rng.bool();
        const v1 = map1[targetType];
        const v2 = map2[targetType];
        const ans = askMore ? (v1 > v2 ? n1 : n2) : (v1 < v2 ? n1 : n2);
        const tName = shapeName(targetType);
        const choices = rng.shuffle([n1, n2, '둘 다 같다']);
        return {
          fp: 'u11_2_l3_mts_v2_' + targetType + '_' + v1 + '_' + v2 + '_' + (askMore ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l3',
          sourceTag: '응용',
          prompt: n1 + ko.j(n1, '과/와') + ' ' + n2 + ko.j(n2, '이가/가') + ' 만든 작품에 사용한 모양의 수입니다. <b>' + tName + '</b>을 더 <b>' + (askMore ? '많이' : '적게') + '</b> 사용한 친구는 누구인가요?',
          speechText: tName + '을 더 ' + (askMore ? '많이' : '적게') + ' 사용한 친구는 누구인가요?',
          visual: {
            type: 'info-table',
            headers: ['이름', '상자 모양', '둥근기둥 모양', '공 모양'],
            rows: [
              [n1, map1.box + '개', map1.cylinder + '개', map1.sphere + '개'],
              [n2, map2.box + '개', map2.cylinder + '개', map2.sphere + '개']
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '표에서 ' + tName + ' 칸만 찾아 두 친구의 수를 확인해요.',
            n1 + '는 ' + v1 + '개, ' + n2 + '는 ' + v2 + '개 사용했어요.',
            '더 ' + (askMore ? '많이' : '적게') + ' 사용한 친구는 ' + ans + '예요!'
          ],
          explanation: tName + '은 ' + n1 + '가 ' + v1 + '개, ' + n2 + '가 ' + v2 + '개 사용했으므로 더 ' + (askMore ? '많이' : '적게') + ' 사용한 친구는 ' + ans + '입니다.',
          parentTip: '표에서 묻는 모양의 세로줄만 짚어 두 수를 비교하는 연습입니다.'
        };
      }
    },
    {
      id: 'u11_2_lv4_model_reverse_count',
      lessonIds: ['1-1-u2-l3'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const total = rng.int(6, 9);
        const known1 = rng.int(1, total - 3);
        const known2 = rng.int(1, total - known1 - 1);
        const ans = total - known1 - known2;
        const types = rng.shuffle(SOLID_TYPES);
        const t1 = shapeName(types[0]);
        const t2 = shapeName(types[1]);
        const t3 = shapeName(types[2]);
        return {
          fp: 'u11_2_l3_mrc_' + total + '_' + known1 + '_' + known2 + '_' + types[2],
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l3',
          sourceTag: '★심화',
          prompt: name + ko.j(name, '이가/가') + ' 세 가지 모양을 <b>모두 ' + total + '개</b> 사용하여 성을 만들었습니다. <b>' + t3 + '</b>은 몇 개 사용했을까요?',
          speechText: '모두 ' + total + '개 사용하여 성을 만들었습니다. ' + t1 + ' ' + known1 + '개, ' + t2 + ' ' + known2 + '개라면 ' + t3 + '은 몇 개인가요?',
          visual: {
            type: 'clue-box',
            title: name + '의 모양 메모',
            clues: [
              '사용한 모양은 모두 <b>' + total + '개</b>입니다.',
              t1 + '은 <b>' + known1 + '개</b> 사용했습니다.',
              t2 + '은 <b>' + known2 + '개</b> 사용했습니다.'
            ]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            '전체 ' + total + '개에서 ' + t1 + ' ' + known1 + '개와 ' + t2 + ' ' + known2 + '개를 차례대로 덜어 내어 보세요.',
            known1 + '개와 ' + known2 + '개를 합치면 ' + (known1 + known2) + '개예요.',
            '남은 ' + t3 + '은 ' + ans + '개예요!'
          ],
          explanation: '전체 ' + total + '개 중 ' + t1 + ' ' + known1 + '개와 ' + t2 + ' ' + known2 + '개를 제외한 나머지가 ' + t3 + '이므로 ' + ans + '개입니다.',
          parentTip: '동그라미 ' + total + '개를 그린 뒤 알고 있는 두 모양의 개수만큼 지워서 남은 개수를 세어 보세요.'
        };
      }
    },

    /* ======================== 4차시: 모양 찾기 놀이를 해 볼까요 ======================== */
    {
      id: 'u11_2_lv1_pattern_next_icon',
      lessonIds: ['1-1-u2-l4'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const pair = rng.sample([
          { kind: 'block', name: '블록' },
          { kind: 'ball', name: '공' },
          { kind: 'cup', name: '컵' },
          { kind: 'car', name: '자동차' },
          { kind: 'star', name: '별' },
          { kind: 'cookie', name: '쿠키' }
        ], 3);
        const a = pair[0], b = pair[1], c = pair[2];
        const mode = rng.pick(['abab', 'aabaab']);
        const items = mode === 'abab'
          ? [a.kind, b.kind, a.kind, b.kind, a.kind, null]
          : [a.kind, a.kind, b.kind, a.kind, a.kind, null];
        const ans = b.name;
        const choices = rng.shuffle([a.name, b.name, c.name]);
        return {
          fp: 'u11_2_l4_pni_' + mode + '_' + a.kind + '_' + b.kind + '_' + c.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l4',
          sourceTag: '교과서 개념',
          prompt: '모양의 규칙을 찾아 <b>?</b> 자리에 알맞은 것을 고르세요.',
          speechText: '모양의 규칙을 찾아 빈칸에 알맞은 것을 고르세요.',
          visual: { type: 'icon-strip', items: items, fullWidth: true },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '처음부터 어떤 그림이 반복되는지 묶어 보세요.',
            mode === 'abab' ? a.name + '과 ' + b.name + '이 번갈아 나와요.' : a.name + ', ' + a.name + ', ' + b.name + ' 순서로 반복돼요.',
            '따라서 ? 자리에는 ' + ans + '이 와요!'
          ],
          explanation: (mode === 'abab' ? a.name + ' - ' + b.name : a.name + ' - ' + a.name + ' - ' + b.name) + ' 규칙이 반복되므로 빈칸에는 ' + ans + '이 알맞습니다.',
          parentTip: '소리 내어 리듬을 타며 읽어 보면 반복 규칙을 훨씬 쉽게 찾습니다.'
        };
      }
    },
    {
      id: 'u11_2_lv1_ordinal_shape',
      lessonIds: ['1-1-u2-l4'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const len = rng.int(5, 6);
        const objs = [];
        for (let i = 0; i < len; i++) objs.push(rng.pick(ORDINAL_SOLID_OBJS));
        const idx = rng.int(1, len - 1);
        const ordText = ko.ordinal(idx + 1);
        const targetObj = objs[idx];
        const ans = shapeName(SOLID_OF[targetObj]);
        const choices = rng.shuffle(['상자 모양', '둥근기둥 모양', '공 모양']);
        return {
          fp: 'u11_2_l4_os_' + idx + '_' + objs.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l4',
          sourceTag: '교과서 개념',
          prompt: '앞에서 <b>' + ordText + '</b>에 있는 물건은 어떤 모양인가요?',
          speechText: '앞에서 ' + ordText + '에 있는 물건은 어떤 모양인가요?',
          visual: { type: 'ordinal-line', items: objs, dir: 'left', mark: idx, fullWidth: true },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans + ' (' + objName(targetObj) + ')',
          hints: [
            '‘앞’ 쪽에서부터 첫째, 둘째… 차례로 세어 보세요.',
            '앞에서 ' + ordText + ' 물건은 ' + objName(targetObj) + '이에요.',
            objName(targetObj) + ko.j(objName(targetObj), '은/는') + ' ' + ans + '이에요!'
          ],
          explanation: '앞에서 ' + ordText + '에 있는 물건은 ' + objName(targetObj) + '이며, ' + ans + '입니다.',
          parentTip: '‘앞’ 표시가 있는 쪽부터 순서를 세도록 방향을 먼저 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_lv2_path_missing_shape',
      lessonIds: ['1-1-u2-l4'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const missingType = rng.pick(SOLID_TYPES);
        const presentTypes = SOLID_TYPES.filter(function (t) { return t !== missingType; });
        const count1 = rng.int(2, 3);
        const count2 = rng.int(2, 3);
        const objs = [];
        for (let i = 0; i < count1; i++) objs.push(rng.pick(ORDINAL_OBJS_BY_TYPE[presentTypes[0]]));
        for (let j = 0; j < count2; j++) objs.push(rng.pick(ORDINAL_OBJS_BY_TYPE[presentTypes[1]]));
        const shuffled = rng.shuffle(objs);
        const ans = shapeName(missingType);
        const choices = rng.shuffle(['상자 모양', '둥근기둥 모양', '공 모양']);
        const place = rng.pick(['교실', '도서관', '거실', '놀이터']);
        return {
          fp: 'u11_2_l4_pms_v2_' + missingType + '_' + place + '_' + shuffled.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l4',
          sourceTag: '수학익힘 유형',
          prompt: place + '에 줄지어 놓인 물건들을 앞에서부터 살펴보았습니다. 이 중에서 <b>찾을 수 없는 모양</b>은 무엇인가요?',
          speechText: place + '에 줄지어 놓인 물건들 중에서 찾을 수 없는 모양은 무엇인가요?',
          visual: { type: 'ordinal-line', items: shuffled, dir: 'left', endLabels: ['출발', '도착'], fullWidth: true },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '출발부터 도착까지 물건들이 각각 어떤 모양인지 살펴보세요.',
            shapeName(presentTypes[0]) + '과 ' + shapeName(presentTypes[1]) + ' 물건은 있어요.',
            '따라서 찾을 수 없는 모양은 ' + ans + '이에요!'
          ],
          explanation: '줄지어 놓인 물건 중에는 ' + shapeName(presentTypes[0]) + '과 ' + shapeName(presentTypes[1]) + '만 있고 ' + ans + '은 없습니다.',
          parentTip: '출발선부터 하나씩 짚으며 세 모양 중 빠진 것을 찾아보게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_lv2_classify_board_color',
      lessonIds: ['1-1-u2-l4'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const palette = [
          { color: '#EF4444', name: '빨간색' },
          { color: '#3B82F6', name: '파란색' },
          { color: '#EAB308', name: '노란색' }
        ];
        const target = rng.pick(palette);
        const shapes = ['star', 'heart', 'diamond'];
        const total = rng.int(6, 9);
        const items = [];
        let targetCnt = 0;
        for (let i = 0; i < total; i++) {
          const p = rng.pick(palette);
          if (p.color === target.color) targetCnt++;
          items.push({ shape: rng.pick(shapes), color: p.color });
        }
        if (targetCnt === 0) {
          items[0].color = target.color;
          targetCnt = 1;
        }
        return {
          fp: 'u11_2_l4_cbc_' + target.name + '_' + total + '_' + targetCnt + '_' + items.map(function (x) { return x.color[1]; }).join(''),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l4',
          sourceTag: '수학익힘 유형',
          prompt: '모양 조각을 <b>색깔</b>에 따라 분류하려고 합니다. <b>' + target.name + '</b> 조각은 모두 몇 개인가요?',
          speechText: '모양 조각을 색깔에 따라 분류하려고 합니다. ' + target.name + ' 조각은 모두 몇 개인가요?',
          visual: { type: 'classify-board', title: '색깔별 분류 판', items: items },
          inputType: 'keypad',
          answer: String(targetCnt),
          answerDisplay: targetCnt + '개',
          answerUnit: '개',
          hints: [
            '모양은 달라도 색깔이 ' + target.name + '인 것만 세어요.',
            '위에서부터 차례대로 ' + target.name + ' 조각을 짚어 보아요.',
            target.name + ' 조각은 모두 ' + targetCnt + '개예요!'
          ],
          explanation: '기준이 색깔이므로 모양에 상관없이 ' + target.name + ' 조각만 세면 모두 ' + targetCnt + '개입니다.',
          parentTip: '분류 기준(색깔)을 먼저 정하고 그 기준에 맞는 것만 세는 연습을 해 보세요.'
        };
      }
    },
    {
      id: 'u11_2_lv2_icon_strip_middle',
      lessonIds: ['1-1-u2-l4'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const pool = rng.sample([
          { kind: 'block', name: '블록' },
          { kind: 'ball', name: '공' },
          { kind: 'cup', name: '컵' },
          { kind: 'star', name: '별' },
          { kind: 'heart', name: '하트' },
          { kind: 'candy', name: '사탕' }
        ], 3);
        const a = pool[0], b = pool[1], c = pool[2];
        const seq = [a, b, c, a, b, c];
        const blankIdx = rng.int(1, 4);
        const items = seq.map(function (it, i) { return i === blankIdx ? null : it.kind; });
        const ans = seq[blankIdx].name;
        const choices = rng.shuffle([a.name, b.name, c.name]);
        return {
          fp: 'u11_2_l4_ism_' + blankIdx + '_' + a.kind + '_' + b.kind + '_' + c.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l4',
          sourceTag: '수학익힘 유형',
          prompt: '규칙을 찾아 <b>?</b> 자리에 알맞은 그림을 고르세요.',
          speechText: '규칙을 찾아 빈칸 자리에 알맞은 그림을 고르세요.',
          visual: { type: 'icon-strip', items: items, fullWidth: true },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '세 그림이 한 묶음이 되어 반복되고 있어요.',
            a.name + ', ' + b.name + ', ' + c.name + ' 순서로 반복되는 규칙이에요.',
            '? 자리는 ' + ans + '이에요!'
          ],
          explanation: a.name + ' - ' + b.name + ' - ' + c.name + ' 순서로 반복되므로 ? 자리에는 ' + ans + '이 들어갑니다.',
          parentTip: '빈칸이 가운데에 있을 때는 앞뒤의 묶음을 비교해서 규칙을 찾도록 도와주세요.'
        };
      }
    },
    {
      id: 'u11_2_lv3_ordinal_and_count',
      lessonIds: ['1-1-u2-l4'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const len = rng.int(6, 7);
        const objs = [];
        for (let i = 0; i < len; i++) objs.push(rng.pick(ORDINAL_SOLID_OBJS));
        const upto = rng.int(3, len - 1);
        const targetType = rng.pick(SOLID_TYPES);
        const sub = objs.slice(0, upto);
        const ans = countBySolid(sub)[targetType];
        const tName = shapeName(targetType);
        const ordText = ko.ordinal(upto);
        return {
          fp: 'u11_2_l4_oac_' + upto + '_' + targetType + '_' + objs.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l4',
          sourceTag: '응용',
          prompt: '앞에서부터 <b>' + ordText + '까지</b>의 물건 중에서 <b>' + tName + '</b>은 모두 몇 개인가요?',
          speechText: '앞에서부터 ' + ordText + '까지의 물건 중에서 ' + tName + '은 모두 몇 개인가요?',
          visual: { type: 'ordinal-line', items: objs, dir: 'left', fullWidth: true },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            '먼저 앞에서부터 ' + upto + '개만 선을 그어 나누어 보세요.',
            '앞쪽 ' + upto + '개 물건은 ' + sub.map(objName).join(', ') + '이에요.',
            '이 중에서 ' + tName + '은 ' + ans + '개예요!'
          ],
          explanation: '앞에서부터 ' + ordText + '까지의 ' + upto + '개 물건 중 ' + tName + '을 세면 ' + ans + '개입니다.',
          parentTip: '‘셋째’는 세 번째 하나만을 뜻하고, ‘셋째까지’는 첫째부터 셋째까지 모두를 뜻함을 구분해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_lv4_shape_sequence_rule',
      lessonIds: ['1-1-u2-l4'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const order = rng.shuffle(SOLID_TYPES);
        const clueVariants = {
          box: ['평평한 부분만 있는 모양', '잘 굴러가지 않고 튼튼하게 쌓기 좋은 모양'],
          cylinder: ['쌓을 수도 있고 눕히면 굴릴 수도 있는 모양', '평평한 부분과 둥근 부분이 모두 있는 모양'],
          sphere: ['어느 방향으로나 잘 굴러가는 모양', '평평한 부분 없이 둥근 부분만 있는 모양']
        };
        const cIdx0 = rng.int(0, 1);
        const cIdx1 = rng.int(0, 1);
        const cIdx2 = rng.int(0, 1);
        const ans = order.map(shapeName).join(' → ');
        const wrongs = [
          [order[0], order[2], order[1]].map(shapeName).join(' → '),
          [order[1], order[0], order[2]].map(shapeName).join(' → '),
          [order[2], order[1], order[0]].map(shapeName).join(' → ')
        ];
        const choices = uniqueChoices(rng, ans, wrongs);
        return {
          fp: 'u11_2_l4_ssr_' + order.join('_') + '_' + cIdx0 + cIdx1 + cIdx2,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l4',
          sourceTag: '★심화',
          prompt: '다음 순서대로 모양을 따라가며 보물을 찾으려고 합니다. 알맞은 순서는 어느 것인가요?',
          speechText: '설명하는 순서대로 모양을 따라갈 때 알맞은 순서는 어느 것인가요?',
          visual: {
            type: 'clue-box',
            title: '보물찾기 길 순서',
            clues: [
              '첫째: ' + clueVariants[order[0]][cIdx0],
              '둘째: ' + clueVariants[order[1]][cIdx1],
              '셋째: ' + clueVariants[order[2]][cIdx2]
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '첫째, 둘째, 셋째 설명이 각각 어떤 모양인지 먼저 정해요.',
            '첫째는 ' + shapeName(order[0]) + ', 둘째는 ' + shapeName(order[1]) + '이에요.',
            '순서대로 연결하면 "' + ans + '"이에요!'
          ],
          explanation: '첫째 ' + shapeName(order[0]) + ', 둘째 ' + shapeName(order[1]) + ', 셋째 ' + shapeName(order[2]) + ' 순서입니다.',
          parentTip: '조건을 순서대로 하나씩 번역해 모양 이름을 적어 두고 보기를 고르면 헷갈리지 않습니다.'
        };
      }
    },

    /* ======================== 5차시: 여러 가지 모양 문제를 해결해 볼까요 ======================== */
    {
      id: 'u11_2_lv1_count_objects_compare',
      lessonIds: ['1-1-u2-l5'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const cntBlock = rng.int(4, 8);
        const cntBall = rng.int(1, cntBlock - 1);
        const ans = cntBlock - cntBall;
        return {
          fp: 'u11_2_l5_coc_' + cntBlock + '_' + cntBall,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l5',
          sourceTag: '교과서 개념',
          prompt: '상자 모양 블록은 공 모양 공보다 <b>몇 개 더 많은가요</b>?',
          speechText: '상자 모양 블록은 공 모양 공보다 몇 개 더 많은가요?',
          visual: {
            type: 'count-objects',
            rows: [
              { kind: 'block', count: cntBlock },
              { kind: 'ball', count: cntBall }
            ],
            perRow: 8,
            size: 'sm'
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            '위 줄의 블록과 아래 줄의 공을 각각 짝지어 보세요.',
            '블록은 ' + cntBlock + '개, 공은 ' + cntBall + '개예요.',
            '짝이 없는 블록은 ' + ans + '개예요!'
          ],
          explanation: '블록 ' + cntBlock + '개와 공 ' + cntBall + '개를 일대일로 짝지으면 블록이 ' + ans + '개 더 많습니다.',
          parentTip: '위아래로 나란히 놓인 그림에서 짝을 지어 남는 수를 세어 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_2_lv1_classify_board_size',
      lessonIds: ['1-1-u2-l5'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const askSmall = rng.bool();
        const total = rng.int(6, 9);
        const smallCnt = rng.int(2, total - 2);
        const colors = ['#EF4444', '#3B82F6', '#10B981', '#F59E0B'];
        const shapes = ['star', 'heart', 'diamond'];
        const items = [];
        for (let i = 0; i < total; i++) {
          items.push({
            shape: rng.pick(shapes),
            color: rng.pick(colors),
            size: i < smallCnt ? 'sm' : 'md'
          });
        }
        const shuffled = rng.shuffle(items);
        const ans = askSmall ? smallCnt : (total - smallCnt);
        const targetLabel = askSmall ? '작은 조각' : '큰 조각';
        return {
          fp: 'u11_2_l5_cbs_' + (askSmall ? 's' : 'l') + '_' + total + '_' + smallCnt + '_' + shuffled.map(function (x) { return x.size[0]; }).join(''),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l5',
          sourceTag: '교과서 개념',
          prompt: '모양 조각을 <b>크기</b>에 따라 분류하려고 합니다. <b>' + targetLabel + '</b>은 모두 몇 개인가요?',
          speechText: '모양 조각을 크기에 따라 분류하려고 합니다. ' + targetLabel + '은 모두 몇 개인가요?',
          visual: { type: 'classify-board', title: '크기별 분류 판', items: shuffled },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            '색깔과 모양은 보지 말고 크기만 비교하세요.',
            '크기가 ' + (askSmall ? '작은' : '큰') + ' 조각만 하나씩 세어 보아요.',
            targetLabel + '은 모두 ' + ans + '개예요!'
          ],
          explanation: '크기를 기준으로 나누면 ' + targetLabel + '은 모두 ' + ans + '개입니다.',
          parentTip: '여러 기준(색깔, 크기, 모양) 중 문제에서 요구하는 기준 하나에만 집중하도록 지도해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_lv2_match_all_features',
      lessonIds: ['1-1-u2-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const targetType = rng.pick(SOLID_TYPES);
        const otherTypes = SOLID_TYPES.filter(function (t) { return t !== targetType; });
        const targetObj = rng.pick(OBJS_BY_TYPE[targetType]);
        const d1 = rng.pick(OBJS_BY_TYPE[otherTypes[0]]);
        const d2 = rng.pick(OBJS_BY_TYPE[otherTypes[1]]);
        let d3 = rng.pick(OBJS_BY_TYPE[rng.pick(otherTypes)]);
        while (d3 === d1 || d3 === d2) d3 = rng.pick(OBJS_BY_TYPE[rng.pick(otherTypes)]);
        const objs = rng.shuffle([targetObj, d1, d2, d3]);
        const ansIdx = objs.findIndex(function (o) { return SOLID_OF[o] === targetType; });
        const ans = NUM_LABELS[ansIdx];
        const desc = {
          box: '평평한 부분만 있고 잘 굴러가지 않는 물건',
          cylinder: '세우면 쌓을 수 있고, 눕히면 잘 굴러가는 물건',
          sphere: '평평한 부분이 없고 어느 방향으로나 잘 굴러가는 물건'
        };
        return {
          fp: 'u11_2_l5_maf_' + targetType + '_' + objs.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l5',
          sourceTag: '수학익힘 유형',
          prompt: '다음 물건 중에서 <b>' + desc[targetType] + '</b>은 어느 것인가요?',
          speechText: '다음 물건 중에서 ' + desc[targetType] + '은 어느 것인가요?',
          visual: { type: 'solid-shapes', items: makeSolidItems(objs, true) },
          inputType: 'choice',
          choices: NUM_LABELS.slice(),
          answer: ans,
          answerDisplay: ans + ' (' + objName(targetObj) + ')',
          hints: [
            '설명에 맞는 모양이 무엇인지 먼저 생각해요.',
            desc[targetType] + '은 ' + shapeName(targetType) + '이에요.',
            ans + ' ' + objName(targetObj) + '이(가) ' + shapeName(targetType) + '이에요!'
          ],
          explanation: desc[targetType] + '은 ' + shapeName(targetType) + '이며, 보기에서 ' + ans + ' ' + objName(targetObj) + '입니다.',
          parentTip: '특징 → 모양 이름 → 실제 물건 순서로 연결해 생각하면 정확히 맞힐 수 있습니다.'
        };
      }
    },
    {
      id: 'u11_2_lv2_table_solve',
      lessonIds: ['1-1-u2-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const place = rng.pick(['교실', '도서관', '미술실', '체육관']);
        const vals = distinctInts(rng, 3, 1, 8);
        const counts = { box: vals[0], cylinder: vals[1], sphere: vals[2] };
        const askMost = rng.bool();
        const targetVal = askMost ? Math.max.apply(null, vals) : Math.min.apply(null, vals);
        const targetType = SOLID_TYPES.find(function (t) { return counts[t] === targetVal; });
        const ans = shapeName(targetType);
        const choices = rng.shuffle(['상자 모양', '둥근기둥 모양', '공 모양']);
        return {
          fp: 'u11_2_l5_ts_v2_' + place + '_' + vals.join('_') + '_' + (askMost ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l5',
          sourceTag: '수학익힘 유형',
          prompt: place + '에서 찾은 물건의 수입니다. <b>가장 ' + (askMost ? '많이' : '적게') + ' 찾은 모양</b>은 무엇인가요?',
          speechText: place + '에서 가장 ' + (askMost ? '많이' : '적게') + ' 찾은 모양은 무엇인가요?',
          visual: {
            type: 'info-table',
            headers: ['모양', '찾은 수'],
            rows: [
              ['상자 모양', counts.box + '개'],
              ['둥근기둥 모양', counts.cylinder + '개'],
              ['공 모양', counts.sphere + '개']
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '표에서 세 가지 모양의 찾은 수를 차례대로 읽어 보세요.',
            '상자 ' + counts.box + '개, 둥근기둥 ' + counts.cylinder + '개, 공 ' + counts.sphere + '개예요.',
            '가장 ' + (askMost ? '많이' : '적게') + ' 찾은 모양은 ' + ans + '이에요!'
          ],
          explanation: '상자 모양 ' + counts.box + '개, 둥근기둥 모양 ' + counts.cylinder + '개, 공 모양 ' + counts.sphere + '개이므로 가장 ' + (askMost ? '많이' : '적게') + ' 찾은 모양은 ' + ans + '입니다.',
          parentTip: '표를 읽고 수의 크기를 비교해 가장 많은 모양과 가장 적은 모양을 찾아보세요.'
        };
      }
    },
    {
      id: 'u11_2_lv3_classify_two_rules',
      lessonIds: ['1-1-u2-l5'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const palette = [
          { color: '#EF4444', name: '빨간색' },
          { color: '#3B82F6', name: '파란색' }
        ];
        const targetCol = rng.pick(palette);
        const targetSize = rng.pick(['sm', 'md']);
        const targetSizeText = targetSize === 'sm' ? '작고' : '크고';
        const shapes = ['star', 'heart', 'diamond'];
        const total = rng.int(7, 9);
        const items = [];
        let ans = 0;
        for (let i = 0; i < total; i++) {
          const col = rng.pick(palette);
          const sz = rng.bool() ? 'sm' : 'md';
          if (col.color === targetCol.color && sz === targetSize) ans++;
          items.push({ shape: rng.pick(shapes), color: col.color, size: sz });
        }
        if (ans === 0) {
          items[0].color = targetCol.color;
          items[0].size = targetSize;
          ans = 1;
        }
        return {
          fp: 'u11_2_l5_ctr_' + targetCol.name + '_' + targetSize + '_' + total + '_' + ans + '_' + items.map(function (x) { return x.color[1] + x.size[0]; }).join(''),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l5',
          sourceTag: '응용',
          prompt: '크기가 <b>' + targetSizeText + ' ' + targetCol.name + '</b>인 모양 조각은 모두 몇 개인가요?',
          speechText: '크기가 ' + targetSizeText + ' ' + targetCol.name + '인 모양 조각은 모두 몇 개인가요?',
          visual: { type: 'classify-board', title: '모양 조각 모음', items: items },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            '크기와 색깔 두 가지 조건을 모두 확인해야 해요.',
            '먼저 ' + targetCol.name + ' 조각을 찾고, 그중에서 크기가 ' + (targetSize === 'sm' ? '작은' : '큰') + ' 것만 세어 보세요.',
            '두 조건에 맞는 조각은 모두 ' + ans + '개예요!'
          ],
          explanation: targetCol.name + '이면서 크기가 ' + (targetSize === 'sm' ? '작은' : '큰') + ' 조각을 세면 모두 ' + ans + '개입니다.',
          parentTip: '두 가지 기준을 동시에 만족하는 것을 찾을 때는 한 가지 기준씩 차례로 걸러 내면 쉽습니다.'
        };
      }
    },
    {
      id: 'u11_2_lv3_remove_shape_diff',
      lessonIds: ['1-1-u2-l5'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const total = rng.int(6, 9);
        const remType = rng.pick(SOLID_TYPES);
        const objs = [];
        for (let i = 0; i < total; i++) objs.push(rng.pick(ALL_EVERYDAY_OBJS));
        let counts = countBySolid(objs);
        if (counts[remType] === 0) {
          objs[0] = rng.pick(OBJS_BY_TYPE[remType]);
          counts = countBySolid(objs);
        }
        const remCnt = counts[remType];
        const ans = total - remCnt;
        const remName = shapeName(remType);
        return {
          fp: 'u11_2_l5_rsd_' + remType + '_' + objs.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l5',
          sourceTag: '응용',
          prompt: '그림의 물건 중에서 <b>' + remName + '</b>을 모두 빼면 남는 물건은 몇 개인가요?',
          speechText: '그림의 물건 중에서 ' + remName + '을 모두 빼면 남는 물건은 몇 개인가요?',
          visual: { type: 'solid-shapes', items: makeSolidItems(objs, false), size: 'sm' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            '그림에서 ' + remName + '을 손가락으로 가려 보세요.',
            '남은 물건들을 하나씩 세어 봅니다.',
            '모두 ' + ans + '개가 남아요!'
          ],
          explanation: '그림의 물건 중에서 ' + remName + ' ' + remCnt + '개를 제외하고 세면 ' + ans + '개가 남습니다.',
          parentTip: '그림에서 해당 모양을 손가락으로 가린 뒤 남은 물건을 세어 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_2_lv4_riddle_eliminate',
      lessonIds: ['1-1-u2-l5', '1-1-u2-l1'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const targetType = rng.pick(SOLID_TYPES);
        const otherTypes = SOLID_TYPES.filter(function (t) { return t !== targetType; });
        const targetObj = rng.pick(OBJS_BY_TYPE[targetType]);
        const sameOtherObj = rng.pick(OBJS_BY_TYPE[targetType].filter(function (o) { return o !== targetObj; }));
        const diffObj1 = rng.pick(OBJS_BY_TYPE[otherTypes[0]]);
        const diffObj2 = rng.pick(OBJS_BY_TYPE[otherTypes[1]]);
        const objs = rng.shuffle([targetObj, sameOtherObj, diffObj1, diffObj2]);
        const ansIdx = objs.indexOf(targetObj);
        const sameIdx = objs.indexOf(sameOtherObj);
        const ans = NUM_LABELS[ansIdx];
        const sameLabel = NUM_LABELS[sameIdx];
        const featureClue = {
          box: '평평한 부분만 있는 상자 모양입니다.',
          cylinder: '세우면 쌓을 수 있고 눕히면 굴러가는 둥근기둥 모양입니다.',
          sphere: '어느 방향으로나 잘 굴러가는 공 모양입니다.'
        }[targetType];
        return {
          fp: 'u11_2_l5_re_' + targetType + '_' + objs.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l5',
          sourceTag: '★심화',
          prompt: '다음 두 조건을 모두 만족하는 물건은 어느 것인가요?<br>① <b>' + featureClue + '</b><br>② <b>' + sameLabel + ' 물건은 아닙니다.</b>',
          speechText: featureClue + ' 그리고 ' + sameLabel + ' 물건은 아닙니다. 어떤 물건일까요?',
          visual: { type: 'solid-shapes', items: makeSolidItems(objs, true) },
          inputType: 'choice',
          choices: NUM_LABELS.slice(),
          answer: ans,
          answerDisplay: ans + ' (' + objName(targetObj) + ')',
          hints: [
            '첫 번째 조건에 맞는 물건은 보기 중에 2개 있어요.',
            shapeName(targetType) + '은 ' + ans + '과 ' + sameLabel + '이에요.',
            sameLabel + ' 물건이 아니므로 정답은 ' + ans + ' ' + objName(targetObj) + '이에요!'
          ],
          explanation: shapeName(targetType) + '은 ' + ans + '과 ' + sameLabel + ' 두 개이며, ' + sameLabel + '이 아니므로 ' + ans + ' ' + objName(targetObj) + '입니다.',
          parentTip: '같은 모양이 여러 개 있을 때 두 번째 단서로 하나를 좁혀 가는 추론 과정을 칭찬해 주세요.'
        };
      }
    }
  );

  MathBank.engine.registerTemplates('1-1-u2', templates);
})(window);
