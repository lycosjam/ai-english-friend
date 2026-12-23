/* =========================================================
   grades/g2/variants/2-2-u5-lv12.js · 2학년 2학기 5단원 [표와 그래프] 변형·오개념·PDF전용 Lv.1~2 (16종)
   - 공용 10종(인과형 오개념 7종 + 변형 3종) + PDF전용(paperOnly) 6종 (표/그래프 그리기 4 · 선 잇기 1 · 까닭 서술 1)
   - 시각 왜곡 도판(기호 크기 불균일 size / 기준선 건너뛰기 gap) 오개념 진단 포함
   - 선행·표현 금지: 막대그래프·그림그래프·꺾은선그래프 용어, ÷ 기호, UI 버튼 문구 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  const FRUITS = ['사과', '딸기', '포도', '바나나'];
  const SPORTS = ['축구', '줄넘기', '피구', '수영'];
  const NAMES = ['슬기', '지아', '수찬', '세미', '재이', '연우', '소희', '지은', '호진', '소민', '시후', '정우'];

  MathBank.helpers.registerVariants('2-2-u5', [
    /* ==================== Lv.1 변형·오개념·PDF전용 (8종) ==================== */
    {
      id: 'u22_5_v1_repr_table_to_graph_match',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l5'],
      level: 1,
      family: 'f_graph_build',
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const vals = H.distinctInts(rng, 4, 2, 7);
        const maxV = Math.max.apply(null, vals);
        const minV = Math.min.apply(null, vals);
        const maxIdx = vals.indexOf(maxV);
        const minIdx = vals.indexOf(minV);
        const diff = maxV - minV;
        const ans = FRUITS[maxIdx] + ' 칸의 ○가 가장 많고, ' + FRUITS[minIdx] + ' 칸보다 ' + diff + '개 더 많다';
        return {
          fp: 'u22_5_v1_t2gm_' + vals.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l3',
          prompt: '표를 보고 ○ 그래프로 옮겨 그릴 때 <b>바른 설명</b>은 어느 것인가요?',
          visual: {
            type: 'data-table',
            title: '좋아하는 과일',
            rowHead: '과일',
            valHead: '학생 수',
            cols: FRUITS.map(function (f, i) { return { label: f, val: vals[i] }; }),
            totalVal: vals[0] + vals[1] + vals[2] + vals[3]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            FRUITS[minIdx] + ' 칸의 ○가 가장 높이 쌓인다',
            FRUITS[maxIdx] + ' 칸의 ○가 ' + (maxV + 1) + '개 그려진다',
            '모든 과일 칸의 ○ 개수가 똑같다'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '가장 많은 과일은 ' + FRUITS[maxIdx] + '(' + maxV + '명), 가장 적은 과일은 ' + FRUITS[minIdx] + '(' + minV + '명)이에요.',
            '○의 개수 차이는 ' + maxV + ' − ' + minV + ' = ' + diff + '개예요.'
          ],
          explanation: '표에서 ' + ko.w(FRUITS[maxIdx], '이/가') + ' ' + maxV + '명으로 가장 많고 ' + FRUITS[minIdx] + '(' + minV + '명)보다 ' + diff + '개 더 많습니다.',
          parentTip: '표의 숫자를 그래프의 ○ 높낮이 설명으로 바꾸어 연결하는 연습입니다.'
        };
      }
    },
    {
      id: 'u22_5_v1_misc_cat_vs_count_why',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l4'],
      level: 1,
      family: 'f_graph_most',
      misconception: true,
      misconceptionCode: 'CAT_VS_COUNT_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const vals = H.distinctInts(rng, 4, 2, 8);
        const maxV = Math.max.apply(null, vals);
        const maxIdx = vals.indexOf(maxV);
        const maxCat = SPORTS[maxIdx];
        const askItemQ = rng.bool();
        const ans = askItemQ
          ? ('운동 이름을 물었는데 학생 수인 ‘' + maxV + '명’을 적음')
          : ('학생 수를 물었는데 운동 이름인 ‘' + maxCat + '’' + ko.j(maxCat, '을/를') + ' 적음');
        return {
          fp: 'u22_5_v1_cvcw_' + vals.join('_') + '_' + (askItemQ ? 'I' : 'N'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          prompt: askItemQ
            ? ('“가장 많은 학생이 좋아하는 <b>운동</b>은 무엇인가요?”라는 물음에 ' + H.withJosa(name, '이/가') + ' <b>' + maxV + '명</b>이라고 잘못 답했습니다. 틀린 까닭은?')
            : ('“가장 많은 학생이 좋아하는 운동의 <b>학생 수</b>는 몇 명인가요?”라는 물음에 ' + H.withJosa(name, '이/가') + ' <b>' + maxCat + '</b>' + ko.j(maxCat, '이라고/라고') + ' 잘못 답했습니다. 틀린 까닭은?'),
          visual: {
            type: 'dot-graph',
            title: '좋아하는 운동',
            unit: '명',
            categories: SPORTS.map(function (s, i) { return { label: s, count: vals[i] }; })
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '○의 개수를 1개 적게 잘못 세었음',
            '가장 적은 운동을 잘못 찾았음',
            '질문에 맞게 바르게 답해서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 답: ' + (askItemQ ? maxCat : (maxV + '명')) + ')',
          hints: [
            '질문 끝이 “무엇(항목 이름)”을 묻는지, “몇 명(학생 수)”을 묻는지 정확히 구분해야 해요!'
          ],
          explanation: '가장 많은 운동은 ' + maxCat + ', 학생 수는 ' + maxV + '명이므로 질문이 묻는 대상에 맞게 답해야 합니다.',
          parentTip: '‘가장 많은 항목 이름’과 ‘가장 많은 항목의 수’를 혼동하는 대표 오개념의 원인을 진단합니다.'
        };
      }
    },
    {
      id: 'u22_5_v1_misc_diff_as_sum_why',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l4'],
      level: 1,
      family: 'f_graph_diff',
      misconception: true,
      misconceptionCode: 'GRAPH_DIFF_AS_SUM_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const vals = H.distinctInts(rng, 4, 2, 8);
        const a = vals[0], b = vals[1];
        const diff = Math.abs(a - b);
        const wrongSum = a + b;
        const ans = '두 수의 차를 구해야 하는데 두 수를 더해 버림';
        return {
          fp: 'u22_5_v1_gdsw_' + vals.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          prompt: H.withJosa(name, '이/가') + ' 그래프를 보고 <b>사과</b>와 <b>딸기</b>를 좋아하는 학생 수의 <b>차</b>를 <b>' + wrongSum + '명</b>이라고 잘못 구했습니다. 틀린 까닭은?',
          visual: {
            type: 'dot-graph',
            title: '좋아하는 과일',
            unit: '명',
            categories: FRUITS.map(function (f, i) { return { label: f, count: vals[i] }; })
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '사과와 딸기가 아니라 포도와 바나나를 비교함',
            '○ 하나를 2명으로 잘못 세었음',
            '바르게 계산해서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 차: ' + diff + '명)',
          hints: [
            '사과는 ' + a + '명, 딸기는 ' + b + '명인데 ' + a + ' + ' + b + ' = ' + wrongSum + '명으로 더해 버렸어요.',
            '‘차’는 큰 수에서 작은 수를 빼서 ' + diff + '명으로 구해야 해요.'
          ],
          explanation: '차는 ' + Math.max(a, b) + ' − ' + Math.min(a, b) + ' = ' + diff + '명인데 두 수를 더해 ' + wrongSum + '명이라고 잘못 구했습니다.',
          parentTip: '‘차’와 ‘합’을 헷갈리지 않도록 두 열의 ○ 높이 차이를 눈으로 먼저 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_5_v1_misc_symbol_size_why',
      lessonIds: ['2-2-u5-l3'],
      level: 1,
      family: 'f_graph_order',
      misconception: true,
      misconceptionCode: 'GRAPH_SYMBOL_SIZE_DISTORT',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const vals = [5, 4, 3, 2];
        const ans = '딸기의 ○만 너무 크게 그려 실제 개수보다 많아 보이게 왜곡됨';
        return {
          fp: 'u22_5_v1_ssw',
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l3',
          sourceTag: '★신설 오개념 도판 · 기호 크기 왜곡',
          prompt: H.withJosa(name, '이/가') + ' 사과 5명, 딸기 4명, 포도 3명, 바나나 2명을 그래프로 잘못 그렸습니다. 이 그래프를 보면 <b>딸기가 사과보다 많아 보이는 까닭</b>은 무엇인가요?',
          visual: {
            type: 'mark-graph',
            orientation: 'vertical',
            symbol: 'circle',
            distorted: 'size',
            title: name + '의 잘못 그린 그래프',
            valLabel: '학생 수',
            maxVal: 7,
            categories: [
              { label: '사과', count: vals[0] },
              { label: '딸기', count: vals[1], bigSymbol: true },
              { label: '포도', count: vals[2] },
              { label: '바나나', count: vals[3] }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '딸기에 ○를 6개 그려 넣었기 때문',
            '사과의 ○를 3개만 그려 넣었기 때문',
            '딸기 학생 수가 실제로 사과보다 많기 때문'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '딸기의 빨간 ○ 개수를 세어 보면 4개뿐이지만, 크기가 너무 커서 사과(5개)보다 더 높이 올라갔어요!',
            '그래프는 모든 항목의 ○ 크기를 똑같이 그려야 공정하게 높낮이를 비교할 수 있어요.'
          ],
          explanation: '딸기의 ○는 4개뿐이지만 크기를 크게 그려 5개인 사과보다 높아 보이게 왜곡되었습니다.',
          parentTip: '‘왜 그래프 기호 크기를 똑같이 그려야 하는가?’를 실제 왜곡 도판으로 체감하는 핵심 개념 진단입니다.'
        };
      }
    },
    {
      id: 'u22_5_v1_repr_survey_to_choice',
      lessonIds: ['2-2-u5-l1', '2-2-u5-l2'],
      level: 1,
      family: 'f_raw_read',
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const pickedNames = rng.shuffle(NAMES).slice(0, 8);
        const cats = ['봄', '여름', '가을'];
        const entries = [
          { name: pickedNames[0], item: '봄' },
          { name: pickedNames[1], item: '봄' },
          { name: pickedNames[2], item: '봄' },
          { name: pickedNames[3], item: '여름' },
          { name: pickedNames[4], item: '여름' },
          { name: pickedNames[5], item: '가을' },
          { name: pickedNames[6], item: '가을' },
          { name: pickedNames[7], item: '가을' }
        ];
        const targetItem = rng.pick(['봄', '가을']);
        const hits = entries.filter(function (e) { return e.item === targetItem; }).map(function (e) { return e.name; });
        const others = entries.filter(function (e) { return e.item !== targetItem; }).map(function (e) { return e.name; });
        const ans = hits.join(', ');
        return {
          fp: 'u22_5_v1_s2c_' + targetItem + '_' + hits.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l1',
          prompt: '태어난 계절 조사 자료를 보고 <b>' + targetItem + '</b>에 태어난 학생 3명을 모두 바르게 모은 것을 고르세요.',
          visual: { type: 'named-survey-grid', title: '태어난 계절 조사 자료', cols: 4, entries: rng.shuffle(entries) },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            [hits[0], hits[1], others[0]].join(', '),
            [hits[0], others[1], others[2]].join(', '),
            [others[0], others[1], others[2]].join(', ')
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['카드에서 ‘' + targetItem + '’이 적힌 학생 이름 3명을 차례대로 찾아보세요.'],
          explanation: targetItem + '에 태어난 학생은 ' + ans + '입니다.',
          parentTip: '교과서 111·113쪽(기준에 따라 학생 이름 분류해 적기) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_5_p1_draw_table_from_raw',
      lessonIds: ['2-2-u5-l1', '2-2-u5-l5'],
      level: 1,
      family: 'f_raw_to_table',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cats = ['강아지', '고양이', '토끼'];
        const counts = [rng.int(3, 5), rng.int(2, 4), rng.int(3, 4)];
        const total = counts[0] + counts[1] + counts[2];
        const pickedNames = rng.shuffle(NAMES).slice(0, total);
        const entries = [];
        let ni = 0;
        cats.forEach(function (c, i) {
          for (let k = 0; k < counts[i]; k++) entries.push({ name: pickedNames[ni++], item: c });
        });
        const ansStr = cats.map(function (c, i) { return c + ' ' + counts[i]; }).join(', ') + ', 합계 ' + total;
        return {
          fp: 'u22_5_p1_dtr_' + counts.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l1',
          paperOnly: true,
          sourceTag: '교과서 111쪽·익힘 70쪽 · PDF 표 완성',
          prompt: '조사 자료를 빠짐없이 세어 아래 <b>빈 표의 학생 수와 합계</b>를 직접 써넣어 완성해 보세요.',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            fullWidth: true,
            items: [
              { label: '좋아하는 동물 조사 자료 (' + total + '명)', visual: { type: 'named-survey-grid', cols: 4, entries: rng.shuffle(entries) } },
              {
                label: '좋아하는 동물별 학생 수 (직접 써넣기)',
                visual: {
                  type: 'data-table',
                  rowHead: '동물',
                  valHead: '학생 수(명)',
                  cols: cats.map(function (c) { return { label: c, val: '' }; }),
                  totalVal: ''
                }
              }
            ]
          },
          inputType: 'paper-draw',
          drawGuide: '※ 위 카드에 연필로 빗금을 그으며 세고, 아래 표의 빈칸과 합계를 채워 보세요.',
          answer: ansStr,
          answerDisplay: ansStr,
          hints: ['세 항목을 모두 더한 합계가 전체 카드 수(' + total + '명)와 같은지 검산해 보세요.'],
          explanation: ansStr + '으로 채우면 바릅니다.',
          scoringCriteria: '항목 3개(' + cats.map(function (c, i) { return c + ' ' + counts[i]; }).join(', ') + ')와 합계 ' + total + ' 모두 정확 시 정답',
          parentTip: '교과서 111쪽 1번·익힘 70쪽 3번(원자료를 직접 세어 표 완성하기) PDF 원형입니다.'
        };
      }
    },
    {
      id: 'u22_5_p1_draw_graph_circle',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l5'],
      level: 1,
      family: 'f_graph_build',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const counts = H.distinctInts(rng, 4, 2, 6);
        const total = counts[0] + counts[1] + counts[2] + counts[3];
        const ansStr = FRUITS.map(function (f, i) { return f + ' ' + counts[i] + '개'; }).join(', ');
        return {
          fp: 'u22_5_p1_dgc_' + counts.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l3',
          paperOnly: true,
          sourceTag: '교과서 116쪽·익힘 75쪽 · PDF 세로 ○ 그래프 그리기',
          prompt: '표를 보고 아래 빈 그래프에 <b>○를 이용하여</b> 학생 수만큼 바르게 그려 나타내 보세요.',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            fullWidth: true,
            items: [
              {
                label: '좋아하는 과일별 학생 수 표',
                visual: {
                  type: 'data-table',
                  rowHead: '과일',
                  valHead: '학생 수(명)',
                  cols: FRUITS.map(function (f, i) { return { label: f, val: counts[i] }; }),
                  totalVal: total
                }
              },
              {
                label: '좋아하는 과일별 학생 수 그래프 (○ 그리기)',
                visual: {
                  type: 'mark-graph',
                  orientation: 'vertical',
                  symbol: 'circle',
                  blank: true,
                  valLabel: '학생 수',
                  maxVal: 7,
                  categories: FRUITS.map(function (f, i) { return { label: f, count: counts[i] }; })
                }
              }
            ]
          },
          inputType: 'paper-draw',
          drawGuide: '※ 맨 아래 1칸부터 위로 빈칸 없이 같은 크기의 ○를 그려 보세요.',
          answer: ansStr,
          answerDisplay: ansStr,
          hints: ['아래칸(1)부터 표의 수만큼 차례대로 같은 크기의 ○를 그려요.'],
          explanation: ansStr + '의 ○를 아래칸부터 차례대로 그리면 바릅니다.',
          scoringCriteria: '4개 항목 모두 아래칸부터 빈칸 없이 정확한 개수(' + ansStr + ')로 ○를 그리면 정답',
          parentTip: '교과서 116쪽·익힘 75쪽 3번·82쪽(표를 보고 세로 ○ 그래프 직접 그리기) PDF 원형입니다.'
        };
      }
    },
    {
      id: 'u22_5_p1_match_trait_order',
      lessonIds: ['2-2-u5-l2', '2-2-u5-l3', '2-2-u5-l4'],
      level: 1,
      family: 'f_trait_compare',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const pairs = [
          { left: '표의 편리한 점', right: '항목별 수와 합계를 바로 알기 쉬움' },
          { left: '그래프의 편리한 점', right: '많고 적음을 한눈에 비교하기 쉬움' },
          { left: '조사 첫 번째 단계', right: '무엇을 조사할지 정하기' },
          { left: '그래프 기호 약속', right: '같은 크기로 빈칸 없이 차례대로' }
        ];
        const leftList = pairs.map(function (p) { return p.left; });
        let rightList = rng.shuffle(pairs.map(function (p) { return p.right; }));
        if (pairs.every(function (p, i) { return rightList[i] === p.right; })) {
          rightList = rightList.slice(1).concat([rightList[0]]);
        }
        const ansStr = pairs.map(function (p) { return p.left + ' - ' + p.right; }).join(', ');
        return {
          fp: 'u22_5_p1_mto',
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          paperOnly: true,
          sourceTag: '단원 핵심 개념 · PDF 선 잇기',
          prompt: '표와 그래프의 핵심 개념을 알맞은 설명끼리 <b>선으로 이어 보세요</b>.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 왼쪽 개념과 오른쪽 설명을 연필로 바르게 이어 보세요.',
          answer: ansStr,
          answerDisplay: ansStr,
          hints: ['표는 수와 합계, 그래프는 많고 적음 비교가 강점이에요.'],
          explanation: ansStr + '로 연결하면 바릅니다.',
          scoringCriteria: '4쌍을 모두 알맞게 선으로 이었으면 정답',
          parentTip: '표·그래프의 장점, 조사 순서, 그래프 기호 약속을 한 번에 정리하는 PDF 활동입니다.'
        };
      }
    },

    /* ==================== Lv.2 변형·오개념·PDF전용 (8종) ==================== */
    {
      id: 'u22_5_v2_misc_baseline_skip_why',
      lessonIds: ['2-2-u5-l3'],
      level: 2,
      family: 'f_graph_design',
      misconception: true,
      misconceptionCode: 'GRAPH_BASELINE_SKIP_DISTORT',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const ans = '포도의 맨 아래 1칸을 비우고 위에서부터 그려 높이가 1칸 높아짐';
        return {
          fp: 'u22_5_v2_bsw',
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l3',
          sourceTag: '★신설 오개념 도판 · 기준선 빈칸 왜곡',
          prompt: H.withJosa(name, '이/가') + ' 사과 4명, 딸기 3명, 포도 4명, 바나나 2명을 그래프로 잘못 그렸습니다. 사과는 4명이고 포도도 4명인데 <b>포도가 5명처럼 높아 보이는 까닭</b>은?',
          visual: {
            type: 'mark-graph',
            orientation: 'vertical',
            symbol: 'circle',
            distorted: 'gap',
            title: name + '의 잘못 그린 그래프',
            valLabel: '학생 수',
            maxVal: 6,
            categories: [
              { label: '사과', count: 4 },
              { label: '딸기', count: 3 },
              { label: '포도', count: 4, skipBottom: true },
              { label: '바나나', count: 2 }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '포도 칸에 ○를 실제로 5개 그려 넣었기 때문',
            '사과 칸의 ○를 3개만 그려 넣었기 때문',
            '그래프는 아무 칸에서나 시작해 그려도 되기 때문'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '포도 칸의 맨 아래 1번 칸이 비어 있는 빨간 점선 상자를 살펴보세요!',
            '포도의 ○는 4개지만 2번 칸부터 쌓아서 눈금 5까지 올라가 버렸어요.'
          ],
          explanation: '맨 아래 기준선(1번 칸)부터 빈칸 없이 그려야 눈금과 개수가 일치합니다. 포도는 1칸을 비워 5명처럼 잘못 보입니다.',
          parentTip: '그래프에서 ‘기준선 정렬(1칸부터 차례대로)’이 왜 필수인지 시각적으로 진단하는 핵심 문항입니다.'
        };
      }
    },
    {
      id: 'u22_5_v2_misc_table_graph_mismatch',
      lessonIds: ['2-2-u5-l2', '2-2-u5-l3'],
      level: 2,
      family: 'f_graph_build',
      misconception: true,
      misconceptionCode: 'TABLE_GRAPH_MISMATCH',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const vals = H.distinctInts(rng, 4, 2, 6);
        const badIdx = rng.int(0, 3);
        const graphVals = vals.slice();
        graphVals[badIdx] = vals[badIdx] < 6 ? vals[badIdx] + 1 : vals[badIdx] - 1;
        const ans = FRUITS[badIdx];
        return {
          fp: 'u22_5_v2_tgm_' + vals.join('_') + '_' + badIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l3',
          prompt: '위 표를 보고 아래 그래프로 옮겨 그렸는데 <b>딱 한 항목의 ○ 개수가 잘못 그려졌습니다</b>. 잘못 그려진 과일은 무엇인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            fullWidth: true,
            items: [
              {
                label: '조사 표',
                visual: {
                  type: 'data-table',
                  rowHead: '과일',
                  valHead: '학생 수(명)',
                  cols: FRUITS.map(function (f, i) { return { label: f, val: vals[i] }; }),
                  totalVal: vals[0] + vals[1] + vals[2] + vals[3]
                }
              },
              {
                label: '옮겨 그린 그래프',
                visual: {
                  type: 'dot-graph',
                  unit: '명',
                  categories: FRUITS.map(function (f, i) { return { label: f, count: graphVals[i] }; })
                }
              }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, FRUITS.filter(function (f) { return f !== ans; })),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '표의 숫자와 그래프의 ○ 개수를 왼쪽부터 하나씩 대조해 보세요.',
            ko.w(ans, '은/는') + ' 표에 ' + vals[badIdx] + '명인데 그래프에는 ' + graphVals[badIdx] + '개예요!'
          ],
          explanation: ko.w(ans, '은/는') + ' 표에서 ' + vals[badIdx] + '명이지만 그래프에는 ○가 ' + graphVals[badIdx] + '개 그려져 있어 틀렸습니다.',
          parentTip: '표와 그래프를 1칸씩 대조해 불일치 오류를 찾아내는 핵심 검증 연습입니다.'
        };
      }
    },
    {
      id: 'u22_5_v2_misc_survey_mismatch',
      lessonIds: ['2-2-u5-l1'],
      level: 2,
      family: 'f_raw_read',
      misconception: true,
      misconceptionCode: 'SURVEY_COUNT_MISMATCH',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const c1 = rng.int(3, 5), c2 = rng.int(2, 4), c3 = rng.int(2, 4);
        const tot = c1 + c2 + c3;
        const items = [];
        for (let i = 0; i < c1; i++) items.push('축구');
        for (let i = 0; i < c2; i++) items.push('피구');
        for (let i = 0; i < c3; i++) items.push('수영');
        const cats = ['축구', '피구', '수영'];
        const realCounts = [c1, c2, c3];
        const badIdx = rng.int(0, 2);
        const tableCounts = realCounts.slice();
        tableCounts[badIdx] = realCounts[badIdx] - 1;
        const wrongTot = tot - 1;
        const ans = cats[badIdx];
        return {
          fp: 'u22_5_v2_sm_' + c1 + '_' + c2 + '_' + c3 + '_' + badIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l1',
          prompt: H.withJosa(name, '이/가') + ' 조사 카드 ' + tot + '장을 세어 표로 정리했는데 합계가 <b>' + wrongTot + '명</b>으로 맞지 않습니다. 1명을 빠뜨려 잘못 센 항목은?',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            fullWidth: true,
            items: [
              { label: '조사 카드 (' + tot + '장)', visual: { type: 'survey-cards', items: rng.shuffle(items) } },
              {
                label: name + '의 표',
                visual: {
                  type: 'data-table',
                  rowHead: '운동',
                  valHead: '학생 수',
                  cols: cats.map(function (c, i) { return { label: c, val: tableCounts[i] }; }),
                  totalVal: wrongTot
                }
              }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, cats.filter(function (c) { return c !== ans; }).concat(['잘못 센 항목이 없다'])),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '카드에서 축구·피구·수영을 각각 다시 세어 표의 숫자와 비교해 보세요.',
            ko.w(ans, '은/는') + ' 실제 ' + realCounts[badIdx] + '장인데 ' + tableCounts[badIdx] + '명으로 1명 빠뜨렸어요.'
          ],
          explanation: ko.w(ans, '이/가') + ' 실제 ' + realCounts[badIdx] + '명인데 ' + tableCounts[badIdx] + '명으로 1명 누락되었습니다.',
          parentTip: '원자료 전체 개수와 표의 합계가 다르면 반드시 누락이나 중복이 있음을 알려 주세요.'
        };
      }
    },
    {
      id: 'u22_5_v2_second_most_graph',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l4'],
      level: 2,
      family: 'f_graph_most',
      patternType: 'blank-shift',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const vals = H.distinctInts(rng, 4, 2, 8);
        const sorted = vals.slice().sort(function (a, b) { return b - a; });
        const secondIdx = vals.indexOf(sorted[1]);
        const ans = FRUITS[secondIdx];
        return {
          fp: 'u22_5_v2_smg_' + vals.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          prompt: '그래프에서 <b>두 번째로 많은</b> 학생이 좋아하는 과일은 무엇인가요?',
          visual: {
            type: 'dot-graph',
            title: '좋아하는 과일',
            unit: '명',
            categories: FRUITS.map(function (f, i) { return { label: f, count: vals[i] }; })
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, FRUITS.filter(function (f) { return f !== ans; })),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '1등은 ' + FRUITS[vals.indexOf(sorted[0])] + '(' + sorted[0] + '명), 2등은 ' + ans + '(' + sorted[1] + '명)이에요.'
          ],
          explanation: '많은 순서대로 2번째인 과일은 ' + ans + '(' + sorted[1] + '명)입니다.',
          parentTip: '그래프의 장점인 한눈에 크기 순위 비교하기를 활용해 2등 항목을 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_5_v2_misc_survey_method_bad',
      lessonIds: ['2-2-u5-l2'],
      level: 2,
      family: 'f_survey_method',
      misconception: true,
      misconceptionCode: 'BAD_SURVEY_METHOD',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 4);
        const ansName = names[0];
        const badOpt = rng.pick([
          '좋아하는 운동을 한 사람당 2가지씩 고르게 하자.',
          '오늘 교실에 먼저 온 친구 5명만 조사하자.'
        ]);
        const clues = rng.shuffle([
          '<b>' + ansName + '</b>: ' + badOpt,
          '<b>' + names[1] + '</b>: 한 사람씩 돌아가며 1가지만 말하게 하자.',
          '<b>' + names[2] + '</b>: 칠판에 이름표를 1장씩 붙이게 하자.',
          '<b>' + names[3] + '</b>: 손을 들어 한 번씩만 세어 보자.'
        ]);
        return {
          fp: 'u22_5_v2_smb_' + (badOpt.indexOf('2가지') >= 0 ? 'dup' : 'miss'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l2',
          prompt: '우리 반 친구들이 좋아하는 운동을 조사하려고 합니다. <b>잘못된 조사 방법</b>을 말한 친구는 누구인가요?',
          visual: { type: 'clue-box', title: '네 친구의 조사 방법', clues: clues },
          inputType: 'choice',
          choices: rng.shuffle(names.slice()),
          answer: ansName,
          answerDisplay: ansName,
          hints: [
            '중복해서 고르거나 일부 친구만 조사하면 우리 반 전체를 정확히 나타낼 수 없어요.'
          ],
          explanation: H.withJosa(ansName, '은/는') + ' “' + badOpt + '”라고 말해 중복이나 누락이 생깁니다.',
          parentTip: '모든 사람이 한 번씩만 참여해야 정확한 조사 자료가 된다는 점을 함께 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_5_p2_draw_graph_horiz',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l5'],
      level: 2,
      family: 'f_graph_orient',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const counts = H.distinctInts(rng, 4, 2, 7);
        const sym = rng.pick(['×', '/']);
        const total = counts[0] + counts[1] + counts[2] + counts[3];
        const ansStr = SPORTS.map(function (s, i) { return s + ' ' + counts[i] + '개'; }).join(', ');
        return {
          fp: 'u22_5_p2_dgh_' + counts.join('_') + '_' + (sym === '×' ? 'x' : 's'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l3',
          paperOnly: true,
          sourceTag: '교과서 117쪽·익힘 75쪽 · PDF 가로 그래프 그리기',
          prompt: '표를 보고 아래 가로 방향 빈 그래프에 <b>' + sym + ' 표시</b>로 학생 수만큼 바르게 그려 나타내 보세요.',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            fullWidth: true,
            items: [
              {
                label: '좋아하는 운동별 학생 수 표',
                visual: {
                  type: 'data-table',
                  rowHead: '운동',
                  valHead: '학생 수(명)',
                  cols: SPORTS.map(function (s, i) { return { label: s, val: counts[i] }; }),
                  totalVal: total
                }
              },
              {
                label: '좋아하는 운동별 학생 수 그래프 (' + sym + ' 그리기)',
                visual: {
                  type: 'mark-graph',
                  orientation: 'horizontal',
                  symbol: sym === '×' ? 'cross' : 'slash',
                  blank: true,
                  catLabel: '운동',
                  valLabel: '학생 수(명)',
                  maxVal: 8,
                  categories: SPORTS.map(function (s, i) { return { label: s, count: counts[i] }; })
                }
              }
            ]
          },
          inputType: 'paper-draw',
          drawGuide: '※ 왼쪽 1번 칸부터 오른쪽으로 빈칸 없이 ' + sym + ' 표시를 그려 보세요.',
          answer: ansStr,
          answerDisplay: ansStr,
          hints: ['왼쪽 첫 칸(1)부터 오른쪽으로 표의 수만큼 차례대로 ' + sym + ' 표시를 그려요.'],
          explanation: ansStr + '의 ' + sym + ' 표시를 왼쪽 칸부터 차례대로 그리면 바릅니다.',
          scoringCriteria: '4개 항목 모두 왼쪽 1칸부터 정확한 개수(' + ansStr + ')로 그리면 정답',
          parentTip: '교과서 117쪽·익힘 75쪽 4번(가로 방향 ×, / 그래프 직접 그리기) PDF 원형입니다.'
        };
      }
    },
    {
      id: 'u22_5_p2_write_tshirt_reason',
      lessonIds: ['2-2-u5-l4'],
      level: 2,
      family: 'f_table_interpret',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const colors = ['빨간색', '주황색', '노란색', '파란색'];
        const counts = H.distinctInts(rng, 4, 2, 9);
        const maxV = Math.max.apply(null, counts);
        const topColor = colors[counts.indexOf(maxV)];
        return {
          fp: 'u22_5_p2_wtr_' + counts.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          paperOnly: true,
          sourceTag: '익힘 77쪽 원형 · PDF 의사결정 서술',
          prompt: '우리 반 티셔츠 색깔 조사 표를 보고 <b>어느 색깔로 정하면 좋을지</b> 쓰고, 그렇게 생각한 <b>까닭</b>을 써 보세요.',
          visual: {
            type: 'data-table',
            title: '원하는 학급 티셔츠 색깔별 학생 수',
            rowHead: '색깔',
            valHead: '학생 수(명)',
            cols: colors.map(function (c, i) { return { label: c, val: counts[i] }; }),
            totalVal: counts[0] + counts[1] + counts[2] + counts[3]
          },
          inputType: 'paper-write',
          needsAnswerBox: true,
          answerPrefix: '정할 색깔:',
          writeLines: 2,
          writeLabel: '그렇게 생각한 까닭',
          answer: topColor,
          answerDisplay: topColor + ' (예시 까닭: ' + maxV + '명으로 가장 많은 학생이 원하기 때문입니다.)',
          hints: ['표에서 가장 많은 학생이 고른 색깔과 그 학생 수를 근거로 적어 보세요.'],
          explanation: ko.w(topColor, '이/가') + ' ' + maxV + '명으로 가장 많으므로 ' + ko.w(topColor, '으로/로') + ' 정하는 것이 좋습니다.',
          scoringCriteria: '가장 많은 색깔(' + topColor + ') 제시 + “가장 많은 학생이 원해서(' + maxV + '명)” 취지 기재 시 정답',
          parentTip: '익힘 77쪽 3번(조사 결과를 근거로 학급 티셔츠 색 정하고 까닭 쓰기) PDF 원형입니다.'
        };
      }
    },
    {
      id: 'u22_5_p2_draw_weather_mark',
      lessonIds: ['2-2-u5-l6'],
      level: 2,
      family: 'f_weather_data',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const startDow = rng.int(0, 6);
        const snowCnt = rng.int(3, 6);
        const rainCnt = rng.int(3, 5);
        const cloudCnt = rng.int(5, 7);
        const sunCnt = 31 - snowCnt - rainCnt - cloudCnt;
        const arr = [];
        for (let i = 0; i < sunCnt; i++) arr.push('sun');
        for (let i = 0; i < cloudCnt; i++) arr.push('cloud');
        for (let i = 0; i < rainCnt; i++) arr.push('rain');
        for (let i = 0; i < snowCnt; i++) arr.push('snow');
        const days = rng.shuffle(arr);
        const snowDays = [];
        days.forEach(function (w, i) { if (w === 'snow') snowDays.push((i + 1) + '일'); });
        return {
          fp: 'u22_5_p2_dwm_' + startDow + '_' + snowDays.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l6',
          paperOnly: true,
          sourceTag: '교과서 124쪽 원형 · PDF 날씨 표시하기',
          prompt: '12월 날씨 달력에서 <b>눈(눈)이 온 날짜에 모두 ○ 표시</b>를 하고, 눈이 온 날은 모두 며칠인지 써 보세요.',
          visual: { type: 'weather-month-grid', month: 12, startDow: startDow, days: days },
          inputType: 'paper-draw',
          needsAnswerBox: true,
          answerUnit: '일',
          drawGuide: '※ 달력에서 ‘눈’ 표시가 있는 날짜에 모두 동그라미(○)를 하고 날수를 세어 써 보세요.',
          answer: String(snowCnt),
          answerDisplay: snowCnt + '일 (' + snowDays.join(', ') + ')',
          hints: ['첫째 줄부터 마지막 줄까지 ‘눈’ 칸을 빠짐없이 찾아 ○를 쳐 보세요.'],
          explanation: '눈이 온 날은 ' + snowDays.join(', ') + '로 모두 ' + snowCnt + '일입니다.',
          scoringCriteria: '눈이 온 날짜(' + snowDays.join(', ') + ') 모두 표시 + 답 ' + snowCnt + '일 기재 시 정답',
          parentTip: '교과서 124쪽 2번(눈이 온 날짜에 모두 표시하고 날수 세기) PDF 원형입니다.'
        };
      }
    }
  ]);
})(window);
