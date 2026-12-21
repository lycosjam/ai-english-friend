/* =========================================================
   grades/g2/variants/2-2-u4-lv12.js · 2학년 2학기 4단원 [시각과 시간] 변형·오개념 Lv.1~2 (8종)
   - 8차시 체계(l1~l8) lessonIds 정확 동기화
   - 선행 금지: 초(seconds), 윤년, ÷ 기호 절대 금지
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

  MathBank.helpers.registerVariants('2-2-u4', [
    /* ==================== Lv.1 기본변형 (4종) ==================== */
    {
      id: 'u22_4_v1_repr_clock_sector',
      lessonIds: ['2-2-u4-l4', '2-2-u4-l5'],
      level: 1,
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
            m2 + '분 − ' + m1 + '분을 계산해 보세요.',
            '걸린 시간은 ' + dur + '분이에요.'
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
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const isL1 = ctx && ctx.lessonId === '2-2-u4-l1';
        const h = rng.int(1, 11);
        const m = isL1 ? rng.pick([5, 15, 25, 35, 45, 55]) : rng.pick([5, 12, 18, 25, 34, 42]);
        const ans = h + ':' + String(m).padStart(2, '0');
        const choices = H.buildConceptChoices(rng, ans, [
          (h + 1) + ':' + String(m).padStart(2, '0'),
          h + ':' + String(Math.min(59, m + 5)).padStart(2, '0'),
          h + ':' + String(Math.max(1, m - 5)).padStart(2, '0')
        ]);
        return {
          fp: 'u22_4_v1_c2d_' + h + '_' + m,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l2',
          prompt: '바늘시계가 가리키는 시각을 디지털 시계로 바르게 나타낸 것은 어느 것인가요?',
          visual: { type: 'clock-diag', h: h, m: m, mode: 'normal' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '짧은바늘은 ' + ko.w(h, '을/를') + ' 막 지나 ' + (h + 1) + ' 쪽으로 가고 있어요.',
            isL1 ? '긴바늘이 가리키는 숫자에 5씩 뛰어 세어 분을 구해 보세요.' : '긴바늘은 5분씩 뛰어 센 뒤 작은 눈금 1분씩 더 세어 보세요.',
            '정확한 시각은 ' + h + '시 ' + m + '분(' + ans + ')이에요.'
          ],
          explanation: '짧은바늘이 ' + ko.w(h, '과/와') + ' ' + (h + 1) + ' 사이, 긴바늘이 ' + m + '분을 가리키므로 ' + ans + '입니다.',
          parentTip: '5분 단위로 먼저 세고 나머지 1분 눈금을 이어 세는 연습을 시켜 주세요.'
        };
      }
    },
    {
      id: 'u22_4_v1_misc_near_next_h',
      lessonIds: ['2-2-u4-l1', '2-2-u4-l2'],
      level: 1,
      misconception: true,
      misconceptionCode: 'CLOCK_NEAR_NEXT_H',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const h = rng.int(2, 10);
        const m = rng.pick([45, 50, 55]);
        const nextH = h + 1;
        const ans = h + '시 ' + m + '분';
        const wrongNext = nextH + '시 ' + m + '분';
        const choices = H.buildConceptChoices(rng, ans, [wrongNext, h + '시 ' + (m / 5) + '분', nextH + '시 ' + (60 - m) + '분']);
        return {
          fp: 'u22_4_v1_nnh_' + h + '_' + m,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l2',
          prompt: H.withJosa(name, '이/가') + ' 짧은바늘이 ' + nextH + '에 가깝다고 <b>' + wrongNext + '</b>이라고 잘못 읽었습니다. 시계가 가리키는 바른 시각은 몇 시 몇 분인가요?',
          visual: { type: 'clock-diag', h: h, m: m, mode: 'normal', label: name + ': ' + wrongNext + '?' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '긴바늘이 아직 12를 지나지 않았으므로 ' + nextH + '시가 되기 전이에요!',
            '짧은바늘이 ' + nextH + '에 아주 가까워 보여도 아직 ' + nextH + '에 닿지 않았어요.',
            '따라서 ' + h + '시 ' + m + '분이에요.'
          ],
          explanation: '긴바늘이 12에 도달하기 전이므로 ' + nextH + '시가 아니라 ' + ans + '입니다.',
          parentTip: '3시 50분을 4시 50분으로 읽는 오개념이 2학년에서 가장 흔합니다. 긴바늘이 12를 넘었는지 먼저 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_4_v1_misc_min_read_num',
      lessonIds: ['2-2-u4-l1'],
      level: 1,
      misconception: true,
      misconceptionCode: 'MIN_HAND_READ_NUM',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const h = rng.int(1, 10);
        const num = rng.pick([2, 3, 4, 7, 8, 9]);
        const m = num * 5;
        const ans = h + '시 ' + m + '분';
        const wrongNum = h + '시 ' + num + '분';
        const choices = H.buildConceptChoices(rng, ans, [wrongNum, num + '시 ' + (h * 5) + '분', (h + 1) + '시 ' + m + '분'], [h + '시 ' + ((m + 5) % 60) + '분', h + '시 ' + Math.max(5, m - 5) + '분']);
        return {
          fp: 'u22_4_v1_mrn_' + h + '_' + num,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l1',
          prompt: H.withJosa(name, '이/가') + ' 긴바늘이 가리키는 숫자 ' + ko.w(num, '을/를') + ' 그대로 읽어 <b>' + wrongNum + '</b>이라고 틀렸습니다. 바른 시각은 몇 시 몇 분인가요?',
          visual: { type: 'clock-diag', h: h, m: m, mode: 'normal', label: name + ': ' + wrongNum + '?' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '긴바늘이 가리키는 숫자에 5를 곱해야(5씩 뛰어 세어야) 분이 나와요!',
            '긴바늘이 숫자 ' + num + '에 있으므로 5 × ' + num + ' = ' + m + '분이에요.',
            '따라서 바른 시각은 ' + ans + '이에요.'
          ],
          explanation: '긴바늘이 숫자 ' + ko.w(num, '을/를') + ' 가리키면 ' + m + '분이므로 ' + ans + '입니다.',
          parentTip: '긴바늘의 숫자를 그대로 분으로 읽는 실수를 5단 곱셈구구(5씩 뛰어 세기)와 연결해 교정해 주세요.'
        };
      }
    },

    /* ==================== Lv.2 유형변형 (4종) ==================== */
    {
      id: 'u22_4_v2_misc_min_before',
      lessonIds: ['2-2-u4-l3'],
      level: 2,
      misconception: true,
      misconceptionCode: 'MIN_BEFORE_SAME_H',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const h = rng.int(2, 10);
        const beforeMin = rng.pick([5, 10, 15]);
        const m = 60 - beforeMin;
        const nextH = h + 1;
        const ans = nextH + '시 ' + beforeMin + '분 전';
        const wrongSameH = h + '시 ' + beforeMin + '분 전';
        const choices = H.buildConceptChoices(rng, ans, [wrongSameH, nextH + '시 ' + m + '분 전', h + '시 ' + m + '분 전']);
        return {
          fp: 'u22_4_v2_mb_' + h + '_' + beforeMin,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l3',
          prompt: '시계는 <b>' + h + '시 ' + m + '분</b>을 가리키고 있습니다. ' + H.withJosa(name, '이/가') + ' 이것을 <b>' + wrongSameH + '</b>이라고 잘못 읽었습니다. "~분 전"으로 바르게 읽은 것은 어느 것인가요?',
          visual: { type: 'clock-diag', h: h, m: m, mode: 'normal' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            h + '시 ' + m + '분에서 ' + beforeMin + '분이 더 지나면 몇 시가 될까요?',
            beforeMin + '분 뒤면 ' + nextH + '시 정각이 돼요!',
            '따라서 "' + nextH + '시 ' + beforeMin + '분 전"이라고 읽어야 해요.'
          ],
          explanation: h + '시 ' + m + '분은 ' + nextH + '시가 되기 ' + beforeMin + '분 전이므로 "' + ans + '"입니다.',
          parentTip: '7시 50분을 "7시 10분 전"으로 읽는 대표 오개념입니다. "곧 몇 시가 되니?"라고 먼저 물어봐 주세요.'
        };
      }
    },
    {
      id: 'u22_4_v2_misc_hour_100min',
      lessonIds: ['2-2-u4-l4'],
      level: 2,
      misconception: true,
      misconceptionCode: 'HOUR_100_MIN_ERROR',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const h = rng.pick([1, 2]);
        const m = rng.pick([10, 15, 20, 25, 30, 35, 40]);
        const ans = h * 60 + m;
        const wrong100 = h * 100 + m;
        const choices = H.buildNumChoices(rng, ans, [wrong100, ans + 10, ans - 10], { min: 60, max: 250, unit: '분' });
        return {
          fp: 'u22_4_v2_h100_' + h + '_' + m,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l4',
          prompt: H.withJosa(name, '이/가') + ' <b>' + h + '시간 ' + m + '분</b>을 <b>' + wrong100 + '분</b>이라고 잘못 바꾸었습니다. 분으로 바르게 나타낸 것은 얼마인가요?',
          visual: { type: 'formula-card', html: '<b>' + h + '시간 ' + m + '분 =</b> <span class="inline-blank sm"></span> <b>분</b>' },
          inputType: 'choice',
          choices: choices,
          answer: ans + '분',
          answerDisplay: ans + '분',
          hints: [
            '1시간은 100분이 아니라 60분이에요!',
            h + '시간은 ' + (h * 60) + '분이에요.',
            (h * 60) + ' + ' + m + ' = ' + ans + '분이에요.'
          ],
          explanation: '1시간 = 60분이므로 ' + h + '시간 ' + m + '분 = ' + (h * 60) + ' + ' + m + ' = ' + ans + '분입니다.',
          parentTip: '길이의 1 m = 100 cm와 헷갈려 1시간 = 100분으로 계산하는 오개념을 꼭 짚어 주세요.'
        };
      }
    },
    {
      id: 'u22_4_v2_timeline_end',
      lessonIds: ['2-2-u4-l5'],
      level: 2,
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
        const choices = H.buildConceptChoices(rng, ans, [
          h + '시 ' + totM + '분',
          fmtClock(endH + 1, endM),
          fmtClock(endH, (endM + 10) % 60)
        ], [fmtClock(endH, (endM + 5) % 60)]);
        return {
          fp: 'u22_4_v2_tl_' + h + '_' + m1 + '_' + addM,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l5',
          prompt: '시간 수직선을 보고 <b>?</b>에 알맞은 시각을 구하세요.',
          visual: {
            type: 'time-line',
            nodes: [{ label: fmtClock(h, m1) }, { label: '?', blank: true }],
            hops: ['+' + addM + '분']
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            m1 + '분에 ' + addM + '분을 더하면 ' + totM + '분이에요.',
            '60분은 1시간이므로 ' + totM + '분 = ' + fmtDur(totM) + '이에요.',
            h + '시에 ' + fmtDur(totM) + '을 더하면 ' + ko.w(ans, '이에요/예요') + '.'
          ],
          explanation: m1 + ' + ' + addM + ' = ' + totM + '분 = ' + fmtDur(totM) + '이므로 도착 시각은 ' + ans + '입니다.',
          parentTip: '분이 60을 넘으면 60분을 1시간으로 받아올려 주는 연습이 중요합니다.'
        };
      }
    },
    {
      id: 'u22_4_v2_misc_cal_weeks_add',
      lessonIds: ['2-2-u4-l7'],
      level: 2,
      misconception: true,
      misconceptionCode: 'CAL_WEEK_10_DAYS',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const month = rng.pick([3, 5, 7, 8, 10]);
        const startDow = rng.int(0, 6);
        const isAfter = rng.bool();
        const day1 = isAfter ? rng.int(4, 18) : rng.int(12, 26);
        const ansDay = isAfter ? (day1 + 7) : (day1 - 7);
        const wrongDay = isAfter ? (day1 + 10) : (day1 - 10);
        const ans = month + '월 ' + ansDay + '일';
        const dirTxt = isAfter ? '뒤' : '전';
        const dirLabel = '1주일 ' + dirTxt;
        const choices = H.buildConceptChoices(rng, ans, [
          month + '월 ' + wrongDay + '일',
          month + '월 ' + (isAfter ? day1 + 6 : day1 - 6) + '일',
          month + '월 ' + (isAfter ? day1 + 8 : day1 - 8) + '일'
        ]);
        return {
          fp: 'u22_4_v2_cwa_' + month + '_' + day1 + '_' + (isAfter ? 'A' : 'B'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l7',
          prompt: H.withJosa(name, '이/가') + ' “1주일은 10일이니까 <b>' + month + '월 ' + day1 + '일</b>의 ' + ko.w(dirLabel, '은/는') + ' <b>' + month + '월 ' + wrongDay + '일</b>이야.”라고 틀리게 말했습니다. 바른 날짜는 언제인가요?',
          visual: {
            type: 'mini-calendar',
            month: month, startDow: startDow, daysInMonth: 31,
            highlights: [{ day: day1, tag: '기준' }]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '1주일은 10일이 아니라 7일이에요!',
            day1 + (isAfter ? ' + 7 = ' : ' − 7 = ') + ansDay + '일이에요.'
          ],
          explanation: '1주일 = 7일이므로 ' + month + '월 ' + day1 + '일의 ' + ko.w(dirLabel, '은/는') + ' ' + ans + '입니다.',
          parentTip: '달력에서 1주일 뒤는 바로 아래 칸(+7), 1주일 전은 바로 위 칸(−7)임을 짚어 주세요.'
        };
      }
    }
  ]);
})(window);
