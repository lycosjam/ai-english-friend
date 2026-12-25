/* =========================================================
   grades/g1/bank-1-1-u2.js · 1학년 1학기 2단원 [여러 가지 모양] 정석 Lv.1~2 (20종)
   - 2022 개정 국정 1-1 교과서(38~55쪽) & 수학익힘(21~30쪽) 5개 전 차시 원형 구성
   - 구조화 분리: 정석 Lv.3~4는 bank-1-1-u2-lv34.js, 변형·오개념·PDF전용은 variants/1-1-u2-*.js
   - 선행 금지: 평면도형(삼각형·사각형·원·네모·세모·동그라미), 상위 입체(직육면체·원기둥·구·면·모서리·꼭짓점),
     3단원 연산 기호(+, −, =, >, <), 10 이상 수 절대 금지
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
    pages: '교과서 38~55쪽 · 익힘 21~30쪽',
    theme: { main: '#F59E0B', dark: '#B45309', soft: '#FFFBEB', border: '#FCD34D', light: '#FEF3C7' },
    summary: '주변의 물건에서 상자 모양, 둥근기둥 모양, 공 모양을 찾고 특징을 살펴보며 여러 가지 모양을 만들어요.',
    forbidden: '평면도형 용어(삼각형·사각형·원·네모·세모·동그라미), 직육면체·원기둥·구·면·모서리·꼭짓점, +, −, =, >, < 기호 금지',
    ready: true,
    phase: 1,
    unitConcept: {
      title: '여러 가지 모양 핵심 정리',
      points: [
        '<b>상자 모양</b>: 평평한 부분만 있고 뾰족한 부분이 있어요. 잘 굴러가지 않지만 위로 높이 쌓을 수 있어요.',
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
        summary: '우리 주변의 물건을 살펴보고 상자 모양, 둥근기둥 모양, 공 모양을 찾고 같은 모양끼리 모아요.',
        concept: {
          bullets: [
            '주사위, 책, 선물 상자, 우유갑 같은 물건은 <b>상자 모양</b>이에요.',
            '통조림 캔, 건전지, 북, 휴지심 같은 물건은 <b>둥근기둥 모양</b>이에요.',
            '축구공, 구슬, 오렌지, 지구본 같은 물건은 <b>공 모양</b>이에요.'
          ],
          exampleQ: '휴지 상자, 휴지심, 농구공 중에서 둥근기둥 모양은 어느 것일까요?',
          exampleSteps: ['휴지 상자는 상자 모양, 농구공은 공 모양이에요.', '휴지심은 둥근기둥 모양이에요.'],
          exampleA: '휴지심'
        }
      },
      {
        id: '1-1-u2-l2',
        order: 2,
        title: '여러 가지 모양을 알아볼까요',
        pages: '교 46~47 · 익 24~25',
        summary: '세 가지 모양의 평평한 부분·둥근 부분·뾰족한 부분과 쌓기·굴리기 특징을 비교해요.',
        concept: {
          bullets: [
            '<b>평평한 부분</b>만 있는 모양은 상자 모양, <b>둥근 부분</b>만 있는 모양은 공 모양이에요.',
            '<b>둥근기둥 모양</b>은 평평한 부분과 둥근 부분이 모두 있어서 세우면 쌓을 수 있고, 눕히면 굴릴 수 있어요.'
          ],
          exampleQ: '쌓기 어렵고 어느 방향으로나 잘 굴러가는 모양은 무엇일까요?',
          exampleSteps: ['평평한 부분이 없고 둥근 부분만 있어야 해요.', '공 모양이 어느 방향으로나 잘 굴러가요.'],
          exampleA: '공 모양'
        }
      },
      {
        id: '1-1-u2-l3',
        order: 3,
        title: '여러 가지 모양으로 만들어 볼까요',
        pages: '교 48~49 · 익 26~27',
        summary: '여러 가지 모양을 쌓거나 이어 붙여 작품을 만들고, 사용한 모양의 종류와 개수를 세어요.',
        concept: {
          bullets: [
            '로봇, 성, 자동차, 기차 같은 작품에 사용한 <b>상자 모양, 둥근기둥 모양, 공 모양</b>이 각각 몇 개인지 세어요.',
            '같은 작품이라도 바뀐 부분을 찾아 어떤 모양이 달라졌는지 비교할 수 있어요.'
          ],
          exampleQ: '상자 모양 3개, 둥근기둥 모양 2개, 공 모양 1개로 만든 로봇에서 가장 많이 사용한 모양은 무엇일까요?',
          exampleSteps: ['상자 3개, 둥근기둥 2개, 공 1개의 크기를 비교해요.', '3이 가장 크므로 상자 모양을 가장 많이 사용했어요.'],
          exampleA: '상자 모양'
        }
      },
      {
        id: '1-1-u2-l4',
        order: 4,
        title: '모양 찾기 놀이를 해 볼까요',
        pages: '교 50~51 · 익 28~29',
        summary: '줄 선 물건의 순서를 세어 모양을 찾고, 모양 순서 길 따라가기와 같은 모양 카드 뒤집기 놀이를 해요.',
        concept: {
          bullets: [
            '정해진 모양 순서를 따라 갈림길을 지나가면 알맞은 도착지를 찾을 수 있어요.',
            '두 카드를 뒤집었을 때 물건 이름이 달라도 <b>같은 모양</b>이면 카드를 가져갈 수 있어요.'
          ],
          exampleQ: '‘상자 모양 → 공 모양’ 순서로 길을 따라갈 때 첫 번째 갈림길에서 어느 물건 쪽으로 가야 할까요?',
          exampleSteps: ['첫 번째는 상자 모양이므로 주사위나 선물 상자 쪽으로 가요.'],
          exampleA: '상자 모양 물건'
        }
      },
      {
        id: '1-1-u2-l5',
        order: 5,
        title: '여러 가지 모양 문제를 해결해 볼까요',
        pages: '교 52~55 · 익 30',
        summary: '모양의 특징, 작품, 표, 생활 속 물건을 종합하여 조건에 맞는 모양을 추론하고 문제를 해결해요.',
        concept: {
          bullets: [
            '모양의 특징(평평한 부분, 둥근 부분, 쌓기, 굴리기) 조건을 하나씩 확인하면 알맞은 물건을 찾을 수 있어요.',
            '우리 학교나 교실의 물건에서 상자·둥근기둥·공 모양을 찾고 표로 정리해 비교해요.'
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
  const ALL_OBJS = OBJS_BY_TYPE.box.concat(OBJS_BY_TYPE.cylinder, OBJS_BY_TYPE.sphere);
  const ORDINAL_OBJS = ALL_OBJS.filter(function (o) { return o !== 'ball'; });
  const ORDINAL_BY_TYPE = {
    box: OBJS_BY_TYPE.box.slice(),
    cylinder: OBJS_BY_TYPE.cylinder.slice(),
    sphere: OBJS_BY_TYPE.sphere.filter(function (o) { return o !== 'ball'; })
  };

  const NUM_LABELS = ['①', '②', '③', '④'];
  const NUM_LABELS_5 = ['①', '②', '③', '④', '⑤'];
  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린', '슬기'];

  function shapeName(type) {
    return (SOLID_KO[type] || type) + ' 모양';
  }

  function objName(obj) {
    return OBJ_KO[obj] || obj;
  }

  function countBySolid(objs) {
    const c = { box: 0, cylinder: 0, sphere: 0 };
    objs.forEach(function (o) {
      const t = SOLID_OF[o];
      if (t) c[t]++;
    });
    return c;
  }

  function makeSolidItems(objs, labels) {
    return objs.map(function (o, i) {
      return labels ? { obj: o, label: labels[i] || String(i + 1) } : { obj: o };
    });
  }

  function getBuilds() {
    if (MathBank.g1 && MathBank.g1.U2_BUILDS) return MathBank.g1.U2_BUILDS;
    return {
      robot: { key: 'robot', name: '로봇', counts: { box: 3, cylinder: 2, sphere: 1, total: 6 } },
      castle: { key: 'castle', name: '성', counts: { box: 2, cylinder: 2, sphere: 2, total: 6 } },
      car: { key: 'car', name: '자동차', counts: { box: 2, cylinder: 2, sphere: 1, total: 5 } },
      seesaw: { key: 'seesaw', name: '시소', counts: { box: 2, cylinder: 1, sphere: 1, total: 4 } },
      train: { key: 'train', name: '기차', counts: { box: 2, cylinder: 4, sphere: 1, total: 7 } },
      rocket: { key: 'rocket', name: '우주선', counts: { box: 2, cylinder: 2, sphere: 1, total: 5 } }
    };
  }

  const templates = [
    /* ==================== 1차시: 여러 가지 모양을 찾아볼까요 (Lv.1 3종 + Lv.2 2종) ==================== */
    {
      id: 'u11_2_lv1_l1_find_target',
      lessonIds: ['1-1-u2-l1'],
      level: 1,
      family: 'f_l1_find',
      drillEligible: true,
      layoutWidth: 'full',
      printWeight: 1.5,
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
        const tName = shapeName(targetType);
        const oName = objName(targetObj);
        return {
          fp: 'u11_2_l1_ft_' + targetType + '_' + objs.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l1',
          sourceTag: '교과서 개념 · 모양 찾기',
          prompt: '다음 물건 중에서 <b>' + tName + '</b>인 것은 어느 것인가요?',
          visual: { type: 'solid-shapes', items: makeSolidItems(objs, NUM_LABELS) },
          inputType: 'choice',
          choices: NUM_LABELS.slice(),
          answer: ans,
          answerDisplay: ans + ' (' + oName + ')',
          hints: [
            '물건의 전체적인 생김새를 보고 ' + ko.w(tName, '을/를') + ' 찾아보세요.',
            ko.w(oName, '이/가') + ' ' + tName + '이므로 정답은 ' + ans + '입니다.'
          ],
          explanation: ko.w(oName, '은/는') + ' ' + tName + '입니다. 따라서 정답은 ' + ans + '입니다.',
          parentTip: '집 안의 주사위, 통조림 캔, 축구공 등을 보며 상자·둥근기둥·공 모양으로 불러 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_2_lv1_l1_name_shape',
      lessonIds: ['1-1-u2-l1'],
      level: 1,
      family: 'f_l1_name',
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const obj = rng.pick(ALL_OBJS);
        const type = SOLID_OF[obj];
        const ans = shapeName(type);
        const name = objName(obj);
        return {
          fp: 'u11_2_l1_ns_' + obj,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l1',
          sourceTag: '교과서 개념 · 모양 이름',
          prompt: '그림의 <b>' + name + '</b>' + ko.j(name, '은/는') + ' 어떤 모양인가요?',
          visual: { type: 'solid-shapes', items: [{ obj: obj }], size: 'lg' },
          inputType: 'choice',
          choices: rng.shuffle(['상자 모양', '둥근기둥 모양', '공 모양']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '상자 모양, 둥근기둥 모양, 공 모양 중에서 알맞은 이름을 떠올려 보세요.',
            ko.w(name, '은/는') + ' ' + ans + '입니다.'
          ],
          explanation: ko.w(name, '은/는') + ' ' + ans + '과 같은 모양입니다.',
          parentTip: '물건의 이름이 아니라 전체 생김새를 보고 모양 이름을 말하도록 이끌어 주세요.'
        };
      }
    },
    {
      id: 'u11_2_lv1_l1_count_one',
      lessonIds: ['1-1-u2-l1'],
      level: 1,
      family: 'f_l1_count',
      drillEligible: true,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const total = rng.int(5, 8);
        const targetType = rng.pick(SOLID_TYPES);
        const objs = [];
        for (let i = 0; i < total; i++) objs.push(rng.pick(ALL_OBJS));
        if (countBySolid(objs)[targetType] === 0) {
          objs[rng.int(0, total - 1)] = rng.pick(OBJS_BY_TYPE[targetType]);
        }
        const ans = countBySolid(objs)[targetType];
        const tName = shapeName(targetType);
        return {
          fp: 'u11_2_l1_co_' + targetType + '_' + objs.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l1',
          sourceTag: '교과서 개념 · 같은 모양 세기',
          prompt: '그림의 물건 중에서 <b>' + tName + '</b>은 모두 몇 개인가요?',
          visual: { type: 'solid-shapes', items: makeSolidItems(objs, null), size: 'sm' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            '물건을 왼쪽부터 하나씩 보며 ' + tName + '만 골라 세어 보세요.',
            tName + '은 모두 ' + ans + '개입니다.'
          ],
          explanation: '그림에서 ' + ko.w(tName, '을/를') + ' 하나씩 빠짐없이 세면 모두 ' + ans + '개입니다.',
          parentTip: '크기나 색깔이 달라도 같은 모양이면 모두 함께 세도록 지도해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_lv2_l1_same_as_ref',
      lessonIds: ['1-1-u2-l1'],
      level: 2,
      family: 'f_l1_same_ref',
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const targetType = rng.pick(SOLID_TYPES);
        const pair = rng.sample(OBJS_BY_TYPE[targetType], 2);
        const baseObj = pair[0];
        const matchObj = pair[1];
        const otherTypes = SOLID_TYPES.filter(function (t) { return t !== targetType; });
        const d1 = rng.pick(OBJS_BY_TYPE[otherTypes[0]]);
        const d2 = rng.pick(OBJS_BY_TYPE[otherTypes[1]]);
        let d3 = rng.pick(OBJS_BY_TYPE[rng.pick(otherTypes)]);
        while (d3 === d1 || d3 === d2) d3 = rng.pick(OBJS_BY_TYPE[rng.pick(otherTypes)]);
        const objs = rng.shuffle([matchObj, d1, d2, d3]);
        const ansIdx = objs.findIndex(function (o) { return SOLID_OF[o] === targetType; });
        const ans = NUM_LABELS[ansIdx];
        const baseName = objName(baseObj);
        const matchName = objName(matchObj);
        return {
          fp: 'u11_2_l1_sr_' + baseObj + '_' + objs.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l1',
          sourceTag: '익힘 원형 · 기준과 같은 모양',
          prompt: '다음 중에서 <b>' + baseName + '</b>' + ko.j(baseName, '과/와') + ' 같은 모양의 물건은 어느 것인가요?',
          visual: { type: 'solid-shapes', items: makeSolidItems(objs, NUM_LABELS) },
          inputType: 'choice',
          choices: NUM_LABELS.slice(),
          answer: ans,
          answerDisplay: ans + ' (' + matchName + ')',
          hints: [
            ko.w(baseName, '은/는') + ' 먼저 ' + shapeName(targetType) + '임을 떠올려 보세요.',
            '보기 중에서 ' + shapeName(targetType) + '인 물건은 ' + ans + ' ' + matchName + '입니다.'
          ],
          explanation: ko.w(baseName, '과/와') + ' ' + ko.w(matchName, '은/는') + ' 모두 ' + shapeName(targetType) + '입니다.',
          parentTip: '익힘 22쪽 1·3번 원형입니다. 기준 물건의 모양을 먼저 정한 뒤 보기를 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_lv2_l1_odd_one_out',
      lessonIds: ['1-1-u2-l1'],
      level: 2,
      family: 'f_l1_odd',
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const majorType = rng.pick(SOLID_TYPES);
        const minorType = rng.pick(SOLID_TYPES.filter(function (t) { return t !== majorType; }));
        const majorObjs = rng.sample(OBJS_BY_TYPE[majorType], 3);
        const minorObj = rng.pick(OBJS_BY_TYPE[minorType]);
        const objs = rng.shuffle(majorObjs.concat([minorObj]));
        const ansIdx = objs.findIndex(function (o) { return SOLID_OF[o] === minorType; });
        const ans = NUM_LABELS[ansIdx];
        const minorName = objName(minorObj);
        return {
          fp: 'u11_2_l1_ooo_' + majorType + '_' + objs.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l1',
          sourceTag: '수학익힘 유형 · 모양 다른 하나',
          prompt: '네 물건 중에서 나머지 셋과 <b>모양이 다른 하나</b>는 어느 것인가요?',
          visual: { type: 'solid-shapes', items: makeSolidItems(objs, NUM_LABELS) },
          inputType: 'choice',
          choices: NUM_LABELS.slice(),
          answer: ans,
          answerDisplay: ans + ' (' + minorName + ')',
          hints: [
            '세 물건은 모두 같은 ' + shapeName(majorType) + '입니다.',
            '혼자만 ' + shapeName(minorType) + '인 물건은 ' + ans + ' ' + minorName + '입니다.'
          ],
          explanation: '세 물건은 모두 ' + shapeName(majorType) + '이고, ' + ans + ' ' + minorName + '만 ' + shapeName(minorType) + '입니다.',
          parentTip: '같은 모양 3개를 먼저 묶어 보고 남는 하나를 찾는 분류 연습입니다.'
        };
      }
    },

    /* ==================== 2차시: 여러 가지 모양을 알아볼까요 (Lv.1 2종 + Lv.2 2종) ==================== */
    {
      id: 'u11_2_lv1_l2_flat_round_part',
      lessonIds: ['1-1-u2-l2'],
      level: 1,
      family: 'f_l2_parts',
      drillEligible: true,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const mode = rng.pick(['no_flat', 'only_flat', 'both']);
        let targetType, promptText, hint2, expText;
        if (mode === 'no_flat') {
          targetType = 'sphere';
          promptText = '다음 중에서 <b>평평한 부분이 없는</b> 물건은 어느 것인가요?';
          hint2 = '둥근 부분만 있고 평평한 부분이 없는 공 모양을 찾으세요.';
          expText = '공 모양은 평평한 부분이 없고 둥근 부분만 있습니다.';
        } else if (mode === 'only_flat') {
          targetType = 'box';
          promptText = '다음 중에서 <b>둥근 부분이 없고 평평한 부분만 있는</b> 물건은 어느 것인가요?';
          hint2 = '평평한 부분과 뾰족한 부분만 있는 상자 모양을 찾으세요.';
          expText = '상자 모양은 평평한 부분만 있고 둥근 부분이 없습니다.';
        } else {
          targetType = 'cylinder';
          promptText = '다음 중에서 <b>평평한 부분과 둥근 부분이 모두 있는</b> 물건은 어느 것인가요?';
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
        const oName = objName(targetObj);
        return {
          fp: 'u11_2_l2_fr_' + mode + '_' + objs.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l2',
          sourceTag: '교과서 개념 · 평평한 부분과 둥근 부분',
          prompt: promptText,
          visual: { type: 'solid-shapes', items: makeSolidItems(objs, NUM_LABELS) },
          inputType: 'choice',
          choices: NUM_LABELS.slice(),
          answer: ans,
          answerDisplay: ans + ' (' + oName + ')',
          hints: [
            '물건을 손으로 만졌을 때 평평한 곳과 둥근 곳을 떠올려 보세요.',
            hint2
          ],
          explanation: expText + ' 따라서 정답은 ' + ans + ' ' + oName + '입니다.',
          parentTip: '세 모양의 가장 큰 차이인 평평한 부분과 둥근 부분의 유무를 짝지어 기억하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_lv1_l2_stack_roll_basic',
      lessonIds: ['1-1-u2-l2'],
      level: 1,
      family: 'f_l2_action',
      drillEligible: true,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const mode = rng.pick(['roll_all', 'hard_stack', 'no_roll_stack']);
        let targetType, promptText, hint2, expText;
        if (mode === 'roll_all') {
          targetType = 'sphere';
          promptText = '다음 중에서 <b>어느 방향으로나 잘 굴러가는</b> 물건은 어느 것인가요?';
          hint2 = '어느 쪽으로 밀어도 잘 굴러가는 것은 공 모양이에요.';
          expText = '공 모양은 둥근 부분만 있어 어느 방향으로나 잘 굴러갑니다.';
        } else if (mode === 'hard_stack') {
          targetType = 'sphere';
          promptText = '다음 중에서 <b>위로 높이 쌓기 어려운</b> 물건은 어느 것인가요?';
          hint2 = '평평한 부분이 없으면 위에 다른 물건을 올려놓기 어려워요.';
          expText = '공 모양은 평평한 부분이 없어 높이 쌓기 어렵습니다.';
        } else {
          targetType = 'box';
          promptText = '다음 중에서 <b>잘 굴러가지 않지만 튼튼하게 쌓을 수 있는</b> 물건은 어느 것인가요?';
          hint2 = '평평한 부분만 있는 상자 모양을 찾아보세요.';
          expText = '상자 모양은 평평한 부분만 있어 잘 굴러가지 않고 쌓기 좋습니다.';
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
        const oName = objName(targetObj);
        return {
          fp: 'u11_2_l2_sr_' + mode + '_' + objs.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l2',
          sourceTag: '익힘 원형 · 쌓기와 굴리기',
          prompt: promptText,
          visual: { type: 'solid-shapes', items: makeSolidItems(objs, NUM_LABELS) },
          inputType: 'choice',
          choices: NUM_LABELS.slice(),
          answer: ans,
          answerDisplay: ans + ' (' + oName + ')',
          hints: [
            '물건을 바닥에 놓고 밀거나 위로 쌓는 모습을 떠올려 보세요.',
            hint2
          ],
          explanation: expText + ' 정답은 ' + ans + ' ' + oName + '입니다.',
          parentTip: '익힘 24쪽 2번 원형입니다. 실제 물건을 굴려 보고 쌓아 보며 특징을 몸으로 익히게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_lv2_l2_mystery_box',
      lessonIds: ['1-1-u2-l2'],
      level: 2,
      family: 'f_l2_mystery',
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const type = rng.pick(SOLID_TYPES);
        const clueMap = {
          box: ['뾰족한 부분이 있어요.', '둥근 부분이 하나도 없어요.'],
          cylinder: ['평평한 부분과 둥근 부분이 모두 있어요.', '세우면 쌓고, 눕히면 굴릴 수 있어요.'],
          sphere: ['평평한 부분이 하나도 없어요.', '어느 방향으로나 잘 굴러가요.']
        };
        const clues = clueMap[type];
        const ans = shapeName(type);
        return {
          fp: 'u11_2_l2_mb_' + type + '_' + name,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l2',
          sourceTag: '교과서 원형 · 비밀 상자 속 물건',
          prompt: ko.w(name, '이/가') + ' 비밀 상자 속 물건을 손으로 만져 보고 설명했습니다. 상자 속 물건은 어떤 모양일까요?',
          visual: { type: 'solid-action-scene', mode: 'mystery-box', clues: clues, caption: name + '의 설명을 잘 읽어 보세요.' },
          inputType: 'choice',
          choices: rng.shuffle(['상자 모양', '둥근기둥 모양', '공 모양']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '평평한 부분, 둥근 부분, 뾰족한 부분이 있는지 차례대로 확인해 보세요.',
            '설명에 알맞은 모양은 ' + ans + '입니다.'
          ],
          explanation: clues.join(' ') + ' 이 특징을 가진 모양은 ' + ans + '입니다.',
          parentTip: '교과서 46쪽·익힘 24쪽 1번 비밀 상자 활동입니다. 보이지 않는 물건을 만져서 맞히는 놀이를 해 보세요.'
        };
      }
    },
    {
      id: 'u11_2_lv2_l2_cyl_dual_pose',
      lessonIds: ['1-1-u2-l2'],
      level: 2,
      family: 'f_l2_cyl_pose',
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const askRoll = rng.bool();
        const ans = askRoll ? '눕혀 놓아야 굴릴 수 있다' : '세워 놓아야 위로 쌓을 수 있다';
        const wrongs = askRoll
          ? ['세워 놓아야 굴릴 수 있다', '어떻게 놓아도 굴릴 수 없다', '공 모양처럼 어느 쪽으로나 굴러간다']
          : ['눕혀 놓아야 위로 쌓을 수 있다', '어떻게 놓아도 쌓을 수 없다', '평평한 부분이 없어서 쌓기 어렵다'];
        return {
          fp: 'u11_2_l2_cdp_' + (askRoll ? 'R' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l2',
          sourceTag: '징검다리 · 둥근기둥 세우기 vs 눕히기',
          prompt: '둥근기둥 모양은 놓는 방법에 따라 특징이 달라집니다. 그림을 보고 <b>' + (askRoll ? '굴릴 때' : '위로 쌓을 때') + '</b> 바른 설명을 고르세요.',
          visual: { type: 'solid-action-scene', mode: 'cyl-pose', leftLabel: '세워 놓기', rightLabel: '눕혀 놓기', caption: '둥근기둥 모양의 두 가지 놓기 방법' },
          inputType: 'choice',
          choices: rng.shuffle([ans].concat(wrongs)),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '둥근기둥 모양은 위아래가 평평하고 옆이 둥글어요.',
            askRoll ? '둥근 부분이 바닥에 닿도록 눕혀 놓아야 잘 굴러가요.' : '평평한 부분이 위아래로 오도록 세워 놓아야 위로 쌓을 수 있어요.'
          ],
          explanation: askRoll
            ? '둥근기둥 모양은 둥근 부분이 바닥에 닿게 눕혀 놓아야 한쪽으로 잘 굴러갑니다.'
            : '둥근기둥 모양은 평평한 부분이 아래위로 오게 세워 놓아야 위로 쌓을 수 있습니다.',
          parentTip: '둥근기둥이 쌓기와 굴리기가 모두 가능한 이유를 ‘세우기(평평한 부분)’와 ‘눕히기(둥근 부분)’로 연결해 주세요.'
        };
      }
    },

    /* ==================== 3차시: 여러 가지 모양으로 만들어 볼까요 (Lv.1 2종 + Lv.2 2종) ==================== */
    {
      id: 'u11_2_lv1_l3_build_count_one',
      lessonIds: ['1-1-u2-l3'],
      level: 1,
      family: 'f_l3_cnt_one',
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const builds = getBuilds();
        const presetKey = rng.pick(Object.keys(builds));
        const b = builds[presetKey];
        const targetType = rng.pick(SOLID_TYPES);
        const ans = b.counts[targetType];
        const tName = shapeName(targetType);
        return {
          fp: 'u11_2_l3_bco_' + presetKey + '_' + targetType,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l3',
          sourceTag: '익힘 원형 · 작품 속 모양 세기',
          prompt: '여러 가지 모양으로 만든 <b>' + b.name + '</b>입니다. 이 작품에 사용한 <b>' + tName + '</b>은 모두 몇 개인가요?',
          visual: { type: 'solid-build', mode: 'single', preset: presetKey, caption: b.name + ' 작품' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            '위쪽부터 아래쪽까지 ' + ko.w(tName, '을/를') + ' 하나씩 짚어 세어 보세요.',
            '이 ' + b.name + '에 사용한 ' + tName + '은 모두 ' + ans + '개입니다.'
          ],
          explanation: b.name + ' 작품에서 ' + ko.w(tName, '을/를') + ' 모두 세면 ' + ans + '개입니다.',
          parentTip: '익힘 26쪽 2번 원형입니다. 작품 속에서 눕혀 쓰인 둥근기둥이나 작은 상자도 빠뜨리지 않고 세게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_lv1_l3_build_used_check',
      lessonIds: ['1-1-u2-l3'],
      level: 1,
      family: 'f_l3_used',
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const missingType = rng.pick(SOLID_TYPES);
        const usedTypes = SOLID_TYPES.filter(function (t) { return t !== missingType; });
        const objs = [];
        const c1 = rng.int(2, 3);
        const c2 = rng.int(2, 3);
        for (let i = 0; i < c1; i++) objs.push(rng.pick([usedTypes[0]].concat(OBJS_BY_TYPE[usedTypes[0]])));
        for (let j = 0; j < c2; j++) objs.push(rng.pick([usedTypes[1]].concat(OBJS_BY_TYPE[usedTypes[1]])));
        const shuffled = rng.shuffle(objs);
        const ans = shapeName(missingType);
        const toy = rng.pick(['로봇', '성', '우주선', '놀이터']);
        return {
          fp: 'u11_2_l3_buc_' + missingType + '_' + shuffled.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l3',
          sourceTag: '익힘 원형 · 안 쓴 모양 찾기',
          prompt: ko.w(toy, '을/를') + ' 만들려고 모은 모양들입니다. 이 중에서 <b>하나도 사용하지 않은 모양</b>은 무엇인가요?',
          visual: { type: 'solid-shapes', items: makeSolidItems(shuffled, null), size: 'sm' },
          inputType: 'choice',
          choices: rng.shuffle(['상자 모양', '둥근기둥 모양', '공 모양']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '상자 모양, 둥근기둥 모양, 공 모양 중에서 그림에 없는 모양을 찾아보세요.',
            ko.w(shapeName(usedTypes[0]), '과/와') + ' ' + shapeName(usedTypes[1]) + '만 있습니다.'
          ],
          explanation: ko.w(shapeName(usedTypes[0]), '과/와') + ' ' + shapeName(usedTypes[1]) + '만 있으므로 사용하지 않은 모양은 ' + ans + '입니다.',
          parentTip: '익힘 26쪽 1번 원형입니다. 세 가지 모양 이름을 차례로 확인하며 빠진 모양을 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_lv2_l3_build_most_least',
      lessonIds: ['1-1-u2-l3'],
      level: 2,
      family: 'f_l3_most_least',
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const builds = getBuilds();
        const presetKey = rng.pick(['robot', 'train']);
        const b = builds[presetKey];
        const askMost = rng.bool();
        const cnts = b.counts;
        const targetType = askMost
          ? (presetKey === 'robot' ? 'box' : 'cylinder')
          : 'sphere';
        const ans = shapeName(targetType);
        return {
          fp: 'u11_2_l3_bml_' + presetKey + '_' + (askMost ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l3',
          sourceTag: '수학익힘 유형 · 가장 많이/적게 쓴 모양',
          prompt: '<b>' + b.name + '</b> 작품을 보고 <b>가장 ' + (askMost ? '많이' : '적게') + ' 사용한 모양</b>을 고르세요.',
          visual: { type: 'solid-build', mode: 'single', preset: presetKey, caption: b.name + ' 작품' },
          inputType: 'choice',
          choices: rng.shuffle(['상자 모양', '둥근기둥 모양', '공 모양']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '세 모양의 개수를 각각 세어 보세요: 상자 ' + cnts.box + '개, 둥근기둥 ' + cnts.cylinder + '개, 공 ' + cnts.sphere + '개예요.',
            '수가 가장 ' + (askMost ? '큰' : '작은') + ' 모양은 ' + ans + '입니다.'
          ],
          explanation: '상자 모양 ' + cnts.box + '개, 둥근기둥 모양 ' + cnts.cylinder + '개, 공 모양 ' + cnts.sphere + '개이므로 가장 ' + (askMost ? '많이' : '적게') + ' 사용한 모양은 ' + ans + '입니다.',
          parentTip: '작품에 쓰인 세 모양의 개수를 각각 센 뒤 크기를 비교하는 3차시 핵심 유형입니다.'
        };
      }
    },
    {
      id: 'u11_2_lv2_l3_parts_to_build',
      lessonIds: ['1-1-u2-l3'],
      level: 2,
      family: 'f_l3_parts_match',
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const builds = getBuilds();
        const pool = ['robot', 'train', 'seesaw', 'castle'];
        const targetKey = rng.pick(pool);
        const b = builds[targetKey];
        const cnts = b.counts;
        const others = pool.filter(function (k) { return k !== targetKey; }).map(function (k) { return builds[k].name; });
        return {
          fp: 'u11_2_l3_ptb_' + targetKey,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l3',
          sourceTag: '익힘 원형 · 재료와 작품 맞추기',
          prompt: '아래 재료 카드를 모두 사용해 만든 작품은 그림의 <b>' + b.name + '</b>과 개수가 딱 맞을까요? 재료와 일치하는 작품 이름을 고르세요.',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: '➜',
            items: [
              { label: '준비한 재료', visual: { type: 'clue-box', title: '재료 개수', clues: ['상자 모양 ' + cnts.box + '개', '둥근기둥 모양 ' + cnts.cylinder + '개', '공 모양 ' + cnts.sphere + '개'] } },
              { label: '완성 작품', visual: { type: 'solid-build', mode: 'single', preset: targetKey } }
            ]
          },
          inputType: 'choice',
          choices: rng.shuffle([b.name].concat(others)),
          answer: b.name,
          answerDisplay: b.name,
          hints: [
            '오른쪽 작품에서 상자 ' + cnts.box + '개, 둥근기둥 ' + cnts.cylinder + '개, 공 ' + cnts.sphere + '개가 모두 쓰였는지 확인해요.',
            '완성된 작품은 ' + b.name + '입니다.'
          ],
          explanation: '상자 ' + cnts.box + '개, 둥근기둥 ' + cnts.cylinder + '개, 공 ' + cnts.sphere + '개로 만든 작품은 ' + b.name + '입니다.',
          parentTip: '익힘 27쪽 3번 원형입니다. 재료 개수와 완성 작품의 부품을 하나씩 짝지어 확인해 보세요.'
        };
      }
    },

    /* ==================== 4차시: 모양 찾기 놀이를 해 볼까요 (Lv.1 2종 + Lv.2 2종) ==================== */
    {
      id: 'u11_2_lv1_l4_ordinal_solid',
      lessonIds: ['1-1-u2-l4'],
      level: 1,
      family: 'f_l4_ord',
      drillEligible: true,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const len = rng.int(5, 6);
        const objs = [];
        for (let i = 0; i < len; i++) objs.push(rng.pick(ORDINAL_OBJS));
        const idx = rng.int(1, len - 1);
        const ordText = ko.ordinal(idx + 1);
        const targetObj = objs[idx];
        const ans = shapeName(SOLID_OF[targetObj]);
        const oName = objName(targetObj);
        return {
          fp: 'u11_2_l4_os_' + idx + '_' + objs.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l4',
          sourceTag: '교과서 개념 · 순서와 모양',
          prompt: '‘앞’ 표시에서부터 <b>' + ordText + '</b>에 놓인 물건은 어떤 모양인가요?',
          visual: { type: 'ordinal-line', items: objs, dir: 'left', endLabels: ['앞', '뒤'], fullWidth: true },
          inputType: 'choice',
          choices: rng.shuffle(['상자 모양', '둥근기둥 모양', '공 모양']),
          answer: ans,
          answerDisplay: ans + ' (' + oName + ')',
          hints: [
            '‘앞’ 쪽에서부터 첫째, 둘째… 차례대로 손가락으로 짚어 세어 보세요.',
            '앞에서 ' + ordText + ' 물건은 ' + ko.w(oName, '이에요/예요') + '. ' + ans + '입니다.'
          ],
          explanation: '앞에서 ' + ordText + '에 있는 물건은 ' + ko.w(oName, '이에요/예요') + '. 따라서 ' + ans + '입니다.',
          parentTip: '1단원 순서 세기와 2단원 모양 찾기를 연결한 문항입니다. 강조 표시 없이 아이가 직접 첫째부터 세게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_lv1_l4_missing_in_line',
      lessonIds: ['1-1-u2-l4'],
      level: 1,
      family: 'f_l4_missing',
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const missingType = rng.pick(SOLID_TYPES);
        const presentTypes = SOLID_TYPES.filter(function (t) { return t !== missingType; });
        const objs = [];
        const c1 = rng.int(2, 3);
        const c2 = rng.int(2, 3);
        for (let i = 0; i < c1; i++) objs.push(rng.pick(ORDINAL_BY_TYPE[presentTypes[0]]));
        for (let j = 0; j < c2; j++) objs.push(rng.pick(ORDINAL_BY_TYPE[presentTypes[1]]));
        const shuffled = rng.shuffle(objs);
        const ans = shapeName(missingType);
        const place = rng.pick(['교실', '도서관', '체육관', '보건실']);
        return {
          fp: 'u11_2_l4_mil_' + missingType + '_' + shuffled.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l4',
          sourceTag: '익힘 원형 · 찾을 수 없는 모양',
          prompt: place + '에 줄지어 놓인 물건들을 살펴보았습니다. 이 중에서 <b>찾을 수 없는 모양</b>은 무엇인가요?',
          visual: { type: 'ordinal-line', items: shuffled, dir: 'left', endLabels: ['출발', '도착'], fullWidth: true },
          inputType: 'choice',
          choices: rng.shuffle(['상자 모양', '둥근기둥 모양', '공 모양']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '출발부터 도착까지 물건이 각각 어떤 모양인지 하나씩 확인해 보세요.',
            ko.w(shapeName(presentTypes[0]), '과/와') + ' ' + shapeName(presentTypes[1]) + '만 있습니다.'
          ],
          explanation: ko.w(shapeName(presentTypes[0]), '과/와') + ' ' + shapeName(presentTypes[1]) + '만 있으므로 찾을 수 없는 모양은 ' + ans + '입니다.',
          parentTip: '익힘 28쪽 혼자서도 잘해요 원형입니다. 세 모양 중 빠진 하나를 소거하며 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_lv2_l4_maze_dest',
      lessonIds: ['1-1-u2-l4'],
      level: 2,
      family: 'f_l4_maze',
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const dests = ['보건실', '도서관', '체육관', '교실'];
        const cases = [
          { fp: 'c1', rule: ['box', 'cylinder'], step1: ['dice', 'ball'], step2: ['can', 'orange', 'book', 'drum'], ansIdx: 0 },
          { fp: 'c2', rule: ['box', 'sphere'], step1: ['giftbox', 'can'], step2: ['drum', 'globe', 'dice', 'ball'], ansIdx: 1 },
          { fp: 'c3', rule: ['cylinder', 'box'], step1: ['orange', 'can'], step2: ['dice', 'ball', 'giftbox', 'marble'], ansIdx: 2 },
          { fp: 'c4', rule: ['sphere', 'cylinder'], step1: ['book', 'basketball'], step2: ['can', 'dice', 'book', 'drum'], ansIdx: 3 }
        ];
        const sc = rng.pick(cases);
        const ans = dests[sc.ansIdx];
        return {
          fp: 'u11_2_l4_md_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l4',
          sourceTag: '익힘 원형 · 모양 순서 길 따라가기',
          prompt: '출발에서 시작해 <b>길 순서</b>대로 모양을 따라가면 어느 곳에 도착할까요?',
          visual: {
            type: 'shape-maze-path',
            mode: 'trace',
            rule: sc.rule,
            step1: sc.step1,
            step2: sc.step2,
            destinations: dests
          },
          inputType: 'choice',
          choices: rng.shuffle(dests.slice()),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '첫 번째 갈림길에서 ' + ko.w(shapeName(sc.rule[0]), '을/를') + ' 먼저 찾아요.',
            '이어서 두 번째 갈림길에서 ' + ko.w(shapeName(sc.rule[1]), '을/를') + ' 따라가면 ' + ko.w(ans, '이/가') + ' 나와요.'
          ],
          explanation: shapeName(sc.rule[0]) + ' → ' + shapeName(sc.rule[1]) + ' 순서대로 길을 따라가면 ' + ans + '에 도착합니다.',
          parentTip: '익힘 28~29쪽 1번 원형입니다. 갈림길마다 물건의 모양을 소리 내어 확인하며 손가락으로 길을 따라가게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_lv2_l4_flip_card_match',
      lessonIds: ['1-1-u2-l4'],
      level: 2,
      family: 'f_l4_flip_card',
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const isMatch = rng.bool();
        let o1, o2, exp;
        if (isMatch) {
          const t = rng.pick(SOLID_TYPES);
          const pair = rng.sample(OBJS_BY_TYPE[t], 2);
          o1 = pair[0];
          o2 = pair[1];
          exp = ko.w(objName(o1), '과/와') + ' ' + ko.w(objName(o2), '은/는') + ' 모두 ' + shapeName(t) + '이므로 카드를 가져갈 수 있습니다.';
        } else {
          const types = rng.sample(SOLID_TYPES, 2);
          o1 = rng.pick(OBJS_BY_TYPE[types[0]]);
          o2 = rng.pick(OBJS_BY_TYPE[types[1]]);
          exp = ko.w(objName(o1), '은/는') + ' ' + shapeName(types[0]) + ', ' + ko.w(objName(o2), '은/는') + ' ' + shapeName(types[1]) + '으로 서로 다른 모양이므로 다시 뒤집어 놓아야 합니다.';
        }
        const ans = isMatch ? '같은 모양이므로 카드를 가져간다' : '다른 모양이므로 다시 뒤집어 놓는다';
        const opp = isMatch ? '다른 모양이므로 다시 뒤집어 놓는다' : '같은 모양이므로 카드를 가져간다';
        return {
          fp: 'u11_2_l4_fcm_' + o1 + '_' + o2,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l4',
          sourceTag: '징검다리 · 같은 모양 카드 뒤집기',
          prompt: '같은 모양 찾기 놀이에서 두 카드를 뒤집었습니다. 놀이 규칙에 따라 어떻게 해야 할까요?',
          visual: {
            type: 'shape-card-grid',
            mode: 'flip-pair',
            cards: [{ obj: o1, label: '①' }, { obj: o2, label: '②' }],
            caption: '① ' + objName(o1) + '  ·  ② ' + objName(o2)
          },
          inputType: 'choice',
          choices: rng.shuffle([ans, opp, '한 장만 가져간다', '놀이를 바로 끝낸다']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '물건의 이름이 달라도 모양이 같으면 카드를 가져갈 수 있어요.',
            ko.w(objName(o1), '과/와') + ' ' + ko.w(objName(o2), '이/가') + ' 같은 모양인지 비교해 보세요.'
          ],
          explanation: exp,
          parentTip: '교과서 51쪽 꾸러미6 카드 놀이 원형입니다. 물건 이름보다 ‘모양의 같음’으로 짝을 짓는 핵심 연습입니다.'
        };
      }
    },

    /* ==================== 5차시: 여러 가지 모양 문제를 해결해 볼까요 (Lv.1 2종 + Lv.2 1종) ==================== */
    {
      id: 'u11_2_lv1_l5_number_pick_same',
      lessonIds: ['1-1-u2-l5'],
      level: 1,
      family: 'f_l5_pick_same',
      drillEligible: true,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const targetType = rng.pick(SOLID_TYPES);
        const otherTypes = SOLID_TYPES.filter(function (t) { return t !== targetType; });
        const targetObj = rng.pick(OBJS_BY_TYPE[targetType]);
        const d1 = rng.pick(OBJS_BY_TYPE[otherTypes[0]]);
        const d2 = rng.pick(OBJS_BY_TYPE[otherTypes[1]]);
        const d3 = rng.pick(OBJS_BY_TYPE[otherTypes[0]].filter(function (x) { return x !== d1; }));
        const d4 = rng.pick(OBJS_BY_TYPE[otherTypes[1]].filter(function (x) { return x !== d2; }));
        const objs = rng.shuffle([targetObj, d1, d2, d3, d4]);
        const ansIdx = objs.findIndex(function (o) { return SOLID_OF[o] === targetType; });
        const ans = NUM_LABELS_5[ansIdx];
        const tName = shapeName(targetType);
        const oName = objName(targetObj);
        return {
          fp: 'u11_2_l5_nps_' + targetType + '_' + objs.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l5',
          sourceTag: '교과서 확인 · 번호 찾기',
          prompt: '①~⑤ 다섯 물건 중에서 <b>' + tName + '</b>을 찾아 번호를 고르세요.',
          visual: { type: 'solid-shapes', items: makeSolidItems(objs, NUM_LABELS_5), size: 'sm' },
          inputType: 'choice',
          choices: NUM_LABELS_5.slice(),
          answer: ans,
          answerDisplay: ans + ' (' + oName + ')',
          hints: [
            '다섯 물건을 차례대로 보며 ' + ko.w(tName, '을/를') + ' 찾아요.',
            ko.w(oName, '이/가') + ' ' + tName + '이므로 ' + ans + '입니다.'
          ],
          explanation: ans + ' ' + ko.w(oName, '이/가') + ' ' + tName + '입니다.',
          parentTip: '교과서 52쪽 1번 확인해요 원형입니다. 다섯 물건 속에서 제시된 모양을 빠르게 찾아내게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_lv1_l5_school_obj_match',
      lessonIds: ['1-1-u2-l5'],
      level: 1,
      family: 'f_l5_school_obj',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const cases = [
          { fp: 's1', item: '교실 사물함', shape: '상자 모양', place: '교실' },
          { fp: 's2', item: '도서관 책', shape: '상자 모양', place: '도서관' },
          { fp: 's3', item: '물통', shape: '둥근기둥 모양', place: '교실' },
          { fp: 's4', item: '풀 통', shape: '둥근기둥 모양', place: '미술실' },
          { fp: 's5', item: '체육관 농구공', shape: '공 모양', place: '체육관' },
          { fp: 's6', item: '교실 지구본', shape: '공 모양', place: '교실' }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u11_2_l5_som_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l5',
          sourceTag: '교과서 확인 · 학교 속 모양',
          prompt: sc.place + '에서 볼 수 있는 <b>' + sc.item + '</b>' + ko.j(sc.item, '은/는') + ' 어떤 모양과 가장 비슷한가요?',
          visual: { type: 'clue-box', title: '우리 학교 물건 찾기', clues: ['장소: ' + sc.place, '물건: <b>' + sc.item + '</b>'] },
          inputType: 'choice',
          choices: rng.shuffle(['상자 모양', '둥근기둥 모양', '공 모양']),
          answer: sc.shape,
          answerDisplay: sc.shape,
          hints: [
            sc.item + '의 전체적인 생김새를 머릿속으로 떠올려 보세요.',
            ko.w(sc.item, '은/는') + ' ' + sc.shape + '입니다.'
          ],
          explanation: ko.w(sc.item, '은/는') + ' ' + sc.shape + '과 비슷한 물건입니다.',
          parentTip: '교과서 54~55쪽·익힘 30쪽 원형입니다. 학교와 집 주변 물건을 세 모양과 연결해 이야기해 보세요.'
        };
      }
    },
    {
      id: 'u11_2_lv2_l5_table_most_least',
      lessonIds: ['1-1-u2-l5'],
      level: 2,
      family: 'f_l5_table_cmp',
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const place = rng.pick(['교실', '도서관', '미술실', '체육관']);
        const vals = rng.sample([1, 2, 3, 4, 5, 6, 7, 8], 3);
        const cnts = { box: vals[0], cylinder: vals[1], sphere: vals[2] };
        const askMost = rng.bool();
        const targetVal = askMost ? Math.max.apply(null, vals) : Math.min.apply(null, vals);
        const targetType = SOLID_TYPES.find(function (t) { return cnts[t] === targetVal; });
        const ans = shapeName(targetType);
        return {
          fp: 'u11_2_l5_tml_' + place + '_' + vals.join('_') + '_' + (askMost ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l5',
          sourceTag: '수학익힘 유형 · 표 보고 비교',
          prompt: place + '에서 찾은 물건의 수입니다. <b>가장 ' + (askMost ? '많이' : '적게') + ' 찾은 모양</b>은 무엇인가요?',
          visual: {
            type: 'info-table',
            headers: ['모양', '찾은 수'],
            rows: [
              ['상자 모양', cnts.box + '개'],
              ['둥근기둥 모양', cnts.cylinder + '개'],
              ['공 모양', cnts.sphere + '개']
            ]
          },
          inputType: 'choice',
          choices: rng.shuffle(['상자 모양', '둥근기둥 모양', '공 모양']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '표에서 상자 ' + cnts.box + '개, 둥근기둥 ' + cnts.cylinder + '개, 공 ' + cnts.sphere + '개를 읽어 보세요.',
            '수가 가장 ' + (askMost ? '큰' : '작은') + ' 모양은 ' + ans + '입니다.'
          ],
          explanation: '상자 모양 ' + cnts.box + '개, 둥근기둥 모양 ' + cnts.cylinder + '개, 공 모양 ' + cnts.sphere + '개이므로 가장 ' + (askMost ? '많이' : '적게') + ' 찾은 모양은 ' + ans + '입니다.',
          parentTip: '표를 읽고 세 수의 크기를 비교해 가장 많은 모양과 가장 적은 모양을 찾는 종합 연습입니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('1-1-u2', templates);
})(window);
