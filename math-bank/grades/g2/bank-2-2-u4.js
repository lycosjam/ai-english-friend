/* =========================================================
   grades/g2/bank-2-2-u4.js · 2학년 2학기 4단원 [시각과 시간] 문제은행
   - 2022 개정 동아출판 2-2 교과서(82~103쪽) & 수학익힘(53~68쪽) 100% 준수
   - 8개 전 차시 × 4단계(개념·유형·응용·심화) 완전 커버 · 38종 파라미터 템플릿
   - 선행 금지: 초(seconds), 윤년(2월 29일) 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;
  const H = MathBank.helpers;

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

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린', '슬기'];
  const DOWS = ['일', '월', '화', '수', '목', '금', '토'];

  function fmtClock(h, m) {
    if (m === 0) return h + '시';
    return h + '시 ' + m + '분';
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

  function uniqueChoices(rng, correct, candidates) {
    const set = [correct];
    candidates.forEach(function (c) {
      if (c && set.indexOf(c) === -1 && set.length < 4) set.push(c);
    });
    return rng.shuffle(set);
  }

  const templates = [
    /* ======================== LV.1 개념문제 (10종) ======================== */
    {
      id: 'u4_lv1_read_5min',
      lessonIds: ['2-2-u4-l1', '2-2-u4-l8'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const h = rng.int(1, 12);
        const m = rng.int(1, 11) * 5;
        const ans = fmtClock(h, m);
        const d1 = fmtClock(nextHour(h), m);
        const d2 = fmtClock(h, (m + 5) % 60 || 55);
        const d3 = fmtClock(h, Math.max(5, m - 5));
        return {
          fp: 'u4_r5_' + h + '_' + m,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l1',
          sourceTag: '교과서 개념',
          prompt: '시계가 가리키는 시각을 바르게 읽은 것을 고르세요.',
          visual: { type: 'analog-clock', h: h, m: m },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [d1, d2, d3, fmtClock(prevHour(h), m), fmtClock(h, (m + 10) % 60 || 10)]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '짧은바늘(초록색)은 ' + ko.w(h, '과/와') + ' ' + nextHour(h) + ' 사이에 있으므로 ' + h + '시예요.',
            '긴바늘(빨간색)은 숫자 ' + ko.w(m / 5, '을/를') + ' 가리켜요. 숫자 1칸은 5분이에요.',
            '5 × ' + (m / 5) + ' = ' + m + '분이므로 ' + ans + '예요!'
          ],
          explanation: '짧은바늘이 ' + ko.w(h, '을/를') + ' 지나고 긴바늘이 ' + ko.w(m / 5, '을/를') + ' 가리키므로 ' + ans + '입니다.',
          parentTip: '5분 단위 시계 읽기는 5단 곱셈구구(5×숫자)와 연결하면 아이가 아주 빠르게 익힙니다.'
        };
      }
    },
    {
      id: 'u4_lv1_fix_min_hand_num',
      lessonIds: ['2-2-u4-l1'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const h = rng.int(1, 10);
        const num = rng.pick([2, 3, 4, 6, 7, 8, 9]);
        const m = num * 5;
        const ans = fmtClock(h, m);
        const wrong = fmtClock(h, num);
        return {
          fp: 'u4_fixm_' + h + '_' + num,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l1',
          sourceTag: '익힘 55쪽 개념',
          prompt: H.withJosa(name, '은/는') + ' 시계를 보고 “긴바늘이 숫자 ' + ko.w(num, '을/를') + ' 가리키고 있으니까 <b>' + wrong + '</b>이야.”라고 잘못 읽었습니다. 바르게 고쳐 읽은 시각은 어느 것인가요?',
          visual: { type: 'analog-clock', h: h, m: m },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [wrong, fmtClock(nextHour(h), m), fmtClock(num, h * 5), fmtClock(h, (m + 5) % 60 || 55)]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '긴바늘이 가리키는 숫자 ' + ko.w(num, '은/는') + ' ' + num + '분이 아니라 5씩 ' + num + '번 뛰어 센 분이에요!',
            '5 × ' + num + ' = ' + m + '분이에요.',
            '바른 시각은 ' + ans + '이에요!'
          ],
          explanation: '시계에서 긴바늘이 숫자 ' + ko.w(num, '을/를') + ' 가리키면 ' + m + '분이므로 ' + ko.w(wrong, '이/가') + ' 아니라 ' + ans + '입니다.',
          parentTip: '익힘 55쪽 5번(7시 3분 → 7시 15분 고치기) 문항입니다.'
        };
      }
    },
    {
      id: 'u4_lv1_read_1min',
      lessonIds: ['2-2-u4-l2', '2-2-u4-l8'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.9,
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
          fp: 'u4_r1_' + h + '_' + m,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l2',
          sourceTag: '교과서 개념',
          prompt: '시계의 작은 눈금을 잘 보고 시각을 바르게 읽은 것을 고르세요.',
          visual: { type: 'analog-clock', h: h, m: m },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [d1, d2, d3, fmtClock(prevHour(h), m), fmtClock(h, (m + 3) % 60 || 4)]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '짧은바늘이 ' + ko.w(h, '을/를') + ' 지났으므로 ' + h + '시예요.',
            '긴바늘은 ' + base5 + '분 눈금에서 작은 눈금 ' + off + '칸 더 갔어요.',
            base5 + ' + ' + off + ' = ' + m + '분이므로 ' + ans + '예요!'
          ],
          explanation: '긴바늘이 ' + base5 + '분에서 ' + off + '칸 더 갔으므로 ' + ans + '입니다.',
          parentTip: '5분 눈금에서 1, 2, 3, 4칸만 더 세어 읽는 연습을 해 주세요.'
        };
      }
    },
    {
      id: 'u4_lv1_before_read',
      lessonIds: ['2-2-u4-l3', '2-2-u4-l8'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const h = rng.int(1, 11);
        const rem = rng.pick([5, 10, 15, 20]);
        const m = 60 - rem;
        const nh = nextHour(h);
        const ans = nh + '시 ' + rem + '분 전';
        return {
          fp: 'u4_bef1_' + h + '_' + rem,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l3',
          sourceTag: '교과서 개념',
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
            nh + '시가 되려면 60 − ' + m + ' = ' + rem + '분 남았어요.',
            '따라서 ' + ans + '이라고 읽어요!'
          ],
          explanation: fmtClock(h, m) + '은 ' + nh + '시가 되기 ' + rem + '분 전이므로 ' + ans + '입니다.',
          parentTip: '‘7시 50분 = 8시 10분 전’처럼 앞의 시가 1 커진다는 점을 꼭 짚어 주세요.'
        };
      }
    },
    {
      id: 'u4_lv1_hour_to_min',
      lessonIds: ['2-2-u4-l4', '2-2-u4-l8'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const hr = rng.pick([1, 1, 1, 2]);
        const mn = rng.pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 50]);
        const total = hr * 60 + mn;
        return {
          fp: 'u4_h2m_' + hr + '_' + mn,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l4',
          sourceTag: '교과서 개념',
          prompt: '□ 안에 알맞은 수를 써넣으세요.',
          visual: { type: 'formula-card', html: '<b>' + hr + '시간 ' + mn + '분 =</b> <span class="inline-blank"></span> <b>분</b>' },
          inputType: 'keypad',
          answerUnit: '분',
          answer: String(total),
          answerDisplay: total + '분',
          hints: [
            '1시간은 60분이에요.',
            hr + '시간은 ' + (hr * 60) + '분이에요.',
            (hr * 60) + ' + ' + mn + ' = ' + total + '분이에요!'
          ],
          explanation: '1시간 = 60분이므로 ' + hr + '시간 ' + mn + '분 = ' + (hr * 60) + '분 + ' + mn + '분 = ' + total + '분입니다.',
          parentTip: '1시간 = 60분, 2시간 = 120분을 기본 짝꿍으로 익히게 해 주세요.'
        };
      }
    },
    {
      id: 'u4_lv1_volunteer_rem_min',
      lessonIds: ['2-2-u4-l4'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const h = rng.int(1, 10);
        const done = rng.pick([35, 40, 45, 50, 55]);
        const rem = 60 - done;
        return {
          fp: 'u4_vrem_' + h + '_' + done,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l4',
          sourceTag: '익힘 61쪽 개념',
          prompt: H.withJosa(name, '은/는') + ' <b>' + h + '시</b>부터 <b>1시간</b> 동안 봉사활동을 하기로 했습니다. 지금 시각이 <b>' + fmtClock(h, done) + '</b>이라면 봉사활동을 몇 분 더 해야 할까요?',
          visual: { type: 'analog-clock', h: h, m: done, label: '현재 시각' },
          inputType: 'keypad',
          answerUnit: '분',
          answer: String(rem),
          answerDisplay: rem + '분',
          hints: [
            '1시간은 모두 60분이에요!',
            '지금까지 ' + done + '분 동안 봉사활동을 했어요.',
            '더 해야 하는 시간: 60 − ' + done + ' = ' + rem + '분이에요!'
          ],
          explanation: '1시간 = 60분이므로 더 해야 하는 시간은 60 − ' + done + ' = ' + rem + '분입니다.',
          parentTip: '익힘 61쪽 4번 문항입니다. 1시간 = 60분 관계를 남은 시간 구하기에 적용해 보세요.'
        };
      }
    },
    {
      id: 'u4_lv1_elapsed_same_hr',
      lessonIds: ['2-2-u4-l5'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const h = rng.int(2, 9);
        const m1 = rng.pick([5, 10, 15, 20]);
        const dur = rng.pick([15, 20, 25, 30, 35]);
        const m2 = m1 + dur;
        return {
          fp: 'u4_el1_' + h + '_' + m1 + '_' + dur,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l5',
          sourceTag: '교과서 개념',
          prompt: '책을 읽기 시작한 시각과 다 읽은 시각입니다. 책을 읽는 데 걸린 시간은 몇 분인가요?',
          visual: {
            type: 'analog-clock',
            clocks: [
              { h: h, m: m1, label: '시작 시각' },
              { h: h, m: m2, label: '끝난 시각' }
            ],
            arrowLabel: '?분'
          },
          inputType: 'keypad',
          answerUnit: '분',
          answer: String(dur),
          answerDisplay: dur + '분',
          hints: [
            '시작 시각은 ' + fmtClock(h, m1) + ', 끝난 시각은 ' + fmtClock(h, m2) + '이에요.',
            '같은 ' + h + '시 안이므로 끝난 분에서 시작한 분을 빼면 돼요.',
            m2 + ' − ' + m1 + ' = ' + dur + '분 걸렸어요!'
          ],
          explanation: fmtClock(h, m1) + '부터 ' + fmtClock(h, m2) + '까지이므로 ' + m2 + ' − ' + m1 + ' = ' + dur + '분입니다.',
          parentTip: '두 시계에서 긴바늘이 몇 칸(5분씩 몇 번) 움직였는지 손가락으로 짚어 보게 하세요.'
        };
      }
    },
    {
      id: 'u4_lv1_day_am_pm',
      lessonIds: ['2-2-u4-l6', '2-2-u4-l8'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const qs = [
          { q: '하루(1일)는 모두 몇 시간인가요?', ans: '24', unit: '시간', h1: '오전 12시간과 오후 12시간이 합쳐져 하루가 돼요.', h2: '12 + 12 = 24시간이에요!', exp: '오전 12시간과 오후 12시간을 합치면 하루는 24시간입니다.' },
          { q: '낮 12시부터 밤 12시까지는 모두 몇 시간인가요?', ans: '12', unit: '시간', h1: '낮 12시부터 밤 12시까지를 오후라고 해요.', h2: '오후는 모두 12시간이에요!', exp: '낮 12시부터 밤 12시까지는 오후로 모두 12시간입니다.' },
          { q: '오전 9시부터 오전 12시(낮 12시)까지는 몇 시간인가요?', ans: '3', unit: '시간', h1: '9시에서 12시까지 몇 시간 지났는지 빼 보세요.', h2: '12 − 9 = 3시간이에요!', exp: '오전 9시부터 오전 12시까지는 12 − 9 = 3시간입니다.' },
          { q: '오후 2시부터 오후 7시까지는 몇 시간인가요?', ans: '5', unit: '시간', h1: '같은 오후이므로 7 − 2로 구해요.', h2: '7 − 2 = 5시간이에요!', exp: '오후 2시부터 오후 7시까지는 7 − 2 = 5시간입니다.' },
          { q: '1일 4시간은 모두 몇 시간인가요?', ans: '28', unit: '시간', h1: '1일은 24시간이에요.', h2: '24 + 4 = 28시간이에요!', exp: '1일은 24시간이므로 1일 4시간은 24 + 4 = 28시간입니다.' }
        ];
        const it = rng.pick(qs);
        return {
          fp: 'u4_day1_' + it.q.slice(0, 10),
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l6',
          sourceTag: '교과서 개념',
          prompt: it.q,
          inputType: 'keypad',
          answerUnit: it.unit,
          answer: it.ans,
          answerDisplay: it.ans + it.unit,
          hints: [it.h1, it.h2, '정답은 ' + it.ans + it.unit + '이에요!'],
          explanation: it.exp,
          parentTip: '밤 12시~낮 12시 = 오전(12시간), 낮 12시~밤 12시 = 오후(12시간), 합쳐 1일 = 24시간입니다.'
        };
      }
    },
    {
      id: 'u4_lv1_am_pm_label',
      lessonIds: ['2-2-u4-l6'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const mode = rng.int(0, 1);
        if (mode === 0) {
          const extra = rng.int(2, 10);
          const total = 24 + extra;
          const ans = '1일 ' + extra + '시간';
          return {
            fp: 'u4_d24_' + total,
            lessonId: (ctx && ctx.lessonId) || '2-2-u4-l6',
            sourceTag: '익힘 64쪽 개념',
            prompt: '<b>' + total + '시간</b>을 며칠 몇 시간으로 바르게 나타낸 것을 고르세요.',
            visual: { type: 'formula-card', html: '<b>' + total + '시간 =</b> <span class="inline-blank sm"></span> <b>일</b> <span class="inline-blank sm"></span> <b>시간</b>' },
            inputType: 'choice',
            choices: uniqueChoices(rng, ans, [
              '1일 ' + (extra + 4) + '시간',
              '2일 ' + extra + '시간',
              '1일 ' + Math.max(1, extra - 2) + '시간'
            ]),
            answer: ans,
            answerDisplay: ans,
            hints: [
              '1일은 24시간이에요!',
              total + ' − 24 = ' + extra + '시간이 남아요.',
              '따라서 ' + ans + '이에요!'
            ],
            explanation: '1일 = 24시간이므로 ' + total + '시간 = 24시간 + ' + extra + '시간 = ' + ans + '입니다.',
            parentTip: '익힘 64쪽 1번(28시간 = 1일 4시간) 유형입니다.'
          };
        }
        const cases = [
          { txt: '새벽 5시', ans: '오전 5시', wrong: ['오후 5시', '오후 7시', '오전 7시'] },
          { txt: '아침 8시', ans: '오전 8시', wrong: ['오후 8시', '오후 4시', '오전 4시'] },
          { txt: '낮 2시', ans: '오후 2시', wrong: ['오전 2시', '오전 10시', '오후 10시'] },
          { txt: '밤 11시', ans: '오후 11시', wrong: ['오전 11시', '오전 1시', '오후 1시'] }
        ];
        const c = rng.pick(cases);
        return {
          fp: 'u4_ampm_lbl_' + c.txt,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l6',
          sourceTag: '익힘 64쪽 개념',
          prompt: '<b>' + c.txt + '</b>를 오전 또는 오후를 사용하여 바르게 나타낸 것은 어느 것인가요?',
          inputType: 'choice',
          choices: uniqueChoices(rng, c.ans, c.wrong),
          answer: c.ans,
          answerDisplay: c.ans,
          hints: [
            '밤 12시부터 낮 12시 전까지는 오전, 낮 12시부터 밤 12시 전까지는 오후예요.',
            c.txt + '는 ' + c.ans + '예요!'
          ],
          explanation: c.txt + '는 ' + c.ans + '로 나타냅니다.',
          parentTip: '익힘 64쪽 2번 문항입니다. 새벽·아침은 오전, 낮·저녁·밤은 오후임을 생활과 연결해 주세요.'
        };
      }
    },
    {
      id: 'u4_lv1_cal_basic',
      lessonIds: ['2-2-u4-l7', '2-2-u4-l8'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const mode = rng.int(0, 2);
        if (mode === 0) {
          const w = rng.int(2, 5);
          const ans = w * 7;
          return {
            fp: 'u4_calw_' + w,
            lessonId: (ctx && ctx.lessonId) || '2-2-u4-l7',
            sourceTag: '교과서 개념',
            prompt: '<b>' + w + '주일</b>은 모두 며칠인가요?',
            visual: { type: 'formula-card', html: '<b>' + w + '주일 =</b> <span class="inline-blank"></span> <b>일</b>' },
            inputType: 'keypad',
            answerUnit: '일',
            answer: String(ans),
            answerDisplay: ans + '일',
            hints: ['1주일은 7일이에요.', '7단 곱셈구구로 7 × ' + ko.w(w, '을/를') + ' 계산해 보세요.', '7 × ' + w + ' = ' + ans + '일이에요!'],
            explanation: '1주일 = 7일이므로 ' + w + '주일 = 7 × ' + w + ' = ' + ans + '일입니다.',
            parentTip: '달력에서 한 줄이 7일(일~토)임을 짚어 주면 1주일 = 7일을 자연스럽게 외웁니다.'
          };
        }
        if (mode === 1) {
          const mExtra = rng.int(1, 9);
          const ans = 12 + mExtra;
          return {
            fp: 'u4_caly_' + mExtra,
            lessonId: (ctx && ctx.lessonId) || '2-2-u4-l7',
            sourceTag: '교과서 개념',
            prompt: '<b>1년 ' + mExtra + '개월</b>은 모두 몇 개월인가요?',
            visual: { type: 'formula-card', html: '<b>1년 ' + mExtra + '개월 =</b> <span class="inline-blank"></span> <b>개월</b>' },
            inputType: 'keypad',
            answerUnit: '개월',
            answer: String(ans),
            answerDisplay: ans + '개월',
            hints: ['1년은 1월부터 12월까지 12개월이에요.', '12개월에 ' + mExtra + '개월을 더해요.', '12 + ' + mExtra + ' = ' + ans + '개월이에요!'],
            explanation: '1년 = 12개월이므로 12 + ' + mExtra + ' = ' + ans + '개월입니다.',
            parentTip: '1년 = 12개월 개념은 아이 생일이 몇 월인지 함께 이야기하며 익히면 좋습니다.'
          };
        }
        const m31 = rng.pick([1, 3, 5, 7, 8, 10, 12]);
        const m30 = rng.pick([4, 6, 9, 11]);
        const ask31 = rng.bool();
        const target = ask31 ? m31 : m30;
        const ans = ask31 ? '31' : '30';
        return {
          fp: 'u4_calmd_' + target,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l7',
          sourceTag: '교과서 개념',
          prompt: '<b>' + target + '월</b>은 마지막 날이 며칠까지 있나요?',
          inputType: 'keypad',
          answerUnit: '일',
          answer: ans,
          answerDisplay: ans + '일',
          hints: [
            '주먹을 쥐고 튀어나온 뼈는 31일, 들어간 곳은 30일(2월은 28일)이에요.',
            '31일까지 있는 달: 1, 3, 5, 7, 8, 10, 12월 / 30일까지 있는 달: 4, 6, 9, 11월',
            target + '월은 ' + ans + '일까지 있어요!'
          ],
          explanation: target + '월은 ' + ans + '일까지 있는 달입니다.',
          parentTip: '주먹 마디로 큰달(31일)과 작은달(30일) 세는 법을 아이와 함께 해 보세요!'
        };
      }
    },

    /* ======================== LV.2 유형문제 (11종) ======================== */
    {
      id: 'u4_lv2_read_near_hour',
      lessonIds: ['2-2-u4-l1', '2-2-u4-l2'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const h = rng.int(1, 11);
        const m = rng.pick([47, 51, 52, 53, 54, 56, 57, 58]);
        const ans = fmtClock(h, m);
        const nh = nextHour(h);
        return {
          fp: 'u4_near_' + h + '_' + m,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l2',
          sourceTag: '익힘 핵심유형',
          prompt: '짧은바늘의 위치에 주의하여 시계가 가리키는 시각을 고르세요.',
          visual: { type: 'analog-clock', h: h, m: m },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            fmtClock(nh, m),
            fmtClock(h, m - 2),
            fmtClock(nh, 60 - m)
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '짧은바늘이 ' + nh + '에 아주 가깝지만 아직 ' + ko.w(nh, '을/를') + ' 넘지 않았어요!',
            '따라서 ' + nh + '시가 아니라 ' + h + '시예요.',
            '긴바늘이 ' + m + '분을 가리키므로 ' + ans + '예요!'
          ],
          explanation: '긴바늘이 12를 넘기 전이므로 짧은바늘은 아직 ' + nh + '에 닿지 않았습니다. 따라서 ' + ans + '입니다.',
          parentTip: '50~59분일 때 다음 시로 잘못 읽기 쉽습니다. ‘긴바늘이 12를 지나야 다음 시!’를 강조해 주세요.'
        };
      }
    },
    {
      id: 'u4_lv2_hands_clue_1min',
      lessonIds: ['2-2-u4-l2'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const h = rng.int(1, 10);
        const bigNum = rng.int(1, 10);
        const smallStep = rng.int(1, 4);
        const m = bigNum * 5 + smallStep;
        const ans = fmtClock(h, m);
        return {
          fp: 'u4_hclue_' + h + '_' + bigNum + '_' + smallStep,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l2',
          sourceTag: '익힘 57쪽 핵심',
          prompt: '두 사람의 설명을 보고 시계가 가리키는 시각을 구하세요.',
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
            '긴바늘 숫자 ' + ko.w(bigNum, '은/는') + ' ' + (bigNum * 5) + '분이고, 작은 눈금 ' + smallStep + '칸 더 갔으므로 ' + m + '분이에요.',
            '따라서 시각은 ' + ans + '이에요!'
          ],
          explanation: '숫자 ' + ko.w(bigNum, '은/는') + ' ' + (bigNum * 5) + '분이므로 작은 눈금 ' + smallStep + '칸을 더하면 ' + ans + '입니다.',
          parentTip: '익힘 57쪽 5번 추론 문항입니다. 글만 읽고 머릿속으로 시계를 그려 보는 연습입니다.'
        };
      }
    },
    {
      id: 'u4_lv2_before_to_normal',
      lessonIds: ['2-2-u4-l3'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const nh = rng.int(2, 12);
        const rem = rng.pick([3, 5, 7, 8, 10, 12, 15, 18, 20]);
        const h = prevHour(nh);
        const m = 60 - rem;
        const ans = fmtClock(h, m);
        return {
          fp: 'u4_b2n_' + nh + '_' + rem,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l3',
          sourceTag: '익힘 핵심유형',
          prompt: '<b>' + nh + '시 ' + rem + '분 전</b>과 같은 시각을 고르세요.',
          visual: { type: 'formula-card', html: '<b>' + nh + '시 ' + rem + '분 전 =</b> <span class="inline-blank sm"></span> <b>시</b> <span class="inline-blank sm"></span> <b>분</b>' },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            fmtClock(nh, rem),
            fmtClock(nh, m),
            fmtClock(h, rem)
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            nh + '시가 아직 되지 않았으므로 ' + h + '시예요.',
            '분은 60분에서 ' + rem + '분을 빼서 구해요.',
            '60 − ' + rem + ' = ' + m + '분이므로 ' + ans + '예요!'
          ],
          explanation: nh + '시보다 ' + rem + '분 전이므로 시는 ' + h + '시, 분은 60 − ' + rem + ' = ' + m + '분 → ' + ans + '입니다.',
          parentTip: '‘몇 분 전’은 시는 1 작아지고, 분은 60에서 빼면 된다고 정리해 주세요.'
        };
      }
    },
    {
      id: 'u4_lv2_before_vs_after_dialogue',
      lessonIds: ['2-2-u4-l3'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const nh = rng.int(2, 11);
        const rem = rng.pick([5, 10]);
        const h = prevHour(nh);
        const m = 60 - rem;
        const ans = nh + '시 ' + rem + '분 전';
        return {
          fp: 'u4_bdiag_' + nh + '_' + rem,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l3',
          sourceTag: '익힘 59쪽 핵심',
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
            nh + '시가 되려면 ' + rem + '분이 더 지나야 해요.',
            '따라서 “아니야! ' + ans + '이야.”라고 말해야 해요!'
          ],
          explanation: '시계가 ' + fmtClock(h, m) + '을 가리키므로 ' + nh + '시가 되기 ' + rem + '분 전, 즉 ' + ans + '입니다.',
          parentTip: '익힘 59쪽 5번(“벌써 10시 55분인가? 아니야! 10시 5분 전이야.”) 핵심 대화 문항입니다.'
        };
      }
    },
    {
      id: 'u4_lv2_min_to_hr',
      lessonIds: ['2-2-u4-l4'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const hr = rng.pick([1, 2]);
        const mn = rng.pick([10, 15, 20, 25, 30, 35, 40, 45, 50]);
        const total = hr * 60 + mn;
        const ans = hr + '시간 ' + mn + '분';
        return {
          fp: 'u4_m2h_' + total,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l4',
          sourceTag: '익힘 핵심유형',
          prompt: '<b>' + total + '분</b>을 몇 시간 몇 분으로 바르게 나타낸 것을 고르세요.',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            hr + '시간 ' + (mn + 10 <= 55 ? mn + 10 : mn - 10) + '분',
            (hr === 1 ? 2 : 1) + '시간 ' + mn + '분',
            hr + '시간 ' + Math.max(5, mn - 5) + '분'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '1시간은 60분, 2시간은 120분이에요.',
            total + '분에서 ' + (hr * 60) + '분(=' + hr + '시간)을 빼면 ' + mn + '분이 남아요.',
            '따라서 ' + ans + '이에요!'
          ],
          explanation: total + '분 = ' + (hr * 60) + '분 + ' + mn + '분 = ' + ans + '입니다.',
          parentTip: '100분 = 1시간 40분처럼 60씩 묶어 덜어내는 연습을 많이 해 주세요.'
        };
      }
    },
    {
      id: 'u4_lv2_stopped_clock_turns',
      lessonIds: ['2-2-u4-l4'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const h1 = rng.int(1, 6);
        const turns = rng.int(2, 5);
        const h2 = h1 + turns;
        const m = rng.pick([0, 15, 30, 45]);
        return {
          fp: 'u4_turns_' + h1 + '_' + turns + '_' + m,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l4',
          sourceTag: '익힘 61쪽 핵심',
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
            fmtClock(h1, m) + '에서 ' + fmtClock(h2, m) + '까지는 ' + h2 + ' − ' + h1 + ' = ' + turns + '시간 차이예요.',
            '따라서 긴바늘을 ' + turns + '바퀴 돌리면 돼요!'
          ],
          explanation: '긴바늘 1바퀴 = 1시간이므로 ' + fmtClock(h1, m) + '에서 ' + fmtClock(h2, m) + '까지 ' + turns + '시간만큼 긴바늘을 ' + turns + '바퀴 돌립니다.',
          parentTip: '익힘 61쪽 5번 문항입니다. 긴바늘 1바퀴 = 60분 = 1시간 원리를 확인해 주세요.'
        };
      }
    },
    {
      id: 'u4_lv2_compare_time',
      lessonIds: ['2-2-u4-l4', '2-2-u4-l5'],
      level: 2,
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
          fp: 'u4_tcmp_' + m1 + '_' + m2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l4',
          sourceTag: '익힘 핵심유형',
          prompt: '두 시간의 길이를 비교하여 ○ 안에 <b>&gt;, =, &lt;</b>를 알맞게 써넣으세요.',
          visual: { type: 'compare-box', left: leftTxt, right: rightTxt },
          inputType: 'compare',
          answer: ans,
          answerDisplay: ans,
          hints: [
            '왼쪽 시간을 모두 분으로 바꾸어 비교해 보세요.',
            leftTxt + ' = ' + (h1 * 60) + ' + ' + r1 + ' = ' + m1 + '분이에요.',
            m1 + '분 ' + ans + ' ' + m2 + '분이므로 ' + ans + '예요!'
          ],
          explanation: leftTxt + ' = ' + m1 + '분이므로 ' + m1 + '분 ' + ans + ' ' + m2 + '분입니다.',
          parentTip: '시간 비교는 모두 ‘분’으로 통일하면 헷갈리지 않습니다.'
        };
      }
    },
    {
      id: 'u4_lv2_end_time_simple',
      lessonIds: ['2-2-u4-l5'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const h = rng.int(1, 9);
        const m = rng.pick([10, 15, 20, 25]);
        const addH = rng.pick([1, 2]);
        const addM = rng.pick([10, 15, 20, 25]);
        const end = addMinutes(h, m, addH * 60 + addM);
        const ans = fmtClock(end.h, end.m);
        return {
          fp: 'u4_end1_' + h + '_' + m + '_' + addH + '_' + addM,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l5',
          sourceTag: '익힘 핵심유형',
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
            '거기서 ' + addM + '분을 더하면 ' + (m + addM) + '분이 돼요.',
            '따라서 ' + ans + '이에요!'
          ],
          explanation: fmtClock(h, m) + ' → (+' + addH + '시간) ' + fmtClock(h + addH, m) + ' → (+' + addM + '분) ' + ans + '입니다.',
          parentTip: '시간 수직선처럼 ‘시간 먼저 더하고 분 더하기’로 단계를 나누어 계산하면 정확합니다.'
        };
      }
    },
    {
      id: 'u4_lv2_train_segment_time',
      lessonIds: ['2-2-u4-l5'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const routes = [
          { a: '목포', b: '공주', c: '서울' },
          { a: '부산', b: '대전', c: '서울' },
          { a: '광주', b: '천안', c: '수원' }
        ];
        const rt = rng.pick(routes);
        const h1 = rng.int(7, 9);
        const dur1 = rng.pick([70, 80, 90]);
        const dur2 = rng.pick([65, 70, 75, 80]);
        const t2 = addMinutes(h1, 0, dur1);
        const t3 = addMinutes(t2.h, t2.m, dur2);
        const askSecond = rng.bool();
        const ansMin = askSecond ? dur2 : dur1;
        const fromSt = askSecond ? rt.b : rt.a;
        const toSt = askSecond ? rt.c : rt.b;
        const p1 = String(h1).padStart(2, '0') + ':00';
        const p2 = String(t2.h).padStart(2, '0') + ':' + String(t2.m).padStart(2, '0');
        const p3 = String(t3.h).padStart(2, '0') + ':' + String(t3.m).padStart(2, '0');
        return {
          fp: 'u4_train_' + h1 + '_' + dur1 + '_' + dur2 + '_' + (askSecond ? '2' : '1'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l5',
          sourceTag: '익힘 62쪽 핵심',
          prompt: '기차 시간표를 보고 <b>' + fromSt + '에서 ' + toSt + '까지</b> 이동하는 데 걸린 시간은 모두 몇 분인지 구하세요.',
          visual: {
            type: 'time-line',
            nodes: [
              { label: rt.a + ' ' + p1 },
              { label: rt.b + ' ' + p2 },
              { label: rt.c + ' ' + p3 }
            ],
            hops: [askSecond ? (dur1 + '분') : '?분', askSecond ? '?분' : (dur2 + '분')]
          },
          inputType: 'keypad',
          answerUnit: '분',
          answer: String(ansMin),
          answerDisplay: ansMin + '분 (' + Math.floor(ansMin / 60) + '시간 ' + (ansMin % 60) + '분)',
          hints: [
            '1시간은 60분이에요!',
            fromSt + '에서 ' + toSt + '까지는 ' + Math.floor(ansMin / 60) + '시간 ' + (ansMin % 60) + '분이 걸려요.',
            '분으로 바꾸면 60 + ' + (ansMin % 60) + ' = ' + ansMin + '분이에요!'
          ],
          explanation: fromSt + '에서 ' + toSt + '까지 ' + Math.floor(ansMin / 60) + '시간 ' + (ansMin % 60) + '분 = ' + ansMin + '분이 걸립니다.',
          parentTip: '익힘 62쪽 2번(목포→공주→서울 기차 이동) 문항입니다.'
        };
      }
    },
    {
      id: 'u4_lv2_am_to_pm',
      lessonIds: ['2-2-u4-l6'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const amH = rng.int(8, 11);
        const pmH = rng.int(1, 5);
        const dur = (12 - amH) + pmH;
        return {
          fp: 'u4_ampm_' + amH + '_' + pmH,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l6',
          sourceTag: '익힘 핵심유형',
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
            '오전에서 오후로 넘어갈 때는 낮 12시를 기준으로 나누어 세어요.',
            '오전 ' + amH + '시 → 낮 12시는 ' + (12 - amH) + '시간, 낮 12시 → 오후 ' + pmH + '시는 ' + pmH + '시간이에요.',
            (12 - amH) + ' + ' + pmH + ' = ' + dur + '시간이에요!'
          ],
          explanation: '오전 ' + amH + '시부터 낮 12시까지 ' + (12 - amH) + '시간, 낮 12시부터 오후 ' + pmH + '시까지 ' + pmH + '시간이므로 모두 ' + dur + '시간입니다.',
          parentTip: '낮 12시를 징검다리로 삼아 앞뒤 시간을 따로 더해 주는 전략이 핵심입니다.'
        };
      }
    },
    {
      id: 'u4_lv2_cal_read_dow',
      lessonIds: ['2-2-u4-l7', '2-2-u4-l8'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const month = rng.pick([3, 5, 7, 8, 10]);
        const startDow = rng.int(0, 6);
        const day1 = rng.int(4, 12);
        const weeks = rng.pick([1, 2]);
        const targetDay = day1 + weeks * 7;
        const dow = DOWS[(startDow + day1 - 1) % 7];
        return {
          fp: 'u4_cal2_' + month + '_' + startDow + '_' + day1 + '_' + weeks,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l7',
          sourceTag: '익힘 핵심유형',
          prompt: month + '월 달력에서 <b>' + day1 + '일</b>(' + dow + '요일)로부터 꼭 <b>' + weeks + '주일 뒤</b>는 ' + month + '월 며칠인가요?',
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
            '달력에서 ' + day1 + '일의 바로 아래로 ' + weeks + '칸 내려가도 바로 찾을 수 있어요!',
            day1 + ' + ' + (weeks * 7) + ' = ' + targetDay + '일이에요!'
          ],
          explanation: weeks + '주일은 ' + (weeks * 7) + '일이므로 ' + day1 + ' + ' + (weeks * 7) + ' = ' + targetDay + '일(' + dow + '요일)입니다.',
          parentTip: '달력에서 같은 세로줄은 모두 같은 요일이고 아래로 한 칸마다 7씩 커짐을 확인해 보세요.'
        };
      }
    },

    /* ======================== LV.3 응용문제 (9종) ======================== */
    {
      id: 'u4_lv3_cross_hour_elapsed',
      lessonIds: ['2-2-u4-l5', '2-2-u4-l8'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const h1 = rng.int(1, 10);
        const m1 = rng.pick([35, 40, 45, 50]);
        const afterMin = rng.pick([10, 15, 20, 25, 30]);
        const h2 = nextHour(h1);
        const dur = (60 - m1) + afterMin;
        return {
          fp: 'u4_cross_' + h1 + '_' + m1 + '_' + afterMin,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l5',
          sourceTag: '응용 · 정시 넘기기',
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
            fmtClock(h1, m1) + ' → ' + h2 + '시까지 ' + (60 - m1) + '분, ' + h2 + '시 → ' + fmtClock(h2, afterMin) + '까지 ' + afterMin + '분이에요.',
            (60 - m1) + ' + ' + afterMin + ' = ' + dur + '분이에요!'
          ],
          explanation: fmtClock(h1, m1) + '에서 ' + h2 + '시까지 ' + (60 - m1) + '분, ' + h2 + '시에서 ' + fmtClock(h2, afterMin) + '까지 ' + afterMin + '분이므로 모두 ' + dur + '분입니다.',
          parentTip: '정시를 넘어가는 걸린 시간은 ‘정시까지 남은 분 + 정시 이후 분’ 2단계로 쪼개면 쉽습니다.'
        };
      }
    },
    {
      id: 'u4_lv3_cross_hour_end',
      lessonIds: ['2-2-u4-l5', '2-2-u4-l8'],
      level: 3,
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
          fp: 'u4_cend_' + h1 + '_' + m1 + '_' + dur,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l5',
          sourceTag: '응용 · 끝난 시각',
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
            '전체 ' + dur + '분 중 ' + (60 - m1) + '분을 쓰고 나면 ' + end.m + '분이 남아요.',
            end.h + '시에서 ' + end.m + '분 더 지나면 ' + ans + '이에요!'
          ],
          explanation: (60 - m1) + '분이 지나면 ' + end.h + '시가 되고, 나머지 ' + end.m + '분이 더 지나면 ' + ans + '입니다.',
          parentTip: '60분을 채워 정시를 먼저 만든 뒤 남은 분을 더하는 ‘60 만들기’ 연습을 해 보세요.'
        };
      }
    },
    {
      id: 'u4_lv3_four_jobs_30min',
      lessonIds: ['2-2-u4-l4', '2-2-u4-l8'],
      level: 3,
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
          fp: 'u4_jobs_' + startH + '_' + startM + '_' + count,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l4',
          sourceTag: '익힘 61쪽 응용',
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
            count + '가지 체험을 30분씩 하면 모두 ' + totalHr + '시간이 걸려요.',
            fmtClock(startH, startM) + '에서 ' + totalHr + '시간 뒤는 ' + ans + '이에요!'
          ],
          explanation: '30분씩 ' + count + '가지는 ' + totalHr + '시간이므로 ' + fmtClock(startH, startM) + '에서 ' + totalHr + '시간 뒤인 ' + ans + '에 끝납니다.',
          parentTip: '익힘 61쪽 6번(30분씩 4가지 직업 체험) 문제해결 문항입니다.'
        };
      }
    },
    {
      id: 'u4_lv3_hiking_compare_who',
      lessonIds: ['2-2-u4-l5', '2-2-u4-l8'],
      level: 3,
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
          fp: 'u4_hike_' + d1 + '_' + d2 + '_' + s1.m + '_' + s2.m,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l5',
          sourceTag: '익힘 63쪽 응용',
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
            n2 + '의 등산 시간: ' + Math.floor(d2 / 60) + '시간 ' + (d2 % 60) + '분(' + d2 + '분)',
            d2 + ' − ' + d1 + ' = ' + diff + '분이므로 ' + ans + '예요!'
          ],
          explanation: H.withJosa(n1, '은/는') + ' ' + d1 + '분, ' + H.withJosa(n2, '은/는') + ' ' + d2 + '분 등산했으므로 ' + H.withJosa(n2, '이/가') + ' ' + diff + '분 더 오래 등산했습니다.',
          parentTip: '익힘 63쪽 5번(슬기·경민 등산 시간 비교) 문항입니다.'
        };
      }
    },
    {
      id: 'u4_lv3_before_elapsed',
      lessonIds: ['2-2-u4-l5', '2-2-u4-l8'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const targetH = rng.int(3, 10);
        const rem = rng.pick([10, 15, 20]);
        const after = rng.pick([15, 20, 25, 30]);
        const dur = rem + after;
        return {
          fp: 'u4_bela_' + targetH + '_' + rem + '_' + after,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l3',
          sourceTag: '응용 · 몇 분 전 연계',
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
            targetH + '시부터 ' + fmtClock(targetH, after) + '까지는 ' + after + '분이에요.',
            rem + ' + ' + after + ' = ' + dur + '분이에요!'
          ],
          explanation: targetH + '시까지 ' + rem + '분, ' + targetH + '시 이후 ' + after + '분이므로 모두 ' + rem + ' + ' + after + ' = ' + dur + '분입니다.',
          parentTip: '‘몇 분 전’ 표현을 이용하면 정시까지 남은 시간을 계산하지 않고도 바로 더할 수 있습니다!'
        };
      }
    },
    {
      id: 'u4_lv3_am_pm_word',
      lessonIds: ['2-2-u4-l6', '2-2-u4-l8'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const startAm = rng.int(9, 11);
        const durH = rng.int(4, 7);
        const endPm = startAm + durH - 12;
        const ans = '오후 ' + endPm + '시';
        return {
          fp: 'u4_ampmw_' + startAm + '_' + durH,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l6',
          sourceTag: '응용 · 하루의 시간',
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
            '전체 ' + durH + '시간 중 남은 시간은 ' + durH + ' − ' + (12 - startAm) + ' = ' + endPm + '시간이에요.',
            '낮 12시에서 ' + endPm + '시간이 더 지나면 ' + ans + '예요!'
          ],
          explanation: '낮 12시까지 ' + (12 - startAm) + '시간이 지나고 남은 ' + endPm + '시간이 지나면 ' + ans + '입니다.',
          parentTip: '낮 12시를 지나면 오전이 ‘오후’로 바뀐다는 점을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u4_lv3_camping_over_24h',
      lessonIds: ['2-2-u4-l6', '2-2-u4-l8'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const startAm = rng.int(7, 8);
        const extra = rng.int(2, 3);
        const endAm = startAm + extra;
        const total = 24 + extra;
        return {
          fp: 'u4_camp_' + startAm + '_' + extra,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l6',
          sourceTag: '익힘 65쪽 응용',
          prompt: name + '네 가족은 1박 2일 야영을 다녀왔습니다. <b>첫째 날 오전 ' + startAm + '시</b>에 출발해서 <b>둘째 날 오전 ' + endAm + '시</b>에 집에 도착했다면, 야영을 다녀오는 데 걸린 시간은 모두 몇 시간인가요?',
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
            '거기서 둘째 날 오전 ' + endAm + '시까지 ' + extra + '시간이 더 지났어요.',
            '24 + ' + extra + ' = ' + total + '시간이에요!'
          ],
          explanation: '첫째 날 오전 ' + startAm + '시 → 둘째 날 오전 ' + startAm + '시(24시간) + ' + extra + '시간 = ' + total + '시간입니다.',
          parentTip: '익힘 65쪽 5번(1박 2일 야영 27시간) 문항입니다. 같은 시각까지 먼저 하루(24시간)를 묶어 세게 해 주세요.'
        };
      }
    },
    {
      id: 'u4_lv3_cal_cross_days',
      lessonIds: ['2-2-u4-l7'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const month = rng.pick([4, 6, 9, 11]);
        const startDow = rng.int(0, 6);
        const day1 = rng.int(10, 18);
        const addDays = rng.pick([9, 10, 11, 12]);
        const targetDay = day1 + addDays;
        const dow1 = DOWS[(startDow + day1 - 1) % 7];
        const targetDow = DOWS[(startDow + targetDay - 1) % 7] + '요일';
        return {
          fp: 'u4_caldow_' + month + '_' + startDow + '_' + day1 + '_' + addDays,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l7',
          sourceTag: '응용 · 달력 요일',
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
            '달력에서 ' + targetDay + '일이 어느 요일 줄에 있는지 찾아보세요.',
            targetDay + '일은 ' + targetDow + '이에요!'
          ],
          explanation: day1 + ' + ' + addDays + ' = ' + targetDay + '일이며 달력에서 ' + targetDay + '일은 ' + targetDow + '입니다.',
          parentTip: '7일 뒤(같은 요일)로 한 칸 내려간 뒤 남은 ' + (addDays - 7) + '일만큼 오른쪽으로 세는 방법도 알려 주세요.'
        };
      }
    },
    {
      id: 'u4_lv3_sum_activities',
      lessonIds: ['2-2-u4-l4', '2-2-u4-l5', '2-2-u4-l8'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const a = rng.pick([35, 40, 45, 50]);
        const b = rng.pick([25, 30, 35, 40].filter(function (v) { return (a + v) % 60 !== 0; }));
        const total = a + b;
        const hr = Math.floor(total / 60);
        const mn = total % 60;
        const ans = hr + '시간 ' + mn + '분';
        return {
          fp: 'u4_act_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l4',
          sourceTag: '응용 · 시간의 합',
          prompt: H.withJosa(name, '은/는') + ' 줄넘기를 <b>' + a + '분</b> 하고, 자전거를 <b>' + b + '분</b> 탔습니다. 운동한 시간은 모두 몇 시간 몇 분인가요?',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            hr + '시간 ' + (mn + 10 <= 55 ? mn + 10 : mn - 10) + '분',
            '2시간 ' + mn + '분',
            hr + '시간 ' + (mn + 5 <= 55 ? mn + 5 : mn - 5) + '분',
            hr + '시간 ' + (mn + 20 <= 55 ? mn + 20 : mn - 15) + '분'
          ]),
          answer: ans,
          answerDisplay: ans + ' (' + total + '분)',
          hints: [
            '먼저 분끼리 모두 더해요: ' + a + ' + ' + b + ' = ' + total + '분',
            '60분은 1시간이므로 ' + total + '분에서 60분을 1시간으로 바꿔요.',
            total + '분 = 60분 + ' + mn + '분 = ' + ans + '이에요!'
          ],
          explanation: a + '분 + ' + b + '분 = ' + total + '분 = ' + ans + '입니다.',
          parentTip: '합이 60분을 넘을 때 1시간으로 받아올림하는 감각이 3학년 시간 덧셈의 기초가 됩니다.'
        };
      }
    },

    /* ======================== LV.4 ★심화문제 (8종) ======================== */
    {
      id: 'u4_lv4_reverse_start',
      lessonIds: ['2-2-u4-l5', '2-2-u4-l8'],
      level: 4,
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
          fp: 'u4_rev_' + endH + '_' + endM + '_' + dur,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l5',
          sourceTag: '★심화 · 거꾸로 추론',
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
            '끝난 시각 ' + fmtClock(endH, endM) + '에서 ' + dur + '분을 거꾸로 되돌아가요!',
            '먼저 ' + endM + '분 되돌아가면 딱 ' + endH + '시가 돼요. 이제 ' + (dur - endM) + '분만 더 되돌아가면 돼요.',
            endH + '시에서 ' + (dur - endM) + '분 전은 ' + ans + '이에요!'
          ],
          explanation: fmtClock(endH, endM) + ' → (−' + endM + '분) ' + endH + '시 → (−' + (dur - endM) + '분) ' + ans + '입니다.',
          parentTip: '‘끝난 시각 → 정시로 되돌아가기 → 남은 분 더 되돌아가기’ 2단계 역산 전략을 연습해 보세요.'
        };
      }
    },
    {
      id: 'u4_lv4_fast_slow_clock',
      lessonIds: ['2-2-u4-l5', '2-2-u4-l8'],
      level: 4,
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
          fp: 'u4_brk_' + (isFast ? 'f' : 's') + '_' + realH + '_' + realM + '_' + err,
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
            isFast ? (err + '분 빠른 시계이므로 바른 시각은 ' + err + '분 더 전이에요! (' + err + '분을 빼요)') : (err + '분 느린 시계이므로 바른 시각은 ' + err + '분 더 뒤예요! (' + err + '분을 더해요)'),
            '따라서 지금 바른 시각은 ' + ans + '이에요!'
          ],
          explanation: '시계가 ' + ko.w(fmtClock(shown.h, shown.m), '을/를') + ' 가리키고 ' + err + '분 ' + (isFast ? '빠르므로 ' + err + '분을 빼면 ' : '느리므로 ' + err + '분을 더하면 ') + ans + '입니다.',
          parentTip: '‘빠른 시계는 빼고, 느린 시계는 더한다’를 헷갈리기 쉬우니 실제 시계 바늘을 떠올려 확인해 보세요.'
        };
      }
    },
    {
      id: 'u4_lv4_schedule_gap',
      lessonIds: ['2-2-u4-l4', '2-2-u4-l5', '2-2-u4-l8'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const classLen = rng.pick([40, 45]);
        const breakLen = rng.pick([10, 15]);
        const startH = 9;
        const startM = 0;
        const totalMin = classLen * 2 + breakLen;
        const end = addMinutes(startH, startM, totalMin);
        const ans = fmtClock(end.h, end.m);
        return {
          fp: 'u4_sched_' + classLen + '_' + breakLen,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l8',
          sourceTag: '★심화 · 시간표 추론',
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
            '1교시(' + classLen + '분) + 쉬는 시간(' + breakLen + '분) + 2교시(' + classLen + '분)가 지나요!',
            '모두 ' + classLen + ' + ' + breakLen + ' + ' + classLen + ' = ' + totalMin + '분 = 1시간 ' + (totalMin - 60) + '분이에요.',
            '9시에서 1시간 ' + (totalMin - 60) + '분 뒤는 ' + ans + '이에요!'
          ],
          explanation: '총 걸린 시간은 ' + classLen + ' + ' + breakLen + ' + ' + classLen + ' = ' + totalMin + '분(= 1시간 ' + (totalMin - 60) + '분)이므로 9시에서 더하면 ' + ans + '입니다.',
          parentTip: '2교시 끝날 때까지 쉬는 시간은 2번이 아니라 ‘1번’만 들어간다는 점을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u4_lv4_sleep_overnight',
      lessonIds: ['2-2-u4-l6'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const sleepPm = rng.pick([9, 10]);
        const wakeAm = rng.pick([6, 7, 8]);
        const total = (12 - sleepPm) + wakeAm;
        return {
          fp: 'u4_sleep_' + sleepPm + '_' + wakeAm,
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
            '어제 오후 ' + sleepPm + '시 → 밤 12시: ' + (12 - sleepPm) + '시간, 밤 12시 → 오늘 오전 ' + wakeAm + '시: ' + wakeAm + '시간',
            (12 - sleepPm) + ' + ' + wakeAm + ' = ' + total + '시간이에요!'
          ],
          explanation: '어제 밤 12시까지 ' + (12 - sleepPm) + '시간, 오늘 아침까지 ' + wakeAm + '시간이므로 모두 ' + total + '시간 잤습니다.',
          parentTip: '밤 12시(자정)를 기준으로 어제 시간과 오늘 시간을 나누어 더하면 쉽게 풀립니다.'
        };
      }
    },
    {
      id: 'u4_lv4_cal_next_month',
      lessonIds: ['2-2-u4-l7'],
      level: 4,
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
          fp: 'u4_cnm_' + info.m + '_' + startDay + '_' + add,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l7',
          sourceTag: '★심화 · 달 넘기기',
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
            '먼저 ' + info.m + '월은 며칠까지 있는지 떠올려 보세요! (' + info.days + '일까지 있어요)',
            info.m + '월 ' + startDay + '일에서 ' + info.m + '월 ' + info.days + '일까지는 ' + (info.days - startDay) + '일이 지나요.',
            '남은 날은 ' + add + ' − ' + (info.days - startDay) + ' = ' + nextDay + '일이므로 ' + ans + '이에요!'
          ],
          explanation: info.m + '월은 ' + info.days + '일까지 있으므로 ' + (info.days - startDay) + '일이 지나면 말일이 되고, 남은 ' + nextDay + '일이 지나면 ' + ans + '입니다.',
          parentTip: '달이 바뀔 때는 해당 달이 30일인지 31일인지 먼저 확인하는 습관이 중요합니다.'
        };
      }
    },
    {
      id: 'u4_lv4_exhibition_span_days',
      lessonIds: ['2-2-u4-l7', '2-2-u4-l8'],
      level: 4,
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
          fp: 'u4_exh_' + info.m + '_' + startDay + '_' + endNextDay,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l7',
          sourceTag: '익힘 67쪽 심화',
          prompt: '<b>' + info.m + '월 ' + startDay + '일부터 ' + info.next + '월 ' + endNextDay + '일까지</b> ‘세계 여러 나라 전시회’를 열기로 했습니다. 전시회를 하는 기간은 모두 며칠인가요?',
          inputType: 'keypad',
          answerUnit: '일',
          answer: String(total),
          answerDisplay: total + '일',
          hints: [
            info.m + '월은 ' + info.days + '일까지 있어요!',
            info.m + '월 ' + startDay + '일부터 ' + info.days + '일까지는 첫날을 포함해 ' + inFirstMonth + '일이에요.',
            info.next + '월 ' + endNextDay + '일을 더하면 ' + inFirstMonth + ' + ' + endNextDay + ' = ' + total + '일이에요!'
          ],
          explanation: info.m + '월 ' + startDay + '일~' + info.days + '일은 ' + inFirstMonth + '일이고, ' + info.next + '월 1일~' + endNextDay + '일은 ' + endNextDay + '일이므로 모두 ' + total + '일입니다.',
          parentTip: '익힘 67쪽 6번(11월 20일~12월 2일 = 13일) 대표 심화 문항입니다. 시작 날을 빼먹지 않도록(+1일) 짚어 주세요.'
        };
      }
    },
    {
      id: 'u4_lv4_cal_nth_dow',
      lessonIds: ['2-2-u4-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const firstDay = rng.int(2, 6);
        const dowName = rng.pick(['월요일', '수요일', '금요일', '토요일']);
        const nth = rng.pick([2, 3, 4]);
        const nthTxt = nth === 2 ? '둘째' : (nth === 3 ? '셋째' : '넷째');
        const ans = firstDay + (nth - 1) * 7;
        return {
          fp: 'u4_nthd_' + firstDay + '_' + nth,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l7',
          sourceTag: '★심화 · 몇째 주 날짜',
          prompt: '어느 달의 <b>첫째 주 ' + dowName + '</b>이 <b>' + firstDay + '일</b>입니다. 같은 달의 <b>' + nthTxt + ' 주 ' + dowName + '</b>은 며칠인가요?',
          inputType: 'keypad',
          answerUnit: '일',
          answer: String(ans),
          answerDisplay: ans + '일',
          hints: [
            '같은 요일은 1주일(= 7일)마다 돌아와요!',
            '첫째 ' + firstDay + '일 → 둘째 ' + (firstDay + 7) + '일' + (nth >= 3 ? (' → 셋째 ' + (firstDay + 14) + '일') : '') + (nth === 4 ? (' → 넷째 ' + ans + '일') : ''),
            '따라서 ' + ans + '일이에요!'
          ],
          explanation: '같은 요일은 7씩 커지므로 ' + firstDay + ' + ' + ((nth - 1) * 7) + ' = ' + ans + '일입니다.',
          parentTip: '익힘 67쪽 6번 둘째 월요일과 연계됩니다. 첫째에서 셋째까지는 2주일(+14일) 뒤라는 점을 확인해 보세요.'
        };
      }
    },
    {
      id: 'u4_lv4_daily_plan_total',
      lessonIds: ['2-2-u4-l8'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const d1 = rng.pick([40, 45, 50]);
        const d2 = rng.pick([35, 40, 45]);
        const s1 = { h: 3, m: rng.pick([10, 20]) };
        const e1 = addMinutes(s1.h, s1.m, d1);
        const s2 = { h: 5, m: rng.pick([15, 25]) };
        const e2 = addMinutes(s2.h, s2.m, d2);
        const total = d1 + d2;
        const ans = Math.floor(total / 60) + '시간 ' + (total % 60) + '분';
        return {
          fp: 'u4_plan_' + d1 + '_' + d2 + '_' + s1.m + '_' + s2.m,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l8',
          sourceTag: '익힘 68쪽 심화',
          prompt: name + '의 하루 생활 계획표에서 <b>숙제</b>와 <b>독서</b>를 하는 데 쓰는 시간은 모두 몇 시간 몇 분인가요?',
          visual: {
            type: 'info-table',
            headers: ['활동', '시작 시각', '끝낸 시각'],
            rows: [
              ['숙제하기', '오후 ' + fmtClock(s1.h, s1.m), '오후 ' + fmtClock(e1.h, e1.m)],
              ['독서하기', '오후 ' + fmtClock(s2.h, s2.m), '오후 ' + fmtClock(e2.h, e2.m)]
            ]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            Math.floor(total / 60) + '시간 ' + ((total % 60) + 10 <= 55 ? (total % 60) + 10 : Math.max(5, (total % 60) - 10)) + '분',
            '2시간 ' + (total % 60) + '분',
            Math.floor(total / 60) + '시간 ' + Math.max(5, (total % 60) - 5) + '분'
          ]),
          answer: ans,
          answerDisplay: ans + ' (' + total + '분)',
          hints: [
            '숙제 시간은 ' + d1 + '분, 독서 시간은 ' + d2 + '분이에요.',
            '두 시간을 합치면 ' + d1 + ' + ' + d2 + ' = ' + total + '분이에요.',
            '60분 = 1시간이므로 ' + total + '분 = ' + ans + '이에요!'
          ],
          explanation: '숙제 ' + d1 + '분 + 독서 ' + d2 + '분 = ' + total + '분 = ' + ans + '입니다.',
          parentTip: '익힘 68쪽 생활 계획표 활동과 연계된 종합 문제입니다.'
        };
      }
    },

    /* ======================== 신규 교과서 원형 · 5종 입력 (9종) ======================== */
    {
      id: 'u4_lv1_read_5min_slot',
      lessonIds: ['2-2-u4-l1', '2-2-u4-l8'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const h = rng.int(1, 12);
        const m = rng.int(1, 11) * 5;
        return {
          fp: 'u4_r5s_' + h + '_' + m,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l1',
          sourceTag: '교과서 원형 · 시계 직접 읽기',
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
            '긴바늘이 숫자 ' + (m / 5) + '에 있으므로 5씩 뛰어 세어 분을 구해요.',
            fmtClock(h, m) + '이에요!'
          ],
          explanation: '짧은바늘이 ' + ko.w(h, '을/를') + ' 지나고 긴바늘이 숫자 ' + ko.w(m / 5, '을/를') + ' 가리키므로 ' + fmtClock(h, m) + '입니다.',
          parentTip: '보기를 보지 않고 시계 바늘을 직접 읽어 시와 분을 쓰는 기본 연습입니다.'
        };
      }
    },
    {
      id: 'u4_lv1_read_1min_slot',
      lessonIds: ['2-2-u4-l2', '2-2-u4-l8'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const h = rng.int(1, 12);
        const base5 = rng.int(0, 10) * 5;
        const off = rng.int(1, 4);
        const m = base5 + off;
        return {
          fp: 'u4_r1s_' + h + '_' + m,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l2',
          sourceTag: '교과서 원형 · 1분 단위 읽기',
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
            '긴바늘이 ' + base5 + '분 눈금에서 작은 눈금 ' + off + '칸 더 갔어요.',
            base5 + ' + ' + off + ' = ' + m + '분이므로 ' + fmtClock(h, m) + '이에요!'
          ],
          explanation: '짧은바늘은 ' + h + '시, 긴바늘은 ' + base5 + '분에서 ' + off + '칸 더 간 ' + m + '분이므로 ' + fmtClock(h, m) + '입니다.',
          parentTip: '5분 눈금에서 작은 눈금 1칸씩 이어 세어 시와 분을 직접 적어 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u4_lv2_before_convert_slot',
      lessonIds: ['2-2-u4-l3', '2-2-u4-l8'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const toNormal = rng.bool();
        if (toNormal) {
          const nh = rng.int(2, 12);
          const rem = rng.pick([3, 5, 7, 10, 12, 15, 20]);
          const h = prevHour(nh);
          const m = 60 - rem;
          return {
            fp: 'u4_bcs_n_' + nh + '_' + rem,
            lessonId: (ctx && ctx.lessonId) || '2-2-u4-l3',
            sourceTag: '교과서 원형 · 몇 분 전 바꾸기',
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
            parentTip: '‘몇 분 전 → 몇 분’ 변환은 시를 1 줄이고 분을 60에서 빼는 연습입니다.'
          };
        }
        const h = rng.int(1, 11);
        const rem = rng.pick([5, 8, 10, 12, 15, 20]);
        const m = 60 - rem;
        const nh = nextHour(h);
        return {
          fp: 'u4_bcs_b_' + h + '_' + rem,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l3',
          sourceTag: '교과서 원형 · 몇 분 전 바꾸기',
          prompt: '<b>' + ko.w(fmtClock(h, m), '을/를') + '</b> ‘몇 시 몇 분 전’으로 바꾸어 빈칸에 써넣으세요.',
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
          parentTip: '‘몇 분 → 몇 분 전’ 변환은 시를 1 키우고 분을 60에서 빼는 연습입니다.'
        };
      }
    },
    {
      id: 'u4_lv2_min_to_hr_slot',
      lessonIds: ['2-2-u4-l4', '2-2-u4-l8'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const total = rng.pick([70, 75, 80, 85, 90, 95, 100, 105, 110, 115, 125, 130, 135, 140, 145, 150, 155, 160, 165, 170]);
        const hr = Math.floor(total / 60);
        const mn = total % 60;
        return {
          fp: 'u4_m2hs_' + total,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l4',
          sourceTag: '교과서 원형 · 시간 바꾸기',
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
          parentTip: '60분 묶음을 덜어내는 감각으로 몇 시간 몇 분을 직접 써 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u4_lv2_over_1hr_all_chip',
      lessonIds: ['2-2-u4-l5', '2-2-u4-l8'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const labels = ['가', '나', '다', '라'];
        const actNames = rng.shuffle(['도자기', '빵 굽기', '목공', '비누', '종이접기']);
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
          const sTxt = s.h + ':' + String(s.m).padStart(2, '0');
          const eTxt = e.h + ':' + String(e.m).padStart(2, '0');
          return [labels[i], actNames[i], sTxt + '~' + eTxt];
        });
        const ans = hits.join(' ');
        return {
          fp: 'u4_o1h_' + hitCount + '_' + durs.map(function (x) { return x.d; }).join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l5',
          sourceTag: '익힘 원형 · 모두 고르기',
          prompt: '체험학습 시간표를 보고 걸린 시간이 <b>1시간(60분)보다 긴 체험</b>을 <b>모두</b> 찾아 기호를 눌러 나타내세요.',
          visual: {
            type: 'info-table',
            headers: ['기호', '체험', '시간'],
            rows: rows
          },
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
          parentTip: '표에서 각 체험의 걸린 시간을 계산해 1시간(60분) 초과 여부를 판별하는 활동입니다.'
        };
      }
    },
    {
      id: 'u4_lv1_hr_to_day_slot',
      lessonIds: ['2-2-u4-l6', '2-2-u4-l8'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const total = rng.int(25, 47);
        const rem = total - 24;
        return {
          fp: 'u4_h2ds_' + total,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l6',
          sourceTag: '교과서 원형 · 하루 바꾸기',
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
            total + ' − 24 = ' + rem + '시간이 남아요.'
          ],
          explanation: '1일 = 24시간이므로 ' + total + '시간 = 1일 ' + rem + '시간입니다.',
          parentTip: '1시간 = 60분과 1일 = 24시간 단위를 헷갈리지 않게 비교해 주세요.'
        };
      }
    },
    {
      id: 'u4_lv2_camp_ampm_all_chip',
      lessonIds: ['2-2-u4-l6', '2-2-u4-l8'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 2.0,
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
          fp: 'u4_campc_' + t1 + '_' + t2 + '_' + t3 + '_' + t4 + '_' + hitCount,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l6',
          sourceTag: '익힘 원형 · 모두 고르기',
          prompt: '1박 2일 야영 일정표를 보고 오전·오후 설명이 <b>바른 것</b>을 <b>모두</b> 찾아 기호를 눌러 나타내세요.<br>' + listTxt,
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
          parentTip: '일정표의 오전·오후 시각을 읽고 바른 문장을 모두 고르는 의사소통 문제입니다.'
        };
      }
    },
    {
      id: 'u4_lv1_cal_count_dow',
      lessonIds: ['2-2-u4-l7', '2-2-u4-l8'],
      level: 1,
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
          fp: 'u4_cdow_' + info.m + '_' + startDow + '_' + targetDow,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l7',
          sourceTag: '교과서 원형 · 달력 요일 세기',
          prompt: info.m + '월 달력을 보고 <b>' + ko.w(dowName, '은/는') + '</b> 모두 몇 번 있는지 구하세요.',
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
            hitDays.join(', ') + '일이에요!'
          ],
          explanation: info.m + '월 달력의 ' + dowName + '은 ' + hitDays.join(', ') + '일로 모두 ' + ans + '번 있습니다.',
          parentTip: '한 달에 어떤 요일은 4번 또는 5번 들어간다는 점을 달력으로 확인해 보세요.'
        };
      }
    },
    {
      id: 'u4_lv2_months_31_all_chip',
      lessonIds: ['2-2-u4-l7', '2-2-u4-l8'],
      level: 2,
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
          fp: 'u4_m31c_' + targetDays + '_' + items.map(function (x) { return x.m; }).join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l7',
          sourceTag: '익힘 원형 · 모두 고르기',
          prompt: '다음 중에서 마지막 날이 <b>' + targetDays + '일</b>인 달을 <b>모두</b> 찾아 기호를 눌러 나타내세요.',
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
          parentTip: '주먹 마디 세기로 큰달(31일)과 작은달(30일)을 구분하는 활동을 함께 해 보세요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-2-u4', templates);
})(window);
