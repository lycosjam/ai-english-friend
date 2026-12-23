/* =========================================================
   grades/g2/bank-2-2-u5-lv34.js · 2학년 2학기 5단원 [표와 그래프] 정석 Lv.3~4 (21종)
   - 구조화 분리 모듈: Lv.3 응용 12종 + Lv.4 ★심화 9종 (Lv.4 동일 패밀리 최대 2종 상한 준수)
   - 원자료↔표 대조, 순위 역전 가능성, 교차 오염 복원, 주말 날씨 조건 집계, 결석생 범위, 찢어진 그래프 포함
   - 선행·표현 금지: 막대그래프·그림그래프·꺾은선그래프 용어, ÷ 기호, UI 버튼 문구 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;
  const H = MathBank.helpers;

  const THEMES = [
    { title: '좋아하는 과일', rowHead: '과일', valHead: '학생 수(명)', unit: '명', items: ['사과', '포도', '딸기', '바나나'] },
    { title: '좋아하는 운동', rowHead: '운동', valHead: '학생 수(명)', unit: '명', items: ['축구', '줄넘기', '수영', '태권도'] },
    { title: '좋아하는 동물', rowHead: '동물', valHead: '학생 수(명)', unit: '명', items: ['강아지', '고양이', '토끼', '금붕어'] },
    { title: '좋아하는 계절', rowHead: '계절', valHead: '학생 수(명)', unit: '명', items: ['봄', '여름', '가을', '겨울'] },
    { title: '좋아하는 간식', rowHead: '간식', valHead: '학생 수(명)', unit: '명', items: ['떡볶이', '김밥', '피자', '빵'] },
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

  function uniqueChoices(rng, correct, candidates) {
    const set = [String(correct)];
    (candidates || []).forEach(function (c) {
      const s = String(c == null ? '' : c).trim();
      if (s && set.indexOf(s) === -1 && set.length < 4) set.push(s);
    });
    return rng.shuffle(set);
  }

  const templates = [
    /* ======================== LV.3 응용 (12종) ======================== */
    {
      id: 'u22_5_lv3_raw_table_newcomer',
      lessonIds: ['2-2-u5-l1', '2-2-u5-l5'],
      level: 3,
      family: 'f_raw_table_diff',
      layoutWidth: 'full',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const cats = th.items.slice(0, 3);
        const rawCounts = [rng.int(2, 4), rng.int(2, 4), rng.int(2, 4)];
        const addIdx = rng.int(0, 2);
        const tableCounts = rawCounts.slice();
        tableCounts[addIdx] += 1;
        const raw = [];
        cats.forEach(function (nm, i) {
          for (let k = 0; k < rawCounts[i]; k++) raw.push(nm);
        });
        const ans = cats[addIdx];
        const rawTot = sumArr(rawCounts);
        const tabTot = sumArr(tableCounts);
        return {
          fp: 'u22_5_rtn_' + th.title + '_' + rawCounts.join('_') + '_' + addIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l1',
          sourceTag: '★신설 응용 · 원자료↔표 대조 추론',
          prompt: '조사 카드 ' + rawTot + '장에 <b>지각한 학생 1명의 선택</b>을 더해 아래 표(' + tabTot + '명)를 완성했습니다. 지각한 학생이 고른 항목은 무엇인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            fullWidth: true,
            items: [
              { label: '처음 조사 카드 (' + rawTot + '명)', visual: { type: 'survey-cards', items: rng.shuffle(raw) } },
              {
                label: '지각한 학생 1명을 더한 표 (' + tabTot + '명)',
                visual: {
                  type: 'data-table',
                  rowHead: th.rowHead,
                  valHead: th.valHead,
                  cols: cats.map(function (c, i) { return { label: c, val: tableCounts[i] }; }),
                  totalVal: tabTot
                }
              }
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, cats.filter(function (c) { return c !== ans; }).concat(['알 수 없다'])),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '처음 조사 카드의 개수를 항목별로 세어 표의 숫자와 1개씩 비교해 보세요.',
            ko.w(ans, '은/는') + ' 카드에 ' + rawCounts[addIdx] + '장인데 표에는 ' + tableCounts[addIdx] + '명으로 1명 늘어났어요!'
          ],
          explanation: '원자료(' + cats.map(function (c, i) { return c + ' ' + rawCounts[i]; }).join(', ') + ')와 표를 대조하면 ' + ko.w(ans, '이/가') + ' 1명 늘었으므로 지각한 학생이 고른 항목은 ' + ans + '입니다.',
          parentTip: '원자료와 정리된 표를 대조하여 변화된 1명을 역추적하는 자료 검증 사고력 문항입니다.'
        };
      }
    },
    {
      id: 'u22_5_lv3_new_students_rank',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l6'],
      level: 3,
      family: 'f_transfer_shift',
      layoutWidth: 'full',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 7);
        const sorted = [0, 1, 2, 3].sort(function (a, b) { return counts[b] - counts[a]; });
        const first = sorted[0], second = sorted[1];
        const gap = counts[first] - counts[second];
        const add = gap + rng.int(1, 2);
        const newSecond = counts[second] + add;
        const ans = th.items[second];
        return {
          fp: 'u22_5_trans_' + th.title + '_' + counts.join('-') + '_' + add,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l6',
          sourceTag: '응용 · 전학생 추가 순위 변동',
          prompt: '조사한 뒤에 전학생 <b>' + add + '명</b>이 모두 <b>' + ko.w(th.items[second], '을/를') + '</b> 골랐습니다. 전학생을 포함한 뒤 가장 많은 학생이 고른 항목은 무엇인가요?',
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
          answerDisplay: ans + ' (' + newSecond + '명)',
          hints: [
            '원래 1등은 ' + th.items[first] + '(' + counts[first] + '명)이에요.',
            ko.w(th.items[second], '은/는') + ' ' + counts[second] + ' + ' + add + ' = ' + newSecond + '명이 되어 1등이 바뀌어요!'
          ],
          explanation: ko.w(th.items[second], '이/가') + ' ' + counts[second] + ' + ' + add + ' = ' + newSecond + '명이 되어 ' + th.items[first] + '(' + counts[first] + '명)보다 많아집니다.',
          parentTip: '자료가 추가되었을 때 순위가 어떻게 바뀌는지 생각하는 실생활 응용 문항입니다.'
        };
      }
    },
    {
      id: 'u22_5_lv3_rank_flip_possible',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l6'],
      level: 3,
      family: 'f_rank_certainty',
      layoutWidth: 'full',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 7);
        const sorted = [0, 1, 2, 3].sort(function (a, b) { return counts[b] - counts[a]; });
        const top1 = sorted[0], top2 = sorted[1];
        const gap = counts[top1] - counts[top2];
        const canFlip = rng.bool();
        const remain = canFlip ? (gap + rng.pick([1, 2])) : Math.max(1, gap - 1);
        const canActuallyFlip = remain > gap;
        const ans = canActuallyFlip
          ? ('바뀔 수 있다 (남은 ' + remain + '명이 ' + ko.w(th.items[top2], '을/를') + ' 고르면 역전됨)')
          : ('바뀔 수 없다 (남은 ' + remain + '명이 모두 ' + ko.w(th.items[top2], '을/를') + ' 골라도 ' + th.items[top1] + '보다 적음)');
        return {
          fp: 'u22_5_rfp_' + th.title + '_' + counts.join('_') + '_' + remain,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          sourceTag: '★신설 응용 · 순위 역전 가능성 판별',
          prompt: '아직 조사에 참여하지 않은 학생이 <b>' + remain + '명</b> 남아 있습니다. 이 학생들이 참여하면 <b>가장 많은 항목(1등)이 바뀔 수 있는지</b> 바르게 판단한 것은?',
          visual: {
            type: 'dot-graph',
            title: th.title + ' (현재까지 결과)',
            unit: '명',
            maxY: 8,
            categories: th.items.map(function (lb, i) { return { label: lb, count: counts[i] }; })
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            canActuallyFlip
              ? ('바뀔 수 없다 (이미 ' + ko.w(th.items[top1], '이/가') + ' 1등이기 때문)')
              : ('바뀔 수 있다 (남은 ' + remain + '명이 ' + ko.w(th.items[top2], '을/를') + ' 고르면 역전됨)'),
            '바뀔 수 없다 (항목이 4가지라서 순위는 변하지 않음)',
            '바뀔 수 있다 (남은 학생이 1명이라도 있으면 무조건 바뀜)'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '현재 1등 ' + th.items[top1] + '(' + counts[top1] + '명)과 2등 ' + th.items[top2] + '(' + counts[top2] + '명)의 차이는 ' + gap + '명이에요.',
            '남은 ' + remain + '명이 모두 2등을 골랐을 때 ' + (counts[top2] + remain) + '명과 ' + counts[top1] + '명을 비교해 보세요.'
          ],
          explanation: '남은 ' + remain + '명이 모두 2등(' + th.items[top2] + ')을 고르면 ' + (counts[top2] + remain) + '명이 되어 현재 1등(' + counts[top1] + '명)과 비교하면 ' + (canActuallyFlip ? '역전될 수 있습니다.' : '역전될 수 없습니다.'),
          parentTip: '최선의 경우(남은 전원 2등 선택)를 가정해 순위 확정 여부를 따지는 통계적 추론 문항입니다.'
        };
      }
    },
    {
      id: 'u22_5_lv3_cross_missing_restore',
      lessonIds: ['2-2-u5-l5', '2-2-u5-l6'],
      level: 3,
      family: 'f_cross_restore',
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 3, 7);
        const total = sumArr(counts);
        const tableHideIdx = rng.pick([0, 1]);
        const graphTornIdx = rng.pick([2, 3]);
        return {
          fp: 'u22_5_cmr_' + th.title + '_' + counts.join('_') + '_' + tableHideIdx + '_' + graphTornIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l5',
          sourceTag: '★신설 응용 · 표·그래프 교차 복원',
          prompt: '같은 조사 결과를 표와 그래프로 나타냈는데, 표의 <b>㉠</b>과 그래프의 <b>찢어진 항목(' + th.items[graphTornIdx] + ')</b>이 각각 가려졌습니다. 두 자료를 서로 대조하여 빈칸을 채우세요.',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            fullWidth: true,
            items: [
              {
                label: '조사 표',
                visual: {
                  type: 'data-table',
                  rowHead: th.rowHead,
                  valHead: th.valHead,
                  cols: th.items.map(function (lb, i) { return { label: lb, val: i === tableHideIdx ? '㉠' : counts[i] }; }),
                  totalVal: total
                }
              },
              {
                label: '같은 자료의 그래프',
                visual: {
                  type: 'mark-graph',
                  orientation: 'vertical',
                  symbol: 'circle',
                  valLabel: '학생 수',
                  maxVal: 8,
                  tornIdx: graphTornIdx,
                  categories: th.items.map(function (lb, i) { return { label: lb, count: counts[i] }; })
                }
              }
            ]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠(' + th.items[tableHideIdx] + ')', maxLen: 2 },
            { id: 'b', label: th.items[graphTornIdx] + '(○ 개수)', maxLen: 2 }
          ],
          answer: [String(counts[tableHideIdx]), String(counts[graphTornIdx])],
          answerDisplay: '㉠=' + counts[tableHideIdx] + '명, ' + th.items[graphTornIdx] + '=' + counts[graphTornIdx] + '개',
          hints: [
            '표에서 가려진 ㉠(' + th.items[tableHideIdx] + ')은 아래 그래프의 ○ 개수를 세어 바로 알 수 있어요!',
            '그래프에서 찢어진 ' + th.items[graphTornIdx] + '의 ○ 개수는 위 표의 숫자를 읽으면 바로 나와요!'
          ],
          explanation: '그래프에서 ' + th.items[tableHideIdx] + '의 ○는 ' + counts[tableHideIdx] + '개이고, 표에서 ' + ko.w(th.items[graphTornIdx], '은/는') + ' ' + counts[graphTornIdx] + '명입니다.',
          parentTip: '표와 그래프가 같은 자료의 두 표현임을 이해하고 서로 부족한 정보를 교차 보완하는 문제입니다.'
        };
      }
    },
    {
      id: 'u22_5_lv3_graph_check_stmt',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l4'],
      level: 3,
      family: 'f_graph_stmt',
      layoutWidth: 'full',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 7);
        const total = sumArr(counts);
        const maxVal = Math.max.apply(null, counts);
        const minVal = Math.min.apply(null, counts);
        const maxIdx = counts.indexOf(maxVal);
        const minIdx = counts.indexOf(minVal);
        const ans = ko.w(th.items[maxIdx], '이/가') + ' ' + th.items[minIdx] + '보다 ' + (maxVal - minVal) + '명 더 많습니다.';
        return {
          fp: 'u22_5_stmt_' + th.title + '_' + counts.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          sourceTag: '교과서 120쪽 응용 · 그래프 해석',
          prompt: '그래프를 보고 <b>바르게 설명한 것</b>을 고르세요.',
          visual: {
            type: 'dot-graph',
            title: th.title,
            unit: '명',
            maxY: 8,
            categories: th.items.map(function (lb, i) { return { label: lb, count: counts[i] }; })
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '조사한 학생은 모두 ' + (total + 2) + '명입니다.',
            '가장 적게 고른 항목은 ' + th.items[maxIdx] + '입니다.',
            ko.w(th.items[minIdx], '을/를') + ' 고른 학생은 ' + (minVal + 2) + '명입니다.'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '각 항목의 수와 전체 합계(' + total + '명)를 먼저 적어 보기를 하나씩 O/X로 확인해 보세요.'
          ],
          explanation: maxVal + ' − ' + minVal + ' = ' + (maxVal - minVal) + '명이므로 ‘' + ans + '’가 바릅니다.',
          parentTip: '보기를 하나씩 읽으며 그래프와 대조해 O/X를 표시하는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u22_5_lv3_recommend_top2',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l5'],
      level: 3,
      family: 'f_recommend_top',
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const items = ['미끄럼틀', '그네', '회전 무대', '시소'];
        const counts = makeDistinctCounts(rng, 2, 8);
        const sorted = [0, 1, 2, 3].sort(function (a, b) { return counts[b] - counts[a]; });
        const top1 = items[sorted[0]], top2 = items[sorted[1]];
        const ans = '첫째: ' + top1 + ', 둘째: ' + top2;
        return {
          fp: 'u22_5_top2_' + counts.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          sourceTag: '익힘 79쪽 응용 · 1·2순위 제안',
          prompt: '놀이터에 놀이기구를 2가지 설치하려고 합니다. 그래프를 보고 <b>가장 많이 원하는 것</b>과 <b>두 번째로 많이 원하는 것</b>을 차례대로 고른 것은?',
          visual: {
            type: 'dot-graph',
            title: '2학년이 원하는 놀이기구',
            unit: '명',
            maxY: 9,
            categories: items.map(function (lb, i) { return { label: lb, count: counts[i] }; })
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '첫째: ' + top2 + ', 둘째: ' + top1,
            '첫째: ' + top1 + ', 둘째: ' + items[sorted[2]],
            '첫째: ' + items[sorted[2]] + ', 둘째: ' + items[sorted[3]]
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '1위는 ' + top1 + '(' + counts[sorted[0]] + '명), 2위는 ' + top2 + '(' + counts[sorted[1]] + '명)이에요.'
          ],
          explanation: '가장 많은 것은 ' + top1 + '(' + counts[sorted[0]] + '명), 두 번째는 ' + top2 + '(' + counts[sorted[1]] + '명)입니다.',
          parentTip: '익힘 79쪽 6번(선생님께 의견 전하기) 실생활 의사결정 원형입니다.'
        };
      }
    },
    {
      id: 'u22_5_lv3_rank_second_blank',
      lessonIds: ['2-2-u5-l2', '2-2-u5-l4'],
      level: 3,
      family: 'f_table_blank',
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 9);
        const total = sumArr(counts);
        const sorted = [0, 1, 2, 3].sort(function (a, b) { return counts[b] - counts[a]; });
        const secondIdx = sorted[1];
        const hideIdx = sorted[0];
        const ans = th.items[secondIdx];
        return {
          fp: 'u22_5_2nd_' + th.title + '_' + counts.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l2',
          sourceTag: '응용 · 빈칸 채운 뒤 2위 찾기',
          prompt: '표의 빈칸(□)을 먼저 구한 뒤, 학생들이 <b>두 번째로 많이</b> 고른 항목을 찾으세요.',
          visual: {
            type: 'data-table',
            title: th.title,
            rowHead: th.rowHead,
            valHead: th.valHead,
            cols: th.items.map(function (lb, i) { return { label: lb, val: i === hideIdx ? '□' : counts[i] }; }),
            totalVal: total
          },
          inputType: 'choice',
          choices: rng.shuffle(th.items.slice()),
          answer: ans,
          answerDisplay: ans + ' (' + counts[secondIdx] + '명)',
          hints: [
            '먼저 빈칸(' + th.items[hideIdx] + ')을 구하면 ' + total + ' − ' + (total - counts[hideIdx]) + ' = ' + counts[hideIdx] + '명이에요!',
            '네 수를 큰 순서대로 줄 세우면 2등은 ' + ans + '(' + counts[secondIdx] + '명)예요.'
          ],
          explanation: '빈칸은 ' + counts[hideIdx] + '명으로 1등이고, 두 번째로 많은 항목은 ' + ans + '(' + counts[secondIdx] + '명)입니다.',
          parentTip: '빈칸을 채우지 않고 보이는 숫자만으로 2등을 고르지 않도록 주의시켜 주세요.'
        };
      }
    },
    {
      id: 'u22_5_lv3_two_pairs_diff',
      lessonIds: ['2-2-u5-l1', '2-2-u5-l5', '2-2-u5-l6'],
      level: 3,
      family: 'f_pair_compare',
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 8);
        let sumAB = counts[0] + counts[1];
        let sumCD = counts[2] + counts[3];
        if (sumAB === sumCD) {
          const tmp = counts[1]; counts[1] = counts[2]; counts[2] = tmp;
          sumAB = counts[0] + counts[1];
          sumCD = counts[2] + counts[3];
        }
        const diff = Math.abs(sumAB - sumCD);
        const b1 = sumAB > sumCD ? th.items[0] : th.items[2];
        const b2 = sumAB > sumCD ? th.items[1] : th.items[3];
        const s1 = sumAB > sumCD ? th.items[2] : th.items[0];
        const s2 = sumAB > sumCD ? th.items[3] : th.items[1];
        const bigPair = ko.w(b1, '과/와') + ' ' + b2;
        const smlPair = ko.w(s1, '과/와') + ' ' + s2;
        return {
          fp: 'u22_5_paird_' + th.title + '_' + counts.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l5',
          sourceTag: '응용 · 두 묶음 합 비교',
          prompt: '표를 보고 <b>' + bigPair + '</b>' + ko.j(b2, '을/를') + ' 고른 학생 수의 합은 <b>' + smlPair + '</b>' + ko.j(s2, '을/를') + ' 고른 학생 수의 합보다 몇 명 더 많은가요?',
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
          answer: String(diff),
          answerDisplay: diff + '명',
          hints: [
            bigPair + '의 합은 ' + Math.max(sumAB, sumCD) + '명, ' + smlPair + '의 합은 ' + Math.min(sumAB, sumCD) + '명이에요.',
            Math.max(sumAB, sumCD) + ' − ' + Math.min(sumAB, sumCD) + ' = ' + diff + '명 더 많아요.'
          ],
          explanation: Math.max(sumAB, sumCD) + ' − ' + Math.min(sumAB, sumCD) + ' = ' + diff + '명 더 많습니다.',
          parentTip: '각 묶음의 합을 먼저 구해 적은 뒤 빼면 2단계 실수가 사라집니다.'
        };
      }
    },
    {
      id: 'u22_5_lv3_graph_missing_dots',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l5'],
      level: 3,
      family: 'f_graph_build',
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 7);
        const total = sumArr(counts);
        const hideIdx = rng.int(0, 3);
        const ans = counts[hideIdx];
        const partial = counts.map(function (c, i) { return i === hideIdx ? 0 : c; });
        return {
          fp: 'u22_5_gmiss_' + th.title + '_' + counts.join('-') + '_' + hideIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l3',
          sourceTag: '응용 · 미완성 그래프 복원',
          prompt: '우리 반 학생 <b>모두 ' + total + '명</b>을 조사하여 그린 그래프입니다. 아직 그리지 못한 <b>' + th.items[hideIdx] + '</b> 칸에는 ○를 몇 개 그려야 할까요?',
          visual: {
            type: 'dot-graph',
            title: th.title + ' (전체 ' + total + '명)',
            unit: '명',
            maxY: 8,
            categories: th.items.map(function (lb, i) { return { label: lb, count: partial[i] }; })
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: [
            '이미 그려진 세 항목의 ○ 개수를 모두 더하면 ' + (total - ans) + '개예요.',
            total + ' − ' + (total - ans) + ' = ' + ans + '개를 그려야 해요.'
          ],
          explanation: '그려진 ○는 ' + (total - ans) + '개이므로 ' + th.items[hideIdx] + ' 칸에는 ' + total + ' − ' + (total - ans) + ' = ' + ans + '개를 그려야 합니다.',
          parentTip: '표에서 빈칸을 구하는 원리를 그래프에 그대로 확장한 문제입니다.'
        };
      }
    },
    {
      id: 'u22_5_lv3_class_tshirt_diff',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l6'],
      level: 3,
      family: 'f_top_vs_rest',
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const colors = ['빨간색', '주황색', '노란색', '파란색'];
        const topIdx = rng.int(0, 3);
        const oVals = [rng.int(2, 4), rng.int(1, 3), rng.int(2, 3)];
        const others = oVals[0] + oVals[1] + oVals[2];
        const diff = rng.int(2, 6);
        const top = others + diff;
        const total = top + others;
        let oi = 0;
        const cols = colors.map(function (c, i) { return { label: c, val: i === topIdx ? top : oVals[oi++] }; });
        const topName = colors[topIdx];
        return {
          fp: 'u22_5_tshirt_' + topIdx + '_' + top + '_' + oVals.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l6',
          sourceTag: '익힘 77쪽 응용 · 최다 vs 나머지 합',
          prompt: '학급 티셔츠 색깔을 정하기 위해 조사한 표입니다. 가장 많은 학생이 고른 <b>' + ko.w(topName, '을/를') + '</b> 고른 학생은 <b>나머지 세 색깔을 모두 합친 학생 수</b>보다 몇 명 더 많은가요?',
          visual: {
            type: 'data-table',
            title: '학급 티셔츠 색깔 조사',
            rowHead: '색깔',
            valHead: '학생 수(명)',
            cols: cols,
            totalVal: total
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(diff),
          answerDisplay: diff + '명',
          hints: [
            ko.w(topName, '은/는') + ' ' + top + '명, 나머지 세 색깔의 합은 ' + oVals.join(' + ') + ' = ' + others + '명이에요.',
            top + ' − ' + others + ' = ' + diff + '명 더 많아요.'
          ],
          explanation: topName + '(' + top + '명)에서 나머지 세 색깔의 합(' + others + '명)을 빼면 ' + diff + '명 더 많습니다.',
          parentTip: '익힘 77쪽 학급 티셔츠 조사 표를 활용한 다항목 비교 문제입니다.'
        };
      }
    },
    {
      id: 'u22_5_lv3_horiz_graph_2step',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l4', '2-2-u5-l6'],
      level: 3,
      family: 'f_graph_orient',
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const items = ['팥', '슈크림', '고구마', '초코'];
        const counts = makeDistinctCounts(rng, 2, 8);
        const sorted = [0, 1, 2, 3].sort(function (a, b) { return counts[b] - counts[a]; });
        const topIdx = sorted[0];
        const lo1 = sorted[2], lo2 = sorted[3];
        const sumLo = counts[lo1] + counts[lo2];
        const diff = Math.abs(sumLo - counts[topIdx]);
        const isSumBigger = sumLo >= counts[topIdx];
        const pairTxt = ko.w(items[lo1], '과/와') + ' ' + items[lo2];
        return {
          fp: 'u22_5_hg2s_' + counts.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          sourceTag: '익힘 78쪽 응용 · 가로 그래프 2단계',
          prompt: '/ 표시로 나타낸 좋아하는 붕어빵 그래프입니다. <b>' + pairTxt + '</b>' + ko.j(items[lo2], '을/를') + ' 좋아하는 학생 수의 합과 가장 많은 <b>' + items[topIdx] + '</b>의 차는 몇 명인가요?',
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
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(diff),
          answerDisplay: diff + '명',
          hints: [
            pairTxt + '의 합은 ' + counts[lo1] + ' + ' + counts[lo2] + ' = ' + sumLo + '명이에요.',
            ko.w(items[topIdx], '은/는') + ' ' + counts[topIdx] + '명이므로 두 수의 차는 ' + (isSumBigger ? (sumLo + ' − ' + counts[topIdx]) : (counts[topIdx] + ' − ' + sumLo)) + ' = ' + diff + '명이에요.'
          ],
          explanation: pairTxt + '의 합(' + sumLo + '명)과 ' + items[topIdx] + '(' + counts[topIdx] + '명)의 차는 ' + diff + '명입니다.',
          parentTip: '익힘 78쪽 5번 가로 / 그래프에서 2단계 합·차를 계산하는 응용 문항입니다.'
        };
      }
    },
    {
      id: 'u22_5_lv3_weather_weekend_filter',
      lessonIds: ['2-2-u5-l6'],
      level: 3,
      family: 'f_weather_cond',
      layoutWidth: 'full',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const startDow = rng.int(0, 6);
        const days = [];
        for (let d = 0; d < 31; d++) {
          days.push(rng.pick(['sun', 'sun', 'sun', 'cloud', 'rain', 'snow']));
        }
        let weekendSun = 0;
        const hitDays = [];
        for (let day = 1; day <= 31; day++) {
          const dow = (startDow + day - 1) % 7;
          if ((dow === 0 || dow === 6) && days[day - 1] === 'sun') {
            weekendSun += 1;
            hitDays.push(day + '일');
          }
        }
        if (weekendSun === 0) {
          const firstSunDay = ((7 - startDow) % 7) + 1;
          days[firstSunDay - 1] = 'sun';
          weekendSun = 1;
          hitDays.push(firstSunDay + '일');
        }
        return {
          fp: 'u22_5_wwf_' + startDow + '_' + weekendSun + '_' + hitDays.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l6',
          sourceTag: '★신설 응용 · 주말 날씨 조건 분류',
          prompt: '12월 날씨 달력에서 <b>토요일과 일요일(주말) 중에서 맑은 날(맑)</b>은 모두 며칠인가요?',
          visual: { type: 'weather-month-grid', month: 12, startDow: startDow, days: days },
          inputType: 'keypad',
          answerUnit: '일',
          answer: String(weekendSun),
          answerDisplay: weekendSun + '일 (' + hitDays.join(', ') + ')',
          hints: [
            '달력의 맨 왼쪽(일요일) 세로줄과 맨 오른쪽(토요일) 세로줄만 살펴보세요!',
            '그중에서 ‘맑’ 표시가 있는 날짜를 모두 세면 ' + weekendSun + '일이에요.'
          ],
          explanation: '토요일과 일요일 세로줄에서 맑은 날은 ' + hitDays.join(', ') + '로 모두 ' + weekendSun + '일입니다.',
          parentTip: '요일(주말)과 날씨(맑음) 두 가지 조건을 동시에 만족하는 자료만 골라 세는 조건부 분류 사고력 문항입니다.'
        };
      }
    },

    /* ======================== LV.4 ★심화 (9종 · 패밀리 최대 2종) ======================== */
    {
      id: 'u22_5_lv4_absent_max_range',
      lessonIds: ['2-2-u5-l2', '2-2-u5-l6'],
      level: 4,
      family: 'f_absent_range',
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 6);
        const surveyed = sumArr(counts);
        const absent = rng.pick([2, 3, 4]);
        const classTotal = surveyed + absent;
        const targetIdx = rng.int(0, 3);
        const targetName = th.items[targetIdx];
        const maxPossible = counts[targetIdx] + absent;
        return {
          fp: 'u22_5_amr_' + th.title + '_' + counts.join('_') + '_' + absent + '_' + targetIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l2',
          sourceTag: '★신설 심화 · 결석생 최댓값 범위 추론',
          prompt: '우리 반 학생은 모두 <b>' + classTotal + '명</b>이지만, 결석한 친구가 있어 <b>' + surveyed + '명만</b> 조사해 표로 나타냈습니다. 결석한 친구들까지 모두 조사한다면 <b>' + ko.w(targetName, '을/를') + '</b> 고른 학생은 <b>가장 많을 때 몇 명</b>까지 될 수 있나요?',
          visual: {
            type: 'data-table',
            title: th.title + ' (오늘 조사한 학생)',
            rowHead: th.rowHead,
            valHead: th.valHead,
            cols: th.items.map(function (lb, i) { return { label: lb, val: counts[i] }; }),
            totalVal: surveyed
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(maxPossible),
          answerDisplay: maxPossible + '명 (결석 ' + absent + '명 전원 선택 시)',
          hints: [
            '먼저 결석한 학생이 몇 명인지 구해요: ' + classTotal + ' − ' + surveyed + ' = ' + absent + '명!',
            ko.w(targetName, '이/가') + ' 가장 많아지려면 결석한 ' + absent + '명이 모두 ' + ko.w(targetName, '을/를') + ' 골라야 해요.',
            counts[targetIdx] + ' + ' + absent + ' = ' + maxPossible + '명이에요.'
          ],
          explanation: '결석생은 ' + classTotal + ' − ' + surveyed + ' = ' + absent + '명이므로 모두 ' + ko.w(targetName, '을/를') + ' 고를 때 가장 많은 ' + counts[targetIdx] + ' + ' + absent + ' = ' + maxPossible + '명이 됩니다.',
          parentTip: '누락된 표본(결석생)이 결과의 상한선을 어떻게 바꾸는지 추론하는 통계 사고력 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u22_5_lv4_torn_graph_restore',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l6'],
      level: 4,
      family: 'f_torn_graph',
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 3, 7);
        const total = sumArr(counts);
        const tornIdx = rng.int(0, 3);
        const ans = counts[tornIdx];
        const visibleSum = total - ans;
        return {
          fp: 'u22_5_tgr_' + th.title + '_' + counts.join('_') + '_' + tornIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l3',
          sourceTag: '★신설 심화 · 찢어진 그래프 복원',
          prompt: '우리 반 <b>' + total + '명</b>을 조사해 그린 그래프의 한 부분이 찢어졌습니다. 찢어진 <b>' + th.items[tornIdx] + '</b> 칸에는 원래 ○가 모두 몇 개 그려져 있었을까요?',
          visual: {
            type: 'mark-graph',
            orientation: 'vertical',
            symbol: 'circle',
            title: th.title + ' (전체 ' + total + '명)',
            valLabel: '학생 수',
            maxVal: 8,
            tornIdx: tornIdx,
            categories: th.items.map(function (lb, i) { return { label: lb, count: counts[i] }; })
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: [
            '찢어지지 않은 세 항목의 ○ 개수를 모두 더하면 ' + visibleSum + '개예요.',
            '전체 ' + total + '명에서 ' + visibleSum + '명을 빼면 ' + total + ' − ' + visibleSum + ' = ' + ans + '개예요.'
          ],
          explanation: '멀쩡한 세 항목의 합이 ' + visibleSum + '명이므로 찢어진 ' + th.items[tornIdx] + ' 칸의 ○는 ' + total + ' − ' + visibleSum + ' = ' + ans + '개였습니다.',
          parentTip: '찢어진 그래프 위쪽만 가려졌을 때 전체 인원수로 원래 ○ 개수를 복원하는 문제입니다.'
        };
      }
    },
    {
      id: 'u22_5_lv4_clue_restore_sum_diff',
      lessonIds: ['2-2-u5-l2', '2-2-u5-l6'],
      level: 4,
      family: 'f_clue_restore',
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const c0 = rng.int(4, 8);
        const c1 = rng.int(3, 7);
        const c3 = rng.int(2, 6);
        const diff = rng.pick([2, 4]);
        const c2 = c3 + diff;
        const total = c0 + c1 + c2 + c3;
        return {
          fp: 'u22_5_res1_' + th.title + '_' + c0 + '_' + c1 + '_' + c2 + '_' + c3,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l6',
          sourceTag: '★심화 · 합과 차로 빈 표 복원',
          prompt: '표와 단서를 보고 <b>' + th.items[2] + '</b>(★)를 고른 학생은 몇 명인지 구해 보세요.',
          visual: {
            type: 'data-table',
            title: th.title + ' (단서: ' + ko.w(th.items[2], '은/는') + ' ' + th.items[3] + '보다 ' + diff + '명 더 많음)',
            rowHead: th.rowHead,
            valHead: th.valHead,
            cols: [
              { label: th.items[0], val: c0 },
              { label: th.items[1], val: c1 },
              { label: th.items[2], val: '★' },
              { label: th.items[3], val: '□' }
            ],
            totalVal: total
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(c2),
          answerDisplay: c2 + '명 (' + th.items[3] + ' ' + c3 + '명)',
          hints: [
            '먼저 ★과 □의 합을 구해요: ' + total + ' − (' + c0 + ' + ' + c1 + ') = ' + (c2 + c3) + '명!',
            '더해서 ' + (c2 + c3) + '이 되고 차가 ' + diff + '인 두 수 짝꿍은 ' + ko.w(c2, '과/와') + ' ' + c3 + '이에요.'
          ],
          explanation: '★ + □ = ' + (c2 + c3) + '이고 ★ − □ = ' + diff + '이므로 ★ = ' + c2 + '명입니다.',
          parentTip: '‘합이 ' + (c2 + c3) + '인 두 수 짝꿍’을 써 보고 차가 ' + diff + '인 짝을 고르게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_5_lv4_clue_chain',
      lessonIds: ['2-2-u5-l2', '2-2-u5-l4', '2-2-u5-l6'],
      level: 4,
      family: 'f_clue_restore',
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const a = rng.int(4, 7);
        const d1 = rng.int(2, 4);
        const b = a + d1;
        const d2 = rng.int(1, 3);
        const c = b - d2;
        const d = rng.int(3, 6);
        const total = a + b + c + d;
        return {
          fp: 'u22_5_chain_' + th.title + '_' + a + '_' + b + '_' + c + '_' + d,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l6',
          sourceTag: '★심화 · 4단서 연쇄 추론',
          prompt: '다음 단서를 모두 읽고, <b>' + ko.w(th.items[3], '을/를') + '</b> 고른 학생은 몇 명인지 구해 보세요.',
          visual: {
            type: 'clue-box',
            title: th.title + ' 조사 단서',
            clues: [
              '조사한 학생은 모두 <b>' + total + '명</b>입니다.',
              '<b>' + ko.w(th.items[0], '은/는') + '</b> <b>' + a + '명</b>입니다.',
              '<b>' + ko.w(th.items[1], '은/는') + '</b> ' + th.items[0] + '보다 <b>' + d1 + '명 더 많습니다</b>.',
              '<b>' + ko.w(th.items[2], '은/는') + '</b> ' + th.items[1] + '보다 <b>' + d2 + '명 더 적습니다</b>.'
            ]
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(d),
          answerDisplay: d + '명',
          hints: [
            th.items[0] + ' = ' + a + '명 → ' + th.items[1] + ' = ' + b + '명 → ' + th.items[2] + ' = ' + c + '명이에요.',
            th.items[3] + ' = ' + total + ' − (' + a + ' + ' + b + ' + ' + c + ') = ' + d + '명이에요.'
          ],
          explanation: th.items[0] + ' ' + a + '명, ' + th.items[1] + ' ' + b + '명, ' + th.items[2] + ' ' + c + '명의 합이 ' + (a + b + c) + '명이므로 ' + ko.w(th.items[3], '은/는') + ' ' + d + '명입니다.',
          parentTip: '단서 옆에 항목별 숫자를 하나씩 적어가며 빈 표를 완성하는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u22_5_lv4_same_two_restore',
      lessonIds: ['2-2-u5-l1', '2-2-u5-l5', '2-2-u5-l6'],
      level: 4,
      family: 'f_same_restore',
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const a = rng.int(4, 8);
        const b = rng.int(3, 7);
        const same = rng.int(3, 7);
        const total = a + b + same * 2;
        return {
          fp: 'u22_5_same2_' + th.title + '_' + a + '_' + b + '_' + same,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l6',
          sourceTag: '★심화 · 같은 수 2칸 복원',
          prompt: '조사한 학생은 모두 <b>' + total + '명</b>이고, <b>' + ko.w(th.items[2], '과/와') + '</b> <b>' + ko.w(th.items[3], '을/를') + '</b> 고른 학생 수는 <b>서로 같습니다</b>. ' + ko.w(th.items[2], '을/를') + ' 고른 학생은 몇 명인가요?',
          visual: {
            type: 'data-table',
            title: th.title,
            rowHead: th.rowHead,
            valHead: th.valHead,
            cols: [
              { label: th.items[0], val: a },
              { label: th.items[1], val: b },
              { label: th.items[2], val: '★' },
              { label: th.items[3], val: '★' }
            ],
            totalVal: total
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(same),
          answerDisplay: same + '명',
          hints: [
            '먼저 ★ 두 개의 합은 ' + total + ' − (' + a + ' + ' + b + ') = ' + (same * 2) + '명이에요.',
            '같은 수 두 개를 더해 ' + (same * 2) + '이 되는 수는 ' + same + '이에요 (' + same + ' + ' + same + ' = ' + (same * 2) + ').'
          ],
          explanation: '★ + ★ = ' + (same * 2) + '이므로 ★ = ' + same + '명입니다.',
          parentTip: '나눗셈 대신 ‘같은 수 두 번 더하기(2단 곱셈구구)’로 풀도록 안내해 주세요.'
        };
      }
    },
    {
      id: 'u22_5_lv4_double_vote_check',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l4', '2-2-u5-l6'],
      level: 4,
      family: 'f_vote_error',
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 7);
        const sumG = sumArr(counts);
        const realClass = sumG - rng.pick([2, 3]);
        const extra = sumG - realClass;
        return {
          fp: 'u22_5_dvc_' + th.title + '_' + sumG + '_' + extra,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l4',
          sourceTag: '★심화 · 중복 투표 인원 역산',
          prompt: '우리 반 학생은 모두 <b>' + realClass + '명</b>이며 한 사람당 <b>1번씩만</b> 손을 들어 조사하기로 했습니다. 그래프를 모두 세어 보니 합계가 맞지 않습니다. 잘못해서 <b>2번 손을 든 학생</b>은 모두 몇 명인가요?',
          visual: {
            type: 'dot-graph',
            title: th.title,
            unit: '명',
            maxY: 8,
            categories: th.items.map(function (lb, i) { return { label: lb, count: counts[i] }; })
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(extra),
          answerDisplay: extra + '명',
          hints: [
            '그래프에 그려진 ○의 전체 개수는 ' + counts.join(' + ') + ' = ' + sumG + '개예요.',
            '실제 우리 반은 ' + realClass + '명이므로 ' + sumG + ' − ' + realClass + ' = ' + extra + '명이 2번 손을 들었어요.'
          ],
          explanation: '그래프의 ○ 합계(' + sumG + '개) − 실제 학생 수(' + realClass + '명) = ' + extra + '명이 중복 조사되었습니다.',
          parentTip: '‘빠뜨리거나 중복해서 세면 합계가 맞지 않는다’는 조사 검증 원리를 활용합니다.'
        };
      }
    },
    {
      id: 'u22_5_lv4_move_vote_tie',
      lessonIds: ['2-2-u5-l3', '2-2-u5-l6'],
      level: 4,
      family: 'f_vote_move',
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const low = rng.int(2, 4);
        const move = rng.pick([1, 2]);
        const high = low + move * 2;
        const c2 = low + 1;
        const c3 = low + 3;
        const counts = [high, low, c2, c3];
        return {
          fp: 'u22_5_tie_' + th.title + '_' + high + '_' + low,
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l6',
          sourceTag: '★심화 · 같아지게 ○ 옮기기',
          prompt: '그래프에서 <b>' + ko.w(th.items[0], '을/를') + '</b> 고른 학생 중 몇 명이 <b>' + ko.w(th.items[1], '으로/로') + '</b> 마음을 바꾸면, ' + ko.w(th.items[0], '과/와') + ' ' + th.items[1] + '의 학생 수가 <b>똑같아질까요</b>?',
          visual: {
            type: 'dot-graph',
            title: th.title,
            unit: '명',
            maxY: 9,
            categories: th.items.map(function (lb, i) { return { label: lb, count: counts[i] }; })
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(move),
          answerDisplay: move + '명',
          hints: [
            ko.w(th.items[0], '은/는') + ' ' + high + '명, ' + ko.w(th.items[1], '은/는') + ' ' + low + '명이에요.',
            '1명이 옮기면 앞은 1 줄고 뒤는 1 늘어나므로 차이가 2씩 줄어들어요! ' + move + '명이 옮기면 둘 다 ' + (low + move) + '명이 돼요.'
          ],
          explanation: th.items[0] + '(' + high + '명)에서 ' + move + '명이 ' + th.items[1] + '(' + low + '명)으로 옮기면 둘 다 ' + (low + move) + '명으로 같아집니다.',
          parentTip: '그래프의 ○를 하나씩 옮겨 보는 균등 분배 감각은 훗날 ‘평균’ 개념의 씨앗이 됩니다.'
        };
      }
    },
    {
      id: 'u22_5_lv4_merge_two_classes',
      lessonIds: ['2-2-u5-l5', '2-2-u5-l6'],
      level: 4,
      family: 'f_two_class_merge',
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const th = THEMES[0];
        const cA = [rng.int(3, 6), rng.int(2, 5), rng.int(4, 7), rng.int(2, 4)];
        const cB = [rng.int(2, 5), rng.int(4, 7), rng.int(2, 4), rng.int(3, 6)];
        const merged = [0, 1, 2, 3].map(function (i) { return cA[i] + cB[i]; });
        let maxVal = Math.max.apply(null, merged);
        const maxIdx = merged.indexOf(maxVal);
        if (merged.filter(function (v) { return v === maxVal; }).length > 1) {
          cA[maxIdx] += 1;
          merged[maxIdx] += 1;
          maxVal = merged[maxIdx];
        }
        const ans = th.items[maxIdx];
        return {
          fp: 'u22_5_m2c_' + cA.join('') + '_' + cB.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l5',
          sourceTag: '★심화 · 두 반 자료 합치기',
          prompt: '1반과 2반의 조사 결과를 합쳤을 때 <b>가장 많은</b> 학생이 좋아하는 과일은 무엇인가요?',
          visual: {
            type: 'info-table',
            headers: ['반'].concat(th.items),
            rows: [
              ['1반'].concat(cA.map(function (x) { return x + '명'; })),
              ['2반'].concat(cB.map(function (x) { return x + '명'; }))
            ]
          },
          inputType: 'choice',
          choices: rng.shuffle(th.items.slice()),
          answer: ans,
          answerDisplay: ans + ' (' + maxVal + '명)',
          hints: [
            '과일마다 1반과 2반 학생 수를 각각 더해 보세요: ' + th.items.map(function (lb, i) { return lb + ' ' + merged[i] + '명'; }).join(', ')
          ],
          explanation: '두 반을 합치면 ' + th.items.map(function (lb, i) { return lb + ' ' + merged[i] + '명'; }).join(', ') + '이므로 가장 많은 과일은 ' + ans + '입니다.',
          parentTip: '1반 1등과 전체 합계 1등이 다를 수 있으므로 4개 항목을 모두 합해 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_5_lv4_absent_min_to_win',
      lessonIds: ['2-2-u5-l4', '2-2-u5-l6'],
      level: 4,
      family: 'f_rank_overtake',
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const th = rng.pick(THEMES);
        const counts = makeDistinctCounts(rng, 2, 7);
        const sorted = [0, 1, 2, 3].sort(function (a, b) { return counts[b] - counts[a]; });
        const top1 = sorted[0], last = sorted[3];
        const need = counts[top1] - counts[last] + 1;
        return {
          fp: 'u22_5_win_' + th.title + '_' + counts.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u5-l6',
          sourceTag: '★심화 · 역전 최소 인원',
          prompt: '그래프에서 가장 적은 <b>' + ko.w(th.items[last], '이/가') + '</b> <b>가장 많은 항목</b>이 되려면, 아직 조사하지 않은 학생 중 <b>적어도 몇 명</b>이 ' + ko.w(th.items[last], '을/를') + ' 골라야 할까요?',
          visual: {
            type: 'dot-graph',
            title: th.title,
            unit: '명',
            maxY: 8,
            categories: th.items.map(function (lb, i) { return { label: lb, count: counts[i] }; })
          },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(need),
          answerDisplay: need + '명',
          hints: [
            '현재 1등은 ' + th.items[top1] + '(' + counts[top1] + '명), ' + ko.w(th.items[last], '은/는') + ' ' + counts[last] + '명이에요.',
            '똑같아지려면 ' + (counts[top1] - counts[last]) + '명, 더 많아지려면 1명이 더 필요하므로 ' + need + '명이에요!'
          ],
          explanation: th.items[top1] + '(' + counts[top1] + '명)보다 많아지려면 ' + (counts[top1] + 1) + '명이 되어야 하므로 ' + (counts[top1] + 1) + ' − ' + counts[last] + ' = ' + need + '명이 더 필요합니다.',
          parentTip: '‘같아지는 수’가 아니라 ‘더 많아지는 최소 수(+1)’를 구하는 핵심 사고력 문항입니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-2-u5', templates);
})(window);
