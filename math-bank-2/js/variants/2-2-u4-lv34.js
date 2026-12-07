/* =========================================================
   js/variants/2-2-u4-lv34.js · 2학년 2학기 4단원 [시각과 시간] 변형·오개념 Lv.3~4 (5종)
   - 선행 금지: 초(seconds), 윤년(2월 29일), ÷ 기호 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('2-2-u4', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u22_4_v3_slow_clock_recover',
      lessonIds: ['2-2-u4-l3', '2-2-u4-l4'],
      level: 3,
      patternType: 'reverse-word',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const h = rng.int(2, 9);
        const m = rng.pick([15, 20, 25, 35, 40]);
        const slow = rng.pick([10, 15]);
        const realM = m + slow;
        const ans = h + '시 ' + realM + '분';
        const trapSub = h + '시 ' + (m - slow) + '분';
        const choices = H.buildConceptChoices(rng, ans, [trapSub, h + '시 ' + m + '분', (h + 1) + '시 ' + realM + '분']);
        return {
          fp: 'u22_4_v3_scr_' + h + '_' + m + '_' + slow,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l4',
          prompt: '실제 시각보다 <b>' + slow + '분 느리게</b> 가는 고장 난 시계가 그림과 같이 가리키고 있습니다. 지금 <b>실제 시각</b>은 몇 시 몇 분인가요?',
          speechText: slow + '분 느리게 가는 시계가 ' + h + '시 ' + m + '분을 가리킵니다. 실제 시각은 몇 시 몇 분인가요?',
          visual: { type: 'clock-diag', h: h, m: m, mode: 'normal', label: slow + '분 느린 시계' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '시계가 ' + slow + '분 느리게 가므로 실제 시각은 시계보다 ' + slow + '분 더 늦은(큰) 시각이에요!',
            '그림의 시계는 ' + h + '시 ' + m + '분을 가리키고 있어요.',
            m + '분 + ' + slow + '분 = ' + realM + '분이므로 실제 시각은 ' + ans + '이에요.'
          ],
          explanation: slow + '분 느린 시계이므로 실제 시각은 ' + slow + '분을 더해 ' + ans + '입니다.',
          parentTip: '"느린 시계"라는 말만 보고 빼기(' + trapSub + ')하는 대표 역문장제 함정입니다.'
        };
      }
    },
    {
      id: 'u22_4_v3_two_clocks_elapsed',
      lessonIds: ['2-2-u4-l3', '2-2-u4-l4'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const h1 = rng.int(1, 5);
        const m1 = rng.pick([30, 40, 45]);
        const durH = 1;
        const durM = rng.pick([20, 30, 35]);
        const tot = m1 + durM;
        const h2 = h1 + durH + Math.floor(tot / 60);
        const m2 = tot % 60;
        const ans = durH + '시간 ' + durM + '분';
        const choices = H.buildConceptChoices(rng, ans, [
          (durH + 1) + '시간 ' + durM + '분',
          durH + '시간 ' + (durM + 10) + '분',
          durM + '분'
        ], [durH + '시간 ' + Math.max(5, durM - 10) + '분']);
        return {
          fp: 'u22_4_v3_tce_' + h1 + '_' + m1 + '_' + durM,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l4',
          prompt: H.withJosa(name, '이/가') + ' 도서관에서 책을 읽기 시작한 시각과 끝낸 시각입니다. 책을 읽은 시간은 모두 얼마인가요?',
          speechText: '책을 읽기 시작한 시각과 끝낸 시각을 보고 책을 읽은 시간을 구하세요.',
          visual: {
            type: 'analog-clock',
            arrowLabel: '걸린 시간 = ?',
            clocks: [
              { h: h1, m: m1, label: '시작' },
              { h: h2, m: m2, label: '끝' }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '시작 시각은 ' + h1 + '시 ' + m1 + '분, 끝 시각은 ' + h2 + '시 ' + m2 + '분이에요.',
            h1 + '시 ' + m1 + '분에서 ' + (h1 + 1) + '시 정각까지 ' + (60 - m1) + '분이 걸려요.',
            '정각을 기준으로 나누어 더하면 모두 ' + ans + '이에요.'
          ],
          explanation: h1 + '시 ' + m1 + '분부터 ' + h2 + '시 ' + m2 + '분까지는 ' + ans + '입니다.',
          parentTip: '정각(' + (h1 + 1) + '시)을 징검다리로 삼아 앞뒤 시간을 더해 구하면 시를 넘겨도 헷갈리지 않습니다.'
        };
      }
    },
    {
      id: 'u22_4_v3_am_pm_day_span',
      lessonIds: ['2-2-u4-l5'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const amH = rng.int(9, 11);
        const pmH = rng.int(1, 4);
        const dur = (12 - amH) + pmH;
        const trapSub = Math.abs(amH - pmH);
        const choices = H.buildNumChoices(rng, dur, [trapSub, dur + 1, dur - 1], { min: 1, max: 12, unit: '시간' });
        return {
          fp: 'u22_4_v3_ap_' + amH + '_' + pmH,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l5',
          prompt: '<b>오전 ' + amH + '시</b>에 출발하여 <b>오후 ' + pmH + '시</b>에 도착했습니다. 이동하는 데 걸린 시간은 모두 몇 시간인가요?',
          speechText: '오전 ' + amH + '시에 출발해 오후 ' + pmH + '시에 도착했습니다. 걸린 시간은 몇 시간인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: '➜',
            items: [
              { label: '출발', visual: { type: 'digital-clock', period: '오전', h: amH, m: 0 } },
              { label: '도착', visual: { type: 'digital-clock', period: '오후', h: pmH, m: 0 } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: dur + '시간',
          answerDisplay: dur + '시간',
          hints: [
            '오전과 오후가 바뀌므로 낮 12시를 기준으로 나누어 계산해요!',
            '오전 ' + amH + '시 → 낮 12시는 ' + (12 - amH) + '시간이에요.',
            '낮 12시 → 오후 ' + pmH + '시는 ' + pmH + '시간이므로 합하면 ' + dur + '시간이에요.'
          ],
          explanation: '(12 − ' + amH + ') + ' + pmH + ' = ' + dur + '시간입니다.',
          parentTip: '오전과 오후에 걸쳐 있을 때 두 숫자를 그냥 빼지 않고 낮 12시를 기준으로 나누어 더하게 해 주세요.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u22_4_v4_calendar_dow_infer',
      lessonIds: ['2-2-u4-l6', '2-2-u4-l7'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const dows = ['일', '월', '화', '수', '목', '금', '토'];
        const month = rng.pick([5, 7, 8, 10]);
        const startDow = rng.int(0, 6);
        const baseDay = rng.int(3, 10);
        const offset = rng.pick([10, 12, 16, 18]);
        const targetDay = baseDay + offset;
        const targetDow = dows[(startDow + targetDay - 1) % 7] + '요일';
        const baseDow = dows[(startDow + baseDay - 1) % 7] + '요일';
        const choices = H.buildConceptChoices(rng, targetDow, [
          dows[(startDow + targetDay) % 7] + '요일',
          dows[(startDow + targetDay + 5) % 7] + '요일',
          baseDow
        ], ['수요일', '금요일']);
        return {
          fp: 'u22_4_v4_cdi_' + month + '_' + startDow + '_' + baseDay + '_' + offset,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l7',
          prompt: month + '월 달력을 보고 <b>' + baseDay + '일</b>부터 <b>' + offset + '일 뒤</b>인 ' + targetDay + '일은 무슨 요일인지 구하세요.',
          speechText: month + '월 ' + baseDay + '일부터 ' + offset + '일 뒤인 ' + targetDay + '일은 무슨 요일인가요?',
          visual: {
            type: 'mini-calendar',
            month: month,
            startDow: startDow,
            daysInMonth: 31,
            highlights: [{ day: baseDay, tag: '기준' }]
          },
          inputType: 'choice',
          choices: choices,
          answer: targetDow,
          answerDisplay: targetDow,
          hints: [
            '1주일(7일) 뒤, 2주일(14일) 뒤는 항상 같은 요일(' + baseDow + ')이에요!',
            baseDay + '일 + ' + offset + '일 = ' + targetDay + '일을 달력에서 찾아 위쪽 요일을 읽어 보세요.',
            targetDay + '일은 ' + targetDow + '이에요.'
          ],
          explanation: baseDay + '일에서 ' + offset + '일 뒤인 ' + targetDay + '일은 ' + targetDow + '입니다.',
          parentTip: '7의 배수(7일, 14일)만큼 먼저 건너뛴 뒤 남은 날짜만 세는 요일 규칙을 익히게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_4_v4_two_step_schedule',
      lessonIds: ['2-2-u4-l4', '2-2-u4-l5'],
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
        const ans = endM === 0 ? (endH + '시') : (endH + '시 ' + endM + '분');
        const choices = H.buildConceptChoices(rng, ans, [
          (endH - 1) + '시 ' + endM + '분',
          (endH + 1) + '시 ' + endM + '분',
          endH + '시 ' + ((endM + 10) % 60) + '분'
        ], [endH + '시 ' + ((endM + 20) % 60) + '분']);
        return {
          fp: 'u22_4_v4_2ss_' + h1 + '_' + m1 + '_' + d1 + '_' + d2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u4-l4',
          prompt: H.withJosa(name, '은/는') + ' 오후 <b>' + h1 + '시 ' + m1 + '분</b>부터 수학 공부를 <b>' + d1 + '분</b> 하고, 곧바로 쉬는 시간 없이 독서를 <b>' + d2 + '분</b> 했습니다. 독서가 끝난 시각은 몇 시 몇 분인가요?',
          speechText: h1 + '시 ' + m1 + '분부터 ' + d1 + '분 공부하고 이어서 ' + d2 + '분 독서하면 끝나는 시각은 몇 시 몇 분인가요?',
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
    }
  ]);
})(window);
