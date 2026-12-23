/* =========================================================
   grades/g2/variants/2-2-u6-lv12.js · 2학년 2학기 6단원 [규칙 찾기] 변형·오개념·PDF전용 Lv.1~2 (16종)
   - 공용 10종(Lv.1 4 + Lv.2 6, 인과형 오개념 5종 포함) + PDF전용(paperOnly) 6종 (그리기·색칠 3 · 표 채우기 2 · 선 잇기 1)
   - 단순 계산 회귀 가짜 오개념 제거 → 마디 잘못 끊기·앞 칸 베끼기·줄 밀림·계단형 고정 증가·기호 혼동 진단형으로 교체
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

  MathBank.helpers.registerVariants('2-2-u6', [
    /* ==================== Lv.1 변형·개념특화·PDF전용 (8종) ==================== */
    {
      id: 'u22_6_v1_rhythm_sound_rule',
      lessonIds: ['2-2-u6-l1', '2-2-u6-l7'],
      level: 1,
      family: 'f_rhythm',
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            key: 'kkj',
            title: '손과 발 소리 규칙 (쿵=4, 짝=1)',
            beats: [
              { text: '쿵', sub: '4' }, { text: '쿵', sub: '4' }, { text: '짝', sub: '1' },
              { text: '쿵', sub: '4' }, { text: '쿵', sub: '4' }, { text: '짝', sub: '1' },
              { text: '?', blank: true }
            ],
            ans: '쿵 (4)',
            wrongs: ['짝 (1)', '쿵 짝 (4, 1)', '짝 짝 (1, 1)'],
            desc: '‘쿵, 쿵, 짝(4, 4, 1)’ 3박자가 되풀이됩니다.'
          },
          {
            key: 'djcg',
            title: '말과 동작 규칙 (단=1, 짝=2, 친=3, 구=4)',
            beats: [
              { text: '단', sub: '1' }, { text: '짝', sub: '2' }, { text: '친', sub: '3' }, { text: '구', sub: '4' },
              { text: '단', sub: '1' }, { text: '짝', sub: '2' }, { text: '?', blank: true }
            ],
            ans: '친 (3)',
            wrongs: ['구 (4)', '단 (1)', '짝 (2)'],
            desc: '‘단, 짝, 친, 구(1, 2, 3, 4)’ 4박자가 되풀이됩니다.'
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u22_6_v1_rhy_' + sc.key,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l1',
          sourceTag: '★개념 특화 · 교과서 146~147쪽 동작·소리 규칙',
          prompt: '동작과 소리로 만든 규칙입니다. <b>?</b> 자리에 알맞은 말과 숫자를 고르세요.',
          visual: { type: 'pattern-draw-strip', mode: 'rhythm', title: sc.title, beats: sc.beats },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [sc.desc],
          explanation: sc.desc + ' 따라서 ? 자리는 ' + sc.ans + '입니다.',
          parentTip: '교과서 146~147쪽 수학이랑(쿵 쿵 짝, 단 짝 친 구) 동작·소리 규칙 원형입니다.'
        };
      }
    },
    {
      id: 'u22_6_v1_add_rule_vs_calc',
      lessonIds: ['2-2-u6-l4'],
      level: 1,
      family: 'f_add_tbl',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const r0 = rng.int(2, 5), c0 = rng.int(2, 5);
        const rows = [r0, r0 + 1, r0 + 2];
        const cols = [c0, c0 + 1, c0 + 2];
        const ansVal = (r0 + 2) + (c0 + 2);
        const ans = '덧셈으로 구한 값과 오른쪽 +1 규칙으로 찾은 값이 ' + ansVal + '으로 같다';
        return {
          fp: 'u22_6_v1_arvc_' + r0 + '_' + c0,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l4',
          sourceTag: '★개념 특화 · 교과서 138쪽 규칙과 덧셈 일치',
          prompt: '덧셈표의 <b>★</b>에 알맞은 수를 <b>직접 덧셈</b>으로 구한 값과 <b>오른쪽 +1 규칙</b>으로 찾은 값을 비교한 설명으로 바른 것은?',
          visual: {
            type: 'add-mul-table',
            op: '+',
            rows: rows,
            cols: cols,
            hideList: [{ r: 2, c: 2, mark: '★' }]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '규칙으로 찾은 값이 덧셈 값보다 1 더 크다',
            '덧셈으로 구한 값이 규칙으로 찾은 값보다 2 더 크다',
            '덧셈표에서는 규칙으로 빈칸을 찾을 수 없다'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '직접 더하면 ' + (r0 + 2) + ' + ' + (c0 + 2) + ' = ' + ansVal + ', 왼쪽 칸(' + (ansVal - 1) + ')에 +1 해도 똑같이 ' + ansVal + '이에요!'
          ],
          explanation: '덧셈표에서는 직접 더한 값(' + (r0 + 2) + ' + ' + (c0 + 2) + ')과 규칙으로 찾은 값(' + (ansVal - 1) + ' + 1)이 항상 ' + ansVal + '으로 같습니다.',
          parentTip: '교과서 138쪽 핵심 질문(‘규칙으로 찾은 수와 덧셈으로 찾은 수가 같을까?’) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_6_v1_mul_table_sym_pair',
      lessonIds: ['2-2-u6-l5'],
      level: 1,
      family: 'f_mul_sym',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const pair = rng.pick([[3, 6], [4, 7], [3, 8], [5, 7], [4, 6]]);
        const a = pair[0], b = pair[1];
        const prod = a * b;
        return {
          fp: 'u22_6_v1_msym_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          sourceTag: '★개념 특화 · 교과서 140쪽 곱셈표 대칭 규칙',
          prompt: '곱셈표에서 대각선(↘)을 기준으로 마주 보는 두 칸 <b>' + a + ' × ' + b + '</b>와 <b>' + b + ' × ' + a + '</b>의 값은 서로 같습니다. <b>★</b>에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'rule-table-custom',
            op: '×',
            rows: [a, b],
            cols: [a, b],
            highlightCells: [{ r: 0, c: 1, color: '#DCFCE7' }],
            hideList: [{ r: 1, c: 0, mark: '★' }]
          },
          inputType: 'keypad',
          answer: String(prod),
          answerDisplay: String(prod) + ' (' + a + '×' + b + ' = ' + b + '×' + a + ')',
          hints: [
            '초록색 칸의 값(' + prod + ')과 마주 보는 ★ 칸의 값은 순서를 바꾸어 곱한 것이므로 똑같이 ' + prod + '이에요!'
          ],
          explanation: '곱셈표는 대각선을 기준으로 대칭이므로 ' + b + ' × ' + a + ' = ' + a + ' × ' + b + ' = ' + prod + '입니다.',
          parentTip: '교과서 140쪽 곱셈표 대칭 규칙을 2단원 교환법칙과 연결해 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_6_v1_life_rule_match_choice',
      lessonIds: ['2-2-u6-l6', '2-2-u6-l7'],
      level: 1,
      family: 'f_life_grid',
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            place: '달력에서 아래쪽 한 칸으로 내려갈 때',
            ans: '7씩 커진다 (1주일 = 7일)',
            wrongs: ['10씩 커진다', '2씩 작아진다', '1씩 커진다']
          },
          {
            place: '한 줄에 10칸씩 놓인 신발장 번호표에서 아래로 한 칸 내려갈 때',
            ans: '10씩 커진다',
            wrongs: ['7씩 커진다', '1씩 커진다', '5씩 커진다']
          },
          {
            place: '한 줄에 2개씩 아래로 내려오는 승강기 층수 단추에서 아래로 한 칸 내려갈 때',
            ans: '2씩 작아진다',
            wrongs: ['7씩 커진다', '10씩 커진다', '2씩 커진다']
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u22_6_v1_lrm_' + sc.place.slice(0, 6),
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          sourceTag: '교과서 142~143쪽 · 생활 속 규칙 구별',
          prompt: '<b>' + sc.place + '</b> 나타나는 수의 규칙으로 알맞은 것은 어느 것인가요?',
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['달력은 한 줄에 7일, 신발장은 한 줄에 10칸, 승강기는 한 줄에 2층씩 놓여 있어요.'],
          explanation: ko.w(sc.place, '은/는') + ' ‘' + sc.ans + '’ 규칙이 나타납니다.',
          parentTip: '생활 속 물건마다 한 줄에 몇 개씩 배열되어 있는지 비교해 규칙을 익혀 주세요.'
        };
      }
    },
    {
      id: 'u22_6_p1_draw_strip_pattern',
      lessonIds: ['2-2-u6-l1', '2-2-u6-l7'],
      level: 1,
      family: 'f_pat_1d',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const picked = rng.shuffle(TILES).slice(0, 3);
        const items = [
          picked[0], picked[1], picked[2],
          picked[0], picked[1], picked[2],
          { blank: true, mark: '①' },
          { blank: true, mark: '②' },
          { blank: true, mark: '③' }
        ];
        const ansStr = picked[0].name + ', ' + picked[1].name + ', ' + picked[2].name;
        return {
          fp: 'u22_6_p1_dsp_' + picked[0].shape + '_' + picked[1].shape,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l1',
          paperOnly: true,
          sourceTag: '교과서 133·144쪽 원형 · PDF 무늬 그려 색칠하기',
          prompt: '무늬의 규칙을 찾아 빈칸 <b>①, ②, ③</b>에 알맞은 모양을 차례대로 그리고 색칠해 보세요.',
          visual: { type: 'pattern-draw-strip', mode: 'strip', items: items },
          inputType: 'paper-draw',
          drawGuide: '※ 3개 마디의 규칙을 찾아 ①, ②, ③ 빈칸에 알맞은 모양을 그리고 색칠해 보세요.',
          answer: ansStr,
          answerDisplay: '① ' + picked[0].name + ', ② ' + picked[1].name + ', ③ ' + picked[2].name,
          hints: ['(' + ansStr + ') 3개가 한 마디로 되풀이돼요.'],
          explanation: '① ' + picked[0].name + ', ② ' + picked[1].name + ', ③ ' + picked[2].name + ' 순서로 그리면 바릅니다.',
          scoringCriteria: '①②③ 세 칸 모두 모양과 색이 (' + ansStr + ') 순서로 정확 시 정답',
          parentTip: '교과서 133쪽 3번·144쪽 1번(규칙에 따라 빈칸에 모양 그리고 색칠하기) PDF 원형입니다.'
        };
      }
    },
    {
      id: 'u22_6_p1_draw_bracelet_ring',
      lessonIds: ['2-2-u6-l2', '2-2-u6-l7'],
      level: 1,
      family: 'f_bracelet',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const picked = rng.shuffle(TILES).slice(0, 3);
        const items = [];
        for (let i = 0; i < 9; i++) {
          items.push(i >= 6 ? { blank: true, mark: String(i - 5) } : picked[i % 3]);
        }
        const ansStr = '1: ' + picked[0].name + ', 2: ' + picked[1].name + ', 3: ' + picked[2].name;
        return {
          fp: 'u22_6_p1_dbr_' + picked[0].shape + '_' + picked[1].shape,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l2',
          paperOnly: true,
          sourceTag: '교과서 134·145쪽 원형 · PDF 팔찌·목걸이 완성',
          prompt: '맨 위(12시)부터 시계 방향으로 규칙을 찾아 빈 구슬 <b>1, 2, 3</b>에 알맞은 모양을 그리고 색칠해 보세요.',
          visual: { type: 'pattern-bracelet-spiral', mode: 'bracelet', title: '팔찌 구슬 완성하기', items: items },
          inputType: 'paper-draw',
          drawGuide: '※ 시계 방향 규칙에 맞게 1, 2, 3번 빈 구슬을 그려 완성해 보세요.',
          answer: ansStr,
          answerDisplay: ansStr,
          hints: ['맨 위부터 (' + picked[0].name + ', ' + picked[1].name + ', ' + picked[2].name + ') 3개씩 반복돼요.'],
          explanation: ansStr + ' 순서로 채우면 규칙이 끊기지 않고 이어집니다.',
          scoringCriteria: '1, 2, 3번 빈 구슬 모두 정확한 모양과 색(' + ansStr + ')으로 채우면 정답',
          parentTip: '교과서 134쪽 1번·145쪽 6번(팔찌·목걸이 완성하기) PDF 원형입니다.'
        };
      }
    },
    {
      id: 'u22_6_p1_fill_add_table',
      lessonIds: ['2-2-u6-l4'],
      level: 1,
      family: 'f_add_tbl',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const r0 = rng.int(2, 5), c0 = rng.int(2, 5);
        const rows = [r0, r0 + 1, r0 + 2, r0 + 3];
        const cols = [c0, c0 + 1, c0 + 2, c0 + 3];
        const v1 = rows[1] + cols[2], v2 = rows[2] + cols[1], v3 = rows[3] + cols[3];
        const ansStr = '㉠=' + v1 + ', ㉡=' + v2 + ', ㉢=' + v3;
        return {
          fp: 'u22_6_p1_fat_' + r0 + '_' + c0,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l4',
          paperOnly: true,
          sourceTag: '교과서 138·144쪽 원형 · PDF 덧셈표 채우기',
          prompt: '덧셈표의 규칙을 찾아 빈칸 <b>㉠, ㉡, ㉢</b>에 알맞은 수를 직접 써넣어 표를 완성해 보세요.',
          visual: {
            type: 'rule-table-custom',
            op: '+',
            title: '덧셈표 빈칸 채우기',
            rows: rows,
            cols: cols,
            hideList: [{ r: 1, c: 2, mark: '㉠' }, { r: 2, c: 1, mark: '㉡' }, { r: 3, c: 3, mark: '㉢' }]
          },
          inputType: 'paper-draw',
          drawGuide: '※ 가로·세로 +1, 대각선 ↘ +2 규칙을 이용해 빈칸을 채워 보세요.',
          answer: ansStr,
          answerDisplay: ansStr,
          hints: ['가로·세로 +1 규칙과 덧셈 결과로 두 번 확인해 보세요.'],
          explanation: ansStr + '으로 채우면 바릅니다.',
          scoringCriteria: '㉠(' + v1 + '), ㉡(' + v2 + '), ㉢(' + v3 + ') 세 칸 모두 정확 시 정답',
          parentTip: '교과서 138쪽 1번·144쪽 4번(덧셈표 빈칸 채우기) PDF 원형입니다.'
        };
      }
    },
    {
      id: 'u22_6_p1_fill_mul_table',
      lessonIds: ['2-2-u6-l5'],
      level: 1,
      family: 'f_mul_tbl',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const r0 = rng.int(3, 6), c0 = rng.int(3, 6);
        const rows = [r0, r0 + 1, r0 + 2, r0 + 3];
        const cols = [c0, c0 + 1, c0 + 2, c0 + 3];
        const v1 = rows[1] * cols[2], v2 = rows[2] * cols[1], v3 = rows[3] * cols[3];
        const ansStr = '㉠=' + v1 + ', ㉡=' + v2 + ', ㉢=' + v3;
        return {
          fp: 'u22_6_p1_fmt_' + r0 + '_' + c0,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          paperOnly: true,
          sourceTag: '교과서 140·145쪽 원형 · PDF 곱셈표 출구 번호',
          prompt: '곱셈표의 규칙을 찾아 빈칸 <b>㉠, ㉡, ㉢</b>의 출구 번호를 직접 써넣어 표를 완성해 보세요.',
          visual: {
            type: 'rule-table-custom',
            op: '×',
            title: '곱셈표 출구 번호 채우기',
            rows: rows,
            cols: cols,
            hideList: [{ r: 1, c: 2, mark: '㉠' }, { r: 2, c: 1, mark: '㉡' }, { r: 3, c: 3, mark: '㉢' }]
          },
          inputType: 'paper-draw',
          drawGuide: '※ 각 단의 뛰어 세기 규칙으로 ㉠, ㉡, ㉢ 칸을 채워 보세요.',
          answer: ansStr,
          answerDisplay: ansStr,
          hints: ['가로줄은 그 단의 수만큼씩 커져요!'],
          explanation: ansStr + '으로 채우면 바릅니다.',
          scoringCriteria: '㉠(' + v1 + '), ㉡(' + v2 + '), ㉢(' + v3 + ') 세 칸 모두 정확 시 정답',
          parentTip: '교과서 140쪽 1번·145쪽 5번(곱셈표 출구 번호 채우기) PDF 원형입니다.'
        };
      }
    },

    /* ==================== Lv.2 변형·오개념·PDF전용 (8종) ==================== */
    {
      id: 'u22_6_v2_broken_pat_tile',
      lessonIds: ['2-2-u6-l1'],
      level: 2,
      family: 'f_pat_1d',
      patternType: 'odd-one-out',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const picked = rng.shuffle(TILES).slice(0, 3);
        const A = picked[0], B = picked[1], C = picked[2];
        const breakIdx = rng.pick([4, 5, 7]);
        const items = [];
        for (let i = 0; i < 9; i++) {
          let t = [A, B, C][i % 3];
          if (i === breakIdx) t = [A, B, C][(i + 1) % 3];
          items.push(t);
        }
        const pos = breakIdx + 1;
        return {
          fp: 'u22_6_v2_bpt_' + A.shape + '_' + breakIdx,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l1',
          prompt: '규칙에 어긋난 무늬가 <b>딱 1칸</b> 숨어 있습니다. 왼쪽에서 <b>몇 번째</b> 칸이 규칙에 어긋났나요?',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: H.buildNumChoices(rng, pos, [pos - 1, pos + 1, 3], { min: 1, max: 9, unit: '번째' }),
          answer: pos + '번째',
          answerDisplay: pos + '번째',
          hints: [
            '처음 3개(' + A.name + ', ' + B.name + ', ' + C.name + ')씩 끊어 비교하면 왼쪽에서 ' + pos + '번째 칸이 달라요!'
          ],
          explanation: '3개씩 반복되는 규칙에서 왼쪽에서 ' + pos + '번째 칸이 어긋났습니다.',
          parentTip: '반복 마디 길이(3개)마다 세로선을 그어 비교하면 어긋난 칸이 바로 보입니다.'
        };
      }
    },
    {
      id: 'u22_6_v2_misc_unit_cut_why',
      lessonIds: ['2-2-u6-l1'],
      level: 2,
      family: 'f_pat_1d',
      misconception: true,
      misconceptionCode: 'PATTERN_WRONG_PERIOD_CUT',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const picked = rng.shuffle(TILES).slice(0, 3);
        const A = picked[0], B = picked[1], C = picked[2];
        const items = [A, B, C, A, B, C, A, B, C];
        const ans = '3개씩 되풀이되는 무늬인데 2개씩 끊어서 묶음마다 모양이 달라짐';
        return {
          fp: 'u22_6_v2_ucw_' + A.shape + '_' + B.shape,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l1',
          sourceTag: '★개념 특화 · 반복 마디 잘못 끊기 진단',
          prompt: H.withJosa(name, '이/가') + ' 위 무늬를 <b>2개씩 끊어 묶어 보고</b> “규칙이 없는 무늬야!”라고 잘못 말했습니다. 틀린 까닭은?',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '모양이 4가지라서 4개씩 끊어야 하기 때문',
            '실제로 규칙이 전혀 없는 무늬이기 때문',
            '무늬는 언제나 1개씩만 끊어 보아야 하기 때문'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '2개씩 끊으면 (' + A.name + ', ' + B.name + '), (' + C.name + ', ' + A.name + ')로 달라 보이지만, 3개씩 끊으면 똑같은 마디가 3번 반복돼요!'
          ],
          explanation: '3개(' + A.name + ', ' + B.name + ', ' + C.name + ')가 한 마디인 무늬를 2개씩 잘못 끊어서 규칙을 못 찾았습니다.',
          parentTip: '‘규칙이 없어 보일 때는 묶는 개수를 2개 → 3개 → 4개로 바꾸어 보라’는 핵심 탐색 전략입니다.'
        };
      }
    },
    {
      id: 'u22_6_v2_misc_mid_copy_prev_why',
      lessonIds: ['2-2-u6-l1'],
      level: 2,
      family: 'f_pat_1d',
      misconception: true,
      misconceptionCode: 'MID_PATTERN_COPY_PREV_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const picked = rng.shuffle(TILES).slice(0, 3);
        const A = picked[0], B = picked[1], C = picked[2];
        const items = [A, B, C, A, { blank: true, mark: '?' }, C, A, B, C];
        const ans = '반복 마디(' + A.name + ', ' + B.name + ', ' + C.name + ')를 보지 않고 바로 앞 모양을 그대로 베낌';
        return {
          fp: 'u22_6_v2_mcpw_' + A.shape + '_' + B.shape,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l1',
          sourceTag: '★개념 특화 · 중간 빈칸 앞 칸 베끼기 진단',
          prompt: H.withJosa(name, '이/가') + ' <b>?</b> 자리에 <b>' + A.name + '</b> 모양을 넣어 틀렸습니다. 틀린 까닭으로 알맞은 것은?',
          visual: { type: 'pattern-strip', items: items },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '? 앞과 뒤에 있는 모양이 똑같기 때문',
            '4개씩 반복되는 무늬이기 때문',
            '? 자리에 ' + A.name + ' 모양을 넣는 것이 바름'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 모양: ' + B.name + ')',
          hints: [
            '마디는 (' + A.name + ', ' + B.name + ', ' + C.name + ') 3개이므로 ' + A.name + ' 다음, ' + C.name + ' 앞에는 ' + B.name + ' 모양이 와야 해요.'
          ],
          explanation: '3개 마디에서 ' + A.name + ' 다음 자리는 ' + B.name + '인데 바로 앞 모양을 그대로 베껴 틀렸습니다.',
          parentTip: '중간 빈칸이 나올 때는 앞 칸과 뒤 칸을 함께 보며 마디 속 위치를 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_6_v2_misc_grid_shift_why',
      lessonIds: ['2-2-u6-l2', '2-2-u6-l7'],
      level: 2,
      family: 'f_grid_2d',
      misconception: true,
      misconceptionCode: 'GRID_SHIFT_MISS_WHY',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const ord = rng.shuffle(TILES).slice(0, 3);
        const grid = [
          [ord[0], ord[1], ord[2]],
          [ord[1], ord[2], ord[0]],
          [{ blank: true, mark: '★' }, ord[0], ord[1]]
        ];
        const ans = '줄이 내려갈 때마다 왼쪽으로 한 칸씩 밀리는 규칙을 놓치고 첫째 줄을 그대로 베낌';
        return {
          fp: 'u22_6_v2_gsw_' + ord[0].shape,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l2',
          sourceTag: '★개념 특화 · 2차원 줄 밀림 누락 진단',
          prompt: H.withJosa(name, '이/가') + ' 위 무늬판의 <b>★</b> 자리에 첫째 줄 첫 칸과 같은 <b>' + ord[0].name + '</b> 모양을 넣어 틀렸습니다. 틀린 까닭은?',
          visual: { type: 'pattern-grid', grid: grid },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '2차원 무늬판에서는 세로줄 규칙만 보아야 하기 때문',
            '셋째 줄은 무조건 첫째 줄과 똑같이 시작해야 하기 때문',
            '바르게 넣어서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 모양: ' + ord[2].name + ')',
          hints: [
            '첫째 줄(' + ord[0].name + ') → 둘째 줄(' + ord[1].name + ') → 셋째 줄은 왼쪽으로 1칸 더 밀려 ' + ord[2].name + ' 모양이 돼요!'
          ],
          explanation: '아래 줄로 갈 때마다 왼쪽으로 1칸씩 밀리므로 ★은 ' + ord[2].name + '인데 첫째 줄을 그대로 베껴 틀렸습니다.',
          parentTip: '2차원 무늬판에서 아래 줄의 시작 모양이 어떻게 밀리는지 세로줄과 대각선으로 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_6_v2_misc_stair_const_why',
      lessonIds: ['2-2-u6-l3', '2-2-u6-l7'],
      level: 2,
      family: 'f_blocks_stair',
      misconception: true,
      misconceptionCode: 'STAIR_CONST_DIFF_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const ans = '늘어나는 개수가 +2, +3, +4처럼 1씩 커지는데 매번 +2씩만 늘어난다고 착각함';
        return {
          fp: 'u22_6_v2_scw',
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l3',
          sourceTag: '★개념 특화 · 계단형 고정 증가 착각 진단',
          prompt: H.withJosa(name, '이/가') + ' 계단 모양 쌓기나무의 <b>넷째</b> 개수를 <b>8개</b>라고 잘못 구했습니다. 틀린 까닭으로 알맞은 것은?',
          visual: {
            type: 'block-steps',
            steps: [
              { label: '첫째(1개)', blocks: stairBlocks(1) },
              { label: '둘째(3개)', blocks: stairBlocks(2) },
              { label: '셋째(6개)', blocks: stairBlocks(3) }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '셋째 모양의 개수를 5개로 잘못 세었기 때문',
            '계단 모양은 매번 1개씩만 늘어나기 때문',
            '6 + 2 = 8이므로 넷째는 실제로 8개가 맞음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 답: 6 + 4 = 10개)',
          hints: [
            '첫째→둘째는 +2개, 둘째→셋째는 +3개 늘었어요! 그렇다면 셋째→넷째는 +4개 늘어나야 해요.'
          ],
          explanation: '계단 모양은 +2, +3, +4처럼 늘어나는 폭이 1씩 커지므로 넷째는 6 + 4 = 10개입니다.',
          parentTip: '첫 구간(+2)만 보고 끝까지 +2라고 단정 짓는 대표 오개념을 두 번째 구간(+3) 확인으로 교정합니다.'
        };
      }
    },
    {
      id: 'u22_6_v2_misc_add_mul_op_why',
      lessonIds: ['2-2-u6-l5', '2-2-u6-l7'],
      level: 2,
      family: 'f_mul_tbl',
      misconception: true,
      misconceptionCode: 'ADD_MUL_TABLE_OP_WHY',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const r = rng.int(4, 7), c = rng.int(4, 7);
        const isAdd = rng.bool();
        const rightVal = isAdd ? (r + c) : (r * c);
        const wrongVal = isAdd ? (r * c) : (r + c);
        const ans = isAdd
          ? '왼쪽 위 기호가 +인 덧셈표인데 두 수를 곱해서 계산함'
          : '왼쪽 위 기호가 ×인 곱셈표인데 두 수를 더해서 계산함';
        return {
          fp: 'u22_6_v2_amw_' + (isAdd ? 'A' : 'M') + '_' + r + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l5',
          sourceTag: '★개념 특화 · 덧셈표·곱셈표 기호 진단',
          prompt: H.withJosa(name, '이/가') + ' 표의 <b>★</b>에 알맞은 수를 <b>' + wrongVal + '</b>' + ko.j(wrongVal, '이라고/라고') + ' 잘못 적었습니다. 틀린 까닭은?',
          visual: {
            type: 'add-mul-table',
            op: isAdd ? '+' : '×',
            rows: [r - 1, r, r + 1],
            cols: [c - 1, c, c + 1],
            hideList: [{ r: 1, c: 1, mark: '★' }]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            isAdd ? '왼쪽 위 기호가 ×인 곱셈표인데 두 수를 더함' : '왼쪽 위 기호가 +인 덧셈표인데 두 수를 곱함',
            '행과 열의 순서를 서로 바꾸어 계산했기 때문',
            '바르게 계산해서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 답: ' + rightVal + ')',
          hints: [
            '표의 맨 왼쪽 위 기호(' + (isAdd ? '+' : '×') + ')를 먼저 확인해야 해요!'
          ],
          explanation: (isAdd ? '덧셈표(+)' : '곱셈표(×)') + '이므로 ' + r + (isAdd ? ' + ' : ' × ') + c + ' = ' + rightVal + '이어야 합니다.',
          parentTip: '덧셈표와 곱셈표가 섞여 나올 때 왼쪽 위 기호(+ / ×)를 먼저 확인하는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u22_6_p2_draw_grid_color',
      lessonIds: ['2-2-u6-l2'],
      level: 2,
      family: 'f_grid_2d',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const ord = rng.shuffle(TILES).slice(0, 3);
        const grid = [
          [ord[0], ord[1], ord[2], ord[0]],
          [ord[1], ord[2], ord[0], ord[1]],
          [ord[2], { blank: true, mark: '①' }, { blank: true, mark: '②' }, { blank: true, mark: '③' }]
        ];
        const ansStr = '① ' + ord[0].name + ', ② ' + ord[1].name + ', ③ ' + ord[2].name;
        return {
          fp: 'u22_6_p2_dgc_' + ord[0].shape + '_' + ord[1].shape,
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l2',
          paperOnly: true,
          sourceTag: '교과서 135·144쪽 원형 · PDF 2차원 무늬판 색칠',
          prompt: '무늬판의 규칙을 찾아 셋째 줄의 빈칸 <b>①, ②, ③</b>에 알맞은 모양을 그리고 색칠해 보세요.',
          visual: { type: 'pattern-draw-strip', mode: 'grid', title: '2차원 무늬판 완성하기', grid: grid },
          inputType: 'paper-draw',
          drawGuide: '※ 가로줄과 대각선(↙) 규칙을 확인하며 ①, ②, ③ 칸을 채워 보세요.',
          answer: ansStr,
          answerDisplay: ansStr,
          hints: ['대각선(↙) 방향이 모두 같은 모양이에요!'],
          explanation: ansStr + ' 순서로 채우면 바릅니다.',
          scoringCriteria: '①②③ 세 칸 모두 정확한 모양과 색(' + ansStr + ')으로 그리면 정답',
          parentTip: '교과서 144쪽 2번(규칙을 찾아 알맞게 색칠하기) PDF 원형입니다.'
        };
      }
    },
    {
      id: 'u22_6_p2_match_life_rules',
      lessonIds: ['2-2-u6-l6', '2-2-u6-l7'],
      level: 2,
      family: 'f_life_grid',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const pairs = [
          { left: '달력 (아래로 1칸)', right: '7씩 커진다' },
          { left: '1~100 수 배열표 (아래로 1칸)', right: '10씩 커진다' },
          { left: '덧셈표 (↘ 대각선 1칸)', right: '2씩 커진다' },
          { left: '덧셈표 (↙ 대각선 1칸)', right: '수가 모두 같다' }
        ];
        const leftList = pairs.map(function (p) { return p.left; });
        let rightList = rng.shuffle(pairs.map(function (p) { return p.right; }));
        if (pairs.every(function (p, i) { return rightList[i] === p.right; })) {
          rightList = rightList.slice(1).concat([rightList[0]]);
        }
        const ansStr = pairs.map(function (p) { return p.left + ' - ' + p.right; }).join(', ');
        return {
          fp: 'u22_6_p2_mlr',
          lessonId: (ctx && ctx.lessonId) || '2-2-u6-l6',
          paperOnly: true,
          sourceTag: '단원 핵심 규칙 · PDF 선 잇기',
          prompt: '표와 생활 속 배열에서 나타나는 규칙끼리 <b>선으로 이어 보세요</b>.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 왼쪽의 표·생활 배열과 오른쪽의 수 규칙을 연필로 이어 보세요.',
          answer: ansStr,
          answerDisplay: ansStr,
          hints: ['달력은 +7, 1~100 수 배열표는 +10, 덧셈표 ↘는 +2, ↙는 모두 같아요.'],
          explanation: ansStr + '로 연결하면 바릅니다.',
          scoringCriteria: '4쌍을 모두 알맞게 선으로 이었으면 정답',
          parentTip: '6단원의 핵심 수 규칙 4가지를 한눈에 비교·정리하는 PDF 활동입니다.'
        };
      }
    }
  ]);
})(window);
