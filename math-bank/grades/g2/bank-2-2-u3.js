/* =========================================================
   grades/g2/bank-2-2-u3.js · 2학년 2학기 3단원 [길이 재기] 문제은행
   - 2022 개정 동아출판 2-2 교과서(62~79쪽) & 수학익힘(39~52쪽) 100% 준수
   - 7개 전 차시 × 4단계(개념·유형·응용·심화) 완전 커버 · 36종 파라미터 템플릿
   - 선행 금지: mm, km, 소수(1.5 m 등) 절대 금지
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
    /* ======================== LV.1 개념문제 (9종) ======================== */
    {
      id: 'u3_lv1_m_to_cm',
      lessonIds: ['2-2-u3-l1', '2-2-u3-l7'],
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
          visual: { type: 'formula-card', html: '<b>' + textLen + ' =</b> <span class="inline-blank"></span> <b>cm</b>' },
          inputType: 'keypad',
          answerUnit: 'cm',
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
      lessonIds: ['2-2-u3-l1', '2-2-u3-l7'],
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
      lessonIds: ['2-2-u3-l2', '2-2-u3-l7'],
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
          visual: {
            type: 'ruler-measure',
            minVal: 0, maxVal: 12, step: 1,
            startVal: 0, endVal: len,
            objShape: obj.shape, objColor: obj.col, objStroke: obj.st, objLabel: obj.name
          },
          inputType: 'keypad',
          answerUnit: 'cm',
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
      id: 'u3_lv1_ruler_choice_tool',
      lessonIds: ['2-2-u3-l2'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const mode = rng.int(0, 1);
        if (mode === 0) {
          const targets = ['양팔을 벌린 길이', '수납장의 가로 길이', '교실 칠판의 가로 길이', '긴 소파의 길이'];
          const t = rng.pick(targets);
          const ans = '긴 줄자 (200 cm)';
          return {
            fp: 'u3_tool_' + t.slice(0, 5),
            lessonId: (ctx && ctx.lessonId) || '2-2-u3-l2',
            sourceTag: '익힘 42쪽 개념',
            prompt: '<b>' + t + '</b>처럼 1 m보다 긴 길이를 한 번에 재기에 가장 편리한 자는 어느 것인가요?',
            inputType: 'choice',
            choices: uniqueChoices(rng, ans, ['15 cm 짧은 자', '20 cm 삼각자', '30 cm 플라스틱 자']),
            answer: ans,
            answerDisplay: ans,
            hints: [
              t + '는 1 m(100 cm)보다 길어요.',
              '짧은 자로 여러 번 이어 재는 것보다 길게 펼쳐지는 자가 훨씬 편리해요.',
              '따라서 ' + ans + '가 가장 편리해요!'
            ],
            explanation: '1 m보다 긴 물건은 긴 줄자로 재면 한 번에 정확하고 편리하게 잴 수 있습니다.',
            parentTip: '익힘 42쪽 1번 유형입니다. 물건의 길이에 따라 알맞은 도구를 고르는 감각을 익혀 주세요.'
          };
        }
        const ans = '물건의 한쪽 끝을 줄자의 눈금 0에 맞추지 않았기 때문입니다.';
        return {
          fp: 'u3_tool_err_zero',
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l2',
          sourceTag: '익힘 43쪽 개념',
          prompt: '책상의 길이를 줄자로 쟀는데 책상 끝이 줄자의 눈금 2에 놓여 있었습니다. 이 상태로 끝 눈금만 읽으면 틀리는 까닭은 무엇인가요?',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '줄자가 너무 길기 때문입니다.',
            '1 m는 100 cm이기 때문입니다.',
            '책상은 m 단위로만 재야 하기 때문입니다.'
          ]),
          answer: ans,
          answerDisplay: '눈금 0에 맞추지 않았기 때문',
          hints: [
            '자의 끝 눈금이 그대로 길이가 되려면 시작점이 어디에 있어야 할까요?',
            '물건의 한쪽 끝을 반드시 눈금 0에 맞추어 재어야 해요!',
            '눈금 0에 맞추지 않고 끝 눈금만 읽으면 실제보다 더 길게 읽게 돼요.'
          ],
          explanation: '자로 길이를 잴 때는 물건의 한쪽 끝을 자의 눈금 0에 맞추고 다른 쪽 끝의 눈금을 읽어야 합니다.',
          parentTip: '익힘 43쪽 4번 의사소통 문항입니다. 줄자 사용 시 ‘눈금 0 맞추기’ 원칙을 말로 설명하게 해 보세요.'
        };
      }
    },
    {
      id: 'u3_lv1_add_nocarry',
      lessonIds: ['2-2-u3-l3', '2-2-u3-l7'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const m1 = rng.int(1, 5);
        const m2 = rng.int(1, 5);
        const cm1 = rng.int(1, 4) * 10 + rng.pick([0, 3, 5]);
        const cm2 = rng.int(1, 4) * 10 + rng.pick([0, 2, 4]);
        const ansM = m1 + m2;
        const ansCm = cm1 + cm2;
        const ans = ansM + ' m ' + ansCm + ' cm';
        return {
          fp: 'u3_add1_' + m1 + '_' + cm1 + '_' + m2 + '_' + cm2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l3',
          sourceTag: '교과서 개념',
          prompt: '두 길이의 합을 구해 보세요.',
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
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const m2 = rng.int(1, 4);
        const m1 = m2 + rng.int(1, 5);
        const cm2 = rng.int(1, 4) * 10 + rng.pick([0, 2, 4]);
        const cm1 = cm2 + rng.int(1, 5) * 10 + rng.pick([0, 1, 3]);
        const ansM = m1 - m2;
        const ansCm = cm1 - cm2;
        const ans = ansM + ' m ' + ansCm + ' cm';
        return {
          fp: 'u3_sub1_' + m1 + '_' + cm1 + '_' + m2 + '_' + cm2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l4',
          sourceTag: '교과서 개념',
          prompt: '두 길이의 차를 구해 보세요.',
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
          parentTip: '익힘 46~47쪽 기본 차 계산을 먼저 확실히 익힌 뒤 받아내림 응용으로 넘어갑니다.'
        };
      }
    },
    {
      id: 'u3_lv1_unit_pick',
      lessonIds: ['2-2-u3-l1', '2-2-u3-l5'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const items = [
          { text: '칠판 긴 쪽의 길이는 약 3', ans: '3 m', wrong: ['3 cm', '30 m', '300 m'], tip: '칠판은 어른 양팔을 여러 번 벌린 길이이므로 m가 알맞아요.', exp: '칠판은 어른 양팔을 여러 번 벌린 길이이므로 3 m가 알맞습니다.' },
          { text: '교실 문의 높이는 약 200', ans: '200 cm', wrong: ['200 m', '20 cm', '2 cm'], tip: '2 m = 200 cm이므로 숫자가 200일 때는 cm를 써야 해요!', exp: '2 m = 200 cm이므로 숫자가 200일 때는 200 cm가 알맞습니다.' },
          { text: '필통의 길이는 약 15', ans: '15 cm', wrong: ['15 m', '150 m', '5 m'], tip: '필통은 손에 들고 다니는 작은 물건이므로 cm가 알맞아요.', exp: '필통은 손에 들고 다니는 작은 물건이므로 15 cm가 알맞습니다.' },
          { text: '교실 짧은 쪽의 길이는 약 7', ans: '7 m', wrong: ['7 cm', '70 m', '700 m'], tip: '교실의 폭은 1 m가 여러 번 들어가므로 약 7 m가 알맞아요.', exp: '교실의 폭은 1 m가 여러 번 들어가므로 약 7 m가 알맞습니다.' },
          { text: '새 연필 한 자루의 길이는 약 18', ans: '18 cm', wrong: ['18 m', '180 m', '2 m'], tip: '연필은 손에 쥐는 작은 물건이므로 cm가 알맞아요.', exp: '연필은 손에 쥐는 작은 물건이므로 18 cm가 알맞습니다.' },
          { text: '버스 한 대의 길이는 약 10', ans: '10 m', wrong: ['10 cm', '100 m', '1 cm'], tip: '버스는 교실 한 칸보다 긴 약 10 m예요.', exp: '버스는 교실 한 칸보다 길어서 약 10 m가 알맞습니다.' }
        ];
        const it = rng.pick(items);
        return {
          fp: 'u3_unit_' + it.text.slice(0, 9),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          sourceTag: '익힘 41쪽 개념',
          prompt: '문장에 어울리는 길이를 고르세요.<br><span class="prompt-hi">' + it.text + ' ( &nbsp;&nbsp;&nbsp; ) 입니다.</span>',
          inputType: 'choice',
          choices: uniqueChoices(rng, it.ans, it.wrong),
          answer: it.ans,
          answerDisplay: it.ans,
          hints: [
            '1 m는 100 cm와 같아요.',
            it.tip,
            '가장 알맞은 길이는 ' + it.ans + '예요!'
          ],
          explanation: it.exp,
          parentTip: '익힘 41쪽 4번의 ‘교실 문 높이 약 200 cm’처럼 숫자 크기에 따라 cm와 m를 구분하게 해 주세요.'
        };
      }
    },
    {
      id: 'u3_lv1_est_body_1m',
      lessonIds: ['2-2-u3-l5'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const cases = [
          { body: '양팔을 벌린 길이', obj: '소파', times: rng.int(2, 4) },
          { body: '두 걸음의 길이', obj: '시소', times: rng.int(3, 5) },
          { body: '양팔을 벌린 길이', obj: '교실 칠판', times: rng.int(3, 5) },
          { body: '두 걸음의 길이', obj: '화단 가로', times: rng.int(4, 6) }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u3_ebody_' + sc.obj + '_' + sc.times,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l5',
          sourceTag: '익힘 48쪽 개념',
          prompt: name + '의 <b>' + sc.body + '</b>가 약 <b>1 m</b>입니다. ' + sc.obj + '의 길이가 ' + sc.body + '의 약 <b>' + sc.times + '배</b>라면, ' + sc.obj + '의 길이는 약 몇 m인가요?',
          inputType: 'keypad',
          answerUnit: 'm',
          answer: String(sc.times),
          answerDisplay: '약 ' + sc.times + ' m',
          hints: [
            '기준 길이가 약 1 m예요.',
            '약 1 m가 ' + sc.times + '번 들어가므로 1 m의 ' + sc.times + '배예요.',
            '따라서 약 ' + sc.times + ' m예요!'
          ],
          explanation: '약 1 m의 ' + sc.times + '배이므로 ' + sc.obj + '의 길이는 약 ' + sc.times + ' m입니다.',
          parentTip: '익힘 48쪽 1~2번 유형입니다. 아이 몸에서 약 1 m가 되는 부분(양팔, 두 걸음)을 직접 재어 보세요.'
        };
      }
    },
    {
      id: 'u3_lv1_est_tape_1m',
      lessonIds: ['2-2-u3-l6'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const mode = rng.int(0, 1);
        if (mode === 0) {
          const times = rng.int(4, 8);
          return {
            fp: 'u3_etape_' + times,
            lessonId: (ctx && ctx.lessonId) || '2-2-u3-l6',
            sourceTag: '익힘 50쪽 개념',
            prompt: '길이가 <b>1 m</b>인 색 테이프로 긴 줄의 길이를 어림하였더니 색 테이프가 약 <b>' + times + '번</b> 들어갔습니다. 긴 줄의 길이는 약 몇 m일까요?',
            inputType: 'keypad',
            answerUnit: 'm',
            answer: String(times),
            answerDisplay: '약 ' + times + ' m',
            hints: [
              '1 m 색 테이프를 기준으로 어림했어요.',
              '1 m의 ' + times + '배 정도이므로 약 ' + times + ' m예요!'
            ],
            explanation: '길이가 1 m인 색 테이프의 약 ' + times + '배이므로 긴 줄의 길이는 약 ' + times + ' m입니다.',
            parentTip: '익힘 50쪽 1번 유형입니다. 1 m 기준 테이프를 눈대중으로 이어 붙여 어림하는 감각을 기릅니다.'
          };
        }
        const pairs = [
          { obj: '야구 방망이의 길이', ans: '약 1 m', wrong: ['약 2 m', '약 10 m', '약 50 m'] },
          { obj: '방문의 높이', ans: '약 2 m', wrong: ['약 1 m', '약 10 m', '약 50 m'] },
          { obj: '버스의 길이', ans: '약 10 m', wrong: ['약 1 m', '약 2 m', '약 50 m'] }
        ];
        const p = rng.pick(pairs);
        return {
          fp: 'u3_etape_ref_' + p.obj.slice(0, 4),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l6',
          sourceTag: '익힘 50쪽 개념',
          prompt: '<b>' + p.obj + '</b>로 가장 알맞은 어림 길이를 고르세요.',
          inputType: 'choice',
          choices: uniqueChoices(rng, p.ans, p.wrong),
          answer: p.ans,
          answerDisplay: p.ans,
          hints: [
            '야구 방망이는 약 1 m, 방문 높이는 약 2 m, 버스는 약 10 m예요.',
            p.obj + '는 ' + p.ans + '가 가장 알맞아요!'
          ],
          explanation: p.obj + '는 ' + p.ans + ' 정도입니다.',
          parentTip: '익힘 50쪽 2번의 대표 기준 물건(야구 방망이 1 m, 방문 2 m, 버스 10 m)을 함께 익혀 두세요.'
        };
      }
    },

    /* ======================== LV.2 유형문제 (10종) ======================== */
    {
      id: 'u3_lv2_compare_len',
      lessonIds: ['2-2-u3-l1', '2-2-u3-l4', '2-2-u3-l7'],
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
      id: 'u3_lv2_card_longest_len',
      lessonIds: ['2-2-u3-l1', '2-2-u3-l7'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const pool = rng.shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
        const sortedDesc = pool.slice().sort(function (a, b) { return b - a; });
        const askLongest = rng.bool();
        const best = askLongest ? sortedDesc : sortedDesc.slice().reverse();
        const ans = best[0] + ' m ' + best[1] + best[2] + ' cm';
        const d1 = best[0] + ' m ' + best[2] + best[1] + ' cm';
        const d2 = best[1] + ' m ' + best[0] + best[2] + ' cm';
        const d3 = best[2] + ' m ' + best[0] + best[1] + ' cm';
        return {
          fp: 'u3_cardlen_' + pool.join('') + '_' + (askLongest ? 'max' : 'min'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          sourceTag: '익힘 41쪽 핵심',
          prompt: '수 카드 3장 <b>[' + pool.join(', ') + ']</b>' + ko.j(pool[2], '을/를') + ' 한 번씩만 사용하여 만들 수 있는 가장 <b>' + (askLongest ? '긴' : '짧은') + '</b> 길이(□ m □□ cm)는 어느 것인가요?',
          visual: { type: 'digit-cards', cards: pool },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [d1, d2, d3]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            'm 자리가 백의 자리와 같아서 가장 큰 영향을 줘요!',
            askLongest ? '가장 긴 길이는 큰 수부터 m 자리 → cm 십의 자리 → cm 일의 자리 순서로 놓아요.' : '가장 짧은 길이는 작은 수부터 m 자리 → cm 십의 자리 → cm 일의 자리 순서로 놓아요.',
            '만들 수 있는 가장 ' + (askLongest ? '긴' : '짧은') + ' 길이는 ' + ans + '예요!'
          ],
          explanation: (askLongest ? '큰 숫자부터' : '작은 숫자부터') + ' m와 cm 자리에 차례대로 놓으면 ' + ans + '입니다.',
          parentTip: '익힘 41쪽 6번 문항입니다. 세 자리 수 크기 비교(백의 자리부터)와 정확히 같은 원리입니다.'
        };
      }
    },
    {
      id: 'u3_lv2_fix_zero_cm',
      lessonIds: ['2-2-u3-l1'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const m = rng.int(3, 9);
        const cm = rng.int(2, 9);
        const wrong = m * 10 + cm;
        const ans = m * 100 + cm;
        return {
          fp: 'u3_fix0_' + m + '_' + cm,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          sourceTag: '익힘 41쪽 핵심',
          prompt: H.withJosa(name, '은/는') + ' <b>' + m + ' m ' + cm + ' cm</b>를 <b>' + wrong + ' cm</b>라고 잘못 나타냈습니다. cm로 바르게 고쳐 쓰면 몇 cm인가요?',
          visual: { type: 'formula-card', html: '<b>' + m + ' m ' + cm + ' cm =</b> <span class="inline-blank"></span> <b>cm</b>' },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(ans),
          answerDisplay: ans + ' cm',
          hints: [
            m + ' m는 ' + (m * 100) + ' cm예요.',
            (m * 100) + ' cm에 ' + cm + ' cm를 더하면 십의 자리가 비어 있으므로 0을 써야 해요!',
            (m * 100) + ' + ' + cm + ' = ' + ans + ' cm예요!'
          ],
          explanation: m + ' m = ' + (m * 100) + ' cm이므로 ' + m + ' m ' + cm + ' cm = ' + ans + ' cm입니다.',
          parentTip: '익힘 41쪽 5번(8 m 4 cm = 84 cm 오류 고치기) 핵심 유형입니다.'
        };
      }
    },
    {
      id: 'u3_lv2_ruler_offset',
      lessonIds: ['2-2-u3-l2', '2-2-u3-l7'],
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
          visual: {
            type: 'ruler-measure',
            minVal: 0, maxVal: 13, step: 1,
            startVal: start, endVal: end,
            objShape: obj.shape, objColor: obj.col, objStroke: obj.st, objLabel: obj.name
          },
          inputType: 'keypad',
          answerUnit: 'cm',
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
          visual: {
            type: 'ruler-measure',
            minVal: 80, maxVal: 140, step: 10, subTicks: 5,
            arrowVal: val, arrowLabel: '▼',
            formatMeter: true, unitLabel: 'cm'
          },
          inputType: 'keypad',
          answerUnit: 'cm',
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
      lessonIds: ['2-2-u3-l3', '2-2-u3-l7'],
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
          visual: {
            type: 'tape-overlap',
            mode: 'concat',
            labelA: fmtLen(a),
            labelB: fmtLen(b),
            totalLabel: '전체 길이 = ? cm'
          },
          inputType: 'keypad',
          answerUnit: 'cm',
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
      id: 'u3_lv2_three_len_min_max_sum',
      lessonIds: ['2-2-u3-l3'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const m1 = rng.int(2, 3), c1 = rng.int(20, 48);
        const m2 = m1 + rng.int(1, 2), c2 = rng.int(15, 50);
        const m3 = m2 + rng.int(1, 2), c3 = rng.int(10, 45);
        const sumM = m1 + m3;
        const sumC = c1 + c3;
        const ans = fmtLen(sumM * 100 + sumC);
        const cards = rng.shuffle([
          m1 + ' m ' + c1 + ' cm',
          m2 + ' m ' + c2 + ' cm',
          m3 + ' m ' + c3 + ' cm'
        ]);
        return {
          fp: 'u3_mm3_' + m1 + '_' + c1 + '_' + m3 + '_' + c3,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l3',
          sourceTag: '익힘 45쪽 핵심',
          prompt: '세 길이 카드 중에서 <b>가장 긴 길이</b>와 <b>가장 짧은 길이</b>의 합은 얼마인가요?',
          visual: { type: 'digit-cards', cards: cards, fullWidth: true },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            fmtLen((m2 + m3) * 100 + c2 + c3),
            fmtLen((m1 + m2) * 100 + c1 + c2),
            fmtLen((sumM + 1) * 100 + sumC),
            fmtLen(sumM * 100 + Math.max(5, sumC - 10))
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '먼저 m를 비교해 가장 긴 길이(' + m3 + ' m ' + c3 + ' cm)와 가장 짧은 길이(' + m1 + ' m ' + c1 + ' cm)를 찾아요.',
            'm끼리: ' + m3 + ' + ' + m1 + ' = ' + sumM + ' m, cm끼리: ' + c3 + ' + ' + c1 + ' = ' + sumC + ' cm',
            '합은 ' + ans + '예요!'
          ],
          explanation: '가장 긴 길이는 ' + m3 + ' m ' + c3 + ' cm, 가장 짧은 길이는 ' + m1 + ' m ' + c1 + ' cm이므로 합은 ' + ans + '입니다.',
          parentTip: '익힘 45쪽 5번 문항입니다. 크기 비교 후 덧셈하는 2단계 연습에 좋습니다.'
        };
      }
    },
    {
      id: 'u3_lv2_diff_tape',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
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
          visual: {
            type: 'tape-overlap',
            mode: 'diff',
            labelA: '주황: ' + fmtLen(a),
            labelB: '파랑: ' + fmtLen(b),
            diffLabel: '차 = ? cm'
          },
          inputType: 'keypad',
          answerUnit: 'cm',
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
    {
      id: 'u3_lv2_est_over_1m_10m',
      lessonIds: ['2-2-u3-l5', '2-2-u3-l6'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const ask10m = (ctx && ctx.lessonId === '2-2-u3-l6') ? true : ((ctx && ctx.lessonId === '2-2-u3-l5') ? false : rng.bool());
        if (!ask10m) {
          const long1 = rng.pick(['교실 문의 높이', '교실 칠판 긴 쪽의 길이', '침대의 긴 쪽 길이']);
          return {
            fp: 'u3_over1m_' + long1.slice(0, 4),
            lessonId: (ctx && ctx.lessonId) || '2-2-u3-l5',
            sourceTag: '익힘 49쪽 핵심',
            prompt: '다음 중 길이가 <b>1 m보다 긴 것</b>을 고르세요.',
            inputType: 'choice',
            choices: uniqueChoices(rng, long1, ['내 운동화의 길이', '내 필통의 길이', '수학 교과서의 세로 길이']),
            answer: long1,
            answerDisplay: long1,
            hints: [
              '1 m는 100 cm로 초등 2학년 아이가 양팔을 벌린 길이쯤 돼요.',
              '운동화, 필통, 교과서는 모두 1 m보다 훨씬 짧아요.',
              '1 m보다 긴 것은 ' + ko.w(long1, '이에요/예요') + '!'
            ],
            explanation: ko.w(long1, '은/는') + ' 1 m(100 cm)보다 길고 나머지는 모두 1 m보다 짧습니다.',
            parentTip: '익힘 49쪽 3번 유형입니다. 주변 사물이 1 m보다 긴지 짧은지 분류해 보세요.'
          };
        }
        const long10 = rng.pick(['운동장 긴 쪽의 길이', '2학년 학생 20명이 양팔을 벌려 이어 선 길이', '기차 한 줄의 전체 길이']);
        return {
          fp: 'u3_over10m_' + long10.slice(0, 5),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l6',
          sourceTag: '익힘 51쪽 핵심',
          prompt: '다음 중 길이가 <b>10 m보다 긴 것</b>을 고르세요.',
          inputType: 'choice',
          choices: uniqueChoices(rng, long10, ['책가방 10개를 이어 놓은 길이', '교실 칠판의 가로 길이', '방문의 높이']),
          answer: long10,
          answerDisplay: long10,
          hints: [
            '책가방 1개는 약 40 cm이므로 10개를 이어 놓아도 약 4 m(400 cm)로 10 m보다 짧아요.',
            '2학년 학생 1명이 양팔을 벌린 길이는 약 1 m이므로 20명이면 약 20 m예요!',
            '10 m보다 긴 것은 ' + ko.w(long10, '이에요/예요') + '!'
          ],
          explanation: ko.w(long10, '은/는') + ' 10 m보다 길고, 나머지 보기들은 모두 10 m보다 짧습니다.',
          parentTip: '익힘 51쪽 4번 문항입니다. ‘학생 1명 양팔 ≈ 1 m → 20명 ≈ 20 m’처럼 기준의 배수로 어림하게 해 주세요.'
        };
      }
    },

    /* ======================== LV.3 응용문제 (9종) ======================== */
    {
      id: 'u3_lv3_add_carry',
      lessonIds: ['2-2-u3-l3', '2-2-u3-l7'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const m1 = rng.int(1, 3);
        const m2 = rng.int(1, 3);
        const cmPool = [50, 55, 60, 65, 70, 75, 80, 85];
        const cm1 = rng.pick(cmPool);
        const cm2 = rng.pick(cmPool.filter(function (v) { return (cm1 + v) % 100 !== 0; }));
        const sumCm = cm1 + cm2;
        const ansM = m1 + m2 + Math.floor(sumCm / 100);
        const ansCm = sumCm % 100;
        const ans = fmtLen(ansM * 100 + ansCm);
        const wrongNoCarry = fmtLen((m1 + m2) * 100 + ansCm);
        const wrongOff1 = fmtLen((ansM + 1) * 100 + ansCm);
        const wrongCm = fmtLen(ansM * 100 + ((ansCm + 10) % 100 || 15));
        const wrongCm2 = fmtLen(ansM * 100 + Math.max(5, ansCm - 10));
        return {
          fp: 'u3_addc_' + m1 + '_' + cm1 + '_' + m2 + '_' + cm2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l3',
          sourceTag: '응용 · 받아올림',
          prompt: '받아올림에 주의하여 두 길이의 합을 구해 보세요.',
          visual: { type: 'unit-vcalc', op: '+', m1: m1, cm1: cm1, m2: m2, cm2: cm2 },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [wrongNoCarry, wrongOff1, wrongCm, wrongCm2]),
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
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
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
          visual: { type: 'unit-vcalc', op: '−', m1: m1, cm1: cm1, m2: m2, cm2: cm2 },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            (ansM + 1) + ' m ' + ansCm + ' cm',
            ansM + ' m ' + Math.abs(cm2 - cm1) + ' cm',
            (ansM + 1) + ' m ' + Math.abs(cm2 - cm1) + ' cm',
            ansM + ' m ' + ((ansCm + 10) % 100) + ' cm'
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
      id: 'u3_lv3_diff_longer_pick',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const m1 = rng.int(7, 9), c1 = rng.int(40, 78);
        const m2 = rng.int(1, 3), c2 = rng.int(3, 25);
        const diffCm = (m1 - m2) * 100 + (c1 - c2);
        const ansVal = diffCm + rng.pick([12, 18, 25, 32]);
        const ans = fmtLen(ansVal);
        const d1 = fmtLen(diffCm - rng.pick([10, 15, 20]));
        const d2 = fmtLen(diffCm - rng.pick([30, 40, 50]));
        const d3 = fmtLen(diffCm);
        return {
          fp: 'u3_dlpick_' + m1 + '_' + c1 + '_' + m2 + '_' + c2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l4',
          sourceTag: '익힘 47쪽 응용',
          prompt: '길이가 <b>' + m1 + ' m ' + c1 + ' cm</b>인 막대와 <b>' + m2 + ' m ' + c2 + ' cm</b>인 막대가 있습니다. 두 막대의 <b>길이의 차보다 긴 길이</b>를 고르세요.',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: '긴 막대', value: m1 * 100 + c1, text: m1 + ' m ' + c1 + ' cm' },
              { label: '짧은 막대', value: m2 * 100 + c2, text: m2 + ' m ' + c2 + ' cm' }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: '차 = ?' }
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [d1, d2, d3]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '먼저 두 막대의 길이의 차를 구해요.',
            m1 + ' m ' + c1 + ' cm − ' + m2 + ' m ' + c2 + ' cm = ' + fmtLen(diffCm) + '예요.',
            fmtLen(diffCm) + '보다 더 긴 길이는 ' + ans + '이에요!'
          ],
          explanation: '두 막대의 길이의 차는 ' + fmtLen(diffCm) + '이므로 이보다 긴 길이는 ' + ans + '입니다.',
          parentTip: '익힘 47쪽 5번 추론 문제입니다. 차와 똑같은 길이는 ‘더 긴 길이’가 아니므로 주의하게 해 주세요.'
        };
      }
    },
    {
      id: 'u3_lv3_cut_ribbon',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const total = rng.int(2, 4) * 100;
        const cut1 = rng.int(6, 12) * 10;
        const maxCut2 = Math.min(11, Math.floor((total - cut1 - 20) / 10));
        const cut2 = rng.int(5, Math.max(5, maxCut2)) * 10;
        const left = total - cut1 - cut2;
        return {
          fp: 'u3_cut_' + total + '_' + cut1 + '_' + cut2,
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
            '남은 리본: ' + total + ' − ' + (cut1 + cut2) + ' = ' + left + ' cm예요!'
          ],
          explanation: fmtLen(total) + ' = ' + total + ' cm이고, 쓴 길이는 ' + cut1 + ' + ' + cut2 + ' = ' + (cut1 + cut2) + ' cm이므로 남은 길이는 ' + total + ' − ' + (cut1 + cut2) + ' = ' + left + ' cm입니다.',
          parentTip: '‘전체 길이 − (쓴 길이의 합)’으로 식을 2단계로 정리하게 도와주세요.'
        };
      }
    },
    {
      id: 'u3_lv3_broken_ruler_cmp',
      lessonIds: ['2-2-u3-l2', '2-2-u3-l7'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const s1 = rng.int(2, 4);
        const len1 = rng.int(4, 7);
        const e1 = s1 + len1;
        const s2 = rng.int(3, 5);
        const diff = rng.int(2, 4);
        const len2 = len1 + diff;
        const e2 = s2 + len2;
        return {
          fp: 'u3_brcmp_' + s1 + '_' + len1 + '_' + s2 + '_' + len2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l2',
          sourceTag: '응용 · 자로 재기',
          prompt: '빨간 막대는 자의 눈금 <b>' + s1 + ' cm</b>에서 <b>' + e1 + ' cm</b>까지, 파란 막대는 자의 눈금 <b>' + s2 + ' cm</b>에서 <b>' + e2 + ' cm</b>까지 놓여 있습니다. 파란 막대는 빨간 막대보다 몇 cm 더 긴가요?',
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
            '두 막대의 차는 ' + len2 + ' − ' + len1 + ' = ' + diff + ' cm예요!'
          ],
          explanation: '빨간 막대: ' + e1 + ' − ' + s1 + ' = ' + len1 + ' cm, 파란 막대: ' + e2 + ' − ' + s2 + ' = ' + len2 + ' cm이므로 파란 막대가 ' + len2 + ' − ' + len1 + ' = ' + diff + ' cm 더 깁니다.',
          parentTip: '각 막대의 실제 길이를 먼저 따로 구한 뒤 빼야 실수하지 않습니다.'
        };
      }
    },
    {
      id: 'u3_lv3_measure_count_order',
      lessonIds: ['2-2-u3-l5'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.1,
      generate: function (rng, ctx) {
        const picked = rng.shuffle(NAMES).slice(0, 3);
        const pArm = picked[0], pStep = picked[1], pSpan = picked[2];
        const obj = rng.pick(['신발장의 길이', '교실 칠판의 가로 길이', '복도 게시판의 길이']);
        const askMost = rng.bool();
        const ans = askMost
          ? (pSpan + ' → ' + pStep + ' → ' + pArm)
          : (pArm + ' → ' + pStep + ' → ' + pSpan);
        return {
          fp: 'u3_mco_' + obj.slice(0, 3) + '_' + (askMost ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l5',
          sourceTag: '익힘 49쪽 응용',
          prompt: '세 학생이 <b>' + obj + '</b>를 각자의 방법으로 재었습니다. <b>잰 횟수가 ' + (askMost ? '많은' : '적은') + ' 사람부터</b> 순서대로 바르게 쓴 것은 어느 것인가요?',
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
            '따라서 잰 횟수는 ' + pSpan + '(뼘) > ' + pStep + '(걸음) > ' + pArm + '(양팔) 순이에요!'
          ],
          explanation: askMost
            ? ('재는 단위가 짧을수록 횟수가 많아지므로 잰 횟수가 많은 순서는 ' + pSpan + '(한 뼘) → ' + pStep + '(한 걸음) → ' + pArm + '(양팔)입니다.')
            : ('재는 단위가 길수록 횟수가 적어지므로 잰 횟수가 적은 순서는 ' + pArm + '(양팔) → ' + pStep + '(한 걸음) → ' + pSpan + '(한 뼘)입니다.'),
          parentTip: '익힘 49쪽 5번 추론 문항입니다. 단위 크기와 측정 횟수가 반대로 움직인다는 점을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u3_lv3_estimate_diff',
      lessonIds: ['2-2-u3-l5', '2-2-u3-l6'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const n1 = rng.pick(NAMES);
        let n2 = rng.pick(NAMES);
        while (n2 === n1) n2 = rng.pick(NAMES);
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
          fp: 'u3_estd_' + real + '_' + g1 + '_' + g2 + '_' + (swap ? 1 : 0),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l5',
          sourceTag: '응용 · 어림 비교',
          prompt: '책장의 높이를 어림하였더니 ' + H.withJosa(p1Name, '은/는') + ' <b>' + fmtLen(p1Val) + '</b>, ' + H.withJosa(p2Name, '은/는') + ' <b>' + fmtLen(p2Val) + '</b>라고 하였습니다. 실제 책장의 높이가 <b>' + fmtLen(real) + '</b>일 때, 더 정확하게 어림한 친구의 어림값은 실제 높이와 몇 cm 차이인가요?',
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(d1),
          answerDisplay: d1 + ' cm (' + n1 + ')',
          hints: [
            '모두 cm로 바꾸면 실제 높이는 ' + real + ' cm, ' + n1 + ' ' + g1 + ' cm, ' + n2 + ' ' + g2 + ' cm예요.',
            n1 + '의 차이는 ' + d1 + ' cm, ' + n2 + '의 차이는 ' + d2 + ' cm예요.',
            '더 정확하게 어림한 ' + H.withJosa(n1, '은/는') + ' 실제 높이와 ' + d1 + ' cm 차이예요!'
          ],
          explanation: n1 + '의 차이는 ' + d1 + ' cm, ' + n2 + '의 차이는 ' + d2 + ' cm이므로 더 가깝게 어림한 ' + n1 + '의 차이는 ' + d1 + ' cm입니다.',
          parentTip: '‘더 가깝게 어림했다 = 실제 길이와의 차가 더 작다’는 개념을 함께 확인해 주세요.'
        };
      }
    },
    {
      id: 'u3_lv3_est_park_distance',
      lessonIds: ['2-2-u3-l6'],
      level: 3,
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
          fp: 'u3_park_' + swing + '_' + leftCnt + '_' + rightCnt,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l6',
          sourceTag: '익힘 51쪽 응용',
          prompt: '공원의 두 나무 사이에 그네와 울타리가 일렬로 놓여 있습니다. 단서를 보고 <b>왼쪽 나무에서 오른쪽 나무까지의 거리</b>를 어림하면 약 몇 m인가요?',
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
            '왼쪽 울타리 ' + leftCnt + '칸 = ' + fenceUnit + ' × ' + leftCnt + ' = 약 ' + leftDist + ' m예요.',
            '오른쪽 울타리 ' + rightCnt + '칸 = ' + fenceUnit + ' × ' + rightCnt + ' = 약 ' + rightDist + ' m예요.',
            '모두 더하면 ' + leftDist + ' + ' + swing + ' + ' + rightDist + ' = 약 ' + total + ' m예요!'
          ],
          explanation: '왼쪽 거리(약 ' + leftDist + ' m) + 그네(약 ' + swing + ' m) + 오른쪽 거리(약 ' + rightDist + ' m) = 약 ' + total + ' m입니다.',
          parentTip: '익힘 51쪽 5번 문제해결 문항입니다. 구간을 나누어 각각 어림한 뒤 합치는 연습을 해 주세요.'
        };
      }
    },
    {
      id: 'u3_lv3_unit_convert_word',
      lessonIds: ['2-2-u3-l1', '2-2-u3-l3', '2-2-u3-l6'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.0,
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
          fp: 'u3_step_' + stepLen + '_' + steps,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          sourceTag: '응용 · 길이 변환',
          prompt: '한 걸음의 길이가 <b>' + stepLen + ' cm</b>인 로봇이 앞으로 <b>' + steps + '걸음</b> 걸었습니다. 로봇이 <b>' + targetM + ' m</b>를 채우려면 몇 cm를 더 걸어야 할까요?',
          inputType: 'keypad',
          answerUnit: 'cm',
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

    /* ======================== LV.4 ★심화문제 (8종) ======================== */
    {
      id: 'u3_lv4_tape_overlap_total',
      lessonIds: ['2-2-u3-l3', '2-2-u3-l7', '2-2-u3-l4'],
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
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l7',
          sourceTag: '★심화 · 겹친 테이프',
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
            (a + b) + ' − ' + ov + ' = ' + ans + ' cm예요!'
          ],
          explanation: '전체 길이 = (' + a + ' + ' + b + ') − ' + ov + ' = ' + (a + b) + ' − ' + ov + ' = ' + ans + ' cm입니다.',
          parentTip: '실제 색종이 띠 두 개를 겹쳐 보며 겹친 부분이 한 번 빠져야 함을 눈으로 보여 주세요!'
        };
      }
    },
    {
      id: 'u3_lv4_tape_find_overlap',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7', '2-2-u3-l3'],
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
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l7',
          sourceTag: '★심화 · 겹친 부분 역산',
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
      lessonIds: ['2-2-u3-l3', '2-2-u3-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const each = rng.pick([30, 40, 50, 60]);
        const ov = rng.pick([5, 8, 10]);
        const ans = each * 3 - ov * 2;
        return {
          fp: 'u3_3ov_' + each + '_' + ov,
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
      lessonIds: ['2-2-u3-l1', '2-2-u3-l4', '2-2-u3-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const a = rng.int(12, 18) * 10;
        const d1 = rng.pick([15, 20, 25, 30]);
        const d2 = rng.pick([10, 20, 35, 40]);
        const b = a + d1;
        const c = b - d2;
        return {
          fp: 'u3_chain_' + a + '_' + d1 + '_' + d2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          sourceTag: '★심화 · 세 길이 추론',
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
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(total),
          answerDisplay: total + ' cm' + (total >= 100 ? ' (' + fmtLen(total) + ')' : ''),
          hints: [
            rulerLen + ' cm 자를 ' + times + '번 이어서 잰 길이를 먼저 구해요.',
            rulerLen + ' cm가 ' + times + '번이면 ' + (rulerLen * times) + ' cm예요.',
            '남은 ' + extra + ' cm를 더하면 ' + (rulerLen * times) + ' + ' + extra + ' = ' + total + ' cm예요!'
          ],
          explanation: rulerLen + ' cm를 ' + times + '번 재면 ' + (rulerLen * times) + ' cm이고, 남은 ' + extra + ' cm를 더하면 ' + total + ' cm' + (total >= 100 ? '(' + fmtLen(total) + ')' : '') + '입니다.',
          parentTip: '짧은 자로 긴 물건을 잴 때 겹치지 않게 표시하고 이어 재는 실제 활동과 연결해 보세요.'
        };
      }
    },
    {
      id: 'u3_lv4_span_estimate',
      lessonIds: ['2-2-u3-l5', '2-2-u3-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const span = rng.pick([10, 12, 15]);
        const count = rng.int(3, 5);
        const total = span * count;
        return {
          fp: 'u3_span_' + span + '_' + count,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l5',
          sourceTag: '★심화 · 한 뼘 어림 계산',
          prompt: name + '의 한 뼘 길이는 약 <b>' + span + ' cm</b>입니다. ' + H.withJosa(name, '이/가') + ' 책꽂이의 가로 길이를 한 뼘으로 재었더니 꼭 <b>' + count + '뼘</b>이었습니다. 책꽂이의 가로 길이는 약 몇 cm일까요?',
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(total),
          answerDisplay: '약 ' + total + ' cm',
          hints: [
            '1뼘이 약 ' + span + ' cm이므로 ' + span + ' cm를 ' + count + '번 더해요.',
            '2뼘이면 ' + (span * 2) + ' cm, 3뼘이면 ' + (span * 3) + ' cm예요.',
            span + ' cm를 ' + count + '번 더하면 ' + total + ' cm예요!'
          ],
          explanation: span + ' cm씩 ' + count + '번 더하면 ' + total + ' cm이므로 책꽂이의 가로 길이는 약 ' + total + ' cm입니다.',
          parentTip: '아이의 실제 한 뼘 길이를 자로 재어 보고 책상 길이를 몇 뼘인지 어림해 보는 놀이가 효과적입니다.'
        };
      }
    },
    {
      id: 'u3_lv4_lineup_total_two_ways',
      lessonIds: ['2-2-u3-l2', '2-2-u3-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const wM = rng.int(2, 4), wC = rng.int(45, 85);
        const hM = rng.int(1, wM - 1), hC = rng.int(15, 40);
        const diff = (wM - hM) * 100 + (wC - hC);
        const ans = fmtLen(diff);
        return {
          fp: 'u3_hwdiff_' + wM + '_' + wC + '_' + hM + '_' + hC,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l7',
          sourceTag: '익힘 52쪽 심화',
          prompt: '돗자리의 가로는 <b>' + wM + ' m ' + wC + ' cm</b>이고, 세로는 <b>' + (hM * 100 + hC) + ' cm</b>입니다. 가로는 세로보다 얼마나 더 긴가요?',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            fmtLen(diff + 100),
            fmtLen(Math.max(10, diff - 10)),
            fmtLen(diff + 10)
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '먼저 세로 ' + (hM * 100 + hC) + ' cm를 m와 cm로 바꾸면 ' + hM + ' m ' + hC + ' cm예요.',
            'm끼리: ' + wM + ' − ' + hM + ' = ' + (wM - hM) + ' m, cm끼리: ' + wC + ' − ' + hC + ' = ' + (wC - hC) + ' cm',
            '가로가 ' + ans + ' 더 길어요!'
          ],
          explanation: (hM * 100 + hC) + ' cm = ' + hM + ' m ' + hC + ' cm이므로 ' + wM + ' m ' + wC + ' cm − ' + hM + ' m ' + hC + ' cm = ' + ans + '입니다.',
          parentTip: '익힘 52쪽 마무리 유형을 단위 변환과 결합했습니다. 단위를 통일한 뒤 빼는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u3_lv4_stage_scale_est',
      lessonIds: ['2-2-u3-l6', '2-2-u3-l7'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const part = rng.pick([4, 5, 6]);
        const mult = rng.pick([3, 4]);
        const total = part * mult;
        const leftAfter = total - part;
        return {
          fp: 'u3_stage_' + part + '_' + mult,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l6',
          sourceTag: '익힘 51쪽 심화',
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
            '먼저 전체 무대의 길이를 어림해요: ' + part + ' × ' + mult + ' = 약 ' + total + ' m',
            '마이크는 왼쪽 끝에서 약 ' + part + ' m 떨어진 곳에 있어요.',
            '오른쪽 끝까지 남은 거리는 ' + total + ' − ' + part + ' = 약 ' + leftAfter + ' m예요!'
          ],
          explanation: '전체 무대 길이는 약 ' + part + ' × ' + mult + ' = ' + total + ' m이므로 마이크에서 오른쪽 끝까지는 약 ' + total + ' − ' + part + ' = ' + leftAfter + ' m입니다.',
          parentTip: '익힘 51쪽 3번(마이크 기준 무대 어림)을 2단계 추론으로 확장한 문제입니다.'
        };
      }
    },

    /* ======================== 신규 교과서 원형 · 5종 입력 (8종) ======================== */
    {
      id: 'u3_lv1_cm_to_mcm_slot',
      lessonIds: ['2-2-u3-l1', '2-2-u3-l7'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const m = rng.int(2, 9);
        const cm = rng.pick([3, 5, 7, 8, 9, 14, 25, 30, 48, 65]);
        const total = m * 100 + cm;
        return {
          fp: 'u3_c2ms_' + total,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          sourceTag: '교과서 원형 · 단위 바꾸기',
          prompt: '<b>' + ko.w(total + ' cm', '을/를') + '</b> m와 cm로 나타내어 빈칸에 써넣으세요.',
          visual: { type: 'formula-card', html: '<b>' + total + ' cm =</b> <span class="inline-blank sm"></span> <b>m</b> <span class="inline-blank sm"></span> <b>cm</b>' },
          inputType: 'multi-slot',
          slots: [
            { id: 'm', label: 'm', maxLen: 2 },
            { id: 'cm', label: 'cm', maxLen: 2 }
          ],
          answer: [String(m), String(cm)],
          answerDisplay: m + ' m ' + cm + ' cm',
          hints: [
            '100 cm가 1 m이므로 백의 자리 숫자가 m가 돼요.',
            total + ' cm는 ' + (m * 100) + ' cm와 ' + cm + ' cm로 나눌 수 있어요.',
            '빈칸에 차례로 ' + m + ', ' + ko.w(cm, '을/를') + ' 써넣으세요.'
          ],
          explanation: '100 cm = 1 m이므로 ' + total + ' cm = ' + m + ' m ' + cm + ' cm입니다.',
          parentTip: '405 cm처럼 가운데 십의 자리가 0일 때 4 m 50 cm로 쓰지 않도록 주의해 주세요.'
        };
      }
    },
    {
      id: 'u3_lv2_l1_longest_friend',
      lessonIds: ['2-2-u3-l1', '2-2-u3-l7'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const picked = rng.shuffle(NAMES).slice(0, 4);
        const m = rng.int(2, 6);
        const v1 = m * 100 + rng.int(2, 8);
        const v2 = m * 100 + rng.pick([20, 30, 40]);
        const v3 = m * 100 + rng.pick([50, 55]);
        const v4 = m * 100 + rng.int(61, 88);
        const raw = [
          { name: picked[0], val: v1, txt: fmtLen(v1) },
          { name: picked[1], val: v2, txt: v2 + ' cm' },
          { name: picked[2], val: v3, txt: v3 + ' cm' },
          { name: picked[3], val: v4, txt: fmtLen(v4) }
        ];
        const rowsData = rng.shuffle(raw);
        const askLongest = rng.bool();
        const ansItem = askLongest ? raw[3] : raw[0];
        return {
          fp: 'u3_l1lf_' + m + '_' + v1 + '_' + v4 + '_' + (askLongest ? 'L' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          sourceTag: '익힘 원형 · 길이 비교',
          prompt: '네 친구가 잰 줄의 길이입니다. 가장 <b>' + (askLongest ? '긴' : '짧은') + '</b> 줄을 가진 친구는 누구인가요?',
          visual: {
            type: 'info-table',
            headers: ['이름', '길이'],
            rows: rowsData.map(function (r) { return [r.name, r.txt]; })
          },
          inputType: 'choice',
          choices: rng.shuffle(picked.slice()),
          answer: ansItem.name,
          answerDisplay: ansItem.name + ' (' + ansItem.txt + ')',
          hints: [
            '모두 cm 단위로 바꾸어 비교하면 실수하지 않아요!',
            raw[0].name + ': ' + v1 + ' cm, ' + raw[3].name + ': ' + v4 + ' cm예요.',
            '가장 ' + (askLongest ? '긴' : '짧은') + ' 줄을 가진 친구는 ' + H.withJosa(ansItem.name, '이에요/예요') + '!'
          ],
          explanation: '모두 cm로 바꾸면 ' + v1 + ' cm < ' + v2 + ' cm < ' + v3 + ' cm < ' + v4 + ' cm이므로 가장 ' + (askLongest ? '긴' : '짧은') + ' 친구는 ' + ansItem.name + '입니다.',
          parentTip: '5 m 6 cm를 560 cm로 착각하는 0 cm 함정을 cm 통일로 점검해 보세요.'
        };
      }
    },
    {
      id: 'u3_lv1_ruler_two_ways_slot',
      lessonIds: ['2-2-u3-l2', '2-2-u3-l7'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const range = rng.pick([
          { minVal: 120, maxVal: 180, vals: [130, 135, 140, 145, 150, 155, 160, 165, 170, 175] },
          { minVal: 180, maxVal: 240, vals: [185, 190, 195, 205, 210, 215, 220, 225, 230, 235] }
        ]);
        const val = rng.pick(range.vals);
        const m = Math.floor(val / 100);
        const cm = val % 100;
        return {
          fp: 'u3_r2ws_' + val,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l2',
          sourceTag: '교과서 원형 · 줄자 읽기',
          prompt: '줄자의 화살표(▼)가 가리키는 길이를 <b>cm</b>와 <b>m·cm</b> 두 가지로 나타내어 빈칸에 써넣으세요.',
          visual: {
            type: 'ruler-measure',
            minVal: range.minVal, maxVal: range.maxVal, step: 10, subTicks: 2,
            arrowVal: val, arrowLabel: '▼',
            formatMeter: true, unitLabel: 'cm'
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'cm', label: 'cm', maxLen: 3 },
            { id: 'm', label: 'm', maxLen: 1 },
            { id: 'rcm', label: 'cm', maxLen: 2 }
          ],
          answer: [String(val), String(m), String(cm)],
          answerDisplay: val + ' cm = ' + m + ' m ' + cm + ' cm',
          hints: [
            '큰 눈금 한 칸이 10 cm, 작은 눈금 한 칸이 5 cm예요.',
            '화살표가 가리키는 길이는 ' + val + ' cm예요.',
            '100 cm = 1 m이므로 ' + m + ' m ' + cm + ' cm로 바꿀 수 있어요.'
          ],
          explanation: '화살표는 ' + val + ' cm를 가리키고, 100 cm = 1 m이므로 ' + m + ' m ' + cm + ' cm와 같습니다.',
          parentTip: '줄자에서 200 cm = 2 m 표시를 기준으로 몇 cm 더 갔는지 세게 해 주세요.'
        };
      }
    },
    {
      id: 'u3_lv1_add_mcm_slot',
      lessonIds: ['2-2-u3-l3', '2-2-u3-l7'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const m1 = rng.int(1, 5);
        const m2 = rng.int(1, 4);
        const cm1 = rng.int(1, 4) * 10 + rng.pick([0, 2, 4, 5]);
        const cm2 = rng.int(1, 4) * 10 + rng.pick([1, 3, 4]);
        const ansM = m1 + m2;
        const ansCm = cm1 + cm2;
        return {
          fp: 'u3_adds_' + m1 + '_' + cm1 + '_' + m2 + '_' + cm2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l3',
          sourceTag: '교과서 원형 · 길이의 합',
          prompt: '두 길이의 합을 구해 빈칸에 알맞은 수를 써넣으세요.',
          visual: { type: 'unit-vcalc', op: '+', m1: m1, cm1: cm1, m2: m2, cm2: cm2 },
          inputType: 'multi-slot',
          slots: [
            { id: 'm', label: 'm', maxLen: 2 },
            { id: 'cm', label: 'cm', maxLen: 2 }
          ],
          answer: [String(ansM), String(ansCm)],
          answerDisplay: ansM + ' m ' + ansCm + ' cm',
          hints: [
            'm는 m끼리, cm는 cm끼리 따로 더해요.',
            'm: ' + m1 + ' + ' + m2 + ' = ' + ansM + ', cm: ' + cm1 + ' + ' + cm2 + ' = ' + ansCm,
            '차례로 ' + ansM + ', ' + ko.w(ansCm, '을/를') + ' 써넣으세요.'
          ],
          explanation: '(' + m1 + ' + ' + m2 + ') m = ' + ansM + ' m, (' + cm1 + ' + ' + cm2 + ') cm = ' + ansCm + ' cm이므로 ' + ansM + ' m ' + ansCm + ' cm입니다.',
          parentTip: '같은 단위끼리 세로줄을 맞추어 직접 써 보는 기초 연습입니다.'
        };
      }
    },
    {
      id: 'u3_lv1_sub_mcm_slot',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const m2 = rng.int(1, 4);
        const m1 = m2 + rng.int(1, 5);
        const cm2 = rng.int(1, 4) * 10 + rng.pick([0, 2, 4]);
        const cm1 = cm2 + rng.int(1, 4) * 10 + rng.pick([1, 3, 5]);
        const ansM = m1 - m2;
        const ansCm = cm1 - cm2;
        const mode = rng.int(0, 1);
        const isCut = mode === 1;
        return {
          fp: 'u3_subs_' + mode + '_' + m1 + '_' + cm1 + '_' + m2 + '_' + cm2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l4',
          sourceTag: '교과서 원형 · 길이의 차',
          prompt: isCut
            ? ('전체 길이가 <b>' + m1 + ' m ' + cm1 + ' cm</b>인 막대를 두 도막으로 잘랐더니 한 도막이 <b>' + m2 + ' m ' + cm2 + ' cm</b>였습니다. 남은 한 도막의 길이를 빈칸에 써넣으세요.')
            : '두 길이의 차를 구해 빈칸에 알맞은 수를 써넣으세요.',
          visual: isCut
            ? { type: 'tape-overlap', mode: 'concat', labelA: m2 + ' m ' + cm2 + ' cm', labelB: '? m ? cm', totalLabel: '전체 ' + m1 + ' m ' + cm1 + ' cm' }
            : { type: 'unit-vcalc', op: '−', m1: m1, cm1: cm1, m2: m2, cm2: cm2 },
          inputType: 'multi-slot',
          slots: [
            { id: 'm', label: 'm', maxLen: 2 },
            { id: 'cm', label: 'cm', maxLen: 2 }
          ],
          answer: [String(ansM), String(ansCm)],
          answerDisplay: ansM + ' m ' + ansCm + ' cm',
          hints: [
            'm는 m끼리, cm는 cm끼리 빼요.',
            'm: ' + m1 + ' − ' + m2 + ' = ' + ansM + ', cm: ' + cm1 + ' − ' + cm2 + ' = ' + ansCm,
            '차례로 ' + ansM + ', ' + ko.w(ansCm, '을/를') + ' 써넣으세요.'
          ],
          explanation: m1 + ' m ' + cm1 + ' cm − ' + m2 + ' m ' + cm2 + ' cm = ' + ansM + ' m ' + ansCm + ' cm입니다.',
          parentTip: '세로셈과 막대 자르기 그림 모두 뺄셈의 뜻으로 연결해 이해하게 해 주세요.'
        };
      }
    },
    {
      id: 'u3_lv3_diff_longer_all_chip',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 3,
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
          fp: 'u3_dlchip_' + m1 + '_' + c1 + '_' + m2 + '_' + c2 + '_' + hitCount,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l4',
          sourceTag: '익힘 47쪽 · 모두 고르기',
          prompt: '두 막대의 길이의 <b>차보다 긴 길이</b>를 <b>모두</b> 찾아 기호를 눌러 나타내세요.<br>' + listTxt,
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
            diffCm + ' cm와 똑같은 길이는 ‘보다 긴 길이’가 아니에요!',
            diffCm + ' cm보다 큰 길이는 모두 ' + hits.length + '개예요.'
          ],
          explanation: '두 막대의 차는 ' + fmtLen(diffCm) + '(' + diffCm + ' cm)이므로 이보다 긴 기호는 ' + hits.join(', ') + '입니다.',
          parentTip: '모두 고르기에서는 차와 같은 값(경계값)을 제외하도록 꼭 확인시켜 주세요.'
        };
      }
    },
    {
      id: 'u3_lv2_over_1m_10m_all_chip',
      lessonIds: ['2-2-u3-l5', '2-2-u3-l6'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const labels = ['가', '나', '다', '라'];
        const ask10m = (ctx && ctx.lessonId === '2-2-u3-l6') ? true : ((ctx && ctx.lessonId === '2-2-u3-l5') ? false : rng.bool());
        const okPool = ask10m
          ? ['운동장 긴 쪽의 길이', '교실 3칸을 이어 놓은 복도 길이', '학생 20명이 양팔을 벌려 이어 선 길이', '기차 한 줄의 전체 길이']
          : ['교실 출입문의 높이', '교실 칠판 긴 쪽의 길이', '어른용 침대의 긴 쪽 길이', '승용차 한 대의 길이'];
        const noPool = ask10m
          ? ['필통의 가로 길이', '방문의 높이', '교실 칠판의 가로 길이', '책가방 10개를 이어 놓은 길이']
          : ['지우개의 길이', '내 필통의 길이', '수학 교과서의 세로 길이', '새 연필 한 자루의 길이'];
        const hitCount = rng.pick([2, 3]);
        const pickedOk = rng.shuffle(okPool).slice(0, hitCount).map(function (t) { return { text: t, isOk: true }; });
        const pickedNo = rng.shuffle(noPool).slice(0, 4 - hitCount).map(function (t) { return { text: t, isOk: false }; });
        const items = rng.shuffle(pickedOk.concat(pickedNo));
        const hits = [];
        const clues = items.map(function (it, i) {
          if (it.isOk) hits.push(labels[i]);
          return '<b>' + labels[i] + '</b>: ' + it.text;
        });
        const targetTxt = ask10m ? '10 m' : '1 m';
        const ans = hits.join(' ');
        return {
          fp: 'u3_ovchip_' + (ask10m ? '10' : '1') + '_' + hitCount + '_' + hits.join(''),
          lessonId: (ctx && ctx.lessonId) || (ask10m ? '2-2-u3-l6' : '2-2-u3-l5'),
          sourceTag: '익힘 원형 · 모두 고르기',
          prompt: '길이가 <b>' + targetTxt + '보다 긴 것</b>을 <b>모두</b> 찾아 기호를 눌러 나타내세요.',
          visual: { type: 'clue-box', title: '네 가지 물건의 길이', clues: clues },
          inputType: 'chip-pad',
          chips: labels.slice(),
          chipSeparator: ' ',
          answer: ans,
          acceptAnswers: makePermAccepts(hits, ' '),
          answerDisplay: hits.join(', '),
          hints: [
            ask10m ? '버스 한 대 길이가 약 10 m예요. 버스보다 긴 것을 찾아요!' : '양팔을 벌린 길이가 약 1 m예요. 그보다 긴 것을 찾아요!',
            targetTxt + '보다 긴 것은 모두 ' + hits.length + '개예요.'
          ],
          explanation: targetTxt + '보다 긴 것은 ' + hits.join(', ') + '입니다.',
          parentTip: '기준 길이(1 m, 10 m)와 생활 속 물건을 비교해 모두 고르는 어림 활동입니다.'
        };
      }
    },
    {
      id: 'u3_lv3_bus_line_gap_est',
      lessonIds: ['2-2-u3-l6', '2-2-u3-l7'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const n = rng.int(4, 8);
        const ans = n - 1;
        return {
          fp: 'u3_linegap_' + n,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l6',
          sourceTag: '익힘 원형 · 간격 어림',
          prompt: '학생 <b>' + n + '명</b>이 약 <b>1 m</b> 간격으로 한 줄로 나란히 서 있습니다. 맨 앞 학생부터 맨 뒤 학생까지의 거리는 약 몇 m인가요?',
          visual: { type: 'interval-line', count: n, gapLabel: '약 1 m' },
          inputType: 'keypad',
          answerUnit: 'm',
          answer: String(ans),
          answerDisplay: '약 ' + ans + ' m',
          hints: [
            '학생 수와 학생 사이의 간격 수는 달라요!',
            n + '명이 일렬로 서면 사이의 간격은 ' + n + ' − 1 = ' + ans + '군데예요.',
            '약 1 m 간격이 ' + ans + '번 있으므로 전체 거리는 약 ' + ans + ' m예요!'
          ],
          explanation: '학생 ' + n + '명 사이의 간격은 ' + n + ' − 1 = ' + ans + '군데이고, 간격마다 약 1 m이므로 전체 거리는 약 ' + ans + ' m입니다.',
          parentTip: '줄 서기 간격 문제는 그림의 점선 호(간격 수)를 직접 세게 하면 헷갈리지 않습니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-2-u3', templates);
})(window);
