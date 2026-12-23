/* =========================================================
   grades/g2/variants/2-2-u6-lv34.js · 2학년 2학기 6단원 [규칙 찾기] 변형·오개념·PDF전용 Lv.3~4 (13종)
   - 공용 11종(Lv.3 6 + Lv.4 5) + PDF전용(paperOnly) 2종 (쌓기나무 규칙 서술 · 생활 속 규칙 쓰기)
   - 덧셈표 ↘ +2 원리 진단, N−1 버스 간격 오개념, 4×4 교차 격자, 가려진 덧셈/곱셈표 머리수 역추론 포함
   - 선행·표현 금지: 수열 공식·수열/등차/등비 용어, 문자식(n, x, y), ÷ 기호, UI 버튼 문구 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  const TILES = [
    { shape: 'circle', color: '#EF4444', name: '빨강 ●' },
    { shape: 'square', color: '#3B82F6', name: '파랑 ■' },
    { shape: 'triangle', color: '#10B981', name: '초록 ▲' },
    { shape: 'star', color: '#F59E0B', name: '노랑 ★' }
  ];

  function stairBlocks(step) {
    const out = [];
    for (let c = 0; c < step; c++) {
      for (let r = 0; r <= c; r++) out.push([c, r]);
    }
    return out;
  }

  function makeRowBlocks(cols, rows) {
    const out = [];
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) out.push([c, r]);
    }
    return out;
  }

  MathBank.helpers.registerVariants('2-2-u6', [
    /* ==================== Lv.3 응용변형·오개념·PDF전용 (8종) ==================== */
    {
      id: 'u22_6_v3_two_prop_strip_next',
      lessonIds: ['2-2-u6-l1', '2-2-u6-l7'],
      level: 3,
      family: 'f_pat_2prop',
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const shapes = [
          { shape: 'circle', label: '동그라미' },
          { shape: 'triangle', label: '세모' }
        ];
        const colors = [
          { color: '#EF4444', label: '빨간' },
          { color: '#3B82F6', label: '파란' },
          { color: '#F59E0B', label: '노란' }
        ];
        const showLen = 5;
        const items = [];
        for (let i = 0; i < showLen; i++) {
          items.push({ shape: shapes[i % 2].shape, color: colors[i % 3].color });
        }
        items.push({ blank: true, mark: '?' });
        const ans = colors[showLen % 3].label + ' ' + shapes[showLen % 2].label;
        return {
          fp: 'u22_6_v3_2pn_' + showLen,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l1',
          sourceTag: '★징검다리 응용 · 모양+색 두 가지 규칙',
          prompt: '모양은 <b>2개씩</b>(동그라미·세모), 색깔은 <b>3개씩</b>(빨강·파랑·노랑) 번갈아 바뀝니다. 바로 다음 <b>?</b> 자리에 올 무늬는 무엇인가요?',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            colors[(showLen + 1) % 3].label + ' ' + shapes[showLen % 2].label,
            colors[showLen % 3].label + ' ' + shapes[(showLen + 1) % 2].label,
            colors[(showLen + 2) % 3].label + ' ' + shapes[(showLen + 1) % 2].label
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '모양만 따로 보면 동그라미·세모가 번갈아 나오므로 6번째는 ' + shapes[showLen % 2].label + '예요.',
            '색깔만 따로 보면 빨강·파랑·노랑이 3개씩 반복되므로 6번째는 ' + colors[showLen % 3].label + '색이에요.'
          ],
          explanation: '6번째 자리는 모양이 ' + shapes[showLen % 2].label + ', 색깔이 ' + colors[showLen % 3].label + '색이므로 ' + ans + '입니다.',
          parentTip: '두 가지 규칙이 겹친 무늬를 ‘모양 따로, 색깔 따로’ 나누어 보는 징검다리 연습입니다.'
        };
      }
    },
    {
      id: 'u22_6_v3_blocks_find_step_num',
      lessonIds: ['2-2-u6-l3', '2-2-u6-l7'],
      level: 3,
      family: 'f_blocks_grow',
      patternType: 'reverse-word',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const start = rng.pick([2, 3]);
        const diff = rng.pick([2, 3]);
        const targetStep = rng.pick([5, 6]);
        const targetCount = start + diff * (targetStep - 1);
        const stepLabel = targetStep === 5 ? '다섯째' : '여섯째';
        return {
          fp: 'u22_6_v3_bfsn_' + start + '_' + diff + '_' + targetStep,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l3',
          sourceTag: '★개념 응용 · 개수로 단계 역추론',
          prompt: '쌓기나무를 첫째 <b>' + start + '개</b>에서 시작해 단계마다 <b>' + diff + '개씩</b> 늘려 쌓았습니다. 쌓기나무가 딱 <b>' + targetCount + '개</b> 쓰인 모양은 몇째 모양인가요?',
          visual: {
            type: 'skip-train',
            items: [
              { val: '1째:' + start },
              { val: '2째:' + (start + diff) },
              { val: '3째:' + (start + diff * 2) },
              { val: '?째:' + targetCount, blank: true }
            ]
          },
          inputType: 'keypad',
          answerUnit: '째',
          answer: String(targetStep),
          answerDisplay: stepLabel + ' (' + targetStep + '째)',
          hints: [
            diff + '씩 더해 가며 ' + targetCount + '개가 몇째에서 나오는지 차례로 세어 보세요.',
            '4째 ' + (start + diff * 3) + '개, 5째 ' + (start + diff * 4) + '개' + (targetStep === 6 ? (', 6째 ' + targetCount + '개') : '') + '!'
          ],
          explanation: start + '에서 ' + diff + '씩 더해 가면 ' + targetStep + '째 모양이 ' + targetCount + '개입니다.',
          parentTip: '‘몇째→개수’의 반대 방향인 ‘개수→몇째’ 역추론으로 규칙을 탄탄히 다집니다.'
        };
      }
    },
    {
      id: 'u22_6_v3_add_table_diag_rule_cmp',
      lessonIds: ['2-2-u6-l4', '2-2-u6-l7'],
      level: 3,
      family: 'f_add_diag',
      patternType: 'composite-interpret',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const r0 = rng.int(2, 6), c0 = rng.int(2, 6);
        const rows = [r0, r0 + 1, r0 + 2, r0 + 3];
        const cols = [c0, c0 + 1, c0 + 2, c0 + 3];
        const vA = rows[3] + cols[3];
        const vB = rows[3] + cols[0];
        const ans = vA + vB;
        return {
          fp: 'u22_6_v3_atdc_' + r0 + '_' + c0,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l4',
          prompt: '덧셈표에서 ↘ 대각선 끝 칸 <b>㉠</b>과 ↙ 대각선 끝 칸 <b>㉡</b>의 <b>합(㉠ + ㉡)</b>은 얼마인가요?',
          visual: {
            type: 'add-mul-table',
            op: '+',
            rows: rows,
            cols: cols,
            hideList: [{ r: 3, c: 3, mark: '㉠' }, { r: 3, c: 0, mark: '㉡' }]
          },
          inputType: 'choice',
          choices: H.buildNumChoices(rng, ans, [ans - 2, ans + 2, vA - vB], { min: 4, max: 60 }),
          answer: String(ans),
          answerDisplay: ans + ' (㉠=' + vA + ', ㉡=' + vB + ')',
          hints: [
            '↘ 대각선은 +2씩 커져 ㉠ = ' + vA + ', ↙ 대각선은 모두 같아 ㉡ = ' + vB + '이에요.',
            '㉠ + ㉡ = ' + vA + ' + ' + vB + ' = ' + ans + '이에요.'
          ],
          explanation: '㉠ = ' + vA + ', ㉡ = ' + vB + '이므로 ㉠ + ㉡ = ' + ans + '입니다.',
          parentTip: '덧셈표의 두 대각선 규칙(↘는 +2, ↙는 모두 같음)을 함께 활용하는 응용 문제입니다.'
        };
      }
    },
    {
      id: 'u22_6_v3_misc_add_diag_why',
      lessonIds: ['2-2-u6-l4'],
      level: 3,
      family: 'f_add_diag',
      misconception: true,
      misconceptionCode: 'ADD_TABLE_SE_DIAG_PLUS1_ERR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const r0 = rng.int(1, 5), c0 = rng.int(1, 5);
        const rows = [r0, r0 + 1, r0 + 2];
        const cols = [c0, c0 + 1, c0 + 2];
        const ans = '오른쪽으로 1 커지고 아래쪽으로도 1 커지므로 합쳐서 2씩 커짐';
        return {
          fp: 'u22_6_v3_adw_' + r0 + '_' + c0,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l4',
          sourceTag: '★개념 특화 · 덧셈표 ↘ 대각선 +2 원리 진단',
          prompt: H.withJosa(name, '이/가') + ' 덧셈표의 노란 <b>↘ 대각선</b>도 한 칸씩 이동하니까 <b>1씩 커진다</b>고 잘못 말했습니다. 실제로 2씩 커지는 까닭은?',
          visual: {
            type: 'rule-table-custom',
            op: '+',
            rows: rows,
            cols: cols,
            highlightCells: [
              { r: 0, c: 0, color: '#FEF08A' },
              { r: 1, c: 1, color: '#FEF08A' },
              { r: 2, c: 2, color: '#FEF08A' }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '오른쪽으로 2 커지고 아래쪽은 변하지 않기 때문',
            '대각선 ↘은 왼쪽으로 1 작아지고 아래로 1 커지기 때문',
            '덧셈표는 모든 방향이 다 2씩 커지기 때문'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '↘ 대각선으로 한 칸 이동하는 것은 ‘오른쪽으로 1칸(+1) + 아래로 1칸(+1)’을 함께 움직이는 것과 같아요!'
          ],
          explanation: '오른쪽으로 +1, 아래쪽으로 +1이 동시에 더해지므로 ↘ 대각선 방향은 2씩 커집니다.',
          parentTip: '‘왜 ↘는 +2이고 ↙는 0(같음)인가?’를 두 방향 이동의 결합으로 이해하는 핵심 원리입니다.'
        };
      }
    },
    {
      id: 'u22_6_v3_mul_table_missing_header',
      lessonIds: ['2-2-u6-l5', '2-2-u6-l7'],
      level: 3,
      family: 'f_mul_rule',
      patternType: 'reverse-word',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const dan = rng.int(3, 7);
        const c0 = rng.int(2, 5);
        const rows = [dan, dan + 1, dan + 2];
        const cols = [c0, c0 + 1, c0 + 2];
        const ans = dan + '단';
        return {
          fp: 'u22_6_v3_mtmh_' + dan + '_' + c0,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          prompt: '머리수가 가려진 곱셈표의 일부분입니다. <b>맨 위 가로줄</b>은 몇 단 곱셈구구일까요?',
          visual: { type: 'add-mul-table', op: '×', hideHeaders: true, rows: rows, cols: cols, hideList: [] },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [(dan + 1) + '단', (dan + 2) + '단', (dan - 1) + '단']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '맨 위 가로줄의 이웃한 두 수의 차(' + (dan * (c0 + 1)) + ' − ' + (dan * c0) + ' = ' + dan + ')가 곧 단이에요!'
          ],
          explanation: '맨 위 가로줄의 수가 ' + dan + '씩 커지므로 ' + ans + '입니다.',
          parentTip: '머리줄이 없어도 가로줄의 증가 폭을 보고 몇 단인지 추론하는 연습입니다.'
        };
      }
    },
    {
      id: 'u22_6_v3_misc_bus_nth_gap_why',
      lessonIds: ['2-2-u6-l6', '2-2-u6-l7'],
      level: 3,
      family: 'f_bus_time',
      misconception: true,
      misconceptionCode: 'BUS_NTH_GAP_OFF_BY_ONE',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const startH = rng.pick([8, 9]);
        const ans = '첫차가 ' + startH + '시 정각이므로 5번째 버스까지는 15분이 5번이 아니라 4번만 지남';
        return {
          fp: 'u22_6_v3_bngw_' + startH,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          sourceTag: '★개념 특화 · 버스 차례 간격(N−1) 오개념',
          prompt: '첫차가 <b>' + startH + '시 정각</b>이고 15분마다 출발하는 버스의 <b>5번째 출발 시각</b>을 ' + H.withJosa(name, '이/가') + ' “15분씩 5번 지나니까 <b>' + (startH + 1) + '시 15분</b>이야!”라고 잘못 말했습니다. 틀린 까닭은?',
          visual: {
            type: 'skip-train',
            items: [
              { val: '1째 ' + startH + ':00' },
              { val: '2째 ' + startH + ':15' },
              { val: '3째 ' + startH + ':30' },
              { val: '4째 ' + startH + ':45' },
              { val: '5째 ?', blank: true }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '버스가 15분이 아니라 20분마다 출발하기 때문',
            '1시간이 100분인데 60분으로 계산했기 때문',
            '5번째 버스이므로 ' + (startH + 1) + '시 15분이 바른 시각임'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 시각: ' + (startH + 1) + '시 정각)',
          hints: [
            '1번째가 시작 시각(' + startH + ':00)이므로 1째→2째→3째→4째→5째 사이 간격은 4번(60분)이에요!'
          ],
          explanation: '첫차가 ' + startH + '시 정각이므로 5번째 버스는 15분이 4번(60분) 지난 ' + (startH + 1) + '시 정각에 출발합니다.',
          parentTip: '‘5번째 = 간격 4번’의 간격 원리를 버스 시간표로 자연스럽게 진단합니다.'
        };
      }
    },
    {
      id: 'u22_6_p3_write_blocks_rule',
      lessonIds: ['2-2-u6-l3', '2-2-u6-l7'],
      level: 3,
      family: 'f_blocks_grow',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const step = rng.pick([2, 3]);
        const steps = [
          { label: '첫째 (' + step + '개)', blocks: makeRowBlocks(1, step) },
          { label: '둘째 (' + (step * 2) + '개)', blocks: makeRowBlocks(2, step) },
          { label: '셋째 (' + (step * 3) + '개)', blocks: makeRowBlocks(3, step) }
        ];
        const nextAns = step * 4;
        return {
          fp: 'u22_6_p3_wbr_' + step,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l3',
          paperOnly: true,
          sourceTag: '교과서 137·144쪽 원형 · PDF 쌓기나무 규칙 서술',
          prompt: '쌓기나무를 쌓은 <b>규칙을 글로 설명</b>하고, <b>넷째</b> 모양에 필요한 쌓기나무는 모두 몇 개인지 써 보세요.',
          visual: { type: 'block-steps', steps: steps },
          inputType: 'paper-write',
          needsAnswerBox: true,
          answerPrefix: '넷째 모양:',
          answerUnit: '개',
          writeLines: 2,
          writeLabel: '쌓기나무를 쌓은 규칙 설명하기',
          answer: String(nextAns),
          answerDisplay: nextAns + '개 (예시 규칙: 오른쪽으로 갈수록 쌓기나무가 ' + step + '개씩 늘어납니다.)',
          hints: ['첫째→둘째→셋째로 갈 때 몇 개씩, 어느 방향으로 늘어나는지 문장으로 적어 보세요.'],
          explanation: '단계마다 ' + step + '개씩 늘어나므로 넷째 모양은 ' + nextAns + '개입니다.',
          scoringCriteria: '넷째 개수 ' + nextAns + '개 정확 기재 + “' + step + '개씩 늘어난다” 취지 서술 시 정답',
          parentTip: '교과서 137쪽 2번·144쪽 3번(쌓기나무 규칙 설명하고 다음 개수 구하기) PDF 원형입니다.'
        };
      }
    },
    {
      id: 'u22_6_p3_write_life_rule',
      lessonIds: ['2-2-u6-l6', '2-2-u6-l7'],
      level: 3,
      family: 'f_life_grid',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        return {
          fp: 'u22_6_p3_wlr',
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          paperOnly: true,
          sourceTag: '교과서 143쪽 원형 · PDF 달력 규칙 찾아 쓰기',
          prompt: '달력에서 찾을 수 있는 <b>수의 규칙을 2가지 이상</b> 찾아 글로 써 보세요.<br><span class="prompt-hi">보기: 오른쪽으로 1칸 갈 때마다 날짜가 1씩 커집니다.</span>',
          visual: {
            type: 'mini-calendar',
            month: 12, startDow: 1, daysInMonth: 31,
            highlights: [{ day: 7, tag: '일' }, { day: 14, tag: '일' }]
          },
          inputType: 'paper-write',
          writeLines: 3,
          writeLabel: '달력에서 찾은 규칙 2가지 이상',
          answer: '예: 아래로 1칸 갈 때마다 7씩 커집니다. / ↘ 대각선으로 갈 때마다 8씩 커집니다.',
          answerDisplay: '예시: ① 아래로 1칸마다 7씩 커진다 ② ↘ 대각선으로 8씩 커진다 ③ ↙ 대각선으로 6씩 커진다 ④ 일요일은 7일마다 반복된다',
          hints: ['가로(+1), 세로(+7), 대각선(↘ +8, ↙ +6), 요일 반복(7일마다) 중 2가지를 골라 적어 보세요.'],
          explanation: '달력의 가로·세로·대각선·요일 반복 중 2가지 이상을 정확히 서술하면 됩니다.',
          scoringCriteria: '달력의 올바른 규칙(+1, +7, ↘ +8, ↙ +6, 요일 7일 주기 등) 2가지 이상 작성 시 정답',
          parentTip: '교과서 143쪽 2번(달력에서 찾을 수 있는 규칙 쓰기) PDF 원형입니다.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (5종) ==================== */
    {
      id: 'u22_6_v4_pattern_two_props_nth',
      lessonIds: ['2-2-u6-l1', '2-2-u6-l7'],
      level: 4,
      family: 'f_nth_shape',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const shapePair = rng.pick([
          [{ shape: 'circle', label: '동그라미' }, { shape: 'triangle', label: '세모' }],
          [{ shape: 'square', label: '네모' }, { shape: 'star', label: '별' }]
        ]);
        const colors = [
          { color: '#EF4444', label: '빨간' },
          { color: '#3B82F6', label: '파란' },
          { color: '#F59E0B', label: '노란' }
        ];
        const items = [];
        for (let i = 0; i < 6; i++) {
          items.push({ shape: shapePair[i % 2].shape, color: colors[i % 3].color });
        }
        const nth = rng.pick([7, 8, 9, 10]);
        const idx = nth - 1;
        const ansShape = shapePair[idx % 2];
        const ansColor = colors[idx % 3];
        const ans = ansColor.label + ' ' + ansShape.label;
        const otherShape = shapePair[(idx + 1) % 2];
        const otherColor = colors[(idx + 1) % 3];
        const thirdColor = colors[(idx + 2) % 3];
        return {
          fp: 'u22_6_v4_2prop_' + shapePair[0].shape + '_' + nth,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l1',
          sourceTag: '★심화 · 두 가지 주기 동시 추론',
          prompt: '모양은 <b>2개씩</b>(' + shapePair[0].label + '·' + shapePair[1].label + '), 색깔은 <b>3개씩</b>(빨강·파랑·노랑) 번갈아 반복됩니다. <b>' + nth + '번째</b>에 올 무늬는 무엇인가요?',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            otherColor.label + ' ' + ansShape.label,
            ansColor.label + ' ' + otherShape.label,
            thirdColor.label + ' ' + otherShape.label
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '모양은 2개마다(홀수=' + shapePair[0].label + ', 짝수=' + shapePair[1].label + '), 색깔은 3개마다 반복돼요.'
          ],
          explanation: '모양은 2개마다, 색깔은 3개마다 반복되므로 ' + nth + '번째는 ' + ans + '입니다.',
          parentTip: '두 가지 규칙이 겹칠 때는 모양 규칙과 색깔 규칙을 따로 나누어 찾으면 쉽게 해결됩니다.'
        };
      }
    },
    {
      id: 'u22_6_v4_grid_two_blanks_rule',
      lessonIds: ['2-2-u6-l2', '2-2-u6-l7'],
      level: 4,
      family: 'f_grid_far',
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const ord = rng.shuffle(TILES).slice(0, 4);
        const grid = [];
        for (let r = 0; r < 4; r++) {
          const row = [];
          for (let c = 0; c < 4; c++) {
            if (r === 2 && c === 2) row.push({ blank: true, mark: '㉠' });
            else if (r === 3 && c === 3) row.push({ blank: true, mark: '㉡' });
            else row.push(ord[(r + c) % 4]);
          }
          grid.push(row);
        }
        const v1 = ord[(2 + 2) % 4];
        const v2 = ord[(3 + 3) % 4];
        const ans = '㉠ ' + v1.name + ', ㉡ ' + v2.name;
        return {
          fp: 'u22_6_v4_g2b_' + ord[0].shape + '_' + ord[2].shape,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l2',
          sourceTag: '★심화 · 4×4 격자 두 빈칸 동시 추론',
          prompt: '4가지 모양이 한 칸씩 밀리며 놓인 4×4 무늬판입니다. <b>㉠</b>과 <b>㉡</b>에 알맞은 모양 짝을 고르세요.',
          visual: { type: 'pattern-grid', grid: grid },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '㉠ ' + v2.name + ', ㉡ ' + v1.name,
            '㉠ ' + v1.name + ', ㉡ ' + ord[1].name,
            '㉠ ' + ord[3].name + ', ㉡ ' + v2.name
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '↙ 대각선 방향이 모두 똑같은 모양이에요!',
            '㉠의 오른쪽 위 대각선 칸을 보면 ' + v1.name + ', ㉡은 ' + v2.name + '이에요.'
          ],
          explanation: '가로·세로 1칸 밀림 규칙과 ↙ 대각선 규칙을 적용하면 ' + ans + '입니다.',
          parentTip: '4×4 큰 무늬판에서 ↙ 대각선 규칙으로 두 빈칸을 동시에 추론하는 2차시 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u22_6_v4_stair_diff_steps',
      lessonIds: ['2-2-u6-l3', '2-2-u6-l7'],
      level: 4,
      family: 'f_blocks_sum',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const scenarios = [
          { s1: 3, s2: 5, v1: 6, v2: 15, ans: 9, label: '셋째 모양과 다섯째 모양' },
          { s1: 2, s2: 4, v1: 3, v2: 10, ans: 7, label: '둘째 모양과 넷째 모양' },
          { s1: 4, s2: 5, v1: 10, v2: 15, ans: 5, label: '넷째 모양과 다섯째 모양' }
        ];
        const sc = rng.pick(scenarios);
        return {
          fp: 'u22_6_v4_sds_' + sc.s1 + '_' + sc.s2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l3',
          sourceTag: '★심화 · 계단 모양 두 단계 개수 차',
          prompt: '계단 모양 쌓기나무 규칙에서 <b>' + sc.label + '</b>에 쓰인 쌓기나무 개수의 <b>차</b>는 몇 개인가요?',
          visual: {
            type: 'block-steps',
            steps: [
              { label: '첫째(1개)', blocks: stairBlocks(1) },
              { label: '둘째(3개)', blocks: stairBlocks(2) },
              { label: '셋째(6개)', blocks: stairBlocks(3) }
            ]
          },
          inputType: 'choice',
          choices: H.buildNumChoices(rng, sc.ans, [sc.ans - 1, sc.ans + 1, sc.v2], { min: 1, max: 20, unit: '개' }),
          answer: sc.ans + '개',
          answerDisplay: sc.ans + '개',
          hints: [
            '각 단계의 개수는 1, 3, 6, 10, 15개로 늘어나요.',
            sc.v2 + ' − ' + sc.v1 + ' = ' + sc.ans + '개예요.'
          ],
          explanation: sc.v2 + ' − ' + sc.v1 + ' = ' + sc.ans + '개입니다.',
          parentTip: '계단 모양의 각 단계 개수(1, 3, 6, 10, 15)를 먼저 구한 뒤 차를 계산하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_6_v4_custom_add_header_infer',
      lessonIds: ['2-2-u6-l4', '2-2-u6-l7'],
      level: 4,
      family: 'f_add_infer',
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const stepR = rng.pick([2, 3]);
        const r0 = rng.pick([1, 2]);
        const rows = [r0, r0 + stepR, r0 + stepR * 2];
        const cols = [2, 4, 6];
        const ansA = rows[1];
        const ansB = rows[2];
        return {
          fp: 'u22_6_v4_cahi_' + r0 + '_' + stepR,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l4',
          sourceTag: '★심화 · 교과서 139쪽 덧셈표 머리수 역추론',
          prompt: '세로 머리수 <b>㉠, ㉡</b>이 가려진 덧셈표입니다. 표 안의 수를 보고 <b>㉠</b>과 <b>㉡</b>에 알맞은 수를 차례로 써넣으세요.',
          visual: {
            type: 'rule-table-custom',
            op: '+',
            title: '가려진 세로 머리수 찾기',
            rows: rows,
            cols: cols,
            hideRowHeaders: [1, 2],
            rowHeaderMarks: { 1: '㉠', 2: '㉡' }
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 2 },
            { id: 'b', label: '㉡', maxLen: 2 }
          ],
          answer: [String(ansA), String(ansB)],
          answerDisplay: '㉠=' + ansA + ', ㉡=' + ansB,
          hints: [
            '㉠ + 2 = ' + (ansA + 2) + '이므로 ㉠ = ' + ansA + '이에요.',
            '세로로 ' + stepR + '씩 커지므로 ㉡ = ' + ansA + ' + ' + stepR + ' = ' + ansB + '이에요.'
          ],
          explanation: '표 안의 수에서 2를 빼면 ㉠ = ' + ansA + ', ㉡ = ' + ansB + '입니다.',
          parentTip: '교과서 139쪽 3번(나만의 덧셈표 규칙 맞히기)을 머리수 역추론으로 구현한 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u22_6_v4_custom_mul_header_infer',
      lessonIds: ['2-2-u6-l5', '2-2-u6-l7'],
      level: 4,
      family: 'f_mul_infer',
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const rows = [2, 4, 6];
        const cols = rng.pick([[2, 3, 4], [3, 5, 7], [2, 4, 6]]);
        const ansA = cols[1];
        const ansB = cols[2];
        return {
          fp: 'u22_6_v4_cmhi_' + cols.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          sourceTag: '★심화 · 교과서 141쪽 곱셈표 머리수 역추론',
          prompt: '가로 머리수 <b>㉠, ㉡</b>이 가려진 곱셈표입니다. 표 안의 수를 보고 <b>㉠</b>과 <b>㉡</b>에 알맞은 수를 차례로 써넣으세요.',
          visual: {
            type: 'rule-table-custom',
            op: '×',
            title: '가려진 가로 머리수 찾기',
            rows: rows,
            cols: cols,
            hideColHeaders: [1, 2],
            colHeaderMarks: { 1: '㉠', 2: '㉡' }
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 2 },
            { id: 'b', label: '㉡', maxLen: 2 }
          ],
          answer: [String(ansA), String(ansB)],
          answerDisplay: '㉠=' + ansA + ', ㉡=' + ansB,
          hints: [
            '2 × ㉠ = ' + (2 * ansA) + '이므로 ㉠ = ' + ansA + '이에요.',
            '2 × ㉡ = ' + (2 * ansB) + '이므로 ㉡ = ' + ansB + '이에요.'
          ],
          explanation: '2단 가로줄(2 × ㉠ = ' + (2 * ansA) + ', 2 × ㉡ = ' + (2 * ansB) + ')에서 ㉠ = ' + ansA + ', ㉡ = ' + ansB + '입니다.',
          parentTip: '교과서 141쪽 3번(나만의 곱셈표 규칙 맞히기)을 머리수 역추론으로 구현한 심화 문항입니다.'
        };
      }
    }
  ]);
})(window);
