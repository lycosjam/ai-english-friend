/* =========================================================
   grades/g2/bank-2-2-u3.js · 2학년 2학기 3단원 [길이 재기] 정석 Lv.1~2 (32종)
   - 2022 개정 동아출판 2-2 교과서(62~81쪽) & 수학익힘(39~52쪽) 7개 전 차시 원형
   - 구조화 분리: 정석 Lv.3~4는 bank-2-2-u3-lv34.js, 변형·오개념·PDF전용은 variants/2-2-u3-*.js
   - 선행·표현 금지: mm, km, 소수, ×·÷ 기호, UI 버튼 문구 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;
  const H = MathBank.helpers;

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린', '슬기'];

  function fmtLen(totalCm) {
    const m = Math.floor(totalCm / 100);
    const cm = totalCm % 100;
    if (m === 0) return cm + ' cm';
    if (cm === 0) return m + ' m';
    return m + ' m ' + cm + ' cm';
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
      id: 'u22_3_lv1_m_to_cm',
      lessonIds: ['2-2-u3-l1', '2-2-u3-l7'],
      level: 1,
      family: 'f_unit_conv',
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const m = rng.int(1, 8);
        const cm = rng.pick([0, 4, 5, 8, 10, 15, 20, 25, 30, 45, 52, 60, 73, 85]);
        const ans = m * 100 + cm;
        const textLen = fmtLen(ans);
        return {
          fp: 'u22_3_m2cm_' + ans,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          sourceTag: '교과서 개념 · 단위 바꾸기',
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
          parentTip: '2 m 5 cm를 25 cm로 잘못 쓰지 않도록 백의 자리가 m라는 점을 강조해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv1_cm_to_mcm_slot',
      lessonIds: ['2-2-u3-l1', '2-2-u3-l7'],
      level: 1,
      family: 'f_unit_conv',
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const m = rng.int(2, 9);
        const cm = rng.pick([3, 5, 7, 8, 9, 14, 25, 30, 48, 65]);
        const total = m * 100 + cm;
        return {
          fp: 'u22_3_c2ms_' + total,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          sourceTag: '교과서 원형 · m와 cm로 쓰기',
          prompt: '<b>' + total + ' cm</b>를 m와 cm로 나타내어 빈칸에 써넣으세요.',
          visual: { type: 'formula-card', html: '<b>' + total + ' cm =</b> <span class="inline-blank sm"></span> <b>m</b> <span class="inline-blank sm"></span> <b>cm</b>' },
          inputType: 'multi-slot',
          slots: [
            { id: 'm', label: 'm', maxLen: 2 },
            { id: 'cm', label: 'cm', maxLen: 2 }
          ],
          answer: [String(m), String(cm)],
          answerDisplay: m + ' m ' + cm + ' cm',
          hints: [
            '100 cm = 1 m이므로 백의 자리 숫자가 m가 돼요.',
            total + ' cm는 ' + (m * 100) + ' cm와 ' + cm + ' cm로 나눌 수 있어요.',
            '빈칸에 차례로 ' + m + ', ' + ko.w(cm, '을/를') + ' 써넣으세요.'
          ],
          explanation: '100 cm = 1 m이므로 ' + total + ' cm = ' + m + ' m ' + cm + ' cm입니다.',
          parentTip: '교과서 67쪽 3번(405 cm = 4 m 5 cm)처럼 십의 자리가 0인 길이를 정확히 바꾸게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv1_read_m_cm_word',
      lessonIds: ['2-2-u3-l1'],
      level: 1,
      family: 'f_unit_read',
      layoutWidth: 'half',
      printWeight: 1.3,
      generate: function (rng, ctx) {
        const m = rng.int(1, 6);
        const cm = rng.pick([5, 8, 12, 20, 35, 48, 60]);
        const askRead = rng.bool();
        if (askRead) {
          const ans = m + ' 미터 ' + cm + ' 센티미터';
          return {
            fp: 'u22_3_read_r_' + m + '_' + cm,
            lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
            sourceTag: '교과서 67쪽 개념 · 길이 읽기',
            prompt: '<b>' + m + ' m ' + cm + ' cm</b>를 바르게 읽은 것을 고르세요.',
            inputType: 'choice',
            choices: uniqueChoices(rng, ans, [
              m + ' 센티미터 ' + cm + ' 미터',
              cm + ' 미터 ' + m + ' 센티미터',
              (m * 100 + cm) + ' 미터'
            ]),
            answer: ans,
            answerDisplay: ans,
            hints: [
              'm는 ‘미터’, cm는 ‘센티미터’라고 읽어요.',
              m + ' m ' + cm + ' cm는 ‘' + ans + '’라고 읽어요.'
            ],
            explanation: 'm는 미터, cm는 센티미터라고 읽으므로 ' + ans + '입니다.',
            parentTip: '교과서 67쪽 ‘1 m 20 cm를 1 미터 20 센티미터라고 읽습니다’ 약속을 확인해 주세요.'
          };
        }
        const total = m * 100 + cm;
        const ans = m + ' m ' + cm + ' cm';
        return {
          fp: 'u22_3_read_w_' + m + '_' + cm,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          sourceTag: '교과서 67쪽 개념 · 길이 쓰기',
          prompt: '‘<b>' + m + ' 미터 ' + cm + ' 센티미터</b>’를 바르게 쓴 것을 고르세요.',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            m + ' cm ' + cm + ' m',
            cm + ' m ' + m + ' cm',
            total + ' m'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '미터는 m, 센티미터는 cm로 써요.',
            '차례대로 쓰면 ' + ans + '예요.'
          ],
          explanation: '미터는 m, 센티미터는 cm로 나타내므로 ' + ans + '입니다.',
          parentTip: 'm와 cm의 단위 위치를 서로 바꾸어 쓰지 않도록 연습해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv1_unit_pick',
      lessonIds: ['2-2-u3-l1', '2-2-u3-l5'],
      level: 1,
      family: 'f_unit_sense',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const items = [
          { text: '칠판 긴 쪽의 길이는 약 3', ans: '3 m', wrong: ['3 cm', '30 m', '300 m'], tip: '칠판은 어른 양팔을 여러 번 벌린 길이이므로 m가 알맞아요.', exp: '칠판 긴 쪽의 길이는 약 3 m가 알맞습니다.' },
          { text: '교실 문의 높이는 약 200', ans: '200 cm', wrong: ['200 m', '20 cm', '2 cm'], tip: '2 m = 200 cm이므로 숫자가 200일 때는 cm를 써야 해요!', exp: '2 m = 200 cm이므로 숫자가 200일 때는 200 cm가 알맞습니다.' },
          { text: '필통의 길이는 약 15', ans: '15 cm', wrong: ['15 m', '150 m', '5 m'], tip: '필통은 손에 들고 다니는 작은 물건이므로 cm가 알맞아요.', exp: '필통의 길이는 약 15 cm가 알맞습니다.' },
          { text: '교실 짧은 쪽의 길이는 약 7', ans: '7 m', wrong: ['7 cm', '70 m', '700 m'], tip: '교실의 폭은 1 m가 여러 번 들어가므로 약 7 m가 알맞아요.', exp: '교실 짧은 쪽의 길이는 약 7 m가 알맞습니다.' },
          { text: '새 연필 한 자루의 길이는 약 18', ans: '18 cm', wrong: ['18 m', '180 m', '2 m'], tip: '연필은 손에 쥐는 작은 물건이므로 cm가 알맞아요.', exp: '연필 한 자루의 길이는 약 18 cm가 알맞습니다.' },
          { text: '버스 한 대의 길이는 약 10', ans: '10 m', wrong: ['10 cm', '100 m', '1 cm'], tip: '버스는 교실 한 칸보다 긴 약 10 m예요.', exp: '버스 한 대의 길이는 약 10 m가 알맞습니다.' }
        ];
        const it = rng.pick(items);
        return {
          fp: 'u22_3_unit_' + it.text.slice(0, 9),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          sourceTag: '익힘 41쪽 개념 · 알맞은 단위',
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
      id: 'u22_3_lv1_ruler_tool_pick',
      lessonIds: ['2-2-u3-l2'],
      level: 1,
      family: 'f_measure_tool',
      layoutWidth: 'half',
      printWeight: 1.3,
      generate: function (rng, ctx) {
        const targets = ['양팔을 벌린 길이', '수납장의 가로 길이', '교실 칠판의 가로 길이', '긴 소파의 길이'];
        const t = rng.pick(targets);
        const ans = '긴 줄자 (200 cm)';
        return {
          fp: 'u22_3_tool_' + t.slice(0, 5),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l2',
          sourceTag: '익힘 42쪽 개념 · 알맞은 자',
          prompt: '<b>' + t + '</b>처럼 1 m보다 긴 길이를 한 번에 재기에 가장 편리한 자는 어느 것인가요?',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, ['15 cm 짧은 자', '20 cm 삼각자', '30 cm 곧은자']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            ko.w(t, '은/는') + ' 1 m(100 cm)보다 길어요.',
            '짧은 자로 여러 번 이어 재는 것보다 긴 줄자로 재는 것이 한 번에 재기 편리해요.'
          ],
          explanation: '1 m보다 긴 물건은 긴 줄자로 재면 한 번에 정확하고 편리하게 잴 수 있습니다.',
          parentTip: '익힘 42쪽 1번 원형입니다. 물건의 길이에 맞는 측정 도구를 고르는 감각을 익혀 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv1_zoom_ruler_read',
      lessonIds: ['2-2-u3-l2', '2-2-u3-l7'],
      level: 1,
      family: 'f_ruler_meter',
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const objs = [
          { name: '책상', col: '#60A5FA', st: '#1D4ED8', vals: [130, 135, 140, 145, 150] },
          { name: '수납장', col: '#F59E0B', st: '#B45309', vals: [160, 170, 175, 180, 185] },
          { name: '책장', col: '#34D399', st: '#047857', vals: [120, 128, 132, 142, 155] }
        ];
        const obj = rng.pick(objs);
        const val = rng.pick(obj.vals);
        const m = Math.floor(val / 100);
        const cm = val % 100;
        return {
          fp: 'u22_3_zmr_' + obj.name + '_' + val,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l2',
          sourceTag: '교과서 68쪽·익힘 42쪽 원형 · 줄자 읽기',
          prompt: '줄자로 잰 <b>' + obj.name + '</b>의 길이를 cm와 m·cm 두 가지 방법으로 나타내어 빈칸에 써넣으세요.',
          visual: {
            type: 'ruler-measure',
            mode: 'zoom-meter',
            startVal: 0,
            endVal: val,
            objLabel: obj.name,
            objColor: obj.col,
            objStroke: obj.st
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
            obj.name + '의 왼쪽 끝이 눈금 0에 맞추어져 있고 오른쪽 끝은 ' + val + '에 있어요.',
            '100 cm = 1 m이므로 ' + val + ' cm = ' + m + ' m ' + cm + ' cm예요.'
          ],
          explanation: '눈금 0에서 ' + val + '까지이므로 ' + val + ' cm이고, 100 cm = 1 m이므로 ' + m + ' m ' + cm + ' cm입니다.',
          parentTip: '교과서 68·78쪽과 익힘 42쪽 2번 절단 확대 줄자 원형입니다.'
        };
      }
    },
    {
      id: 'u22_3_lv1_ruler_zero_cm',
      lessonIds: ['2-2-u3-l2'],
      level: 1,
      family: 'f_ruler_cm',
      layoutWidth: 'full',
      printWeight: 1.5,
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
          fp: 'u22_3_rz_' + obj.name + '_' + len,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l2',
          sourceTag: '교과서 개념 · 자로 재기',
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
            '오른쪽 끝이 가리키는 눈금 ' + ko.w(len, '을/를') + ' 읽으면 ' + len + ' cm예요.'
          ],
          explanation: '눈금 0에서 시작해 ' + len + '에서 끝나므로 ' + obj.name + '의 길이는 ' + len + ' cm입니다.',
          parentTip: '자의 끝이 아니라 반드시 눈금 0에 맞추어 재었는지 먼저 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv1_add_split_concept',
      lessonIds: ['2-2-u3-l3'],
      level: 1,
      family: 'f_add_mcm_basic',
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const m1 = rng.int(1, 4);
        const m2 = rng.int(1, 4);
        const cm1 = rng.pick([20, 30, 40, 50]);
        const cm2 = rng.pick([10, 20, 30, 40]);
        const ansM = m1 + m2;
        const ansCm = cm1 + cm2;
        return {
          fp: 'u22_3_addsp_' + m1 + '_' + cm1 + '_' + m2 + '_' + cm2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l3',
          sourceTag: '교과서 71쪽·익힘 44쪽 원리 · 분리 합',
          prompt: '그림을 보고 <b>m는 m끼리, cm는 cm끼리</b> 더하여 두 색테이프의 길이의 합을 빈칸에 써넣으세요.',
          visual: { type: 'tape-split-calc', mode: 'add', m1: m1, cm1: cm1, m2: m2, cm2: cm2 },
          inputType: 'multi-slot',
          slots: [
            { id: 'm', label: 'm', maxLen: 2 },
            { id: 'cm', label: 'cm', maxLen: 2 }
          ],
          answer: [String(ansM), String(ansCm)],
          answerDisplay: ansM + ' m ' + ansCm + ' cm',
          hints: [
            'm끼리 더하면 ' + m1 + ' + ' + m2 + ' = ' + ansM + ' m예요.',
            'cm끼리 더하면 ' + cm1 + ' + ' + cm2 + ' = ' + ansCm + ' cm예요.'
          ],
          explanation: m1 + ' m ' + cm1 + ' cm + ' + m2 + ' m ' + cm2 + ' cm = ' + ansM + ' m ' + ansCm + ' cm입니다.',
          parentTip: '교과서 71쪽·익힘 44쪽 1번 원리 도판입니다. 같은 단위끼리 묶어 더하는 뜻을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv1_add_nocarry_slot',
      lessonIds: ['2-2-u3-l3', '2-2-u3-l7'],
      level: 1,
      family: 'f_add_mcm_basic',
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const useOneDigit = rng.bool();
        const m1 = rng.int(1, 5);
        const m2 = rng.int(1, 4);
        let cm1, cm2;
        if (useOneDigit) {
          cm1 = rng.int(2, 6) * 10 + rng.int(0, 4);
          cm2 = rng.int(3, 5);
        } else {
          cm1 = rng.int(1, 4) * 10 + rng.int(1, 4);
          cm2 = rng.int(1, 4) * 10 + rng.int(1, 4);
        }
        const ansM = m1 + m2;
        const ansCm = cm1 + cm2;
        return {
          fp: 'u22_3_adds_' + (useOneDigit ? '1d_' : '2d_') + m1 + '_' + cm1 + '_' + m2 + '_' + cm2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l3',
          sourceTag: '교과서 71쪽·익힘 44쪽 · 길이의 합',
          prompt: '자리를 맞추어 두 길이의 합을 구해 빈칸에 써넣으세요.',
          visual: { type: 'unit-vcalc', op: '+', m1: m1, cm1: cm1, m2: m2, cm2: cm2 },
          inputType: 'multi-slot',
          slots: [
            { id: 'm', label: 'm', maxLen: 2 },
            { id: 'cm', label: 'cm', maxLen: 2 }
          ],
          answer: [String(ansM), String(ansCm)],
          answerDisplay: ansM + ' m ' + ansCm + ' cm',
          hints: [
            'm는 m끼리, cm는 cm끼리 일의 자리부터 줄을 맞추어 더해요.',
            'm: ' + m1 + ' + ' + m2 + ' = ' + ansM + ', cm: ' + cm1 + ' + ' + cm2 + ' = ' + ansCm
          ],
          explanation: m1 + ' m ' + cm1 + ' cm + ' + m2 + ' m ' + cm2 + ' cm = ' + ansM + ' m ' + ansCm + ' cm입니다.',
          parentTip: '교과서 71쪽 3번(2 m 24 cm + 7 m 5 cm)처럼 한 자리 cm가 나올 때 일의 자리에 맞추는지 꼭 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv1_sub_split_concept',
      lessonIds: ['2-2-u3-l4'],
      level: 1,
      family: 'f_sub_mcm_basic',
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const m2 = rng.int(1, 3);
        const m1 = m2 + rng.int(1, 4);
        const cm2 = rng.pick([10, 20, 30]);
        const cm1 = cm2 + rng.pick([20, 30, 40]);
        const ansM = m1 - m2;
        const ansCm = cm1 - cm2;
        return {
          fp: 'u22_3_subsp_' + m1 + '_' + cm1 + '_' + m2 + '_' + cm2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l4',
          sourceTag: '교과서 73쪽·익힘 46쪽 원리 · 분리 차',
          prompt: '그림을 보고 <b>m는 m끼리, cm는 cm끼리</b> 빼서 남은 길이를 빈칸에 써넣으세요.',
          visual: { type: 'tape-split-calc', mode: 'sub', m1: m1, cm1: cm1, m2: m2, cm2: cm2 },
          inputType: 'multi-slot',
          slots: [
            { id: 'm', label: 'm', maxLen: 2 },
            { id: 'cm', label: 'cm', maxLen: 2 }
          ],
          answer: [String(ansM), String(ansCm)],
          answerDisplay: ansM + ' m ' + ansCm + ' cm',
          hints: [
            'm끼리 빼면 ' + m1 + ' − ' + m2 + ' = ' + ansM + ' m예요.',
            'cm끼리 빼면 ' + cm1 + ' − ' + cm2 + ' = ' + ansCm + ' cm예요.'
          ],
          explanation: m1 + ' m ' + cm1 + ' cm − ' + m2 + ' m ' + cm2 + ' cm = ' + ansM + ' m ' + ansCm + ' cm입니다.',
          parentTip: '교과서 73쪽·익힘 46쪽 1번 원리 도판입니다. 같은 단위끼리 덜어 내는 과정을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv1_sub_noborrow_slot',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 1,
      family: 'f_sub_mcm_basic',
      drillEligible: true,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const useOneDigit = rng.bool();
        const m2 = rng.int(1, 4);
        const m1 = m2 + rng.int(1, 5);
        let cm1, cm2;
        if (useOneDigit) {
          cm2 = rng.int(3, 6);
          cm1 = rng.int(2, 7) * 10 + rng.int(cm2 + 1, 9);
        } else {
          cm2 = rng.int(1, 4) * 10 + rng.int(1, 4);
          cm1 = cm2 + rng.int(1, 4) * 10 + rng.int(1, 4);
        }
        const ansM = m1 - m2;
        const ansCm = cm1 - cm2;
        return {
          fp: 'u22_3_subs_' + (useOneDigit ? '1d_' : '2d_') + m1 + '_' + cm1 + '_' + m2 + '_' + cm2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l4',
          sourceTag: '교과서 73쪽·익힘 46쪽 · 길이의 차',
          prompt: '자리를 맞추어 두 길이의 차를 구해 빈칸에 써넣으세요.',
          visual: { type: 'unit-vcalc', op: '−', m1: m1, cm1: cm1, m2: m2, cm2: cm2 },
          inputType: 'multi-slot',
          slots: [
            { id: 'm', label: 'm', maxLen: 2 },
            { id: 'cm', label: 'cm', maxLen: 2 }
          ],
          answer: [String(ansM), String(ansCm)],
          answerDisplay: ansM + ' m ' + ansCm + ' cm',
          hints: [
            'm는 m끼리, cm는 cm끼리 일의 자리부터 줄을 맞추어 빼요.',
            'm: ' + m1 + ' − ' + m2 + ' = ' + ansM + ', cm: ' + cm1 + ' − ' + cm2 + ' = ' + ansCm
          ],
          explanation: m1 + ' m ' + cm1 + ' cm − ' + m2 + ' m ' + cm2 + ' cm = ' + ansM + ' m ' + ansCm + ' cm입니다.',
          parentTip: '교과서 73쪽 3번(4 m 29 cm − 1 m 6 cm)처럼 한 자리 cm 뺄셈의 자리맞춤을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv1_body_1m_ref',
      lessonIds: ['2-2-u3-l5'],
      level: 1,
      family: 'f_est_body_1m',
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const rightOpt = rng.pick([
          '양팔을 양옆으로 활짝 벌린 길이',
          '어른처럼 크게 두 걸음 걸은 길이',
          '바닥에서 가슴 높이까지의 길이'
        ]);
        return {
          fp: 'u22_3_b1m_' + rightOpt.slice(0, 5),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l5',
          sourceTag: '교과서 74쪽·익힘 50쪽 · 몸으로 1 m 찾기',
          prompt: '2학년 학생의 몸에서 길이가 <b>약 1 m(100 cm)</b>에 가장 가까운 부분은 어느 것인가요?',
          inputType: 'choice',
          choices: uniqueChoices(rng, rightOpt, [
            '엄지손톱의 너비',
            '한 뼘의 길이',
            '발바닥의 길이'
          ]),
          answer: rightOpt,
          answerDisplay: rightOpt,
          hints: [
            '1 m는 100 cm예요. 손톱(약 1 cm), 한 뼘(약 12 cm), 발 길이(약 20 cm)는 1 m보다 훨씬 짧아요.',
            '약 1 m에 가장 가까운 부분은 ‘' + rightOpt + '’예요.'
          ],
          explanation: '초등 2학년 학생의 양팔을 벌린 길이, 두 걸음, 바닥에서 가슴 높이 등이 약 1 m에 가깝습니다.',
          parentTip: '교과서 74쪽 활동처럼 아이 몸에서 약 1 m인 부분을 줄자로 직접 재어 기억하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv1_est_body_visual',
      lessonIds: ['2-2-u3-l5'],
      level: 1,
      family: 'f_est_body_1m',
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const cases = [
          { body: '양팔을 벌린 길이', ref: '양팔 약 1 m', obj: '소파의 길이', times: rng.int(2, 4), col: '#FB923C', st: '#C2410C' },
          { body: '두 걸음의 길이', ref: '두 걸음 약 1 m', obj: '시소의 길이', times: rng.int(3, 5), col: '#34D399', st: '#047857' },
          { body: '양팔을 벌린 길이', ref: '양팔 약 1 m', obj: '교실 칠판의 가로 길이', times: rng.int(3, 5), col: '#60A5FA', st: '#1D4ED8' }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u22_3_ebv_' + sc.obj.slice(0, 3) + '_' + sc.times,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l5',
          sourceTag: '익힘 48쪽 원형 · 몸으로 어림',
          prompt: name + '의 <b>' + sc.body + '</b>' + ko.j(sc.body, '이/가') + ' 약 <b>1 m</b>입니다. 그림을 보고 <b>' + sc.obj + '</b>' + ko.j(sc.obj, '을/를') + ' 어림하면 약 몇 m인가요?',
          visual: {
            type: 'estimate-ref-bar',
            objLabel: sc.obj,
            refLabel: sc.ref,
            shortRefLabel: '약 1 m',
            ratio: sc.times,
            objColor: sc.col,
            objStroke: sc.st,
            caption: sc.ref + ' 구간이 약 ' + sc.times + '번 들어감'
          },
          inputType: 'keypad',
          answerUnit: 'm',
          answer: String(sc.times),
          answerDisplay: '약 ' + sc.times + ' m',
          hints: [
            '기준이 되는 ' + ko.w(sc.body, '이/가') + ' 약 1 m예요.',
            '그림에서 약 1 m가 ' + sc.times + '번 들어가므로 약 ' + sc.times + ' m예요.'
          ],
          explanation: '약 1 m가 ' + sc.times + '번 들어가므로 ' + ko.w(sc.obj, '은/는') + ' 약 ' + sc.times + ' m입니다.',
          parentTip: '익힘 48쪽 1~2번(소파·시소 어림) 원형입니다. 기준 1 m가 몇 번 들어가는지 점선 호를 세어 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv1_est_tape_visual',
      lessonIds: ['2-2-u3-l6'],
      level: 1,
      family: 'f_est_tape_1m',
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const times = rng.int(4, 7);
        const target = rng.pick(['긴 줄의 길이', '축구 골대 가로 길이', '교실 복도 한 구간의 길이']);
        return {
          fp: 'u22_3_etv_' + target.slice(0, 3) + '_' + times,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l6',
          sourceTag: '익힘 50쪽 원형 · 1 m 색테이프 어림',
          prompt: '길이가 <b>1 m인 색테이프</b>를 기준으로 <b>' + target + '</b>' + ko.j(target, '을/를') + ' 어림하였습니다. 그림을 보고 약 몇 m인지 구해 보세요.',
          visual: {
            type: 'estimate-ref-bar',
            objLabel: target,
            refLabel: '1 m 테이프',
            shortRefLabel: '1 m',
            ratio: times,
            objColor: '#A78BFA',
            objStroke: '#6D28D9',
            caption: '1 m 색테이프가 약 ' + times + '번 들어가는 길이'
          },
          inputType: 'keypad',
          answerUnit: 'm',
          answer: String(times),
          answerDisplay: '약 ' + times + ' m',
          hints: [
            '기준 색테이프 1개의 길이가 1 m예요.',
            '1 m 색테이프가 약 ' + times + '번 들어가므로 약 ' + times + ' m예요.'
          ],
          explanation: '1 m 색테이프의 약 ' + times + '배이므로 ' + ko.w(target, '은/는') + ' 약 ' + times + ' m입니다.',
          parentTip: '익힘 50쪽 1번 원형입니다. 1 m 기준 막대가 몇 번 들어가는지 눈으로 어림하는 연습입니다.'
        };
      }
    },
    {
      id: 'u22_3_lv1_est_ref_objects',
      lessonIds: ['2-2-u3-l6'],
      level: 1,
      family: 'f_est_ref_obj',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const pairs = [
          { obj: '야구 방망이의 길이', ans: '약 1 m', wrong: ['약 2 m', '약 10 m', '약 50 m'] },
          { obj: '방문의 높이', ans: '약 2 m', wrong: ['약 1 m', '약 10 m', '약 50 m'] },
          { obj: '버스의 길이', ans: '약 10 m', wrong: ['약 1 m', '약 2 m', '약 50 m'] },
          { obj: '축구 골대 긴 쪽의 길이', ans: '약 5 m', wrong: ['약 1 m', '약 20 m', '약 50 m'] }
        ];
        const p = rng.pick(pairs);
        return {
          fp: 'u22_3_ero_' + p.obj.slice(0, 4),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l6',
          sourceTag: '익힘 50쪽 원형 · 기준 물건 어림',
          prompt: '<b>' + p.obj + '</b>로 가장 알맞은 어림 길이를 고르세요.',
          inputType: 'choice',
          choices: uniqueChoices(rng, p.ans, p.wrong),
          answer: p.ans,
          answerDisplay: p.ans,
          hints: [
            '야구 방망이는 약 1 m, 방문 높이는 약 2 m, 축구 골대는 약 5 m, 버스는 약 10 m예요.',
            ko.w(p.obj, '은/는') + ' ' + p.ans + ' 정도가 가장 알맞아요.'
          ],
          explanation: ko.w(p.obj, '은/는') + ' ' + p.ans + ' 정도가 알맞습니다.',
          parentTip: '익힘 50쪽 2번의 대표 기준 물건(방망이 1 m, 방문 2 m, 버스 10 m)을 생활 기준점으로 익혀 두세요.'
        };
      }
    },

    /* ======================== LV.2 핵심 유형 (15종) ======================== */
    {
      id: 'u22_3_lv2_compare_len',
      lessonIds: ['2-2-u3-l1', '2-2-u3-l7'],
      level: 2,
      family: 'f_compare_len',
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
          fp: 'u22_3_cmp_' + leftVal + '_' + rightVal + '_' + (flip ? '1' : '0'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          sourceTag: '익힘 핵심유형 · 길이 비교',
          prompt: '두 길이의 크기를 비교하여 ○ 안에 <b>&gt;, =, &lt;</b>를 알맞게 써넣으세요.',
          visual: { type: 'compare-box', left: leftTxt, right: rightTxt },
          inputType: 'compare',
          answer: ans,
          answerDisplay: ans,
          hints: [
            '단위를 모두 cm로 바꾸어 비교하면 실수하지 않아요.',
            '왼쪽은 ' + leftVal + ' cm, 오른쪽은 ' + rightVal + ' cm예요.'
          ],
          explanation: '모두 cm로 바꾸면 ' + leftVal + ' cm와 ' + rightVal + ' cm이므로 ' + leftTxt + ' ' + ans + ' ' + rightTxt + '입니다.',
          parentTip: '서로 다른 단위가 섞여 있을 때는 cm로 통일해 비교하는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv2_longest_friend',
      lessonIds: ['2-2-u3-l1', '2-2-u3-l7'],
      level: 2,
      family: 'f_compare_len',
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
          fp: 'u22_3_lf_' + m + '_' + v1 + '_' + v4 + '_' + (askLongest ? 'L' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          sourceTag: '익힘 40쪽 원형 · 여러 길이 비교',
          prompt: '네 친구가 말한 길이입니다. 가장 <b>' + (askLongest ? '긴' : '짧은') + '</b> 길이를 말한 친구는 누구인가요?',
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
            '모두 cm 단위로 바꾸어 비교해 보세요.',
            raw[0].name + ': ' + v1 + ' cm, ' + raw[3].name + ': ' + v4 + ' cm예요.'
          ],
          explanation: '모두 cm로 바꾸면 ' + v1 + ' cm < ' + v2 + ' cm < ' + v3 + ' cm < ' + v4 + ' cm이므로 가장 ' + (askLongest ? '긴' : '짧은') + ' 길이를 말한 친구는 ' + ansItem.name + '입니다.',
          parentTip: '익힘 40쪽 3번(5 m 6 cm vs 550 cm vs 5 m 61 cm) 원형입니다. 0-함정을 cm 통일로 점검해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv2_card_longest_len',
      lessonIds: ['2-2-u3-l1', '2-2-u3-l7'],
      level: 2,
      family: 'f_card_len',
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
          fp: 'u22_3_cl_' + pool.join('') + '_' + (askLongest ? 'max' : 'min'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          sourceTag: '익힘 41쪽 원형 · 수 카드 길이',
          prompt: '수 카드 3장 <b>[' + pool.join(', ') + ']</b>' + ko.j(pool[2], '을/를') + ' 한 번씩만 사용하여 만들 수 있는 가장 <b>' + (askLongest ? '긴' : '짧은') + '</b> 길이(□ m □□ cm)는 어느 것인가요?',
          visual: { type: 'digit-cards', cards: pool.map(String) },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [d1, d2, d3]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            'm 자리가 백의 자리와 같아서 길이에 가장 큰 영향을 줘요.',
            askLongest ? '큰 숫자부터 m 자리 → cm 십의 자리 → cm 일의 자리 순서로 놓아요.' : '작은 숫자부터 m 자리 → cm 십의 자리 → cm 일의 자리 순서로 놓아요.'
          ],
          explanation: (askLongest ? '큰 숫자부터' : '작은 숫자부터') + ' 차례대로 놓으면 ' + ans + '입니다.',
          parentTip: '익힘 41쪽 6번 원형입니다. 세 자리 수 크기 비교(백의 자리부터)와 같은 원리입니다.'
        };
      }
    },
    {
      id: 'u22_3_lv2_ruler_offset',
      lessonIds: ['2-2-u3-l2', '2-2-u3-l7'],
      level: 2,
      family: 'f_ruler_offset',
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
          fp: 'u22_3_roff_' + start + '_' + end,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l2',
          sourceTag: '익힘 핵심유형 · 0이 아닌 눈금',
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
            '눈금 0이 아니라 눈금 ' + start + '에서 시작했어요!',
            '끝 눈금에서 시작 눈금을 빼면 ' + end + ' − ' + start + ' = ' + len + ' cm예요.'
          ],
          explanation: '시작 눈금이 ' + start + ', 끝 눈금이 ' + end + '이므로 길이는 ' + end + ' − ' + start + ' = ' + len + ' cm입니다.',
          parentTip: '끝 눈금(' + end + ')을 그대로 답하지 않도록 1 cm 칸 수를 직접 세어 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv2_ruler_over_1m_arrow',
      lessonIds: ['2-2-u3-l2', '2-2-u3-l7'],
      level: 2,
      family: 'f_ruler_meter',
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const val = rng.pick([104, 108, 112, 116, 120, 124, 128, 132, 136]);
        return {
          fp: 'u22_3_r1m_' + val,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l2',
          sourceTag: '익힘 44쪽 원형 · 1 m 기준 줄자',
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
            '1 m = 100 cm에서 오른쪽으로 몇 cm 더 갔는지 세면 ' + val + ' cm예요.'
          ],
          explanation: '1 m = 100 cm이고 작은 눈금 1칸이 2 cm이므로 화살표가 가리키는 곳은 ' + val + ' cm(' + fmtLen(val) + ')입니다.',
          parentTip: '큰 눈금 사이가 5등분이면 작은 눈금 1칸이 2 cm라는 점을 먼저 짚어 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv2_lineup_objects_ruler',
      lessonIds: ['2-2-u3-l2', '2-2-u3-l7'],
      level: 2,
      family: 'f_ruler_meter',
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const val = rng.pick([210, 215, 220, 225, 230, 235, 240]);
        const m = Math.floor(val / 100);
        const cm = val % 100;
        return {
          fp: 'u22_3_luor_' + val,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l2',
          sourceTag: '익힘 43쪽 원형 · 한 줄 물건 길이',
          prompt: '한 줄로 나란히 놓은 물건들의 전체 길이를 줄자로 재었습니다. 전체 길이를 빈칸에 써넣으세요.',
          visual: {
            type: 'ruler-measure',
            mode: 'zoom-meter',
            startVal: 0,
            endVal: val,
            objLabel: '한 줄로 놓은 물건들',
            objRightLabel: '마지막 물건 끝',
            objColor: '#EC4899',
            objStroke: '#BE185D'
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'm', label: 'm', maxLen: 1 },
            { id: 'cm', label: 'cm', maxLen: 2 }
          ],
          answer: [String(m), String(cm)],
          answerDisplay: m + ' m ' + cm + ' cm (' + val + ' cm)',
          hints: [
            '물건들이 눈금 0에서 시작해 ' + val + ' cm에서 끝났어요.',
            '200 cm = 2 m이므로 ' + val + ' cm = ' + m + ' m ' + cm + ' cm예요.'
          ],
          explanation: '줄자의 눈금이 ' + val + ' cm를 가리키므로 ' + m + ' m ' + cm + ' cm입니다.',
          parentTip: '익힘 43쪽 3번(230 cm = 2 m 30 cm) 원형입니다. 2 m가 넘는 줄자 눈금을 m와 cm로 바꾸는 연습입니다.'
        };
      }
    },
    {
      id: 'u22_3_lv2_concat_tape',
      lessonIds: ['2-2-u3-l3', '2-2-u3-l7'],
      level: 2,
      family: 'f_tape_concat',
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const m1 = rng.int(1, 4);
        const m2 = rng.int(1, 4);
        const cm1 = rng.int(1, 5) * 10 + rng.pick([0, 3, 5]);
        const cm2 = rng.int(1, 3) * 10 + rng.pick([0, 2, 4]);
        const total = (m1 + m2) * 100 + cm1 + cm2;
        return {
          fp: 'u22_3_concat_' + m1 + '_' + cm1 + '_' + m2 + '_' + cm2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l3',
          sourceTag: '익힘 45쪽 원형 · 두 막대 합',
          prompt: '두 색테이프를 겹치지 않게 이어 붙였습니다. 이어 붙인 전체 길이는 몇 cm인가요?',
          visual: {
            type: 'tape-overlap',
            mode: 'concat',
            labelA: fmtLen(m1 * 100 + cm1),
            labelB: fmtLen(m2 * 100 + cm2),
            totalLabel: '전체 길이 = ? cm'
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(total),
          answerDisplay: total + ' cm (' + fmtLen(total) + ')',
          hints: [
            '겹치지 않게 이어 붙였으므로 두 길이를 더하면 돼요.',
            (m1 * 100 + cm1) + ' cm + ' + (m2 * 100 + cm2) + ' cm = ' + total + ' cm예요.'
          ],
          explanation: fmtLen(m1 * 100 + cm1) + ' + ' + fmtLen(m2 * 100 + cm2) + ' = ' + fmtLen(total) + ' = ' + total + ' cm입니다.',
          parentTip: '익힘 45쪽 3번 원형입니다. 겹치지 않게 이어 붙일 때는 단순 덧셈임을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv2_hoop_path_sum',
      lessonIds: ['2-2-u3-l3', '2-2-u3-l7'],
      level: 2,
      family: 'f_path_sum',
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const m1 = rng.int(3, 6);
        const m2 = rng.int(3, 6);
        const cm1 = rng.pick([15, 25, 35, 40, 45]);
        const cm2 = rng.pick([10, 20, 30, 40, 50]);
        const ansM = m1 + m2;
        const ansCm = cm1 + cm2;
        return {
          fp: 'u22_3_hoop_' + m1 + '_' + cm1 + '_' + m2 + '_' + cm2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l3',
          sourceTag: '익힘 45쪽 원형 · 굴렁쇠 거리 합',
          prompt: '굴렁쇠를 출발점에서 반환점을 지나 도착점까지 굴렸습니다. 굴렁쇠가 굴러간 <b>전체 거리</b>를 빈칸에 써넣으세요.',
          visual: {
            type: 'path-distance',
            mode: 'linear',
            nodes: ['출발점', '반환점', '도착점'],
            segments: [m1 + ' m ' + cm1 + ' cm', m2 + ' m ' + cm2 + ' cm'],
            totalLabel: '굴러간 전체 거리 = □ m □ cm'
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'm', label: 'm', maxLen: 2 },
            { id: 'cm', label: 'cm', maxLen: 2 }
          ],
          answer: [String(ansM), String(ansCm)],
          answerDisplay: ansM + ' m ' + ansCm + ' cm',
          hints: [
            '두 구간의 거리를 m끼리, cm끼리 각각 더해요.',
            'm: ' + m1 + ' + ' + m2 + ' = ' + ansM + ' m, cm: ' + cm1 + ' + ' + cm2 + ' = ' + ansCm + ' cm'
          ],
          explanation: m1 + ' m ' + cm1 + ' cm + ' + m2 + ' m ' + cm2 + ' cm = ' + ansM + ' m ' + ansCm + ' cm입니다.',
          parentTip: '익힘 45쪽 4번(5 m 35 cm + 7 m 40 cm) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_3_lv2_three_len_minmax_sum',
      lessonIds: ['2-2-u3-l3'],
      level: 2,
      family: 'f_minmax_calc',
      layoutWidth: 'full',
      printWeight: 1.7,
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
          fp: 'u22_3_mm3_' + m1 + '_' + c1 + '_' + m3 + '_' + c3,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l3',
          sourceTag: '익힘 45쪽 원형 · 최장·최단 합',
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
            '가장 긴 길이는 ' + m3 + ' m ' + c3 + ' cm, 가장 짧은 길이는 ' + m1 + ' m ' + c1 + ' cm예요.',
            'm끼리: ' + m3 + ' + ' + m1 + ' = ' + sumM + ' m, cm끼리: ' + c3 + ' + ' + c1 + ' = ' + sumC + ' cm'
          ],
          explanation: '가장 긴 길이(' + m3 + ' m ' + c3 + ' cm)와 가장 짧은 길이(' + m1 + ' m ' + c1 + ' cm)의 합은 ' + ans + '입니다.',
          parentTip: '익힘 45쪽 5번 원형입니다. 세 길이의 크기를 먼저 비교한 뒤 필요한 두 길이만 더하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv2_cut_bar_remain',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 2,
      family: 'f_bar_cut',
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const m2 = rng.int(2, 4);
        const m1 = m2 + rng.int(2, 4);
        const cm2 = rng.int(1, 4) * 10 + rng.pick([2, 4, 6]);
        const cm1 = cm2 + rng.int(2, 4) * 10 + rng.pick([1, 2, 3]);
        const ansM = m1 - m2;
        const ansCm = cm1 - cm2;
        return {
          fp: 'u22_3_cbr_' + m1 + '_' + cm1 + '_' + m2 + '_' + cm2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l4',
          sourceTag: '교과서 79쪽 원형 · 두 도막 자르기',
          prompt: '전체 길이가 <b>' + m1 + ' m ' + cm1 + ' cm</b>인 막대를 두 도막으로 잘랐습니다. 한 도막이 <b>' + m2 + ' m ' + cm2 + ' cm</b>일 때, 남은 한 도막의 길이를 빈칸에 써넣으세요.',
          visual: {
            type: 'tape-overlap',
            mode: 'concat',
            labelA: m2 + ' m ' + cm2 + ' cm',
            labelB: '? m ? cm',
            totalLabel: '전체 ' + m1 + ' m ' + cm1 + ' cm'
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'm', label: 'm', maxLen: 2 },
            { id: 'cm', label: 'cm', maxLen: 2 }
          ],
          answer: [String(ansM), String(ansCm)],
          answerDisplay: ansM + ' m ' + ansCm + ' cm',
          hints: [
            '전체 길이에서 잘라 낸 한 도막의 길이를 빼면 남은 도막이 나와요.',
            'm: ' + m1 + ' − ' + m2 + ' = ' + ansM + ' m, cm: ' + cm1 + ' − ' + cm2 + ' = ' + ansCm + ' cm'
          ],
          explanation: m1 + ' m ' + cm1 + ' cm − ' + m2 + ' m ' + cm2 + ' cm = ' + ansM + ' m ' + ansCm + ' cm입니다.',
          parentTip: '교과서 79쪽 4번 원형입니다. 전체와 부분 그림을 보고 뺄셈식으로 바로 연결하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv2_longjump_who_diff',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 2,
      family: 'f_compare_diff',
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const pair = H.pickNames(rng, 2);
        const p1 = pair[0], p2 = pair[1];
        const m2 = rng.int(1, 2);
        const m1 = m2 + 1;
        const c2 = rng.int(20, 48);
        const c1 = c2 + rng.int(15, 38);
        const dM = m1 - m2;
        const dC = c1 - c2;
        const firstWins = rng.bool();
        const winner = firstWins ? p1 : p2;
        const loser = firstWins ? p2 : p1;
        const l1 = firstWins ? (m1 + ' m ' + c1 + ' cm') : (m2 + ' m ' + c2 + ' cm');
        const l2 = firstWins ? (m2 + ' m ' + c2 + ' cm') : (m1 + ' m ' + c1 + ' cm');
        const ans = winner + ', ' + dM + ' m ' + dC + ' cm';
        return {
          fp: 'u22_3_lj2_' + m1 + '_' + c1 + '_' + m2 + '_' + c2 + '_' + (firstWins ? '1' : '2'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l4',
          sourceTag: '익힘 47쪽 원형 · 멀리뛰기 비교',
          prompt: H.withJosa(p1, '은/는') + ' <b>' + l1 + '</b>, ' + H.withJosa(p2, '은/는') + ' <b>' + l2 + '</b>만큼 뛰었습니다. <b>누가, 얼마나 더 멀리</b> 뛰었는지 고르세요.',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: p1, value: firstWins ? (m1 * 100 + c1) : (m2 * 100 + c2), text: l1 },
              { label: p2, value: firstWins ? (m2 * 100 + c2) : (m1 * 100 + c1), text: l2 }
            ],
            diff: { fromIdx: firstWins ? 0 : 1, toIdx: firstWins ? 1 : 0, label: '차 = ?' }
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            loser + ', ' + dM + ' m ' + dC + ' cm',
            winner + ', ' + dM + ' m ' + (dC + 10) + ' cm',
            winner + ', ' + (dM + 1) + ' m ' + dC + ' cm'
          ]),
          answer: ans,
          answerDisplay: winner + ' (' + dM + ' m ' + dC + ' cm 더 멀리)',
          hints: [
            '두 기록을 비교하면 ' + H.withJosa(winner, '이/가') + ' 더 멀리 뛰었어요.',
            m1 + ' m ' + c1 + ' cm − ' + m2 + ' m ' + c2 + ' cm = ' + dM + ' m ' + dC + ' cm예요.'
          ],
          explanation: H.withJosa(winner, '이/가') + ' ' + m1 + ' m ' + c1 + ' cm − ' + m2 + ' m ' + c2 + ' cm = ' + dM + ' m ' + dC + ' cm 더 멀리 뛰었습니다.',
          parentTip: '익힘 47쪽 4번(누가, 얼마나 더 멀리 뛰었는지 구하기) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_3_lv2_diff_tape',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 2,
      family: 'f_compare_diff',
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const m2 = rng.int(1, 3);
        const m1 = m2 + rng.int(1, 3);
        const c2 = rng.int(1, 4) * 10 + rng.pick([0, 2, 5]);
        const c1 = c2 + rng.int(1, 4) * 10 + rng.pick([0, 3]);
        const a = m1 * 100 + c1;
        const b = m2 * 100 + c2;
        const diff = a - b;
        return {
          fp: 'u22_3_diff_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l4',
          sourceTag: '익힘 47쪽 원형 · 색테이프 차',
          prompt: '주황색 색테이프는 파란색 색테이프보다 몇 cm 더 긴가요?',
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
          answerDisplay: diff + ' cm (' + fmtLen(diff) + ')',
          hints: [
            '두 테이프의 길이를 cm로 바꾸면 ' + a + ' cm와 ' + b + ' cm예요.',
            a + ' − ' + b + ' = ' + diff + ' cm예요.'
          ],
          explanation: a + ' cm − ' + b + ' cm = ' + diff + ' cm(' + fmtLen(diff) + ') 더 깁니다.',
          parentTip: '익힘 47쪽 3번 원형입니다. ‘얼마나 더 긴가요?’는 뺄셈으로 구함을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv2_est_best_close',
      lessonIds: ['2-2-u3-l5'],
      level: 2,
      family: 'f_est_sense',
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const cases = [
          { item: '책상의 가로 길이', real: 65, cands: [62, 18, 140, 250] },
          { item: '교실 사물함의 높이', real: 120, cands: [115, 25, 350, 500] },
          { item: '초등 2학년 아이의 키', real: 128, cands: [130, 45, 290, 420] },
          { item: '줄넘기 줄의 길이', real: 210, cands: [200, 40, 600, 900] },
          { item: '우산의 길이', real: 75, cands: [80, 15, 220, 400] },
          { item: '수건의 가로 길이', real: 80, cands: [85, 12, 250, 450] }
        ];
        const c = rng.pick(cases);
        const ans = c.cands[0] + ' cm';
        const choices = rng.shuffle(c.cands.map(function (v) { return v + ' cm'; }));
        return {
          fp: 'u22_3_estb_' + c.item.slice(0, 4),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l5',
          sourceTag: '교과서 75쪽 · 어림하기',
          prompt: '<b>' + c.item + '</b>' + ko.j(c.item, '을/를') + ' 어림한 값으로 가장 알맞은 것을 고르세요.<br>(실제 길이: 약 ' + fmtLen(c.real) + ')',
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '실제 길이 ' + c.real + ' cm와 가장 가까운 수를 찾아요.',
            '가장 가까운 어림값은 ' + ans + '예요.'
          ],
          explanation: '실제 길이 ' + c.real + ' cm와 차이가 가장 작은 어림값은 ' + ans + '입니다.',
          parentTip: '어림하기는 실제 길이와 차이가 가장 작은 값을 고르는 감각 활동입니다.'
        };
      }
    },
    {
      id: 'u22_3_lv2_over_1m_all_chip',
      lessonIds: ['2-2-u3-l5'],
      level: 2,
      family: 'f_est_threshold',
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const labels = ['가', '나', '다', '라'];
        const okPool = ['교실 출입문의 높이', '교실 칠판 긴 쪽의 길이', '어른용 침대의 긴 쪽 길이', '승용차 한 대의 길이'];
        const noPool = ['내 운동화의 길이', '내 필통의 길이', '수학 교과서의 세로 길이', '새 연필 한 자루의 길이'];
        const hitCount = rng.pick([2, 3]);
        const pickedOk = rng.shuffle(okPool).slice(0, hitCount).map(function (t) { return { text: t, isOk: true }; });
        const pickedNo = rng.shuffle(noPool).slice(0, 4 - hitCount).map(function (t) { return { text: t, isOk: false }; });
        const items = rng.shuffle(pickedOk.concat(pickedNo));
        const hits = [];
        const clues = items.map(function (it, i) {
          if (it.isOk) hits.push(labels[i]);
          return '<b>' + labels[i] + '</b>: ' + it.text;
        });
        const ans = hits.join(' ');
        return {
          fp: 'u22_3_ov1c_' + hitCount + '_' + hits.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l5',
          sourceTag: '익힘 49쪽 원형 · 1 m보다 긴 것',
          prompt: '길이가 <b>1 m보다 긴 것</b>을 <b>모두</b> 찾아 기호를 고르세요.',
          visual: { type: 'clue-box', title: '네 가지 물건의 길이', clues: clues },
          inputType: 'chip-pad',
          chips: labels.slice(),
          chipSeparator: ' ',
          answer: ans,
          acceptAnswers: makePermAccepts(hits, ' '),
          answerDisplay: hits.join(', '),
          hints: [
            '양팔을 벌린 길이가 약 1 m(100 cm)예요. 그보다 긴 물건을 모두 찾아요.',
            '1 m보다 긴 것은 모두 ' + hits.length + '개예요.'
          ],
          explanation: '1 m보다 긴 것은 ' + hits.join(', ') + '입니다.',
          parentTip: '익힘 49쪽 3번 원형입니다. 주변 물건이 1 m보다 긴지 짧은지 기준과 비교해 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_lv2_over_10m_all_chip',
      lessonIds: ['2-2-u3-l6'],
      level: 2,
      family: 'f_est_threshold',
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const labels = ['가', '나', '다', '라'];
        const okPool = ['운동장 긴 쪽의 길이', '교실 3칸을 이어 놓은 복도 길이', '2학년 학생 20명이 양팔을 벌려 이어 선 길이', '기차 한 줄의 전체 길이'];
        const noPool = ['책가방 10개를 이어 놓은 길이', '방문의 높이', '교실 칠판의 가로 길이', '필통의 가로 길이'];
        const hitCount = rng.pick([2, 3]);
        const pickedOk = rng.shuffle(okPool).slice(0, hitCount).map(function (t) { return { text: t, isOk: true }; });
        const pickedNo = rng.shuffle(noPool).slice(0, 4 - hitCount).map(function (t) { return { text: t, isOk: false }; });
        const items = rng.shuffle(pickedOk.concat(pickedNo));
        const hits = [];
        const clues = items.map(function (it, i) {
          if (it.isOk) hits.push(labels[i]);
          return '<b>' + labels[i] + '</b>: ' + it.text;
        });
        const ans = hits.join(' ');
        return {
          fp: 'u22_3_ov10c_' + hitCount + '_' + hits.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l6',
          sourceTag: '익힘 51쪽 원형 · 10 m보다 긴 것',
          prompt: '길이가 <b>10 m보다 긴 것</b>을 <b>모두</b> 찾아 기호를 고르세요.',
          visual: { type: 'clue-box', title: '네 가지 길이 비교', clues: clues },
          inputType: 'chip-pad',
          chips: labels.slice(),
          chipSeparator: ' ',
          answer: ans,
          acceptAnswers: makePermAccepts(hits, ' '),
          answerDisplay: hits.join(', '),
          hints: [
            '버스 한 대 길이가 약 10 m예요. 책가방 10개는 약 4 m로 10 m보다 짧아요.',
            '10 m보다 긴 것은 모두 ' + hits.length + '개예요.'
          ],
          explanation: '10 m보다 긴 것은 ' + hits.join(', ') + '입니다.',
          parentTip: '익힘 51쪽 4번 원형입니다. 학생 20명 양팔(약 20 m)과 책가방 10개(약 4 m)를 비교해 보세요.'
        };
      }
    },
    {
      id: 'u22_3_lv2_carry_bridge_100cm',
      lessonIds: ['2-2-u3-l3'],
      level: 2,
      family: 'f_add_carry_bridge',
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const mSum = rng.int(2, 5);
        const cm1 = rng.pick([50, 60, 65, 70, 75, 80]);
        const cm2 = rng.pick([45, 50, 55, 60, 65].filter(function (v) { return cm1 + v > 100 && (cm1 + v) % 100 !== 0; }));
        const cmSum = cm1 + cm2;
        const ansM = mSum + 1;
        const ansCm = cmSum - 100;
        return {
          fp: 'u22_3_cbr100_' + mSum + '_' + cm1 + '_' + cm2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l3',
          sourceTag: '★개념 징검다리 · 100 cm 받아올림 바꾸기',
          prompt: 'm끼리 더했더니 <b>' + mSum + ' m</b>, cm끼리 더했더니 <b>' + cmSum + ' cm</b>가 되었습니다. 100 cm를 1 m로 받아올려 빈칸에 바르게 써넣으세요.',
          visual: { type: 'formula-card', html: '<b>' + mSum + ' m ' + cmSum + ' cm =</b> <span class="inline-blank sm"></span> <b>m</b> <span class="inline-blank sm"></span> <b>cm</b>' },
          inputType: 'multi-slot',
          slots: [
            { id: 'm', label: 'm', maxLen: 2 },
            { id: 'cm', label: 'cm', maxLen: 2 }
          ],
          answer: [String(ansM), String(ansCm)],
          answerDisplay: ansM + ' m ' + ansCm + ' cm',
          hints: [
            cmSum + ' cm는 100 cm(= 1 m)와 ' + ansCm + ' cm로 나눌 수 있어요.',
            mSum + ' m에 1 m를 올리면 ' + ansM + ' m ' + ansCm + ' cm예요.'
          ],
          explanation: cmSum + ' cm = 1 m ' + ansCm + ' cm이므로 ' + mSum + ' m에 1 m를 더하면 ' + ansM + ' m ' + ansCm + ' cm입니다.',
          parentTip: '받아올림 세로셈으로 넘어가기 전, 100 cm를 1 m로 묶어 올리는 중간 원리를 다지는 징검다리 문항입니다.'
        };
      }
    },
    {
      id: 'u22_3_lv2_borrow_bridge_1m',
      lessonIds: ['2-2-u3-l4'],
      level: 2,
      family: 'f_sub_borrow_bridge',
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const m = rng.int(2, 7);
        const cm = rng.pick([10, 15, 20, 25, 30, 35, 40]);
        const newM = m - 1;
        const newCm = 100 + cm;
        return {
          fp: 'u22_3_bbr1m_' + m + '_' + cm,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l4',
          sourceTag: '★개념 징검다리 · 1 m 받아내림 바꾸기',
          prompt: '길이의 차를 구할 때 cm끼리 뺄 수 없어 <b>1 m를 100 cm로 받아내림</b>하려고 합니다. 빈칸에 알맞은 수를 써넣으세요.',
          visual: { type: 'formula-card', html: '<b>' + m + ' m ' + cm + ' cm =</b> <span class="inline-blank sm"></span> <b>m</b> <span class="inline-blank sm"></span> <b>cm</b>' },
          inputType: 'multi-slot',
          slots: [
            { id: 'm', label: 'm', maxLen: 2 },
            { id: 'cm', label: 'cm', maxLen: 3 }
          ],
          answer: [String(newM), String(newCm)],
          answerDisplay: newM + ' m ' + newCm + ' cm',
          hints: [
            m + ' m에서 1 m를 빌려 주면 m는 ' + newM + ' m가 돼요.',
            '빌려 온 1 m는 100 cm이므로 원래 ' + cm + ' cm와 합치면 ' + newCm + ' cm가 돼요.'
          ],
          explanation: '1 m = 100 cm이므로 ' + m + ' m ' + cm + ' cm = ' + newM + ' m ' + newCm + ' cm로 바꿀 수 있습니다.',
          parentTip: '받아내림 뺄셈 전 ‘1 m를 빌려오면 10 cm가 아니라 100 cm가 된다’는 핵심 원리를 분리 연습합니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-2-u3', templates);
})(window);
