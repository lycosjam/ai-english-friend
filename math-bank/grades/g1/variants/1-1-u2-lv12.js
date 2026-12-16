/* =========================================================
   grades/g1/variants/1-1-u2-lv12.js · 1학년 1학기 2단원 [여러 가지 모양] 변형·오개념 Lv.1~2 (8종)
   - 선행 금지: 평면도형 용어(삼각형·사각형·원), 직육면체·원기둥·구, 덧셈/뺄셈 기호 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  const BOX_OBJS = [
    { obj: 'box', name: '상자' }, { obj: 'dice', name: '주사위' },
    { obj: 'giftbox', name: '선물 상자' }, { obj: 'tissuebox', name: '휴지 상자' }, { obj: 'milkcarton', name: '우유갑' }
  ];
  const CYL_OBJS = [
    { obj: 'can', name: '통조림 캔' }, { obj: 'drum', name: '북' },
    { obj: 'battery', name: '건전지' }, { obj: 'log', name: '통나무' }, { obj: 'roll', name: '휴지심' }
  ];
  const SPH_OBJS = [
    { obj: 'ball', name: '축구공' }, { obj: 'globe', name: '지구본' },
    { obj: 'orange', name: '오렌지' }, { obj: 'marble', name: '구슬' }, { obj: 'basketball', name: '농구공' }
  ];

  MathBank.helpers.registerVariants('1-1-u2', [
    /* ==================== Lv.1 기본변형 (4종) ==================== */
    {
      id: 'u11_2_v1_repr_same_shape_find',
      lessonIds: ['1-1-u2-l1', '1-1-u2-l2'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const group = rng.pick([
          { label: '상자 모양', pool: BOX_OBJS, others: CYL_OBJS.concat(SPH_OBJS) },
          { label: '둥근기둥 모양', pool: CYL_OBJS, others: BOX_OBJS.concat(SPH_OBJS) },
          { label: '공 모양', pool: SPH_OBJS, others: BOX_OBJS.concat(CYL_OBJS) }
        ]);
        const target = rng.pick(group.pool);
        const dists = rng.shuffle(group.others).slice(0, 3);
        const items = rng.shuffle([target].concat(dists)).map(function (it, i) {
          return { label: ['가', '나', '다', '라'][i], obj: it.obj, isAns: it.obj === target.obj };
        });
        const ans = items.find(function (it) { return it.isAns; }).label;
        const choices = H.buildConceptChoices(rng, ans, items.filter(function (it) { return !it.isAns; }).map(function (it) { return it.label; }));
        return {
          fp: 'u11_2_v1_ssf_' + target.obj + '_' + ans,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l1',
          prompt: '다음 물건 중에서 <b>' + group.label + '</b>인 것은 어느 것인가요?',
          speechText: '다음 물건 중에서 ' + group.label + '인 것은 어느 것인가요?',
          visual: { type: 'solid-shapes', items: items },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '상자 모양은 평평한 면만 있고, 공 모양은 둥근 부분만 있어요.',
            '둥근기둥 모양은 평평한 부분과 둥근 부분이 모두 있어요.',
            group.label + '인 물건은 ' + ans + '예요.'
          ],
          explanation: ans + '가 ' + group.label + '입니다.',
          parentTip: '생활 속 물건을 보고 상자·둥근기둥·공 모양 중 어느 것인지 연결해 보세요.'
        };
      }
    },
    {
      id: 'u11_2_v1_repr_prop_match',
      lessonIds: ['1-1-u2-l2', '1-1-u2-l3'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const scenarios = [
          { desc: '어느 쪽으로나 잘 굴러가고 높이 쌓기 어려워요.', obj: 'ball', ans: '공 모양' },
          { desc: '평평한 부분만 있어서 잘 쌓이지만 굴러가지 않아요.', obj: 'box', ans: '상자 모양' },
          { desc: '세우면 쌓을 수 있고 눕히면 굴릴 수 있어요.', obj: 'can', ans: '둥근기둥 모양' }
        ];
        const sc = rng.pick(scenarios);
        const choices = H.buildConceptChoices(rng, sc.ans, ['상자 모양', '둥근기둥 모양', '공 모양', '알 수 없다']);
        return {
          fp: 'u11_2_v1_pm_' + sc.obj,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l2',
          prompt: '다음 설명에 알맞은 모양은 무엇인가요?',
          speechText: sc.desc + ' 이 설명에 알맞은 모양은 무엇인가요?',
          visual: { type: 'clue-box', title: '모양 특징 카드', clues: [sc.desc] },
          inputType: 'choice',
          choices: choices,
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '쌓을 수 있는지, 굴릴 수 있는지 특징을 떠올려 보세요.',
            sc.desc,
            '알맞은 모양은 ' + sc.ans + '이에요.'
          ],
          explanation: sc.desc + ' 따라서 ' + sc.ans + '입니다.',
          parentTip: '직접 물건을 굴려 보거나 쌓아 보며 세 모양의 특징을 몸으로 익히게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_v1_misc_log_sphere',
      lessonIds: ['1-1-u2-l1', '1-1-u2-l2'],
      level: 1,
      misconception: true,
      misconceptionCode: 'LOG_AS_SPHERE',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const cyl = rng.pick([
          { obj: 'log', name: '통나무' },
          { obj: 'roll', name: '휴지심' },
          { obj: 'battery', name: '건전지' }
        ]);
        const choices = H.buildConceptChoices(
          rng,
          '둥근기둥 모양 (양끝에 평평한 부분이 있으므로)',
          ['공 모양 (옆으로 굴러가므로)', '상자 모양 (길쭉하므로)', '세 모양 모두 아니다']
        );
        return {
          fp: 'u11_2_v1_ls_' + cyl.obj,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l2',
          prompt: H.withJosa(name, '이/가') + ' 눕혀 놓은 <b>' + cyl.name + '</b>' + H.withJosa(cyl.name, '이/가').slice(cyl.name.length) + ' 굴러간다고 <b>공 모양</b>이라고 말했습니다. 바른 모양과 이유는 무엇인가요?',
          speechText: '눕혀 놓은 ' + H.withJosa(cyl.name, '은/는') + ' 어떤 모양인지 바르게 고르세요.',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: 'vs',
            items: [
              { label: cyl.name, visual: { type: 'solid-shapes', items: [{ obj: cyl.obj }] } },
              { label: '통조림 캔', visual: { type: 'solid-shapes', items: [{ obj: 'can' }] } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: '둥근기둥 모양 (양끝에 평평한 부분이 있으므로)',
          answerDisplay: '둥근기둥 모양',
          hints: [
            H.withJosa(cyl.name, '을/를') + ' 세워 보면 양쪽 끝에 평평한 부분이 있어요!',
            '공 모양은 평평한 부분이 하나도 없어요.',
            '눕혀 놓아도 ' + H.withJosa(cyl.name, '은/는') + ' 둥근기둥 모양이에요.'
          ],
          explanation: H.withJosa(cyl.name, '은/는') + ' 양끝에 평평한 부분이 있고 옆면이 둥글므로 둥근기둥 모양입니다.',
          parentTip: '눕혀 놓은 둥근기둥을 공 모양으로 착각하는 대표 오개념을 세운 캔과 비교해 교정해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_v1_misc_box_rolls',
      lessonIds: ['1-1-u2-l2'],
      level: 1,
      misconception: true,
      misconceptionCode: 'BOX_ROLLS_ERROR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const box = rng.pick(BOX_OBJS);
        const cyl = rng.pick(CYL_OBJS);
        const sph = rng.pick(SPH_OBJS);
        const items = rng.shuffle([
          { obj: box.obj, name: box.name, rolls: false },
          { obj: cyl.obj, name: cyl.name, rolls: true },
          { obj: sph.obj, name: sph.name, rolls: true }
        ]).map(function (it, i) { return { label: ['가', '나', '다'][i], obj: it.obj, rolls: it.rolls, name: it.name }; });
        const ans = items.find(function (it) { return !it.rolls; }).label;
        const choices = H.buildConceptChoices(rng, ans, items.filter(function (it) { return it.rolls; }).map(function (it) { return it.label; }), ['모두 잘 굴러간다']);
        return {
          fp: 'u11_2_v1_br_' + box.obj + '_' + ans,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l2',
          prompt: H.withJosa(name, '이/가') + ' 세 물건이 모두 잘 굴러간다고 말했습니다. 실제로는 <b>굴러가지 않는</b> 물건은 어느 것인가요?',
          speechText: '세 물건 중에서 굴러가지 않는 물건은 어느 것인가요?',
          visual: { type: 'solid-shapes', items: items },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '둥근 부분이 있어야 잘 굴러가요.',
            '상자 모양은 평평한 부분과 뾰족한 부분만 있어요.',
            '상자 모양인 ' + ans + '는 굴러가지 않아요.'
          ],
          explanation: ans + '(' + box.name + ')는 상자 모양이라 둥근 부분이 없어 굴러가지 않습니다.',
          parentTip: '상자 모양은 미끄러질 수는 있어도 데굴데굴 굴러가지 않음을 확인해 주세요.'
        };
      }
    },

    /* ==================== Lv.2 유형변형 (4종) ==================== */
    {
      id: 'u11_2_v2_misc_cyl_both_props',
      lessonIds: ['1-1-u2-l2', '1-1-u2-l3'],
      level: 2,
      misconception: true,
      misconceptionCode: 'CYL_ONLY_ONE_PROP',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const cyl = rng.pick([
          { obj: 'can', name: '통조림 캔' },
          { obj: 'drum', name: '북' },
          { obj: 'cylinder', name: '둥근기둥' }
        ]);
        const choices = H.buildConceptChoices(
          rng,
          '세워서 쌓을 수도 있고, 눕혀서 굴릴 수도 있다',
          ['쌓기만 되고 굴릴 수는 없다', '굴리기만 되고 쌓을 수는 없다', '쌓기도 안 되고 굴리기도 안 된다']
        );
        return {
          fp: 'u11_2_v2_cb_' + cyl.obj,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l2',
          prompt: H.withJosa(name, '이/가') + ' <b>' + cyl.name + '</b>' + H.withJosa(cyl.name, '은/는').slice(cyl.name.length) + ' 쌓기만 되고 굴릴 수 없다고 말했습니다. ' + cyl.name + '의 특징을 <b>바르게</b> 말한 것은 어느 것인가요?',
          speechText: cyl.name + '의 특징을 바르게 말한 것은 어느 것인가요?',
          visual: { type: 'solid-shapes', items: [{ label: cyl.name, obj: cyl.obj }] },
          inputType: 'choice',
          choices: choices,
          answer: '세워서 쌓을 수도 있고, 눕혀서 굴릴 수도 있다',
          answerDisplay: '세워서 쌓을 수도 있고, 눕혀서 굴릴 수도 있다',
          hints: [
            cyl.name + '에는 평평한 부분과 둥근 부분이 모두 있어요.',
            '평평한 부분으로 세우면 위로 쌓을 수 있어요.',
            '둥근 부분으로 눕히면 굴릴 수도 있어요!'
          ],
          explanation: '둥근기둥 모양은 평평한 부분으로 쌓고, 둥근 부분으로 굴릴 수 있습니다.',
          parentTip: '둥근기둥이 쌓기와 굴리기 두 가지가 모두 가능하다는 점이 1학년 단원의 핵심입니다.'
        };
      }
    },
    {
      id: 'u11_2_v2_misc_size_color',
      lessonIds: ['1-1-u2-l1', '1-1-u2-l3'],
      level: 2,
      misconception: true,
      misconceptionCode: 'SIZE_COLOR_NOT_SHAPE',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const pairs = [
          { a: { obj: 'giftbox', name: '선물 상자' }, b: { obj: 'dice', name: '주사위' }, shape: '상자 모양' },
          { a: { obj: 'basketball', name: '농구공' }, b: { obj: 'marble', name: '구슬' }, shape: '공 모양' },
          { a: { obj: 'drum', name: '북' }, b: { obj: 'battery', name: '건전지' }, shape: '둥근기둥 모양' }
        ];
        const sc = rng.pick(pairs);
        const jWa = H.withJosa(sc.a.name, '와/과').slice(sc.a.name.length);
        const jEun = H.withJosa(sc.b.name, '은/는').slice(sc.b.name.length);
        const choices = H.buildConceptChoices(
          rng,
          '크기와 색깔이 달라도 둘 다 같은 ' + sc.shape + '이다',
          ['크기가 다르므로 서로 다른 모양이다', '색깔이 다르므로 서로 다른 모양이다', '둘 다 모양을 알 수 없다']
        );
        return {
          fp: 'u11_2_v2_sc_' + sc.a.obj + '_' + sc.b.obj,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l1',
          prompt: H.withJosa(name, '이/가') + ' <b>' + sc.a.name + '</b>' + jWa + ' <b>' + sc.b.name + '</b>' + jEun + ' 크기가 달라서 다른 모양이라고 말했습니다. 바른 설명은 어느 것인가요?',
          speechText: H.withJosa(sc.a.name, '와/과') + ' ' + sc.b.name + '의 모양을 바르게 설명한 것은 어느 것인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: 'vs',
            items: [
              { label: sc.a.name, visual: { type: 'solid-shapes', items: [{ obj: sc.a.obj }] } },
              { label: sc.b.name, visual: { type: 'solid-shapes', items: [{ obj: sc.b.obj }] } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: '크기와 색깔이 달라도 둘 다 같은 ' + sc.shape + '이다',
          answerDisplay: '둘 다 같은 ' + sc.shape + '이다',
          hints: [
            '모양을 분류할 때는 크기나 색깔이 아니라 생김새(평평한 면·둥근 면)를 봐요!',
            H.withJosa(sc.a.name, '와/과') + ' ' + H.withJosa(sc.b.name, '은/는') + ' 모두 ' + sc.shape + '이에요.',
            '크기가 달라도 같은 ' + sc.shape + '이에요.'
          ],
          explanation: '크기와 색깔이 달라도 두 물건 모두 ' + sc.shape + '으로 같은 모양입니다.',
          parentTip: '크기·색깔·쓰임새가 달라도 같은 모양으로 분류해야 함을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_v2_odd_one_out_solid',
      lessonIds: ['1-1-u2-l1', '1-1-u2-l3'],
      level: 2,
      patternType: 'odd-one-out',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sets = [
          { same: '상자 모양', keep: rng.shuffle(BOX_OBJS).slice(0, 3), odd: rng.pick(CYL_OBJS) },
          { same: '둥근기둥 모양', keep: rng.shuffle(CYL_OBJS).slice(0, 3), odd: rng.pick(SPH_OBJS) },
          { same: '공 모양', keep: rng.shuffle(SPH_OBJS).slice(0, 3), odd: rng.pick(BOX_OBJS) }
        ];
        const sc = rng.pick(sets);
        const items = rng.shuffle(sc.keep.concat([sc.odd])).map(function (it, i) {
          return { label: ['가', '나', '다', '라'][i], obj: it.obj, isOdd: it.obj === sc.odd.obj };
        });
        const ans = items.find(function (it) { return it.isOdd; }).label;
        const choices = H.buildConceptChoices(rng, ans, items.filter(function (it) { return !it.isOdd; }).map(function (it) { return it.label; }));
        return {
          fp: 'u11_2_v2_ooo_' + sc.odd.obj + '_' + ans,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l3',
          prompt: '네 물건 중에서 <b>나머지 셋과 모양이 다른</b> 것은 어느 것인가요?',
          speechText: '네 물건 중에서 나머지 셋과 모양이 다른 것은 어느 것인가요?',
          visual: { type: 'solid-shapes', items: items },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '세 물건은 모두 ' + sc.same + '이에요.',
            '혼자만 다른 모양인 물건을 찾아보세요.',
            '모양이 다른 물건은 ' + ans + '예요.'
          ],
          explanation: '세 물건은 ' + sc.same + '이지만 ' + ans + '만 다른 모양입니다.',
          parentTip: '공통된 모양 3개를 먼저 묶어 보면 다른 하나를 쉽게 찾을 수 있습니다.'
        };
      }
    },
    {
      id: 'u11_2_v2_ordinal_solid_pos',
      lessonIds: ['1-1-u2-l3', '1-1-u2-l4'],
      level: 2,
      patternType: 'blank-shift',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const seq = [
          { obj: 'box', name: '상자 모양' },
          { obj: 'can', name: '둥근기둥 모양' },
          { obj: 'basketball', name: '공 모양' },
          { obj: 'dice', name: '상자 모양' },
          { obj: 'drum', name: '둥근기둥 모양' }
        ];
        const shuffled = rng.shuffle(seq);
        const pos = rng.int(1, 5);
        const ordKo = ['', '첫째', '둘째', '셋째', '넷째', '다섯째'][pos];
        const target = shuffled[pos - 1];
        const choices = H.buildConceptChoices(rng, target.name, ['상자 모양', '둥근기둥 모양', '공 모양', '알 수 없다']);
        return {
          fp: 'u11_2_v2_osp_' + pos + '_' + target.obj,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l3',
          prompt: '왼쪽(앞)에서 <b>' + ordKo + '</b>에 놓인 물건은 어떤 모양인가요?',
          speechText: '왼쪽에서 ' + ordKo + '에 놓인 물건은 어떤 모양인가요?',
          visual: {
            type: 'ordinal-line',
            dir: 'left',
            endLabels: ['앞', '뒤'],
            mark: pos - 1,
            items: shuffled.map(function (s) { return s.obj; })
          },
          inputType: 'choice',
          choices: choices,
          answer: target.name,
          answerDisplay: target.name,
          hints: [
            '왼쪽 끝부터 첫째, 둘째… 차례대로 세어 보세요.',
            ordKo + ' 자리에 놓인 물건의 생김새를 살펴보세요.',
            '이 물건은 ' + target.name + '이에요.'
          ],
          explanation: '앞에서 ' + ordKo + ' 자리에 있는 물건은 ' + target.name + '입니다.',
          parentTip: '순서 세기(1단원)와 모양 분류(2단원)를 연결해 보는 통합 연습입니다.'
        };
      }
    }
  ]);
})(window);
