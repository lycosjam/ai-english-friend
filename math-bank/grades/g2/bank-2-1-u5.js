/* =========================================================
   grades/g2/bank-2-1-u5.js · 2학년 1학기 5단원 [분류하기] 정석 Lv.1~2 (24종)
   - 2022 개정 2-1 교과서(116~135쪽) & 수학익힘(67~76쪽) 5개 전 차시 원형 구성
   - 구조화 분리: 정석 Lv.3~4는 bank-2-1-u5-lv34.js, 변형·오개념·PDF전용은 variants/2-1-u5-*.js
   - 선행 금지: 그래프 용어·도판, 곱셈·나눗셈 기호 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  const COLORS = [
    { id: 'red', hex: '#EF4444', name: '빨강' },
    { id: 'blue', hex: '#3B82F6', name: '파랑' },
    { id: 'yellow', hex: '#F59E0B', name: '노랑' }
  ];
  const SHAPES = [
    { id: 'circle', name: '원' },
    { id: 'triangle', name: '삼각형' },
    { id: 'square', name: '사각형' }
  ];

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

  function buildBoard(rng, totalMin, totalMax) {
    const items = [];
    const total = rng.int(totalMin || 10, totalMax || 14);
    for (let i = 0; i < total; i++) {
      const col = rng.pick(COLORS);
      const shp = rng.pick(SHAPES);
      const sz = rng.bool() ? 'lg' : 'sm';
      items.push({ shape: shp.id, color: col.hex, colorId: col.id, colorName: col.name, shapeName: shp.name, size: sz });
    }
    return items;
  }

  const templates = [
    /* ======================== LV.1 기본·개념 (11종) ======================== */
    {
      id: 'u21_5_lv1_good_criteria',
      lessonIds: ['2-1-u5-l1', '2-1-u5-l5'],
      level: 1,
      family: 'f_good_criteria',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const askBad = rng.bool();
        if (askBad) {
          const bad = rng.pick(['예쁜 모양', '맛있는 과일', '좋아하는 동물', '멋진 옷', '재미있는 장난감']);
          const goods = rng.shuffle(['색깔', '모양', '크기', '무늬 유무', '다리의 수']).slice(0, 3);
          return {
            fp: 'u21_5_badc_' + bad,
            lessonId: (ctx && ctx.lessonId) || '2-1-u5-l1',
            sourceTag: '교과서 개념 · 분류 기준',
            prompt: '다음 중에서 <b>분류 기준이 될 수 없는 것</b>을 고르세요.',
            inputType: 'choice',
            choices: uniqueChoices(rng, bad, goods),
            answer: bad,
            answerDisplay: bad,
            hints: ['분류 기준은 누가 나누어도 결과가 똑같이 나와야 해요.', '‘' + bad + '’' + ko.j(bad, '은/는') + ' 사람마다 생각이 달라 기준이 될 수 없어요.'],
            explanation: '‘' + bad + '’' + ko.j(bad, '은/는') + ' 사람마다 생각이 달라지므로 올바른 분류 기준이 될 수 없습니다.',
            parentTip: '익힘 68쪽 1~2번처럼 객관적 기준(색깔·모양·크기)과 주관적 기준(예쁜·맛있는)을 구별해 주세요.'
          };
        }
        const good = rng.pick(['색깔에 따라', '모양에 따라', '크기에 따라', '다리의 수에 따라']);
        const bads = ['예쁜 것과 안 예쁜 것', '맛있는 것과 맛없는 것', '좋아하는 것과 싫어하는 것'];
        return {
          fp: 'u21_5_goodc_' + good,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l1',
          sourceTag: '교과서 개념 · 분류 기준',
          prompt: '다음 중에서 누가 나누어도 결과가 똑같은 <b>올바른 분류 기준</b>을 고르세요.',
          inputType: 'choice',
          choices: uniqueChoices(rng, good, bads),
          answer: good,
          answerDisplay: good,
          hints: ['사람마다 생각이 달라지지 않는 분명한 기준을 찾아요.', '정답은 ‘' + good + '’이에요.'],
          explanation: '‘' + good + '’' + ko.j(good, '은/는') + ' 누가 분류해도 똑같은 결과가 나오는 올바른 기준입니다.',
          parentTip: '생활 속 물건을 누구나 똑같이 나눌 수 있는 기준이 무엇인지 함께 찾아보세요.'
        };
      }
    },
    {
      id: 'u21_5_lv1_why_bad_criteria',
      lessonIds: ['2-1-u5-l1'],
      level: 1,
      family: 'f_why_bad_crit',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const bad = rng.pick(['재미있는 장난감', '예쁜 옷', '맛있는 과일', '귀여운 동물']);
        const ans = '사람마다 생각이 달라 결과가 다르게 나와서';
        return {
          fp: 'u21_5_wbad_' + bad.slice(0, 4),
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l1',
          sourceTag: '익힘 원형 · 기준 까닭',
          prompt: '<b>‘' + bad + '’</b>' + ko.j(bad, '은/는') + ' 분류 기준으로 알맞지 않습니다. 그 까닭으로 알맞은 것을 고르세요.',
          visual: { type: 'clue-box', title: '분류 기준 점검', clues: ['정한 기준: <b>' + bad + '</b>'] },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '물건의 개수가 너무 적어서',
            '누가 나누어도 항상 결과가 같아서',
            '색깔이 한 가지뿐이어서'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['친구마다 ‘' + bad + '’이라고 고르는 물건이 똑같을지 생각해 보세요.', '사람마다 기준이 달라 분류 결과가 다르게 나오기 때문이에요.'],
          explanation: '‘' + bad + '’' + ko.j(bad, '은/는') + ' 사람마다 생각이 달라 분류 결과가 다르게 나오므로 올바른 기준이 아닙니다.',
          parentTip: '익힘 69쪽 4번 원형입니다. 주관적 기준이 안 되는 이유를 분명히 설명할 수 있게 도와주세요.'
        };
      }
    },
    {
      id: 'u21_5_lv1_animal_legs_group',
      lessonIds: ['2-1-u5-l2'],
      level: 1,
      family: 'f_group_assign',
      drillEligible: true,
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const groups = [
          { legs: '0개', list: ['물고기', '달팽이', '뱀'] },
          { legs: '2개', list: ['닭', '오리', '참새'] },
          { legs: '4개', list: ['강아지', '토끼', '고양이'] }
        ];
        const tIdx = rng.int(0, 2);
        const target = groups[tIdx];
        const others = groups.filter(function (_, i) { return i !== tIdx; });
        const allAnimals = rng.shuffle(groups[0].list.concat(groups[1].list, groups[2].list));
        const ans = target.list.join(', ');
        const wrongs = [
          [target.list[0], target.list[1], others[0].list[0]].join(', '),
          [target.list[0], others[1].list[1], others[0].list[1]].join(', '),
          [others[0].list[2], others[1].list[2], target.list[2]].join(', ')
        ];
        return {
          fp: 'u21_5_algrp_' + target.legs,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l2',
          sourceTag: '교과서 원형 · 동물 분류',
          prompt: '동물 카드를 <b>다리의 수(0개, 2개, 4개)</b> 기준으로 분류하려고 합니다. <b>다리가 ' + target.legs + '인 동물</b> 묶음으로 알맞은 것은?',
          visual: { type: 'clue-box', title: '동물 카드 모음', clues: [allAnimals.join(' · ')] },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, wrongs),
          answer: ans,
          answerDisplay: ans,
          hints: ['물고기·달팽이·뱀은 0개, 닭·오리·참새는 2개, 강아지·토끼·고양이는 4개예요.', '정답은 ' + ans + '예요.'],
          explanation: '다리가 ' + target.legs + '인 동물만 모은 묶음은 ' + ans + '입니다.',
          parentTip: '교과서 123쪽 2번처럼 다리의 수 기준으로 동물을 분류하는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv1_school_supply_group',
      lessonIds: ['2-1-u5-l2'],
      level: 1,
      family: 'f_group_assign',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const groups = [
          { kind: '연필', items: ['노란 연필', '파란 연필', '줄무늬 연필'] },
          { kind: '자', items: ['나무 자', '분홍 자', '접는 자'] },
          { kind: '공책', items: ['줄 공책', '알림장 공책', '그림 공책'] }
        ];
        const tIdx = rng.int(0, 2);
        const target = groups[tIdx];
        const others = groups.filter(function (_, i) { return i !== tIdx; });
        const allItems = rng.shuffle(groups[0].items.concat(groups[1].items, groups[2].items));
        const ans = target.items.join(', ');
        const wrongs = [
          [target.items[0], target.items[1], others[0].items[0]].join(', '),
          [target.items[0], others[0].items[1], others[1].items[0]].join(', '),
          [others[0].items[2], others[1].items[1], target.items[2]].join(', ')
        ];
        return {
          fp: 'u21_5_ssg_' + target.kind,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l2',
          sourceTag: '교과서 122쪽 1번 원형 · 학용품 분류',
          prompt: '책상 위 학용품을 <b>학용품 종류(연필, 자, 공책)</b>에 따라 분류하려고 합니다. <b>' + target.kind + '</b> 묶음으로 알맞은 것은?',
          visual: { type: 'clue-box', title: '책상 위 학용품 모음', clues: [allItems.join(' · ')] },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, wrongs),
          answer: ans,
          answerDisplay: ans,
          hints: ['색깔이나 무늬는 보지 말고 학용품 종류가 ' + target.kind + '인 것만 모두 찾아요.', '정답은 ' + ans + '예요.'],
          explanation: '학용품 종류 기준으로 ' + target.kind + '만 모은 묶음은 ' + ans + '입니다.',
          parentTip: '교과서 122쪽 1번(학용품 종류별 분류: 연필·자·공책) 도입 원형입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv1_how_many_groups',
      lessonIds: ['2-1-u5-l2'],
      level: 1,
      family: 'f_group_count',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const qs = [
          { fp: 'g2', q: '컵을 <b>‘손잡이가 있는 것과 없는 것’</b>으로 분류하면 모두 몇 가지로 나뉘나요?', ans: 2, hint: '‘손잡이 있음’과 ‘손잡이 없음’ 2가지예요.' },
          { fp: 'g3', q: '원·삼각형·사각형 모양 블록을 <b>‘모양에 따라’</b> 분류하면 모두 몇 가지로 나뉘나요?', ans: 3, hint: '원, 삼각형, 사각형 3가지예요.' },
          { fp: 'g4', q: '빨강·파랑·노랑·초록 4가지 색깔 색종이를 <b>‘색깔에 따라’</b> 분류하면 모두 몇 가지로 나뉘나요?', ans: 4, hint: '빨강, 파랑, 노랑, 초록 4가지예요.' }
        ];
        const it = rng.pick(qs);
        return {
          fp: 'u21_5_gcnt_' + it.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l2',
          sourceTag: '익힘 핵심개념',
          prompt: it.q,
          inputType: 'keypad',
          answerUnit: '가지',
          answer: String(it.ans),
          answerDisplay: it.ans + '가지',
          hints: [it.hint, '정답은 ' + it.ans + '가지예요.'],
          explanation: it.hint,
          parentTip: '분류 기준에 따라 칸을 몇 개로 나누어야 하는지 먼저 파악하는 기초 연습입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv1_infer_criterion_table',
      lessonIds: ['2-1-u5-l3', '2-1-u5-l5'],
      level: 1,
      family: 'f_infer_crit',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const scenarios = [
          { cols: [{ label: '빨강', val: 4 }, { label: '파랑', val: 3 }, { label: '노랑', val: 5 }], tot: 12, ans: '색깔' },
          { cols: [{ label: '원', val: 3 }, { label: '삼각형', val: 4 }, { label: '사각형', val: 5 }], tot: 12, ans: '모양' },
          { cols: [{ label: '큰 것', val: 5 }, { label: '작은 것', val: 6 }], tot: 11, ans: '크기' },
          { cols: [{ label: '땅', val: 5 }, { label: '하늘', val: 3 }, { label: '물', val: 4 }], tot: 12, ans: '움직이는 장소' }
        ];
        const sc = rng.pick(scenarios);
        return {
          fp: 'u21_5_ict_' + sc.ans,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          sourceTag: '익힘 핵심개념 · 기준 찾기',
          prompt: '다음 표는 어떤 <b>기준</b>으로 분류한 결과인가요?',
          visual: { type: 'data-table', title: '분류 결과 표', rowHead: '항목', valHead: '개수', cols: sc.cols, totalVal: sc.tot },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, ['색깔', '모양', '크기', '움직이는 장소', '무게']),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['표의 첫째 줄 항목 이름(' + sc.cols.map(function (c) { return c.label; }).join(', ') + ')을 살펴보세요.', '분류 기준은 ‘' + sc.ans + '’이에요.'],
          explanation: '항목이 ' + sc.cols.map(function (c) { return c.label; }).join(', ') + '이므로 분류 기준은 ' + sc.ans + '입니다.',
          parentTip: '표의 항목 이름을 보고 어떤 기준으로 나누었는지 거꾸로 찾아보는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv1_count_one_attr',
      lessonIds: ['2-1-u5-l3', '2-1-u5-l5'],
      level: 1,
      family: 'f_count_board',
      drillEligible: true,
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const items = buildBoard(rng, 10, 14);
        const mode = rng.pick(['color', 'shape', 'size']);
        let critName, targetName, cnt;
        if (mode === 'color') {
          const target = rng.pick(COLORS);
          critName = '색깔';
          targetName = target.name + ' 카드';
          cnt = items.filter(function (x) { return x.colorId === target.id; }).length;
        } else if (mode === 'shape') {
          const target = rng.pick(SHAPES);
          critName = '모양';
          targetName = target.name + ' 카드';
          cnt = items.filter(function (x) { return x.shape === target.id; }).length;
        } else {
          const askBig = rng.bool();
          critName = '크기';
          targetName = (askBig ? '큰' : '작은') + ' 도형';
          cnt = items.filter(function (x) { return askBig ? (x.size === 'lg') : (x.size === 'sm'); }).length;
        }
        if (cnt === 0 || cnt === items.length) return null;
        return {
          fp: 'u21_5_c1a_' + mode + '_' + targetName + '_' + cnt + '_' + items.length,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          sourceTag: '교과서 개념 · 기준별 세기',
          prompt: '도형 카드를 <b>' + critName + '에 따라</b> 분류하려고 합니다. <b>' + targetName + '</b>' + ko.j(targetName, '은/는') + ' 모두 몇 개인가요?',
          visual: { type: 'classify-board', title: '도형 카드 모음', items: items },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(cnt),
          answerDisplay: cnt + '개',
          hints: ['다른 특징은 보지 말고 오직 ' + critName + '만 살펴보세요.', ko.w(targetName, '은/는') + ' 모두 ' + cnt + '개예요.'],
          explanation: critName + ' 기준으로 ' + ko.w(targetName, '을/를') + ' 빠짐없이 세면 ' + cnt + '개입니다.',
          parentTip: '한 가지 기준(색·모양·크기 중 하나)만 집중해 빠뜨리지 않고 세도록 지도해 주세요.'
        };
      }
    },
    {
      id: 'u21_5_lv1_vehicle_place_count',
      lessonIds: ['2-1-u5-l3'],
      level: 1,
      family: 'f_vehicle_place',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const pools = [
          { place: '땅', list: ['버스', '택시', '자전거', '기차'] },
          { place: '하늘', list: ['비행기', '열기구', '헬리콥터'] },
          { place: '물', list: ['배', '잠수함', '요트'] }
        ];
        const counts = [rng.int(3, 5), rng.int(2, 4), rng.int(2, 4)];
        const items = [];
        pools.forEach(function (p, i) {
          for (let k = 0; k < counts[i]; k++) items.push(rng.pick(p.list));
        });
        const shuffled = rng.shuffle(items);
        const tIdx = rng.int(0, 2);
        const target = pools[tIdx];
        const ans = counts[tIdx];
        return {
          fp: 'u21_5_vplc_' + target.place + '_' + counts.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          sourceTag: '교과서 원형 · 탈것 분류',
          prompt: '탈것 카드를 <b>움직이는 장소(땅, 하늘, 물)</b>에 따라 분류했을 때, <b>' + target.place + '</b>에서 움직이는 탈것은 모두 몇 대인가요?',
          visual: { type: 'survey-cards', title: '탈것 카드 모음', items: shuffled },
          inputType: 'keypad',
          answerUnit: '대',
          answer: String(ans),
          answerDisplay: ans + '대',
          hints: [target.place + '에서 움직이는 탈것은 ' + target.list.join(', ') + '이에요.', '카드 모음에서 해당하는 카드를 모두 세면 ' + ans + '대예요.'],
          explanation: target.place + '에서 움직이는 탈것 카드는 모두 ' + ans + '대입니다.',
          parentTip: '교과서 126~127쪽 1번 원형입니다. 센 카드는 표시하며 빠뜨리지 않게 세어 보세요.'
        };
      }
    },
    {
      id: 'u21_5_lv1_table_total_cls',
      lessonIds: ['2-1-u5-l3', '2-1-u5-l5'],
      level: 1,
      family: 'f_table_total',
      drillEligible: true,
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const c1 = rng.int(3, 8), c2 = rng.int(3, 8), c3 = rng.int(3, 8);
        const total = c1 + c2 + c3;
        return {
          fp: 'u21_5_tot_' + c1 + '_' + c2 + '_' + c3,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          sourceTag: '교과서 개념 · 합계 구하기',
          prompt: '단추를 모양에 따라 분류하여 세었습니다. 분류한 단추는 <b>모두 몇 개</b>인가요?',
          visual: {
            type: 'data-table',
            title: '모양에 따라 분류한 단추',
            rowHead: '모양', valHead: '개수(개)',
            cols: [{ label: '원', val: c1 }, { label: '삼각형', val: c2 }, { label: '사각형', val: c3 }],
            totalVal: '?'
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(total),
          answerDisplay: total + '개',
          hints: ['세 모양의 단추 개수를 모두 더해요.', c1 + ' + ' + c2 + ' + ' + c3 + ' = ' + total + '개예요.'],
          explanation: c1 + ' + ' + c2 + ' + ' + c3 + ' = ' + total + '개입니다.',
          parentTip: '분류 후 항목별 개수를 모두 더해 합계를 확인하는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u21_5_lv1_result_most_least',
      lessonIds: ['2-1-u5-l4', '2-1-u5-l5'],
      level: 1,
      family: 'f_result_read',
      drillEligible: true,
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const vals = rng.shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
        const labels = ['연필', '지우개', '색연필', '풀'];
        const askMost = rng.bool();
        const targetVal = askMost ? Math.max.apply(null, vals) : Math.min.apply(null, vals);
        const ans = labels[vals.indexOf(targetVal)];
        return {
          fp: 'u21_5_ml_' + vals.join('-') + '_' + (askMost ? 'm' : 'l'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          sourceTag: '교과서 개념 · 결과 읽기',
          prompt: '학용품을 종류별로 분류한 표입니다. 가장 <b>' + (askMost ? '많은' : '적은') + '</b> 학용품은 무엇인가요?',
          visual: {
            type: 'data-table',
            title: '종류별로 분류한 학용품',
            rowHead: '종류', valHead: '개수(개)',
            cols: labels.map(function (lb, i) { return { label: lb, val: vals[i] }; }),
            totalVal: vals[0] + vals[1] + vals[2] + vals[3]
          },
          inputType: 'choice',
          choices: rng.shuffle(labels.slice()),
          answer: ans,
          answerDisplay: ans + ' (' + targetVal + '개)',
          hints: ['네 숫자를 비교해 가장 ' + (askMost ? '큰' : '작은') + ' 수를 찾아요.', targetVal + '개인 ' + ans + '이에요.'],
          explanation: (askMost ? '가장 많은' : '가장 적은') + ' 학용품은 ' + targetVal + '개인 ' + ans + '입니다.',
          parentTip: '교과서 131쪽처럼 분류 결과를 보고 가장 많은 것과 가장 적은 것을 말해 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_5_lv1_why_classify_good',
      lessonIds: ['2-1-u5-l4'],
      level: 1,
      family: 'f_classify_benefit',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const ans = '항목별 개수를 쉽게 세고 비교할 수 있다';
        return {
          fp: 'u21_5_why_cls',
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          sourceTag: '교과서 개념 · 분류의 장점',
          prompt: '물건이나 자료를 기준에 따라 <b>분류하여 세면 좋은 점</b>으로 알맞은 것은?',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '물건의 전체 개수가 저절로 늘어난다',
            '기준을 마음대로 바꾸며 섞어 두어도 된다',
            '세어 보지 않아도 정확한 개수를 알 수 있다'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['흩어진 물건을 기준에 따라 나누어 놓으면 어떤 점이 편리할까요?', '항목별 개수를 한눈에 세고 비교하기 쉬워져요.'],
          explanation: '기준에 따라 분류하여 세면 항목별 개수를 빠짐없이 세고 비교하기 쉽습니다.',
          parentTip: '교과서 129쪽 3번처럼 분류하여 세면 좋은 점을 일상 정리 정돈과 연결해 이야기해 보세요.'
        };
      }
    },

    /* ======================== LV.2 핵심 유형 (13종) ======================== */
    {
      id: 'u21_5_lv2_two_good_criteria',
      lessonIds: ['2-1-u5-l1'],
      level: 2,
      family: 'f_two_criteria',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const cases = [
          { target: '옷장의 옷', ans: '색깔, 소매 길이', wrongs: ['색깔, 예쁜 옷', '멋진 옷, 비싼 옷', '소매 길이, 좋아하는 옷'] },
          { target: '찬장의 컵', ans: '손잡이 유무, 무늬 유무', wrongs: ['손잡이 유무, 예쁜 컵', '멋진 컵, 좋은 컵', '무늬 유무, 좋아하는 컵'] },
          { target: '자전거 보관소의 자전거', ans: '바퀴 수, 바구니 유무', wrongs: ['바퀴 수, 멋진 자전거', '빠른 자전거, 좋아하는 자전거', '바구니 유무, 예쁜 자전거'] },
          { target: '바구니의 단추', ans: '모양, 구멍 수', wrongs: ['모양, 예쁜 단추', '귀여운 단추, 멋진 단추', '구멍 수, 비싼 단추'] }
        ];
        const it = rng.pick(cases);
        return {
          fp: 'u21_5_2gc_' + it.target.slice(0, 4),
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l1',
          sourceTag: '익힘 원형 · 기준 2가지 찾기',
          prompt: '<b>' + it.target + '</b>' + ko.j(it.target, '을/를') + ' 누가 나누어도 똑같은 결과가 나오도록 분류하려고 합니다. <b>올바른 기준 2가지</b>가 짝지어진 것은?',
          visual: { type: 'clue-box', title: '분류 대상', clues: ['대상: <b>' + it.target + '</b>', '서로 다른 분명한 기준 2가지를 찾아요.'] },
          inputType: 'choice',
          choices: uniqueChoices(rng, it.ans, it.wrongs),
          answer: it.ans,
          answerDisplay: it.ans,
          hints: ['‘예쁜, 멋진, 좋아하는’ 같은 주관적 말은 제외해요.', '두 기준 모두 분명한 짝은 ‘' + it.ans + '’이에요.'],
          explanation: it.target + '에서 올바른 분류 기준 2가지는 ‘' + it.ans + '’입니다.',
          parentTip: '익힘 68쪽 3번·69쪽 5번 원형입니다. 한 대상에 여러 객관적 기준이 있을 수 있음을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_5_lv2_same_diff_result_why',
      lessonIds: ['2-1-u5-l1'],
      level: 2,
      family: 'f_same_diff_why',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const askDiff = rng.bool();
        if (askDiff) {
          const ans = '‘좋아하는 옷’은 사람마다 생각이 달라서';
          return {
            fp: 'u21_5_sdrw_diff',
            lessonId: (ctx && ctx.lessonId) || '2-1-u5-l1',
            sourceTag: '교과서 원리 · 결과가 다른 까닭',
            prompt: '같은 옷들을 슬기는 <b>‘좋아하는 옷과 좋아하지 않는 옷’</b>으로, 세미는 <b>‘윗옷과 아래옷’</b>으로 분류했습니다. 친구들과 비교했을 때 슬기의 결과가 서로 다르게 나온 까닭은?',
            visual: {
              type: 'classify-boxes',
              mode: 'boxes',
              title: '슬기와 세미의 기준 비교',
              boxes: [
                { title: '슬기 기준', items: ['좋아하는 옷', '좋아하지 않는 옷'] },
                { title: '세미 기준', items: ['윗옷', '아래옷'] }
              ]
            },
            inputType: 'choice',
            choices: uniqueChoices(rng, ans, [
              '옷의 개수가 친구마다 달라서',
              '윗옷과 아래옷은 구분할 수 없어서',
              '분류할 때 색깔을 안 봐서'
            ]),
            answer: ans,
            answerDisplay: ans,
            hints: ['친구마다 좋아하는 옷이 똑같을까요?', '사람마다 생각이 다른 기준은 결과가 다르게 나와요.'],
            explanation: '‘좋아하는 옷’은 사람마다 생각이 달라 분류 결과가 다르게 나오고, ‘윗옷과 아래옷’은 기준이 분명해 누가 해도 같습니다.',
            parentTip: '교과서 121쪽 2번 원형입니다. 분류 결과가 같아지려면 기준이 객관적이어야 함을 이해시켜 주세요.'
          };
        }
        const ans = '기준이 분명해 누가 나누어도 똑같아서';
        return {
          fp: 'u21_5_sdrw_same',
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l1',
          sourceTag: '교과서 원리 · 결과가 같은 까닭',
          prompt: '지아와 수찬이가 똑같은 옷을 모두 <b>‘윗옷과 아래옷’</b> 기준으로 분류했더니 결과가 똑같았습니다. 그 까닭은 무엇인가요?',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '두 친구가 좋아하는 옷이 우연히 같아서',
            '옷을 세지 않고 대충 나누어서',
            '모든 옷의 색깔이 똑같아서'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['윗옷과 아래옷은 누가 보아도 분명하게 구분할 수 있어요.', '정답은 ‘' + ans + '’이에요.'],
          explanation: '‘윗옷과 아래옷’은 기준이 분명하여 누가 분류해도 결과가 똑같이 나옵니다.',
          parentTip: '분류 기준이 분명할 때 결과가 일치한다는 교과서 핵심 원리를 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_5_lv2_guess_criteria_boxes',
      lessonIds: ['2-1-u5-l2'],
      level: 2,
      family: 'f_infer_crit',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'color',
            boxes: [{ title: '첫째 상자', items: ['사과', '딸기', '토마토'] }, { title: '둘째 상자', items: ['바나나', '레몬', '옥수수'] }],
            ans: '색깔에 따라',
            wrong: ['크기에 따라', '모양에 따라', '동물과 식물에 따라']
          },
          {
            fp: 'wing',
            boxes: [{ title: '첫째 상자', items: ['강아지', '고양이', '토끼'] }, { title: '둘째 상자', items: ['참새', '비둘기', '독수리'] }],
            ans: '날개가 있는 것과 없는 것',
            wrong: ['색깔에 따라', '크기에 따라', '물에 사는 것과 땅에 사는 것']
          },
          {
            fp: 'wheel',
            boxes: [{ title: '첫째 상자', items: ['자전거', '자동차', '버스'] }, { title: '둘째 상자', items: ['배', '잠수함', '열기구'] }],
            ans: '바퀴가 있는 것과 없는 것',
            wrong: ['색깔에 따라', '모양에 따라', '크기에 따라']
          },
          {
            fp: 'shape',
            boxes: [{ title: '첫째 상자', items: ['동전', '둥근 시계', '접시'] }, { title: '둘째 상자', items: ['공책', '칠판', '창문'] }],
            ans: '모양에 따라',
            wrong: ['색깔에 따라', '맛에 따라', '무게에 따라']
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_5_gcb_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l2',
          sourceTag: '익힘 핵심유형 · 분류 기준 추론',
          prompt: '두 상자에 담긴 물건의 공통점을 보고 <b>어떤 기준</b>으로 분류했는지 고르세요.',
          visual: { type: 'classify-boxes', mode: 'boxes', title: '두 상자로 나눈 결과', boxes: sc.boxes },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, sc.wrong),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['첫째 상자의 공통점과 둘째 상자의 공통점을 비교해 보세요.', '정답은 ‘' + sc.ans + '’이에요.'],
          explanation: '두 상자의 물건을 비교하면 ‘' + sc.ans + '’ 분류했음을 알 수 있습니다.',
          parentTip: '분류 결과를 보고 기준을 거꾸로 추론하는 핵심 연습입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv2_tagged_cards_chip',
      lessonIds: ['2-1-u5-l2'],
      level: 2,
      family: 'f_tagged_classify',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const scenarios = [
          {
            fp: 'btn_h4',
            title: '단추 카드 모음',
            kind: 'button',
            prompt: '단추 카드를 <b>구멍의 수</b>에 따라 분류하려고 합니다. <b>구멍이 4개인 단추</b>의 기호를 모두 써 보세요.',
            items: [
              { label: '㉠', color: 'red', shape: 'circle', holes: 4 },
              { label: '㉡', color: 'blue', shape: 'square', holes: 2 },
              { label: '㉢', color: 'yellow', shape: 'circle', holes: 2 },
              { label: '㉣', color: 'blue', shape: 'circle', holes: 4 },
              { label: '㉤', color: 'red', shape: 'triangle', holes: 2 },
              { label: '㉥', color: 'green', shape: 'square', holes: 4 }
            ],
            ansList: ['㉠', '㉣', '㉥'],
            hint: '색깔이나 모양은 보지 말고 구멍이 4개인 단추만 찾아요.'
          },
          {
            fp: 'sock_str',
            title: '양말 카드 모음',
            kind: 'sock',
            prompt: '양말을 <b>무늬</b>에 따라 분류하려고 합니다. <b>줄무늬 양말</b>의 기호를 모두 써 보세요.',
            items: [
              { label: '㉠', color: 'red', pattern: 'stripe' },
              { label: '㉡', color: 'blue', pattern: 'dot' },
              { label: '㉢', color: 'yellow', pattern: 'plain' },
              { label: '㉣', color: 'green', pattern: 'stripe' },
              { label: '㉤', color: 'red', pattern: 'dot' },
              { label: '㉥', color: 'blue', pattern: 'stripe' }
            ],
            ansList: ['㉠', '㉣', '㉥'],
            hint: '색깔은 보지 말고 가로 줄무늬가 있는 양말만 골라요.'
          },
          {
            fp: 'flag_tri',
            title: '깃발 카드 모음',
            kind: 'flag',
            prompt: '깃발을 <b>모양</b>에 따라 분류하려고 합니다. <b>삼각형 모양 깃발</b>의 기호를 모두 써 보세요.',
            items: [
              { label: '㉠', color: 'red', shape: 'rect', pattern: 'dot' },
              { label: '㉡', color: 'blue', shape: 'triangle', pattern: 'stripe' },
              { label: '㉢', color: 'yellow', shape: 'triangle', pattern: 'plain' },
              { label: '㉣', color: 'green', shape: 'rect', pattern: 'stripe' },
              { label: '㉤', color: 'red', shape: 'triangle', pattern: 'dot' },
              { label: '㉥', color: 'blue', shape: 'rect', pattern: 'plain' }
            ],
            ansList: ['㉡', '㉢', '㉤'],
            hint: '색깔이나 무늬는 보지 말고 세모 모양 깃발만 찾아요.'
          }
        ];
        const sc = rng.pick(scenarios);
        const ans = sc.ansList.join(' ');
        return {
          fp: 'u21_5_tcc_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l2',
          sourceTag: '교과서 원형 · 기호로 분류하기',
          prompt: sc.prompt,
          visual: { type: 'classify-tagged-cards', title: sc.title, kind: sc.kind, cols: 3, items: sc.items },
          inputType: 'chip-pad',
          chips: ['㉠', '㉡', '㉢', '㉣', '㉤', '㉥'],
          chipSeparator: ' ',
          answer: ans,
          acceptAnswers: makePermAccepts(sc.ansList, ' '),
          answerDisplay: sc.ansList.join(', '),
          hints: [sc.hint, '해당하는 기호는 ' + sc.ansList.join(', ') + ' 세 개예요.'],
          explanation: '주어진 기준에 맞는 카드는 ' + sc.ansList.join(', ') + '입니다.',
          parentTip: '교과서 132쪽 2번·익힘 70~71쪽 원형입니다. 기호 카드에서 지정된 속성 하나만 정확히 골라내게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_5_lv2_shop_match_classify',
      lessonIds: ['2-1-u5-l2'],
      level: 2,
      family: 'f_group_assign',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sets = [
          [
            { shop: '장난감 가게', items: ['인형', '블록', '로봇'] },
            { shop: '생선 가게', items: ['고등어', '갈치', '오징어'] },
            { shop: '신발 가게', items: ['운동화', '장화', '슬리퍼'] }
          ],
          [
            { shop: '학용품 가게', items: ['연필', '지우개', '공책'] },
            { shop: '과일 가게', items: ['사과', '바나나', '포도'] },
            { shop: '옷 가게', items: ['티셔츠', '바지', '외투'] }
          ]
        ];
        const set = rng.pick(sets);
        const tIdx = rng.int(0, 2);
        const target = set[tIdx];
        const others = set.filter(function (_, i) { return i !== tIdx; });
        const ans = target.items.join(', ');
        const wrongs = [
          [target.items[0], target.items[1], others[0].items[0]].join(', '),
          [target.items[0], others[1].items[1], target.items[2]].join(', '),
          [others[0].items[1], others[1].items[0], target.items[1]].join(', ')
        ];
        return {
          fp: 'u21_5_shopm_' + target.shop,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l2',
          sourceTag: '익힘 원형 · 가게별 분류',
          prompt: '물건을 파는 가게별로 분류하려고 합니다. <b>' + target.shop + '</b>에 들어갈 물건만 바르게 묶인 것을 고르세요.',
          visual: { type: 'clue-box', title: '가게 종류', clues: [set.map(function (s) { return s.shop; }).join(' / ')] },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, wrongs),
          answer: ans,
          answerDisplay: ans,
          hints: [target.shop + '에서 파는 물건이 아닌 것이 섞인 보기를 지워 보세요.', '정답은 ' + ans + '예요.'],
          explanation: target.shop + '에 알맞은 물건만 모은 묶음은 ' + ans + '입니다.',
          parentTip: '익힘 71쪽 3번 원형입니다. 기준(가게 종류)에 따라 알맞은 물건만 빠짐없이 골라 보세요.'
        };
      }
    },
    {
      id: 'u21_5_lv2_fill_table_3slots',
      lessonIds: ['2-1-u5-l3'],
      level: 2,
      family: 'f_count_board',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const items = buildBoard(rng, 10, 14);
        const byColor = rng.bool();
        const cats = byColor ? COLORS : SHAPES;
        const counts = cats.map(function (c) {
          return items.filter(function (x) { return byColor ? (x.colorId === c.id) : (x.shape === c.id); }).length;
        });
        if (counts.some(function (n) { return n === 0; })) return null;
        const critLabel = byColor ? '색깔' : '모양';
        const ansDisp = cats.map(function (c, i) { return c.name + ' ' + counts[i] + '개'; }).join(', ');
        return {
          fp: 'u21_5_ft3s_' + (byColor ? 'c' : 's') + '_' + counts.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          sourceTag: '교과서 원형 · 분류해 표 채우기',
          prompt: '도형 카드를 <b>' + critLabel + '에 따라</b> 분류해 세어 3칸을 모두 채워 보세요.',
          visual: { type: 'classify-board', title: '도형 카드 모음', items: items },
          inputType: 'multi-slot',
          slots: cats.map(function (c) { return { id: c.id, label: c.name + '(개)', maxLen: 2 }; }),
          answer: counts.map(String),
          answerDisplay: ansDisp,
          hints: [
            (byColor ? '모양은 보지 말고 색깔만' : '색깔은 보지 말고 모양만') + ' 하나씩 표시하며 세어 보세요.',
            '세 칸의 합이 전체 카드 수(' + items.length + '개)와 같은지 검산해 보세요.'
          ],
          explanation: critLabel + '별로 빠짐없이 세어 보면 ' + ansDisp + '입니다. (합계 ' + items.length + '개)',
          parentTip: '세 항목을 모두 센 뒤 합이 전체 개수와 일치하는지 검산하는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u21_5_lv2_tally_svg_read',
      lessonIds: ['2-1-u5-l3'],
      level: 2,
      family: 'f_tally_read',
      drillEligible: true,
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const themes = [
          { title: '단추 모양별 세기', head: '모양', labels: ['원', '삼각형', '사각형'], unit: '개' },
          { title: '재활용품 종류별 세기', head: '종류', labels: ['종이', '플라스틱', '캔'], unit: '개' }
        ];
        const th = rng.pick(themes);
        const vals = rng.shuffle([6, 7, 8, 9, 10, 11, 12, 13]).slice(0, 3);
        const askTotal = rng.bool();
        const total = vals[0] + vals[1] + vals[2];
        const tIdx = rng.int(0, 2);
        const ans = askTotal ? total : vals[tIdx];
        return {
          fp: 'u21_5_tsvg_' + th.head + '_' + vals.join('-') + '_' + (askTotal ? 'tot' : tIdx),
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          sourceTag: '교과서 원형 · 5개씩 묶어 세기',
          prompt: askTotal
            ? '5개씩 묶어 세면서 표시한 표입니다. 분류한 물건은 <b>모두 몇 개</b>인가요?'
            : '5개씩 묶어 세면서 표시한 표입니다. <b>' + th.labels[tIdx] + '</b>' + ko.j(th.labels[tIdx], '은/는') + ' 모두 몇 개인가요?',
          visual: {
            type: 'tally-table',
            title: th.title,
            headLabel: th.head,
            tallyHead: '세면서 표시하기 (한 묶음 = 5개)',
            showCountCol: false,
            rows: th.labels.map(function (lb, i) { return { label: lb, count: vals[i] }; })
          },
          inputType: 'keypad',
          answerUnit: th.unit,
          answer: String(ans),
          answerDisplay: ans + th.unit,
          hints: [
            '대각선으로 묶인 한 묶음은 5개예요. 묶음 수만큼 5씩 세고 남은 막대를 더해요.',
            askTotal
              ? (th.labels.map(function (lb, i) { return lb + ' ' + vals[i] + '개'; }).join(', ') + ' → 합계 ' + total + '개예요.')
              : (ko.w(th.labels[tIdx], '은/는') + ' ' + (Math.floor(vals[tIdx] / 5) * 5) + ' + ' + (vals[tIdx] % 5) + ' = ' + vals[tIdx] + '개예요.')
          ],
          explanation: askTotal
            ? (vals.join(' + ') + ' = ' + total + th.unit + '입니다.')
            : (ko.w(th.labels[tIdx], '은/는') + ' 5묶음 ' + Math.floor(vals[tIdx] / 5) + '개와 낱개 ' + (vals[tIdx] % 5) + '개이므로 ' + vals[tIdx] + th.unit + '입니다.'),
          parentTip: '교과서 128쪽 2번 원형입니다. 5개 묶음 표시를 5씩 뛰어 세기로 빠르게 읽도록 연습해 주세요.'
        };
      }
    },
    {
      id: 'u21_5_lv2_table_blank_find',
      lessonIds: ['2-1-u5-l3', '2-1-u5-l5'],
      level: 2,
      family: 'f_table_blank',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const c1 = rng.int(3, 8), c2 = rng.int(3, 8), c3 = rng.int(3, 8);
        const total = c1 + c2 + c3;
        const names = ['빨강', '파랑', '노랑'];
        const vals = [c1, c2, c3];
        const hide = rng.int(0, 2);
        const ans = vals[hide];
        return {
          fp: 'u21_5_tb_' + vals.join('-') + '_' + hide,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          sourceTag: '익힘 핵심유형 · 표 빈칸 역산',
          prompt: '블록 <b>' + total + '개</b>를 색깔에 따라 분류한 표입니다. <b>' + names[hide] + '</b> 칸(□)에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'data-table',
            title: '색깔에 따라 분류한 블록',
            rowHead: '색깔', valHead: '개수(개)',
            cols: names.map(function (lb, i) { return { label: lb, val: i === hide ? '□' : vals[i] }; }),
            totalVal: total
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: ['전체 합계 ' + total + '개에서 알고 있는 두 색깔의 합(' + (total - ans) + '개)을 빼요.', total + ' − ' + (total - ans) + ' = ' + ans + '개예요.'],
          explanation: total + ' − ' + (total - ans) + ' = ' + ans + '개입니다.',
          parentTip: '합계에서 나머지 항목의 합을 빼 빈칸을 찾는 핵심 역산 연습입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv2_jogakbo_count',
      lessonIds: ['2-1-u5-l3', '2-1-u5-l5'],
      level: 2,
      family: 'f_jogakbo_cls',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const keys = ['red', 'blue', 'yellow'];
        const pool = [];
        const c0 = rng.int(3, 5);
        const c1 = rng.int(3, 5);
        const c2 = 12 - c0 - c1;
        if (c2 < 2 || c2 > 6) return null;
        for (let i = 0; i < c0; i++) pool.push('red');
        for (let i = 0; i < c1; i++) pool.push('blue');
        for (let i = 0; i < c2; i++) pool.push('yellow');
        const flat = rng.shuffle(pool);
        const grid = [flat.slice(0, 4), flat.slice(4, 8), flat.slice(8, 12)];
        return {
          fp: 'u21_5_jgb_' + c0 + '_' + c1 + '_' + c2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          sourceTag: '교과서 원형 · 전통 조각보 분류',
          prompt: '전통 조각보에 쓰인 천 조각 <b>12개</b>를 <b>색깔별</b>로 분류해 세어 빈칸에 써넣으세요.',
          visual: {
            type: 'jogakbo-patch',
            title: '우리 반 전통 조각보 (12조각)',
            grid: grid,
            legend: keys
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'r', label: '빨강(개)', maxLen: 2 },
            { id: 'b', label: '파랑(개)', maxLen: 2 },
            { id: 'y', label: '노랑(개)', maxLen: 2 }
          ],
          answer: [String(c0), String(c1), String(c2)],
          answerDisplay: '빨강 ' + c0 + '개, 파랑 ' + c1 + '개, 노랑 ' + c2 + '개',
          hints: [
            '조각보의 윗줄부터 차례대로 빨(빨강), 파(파랑), 노(노랑) 개수를 세어 보세요.',
            '세 색깔의 합이 ' + c0 + ' + ' + c1 + ' + ' + c2 + ' = 12가 되어야 해요.'
          ],
          explanation: '빨강 ' + c0 + '개, 파랑 ' + c1 + '개, 노랑 ' + c2 + '개로 모두 12조각입니다.',
          parentTip: '교과서 134~135쪽 조각보 활동 원형입니다. 세 숫자의 합이 12인지 검산하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_5_lv2_diff_most_least',
      lessonIds: ['2-1-u5-l4', '2-1-u5-l5'],
      level: 2,
      family: 'f_result_diff',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const items = buildBoard(rng, 11, 15);
        const cnts = COLORS.map(function (c) {
          return items.filter(function (x) { return x.colorId === c.id; }).length;
        });
        const maxC = Math.max.apply(null, cnts);
        const minC = Math.min.apply(null, cnts);
        if (maxC === minC || minC === 0) return null;
        const diff = maxC - minC;
        return {
          fp: 'u21_5_dc_' + cnts.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          sourceTag: '익힘 핵심유형 · 최다·최소 차이',
          prompt: '도형 카드를 <b>색깔에 따라</b> 분류했을 때, 가장 <b>많은 색깔</b>과 가장 <b>적은 색깔</b>의 개수 차이는 몇 개인가요?',
          visual: { type: 'classify-board', title: '도형 카드 모음', items: items },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(diff),
          answerDisplay: diff + '개',
          hints: [
            '빨강 ' + cnts[0] + '개, 파랑 ' + cnts[1] + '개, 노랑 ' + cnts[2] + '개예요.',
            '가장 많은 수(' + maxC + ') − 가장 적은 수(' + minC + ') = ' + diff + '개예요.'
          ],
          explanation: '빨강 ' + cnts[0] + '개, 파랑 ' + cnts[1] + '개, 노랑 ' + cnts[2] + '개이므로 차이는 ' + maxC + ' − ' + minC + ' = ' + diff + '개입니다.',
          parentTip: '세 색깔의 개수를 먼저 적어 둔 뒤 최댓값에서 최솟값을 빼게 지도해 주세요.'
        };
      }
    },
    {
      id: 'u21_5_lv2_same_total_diff_crit',
      lessonIds: ['2-1-u5-l4', '2-1-u5-l5'],
      level: 2,
      family: 'f_total_invariant',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const r = rng.int(4, 7), b = rng.int(4, 7), y = rng.int(3, 6);
        const total = r + b + y;
        const c1 = rng.int(4, 7);
        const c2 = rng.int(4, 7);
        const c3 = total - c1 - c2;
        if (c3 < 2) return null;
        return {
          fp: 'u21_5_stdc_' + total + '_' + c1 + '_' + c2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          sourceTag: '교과서 원리 · 전체 합계 보존',
          prompt: '똑같은 도형 카드를 <b>색깔별</b>로 분류했더니 빨강 ' + r + '개, 파랑 ' + b + '개, 노랑 ' + y + '개였습니다. 이 카드를 다시 <b>모양별</b>로 분류했을 때 원 ' + c1 + '개, 삼각형 ' + c2 + '개였다면 <b>사각형</b>은 몇 개인가요?',
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(c3),
          answerDisplay: c3 + '개 (전체 ' + total + '개)',
          hints: [
            '기준을 바꾸어도 카드의 전체 개수(' + r + ' + ' + b + ' + ' + y + ' = ' + total + '개)는 변하지 않아요.',
            '사각형 = ' + total + ' − (' + c1 + ' + ' + c2 + ') = ' + c3 + '개예요.'
          ],
          explanation: '기준을 바꾸어도 전체 개수는 ' + total + '개로 같으므로 사각형은 ' + total + ' − ' + (c1 + c2) + ' = ' + c3 + '개입니다.',
          parentTip: '‘기준이 달라도 전체 합계는 같다’는 5단원 핵심 원리를 문제 해결에 적용하는 유형입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv2_same_count_items',
      lessonIds: ['2-1-u5-l4'],
      level: 2,
      family: 'f_result_read',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const same = rng.int(4, 6);
        const other = rng.int(7, 9);
        const sports = rng.shuffle(['축구', '태권도', '수영']);
        const pairTxt = function (a, b) { return ko.w(a, '과/와') + ' ' + b; };
        const ans = pairTxt(sports[0], sports[2]);
        const cols = rng.shuffle([
          { label: sports[0], val: same },
          { label: sports[1], val: other },
          { label: sports[2], val: same }
        ]);
        return {
          fp: 'u21_5_samec_' + same + '_' + other + '_' + sports[0] + '_' + sports[2],
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          sourceTag: '익힘 핵심유형 · 같은 수 찾기',
          prompt: '우리 반 친구들이 좋아하는 운동을 분류한 표입니다. <b>학생 수가 서로 같은 두 운동</b>을 고르세요.',
          visual: {
            type: 'data-table',
            title: '좋아하는 운동별 학생 수',
            rowHead: '운동', valHead: '학생 수(명)',
            cols: cols,
            totalVal: same + other + same
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [pairTxt(sports[0], sports[1]), pairTxt(sports[1], sports[2]), '모두 다르다']),
          answer: ans,
          answerDisplay: ans + ' (각 ' + same + '명)',
          hints: ['표에서 똑같은 숫자가 적힌 두 칸을 찾아요.', ko.w(ans, '이/가') + ' 모두 ' + same + '명으로 같아요.'],
          explanation: ko.w(ans, '이/가') + ' 모두 ' + same + '명으로 학생 수가 같습니다.',
          parentTip: '분류표에서 수가 같은 항목을 찾아 문장으로 말해 보는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv2_result_decision',
      lessonIds: ['2-1-u5-l4', '2-1-u5-l5'],
      level: 2,
      family: 'f_result_decision',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const scenarios = [
          {
            title: '우리 반 우산 길이별 분류',
            rowHead: '우산 길이', valHead: '개수(개)', unit: '개',
            labels: ['긴 우산', '짧은 우산', '어린이 우산'],
            prompt: '우리 반 우산을 분류한 표입니다. 우산꽂이 칸을 <b>가장 많이 준비해야 하는 우산</b>은 무엇인가요?',
            extra: '모두 같게 준비함'
          },
          {
            title: '우리 반이 자주 쓰는 연필',
            rowHead: '연필 종류', valHead: '자루 수', unit: '자루',
            labels: ['육각 연필', '둥근 연필', '삼각 연필', '색연필'],
            prompt: '학생들이 사용하는 연필을 분류한 표입니다. 문방구에서 <b>가장 많이 준비해 두면 좋은 연필</b>은 무엇인가요?',
            extra: null
          },
          {
            title: '학급 잔치 좋아하는 과일',
            rowHead: '과일', valHead: '학생 수(명)', unit: '명',
            labels: ['사과', '바나나', '귤', '포도'],
            prompt: '좋아하는 과일을 분류한 표입니다. 학급 잔치 간식으로 <b>가장 많이 준비해야 할 과일</b>은 무엇인가요?',
            extra: null
          }
        ];
        const sc = rng.pick(scenarios);
        const vals = rng.shuffle([3, 4, 5, 6, 7, 8, 9, 10, 11]).slice(0, sc.labels.length);
        const maxVal = Math.max.apply(null, vals);
        const ans = sc.labels[vals.indexOf(maxVal)];
        const total = vals.reduce(function (s, v) { return s + v; }, 0);
        const choiceList = sc.extra ? sc.labels.concat([sc.extra]) : sc.labels.slice();
        return {
          fp: 'u21_5_rdec_' + sc.rowHead + '_' + vals.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          sourceTag: '익힘 원형 · 분류 결과 활용',
          prompt: sc.prompt,
          visual: {
            type: 'data-table',
            title: sc.title,
            rowHead: sc.rowHead, valHead: sc.valHead,
            cols: sc.labels.map(function (lb, i) { return { label: lb, val: vals[i] }; }),
            totalVal: total
          },
          inputType: 'choice',
          choices: rng.shuffle(choiceList),
          answer: ans,
          answerDisplay: ans + ' (' + maxVal + sc.unit + ')',
          hints: ['가장 많은 항목을 찾으면 가장 많이 준비해야 할 물건을 알 수 있어요.', '가장 큰 숫자는 ' + maxVal + '이므로 정답은 ' + ans + '이에요.'],
          explanation: ko.w(ans, '이/가') + ' ' + maxVal + sc.unit + '로 가장 많으므로 ' + ko.w(ans, '을/를') + ' 가장 많이 준비해야 합니다.',
          parentTip: '익힘 74쪽 1번·75쪽 2번 원형입니다. 분류 결과를 실생활 의사결정으로 연결해 주세요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-1-u5', templates);
})(window);
