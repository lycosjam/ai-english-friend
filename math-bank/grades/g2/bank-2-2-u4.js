/* =========================================================
   grades/g2/bank-2-2-u4.js · 2학년 2학기 4단원 [시각과 시간] 정석 Lv.1~2 (36종)
   - 2022 개정 동아출판 2-2 교과서(82~105쪽) & 수학익힘(53~68쪽) 8개 전 차시 원형
   - 구조화 분리: 정석 Lv.3~4는 bank-2-2-u4-lv34.js, 변형·오개념·PDF전용은 variants/2-2-u4-*.js
   - 선행·표현 금지: 초(seconds), 윤년(2월 29일), ÷ 기호, UI 버튼 문구 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;
  const H = MathBank.helpers;

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린', '슬기'];
  const DOWS = ['일', '월', '화', '수', '목', '금', '토'];

  function fmtClock(h, m) {
    return m === 0 ? (h + '시') : (h + '시 ' + m + '분');
  }

  function nextHour(h) {
    return h === 12 ? 1 : h + 1;
  }

  function prevHour(h) {
    return h === 1 ? 12 : h - 1;
  }

  function addMinutes(h, m, delta) {
    let total = ((h % 12) * 60 + m + delta) % 720;
    if (total < 0) total += 720;
    const nh = Math.floor(total / 60) || 12;
    const nm = total % 60;
    return { h: nh, m: nm };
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
    /* ======================== LV.1 기본·개념 (15종) ======================== */
    {
      id: 'u22_4_lv1_minute_ring_5',
      lessonIds: ['2-2-u4-l1'],
      level: 1,
      family: 'f_clock_ring',
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const targetNum = rng.pick([4, 5, 7, 8, 10, 11]);
        const targetMin = targetNum * 5;
        return {
          fp: 'u22_4_mr5_' + targetNum,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l1',
          sourceTag: '교과서 86쪽·익힘 54쪽 · 5분 눈금판',
          prompt: '시계에서 숫자 <b>' + targetNum + '</b> 자리가 나타내는 <b>?</b> 분은 몇 분인가요?',
          visual: {
            type: 'clock-minute-ring',
            mode: '5min',
            showMins: [0, 5, 10, 15, 30, 45, targetMin],
            blanks: [{ min: targetMin, mark: '?' }]
          },
          inputType: 'keypad',
          answerUnit: '분',
          answer: String(targetMin),
          answerDisplay: targetMin + '분',
          hints: [
            '긴바늘이 숫자 1칸을 움직일 때마다 5분씩 커져요.',
            '숫자 ' + targetNum + ' 자리는 5 × ' + targetNum + ' = ' + targetMin + '분이에요.'
          ],
          explanation: '시계의 큰 눈금 한 칸은 5분이므로 숫자 ' + targetNum + ' 자리는 ' + targetMin + '분을 나타냅니다.',
          parentTip: '익힘 54쪽 1번 원형입니다. 숫자 1~12를 5씩 뛰어 세며 분 눈금과 짝지어 익히게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_4_lv1_read_5min_choice',
      lessonIds: ['2-2-u4-l1', '2-2-u4-l8'],
      level: 1,
      family: 'f_read_5min',
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const h = rng.int(1, 12);
        const m = rng.int(1, 11) * 5;
        const ans = fmtClock(h, m);
        const d1 = fmtClock(nextHour(h), m);
        const d2 = fmtClock(h, (m + 5) % 60 || 55);
        const d3 = fmtClock(h, Math.max(5, m - 5));
        return {
          fp: 'u22_4_r5c_' + h + '_' + m,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l1',
          sourceTag: '교과서 86~87쪽 · 5분 시각 읽기',
          prompt: '시계가 가리키는 시각을 바르게 읽은 것을 고르세요.',
          visual: { type: 'analog-clock', h: h, m: m },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [d1, d2, d3, fmtClock(prevHour(h), m), fmtClock(h, (m + 10) % 60 || 10)]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '짧은바늘은 ' + ko.w(h, '과/와') + ' ' + nextHour(h) + ' 사이에 있으므로 ' + h + '시예요.',
            '긴바늘이 숫자 ' + ko.w(m / 5, '을/를') + ' 가리키므로 5 × ' + (m / 5) + ' = ' + m + '분이에요.'
          ],
          explanation: '짧은바늘이 ' + ko.w(h, '을/를') + ' 지나고 긴바늘이 숫자 ' + ko.w(m / 5, '을/를') + ' 가리키므로 ' + ans + '입니다.',
          parentTip: '5분 단위 시계 읽기는 5단 곱셈구구(5 × 숫자)와 연결하면 빠르게 익힙니다.'
        };
      }
    },
    {
      id: 'u22_4_lv1_read_5min_slot',
      lessonIds: ['2-2-u4-l1', '2-2-u4-l8'],
      level: 1,
      family: 'f_read_5min',
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const h = rng.int(1, 12);
        const m = rng.int(1, 11) * 5;
        return {
          fp: 'u22_4_r5s_' + h + '_' + m,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l1',
          sourceTag: '교과서 87쪽 원형 · 5분 직접 쓰기',
          prompt: '시계가 가리키는 시각을 빈칸에 써넣으세요.',
          visual: { type: 'analog-clock', h: h, m: m },
          inputType: 'multi-slot',
          slots: [
            { id: 'h', label: '시', maxLen: 2 },
            { id: 'm', label: '분', maxLen: 2 }
          ],
          answer: [String(h), String(m)],
          answerDisplay: fmtClock(h, m),
          hints: [
            '짧은바늘이 막 지난 숫자가 시예요.',
            '긴바늘이 숫자 ' + (m / 5) + '에 있으므로 5씩 뛰어 세어 ' + m + '분을 구해요.'
          ],
          explanation: '짧은바늘이 ' + ko.w(h, '을/를') + ' 지나고 긴바늘이 숫자 ' + ko.w(m / 5, '을/를') + ' 가리키므로 ' + fmtClock(h, m) + '입니다.',
          parentTip: '보기를 보지 않고 시계 바늘을 직접 읽어 시와 분을 쓰는 기본 연습입니다.'
        };
      }
    },
    {
      id: 'u22_4_lv1_minute_ring_1',
      lessonIds: ['2-2-u4-l2'],
      level: 1,
      family: 'f_clock_ring',
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const targetMin = rng.pick([7, 13, 18, 22, 27, 34, 38, 43, 51, 57]);
        const base5 = Math.floor(targetMin / 5) * 5;
        const off = targetMin - base5;
        return {
          fp: 'u22_4_mr1_' + targetMin,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l2',
          sourceTag: '교과서 88쪽·익힘 56쪽 · 1분 눈금판',
          prompt: '시계에서 빨간 화살표 <b>?</b>가 가리키는 작은 눈금은 몇 분을 나타내나요?',
          visual: {
            type: 'clock-minute-ring',
            mode: '1min',
            pointers: [{ min: targetMin, mark: '?' }]
          },
          inputType: 'keypad',
          answerUnit: '분',
          answer: String(targetMin),
          answerDisplay: targetMin + '분',
          hints: [
            '작은 눈금 한 칸은 1분을 나타내요.',
            base5 + '분 눈금에서 작은 눈금 ' + off + '칸 더 갔으므로 ' + base5 + ' + ' + off + ' = ' + targetMin + '분이에요.'
          ],
          explanation: base5 + '분 눈금에서 작은 눈금 ' + off + '칸 더 간 곳이므로 ' + targetMin + '분입니다.',
          parentTip: '익힘 56쪽 1번 원형입니다. 가까운 5분 눈금에서 1칸씩 이어 세어 읽게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_4_lv1_read_1min_choice',
      lessonIds: ['2-2-u4-l2', '2-2-u4-l8'],
      level: 1,
      family: 'f_read_1min',
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const h = rng.int(1, 12);
        const base5 = rng.int(0, 10) * 5;
        const off = rng.int(1, 4);
        const m = base5 + off;
        const ans = fmtClock(h, m);
        const d1 = fmtClock(h, Math.max(1, m - 1));
        const d2 = fmtClock(h, Math.min(59, m + 1));
        const d3 = fmtClock(nextHour(h), m);
        return {
          fp: 'u22_4_r1c_' + h + '_' + m,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l2',
          sourceTag: '교과서 88~89쪽 · 1분 시각 읽기',
          prompt: '시계의 작은 눈금을 잘 보고 시각을 바르게 읽은 것을 고르세요.',
          visual: { type: 'analog-clock', h: h, m: m },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [d1, d2, d3, fmtClock(prevHour(h), m), fmtClock(h, (m + 3) % 60 || 4)]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '짧은바늘이 ' + ko.w(h, '을/를') + ' 지났으므로 ' + h + '시예요.',
            '긴바늘이 ' + base5 + '분 눈금에서 작은 눈금 ' + off + '칸 더 갔으므로 ' + m + '분이에요.'
          ],
          explanation: '긴바늘이 ' + base5 + '분에서 ' + off + '칸 더 갔으므로 ' + ans + '입니다.',
          parentTip: '5분 눈금에서 1, 2, 3, 4칸만 더 세어 정확히 읽는 연습을 해 주세요.'
        };
      }
    },
    {
      id: 'u22_4_lv1_read_1min_slot',
      lessonIds: ['2-2-u4-l2', '2-2-u4-l8'],
      level: 1,
      family: 'f_read_1min',
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const h = rng.int(1, 12);
        const base5 = rng.int(0, 10) * 5;
        const off = rng.int(1, 4);
        const m = base5 + off;
        return {
          fp: 'u22_4_r1s_' + h + '_' + m,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l2',
          sourceTag: '교과서 89쪽 원형 · 1분 직접 쓰기',
          prompt: '시계의 작은 눈금을 보고 시각을 빈칸에 써넣으세요.',
          visual: { type: 'analog-clock', h: h, m: m },
          inputType: 'multi-slot',
          slots: [
            { id: 'h', label: '시', maxLen: 2 },
            { id: 'm', label: '분', maxLen: 2 }
          ],
          answer: [String(h), String(m)],
          answerDisplay: fmtClock(h, m),
          hints: [
            '짧은바늘이 ' + ko.w(h, '을/를') + ' 지났으므로 ' + h + '시예요.',
            '긴바늘이 ' + base5 + '분 눈금에서 작은 눈금 ' + off + '칸 더 간 ' + m + '분이에요.'
          ],
          explanation: '짧은바늘은 ' + h + '시, 긴바늘은 ' + m + '분이므로 ' + fmtClock(h, m) + '입니다.',
          parentTip: '익힘 57쪽 3번처럼 작은 눈금 1분 단위까지 직접 시·분 칸에 적어 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_4_lv1_before_read',
      lessonIds: ['2-2-u4-l3', '2-2-u4-l8'],
      level: 1,
      family: 'f_before_read',
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const h = rng.int(1, 11);
        const rem = rng.pick([5, 10, 15, 20]);
        const m = 60 - rem;
        const nh = nextHour(h);
        const ans = nh + '시 ' + rem + '분 전';
        return {
          fp: 'u22_4_bef1_' + h + '_' + rem,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l3',
          sourceTag: '교과서 90쪽 개념 · 몇 분 전 읽기',
          prompt: '<b>' + fmtClock(h, m) + '</b>을 ‘몇 시 몇 분 전’으로 바르게 읽은 것을 고르세요.',
          visual: { type: 'analog-clock', h: h, m: m },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            h + '시 ' + rem + '분 전',
            nh + '시 ' + (rem + 5) + '분 전',
            nh + '시 ' + Math.max(1, rem - 5) + '분 전'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            fmtClock(h, m) + '은 곧 ' + nh + '시가 되려는 시각이에요.',
            nh + '시가 되려면 60 − ' + m + ' = ' + rem + '분 남았어요.'
          ],
          explanation: fmtClock(h, m) + '은 ' + nh + '시가 되기 ' + rem + '분 전이므로 ' + ans + '입니다.',
          parentTip: '‘8시 55분 = 9시 5분 전’처럼 다음 정시를 기준으로 남은 분을 읽는 약속을 익혀 주세요.'
        };
      }
    },
    {
      id: 'u22_4_lv1_hour_to_min',
      lessonIds: ['2-2-u4-l4', '2-2-u4-l8'],
      level: 1,
      family: 'f_hr_min_conv',
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const hr = rng.pick([1, 1, 1, 2]);
        const mn = rng.pick([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50]);
        const total = hr * 60 + mn;
        const exprTxt = mn === 0 ? (hr + '시간') : (hr + '시간 ' + mn + '분');
        return {
          fp: 'u22_4_h2m_' + hr + '_' + mn,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l4',
          sourceTag: '교과서 92쪽·익힘 60쪽 · 1시간 = 60분',
          prompt: '□ 안에 알맞은 수를 써넣으세요.',
          visual: { type: 'formula-card', html: '<b>' + exprTxt + ' =</b> <span class="inline-blank"></span> <b>분</b>' },
          inputType: 'keypad',
          answerUnit: '분',
          answer: String(total),
          answerDisplay: total + '분',
          hints: [
            '1시간은 60분이에요.',
            hr + '시간은 ' + (hr * 60) + '분이에요.' + (mn ? ' 여기에 ' + mn + '분을 더하면 ' + total + '분이에요.' : '')
          ],
          explanation: '1시간 = 60분이므로 ' + exprTxt + ' = ' + total + '분입니다.',
          parentTip: '1시간 = 60분, 2시간 = 120분을 기본 짝꿍으로 익히게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_4_lv1_volunteer_rem_min',
      lessonIds: ['2-2-u4-l4'],
      level: 1,
      family: 'f_1hr_rem',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const h = rng.int(1, 10);
        const done = rng.pick([35, 40, 45, 50, 55]);
        const rem = 60 - done;
        return {
          fp: 'u22_4_vrem_' + h + '_' + done,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l4',
          sourceTag: '익힘 61쪽 원형 · 1시간 남은 분',
          prompt: H.withJosa(name, '은/는') + ' <b>' + h + '시</b>부터 <b>1시간</b> 동안 봉사활동을 하기로 했습니다. 지금 시각이 <b>' + fmtClock(h, done) + '</b>이라면 봉사활동을 몇 분 더 해야 할까요?',
          visual: { type: 'analog-clock', h: h, m: done, label: '현재 시각' },
          inputType: 'keypad',
          answerUnit: '분',
          answer: String(rem),
          answerDisplay: rem + '분',
          hints: [
            '1시간은 모두 60분이에요!',
            '지금까지 ' + done + '분 했으므로 60 − ' + done + ' = ' + rem + '분 더 해야 해요.'
          ],
          explanation: '1시간 = 60분이므로 더 해야 하는 시간은 60 − ' + done + ' = ' + rem + '분입니다.',
          parentTip: '익힘 61쪽 4번 원형입니다. 1시간 = 60분 관계를 남은 시간 구하기에 적용해 보세요.'
        };
      }
    },
    {
      id: 'u22_4_lv1_elapsed_same_hr',
      lessonIds: ['2-2-u4-l5'],
      level: 1,
      family: 'f_elapsed_basic',
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const h = rng.int(2, 9);
        const m1 = rng.pick([5, 10, 15, 20]);
        const dur = rng.pick([15, 20, 25, 30, 35]);
        const m2 = m1 + dur;
        return {
          fp: 'u22_4_el1_' + h + '_' + m1 + '_' + dur,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l5',
          sourceTag: '교과서 개념 · 걸린 시간',
          prompt: '책을 읽기 시작한 시각과 다 읽은 시각입니다. 책을 읽는 데 걸린 시간은 몇 분인가요?',
          visual: {
            type: 'analog-clock',
            clocks: [
              { h: h, m: m1, label: '시작 시각' },
              { h: h, m: m2, label: '끝낸 시각' }
            ],
            arrowLabel: '?분'
          },
          inputType: 'keypad',
          answerUnit: '분',
          answer: String(dur),
          answerDisplay: dur + '분',
          hints: [
            '시작 시각은 ' + fmtClock(h, m1) + ', 끝낸 시각은 ' + fmtClock(h, m2) + '이에요.',
            '같은 ' + h + '시 안이므로 ' + m2 + ' − ' + m1 + ' = ' + dur + '분이에요.'
          ],
          explanation: fmtClock(h, m1) + '부터 ' + fmtClock(h, m2) + '까지이므로 ' + m2 + ' − ' + m1 + ' = ' + dur + '분입니다.',
          parentTip: '두 시계에서 긴바늘이 몇 칸(5분씩 몇 번) 움직였는지 확인해 보게 하세요.'
        };
      }
    },
    {
      id: 'u22_4_lv1_time_strip_read',
      lessonIds: ['2-2-u4-l4', '2-2-u4-l5'],
      level: 1,
      family: 'f_time_strip',
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const startHr = rng.int(8, 10);
        const startM = rng.pick([10, 20, 30, 40]);
        const dur = rng.pick([40, 50, 60, 70, 80]);
        const endM = startM + dur;
        const endClock = addMinutes(startHr, startM, dur);
        return {
          fp: 'u22_4_tsr_' + startHr + '_' + startM + '_' + dur,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l4',
          sourceTag: '교과서 93쪽·익힘 60쪽 · 시간 띠 읽기',
          prompt: '색칠된 시간 띠를 보고 <b>' + fmtClock(startHr, startM) + '</b>부터 <b>' + fmtClock(endClock.h, endClock.m) + '</b>까지 걸린 시간은 모두 몇 분인지 구해 보세요.',
          visual: {
            type: 'time-strip-bar',
            mode: 'hour-10min',
            startHour: startHr,
            hours: 2,
            range: { startMin: startM, endMin: endM, color: '#BFDBFE' },
            markers: [
              { min: startM, label: '시작' },
              { min: endM, label: '끝' }
            ]
          },
          inputType: 'keypad',
          answerUnit: '분',
          answer: String(dur),
          answerDisplay: dur + '분' + (dur >= 60 ? (' (' + Math.floor(dur / 60) + '시간' + (dur % 60 ? ' ' + (dur % 60) + '분' : '') + ')') : ''),
          hints: [
            '시간 띠의 작은 눈금 1칸은 10분이에요.',
            '색칠된 칸이 모두 ' + (dur / 10) + '칸이므로 ' + dur + '분이에요.'
          ],
          explanation: '10분 눈금이 ' + (dur / 10) + '칸 색칠되어 있으므로 걸린 시간은 ' + dur + '분입니다.',
          parentTip: '교과서 93쪽·익힘 60쪽 2번 시간 띠 원형입니다. 1칸 = 10분, 6칸 = 60분(1시간)을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_4_lv1_day_24h_basic',
      lessonIds: ['2-2-u4-l6', '2-2-u4-l8'],
      level: 1,
      family: 'f_day_24h',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const qs = [
          { q: '하루(1일)는 모두 몇 시간인가요?', ans: '24', h1: '오전 12시간과 오후 12시간이 합쳐져 하루가 돼요.', h2: '12 + 12 = 24시간이에요.', exp: '오전 12시간과 오후 12시간을 합치면 하루는 24시간입니다.' },
          { q: '낮 12시부터 밤 12시까지는 모두 몇 시간인가요?', ans: '12', h1: '낮 12시부터 밤 12시까지를 오후라고 해요.', h2: '오후는 모두 12시간이에요.', exp: '낮 12시부터 밤 12시까지는 오후로 모두 12시간입니다.' },
          { q: '오전 9시부터 낮 12시까지는 몇 시간인가요?', ans: '3', h1: '9시에서 12시까지 몇 시간 지났는지 빼 보세요.', h2: '12 − 9 = 3시간이에요.', exp: '오전 9시부터 낮 12시까지는 12 − 9 = 3시간입니다.' },
          { q: '오후 2시부터 오후 7시까지는 몇 시간인가요?', ans: '5', h1: '같은 오후이므로 7 − 2로 구해요.', h2: '7 − 2 = 5시간이에요.', exp: '오후 2시부터 오후 7시까지는 7 − 2 = 5시간입니다.' },
          { q: '1일 4시간은 모두 몇 시간인가요?', ans: '28', h1: '1일은 24시간이에요.', h2: '24 + 4 = 28시간이에요.', exp: '1일은 24시간이므로 1일 4시간은 24 + 4 = 28시간입니다.' }
        ];
        const it = rng.pick(qs);
        return {
          fp: 'u22_4_day1_' + it.q.slice(0, 10),
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l6',
          sourceTag: '교과서 96~97쪽 · 하루 24시간',
          prompt: it.q,
          inputType: 'keypad',
          answerUnit: '시간',
          answer: it.ans,
          answerDisplay: it.ans + '시간',
          hints: [it.h1, it.h2],
          explanation: it.exp,
          parentTip: '밤 12시~낮 12시 = 오전(12시간), 낮 12시~밤 12시 = 오후(12시간), 합쳐 1일 = 24시간입니다.'
        };
      }
    },
    {
      id: 'u22_4_lv1_hr_to_day_slot',
      lessonIds: ['2-2-u4-l6', '2-2-u4-l8'],
      level: 1,
      family: 'f_day_24h',
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const total = rng.int(25, 45);
        const rem = total - 24;
        return {
          fp: 'u22_4_h2ds_' + total,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l6',
          sourceTag: '익힘 64쪽 원형 · 시간 → 일·시간',
          prompt: '<b>' + total + '시간</b>을 며칠 몇 시간으로 나타내어 빈칸에 써넣으세요.',
          visual: { type: 'formula-card', html: '<b>' + total + '시간 =</b> <span class="inline-blank sm"></span> <b>일</b> <span class="inline-blank sm"></span> <b>시간</b>' },
          inputType: 'multi-slot',
          slots: [
            { id: 'd', label: '일', maxLen: 1 },
            { id: 'h', label: '시간', maxLen: 2 }
          ],
          answer: ['1', String(rem)],
          answerDisplay: '1일 ' + rem + '시간',
          hints: [
            '1일은 24시간이에요.',
            total + ' − 24 = ' + rem + '시간이 남으므로 1일 ' + rem + '시간이에요.'
          ],
          explanation: '1일 = 24시간이므로 ' + total + '시간 = 1일 ' + rem + '시간입니다.',
          parentTip: '익힘 64쪽 1번(28시간 = 1일 4시간) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_4_lv1_am_pm_label',
      lessonIds: ['2-2-u4-l6'],
      level: 1,
      family: 'f_am_pm',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const cases = [
          { txt: '새벽 5시', ans: '오전 5시', wrong: ['오후 5시', '오후 7시', '오전 7시'] },
          { txt: '아침 8시', ans: '오전 8시', wrong: ['오후 8시', '오후 4시', '오전 4시'] },
          { txt: '낮 2시', ans: '오후 2시', wrong: ['오전 2시', '오전 10시', '오후 10시'] },
          { txt: '저녁 7시', ans: '오후 7시', wrong: ['오전 7시', '오전 5시', '오후 5시'] },
          { txt: '밤 11시', ans: '오후 11시', wrong: ['오전 11시', '오전 1시', '오후 1시'] }
        ];
        const c = rng.pick(cases);
        return {
          fp: 'u22_4_ampml_' + c.txt,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l6',
          sourceTag: '익힘 64쪽 원형 · 오전과 오후',
          prompt: '<b>' + c.txt + '</b>를 오전 또는 오후를 사용하여 바르게 나타낸 것은 어느 것인가요?',
          inputType: 'choice',
          choices: uniqueChoices(rng, c.ans, c.wrong),
          answer: c.ans,
          answerDisplay: c.ans,
          hints: [
            '밤 12시부터 낮 12시 전까지는 오전, 낮 12시부터 밤 12시 전까지는 오후예요.',
            ko.w(c.txt, '은/는') + ' ' + c.ans + '예요.'
          ],
          explanation: ko.w(c.txt, '은/는') + ' ' + c.ans + '로 나타냅니다.',
          parentTip: '익힘 64쪽 2번 원형입니다. 새벽·아침은 오전, 낮·저녁·밤은 오후임을 생활과 연결해 주세요.'
        };
      }
    },
    {
      id: 'u22_4_lv1_cal_unit_basic',
      lessonIds: ['2-2-u4-l7', '2-2-u4-l8'],
      level: 1,
      family: 'f_cal_unit',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const mode = rng.int(0, 2);
        if (mode === 0) {
          const w = rng.int(2, 5);
          const ans = w * 7;
          return {
            fp: 'u22_4_calw_' + w,
            lessonId: (ctx && ctx.lessonId) || '2-2-u4-l7',
            sourceTag: '교과서 98쪽·익힘 66쪽 · 1주일 = 7일',
            prompt: '<b>' + w + '주일</b>은 모두 며칠인가요?',
            visual: { type: 'formula-card', html: '<b>' + w + '주일 =</b> <span class="inline-blank"></span> <b>일</b>' },
            inputType: 'keypad',
            answerUnit: '일',
            answer: String(ans),
            answerDisplay: ans + '일',
            hints: ['1주일은 7일이에요.', '7 × ' + w + ' = ' + ans + '일이에요.'],
            explanation: '1주일 = 7일이므로 ' + w + '주일 = 7 × ' + w + ' = ' + ans + '일입니다.',
            parentTip: '달력에서 한 가로줄이 7일(일~토)임을 짚어 주면 1주일 = 7일을 자연스럽게 익힙니다.'
          };
        }
        if (mode === 1) {
          const mExtra = rng.int(1, 9);
          const ans = 12 + mExtra;
          return {
            fp: 'u22_4_caly_' + mExtra,
            lessonId: (ctx && ctx.lessonId) || '2-2-u4-l7',
            sourceTag: '교과서 100쪽·익힘 66쪽 · 1년 = 12개월',
            prompt: '<b>1년 ' + mExtra + '개월</b>은 모두 몇 개월인가요?',
            visual: { type: 'formula-card', html: '<b>1년 ' + mExtra + '개월 =</b> <span class="inline-blank"></span> <b>개월</b>' },
            inputType: 'keypad',
            answerUnit: '개월',
            answer: String(ans),
            answerDisplay: ans + '개월',
            hints: ['1년은 1월부터 12월까지 12개월이에요.', '12 + ' + mExtra + ' = ' + ans + '개월이에요.'],
            explanation: '1년 = 12개월이므로 12 + ' + mExtra + ' = ' + ans + '개월입니다.',
            parentTip: '1년 = 12개월 개념을 1월부터 12월까지 세어 보며 익히게 해 주세요.'
          };
        }
        const m31 = rng.pick([1, 3, 5, 7, 8, 10, 12]);
        const m30 = rng.pick([4, 6, 9, 11]);
        const ask31 = rng.bool();
        const target = ask31 ? m31 : m30;
        const ans = ask31 ? '31' : '30';
        return {
          fp: 'u22_4_calmd_' + target,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l7',
          sourceTag: '교과서 101쪽 · 각 월의 날수',
          prompt: '<b>' + target + '월</b>은 마지막 날이 며칠까지 있나요?',
          inputType: 'keypad',
          answerUnit: '일',
          answer: ans,
          answerDisplay: ans + '일',
          hints: [
            '31일까지 있는 달은 1, 3, 5, 7, 8, 10, 12월이고 30일까지 있는 달은 4, 6, 9, 11월이에요.',
            target + '월은 ' + ans + '일까지 있어요.'
          ],
          explanation: target + '월은 ' + ans + '일까지 있는 달입니다.',
          parentTip: '주먹 마디로 큰달(31일)과 작은달(30일) 세는 법을 아이와 함께 해 보세요.'
        };
      }
    },

    /* ======================== LV.2 핵심 유형 (17종) ======================== */
    {
      id: 'u22_4_lv2_read_near_hour',
      lessonIds: ['2-2-u4-l2'],
      level: 2,
      family: 'f_near_hour',
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const h = rng.int(1, 11);
        const m = rng.pick([47, 51, 52, 53, 54, 56, 57, 58]);
        const ans = fmtClock(h, m);
        const nh = nextHour(h);
        return {
          fp: 'u22_4_near_' + h + '_' + m,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l2',
          sourceTag: '익힘 핵심유형 · 정시 직전 읽기',
          prompt: '짧은바늘의 위치에 주의하여 시계가 가리키는 시각을 고르세요.',
          visual: { type: 'analog-clock', h: h, m: m },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [fmtClock(nh, m), fmtClock(h, m - 2), fmtClock(nh, 60 - m)]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '짧은바늘이 ' + nh + '에 아주 가깝지만 아직 ' + ko.w(nh, '을/를') + ' 넘지 않았어요!',
            '긴바늘이 12를 지나기 전이므로 ' + h + '시 ' + m + '분이에요.'
          ],
          explanation: '긴바늘이 12를 넘기 전이므로 짧은바늘은 아직 ' + nh + '에 닿지 않았습니다. 따라서 ' + ans + '입니다.',
          parentTip: '50~59분일 때 다음 시로 잘못 읽기 쉽습니다. ‘긴바늘이 12를 지나야 다음 시!’를 강조해 주세요.'
        };
      }
    },
    {
      id: 'u22_4_lv2_hands_clue_1min',
      lessonIds: ['2-2-u4-l2'],
      level: 2,
      family: 'f_hands_clue',
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const h = rng.int(1, 10);
        const bigNum = rng.int(1, 10);
        const smallStep = rng.int(1, 4);
        const m = bigNum * 5 + smallStep;
        const ans = fmtClock(h, m);
        return {
          fp: 'u22_4_hclue_' + h + '_' + bigNum + '_' + smallStep,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l2',
          sourceTag: '익힘 57쪽 원형 · 바늘 단서 추론',
          prompt: '두 사람의 설명을 보고 시계가 가리키는 시각을 고르세요.',
          visual: {
            type: 'clue-box',
            title: '시계 바늘 설명',
            clues: [
              '짧은바늘은 <b>' + ko.w(h, '과/와') + ' ' + (h + 1) + ' 사이</b>를 가리키고 있어요.',
              '긴바늘은 숫자 <b>' + bigNum + '에서 작은 눈금 ' + smallStep + '칸</b>만큼 더 간 곳을 가리키고 있어요.'
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            fmtClock(h + 1, m),
            fmtClock(h, bigNum + smallStep),
            fmtClock(h, bigNum * 5 - smallStep),
            fmtClock(h, m + 1)
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '짧은바늘이 ' + ko.w(h, '과/와') + ' ' + (h + 1) + ' 사이이므로 ' + h + '시예요.',
            '긴바늘 숫자 ' + ko.w(bigNum, '은/는') + ' ' + (bigNum * 5) + '분이고, 작은 눈금 ' + smallStep + '칸 더 갔으므로 ' + m + '분이에요.'
          ],
          explanation: '숫자 ' + ko.w(bigNum, '은/는') + ' ' + (bigNum * 5) + '분이므로 작은 눈금 ' + smallStep + '칸을 더하면 ' + ans + '입니다.',
          parentTip: '익힘 57쪽 5번 원형입니다. 글만 읽고 머릿속으로 시계 바늘을 떠올려 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_4_lv2_before_convert_slot',
      lessonIds: ['2-2-u4-l3', '2-2-u4-l8'],
      level: 2,
      family: 'f_before_read',
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const toNormal = rng.bool();
        if (toNormal) {
          const nh = rng.int(2, 12);
          const rem = rng.pick([3, 5, 7, 10, 12, 15, 20]);
          const h = prevHour(nh);
          const m = 60 - rem;
          return {
            fp: 'u22_4_bcs_n_' + nh + '_' + rem,
            lessonId: (ctx && ctx.lessonId) || '2-2-u4-l3',
            sourceTag: '교과서 102쪽·익힘 58쪽 · 몇 분 전 바꾸기',
            prompt: '<b>' + nh + '시 ' + rem + '분 전</b>을 몇 시 몇 분으로 바꾸어 빈칸에 써넣으세요.',
            visual: { type: 'formula-card', html: '<b>' + nh + '시 ' + rem + '분 전 =</b> <span class="inline-blank sm"></span> <b>시</b> <span class="inline-blank sm"></span> <b>분</b>' },
            inputType: 'multi-slot',
            slots: [
              { id: 'h', label: '시', maxLen: 2 },
              { id: 'm', label: '분', maxLen: 2 }
            ],
            answer: [String(h), String(m)],
            answerDisplay: fmtClock(h, m),
            hints: [
              '아직 ' + nh + '시가 되지 않았으므로 ' + h + '시예요.',
              '60 − ' + rem + ' = ' + m + '분이에요.'
            ],
            explanation: nh + '시 ' + rem + '분 전은 ' + fmtClock(h, m) + '입니다.',
            parentTip: '‘몇 분 전 → 몇 분’ 변환은 시를 1 줄이고 분을 60에서 빼서 구합니다.'
          };
        }
        const h = rng.int(1, 11);
        const rem = rng.pick([5, 8, 10, 12, 15, 20]);
        const m = 60 - rem;
        const nh = nextHour(h);
        return {
          fp: 'u22_4_bcs_b_' + h + '_' + rem,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l3',
          sourceTag: '교과서 102쪽·익힘 58쪽 · 몇 분 전 바꾸기',
          prompt: '<b>' + fmtClock(h, m) + '</b>을 ‘몇 시 몇 분 전’으로 바꾸어 빈칸에 써넣으세요.',
          visual: { type: 'formula-card', html: '<b>' + fmtClock(h, m) + ' =</b> <span class="inline-blank sm"></span> <b>시</b> <span class="inline-blank sm"></span> <b>분 전</b>' },
          inputType: 'multi-slot',
          slots: [
            { id: 'h', label: '시', maxLen: 2 },
            { id: 'm', label: '분 전', maxLen: 2 }
          ],
          answer: [String(nh), String(rem)],
          answerDisplay: nh + '시 ' + rem + '분 전',
          hints: [
            '곧 ' + nh + '시가 되려는 시각이에요.',
            nh + '시까지 60 − ' + m + ' = ' + rem + '분 남았어요.'
          ],
          explanation: fmtClock(h, m) + '은 ' + nh + '시가 되기 ' + rem + '분 전입니다.',
          parentTip: '‘몇 분 → 몇 분 전’ 변환은 시를 1 키우고 분을 60에서 빼서 구합니다.'
        };
      }
    },
    {
      id: 'u22_4_lv2_before_dialogue',
      lessonIds: ['2-2-u4-l3'],
      level: 2,
      family: 'f_before_read',
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const nh = rng.int(2, 11);
        const rem = rng.pick([5, 10]);
        const h = prevHour(nh);
        const m = 60 - rem;
        const ans = nh + '시 ' + rem + '분 전';
        return {
          fp: 'u22_4_bdiag_' + nh + '_' + rem,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l3',
          sourceTag: '익힘 59쪽 원형 · 대화 착각 고치기',
          prompt: '시계를 보고 친구가 “벌써 <b>' + fmtClock(nh, m) + '</b>인가?”라고 착각했습니다. 실제 시계 시각을 ‘몇 시 몇 분 전’으로 바르게 말한 것은 어느 것인가요?',
          visual: { type: 'analog-clock', h: h, m: m },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            h + '시 ' + rem + '분 전',
            nextHour(nh) + '시 ' + rem + '분 전',
            nh + '시 ' + m + '분 전'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '실제 시계는 ' + nh + '시가 아직 안 된 ' + fmtClock(h, m) + '을 가리키고 있어요.',
            nh + '시가 되려면 ' + rem + '분이 더 지나야 하므로 “아니야! ' + ans + '이야.”라고 말해야 해요.'
          ],
          explanation: '시계가 ' + fmtClock(h, m) + '을 가리키므로 ' + nh + '시가 되기 ' + rem + '분 전, 즉 ' + ans + '입니다.',
          parentTip: '익힘 59쪽 5번(“벌써 10시 55분인가? 아니야! 10시 5분 전이야.”) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_4_lv2_min_to_hr_slot',
      lessonIds: ['2-2-u4-l4', '2-2-u4-l8'],
      level: 2,
      family: 'f_hr_min_conv',
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const total = rng.pick([70, 75, 80, 85, 90, 95, 100, 105, 110, 115, 125, 130, 135, 140, 150, 160, 170]);
        const hr = Math.floor(total / 60);
        const mn = total % 60;
        return {
          fp: 'u22_4_m2hs_' + total,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l4',
          sourceTag: '익힘 62쪽 원형 · 분 → 시간·분',
          prompt: '<b>' + total + '분</b>을 몇 시간 몇 분으로 나타내어 빈칸에 써넣으세요.',
          visual: { type: 'formula-card', html: '<b>' + total + '분 =</b> <span class="inline-blank sm"></span> <b>시간</b> <span class="inline-blank sm"></span> <b>분</b>' },
          inputType: 'multi-slot',
          slots: [
            { id: 'hr', label: '시간', maxLen: 1 },
            { id: 'mn', label: '분', maxLen: 2 }
          ],
          answer: [String(hr), String(mn)],
          answerDisplay: hr + '시간 ' + mn + '분',
          hints: [
            '1시간은 60분, 2시간은 120분이에요.',
            total + '분에서 ' + (hr * 60) + '분을 빼면 ' + mn + '분이 남아요.'
          ],
          explanation: total + '분 = ' + (hr * 60) + '분 + ' + mn + '분 = ' + hr + '시간 ' + mn + '분입니다.',
          parentTip: '익힘 62쪽 1번(80분 = 1시간 20분) 원형입니다. 60분 묶음을 덜어 내어 직접 써 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_4_lv2_stopped_clock_turns',
      lessonIds: ['2-2-u4-l4'],
      level: 2,
      family: 'f_clock_turns',
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const h1 = rng.int(1, 6);
        const turns = rng.int(2, 5);
        const h2 = h1 + turns;
        const m = rng.pick([0, 15, 30, 45]);
        return {
          fp: 'u22_4_turns_' + h1 + '_' + turns + '_' + m,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l4',
          sourceTag: '익힘 61쪽 원형 · 긴바늘 회전 수',
          prompt: '시계가 <b>' + fmtClock(h1, m) + '</b>에 멈춰서 현재 시각인 <b>' + fmtClock(h2, m) + '</b>' + ko.j(fmtClock(h2, m), '으로/로') + ' 맞추려고 합니다. 긴바늘을 시계 방향으로 몇 바퀴 돌리면 될까요?',
          visual: {
            type: 'analog-clock',
            clocks: [
              { h: h1, m: m, label: '멈춘 시계' },
              { h: h2, m: m, label: '현재 시각' }
            ],
            arrowLabel: '긴바늘 ?바퀴'
          },
          inputType: 'keypad',
          answerUnit: '바퀴',
          answer: String(turns),
          answerDisplay: turns + '바퀴',
          hints: [
            '시계에서 긴바늘이 1바퀴 돌면 딱 1시간이 지나요!',
            fmtClock(h1, m) + '에서 ' + fmtClock(h2, m) + '까지는 ' + h2 + ' − ' + h1 + ' = ' + turns + '시간 차이예요.'
          ],
          explanation: '긴바늘 1바퀴 = 1시간이므로 ' + turns + '시간만큼 긴바늘을 ' + turns + '바퀴 돌립니다.',
          parentTip: '익힘 61쪽 5번 원형입니다. 긴바늘 1바퀴 = 60분 = 1시간 원리를 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_4_lv2_compare_time',
      lessonIds: ['2-2-u4-l4', '2-2-u4-l5'],
      level: 2,
      family: 'f_time_cmp',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const m1 = rng.pick([70, 75, 80, 85, 90, 95, 100, 105, 110, 130]);
        const delta = rng.pick([-15, -10, 0, 10, 15, 20]);
        const m2 = Math.max(65, m1 + delta);
        const h1 = Math.floor(m1 / 60), r1 = m1 % 60;
        const leftTxt = h1 + '시간 ' + r1 + '분';
        const rightTxt = m2 + '분';
        const ans = m1 > m2 ? '>' : (m1 < m2 ? '<' : '=');
        return {
          fp: 'u22_4_tcmp_' + m1 + '_' + m2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l4',
          sourceTag: '익힘 핵심유형 · 시간 비교',
          prompt: '두 시간의 길이를 비교하여 ○ 안에 <b>&gt;, =, &lt;</b>를 알맞게 써넣으세요.',
          visual: { type: 'compare-box', left: leftTxt, right: rightTxt },
          inputType: 'compare',
          answer: ans,
          answerDisplay: ans,
          hints: [
            '왼쪽 시간을 모두 분으로 바꾸어 비교해 보세요.',
            leftTxt + ' = ' + (h1 * 60) + ' + ' + r1 + ' = ' + m1 + '분이에요.'
          ],
          explanation: leftTxt + ' = ' + m1 + '분이므로 ' + m1 + '분 ' + ans + ' ' + m2 + '분입니다.',
          parentTip: '시간 비교는 모두 ‘분’으로 통일하면 헷갈리지 않습니다.'
        };
      }
    },
    {
      id: 'u22_4_lv2_end_time_simple',
      lessonIds: ['2-2-u4-l5'],
      level: 2,
      family: 'f_end_time',
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const h = rng.int(1, 9);
        const m = rng.pick([10, 15, 20, 25]);
        const addH = rng.pick([1, 2]);
        const addM = rng.pick([10, 15, 20, 25]);
        const end = addMinutes(h, m, addH * 60 + addM);
        const ans = fmtClock(end.h, end.m);
        return {
          fp: 'u22_4_end1_' + h + '_' + m + '_' + addH + '_' + addM,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l5',
          sourceTag: '익힘 63쪽 원형 · 끝낸 시각',
          prompt: '그림의 시각에서 <b>' + addH + '시간 ' + addM + '분 뒤</b>는 몇 시 몇 분인가요?',
          visual: {
            type: 'time-line',
            nodes: [
              { label: fmtClock(h, m) },
              { label: fmtClock(h + addH, m) },
              { label: '?', blank: true }
            ],
            hops: ['+' + addH + '시간', '+' + addM + '분']
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            fmtClock(end.h + 1, end.m),
            fmtClock(end.h, end.m + 5 <= 55 ? end.m + 5 : end.m - 5),
            fmtClock(end.h, Math.max(5, end.m - 10))
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            fmtClock(h, m) + '에서 ' + addH + '시간 뒤는 ' + fmtClock(h + addH, m) + '이에요.',
            '거기서 ' + addM + '분을 더하면 ' + ans + '이에요.'
          ],
          explanation: fmtClock(h, m) + ' → (+' + addH + '시간) ' + fmtClock(h + addH, m) + ' → (+' + addM + '분) ' + ans + '입니다.',
          parentTip: '‘시간 먼저 더하고 분 더하기’로 단계를 나누어 계산하면 정확합니다.'
        };
      }
    },
    {
      id: 'u22_4_lv2_train_strip_time',
      lessonIds: ['2-2-u4-l5'],
      level: 2,
      family: 'f_time_strip',
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const routes = [
          { a: '목포', b: '공주', c: '서울' },
          { a: '서울', b: '대전', c: '부산' },
          { a: '광주', b: '천안', c: '수원' }
        ];
        const rt = rng.pick(routes);
        const h1 = rng.int(8, 9);
        const dur1 = rng.pick([70, 80, 90]);
        const dur2 = rng.pick([60, 70, 80]);
        const t2 = addMinutes(h1, 0, dur1);
        const t3 = addMinutes(t2.h, t2.m, dur2);
        const askSecond = rng.bool();
        const ansMin = askSecond ? dur2 : dur1;
        const fromSt = askSecond ? rt.b : rt.a;
        const toSt = askSecond ? rt.c : rt.b;
        const rStart = askSecond ? dur1 : 0;
        const rEnd = askSecond ? (dur1 + dur2) : dur1;
        return {
          fp: 'u22_4_train_' + h1 + '_' + dur1 + '_' + dur2 + '_' + (askSecond ? '2' : '1'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l5',
          sourceTag: '교과서 94~95쪽·익힘 62쪽 · 기차 시간 띠',
          prompt: '기차 이동 시간 띠를 보고 <b>' + fromSt + '에서 ' + toSt + '까지</b> 이동하는 데 걸린 시간은 모두 몇 분인지 구해 보세요.',
          visual: {
            type: 'time-strip-bar',
            mode: 'hour-10min',
            startHour: h1,
            hours: 3,
            range: { startMin: rStart, endMin: rEnd, color: '#FDE68A' },
            markers: [
              { min: 0, label: rt.a },
              { min: dur1, label: rt.b },
              { min: dur1 + dur2, label: rt.c }
            ],
            caption: rt.a + ' ' + fmtClock(h1, 0) + ' → ' + rt.b + ' ' + fmtClock(t2.h, t2.m) + ' → ' + rt.c + ' ' + fmtClock(t3.h, t3.m)
          },
          inputType: 'keypad',
          answerUnit: '분',
          answer: String(ansMin),
          answerDisplay: ansMin + '분 (' + Math.floor(ansMin / 60) + '시간' + (ansMin % 60 ? ' ' + (ansMin % 60) + '분' : '') + ')',
          hints: [
            '시간 띠에서 색칠된 구간의 10분 칸 수를 세어 보세요.',
            '1시간 = 60분이므로 ' + Math.floor(ansMin / 60) + '시간 ' + (ansMin % 60) + '분 = ' + ansMin + '분이에요.'
          ],
          explanation: fromSt + '에서 ' + toSt + '까지 색칠된 시간은 ' + ansMin + '분입니다.',
          parentTip: '교과서 94~95쪽(서울→대전→부산)과 익힘 62쪽 2번(목포→공주→서울) 시간 띠 원형입니다.'
        };
      }
    },
    {
      id: 'u22_4_lv2_over_1hr_all_chip',
      lessonIds: ['2-2-u4-l5', '2-2-u4-l8'],
      level: 2,
      family: 'f_over_1hr',
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const labels = ['가', '나', '다', '라'];
        const actNames = rng.shuffle(['도자기', '빵 굽기', '목공', '비누', '열매 줍기']);
        const hitCount = rng.pick([2, 3]);
        const overDurs = rng.shuffle([65, 70, 75, 80, 90]).slice(0, hitCount);
        const underDurs = rng.shuffle([40, 45, 50, 55, 60]).slice(0, 4 - hitCount);
        const starts = [{ h: 10, m: 10 }, { h: 11, m: 20 }, { h: 1, m: 30 }, { h: 2, m: 40 }];
        const durs = rng.shuffle(
          overDurs.map(function (d) { return { d: d, isOk: true }; })
            .concat(underDurs.map(function (d) { return { d: d, isOk: false }; }))
        );
        const hits = [];
        const rows = durs.map(function (it, i) {
          if (it.isOk) hits.push(labels[i]);
          const s = starts[i];
          const e = addMinutes(s.h, s.m, it.d);
          return [labels[i], actNames[i], s.h + ':' + String(s.m).padStart(2, '0') + '~' + e.h + ':' + String(e.m).padStart(2, '0')];
        });
        const ans = hits.join(' ');
        return {
          fp: 'u22_4_o1h_' + hitCount + '_' + durs.map(function (x) { return x.d; }).join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l5',
          sourceTag: '교과서 95쪽 원형 · 1시간 초과 체험',
          prompt: '체험학습 시간표를 보고 걸린 시간이 <b>1시간(60분)보다 긴 체험</b>을 <b>모두</b> 찾아 기호를 고르세요.',
          visual: { type: 'info-table', headers: ['기호', '체험', '시간'], rows: rows },
          inputType: 'chip-pad',
          chips: labels.slice(),
          chipSeparator: ' ',
          answer: ans,
          acceptAnswers: makePermAccepts(hits, ' '),
          answerDisplay: hits.join(', '),
          hints: [
            '1시간은 60분이에요. 60분과 딱 같은 체험은 ‘1시간보다 긴 것’이 아니에요!',
            '각 체험의 걸린 시간을 구해 60분을 넘는 기호 ' + hits.length + '개를 찾으세요.'
          ],
          explanation: '걸린 시간이 60분보다 긴 체험은 ' + durs.map(function (x, i) { return labels[i] + '(' + x.d + '분)'; }).join(', ') + ' 중 ' + hits.join(', ') + '입니다.',
          parentTip: '교과서 95쪽 3번(1시간이 넘는 활동 모두 찾기) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_4_lv2_day_strip_school',
      lessonIds: ['2-2-u4-l6'],
      level: 2,
      family: 'f_day_strip',
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const startAm = rng.pick([8, 9]);
        const endPm = rng.pick([2, 3, 4]);
        const end24 = 12 + endPm;
        const dur = end24 - startAm;
        return {
          fp: 'u22_4_dss_' + startAm + '_' + endPm,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l6',
          sourceTag: '익힘 64쪽 원형 · 24시간 띠 읽기',
          prompt: H.withJosa(name, '이/가') + ' 오전 <b>' + startAm + '시</b>에 등교하여 오후 <b>' + endPm + '시</b>에 하교했습니다. 색칠된 하루 시간 띠를 보고 학교에 있었던 시간은 모두 몇 시간인지 구하세요.',
          visual: {
            type: 'time-strip-bar',
            mode: 'day-24h',
            range: { startHour24: startAm, endHour24: end24, color: '#FDE68A' },
            caption: '오전 ' + startAm + '시 ~ 오후 ' + endPm + '시 (1칸 = 1시간)'
          },
          inputType: 'keypad',
          answerUnit: '시간',
          answer: String(dur),
          answerDisplay: dur + '시간',
          hints: [
            '오전 ' + startAm + '시부터 낮 12시까지는 ' + (12 - startAm) + '칸(시간)이에요.',
            '낮 12시부터 오후 ' + endPm + '시까지 ' + endPm + '칸을 더하면 모두 ' + dur + '시간이에요.'
          ],
          explanation: '오전 ' + (12 - startAm) + '시간 + 오후 ' + endPm + '시간 = ' + dur + '시간입니다.',
          parentTip: '익힘 64쪽 3번(학교에 있었던 시간 띠) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_4_lv2_am_to_pm',
      lessonIds: ['2-2-u4-l6'],
      level: 2,
      family: 'f_am_pm',
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const amH = rng.int(8, 11);
        const pmH = rng.int(1, 5);
        const dur = (12 - amH) + pmH;
        return {
          fp: 'u22_4_ampm_' + amH + '_' + pmH,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l6',
          sourceTag: '교과서 103쪽 원형 · 오전→오후',
          prompt: '<b>오전 ' + amH + '시</b>부터 같은 날 <b>오후 ' + pmH + '시</b>까지는 모두 몇 시간인가요?',
          visual: {
            type: 'time-line',
            nodes: [{ label: '오전 ' + amH + '시' }, { label: '낮 12시' }, { label: '오후 ' + pmH + '시' }],
            hops: ['+' + (12 - amH) + '시간', '+' + pmH + '시간']
          },
          inputType: 'keypad',
          answerUnit: '시간',
          answer: String(dur),
          answerDisplay: dur + '시간',
          hints: [
            '낮 12시를 기준으로 나누어 세어요.',
            '오전 ' + (12 - amH) + '시간 + 오후 ' + pmH + '시간 = ' + dur + '시간이에요.'
          ],
          explanation: '오전 ' + amH + '시부터 낮 12시까지 ' + (12 - amH) + '시간, 낮 12시부터 오후 ' + pmH + '시까지 ' + pmH + '시간이므로 모두 ' + dur + '시간입니다.',
          parentTip: '낮 12시를 징검다리로 삼아 앞뒤 시간을 따로 더하는 전략이 핵심입니다.'
        };
      }
    },
    {
      id: 'u22_4_lv2_camp_ampm_all_chip',
      lessonIds: ['2-2-u4-l6', '2-2-u4-l8'],
      level: 2,
      family: 'f_camp_ampm',
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const labels = ['가', '나', '다', '라'];
        const t1 = rng.pick([9, 10]);
        const t2 = rng.pick([2, 3]);
        const t3 = rng.pick([7, 8]);
        const t4 = rng.pick([9, 10]);
        const truePool = [
          '텐트 치기는 낮 12시 전인 오전에 합니다.',
          '숲 체험부터 별자리 관찰까지는 ' + (t3 - t2) + '시간 차이입니다.',
          '첫째 날 오전 ' + t1 + '시부터 둘째 날 오전 ' + t1 + '시까지는 1일(24시간)입니다.',
          '별자리 관찰은 저녁 ' + t3 + '시이므로 오후 시각입니다.'
        ];
        const falsePool = [
          '숲 체험은 오전 시각에 합니다.',
          '낮 12시부터 밤 12시까지는 오전입니다.',
          '하루는 오전 12시간과 오후 12시간을 합쳐 12시간입니다.',
          '짐 정리는 첫째 날 오후에 합니다.'
        ];
        const hitCount = rng.pick([2, 3]);
        const pickedT = rng.shuffle(truePool).slice(0, hitCount).map(function (t) { return { text: t, isOk: true }; });
        const pickedF = rng.shuffle(falsePool).slice(0, 4 - hitCount).map(function (t) { return { text: t, isOk: false }; });
        const items = rng.shuffle(pickedT.concat(pickedF));
        const hits = [];
        const listTxt = items.map(function (it, i) {
          if (it.isOk) hits.push(labels[i]);
          return '<b>' + labels[i] + '</b> ' + it.text;
        }).join('<br>');
        const ans = hits.join(' ');
        return {
          fp: 'u22_4_campc_' + t1 + '_' + t2 + '_' + t3 + '_' + t4 + '_' + hitCount,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l6',
          sourceTag: '익힘 65쪽 원형 · 야영 일정 판별',
          prompt: '1박 2일 야영 일정표를 보고 오전·오후 설명이 <b>바른 것</b>을 <b>모두</b> 찾아 기호를 고르세요.<br>' + listTxt,
          visual: {
            type: 'info-table',
            headers: ['날짜', '시각', '활동'],
            rows: [
              ['첫째 날', '오전 ' + t1 + '시', '텐트 치기'],
              ['첫째 날', '오후 ' + t2 + '시', '숲 체험'],
              ['첫째 날', '오후 ' + t3 + '시', '별자리 관찰'],
              ['둘째 날', '오전 ' + t4 + '시', '짐 정리']
            ]
          },
          inputType: 'chip-pad',
          chips: labels.slice(),
          chipSeparator: ' ',
          answer: ans,
          acceptAnswers: makePermAccepts(hits, ' '),
          answerDisplay: hits.join(', '),
          hints: [
            '밤 12시~낮 12시 전은 오전, 낮 12시~밤 12시 전은 오후예요.',
            '일정표와 비교해 바른 설명은 모두 ' + hits.length + '개예요.'
          ],
          explanation: '야영 일정표와 하루(24시간) 기준에 맞는 바른 설명은 ' + hits.join(', ') + '입니다.',
          parentTip: '익힘 65쪽 4번(야영 일정표 바르게 말한 사람 모두 찾기) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_4_lv2_cal_count_dow',
      lessonIds: ['2-2-u4-l7', '2-2-u4-l8'],
      level: 2,
      family: 'f_cal_read',
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const months = [
          { m: 3, d: 31 }, { m: 4, d: 30 }, { m: 5, d: 31 },
          { m: 6, d: 30 }, { m: 7, d: 31 }, { m: 9, d: 30 }, { m: 10, d: 31 }
        ];
        const info = rng.pick(months);
        const startDow = rng.int(0, 6);
        const targetDow = rng.int(0, 6);
        const hitDays = [];
        for (let day = 1; day <= info.d; day++) {
          if ((startDow + day - 1) % 7 === targetDow) hitDays.push(day);
        }
        const ans = hitDays.length;
        const dowName = DOWS[targetDow] + '요일';
        return {
          fp: 'u22_4_cdow_' + info.m + '_' + startDow + '_' + targetDow,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l7',
          sourceTag: '익힘 66쪽 원형 · 달력 요일 세기',
          prompt: info.m + '월 달력을 보고 <b>' + dowName + '</b>은 모두 몇 번 있는지 구하세요.',
          visual: {
            type: 'mini-calendar',
            month: info.m, startDow: startDow, daysInMonth: info.d,
            highlights: []
          },
          inputType: 'keypad',
          answerUnit: '번',
          answer: String(ans),
          answerDisplay: ans + '번',
          hints: [
            '달력에서 ‘' + DOWS[targetDow] + '’ 세로줄에 있는 날짜를 위에서 아래로 세어 보세요.',
            hitDays.join(', ') + '일로 모두 ' + ans + '번이에요.'
          ],
          explanation: info.m + '월 달력의 ' + ko.w(dowName, '은/는') + ' ' + hitDays.join(', ') + '일로 모두 ' + ans + '번 있습니다.',
          parentTip: '익힘 66쪽 2번 원형입니다. 한 달에 같은 요일이 4번 또는 5번 있음을 확인해 보세요.'
        };
      }
    },
    {
      id: 'u22_4_lv2_cal_weeks_shift',
      lessonIds: ['2-2-u4-l7', '2-2-u4-l8'],
      level: 2,
      family: 'f_cal_shift',
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const month = rng.pick([3, 5, 7, 8, 10]);
        const startDow = rng.int(0, 6);
        const isAfter = rng.bool();
        const weeks = rng.pick([1, 2]);
        const day1 = isAfter ? rng.int(4, 14) : rng.int(weeks * 7 + 2, 28);
        const targetDay = isAfter ? (day1 + weeks * 7) : (day1 - weeks * 7);
        const dow = DOWS[(startDow + day1 - 1) % 7];
        const dirWord = isAfter ? '뒤' : '전';
        return {
          fp: 'u22_4_cws_' + month + '_' + startDow + '_' + day1 + '_' + weeks + '_' + (isAfter ? 'A' : 'B'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l7',
          sourceTag: '교과서 103쪽·익힘 66쪽 · 주 단위 날짜',
          prompt: month + '월 달력에서 <b>' + day1 + '일</b>(' + dow + '요일)로부터 꼭 <b>' + weeks + '주일 ' + dirWord + '</b>는 ' + month + '월 며칠인가요?',
          visual: {
            type: 'mini-calendar',
            month: month, startDow: startDow, daysInMonth: 31,
            highlights: [{ day: day1, tag: '기준' }]
          },
          inputType: 'keypad',
          answerUnit: '일',
          answer: String(targetDay),
          answerDisplay: month + '월 ' + targetDay + '일 (' + dow + '요일)',
          hints: [
            '1주일은 7일이므로 ' + weeks + '주일은 ' + (weeks * 7) + '일이에요.',
            '달력에서 ' + day1 + '일의 바로 ' + (isAfter ? '아래' : '위') + '로 ' + weeks + '칸 이동하면 ' + targetDay + '일이에요.'
          ],
          explanation: weeks + '주일은 ' + (weeks * 7) + '일이므로 ' + day1 + (isAfter ? ' + ' : ' − ') + (weeks * 7) + ' = ' + targetDay + '일(' + dow + '요일)입니다.',
          parentTip: '익힘 66쪽 4번(1주일 전·2주일 후 생일) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_4_lv2_months_31_all_chip',
      lessonIds: ['2-2-u4-l7', '2-2-u4-l8'],
      level: 2,
      family: 'f_cal_unit',
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const labels = ['가', '나', '다', '라', '마'];
        const m31 = [1, 3, 5, 7, 8, 10, 12];
        const m30 = [4, 6, 9, 11];
        const ask31 = rng.bool();
        const hitCount = rng.pick([2, 3]);
        const targetPool = ask31 ? m31 : m30;
        const otherPool = ask31 ? m30 : m31;
        const pickedOk = rng.shuffle(targetPool).slice(0, hitCount).map(function (m) { return { m: m, isOk: true }; });
        const pickedNo = rng.shuffle(otherPool).slice(0, 5 - hitCount).map(function (m) { return { m: m, isOk: false }; });
        const items = rng.shuffle(pickedOk.concat(pickedNo));
        const hits = [];
        const clues = items.map(function (it, i) {
          if (it.isOk) hits.push(labels[i]);
          return '<b>' + labels[i] + '</b>: ' + it.m + '월';
        });
        const targetDays = ask31 ? 31 : 30;
        const ans = hits.join(' ');
        return {
          fp: 'u22_4_m31c_' + targetDays + '_' + items.map(function (x) { return x.m; }).join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l7',
          sourceTag: '교과서 101쪽·익힘 67쪽 · 큰달·작은달',
          prompt: '다음 중에서 마지막 날이 <b>' + targetDays + '일</b>인 달을 <b>모두</b> 찾아 기호를 고르세요.',
          visual: { type: 'clue-box', title: '다섯 개의 달', clues: clues },
          inputType: 'chip-pad',
          chips: labels.slice(),
          chipSeparator: ' ',
          answer: ans,
          acceptAnswers: makePermAccepts(hits, ' '),
          answerDisplay: hits.join(', '),
          hints: [
            '31일까지 있는 달은 1, 3, 5, 7, 8, 10, 12월이고, 30일까지 있는 달은 4, 6, 9, 11월이에요.',
            targetDays + '일까지 있는 달은 모두 ' + hits.length + '개예요.'
          ],
          explanation: '마지막 날이 ' + targetDays + '일인 달은 ' + hits.join(', ') + '입니다.',
          parentTip: '익힘 67쪽 5번 원형입니다. 주먹 마디 세기로 큰달(31일)과 작은달(30일)을 구분해 보세요.'
        };
      }
    },
    {
      id: 'u22_4_lv2_growth_story_span',
      lessonIds: ['2-2-u4-l7', '2-2-u4-l8'],
      level: 2,
      family: 'f_growth_story',
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const mode = rng.int(0, 2);
        if (mode === 0) {
          const y1 = rng.pick([2021, 2022]);
          const dy = rng.pick([2, 3]);
          const mo = rng.pick([4, 5, 6]);
          const day = rng.pick([10, 12, 15]);
          const ans = dy + '년 후';
          return {
            fp: 'u22_4_grow_y_' + y1 + '_' + dy,
            lessonId: (ctx && ctx.lessonId) || '2-2-u4-l8',
            sourceTag: '교과서 104~105쪽 · 나의 성장 이야기',
            prompt: name + '의 성장 이야기입니다. 처음 세발자전거를 탄 날부터 처음 줄넘기를 성공한 날까지는 <b>얼마 후</b>인가요?',
            visual: {
              type: 'info-table',
              headers: ['성장 기록', '날짜'],
              rows: [
                ['처음 세발자전거를 탄 날', y1 + '년 ' + mo + '월 ' + day + '일'],
                ['처음 줄넘기를 성공한 날', (y1 + dy) + '년 ' + mo + '월 ' + day + '일']
              ]
            },
            inputType: 'choice',
            choices: uniqueChoices(rng, ans, [dy + '개월 후', dy + '주 후', (dy + 1) + '년 후']),
            answer: ans,
            answerDisplay: ans,
            hints: [
              '월과 일은 같고 연도만 ' + y1 + '년에서 ' + (y1 + dy) + '년으로 바뀌었어요.',
              (y1 + dy) + ' − ' + y1 + ' = ' + dy + '년 후예요.'
            ],
            explanation: '월과 일이 같고 연도가 ' + dy + ' 커졌으므로 ' + ans + '입니다.',
            parentTip: '교과서 104~105쪽 ‘나의 성장 이야기’ 원형입니다. 년·개월·주 단위를 날짜 변화로 구별해 보세요.'
          };
        }
        if (mode === 1) {
          const m1 = rng.pick([3, 4, 5]);
          const dm = rng.pick([2, 3, 4]);
          const day = rng.pick([12, 15, 18]);
          const ans = dm + '개월 후';
          return {
            fp: 'u22_4_grow_m_' + m1 + '_' + dm,
            lessonId: (ctx && ctx.lessonId) || '2-2-u4-l8',
            sourceTag: '교과서 104~105쪽 · 나의 성장 이야기',
            prompt: name + '의 성장 이야기입니다. 처음 줄넘기를 성공한 날부터 처음 두발자전거를 탄 날까지는 <b>얼마 후</b>인가요?',
            visual: {
              type: 'info-table',
              headers: ['성장 기록', '날짜'],
              rows: [
                ['처음 줄넘기를 성공한 날', '2024년 ' + m1 + '월 ' + day + '일'],
                ['처음 두발자전거를 탄 날', '2024년 ' + (m1 + dm) + '월 ' + day + '일']
              ]
            },
            inputType: 'choice',
            choices: uniqueChoices(rng, ans, [dm + '년 후', dm + '주 후', (dm + 1) + '개월 후']),
            answer: ans,
            answerDisplay: ans,
            hints: [
              '연도와 일은 같고 월만 ' + m1 + '월에서 ' + (m1 + dm) + '월로 바뀌었어요.',
              (m1 + dm) + ' − ' + m1 + ' = ' + dm + '개월 후예요.'
            ],
            explanation: '연도와 일이 같고 월이 ' + dm + ' 커졌으므로 ' + ans + '입니다.',
            parentTip: '같은 날에 달이 바뀐 횟수가 곧 경과한 개월 수입니다.'
          };
        }
        const d1 = rng.pick([5, 8, 10, 12]);
        const dw = rng.pick([2, 3]);
        const d2 = d1 + dw * 7;
        const ans = dw + '주 후';
        return {
          fp: 'u22_4_grow_w_' + d1 + '_' + dw,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l8',
          sourceTag: '교과서 104~105쪽 · 나의 성장 이야기',
          prompt: name + '의 성장 이야기입니다. 처음 두발자전거를 탄 날부터 처음 혼자서 수영한 날까지는 <b>얼마 후</b>인가요?',
          visual: {
            type: 'info-table',
            headers: ['성장 기록', '날짜'],
            rows: [
              ['처음 두발자전거를 탄 날', '2024년 7월 ' + d1 + '일'],
              ['처음 혼자서 수영한 날', '2024년 7월 ' + d2 + '일']
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [dw + '개월 후', dw + '년 후', (dw + 1) + '주 후']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '7월 ' + d1 + '일부터 7월 ' + d2 + '일까지는 ' + (dw * 7) + '일이 지났어요.',
            '1주일은 7일이므로 ' + (dw * 7) + '일은 ' + dw + '주 후예요.'
          ],
          explanation: d2 + ' − ' + d1 + ' = ' + (dw * 7) + '일이므로 ' + ans + '입니다.',
          parentTip: '교과서 104쪽(7월 12일→7월 26일 = 2주 후) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_4_lv1_before_make60',
      lessonIds: ['2-2-u4-l3'],
      level: 1,
      family: 'f_before_concept',
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const h = rng.int(1, 11);
        const rem = rng.pick([5, 10, 15, 20]);
        const m = 60 - rem;
        const nh = nextHour(h);
        return {
          fp: 'u22_4_bm60_' + h + '_' + rem,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l3',
          sourceTag: '★개념 징검다리 · 교과서 90쪽 60 만들기',
          prompt: '시계가 <b>' + fmtClock(h, m) + '</b>을 가리키고 있습니다. 곧 <b>' + nh + '시</b>가 되려면 <b>몇 분</b> 더 지나야 할까요?',
          visual: { type: 'analog-clock', h: h, m: m, label: fmtClock(h, m) },
          inputType: 'keypad',
          answerUnit: '분',
          answer: String(rem),
          answerDisplay: rem + '분 (' + nh + '시 ' + rem + '분 전)',
          hints: [
            '긴바늘이 12(60분)까지 가려면 몇 칸 더 가야 하는지 세어 보세요.',
            '60 − ' + m + ' = ' + rem + '분 남았으므로 ‘' + nh + '시 ' + rem + '분 전’이라고도 읽어요.'
          ],
          explanation: '60 − ' + m + ' = ' + rem + '분 더 지나면 ' + nh + '시가 됩니다.',
          parentTip: '교과서 90쪽 도입 활동(‘몇 분 후에 9시가 되나요?’)으로, ‘○시 ○분 전’ 개념의 출발점입니다.'
        };
      }
    },
    {
      id: 'u22_4_lv1_cal_read_day_dow',
      lessonIds: ['2-2-u4-l7'],
      level: 1,
      family: 'f_cal_read',
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const months = [
          { m: 3, d: 31 }, { m: 5, d: 31 }, { m: 7, d: 31 }, { m: 10, d: 31 }
        ];
        const info = rng.pick(months);
        const startDow = rng.int(0, 6);
        const day = rng.int(5, 26);
        const dowIdx = (startDow + day - 1) % 7;
        const ans = DOWS[dowIdx] + '요일';
        return {
          fp: 'u22_4_crdd_' + info.m + '_' + startDow + '_' + day,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l7',
          sourceTag: '교과서 98쪽·익힘 66쪽 · 달력 요일 읽기',
          prompt: info.m + '월 달력을 보고 <b>' + info.m + '월 ' + day + '일</b>은 무슨 요일인지 고르세요.',
          visual: {
            type: 'mini-calendar',
            month: info.m, startDow: startDow, daysInMonth: info.d,
            highlights: [{ day: day, tag: '?' }]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            DOWS[(dowIdx + 1) % 7] + '요일',
            DOWS[(dowIdx + 6) % 7] + '요일',
            DOWS[(dowIdx + 2) % 7] + '요일'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '달력에서 ' + day + '일이 있는 세로줄 맨 위를 따라 올라가 요일을 읽어 보세요.'
          ],
          explanation: info.m + '월 달력에서 ' + day + '일은 ' + ans + ' 줄에 있습니다.',
          parentTip: '익힘 66쪽 3번 원형입니다. 달력의 세로줄이 요일을 나타냄을 먼저 익혀 주세요.'
        };
      }
    },
    {
      id: 'u22_4_lv2_read_near_hour_5min',
      lessonIds: ['2-2-u4-l1'],
      level: 2,
      family: 'f_near_hour',
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const h = rng.int(1, 11);
        const m = rng.pick([45, 50, 55]);
        const nh = nextHour(h);
        const ans = fmtClock(h, m);
        return {
          fp: 'u22_4_nh5_' + h + '_' + m,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l1',
          sourceTag: '★개념 특화 · 5분 정시 직전 읽기',
          prompt: '짧은바늘이 ' + nh + '에 아주 가까이 와 있습니다. 5분 눈금을 보고 시계가 가리키는 시각을 바르게 고르세요.',
          visual: { type: 'analog-clock', h: h, m: m },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            fmtClock(nh, m),
            fmtClock(h, m / 5),
            fmtClock(nh, 60 - m)
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '긴바늘이 아직 12를 넘지 않았으므로 ' + nh + '시가 아니라 ' + h + '시예요!',
            '긴바늘이 숫자 ' + ko.w(m / 5, '을/를') + ' 가리키므로 ' + m + '분 → ' + ans + '이에요.'
          ],
          explanation: '긴바늘이 12에 닿기 전이므로 아직 ' + h + '시이며, 숫자 ' + (m / 5) + '은 ' + m + '분이므로 ' + ans + '입니다.',
          parentTip: '1차시(5분 단위) 범위 안에서 45·50·55분 정시 직전 함정만 따로 훈련하는 전용 문항입니다.'
        };
      }
    },
    {
      id: 'u22_4_lv2_hands_pos_5min',
      lessonIds: ['2-2-u4-l1'],
      level: 2,
      family: 'f_hands_clue',
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const h = rng.int(2, 10);
        const nh = h + 1;
        const isLate = rng.bool();
        const m = isLate ? rng.pick([50, 55]) : rng.pick([5, 10]);
        const ans = isLate
          ? (ko.w(h, '과/와') + ' ' + nh + ' 사이에서 ' + nh + '에 더 가깝다')
          : (ko.w(h, '과/와') + ' ' + nh + ' 사이에서 ' + h + '에 더 가깝다');
        const other = isLate
          ? (ko.w(h, '과/와') + ' ' + nh + ' 사이에서 ' + h + '에 더 가깝다')
          : (ko.w(h, '과/와') + ' ' + nh + ' 사이에서 ' + nh + '에 더 가깝다');
        return {
          fp: 'u22_4_hp5_' + h + '_' + m,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l1',
          sourceTag: '★개념 특화 · 짧은바늘 연동 이동 원리',
          prompt: '시계가 <b>' + fmtClock(h, m) + '</b>을 가리킬 때, <b>짧은바늘의 위치</b>로 바른 설명은 어느 것인가요?',
          visual: { type: 'formula-card', html: '<b>' + fmtClock(h, m) + '</b>일 때 짧은바늘의 위치는?' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            other,
            '숫자 ' + ko.w(nh, '을/를') + ' 이미 지나 ' + nextHour(nh) + ' 쪽에 있다',
            '긴바늘이 움직여도 짧은바늘은 숫자 ' + h + '에 가만히 멈춰 있다'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '긴바늘이 한 바퀴 도는 동안 짧은바늘도 ' + h + '에서 ' + nh + '까지 조금씩 움직여요!',
            isLate ? (m + '분은 ' + nh + '시가 거의 다 된 시각이므로 짧은바늘이 ' + nh + '에 아주 가까워요.') : (m + '분은 ' + h + '시가 막 지난 시각이므로 짧은바늘이 ' + h + '에 가까워요.')
          ],
          explanation: fmtClock(h, m) + '은 ' + (isLate ? (nh + '시에 거의 가까워진 시각이므로 ') : (h + '시를 막 지난 시각이므로 ')) + ans + '.',
          parentTip: '‘긴바늘이 돌면 짧은바늘도 조금씩 다음 숫자로 이동한다’는 아날로그 시계의 핵심 원리를 다집니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-2-u4', templates);
})(window);
