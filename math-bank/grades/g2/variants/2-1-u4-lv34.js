/* =========================================================
   grades/g2/variants/2-1-u4-lv34.js · 2학년 1학기 4단원 [길이 재기 (cm)] 변형·오개념 Lv.3~4 (5종)
   - 7차시 체계(l1~l7) lessonIds 정확 동기화
   - 선행 금지: m, mm, km, 소수 표기, ×·÷ 기호 절대 금지 (오직 cm와 약 ○ cm만 사용)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('2-1-u4', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u21_4_v3_broken_two_diff',
      lessonIds: ['2-1-u4-l4', '2-1-u4-l7'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const s1 = rng.int(2, 4);
        const len1 = rng.int(5, 7);
        const e1 = s1 + len1;
        const s2 = rng.int(3, 5);
        const len2 = len1 - rng.int(2, 3);
        const e2 = s2 + len2;
        const diff = len1 - len2;
        const choices = H.buildNumChoices(rng, diff, [Math.abs(e1 - e2), len1 + len2, diff + 1], { min: 1, max: 14, unit: ' cm' });
        return {
          fp: 'u21_4_v3_btd_' + s1 + '_' + e1 + '_' + s2 + '_' + e2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l4',
          prompt: '부러진 자로 잰 <b>가 연필</b>과 <b>나 색테이프</b>의 길이의 <b>차</b>는 몇 cm인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            items: [
              { label: '가 연필', visual: { type: 'ruler-error', mode: 'broken', minVal: s1 - 1, maxVal: e1 + 2, startVal: s1, endVal: e1, objShape: 'pencil', objLabel: '가' } },
              { label: '나 색테이프', visual: { type: 'ruler-error', mode: 'broken', minVal: s2 - 1, maxVal: e2 + 2, startVal: s2, endVal: e2, objShape: 'bar', objLabel: '나' } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: diff + ' cm',
          answerDisplay: diff + ' cm',
          hints: [
            '먼저 가의 실제 길이를 구하면 ' + e1 + ' − ' + s1 + ' = ' + len1 + ' cm예요.',
            '나의 실제 길이를 구하면 ' + e2 + ' − ' + s2 + ' = ' + len2 + ' cm예요.',
            '두 길이의 차는 ' + len1 + ' − ' + len2 + ' = ' + diff + ' cm예요.'
          ],
          explanation: '가(' + len1 + ' cm)와 나(' + len2 + ' cm)의 길이 차는 ' + len1 + ' − ' + len2 + ' = ' + diff + ' cm입니다.',
          parentTip: '끝 눈금끼리 빼지 않고 각각의 실제 길이를 먼저 구한 뒤 차를 구하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_v3_reverse_compare_cm',
      lessonIds: ['2-1-u4-l7'],
      level: 3,
      patternType: 'reverse-word',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a = rng.int(16, 28);
        const d = rng.int(5, 9);
        const ans = a - d;
        const trapAdd = a + d;
        const choices = H.buildNumChoices(rng, ans, [trapAdd, ans + 1, ans - 1], { min: 5, max: 40, unit: ' cm' });
        return {
          fp: 'u21_4_v3_rcc_' + a + '_' + d,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l7',
          prompt: '빨간 리본의 길이는 <b>' + a + ' cm</b>입니다. 빨간 리본은 파란 리본보다 <b>' + d + ' cm 더 깁니다</b>. 파란 리본의 길이는 몇 cm인가요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: '빨간 리본', value: a, text: a + ' cm' },
              { label: '파란 리본', value: ans, text: '□ cm', blank: true }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: '빨간 리본이 ' + d + ' cm 더 김' }
          },
          inputType: 'choice',
          choices: choices,
          answer: ans + ' cm',
          answerDisplay: ans + ' cm',
          hints: [
            '빨간 리본이 더 길므로 파란 리본은 ' + a + ' cm보다 짧아요.',
            a + '에서 ' + d + '를 빼면 파란 리본 길이가 나와요.',
            a + ' − ' + d + ' = ' + ans + ' cm예요.'
          ],
          explanation: '파란 리본은 빨간 리본보다 ' + d + ' cm 짧으므로 ' + a + ' − ' + d + ' = ' + ans + ' cm입니다.',
          parentTip: '"더 길다"는 말에 속아 덧셈(' + trapAdd + ' cm)하지 않도록 비교 띠 그림을 먼저 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_v3_make_cm_sticks',
      lessonIds: ['2-1-u4-l3', '2-1-u4-l7'],
      level: 3,
      patternType: 'condition-filter',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const target = rng.pick([7, 8, 9]);
        const askImpossible = rng.bool();
        const bank = {
          7: {
            valid: ['3 cm 2개, 1 cm 1개', '3 cm 1개, 2 cm 2개', '2 cm 3개, 1 cm 1개', '3 cm 1개, 2 cm 1개, 1 cm 2개'],
            invalid: ['3 cm 2개, 2 cm 1개', '2 cm 3개, 3 cm 1개', '3 cm 1개, 2 cm 1개, 1 cm 1개', '2 cm 2개, 1 cm 2개']
          },
          8: {
            valid: ['3 cm 2개, 2 cm 1개', '3 cm 2개, 1 cm 2개', '3 cm 1개, 2 cm 2개, 1 cm 1개', '2 cm 3개, 1 cm 2개'],
            invalid: ['3 cm 2개, 1 cm 1개', '3 cm 3개', '2 cm 3개, 1 cm 1개', '3 cm 1개, 2 cm 1개, 1 cm 2개']
          },
          9: {
            valid: ['3 cm 3개', '3 cm 2개, 2 cm 1개, 1 cm 1개', '3 cm 1개, 2 cm 3개', '2 cm 4개, 1 cm 1개'],
            invalid: ['3 cm 2개, 2 cm 1개', '3 cm 2개, 1 cm 2개', '2 cm 3개, 1 cm 2개', '3 cm 1개, 2 cm 2개']
          }
        }[target];
        let ans, choices, promptText;
        if (askImpossible) {
          ans = rng.pick(bank.invalid);
          const vPick = rng.shuffle(bank.valid).slice(0, 3);
          choices = rng.shuffle([ans].concat(vPick));
          promptText = '1 cm, 2 cm, 3 cm 막대를 겹치지 않게 이어 붙여 <b>' + target + ' cm</b>를 만들려고 합니다. <b>만들 수 없는</b> 조합을 고르세요.';
        } else {
          ans = rng.pick(bank.valid);
          const iPick = rng.shuffle(bank.invalid).slice(0, 3);
          choices = rng.shuffle([ans].concat(iPick));
          promptText = '1 cm, 2 cm, 3 cm 막대를 겹치지 않게 이어 붙여 <b>' + target + ' cm</b>를 만들려고 합니다. <b>알맞은</b> 조합을 고르세요.';
        }
        return {
          fp: 'u21_4_v3_stk_' + target + '_' + (askImpossible ? 'no' : 'ok') + '_' + ans.slice(0, 6),
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l3',
          prompt: promptText,
          visual: {
            type: 'clue-box',
            title: '막대 길이 조합',
            clues: [
              '사용할 수 있는 막대: <b>1 cm, 2 cm, 3 cm</b>',
              '목표 길이: <b>' + target + ' cm</b>'
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '각 보기의 막대 길이를 덧셈으로 차례로 더해 보세요.',
            askImpossible
              ? ('더한 값이 ' + target + ' cm가 되지 않는 보기가 정답이에요!')
              : ('더한 값이 딱 ' + target + ' cm가 되는 보기가 정답이에요!')
          ],
          explanation: (askImpossible ? (ans + ' 조합은 합이 ' + target + ' cm가 되지 않습니다.') : (ans + ' 조합의 합이 ' + target + ' cm입니다.')),
          parentTip: '익힘 59쪽 5번처럼 곱셈 대신 덧셈으로 여러 막대의 합이 목표 길이가 되는지 확인해 보세요.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u21_4_v4_approx_min_max_pair',
      lessonIds: ['2-1-u4-l5', '2-1-u4-l7'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const target = rng.int(6, 9);
        const gaIsLonger = rng.bool();
        const askLonger = rng.bool();
        const gaEnd = gaIsLonger ? (target + 0.22) : (target - 0.22);
        const naEnd = gaIsLonger ? (target - 0.22) : (target + 0.22);
        const winner = askLonger ? (gaIsLonger ? '가' : '나') : (gaIsLonger ? '나' : '가');
        const loser = winner === '가' ? '나' : '가';
        const reason = askLonger
          ? ('눈금 ' + target + '보다 조금 더 길기 때문')
          : ('눈금 ' + target + '보다 조금 더 짧기 때문');
        const wrongReason = askLonger
          ? ('눈금 ' + target + '보다 조금 더 짧기 때문')
          : ('눈금 ' + target + '보다 조금 더 길기 때문');
        const ans = winner + ' (' + reason + ')';
        const choices = rng.shuffle([
          ans,
          winner + ' (' + wrongReason + ')',
          loser + ' (' + reason + ')',
          '가와 나의 실제 길이는 같다'
        ]);
        return {
          fp: 'u21_4_v4_apmm_' + target + '_' + (gaIsLonger ? 'g' : 'n') + '_' + (askLonger ? 'l' : 's'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l5',
          prompt: '가와 나 색테이프는 모두 <b>약 ' + target + ' cm</b>입니다. 그림을 보고 실제 길이가 <b>더 ' + (askLonger ? '긴' : '짧은') + ' 것</b>과 그 까닭이 바르게 짝지어진 것을 고르세요.',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            fullWidth: true,
            items: [
              { label: '가 색테이프', visual: { type: 'ruler-measure', minVal: 0, maxVal: 12, step: 1, startVal: 0, endVal: gaEnd, objShape: 'bar', objColor: '#F472B6', objStroke: '#BE185D', objLabel: '가' } },
              { label: '나 색테이프', visual: { type: 'ruler-measure', minVal: 0, maxVal: 12, step: 1, startVal: 0, endVal: naEnd, objShape: 'bar', objColor: '#38BDF8', objStroke: '#0369A1', objLabel: '나' } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '두 색테이프 모두 눈금 ' + target + '에 가장 가까워서 약 ' + target + ' cm예요.',
            '하지만 눈금 ' + target + '의 오른쪽에 끝이 있는지, 왼쪽에 끝이 있는지 자세히 비교해 보세요!',
            winner + ' 쪽이 ' + reason + '에 실제 길이가 더 ' + (askLonger ? '깁니다.' : '짧습니다.')
          ],
          explanation: '둘 다 약 ' + target + ' cm이지만 ' + winner + '는 ' + reason + '에 실제 길이가 더 ' + (askLonger ? '깁니다.' : '짧습니다.'),
          parentTip: '익힘 63쪽 3~4번 심화처럼 같은 ‘약 ○ cm’라도 실제 길이를 세밀히 비교할 수 있게 지도해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_v4_estimate_benchmark_diff',
      lessonIds: ['2-1-u4-l6', '2-1-u4-l7'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const goal = rng.pick([8, 10, 12, 15]);
        const names = H.pickNames(rng, 3);
        const d0 = 1;
        const d1 = rng.int(2, 3);
        const d2 = d1 + rng.int(2, 3);
        const s0 = rng.bool() ? 1 : -1;
        const s1 = rng.bool() ? 1 : -1;
        const s2 = rng.bool() ? 1 : -1;
        const l0 = Math.max(2, goal + s0 * d0);
        const l1 = Math.max(2, goal + s1 * d1);
        const l2 = Math.max(2, goal + s2 * d2);
        const entries = rng.shuffle([
          { name: names[0], len: l0, diff: Math.abs(l0 - goal) },
          { name: names[1], len: l1, diff: Math.abs(l1 - goal) },
          { name: names[2], len: l2, diff: Math.abs(l2 - goal) }
        ]);
        const winner = entries.reduce(function (a, b) { return b.diff < a.diff ? b : a; });
        const hasTie = entries.filter(function (e) { return e.diff === winner.diff; }).length > 1;
        if (hasTie) return null;
        return {
          fp: 'u21_4_v4_ebd_' + goal + '_' + entries.map(function (e) { return e.len; }).join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l6',
          prompt: '세 친구가 자를 보지 않고 <b>약 ' + goal + ' cm</b>가 되도록 색테이프를 잘랐습니다. 자로 재어 본 결과를 보고 <b>' + goal + ' cm에 가장 가깝게 어림한 친구</b>를 고르세요.',
          visual: {
            type: 'info-table',
            headers: ['이름'].concat(entries.map(function (e) { return e.name; })),
            rows: [['자른 길이'].concat(entries.map(function (e) { return e.len + ' cm'; }))]
          },
          inputType: 'choice',
          choices: rng.shuffle([names[0], names[1], names[2], '모두 같다']),
          answer: winner.name,
          answerDisplay: winner.name + ' (' + winner.len + ' cm)',
          hints: [
            '각 친구가 자른 길이와 ' + goal + ' cm의 차이를 구해 보세요.',
            entries.map(function (e) { return e.name + ' ' + e.diff + ' cm 차이'; }).join(', ') + '예요!',
            '차이가 가장 작은 친구는 ' + winner.name + '이에요!'
          ],
          explanation: entries.map(function (e) { return e.name + '(' + e.diff + ' cm 차이)'; }).join(', ') + '이므로 가장 가깝게 어림한 친구는 ' + winner.name + '입니다.',
          parentTip: '익힘 65쪽 5번 변형처럼 목표보다 길거나 짧아도 차이가 가장 작은 어림이 가장 정확함을 확인해 주세요.'
        };
      }
    }
  ]);
})(window);
