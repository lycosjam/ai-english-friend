/* =========================================================
   js/variants/2-2-u5-lv34.js · 2학년 2학기 5단원 [표와 그래프] 변형·오개념 Lv.3~4 (5종)
   - 선행 금지: 막대그래프·그림그래프 용어 절대 금지 (표, 그래프, ○만 사용), ÷ 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  const FRUITS = ['사과', '딸기', '포도', '바나나'];

  MathBank.helpers.registerVariants('2-2-u5', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u22_5_v3_table_vs_graph_advantage',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l6'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const askTable = rng.bool();
        const ans = askTable
          ? '각 항목의 수와 전체 합계를 한눈에 숫자로 정확히 알 수 있다'
          : '어느 항목이 가장 많고 적은지 크기를 한눈에 비교하기 쉽다';
        const other = askTable
          ? '어느 항목이 가장 많고 적은지 높이로 한눈에 비교하기 쉽다'
          : '전체 합계가 표 맨 끝에 숫자로 적혀 있어 바로 알 수 있다';
        const choices = H.buildConceptChoices(rng, ans, [
          other,
          '조사하지 않은 과일의 수도 자동으로 알 수 있다',
          '표와 그래프는 장점이 완전히 똑같다'
        ]);
        return {
          fp: 'u22_5_v3_adv_' + (askTable ? 'T' : 'G'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          prompt: '자료를 정리할 때 <b>' + (askTable ? '표' : '그래프') + '</b>로 나타내면 좋은 점으로 가장 알맞은 것은 무엇인가요?',
          visual: {
            type: 'clue-box',
            title: '표와 그래프의 특징 비교',
            clues: ['<b>표</b>: 숫자와 합계가 정리되어 있어요.', '<b>그래프</b>: ○가 쌓인 높이로 많고 적음을 비교해요.']
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '표는 숫자와 합계를 정확히 보기 좋고, 그래프는 많고 적음을 한눈에 비교하기 좋아요.',
            '문제에서는 ' + (askTable ? '표' : '그래프') + '의 장점을 묻고 있어요.',
            '알맞은 설명은 "' + ans + '"이에요.'
          ],
          explanation: (askTable ? '표' : '그래프') + '의 가장 큰 장점은 "' + ans + '"입니다.',
          parentTip: '표와 그래프 각각의 장점을 일상 예시와 함께 비교해 이야기해 보세요.'
        };
      }
    },
    {
      id: 'u22_5_v3_new_students_shift',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l6'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const vals = [rng.int(5, 7), rng.int(3, 4), rng.int(2, 3), rng.int(2, 3)];
        const add = (vals[0] - vals[1]) + rng.int(1, 3);
        const newB = vals[1] + add;
        const diff = newB - vals[0];
        const choices = H.buildNumChoices(rng, diff, [vals[0] - vals[1], newB, diff + 1], { min: 1, max: 12, unit: '명' });
        return {
          fp: 'u22_5_v3_nss_' + vals.join('_') + '_' + add,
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
            '원래 딸기는 ' + vals[1] + '명이었는데 ' + add + '명이 늘어나면 ' + newB + '명이 돼요.',
            '사과는 그대로 ' + vals[0] + '명이에요.',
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
          prompt: '12월 날씨별 날수 표를 보고, <b>맑은 날</b>은 <b>비와 눈이 온 날의 합</b>보다 며칠 더 많은지 구하세요.',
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
            '비와 눈이 온 날을 먼저 더해요: ' + rain + ' + ' + snow + ' = ' + rainSnow + '일',
            '맑은 날(' + sunny + '일) − ' + rainSnow + '일 = ' + diff + '일이에요!'
          ],
          explanation: '비와 눈이 온 날은 ' + rain + ' + ' + snow + ' = ' + rainSnow + '일이므로 맑은 날이 ' + sunny + ' − ' + rainSnow + ' = ' + diff + '일 더 많습니다.',
          parentTip: '표에서 필요한 두 항목을 먼저 합친 뒤 기준 항목과 비교하는 2단계 연습입니다.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u22_5_v4_reclassify_total_invariant',
      lessonIds: ['2-2-u5-l1', '2-2-u5-l6'],
      level: 4,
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
            '같은 학생들을 다른 기준으로 조사해도 전체 학생 수(합계)는 변하지 않아요!',
            '과일 조사 합계: ' + a + ' + ' + b + ' + ' + c + ' = ' + total + '명',
            '겨울(★) = ' + total + ' − (' + s0 + ' + ' + s1 + ' + ' + s2 + ') = ' + s3 + '명이에요!'
          ],
          explanation: '전체 학생 수는 ' + total + '명으로 같으므로 ★ = ' + total + ' − ' + (s0 + s1 + s2) + ' = ' + s3 + '명입니다.',
          parentTip: '기준이 바뀌어도 전체 합계가 불변이라는 원리를 활용한 2단계 추론 문제입니다.'
        };
      }
    },
    {
      id: 'u22_5_v4_split_transfer_rank',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l6'],
      level: 4,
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
            '추가 뒤의 수를 모두 구해요: ' + FRUITS.map(function (f, i) { return f + ' ' + finals[i] + '명'; }).join(', '),
            '가장 많은 수는 ' + sorted[0] + '명, 두 번째는 ' + sorted[1] + '명이에요.',
            sorted[0] + ' − ' + sorted[1] + ' = ' + diff + '명이에요!'
          ],
          explanation: '추가 후 결과(' + FRUITS.map(function (f, i) { return f + ' ' + finals[i]; }).join(', ') + ')에서 1등(' + sorted[0] + '명) − 2등(' + sorted[1] + '명) = ' + diff + '명입니다.',
          parentTip: '두 항목이 동시에 바뀔 때는 네 항목의 새 숫자를 모두 적어 순위를 다시 매겨 보세요.'
        };
      }
    }
  ]);
})(window);
