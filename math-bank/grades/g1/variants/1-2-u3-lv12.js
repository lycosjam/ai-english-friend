/* =========================================================
   js/variants/1-2-u3-lv12.js · 1학년 2학기 3단원 [모양과 시각] 변형·오개념 Lv.1~2 (8종)
   - 선행 금지: 정각·30분 외 몇 시 몇 분 금지, 변·꼭짓점·삼각형·사각형·원 용어 금지(네모·세모·동그라미만)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('1-2-u3', [
    /* ==================== Lv.1 기본변형 (4종) ==================== */
    {
      id: 'u12_3_v1_repr_clock_to_digital',
      lessonIds: ['1-2-u3-l4', '1-2-u3-l5'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const h = rng.int(1, 11);
        const isHalf = rng.bool();
        const m = isHalf ? 30 : 0;
        const ans = isHalf ? (h + '시 30분') : (h + '시');
        const nextH = h === 12 ? 1 : h + 1;
        const prevH = h === 1 ? 12 : h - 1;
        const misc = isHalf
          ? [nextH + '시 30분', h + '시', '6시 ' + (h === 6 ? '30분' : '')].filter(Boolean)
          : [h + '시 30분', nextH + '시', prevH + '시'];
        const choices = H.buildConceptChoices(rng, ans, misc, ['12시', '12시 30분', prevH + '시 30분']);
        return {
          fp: 'u12_3_v1_cd_' + h + '_' + m,
          lessonId: (ctx && ctx.lessonId) || (isHalf ? '1-2-u3-l5' : '1-2-u3-l4'),
          prompt: '시계가 가리키는 시각을 바르게 읽은 것은 어느 것인가요?',
          speechText: '시계가 가리키는 시각을 바르게 읽은 것은 어느 것인가요?',
          visual: { type: 'clock-diag', h: h, m: m, mode: 'normal' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '긴바늘이 12를 가리키면 정각, 6을 가리키면 30분이에요.',
            isHalf ? ('짧은바늘이 ' + h + '과 ' + nextH + ' 사이에 있어요.') : ('짧은바늘이 ' + h + '을 가리켜요.'),
            '따라서 ' + ans + '이에요.'
          ],
          explanation: '긴바늘이 ' + (isHalf ? '6(30분)' : '12(정각)') + ', 짧은바늘이 ' + (isHalf ? (h + '과 ' + nextH + ' 사이') : h) + '에 있으므로 ' + ans + '입니다.',
          parentTip: '짧은바늘(시)과 긴바늘(분)의 길이 차이를 먼저 짚고 읽게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_3_v1_repr_shape_count_canvas',
      lessonIds: ['1-2-u3-l1', '1-2-u3-l2'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const scenes = [
          {
            shapes: [
              { t: 'tri', x: 70, y: 12, w: 60, h: 48, color: '#F87171' },
              { t: 'square', x: 74, y: 60, w: 52, h: 52, color: '#60A5FA' },
              { t: 'circle', x: 24, y: 20, w: 28, h: 28, color: '#FBBF24' },
              { t: 'square', x: 140, y: 80, w: 32, h: 32, color: '#34D399' }
            ],
            counts: { '네모': 2, '세모': 1, '동그라미': 1 }
          },
          {
            shapes: [
              { t: 'rect', x: 30, y: 60, w: 120, h: 42, color: '#60A5FA' },
              { t: 'circle', x: 46, y: 98, w: 28, h: 28, color: '#334155' },
              { t: 'circle', x: 112, y: 98, w: 28, h: 28, color: '#334155' },
              { t: 'tri', x: 70, y: 26, w: 44, h: 34, color: '#F472B6' },
              { t: 'tri', x: 150, y: 64, w: 30, h: 30, color: '#FBBF24' }
            ],
            counts: { '네모': 1, '세모': 2, '동그라미': 2 }
          },
          {
            shapes: [
              { t: 'circle', x: 78, y: 14, w: 44, h: 44, color: '#FDE047' },
              { t: 'square', x: 74, y: 62, w: 52, h: 56, color: '#60A5FA' },
              { t: 'rect', x: 44, y: 66, w: 26, h: 16, color: '#34D399' },
              { t: 'rect', x: 130, y: 66, w: 26, h: 16, color: '#34D399' },
              { t: 'tri', x: 86, y: 120, w: 28, h: 24, color: '#F87171' }
            ],
            counts: { '네모': 3, '세모': 1, '동그라미': 1 }
          }
        ];
        const sc = rng.pick(scenes);
        const ask = rng.pick(['네모', '세모', '동그라미']);
        const ans = sc.counts[ask];
        const choices = H.buildNumChoices(rng, ans, [ans + 1, Math.max(0, ans - 1), sc.shapes.length], { min: 0, max: 6, unit: '개' });
        return {
          fp: 'u12_3_v1_scc_' + sc.shapes.length + '_' + ask + '_' + ans,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l2',
          prompt: '여러 가지 모양으로 꾸민 그림입니다. <b>' + ask + ' 모양</b>은 모두 몇 개 쓰였나요?',
          speechText: '그림에서 ' + ask + ' 모양은 모두 몇 개 쓰였나요?',
          visual: { type: 'shape-canvas', w: 200, h: 152, shapes: sc.shapes },
          inputType: 'choice',
          choices: choices,
          answer: ans + '개',
          answerDisplay: ans + '개',
          hints: [
            '크기나 색깔이 달라도 같은 ' + ask + ' 모양은 모두 세어야 해요.',
            '그림 위쪽부터 아래쪽으로 차례대로 ' + ask + ' 모양을 짚어 세어 보세요.',
            ask + ' 모양은 모두 ' + ans + '개예요.'
          ],
          explanation: '그림 속 ' + ask + ' 모양을 모두 세면 ' + ans + '개입니다.',
          parentTip: '길쭉한 네모도 네모 모양에 포함된다는 점을 함께 확인해 주세요.'
        };
      }
    },
    {
      id: 'u12_3_v1_misc_tilted_shape',
      lessonIds: ['1-2-u3-l1', '1-2-u3-l2'],
      level: 1,
      misconception: true,
      misconceptionCode: 'TILTED_SHAPE_REJECT',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const askSquare = rng.bool();
        const shapeName = askSquare ? '네모' : '세모';
        const rot1 = rng.pick([30, 45, 60]);
        const rot2 = rng.pick([15, 25, 90, 180]);
        const ans = rng.pick([2, 3]);
        const items = askSquare
          ? [
              { label: '가', shape: 'square', rot: 0 },
              { label: '나', shape: 'square', rot: rot1 },
              { label: '다', shape: 'circle', rot: 0 },
              { label: '라', shape: ans === 3 ? 'rect' : 'triangle', rot: rot2 }
            ]
          : [
              { label: '가', shape: 'triangle', rot: 0 },
              { label: '나', shape: 'triangle', rot: rot2 },
              { label: '다', shape: 'square', rot: 0 },
              { label: '라', shape: ans === 3 ? 'triangle' : 'circle', rot: rot1 }
            ];
        const choices = H.buildNumChoices(rng, ans, [1, ans === 3 ? 2 : 3, 4], { min: 1, max: 4, unit: '개' });
        return {
          fp: 'u12_3_v1_ts_' + (askSquare ? 'sq' : 'tri') + '_' + ans + '_' + rot1,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l1',
          prompt: H.withJosa(name, '이/가') + ' 기울어진 모양은 빼고 세어 <b>' + shapeName + ' 모양</b>이 1개라고 틀렸습니다. 기울어진 것까지 모두 세면 ' + shapeName + ' 모양은 몇 개인가요?',
          speechText: '그림에서 ' + shapeName + ' 모양은 모두 몇 개인가요?',
          visual: { type: 'flat-shapes', items: items },
          inputType: 'choice',
          choices: choices,
          answer: ans + '개',
          answerDisplay: ans + '개',
          hints: [
            '모양을 돌리거나 기울여 놓아도 같은 모양이에요!',
            '가, 나, 다, 라를 하나씩 돌려 보며 ' + shapeName + ' 모양인지 확인하세요.',
            shapeName + ' 모양은 모두 ' + ans + '개예요.'
          ],
          explanation: '돌리거나 기울여도 모양은 바뀌지 않으므로 ' + shapeName + ' 모양은 모두 ' + ans + '개입니다.',
          parentTip: '45도 돌린 네모(마름모 방향)나 거꾸로 된 세모도 같은 모양임을 종이를 직접 돌려 보여 주세요.'
        };
      }
    },
    {
      id: 'u12_3_v1_misc_half_next_hour',
      lessonIds: ['1-2-u3-l5'],
      level: 1,
      misconception: true,
      misconceptionCode: 'HALF_HOUR_NEXT_H',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const h = rng.int(2, 10);
        const nextH = h + 1;
        const ans = h + '시 30분';
        const wrongNext = nextH + '시 30분';
        const choices = H.buildConceptChoices(rng, ans, [wrongNext, h + '시', nextH + '시']);
        return {
          fp: 'u12_3_v1_hnh_' + h,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l5',
          prompt: H.withJosa(name, '이/가') + ' 짧은바늘이 ' + h + '과 ' + nextH + ' 사이에 있는 것을 보고 <b>' + wrongNext + '</b>이라고 잘못 읽었습니다. 바른 시각은 몇 시 몇 분인가요?',
          speechText: '시계가 가리키는 바른 시각은 몇 시 몇 분인가요?',
          visual: { type: 'clock-diag', h: h, m: 30, mode: 'normal', label: name + ': ' + wrongNext + '?' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '긴바늘이 6을 가리키므로 30분이에요.',
            '짧은바늘이 ' + h + '을 지나서 ' + nextH + '로 가는 중이므로 아직 ' + nextH + '시가 되지 않았어요!',
            '따라서 작은 쪽 숫자인 ' + h + '을 읽어 ' + ans + '이에요.'
          ],
          explanation: '짧은바늘이 ' + h + '과 ' + nextH + ' 사이에 있을 때는 이미 지난 숫자 ' + h + '을 읽어 ' + ans + '입니다.',
          parentTip: '3시 30분을 4시 30분으로 읽는 오개념이 매우 흔합니다. "아직 ' + nextH + '시에 도착 안 했어"라고 설명해 주세요.'
        };
      }
    },

    /* ==================== Lv.2 유형변형 (4종) ==================== */
    {
      id: 'u12_3_v2_misc_swapped_hands',
      lessonIds: ['1-2-u3-l4', '1-2-u3-l5'],
      level: 2,
      misconception: true,
      misconceptionCode: 'CLOCK_HANDS_SWAPPED',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const h = rng.pick([2, 3, 4, 8, 9, 10]);
        const choices = H.buildConceptChoices(
          rng,
          '가 (짧은바늘이 ' + h + ', 긴바늘이 12)',
          ['나 (긴바늘이 ' + h + ', 짧은바늘이 12)', '가와 나 모두 ' + h + '시', '둘 다 ' + h + '시가 아니다']
        );
        return {
          fp: 'u12_3_v2_sh_' + h,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l4',
          prompt: '<b>' + h + '시</b>를 바르게 나타낸 시계는 가와 나 중 어느 것인가요?',
          speechText: h + '시를 바르게 나타낸 시계는 가와 나 중 어느 것인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '가 시계', visual: { type: 'clock-diag', h: h, m: 0, mode: 'normal' } },
              { label: '나 시계', visual: { type: 'clock-diag', h: h, m: 0, mode: 'swapped' } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: '가 (짧은바늘이 ' + h + ', 긴바늘이 12)',
          answerDisplay: '가 시계',
          hints: [
            '정각에는 긴바늘이 12, 짧은바늘이 시 숫자를 가리켜야 해요.',
            '나 시계는 짧은바늘과 긴바늘이 거꾸로 바뀌어 있어요!',
            '바르게 나타낸 시계는 가 시계예요.'
          ],
          explanation: h + '시는 짧은바늘이 ' + h + ', 긴바늘이 12를 가리켜야 하므로 가 시계가 바릅니다.',
          parentTip: '짧은바늘과 긴바늘의 역할을 거꾸로 읽는 실수를 두 시계 비교로 바로잡아 주세요.'
        };
      }
    },
    {
      id: 'u12_3_v2_misc_stuck_hour',
      lessonIds: ['1-2-u3-l5', '1-2-u3-l6'],
      level: 2,
      misconception: true,
      misconceptionCode: 'STUCK_HOUR_HAND',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const h = rng.int(2, 9);
        const nextH = h + 1;
        const choices = H.buildConceptChoices(
          rng,
          '나 (짧은바늘이 ' + h + '과 ' + nextH + ' 사이)',
          ['가 (짧은바늘이 ' + h + '에 딱 멈춤)', '가와 나 모두 바르다', '둘 다 틀리다']
        );
        return {
          fp: 'u12_3_v2_sth_' + h,
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l5',
          prompt: '<b>' + h + '시 30분</b>을 바르게 나타낸 시계는 가와 나 중 어느 것인가요?',
          speechText: h + '시 30분을 바르게 나타낸 시계는 가와 나 중 어느 것인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '가 시계', visual: { type: 'clock-diag', h: h, m: 30, mode: 'stuck-hour' } },
              { label: '나 시계', visual: { type: 'clock-diag', h: h, m: 30, mode: 'normal' } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: '나 (짧은바늘이 ' + h + '과 ' + nextH + ' 사이)',
          answerDisplay: '나 시계',
          hints: [
            '긴바늘이 반 바퀴 돌아 6에 오면 짧은바늘도 다음 숫자 쪽으로 반만큼 움직여요.',
            '가 시계는 짧은바늘이 ' + h + '에 그대로 멈춰 있어서 틀렸어요.',
            '짧은바늘이 ' + h + '과 ' + nextH + ' 가운데에 있는 나 시계가 바르답니다!'
          ],
          explanation: h + '시 30분에는 짧은바늘이 ' + h + '과 ' + nextH + ' 한가운데를 가리켜야 하므로 나 시계가 바릅니다.',
          parentTip: '30분일 때 짧은바늘도 두 숫자 중간으로 이동한다는 사실을 오류 시계와 비교해 보여 주세요.'
        };
      }
    },
    {
      id: 'u12_3_v2_geoboard_complete',
      lessonIds: ['1-2-u3-l1', '1-2-u3-l2'],
      level: 2,
      patternType: 'blank-shift',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const scenarios = [
          {
            shape: '네모',
            open: [[1, 1], [3, 1], [3, 3]],
            points: [
              { pos: [1, 3], label: '㉠' },
              { pos: [2, 4], label: '㉡' },
              { pos: [0, 2], label: '㉢' },
              { pos: [4, 2], label: '㉣' }
            ],
            ans: '㉠'
          },
          {
            shape: '네모',
            open: [[2, 0], [4, 2], [2, 4]],
            points: [
              { pos: [0, 2], label: '㉠' },
              { pos: [1, 1], label: '㉡' },
              { pos: [1, 3], label: '㉢' },
              { pos: [2, 2], label: '㉣' }
            ],
            ans: '㉠'
          },
          {
            shape: '세모',
            open: [[1, 3], [4, 3]],
            points: [
              { pos: [2, 1], label: '㉠' },
              { pos: [2, 3], label: '㉡' },
              { pos: [3, 3], label: '㉢' },
              { pos: [0, 3], label: '㉣' }
            ],
            ans: '㉠'
          }
        ];
        const sc = rng.pick(scenarios);
        const choices = H.buildConceptChoices(rng, sc.ans, ['㉡', '㉢', '㉣']);
        return {
          fp: 'u12_3_v2_geo_' + sc.shape + '_' + sc.open[0].join(''),
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l2',
          prompt: '점판의 선 끝을 점 하나와 곧은 선으로 이어 반듯한 <b>' + sc.shape + ' 모양</b>을 완성하려고 합니다. 이어야 할 점은 어느 것인가요?',
          speechText: '점판에서 반듯한 ' + sc.shape + ' 모양을 완성하려면 어느 점과 이어야 할까요?',
          visual: {
            type: 'geoboard-dots',
            cols: 5,
            rows: 5,
            openPaths: [{ points: sc.open, color: '#2563EB' }],
            points: sc.points
          },
          inputType: 'choice',
          choices: choices,
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '기울어져 있어도 네모나 세모 모양이 반듯하게 닫히는지 살펴보세요.',
            sc.shape === '세모' ? '이미 그어진 선과 일직선 위에 있는 점은 세모가 되지 않아요.' : '마주 보는 선이 반듯하게 짝을 이루는 점을 찾아보세요.',
            '알맞은 점은 ' + sc.ans + '이에요.'
          ],
          explanation: '점 ' + sc.ans + '과 이으면 반듯한 ' + sc.shape + ' 모양이 완성됩니다.',
          parentTip: '점판 위에서 선을 이어 보며 기울어진 네모·세모 모양도 자연스럽게 익히게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_3_v2_half_hour_later',
      lessonIds: ['1-2-u3-l5', '1-2-u3-l6'],
      level: 2,
      patternType: 'blank-shift',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const h = rng.int(1, 10);
        const startHalf = rng.bool();
        const ans = startHalf ? ((h + 1) + '시') : (h + '시 30분');
        const choices = H.buildConceptChoices(
          rng,
          ans,
          [startHalf ? (h + '시') : ((h + 1) + '시'), (h + 1) + '시 30분', h + '시 30분'],
          [(h + 2) + '시']
        );
        return {
          fp: 'u12_3_v2_hl_' + h + '_' + (startHalf ? '30' : '00'),
          lessonId: (ctx && ctx.lessonId) || '1-2-u3-l6',
          prompt: '지금 시계가 가리키는 시각에서 <b>30분 뒤</b>의 시각은 몇 시 몇 분인가요?',
          speechText: '지금 시계가 가리키는 시각에서 30분 뒤는 몇 시 몇 분인가요?',
          visual: { type: 'clock-diag', h: h, m: startHalf ? 30 : 0, mode: 'normal' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '지금 시계의 시각은 ' + (startHalf ? (h + '시 30분') : (h + '시')) + '이에요.',
            '30분이 지나면 긴바늘이 시계를 반 바퀴 더 돌아요.',
            '따라서 30분 뒤는 ' + ans + '이에요.'
          ],
          explanation: (startHalf ? (h + '시 30분') : (h + '시')) + '에서 30분이 지나면 ' + ans + '입니다.',
          parentTip: '정각 → 30분 → 다음 정각으로 30분씩 건너뛰는 감각을 시계 바늘로 익혀 주세요.'
        };
      }
    }
  ]);
})(window);
