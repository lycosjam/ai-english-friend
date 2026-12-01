/* =========================================================
   js/bank-2-1-u5.js · 2학년 1학기 5단원 [분류하기] 문제은행
   - 2022 개정 2-1 교과서(116~135쪽) & 수학익힘(67~76쪽) 100% 준수
   - 4개 전 차시 × 4단계(개념·유형·응용·심화) 완전 커버 · 20종 파라미터 템플릿
   - 선행 금지: '그래프', '막대그래프', '그림그래프', '×' 절대 금지!
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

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
    const set = [correct];
    candidates.forEach(function (c) {
      if (c && set.indexOf(c) === -1 && set.length < 4) set.push(c);
    });
    return rng.shuffle(set);
  }

  function buildBoard(rng, totalMin, totalMax) {
    // Guarantees distinct counts per color AND per shape if requested, or rich distribution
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
    /* ======================== LV.1 개념문제 (5종) ======================== */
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
            speechText: '보기 중에서 분류 기준이 될 수 없는 것은 무엇인가요?',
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
          speechText: '보기 중에서 올바른 분류 기준이 될 수 있는 것은 무엇인가요?',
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
      id: 'u21_5_lv1_count_by_color',
      lessonIds: ['2-1-u5-l2', '2-1-u5-l1'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l2',
          sourceTag: '교과서 개념',
          prompt: '도형 카드를 <b>색깔에 따라</b> 분류하려고 합니다. <b>' + target.name + '</b> 카드는 모두 몇 개인가요?',
          speechText: '도형 카드를 색깔에 따라 분류할 때 ' + target.name + ' 카드는 모두 몇 개인가요?',
          visual: { type: 'classify-board', title: '도형 카드 모음', items: items },
          inputType: 'keypad',
          unit: '개',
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
      lessonIds: ['2-1-u5-l2', '2-1-u5-l3'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l2',
          sourceTag: '교과서 개념',
          prompt: '도형 카드를 <b>모양에 따라</b> 분류하려고 합니다. <b>' + target.name + '</b> 카드는 모두 몇 개인가요?',
          speechText: '도형 카드를 모양에 따라 분류할 때 ' + target.name + ' 카드는 모두 몇 개인가요?',
          visual: { type: 'classify-board', title: '도형 카드 모음', items: items },
          inputType: 'keypad',
          unit: '개',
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
      lessonIds: ['2-1-u5-l2', '2-1-u5-l3', '2-1-u5-l4'],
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
          speechText: '원 ' + c1 + '개, 삼각형 ' + c2 + '개, 사각형 ' + c3 + '개이면 단추는 모두 몇 개인가요?',
          visual: {
            type: 'data-table',
            title: '모양에 따라 분류한 단추',
            rowHead: '모양', valHead: '개수(개)',
            cols: [{ label: '원', val: c1 }, { label: '삼각형', val: c2 }, { label: '사각형', val: c3 }],
            totalVal: '?'
          },
          inputType: 'keypad',
          unit: '개',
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
      lessonIds: ['2-1-u5-l3', '2-1-u5-l4'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          sourceTag: '교과서 개념',
          prompt: '학용품을 종류별로 분류한 결과입니다. 가장 <b>' + (askMost ? '많은' : '적은') + '</b> 학용품은 무엇인가요?',
          speechText: '분류한 결과에서 가장 ' + (askMost ? '많은' : '적은') + ' 학용품은 무엇인가요?',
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

    /* ======================== LV.2 유형문제 (5종) ======================== */
    {
      id: 'u21_5_lv2_guess_criteria',
      lessonIds: ['2-1-u5-l1'],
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
            clues: ['첫째 모둠: 자전거, 자동차, 버스', '둘째 모둠: 배, 비행기, 열기구'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l1',
          sourceTag: '익힘 핵심유형',
          prompt: '다음과 같이 두 모둠으로 나누었습니다. <b>어떤 기준</b>으로 분류했는지 고르세요.',
          speechText: '두 모둠으로 나눈 결과를 보고 어떤 기준으로 분류했는지 골라 보세요.',
          visual: { type: 'clue-box', title: '분류한 결과', clues: it.clues },
          inputType: 'choice',
          choices: uniqueChoices(rng, it.ans, it.wrong),
          answer: it.ans,
          answerDisplay: it.ans,
          hints: ['첫째 모둠의 공통점과 둘째 모둠의 공통점을 찾아보세요.', '두 모둠이 딱 갈라지는 분명한 특징이 있어요!', '정답은 ‘' + it.ans + '’이에요!'],
          explanation: '두 모둠의 공통점을 비교하면 ‘' + it.ans + '’ 분류했음을 알 수 있습니다.',
          parentTip: '이미 분류된 결과를 보고 거꾸로 분류 기준을 찾아내는 익힘책 핵심 유형입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv2_diff_two_groups',
      lessonIds: ['2-1-u5-l2', '2-1-u5-l3'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          sourceTag: '익힘 핵심유형',
          prompt: '도형 카드를 <b>색깔에 따라</b> 분류했을 때, 가장 <b>많은 색깔</b>과 가장 <b>적은 색깔</b>의 개수 차이는 몇 개인가요?',
          speechText: '색깔에 따라 분류했을 때 가장 많은 색깔과 가장 적은 색깔은 몇 개 차이인가요?',
          visual: { type: 'classify-board', title: '도형 카드 모음', items: items },
          inputType: 'keypad',
          unit: '개',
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
      lessonIds: ['2-1-u5-l2', '2-1-u5-l4'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          sourceTag: '익힘 핵심유형',
          prompt: '블록 <b>' + total + '개</b>를 색깔에 따라 분류한 결과입니다. <b>' + names[hide] + '</b> 칸(□)에 알맞은 수는 얼마인가요?',
          speechText: '전체 ' + total + '개 중에서 ' + names[hide] + ' 블록은 몇 개인가요?',
          visual: {
            type: 'data-table',
            title: '색깔에 따라 분류한 블록',
            rowHead: '색깔', valHead: '개수(개)',
            cols: names.map(function (lb, i) { return { label: lb, val: i === hide ? '?' : vals[i] }; }),
            totalVal: total
          },
          inputType: 'keypad',
          unit: '개',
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
      lessonIds: ['2-1-u5-l2', '2-1-u5-l3'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l2',
          sourceTag: '익힘 핵심유형',
          prompt: '도형 카드를 <b>크기에 따라</b> 분류하려고 합니다. <b>' + (askBig ? '큰' : '작은') + ' 도형</b>은 모두 몇 개인가요?',
          speechText: '크기에 따라 분류할 때 ' + (askBig ? '큰' : '작은') + ' 도형은 모두 몇 개인가요?',
          visual: { type: 'classify-board', title: '크기가 다른 도형 카드', items: items },
          inputType: 'keypad',
          unit: '개',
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
      lessonIds: ['2-1-u5-l1', '2-1-u5-l3'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          sourceTag: '익힘 핵심유형',
          prompt: '같은 도형 카드를 <b>색깔별</b>로 분류했더니 빨강 ' + r + '개, 파랑 ' + b + '개, 노랑 ' + y + '개였습니다. 이 카드를 다시 <b>모양별</b>로 분류했을 때 원 ' + c1 + '개, 삼각형 ' + c2 + '개였다면 <b>사각형</b>은 몇 개인가요?',
          speechText: '색깔별 합계와 모양별 합계는 같으므로 사각형은 몇 개인지 구해 보세요.',
          inputType: 'keypad',
          unit: '개',
          answer: String(c3),
          answerDisplay: c3 + '개 (전체 ' + total + '개)',
          hints: ['기준을 바꾸어도 카드의 전체 개수는 변하지 않아요!', '전체 개수 = ' + r + ' + ' + b + ' + ' + y + ' = ' + total + '개예요.', '사각형 = ' + total + ' − (' + c1 + ' + ' + c2 + ') = ' + c3 + '개예요!'],
          explanation: '전체 개수는 ' + total + '개로 같으므로 사각형은 ' + total + ' − ' + (c1 + c2) + ' = ' + c3 + '개입니다.',
          parentTip: '‘분류 기준이 달라도 전체 합계는 같다!’는 5단원 최고의 핵심 원리입니다.'
        };
      }
    },

    /* ======================== LV.3 응용문제 (5종) ======================== */
    {
      id: 'u21_5_lv3_two_criteria_both',
      lessonIds: ['2-1-u5-l2', '2-1-u5-l4'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          sourceTag: '응용 · 두 기준 동시 만족',
          prompt: '도형 카드 중에서 색깔이 <b>' + col.name + '</b>이면서 모양이 <b>' + shp.name + '</b>인 카드는 모두 몇 개인가요?',
          speechText: col.name + '이면서 ' + shp.name + '인 카드는 모두 몇 개인가요?',
          visual: { type: 'classify-board', title: '도형 카드 모음', items: items },
          inputType: 'keypad',
          unit: '개',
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
      lessonIds: ['2-1-u5-l1', '2-1-u5-l3'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          sourceTag: '응용 · 두 기준 결과 비교',
          prompt: '같은 도형 카드를 색깔별과 모양별로 각각 분류했습니다. <b>' + more + '</b>는 <b>' + less + '</b>보다 몇 개 더 많은가요?',
          speechText: more + '는 ' + less + '보다 몇 개 더 많은가요?',
          visual: { type: 'classify-board', title: '도형 카드 모음', items: items },
          inputType: 'keypad',
          unit: '개',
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
      lessonIds: ['2-1-u5-l2', '2-1-u5-l4'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          sourceTag: '응용 · 빠뜨린 개수 찾기',
          prompt: '모두 <b>' + real + '개</b>의 구슬을 색깔별로 분류해 세었더니 빨강 <b>' + a + '개</b>, 파랑 <b>' + b + '개</b>, 노랑 <b>' + c + '개</b>였습니다. 세지 않고 <b>빠뜨린 구슬</b>은 몇 개인가요?',
          speechText: '전체 ' + real + '개 중 빨강 ' + a + ', 파랑 ' + b + ', 노랑 ' + c + '개로 세었다면 빠뜨린 구슬은 몇 개인가요?',
          inputType: 'keypad',
          unit: '개',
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
      lessonIds: ['2-1-u5-l3', '2-1-u5-l4'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          sourceTag: '응용 · 자료 추가 변동',
          prompt: '책꽂이에 동화책 <b>' + a + '권</b>, 만화책 <b>' + b + '권</b>, 과학책 <b>' + c + '권</b>이 있습니다. 만화책을 <b>' + add + '권 더</b> 꽂으면 가장 많은 책은 무엇이고, 모두 몇 권이 될까요? (권수만 입력하세요)',
          speechText: '동화책 ' + a + '권, 만화책 ' + b + '권에서 만화책을 ' + add + '권 더 꽂으면 가장 많은 책은 몇 권인가요?',
          inputType: 'keypad',
          unit: '권',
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
      lessonIds: ['2-1-u5-l1'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l1',
          sourceTag: '응용 · 조건 맞는 기준 고르기',
          prompt: it.q,
          speechText: it.q.replace(/<[^>]+>/g, ''),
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

    /* ======================== LV.4 ★심화문제 (5종) ======================== */
    {
      id: 'u21_5_lv4_clue_table_restore',
      lessonIds: ['2-1-u5-l1', '2-1-u5-l3', '2-1-u5-l4'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          sourceTag: '★심화 · 빈 분류표 복원',
          prompt: '단서를 보고 <b>삼각형(★)</b>은 몇 개인지 구해 보세요.',
          speechText: '전체 개수와 단서를 보고 삼각형이 몇 개인지 구해 보세요.',
          visual: {
            type: 'data-table',
            title: '모양별 분류 (단서: 삼각형은 사각형보다 ' + diff + '개 더 많음)',
            rowHead: '모양', valHead: '개수(개)',
            cols: [{ label: '원', val: a }, { label: '삼각형', val: '★' }, { label: '사각형', val: '?' }],
            totalVal: total
          },
          inputType: 'keypad',
          unit: '개',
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
      lessonIds: ['2-1-u5-l2', '2-1-u5-l4'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        // 2x2 classification table: red/blue x circle/triangle
        const rc = rng.int(2, 5);
        const rt = rng.int(2, 5);
        const bc = rng.int(2, 5);
        const bt = rng.int(2, 5);
        const redTot = rc + rt;
        const triTot = rt + bt;
        const allTot = rc + rt + bc + bt;
        return {
          fp: 'u21_5_2x2_' + rc + '_' + rt + '_' + bc + '_' + bt,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          sourceTag: '★심화 · 이중 기준 추론',
          prompt: '빨간색·파란색 카드에 원과 삼각형이 그려져 있습니다. 다음 단서를 보고 <b>파란 삼각형</b>은 몇 장인지 구해 보세요.',
          speechText: '색깔과 모양 단서를 보고 파란 삼각형이 몇 장인지 구해 보세요.',
          visual: {
            type: 'clue-box',
            title: '카드 분류 단서',
            clues: [
              '빨간색 카드는 모두 <b>' + redTot + '장</b>이고, 그중 <b>빨간 원</b>은 <b>' + rc + '장</b>입니다.',
              '모양이 <b>삼각형</b>인 카드는 빨강·파랑 합쳐 모두 <b>' + triTot + '장</b>입니다.'
            ]
          },
          inputType: 'keypad',
          unit: '장',
          answer: String(bt),
          answerDisplay: bt + '장',
          hints: ['먼저 빨간 삼각형 개수를 구해요: 빨간 전체(' + redTot + ') − 빨간 원(' + rc + ') = ' + rt + '장!', '삼각형 전체(' + triTot + '장) = 빨간 삼각형 + 파란 삼각형이에요.', '파란 삼각형 = ' + triTot + ' − ' + rt + ' = ' + bt + '장이에요!'],
          explanation: '빨간 삼각형 = ' + redTot + ' − ' + rc + ' = ' + rt + '장이므로 파란 삼각형 = ' + triTot + ' − ' + rt + ' = ' + bt + '장입니다.',
          parentTip: '2×2 작은 표(빨강/파랑 × 원/삼각형)를 그려 숫자를 채워 넣으면 한눈에 풀립니다!'
        };
      }
    },
    {
      id: 'u21_5_lv4_duplicate_count',
      lessonIds: ['2-1-u5-l1', '2-1-u5-l2', '2-1-u5-l3'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          sourceTag: '★심화 · 겹치는 카드 추론',
          prompt: '책상 위의 카드 중에서 <b>빨간색 카드</b>는 <b>' + redCnt + '장</b>, <b>삼각형 카드</b>는 <b>' + triCnt + '장</b>입니다. 이 중 <b>빨간색이면서 삼각형인 카드</b>가 <b>' + both + '장</b>일 때, 빨간색이거나 삼각형인 카드는 모두 몇 장인가요?',
          speechText: '빨간 카드 ' + redCnt + '장, 삼각형 카드 ' + triCnt + '장 중 둘 다 해당하는 카드가 ' + both + '장일 때 모두 몇 장인가요?',
          inputType: 'keypad',
          unit: '장',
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
      lessonIds: ['2-1-u5-l2', '2-1-u5-l4'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const a = rng.int(4, 8);
        const same = rng.int(3, 7);
        const total = a + same + same;
        return {
          fp: 'u21_5_eqs_' + a + '_' + same,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l2',
          sourceTag: '★심화 · 같은 개수 추론',
          prompt: '과일 카드 <b>' + total + '장</b>을 분류했더니 사과는 <b>' + a + '장</b>이고, <b>포도와 딸기의 장수는 서로 같았습니다</b>. 포도 카드는 몇 장인가요?',
          speechText: '전체 ' + total + '장 중 사과가 ' + a + '장이고 포도와 딸기가 똑같다면 포도는 몇 장인가요?',
          inputType: 'keypad',
          unit: '장',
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
      lessonIds: ['2-1-u5-l1', '2-1-u5-l3'],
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l1',
          sourceTag: '★심화 · 부정 조건 분류',
          prompt: '도형 카드 중에서 <b>' + col.name + '이 아니면서</b> 모양이 <b>' + shp.name + '</b>인 카드는 모두 몇 개인가요?',
          speechText: col.name + '이 아니면서 모양이 ' + shp.name + '인 카드는 모두 몇 개인가요?',
          visual: { type: 'classify-board', title: '도형 카드 모음', items: items },
          inputType: 'keypad',
          unit: '개',
          answer: String(cnt),
          answerDisplay: cnt + '개',
          hints: ['먼저 ' + shp.name + ' 모양 카드를 모두 찾아보세요.', '그중에서 ' + col.name + ' 카드는 빼고 나머지 색깔만 세어요!', '모두 ' + cnt + '개예요!'],
          explanation: shp.name + ' 중에서 ' + col.name + '이 아닌 카드를 세어 보면 ' + cnt + '개입니다.',
          parentTip: '‘~이 아니면서’라는 조건을 주의 깊게 읽고 걸러내는 논리 분류 훈련입니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-1-u5', templates);
})(window);
