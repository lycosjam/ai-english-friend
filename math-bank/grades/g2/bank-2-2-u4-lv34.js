/* =========================================================
   grades/g2/bank-2-2-u4-lv34.js · 2학년 2학기 4단원 [시각과 시간] 정석 Lv.3~4 (27종)
   - 구조화 분리 모듈: Lv.3 응용 15종 + Lv.4 ★심화 12종 (Lv.4 동일 패밀리 최대 2종 상한 준수)
   - 정시 넘기기, 30분×4체험, 24시간 계획표 역산, 빈칸 달력, O/X 시계 길, 고장난 시계, 달 넘기기 전시회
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

  function addMinutes(h, m, delta) {
    let total = ((h % 12) * 60 + m + delta) % 720;
    if (total < 0) total += 720;
    const nh = Math.floor(total / 60) || 12;
    const nm = total % 60;
    return { h: nh, m: nm };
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
      id: 'u22_4_lv3_cross_hour_elapsed',
      lessonIds: ['2-2-u4-l5', '2-2-u4-l8'],
      level: 3,
      family: 'f_cross_elapsed',
      layoutWidth: 'full',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const h1 = rng.int(1, 10);
        const m1 = rng.pick([35, 40, 45, 50]);
        const afterMin = rng.pick([10, 15, 20, 25, 30]);
        const h2 = nextHour(h1);
        const dur = (60 - m1) + afterMin;
        return {
          fp: 'u22_4_cross_' + h1 + '_' + m1 + '_' + afterMin,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l5',
          sourceTag: '교과서 103쪽 응용 · 정시 넘기기',
          prompt: '미술 수업을 시작한 시각과 끝난 시각입니다. 미술 수업을 한 시간은 모두 몇 분인가요?',
          visual: {
            type: 'analog-clock',
            clocks: [
              { h: h1, m: m1, label: '시작: ' + fmtClock(h1, m1) },
              { h: h2, m: afterMin, label: '끝: ' + fmtClock(h2, afterMin) }
            ],
            arrowLabel: '?분'
          },
          inputType: 'keypad',
          answerUnit: '분',
          answer: String(dur),
          answerDisplay: dur + '분',
          hints: [
            '정시인 ' + h2 + '시를 기준으로 나누어 계산해 보세요.',
            fmtClock(h1, m1) + ' → ' + h2 + '시까지 ' + (60 - m1) + '분, ' + h2 + '시 → ' + fmtClock(h2, afterMin) + '까지 ' + afterMin + '분이에요.'
          ],
          explanation: fmtClock(h1, m1) + '에서 ' + h2 + '시까지 ' + (60 - m1) + '분, ' + h2 + '시에서 ' + fmtClock(h2, afterMin) + '까지 ' + afterMin + '분이므로 모두 ' + dur + '분입니다.',
          parentTip: '정시를 넘어가는 걸린 시간은 ‘정시까지 남은 분 + 정시 이후 분’ 2단계로 쪼개면 쉽습니다.'
        };
      }
    },
    {
      id: 'u22_4_lv3_cross_hour_end',
      lessonIds: ['2-2-u4-l5', '2-2-u4-l8'],
      level: 3,
      family: 'f_end_time',
      layoutWidth: 'full',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const h1 = rng.int(1, 9);
        const m1 = rng.pick([35, 40, 45, 50]);
        const durPool = [25, 30, 35, 40, 45].filter(function (d) { return (m1 + d) > 60 && (m1 + d) % 60 !== 0; });
        const dur = rng.pick(durPool);
        const end = addMinutes(h1, m1, dur);
        const ans = fmtClock(end.h, end.m);
        return {
          fp: 'u22_4_cend_' + h1 + '_' + m1 + '_' + dur,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l5',
          sourceTag: '응용 · 정시 넘겨 끝난 시각',
          prompt: H.withJosa(name, '은/는') + ' <b>' + fmtClock(h1, m1) + '</b>부터 <b>' + dur + '분</b> 동안 피아노를 연습했습니다. 연습이 끝난 시각은 몇 시 몇 분인가요?',
          visual: { type: 'digital-clock', h: h1, m: m1, label: '시작 시각' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            fmtClock(h1, Math.min(55, m1 + 10)),
            fmtClock(end.h, (end.m + 10) % 60),
            fmtClock(end.h, Math.max(5, end.m - 5)),
            fmtClock(nextHour(end.h), end.m),
            fmtClock(end.h, (end.m + 15) % 60)
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            fmtClock(h1, m1) + '에서 다음 정시(' + end.h + '시)까지 ' + (60 - m1) + '분이 걸려요.',
            '남은 ' + end.m + '분이 더 지나면 ' + ans + '이에요.'
          ],
          explanation: (60 - m1) + '분이 지나면 ' + end.h + '시가 되고, 나머지 ' + end.m + '분이 더 지나면 ' + ans + '입니다.',
          parentTip: '60분을 채워 정시를 먼저 만든 뒤 남은 분을 더하는 ‘60 만들기’ 연습을 해 보세요.'
        };
      }
    },
    {
      id: 'u22_4_lv3_four_jobs_30min',
      lessonIds: ['2-2-u4-l4', '2-2-u4-l8'],
      level: 3,
      family: 'f_30min_multi',
      layoutWidth: 'full',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const startH = rng.int(1, 5);
        const startM = rng.pick([0, 30]);
        const count = rng.pick([4, 6]);
        const totalHr = count / 2;
        const end = addMinutes(startH, startM, totalHr * 60);
        const ans = fmtClock(end.h, end.m);
        return {
          fp: 'u22_4_jobs_' + startH + '_' + startM + '_' + count,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l4',
          sourceTag: '익힘 61쪽 응용 · 30분씩 직업 체험',
          prompt: H.withJosa(name, '은/는') + ' 오후 <b>' + fmtClock(startH, startM) + '</b>부터 <b>' + count + '가지</b> 직업 체험을 쉬지 않고 <b>30분씩</b> 했습니다. 직업 체험을 모두 끝낸 시각은 몇 시 몇 분인가요?',
          visual: { type: 'analog-clock', h: startH, m: startM, label: '시작 시각' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            fmtClock(end.h + 1, end.m),
            fmtClock(Math.max(1, end.h - 1), end.m),
            fmtClock(end.h, startM === 0 ? 30 : 0)
          ]),
          answer: ans,
          answerDisplay: ans + ' (' + totalHr + '시간 걸림)',
          hints: [
            '30분씩 2가지 체험을 하면 60분 = 1시간이 돼요!',
            count + '가지 체험은 ' + totalHr + '시간이므로 ' + fmtClock(startH, startM) + '에서 ' + totalHr + '시간 뒤는 ' + ans + '이에요.'
          ],
          explanation: '30분씩 ' + count + '가지는 ' + totalHr + '시간이므로 ' + fmtClock(startH, startM) + '에서 ' + totalHr + '시간 뒤인 ' + ans + '에 끝납니다.',
          parentTip: '익힘 61쪽 6번(30분씩 4가지 직업 체험) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_4_lv3_hiking_compare_who',
      lessonIds: ['2-2-u4-l5', '2-2-u4-l8'],
      level: 3,
      family: 'f_elapsed_cmp',
      layoutWidth: 'full',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const picked = rng.shuffle(NAMES).slice(0, 2);
        const n1 = picked[0], n2 = picked[1];
        const d1 = rng.pick([70, 75, 80]);
        const diff = rng.pick([10, 15, 20]);
        const d2 = d1 + diff;
        const s1 = { h: 10, m: rng.pick([20, 30]) };
        const e1 = addMinutes(s1.h, s1.m, d1);
        const s2 = { h: 10, m: rng.pick([30, 40]) };
        const e2 = addMinutes(s2.h, s2.m, d2);
        const ans = n2 + ' (' + diff + '분 더 오래)';
        return {
          fp: 'u22_4_hike_' + d1 + '_' + d2 + '_' + s1.m + '_' + s2.m,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l5',
          sourceTag: '익힘 63쪽 응용 · 등산 시간 비교',
          prompt: '두 친구가 등산을 시작한 시각과 끝낸 시각을 보고, <b>누가 몇 분 더 오래</b> 등산했는지 고르세요.',
          visual: {
            type: 'info-table',
            headers: ['이름', '시작 시각', '끝낸 시각'],
            rows: [
              [n1, fmtClock(s1.h, s1.m), fmtClock(e1.h, e1.m)],
              [n2, fmtClock(s2.h, s2.m), fmtClock(e2.h, e2.m)]
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            n1 + ' (' + diff + '분 더 오래)',
            n2 + ' (' + (diff + 10) + '분 더 오래)',
            n1 + ' (' + (diff + 10) + '분 더 오래)'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            n1 + '의 등산 시간: ' + Math.floor(d1 / 60) + '시간 ' + (d1 % 60) + '분(' + d1 + '분)',
            n2 + '의 등산 시간: ' + Math.floor(d2 / 60) + '시간 ' + (d2 % 60) + '분(' + d2 + '분) → ' + diff + '분 더 오래!'
          ],
          explanation: H.withJosa(n1, '은/는') + ' ' + d1 + '분, ' + H.withJosa(n2, '은/는') + ' ' + d2 + '분 등산했으므로 ' + H.withJosa(n2, '이/가') + ' ' + diff + '분 더 오래 등산했습니다.',
          parentTip: '익힘 63쪽 5번(슬기·경민 등산 시간 비교) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_4_lv3_before_elapsed',
      lessonIds: ['2-2-u4-l5', '2-2-u4-l8'],
      level: 3,
      family: 'f_before_elapsed',
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const targetH = rng.int(3, 10);
        const rem = rng.pick([10, 15, 20]);
        const after = rng.pick([15, 20, 25, 30]);
        const dur = rem + after;
        return {
          fp: 'u22_4_bela_' + targetH + '_' + rem + '_' + after,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l3',
          sourceTag: '응용 · 몇 분 전 걸린 시간',
          prompt: '공연이 <b>' + targetH + '시 ' + rem + '분 전</b>에 시작하여 <b>' + fmtClock(targetH, after) + '</b>에 끝났습니다. 공연을 한 시간은 모두 몇 분인가요?',
          visual: {
            type: 'time-line',
            nodes: [
              { label: targetH + '시 ' + rem + '분 전' },
              { label: targetH + '시' },
              { label: fmtClock(targetH, after) }
            ],
            hops: [rem + '분', after + '분']
          },
          inputType: 'keypad',
          answerUnit: '분',
          answer: String(dur),
          answerDisplay: dur + '분',
          hints: [
            targetH + '시 ' + rem + '분 전부터 ' + targetH + '시까지는 딱 ' + rem + '분이에요!',
            rem + ' + ' + after + ' = ' + dur + '분이에요.'
          ],
          explanation: targetH + '시까지 ' + rem + '분, ' + targetH + '시 이후 ' + after + '분이므로 모두 ' + rem + ' + ' + after + ' = ' + dur + '분입니다.',
          parentTip: '‘몇 분 전’ 표현을 이용하면 정시까지 남은 분을 바로 더해 걸린 시간을 구할 수 있습니다.'
        };
      }
    },
    {
      id: 'u22_4_lv3_am_pm_word',
      lessonIds: ['2-2-u4-l6', '2-2-u4-l8'],
      level: 3,
      family: 'f_am_pm',
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const startAm = rng.int(9, 11);
        const durH = rng.int(4, 7);
        const endPm = startAm + durH - 12;
        const ans = '오후 ' + endPm + '시';
        return {
          fp: 'u22_4_ampmw_' + startAm + '_' + durH,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l6',
          sourceTag: '응용 · 오전에서 오후로',
          prompt: H.withJosa(name, '은/는') + ' <b>오전 ' + startAm + '시</b>에 동물원에 들어가서 <b>' + durH + '시간</b> 동안 구경했습니다. 동물원에서 나온 시각은 언제인가요?',
          visual: {
            type: 'time-line',
            nodes: [
              { label: '오전 ' + startAm + '시' },
              { label: '낮 12시' },
              { blank: true, label: '?' }
            ],
            hops: ['+' + (12 - startAm) + '시간', '총 ' + durH + '시간 중 나머지']
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '오전 ' + endPm + '시',
            '오후 ' + (endPm + 1) + '시',
            '오후 ' + (endPm > 1 ? endPm - 1 : endPm + 2) + '시',
            '오전 ' + (endPm + 1) + '시'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '오전 ' + startAm + '시에서 낮 12시까지는 ' + (12 - startAm) + '시간이 지나요.',
            '남은 ' + endPm + '시간이 더 지나면 ' + ans + '예요.'
          ],
          explanation: '낮 12시까지 ' + (12 - startAm) + '시간이 지나고 남은 ' + endPm + '시간이 지나면 ' + ans + '입니다.',
          parentTip: '낮 12시를 지나면 오전이 ‘오후’로 바뀐다는 점을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_4_lv3_camping_over_24h',
      lessonIds: ['2-2-u4-l6', '2-2-u4-l8'],
      level: 3,
      family: 'f_over_24h',
      layoutWidth: 'full',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const startAm = rng.int(7, 9);
        const extra = rng.int(2, 3);
        const endAm = startAm + extra;
        const total = 24 + extra;
        return {
          fp: 'u22_4_camp_' + startAm + '_' + extra,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l6',
          sourceTag: '교과서 97쪽·익힘 65쪽 · 1박 2일 시간',
          prompt: name + '네 가족은 1박 2일 여행을 다녀왔습니다. <b>첫째 날 오전 ' + startAm + '시</b>에 출발해서 <b>둘째 날 오전 ' + endAm + '시</b>에 집에 도착했다면, 여행을 다녀오는 데 걸린 시간은 모두 몇 시간인가요?',
          visual: {
            type: 'time-line',
            nodes: [
              { label: '첫째 날 오전 ' + startAm + '시' },
              { label: '둘째 날 오전 ' + startAm + '시' },
              { label: '둘째 날 오전 ' + endAm + '시' }
            ],
            hops: ['+24시간(1일)', '+' + extra + '시간']
          },
          inputType: 'keypad',
          answerUnit: '시간',
          answer: String(total),
          answerDisplay: total + '시간 (1일 ' + extra + '시간)',
          hints: [
            '첫째 날 오전 ' + startAm + '시부터 둘째 날 오전 ' + startAm + '시까지 꼭 하루 = 24시간이에요!',
            '거기서 ' + extra + '시간이 더 지났으므로 24 + ' + extra + ' = ' + total + '시간이에요.'
          ],
          explanation: '첫째 날 오전 ' + startAm + '시 → 둘째 날 오전 ' + startAm + '시(24시간) + ' + extra + '시간 = ' + total + '시간입니다.',
          parentTip: '교과서 97쪽 3번·익힘 65쪽 5번 원형입니다. 다음 날 같은 시각까지 먼저 24시간으로 묶어 세게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_4_lv3_day_plan_24h_blank',
      lessonIds: ['2-2-u4-l6', '2-2-u4-l8'],
      level: 3,
      family: 'f_day_24h',
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const meal = rng.pick([2, 3]);
        const study = rng.pick([4, 5]);
        const play = rng.pick([3, 4]);
        const museum = rng.pick([2, 3]);
        const sleep = 24 - (meal + study + play + museum);
        return {
          fp: 'u22_4_dp24_' + meal + '_' + study + '_' + play + '_' + museum,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l6',
          sourceTag: '교과서 96쪽 원형 · 하루 24시간 계획표',
          prompt: name + '의 하루(24시간) 생활 계획표입니다. 표의 <b>잠자는 시간(□)</b>은 몇 시간인가요?',
          visual: {
            type: 'info-table',
            headers: ['하는 일', '식사', '공부·독서', '놀이', '박물관 관람', '잠'],
            rows: [['시간(시간)', meal, study, play, museum, '□']]
          },
          inputType: 'keypad',
          answerUnit: '시간',
          answer: String(sleep),
          answerDisplay: sleep + '시간',
          hints: [
            '하루는 모두 24시간이에요!',
            '잠을 뺀 나머지 시간의 합은 ' + meal + ' + ' + study + ' + ' + play + ' + ' + museum + ' = ' + (24 - sleep) + '시간이에요.',
            '24 − ' + (24 - sleep) + ' = ' + sleep + '시간이에요.'
          ],
          explanation: '하루는 24시간이므로 잠자는 시간은 24 − (' + meal + ' + ' + study + ' + ' + play + ' + ' + museum + ') = ' + sleep + '시간입니다.',
          parentTip: '교과서 96쪽 1번(세미의 하루 생활 계획표 합 = 24시간) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_4_lv3_cal_cross_days',
      lessonIds: ['2-2-u4-l7'],
      level: 3,
      family: 'f_cal_shift',
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const month = rng.pick([4, 6, 9, 11]);
        const startDow = rng.int(0, 6);
        const day1 = rng.int(10, 18);
        const addDays = rng.pick([9, 10, 11, 12]);
        const targetDay = day1 + addDays;
        const dow1 = DOWS[(startDow + day1 - 1) % 7];
        const targetDow = DOWS[(startDow + targetDay - 1) % 7] + '요일';
        return {
          fp: 'u22_4_caldow_' + month + '_' + startDow + '_' + day1 + '_' + addDays,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l7',
          sourceTag: '교과서 103쪽 응용 · 며칠 뒤 요일',
          prompt: month + '월 <b>' + day1 + '일</b>(' + dow1 + '요일)로부터 <b>' + addDays + '일 뒤</b>는 무슨 요일인가요?',
          visual: {
            type: 'mini-calendar',
            month: month, startDow: startDow, daysInMonth: 30,
            highlights: [{ day: day1, tag: '출발' }]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, targetDow, [
            DOWS[(startDow + targetDay) % 7] + '요일',
            DOWS[(startDow + targetDay + 5) % 7] + '요일',
            dow1 + '요일',
            DOWS[(startDow + targetDay + 1) % 7] + '요일'
          ]),
          answer: targetDow,
          answerDisplay: targetDow + ' (' + month + '월 ' + targetDay + '일)',
          hints: [
            day1 + '일에서 ' + addDays + '일 뒤는 ' + day1 + ' + ' + addDays + ' = ' + targetDay + '일이에요.',
            '달력에서 ' + targetDay + '일이 있는 요일 줄을 찾으면 ' + targetDow + '이에요.'
          ],
          explanation: day1 + ' + ' + addDays + ' = ' + targetDay + '일이며 달력에서 ' + targetDay + '일은 ' + targetDow + '입니다.',
          parentTip: '7일 뒤(같은 요일)로 한 칸 내려간 뒤 남은 ' + (addDays - 7) + '일만큼 오른쪽으로 세는 방법도 알려 주세요.'
        };
      }
    },
    {
      id: 'u22_4_lv3_cal_blank_nth_mon',
      lessonIds: ['2-2-u4-l7', '2-2-u4-l8'],
      level: 3,
      family: 'f_cal_blank',
      layoutWidth: 'full',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const month = rng.pick([5, 6, 9, 10, 11]);
        const startDow = rng.pick([2, 3, 4]); // 화/수/목 시작 → 첫째 월요일이 5~7일
        const firstMon = ((1 - startDow + 7) % 7) + 1;
        const secondMon = firstMon + 7;
        const clueDay = firstMon + 1; // 화요일 날짜 제공
        const clueDow = '화요일';
        return {
          fp: 'u22_4_cbmon_' + month + '_' + startDow,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l7',
          sourceTag: '익힘 67쪽 원형 · 빈칸 달력 둘째 월요일',
          prompt: month + '월의 일부 날짜만 적힌 달력 단서입니다. <b>' + month + '월 ' + clueDay + '일이 ' + clueDow + '</b>일 때, 학예회를 하는 <b>' + month + '월 둘째 월요일</b>은 며칠인가요?',
          visual: {
            type: 'clue-box',
            title: month + '월 달력 단서',
            clues: [
              month + '월 <b>1일</b>은 ' + DOWS[startDow] + '요일입니다.',
              month + '월 <b>' + clueDay + '일</b>은 ' + clueDow + '입니다.',
              '학예회는 <b>' + month + '월 둘째 월요일</b>에 열립니다.'
            ]
          },
          inputType: 'keypad',
          answerUnit: '일',
          answer: String(secondMon),
          answerDisplay: month + '월 ' + secondMon + '일',
          hints: [
            clueDay + '일이 화요일이므로 바로 앞날인 ' + firstMon + '일이 첫째 월요일이에요.',
            '둘째 월요일은 첫째 월요일에서 1주일(7일) 뒤인 ' + firstMon + ' + 7 = ' + secondMon + '일이에요.'
          ],
          explanation: '첫째 월요일이 ' + firstMon + '일이므로 둘째 월요일은 ' + firstMon + ' + 7 = ' + secondMon + '일입니다.',
          parentTip: '익힘 67쪽 6번(11월 빈칸 달력에서 둘째 월요일 찾기) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_4_lv3_sum_activities',
      lessonIds: ['2-2-u4-l4', '2-2-u4-l5', '2-2-u4-l8'],
      level: 3,
      family: 'f_time_sum',
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const a = rng.pick([35, 40, 45, 50]);
        const b = rng.pick([25, 30, 35, 40].filter(function (v) { return (a + v) > 60 && (a + v) % 60 !== 0; }));
        const total = a + b;
        const hr = Math.floor(total / 60);
        const mn = total % 60;
        return {
          fp: 'u22_4_act_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l4',
          sourceTag: '응용 · 두 활동 시간의 합',
          prompt: H.withJosa(name, '은/는') + ' 줄넘기를 <b>' + a + '분</b> 하고, 자전거를 <b>' + b + '분</b> 탔습니다. 운동한 시간은 모두 몇 시간 몇 분인지 빈칸에 써넣으세요.',
          inputType: 'multi-slot',
          slots: [
            { id: 'hr', label: '시간', maxLen: 1 },
            { id: 'mn', label: '분', maxLen: 2 }
          ],
          answer: [String(hr), String(mn)],
          answerDisplay: hr + '시간 ' + mn + '분 (' + total + '분)',
          hints: [
            '먼저 분끼리 모두 더해요: ' + a + ' + ' + b + ' = ' + total + '분',
            '60분은 1시간이므로 ' + total + '분 = ' + hr + '시간 ' + mn + '분이에요.'
          ],
          explanation: a + '분 + ' + b + '분 = ' + total + '분 = ' + hr + '시간 ' + mn + '분입니다.',
          parentTip: '합이 60분을 넘을 때 60분을 1시간으로 받아올림하는 핵심 연습입니다.'
        };
      }
    },
    {
      id: 'u22_4_lv3_clock_ox_path',
      lessonIds: ['2-2-u4-l1', '2-2-u4-l2'],
      level: 3,
      family: 'f_read_5min',
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const friends = H.pickNames(rng, 4);
        const h1 = rng.int(2, 9);
        const m1 = rng.pick([10, 15, 25, 35, 45]);
        const ok1 = rng.bool();
        const shown1 = ok1 ? fmtClock(h1, m1) : fmtClock(h1, m1 / 5);

        const h2 = rng.int(1, 10);
        const m2 = rng.pick([20, 30, 40, 50]);
        const ok2 = rng.bool();
        const shown2 = ok2 ? fmtClock(h2, m2) : fmtClock(nextHour(h2), m2);

        const ansIdx = (ok1 ? 0 : 2) + (ok2 ? 0 : 1);
        const ans = friends[ansIdx];
        const pathDesc = (ok1 ? '맞음(O)' : '틀림(X)') + ' → ' + (ok2 ? '맞음(O)' : '틀림(X)');
        return {
          fp: 'u22_4_oxp_' + h1 + '_' + m1 + '_' + (ok1 ? '1' : '0') + '_' + (ok2 ? '1' : '0'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l1',
          sourceTag: '익힘 55쪽 원형 · 시계 O/X 길 찾기',
          prompt: '두 시계에 적힌 시각이 <b>맞으면 O, 틀리면 X</b> 길을 따라갑니다. 규칙표를 보고 마지막에 만나는 친구는 누구인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            fullWidth: true,
            items: [
              {
                label: '① 첫째 시계: “' + shown1 + '” / ② 둘째 시계: “' + shown2 + '”',
                visual: {
                  type: 'analog-clock',
                  clocks: [
                    { h: h1, m: m1, label: '① ' + shown1 + '?' },
                    { h: h2, m: m2, label: '② ' + shown2 + '?' }
                  ],
                  arrowLabel: '순서대로'
                }
              },
              {
                label: '길 안내표 (① 결과 → ② 결과)',
                visual: {
                  type: 'info-table',
                  headers: ['O → O', 'O → X', 'X → O', 'X → X'],
                  rows: [[friends[0], friends[1], friends[2], friends[3]]]
                }
              }
            ]
          },
          inputType: 'choice',
          choices: rng.shuffle(friends.slice()),
          answer: ans,
          answerDisplay: ans + ' (' + pathDesc + ')',
          hints: [
            '① 시계는 실제로 ' + fmtClock(h1, m1) + '이므로 ' + (ok1 ? '맞음(O)' : '틀림(X)') + '이에요.',
            '② 시계는 실제로 ' + fmtClock(h2, m2) + '이므로 ' + (ok2 ? '맞음(O)' : '틀림(X)') + '이에요.'
          ],
          explanation: '①은 ' + (ok1 ? 'O' : 'X') + ', ②는 ' + (ok2 ? 'O' : 'X') + '이므로 표에서 만나는 친구는 ' + ans + '입니다.',
          parentTip: '익힘 55쪽 4번(읽은 시각 O/X 길 따라 친구 만나기) 원형입니다.'
        };
      }
    },

    /* ======================== LV.4 ★심화 (8종 · 패밀리 최대 2종) ======================== */
    {
      id: 'u22_4_lv4_reverse_start',
      lessonIds: ['2-2-u4-l5', '2-2-u4-l8'],
      level: 4,
      family: 'f_rev_start',
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const endH = rng.int(2, 11);
        const endM = rng.pick([10, 15, 20, 25]);
        const dur = rng.pick([30, 35, 40, 45, 50]);
        const st = addMinutes(endH, endM, -dur);
        const ans = fmtClock(st.h, st.m);
        return {
          fp: 'u22_4_rev_' + endH + '_' + endM + '_' + dur,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l5',
          sourceTag: '★심화 · 시작 시각 역추론',
          prompt: H.withJosa(name, '이/가') + ' 그림 그리기를 <b>' + dur + '분</b> 동안 하고 끝냈더니 시계가 <b>' + fmtClock(endH, endM) + '</b>을 가리켰습니다. 그림 그리기를 시작한 시각은 몇 시 몇 분인가요?',
          visual: { type: 'analog-clock', h: endH, m: endM, label: '끝난 시각' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            fmtClock(st.h, (st.m + 10) % 60),
            fmtClock(endH, endM + 10),
            fmtClock(st.h, Math.max(5, st.m - 5)),
            fmtClock(nextHour(st.h), st.m)
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '끝난 시각 ' + fmtClock(endH, endM) + '에서 먼저 ' + endM + '분 되돌아가면 ' + endH + '시예요.',
            endH + '시에서 남은 ' + (dur - endM) + '분 더 되돌아가면 ' + ans + '이에요.'
          ],
          explanation: fmtClock(endH, endM) + ' → (−' + endM + '분) ' + endH + '시 → (−' + (dur - endM) + '분) ' + ans + '입니다.',
          parentTip: '‘끝난 시각 → 정시로 되돌아가기 → 남은 분 되돌아가기’ 2단계 역산 전략을 연습해 보세요.'
        };
      }
    },
    {
      id: 'u22_4_lv4_fast_slow_clock',
      lessonIds: ['2-2-u4-l5', '2-2-u4-l8'],
      level: 4,
      family: 'f_clock_err',
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const isFast = rng.bool();
        const err = rng.pick([5, 10, 12, 15]);
        const realH = rng.int(2, 10);
        const realM = rng.pick([15, 20, 25, 30, 35, 40]);
        const shown = addMinutes(realH, realM, isFast ? err : -err);
        const ans = fmtClock(realH, realM);
        const trap = addMinutes(shown.h, shown.m, isFast ? err : -err);
        return {
          fp: 'u22_4_brk_' + (isFast ? 'f' : 's') + '_' + realH + '_' + realM + '_' + err,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l8',
          sourceTag: '★심화 · 고장 난 시계',
          prompt: '실제 시각보다 <b>' + err + '분 ' + (isFast ? '빠른' : '느린') + '</b> 시계가 그림과 같이 가리키고 있습니다. 지금의 <b>바른 시각</b>은 몇 시 몇 분인가요?',
          visual: { type: 'analog-clock', h: shown.h, m: shown.m, label: '고장 난 시계' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            fmtClock(trap.h, trap.m),
            fmtClock(shown.h, shown.m),
            fmtClock(realH, (realM + 5) % 60),
            fmtClock(realH, (realM + 10) % 60),
            fmtClock(nextHour(realH), realM)
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '고장 난 시계가 가리키는 시각은 ' + fmtClock(shown.h, shown.m) + '이에요.',
            isFast ? (err + '분 빠른 시계이므로 바른 시각은 ' + err + '분을 빼서 구해요.') : (err + '분 느린 시계이므로 바른 시각은 ' + err + '분을 더해서 구해요.')
          ],
          explanation: '시계가 ' + ko.w(fmtClock(shown.h, shown.m), '을/를') + ' 가리키고 ' + err + '분 ' + (isFast ? '빠르므로 ' + err + '분을 빼면 ' : '느리므로 ' + err + '분을 더하면 ') + ans + '입니다.',
          parentTip: '‘빠른 시계는 빼고, 느린 시계는 더한다’를 실제 시계 바늘 방향과 함께 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_4_lv4_schedule_gap',
      lessonIds: ['2-2-u4-l5', '2-2-u4-l8'],
      level: 4,
      family: 'f_sched_gap',
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const classLen = rng.pick([40, 45]);
        const breakLen = rng.pick([10, 15]);
        const totalMin = classLen * 2 + breakLen;
        const end = addMinutes(9, 0, totalMin);
        const ans = fmtClock(end.h, end.m);
        return {
          fp: 'u22_4_sched_' + classLen + '_' + breakLen,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l8',
          sourceTag: '★심화 · 수업 시간표 추론',
          prompt: '수업 한 교시는 <b>' + classLen + '분</b>이고, 쉬는 시간은 <b>' + breakLen + '분</b>입니다. 1교시가 <b>오전 9시</b>에 시작했을 때, <b>2교시가 끝나는 시각</b>은 몇 시 몇 분인가요?',
          visual: {
            type: 'time-line',
            fullWidth: true,
            nodes: [
              { label: '오전 9시' },
              { label: '1교시 끝' },
              { label: '2교시 시작' },
              { blank: true, label: '?' }
            ],
            hops: ['+' + classLen + '분', '+' + breakLen + '분', '+' + classLen + '분']
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            fmtClock(end.h, (end.m + breakLen) % 60),
            fmtClock(end.h, Math.max(0, end.m - breakLen)),
            fmtClock(end.h + 1, end.m)
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '1교시(' + classLen + '분) + 쉬는 시간(' + breakLen + '분) + 2교시(' + classLen + '분) = ' + totalMin + '분이에요.',
            totalMin + '분 = 1시간 ' + (totalMin - 60) + '분이므로 9시에서 더하면 ' + ans + '이에요.'
          ],
          explanation: '총 걸린 시간은 ' + totalMin + '분(= 1시간 ' + (totalMin - 60) + '분)이므로 9시에서 더하면 ' + ans + '입니다.',
          parentTip: '2교시 끝날 때까지 쉬는 시간은 2번이 아니라 ‘1번’만 들어간다는 점을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u22_4_lv4_sleep_overnight',
      lessonIds: ['2-2-u4-l6'],
      level: 4,
      family: 'f_overnight',
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const sleepPm = rng.pick([9, 10]);
        const wakeAm = rng.pick([6, 7, 8]);
        const total = (12 - sleepPm) + wakeAm;
        return {
          fp: 'u22_4_sleep_' + sleepPm + '_' + wakeAm,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l6',
          sourceTag: '★심화 · 밤 12시 넘기기',
          prompt: H.withJosa(name, '은/는') + ' 어제 <b>오후 ' + sleepPm + '시</b>에 잠이 들어 오늘 <b>오전 ' + wakeAm + '시</b>에 일어났습니다. ' + H.withJosa(name, '이/가') + ' 잠을 잔 시간은 모두 몇 시간인가요?',
          visual: {
            type: 'time-line',
            nodes: [{ label: '오후 ' + sleepPm + '시' }, { label: '밤 12시' }, { label: '오전 ' + wakeAm + '시' }],
            hops: ['+' + (12 - sleepPm) + '시간', '+' + wakeAm + '시간']
          },
          inputType: 'keypad',
          answerUnit: '시간',
          answer: String(total),
          answerDisplay: total + '시간',
          hints: [
            '날짜가 바뀔 때는 밤 12시를 기준으로 나누어 구해요.',
            '어제 밤 12시까지 ' + (12 - sleepPm) + '시간 + 오늘 아침 ' + wakeAm + '시간 = ' + total + '시간이에요.'
          ],
          explanation: '어제 밤 12시까지 ' + (12 - sleepPm) + '시간, 오늘 아침까지 ' + wakeAm + '시간이므로 모두 ' + total + '시간 잤습니다.',
          parentTip: '밤 12시(자정)를 기준으로 어제 시간과 오늘 시간을 나누어 더하면 쉽게 풀립니다.'
        };
      }
    },
    {
      id: 'u22_4_lv4_cal_next_month',
      lessonIds: ['2-2-u4-l7'],
      level: 4,
      family: 'f_cal_cross_m',
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const months = [
          { m: 4, days: 30, next: 5 },
          { m: 5, days: 31, next: 6 },
          { m: 6, days: 30, next: 7 },
          { m: 7, days: 31, next: 8 },
          { m: 9, days: 30, next: 10 },
          { m: 10, days: 31, next: 11 }
        ];
        const info = rng.pick(months);
        const startDay = info.days - rng.int(3, 7);
        const add = rng.int(8, 12);
        const nextDay = startDay + add - info.days;
        const ans = info.next + '월 ' + nextDay + '일';
        return {
          fp: 'u22_4_cnm_' + info.m + '_' + startDay + '_' + add,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l7',
          sourceTag: '★심화 · 달 넘기기 날짜',
          prompt: '오늘은 <b>' + info.m + '월 ' + startDay + '일</b>입니다. 오늘로부터 <b>' + add + '일 뒤</b>는 몇 월 며칠인가요?',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            info.next + '월 ' + (nextDay + 1) + '일',
            info.next + '월 ' + Math.max(1, nextDay - 1) + '일',
            info.next + '월 ' + (nextDay + 2) + '일'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            info.m + '월은 ' + info.days + '일까지 있어요!',
            info.days + '일까지 ' + (info.days - startDay) + '일이 지나고, 남은 ' + nextDay + '일이 지나면 ' + ans + '이에요.'
          ],
          explanation: info.m + '월은 ' + info.days + '일까지 있으므로 ' + (info.days - startDay) + '일이 지나면 말일이 되고, 남은 ' + nextDay + '일이 지나면 ' + ans + '입니다.',
          parentTip: '달이 바뀔 때는 해당 달이 30일인지 31일인지 먼저 확인하는 습관이 중요합니다.'
        };
      }
    },
    {
      id: 'u22_4_lv4_exhibition_span_days',
      lessonIds: ['2-2-u4-l7', '2-2-u4-l8'],
      level: 4,
      family: 'f_cal_cross_m',
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const months = [
          { m: 4, days: 30, next: 5 },
          { m: 6, days: 30, next: 7 },
          { m: 9, days: 30, next: 10 },
          { m: 11, days: 30, next: 12 },
          { m: 10, days: 31, next: 11 }
        ];
        const info = rng.pick(months);
        const startDay = info.days - rng.int(7, 11);
        const endNextDay = rng.int(2, 5);
        const inFirstMonth = info.days - startDay + 1;
        const total = inFirstMonth + endNextDay;
        return {
          fp: 'u22_4_exh_' + info.m + '_' + startDay + '_' + endNextDay,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l7',
          sourceTag: '익힘 67쪽 심화 · 전시회 기간',
          prompt: '<b>' + info.m + '월 ' + startDay + '일부터 ' + info.next + '월 ' + endNextDay + '일까지</b> ‘세계 여러 나라 전시회’를 열기로 했습니다. 전시회를 하는 기간은 모두 며칠인가요?',
          inputType: 'keypad',
          answerUnit: '일',
          answer: String(total),
          answerDisplay: total + '일',
          hints: [
            info.m + '월은 ' + info.days + '일까지 있어요!',
            info.m + '월 ' + startDay + '일~' + info.days + '일은 첫날을 포함해 ' + inFirstMonth + '일이고, ' + info.next + '월 ' + endNextDay + '일을 더하면 ' + total + '일이에요.'
          ],
          explanation: info.m + '월 ' + startDay + '일~' + info.days + '일은 ' + inFirstMonth + '일이고, ' + info.next + '월 1일~' + endNextDay + '일은 ' + endNextDay + '일이므로 모두 ' + total + '일입니다.',
          parentTip: '익힘 67쪽 6번(11월 20일~12월 2일 = 13일) 대표 심화 원형입니다. 시작 날(+1일)을 꼭 포함하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_4_lv4_cal_nth_dow',
      lessonIds: ['2-2-u4-l7'],
      level: 4,
      family: 'f_cal_nth',
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const firstDay = rng.int(2, 6);
        const dowName = rng.pick(['월요일', '수요일', '금요일', '토요일']);
        const nth = rng.pick([3, 4]);
        const nthTxt = nth === 3 ? '셋째' : '넷째';
        const ans = firstDay + (nth - 1) * 7;
        return {
          fp: 'u22_4_nthd_' + firstDay + '_' + nth,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l7',
          sourceTag: '★심화 · 몇째 주 날짜 추론',
          prompt: '어느 달의 <b>첫째 주 ' + dowName + '</b>이 <b>' + firstDay + '일</b>입니다. 같은 달의 <b>' + nthTxt + ' 주 ' + dowName + '</b>은 며칠인가요?',
          inputType: 'keypad',
          answerUnit: '일',
          answer: String(ans),
          answerDisplay: ans + '일',
          hints: [
            '같은 요일은 1주일(= 7일)마다 돌아와요!',
            '첫째 ' + firstDay + '일 → 둘째 ' + (firstDay + 7) + '일 → 셋째 ' + (firstDay + 14) + '일' + (nth === 4 ? (' → 넷째 ' + ans + '일') : '')
          ],
          explanation: '같은 요일은 7씩 커지므로 ' + firstDay + ' + ' + ((nth - 1) * 7) + ' = ' + ans + '일입니다.',
          parentTip: '첫째에서 셋째까지는 2주일(+14일), 넷째까지는 3주일(+21일) 뒤라는 점을 확인해 보세요.'
        };
      }
    },
    {
      id: 'u22_4_lv4_daily_plan_total',
      lessonIds: ['2-2-u4-l8'],
      level: 4,
      family: 'f_plan_total',
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const d1 = rng.pick([40, 45, 50]);
        const d2 = rng.pick([35, 40, 45].filter(function (v) { return (d1 + v) % 60 !== 0; }));
        const s1 = { h: 3, m: rng.pick([10, 20]) };
        const e1 = addMinutes(s1.h, s1.m, d1);
        const s2 = { h: 5, m: rng.pick([15, 25]) };
        const e2 = addMinutes(s2.h, s2.m, d2);
        const total = d1 + d2;
        const hr = Math.floor(total / 60);
        const mn = total % 60;
        return {
          fp: 'u22_4_plan_' + d1 + '_' + d2 + '_' + s1.m + '_' + s2.m,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l8',
          sourceTag: '익힘 68쪽 심화 · 생활 계획표 합산',
          prompt: name + '의 하루 생활 계획표에서 <b>숙제</b>와 <b>독서</b>를 하는 데 쓰는 시간은 모두 몇 시간 몇 분인지 빈칸에 써넣으세요.',
          visual: {
            type: 'info-table',
            headers: ['활동', '시작 시각', '끝낸 시각'],
            rows: [
              ['숙제하기', '오후 ' + fmtClock(s1.h, s1.m), '오후 ' + fmtClock(e1.h, e1.m)],
              ['독서하기', '오후 ' + fmtClock(s2.h, s2.m), '오후 ' + fmtClock(e2.h, e2.m)]
            ]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'hr', label: '시간', maxLen: 1 },
            { id: 'mn', label: '분', maxLen: 2 }
          ],
          answer: [String(hr), String(mn)],
          answerDisplay: hr + '시간 ' + mn + '분 (' + total + '분)',
          hints: [
            '숙제 시간은 ' + d1 + '분, 독서 시간은 ' + d2 + '분이에요.',
            '두 시간을 합치면 ' + total + '분 = ' + hr + '시간 ' + mn + '분이에요.'
          ],
          explanation: '숙제 ' + d1 + '분 + 독서 ' + d2 + '분 = ' + total + '분 = ' + hr + '시간 ' + mn + '분입니다.',
          parentTip: '익힘 68쪽 생활 계획표 활동과 연계된 종합 심화 문제입니다.'
        };
      }
    },
    {
      id: 'u22_4_lv3_order_clocks_1min',
      lessonIds: ['2-2-u4-l2', '2-2-u4-l8'],
      level: 3,
      family: 'f_1min_order',
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const h = rng.int(2, 8);
        const m1 = rng.pick([12, 14, 17]);
        const m2 = rng.pick([26, 29, 33]);
        const m3 = rng.pick([46, 52, 57]);
        const acts = rng.shuffle([
          { label: '가', h: h, m: m1, val: h * 60 + m1 },
          { label: '나', h: h, m: m2, val: h * 60 + m2 },
          { label: '다', h: h, m: m3, val: h * 60 + m3 }
        ]);
        const sorted = acts.slice().sort(function (a, b) { return a.val - b.val; });
        const askEarly = rng.bool();
        const orderArr = askEarly ? sorted : sorted.slice().reverse();
        const ans = orderArr.map(function (x) { return x.label; }).join(' → ');
        return {
          fp: 'u22_4_oc1m_' + h + '_' + m1 + '_' + m2 + '_' + m3 + '_' + (askEarly ? 'E' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l2',
          sourceTag: '익힘 57쪽 응용 · 1분 시각 순서 비교',
          prompt: '세 시각을 정확히 읽고 <b>' + (askEarly ? '이른 시각부터' : '늦은 시각부터') + '</b> 차례대로 기호를 나열한 것을 고르세요.',
          visual: {
            type: 'clue-box',
            title: '세 시계의 바늘 설명 (같은 오후)',
            clues: acts.map(function (x) {
              const bigN = Math.floor(x.m / 5);
              const off = x.m % 5;
              return '<b>' + x.label + '</b>: 짧은바늘은 ' + ko.w(x.h, '과/와') + ' ' + (x.h + 1) + ' 사이, 긴바늘은 숫자 ' + bigN + '에서 작은 눈금 ' + off + '칸 더 감';
            })
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            orderArr.slice().reverse().map(function (x) { return x.label; }).join(' → '),
            [orderArr[0].label, orderArr[2].label, orderArr[1].label].join(' → '),
            [orderArr[1].label, orderArr[0].label, orderArr[2].label].join(' → ')
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '세 시각을 각각 1분 단위로 읽으면 ' + acts.map(function (x) { return x.label + ' ' + fmtClock(x.h, x.m); }).join(', ') + '이에요.',
            (askEarly ? '이른 시각부터' : '늦은 시각부터') + ' 차례대로 쓰면 ' + ans + '예요.'
          ],
          explanation: acts.map(function (x) { return x.label + '=' + fmtClock(x.h, x.m); }).join(', ') + '이므로 ' + (askEarly ? '이른' : '늦은') + ' 순서는 ' + ans + '입니다.',
          parentTip: '익힘 57쪽 4~5번 연계입니다. 1분 단위 바늘 설명을 시각으로 바꿔 크기를 비교하는 응용 문항입니다.'
        };
      }
    },
    {
      id: 'u22_4_lv3_seulgi_before_story',
      lessonIds: ['2-2-u4-l3', '2-2-u4-l8'],
      level: 3,
      family: 'f_before_story',
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const h1 = rng.pick([7, 8]);
        const rem1 = rng.pick([5, 10]);
        const m1 = 60 - rem1;
        const h2 = rng.pick([4, 5]);
        const rem2 = rng.pick([5, 10, 15]);
        const m2 = 60 - rem2;
        return {
          fp: 'u22_4_sbs_' + h1 + '_' + rem1 + '_' + h2 + '_' + rem2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l3',
          sourceTag: '교과서 91쪽 원형 · 하루 시각 글 완성',
          prompt: name + '의 일기에서 빈칸 <b>㉠</b>과 <b>㉡</b>에 알맞은 수를 차례로 써넣으세요.',
          visual: {
            type: 'clue-box',
            title: name + '의 하루 이야기',
            clues: [
              '아침에 눈을 떴더니 <b>' + fmtClock(h1, m1) + '</b>! 엄마께서 “<b>' + (h1 + 1) + '시 ㉠분 전</b>이야, 서둘러!” 하셨다.',
              '오후에 놀다가 시계를 보니 <b>' + (h2 + 1) + '시 ' + rem2 + '분 전</b>! 곧 집에 갈 <b>' + h2 + '시 ㉡분</b>이다.'
            ]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠(분 전)', maxLen: 2 },
            { id: 'b', label: '㉡(분)', maxLen: 2 }
          ],
          answer: [String(rem1), String(m2)],
          answerDisplay: '㉠ ' + rem1 + ', ㉡ ' + m2,
          hints: [
            fmtClock(h1, m1) + '은 ' + (h1 + 1) + '시까지 60 − ' + m1 + ' = ' + rem1 + '분 남았어요 (㉠=' + rem1 + ').',
            (h2 + 1) + '시 ' + rem2 + '분 전은 ' + h2 + '시 (60 − ' + rem2 + ')분 = ' + fmtClock(h2, m2) + '이에요 (㉡=' + m2 + ').'
          ],
          explanation: '㉠ = 60 − ' + m1 + ' = ' + rem1 + ', ㉡ = 60 − ' + rem2 + ' = ' + m2 + '입니다.',
          parentTip: '교과서 91쪽 4번(‘서둘러야지’ 슬기의 글 완성) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_4_lv3_before_compare_who',
      lessonIds: ['2-2-u4-l3', '2-2-u4-l8'],
      level: 3,
      family: 'f_before_cmp',
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const pair = H.pickNames(rng, 2);
        const targetH = rng.int(4, 10);
        const rem1 = rng.pick([10, 15, 20]);
        const rem2 = rng.pick([5, 10, 15].filter(function (v) { return v !== rem1; }));
        const m1 = 60 - rem1;
        const m2 = 60 - rem2;
        const t1Txt = fmtClock(targetH - 1, m1);
        const t2Txt = targetH + '시 ' + rem2 + '분 전';
        const askEarlier = rng.bool();
        const winner = (askEarlier ? (m1 < m2) : (m1 > m2)) ? pair[0] : pair[1];
        const loser = winner === pair[0] ? pair[1] : pair[0];
        return {
          fp: 'u22_4_bcw_' + targetH + '_' + rem1 + '_' + rem2 + '_' + (askEarlier ? 'E' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l3',
          sourceTag: '★개념 응용 · 두 표현 빠르기 비교',
          prompt: '두 친구가 오후에 집에 도착한 시각입니다. 더 <b>' + (askEarlier ? '일찍' : '늦게') + '</b> 도착한 친구는 누구인가요?',
          visual: {
            type: 'info-table',
            headers: ['이름', '도착한 시각'],
            rows: [
              [pair[0], t1Txt],
              [pair[1], t2Txt]
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, winner, [loser, '두 친구가 똑같은 시각에 도착함', '비교할 수 없음']),
          answer: winner,
          answerDisplay: winner + ' (' + pair[0] + ' ' + t1Txt + ' vs ' + pair[1] + ' ' + fmtClock(targetH - 1, m2) + ')',
          hints: [
            pair[1] + '의 ‘' + t2Txt + '’을 보통 시각으로 바꾸면 ' + fmtClock(targetH - 1, m2) + '이에요.',
            ko.w(t1Txt, '과/와') + ' ' + fmtClock(targetH - 1, m2) + '을 비교하면 더 ' + (askEarlier ? '일찍' : '늦게') + ' 도착한 친구는 ' + H.withJosa(winner, '이에요/예요') + '.'
          ],
          explanation: t2Txt + ' = ' + fmtClock(targetH - 1, m2) + '이므로 두 시각을 비교하면 ' + H.withJosa(winner, '이/가') + ' 더 ' + (askEarlier ? '일찍' : '늦게') + ' 도착했습니다.',
          parentTip: '‘몇 분 전’은 숫자가 클수록 더 이른 시각임을 보통 시각으로 통일해 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_4_lv4_hands_relation_5min',
      lessonIds: ['2-2-u4-l1', '2-2-u4-l8'],
      level: 4,
      family: 'f_clock_logic',
      layoutWidth: 'full',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const h = rng.int(2, 7);
        const diff = rng.pick([2, 3, 4]);
        const minNum = h + diff; // 4..11
        const m = minNum * 5;
        const ans = fmtClock(h, m);
        return {
          fp: 'u22_4_hr5_' + h + '_' + diff,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l1',
          sourceTag: '★심화 · 바늘 숫자 관계 추론',
          prompt: '두 가지 단서를 모두 만족하는 시계의 시각은 몇 시 몇 분인가요?',
          visual: {
            type: 'clue-box',
            title: '시계 바늘 수수께끼',
            clues: [
              '짧은바늘은 숫자 <b>' + ko.w(h, '과/와') + ' ' + (h + 1) + ' 사이</b>에 있습니다.',
              '긴바늘이 가리키는 숫자는 짧은바늘이 막 지난 숫자보다 <b>' + diff + ' 더 큽니다</b>.'
            ]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'h', label: '시', maxLen: 2 },
            { id: 'm', label: '분', maxLen: 2 }
          ],
          answer: [String(h), String(m)],
          answerDisplay: ans + ' (긴바늘 숫자 ' + minNum + ')',
          hints: [
            '짧은바늘이 막 지난 숫자는 ' + h + '이므로 ' + h + '시예요.',
            '긴바늘이 가리키는 숫자는 ' + h + ' + ' + diff + ' = ' + minNum + '이므로 5 × ' + minNum + ' = ' + m + '분이에요.'
          ],
          explanation: '짧은바늘은 ' + h + '시, 긴바늘 숫자는 ' + h + ' + ' + diff + ' = ' + minNum + '(' + m + '분)이므로 ' + ans + '입니다.',
          parentTip: '뒷차시 개념 없이 1차시(5분 단위 바늘 원리)만으로 논리적 추론력을 키우는 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u22_4_lv4_1min_clue_infer',
      lessonIds: ['2-2-u4-l2', '2-2-u4-l8'],
      level: 4,
      family: 'f_1min_infer',
      layoutWidth: 'full',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const h = rng.int(2, 9);
        const bigN = rng.int(2, 9);
        const base = bigN * 5;
        const isBefore = rng.bool();
        const step = rng.pick([1, 2]);
        const m = isBefore ? (base - step) : (base + step);
        const ans = fmtClock(h, m);
        return {
          fp: 'u22_4_1ci_' + h + '_' + bigN + '_' + (isBefore ? 'B' : 'A') + '_' + step,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l2',
          sourceTag: '★심화 · 1분 다중 단서 추론',
          prompt: '세 가지 설명을 모두 만족하는 시계의 시각을 빈칸에 써넣으세요.',
          visual: {
            type: 'clue-box',
            title: '1분 단위 시각 추론 단서',
            clues: [
              '짧은바늘은 숫자 <b>' + ko.w(h, '과/와') + ' ' + (h + 1) + ' 사이</b>에 있습니다.',
              '긴바늘은 숫자 <b>' + bigN + '</b>에서 작은 눈금 <b>' + step + '칸</b> 떨어져 있습니다.',
              '긴바늘은 숫자 <b>' + bigN + '</b>' + (isBefore ? '에 <b>아직 닿기 전</b>' : '을 <b>막 지난 뒤</b>') + '입니다.'
            ]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'h', label: '시', maxLen: 2 },
            { id: 'm', label: '분', maxLen: 2 }
          ],
          answer: [String(h), String(m)],
          answerDisplay: ans,
          hints: [
            '긴바늘이 숫자 ' + ko.w(bigN, '을/를') + ' 가리킬 때는 ' + base + '분이에요.',
            isBefore ? ('숫자 ' + bigN + '에 닿기 ' + step + '칸 전이므로 ' + base + ' − ' + step + ' = ' + m + '분이에요.') : ('숫자 ' + bigN + '에서 ' + step + '칸 더 갔으므로 ' + base + ' + ' + step + ' = ' + m + '분이에요.')
          ],
          explanation: '숫자 ' + ko.w(bigN, '은/는') + ' ' + base + '분이고 ' + (isBefore ? (step + '칸 전이므로 ' + m + '분') : (step + '칸 뒤이므로 ' + m + '분')) + ' → ' + ans + '입니다.',
          parentTip: '5분 눈금에서 앞(−)과 뒤(+) 두 방향을 조건에 따라 판별하는 2차시 전용 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u22_4_lv4_before_odd_one_out',
      lessonIds: ['2-2-u4-l3', '2-2-u4-l8'],
      level: 4,
      family: 'f_before_infer',
      layoutWidth: 'full',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const targetH = rng.int(3, 11);
        const rem = rng.pick([5, 10, 15]);
        const h = targetH - 1;
        const m = 60 - rem;
        const labels = ['가', '나', '다', '라'];
        const same3 = [
          fmtClock(h, m),
          targetH + '시 ' + rem + '분 전',
          h + ':' + String(m).padStart(2, '0')
        ];
        const oddTxt = h + '시 ' + rem + '분 전'; // 실제로는 (h-1)시 m분!
        const items = rng.shuffle([
          { txt: same3[0], odd: false },
          { txt: same3[1], odd: false },
          { txt: same3[2], odd: false },
          { txt: oddTxt, odd: true }
        ]);
        const oddIdx = items.findIndex(function (it) { return it.odd; });
        const ans = labels[oddIdx];
        return {
          fp: 'u22_4_booo_' + targetH + '_' + rem + '_' + oddIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l3',
          sourceTag: '★심화 · 다른 시각 표현 찾기',
          prompt: '네 가지 시각 표현 중 <b>나머지 셋과 다른 시각</b>을 나타내는 기호는 어느 것인가요?',
          visual: {
            type: 'clue-box',
            title: '네 가지 시각 표현',
            clues: items.map(function (it, i) { return '<b>' + labels[i] + '</b>: ' + it.txt; })
          },
          inputType: 'choice',
          choices: labels.slice(),
          answer: ans,
          answerDisplay: ans + ' (' + oddTxt + ' = ' + fmtClock(h - 1, m) + ')',
          hints: [
            '모두 보통 시각(○시 ○분)으로 바꾸어 비교해 보세요!',
            '세 가지는 모두 ' + fmtClock(h, m) + '이지만, ' + ans + '(' + oddTxt + ')는 ' + fmtClock(h - 1, m) + '이에요.'
          ],
          explanation: '나머지 셋은 모두 ' + fmtClock(h, m) + '이지만 ' + ans + '(' + oddTxt + ')만 ' + fmtClock(h - 1, m) + '으로 다릅니다.',
          parentTip: '여러 시각 표현(보통·디지털·몇 분 전)을 하나로 통일해 함정을 찾아내는 3차시 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u22_4_lv4_make_60min_bundle',
      lessonIds: ['2-2-u4-l4', '2-2-u4-l8'],
      level: 4,
      family: 'f_60min_bundle',
      layoutWidth: 'full',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const cases = [
          { each: 15, cnt: 4, txt: '한 편에 15분인 동화를 쉬지 않고 4편 보기' },
          { each: 20, cnt: 3, txt: '한 번에 20분씩 줄넘기를 3번 나누어 하기' },
          { each: 12, cnt: 5, txt: '한 판에 12분 걸리는 보드게임을 5판 하기' },
          { each: 10, cnt: 6, txt: '한 세트에 10분인 체조를 6세트 하기' }
        ];
        const pickOk = rng.pick(cases);
        const wrongs = [
          '한 번에 15분씩 블록 놀이를 3번 하기',
          '한 편에 20분인 만화를 4편 보기',
          '한 번에 25분씩 독서를 2번 하기'
        ];
        return {
          fp: 'u22_4_m60b_' + pickOk.each,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l4',
          sourceTag: '★심화 · 딱 1시간(60분) 조합 추론',
          prompt: '다음 활동 중에서 걸린 시간이 <b>딱 1시간</b>이 되는 것은 어느 것인가요?',
          inputType: 'choice',
          choices: uniqueChoices(rng, pickOk.txt, wrongs),
          answer: pickOk.txt,
          answerDisplay: pickOk.txt + ' (60분 = 1시간)',
          hints: [
            '1시간은 딱 60분이에요! 각 보기의 시간을 모두 더해 60분이 되는 것을 찾아요.',
            pickOk.each + '분씩 ' + pickOk.cnt + '번이면 딱 60분 = 1시간이에요!'
          ],
          explanation: '1시간 = 60분이므로 ' + pickOk.each + '분씩 ' + pickOk.cnt + '번 하여 60분이 되는 ‘' + pickOk.txt + '’가 딱 1시간입니다.',
          parentTip: '60 = 15×4 = 20×3 = 12×5 = 10×6처럼 1시간(60분)의 다양한 묶음 구조를 익히는 4차시 심화 문항입니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-2-u4', templates);
})(window);
