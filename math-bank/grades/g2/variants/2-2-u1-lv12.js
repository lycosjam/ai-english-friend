/* =========================================================
   grades/g2/variants/2-2-u1-lv12.js · 2학년 2학기 1단원 [네 자리 수] 변형·오개념 Lv.1~2 (8종)
   - 선행 금지: 만(10000) 이상(정답·문제 범위), 네 자리 수 세로셈, ×·÷ 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  const DKO = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
  function read4D(n) {
    const th = Math.floor(n / 1000);
    const h = Math.floor((n % 1000) / 100);
    const t = Math.floor((n % 100) / 10);
    const o = n % 10;
    let s = '';
    if (th > 0) s += (th === 1 ? '' : DKO[th]) + '천';
    if (h > 0) s += (h === 1 ? '' : DKO[h]) + '백';
    if (t > 0) s += (t === 1 ? '' : DKO[t]) + '십';
    if (o > 0) s += DKO[o];
    return s;
  }
  function numJosa(n, pair) {
    const ko = MathBank.ko;
    if (ko && ko.j) return ko.j(n, pair);
    const last = Math.abs(Number(n)) % 10;
    const hasBatchim = [0, 1, 3, 6, 7, 8].indexOf(last) !== -1;
    const parts = pair.split('/');
    return hasBatchim ? parts[0] : parts[1];
  }

  MathBank.helpers.registerVariants('2-2-u1', [
    /* ==================== Lv.1 기본변형 (4종) ==================== */
    {
      id: 'u22_1_v1_repr_bill_to_b10',
      lessonIds: ['2-2-u1-l2', '2-2-u1-l3'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const th1 = rng.int(2, 5), h1 = rng.int(1, 6), t1 = rng.int(1, 5), o1 = rng.int(1, 5);
        const v1 = th1 * 1000 + h1 * 100 + t1 * 10 + o1;
        const th2 = rng.int(2, 5), h2 = rng.int(1, 6), t2 = rng.int(1, 5);
        let v2 = th2 * 1000 + h2 * 100 + t2 * 10;
        if (v2 === v1) v2 += 100;
        const bigger = v1 > v2 ? '가' : '나';
        const other = bigger === '가' ? '나' : '가';
        const choices = H.buildConceptChoices(rng, bigger, [other, '둘 다 같다', '알 수 없다']);
        return {
          fp: 'u22_1_v1_bb_' + v1 + '_' + v2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l3',
          prompt: '가(수 모형)와 나(돈)가 나타내는 수 중에서 <b>더 큰 수</b>는 어느 쪽인가요?',
          speechText: '가 수 모형과 나 돈이 나타내는 수 중에서 더 큰 수는 어느 쪽인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: 'vs',
            items: [
              { label: '가', visual: { type: 'base10-4digit', th: th1, h: h1, t: t1, o: o1 } },
              { label: '나', visual: { type: 'coin-bill-set', b1000: Math.floor(v2 / 1000), c100: Math.floor((v2 % 1000) / 100), c10: Math.floor((v2 % 100) / 10) } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: bigger,
          answerDisplay: bigger,
          hints: [
            '가는 1000 모형 ' + th1 + '개, 100 모형 ' + h1 + '개, 10 모형 ' + t1 + '개, 1 모형 ' + o1 + '개로 ' + v1 + '이에요.',
            '나는 1000원 ' + Math.floor(v2 / 1000) + '장, 100원 ' + Math.floor((v2 % 1000) / 100) + '개, 10원 ' + Math.floor((v2 % 100) / 10) + '개로 ' + v2 + '이에요.',
            v1 + numJosa(v1, '과/와') + ' ' + v2 + numJosa(v2, '을/를') + ' 비교하면 더 큰 쪽은 ' + bigger + '예요.'
          ],
          explanation: '가는 ' + v1 + ', 나는 ' + v2 + '이므로 더 큰 쪽은 ' + bigger + '입니다.',
          parentTip: '천원 지폐와 동전 조합을 네 자리 수로 바꾼 뒤 천의 자리부터 차례로 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_1_v1_repr_place_table_4d',
      lessonIds: ['2-2-u1-l3', '2-2-u1-l4'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const d = H.distinctInts(rng, 4, 1, 9);
        const n = d[0] * 1000 + d[1] * 100 + d[2] * 10 + d[3];
        const askTh = rng.bool();
        const target = askTh ? d[0] : d[1];
        const ans = askTh ? d[0] * 1000 : d[1] * 100;
        const choices = H.buildNumChoices(rng, ans, [target, askTh ? d[0] * 100 : d[1] * 1000, d[2] * 10], { min: 1, max: 9999 });
        return {
          fp: 'u22_1_v1_pt4_' + n + '_' + (askTh ? 'TH' : 'H'),
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l4',
          prompt: '자릿값 표의 네 자리 수 <b>' + n + '</b>에서 숫자 <b>' + target + '</b>' + numJosa(target, '이/가') + ' 나타내는 값은 얼마인가요?',
          speechText: n + '에서 숫자 ' + target + numJosa(target, '이/가') + ' 나타내는 값은 얼마인가요?',
          visual: { type: 'place-table', rows: [{ digits: d.map(String) }] },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '숫자 ' + target + numJosa(target, '이/가') + ' 어느 자리에 있는지 표에서 확인하세요.',
            target + numJosa(target, '은/는') + ' ' + (askTh ? '천의 자리' : '백의 자리') + '에 있어요.',
            '따라서 나타내는 값은 ' + ans + '이에요.'
          ],
          explanation: target + numJosa(target, '은/는') + ' ' + (askTh ? '천의 자리' : '백의 자리') + ' 숫자이므로 나타내는 값은 ' + ans + '입니다.',
          parentTip: '같은 숫자라도 자리에 따라 값이 10배, 100배, 1000배 달라짐을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_1_v1_misc_mid_zero_4d',
      lessonIds: ['2-2-u1-l2', '2-2-u1-l3'],
      level: 1,
      misconception: true,
      misconceptionCode: 'MID_ZERO_OMIT_4D',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const th = rng.int(2, 9);
        const t = rng.int(2, 9);
        const o = rng.int(1, 9);
        const ans = th * 1000 + t * 10 + o;
        const word = read4D(ans);
        const wrongDrop = th * 100 + t * 10 + o;
        const wrongSwap = t !== o ? (th * 1000 + o * 10 + t) : (th * 1000 + t * 100 + o * 10);
        const choices = H.buildConceptChoices(rng, String(ans), [String(wrongDrop), String(wrongSwap), String(th * 1000 + t * 100 + o)]);
        const jRago = [2, 4, 5, 9].indexOf(o) !== -1 ? '라고' : '이라고';
        return {
          fp: 'u22_1_v1_mz4_' + ans,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l3',
          prompt: H.withJosa(name, '이/가') + ' <b>"' + word + '"</b>' + numJosa(ans, '을/를') + ' 숫자로 <b>' + wrongDrop + '</b>' + jRago + ' 잘못 썼습니다. 바르게 쓴 수는 어느 것인가요?',
          speechText: word + numJosa(ans, '을/를') + ' 숫자로 바르게 쓴 것은 어느 것인가요?',
          visual: { type: 'base10-4digit', th: th, h: 0, t: t, o: o, fullWidth: true },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '천 모형 ' + th + '개, 백 모형 0개, 십 모형 ' + t + '개, 일 모형 ' + o + '개예요.',
            '백의 자리가 비어 있으므로 0을 꼭 써야 네 자리 수가 돼요!',
            '따라서 ' + ans + '으로 써야 해요.'
          ],
          explanation: word + numJosa(ans, '은/는') + ' 백의 자리가 0이므로 ' + ans + '으로 씁니다.',
          parentTip: '"칠천오십칠"에서 백의 자리 0을 빠뜨려 757로 쓰는 실수가 매우 흔합니다.'
        };
      }
    },
    {
      id: 'u22_1_v1_misc_compare_3d_4d',
      lessonIds: ['2-2-u1-l6'],
      level: 1,
      misconception: true,
      misconceptionCode: 'COMPARE_3D_VS_4D',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const n3 = rng.int(850, 999);
        const n4 = rng.int(1005, 1490);
        const choices = H.buildConceptChoices(
          rng,
          n4 + ' (네 자리 수이므로)',
          [n3 + ' (맨 앞 숫자가 더 크므로)', '두 수는 같다', '알 수 없다']
        );
        return {
          fp: 'u22_1_v1_c34_' + n3 + '_' + n4,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
          prompt: H.withJosa(name, '이/가') + ' 맨 앞 숫자만 보고 <b>' + n3 + '</b>' + numJosa(n3, '이/가') + ' ' + n4 + '보다 크다고 말했습니다. <b>더 큰 수와 그 이유</b>가 바른 것은 어느 것인가요?',
          speechText: n3 + numJosa(n3, '과/와') + ' ' + n4 + ' 중에서 더 큰 수와 그 이유가 바른 것을 고르세요.',
          visual: { type: 'formula-card', html: '<b>' + n3 + '</b> &nbsp;&nbsp;vs&nbsp;&nbsp; <b>' + n4 + '</b>' },
          inputType: 'choice',
          choices: choices,
          answer: n4 + ' (네 자리 수이므로)',
          answerDisplay: n4 + ' (네 자리 수이므로)',
          hints: [
            '수의 크기를 비교할 때는 먼저 몇 자리 수인지 자리 수부터 비교해요!',
            n3 + numJosa(n3, '은/는') + ' 세 자리 수, ' + n4 + numJosa(n4, '은/는') + ' 네 자리 수예요.',
            '자리 수가 더 많은 ' + n4 + numJosa(n4, '이/가') + ' 더 커요.'
          ],
          explanation: '네 자리 수 ' + n4 + numJosa(n4, '은/는') + ' 세 자리 수 ' + n3 + '보다 자리 수가 많으므로 더 큽니다.',
          parentTip: '987과 1024처럼 맨 앞 숫자(9 vs 1)만 보고 틀리는 오개념을 "자리 수 먼저!" 원칙으로 교정해 주세요.'
        };
      }
    },

    /* ==================== Lv.2 유형변형 (4종) ==================== */
    {
      id: 'u22_1_v2_misc_regroup_hundreds',
      lessonIds: ['2-2-u1-l2', '2-2-u1-l3'],
      level: 2,
      misconception: true,
      misconceptionCode: 'REGROUP_HUNDREDS_4D',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const th = rng.int(1, 4);
        const h = rng.int(11, 15);
        const t = rng.int(1, 6);
        const o = rng.int(1, 6);
        const ans = th * 1000 + h * 100 + t * 10 + o;
        const wrongNoCarry = th * 1000 + (h - 10) * 100 + t * 10 + o;
        const wrongCarry2 = (th + 2) * 1000 + (h - 10) * 100 + t * 10 + o;
        const choices = H.buildConceptChoices(rng, String(ans), [String(wrongNoCarry), String(wrongCarry2), String(ans + 100)]);
        return {
          fp: 'u22_1_v2_rh_' + th + '_' + h + '_' + t + '_' + o,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l3',
          prompt: '1000 모형 <b>' + th + '개</b>, 100 모형 <b>' + h + '개</b>, 10 모형 <b>' + t + '개</b>, 1 모형 <b>' + o + '개</b>가 나타내는 수는 얼마인가요?',
          speechText: '1000 모형 ' + th + '개, 100 모형 ' + h + '개, 10 모형 ' + t + '개, 1 모형 ' + o + '개가 나타내는 수는 얼마인가요?',
          visual: { type: 'base10-4digit', th: th, h: h, t: t, o: o },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '100 모형 ' + h + '개 중 10개는 1000 모형 1개로 바꿀 수 있어요!',
            '그러면 1000 모형은 ' + (th + 1) + '개, 100 모형은 ' + (h - 10) + '개가 돼요.',
            '모두 합하면 ' + ans + '이에요.'
          ],
          explanation: '100 모형 ' + h + '개는 1000 모형 1개와 100 모형 ' + (h - 10) + '개이므로 전체 수는 ' + ans + '입니다.',
          parentTip: '100 모형이 10개 넘을 때 1000 모형으로 재묶음하는 연습이 네 자리 수 이해의 핵심입니다.'
        };
      }
    },
    {
      id: 'u22_1_v2_misc_zero_card_4d',
      lessonIds: ['2-2-u1-l6'],
      level: 2,
      misconception: true,
      misconceptionCode: 'ZERO_LEADING_4D',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const others = H.distinctInts(rng, 3, 2, 9).sort(function (a, b) { return a - b; });
        const cards = rng.shuffle([0, others[0], others[1], others[2]]);
        const ans = others[0] * 1000 + others[1] * 10 + others[2];
        const wrong0 = '0' + others[0] + others[1] + others[2];
        const wrongSwap = others[0] * 1000 + others[1] * 100 + others[2];
        const choices = H.buildConceptChoices(rng, String(ans), [wrong0, String(wrongSwap), String(others[0] * 1000 + others[2] * 10 + others[1])]);
        const jRago = [2, 4, 5, 9].indexOf(others[2]) !== -1 ? '라고' : '이라고';
        return {
          fp: 'u22_1_v2_zc4_' + others.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l6',
          prompt: H.withJosa(name, '이/가') + ' 수 카드 4장으로 가장 작은 네 자리 수를 <b>' + wrong0 + '</b>' + jRago + ' 적어 틀렸습니다. 만들 수 있는 <b>가장 작은 네 자리 수</b>는 얼마인가요?',
          speechText: '수 카드 4장을 모두 사용하여 만들 수 있는 가장 작은 네 자리 수는 얼마인가요?',
          visual: { type: 'digit-cards', cards: cards },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '네 자리 수의 천의 자리에는 0이 올 수 없어요!',
            '0을 제외한 가장 작은 숫자 ' + others[0] + numJosa(others[0], '을/를') + ' 천의 자리에 놓아요.',
            '남은 0, ' + others[1] + ', ' + others[2] + numJosa(others[2], '을/를') + ' 작은 순서대로 놓으면 ' + ans + '이에요.'
          ],
          explanation: '천의 자리에 ' + others[0] + ', 백의 자리에 0, 십의 자리에 ' + others[1] + ', 일의 자리에 ' + others[2] + numJosa(others[2], '을/를') + ' 놓아 ' + ans + '입니다.',
          parentTip: '0 카드는 맨 앞(천의 자리)에는 못 오고, 두 번째(백의 자리)에 와야 가장 작은 수가 됩니다.'
        };
      }
    },
    {
      id: 'u22_1_v2_misc_skip_boundary_4d',
      lessonIds: ['2-2-u1-l5'],
      level: 2,
      misconception: true,
      misconceptionCode: 'SKIP_BOUNDARY_4D',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const th = rng.int(2, 8);
        const start = th * 1000 + 970;
        const seq = [start, start + 10, start + 20, start + 30];
        const ans = seq[3];
        const wrongOver = ans + 100;
        const wrongSameTh = th * 1000;
        const choices = H.buildConceptChoices(rng, String(ans), [String(wrongOver), String(wrongSameTh), String(ans - 100)]);
        return {
          fp: 'u22_1_v2_sb4_' + start,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l5',
          prompt: '10씩 뛰어 세기 기차입니다. ' + H.withJosa(name, '이/가') + ' 빈칸에 <b>' + wrongSameTh + '</b>이라고 잘못 적었습니다. 빈칸에 알맞은 수는 얼마인가요?',
          speechText: '10씩 뛰어 세기 기차에서 ' + seq[2] + ' 다음 빈칸에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'skip-train',
            items: [
              { val: String(seq[0]) },
              { val: String(seq[1]) },
              { val: String(seq[2]), hi: true },
              { val: '?' }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            seq[0] + ' → ' + seq[1] + ' → ' + seq[2] + '으로 10씩 커지고 있어요.',
            seq[2] + '에서 10 커지면 990이 1000이 되면서 천의 자리가 1 커져요!',
            '따라서 빈칸에 알맞은 수는 ' + ans + '이에요.'
          ],
          explanation: seq[2] + '에서 10만큼 커지면 천의 자리가 1 올라가 ' + ans + '이 됩니다.',
          parentTip: '2990→3000처럼 십·백·천의 자리가 한꺼번에 올라가는 뛰어 세기 경계를 집중 연습해 주세요.'
        };
      }
    },
    {
      id: 'u22_1_v2_odd_one_out_4d',
      lessonIds: ['2-2-u1-l3', '2-2-u1-l4'],
      level: 2,
      patternType: 'odd-one-out',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const d = H.distinctInts(rng, 4, 2, 8);
        const th = d[0], h = d[1], t = d[2], o = d[3];
        const n = th * 1000 + h * 100 + t * 10 + o;
        const ok1 = read4D(n);
        const ok2 = '1000이 ' + th + '개, 100이 ' + h + '개, 10이 ' + t + '개, 1이 ' + o + '개인 수';
        const ok3 = '1000이 ' + (th - 1) + '개, 100이 ' + (h + 10) + '개, 10이 ' + t + '개, 1이 ' + o + '개인 수';
        const bad = '1000이 ' + th + '개, 100이 ' + t + '개, 10이 ' + h + '개, 1이 ' + o + '개인 수';
        const choices = H.buildConceptChoices(rng, bad, [ok1, ok2, ok3]);
        return {
          fp: 'u22_1_v2_ooo4_' + n,
          lessonId: (ctx && ctx.lessonId) || '2-2-u1-l4',
          prompt: '네 자리 수 <b>' + n + '</b>' + numJosa(n, '을/를') + ' 나타낸 것 중에서 <b>다른 수</b>를 나타내는 것은 어느 것인가요?',
          speechText: n + numJosa(n, '을/를') + ' 나타낸 것 중에서 다른 수를 나타내는 것은 어느 것인가요?',
          visual: { type: 'place-table', rows: [{ digits: d.map(String) }] },
          inputType: 'choice',
          choices: choices,
          answer: bad,
          answerDisplay: bad,
          hints: [
            n + numJosa(n, '은/는') + ' 백의 자리가 ' + h + ', 십의 자리가 ' + t + '이에요.',
            '100이 ' + (h + 10) + '개이면 1000이 1개 더 생겨 ' + n + numJosa(n, '과/와') + ' 같아요.',
            '백의 자리와 십의 자리가 바뀐 보기를 찾아보세요.'
          ],
          explanation: '"' + bad + '"는 ' + (th * 1000 + t * 100 + h * 10 + o) + numJosa(o, '을/를') + ' 나타내므로 ' + n + numJosa(n, '과/와') + ' 다릅니다.',
          parentTip: '네 자리 수를 한글 읽기, 자릿값 분해, 비표준 묶음과 비교해 보는 연습입니다.'
        };
      }
    }
  ]);
})(window);
