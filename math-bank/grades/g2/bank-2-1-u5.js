/* =========================================================
   grades/g2/bank-2-1-u5.js · 2학년 1학기 5단원 [분류하기] 문제은행
   - 2022 개정 2-1 교과서(116~135쪽) & 수학익힘(67~76쪽) 100% 준수
   - 5개 전 차시 × 4단계(개념·유형·응용·심화) 완전 커버 · 40종 파라미터 템플릿
   - 선행 금지: '그래프', '막대그래프', '그림그래프', '×', '÷' 절대 금지!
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

  function toTally(n) {
    const groups = Math.floor(n / 5);
    const rem = n % 5;
    const parts = [];
    for (let i = 0; i < groups; i++) parts.push('|||||');
    if (rem > 0) parts.push('|'.repeat(rem));
    return parts.join(' ');
  }

  function uniqueChoices(rng, correct, candidates) {
    const set = [correct];
    candidates.forEach(function (c) {
      if (c && set.indexOf(c) === -1 && set.length < 4) set.push(c);
    });
    return rng.shuffle(set);
  }

  function buildBoard(rng, totalMin, totalMax) {
    const items = [];
    const total = rng.int(totalMin || 10, totalMax || 15);
    for (let i = 0; i < total; i++) {
      const col = rng.pick(COLORS);
      const shp = rng.pick(SHAPES);
      const sz = rng.bool() ? 'lg' : 'sm';
      items.push({ shape: shp.id, color: col.hex, colorId: col.id, colorName: col.name, shapeName: shp.name, size: sz });
    }
    return items;
  }

  const templates = [
    /* ======================== LV.1 개념문제 (11종) ======================== */
    {
      id: 'u21_5_lv1_good_criteria',
      lessonIds: ['2-1-u5-l1'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const askBad = rng.bool();
        if (askBad) {
          const bad = rng.pick(['예쁜 모양', '맛있는 과일', '좋아하는 동물', '멋진 옷', '재미있는 책']);
          const goods = rng.shuffle(['색깔', '모양', '크기', '바퀴가 있는 것과 없는 것', '다리가 4개인 것과 2개인 것']).slice(0, 3);
          return {
            fp: 'u21_5_badc_' + bad,
            lessonId: (ctx && ctx.lessonId) || '2-1-u5-l1',
            sourceTag: '교과서 개념',
            prompt: '다음 중에서 <b>분류 기준이 될 수 없는 것</b>을 고르세요.',
            inputType: 'choice',
            choices: uniqueChoices(rng, bad, goods),
            answer: bad,
            answerDisplay: bad,
            hints: ['분류 기준은 누가 분류해도 결과가 똑같이 나와야 해요!', '사람마다 생각이 달라지는 기준을 찾아보세요.', '‘' + bad + '’은 사람마다 생각이 다르므로 기준이 될 수 없어요!'],
            explanation: '‘' + bad + '’은 사람마다 기준이 달라지므로 올바른 분류 기준이 될 수 없습니다.',
            parentTip: '객관적인 기준(색깔·모양·크기)과 주관적인 기준(예쁜 것·맛있는 것)을 구별하는 핵심 개념입니다.'
          };
        }
        const good = rng.pick(['색깔에 따라', '모양에 따라', '크기에 따라', '날개가 있는 것과 없는 것']);
        const bads = ['예쁜 것과 안 예쁜 것', '맛있는 것과 맛없는 것', '내가 좋아하는 것과 싫어하는 것'];
        return {
          fp: 'u21_5_goodc_' + good,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l1',
          sourceTag: '교과서 개념',
          prompt: '다음 중에서 <b>올바른 분류 기준이 될 수 있는 것</b>을 고르세요.',
          inputType: 'choice',
          choices: uniqueChoices(rng, good, bads),
          answer: good,
          answerDisplay: good,
          hints: ['누가 분류해도 똑같은 결과가 나오는 분명한 기준을 찾아요!', '예쁘다·맛있다·좋아한다는 사람마다 생각이 달라요.', '정답은 ‘' + good + '’이에요!'],
          explanation: '‘' + good + '’는 누구나 똑같이 분류할 수 있는 분명한 기준입니다.',
          parentTip: '집 안 장난감이나 옷을 어떤 기준으로 분류하면 좋을지 아이와 함께 정해 보세요.'
        };
      }
    },
    {
      id: 'u21_5_lv1_animal_legs_criteria',
      lessonIds: ['2-1-u5-l1'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const ans = '다리가 2개인 동물과 다리가 4개인 동물';
        return {
          fp: 'u21_5_aleg',
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l1',
          sourceTag: '익힘 핵심개념',
          prompt: '<b>강아지, 닭, 토끼, 오리, 고양이</b> 5마리의 동물을 분명한 기준으로 분류하려고 합니다. 알맞은 분류 기준을 고르세요.',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '귀여운 동물과 안 귀여운 동물',
            '내가 키우고 싶은 동물과 싫은 동물',
            '착한 동물과 무서운 동물'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '강아지·토끼·고양이는 다리가 4개, 닭·오리는 다리가 2개예요!',
            '누가 나누어도 똑같은 결과가 나오는 기준은 ‘' + ans + '’이에요!'
          ],
          explanation: '다리의 개수는 누가 세어도 똑같으므로 ‘' + ans + '’이 바른 분류 기준입니다.',
          parentTip: '동물 카드(다리의 수, 날개 유무, 사는 곳)는 교과서 5단원 대표 분류 소재입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv1_count_by_color',
      lessonIds: ['2-1-u5-l3'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const items = buildBoard(rng, 10, 14);
        const target = rng.pick(COLORS);
        const cnt = items.filter(function (x) { return x.colorId === target.id; }).length;
        if (cnt === 0) return null;
        return {
          fp: 'u21_5_ccol_' + target.id + '_' + cnt + '_' + items.length,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          sourceTag: '교과서 개념',
          prompt: '도형 카드를 <b>색깔에 따라</b> 분류하려고 합니다. <b>' + target.name + '</b> 카드는 모두 몇 개인가요?',
          visual: { type: 'classify-board', title: '도형 카드 모음', items: items },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(cnt),
          answerDisplay: cnt + '개',
          hints: ['모양은 신경 쓰지 말고 오직 ' + target.name + ' 색깔만 찾아요!', '왼쪽 위부터 한 줄씩 차례로 세어 보세요.', target.name + ' 카드는 모두 ' + cnt + '개예요!'],
          explanation: '색깔을 기준으로 ' + target.name + ' 카드를 모두 세어 보면 ' + cnt + '개입니다.',
          parentTip: '색깔 기준으로 분류할 때는 모양(원·삼각형·사각형)을 무시하고 색만 보도록 짚어 주세요.'
        };
      }
    },
    {
      id: 'u21_5_lv1_count_by_shape',
      lessonIds: ['2-1-u5-l3'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const items = buildBoard(rng, 10, 14);
        const target = rng.pick(SHAPES);
        const cnt = items.filter(function (x) { return x.shape === target.id; }).length;
        if (cnt === 0) return null;
        return {
          fp: 'u21_5_cshp_' + target.id + '_' + cnt + '_' + items.length,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          sourceTag: '교과서 개념',
          prompt: '도형 카드를 <b>모양에 따라</b> 분류하려고 합니다. <b>' + target.name + '</b> 카드는 모두 몇 개인가요?',
          visual: { type: 'classify-board', title: '도형 카드 모음', items: items },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(cnt),
          answerDisplay: cnt + '개',
          hints: ['색깔은 신경 쓰지 말고 오직 ' + target.name + ' 모양만 세어요!', '차례대로 하나씩 짚으며 세어 보세요.', target.name + ' 카드는 모두 ' + cnt + '개예요!'],
          explanation: '모양을 기준으로 ' + target.name + ' 카드를 세어 보면 ' + cnt + '개입니다.',
          parentTip: '모양 기준 분류에서는 색깔에 헷갈리지 않고 모양만 골라 세는 집중력을 기릅니다.'
        };
      }
    },
    {
      id: 'u21_5_lv1_table_total_cls',
      lessonIds: ['2-1-u5-l3', '2-1-u5-l5'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const c1 = rng.int(3, 8), c2 = rng.int(3, 8), c3 = rng.int(3, 8);
        const total = c1 + c2 + c3;
        return {
          fp: 'u21_5_tot_' + c1 + '_' + c2 + '_' + c3,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          sourceTag: '교과서 개념',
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
          hints: ['세 모양의 단추 개수를 모두 더해요!', c1 + ' + ' + c2 + ' + ' + c3 + '을 차례로 더해 보세요.', '모두 ' + total + '개예요!'],
          explanation: c1 + ' + ' + c2 + ' + ' + c3 + ' = ' + total + '개입니다.',
          parentTip: '분류한 뒤 항목별 수를 모두 더해 원래 물건 개수와 같은지 검산하는 습관이 중요합니다.'
        };
      }
    },
    {
      id: 'u21_5_lv1_result_most_least',
      lessonIds: ['2-1-u5-l4', '2-1-u5-l5'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const vals = rng.shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
        const labels = ['연필', '지우개', '색연필', '풀'];
        const askMost = rng.bool();
        const targetVal = askMost ? Math.max.apply(null, vals) : Math.min.apply(null, vals);
        const ans = labels[vals.indexOf(targetVal)];
        return {
          fp: 'u21_5_ml_' + vals.join('-') + '_' + askMost,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          sourceTag: '교과서 개념',
          prompt: '학용품을 종류별로 분류한 결과입니다. 가장 <b>' + (askMost ? '많은' : '적은') + '</b> 학용품은 무엇인가요?',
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
          hints: ['네 숫자를 비교해 가장 ' + (askMost ? '큰' : '작은') + ' 수를 찾아보세요.', '가장 ' + (askMost ? '큰' : '작은') + ' 수는 ' + targetVal + '개예요.', '정답은 ' + ans + '이에요!'],
          explanation: (askMost ? '가장 많은' : '가장 적은') + ' 학용품은 ' + targetVal + '개인 ' + ans + '입니다.',
          parentTip: '분류 결과를 보고 ‘무엇이 가장 많고 적은지’ 문장으로 말해 보게 하세요.'
        };
      }
    },
    {
      id: 'u21_5_lv1_how_many_groups_made',
      lessonIds: ['2-1-u5-l2'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const qs = [
          { q: '가위, 연필, 지우개, 풀, 자를 <b>‘손잡이가 있는 것과 없는 것’</b>으로 분류하면 모두 몇 가지로 나뉘나요?', ans: 2, hint: '‘손잡이가 있는 것’과 ‘손잡이가 없는 것’ 2가지예요!' },
          { q: '빨강·파랑·노랑·초록 4가지 색깔의 색종이를 <b>‘색깔에 따라’</b> 분류하면 모두 몇 가지로 나뉘나요?', ans: 4, hint: '빨강, 파랑, 노랑, 초록 4가지로 나뉘어요!' },
          { q: '원, 삼각형, 사각형 모양 블록을 <b>‘모양에 따라’</b> 분류하면 모두 몇 가지로 나뉘나요?', ans: 3, hint: '원, 삼각형, 사각형 3가지로 나뉘어요!' }
        ];
        const it = rng.pick(qs);
        return {
          fp: 'u21_5_gcnt_' + it.ans,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l2',
          sourceTag: '익힘 핵심개념',
          prompt: it.q,
          inputType: 'keypad',
          answerUnit: '가지',
          answer: String(it.ans),
          answerDisplay: it.ans + '가지',
          hints: [it.hint, '정답은 ' + it.ans + '가지예요!'],
          explanation: it.hint,
          parentTip: '분류 기준에 따라 몇 개의 묶음(항목)으로 나뉘는지 먼저 확인하는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv1_read_item_count_table',
      lessonIds: ['2-1-u5-l4'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const vals = rng.shuffle([3, 4, 5, 6, 7, 8]).slice(0, 4);
        const labels = ['봄', '여름', '가을', '겨울'];
        const idx = rng.int(0, 3);
        return {
          fp: 'u21_5_rtbl_' + vals.join('-') + '_' + idx,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          sourceTag: '교과서 개념',
          prompt: '우리 반 친구들이 좋아하는 계절을 분류한 표입니다. <b>' + labels[idx] + '</b>을 좋아하는 친구는 몇 명인가요?',
          visual: {
            type: 'data-table',
            title: '좋아하는 계절별 학생 수',
            rowHead: '계절', valHead: '학생 수(명)',
            cols: labels.map(function (lb, i) { return { label: lb, val: vals[i] }; }),
            totalVal: vals[0] + vals[1] + vals[2] + vals[3]
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(vals[idx]),
          answerDisplay: vals[idx] + '명',
          hints: [labels[idx] + ' 칸 바로 아래에 적힌 숫자를 읽어 보세요.', vals[idx] + '명이에요!'],
          explanation: labels[idx] + ' 칸의 학생 수는 ' + vals[idx] + '명입니다.',
          parentTip: '분류 결과 표의 각 칸을 정확히 읽는 기초 연습입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv1_why_bad_criteria',
      lessonIds: ['2-1-u5-l1'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const bad = rng.pick(['재미있는 책', '예쁜 옷', '맛있는 과일', '귀여운 동물']);
        const ans = '사람마다 기준이 달라 분류 결과가 다르게 나오기 때문입니다.';
        return {
          fp: 'u21_5_wbad_' + bad,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l1',
          sourceTag: '익힘 핵심개념',
          prompt: '<b>‘' + bad + '’</b>은 분류 기준으로 알맞지 않습니다. 그 까닭으로 가장 알맞은 것을 고르세요.',
          visual: {
            type: 'clue-box',
            title: '분류 기준 점검',
            clues: ['정해 본 기준: <b>' + bad + '</b>']
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '물건의 개수가 너무 적기 때문입니다.',
            '누가 나누어도 항상 똑같은 결과가 나오기 때문입니다.',
            '색깔이 한 가지뿐이기 때문입니다.'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '친구마다 ‘' + bad + '’이라고 생각하는 대상이 같을까요?',
            '사람마다 생각이 달라 분류 결과가 달라지므로 올바른 기준이 아니에요!'
          ],
          explanation: '‘' + bad + '’처럼 사람마다 생각이 다른 기준은 분류 결과가 달라지므로 알맞지 않습니다.',
          parentTip: '익힘 69쪽 4번처럼 주관적 기준이 안 되는 까닭을 아이 자신의 말로 설명하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_5_lv1_animal_legs_group',
      lessonIds: ['2-1-u5-l2'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const groups = [
          { legs: '0개', list: ['물고기', '달팽이', '뱀'] },
          { legs: '2개', list: ['닭', '오리', '참새'] },
          { legs: '4개', list: ['강아지', '토끼', '고양이'] }
        ];
        const targetIdx = rng.int(0, 2);
        const target = groups[targetIdx];
        const others = groups.filter(function (_, i) { return i !== targetIdx; });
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
          sourceTag: '교과서 개념',
          prompt: '동물 카드를 <b>다리의 수(0개, 2개, 4개)</b> 기준으로 분류하려고 합니다. <b>다리가 ' + target.legs + '인 동물</b> 묶음으로 알맞은 것을 고르세요.',
          visual: {
            type: 'clue-box',
            title: '동물 카드 모음',
            clues: [allAnimals.join(' · ')]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, wrongs),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '각 동물의 다리가 몇 개인지 하나씩 떠올려 보세요.',
            '물고기·달팽이·뱀은 0개, 닭·오리·참새는 2개, 강아지·토끼·고양이는 4개예요!'
          ],
          explanation: '다리가 ' + target.legs + '인 동물은 ' + ans + '입니다.',
          parentTip: '교과서 123쪽 2번처럼 다리 수(0개/2개/4개) 기준으로 동물을 정확히 분류해 보세요.'
        };
      }
    },
    {
      id: 'u21_5_lv1_vehicle_place_count',
      lessonIds: ['2-1-u5-l3'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.8,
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
          fp: 'u21_5_vplc_' + target.place + '_' + counts.join('-') + '_' + shuffled.slice(0, 2).join(''),
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          sourceTag: '교과서 개념',
          prompt: '탈것 카드를 <b>움직이는 장소(땅, 하늘, 물)</b>에 따라 분류했을 때, <b>' + target.place + '</b>에서 움직이는 탈것은 모두 몇 대인가요?',
          visual: {
            type: 'survey-cards',
            title: '탈것 카드 모음',
            items: shuffled
          },
          inputType: 'keypad',
          answerUnit: '대',
          answer: String(ans),
          answerDisplay: ans + '대',
          hints: [
            target.place + '에서 움직이는 탈것은 ' + target.list.join(', ') + '이에요.',
            '카드 모음에서 해당하는 카드를 빠짐없이 세어 보세요.',
            '모두 ' + ans + '대예요!'
          ],
          explanation: target.place + '에서 움직이는 탈것 카드를 모두 세면 ' + ans + '대입니다.',
          parentTip: '교과서 126~127쪽 1번처럼 탈것을 움직이는 장소별로 분류해 세는 활동입니다.'
        };
      }
    },

    /* ======================== LV.2 유형문제 (12종) ======================== */
    {
      id: 'u21_5_lv2_guess_criteria',
      lessonIds: ['2-1-u5-l2'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const cases = [
          {
            clues: ['첫째 모둠: 사과, 딸기, 토마토', '둘째 모둠: 바나나, 레몬, 옥수수'],
            ans: '색깔에 따라',
            wrong: ['크기에 따라', '모양에 따라', '동물과 식물에 따라']
          },
          {
            clues: ['첫째 모둠: 강아지, 고양이, 토끼', '둘째 모둠: 참새, 비둘기, 독수리'],
            ans: '날개가 있는 것과 없는 것',
            wrong: ['색깔에 따라', '크기에 따라', '물에 사는 것과 땅에 사는 것']
          },
          {
            clues: ['첫째 모둠: 자전거, 자동차, 버스', '둘째 모둠: 배, 잠수함, 열기구'],
            ans: '바퀴가 있는 것과 없는 것',
            wrong: ['색깔에 따라', '모양에 따라', '크기에 따라']
          },
          {
            clues: ['첫째 모둠: 동전, 시계, 접시', '둘째 모둠: 공책, 칠판, 창문'],
            ans: '모양에 따라 (원과 사각형)',
            wrong: ['색깔에 따라', '맛에 따라', '무게에 따라']
          }
        ];
        const it = rng.pick(cases);
        return {
          fp: 'u21_5_gc_' + it.ans,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l2',
          sourceTag: '익힘 핵심유형',
          prompt: '다음과 같이 두 모둠으로 나누었습니다. <b>어떤 기준</b>으로 분류했는지 고르세요.',
          visual: { type: 'clue-box', title: '분류한 결과', clues: it.clues },
          inputType: 'choice',
          choices: uniqueChoices(rng, it.ans, it.wrong),
          answer: it.ans,
          answerDisplay: it.ans,
          hints: ['첫째 모둠의 공통점과 둘째 모둠의 공통점을 찾아보세요.', '두 모둠이 딱 갈라지는 분명한 특징이 있어요!', '정답은 ‘' + it.ans + '’이에요!'],
          explanation: '두 모둠의 공통점을 비교하면 ' + ko.w('‘' + it.ans + '’', '으로/로') + ' 분류했음을 알 수 있습니다.',
          parentTip: '이미 분류된 결과를 보고 거꾸로 분류 기준을 찾아내는 익힘책 핵심 유형입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv2_diff_two_groups',
      lessonIds: ['2-1-u5-l4', '2-1-u5-l5'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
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
          sourceTag: '익힘 핵심유형',
          prompt: '도형 카드를 <b>색깔에 따라</b> 분류했을 때, 가장 <b>많은 색깔</b>과 가장 <b>적은 색깔</b>의 개수 차이는 몇 개인가요?',
          visual: { type: 'classify-board', title: '도형 카드 모음', items: items },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(diff),
          answerDisplay: diff + '개',
          hints: ['빨강 ' + cnts[0] + '개, 파랑 ' + cnts[1] + '개, 노랑 ' + cnts[2] + '개예요.', '가장 많은 수(' + maxC + ')에서 가장 적은 수(' + minC + ')를 빼요!', maxC + ' − ' + minC + ' = ' + diff + '개 차이예요!'],
          explanation: '빨강 ' + cnts[0] + '개, 파랑 ' + cnts[1] + '개, 노랑 ' + cnts[2] + '개이므로 차이는 ' + maxC + ' − ' + minC + ' = ' + diff + '개입니다.',
          parentTip: '세 색깔의 개수를 먼저 모두 적어 두고 가장 큰 수와 작은 수를 빼도록 안내해 주세요.'
        };
      }
    },
    {
      id: 'u21_5_lv2_table_blank_find',
      lessonIds: ['2-1-u5-l3', '2-1-u5-l5'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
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
          sourceTag: '익힘 핵심유형',
          prompt: '블록 <b>' + total + '개</b>를 색깔에 따라 분류한 결과입니다. <b>' + names[hide] + '</b> 칸(□)에 알맞은 수는 얼마인가요?',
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
          hints: ['전체 합계는 ' + total + '개예요.', '알고 있는 두 색깔의 합은 ' + (total - ans) + '개예요.', total + ' − ' + (total - ans) + ' = ' + ans + '개예요!'],
          explanation: total + ' − ' + (total - ans) + ' = ' + ans + '개입니다.',
          parentTip: '합계에서 나머지 항목의 합을 빼 빈칸을 찾는 기본 역산 연습입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv2_size_classify',
      lessonIds: ['2-1-u5-l3'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const items = buildBoard(rng, 10, 14);
        const askBig = rng.bool();
        const cnt = items.filter(function (x) { return askBig ? x.size === 'lg' : x.size === 'sm'; }).length;
        if (cnt === 0 || cnt === items.length) return null;
        return {
          fp: 'u21_5_sz_' + (askBig ? 'lg' : 'sm') + '_' + cnt + '_' + items.length,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          sourceTag: '익힘 핵심유형',
          prompt: '도형 카드를 <b>크기에 따라</b> 분류하려고 합니다. <b>' + (askBig ? '큰' : '작은') + ' 도형</b>은 모두 몇 개인가요?',
          visual: { type: 'classify-board', title: '크기가 다른 도형 카드', items: items },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(cnt),
          answerDisplay: cnt + '개',
          hints: ['색깔과 모양은 보지 말고 도형의 크기만 비교해 보세요!', (askBig ? '큰' : '작은') + ' 도형을 하나씩 세어 보세요.', '모두 ' + cnt + '개예요!'],
          explanation: '크기 기준으로 ' + (askBig ? '큰' : '작은') + ' 도형을 세면 ' + cnt + '개입니다.',
          parentTip: '색깔·모양뿐 아니라 ‘크기’도 훌륭한 분류 기준이 됨을 직접 세어 보며 익힙니다.'
        };
      }
    },
    {
      id: 'u21_5_lv2_same_total_diff_crit',
      lessonIds: ['2-1-u5-l4', '2-1-u5-l5'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.8,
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
          sourceTag: '익힘 핵심유형',
          prompt: '같은 도형 카드를 <b>색깔별</b>로 분류했더니 빨강 ' + r + '개, 파랑 ' + b + '개, 노랑 ' + y + '개였습니다. 이 카드를 다시 <b>모양별</b>로 분류했을 때 원 ' + c1 + '개, 삼각형 ' + c2 + '개였다면 <b>사각형</b>은 몇 개인가요?',
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(c3),
          answerDisplay: c3 + '개 (전체 ' + total + '개)',
          hints: ['기준을 바꾸어도 카드의 전체 개수는 변하지 않아요!', '전체 개수 = ' + r + ' + ' + b + ' + ' + y + ' = ' + total + '개예요.', '사각형 = ' + total + ' − (' + c1 + ' + ' + c2 + ') = ' + c3 + '개예요!'],
          explanation: '전체 개수는 ' + total + '개로 같으므로 사각형은 ' + total + ' − ' + (c1 + c2) + ' = ' + c3 + '개입니다.',
          parentTip: '‘분류 기준이 달라도 전체 합계는 같다!’는 5단원 최고의 핵심 원리입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv2_same_count_items_cls',
      lessonIds: ['2-1-u5-l4'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const same = rng.int(4, 6);
        const other = rng.int(7, 9);
        const sports = rng.shuffle(['축구', '태권도', '수영']);
        const pairText = function (a, b) {
          return (MathBank.helpers ? MathBank.helpers.withJosa(a, '과/와') : a + '와') + ' ' + b;
        };
        const ans = pairText(sports[0], sports[2]);
        const ansSubj = MathBank.helpers ? MathBank.helpers.withJosa(ans, '이/가') : ans + '이';
        const cols = rng.shuffle([
          { label: sports[0], val: same },
          { label: sports[1], val: other },
          { label: sports[2], val: same }
        ]);
        const wrongPairs = [
          pairText(sports[0], sports[1]),
          pairText(sports[1], sports[2]),
          '모두 다르다'
        ];
        return {
          fp: 'u21_5_samec_' + same + '_' + other + '_' + sports[0] + '_' + sports[2],
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          sourceTag: '익힘 핵심유형',
          prompt: '우리 반 친구들이 좋아하는 운동을 분류한 표입니다. <b>좋아하는 학생 수가 서로 같은 운동</b>을 고르세요.',
          visual: {
            type: 'data-table',
            title: '좋아하는 운동별 학생 수',
            rowHead: '운동', valHead: '학생 수(명)',
            cols: cols,
            totalVal: same + other + same
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, wrongPairs),
          answer: ans,
          answerDisplay: ans + ' (각 ' + same + '명)',
          hints: ['표에서 같은 숫자가 적힌 두 칸을 찾아보세요!', ansSubj + ' 모두 ' + same + '명으로 같아요!'],
          explanation: ansSubj + ' 모두 ' + same + '명으로 학생 수가 같습니다.',
          parentTip: '분류 결과 표에서 수가 같은 항목을 찾아 문장으로 말하는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv2_sum_two_categories',
      lessonIds: ['2-1-u5-l4', '2-1-u5-l5'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const a = rng.int(4, 8), b = rng.int(5, 9), c = rng.int(3, 6), d = rng.int(2, 5);
        const ans = a + c;
        return {
          fp: 'u21_5_sum2_' + a + '_' + b + '_' + c + '_' + d,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          sourceTag: '익힘 핵심유형',
          prompt: '과일을 종류별로 분류한 표입니다. <b>사과</b>와 <b>포도</b>는 합쳐서 모두 몇 개인가요?',
          visual: {
            type: 'data-table',
            title: '과일별 개수',
            rowHead: '과일', valHead: '개수(개)',
            cols: [
              { label: '사과', val: a },
              { label: '바나나', val: b },
              { label: '포도', val: c },
              { label: '딸기', val: d }
            ],
            totalVal: a + b + c + d
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: ['사과는 ' + a + '개, 포도는 ' + c + '개예요.', a + ' + ' + c + ' = ' + ans + '개예요!'],
          explanation: '사과(' + a + '개) + 포도(' + c + '개) = ' + ans + '개입니다.',
          parentTip: '질문에서 묻는 두 항목만 골라 더하는 표 읽기 연습입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv2_why_classify_good',
      lessonIds: ['2-1-u5-l3', '2-1-u5-l4'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const ans = '각 항목이 몇 개인지 한눈에 쉽게 세고 비교할 수 있다.';
        return {
          fp: 'u21_5_why_cls',
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          sourceTag: '익힘 핵심유형',
          prompt: '자료를 기준에 따라 <b>분류하여 세면 좋은 점</b>으로 가장 알맞은 것을 고르세요.',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '자료의 전체 개수가 저절로 늘어난다.',
            '분류 기준을 마음대로 계속 바꾸어도 된다.',
            '세지 않고도 정확한 숫자를 알 수 있다.'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['흩어져 있는 물건을 종류별로 모으면 빠뜨리지 않고 세어 비교하기 쉬워요!'],
          explanation: '기준에 따라 분류하여 세면 각 항목의 수를 빠뜨리지 않고 쉽게 비교할 수 있습니다.',
          parentTip: '5단원의 학습 목표(분류의 필요성 이해)를 확인하는 개념 문항입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv2_two_good_criteria',
      lessonIds: ['2-1-u5-l1'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const cases = [
          {
            target: '옷장의 옷',
            ans: '색깔, 소매 길이',
            wrongs: ['색깔, 예쁜 옷', '멋진 옷, 비싼 옷', '소매 길이, 좋아하는 옷']
          },
          {
            target: '찬장의 컵',
            ans: '손잡이 유무, 무늬 유무',
            wrongs: ['손잡이 유무, 예쁜 컵', '멋진 컵, 좋은 컵', '무늬 유무, 좋아하는 컵']
          },
          {
            target: '자전거 보관소의 자전거',
            ans: '바퀴 수, 바구니 유무',
            wrongs: ['바퀴 수, 멋진 자전거', '빠른 자전거, 좋아하는 자전거', '바구니 유무, 예쁜 자전거']
          },
          {
            target: '바구니의 단추',
            ans: '모양, 구멍 수',
            wrongs: ['모양, 예쁜 단추', '귀여운 단추, 멋진 단추', '구멍 수, 비싼 단추']
          }
        ];
        const it = rng.pick(cases);
        return {
          fp: 'u21_5_2gc_' + it.target.slice(0, 4),
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l1',
          sourceTag: '익힘 핵심유형',
          prompt: '<b>' + it.target + '</b>을 분류하려고 합니다. 누가 분류해도 똑같은 결과가 나오는 <b>올바른 기준 2가지</b>가 짝지어진 것을 고르세요.',
          visual: {
            type: 'clue-box',
            title: '분류 대상',
            clues: ['대상: <b>' + it.target + '</b>', '서로 다른 분명한 기준 2가지를 찾아보세요.']
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, it.ans, it.wrongs),
          answer: it.ans,
          answerDisplay: it.ans,
          hints: [
            '‘예쁜, 멋진, 좋아하는, 비싼’처럼 사람마다 기준이 다른 말은 안 돼요!',
            '두 가지 모두 분명하게 나눌 수 있는 짝은 ‘' + it.ans + '’이에요!'
          ],
          explanation: it.target + '에서 알맞은 분류 기준 2가지는 ‘' + it.ans + '’입니다.',
          parentTip: '교과서 120쪽·익힘 68~69쪽처럼 한 대상에 대해 서로 다른 객관적 기준 2가지를 찾는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv2_shop_match_classify',
      lessonIds: ['2-1-u5-l2'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.6,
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
          sourceTag: '익힘 핵심유형',
          prompt: '물건을 파는 가게별로 분류하려고 합니다. <b>' + target.shop + '</b>에 들어가야 할 물건만 바르게 묶인 것을 고르세요.',
          visual: {
            type: 'clue-box',
            title: '가게 분류 상자',
            clues: set.map(function (s) { return '• ' + s.shop; })
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, wrongs),
          answer: ans,
          answerDisplay: ans,
          hints: [
            target.shop + '에서 파는 물건이 무엇인지 하나씩 확인해 보세요.',
            '다른 가게 물건이 섞여 있는 보기는 제외하면 정답은 ‘' + ans + '’이에요!'
          ],
          explanation: target.shop + '에 알맞은 물건만 모은 묶음은 ' + ans + '입니다.',
          parentTip: '익힘 71쪽 3번처럼 기준(가게 종류)에 따라 알맞은 물건만 빠짐없이 묶는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv2_tally_5_bundle',
      lessonIds: ['2-1-u5-l3'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const themes = [
          { head: '단추 모양', labels: ['원', '삼각형', '사각형'], unit: '개' },
          { head: '재활용품', labels: ['종이', '플라스틱', '캔'], unit: '개' }
        ];
        const th = rng.pick(themes);
        const vals = rng.shuffle([6, 7, 8, 9, 10, 11, 12, 13]).slice(0, 3);
        const askTotal = rng.bool();
        const total = vals[0] + vals[1] + vals[2];
        const tIdx = rng.int(0, 2);
        const ans = askTotal ? total : vals[tIdx];
        return {
          fp: 'u21_5_tly5_' + th.head.slice(0, 2) + '_' + vals.join('-') + '_' + (askTotal ? 'tot' : tIdx),
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          sourceTag: '교과서 개념',
          prompt: askTotal
            ? ('5개씩 묶어 세면서 표시한 ' + th.head + ' 표입니다. 분류한 물건은 <b>모두 몇 개</b>인가요?')
            : ('5개씩 묶어 세면서 표시한 ' + th.head + ' 표입니다. <b>' + th.labels[tIdx] + '</b>' + ko.j(th.labels[tIdx], '은/는') + ' 모두 몇 개인가요?'),
          visual: {
            type: 'info-table',
            headers: [th.head, '세면서 표시하기 (||||| = 5개)'],
            rows: th.labels.map(function (lb, i) { return [lb, toTally(vals[i])]; })
          },
          inputType: 'keypad',
          answerUnit: th.unit,
          answer: String(ans),
          answerDisplay: ans + th.unit,
          hints: [
            '||||| 한 묶음은 5개예요! 묶음 수만큼 5씩 세고 남은 막대를 더해요.',
            askTotal
              ? (th.labels.map(function (lb, i) { return lb + ' ' + vals[i] + '개'; }).join(', ') + '이므로 모두 더해요!')
              : (ko.w(th.labels[tIdx], '은/는') + ' ' + Math.floor(vals[tIdx] / 5) * 5 + ' + ' + (vals[tIdx] % 5) + ' = ' + vals[tIdx] + '개예요!')
          ],
          explanation: askTotal
            ? (vals.join(' + ') + ' = ' + total + th.unit + '입니다.')
            : (ko.w(th.labels[tIdx], '은/는') + ' ' + toTally(vals[tIdx]) + '이므로 ' + vals[tIdx] + th.unit + '입니다.'),
          parentTip: '교과서 128쪽 2번처럼 5개 묶음(|||||)으로 빠르게 세는 연습을 해 주세요.'
        };
      }
    },
    {
      id: 'u21_5_lv2_result_decision',
      lessonIds: ['2-1-u5-l4', '2-1-u5-l5'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const scenarios = [
          {
            title: '우리 반 우산 종류',
            rowHead: '우산',
            valHead: '개수(개)',
            unit: '개',
            labels: ['긴 우산', '접는 우산', '어린이 우산'],
            prompt: '우리 반 우산의 종류를 분류한 표입니다. 우산꽂이 칸을 <b>가장 많이 만들어야 하는 우산</b>은 무엇인가요?',
            extra: '모두 같게 만든다'
          },
          {
            title: '자주 쓰는 필기구',
            rowHead: '필기구',
            valHead: '개수(개)',
            unit: '개',
            labels: ['연필', '색연필', '사인펜', '크레파스'],
            prompt: '학생들이 자주 쓰는 필기구를 분류한 표입니다. 문방구에서 <b>가장 많이 준비해 두면 좋은 필기구</b>는 무엇인가요?',
            extra: null
          },
          {
            title: '좋아하는 과일',
            rowHead: '과일',
            valHead: '학생 수(명)',
            unit: '명',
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
          sourceTag: '익힘 핵심유형',
          prompt: sc.prompt,
          visual: {
            type: 'data-table',
            title: sc.title,
            rowHead: sc.rowHead,
            valHead: sc.valHead,
            cols: sc.labels.map(function (lb, i) { return { label: lb, val: vals[i] }; }),
            totalVal: total
          },
          inputType: 'choice',
          choices: rng.shuffle(choiceList),
          answer: ans,
          answerDisplay: ans + ' (' + maxVal + sc.unit + ')',
          hints: [
            '분류 결과에서 숫자가 가장 큰 항목을 찾으면 가장 많이 준비해야 할 물건을 알 수 있어요!',
            '가장 큰 숫자는 ' + maxVal + '이므로 정답은 ' + ans + '이에요!'
          ],
          explanation: ko.w(ans, '이/가') + ' ' + ko.w(maxVal + sc.unit, '으로/로') + ' 가장 많으므로 ' + ko.w(ans, '을/를') + ' 가장 많이 준비해야 합니다.',
          parentTip: '익힘 74~75쪽처럼 분류표를 읽고 실생활에 필요한 결정을 내리는 연습입니다.'
        };
      }
    },

    /* ======================== LV.3 응용문제 (8종) ======================== */
    {
      id: 'u21_5_lv3_two_criteria_both',
      lessonIds: ['2-1-u5-l3', '2-1-u5-l5'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const items = buildBoard(rng, 12, 16);
        const col = rng.pick(COLORS);
        const shp = rng.pick(SHAPES);
        const cnt = items.filter(function (x) { return x.colorId === col.id && x.shape === shp.id; }).length;
        if (cnt < 1) return null;
        return {
          fp: 'u21_5_2cb_' + col.id + '_' + shp.id + '_' + cnt + '_' + items.length,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          sourceTag: '응용 · 두 기준 동시 만족',
          needsFormulaLine: false,
          prompt: '도형 카드 중에서 색깔이 <b>' + col.name + '</b>이면서 모양이 <b>' + shp.name + '</b>인 카드는 모두 몇 개인가요?',
          visual: { type: 'classify-board', title: '도형 카드 모음', items: items },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(cnt),
          answerDisplay: cnt + '개',
          hints: ['먼저 ' + col.name + ' 카드만 눈으로 콕 짚어 보세요.', '그중에서 모양이 ' + shp.name + '인 것만 골라 세어요!', '모두 ' + cnt + '개예요!'],
          explanation: col.name + '이면서 ' + shp.name + '인 카드를 모두 찾으면 ' + cnt + '개입니다.',
          parentTip: '두 가지 기준(색깔 + 모양)을 동시에 만족하는 대상을 찾는 교집합 사고력 연습입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv3_criteria_how_many_groups',
      lessonIds: ['2-1-u5-l4', '2-1-u5-l5'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const items = buildBoard(rng, 10, 14);
        const cRed = items.filter(function (x) { return x.colorId === 'red'; }).length;
        const cTri = items.filter(function (x) { return x.shape === 'triangle'; }).length;
        if (cRed === 0 || cTri === 0 || cRed === cTri) return null;
        const diff = Math.abs(cRed - cTri);
        const more = cRed > cTri ? '빨간색 카드' : '삼각형 카드';
        const less = cRed > cTri ? '삼각형 카드' : '빨간색 카드';
        return {
          fp: 'u21_5_cm2_' + cRed + '_' + cTri + '_' + items.length,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          sourceTag: '응용 · 두 기준 결과 비교',
          prompt: '같은 도형 카드를 색깔별과 모양별로 각각 분류했습니다. <b>' + more + '</b>는 <b>' + less + '</b>보다 몇 개 더 많은가요?',
          visual: { type: 'classify-board', title: '도형 카드 모음', items: items },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(diff),
          answerDisplay: diff + '개',
          hints: ['빨간색 카드는 ' + cRed + '개예요.', '삼각형 카드는 ' + cTri + '개예요.', Math.max(cRed, cTri) + ' − ' + Math.min(cRed, cTri) + ' = ' + diff + '개 더 많아요!'],
          explanation: '빨간색 ' + cRed + '개, 삼각형 ' + cTri + '개이므로 ' + Math.max(cRed, cTri) + ' − ' + Math.min(cRed, cTri) + ' = ' + diff + '개 더 많습니다.',
          parentTip: '같은 자료라도 기준을 바꾸어 세면 각 항목의 수가 달라짐을 직접 비교해 봅니다.'
        };
      }
    },
    {
      id: 'u21_5_lv3_check_mistake_count',
      lessonIds: ['2-1-u5-l3', '2-1-u5-l5'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const real = rng.int(18, 25);
        const a = rng.int(5, 8);
        const b = rng.int(5, 8);
        const c = rng.int(4, 7);
        const sum = a + b + c;
        if (sum >= real) return null;
        const missed = real - sum;
        return {
          fp: 'u21_5_miss_' + real + '_' + sum,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          sourceTag: '응용 · 빠뜨린 개수 찾기',
          prompt: '모두 <b>' + real + '개</b>의 구슬을 색깔별로 분류해 세었더니 표와 같았습니다. 세지 않고 <b>빠뜨린 구슬</b>은 몇 개인가요?',
          visual: {
            type: 'data-table',
            title: '색깔별 구슬 수 (원래 전체 ' + real + '개)',
            rowHead: '색깔', valHead: '구슬 수(개)',
            cols: [{ label: '빨강', val: a }, { label: '파랑', val: b }, { label: '노랑', val: c }],
            showTotal: false
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(missed),
          answerDisplay: missed + '개',
          hints: ['먼저 세어 놓은 구슬의 합을 구해요: ' + a + ' + ' + b + ' + ' + c + ' = ' + sum + '개', '전체 ' + real + '개보다 부족한 만큼 빠뜨린 거예요!', real + ' − ' + sum + ' = ' + missed + '개를 빠뜨렸어요!'],
          explanation: '센 구슬은 ' + a + ' + ' + b + ' + ' + c + ' = ' + sum + '개이므로 빠뜨린 구슬은 ' + real + ' − ' + sum + ' = ' + missed + '개입니다.',
          parentTip: '분류 후 합계를 확인하면 빠뜨린 개수를 바로 찾아낼 수 있음을 알려 주세요.'
        };
      }
    },
    {
      id: 'u21_5_lv3_add_items_new_most',
      lessonIds: ['2-1-u5-l4', '2-1-u5-l5'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const a = rng.int(6, 9);
        const b = a - rng.int(2, 3);
        const c = rng.int(2, 4);
        const add = (a - b) + rng.int(1, 2);
        const newB = b + add;
        return {
          fp: 'u21_5_addm_' + a + '_' + b + '_' + add,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          sourceTag: '응용 · 자료 추가 변동',
          prompt: '책꽂이에 동화책 <b>' + a + '권</b>, 만화책 <b>' + b + '권</b>, 과학책 <b>' + c + '권</b>이 있습니다. 만화책을 <b>' + add + '권 더</b> 꽂으면 <b>가장 많은 책은 모두 몇 권</b>이 될까요?',
          inputType: 'keypad',
          answerUnit: '권',
          answer: String(newB),
          answerDisplay: newB + '권 (만화책)',
          hints: ['만화책은 원래 ' + b + '권에서 ' + add + '권 더 꽂으면 ' + newB + '권이 돼요.', '동화책(' + a + '권), 만화책(' + newB + '권), 과학책(' + c + '권) 중 가장 큰 수를 찾아요!', '가장 많은 만화책은 ' + newB + '권이에요!'],
          explanation: '만화책이 ' + b + ' + ' + add + ' = ' + newB + '권이 되어 동화책(' + a + '권)보다 많아집니다.',
          parentTip: '바뀐 개수를 표 옆에 새로 적어 두고 비교하면 실수하지 않습니다.'
        };
      }
    },
    {
      id: 'u21_5_lv3_pick_right_criteria_set',
      lessonIds: ['2-1-u5-l2'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const qs = [
          {
            q: '<b>빨간 원, 파란 삼각형, 빨간 사각형, 파란 원</b> 4장의 카드를 <b>2개씩</b> 똑같이 나누려면 어떤 기준으로 분류해야 할까요?',
            ans: '색깔에 따라 (빨강 / 파랑)',
            wrong: ['모양에 따라 (원 / 삼각형 / 사각형)', '예쁜 카드와 안 예쁜 카드', '크기에 따라']
          },
          {
            q: '<b>큰 원, 작은 원, 큰 삼각형, 작은 사각형</b> 4장의 카드를 <b>2개씩</b> 똑같이 나누려면 어떤 기준으로 분류해야 할까요?',
            ans: '크기에 따라 (큰 도형 / 작은 도형)',
            wrong: ['모양에 따라 (원 / 삼각형 / 사각형)', '색깔에 따라', '좋아하는 도형과 싫어하는 도형']
          }
        ];
        const it = rng.pick(qs);
        return {
          fp: 'u21_5_prc_' + it.ans.slice(0, 8),
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l2',
          sourceTag: '응용 · 조건 맞는 기준 고르기',
          prompt: it.q,
          inputType: 'choice',
          choices: uniqueChoices(rng, it.ans, it.wrong),
          answer: it.ans,
          answerDisplay: it.ans,
          hints: ['2개씩 딱 나누어떨어지려면 각 모둠에 2장씩 들어가야 해요.', '각 보기의 기준대로 카드를 나누어 세어 보세요!', '정답은 ‘' + it.ans + '’이에요!'],
          explanation: it.ans + ' 분류하면 2개와 2개로 똑같이 나눌 수 있습니다.',
          parentTip: '원하는 분류 결과를 얻기 위해 알맞은 기준을 직접 선택하는 사고력 문제입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv3_two_step_classify_groups',
      lessonIds: ['2-1-u5-l2', '2-1-u5-l5'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const sets = [
          { g1: '색깔(빨강, 파랑)', n1: 2, g2: '모양(원, 삼각형, 사각형)', n2: 3, ans: 6, wrongs: ['5가지', '3가지', '2가지'] },
          { g1: '크기(큰 것, 작은 것)', n1: 2, g2: '색깔(빨강, 파랑, 노랑, 초록)', n2: 4, ans: 8, wrongs: ['6가지', '4가지', '10가지'] },
          { g1: '색깔(빨강, 파랑, 노랑)', n1: 3, g2: '모양(원, 삼각형, 사각형)', n2: 3, ans: 9, wrongs: ['6가지', '3가지', '8가지'] }
        ];
        const s = rng.pick(sets);
        const ansStr = s.ans + '가지';
        const addExpr = Array(s.n1).fill(s.n2).join(' + ') + ' = ' + s.ans;
        return {
          fp: 'u21_5_2step_grp_' + s.n1 + '_' + s.n2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l2',
          sourceTag: '응용 · 두 번 나누기',
          prompt: '도형 카드를 먼저 <b>' + s.g1 + '</b> ' + s.n1 + '가지로 나누고, 나눈 각각의 모둠을 다시 <b>' + s.g2 + '</b> ' + s.n2 + '가지로 나누었습니다. 카드는 모두 몇 묶음으로 나뉘었을까요?',
          inputType: 'choice',
          choices: uniqueChoices(rng, ansStr, s.wrongs),
          answer: ansStr,
          answerDisplay: ansStr,
          hints: [
            '첫 번째 모둠에서 ' + s.n2 + '묶음이 생겨요.',
            '모든 모둠(' + s.n1 + '곳)에서 똑같이 ' + s.n2 + '묶음씩 생겨요.',
            addExpr + '가지예요!'
          ],
          explanation: s.n2 + '묶음씩 ' + s.n1 + '곳이므로 ' + addExpr + '가지(묶음)로 나뉩니다.',
          parentTip: '1차 분류 후 2차 기준을 적용하면 세부 항목이 덧셈(' + addExpr + ')으로 세분화됨을 이해합니다.'
        };
      }
    },
    {
      id: 'u21_5_lv3_compare_pair_sum_cls',
      lessonIds: ['2-1-u5-l4', '2-1-u5-l5'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const a = rng.int(5, 8), b = rng.int(4, 7), c = rng.int(3, 5), d = rng.int(2, 4);
        const sumAB = a + b;
        const sumCD = c + d;
        const diff = sumAB - sumCD;
        return {
          fp: 'u21_5_paird_' + a + '_' + b + '_' + c + '_' + d,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          sourceTag: '응용 · 두 항목 묶음 비교',
          prompt: '좋아하는 과일을 분류한 표입니다. <b>사과와 딸기</b>를 합친 학생 수는 <b>포도와 바나나</b>를 합친 학생 수보다 몇 명 더 많은가요?',
          visual: {
            type: 'data-table',
            title: '좋아하는 과일 분류',
            rowHead: '과일', valHead: '학생 수(명)',
            cols: [
              { label: '사과', val: a },
              { label: '딸기', val: b },
              { label: '포도', val: c },
              { label: '바나나', val: d }
            ],
            totalVal: sumAB + sumCD
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(diff),
          answerDisplay: diff + '명',
          hints: [
            '사과 + 딸기 = ' + a + ' + ' + b + ' = ' + sumAB + '명이에요.',
            '포도 + 바나나 = ' + c + ' + ' + d + ' = ' + sumCD + '명이에요.',
            sumAB + ' − ' + sumCD + ' = ' + diff + '명 더 많아요!'
          ],
          explanation: (a + b) + ' − ' + (c + d) + ' = ' + diff + '명 더 많습니다.',
          parentTip: '표에서 두 쌍의 합을 각각 먼저 구한 뒤 차이를 구하는 2단계 비교 문항입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv3_new_student_vote_cls',
      lessonIds: ['2-1-u5-l4', '2-1-u5-l5'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const a = rng.int(6, 8), b = rng.int(4, 5), c = rng.int(2, 4);
        const extra = rng.int(1, 3);
        const add = (a - b) + extra;
        const newB = b + add;
        return {
          fp: 'u21_5_nsv_' + a + '_' + b + '_' + add,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          sourceTag: '응용 · 추가 조사 변동',
          prompt: '장래 희망을 분류한 표에서 결석했던 학생 <b>' + add + '명</b>이 모두 <b>의사</b>를 골랐습니다. 이제 <b>의사</b>를 고른 학생은 <b>선생님</b>을 고른 학생보다 몇 명 더 많아졌나요?',
          visual: {
            type: 'data-table',
            title: '장래 희망 조사 (추가 전)',
            rowHead: '직업', valHead: '학생 수(명)',
            cols: [
              { label: '선생님', val: a },
              { label: '의사', val: b },
              { label: '운동선수', val: c }
            ],
            totalVal: a + b + c
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(extra),
          answerDisplay: extra + '명 (의사 ' + newB + '명 − 선생님 ' + a + '명)',
          hints: [
            '원래 의사는 ' + b + '명이었는데 ' + add + '명이 더해지면 ' + newB + '명이 돼요!',
            '선생님은 그대로 ' + a + '명이므로 ' + newB + ' − ' + a + ' = ' + extra + '명 더 많아요!'
          ],
          explanation: '의사가 ' + b + ' + ' + add + ' = ' + newB + '명이 되어 선생님(' + a + '명)보다 ' + extra + '명 더 많아집니다.',
          parentTip: '표에 새로운 자료가 추가되었을 때 수치가 어떻게 바뀌는지 계산하는 응용 문항입니다.'
        };
      }
    },

    /* ======================== LV.4 ★심화문제 (8종) ======================== */
    {
      id: 'u21_5_lv4_clue_table_restore',
      lessonIds: ['2-1-u5-l5'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const a = rng.int(4, 7);
        const c = rng.int(2, 5);
        const diff = rng.pick([2, 4]);
        const b = c + diff;
        const total = a + b + c;
        return {
          fp: 'u21_5_res_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l5',
          sourceTag: '★심화 · 빈 분류표 복원',
          prompt: '단서를 보고 <b>삼각형(★)</b>은 몇 개인지 구해 보세요.',
          visual: {
            type: 'data-table',
            title: '모양별 분류 (단서: 삼각형은 사각형보다 ' + diff + '개 더 많음)',
            rowHead: '모양', valHead: '개수(개)',
            cols: [{ label: '원', val: a }, { label: '삼각형', val: '★' }, { label: '사각형', val: '?' }],
            totalVal: total
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(b),
          answerDisplay: b + '개 (사각형 ' + c + '개)',
          hints: ['먼저 삼각형과 사각형의 합을 구해요: ' + total + ' − ' + a + ' = ' + (b + c) + '개!', '더해서 ' + (b + c) + '이 되고 차가 ' + diff + '인 두 수를 찾아보세요.', b + ' + ' + c + ' = ' + (b + c) + ', ' + b + ' − ' + c + ' = ' + diff + '이므로 삼각형은 ' + b + '개예요!'],
          explanation: '삼각형 + 사각형 = ' + (b + c) + '개이고 삼각형이 ' + diff + '개 더 많으므로 삼각형은 ' + b + '개, 사각형은 ' + c + '개입니다.',
          parentTip: '합이 ' + (b + c) + '인 짝꿍을 나열해 차가 ' + diff + '인 짝을 찾는 추론 훈련입니다!'
        };
      }
    },
    {
      id: 'u21_5_lv4_cross_table_deduce',
      lessonIds: ['2-1-u5-l5'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const rc = rng.int(2, 5);
        const rt = rng.int(2, 5);
        const bc = rng.int(2, 5);
        const bt = rng.int(2, 5);
        const redTot = rc + rt;
        const triTot = rt + bt;
        return {
          fp: 'u21_5_2x2_' + rc + '_' + rt + '_' + bc + '_' + bt,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l5',
          sourceTag: '★심화 · 이중 기준 추론',
          prompt: '빨간색·파란색 카드에 원과 삼각형이 그려져 있습니다. 다음 단서를 보고 <b>파란 삼각형</b>은 몇 장인지 구해 보세요.',
          visual: {
            type: 'info-table',
            headers: ['색깔 \\ 모양', '원', '삼각형', '합계'],
            rows: [
              ['빨간색', rc + '장', '□', redTot + '장'],
              ['파란색', '·', '★', '·'],
              ['합계', '·', triTot + '장', '·']
            ]
          },
          inputType: 'keypad',
          answerUnit: '장',
          answer: String(bt),
          answerDisplay: bt + '장',
          hints: ['먼저 빨간 삼각형 개수를 구해요: 빨간 전체(' + redTot + ') − 빨간 원(' + rc + ') = ' + rt + '장!', '삼각형 전체(' + triTot + '장) = 빨간 삼각형 + 파란 삼각형이에요.', '파란 삼각형 = ' + triTot + ' − ' + rt + ' = ' + bt + '장이에요!'],
          explanation: '빨간 삼각형 = ' + redTot + ' − ' + rc + ' = ' + rt + '장이므로 파란 삼각형 = ' + triTot + ' − ' + rt + ' = ' + bt + '장입니다.',
          parentTip: '네 칸 작은 표(빨강·파랑과 원·삼각형)를 그려 숫자를 채워 넣으면 한눈에 풀립니다!'
        };
      }
    },
    {
      id: 'u21_5_lv4_duplicate_count',
      lessonIds: ['2-1-u5-l5'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const onlyRed = rng.int(3, 6);
        const onlyTri = rng.int(3, 6);
        const both = rng.int(2, 4);
        const redCnt = onlyRed + both;
        const triCnt = onlyTri + both;
        const unionCnt = onlyRed + onlyTri + both;
        return {
          fp: 'u21_5_dup_' + onlyRed + '_' + onlyTri + '_' + both,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l5',
          sourceTag: '★심화 · 겹치는 카드 추론',
          prompt: '책상 위의 카드 중에서 <b>빨간색 카드</b>는 <b>' + redCnt + '장</b>, <b>삼각형 카드</b>는 <b>' + triCnt + '장</b>입니다. 이 중 <b>빨간색이면서 삼각형인 카드</b>가 <b>' + both + '장</b>일 때, 빨간색이거나 삼각형인 카드는 모두 몇 장인가요?',
          inputType: 'keypad',
          answerUnit: '장',
          answer: String(unionCnt),
          answerDisplay: unionCnt + '장',
          hints: ['빨간 카드와 삼각형 카드를 그냥 더하면 ' + redCnt + ' + ' + triCnt + ' = ' + (redCnt + triCnt) + '장이에요.', '하지만 빨간 삼각형 ' + both + '장이 두 번 세어졌어요!', (redCnt + triCnt) + ' − ' + both + ' = ' + unionCnt + '장이에요!'],
          explanation: '겹쳐서 두 번 세어진 빨간 삼각형 ' + both + '장을 한 번 빼면 ' + redCnt + ' + ' + triCnt + ' − ' + both + ' = ' + unionCnt + '장입니다.',
          parentTip: '겹친 테이프 원리와 똑같이 ‘두 번 세어진 겹친 부분을 한 번 빼기’ 전략입니다!'
        };
      }
    },
    {
      id: 'u21_5_lv4_equal_split_unknown',
      lessonIds: ['2-1-u5-l5'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const a = rng.int(4, 8);
        const same = rng.int(3, 7);
        const total = a + same + same;
        return {
          fp: 'u21_5_eqs_' + a + '_' + same,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l5',
          sourceTag: '★심화 · 같은 개수 추론',
          prompt: '과일 카드 <b>' + total + '장</b>을 분류했더니 사과는 <b>' + a + '장</b>이고, <b>포도와 딸기의 장수는 서로 같았습니다</b>. 포도 카드는 몇 장인가요?',
          visual: {
            type: 'data-table',
            title: '과일 카드 분류표 (포도 = 딸기)',
            rowHead: '과일', valHead: '장수(장)',
            cols: [{ label: '사과', val: a }, { label: '포도', val: '□' }, { label: '딸기', val: '□' }],
            totalVal: total
          },
          inputType: 'keypad',
          answerUnit: '장',
          answer: String(same),
          answerDisplay: same + '장',
          hints: ['먼저 포도와 딸기를 합한 장수를 구해요: ' + total + ' − ' + a + ' = ' + (same * 2) + '장!', '같은 수 두 개를 더해 ' + (same * 2) + '이 되는 수를 찾아요.', same + ' + ' + same + ' = ' + (same * 2) + '이므로 포도는 ' + same + '장이에요!'],
          explanation: '포도 + 딸기 = ' + total + ' − ' + a + ' = ' + (same * 2) + '장이고 두 수가 같으므로 ' + same + '장입니다.',
          parentTip: '나눗셈 없이 ‘같은 수 두 번 더하기’로 구하는 초2 맞춤형 심화 문제입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv4_two_criteria_not',
      lessonIds: ['2-1-u5-l3', '2-1-u5-l5'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const items = buildBoard(rng, 11, 15);
        const col = rng.pick(COLORS);
        const shp = rng.pick(SHAPES);
        const cnt = items.filter(function (x) { return x.colorId !== col.id && x.shape === shp.id; }).length;
        if (cnt < 1) return null;
        return {
          fp: 'u21_5_not_' + col.id + '_' + shp.id + '_' + cnt + '_' + items.length,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          sourceTag: '★심화 · 부정 조건 분류',
          needsFormulaLine: false,
          prompt: '도형 카드 중에서 <b>' + col.name + '이 아니면서</b> 모양이 <b>' + shp.name + '</b>인 카드는 모두 몇 개인가요?',
          visual: { type: 'classify-board', title: '도형 카드 모음', items: items },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(cnt),
          answerDisplay: cnt + '개',
          hints: ['먼저 ' + shp.name + ' 모양 카드를 모두 찾아보세요.', '그중에서 ' + col.name + ' 카드는 빼고 나머지 색깔만 세어요!', '모두 ' + cnt + '개예요!'],
          explanation: shp.name + ' 중에서 ' + col.name + '이 아닌 카드를 세어 보면 ' + cnt + '개입니다.',
          parentTip: '‘~이 아니면서’라는 조건을 주의 깊게 읽고 걸러내는 논리 분류 훈련입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv4_move_to_tie_cls',
      lessonIds: ['2-1-u5-l5'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const low = rng.int(3, 5);
        const move = rng.pick([2, 3]);
        const high = low + move * 2;
        const c3 = rng.int(4, 7);
        return {
          fp: 'u21_5_mtie_' + high + '_' + low,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l5',
          sourceTag: '★심화 · 같아지게 옮기기',
          prompt: '구슬을 색깔별로 분류했더니 빨강 <b>' + high + '개</b>, 파랑 <b>' + low + '개</b>, 노랑 <b>' + c3 + '개</b>였습니다. 빨강 구슬 중 몇 개를 파랑 구슬로 바꾸면 빨강과 파랑 구슬의 개수가 <b>똑같아질까요</b>?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: '빨강', value: high, text: high + '개' },
              { label: '파랑', value: low, text: low + '개' },
              { label: '노랑', value: c3, text: c3 + '개' }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: '차이 ' + (high - low) + '개' }
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(move),
          answerDisplay: move + '개 (둘 다 ' + (low + move) + '개)',
          hints: [
            '빨강(' + high + '개)과 파랑(' + low + '개)의 차이는 ' + (high - low) + '개예요.',
            '1개를 옮기면 빨강은 1 줄고 파랑은 1 늘어나 차이가 2씩 줄어들어요!',
            '차이의 절반인 ' + move + '개를 옮기면 둘 다 ' + (low + move) + '개로 같아져요!'
          ],
          explanation: '차이 ' + (high - low) + '개의 절반인 ' + move + '개를 옮기면 둘 다 ' + (low + move) + '개로 같아집니다.',
          parentTip: '‘차이의 절반을 옮긴다’는 사고력 핵심 원리를 분류표 수치로 적용해 봅니다.'
        };
      }
    },
    {
      id: 'u21_5_lv4_merge_two_boxes_cls',
      lessonIds: ['2-1-u5-l5'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const a1 = rng.int(3, 6), b1 = rng.int(4, 7), c1 = rng.int(2, 5);
        const a2 = rng.int(4, 7), b2 = rng.int(2, 5), c2 = rng.int(3, 6);
        const sA = a1 + a2, sB = b1 + b2, sC = c1 + c2;
        const maxV = Math.max(sA, sB, sC);
        if ([sA, sB, sC].filter(function (v) { return v === maxV; }).length > 1) return null;
        const ans = sA === maxV ? '원' : (sB === maxV ? '삼각형' : '사각형');
        return {
          fp: 'u21_5_mbox_' + a1 + b1 + c1 + '_' + a2 + b2 + c2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l5',
          sourceTag: '★심화 · 두 상자 합쳐 분류',
          prompt: '가 상자와 나 상자의 블록을 한곳에 모두 쏟아 다시 모양별로 분류했습니다. <b>가장 많은 모양</b>은 무엇인가요?',
          visual: {
            type: 'info-table',
            headers: ['상자', '원', '삼각형', '사각형'],
            rows: [
              ['가 상자', a1 + '개', b1 + '개', c1 + '개'],
              ['나 상자', a2 + '개', b2 + '개', c2 + '개']
            ]
          },
          inputType: 'choice',
          choices: rng.shuffle(['원', '삼각형', '사각형', '모두 같다']),
          answer: ans,
          answerDisplay: ans + ' (' + maxV + '개)',
          hints: [
            '모양마다 가 상자와 나 상자의 개수를 각각 더해요!',
            '원 ' + sA + '개, 삼각형 ' + sB + '개, 사각형 ' + sC + '개예요.',
            '가장 많은 모양은 ' + ans + '(' + maxV + '개)예요!'
          ],
          explanation: '합치면 원 ' + sA + '개, 삼각형 ' + sB + '개, 사각형 ' + sC + '개이므로 가장 많은 모양은 ' + ans + '입니다.',
          parentTip: '두 자료를 합쳐 다시 분류할 때 각 항목별로 먼저 합을 구해 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_5_lv4_guess_both_from_union',
      lessonIds: ['2-1-u5-l5'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const total = rng.int(14, 18);
        const both = rng.int(2, 4);
        const blueCnt = rng.int(6, 9);
        const starCnt = total - blueCnt + both;
        return {
          fp: 'u21_5_gboth_' + total + '_' + blueCnt + '_' + starCnt,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l5',
          sourceTag: '★심화 · 겹친 개수 역추론',
          prompt: '모두 <b>' + total + '장</b>의 카드가 모두 파란색이거나 별 모양입니다. 그중 <b>파란색 카드는 ' + blueCnt + '장</b>, <b>별 모양 카드는 ' + starCnt + '장</b>일 때, <b>파란색이면서 별 모양인 카드</b>는 몇 장인가요?',
          inputType: 'keypad',
          answerUnit: '장',
          answer: String(both),
          answerDisplay: both + '장',
          hints: [
            '파란색과 별 모양을 그냥 더하면 ' + blueCnt + ' + ' + starCnt + ' = ' + (blueCnt + starCnt) + '장이에요.',
            '실제 카드 ' + total + '장보다 많아진 만큼이 바로 두 번 세어진 겹친 카드예요!',
            (blueCnt + starCnt) + ' − ' + total + ' = ' + both + '장이에요!'
          ],
          explanation: '(' + blueCnt + ' + ' + starCnt + ') − ' + total + ' = ' + both + '장이 파란색이면서 별 모양입니다.',
          parentTip: '‘두 항목의 합 − 전체 합계 = 겹치는 개수’ 원리를 찾는 고난도 사고력 문항입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv2_fill_table_3slots',
      lessonIds: ['2-1-u5-l3'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const items = buildBoard(rng, 10, 14);
        const byColor = rng.int(0, 1) === 0;
        const cats = byColor ? COLORS : SHAPES;
        const counts = cats.map(function (c) {
          return items.filter(function (x) { return byColor ? (x.colorId === c.id) : (x.shape === c.id); }).length;
        });
        if (counts.some(function (n) { return n === 0; })) return null;
        const critLabel = byColor ? '색깔' : '모양';
        const ansArr = counts.map(String);
        const ansDisp = cats.map(function (c, i) { return c.name + ' ' + counts[i] + '개'; }).join(', ');
        return {
          fp: 'u21_5_ft3s_' + (byColor ? 'c' : 's') + '_' + counts.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          sourceTag: '교과서 원형 · 분류하여 세기',
          prompt: '도형 카드를 <b>' + critLabel + '에 따라</b> 분류해 세어 3칸을 모두 채워 보세요.',
          visual: { type: 'classify-board', title: '도형 카드 모음', items: items },
          inputType: 'multi-slot',
          slots: cats.map(function (c) {
            return { id: c.id, label: c.name + '(개)', maxLen: 2 };
          }),
          answer: ansArr,
          answerDisplay: ansDisp,
          hints: [
            (byColor ? '모양은 보지 말고 색깔만' : '색깔은 보지 말고 모양만') + ' 하나씩 표시하며 세어 보세요.',
            '세 칸의 개수를 모두 더하면 전체 카드 ' + items.length + '개가 되어야 해요!'
          ],
          explanation: critLabel + '별로 빠짐없이 세어 보면 ' + ansDisp + '입니다. (합계 ' + items.length + '개)',
          parentTip: '세 항목의 합이 전체 카드 수와 일치하는지 검산하면 실수를 줄일 수 있습니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-1-u5', templates);
})(window);
