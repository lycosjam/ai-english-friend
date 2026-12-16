/* =========================================================
   grades/g1/variants/1-2-u2-lv34.js · 1학년 2학기 2단원 [덧셈과 뺄셈(1)] 변형·오개념 Lv.3~4 (5종)
   - 2022 개정 동아출판 1-2 기준: 세 수의 덧셈·뺄셈(9 이하), 10이 되는 더하기, 10에서 빼기, 10을 만들어 더하기
   - 선행 금지: 두 자리 수 덧뺄셈(6단원), 받아올림/내림 일반식(4단원), 세로셈, ×·÷ 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  MathBank.helpers.registerVariants('1-2-u2', [
    /* ==================== Lv.3 응용변형 (3종) ==================== */
    {
      id: 'u12_2_c22_v3_acorn_path',
      lessonIds: ['1-2-u2-l5', '1-2-u2-l6'],
      level: 3,
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a = rng.int(2, 8);
        const b = 10 - a;
        const c = rng.int(2, 8);
        const ans = 10 + c;
        const choices = H.buildNumChoices(rng, ans, [10, a + c, b + c], { min: 10, max: 19, unit: '개' });
        return {
          fp: 'u12_2_c22_v3_ap_' + a + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l5',
          prompt: H.withJosa(name, '이/가') + ' 숲길을 걸으며 도토리를 첫 번째 바구니에서 <b>' + a + '개</b>, 두 번째에서 <b>' + c + '개</b>, 세 번째에서 <b>' + b + '개</b> 주웠습니다. 도토리는 모두 몇 개일까요?',
          speechText: '도토리를 ' + a + '개, ' + c + '개, ' + b + '개 주우면 모두 몇 개일까요?',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            items: [
              { label: '첫째 바구니 (' + a + '개)', visual: { type: 'count-objects', kind: 'carrot', count: a, perRow: 5 } },
              { label: '둘째 바구니 (' + c + '개)', visual: { type: 'count-objects', kind: 'carrot', count: c, perRow: 5 } },
              { label: '셋째 바구니 (' + b + '개)', visual: { type: 'count-objects', kind: 'carrot', count: b, perRow: 5 } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans + '개',
          answerDisplay: ans + '개',
          hints: [
            '세 바구니의 합은 ' + a + ' + ' + c + ' + ' + b + '이에요.',
            '먼저 합이 10이 되는 첫째(' + a + ')와 셋째(' + b + ')를 묶어 10을 만들어요.',
            '10 + ' + c + ' = ' + ans + '개예요.'
          ],
          explanation: a + ' + ' + b + ' = 10을 먼저 만든 뒤 ' + c + '를 더하면 모두 ' + ans + '개입니다.',
          parentTip: '익힘책 33쪽 도토리 길 문제처럼 세 묶음을 더할 때 10이 되는 짝을 먼저 찾게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_2_c22_v3_sub3_extra_info',
      lessonIds: ['1-2-u2-l2', '1-2-u2-l6'],
      level: 3,
      patternType: 'extra-info',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 2);
        const it = H.pickItem(rng, rng.pick(['fruit', 'snack']));
        const a = rng.int(7, 9);
        const b = rng.int(2, 3);
        const c = rng.int(1, a - b - 1);
        const trap = rng.int(2, 5);
        const ans = a - b - c;
        const choices = H.buildNumChoices(rng, ans, [a - b, a - c, Math.max(0, ans + 1)], { min: 0, max: 9, unit: it.unit });
        return {
          fp: 'u12_2_c22_v3_s3e_' + a + '_' + b + '_' + c + '_' + trap,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l2',
          prompt: '접시에 ' + it.name + ' <b>' + a + it.unit + '</b>와 우유 ' + trap + '병이 있었습니다. ' + H.withJosa(names[0], '이/가') + ' ' + it.name + ' <b>' + b + it.unit + '</b>를 먹고, ' + H.withJosa(names[1], '이/가') + ' <b>' + c + it.unit + '</b>를 더 먹었다면 남은 ' + it.name + '는 몇 ' + it.unit + '일까요?',
          speechText: it.name + ' ' + a + it.unit + ' 중에서 ' + b + it.unit + '와 ' + c + it.unit + '를 먹으면 남은 ' + it.name + '는 몇 ' + it.unit + '일까요?',
          visual: { type: 'count-objects', kind: it.kind, count: a, crossed: b + c, perRow: 5 },
          inputType: 'choice',
          choices: choices,
          answer: ans + it.unit,
          answerDisplay: ans + it.unit,
          hints: [
            '우유 ' + trap + '병은 ' + it.name + ' 개수와 상관없는 정보예요.',
            '세 수의 뺄셈식 ' + a + ' − ' + b + ' − ' + c + '를 세워요.',
            a + ' − ' + b + ' = ' + (a - b) + ', ' + (a - b) + ' − ' + c + ' = ' + ans + it.unit + '예요.'
          ],
          explanation: '남은 ' + it.name + '는 ' + a + ' − ' + b + ' − ' + c + ' = ' + ans + it.unit + '입니다.',
          parentTip: '문제 속 불필요한 숫자(우유 ' + trap + '병)에 속지 않고 묻는 대상만 골라 식을 세우게 해 주세요.'
        };
      }
    },
    {
      id: 'u12_2_c22_v3_compare_bar_10',
      lessonIds: ['1-2-u2-l4', '1-2-u2-l6'],
      level: 3,
      patternType: 'reverse-word',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 2);
        const it = H.pickItem(rng, rng.pick(['toy', 'sticker', 'snack']));
        const d = rng.int(2, 8);
        const ans = 10 - d;
        const choices = H.buildNumChoices(rng, ans, [10 + d, d, ans + 1], { min: 1, max: 19, unit: it.unit });
        return {
          fp: 'u12_2_c22_v3_cb10_' + d + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l4',
          prompt: H.withJosa(names[0], '은/는') + ' ' + H.withJosa(it.name, '을/를') + ' <b>10' + it.unit + '</b> 가지고 있습니다. ' + H.withJosa(names[0], '은/는') + ' ' + names[1] + '보다 <b>' + d + it.unit + ' 더 많이</b> 가지고 있습니다. ' + H.withJosa(names[1], '은/는') + ' 몇 ' + it.unit + ' 가지고 있을까요?',
          speechText: names[0] + '는 10' + it.unit + ' 가지고 있고 ' + names[1] + '보다 ' + d + it.unit + ' 더 많습니다. ' + names[1] + '는 몇 ' + it.unit + '일까요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: names[0], value: 10, text: '10' + it.unit },
              { label: names[1], value: ans, text: '□' + it.unit, blank: true }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: names[0] + ' 쪽이 ' + d + it.unit + ' 더 많음' }
          },
          inputType: 'choice',
          choices: choices,
          answer: ans + it.unit,
          answerDisplay: ans + it.unit,
          hints: [
            '비교 띠를 보면 ' + names[1] + '의 띠가 10' + it.unit + '보다 짧아요.',
            '"더 많이"라는 말에 속아 10 + ' + d + '로 더하면 안 돼요!',
            '10 − ' + d + ' = ' + ans + it.unit + '이에요.'
          ],
          explanation: names[1] + '는 ' + names[0] + '보다 ' + d + it.unit + ' 적으므로 10 − ' + d + ' = ' + ans + it.unit + '입니다.',
          parentTip: '10에서 빼기와 역문장제를 결합한 유형입니다. 누가 더 적은지 띠 길이로 먼저 확인하게 해 주세요.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (2종) ==================== */
    {
      id: 'u12_2_c22_v4_make10_infer',
      lessonIds: ['1-2-u2-l3', '1-2-u2-l5', '1-2-u2-l6'],
      level: 4,
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const star = rng.int(2, 8);
        const tri = 10 - star;
        const c = rng.int(2, 7);
        const sum2 = 10 + c;
        const choices = H.buildNumChoices(rng, tri, [star, c, Math.min(9, tri + 1)], { min: 1, max: 9 });
        return {
          fp: 'u12_2_c22_v4_mi_' + star + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l6',
          prompt: '두 양팔저울이 모두 수평일 때, <b>▲</b>에 알맞은 수는 얼마인가요?',
          speechText: '별 더하기 세모 더하기 ' + c + '는 ' + sum2 + '이고 별이 ' + star + '일 때 세모는 얼마인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '저울 ①', visual: { type: 'expr-balance', left: '★ + ▲ + ' + c, right: String(sum2), tilt: 'even', centerMark: '=' } },
              { label: '저울 ②', visual: { type: 'expr-balance', left: '10 − ★', right: String(tri), tilt: 'even', centerMark: '=' } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(tri),
          answerDisplay: String(tri),
          hints: [
            '저울 ①에서 ★ + ▲ + ' + c + ' = ' + sum2 + '이므로 ★ + ▲ = 10이에요.',
            '저울 ②에서 10 − ★ = ' + tri + '이므로 ★ = ' + star + '이에요.',
            star + ' + ▲ = 10이므로 ▲ = ' + tri + '이에요!'
          ],
          explanation: '저울 ②에서 ★ = ' + star + '이고, 저울 ①에서 ★ + ▲ = 10이므로 ▲ = 10 − ' + star + ' = ' + tri + '입니다.',
          parentTip: '두 식을 연결해 10의 짝꿍으로 추론하는 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u12_2_c22_v4_two_equations_10',
      lessonIds: ['1-2-u2-l5', '1-2-u2-l6'],
      level: 4,
      patternType: 'case-count',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sets = [
          { cards: [1, 2, 4, 6, 8, 9], target: 16, ok: '2 + 8 + 6', wrongs: ['1 + 9 + 4', '4 + 6 + 8', '2 + 8 + 4'] },
          { cards: [1, 3, 4, 6, 7, 9], target: 17, ok: '1 + 9 + 7', wrongs: ['3 + 7 + 4', '4 + 6 + 9', '1 + 9 + 4'] },
          { cards: [2, 3, 5, 5, 7, 8], target: 18, ok: '3 + 7 + 8', wrongs: ['2 + 8 + 5', '5 + 5 + 3', '2 + 8 + 7'] },
          { cards: [1, 2, 3, 7, 8, 9], target: 13, ok: '1 + 9 + 3', wrongs: ['2 + 8 + 7', '3 + 7 + 9', '2 + 8 + 1'] }
        ];
        const sc = rng.pick(sets);
        const choices = H.buildConceptChoices(rng, sc.ok, sc.wrongs);
        return {
          fp: 'u12_2_c22_v4_te10_' + sc.target + '_' + sc.cards.join(''),
          lessonId: (ctx && ctx.lessonId) || '1-2-u2-l6',
          prompt: '수 카드 중에서 3장을 골라 <b>10을 만들어 더하기</b>로 합이 <b>' + sc.target + '</b>이 되는 바른 식을 고르세요.',
          speechText: '수 카드 중 3장을 골라 합이 ' + sc.target + '이 되는 바른 덧셈식을 고르세요.',
          visual: { type: 'digit-cards', cards: sc.cards },
          inputType: 'choice',
          choices: choices,
          answer: sc.ok,
          answerDisplay: sc.ok,
          hints: [
            sc.target + '은 10과 ' + (sc.target - 10) + '을 더한 수예요.',
            '더하여 10이 되는 두 수에 ' + (sc.target - 10) + '이 함께 들어 있는 식을 찾아요.',
            sc.ok + ' = ' + sc.target + '이에요!'
          ],
          explanation: sc.ok + '은 10이 되는 두 수와 ' + (sc.target - 10) + '을 더해 ' + sc.target + '이 됩니다.',
          parentTip: '익힘책 36쪽처럼 여러 수 카드에서 10의 짝과 남은 수를 조합해 목표 합을 만드는 연습입니다.'
        };
      }
    }
  ]);
})(window);
