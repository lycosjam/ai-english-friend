/* =========================================================
   grades/g2/bank-2-1-u5-lv34.js · 2학년 1학기 5단원 [분류하기] 정석 Lv.3~4 (17종)
   - 구조화 분리 모듈: Lv.3 응용 9종 + Lv.4 ★심화 8종 (전 5차시 Lv.1~4 균형 완비)
   - 선행 금지: 그래프 용어·도판, 곱셈·나눗셈 기호, 상호 배타성·포함-배제·벤다이어그램 용어 절대 금지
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

  function buildBoard(rng, totalMin, totalMax) {
    const items = [];
    const total = rng.int(totalMin || 11, totalMax || 15);
    for (let i = 0; i < total; i++) {
      const col = rng.pick(COLORS);
      const shp = rng.pick(SHAPES);
      const sz = rng.bool() ? 'lg' : 'sm';
      items.push({ shape: shp.id, color: col.hex, colorId: col.id, colorName: col.name, shapeName: shp.name, size: sz });
    }
    return items;
  }

  const templates = [
    /* ======================== LV.3 응용 (9종) ======================== */
    {
      id: 'u21_5_lv3_exact_split_criteria',
      lessonIds: ['2-1-u5-l1', '2-1-u5-l2'],
      level: 3,
      family: 'f_exact_split',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'btn_holes',
            title: '단추 카드 6개',
            kind: 'button',
            items: [
              { label: '㉠', color: 'red', shape: 'circle', holes: 2 },
              { label: '㉡', color: 'red', shape: 'square', holes: 4 },
              { label: '㉢', color: 'blue', shape: 'circle', holes: 2 },
              { label: '㉣', color: 'yellow', shape: 'triangle', holes: 4 },
              { label: '㉤', color: 'red', shape: 'circle', holes: 4 },
              { label: '㉥', color: 'blue', shape: 'square', holes: 2 }
            ],
            goalText: '<b>3개씩 2모둠</b>으로 똑같이',
            ans: '구멍의 수 (2개 / 4개)',
            wrongs: ['색깔 (빨강 / 파랑 / 노랑)', '모양 (원 / 사각형 / 삼각형)', '예쁜 단추와 안 예쁜 단추'],
            exp: '구멍이 2개인 단추(㉠, ㉢, ㉥) 3개와 구멍이 4개인 단추(㉡, ㉣, ㉤) 3개로 딱 3개씩 2모둠이 됩니다.'
          },
          {
            fp: 'flag_shape',
            title: '깃발 카드 6개',
            kind: 'flag',
            items: [
              { label: '㉠', color: 'red', shape: 'rect', pattern: 'stripe' },
              { label: '㉡', color: 'red', shape: 'triangle', pattern: 'dot' },
              { label: '㉢', color: 'blue', shape: 'rect', pattern: 'plain' },
              { label: '㉣', color: 'yellow', shape: 'triangle', pattern: 'stripe' },
              { label: '㉤', color: 'red', shape: 'triangle', pattern: 'plain' },
              { label: '㉥', color: 'blue', shape: 'rect', pattern: 'dot' }
            ],
            goalText: '<b>3개씩 2모둠</b>으로 똑같이',
            ans: '깃발 모양 (사각형 / 삼각형)',
            wrongs: ['색깔 (빨강 / 파랑 / 노랑)', '무늬 (줄 / 점 / 민무늬)', '멋진 깃발과 안 멋진 깃발'],
            exp: '사각형 깃발(㉠, ㉢, ㉥) 3개와 삼각형 깃발(㉡, ㉣, ㉤) 3개로 3개씩 2모둠이 됩니다.'
          },
          {
            fp: 'sock_pat',
            title: '양말 카드 6개',
            kind: 'sock',
            items: [
              { label: '㉠', color: 'red', pattern: 'stripe' },
              { label: '㉡', color: 'red', pattern: 'dot' },
              { label: '㉢', color: 'blue', pattern: 'plain' },
              { label: '㉣', color: 'red', pattern: 'plain' },
              { label: '㉤', color: 'yellow', pattern: 'stripe' },
              { label: '㉥', color: 'blue', pattern: 'dot' }
            ],
            goalText: '<b>2개씩 3모둠</b>으로 똑같이',
            ans: '무늬 (줄 / 점 / 민무늬)',
            wrongs: ['색깔 (빨강 / 파랑 / 노랑)', '좋아하는 양말과 싫어하는 양말', '크기 (큰 양말 / 작은 양말)'],
            exp: '줄무늬(㉠, ㉤) 2개, 점무늬(㉡, ㉥) 2개, 민무늬(㉢, ㉣) 2개로 딱 2개씩 3모둠이 됩니다.'
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_5_espl_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l1',
          sourceTag: '응용 · 조건 맞는 기준 찾기',
          prompt: '6장의 카드를 빠짐과 겹침 없이 ' + sc.goalText + ' 나누려면 어떤 기준으로 분류해야 할까요?',
          visual: { type: 'classify-tagged-cards', title: sc.title, kind: sc.kind, cols: 3, items: sc.items },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['보기 기준마다 각 모둠에 카드가 몇 장씩 들어가는지 세어 보세요.', sc.exp],
          explanation: sc.exp,
          parentTip: '원하는 모둠 수와 개수가 되도록 알맞은 객관적 기준을 직접 검증해 고르는 응용 문항입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv3_same_crit_predict',
      lessonIds: ['2-1-u5-l1'],
      level: 3,
      family: 'f_same_diff_why',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'same',
            crit: '모양(원, 삼각형, 사각형)',
            a: 5, b: 4, c: 6,
            ans: '원 5개, 삼각형 4개, 사각형 6개로 똑같다',
            wrongs: [
              '수찬이 마음대로 개수가 달라진다',
              '원 4개, 삼각형 5개, 사각형 6개가 된다',
              '전체 합계가 15개보다 커진다'
            ],
            exp: '모양은 객관적인 기준이므로 지아와 수찬이가 똑같은 카드를 같은 기준으로 분류하면 결과도 원 5개, 삼각형 4개, 사각형 6개로 똑같습니다.'
          },
          {
            fp: 'same2',
            crit: '다리의 수(0개, 2개, 4개)',
            a: 3, b: 5, c: 6,
            ans: '0개 3마리, 2개 5마리, 4개 6마리로 똑같다',
            wrongs: [
              '다리가 4개인 동물이 더 많아진다',
              '친구마다 결과가 다르게 나온다',
              '전체 동물 수가 14마리에서 바뀐다'
            ],
            exp: '다리의 수는 누가 세어도 같으므로 같은 동물 카드를 같은 기준으로 분류하면 결과도 똑같습니다.'
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_5_scpr_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l1',
          sourceTag: '응용 · 기준의 객관성 추론',
          prompt: '지아가 카드를 <b>' + sc.crit + '</b> 기준으로 분류했더니 각각 <b>' + sc.a + ', ' + sc.b + ', ' + sc.c + '</b>' + ko.j(sc.c, '이/가') + ' 나왔습니다. 수찬이가 똑같은 카드를 <b>같은 기준</b>으로 분류하면 결과는 어떨까요?',
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['분명한 기준으로 같은 물건을 나누면 누가 분류해도 결과가 똑같아요.', '정답은 ‘' + sc.ans + '’이에요.'],
          explanation: sc.exp,
          parentTip: '객관적 기준의 가장 중요한 성질(누가 분류해도 동일한 결과)을 추론하는 1차시 응용 문항입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv3_two_step_classify_groups',
      lessonIds: ['2-1-u5-l2', '2-1-u5-l5'],
      level: 3,
      family: 'f_two_step_cls',
      layoutWidth: 'half',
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
          fp: 'u21_5_2sg_' + s.n1 + '_' + s.n2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l2',
          sourceTag: '응용 · 두 번 나누기',
          prompt: '도형 카드를 먼저 <b>' + s.g1 + '</b> ' + s.n1 + '가지로 나누고, 나눈 각각의 모둠을 다시 <b>' + s.g2 + '</b> ' + s.n2 + '가지로 나누었습니다. 카드는 모두 몇 가지로 나뉘었을까요?',
          inputType: 'choice',
          choices: uniqueChoices(rng, ansStr, s.wrongs),
          answer: ansStr,
          answerDisplay: ansStr,
          hints: [
            '첫 번째 모둠마다 각각 ' + s.n2 + '묶음씩 생겨요.',
            s.n2 + '씩 ' + s.n1 + '번 더하면 ' + addExpr + '가지예요.'
          ],
          explanation: s.n2 + '묶음씩 ' + s.n1 + '곳이므로 ' + addExpr + '가지로 나뉩니다.',
          parentTip: '곱셈 기호 없이 같은 수를 여러 번 더하기(' + addExpr + ')로 연속 분류 묶음 수를 구하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_5_lv3_two_criteria_both',
      lessonIds: ['2-1-u5-l3', '2-1-u5-l5'],
      level: 3,
      family: 'f_two_crit_and',
      layoutWidth: 'full',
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
          hints: ['먼저 ' + col.name + ' 카드만 골라 보세요.', '그중에서 모양이 ' + shp.name + '인 것만 세면 ' + cnt + '개예요.'],
          explanation: col.name + '이면서 ' + shp.name + '인 카드를 모두 세면 ' + cnt + '개입니다.',
          parentTip: '두 가지 조건을 동시에 만족하는 대상을 정확히 골라내는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv3_check_mistake_count',
      lessonIds: ['2-1-u5-l3', '2-1-u5-l5'],
      level: 3,
      family: 'f_tally_check',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const real = rng.int(18, 25);
        const a = rng.int(5, 8), b = rng.int(5, 8), c = rng.int(4, 7);
        const sum = a + b + c;
        if (sum >= real) return null;
        const missed = real - sum;
        return {
          fp: 'u21_5_miss_' + real + '_' + sum,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          sourceTag: '응용 · 빠뜨린 개수 찾기',
          prompt: '원래 모두 <b>' + real + '개</b>인 구슬을 색깔별로 분류해 세었더니 표와 같았습니다. 세지 않고 <b>빠뜨린 구슬</b>은 몇 개인가요?',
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
          hints: [
            '먼저 세어 놓은 구슬의 합은 ' + a + ' + ' + b + ' + ' + c + ' = ' + sum + '개예요.',
            '원래 ' + real + '개보다 부족한 만큼(' + real + ' − ' + sum + ' = ' + missed + '개) 빠뜨린 거예요.'
          ],
          explanation: '센 구슬은 ' + sum + '개이므로 빠뜨린 구슬은 ' + real + ' − ' + sum + ' = ' + missed + '개입니다.',
          parentTip: '합계를 원래 전체 개수와 비교해 누락 여부를 검산하는 실전 능력입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv3_two_criteria_grid_sum',
      lessonIds: ['2-1-u5-l3', '2-1-u5-l5'],
      level: 3,
      family: 'f_grid_2d',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const r1c1 = rng.int(2, 6), r1c2 = rng.int(2, 6);
        const r2c1 = rng.int(2, 6), r2c2 = rng.int(2, 6);
        const askRow = rng.bool();
        const ans = askRow ? (r1c1 + r1c2) : (r1c1 + r2c1);
        return {
          fp: 'u21_5_2cg_' + r1c1 + '_' + r1c2 + '_' + r2c1 + '_' + (askRow ? 'r' : 'c'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          sourceTag: '응용 · 이중 분류표 읽기',
          prompt: '모양과 색깔 두 가지 기준으로 분류한 표입니다. <b>' + (askRow ? '빨간색 도형' : '원 모양 도형') + '</b>은 모두 몇 개인가요?',
          visual: {
            type: 'info-table',
            headers: ['구분', '원', '사각형'],
            rows: [
              ['빨간색', r1c1 + '개', r1c2 + '개'],
              ['파란색', r2c1 + '개', r2c2 + '개']
            ]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: [
            askRow ? '빨간색 가로줄의 두 숫자를 모두 더해요.' : '원 세로줄의 두 숫자를 모두 더해요.',
            askRow ? (r1c1 + ' + ' + r1c2 + ' = ' + ans + '개예요.') : (r1c1 + ' + ' + r2c1 + ' = ' + ans + '개예요.')
          ],
          explanation: askRow ? (r1c1 + ' + ' + r1c2 + ' = ' + ans + '개입니다.') : (r1c1 + ' + ' + r2c1 + ' = ' + ans + '개입니다.'),
          parentTip: '이중 분류표에서 가로줄 합과 세로줄 합이 각각 무엇을 뜻하는지 짚어 주세요.'
        };
      }
    },
    {
      id: 'u21_5_lv3_compare_two_criteria',
      lessonIds: ['2-1-u5-l4', '2-1-u5-l5'],
      level: 3,
      family: 'f_crit_compare',
      layoutWidth: 'full',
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
          prompt: '같은 도형 카드를 색깔별과 모양별로 각각 분류했습니다. <b>' + more + '</b>' + ko.j(more, '은/는') + ' <b>' + less + '</b>보다 몇 개 더 많은가요?',
          visual: { type: 'classify-board', title: '도형 카드 모음', items: items },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(diff),
          answerDisplay: diff + '개',
          hints: [
            '빨간색 카드는 ' + cRed + '개, 삼각형 카드는 ' + cTri + '개예요.',
            Math.max(cRed, cTri) + ' − ' + Math.min(cRed, cTri) + ' = ' + diff + '개 더 많아요.'
          ],
          explanation: '빨간색 ' + cRed + '개, 삼각형 ' + cTri + '개이므로 ' + Math.max(cRed, cTri) + ' − ' + Math.min(cRed, cTri) + ' = ' + diff + '개 더 많습니다.',
          parentTip: '같은 카드 모음을 서로 다른 두 기준으로 각각 세어 비교하는 2단계 응용 문항입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv3_compare_pair_sum',
      lessonIds: ['2-1-u5-l4', '2-1-u5-l5'],
      level: 3,
      family: 'f_result_diff',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a = rng.int(5, 8), b = rng.int(4, 7), c = rng.int(3, 5), d = rng.int(2, 4);
        const sumAB = a + b;
        const sumCD = c + d;
        const diff = sumAB - sumCD;
        return {
          fp: 'u21_5_paird_' + a + '_' + b + '_' + c + '_' + d,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          sourceTag: '응용 · 두 묶음 합 비교',
          prompt: '좋아하는 과일을 분류한 표입니다. <b>사과와 딸기</b>를 합친 학생 수는 <b>포도와 바나나</b>를 합친 학생 수보다 몇 명 더 많은가요?',
          visual: {
            type: 'data-table',
            title: '좋아하는 과일 분류',
            rowHead: '과일', valHead: '학생 수(명)',
            cols: [{ label: '사과', val: a }, { label: '딸기', val: b }, { label: '포도', val: c }, { label: '바나나', val: d }],
            totalVal: sumAB + sumCD
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(diff),
          answerDisplay: diff + '명',
          hints: [
            '사과 + 딸기 = ' + sumAB + '명, 포도 + 바나나 = ' + sumCD + '명이에요.',
            sumAB + ' − ' + sumCD + ' = ' + diff + '명 더 많아요.'
          ],
          explanation: '(' + a + ' + ' + b + ') − (' + c + ' + ' + d + ') = ' + sumAB + ' − ' + sumCD + ' = ' + diff + '명 더 많습니다.',
          parentTip: '두 쌍의 합을 먼저 각각 구한 뒤 차이를 구하는 2단계 표 해석 문항입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv3_add_vote_overtake',
      lessonIds: ['2-1-u5-l4', '2-1-u5-l5'],
      level: 3,
      family: 'f_data_change',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a = rng.int(6, 9), b = a - rng.int(2, 3), c = rng.int(2, 4);
        const extra = rng.int(1, 3);
        const add = (a - b) + extra;
        const newB = b + add;
        return {
          fp: 'u21_5_avo_' + a + '_' + b + '_' + add,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          sourceTag: '응용 · 추가 조사 변동',
          prompt: '장래 희망 분류표에 결석했던 학생 <b>' + add + '명</b>이 모두 <b>의사</b>를 골라 추가했습니다. 이제 <b>의사</b>를 고른 학생은 <b>선생님</b>보다 몇 명 더 많나요?',
          visual: {
            type: 'data-table',
            title: '장래 희망 분류 (추가 전)',
            rowHead: '직업', valHead: '학생 수(명)',
            cols: [{ label: '선생님', val: a }, { label: '의사', val: b }, { label: '운동선수', val: c }],
            totalVal: a + b + c
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(extra),
          answerDisplay: extra + '명 (의사 ' + newB + '명 − 선생님 ' + a + '명)',
          hints: [
            '의사는 원래 ' + b + '명에서 ' + add + '명이 늘어나 ' + newB + '명이 돼요.',
            newB + ' − ' + a + ' = ' + extra + '명 더 많아져요.'
          ],
          explanation: '의사가 ' + b + ' + ' + add + ' = ' + newB + '명이 되어 선생님(' + a + '명)보다 ' + extra + '명 더 많습니다.',
          parentTip: '자료가 추가되었을 때 바뀐 수를 표 옆에 먼저 적고 비교하도록 지도해 주세요.'
        };
      }
    },

    /* ======================== LV.4 ★심화 (8종) ======================== */
    {
      id: 'u21_5_lv4_cross_criteria_pair',
      lessonIds: ['2-1-u5-l1', '2-1-u5-l5'],
      level: 4,
      family: 'f_cross_crit_pair',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'same_both',
            title: '단추 카드 6개',
            kind: 'button',
            items: [
              { label: '㉠', color: 'red', shape: 'circle', holes: 2 },
              { label: '㉡', color: 'blue', shape: 'circle', holes: 4 },
              { label: '㉢', color: 'red', shape: 'square', holes: 2 },
              { label: '㉣', color: 'red', shape: 'circle', holes: 4 },
              { label: '㉤', color: 'blue', shape: 'square', holes: 2 },
              { label: '㉥', color: 'yellow', shape: 'triangle', holes: 4 }
            ],
            prompt: '지아는 <b>색깔</b>로, 수찬이는 <b>모양</b>으로 단추를 분류했습니다. <b>지아와 수찬이의 분류에서 모두 같은 모둠에 들어가는 두 단추</b>는 어느 것인가요?',
            ans: '㉠, ㉣',
            wrongs: ['㉠, ㉡', '㉠, ㉢', '㉡, ㉤'],
            exp: '색깔도 같고(빨강) 모양도 같은(원) 단추 짝은 ㉠과 ㉣뿐입니다.'
          },
          {
            fp: 'same_flag',
            title: '깃발 카드 6개',
            kind: 'flag',
            items: [
              { label: '㉠', color: 'blue', shape: 'rect', pattern: 'stripe' },
              { label: '㉡', color: 'red', shape: 'triangle', pattern: 'dot' },
              { label: '㉢', color: 'blue', shape: 'triangle', pattern: 'plain' },
              { label: '㉣', color: 'red', shape: 'rect', pattern: 'stripe' },
              { label: '㉤', color: 'blue', shape: 'rect', pattern: 'dot' },
              { label: '㉥', color: 'yellow', shape: 'triangle', pattern: 'stripe' }
            ],
            prompt: '연우는 <b>색깔</b>로, 재이는 <b>모양</b>으로 깃발을 분류했습니다. <b>두 친구의 분류에서 모두 같은 모둠에 들어가는 두 깃발</b>은 어느 것인가요?',
            ans: '㉠, ㉤',
            wrongs: ['㉠, ㉢', '㉠, ㉣', '㉡, ㉢'],
            exp: '색깔(파랑)과 모양(사각형)이 모두 똑같은 두 깃발은 ㉠과 ㉤입니다.'
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_5_ccp_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l1',
          sourceTag: '★심화 · 두 기준 공통 짝 추론',
          prompt: sc.prompt,
          visual: { type: 'classify-tagged-cards', title: sc.title, kind: sc.kind, cols: 3, items: sc.items },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['두 기준에서 모두 같은 모둠이 되려면 색깔도 같고 모양도 같아야 해요.', sc.exp],
          explanation: sc.exp,
          parentTip: '서로 다른 두 분류 기준의 교차 조건을 스스로 찾아내는 1차시 심화 사고력 문항입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv4_hidden_rule_new_card',
      lessonIds: ['2-1-u5-l2', '2-1-u5-l5'],
      level: 4,
      family: 'f_hidden_rule',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'legs',
            boxes: [
              { title: '가 상자', items: ['물고기', '뱀', '달팽이'] },
              { title: '나 상자', items: ['오리', '참새', '펭귄'] },
              { title: '다 상자', items: ['토끼', '강아지', '기린'] }
            ],
            newItem: '거북이',
            ans: '다 상자 (다리 4개)',
            wrongs: ['가 상자 (다리 0개)', '나 상자 (다리 2개)', '어느 상자에도 못 넣음'],
            exp: '세 상자는 다리의 수(가: 0개, 나: 2개, 다: 4개)로 분류되었으므로 다리가 4개인 거북이는 다 상자에 들어갑니다.'
          },
          {
            fp: 'place',
            boxes: [
              { title: '가 상자', items: ['버스', '자전거', '기차'] },
              { title: '나 상자', items: ['비행기', '열기구', '헬리콥터'] },
              { title: '다 상자', items: ['돛단배', '잠수함', '어선'] }
            ],
            newItem: '유람선',
            ans: '다 상자 (물에서 움직임)',
            wrongs: ['가 상자 (땅에서 움직임)', '나 상자 (하늘에서 움직임)', '어느 상자에도 못 넣음'],
            exp: '세 상자는 움직이는 장소(가: 땅, 나: 하늘, 다: 물)로 나누어졌으므로 유람선은 다 상자에 들어갑니다.'
          },
          {
            fp: 'poly',
            boxes: [
              { title: '가 상자', items: ['트라이앵글', '세모 김밥', '옷걸이'] },
              { title: '나 상자', items: ['칠판', '수학책', '창문'] },
              { title: '다 상자', items: ['동전', '둥근 시계', '바퀴'] }
            ],
            newItem: '손수건',
            ans: '나 상자 (사각형 모양)',
            wrongs: ['가 상자 (삼각형 모양)', '다 상자 (원 모양)', '어느 상자에도 못 넣음'],
            exp: '세 상자는 모양(가: 삼각형, 나: 사각형, 다: 원)으로 나누어졌으므로 사각형 모양 손수건은 나 상자에 들어갑니다.'
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_5_hrnc_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l2',
          sourceTag: '★심화 · 숨은 기준 추론 + 배치',
          prompt: '세 상자에 숨어 있는 분류 기준을 먼저 찾고, 새로운 카드 <b>‘' + sc.newItem + '’</b>' + ko.j(sc.newItem, '을/를') + ' 어느 상자에 넣어야 하는지 고르세요.',
          visual: { type: 'classify-boxes', mode: 'boxes', title: '기준이 숨겨진 세 상자', boxes: sc.boxes },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['먼저 가·나·다 상자 속 물건들의 공통 특징을 찾아 기준을 알아내세요.', sc.exp],
          explanation: sc.exp,
          parentTip: '숨은 분류 기준을 역추론한 뒤 새 대상에 적용하는 2단계 사고력 문항입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv4_torn_tally_restore',
      lessonIds: ['2-1-u5-l3', '2-1-u5-l5'],
      level: 4,
      family: 'f_torn_tally',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const c1 = rng.int(6, 11);
        const c2 = rng.int(5, 9);
        const c3 = rng.int(6, 12);
        const total = c1 + c2 + c3;
        return {
          fp: 'u21_5_ttr_' + c1 + '_' + c2 + '_' + c3,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          sourceTag: '★심화 · 찢어진 5묶음 표 복원',
          prompt: '단추 <b>' + total + '개</b>를 모양별로 분류해 5개씩 묶어 표시했는데, <b>사각형</b> 칸이 찢어졌습니다. 사각형 단추는 모두 몇 개인가요?',
          visual: {
            type: 'tally-table',
            title: '모양별 단추 세기 (전체 ' + total + '개)',
            headLabel: '모양',
            tallyHead: '세면서 표시하기 (한 묶음 = 5개)',
            showCountCol: false,
            rows: [
              { label: '원', count: c1 },
              { label: '삼각형', count: c2 },
              { label: '사각형', torn: true, tornText: '찢어진 칸 (★)' }
            ],
            totalVal: total + '개'
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(c3),
          answerDisplay: c3 + '개',
          hints: [
            '먼저 5개 묶음 표시를 읽어 원(' + c1 + '개)과 삼각형(' + c2 + '개)을 구해요.',
            '원 + 삼각형 = ' + (c1 + c2) + '개이므로 사각형 = ' + total + ' − ' + (c1 + c2) + ' = ' + c3 + '개예요.'
          ],
          explanation: '원 ' + c1 + '개 + 삼각형 ' + c2 + '개 = ' + (c1 + c2) + '개이므로 찢어진 사각형 칸은 ' + total + ' − ' + (c1 + c2) + ' = ' + c3 + '개입니다.',
          parentTip: '5개 묶음 표시 읽기와 전체 합계 역산을 결합한 3차시 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv4_two_criteria_not',
      lessonIds: ['2-1-u5-l3', '2-1-u5-l5'],
      level: 4,
      family: 'f_neg_crit',
      layoutWidth: 'full',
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
          prompt: '도형 카드 중에서 <b>' + ko.w(col.name, '이/가') + ' 아니면서</b> 모양이 <b>' + shp.name + '</b>인 카드는 모두 몇 개인가요?',
          visual: { type: 'classify-board', title: '도형 카드 모음', items: items },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(cnt),
          answerDisplay: cnt + '개',
          hints: ['먼저 ' + shp.name + ' 모양 카드를 모두 찾아요.', '그중에서 ' + col.name + ' 카드는 빼고 나머지 색깔만 세면 ' + cnt + '개예요.'],
          explanation: shp.name + ' 중에서 ' + ko.w(col.name, '이/가') + ' 아닌 카드를 모두 세면 ' + cnt + '개입니다.',
          parentTip: '‘~이 아니면서’ 부정 조건을 정확히 걸러내는 논리 분류 훈련입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv4_two_tables_chain',
      lessonIds: ['2-1-u5-l4', '2-1-u5-l5'],
      level: 4,
      family: 'f_two_tables_chain',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const r = rng.int(4, 7), b = rng.int(5, 8), y = rng.int(3, 6);
        const total = r + b + y;
        const c1 = rng.int(4, 7), c2 = rng.int(4, 7);
        const c3 = total - c1 - c2;
        if (c3 < 2 || c3 === c1 || c3 === c2) return null;
        const maxShapeVal = Math.max(c1, c2, c3);
        const diff = maxShapeVal - Math.min(c1, c2, c3);
        return {
          fp: 'u21_5_2tc_' + r + '_' + b + '_' + y + '_' + c1 + '_' + c2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          sourceTag: '★심화 · 두 분류표 연쇄 추론',
          prompt: '똑같은 도형 카드를 <b>색깔별</b>과 <b>모양별</b>로 각각 분류한 두 표입니다. 빈칸 <b>□</b>를 구한 뒤, 모양별 분류에서 <b>가장 많은 모양과 가장 적은 모양의 차이</b>를 구해 보세요.',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            items: [
              {
                label: '① 색깔별 분류',
                visual: {
                  type: 'data-table',
                  rowHead: '색깔', valHead: '개수',
                  cols: [{ label: '빨강', val: r }, { label: '파랑', val: b }, { label: '노랑', val: y }],
                  totalVal: '?'
                }
              },
              {
                label: '② 모양별 분류',
                visual: {
                  type: 'data-table',
                  rowHead: '모양', valHead: '개수',
                  cols: [{ label: '원', val: c1 }, { label: '삼각형', val: c2 }, { label: '사각형', val: '□' }],
                  totalVal: '?'
                }
              }
            ]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(diff),
          answerDisplay: diff + '개 (전체 ' + total + '개, 사각형 ' + c3 + '개)',
          hints: [
            '① 표에서 전체 개수 = ' + r + ' + ' + b + ' + ' + y + ' = ' + total + '개이므로, ② 표의 사각형 □ = ' + total + ' − ' + (c1 + c2) + ' = ' + c3 + '개예요.',
            '모양별 개수(' + c1 + ', ' + c2 + ', ' + c3 + ')에서 가장 큰 수 − 가장 작은 수 = ' + maxShapeVal + ' − ' + Math.min(c1, c2, c3) + ' = ' + diff + '개예요.'
          ],
          explanation: '전체 ' + total + '개에서 사각형은 ' + c3 + '개이므로, 모양별 최다(' + maxShapeVal + '개)와 최소(' + Math.min(c1, c2, c3) + '개)의 차이는 ' + diff + '개입니다.',
          parentTip: '기준이 바뀌어도 합계가 보존되는 원리로 두 표를 연결해 최종 차이까지 구하는 3단계 심화입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv4_clue_table_restore',
      lessonIds: ['2-1-u5-l5'],
      level: 4,
      family: 'f_sum_diff_tbl',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a = rng.int(4, 7);
        const c = rng.int(2, 5);
        const diff = rng.pick([2, 4]);
        const b = c + diff;
        const total = a + b + c;
        const askBig = rng.bool();
        const ans = askBig ? b : c;
        return {
          fp: 'u21_5_res_' + a + '_' + b + '_' + c + '_' + (askBig ? 'b' : 'c'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l5',
          sourceTag: '★심화 · 합·차 빈 표 복원',
          prompt: '합계가 <b>' + total + '개</b>인 분류표에서 <b>삼각형(㉠)</b>은 <b>사각형(㉡)</b>보다 <b>' + diff + '개 더 많습니다</b>. <b>' + (askBig ? '삼각형(㉠)' : '사각형(㉡)') + '</b>은 몇 개인가요?',
          visual: {
            type: 'data-table',
            title: '모양별 분류 (삼각형이 사각형보다 ' + diff + '개 많음)',
            rowHead: '모양', valHead: '개수(개)',
            cols: [{ label: '원', val: a }, { label: '삼각형', val: '㉠' }, { label: '사각형', val: '㉡' }],
            totalVal: total
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개 (삼각형 ' + b + '개, 사각형 ' + c + '개)',
          hints: [
            '삼각형 + 사각형 = ' + total + ' − ' + a + ' = ' + (b + c) + '개예요.',
            '합이 ' + (b + c) + '이고 차가 ' + diff + '인 두 수는 ' + ko.w(b, '과/와') + ' ' + c + '이에요.'
          ],
          explanation: '㉠ + ㉡ = ' + (b + c) + ', ㉠ − ㉡ = ' + diff + '이므로 삼각형은 ' + b + '개, 사각형은 ' + c + '개입니다.',
          parentTip: '합이 ' + (b + c) + '인 두 수 짝꿍을 찾아 차가 ' + diff + '인 짝을 고르는 사고력 문제입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv4_equal_split_unknown',
      lessonIds: ['2-1-u5-l5'],
      level: 4,
      family: 'f_equal_tbl',
      layoutWidth: 'full',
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
          hints: [
            '포도 + 딸기 = ' + total + ' − ' + a + ' = ' + (same + same) + '장이에요.',
            same + ' + ' + same + ' = ' + (same + same) + '이므로 포도는 ' + same + '장이에요.'
          ],
          explanation: '포도와 딸기의 합은 ' + (same + same) + '장이고 두 수가 같으므로 각각 ' + same + '장입니다.',
          parentTip: '나눗셈 없이 ‘같은 수 두 번 더하기’로 추론하는 초2 맞춤 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_5_lv4_overlap_cards_count',
      lessonIds: ['2-1-u5-l5'],
      level: 4,
      family: 'f_overlap_cls',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const askBoth = rng.bool();
        const onlyL = rng.int(3, 6);
        const onlyR = rng.int(3, 6);
        const both = rng.int(2, 4);
        const leftCnt = onlyL + both;
        const rightCnt = onlyR + both;
        const unionCnt = onlyL + onlyR + both;
        if (!askBoth) {
          return {
            fp: 'u21_5_ov_u_' + onlyL + '_' + onlyR + '_' + both,
            lessonId: (ctx && ctx.lessonId) || '2-1-u5-l5',
            sourceTag: '★심화 · 겹치는 카드 합계',
            prompt: '<b>빨간색 카드</b>는 <b>' + leftCnt + '장</b>, <b>삼각형 카드</b>는 <b>' + rightCnt + '장</b>입니다. 둘 다 해당하는 <b>빨간 삼각형</b>이 <b>' + both + '장</b>일 때, 빨간색이거나 삼각형인 카드는 모두 몇 장인가요?',
            visual: {
              type: 'classify-boxes',
              mode: 'overlap',
              leftLabel: '빨간색 (' + leftCnt + '장)',
              rightLabel: '삼각형 (' + rightCnt + '장)',
              leftText: '',
              midText: both + '장',
              rightText: '',
              bottomText: '전체 = ? 장'
            },
            inputType: 'keypad',
            answerUnit: '장',
            answer: String(unionCnt),
            answerDisplay: unionCnt + '장',
            hints: [
              '빨간색과 삼각형을 그냥 더하면 겹치는 ' + both + '장이 두 번 세어져요.',
              leftCnt + ' + ' + rightCnt + ' − ' + both + ' = ' + unionCnt + '장이에요.'
            ],
            explanation: '두 번 세어진 빨간 삼각형 ' + both + '장을 한 번 빼면 ' + leftCnt + ' + ' + rightCnt + ' − ' + both + ' = ' + unionCnt + '장입니다.',
            parentTip: '두 번 세어진 겹친 부분을 한 번 빼는 원리를 두 겹침 상자 그림으로 직관적으로 익혀 주세요.'
          };
        }
        return {
          fp: 'u21_5_ov_b_' + unionCnt + '_' + leftCnt + '_' + rightCnt,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l5',
          sourceTag: '★심화 · 겹친 개수 역추론',
          prompt: '모두 <b>' + unionCnt + '장</b>의 카드가 파란색이거나 사각형입니다. <b>파란색 카드 ' + leftCnt + '장</b>, <b>사각형 카드 ' + rightCnt + '장</b>일 때, <b>둘 다 해당하는 카드</b>는 몇 장인가요?',
          visual: {
            type: 'classify-boxes',
            mode: 'overlap',
            leftLabel: '파란색 (' + leftCnt + '장)',
            rightLabel: '사각형 (' + rightCnt + '장)',
            leftText: '',
            midText: '? 장',
            rightText: '',
            bottomText: '전체 = ' + unionCnt + '장'
          },
          inputType: 'keypad',
          answerUnit: '장',
          answer: String(both),
          answerDisplay: both + '장',
          hints: [
            '파란색과 사각형을 그냥 더하면 ' + (leftCnt + rightCnt) + '장으로 실제 전체(' + unionCnt + '장)보다 더 커져요.',
            '늘어난 만큼(' + (leftCnt + rightCnt) + ' − ' + unionCnt + ' = ' + both + '장)이 바로 두 번 세어진 겹친 카드예요.'
          ],
          explanation: '(' + leftCnt + ' + ' + rightCnt + ') − ' + unionCnt + ' = ' + both + '장이 둘 다 해당하는 카드입니다.',
          parentTip: '‘두 항목의 합 − 전체 = 겹친 개수’ 역추론을 상자 그림과 함께 이해시켜 주세요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-1-u5', templates);
})(window);
