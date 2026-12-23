/* =========================================================
   grades/g2/variants/2-2-u4-lv34.js · 2학년 2학기 4단원 [시각과 시간] 변형·오개념·PDF전용 Lv.3~4 (12종)
   - 공용 10종(Lv.3 6 + Lv.4 4) + PDF전용(paperOnly) 2종 (24시간 띠 색칠 · 생활 계획/성장 이야기 쓰기)
   - 오전→오후 뺄셈 오개념, 기간 첫날 누락 오차, 빠른 시계 가산 오차, 1박 2일 역추론 포함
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

  function addMinutes(h, m, delta) {
    let total = ((h % 12) * 60 + m + delta) % 720;
    if (total < 0) total += 720;
    const nh = Math.floor(total / 60) || 12;
    const nm = total % 60;
    return { h: nh, m: nm };
  }

  MathBank.helpers.registerVariants('2-2-u4', [
    /* ==================== Lv.3 응용변형·오개념·PDF전용 (8종) ==================== */
    {
      id: 'u22_4_v3_same_elapsed_match',
      lessonIds: ['2-2-u4-l5', '2-2-u4-l8'],
      level: 3,
      family: 'f_elapsed_cmp',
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
          prompt: '<b>' + refName + '</b>' + ko.j(refName, '은/는') + ' 오후 <b>' + fmtClock(refS.h, refS.m) + '</b>부터 <b>' + fmtClock(refE.h, refE.m) + '</b>까지 진행했습니다. 표에서 <b>걸린 시간이 같은 체험</b>은 어느 것인가요?',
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
          parentTip: '익힘 63쪽 3번(걸린 시간이 같은 체험 찾기) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_4_v3_cal_weekly_plan_count',
      lessonIds: ['2-2-u4-l7', '2-2-u4-l8'],
      level: 3,
      family: 'f_cal_read',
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
          prompt: info.m + '월 달력에서 매주 <b>' + DOWS[pair[0]] + '요일</b>과 <b>' + DOWS[pair[1]] + '요일</b>에 음악 줄넘기를 합니다. ' + info.m + '월 한 달 동안 줄넘기를 하는 날은 모두 며칠인가요?',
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
            '달력에서 ' + DOWS[pair[0]] + '요일 세로줄과 ' + DOWS[pair[1]] + '요일 세로줄의 날짜 수를 각각 세어 보세요.',
            '두 요일의 날수를 더하면 모두 ' + ans + '이에요.'
          ],
          explanation: info.m + '월 달력에서 ' + DOWS[pair[0]] + '요일과 ' + DOWS[pair[1]] + '요일의 날짜를 모두 세면 ' + ans + '입니다.',
          parentTip: '교과서 99쪽(월·수 음악 줄넘기 한 달 날수) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_4_v3_reverse_start_before',
      lessonIds: ['2-2-u4-l3', '2-2-u4-l5', '2-2-u4-l8'],
      level: 3,
      family: 'f_before_elapsed',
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
          choices: H.buildConceptChoices(rng, ans, [
            fmtClock(trap.h, trap.m),
            fmtClock(st.h, (st.m + 5) % 60),
            fmtClock(st.h, Math.max(5, st.m - 5))
          ], [fmtClock(st.h, (st.m + 10) % 60)]),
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
    {
      id: 'u22_4_v3_misc_am_pm_cross_why',
      lessonIds: ['2-2-u4-l6'],
      level: 3,
      family: 'f_am_pm',
      misconception: true,
      misconceptionCode: 'AM_PM_RAW_SUB_ERR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const amH = rng.pick([9, 10, 11]);
        const pmH = rng.pick([1, 2, 3]);
        const rightDur = (12 - amH) + pmH;
        const wrongSub = amH - pmH;
        const ans = '오전과 오후를 구분하지 않고 ' + amH + '에서 ' + ko.w(pmH, '을/를') + ' 바로 뺌';
        return {
          fp: 'u22_4_v3_ampmw_' + amH + '_' + pmH,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l6',
          prompt: H.withJosa(name, '이/가') + ' <b>오전 ' + amH + '시</b>부터 같은 날 <b>오후 ' + pmH + '시</b>까지 걸린 시간을 <b>' + wrongSub + '시간</b>이라고 잘못 구했습니다. <b>틀린 까닭</b>은?',
          visual: {
            type: 'time-line',
            nodes: [{ label: '오전 ' + amH + '시' }, { label: '낮 12시' }, { label: '오후 ' + pmH + '시' }],
            hops: ['+' + (12 - amH) + '시간', '+' + pmH + '시간']
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '오전 ' + amH + '시와 오후 ' + pmH + '시를 서로 더해 버림',
            '낮 12시를 24시간으로 잘못 계산함',
            '바르게 계산해서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 시간: ' + rightDur + '시간)',
          hints: [
            '오전에서 오후로 넘어갈 때는 낮 12시를 기준으로 앞뒤 시간을 나누어 더해야 해요.',
            '(12 − ' + amH + ') + ' + pmH + ' = ' + rightDur + '시간인데, ' + amH + ' − ' + pmH + ' = ' + wrongSub + '시간으로 잘못 뺐어요.'
          ],
          explanation: '오전과 오후가 다르면 낮 12시를 기준으로 나누어 더해야 하므로 바른 시간은 ' + rightDur + '시간입니다.',
          parentTip: '‘오전 10시~오후 2시’를 10 − 2 = 8시간으로 착각하는 대표 오개념을 진단합니다.'
        };
      }
    },
    {
      id: 'u22_4_v3_misc_span_firstday_err',
      lessonIds: ['2-2-u4-l7', '2-2-u4-l8'],
      level: 3,
      family: 'f_cal_shift',
      misconception: true,
      misconceptionCode: 'CAL_SPAN_OMIT_FIRSTDAY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const month = rng.pick([5, 7, 10]);
        const d1 = rng.int(10, 16);
        const span = rng.int(5, 8);
        const d2 = d1 + span - 1;
        const wrongSub = d2 - d1;
        const ans = '시작 날인 ' + d1 + '일을 빼먹어 실제보다 1일 적게 구함';
        return {
          fp: 'u22_4_v3_sfde_' + d1 + '_' + d2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l7',
          prompt: H.withJosa(name, '이/가') + ' <b>' + month + '월 ' + d1 + '일부터 ' + month + '월 ' + d2 + '일까지</b> 열리는 체험 기간을 ' + d2 + ' − ' + d1 + ' = <b>' + wrongSub + '일</b>이라고 구했습니다. ' + name + '의 풀이가 틀린 까닭은?',
          visual: {
            type: 'clue-box',
            title: '기간 세기 점검',
            clues: [
              '체험 기간: <b>' + month + '월 ' + d1 + '일 ~ ' + month + '월 ' + d2 + '일</b>',
              name + '의 식: ' + d2 + ' − ' + d1 + ' = ' + wrongSub + '일 (?)'
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '끝나는 날을 두 번 세어 실제보다 1일 많게 구함',
            '1주일은 7일인데 10일로 잘못 계산함',
            '시작 날과 끝나는 날을 서로 더해야 해서'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 기간: ' + span + '일)',
          hints: [
            d1 + '일부터 ' + d2 + '일까지 손가락으로 하나씩 세어 보면 모두 ' + span + '일이에요.',
            '단순히 ' + d2 + ' − ' + d1 + '만 하면 첫날(' + d1 + '일)이 빠지므로 1일을 더해 주어야 해요.'
          ],
          explanation: '기간에는 시작 날도 포함되므로 ' + wrongSub + '일이 아니라 1일 더한 ' + span + '일입니다.',
          parentTip: '익힘 67쪽 6번 전시회 기간 연계입니다. ‘끝 − 시작 + 1’의 이유를 첫날 포함 원리로 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_4_v3_growth_story_months',
      lessonIds: ['2-2-u4-l7', '2-2-u4-l8'],
      level: 3,
      family: 'f_growth_story',
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const y1 = 2023;
        const m1 = rng.pick([9, 10, 11]);
        const m2 = rng.pick([2, 3, 4]);
        const day = rng.pick([10, 15, 20]);
        const ans = (12 - m1) + m2;
        return {
          fp: 'u22_4_v3_gsm_' + m1 + '_' + m2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l8',
          sourceTag: '교과서 104~105쪽 응용 · 해 넘기는 개월',
          prompt: name + '의 성장 이야기입니다. 처음 한글 책을 다 읽은 날부터 처음 줄넘기 50번에 성공한 날까지는 모두 <b>몇 개월 후</b>인가요?',
          visual: {
            type: 'info-table',
            headers: ['성장 기록', '날짜'],
            rows: [
              ['처음 한글 책을 다 읽은 날', y1 + '년 ' + m1 + '월 ' + day + '일'],
              ['처음 줄넘기 50번 성공한 날', (y1 + 1) + '년 ' + m2 + '월 ' + day + '일']
            ]
          },
          inputType: 'keypad',
          answerUnit: '개월',
          answer: String(ans),
          answerDisplay: ans + '개월 후',
          hints: [
            y1 + '년 ' + m1 + '월부터 ' + y1 + '년 12월까지는 ' + (12 - m1) + '개월이에요.',
            (y1 + 1) + '년 ' + m2 + '월까지 ' + m2 + '개월을 더하면 모두 ' + ans + '개월 후예요.'
          ],
          explanation: '12월까지 ' + (12 - m1) + '개월 + 다음 해 ' + m2 + '개월 = ' + ans + '개월 후입니다.',
          parentTip: '교과서 104~105쪽 성장 이야기를 해가 바뀌는 개월 수 계산으로 확장한 응용 문항입니다.'
        };
      }
    },
    {
      id: 'u22_4_p3_draw_day_strip',
      lessonIds: ['2-2-u4-l6'],
      level: 3,
      family: 'f_day_strip',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const startAm = rng.pick([8, 9]);
        const endPm = rng.pick([2, 3, 4]);
        const dur = (12 - startAm) + endPm;
        return {
          fp: 'u22_4_p3_dds_' + startAm + '_' + endPm,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l6',
          paperOnly: true,
          sourceTag: '익힘 64쪽 원형 · PDF 24시간 띠 색칠',
          prompt: H.withJosa(name, '이/가') + ' 오전 <b>' + startAm + '시</b>에 등교하여 오후 <b>' + endPm + '시</b>에 하교했습니다. 학교에 있었던 시간을 <b>하루 시간 띠에 색칠</b>하고 모두 몇 시간인지 써 보세요.',
          visual: {
            type: 'time-strip-bar',
            mode: 'day-24h',
            blank: true,
            caption: '※ 오전 ' + startAm + '시부터 오후 ' + endPm + '시까지 띠에 색칠해 보세요. (1칸 = 1시간)'
          },
          inputType: 'paper-draw',
          needsAnswerBox: true,
          answerUnit: '시간',
          drawGuide: '※ 오전 ' + startAm + '시~오후 ' + endPm + '시 구간(' + dur + '칸)을 색칠하고 답을 써 보세요.',
          answer: String(dur),
          answerDisplay: dur + '시간 (오전 ' + startAm + '시~오후 ' + endPm + '시 ' + dur + '칸 색칠)',
          hints: ['오전 ' + startAm + '시에서 낮 12시까지 ' + (12 - startAm) + '칸, 오후 ' + endPm + '시까지 ' + endPm + '칸을 이어 색칠해 보세요.'],
          explanation: '오전 ' + (12 - startAm) + '칸 + 오후 ' + endPm + '칸 = ' + dur + '시간입니다.',
          scoringCriteria: '오전 ' + startAm + '시~오후 ' + endPm + '시 구간 정확히 색칠 + 답 ' + dur + '시간 기재 시 정답',
          parentTip: '익힘 64쪽 3번(하루 시간 띠 색칠하고 학교 체류 시간 구하기) PDF 원형입니다.'
        };
      }
    },
    {
      id: 'u22_4_p3_write_daily_plan',
      lessonIds: ['2-2-u4-l8'],
      level: 3,
      family: 'f_growth_story',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        return {
          fp: 'u22_4_p3_wdp',
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l8',
          paperOnly: true,
          sourceTag: '교과서 105쪽·익힘 68쪽 · PDF 계획/다짐 서술',
          prompt: '규칙적이고 건강한 생활을 위해 <b>오전·오후 시각</b>과 <b>걸린 시간</b>을 넣어 나의 하루 다짐이나 운동 계획을 써 보세요.<br><span class="prompt-hi">보기: 오후 4시 30분부터 5시까지 30분 동안 줄넘기를 하겠습니다.</span>',
          inputType: 'paper-write',
          writeLines: 3,
          writeLabel: '나의 규칙적인 생활 계획 (시각과 걸린 시간 포함)',
          answer: '예: 오후 4시 30분부터 5시까지 30분 동안 매일 줄넘기를 하겠습니다.',
          answerDisplay: '예시: 오전 7시 30분에 일어나고, 오후 4시부터 4시 40분까지 40분 동안 운동하겠습니다.',
          hints: ['시작 시각, 끝낸 시각, 걸린 시간이 서로 맞는지 확인하며 문장으로 적어 보세요.'],
          explanation: '오전/오후 시각과 걸린 시간이 논리적으로 일치하도록 생활 계획을 적으면 됩니다.',
          scoringCriteria: '오전·오후 시각과 걸린 시간이 모두 포함되고 시간 계산이 모순 없으면 정답',
          parentTip: '익힘 68쪽(건강한 생활 계획과 나의 다짐 쓰기) 원형입니다.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (4종) ==================== */
    {
      id: 'u22_4_v4_two_step_schedule',
      lessonIds: ['2-2-u4-l4', '2-2-u4-l5', '2-2-u4-l8'],
      level: 4,
      family: 'f_2step_sched',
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
          choices: H.buildConceptChoices(rng, ans, [
            fmtClock(endH - 1, endM),
            fmtClock(endH + 1, endM),
            fmtClock(endH, (endM + 10) % 60)
          ], [fmtClock(endH, (endM + 20) % 60)]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '공부와 독서에 걸린 전체 시간은 ' + d1 + ' + ' + d2 + ' = ' + (d1 + d2) + '분이에요.',
            m1 + '분에 ' + (d1 + d2) + '분을 더하면 ' + totM + '분이므로 60분마다 1시간으로 올려 ' + ans + '이에요.'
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
      family: 'f_biweekly',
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
          choices: H.buildConceptChoices(rng, ans, [
            info.next + '월 ' + (nextDay + 1) + '일',
            info.next + '월 ' + Math.max(1, nextDay - 1) + '일',
            info.next + '월 ' + (nextDay + 7) + '일'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '2주일은 14일이에요. ' + info.m + '월의 다음 등산일은 ' + secondSat + ' + 14 = ' + thirdHike + '일이에요.',
            info.m + '월은 ' + info.days + '일까지 있으므로 ' + thirdHike + '일에서 14일 뒤는 ' + ans + '이에요.'
          ],
          explanation: info.m + '월 등산일은 ' + secondSat + '일, ' + thirdHike + '일이고 ' + info.m + '월은 ' + info.days + '일까지이므로 다음 등산일은 ' + ans + '입니다.',
          parentTip: '교과서 99쪽 2번(둘째 토요일부터 2주일마다 등산 → 다음 달 첫 등산일) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_4_v4_misc_fast_clock_dir',
      lessonIds: ['2-2-u4-l5', '2-2-u4-l8'],
      level: 4,
      family: 'f_clock_err',
      misconception: true,
      misconceptionCode: 'FAST_CLOCK_ADD_INSTEAD_SUB',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const err = rng.pick([10, 15, 20]);
        const realH = rng.int(2, 9);
        const realM = rng.pick([15, 20, 25, 30]);
        const shown = addMinutes(realH, realM, err);
        const wrongAdded = addMinutes(shown.h, shown.m, err);
        const ans = '실제 시각보다 ' + (err * 2) + '분 더 늦은 시각으로 잘못 구함';
        return {
          fp: 'u22_4_v4_fcd_' + realH + '_' + realM + '_' + err,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l8',
          prompt: '실제 시각보다 <b>' + err + '분 빠른</b> 시계가 <b>' + fmtClock(shown.h, shown.m) + '</b>을 가리키고 있습니다. ' + H.withJosa(name, '이/가') + ' 바른 시각을 구한다며 ' + err + '분을 또 더해 <b>' + fmtClock(wrongAdded.h, wrongAdded.m) + '</b>이라고 썼다면 실제 시각과 비교해 어떠한가요?',
          visual: { type: 'analog-clock', h: shown.h, m: shown.m, label: err + '분 빠른 시계' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '실제 시각보다 ' + err + '분 더 이른 시각으로 구함',
            '실제 시각보다 ' + err + '분 더 늦은 시각으로 구함',
            '실제 시각과 똑같이 바르게 구함'
          ]),
          answer: ans,
          answerDisplay: ans + ' (실제: ' + fmtClock(realH, realM) + ' vs ' + name + ': ' + fmtClock(wrongAdded.h, wrongAdded.m) + ')',
          hints: [
            '실제 바른 시각은 ' + fmtClock(shown.h, shown.m) + '에서 ' + err + '분을 뺀 ' + fmtClock(realH, realM) + '이에요.',
            '그런데 ' + err + '분을 또 더해 ' + fmtClock(wrongAdded.h, wrongAdded.m) + '이 되었으므로 실제보다 ' + err + ' + ' + err + ' = ' + (err * 2) + '분 더 늦어졌어요.'
          ],
          explanation: '실제 시각(' + fmtClock(realH, realM) + ')보다 이미 ' + err + '분 빠른 시계에 ' + err + '분을 또 더했으므로 ' + (err * 2) + '분 더 늦은 시각이 되었습니다.',
          parentTip: '고장 난 시계에서 덧셈·뺄셈 방향을 반대로 적용했을 때 오차가 2배로 벌어지는 원리를 추론합니다.'
        };
      }
    },
    {
      id: 'u22_4_v4_camping_reverse_start',
      lessonIds: ['2-2-u4-l6', '2-2-u4-l8'],
      level: 4,
      family: 'f_over_24h',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const startAm = rng.pick([7, 8, 9]);
        const extra = rng.pick([2, 3, 4]);
        const endAm = startAm + extra;
        const total = 24 + extra;
        const ans = '첫째 날 오전 ' + startAm + '시';
        return {
          fp: 'u22_4_v4_crs_' + startAm + '_' + extra,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l6',
          prompt: name + '네 가족이 1박 2일 야영을 마치고 <b>둘째 날 오전 ' + endAm + '시</b>에 집에 도착했습니다. 야영을 다녀오는 데 걸린 시간이 모두 <b>' + total + '시간</b>이었다면 출발한 시각은 언제인가요?',
          visual: {
            type: 'time-line',
            nodes: [
              { blank: true, label: '출발 (?)' },
              { label: '둘째 날 출발시각' },
              { label: '둘째 날 오전 ' + endAm + '시' }
            ],
            hops: ['+24시간(1일)', '+' + extra + '시간']
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '첫째 날 오전 ' + (startAm + 1) + '시',
            '첫째 날 오후 ' + startAm + '시',
            '첫째 날 오전 ' + Math.max(5, startAm - 1) + '시'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            total + '시간은 하루(24시간)와 ' + extra + '시간이에요.',
            '둘째 날 오전 ' + endAm + '시에서 ' + extra + '시간 전은 둘째 날 오전 ' + startAm + '시, 거기서 하루(24시간) 전은 ' + ans + '이에요.'
          ],
          explanation: total + '시간 = 1일(24시간) ' + extra + '시간이므로 둘째 날 오전 ' + endAm + '시에서 거꾸로 돌아가면 ' + ans + '입니다.',
          parentTip: '24시간을 넘는 1박 2일 일정에서 도착 시각으로부터 출발 시각을 거꾸로 추론하는 심화 문항입니다.'
        };
      }
    }
  ]);
})(window);
