/* =========================================================
   js/variants/2-1-u1-lv12.js · 2학년 1학기 1단원 [세 자리 수] 변형·오개념 Lv.1~2 (8종)
   - 선행 금지: ×·÷ 기호, 네 자리 수(1000 초과, 정답·문제 범위) 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;

  const DKO = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
  function read3D(n) {
    const h = Math.floor(n / 100);
    const t = Math.floor((n % 100) / 10);
    const o = n % 10;
    let s = '';
    if (h > 0) s += (h === 1 ? '' : DKO[h]) + '백';
    if (t > 0) s += (t === 1 ? '' : DKO[t]) + '십';
    if (o > 0) s += DKO[o];
    return s;
  }

  MathBank.helpers.registerVariants('2-1-u1', [
    /* ==================== Lv.1 기본변형 (4종) ==================== */
    {
      id: 'u21_1_v1_repr_b10_coin',
      lessonIds: ['2-1-u1-l2', '2-1-u1-l3'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const h1 = rng.int(2, 6), t1 = rng.int(1, 7), o1 = rng.int(0, 5);
        const v1 = h1 * 100 + t1 * 10 + o1;
        const h2 = rng.int(2, 6), t2 = rng.int(1, 7);
        let v2 = h2 * 100 + t2 * 10;
        if (v2 === v1) v2 += 10;
        const bigger = v1 > v2 ? '가' : '나';
        const other = bigger === '가' ? '나' : '가';
        const choices = H.buildConceptChoices(rng, bigger, [other, '둘 다 같다', '알 수 없다']);
        return {
          fp: 'u21_1_v1_bc_' + v1 + '_' + v2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l3',
          prompt: '가(수 모형)와 나(동전)가 나타내는 수 중에서 <b>더 큰 수</b>는 어느 쪽인가요?',
          speechText: '가 수 모형과 나 동전이 나타내는 수 중에서 더 큰 수는 어느 쪽인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: 'vs',
            items: [
              { label: '가', visual: { type: 'base10-3digit', h: h1, t: t1, o: o1 } },
              { label: '나', visual: { type: 'coin-bill-set', b1000: 0, c100: Math.floor(v2 / 100), c10: Math.floor((v2 % 100) / 10) } }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: bigger,
          answerDisplay: bigger,
          hints: [
            '가는 100 모형 ' + h1 + '개, 10 모형 ' + t1 + '개, 1 모형 ' + o1 + '개이므로 ' + v1 + '이에요.',
            '나는 100원 동전 ' + Math.floor(v2 / 100) + '개, 10원 동전 ' + Math.floor((v2 % 100) / 10) + '개이므로 ' + v2 + '이에요.',
            v1 + '과 ' + v2 + '를 비교하면 더 큰 쪽은 ' + bigger + '예요.'
          ],
          explanation: '가는 ' + v1 + ', 나는 ' + v2 + '이므로 더 큰 쪽은 ' + bigger + '입니다.',
          parentTip: '수 모형과 동전처럼 표현이 달라도 각각의 세 자리 수를 먼저 구해 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_v1_repr_place_table',
      lessonIds: ['2-1-u1-l3', '2-1-u1-l4'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const h = rng.int(2, 9);
        const t = rng.int(1, 9);
        const o = rng.int(1, 9);
        const n = h * 100 + t * 10 + o;
        const choices = H.buildNumChoices(rng, n, [h * 100 + o * 10 + t, t * 100 + h * 10 + o, n + 10], { min: 100, max: 999 });
        return {
          fp: 'u21_1_v1_pt_' + n,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l4',
          prompt: '자릿값 표에 나타낸 세 자리 수는 얼마인가요?',
          speechText: '자릿값 표에 나타낸 세 자리 수는 얼마인가요?',
          visual: { type: 'place-table-3d', rows: [{ digits: [String(h), String(t), String(o)] }] },
          inputType: 'choice',
          choices: choices,
          answer: String(n),
          answerDisplay: String(n),
          hints: [
            '백의 자리가 ' + h + '이면 ' + (h * 100) + '이에요.',
            '십의 자리가 ' + t + '이면 ' + (t * 10) + ', 일의 자리는 ' + o + '이에요.',
            '모두 합하면 ' + n + '이에요.'
          ],
          explanation: (h * 100) + ', ' + (t * 10) + ', ' + o + '을 모으면 ' + n + '입니다.',
          parentTip: '백의 자리·십의 자리·일의 자리를 차례대로 읽어 수로 쓰는 연습을 해 보세요.'
        };
      }
    },
    {
      id: 'u21_1_v1_misc_mid_zero',
      lessonIds: ['2-1-u1-l2', '2-1-u1-l3'],
      level: 1,
      misconception: true,
      misconceptionCode: 'MID_ZERO_OMIT_3D',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const h = rng.int(2, 9);
        const o = rng.int(1, 9);
        const ans = h * 100 + o;
        const word = read3D(ans);
        const wrong2d = h * 10 + o;
        const wrongZero = h + '00' + o;
        const choices = H.buildConceptChoices(rng, String(ans), [String(wrong2d), wrongZero, String(h * 100 + o * 10)]);
        return {
          fp: 'u21_1_v1_mz_' + ans,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l3',
          prompt: H.withJosa(name, '이/가') + ' <b>"' + word + '"</b>을 숫자로 <b>' + wrong2d + '</b>라고 잘못 썼습니다. 바르게 쓴 수는 어느 것인가요?',
          speechText: word + '을 숫자로 바르게 쓴 것은 어느 것인가요?',
          visual: { type: 'base10-3digit', h: h, t: 0, o: o },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '100 모형은 ' + h + '개, 10 모형은 0개, 1 모형은 ' + o + '개예요.',
            '십의 자리가 비어 있을 때는 0을 꼭 써서 자리를 지켜야 해요!',
            '따라서 ' + ans + '으로 써야 해요.'
          ],
          explanation: word + '은 십의 자리가 0이므로 ' + ans + '으로 씁니다.',
          parentTip: '"삼백오"를 35나 3005로 쓰는 대표 오개념입니다. 빈 자리에 0을 채우는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u21_1_v1_misc_ten_hundreds',
      lessonIds: ['2-1-u1-l1'],
      level: 1,
      misconception: true,
      misconceptionCode: 'TEN_HUNDREDS_1000',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const h = rng.int(6, 9);
        const need = 10 - h;
        const choices = H.buildConceptChoices(rng, '1000', ['110', '10010', '910']);
        return {
          fp: 'u21_1_v1_th_' + h,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l1',
          prompt: '100 모형이 <b>' + h + '개</b> 있습니다. 여기에 100 모형을 <b>' + need + '개</b> 더 놓아 모두 10개가 되면 얼마가 될까요? (' + H.withJosa(name, '은/는') + ' 110이라고 틀렸어요.)',
          speechText: '100 모형이 모두 10개 모이면 얼마가 될까요?',
          visual: { type: 'base10-3digit', h: h, t: 0, o: 0, hideEmpty: true },
          inputType: 'choice',
          choices: choices,
          answer: '1000',
          answerDisplay: '1000',
          hints: [
            '100이 ' + h + '개에 ' + need + '개를 더하면 100이 모두 10개가 돼요.',
            '100이 9개인 900에서 100만큼 더 큰 수예요.',
            '100이 10개 모이면 1000(천)이에요!'
          ],
          explanation: '100이 10개 모이면 1000(천)입니다.',
          parentTip: '100이 10개 모이면 1000이 된다는 십진법의 핵심 원리를 확인해 주세요.'
        };
      }
    },

    /* ==================== Lv.2 유형변형 (4종) ==================== */
    {
      id: 'u21_1_v2_misc_regroup_tens',
      lessonIds: ['2-1-u1-l2', '2-1-u1-l3'],
      level: 2,
      misconception: true,
      misconceptionCode: 'REGROUP_TENS_3D',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const h = rng.int(2, 6);
        const t = rng.int(11, 14);
        const o = rng.int(1, 7);
        const ans = h * 100 + t * 10 + o;
        const wrongConcat = String(h) + String(t) + String(o);
        const wrongNoCarry = h * 100 + (t - 10) * 10 + o;
        const choices = H.buildConceptChoices(rng, String(ans), [wrongConcat, String(wrongNoCarry), String(ans + 10)]);
        return {
          fp: 'u21_1_v2_rt_' + h + '_' + t + '_' + o,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l3',
          prompt: '100 모형 <b>' + h + '개</b>, 10 모형 <b>' + t + '개</b>, 1 모형 <b>' + o + '개</b>가 나타내는 수는 얼마인가요?',
          speechText: '100 모형 ' + h + '개, 10 모형 ' + t + '개, 1 모형 ' + o + '개가 나타내는 수는 얼마인가요?',
          visual: { type: 'base10-3digit', h: h, t: t, o: o },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '10 모형 ' + t + '개 중 10개는 100 모형 1개로 바꿀 수 있어요!',
            '그러면 100 모형은 ' + (h + 1) + '개, 10 모형은 ' + (t - 10) + '개, 1 모형은 ' + o + '개가 돼요.',
            '따라서 이 수는 ' + ans + '이에요.'
          ],
          explanation: '10 모형 ' + t + '개는 100과 ' + ((t - 10) * 10) + '이므로 전체 수는 ' + ((h + 1) * 100) + ' + ' + ((t - 10) * 10) + ' + ' + o + ' = ' + ans + '입니다.',
          parentTip: '10 모형이 10개 이상일 때 100 모형으로 재묶음하는 연습이 중요합니다.'
        };
      }
    },
    {
      id: 'u21_1_v2_misc_digit_vs_val',
      lessonIds: ['2-1-u1-l4'],
      level: 2,
      misconception: true,
      misconceptionCode: 'DIGIT_VS_PLACE_VAL',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const digits = H.distinctInts(rng, 3, 1, 9);
        const n = digits[0] * 100 + digits[1] * 10 + digits[2];
        const askHundreds = rng.bool();
        const targetDigit = askHundreds ? digits[0] : digits[1];
        const ans = askHundreds ? digits[0] * 100 : digits[1] * 10;
        const wrongDigitOnly = targetDigit;
        const wrongPlace = askHundreds ? digits[0] * 10 : digits[1] * 100;
        const choices = H.buildNumChoices(rng, ans, [wrongDigitOnly, wrongPlace, digits[2]], { min: 1, max: 999 });
        return {
          fp: 'u21_1_v2_dv_' + n + '_' + (askHundreds ? 'H' : 'T'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l4',
          prompt: '수 <b>' + n + '</b>에서 숫자 <b>' + targetDigit + '</b>이 <b>나타내는 값</b>은 얼마인가요? (' + H.withJosa(name, '은/는') + ' ' + targetDigit + '이라고 답해 틀렸어요.)',
          speechText: n + '에서 숫자 ' + targetDigit + '이 나타내는 값은 얼마인가요?',
          visual: { type: 'place-table-3d', rows: [{ digits: [String(digits[0]), String(digits[1]), String(digits[2])] }] },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '숫자 ' + targetDigit + '이 어느 자리에 있는지 자릿값 표에서 확인하세요.',
            targetDigit + '은 ' + (askHundreds ? '백의 자리' : '십의 자리') + '에 있어요.',
            (askHundreds ? '100이 ' : '10이 ') + targetDigit + '개이므로 나타내는 값은 ' + ans + '이에요.'
          ],
          explanation: n + '에서 숫자 ' + targetDigit + '은 ' + (askHundreds ? '백의 자리' : '십의 자리') + ' 숫자이므로 나타내는 값은 ' + ans + '입니다.',
          parentTip: '"자리 숫자"와 "나타내는 값"의 차이를 정확히 구분하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_v2_misc_skip_boundary',
      lessonIds: ['2-1-u1-l5'],
      level: 2,
      misconception: true,
      misconceptionCode: 'SKIP_BOUNDARY_3D',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const h = rng.int(2, 8);
        const step = rng.pick([1, 10]);
        const start = step === 1 ? (h * 100 + 97) : (h * 100 + 70);
        const seq = [start, start + step, start + step * 2, start + step * 3];
        const ans = seq[3];
        const wrongB = step === 1 ? (h + '100') : (h + '100');
        const choices = H.buildConceptChoices(rng, String(ans), [wrongB, String(ans - 10), String(ans + 10)], [String(ans + 1)]);
        return {
          fp: 'u21_1_v2_sb_' + step + '_' + start,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l5',
          prompt: step + '씩 뛰어 세기 기차입니다. ' + H.withJosa(name, '이/가') + ' 빈칸에 <b>' + wrongB + '</b>이라고 잘못 적었습니다. 빈칸에 알맞은 수는 얼마인가요?',
          speechText: step + '씩 뛰어 세기 기차의 빈칸에 알맞은 수는 얼마인가요?',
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
            seq[0] + ' → ' + seq[1] + ' → ' + seq[2] + '으로 ' + step + '씩 커지고 있어요.',
            seq[2] + '에서 ' + step + '만큼 커지면 백의 자리가 1 커져요!',
            '따라서 빈칸에 알맞은 수는 ' + ans + '이에요.'
          ],
          explanation: seq[2] + '에서 ' + step + '만큼 커지면 백의 자리가 올라가 ' + ans + '이 됩니다.',
          parentTip: '299→300, 290→300처럼 백의 자리가 바뀌는 경계 뛰어 세기를 꼭 연습해 주세요.'
        };
      }
    },
    {
      id: 'u21_1_v2_odd_one_out_3d',
      lessonIds: ['2-1-u1-l3', '2-1-u1-l4'],
      level: 2,
      patternType: 'odd-one-out',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const digits = H.distinctInts(rng, 3, 2, 8);
        const h = digits[0], t = digits[1], o = digits[2];
        const n = h * 100 + t * 10 + o;
        const ok1 = read3D(n);
        const ok2 = '100이 ' + h + '개, 10이 ' + t + '개, 1이 ' + o + '개인 수';
        const ok3 = '100이 ' + (h - 1) + '개, 10이 ' + (t + 10) + '개, 1이 ' + o + '개인 수';
        const bad = '100이 ' + h + '개, 10이 ' + o + '개, 1이 ' + t + '개인 수';
        const choices = H.buildConceptChoices(rng, bad, [ok1, ok2, ok3]);
        return {
          fp: 'u21_1_v2_ooo_' + n,
          lessonId: (ctx && ctx.lessonId) || '2-1-u1-l4',
          prompt: '세 자리 수 <b>' + n + '</b>을 나타낸 것 중에서 <b>다른 수</b>를 나타내는 것은 어느 것인가요?',
          speechText: n + '을 나타낸 것 중에서 다른 수를 나타내는 것은 어느 것인가요?',
          visual: { type: 'base10-3digit', h: h, t: t, o: o },
          inputType: 'choice',
          choices: choices,
          answer: bad,
          answerDisplay: bad,
          hints: [
            n + '은 100이 ' + h + '개, 10이 ' + t + '개, 1이 ' + o + '개인 수예요.',
            '10이 ' + (t + 10) + '개이면 100이 1개 더 생겨서 ' + n + '과 같아요.',
            '십의 자리와 일의 자리가 바뀐 보기를 찾아보세요.'
          ],
          explanation: '"' + bad + '"는 ' + (h * 100 + o * 10 + t) + '을 나타내므로 ' + n + '과 다릅니다.',
          parentTip: '세 자리 수를 한글 읽기, 자릿값 분해, 비표준 묶음으로 다양하게 바꿔 보는 연습입니다.'
        };
      }
    }
  ]);
})(window);
