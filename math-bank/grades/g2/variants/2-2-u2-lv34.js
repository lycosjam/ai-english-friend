/* =========================================================
   grades/g2/variants/2-2-u2-lv34.js · 2학년 2학기 2단원 [곱셈구구] 변형·오개념·PDF전용 Lv.3~4 (12종)
   - 공용 10종(Lv.3 6 + Lv.4 4) + PDF전용(paperOnly) 2종 (0~9 원판 무늬 그리기 · 연결 모형 두 방법 식 서술)
   - 선행 금지: 나눗셈(÷), 두 자리 수 × 한 자리 수, UI 버튼 문구 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  MathBank.helpers.registerVariants('2-2-u2', [
    /* ==================== Lv.3 응용변형·오개념·PDF전용 (8종) ==================== */
    {
      id: 'u22_2_v3_shop_2step_mul',
      lessonIds: ['2-2-u2-l9', '2-2-u2-l10'],
      level: 3,
      family: 'f_two_bundles',
      patternType: 'extra-info',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const menu = [
          { name: '사탕', icon: 'candy', price: 6, unit: '개' },
          { name: '쿠키', icon: 'cookie', price: 8, unit: '개' },
          { name: '연필', icon: 'pencil', price: 7, unit: '자루' },
          { name: '지우개', icon: 'eraser', price: 5, unit: '개' }
        ];
        const picked = rng.shuffle(menu);
        const m1 = picked[0], m2 = picked[1];
        const q1 = rng.int(3, 6), q2 = rng.int(2, 5);
        const ans = m1.price * q1 + m2.price * q2;
        const choices = H.buildNumChoices(rng, ans, [m1.price * q1, m2.price * q2, ans + m1.price], { min: 10, max: 99, unit: '점' });
        return {
          fp: 'u22_2_v3_s2m_' + m1.icon + '_' + q1 + '_' + m2.icon + '_' + q2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l9',
          prompt: H.withJosa(name, '이/가') + ' 놀이 장터에서 <b>' + m1.name + ' ' + q1 + m1.unit + '</b>' + ko.j(m1.unit, '과/와') + ' <b>' + m2.name + ' ' + q2 + m2.unit + '</b>' + ko.j(m2.unit, '을/를') + ' 바꿨습니다. 사용한 점수는 모두 몇 점인가요?',
          visual: {
            type: 'shop-menu',
            title: '놀이 장터 점수표',
            items: picked.map(function (m) { return { name: m.name, price: m.price + '점', icon: m.icon }; })
          },
          inputType: 'choice',
          choices: choices,
          answer: ans + '점',
          answerDisplay: ans + '점',
          hints: [
            m1.name + ': ' + m1.price + ' × ' + q1 + ' = ' + (m1.price * q1) + '점, ' + m2.name + ': ' + m2.price + ' × ' + q2 + ' = ' + (m2.price * q2) + '점이에요.',
            '두 점수를 더하면 ' + ans + '점이에요.'
          ],
          explanation: '(' + m1.price + ' × ' + q1 + ') + (' + m2.price + ' × ' + q2 + ') = ' + ans + '점입니다.',
          parentTip: '필요한 두 품목만 골라 각각 곱셈한 뒤 더하는 2단계 문장제입니다.'
        };
      }
    },
    {
      id: 'u22_2_v3_mul_and_remain',
      lessonIds: ['2-2-u2-l9', '2-2-u2-l10'],
      level: 3,
      family: 'f_2step_sub',
      patternType: 'composite-interpret',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const friends = rng.int(5, 8);
        const each = rng.int(4, 7);
        const used = friends * each;
        const ans = rng.int(6, 25);
        const total = used + ans;
        const choices = H.buildNumChoices(rng, ans, [used, Math.max(1, total - friends - each), ans + each], { min: 1, max: 85, unit: '개' });
        return {
          fp: 'u22_2_v3_mr_' + total + '_' + friends + '_' + each,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l9',
          prompt: H.withJosa(name, '은/는') + ' 사탕을 <b>' + total + '개</b> 가지고 있었습니다. 친구 <b>' + friends + '명</b>에게 <b>' + each + '개씩</b> 나누어 주었다면 남은 사탕은 몇 개인가요?',
          visual: { type: 'info-table', headers: ['처음 사탕', '친구 수', '1명당', '남은 사탕'], rows: [[total + '개', friends + '명', each + '개씩', '?']] },
          inputType: 'choice',
          choices: choices,
          answer: ans + '개',
          answerDisplay: ans + '개',
          hints: ['나누어 준 사탕 = ' + each + ' × ' + friends + ' = ' + used + '개예요.', total + ' − ' + used + ' = ' + ans + '개가 남아요.'],
          explanation: '나누어 준 사탕 ' + used + '개를 처음 ' + total + '개에서 빼면 ' + ans + '개입니다.',
          parentTip: '곱셈을 먼저 계산한 뒤 전체에서 빼는 2단계 순서를 지켜 풀게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_2_v3_misc_milk_4x6_8x3',
      lessonIds: ['2-2-u2-l3', '2-2-u2-l4'],
      level: 3,
      family: 'f_double_dan',
      misconception: true,
      misconceptionCode: 'DOUBLE_HALF_EQUIV_ERR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const names = H.pickNames(rng, 2);
        const is36 = lid === '2-2-u2-l3';
        const d1 = is36 ? 3 : 4;
        const d2 = d1 * 2;
        const k1 = rng.pick([4, 6]);
        const k2 = k1 / 2;
        const prod = d1 * k1;
        const ans = names[0] + ' · 둘 다 ' + prod + '개로 같음';
        const clues = rng.shuffle([
          '<b>' + names[0] + '</b>: 한 묶음이 2배가 되면 묶음 수는 반으로 줄어 ' + d1 + '×' + k1 + '과 ' + d2 + '×' + k2 + '은 같아.',
          '<b>' + names[1] + '</b>: ' + d2 + '이 ' + d1 + '보다 크니까 ' + d2 + '×' + k2 + '이 훨씬 더 많아.'
        ]);
        return {
          fp: 'u22_2_v3_mlk_' + d1 + '_' + k1,
          lessonId: lid || '2-2-u2-l4',
          prompt: '같은 배열을 보고 두 친구가 이야기했습니다. <b>바르게 말한 친구와 까닭</b>을 고르세요.',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            items: [
              {
                label: d1 + '×' + k1 + ' vs ' + d2 + '×' + k2,
                visual: { type: 'mul-grid-array', mode: 'grid', rows: k2, cols: d2, kind: 'cookie', groupBy: 'row', title: '전체 우유 배열' }
              },
              { label: '두 친구의 대화', visual: { type: 'clue-box', clues: clues } }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            names[1] + ' · 앞 수가 클수록 곱이 큼',
            names[1] + ' · 두 식의 값이 2배 차이남',
            '둘 다 틀림'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [d1 + ' × ' + k1 + ' = ' + prod + ', ' + d2 + ' × ' + k2 + ' = ' + prod + '이에요.', '두 식 모두 전체 개수가 ' + prod + '개로 같아요.'],
          explanation: d1 + '×' + k1 + ' = ' + prod + '이고 ' + d2 + '×' + k2 + ' = ' + prod + '으로 서로 같으므로 ' + names[0] + '가 바릅니다.',
          parentTip: '익힘 27쪽 4번(우유 4×6=24, 8×3=24) 원형입니다.'
        };
      }
    },
    {
      id: 'u22_2_v3_misc_dan9_digits_swap',
      lessonIds: ['2-2-u2-l6'],
      level: 3,
      family: 'f_dan9_rule',
      misconception: true,
      misconceptionCode: 'DAN9_DIGIT_SWAP_ERR',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const k = rng.pick([2, 3, 4, 7, 8, 9]);
        const prod = 9 * k;
        const tens = Math.floor(prod / 10);
        const ones = prod % 10;
        const swapped = ones * 10 + tens;
        const ans = '십의 자리(' + tens + ')와 일의 자리(' + ones + ')를 뒤바꿔 씀';
        return {
          fp: 'u22_2_v3_d9sw_' + k,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l6',
          prompt: H.withJosa(name, '이/가') + ' <b>9 × ' + k + ' = ' + swapped + '</b>라고 잘못 썼습니다. (자릿수 합은 9로 맞았지만 틀렸어요!) 어떤 실수를 했을까요?',
          visual: { type: 'formula-card', html: '<b>9 × ' + k + '</b> &nbsp;→&nbsp; ' + name + ': <b>' + swapped + ' (×)</b>' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '9를 곱하지 않고 9를 더함',
            '곱하는 수 ' + k + '을 두 번 더함',
            '자릿수 합이 9가 아니라 10이어야 함'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 답: ' + prod + ')',
          hints: ['9 × ' + k + '의 십의 자리 숫자는 ' + k + '보다 1 작은 ' + tens + '이에요.', '바른 답은 ' + prod + '인데 십의 자리와 일의 자리를 바꿔 썼어요.'],
          explanation: '9 × ' + k + ' = ' + prod + '에서 십의 자리는 ' + (k - 1) + '이어야 하는데 두 자리를 바꾸어 ' + swapped + '이라고 썼습니다.',
          parentTip: '9단에서 자릿수 합만 9면 맞다고 착각해 9×3=72처럼 뒤바꾸는 오개념을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u22_2_v3_zero_ball_bag',
      lessonIds: ['2-2-u2-l7'],
      level: 3,
      family: 'f_score_target',
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const c0 = rng.int(1, 3), c1 = rng.int(1, 3), c2 = rng.int(2, 4), c3 = rng.int(1, 3);
        const cnts = c0 + c1 + c2 + c3;
        const total = c1 + 2 * c2 + 3 * c3;
        return {
          fp: 'u22_2_v3_zbb_' + c0 + '_' + c1 + '_' + c2 + '_' + c3,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l7',
          sourceTag: '교과서 원형 · 공 꺼내기 점수',
          prompt: ko.w(name, '이/가') + ' 주머니에서 점수 공을 모두 <b>' + cnts + '번</b> 꺼냈습니다. 표를 보고 얻은 점수는 모두 몇 점인가요?',
          visual: {
            type: 'info-table',
            headers: ['공에 적힌 수', '0점', '1점', '2점', '3점'],
            rows: [['꺼낸 횟수', c0 + '번', c1 + '번', c2 + '번', c3 + '번']]
          },
          inputType: 'keypad',
          answerUnit: '점',
          answer: String(total),
          answerDisplay: total + '점',
          hints: ['0×' + c0 + '=0, 1×' + c1 + '=' + c1 + ', 2×' + c2 + '=' + (2 * c2) + ', 3×' + c3 + '=' + (3 * c3) + '점이에요.', '모두 더하면 ' + total + '점이에요.'],
          explanation: '0 + ' + c1 + ' + ' + (2 * c2) + ' + ' + (3 * c3) + ' = ' + total + '점입니다.',
          parentTip: '교과서 53쪽 4번 원형입니다.'
        };
      }
    },
    {
      id: 'u22_2_v3_missing_row_table',
      lessonIds: ['2-2-u2-l8', '2-2-u2-l10'],
      level: 3,
      family: 'f_mul_table',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const dan = rng.pick([4, 6, 7, 8, 9]);
        const cStart = rng.int(2, 5);
        const a = dan * cStart;
        const b = dan * (cStart + 1);
        const ans = dan * (cStart + 3);
        return {
          fp: 'u22_2_v3_mrt_' + dan + '_' + cStart,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l8',
          prompt: '곱셈표의 한 가로줄이 찢어져 앞의 숫자가 보이지 않습니다. 규칙을 찾아 <b>★</b>에 알맞은 수를 구해 보세요.',
          visual: {
            type: 'info-table',
            headers: ['찢어진 줄', '1칸', '2칸', '3칸', '4칸'],
            rows: [['값', String(a), String(b), String(dan * (cStart + 2)), '★']]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + ' (' + dan + '단)',
          hints: ['이웃한 두 수 ' + a + '과 ' + b + '의 차이를 보면 ' + dan + '씩 커지는 ' + dan + '단 줄이에요.', (dan * (cStart + 2)) + ' + ' + dan + ' = ' + ans + '이에요.'],
          explanation: '이웃한 수의 차가 ' + dan + '이므로 ' + (dan * (cStart + 2)) + ' + ' + dan + ' = ' + ans + '입니다.',
          parentTip: '단 이름이 가려진 표에서도 이웃 칸의 차이로 몇 단인지 역추론하는 연습입니다.'
        };
      }
    },
    {
      id: 'u22_2_p3_draw_circle_pattern',
      lessonIds: ['2-2-u2-l10'],
      level: 3,
      family: 'f_circle_pat',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const dan = rng.pick([2, 3, 4, 5]);
        const seq = [];
        let cur = 0;
        for (let i = 0; i < 10; i++) {
          seq.push(cur);
          cur = (cur + dan) % 10;
          if (cur === 0) { seq.push(0); break; }
        }
        const shapeName = dan === 5 ? '직선' : (dan === 2 || dan === 4 ? '오각형 또는 별 모양' : '10각 별 모양');
        return {
          fp: 'u22_2_p3_dcp_' + dan,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l10',
          paperOnly: true,
          sourceTag: '교과서 원형 · PDF 무늬 완성',
          prompt: '0에서 시작해 <b>' + dan + '단 곱셈구구의 일의 자리 숫자</b>를 순서대로 자로 선을 이어 무늬를 완성하고, 어떤 모양이 나오는지 써 보세요.',
          visual: {
            type: 'mul-circle-pattern',
            dan: dan,
            blank: true,
            title: dan + '단 무늬 직접 이어 그리기',
            caption: '예: ' + seq.slice(0, 4).join(' → ') + ' …'
          },
          inputType: 'paper-draw',
          needsAnswerBox: true,
          answerPrefix: '일의 자리 순서:',
          drawGuide: '※ 0에서 다시 0으로 돌아올 때까지 차례대로 직선으로 이어 보세요.',
          answer: seq.join('→'),
          answerDisplay: seq.join('→') + ' (' + shapeName + ')',
          hints: ['순서대로 ' + seq.join(', ') + '의 점을 자로 이으면 멋진 무늬가 나와요.'],
          explanation: dan + '단의 일의 자리 숫자 순서인 ' + seq.join(' → ') + '을 차례로 이으면 ' + shapeName + '이 완성됩니다.',
          scoringCriteria: '원판 위 ' + seq.join('→') + ' 순서 직선 연결 + 일의 자리 수열 정확 시 정답',
          parentTip: '교과서 60~61쪽 수학이랑 활동 원형입니다.'
        };
      }
    },
    {
      id: 'u22_2_p3_write_block_ways',
      lessonIds: ['2-2-u2-l9', '2-2-u2-l10'],
      level: 3,
      family: 'f_block_split',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'w1',
            grid: [[1,1,1,1],[1,1,1,1],[1,1,1,1],[1,1,1,0]],
            ans: '방법 1: 4×3 + 3 = 15개 / 방법 2: 4×4 − 1 = 15개'
          },
          {
            fp: 'w2',
            grid: [[1,1,1,1,1],[1,1,1,1,1],[1,1,1,1,0]],
            ans: '방법 1: 5×2 + 4 = 14개 / 방법 2: 5×3 − 1 = 14개'
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u22_2_p3_wbw_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l9',
          paperOnly: true,
          sourceTag: '교과서 원형 · PDF 두 방법 서술',
          prompt: '연결 모형의 개수를 <b>서로 다른 두 가지 곱셈 방법</b>(더하기 방법, 빼기 방법)으로 식을 세워 구해 보세요.',
          visual: { type: 'mul-block-shape', title: '연결 모형 개수 구하기', grid: sc.grid, showEmptySlots: true },
          inputType: 'paper-write',
          writeLines: 3,
          writeLabel: '두 가지 방법의 식과 답',
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['방법 1: 꽉 찬 줄과 남은 줄을 나누어 더해 보세요.', '방법 2: 빈칸까지 꽉 채운 직사각형에서 빈칸을 빼 보세요.'],
          explanation: sc.ans,
          scoringCriteria: '서로 다른 두 가지 유효한 곱셈식(덧셈 분할 + 뺄셈 차감 등)과 올바른 답 기재 시 정답',
          parentTip: '교과서 57쪽 3번처럼 같은 모양을 여러 관점으로 묶어 세며 창의성을 길러 주세요.'
        };
      }
    },

    /* ==================== Lv.4 ★심화변형 (4종) ==================== */
    {
      id: 'u22_2_v4_symbol_mul_chain',
      lessonIds: ['2-2-u2-l8', '2-2-u2-l9', '2-2-u2-l10'],
      level: 4,
      family: 'f_symbol_chain',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const star = rng.int(3, 9);
        const tri = rng.pick([3, 4, 5, 6, 7, 8, 9].filter(function (x) { return x !== star; }));
        const sq = star * star;
        const prod2 = star * tri;
        return {
          fp: 'u22_2_v4_smc_' + star + '_' + tri,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l9',
          prompt: '두 양팔저울이 모두 수평을 이루고 있습니다. 같은 모양은 같은 수를 나타낼 때, <b>▲</b>에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '저울 ①', visual: { type: 'expr-balance', left: '★ × ★', right: String(sq), tilt: 'even', centerMark: '=' } },
              { label: '저울 ②', visual: { type: 'expr-balance', left: '★ × ▲', right: String(prod2), tilt: 'even', centerMark: '=' } }
            ]
          },
          inputType: 'keypad',
          answer: String(tri),
          answerDisplay: tri + ' (★=' + star + ')',
          hints: ['저울 ①에서 ' + star + ' × ' + star + ' = ' + sq + '이므로 ★ = ' + star + '이에요.', '저울 ②에서 ' + star + ' × ▲ = ' + prod2 + '이므로 ▲ = ' + tri + '이에요.'],
          explanation: '★ = ' + star + '이므로 ' + star + ' × ▲ = ' + prod2 + '에서 ▲ = ' + tri + '입니다.',
          parentTip: '같은 수 곱하기(3×3~9×9)를 먼저 찾은 뒤 두 번째 저울에 대입하는 추론입니다.'
        };
      }
    },
    {
      id: 'u22_2_v4_split_blocks_3parts',
      lessonIds: ['2-2-u2-l9', '2-2-u2-l10'],
      level: 4,
      family: 'f_block_split',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 's1', ans: 20, txt: '파랑(2×4=8) + 주황(2×3=6) + 초록(2×3=6) = 20개',
            grid: [[1,1,1,1,0,0],[1,1,1,1,0,0],[2,2,2,0,0,0],[2,2,2,3,3,3],[0,0,0,3,3,3]]
          },
          {
            fp: 's2', ans: 22, txt: '파랑(3×3=9) + 주황(2×4=8) + 초록(1×5=5) = 22개',
            grid: [[1,1,1,0,0],[1,1,1,0,0],[1,1,1,0,0],[2,2,2,2,0],[2,2,2,2,0],[3,3,3,3,3]]
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u22_2_v4_sb3_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l10',
          prompt: '계단 모양 연결 모형을 세 색깔 묶음으로 나누었습니다. 연결 모형은 <b>모두 몇 개</b>인가요?',
          visual: {
            type: 'mul-block-shape',
            title: '세 묶음으로 나누어 세기',
            grid: sc.grid,
            legend: [{ group: 1, label: '파랑' }, { group: 2, label: '주황' }, { group: 3, label: '초록' }]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(sc.ans),
          answerDisplay: sc.ans + '개',
          hints: ['파랑·주황·초록 직사각형을 각각 곱셈식으로 구해 모두 더해 보세요.', sc.txt],
          explanation: sc.txt + '입니다.',
          parentTip: '복잡한 도형도 겹치지 않는 직사각형 묶음으로 나누어 곱셈 후 더하는 고난도 추론입니다.'
        };
      }
    },
    {
      id: 'u22_2_v4_two_friend_zero_one_diff',
      lessonIds: ['2-2-u2-l7'],
      level: 4,
      family: 'f_zero_one_trap',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const pair = H.pickNames(rng, 2);
        const a = rng.int(5, 9);
        const b = rng.int(6, 9);
        const c = rng.int(2, a - 1);
        const ans = a - c;
        return {
          fp: 'u22_2_v4_2fz_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l7',
          prompt: H.withJosa(pair[0], '은/는') + ' <b>1 × ' + a + '</b>, ' + H.withJosa(pair[1], '은/는') + ' <b>0 × ' + b + ' + ' + c + '</b>을 계산했습니다. 두 친구가 구한 수의 차는 얼마인가요?',
          visual: {
            type: 'info-table',
            headers: ['이름', '계산한 식'],
            rows: [[pair[0], '1 × ' + a], [pair[1], '0 × ' + b + ' + ' + c]]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + ' (' + a + ' − ' + c + ')',
          hints: [pair[0] + ': 1 × ' + a + ' = ' + a, pair[1] + ': 0 × ' + b + ' = 0이므로 0 + ' + c + ' = ' + c + '이에요.'],
          explanation: pair[0] + ' = ' + a + ', ' + pair[1] + ' = ' + c + '이므로 차는 ' + a + ' − ' + c + ' = ' + ans + '입니다.',
          parentTip: '0 × ' + b + '을 ' + b + '로 착각하지 않고 0으로 처리하는 0·1 혼합 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u22_2_v4_eq_mul_diff_cards',
      lessonIds: ['2-2-u2-l8', '2-2-u2-l10'],
      level: 4,
      family: 'f_prod_match_card',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { fp: 'c12', cards: ['2', '3', '4', '6'], ans: '2 × 6 = 3 × 4', prod: 12, wrongs: ['2 × 4 = 3 × 6', '2 × 3 = 4 × 6', '3 × 6 = 2 × 4'] },
          { fp: 'c18', cards: ['2', '3', '6', '9'], ans: '2 × 9 = 3 × 6', prod: 18, wrongs: ['2 × 6 = 3 × 9', '2 × 3 = 6 × 9', '3 × 9 = 2 × 6'] },
          { fp: 'c24', cards: ['3', '4', '6', '8'], ans: '3 × 8 = 4 × 6', prod: 24, wrongs: ['3 × 6 = 4 × 8', '3 × 4 = 6 × 8', '4 × 8 = 3 × 6'] }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u22_2_v4_emdc_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l8',
          prompt: '수 카드 4장을 <b>한 번씩만</b> 모두 사용하여 두 곱셈식의 값이 서로 <b>같도록</b> 바르게 짝지은 것을 고르세요.',
          visual: { type: 'digit-cards', cards: rng.shuffle(sc.cards.slice()) },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans + ' (= ' + sc.prod + ')',
          hints: ['가장 큰 카드와 가장 작은 카드를 짝지어 곱해 보세요.', sc.ans + '은 양쪽 모두 ' + sc.prod + '으로 같아요.'],
          explanation: '가장 큰 수와 가장 작은 수를 짝지으면 ' + sc.ans + ' = ' + sc.prod + '으로 같습니다.',
          parentTip: '비례식의 기초가 되는 ‘최대×최소 = 가운데 두 수의 곱’ 감각을 카드 놀이로 익혀 주세요.'
        };
      }
    }
  ]);
})(window);
