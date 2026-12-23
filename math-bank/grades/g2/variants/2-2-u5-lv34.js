/* =========================================================
   grades/g2/variants/2-2-u5-lv34.js · 2학년 2학기 5단원 [표와 그래프] 변형·오개념·PDF전용 Lv.3~4 (14종)
   - 공용 12종(Lv.3 8 + Lv.4 4) + PDF전용(paperOnly) 2종 (붕어빵 가게 편지 · 선생님께 쪽지 쓰기)
   - 표본 편향·중복 세기·중복 투표 오차·방향 불변·경계값·합산 1등 반례·목표 차이 이동 심화 포함
   - 선행·표현 금지: 막대그래프·그림그래프·꺾은선그래프 용어, ÷ 기호, UI 버튼 문구 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  const FRUITS = ['사과', '딸기', '포도', '바나나'];

  MathBank.helpers.registerVariants('2-2-u5', [
    /* ==================== Lv.3 응용변형·오개념·PDF전용 (10종) ==================== */
    {
      id: 'u22_5_v3_misc_raw_dup_why',
      lessonIds: ['2-2-u5-l1', '2-2-u5-l5'],
      level: 3,
      family: 'f_raw_read',
      misconception: true,
      misconceptionCode: 'RAW_DUP_COUNT_TOTAL_ERR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const realTot = rng.int(16, 22);
        const dup = rng.pick([2, 3]);
        const wrongTot = realTot + dup;
        const ans = '같은 카드를 두 번 세어 표의 합계가 실제보다 ' + dup + '명 더 커짐';
        return {
          fp: 'u22_5_v3_rdw_' + realTot + '_' + dup,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l1',
          sourceTag: '★개념 특화 · 원자료 중복 세기 오차',
          prompt: H.withJosa(name, '이/가') + ' 조사 카드 <b>' + realTot + '장</b>을 세어 표를 만들었는데 표의 합계가 <b>' + wrongTot + '명</b>으로 나왔습니다. 그 까닭으로 가장 알맞은 것은?',
          visual: {
            type: 'clue-box',
            title: '검산 결과 비교',
            clues: ['실제 조사 카드 수: <b>' + realTot + '장</b>', name + '의 표 합계: <b>' + wrongTot + '명</b>']
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '카드를 ' + dup + '장 빠뜨리고 세어 합계가 더 커짐',
            '표를 만들면 합계는 원래 카드 수보다 커짐',
            '항목 이름을 잘못 적어 합계가 바뀜'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '표를 만든 뒤 합계(' + wrongTot + ')가 원래 카드 수(' + realTot + ')보다 ' + dup + '만큼 더 커졌어요.',
            '빠뜨리면 합계가 작아지고, 이미 센 카드를 또 세면(중복) 합계가 커져요!'
          ],
          explanation: '원래 카드보다 합계가 ' + dup + '명 크므로 ' + dup + '장을 중복해서 두 번 센 것입니다.',
          parentTip: '‘합계 > 원자료 수 → 중복 세기’, ‘합계 < 원자료 수 → 누락’의 인과 관계를 짚어 주세요.'
        };
      }
    },
    {
      id: 'u22_5_v3_misc_sample_bias_why',
      lessonIds: ['2-2-u5-l2'],
      level: 3,
      family: 'f_survey_method',
      misconception: true,
      misconceptionCode: 'SURVEY_SAMPLE_BIAS_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const cases = [
          {
            topic: '우리 반 친구들이 가장 좋아하는 운동',
            place: '태권도 학원에 다니는 친구들만 모아',
            ans: '태권도를 좋아하는 친구들 쪽으로 결과가 치우쳐 우리 반 전체를 대표하지 못함'
          },
          {
            topic: '우리 반 친구들이 가장 좋아하는 책 종류',
            place: '만화책 코너에 모여 있는 친구들만 골라',
            ans: '만화책을 좋아하는 친구들 쪽으로 결과가 치우쳐 우리 반 전체를 대표하지 못함'
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u22_5_v3_sbw_' + sc.topic.slice(0, 6),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l2',
          sourceTag: '★신설 오개념 · 조사 대상 치우침(표본 편향)',
          prompt: H.withJosa(name, '이/가') + ' <b>' + ko.w(sc.topic, '을/를') + '</b> 알아보기 위해 <b>' + sc.place + '</b> 조사했습니다. 이 조사 방법이 알맞지 않은 까닭은?',
          visual: {
            type: 'clue-box',
            title: name + '의 조사 계획 점검',
            clues: ['주제: <b>' + sc.topic + '</b>', '대상: <b>' + sc.place + ' 조사</b>']
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.ans, [
            '한 사람당 한 번씩만 물었기 때문에 틀림',
            '표로 나타내지 않고 말로 물었기 때문에 틀림',
            '특정 모임 친구들만 조사해도 전체 결과는 항상 똑같음'
          ]),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '특정 취미를 가진 친구들만 골라 조사하면 그 항목에 표가 몰려 우리 반 전체의 생각과 달라져요!'
          ],
          explanation: '특정 집단만 골라 조사하면 결과가 한쪽으로 치우쳐 전체를 공정하게 대표할 수 없습니다.',
          parentTip: '‘누구를 조사하느냐에 따라 결과가 치우칠 수 있다’는 통계적 대표성 감각을 키우는 문항입니다.'
        };
      }
    },
    {
      id: 'u22_5_v3_misc_double_vote_dir',
      lessonIds: ['2-2-u5-l2', '2-2-u5-l4'],
      level: 3,
      family: 'f_survey_method',
      misconception: true,
      misconceptionCode: 'DOUBLE_VOTE_ERROR_DIR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const totalKids = rng.int(18, 24);
        const dupKids = rng.pick([2, 3, 4]);
        const ans = '실제 학생 수보다 ' + dupKids + '명 더 많게 나온다';
        return {
          fp: 'u22_5_v3_dvdir_' + totalKids + '_' + dupKids,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l2',
          sourceTag: '★개념 특화 · 중복 투표 오차 방향',
          prompt: '우리 반 학생 <b>' + totalKids + '명</b> 모두가 손을 들어 좋아하는 과일을 조사했는데, 그중 <b>' + dupKids + '명이 실수로 2번씩</b> 손을 들었습니다. 표의 합계는 실제 학생 수와 비교해 어떻게 될까요?',
          visual: {
            type: 'clue-box',
            title: '조사 상황',
            clues: ['실제 우리 반 학생: <b>' + totalKids + '명</b>', '2번씩 손을 든 학생: <b>' + dupKids + '명</b> (빠진 학생 없음)']
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '실제 학생 수보다 ' + dupKids + '명 더 적게 나온다',
            '실제 학생 수보다 ' + (dupKids * 2) + '명 더 많게 나온다',
            '실제 학생 수와 똑같이 ' + totalKids + '명이 나온다'
          ]),
          answer: ans,
          answerDisplay: ans + ' (' + (totalKids + dupKids) + '명)',
          hints: [
            '1번씩만 들어야 하는데 ' + dupKids + '명이 1번씩 더 들었으므로 전체 합계가 ' + dupKids + '명만큼 늘어나요.',
            totalKids + ' + ' + dupKids + ' = ' + (totalKids + dupKids) + '명이 돼요.'
          ],
          explanation: dupKids + '명이 1표씩 더 행사했으므로 표의 합계는 실제 학생 수(' + totalKids + '명)보다 ' + dupKids + '명 더 많게 나옵니다.',
          parentTip: '‘2번씩 들었다 = 원래 1번 + 추가 1번’이므로 2배가 아니라 중복 인원수만큼만 합계가 커짐을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u22_5_v3_misc_orient_change_err',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l4'],
      level: 3,
      family: 'f_graph_orient',
      misconception: true,
      misconceptionCode: 'GRAPH_ORIENT_CHANGE_SUM_ERR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const ans = '방향이나 기호가 바뀌어도 같은 자료이므로 각 항목의 수와 순위는 변하지 않음';
        return {
          fp: 'u22_5_v3_oce',
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l3',
          sourceTag: '★개념 특화 · 방향·기호 변경 불변성',
          prompt: H.withJosa(name, '이/가') + ' “세로 ○ 그래프를 <b>가로 / 그래프</b>로 바꾸어 그리면 가장 많은 항목과 전체 합계도 바뀔 거야!”라고 잘못 말했습니다. 틀린 까닭으로 알맞은 것은?',
          visual: {
            type: 'clue-box',
            title: name + '의 생각 점검',
            clues: ['같은 조사 표를 세로(○) → 가로(/)로 바꾸어 그릴 때', name + '의 주장: “가장 많은 항목과 전체 합계도 바뀐다.”']
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '가로 그래프는 항상 세로 그래프보다 합계가 2배 커지기 때문',
            '/ 기호는 ○ 기호보다 작아서 학생 수가 줄어들기 때문',
            '가로 그래프에서는 가장 적은 항목이 1등이 되기 때문'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '표현하는 방향(세로·가로)과 기호(○·×·/)만 달라질 뿐 원래 조사한 자료의 수는 그대로예요!'
          ],
          explanation: '같은 조사 자료를 다른 방향과 기호로 나타내도 각 항목의 수, 합계, 순위는 모두 그대로입니다.',
          parentTip: '교과서 117쪽 연계입니다. 표현 형식이 달라져도 자료의 본질(수·순위)은 불변임을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_5_v3_misc_over_boundary_why',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l6'],
      level: 3,
      family: 'f_graph_threshold',
      misconception: true,
      misconceptionCode: 'OVER_THRESHOLD_INCLUDE_EQ',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const th = rng.pick([4, 5]);
        const vals = [th + 2, th, th + 1, th - 1];
        const ans = '‘' + th + '명보다 많은’에는 딱 ' + th + '명인 딸기가 포함되지 않음';
        return {
          fp: 'u22_5_v3_obw_' + th,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          sourceTag: '★개념 특화 · 경계값 초과(>) 오개념',
          prompt: '그래프에서 <b>' + th + '명보다 많은</b> 학생이 좋아하는 과일을 모두 찾으라는 물음에 ' + H.withJosa(name, '이/가') + ' <b>사과, 딸기, 포도</b>라고 잘못 썼습니다. 틀린 까닭은?',
          visual: {
            type: 'dot-graph',
            title: '좋아하는 과일',
            unit: '명',
            maxY: 8,
            categories: FRUITS.map(function (f, i) { return { label: f, count: vals[i] }; })
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '바나나(' + (th - 1) + '명)를 함께 적지 않았기 때문',
            '사과(' + (th + 2) + '명)는 너무 많아서 빼야 하기 때문',
            '딱 ' + th + '명인 딸기도 ' + th + '명보다 많기 때문'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 답: 사과, 포도)',
          hints: [
            '딸기는 딱 ' + th + '명이에요. ‘' + th + '명보다 많은’은 ' + (th + 1) + '명부터를 뜻해요!'
          ],
          explanation: '딸기는 딱 ' + th + '명이므로 ‘' + th + '명보다 많은’ 항목은 사과와 포도 2가지뿐입니다.',
          parentTip: '‘~보다 많은(초과)’에서 기준 수와 같은 항목을 제외해야 함을 진단하는 문항입니다.'
        };
      }
    },
    {
      id: 'u22_5_v3_new_students_diff',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l6'],
      level: 3,
      family: 'f_transfer_shift',
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const vals = [rng.int(5, 7), rng.int(3, 4), rng.int(2, 3), rng.int(2, 3)];
        const add = (vals[0] - vals[1]) + rng.int(1, 3);
        const newB = vals[1] + add;
        const diff = newB - vals[0];
        const choices = H.buildNumChoices(rng, diff, [vals[0] - vals[1], newB, diff + 1], { min: 1, max: 12, unit: '명' });
        return {
          fp: 'u22_5_v3_nsd_' + vals.join('_') + '_' + add,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          prompt: '그래프 조사에 참여하지 않았던 학생 <b>' + add + '명</b>이 모두 <b>딸기</b>를 골랐습니다. 이제 딸기를 좋아하는 학생은 사과보다 몇 명 더 많아졌나요?',
          visual: {
            type: 'dot-graph',
            title: '좋아하는 과일 (추가 전)',
            unit: '명',
            categories: FRUITS.map(function (f, i) { return { label: f, count: vals[i] }; })
          },
          inputType: 'choice',
          choices: choices,
          answer: diff + '명',
          answerDisplay: diff + '명',
          hints: [
            '원래 딸기 ' + vals[1] + '명에 ' + add + '명이 늘어나면 ' + newB + '명이 돼요.',
            newB + ' − ' + vals[0] + ' = ' + diff + '명 더 많아요!'
          ],
          explanation: '딸기가 ' + vals[1] + ' + ' + add + ' = ' + newB + '명이 되므로 사과(' + vals[0] + '명)보다 ' + diff + '명 더 많습니다.',
          parentTip: '그래프에 ○를 ' + add + '개 더 그려 넣는다고 상상하면 변화를 쉽게 이해할 수 있습니다.'
        };
      }
    },
    {
      id: 'u22_5_v3_weather_calendar_diff',
      lessonIds: ['2-2-u5-l5', '2-2-u5-l6'],
      level: 3,
      family: 'f_weather_data',
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sunny = rng.int(14, 18);
        const cloudy = rng.int(5, 7);
        const rain = rng.int(3, 4);
        const snow = 31 - sunny - cloudy - rain;
        const rainSnow = rain + snow;
        const diff = sunny - rainSnow;
        const choices = H.buildNumChoices(rng, diff, [sunny - rain, sunny - snow, diff + 2], { min: 1, max: 20, unit: '일' });
        return {
          fp: 'u22_5_v3_wcd_' + sunny + '_' + cloudy + '_' + rain + '_' + snow,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l5',
          prompt: '12월 날씨별 날수 표를 보고, <b>맑은 날</b>은 <b>비와 눈이 온 날의 합</b>보다 며칠 더 많은지 고르세요.',
          visual: {
            type: 'data-table',
            title: '12월 날씨별 날수(일)',
            rowHead: '날씨',
            valHead: '날수(일)',
            cols: [
              { label: '맑음', val: sunny },
              { label: '흐림', val: cloudy },
              { label: '비', val: rain },
              { label: '눈', val: snow }
            ],
            totalVal: 31
          },
          inputType: 'choice',
          choices: choices,
          answer: diff + '일',
          answerDisplay: diff + '일',
          hints: [
            '비와 눈이 온 날의 합은 ' + rain + ' + ' + snow + ' = ' + rainSnow + '일이에요.',
            sunny + ' − ' + rainSnow + ' = ' + diff + '일 더 많아요.'
          ],
          explanation: '비와 눈이 온 날은 ' + rainSnow + '일이므로 맑은 날이 ' + sunny + ' − ' + rainSnow + ' = ' + diff + '일 더 많습니다.',
          parentTip: '표에서 필요한 두 항목을 먼저 합친 뒤 기준 항목과 비교하는 2단계 연습입니다.'
        };
      }
    },
    {
      id: 'u22_5_v3_dice20_most_diff',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l5'],
      level: 3,
      family: 'f_group_score',
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const c1 = rng.int(2, 4), c2 = rng.int(2, 4), c3 = rng.int(1, 3), c4 = rng.int(3, 5), c5 = rng.int(2, 3);
        const c6 = 20 - (c1 + c2 + c3 + c4 + c5);
        const counts = [c1, c2, c3, c4, c5, c6];
        const hideIdx = 5;
        const maxV = Math.max.apply(null, counts);
        const minV = Math.min.apply(null, counts);
        const diff = maxV - minV;
        return {
          fp: 'u22_5_v3_d20_' + counts.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          sourceTag: '교과서 121쪽 응용 · 주사위 20번 놀이',
          prompt: '주사위를 <b>모두 20번</b> 굴려 나온 눈의 횟수를 정리한 표입니다. 빈칸(□)을 먼저 구한 뒤 <b>가장 많이 나온 눈</b>과 <b>가장 적게 나온 눈</b>의 횟수 차를 구해 보세요.',
          visual: {
            type: 'data-table',
            title: '주사위 눈이 나온 횟수 (합계 20회)',
            rowHead: '주사위 눈',
            valHead: '횟수(회)',
            cols: ['1', '2', '3', '4', '5', '6'].map(function (lb, i) { return { label: lb, val: i === hideIdx ? '□' : counts[i] }; }),
            totalVal: 20
          },
          inputType: 'keypad',
          answerUnit: '회',
          answer: String(diff),
          answerDisplay: diff + '회 (눈 6: ' + c6 + '회, 최다 ' + maxV + ' − 최소 ' + minV + ')',
          hints: [
            '먼저 눈 6의 횟수(□) = 20 − ' + (20 - c6) + ' = ' + c6 + '회예요.',
            '가장 많이 나온 횟수는 ' + maxV + '회, 가장 적게 나온 횟수는 ' + minV + '회이므로 차는 ' + diff + '회예요.'
          ],
          explanation: '□ = ' + c6 + '회이고 최다(' + maxV + '회) − 최소(' + minV + '회) = ' + diff + '회입니다.',
          parentTip: '교과서 121쪽(주사위 20번 굴려 표와 그래프로 정리하기) 놀이 연계 응용 문항입니다.'
        };
      }
    },
    {
      id: 'u22_5_p3_write_shop_letter',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l5'],
      level: 3,
      family: 'f_recommend_top',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const items = ['팥', '슈크림', '고구마', '초코'];
        const counts = H.distinctInts(rng, 4, 2, 8);
        const maxV = Math.max.apply(null, counts);
        const topName = items[counts.indexOf(maxV)];
        return {
          fp: 'u22_5_p3_wsl_' + counts.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          paperOnly: true,
          sourceTag: '익힘 78쪽 원형 · PDF 가게 주인 편지 쓰기',
          prompt: '좋아하는 붕어빵 그래프를 보고 붕어빵 가게 아저씨께 <b>어떤 붕어빵을 가장 많이 준비하면 좋을지</b>와 <b>그래프로 나타내어 편리한 점</b>을 넣어 짧은 편지를 써 보세요.',
          visual: {
            type: 'mark-graph',
            orientation: 'horizontal',
            symbol: 'slash',
            title: '좋아하는 붕어빵별 학생 수',
            catLabel: '붕어빵',
            valLabel: '학생 수(명)',
            maxVal: 9,
            categories: items.map(function (lb, i) { return { label: lb, count: counts[i] }; })
          },
          inputType: 'paper-write',
          needsAnswerBox: true,
          answerPrefix: '가장 많이 준비할 붕어빵:',
          writeLines: 3,
          writeLabel: '붕어빵 가게 아저씨께 드리는 편지 (추천 까닭 + 그래프의 좋은 점)',
          answer: topName,
          answerDisplay: topName + ' (예시: ' + ko.w(topName, '이/가') + ' ' + maxV + '명으로 가장 많습니다. 그래프로 나타내니 어느 붕어빵이 가장 많은지 한눈에 비교하기 편리합니다.)',
          hints: ['가장 긴 가로줄(' + topName + ' ' + maxV + '명)과 그래프의 장점(한눈에 비교)을 모두 넣어 적어 보세요.'],
          explanation: topName + '(' + maxV + '명)을 가장 많이 준비하도록 추천하고, 그래프로 나타내면 많고 적음을 한눈에 비교하기 편리함을 적으면 됩니다.',
          scoringCriteria: '최다 항목(' + topName + ') 제시 + 그래프의 편리한 점(한눈에 비교) 취지 포함 시 정답',
          parentTip: '익힘 78쪽 6번(붕어빵 가게 주인께 편지 쓰기) PDF 원형입니다.'
        };
      }
    },
    {
      id: 'u22_5_p3_write_note_diary',
      lessonIds: ['2-2-u5-l5', '2-2-u5-l6'],
      level: 3,
      family: 'f_recommend_top',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const games = ['수건돌리기', '의자 앉기', '보물찾기', '빙고 놀이'];
        const counts = H.distinctInts(rng, 4, 2, 8);
        const sorted = [0, 1, 2, 3].sort(function (a, b) { return counts[b] - counts[a]; });
        const top1 = games[sorted[0]], top2 = games[sorted[1]];
        const diff = counts[sorted[0]] - counts[sorted[3]];
        return {
          fp: 'u22_5_p3_wnd_' + counts.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l5',
          paperOnly: true,
          sourceTag: '교과서 123쪽 원형 · PDF 선생님께 쪽지 쓰기',
          prompt: '우리 반 학생들이 원하는 교실 놀이 표를 보고 <b>선생님께 드리는 쪽지</b>를 완성해 보세요. (가장 많은 놀이와 표를 보고 알게 된 점 1가지 이상 포함)',
          visual: {
            type: 'data-table',
            title: '원하는 교실 놀이별 학생 수',
            rowHead: '교실 놀이',
            valHead: '학생 수(명)',
            cols: games.map(function (g, i) { return { label: g, val: counts[i] }; }),
            totalVal: counts[0] + counts[1] + counts[2] + counts[3]
          },
          inputType: 'paper-write',
          needsAnswerBox: true,
          answerPrefix: '가장 많이 원하는 놀이:',
          writeLines: 3,
          writeLabel: '선생님께 드리는 쪽지',
          answer: top1,
          answerDisplay: top1 + ' (예시: 가장 많은 ' + counts[sorted[0]] + '명이 ' + ko.w(top1, '을/를') + ' 원하고, 두 번째는 ' + top2 + '입니다. 가장 많은 놀이와 적은 놀이의 차는 ' + diff + '명입니다.)',
          hints: ['가장 많은 놀이(' + top1 + ')와 함께 전체 합계, 2위 놀이, 최다·최소 차 중 한 가지를 넣어 쪽지를 완성해 보세요.'],
          explanation: '표의 수치와 일치하는 사실(가장 많은 놀이 ' + top1 + ' + 추가 해석 1가지 이상)을 정확히 적으면 됩니다.',
          scoringCriteria: '최다 항목(' + top1 + ') 정확 기재 + 표 수치와 모순 없는 해석 1문장 이상 작성 시 정답',
          parentTip: '교과서 123쪽 2번(선생님께 드리는 쪽지 완성하기) PDF 원형입니다.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (4종) ==================== */
    {
      id: 'u22_5_v4_reclassify_total_invariant',
      lessonIds: ['2-2-u5-l1', '2-2-u5-l6'],
      level: 4,
      family: 'f_total_invariant',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const s0 = rng.int(3, 7), s1 = rng.int(3, 7), s2 = rng.int(3, 7), s3 = rng.int(3, 7);
        const total = s0 + s1 + s2 + s3;
        const a = Math.max(3, Math.min(total - 6, Math.floor(total / 3) + rng.int(-1, 1)));
        const rem = total - a;
        const b = Math.max(3, Math.min(rem - 3, Math.floor(rem / 2) + rng.int(-1, 1)));
        const c = total - a - b;
        return {
          fp: 'u22_5_v4_inv_' + a + '_' + b + '_' + c + '_' + s0 + '_' + s1,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l6',
          sourceTag: '★개념 심화 · 재분류 합계 불변',
          prompt: '우리 반 전체 학생을 좋아하는 과일로 조사했더니 <b>사과 ' + a + '명, 포도 ' + b + '명, 딸기 ' + c + '명</b>이었습니다. <b>같은 학생들</b>을 좋아하는 계절로 다시 조사했을 때, <b>겨울(★)</b>은 몇 명인가요?',
          visual: {
            type: 'data-table',
            title: '좋아하는 계절',
            rowHead: '계절',
            valHead: '학생 수',
            cols: [
              { label: '봄', val: s0 },
              { label: '여름', val: s1 },
              { label: '가을', val: s2 },
              { label: '겨울', val: '★' }
            ],
            totalVal: '□'
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(s3),
          answerDisplay: s3 + '명 (전체 ' + total + '명)',
          hints: [
            '같은 학생들을 다른 주제로 다시 조사해도 전체 학생 수(합계)는 변하지 않아요!',
            '전체 합계 = ' + a + ' + ' + b + ' + ' + c + ' = ' + total + '명이므로 ★ = ' + total + ' − ' + (s0 + s1 + s2) + ' = ' + s3 + '명이에요.'
          ],
          explanation: '전체 학생 수는 ' + total + '명으로 같으므로 ★ = ' + total + ' − ' + (s0 + s1 + s2) + ' = ' + s3 + '명입니다.',
          parentTip: '조사 주제가 바뀌어도 전체 합계가 불변이라는 보존 원리를 활용한 2단계 추론입니다.'
        };
      }
    },
    {
      id: 'u22_5_v4_split_transfer_rank',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l6'],
      level: 4,
      family: 'f_rank_overtake',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const vals = H.distinctInts(rng, 4, 2, 6);
        let add1 = rng.int(2, 4);
        const add2 = rng.int(1, 3);
        let finals = [vals[0] + add1, vals[1] + add2, vals[2], vals[3]];
        let sorted = finals.slice().sort(function (x, y) { return y - x; });
        while (sorted[0] === sorted[1]) {
          add1 += 1;
          finals = [vals[0] + add1, vals[1] + add2, vals[2], vals[3]];
          sorted = finals.slice().sort(function (x, y) { return y - x; });
        }
        const diff = sorted[0] - sorted[1];
        return {
          fp: 'u22_5_v4_str_' + vals.join('_') + '_' + add1 + '_' + add2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l6',
          prompt: '조사한 뒤에 전학생이 와서 <b>사과에 ' + add1 + '명</b>, <b>딸기에 ' + add2 + '명</b>이 더 투표했습니다. 이제 <b>가장 많은 과일</b>과 <b>두 번째로 많은 과일</b>의 학생 수 차는 몇 명인가요?',
          visual: {
            type: 'dot-graph',
            title: '좋아하는 과일 (추가 전)',
            unit: '명',
            maxY: 9,
            categories: FRUITS.map(function (f, i) { return { label: f, count: vals[i] }; })
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(diff),
          answerDisplay: diff + '명',
          hints: [
            '추가 뒤의 수: ' + FRUITS.map(function (f, i) { return f + ' ' + finals[i] + '명'; }).join(', '),
            '1등(' + sorted[0] + '명) − 2등(' + sorted[1] + '명) = ' + diff + '명이에요.'
          ],
          explanation: '추가 후 결과(' + FRUITS.map(function (f, i) { return f + ' ' + finals[i]; }).join(', ') + ')에서 1등(' + sorted[0] + '명) − 2등(' + sorted[1] + '명) = ' + diff + '명입니다.',
          parentTip: '두 항목이 동시에 바뀔 때는 네 항목의 새 숫자를 모두 적어 순위를 다시 매겨 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_5_v4_misc_merge_1st_trap',
      lessonIds: ['2-2-u5-l5', '2-2-u5-l6'],
      level: 4,
      family: 'f_two_class_merge',
      misconception: true,
      misconceptionCode: 'MERGE_CLASS_1ST_FALLACY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        // 1반 1등은 사과(7), 2반은 딸기(8) & 사과(1) → 합치면 사과 8 vs 딸기 12 (딸기가 1등!)
        const cA = [7, 4, 3, 2];
        const cB = [1, 8, 3, 4];
        const ans = '두 반을 합치면 사과 8명, 딸기 12명으로 딸기가 더 많기 때문';
        return {
          fp: 'u22_5_v4_m1t',
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l5',
          sourceTag: '★개념 심화 · 합산 1등 반례 진단',
          prompt: H.withJosa(name, '이/가') + ' 1반 표만 보고 “1반에서 사과가 1등이니까 1반과 2반을 합쳐도 무조건 <b>사과</b>가 1등이야!”라고 잘못 말했습니다. 틀린 까닭은?',
          visual: {
            type: 'info-table',
            headers: ['반', '사과', '딸기', '포도', '바나나'],
            rows: [
              ['1반', cA[0] + '명', cA[1] + '명', cA[2] + '명', cA[3] + '명'],
              ['2반', cB[0] + '명', cB[1] + '명', cB[2] + '명', cB[3] + '명']
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '1반과 2반의 전체 학생 수가 서로 다르기 때문',
            '2반에서는 포도가 가장 많기 때문',
            '두 반을 합쳐도 항상 1반의 1등이 전체 1등이 됨'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '1반과 2반을 과일별로 각각 더해 보세요: 사과 7+1=8명, 딸기 4+8=12명!',
            '부분(1반)의 1등이 전체(1반+2반)의 1등과 다를 수 있어요.'
          ],
          explanation: '사과는 7+1=8명, 딸기는 4+8=12명이므로 두 반을 합치면 딸기가 1등이 되어 1반 1등과 달라집니다.',
          parentTip: '‘부분의 1위가 전체의 1위와 다를 수 있다’는 통계적 집계 반례를 이해하는 사고력 문항입니다.'
        };
      }
    },
    {
      id: 'u22_5_v4_move_target_diff',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l6'],
      level: 4,
      family: 'f_vote_move',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const move = rng.pick([2, 3]);
        const low = rng.int(1, 2);
        const high = low + move * 2 + 2; // move명 옮기면 (high-move) - (low+move) = 2명 차이!
        const c2 = low + 2;
        const c3 = low + 3;
        const counts = [high, low, c2, c3];
        return {
          fp: 'u22_5_v4_mtd_' + high + '_' + low,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l3',
          sourceTag: '★신설 심화 · 목표 차이(2명) 만들기 이동',
          prompt: '그래프에서 <b>사과</b>를 고른 학생 중 몇 명이 <b>딸기</b>로 마음을 바꾸면, 사과가 딸기보다 <b>딱 2명만 더 많아질까요</b>?',
          visual: {
            type: 'dot-graph',
            title: '좋아하는 과일',
            unit: '명',
            maxY: 10,
            categories: FRUITS.map(function (f, i) { return { label: f, count: counts[i] }; })
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(move),
          answerDisplay: move + '명 (사과 ' + (high - move) + '명, 딸기 ' + (low + move) + '명)',
          hints: [
            '처음 사과는 ' + high + '명, 딸기는 ' + low + '명으로 ' + (high - low) + '명 차이예요.',
            '1명이 옮길 때마다 두 항목의 차이가 2명씩 줄어들어요! ' + move + '명이 옮기면 사과 ' + (high - move) + '명, 딸기 ' + (low + move) + '명으로 딱 2명 차이가 돼요.'
          ],
          explanation: move + '명이 사과에서 딸기로 옮기면 사과 ' + (high - move) + '명, 딸기 ' + (low + move) + '명이 되어 차가 딱 2명이 됩니다.',
          parentTip: '‘1명 이동 → 차이 2 감소’ 규칙을 표나 손가락 시뮬레이션으로 확인해 보게 해 주세요.'
        };
      }
    }
  ]);
})(window);
