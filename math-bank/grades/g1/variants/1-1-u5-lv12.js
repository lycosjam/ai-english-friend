/* =========================================================
   grades/g1/variants/1-1-u5-lv12.js · 1학년 1학기 5단원 [50까지의 수] 변형·오개념 Lv.1~2 (8종)
   - 선행 금지: 50 초과의 수(정답·문제 범위), 받아올림 있는 계산, ×·÷ 기호 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  const TENS_KO = ['', '열', '스물', '서른', '마흔'];
  const ONES_KO = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'];

  MathBank.helpers.registerVariants('1-1-u5', [
    /* ==================== Lv.1 기본변형 (4종) ==================== */
    {
      id: 'u11_5_v1_repr_tenframe20',
      lessonIds: ['1-1-u5-l1', '1-1-u5-l2'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const it = H.pickItem(rng, rng.pick(['fruit', 'snack', 'toy']));
        const n = rng.int(11, 19);
        const o = n - 10;
        const choices = H.buildNumChoices(rng, n, [o * 10 + 1, n - 1, Math.min(20, n + 1)], { min: 10, max: 50 });
        return {
          fp: 'u11_5_v1_tf20_' + it.kind + '_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l1',
          prompt: '10칸 틀 두 개에 놓인 ' + it.name + '의 수를 보고 알맞은 수를 고르세요.',
          speechText: '10칸 틀에 놓인 ' + H.withJosa(it.name, '은/는') + ' 모두 몇 ' + it.unit + '인가요?',
          visual: { type: 'ten-frame', total: 20, filled: n, kind: it.kind },
          inputType: 'choice',
          choices: choices,
          answer: String(n),
          answerDisplay: String(n),
          hints: [
            '왼쪽 10칸 틀이 가득 차 있으므로 10' + it.unit + '예요.',
            '오른쪽 틀에는 낱개가 ' + o + it.unit + ' 놓여 있어요.',
            '10과 ' + o + '이면 ' + n + '이에요.'
          ],
          explanation: '10개씩 묶음 1개와 낱개 ' + o + '개이므로 ' + n + '입니다.',
          parentTip: '왼쪽 10칸이 꽉 차면 1부터 다시 세지 않고 "10, 11, 12…"로 이어 세게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_v1_repr_chart_plus',
      lessonIds: ['1-1-u5-l5', '1-1-u5-l6'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const center = rng.int(12, 38);
        const col = (center - 1) % 10;
        const c = (col === 0) ? center + 1 : (col === 9 ? center - 1 : center);
        const askDown = rng.bool();
        const ans = askDown ? c + 10 : c - 10;
        const choices = H.buildNumChoices(rng, ans, [askDown ? c + 1 : c - 1, askDown ? c - 10 : c + 10, c], { min: 1, max: 50 });
        return {
          fp: 'u11_5_v1_cp_' + c + '_' + (askDown ? 'D' : 'U'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l6',
          prompt: '50까지의 수 배열표 조각입니다. <b>?</b>에 알맞은 수는 얼마인가요?',
          speechText: '50까지의 수 배열표 조각에서 물음표에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'chart-puzzle',
            title: '50 수 배열표 조각',
            cells: [
              [null, askDown ? (c - 10) : '?', null],
              [c - 1, { val: c, highlight: true }, c + 1],
              [null, askDown ? '?' : (c + 10), null]
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '수 배열표에서 가로로 한 칸 가면 1씩, 세로로 한 칸 가면 10씩 변해요.',
            c + '의 바로 ' + (askDown ? '아래' : '위') + ' 칸이므로 10만큼 ' + (askDown ? '큰' : '작은') + ' 수예요.',
            '알맞은 수는 ' + ans + '이에요.'
          ],
          explanation: c + '보다 10만큼 ' + (askDown ? '큰' : '작은') + ' 수는 ' + ans + '입니다.',
          parentTip: '세로 이동은 1이 아니라 10씩 커지거나 작아진다는 규칙을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_v1_misc_ones_first',
      lessonIds: ['1-1-u5-l3', '1-1-u5-l4'],
      level: 1,
      misconception: true,
      misconceptionCode: 'ONES_FIRST_REVERSE',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const t = rng.int(1, 4);
        const oPool = [];
        for (let k = 1; k <= 4; k++) if (k !== t) oPool.push(k);
        const o = rng.pick(oPool);
        const ans = t * 10 + o;
        const wrongRev = o * 10 + t;
        const choices = H.buildConceptChoices(rng, String(ans), [String(wrongRev), String(t + o), String(Math.min(50, ans + 10))], [String(ans - 1), String(ans + 1)]);
        return {
          fp: 'u11_5_v1_of_' + t + '_' + o,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l4',
          prompt: '"<b>낱개(1)가 ' + o + '개, 10개씩 묶음이 ' + t + '개</b>인 수"를 ' + H.withJosa(name, '이/가') + ' <b>' + wrongRev + '</b>' + (t === 1 || t === 3 ? '이라고' : '라고') + ' 잘못 적었습니다. 바른 수는 얼마인가요?',
          speechText: '낱개가 ' + o + '개, 10개씩 묶음이 ' + t + '개인 수는 얼마인가요?',
          visual: { type: 'tens-ones', tens: t, ones: o, labels: true },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '문장에 낱개가 먼저 나왔더라도 십의 자리에는 10개씩 묶음 수를 써야 해요!',
            '10개씩 묶음은 ' + t + '개, 낱개는 ' + o + '개예요.',
            '따라서 바른 수는 ' + ans + '이에요.'
          ],
          explanation: '10개씩 묶음 ' + t + '개와 낱개 ' + o + '개를 모으면 ' + ans + '입니다. (말한 순서대로 쓰면 안 돼요.)',
          parentTip: '낱개를 먼저 부르는 문제에서 숫자를 거꾸로 적는 실수가 매우 흔합니다.'
        };
      }
    },
    {
      id: 'u11_5_v1_misc_ko_concat',
      lessonIds: ['1-1-u5-l3', '1-1-u5-l4'],
      level: 1,
      misconception: true,
      misconceptionCode: 'KO_WRITE_CONCAT_ZERO',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const t = rng.int(2, 4);
        const oPool = [];
        for (let k = 1; k <= 4; k++) if (k !== t) oPool.push(k);
        const o = rng.pick(oPool);
        const ans = t * 10 + o;
        const koWord = TENS_KO[t] + ONES_KO[o];
        const wrongDrop = t * 10;
        const choices = H.buildConceptChoices(rng, String(ans), [String(wrongDrop), String(o * 10 + t), String(t + o)], [String(ans + 1), String(ans - 1)]);
        return {
          fp: 'u11_5_v1_kc_' + t + '_' + o,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l4',
          prompt: H.withJosa(name, '이/가') + ' <b>"' + koWord + '"</b>' + H.withJosa(koWord, '을/를').slice(koWord.length) + ' 숫자로 <b>' + wrongDrop + '</b>이라고 잘못 썼습니다. 바르게 쓴 수는 어느 것인가요?',
          speechText: H.withJosa(koWord, '을/를') + ' 숫자로 바르게 쓴 것은 어느 것인가요?',
          visual: { type: 'tens-ones', tens: t, ones: o, labels: true },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            H.withJosa(TENS_KO[t], '은/는') + ' ' + (t * 10) + ', ' + H.withJosa(ONES_KO[o], '은/는') + ' ' + o + '를 뜻해요.',
            (t * 10) + '의 0 자리에 낱개 ' + o + '가 들어가야 해요.',
            '따라서 ' + H.withJosa(koWord, '은/는') + ' 숫자로 ' + ans + '이에요.'
          ],
          explanation: H.withJosa(koWord, '은/는') + ' 10개씩 묶음 ' + t + '개와 낱개 ' + o + '개이므로 ' + ans + '으로 씁니다.',
          parentTip: '"서른둘"처럼 우리말 수를 10개씩 묶음과 낱개로 나누어 정확히 쓰는 연습을 해 주세요.'
        };
      }
    },

    /* ==================== Lv.2 유형변형 (4종) ==================== */
    {
      id: 'u11_5_v2_misc_regroup_ones',
      lessonIds: ['1-1-u5-l3', '1-1-u5-l4'],
      level: 2,
      misconception: true,
      misconceptionCode: 'REGROUP_ONES_FAIL',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const t = rng.int(1, 3);
        const o = rng.int(11, 18);
        const ans = t * 10 + o;
        const wrongSum = t + o;
        const wrongDrop = (t * 10) + (o - 10);
        const choices = H.buildConceptChoices(rng, String(ans), [String(wrongSum), String(wrongDrop), String(ans - 1)], [String(ans + 1), String(Math.min(50, ans + 10))]);
        return {
          fp: 'u11_5_v2_ro_' + t + '_' + o,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l4',
          prompt: '10개씩 묶음이 <b>' + t + '개</b>, 낱개가 <b>' + o + '개</b> 있습니다. 이 수는 모두 얼마인가요?',
          speechText: '10개씩 묶음이 ' + t + '개, 낱개가 ' + o + '개 있으면 모두 얼마인가요?',
          visual: { type: 'tens-ones', tens: t, ones: o, labels: true },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '낱개 ' + o + '개 중에서 10개를 다시 10개씩 묶음 1개로 묶을 수 있어요!',
            '그러면 10개씩 묶음은 ' + (t + 1) + '개, 남는 낱개는 ' + (o - 10) + '개가 돼요.',
            '따라서 이 수는 ' + ans + '이에요.'
          ],
          explanation: '낱개 ' + o + '개는 10개씩 묶음 1개와 낱개 ' + (o - 10) + '개이므로 전체는 10개씩 묶음 ' + (t + 1) + '개, 낱개 ' + (o - 10) + '개인 ' + ans + '입니다.',
          parentTip: '낱개가 10개 이상이면 10개를 새로 묶어 십의 자리에 올려 주는 재묶음 감각을 길러 주세요.'
        };
      }
    },
    {
      id: 'u11_5_v2_misc_decade_boundary',
      lessonIds: ['1-1-u5-l5', '1-1-u5-l6'],
      level: 2,
      misconception: true,
      misconceptionCode: 'DECADE_BOUNDARY_310',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const tens = rng.int(1, 4);
        const before = tens * 10 + 9;
        const ans = (tens + 1) * 10;
        const wrongBound = String(tens * 10);
        const cells = [before - 2, before - 1, before, null];
        if (ans < 50) cells.push(ans + 1);
        const choices = H.buildConceptChoices(rng, String(ans), [wrongBound, String(before - 10), String(ans - 1)], [String(Math.min(50, ans + 1)), String(before - 1)]);
        return {
          fp: 'u11_5_v2_db_' + before,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l5',
          prompt: H.withJosa(name, '이/가') + ' <b>' + before + '</b> 바로 다음 수를 <b>' + wrongBound + '</b>이라고 잘못 썼습니다. 빈칸에 알맞은 수는 얼마인가요?',
          speechText: before + ' 바로 다음에 오는 수는 얼마인가요?',
          visual: { type: 'number-strip', cells: cells, highlight: [2] },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            before + '는 10개씩 묶음 ' + tens + '개와 낱개 9개예요.',
            '낱개가 1개 늘어나면 낱개 10개가 새 10묶음 1개가 돼요.',
            '10개씩 묶음이 ' + (tens + 1) + '개가 되므로 ' + ans + '이에요.'
          ],
          explanation: before + '에서 1 커지면 십의 자리가 1 커지고 일의 자리가 0이 되어 ' + ans + '입니다.',
          parentTip: '19→20, 29→30, 39→40, 49→50처럼 앞자리가 바뀌는 경계 수를 집중 연습해 주세요.'
        };
      }
    },
    {
      id: 'u11_5_v2_misc_compare_ones',
      lessonIds: ['1-1-u5-l7', '1-1-u5-l8'],
      level: 2,
      misconception: true,
      misconceptionCode: 'COMPARE_ONES_ONLY',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const tSmall = rng.int(1, 3);
        const tBig = tSmall + 1;
        const smallNum = tSmall * 10 + rng.int(7, 9);
        const bigNum = tBig * 10 + rng.int(0, 3);
        const choices = H.buildConceptChoices(
          rng,
          bigNum + ' (십의 자리가 더 크므로)',
          [smallNum + ' (일의 자리가 더 크므로)', '두 수는 같다', '알 수 없다']
        );
        return {
          fp: 'u11_5_v2_co_' + smallNum + '_' + bigNum,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l7',
          prompt: H.withJosa(name, '이/가') + ' 일의 자리 숫자만 보고 <b>' + smallNum + '</b>' + (smallNum % 10 === 9 ? '가' : '이') + ' 더 크다고 말했습니다. 두 수 중 <b>더 큰 수와 그 이유</b>가 바른 것은 어느 것인가요?',
          speechText: smallNum + '과 ' + bigNum + ' 중에서 더 큰 수와 그 이유가 바른 것을 고르세요.',
          visual: { type: 'digit-cards', cards: [String(smallNum), String(bigNum)] },
          inputType: 'choice',
          choices: choices,
          answer: bigNum + ' (십의 자리가 더 크므로)',
          answerDisplay: bigNum + ' (십의 자리가 더 크므로)',
          hints: [
            '두 자리 수를 비교할 때는 먼저 10개씩 묶음(십의 자리)을 비교해요.',
            smallNum + '은 10묶음이 ' + tSmall + '개, ' + bigNum + '은 10묶음이 ' + tBig + '개예요.',
            '십의 자리가 더 큰 ' + bigNum + '이 더 커요.'
          ],
          explanation: '십의 자리 ' + tBig + '이 ' + tSmall + '보다 크므로 일의 자리에 상관없이 ' + bigNum + '이 더 큽니다.',
          parentTip: '29와 31처럼 일의 자리가 큰 쪽에 속아 비교를 틀리는 대표 오개념입니다.'
        };
      }
    },
    {
      id: 'u11_5_v2_odd_one_out_repr',
      lessonIds: ['1-1-u5-l4'],
      level: 2,
      patternType: 'odd-one-out',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const t = rng.int(2, 4);
        const oPool = [];
        for (let k = 1; k <= 4; k++) if (k !== t) oPool.push(k);
        const o = rng.pick(oPool);
        const n = t * 10 + o;
        const ok1 = '10개씩 묶음 ' + t + '개와 낱개 ' + o + '개';
        const ok2 = TENS_KO[t] + ONES_KO[o];
        const ok3 = '10개씩 묶음 ' + (t - 1) + '개와 낱개 ' + (o + 10) + '개';
        const bad = '10개씩 묶음 ' + o + '개와 낱개 ' + t + '개';
        const choices = H.buildConceptChoices(rng, bad, [ok1, ok2, ok3]);
        return {
          fp: 'u11_5_v2_ooo_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-1-u5-l4',
          prompt: '수 <b>' + n + '</b>을 나타낸 것 중에서 <b>다른 수</b>를 나타내는 것은 어느 것인가요?',
          speechText: n + '을 나타낸 것 중에서 다른 수를 나타내는 것은 어느 것인가요?',
          visual: { type: 'tens-ones', tens: t, ones: o, labels: true },
          inputType: 'choice',
          choices: choices,
          answer: bad,
          answerDisplay: bad,
          hints: [
            n + '은 10개씩 묶음 ' + t + '개와 낱개 ' + o + '개예요.',
            '10개씩 묶음 ' + (t - 1) + '개와 낱개 ' + (o + 10) + '개도 낱개 10개를 묶으면 ' + n + '이 돼요.',
            '십의 자리와 일의 자리가 바뀐 보기를 찾아보세요.'
          ],
          explanation: '"' + bad + '"는 ' + (o * 10 + t) + '을 나타내므로 ' + n + '과 다릅니다.',
          parentTip: '같은 두 자리 수를 여러 방식으로 표현해 보며 자릿값 이해를 넓혀 주세요.'
        };
      }
    }
  ]);
})(window);
