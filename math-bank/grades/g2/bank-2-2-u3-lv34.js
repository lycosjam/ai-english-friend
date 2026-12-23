/* =========================================================
   grades/g2/bank-2-2-u3-lv34.js · 2학년 2학기 3단원 [길이 재기] 정석 Lv.3~4 (23종)
   - 구조화 분리 모듈: Lv.3 응용 12종 + Lv.4 ★심화 11종 (Lv.4 동일 패밀리 최대 2종 상한 준수)
   - 받아올림·받아내림 길이 계산, 겹쳐 붙인 색테이프, 바다 동물 6종 표, 구간 어림 심화
   - 선행·표현 금지: mm, km, 소수, ×·÷ 기호, UI 버튼 문구 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;
  const H = MathBank.helpers;

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린', '슬기'];

  function fmtLen(totalCm) {
    const m = Math.floor(totalCm / 100);
    const cm = totalCm % 100;
    if (m === 0) return cm + ' cm';
    if (cm === 0) return m + ' m';
    return m + ' m ' + cm + ' cm';
  }

  function repeatAddText(val, count) {
    const parts = [];
    for (let i = 0; i < count; i++) parts.push(String(val));
    return parts.join(' + ');
  }

  function makePermAccepts(arr, sep) {
    const out = [];
    const s = sep != null ? sep : ' ';
    function perm(curr, rest) {
      if (rest.length === 0) {
        const j = curr.join(s);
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

  const templates = [
    /* ======================== LV.3 응용 (11종) ======================== */
    {
      id: 'u22_3_lv3_add_carry',
      lessonIds: ['2-2-u3-l3', '2-2-u3-l7'],
      level: 3,
      family: 'f_add_carry',
      layoutWidth: 'half',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const m1 = rng.int(1, 3);
        const m2 = rng.int(1, 3);
        const cmPool = [55, 60, 65, 70, 75, 80, 85];
        const cm1 = rng.pick(cmPool);
        const cm2 = rng.pick(cmPool.filter(function (v) { return cm1 + v > 100 && (cm1 + v) % 100 !== 0; }));
        const sumCm = cm1 + cm2;
        const ansM = m1 + m2 + 1;
        const ansCm = sumCm - 100;
        return {
          fp: 'u22_3_addc_' + m1 + '_' + cm1 + '_' + m2 + '_' + cm2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l3',
          sourceTag: '응용 · 받아올림 합',
          prompt: '받아올림에 주의하여 두 길이의 합을 구해 빈칸에 써넣으세요.',
          visual: { type: 'unit-vcalc', op: '+', m1: m1, cm1: cm1, m2: m2, cm2: cm2 },
          inputType: 'multi-slot',
          slots: [
            { id: 'm', label: 'm', maxLen: 2 },
            { id: 'cm', label: 'cm', maxLen: 2 }
          ],
          answer: [String(ansM), String(ansCm)],
          answerDisplay: ansM + ' m ' + ansCm + ' cm',
          hints: [
            '먼저 cm끼리 더해요: ' + cm1 + ' + ' + cm2 + ' = ' + sumCm + ' cm',
            sumCm + ' cm에서 100 cm는 1 m로 받아올림해요! (남은 cm: ' + ansCm + ' cm)',
            'm끼리: ' + m1 + ' + ' + m2 + ' + 1 = ' + ansM + ' m → ' + ansM + ' m ' + ansCm + ' cm예요.'
          ],
          explanation: cm1 + ' cm + ' + cm2 + ' cm = ' + sumCm + ' cm = 1 m ' + ansCm + ' cm이므로 전체 합은 ' + ansM + ' m ' + ansCm + ' cm입니다.',
          parentTip: 'cm의 합이 100을 넘으면 100 cm = 1 m로 m 자리에 올려 더하는지 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv3_sub_borrow',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 3,
      family: 'f_sub_borrow',
      layoutWidth: 'half',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const m2 = rng.int(1, 3);
        const m1 = m2 + rng.int(2, 4);
        const cm1 = rng.pick([10, 15, 20, 25, 30, 35]);
        const cm2 = rng.pick([55, 60, 65, 70, 75, 80, 85]);
        const ansM = m1 - 1 - m2;
        const ansCm = 100 + cm1 - cm2;
        return {
          fp: 'u22_3_subb_' + m1 + '_' + cm1 + '_' + m2 + '_' + cm2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l4',
          sourceTag: '응용 · 받아내림 차',
          prompt: '받아내림에 주의하여 두 길이의 차를 구해 빈칸에 써넣으세요.',
          visual: { type: 'unit-vcalc', op: '−', m1: m1, cm1: cm1, m2: m2, cm2: cm2 },
          inputType: 'multi-slot',
          slots: [
            { id: 'm', label: 'm', maxLen: 2 },
            { id: 'cm', label: 'cm', maxLen: 2 }
          ],
          answer: [String(ansM), String(ansCm)],
          answerDisplay: ansM + ' m ' + ansCm + ' cm',
          hints: [
            cm1 + ' cm에서 ' + cm2 + ' cm를 바로 뺄 수 없어요!',
            m1 + ' m에서 1 m(= 100 cm)를 빌려와 ' + (m1 - 1) + ' m ' + (100 + cm1) + ' cm로 바꿔요.',
            'cm: ' + (100 + cm1) + ' − ' + cm2 + ' = ' + ansCm + ' cm, m: ' + (m1 - 1) + ' − ' + m2 + ' = ' + ansM + ' m'
          ],
          explanation: m1 + ' m ' + cm1 + ' cm = ' + (m1 - 1) + ' m ' + (100 + cm1) + ' cm로 받아내림하여 빼면 ' + ansM + ' m ' + ansCm + ' cm입니다.',
          parentTip: '‘1 m를 빌려오면 10 cm가 아니라 100 cm가 된다’는 점을 반복해 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv3_diff_longer_all_chip',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 3,
      family: 'f_diff_filter',
      layoutWidth: 'full',
      needsFormulaLine: false,
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const labels = ['가', '나', '다', '라'];
        const m1 = rng.int(6, 9), c1 = rng.int(40, 75);
        const m2 = rng.int(1, 3), c2 = rng.int(10, 30);
        const diffCm = (m1 - m2) * 100 + (c1 - c2);
        const nudgeOk = function (v) { return v % 100 === 0 ? v + 5 : v; };
        const nudgeNo = function (v) { return v % 100 === 0 ? v - 5 : v; };
        const okPool = [nudgeOk(diffCm + 14), nudgeOk(diffCm + 38), nudgeOk(diffCm + 65)];
        const noPool = [diffCm, nudgeNo(diffCm - 15), nudgeNo(diffCm - 35)];
        const hitCount = rng.pick([2, 3]);
        const pickedOk = rng.shuffle(okPool).slice(0, hitCount).map(function (v) { return { val: v, isOk: true }; });
        const pickedNo = rng.shuffle(noPool).slice(0, 4 - hitCount).map(function (v) { return { val: v, isOk: false }; });
        const items = rng.shuffle(pickedOk.concat(pickedNo));
        const hits = [];
        const listTxt = items.map(function (it, i) {
          if (it.isOk) hits.push(labels[i]);
          const shown = i % 2 === 0 ? fmtLen(it.val) : (it.val + ' cm');
          return '<b>' + labels[i] + '</b> ' + shown;
        }).join(' · ');
        const ans = hits.join(' ');
        return {
          fp: 'u22_3_dlchip_' + m1 + '_' + c1 + '_' + m2 + '_' + c2 + '_' + hitCount,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l4',
          sourceTag: '익힘 47쪽 응용 · 차보다 긴 길이',
          prompt: '두 막대의 길이의 <b>차보다 긴 길이</b>를 <b>모두</b> 찾아 기호를 고르세요.<br>' + listTxt,
          visual: {
            type: 'compare-bar',
            bars: [
              { label: '긴 막대', value: m1 * 100 + c1, text: m1 + ' m ' + c1 + ' cm' },
              { label: '짧은 막대', value: m2 * 100 + c2, text: m2 + ' m ' + c2 + ' cm' }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: '차 = ?' }
          },
          inputType: 'chip-pad',
          chips: labels.slice(),
          chipSeparator: ' ',
          answer: ans,
          acceptAnswers: makePermAccepts(hits, ' '),
          answerDisplay: hits.join(', '),
          hints: [
            '먼저 두 막대의 길이의 차를 구하면 ' + fmtLen(diffCm) + '(' + diffCm + ' cm)예요.',
            diffCm + ' cm와 똑같은 길이는 ‘보다 긴 길이’에 들어가지 않아요!',
            diffCm + ' cm보다 큰 길이는 모두 ' + hits.length + '개예요.'
          ],
          explanation: '두 막대의 차는 ' + fmtLen(diffCm) + '(' + diffCm + ' cm)이므로 이보다 긴 길이는 ' + hits.join(', ') + '입니다.',
          parentTip: '익힘 47쪽 5번 원형입니다. 차와 같은 값(경계값)을 제외하도록 꼭 확인시켜 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv3_cut_ribbon_2step',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 3,
      family: 'f_ribbon_2step',
      layoutWidth: 'full',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const total = rng.int(2, 4) * 100;
        const cut1 = rng.int(6, 12) * 10;
        const maxCut2 = Math.min(11, Math.floor((total - cut1 - 20) / 10));
        const cut2 = rng.int(5, Math.max(5, maxCut2)) * 10;
        const left = total - cut1 - cut2;
        return {
          fp: 'u22_3_cut_' + total + '_' + cut1 + '_' + cut2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l4',
          sourceTag: '응용 · 2단계 문장제',
          prompt: H.withJosa(name, '은/는') + ' <b>' + fmtLen(total) + '</b>짜리 리본을 가지고 있었습니다. 포장하는 데 <b>' + cut1 + ' cm</b>를 쓰고, 친구에게 <b>' + cut2 + ' cm</b>를 잘라 주었습니다. 남은 리본은 몇 cm인가요?',
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(left),
          answerDisplay: left + ' cm (' + fmtLen(left) + ')',
          hints: [
            '먼저 ' + fmtLen(total) + '를 cm로 바꾸면 ' + total + ' cm예요.',
            '사용한 리본은 모두 ' + cut1 + ' + ' + cut2 + ' = ' + (cut1 + cut2) + ' cm예요.',
            '남은 리본: ' + total + ' − ' + (cut1 + cut2) + ' = ' + left + ' cm예요.'
          ],
          explanation: fmtLen(total) + ' = ' + total + ' cm이고, 쓴 길이는 ' + cut1 + ' + ' + cut2 + ' = ' + (cut1 + cut2) + ' cm이므로 남은 길이는 ' + total + ' − ' + (cut1 + cut2) + ' = ' + left + ' cm입니다.',
          parentTip: '‘전체 길이 − (쓴 길이의 합)’으로 2단계 풀이 순서를 정리하게 도와주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv3_broken_ruler_cmp',
      lessonIds: ['2-2-u3-l2', '2-2-u3-l7'],
      level: 3,
      family: 'f_ruler_offset',
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const s1 = rng.int(2, 4);
        const len1 = rng.int(4, 7);
        const e1 = s1 + len1;
        const s2 = rng.int(3, 5);
        const diff = rng.int(2, 4);
        const len2 = len1 + diff;
        const e2 = s2 + len2;
        return {
          fp: 'u22_3_brcmp_' + s1 + '_' + len1 + '_' + s2 + '_' + len2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l2',
          sourceTag: '응용 · 부러진 자 비교',
          prompt: '빨간 막대는 눈금 <b>' + s1 + ' cm</b>에서 <b>' + e1 + ' cm</b>까지, 파란 막대는 눈금 <b>' + s2 + ' cm</b>에서 <b>' + e2 + ' cm</b>까지 놓여 있습니다. 파란 막대는 빨간 막대보다 몇 cm 더 긴가요?',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            fullWidth: true,
            items: [
              { label: '빨간 막대', visual: { type: 'ruler-error', mode: 'broken', minVal: s1 - 1, maxVal: e1 + 1, startVal: s1, endVal: e1, objShape: 'bar', objColor: '#FB7185', objStroke: '#BE123C', objLabel: '빨강' } },
              { label: '파란 막대', visual: { type: 'ruler-error', mode: 'broken', minVal: s2 - 1, maxVal: e2 + 1, startVal: s2, endVal: e2, objShape: 'bar', objColor: '#60A5FA', objStroke: '#1D4ED8', objLabel: '파랑' } }
            ]
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(diff),
          answerDisplay: diff + ' cm',
          hints: [
            '빨간 막대의 길이 = ' + e1 + ' − ' + s1 + ' = ' + len1 + ' cm예요.',
            '파란 막대의 길이 = ' + e2 + ' − ' + s2 + ' = ' + len2 + ' cm예요.',
            '두 막대의 차는 ' + len2 + ' − ' + len1 + ' = ' + diff + ' cm예요.'
          ],
          explanation: '빨간 막대 ' + len1 + ' cm, 파란 막대 ' + len2 + ' cm이므로 파란 막대가 ' + len2 + ' − ' + len1 + ' = ' + diff + ' cm 더 깁니다.',
          parentTip: '각 막대의 실제 길이를 먼저 따로 구한 뒤 빼야 끝 눈금 함정에 빠지지 않습니다.'
        };
      }
    },
    {
      id: 'u22_3_lv3_measure_count_order',
      lessonIds: ['2-2-u3-l5'],
      level: 3,
      family: 'f_unit_inverse',
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const picked = rng.shuffle(NAMES).slice(0, 3);
        const pArm = picked[0], pStep = picked[1], pSpan = picked[2];
        const obj = rng.pick(['신발장의 길이', '교실 칠판의 가로 길이', '복도 게시판의 길이']);
        const askMost = rng.bool();
        const ans = askMost
          ? (pSpan + ' → ' + pStep + ' → ' + pArm)
          : (pArm + ' → ' + pStep + ' → ' + pSpan);
        return {
          fp: 'u22_3_mco_' + obj.slice(0, 3) + '_' + (askMost ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l5',
          sourceTag: '익힘 49쪽 응용 · 단위와 횟수',
          prompt: '세 학생이 <b>' + obj + '</b>' + ko.j(obj, '을/를') + ' 각자의 방법으로 재었습니다. <b>잰 횟수가 ' + (askMost ? '많은' : '적은') + ' 사람부터</b> 순서대로 바르게 쓴 것은 어느 것인가요?',
          visual: {
            type: 'clue-box',
            title: '세 학생의 길이 재기 방법',
            clues: [
              '<b>' + pArm + '</b>: 양팔을 벌린 길이로 재었어.',
              '<b>' + pStep + '</b>: 한 걸음의 길이로 재었어.',
              '<b>' + pSpan + '</b>: 한 뼘의 길이로 재었어.'
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            askMost ? (pArm + ' → ' + pStep + ' → ' + pSpan) : (pSpan + ' → ' + pStep + ' → ' + pArm),
            pStep + ' → ' + pSpan + ' → ' + pArm,
            pSpan + ' → ' + pArm + ' → ' + pStep
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '같은 물건을 잴 때 기준 단위가 짧을수록 여러 번(많이) 재어야 해요!',
            '단위 길이 순서: 한 뼘 < 한 걸음 < 양팔 벌린 길이',
            '잰 횟수는 ' + pSpan + '(한 뼘) > ' + pStep + '(한 걸음) > ' + pArm + '(양팔) 순이에요.'
          ],
          explanation: askMost
            ? ('재는 단위가 짧을수록 횟수가 많아지므로 잰 횟수가 많은 순서는 ' + pSpan + ' → ' + pStep + ' → ' + pArm + '입니다.')
            : ('재는 단위가 길수록 횟수가 적어지므로 잰 횟수가 적은 순서는 ' + pArm + ' → ' + pStep + ' → ' + pSpan + '입니다.'),
          parentTip: '익힘 49쪽 5번 원형입니다. 단위 크기와 측정 횟수가 반대로 움직인다는 점을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv3_estimate_closer_diff',
      lessonIds: ['2-2-u3-l5', '2-2-u3-l6'],
      level: 3,
      family: 'f_est_accuracy',
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const pair = H.pickNames(rng, 2);
        const n1 = pair[0], n2 = pair[1];
        const real = rng.int(13, 18) * 10;
        const d1 = rng.pick([10, 15, 20]);
        const d2 = rng.pick([25, 30, 35]);
        const g1 = real + (rng.bool() ? d1 : -d1);
        const g2 = real + (rng.bool() ? d2 : -d2);
        const swap = rng.bool();
        const p1Name = swap ? n2 : n1;
        const p1Val = swap ? g2 : g1;
        const p2Name = swap ? n1 : n2;
        const p2Val = swap ? g1 : g2;
        return {
          fp: 'u22_3_estd_' + real + '_' + g1 + '_' + g2 + '_' + (swap ? '1' : '0'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l5',
          sourceTag: '응용 · 어림 정확도 비교',
          prompt: '책장의 높이를 어림하였더니 ' + H.withJosa(p1Name, '은/는') + ' <b>' + fmtLen(p1Val) + '</b>, ' + H.withJosa(p2Name, '은/는') + ' <b>' + fmtLen(p2Val) + '</b>라고 하였습니다. 실제 책장의 높이가 <b>' + fmtLen(real) + '</b>일 때, 더 정확하게 어림한 친구의 어림값은 실제 높이와 몇 cm 차이인가요?',
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(d1),
          answerDisplay: d1 + ' cm (' + n1 + ')',
          hints: [
            '모두 cm로 바꾸면 실제 높이는 ' + real + ' cm, ' + n1 + ' ' + g1 + ' cm, ' + n2 + ' ' + g2 + ' cm예요.',
            n1 + '의 차이는 ' + d1 + ' cm, ' + n2 + '의 차이는 ' + d2 + ' cm이므로 더 정확한 친구의 차이는 ' + d1 + ' cm예요.'
          ],
          explanation: n1 + '의 차이는 ' + d1 + ' cm, ' + n2 + '의 차이는 ' + d2 + ' cm이므로 더 가깝게 어림한 ' + n1 + '의 차이는 ' + d1 + ' cm입니다.',
          parentTip: '‘더 가깝게 어림했다 = 실제 길이와의 차가 더 작다’는 기준을 함께 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv3_est_park_distance',
      lessonIds: ['2-2-u3-l6'],
      level: 3,
      family: 'f_est_partition',
      layoutWidth: 'full',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const swing = rng.pick([3, 4, 5]);
        const fenceUnit = 2;
        const leftCnt = rng.int(2, 4);
        const rightCnt = rng.int(2, 4);
        const leftDist = leftCnt * fenceUnit;
        const rightDist = rightCnt * fenceUnit;
        const total = leftDist + swing + rightDist;
        return {
          fp: 'u22_3_park_' + swing + '_' + leftCnt + '_' + rightCnt,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l6',
          sourceTag: '익힘 51쪽 응용 · 구간 거리 어림',
          prompt: '공원의 두 나무 사이에 그네와 울타리가 일렬로 놓여 있습니다. 그림의 단서를 보고 <b>왼쪽 나무에서 오른쪽 나무까지의 거리</b>를 어림하면 약 몇 m인가요?',
          visual: {
            type: 'path-distance',
            mode: 'linear',
            nodes: ['왼쪽 나무', '그네 시작', '그네 끝', '오른쪽 나무'],
            segments: ['울타리 ' + leftCnt + '칸', '약 ' + swing + ' m', '울타리 ' + rightCnt + '칸'],
            totalLabel: '전체 거리 = 약 ? m (울타리 1칸 = 약 ' + fenceUnit + ' m)'
          },
          inputType: 'keypad',
          answerUnit: 'm',
          answer: String(total),
          answerDisplay: '약 ' + total + ' m',
          hints: [
            '왼쪽 울타리 ' + leftCnt + '칸: ' + repeatAddText(fenceUnit, leftCnt) + ' = 약 ' + leftDist + ' m예요.',
            '오른쪽 울타리 ' + rightCnt + '칸: ' + repeatAddText(fenceUnit, rightCnt) + ' = 약 ' + rightDist + ' m예요.',
            '모두 더하면 ' + leftDist + ' + ' + swing + ' + ' + rightDist + ' = 약 ' + total + ' m예요.'
          ],
          explanation: '왼쪽 울타리(약 ' + leftDist + ' m) + 그네(약 ' + swing + ' m) + 오른쪽 울타리(약 ' + rightDist + ' m) = 약 ' + total + ' m입니다.',
          parentTip: '익힘 51쪽 5번 원형입니다. 긴 거리를 여러 구간으로 나누어 차례대로 더하는 어림 전략을 익혀 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv3_bus_line_gap_est',
      lessonIds: ['2-2-u3-l6', '2-2-u3-l7'],
      level: 3,
      family: 'f_interval_est',
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const n = rng.int(4, 8);
        const ans = n - 1;
        return {
          fp: 'u22_3_linegap_' + n,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l6',
          sourceTag: '교과서 79쪽 응용 · 줄 간격 어림',
          prompt: '학생 <b>' + n + '명</b>이 약 <b>1 m</b> 간격으로 한 줄로 나란히 서 있습니다. 맨 앞 학생부터 맨 뒤 학생까지의 거리는 약 몇 m인가요?',
          visual: { type: 'interval-line', count: n, gapLabel: '약 1 m' },
          inputType: 'keypad',
          answerUnit: 'm',
          answer: String(ans),
          answerDisplay: '약 ' + ans + ' m',
          hints: [
            '학생 수와 학생 사이의 간격 수는 달라요!',
            n + '명이 한 줄로 서면 사이의 간격은 ' + n + ' − 1 = ' + ans + '군데예요.',
            '약 1 m 간격이 ' + ans + '번 있으므로 전체 거리는 약 ' + ans + ' m예요.'
          ],
          explanation: '학생 ' + n + '명 사이의 간격은 ' + n + ' − 1 = ' + ans + '군데이고, 간격마다 약 1 m이므로 전체 거리는 약 ' + ans + ' m입니다.',
          parentTip: '교과서 79쪽 5번 원형입니다. 사람 수가 아니라 사이의 간격(호) 개수를 세게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv3_tape_overlap_total',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 3,
      family: 'f_tape_overlap_basic',
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const a = rng.int(6, 14) * 10;
        const b = rng.int(5, 13) * 10;
        const ov = rng.pick([10, 15, 20, 25]);
        const ans = a + b - ov;
        return {
          fp: 'u22_3_ovtot_' + a + '_' + b + '_' + ov,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l7',
          sourceTag: '응용 · 겹쳐 붙인 테이프',
          prompt: '길이가 <b>' + a + ' cm</b>인 분홍 테이프와 <b>' + b + ' cm</b>인 파란 테이프를 <b>' + ov + ' cm</b>만큼 겹쳐서 이어 붙였습니다. 이어 붙인 전체 길이는 몇 cm인가요?',
          visual: {
            type: 'tape-overlap',
            mode: 'overlap',
            labelA: a + ' cm',
            labelB: b + ' cm',
            labelOverlap: ov + ' cm',
            totalLabel: '전체 길이 = ? cm'
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(ans),
          answerDisplay: ans + ' cm (' + fmtLen(ans) + ')',
          hints: [
            '겹치지 않고 이어 붙였다면 ' + a + ' + ' + b + ' = ' + (a + b) + ' cm예요.',
            ov + ' cm만큼 겹쳤으므로 겹친 길이를 한 번 빼야 해요!',
            (a + b) + ' − ' + ov + ' = ' + ans + ' cm예요.'
          ],
          explanation: '전체 길이 = (' + a + ' + ' + b + ') − ' + ov + ' = ' + (a + b) + ' − ' + ov + ' = ' + ans + ' cm입니다.',
          parentTip: '실제 색종이 띠 두 장을 겹쳐 보며 겹친 길이를 한 번 빼야 함을 눈으로 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv3_sea_animal_compare',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 3,
      family: 'f_sea_animals',
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const askSimilar = rng.bool();
        const animals = [
          { name: '범고래', len: 650 },
          { name: '바다악어', len: 480 },
          { name: '백상아리', len: 430 },
          { name: '돌고래', len: 220 },
          { name: '바다표범', len: 180 },
          { name: '바다거북', len: 130 }
        ];
        const shown = rng.shuffle(animals.slice());
        if (askSimilar) {
          const kidHeight = rng.pick([125, 132, 135]);
          const ans = '바다거북';
          return {
            fp: 'u22_3_sea_sim_' + kidHeight,
            lessonId: (ctx && ctx.lessonId) || '2-2-u3-l7',
            sourceTag: '교과서 80~81쪽 · 바다 동물 몸길이',
            prompt: '물에 사는 동물들의 몸길이 표입니다. 키가 <b>' + fmtLen(kidHeight) + '</b>인 학생의 키와 몸길이가 가장 비슷한 동물은 무엇인가요?',
            visual: {
              type: 'info-table',
              headers: ['바다 동물', '몸길이'],
              rows: shown.map(function (a) { return [a.name, '약 ' + fmtLen(a.len)]; })
            },
            inputType: 'choice',
            choices: uniqueChoices(rng, ans, ['바다표범', '돌고래', '백상아리']),
            answer: ans,
            answerDisplay: ans + ' (약 1 m 30 cm)',
            hints: [
              '키 ' + fmtLen(kidHeight) + '(' + kidHeight + ' cm)와 몸길이 차이가 가장 작은 동물을 찾아요.',
              '바다거북은 약 1 m 30 cm(130 cm)로 차이가 가장 작아요.'
            ],
            explanation: '바다거북의 몸길이(약 130 cm)가 학생의 키(' + kidHeight + ' cm)와 가장 비슷합니다.',
            parentTip: '교과서 80~81쪽 ‘물에 사는 동물의 몸길이’ 활동 원형입니다.'
          };
        }
        const diff = 650 - 130;
        const ans = fmtLen(diff);
        return {
          fp: 'u22_3_sea_diff',
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l4',
          sourceTag: '교과서 80~81쪽 · 바다 동물 비교',
          prompt: '표에서 몸길이가 <b>가장 긴 동물</b>과 <b>가장 짧은 동물</b>의 몸길이 차는 약 얼마인가요?',
          visual: {
            type: 'info-table',
            headers: ['바다 동물', '몸길이'],
            rows: shown.map(function (a) { return [a.name, '약 ' + fmtLen(a.len)]; })
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, ['4 m 70 cm', '5 m 10 cm', '4 m 20 cm']),
          answer: ans,
          answerDisplay: '약 ' + ans,
          hints: [
            '가장 긴 동물은 범고래(약 6 m 50 cm), 가장 짧은 동물은 바다거북(약 1 m 30 cm)이에요.',
            '6 m 50 cm − 1 m 30 cm = 5 m 20 cm예요.'
          ],
          explanation: '가장 긴 범고래(약 6 m 50 cm)에서 가장 짧은 바다거북(약 1 m 30 cm)을 빼면 약 ' + ans + '입니다.',
          parentTip: '교과서 80~81쪽 6종 바다 동물 표에서 최댓값과 최솟값을 찾아 차를 구하는 원형입니다.'
        };
      }
    },

    /* ======================== LV.4 ★심화 (8종 · 패밀리 최대 2종) ======================== */
    {
      id: 'u22_3_lv4_tape_find_overlap',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 4,
      family: 'f_tape_overlap',
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const a = rng.int(7, 13) * 10;
        const b = rng.int(6, 12) * 10;
        const ov = rng.pick([8, 12, 15, 18, 20, 25]);
        const total = a + b - ov;
        return {
          fp: 'u22_3_ovfind_' + a + '_' + b + '_' + ov,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l7',
          sourceTag: '★심화 · 겹친 길이 역산',
          prompt: '<b>' + a + ' cm</b>와 <b>' + b + ' cm</b>짜리 두 색테이프를 조금 겹쳐서 이어 붙였더니 전체 길이가 <b>' + total + ' cm</b>가 되었습니다. 겹친 부분의 길이는 몇 cm인가요?',
          visual: {
            type: 'tape-overlap',
            mode: 'overlap',
            labelA: a + ' cm',
            labelB: b + ' cm',
            labelOverlap: '? cm',
            totalLabel: '전체 ' + total + ' cm'
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(ov),
          answerDisplay: ov + ' cm',
          hints: [
            '겹치지 않았을 때의 전체 길이는 ' + a + ' + ' + b + ' = ' + (a + b) + ' cm예요.',
            '실제 전체 길이(' + total + ' cm)보다 얼마나 줄어들었는지 빼서 구해요.',
            (a + b) + ' − ' + total + ' = ' + ov + ' cm만큼 겹쳤어요.'
          ],
          explanation: '겹치지 않은 합은 ' + a + ' + ' + b + ' = ' + (a + b) + ' cm이므로 겹친 길이는 ' + (a + b) + ' − ' + total + ' = ' + ov + ' cm입니다.',
          parentTip: '‘겹친 만큼 전체 길이가 짧아진다’는 원리를 이용해 역산하는 사고력 문항입니다.'
        };
      }
    },
    {
      id: 'u22_3_lv4_three_tapes_overlap',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 4,
      family: 'f_tape_overlap',
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const each = rng.pick([30, 40, 50, 60]);
        const ov = rng.pick([5, 8, 10]);
        const sum3 = each + each + each;
        const ov2 = ov + ov;
        const ans = sum3 - ov2;
        return {
          fp: 'u22_3_3ov_' + each + '_' + ov,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l7',
          sourceTag: '★심화 · 세 장 겹치기',
          prompt: '길이가 모두 <b>' + each + ' cm</b>인 똑같은 색테이프 <b>3장</b>을 한 줄로 이어 붙였습니다. 겹친 부분이 각각 <b>' + ov + ' cm</b>일 때, 이어 붙인 전체 길이는 몇 cm인가요?',
          visual: {
            type: 'tape-overlap',
            mode: 'overlap3',
            labelEach: each + ' cm',
            labelOverlap: ov + ' cm',
            totalLabel: '전체 길이 = ? cm'
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(ans),
          answerDisplay: ans + ' cm (' + fmtLen(ans) + ')',
          hints: [
            '테이프 3장의 원래 길이 합은 ' + each + ' + ' + each + ' + ' + each + ' = ' + sum3 + ' cm예요.',
            '테이프 3장을 한 줄로 이으면 겹치는 곳은 모두 2군데(' + ov + ' + ' + ov + ' = ' + ov2 + ' cm)예요!',
            sum3 + ' − ' + ov2 + ' = ' + ans + ' cm예요.'
          ],
          explanation: '3장의 합은 ' + sum3 + ' cm이고 겹치는 곳 2군데의 합이 ' + ov2 + ' cm이므로 ' + sum3 + ' − ' + ov2 + ' = ' + ans + ' cm입니다.',
          parentTip: '‘테이프 3장 → 겹치는 곳은 3군데가 아니라 2군데!’임을 그림에서 직접 짚어 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv4_three_compare_chain',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 4,
      family: 'f_chain_infer',
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const a = rng.int(12, 18) * 10;
        const d1 = rng.pick([15, 20, 25, 30]);
        const d2 = rng.pick([10, 20, 35, 40]);
        const b = a + d1;
        const c = b - d2;
        return {
          fp: 'u22_3_chain_' + a + '_' + d1 + '_' + d2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l7',
          sourceTag: '★심화 · 세 길이 연쇄 추론',
          prompt: '세 줄넘기 ㉠, ㉡, ㉢의 길이에 대한 설명을 보고, <b>㉢의 길이</b>는 몇 cm인지 구해 보세요.',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: '㉠', value: a, text: fmtLen(a) },
              { label: '㉡', value: b, text: '㉠ + ' + d1 + ' cm', blank: true },
              { label: '㉢', value: c, text: '㉡ − ' + d2 + ' cm (= ?)', blank: true }
            ]
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(c),
          answerDisplay: c + ' cm (' + fmtLen(c) + ')',
          hints: [
            '먼저 ㉠을 cm로 바꾸면 ' + a + ' cm예요.',
            '㉡ = ' + a + ' + ' + d1 + ' = ' + b + ' cm예요.',
            '㉢ = ' + b + ' − ' + d2 + ' = ' + c + ' cm예요.'
          ],
          explanation: '㉠ = ' + a + ' cm → ㉡ = ' + a + ' + ' + d1 + ' = ' + b + ' cm → ㉢ = ' + b + ' − ' + d2 + ' = ' + c + ' cm입니다.',
          parentTip: '조건이 이어질 때는 ㉠ → ㉡ → ㉢ 순서로 값을 하나씩 적으며 풀게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv4_ruler_multi_measure',
      lessonIds: ['2-2-u3-l2', '2-2-u3-l7'],
      level: 4,
      family: 'f_ruler_repeat',
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const rulerLen = rng.pick([20, 30]);
        const times = rng.int(3, 5);
        const extra = rng.int(4, rulerLen - 4);
        const repeated = rulerLen * times;
        const total = repeated + extra;
        return {
          fp: 'u22_3_rmeas_' + rulerLen + '_' + times + '_' + extra,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l2',
          sourceTag: '★심화 · 짧은 자로 여러 번 재기',
          prompt: '길이가 <b>' + rulerLen + ' cm</b>인 자로 책상의 가로 길이를 재었더니 자로 꼭 <b>' + times + '번</b> 재고 <b>' + extra + ' cm</b>가 남았습니다. 책상의 가로 길이는 모두 몇 cm인가요?',
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(total),
          answerDisplay: total + ' cm' + (total >= 100 ? ' (' + fmtLen(total) + ')' : ''),
          hints: [
            rulerLen + ' cm 자를 ' + times + '번 이어서 잰 길이를 먼저 더해요.',
            repeatAddText(rulerLen, times) + ' = ' + repeated + ' cm예요.',
            '남은 ' + extra + ' cm를 더하면 ' + repeated + ' + ' + extra + ' = ' + total + ' cm예요.'
          ],
          explanation: rulerLen + ' cm를 ' + times + '번 더하면 ' + repeated + ' cm이고, 남은 ' + extra + ' cm를 더하면 ' + total + ' cm입니다.',
          parentTip: '짧은 자로 긴 물건을 잴 때 끝을 표시하고 이어 더하는 실제 활동과 연결해 보세요.'
        };
      }
    },
    {
      id: 'u22_3_lv4_span_estimate_calc',
      lessonIds: ['2-2-u3-l5', '2-2-u3-l7'],
      level: 4,
      family: 'f_body_multi',
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const span = rng.pick([10, 12, 15]);
        const count = rng.int(3, 5);
        const total = span * count;
        return {
          fp: 'u22_3_span_' + span + '_' + count,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l5',
          sourceTag: '★심화 · 한 뼘 어림 합산',
          prompt: name + '의 한 뼘 길이는 약 <b>' + span + ' cm</b>입니다. ' + H.withJosa(name, '이/가') + ' 책꽂이의 가로 길이를 한 뼘으로 재었더니 꼭 <b>' + count + '뼘</b>이었습니다. 책꽂이의 가로 길이는 약 몇 cm일까요?',
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(total),
          answerDisplay: '약 ' + total + ' cm',
          hints: [
            '1뼘이 약 ' + span + ' cm이므로 ' + span + ' cm를 ' + count + '번 더해요.',
            repeatAddText(span, count) + ' = ' + total + ' cm예요.'
          ],
          explanation: repeatAddText(span, count) + ' = ' + total + ' cm이므로 책꽂이의 가로 길이는 약 ' + total + ' cm입니다.',
          parentTip: '아이의 실제 한 뼘 길이를 자로 재어 보고 책상 길이를 어림해 보는 활동과 연결해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv4_mat_hw_unit_diff',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 4,
      family: 'f_unit_diff_mix',
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const wM = rng.int(3, 5), wC = rng.int(15, 40);
        const hM = rng.int(1, wM - 2), hC = rng.int(50, 85);
        const wTot = wM * 100 + wC;
        const hTot = hM * 100 + hC;
        const diff = wTot - hTot;
        const ansM = Math.floor(diff / 100);
        const ansCm = diff % 100;
        return {
          fp: 'u22_3_hwdiff_' + wTot + '_' + hTot,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l7',
          sourceTag: '익힘 52쪽 심화 · 혼합 단위 차',
          prompt: '돗자리의 가로는 <b>' + wM + ' m ' + wC + ' cm</b>이고, 세로는 <b>' + hTot + ' cm</b>입니다. 가로는 세로보다 얼마나 더 긴지 빈칸에 써넣으세요.',
          inputType: 'multi-slot',
          slots: [
            { id: 'm', label: 'm', maxLen: 2 },
            { id: 'cm', label: 'cm', maxLen: 2 }
          ],
          answer: [String(ansM), String(ansCm)],
          answerDisplay: ansM + ' m ' + ansCm + ' cm',
          hints: [
            '먼저 가로와 세로를 모두 cm로 바꾸면 ' + wTot + ' cm와 ' + hTot + ' cm예요.',
            wTot + ' − ' + hTot + ' = ' + diff + ' cm = ' + ansM + ' m ' + ansCm + ' cm예요.'
          ],
          explanation: hTot + ' cm = ' + hM + ' m ' + hC + ' cm이므로 받아내림하여 빼면 ' + ansM + ' m ' + ansCm + ' cm입니다.',
          parentTip: '익힘 52쪽 마무리 유형에 받아내림을 결합한 심화 문항입니다. 단위를 통일해 검산하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv4_stage_scale_est',
      lessonIds: ['2-2-u3-l6', '2-2-u3-l7'],
      level: 4,
      family: 'f_est_scale',
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const part = rng.pick([4, 5, 6]);
        const mult = rng.pick([3, 4]);
        const total = part * mult;
        const leftAfter = total - part;
        return {
          fp: 'u22_3_stage_' + part + '_' + mult,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l6',
          sourceTag: '익힘 51쪽 심화 · 비례 구간 어림',
          prompt: '무대 왼쪽 끝에서 마이크까지의 거리가 약 <b>' + part + ' m</b>입니다. 전체 무대의 길이가 이 거리의 약 <b>' + mult + '배</b>라면, 마이크에서 무대 오른쪽 끝까지의 남은 거리는 약 몇 m일까요?',
          visual: {
            type: 'path-distance',
            mode: 'scale',
            ratio: mult,
            partLabel: '약 ' + part + ' m',
            restLabel: '남은 거리 = 약 ? m',
            totalLabel: '전체 무대 길이 (약 ' + mult + '배)',
            leftLabel: '왼쪽 끝',
            midLabel: '마이크',
            rightLabel: '오른쪽 끝'
          },
          inputType: 'keypad',
          answerUnit: 'm',
          answer: String(leftAfter),
          answerDisplay: '약 ' + leftAfter + ' m',
          hints: [
            '먼저 전체 무대의 길이를 어림해요: ' + repeatAddText(part, mult) + ' = 약 ' + total + ' m',
            '마이크는 왼쪽 끝에서 약 ' + part + ' m 떨어진 곳에 있어요.',
            '남은 거리는 ' + total + ' − ' + part + ' = 약 ' + leftAfter + ' m예요.'
          ],
          explanation: '전체 무대 길이는 약 ' + repeatAddText(part, mult) + ' = ' + total + ' m이므로 남은 거리는 약 ' + total + ' − ' + part + ' = ' + leftAfter + ' m입니다.',
          parentTip: '익힘 51쪽 3번(마이크 기준 무대 어림)을 2단계 추론으로 확장한 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u22_3_lv4_robot_step_target_m',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 4,
      family: 'f_step_target',
      layoutWidth: 'full',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const pairs = [];
        [40, 50, 60].forEach(function (sl) {
          [2, 3, 4].forEach(function (st) {
            if ((sl * st) % 100 !== 0) pairs.push([sl, st]);
          });
        });
        const picked = rng.pick(pairs);
        const stepLen = picked[0];
        const steps = picked[1];
        const total = stepLen * steps;
        const targetM = Math.ceil(total / 100);
        const more = targetM * 100 - total;
        return {
          fp: 'u22_3_step_' + stepLen + '_' + steps,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          sourceTag: '★심화 · 목표 m 채우기',
          prompt: '한 걸음의 길이가 <b>' + stepLen + ' cm</b>인 로봇이 앞으로 <b>' + steps + '걸음</b> 걸었습니다. 로봇이 <b>' + targetM + ' m</b>를 채우려면 몇 cm를 더 걸어야 할까요?',
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(more),
          answerDisplay: more + ' cm',
          hints: [
            '로봇이 걸은 길이는 ' + repeatAddText(stepLen, steps) + ' = ' + total + ' cm예요.',
            targetM + ' m = ' + (targetM * 100) + ' cm예요.',
            (targetM * 100) + ' − ' + total + ' = ' + more + ' cm를 더 걸어야 해요.'
          ],
          explanation: '걸은 길이는 ' + repeatAddText(stepLen, steps) + ' = ' + total + ' cm이고 ' + targetM + ' m = ' + (targetM * 100) + ' cm이므로 ' + (targetM * 100) + ' − ' + total + ' = ' + more + ' cm 더 걸어야 합니다.',
          parentTip: '걸은 거리를 합한 뒤 목표 m를 cm로 바꾸어 빼는 3단계 추론 문항입니다.'
        };
      }
    },
    {
      id: 'u22_3_lv3_why_need_meter',
      lessonIds: ['2-2-u3-l1'],
      level: 3,
      family: 'f_unit_need',
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const place = rng.pick(['학교 복도의 길이', '운동장 달리기 트랙의 길이', '교실 칠판의 가로 길이']);
        const cmVal = rng.pick([600, 800, 900]);
        const mVal = cmVal / 100;
        const ans = '100 cm를 1 m로 묶어 나타내면 수가 간단해져 길이를 쉽게 가늠할 수 있다';
        return {
          fp: 'u22_3_wnm_' + cmVal + '_' + place.slice(0, 3),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          sourceTag: '★개념 특화 · 교과서 66쪽 m의 필요성',
          prompt: '<b>' + place + '</b>를 <b>' + cmVal + ' cm</b> 대신 <b>' + mVal + ' m</b>로 나타냈습니다. 긴 물건의 길이를 cm보다 큰 단위인 <b>m로 나타내면 편리한 점</b>은 무엇인가요?',
          visual: {
            type: 'clue-box',
            title: '두 가지 길이 표현 비교',
            clues: ['cm로 나타낼 때: <b>' + cmVal + ' cm</b>', 'm로 나타낼 때: <b>' + mVal + ' m</b>']
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            'm로 나타내면 물건의 실제 길이가 더 짧아진다',
            '1 m는 10 cm와 같아서 계산이 없어진다',
            '연필이나 지우개도 모두 m로만 나타내야 한다'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            cmVal + ' cm와 ' + mVal + ' m는 실제 길이는 똑같지만, ' + mVal + ' m가 훨씬 간단해요!'
          ],
          explanation: '긴 길이는 100 cm를 1 m로 묶어 나타내면 수가 간단해져 크기를 한눈에 가늠하기 편리합니다.',
          parentTip: '교과서 66쪽 도입 질문(‘왜 cm보다 큰 단위 1 m가 필요할까?’)을 원리적으로 다지는 문항입니다.'
        };
      }
    },
    {
      id: 'u22_3_lv4_card_0trap_order',
      lessonIds: ['2-2-u3-l1', '2-2-u3-l7'],
      level: 4,
      family: 'f_card_len_adv',
      layoutWidth: 'full',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const pair = rng.shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 2).sort(function (a, b) { return a - b; });
        const a = pair[0], b = pair[1]; // a < b
        const cards = rng.shuffle(['0', String(a), String(b)]);
        // 1 m 이상(m 자리가 0이 아닌) 만들 수 있는 길이 4개: a m 0b cm < a m b0 cm < b m 0a cm < b m a0 cm
        const askSecondShort = rng.bool();
        const ans = askSecondShort ? (a + ' m ' + b + '0 cm') : (b + ' m ' + a + ' cm');
        const c1 = a + ' m ' + b + ' cm';
        const c2 = a + ' m ' + b + '0 cm';
        const c3 = b + ' m ' + a + ' cm';
        const c4 = b + ' m ' + a + '0 cm';
        return {
          fp: 'u22_3_c0ord_' + a + '_' + b + '_' + (askSecondShort ? '2S' : '2L'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          sourceTag: '★심화 · 0 포함 수 카드 길이 순위',
          prompt: '수 카드 3장 <b>[' + cards.join(', ') + ']</b>' + ko.j(cards[2], '을/를') + ' 한 번씩만 사용하여 <b>1 m보다 긴 길이(□ m □□ cm)</b>를 만들려고 합니다. <b>두 번째로 ' + (askSecondShort ? '짧은' : '긴') + '</b> 길이는 어느 것인가요?',
          visual: { type: 'digit-cards', cards: cards },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [c1, c2, c3, c4]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '1 m보다 길려면 m 자리에 0이 올 수 없어요! 만들 수 있는 4가지 길이를 모두 적어 cm로 비교해 보세요.',
            '짧은 순서대로: ' + c1 + '(' + (a * 100 + b) + ' cm) < ' + c2 + '(' + (a * 100 + b * 10) + ' cm) < ' + c3 + '(' + (b * 100 + a) + ' cm) < ' + c4 + '(' + (b * 100 + a * 10) + ' cm)'
          ],
          explanation: '1 m보다 긴 길이는 ' + c1 + ' < ' + c2 + ' < ' + c3 + ' < ' + c4 + '이므로 두 번째로 ' + (askSecondShort ? '짧은' : '긴') + ' 길이는 ' + ans + '입니다.',
          parentTip: '덧셈·뺄셈 없이 1차시 자릿값 개념(0의 위치와 크기 비교)만으로 사고력을 깊게 파는 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u22_3_lv4_sparse_ruler_once',
      lessonIds: ['2-2-u3-l2', '2-2-u3-l7'],
      level: 4,
      family: 'f_sparse_ruler',
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const sets = [
          { marks: [0, 2, 7], can: [2, 5, 7], cant: 4 },
          { marks: [0, 3, 8], can: [3, 5, 8], cant: 4 },
          { marks: [1, 4, 9], can: [3, 5, 8], cant: 6 },
          { marks: [2, 5, 11], can: [3, 6, 9], cant: 7 }
        ];
        const sc = rng.pick(sets);
        const ans = sc.cant + ' cm';
        return {
          fp: 'u22_3_spro_' + sc.marks.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l2',
          sourceTag: '★심화 · 낡은 자 눈금 추론',
          prompt: '눈금이 <b>' + sc.marks.join(', ') + '</b>만 남아 있는 낡은 자가 있습니다. 이 자를 <b>딱 한 번만</b> 대어 잴 수 <b>없는</b> 길이는 어느 것인가요?',
          visual: {
            type: 'ruler-error',
            mode: 'sparse',
            minVal: 0,
            maxVal: 12,
            marks: sc.marks,
            caption: '남아 있는 눈금: ' + sc.marks.join(' cm, ') + ' cm'
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, sc.can.map(function (v) { return v + ' cm'; })),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '두 눈금 사이의 거리를 모두 구해 보세요!',
            '잴 수 있는 길이는 ' + (sc.marks[1] - sc.marks[0]) + ' cm, ' + (sc.marks[2] - sc.marks[1]) + ' cm, ' + (sc.marks[2] - sc.marks[0]) + ' cm 세 가지예요.'
          ],
          explanation: '두 눈금의 차로 한 번에 잴 수 있는 길이는 ' + sc.can.join(' cm, ') + ' cm이므로 ' + ans + '의 길이는 한 번에 잴 수 없습니다.',
          parentTip: '‘길이는 끝 눈금 − 시작 눈금’ 원리를 거꾸로 활용해 눈금 조합을 탐구하는 2차시 전용 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u22_3_lv4_add_target_exact_m',
      lessonIds: ['2-2-u3-l3', '2-2-u3-l7'],
      level: 4,
      family: 'f_add_pair_target',
      layoutWidth: 'full',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const targetM = rng.pick([4, 5]);
        const labels = ['가', '나', '다', '라'];
        const m1 = rng.int(1, targetM - 2);
        const m2 = targetM - 1 - m1;
        const c1 = rng.pick([35, 45, 55, 65]);
        const c2 = 100 - c1;
        const w1 = (m1 * 100) + rng.pick([20, 30]);
        const w2 = (m2 * 100) + rng.pick([15, 25]);
        const raw = rng.shuffle([
          { val: m1 * 100 + c1, ok: true },
          { val: m2 * 100 + c2, ok: true },
          { val: w1, ok: false },
          { val: w2, ok: false }
        ]);
        const hits = [];
        const cards = raw.map(function (it, i) {
          if (it.ok) hits.push(labels[i]);
          return labels[i] + ': ' + fmtLen(it.val);
        });
        const ans = hits.join(', ');
        const wrongPairs = [];
        for (let i = 0; i < 4; i++) {
          for (let j = i + 1; j < 4; j++) {
            const p = labels[i] + ', ' + labels[j];
            if (p !== ans) wrongPairs.push(p);
          }
        }
        return {
          fp: 'u22_3_atem_' + targetM + '_' + m1 + '_' + c1 + '_' + hits.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l3',
          sourceTag: '★심화 · 딱 맞는 m 합 짝 찾기',
          prompt: '네 색테이프 중에서 <b>두 개를 겹치지 않게 이어 붙여</b> 길이가 딱 <b>' + targetM + ' m</b>가 되게 하려고 합니다. 어느 두 색테이프를 고르면 될까요?',
          visual: { type: 'digit-cards', cards: cards, fullWidth: true },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, rng.shuffle(wrongPairs).slice(0, 3)),
          answer: ans,
          answerDisplay: ans + ' (' + fmtLen(m1 * 100 + c1) + ' + ' + fmtLen(m2 * 100 + c2) + ' = ' + targetM + ' m)',
          hints: [
            'cm끼리 더해서 딱 100 cm(= 1 m)가 되는 짝을 먼저 찾아보세요!',
            c1 + ' cm + ' + c2 + ' cm = 100 cm = 1 m이므로 m끼리 합(' + (m1 + m2) + ' m)과 더해 딱 ' + targetM + ' m가 돼요.'
          ],
          explanation: fmtLen(m1 * 100 + c1) + ' + ' + fmtLen(m2 * 100 + c2) + ' = ' + targetM + ' m이므로 ' + ko.w(ans, '을/를') + ' 고르면 됩니다.',
          parentTip: '뺄셈 없이 3차시 순수 덧셈과 100 cm 받아올림 짝꿍 원리만으로 해결하는 심화 문항입니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-2-u3', templates);
})(window);
