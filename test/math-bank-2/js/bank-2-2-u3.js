/* =========================================================
   js/bank-2-2-u3.js · 2학년 2학기 3단원 [길이 재기] 문제은행
   - 2022 개정 2-2 교과서(62~79쪽) & 수학익힘(39~52쪽) 100% 준수
   - 6개 전 차시 × 4단계(개념·유형·응용·심화) 완전 커버 · 24종 파라미터 템플릿
   - 선행 금지: mm, km, 소수(1.5 m 등) 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린'];

  function fmtLen(totalCm) {
    const m = Math.floor(totalCm / 100);
    const cm = totalCm % 100;
    if (m === 0) return cm + ' cm';
    if (cm === 0) return m + ' m';
    return m + ' m ' + cm + ' cm';
  }

  function uniqueChoices(rng, correct, candidates) {
    const set = [correct];
    candidates.forEach(function (c) {
      if (c && set.indexOf(c) === -1 && set.length < 4) set.push(c);
    });
    return rng.shuffle(set);
  }

  const templates = [
    /* ======================== LV.1 개념문제 (6종) ======================== */
    {
      id: 'u3_lv1_m_to_cm',
      lessonIds: ['2-2-u3-l1', '2-2-u3-l6'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.3,
      generate: function (rng, ctx) {
        const m = rng.int(1, 7);
        const cm = rng.pick([0, 5, 8, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 75, 80, 90]);
        const ans = m * 100 + cm;
        const textLen = fmtLen(ans);
        return {
          fp: 'u3_m2cm_' + ans,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          sourceTag: '교과서 개념',
          prompt: '□ 안에 알맞은 수를 써넣으세요.',
          speechText: textLen + '는 몇 센티미터인가요?',
          visual: { type: 'formula-card', html: '<b>' + textLen + ' =</b> <span class="inline-blank"></span> <b>cm</b>' },
          inputType: 'keypad',
          unit: 'cm',
          answer: String(ans),
          answerDisplay: ans + ' cm',
          hints: [
            '1 m는 100 cm와 같아요.',
            m + ' m는 ' + (m * 100) + ' cm예요.' + (cm ? ' 여기에 ' + cm + ' cm를 더해요.' : ''),
            textLen + ' = ' + ans + ' cm예요!'
          ],
          explanation: '1 m = 100 cm이므로 ' + textLen + ' = ' + (m * 100) + ' cm' + (cm ? ' + ' + cm + ' cm' : '') + ' = ' + ans + ' cm입니다.',
          parentTip: '2 m 5 cm를 25 cm로 잘못 쓰기 쉽습니다. 백의 자리가 m라는 점을 강조해 주세요.'
        };
      }
    },
    {
      id: 'u3_lv1_cm_to_m_choice',
      lessonIds: ['2-2-u3-l1', '2-2-u3-l6'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const m = rng.int(1, 6);
        const cm = rng.pick([4, 7, 9, 12, 25, 30, 48, 60, 85]);
        const total = m * 100 + cm;
        const ans = m + ' m ' + cm + ' cm';
        const d1 = (m + 1) + ' m ' + cm + ' cm';
        const d2 = cm < 10 ? (m + ' m ' + (cm * 10) + ' cm') : (m + ' m ' + Math.max(5, cm - 10) + ' cm');
        const d3 = (m === 1 ? 2 : m - 1) + ' m ' + (cm < 90 ? cm + 10 : cm - 5) + ' cm';
        return {
          fp: 'u3_cm2m_' + total,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          sourceTag: '교과서 개념',
          prompt: '<b>' + total + ' cm</b>를 m와 cm로 바르게 나타낸 것을 고르세요.',
          speechText: total + ' 센티미터를 미터와 센티미터로 바르게 나타낸 것은 무엇인가요?',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [d1, d2, d3]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '100 cm가 1 m이므로 백의 자리 숫자가 m가 돼요.',
            total + ' cm는 ' + (m * 100) + ' cm와 ' + cm + ' cm로 나눌 수 있어요.',
            '따라서 ' + ans + '예요!'
          ],
          explanation: total + ' cm = ' + (m * 100) + ' cm + ' + cm + ' cm = ' + ans + '입니다.',
          parentTip: '세 자리 수에서 백의 자리 = m, 나머지 두 자리 = cm로 연결 지어 설명해 주세요.'
        };
      }
    },
    {
      id: 'u3_lv1_ruler_zero',
      lessonIds: ['2-2-u3-l2', '2-2-u3-l6'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const objs = [
          { name: '연필', shape: 'pencil', col: '#F97316', st: '#C2410C' },
          { name: '색연필', shape: 'pencil', col: '#3B82F6', st: '#1D4ED8' },
          { name: '크레파스', shape: 'bar', col: '#EC4899', st: '#BE185D' },
          { name: '색종이 띠', shape: 'bar', col: '#10B981', st: '#047857' }
        ];
        const obj = rng.pick(objs);
        const len = rng.int(4, 11);
        return {
          fp: 'u3_rz_' + obj.name + '_' + len,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l2',
          sourceTag: '교과서 개념',
          prompt: '자로 잰 <b>' + obj.name + '</b>의 길이는 몇 cm인가요?',
          speechText: '눈금자로 잰 ' + obj.name + '의 길이는 몇 센티미터인가요?',
          visual: {
            type: 'ruler-measure',
            minVal: 0, maxVal: 12, step: 1,
            startVal: 0, endVal: len,
            objShape: obj.shape, objColor: obj.col, objStroke: obj.st, objLabel: obj.name
          },
          inputType: 'keypad',
          unit: 'cm',
          answer: String(len),
          answerDisplay: len + ' cm',
          hints: [
            obj.name + '의 왼쪽 끝이 눈금 0에 맞추어져 있어요.',
            '오른쪽 끝이 가리키는 눈금을 읽어 보세요.',
            '오른쪽 끝이 ' + len + '에 있으므로 ' + len + ' cm예요!'
          ],
          explanation: '눈금 0에서 시작해 ' + len + '에서 끝나므로 ' + obj.name + '의 길이는 ' + len + ' cm입니다.',
          parentTip: '자의 끝부분이 아니라 반드시 눈금 0에 맞추어 재는지 확인하는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u3_lv1_add_nocarry',
      lessonIds: ['2-2-u3-l3', '2-2-u3-l6'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const m1 = rng.int(1, 4);
        const m2 = rng.int(1, 4);
        const cm1 = rng.int(1, 4) * 10 + rng.pick([0, 5]);
        const cm2 = rng.int(1, 4) * 10 + rng.pick([0, 2, 4]);
        const ansM = m1 + m2;
        const ansCm = cm1 + cm2;
        const ans = ansM + ' m ' + ansCm + ' cm';
        return {
          fp: 'u3_add1_' + m1 + '_' + cm1 + '_' + m2 + '_' + cm2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l3',
          sourceTag: '교과서 개념',
          prompt: '두 길이의 합을 구해 보세요.',
          speechText: m1 + '미터 ' + cm1 + '센티미터 더하기 ' + m2 + '미터 ' + cm2 + '센티미터는 얼마인가요?',
          visual: { type: 'unit-vcalc', op: '+', m1: m1, cm1: cm1, m2: m2, cm2: cm2 },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            (ansM + 1) + ' m ' + ansCm + ' cm',
            ansM + ' m ' + (ansCm + 10) + ' cm',
            Math.max(1, ansM - 1) + ' m ' + ansCm + ' cm'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            'm는 m끼리, cm는 cm끼리 따로 더해요.',
            'm끼리: ' + m1 + ' + ' + m2 + ' = ' + ansM + ' m, cm끼리: ' + cm1 + ' + ' + cm2 + ' = ' + ansCm + ' cm',
            '합은 ' + ans + '예요!'
          ],
          explanation: '(' + m1 + ' + ' + m2 + ') m = ' + ansM + ' m, (' + cm1 + ' + ' + cm2 + ') cm = ' + ansCm + ' cm이므로 ' + ans + '입니다.',
          parentTip: '단위가 같은 것끼리 세로 줄을 맞추어 계산하면 실수가 줄어듭니다.'
        };
      }
    },
    {
      id: 'u3_lv1_sub_noborrow',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l6'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const m2 = rng.int(1, 3);
        const m1 = m2 + rng.int(1, 4);
        const cm2 = rng.int(1, 4) * 10;
        const cm1 = cm2 + rng.int(1, 5) * 10;
        const ansM = m1 - m2;
        const ansCm = cm1 - cm2;
        const ans = ansM + ' m ' + ansCm + ' cm';
        return {
          fp: 'u3_sub1_' + m1 + '_' + cm1 + '_' + m2 + '_' + cm2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l4',
          sourceTag: '교과서 개념',
          prompt: '두 길이의 차를 구해 보세요.',
          speechText: m1 + '미터 ' + cm1 + '센티미터 빼기 ' + m2 + '미터 ' + cm2 + '센티미터는 얼마인가요?',
          visual: { type: 'unit-vcalc', op: '−', m1: m1, cm1: cm1, m2: m2, cm2: cm2 },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            (ansM + 1) + ' m ' + ansCm + ' cm',
            ansM + ' m ' + (ansCm + 10) + ' cm',
            ansM + ' m ' + Math.max(5, ansCm - 10) + ' cm'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            'm는 m끼리, cm는 cm끼리 빼요.',
            'm끼리: ' + m1 + ' − ' + m2 + ' = ' + ansM + ' m, cm끼리: ' + cm1 + ' − ' + cm2 + ' = ' + ansCm + ' cm',
            '차는 ' + ans + '예요!'
          ],
          explanation: '(' + m1 + ' − ' + m2 + ') m = ' + ansM + ' m, (' + cm1 + ' − ' + cm2 + ') cm = ' + ansCm + ' cm이므로 ' + ans + '입니다.',
          parentTip: '받아내림이 없는 기본 차 계산을 먼저 확실히 익힌 뒤 받아내림으로 넘어갑니다.'
        };
      }
    },
    {
      id: 'u3_lv1_unit_pick',
      lessonIds: ['2-2-u3-l5', '2-2-u3-l2', '2-2-u3-l6'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const items = [
          { text: '교실 칠판의 가로 길이는 약 4', ans: '4 m', unit: 'm', wrong: ['4 cm', '40 m', '400 m'], tip: '칠판은 어른 양팔을 여러 번 벌린 길이이므로 m가 알맞아요.' },
          { text: '교실 출입문의 높이는 약 2', ans: '2 m', unit: 'm', wrong: ['2 cm', '20 m', '200 m'], tip: '출입문은 어른 키보다 조금 크므로 약 2 m예요.' },
          { text: '새 연필 한 자루의 길이는 약 18', ans: '18 cm', unit: 'cm', wrong: ['18 m', '180 m', '2 m'], tip: '연필은 손에 쥐는 작은 물건이므로 cm가 알맞아요.' },
          { text: '수학 교과서의 세로 길이는 약 28', ans: '28 cm', unit: 'cm', wrong: ['28 m', '3 m', '280 m'], tip: '책의 길이는 30 cm 자보다 조금 짧으므로 약 28 cm예요.' },
          { text: '지우개의 길이는 약 5', ans: '5 cm', unit: 'cm', wrong: ['5 m', '50 m', '1 m'], tip: '지우개는 손가락 한 마디보다 조금 긴 약 5 cm예요.' },
          { text: '운동장 축구 골대의 가로 길이는 약 7', ans: '7 m', unit: 'm', wrong: ['7 cm', '70 m', '700 m'], tip: '축구 골대는 아주 넓으므로 m 단위를 써요.' },
          { text: '버스 한 대의 길이는 약 10', ans: '10 m', unit: 'm', wrong: ['10 cm', '100 m', '1 cm'], tip: '버스는 교실 한 칸보다 긴 약 10 m예요.' },
          { text: '칫솔의 길이는 약 16', ans: '16 cm', unit: 'cm', wrong: ['16 m', '160 m', '6 m'], tip: '칫솔은 한 뼘 정도 길이인 약 16 cm예요.' }
        ];
        const it = rng.pick(items);
        return {
          fp: 'u3_unit_' + it.text.slice(0, 8),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l5',
          sourceTag: '교과서 개념',
          prompt: '문장에 어울리는 길이를 고르세요.<br><span class="prompt-hi">' + it.text + ' ( &nbsp;&nbsp;&nbsp; ) 입니다.</span>',
          speechText: it.text + ' 무엇이 가장 알맞을까요?',
          inputType: 'choice',
          choices: uniqueChoices(rng, it.ans, it.wrong),
          answer: it.ans,
          answerDisplay: it.ans,
          hints: [
            '1 m는 초등 2학년 친구가 양팔을 쭉 벌린 길이쯤 돼요.',
            it.tip,
            '가장 알맞은 길이는 ' + it.ans + '예요!'
          ],
          explanation: it.tip + ' 따라서 ' + it.ans + '가 알맞습니다.',
          parentTip: '집 안의 문 높이(약 2 m), 식탁(약 1 m 50 cm), 연필(약 18 cm)을 함께 어림해 보세요.'
        };
      }
    },

    /* ======================== LV.2 유형문제 (6종) ======================== */
    {
      id: 'u3_lv2_compare_len',
      lessonIds: ['2-2-u3-l1', '2-2-u3-l4', '2-2-u3-l6'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const m = rng.int(1, 5);
        const cm = rng.pick([5, 8, 12, 20, 35, 40, 65, 80]);
        const leftVal = m * 100 + cm;
        const delta = rng.pick([-20, -10, 0, 10, 20, 50]);
        const rightVal = Math.max(105, leftVal + delta);
        const ans = leftVal > rightVal ? '>' : (leftVal < rightVal ? '<' : '=');
        const flip = rng.bool();
        const leftTxt = flip ? (leftVal + ' cm') : fmtLen(leftVal);
        const rightTxt = flip ? fmtLen(rightVal) : (rightVal + ' cm');
        return {
          fp: 'u3_cmp_' + leftVal + '_' + rightVal + '_' + flip,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          sourceTag: '익힘 핵심유형',
          prompt: '두 길이의 크기를 비교하여 ○ 안에 <b>&gt;, =, &lt;</b>를 알맞게 써넣으세요.',
          speechText: leftTxt + '와 ' + rightTxt + ' 중 어느 쪽이 더 긴가요?',
          visual: { type: 'compare-box', left: leftTxt, right: rightTxt },
          inputType: 'compare',
          answer: ans,
          answerDisplay: ans,
          hints: [
            '단위를 모두 cm로 바꾸어 비교하면 쉬워요.',
            '왼쪽은 ' + leftVal + ' cm, 오른쪽은 ' + rightVal + ' cm예요.',
            leftVal + ' ' + ans + ' ' + rightVal + ' 이므로 ' + ans + '예요!'
          ],
          explanation: '모두 cm로 바꾸면 ' + leftVal + ' cm와 ' + rightVal + ' cm이므로 ' + leftTxt + ' ' + ans + ' ' + rightTxt + '입니다.',
          parentTip: '서로 다른 단위가 섞여 있을 때는 cm로 통일해 비교하는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u3_lv2_ruler_offset',
      lessonIds: ['2-2-u3-l2', '2-2-u3-l6'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const start = rng.int(1, 5);
        const len = rng.int(4, 7);
        const end = start + len;
        const objs = [
          { name: '색연필', shape: 'pencil', col: '#8B5CF6', st: '#5B21B6' },
          { name: '리본', shape: 'bar', col: '#F43F5E', st: '#BE123C' },
          { name: '나무 막대', shape: 'bar', col: '#F59E0B', st: '#B45309' }
        ];
        const obj = rng.pick(objs);
        return {
          fp: 'u3_roff_' + start + '_' + end,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l2',
          sourceTag: '익힘 핵심유형',
          prompt: '눈금이 지워진 자로 <b>' + obj.name + '</b>의 길이를 재었습니다. ' + obj.name + '의 길이는 몇 cm인가요?',
          speechText: '눈금 ' + start + '에서 ' + end + '까지 놓인 ' + obj.name + '의 길이는 몇 센티미터인가요?',
          visual: {
            type: 'ruler-measure',
            minVal: 0, maxVal: 13, step: 1,
            startVal: start, endVal: end,
            objShape: obj.shape, objColor: obj.col, objStroke: obj.st, objLabel: obj.name
          },
          inputType: 'keypad',
          unit: 'cm',
          answer: String(len),
          answerDisplay: len + ' cm',
          hints: [
            '눈금 0이 아니라 ' + start + ' cm에서 시작했어요!',
            '끝 눈금에서 시작 눈금을 빼면 길이를 알 수 있어요.',
            end + ' − ' + start + ' = ' + len + ' cm예요!'
          ],
          explanation: '시작 눈금이 ' + start + ', 끝 눈금이 ' + end + '이므로 길이는 ' + end + ' − ' + start + ' = ' + len + ' cm입니다.',
          parentTip: '아이들이 끝 눈금(' + end + ')을 그대로 답하기 쉬운 단골 함정 유형입니다. 칸 수를 세어 확인해 보세요.'
        };
      }
    },
    {
      id: 'u3_lv2_ruler_1m',
      lessonIds: ['2-2-u3-l1', '2-2-u3-l2'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const val = rng.pick([104, 108, 112, 116, 120, 124, 128, 132, 136]);
        return {
          fp: 'u3_r1m_' + val,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l2',
          sourceTag: '익힘 핵심유형',
          prompt: '줄자의 화살표(▼)가 가리키는 길이는 모두 몇 cm인가요?',
          speechText: '1미터 눈금 주변 줄자에서 화살표가 가리키는 길이는 몇 센티미터인가요?',
          visual: {
            type: 'ruler-measure',
            minVal: 80, maxVal: 140, step: 10, subTicks: 5,
            arrowVal: val, arrowLabel: '▼',
            formatMeter: true, unitLabel: 'cm'
          },
          inputType: 'keypad',
          unit: 'cm',
          answer: String(val),
          answerDisplay: val + ' cm (' + fmtLen(val) + ')',
          hints: [
            '큰 눈금 한 칸이 10 cm, 작은 눈금 한 칸은 2 cm예요.',
            '1 m는 100 cm예요. 100 cm에서 오른쪽으로 몇 cm 더 갔는지 세어 보세요.',
            '화살표는 ' + val + ' cm를 가리키고 있어요!'
          ],
          explanation: '1 m = 100 cm이고 작은 눈금 1칸이 2 cm이므로 화살표가 가리키는 곳은 ' + val + ' cm(' + fmtLen(val) + ')입니다.',
          parentTip: '큰 눈금 사이가 5등분이면 작은 눈금 1칸이 2 cm라는 점을 먼저 짚어 주세요.'
        };
      }
    },
    {
      id: 'u3_lv2_concat_tape',
      lessonIds: ['2-2-u3-l3', '2-2-u3-l6'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const a = rng.int(11, 24) * 10;
        const b = rng.int(11, 24) * 10;
        const total = a + b;
        return {
          fp: 'u3_concat_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l3',
          sourceTag: '익힘 핵심유형',
          prompt: '두 색테이프를 겹치지 않게 이어 붙였습니다. 이어 붙인 전체 길이는 몇 cm인가요?',
          speechText: fmtLen(a) + '와 ' + fmtLen(b) + ' 색테이프를 겹치지 않게 이어 붙이면 전체 길이는 몇 센티미터인가요?',
          visual: {
            type: 'tape-overlap',
            mode: 'concat',
            labelA: fmtLen(a),
            labelB: fmtLen(b),
            totalLabel: '전체 길이 = ? cm'
          },
          inputType: 'keypad',
          unit: 'cm',
          answer: String(total),
          answerDisplay: total + ' cm (' + fmtLen(total) + ')',
          hints: [
            '두 테이프를 겹치지 않고 이어 붙였으므로 두 길이를 더하면 돼요.',
            fmtLen(a) + ' = ' + a + ' cm, ' + fmtLen(b) + ' = ' + b + ' cm예요.',
            a + ' + ' + b + ' = ' + total + ' cm예요!'
          ],
          explanation: a + ' cm + ' + b + ' cm = ' + total + ' cm(' + fmtLen(total) + ')입니다.',
          parentTip: '겹치지 않게 이어 붙일 때는 단순 덧셈이라는 점을 겹쳐 붙이기와 비교해 주세요.'
        };
      }
    },
    {
      id: 'u3_lv2_diff_tape',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l6'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const b = rng.int(12, 25) * 10;
        const diff = rng.int(4, 15) * 10;
        const a = b + diff;
        return {
          fp: 'u3_diff_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l4',
          sourceTag: '익힘 핵심유형',
          prompt: '주황색 테이프는 파란색 테이프보다 몇 cm 더 긴가요?',
          speechText: fmtLen(a) + ' 주황색 테이프는 ' + fmtLen(b) + ' 파란색 테이프보다 몇 센티미터 더 긴가요?',
          visual: {
            type: 'tape-overlap',
            mode: 'diff',
            labelA: '주황: ' + fmtLen(a),
            labelB: '파랑: ' + fmtLen(b),
            diffLabel: '차 = ? cm'
          },
          inputType: 'keypad',
          unit: 'cm',
          answer: String(diff),
          answerDisplay: diff + ' cm',
          hints: [
            '두 테이프를 cm로 바꾸어 큰 길이에서 작은 길이를 빼요.',
            fmtLen(a) + ' = ' + a + ' cm, ' + fmtLen(b) + ' = ' + b + ' cm예요.',
            a + ' − ' + b + ' = ' + diff + ' cm예요!'
          ],
          explanation: a + ' cm − ' + b + ' cm = ' + diff + ' cm 더 깁니다.',
          parentTip: '‘얼마나 더 긴가요?’는 뺄셈으로 구하는 차의 개념을 그림과 함께 익히게 해 주세요.'
        };
      }
    },
    {
      id: 'u3_lv2_estimate_best',
      lessonIds: ['2-2-u3-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const cases = [
          { item: '책상의 가로 길이', real: 65, unit: 'cm', cands: [62, 18, 140, 250] },
          { item: '교실 사물함의 높이', real: 120, unit: 'cm', cands: [115, 25, 350, 500] },
          { item: '초등 2학년 아이의 키', real: 128, unit: 'cm', cands: [130, 45, 290, 420] },
          { item: '줄넘기 줄의 길이', real: 210, unit: 'cm', cands: [200, 40, 600, 900] },
          { item: '우산의 길이', real: 75, unit: 'cm', cands: [80, 15, 220, 400] },
          { item: '수건의 가로 길이', real: 80, unit: 'cm', cands: [85, 12, 250, 450] }
        ];
        const c = rng.pick(cases);
        const ans = c.cands[0] + ' ' + c.unit;
        const choices = rng.shuffle(c.cands.map(function (v) { return v + ' ' + c.unit; }));
        return {
          fp: 'u3_est_' + c.item,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l5',
          sourceTag: '익힘 핵심유형',
          prompt: '<b>' + c.item + '</b>를 어림한 값으로 가장 알맞은 것을 고르세요.<br>(실제 길이: 약 ' + fmtLen(c.real) + ')',
          speechText: c.item + '의 어림한 길이로 가장 알맞은 것은 무엇인가요?',
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '실제 길이인 ' + c.real + ' cm와 가장 가까운 수를 찾아요.',
            '각 보기와 ' + c.real + ' cm의 차이를 비교해 보세요.',
            '가장 가까운 어림값은 ' + ans + '예요!'
          ],
          explanation: '실제 길이 ' + c.real + ' cm와 차이가 가장 작은 어림값은 ' + ans + '입니다.',
          parentTip: '어림하기는 정답이 하나가 아니라 실제 길이와 가장 가까운 값을 고르는 감각 활동입니다.'
        };
      }
    },

    /* ======================== LV.3 응용문제 (6종) ======================== */
    {
      id: 'u3_lv3_add_carry',
      lessonIds: ['2-2-u3-l3', '2-2-u3-l6'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const m1 = rng.int(1, 3);
        const m2 = rng.int(1, 3);
        const cm1 = rng.int(5, 8) * 10 + rng.pick([0, 5]);
        const cm2 = rng.int(5, 8) * 10 + rng.pick([0, 5]);
        const sumCm = cm1 + cm2; // >= 100
        const ansM = m1 + m2 + Math.floor(sumCm / 100);
        const ansCm = sumCm % 100;
        const ans = fmtLen(ansM * 100 + ansCm);
        const wrongNoCarry = (m1 + m2) + ' m ' + ansCm + ' cm';
        const wrongOff1 = (ansM + 1) + ' m ' + ansCm + ' cm';
        const wrongCm = ansM + ' m ' + ((ansCm + 10) % 100) + ' cm';
        return {
          fp: 'u3_addc_' + m1 + '_' + cm1 + '_' + m2 + '_' + cm2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l3',
          sourceTag: '응용 · 받아올림',
          prompt: '받아올림에 주의하여 두 길이의 합을 구해 보세요.',
          speechText: m1 + '미터 ' + cm1 + '센티미터 더하기 ' + m2 + '미터 ' + cm2 + '센티미터는 얼마인가요?',
          visual: { type: 'unit-vcalc', op: '+', m1: m1, cm1: cm1, m2: m2, cm2: cm2 },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [wrongNoCarry, wrongOff1, wrongCm]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '먼저 cm끼리 더해요: ' + cm1 + ' + ' + cm2 + ' = ' + sumCm + ' cm',
            sumCm + ' cm에서 100 cm는 1 m로 받아올림해요! (남은 cm: ' + ansCm + ' cm)',
            'm끼리: ' + m1 + ' + ' + m2 + ' + 1 = ' + ansM + ' m → ' + ans + '예요!'
          ],
          explanation: cm1 + ' cm + ' + cm2 + ' cm = ' + sumCm + ' cm = 1 m ' + ansCm + ' cm이므로 (' + m1 + ' + ' + m2 + ' + 1) m ' + ansCm + ' cm = ' + ans + '입니다.',
          parentTip: 'cm의 합이 100을 넘으면 1 m를 m 자리에 꼭 올려 더하는지 확인해 주세요.'
        };
      }
    },
    {
      id: 'u3_lv3_sub_borrow',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l6'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const m2 = rng.int(1, 3);
        const m1 = m2 + rng.int(1, 3);
        const cm1 = rng.int(1, 4) * 10;
        const cm2 = rng.int(6, 9) * 10;
        const total1 = m1 * 100 + cm1;
        const total2 = m2 * 100 + cm2;
        const diff = total1 - total2;
        const ans = fmtLen(diff);
        const ansM = Math.floor(diff / 100);
        const ansCm = diff % 100;
        return {
          fp: 'u3_subb_' + total1 + '_' + total2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l4',
          sourceTag: '응용 · 받아내림',
          prompt: '받아내림에 주의하여 두 길이의 차를 구해 보세요.',
          speechText: m1 + '미터 ' + cm1 + '센티미터 빼기 ' + m2 + '미터 ' + cm2 + '센티미터는 얼마인가요?',
          visual: { type: 'unit-vcalc', op: '−', m1: m1, cm1: cm1, m2: m2, cm2: cm2 },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            (ansM + 1) + ' m ' + ansCm + ' cm',
            ansM + ' m ' + Math.abs(cm2 - cm1) + ' cm',
            (ansM + 1) + ' m ' + Math.abs(cm2 - cm1) + ' cm',
            ansM + ' m ' + ((ansCm + 10) % 100) + ' cm',
            (ansM + 1) + ' m ' + ((ansCm + 20) % 100) + ' cm'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            cm1 + ' cm에서 ' + cm2 + ' cm를 바로 뺄 수 없어요!',
            m1 + ' m에서 1 m(=100 cm)를 빌려와 ' + (m1 - 1) + ' m ' + (100 + cm1) + ' cm로 바꿔요.',
            (100 + cm1) + ' − ' + cm2 + ' = ' + ansCm + ' cm, ' + (m1 - 1) + ' − ' + m2 + ' = ' + ansM + ' m → ' + ans + '!'
          ],
          explanation: m1 + ' m ' + cm1 + ' cm = ' + (m1 - 1) + ' m ' + (100 + cm1) + ' cm로 받아내림하여 빼면 ' + ans + '입니다.',
          parentTip: '‘1 m를 빌려오면 10 cm가 아니라 100 cm가 된다’는 점을 반복해 확인해 주세요.'
        };
      }
    },
    {
      id: 'u3_lv3_cut_ribbon',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l6'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const total = rng.int(2, 4) * 100;
        const cut1 = rng.int(6, 12) * 10;
        const cut2 = rng.int(5, 11) * 10;
        const left = total - cut1 - cut2;
        if (left <= 10) return null;
        return {
          fp: 'u3_cut_' + total + '_' + cut1 + '_' + cut2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l4',
          sourceTag: '응용 · 2단계 문장제',
          prompt: ko.w(name, '은/는') + ' <b>' + fmtLen(total) + '</b>짜리 리본을 가지고 있었습니다. 포장하는 데 <b>' + cut1 + ' cm</b>를 쓰고, 친구에게 <b>' + cut2 + ' cm</b>를 잘라 주었습니다. 남은 리본은 몇 cm인가요?',
          speechText: fmtLen(total) + ' 리본에서 ' + cut1 + ' 센티미터를 쓰고 ' + cut2 + ' 센티미터를 더 잘라 주면 몇 센티미터가 남나요?',
          inputType: 'keypad',
          unit: 'cm',
          answer: String(left),
          answerDisplay: left + ' cm (' + fmtLen(left) + ')',
          hints: [
            '먼저 ' + fmtLen(total) + '를 cm로 바꾸면 ' + total + ' cm예요.',
            '사용한 리본은 모두 ' + cut1 + ' + ' + cut2 + ' = ' + (cut1 + cut2) + ' cm예요.',
            '남은 리본: ' + total + ' − ' + (cut1 + cut2) + ' = ' + left + ' cm예요!'
          ],
          explanation: fmtLen(total) + ' = ' + total + ' cm이고, 쓴 길이는 ' + cut1 + ' + ' + cut2 + ' = ' + (cut1 + cut2) + ' cm이므로 남은 길이는 ' + total + ' − ' + (cut1 + cut2) + ' = ' + left + ' cm입니다.',
          parentTip: '‘전체 길이 − (쓴 길이의 합)’으로 식을 2단계로 정리하게 도와주세요.'
        };
      }
    },
    {
      id: 'u3_lv3_broken_ruler_cmp',
      lessonIds: ['2-2-u3-l2', '2-2-u3-l6'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const s1 = rng.int(2, 5);
        const len1 = rng.int(6, 11);
        const e1 = s1 + len1;
        const s2 = rng.int(3, 6);
        const diff = rng.int(2, 5);
        const len2 = len1 + diff;
        const e2 = s2 + len2;
        return {
          fp: 'u3_brcmp_' + s1 + '_' + len1 + '_' + s2 + '_' + len2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l2',
          sourceTag: '응용 · 자로 재기',
          prompt: '빨간 막대는 자의 눈금 <b>' + s1 + ' cm</b>에서 <b>' + e1 + ' cm</b>까지, 파란 막대는 자의 눈금 <b>' + s2 + ' cm</b>에서 <b>' + e2 + ' cm</b>까지 놓여 있습니다. 파란 막대는 빨간 막대보다 몇 cm 더 긴가요?',
          speechText: '눈금 ' + s1 + '에서 ' + e1 + '까지인 빨간 막대와 눈금 ' + s2 + '에서 ' + e2 + '까지인 파란 막대의 길이 차이는 몇 센티미터인가요?',
          inputType: 'keypad',
          unit: 'cm',
          answer: String(diff),
          answerDisplay: diff + ' cm',
          hints: [
            '빨간 막대의 길이 = ' + e1 + ' − ' + s1 + ' = ' + len1 + ' cm예요.',
            '파란 막대의 길이 = ' + e2 + ' − ' + s2 + ' = ' + len2 + ' cm예요.',
            '두 막대의 차는 ' + len2 + ' − ' + len1 + ' = ' + diff + ' cm예요!'
          ],
          explanation: '빨간 막대: ' + e1 + ' − ' + s1 + ' = ' + len1 + ' cm, 파란 막대: ' + e2 + ' − ' + s2 + ' = ' + len2 + ' cm이므로 파란 막대가 ' + len2 + ' − ' + len1 + ' = ' + diff + ' cm 더 깁니다.',
          parentTip: '각 막대의 실제 길이를 먼저 따로 구한 뒤 빼야 실수하지 않습니다.'
        };
      }
    },
    {
      id: 'u3_lv3_estimate_diff',
      lessonIds: ['2-2-u3-l5', '2-2-u3-l1'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const n1 = rng.pick(NAMES);
        let n2 = rng.pick(NAMES);
        while (n2 === n1) n2 = rng.pick(NAMES);
        const real = rng.int(13, 18) * 10; // 130~180 cm
        const d1 = rng.pick([10, 15, 20]);
        const d2 = rng.pick([25, 30, 35]);
        const g1 = real + (rng.bool() ? d1 : -d1);
        const g2 = real + (rng.bool() ? d2 : -d2);
        return {
          fp: 'u3_estd_' + real + '_' + g1 + '_' + g2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l5',
          sourceTag: '응용 · 어림 비교',
          prompt: '책장의 높이를 어림하였더니 ' + ko.w(n1, '은/는') + ' <b>' + fmtLen(g1) + '</b>, ' + ko.w(n2, '은/는') + ' <b>' + fmtLen(g2) + '</b>라고 하였습니다. 실제 책장의 높이가 <b>' + fmtLen(real) + '</b>일 때, 더 정확하게 어림한 친구의 어림값은 실제 높이와 몇 cm 차이인가요?',
          speechText: '실제 높이가 ' + fmtLen(real) + '일 때 더 가깝게 어림한 친구의 차이는 몇 센티미터인가요?',
          inputType: 'keypad',
          unit: 'cm',
          answer: String(d1),
          answerDisplay: d1 + ' cm (' + n1 + ')',
          hints: [
            '모두 cm로 바꾸면 실제 높이는 ' + real + ' cm, ' + n1 + ' ' + g1 + ' cm, ' + n2 + ' ' + g2 + ' cm예요.',
            n1 + '의 차이는 ' + d1 + ' cm, ' + n2 + '의 차이는 ' + d2 + ' cm예요.',
            '더 정확하게 어림한 ' + ko.w(n1, '은/는') + ' 실제 높이와 ' + d1 + ' cm 차이예요!'
          ],
          explanation: n1 + '의 차이는 ' + d1 + ' cm, ' + n2 + '의 차이는 ' + d2 + ' cm이므로 더 가깝게 어림한 ' + n1 + '의 차이는 ' + d1 + ' cm입니다.',
          parentTip: '‘더 가깝게 어림했다 = 실제 길이와의 차가 더 작다’는 개념을 함께 확인해 주세요.'
        };
      }
    },
    {
      id: 'u3_lv3_unit_convert_word',
      lessonIds: ['2-2-u3-l1', '2-2-u3-l3', '2-2-u3-l5'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const stepLen = rng.pick([40, 50, 60]);
        const steps = rng.int(3, 6);
        const total = stepLen * steps;
        const targetM = Math.ceil(total / 100);
        const more = targetM * 100 - total;
        if (more === 0) return null;
        return {
          fp: 'u3_step_' + stepLen + '_' + steps,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          sourceTag: '응용 · 길이 변환',
          prompt: '한 걸음의 길이가 <b>' + stepLen + ' cm</b>인 로봇이 앞으로 <b>' + steps + '걸음</b> 걸었습니다. 로봇이 <b>' + targetM + ' m</b>를 채우려면 몇 cm를 더 걸어야 할까요?',
          speechText: '한 걸음이 ' + stepLen + ' 센티미터인 로봇이 ' + steps + '걸음 걸었을 때 ' + targetM + ' 미터까지 몇 센티미터가 남았나요?',
          inputType: 'keypad',
          unit: 'cm',
          answer: String(more),
          answerDisplay: more + ' cm',
          hints: [
            '로봇이 걸은 길이는 ' + stepLen + ' cm를 ' + steps + '번 더한 ' + total + ' cm예요.',
            targetM + ' m = ' + (targetM * 100) + ' cm예요.',
            (targetM * 100) + ' − ' + total + ' = ' + more + ' cm를 더 걸어야 해요!'
          ],
          explanation: '걸은 길이는 ' + total + ' cm이고 ' + targetM + ' m = ' + (targetM * 100) + ' cm이므로 ' + (targetM * 100) + ' − ' + total + ' = ' + more + ' cm 더 걸어야 합니다.',
          parentTip: 'm를 cm로 바꾼 뒤 남은 길이를 빼는 2단계 사고력을 길러 줍니다.'
        };
      }
    },

    /* ======================== LV.4 ★심화문제 (6종) ======================== */
    {
      id: 'u3_lv4_tape_overlap_total',
      lessonIds: ['2-2-u3-l3', '2-2-u3-l6', '2-2-u3-l4'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const a = rng.int(6, 14) * 10;
        const b = rng.int(5, 13) * 10;
        const ov = rng.pick([10, 15, 20, 25]);
        const ans = a + b - ov;
        return {
          fp: 'u3_ovtot_' + a + '_' + b + '_' + ov,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l6',
          sourceTag: '★심화 · 겹친 테이프',
          prompt: '길이가 <b>' + a + ' cm</b>인 분홍 테이프와 <b>' + b + ' cm</b>인 파란 테이프를 <b>' + ov + ' cm</b>만큼 겹쳐서 이어 붙였습니다. 이어 붙인 전체 길이는 몇 cm인가요?',
          speechText: a + ' 센티미터와 ' + b + ' 센티미터 테이프를 ' + ov + ' 센티미터 겹쳐 붙이면 전체 길이는 몇 센티미터인가요?',
          visual: {
            type: 'tape-overlap',
            mode: 'overlap',
            labelA: a + ' cm',
            labelB: b + ' cm',
            labelOverlap: ov + ' cm',
            totalLabel: '전체 길이 = ? cm'
          },
          inputType: 'keypad',
          unit: 'cm',
          answer: String(ans),
          answerDisplay: ans + ' cm (' + fmtLen(ans) + ')',
          hints: [
            '겹치지 않고 이어 붙였다면 ' + a + ' + ' + b + ' = ' + (a + b) + ' cm예요.',
            ov + ' cm만큼 겹쳤으므로 겹친 길이를 한 번 빼야 해요!',
            (a + b) + ' − ' + ov + ' = ' + ans + ' cm예요!'
          ],
          explanation: '전체 길이 = (' + a + ' + ' + b + ') − ' + ov + ' = ' + (a + b) + ' − ' + ov + ' = ' + ans + ' cm입니다.',
          parentTip: '실제 색종이 띠 두 개를 겹쳐 보며 겹친 부분이 한 번 빠져야 함을 눈으로 보여 주세요!'
        };
      }
    },
    {
      id: 'u3_lv4_tape_find_overlap',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l6', '2-2-u3-l3'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const a = rng.int(7, 13) * 10;
        const b = rng.int(6, 12) * 10;
        const ov = rng.pick([8, 12, 15, 18, 20, 25]);
        const total = a + b - ov;
        return {
          fp: 'u3_ovfind_' + a + '_' + b + '_' + ov,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l6',
          sourceTag: '★심화 · 겹친 부분 역산',
          prompt: '<b>' + a + ' cm</b>와 <b>' + b + ' cm</b>짜리 두 색테이프를 조금 겹쳐서 이어 붙였더니 전체 길이가 <b>' + total + ' cm</b>가 되었습니다. 겹친 부분의 길이는 몇 cm인가요?',
          speechText: a + ' 센티미터와 ' + b + ' 센티미터 테이프를 겹쳐 붙여 전체가 ' + total + ' 센티미터가 되었다면 겹친 부분은 몇 센티미터인가요?',
          visual: {
            type: 'tape-overlap',
            mode: 'overlap',
            labelA: a + ' cm',
            labelB: b + ' cm',
            labelOverlap: '? cm',
            totalLabel: '전체 ' + total + ' cm'
          },
          inputType: 'keypad',
          unit: 'cm',
          answer: String(ov),
          answerDisplay: ov + ' cm',
          hints: [
            '겹치지 않았을 때의 전체 길이는 ' + a + ' + ' + b + ' = ' + (a + b) + ' cm예요.',
            '실제 전체 길이(' + total + ' cm)보다 얼마나 줄어들었는지 구해 보세요.',
            (a + b) + ' − ' + total + ' = ' + ov + ' cm만큼 겹쳤어요!'
          ],
          explanation: '겹치지 않은 합은 ' + a + ' + ' + b + ' = ' + (a + b) + ' cm이므로 겹친 길이는 ' + (a + b) + ' − ' + total + ' = ' + ov + ' cm입니다.',
          parentTip: '‘겹친 만큼 짧아진다’는 원리를 이해하면 겹친 길이 역산도 자연스럽게 풀 수 있습니다.'
        };
      }
    },
    {
      id: 'u3_lv4_three_tapes_overlap',
      lessonIds: ['2-2-u3-l3', '2-2-u3-l6'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const each = rng.pick([30, 40, 50, 60]);
        const ov = rng.pick([5, 8, 10]);
        const ans = each * 3 - ov * 2;
        return {
          fp: 'u3_3ov_' + each + '_' + ov,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l6',
          sourceTag: '★심화 · 세 장 겹치기',
          prompt: '길이가 모두 <b>' + each + ' cm</b>인 똑같은 색테이프 <b>3장</b>을 그림처럼 한 줄로 이어 붙였습니다. 겹친 부분이 각각 <b>' + ov + ' cm</b>일 때, 이어 붙인 전체 길이는 몇 cm인가요?',
          speechText: each + ' 센티미터 테이프 세 장을 각각 ' + ov + ' 센티미터씩 겹쳐 붙이면 전체 길이는 몇 센티미터인가요?',
          inputType: 'keypad',
          unit: 'cm',
          answer: String(ans),
          answerDisplay: ans + ' cm (' + fmtLen(ans) + ')',
          hints: [
            '테이프 3장의 원래 길이 합은 ' + each + ' + ' + each + ' + ' + each + ' = ' + (each * 3) + ' cm예요.',
            '테이프 3장을 한 줄로 이어 붙이면 겹치는 곳은 모두 2군데예요!',
            '겹친 길이 ' + (ov * 2) + ' cm를 빼면 ' + (each * 3) + ' − ' + (ov * 2) + ' = ' + ans + ' cm예요!'
          ],
          explanation: '3장의 합은 ' + (each * 3) + ' cm이고, 겹치는 곳이 2군데(' + ov + ' + ' + ov + ' = ' + (ov * 2) + ' cm)이므로 ' + (each * 3) + ' − ' + (ov * 2) + ' = ' + ans + ' cm입니다.',
          parentTip: '‘테이프 3장 → 겹치는 곳은 3곳이 아니라 2곳!’임을 손가락 3개를 나란히 대며 확인해 보세요.'
        };
      }
    },
    {
      id: 'u3_lv4_three_compare_chain',
      lessonIds: ['2-2-u3-l1', '2-2-u3-l4', '2-2-u3-l6'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const a = rng.int(12, 18) * 10; // 120~180 cm
        const d1 = rng.pick([15, 20, 25, 30]);
        const d2 = rng.pick([10, 20, 35, 40]);
        const b = a + d1;
        const c = b - d2;
        return {
          fp: 'u3_chain_' + a + '_' + d1 + '_' + d2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          sourceTag: '★심화 · 세 길이 추론',
          prompt: '세 줄넘기 ㉠, ㉡, ㉢의 길이에 대한 설명을 보고, <b>㉢의 길이</b>는 몇 cm인지 구해 보세요.',
          speechText: '세 줄넘기 기억, 니은, 디귿의 조건을 보고 디귿의 길이는 몇 센티미터인지 구해 보세요.',
          visual: {
            type: 'clue-box',
            title: '세 줄넘기의 길이 단서',
            clues: [
              '㉠의 길이는 <b>' + fmtLen(a) + '</b>입니다.',
              '㉡은 ㉠보다 <b>' + d1 + ' cm</b> 더 깁니다.',
              '㉢은 ㉡보다 <b>' + d2 + ' cm</b> 더 짧습니다.'
            ]
          },
          inputType: 'keypad',
          unit: 'cm',
          answer: String(c),
          answerDisplay: c + ' cm (' + fmtLen(c) + ')',
          hints: [
            '먼저 ㉠을 cm로 바꾸면 ' + a + ' cm예요.',
            '㉡ = ' + a + ' + ' + d1 + ' = ' + b + ' cm예요.',
            '㉢ = ' + b + ' − ' + d2 + ' = ' + c + ' cm예요!'
          ],
          explanation: '㉠ = ' + a + ' cm → ㉡ = ' + a + ' + ' + d1 + ' = ' + b + ' cm → ㉢ = ' + b + ' − ' + d2 + ' = ' + c + ' cm입니다.',
          parentTip: '조건이 여러 개일 때는 ㉠ → ㉡ → ㉢ 순서로 값을 메모하며 푸는 연습이 최고입니다.'
        };
      }
    },
    {
      id: 'u3_lv4_ruler_double_measure',
      lessonIds: ['2-2-u3-l2', '2-2-u3-l5'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const rulerLen = rng.pick([20, 30]);
        const times = rng.int(3, 5);
        const extra = rng.int(4, rulerLen - 4);
        const total = rulerLen * times + extra;
        return {
          fp: 'u3_rmeas_' + rulerLen + '_' + times + '_' + extra,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l2',
          sourceTag: '★심화 · 자로 여러 번 재기',
          prompt: '길이가 <b>' + rulerLen + ' cm</b>인 자로 책상의 가로 길이를 재었더니 자로 꼭 <b>' + times + '번</b> 재고 <b>' + extra + ' cm</b>가 남았습니다. 책상의 가로 길이는 모두 몇 cm인가요?',
          speechText: rulerLen + ' 센티미터 자로 ' + times + '번 재고 ' + extra + ' 센티미터가 남았다면 전체 길이는 몇 센티미터인가요?',
          inputType: 'keypad',
          unit: 'cm',
          answer: String(total),
          answerDisplay: total + ' cm (' + fmtLen(total) + ')',
          hints: [
            rulerLen + ' cm 자를 ' + times + '번 이어서 잰 길이를 먼저 구해요.',
            rulerLen + ' cm가 ' + times + '번이면 ' + (rulerLen * times) + ' cm예요.',
            '남은 ' + extra + ' cm를 더하면 ' + (rulerLen * times) + ' + ' + extra + ' = ' + total + ' cm예요!'
          ],
          explanation: rulerLen + ' cm를 ' + times + '번 재면 ' + (rulerLen * times) + ' cm이고, 남은 ' + extra + ' cm를 더하면 ' + total + ' cm(' + fmtLen(total) + ')입니다.',
          parentTip: '짧은 자로 긴 물건을 잴 때 겹치지 않게 표시하고 이어 재는 실제 활동과 연결해 보세요.'
        };
      }
    },
    {
      id: 'u3_lv4_span_estimate',
      lessonIds: ['2-2-u3-l5', '2-2-u3-l6'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const span = rng.pick([12, 14, 15, 16]);
        const count = rng.int(4, 7);
        const total = span * count;
        const target = rng.pick([100, 120]);
        const ans = total;
        return {
          fp: 'u3_span_' + span + '_' + count,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l5',
          sourceTag: '★심화 · 한 뼘 어림 계산',
          prompt: name + '의 한 뼘 길이는 약 <b>' + span + ' cm</b>입니다. ' + ko.w(name, '이/가') + ' 책꽂이의 가로 길이를 한 뼘으로 재었더니 꼭 <b>' + count + '뼘</b>이었습니다. 책꽂이의 가로 길이는 약 몇 cm일까요?',
          speechText: '한 뼘이 약 ' + span + ' 센티미터일 때 ' + count + '뼘이면 약 몇 센티미터일까요?',
          inputType: 'keypad',
          unit: 'cm',
          answer: String(ans),
          answerDisplay: '약 ' + ans + ' cm',
          hints: [
            '1뼘이 약 ' + span + ' cm이므로 ' + span + ' cm를 ' + count + '번 더해요.',
            '2뼘이면 ' + (span * 2) + ' cm, 4뼘이면 ' + (span * 4) + ' cm예요.',
            span + ' cm를 ' + count + '번 더하면 ' + ans + ' cm예요!'
          ],
          explanation: span + ' cm씩 ' + count + '번 더하면 ' + ans + ' cm이므로 책꽂이의 가로 길이는 약 ' + ans + ' cm입니다.',
          parentTip: '아이의 실제 한 뼘 길이를 자로 재어 보고 책상 길이를 몇 뼘인지 어림해 보는 놀이가 효과적입니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-2-u3', templates);
})(window);
