/* =========================================================
   grades/g2/variants/2-2-u2-lv34.js · 2학년 2학기 2단원 [곱셈구구] 변형·오개념 Lv.3~4 (5종)
   - 선행 금지: 나눗셈(÷), 두 자리 수 × 한 자리 수 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  MathBank.helpers.registerVariants('2-2-u2', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u22_2_v3_shop_2step_mul',
      lessonIds: ['2-2-u2-l9', '2-2-u2-l10'],
      level: 3,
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
            m1.name + ' ' + ko.w(q1 + m1.unit, '은/는') + ' ' + m1.price + ' × ' + q1 + ' = ' + (m1.price * q1) + '점이에요.',
            m2.name + ' ' + ko.w(q2 + m2.unit, '은/는') + ' ' + m2.price + ' × ' + q2 + ' = ' + (m2.price * q2) + '점이에요.',
            '두 점수를 더하면 ' + (m1.price * q1) + ' + ' + (m2.price * q2) + ' = ' + ans + '점이에요.'
          ],
          explanation: '(' + m1.price + ' × ' + q1 + ') + (' + m2.price + ' × ' + q2 + ') = ' + (m1.price * q1) + ' + ' + (m2.price * q2) + ' = ' + ans + '점입니다.',
          parentTip: '필요한 두 품목의 점수만 골라 각각 곱한 뒤 더하는 2단계 문장제입니다.'
        };
      }
    },
    {
      id: 'u22_2_v3_mul_and_remain',
      lessonIds: ['2-2-u2-l9', '2-2-u2-l10'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const friends = rng.int(5, 8);
        const each = rng.int(4, 7);
        const used = friends * each;
        const ans = rng.int(6, 28);
        const total = used + ans;
        const choices = H.buildNumChoices(rng, ans, [used, Math.max(1, total - friends - each), ans + each], { min: 1, max: 85, unit: '개' });
        return {
          fp: 'u22_2_v3_mr_' + total + '_' + friends + '_' + each,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l9',
          prompt: H.withJosa(name, '은/는') + ' 사탕을 <b>' + total + '개</b> 가지고 있었습니다. 친구 <b>' + friends + '명</b>에게 <b>' + each + '개씩</b> 나누어 주었다면 남은 사탕은 몇 개인가요?',
          visual: {
            type: 'info-table',
            headers: ['처음 사탕', '친구 수', '1명당', '남은 사탕'],
            rows: [[total + '개', friends + '명', each + '개씩', '?']]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans + '개',
          answerDisplay: ans + '개',
          hints: [
            '먼저 친구들에게 나누어 준 사탕 수를 곱셈으로 구하세요: ' + each + ' × ' + friends + ' = ' + used + '개',
            '처음 사탕 ' + total + '개에서 ' + used + '개를 빼야 해요.',
            total + ' − ' + used + ' = ' + ans + '개가 남아요.'
          ],
          explanation: '나누어 준 사탕은 ' + each + ' × ' + friends + ' = ' + used + '개이므로 남은 사탕은 ' + total + ' − ' + used + ' = ' + ans + '개입니다.',
          parentTip: '곱셈 결과를 먼저 구한 뒤 전체에서 빼는 2단계 계산 순서를 익히게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_2_v3_rps_score_table',
      lessonIds: ['2-2-u2-l9', '2-2-u2-l10'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const pt = rng.pick([3, 4, 5, 6, 7, 8]);
        const wins = rng.int(3, 6);
        const rounds = [];
        for (let i = 0; i < 8; i++) rounds.push(i < wins ? '승' : '패');
        const shuffled = rng.shuffle(rounds);
        const ans = pt * wins;
        const choices = H.buildNumChoices(rng, ans, [pt * (wins - 1), pt * Math.min(8, wins + 1), pt * (8 - wins)], { min: 3, max: 64, unit: '점' });
        return {
          fp: 'u22_2_v3_rps_' + pt + '_' + wins + '_' + shuffled.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l9',
          prompt: H.withJosa(name, '이/가') + ' 가위바위보를 8번 했습니다. 이길 때마다 <b>' + pt + '점</b>을 얻을 때, ' + H.withJosa(name, '이/가') + ' 얻은 점수는 모두 몇 점인가요?',
          visual: {
            type: 'info-table',
            headers: ['회차', '1~2회', '3~4회', '5~6회', '7~8회'],
            rows: [['결과', shuffled[0] + ', ' + shuffled[1], shuffled[2] + ', ' + shuffled[3], shuffled[4] + ', ' + shuffled[5], shuffled[6] + ', ' + shuffled[7]]]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans + '점',
          answerDisplay: ans + '점 (' + wins + '승)',
          hints: [
            '표에서 ‘승’이 모두 몇 번 있는지 빠짐없이 세어 보세요!',
            '‘승’이 ' + wins + '번이므로 ' + pt + ' × ' + ko.w(wins, '을/를') + ' 계산해요.',
            pt + ' × ' + wins + ' = ' + ans + '점이에요!'
          ],
          explanation: '표에서 이긴 횟수(승)는 ' + wins + '번이므로 얻은 점수는 ' + pt + ' × ' + wins + ' = ' + ans + '점입니다.',
          parentTip: '표에서 필요한 기록(승)을 먼저 센 뒤 곱셈구구로 점수를 계산하는 실생활 문제입니다.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u22_2_v4_symbol_mul_chain',
      lessonIds: ['2-2-u2-l8', '2-2-u2-l9', '2-2-u2-l10'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const star = rng.int(3, 9);
        const triPool = [3, 4, 5, 6, 7, 8, 9].filter(function (x) { return x !== star; });
        const tri = rng.pick(triPool);
        const sq = star * star;
        const prod2 = star * tri;
        const choices = H.buildNumChoices(rng, tri, [star, Math.max(1, tri - 1), Math.min(9, tri + 1)], { min: 1, max: 9 });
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
          inputType: 'choice',
          choices: choices,
          answer: String(tri),
          answerDisplay: String(tri),
          hints: [
            '저울 ①에서 같은 두 수를 곱해 ' + ko.w(sq, '이/가') + ' 되는 수 ★를 찾으세요.',
            star + ' × ' + star + ' = ' + sq + '이므로 ★ = ' + ko.w(star, '이에요/예요') + '.',
            '저울 ②에서 ' + star + ' × ▲ = ' + prod2 + '이므로 ▲ = ' + ko.w(tri, '이에요/예요') + '.'
          ],
          explanation: '★ × ★ = ' + sq + '에서 ★ = ' + star + '이고, ' + star + ' × ▲ = ' + prod2 + '에서 ▲ = ' + tri + '입니다.',
          parentTip: '같은 수 곱하기(3×3=9, 4×4=16, …, 9×9=81)를 먼저 찾아 두 번째 식에 대입하는 추론입니다.'
        };
      }
    },
    {
      id: 'u22_2_v4_split_blocks_two_ways',
      lessonIds: ['2-2-u2-l9', '2-2-u2-l10'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(3, 6);
        const b = rng.int(2, 5);
        const c = rng.int(2, 5);
        const d = rng.int(2, 6);
        const p1 = a * b;
        const p2 = c * d;
        const ans = p1 + p2;
        return {
          fp: 'u22_2_v4_sb2_' + a + '_' + b + '_' + c + '_' + d,
          lessonId: (ctx && ctx.lessonId) || '2-2-u2-l10',
          needsFormulaLine: true,
          prompt: '연결 모형을 두 직사각형 묶음으로 나누어 세었습니다. 연결 모형은 <b>모두 몇 개</b>인가요?',
          visual: {
            type: 'clue-box',
            title: '두 묶음으로 나누어 세기',
            clues: [
              '가 묶음: 가로 <b>' + a + '개</b>, 세로 <b>' + b + '줄</b>',
              '나 묶음: 가로 <b>' + c + '개</b>, 세로 <b>' + d + '줄</b>',
              '(가와 나 묶음은 겹치지 않습니다.)'
            ]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: [
            '가 묶음은 ' + a + ' × ' + b + ' = ' + p1 + '개예요.',
            '나 묶음은 ' + c + ' × ' + d + ' = ' + p2 + '개예요.',
            p1 + ' + ' + p2 + ' = ' + ans + '개예요!'
          ],
          explanation: '가 묶음(' + a + ' × ' + b + ' = ' + p1 + '개)과 나 묶음(' + c + ' × ' + d + ' = ' + p2 + '개)을 더하면 모두 ' + ans + '개입니다.',
          parentTip: '복잡한 모양도 두 직사각형 묶음(a×b + c×d)으로 나누면 쉽게 구할 수 있어요.'
        };
      }
    }
  ]);
})(window);
