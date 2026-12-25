/* =========================================================
   grades/g1/bank-1-1-u2-lv34.js · 1학년 1학기 2단원 [여러 가지 모양] 정석 Lv.3~4 (12종)
   - 구조화 분리 모듈: Lv.3 응용 7종 + Lv.4 ★심화 5종 (전 5차시 균형 · 선행 침범 0%)
   - 선행 금지: 평면도형 용어, 직육면체·원기둥·구·면·모서리·꼭짓점, +, −, =, >, <, 10 이상 수 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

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
  const NUM_LABELS = ['①', '②', '③', '④'];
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
      robot: { key: 'robot', name: '로봇', counts: { box: 3, cylinder: 2, sphere: 1, total: 6 }, diffRole: '머리', diffDesc: '공 모양 머리가 상자 모양으로 바뀜', origType: 'sphere', diffType: 'box' },
      castle: { key: 'castle', name: '성', counts: { box: 2, cylinder: 2, sphere: 2, total: 6 }, diffRole: '왼쪽 꼭대기', diffDesc: '왼쪽 꼭대기 공 모양이 상자 모양으로 바뀜', origType: 'sphere', diffType: 'box' },
      car: { key: 'car', name: '자동차', counts: { box: 2, cylinder: 2, sphere: 1, total: 5 }, diffRole: '위 지붕', diffDesc: '위 지붕 상자 모양이 둥근기둥 모양으로 바뀜', origType: 'box', diffType: 'cylinder' },
      seesaw: { key: 'seesaw', name: '시소', counts: { box: 2, cylinder: 1, sphere: 1, total: 4 }, diffRole: '왼쪽 위', diffDesc: '왼쪽 공 모양이 둥근기둥 모양으로 바뀜', origType: 'sphere', diffType: 'cylinder' },
      train: { key: 'train', name: '기차', counts: { box: 2, cylinder: 4, sphere: 1, total: 7 }, diffRole: '굴뚝 위', diffDesc: '연기 공 모양이 상자 모양으로 바뀜', origType: 'sphere', diffType: 'box' },
      rocket: { key: 'rocket', name: '우주선', counts: { box: 2, cylinder: 2, sphere: 1, total: 5 }, diffRole: '아래 받침', diffDesc: '아래 받침 둥근기둥이 공 모양으로 바뀜', origType: 'cylinder', diffType: 'sphere' }
    };
  }

  const templates = [
    /* ==================== LV.3 응용 (7종) ==================== */
    {
      id: 'u11_2_lv3_l1_not_shape_count',
      lessonIds: ['1-1-u2-l1'],
      level: 3,
      family: 'f_l1_not_cnt',
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const total = rng.int(6, 8);
        const exclType = rng.pick(SOLID_TYPES);
        const objs = [];
        for (let i = 0; i < total; i++) objs.push(rng.pick(ALL_OBJS));
        let cnts = countBySolid(objs);
        if (cnts[exclType] === 0) {
          objs[0] = rng.pick(OBJS_BY_TYPE[exclType]);
          cnts = countBySolid(objs);
        }
        const ans = total - cnts[exclType];
        const exclName = shapeName(exclType);
        return {
          fp: 'u11_2_l1_nsc_' + exclType + '_' + objs.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l1',
          sourceTag: '응용 · 아닌 모양 세기',
          prompt: '다음 물건 중에서 <b>' + exclName + '이 아닌 것</b>은 모두 몇 개인가요?',
          visual: { type: 'solid-shapes', items: makeSolidItems(objs, null), size: 'sm' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            exclName + '을 손가락으로 가리고 나머지 물건만 하나씩 세어 보세요.',
            exclName + ' ' + cnts[exclType] + '개를 빼고 세면 모두 ' + ans + '개입니다.'
          ],
          explanation: '그림에서 ' + exclName + ' ' + cnts[exclType] + '개를 제외하고 나머지 물건을 세면 모두 ' + ans + '개입니다.',
          parentTip: '‘~이 아닌 것’ 조건을 읽고 해당 모양을 가린 뒤 남은 개수를 세어 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_lv3_l2_both_roll_or_stack_cnt',
      lessonIds: ['1-1-u2-l2'],
      level: 3,
      family: 'f_l2_both_cnt',
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const scenarios = [
          { fp: 's1', items: ['box', 'can', 'ball', 'dice', 'log', 'orange'], roll: 4, stack: 4 },
          { fp: 's2', items: ['giftbox', 'orange', 'drum', 'globe', 'milkcarton'], roll: 3, stack: 3 },
          { fp: 's3', items: ['box', 'dice', 'tissuebox', 'can', 'marble', 'roll'], roll: 3, stack: 5 },
          { fp: 's4', items: ['book', 'battery', 'basketball', 'drum', 'cube', 'marble'], roll: 4, stack: 4 }
        ];
        const sc = rng.pick(scenarios);
        const askRoll = rng.bool();
        const ans = askRoll ? sc.roll : sc.stack;
        return {
          fp: 'u11_2_l2_brs_' + sc.fp + '_' + (askRoll ? 'R' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l2',
          sourceTag: '응용 · 둥근기둥 포함 세기',
          prompt: '그림의 물건 중에서 <b>' + (askRoll ? '굴릴 수 있는 물건' : '위로 쌓을 수 있는 물건') + '</b>은 모두 몇 개인가요?',
          visual: { type: 'solid-shapes', items: makeSolidItems(sc.items, null), size: 'sm' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            askRoll ? '공 모양뿐만 아니라 둥근 부분이 있는 둥근기둥 모양도 눕히면 굴릴 수 있어요.' : '상자 모양뿐만 아니라 평평한 부분이 있는 둥근기둥 모양도 세우면 쌓을 수 있어요.',
            '조건에 맞는 물건을 하나씩 세면 모두 ' + ans + '개입니다.'
          ],
          explanation: (askRoll ? '둥근 부분이 있는 둥근기둥 모양과 공 모양' : '평평한 부분이 있는 상자 모양과 둥근기둥 모양') + '을 모두 세면 ' + ans + '개입니다.',
          parentTip: '둥근기둥 모양이 쌓기와 굴리기 양쪽에 모두 포함된다는 점이 2차시 응용의 핵심입니다.'
        };
      }
    },
    {
      id: 'u11_2_lv3_l2_play_purpose',
      lessonIds: ['1-1-u2-l2'],
      level: 3,
      family: 'f_l2_play_use',
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const cases = [
          { fp: 'tower', target: 'box', quote: '높은 탑의 맨 아래에서 흔들리지 않게 받쳐 주어야 해요. 어느 쪽으로도 굴러가면 안 돼요.', exp: '상자 모양은 평평한 부분만 있어 굴러가지 않고 탑 아래에 놓기 좋습니다.' },
          { fp: 'bowl', target: 'sphere', quote: '멀리 있는 핀을 쓰러뜨리는 놀이를 해요. 어느 방향으로 밀어도 매끄럽게 잘 굴러가야 해요.', exp: '공 모양은 둥근 부분만 있어 어느 방향으로나 잘 굴러갑니다.' },
          { fp: 'both', target: 'cylinder', quote: '세워서 기둥으로 쌓아 놀다가, 정리할 때는 옆으로 눕혀서 데굴데굴 굴려 옮길 거예요.', exp: '둥근기둥 모양은 세우면 쌓을 수 있고 눕히면 굴릴 수 있습니다.' }
        ];
        const sc = rng.pick(cases);
        const otherTypes = SOLID_TYPES.filter(function (t) { return t !== sc.target; });
        const targetObj = rng.pick(OBJS_BY_TYPE[sc.target]);
        const d1 = rng.pick(OBJS_BY_TYPE[otherTypes[0]]);
        const d2 = rng.pick(OBJS_BY_TYPE[otherTypes[1]]);
        let d3 = rng.pick(OBJS_BY_TYPE[rng.pick(otherTypes)]);
        while (d3 === d1 || d3 === d2) d3 = rng.pick(OBJS_BY_TYPE[rng.pick(otherTypes)]);
        const objs = rng.shuffle([targetObj, d1, d2, d3]);
        const ansIdx = objs.findIndex(function (o) { return SOLID_OF[o] === sc.target; });
        const ans = NUM_LABELS[ansIdx];
        const oName = objName(targetObj);
        return {
          fp: 'u11_2_l2_pp_' + sc.fp + '_' + objs.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l2',
          sourceTag: '응용 · 놀이 목적과 모양',
          prompt: ko.w(name, '이/가') + ' 말한 놀이에 가장 알맞은 물건은 어느 것인가요?<br/>“' + sc.quote + '”',
          visual: { type: 'solid-shapes', items: makeSolidItems(objs, NUM_LABELS) },
          inputType: 'choice',
          choices: NUM_LABELS.slice(),
          answer: ans,
          answerDisplay: ans + ' (' + oName + ')',
          hints: [
            '놀이에서 필요한 움직임(쌓기·굴리기)에 알맞은 모양을 먼저 정해요.',
            shapeName(sc.target) + '인 ' + ans + ' ' + ko.w(oName, '이/가') + ' 가장 알맞습니다.'
          ],
          explanation: sc.exp + ' 따라서 정답은 ' + ans + ' ' + oName + '입니다.',
          parentTip: '생활 속 놀이 목적과 모양의 성질을 연결해 선택하는 응용 연습입니다.'
        };
      }
    },
    {
      id: 'u11_2_lv3_l3_diff_pair_spot',
      lessonIds: ['1-1-u2-l3'],
      level: 3,
      family: 'f_l3_diff_pair',
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const builds = getBuilds();
        const presetKey = rng.pick(Object.keys(builds));
        const b = builds[presetKey];
        const ans = b.diffDesc;
        const wrongs = [
          '가 작품과 나 작품은 모든 부분이 똑같음',
          '사용한 전체 모양의 개수가 서로 다름',
          '바뀐 부분 없이 색깔만 서로 다름'
        ];
        return {
          fp: 'u11_2_l3_dps_' + presetKey,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l3',
          sourceTag: '익힘 원형 · 두 작품 다른 부분 찾기',
          prompt: '가 작품과 나 작품은 한 곳이 서로 다릅니다. <b>가에서 나로 바뀐 부분</b>을 바르게 설명한 것은 어느 것인가요?',
          visual: { type: 'solid-build', mode: 'diff-pair', preset: presetKey, leftLabel: '가 작품', rightLabel: '나 작품', swapDiffToLeft: false },
          inputType: 'choice',
          choices: rng.shuffle([ans].concat(wrongs)),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '두 ' + b.name + ' 작품의 ' + ko.w(b.diffRole, '을/를') + ' 눈여겨 비교해 보세요.',
            '가에서는 ' + shapeName(b.origType) + '인데, 나에서는 ' + ko.w(shapeName(b.diffType), '으로/로') + ' 바뀌었어요.'
          ],
          explanation: '가와 나 작품을 비교하면 ' + b.diffDesc + '을 알 수 있습니다.',
          parentTip: '익힘 27쪽 4번 원형입니다. 두 작품을 위에서 아래로 차례대로 비교하며 바뀐 모양을 말로 표현하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_lv3_l4_ordinal_upto_cnt',
      lessonIds: ['1-1-u2-l4'],
      level: 3,
      family: 'f_l4_ord_upto',
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const len = rng.int(6, 7);
        const objs = [];
        for (let i = 0; i < len; i++) objs.push(rng.pick(ORDINAL_OBJS));
        const upto = rng.int(3, len - 1);
        const targetType = rng.pick(SOLID_TYPES);
        const sub = objs.slice(0, upto);
        const ans = countBySolid(sub)[targetType];
        const tName = shapeName(targetType);
        const ordText = ko.ordinal(upto);
        return {
          fp: 'u11_2_l4_ouc_' + upto + '_' + targetType + '_' + objs.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l4',
          sourceTag: '응용 · 몇째까지 모양 세기',
          prompt: '앞에서부터 <b>' + ordText + '까지</b>의 물건 중에서 <b>' + tName + '</b>은 모두 몇 개인가요?',
          visual: { type: 'ordinal-line', items: objs, dir: 'left', endLabels: ['앞', '뒤'], fullWidth: true },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            '먼저 앞에서부터 ' + upto + '개만 선을 그어 나누어 보세요.',
            '앞쪽 ' + upto + '개 물건 중에서 ' + ko.w(tName, '을/를') + ' 세면 ' + ans + '개입니다.'
          ],
          explanation: '앞에서부터 ' + ordText + '까지의 ' + upto + '개 물건(' + sub.map(objName).join(', ') + ') 중 ' + ko.w(tName, '을/를') + ' 세면 ' + ans + '개입니다.',
          parentTip: '‘셋째’는 한 개만 뜻하고, ‘셋째까지’는 첫째부터 셋째까지 모두를 뜻함을 구분해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_lv3_l5_two_students_table',
      lessonIds: ['1-1-u2-l5'],
      level: 3,
      family: 'f_l5_two_table',
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const pair = rng.sample(NAMES, 2);
        const n1 = pair[0];
        const n2 = pair[1];
        const targetType = rng.pick(SOLID_TYPES);
        const valsTarget = rng.sample([1, 2, 3, 4, 5, 6, 7], 2);
        const map1 = { box: rng.int(1, 5), cylinder: rng.int(1, 5), sphere: rng.int(1, 5) };
        const map2 = { box: rng.int(1, 5), cylinder: rng.int(1, 5), sphere: rng.int(1, 5) };
        map1[targetType] = valsTarget[0];
        map2[targetType] = valsTarget[1];
        const askMore = rng.bool();
        const v1 = map1[targetType];
        const v2 = map2[targetType];
        const ans = askMore ? (v1 > v2 ? n1 : n2) : (v1 < v2 ? n1 : n2);
        const tName = shapeName(targetType);
        return {
          fp: 'u11_2_l5_tst_' + targetType + '_' + v1 + '_' + v2 + '_' + (askMore ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l5',
          sourceTag: '응용 · 두 친구 표 비교',
          prompt: ko.w(n1, '과/와') + ' ' + ko.w(n2, '이/가') + ' 만든 작품에 사용한 모양의 수입니다. <b>' + tName + '</b>을 더 <b>' + (askMore ? '많이' : '적게') + '</b> 사용한 친구는 누구인가요?',
          visual: {
            type: 'info-table',
            headers: ['이름', '상자 모양', '둥근기둥 모양', '공 모양'],
            rows: [
              [n1, map1.box + '개', map1.cylinder + '개', map1.sphere + '개'],
              [n2, map2.box + '개', map2.cylinder + '개', map2.sphere + '개']
            ]
          },
          inputType: 'choice',
          choices: rng.shuffle([n1, n2, '둘 다 같다']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '표에서 ' + tName + ' 세로줄만 찾아 두 친구의 수를 비교해 보세요.',
            ko.w(n1, '은/는') + ' ' + v1 + '개, ' + ko.w(n2, '은/는') + ' ' + v2 + '개 사용했어요.'
          ],
          explanation: tName + '은 ' + ko.w(n1, '이/가') + ' ' + v1 + '개, ' + ko.w(n2, '이/가') + ' ' + v2 + '개 사용했으므로 더 ' + (askMore ? '많이' : '적게') + ' 사용한 친구는 ' + ans + '입니다.',
          parentTip: '표에 여러 숫자가 있을 때 묻는 모양의 세로줄만 골라 비교하는 정보 처리 연습입니다.'
        };
      }
    },
    {
      id: 'u11_2_lv3_l5_build_and_feature',
      lessonIds: ['1-1-u2-l5'],
      level: 3,
      family: 'f_l5_build_feat',
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const builds = getBuilds();
        const presetKey = rng.pick(['robot', 'castle', 'car', 'train', 'rocket']);
        const b = builds[presetKey];
        const askRoll = rng.bool();
        const ans = askRoll ? (b.counts.cylinder + b.counts.sphere) : (b.counts.box + b.counts.cylinder);
        return {
          fp: 'u11_2_l5_bf_' + presetKey + '_' + (askRoll ? 'R' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l5',
          sourceTag: '응용 · 작품 부품 성질 종합',
          prompt: '<b>' + b.name + '</b> 작품을 분해했을 때, <b>' + (askRoll ? '둥근 부분이 있는' : '평평한 부분이 있는') + '</b> 모양 조각은 모두 몇 개인가요?',
          visual: { type: 'solid-build', mode: 'single', preset: presetKey, caption: b.name + ' 작품' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            askRoll ? '둥근 부분이 있는 모양은 둥근기둥 모양과 공 모양이에요.' : '평평한 부분이 있는 모양은 상자 모양과 둥근기둥 모양이에요.',
            askRoll
              ? ('둥근기둥 ' + b.counts.cylinder + '개와 공 ' + b.counts.sphere + '개를 함께 세면 ' + ans + '개입니다.')
              : ('상자 ' + b.counts.box + '개와 둥근기둥 ' + b.counts.cylinder + '개를 함께 세면 ' + ans + '개입니다.')
          ],
          explanation: askRoll
            ? ('둥근 부분이 있는 둥근기둥 모양(' + b.counts.cylinder + '개)과 공 모양(' + b.counts.sphere + '개)을 모두 세면 ' + ans + '개입니다.')
            : ('평평한 부분이 있는 상자 모양(' + b.counts.box + '개)과 둥근기둥 모양(' + b.counts.cylinder + '개)을 모두 세면 ' + ans + '개입니다.'),
          parentTip: '3차시 작품 세기와 2차시 모양 특징(평평한 부분·둥근 부분)을 통합한 5차시 응용 문항입니다.'
        };
      }
    },

    /* ==================== LV.4 ★심화 (5종 · 전 문항 고유 family) ==================== */
    {
      id: 'u11_2_lv4_l1_fix_two_groups',
      lessonIds: ['1-1-u2-l1'],
      level: 4,
      family: 'f_l1_fix_swap',
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const cases = [
          { fp: 'a', g1Label: '상자 모둠', g1: ['dice', 'can', 'book'], g2Label: '둥근기둥 모둠', g2: ['drum', 'giftbox', 'roll'], w1: '통조림 캔', w2: '선물 상자' },
          { fp: 'b', g1Label: '공 모둠', g1: ['ball', 'dice', 'orange'], g2Label: '상자 모둠', g2: ['book', 'marble', 'tissuebox'], w1: '주사위', w2: '구슬' },
          { fp: 'c', g1Label: '둥근기둥 모둠', g1: ['can', 'globe', 'battery'], g2Label: '공 모둠', g2: ['orange', 'log', 'basketball'], w1: '지구본', w2: '통나무' }
        ];
        const sc = rng.pick(cases);
        const ans = sc.w1 + ' ↔ ' + sc.w2;
        const wrongs = [
          objName(sc.g1[0]) + ' ↔ ' + objName(sc.g2[0]),
          objName(sc.g1[2]) + ' ↔ ' + objName(sc.g2[2]),
          '바꿀 물건 없이 모두 바르게 모였음'
        ];
        return {
          fp: 'u11_2_l1_ftg_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l1',
          sourceTag: '★심화 · 두 모둠 맞바꾸어 분류 완성',
          prompt: '두 모둠에 잘못 들어간 물건이 하나씩 있습니다. <b>서로 자리를 맞바꾸어야 할 두 물건</b>은 어느 것인가요?',
          visual: {
            type: 'shape-card-grid',
            mode: 'group-check',
            groups: [
              { label: sc.g1Label, items: sc.g1 },
              { label: sc.g2Label, items: sc.g2 }
            ],
            caption: '같은 모양끼리 모이도록 하나씩 맞바꾸세요.'
          },
          inputType: 'choice',
          choices: rng.shuffle([ans].concat(wrongs)),
          answer: ans,
          answerDisplay: ans,
          hints: [
            sc.g1Label + '에 잘못 들어간 물건은 ' + ko.w(sc.w1, '이에요/예요') + '.',
            sc.g2Label + '에 잘못 들어간 물건은 ' + ko.w(sc.w2, '이에요/예요') + '. 둘을 서로 맞바꾸면 완성돼요.'
          ],
          explanation: sc.g1Label + '의 ' + ko.w(sc.w1, '과/와') + ' ' + sc.g2Label + '의 ' + ko.w(sc.w2, '을/를') + ' 서로 맞바꾸면 두 모둠 모두 같은 모양끼리 바르게 모입니다.',
          parentTip: '두 모둠에서 각자 잘못 섞인 물건을 찾아 짝짓는 1차시 심화 분류 추론입니다.'
        };
      }
    },
    {
      id: 'u11_2_lv4_l2_negative_clues',
      lessonIds: ['1-1-u2-l2'],
      level: 4,
      family: 'f_l2_neg_clue',
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'box',
            clues: ['굴러가지 않는 모양입니다.', '뾰족한 부분이 있습니다.', '둥근 부분이 하나도 없습니다.'],
            ans: '상자 모양 (쌓기 블록)'
          },
          {
            fp: 'cyl',
            clues: ['평평한 부분이 있어서 위로 쌓을 수 있습니다.', '하지만 상자 모양은 아닙니다.', '옆으로 눕히면 한쪽으로 잘 굴러갑니다.'],
            ans: '둥근기둥 모양 (휴지심)'
          },
          {
            fp: 'sph',
            clues: ['둥근 부분이 있습니다.', '하지만 세워서 위로 쌓을 수는 없습니다.', '어느 방향으로나 잘 굴러갑니다.'],
            ans: '공 모양 (농구공)'
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u11_2_l2_nc_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l2',
          sourceTag: '★심화 · 부정 조건 3단서 추리',
          prompt: '세 가지 조건을 모두 만족하는 모양과 물건을 바르게 짝지은 것은 어느 것인가요?',
          visual: { type: 'clue-box', title: '3단계 모양 추리', clues: sc.clues },
          inputType: 'choice',
          choices: rng.shuffle(['상자 모양 (쌓기 블록)', '둥근기둥 모양 (휴지심)', '공 모양 (농구공)']),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '첫 번째와 두 번째 조건에서 맞지 않는 모양을 하나씩 지워 보세요.',
            '세 조건을 모두 만족하는 것은 ' + sc.ans + '입니다.'
          ],
          explanation: '세 가지 조건을 차례로 소거하며 찾으면 ' + sc.ans + '입니다.',
          parentTip: '‘하지만 ~은 아닙니다’ 같은 부정 단서를 꼼꼼히 읽고 하나씩 제외하는 논리 추론 연습입니다.'
        };
      }
    },
    {
      id: 'u11_2_lv4_l3_missing_piece_need',
      lessonIds: ['1-1-u2-l3'],
      level: 4,
      family: 'f_l3_need_piece',
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const builds = getBuilds();
        const cases = [
          { fp: 'rob', preset: 'robot', askType: 'box', have: 1, need: 2 },
          { fp: 'trn', preset: 'train', askType: 'cylinder', have: 2, need: 2 },
          { fp: 'cas', preset: 'castle', askType: 'sphere', have: 0, need: 2 },
          { fp: 'car', preset: 'car', askType: 'cylinder', have: 1, need: 1 }
        ];
        const sc = rng.pick(cases);
        const b = builds[sc.preset];
        const goal = b.counts[sc.askType];
        const tName = shapeName(sc.askType);
        const name = rng.pick(NAMES);
        return {
          fp: 'u11_2_l3_mpn_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l3',
          sourceTag: '★심화 · 부족한 부품 추론',
          prompt: ko.w(name, '이/가') + ' 그림과 똑같은 <b>' + b.name + '</b> 작품을 만들려고 합니다. 지금 <b>' + tName + '을 ' + sc.have + '개</b> 가지고 있다면, 몇 개 더 필요할까요?',
          visual: { type: 'solid-build', mode: 'single', preset: sc.preset, caption: '목표: ' + b.name + ' 작품' },
          inputType: 'keypad',
          answer: String(sc.need),
          answerDisplay: sc.need + '개',
          answerUnit: '개',
          hints: [
            '먼저 ' + b.name + ' 작품에 ' + ko.w(tName, '이/가') + ' 모두 몇 개 쓰였는지 세어 보세요(' + goal + '개).',
            '지금 가진 ' + sc.have + '개에서 ' + goal + '개가 될 때까지 이어 세면 ' + sc.need + '개 더 필요해요.'
          ],
          explanation: b.name + ' 작품에는 ' + ko.w(tName, '이/가') + ' ' + goal + '개 필요하고 지금 ' + sc.have + '개 있으므로 ' + sc.need + '개 더 있어야 합니다.',
          parentTip: '덧셈·뺄셈 기호 없이 작품 속 개수와 가진 개수를 1대1로 비교해 부족한 수를 찾는 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u11_2_lv4_l4_clue_maze_order',
      lessonIds: ['1-1-u2-l4'],
      level: 4,
      family: 'f_l4_clue_order',
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const order = rng.shuffle(SOLID_TYPES);
        const descMap = {
          box: '평평한 부분만 있고 굴러가지 않는 모양',
          cylinder: '세우면 쌓고 눕히면 굴릴 수 있는 모양',
          sphere: '어느 방향으로나 잘 굴러가는 모양'
        };
        const ans = order.map(shapeName).join(' → ');
        const wrongs = [
          [order[0], order[2], order[1]].map(shapeName).join(' → '),
          [order[1], order[0], order[2]].map(shapeName).join(' → '),
          [order[2], order[1], order[0]].map(shapeName).join(' → ')
        ];
        return {
          fp: 'u11_2_l4_cmo_' + order.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l4',
          sourceTag: '★심화 · 단서 해독 길 순서',
          prompt: '보물찾기 단서를 첫째부터 셋째까지 순서대로 해독해 알맞은 <b>모양 길 순서</b>를 고르세요.',
          visual: {
            type: 'clue-box',
            title: '보물찾기 길 단서',
            clues: [
              '첫째: ' + descMap[order[0]],
              '둘째: ' + descMap[order[1]],
              '셋째: ' + descMap[order[2]]
            ]
          },
          inputType: 'choice',
          choices: rng.shuffle([ans].concat(wrongs)),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '첫째는 ' + shapeName(order[0]) + ', 둘째는 ' + shapeName(order[1]) + '이에요.',
            '셋째까지 차례대로 이으면 ‘' + ans + '’입니다.'
          ],
          explanation: '첫째 ' + shapeName(order[0]) + ', 둘째 ' + shapeName(order[1]) + ', 셋째 ' + shapeName(order[2]) + ' 순서입니다.',
          parentTip: '세 단서를 각각 모양 이름으로 바꾼 뒤 순서를 확인해 고르는 4차시 심화 추론입니다.'
        };
      }
    },
    {
      id: 'u11_2_lv4_l5_two_cond_eliminate',
      lessonIds: ['1-1-u2-l5'],
      level: 4,
      family: 'f_l5_two_cond',
      layoutWidth: 'full',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const targetType = rng.pick(SOLID_TYPES);
        const otherTypes = SOLID_TYPES.filter(function (t) { return t !== targetType; });
        const pair = rng.sample(OBJS_BY_TYPE[targetType], 2);
        const targetObj = pair[0];
        const sameOtherObj = pair[1];
        const diff1 = rng.pick(OBJS_BY_TYPE[otherTypes[0]]);
        const diff2 = rng.pick(OBJS_BY_TYPE[otherTypes[1]]);
        const objs = rng.shuffle([targetObj, sameOtherObj, diff1, diff2]);
        const ansIdx = objs.indexOf(targetObj);
        const sameIdx = objs.indexOf(sameOtherObj);
        const ans = NUM_LABELS[ansIdx];
        const sameLabel = NUM_LABELS[sameIdx];
        const featClue = {
          box: '평평한 부분만 있고 뾰족한 부분이 있습니다.',
          cylinder: '세우면 쌓을 수 있고 눕히면 잘 굴러갑니다.',
          sphere: '평평한 부분 없이 어느 방향으로나 잘 굴러갑니다.'
        }[targetType];
        const oName = objName(targetObj);
        return {
          fp: 'u11_2_l5_tce_' + targetType + '_' + objs.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l5',
          sourceTag: '★심화 · 두 조건 교차 소거',
          prompt: '다음 두 조건을 모두 만족하는 물건은 어느 것인가요?<br/>• ' + featClue + '<br/>• <b>' + sameLabel + ' 물건은 아닙니다.</b>',
          visual: { type: 'solid-shapes', items: makeSolidItems(objs, NUM_LABELS) },
          inputType: 'choice',
          choices: NUM_LABELS.slice(),
          answer: ans,
          answerDisplay: ans + ' (' + oName + ')',
          hints: [
            '첫 번째 조건에 맞는 ' + shapeName(targetType) + '은 ' + ans + '과 ' + sameLabel + ' 두 개예요.',
            '두 번째 조건에서 ' + sameLabel + '을 제외하면 정답은 ' + ans + ' ' + oName + '입니다.'
          ],
          explanation: shapeName(targetType) + '은 ' + ans + '과 ' + sameLabel + ' 두 개이고, ' + sameLabel + '이 아니므로 정답은 ' + ans + ' ' + oName + '입니다.',
          parentTip: '같은 모양이 두 개 있을 때 두 번째 소거 단서로 유일한 정답을 좁혀 가는 종합 심화 문항입니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('1-1-u2', templates);
})(window);
