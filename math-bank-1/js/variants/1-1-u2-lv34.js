/* =========================================================
   js/variants/1-1-u2-lv34.js · 1학년 1학기 2단원 [여러 가지 모양] 변형·오개념 Lv.3~4 (5종)
   - 선행 금지: 평면도형 용어(삼각형·사각형·원), 직육면체·원기둥·구 금지 (상자·둥근기둥·공 모양만)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('1-1-u2', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u11_2_v3_count_rollable_all',
      lessonIds: ['1-1-u2-l2', '1-1-u2-l4'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const scenarios = [
          { items: [{ obj: 'box' }, { obj: 'can' }, { obj: 'ball' }, { obj: 'dice' }, { obj: 'log' }], rollCnt: 3, stackCnt: 4 },
          { items: [{ obj: 'giftbox' }, { obj: 'orange' }, { obj: 'drum' }, { obj: 'globe' }, { obj: 'milkcarton' }], rollCnt: 3, stackCnt: 3 },
          { items: [{ obj: 'box' }, { obj: 'dice' }, { obj: 'tissuebox' }, { obj: 'can' }, { obj: 'marble' }], rollCnt: 2, stackCnt: 4 }
        ];
        const sc = rng.pick(scenarios);
        const askRoll = rng.bool();
        const ans = askRoll ? sc.rollCnt : sc.stackCnt;
        const choices = H.buildNumChoices(rng, ans, [ans - 1, ans + 1, 5], { min: 1, max: 5, unit: '개' });
        return {
          fp: 'u11_2_v3_cra_' + sc.rollCnt + '_' + sc.stackCnt + '_' + (askRoll ? 'R' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l4',
          prompt: '그림의 5개 물건 중에서 <b>' + (askRoll ? '굴릴 수 있는' : '위로 쌓을 수 있는') + '</b> 물건은 모두 몇 개인가요?',
          speechText: '그림의 5개 물건 중에서 ' + (askRoll ? '굴릴 수 있는' : '위로 쌓을 수 있는') + ' 물건은 모두 몇 개인가요?',
          visual: { type: 'solid-shapes', items: sc.items },
          inputType: 'choice',
          choices: choices,
          answer: ans + '개',
          answerDisplay: ans + '개',
          hints: [
            askRoll ? '공 모양뿐만 아니라 둥근기둥 모양도 눕히면 굴릴 수 있어요!' : '상자 모양뿐만 아니라 둥근기둥 모양도 세우면 쌓을 수 있어요!',
            '5개 물건을 하나씩 확인하며 조건에 맞는 것을 세어 보세요.',
            '모두 ' + ans + '개예요.'
          ],
          explanation: (askRoll ? '둥근기둥 모양과 공 모양' : '상자 모양과 둥근기둥 모양') + '을 모두 세면 ' + ans + '개입니다.',
          parentTip: '둥근기둥 모양이 굴리기와 쌓기 양쪽에 모두 포함된다는 점이 핵심 함정입니다.'
        };
      }
    },
    {
      id: 'u11_2_v3_riddle_two_clues',
      lessonIds: ['1-1-u2-l2', '1-1-u2-l5'],
      level: 3,
      patternType: 'condition-filter',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const scenarios = [
          { clues: ['평평한 부분이 있어요.', '둥근 부분도 있어서 눕히면 굴러가요.'], ans: '둥근기둥 모양' },
          { clues: ['평평한 부분만 있어요.', '어느 쪽으로 놓아도 굴러가지 않아요.'], ans: '상자 모양' },
          { clues: ['뾰족한 부분이 하나도 없어요.', '어느 쪽으로 밀어도 잘 굴러가요.'], ans: '공 모양' }
        ];
        const sc = rng.pick(scenarios);
        const choices = H.buildConceptChoices(rng, sc.ans, ['상자 모양', '둥근기둥 모양', '공 모양', '알 수 없다']);
        return {
          fp: 'u11_2_v3_r2_' + sc.ans,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l5',
          prompt: '수수께끼 조건을 모두 만족하는 모양은 무엇인가요?',
          speechText: '두 가지 조건을 모두 만족하는 모양은 무엇인가요?',
          visual: { type: 'clue-box', title: '모양 수수께끼', clues: sc.clues },
          inputType: 'choice',
          choices: choices,
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '첫 번째 조건과 두 번째 조건을 모두 만족해야 해요.',
            sc.clues[0] + ' 그리고 ' + sc.clues[1],
            '정답은 ' + sc.ans + '이에요.'
          ],
          explanation: '두 조건을 모두 만족하는 모양은 ' + sc.ans + '입니다.',
          parentTip: '한 가지 조건만 보지 않고 두 조건을 교차해서 모양을 좁혀 가는 연습입니다.'
        };
      }
    },
    {
      id: 'u11_2_v3_stack_stability',
      lessonIds: ['1-1-u2-l4', '1-1-u2-l5'],
      level: 3,
      patternType: 'extra-info',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const scenarios = [
          {
            ans: '맨 아래에 상자 모양, 그 위에 둥근기둥 모양, 맨 위에 공 모양',
            wrongs: [
              '맨 아래에 공 모양, 그 위에 상자 모양, 맨 위에 둥근기둥 모양',
              '맨 아래에 공 모양, 그 위에 공 모양, 맨 위에 상자 모양',
              '맨 아래에 눕힌 둥근기둥, 그 위에 공 모양, 맨 위에 상자 모양'
            ]
          },
          {
            ans: '맨 아래에 세운 둥근기둥, 그 위에 상자 모양, 맨 위에 공 모양',
            wrongs: [
              '맨 아래에 공 모양, 그 위에 세운 둥근기둥, 맨 위에 상자 모양',
              '맨 아래에 공 모양, 그 위에 상자 모양, 맨 위에 공 모양',
              '맨 아래에 눕힌 둥근기둥, 그 위에 상자 모양, 맨 위에 공 모양'
            ]
          },
          {
            ans: '맨 아래에 큰 상자 모양, 그 위에 작은 상자 모양, 맨 위에 공 모양',
            wrongs: [
              '맨 아래에 공 모양, 그 위에 큰 상자 모양, 맨 위에 작은 상자 모양',
              '맨 아래에 작은 상자 모양, 그 위에 공 모양, 맨 위에 큰 상자 모양',
              '맨 아래에 공 모양, 그 위에 눕힌 둥근기둥, 맨 위에 상자 모양'
            ]
          }
        ];
        const sc = rng.pick(scenarios);
        const choices = H.buildConceptChoices(rng, sc.ans, sc.wrongs);
        return {
          fp: 'u11_2_v3_ss_' + sc.ans.slice(0, 10),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l4',
          prompt: '세 가지 모양을 위로 <b>쓰러지지 않고 가장 잘 쌓을 수 있는</b> 순서로 바른 것은 어느 것인가요?',
          speechText: '세 가지 모양을 쓰러지지 않고 가장 잘 쌓을 수 있는 순서를 고르세요.',
          visual: { type: 'solid-shapes', items: [{ label: '상자', obj: 'box' }, { label: '둥근기둥', obj: 'can' }, { label: '공', obj: 'ball' }] },
          inputType: 'choice',
          choices: choices,
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '공 모양은 둥글기만 해서 위에 다른 모양을 올려놓으면 굴러 떨어져요!',
            '따라서 공 모양은 반드시 맨 위에 놓아야 해요.',
            '평평한 부분이 있는 상자 모양이나 세운 둥근기둥을 아래에 놓아요.'
          ],
          explanation: '공 모양 위에는 쌓을 수 없으므로 공 모양을 맨 위에 두고 평평한 모양을 아래에 놓아야 합니다.',
          parentTip: '실제로 블록을 쌓을 때 어떤 모양이 바닥에 와야 튼튼한지 이야기해 보세요.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u11_2_v4_riddle_three_clues',
      lessonIds: ['1-1-u2-l5'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const scenarios = [
          {
            clues: ['상자 모양과 다르게 굴릴 수 있어요.', '공 모양과 다르게 위로 쌓을 수도 있어요.', '생활 속 물건으로 통조림 캔, 휴지심이 있어요.'],
            ans: '둥근기둥 모양'
          },
          {
            clues: ['둥근기둥 모양과 다르게 굴릴 수 없어요.', '공 모양과 다르게 뾰족한 부분이 있어요.', '생활 속 물건으로 주사위, 우유갑이 있어요.'],
            ans: '상자 모양'
          },
          {
            clues: ['상자 모양과 다르게 평평한 부분이 없어요.', '둥근기둥 모양과 다르게 위로 쌓기 어려워요.', '생활 속 물건으로 구슬, 오렌지가 있어요.'],
            ans: '공 모양'
          }
        ];
        const sc = rng.pick(scenarios);
        const choices = H.buildConceptChoices(rng, sc.ans, ['상자 모양', '둥근기둥 모양', '공 모양', '알 수 없다']);
        return {
          fp: 'u11_2_v4_r3_' + sc.ans,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l5',
          prompt: '세 가지 단서를 모두 만족하는 모양은 무엇인가요?',
          speechText: '세 가지 단서를 모두 만족하는 모양은 무엇인가요?',
          visual: { type: 'clue-box', title: '3단계 모양 추리', clues: sc.clues },
          inputType: 'choice',
          choices: choices,
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '첫 번째 단서에서 해당하지 않는 모양을 하나 지워 보세요.',
            '두 번째 단서에서 또 하나를 지우면 하나만 남아요.',
            '세 번째 생활 속 물건 단서로 확인하면 ' + sc.ans + '이에요!'
          ],
          explanation: '세 가지 단서를 모두 만족하는 모양은 ' + sc.ans + '입니다.',
          parentTip: '조건을 하나씩 읽으며 아닌 모양을 소거해 나가는 논리 추론을 연습해 보세요.'
        };
      }
    },
    {
      id: 'u11_2_v4_compare_two_sets',
      lessonIds: ['1-1-u2-l4', '1-1-u2-l5'],
      level: 4,
      patternType: 'case-count',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const scenarios = [
          {
            a: [{ obj: 'box' }, { obj: 'can' }, { obj: 'ball' }],
            b: [{ obj: 'dice' }, { obj: 'giftbox' }, { obj: 'drum' }],
            ask: '상자 모양',
            ans: 3,
            detail: '가에서 1개(상자) + 나에서 2개(주사위, 선물 상자) = 3개'
          },
          {
            a: [{ obj: 'can' }, { obj: 'log' }, { obj: 'ball' }],
            b: [{ obj: 'drum' }, { obj: 'box' }, { obj: 'roll' }],
            ask: '둥근기둥 모양',
            ans: 4,
            detail: '가에서 2개(캔, 통나무) + 나에서 2개(북, 휴지심) = 4개'
          },
          {
            a: [{ obj: 'ball' }, { obj: 'orange' }, { obj: 'can' }],
            b: [{ obj: 'marble' }, { obj: 'globe' }, { obj: 'dice' }],
            ask: '공 모양',
            ans: 4,
            detail: '가에서 2개(축구공, 오렌지) + 나에서 2개(구슬, 지구본) = 4개'
          }
        ];
        const sc = rng.pick(scenarios);
        const choices = H.buildNumChoices(rng, sc.ans, [sc.ans - 1, sc.ans + 1, 2], { min: 1, max: 6, unit: '개' });
        return {
          fp: 'u11_2_v4_c2s_' + sc.ask + '_' + sc.ans,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l5',
          prompt: '가 상자와 나 상자에 들어 있는 물건을 모두 합쳤을 때, <b>' + sc.ask + '</b>은 모두 몇 개인가요?',
          speechText: '가 상자와 나 상자에서 ' + sc.ask + '은 모두 몇 개인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: '+',
            items: [
              { label: '가 상자', visual: { type: 'solid-shapes', items: sc.a } },
              { label: '나 상자', visual: { type: 'solid-shapes', items: sc.b } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: sc.ans + '개',
          answerDisplay: sc.ans + '개',
          hints: [
            '가 상자에서 ' + sc.ask + '이 몇 개인지 먼저 세어 보세요.',
            '나 상자에서도 ' + sc.ask + '이 몇 개인지 세어 보세요.',
            sc.detail + '예요.'
          ],
          explanation: sc.detail + '이므로 모두 ' + sc.ans + '개입니다.',
          parentTip: '눕혀 있거나 크기가 다른 물건도 빠뜨리지 않고 두 상자에서 모두 세어 합하게 해 주세요.'
        };
      }
    }
  ]);
})(window);
