/* =========================================================
   js/variants/2-2-u4-lv34.js · 2학년 2학기 4단원 [시각과 시간] 변형·오개념 Lv.3~4 (5종)
   - 선행 금지: 초(seconds), 윤년(2월 29일), ÷ 기호 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  function fmtClock(h, m) {
    return m === 0 ? (h + '시') : (h + '시 ' + m + '분');
  }

  function addMinutes(h, m, delta) {
    let total = ((h % 12) * 60 + m + delta) % 720;
    if (total < 0) total += 720;
    const nh = Math.floor(total / 60) || 12;
    const nm = total % 60;
    return { h: nh, m: nm };
  }

  MathBank.helpers.registerVariants('2-2-u4', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u22_4_v3_same_elapsed_match',
      lessonIds: ['2-2-u4-l5', '2-2-u4-l8'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const refName = rng.pick(['영화 보기', '미술 수업', '박물관 구경']);
        const refDur = rng.pick([45, 50, 55, 70, 75]);
        const refS = { h: rng.int(1, 3), m: rng.pick([15, 20, 30, 40]) };
        const refE = addMinutes(refS.h, refS.m, refDur);
        const actPool = rng.shuffle(['도자기', '빵 만들기', '목공', '비누 만들기']);
        const specs = [
          { name: actPool[0], dur: refDur, s: { h: 1, m: 10 }, isOk: true },
          { name: actPool[1], dur: refDur - 10, s: { h: 2, m: 25 }, isOk: false },
          { name: actPool[2], dur: refDur + 10, s: { h: 3, m: 35 }, isOk: false },
          { name: actPool[3], dur: refDur + 15, s: { h: 4, m: 15 }, isOk: false }
        ];
        const rowsData = rng.shuffle(specs);
        const ansItem = specs[0];
        return {
          fp: 'u22_4_v3_sem_' + refDur + '_' + refS.h + '_' + refS.m,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l5',
          prompt: '<b>' + refName + '</b>는 오후 <b>' + fmtClock(refS.h, refS.m) + '</b>부터 <b>' + fmtClock(refE.h, refE.m) + '</b>까지 진행했습니다. 표에서 <b>걸린 시간이 같은 체험</b>은 어느 것인가요?',
          visual: {
            type: 'info-table',
            headers: ['체험', '시작 시각', '끝낸 시각'],
            rows: rowsData.map(function (r) {
              const e = addMinutes(r.s.h, r.s.m, r.dur);
              return [r.name, fmtClock(r.s.h, r.s.m), fmtClock(e.h, e.m)];
            })
          },
          inputType: 'choice',
          choices: rowsData.map(function (r) { return r.name; }),
          answer: ansItem.name,
          answerDisplay: ansItem.name + ' (' + refDur + '분)',
          hints: [
            refName + '에 걸린 시간은 ' + refDur + '분이에요.',
            '표에서 각 체험이 걸린 시간을 구해 ' + refDur + '분인 것을 찾으세요.'
          ],
          explanation: refName + '의 걸린 시간은 ' + refDur + '분이고, 표에서 ' + refDur + '분 걸린 체험은 ' + ansItem.name + '입니다.',
          parentTip: '기준 활동의 걸린 시간을 먼저 구한 뒤 표의 4개 체험과 차례로 비교해 보세요.'
        };
      }
    },
    {
      id: 'u22_4_v3_cal_weekly_plan_count',
      lessonIds: ['2-2-u4-l7', '2-2-u4-l8'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const DOWS = ['일', '월', '화', '수', '목', '금', '토'];
        const months = [
          { m: 4, d: 30 }, { m: 5, d: 31 }, { m: 6, d: 30 },
          { m: 7, d: 31 }, { m: 9, d: 30 }, { m: 10, d: 31 }
        ];
        const info = rng.pick(months);
        const startDow = rng.int(0, 6);
        const pair = rng.pick([[1, 3], [2, 4], [1, 5], [3, 6]]);
        let cnt = 0;
        for (let day = 1; day <= info.d; day++) {
          const dw = (startDow + day - 1) % 7;
          if (dw === pair[0] || dw === pair[1]) cnt++;
        }
        const ans = cnt + '일';
        const choices = H.buildNumChoices(rng, cnt, [cnt - 1, cnt + 1, cnt + 2], { min: 6, max: 14, unit: '일' });
        return {
          fp: 'u22_4_v3_cwpc_' + info.m + '_' + startDow + '_' + pair.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l7',
          prompt: info.m + '월 달력에서 매주 <b>' + DOWS[pair[0]] + '요일</b>과 <b>' + DOWS[pair[1]] + '요일</b>에 줄넘기 운동을 합니다. ' + info.m + '월 한 달 동안 운동하는 날은 모두 며칠인가요?',
          visual: {
            type: 'mini-calendar',
            month: info.m, startDow: startDow, daysInMonth: info.d,
            highlights: []
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '달력에서 ' + DOWS[pair[0]] + '요일 세로줄과 ' + DOWS[pair[1]] + '요일 세로줄에 있는 날짜 수를 각각 세어 보세요.',
            '두 요일의 날수를 더하면 모두 ' + ans + '이에요.'
          ],
          explanation: info.m + '월 달력에서 ' + DOWS[pair[0]] + '요일과 ' + DOWS[pair[1]] + '요일의 날짜를 모두 세면 ' + ans + '입니다.',
          parentTip: '달력의 두 세로줄을 각각 센 뒤 더하는 연습으로 실생활 계획 문제에 대비합니다.'
        };
      }
    },
    {
      id: 'u22_4_v3_reverse_start_before',
      lessonIds: ['2-2-u4-l5', '2-2-u4-l8'],
      level: 3,
      patternType: 'reverse-word',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const targetH = rng.int(3, 10);
        const rem = rng.pick([5, 10, 15]);
        const dur = rng.pick([25, 30, 35, 40, 45]);
        const endH = targetH - 1;
        const endM = 60 - rem;
        const st = addMinutes(endH, endM, -dur);
        const trap = addMinutes(targetH, 0, -dur);
        const ans = fmtClock(st.h, st.m);
        const choices = H.buildConceptChoices(rng, ans, [
          fmtClock(trap.h, trap.m),
          fmtClock(st.h, (st.m + 5) % 60),
          fmtClock(st.h, Math.max(5, st.m - 5))
        ], [fmtClock(st.h, (st.m + 10) % 60)]);
        return {
          fp: 'u22_4_v3_rsb_' + targetH + '_' + rem + '_' + dur,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l5',
          prompt: '만들기 활동을 <b>' + dur + '분</b> 동안 하고 <b>' + targetH + '시 ' + rem + '분 전</b>에 끝냈습니다. 만들기 활동을 시작한 시각은 몇 시 몇 분인가요?',
          visual: {
            type: 'time-line',
            nodes: [{ label: '?', blank: true }, { label: targetH + '시 ' + rem + '분 전' }],
            hops: ['+' + dur + '분']
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            targetH + '시 ' + rem + '분 전은 ' + fmtClock(endH, endM) + '이에요!',
            fmtClock(endH, endM) + '에서 ' + dur + '분을 거꾸로 빼면 ' + ko.w(ans, '이에요/예요') + '.'
          ],
          explanation: targetH + '시 ' + rem + '분 전 = ' + fmtClock(endH, endM) + '이고, ' + dur + '분 전은 ' + ans + '입니다.',
          parentTip: '‘몇 시 몇 분 전’을 먼저 보통 시각으로 바꾼 뒤 거꾸로 시간을 빼는 2단계 연습입니다.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u22_4_v4_two_step_schedule',
      lessonIds: ['2-2-u4-l4', '2-2-u4-l5', '2-2-u4-l8'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const h1 = rng.int(1, 5);
        const m1 = rng.pick([20, 30, 40]);
        const d1 = rng.pick([30, 40]);
        const d2 = rng.pick([20, 30]);
        const totM = m1 + d1 + d2;
        const endH = h1 + Math.floor(totM / 60);
        const endM = totM % 60;
        const ans = fmtClock(endH, endM);
        const choices = H.buildConceptChoices(rng, ans, [
          fmtClock(endH - 1, endM),
          fmtClock(endH + 1, endM),
          fmtClock(endH, (endM + 10) % 60)
        ], [fmtClock(endH, (endM + 20) % 60)]);
        return {
          fp: 'u22_4_v4_2ss_' + h1 + '_' + m1 + '_' + d1 + '_' + d2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l4',
          prompt: H.withJosa(name, '은/는') + ' 오후 <b>' + h1 + '시 ' + m1 + '분</b>부터 수학 공부를 <b>' + d1 + '분</b> 하고, 곧바로 쉬는 시간 없이 독서를 <b>' + d2 + '분</b> 했습니다. 독서가 끝난 시각은 몇 시 몇 분인가요?',
          visual: {
            type: 'time-line',
            nodes: [{ label: h1 + '시 ' + m1 + '분' }, { label: '독서 시작' }, { label: '?', blank: true }],
            hops: ['+' + d1 + '분', '+' + d2 + '분']
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '공부와 독서에 걸린 전체 시간은 ' + d1 + ' + ' + d2 + ' = ' + (d1 + d2) + '분이에요.',
            m1 + '분에 ' + (d1 + d2) + '분을 더하면 ' + totM + '분이에요.',
            '60분마다 1시간으로 올리면 끝난 시각은 ' + ans + '이에요.'
          ],
          explanation: '총 ' + (d1 + d2) + '분이 지나므로 ' + h1 + '시 ' + m1 + '분에서 더하면 ' + ans + '입니다.',
          parentTip: '두 활동 시간을 먼저 합친 뒤 60분 단위로 시간을 올리면 실수가 줄어듭니다.'
        };
      }
    },
    {
      id: 'u22_4_v4_cal_biweekly_next_month',
      lessonIds: ['2-2-u4-l7', '2-2-u4-l8'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const months = [
          { m: 4, days: 30, next: 5 },
          { m: 5, days: 31, next: 6 },
          { m: 6, days: 30, next: 7 },
          { m: 9, days: 30, next: 10 },
          { m: 10, days: 31, next: 11 }
        ];
        const info = rng.pick(months);
        const startDow = rng.int(0, 6);
        const firstSat = ((6 - startDow + 7) % 7) + 1;
        const secondSat = firstSat + 7;
        const thirdHike = secondSat + 14;
        const nextDay = secondSat + 28 - info.days;
        const ans = info.next + '월 ' + nextDay + '일';
        const choices = H.buildConceptChoices(rng, ans, [
          info.next + '월 ' + (nextDay + 1) + '일',
          info.next + '월 ' + Math.max(1, nextDay - 1) + '일',
          info.next + '월 ' + (nextDay + 7) + '일'
        ]);
        return {
          fp: 'u22_4_v4_bw_' + info.m + '_' + startDow,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l7',
          prompt: info.m + '월 <b>둘째 토요일(' + secondSat + '일)</b>부터 <b>2주일마다</b> 등산을 합니다. <b>' + info.next + '월의 첫 등산 날짜</b>는 몇 월 며칠인가요?',
          visual: {
            type: 'mini-calendar',
            month: info.m, startDow: startDow, daysInMonth: info.days,
            highlights: [{ day: secondSat, tag: '등산' }]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '2주일은 14일이에요. ' + info.m + '월의 다음 등산일은 ' + secondSat + ' + 14 = ' + thirdHike + '일이에요.',
            info.m + '월은 ' + info.days + '일까지 있으므로, ' + thirdHike + '일에서 14일 뒤는 ' + ans + '이에요.'
          ],
          explanation: info.m + '월 등산일은 ' + secondSat + '일, ' + thirdHike + '일이고 ' + info.m + '월은 ' + info.days + '일까지이므로 다음 등산일은 ' + ans + '입니다.',
          parentTip: '2주일(+14일) 주기와 큰달(31일)·작은달(30일) 달 넘기기를 함께 추론하는 심화 문제입니다.'
        };
      }
    }
  ]);
})(window);
