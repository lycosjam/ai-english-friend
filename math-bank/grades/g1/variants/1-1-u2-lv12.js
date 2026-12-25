/* =========================================================
   grades/g1/variants/1-1-u2-lv12.js · 1학년 1학기 2단원 [여러 가지 모양] 변형·징검다리·PDF전용 Lv.1~2 (13종)
   - 공용 5종(Lv.2 징검다리·변형 5종) + PDF전용(paperOnly) 8종(Lv.1 6 + Lv.2 2)
   - 전 문항 family 동기화 · PDF전용 8종 모바일 폴백 & scoringCriteria 100% 확보 · paper-match layoutWidth:'half'
   - 선행 금지: 평면도형(삼각형·사각형·원·네모·세모·동그라미), 상위 입체(직육면체·원기둥·구·면·모서리·꼭짓점),
     3단원 기호(+, −, =, >, <), 10 이상 수 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  const SOLID_KO = { box: '상자', cylinder: '둥근기둥', sphere: '공' };
  const OBJ_KO = {
    box: '상자', dice: '주사위', giftbox: '선물 상자', book: '책', tissuebox: '휴지 상자', milkcarton: '우유갑', cube: '쌓기 블록',
    cylinder: '둥근기둥', can: '통조림 캔', drum: '북', pipe: '파이프', battery: '건전지', log: '통나무', roll: '휴지심',
    sphere: '공', ball: '축구공', globe: '지구본', orange: '오렌지', marble: '구슬', basketball: '농구공'
  };

  function shapeName(type) {
    return (SOLID_KO[type] || type) + ' 모양';
  }

  function objName(obj) {
    return OBJ_KO[obj] || obj;
  }

  function getBuilds() {
    if (MathBank.g1 && MathBank.g1.U2_BUILDS) return MathBank.g1.U2_BUILDS;
    return {
      robot: { key: 'robot', name: '로봇', counts: { box: 3, cylinder: 2, sphere: 1, total: 6 }, diffRole: '머리', diffDesc: '공 모양 머리가 상자 모양으로 바뀜' },
      castle: { key: 'castle', name: '성', counts: { box: 2, cylinder: 2, sphere: 2, total: 6 }, diffRole: '왼쪽 꼭대기', diffDesc: '왼쪽 꼭대기 공 모양이 상자 모양으로 바뀜' },
      car: { key: 'car', name: '자동차', counts: { box: 2, cylinder: 2, sphere: 1, total: 5 }, diffRole: '위 지붕', diffDesc: '위 지붕 상자 모양이 둥근기둥 모양으로 바뀜' },
      seesaw: { key: 'seesaw', name: '시소', counts: { box: 2, cylinder: 1, sphere: 1, total: 4 }, diffRole: '왼쪽 위', diffDesc: '왼쪽 공 모양이 둥근기둥 모양으로 바뀜' },
      train: { key: 'train', name: '기차', counts: { box: 2, cylinder: 4, sphere: 1, total: 7 }, diffRole: '굴뚝 위', diffDesc: '연기 공 모양이 상자 모양으로 바뀜' },
      rocket: { key: 'rocket', name: '우주선', counts: { box: 2, cylinder: 2, sphere: 1, total: 5 }, diffRole: '아래 받침', diffDesc: '아래 받침 둥근기둥이 공 모양으로 바뀜' }
    };
  }

  MathBank.helpers.registerVariants('1-1-u2', [
    /* ==================== Lv.2 공용 변형·징검다리 (5종) ==================== */
    {
      id: 'u11_2_v2_l1_group_valid',
      lessonIds: ['1-1-u2-l1'],
      level: 2,
      family: 'f_l1_group_valid',
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'box',
            okShape: '상자 모양',
            good: ['dice', 'giftbox', 'book'],
            bad1: ['can', 'ball', 'drum'],
            bad2: ['orange', 'dice', 'marble']
          },
          {
            fp: 'cyl',
            okShape: '둥근기둥 모양',
            good: ['can', 'drum', 'roll'],
            bad1: ['dice', 'orange', 'book'],
            bad2: ['ball', 'can', 'globe']
          },
          {
            fp: 'sph',
            okShape: '공 모양',
            good: ['ball', 'orange', 'marble'],
            bad1: ['giftbox', 'can', 'tissuebox'],
            bad2: ['drum', 'dice', 'battery']
          }
        ];
        const sc = rng.pick(cases);
        const groupsRaw = rng.shuffle([
          { items: sc.good, ok: true },
          { items: sc.bad1, ok: false },
          { items: sc.bad2, ok: false }
        ]);
        const labels = ['① 모둠', '② 모둠', '③ 모둠'];
        const groups = groupsRaw.map(function (g, i) { return { label: labels[i], items: g.items, ok: g.ok }; });
        const ans = groups.find(function (g) { return g.ok; }).label;
        return {
          fp: 'u11_2_v2_gv_' + sc.fp + '_' + ans,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l1',
          sourceTag: '징검다리 · 바르게 모은 모둠',
          prompt: '세 모둠 중에서 <b>같은 모양끼리 바르게 모은 모둠</b>은 어느 것인가요?',
          visual: {
            type: 'shape-card-grid',
            mode: 'group-check',
            groups: groups.map(function (g) { return { label: g.label, items: g.items }; }),
            caption: '세 물건이 모두 같은 모양인 모둠을 찾으세요.'
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, labels.filter(function (l) { return l !== ans; }), ['모두 바르게 모았음']),
          answer: ans,
          answerDisplay: ans + ' (' + sc.okShape + ')',
          hints: [
            '모둠마다 들어 있는 세 물건이 모두 같은 모양인지 하나씩 확인해요.',
            ans + '은 세 물건 모두 ' + sc.okShape + '입니다.'
          ],
          explanation: ans + '만 세 물건이 모두 ' + sc.okShape + '으로 바르게 모여 있습니다.',
          parentTip: '익힘 22쪽 2번 원형입니다. 다른 모양이 하나라도 섞인 모둠을 가려내는 분류 징검다리 연습입니다.'
        };
      }
    },
    {
      id: 'u11_2_v2_l2_feature_ox',
      lessonIds: ['1-1-u2-l2'],
      level: 2,
      family: 'f_l2_feat_ox',
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const askWrong = rng.bool();
        if (askWrong) {
          const wrongs = [
            { fp: 'w1', txt: '공 모양은 평평한 부분이 있어서 높이 쌓기 좋다' },
            { fp: 'w2', txt: '상자 모양은 둥근 부분이 있어서 잘 굴러간다' },
            { fp: 'w3', txt: '둥근기둥 모양은 쌓기만 되고 굴릴 수 없다' }
          ];
          const w = rng.pick(wrongs);
          const rights = [
            '상자 모양은 평평한 부분만 있고 뾰족한 부분이 있다',
            '둥근기둥 모양은 세우면 쌓고 눕히면 굴릴 수 있다',
            '공 모양은 어느 방향으로나 잘 굴러간다'
          ];
          return {
            fp: 'u11_2_v2_fox_w_' + w.fp,
            lessonId: (ctx && ctx.lessonId) || '1-1-u2-l2',
            sourceTag: '변형 · 모양 성질 참·거짓',
            prompt: '세 가지 모양에 대한 설명 중에서 <b>잘못된 것</b>을 고르세요.',
            visual: { type: 'solid-shapes', items: [{ label: '상자', obj: 'box' }, { label: '둥근기둥', obj: 'cylinder' }, { label: '공', obj: 'sphere' }] },
            inputType: 'choice',
            choices: H.buildConceptChoices(rng, w.txt, rights),
            answer: w.txt,
            answerDisplay: w.txt,
            hints: [
              '세 모양의 평평한 부분, 둥근 부분, 쌓기, 굴리기 특징을 하나씩 따져 보세요.',
              '잘못된 설명은 ‘' + w.txt + '’입니다.'
            ],
            explanation: '‘' + w.txt + '’' + ko.j(w.txt, '이/가') + ' 모양의 특징과 맞지 않는 잘못된 설명입니다.',
            parentTip: '세 모양의 성질을 문장으로 읽고 맞고 틀림을 스스로 판별하게 해 주세요.'
          };
        }
        const rights = [
          { fp: 'r1', txt: '둥근기둥 모양은 평평한 부분과 둥근 부분이 모두 있다' },
          { fp: 'r2', txt: '공 모양은 평평한 부분이 없어 높이 쌓기 어렵다' },
          { fp: 'r3', txt: '상자 모양은 평평한 부분만 있어 잘 굴러가지 않는다' }
        ];
        const r = rng.pick(rights);
        const wrongs = [
          '공 모양은 뾰족한 부분이 있어 굴러가지 않는다',
          '상자 모양은 어느 방향으로나 잘 굴러간다',
          '둥근기둥 모양은 평평한 부분이 하나도 없다'
        ];
        return {
          fp: 'u11_2_v2_fox_r_' + r.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l2',
          sourceTag: '변형 · 모양 성질 참·거짓',
          prompt: '세 가지 모양에 대한 설명 중에서 <b>바른 것</b>을 고르세요.',
          visual: { type: 'solid-shapes', items: [{ label: '상자', obj: 'box' }, { label: '둥근기둥', obj: 'cylinder' }, { label: '공', obj: 'sphere' }] },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, r.txt, wrongs),
          answer: r.txt,
          answerDisplay: r.txt,
          hints: [
            '상자·둥근기둥·공 모양의 특징을 떠올리며 옳은 문장을 찾아요.',
            '바른 설명은 ‘' + r.txt + '’입니다.'
          ],
          explanation: '‘' + r.txt + '’' + ko.j(r.txt, '이/가') + ' 바른 설명입니다.',
          parentTip: '세 모양의 특징을 한 문장씩 소리 내어 읽으며 O/X를 가려 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_2_v2_l3_build_all_three_slots',
      lessonIds: ['1-1-u2-l3'],
      level: 2,
      family: 'f_l3_all_slots',
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const builds = getBuilds();
        const presetKey = rng.pick(Object.keys(builds));
        const b = builds[presetKey];
        const c = b.counts;
        return {
          fp: 'u11_2_v2_bats_' + presetKey,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l3',
          sourceTag: '징검다리 · 세 모양 동시 세기',
          prompt: '<b>' + b.name + '</b> 작품에 사용한 <b>상자 모양, 둥근기둥 모양, 공 모양</b>이 각각 몇 개인지 빈칸에 모두 써넣으세요.',
          visual: { type: 'solid-build', mode: 'single', preset: presetKey, caption: b.name + ' 작품' },
          inputType: 'multi-slot',
          slots: [
            { id: 'box', label: '상자(개)', maxLen: 1 },
            { id: 'cyl', label: '둥근기둥(개)', maxLen: 1 },
            { id: 'sph', label: '공(개)', maxLen: 1 }
          ],
          answer: [String(c.box), String(c.cylinder), String(c.sphere)],
          answerDisplay: '상자 ' + c.box + '개, 둥근기둥 ' + c.cylinder + '개, 공 ' + c.sphere + '개',
          hints: [
            '먼저 상자 모양만 모두 센 뒤, 둥근기둥 모양과 공 모양을 차례대로 세어 보세요.',
            '상자 ' + c.box + '개, 둥근기둥 ' + c.cylinder + '개, 공 ' + c.sphere + '개입니다.'
          ],
          explanation: b.name + ' 작품에는 상자 모양 ' + c.box + '개, 둥근기둥 모양 ' + c.cylinder + '개, 공 모양 ' + c.sphere + '개가 쓰였습니다.',
          parentTip: '익힘 26쪽 2번 원형입니다. 한 작품에서 세 모양을 빠짐없이 나누어 세는 핵심 징검다리 문항입니다.'
        };
      }
    },
    {
      id: 'u11_2_v2_l4_solid_seq_next',
      lessonIds: ['1-1-u2-l4'],
      level: 2,
      family: 'f_l4_solid_seq',
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 's1',
            seq: ['dice', 'can', 'ball', 'giftbox', 'drum'],
            nextType: 'sphere',
            ruleTxt: '상자 → 둥근기둥 → 공'
          },
          {
            fp: 's2',
            seq: ['can', 'orange', 'book', 'roll', 'marble'],
            nextType: 'box',
            ruleTxt: '둥근기둥 → 공 → 상자'
          },
          {
            fp: 's3',
            seq: ['ball', 'dice', 'can', 'globe', 'milkcarton'],
            nextType: 'cylinder',
            ruleTxt: '공 → 상자 → 둥근기둥'
          }
        ];
        const sc = rng.pick(cases);
        const ans = shapeName(sc.nextType);
        return {
          fp: 'u11_2_v2_ssn_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l4',
          sourceTag: '변형 · 입체 모양 순서 이어가기',
          prompt: '물건의 <b>모양 순서</b>에 따라 줄을 세웠습니다. 맨 마지막 물건 <b>바로 다음에 놓을 모양</b>은 무엇인가요?',
          visual: { type: 'ordinal-line', items: sc.seq, dir: 'left', endLabels: ['처음', '다음?'], fullWidth: true },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, ['상자 모양', '둥근기둥 모양', '공 모양']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '물건의 이름이 달라도 모양만 보면 ‘' + sc.ruleTxt + '’ 순서가 반복되고 있어요.',
            '마지막 물건 다음 차례는 ' + ans + '입니다.'
          ],
          explanation: '모양만 차례대로 읽으면 ‘' + sc.ruleTxt + '’ 순서이므로 다음에 놓을 모양은 ' + ans + '입니다.',
          parentTip: '서로 다른 생활 물건 속에서 상자·둥근기둥·공 모양의 순서를 찾아내는 4차시 연계 변형입니다.'
        };
      }
    },
    {
      id: 'u11_2_v2_l5_feature_to_obj',
      lessonIds: ['1-1-u2-l5'],
      level: 2,
      family: 'f_l5_feat_obj',
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { fp: 'box', shapeType: 'box', desc: '뾰족한 부분이 있고 쉽게 쌓을 수 있는 물건', obj: 'giftbox', dists: ['can', 'ball', 'drum'] },
          { fp: 'cyl', shapeType: 'cylinder', desc: '세우면 쌓을 수 있고 눕히면 잘 굴러가는 물건', obj: 'can', dists: ['dice', 'orange', 'book'] },
          { fp: 'sph', shapeType: 'sphere', desc: '평평한 부분이 없고 어느 방향으로나 잘 굴러가는 물건', obj: 'basketball', dists: ['tissuebox', 'roll', 'dice'] }
        ];
        const sc = rng.pick(cases);
        const objs = rng.shuffle([sc.obj].concat(sc.dists));
        const labels = ['①', '②', '③', '④'];
        const ans = labels[objs.indexOf(sc.obj)];
        const oName = objName(sc.obj);
        return {
          fp: 'u11_2_v2_fto_' + sc.fp + '_' + objs.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l5',
          sourceTag: '교과서 확인 · 특징에 맞는 물건',
          prompt: '다음 중에서 <b>' + sc.desc + '</b>은 어느 것인가요?',
          visual: { type: 'solid-shapes', items: objs.map(function (o, i) { return { obj: o, label: labels[i] }; }) },
          inputType: 'choice',
          choices: labels.slice(),
          answer: ans,
          answerDisplay: ans + ' (' + oName + ')',
          hints: [
            '먼저 설명에 알맞은 모양이 ' + shapeName(sc.shapeType) + '임을 찾아요.',
            '보기 중에서 ' + shapeName(sc.shapeType) + '은 ' + ans + ' ' + oName + '입니다.'
          ],
          explanation: sc.desc + '은 ' + shapeName(sc.shapeType) + '이므로 정답은 ' + ans + ' ' + oName + '입니다.',
          parentTip: '교과서 52쪽 2번 원형입니다. 특징 설명 → 모양 이름 → 실제 물건 순서로 연결하게 해 주세요.'
        };
      }
    },

    /* ==================== Lv.1~2 PDF 전용 (paperOnly 8종 · 100% 모바일 폴백 & scoringCriteria) ==================== */
    {
      id: 'u11_2_p1_l1_match_same',
      lessonIds: ['1-1-u2-l1'],
      level: 1,
      family: 'f_l1_same_ref',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const sets = [
          {
            fp: 's1',
            pairs: [
              { left: '주사위', right: '선물 상자' },
              { left: '통조림 캔', right: '휴지심' },
              { left: '축구공', right: '오렌지' }
            ]
          },
          {
            fp: 's2',
            pairs: [
              { left: '우유갑', right: '휴지 상자' },
              { left: '북', right: '건전지' },
              { left: '구슬', right: '농구공' }
            ]
          }
        ];
        const sc = rng.pick(sets);
        const leftList = sc.pairs.map(function (p) { return p.left; });
        let rightList = rng.shuffle(sc.pairs.map(function (p) { return p.right; }));
        if (sc.pairs.every(function (p, i) { return rightList[i] === p.right; })) {
          rightList = rightList.slice(1).concat([rightList[0]]);
        }
        const pairText = sc.pairs.map(function (p) { return p.left + ' ↔ ' + p.right; }).join(', ');
        return {
          fp: 'u11_2_p1_ms_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l1',
          paperOnly: true,
          sourceTag: '교과서 원형 · PDF 같은 모양 선 잇기',
          prompt: '같은 모양의 물건끼리 알맞게 <b>선으로 이어 보세요</b>.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 왼쪽 물건과 모양이 같은 오른쪽 물건을 연필로 이어 보세요.',
          answer: pairText,
          answerDisplay: pairText,
          hints: [
            '각 물건이 상자 모양, 둥근기둥 모양, 공 모양 중 어느 것인지 먼저 떠올려 보세요.',
            '같은 모양끼리 짝지어 선으로 이어요.'
          ],
          explanation: pairText + '로 연결하면 같은 모양끼리 바르게 짝지어집니다.',
          scoringCriteria: '3쌍을 모두 같은 입체 모양 물건끼리 선으로 정확히 이었으면 정답',
          parentTip: '교과서 43쪽 1번·익힘 23쪽 4번 원형입니다. 물건 이름을 소리 내어 읽으며 같은 모양을 짝짓게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_p1_l1_color_grid',
      lessonIds: ['1-1-u2-l1'],
      level: 1,
      family: 'f_l1_count',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'sph',
            target: '공 모양',
            cells: ['ball', 'dice', 'can', 'orange', 'book', 'marble', 'drum', 'globe', 'giftbox'],
            hitPos: '①, ④, ⑥, ⑧ (모두 4칸)'
          },
          {
            fp: 'box',
            target: '상자 모양',
            cells: ['dice', 'ball', 'giftbox', 'can', 'book', 'orange', 'tissuebox', 'drum', 'marble'],
            hitPos: '①, ③, ⑤, ⑦ (모두 4칸)'
          },
          {
            fp: 'cyl',
            target: '둥근기둥 모양',
            cells: ['can', 'dice', 'drum', 'ball', 'roll', 'book', 'orange', 'battery', 'giftbox'],
            hitPos: '①, ③, ⑤, ⑧ (모두 4칸)'
          }
        ];
        const sc = rng.pick(cases);
        const labels = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨'];
        return {
          fp: 'u11_2_p1_cg_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l1',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 모양 칸 색칠',
          prompt: '그림에서 <b>' + sc.target + '</b>이 있는 칸을 모두 찾아 색칠해 보세요.',
          visual: { type: 'shape-card-grid', mode: 'grid-color', cells: sc.cells, labels: labels, blank: true, caption: sc.target + ' 칸을 모두 색칠하세요.' },
          inputType: 'paper-draw',
          drawGuide: '※ 9칸을 하나씩 살펴보며 ' + sc.target + '이 있는 칸에만 색칠해 보세요.',
          answer: sc.hitPos,
          answerDisplay: sc.target + ' 칸: ' + sc.hitPos,
          hints: [
            '첫째 줄부터 셋째 줄까지 차례대로 물건 모양을 살펴보세요.',
            sc.target + '은 모두 4칸에 숨어 있어요.'
          ],
          explanation: sc.target + '이 들어 있는 ' + sc.hitPos + '을 모두 색칠하면 바릅니다.',
          scoringCriteria: sc.target + '이 있는 4칸(' + sc.hitPos + ')만 빠짐없이 색칠했으면 정답',
          parentTip: '익힘 23쪽 5번 원형입니다. 아이가 9칸을 빠뜨리지 않고 훑어보며 색칠하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_p2_l1_circle_group',
      lessonIds: ['1-1-u2-l1'],
      level: 2,
      family: 'f_l1_group_valid',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'g1',
            groups: [
              { label: '① 모둠', items: ['dice', 'giftbox', 'book'] },
              { label: '② 모둠', items: ['can', 'ball', 'drum'] },
              { label: '③ 모둠', items: ['orange', 'ball', 'marble'] }
            ],
            ans: '① 모둠 O, ② 모둠 X, ③ 모둠 O'
          },
          {
            fp: 'g2',
            groups: [
              { label: '① 모둠', items: ['dice', 'can', 'book'] },
              { label: '② 모둠', items: ['can', 'drum', 'roll'] },
              { label: '③ 모둠', items: ['giftbox', 'tissuebox', 'milkcarton'] }
            ],
            ans: '① 모둠 X, ② 모둠 O, ③ 모둠 O'
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u11_2_p2_cg_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l1',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 모둠 O·X 표시',
          prompt: '같은 모양끼리 바르게 모은 모둠에는 <b>O표</b>, 다른 모양이 섞인 모둠에는 <b>X표</b>를 해 보세요.',
          visual: { type: 'shape-card-grid', mode: 'group-check', groups: sc.groups, caption: '각 모둠 이름 옆에 O 또는 X 표시를 하세요.' },
          inputType: 'paper-draw',
          drawGuide: '※ 세 모둠을 각각 확인하고 바르면 O, 다른 모양이 섞였으면 X를 표시해 보세요.',
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '모둠 안의 세 물건이 모두 같은 모양이면 O, 하나라도 다르면 X예요.',
            '정답: ' + sc.ans
          ],
          explanation: '같은 모양끼리만 모은 모둠에 O표, 다른 모양이 섞인 모둠에 X표를 하면 ' + sc.ans + '입니다.',
          scoringCriteria: '세 모둠의 O·X 표시가 ' + sc.ans + '과 모두 일치하면 정답',
          parentTip: '익힘 22쪽 2번 확장 활동입니다. X표 한 모둠에서 어느 물건이 다른 모양인지도 함께 말해 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_2_p1_l2_match_feature',
      lessonIds: ['1-1-u2-l2'],
      level: 1,
      family: 'f_l2_action',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const pairs = [
          { left: '상자 모양', right: '잘 굴러가지 않고 쌓을 수 있어요' },
          { left: '둥근기둥 모양', right: '세우면 쌓고 눕히면 잘 굴러가요' },
          { left: '공 모양', right: '어느 쪽으로나 잘 굴러가고 쌓기 어려워요' }
        ];
        const leftList = pairs.map(function (p) { return p.left; });
        let rightList = rng.shuffle(pairs.map(function (p) { return p.right; }));
        if (pairs.every(function (p, i) { return rightList[i] === p.right; })) {
          rightList = rightList.slice(1).concat([rightList[0]]);
        }
        const pairText = pairs.map(function (p) { return p.left + ' ↔ ' + p.right; }).join(' / ');
        return {
          fp: 'u11_2_p1_mf_std',
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l2',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 모양 특징 선 잇기',
          prompt: '모양 이름과 알맞은 특징 설명을 찾아 <b>선으로 이어 보세요</b>.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 왼쪽 모양과 오른쪽 특징을 연필로 이어 보세요.',
          answer: pairText,
          answerDisplay: pairText,
          hints: [
            '상자 모양은 굴러가지 않고, 공 모양은 쌓기 어렵고, 둥근기둥 모양은 둘 다 돼요.'
          ],
          explanation: pairText + '로 연결하면 바릅니다.',
          scoringCriteria: '세 가지 모양을 각각의 쌓기·굴리기 특징 설명과 모두 바르게 선으로 이었으면 정답',
          parentTip: '익힘 25쪽 3번 원형입니다. 세 모양의 핵심 성질을 선 잇기로 정리합니다.'
        };
      }
    },
    {
      id: 'u11_2_p1_l3_match_parts_build',
      lessonIds: ['1-1-u2-l3'],
      level: 1,
      family: 'f_l3_parts_match',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const pairs = [
          { left: '상자 3개 · 둥근기둥 2개 · 공 1개', right: '로봇 (모두 6개)' },
          { left: '상자 2개 · 둥근기둥 4개 · 공 1개', right: '기차 (모두 7개)' },
          { left: '상자 2개 · 둥근기둥 1개 · 공 1개', right: '시소 (모두 4개)' }
        ];
        const leftList = pairs.map(function (p) { return p.left; });
        let rightList = rng.shuffle(pairs.map(function (p) { return p.right; }));
        if (pairs.every(function (p, i) { return rightList[i] === p.right; })) {
          rightList = rightList.slice(1).concat([rightList[0]]);
        }
        const pairText = pairs.map(function (p) { return p.left + ' ↔ ' + p.right; }).join(' / ');
        return {
          fp: 'u11_2_p1_mpb_std',
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l3',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 재료↔작품 선 잇기',
          prompt: '준비한 모양 재료와 알맞은 작품을 찾아 <b>선으로 이어 보세요</b>.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 왼쪽 재료의 개수와 오른쪽 작품의 전체 개수를 비교해 이어 보세요.',
          answer: pairText,
          answerDisplay: pairText,
          hints: [
            '각 재료의 개수를 하나씩 이어 세어 전체 개수를 비교해 보세요.'
          ],
          explanation: pairText + '로 연결하면 바릅니다.',
          scoringCriteria: '3쌍의 재료 묶음과 작품을 모두 바르게 선으로 이었으면 정답',
          parentTip: '익힘 27쪽 3번 원형입니다. 재료의 총 개수를 이어 세어 작품과 연결하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_p2_l3_circle_diff_build',
      lessonIds: ['1-1-u2-l3'],
      level: 2,
      family: 'f_l3_diff_pair',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const builds = getBuilds();
        const presetKey = rng.pick(['robot', 'castle', 'car', 'train']);
        const b = builds[presetKey];
        return {
          fp: 'u11_2_p2_cdb_' + presetKey,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l3',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 다른 부분 ○표',
          prompt: '가 작품과 나 작품에서 <b>서로 다른 부분</b>을 찾아 <b>○표</b>를 하고, 어떤 모양으로 바뀌었는지 말해 보세요.',
          visual: { type: 'solid-build', mode: 'diff-pair', preset: presetKey, leftLabel: '가 작품', rightLabel: '나 작품', swapDiffToLeft: false },
          inputType: 'paper-draw',
          drawGuide: '※ 가와 나 작품에서 모양이 바뀐 곳에 ○표를 해 보세요.',
          answer: b.diffRole + ' (' + b.diffDesc + ')',
          answerDisplay: b.diffRole + ' — ' + b.diffDesc,
          hints: [
            '가 작품과 나 작품의 ' + ko.w(b.diffRole, '을/를') + ' 비교해 보세요.'
          ],
          explanation: b.diffRole + ' 부분이 다릅니다(' + b.diffDesc + ').',
          scoringCriteria: '가·나 두 작품의 ' + b.diffRole + ' 부분에 바르게 ○표를 했으면 정답',
          parentTip: '익힘 27쪽 4번 원형입니다. ○표를 한 뒤 아이가 어떤 모양이 무엇으로 바뀌었는지 말로 설명하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_p1_l4_trace_maze',
      lessonIds: ['1-1-u2-l4'],
      level: 1,
      family: 'f_l4_maze',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const dests = ['보건실', '도서관', '체육관', '교실'];
        const cases = [
          { fp: 'm1', rule: ['box', 'cylinder'], step1: ['dice', 'ball'], step2: ['can', 'orange', 'book', 'drum'], ansIdx: 0 },
          { fp: 'm2', rule: ['cylinder', 'box'], step1: ['orange', 'can'], step2: ['dice', 'ball', 'giftbox', 'marble'], ansIdx: 2 }
        ];
        const sc = rng.pick(cases);
        const ans = dests[sc.ansIdx];
        return {
          fp: 'u11_2_p1_tm_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l4',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 모양 길 선 긋기',
          prompt: '출발에서 시작해 <b>길 순서</b>대로 연필로 길을 따라 선을 긋고, 도착한 곳에 <b>○표</b>를 해 보세요.',
          visual: {
            type: 'shape-maze-path',
            mode: 'trace',
            rule: sc.rule,
            step1: sc.step1,
            step2: sc.step2,
            destinations: dests
          },
          inputType: 'paper-draw',
          drawGuide: '※ 길 순서(' + shapeName(sc.rule[0]) + ' → ' + shapeName(sc.rule[1]) + ')대로 선을 긋고 도착지에 ○표를 하세요.',
          answer: ans,
          answerDisplay: '도착지: ' + ans,
          hints: [
            '첫 갈림길에서 ' + ko.w(shapeName(sc.rule[0]), '을/를') + ', 둘째 갈림길에서 ' + ko.w(shapeName(sc.rule[1]), '을/를') + ' 따라가세요.'
          ],
          explanation: shapeName(sc.rule[0]) + ' → ' + shapeName(sc.rule[1]) + ' 순서로 선을 그으면 ' + ans + '에 도착합니다.',
          scoringCriteria: '올바른 두 갈림길을 따라 선을 긋고 도착지 ‘' + ans + '’에 ○표를 했으면 정답',
          parentTip: '익힘 28~29쪽 1번 원형입니다. 연필로 직접 길을 그어 보며 도착지를 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_p1_l5_color_build_by_shape',
      lessonIds: ['1-1-u2-l5'],
      level: 1,
      family: 'f_l5_pick_same',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const builds = getBuilds();
        const presetKey = rng.pick(['robot', 'castle', 'car', 'rocket']);
        const b = builds[presetKey];
        const c = b.counts;
        return {
          fp: 'u11_2_p1_cbs_' + presetKey,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l5',
          paperOnly: true,
          sourceTag: '교과서 확인 · PDF 모양별 색칠',
          prompt: '<b>' + b.name + '</b> 그림에서 <b>상자 모양은 파란색</b>, <b>둥근기둥 모양은 노란색</b>, <b>공 모양은 초록색</b>으로 색칠해 보세요.',
          visual: { type: 'solid-build', mode: 'color-blank', preset: presetKey, caption: '상자: 파랑 / 둥근기둥: 노랑 / 공: 초록' },
          inputType: 'paper-draw',
          drawGuide: '※ 세 가지 색연필로 각 모양에 알맞은 색을 칠해 보세요.',
          answer: '파랑(상자) ' + c.box + '개, 노랑(둥근기둥) ' + c.cylinder + '개, 초록(공) ' + c.sphere + '개',
          answerDisplay: '파랑(상자) ' + c.box + '개, 노랑(둥근기둥) ' + c.cylinder + '개, 초록(공) ' + c.sphere + '개',
          hints: [
            '먼저 상자 모양 ' + c.box + '개를 찾아 파란색으로 칠한 뒤, 나머지 모양을 차례로 칠해요.'
          ],
          explanation: '상자 모양 ' + c.box + '개는 파란색, 둥근기둥 모양 ' + c.cylinder + '개는 노란색, 공 모양 ' + c.sphere + '개는 초록색으로 칠하면 바릅니다.',
          scoringCriteria: '상자(' + c.box + '개): 파랑, 둥근기둥(' + c.cylinder + '개): 노랑, 공(' + c.sphere + '개): 초록으로 모두 바르게 색칠했으면 정답',
          parentTip: '교과서 53쪽 4번 원형입니다. 모양별로 색을 나누어 칠하며 작품 속 입체 모양을 종합 복습합니다.'
        };
      }
    }
  ]);
})(window);
