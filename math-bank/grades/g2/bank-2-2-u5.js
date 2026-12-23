/* =========================================================
   grades/g2/bank-2-2-u5.js · 2학년 2학기 5단원 [표와 그래프] 정석 Lv.1~2 (29종)
   - 2022 개정 동아출판 2-2 교과서(106~127쪽) & 수학익힘(69~82쪽) 6개 전 차시 원형
   - 구조화 분리: 정석 Lv.3~4는 bank-2-2-u5-lv34.js, 변형·오개념·PDF전용은 variants/2-2-u5-*.js
   - 선행·표현 금지: 막대그래프·그림그래프·꺾은선그래프 용어, ÷ 기호, UI 버튼 문구 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;
  const H = MathBank.helpers;

  const NAMES = ['슬기', '지아', '수찬', '세미', '재이', '연우', '소희', '지은', '호진', '소민', '시후', '정우', '채원', '서준', '민하', '다윤'];

  const THEMES = [
    { title: '좋아하는 과일', rowHead: '과일', valHead: '학생 수(명)', unit: '명', items: ['사과', '포도', '딸기', '바나나'] },
    { title: '좋아하는 운동', rowHead: '운동', valHead: '학생 수(명)', unit: '명', items: ['축구', '줄넘기', '수영', '태권도'] },
    { title: '좋아하는 동물', rowHead: '동물', valHead: '학생 수(명)', unit: '명', items: ['강아지', '고양이', '토끼', '금붕어'] },
    { title: '태어난 계절', rowHead: '계절', valHead: '학생 수(명)', unit: '명', items: ['봄', '여름', '가을', '겨울'] },
    { title: '좋아하는 전통 놀이', rowHead: '전통 놀이', valHead: '학생 수(명)', unit: '명', items: ['비사치기', '투호', '제기차기', '공기놀이'] },
    { title: '좋아하는 간식', rowHead: '간식', valHead: '학생 수(명)', unit: '명', items: ['떡볶이', '김밥', '피자', '빵'] },
    { title: '좋아하는 곤충', rowHead: '곤충', valHead: '학생 수(명)', unit: '명', items: ['벌', '나비', '무당벌레', '잠자리'] },
    { title: '받고 싶은 생일 선물', rowHead: '선물', valHead: '학생 수(명)', unit: '명', items: ['인형', '로봇', '모자', '그림책'] }
  ];

  function makeDistinctCounts(rng, minVal, maxVal) {
    const pool = [];
    for (let v = minVal; v <= maxVal; v++) pool.push(v);
    return rng.shuffle(pool).slice(0, 4);
  }

  function sumArr(arr) {
    return arr.reduce(function (a, b) { return a + b; }, 0);
  }

  function makePermAccepts(arr, sep) {
    const out = [];
    const sp = sep != null ? sep : ' ';
    function perm(curr, rest) {
      if (rest.length === 0) {
        const j = curr.join(sp);
        if (out.indexOf(j) === -1) out.push(j);
        return;
      }
      for (let i = 0; i < rest.length; i++) {
        perm(curr.concat([rest[i]]), rest.slice(0, i).concat(rest.slice(i + 1)));
      }
    }
    perm([], arr.slice());
    return out;
  }

  function uniqueChoices(rng, correct, candidates) {
    const set = [String(correct)];
    (candidates || []).forEach(function (c) {
      const s = String(c == null ? '' : c).trim();
      if (s && set.indexOf(s) === -1 && set.length < 4) set.push(s);
    });
    return rng.shuffle(set);
  }

  function buildDecWeather(rng) {
    const sunny = rng.int(13, 17);
    const cloudy = rng.int(5, 7);
    const rain = rng.int(3, 5);
    const snow = 31 - sunny - cloudy - rain;
    const arr = [];
    for (let i = 0; i < sunny; i++) arr.push('sun');
    for (let i = 0; i < cloudy; i++) arr.push('cloud');
    for (let i = 0; i < rain; i++) arr.push('rain');
    for (let i = 0; i < snow; i++) arr.push('snow');
    return {
      days: rng.shuffle(arr),
      counts: { sun: sunny, cloud: cloudy, rain: rain, snow: snow },
      startDow: rng.int(0, 6)
    };
  }

  const templates = [
    /* ======================== LV.1 기본·개념 (13종) ======================== */
    {
      id: 'u22_5_lv1_named_survey_who',
      lessonIds: ['2-2-u5-l1', '2-2-u5-l5'],
      level: 1,
      family: 'f_raw_read',
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const pickedNames = rng.shuffle(NAMES).slice(0, 12);
        const entries = pickedNames.map(function (nm) {
          return { name: nm, item: rng.pick(th.items) };
        });
        const target = rng.pick(entries);
        return {
          fp: 'u22_5_nsw_' + th.title + '_' + target.name + '_' + target.item,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l1',
          sourceTag: '교과서 110쪽·익힘 70쪽 · 원자료 읽기',
          prompt: '조사 자료를 보고 <b>' + H.withJosa(target.name, '이/가') + '</b> 고른 항목을 찾으세요.',
          visual: { type: 'named-survey-grid', title: th.title + ' 조사 자료', cols: 4, entries: entries },
          inputType: 'choice',
          choices: rng.shuffle(th.items.slice()),
          answer: target.item,
          answerDisplay: target.item,
          hints: [
            '이름표 카드에서 ‘' + target.name + '’의 이름을 먼저 찾아보세요.',
            target.name + ' 아래에 적힌 항목은 ‘' + target.item + '’이에요.'
          ],
          explanation: '조사 자료에서 ' + target.name + '의 카드를 찾으면 ' + target.item + '입니다.',
          parentTip: '익힘 70쪽 1번 원형입니다. 분류하기 전에 개별 학생의 조사 자료를 정확히 읽는 첫걸음입니다.'
        };
      }
    },
    {
      id: 'u22_5_lv1_tally_raw_count',
      lessonIds: ['2-2-u5-l1', '2-2-u5-l5'],
      level: 1,
      family: 'f_raw_read',
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = [rng.int(2, 5), rng.int(2, 5), rng.int(2, 5), rng.int(2, 5)];
        const raw = [];
        th.items.forEach(function (nm, i) {
          for (let k = 0; k < counts[i]; k++) raw.push(nm);
        });
        const targetIdx = rng.int(0, 3);
        const targetName = th.items[targetIdx];
        const ans = counts[targetIdx];
        return {
          fp: 'u22_5_trc_' + th.title + '_' + targetIdx + '_' + counts.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l1',
          sourceTag: '교과서 110쪽·익힘 70쪽 · 원자료 세기',
          prompt: '우리 반 친구들이 ' + ko.w(th.title, '을/를') + ' 조사한 자료입니다. <b>' + ko.w(targetName, '을/를') + '</b> 고른 학생은 몇 명인가요?',
          visual: { type: 'survey-cards', title: th.title + ' 조사 자료', items: rng.shuffle(raw) },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(ans),
          answerDisplay: ans + '명',
          hints: [
            '카드에서 ‘' + targetName + '’만 첫째 줄부터 하나씩 짚으며 세어 보세요.',
            '모두 ' + ans + '개이므로 ' + ans + '명이에요.'
          ],
          explanation: '조사 자료에서 ' + ko.w(targetName, '을/를') + ' 빠짐없이 세면 ' + ans + '명입니다.',
          parentTip: '원자료를 셀 때는 센 카드에 연필로 빗금을 그으면 중복과 누락을 막을 수 있습니다.'
        };
      }
    },
    {
      id: 'u22_5_lv1_raw_to_table_slot',
      lessonIds: ['2-2-u5-l1', '2-2-u5-l5'],
      level: 1,
      family: 'f_raw_to_table',
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const cats = th.items.slice(0, 3);
        const counts = [rng.int(2, 5), rng.int(2, 5), rng.int(2, 5)];
        const total = sumArr(counts);
        const raw = [];
        cats.forEach(function (nm, i) {
          for (let k = 0; k < counts[i]; k++) raw.push(nm);
        });
        return {
          fp: 'u22_5_r2ts_' + th.title + '_' + counts.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l1',
          sourceTag: '교과서 111쪽 원형 · 표 채우기',
          prompt: '조사 카드를 빠짐없이 세어 <b>각 항목의 학생 수와 합계</b>를 빈칸에 차례로 써넣으세요.',
          visual: { type: 'survey-cards', title: th.title + ' 조사 카드', items: rng.shuffle(raw) },
          inputType: 'multi-slot',
          slots: [
            { id: 'c0', label: cats[0], maxLen: 2 },
            { id: 'c1', label: cats[1], maxLen: 2 },
            { id: 'c2', label: cats[2], maxLen: 2 },
            { id: 'tot', label: '합계', maxLen: 2 }
          ],
          answer: [String(counts[0]), String(counts[1]), String(counts[2]), String(total)],
          answerDisplay: cats.map(function (c, i) { return c + ' ' + counts[i]; }).join(', ') + ', 합계 ' + total,
          hints: [
            '각 항목을 하나씩 세어 적고, 세 수를 모두 더한 값이 전체 카드 수(' + total + '장)와 같은지 검산하세요.'
          ],
          explanation: cats.map(function (c, i) { return c + ' ' + counts[i] + '명'; }).join(', ') + '이고 합계는 ' + total + '명입니다.',
          parentTip: '원자료를 세어 표와 합계로 옮기는 1차시 핵심 원형입니다.'
        };
      }
    },
    {
      id: 'u22_5_lv1_table_total',
      lessonIds: ['2-2-u5-l1', '2-2-u5-l2', '2-2-u5-l6'],
      level: 1,
      family: 'f_table_total',
      drillEligible: true,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 8);
        const total = sumArr(counts);
        return {
          fp: 'u22_5_ttot_' + th.title + '_' + counts.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l1',
          sourceTag: '교과서 111쪽 · 합계 구하기',
          prompt: '표를 보고 조사한 학생은 모두 몇 명인지 <b>합계(□)</b>를 구해 보세요.',
          visual: {
            type: 'data-table',
            title: th.title,
            rowHead: th.rowHead,
            valHead: th.valHead,
            cols: th.items.map(function (lb, i) { return { label: lb, val: counts[i] }; }),
            totalVal: '□'
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(total),
          answerDisplay: total + '명',
          hints: [
            '합계는 네 항목의 학생 수를 모두 더한 수예요.',
            counts.join(' + ') + ' = ' + total + '명이에요.'
          ],
          explanation: counts.join(' + ') + ' = ' + total + '이므로 합계는 ' + total + '명입니다.',
          parentTip: '네 수를 더할 때 합이 10이 되는 짝꿍부터 찾아 더하면 실수가 줄어듭니다.'
        };
      }
    },
    {
      id: 'u22_5_lv1_table_read_cmp',
      lessonIds: ['2-2-u5-l1', '2-2-u5-l4', '2-2-u5-l5'],
      level: 1,
      family: 'f_table_interpret',
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 10);
        const askRead = rng.bool();
        if (askRead) {
          const idx = rng.int(0, 3);
          const ans = counts[idx];
          return {
            fp: 'u22_5_trd_' + th.title + '_' + counts.join('-') + '_' + idx,
            lessonId: (ctx && ctx.lessonId) || '2-2-u5-l1',
            sourceTag: '교과서 119쪽 · 표 숫자 읽기',
            prompt: '표를 보고 <b>' + ko.w(th.items[idx], '을/를') + '</b> 선택한 학생은 모두 몇 명인지 구해 보세요.',
            visual: {
              type: 'data-table',
              title: th.title,
              rowHead: th.rowHead,
              valHead: th.valHead,
              cols: th.items.map(function (lb, i) { return { label: lb, val: counts[i] }; }),
              totalVal: sumArr(counts)
            },
            inputType: 'keypad',
            answerUnit: '명',
            answer: String(ans),
            answerDisplay: ans + '명',
            hints: ['표의 윗줄에서 ‘' + th.items[idx] + '’ 칸을 찾고 바로 아래 숫자를 읽어요.'],
            explanation: '표에서 ' + th.items[idx] + ' 아래에 적힌 수는 ' + ans + '이므로 ' + ans + '명입니다.',
            parentTip: '표의 행·열 제목을 정확히 읽어 원하는 항목의 숫자를 찾는 기초 연습입니다.'
          };
        }
        const i1 = rng.int(0, 1), i2 = rng.int(2, 3);
        const isMore = counts[i1] > counts[i2];
        const ans = isMore ? '많습니다' : '적습니다';
        return {
          fp: 'u22_5_tcm_' + th.title + '_' + counts.join('-') + '_' + i1 + '_' + i2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          sourceTag: '익힘 80쪽 · 표 크기 비교',
          prompt: '표를 보고 빈칸에 알맞은 말을 고르세요.<br><span class="prompt-hi"><b>' + ko.w(th.items[i1], '을/를') + '</b> 고른 친구는 <b>' + ko.w(th.items[i2], '을/를') + '</b> 고른 친구보다 ( &nbsp;&nbsp; ).</span>',
          visual: {
            type: 'data-table',
            title: th.title,
            rowHead: th.rowHead,
            valHead: th.valHead,
            cols: th.items.map(function (lb, i) { return { label: lb, val: counts[i] }; }),
            totalVal: sumArr(counts)
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [isMore ? '적습니다' : '많습니다', '똑같습니다', '알 수 없습니다']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            ko.w(th.items[i1], '은/는') + ' ' + counts[i1] + '명, ' + ko.w(th.items[i2], '은/는') + ' ' + counts[i2] + '명이에요.',
            counts[i1] + (isMore ? ' > ' : ' < ') + counts[i2] + '이므로 더 ' + ans + '.'
          ],
          explanation: th.items[i1] + '(' + counts[i1] + '명)은 ' + th.items[i2] + '(' + counts[i2] + '명)보다 ' + ans + '.',
          parentTip: '주어와 비교 대상을 바꾸어 읽지 않도록 두 항목의 수를 먼저 적고 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_5_lv1_why_table_convenient',
      lessonIds: ['2-2-u5-l1'],
      level: 1,
      family: 'f_why_table',
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const th = THEMES[0];
        const counts = [4, 3, 5];
        const cats = th.items.slice(0, 3);
        const raw = [];
        cats.forEach(function (nm, i) {
          for (let k = 0; k < counts[i]; k++) raw.push(nm);
        });
        const ans = '항목별 학생 수와 전체 합계를 한눈에 정확히 알 수 있다';
        return {
          fp: 'u22_5_wtc',
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l1',
          sourceTag: '★개념 특화 · 교과서 111쪽 표의 편리함',
          prompt: '흩어진 조사 자료를 아래처럼 <b>표</b>로 정리했을 때 <b>더 편리한 점</b>으로 알맞은 것은 어느 것인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            fullWidth: true,
            items: [
              { label: '정리 전: 흩어진 조사 자료', visual: { type: 'survey-cards', items: rng.shuffle(raw) } },
              {
                label: '정리 후: 표',
                visual: {
                  type: 'data-table',
                  rowHead: '과일',
                  valHead: '학생 수(명)',
                  cols: cats.map(function (c, i) { return { label: c, val: counts[i] }; }),
                  totalVal: 12
                }
              }
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '누가 어떤 과일을 골랐는지 이름까지 모두 바로 보인다',
            '조사하지 않은 친구의 생각도 알 수 있다',
            '항목별 수를 매번 처음부터 다시 세어야 한다'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '흩어진 카드는 개수를 일일이 세어야 하지만, 표에는 항목별 숫자와 합계가 바로 적혀 있어요!'
          ],
          explanation: '표로 정리하면 항목별 학생 수와 전체 합계를 숫자로 한눈에 정확히 알 수 있어 편리합니다.',
          parentTip: '교과서 111쪽 2번(표로 나타내면 편리한 점 이야기하기) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_5_lv1_survey_order_steps',
      lessonIds: ['2-2-u5-l2'],
      level: 1,
      family: 'f_survey_order',
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const ans = '㉢ → ㉠ → ㉡ → ㉣';
        return {
          fp: 'u22_5_sord_4',
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l2',
          sourceTag: '★개념 특화 · 익힘 72쪽 조사 순서',
          prompt: '자료를 조사하여 표로 나타내는 순서를 바르게 나열한 것을 고르세요.',
          visual: {
            type: 'clue-box',
            title: '조사하여 표로 나타내기 단계',
            clues: [
              '㉠ 조사할 방법을 정해요. &nbsp;&nbsp; ㉡ 자료를 조사해요.',
              '㉢ 무엇을 조사할지 정해요. &nbsp;&nbsp; ㉣ 결과를 표로 나타내요.'
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '㉢ → ㉡ → ㉠ → ㉣',
            '㉠ → ㉢ → ㉡ → ㉣',
            '㉢ → ㉠ → ㉣ → ㉡'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '먼저 주제(㉢)를 정하고, 방법(㉠)을 정한 뒤, 조사(㉡)하여 표(㉣)로 나타내요.'
          ],
          explanation: '무엇을 조사할지 정하기(㉢) → 조사 방법 정하기(㉠) → 자료 조사하기(㉡) → 결과를 표로 나타내기(㉣) 순서입니다.',
          parentTip: '익힘 72쪽 1번 원형입니다. 조사 전에 ‘무엇을’과 ‘어떻게’를 먼저 정하는 절차를 익혀 주세요.'
        };
      }
    },
    {
      id: 'u22_5_lv1_survey_methods',
      lessonIds: ['2-2-u5-l2'],
      level: 1,
      family: 'f_survey_method',
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const scenarios = [
          {
            topic: '좋아하는 과일',
            ans: '한 사람씩 돌아가며 말하게 하고 표시하기',
            wrongs: ['좋아하는 과일을 모두 동시에 소리쳐 말하게 하기', '한 사람당 2번씩 손 들게 하기', '친한 친구 3명에게만 물어보기']
          },
          {
            topic: '태어난 계절',
            ans: '칠판의 계절 칸에 자기 이름표를 1장씩 붙이기',
            wrongs: ['이름표를 3장씩 붙이게 하기', '앞줄에 앉은 친구들만 조사하기', '아무 칸에나 마음대로 붙이기']
          }
        ];
        const sc = rng.pick(scenarios);
        return {
          fp: 'u22_5_smeth_' + sc.topic,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l2',
          sourceTag: '★개념 특화 · 교과서 112쪽 조사 방법',
          prompt: '우리 반 친구들이 <b>' + ko.w(sc.topic, '을/를') + '</b> 조사하려고 합니다. 빠짐과 중복 없이 조사하는 <b>올바른 방법</b>을 고르세요.',
          visual: {
            type: 'clue-box',
            title: '좋은 조사 방법의 조건',
            clues: ['한 사람도 빠뜨리지 않고 모두 참여해요.', '한 사람이 딱 한 번만 고르도록 해요.']
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '빠지는 친구가 있거나 한 사람이 여러 번 고르면 결과가 정확하지 않아요.'
          ],
          explanation: '빠짐과 중복 없이 조사할 수 있는 올바른 방법은 ‘' + sc.ans + '’입니다.',
          parentTip: '교과서 112쪽(손 들기·한 사람씩 말하기·이름표 붙이기) 조사 방법 원형입니다.'
        };
      }
    },
    {
      id: 'u22_5_lv1_graph_order_steps',
      lessonIds: ['2-2-u5-l3'],
      level: 1,
      family: 'f_graph_order',
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const ans = '㉠ → ㉣ → ㉡ → ㉢';
        return {
          fp: 'u22_5_gord_4',
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l3',
          sourceTag: '★개념 특화 · 익힘 75쪽 그래프 순서',
          prompt: '조사한 자료를 ○를 이용하여 그래프로 나타내는 순서를 바르게 나열한 것을 고르세요.',
          visual: {
            type: 'clue-box',
            title: '그래프로 나타내기 단계',
            clues: [
              '㉠ 조사한 자료를 살펴봐요. &nbsp;&nbsp; ㉡ 가로와 세로를 각각 몇 칸으로 할지 정해요.',
              '㉢ 항목별 학생 수를 ○로 표시해요. &nbsp;&nbsp; ㉣ 가로와 세로에 무엇을 쓸지 정해요.'
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '㉠ → ㉡ → ㉣ → ㉢',
            '㉣ → ㉠ → ㉡ → ㉢',
            '㉠ → ㉢ → ㉣ → ㉡'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '자료를 살피고(㉠) → 가로·세로 항목(㉣) → 칸 수(㉡) → ○ 표시(㉢) 순서로 그려요.'
          ],
          explanation: '자료 살펴보기(㉠) → 가로·세로 항목 정하기(㉣) → 칸 수 정하기(㉡) → ○ 표시하기(㉢) 순서입니다.',
          parentTip: '익힘 75쪽 2번 원형입니다. 그래프 틀을 먼저 정한 뒤 마지막에 ○를 그리는 절차를 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_5_lv1_graph_count_vert',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l4'],
      level: 1,
      family: 'f_graph_read',
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 7);
        const targetIdx = rng.int(0, 3);
        const target = th.items[targetIdx];
        const ans = counts[targetIdx];
        return {
          fp: 'u22_5_gcv_' + th.title + '_' + counts.join('-') + '_' + targetIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l3',
          sourceTag: '교과서 116쪽 · 세로 그래프 읽기',
          prompt: '그래프를 보고 <b>' + ko.w(target, '을/를') + '</b> 고른 학생은 몇 명인지 구해 보세요.',
          visual: {
            type: 'dot-graph',
            title: th.title,
            unit: '명',
            maxY: 8,
            categories: th.items.map(function (lb, i) { return { label: lb, count: counts[i] }; })
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(ans),
          answerDisplay: ans + '명',
          hints: [
            '그래프에서 ○ 하나는 학생 1명을 나타내요.',
            target + ' 칸의 ○ 개수나 왼쪽 눈금 숫자를 읽으면 ' + ans + '명이에요.'
          ],
          explanation: '그래프에서 ' + target + ' 칸에 ○가 ' + ans + '개 그려져 있으므로 ' + ans + '명입니다.',
          parentTip: '가장 위쪽 ○의 높이를 왼쪽 눈금 숫자로 따라가며 읽는 연습을 해 주세요.'
        };
      }
    },
    {
      id: 'u22_5_lv1_graph_count_horiz',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l4'],
      level: 1,
      family: 'f_graph_orient',
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 7);
        const sym = rng.pick(['cross', 'slash']);
        const symChar = sym === 'cross' ? '×' : '/';
        const targetIdx = rng.int(0, 3);
        const target = th.items[targetIdx];
        const ans = counts[targetIdx];
        return {
          fp: 'u22_5_gch_' + sym + '_' + th.title + '_' + counts.join('-') + '_' + targetIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l3',
          sourceTag: '교과서 117쪽·익힘 75쪽 · 가로 그래프 읽기',
          prompt: symChar + ' 표시로 나타낸 <b>가로 방향 그래프</b>입니다. <b>' + ko.w(target, '을/를') + '</b> 고른 학생은 몇 명인가요?',
          visual: {
            type: 'mark-graph',
            orientation: 'horizontal',
            symbol: sym,
            title: th.title,
            catLabel: th.rowHead,
            valLabel: th.valHead,
            maxVal: 8,
            categories: th.items.map(function (lb, i) { return { label: lb, count: counts[i] }; })
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(ans),
          answerDisplay: ans + '명',
          hints: [
            '가로 방향 그래프에서는 왼쪽에서 오른쪽으로 ' + symChar + ' 개수를 세거나 아래쪽 숫자를 읽어요.',
            target + ' 줄에는 ' + symChar + ' 표시가 ' + ans + '개 있으므로 ' + ans + '명이에요.'
          ],
          explanation: target + ' 가로줄에 ' + symChar + ' 표시가 ' + ans + '개 그려져 있으므로 ' + ans + '명입니다.',
          parentTip: '교과서 117쪽·익힘 75쪽 4번(가로 방향 ×, / 그래프 읽기) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_5_lv1_graph_most_least',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l5', '2-2-u5-l6'],
      level: 1,
      family: 'f_graph_most',
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 7);
        const askMost = rng.bool();
        let bestIdx = 0;
        for (let i = 1; i < 4; i++) {
          if (askMost ? counts[i] > counts[bestIdx] : counts[i] < counts[bestIdx]) bestIdx = i;
        }
        const ans = th.items[bestIdx];
        return {
          fp: 'u22_5_gml_' + th.title + '_' + counts.join('-') + '_' + (askMost ? 'max' : 'min'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          sourceTag: '교과서 119쪽 · 그래프 최다·최소',
          prompt: '그래프를 보고 학생들이 가장 <b>' + (askMost ? '많이' : '적게') + '</b> 고른 항목을 찾으세요.',
          visual: {
            type: 'dot-graph',
            title: th.title,
            unit: '명',
            maxY: 8,
            categories: th.items.map(function (lb, i) { return { label: lb, count: counts[i] }; })
          },
          inputType: 'choice',
          choices: rng.shuffle(th.items.slice()),
          answer: ans,
          answerDisplay: ans + ' (' + counts[bestIdx] + '명)',
          hints: [
            askMost ? '○가 가장 높이 쌓인 칸을 찾아보세요.' : '○가 가장 낮게 쌓인 칸을 찾아보세요.'
          ],
          explanation: (askMost ? '가장 많은' : '가장 적은') + ' 항목은 ' + counts[bestIdx] + '명인 ' + ans + '입니다.',
          parentTip: '그래프는 ○가 쌓인 높낮이로 가장 많은/적은 항목을 한눈에 비교하기 편리합니다.'
        };
      }
    },
    {
      id: 'u22_5_lv1_table_vs_graph_trait',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l6'],
      level: 1,
      family: 'f_trait_compare',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const qs = [
          {
            q: '<b>표</b>로 나타내면 가장 편리한 점은 무엇인가요?',
            ans: '항목별 수와 합계를 숫자로 쉽게 알 수 있다',
            wrong: ['○의 개수를 일일이 세어야 한다', '조사한 사람의 이름을 모두 알 수 있다', '합계를 구할 수 없다'],
            exp: '표는 각 항목의 수와 전체 합계가 숫자로 적혀 있어 정확히 알기 편리합니다.'
          },
          {
            q: '<b>그래프(○)</b>로 나타내면 가장 편리한 점은 무엇인가요?',
            ans: '어느 항목이 많고 적은지 한눈에 비교하기 쉽다',
            wrong: ['전체 합계가 맨 끝에 숫자로 적혀 있다', '조사를 하지 않아도 수를 알 수 있다', '모든 항목의 수가 똑같아진다'],
            exp: '그래프는 ○가 쌓인 높낮이로 많고 적음을 한눈에 비교할 수 있어 편리합니다.'
          },
          {
            q: '그래프에 자료의 수를 표시할 때 지켜야 할 약속으로 알맞은 것은?',
            ans: '○, ×, /처럼 같은 크기의 기호로 빈칸 없이 차례대로 그린다',
            wrong: ['항목마다 기호의 크기를 다르게 그린다', '아래칸을 비워 두고 위에서부터 그린다', '기호 대신 긴 문장으로 적는다'],
            exp: '그래프는 크기가 같은 기호로 기준선부터 빈칸 없이 차례대로 나타내야 높낮이를 공정하게 비교할 수 있습니다.'
          }
        ];
        const it = rng.pick(qs);
        return {
          fp: 'u22_5_trait_' + it.q.slice(0, 12),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          sourceTag: '★개념 특화 · 표와 그래프의 특징',
          prompt: it.q,
          inputType: 'choice',
          choices: uniqueChoices(rng, it.ans, it.wrong),
          answer: it.ans,
          answerDisplay: it.ans,
          hints: [
            '표는 정확한 숫자와 합계, 그래프는 높낮이 한눈에 비교라는 핵심 특징을 떠올려 보세요.'
          ],
          explanation: it.exp,
          parentTip: '표와 그래프의 장점을 아이가 자기 말로 설명해 보게 하면 개념이 확실히 자리 잡습니다.'
        };
      }
    },

    /* ======================== LV.2 핵심 유형 (16종) ======================== */
    {
      id: 'u22_5_lv2_table_blank',
      lessonIds: ['2-2-u5-l1', '2-2-u5-l2', '2-2-u5-l6'],
      level: 2,
      family: 'f_table_blank',
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const useTimetable = rng.chance(0.35);
        if (useTimetable) {
          const days = ['월요일', '화요일', '수요일', '목요일', '금요일'];
          const counts = [rng.int(4, 5), rng.int(4, 5), rng.int(4, 5), rng.int(4, 5), rng.int(4, 5)];
          const hideIdx = rng.int(0, 4);
          const total = sumArr(counts);
          const ans = counts[hideIdx];
          return {
            fp: 'u22_5_tblk_tm_' + counts.join('-') + '_' + hideIdx,
            lessonId: (ctx && ctx.lessonId) || '2-2-u5-l2',
            sourceTag: '익힘 73쪽 원형 · 시간표 빈칸',
            prompt: '일주일 시간표의 요일별 수업 수 표입니다. 합계가 <b>' + total + '회</b>일 때 <b>' + days[hideIdx] + '</b>(□) 수업은 몇 회인가요?',
            visual: {
              type: 'data-table',
              title: '우리 반 요일별 수업 수',
              rowHead: '요일',
              valHead: '수업 수(회)',
              cols: days.map(function (d, i) { return { label: d, val: i === hideIdx ? '□' : counts[i] }; }),
              totalVal: total
            },
            inputType: 'keypad',
            answerUnit: '회',
            answer: String(ans),
            answerDisplay: ans + '회',
            hints: ['나머지 네 요일의 합은 ' + (total - ans) + '회이므로 ' + total + ' − ' + (total - ans) + ' = ' + ans + '회예요.'],
            explanation: '합계 ' + total + '회에서 나머지 네 요일의 합(' + (total - ans) + '회)을 빼면 ' + ans + '회입니다.',
            parentTip: '익힘 73쪽 2번(시간표 요일별 수업 수) 원형입니다.'
          };
        }
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 8);
        const total = sumArr(counts);
        const hideIdx = rng.int(0, 3);
        const hideName = th.items[hideIdx];
        const ans = counts[hideIdx];
        const othersSum = total - ans;
        return {
          fp: 'u22_5_tblk_' + th.title + '_' + counts.join('-') + '_' + hideIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l2',
          sourceTag: '교과서 116쪽·익힘 72쪽 · 표 빈칸 역산',
          prompt: '표를 보고 <b>' + hideName + '</b> 칸(□)에 알맞은 수를 구해 보세요.',
          visual: {
            type: 'data-table',
            title: th.title,
            rowHead: th.rowHead,
            valHead: th.valHead,
            cols: th.items.map(function (lb, i) { return { label: lb, val: i === hideIdx ? '□' : counts[i] }; }),
            totalVal: total
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(ans),
          answerDisplay: ans + '명',
          hints: [
            ko.w(hideName, '을/를') + ' 뺀 나머지 세 항목의 합은 ' + othersSum + '명이에요.',
            total + ' − ' + othersSum + ' = ' + ans + '명이에요.'
          ],
          explanation: '합계 ' + total + '명에서 나머지 세 항목의 합(' + othersSum + '명)을 빼면 ' + ans + '명입니다.',
          parentTip: '‘빈칸 = 합계 − 나머지 항목의 합’ 원리를 자연스럽게 익히는 필수 유형입니다.'
        };
      }
    },
    {
      id: 'u22_5_lv2_table_title_unit',
      lessonIds: ['2-2-u5-l2'],
      level: 2,
      family: 'f_table_meta',
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const cases = [
          {
            desc: '우리 반 친구들이 태어난 계절(봄, 여름, 가을, 겨울)의 학생 수',
            ans: '제목: 태어난 계절별 학생 수 / 단위: 명',
            wrongs: [
              '제목: 태어난 계절별 학생 수 / 단위: 개',
              '제목: 좋아하는 운동별 학생 수 / 단위: 명',
              '제목: 태어난 계절별 날수 / 단위: 일'
            ]
          },
          {
            desc: '모둠별 제기차기 횟수(1모둠, 2모둠, 3모둠, 4모둠)',
            ans: '제목: 모둠별 제기차기 횟수 / 단위: 회',
            wrongs: [
              '제목: 모둠별 제기차기 횟수 / 단위: 명',
              '제목: 모둠별 좋아하는 놀이 / 단위: 회',
              '제목: 모둠별 키의 길이 / 단위: cm'
            ]
          },
          {
            desc: '12월 한 달 동안 맑음·흐림·비·눈이 온 날수',
            ans: '제목: 12월 날씨별 날수 / 단위: 일',
            wrongs: [
              '제목: 12월 날씨별 날수 / 단위: 명',
              '제목: 12월 좋아하는 계절 / 단위: 일',
              '제목: 12월 날씨별 날수 / 단위: 회'
            ]
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u22_5_ttu_' + sc.desc.slice(0, 8),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l2',
          sourceTag: '★개념 특화 · 교과서 113쪽 표 제목·단위',
          prompt: '다음 조사 내용을 표로 만들 때 가장 알맞은 <b>표의 제목과 단위</b>를 고르세요.',
          visual: { type: 'clue-box', title: '조사한 내용', clues: ['<b>' + sc.desc + '</b>'] },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '표의 제목에는 ‘무엇별 무엇의 수’인지가 드러나야 하고, 단위는 학생 수(명)·횟수(회)·날수(일)에 맞게 써야 해요.'
          ],
          explanation: '조사 내용에 정확히 어울리는 제목과 단위는 ‘' + sc.ans + '’입니다.',
          parentTip: '교과서 113쪽 3번(표 제목 짓기)과 단위의 쓰임(명·회·일)을 연결하는 개념 특화 문항입니다.'
        };
      }
    },
    {
      id: 'u22_5_lv2_raw_most_item',
      lessonIds: ['2-2-u5-l1', '2-2-u5-l5'],
      level: 2,
      family: 'f_raw_to_table',
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 5);
        const total = sumArr(counts);
        const pickedNames = rng.shuffle(NAMES).slice(0, total);
        const entries = [];
        let ni = 0;
        th.items.forEach(function (nm, i) {
          for (let k = 0; k < counts[i]; k++) {
            entries.push({ name: pickedNames[ni++], item: nm });
          }
        });
        const maxVal = Math.max.apply(null, counts);
        const ans = th.items[counts.indexOf(maxVal)];
        return {
          fp: 'u22_5_rmost_' + th.title + '_' + counts.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l1',
          sourceTag: '익힘 74·80쪽 원형 · 원자료 최다 항목',
          prompt: '학생별 조사 자료(모두 ' + total + '명)를 빠짐없이 세어 보았을 때 <b>가장 많은</b> 학생이 고른 항목은 무엇인가요?',
          visual: { type: 'named-survey-grid', title: th.title + ' 조사 자료', cols: 4, entries: rng.shuffle(entries) },
          inputType: 'choice',
          choices: rng.shuffle(th.items.slice()),
          answer: ans,
          answerDisplay: ans + ' (' + maxVal + '명)',
          hints: [
            '네 항목의 수를 각각 세어 합이 ' + total + '명이 되는지 확인해 보세요.',
            th.items.map(function (lb, i) { return lb + ' ' + counts[i] + '명'; }).join(', ')
          ],
          explanation: th.items.map(function (lb, i) { return lb + ' ' + counts[i] + '명'; }).join(', ') + '이므로 가장 많은 항목은 ' + ans + '입니다.',
          parentTip: '카드가 섞여 있을 때 눈대중하지 않고 4개 항목을 모두 세어 합계로 검산하는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u22_5_lv2_table_sum_two',
      lessonIds: ['2-2-u5-l1', '2-2-u5-l2', '2-2-u5-l4'],
      level: 2,
      family: 'f_table_interpret',
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 9);
        const idxs = rng.shuffle([0, 1, 2, 3]);
        const i1 = idxs[0], i2 = idxs[1];
        const sum2 = counts[i1] + counts[i2];
        return {
          fp: 'u22_5_sum2_' + th.title + '_' + counts.join('-') + '_' + i1 + '_' + i2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          sourceTag: '익힘 핵심유형 · 두 항목 합',
          prompt: '표를 보고 <b>' + ko.w(th.items[i1], '과/와') + '</b> <b>' + ko.w(th.items[i2], '을/를') + '</b> 고른 학생은 모두 몇 명인가요?',
          visual: {
            type: 'data-table',
            title: th.title,
            rowHead: th.rowHead,
            valHead: th.valHead,
            cols: th.items.map(function (lb, i) { return { label: lb, val: counts[i] }; }),
            totalVal: sumArr(counts)
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(sum2),
          answerDisplay: sum2 + '명',
          hints: [
            ko.w(th.items[i1], '은/는') + ' ' + counts[i1] + '명, ' + ko.w(th.items[i2], '은/는') + ' ' + counts[i2] + '명이에요.',
            counts[i1] + ' + ' + counts[i2] + ' = ' + sum2 + '명이에요.'
          ],
          explanation: counts[i1] + ' + ' + counts[i2] + ' = ' + sum2 + '명입니다.',
          parentTip: '질문에서 묻는 두 항목에 밑줄을 긋고 표에서 숫자를 정확히 옮겨 더하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_5_lv2_graph_grid_height',
      lessonIds: ['2-2-u5-l3'],
      level: 2,
      family: 'f_graph_design',
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const maxVal = rng.int(7, 13);
        const others = makeDistinctCounts(rng, 2, maxVal - 1).slice(0, 3);
        const counts = rng.shuffle([maxVal].concat(others));
        return {
          fp: 'u22_5_ggh_' + th.title + '_' + maxVal + '_' + counts.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l3',
          sourceTag: '★신설 · 익힘 75쪽 그래프 칸 수 설계',
          prompt: '표를 보고 세로 방향 그래프(○ 1개 = 1명)를 그리려고 합니다. 모든 항목의 ○가 넘치지 않게 그리려면 세로 칸은 <b>적어도 몇 칸</b> 있어야 할까요?',
          visual: {
            type: 'data-table',
            title: th.title,
            rowHead: th.rowHead,
            valHead: th.valHead,
            cols: th.items.map(function (lb, i) { return { label: lb, val: counts[i] }; }),
            totalVal: sumArr(counts)
          },
          inputType: 'keypad',
          answerUnit: '칸',
          answer: String(maxVal),
          answerDisplay: maxVal + '칸',
          hints: [
            '가장 많은 학생이 고른 항목의 ○가 모두 들어가야 해요!',
            '표에서 가장 큰 수는 ' + maxVal + '명이므로 세로 칸은 적어도 ' + maxVal + '칸이 필요해요.'
          ],
          explanation: '가장 많은 항목이 ' + maxVal + '명이므로 ○를 모두 그리려면 세로 칸이 적어도 ' + maxVal + '칸 필요합니다.',
          parentTip: '익힘 75쪽 2번(가로·세로를 몇 칸으로 할지 정하기)의 핵심 원리인 ‘최댓값 기준 칸 수 설계’입니다.'
        };
      }
    },
    {
      id: 'u22_5_lv2_graph_diff',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l4'],
      level: 2,
      family: 'f_graph_diff',
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 7);
        const maxVal = Math.max.apply(null, counts);
        const minVal = Math.min.apply(null, counts);
        const maxName = th.items[counts.indexOf(maxVal)];
        const minName = th.items[counts.indexOf(minVal)];
        const diff = maxVal - minVal;
        return {
          fp: 'u22_5_gdiff_' + th.title + '_' + counts.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          sourceTag: '익힘 핵심유형 · 그래프 최다·최소 차',
          prompt: '그래프를 보고 가장 <b>많은</b> 항목과 가장 <b>적은</b> 항목의 학생 수의 <b>차</b>는 몇 명인지 구해 보세요.',
          visual: {
            type: 'dot-graph',
            title: th.title,
            unit: '명',
            maxY: 8,
            categories: th.items.map(function (lb, i) { return { label: lb, count: counts[i] }; })
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(diff),
          answerDisplay: diff + '명',
          hints: [
            '가장 많은 ' + maxName + '(' + maxVal + '명)과 가장 적은 ' + minName + '(' + minVal + '명)을 찾아요.',
            maxVal + ' − ' + minVal + ' = ' + diff + '명 차이예요.'
          ],
          explanation: maxName + '(' + maxVal + '명) − ' + minName + '(' + minVal + '명) = ' + diff + '명입니다.',
          parentTip: '가장 높은 줄과 가장 낮은 줄의 ○ 개수 차이를 눈으로 먼저 비교해 보게 하세요.'
        };
      }
    },
    {
      id: 'u22_5_lv2_graph_total',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l4'],
      level: 2,
      family: 'f_graph_total',
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 7);
        const total = sumArr(counts);
        return {
          fp: 'u22_5_gtot_' + th.title + '_' + counts.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l3',
          sourceTag: '익힘 핵심유형 · 그래프 전체 합계',
          prompt: '그래프를 보고 조사에 참여한 학생은 <b>모두 몇 명</b>인가요?',
          visual: {
            type: 'dot-graph',
            title: th.title,
            unit: '명',
            maxY: 8,
            categories: th.items.map(function (lb, i) { return { label: lb, count: counts[i] }; })
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(total),
          answerDisplay: total + '명',
          hints: [
            '각 항목의 ○ 개수를 먼저 숫자로 적어요: ' + th.items.map(function (lb, i) { return lb + ' ' + counts[i]; }).join(', '),
            counts.join(' + ') + ' = ' + total + '명이에요.'
          ],
          explanation: '각 항목의 학생 수를 모두 더하면 ' + counts.join(' + ') + ' = ' + total + '명입니다.',
          parentTip: '그래프는 표와 달리 합계 칸이 없으므로 각 열의 수를 적어 더하는 습관이 중요합니다.'
        };
      }
    },
    {
      id: 'u22_5_lv2_graph_draw_needed',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l5'],
      level: 2,
      family: 'f_graph_build',
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 3, 8);
        const targetIdx = rng.int(0, 3);
        const targetName = th.items[targetIdx];
        const drawn = rng.int(1, counts[targetIdx] - 1);
        const need = counts[targetIdx] - drawn;
        return {
          fp: 'u22_5_gneed_' + th.title + '_' + counts[targetIdx] + '_' + drawn,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l3',
          sourceTag: '익힘 핵심유형 · 그래프 ○ 추가',
          prompt: '표를 보고 그래프에 ○를 그리고 있습니다. <b>' + targetName + '</b> 칸에 이미 ○를 <b>' + drawn + '개</b> 그렸다면, ○를 <b>몇 개 더</b> 그려야 할까요?',
          visual: {
            type: 'data-table',
            title: th.title,
            rowHead: th.rowHead,
            valHead: th.valHead,
            cols: th.items.map(function (lb, i) { return { label: lb, val: counts[i] }; }),
            totalVal: sumArr(counts)
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(need),
          answerDisplay: need + '개',
          hints: [
            '표에서 ' + targetName + '의 학생 수는 ' + counts[targetIdx] + '명이에요.',
            counts[targetIdx] + ' − ' + drawn + ' = ' + need + '개 더 그려야 해요.'
          ],
          explanation: ko.w(targetName, '은/는') + ' ' + counts[targetIdx] + '명이므로 ' + counts[targetIdx] + ' − ' + drawn + ' = ' + need + '개의 ○를 더 그려야 합니다.',
          parentTip: '표의 숫자와 그래프의 ○ 개수가 1:1로 일치해야 함을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_5_lv2_graph_two_orientations',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l4'],
      level: 2,
      family: 'f_graph_orient',
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const askSame = rng.bool();
        const ans = askSame
          ? '각 항목의 학생 수와 전체 합계는 같다'
          : '그래프를 놓은 방향(세로·가로)과 표시 기호 모양이 다르다';
        const wrongs = askSame
          ? ['표시 기호의 모양이 반드시 같아야 한다', '가장 많은 항목의 이름이 바뀐다', '전체 합계가 서로 달라진다']
          : ['항목별 학생 수가 달라진다', '가장 적은 항목이 바뀐다', '전체 학생 수가 2배가 된다'];
        return {
          fp: 'u22_5_gorient_' + (askSame ? 'S' : 'D'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l3',
          sourceTag: '★개념 특화 · 교과서 117쪽 두 그래프 비교',
          prompt: '같은 조사 표를 보고 가 그래프는 <b>세로 방향(○)</b>, 나 그래프는 <b>가로 방향(×)</b>으로 그렸습니다. 두 그래프에서 <b>' + (askSame ? '같은 점' : '다른 점') + '</b>으로 바른 것은?',
          visual: {
            type: 'clue-box',
            title: '두 그래프 비교',
            clues: ['<b>가 그래프</b>: 아래에서 위로 ○를 쌓아 나타냄', '<b>나 그래프</b>: 왼쪽에서 오른쪽으로 ×를 그려 나타냄']
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, wrongs),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '같은 표에서 옮겨 그렸으므로 자료의 수와 순위는 절대 변하지 않아요!'
          ],
          explanation: askSame
            ? '같은 표를 다른 방향과 기호로 나타내도 각 항목의 학생 수와 합계는 같습니다.'
            : '같은 표를 다른 방향과 기호로 나타내면 방향과 표시 기호 모양만 다릅니다.',
          parentTip: '교과서 117쪽(세로 ○와 가로 ×, / 그래프 비교하기) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_5_lv2_choose_table_or_graph',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l6'],
      level: 2,
      family: 'f_choose_repr',
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const cases = [
          {
            goal: '조사에 참여한 우리 반 전체 학생 수(합계)를 계산하지 않고 바로 알고 싶을 때',
            ans: '표',
            why: '표의 맨 끝 칸에는 전체 합계가 숫자로 바로 적혀 있기 때문이에요.'
          },
          {
            goal: '다섯 모둠 중 어느 모둠의 기록이 가장 높고 낮은지 숫자를 읽지 않고 한눈에 비교하고 싶을 때',
            ans: '그래프',
            why: '그래프는 ○가 쌓인 높낮이만 보아도 많고 적음을 한눈에 비교할 수 있기 때문이에요.'
          },
          {
            goal: '공기놀이를 좋아하는 정확한 학생 수를 숫자로 바로 확인하고 싶을 때',
            ans: '표',
            why: '표에는 항목별 학생 수가 숫자로 직접 적혀 있어 ○를 세지 않아도 바로 알 수 있어요.'
          },
          {
            goal: '항목들을 많은 순서대로 눈으로 빠르게 줄 세워 비교하고 싶을 때',
            ans: '그래프',
            why: '그래프는 쌓인 높낮이 차이를 눈으로 한 번에 볼 수 있어요.'
          }
        ];
        const sc = rng.pick(cases);
        const other = sc.ans === '표' ? '그래프' : '표';
        return {
          fp: 'u22_5_ctog_' + sc.goal.slice(0, 10),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          sourceTag: '★개념 특화 · 목적에 맞는 자료 선택',
          prompt: '다음과 같은 목적일 때 <b>표</b>와 <b>그래프</b> 중 어느 것을 보는 것이 더 편리할까요?',
          visual: { type: 'clue-box', title: '알고 싶은 내용', clues: ['<b>' + sc.goal + '</b>'] },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, [other, '어느 것을 보아도 알 수 없다', '흩어진 조사 카드']),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [sc.why],
          explanation: sc.why + ' 따라서 ‘' + sc.ans + '’가 더 편리합니다.',
          parentTip: '교과서 118~120쪽처럼 질문 목적에 따라 표와 그래프 중 유리한 표현을 스스로 선택하는 힘입니다.'
        };
      }
    },
    {
      id: 'u22_5_lv2_graph_over_all_chip',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l6'],
      level: 2,
      family: 'f_graph_threshold',
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const labels = ['가', '나', '다', '라'];
        const th = rng.pick(THEMES);
        const threshold = rng.pick([4, 5]);
        const hitCount = rng.pick([2, 3]);
        const hiPool = [threshold + 1, threshold + 2, threshold + 3];
        const loPool = [threshold, threshold - 1, threshold - 2];
        const picked = rng.shuffle(
          rng.shuffle(hiPool).slice(0, hitCount).map(function (v) { return { val: v, isOk: true }; })
            .concat(rng.shuffle(loPool).slice(0, 4 - hitCount).map(function (v) { return { val: v, isOk: false }; }))
        );
        const hits = [];
        const cats = picked.map(function (it, i) {
          if (it.isOk) hits.push(labels[i]);
          return { label: labels[i] + '(' + th.items[i] + ')', count: it.val };
        });
        const ans = hits.join(' ');
        return {
          fp: 'u22_5_gochip_' + th.title + '_' + threshold + '_' + picked.map(function (x) { return x.val; }).join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          sourceTag: '교과서 119쪽·익힘 79쪽 · 기준 초과 모두 고르기',
          prompt: '그래프를 보고 <b>' + threshold + '명보다 많은</b> 학생이 고른 항목을 <b>모두</b> 찾아 기호를 고르세요.',
          visual: { type: 'dot-graph', title: th.title, unit: '명', maxY: 9, categories: cats },
          inputType: 'chip-pad',
          chips: labels.slice(),
          chipSeparator: ' ',
          answer: ans,
          acceptAnswers: makePermAccepts(hits, ' '),
          answerDisplay: hits.join(', '),
          hints: [
            threshold + '명보다 많으려면 ○가 ' + (threshold + 1) + '개 이상이어야 해요! (딱 ' + threshold + '명은 제외)',
            threshold + '명보다 많은 항목은 모두 ' + hits.length + '개예요.'
          ],
          explanation: threshold + '명보다 많은 항목은 ' + hits.join(', ') + '입니다.',
          parentTip: '익힘 79쪽 5번 원형입니다. 기준 수(' + threshold + '명)와 똑같은 항목은 제외하도록 경계값을 확인시켜 주세요.'
        };
      }
    },
    {
      id: 'u22_5_lv2_same_count_all_chip',
      lessonIds: ['2-2-u5-l5', '2-2-u5-l6'],
      level: 2,
      family: 'f_same_count',
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const labels = ['가', '나', '다', '라', '마'];
        const items = ['인형', '로봇', '모자', '신발', '그림책'];
        const sameVal = rng.int(3, 5);
        const hitCount = rng.pick([2, 3]);
        const otherVals = rng.shuffle([1, 2, 6, 7, 8]).slice(0, 5 - hitCount);
        const valsData = rng.shuffle(
          Array.from({ length: hitCount }, function () { return { val: sameVal, isOk: true }; })
            .concat(otherVals.map(function (v) { return { val: v, isOk: false }; }))
        );
        const hits = [];
        const cols = valsData.map(function (it, i) {
          if (it.isOk) hits.push(labels[i]);
          return { label: labels[i], val: it.val };
        });
        const listTxt = items.map(function (nm, i) { return '<b>' + labels[i] + '</b> ' + nm; }).join(' · ');
        const total = sumArr(valsData.map(function (x) { return x.val; }));
        const ans = hits.join(' ');
        return {
          fp: 'u22_5_scchip_' + sameVal + '_' + hitCount + '_' + cols.map(function (c) { return c.val; }).join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l5',
          sourceTag: '익힘 81쪽 원형 · 같은 수 모두 고르기',
          prompt: '학생 수가 <b>서로 같은 항목</b>을 <b>모두</b> 찾아 기호를 고르세요.<br>' + listTxt,
          visual: {
            type: 'data-table',
            title: '받고 싶은 생일 선물별 학생 수',
            rowHead: '기호',
            valHead: '학생 수',
            cols: cols,
            totalVal: total
          },
          inputType: 'chip-pad',
          chips: labels.slice(),
          chipSeparator: ' ',
          answer: ans,
          acceptAnswers: makePermAccepts(hits, ' '),
          answerDisplay: hits.join(', ') + ' (각 ' + sameVal + '명)',
          hints: [
            '표에서 똑같은 숫자가 적힌 칸을 찾아보세요!',
            sameVal + '명으로 같은 항목이 모두 ' + hits.length + '개 있어요.'
          ],
          explanation: hits.join(', ') + ko.j(hits[hits.length - 1], '이/가') + ' 모두 ' + sameVal + '명으로 같습니다.',
          parentTip: '익힘 81쪽 4번(같은 수 선물 3가지 찾기) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_5_lv2_table_2blanks_slot',
      lessonIds: ['2-2-u5-l5', '2-2-u5-l6'],
      level: 2,
      family: 'f_table_2blanks',
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const mode = rng.int(0, 1);
        const counts = makeDistinctCounts(rng, 2, 7);
        const diff = rng.pick([1, 2]);
        if (mode === 0) {
          counts[2] = counts[0] + diff;
          const total = sumArr(counts);
          return {
            fp: 'u22_5_t2b0_' + th.title + '_' + counts.join('_'),
            lessonId: (ctx && ctx.lessonId) || '2-2-u5-l5',
            sourceTag: '교과서 원형 · 두 빈칸 표',
            prompt: '단서를 보고 표의 <b>㉠</b>과 <b>㉡(합계)</b>에 알맞은 수를 차례로 써넣으세요.<br>단서: <b>' + ko.w(th.items[2], '은/는') + '</b> ' + th.items[0] + '보다 <b>' + diff + '명 더 많습니다</b>.',
            visual: {
              type: 'data-table',
              title: th.title,
              rowHead: th.rowHead,
              valHead: th.valHead,
              cols: [
                { label: th.items[0], val: counts[0] },
                { label: th.items[1], val: counts[1] },
                { label: th.items[2], val: '㉠' },
                { label: th.items[3], val: counts[3] }
              ],
              totalVal: '㉡'
            },
            inputType: 'multi-slot',
            slots: [
              { id: 'a', label: '㉠(명)', maxLen: 2 },
              { id: 'b', label: '㉡(명)', maxLen: 2 }
            ],
            answer: [String(counts[2]), String(total)],
            answerDisplay: '㉠=' + counts[2] + ', ㉡=' + total,
            hints: [
              '단서로 ㉠ = ' + counts[0] + ' + ' + diff + ' = ' + counts[2] + '명이에요.',
              '네 항목을 모두 더해 합계 ㉡ = ' + total + '명을 구해요.'
            ],
            explanation: '㉠ = ' + counts[2] + '명, ㉡ = ' + counts.join(' + ') + ' = ' + total + '명입니다.',
            parentTip: '조건으로 한 항목을 먼저 구한 뒤 합계까지 채우는 2칸 입력 문제입니다.'
          };
        }
        counts[1] = counts[0] + diff;
        const total = sumArr(counts);
        return {
          fp: 'u22_5_t2b1_' + th.title + '_' + counts.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l5',
          sourceTag: '교과서 원형 · 두 빈칸 표',
          prompt: '단서를 보고 표의 <b>㉠</b>과 <b>㉡</b>에 알맞은 수를 차례로 써넣으세요.<br>단서: <b>' + ko.w(th.items[1], '은/는') + '</b> ' + th.items[0] + '보다 <b>' + diff + '명 더 많습니다</b>.',
          visual: {
            type: 'data-table',
            title: th.title,
            rowHead: th.rowHead,
            valHead: th.valHead,
            cols: [
              { label: th.items[0], val: counts[0] },
              { label: th.items[1], val: '㉠' },
              { label: th.items[2], val: counts[2] },
              { label: th.items[3], val: '㉡' }
            ],
            totalVal: total
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠(명)', maxLen: 2 },
            { id: 'b', label: '㉡(명)', maxLen: 2 }
          ],
          answer: [String(counts[1]), String(counts[3])],
          answerDisplay: '㉠=' + counts[1] + ', ㉡=' + counts[3],
          hints: [
            '단서로 ㉠ = ' + counts[0] + ' + ' + diff + ' = ' + counts[1] + '명을 먼저 구해요.',
            '합계 ' + total + '에서 나머지 세 항목의 합을 빼면 ㉡ = ' + counts[3] + '명이에요.'
          ],
          explanation: '㉠ = ' + counts[1] + '명, ㉡ = ' + total + ' − ' + (counts[0] + counts[1] + counts[2]) + ' = ' + counts[3] + '명입니다.',
          parentTip: '빈칸 2개를 단서 → 합계 역산 순서로 해결하는 연습입니다.'
        };
      }
    },
    {
      id: 'u22_5_lv2_jegi_group_table',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l5'],
      level: 2,
      family: 'f_group_score',
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const groups = ['1모둠', '2모둠', '3모둠', '4모둠', '5모둠'];
        const counts = [rng.int(4, 6), rng.int(2, 4), rng.int(6, 8), rng.int(11, 14), rng.int(7, 9)];
        const total = sumArr(counts);
        const maxVal = Math.max.apply(null, counts);
        const minVal = Math.min.apply(null, counts);
        const diff = maxVal - minVal;
        return {
          fp: 'u22_5_jegi_' + counts.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          sourceTag: '교과서 120쪽 원형 · 모둠별 제기차기',
          prompt: '모둠별 제기차기 횟수 표입니다. 가장 많이 찬 모둠은 가장 적게 찬 모둠보다 몇 회 더 많이 찼나요?',
          visual: {
            type: 'data-table',
            title: '모둠별 제기차기 횟수',
            rowHead: '모둠',
            valHead: '횟수(회)',
            cols: groups.map(function (g, i) { return { label: g, val: counts[i] }; }),
            totalVal: total
          },
          inputType: 'keypad',
          answerUnit: '회',
          answer: String(diff),
          answerDisplay: diff + '회',
          hints: [
            '가장 많이 찬 모둠은 ' + maxVal + '회, 가장 적게 찬 모둠은 ' + minVal + '회예요.',
            maxVal + ' − ' + minVal + ' = ' + diff + '회 더 많이 찼어요.'
          ],
          explanation: '최다(' + maxVal + '회) − 최소(' + minVal + '회) = ' + diff + '회입니다.',
          parentTip: '교과서 120쪽 3번(5개 모둠 제기차기 횟수 표) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_5_lv2_weather_calendar_read',
      lessonIds: ['2-2-u5-l6'],
      level: 2,
      family: 'f_weather_data',
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const dec = buildDecWeather(rng);
        const wNames = { sun: '맑음', cloud: '흐림', rain: '비', snow: '눈' };
        const askDay = rng.bool();
        if (askDay) {
          const targetDay = rng.pick([10, 15, 20, 24, 25, 28]);
          const ans = wNames[dec.days[targetDay - 1]];
          return {
            fp: 'u22_5_wcr_d_' + targetDay + '_' + dec.days[targetDay - 1],
            lessonId: (ctx && ctx.lessonId) || '2-2-u5-l6',
            sourceTag: '교과서 124쪽 원형 · 12월 날씨 달력',
            prompt: '12월 날씨 달력을 보고 <b>12월 ' + targetDay + '일</b>의 날씨를 고르세요.',
            visual: { type: 'weather-month-grid', month: 12, startDow: dec.startDow, days: dec.days },
            inputType: 'choice',
            choices: ['맑음', '흐림', '비', '눈'],
            answer: ans,
            answerDisplay: ans,
            hints: ['달력에서 숫자 ' + targetDay + ' 칸에 적힌 날씨 글자를 범례와 비교해 보세요.'],
            explanation: '달력의 12월 ' + targetDay + '일 칸은 ‘' + ans + '’입니다.',
            parentTip: '교과서 124쪽 1번(12월 24일 날씨 읽기) 원형입니다.'
          };
        }
        const targetKey = rng.pick(['rain', 'snow']);
        const ans = dec.counts[targetKey];
        const tName = wNames[targetKey];
        return {
          fp: 'u22_5_wcr_c_' + targetKey + '_' + ans + '_' + dec.startDow,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l6',
          sourceTag: '교과서 124쪽 원형 · 12월 날씨 세기',
          prompt: '12월 날씨 달력을 보고 12월에 <b>' + ko.w(tName, '이/가') + '</b> 온 날은 모두 며칠인지 고르세요.',
          visual: { type: 'weather-month-grid', month: 12, startDow: dec.startDow, days: dec.days },
          inputType: 'choice',
          choices: H.buildNumChoices(rng, ans, [ans - 1, ans + 1, ans + 2], { min: 1, max: 12, unit: '일' }),
          answer: ans + '일',
          answerDisplay: ans + '일',
          hints: ['달력에서 ‘' + (targetKey === 'rain' ? '비' : '눈') + '’ 표시가 있는 날짜를 첫째 줄부터 세어 보세요.'],
          explanation: '달력에서 ' + ko.w(tName, '이/가') + ' 온 날을 모두 세면 ' + ans + '일입니다.',
          parentTip: '교과서 124쪽 2~3번(달력에서 비·눈 온 날 집계하기) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_5_lv2_weather_calendar_slot',
      lessonIds: ['2-2-u5-l6'],
      level: 2,
      family: 'f_weather_data',
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const weathers = ['맑음', '흐림', '비', '눈'];
        const sunny = rng.int(13, 17);
        const cloudy = rng.int(5, 8);
        const rain = rng.int(3, 5);
        const snow = 31 - sunny - cloudy - rain;
        const vals = [sunny, cloudy, rain, snow];
        const hideIdx = rng.pick([1, 2, 3]);
        const hiddenVal = vals[hideIdx];
        const diff = sunny - hiddenVal;
        return {
          fp: 'u22_5_wcal_' + vals.join('_') + '_' + hideIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l6',
          sourceTag: '교과서 124쪽 · 12월 날씨 표 빈칸',
          prompt: '12월 날씨별 날수 표입니다. <b>㉠</b>에 알맞은 수와 <b>‘맑음’과 ‘' + weathers[hideIdx] + '’ 날수의 차</b>를 차례로 써넣으세요.',
          visual: {
            type: 'data-table',
            title: '12월 날씨별 날수(일)',
            rowHead: '날씨',
            valHead: '날수(일)',
            cols: weathers.map(function (w, i) { return { label: w, val: i === hideIdx ? '㉠' : vals[i] }; }),
            totalVal: 31
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠(일)', maxLen: 2 },
            { id: 'b', label: '차(일)', maxLen: 2 }
          ],
          answer: [String(hiddenVal), String(diff)],
          answerDisplay: '㉠=' + hiddenVal + '일, 차=' + diff + '일',
          hints: [
            '12월은 31일까지 있으므로 ㉠ = 31 − ' + (31 - hiddenVal) + ' = ' + hiddenVal + '일이에요.',
            '맑음(' + sunny + '일) − ' + weathers[hideIdx] + '(' + hiddenVal + '일) = ' + diff + '일이에요.'
          ],
          explanation: '㉠ = ' + hiddenVal + '일이고, 맑음과의 차는 ' + sunny + ' − ' + hiddenVal + ' = ' + diff + '일입니다.',
          parentTip: '4단원(12월 = 31일)과 5단원(표 빈칸 역산)을 연결한 생활 융합 문제입니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-2-u5', templates);
})(window);
