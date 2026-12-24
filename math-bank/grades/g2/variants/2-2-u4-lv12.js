/* =========================================================
   grades/g2/variants/2-2-u4-lv12.js · 2학년 2학기 4단원 [시각과 시간] 변형·오개념·PDF전용 Lv.1~2 (15종)
   - 공용 9종(인과형 오개념 6종 + 변형 3종) + PDF전용(paperOnly) 6종 (바늘 그리기 2 · 선 잇기 3 · 시간 띠 색칠 1)
   - 단순 계산 회귀 가짜 오개념 제거 → 틀린 까닭을 직접 진단하는 원인 진단형으로 교체
   - 선행·표현 금지: 초(seconds), 윤년(2월 29일), ÷ 기호, UI 버튼 문구 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  function fmtClock(h, m) {
    return m === 0 ? (h + '시') : (h + '시 ' + m + '분');
  }

  function fmtDur(tot) {
    const h = Math.floor(tot / 60);
    const m = tot % 60;
    if (h === 0) return m + '분';
    if (m === 0) return h + '시간';
    return h + '시간 ' + m + '분';
  }

  function addMinutes(h, m, delta) {
    let total = ((h % 12) * 60 + m + delta) % 720;
    if (total < 0) total += 720;
    const nh = Math.floor(total / 60) || 12;
    const nm = total % 60;
    return { h: nh, m: nm };
  }

  MathBank.helpers.registerVariants('2-2-u4', [
    /* ==================== Lv.1 변형·오개념·PDF전용 (7종) ==================== */
    {
      id: 'u22_4_v1_repr_clock_sector',
      lessonIds: ['2-2-u4-l4', '2-2-u4-l5'],
      level: 1,
      family: 'f_elapsed_basic',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const h = rng.int(1, 10);
        const m1 = rng.pick([5, 10, 15, 20]);
        const dur = rng.pick([15, 20, 25, 30, 35]);
        const m2 = m1 + dur;
        const choices = H.buildNumChoices(rng, dur, [dur / 5, dur + 5, Math.max(5, dur - 5)], { min: 5, max: 55, unit: '분' });
        return {
          fp: 'u22_4_v1_cs_' + h + '_' + m1 + '_' + dur,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l5',
          prompt: '시계의 색칠된 부분만큼 긴바늘이 움직였습니다. <b>' + h + '시 ' + m1 + '분</b>부터 <b>' + h + '시 ' + m2 + '분</b>까지 걸린 시간은 몇 분인가요?',
          visual: {
            type: 'clock-diag',
            h: h,
            m: m2,
            sector: { fromMin: m1, toMin: m2, color: '#FDE68A' },
            label: h + '시 ' + m1 + '분 → ' + h + '시 ' + m2 + '분'
          },
          inputType: 'choice',
          choices: choices,
          answer: dur + '분',
          answerDisplay: dur + '분',
          hints: [
            '긴바늘이 큰 눈금 한 칸을 움직일 때마다 5분씩 지나요.',
            m2 + '분 − ' + m1 + '분 = ' + dur + '분이에요.'
          ],
          explanation: m2 + ' − ' + m1 + ' = ' + dur + '분입니다.',
          parentTip: '부채꼴 색칠 영역의 5분 칸 수를 세거나 끝 분에서 시작 분을 빼서 구하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_4_v1_repr_clock_to_digital',
      lessonIds: ['2-2-u4-l1', '2-2-u4-l2'],
      level: 1,
      family: 'f_read_1min',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const isL1 = ctx && ctx.lessonId === '2-2-u4-l1';
        const h = rng.int(1, 11);
        const m = isL1 ? rng.pick([5, 15, 25, 35, 45, 55]) : rng.pick([7, 12, 18, 24, 34, 42]);
        const ans = h + ':' + String(m).padStart(2, '0');
        return {
          fp: 'u22_4_v1_c2d_' + h + '_' + m,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l2',
          prompt: '바늘시계가 가리키는 시각을 디지털 시계로 바르게 나타낸 것은 어느 것인가요?',
          visual: { type: 'clock-diag', h: h, m: m, mode: 'normal' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            (h + 1) + ':' + String(m).padStart(2, '0'),
            h + ':' + String(Math.min(59, m + 5)).padStart(2, '0'),
            h + ':' + String(Math.max(1, m - 5)).padStart(2, '0')
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '짧은바늘은 ' + ko.w(h, '을/를') + ' 지나 ' + (h + 1) + ' 쪽으로 가고 있어요.',
            isL1 ? '긴바늘이 가리키는 숫자에 5씩 뛰어 세어 분을 구해요.' : '5분 눈금에서 작은 눈금 1분씩 이어 세어 ' + m + '분을 읽어요.'
          ],
          explanation: '짧은바늘이 ' + ko.w(h, '과/와') + ' ' + (h + 1) + ' 사이, 긴바늘이 ' + m + '분을 가리키므로 ' + ans + '입니다.',
          parentTip: '바늘시계와 디지털 시계 표기를 자유롭게 오가는 연습입니다.'
        };
      }
    },
    {
      id: 'u22_4_v1_misc_min_read_why',
      lessonIds: ['2-2-u4-l1'],
      level: 1,
      family: 'f_read_5min',
      misconception: true,
      misconceptionCode: 'MIN_HAND_READ_NUM_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const h = rng.int(2, 10);
        const num = rng.pick([2, 3, 4, 7, 8, 9]);
        const m = num * 5;
        const wrong = h + '시 ' + num + '분';
        const right = h + '시 ' + m + '분';
        const ans = '긴바늘 숫자 ' + ko.w(num, '은/는') + ' ' + m + '분인데 숫자 그대로 읽음';
        return {
          fp: 'u22_4_v1_mrw_' + h + '_' + num,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l1',
          prompt: H.withJosa(name, '이/가') + ' 시계를 보고 <b>' + wrong + '</b>이라고 잘못 읽었습니다. <b>틀린 까닭</b>으로 알맞은 것은?',
          visual: { type: 'clock-diag', h: h, m: m, mode: 'normal', label: name + ': ' + wrong + '?' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '짧은바늘과 긴바늘을 서로 바꾸어 읽음',
            '짧은바늘이 가리키는 시를 1 크게 읽음',
            '긴바늘이 12를 넘어가서 시가 바뀜'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 시각: ' + right + ')',
          hints: [
            '시계에서 긴바늘이 숫자 1칸 이동할 때마다 5분씩 지나요.',
            '숫자 ' + ko.w(num, '은/는') + ' 5 × ' + num + ' = ' + m + '분인데 그대로 ' + num + '분이라고 읽었어요.'
          ],
          explanation: '긴바늘이 숫자 ' + ko.w(num, '을/를') + ' 가리키면 ' + m + '분인데 숫자 그대로 읽어 틀렸습니다. 바른 시각은 ' + right + '입니다.',
          parentTip: '익힘 55쪽 5번(7시 3분 → 7시 15분) 오개념 원인 진단형입니다.'
        };
      }
    },
    {
      id: 'u22_4_v1_misc_near_next_why',
      lessonIds: ['2-2-u4-l1', '2-2-u4-l2'],
      level: 1,
      family: 'f_near_hour',
      misconception: true,
      misconceptionCode: 'CLOCK_NEAR_NEXT_H_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const h = rng.int(2, 10);
        const m = rng.pick([45, 50, 55]);
        const nextH = h + 1;
        const wrong = nextH + '시 ' + m + '분';
        const right = h + '시 ' + m + '분';
        const ans = '긴바늘이 아직 12를 지나지 않아 ' + nextH + '시 전임';
        return {
          fp: 'u22_4_v1_nnw_' + h + '_' + m,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l2',
          prompt: H.withJosa(name, '이/가') + ' 시계를 보고 <b>' + wrong + '</b>이라고 잘못 읽었습니다. <b>틀린 까닭</b>으로 알맞은 것은?',
          visual: { type: 'clock-diag', h: h, m: m, mode: 'normal', label: name + ': ' + wrong + '?' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '긴바늘이 가리키는 분을 5분 적게 읽음',
            '짧은바늘이 ' + ko.w(nextH, '을/를') + ' 이미 지나갔기 때문',
            '긴바늘 숫자를 그대로 분으로 읽었기 때문'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 시각: ' + right + ')',
          hints: [
            '짧은바늘이 ' + nextH + '에 가까워 보여도 긴바늘이 아직 12에 닿지 않았어요.',
            '따라서 ' + nextH + '시가 아니라 ' + h + '시 ' + m + '분이에요.'
          ],
          explanation: '긴바늘이 12를 넘기 전이므로 아직 ' + nextH + '시가 아닙니다. 바른 시각은 ' + right + '입니다.',
          parentTip: '3시 50분을 4시 50분으로 읽는 대표 오개념의 원인을 스스로 짚어 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_4_p1_draw_clock_5min',
      lessonIds: ['2-2-u4-l1'],
      level: 1,
      family: 'f_read_5min',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const h = rng.int(1, 11);
        const m = rng.pick([10, 20, 25, 35, 40, 50]);
        const target = fmtClock(h, m);
        const nh = h === 12 ? 1 : h + 1;
        return {
          fp: 'u22_4_p1_dc5_' + h + '_' + m,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l1',
          paperOnly: true,
          sourceTag: '교과서 87쪽 원형 · PDF 바늘 그리기',
          prompt: '시계에 <b>' + target + '</b>을 짧은바늘과 긴바늘로 바르게 그려 나타내 보세요.',
          visual: { type: 'analog-clock', mode: 'draw-blank', label: target },
          inputType: 'paper-draw',
          drawGuide: '※ 짧은바늘(' + ko.w(h, '과/와') + ' ' + nh + ' 사이)과 긴바늘(숫자 ' + (m / 5) + ')을 구별해 그려 보세요.',
          answer: target,
          answerDisplay: '짧은바늘: ' + ko.w(h, '과/와') + ' ' + nh + ' 사이 / 긴바늘: 숫자 ' + (m / 5),
          hints: [
            '짧은바늘은 ' + ko.w(h, '과/와') + ' ' + nh + ' 사이, 긴바늘은 숫자 ' + ko.w(m / 5, '을/를') + ' 향하게 그려요.'
          ],
          explanation: '짧은바늘을 ' + ko.w(h, '과/와') + ' ' + nh + ' 사이에, 긴바늘을 숫자 ' + (m / 5) + '(' + m + '분)에 맞추어 그리면 됩니다.',
          scoringCriteria: '짧은바늘·긴바늘 길이 구분 + 짧은바늘(' + h + '~' + nh + ' 사이) + 긴바늘(숫자 ' + (m / 5) + ') 정확 시 정답',
          parentTip: '교과서 87쪽 3번(시계에 시각 나타내기) PDF 원형입니다.'
        };
      }
    },
    {
      id: 'u22_4_p1_match_clock_1min',
      lessonIds: ['2-2-u4-l2'],
      level: 1,
      family: 'f_read_1min',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const pool = [
          { left: '2시 14분', right: '2:14' },
          { left: '5시 38분', right: '5:38' },
          { left: '7시 12분', right: '7:12' },
          { left: '9시 47분', right: '9:47' },
          { left: '11시 23분', right: '11:23' }
        ];
        const picked = rng.shuffle(pool).slice(0, 4);
        const leftList = picked.map(function (p) { return p.left; });
        let rightList = rng.shuffle(picked.map(function (p) { return p.right; }));
        if (picked.every(function (p, i) { return rightList[i] === p.right; })) {
          rightList = rightList.slice(1).concat([rightList[0]]);
        }
        const ansText = picked.map(function (p) { return p.left + ' = ' + p.right; }).join(', ');
        return {
          fp: 'u22_4_p1_mc1_' + picked.map(function (p) { return p.right; }).join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l2',
          paperOnly: true,
          sourceTag: '익힘 56쪽 원형 · PDF 같은 시각 선 잇기',
          prompt: '<b>같은 시각</b>을 나타내는 것끼리 <b>선으로 이어 보세요</b>.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 왼쪽의 시각과 오른쪽 디지털 시각을 연필로 이어 보세요.',
          answer: ansText,
          answerDisplay: ansText,
          hints: ['시와 분을 차례대로 확인하며 같은 시각끼리 이어 보세요.'],
          explanation: ansText + '로 연결하면 바릅니다.',
          scoringCriteria: '4쌍을 모두 알맞게 선으로 이었으면 정답',
          parentTip: '익힘 56쪽 2번(같은 시각끼리 이어 보기) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_4_p1_match_time_units',
      lessonIds: ['2-2-u4-l8'],
      level: 1,
      family: 'f_cal_unit',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const pairs = [
          { left: '1시간', right: '60분' },
          { left: '1일', right: '24시간' },
          { left: '1주일', right: '7일' },
          { left: '1년', right: '12개월' }
        ];
        const leftList = pairs.map(function (p) { return p.left; });
        let rightList = rng.shuffle(pairs.map(function (p) { return p.right; }));
        if (pairs.every(function (p, i) { return rightList[i] === p.right; })) {
          rightList = rightList.slice(1).concat([rightList[0]]);
        }
        const ansText = '1시간=60분, 1일=24시간, 1주일=7일, 1년=12개월';
        return {
          fp: 'u22_4_p1_mtu',
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l8',
          paperOnly: true,
          sourceTag: '교과서 102쪽 원형 · PDF 시간 단위 선 잇기',
          prompt: '<b>같은 시간</b>을 나타내는 단위끼리 <b>선으로 이어 보세요</b>.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 1시간, 1일, 1주일, 1년과 같은 시간을 연필로 이어 보세요.',
          answer: ansText,
          answerDisplay: ansText,
          hints: ['1시간=60분, 1일=24시간, 1주일=7일, 1년=12개월을 떠올려 이어 보세요.'],
          explanation: ansText + '로 연결하면 바릅니다.',
          scoringCriteria: '4쌍을 모두 알맞게 선으로 이었으면 정답',
          parentTip: '교과서 102쪽 2번 단원 정리 핵심 단위 선 잇기 원형입니다.'
        };
      }
    },

    /* ==================== Lv.2 변형·오개념·PDF전용 (7종) ==================== */
    {
      id: 'u22_4_v2_misc_min_before_why',
      lessonIds: ['2-2-u4-l3'],
      level: 2,
      family: 'f_before_read',
      misconception: true,
      misconceptionCode: 'MIN_BEFORE_SAME_H_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const h = rng.int(2, 10);
        const beforeMin = rng.pick([5, 10, 15]);
        const m = 60 - beforeMin;
        const nextH = h + 1;
        const wrongSameH = h + '시 ' + beforeMin + '분 전';
        const rightAns = nextH + '시 ' + beforeMin + '분 전';
        const ans = '곧 될 시각인 ' + nextH + '시가 아니라 지나간 ' + h + '시를 기준으로 읽음';
        return {
          fp: 'u22_4_v2_mbw_' + h + '_' + beforeMin,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l3',
          prompt: '시계는 <b>' + h + '시 ' + m + '분</b>을 가리키고 있습니다. ' + H.withJosa(name, '이/가') + ' 이것을 <b>' + wrongSameH + '</b>이라고 잘못 읽은 까닭은?',
          visual: { type: 'clock-diag', h: h, m: m, mode: 'normal', label: name + ': ' + wrongSameH + '?' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '남은 분이 ' + beforeMin + '분이 아니라 ' + m + '분임',
            '1시간이 100분인데 60분으로 계산함',
            '바르게 읽어서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 읽기: ' + rightAns + ')',
          hints: [
            h + '시 ' + m + '분에서 ' + beforeMin + '분이 더 지나면 ' + nextH + '시 정각이 돼요.',
            '‘몇 시 몇 분 전’은 곧 다가올 정시(' + nextH + '시)를 기준으로 읽어야 해요.'
          ],
          explanation: h + '시 ' + m + '분은 ' + nextH + '시가 되기 ' + beforeMin + '분 전이므로 ' + rightAns + '이라고 읽어야 합니다.',
          parentTip: '7시 50분을 ‘7시 10분 전’으로 읽는 대표 오개념의 원인을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u22_4_v2_misc_hour_100min_why',
      lessonIds: ['2-2-u4-l4'],
      level: 2,
      family: 'f_hr_min_conv',
      misconception: true,
      misconceptionCode: 'HOUR_100_MIN_WHY',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const h = rng.pick([1, 2]);
        const m = rng.pick([15, 20, 25, 30, 35]);
        const rightAns = h * 60 + m;
        const wrong100 = h * 100 + m;
        const ans = '1시간은 60분인데 100분으로 착각해 바꿈';
        return {
          fp: 'u22_4_v2_h100w_' + h + '_' + m,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l4',
          prompt: H.withJosa(name, '이/가') + ' <b>' + h + '시간 ' + m + '분</b>을 <b>' + wrong100 + '분</b>이라고 잘못 바꾸었습니다. 틀린 까닭으로 알맞은 것은?',
          visual: { type: 'formula-card', html: '<b>' + h + '시간 ' + m + '분</b> &nbsp;≠&nbsp; <b>' + wrong100 + '분</b> (?)' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '1시간은 24분인데 100분으로 바꿈',
            m + '분을 더하지 않고 빼 버림',
            '시간과 분의 단위를 서로 바꾸어 씀'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 답: ' + rightAns + '분)',
          hints: [
            '1 m = 100 cm와 달리 1시간은 60분이에요!',
            h + '시간 ' + m + '분 = ' + (h * 60) + ' + ' + m + ' = ' + rightAns + '분이에요.'
          ],
          explanation: '1시간은 100분이 아니라 60분이므로 바른 답은 ' + rightAns + '분입니다.',
          parentTip: '3단원(1 m = 100 cm) 직후에 1시간 = 100분으로 혼동하는 대표 오개념을 진단합니다.'
        };
      }
    },
    {
      id: 'u22_4_v2_timeline_end',
      lessonIds: ['2-2-u4-l5'],
      level: 2,
      family: 'f_end_time',
      patternType: 'blank-shift',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const h = rng.int(1, 7);
        const m1 = rng.pick([30, 40, 45]);
        const addM = rng.pick([30, 40, 45]);
        const totM = m1 + addM;
        const endH = h + Math.floor(totM / 60);
        const endM = totM % 60;
        const ans = fmtClock(endH, endM);
        return {
          fp: 'u22_4_v2_tl_' + h + '_' + m1 + '_' + addM,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l5',
          prompt: '시간 수직선을 보고 <b>?</b>에 알맞은 시각을 고르세요.',
          visual: {
            type: 'time-line',
            nodes: [{ label: fmtClock(h, m1) }, { label: '?', blank: true }],
            hops: ['+' + addM + '분']
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            h + '시 ' + totM + '분',
            fmtClock(endH + 1, endM),
            fmtClock(endH, (endM + 10) % 60)
          ], [fmtClock(endH, (endM + 5) % 60)]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            m1 + '분에 ' + addM + '분을 더하면 ' + totM + '분이에요.',
            '60분은 1시간이므로 ' + totM + '분 = ' + fmtDur(totM) + ' → ' + ans + '이에요.'
          ],
          explanation: m1 + ' + ' + addM + ' = ' + totM + '분 = ' + fmtDur(totM) + '이므로 도착 시각은 ' + ans + '입니다.',
          parentTip: '분이 60을 넘으면 60분을 1시간으로 받아올려 주는 연습입니다.'
        };
      }
    },
    {
      id: 'u22_4_v2_misc_cal_week10_why',
      lessonIds: ['2-2-u4-l7'],
      level: 2,
      family: 'f_cal_shift',
      misconception: true,
      misconceptionCode: 'CAL_WEEK_10_DAYS_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const month = rng.pick([3, 5, 7, 8, 10]);
        const startDow = rng.int(0, 6);
        const day1 = rng.int(5, 16);
        const rightDay = day1 + 7;
        const wrongDay = day1 + 10;
        const ans = '1주일은 7일인데 10일로 착각해 더함';
        return {
          fp: 'u22_4_v2_cw10_' + month + '_' + day1,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l7',
          prompt: H.withJosa(name, '이/가') + ' <b>' + month + '월 ' + day1 + '일</b>의 1주일 뒤를 <b>' + month + '월 ' + wrongDay + '일</b>이라고 잘못 구했습니다. 틀린 까닭으로 알맞은 것은?',
          visual: {
            type: 'mini-calendar',
            month: month, startDow: startDow, daysInMonth: 31,
            highlights: [{ day: day1, tag: '기준' }]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '1주일은 12일인데 10일만 더함',
            '1주일 뒤는 더하는 게 아니라 빼야 함',
            '달력에서 바로 위 칸으로 올라가야 함'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 날짜: ' + month + '월 ' + rightDay + '일)',
          hints: [
            '달력의 한 줄은 일요일부터 토요일까지 모두 7일이에요.',
            '1주일 뒤는 ' + day1 + ' + 7 = ' + rightDay + '일이에요.'
          ],
          explanation: '1주일은 10일이 아니라 7일이므로 ' + day1 + ' + 7 = ' + rightDay + '일이어야 합니다.',
          parentTip: '달력에서 1주일 뒤는 바로 아래 칸(+7일)임을 눈으로 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_4_p2_match_before_clock',
      lessonIds: ['2-2-u4-l3'],
      level: 2,
      family: 'f_before_read',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const pairs = [
          { left: '2시 50분', right: '3시 10분 전' },
          { left: '5시 55분', right: '6시 5분 전' },
          { left: '7시 45분', right: '8시 15분 전' },
          { left: '10시 52분', right: '11시 8분 전' }
        ];
        const leftList = pairs.map(function (p) { return p.left; });
        let rightList = rng.shuffle(pairs.map(function (p) { return p.right; }));
        if (pairs.every(function (p, i) { return rightList[i] === p.right; })) {
          rightList = rightList.slice(1).concat([rightList[0]]);
        }
        const ansText = pairs.map(function (p) { return p.left + ' = ' + p.right; }).join(', ');
        return {
          fp: 'u22_4_p2_mbc',
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l3',
          paperOnly: true,
          sourceTag: '익힘 58쪽 원형 · PDF 몇 분 전 선 잇기',
          prompt: '<b>같은 시각</b>을 나타낸 것끼리 <b>선으로 이어 보세요</b>.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 다음 정시까지 남은 분을 구해 같은 시각끼리 연필로 이어 보세요.',
          answer: ansText,
          answerDisplay: ansText,
          hints: ['60에서 분을 빼면 다음 정시까지 남은 분을 알 수 있어요.'],
          explanation: ansText + '로 연결하면 바릅니다.',
          scoringCriteria: '4쌍을 모두 알맞게 선으로 이었으면 정답',
          parentTip: '익힘 58쪽 3번(같은 시각 선 잇기) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_4_p2_draw_clock_before',
      lessonIds: ['2-2-u4-l3', '2-2-u4-l4'],
      level: 2,
      family: 'f_before_read',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const isAfter60 = lid === '2-2-u4-l4' ? true : (lid === '2-2-u4-l3' ? false : rng.bool());
        if (isAfter60) {
          const h = rng.int(1, 9);
          const m = rng.pick([15, 20, 30, 40]);
          const endH = h + 1;
          return {
            fp: 'u22_4_p2_dcb_60_' + h + '_' + m,
            lessonId: '2-2-u4-l4',
            paperOnly: true,
            sourceTag: '익힘 60쪽 원형 · PDF 60분 후 바늘 그리기',
            prompt: '그림 그리기를 <b>60분 동안</b> 했습니다. 시작한 시각을 보고 오른쪽 빈 시계에 <b>끝낸 시각</b>을 그려 보세요.',
            visual: {
              type: 'analog-clock',
              mode: 'draw-blank',
              clocks: [
                { h: h, m: m, label: '시작: ' + fmtClock(h, m) },
                { blank: true, label: '끝낸 시각' }
              ],
              arrowLabel: '+60분'
            },
            inputType: 'paper-draw',
            drawGuide: '※ 60분 = 1시간 뒤의 시각을 짧은바늘과 긴바늘로 그려 보세요.',
            answer: fmtClock(endH, m),
            answerDisplay: fmtClock(endH, m) + ' (짧은바늘: ' + ko.w(endH, '과/와') + ' ' + (endH + 1) + ' 사이, 긴바늘: 숫자 ' + (m / 5) + ')',
            hints: ['60분은 1시간이므로 ' + fmtClock(h, m) + '에서 1시간 뒤인 ' + fmtClock(endH, m) + '을 그려요.'],
            explanation: '60분 = 1시간이므로 끝낸 시각은 ' + fmtClock(endH, m) + '입니다.',
            scoringCriteria: '오른쪽 시계에 ' + fmtClock(endH, m) + ' 바늘을 정확히 그리면 정답',
            parentTip: '익힘 60쪽 3번(60분 후 끝낸 시각 그리기) 원형입니다.'
          };
        }
        const nh = rng.int(3, 11);
        const rem = rng.pick([5, 10]);
        const h = nh - 1;
        const m = 60 - rem;
        return {
          fp: 'u22_4_p2_dcb_bf_' + nh + '_' + rem,
          lessonId: '2-2-u4-l3',
          paperOnly: true,
          sourceTag: '교과서 91쪽·익힘 59쪽 · PDF 몇 분 전 그리기',
          prompt: '빈 시계에 <b>' + nh + '시 ' + rem + '분 전</b>을 짧은바늘과 긴바늘로 바르게 그려 나타내 보세요.',
          visual: { type: 'analog-clock', mode: 'draw-blank', label: nh + '시 ' + rem + '분 전' },
          inputType: 'paper-draw',
          drawGuide: '※ 먼저 몇 시 몇 분인지 바꾼 뒤 짧은바늘과 긴바늘을 그려 보세요.',
          answer: fmtClock(h, m),
          answerDisplay: fmtClock(h, m) + ' (짧은바늘: ' + nh + '에 가깝게 ' + h + '~' + nh + ' 사이, 긴바늘: 숫자 ' + (m / 5) + ')',
          hints: [nh + '시 ' + rem + '분 전은 ' + fmtClock(h, m) + '이에요.'],
          explanation: nh + '시 ' + rem + '분 전은 ' + fmtClock(h, m) + '이므로 짧은바늘을 ' + ko.w(h, '과/와') + ' ' + nh + ' 사이, 긴바늘을 숫자 ' + (m / 5) + '에 그립니다.',
          scoringCriteria: fmtClock(h, m) + ' 위치에 짧은바늘·긴바늘을 구분해 그리면 정답',
          parentTip: '교과서 91쪽 3번·익힘 59쪽 4번(9시 5분 전 그리기) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_4_p2_draw_time_strip',
      lessonIds: ['2-2-u4-l4', '2-2-u4-l5'],
      level: 2,
      family: 'f_time_strip',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const startHr = rng.pick([8, 9]);
        const startM = rng.pick([10, 20, 30]);
        const dur = rng.pick([60, 70, 80, 90]);
        const endClock = addMinutes(startHr, startM, dur);
        return {
          fp: 'u22_4_p2_dts_' + startHr + '_' + startM + '_' + dur,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l5',
          paperOnly: true,
          sourceTag: '익힘 60·62쪽 원형 · PDF 시간 띠 색칠',
          prompt: '축구를 <b>' + fmtClock(startHr, startM) + '</b>에 시작하여 <b>' + fmtClock(endClock.h, endClock.m) + '</b>에 끝냈습니다. 걸린 시간을 <b>시간 띠에 색칠</b>하고 모두 몇 분인지 써 보세요.',
          visual: {
            type: 'time-strip-bar',
            mode: 'hour-10min',
            startHour: startHr,
            hours: 2,
            blank: true,
            caption: '※ ' + fmtClock(startHr, startM) + '부터 ' + fmtClock(endClock.h, endClock.m) + '까지 색칠해 보세요. (1칸 = 10분)'
          },
          inputType: 'paper-draw',
          needsAnswerBox: true,
          answerUnit: '분',
          drawGuide: '※ 10분 눈금을 따라 ' + (dur / 10) + '칸 색칠하고 걸린 시간을 써 보세요.',
          answer: String(dur),
          answerDisplay: dur + '분 (' + fmtDur(dur) + ', ' + (dur / 10) + '칸 색칠)',
          hints: ['1칸이 10분이므로 ' + fmtClock(startHr, startM) + ' 눈금부터 ' + fmtClock(endClock.h, endClock.m) + ' 눈금까지 색칠해 칸 수를 세어 보세요.'],
          explanation: (dur / 10) + '칸이 색칠되므로 걸린 시간은 ' + dur + '분(' + fmtDur(dur) + ')입니다.',
          scoringCriteria: fmtClock(startHr, startM) + '~' + fmtClock(endClock.h, endClock.m) + ' 정확히 색칠 + 답 ' + dur + '분(또는 ' + fmtDur(dur) + ') 기재 시 정답',
          parentTip: '익힘 60쪽 2번·62쪽 2번(시간 띠 색칠하고 걸린 시간 구하기) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_4_v2_misc_noon_midnight_why',
      lessonIds: ['2-2-u4-l6'],
      level: 2,
      family: 'f_am_pm',
      misconception: true,
      misconceptionCode: 'NOON_MIDNIGHT_BOUNDARY_ERR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const askNoon = rng.bool();
        const ans = askNoon
          ? '낮 12시부터 밤 12시까지가 오후이므로 낮 12시 이후인 낮 1시는 오후임'
          : '전날 밤 12시부터 낮 12시까지가 오전이므로 새벽 2시는 오전임';
        return {
          fp: 'u22_4_v2_nmw_' + (askNoon ? 'N' : 'M'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l6',
          sourceTag: '★개념 특화 · 교과서 97쪽 오전·오후 경계',
          prompt: askNoon
            ? (H.withJosa(name, '이/가') + ' “아직 해가 환하게 떠 있으니까 <b>낮 1시</b>는 <b>오전 1시</b>야!”라고 잘못 말했습니다. 틀린 까닭은?')
            : (H.withJosa(name, '이/가') + ' “깜깜한 밤이니까 <b>새벽 2시</b>는 <b>오후 2시</b>야!”라고 잘못 말했습니다. 틀린 까닭은?'),
          visual: {
            type: 'clue-box',
            title: '하루의 오전과 오후 기준',
            clues: ['밤 12시 ~ 낮 12시: <b>오전 (12시간)</b>', '낮 12시 ~ 밤 12시: <b>오후 (12시간)</b>']
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '해가 떠 있으면 언제나 오전이고 어두우면 언제나 오후임',
            '하루는 오전 24시간과 오후 24시간으로 나뉘기 때문',
            '낮 12시와 밤 12시는 똑같은 시각이기 때문'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '오전과 오후는 해의 밝기가 아니라 ‘낮 12시’와 ‘밤 12시’를 기준으로 나뉘어요!'
          ],
          explanation: '오전(밤 12시~낮 12시)과 오후(낮 12시~밤 12시)는 12시를 기준으로 구분하므로 ‘' + ans + '’가 맞습니다.',
          parentTip: '교과서 97쪽 약속입니다. ‘밝으면 오전, 어두우면 오후’라고 착각하는 대표 오개념을 교정합니다.'
        };
      }
    }
  ]);
})(window);
